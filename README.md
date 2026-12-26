# uap87.github.io

My personal site. Plain HTML, CSS and JavaScript, with nothing to install or build.

## Changing something

1. Edit **`assets/js/data.js`**. All the content and settings are in there, with notes.
2. See it on your computer: `sh tools/preview.sh` (refresh after each edit, Ctrl-C to stop).
   Mistakes show up in a red box that only you see.
3. Before committing: `sh tools/prepare.sh`. It checks for mistakes, updates the page title
   and link preview, and makes sure visitors get the new version.
4. Commit and push to `main`. It's live in a minute or two.

## Common changes, all in `data.js`

| I want to... | Do this |
| --- | --- |
| Add a country or state | Add its name to `countries` or `states`. The map and every count follow. |
| Record an exam result | Change that exam's `status` to `"passed"`. |
| Add a VEE, DISC or other course | Add it to `exams` with `course: true`. |
| Celebrate FCAS | Mark Exam 9 as passed, then add FCAS to `credentials`. |
| Add a job | Copy an entry in `experience`, put it at the top. |
| Reorder sections | Move lines up or down in `sections`. |
| Hide a section | Set `show: false` on its line in `sections`. |
| Add a new section | Copy the `text` or `cards` example above `sections`. |
| Show a photo or resume PDF | Put the file in this folder, then set `photo` or `resumePdf`. |
| Change colors or particles | Edit `look`. |
| Turn off a hidden feature | Set it to `false` in `secrets`. |

## Which file does what

| File | Job |
| --- | --- |
| `assets/js/data.js` | Everything the site says, plus settings |
| `assets/js/render.js` | Builds the page from `data.js` |
| `assets/js/places.js` | Lookup table of countries and states |
| `assets/js/site.js` | Typing effect, scroll animations |
| `assets/js/map.js`, `passport.js` | Travel map and passport stamps |
| `assets/js/risk.js` | The "Price this risk" game (deals are at the top) |
| `assets/js/field.js` | Particle background and themes |
| `assets/js/secrets.js`, `terminal.js` | Hidden features and the terminal |
| `assets/css/site.css` | How it looks |
| `tools/` | Preview and mistake checking |
