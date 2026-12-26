/* "Price this risk": name a premium, then live through 1,000 simulated years.

   The model: the number of claims each year is Poisson. Each claim is a Pareto
   loss above your attachment point, capped at the most you agreed to pay.
   Every claim is covered. No expenses, investment income or taxes. */
(function () {
  const YEARS = 1000, RERUNS = 1000;
  const SAFE = 0.075; // going broke less often than this counts as a good price

  /* The deals. All invented. To change one:
       perYear     claims per year, on average (0.1 = one every 10 years)
       attach      size of loss where you start paying; with tail, sets how big claims get
       tail        lower = nastier surprises
       limit       the most you pay on one claim
       capital     what you start with
       walkAt      the client leaves if you charge more than this
       slider      [lowest, highest, step, starting price]
       unit        "M" or "K" */
  const DEALS = [
    { key: "hurricane", icon: "🌀", name: "Hurricane", unit: "M", perYear: 0.1, attach: 100, tail: 1.5, limit: 100, capital: 200, walkAt: 15,
      slider: [1, 25, 0.5, 5], event: "storm", often: "1 every 10 years",
      text: "A Florida home insurer wants help with the big storms. Most years, nothing happens. Then one does." },
    { key: "quake", icon: "🏚️", name: "Earthquake", unit: "M", perYear: 0.02, attach: 200, tail: 0.8, limit: 200, capital: 300, walkAt: 9,
      slider: [0.5, 12, 0.25, 2], event: "quake", often: "1 every 50 years",
      text: "A California insurer wants earthquake cover. You could go decades without a claim, which makes it very easy to underprice." },
    { key: "pizza", icon: "🍕", name: "Pizza ovens", unit: "K", perYear: 3, attach: 20, tail: 1.6, limit: 100, capital: 150, walkAt: 115,
      slider: [20, 200, 5, 50], event: "fire", often: "3 every year",
      text: "A group of Naples pizzerias wants cover for kitchen fires. Small claims, but they never stop coming." }
  ];

  /* ---- the math (no page needed, so it can be tested on its own) ---- */
  const averageClaim = (d) => (d.attach / (d.tail - 1)) * (1 - Math.pow(d.attach / (d.attach + d.limit), d.tail - 1));
  const breakEven = (d) => d.perYear * averageClaim(d);
  const claim = (d) => Math.min(d.limit, d.attach * (Math.pow(1 - Math.random(), -1 / d.tail) - 1));
  function yearLoss(d, p0) {
    let total = 0, p = Math.random();
    while (p > p0) { total += claim(d); p *= Math.random(); } // Poisson count, one claim at a time
    return total;
  }
  function play(d, premium) {
    const p0 = Math.exp(-d.perYear), capital = [d.capital], losses = [0];
    let c = d.capital, broke = 0;
    for (let y = 1; y <= YEARS; y++) {
      const loss = yearLoss(d, p0);
      c += premium - loss;
      capital.push(c); losses.push(loss);
      if (c < 0) { broke = y; break; }
    }
    return { capital, losses, broke };
  }
  // the same price in many other possible histories: how often do you go broke?
  function chanceOfRuin(d, premium, runs = RERUNS) {
    const p0 = Math.exp(-d.perYear);
    let ruined = 0;
    for (let r = 0; r < runs; r++) {
      let c = d.capital;
      for (let y = 0; y < YEARS; y++) {
        c += premium - yearLoss(d, p0);
        if (c < 0) { ruined++; break; }
      }
    }
    return ruined / runs;
  }
  window.RiskGame = { DEALS, breakEven, averageClaim, yearLoss, play, chanceOfRuin };

  /* ---- the page ---- */
  const root = typeof document !== "undefined" && document.getElementById("risk-game");
  if (!root) return;
  const $ = (s) => root.querySelector(s);
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let deal = DEALS[0], result = null, shown = 0, frame = 0;

  const money = (n, d = deal) => {
    const big = 1000, up = d.unit === "K" ? "M" : "B";
    const sign = n < 0 ? "-" : "", a = Math.abs(n);
    if (!n) return "$0";
    if (a >= big) return `${sign}$${+(a / big).toFixed(1)}${up}`;
    return `${sign}$${a >= 100 ? Math.round(a) : +a.toFixed(a < 10 ? 2 : 1)}${d.unit}`;
  };

  root.innerHTML = `
    <div class="risk-deals" role="group" aria-label="Pick a deal">${DEALS.map((d) =>
      `<button type="button" data-deal="${d.key}"><span aria-hidden="true">${d.icon}</span> ${d.name}</button>`).join("")}</div>
    <p class="risk-text"></p>
    <dl class="risk-facts mono"></dl>
    <div class="risk-controls">
      <label for="risk-premium">Your price <output class="mono" for="risk-premium"></output> <span>a year</span></label>
      <input id="risk-premium" type="range" />
      <button type="button" class="btn risk-go">Sign it, run 1,000 years</button>
    </div>
    <div class="risk-result" hidden>
      <div role="status"><h3 class="risk-verdict"></h3><p class="risk-why"></p></div>
      <figure class="risk-chart">
        <figcaption class="mono">Your money at the end of each year</figcaption>
        <div class="risk-canvas"><canvas role="img"></canvas><div class="tooltip mono" hidden></div></div>
      </figure>
      <dl class="risk-facts risk-stats mono"></dl>
    </div>
    <p class="risk-note">Made-up deals and simplified math: no expenses, investment income or taxes.</p>`;

  const slider = $("#risk-premium"), out = $("output"), go = $(".risk-go"), box = $(".risk-result");
  const canvas = $("canvas"), ctx = canvas.getContext("2d"), tip = $(".tooltip");
  const facts = (list) => list.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("");

  function choose(key) {
    deal = DEALS.find((d) => d.key === key);
    root.querySelectorAll("[data-deal]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.deal === key)));
    $(".risk-text").textContent = deal.text;
    $(".risk-facts").innerHTML = facts([
      [`${deal.event}s that reach you`, deal.often],
      [`average bill per ${deal.event}`, money(Math.round(averageClaim(deal)))],
      [`most you pay per ${deal.event}`, money(deal.limit)],
      ["money you start with", money(deal.capital)]
    ]);
    [slider.min, slider.max, slider.step] = deal.slider;
    slider.value = deal.slider[3];
    showPrice(); clear();
  }
  function showPrice() {
    out.textContent = money(+slider.value);
    slider.setAttribute("aria-valuetext", `${money(+slider.value)} a year`);
  }
  function clear() { cancelAnimationFrame(frame); result = null; box.hidden = true; tip.hidden = true; go.disabled = false; }

  const known = {}; // same price, same odds: work them out once
  const howOften = (p) => (p < 0.01 ? "less than 1% of the time" : p > 0.99 ? "almost every time" : `about ${Math.round(p * 100)}% of the time`);

  function verdict(price) {
    const fair = breakEven(deal), avg = money(+fair.toFixed(1)), chance = (known[deal.key + price] ??= chanceOfRuin(deal, price)), broke = result.broke;
    const others = `In 1,000 replays at this price, you go broke ${howOften(chance)}.`;
    if (price < fair) return broke
      ? [`Broke in year ${broke}.`, `Claims average ${avg} a year and you charged ${money(price)}. Sooner or later, that catches up with you. ${others}`]
      : ["You made it. Don't do that again.", `You charged less than the ${avg} a year that claims cost on average. ${others}`];
    const markup = `Claims average ${avg} a year, so you charged ${Math.round((price / fair - 1) * 100)}% on top.`;
    if (chance <= SAFE) return broke
      ? [`Broke in year ${broke}. That was bad luck.`, `Your price was good. ${markup} ${others} This was one of those times.`]
      : ["Nicely priced.", `${markup} That was enough to ride out the bad streaks, and the client still said yes. ${others}`];
    return broke
      ? [`Broke in year ${broke}.`, `${markup} That covers a normal run of years, but not a bad streak. ${others}`]
      : ["You survived. You also got lucky.", `${markup} ${others}`];
  }

  function run() {
    clear();
    const price = +slider.value, chart = $(".risk-chart"), stats = $(".risk-stats");
    box.hidden = false;
    if (price > deal.walkAt) {
      chart.hidden = stats.hidden = true;
      $(".risk-verdict").textContent = "No deal.";
      $(".risk-why").textContent = `At ${money(price)} a year, the client found a cheaper quote. Bring it down and try again.`;
      return;
    }
    chart.hidden = stats.hidden = false;
    result = play(deal, price);
    const [head, why] = verdict(price), n = result.capital.length - 1, paid = result.losses.reduce((a, b) => a + b, 0);
    const finish = () => {
      shown = n; draw(); go.disabled = false;
      $(".risk-verdict").textContent = head;
      $(".risk-why").textContent = why;
      stats.innerHTML = facts([
        ["years in business", n.toLocaleString("en-US")], ["premium collected", money(price * n)],
        ["claims paid", money(paid)], ["worst year of claims", money(Math.max(...result.losses))]
      ]);
      canvas.setAttribute("aria-label", `Line chart of your money over ${n} years, from ${money(deal.capital)} to ${money(result.capital[n])}. ${head}`);
    };
    if (reduced) return finish();
    go.disabled = true;
    $(".risk-verdict").textContent = "Running…"; $(".risk-why").textContent = "";
    stats.innerHTML = facts([["years in business", "…"], ["premium collected", "…"], ["claims paid", "…"], ["worst year of claims", "…"]]);
    const t0 = performance.now(), ms = 900 + 1600 * (n / YEARS);
    (function step(now) {
      const t = Math.min(1, Math.max(0, now - t0) / ms);
      shown = Math.max(1, Math.round(t * n)); draw();
      if (t < 1) frame = requestAnimationFrame(step); else finish();
    })(t0);
  }

  /* one line, drawn on the scale of the whole run so it doesn't jump around */
  let plot = null;
  function draw(hover) {
    if (!result) return;
    const css = getComputedStyle(document.body), color = (n) => css.getPropertyValue(n).trim();
    const W = canvas.clientWidth, H = canvas.clientHeight, dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (!W) return;
    canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const cap = result.capital, n = cap.length - 1, L = 58, R = 14, T = 12, B = 26;
    const raw = Math.max(...cap), pow = Math.pow(10, Math.floor(Math.log10(raw / 3)));
    const tick = [1, 2, 5, 10].map((k) => k * pow).find((k) => raw / k <= 4), top = Math.max(raw * 1.04, tick);
    const x = (i) => L + (i / n) * (W - L - R), y = (v) => T + (1 - Math.max(0, v) / top) * (H - T - B);
    plot = { L, R, W, n, x, y };
    ctx.font = `11px ${color("--mono")}`; ctx.lineWidth = 1;
    ctx.textAlign = "right"; ctx.textBaseline = "middle";
    for (let v = 0; v <= top; v += tick) {
      ctx.strokeStyle = color("--line"); ctx.beginPath(); ctx.moveTo(L, y(v)); ctx.lineTo(W - R, y(v)); ctx.stroke();
      ctx.fillStyle = color("--muted"); ctx.fillText(money(v), L - 8, y(v));
    }
    ctx.textBaseline = "alphabetic";
    ctx.textAlign = "left"; ctx.fillText("start", L, H - 7);
    ctx.textAlign = "right"; ctx.fillText(`year ${n.toLocaleString("en-US")}`, W - R, H - 7);

    ctx.strokeStyle = color("--accent"); ctx.lineWidth = 2; ctx.lineJoin = "round"; ctx.beginPath();
    for (let i = 0; i <= shown; i++) i ? ctx.lineTo(x(i), y(cap[i])) : ctx.moveTo(x(0), y(cap[0]));
    ctx.stroke();
    if (result.broke && shown === n) {
      ctx.fillStyle = color("--accent-2"); ctx.beginPath(); ctx.arc(x(n), y(0), 5, 0, 7); ctx.fill();
    }
    if (hover != null) {
      ctx.strokeStyle = color("--muted"); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x(hover), T); ctx.lineTo(x(hover), H - B); ctx.stroke();
      ctx.fillStyle = color("--accent"); ctx.beginPath(); ctx.arc(x(hover), y(cap[hover]), 4, 0, 7); ctx.fill();
    }
  }
  function point(e) {
    if (!result || !plot || shown < plot.n) return;
    const r = canvas.getBoundingClientRect(), px = e.clientX - r.left;
    const i = Math.min(plot.n, Math.max(0, Math.round(((px - plot.L) / (plot.W - plot.L - plot.R)) * plot.n)));
    draw(i);
    tip.innerHTML = `<b>${i ? "Year " + i.toLocaleString("en-US") : "Start"}</b>${result.capital[i] < 0 ? "broke" : money(result.capital[i])}${result.losses[i] ? `<br>claims ${money(result.losses[i])}` : ""}`;
    tip.hidden = false;
    tip.style.left = Math.max(0, Math.min(plot.x(i) + 12, plot.W - tip.offsetWidth - 4)) + "px";
    tip.style.top = "10px";
  }
  canvas.addEventListener("pointermove", point);
  canvas.addEventListener("pointerdown", point);
  canvas.addEventListener("pointerleave", () => { tip.hidden = true; draw(); });
  new ResizeObserver(() => { tip.hidden = true; draw(); }).observe(canvas);
  new MutationObserver(() => draw()).observe(document.body, { attributes: true, attributeFilter: ["class"] }); // theme colors

  root.addEventListener("click", (e) => { const b = e.target.closest("[data-deal]"); if (b) choose(b.dataset.deal); });
  slider.addEventListener("input", showPrice);
  go.addEventListener("click", run);
  choose(DEALS[0].key);
})();
