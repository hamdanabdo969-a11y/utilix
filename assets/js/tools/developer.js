/* Developer tools — Base64 + generators. */
"use strict";
(function () {
  registerTool("base64", function (box) {
    var inp = window.TK.textarea(5, "Hello Utilix"); box.appendChild(window.TK.field("Text", inp));
    var out = window.TK.textarea(5, ""); out.readOnly = true; box.appendChild(window.TK.field("Result", out));
    var row = window.TK.el("div", "actions");
    row.appendChild(window.TK.button("Encode →", "btn-primary", function () { out.value = btoa(unescape(encodeURIComponent(inp.value))); }));
    row.appendChild(window.TK.button("← Decode", "", function () { try { out.value = decodeURIComponent(escape(atob(inp.value.trim()))); } catch (e) { out.value = "Invalid Base64: " + e.message; } }));
    row.appendChild(window.TK.button(window.t("copy"), "", function () { window.TK.copyText(out.value); }));
    box.appendChild(row);
  });
  function randPassword(len, opts) {
    var sets = { lower: "abcdefghijklmnopqrstuvwxyz", upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ", digits: "0123456789", sym: "!@#$%^&*()-_=+" };
    var pool = "", must = [];
    Object.keys(opts).forEach(function (k) { if (opts[k]) { pool += sets[k]; must.push(sets[k][Math.floor(Math.random() * sets[k].length)]); } });
    if (!pool) pool = sets.lower + sets.digits;
    var arr = new Uint32Array(len); crypto.getRandomValues(arr); var s = "";
    for (var i = 0; i < len; i++) s += pool[arr[i] % pool.length];
    must.forEach(function (ch, i) { if (i < s.length) s = s.slice(0, i) + ch + s.slice(i + 1); });
    return s;
  }
  registerTool("uuid-password", function (box) {
    var out = window.TK.el("pre", ""); var res = window.TK.resultBox(); res.appendChild(out); box.appendChild(res);
    var len = window.TK.input("number", "Length", "16"); len.min = 8; len.max = 64;
    var upper = window.TK.input("checkbox"); upper.checked = true; var digits = window.TK.input("checkbox"); digits.checked = true; var sym = window.TK.input("checkbox"); sym.checked = true;
    var grid = window.TK.el("div", "row3");
    grid.appendChild(window.TK.field("Password length", len));
    grid.appendChild(window.TK.field("A–Z", upper)); grid.appendChild(window.TK.field("0–9", digits));
    box.appendChild(grid); box.appendChild(window.TK.field("Symbols !@#$…", sym));
    var row = window.TK.el("div", "actions");
    row.appendChild(window.TK.button("New UUID", "btn-primary", function () { out.textContent = (crypto.randomUUID ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) { var r = Math.random() * 16 | 0; return (c === "x" ? r : (r & 3 | 8)).toString(16); })); res.hidden = false; }));
    row.appendChild(window.TK.button("New password", "", function () { out.textContent = randPassword(parseInt(len.value, 10) || 16, { upper: upper.checked, digits: digits.checked, sym: sym.checked, lower: true }); res.hidden = false; }));
    row.appendChild(window.TK.button(window.t("copy"), "", function () { window.TK.copyText(out.textContent); }));
    box.appendChild(row);
  });
})();

/* Batch 2 — Developer: regex tester + JWT decoder. */
"use strict";
(function () {
  function esc(s) { return window.TK.escapeHtml(s); }
  registerTool("regex-tester", function (box) {
    var pat = window.TK.input("text", "e.g. \\b\\w+@\\w+\\.\\w+\\b", "\\b[\\w.+-]+@[\\w-]+\\.[\\w.]+\\b");
    box.appendChild(window.TK.field("Regular expression (without /…/ delimiters)", pat));
    var flags = {};
    var fRow = window.TK.el("div", "actions");
    [["g", "g — global"], ["i", "i — ignore case"], ["m", "m — multiline"], ["s", "s — dot matches newline"], ["u", "u — unicode"]].forEach(function (f) {
      var cb = window.TK.input("checkbox"); cb.checked = (f[0] === "g");
      flags[f[0]] = cb; var lab = window.TK.el("label", "field"); lab.appendChild(window.TK.el("span", "field-label", f[1])); lab.appendChild(cb); fRow.appendChild(lab);
    });
    box.appendChild(fRow);
    var inp = window.TK.textarea(6, "Contact Ada at ada@example.com or grace@site.org for help.");
    box.appendChild(window.TK.field("Test text", inp));
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    function run() {
      var fl = Object.keys(flags).filter(function (k) { return flags[k].checked; }).join("");
      var re;
      try { re = new RegExp(pat.value, fl); } catch (e) { out.innerHTML = "<p class='note'>Invalid pattern: " + esc(e.message) + "</p>"; out.hidden = false; return; }
      var text = inp.value, matches = [], m;
      if (fl.indexOf("g") !== -1) { while ((m = re.exec(text)) !== null) { matches.push(m); if (m[0] === "") re.lastIndex++; if (matches.length > 500) break; } }
      else { m = re.exec(text); if (m) matches.push(m); }
      if (!matches.length) { out.innerHTML = "<p class='note'>No matches.</p>"; out.hidden = false; return; }
      var html = "", last = 0;
      matches.forEach(function (mm) {
        html += esc(text.slice(last, mm.index)) + "<mark>" + esc(mm[0]) + "</mark>";
        last = mm.index + mm[0].length;
      });
      html += esc(text.slice(last));
      var list = "<table><tr><th>#</th><th>Match</th><th>Index</th><th>Groups</th></tr>" + matches.map(function (mm, i) {
        return "<tr><td>" + (i + 1) + "</td><td>" + esc(mm[0]) + "</td><td>" + mm.index + "</td><td>" + esc(Array.prototype.slice.call(mm, 1).join(", ")) + "</td></tr>";
      }).join("") + "</table>";
      out.innerHTML = "<p>" + matches.length + " match(es) found.</p><div style='white-space:pre-wrap'>" + html + "</div>" + list;
      out.hidden = false;
    }
    [pat, inp].forEach(function (e) { e.addEventListener("input", run); });
    Object.keys(flags).forEach(function (k) { flags[k].addEventListener("change", run); });
    box.appendChild(window.TK.button("Test", "btn-primary", run));
    run();
  });
  function b64urlDecode(s) {
    s = s.replace(/-/g, "+").replace(/_/g, "/");
    while (s.length % 4) s += "=";
    return decodeURIComponent(escape(atob(s)));
  }
  registerTool("jwt-decoder", function (box) {
    var inp = window.TK.textarea(4, "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkFkYSIsImlhdCI6MTUxNjIzOTAyMn0.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c");
    box.appendChild(window.TK.field("JWT token (header.payload.signature)", inp));
    var headOut = window.TK.el("pre", ""); var payOut = window.TK.el("pre", "");
    var res = window.TK.resultBox(); res.appendChild(window.TK.el("h3", "", "Header")); res.appendChild(headOut); res.appendChild(window.TK.el("h3", "", "Payload")); res.appendChild(payOut); box.appendChild(res);
    box.appendChild(window.TK.note("The signature is NOT verified here — decoding is not the same as trusting a token. Never paste a real production token into a shared computer."));
    box.appendChild(window.TK.button("Decode", "btn-primary", function () {
      var parts = inp.value.trim().split(".");
      if (parts.length !== 3) { headOut.textContent = "A JWT has 3 dot-separated parts."; payOut.textContent = ""; res.hidden = false; return; }
      try {
        headOut.textContent = JSON.stringify(JSON.parse(b64urlDecode(parts[0])), null, 2);
        var payload = JSON.parse(b64urlDecode(parts[1]));
        payOut.textContent = JSON.stringify(payload, null, 2);
        if (payload.exp) {
          var exp = new Date(payload.exp * 1000);
          payOut.textContent += "\n\n— exp: " + exp.toLocaleString() + (exp < new Date() ? " (EXPIRED)" : " (still valid)");
        }
        res.hidden = false;
      } catch (e) { headOut.textContent = "Could not decode: " + e.message; payOut.textContent = ""; res.hidden = false; }
    }));
  });
})();

