/* Page behaviour: typing tagline, expand/collapse, scroll animations, Flash mode.
   (What the page says comes from data.js; how it's built is in render.js.) */
(function () {
  const S = window.SITE, Site = window.Site;
  const $ = (s) => document.querySelector(s);

  /* Typed tagline */
  (function typer() {
    const el = $("#typed");
    const lines = S.tagline;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { el.textContent = lines[0]; return; }
    let li = 0, ci = lines[0].length, del = true;
    function tick() {
      if (del) {
        ci--;
        if (ci <= 0) { del = false; li = (li + 1) % lines.length; }
      } else {
        ci++;
      }
      el.textContent = lines[li].slice(0, Math.max(0, ci));
      let wait = del ? 28 : 55 + Math.random() * 60;
      if (!del && ci >= lines[li].length) { del = true; wait = 2200; }
      setTimeout(tick, wait);
    }
    setTimeout(tick, 2400);
  })();

  /* Resume timeline: expand / collapse */
  if ($("#timeline")) $("#timeline").addEventListener("click", (e) => {
    const b = e.target.closest(".tl-toggle");
    if (!b) return;
    const list = document.getElementById(b.getAttribute("aria-controls"));
    list.hidden = !list.hidden;
    b.setAttribute("aria-expanded", String(!list.hidden));
    b.textContent = list.hidden ? "+ details" : "− less";
  });

  /* FCAS track: fill the line up to the last passed exam */
  const track = $("#track");
  function setFill() {
    const n = Site.exams.length;
    const target = Site.hasCredential("FCAS") ? 100 : Math.max(0, ((Site.passed - 0.5) / n) * 100);
    track.querySelector(".fill").style.width = target + "%";
  }

  /* Reveal panels on scroll, and hide them again when they leave,
     so the animations replay every time you scroll past. */
  const navLinks = [...document.querySelectorAll(".topbar nav a")];
  document.querySelectorAll(".panel").forEach((p) => {
    [...p.querySelectorAll(".timeline > li, .stop, .facts li, .card")].forEach((el, i) => el.style.setProperty("--i", i));
  });
  const io = new IntersectionObserver((entries) => {
    for (const en of entries) {
      const has = (sel) => en.target.querySelector(sel);
      if (en.isIntersecting) {
        en.target.classList.add("in");
        if (has("#track")) setFill();
        if (has("#map") && window.TravelMap) window.TravelMap.enter();
      } else {
        en.target.classList.remove("in");
        if (has("#track")) track.querySelector(".fill").style.width = "0%";
      }
    }
  }, { threshold: 0.1 });
  document.querySelectorAll(".panel").forEach((p) => io.observe(p));

  const spy = new IntersectionObserver((entries) => {
    for (const en of entries) {
      if (en.isIntersecting) navLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + en.target.id));
    }
  }, { rootMargin: "-45% 0px -50% 0px" });
  document.querySelectorAll("section[id]").forEach((s) => spy.observe(s));

  /* Secret: click the name 5x quickly (or long-press it on a phone) → Flash mode */
  function toggleFlash() {
    if (!Site.secretOn("flash")) return;
    window.Field.setTheme(window.Field.theme === "flash" ? "default" : "flash");
    window.Secrets.unlock("flash");
  }
  let press = null, pressed = false;
  $("#name").addEventListener("pointerdown", (e) => {
    pressed = false;
    const x = e.clientX, y = e.clientY;
    press = { x, y, t: setTimeout(() => { pressed = true; press = null; if (navigator.vibrate) navigator.vibrate(30); toggleFlash(); }, 600) };
  });
  const cancelPress = () => { if (press) { clearTimeout(press.t); press = null; } };
  $("#name").addEventListener("pointerup", cancelPress);
  $("#name").addEventListener("pointercancel", cancelPress);
  $("#name").addEventListener("pointermove", (e) => { if (press && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 12) cancelPress(); });
  $("#name").addEventListener("contextmenu", (e) => e.preventDefault());
  let clicks = [];
  $("#name").addEventListener("click", () => {
    if (pressed) { pressed = false; return; } // the long-press already fired
    const now = Date.now();
    clicks = clicks.filter((t) => now - t < 2000).concat(now);
    if (clicks.length >= 5) { clicks = []; toggleFlash(); }
  });
})();
