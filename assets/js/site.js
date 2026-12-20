(function () {
  const S = window.SITE;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  $("#year").textContent = new Date().getFullYear();

  /* Optional photo + resume PDF */
  if (S.photo) { $("#photo").src = S.photo; $("#photo-slot").hidden = false; }
  if (S.resumePdf) { $("#resume-pdf").href = S.resumePdf; $("#resume-actions").hidden = false; }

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

  /* Resume timeline */
  $("#timeline").innerHTML = S.experience.map((x, i) => `
    <li>
      <div class="tl-when">${esc(x.when)}</div>
      <div class="tl-head">
        <span class="tl-title">${esc(x.title)}</span>
        <span class="tl-org">@ <a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.org)}</a> · ${esc(x.where)}</span>
      </div>
      <div class="tags">${x.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>
      <ul class="tl-points" id="tl-${i}" ${i === 0 ? "" : "hidden"}>${x.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>
      <button class="tl-toggle" type="button" aria-expanded="${i === 0}" aria-controls="tl-${i}">${i === 0 ? "− less" : "+ details"}</button>
    </li>`).join("");
  $("#timeline").addEventListener("click", (e) => {
    const b = e.target.closest(".tl-toggle");
    if (!b) return;
    const list = document.getElementById(b.getAttribute("aria-controls"));
    list.hidden = !list.hidden;
    b.setAttribute("aria-expanded", String(!list.hidden));
    b.textContent = list.hidden ? "+ details" : "− less";
  });

  $("#skills").innerHTML = Object.entries(S.skills).map(([k, v]) =>
    `<div><h3>${esc(k)}</h3><div class="tags">${v.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div></div>`
  ).join("");

  /* FCAS track */
  const exams = S.exams;
  const passed = exams.filter((e) => e.status === "passed").length;
  const track = $("#track");
  track.style.setProperty("--n", exams.length);
  const statusLabel = { passed: "✓", awaiting: "?", sitting: "…", upcoming: "" };
  track.innerHTML = `<div class="fill"></div>` + exams.map((e, i) => {
    let flag = "";
    if (e.milestone) {
      const done = e.milestone === "FCAS" ? S.fcas : e.status === "passed";
      flag = `<span class="flag ${done ? "" : "pending"}">${e.milestone}${done ? " ✓" : ""}</span>`;
    }
    return `<div class="stop ${e.status}" title="${esc(e.name)}: ${esc(e.status)}, ${esc(e.date)}">
      ${flag}<div class="dot">${statusLabel[e.status] ?? ""}</div>
      <div class="ex">${esc(e.name)}</div><div class="dt">${esc(e.date)}</div>${e.status === "awaiting" ? `<div class="dt pend">result pending</div>` : ""}
    </div>`;
  }).join("");
  const pct = Math.round((passed / exams.length) * 100);
  $("#fcas-summary").textContent = S.fcas
    ? `All ${exams.length} exams done. Fellow of the Casualty Actuarial Society. 🎉`
    : `${passed} of ${exams.length} exams passed (${pct}%). ${(() => {
        const left = exams.filter((e) => e.status !== "passed");
        if (left.some((e) => e.status === "awaiting")) return "Waiting on a result.";
        return left.length === 1 ? `One to go: ${left[0].name}.` : "";
      })()}`;
  // width of fill = center of last passed stop
  function setFill() {
    const n = exams.length;
    const target = S.fcas ? 100 : ((passed - 0.5) / n) * 100;
    track.querySelector(".fill").style.width = target + "%";
  }

  /* Reveal panels on scroll, and hide them again when they leave,
     so the animations replay every time you scroll past. */
  const navLinks = [...document.querySelectorAll(".topbar nav a")];
  document.querySelectorAll(".panel").forEach((p) => {
    [...p.querySelectorAll(".timeline > li, .stop, .facts li")].forEach((el, i) => el.style.setProperty("--i", i));
  });
  const io = new IntersectionObserver((entries) => {
    for (const en of entries) {
      const id = en.target.id;
      if (en.isIntersecting) {
        en.target.classList.add("in");
        if (id === "fcas") setFill();
        if (id === "travel" && window.TravelMap) window.TravelMap.enter();
      } else {
        en.target.classList.remove("in");
        if (id === "fcas") track.querySelector(".fill").style.width = "0%";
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