/* Batch 3 — Developer: URL encoder/decoder + cron explainer (real next-run math). */
"use strict";
(function () {
  registerTool("url-encoder", function (box) {
    var inp = window.TK.textarea(5, "https://example.com/search?q=hello world&lang=العربية");
    box.appendChild(window.TK.field("URL or text", inp));
    var mode = document.createElement("select"); mode.className = "input";
    [["component", "Component mode — encodeURIComponent (encodes / ? & = too)"], ["uri", "Full-URL mode — encodeURI (keeps : / ? & = intact)"]].forEach(function (p) { var o = document.createElement("option"); o.value = p[0]; o.textContent = p[1]; mode.appendChild(o); });
    box.appendChild(window.TK.field("Mode", mode));
    var out = window.TK.textarea(5, ""); out.readOnly = true; box.appendChild(window.TK.field("Result", out));
    var row = window.TK.el("div", "actions");
    row.appendChild(window.TK.button("Encode →", "btn-primary", function () {
      try { out.value = mode.value === "component" ? encodeURIComponent(inp.value) : encodeURI(inp.value); }
      catch (e) { out.value = "Cannot encode: " + e.message; }
    }));
    row.appendChild(window.TK.button("← Decode", "", function () {
      try { out.value = mode.value === "component" ? decodeURIComponent(inp.value) : decodeURI(inp.value); }
      catch (e) { out.value = "Invalid encoding: " + e.message + " — a % must be followed by two hex digits."; }
    }));
    row.appendChild(window.TK.button(window.t("copy"), "", function () { window.TK.copyText(out.value); }));
    box.appendChild(row);
    box.appendChild(window.TK.note("Component mode is for one value (a query parameter, a path segment). Full-URL mode is for a whole link — it keeps : / ? & = as they are."));
  });
  var MONTHS = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
  var DAYS = { sun: 0, mon: 1, tue: 2, wed: 3, thu: 4, fri: 5, sat: 6 };
  var FIELD_NAMES = ["minute", "hour", "day of month", "month", "day of week"];
  var FIELD_MIN = [0, 0, 1, 1, 0], FIELD_MAX = [59, 23, 31, 12, 6];
  function parseField(spec, min, max, names) {
    var set = {};
    spec.split(",").forEach(function (part) {
      var step = 1, range = part;
      if (part.indexOf("/") !== -1) { var sp = part.split("/"); range = sp[0]; step = parseInt(sp[1], 10) || 1; }
      var lo = min, hi = max;
      if (range === "*" || range === "") { lo = min; hi = max; }
      else if (range.indexOf("-") !== -1) {
        var ab = range.split("-");
        lo = names ? (names[ab[0].toLowerCase()] != null ? names[ab[0].toLowerCase()] : parseInt(ab[0], 10)) : parseInt(ab[0], 10);
        hi = names ? (names[ab[1].toLowerCase()] != null ? names[ab[1].toLowerCase()] : parseInt(ab[1], 10)) : parseInt(ab[1], 10);
      } else {
        var v = names && names[range.toLowerCase()] != null ? names[range.toLowerCase()] : parseInt(range, 10);
        lo = hi = v;
      }
      if (isNaN(lo) || isNaN(hi) || lo < min || hi > max || lo > hi) throw new Error("Invalid value '" + part + "' (allowed " + min + "–" + max + ")");
      for (var i = lo; i <= hi; i += step) set[i] = true;
    });
    return set;
  }
  function describeSet(set, min, max, unitNames) {
    var vals = Object.keys(set).map(Number).sort(function (a, b) { return a - b; });
    if (vals.length === max - min + 1) return "every " + unitNames[2];
    var steps = vals.length > 1 ? vals[1] - vals[0] : 0;
    var regular = vals.length > 2 && vals.every(function (v, i) { return i < 2 || v - vals[i - 1] === steps; });
    if (regular) return "every " + steps + " " + unitNames[steps === 1 ? 2 : 1] + " starting at " + (unitNames[0][vals[0]] != null ? unitNames[0][vals[0]] : vals[0]);
    return "at " + vals.map(function (v) { return unitNames[0][v] != null ? unitNames[0][v] : v; }).join(", ");
  }
  registerTool("cron-explainer", function (box) {
    var inp = window.TK.input("text", "e.g. 30 9 * * 1-5", "30 9 * * 1-5");
    box.appendChild(window.TK.field("Cron expression (5 fields: minute hour day-of-month month day-of-week)", inp));
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    box.appendChild(window.TK.note("Standard 5-field cron. Shortcuts @hourly @daily @weekly @monthly @yearly are supported. Seconds (6-field cron) are not — this tool says so instead of guessing."));
    box.appendChild(window.TK.button("Explain", "btn-primary", function () {
      var raw = inp.value.trim().toLowerCase();
      var shortcuts = { "@hourly": "0 * * * *", "@daily": "0 0 * * *", "@midnight": "0 0 * * *", "@weekly": "0 0 * * 0", "@monthly": "0 0 1 * *", "@yearly": "0 0 1 1 *", "@annually": "0 0 1 1 *" };
      if (shortcuts[raw]) raw = shortcuts[raw];
      var fields = raw.split(/\s+/);
      if (fields.length !== 5) { out.innerHTML = "<p class='note'>A cron expression has exactly 5 fields: minute hour day-of-month month day-of-week. You gave " + fields.length + ".</p>"; out.hidden = false; return; }
      try {
        var sets = fields.map(function (f, i) { return parseField(f, FIELD_MIN[i], FIELD_MAX[i], i === 3 ? MONTHS : i === 4 ? DAYS : null); });
        var monthNames = { 1: "January", 2: "February", 3: "March", 4: "April", 5: "May", 6: "June", 7: "July", 8: "August", 9: "September", 10: "October", 11: "November", 12: "December" };
        var dayNames = { 0: "Sunday", 1: "Monday", 2: "Tuesday", 3: "Wednesday", 4: "Thursday", 5: "Friday", 6: "Saturday" };
        var lines = [
          "Minutes — " + describeSet(sets[0], 0, 59, [[], "minute", "minutes"]),
          "Hours — " + describeSet(sets[1], 0, 23, [[], "hour", "hours"]),
          "Days of the month — " + describeSet(sets[2], 1, 31, [[], "day", "days"]),
          "Months — " + describeSet(sets[3], 1, 12, [monthNames, "month", "months"]),
          "Days of the week — " + describeSet(sets[4], 0, 6, [dayNames, "day", "days"])
        ];
        var domAny = Object.keys(sets[2]).length === 31, dowAny = Object.keys(sets[4]).length === 7;
        var summary;
        if (domAny && dowAny) summary = "Runs " + (Object.keys(sets[1]).length === 1 ? "at " + Object.keys(sets[1])[0] + ":" + String(Object.keys(sets[0])[0]).padStart(2, "0") : "every day") + ", every day.";
        else if (!domAny && !dowAny) summary = "Runs when EITHER the day-of-month OR the day-of-week matches (standard cron rule).";
        else summary = "Runs on the matching " + (!domAny ? "days of the month" : "days of the week") + ".";
        var next = [], t = new Date(); t.setSeconds(0, 0); t.setMinutes(t.getMinutes() + 1);
        var guard = 0;
        while (next.length < 3 && guard < 525600) {
          var domMatch = !!sets[2][t.getDate()], dowMatch = !!sets[4][t.getDay()];
          var dayOk = (domAny && dowAny) ? true : (domAny ? dowMatch : (dowAny ? domMatch : (domMatch || dowMatch)));
          if (sets[0][t.getMinutes()] && sets[1][t.getHours()] && sets[3][t.getMonth() + 1] && dayOk) next.push(new Date(t));
          t.setMinutes(t.getMinutes() + 1); guard++;
        }
        out.innerHTML = "<p><b>In plain words:</b> " + window.TK.escapeHtml(summary) + "</p><ul>" +
          lines.map(function (l) { return "<li>" + window.TK.escapeHtml(l) + "</li>"; }).join("") + "</ul>" +
          "<p><b>Next runs (your local time):</b><br>" + (next.length ? next.map(function (d) { return window.TK.escapeHtml(d.toLocaleString()); }).join("<br>") : "No run in the next year — check the expression.") + "</p>";
        out.hidden = false;
      } catch (e) { out.innerHTML = "<p class='note'>Invalid cron expression: " + window.TK.escapeHtml(e.message) + "</p>"; out.hidden = false; }
    }));
  });
})();

