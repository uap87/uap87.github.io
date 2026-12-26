/* Looks for mistakes in assets/js/data.js and explains them in plain words.
   Used by tools/prepare.sh, and on the page itself while previewing locally. */
(typeof window === "undefined" ? this : window).checkContent = function (S, P) {
  var out = [], say = function (m) { out.push(m); };
  var plain = function (t) { return String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); };
  var quote = function (t) { return "\"" + t + "\""; };
  // closest known name, for "did you mean"
  var dist = function (a, b) {
    var d = [], i, j;
    for (i = 0; i <= a.length; i++) { d[i] = [i]; for (j = 1; j <= b.length; j++) d[i][j] = i === 0 ? j : Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); }
    return d[a.length][b.length];
  };
  var hint = function (name, list) {
    var best = list.map(function (n) { return [dist(plain(name), plain(n)), n]; }).sort(function (a, b) { return a[0] - b[0]; })[0];
    return best && best[0] <= 3 ? " Did you mean " + quote(best[1]) + "?" : "";
  };
  var ALIASES = ["usa", "us", "uk", "england", "scotland", "turkey", "uae", "czech republic", "holland", "cote d'ivoire"];

  var lists = ["credentials", "tagline", "links", "sections", "experience", "exams", "countries", "states"], missing = false;
  ["name", "email", "about", "contact", "skills", "home"].concat(lists).forEach(function (k) {
    if (S[k] === undefined || S[k] === "") { say(quote(k) + " is missing."); missing = true; }
    else if (lists.indexOf(k) > -1 && !Array.isArray(S[k])) { say(quote(k) + " should be a list inside [ ]."); missing = true; }
  });
  if (missing) return out;
  if (!S.tagline.length) say("\"tagline\" needs at least one line.");

  // a missing comma between two lines shows up as an empty or undefined entry
  lists.forEach(function (k) { for (var i = 0; i < S[k].length; i++) if (S[k][i] == null) say(quote(k) + ": item " + (i + 1) + " is empty. Check the commas around it."); });
  if (out.length) return out;

  var known = Object.keys(P.countries), knownPlain = known.map(plain), seen = {};
  S.countries.forEach(function (c) {
    if (knownPlain.indexOf(plain(c)) < 0 && ALIASES.indexOf(plain(c)) < 0) say("Country " + quote(c) + " isn't recognized, so it won't show on the map." + hint(c, known));
    if (seen[plain(c)]) say("Country " + quote(c) + " is listed twice."); seen[plain(c)] = 1;
  });
  seen = {};
  S.states.forEach(function (s) {
    if (P.states.indexOf(s) < 0) say("State " + quote(s) + " isn't recognized." + hint(s, P.states));
    if (seen[s]) say("State " + quote(s) + " is listed twice."); seen[s] = 1;
  });

  var statuses = ["passed", "sitting", "awaiting", "upcoming"];
  S.exams.forEach(function (e) {
    if (!e.name || !e.date) say("Every exam needs a name and a date (use \"TBD\" if you don't know it).");
    if (statuses.indexOf(e.status) < 0) say((e.name || "An exam") + " has the status " + quote(e.status) + ". Use one of: " + statuses.join(", ") + ".");
  });

  S.experience.forEach(function (x) {
    if (!x.title || !x.org || !x.when) say("A resume entry (" + (x.title || x.org || "unnamed") + ") needs title, org and when.");
    if (!Array.isArray(x.points)) say("Resume entry " + quote(x.title) + " needs a points list, even an empty one: points: []");
  });

  var types = ["about", "resume", "fcas", "risk", "travel", "contact", "text", "cards"], single = types.slice(0, 6), ids = {};
  S.sections.forEach(function (s) {
    var id = s.id || s.type;
    if (types.indexOf(s.type) < 0) say("Section " + quote(s.title) + " has the type " + quote(s.type) + ". Use one of: " + types.join(", ") + ".");
    if (!s.title) say("Section " + quote(id) + " needs a title.");
    if (!/^[a-z][a-z0-9-]*$/.test(id)) say("Section id " + quote(id) + " should be lowercase letters, numbers and dashes, with no spaces.");
    if (["top", "name", "menu", "field", "terminal", "secrets", "toast", "map", "track", "timeline", "skills", "typed", "creds", "socials", "kicker", "tooltip"].indexOf(id) > -1) say("Section id " + quote(id) + " is already used by the page. Pick another.");
    if (ids[id]) say(single.indexOf(s.type) > -1 ? "The " + quote(s.type) + " section is listed twice." : "Two sections share the id " + quote(id) + ". Give each its own.");
    ids[id] = 1;
  });

  S.links.forEach(function (l) { if (!/^https?:\/\//.test(l.url || "")) say("The " + (l.label || "unnamed") + " link should start with https://"); });
  if (!/^\S+@\S+\.\S+$/.test(S.email)) say("The email address " + quote(S.email) + " doesn't look right.");
  var look = S.look || {};
  ["background", "accent", "accent2", "particleColor"].forEach(function (k) { if (look[k] && !/^#[0-9a-f]{6}$/i.test(look[k])) say("The color " + k + " should look like \"#5eead4\"."); });
  ["particleSpeed", "particleAmount"].forEach(function (k) { if (look[k] !== undefined && typeof look[k] !== "number") say(k + " should be a number without quotes, like 1 or 0.5."); });

  // {placeholders} and [links](...) anywhere in the text
  var fills = ["name", "credentials", "countries", "states", "examsPassed", "examsTotal", "fcasStatus", "examChecklist"];
  (function walk(v) {
    if (typeof v === "string") {
      (v.match(/\{\w+\}/g) || []).forEach(function (m) { if (fills.indexOf(m.slice(1, -1)) < 0) say(m + " isn't one of the fill-ins." + hint(m.slice(1, -1), fills)); });
      (v.match(/\]\([^)]*\)/g) || []).forEach(function (m) { if (!/^\]\((https?:|mailto:|#|\/|[\w.-]+\/)/.test(m)) say("The link " + quote(m.slice(2, -1)) + " should start with https://"); });
    } else if (v && typeof v === "object") Object.keys(v).forEach(function (k) { walk(v[k]); });
  })(S);
  return out;
};
