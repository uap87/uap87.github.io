/* A tiny fake shell. Press ~ (or the >_ button) to open. */
(function () {
  const S = window.SITE;
  const term = document.getElementById("terminal");
  const out = document.getElementById("term-out");
  const body = document.getElementById("term-body");
  const form = document.getElementById("term-form");
  const input = document.getElementById("term-input");
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const history = [];
  let hi = 0, lastFocus = null, greeted = false;

  function print(html = "", cls = "") {
    const div = document.createElement("div");
    if (cls) div.className = cls;
    div.innerHTML = html;
    out.appendChild(div);
    body.scrollTop = body.scrollHeight;
  }

  const FILES = {
    "about.txt": () => `Actuary by training, developer by habit.\nI build reinsurance pricing software in C# at Guy Carpenter,\nand backend actuarial tools that AI agents can call through MCP.\nNYU Math + CS. ACAS, MAAA. Working through the last exams toward FCAS.`,
    "pizza.txt": () => `🍕 pizza rankings (peer-reviewed, sample size: large)\n  1. L'Antica Pizzeria da Michele, Naples, Italy   ★★★★★\n  2. ...everything else is fighting for 2nd\n\n<span class="dim">tip: type "pizza" anywhere on the page.</span>`,
    "secrets.txt": () => window.Secrets.report(),
    ".plan": () => `[x] ACAS\n[x] Exam 7\n[ ] Exam 8 result <span class="warn">(pending… refreshing inbox)</span>\n[ ] Exam 9\n[ ] FCAS\n[ ] 20 countries\n[ ] skydive #2\n[ ] all 50 states`
  };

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
    ].map(([c, d]) => `  <span class="acc">${c.padEnd(20)}</span>${d}`).join("\n") +
      `\n\n<span class="dim">…and a few commands that aren't listed. 😉</span>`,

    whoami: () => `guest. but the site belongs to <span class="acc">${esc(S.name)}, ${esc(S.creds)}</span>\n${esc(S.role)}. Actuary × coder × traveler.`,
    about: () => FILES["about.txt"](),

    resume: () => S.experience.map((x) =>
      `<span class="acc">${esc(x.when)}</span>  ${esc(x.title)} @ ${esc(x.org)}\n` +
      x.points.slice(0, 2).map((p) => `    • ${esc(p)}`).join("\n")
    ).join("\n\n") + (S.resumePdf ? `\n\n<a href="${esc(S.resumePdf)}" download>download PDF ↓</a>` : `\n\n<span class="dim">full details: scroll to the resume section, or type "goto resume"</span>`),

    skills: () => Object.entries(S.skills).map(([k, v]) => `<span class="acc">${esc(k)}:</span> ${v.map(esc).join(", ")}`).join("\n"),

    exams: () => {
      const icon = { passed: `<span class="acc">✓</span>`, awaiting: `<span class="warn">?</span>`, sitting: `<span class="warn">…</span>`, upcoming: " " };
      const passed = S.exams.filter((e) => e.status === "passed").length;
      const bar = "█".repeat(passed) + "░".repeat(S.exams.length - passed);
      return S.exams.map((e) => `  ${icon[e.status]} ${e.name.padEnd(10)} ${e.date.padEnd(10)} ${e.milestone ? `<span class="acc">→ ${e.milestone}</span>` : ""}`).join("\n") +
        `\n\n  [${bar}] ${passed}/${S.exams.length}` + (S.fcas ? "  FCAS ✓ 🎉" : "  FCAS loading…");
    },

    travel: (arg) => {
      const v = arg === "usa" || arg === "us" || arg === "states" ? "usa" : "world";
      if (window.TravelMap) window.TravelMap.show(v);
      if (v === "usa") return `${S.states.length}/50 states:\n` + [...S.states].sort().map((n) => `  ${n}`).join("\n");
      return `${S.countries.length} countries (${((S.countries.length / 195) * 100).toFixed(1)}% of the world):\n` +
        [...S.countries].sort((a, b) => a.name.localeCompare(b.name)).map((c) => `  ${c.name}`).join("\n") +
        `\n\n<span class="dim">try "travel usa" too.</span>`;
    },

    contact: () => `  email     <a href="mailto:${S.links.email}">${S.links.email}</a>\n  linkedin  <a href="${S.links.linkedin}" target="_blank" rel="noopener">${S.links.linkedin.replace("https://www.", "")}</a>\n  github    <a href="${S.links.github}" target="_blank" rel="noopener">${S.links.github.replace("https://", "")}</a>\n  instagram <a href="${S.links.instagram}" target="_blank" rel="noopener">${S.links.instagram.replace("https://www.", "")}</a>`,
    socials: () => COMMANDS.contact(),

    ls: (arg) => arg === "-a" || arg === "-la"
      ? `.  ..  .plan  about.txt  pizza.txt  secrets.txt`
      : `about.txt  pizza.txt  secrets.txt`,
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
      const el = arg && document.getElementById(arg);
      if (!el) return `goto: try one of about | resume | fcas | travel | contact`;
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
      if (raw.trim() === "sudo hire-me" || raw.trim() === "sudo hire me") {
        window.Secrets.unlock("hireme");
        return `[sudo] password for recruiter: ********\n<span class="acc">access granted.</span>\n\n` +
          `  ✓ quantitative rigor ........ loaded\n  ✓ production C# ............. loaded\n  ✓ explains math to humans ... loaded\n  ✓ pizza opinions ............ strong\n\n` +
          `next step → ${COMMANDS.contact().split("\n")[0].trim()}`;
      }
      if (/rm\s+-rf/.test(raw)) return `nice try. 🙂 this site is backed by git.`;
      return `guest is not in the sudoers file. This incident will be reported. 😉\n<span class="dim">(hint: there's exactly one thing guest can sudo)</span>`;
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