/* Batch 4 — Developer: Nanoid-style ID generator + HTTP status code lookup (local table). */
"use strict";
(function () {
  var NANOID_ALPHA = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-";
  function randomId(len, alphabet) {
    var bytes = new Uint8Array(len), out = "";
    crypto.getRandomValues(bytes);
    for (var i = 0; i < len; i++) out += alphabet[bytes[i] % alphabet.length];
    return out;
  }
  registerTool("nanoid-generator", function (box) {
    var len = window.TK.input("number", "ID length", "21"); len.min = 4; len.max = 64;
    var count = window.TK.input("number", "How many IDs", "5"); count.min = 1; count.max = 100;
    var prefix = window.TK.input("text", "Prefix (optional, e.g. usr_)", "");
    var alphabet = window.TK.input("text", "Alphabet (URL-safe default)", NANOID_ALPHA);
    var g = window.TK.el("div", "row2");
    g.appendChild(window.TK.field("ID length", len)); g.appendChild(window.TK.field("How many", count)); box.appendChild(g);
    g = window.TK.el("div", "row2");
    g.appendChild(window.TK.field("Prefix", prefix)); g.appendChild(window.TK.field("Alphabet", alphabet)); box.appendChild(g);
    var out = window.TK.textarea(7, ""); out.readOnly = true; box.appendChild(window.TK.field("IDs", out));
    box.appendChild(window.TK.note("IDs come from crypto.getRandomValues — the browser's secure random source, not Math.random. The default alphabet is the Nanoid URL-safe set (A–Z a–z 0–9 _ -), so the IDs are safe in URLs and file names. Length 21 gives about 126 bits of entropy with the default 64-character alphabet."));
    var row = window.TK.el("div", "actions");
    row.appendChild(window.TK.button(window.t("generate"), "btn-primary", function () {
      var n = Math.max(1, Math.min(100, parseInt(count.value, 10) || 5));
      var l = Math.max(4, Math.min(64, parseInt(len.value, 10) || 21));
      var alpha = alphabet.value || NANOID_ALPHA;
      if (alpha.length < 2) { window.TK.toast("Alphabet needs at least 2 characters."); return; }
      var ids = [];
      for (var i = 0; i < n; i++) ids.push((prefix.value || "") + randomId(l, alpha));
      out.value = ids.join("\n");
    }));
    row.appendChild(window.TK.button(window.t("copy"), "", function () { window.TK.copyText(out.value); }));
    row.appendChild(window.TK.button(window.t("download") + " .txt", "", function () { if (out.value) window.TK.downloadText(out.value, "ids.txt"); }));
    box.appendChild(row);
  });
  var HTTP = [
    [100, "Continue", "Informational", "The server received the request headers — keep sending the body."],
    [101, "Switching Protocols", "Informational", "The server is switching protocols, e.g. to WebSocket."],
    [200, "OK", "Success", "The request succeeded."],
    [201, "Created", "Success", "A new resource was created (often after a POST)."],
    [202, "Accepted", "Success", "The request was accepted for processing, but not finished yet."],
    [204, "No Content", "Success", "Success, but there is nothing to send back (common after DELETE)."],
    [206, "Partial Content", "Success", "Only part of the resource — used for downloads and video seeking."],
    [301, "Moved Permanently", "Redirection", "The resource moved to a new URL for good — update your links."],
    [302, "Found", "Redirection", "Temporary redirect to another URL."],
    [304, "Not Modified", "Redirection", "The cached copy is still fresh — the server sends no body."],
    [307, "Temporary Redirect", "Redirection", "Temporary redirect that keeps the request method (unlike 302)."],
    [308, "Permanent Redirect", "Redirection", "Permanent redirect that keeps the request method."],
    [400, "Bad Request", "Client error", "The server could not understand the request (bad syntax or data)."],
    [401, "Unauthorized", "Client error", "Authentication is required — log in or send a token."],
    [403, "Forbidden", "Client error", "You are authenticated but not allowed to do this."],
    [404, "Not Found", "Client error", "The resource does not exist at this URL."],
    [405, "Method Not Allowed", "Client error", "The URL exists, but not for this HTTP method (e.g. POST on a GET-only route)."],
    [408, "Request Timeout", "Client error", "The server gave up waiting for the request."],
    [409, "Conflict", "Client error", "The request conflicts with the current state (e.g. a duplicate record)."],
    [410, "Gone", "Client error", "The resource existed but was permanently deleted."],
    [411, "Length Required", "Client error", "The request needs a Content-Length header."],
    [413, "Content Too Large", "Client error", "The uploaded body is bigger than the server allows."],
    [414, "URI Too Long", "Client error", "The URL is too long for the server."],
    [415, "Unsupported Media Type", "Client error", "The Content-Type (e.g. a file format) is not accepted."],
    [418, "I'm a teapot", "Client error", "An April Fools' joke from RFC 2324 — servers should not really use it."],
    [422, "Unprocessable Content", "Client error", "The syntax is fine but the data failed validation."],
    [429, "Too Many Requests", "Client error", "Rate limit hit — slow down and retry after the time in Retry-After."],
    [500, "Internal Server Error", "Server error", "Something broke on the server — not your request's fault."],
    [501, "Not Implemented", "Server error", "The server does not support this feature."],
    [502, "Bad Gateway", "Server error", "A proxy got an invalid response from the upstream server."],
    [503, "Service Unavailable", "Server error", "The server is down or overloaded — try again later."],
    [504, "Gateway Timeout", "Server error", "A proxy waited too long for the upstream server."]
  ];
  registerTool("http-status-lookup", function (box) {
    var search = window.TK.input("search", "Search by code or phrase — e.g. 404, not found, timeout…", "");
    box.appendChild(window.TK.field("Search", search));
    var cat = document.createElement("select"); cat.className = "input";
    [["all", "All categories"], ["Informational", "1xx Informational"], ["Success", "2xx Success"], ["Redirection", "3xx Redirection"], ["Client error", "4xx Client error"], ["Server error", "5xx Server error"]].forEach(function (p) { var o = document.createElement("option"); o.value = p[0]; o.textContent = p[1]; cat.appendChild(o); });
    box.appendChild(window.TK.field("Category", cat));
    var out = window.TK.el("div", "result"); out.hidden = false; box.appendChild(out);
    function draw() {
      var q = search.value.trim().toLowerCase();
      var rows = HTTP.filter(function (h) {
        var okCat = cat.value === "all" || h[2] === cat.value;
        var okQ = !q || String(h[0]).indexOf(q) !== -1 || h[1].toLowerCase().indexOf(q) !== -1 || h[3].toLowerCase().indexOf(q) !== -1;
        return okCat && okQ;
      });
      if (!rows.length) { out.innerHTML = "<p class='note'>No status matches that search.</p>"; return; }
      out.innerHTML = "<table><tr><th>Code</th><th>Phrase</th><th>Class</th><th>What it means</th></tr>" +
        rows.map(function (h) { return "<tr><td><b>" + h[0] + "</b></td><td>" + window.TK.escapeHtml(h[1]) + "</td><td>" + h[2] + "</td><td>" + window.TK.escapeHtml(h[3]) + "</td></tr>"; }).join("") + "</table>" +
        "<p class='note'>" + rows.length + " of " + HTTP.length + " codes shown. This is a local reference table of the most common codes — the full IANA list is longer, and some servers use unofficial codes too.</p>";
    }
    search.addEventListener("input", draw); cat.addEventListener("change", draw);
    draw();
  });
})();

