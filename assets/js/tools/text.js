/* Text tools. */
"use strict";
(function () {
  registerTool("word-counter", function (box) {
    var inp = window.TK.textarea(8, "Paste or type text here…"); box.appendChild(window.TK.field("Text", inp));
    var res = window.TK.resultBox(); res.hidden = false; box.appendChild(res);
    function update() {
      var v = inp.value, words = v.trim() ? v.trim().split(/\s+/).length : 0;
      var sentences = v.trim() ? (v.match(/[.!?]+/g) || []).length : 0;
      var paras = v.trim() ? v.split(/\n\s*\n/).length : 0;
      res.innerHTML = "<table><tr><th>Words</th><td>" + words + "</td></tr><tr><th>Characters</th><td>" + v.length + "</td></tr><tr><th>Characters (no spaces)</th><td>" + v.replace(/\s/g, "").length + "</td></tr><tr><th>Sentences</th><td>" + sentences + "</td></tr><tr><th>Paragraphs</th><td>" + paras + "</td></tr><tr><th>Reading time</th><td>≈ " + Math.max(1, Math.ceil(words / 200)) + " min</td></tr></table>";
    }
    inp.addEventListener("input", update); update();
  });
  function toTitle(s) { return s.toLowerCase().replace(/\b\w/g, function (c) { return c.toUpperCase(); }); }
  registerTool("case-converter", function (box) {
    var inp = window.TK.textarea(5, "hello world from Utilix"); box.appendChild(window.TK.field("Text", inp));
    var out = window.TK.textarea(5, ""); out.readOnly = true; box.appendChild(window.TK.field("Result", out));
    var cases = { "UPPER CASE": function (s) { return s.toUpperCase(); }, "lower case": function (s) { return s.toLowerCase(); }, "Title Case": toTitle,
      "Sentence case": function (s) { return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase(); },
      "camelCase": function (s) { return toTitle(s).replace(/\s+/g, "").replace(/^\w/, function (c) { return c.toLowerCase(); }); },
      "snake_case": function (s) { return s.trim().toLowerCase().replace(/[\s-]+/g, "_").replace(/[^\w_]/g, ""); },
      "kebab-case": function (s) { return s.trim().toLowerCase().replace(/[\s_]+/g, "-").replace(/[^a-z0-9-]/g, ""); } };
    var row = window.TK.el("div", "actions");
    Object.keys(cases).forEach(function (k) { row.appendChild(window.TK.button(k, "", function () { out.value = cases[k](inp.value); })); });
    row.appendChild(window.TK.button(window.t("copy"), "btn-primary", function () { window.TK.copyText(out.value); }));
    box.appendChild(row);
  });
})();

