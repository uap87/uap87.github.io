# Birthday desk

A tiny static site: a craft desk seen from above, with 27 folded notes (Dec 5 to Dec 31) scattered
down it. Each note opens on its date and unfolds into the message when tapped. Plain HTML/CSS/JS,
no build step, no dependencies.

```
birthday/
  index.html          page shell
  content.js          <- all your text and settings live here (unchanged format)
  css/style.css       look and feel; the paper colours are variables at the top
  js/app.js           the engine (layout, unlock logic, unfolding viewer, confetti)
  js/decor.js         the little stickers on the desk (drawn in code)
  media/              photos/, audio/, video/
  tools/              check.js, prep_images.py
```

## Updating from the previous (tile grid) version

Replace these files and **keep your own `content.js`** (its format didn't change):
`index.html`, `css/style.css`, `js/app.js`, `js/decor.js`.
Then bump the `?v=` numbers (see below).

## Where content goes

Same as before; see the comment block at the top of `content.js`.

| What | Where | How to reference it |
|---|---|---|
| Text | `content.js` | `title`, `reason` fields |
| Photos | `media/photos/` | `photo: "media/photos/day01.jpg"` |
| Voice memos | `media/audio/` | `audio: "media/audio/day03.m4a"` |
| Videos | `media/video/` | `video: "media/video/day17.mp4"` |

Photos inside notes appear as taped-on polaroids.

## Optional settings (add to CONFIG in content.js)

```js
// Your own photos on the desk: they replace the blank polaroids lying around.
deskPhotos: ["media/photos/desk1.jpg", "media/photos/desk2.jpg", "media/photos/desk3.jpg"],
```

## Songs (Apple Music + Spotify)

Give any note a `song` and it shows a little record card with a button for each app:

```js
song: {
  title: "Song Title",
  artist: "Artist",
  apple: "https://music.apple.com/...",     // Share > Copy Link in Apple Music
  spotify: "https://open.spotify.com/...",  // Share > Copy Song Link in Spotify
},
reason: `Why this one reminds me of us...`,
```

Either link can be left out. For two songs in one note, use a list: `song: [{...}, {...}]`.

## Sticker captions and the bracelet (add to CONFIG in content.js)

```js
// Tap a sticker on the desk to see a little caption. Only stickers listed here are tappable.
stickerNotes: {
  bagel: "your order, every single time",
  icedCoffee: "...",
  wand: "...",
  vinyl: "...",
  pillow: "...",
  tickets: "...",
  sourStraps: "...",
  pbCups: "...",
},

// Letters on the friendship-bracelet sticker (up to 9)
braceletText: "26",
```

Sticker names you can caption: bagel, icedCoffee, wand, bookStack, openBook, vinyl, tree, sourStraps,
pbCups, sundae, blizzard, pillow, tickets, bracelet, butterfly, mapleLeaf, paperPlane, snowflake, music.

## The birthday cake

The Dec 31 note has a cake with lit candles at the bottom. She taps it to blow them out, which
sets off the confetti. Nothing to set up.

## The look

- **Folded notes** are landscape, matching the real letter: two triangles folded in from the sides,
  top and bottom panels meeting on a centre crease, with the date on a little label. Colours are the
  aqua of the real paper; change `--paper`, `--paper-light`, `--paper-dark` and `--inner` at the top
  of `css/style.css` if you want to match it more closely.
- **Stickers** are drawn in code in `js/decor.js`: cheddar jalapeño bagel, iced coffee (generic cup,
  no branding), wand, books, open book, vinyl record, Christmas tree, maple leaf, snowflake, paper
  plane, music notes, sour straps, peanut butter cups, a pillow and blanket, concert tickets, a
  friendship bracelet and a butterfly, plus stars, tape, cake and so on. To change how often they appear, edit the
  `PERSONAL` and `GENERIC` lists near the top of `js/app.js`. To add a new one, add an entry to
  `KINDS` in `decor.js` and its name to `PERSONAL`.
- **The winding path** between the notes is drawn automatically and turns darker blue as she opens
  more notes.
- **The open note** is nearly full-screen on a phone and up to 840px wide on a laptop, and scrolls
  inside itself only when the message is longer than the screen.

## Testing without waiting for December

```
cd birthday
python3 -m http.server 8000
```

Open `http://localhost:8000/?date=2026-12-17`. This also works opening the file directly. A yellow
"Preview clock" chip shows while the override is on. To preview on the live site, set
`previewKey: "something"` in `content.js` and use `?date=2026-12-20&key=something`.

## Deploying and cache busting

After each push, bump the `?v=` on all four lines in `index.html` (`style.css`, `content.js`,
`decor.js`, `app.js`) so her phone fetches fresh copies.

## Timezones and the lock

Unchanged: notes open at midnight on **her device's clock** (or set `timezone` in `content.js` for one
fixed moment). The lock is enforced in the browser, so it's a surprise-keeper, not a vault; add
upcoming notes' photos and audio to the repo only a few days before they open if that matters.

## Notes on the animation

- Tapping the paper while it unfolds skips to the finished note.
- Close with the X, the Esc key, or by tapping the dimmed area.
- Phones set to "Reduce motion" get the finished note instantly, with no unfolding.
- Fonts (handwriting, typewriter, ransom-note letters) load from Google Fonts. If they can't load, the
  page falls back to system fonts and still works.

## Before you send her the link

- [ ] `node tools/check.js` says "Ready to ship" (no sample notes left)
- [ ] `CONFIG.herName` and `yourName` filled in
- [ ] Open it on your own phone with `?date=` set to a few different days
- [ ] Open the Dec 31 note (`?date=2026-12-31`) and read it start to finish
- [ ] Bump the `?v=` numbers and push