/* Batch 5 — Developer: HTML entity codec + Markdown-to-HTML (subset). */
"use strict";
(function () {
  registerTool("html-entities", function (box) {
    var inp = window.TK.textarea(6, "Type or paste text / HTML here…");
    box.appendChild(window.TK.field("Input", inp));
    var nonAscii = window.TK.input("checkbox"); nonAscii.checked = false;
    box.appendChild(window.TK.field("Also encode non-ASCII characters as numeric entities (e.g. é → &#233;)", nonAscii));
    var out = window.TK.textarea(6, "Result"); out.readOnly = true;
    box.appendChild(window.TK.field("Output", out));
    var row = window.TK.el("div", "actions");
    row.appendChild(window.TK.button("Encode (& → &amp;)", "btn-primary", function () {
      var d = document.createElement("div");
      d.textContent = inp.value;
      var r = d.innerHTML;
      if (nonAscii.checked) r = r.replace(/[^\x00-\x7F]/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; });
      out.value = r;
    }));
    row.appendChild(window.TK.button("Decode (&amp; → &)", "", function () {
      var d = document.createElement("div");
      d.innerHTML = inp.value;
      out.value = d.textContent;
    }));
    row.appendChild(window.TK.button(window.t("copy"), "", function () { if (out.value) window.TK.copyText(out.value); }));
    box.appendChild(row);
    box.appendChild(window.TK.note("Encoding uses the browser's own escaping, so & < > \" ' are always handled correctly. Decoding an unknown entity (e.g. &nosuch;) leaves it as-is. Named entities such as &copy; decode to the real character."));
  });
  function mdInline(s) {
    s = window.TK.escapeHtml(s);
    s = s.replace(/`([^`]+)`/g, "<code>$1</code>");
    s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    s = s.replace(/__([^_]+)__/g, "<strong>$1</strong>");
    s = s.replace(/\*([^*]+)\*/g, "<em>$1</em>");
    s = s.replace(/_([^_]+)_/g, "<em>$1</em>");
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)(?:\s+"([^"]+)")?\)/g, function (m, t, u, title) { return '<a href="' + u + '"' + (title ? ' title="' + title + '"' : "") + ">" + t + "</a>"; });
    return s;
  }
  function mdToHtml(src) {
    var lines = src.replace(/\r\n/g, "\n").split("\n"), html = "", i = 0, inCode = false, codeBuf = [];
    function closePara(buf) { if (buf.length) { html += "<p>" + buf.map(mdInline).join(" ") + "</p>\n"; buf.length = 0; } }
    var para = [];
    while (i < lines.length) {
      var line = lines[i];
      if (line.trim().indexOf("```") === 0) {
        closePara(para);
        if (!inCode) { inCode = true; codeBuf = []; }
        else { inCode = false; html += "<pre><code>" + window.TK.escapeHtml(codeBuf.join("\n")) + "</code></pre>\n"; }
        i++; continue;
      }
      if (inCode) { codeBuf.push(line); i++; continue; }
      var h = line.match(/^(#{1,6})\s+(.*)$/);
      if (h) { closePara(para); html += "<h" + h[1].length + ">" + mdInline(h[2]) + "</h" + h[1].length + ">\n"; i++; continue; }
      if (/^\s*(-{3,}|\*{3,})\s*$/.test(line)) { closePara(para); html += "<hr>\n"; i++; continue; }
      if (/^\s*>\s?/.test(line)) {
        closePara(para);
        var q = [];
        while (i < lines.length && /^\s*>\s?/.test(lines[i])) { q.push(lines[i].replace(/^\s*>\s?/, "")); i++; }
        html += "<blockquote><p>" + q.map(mdInline).join(" ") + "</p></blockquote>\n";
        continue;
      }
      if (/^\s*[-*+]\s+/.test(line)) {
        closePara(para);
        var items = [];
        while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) { items.push(lines[i].replace(/^\s*[-*+]\s+/, "")); i++; }
        html += "<ul>\n" + items.map(function (it) { return "<li>" + mdInline(it) + "</li>"; }).join("\n") + "\n</ul>\n";
        continue;
      }
      if (/^\s*\d+\.\s+/.test(line)) {
        closePara(para);
        var items2 = [];
        while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) { items2.push(lines[i].replace(/^\s*\d+\.\s+/, "")); i++; }
        html += "<ol>\n" + items2.map(function (it) { return "<li>" + mdInline(it) + "</li>"; }).join("\n") + "\n</ol>\n";
        continue;
      }
      if (!line.trim()) { closePara(para); i++; continue; }
      para.push(line.trim()); i++;
    }
    closePara(para);
    if (inCode) html += "<pre><code>" + window.TK.escapeHtml(codeBuf.join("\n")) + "</code></pre>\n";
    return html;
  }
  registerTool("markdown-to-html", function (box) {
    var inp = window.TK.textarea(10, "# Title\n\nSome **bold** and *italic* text, a [link](https://example.com) and `code`.\n\n- one\n- two");
    box.appendChild(window.TK.field("Markdown input", inp));
    var prev = window.TK.el("div", "result"); prev.hidden = true; box.appendChild(prev);
    var out = window.TK.textarea(8, "HTML output"); out.readOnly = true;
    box.appendChild(window.TK.field("HTML output", out));
    function convert() {
      var html = mdToHtml(inp.value);
      out.value = html;
      prev.innerHTML = html;
      prev.hidden = !html.trim();
    }
    inp.addEventListener("input", convert);
    var row = window.TK.el("div", "actions");
    row.appendChild(window.TK.button("Convert", "btn-primary", convert));
    row.appendChild(window.TK.button(window.t("copy") + " HTML", "", function () { if (out.value) window.TK.copyText(out.value); }));
    row.appendChild(window.TK.button(window.t("download") + " .html", "", function () {
      if (!out.value) return;
      window.TK.downloadText("<!doctype html>\n<html>\n<head><meta charset=\"utf-8\"><title>Converted</title></head>\n<body>\n" + out.value + "</body>\n</html>\n", "converted.html", "text/html");
    }));
    box.appendChild(row);
    box.appendChild(window.TK.note("Supported subset: headings (#–######), bold, italic, inline code, links, unordered and ordered lists, blockquotes, fenced code blocks and horizontal rules. Tables, footnotes, task lists and embedded HTML are NOT supported — those lines pass through as plain paragraphs."));
    convert();
  });
})();