/* Batch 2 — Text: diff/compare + sort lines. */
"use strict";
(function () {
  registerTool("text-diff", function (box) {
    var a = window.TK.textarea(7, "Line one\nLine two\nLine three");
    var b = window.TK.textarea(7, "Line one\nLine TWO changed\nLine three\nLine four added");
    var g = window.TK.el("div", "row2");
    g.appendChild(window.TK.field("Original text", a)); g.appendChild(window.TK.field("Changed text", b)); box.appendChild(g);
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    function run() {
      var A = a.value.split("\n"), B = b.value.split("\n");
      var n = A.length, m = B.length, dp = [];
      for (var i = 0; i <= n; i++) { dp[i] = []; for (var j = 0; j <= m; j++) dp[i][j] = 0; }
      for (i = n - 1; i >= 0; i--) for (var j = m - 1; j >= 0; j--) dp[i][j] = A[i] === B[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
      var rows = [], add = 0, del = 0, same = 0; i = 0; j = 0;
      while (i < n && j < m) {
        if (A[i] === B[j]) { rows.push(["", A[i]]); same++; i++; j++; }
        else if (dp[i + 1][j] >= dp[i][j + 1]) { rows.push(["−", A[i]]); del++; i++; }
        else { rows.push(["+", B[j]]); add++; j++; }
      }
      while (i < n) { rows.push(["−", A[i]]); del++; i++; }
      while (j < m) { rows.push(["+", B[j]]); add++; j++; }
      var html = "<p>" + same + " unchanged · " + add + " added · " + del + " removed</p><table>";
      rows.forEach(function (r) {
        var cls = r[0] === "+" ? " style='background:#dcfce7'" : r[0] === "−" ? " style='background:#fee2e2'" : "";
        html += "<tr" + cls + "><td style='width:24px;text-align:center'>" + r[0] + "</td><td>" + window.TK.escapeHtml(r[1]) + "</td></tr>";
      });
      out.innerHTML = html + "</table>"; out.hidden = false;
    }
    box.appendChild(window.TK.button("Compare", "btn-primary", run));
    run();
  });
  registerTool("sort-lines", function (box) {
    var inp = window.TK.textarea(8, "banana\napple\nBanana\norange\napple\n\nkiwi");
    box.appendChild(window.TK.field("Lines (one per line)", inp));
    var dir = document.createElement("select"); dir.className = "input";
    [["asc", "Sort A → Z"], ["desc", "Sort Z → A"]].forEach(function (p) { var o = document.createElement("option"); o.value = p[0]; o.textContent = p[1]; dir.appendChild(o); });
    var dedup = window.TK.input("checkbox"); dedup.checked = true;
    var ignoreCase = window.TK.input("checkbox"); ignoreCase.checked = true;
    var dropEmpty = window.TK.input("checkbox"); dropEmpty.checked = true;
    var g = window.TK.el("div", "row2");
    g.appendChild(window.TK.field("Order", dir)); box.appendChild(g);
    var g2 = window.TK.el("div", "row3");
    g2.appendChild(window.TK.field("Remove duplicates", dedup)); g2.appendChild(window.TK.field("Ignore case when sorting", ignoreCase)); g2.appendChild(window.TK.field("Drop empty lines", dropEmpty)); box.appendChild(g2);
    var out = window.TK.textarea(8, ""); out.readOnly = true; box.appendChild(window.TK.field("Result", out));
    var row = window.TK.el("div", "actions");
    row.appendChild(window.TK.button("Sort", "btn-primary", function () {
      var lines = inp.value.split("\n");
      if (dropEmpty.checked) lines = lines.filter(function (l) { return l.trim() !== ""; });
      lines = lines.map(function (l) { return l.trim(); });
      if (dedup.checked) lines = lines.filter(function (l, i) { return lines.indexOf(l) === i; });
      lines.sort(function (x, y) {
        var cmp = ignoreCase.checked ? x.toLowerCase().localeCompare(y.toLowerCase()) : x.localeCompare(y);
        return dir.value === "desc" ? -cmp : cmp;
      });
      out.value = lines.join("\n");
    }));
    row.appendChild(window.TK.button(window.t("copy"), "", function () { window.TK.copyText(out.value); }));
    row.appendChild(window.TK.button(window.t("download") + " .txt", "", function () { if (out.value) window.TK.downloadText(out.value, "sorted-lines.txt"); }));
    box.appendChild(row);
  });
})();

/* Batch 3 — Text: lorem ipsum generator + slug generator. */
"use strict";
(function () {
  var LOREM_WORDS = ("lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua enim minim veniam quis nostrud exercitation ullamco laboris nisi aliquip ex ea commodo consequat duis aute irure in reprehenderit voluptate velit esse cillum fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt culpa qui officia deserunt mollit anim id est laborum perspiciatis unde omnis iste natus error voluptatem accusantium doloremque laudantium totam rem aperiam eaque ab illo inventore veritatis quasi architecto beatae vitae dicta sunt explicabo nemo enim ipsam voluptatem quia voluptas aspernatur odit aut fugit consequuntur magni dolores eos ratione sequi nesciunt neque porro quisquam numquam eius modi tempora incidunt magnam quaerat").split(" ");
  function loremSentence() {
    var n = 6 + Math.floor(Math.random() * 10), w = [];
    for (var i = 0; i < n; i++) w.push(LOREM_WORDS[Math.floor(Math.random() * LOREM_WORDS.length)]);
    var s = w.join(" ");
    return s.charAt(0).toUpperCase() + s.slice(1) + ".";
  }
  registerTool("lorem-generator", function (box) {
    var kind = document.createElement("select"); kind.className = "input";
    [["paragraphs", "Paragraphs"], ["sentences", "Sentences"], ["words", "Words"]].forEach(function (p) { var o = document.createElement("option"); o.value = p[0]; o.textContent = p[1]; kind.appendChild(o); });
    var count = window.TK.input("number", "How many", "3"); count.min = 1; count.max = 50;
    var startClassic = window.TK.input("checkbox"); startClassic.checked = true;
    var g = window.TK.el("div", "row3");
    g.appendChild(window.TK.field("Generate", kind)); g.appendChild(window.TK.field("Count", count)); g.appendChild(window.TK.field("Start with “Lorem ipsum…”", startClassic)); box.appendChild(g);
    var out = window.TK.textarea(10, ""); out.readOnly = true; box.appendChild(window.TK.field("Result", out));
    var row = window.TK.el("div", "actions");
    row.appendChild(window.TK.button(window.t("generate"), "btn-primary", function () {
      var n = Math.max(1, Math.min(50, parseInt(count.value, 10) || 3)), parts = [];
      if (kind.value === "words") {
        var ws = [];
        for (var i = 0; i < n; i++) ws.push(LOREM_WORDS[Math.floor(Math.random() * LOREM_WORDS.length)]);
        if (startClassic.checked) ws = ["Lorem", "ipsum", "dolor", "sit", "amet"].concat(ws).slice(0, n);
        out.value = ws.join(" ");
      } else if (kind.value === "sentences") {
        for (var j = 0; j < n; j++) parts.push(loremSentence());
        if (startClassic.checked) parts[0] = "Lorem ipsum dolor sit amet, consectetur adipiscing elit.";
        out.value = parts.join(" ");
      } else {
        for (var k = 0; k < n; k++) { var sents = []; var sc = 3 + Math.floor(Math.random() * 3); for (var m = 0; m < sc; m++) sents.push(loremSentence()); parts.push(sents.join(" ")); }
        if (startClassic.checked) parts[0] = "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. " + parts[0];
        out.value = parts.join("\n\n");
      }
    }));
    row.appendChild(window.TK.button(window.t("copy"), "", function () { window.TK.copyText(out.value); }));
    box.appendChild(row);
  });
  var AR_MAP = { "ا": "a", "أ": "a", "إ": "i", "آ": "a", "ب": "b", "ت": "t", "ث": "th", "ج": "j", "ح": "h", "خ": "kh", "د": "d", "ذ": "dh", "ر": "r", "ز": "z", "س": "s", "ش": "sh", "ص": "s", "ض": "d", "ط": "t", "ظ": "z", "ع": "a", "غ": "gh", "ف": "f", "ق": "q", "ك": "k", "ل": "l", "م": "m", "ن": "n", "ه": "h", "و": "w", "ي": "y", "ى": "a", "ة": "a", "ؤ": "w", "ئ": "y", "ء": "", "٠": "0", "١": "1", "٢": "2", "٣": "3", "٤": "4", "٥": "5", "٦": "6", "٧": "7", "٨": "8", "٩": "9" };
  registerTool("slug-generator", function (box) {
    var inp = window.TK.input("text", "e.g. My First Blog Post — أو عنوان عربي", "My First Blog Post");
    box.appendChild(window.TK.field("Title", inp));
    var sep = document.createElement("select"); sep.className = "input";
    [["-", "dash (-)"], ["_", "underscore (_)"]].forEach(function (p) { var o = document.createElement("option"); o.value = p[0]; o.textContent = p[1]; sep.appendChild(o); });
    var maxLen = window.TK.input("number", "Max length (0 = no limit)", "60"); maxLen.min = 0;
    var lower = window.TK.input("checkbox"); lower.checked = true;
    var g = window.TK.el("div", "row3");
    g.appendChild(window.TK.field("Separator", sep)); g.appendChild(window.TK.field("Max length", maxLen)); g.appendChild(window.TK.field("Lowercase", lower)); box.appendChild(g);
    var out = window.TK.el("pre", ""); var res = window.TK.resultBox(); res.appendChild(out); box.appendChild(res);
    function run() {
      var s = inp.value;
      s = s.replace(/[\u064B-\u0652\u0640]/g, "");
      s = s.split("").map(function (c) { return AR_MAP[c] != null ? AR_MAP[c] : c; }).join("");
      s = s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      if (lower.checked) s = s.toLowerCase();
      var sp = sep.value;
      s = s.replace(/[^a-zA-Z0-9]+/g, sp).replace(new RegExp("^" + sp + "+|" + sp + "+$", "g"), "");
      var ml = parseInt(maxLen.value, 10) || 0;
      if (ml > 0 && s.length > ml) { s = s.slice(0, ml).replace(new RegExp(sp + "[^" + sp + "]*$"), ""); }
      out.textContent = s || "(nothing left — the title had no letters or digits this tool can keep)";
      res.hidden = false;
    }
    var row = window.TK.el("div", "actions");
    row.appendChild(window.TK.button(window.t("generate"), "btn-primary", run));
    row.appendChild(window.TK.button(window.t("copy"), "", function () { window.TK.copyText(out.textContent); }));
    box.appendChild(row);
    box.appendChild(window.TK.note("Arabic letters are transliterated approximately (ش → sh, خ → kh, ع → a, غ → gh). It is a readable approximation, not a scholarly transliteration — check the result before publishing."));
    inp.addEventListener("input", run); run();
  });
})();

/* Batch 4 — Text: word frequency counter + Flesch reading-level estimator (approximation). */
"use strict";
(function () {
  var STOPWORDS = ("a an the and or but if then else when at by for with about against between into through during before after above below to from up down in out on off over under again further once here there all any both each few more most other some such no nor not only own same so than too very can will just should now is are was were be been being have has had do does did of as at it its this that these those he she they them his her their our your you i me my we us him who whom which what".split(" "));
  function countSyllables(word) {
    word = word.toLowerCase().replace(/[^a-z]/g, "");
    if (!word) return 0;
    if (word.length <= 3) return 1;
    word = word.replace(/e$/, "");
    var groups = word.match(/[aeiouy]+/g);
    var n = groups ? groups.length : 1;
    if (word.slice(-2) === "le" && word.length > 2 && !/[aeiouy]/.test(word[word.length - 3])) n++;
    return Math.max(1, n);
  }
  registerTool("word-frequency", function (box) {
    var inp = window.TK.textarea(7, "Paste your text here. The tool counts how often each word appears, so you can spot repetition — or check keyword density for SEO.");
    box.appendChild(window.TK.field("Text", inp));
    var topN = window.TK.input("number", "Show top N words", "20"); topN.min = 5; topN.max = 100;
    var ignoreCase = window.TK.input("checkbox"); ignoreCase.checked = true;
    var dropStop = window.TK.input("checkbox"); dropStop.checked = false;
    var minLen = window.TK.input("number", "Minimum word length", "1"); minLen.min = 1; minLen.max = 10;
    var g = window.TK.el("div", "row2");
    g.appendChild(window.TK.field("Show top", topN)); g.appendChild(window.TK.field("Minimum word length", minLen)); box.appendChild(g);
    g = window.TK.el("div", "row2");
    g.appendChild(window.TK.field("Ignore case (The = the)", ignoreCase)); g.appendChild(window.TK.field("Drop common stopwords (the, and, of…)", dropStop)); box.appendChild(g);
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    box.appendChild(window.TK.note("Words are split on spaces and punctuation; numbers count as words. Stopwords are a small built-in English list (about 120 words) — Arabic text is counted as-is, without a stopword list."));
    function run() {
      var text = inp.value || "";
      var words = text.replace(/[^\p{L}\p{N}'-]+/gu, " ").split(/\s+/).filter(Boolean);
      if (ignoreCase.checked) words = words.map(function (w) { return w.toLowerCase(); });
      words = words.filter(function (w) { return w.length >= (parseInt(minLen.value, 10) || 1); });
      if (dropStop.checked) words = words.filter(function (w) { return STOPWORDS.indexOf(w) === -1; });
      var counts = {};
      words.forEach(function (w) { counts[w] = (counts[w] || 0) + 1; });
      var ranked = Object.keys(counts).map(function (w) { return [w, counts[w]]; }).sort(function (a, b) { return b[1] - a[1]; });
      var n = Math.max(5, Math.min(100, parseInt(topN.value, 10) || 20));
      var top = ranked.slice(0, n), max = top.length ? top[0][1] : 1;
      out.innerHTML = "<p><b>" + words.length + " word(s)</b> · " + ranked.length + " unique · top " + top.length + " shown</p>" +
        (top.length ? "<table><tr><th>#</th><th>Word</th><th>Count</th><th>Share</th><th></th></tr>" + top.map(function (r, i) {
          var pct = (r[1] / words.length * 100);
          return "<tr><td>" + (i + 1) + "</td><td><b>" + window.TK.escapeHtml(r[0]) + "</b></td><td>" + r[1] + "</td><td>" + pct.toFixed(1) + "%</td><td style='min-width:120px'><div class='meter'><i style='width:" + Math.round(r[1] / max * 100) + "%'></i></div></td></tr>";
        }).join("") + "</table>" : "<p class='note'>No words found — paste some text first.</p>");
      out.hidden = false;
    }
    box.appendChild(window.TK.button("Count frequencies", "btn-primary", run));
    inp.addEventListener("input", run); run();
  });
  registerTool("reading-level", function (box) {
    var inp = window.TK.textarea(8, "The cat sat on the mat. It was a warm day, and the cat was happy. The dog ran across the field, barking at the birds in the trees.");
    box.appendChild(window.TK.field("Text (English)", inp));
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    box.appendChild(window.TK.note("Honest label — this is an APPROXIMATION. Flesch Reading Ease and the Flesch–Kincaid grade use counts of words, sentences and syllables (syllables are guessed by counting vowel groups, which is wrong for some words). It only makes sense for English prose; headings, lists, code and other languages will give misleading scores."));
    function run() {
      var text = inp.value || "";
      var sentences = text.split(/[.!?]+/).map(function (s) { return s.trim(); }).filter(Boolean);
      var words = text.replace(/[^\p{L}\p{N}'-]+/gu, " ").split(/\s+/).filter(Boolean);
      if (!words.length) { out.innerHTML = "<p class='note'>Paste some text first.</p>"; out.hidden = false; return; }
      var syllables = words.reduce(function (a, w) { return a + countSyllables(w); }, 0);
      var wps = words.length / Math.max(1, sentences.length), spw = syllables / words.length;
      var ease = 206.835 - 1.015 * wps - 84.6 * spw;
      var grade = 0.39 * wps + 11.8 * spw - 15.59;
      var level = ease >= 90 ? "Very easy — a 5th grader reads this comfortably" :
        ease >= 80 ? "Easy — conversational, plain English" :
        ease >= 70 ? "Fairly easy — readable by most adults" :
        ease >= 60 ? "Standard — plain English, average adult" :
        ease >= 50 ? "Fairly difficult — high-school level" :
        ease >= 30 ? "Difficult — university level" :
        "Very difficult — academic / specialist text";
      var mins = Math.max(1, Math.round(words.length / 200));
      out.innerHTML = "<table>" +
        "<tr><th>Words</th><td>" + words.length + "</td></tr>" +
        "<tr><th>Sentences</th><td>" + sentences.length + "</td></tr>" +
        "<tr><th>Syllables (estimated)</th><td>" + syllables + "</td></tr>" +
        "<tr><th>Words per sentence</th><td>" + wps.toFixed(1) + "</td></tr>" +
        "<tr><th>Syllables per word</th><td>" + spw.toFixed(2) + "</td></tr>" +
        "<tr><th>Flesch Reading Ease</th><td><b>" + ease.toFixed(1) + " / 100</b> — " + level + "</td></tr>" +
        "<tr><th>Flesch–Kincaid grade level</th><td><b>" + Math.max(0, grade).toFixed(1) + "</b> (US school grade)</td></tr>" +
        "<tr><th>Reading time (≈200 wpm)</th><td>about " + mins + " minute(s)</td></tr></table>" +
        "<div class='meter' style='margin-top:10px'><i style='width:" + Math.max(0, Math.min(100, ease)) + "%'></i></div>" +
        "<p class='note'>0 = hardest, 100 = easiest. Most web writing aims for 60–70.</p>";
      out.hidden = false;
    }
    box.appendChild(window.TK.button("Analyse readability", "btn-primary", run));
    inp.addEventListener("input", run); run();
  });
})();

/* Batch 5 — Text: reverser / ROT13 + Unicode inspector. */
"use strict";
(function () {
  registerTool("text-reverse-rot13", function (box) {
    var inp = window.TK.textarea(6, "Type or paste text here…");
    box.appendChild(window.TK.field("Input", inp));
    var mode = document.createElement("select"); mode.className = "input";
    [["chars", "Reverse characters (whole text backwards)"], ["words", "Reverse word order"], ["lines", "Reverse line order"]].forEach(function (p) { var o = document.createElement("option"); o.value = p[0]; o.textContent = p[1]; mode.appendChild(o); });
    box.appendChild(window.TK.field("Reverse mode", mode));
    var out = window.TK.textarea(6, "Result"); out.readOnly = true;
    box.appendChild(window.TK.field("Output", out));
    var row = window.TK.el("div", "actions");
    row.appendChild(window.TK.button("Reverse", "btn-primary", function () {
      var t = inp.value;
      if (mode.value === "words") out.value = t.split(/(\s+)/).reverse().join("");
      else if (mode.value === "lines") out.value = t.split("\n").reverse().join("\n");
      else out.value = Array.from(t).reverse().join("");
    }));
    row.appendChild(window.TK.button("ROT13", "", function () {
      out.value = inp.value.replace(/[A-Za-z]/g, function (c) {
        var base = c <= "Z" ? 65 : 97;
        return String.fromCharCode(((c.charCodeAt(0) - base + 13) % 26) + base);
      });
    }));
    row.appendChild(window.TK.button(window.t("copy"), "", function () { if (out.value) window.TK.copyText(out.value); }));
    box.appendChild(row);
    box.appendChild(window.TK.note("ROT13 is its own inverse: applying it twice returns the original text. It is a toy cipher, not encryption — anyone can decode it instantly."));
  });
  function charName(cp) {
    if (cp >= 0x41 && cp <= 0x5A) return "Latin capital letter";
    if (cp >= 0x61 && cp <= 0x7A) return "Latin small letter";
    if (cp >= 0x30 && cp <= 0x39) return "Decimal digit";
    if (cp >= 0x600 && cp <= 0x6FF) return "Arabic letter / mark";
    if (cp >= 0x900 && cp <= 0x97F) return "Devanagari";
    if (cp >= 0x4E00 && cp <= 0x9FFF) return "CJK ideograph";
    if (cp >= 0x3040 && cp <= 0x30FF) return "Japanese hiragana / katakana";
    if (cp >= 0xAC00 && cp <= 0xD7A3) return "Hangul syllable";
    if (cp >= 0x1F300 && cp <= 0x1FAFF) return "Emoji / pictograph (approx.)";
    if (cp >= 0x2000 && cp <= 0x206F) return "General punctuation";
    if (cp >= 0x20 && cp <= 0x2F) return "ASCII punctuation";
    if (cp === 0x20) return "Space";
    if (cp === 0x0A) return "Line feed";
    if (cp === 0x09) return "Tab";
    if (cp >= 0x1F600 && cp <= 0x1F64F) return "Emoticon";
    if (cp >= 0x2600 && cp <= 0x27BF) return "Dingbat / symbol";
    if (cp >= 0x2000 && cp <= 0x2BFF) return "Symbol / punctuation";
    return "Unicode character (no short name in this tool)";
  }
  registerTool("unicode-inspector", function (box) {
    var inp = window.TK.input("text", "Type a character or a short text, e.g. Aéش😀", "Aéش😀");
    box.appendChild(window.TK.field("Text to inspect (first 200 characters)", inp));
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    function inspect() {
      var text = Array.from(inp.value || "").slice(0, 200);
      if (!text.length) { out.hidden = true; return; }
      var enc = new TextEncoder();
      var rows = text.map(function (ch) {
        var cp = ch.codePointAt(0);
        var bytes = Array.from(enc.encode(ch)).map(function (b) { return b.toString(16).toUpperCase().padStart(2, "0"); }).join(" ");
        return "<tr><td>" + window.TK.escapeHtml(ch) + "</td><td>U+" + cp.toString(16).toUpperCase().padStart(4, "0") + "</td><td>" + cp + "</td><td>" + bytes + "</td><td>" + window.TK.escapeHtml(charName(cp)) + "</td></tr>";
      }).join("");
      out.innerHTML = "<table><tr><th>Char</th><th>Code point</th><th>Decimal</th><th>UTF-8 bytes</th><th>Name (approx.)</th></tr>" + rows + "</table>" +
        (Array.from(inp.value || "").length > 200 ? "<p class='note'>Showing the first 200 characters only.</p>" : "");
      out.hidden = false;
    }
    inp.addEventListener("input", inspect);
    box.appendChild(window.TK.button("Inspect", "btn-primary", inspect));
    box.appendChild(window.TK.note("Names are short descriptions from the character's Unicode block — not the official Unicode name. Emoji are shown as one character even though some are built from several code points joined together."));
    inspect();
  });
})();

/* Batch 6 — Text: syllable counter (approximation) + palindrome checker. */
"use strict";
(function () {
  function b6CountSyllables(word) {
    var w = word.toLowerCase().replace(/[^a-z]/g, "");
    if (!w) return 0;
    if (w.length <= 3) return 1;
    w = w.replace(/e$/, "");
    var groups = w.match(/[aeiouy]+/g);
    var n = groups ? groups.length : 0;
    if (w.slice(-2) === "le" && w.length > 2 && !/[aeiouy]/.test(w[w.length - 3])) n++;
    return Math.max(1, n);
  }
  registerTool("syllable-counter", function (box) {
    var inp = window.TK.textarea(6, "The beautiful butterfly flew over the garden.");
    box.appendChild(window.TK.field("Text (English)", inp));
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    box.appendChild(window.TK.note("Honest label — this is an APPROXIMATION: syllables are guessed by counting vowel groups in each word, with a couple of English rules (silent final 'e', '-le' endings). It is wrong for some words (e.g. 'rhythm', 'fire', names, abbreviations) and only makes sense for English."));
    function run() {
      var words = (inp.value || "").replace(/[^\p{L}\p{N}'-]+/gu, " ").split(/\s+/).filter(Boolean);
      if (!words.length) { out.innerHTML = "<p class='note'>Enter some text first.</p>"; out.hidden = false; return; }
      var rows = words.map(function (w) { return { w: w, n: b6CountSyllables(w) }; });
      var total = rows.reduce(function (a, r) { return a + r.n; }, 0);
      var top = rows.slice().sort(function (a, b) { return b.n - a.n; }).slice(0, 5);
      out.innerHTML = "<table>" +
        "<tr><th>Words</th><td>" + words.length + "</td></tr>" +
        "<tr><th>Total syllables (estimated)</th><td><b>" + total + "</b></td></tr>" +
        "<tr><th>Average syllables per word</th><td>" + (total / words.length).toFixed(2) + "</td></tr>" +
        "<tr><th>Most syllables</th><td>" + top.map(function (r) { return window.TK.escapeHtml(r.w) + " (" + r.n + ")"; }).join(", ") + "</td></tr></table>" +
        "<p class='note'>Per word: " + rows.map(function (r) { return window.TK.escapeHtml(r.w) + " → " + r.n; }).join(" · ") + "</p>";
      out.hidden = false;
    }
    box.appendChild(window.TK.button("Count syllables", "btn-primary", run));
    inp.addEventListener("input", run); run();
  });
  registerTool("palindrome-checker", function (box) {
    var inp = window.TK.textarea(5, "A man, a plan, a canal: Panama");
    box.appendChild(window.TK.field("Word or phrase", inp));
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    box.appendChild(window.TK.note("Case, spaces and punctuation are ignored — only letters and digits are compared. Works for phrases in any alphabet, including Arabic."));
    function norm(s) { return s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, ""); }
    function run() {
      var text = inp.value || "";
      if (!text.trim()) { out.innerHTML = "<p class='note'>Enter a word or phrase first.</p>"; out.hidden = false; return; }
      var lines = text.split(/\r?\n/).filter(function (l) { return l.trim() !== ""; });
      var rows = lines.map(function (line) {
        var n = norm(line), rev = Array.from(n).reverse().join("");
        var ok = n.length > 0 && n === rev;
        return "<tr><td>" + window.TK.escapeHtml(line) + "</td><td>" + window.TK.escapeHtml(n) + "</td><td><b>" + (ok ? "✓ Palindrome" : "✗ Not a palindrome") + "</b></td></tr>";
      }).join("");
      var words = text.replace(/[^\p{L}\p{N}]+/gu, " ").split(/\s+/).filter(Boolean)
        .filter(function (w) { var n = norm(w); return n.length >= 3 && n === Array.from(n).reverse().join(""); });
      out.innerHTML = "<table><tr><th>Input</th><th>Compared as</th><th>Result</th></tr>" + rows + "</table>" +
        (words.length ? "<p class='note'>Palindromic words found: " + words.map(window.TK.escapeHtml).join(", ") + "</p>" : "<p class='note'>No palindromic words (3+ letters) found in the text.</p>");
      out.hidden = false;
    }
    box.appendChild(window.TK.button("Check", "btn-primary", run));
    inp.addEventListener("input", run); run();
  });
})();

/* Batch 7 — Text: anagram finder + text to speech (browser-native). */
"use strict";
(function () {
  /* Small built-in wordlist (~800 common English words) — anagrams are found only inside it. */
  var b7Words = ("able about above across act add after again age ago agree air all also always am an and animal another answer any appear apple apply area around ask at ate away back bad ball band bank bar base be bear beat beautiful become bed been before begin behind believe bell below best better between big bird bit black blue board body book both box boy break bring brother brought brown build bus business but buy by call came can car care carry case cat catch cause cell center certain chair change charge check child choose church circle city claim class clear close cold color come common complete computer condition consider contain continue control cook cool copy correct cost could country course court cover create cross cry current cut dark day dead deal dear death decide deep degree depend describe design desk despite detail develop did die different difficult direct discover discuss do dog door double down draw dream dress drive drop dry during each early earth east easy eat edge effect egg eight either else end enemy energy enjoy enough enter entire even evening every example except expect experience explain face fact fall family far fast father fear feel feet few field fight figure fill final find fine finger finish fire first fish fit five flat floor fly follow food for foot force forget form forward found four free friend from front full fun game garden gas gave general get girl give glass go god gold gone good got government grass great green ground group grow guess gun guy hair half hand happen happy hard has hat have he head hear heart heat heavy held help her here high him himself his history hit hold home hope horse hot hour house how however huge human hundred hunt hurry hurt ice idea if image imagine impact important in inch include indeed indicate industry inside instead interest into invent involve is island it item its itself job join just keep key kid kind king knew know land language large last late laugh law lay lead learn least leave left leg less let letter level life light like line list listen little live load local long look lose loss lot love low machine made main make man many map mark market mass master match material matter may maybe mean measure meet member memory men mention message method middle might mile mind mine minute miss mode model modern moment money month more morning most mother motion mountain mouth move much music must my name nation near necessary neck need never new next nice night no none nor north not note nothing notice now number object of off offer office often oh oil old on once one only open or order other our out over own page pain pair paper parent part party pass past path pattern pay peace people per perhaps person phone pick picture piece place plan plane plant play please plus point police policy poor popular population position possible power practice prepare present president press pressure pretty prevent price probably problem process produce product program project property protect prove provide public pull purpose put quality question quick quiet quite race radio raise range rather reach read ready real reason receive recent red region remember report rest result rich ride right ring rise river road rock role roll room root round rule run safe said sail same save say school science sea search season seat second see seem sell send sense sent serve set seven several shake shall shape share she sheep sheet shell ship shoe shoot shop shore short should shoulder show side sign silence silly silver similar simple since sing single sister sit six size skill skin sky sleep slice slow small smile snow so soft soil soldier some son song soon sort sound south space speak special speed spell spend spoke spot spring square stand star start state station stay step still stone stop store story straight strange street strong student study stuff style such sudden suffer sugar summer sun sure surface surprise sweet system table take talk tall tax tea teach team tell ten term test than thank that the their them then there these they thing think third this those though thought three through throw tie time tire to today together told tomorrow tone too tool top total touch toward town track trade train travel tree trip true try turn two under unit until up upon use usual value various very view village visit voice vote wait walk wall want war warm was wash watch water way we wear weather week weight well went were west wet what wheel when where which while white who whole why wide wife wild will win wind window wine wing winter wire wise wish with within without word work world would write wrong year yes yet you young your").split(" ");
  function b7Sig(w) { return w.toLowerCase().split("").sort().join(""); }
  /* Pure helper (also unit-tested): anagrams of a word, from the built-in list only. */
  function b7Anagrams(word, list) {
    var w = word.toLowerCase().replace(/[^a-z]/g, "");
    if (w.length < 2) return [];
    var sig = b7Sig(w);
    return list.filter(function (x) { return x.length === w.length && x !== w && b7Sig(x) === sig; });
  }
  registerTool("anagram-finder", function (box) {
    var inp = window.TK.input("text", "A word, e.g. listen", "listen");
    box.appendChild(window.TK.field("Word", inp));
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    box.appendChild(window.TK.note("Anagrams are found only inside a built-in list of " + b7Words.length + " common English words — a real word missing from the list will not appear. One word at a time; letters are matched exactly."));
    box.appendChild(window.TK.button("Find anagrams", "btn-primary", function () {
      var w = inp.value.trim();
      if (!w) return window.TK.toast(window.t("needText"));
      var found = b7Anagrams(w, b7Words);
      out.innerHTML = found.length
        ? "<p><b>" + found.length + " anagram(s)</b> of “" + window.TK.escapeHtml(w) + "”:</p><p>" + found.map(window.TK.escapeHtml).join(", ") + "</p>"
        : "<p class='note'>No anagrams of “" + window.TK.escapeHtml(w) + "” in the built-in wordlist.</p>";
      out.hidden = false;
    }));
  });
  registerTool("text-to-speech", function (box) {
    if (!("speechSynthesis" in window)) { box.appendChild(window.TK.note("Your browser does not support speech synthesis (SpeechSynthesis API). Try Chrome or Edge on desktop.")); return; }
    var ta = window.TK.textarea(6, "Type something to hear it read aloud…");
    box.appendChild(window.TK.field("Text to read", ta));
    var voiceSel = document.createElement("select"); voiceSel.className = "input";
    box.appendChild(window.TK.field("Voice", voiceSel));
    var rate = window.TK.input("range", null, 1); rate.min = 0.5; rate.max = 2; rate.step = 0.1;
    var pitch = window.TK.input("range", null, 1); pitch.min = 0; pitch.max = 2; pitch.step = 0.1;
    var g = window.TK.el("div", "row3");
    g.appendChild(window.TK.field("Rate (0.5–2)", rate)); g.appendChild(window.TK.field("Pitch (0–2)", pitch)); box.appendChild(g);
    function loadVoices() {
      var vs = speechSynthesis.getVoices();
      voiceSel.innerHTML = "";
      if (!vs.length) { var o = document.createElement("option"); o.textContent = "Default voice"; voiceSel.appendChild(o); return; }
      vs.forEach(function (v, i) { var o = document.createElement("option"); o.value = i; o.textContent = v.name + " (" + v.lang + ")" + (v.default ? " — default" : ""); voiceSel.appendChild(o); });
    }
    loadVoices();
    if (speechSynthesis.onvoiceschanged !== undefined) speechSynthesis.onvoiceschanged = loadVoices;
    var row = window.TK.el("div", "actions");
    row.appendChild(window.TK.button("▶ Speak", "btn-primary", function () {
      var text = ta.value.trim(); if (!text) return window.TK.toast(window.t("needText"));
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      var vs = speechSynthesis.getVoices();
      if (vs[voiceSel.value]) u.voice = vs[voiceSel.value];
      u.rate = parseFloat(rate.value); u.pitch = parseFloat(pitch.value);
      speechSynthesis.speak(u);
    }));
    row.appendChild(window.TK.button("■ Stop", "", function () { speechSynthesis.cancel(); }));
    box.appendChild(row);
    box.appendChild(window.TK.note("Voices come from your device and browser — the list (and quality, and which languages exist) varies a lot between devices. Nothing is recorded or sent anywhere; the speech is generated locally by your browser."));
  });
})();

/* Batch 8 — Text: word scrambler + speech to text (browser-native). */
"use strict";
(function () {
  /* Pure helper (also unit-tested): shuffle a word's letters with an injected random source. */
  function b8ScrambleWord(word, rnd, keepEnds) {
    var chars = word.split("");
    if (keepEnds && chars.length > 3) {
      var mid = chars.slice(1, -1);
      for (var i = mid.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var t = mid[i]; mid[i] = mid[j]; mid[j] = t; }
      return chars[0] + mid.join("") + chars[chars.length - 1];
    }
    for (var k = chars.length - 1; k > 0; k--) { var m = Math.floor(rnd() * (k + 1)); var tmp = chars[k]; chars[k] = chars[m]; chars[m] = tmp; }
    return chars.join("");
  }
  registerTool("word-scrambler", function (box) {
    var ta = window.TK.textarea(6, "The quick brown fox jumps over the lazy dog");
    box.appendChild(window.TK.field("Text to scramble", ta));
    var mode = document.createElement("select"); mode.className = "input";
    [["keep", "Keep first and last letters"], ["full", "Scramble the whole word"]].forEach(function (p) { var o = document.createElement("option"); o.value = p[0]; o.textContent = p[1]; mode.appendChild(o); });
    box.appendChild(window.TK.field("Mode", mode));
    var out = window.TK.textarea(6, ""); out.readOnly = true; box.appendChild(window.TK.field("Scrambled text", out));
    box.appendChild(window.TK.note("Only letters move — spaces and punctuation stay where they are. Shuffling uses crypto-random numbers, so every click gives a different result."));
    var row = window.TK.el("div", "actions");
    row.appendChild(window.TK.button("Scramble", "btn-primary", function () {
      if (!ta.value.trim()) return window.TK.toast(window.t("needText"));
      var keep = mode.value === "keep";
      out.value = ta.value.replace(/[\p{L}]+/gu, function (w) {
        if (w.length <= 2) return w;
        return b8ScrambleWord(w, function () { var a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] / 4294967296; }, keep);
      });
    }));
    row.appendChild(window.TK.button(window.t("copy"), "", function () { if (out.value) window.TK.copyText(out.value); }));
    box.appendChild(row);
  });
  registerTool("speech-to-text", function (box) {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      box.appendChild(window.TK.note("Speech recognition is not available in this browser. It is built into Chrome and Edge (and needs microphone permission); Firefox and Safari do not support it. Your words are recognised by your browser — nothing is uploaded by this page, but the browser itself may send audio to its own speech service."));
      return;
    }
    var lang = document.createElement("select"); lang.className = "input";
    [["en-US", "English (US)"], ["en-GB", "English (UK)"], ["ar-SA", "العربية (السعودية)"], ["ar-EG", "العربية (مصر)"], ["fr-FR", "Français"], ["de-DE", "Deutsch"], ["es-ES", "Español"]].forEach(function (p) { var o = document.createElement("option"); o.value = p[0]; o.textContent = p[1]; lang.appendChild(o); });
    box.appendChild(window.TK.field("Language", lang));
    var out = window.TK.textarea(8, ""); box.appendChild(window.TK.field("Transcript (editable)", out));
    var info = window.TK.el("span", "note", "Press Start and speak."); box.appendChild(info);
    box.appendChild(window.TK.note("Uses your browser's built-in speech recognition. It needs microphone permission and an internet connection in most browsers, because the browser sends audio to its own speech service. Final words are appended; grey (interim) words update live and may change."));
    var rec = null, running = false;
    var row = window.TK.el("div", "actions");
    var startBtn = window.TK.button("▶ Start listening", "btn-primary", function () {
      if (running) return;
      try {
        rec = new SR();
        rec.lang = lang.value; rec.continuous = true; rec.interimResults = true;
        rec.onresult = function (e) {
          var finalText = "", interim = "";
          for (var i = e.resultIndex; i < e.results.length; i++) {
            if (e.results[i].isFinal) finalText += e.results[i][0].transcript;
            else interim += e.results[i][0].transcript;
          }
          if (finalText) out.value += (out.value && !/\s$/.test(out.value) ? " " : "") + finalText;
          info.textContent = interim ? "Hearing: “" + interim + "”" : "Listening…";
        };
        rec.onerror = function (e) { info.textContent = "Speech recognition error: " + (e.error || "unknown") + ". Check microphone permission."; running = false; startBtn.disabled = false; };
        rec.onend = function () { if (running) { try { rec.start(); } catch (e) { running = false; startBtn.disabled = false; } } };
        rec.start(); running = true; startBtn.disabled = true;
        info.textContent = "Listening… speak now.";
      } catch (e) { info.textContent = "Could not start speech recognition: " + e.message; }
    });
    var stopBtn = window.TK.button("■ Stop", "", function () {
      if (rec) { running = false; try { rec.stop(); } catch (e) {} }
      startBtn.disabled = false; info.textContent = "Stopped.";
    });
    row.appendChild(startBtn); row.appendChild(stopBtn);
    row.appendChild(window.TK.button(window.t("copy"), "", function () { if (out.value) window.TK.copyText(out.value); }));
    row.appendChild(window.TK.button(window.t("clear"), "", function () { out.value = ""; }));
    box.appendChild(row);
  });
})();

/* Batch 9 — Text: Morse code translator + text cleaner (fully client-side). */
"use strict";
(function () {
  var MORSE = {
    A: ".-", B: "-...", C: "-.-.", D: "-..", E: ".", F: "..-.", G: "--.", H: "....", I: "..",
    J: ".---", K: "-.-", L: ".-..", M: "--", N: "-.", O: "---", P: ".--.", Q: "--.-",
    R: ".-.", S: "...", T: "-", U: "..-", V: "...-", W: ".--", X: "-..-", Y: "-.--", Z: "--..",
    "0": "-----", "1": ".----", "2": "..---", "3": "...--", "4": "....-", "5": ".....",
    "6": "-....", "7": "--...", "8": "---..", "9": "----.",
    ".": ".-.-.-", ",": "--..--", "?": "..--..", "'": ".----.", "!": "-.-.--",
    "/": "-..-.", "(": "-.--.", ")": "-.--.-", "&": ".-...", ":": "---...",
    ";": "-.-.-.", "=": "-...-", "+": ".-.-.", "-": "-....-", "_": "..--.-",
    '"': ".-..-.", "$": "...-..-", "@": ".--.-."
  };
  var MORSE_REV = {};
  Object.keys(MORSE).forEach(function (k) { MORSE_REV[MORSE[k]] = k; });
  registerTool("morse-translator", function (box) {
    var dir = document.createElement("select"); dir.className = "input";
    [["to", "Text → Morse"], ["from", "Morse → Text"]].forEach(function (o) {
      var el = document.createElement("option"); el.value = o[0]; el.textContent = o[1]; dir.appendChild(el);
    });
    box.appendChild(window.TK.field("Direction", dir));
    var ta = window.TK.textarea(6, "SOS");
    box.appendChild(window.TK.field("Input", ta));
    var out = window.TK.textarea(6, ""); out.readOnly = true; box.appendChild(window.TK.field("Output", out));
    var info = window.TK.el("span", "note"); box.appendChild(info);
    box.appendChild(window.TK.note("Letters A–Z, digits 0–9 and common punctuation are translated; anything else is skipped and listed below. In Morse, letters are separated by a space and words by \" / \"."));
    function translate() {
      var raw = ta.value;
      if (!raw.trim()) { out.value = ""; info.textContent = ""; return; }
      if (dir.value === "to") {
        var skipped = [];
        var words = raw.toUpperCase().split(/\s+/);
        out.value = words.map(function (w) {
          return w.split("").map(function (ch) {
            if (MORSE[ch]) return MORSE[ch];
            if (skipped.indexOf(ch) === -1) skipped.push(ch);
            return "";
          }).filter(Boolean).join(" ");
        }).join(" / ");
        info.textContent = skipped.length ? "Skipped (no Morse code for these): " + skipped.join(" ") : "All characters translated.";
      } else {
        var bad = [];
        out.value = raw.trim().split(/\s*\/\s*/).map(function (w) {
          return w.trim().split(/\s+/).map(function (code) {
            if (MORSE_REV[code]) return MORSE_REV[code];
            if (code && bad.indexOf(code) === -1) bad.push(code);
            return "";
          }).join("");
        }).join(" ");
        info.textContent = bad.length ? "Unknown Morse sequences (left out): " + bad.join(" ") : "All sequences decoded.";
      }
    }
    ta.addEventListener("input", translate);
    dir.addEventListener("change", translate);
    var row = window.TK.el("div", "actions");
    row.appendChild(window.TK.button("Translate", "btn-primary", translate));
    row.appendChild(window.TK.button("Copy output", "", function () { if (out.value) window.TK.copyText(out.value); else window.TK.toast(window.t("needText")); }));
    row.appendChild(window.TK.button("Swap", "", function () {
      dir.value = dir.value === "to" ? "from" : "to";
      var tmp = ta.value; ta.value = out.value; out.value = tmp; translate();
    }));
    box.appendChild(row);
  });
  registerTool("text-cleaner", function (box) {
    var ta = window.TK.textarea(8, "  Some   messy\n\ntext  with  extra spaces.  \n\nSome   messy\ntext  with  extra spaces.  ");
    box.appendChild(window.TK.field("Messy text", ta));
    function check(label, checked) {
      var lab = window.TK.el("label", "field");
      var cb = document.createElement("input"); cb.type = "checkbox"; cb.checked = !!checked;
      lab.appendChild(cb); lab.appendChild(window.TK.el("span", "field-label", label));
      box.appendChild(lab);
      return cb;
    }
    var cTrim = check("Trim each line (remove leading/trailing spaces)", true);
    var cCollapse = check("Collapse multiple spaces/tabs into one space", true);
    var cBlank = check("Remove blank lines", true);
    var cDup = check("Remove duplicate lines (keep first occurrence)", false);
    var cEnds = check("Remove blank lines at the start and end", true);
    var out = window.TK.textarea(8, ""); out.readOnly = true; box.appendChild(window.TK.field("Clean text", out));
    var info = window.TK.el("span", "note"); box.appendChild(info);
    box.appendChild(window.TK.note("Plain text only — formatting, links and images are not part of the text and are untouched by definition. \"Remove duplicate lines\" compares lines exactly, after trimming if that option is on."));
    function clean() {
      var raw = ta.value;
      if (!raw) { out.value = ""; info.textContent = ""; return; }
      var lines = raw.split("\n");
      var beforeLines = lines.length, beforeChars = raw.length;
      lines = lines.map(function (l) {
        if (cCollapse.checked) l = l.replace(/[ \t]+/g, " ");
        if (cTrim.checked) l = l.trim();
        return l;
      });
      if (cBlank.checked) lines = lines.filter(function (l) { return l !== ""; });
      if (cEnds.checked) {
        while (lines.length && lines[0] === "") lines.shift();
        while (lines.length && lines[lines.length - 1] === "") lines.pop();
      }
      if (cDup.checked) {
        var seen = {};
        lines = lines.filter(function (l) { if (seen[l]) return false; seen[l] = true; return true; });
      }
      out.value = lines.join("\n");
      info.textContent = beforeLines + " line(s) → " + lines.length + " line(s); " + beforeChars + " chars → " + out.value.length + " chars.";
    }
    ta.addEventListener("input", clean);
    [cTrim, cCollapse, cBlank, cDup, cEnds].forEach(function (cb) { cb.addEventListener("change", clean); });
    var row = window.TK.el("div", "actions");
    row.appendChild(window.TK.button("Clean", "btn-primary", clean));
    row.appendChild(window.TK.button("Copy clean text", "", function () { if (out.value) window.TK.copyText(out.value); else window.TK.toast(window.t("needText")); }));
    row.appendChild(window.TK.button(window.t("download") + " .txt", "", function () { if (out.value) window.TK.downloadText(out.value, "cleaned.txt", "text/plain;charset=utf-8"); else window.TK.toast(window.t("needText")); }));
    box.appendChild(row);
  });
})();
