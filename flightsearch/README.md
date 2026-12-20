# Weekend Flight Finder

Static site (no build step) that finds the cheapest destinations you can *both* fly to for a weekend.
You: PHL / EWR. Her: YYZ / YTZ. Data: free Travelpayouts (Aviasales) Data API.

## Run it on your own computer (nothing hosted)
```
cd flightsearch
python3 server.py
```
That opens http://localhost:8787. `server.py` uses only Python's standard library, so there's nothing to install.
It serves the page and forwards the API calls itself, so it needs no Cloudflare Worker, Vercel, or GitHub Pages.
Only the Travelpayouts API is still contacted, because that's where the fare data comes from.
(Opening `index.html` by double-clicking won't work: browsers block the API calls from a file.)

The page shows a small "Running locally" badge when it's using the local server.

## Deploy to GitHub Pages
1. Copy `index.html`, `style.css`, `app.js`, `config.js` into your Pages repo (root, or a subfolder).
2. Commit and push. Open `https://<you>.github.io/<repo>/`.
3. `worker.js` and this README are optional; don't need to be in the repo.

## Config (`config.js`)
- `TOKEN`: your free Travelpayouts token (already filled in).
- `PROXY_URL`: only used on GitHub Pages. The Travelpayouts API sends no CORS headers, so a hosted copy needs
  `worker.js` deployed as a free Cloudflare Worker, with its URL pasted here. When you run `server.py`, the app
  uses the local server automatically and ignores this.

## How it works
For each weekend in the chosen month (or the next 2, 3 or 6 months) it asks the API for the cheapest round-trip fare to every destination from
each of your airports (and from hers), keeps the cheapest per person per destination, and adds them up.
With date flexibility on, each person's cheapest fare inside the window is used, so you don't have to fly the
exact same days (a shifted date is shown in amber on the card). Each fare also links to the exact fare found and
to Google Flights. Your form choices are remembered.
Results are cached in your browser for 12 hours, so repeat searches don't hit the API.
A year-long search is about 4 requests per weekend, so roughly 200 requests.

## Limits to know about
- Prices are **cached fares** from other travelers' recent searches, not live quotes. Some dates/destinations will be
  missing. Confirm with the Google Flights link on each card.
- EWR and YTZ may have thinner data than PHL and YYZ; the app also tries the city codes (NYC, YTO) automatically.
- The token is visible in the page source. If it's ever abused, create a new one in your Travelpayouts dashboard.
- API rate limits exist (hundreds of requests per minute), so "unlimited" means practically unlimited for personal use.
