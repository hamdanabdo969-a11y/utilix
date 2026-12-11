/* Social tools — image resizer (canvas) + caption helper (templates, no AI). */
"use strict";
(function () {
  var PRESETS = { "Instagram post 1080×1080": [1080, 1080], "Instagram story 1080×1920": [1080, 1920], "X / Twitter 1200×675": [1200, 675], "Facebook post 1200×630": [1200, 630], "LinkedIn 1200×627": [1200, 627], "YouTube thumbnail 1280×720": [1280, 720] };
  registerTool("social-resizer", function (box) {
    var img = null, file = null, info = window.TK.el("span", "note");
    var inp = window.TK.fileInput("image/*", false);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); })); box.appendChild(info);
    inp.addEventListener("change", function () { file = inp.files[0]; if (file) window.TK.loadImage(file).then(function (im) { img = im; info.textContent = file.name + " — " + im.width + "×" + im.height; }); });
    var sel = document.createElement("select"); sel.className = "input";
    Object.keys(PRESETS).forEach(function (k) { var o = document.createElement("option"); o.value = k; o.textContent = k; sel.appendChild(o); });
    box.appendChild(window.TK.field("Target size", sel));
    box.appendChild(window.TK.note("Images are centre-cropped to fill the target size — nothing is uploaded."));
    box.appendChild(window.TK.button(window.t("download"), "btn-primary", async function () {
      if (!img) return window.TK.toast(window.t("needFile"));
      var s = PRESETS[sel.value], c = document.createElement("canvas");
      window.TK.drawCover(c, img, s[0], s[1]);
      var blob = await window.TK.canvasToBlob(c, "image/jpeg", 0.92);
      window.TK.downloadBlob(blob, "social-" + s[0] + "x" + s[1] + ".jpg");
    }));
  });
  registerTool("caption-helper", function (box) {
    var topic = window.TK.input("text", "e.g. morning coffee, new product launch", "morning coffee");
    var kws = window.TK.input("text", "keywords, comma separated", "coffee, morning, calm");
    box.appendChild(window.TK.field("Topic", topic)); box.appendChild(window.TK.field("Keywords", kws));
    var out = window.TK.el("pre", ""); var res = window.TK.resultBox(); res.appendChild(out); box.appendChild(res);
    box.appendChild(window.TK.button(window.t("generate"), "btn-primary", function () {
      var t = topic.value.trim() || "today", keys = kws.value.split(",").map(function (s) { return s.trim().replace(/\s+/g, ""); }).filter(Boolean);
      var tags = keys.map(function (k) { return "#" + k; }).join(" ");
      var caps = ["Starting the day with " + t + " ☕ — small moments, big energy.", "Some days are made for " + t + ". Today is one of them.", "Behind the scenes: " + t + ". What do you think?"];
      out.textContent = caps.join("\n\n") + "\n\n" + tags; res.hidden = false;
    }));
    box.appendChild(window.TK.button(window.t("copy"), "", function () { window.TK.copyText(out.textContent); }));
    box.appendChild(window.TK.note("Templates are written locally — no AI, no server. Edit the result before posting."));
  });
})();