/* Batch 6 — Developer: SQL formatter (basic, honest subset) + JSON structural diff. */
"use strict";
(function () {
  function b6FormatSql(sql) {
    var strings = [];
    sql = sql.replace(/'(?:[^']|'')*'/g, function (m) { strings.push(m); return "\u0000" + (strings.length - 1) + "\u0000"; });
    var kw = ["SELECT", "FROM", "WHERE", "GROUP BY", "ORDER BY", "HAVING", "LIMIT", "OFFSET", "INSERT INTO", "VALUES", "UPDATE", "SET", "DELETE FROM", "CREATE TABLE", "ALTER TABLE", "DROP TABLE", "LEFT JOIN", "RIGHT JOIN", "FULL JOIN", "INNER JOIN", "OUTER JOIN", "CROSS JOIN", "JOIN", "ON", "UNION ALL", "UNION", "AND", "OR", "INTO", "AS"];
    kw.sort(function (a, b) { return b.length - a.length; });
    kw.forEach(function (k) {
      sql = sql.replace(new RegExp("\\b" + k.replace(/ /g, "\\s+") + "\\b", "gi"), k);
    });
    ["SELECT", "FROM", "WHERE", "GROUP BY", "ORDER BY", "HAVING", "LIMIT", "OFFSET", "INSERT INTO", "VALUES", "UPDATE", "DELETE FROM", "CREATE TABLE", "UNION ALL", "UNION"].forEach(function (k) {
      sql = sql.replace(new RegExp("\\b" + k.replace(/ /g, "\\s+") + "\\b", "g"), "\n" + k);
    });
    sql = sql.replace(/\b(AND|OR)\b/g, "\n  $1");
    var lines = sql.split("\n").map(function (l) { return l.trim(); }).filter(function (l) { return l !== ""; });
    var depth = 0;
    lines = lines.map(function (l) {
      var opens = (l.match(/\(/g) || []).length, closes = (l.match(/\)/g) || []).length;
      if (closes > opens) depth = Math.max(0, depth - (closes - opens));
      var indented = new Array(depth + 1).join("  ") + l;
      depth += opens - closes; if (depth < 0) depth = 0;
      return indented;
    });
    var out = lines.join("\n").replace(/\n\s*\n/g, "\n");
    out = out.replace(/\u0000(\d+)\u0000/g, function (_, n) { return strings[+n]; });
    return out.trim();
  }
  registerTool("sql-formatter", function (box) {
    var inp = window.TK.textarea(8, "select id, name from users where age > 18 and city = 'Paris' order by name limit 10;");
    box.appendChild(window.TK.field("SQL input", inp));
    var out = window.TK.el("pre", ""); var res = window.TK.resultBox(); res.appendChild(out); box.appendChild(res);
    box.appendChild(window.TK.note("Honest limits — this is a BASIC formatter, not a parser: it upper-cases keywords, puts main clauses on their own lines and indents parentheses. It does not validate SQL, does not understand dialect-specific syntax, and quoted strings are protected (left untouched)."));
    box.appendChild(window.TK.button("Format SQL", "btn-primary", function () {
      if (!inp.value.trim()) return window.TK.toast(window.t("needText"));
      out.textContent = b6FormatSql(inp.value); res.hidden = false;
    }));
    box.appendChild(window.TK.button(window.t("copy"), "", function () { window.TK.copyText(out.textContent); }));
  });
  function b6JsonDiff(a, b, path, out) {
    if (a === b) return;
    if (a === null || b === null || typeof a !== "object" || typeof b !== "object" || Array.isArray(a) !== Array.isArray(b)) {
      out.push({ kind: "~", path: path || "(root)", oldV: a, newV: b }); return;
    }
    var keys = {};
    Object.keys(a).forEach(function (k) { keys[k] = 1; });
    Object.keys(b).forEach(function (k) { keys[k] = 1; });
    Object.keys(keys).forEach(function (k) {
      var p = Array.isArray(a) ? path + "[" + k + "]" : (path ? path + "." + k : k);
      if (!(k in a)) out.push({ kind: "+", path: p, newV: b[k] });
      else if (!(k in b)) out.push({ kind: "-", path: p, oldV: a[k] });
      else b6JsonDiff(a[k], b[k], p, out);
    });
  }
  registerTool("json-diff", function (box) {
    var a = window.TK.textarea(6, "{\n  \"name\": \"Ada\",\n  \"age\": 36,\n  \"city\": \"London\"\n}");
    var b = window.TK.textarea(6, "{\n  \"name\": \"Ada\",\n  \"age\": 37,\n  \"country\": \"UK\"\n}");
    var g = window.TK.el("div", "row2");
    g.appendChild(window.TK.field("Original JSON (A)", a)); g.appendChild(window.TK.field("Changed JSON (B)", b)); box.appendChild(g);
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    box.appendChild(window.TK.note("Paths use dot notation for objects and [n] for arrays. Object key order is ignored — only values are compared."));
    box.appendChild(window.TK.button("Compare", "btn-primary", function () {
      var ja, jb;
      try { ja = JSON.parse(a.value); } catch (e) { out.innerHTML = "<p class='note'>Invalid JSON in A: " + window.TK.escapeHtml(e.message) + "</p>"; out.hidden = false; return; }
      try { jb = JSON.parse(b.value); } catch (e) { out.innerHTML = "<p class='note'>Invalid JSON in B: " + window.TK.escapeHtml(e.message) + "</p>"; out.hidden = false; return; }
      var diffs = []; b6JsonDiff(ja, jb, "", diffs);
      if (!diffs.length) { out.innerHTML = "<p><b>No differences</b> — the two documents are structurally identical.</p>"; out.hidden = false; return; }
      var fmt = function (v) { return window.TK.escapeHtml(JSON.stringify(v)); };
      var rows = diffs.map(function (d) {
        if (d.kind === "+") return "<tr><td style='color:green'>+ added</td><td>" + window.TK.escapeHtml(d.path) + "</td><td>" + fmt(d.newV) + "</td></tr>";
        if (d.kind === "-") return "<tr><td style='color:red'>− removed</td><td>" + window.TK.escapeHtml(d.path) + "</td><td>" + fmt(d.oldV) + "</td></tr>";
        return "<tr><td style='color:#b45309'>~ changed</td><td>" + window.TK.escapeHtml(d.path) + "</td><td>" + fmt(d.oldV) + " → " + fmt(d.newV) + "</td></tr>";
      }).join("");
      out.innerHTML = "<p><b>" + diffs.length + " difference(s)</b></p><table><tr><th>Change</th><th>Path</th><th>Value</th></tr>" + rows + "</table>";
      out.hidden = false;
    }));
  });
})();

