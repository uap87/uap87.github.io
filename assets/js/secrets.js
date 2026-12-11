/* Easter eggs + a little "secrets found" tracker (saved in localStorage). */
(function () {
  const ALL = {
    terminal: { name: "Opened the terminal", hint: "a key above Tab" },
    hireme:   { name: "sudo hire-me", hint: "ask the terminal nicely, with privileges" },
    konami:   { name: "Konami code", hint: "↑↑↓↓←→←→BA" },
    pizza:    { name: "Pizza rain", hint: "type my favorite food anywhere" },
    skydive:  { name: "Skydive", hint: "type what I did over Las Vegas (or shake your phone)" },
    eagles:   { name: "Fly Eagles Fly", hint: "type my team's name" },
    spidey:   { name: "Spider-sense", hint: "type a friendly neighborhood nickname" },
    flash:    { name: "Speed Force", hint: "click my name. fast. a lot. (or long-press it)" },
    thwip:    { name: "Thwip!", hint: "with spider-sense on, click the background" },
    passport: { name: "Passport stamps", hint: "type the travel document, or stamp the country count" },
    console:  { name: "DevTools whisperer", hint: "for the ones who inspect element" }
  };
  const KEY = "uap87.secrets";
  let found = new Set();
  try { found = new Set(JSON.parse(localStorage.getItem(KEY) || "[]").filter((k) => ALL[k])); } catch (e) {}

  const pill = document.getElementById("secrets");
  const toastEl = document.getElementById("toast");
  let toastTimer;

  function toast(html, ms = 3200) {
    toastEl.innerHTML = html; toastEl.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(() => (toastEl.hidden = true), ms);
  }

  // P(finding k of n by luck): a playful "actuarial" stat
  function prob() {
    const n = Object.keys(ALL).length, k = found.size;
    return (1 - k / n) ** 2;
  }

  function renderPill() {
    const n = Object.keys(ALL).length;
    if (!found.size) { pill.hidden = true; return; }
    pill.hidden = false;
    pill.innerHTML = found.size === n ? `<b>★ ${n}/${n}</b> all secrets found` : `secrets <b>${found.size}/${n}</b>`;
    pill.title = "Click to see what you've found";
  }

  function unlock(key) {
    if (!ALL[key] || found.has(key)) return false;
    found.add(key);
    try { localStorage.setItem(KEY, JSON.stringify([...found])); } catch (e) {}
    renderPill();
    const n = Object.keys(ALL).length;
    const msg = found.size === n
      ? `<b>★ All ${n} secrets found.</b> You're thorough. We should talk: type <b>contact</b> in the terminal.`
      : `<b>secret unlocked:</b> ${ALL[key].name} · ${found.size}/${n}`;
    toast(msg);
    return true;
  }

  function report() {
    const n = Object.keys(ALL).length;
    const lines = Object.entries(ALL).map(([k, v]) =>
      found.has(k) ? `  <span class="acc">[x]</span> ${v.name}` : `  <span class="dim">[ ] ??? · hint: ${v.hint}</span>`
    );
    return `secrets found: ${found.size}/${n}\n` + lines.join("\n") +
      `\n\n<span class="dim">P(stumbling onto the rest by accident) ≈ ${prob().toFixed(2)}</span>` +
      `\n<span class="dim">progress is saved in this browser only. "secrets reset" starts over.</span>`;
  }

  function reset() {
    found = new Set();
    try { localStorage.removeItem(KEY); } catch (e) {}
    renderPill();
  }

  pill.addEventListener("click", () => window.Terminal && window.Terminal.open("secrets"));

  /* Typed words + Konami (ignored while typing in an input) */
  const WORDS = {
    pizza: () => { window.Field.rain(["🍕"], 45); unlock("pizza"); },
    skydive: () => { window.Field.skydive(); unlock("skydive"); },
    eagles: () => { toggleTheme("eagles"); unlock("eagles"); toast("🦅 <b>E-A-G-L-E-S</b> EAGLES!"); },
    flyeaglesfly: () => WORDS.eagles(),
    spidey: () => { toggleTheme("spidey"); unlock("spidey"); },
    spiderman: () => WORDS.spidey(),
    passport: () => window.Passport && window.Passport.stamp()
  };
  const KONAMI = ["arrowup", "arrowup", "arrowdown", "arrowdown", "arrowleft", "arrowright", "arrowleft", "arrowright", "b", "a"];
  let buf = "", seq = [];

  function toggleTheme(t) { window.Field.setTheme(window.Field.theme === t ? "default" : t); }

  document.addEventListener("keydown", (e) => {
    const typing = e.target.closest && e.target.closest("input, textarea, [contenteditable]");
    const k = e.key.toLowerCase();

    seq = seq.concat(k).slice(-KONAMI.length);
    if (seq.join() === KONAMI.join()) {
      seq = [];
      toggleTheme("party");
      window.Field.rain(["✨", "🎉", "⭐"], 40);
      document.body.classList.add("shake"); setTimeout(() => document.body.classList.remove("shake"), 600);
      unlock("konami");
      return;
    }
    if (typing || e.metaKey || e.ctrlKey || e.altKey) return;

    if (k === "`" || k === "~") {
      e.preventDefault();
      window.Terminal && window.Terminal.toggle();
      return;
    }
    if (k.length === 1 && /[a-z]/.test(k)) {
      buf = (buf + k).slice(-16);
      for (const w of Object.keys(WORDS)) if (buf.endsWith(w)) { buf = ""; WORDS[w](); break; }
    }
  });

  /* Phones: shake to skydive. iOS needs a tap to grant motion access,
     so the hero hint offers a "shake your phone" button on touch devices. */
  const isTouch = window.matchMedia("(hover: none) and (pointer: coarse)").matches;
  let motionOn = false, lastShake = 0, prev = null;
  function onMotion(e) {
    const a = e.accelerationIncludingGravity; if (!a || a.x == null) return;
    if (prev) {
      const jolt = Math.abs(a.x - prev.x) + Math.abs(a.y - prev.y) + Math.abs(a.z - prev.z);
      const now = Date.now();
      if (jolt > 32 && now - lastShake > 5000) { lastShake = now; WORDS.skydive(); }
    }
    prev = { x: a.x, y: a.y, z: a.z };
  }
  function enableShake() {
    if (motionOn) return Promise.resolve(true);
    const DME = window.DeviceMotionEvent;
    if (!DME) return Promise.resolve(false);
    const ask = typeof DME.requestPermission === "function" ? DME.requestPermission() : Promise.resolve("granted");
    return ask.then((r) => {
      if (r !== "granted") return false;
      window.addEventListener("devicemotion", onMotion); motionOn = true; return true;
    }).catch(() => false);
  }
  if (isTouch && window.DeviceMotionEvent && typeof DeviceMotionEvent.requestPermission !== "function") enableShake(); // Android: no prompt needed
  const shakeBtn = document.getElementById("shake-btn");
  if (shakeBtn && isTouch) {
    shakeBtn.hidden = false;
    shakeBtn.addEventListener("click", () => enableShake().then((ok) =>
      toast(ok ? "📱 now shake your phone…" : "motion access is off. type <b>skydive</b> in the terminal instead.")));
  }

  /* For the curious who open DevTools */
  const css = "color:#5eead4;font:600 14px monospace";
  console.log("%c\n  ┌─────────────────────────────────┐\n  │  oh hey, you opened DevTools 👋  │\n  └─────────────────────────────────┘", css);
  console.log("%cCurious? So am I. Run  udit.hello()  to say hi.", "color:#8b939e;font:13px monospace");
  window.udit = {
    hello() {
      unlock("console");
      return "Hi! 👋 Secret unlocked. The terminal knows a few more tricks. Press ~ on the page.";
    }
  };

  renderPill();
  window.Secrets = { unlock, report, reset, toast, words: Object.keys(WORDS), get count() { return found.size; } };
})();
