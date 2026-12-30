#!/usr/bin/env node
/*
  Sanity-checks content.js before you push.

    node tools/check.js

  Catches: missing days, duplicate days, typo'd field names, media files that
  don't exist, huge files, and any tile still marked `sample: true`.
  Exits non-zero if there are errors (warnings don't fail the run).
*/
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.resolve(__dirname, '..');
const code = fs.readFileSync(path.join(root, 'content.js'), 'utf8');
const { CONFIG, TILES, FINALE } = vm.runInNewContext(code + '\n;({ CONFIG, TILES, FINALE })');

const errors = [];
const warnings = [];
const err = (m) => errors.push(m);
const warn = (m) => warnings.push(m);

const FIELDS = new Set(['lock', 'day', 'kicker', 'title', 'reason', 'photo', 'video', 'poster',
  'audio', 'link', 'song', 'signoff', 'teaser', 'sample', 'hint', 'acrostic']);
const MB = 1024 * 1024;

function days(a, b) {
  const p = (s) => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d); };
  return Math.round((p(b) - p(a)) / 86400000);
}

const count = days(CONFIG.startDate, CONFIG.birthday);
if (!(count >= 1)) err('CONFIG.birthday must be after CONFIG.startDate');
if (CONFIG.herName === 'Her Name') warn('CONFIG.herName is still the placeholder.');
if (CONFIG.yourName === 'Your Name') warn('CONFIG.yourName is still the placeholder.');

function files(tile) {
  const out = [];
  const add = (v) => { if (typeof v === 'string') out.push(v); else if (v && v.src) out.push(v.src); };
  [].concat(tile.photo || []).forEach(add);
  add(tile.video); add(tile.audio); add(tile.poster);
  if (tile.video && tile.video.poster) add(tile.video.poster);
  return out;
}

function checkTile(tile, label) {
  Object.keys(tile).forEach((k) => {
    if (!FIELDS.has(k)) warn(`${label}: unknown field "${k}" (typo?) — it will be ignored.`);
  });
  if (!tile.reason && !tile.photo && !tile.audio && !tile.video && !tile.song) warn(`${label}: has no text or media.`);
  if (tile.sample) warn(`${label}: still marked sample: true.`);
  if (tile.link && !/^https?:\/\//i.test(tile.link.url || '')) err(`${label}: link.url must start with http(s)://`);
  [].concat(tile.song || []).forEach((so) => {
    const urls = ['apple', 'spotify', 'url'].filter((k) => so[k]);
    if (!urls.length) err(`${label}: song needs an apple and/or spotify link.`);
    urls.forEach((k) => { if (!/^https?:\/\//i.test(so[k])) err(`${label}: song.${k} must start with http(s)://`); });
    if (!so.title) warn(`${label}: song has no title.`);
  });

  files(tile).forEach((f) => {
    const p = path.join(root, f);
    if (!fs.existsSync(p)) { err(`${label}: file not found: ${f}`); return; }
    const size = fs.statSync(p).size;
    if (size > 95 * MB) err(`${label}: ${f} is ${(size / MB).toFixed(0)} MB — GitHub rejects files over 100 MB.`);
    else if (size > 25 * MB) warn(`${label}: ${f} is ${(size / MB).toFixed(0)} MB — will be slow on mobile data.`);
    else if (/\.(jpe?g|png|webp)$/i.test(f) && size > 2 * MB) warn(`${label}: ${f} is ${(size / MB).toFixed(1)} MB — run tools/prep_images.py to shrink it.`);
  });
}

const seen = new Map();
TILES.forEach((t) => {
  if (!Number.isInteger(t.day) || t.day < 1 || t.day > count) { err(`A tile has an invalid day: ${t.day} (must be 1..${count}).`); return; }
  if (seen.has(t.day)) err(`Day ${t.day} appears more than once.`);
  seen.set(t.day, t);
  checkTile(t, `Day ${t.day}`);
});
for (let d = 1; d <= count; d++) if (!seen.has(d)) err(`Day ${d} has no tile.`);
checkTile(FINALE, 'Finale');

const dates = { first: CONFIG.startDate, last: (() => { const [y, m, d] = CONFIG.startDate.split('-').map(Number); const t = new Date(Date.UTC(y, m - 1, d + count - 1)); return t.toISOString().slice(0, 10); })() };
console.log(`${count} numbered tiles (${dates.first} to ${dates.last}) + finale on ${CONFIG.birthday}.`);

const sampleCount = warnings.filter((w) => w.includes('sample: true')).length;
warnings.filter((w) => !w.includes('sample: true')).forEach((w) => console.log('  warn  ' + w));
if (sampleCount) console.log(`  warn  ${sampleCount} tile(s) still marked sample: true.`);
errors.forEach((e) => console.log('  ERROR ' + e));

console.log(errors.length ? `\n${errors.length} error(s).` : '\nNo errors.' + (sampleCount ? ' (Finish the sample tiles before you share the link.)' : ' Ready to ship.'));
process.exit(errors.length ? 1 : 0);