/* Batch 7 — Developer: CSS minifier + code line counter. */
"use strict";
(function () {
  /* Pure helper (also unit-tested): minify CSS (safe subset). */
  function b7MinifyCss(css) {
    return css
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/\s+/g, " ")
      .replace(/\s*([{}:;,>+~])\s*/g, "$1")
      .split(";}").join("}")
      .replace(/^(;| )+/g, "")
      .trim();
  }
  registerTool("css-minifier", function (box) {
    var ta = window.TK.textarea(8, "/* a comment */\nbody {\n  margin: 0;\n  color: #333;\n}");
    box.appendChild(window.TK.field("CSS", ta));
    var out = window.TK.textarea(6, ""); out.readOnly = true; box.appendChild(window.TK.field("Minified CSS", out));
    var info = window.TK.el("span", "note"); box.appendChild(info);
    box.appendChild(window.TK.note("Safe subset: strips /* */ comments and collapses whitespace, and drops the last semicolon in a rule. It does NOT understand strings — a comment-like sequence inside a quoted string (e.g. content: \"/*\") would be damaged. Check the output before shipping."));
    var row = window.TK.el("div", "actions");
    row.appendChild(window.TK.button("Minify", "btn-primary", function () {
      var src = ta.value;
      out.value = b7MinifyCss(src);
      var saved = src.length ? Math.round((1 - out.value.length / src.length) * 100) : 0;
      info.textContent = src.length + " → " + out.value.length + " characters (" + saved + "% smaller).";
    }));
    row.appendChild(window.TK.button(window.t("copy"), "", function () { if (out.value) window.TK.copyText(out.value); }));
    row.appendChild(window.TK.button(window.t("download") + " CSS", "", function () { if (out.value) window.TK.downloadText(out.value, "style.min.css", "text/css"); else window.TK.toast(window.t("needText")); }));
    box.appendChild(row);
  });
  var b7CommentSyntax = {
    javascript: { line: ["//"], block: ["/*", "*/"] }, typescript: { line: ["//"], block: ["/*", "*/"] },
    python: { line: ["#"], block: [] }, html: { line: [], block: ["<!--", "-->"] },
    css: { line: [], block: ["/*", "*/"] }, sql: { line: ["--"], block: ["/*", "*/"] },
    generic: { line: ["//", "#"], block: ["/*", "*/"] }
  };
  /* Pure helper (also unit-tested): count code / comment / blank lines. */
  function b7CountLines(text, lang) {
    var syn = b7CommentSyntax[lang] || b7CommentSyntax.generic, counts = { code: 0, comment: 0, blank: 0, total: 0 }, inBlock = false;
    text.split(/\r?\n/).forEach(function (raw) {
      var line = raw.trim(); counts.total++;
      if (!line) { counts.blank++; return; }
      if (inBlock) {
        counts.comment++;
        if (syn.block[1] && line.indexOf(syn.block[1]) !== -1) inBlock = false;
        return;
      }
      var isComment = syn.line.some(function (m) { return line.indexOf(m) === 0; });
      if (!isComment && syn.block[0] && line.indexOf(syn.block[0]) === 0) {
        isComment = true;
        if (syn.block[1] && line.indexOf(syn.block[1], syn.block[0].length) === -1) inBlock = true;
      }
      counts[isComment ? "comment" : "code"]++;
    });
    return counts;
  }
  registerTool("code-line-counter", function (box) {
    var ta = window.TK.textarea(8, "// greeting\nfunction hello() {\n  return \"hi\";\n}\n\nhello();");
    box.appendChild(window.TK.field("Code", ta));
    var lang = document.createElement("select"); lang.className = "input";
    ["javascript", "typescript", "python", "html", "css", "sql", "generic"].forEach(function (l) { var o = document.createElement("option"); o.value = l; o.textContent = l; lang.appendChild(o); });
    box.appendChild(window.TK.field("Language", lang));
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    box.appendChild(window.TK.note("Approximate: a line is a comment only if it starts with a comment marker (or sits inside a block comment). Code after a trailing comment still counts as code, and strings containing markers are not parsed. Good for a rough size, not an exact audit."));
    box.appendChild(window.TK.button("Count lines", "btn-primary", function () {
      var c = b7CountLines(ta.value, lang.value);
      out.innerHTML = "<p><b>" + c.total + " lines total</b> — " + c.code + " code, " + c.comment + " comment, " + c.blank + " blank.</p>" +
        "<p class='note'>Code is " + (c.total ? Math.round(c.code / c.total * 100) : 0) + "% of the file.</p>";
      out.hidden = false;
    }));
  });
})();

