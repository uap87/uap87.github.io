/* Constellation particle field: a lightweight particles.js replacement
   that the easter eggs can control (themes, speed, gravity, emoji rain). */
(function () {
  const canvas = document.getElementById("field");
  const ctx = canvas.getContext("2d");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const look = window.SITE.look || {};
  const hex = /^#[0-9a-f]{6}$/i.test(look.particleColor || "") ? look.particleColor : "#ffffff";
  const rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(",");
  const amount = look.particleAmount ?? 1;

  const THEMES = {
    default: { colors: [hex], line: rgb, speed: look.particleSpeed ?? 1 },
    eagles:  { colors: ["#69be28", "#a5acaf", "#ffffff"], line: "105,190,40", speed: 1 },
    spidey:  { colors: ["#e23636", "#4a7bd8", "#ffffff"], line: "226,54,54", speed: 1, web: true },
    flash:   { colors: ["#ffd400", "#ff9f1c", "#e23636"], line: "255,212,0", speed: 4.5 },
    party:   { colors: null, line: null, speed: 1.6 }
  };

  let W = 0, H = 0, DPR = 1;
  let dots = [];
  let emojis = [];
  let webs = [];              // spider-man web shots
  const WEB_LIFE = 1800;
  let theme = THEMES.default;
  let themeName = "default";
  let gravity = 0;
  let hue = 0;
  let base = 0, lastRefill = 0;               // resting particle count for this screen size
  const LIFE = 12000;         // clicked-in particles live this long (ms)
  const FADE = 1600;          // ...then fade out over this long
  const mouse = { x: -9999, y: -9999 };

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * DPR; canvas.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    base = Math.round(Math.min(90, Math.max(28, (W * H) / 18000)) * Math.min(3, Math.max(0, amount)));
    dots = dots.filter((d) => d.extra || d.die);
    let kept = 0;
    while (kept < base) { dots.push(makeDot()); kept++; }
  }

  function makeDot(x, y, extra = false, fadeIn = false) {
    const a = Math.random() * Math.PI * 2;
    const s = 0.25 + Math.random() * 0.55;
    return {
      x: x ?? Math.random() * W, y: y ?? Math.random() * H,
      vx: Math.cos(a) * s, vy: Math.sin(a) * s,
      r: 1 + Math.random() * 2.2,
      c: Math.random(),
      extra, born: extra || fadeIn ? performance.now() : -1e9, die: 0, a: 1
    };
  }

  function colorFor(d) {
    if (themeName === "party") return `hsl(${(hue + d.c * 360) % 360} 90% 65%)`;
    const cs = theme.colors;
    return cs[Math.floor(d.c * cs.length) % cs.length];
  }
  function lineColor(alpha, d) {
    if (themeName === "party") return `hsla(${(hue + d.c * 360) % 360}, 90%, 65%, ${alpha})`;
    return `rgba(${theme.line},${alpha})`;
  }

  function step() {
    ctx.clearRect(0, 0, W, H);
    hue = (hue + 0.6) % 360;
    const sp = theme.speed;
    const LINK = Math.min(150, W / 7);

    // life cycle: fade in, clicked-in dots expire, popped dots burst and vanish
    const now = performance.now();
    for (const d of dots) {
      const age = now - d.born;
      d.a = Math.min(1, age / 500);
      if (d.extra && age > LIFE) { d.a = Math.max(0, 1 - (age - LIFE) / FADE); if (d.a === 0) d.gone = true; }
      if (d.die) { const t = (now - d.die) / 320; d.a = Math.max(0, 1 - t); d.r *= 1.06; if (t >= 1) d.gone = true; }
    }
    if (dots.some((d) => d.gone)) dots = dots.filter((d) => !d.gone);
    // slowly refill popped resting dots
    if (now - lastRefill > 900 && dots.filter((d) => !d.extra && !d.die).length < base) {
      lastRefill = now; dots.push(makeDot(undefined, undefined, false, true));
    }

    for (const d of dots) {
      if (gravity) {
        d.vy += gravity;
        d.x += d.vx * sp; d.y += d.vy;
        if (d.y > H + 20) { d.y = -10 - Math.random() * H * 0.5; d.vy = 0; }
      } else {
        d.x += d.vx * sp; d.y += d.vy * sp;
        if (d.x < 0 || d.x > W) d.vx *= -1;
        if (d.y < 0 || d.y > H) d.vy *= -1;
        d.x = Math.max(0, Math.min(W, d.x));
        d.y = Math.max(0, Math.min(H, d.y));
      }
    }

    // links between dots
    ctx.lineWidth = theme.web ? 0.8 : 1;
    for (let i = 0; i < dots.length; i++) {
      const a = dots[i];
      for (let j = i + 1; j < dots.length; j++) {
        const b = dots[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const dist = Math.hypot(dx, dy);
        if (dist < LINK) {
          ctx.strokeStyle = lineColor((1 - dist / LINK) * 0.35 * Math.min(a.a, b.a), a);
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
      // grab: link to cursor
      const mdx = a.x - mouse.x, mdy = a.y - mouse.y;
      const md = Math.hypot(mdx, mdy);
      const GRAB = theme.web ? 260 : 190;
      if (md < GRAB) {
        ctx.strokeStyle = lineColor((1 - md / GRAB) * 0.8 * a.a, a);
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
      }
    }

    for (const d of dots) {
      ctx.fillStyle = colorFor(d);
      ctx.globalAlpha = 0.75 * d.a;
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;

    // web shots: strands to nearby dots + a little web at the impact point
    if (webs.length) {
      webs = webs.filter((w) => now - w.born < WEB_LIFE);
      for (const w of webs) {
        const t = (now - w.born) / WEB_LIFE;
        const grow = Math.min(1, (now - w.born) / 140);
        const alpha = t < 0.6 ? 1 : 1 - (t - 0.6) / 0.4;
        ctx.strokeStyle = `rgba(255,255,255,${0.85 * alpha})`;
        ctx.lineWidth = 1;
        for (const d of w.targets) {
          if (d.gone) continue;
          ctx.beginPath(); ctx.moveTo(w.x, w.y);
          ctx.lineTo(w.x + (d.x - w.x) * grow, w.y + (d.y - w.y) * grow); ctx.stroke();
        }
        const R = 34 * grow, SPOKES = 8;
        ctx.beginPath();
        for (let k = 0; k < SPOKES; k++) {
          const ang = w.rot + (k / SPOKES) * Math.PI * 2;
          ctx.moveTo(w.x, w.y); ctx.lineTo(w.x + Math.cos(ang) * R, w.y + Math.sin(ang) * R);
        }
        for (const ring of [0.35, 0.65, 1]) {
          for (let k = 0; k <= SPOKES; k++) {
            const ang = w.rot + (k / SPOKES) * Math.PI * 2;
            const sag = k % 2 ? 0.9 : 1;           // slight droop between spokes
            const px = w.x + Math.cos(ang) * R * ring * sag, py = w.y + Math.sin(ang) * R * ring * sag;
            k ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
          }
        }
        ctx.stroke();
        if (t < 0.45) {
          ctx.fillStyle = `rgba(226,54,54,${1 - t / 0.45})`;
          ctx.font = "600 13px JetBrains Mono, monospace"; ctx.textAlign = "center";
          ctx.fillText("thwip!", w.x, w.y - R - 10 - t * 30);
        }
      }
    }

    // emoji rain
    if (emojis.length) {
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      for (const e of emojis) {
        if (e.slow) { e.vy = Math.min(e.vy + 0.03, 1.8); e.vx = Math.sin(e.y / 60) * 0.8; e.rot = e.vx * 0.12; }
        else e.vy += 0.12;
        e.x += e.vx; e.y += e.vy; e.rot += e.vr;
        ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(e.rot);
        ctx.font = `${e.size}px serif`; ctx.fillText(e.ch, 0, 0); ctx.restore();
      }
      emojis = emojis.filter((e) => e.y < H + 60);
    }

    requestAnimationFrame(step);
  }

  function drawStatic() {
    // reduced-motion: draw a single still frame
    ctx.clearRect(0, 0, W, H);
    for (const d of dots) {
      ctx.fillStyle = colorFor(d); ctx.globalAlpha = 0.6;
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  window.addEventListener("resize", () => { resize(); if (reduced) drawStatic(); });
  window.addEventListener("pointermove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });
  window.addEventListener("pointerleave", () => { mouse.x = mouse.y = -9999; });
  const isUI = (t) => t.closest("a, button, input, .terminal, .panel, svg, .topbar, .hero h1, .socials");
  // click empty space: add a few particles (they fade out on their own after a while)
  document.addEventListener("click", (e) => {
    if (isUI(e.target)) return;
    if (themeName === "spidey" && !reduced && window.Site.secretOn("thwip")) {
      // web-shooters: strands to the nearest dots
      const targets = dots.filter((d) => !d.die)
        .map((d) => [d, Math.hypot(d.x - e.clientX, d.y - e.clientY)])
        .sort((a, b) => a[1] - b[1]).slice(0, 5).map(([d]) => d);
      webs.push({ x: e.clientX, y: e.clientY, born: performance.now(), rot: Math.random(), targets });
      if (webs.length > 12) webs.shift();
      if (window.Secrets) window.Secrets.unlock("thwip");
      return;
    }
    for (let i = 0; i < 4; i++) dots.push(makeDot(e.clientX + (Math.random() - 0.5) * 20, e.clientY + (Math.random() - 0.5) * 20, true));
    const extras = dots.filter((d) => d.extra && !d.die);
    if (extras.length > 60) extras.slice(0, extras.length - 60).forEach((d) => (d.die = performance.now()));
  });
  // right-click empty space: pop the particles near the cursor
  document.addEventListener("contextmenu", (e) => {
    if (isUI(e.target) || reduced) return;
    e.preventDefault();
    const now = performance.now();
    for (const d of dots) if (!d.die && Math.hypot(d.x - e.clientX, d.y - e.clientY) < 110) d.die = now;
  });

  resize();
  if (reduced) drawStatic(); else requestAnimationFrame(step);

  window.Field = {
    themes: Object.keys(THEMES),
    get theme() { return themeName; },
    setTheme(name) {
      if (!THEMES[name]) return false;
      themeName = name; theme = THEMES[name];
      document.body.classList.remove(...Object.keys(THEMES).map((t) => "theme-" + t));
      if (name !== "default") document.body.classList.add("theme-" + name);
      if (reduced) drawStatic();
      return true;
    },
    rain(chars, count = 40) {
      if (reduced) return;
      for (let i = 0; i < count; i++) {
        emojis.push({
          ch: chars[Math.floor(Math.random() * chars.length)],
          x: Math.random() * W, y: -40 - Math.random() * H * 0.6,
          vx: (Math.random() - 0.5) * 1.5, vy: Math.random() * 2,
          rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.08,
          size: 22 + Math.random() * 22
        });
      }
    },
    get count() { return dots.filter((d) => !d.die).length; },
    reset() {
      const now = performance.now();
      dots.forEach((d) => { if (d.extra) d.die = now; });
    },
    skydive(ms = 4500) {
      if (reduced) return;
      gravity = 0.18;
      for (const d of dots) d.vy = Math.random() * 2;
      emojis.push({ ch: "🪂", x: W / 2, y: -60, vx: 0, vy: 0, rot: 0, vr: 0, size: 64, slow: true });
      setTimeout(() => {
        gravity = 0;
        for (const d of dots) {
          const a = Math.random() * Math.PI * 2, s = 0.25 + Math.random() * 0.55;
          d.vx = Math.cos(a) * s; d.vy = Math.sin(a) * s;
          if (d.y < 0) d.y = Math.random() * H;
        }
      }, ms);
    }
  };
})();
