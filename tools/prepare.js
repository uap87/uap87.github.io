// Run by prepare.sh with macOS's built-in JavaScript, so nothing to install.
ObjC.import("Foundation");
ObjC.import("JavaScriptCore");
function read(p) { var s = $.NSString.stringWithContentsOfFileEncodingError(p, $.NSUTF8StringEncoding, null); return ObjC.unwrap(s); }
function run() {
  var window = {}, src = read("assets/js/data.js");
  try { new Function("window", src)(window); }
  catch (e) {
    // a separate engine run, because it reports the real line number in data.js
    var ctx = $.JSContext.alloc.init;
    ctx.evaluateScript("var window = {};"); ctx.evaluateScript(src);
    var line = ctx.exception.objectForKeyedSubscript("line").toInt32;
    throw new Error("data.js has a typo on or just above line " + line + ": " + e.message + "\n  Usual causes: a missing comma at the end of the line above, or a missing quote mark.");
  }
  new Function("window", read("assets/js/places.js"))(window);
  new Function("window", read("tools/check-content.js"))(window);
  var S = window.SITE, problems = window.checkContent(S, window.PLACES);
  [["photo", S.photo], ["resumePdf", S.resumePdf]].forEach(function (f) {
    if (f[1] && !/^https?:/.test(f[1]) && !$.NSFileManager.defaultManager.fileExistsAtPath(f[1])) problems.push(f[0] + ": there's no file at \"" + f[1] + "\".");
  });
  if (problems.length) throw new Error(problems.length + " thing(s) to fix in assets/js/data.js:\n  - " + problems.join("\n  - "));

  // copy the page title and description into index.html, where link previews look for them
  var creds = S.credentials.map(function (c) { return c.short; }).join(", ");
  var esc = function (t) { return String(t).replace(/\{name\}/g, S.name).replace(/\{credentials\}/g, creds).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); };
  var html = read("index.html"), before = html, d = new Date(), two = function (n) { return ("0" + n).slice(-2); };
  var swap = function (re, text) { if (!re.test(html)) throw new Error("index.html is missing a tag prepare.sh expects: " + re); html = html.replace(re, function (_, a, b) { return a + text + b; }); };
  swap(/(<title>)[^<]*(<\/title>)/, esc(S.page.title));
  swap(/(<meta name="description" content=")[^"]*(")/, esc(S.page.description));
  swap(/(<meta property="og:title" content=")[^"]*(")/, esc("{name}, {credentials}"));
  swap(/(<meta property="og:description" content=")[^"]*(")/, esc(S.page.shareText));
  swap(/(<meta name="theme-color" content=")[^"]*(")/, esc(S.look.background));
  // new version number on every CSS/JS link, so visitors don't get stale copies
  var v = "" + d.getFullYear() + two(d.getMonth() + 1) + two(d.getDate()) + two(d.getHours()) + two(d.getMinutes());
  html = html.replace(/(assets\/(?:css|js)\/[\w.-]+\.(?:css|js))(?:\?v=\d+)?"/g, "$1?v=" + v + "\"");
  $(html).writeToFileAtomicallyEncodingError("index.html", true, $.NSUTF8StringEncoding, null);
  return "Everything looks good. Ready to commit (version " + v + ").";
}
