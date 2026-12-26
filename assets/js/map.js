/* Travel map: world view (countries + flight arcs from home) and USA view (states).
   d3 + topojson + map data are lazy-loaded from jsDelivr when the section scrolls into view. */
(function () {
  if (!document.getElementById("map")) return; // travel section is hidden
  const S = window.SITE;
  const countries = window.Site.countries;
  const CDN = {
    d3: "https://cdn.jsdelivr.net/npm/d3@7/dist/d3.min.js",
    topo: "https://cdn.jsdelivr.net/npm/topojson-client@3/dist/topojson-client.min.js",
    world: "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json",
    usa: "https://cdn.jsdelivr.net/npm/us-atlas@3/states-10m.json"
  };
  const svg = document.getElementById("map");
  const tip = document.getElementById("tooltip");
  const list = document.getElementById("place-list");
  const loading = document.getElementById("map-loading");
  const visitedIds = new Map(countries.filter((c) => c.id).map((c) => [c.id, c]));
  const stateNames = [...S.states].sort();
  const visitedStates = new Set(S.states);

  let started = false, view = "world", data = {};

  function loadScript(src) {
    return new Promise((res, rej) => {
      const s = document.createElement("script");
      s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s);
    });
  }

  function stats() {
    const c = countries.length, st = stateNames.length;
    document.getElementById("travel-stats").innerHTML =
      `<span class="stat-countries" tabindex="0" role="button" aria-label="${c} countries"><b>${c}</b>countries</span><span><b>${st}</b>/ 50 states</span>` +
      `<span title="countries visited ÷ 195"><b>${((c / 195) * 100).toFixed(1)}%</b>world exposure</span>`;
  }

  function showTip(evt, title, body) {
    const box = svg.parentElement.getBoundingClientRect();
    tip.innerHTML = `<b>${title}</b>${body || ""}`;
    tip.hidden = false;
    const x = Math.min(evt.clientX - box.left + 14, box.width - tip.offsetWidth - 8);
    const y = Math.max(evt.clientY - box.top - tip.offsetHeight - 12, 6);
    tip.style.left = x + "px"; tip.style.top = y + "px";
  }
  function hideTip() { tip.hidden = true; }

  function renderList() {
    if (view === "world") {
      const sorted = [...countries].sort((a, b) => a.name.localeCompare(b.name));
      list.innerHTML = sorted.map((c, i) => `<li style="--i:${i}" data-key="${c.id}">${c.name}</li>`).join("");
    } else {
      list.innerHTML = stateNames.map((n, i) => `<li style="--i:${i}" data-key="${n}">${n}</li>`).join("");
    }
  }

  // The map data draws some countries together with far-away overseas territories
  // (France includes French Guiana in South America). Split those pieces off into
  // their own unvisited shapes so only the mainland lights up.
  const OVERSEAS = [
    { of: "250", id: "254", name: "French Guiana", test: ([lon, lat]) => lon < -30 && lat < 15 }
  ];
  function splitOverseas(feats) {
    const out = [];
    for (const f of feats) {
      const rule = OVERSEAS.find((r) => r.of === String(f.id));
      if (!rule || f.geometry.type !== "MultiPolygon") { out.push(f); continue; }
      const home = [], away = [];
      for (const poly of f.geometry.coordinates) (rule.test(poly[0][0]) ? away : home).push(poly);
      out.push({ ...f, geometry: { type: "MultiPolygon", coordinates: home } });
      if (away.length) out.push({ type: "Feature", id: rule.id, properties: { name: rule.name }, geometry: { type: "MultiPolygon", coordinates: away } });
    }
    return out;
  }

  // animate flight paths + pins (also replayed each time the section scrolls back in)
  function playArcs() {
    const d3 = window.d3, root = d3.select(svg);
    root.selectAll(".arc").interrupt().each(function (_, i) {
      const len = this.getTotalLength();
      d3.select(this).attr("stroke-dasharray", `${len} ${len}`).attr("stroke-dashoffset", len)
        .transition().delay(300 + i * 140).duration(1100).ease(d3.easeCubicOut).attr("stroke-dashoffset", 0);
    });
    root.selectAll(".pin").interrupt().attr("r", 0).each(function (_, i) {
      d3.select(this).transition().delay(1300 + i * 140).attr("r", 2.6);
    });
  }

  function draw() {
    const d3 = window.d3;
    const W = 960, H = view === "world" ? 500 : 560;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.innerHTML = "";
    const root = d3.select(svg);
    hideTip();

    if (view === "world") {
      const feats = splitOverseas(topojson.feature(data.world, data.world.objects.countries).features
        .filter((f) => f.properties.name !== "Antarctica"));
      const proj = d3.geoNaturalEarth1().fitExtent([[10, 10], [W - 10, H - 10]], { type: "FeatureCollection", features: feats });
      const path = d3.geoPath(proj);
      root.append("g").selectAll("path").data(feats).join("path")
        .attr("d", path)
        .attr("class", (f) => "land" + (visitedIds.has(String(f.id)) ? " visited" : ""))
        .attr("data-key", (f) => String(f.id))
        .on("pointermove", function (evt, f) {
          const c = visitedIds.get(String(f.id));
          if (c) showTip(evt, c.name, "✓ visited");
          else showTip(evt, f.properties.name, `<span style="color:var(--muted)">not yet… 👀</span>`);
        })
        .on("pointerleave", hideTip);

      // flight arcs from home
      const home = [S.home.lon, S.home.lat];
      const arcs = root.append("g");
      countries.filter((c) => c.name !== S.home.country && c.lon != null).forEach((c, i) => {
        // curved arc drawn in screen space (avoids wrapping across the map edge)
        const [x0, y0] = proj(home), [x1, y1] = proj([c.lon, c.lat]);
        const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, dist = Math.hypot(x1 - x0, y1 - y0);
        const cx = mx, cy = my - dist * 0.35;
        arcs.append("path").attr("class", "arc").attr("d", `M${x0},${y0} Q${cx},${cy} ${x1},${y1}`);
        arcs.append("circle").attr("class", "pin").attr("cx", x1).attr("cy", y1).attr("r", 0);
      });
      const [hx, hy] = proj(home);
      arcs.append("circle").attr("class", "home-ring").attr("cx", hx).attr("cy", hy).attr("r", 3);
      arcs.append("circle").attr("class", "home-pin").attr("cx", hx).attr("cy", hy).attr("r", 3.2)
        .on("pointermove", (evt) => showTip(evt, "Home", S.home.name + " area"))
        .on("pointerleave", hideTip);
      playArcs();
    } else {
      const feats = topojson.feature(data.usa, data.usa.objects.states).features;
      const proj = d3.geoAlbersUsa().fitExtent([[10, 10], [W - 10, H - 10]], { type: "FeatureCollection", features: feats });
      const path = d3.geoPath(proj);
      root.append("g").selectAll("path").data(feats).join("path")
        .attr("d", path)
        .attr("class", (f) => "land" + (visitedStates.has(f.properties.name) ? " visited" : ""))
        .attr("data-key", (f) => f.properties.name)
        .on("pointermove", function (evt, f) {
          const been = visitedStates.has(f.properties.name);
          showTip(evt, f.properties.name, been ? "✓ visited" : `<span style="color:var(--muted)">not yet… 👀</span>`);
        })
        .on("pointerleave", hideTip);
    }
    renderList();
  }

  // hovering list chips highlights the map shape
  list.addEventListener("pointerover", (e) => {
    const li = e.target.closest("li"); if (!li) return;
    svg.querySelectorAll(".hot").forEach((n) => n.classList.remove("hot"));
    const shape = svg.querySelector(`[data-key="${CSS.escape(li.dataset.key)}"]`);
    if (shape) shape.classList.add("hot");
  });
  list.addEventListener("pointerout", () => svg.querySelectorAll(".hot").forEach((n) => n.classList.remove("hot")));

  document.querySelectorAll(".toggle button").forEach((b) => b.addEventListener("click", () => {
    setView(b.dataset.view);
  }));

  async function setView(v) {
    view = v;
    document.querySelectorAll(".toggle button").forEach((x) => x.setAttribute("aria-selected", String(x.dataset.view === v)));
    if (!data[v]) {
      loading.hidden = false;
      data[v] = await fetch(CDN[v]).then((r) => r.json());
      loading.hidden = true;
    }
    draw();
  }

  stats();
  renderList();

  window.TravelMap = {
    async init() {
      if (started) return; started = true;
      try {
        await loadScript(CDN.d3);
        await loadScript(CDN.topo);
        await setView("world");
      } catch (err) {
        loading.textContent = "map couldn't load (offline?). The list below still works.";
        started = false;
      }
    },
    enter() {
      if (!started) return this.init();
      if (view === "world" && data.world) playArcs(); // replay only the flight paths; the map stays drawn
    },
    show(v) { svg.closest("section").scrollIntoView(); this.init().then(() => setView(v)); }
  };
})();
