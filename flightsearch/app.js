(() => {
  "use strict";
  const CFG = window.FLIGHT_CONFIG;
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];

  // City codes also queried, because the API often stores fares under the city, not the airport.
  const CITY_CODE = { EWR: "NYC", YYZ: "YTO", YTZ: "YTO" };
  const TORONTO = new Set(["YTO", "YYZ", "YTZ"]);
  const HIS_HOME = new Set(["PHL", "NYC", "EWR", "JFK", "LGA"]);

  const state = { rows: [], weekends: [], wkFilter: null, limit: 60, cities: {}, proxy: CFG.PROXY_URL || "" };
  const SETTINGS_KEY = "ff-settings1";
  const FORM_IDS = ["#month", "#year", "#months", "#depDow", "#retDow", "#flex", "#direct", "#homes"];

  // ---------- helpers ----------
  const pad = (n) => String(n).padStart(2, "0");
  const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parseDay = (s) => new Date(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10));
  const dayDiff = (a, b) => Math.round((parseDay(a) - parseDay(b)) / 864e5);
  // Nights both of you are at the destination: [later arrival, earlier departure).
  const together = (a, b) => {
    const start = a.dep > b.dep ? a.dep : b.dep, end = a.ret < b.ret ? a.ret : b.ret;
    return { start, end, nights: dayDiff(end, start) };
  };
  // At least one of those nights is a Friday or Saturday night.
  const hasWeekendNight = (t) => {
    for (let d = parseDay(t.start), n = 0; n < t.nights; n++, d.setDate(d.getDate() + 1)) if (d.getDay() === 5 || d.getDay() === 6) return true;
    return false;
  };
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const money = (n) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: CFG.CURRENCY.toUpperCase(), maximumFractionDigits: 0 }).format(n);
  const fmtDay = (d) => d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
  const fmtDur = (min) => (min > 0 ? `${Math.floor(min / 60)}h ${pad(min % 60)}m` : "");
  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function lsGet(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage full or blocked */ } }
  function flag(cc) {
    if (!cc || cc.length !== 2) return "";
    return String.fromCodePoint(...[...cc.toUpperCase()].map((c) => 127397 + c.charCodeAt(0)));
  }
  function setStatus(msg, kind) {
    const s = $("#status");
    if (!msg) { s.classList.add("hidden"); return; }
    s.textContent = msg;
    s.className = "notice" + (kind === "error" ? " error" : "");
  }

  // ---------- weekends ----------
  function weekendsFor(year, month, depDow, retDow, out = []) {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const gap = ((retDow - depDow + 7) % 7) || 7;
    const d = new Date(year, month, 1);
    while (d.getMonth() === month) {
      if (d.getDay() === depDow && d >= today) {
        const r = new Date(d); r.setDate(r.getDate() + gap);
        out.push({ dep: iso(d), ret: iso(r), depD: new Date(d), retD: r });
      }
      d.setDate(d.getDate() + 1);
    }
    return out;
  }

  // ---------- API ----------
  function apiUrl(path, params) {
    const url = `https://api.travelpayouts.com${path}` + (params ? `?${new URLSearchParams(params)}` : "");
    return state.proxy ? `${state.proxy}?url=${encodeURIComponent(url)}` : url;
  }
  async function getJSON(url) {
    for (let i = 0; i < 4; i++) {
      let res;
      try { res = await fetch(url); }
      catch (err) { if (i === 3) throw err; await sleep(800 * (i + 1)); continue; } // brief network blip
      if (res.status === 429 || res.status >= 500) { await sleep(1500 * (i + 1)); continue; }
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.json();
    }
    throw new Error("Rate limited or server error after retries");
  }

  async function loadCities() {
    const c = lsGet("cities1");
    if (c && Date.now() - c.t < 30 * 864e5) return c.v;
    try {
      const list = await getJSON(apiUrl("/data/en/cities.json"));
      const map = {};
      for (const x of list) map[x.code] = { n: x.name, c: x.country_code };
      lsSet("cities1", { t: Date.now(), v: map });
      return map;
    } catch { return {}; }
  }

  // One API query. depart/ret may be a day (YYYY-MM-DD) or, for depart only, a month (YYYY-MM).
  async function queryCode(code, depart, ret, unique, direct, skipCache) {
    const key = `pfd4:${code}:${depart}:${ret || "-"}:${unique ? 1 : 0}:${direct ? 1 : 0}:${CFG.CURRENCY}`;
    const hit = lsGet(key);
    if (!skipCache && hit && Date.now() - hit.t < CFG.CACHE_HOURS * 36e5) return hit.v;

    const params = {
      origin: code, departure_at: depart, one_way: "false", unique: unique ? "true" : "false",
      sorting: "price", direct: direct ? "true" : "false", currency: CFG.CURRENCY,
      limit: "1000", page: "1", token: CFG.TOKEN
    };
    if (ret) params.return_at = ret;
    const j = await getJSON(apiUrl("/aviasales/v3/prices_for_dates", params));
    if (j.success === false) throw new Error(j.error || "API error");
    const slim = (j.data || []).map((r) => ({
      dest: r.destination,
      destAirport: r.destination_airport || r.destination,
      origin: r.origin_airport || "",
      dep: (r.departure_at || "").slice(0, 10),
      ret: (r.return_at || "").slice(0, 10),
      price: Number(r.price),
      airline: r.airline || "",
      link: r.link || "",
      durTo: Number(r.duration_to) || 0,
      durBack: Number(r.duration_back) || 0,
      stops: r.transfers == null && r.return_transfers == null ? null : Math.max(r.transfers || 0, r.return_transfers || 0)
    })).filter((r) => r.dest && r.dep && r.ret && r.price > 0);
    lsSet(key, { t: Date.now(), v: slim });
    return slim;
  }

  async function runPool(tasks, n, onDone) {
    let i = 0;
    await Promise.all(Array.from({ length: n }, async () => {
      while (i < tasks.length) { const t = tasks[i++]; await t(); onDone(); }
    }));
  }

  // ---------- search ----------
  async function search(e) {
    e.preventDefault();
    const his = $$(".his:checked").map((x) => x.value);
    const hers = $$(".hers:checked").map((x) => x.value);
    if (!his.length || !hers.length) { setStatus("Pick at least one airport for each of you.", "error"); return; }

    saveSettings();
    const year = +$("#year").value, month = +$("#month").value, nMonths = +$("#months").value || 1;
    const monthKeys = [], wks = [];
    for (let i = 0; i < nMonths; i++) {
      const d = new Date(year, month + i, 1);
      monthKeys.push(`${d.getFullYear()}-${pad(d.getMonth() + 1)}`);
      weekendsFor(d.getFullYear(), d.getMonth(), +$("#depDow").value, +$("#retDow").value, wks);
    }
    if (!wks.length) { setStatus("No upcoming weekends match those months and days. Try a later month.", "error"); return; }

    const flex = +$("#flex").value;
    const direct = $("#direct").checked;
    const skipCache = $("#nocache").checked;
    const btn = $("#go");
    btn.disabled = true;
    setStatus("");
    $("#results").replaceChildren();
    $("#filters").classList.add("hidden");
    $("#summary").classList.add("hidden");
    $("#progressBox").classList.remove("hidden");

    // pools: side -> Map("DEST|dep|ret" -> cheapest leg)
    const pools = { his: new Map(), hers: new Map() };
    const errors = [];
    let corsLike = 0, done = 0;

    const addRows = (side, rows, selected, fallbackOrigin) => {
      for (const r of rows) {
        if (r.origin && !selected.includes(r.origin)) continue; // e.g. JFK fares found under NYC
        const leg = { ...r, origin: r.origin || fallbackOrigin };
        const k = `${r.dest}|${r.dep}|${r.ret}`;
        const cur = pools[side].get(k);
        if (!cur || leg.price < cur.price) pools[side].set(k, leg);
      }
    };

    const tasks = [];
    for (const [side, list] of [["his", his], ["hers", hers]]) {
      const codes = new Set(list);
      for (const a of list) if (CITY_CODE[a]) codes.add(CITY_CODE[a]);
      for (const code of codes) {
        const run = (depart, ret, unique) => async () => {
          try { addRows(side, await queryCode(code, depart, ret, unique, direct, skipCache), list, code); }
          catch (err) { errors.push(`${code} ${depart}: ${err.message}`); if (err instanceof TypeError) corsLike++; }
        };
        for (const mk of monthKeys) tasks.push(run(mk, null, false)); // whole month, many date combos
        for (const wk of wks) tasks.push(run(wk.dep, wk.ret, true)); // exact weekend, cheapest per destination
      }
    }

    const total = tasks.length;
    const upd = () => {
      done++;
      $("#bar").style.width = `${Math.round((done / total) * 100)}%`;
      $("#progressText").textContent = `Checking fares… ${done} of ${total}`;
    };
    $("#progressText").textContent = `Checking fares… 0 of ${total}`;
    $("#bar").style.width = "0";

    const citiesP = loadCities();
    await runPool(tasks, Math.max(1, CFG.CONCURRENCY | 0), upd);
    state.cities = await citiesP;
    $("#progressBox").classList.add("hidden");
    btn.disabled = false;

    if (errors.length === total) {
      setStatus(corsLike
        ? (state.proxy
          ? `Couldn't reach the flight data through ${state.proxy}. Check your internet connection, or run it locally: python3 server.py (see README.md).`
          : "Your browser can't call the Travelpayouts API directly (CORS). Run it locally with: python3 server.py, then open http://localhost:8787 (see README.md).")
        : `Every request failed. First error: ${errors[0]}. Check your token in config.js.`, "error");
      return;
    }

    state.weekends = wks;
    state.wkFilter = null;
    state.rows = combine(pools, wks, $("#homes").checked, flex);
    // Add same-weekend trips on other dates for places the exact search didn't already cover.
    const exactDests = new Set(state.rows.map((r) => r.dest));
    const extra = ideas(pools, wks, $("#homes").checked).filter((r) => !exactDests.has(r.dest));
    state.ideas = !state.rows.length;
    state.rows = state.rows.concat(extra);
    state.limit = 60;
    $("#filters").classList.toggle("hidden", !state.rows.length);
    buildSummary();
    buildChips();
    render();

    const notes = [`Found ${pools.his.size} fares from your airports and ${pools.hers.size} from hers.`];
    if (errors.length) notes.push(`${errors.length} of ${total} lookups failed and were skipped.`);
    if (state.ideas && state.rows.length) notes.push("No saved fares line up with the exact weekends you picked (the free fare data is thin for specific dates). Below are trips on other dates in those months where you'd both be at the same place for a weekend.");
    else if (extra.length) notes.push(`Also showing ${extra.length} place${extra.length === 1 ? "" : "s"} where you'd both be there on a different weekend ("Other dates"). Choose "Exact weekends only" under Show to hide them.`);
    else if (!state.rows.length) notes.push("No place had fares that put you both there the same weekend. Try a nearer month, more months, ±2 days, or turn off Nonstop only.");
    notes.push("Prices are cached fares from recent searches (estimates, round trip, per person). Use the Google Flights links to confirm.");
    setStatus(notes.join(" "), "");
  }

  // For every weekend and destination, take each person's cheapest fare whose dates fall within the
  // flexibility window. The two of you don't have to fly the exact same dates.
  function combine(pools, wks, homes, flex) {
    const byDest = { his: new Map(), hers: new Map() };
    for (const side of ["his", "hers"]) {
      for (const leg of pools[side].values()) {
        if (!byDest[side].has(leg.dest)) byDest[side].set(leg.dest, []);
        byDest[side].get(leg.dest).push(leg);
      }
    }
    // every fare within the flexibility window of weekend w, cheapest first
    const within = (legs, w) => (legs || [])
      .map((l) => ({ ...l, off: Math.abs(dayDiff(l.dep, w.dep)) + Math.abs(dayDiff(l.ret, w.ret)) }))
      .filter((l) => Math.abs(dayDiff(l.dep, w.dep)) <= flex && Math.abs(dayDiff(l.ret, w.ret)) <= flex)
      .sort((x, y) => x.price - y.price || x.off - y.off);
    // cheapest pair where you're both there at least one night
    const pair = (as, bs) => {
      let best = null;
      for (const x of as) for (const y of bs) {
        if (best && x.price + y.price >= best[0].price + best[1].price) break;
        if (together(x, y).nights >= 1) best = [x, y];
      }
      return best;
    };

    const rows = [];
    const dests = new Set([...byDest.his.keys(), ...byDest.hers.keys()]);
    for (const dest of dests) {
      const toHer = TORONTO.has(dest), toHim = HIS_HOME.has(dest);
      if ((toHer || toHim) && !homes) continue;
      for (const wk of wks) {
        let a = null, b = null;
        if (toHer) a = within(byDest.his.get(dest), wk)[0] || null;
        else if (toHim) b = within(byDest.hers.get(dest), wk)[0] || null;
        else { const p = pair(within(byDest.his.get(dest), wk), within(byDest.hers.get(dest), wk)); if (p) [a, b] = p; }
        if (toHer ? !a : toHim ? !b : !(a && b)) continue;
        const pa = a ? a.price : 0, pb = b ? b.price : 0;
        rows.push({ dest, wk, dep: wk.dep, ret: wk.ret, his: a, hers: b, total: pa + pb, gap: a && b ? Math.abs(pa - pb) : 0 });
      }
    }
    return rows;
  }

  // Fallback when nothing lines up with the exact weekends you picked: fares on other dates in the same months
  // where you're both at the same place for at least two nights including a Friday or Saturday night.
  function ideas(pools, wks, homes) {
    const MAX_TRIP = 7; // keep it weekend-ish
    const byDest = { his: new Map(), hers: new Map() };
    for (const side of ["his", "hers"]) {
      for (const leg of pools[side].values()) {
        const len = dayDiff(leg.ret, leg.dep);
        if (len < 1 || len > MAX_TRIP) continue;
        if (!byDest[side].has(leg.dest)) byDest[side].set(leg.dest, []);
        byDest[side].get(leg.dest).push(leg);
      }
    }
    const nearest = (day) => wks.reduce((m, w) => (Math.abs(dayDiff(day, w.dep)) < Math.abs(dayDiff(day, m.dep)) ? w : m));
    const rows = [];
    for (const dest of byDest.his.keys()) {
      if (TORONTO.has(dest) || HIS_HOME.has(dest)) continue; // visits are covered by the normal search
      const hs = byDest.hers.get(dest);
      if (!hs) continue;
      let best = null;
      for (const a of byDest.his.get(dest)) {
        for (const b of hs) {
          if (best && a.price + b.price >= best.total) continue;
          const t = together(a, b);
          if (t.nights < 2 || !hasWeekendNight(t)) continue;
          best = { a, b, t, total: a.price + b.price };
        }
      }
      if (!best) continue;
      const { a, b, t } = best;
      const wk = nearest(t.start);
      rows.push({ dest, wk, dep: t.start, ret: t.end, nights: t.nights, his: a, hers: b, total: best.total, gap: Math.abs(a.price - b.price), idea: true });
    }
    return rows;
  }

  // ---------- rendering ----------
  function buildChips() {
    const box = $("#chips");
    box.replaceChildren();
    const cheapest = new Map();
    for (const r of state.rows) { if (r.idea) continue; const c = cheapest.get(r.wk.dep); if (c == null || r.total < c) cheapest.set(r.wk.dep, r.total); }
    const mk = (label, val, price) => {
      const b = el("button", "chip" + (state.wkFilter === val ? " on" : ""), label);
      b.type = "button";
      b.setAttribute("role", "tab");
      b.setAttribute("aria-selected", state.wkFilter === val ? "true" : "false");
      if (price != null) b.appendChild(el("small", "", `from ${money(price)}`));
      b.onclick = () => { state.wkFilter = val; state.limit = 60; buildChips(); render(); };
      box.appendChild(b);
    };
    box.classList.toggle("hidden", !!state.ideas);
    if (state.ideas) return;
    mk("All weekends", null);
    for (const w of state.weekends) mk(`${fmtDay(w.depD)} – ${fmtDay(w.retD)}`, w.dep, cheapest.get(w.dep));
  }

  function stat(label, value, sub) {
    const d = el("div", "stat");
    d.append(el("div", "stat-label", label), el("div", "stat-value", value));
    if (sub) d.appendChild(el("div", "stat-sub", sub));
    return d;
  }

  function buildSummary() {
    const box = $("#summary");
    box.replaceChildren();
    if (!state.rows.length) { box.classList.add("hidden"); return; }
    const best = state.rows.reduce((m, r) => (r.total < m.total ? r : m));
    const bc = cityLabel(best.dest);
    const both = state.rows.filter((r) => r.his && r.hers);
    const fair = both.length ? both.reduce((m, r) => (r.gap < m.gap || (r.gap === m.gap && r.total < m.total) ? r : m)) : null;
    const places = new Set(state.rows.map((r) => r.dest)).size;
    box.append(
      stat("Best deal", money(best.total), `${bc.flag} ${bc.name} · ${fmtDay(parseDay(best.dep))}`.trim()),
      fair ? stat("Fairest split", `${money(fair.his.price)} / ${money(fair.hers.price)}`, `${cityLabel(fair.dest).name} · ${fmtDay(parseDay(fair.dep))}`) : stat("Fairest split", "—", "No shared trips found"),
      stat("Options", String(places), state.ideas ? "places on other weekends" : `places across ${state.weekends.length} weekend${state.weekends.length === 1 ? "" : "s"}`)
    );
    box.classList.remove("hidden");
  }

  function cityLabel(code) {
    const c = state.cities[code];
    return { name: c ? c.n : code, flag: c ? flag(c.c) : "", cc: c ? c.c : "" };
  }

  function gfLink(from, to, dep, ret) {
    const q = `Flights from ${from} to ${to} on ${dep} through ${ret}`;
    return "https://www.google.com/travel/flights?q=" + encodeURIComponent(q);
  }

  function legBlock(title, side, leg, r, note) {
    const box = el("div", "leg" + (side === "hers" ? " her" : ""));
    const head = el("div", "leg-head");
    head.appendChild(el("div", "leg-title", title));
    box.appendChild(head);
    if (!leg) { box.appendChild(el("div", "muted", note)); return box; }
    head.appendChild(el("div", "leg-price", money(leg.price)));
    box.appendChild(el("div", "leg-route", `${leg.origin} ⇄ ${leg.destAirport}`));
    const stops = leg.stops == null ? "" : leg.stops === 0 ? "Nonstop" : `${leg.stops} stop${leg.stops > 1 ? "s" : ""}`;
    const meta = [leg.airline, stops].filter(Boolean).join(" · ");
    if (meta) box.appendChild(el("div", "leg-meta", meta));
    const dur = [fmtDur(leg.durTo) && `out ${fmtDur(leg.durTo)}`, fmtDur(leg.durBack) && `back ${fmtDur(leg.durBack)}`].filter(Boolean).join(" · ");
    if (dur) box.appendChild(el("div", "leg-meta", dur));
    const shifted = !r.idea && (leg.dep !== r.wk.dep || leg.ret !== r.wk.ret);
    box.appendChild(el("div", "leg-meta" + (shifted ? " shifted" : ""), `${fmtDay(parseDay(leg.dep))} – ${fmtDay(parseDay(leg.ret))}`));
    const links = el("div", "links");
    const a = el("a", "gf", "Google Flights ↗");
    a.href = gfLink(leg.origin, leg.destAirport, leg.dep, leg.ret);
    a.target = "_blank"; a.rel = "noopener";
    links.appendChild(a);
    if (leg.link) {
      const b = el("a", "gf", "This fare ↗");
      b.href = "https://www.aviasales.com" + leg.link;
      b.title = "Opens the exact fare found (Aviasales)";
      b.target = "_blank"; b.rel = "noopener";
      links.appendChild(b);
    }
    box.appendChild(links);
    return box;
  }

  function card(r, i) {
    const c = cityLabel(r.dest);
    const pass = el("article", "pass");
    pass.style.animationDelay = `${Math.min(i, 12) * 25}ms`;

    const main = el("div", "pass-main");
    const row = el("div", "dest-row");
    row.appendChild(el("span", "dest", `${c.flag} ${c.name}`.trim()));
    row.appendChild(el("span", "dest-code", r.dest));
    if (!r.his || !r.hers) row.appendChild(el("span", "tag", r.his ? "Visiting her" : "Visiting you"));
    if (r.idea) row.appendChild(el("span", "tag idea", "Other dates"));
    main.appendChild(row);
    main.appendChild(el("div", "when", r.idea
      ? `You're both there ${fmtDay(parseDay(r.dep))} – ${fmtDay(parseDay(r.ret))} · ${r.nights} nights together`
      : `Weekend of ${fmtDay(r.wk.depD)} – ${fmtDay(r.wk.retD)}`));

    const legs = el("div", "legs");
    legs.append(
      legBlock("You", "his", r.his, r, "She's visiting you, so only her fare counts"),
      legBlock("Her", "hers", r.hers, r, "You're visiting her, so only your fare counts")
    );
    main.appendChild(legs);

    if (r.his && r.hers) {
      const pct = Math.round((r.his.price / r.total) * 100);
      const bar = el("div", "split");
      const y = el("i", "s-you"); y.style.width = pct + "%";
      const h = el("i", "s-her"); h.style.width = (100 - pct) + "%";
      bar.append(y, h);
      bar.title = `You pay ${pct}%, she pays ${100 - pct}%`;
      const lab = el("div", "split-label");
      lab.append(el("span", "", `You ${pct}%`), el("span", "", r.gap ? `${money(r.gap)} apart` : "Even split"), el("span", "", `Her ${100 - pct}%`));
      main.append(bar, lab);
    }

    const stub = el("div", "pass-stub");
    stub.appendChild(el("div", "rank", `#${i + 1}`));
    stub.appendChild(el("div", "total", money(r.total)));
    stub.appendChild(el("div", "total-sub", "together, round trip"));

    pass.append(main, stub);
    return pass;
  }

  function render() {
    const sort = $("#sort").value;
    const budget = parseFloat($("#budget").value);
    const q = $("#q").value.trim().toLowerCase();
    // a weekend chip shows only trips on that exact weekend
    let rows = state.rows.filter((r) => !state.wkFilter || (r.wk.dep === state.wkFilter && !r.idea));
    if ($("#view").value === "exact") rows = rows.filter((r) => !r.idea);
    if (budget > 0) rows = rows.filter((r) => r.total <= budget);
    if (q) {
      rows = rows.filter((r) => {
        const c = cityLabel(r.dest);
        const airports = [r.his && r.his.destAirport, r.hers && r.hers.destAirport].join(" ");
        return `${c.name} ${r.dest} ${c.cc} ${airports}`.toLowerCase().includes(q);
      });
    }
    if ($("#view").value === "best") {
      const best = new Map();
      for (const r of rows) { const b = best.get(r.dest); if (!b || r.total < b.total) best.set(r.dest, r); }
      rows = [...best.values()];
    }
    const cmp = {
      total: (a, b) => a.total - b.total,
      balanced: (a, b) => (a.gap - b.gap) || (a.total - b.total),
      his: (a, b) => ((a.his ? a.his.price : 1e9) - (b.his ? b.his.price : 1e9)) || (a.total - b.total),
      hers: (a, b) => ((a.hers ? a.hers.price : 1e9) - (b.hers ? b.hers.price : 1e9)) || (a.total - b.total)
    }[sort];
    rows.sort(cmp);

    const out = $("#results");
    out.replaceChildren();
    if (!rows.length && state.rows.length) {
      const e = el("div", "empty");
      e.append(el("b", "", "Nothing matches those filters"), document.createTextNode("Try a higher max total, another weekend, or clear the search box."));
      out.appendChild(e);
      return;
    }
    rows.slice(0, state.limit).forEach((r, i) => out.appendChild(card(r, i)));
    if (rows.length > state.limit) {
      const more = el("button", "ghost more", `Show more (${rows.length - state.limit} left)`);
      more.type = "button";
      more.onclick = () => { state.limit += 60; render(); };
      out.appendChild(more);
    }
  }

  // ---------- settings & local server ----------
  function saveSettings() {
    const v = {};
    for (const id of FORM_IDS) { const e = $(id); v[id] = e.type === "checkbox" ? e.checked : e.value; }
    v.his = $$(".his").filter((x) => x.checked).map((x) => x.value);
    v.hers = $$(".hers").filter((x) => x.checked).map((x) => x.value);
    lsSet(SETTINGS_KEY, v);
  }
  function loadSettings() {
    const v = lsGet(SETTINGS_KEY);
    if (!v) return;
    for (const id of FORM_IDS) {
      const e = $(id);
      if (!e || v[id] == null) continue;
      if (e.type === "checkbox") e.checked = !!v[id];
      else if ([...(e.options || [])].some((o) => o.value === String(v[id])) || !e.options) e.value = v[id];
    }
    if (v.his) $$(".his").forEach((x) => { x.checked = v.his.includes(x.value); });
    if (v.hers) $$(".hers").forEach((x) => { x.checked = v.hers.includes(x.value); });
    // Don't land on a month that's already over.
    const now = new Date();
    if (+$("#year").value === now.getFullYear() && +$("#month").value < now.getMonth()) $("#month").value = now.getMonth();
  }

  // When the page is served by server.py, use its built-in proxy: nothing hosted needed.
  async function detectLocalServer() {
    if (location.protocol === "file:") {
      setStatus("Opened as a file, so the flight API can't be reached. In this folder run: python3 server.py — it opens http://localhost:8787 for you.", "error");
      return;
    }
    try {
      const r = await fetch("api/health", { cache: "no-store" });
      if (r.ok && (await r.json()).ok) state.proxy = "api";
    } catch { /* not the local server: keep PROXY_URL */ }
    $("#mode").textContent = state.proxy === "api" ? "Running locally" : state.proxy ? "Using hosted proxy" : "Direct API";
  }

  // ---------- init ----------
  function init() {
    const now = new Date();
    const mSel = $("#month"), ySel = $("#year");
    MONTHS.forEach((m, i) => mSel.appendChild(new Option(m, i)));
    for (let y = now.getFullYear(); y <= now.getFullYear() + 2; y++) ySel.appendChild(new Option(y, y));
    mSel.value = now.getMonth();
    ySel.value = now.getFullYear();
    loadSettings();
    detectLocalServer();
    $("#form").addEventListener("submit", search);
    ["#sort", "#view"].forEach((s) => $(s).addEventListener("change", render));
    ["#budget", "#q"].forEach((s) => $(s).addEventListener("input", () => { state.limit = 60; render(); }));
    if (!CFG || !CFG.TOKEN) setStatus("Add your Travelpayouts token to config.js first.", "error");
  }
  init();
})();
