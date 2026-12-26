#!/bin/sh
# See your changes before they go live:   sh tools/preview.sh
# Opens the site from this folder in your browser. Refresh after each edit.
# Press Ctrl-C to stop.
cd "$(dirname "$0")/.." || exit 1
[ -n "$NO_OPEN" ] || (sleep 1; open "http://localhost:${PORT:-8787}/") &
exec python3 - "${PORT:-8787}" <<'PY'
import http.server, sys
class H(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")  # always show the latest edit
        super().end_headers()
    def log_message(self, *a): pass
port = int(sys.argv[1])
print(f"Previewing at http://localhost:{port}/  (Ctrl-C to stop)", flush=True)
try: http.server.ThreadingHTTPServer(("127.0.0.1", port), H).serve_forever()
except KeyboardInterrupt: pass
PY
