#!/usr/bin/env python3
"""Run the Weekend Flight Finder on your own computer. No hosting, no Cloudflare/Vercel.

    python3 server.py            # then open http://localhost:8787
    python3 server.py --port 9000

Uses only the Python standard library (macOS ships with python3).
It serves the files in this folder and forwards the app's API calls to
api.travelpayouts.com, which the browser can't call directly (the API sends no CORS headers).
"""
import argparse
import http.server
import json
import os
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
import webbrowser

HERE = os.path.dirname(os.path.abspath(__file__))
ALLOWED_HOST = "api.travelpayouts.com"
CACHE_SECONDS = 3600
_cache = {}  # url -> (time, status, body)
_lock = threading.Lock()


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=HERE, **kw)

    def log_message(self, fmt, *args):  # keep the terminal quiet except for API calls
        if self.path.startswith("/api"):
            super().log_message(fmt, *args)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path == "/api/health":
            return self._send(200, b'{"ok":true}')
        if parsed.path == "/api":
            return self._proxy(urllib.parse.parse_qs(parsed.query).get("url", [""])[0])
        # Only serve the app's own files.
        if parsed.path.endswith(".py"):
            return self._send(404, b'{"error":"not found"}')
        return super().do_GET()

    def _send(self, status, body):
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _proxy(self, target):
        u = urllib.parse.urlparse(target)
        if u.scheme != "https" or u.hostname != ALLOWED_HOST:
            return self._send(403, b'{"error":"only api.travelpayouts.com is allowed"}')

        with _lock:
            hit = _cache.get(target)
        if hit and time.time() - hit[0] < CACHE_SECONDS:
            return self._send(hit[1], hit[2])

        req = urllib.request.Request(target, headers={"Accept": "application/json", "User-Agent": "weekend-flight-finder"})
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                status, body = r.status, r.read()
        except urllib.error.HTTPError as e:
            status, body = e.code, e.read() or json.dumps({"error": str(e)}).encode()
        except Exception as e:  # network down, DNS, timeout
            return self._send(502, json.dumps({"error": f"upstream: {e}"}).encode())

        if status == 200:
            with _lock:
                _cache[target] = (time.time(), status, body)
        self._send(status, body)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--port", type=int, default=8787)
    ap.add_argument("--no-open", action="store_true", help="don't open the browser")
    args = ap.parse_args()

    srv = None
    for port in range(args.port, args.port + 20):  # skip ports something else is already using
        try:
            srv = http.server.ThreadingHTTPServer(("127.0.0.1", port), Handler)
            break
        except OSError:
            continue
    if srv is None:
        raise SystemExit(f"No free port between {args.port} and {args.port + 19}. Try --port 9000")
    url = f"http://localhost:{port}/"
    print(f"Weekend Flight Finder running at {url}  (Ctrl+C to stop)", flush=True)
    if not args.no_open:
        threading.Timer(0.5, lambda: webbrowser.open(url)).start()
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        print("\nStopped.")


if __name__ == "__main__":
    main()