/* Batch 2 — Social: post splitter + bio/link card generator. */
"use strict";
(function () {
  registerTool("post-splitter", function (box) {
    var inp = window.TK.textarea(8, "Paste a long text here. It will be split into numbered posts that fit the character limit, breaking at sentence boundaries first and then at word boundaries.");
    box.appendChild(window.TK.field("Long text", inp));
    var limit = document.createElement("select"); limit.className = "input";
    [["280", "X — 280 characters"], ["500", "Threads — 500 characters"], ["2200", "Instagram caption — 2,200 characters"], ["300", "Custom — 300"]].forEach(function (p) { var o = document.createElement("option"); o.value = p[0]; o.textContent = p[1]; limit.appendChild(o); });
    box.appendChild(window.TK.field("Character limit per post", limit));
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    function split() {
      var max = parseInt(limit.value, 10) || 280;
      var text = inp.value.replace(/\s+/g, " ").trim();
      if (!text) { out.innerHTML = "<p class='note'>Enter some text first.</p>"; out.hidden = false; return []; }
      var sentences = text.match(/[^.!?]+[.!?]+["')\]]*\s*|[^.!?]+$/g) || [text];
      var chunks = [], cur = "";
      function pushChunk(s) {
        while (s.length > max) { var cut = s.lastIndexOf(" ", max); if (cut < 20) cut = max; chunks.push(s.slice(0, cut).trim()); s = s.slice(cut).trim(); }
        if (s) chunks.push(s);
      }
      sentences.forEach(function (s) {
        s = s.trim(); if (!s) return;
        if (cur.length + 1 + s.length <= max) cur = cur ? cur + " " + s : s;
        else { if (cur) chunks.push(cur); if (s.length > max) { pushChunk(s); cur = ""; } else cur = s; }
      });
      if (cur) chunks.push(cur);
      var n = chunks.length;
      out.innerHTML = chunks.map(function (c, i) {
        var prefix = n > 1 ? (i + 1) + "/" + n + " " : "";
        var full = prefix + c;
        return "<div style='border:1px solid var(--border);border-radius:10px;padding:10px;margin-bottom:8px'><b>Post " + (i + 1) + " — " + full.length + " / " + max + " chars</b><p style='white-space:pre-wrap;margin:6px 0'>" + window.TK.escapeHtml(full) + "</p><button class='btn' data-copy='" + i + "'>Copy this post</button></div>";
      }).join("");
      out.hidden = false;
      out.querySelectorAll("[data-copy]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var i = parseInt(btn.getAttribute("data-copy"), 10);
          var prefix = n > 1 ? (i + 1) + "/" + n + " " : "";
          window.TK.copyText(prefix + chunks[i], btn);
        });
      });
      return chunks;
    }
    var row = window.TK.el("div", "actions");
    row.appendChild(window.TK.button("Split", "btn-primary", split));
    row.appendChild(window.TK.button(window.t("copy") + " all", "", function () {
      var chunks = split(); if (!chunks.length) return;
      window.TK.copyText(chunks.map(function (c, i) { return (chunks.length > 1 ? (i + 1) + "/" + chunks.length + " " : "") + c; }).join("\n\n"));
    }));
    box.appendChild(row);
    box.appendChild(window.TK.note("The 1/3, 2/3… prefix counts toward the limit, so each post is trimmed to fit with it included."));
  });
  registerTool("bio-card", function (box) {
    var name = window.TK.input("text", "Your name", "Ada Lovelace");
    var handle = window.TK.input("text", "@handle", "@ada");
    var bio = window.TK.input("text", "One-line bio", "Engineer · writer · coffee lover");
    var color = window.TK.input("color", null, "#4f46e5"); color.style.height = "56px";
    var links = window.TK.textarea(4, "Website|https://example.com\nPortfolio|https://example.com/work\nContact|mailto:ada@example.com");
    var g = window.TK.el("div", "row2");
    g.appendChild(window.TK.field("Name", name)); g.appendChild(window.TK.field("Handle", handle)); box.appendChild(g);
    box.appendChild(window.TK.field("Bio", bio));
    box.appendChild(window.TK.field("Accent colour", color));
    box.appendChild(window.TK.field("Links — one per line: label|url", links));
    var prev = window.TK.el("div", "result"); prev.hidden = false; box.appendChild(prev);
    var htmlOut = window.TK.textarea(6, ""); htmlOut.readOnly = true; box.appendChild(window.TK.field("Standalone HTML (download or copy)", htmlOut));
    function build() {
      var ls = links.value.split("\n").filter(function (l) { return l.indexOf("|") !== -1; }).map(function (l) {
        var p = l.split("|"); return { label: p[0].trim(), url: p.slice(1).join("|").trim() };
      });
      var esc = window.TK.escapeHtml;
      var html = "<!doctype html><html><head><meta charset='utf-8'><meta name='viewport' content='width=device-width, initial-scale=1'><title>" + esc(name.value) + "</title>" +
        "<style>body{font-family:system-ui,sans-serif;background:#f7f7f2;display:flex;justify-content:center;padding:32px 16px;margin:0}" +
        ".card{background:#fff;max-width:420px;width:100%;border-radius:16px;padding:28px;text-align:center;box-shadow:0 6px 24px rgba(0,0,0,.1)}" +
        ".avatar{width:84px;height:84px;border-radius:50%;background:" + color.value + ";color:#fff;display:flex;align-items:center;justify-content:center;font-size:34px;font-weight:800;margin:0 auto 12px}" +
        "h1{margin:0;font-size:22px}p{color:#666}a{display:block;background:" + color.value + ";color:#fff;text-decoration:none;padding:12px;border-radius:10px;margin:8px 0;font-weight:600}</style></head><body>" +
        "<div class='card'><div class='avatar'>" + esc((name.value || "?").charAt(0).toUpperCase()) + "</div><h1>" + esc(name.value) + "</h1><p>" + esc(handle.value) + "</p><p>" + esc(bio.value) + "</p>" +
        ls.map(function (l) { return "<a href='" + esc(l.url) + "'>" + esc(l.label) + "</a>"; }).join("") + "</div></body></html>";
      htmlOut.value = html;
      prev.innerHTML = "<iframe title='Bio card preview' style='width:100%;height:340px;border:1px solid var(--border);border-radius:10px;background:#fff' srcdoc='" + html.replace(/'/g, "&quot;") + "'></iframe>";
    }
    [name, handle, bio, color, links].forEach(function (e) { e.addEventListener("input", build); e.addEventListener("change", build); });
    var row = window.TK.el("div", "actions");
    row.appendChild(window.TK.button(window.t("download") + " bio.html", "btn-primary", function () { window.TK.downloadText(htmlOut.value, "bio.html", "text/html;charset=utf-8"); }));
    row.appendChild(window.TK.button(window.t("copy") + " HTML", "", function () { window.TK.copyText(htmlOut.value); }));
    box.appendChild(row);
    build();
  });
})();

