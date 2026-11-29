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

  const shortDate = (ymd) => MONTHS[ymd.m - 1].slice(0, 3) + ' ' + ymd.d;
  const longDate = (ymd) => MONTHS[ymd.m - 1] + ' ' + ymd.d;
  const weekdayDate = (ymd) =>
    WEEKDAYS[new Date(Date.UTC(ymd.y, ymd.m - 1, ymd.d)).getUTCDay()] + ', ' + longDate(ymd);

  function ordinal(n) {
    const s = ['th', 'st', 'nd', 'rd'];
    const v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
  }

  const hour12 = (hr) => (hr % 12 || 12) + (hr < 12 ? ' AM' : ' PM');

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

  // The folded paper: patterned frame, four flaps folded in, white window with the date.
  function makeFold(mon, day) {
    const f = h('div', 'fold');
    const base = h('div', 'f-base');
    const win = h('div', 'f-win');
    const date = h('div', 'f-date');
    date.append(h('span', 'f-mon', mon), h('span', 'f-day', String(day)));
    win.append(date);
    base.append(win);
    f.append(base);
    ['top', 'left', 'right', 'bottom'].forEach((side) => {
      const fl = h('div', 'f-flap ' + side);
      fl.append(h('i', 'f-front'), h('i', 'f-back'));
      f.append(fl);
    });
    return f;
  }

  const LOCK_SVG =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
  const HEART_SVG =
    '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 21C4 15 2 11 2 8a5 5 0 0 1 10-1 5 5 0 0 1 10 1c0 3-2 7-10 13z"/></svg>';
  const X_SVG =
    '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';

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
      return { li, b, size: 0, cx: 0, cy: 0 };
    });
    const buttons = slots.map((s) => s.b);

    /* ----------------------------- layout ----------------------------- */
    let lastW = 0;
    let io = null;

    function observe(el) {
      if (io) io.observe(el);
      else el.classList.add('in');
    }

    function layout() {
      const deskW = desk.clientWidth;
      lastW = deskW;
      const fieldW = field.clientWidth;
      const S = clamp(104, fieldW * 0.31, 152);
      const rowH = S * 1.06;
      const padTop = S * 0.7;
      const xs = [0.27, 0.72];

      let maxY = 0;
      slots.forEach((s, i) => {
        const it = items[i];
        const r = rng(7000 + i * 131);
        const fin = it.kind === 'finale';
        const size = (fin ? S * 1.22 : S) * (0.95 + r() * 0.1);
        let cx = fieldW * ((fin ? 0.5 : xs[i % 2]) + (r() - 0.5) * 0.07);
        cx = clamp(size * 0.62, cx, fieldW - size * 0.62);
        const cy = padTop + i * rowH + (fin ? S * 0.35 : 0) + (r() - 0.5) * S * 0.16;
        s.size = size; s.cx = cx; s.cy = cy;
        s.rot = (r() * 2 - 1) * (fin ? 5 : 11);
        const st = s.li.style;
        st.left = (cx - size / 2).toFixed(1) + 'px';
        st.top = (cy - size / 2).toFixed(1) + 'px';
        st.width = st.height = size.toFixed(1) + 'px';
        st.setProperty('--s', size.toFixed(1) + 'px');
        st.setProperty('--r', s.rot.toFixed(1) + 'deg');
        maxY = Math.max(maxY, cy + size / 2);
      });

      const fin = slots[slots.length - 1];
      const cakeW = clamp(150, S * 1.35, 200);
      const cakeH = cakeW * 0.94;
      const fieldH = Math.ceil(fin.cy + fin.size / 2 + cakeH * 0.9 + 20);
      field.style.height = fieldH + 'px';

      // the dotted trail connecting the notes in order
      const trail = $('#trail');
      trail.setAttribute('width', fieldW);
      trail.setAttribute('height', fieldH);
      trail.setAttribute('viewBox', '0 0 ' + fieldW + ' ' + fieldH);
      let d = 'M' + slots[0].cx.toFixed(1) + ' ' + slots[0].cy.toFixed(1);
      for (let i = 1; i < slots.length; i++) {
        const a = slots[i - 1], b = slots[i];
        const k = (b.cy - a.cy) * 0.6;
        d += ' C' + a.cx.toFixed(1) + ' ' + (a.cy + k).toFixed(1) + ' ' + b.cx.toFixed(1) + ' ' + (b.cy - k).toFixed(1) +
          ' ' + b.cx.toFixed(1) + ' ' + b.cy.toFixed(1);
      }
      $('#trail-path').setAttribute('d', d);

      slots.forEach((s) => observe(s.li));
      placeDecor(deskW, fieldW, S, cakeW);
    }

    function placeDecor(deskW, fieldW, S, cakeW) {
      decor.replaceChildren();
      const deskH = desk.offsetHeight;
      const fieldLeft = (deskW - fieldW) / 2;
      const fieldTop = field.offsetTop;
      const sc = clamp(0.85, deskW / 390, 1.45);
      const r = rng(424242);
      const photos = CONFIG.deskPhotos || [];
      let polIdx = 0;

      function add(kind, x, y, rot, scale) {
        const spec = DECOR.kinds[kind];
        const el = h('div', 'dc rv' + (spec && spec.twinkle ? ' twinkle' : ''));
        const w = (kind === 'polaroid' ? 78 : spec.w) * sc * (scale || 1);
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
          el.innerHTML = DECOR.svg(kind);
        }
        decor.append(el);
        observe(el);
      }

      // hero corner pieces
      add('hat', deskW * 0.8, 52 * sc, 10, 1);
      add('disco', deskW * 0.13, 58 * sc, -7, 1);
      add('starBlue', deskW * 0.36, 30 * sc, -14, 0.85);
      add('starGold', deskW * 0.62, 26 * sc, 12, 0.8);
      add('tapeYellow', deskW * 0.5, 150 * sc, -8, 0.9);

      // scatter the rest through the gaps between notes
      const pool = ['tapeBlue', 'polaroid', 'starGold', 'pencil', 'flower', 'smiley', 'starBlue', 'clip',
        'heart', 'tapeYellow', 'cloud', 'sun', 'foilStar', 'polaroid', 'tapePink', 'pencil', 'starGold',
        'smiley', 'flower', 'heart', 'polaroid', 'clip', 'cloud', 'starBlue', 'tapeBlue', 'polaroid', 'sun',
        'tapePink', 'foilStar', 'pencil'];
      const fin = slots[slots.length - 1];
      const startY = fieldTop + 60;
      const endY = fieldTop + fin.cy - fin.size * 0.7;
      const gap = 150 * clamp(0.9, sc, 1.2);
      let k = 0;
      for (let y = startY; y < endY; y += gap * (0.75 + r() * 0.5)) {
        const kind = pool[k++ % pool.length];
        let best = null, bestD = -1e9;
        for (let t = 0; t < 10; t++) {
          const x = deskW * (0.05 + r() * 0.9);
          const yy = y + (r() - 0.5) * gap * 0.7;
          let dmin = 1e9;
          slots.forEach((s) => {
            const dx = x - (fieldLeft + s.cx), dy = yy - (fieldTop + s.cy);
            dmin = Math.min(dmin, Math.hypot(dx, dy) - s.size * 0.62);
          });
          if (dmin > bestD) { bestD = dmin; best = { x, yy }; }
        }
        add(kind, best.x, best.yy, (r() * 2 - 1) * 38, 0.9 + r() * 0.25);
      }

      // the cake, tucked under the birthday note
      const cakeX = fieldLeft + fin.cx;
      const cakeY = fieldTop + fin.cy + fin.size / 2 + cakeW * 0.94 * 0.42;
      const cake = h('div', 'dc');
      cake.style.left = cakeX + 'px';
      cake.style.top = cakeY + 'px';
      cake.style.width = cakeW + 'px';
      cake.style.setProperty('--r', '-2deg');
      cake.innerHTML = DECOR.svg('cake');
      decor.append(cake);
      add('starGold', fieldLeft + fin.cx - cakeW * 0.75, cakeY + 10, -10, 0.8);
      add('foilStar', fieldLeft + fin.cx + cakeW * 0.8, cakeY - 6, 14, 0.85);
      add('tapeBlue', fieldLeft + fin.cx + cakeW * 0.55, cakeY + cakeW * 0.5, -12, 0.9);
      void deskH;
    }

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
    let current = -1;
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

    function buildContent(it) {
      const c = it.content;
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
      [].concat(c.photo || []).forEach((p) => frag.append(mediaPhoto(p)));
      if (c.video) frag.append(mediaVideo(c.video, c.poster));
      if (c.audio) frag.append(mediaAudio(c.audio));
      if (c.reason) {
        const text = h('div', 'v-text');
        String(c.reason).trim().split(/\n\s*\n/).forEach((para) => text.append(h('p', '', para.trim())));
        frag.append(text);
      }
      if (c.link && isHttp(c.link.url)) {
        const a = h('a', 'pill', c.link.label || 'Open');
        a.href = c.link.url; a.target = '_blank'; a.rel = 'noopener noreferrer';
        frag.append(a);
      }
      if (c.signoff) frag.append(h('p', 'signoff', c.signoff));
      return frag;
    }

    function buildPaper(it) {
      const paper = h('div', 'paper');
      const fold = makeFold(MONTHS[it.ymd.m - 1].slice(0, 3).toUpperCase(), it.ymd.d);
      paper.append(fold);
      const base = fold.querySelector('.f-base');
      const win = fold.querySelector('.f-win');
      const content = h('div', 'content');
      content.append(buildContent(it));
      win.append(content);
      const band = h('div', 'band', weekdayDate(it.ymd));
      const close = h('button', 'close');
      close.type = 'button';
      close.setAttribute('aria-label', 'Close note');
      close.innerHTML = X_SVG;
      base.append(band, close);
      const flaps = {};
      ['top', 'left', 'right', 'bottom'].forEach((s) => { flaps[s] = fold.querySelector('.f-flap.' + s); });
      return { paper, fold, base, win, content, band, close, flaps, date: fold.querySelector('.f-date') };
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
      current = i;

      const P = buildPaper(it);
      stage.replaceChildren(P.paper);
      if (!viewer.open) {
        viewer.showModal();
        document.body.classList.add('modal-open');
      }
      viewer.setAttribute('aria-label', (it.content && it.content.title) || 'A note');

      seen.add(keyOf(it));
      saveSeen(seen);
      srcBtn.classList.remove('is-new');

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const W = Math.min(520, vw * 0.92);
      const S = Math.min(230, vw * 0.5, vh * 0.36);
      const pad = { l: 16, r: 16, t: 46, b: 18 };

      P.paper.style.setProperty('--s', S + 'px');
      P.paper.style.width = S + 'px';
      P.paper.style.height = S + 'px';
      P.content.style.width = (W - pad.l - pad.r) + 'px';
      const ch = P.content.offsetHeight;
      const Hmax = Math.max(S * 1.3, Math.min(vh * 0.84, vh - 120));
      const H = clamp(S * 1.3, ch + pad.t + pad.b, Hmax);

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
        const sc = slot.offsetWidth / S;

        // 1. the folded note flies in from where it was sitting on the desk
        A(P.paper, [
          { transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(' + rot + 'deg) scale(' + sc + ')' },
          { transform: 'translate(0,0) rotate(0deg) scale(1)' },
        ], { duration: 520, easing: 'cubic-bezier(.22,1,.36,1)' });

        // 2. the four flaps open, one after another
        const open = {
          top: 'rotateX(180deg)', bottom: 'rotateX(-180deg)', left: 'rotateY(-180deg)', right: 'rotateY(180deg)',
        };
        const delay = { top: 480, left: 620, right: 620, bottom: 760 };
        Object.keys(open).forEach((k) => {
          A(P.flaps[k], [{ transform: 'none' }, { transform: open[k] }],
            { duration: 540, delay: delay[k], easing: 'cubic-bezier(.45,.05,.3,1)' });
          A(P.flaps[k], [{ opacity: 1 }, { opacity: 0 }], { duration: 240, delay: 1360 });
        });
        A(P.date, [{ opacity: 1 }, { opacity: 0 }], { duration: 200, delay: 1380 });

        // 3. the sheet grows to full size, the white window becomes the page
        const gDelay = 1380, gDur = 700, gEase = 'cubic-bezier(.3,.85,.25,1)';
        A(P.paper, [
          { width: S + 'px', height: S + 'px' },
          { width: W + 'px', height: H + 'px' },
        ], { duration: gDur, delay: gDelay, easing: gEase });
        A(P.win, [
          { left: S * 0.3 + 'px', right: S * 0.3 + 'px', top: S * 0.33 + 'px', bottom: S * 0.33 + 'px' },
          { left: pad.l + 'px', right: pad.r + 'px', top: pad.t + 'px', bottom: pad.b + 'px' },
        ], { duration: gDur, delay: gDelay, easing: gEase });

        // 4. writing and the X appear
        A(P.content, [{ opacity: 0 }, { opacity: 1 }], { duration: 420, delay: 1760 });
        A(P.band, [{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 1800 });
        A(P.close, [{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 1800 });

        Promise.all(anims.map((a) => a.finished)).then(finalize).catch(() => { /* cancelled */ });
        // tap the paper while it's unfolding to skip ahead
        P.paper.addEventListener('pointerdown', () => {
          if (!finalized) anims.forEach((a) => { try { a.finish(); } catch (e) { /* ignore */ } });
        });
      }

      P.close.addEventListener('click', closeNote);
      if (it.kind === 'finale') {
        setTimeout(() => { if (token === openToken && viewer.open) launchConfetti(); }, reduceMotion ? 0 : 1500);
      }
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

    grid_events();
    function grid_events() {
      notesEl.addEventListener('click', (e) => {
        const b = e.target.closest('.note');
        if (!b) return;
        const i = +b.dataset.index;
        if (nowMs() >= items[i].unlockAt) openNote(i, b);
        else nudgeLocked(b, items[i]);
      });
    }

    // click on the dimmed area closes
    viewer.addEventListener('click', (e) => {
      if (e.target === viewer || e.target === stage) closeNote();
    });
    viewer.addEventListener('cancel', (e) => { e.preventDefault(); closeNote(); });
    viewer.addEventListener('close', () => {
      document.body.classList.remove('modal-open');
      stage.replaceChildren();
      current = -1;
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
