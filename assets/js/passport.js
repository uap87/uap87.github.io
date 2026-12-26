/* Passport stamps: one stamp per visited country thuds onto the screen.
   Triggers: type "passport" anywhere, the `passport` terminal command,
   or click/tap the country count in the travel section. */
(function () {
  const countries = window.Site.countries;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const INKS = ["var(--accent)", "var(--accent-2)", "#e23636", "#4a7bd8", "#b07cff"];
  let layer = null, timers = [];

  const flag = (cc) => cc ? String.fromCodePoint(...[...cc.toUpperCase()].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65)) : "✈";

  function clear() {
    timers.forEach(clearTimeout); timers = [];
    if (layer) { layer.remove(); layer = null; }
    document.removeEventListener("keydown", onKey);
  }
  function onKey(e) { if (e.key === "Escape") dismiss(); }
  function dismiss() {
    if (!layer) return;
    layer.classList.add("out");
    const l = layer; layer = null;
    setTimeout(() => { l.remove(); }, 500);
    timers.forEach(clearTimeout); timers = [];
    document.removeEventListener("keydown", onKey);
  }

  function stamp() {
    clear();
    layer = document.createElement("div");
    layer.className = "stamps";
    layer.setAttribute("aria-hidden", "true");
    layer.addEventListener("click", dismiss);
    document.body.appendChild(layer);
    document.addEventListener("keydown", onKey);

    // spread stamps over a loose grid so they don't pile up in one spot
    const list = [...countries].sort(() => Math.random() - 0.5);
    const cols = Math.ceil(Math.sqrt(list.length * (innerWidth / innerHeight)));
    const rows = Math.ceil(list.length / cols);
    list.forEach((c, i) => {
      const el = document.createElement("div");
      el.className = "stamp" + (i % 3 === 0 ? " round" : "");
      const col = i % cols, row = Math.floor(i / cols);
      const x = ((col + 0.5) / cols) * 100 + (Math.random() - 0.5) * (60 / cols);
      const y = ((row + 0.5) / rows) * 100 + (Math.random() - 0.5) * (50 / rows);
      el.style.left = Math.min(90, Math.max(10, x)) + "%";
      el.style.top = Math.min(88, Math.max(12, y)) + "%";
      el.style.setProperty("--rot", (Math.random() * 36 - 18).toFixed(1) + "deg");
      el.style.setProperty("--ink", INKS[i % INKS.length]);
      el.innerHTML = `<span class="st-flag">${flag(c.cc)}</span><span class="st-name">${c.name}</span><span class="st-sub">✈ admitted</span>`;
      const show = () => {
        if (!layer) return;
        layer.appendChild(el);
        if (!reduced && i % 4 === 0) { document.body.classList.add("thud"); setTimeout(() => document.body.classList.remove("thud"), 140); }
      };
      if (reduced) show(); else timers.push(setTimeout(show, 200 + i * 170));
    });

    const total = reduced ? 0 : 200 + list.length * 170;
    timers.push(setTimeout(() => {
      if (!layer) return;
      const tag = document.createElement("div");
      tag.className = "stamps-caption mono";
      tag.textContent = `${countries.length} countries and counting · click anywhere to close`;
      layer.appendChild(tag);
    }, total + 200));
    timers.push(setTimeout(dismiss, total + 6000));
    window.Secrets.unlock("passport");
  }

  // click / tap / Enter on the country count
  const stat = document.getElementById("travel-stats");
  if (stat && window.Site.secretOn("passport")) {
    stat.addEventListener("click", (e) => { if (e.target.closest(".stat-countries")) stamp(); });
    stat.addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && e.target.closest(".stat-countries")) { e.preventDefault(); stamp(); } });
  }

  window.Passport = { stamp, dismiss };
})();
