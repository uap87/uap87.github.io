/* Builds the page from assets/js/data.js. You shouldn't need to edit this
   to change content. Adding a new KIND of section? Add it to TEMPLATES. */
(function () {
  const S = window.SITE, P = window.PLACES;
  if (!S) { // data.js has a typo, so nothing in it could be read
    const mine = ["localhost", "127.0.0.1"].includes(location.hostname);
    document.getElementById("top").innerHTML = mine
      ? `<section class="hero"><h1>Typo in data.js</h1><p class="mono">Run "sh tools/prepare.sh" to see which line.</p></section>`
      : `<section class="hero"><h1>Back soon</h1><p class="mono">This page is being updated.</p></section>`;
    throw new Error("assets/js/data.js could not be read. Run: sh tools/prepare.sh");
  }

  /* ---- numbers and lookups worked out from the content ---- */
  const plain = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const ALIAS = { usa: "united states", us: "united states", uk: "united kingdom", england: "united kingdom", scotland: "united kingdom",
    turkey: "turkiye", uae: "united arab emirates", "czech republic": "czechia", holland: "netherlands", "cote d'ivoire": "ivory coast" };
  const byName = new Map(Object.entries(P.countries).map(([n, v]) => [plain(n), v]));
  const countries = S.countries.map((name) => {
    const [id, cc, lon, lat] = byName.get(ALIAS[plain(name)] || plain(name)) || [];
    return { name, id, cc, lon, lat };
  });

  const creds = S.credentials.map((c) => c.short);
  const exams = S.exams.filter((e) => !e.course), courses = S.exams.filter((e) => e.course);
  const passed = exams.filter((e) => e.status === "passed").length;
  const left = exams.length - passed;
  const WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];
  const fcasStatus = creds.includes("FCAS") ? "now an FCAS"
    : left === 0 ? "done with every exam on the road to FCAS"
    : `${WORDS[left] || left} exam${left === 1 ? "" : "s"} away from FCAS`;
  // achieved milestones first, then the last few exams, then what's next
  const box = (done, t) => `[${done ? "x" : " "}] ${t}`;
  const milestones = exams.filter((e) => e.milestone).map((e) => e.milestone);
  const lastDone = exams.map((e) => !!e.milestone && creds.includes(e.milestone)).lastIndexOf(true);
  const examChecklist = [
    ...milestones.filter((m) => creds.includes(m)).map((m) => box(true, m)),
    ...exams.slice(lastDone + 1).map((e) => box(e.status === "passed", e.name)),
    ...milestones.filter((m) => !creds.includes(m)).map((m) => box(false, m))
  ].join("\n");

  const VALUES = {
    name: S.name, credentials: creds.join(", "), fcasStatus, examChecklist,
    countries: countries.length, states: S.states.length,
    examsPassed: passed, examsTotal: exams.length
  };

  /* ---- text helpers ---- */
  const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const fill = (t) => String(t ?? "").replace(/\{(\w+)\}/g, (m, k) => (k in VALUES ? VALUES[k] : m));
  const external = (u) => (/^https?:/.test(u) ? ` target="_blank" rel="noopener"` : "");
  // escaped text, {placeholders} filled in, [words](link) turned into links
  const rich = (t) => esc(fill(t)).replace(/\[([^\]]+)\]\(((?:https?:|mailto:|#|\/|[\w.-]+\/)[^\s)]*)\)/g, (_, words, url) => `<a href="${url}"${external(url)}>${words}</a>`);
  const tags = (list) => (list && list.length ? `<div class="tags">${list.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>` : "");
  const paras = (list) => (list || []).map((p) => `<p>${rich(p)}</p>`).join("");
  const bullets = (list) => (list && list.length ? `<ul class="facts">${list.map((f) => `<li><span>${esc(f.icon || "•")}</span> <div>${rich(f.text)}</div></li>`).join("")}</ul>` : "");

  const sections = S.sections.filter((s) => s.show !== false).map((s) => ({ ...s, id: s.id || s.type }));
  const mail = `mailto:${S.email}?subject=Hello`;

  window.Site = {
    countries, exams, courses, passed, sections, esc, fill, rich, mail,
    hasCredential: (c) => creds.includes(c),
    secretOn: (k) => !S.secrets || S.secrets[k] !== false,
    hasSection: (type) => sections.some((s) => s.type === type)
  };

  /* ---- icons ---- */
  const ICONS = {
    linkedin: `<svg viewBox="0 0 24 24"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.75h4V21H3zM9.5 9.75h3.8v1.6h.06c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.77 2.65 4.77 6.1V21h-4v-4.9c0-1.17-.02-2.68-1.63-2.68-1.64 0-1.89 1.28-1.89 2.6V21h-4z"/></svg>`,
    github: `<svg viewBox="0 0 24 24"><path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5z"/></svg>`,
    instagram: `<svg class="stroke" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle class="dot" cx="17.4" cy="6.6" r="1.1"/></svg>`,
    email: `<svg class="stroke" viewBox="0 0 24 24"><rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5"/></svg>`,
    link: `<svg class="stroke" viewBox="0 0 24 24"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3A4.5 4.5 0 0 0 13 4.6l-1.2 1.2M14 10a4.5 4.5 0 0 0-6.4 0l-3 3A4.5 4.5 0 0 0 11 19.4l1.2-1.2"/></svg>`
  };

  /* ---- one template per kind of section ---- */
  const TEMPLATES = {
    about: () => `
      <div class="about-grid">
        ${S.photo ? `<figure class="photo-slot"><img src="${esc(S.photo)}" alt="${esc(S.name)}" /></figure>` : ""}
        <div class="about-text"><p class="lead">${rich(S.about.intro)}</p>${paras(S.about.paragraphs)}${bullets(S.about.facts)}</div>
      </div>`,

    resume: () => `
      <ol class="timeline" id="timeline">${S.experience.map((x, i) => `
        <li>
          <div class="tl-when">${esc(x.when)}</div>
          <div class="tl-head">
            <span class="tl-title">${esc(x.title)}</span>
            <span class="tl-org">@ ${x.url ? `<a href="${esc(x.url)}"${external(x.url)}>${esc(x.org)}</a>` : esc(x.org)}${x.where ? ` · ${esc(x.where)}` : ""}</span>
          </div>
          ${tags(x.tags)}
          <ul class="tl-points" id="tl-${i}" ${i === 0 ? "" : "hidden"}>${x.points.map((p) => `<li>${rich(p)}</li>`).join("")}</ul>
          <button class="tl-toggle" type="button" aria-expanded="${i === 0}" aria-controls="tl-${i}">${i === 0 ? "− less" : "+ details"}</button>
        </li>`).join("")}
      </ol>
      <div class="skills" id="skills">${Object.entries(S.skills).map(([k, v]) => `<div><h3>${esc(k)}</h3>${tags(v)}</div>`).join("")}</div>
      ${S.resumePdf ? `<p class="resume-actions"><a class="btn" href="${esc(S.resumePdf)}" download>Download PDF ↓</a></p>` : ""}`,

    fcas: () => {
      const label = { passed: "✓", awaiting: "?", sitting: "…", upcoming: "" };
      const total = exams.length, rest = exams.filter((e) => e.status !== "passed");
      const next = rest.some((e) => e.status === "awaiting") ? "Waiting on a result."
        : rest.length === 1 ? `One to go: ${rest[0].name}.` : rest.length === 0 ? "That's all of them!" : "";
      const summary = creds.includes("FCAS") ? `All ${total} exams done. Fellow of the Casualty Actuarial Society. 🎉`
        : `${passed} of ${total} exams passed (${Math.round((passed / total) * 100)}%). ${next}`;
      return `
      <p class="sub" id="fcas-summary">${esc(summary)}</p>
      <div class="track" id="track" style="--n:${total}"><div class="fill"></div>${exams.map((e) => {
        const done = creds.includes(e.milestone);
        return `<div class="stop ${esc(e.status)}" title="${esc(`${e.name}: ${e.status}, ${e.date}`)}">
          ${e.milestone ? `<span class="flag ${done ? "" : "pending"}">${esc(e.milestone)}${done ? " ✓" : ""}</span>` : ""}
          <div class="dot">${label[e.status] ?? ""}</div><div class="ex">${esc(e.name)}</div><div class="dt">${esc(e.date)}</div>
          ${e.status === "awaiting" ? `<div class="dt pend">result pending</div>` : ""}
        </div>`;
      }).join("")}</div>
      ${courses.length ? `<div class="courses"><h3>Courses &amp; other requirements</h3><ul>${courses.map((c) =>
        `<li class="${esc(c.status)}"><span class="mark">${label[c.status] || "○"}</span> ${esc(c.name)} <span class="dt">${esc(c.date)}</span></li>`).join("")}</ul></div>` : ""}`;
    },

    risk: () => `<p class="sub">${rich((S.riskGame || {}).intro)}</p><div id="risk-game"></div>`,

    travel: () => `
      <div class="travel-head">
        <div class="stats mono" id="travel-stats"></div>
        <div class="toggle" role="tablist" aria-label="Map view">
          <button type="button" role="tab" aria-selected="true" data-view="world">World</button>
          <button type="button" role="tab" aria-selected="false" data-view="usa">USA</button>
        </div>
      </div>
      <div class="map-wrap">
        <svg id="map" role="img" aria-label="Map of places visited"></svg>
        <div class="tooltip mono" id="tooltip" hidden></div>
        <p class="map-loading mono" id="map-loading">loading map…</p>
      </div>
      <ul class="place-list" id="place-list"></ul>`,

    contact: () => `<p class="lead">${rich(S.contact.text)}</p><p><a class="btn" href="${esc(mail)}">${esc(S.email)}</a></p>`,

    text: (s) => `<div class="about-text">${paras(s.paragraphs)}${bullets(s.bullets)}</div>`,

    cards: (s) => `<div class="card-grid">${(s.cards || []).map((c) => `
      <article class="card">
        <h3>${c.url ? `<a href="${esc(c.url)}"${external(c.url)}>${esc(c.title)} ↗</a>` : esc(c.title)}</h3>
        <p>${rich(c.text)}</p>${tags(c.tags)}
      </article>`).join("")}</div>`
  };

  /* ---- put it on the page ---- */
  const $ = (s) => document.querySelector(s);
  const look = S.look || {}, root = document.documentElement.style;
  if (look.background) root.setProperty("--bg", look.background);
  if (look.accent) root.setProperty("--accent", look.accent);
  if (look.accent2) root.setProperty("--accent-2", look.accent2);

  const first = sections[0] ? "#" + sections[0].id : "#top";
  const social = (label, icon, url) => `<li><a href="${esc(url)}"${external(url)} aria-label="${esc(label)}">${ICONS[icon] || ICONS.link}</a></li>`;
  $("#menu").insertAdjacentHTML("afterbegin", sections.map((s) => `<a href="#${esc(s.id)}">${esc(s.menu || s.title.toLowerCase())}</a>`).join(""));
  $("#kicker").textContent = S.greeting;
  $("#name").setAttribute("aria-label", S.name);
  $(".name-text").textContent = S.name;
  $("#creds").setAttribute("aria-label", creds.join(", "));
  $("#creds").innerHTML = S.credentials.map((c) => `<span class="badge" tabindex="0" data-full="${esc(c.full)}">${esc(c.short)}</span>`).join("");
  $("#typed").textContent = S.tagline[0];
  $("#socials").innerHTML = S.links.map((l) => social(l.label, l.icon, l.url)).join("") + social("Email", "email", mail);
  $(".scroll-cue").href = $(".skip").href = first;
  $("#footer-name").textContent = `© ${new Date().getFullYear()} ${S.name}`;

  $("#top").insertAdjacentHTML("beforeend", sections.map((s, i) => TEMPLATES[s.type] ? `
    <section id="${esc(s.id)}" class="panel ${esc(s.type)}-section">
      <h2 class="section-title"><span class="mono num">${String(i + 1).padStart(2, "0")}</span> ${esc(s.title)}</h2>
      ${TEMPLATES[s.type](s)}
    </section>` : "").join(""));

  /* On your own computer only: show mistakes in a box on the page */
  if (["localhost", "127.0.0.1"].includes(location.hostname)) {
    const js = document.createElement("script");
    js.src = "tools/check-content.js?" + Date.now();
    js.onload = () => {
      const problems = window.checkContent(S, P);
      if (!problems.length) return;
      const b = document.createElement("div");
      b.className = "problems mono";
      b.innerHTML = `<b>Fix in assets/js/data.js</b> (only you see this)<ul>${problems.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>`;
      document.body.appendChild(b);
    };
    document.head.appendChild(js);
  }
})();
