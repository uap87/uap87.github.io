/* ----------------------------------------------------------------------
   Birthday desk: the engine. Plain JS, no build step, no dependencies.
   You shouldn't need to edit this file; content and settings live in content.js.

   Unlocking (all client-side, since GitHub Pages is static):
     note N opens at  startDate + (N-1) days  at  unlockHour o'clock,
     in CONFIG.timezone if set, otherwise on the viewer's own device clock.
---------------------------------------------------------------------- */
(function () {
  'use strict';

  const MS_DAY = 86400000;
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July',
    'August', 'September', 'October', 'November', 'December'];
  const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const SEEN_KEY = 'birthdaypage:seen:v1';
  const ASPECT = 1.63; // the folded letter is a landscape rectangle, width / height

  const $ = (sel) => document.querySelector(sel);
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (a, x, b) => Math.max(a, Math.min(b, x));
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  function h(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  // Small deterministic random generator, so the desk looks the same every visit.
  function rng(seed) {
    let a = seed | 0;
    return function () {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------------------------- date helpers ---------------------------- */

  function parseYMD(s) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s));
    if (!m) throw new Error('Bad date in content.js (use YYYY-MM-DD): ' + s);
    return { y: +m[1], m: +m[2], d: +m[3] };
  }

  function addDays(ymd, k) {
    const t = new Date(Date.UTC(ymd.y, ymd.m - 1, ymd.d + k));
    return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() };
  }

  function tzOffsetMs(utcMs, tz) {
    const fmt = new Intl.DateTimeFormat('en-US', {
      timeZone: tz, hourCycle: 'h23',
      year: 'numeric', month: 'numeric', day: 'numeric',
      hour: 'numeric', minute: 'numeric', second: 'numeric',
    });
    const p = {};
    fmt.formatToParts(new Date(utcMs)).forEach((x) => { p[x.type] = +x.value; });
    const wall = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
    return wall - Math.floor(utcMs / 1000) * 1000;
  }

  function wallToInstant(ymd, hour, tz) {
    if (!tz) return new Date(ymd.y, ymd.m - 1, ymd.d, hour, 0, 0, 0).getTime();
    const guess = Date.UTC(ymd.y, ymd.m - 1, ymd.d, hour, 0, 0);
    const first = guess - tzOffsetMs(guess, tz);
    return guess - tzOffsetMs(first, tz);
  }

  const longDate = (ymd) => MONTHS[ymd.m - 1] + ' ' + ymd.d;
  const weekdayDate = (ymd) =>
    WEEKDAYS[new Date(Date.UTC(ymd.y, ymd.m - 1, ymd.d)).getUTCDay()] + ', ' + longDate(ymd);
  const hour12 = (hr) => (hr % 12 || 12) + (hr < 12 ? ' AM' : ' PM');

  function ordinal(n) {
    const s = ['th', 'st', 'nd', 'rd'];
    const v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
  }

  function rel(ms) {
    if (ms <= 0) return 'now';
    const mins = Math.ceil(ms / 60000);
    if (mins < 60) return 'in ' + mins + ' min';
    const hrs = Math.floor(mins / 60);
    if (hrs < 48) return 'in ' + hrs + 'h' + (mins % 60 ? ' ' + (mins % 60) + 'm' : '');
    return 'in ' + Math.floor(hrs / 24) + ' days';
  }

  /* ----------------------------- storage -------------------------------- */

  function loadSeen() {
    try { return new Set(JSON.parse(localStorage.getItem(SEEN_KEY) || '[]')); }
    catch (e) { return new Set(); }
  }
  function saveSeen(set) {
    try { localStorage.setItem(SEEN_KEY, JSON.stringify([...set])); } catch (e) { /* private mode */ }
  }

  /* ------------------------- ransom-note title -------------------------- */

  const RANSOM = [
    { f: "'Abril Fatface', Didot, Georgia, serif", c: '#ffffff', b: '#c8283f' },
    { f: "'Bungee', Impact, 'Arial Black', sans-serif", c: '#1d2230', b: '#f3e7cf' },
    { f: "'Playfair Display', Georgia, serif", c: '#1f7a4d', b: '#ffffff', w: 900, st: 'italic' },
    { f: "'Special Elite', 'Courier New', monospace", c: '#ffffff', b: '#232a38' },
    { f: "'Permanent Marker', 'Marker Felt', cursive", c: '#ee8f1c', b: '#fff4cc' },
    { f: "'Bungee', Impact, sans-serif", c: '#e2497f', b: '#ffffff' },
    { f: "'Abril Fatface', Georgia, serif", c: '#2a6db5', b: '#f6e8d3' },
    { f: "'Playfair Display', Georgia, serif", c: '#1d2230', b: '#9fd0f3', w: 900 },
    { f: "'Bungee', Impact, sans-serif", c: '#ffffff', b: '#3c8ed0' },
    { f: "'Permanent Marker', cursive", c: '#c8283f', b: '#fdfbf3' },
  ];
  const CLIPS = [
    'polygon(0 3%, 96% 0, 100% 94%, 4% 100%)',
    'polygon(3% 0, 100% 4%, 97% 100%, 0 95%)',
    'polygon(0 0, 100% 2%, 98% 97%, 2% 100%)',
    'polygon(2% 6%, 98% 0, 100% 100%, 0 96%)',
  ];

  function buildRansom() {
    const root = $('#ransom');
    const r = rng(99);
    ['HAPPY', 'BiRTHdAY'].forEach((word, line) => {
      const row = h('span', 'rline ' + (line ? 'l2' : 'l1'));
      word.split('').forEach((ch, k) => {
        const s = RANSOM[(k * 3 + line * 4) % RANSOM.length];
        const wrap = h('span', 'rl');
        const inner = h('span', 'rl-in', ch);
        wrap.style.setProperty('--r', ((r() * 2 - 1) * 5).toFixed(1) + 'deg');
        wrap.style.setProperty('--dy', ((r() * 2 - 1) * 4).toFixed(1) + 'px');
        wrap.style.setProperty('--i', String(line * 5 + k));
        inner.style.setProperty('--f', s.f);
        inner.style.setProperty('--c', s.c);
        inner.style.setProperty('--b', s.b);
        inner.style.setProperty('--w', String(s.w || 400));
        inner.style.setProperty('--st', s.st || 'normal');
        inner.style.setProperty('--clip', CLIPS[(k + line) % CLIPS.length]);
        wrap.append(inner);
        row.append(wrap);
      });
      root.append(row);
    });
  }

  /* --------------------------- folded-note DOM --------------------------- */

  const CREASES =
    '<svg class="f-creases" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' +
    '<g fill="none" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M50 3V47M50 53V97" stroke="rgba(20,100,120,.16)" stroke-width="1.2" vector-effect="non-scaling-stroke"/>' +
    '<path d="M0 0L27 50L0 100M100 0L73 50L100 100M27 50H73" stroke="rgba(15,95,115,.42)" stroke-width="1.4" vector-effect="non-scaling-stroke"/>' +
    '<path d="M0 0L27 50L0 100M100 0L73 50L100 100M27 50H73" stroke="rgba(255,255,255,.55)" stroke-width="1" transform="translate(.5 .8)" vector-effect="non-scaling-stroke"/>' +
    '</g><path d="M23.6 47.6L27 50L23.6 52.4ZM76.4 47.6L73 50L76.4 52.4Z" fill="rgba(15,70,90,.6)"/></svg>';

  // The folded paper: aqua flaps folded in like the real letter, with a date label on the crease.
  function makeFold(mon, day) {
    const f = h('div', 'fold');
    f.append(h('div', 'f-base'));
    ['top', 'left', 'right', 'bottom'].forEach((side) => {
      const fl = h('div', 'f-flap ' + side);
      fl.append(h('i', 'f-front'), h('i', 'f-back'));
      f.append(fl);
    });
    f.insertAdjacentHTML('beforeend', CREASES);
    const label = h('div', 'f-label');
    label.append(h('span', 'f-mon', mon), h('span', 'f-day', String(day)));
    f.append(label);
    return f;
  }

  const LOCK_SVG =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
  const HEART_SVG =
    '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 21C4 15 2 11 2 8a5 5 0 0 1 10-1 5 5 0 0 1 10 1c0 3-2 7-10 13z"/></svg>';
  const X_SVG =
    '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';

  /* Personalised sticker mix: the ones about her appear most. */
  const PERSONAL = ['bagel', 'icedCoffee', 'wand', 'bookStack', 'vinyl', 'tree', 'sourStraps', 'pbCups', 'sundae', 'blizzard',
    'pillow', 'tickets', 'bracelet', 'butterfly', 'openBook', 'mapleLeaf', 'paperPlane', 'snowflake', 'music'];
  const GENERIC = ['starBlue', 'starGold', 'tapeBlue', 'tapePink', 'polaroid', 'flower', 'heart', 'cloud'];

  /* ------------------------------- init --------------------------------- */

  function init() {
    const tz = CONFIG.timezone || null;
    const hour = Number.isFinite(CONFIG.unlockHour) ? CONFIG.unlockHour : 0;
    const start = parseYMD(CONFIG.startDate);
    const bday = parseYMD(CONFIG.birthday);
    const count = Math.round(
      (Date.UTC(bday.y, bday.m - 1, bday.d) - Date.UTC(start.y, start.m - 1, start.d)) / MS_DAY);
    if (count < 1) throw new Error('CONFIG.birthday must be after CONFIG.startDate');
    if (tz) tzOffsetMs(Date.now(), tz);

    /* Test hook: ?date=2026-12-17 or ?date=2026-12-17T08:30 pretends it is that moment.
       Works on localhost / file:// always; on the live site only with ?key=CONFIG.previewKey. */
    const clockOffset = (function () {
      const q = new URLSearchParams(location.search);
      const v = q.get('date') || q.get('now');
      if (!v) return 0;
      const host = location.hostname;
      const isLocal = location.protocol === 'file:' || host === 'localhost' || host === '127.0.0.1' || host === '[::1]';
      const keyOk = CONFIG.previewKey && q.get('key') === CONFIG.previewKey;
      if (!isLocal && !keyOk) return 0;
      const dm = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
      const t = dm ? wallToInstant(parseYMD(v), 12, tz) : new Date(v).getTime();
      return Number.isFinite(t) ? t - Date.now() : 0;
    })();
    const nowMs = () => Date.now() + clockOffset;

    /* ---- the list of notes: `count` numbered days + the birthday finale ---- */
    const byDay = new Map();
    TILES.forEach((t) => byDay.set(t.day, t));

    const items = [];
    for (let n = 1; n <= count; n++) {
      const ymd = addDays(start, n - 1);
      items.push({ kind: 'day', n, ymd, unlockAt: wallToInstant(ymd, hour, tz), content: byDay.get(n) || null });
    }
    items.push({ kind: 'finale', n: count + 1, ymd: bday, unlockAt: wallToInstant(bday, hour, tz), content: FINALE || null });

    const keyOf = (it) => (it.kind === 'finale' ? 'finale' : String(it.n));
    const seen = loadSeen();

    /* ------------------------------ header ------------------------------ */
    document.title = 'For ' + CONFIG.herName;
    buildRansom();
    $('#for').replaceChildren('for ', h('em', '', CONFIG.herName));
    $('#intro').textContent = CONFIG.intro || '';
    $('#foot').textContent = CONFIG.yourName ? 'made with love by ' + CONFIG.yourName : '';
    if (clockOffset) {
      const chip = $('#preview');
      chip.hidden = false;
      chip.textContent = 'Preview clock: ' + new Date(nowMs()).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
    }

    const desk = $('#desk');
    const field = $('#field');
    const decor = $('#decor');
    const notesEl = $('#notes');

    /* ------------------------------ notes ------------------------------ */
    const slots = items.map((it, i) => {
      const li = h('li', 'slot rv');
      const b = h('button', 'note');
      b.type = 'button';
      b.dataset.index = i;
      b.append(makeFold(MONTHS[it.ymd.m - 1].slice(0, 3).toUpperCase(), it.ymd.d));

      const lock = h('span', 'badge lock');
      lock.innerHTML = LOCK_SVG;
      const heart = h('span', 'badge heart');
      heart.innerHTML = HEART_SVG;
      b.append(lock, heart, h('span', 'tag', 'today'));

      if (it.kind === 'finale') {
        const seal = h('span', 'seal');
        seal.innerHTML = DECOR.svg('starGold');
        b.append(seal);
      }
      li.append(b);
      notesEl.append(li);
      return { li, b, w: 0, h: 0, cx: 0, cy: 0 };
    });
    const buttons = slots.map((s) => s.b);

    /* ----------------------------- layout ----------------------------- */
    let lastW = 0;
    let fieldH = 0;
    let io = null;

    function observe(el) {
      if (io) io.observe(el);
      else el.classList.add('in');
    }

    function layout() {
      const deskW = desk.clientWidth;
      lastW = deskW;
      const fieldW = field.clientWidth;
      const fieldLeft = (deskW - fieldW) / 2;

      const Wn = clamp(140, fieldW * 0.44, 236);
      const Hn = Wn / ASPECT;
      const xs = [0.27, 0.73];
      const sepOK = (xs[1] - xs[0]) * fieldW >= Wn * 1.1;
      const rowH = Hn * (sepOK ? 1.12 : 1.3);
      const padTop = Hn * 1.0;

      slots.forEach((s, i) => {
        const it = items[i];
        const r = rng(7000 + i * 131);
        const fin = it.kind === 'finale';
        const w = (fin ? Wn * 1.2 : Wn) * (0.96 + r() * 0.08);
        const hh = w / ASPECT;
        let cx = fieldW * ((fin ? 0.5 : xs[i % 2]) + (r() - 0.5) * 0.07);
        cx = clamp(w * 0.58, cx, fieldW - w * 0.58);
        const cy = padTop + i * rowH + (fin ? Hn * 0.5 : 0) + (r() - 0.5) * Hn * 0.24;
        s.w = w; s.h = hh; s.cx = cx; s.cy = cy;
        s.rot = (r() * 2 - 1) * (fin ? 4 : 9);
        const st = s.li.style;
        st.left = (cx - w / 2).toFixed(1) + 'px';
        st.top = (cy - hh / 2).toFixed(1) + 'px';
        st.width = w.toFixed(1) + 'px';
        st.height = hh.toFixed(1) + 'px';
        st.setProperty('--s', w.toFixed(1) + 'px');
        st.setProperty('--r', s.rot.toFixed(1) + 'deg');
      });

      const fin = slots[slots.length - 1];
      const cakeW = clamp(150, Wn * 0.95, 210);
      const cakeH = cakeW * 0.94;
      fieldH = Math.ceil(fin.cy + fin.h / 2 + cakeH * 0.9 + 20);
      field.style.height = fieldH + 'px';

      buildTrail(fieldW);
      slots.forEach((s) => observe(s.li));
      placeDecor(deskW, fieldW, fieldLeft, cakeW);
      updateTrailProgress();
    }

    /* A winding path through the notes: waypoints that swing out to the sides,
       joined by a smooth (Catmull-Rom) curve. */
    function buildTrail(fieldW) {
      const r = rng(555);
      const pts = [];
      slots.forEach((a, i) => {
        pts.push({ x: a.cx, y: a.cy });
        const b = slots[i + 1];
        if (!b) return;
        const dx = b.cx - a.cx, dy = b.cy - a.cy;
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len, ny = dx / len;
        const dir = (i % 2 ? 1 : -1) * (r() < 0.25 ? -1 : 1);
        const k = r() < 0.4 ? 2 : 1;
        for (let j = 1; j <= k; j++) {
          const t = j / (k + 1) + (r() - 0.5) * 0.16;
          const amp = (0.3 + r() * 0.75) * a.w * (j % 2 ? 1 : -0.7) * dir;
          pts.push({
            x: clamp(12, a.cx + dx * t + nx * amp, fieldW - 12),
            y: a.cy + dy * t + ny * amp * 0.6,
          });
        }
      });
      let d = 'M' + pts[0].x.toFixed(1) + ' ' + pts[0].y.toFixed(1);
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
        const c1x = p1.x + (p2.x - p0.x) / 6, c1y = p1.y + (p2.y - p0.y) / 6;
        const c2x = p2.x - (p3.x - p1.x) / 6, c2y = p2.y - (p3.y - p1.y) / 6;
        d += ' C' + c1x.toFixed(1) + ' ' + c1y.toFixed(1) + ' ' + c2x.toFixed(1) + ' ' + c2y.toFixed(1) +
          ' ' + p2.x.toFixed(1) + ' ' + p2.y.toFixed(1);
      }
      const trail = $('#trail');
      trail.setAttribute('width', fieldW);
      trail.setAttribute('height', fieldH);
      trail.setAttribute('viewBox', '0 0 ' + fieldW + ' ' + fieldH);
      $('#trail-path').setAttribute('d', d);
      $('#trail-done').setAttribute('d', d);
      $('#trail-rect').setAttribute('width', fieldW + 400);
    }

    // colour the part of the path she has already walked
    function updateTrailProgress() {
      let last = -1;
      items.forEach((it, i) => { if (it.open) last = i; });
      let y = 0;
      if (last >= items.length - 1) y = fieldH;
      else if (last >= 0) y = slots[last].cy + slots[last].h * 0.2;
      $('#trail-rect').setAttribute('height', Math.max(0, y).toFixed(1));
    }

    function placeDecor(deskW, fieldW, fieldLeft, cakeW) {
      decor.replaceChildren();
      const deskH = desk.offsetHeight;
      const fieldTop = field.offsetTop;
      const sc = clamp(0.85, deskW / 390, 1.45);
      const r = rng(424242);
      const photos = CONFIG.deskPhotos || [];
      let polIdx = 0;
      const placed = [];
      const rects = slots.map((s) => ({ x: fieldLeft + s.cx, y: fieldTop + s.cy, hw: s.w / 2 + 6, hh: s.h / 2 + 6 }));

      function add(kind, x, y, rot, scale) {
        const spec = DECOR.kinds[kind];
        const el = h('div', 'dc rv' + (spec && spec.twinkle ? ' twinkle' : ''));
        const w = (kind === 'polaroid' ? 78 : spec.w) * sc * (scale || 1);
        const ar = kind === 'polaroid' ? 1.18 : spec.ar || 1;
        el.style.left = x.toFixed(1) + 'px';
        el.style.top = y.toFixed(1) + 'px';
        el.style.width = w.toFixed(1) + 'px';
        el.style.setProperty('--r', rot.toFixed(1) + 'deg');
        el.style.setProperty('--d', (r() * 3).toFixed(2) + 's');
        if (kind === 'polaroid') {
          const pol = h('div', 'pol');
          const img = h('div', 'pol-img');
          const src = photos[polIdx++];
          if (src) {
            const im = document.createElement('img');
            im.src = src; im.alt = ''; im.loading = 'lazy'; im.decoding = 'async';
            im.addEventListener('error', () => im.remove());
            img.append(im);
          }
          pol.append(img, h('span', 'pol-tape'));
          el.append(pol);
        } else {
          el.innerHTML = DECOR.svg(kind, { text: CONFIG.braceletText || '26' });
        }
        const caption = stickerNotes[kind];
        if (caption) {
          el.classList.add('tappable');
          el.setAttribute('role', 'button');
          el.setAttribute('tabindex', '0');
          el.setAttribute('aria-label', caption);
          el.addEventListener('click', () => showCaption(el, caption));
          el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); showCaption(el, caption); } });
        }
        decor.append(el);
        observe(el);
        placed.push({ x, y, rad: (Math.max(w, w * ar) / 2) * 0.9 });
        return el;
      }

      // hero corner pieces
      add('hat', deskW * 0.8, 52 * sc, 10, 1);
      add('disco', deskW * 0.13, 58 * sc, -7, 1);
      add('starBlue', deskW * 0.36, 30 * sc, -14, 0.85);
      add('starGold', deskW * 0.62, 26 * sc, 12, 0.8);
      add('tapeYellow', deskW * 0.5, 150 * sc, -8, 0.9);

      // the cake, tucked under the birthday note
      const fin = slots[slots.length - 1];
      const cakeX = fieldLeft + fin.cx;
      const cakeY = fieldTop + fin.cy + fin.h / 2 + cakeW * 0.94 * 0.42;
      const cake = h('div', 'dc');
      cake.style.left = cakeX + 'px';
      cake.style.top = cakeY + 'px';
      cake.style.width = cakeW + 'px';
      cake.style.setProperty('--r', '-2deg');
      cake.innerHTML = DECOR.svg('cake');
      decor.append(cake);
      rects.push({ x: cakeX, y: cakeY, hw: cakeW / 2, hh: cakeW * 0.47 });
      rects.push({ x: deskW / 2, y: deskH - 40, hw: 190, hh: 40 }); // footer text

      // deck of stickers: hers first and most often, with some generic ones mixed in
      const deck = [];
      const pr = rng(31337);
      for (let round = 0; round < 12; round++) {
        const bag = PERSONAL.concat(GENERIC.filter((g, gi) => (gi + round) % 2 === 0));
        for (let k = bag.length - 1; k > 0; k--) {
          const j = Math.floor(pr() * (k + 1));
          const t = bag[k]; bag[k] = bag[j]; bag[j] = t;
        }
        bag.forEach((kind) => { if (deck[deck.length - 1] !== kind) deck.push(kind); });
      }

      const N = clamp(26, Math.round((deskW * deskH) / 52000), 76);
      const gap = (deskH - 90) / N;
      const centerX = deskW / 2;
      for (let k = 0; k < N; k++) {
        const kind = deck[k % deck.length];
        const spec = DECOR.kinds[kind] || { w: 78, ar: 1.18 };
        const scale = 0.9 + r() * 0.35;
        const w = (kind === 'polaroid' ? 78 : spec.w) * sc * scale;
        const rad = (Math.max(w, w * (spec.ar || 1.18)) / 2) * 0.9;
        const baseY = 40 + (k + r() * 0.8) * gap;
        let best = null, bestScore = -1e9;
        for (let t = 0; t < 16; t++) {
          const x = deskW * (-0.02 + 1.04 * r());
          const y = baseY + (r() - 0.5) * gap * 1.4;
          if (y < fieldTop - 40 && Math.abs(x - centerX) < 250) continue; // keep the title clear
          let m = 1e9;
          for (let q = 0; q < rects.length; q++) {
            const dx = Math.max(Math.abs(x - rects[q].x) - rects[q].hw, 0);
            const dy = Math.max(Math.abs(y - rects[q].y) - rects[q].hh, 0);
            m = Math.min(m, Math.hypot(dx, dy) - rad * 0.55);
          }
          for (let q = 0; q < placed.length; q++) {
            m = Math.min(m, Math.hypot(x - placed[q].x, y - placed[q].y) - (rad + placed[q].rad) * 0.62);
          }
          if (m > bestScore) { bestScore = m; best = { x, y }; }
        }
        if (best && bestScore > -rad * 0.25) {
          add(kind, best.x, best.y, (r() * 2 - 1) * (kind === 'tree' ? 22 : 40), scale);
        }
      }

      add('starGold', fieldLeft + fin.cx - cakeW * 0.75, cakeY + 10, -10, 0.8);
      add('foilStar', fieldLeft + fin.cx + cakeW * 0.8, cakeY - 6, 14, 0.85);
    }

    /* ---- tap-a-sticker captions (CONFIG.stickerNotes = { bagel: "...", ... }) ---- */
    const stickerNotes = CONFIG.stickerNotes || {};
    let bubble = null, bubbleTimer = 0;
    function hideBubble() {
      clearTimeout(bubbleTimer);
      const b = bubble;
      if (!b) return;
      bubble = null;
      b.style.animation = 'none';
      b.classList.add('gone');
      setTimeout(() => b.remove(), 260);
    }
    function showCaption(el, text) {
      el.classList.remove('tapped');
      void el.offsetWidth;
      el.classList.add('tapped');
      if (bubble) { bubble.remove(); bubble = null; }
      bubble = h('div', 'bubble', text);
      const x = parseFloat(el.style.left), y = parseFloat(el.style.top);
      const half = el.offsetHeight / 2;
      bubble.style.left = clamp(110, x, desk.clientWidth - 110) + 'px';
      if (y - half - 14 < 80) {
        bubble.classList.add('below');
        bubble.style.top = (y + half + 14) + 'px';
      } else {
        bubble.style.top = (y - half - 14) + 'px';
      }
      desk.append(bubble);
      clearTimeout(bubbleTimer);
      bubbleTimer = setTimeout(hideBubble, 3500);
    }
    document.addEventListener('pointerdown', (e) => {
      if (bubble && !e.target.closest('.tappable')) hideBubble();
    });

    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver((entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
        });
      }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });
    }

    layout();
    window.addEventListener('resize', () => {
      clearTimeout(layout.t);
      layout.t = setTimeout(() => { if (desk.clientWidth !== lastW) layout(); }, 160);
    });

    /* ------------------------- refresh (states + status) ------------------------- */
    function refresh() {
      const now = nowMs();
      items.forEach((it, i) => {
        const b = buttons[i];
        const open = now >= it.unlockAt;
        it.open = open;
        b.dataset.state = open ? 'open' : 'locked';
        b.setAttribute('aria-disabled', open ? 'false' : 'true');
        b.classList.toggle('is-today', open && now < it.unlockAt + MS_DAY);
        b.classList.toggle('is-new', open && !seen.has(keyOf(it)));
        const what = it.kind === 'finale' ? 'Birthday note' : 'Note ' + it.n;
        b.setAttribute('aria-label', open
          ? what + ', ' + longDate(it.ymd) + '. Open.'
          : what + ', opens ' + longDate(it.ymd) + '. Locked.');
      });
      renderStatus(now);
      updateTrailProgress();
    }

    function renderStatus(now) {
      const opened = items.filter((it) => it.kind === 'day' && now >= it.unlockAt).length;
      const finale = items[items.length - 1];
      const next = items.find((it) => now < it.unlockAt);
      $('#bar').style.width = Math.round((opened / count) * 100) + '%';

      const main = $('#status-main');
      const sub = $('#status-sub');
      sub.replaceChildren();

      if (!next) {
        main.textContent = 'Happy birthday!';
        sub.textContent = 'Everything is open. Come back to any of it, any time.';
        return;
      }
      if (opened === 0) {
        main.textContent = 'First note: ' + longDate(start);
        sub.textContent = 'That’s ' + rel(next.unlockAt - now) + '.';
        return;
      }
      main.textContent = opened + ' of ' + count + ' open';
      sub.append(document.createTextNode(next.kind === 'finale'
        ? 'The last note opens ' + longDate(finale.ymd) + ', ' + rel(next.unlockAt - now) + '.'
        : 'Next note ' + rel(next.unlockAt - now) + '.'));
      if (next.content && next.content.teaser) sub.append(h('em', '', next.content.teaser));
    }

    /* ------------------------------ toast ------------------------------ */
    const toast = $('#toast');
    let toastTimer = 0;
    function say(msg) {
      toast.textContent = msg;
      toast.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
    }
    function nudgeLocked(b, it) {
      b.classList.remove('shake');
      void b.offsetWidth;
      b.classList.add('shake');
      say('Not yet. Opens ' + longDate(it.ymd) + (hour ? ' at ' + hour12(hour) : '') + ' (' + rel(it.unlockAt - nowMs()) + ')');
    }

    /* ------------------------------ viewer ------------------------------ */
    const viewer = $('#viewer');
    const stage = $('#stage');
    let openToken = 0;
    let anims = [];
    let finalized = false;
    let closing = false;

    const isHttp = (u) => /^https?:\/\//i.test(String(u || ''));

    function polaroid(child, caption, cls) {
      const fig = h('figure', 'polaroid' + (cls ? ' ' + cls : ''));
      fig.style.setProperty('--pr', (Math.random() * 3 - 1.5).toFixed(1) + 'deg');
      fig.append(child);
      if (caption) fig.append(h('figcaption', '', caption));
      return fig;
    }

    function mediaPhoto(p) {
      const spec = typeof p === 'string' ? { src: p } : p;
      const img = document.createElement('img');
      img.src = spec.src;
      img.alt = spec.alt || spec.caption || '';
      img.decoding = 'async';
      const fig = polaroid(img, spec.caption);
      img.addEventListener('error', () => { console.warn('[birthday page] image not found:', spec.src); fig.remove(); });
      return fig;
    }
    function mediaAudio(a) {
      const spec = typeof a === 'string' ? { src: a } : a;
      const au = document.createElement('audio');
      au.controls = true; au.preload = 'metadata'; au.src = spec.src;
      au.addEventListener('error', () => console.warn('[birthday page] audio not found:', spec.src));
      return polaroid(au, spec.label, 'audio');
    }
    function mediaVideo(v, poster) {
      const spec = typeof v === 'string' ? { src: v } : v;
      const vid = document.createElement('video');
      vid.controls = true; vid.playsInline = true; vid.preload = 'metadata'; vid.src = spec.src;
      const po = spec.poster || poster;
      if (po) vid.poster = po;
      vid.addEventListener('error', () => console.warn('[birthday page] video not found:', spec.src));
      return polaroid(vid, spec.label);
    }

    // ---- password lock: a note with `lock: { password, title, message }` shows a lock screen first
    const LOCK_KEY = 'advent-unlocked-';
    function isUnlocked(it) {
      try { return localStorage.getItem(LOCK_KEY + it.n) === '1'; } catch (e) { return false; }
    }
    function lockScreen(it) {
      const c = it.content, L = c.lock;
      const box = h('div', 'lock');
      box.append(h('p', 'v-kicker', c.kicker || 'The last note'));
      box.append(h('h2', 'v-title', L.title || 'Not yet!'));
      if (L.message) {
        const t = h('div', 'v-text');
        t.append(h('p', '', L.message));
        box.append(t);
      }
      const form = h('form', 'lock-form');
      form.setAttribute('autocomplete', 'off');
      const input = h('input', 'lock-input');
      input.type = 'password';
      input.placeholder = L.placeholder || 'password';
      input.setAttribute('aria-label', 'Password');
      input.autocapitalize = 'off';
      input.spellcheck = false;
      const btn = h('button', 'lock-btn', 'Unlock');
      btn.type = 'submit';
      const err = h('p', 'lock-err', '');
      err.setAttribute('aria-live', 'polite');
      form.append(input, btn);
      box.append(form, err);
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const ok = input.value.trim().toLowerCase() === String(L.password).trim().toLowerCase();
        if (!ok) {
          err.textContent = L.wrong || 'Nope! Nice try though :P';
          form.classList.remove('shake'); void form.offsetWidth; form.classList.add('shake');
          input.select();
          return;
        }
        try { localStorage.setItem(LOCK_KEY + it.n, '1'); } catch (e2) {}
        input.blur();
        const w = box.closest('.f-win');
        const paper = box.closest('.paper');
        const content = box.parentElement;
        box.replaceWith(buildContent(it));
        // the note was sized for the short lock screen: grow it to fit the letter (same rule as openNote)
        if (paper && content) {
          const fromH = paper.offsetHeight;
          const toH = Math.min(content.offsetHeight + 44 + 12, Math.max(fromH, window.innerHeight * 0.94));
          if (toH > fromH) {
            paper.style.height = toH + 'px';
            if (!reduceMotion && paper.animate) {
              paper.animate([{ height: fromH + 'px' }, { height: toH + 'px' }],
                { duration: 450, easing: 'cubic-bezier(.22,1,.36,1)' });
            }
          }
        }
        if (w) w.scrollTop = 0;
        launchConfetti();
      });
      return box;
    }

    function buildContent(it) {
      const c = it.content;
      if (c && c.lock && c.lock.password && !isUnlocked(it)) {
        const f = document.createDocumentFragment();
        f.append(lockScreen(it));
        return f;
      }
      const frag = document.createDocumentFragment();
      const kicker = (c && c.kicker) || (it.kind === 'finale' ? 'The last note' : 'Note ' + it.n);
      frag.append(h('p', 'v-kicker', kicker));
      frag.append(h('h2', 'v-title', (c && c.title) || (it.kind === 'finale' ? 'Happy birthday' : 'Note ' + it.n)));

      if (!c) {
        const t = h('div', 'v-text');
        t.append(h('p', '', 'This one is still being wrapped. Check back soon.'));
        frag.append(t);
        return frag;
      }
      if (c.sample) {
        frag.append(h('p', 'sample-flag', 'Sample note. Replace this in content.js, then delete the line "sample: true".'));
      }
      [].concat(c.song || []).forEach((s) => frag.append(songCard(s)));
      [].concat(c.photo || []).forEach((p) => frag.append(mediaPhoto(p)));
      if (c.video) frag.append(mediaVideo(c.video, c.poster));
      if (c.audio) frag.append(mediaAudio(c.audio));
      if (c.reason) {
        const text = h('div', 'v-text');
        String(c.reason).trim().split(/\n\s*\n/).forEach((para) => {
          const t = para.trim();
          const p = h('p', '');
          if (it.kind === 'finale' && c.acrostic && t) {
            p.append(h('span', 'ac', t[0]), document.createTextNode(t.slice(1)));
          } else {
            p.textContent = t;
          }
          text.append(p);
        });
        frag.append(text);
      }
      if (c.link && isHttp(c.link.url)) {
        const a = h('a', 'pill', c.link.label || 'Open');
        a.href = c.link.url; a.target = '_blank'; a.rel = 'noopener noreferrer';
        frag.append(a);
      }
      if (it.kind === 'finale') frag.append(wishCake(c.hint));
      if (c.signoff) frag.append(h('p', 'signoff', c.signoff));
      return frag;
    }

    const NOTE_ICON =
      '<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M9 18.5a3 3 0 1 1-2-2.83V5l12-2.5v12a3 3 0 1 1-2-2.83V6.3L9 8z"/></svg>';

    function linkBtn(label, url, cls) {
      const a = h('a', 'song-btn ' + cls);
      a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer';
      a.innerHTML = NOTE_ICON;
      a.append(h('span', '', label));
      return a;
    }

    // song: { title, artist, apple, spotify }: a little record card with a button for each app
    function songCard(s) {
      const card = h('div', 'song');
      const meta = h('div', 'song-meta');
      meta.append(h('p', 'song-title', s.title || 'Our song'));
      if (s.artist) meta.append(h('p', 'song-artist', s.artist));
      const links = h('div', 'song-links');
      if (isHttp(s.apple)) links.append(linkBtn('Apple Music', s.apple, 'apple'));
      if (isHttp(s.spotify)) links.append(linkBtn('Spotify', s.spotify, 'spotify'));
      if (isHttp(s.url)) links.append(linkBtn(s.label || 'Listen', s.url, 'other'));
      meta.append(links);
      card.append(h('div', 'song-disc'), meta);
      return card;
    }

    // the birthday cake in the last note: tap the candles to blow them out
    function wishCake(secretText) {
      const wrap = h('div', 'wish');
      const cake = h('button', 'wish-cake');
      cake.type = 'button';
      cake.setAttribute('aria-label', 'Blow out the candles');
      cake.innerHTML = DECOR.svg('cake');
      const hint = h('p', 'wish-hint', 'Make a wish, then tap the candles to blow them out.');
      cake.addEventListener('click', () => {
        if (wrap.classList.contains('out')) return;
        wrap.classList.add('out');
        cake.setAttribute('aria-label', 'Candles blown out');
        hint.textContent = 'Wish made. Happy ' + ordinal(CONFIG.turning || 26) + ' birthday!';
        launchConfetti();
        // light up the first letter of every paragraph, all at once
        const letters = [...document.querySelectorAll('#stage .ac')];
        setTimeout(() => letters.forEach((el) => el.classList.add('lit')), 500);
        if (letters.length) {
          setTimeout(() => { look.hidden = false; requestAnimationFrame(() => look.classList.add('show')); }, 1300);
        }
        // no lit letters to point at: the P.S. just follows the candles
        if (secret && !letters.length) setTimeout(() => { blown = true; tryReveal(); }, 700);
      });
      // nudge her to go back and read the lit-up letters
      const look = h('button', 'wish-look');
      look.type = 'button';
      look.hidden = true;
      look.innerHTML = '<span class="wish-look-arrow" aria-hidden="true">&uarr;</span>' +
        '<span>Psst... tap here, then read the big blue letters</span>';
      look.addEventListener('click', () => {
        // tapping the button is what unlocks the P.S.: it waits for her at the bottom
        // the button always does one thing (take her up to the letters), so after the first tap it just says 'again'
        look.innerHTML = '<span class="wish-look-arrow" aria-hidden="true">&uarr;</span>' +
          '<span>Read the big blue letters again</span>';
        if (secret && !shown && !blown) {
          // unlock once she has been scrolled up to the letters, so it can't pop before she leaves;
          // the floating pill then points her back down to the P.S.
          setTimeout(() => { blown = true; makePill(); tryReveal(); }, 1500);
        }
        const letters = [...document.querySelectorAll('#stage .ac')];
        const w = wrap.closest('.f-win');
        if (w && letters[0]) {
          const top = letters[0].getBoundingClientRect().top - w.getBoundingClientRect().top + w.scrollTop - 90;
          w.scrollTo({ top: Math.max(0, top), behavior: reduceMotion ? 'auto' : 'smooth' });
        }
        letters.forEach((el) => el.classList.remove('pulse'));
        setTimeout(() => letters.forEach((el) => { void el.offsetWidth; el.classList.add('pulse'); }), 700);
      });
      wrap.append(cake, hint, look);

      // the hidden hint: only appears after the candles are out and she has scrolled to the very bottom
      let secret = null, blown = false, shown = false;
      function atBottom() {
        const w = wrap.closest('.f-win');
        if (!w) return true;
        return w.scrollTop + w.clientHeight >= w.scrollHeight - 48;
      }
      // the blue button sits right above the P.S., so seeing all of it counts as being there
      function lookInView() {
        const w = wrap.closest('.f-win');
        if (!w || look.hidden) return false;
        return look.getBoundingClientRect().bottom <= w.getBoundingClientRect().bottom - 10;
      }
      // a floating reminder pointing down to the P.S.: once unlocked, it shows whenever she is
      // above the blue button and hides when the button / P.S. are on screen (before and after the reveal)
      let pill = null;
      function makePill() {
        const w = wrap.closest('.f-win');
        if (!w || pill) return;
        pill = h('button', 'ps-pill');
        pill.type = 'button';
        pill.innerHTML = '<span class="wish-look-arrow down" aria-hidden="true">&darr;</span> one more surprise at the bottom';
        pill.addEventListener('click', () => w.scrollTo({ top: w.scrollHeight, behavior: reduceMotion ? 'auto' : 'smooth' }));
        w.append(pill);
        requestAnimationFrame(updatePill);
      }
      function updatePill() {
        if (!pill) return;
        const near = atBottom() || lookInView();
        pill.classList.toggle('show', !near);
        pill.tabIndex = near ? -1 : 0;
        pill.setAttribute('aria-hidden', near ? 'true' : 'false');
      }
      function onScroll() { tryReveal(); updatePill(); }
      function tryReveal() {
        if (shown || !blown || !(atBottom() || lookInView())) return;
        shown = true;
        secret.hidden = false;
        requestAnimationFrame(() => {
          secret.classList.add('show');
          const w = wrap.closest('.f-win');
          if (w) w.scrollTo({ top: w.scrollHeight, behavior: reduceMotion ? 'auto' : 'smooth' });
        });
      }
      if (secretText) {
        secret = h('div', 'secret');
        secret.hidden = true;
        secret.append(h('p', 'secret-kicker', 'P.S.'), h('p', 'secret-text', secretText));
        wrap.append(secret);
        // watch for her reaching the bottom (the note scrolls inside the paper)
        setTimeout(() => {
          const w = wrap.closest('.f-win');
          if (w) w.addEventListener('scroll', onScroll, { passive: true });
        }, 0);
      }
      return wrap;
    }

    function buildPaper(it) {
      const paper = h('div', 'paper');
      const fold = makeFold(MONTHS[it.ymd.m - 1].slice(0, 3).toUpperCase(), it.ymd.d);
      paper.append(fold);
      const base = fold.querySelector('.f-base');
      // the inside of the letter: starts as a full-size sheet hidden under the flaps
      const win = h('div', 'f-win');
      const content = h('div', 'content');
      content.append(buildContent(it));
      win.append(content);
      base.append(win);
      const band = h('div', 'band', weekdayDate(it.ymd));
      const close = h('button', 'close');
      close.type = 'button';
      close.setAttribute('aria-label', 'Close note');
      close.innerHTML = X_SVG;
      base.append(band, close);
      const flaps = {};
      ['top', 'left', 'right', 'bottom'].forEach((s) => { flaps[s] = fold.querySelector('.f-flap.' + s); });
      return {
        paper, fold, base, win, content, band, close, flaps,
        label: fold.querySelector('.f-label'), creases: fold.querySelector('.f-creases'),
      };
    }

    async function openNote(i, srcBtn) {
      const it = items[i];
      const token = ++openToken;
      closing = false;
      finalized = false;
      anims.forEach((a) => { try { a.cancel(); } catch (e) { /* ignore */ } });
      anims = [];

      if (document.fonts && document.fonts.status === 'loading') {
        await Promise.race([document.fonts.ready, sleep(450)]);
        if (token !== openToken) return;
      }

      const P = buildPaper(it);
      stage.replaceChildren(P.paper);
      if (!viewer.open) {
        viewer.showModal();
        document.body.classList.add('modal-open');
      }
      // showModal() focuses the first link inside (e.g. a song button) and scrolls to it: undo that
      P.close.focus({ preventScroll: true });
      P.win.scrollTop = 0;
      viewer.setAttribute('aria-label', (it.content && it.content.title) || 'A note');

      seen.add(keyOf(it));
      saveSeen(seen);
      srcBtn.classList.remove('is-new');

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      // open sheet: nearly the whole screen on a phone, big on a laptop
      const W = Math.min(840, vw * 0.97);
      const Sw = Math.min(320, vw * 0.6, vh * 0.62);   // folded size while it unfolds
      const Sh = Sw / ASPECT;
      const pad = { l: 12, r: 12, t: 44, b: 12 };

      P.paper.style.setProperty('--s', Sw + 'px');
      P.paper.style.width = Sw + 'px';
      P.paper.style.height = Sh + 'px';
      P.content.style.width = (W - pad.l - pad.r) + 'px';
      const ch = P.content.offsetHeight;
      const Hmax = Math.max(Sh * 1.6, vh * 0.94);
      const H = clamp(Sh * 1.6, ch + pad.t + pad.b, Hmax);

      function finalize() {
        if (finalized || token !== openToken) return;
        finalized = true;
        P.paper.style.width = W + 'px';
        P.paper.style.height = H + 'px';
        P.win.style.left = pad.l + 'px';
        P.win.style.right = pad.r + 'px';
        P.win.style.top = pad.t + 'px';
        P.win.style.bottom = pad.b + 'px';
        P.fold.classList.add('is-open');
        anims.forEach((a) => { try { a.cancel(); } catch (e) { /* ignore */ } });
        anims = [];
        P.close.focus({ preventScroll: true });
        P.win.scrollTop = 0;
      }

      if (reduceMotion) {
        finalize();
      } else {
        const A = (el, kf, opt) => {
          const a = el.animate(kf, Object.assign({ fill: 'both' }, opt));
          anims.push(a);
          return a;
        };
        const slot = srcBtn.closest('.slot');
        const rot = parseFloat(slot.style.getPropertyValue('--r')) || 0;
        const rect = srcBtn.getBoundingClientRect();
        const dx = rect.left + rect.width / 2 - vw / 2;
        const dy = rect.top + rect.height / 2 - vh / 2;
        const sc = slot.offsetWidth / Sw;

        // 1. the folded note flies in from where it was sitting on the desk
        A(P.paper, [
          { transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(' + rot + 'deg) scale(' + sc + ')' },
          { transform: 'translate(0,0) rotate(0deg) scale(1)' },
        ], { duration: 520, easing: 'cubic-bezier(.22,1,.36,1)' });

        // 2. the label peels off, then the four flaps open one after another
        A(P.label, [{ opacity: 1, transform: 'translate(-50%,-50%) rotate(-3deg) scale(1)' },
          { opacity: 0, transform: 'translate(-50%,-62%) rotate(-9deg) scale(1.15)' }], { duration: 260, delay: 420, easing: 'ease-in' });
        A(P.creases, [{ opacity: 1 }, { opacity: 0 }], { duration: 300, delay: 560 });
        const open = {
          top: 'rotateX(180deg)', bottom: 'rotateX(-180deg)', left: 'rotateY(-180deg)', right: 'rotateY(180deg)',
        };
        const delay = { top: 520, left: 660, right: 660, bottom: 800 };
        Object.keys(open).forEach((k) => {
          A(P.flaps[k], [{ transform: 'none' }, { transform: open[k] }],
            { duration: 540, delay: delay[k], easing: 'cubic-bezier(.45,.05,.3,1)' });
          A(P.flaps[k], [{ opacity: 1 }, { opacity: 0 }], { duration: 240, delay: 1400 });
        });

        // 3. the sheet grows to full size, and the paper frame appears around the page
        const gDelay = 1420, gDur = 720, gEase = 'cubic-bezier(.3,.85,.25,1)';
        A(P.paper, [
          { width: Sw + 'px', height: Sh + 'px' },
          { width: W + 'px', height: H + 'px' },
        ], { duration: gDur, delay: gDelay, easing: gEase });
        A(P.win, [
          { left: '0px', right: '0px', top: '0px', bottom: '0px' },
          { left: pad.l + 'px', right: pad.r + 'px', top: pad.t + 'px', bottom: pad.b + 'px' },
        ], { duration: gDur, delay: gDelay, easing: gEase });

        // 4. writing and the X appear
        A(P.content, [{ opacity: 0 }, { opacity: 1 }], { duration: 420, delay: 1800 });
        A(P.band, [{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 1840 });
        A(P.close, [{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 1840 });

        Promise.all(anims.map((a) => a.finished)).then(finalize).catch(() => { /* cancelled */ });
        // tap the paper while it's unfolding to skip ahead
        P.paper.addEventListener('pointerdown', () => {
          if (!finalized) anims.forEach((a) => { try { a.finish(); } catch (e) { /* ignore */ } });
        });
      }

      P.close.addEventListener('click', closeNote);
    }

    function closeNote() {
      if (!viewer.open || closing) return;
      closing = true;
      openToken++;
      anims.forEach((a) => { try { a.cancel(); } catch (e) { /* ignore */ } });
      anims = [];
      const done = () => { viewer.close(); closing = false; };
      if (reduceMotion || !stage.animate) return done();
      const paper = stage.firstElementChild;
      if (paper) {
        paper.animate([{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(.9) translateY(10px)' }],
          { duration: 220, easing: 'ease-in', fill: 'forwards' });
      }
      setTimeout(done, 230);
    }

    notesEl.addEventListener('click', (e) => {
      const b = e.target.closest('.note');
      if (!b) return;
      const i = +b.dataset.index;
      if (nowMs() >= items[i].unlockAt) openNote(i, b);
      else nudgeLocked(b, items[i]);
    });

    // click on the dimmed area closes
    viewer.addEventListener('click', (e) => {
      if (e.target === viewer || e.target === stage) closeNote();
    });
    viewer.addEventListener('cancel', (e) => { e.preventDefault(); closeNote(); });
    viewer.addEventListener('close', () => {
      document.body.classList.remove('modal-open');
      stage.replaceChildren();
      closing = false;
      refresh();
    });

    /* ----------------------------- confetti ----------------------------- */
    let confettiOn = false;
    function launchConfetti() {
      if (reduceMotion || confettiOn) return;
      const cv = $('#confetti');
      const ctx = cv.getContext('2d');
      if (!ctx) return;
      confettiOn = true;
      if (typeof cv.showPopover === 'function') { try { cv.showPopover(); } catch (e) { /* ignore */ } }

      const dpr = window.devicePixelRatio || 1;
      const W = window.innerWidth;
      const H = window.innerHeight;
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const colors = ['#9ccff0', '#5aaee0', '#2f7fb8', '#f6d985', '#f7a8c4', '#8fe29b', '#ffffff'];
      const pieces = Array.from({ length: 150 }, () => ({
        x: Math.random() * W,
        y: -20 - Math.random() * H * 0.6,
        w: 6 + Math.random() * 7,
        h: 4 + Math.random() * 6,
        vx: -1 + Math.random() * 2,
        vy: 2 + Math.random() * 3.2,
        rot: Math.random() * Math.PI,
        vr: -0.12 + Math.random() * 0.24,
        c: colors[(Math.random() * colors.length) | 0],
      }));

      const t0 = performance.now();
      (function frame(t) {
        const age = t - t0;
        ctx.clearRect(0, 0, W, H);
        pieces.forEach((p) => {
          p.x += p.vx + Math.sin((p.y + age * 0.05) / 40) * 0.6;
          p.y += p.vy;
          p.rot += p.vr;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.globalAlpha = Math.max(0, 1 - Math.max(0, age - 3200) / 1200);
          ctx.fillStyle = p.c;
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          ctx.restore();
        });
        if (age < 4400) {
          requestAnimationFrame(frame);
        } else {
          ctx.clearRect(0, 0, W, H);
          if (typeof cv.hidePopover === 'function') { try { cv.hidePopover(); } catch (e) { /* ignore */ } }
          confettiOn = false;
        }
      })(t0);
    }

    /* -------------------------------- go -------------------------------- */
    refresh();
    setInterval(refresh, 20000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
  }

  try {
    init();
  } catch (err) {
    console.error(err);
    const box = document.createElement('p');
    box.style.cssText = 'margin:40px 20px;color:#7a2e2e;font-family:system-ui,sans-serif;text-align:center;position:relative;z-index:99';
    box.textContent = 'Setup problem: ' + err.message;
    document.body.prepend(box);
  }
})();