/* Batch 3 — Social: emoji picker & copier + barcode generator (JsBarcode CDN). */
"use strict";
(function () {
  var EMOJIS = {
    "Smileys & people": "😀 😃 😄 😁 😆 😅 😂 🤣 😊 😇 🙂 🙃 😉 😌 😍 🥰 😘 😗 😙 😚 😋 😛 😝 😜 🤪 🤨 🧐 🤓 😎 🥸 🤩 🥳 😏 😒 😞 😔 😟 😕 🙁 ☹️ 😣 😖 😫 😩 🥺 😢 😭 😤 😠 😡 🤯 😳 🥵 🥶 😱 😨 😰 😥 😓 🤗 🤔 🤭 🤫 🤥 😶 😐 😑 😬 🙄 😯 😦 😧 😮 😲 🥱 😴 🤤 😪 😵 🤐 🥴 🤢 🤮 🤧 😷 🤒 🤕 🤑 🤠 😈 👿 👹 👺 🤡 💩 👻 💀 ☠️ 👽 👾 🤖 🎃 😺 😸 😹 😻 😼 😽 🙀 😿 😾",
    "Hearts & hands": "❤️ 🧡 💛 💚 💙 💜 🖤 🤍 🤎 💔 ❣️ 💕 💞 💓 💗 💖 💘 💝 💟 ☮️ ✝️ ☪️ 🕉️ 🕎 🔯 🪯 ✡️ ☦️ ☯️ ☦️ 👍 👎 👌 🤌 🤏 ✌️ 🤞 🫰 🤟 🤘 🤙 👈 👉 👆 👇 ☝️ 🫵 ✋ 🤚 🖐️ 🖖 👋 🤏 💪 🦾 🖕 ✍️ 👏 🙌 👐 🤲 🤝 💅 👊 ✊ 👊 🤛 🤜",
    "Animals & nature": "🐶 🐱 🐭 🐹 🐰 🦊 🐻 🐼 🐻‍❄️ 🐨 🐯 🦁 🐮 🐷 🐸 🐵 🙈 🙉 🙊 🐒 🐔 🐧 🐦 🐤 🐣 🐥 🦆 🦅 🦉 🦇 🐺 🐗 🐴 🦄 🐝 🐛 🦋 🐌 🐞 🐜 🦟 🦗 🕷️ 🐢 🐍 🦎 🐙 🦑 🦐 🦀 🐡 🐠 🐟 🐬 🐳 🐋 🦈 🐊 🐅 🐆 🦓 🦍 🦧 🐘 🦛 🦏 🐪 🐫 🦒 🦘 🐃 🐂 🐄 🐎 🐖 🐏 🐑 🦙 🐐 🦌 🐕 🐩 🦮 🐈 🐈‍⬛ 🐓 🦃 🦤 🦚 🦜 🦢 🦩 🕊️ 🐇 🦝 🦨 🦡 🦦 🦥 🐁 🐀 🐿️ 🦔 🌵 🎄 🌲 🌳 🌴 🌱 🌿 ☘️ 🍀 🎍 🎋 🍃 🍂 🍁 🍄 🐚 🌾 💐 🌷 🌹 🥀 🌺 🌸 🌼 🌻 🌞 🌝 🌛 🌜 🌚 🌕 🌖 🌗 🌘 🌑 🌒 🌓 🌔 🌙 🌎 🌍 🌏 🪐 💫 ⭐ 🌟 ✨ ⚡ 🔥 💥 ☄️ 🌈 🌤️ ⛅ 🌥️ ☁️ 🌦️ 🌧️ ⛈️ 🌩️ 🌨️ ❄️ ☃️ ⛄ 🌬️ 💨 🌪️ 🌫️ 🌊 💧 💦 ☔",
    "Food & drink": "🍏 🍎 🍐 🍊 🍋 🍌 🍉 🍇 🍓 🫐 🍈 🍒 🍑 🥭 🍍 🥥 🥝 🍅 🍆 🥑 🥦 🥬 🥒 🌶️ 🫑 🌽 🥕 🫒 🧄 🧅 🥔 🍠 🥐 🥯 🍞 🥖 🥨 🧀 🥚 🍳 🧈 🥞 🧇 🥓 🥩 🍗 🍖 🌭 🍔 🍟 🍕 🫓 🥪 🥙 🧆 🌮 🌯 🫔 🥗 🥘 🫕 🥫 🍝 🍜 🍲 🍛 🍣 🍱 🥟 🦪 🍤 🍙 🍚 🍘 🍥 🥠 🥮 🍢 🍡 🍧 🍨 🍦 🥧 🧁 🍰 🎂 🍮 🍭 🍬 🍫 🍿 🍩 🍪 🌰 🥜 🍯 🥛 🍼 ☕ 🫖 🍵 🧃 🥤 🧋 🍶 🍺 🍻 🥂 🍷 🥃 🍸 🍹 🧉 🍾",
    "Activities & travel": "⚽ 🏀 🏈 ⚾ 🥎 🎾 🏐 🏉 🎱 🪀 🏓 🏸 🏒 🏑 🥍 🏏 🪃 🥅 ⛳ 🪁 🏹 🎣 🤿 🥊 🥋 🎽 🛹 🛼 🛷 ⛸️ 🥌 🎿 ⛷️ 🏂 🪂 🏋️ 🤼 🤸 ⛹️ 🤺 🏇 🧘 🏄 🏊 🤽 🚣 🧗 🚵 🚴 🏆 🥇 🥈 🥉 🏅 🎖️ 🏵️ 🎗️ 🎫 🎟️ 🎪 🤹 🎭 🩰 🎨 🎬 🎤 🎧 🎼 🎹 🥁 🪘 🎷 🎺 🪗 🎸 🪕 🎻 🎲 ♟️ 🎯 🎳 🎮 🎰 🧩 🚗 🚕 🚙 🚌 🚎 🏎️ 🚓 🚑 🚒 🚐 🛻 🚚 🚛 🚜 🦯 🦽 🦼 🛴 🚲 🛵 🏍️ 🛺 🚔 🚍 🚘 🚖 🚡 🚠 🚟 🚃 🚋 🚞 🚝 🚄 🚅 🚈 🚂 🚆 🚇 🚊 🚉 ✈️ 🛫 🛬 🛩️ 💺 🛰️ 🚀 🛸 🚁 🛶 ⛵ 🚤 🛥️ 🛳️ ⛴️ 🚢 ⚓ 🪝 ⛽ 🚧 🚦 🚥 🗺️ 🗿 🗽 🛕 🏰 🏯 🏟️ 🎡 🎢 🎠 ⛲ ⛱️ 🏖️ 🏝️ 🏜️ 🌋 ⛰️ 🏔️ 🗻 🏕️ ⛺ 🏠 🏡 🏘️ 🏚️ 🏗️ 🏭 🏢 🏬 🏣 🏤 🏥 🏦 🏨 🏪 🏫 🏩 💒 🏛️ ⛪ 🕌 🕍 🛖 🕋 ⛩️ 🛤️ 🛣️ 🗾 🎑 🏞️ 🌅 🌄 🌠 🎇 🎆 🌇 🌆 🏙️ 🌃 🌌 🌉 🌁",
    "Objects & symbols": "⌚ 📱 📲 💻 ⌨️ 🖥️ 🖨️ 🖱️ 🖲️ 🕹️ 🗜️ 💽 💾 💿 📀 📼 📷 📸 📹 🎥 📽️ 🎞️ 📞 ☎️ 📟 📠 📺 📻 🎙️ 🎚️ 🎛️ 🧭 ⏱️ ⏲️ ⏰ 🕰️ ⌛ ⏳ 📡 🔋 🪫 🔌 💡 🔦 🕯️ 🪔 🧯 🛢️ 💸 💵 💴 💶 💷 🪙 💰 💳 💎 ⚖️ 🪜 🧰 🪛 🔧 🔨 ⚒️ 🛠️ ⛏️ 🪚 🔩 ⚙️ 🪤 🧱 ⛓️ 🪝 🧲 🔫 💣 🧨 🪓 🔪 🗡️ ⚔️ 🛡️ 🚬 ⚰️ 🪦 ⚱️ 🏺 🔮 📿 🧿 💈 ⚗️ 🔭 🔬 🕳️ 🩹 🩺 💊 💉 🩸 🧬 🦠 🧫 🧪 🌡️ 🧹 🪠 🧺 🧻 🚽 🚰 🚿 🛁 🛀 🧼 🪒 🧽 🪣 🧴 🛎️ 🔑 🗝️ 🚪 🪑 🛋️ 🛏️ 🧸 🪆 🖼️ 🪞 🪟 🛍️ 🛒 🎁 🎈 🎏 🎀 🪄 🪅 🎊 🎉 🎎 🏮 🎐 🧧 ✉️ 📩 📨 📧 💌 📥 📤 📦 🏷️ 🪧 📪 📫 📬 📭 📮 📯 📜 📃 📄 📑 🧾 📊 📈 📉 📇 📋 📁 📂 🗂️ 🗞️ 📰 📓 📔 📒 📕 📗 📘 📙 📚 📖 🔖 🧷 🔗 📎 🖇️ 📐 📏 🧮 📌 📍 ✂️ 🖊️ 🖋️ ✒️ 🖌️ 🖍️ 📝 ✏️ 🔍 🔎 🔏 🔐 🔒 🔓"
  };
  registerTool("emoji-picker", function (box) {
    var search = window.TK.input("search", "Search emojis (try: heart, cat, food)…", "");
    box.appendChild(window.TK.field("Search (by group name)", search));
    var out = window.TK.textarea(3, "Your collected emojis appear here — tap any emoji below to add it."); box.appendChild(window.TK.field("Collected emojis", out));
    var grid = window.TK.el("div", "result"); grid.hidden = false; box.appendChild(grid);
    function draw() {
      var q = search.value.trim().toLowerCase();
      grid.innerHTML = "";
      Object.keys(EMOJIS).forEach(function (group) {
        if (q && group.toLowerCase().indexOf(q) === -1) return;
        var h = window.TK.el("h3", "", group); grid.appendChild(h);
        var row = window.TK.el("div", "palette");
        EMOJIS[group].split(" ").forEach(function (e) {
          if (!e) return;
          var b = window.TK.el("button", "btn", e);
          b.style.fontSize = "22px"; b.style.padding = "6px 10px";
          b.addEventListener("click", function () { out.value = out.value === "Your collected emojis appear here — tap any emoji below to add it." ? e : out.value + e; });
          row.appendChild(b);
        });
        grid.appendChild(row);
      });
      if (!grid.innerHTML) grid.innerHTML = "<p class='note'>No group matches — try “heart”, “food”, “animals” or clear the search.</p>";
    }
    search.addEventListener("input", draw);
    var row = window.TK.el("div", "actions");
    row.appendChild(window.TK.button(window.t("copy"), "btn-primary", function () { window.TK.copyText(out.value); }));
    row.appendChild(window.TK.button(window.t("clear"), "", function () { out.value = ""; }));
    box.appendChild(row);
    box.appendChild(window.TK.note("Search matches group names (Smileys, Hearts, Animals, Food, Activities, Objects). The emojis are the ones built into your device and browser — they may look slightly different on another phone or computer."));
    draw();
  });
  registerTool("barcode-generator", function (box) {
    if (!window.JsBarcode) {
      box.appendChild(window.TK.note("This tool needs the JsBarcode library from the CDN (internet). It did not load — check your connection and reload."));
      return;
    }
    var inp = window.TK.input("text", "e.g. 5901234123457 (EAN-13) or HELLO123 (CODE128)", "5901234123457");
    box.appendChild(window.TK.field("Value to encode", inp));
    var fmt = document.createElement("select"); fmt.className = "input";
    [["CODE128", "CODE128 — any text/numbers (most flexible)"], ["EAN13", "EAN-13 — 12–13 digits (products)"], ["UPC", "UPC-A — 11–12 digits (US products)"], ["CODE39", "CODE39 — letters, digits, - . space $ / + %"], ["ITF14", "ITF-14 — 13–14 digits (cases/cartons)"], ["MSI", "MSI — digits only"]].forEach(function (p) { var o = document.createElement("option"); o.value = p[0]; o.textContent = p[1]; fmt.appendChild(o); });
    box.appendChild(window.TK.field("Format", fmt));
    var showText = window.TK.input("checkbox"); showText.checked = true;
    var lineColor = window.TK.input("color", null, "#000000"); lineColor.style.height = "56px";
    var bgColor = window.TK.input("color", null, "#ffffff"); bgColor.style.height = "56px";
    var g = window.TK.el("div", "row3");
    g.appendChild(window.TK.field("Show value under the barcode", showText));
    g.appendChild(window.TK.field("Bar colour", lineColor)); g.appendChild(window.TK.field("Background", bgColor)); box.appendChild(g);
    var wrap = window.TK.el("div", "result"); wrap.hidden = false; box.appendChild(wrap);
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    function draw() {
      wrap.innerHTML = "";
      try {
        window.JsBarcode(svg, inp.value || "", {
          format: fmt.value, displayValue: showText.checked,
          lineColor: lineColor.value, background: bgColor.value, width: 2, height: 90, margin: 10
        });
        wrap.appendChild(svg);
      } catch (e) { wrap.innerHTML = "<p class='note'>Cannot make this barcode: " + window.TK.escapeHtml(e.message) + " — check the value fits the format (EAN-13 needs 12–13 digits, UPC needs 11–12).</p>"; }
    }
    [inp, fmt, showText, lineColor, bgColor].forEach(function (e) { e.addEventListener("input", draw); e.addEventListener("change", draw); });
    var row = window.TK.el("div", "actions");
    row.appendChild(window.TK.button("Download SVG", "btn-primary", function () {
      var s = new XMLSerializer().serializeToString(svg);
      window.TK.downloadText(s, "barcode.svg", "image/svg+xml;charset=utf-8");
    }));
    row.appendChild(window.TK.button("Download PNG", "", function () {
      var s = new XMLSerializer().serializeToString(svg);
      var img = new Image();
      img.onload = function () {
        var c = document.createElement("canvas"); c.width = img.width || 300; c.height = img.height || 120;
        var ctx = c.getContext("2d"); ctx.fillStyle = bgColor.value; ctx.fillRect(0, 0, c.width, c.height);
        ctx.drawImage(img, 0, 0);
        c.toBlob(function (b) { window.TK.downloadBlob(b, "barcode.png"); }, "image/png");
      };
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s);
    }));
    box.appendChild(row);
    box.appendChild(window.TK.note("CODE128 accepts almost anything — use it when the value is not a product code. EAN-13/UPC check digits are computed by the library."));
    draw();
  });
})();