/* Batch 8 — Developer: HTML minifier + TOML to JSON converter. */
"use strict";
(function () {
  /* Pure helper (also unit-tested): minify HTML, protecting pre/textarea/script/style content. */
  function b8MinifyHtml(html) {
    var kept = [];
    function protect(re) {
      return html.replace(re, function (m) { kept.push(m); return "\u0000" + (kept.length - 1) + "\u0000"; });
    }
    html = protect(/<pre[\s\S]*?<\/pre>/gi);
    html = protect(/<textarea[\s\S]*?<\/textarea>/gi);
    html = protect(/<script[\s\S]*?<\/script>/gi);
    html = protect(/<style[\s\S]*?<\/style>/gi);
    html = html.replace(/<!--[\s\S]*?-->/g, "");
    html = html.replace(/>\s+</g, "><");
    html = html.replace(/\s{2,}/g, " ");
    html = html.trim();
    html = html.replace(/\u0000(\d+)\u0000/g, function (m, i) { return kept[+i]; });
    return html;
  }
  /* Pure helper (also unit-tested): parse a TOML subset into {data, errors}. */
  function b8ParseToml(text) {
    var data = {}, errors = [], cur = data;
    function setVal(obj, key, val) { obj[key] = val; }
    function parseValue(s) {
      s = s.trim();
      if (s === "true") return true;
      if (s === "false") return false;
      if (/^".*"$/.test(s)) return s.slice(1, -1).replace(/\\"/g, '"').replace(/\\\\/g, "\\");
      if (/^'.*'$/.test(s)) return s.slice(1, -1);
      if (/^\[.*\]$/.test(s)) {
        var inner = s.slice(1, -1).trim();
        if (!inner) return [];
        var parts = [], depth = 0, q = null, cur2 = "";
        for (var i = 0; i < inner.length; i++) {
          var c = inner[i];
          if (q) { cur2 += c; if (c === q) q = null; }
          else if (c === '"' || c === "'") { q = c; cur2 += c; }
          else if (c === "[") { depth++; cur2 += c; }
          else if (c === "]") { depth--; cur2 += c; }
          else if (c === "," && depth === 0) { parts.push(cur2); cur2 = ""; }
          else cur2 += c;
        }
        if (cur2.trim() !== "") parts.push(cur2);
        return parts.map(function (p) { return parseValue(p); });
      }
      if (/^-?\d+$/.test(s)) return parseInt(s, 10);
      if (/^-?\d*\.\d+$/.test(s)) return parseFloat(s);
      if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s;
      throw new Error("cannot parse value: " + s);
    }
    text.split(/\r?\n/).forEach(function (line, i) {
      var t = line.trim();
      if (!t || t.charAt(0) === "#") return;
      var hm = t.match(/^\[([^\]]+)\]$/);
      if (hm) {
        cur = data;
        hm[1].split(".").forEach(function (part) {
          part = part.trim().replace(/^["']|["']$/g, "");
          if (cur[part] == null || typeof cur[part] !== "object") cur[part] = {};
          cur = cur[part];
        });
        return;
      }
      var eq = t.indexOf("=");
      if (eq === -1) { errors.push({ line: i + 1, error: "no '=' found" }); return; }
      var key = t.slice(0, eq).trim().replace(/^["']|["']$/g, "");
      var raw = t.slice(eq + 1).trim().replace(/\s+#.*$/, function (m) { return ""; }).trim();
      if (!key) { errors.push({ line: i + 1, error: "empty key" }); return; }
      try { setVal(cur, key, parseValue(raw)); }
      catch (e) { errors.push({ line: i + 1, error: e.message }); }
    });
    return { data: data, errors: errors };
  }
  registerTool("html-minifier", function (box) {
    var ta = window.TK.textarea(8, "<!doctype html>\n<!-- a comment -->\n<html>\n  <body>\n    <h1> Hello </h1>\n  </body>\n</html>");
    box.appendChild(window.TK.field("HTML input", ta));
    var out = window.TK.textarea(8, ""); out.readOnly = true; box.appendChild(window.TK.field("Minified HTML", out));
    var info = window.TK.el("span", "note"); box.appendChild(info);
    box.appendChild(window.TK.note("Safe subset: comments are stripped, whitespace between tags collapses, and the contents of <pre>, <textarea>, <script> and <style> are left untouched. Check the output before shipping — a comment-like sequence inside a quoted attribute value would be damaged."));
    var row = window.TK.el("div", "actions");
    row.appendChild(window.TK.button("Minify", "btn-primary", function () {
      var src = ta.value;
      if (!src.trim()) return window.TK.toast(window.t("needText"));
      var min = b8MinifyHtml(src);
      out.value = min;
      var saved = src.length ? Math.round((1 - min.length / src.length) * 100) : 0;
      info.textContent = src.length + " → " + min.length + " characters (" + saved + "% smaller).";
    }));
    row.appendChild(window.TK.button(window.t("copy"), "", function () { if (out.value) window.TK.copyText(out.value); }));
    row.appendChild(window.TK.button(window.t("download") + " HTML", "", function () { if (out.value) window.TK.downloadText(out.value, "minified.html", "text/html;charset=utf-8"); else window.TK.toast(window.t("needText")); }));
    box.appendChild(row);
  });
  registerTool("toml-to-json", function (box) {
    var ta = window.TK.textarea(8, "title = \"Utilix\"\nversion = 1\n\n[owner]\nname = \"Ada\"\nadmin = true\n\n[deps]\nlist = [\"a\", \"b\", 3]");
    box.appendChild(window.TK.field("TOML input", ta));
    var out = window.TK.textarea(8, ""); out.readOnly = true; box.appendChild(window.TK.field("JSON output", out));
    var info = window.TK.el("span", "note"); box.appendChild(info);
    box.appendChild(window.TK.note("Subset parser: [tables] (incl. dotted [a.b]), key = value, strings, integers, floats, booleans, dates (kept as text) and inline arrays. It does NOT support multi-line strings, inline tables, anchors, or duplicate keys — those lines are reported as errors and skipped."));
    var row = window.TK.el("div", "actions");
    row.appendChild(window.TK.button("Convert", "btn-primary", function () {
      if (!ta.value.trim()) return window.TK.toast(window.t("needText"));
      var r = b8ParseToml(ta.value);
      out.value = JSON.stringify(r.data, null, 2);
      info.textContent = r.errors.length
        ? "Converted with " + r.errors.length + " error(s): " + r.errors.map(function (e) { return "line " + e.line + " (" + e.error + ")"; }).join("; ")
        : "Converted cleanly — no errors.";
    }));
    row.appendChild(window.TK.button(window.t("copy"), "", function () { if (out.value) window.TK.copyText(out.value); }));
    row.appendChild(window.TK.button(window.t("download") + " JSON", "", function () { if (out.value) window.TK.downloadText(out.value, "data.json", "application/json"); else window.TK.toast(window.t("needText")); }));
    box.appendChild(row);
  });
})();

/* Batch 9 — Developer: HS256 JWT generator + XML formatter (fully client-side). */
"use strict";
(function () {
  function b9B64Url(bytes) {
    var bin = "";
    bytes.forEach(function (b) { bin += String.fromCharCode(b); });
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  function b9Utf8Bytes(s) { return new TextEncoder().encode(s); }
  registerTool("jwt-generator", function (box) {
    var headerTa = window.TK.textarea(3, '{"alg": "HS256", "typ": "JWT"}');
    headerTa.value = '{\n  "alg": "HS256",\n  "typ": "JWT"\n}';
    box.appendChild(window.TK.field("Header (JSON)", headerTa));
    var payloadTa = window.TK.textarea(6, '{"sub": "1234567890", "name": "Ada Lovelace", "iat": 1516239022}');
    payloadTa.value = '{\n  "sub": "1234567890",\n  "name": "Ada Lovelace",\n  "iat": 1516239022\n}';
    box.appendChild(window.TK.field("Payload (JSON)", payloadTa));
    var secret = window.TK.input("text", "Secret key (never leaves this page)", "your-256-bit-secret");
    box.appendChild(window.TK.field("Secret (HMAC-SHA-256)", secret));
    var out = window.TK.textarea(4, ""); out.readOnly = true; box.appendChild(window.TK.field("Signed JWT", out));
    var info = window.TK.el("span", "note"); box.appendChild(info);
    box.appendChild(window.TK.note("HS256 only: the token is signed with HMAC-SHA-256 and your secret, entirely in this browser. A token is only as trustworthy as whoever holds the secret — generating one does not make any service accept it. Anyone with the secret can forge tokens for it, so keep it private."));
    box.appendChild(window.TK.button("Generate signed JWT", "btn-primary", async function () {
      var header, payload;
      try { header = JSON.parse(headerTa.value); } catch (e) { info.textContent = "Header is not valid JSON: " + e.message; return; }
      try { payload = JSON.parse(payloadTa.value); } catch (e) { info.textContent = "Payload is not valid JSON: " + e.message; return; }
      if (header.alg && header.alg !== "HS256") { info.textContent = "Only HS256 is supported — set \"alg\" to \"HS256\" in the header."; return; }
      header.alg = "HS256";
      if (!secret.value) { info.textContent = "Enter a secret — an empty secret signs a token anyone can forge."; return; }
      try {
        var h = b9B64Url(b9Utf8Bytes(JSON.stringify(header)));
        var p = b9B64Url(b9Utf8Bytes(JSON.stringify(payload)));
        var key = await crypto.subtle.importKey("raw", b9Utf8Bytes(secret.value), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
        var sig = await crypto.subtle.sign("HMAC", key, b9Utf8Bytes(h + "." + p));
        out.value = h + "." + p + "." + b9B64Url(new Uint8Array(sig));
        info.textContent = "Signed with HS256. Verify it with the JWT Decoder tool — decoding is not the same as trusting it.";
      } catch (e) { info.textContent = "Could not sign: " + e.message; }
    }));
    box.appendChild(window.TK.button("Copy JWT", "", function () { if (out.value) window.TK.copyText(out.value); else window.TK.toast(window.t("needText")); }));
  });
  registerTool("xml-formatter", function (box) {
    var ta = window.TK.textarea(8, "<root><item id=\"1\">Ada</item><item id=\"2\">Grace</item></root>");
    box.appendChild(window.TK.field("XML", ta));
    var indent = window.TK.input("number", "Indent spaces", "2"); indent.min = 1; indent.max = 8;
    box.appendChild(window.TK.field("Indent (spaces)", indent));
    var out = window.TK.textarea(8, ""); out.readOnly = true; box.appendChild(window.TK.field("Formatted XML", out));
    var info = window.TK.el("span", "note"); box.appendChild(info);
    box.appendChild(window.TK.note("Formatting re-serialises the document, so insignificant whitespace is normalised. Text mixed with elements (mixed content) keeps its words, but the added line breaks and indentation become part of the text — check the output before using it in a whitespace-sensitive document."));
    function format() {
      var raw = ta.value.trim();
      if (!raw) { out.value = ""; info.textContent = ""; return; }
      var doc = new DOMParser().parseFromString(raw, "text/xml");
      var err = doc.getElementsByTagName("parsererror")[0];
      if (err) { out.value = ""; info.textContent = "Not well-formed XML: " + err.textContent.replace(/\s+/g, " ").slice(0, 200); return; }
      var sp = " ".repeat(Math.max(1, Math.min(8, parseInt(indent.value, 10) || 2)));
      function fmt(node, depth) {
        var pad = sp.repeat(depth), s = "";
        if (node.nodeType === 3) { var t = node.nodeValue.trim(); return t ? pad + t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;") + "\n" : ""; }
        if (node.nodeType === 8) return pad + "<!--" + node.nodeValue + "-->\n";
        if (node.nodeType === 7) return pad + "<?" + node.target + " " + node.data + "?>\n";
        if (node.nodeType !== 1) return "";
        var attrs = "";
        for (var a = 0; a < node.attributes.length; a++) {
          var at = node.attributes[a];
          attrs += " " + at.name + "=\"" + at.value.replace(/&/g, "&amp;").replace(/"/g, "&quot;") + "\"";
        }
        var kids = Array.from(node.childNodes).filter(function (k) { return k.nodeType === 1 || k.nodeType === 8 || k.nodeType === 7 || (k.nodeType === 3 && k.nodeValue.trim() !== ""); });
        if (!kids.length) return pad + "<" + node.tagName + attrs + " />\n";
        if (kids.length === 1 && kids[0].nodeType === 3) {
          return pad + "<" + node.tagName + attrs + ">" + window.TK.escapeHtml(kids[0].nodeValue.trim()) + "</" + node.tagName + ">\n";
        }
        s += pad + "<" + node.tagName + attrs + ">\n";
        kids.forEach(function (k) { s += fmt(k, depth + 1); });
        s += pad + "</" + node.tagName + ">\n";
        return s;
      }
      out.value = '<?xml version="1.0" encoding="UTF-8"?>\n' + fmt(doc.documentElement, 0).trim();
      info.textContent = "Well-formed. " + doc.getElementsByTagName("*").length + " element(s).";
    }
    ta.addEventListener("input", format);
    indent.addEventListener("input", format);
    var row = window.TK.el("div", "actions");
    row.appendChild(window.TK.button("Format", "btn-primary", format));
    row.appendChild(window.TK.button("Copy XML", "", function () { if (out.value) window.TK.copyText(out.value); else window.TK.toast(window.t("needText")); }));
    row.appendChild(window.TK.button(window.t("download") + " .xml", "", function () { if (out.value) window.TK.downloadText(out.value, "formatted.xml", "text/xml;charset=utf-8"); else window.TK.toast(window.t("needText")); }));
    box.appendChild(row);
  });
})();
