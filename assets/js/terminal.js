/* A tiny fake shell. Press ~ (or the >_ button) to open. */
(function () {
  const S = window.SITE;
  const term = document.getElementById("terminal");
  const out = document.getElementById("term-out");
  const body = document.getElementById("term-body");
  const form = document.getElementById("term-form");
  const input = document.getElementById("term-input");
  const { esc, fill, rich, countries, sections, exams, courses } = window.Site;
  const history = [];
  let hi = 0, lastFocus = null, greeted = false;

  function print(html = "", cls = "") {
    const div = document.createElement("div");
    if (cls) div.className = cls;
    div.innerHTML = html;
    out.appendChild(div);
    body.scrollTop = body.scrollHeight;
  }

  // text files come from data.js; secrets.txt is live
  const FILES = { "secrets.txt": () => window.Secrets.report() };
  for (const [name, lines] of Object.entries(S.terminalFiles || {})) FILES[name] = () => lines.map(rich).join("\n");
  const NO_FCAS = !window.Site.hasSection("fcas"), NO_TRAVEL = !window.Site.hasSection("travel");

  const COMMANDS = {
    help: () => `available commands:\n` + [
      ["whoami", "who is this guy"],
      ["about", "the short version"],
      ["resume", "work history"],
      ["skills", "languages & tools"],
      ["exams", "road to FCAS"],
      ["travel [world|usa]", "where I've been"],
      ["contact", "ways to reach me"],
      ["ls / cat <file>", "poke around"],
      ["particles [reset]", "count / clear the dots"],
      ["theme <name>", window.Field.themes.join(" | ")],
      ["secrets [reset]", "easter-egg progress"],
      ["clear / exit", "tidy up"]
    ].filter(([c]) => !(NO_FCAS && c === "exams") && !(NO_TRAVEL && c.startsWith("travel"))).map(([c, d]) => `  <span class="acc">${c.padEnd(20)}</span>${d}`).join("\n") +
      `\n\n<span class="dim">…and a few commands that aren't listed. 😉</span>`,

    whoami: () => `guest. but the site belongs to <span class="acc">${esc(fill("{name}, {credentials}"))}</span>\n${esc(S.role)}. Actuary × coder × traveler.`,
    about: () => (FILES["about.txt"] ? FILES["about.txt"]() : rich(S.about.intro)),

    resume: () => S.experience.map((x) =>
      `<span class="acc">${esc(x.when)}</span>  ${esc(x.title)} @ ${esc(x.org)}\n` +
      x.points.slice(0, 2).map((p) => `    • ${rich(p)}`).join("\n")
    ).join("\n\n") + (S.resumePdf ? `\n\n<a href="${esc(S.resumePdf)}" download>download PDF ↓</a>` : `\n\n<span class="dim">full details: scroll to the resume section, or type "goto resume"</span>`),

    skills: () => Object.entries(S.skills).map(([k, v]) => `<span class="acc">${esc(k)}:</span> ${v.map(esc).join(", ")}`).join("\n"),

    exams: () => {
      const icon = { passed: `<span class="acc">✓</span>`, awaiting: `<span class="warn">?</span>`, sitting: `<span class="warn">…</span>`, upcoming: " " };
      const passed = exams.filter((e) => e.status === "passed").length;
      const bar = "█".repeat(passed) + "░".repeat(exams.length - passed);
      return exams.map((e) => `  ${icon[e.status]} ${e.name.padEnd(10)} ${e.date.padEnd(10)} ${e.milestone ? `<span class="acc">→ ${e.milestone}</span>` : ""}`).join("\n") +
        `\n\n  [${bar}] ${passed}/${exams.length}` + (window.Site.hasCredential("FCAS") ? "  FCAS ✓ 🎉" : "  FCAS loading…") +
        (courses.length ? `\n\ncourses & other requirements:\n` + courses.map((c) => `  ${icon[c.status]} ${esc(c.name.padEnd(26))} ${esc(c.date)}`).join("\n") : "");
    },

    travel: (arg) => {
      const v = arg === "usa" || arg === "us" || arg === "states" ? "usa" : "world";
      if (window.TravelMap) window.TravelMap.show(v);
      if (v === "usa") return `${S.states.length}/50 states:\n` + [...S.states].sort().map((n) => `  ${n}`).join("\n");
      return `${countries.length} countries (${((countries.length / 195) * 100).toFixed(1)}% of the world):\n` +
        [...countries].sort((a, b) => a.name.localeCompare(b.name)).map((c) => `  ${c.name}`).join("\n") +
        `\n\n<span class="dim">try "travel usa" too.</span>`;
    },

    contact: () => [["email", "mailto:" + S.email, S.email], ...S.links.map((l) => [l.label.toLowerCase(), l.url, l.url.replace(/^https?:\/\/(www\.)?/, "")])]
      .map(([n, url, text]) => `  ${esc(n.padEnd(10))}<a href="${esc(url)}"${url.startsWith("http") ? ` target="_blank" rel="noopener"` : ""}>${esc(text)}</a>`).join("\n"),
    socials: () => COMMANDS.contact(),

    ls: (arg) => arg === "-a" || arg === "-la"
      ? [".", "..", ...Object.keys(FILES).sort()].map(esc).join("  ")
      : Object.keys(FILES).filter((f) => !f.startsWith(".")).sort().map(esc).join("  "),
    cat: (arg) => {
      if (!arg) return `usage: cat <file>`;
      if (FILES[arg]) return FILES[arg]();
      return `cat: ${esc(arg)}: No such file or directory`;
    },

    theme: (arg) => {
      if (!arg) return `current theme: ${window.Field.theme}\nusage: theme <${window.Field.themes.join("|")}>`;
      return window.Field.setTheme(arg) ? `theme set to <span class="acc">${esc(arg)}</span>` : `theme: unknown theme "${esc(arg)}"`;
    },

    goto: (arg) => {
      const el = arg && sections.some((s) => s.id === arg) && document.getElementById(arg);
      if (!el) return `goto: try one of ${sections.map((s) => esc(s.id)).join(" | ")}`;
      close(); el.scrollIntoView({ behavior: "smooth" }); return "";
    },

    secrets: (arg) => {
      if (arg === "reset") { window.Secrets.reset(); return "secrets progress cleared. happy hunting. 🔎"; }
      return window.Secrets.report();
    },

    particles: (arg) => {
      if (arg === "reset" || arg === "clear") { window.Field.reset(); return "extra particles cleared."; }
      return `${window.Field.count} particles on screen.\nclick empty space to add, right-click to pop, or run <span class="acc">particles reset</span>.`;
    },

    passport: () => { close(); window.Passport.stamp(); return ""; },
    pizza: () => { window.Field.rain(["🍕"], 45); window.Secrets.unlock("pizza"); return "🍕🍕🍕"; },
    skydive: () => { window.Field.skydive(); window.Secrets.unlock("skydive"); return "3… 2… 1… 🪂"; },

    sudo: (arg, raw) => {
      if (/rm\s+-rf/.test(raw)) return `nice try. 🙂 this site is backed by git.`;
      return `guest is not in the sudoers file. This incident will be reported. 😉`;
    },
    rm: () => `rm: permission denied. (I worked hard on this.)`,
    exit: () => { close(); return ""; },
    clear: () => { out.innerHTML = ""; return ""; },
    date: () => new Date().toString(),
    echo: (_a, raw) => esc(raw.replace(/^echo\s?/, "")),
    pwd: () => "/home/guest",
    history: () => history.map((h, i) => `  ${String(i + 1).padStart(3)}  ${esc(h)}`).join("\n"),
    vim: () => `you are now trapped in vim. just kidding. (:q)`,
    ":q": () => { close(); return ""; },
    coffee: () => `☕ brewing… error 418: I'm a teapot.`,
    hello: () => `hey 👋 thanks for stopping by.`,
    hi: () => COMMANDS.hello()
  };

  // commands follow what's switched on in data.js
  for (const k of ["pizza", "skydive", "passport"]) if (!window.Site.secretOn(k)) delete COMMANDS[k];
  if (NO_FCAS) delete COMMANDS.exams;
  if (NO_TRAVEL) delete COMMANDS.travel;

  function run(raw) {
    const line = raw.trim();
    print(`<span class="prompt">guest@uap87:~$</span> <span class="cmd">${esc(line)}</span>`);
    if (!line) return;
    history.push(line); hi = history.length;
    const [cmd, arg] = line.split(/\s+/);
    const fn = COMMANDS[cmd.toLowerCase()];
    let res;
    if (fn) res = fn(arg && arg.toLowerCase(), line);
    else if (window.Secrets.words.includes(cmd.toLowerCase())) {
      res = `<span class="dim">psst, that one works outside the terminal. close me and type it on the page.</span>`;
    } else res = `command not found: ${esc(cmd)}. type <span class="acc">help</span>`;
    if (res) print(res);
  }

  function open(cmd) {
    lastFocus = document.activeElement;
    term.hidden = false;
    if (!greeted) {
      greeted = true;
      print(`<span class="acc">uap87 shell v2.0</span> · <span class="dim">${new Date().toDateString()}</span>\ntype <span class="acc">help</span> to get started.\n`);
    }
    window.Secrets.unlock("terminal");
    input.focus();
    if (cmd) run(cmd);
  }
  function close() {
    term.hidden = true;
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function toggle() { term.hidden ? open() : close(); }

  form.addEventListener("submit", (e) => { e.preventDefault(); const v = input.value; input.value = ""; run(v); });
  input.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { e.preventDefault(); close(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); if (hi > 0) input.value = history[--hi]; }
    else if (e.key === "ArrowDown") { e.preventDefault(); hi = Math.min(history.length, hi + 1); input.value = history[hi] || ""; }
    else if (e.key === "Tab") {
      e.preventDefault();
      const v = input.value;
      const parts = v.split(" ");
      const pool = parts.length > 1 && parts[0] === "cat" ? Object.keys(FILES).map((f) => "cat " + f)
        : parts.length > 1 && parts[0] === "theme" ? window.Field.themes.map((t) => "theme " + t)
        : Object.keys(COMMANDS);
      const m = pool.filter((c) => c.startsWith(v));
      if (m.length === 1) input.value = m[0] + (parts.length === 1 ? " " : "");
      else if (m.length > 1) print(m.join("  "), "dim");
    }
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !term.hidden) close(); });
  term.addEventListener("click", (e) => { if (!e.target.closest("a") && !window.getSelection().toString()) input.focus(); });
  document.getElementById("term-close").addEventListener("click", close);
  document.querySelectorAll("[data-open-terminal]").forEach((b) => b.addEventListener("click", () => open()));

  window.Terminal = { open, close, toggle };
})();