/* Batch 4 — Social: bio length analyser (local platform limits) + alt-text helper. */
"use strict";
(function () {
  var BIO_LIMITS = [
    ["Instagram bio", 150, "Keep it to one or two lines; links go in the link field."],
    ["X (Twitter) bio", 160, "160 characters, links count as 23 characters each on X."],
    ["TikTok bio", 80, "Very short — one line, one call to action."],
    ["LinkedIn headline", 220, "Your professional headline under your name."],
    ["LinkedIn About", 2600, "Long-form summary; the first 2 lines show before 'see more'."],
    ["Facebook About (short)", 101, "The short description on a Page."],
    ["YouTube About", 1000, "Channel description; the first ~150 characters show in search."],
    ["WhatsApp About", 139, "Shown under your name in chats."]
  ];
  registerTool("bio-analyzer", function (box) {
    var inp = window.TK.textarea(4, "Senior Software Engineer & QA Automation Lead. I build tools that save time. Tartous, Syria.");
    box.appendChild(window.TK.field("Your bio / About text", inp));
    var out = window.TK.el("div", "result"); out.hidden = false; box.appendChild(out);
    box.appendChild(window.TK.note("Limits are a local table of the platforms' published bio limits as of 2026 — they change, so double-check on the platform before you publish. Character counting here counts each emoji as one character; some platforms count emoji as two."));
    function run() {
      var text = inp.value || "";
      var chars = Array.from(text).length, words = text.trim() === "" ? 0 : text.trim().split(/\s+/).length;
      var rows = BIO_LIMITS.map(function (p) {
        var over = chars - p[1];
        var status = over > 0 ? "<b style='color:#dc2626'>over by " + over + "</b>" : "<b style='color:#16a34a'>fits — " + (-over) + " left</b>";
        var pct = Math.min(100, Math.round(chars / p[1] * 100));
        return "<tr><td>" + p[0] + " (" + p[1] + ")</td><td>" + chars + " / " + p[1] + "</td><td>" + status + "</td><td><div class='meter'><i style='width:" + pct + "%'></i></div></td></tr>";
      }).join("");
      out.innerHTML = "<p><b>" + chars + " characters</b> · " + words + " words · " + (text.split(/\n/).length) + " line(s)</p>" +
        "<table><tr><th>Platform</th><th>Length</th><th>Verdict</th><th></th></tr>" + rows + "</table>" +
        "<p class='note'>Tips: put the most important words first (most bios are cut off after 2 lines); one clear call to action beats three; and emojis are fine, but a wall of them reads as spam.</p>";
    }
    inp.addEventListener("input", run); run();
    box.appendChild(window.TK.button(window.t("copy"), "btn-primary", function () { window.TK.copyText(inp.value); }));
  });
  registerTool("alt-text-helper", function (box) {
    var img = null, file = null, info = window.TK.el("span", "note");
    var inp = window.TK.fileInput("image/*", false);
    box.appendChild(window.TK.button("Choose image (optional — to look at while you write)", "btn-primary", function () { inp.click(); })); box.appendChild(info);
    var prev = window.TK.el("div", "result"); prev.hidden = true; box.appendChild(prev);
    inp.addEventListener("change", function () {
      file = inp.files[0]; if (!file) return;
      window.TK.loadImage(file).then(function (im) {
        info.textContent = file.name + " — " + im.width + "×" + im.height;
        var c = document.createElement("canvas"); c.className = "preview";
        var s = Math.min(1, 520 / im.width); c.width = im.width * s; c.height = im.height * s;
        c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
        prev.innerHTML = ""; prev.appendChild(c); prev.hidden = false;
      });
    });
    var alt = window.TK.textarea(4, "A photo of…");
    box.appendChild(window.TK.field("Alt text — describe the image for someone who cannot see it", alt));
    var out = window.TK.el("div", "result"); out.hidden = false; box.appendChild(out);
    var checks = window.TK.el("div", "result"); checks.hidden = false; box.appendChild(checks);
    function run() {
      var text = alt.value || "", chars = Array.from(text).length;
      var verdict = chars === 0 ? "Write something first." :
        chars <= 125 ? "<b style='color:#16a34a'>Good length</b> — under the 125-character sweet spot for screen readers." :
        chars <= 250 ? "<b>Acceptable</b> — over 125 characters, so some screen readers may cut it off; trim if you can." :
        "<b style='color:#dc2626'>Too long</b> — over 250 characters. Shorten it; a screen reader user has to listen to all of it.";
      out.innerHTML = "<p><b>" + chars + " characters</b> — " + verdict + "</p><div class='meter'><i style='width:" + Math.min(100, Math.round(chars / 250 * 100)) + "%'></i></div>";
      var list = [
        ["Starts with 'image of' / 'photo of' (redundant — the reader already says it is an image)", /^(an? |the )?(image|photo|picture|pic) of/i.test(text.trim())],
        ["Mentions the text written inside the image (good if the image has words)", /[A-Za-z\u0600-\u06FF]{3,}/.test(text) && text.length > 20],
        ["Ends with a full stop", /\.\s*$/.test(text.trim())],
        ["Contains a URL or @handle (screen readers read them letter by letter — avoid)", /https?:\/\/|@\w+/.test(text)],
        ["Very short (under 15 characters) — probably too vague", chars > 0 && chars < 15]
      ];
      checks.innerHTML = "<table><tr><th>Check</th><th>Result</th></tr>" + list.map(function (c) {
        return "<tr><td>" + window.TK.escapeHtml(c[0]) + "</td><td>" + (c[1] ? "⚠ yes" : "✓ no") + "</td></tr>";
      }).join("") + "</table>";
    }
    alt.addEventListener("input", run); run();
    var row = window.TK.el("div", "actions");
    row.appendChild(window.TK.button(window.t("copy") + " alt text", "btn-primary", function () { window.TK.copyText(alt.value); }));
    box.appendChild(row);
    box.appendChild(window.TK.note("How to write good alt text: say what is in the image and why it matters, in one or two sentences. Don't write 'image of' — the screen reader already announces it. Don't stuff keywords. If the image is purely decorative, the correct alt text is empty — this helper is for images that carry meaning. Platform caps: X allows up to 1,000 characters, Instagram about 100 in the accessibility field — but aim for ≤125 everywhere, because that is what people actually listen to."));
  });
})();

/* Batch 5 — Social: quote card generator (canvas) + username idea generator (no availability check). */
"use strict";
(function () {
  var GRADIENTS = [
    ["Sunset", ["#f97316", "#db2777"]], ["Ocean", ["#0ea5e9", "#6366f1"]],
    ["Forest", ["#059669", "#65a30d"]], ["Royal", ["#7c3aed", "#db2777"]],
    ["Night", ["#0f172a", "#334155"]], ["Rose", ["#f43f5e", "#f59e0b"]]
  ];
  function wrapText(ctx, text, maxW) {
    var words = text.split(/\s+/), lines = [], line = "";
    words.forEach(function (w) {
      var t = line ? line + " " + w : w;
      if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t;
    });
    if (line) lines.push(line);
    return lines;
  }
  registerTool("quote-card", function (box) {
    var text = window.TK.textarea(3, "The quote text…", "Less busywork. More possibility.");
    box.appendChild(window.TK.field("Quote", text));
    var author = window.TK.input("text", "Author (optional)", "— Utilix");
    box.appendChild(window.TK.field("Author", author));
    var grad = document.createElement("select"); grad.className = "input";
    GRADIENTS.forEach(function (g, i) { var o = document.createElement("option"); o.value = i; o.textContent = g[0]; grad.appendChild(o); });
    var size = window.TK.input("range", null, 64); size.min = 32; size.max = 110;
    var g = window.TK.el("div", "row2");
    g.appendChild(window.TK.field("Gradient", grad)); g.appendChild(window.TK.field("Font size (px)", size)); box.appendChild(g);
    var cv = document.createElement("canvas"); cv.className = "preview"; box.appendChild(cv);
    function draw() {
      cv.width = 1080; cv.height = 1080;
      var ctx = cv.getContext("2d");
      var gr = GRADIENTS[parseInt(grad.value, 10) || 0][1];
      var lg = ctx.createLinearGradient(0, 0, 1080, 1080);
      lg.addColorStop(0, gr[0]); lg.addColorStop(1, gr[1]);
      ctx.fillStyle = lg; ctx.fillRect(0, 0, 1080, 1080);
      ctx.fillStyle = "rgba(255,255,255,0.14)";
      ctx.beginPath(); ctx.arc(1080, 0, 320, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(0, 1080, 260, 0, Math.PI * 2); ctx.fill();
      var fs = parseInt(size.value, 10) || 64;
      ctx.fillStyle = "#ffffff"; ctx.textAlign = "center";
      ctx.font = "700 " + fs + "px Georgia, serif";
      var lines = wrapText(ctx, "“" + (text.value || "…") + "”", 880);
      var totalH = lines.length * fs * 1.25;
      var y = (1080 - totalH) / 2 + fs;
      lines.forEach(function (l) { ctx.fillText(l, 540, y); y += fs * 1.25; });
      if ((author.value || "").trim()) {
        ctx.font = "500 34px sans-serif";
        ctx.fillStyle = "rgba(255,255,255,0.85)";
        ctx.fillText(author.value, 540, 1080 - 90);
      }
      ctx.textAlign = "left";
    }
    [text, author, grad, size].forEach(function (e) { e.addEventListener("input", draw); e.addEventListener("change", draw); });
    box.appendChild(window.TK.button(window.t("download") + " PNG (1080×1080)", "btn-primary", async function () {
      draw();
      window.TK.downloadBlob(await window.TK.canvasToBlob(cv, "image/png"), "quote-card.png");
    }));
    box.appendChild(window.TK.note("Square 1080×1080 card — the size Instagram, X and LinkedIn all accept. The quote is drawn with the font available on your device; serif Georgia is used when present."));
    draw();
  });
  registerTool("username-ideas", function (box) {
    var base = window.TK.input("text", "Your name, brand or keyword, e.g. layla", "layla");
    box.appendChild(window.TK.field("Name / keyword", base));
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    box.appendChild(window.TK.button("Generate ideas", "btn-primary", function () {
      var b = (base.value || "").trim().toLowerCase().replace(/[^a-z0-9\u0600-\u06FF]+/g, "");
      if (!b) return window.TK.toast("Type a name or keyword first.");
      var clean = b.replace(/[\u0600-\u06FF]/g, "");
      var stem = clean || "user";
      var ideas = [];
      ["the_" + stem, "real_" + stem, stem + "_official", stem + ".dev", stem + "_hq", stem + "x", "iam" + stem, stem + "_daily",
       stem + "01", stem + "_lab", stem + ".art", "its_" + stem, stem + "_io", "hello_" + stem, stem + "studio", stem + "_tv",
       stem + "world", stem + "_co", stem + "online", "mr_" + stem, stem + "hub", stem + "_pro", stem + "club", "weare_" + stem].forEach(function (s) {
        if (ideas.indexOf(s) === -1) ideas.push(s);
      });
      out.innerHTML = "<p><b>" + ideas.length + " ideas</b> from “" + window.TK.escapeHtml(b) + "”:</p>" +
        ideas.map(function (s) { return "<div class='actions'><span style='flex:1'>@" + window.TK.escapeHtml(s) + "</span><button class='btn' type='button' data-u='" + window.TK.escapeHtml(s) + "'>Copy</button></div>"; }).join("");
      out.hidden = false;
      out.querySelectorAll("button[data-u]").forEach(function (btn) {
        btn.addEventListener("click", function () { window.TK.copyText("@" + btn.getAttribute("data-u"), btn); });
      });
    }));
    box.appendChild(window.TK.note("Honest note: this tool only invents names from your keyword — it does NOT check whether a name is free on any platform. Availability is not checked anywhere here; check it on the platform itself before using a name."));
  });
})();

/* Batch 6 — Social: post preview (mock layout, labelled) + caption length checker. */
"use strict";
(function () {
  registerTool("social-post-preview", function (box) {
    var text = window.TK.textarea(5, "Shipping the new Utilix update today — 144 free tools, all running on your device. No sign-up, no uploads. 🚀");
    box.appendChild(window.TK.field("Post text", text));
    var platform = document.createElement("select"); platform.className = "input";
    [["x", "X (Twitter)"], ["linkedin", "LinkedIn"], ["facebook", "Facebook"]].forEach(function (p) { var o = document.createElement("option"); o.value = p[0]; o.textContent = p[1]; platform.appendChild(o); });
    box.appendChild(window.TK.field("Platform", platform));
    var out = window.TK.el("div", "result"); out.hidden = false; box.appendChild(out);
    box.appendChild(window.TK.note("MOCK PREVIEW — the layout is a simplified approximation of the platform, not the real site. Fonts, spacing and buttons differ on the real platform, and link cards / images are not rendered."));
    var LIMITS = { x: 280, linkedin: 3000, facebook: 63206 };
    function draw() {
      var t = text.value || "", lim = LIMITS[platform.value], len = Array.from(t).length;
      var plat = platform.value === "x" ? "X" : platform.value === "linkedin" ? "LinkedIn" : "Facebook";
      out.innerHTML = "<div style='border:1px solid var(--border);border-radius:12px;padding:14px;max-width:520px'>" +
        "<div style='display:flex;gap:10px;align-items:center'><div style='width:42px;height:42px;border-radius:50%;background:#4f46e5;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700'>Y</div>" +
        "<div><b>You</b> <span class='note'>@you · " + plat + " preview</span><br><span class='note'>Just now</span></div></div>" +
        "<p style='margin:12px 0;white-space:pre-wrap;word-break:break-word'>" + (window.TK.escapeHtml(t) || "<span class='note'>Your post will appear here…</span>") + "</p>" +
        "<div class='note'>♡ Like &nbsp; 💬 Reply &nbsp; ↻ Repost &nbsp; ↗ Share</div></div>" +
        "<p style='margin-top:10px'><b>" + len + " / " + lim.toLocaleString("en-US") + " characters</b> — " + (len > lim ? "<b style='color:red'>over the limit by " + (len - lim) + " characters; it will be cut off or rejected.</b>" : (lim - len) + " characters left.") + "</p>";
    }
    text.addEventListener("input", draw); platform.addEventListener("change", draw); draw();
  });
  registerTool("caption-length-checker", function (box) {
    var text = window.TK.textarea(6, "Write your caption here…");
    box.appendChild(window.TK.field("Caption", text));
    var out = window.TK.el("div", "result"); out.hidden = false; box.appendChild(out);
    box.appendChild(window.TK.note("Limits are a local table of the platforms' published caption/post limits as of 2026 — they change, so check the platform before publishing. Character counts use real characters (emoji count as one)."));
    var LIMITS = [
      ["X (post)", 280], ["Threads", 500], ["Instagram caption", 2200], ["TikTok caption", 2200],
      ["LinkedIn post", 3000], ["Facebook post", 63206], ["YouTube description", 5000], ["Bluesky post", 300]
    ];
    function draw() {
      var t = text.value || "", len = Array.from(t).length;
      var words = t.trim() ? t.trim().split(/\s+/).length : 0;
      var tags = (t.match(/#[\p{L}\p{N}_]+/gu) || []).length;
      var rows = LIMITS.map(function (l) {
        var ok = len <= l[1];
        return "<tr><td>" + l[0] + "</td><td>" + l[1].toLocaleString("en-US") + "</td><td>" + (ok ? "✓ fits (" + (l[1] - len) + " left)" : "<b style='color:red'>✗ over by " + (len - l[1]) + "</b>") + "</td></tr>";
      }).join("");
      out.innerHTML = "<p><b>" + len + " characters</b> · " + words + " word(s) · " + tags + " hashtag(s).</p><table><tr><th>Platform</th><th>Limit</th><th>Your caption</th></tr>" + rows + "</table>";
    }
    text.addEventListener("input", draw); draw();
  });
})();

/* Batch 7 — Social: image size guide + follower growth projector. */
"use strict";
(function () {
  var b7Sizes = [
    ["Instagram", "Post (square)", "1080 × 1080", "1:1"], ["Instagram", "Post (portrait)", "1080 × 1350", "4:5"],
    ["Instagram", "Story / Reel", "1080 × 1920", "9:16"], ["Instagram", "Profile picture", "320 × 320", "1:1"],
    ["X (Twitter)", "Post image", "1600 × 900", "16:9"], ["X (Twitter)", "Header", "1500 × 500", "3:1"],
    ["X (Twitter)", "Profile picture", "400 × 400", "1:1"],
    ["Facebook", "Post image", "1200 × 630", "1.91:1"], ["Facebook", "Cover photo", "820 × 312", "2.63:1"],
    ["Facebook", "Profile picture", "170 × 170", "1:1"],
    ["LinkedIn", "Post image", "1200 × 627", "1.91:1"], ["LinkedIn", "Banner", "1584 × 396", "4:1"],
    ["LinkedIn", "Profile picture", "400 × 400", "1:1"],
    ["YouTube", "Video thumbnail", "1280 × 720", "16:9"], ["YouTube", "Channel art", "2560 × 1440", "16:9"],
    ["YouTube", "Profile picture", "800 × 800", "1:1"],
    ["TikTok", "Video", "1080 × 1920", "9:16"], ["TikTok", "Profile picture", "200 × 200", "1:1"],
    ["Pinterest", "Pin", "1000 × 1500", "2:3"], ["Pinterest", "Profile picture", "165 × 165", "1:1"]
  ];
  registerTool("social-size-guide", function (box) {
    var q = window.TK.input("search", "Filter — e.g. instagram, story, thumbnail", "");
    box.appendChild(window.TK.field("Search the guide", q));
    var out = window.TK.el("div", "result"); out.hidden = false; box.appendChild(out);
    box.appendChild(window.TK.note("Recommended sizes as of 2026, from the platforms' own help pages — platforms change them, so check before publishing an important campaign. Sizes are in pixels."));
    function draw() {
      var needle = q.value.trim().toLowerCase();
      var rows = b7Sizes.filter(function (r) { return !needle || r.join(" ").toLowerCase().indexOf(needle) !== -1; })
        .map(function (r) { return "<tr><td>" + r[0] + "</td><td>" + r[1] + "</td><td>" + r[2] + "</td><td>" + r[3] + "</td></tr>"; }).join("");
      out.innerHTML = rows
        ? "<table><tr><th>Platform</th><th>Placement</th><th>Size (px)</th><th>Ratio</th></tr>" + rows + "</table>"
        : "<p class='note'>No sizes match that filter.</p>";
    }
    q.addEventListener("input", draw); draw();
  });
  /* Pure helper (also unit-tested): compound monthly growth projection. */
  function b7ProjectFollowers(start, monthlyPct, months) {
    var out = [], v = start;
    for (var i = 1; i <= months; i++) { v = v * (1 + monthlyPct / 100); out.push({ month: i, followers: Math.round(v) }); }
    return out;
  }
  registerTool("follower-growth-projector", function (box) {
    var now = window.TK.input("number", "Current followers", 1000); now.min = 0;
    var rate = window.TK.input("number", "Growth per month (%)", 5); rate.min = -90; rate.max = 500;
    var months = window.TK.input("number", "Months to project", 12); months.min = 1; months.max = 60;
    var g = window.TK.el("div", "row3");
    g.appendChild(window.TK.field("Current followers", now)); g.appendChild(window.TK.field("Growth / month (%)", rate)); g.appendChild(window.TK.field("Months", months)); box.appendChild(g);
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    box.appendChild(window.TK.note("A projection, not a prediction: it just compounds the rate you type in, every month, forever. Real growth slows down, speeds up, and depends on content and the algorithm — no tool can predict it. Use this to set a target, not to promise one."));
    box.appendChild(window.TK.button("Project growth", "btn-primary", function () {
      var s = parseFloat(now.value) || 0, r = parseFloat(rate.value) || 0, m = Math.max(1, Math.min(60, parseInt(months.value, 10) || 12));
      var series = b7ProjectFollowers(s, r, m);
      var rows = series.map(function (p) { return "<tr><td>Month " + p.month + "</td><td>" + p.followers.toLocaleString("en-US") + "</td></tr>"; }).join("");
      out.innerHTML = "<p>Starting at <b>" + s.toLocaleString("en-US") + "</b> followers, at " + r + "% per month:</p>" +
        "<p>After " + m + " month(s): <b>" + series[series.length - 1].followers.toLocaleString("en-US") + "</b> followers.</p>" +
        "<table><tr><th>Month</th><th>Followers</th></tr>" + rows + "</table>";
      out.hidden = false;
    }));
  });
})();
