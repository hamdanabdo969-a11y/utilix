/* Design tools — colour math, no dependencies. */
"use strict";
(function () {
  function luminance(r, g, b) { var f = function (c) { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); }
  registerTool("color-picker", function (box) {
    var pick = window.TK.input("color", null, "#4f46e5"); pick.style.height = "56px"; box.appendChild(window.TK.field("Pick a colour", pick));
    var res = window.TK.resultBox(); res.hidden = false; box.appendChild(res);
    var row = window.TK.el("div", "actions");
    row.appendChild(window.TK.button("Random colour", "", function () { pick.value = "#" + Math.floor(Math.random() * 16777215).toString(16).padStart(6, "0"); update(); }));
    row.appendChild(window.TK.button(window.t("copy") + " HEX", "btn-primary", function () { window.TK.copyText(pick.value); }));
    box.appendChild(row);
    function update() {
      var rgb = window.TK.hexToRgb(pick.value), hsl = window.TK.rgbToHsl(rgb.r, rgb.g, rgb.b);
      var cw = (luminance(255, 255, 255) + 0.05) / (luminance(rgb.r, rgb.g, rgb.b) + 0.05);
      var cb = (luminance(rgb.r, rgb.g, rgb.b) + 0.05) / (luminance(0, 0, 0) + 0.05);
      res.innerHTML = '<div style="height:64px;border-radius:10px;background:' + pick.value + '"></div><table>' +
        "<tr><th>HEX</th><td>" + pick.value.toUpperCase() + "</td></tr><tr><th>RGB</th><td>rgb(" + rgb.r + ", " + rgb.g + ", " + rgb.b + ")</td></tr>" +
        "<tr><th>HSL</th><td>hsl(" + hsl.h + ", " + hsl.s + "%, " + hsl.l + "%)</td></tr>" +
        "<tr><th>Contrast vs white</th><td>" + cw.toFixed(2) + ":1</td></tr><tr><th>Contrast vs black</th><td>" + cb.toFixed(2) + ":1</td></tr></table>" +
        "<p class='note'>WCAG AA needs ≥ 4.5:1 for normal text.</p>";
    }
    pick.addEventListener("input", update); update();
  });
  registerTool("palette-gradient", function (box) {
    var base = window.TK.input("color", null, "#0d9488"); base.style.height = "56px"; box.appendChild(window.TK.field("Base colour", base));
    var angle = window.TK.input("range", null, 135); angle.min = 0; angle.max = 360;
    box.appendChild(window.TK.field("Gradient angle", angle));
    var pal = window.TK.el("div", "palette"); box.appendChild(pal);
    var prev = window.TK.el("div", "result"); prev.hidden = false; box.appendChild(prev);
    var cssOut = window.TK.textarea(3, ""); cssOut.readOnly = true; box.appendChild(window.TK.field("CSS", cssOut));
    box.appendChild(window.TK.button(window.t("copy") + " CSS", "btn-primary", function () { window.TK.copyText(cssOut.value); }));
    function update() {
      var rgb = window.TK.hexToRgb(base.value), hsl = window.TK.rgbToHsl(rgb.r, rgb.g, rgb.b);
      var cols = [-40, -20, 0, 20, 40].map(function (d) { return window.TK.hslToHex((hsl.h + d + 360) % 360, hsl.s, hsl.l); });
      var light = window.TK.hslToHex(hsl.h, hsl.s, Math.min(92, hsl.l + 28)), dark = window.TK.hslToHex(hsl.h, hsl.s, Math.max(10, hsl.l - 28));
      pal.innerHTML = ""; [light].concat(cols).concat([dark]).forEach(function (c) { var b = window.TK.el("button", "swatch", c); b.style.background = c; b.addEventListener("click", function () { window.TK.copyText(c); }); pal.appendChild(b); });
      var css = "background: linear-gradient(" + angle.value + "deg, " + light + ", " + base.value + " 55%, " + dark + ");";
      cssOut.value = css; prev.style.cssText = css + ";height:90px;border-radius:10px";
    }
    base.addEventListener("input", update); angle.addEventListener("input", update); update();
  });
})();

/* Batch 2 — Design: box-shadow generator + type scale preview. */
"use strict";
(function () {
  registerTool("box-shadow", function (box) {
    var ox = window.TK.input("range", null, 0); ox.min = -50; ox.max = 50;
    var oy = window.TK.input("range", null, 12); oy.min = -50; oy.max = 50;
    var blur = window.TK.input("range", null, 24); blur.min = 0; blur.max = 100;
    var spread = window.TK.input("range", null, 0); spread.min = -30; spread.max = 50;
    var color = window.TK.input("color", null, "#000000"); color.style.height = "56px";
    var opacity = window.TK.input("range", null, 18); opacity.min = 0; opacity.max = 100;
    var inset = window.TK.input("checkbox");
    var g = window.TK.el("div", "row2");
    g.appendChild(window.TK.field("Offset X (px)", ox)); g.appendChild(window.TK.field("Offset Y (px)", oy)); box.appendChild(g);
    var g2 = window.TK.el("div", "row2");
    g2.appendChild(window.TK.field("Blur (px)", blur)); g2.appendChild(window.TK.field("Spread (px)", spread)); box.appendChild(g2);
    var g3 = window.TK.el("div", "row2");
    g3.appendChild(window.TK.field("Shadow colour", color)); g3.appendChild(window.TK.field("Opacity (%)", opacity)); box.appendChild(g3);
    box.appendChild(window.TK.field("Inset shadow", inset));
    var prev = window.TK.el("div", "result"); prev.hidden = false;
    prev.innerHTML = "<div id='shadowDemo' style='height:120px;border-radius:12px;background:var(--surface);display:flex;align-items:center;justify-content:center'>Live preview</div>";
    box.appendChild(prev);
    var cssOut = window.TK.textarea(2, ""); cssOut.readOnly = true; box.appendChild(window.TK.field("CSS", cssOut));
    box.appendChild(window.TK.button(window.t("copy") + " CSS", "btn-primary", function () { window.TK.copyText(cssOut.value); }));
    function rgba(hex, op) { var rgb = window.TK.hexToRgb(hex); return "rgba(" + rgb.r + ", " + rgb.g + ", " + rgb.b + ", " + (op / 100).toFixed(2) + ")"; }
    function update() {
      var css = (inset.checked ? "inset " : "") + ox.value + "px " + oy.value + "px " + blur.value + "px " + spread.value + "px " + rgba(color.value, +opacity.value);
      cssOut.value = "box-shadow: " + css + ";";
      var demo = document.getElementById("shadowDemo"); if (demo) demo.style.boxShadow = css;
    }
    [ox, oy, blur, spread, color, opacity, inset].forEach(function (e) { e.addEventListener("input", update); e.addEventListener("change", update); });
    update();
  });
  registerTool("type-scale", function (box) {
    var base = window.TK.input("number", "Base size px", "16"); base.min = 10; base.max = 24;
    var ratio = document.createElement("select"); ratio.className = "input";
    [["1.125", "Minor second — 1.125"], ["1.200", "Major second — 1.200"], ["1.250", "Major third — 1.250"], ["1.333", "Perfect fourth — 1.333"], ["1.414", "Augmented fourth — 1.414"], ["1.500", "Perfect fifth — 1.500"], ["1.618", "Golden ratio — 1.618"]].forEach(function (p) { var o = document.createElement("option"); o.value = p[0]; o.textContent = p[1]; ratio.appendChild(o); });
    ratio.value = "1.250";
    var sample = window.TK.input("text", "Sample text", "The quick brown fox jumps over the lazy dog");
    var g = window.TK.el("div", "row3");
    g.appendChild(window.TK.field("Base font size (px)", base)); g.appendChild(window.TK.field("Scale ratio", ratio)); g.appendChild(window.TK.field("Sample text", sample)); box.appendChild(g);
    var prev = window.TK.el("div", "result"); prev.hidden = false; box.appendChild(prev);
    var cssOut = window.TK.textarea(5, ""); cssOut.readOnly = true; box.appendChild(window.TK.field("CSS", cssOut));
    box.appendChild(window.TK.button(window.t("copy") + " CSS", "btn-primary", function () { window.TK.copyText(cssOut.value); }));
    function update() {
      var b = parseFloat(base.value) || 16, r = parseFloat(ratio.value) || 1.25, t = sample.value || "Aa";
      var sizes = { h1: b * Math.pow(r, 4), h2: b * Math.pow(r, 3), h3: b * Math.pow(r, 2), h4: b * r, body: b, small: b / r };
      var html = "";
      ["h1", "h2", "h3", "h4"].forEach(function (tag) { html += "<div style='font-size:" + sizes[tag].toFixed(1) + "px;font-weight:700;line-height:1.2'>" + tag.toUpperCase() + " · " + sizes[tag].toFixed(1) + "px — " + window.TK.escapeHtml(t) + "</div>"; });
      html += "<p style='font-size:" + sizes.body + "px'>" + "Body · " + sizes.body.toFixed(1) + "px — " + window.TK.escapeHtml(t) + "</p>";
      html += "<p style='font-size:" + sizes.small.toFixed(1) + "px'>Small · " + sizes.small.toFixed(1) + "px — " + window.TK.escapeHtml(t) + "</p>";
      prev.innerHTML = html;
      cssOut.value = ":root {\n  --font-base: " + b + "px;\n  --font-h1: " + sizes.h1.toFixed(1) + "px;\n  --font-h2: " + sizes.h2.toFixed(1) + "px;\n  --font-h3: " + sizes.h3.toFixed(1) + "px;\n  --font-h4: " + sizes.h4.toFixed(1) + "px;\n  --font-small: " + sizes.small.toFixed(1) + "px;\n}";
    }
    [base, ratio, sample].forEach(function (e) { e.addEventListener("input", update); e.addEventListener("change", update); });
    update();
  });
})();

/* Batch 3 — Design: fluid type (clamp) + favicon preview. */
"use strict";
(function () {
  registerTool("fluid-type", function (box) {
    var minSize = window.TK.input("number", "Min font size px", "16"); minSize.min = 8; minSize.max = 60;
    var maxSize = window.TK.input("number", "Max font size px", "32"); maxSize.min = 8; maxSize.max = 120;
    var minVw = window.TK.input("number", "Min viewport px", "320"); minVw.min = 200; minVw.max = 1200;
    var maxVw = window.TK.input("number", "Max viewport px", "1200"); maxVw.min = 400; maxVw.max = 2400;
    var simVw = window.TK.input("range", null, 760); simVw.min = 320; simVw.max = 1400;
    var sample = window.TK.input("text", "Sample text", "Fluid type scales with the screen");
    var g = window.TK.el("div", "row2");
    g.appendChild(window.TK.field("Min font size (px)", minSize)); g.appendChild(window.TK.field("Max font size (px)", maxSize)); box.appendChild(g);
    g = window.TK.el("div", "row2");
    g.appendChild(window.TK.field("Min viewport width (px)", minVw)); g.appendChild(window.TK.field("Max viewport width (px)", maxVw)); box.appendChild(g);
    box.appendChild(window.TK.field("Simulated viewport width (px) — drag to preview", simVw));
    box.appendChild(window.TK.field("Sample text", sample));
    var prev = window.TK.el("div", "result"); prev.hidden = false; box.appendChild(prev);
    var cssOut = window.TK.textarea(3, ""); cssOut.readOnly = true; box.appendChild(window.TK.field("CSS", cssOut));
    box.appendChild(window.TK.button(window.t("copy") + " CSS", "btn-primary", function () { window.TK.copyText(cssOut.value); }));
    function update() {
      var mn = parseFloat(minSize.value) || 16, mx = parseFloat(maxSize.value) || 32;
      var vmin = parseFloat(minVw.value) || 320, vmax = parseFloat(maxVw.value) || 1200;
      if (mx < mn) { var t = mx; mx = mn; mn = t; }
      if (vmax <= vmin) vmax = vmin + 100;
      var slope = (mx - mn) / (vmax - vmin), intercept = mn - slope * vmin;
      var vw = (slope * 100).toFixed(4), px = intercept.toFixed(2);
      cssOut.value = "font-size: clamp(" + mn + "px, " + vw + "vw + " + px + "px, " + mx + "px);";
      var sim = parseFloat(simVw.value) || 760;
      var size = sim <= vmin ? mn : sim >= vmax ? mx : mn + slope * (sim - vmin);
      prev.innerHTML = "<p style='font-size:" + size.toFixed(1) + "px;font-weight:700;line-height:1.2;margin:0'>" + window.TK.escapeHtml(sample.value || "Aa") + "</p>" +
        "<p class='note'>At a simulated " + sim + "px viewport the size is " + size.toFixed(1) + "px (min " + mn + "px at ≤ " + vmin + "px, max " + mx + "px at ≥ " + vmax + "px).</p>";
    }
    [minSize, maxSize, minVw, maxVw, simVw, sample].forEach(function (e) { e.addEventListener("input", update); e.addEventListener("change", update); });
    update();
  });
  registerTool("favicon-preview", function (box) {
    var img = null, file = null, info = window.TK.el("span", "note");
    var inp = window.TK.fileInput("image/*", false);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); })); box.appendChild(info);
    inp.addEventListener("change", function () { file = inp.files[0]; if (file) window.TK.loadImage(file).then(function (im) { img = im; info.textContent = file.name + " — " + im.width + "×" + im.height + (im.width < 64 || im.height < 64 ? " — small source: 16px previews will look soft." : ""); draw(); }); });
    var bg = window.TK.input("color", null, "#ffffff"); bg.style.height = "56px";
    box.appendChild(window.TK.field("Preview background", bg));
    var prev = window.TK.el("div", "result"); prev.hidden = false; box.appendChild(prev);
    function draw() {
      prev.innerHTML = "";
      if (!img) { prev.innerHTML = "<p class='note'>Choose an image (ideally a square PNG, 512×512 or larger) to preview it as a favicon.</p>"; return; }
      var sizes = [["Browser tab", 16], ["Bookmark bar", 32], ["Address bar / shortcut", 48], ["Apple touch icon", 180]];
      var wrap = window.TK.el("div", "");
      wrap.style.background = bg.value; wrap.style.padding = "14px"; wrap.style.borderRadius = "10px";
      sizes.forEach(function (s) {
        var row = window.TK.el("div", "actions"); row.style.alignItems = "center"; row.style.marginBottom = "10px";
        var c = document.createElement("canvas"); c.width = s[1]; c.height = s[1];
        c.style.width = s[1] + "px"; c.style.height = s[1] + "px"; c.style.imageRendering = s[1] <= 32 ? "auto" : "auto";
        c.style.border = "1px solid var(--border)"; c.style.borderRadius = s[1] >= 180 ? "22%" : "4px";
        c.getContext("2d").drawImage(img, 0, 0, s[1], s[1]);
        row.appendChild(c);
        row.appendChild(window.TK.el("b", "", s[0] + " — " + s[1] + "×" + s[1]));
        wrap.appendChild(row);
      });
      prev.appendChild(wrap);
      var tab = window.TK.el("div", "actions");
      tab.appendChild(window.TK.el("span", "note", "Fake browser tab:"));
      var tabBox = window.TK.el("span", "");
      tabBox.style.cssText = "display:inline-flex;align-items:center;gap:6px;background:var(--surface);border:1px solid var(--border);border-radius:8px 8px 0 0;padding:6px 12px;font-size:13px;font-weight:600";
      var tc = document.createElement("canvas"); tc.width = 16; tc.height = 16; tc.style.width = "16px"; tc.style.height = "16px";
      tc.getContext("2d").drawImage(img, 0, 0, 16, 16);
      tabBox.appendChild(tc); tabBox.appendChild(window.TK.el("span", "", "My Site"));
      tab.appendChild(tabBox); prev.appendChild(tab);
    }
    bg.addEventListener("input", draw);
    box.appendChild(window.TK.button("Download 32×32 PNG", "btn-primary", async function () {
      if (!img) return window.TK.toast(window.t("needFile"));
      var c = document.createElement("canvas"); c.width = 32; c.height = 32;
      c.getContext("2d").drawImage(img, 0, 0, 32, 32);
      window.TK.downloadBlob(await window.TK.canvasToBlob(c, "image/png"), "favicon-32.png");
    }));
    box.appendChild(window.TK.button("Download 180×180 PNG", "", async function () {
      if (!img) return window.TK.toast(window.t("needFile"));
      var c = document.createElement("canvas"); c.width = 180; c.height = 180;
      c.getContext("2d").drawImage(img, 0, 0, 180, 180);
      window.TK.downloadBlob(await window.TK.canvasToBlob(c, "image/png"), "apple-touch-icon.png");
    }));
    box.appendChild(window.TK.note("Tip: start from a square image (512×512 is ideal). A wide or tall source is squashed to a square here, exactly as browsers do with favicons."));
    draw();
  });
})();

/* Batch 4 — Design: border-radius generator + CSS keyframes animation generator. */
"use strict";
(function () {
  registerTool("border-radius-generator", function (box) {
    var uniform = window.TK.input("range", null, 16); uniform.min = 0; uniform.max = 100;
    var tl = window.TK.input("number", "Top-left", "16"); tl.min = 0; tl.max = 200;
    var tr = window.TK.input("number", "Top-right", "16"); tr.min = 0; tr.max = 200;
    var br = window.TK.input("number", "Bottom-right", "16"); br.min = 0; br.max = 200;
    var bl = window.TK.input("number", "Bottom-left", "16"); bl.min = 0; bl.max = 200;
    var bg = window.TK.input("color", null, "#4f46e5"); bg.style.height = "56px";
    var link = window.TK.input("checkbox"); link.checked = true;
    box.appendChild(window.TK.field("All corners at once (px)", uniform));
    box.appendChild(window.TK.field("Link all four corners (edit one = edit all)", link));
    var g = window.TK.el("div", "row2");
    g.appendChild(window.TK.field("Top-left (px)", tl)); g.appendChild(window.TK.field("Top-right (px)", tr)); box.appendChild(g);
    g = window.TK.el("div", "row2");
    g.appendChild(window.TK.field("Bottom-right (px)", br)); g.appendChild(window.TK.field("Bottom-left (px)", bl)); box.appendChild(g);
    box.appendChild(window.TK.field("Preview background", bg));
    var prev = window.TK.el("div", "result"); prev.hidden = false; box.appendChild(prev);
    var cssOut = window.TK.textarea(3, ""); cssOut.readOnly = true; box.appendChild(window.TK.field("CSS", cssOut));
    box.appendChild(window.TK.button(window.t("copy") + " CSS", "btn-primary", function () { window.TK.copyText(cssOut.value); }));
    function update(fromUniform) {
      if (link.checked && fromUniform) { var v = uniform.value; tl.value = v; tr.value = v; br.value = v; bl.value = v; }
      var a = parseInt(tl.value, 10) || 0, b = parseInt(tr.value, 10) || 0, c = parseInt(br.value, 10) || 0, d = parseInt(bl.value, 10) || 0;
      var css = (a === b && b === c && c === d) ? "border-radius: " + a + "px;" : "border-radius: " + a + "px " + b + "px " + c + "px " + d + "px;";
      cssOut.value = css + "\n/* top-left, top-right, bottom-right, bottom-left */";
      prev.innerHTML = "<div style='background:" + bg.value + ";color:#fff;font-weight:700;display:flex;align-items:center;justify-content:center;height:150px;border-radius:" + a + "px " + b + "px " + c + "px " + d + "px;'>Your box</div>" +
        "<p class='note'>Corners: " + a + " / " + b + " / " + c + " / " + d + " px. Values above half the box size are clipped by the browser into an ellipse — that is normal CSS behaviour.</p>";
    }
    uniform.addEventListener("input", function () { update(true); });
    [tl, tr, br, bl, bg].forEach(function (e) { e.addEventListener("input", function () { update(false); }); });
    link.addEventListener("change", function () { if (link.checked) update(true); });
    update(true);
  });
  var PRESETS = {
    fadeIn: { name: "Fade in", from: "opacity: 0;", to: "opacity: 1;" },
    slideUp: { name: "Slide up", from: "opacity: 0; transform: translateY(24px);", to: "opacity: 1; transform: translateY(0);" },
    slideDown: { name: "Slide down", from: "opacity: 0; transform: translateY(-24px);", to: "opacity: 1; transform: translateY(0);" },
    zoomIn: { name: "Zoom in", from: "opacity: 0; transform: scale(0.6);", to: "opacity: 1; transform: scale(1);" },
    bounce: { name: "Bounce", from: "transform: translateY(0);", mid: "transform: translateY(-18px);", to: "transform: translateY(0);" },
    spin: { name: "Spin", from: "transform: rotate(0deg);", to: "transform: rotate(360deg);" },
    pulse: { name: "Pulse", from: "transform: scale(1); opacity: 1;", mid: "transform: scale(1.12); opacity: 0.75;", to: "transform: scale(1); opacity: 1;" },
    shake: { name: "Shake", from: "transform: translateX(0);", mid: "transform: translateX(-8px);", to: "transform: translateX(8px);" }
  };
  registerTool("keyframes-generator", function (box) {
    var preset = document.createElement("select"); preset.className = "input";
    Object.keys(PRESETS).forEach(function (k) { var o = document.createElement("option"); o.value = k; o.textContent = PRESETS[k].name; preset.appendChild(o); });
    var name = window.TK.input("text", "Animation name", "myAnimation");
    var dur = window.TK.input("number", "Duration (seconds)", "1"); dur.min = 0.1; dur.max = 10; dur.step = 0.1;
    var easing = document.createElement("select"); easing.className = "input";
    ["ease", "ease-in", "ease-out", "ease-in-out", "linear"].forEach(function (e) { var o = document.createElement("option"); o.value = e; o.textContent = e; easing.appendChild(o); });
    var iter = document.createElement("select"); iter.className = "input";
    [["1", "Once"], ["2", "Twice"], ["3", "3 times"], ["infinite", "Infinite (loop)"]].forEach(function (p) { var o = document.createElement("option"); o.value = p[0]; o.textContent = p[1]; iter.appendChild(o); });
    var delay = window.TK.input("number", "Delay (seconds)", "0"); delay.min = 0; delay.max = 5; delay.step = 0.1;
    var g = window.TK.el("div", "row2");
    g.appendChild(window.TK.field("Preset", preset)); g.appendChild(window.TK.field("Animation name", name)); box.appendChild(g);
    g = window.TK.el("div", "row2");
    g.appendChild(window.TK.field("Duration (s)", dur)); g.appendChild(window.TK.field("Easing", easing)); box.appendChild(g);
    g = window.TK.el("div", "row2");
    g.appendChild(window.TK.field("Repeat", iter)); g.appendChild(window.TK.field("Delay (s)", delay)); box.appendChild(g);
    var stage = window.TK.el("div", "result"); stage.hidden = false; box.appendChild(stage);
    var cssOut = window.TK.textarea(7, ""); cssOut.readOnly = true; box.appendChild(window.TK.field("CSS", cssOut));
    var row = window.TK.el("div", "actions");
    row.appendChild(window.TK.button("▶ Replay animation", "btn-primary", function () { update(); }));
    row.appendChild(window.TK.button(window.t("copy") + " CSS", "", function () { window.TK.copyText(cssOut.value); }));
    box.appendChild(row);
    box.appendChild(window.TK.note("The preview runs the animation live in this page. Paste the CSS into your stylesheet, then add the class to any element. Infinite loops keep running in the preview — switch the preset or press Replay to restart."));
    function update() {
      var p = PRESETS[preset.value] || PRESETS.fadeIn;
      var animName = (name.value || "myAnimation").replace(/[^a-zA-Z0-9_-]/g, "") || "myAnimation";
      var d = parseFloat(dur.value) || 1, dl = parseFloat(delay.value) || 0;
      var mid = p.mid ? "\n  50% { " + p.mid + " }" : "";
      cssOut.value = "@keyframes " + animName + " {\n  from { " + p.from + " }\n" + (mid ? "  50% { " + p.mid + " }\n" : "") + "  to { " + p.to + " }\n}\n\n.animated {\n  animation: " + animName + " " + d + "s " + easing.value + " " + dl + "s " + iter.value + ";\n}";
      var styleId = "kf-preview-style";
      var old = document.getElementById(styleId);
      if (old) old.remove();
      var st = document.createElement("style"); st.id = styleId;
      st.textContent = "@keyframes " + animName + " { from { " + p.from + " }" + mid + " to { " + p.to + " } } .kf-demo { animation: " + animName + " " + d + "s " + easing.value + " " + dl + "s " + iter.value + "; }";
      document.head.appendChild(st);
      stage.innerHTML = "<div class='kf-demo' style='background:#4f46e5;color:#fff;font-weight:700;display:flex;align-items:center;justify-content:center;height:110px;border-radius:12px;'>Animated box — " + window.TK.escapeHtml(p.name) + "</div>";
    }
    [preset, name, dur, easing, iter, delay].forEach(function (e) { e.addEventListener("input", update); e.addEventListener("change", update); });
    update();
  });
})();

/* Batch 5 — Design: CSS Grid generator + colour-blindness simulator (approximate matrices). */
"use strict";
(function () {
  registerTool("grid-generator", function (box) {
    var cols = window.TK.input("number", "Columns", "3"); cols.min = 1; cols.max = 12;
    var rows = window.TK.input("number", "Rows", "2"); rows.min = 1; rows.max = 12;
    var gap = window.TK.input("number", "Gap (px)", "12"); gap.min = 0; gap.max = 64;
    var g = window.TK.el("div", "row3");
    g.appendChild(window.TK.field("Columns", cols)); g.appendChild(window.TK.field("Rows", rows)); g.appendChild(window.TK.field("Gap (px)", gap)); box.appendChild(g);
    var prev = window.TK.el("div", "result"); prev.hidden = false; box.appendChild(prev);
    var out = window.TK.textarea(5, "CSS output"); out.readOnly = true;
    box.appendChild(window.TK.field("CSS", out));
    function draw() {
      var c = Math.max(1, Math.min(12, parseInt(cols.value, 10) || 3));
      var r = Math.max(1, Math.min(12, parseInt(rows.value, 10) || 2));
      var gp = Math.max(0, parseInt(gap.value, 10) || 0);
      var grid = document.createElement("div");
      grid.style.display = "grid";
      grid.style.gridTemplateColumns = "repeat(" + c + ", 1fr)";
      grid.style.gridTemplateRows = "repeat(" + r + ", 1fr)";
      grid.style.gap = gp + "px";
      grid.style.minHeight = "180px";
      for (var i = 1; i <= c * r; i++) {
        var cell = document.createElement("div");
        cell.textContent = i;
        cell.style.cssText = "background:#e0e7ff;border:1px solid #818cf8;border-radius:6px;display:flex;align-items:center;justify-content:center;font-weight:700;color:#3730a3;min-height:44px;";
        grid.appendChild(cell);
      }
      prev.innerHTML = ""; prev.appendChild(grid);
      out.value = ".grid {\n  display: grid;\n  grid-template-columns: repeat(" + c + ", 1fr);\n  grid-template-rows: repeat(" + r + ", 1fr);\n  gap: " + gp + "px;\n}";
    }
    [cols, rows, gap].forEach(function (e) { e.addEventListener("input", draw); });
    box.appendChild(window.TK.button(window.t("copy") + " CSS", "btn-primary", function () { window.TK.copyText(out.value); }));
    box.appendChild(window.TK.note("Equal columns and rows (1fr each). For uneven layouts, edit the repeat() values in the CSS — e.g. grid-template-columns: 2fr 1fr;"));
    draw();
  });
  var CB_MATRICES = {
    protanopia: [0.567, 0.433, 0, 0.558, 0.442, 0, 0, 0.242, 0.758],
    deuteranopia: [0.625, 0.375, 0, 0.7, 0.3, 0, 0, 0.3, 0.7],
    tritanopia: [0.95, 0.05, 0, 0, 0.433, 0.567, 0, 0.475, 0.525],
    achromatopsia: [0.299, 0.587, 0.114, 0.299, 0.587, 0.114, 0.299, 0.587, 0.114]
  };
  registerTool("color-blindness", function (box) {
    var img = null, file = null, info = window.TK.el("span", "note");
    var inp = window.TK.fileInput("image/*", false);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); })); box.appendChild(info);
    inp.addEventListener("change", function () { file = inp.files[0]; if (file) window.TK.loadImage(file).then(function (im) { img = im; info.textContent = file.name + " — " + im.width + "×" + im.height; draw(); }); });
    var type = document.createElement("select"); type.className = "input";
    [["protanopia", "Protanopia (red-blind)"], ["deuteranopia", "Deuteranopia (green-blind)"], ["tritanopia", "Tritanopia (blue-blind)"], ["achromatopsia", "Achromatopsia (total colour blindness)"]].forEach(function (p) { var o = document.createElement("option"); o.value = p[0]; o.textContent = p[1]; type.appendChild(o); });
    box.appendChild(window.TK.field("Simulate", type));
    var wrap = window.TK.el("div", "row2"); box.appendChild(wrap);
    var cvOrig = document.createElement("canvas"); cvOrig.className = "preview";
    var cvSim = document.createElement("canvas"); cvSim.className = "preview";
    var l1 = window.TK.el("div", ""); l1.appendChild(window.TK.el("b", "", "Original")); l1.appendChild(cvOrig);
    var l2 = window.TK.el("div", ""); l2.appendChild(window.TK.el("b", "", "Simulated")); l2.appendChild(cvSim);
    wrap.appendChild(l1); wrap.appendChild(l2);
    function draw() {
      if (!img) return;
      [cvOrig, cvSim].forEach(function (cv) { cv.width = img.width; cv.height = img.height; });
      cvOrig.getContext("2d").drawImage(img, 0, 0);
      var ctx = cvSim.getContext("2d");
      ctx.drawImage(img, 0, 0);
      var d = ctx.getImageData(0, 0, cvSim.width, cvSim.height), px = d.data, m = CB_MATRICES[type.value];
      for (var i = 0; i < px.length; i += 4) {
        var r = px[i], g = px[i + 1], b = px[i + 2];
        px[i] = Math.max(0, Math.min(255, m[0] * r + m[1] * g + m[2] * b));
        px[i + 1] = Math.max(0, Math.min(255, m[3] * r + m[4] * g + m[5] * b));
        px[i + 2] = Math.max(0, Math.min(255, m[6] * r + m[7] * g + m[8] * b));
      }
      ctx.putImageData(d, 0, 0);
    }
    type.addEventListener("change", draw);
    box.appendChild(window.TK.button(window.t("download") + " simulated PNG", "btn-primary", async function () {
      if (!img) return window.TK.toast(window.t("needFile"));
      draw();
      window.TK.downloadBlob(await window.TK.canvasToBlob(cvSim, "image/png"), "colorblind-" + type.value + ".png");
    }));
    box.appendChild(window.TK.note("Approximate simulation: the colour matrices come from published research (Machado et al.), but real colour vision varies from person to person and screen to screen. Use it to catch bad colour choices, not as a medical test."));
  });
})();

/* Batch 6 — Design: flexbox generator + CSS pattern generator. */
"use strict";
(function () {
  registerTool("flexbox-generator", function (box) {
    function sel(opts) { var s = document.createElement("select"); s.className = "input"; opts.forEach(function (o) { var op = document.createElement("option"); op.value = o[0]; op.textContent = o[1]; s.appendChild(op); }); return s; }
    var dir = sel([["row", "row — left to right"], ["row-reverse", "row-reverse"], ["column", "column — top to bottom"], ["column-reverse", "column-reverse"]]);
    var wrap = sel([["nowrap", "nowrap"], ["wrap", "wrap"], ["wrap-reverse", "wrap-reverse"]]);
    var justify = sel([["flex-start", "flex-start"], ["flex-end", "flex-end"], ["center", "center"], ["space-between", "space-between"], ["space-around", "space-around"], ["space-evenly", "space-evenly"]]);
    var align = sel([["stretch", "stretch"], ["flex-start", "flex-start"], ["flex-end", "flex-end"], ["center", "center"], ["baseline", "baseline"]]);
    var gap = window.TK.input("number", "Gap px", "12"); gap.min = 0; gap.max = 64;
    var count = window.TK.input("number", "Items", "4"); count.min = 1; count.max = 8;
    var g = window.TK.el("div", "row3");
    g.appendChild(window.TK.field("Direction", dir)); g.appendChild(window.TK.field("Wrap", wrap)); g.appendChild(window.TK.field("Items", count)); box.appendChild(g);
    var g2 = window.TK.el("div", "row3");
    g2.appendChild(window.TK.field("Justify content", justify)); g2.appendChild(window.TK.field("Align items", align)); g2.appendChild(window.TK.field("Gap (px)", gap)); box.appendChild(g2);
    var preview = window.TK.el("div", "result"); preview.hidden = false; preview.style.minHeight = "160px"; box.appendChild(preview);
    var out = window.TK.el("pre", ""); var res = window.TK.resultBox(); res.appendChild(out); res.hidden = false; box.appendChild(res);
    function draw() {
      var n = Math.max(1, Math.min(8, parseInt(count.value, 10) || 4));
      var css = ".container {\n  display: flex;\n  flex-direction: " + dir.value + ";\n  flex-wrap: " + wrap.value + ";\n  justify-content: " + justify.value + ";\n  align-items: " + align.value + ";\n  gap: " + (parseInt(gap.value, 10) || 0) + "px;\n}";
      out.textContent = css;
      preview.innerHTML = "";
      var cont = window.TK.el("div", "");
      cont.style.cssText = "display:flex;flex-direction:" + dir.value + ";flex-wrap:" + wrap.value + ";justify-content:" + justify.value + ";align-items:" + align.value + ";gap:" + (parseInt(gap.value, 10) || 0) + "px;min-height:120px;border:1px dashed #999;border-radius:8px;padding:8px;";
      for (var i = 1; i <= n; i++) {
        var item = window.TK.el("div", "", String(i));
        item.style.cssText = "background:#4f46e5;color:#fff;border-radius:6px;padding:14px 18px;font-weight:700;";
        cont.appendChild(item);
      }
      preview.appendChild(cont);
    }
    [dir, wrap, justify, align, gap, count].forEach(function (e) { e.addEventListener("input", draw); e.addEventListener("change", draw); });
    draw();
    box.appendChild(window.TK.button(window.t("copy") + " CSS", "btn-primary", function () { window.TK.copyText(out.textContent); }));
  });
  registerTool("pattern-generator", function (box) {
    function sel(opts) { var s = document.createElement("select"); s.className = "input"; opts.forEach(function (o) { var op = document.createElement("option"); op.value = o[0]; op.textContent = o[1]; s.appendChild(op); }); return s; }
    var kind = sel([["stripes", "Stripes"], ["dots", "Dots"], ["checker", "Checkerboard"], ["grid", "Grid lines"]]);
    var c1 = window.TK.input("color", null, "#4f46e5"); var c2 = window.TK.input("color", null, "#ffffff");
    var size = window.TK.input("number", "Size px", "24"); size.min = 4; size.max = 120;
    var angle = window.TK.input("number", "Angle (stripes, °)", "45"); angle.min = 0; angle.max = 180;
    var g = window.TK.el("div", "row2");
    g.appendChild(window.TK.field("Pattern", kind)); g.appendChild(window.TK.field("Size (px)", size)); box.appendChild(g);
    var g2 = window.TK.el("div", "row3");
    g2.appendChild(window.TK.field("Colour 1", c1)); g2.appendChild(window.TK.field("Colour 2", c2)); g2.appendChild(window.TK.field("Angle (°)", angle)); box.appendChild(g2);
    var preview = window.TK.el("div", "result"); preview.hidden = false; preview.style.height = "160px"; box.appendChild(preview);
    var out = window.TK.el("pre", ""); var res = window.TK.resultBox(); res.appendChild(out); res.hidden = false; box.appendChild(res);
    function draw() {
      var s = Math.max(4, parseInt(size.value, 10) || 24), a = parseInt(angle.value, 10) || 0, bg = "";
      if (kind.value === "stripes") bg = "repeating-linear-gradient(" + a + "deg, " + c1.value + " 0 " + s + "px, " + c2.value + " " + s + "px " + (s * 2) + "px)";
      else if (kind.value === "dots") bg = "radial-gradient(circle, " + c1.value + " " + Math.max(1, Math.round(s / 4)) + "px, transparent " + (Math.round(s / 4) + 1) + "px) 0 0/" + s + "px " + s + "px";
      else if (kind.value === "checker") bg = "conic-gradient(" + c1.value + " 25%, " + c2.value + " 0 50%, " + c1.value + " 0 75%, " + c2.value + " 0) 0 0/" + s + "px " + s + "px";
      else bg = "linear-gradient(" + c1.value + " 1px, transparent 1px) 0 0/" + s + "px " + s + "px, linear-gradient(90deg, " + c1.value + " 1px, transparent 1px) 0 0/" + s + "px " + s + "px";
      preview.style.background = bg;
      preview.style.backgroundColor = c2.value;
      var css = ".pattern {\n  background-color: " + c2.value + ";\n  background-image: " + bg + ";\n}";
      out.textContent = css;
    }
    [kind, c1, c2, size, angle].forEach(function (e) { e.addEventListener("input", draw); e.addEventListener("change", draw); });
    draw();
    box.appendChild(window.TK.button(window.t("copy") + " CSS", "btn-primary", function () { window.TK.copyText(out.textContent); }));
    box.appendChild(window.TK.note("Pure CSS — no images. The preview is exactly the CSS shown, so what you copy is what you see."));
  });
})();

/* Batch 7 — Design: CSS transition generator + colour palette from image. */
"use strict";
(function () {
  registerTool("css-transition-generator", function (box) {
    var prop = document.createElement("select"); prop.className = "input";
    ["all", "opacity", "transform", "color", "background-color", "width"].forEach(function (p) { var o = document.createElement("option"); o.value = p; o.textContent = p; prop.appendChild(o); });
    var dur = window.TK.input("number", "Duration (ms)", 400); dur.min = 0; dur.max = 5000;
    var ease = document.createElement("select"); ease.className = "input";
    ["ease", "linear", "ease-in", "ease-out", "ease-in-out", "cubic-bezier(0.68, -0.55, 0.27, 1.55)"].forEach(function (e) { var o = document.createElement("option"); o.value = e; o.textContent = e; ease.appendChild(o); });
    var delay = window.TK.input("number", "Delay (ms)", 0); delay.min = 0; delay.max = 5000;
    var g = window.TK.el("div", "row3");
    g.appendChild(window.TK.field("Property", prop)); g.appendChild(window.TK.field("Duration (ms)", dur)); box.appendChild(g);
    var g2 = window.TK.el("div", "row3");
    g2.appendChild(window.TK.field("Easing", ease)); g2.appendChild(window.TK.field("Delay (ms)", delay)); box.appendChild(g2);
    var stage = window.TK.el("div", "preview");
    stage.style.cssText = "height:120px;display:flex;align-items:center;justify-content:center;background:#eef2ff;border-radius:8px;overflow:hidden;";
    var demo = window.TK.el("div", "", "Hover me");
    demo.style.cssText = "width:90px;height:90px;background:#4f46e5;color:#fff;display:flex;align-items:center;justify-content:center;border-radius:8px;cursor:pointer;";
    stage.appendChild(demo); box.appendChild(stage);
    var cssOut = window.TK.textarea(4, ""); cssOut.readOnly = true; box.appendChild(window.TK.field("CSS", cssOut));
    var on = false;
    function apply() {
      var t = "transition: " + prop.value + " " + (parseInt(dur.value, 10) || 0) + "ms " + ease.value + " " + (parseInt(delay.value, 10) || 0) + "ms;";
      demo.style.transition = prop.value + " " + (parseInt(dur.value, 10) || 0) + "ms " + ease.value + " " + (parseInt(delay.value, 10) || 0) + "ms";
      cssOut.value = ".animated {\n  " + t + "\n}";
    }
    function toggle() {
      on = !on;
      demo.style.opacity = on ? "0.35" : "1";
      demo.style.transform = on ? "translateX(60px) rotate(8deg) scale(0.85)" : "none";
      demo.style.backgroundColor = on ? "#db2777" : "#4f46e5";
      demo.style.width = on ? "140px" : "90px";
      demo.style.color = on ? "#fff" : "#fff";
    }
    demo.addEventListener("click", toggle);
    [prop, dur, ease, delay].forEach(function (e) { e.addEventListener("change", apply); e.addEventListener("input", apply); });
    apply();
    var row = window.TK.el("div", "actions");
    row.appendChild(window.TK.button("▶ Play transition", "btn-primary", toggle));
    row.appendChild(window.TK.button(window.t("copy"), "", function () { window.TK.copyText(cssOut.value); }));
    box.appendChild(row);
    box.appendChild(window.TK.note("Click the box (or Play) to flip it between its two states and watch the transition. The CSS shown is the transition declaration only — pair it with your own start/end styles."));
  });
  registerTool("palette-from-image", function (box) {
    var img = null, file = null, info = window.TK.el("span", "note");
    var inp = window.TK.fileInput("image/*", false);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); })); box.appendChild(info);
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    box.appendChild(window.TK.note("Samples the image on a small canvas (60×60) and counts the most common colours, grouped into buckets — the palette is an approximation, not an exact colour audit. Fully transparent pixels are ignored."));
    inp.addEventListener("change", function () {
      file = inp.files[0]; if (!file) return;
      window.TK.loadImage(file).then(function (im) {
        img = im;
        var c = document.createElement("canvas"); c.width = 60; c.height = 60;
        var ctx = c.getContext("2d"); ctx.drawImage(im, 0, 0, 60, 60);
        var d = ctx.getImageData(0, 0, 60, 60).data, buckets = {};
        for (var i = 0; i < d.length; i += 4) {
          if (d[i + 3] < 128) continue;
          var key = [Math.floor(d[i] / 32) * 32, Math.floor(d[i + 1] / 32) * 32, Math.floor(d[i + 2] / 32) * 32].join(",");
          buckets[key] = (buckets[key] || 0) + 1;
        }
        var top = Object.keys(buckets).sort(function (a, b) { return buckets[b] - buckets[a]; }).slice(0, 5);
        if (!top.length) { out.innerHTML = "<p class='note'>No opaque pixels found in this image.</p>"; out.hidden = false; return; }
        var html = "<p><b>Dominant colours</b> in " + window.TK.escapeHtml(file.name) + " (" + im.width + "×" + im.height + "):</p><div class='grid'>";
        top.forEach(function (k) {
          var rgb = k.split(",").map(Number);
          var hex = "#" + rgb.map(function (v) { return v.toString(16).padStart(2, "0"); }).join("");
          html += "<div class='card'><div style='height:48px;border-radius:6px;background:" + hex + "'></div><p><b>" + hex + "</b><br>rgb(" + rgb.join(", ") + ")<br>" + buckets[k] + " samples</p><button class='btn' data-hex='" + hex + "'>Copy HEX</button></div>";
        });
        out.innerHTML = html + "</div>"; out.hidden = false;
        out.querySelectorAll("[data-hex]").forEach(function (b) { b.addEventListener("click", function () { window.TK.copyText(b.getAttribute("data-hex"), b); }); });
        info.textContent = file.name + " — " + top.length + " colours found.";
      }).catch(function (e) { info.textContent = "Could not read this image: " + e.message; });
    });
  });
})();

/* Batch 8 — Design: CSS filter generator + CSS variable (design token) generator. */
"use strict";
(function () {
  /* Pure helper (also unit-tested): build a CSS filter string from slider values. */
  function b8FilterString(v) {
    var parts = [];
    if (v.blur) parts.push("blur(" + v.blur + "px)");
    if (v.brightness !== 100) parts.push("brightness(" + v.brightness + "%)");
    if (v.contrast !== 100) parts.push("contrast(" + v.contrast + "%)");
    if (v.grayscale) parts.push("grayscale(" + v.grayscale + "%)");
    if (v.sepia) parts.push("sepia(" + v.sepia + "%)");
    if (v.hue) parts.push("hue-rotate(" + v.hue + "deg)");
    if (v.saturate !== 100) parts.push("saturate(" + v.saturate + "%)");
    if (v.invert) parts.push("invert(" + v.invert + "%)");
    return parts.length ? parts.join(" ") : "none";
  }
  registerTool("css-filter-generator", function (box) {
    var img = null, info = window.TK.el("span", "note");
    var inp = window.TK.fileInput("image/*", false);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); })); box.appendChild(info);
    var preview = window.TK.el("div", "preview");
    preview.style.cssText = "min-height:180px;border-radius:10px;background:linear-gradient(135deg,#4f46e5,#ec4899,#f59e0b);display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;";
    preview.textContent = "Preview — upload an image, or use this gradient";
    box.appendChild(preview);
    var sliders = {};
    function slider(label, min, max, val, unit) {
      var s = window.TK.input("range", null, val); s.min = min; s.max = max; s.step = 1;
      var lab = window.TK.el("span", "field-label", label + ": " + val + unit);
      s.addEventListener("input", function () { lab.textContent = label + ": " + s.value + unit; apply(); });
      var wrap = window.TK.el("div", "field"); wrap.appendChild(lab); wrap.appendChild(s);
      return { el: s, wrap: wrap, lab: lab, label: label, unit: unit, get: function () { return +s.value; } };
    }
    var g = window.TK.el("div", "row2");
    sliders.blur = slider("Blur", 0, 20, 0, "px");
    sliders.brightness = slider("Brightness", 0, 200, 100, "%");
    sliders.contrast = slider("Contrast", 0, 200, 100, "%");
    sliders.grayscale = slider("Grayscale", 0, 100, 0, "%");
    sliders.sepia = slider("Sepia", 0, 100, 0, "%");
    sliders.hue = slider("Hue rotate", 0, 360, 0, "°");
    sliders.saturate = slider("Saturate", 0, 200, 100, "%");
    sliders.invert = slider("Invert", 0, 100, 0, "%");
    Object.keys(sliders).forEach(function (k) { g.appendChild(sliders[k].wrap); });
    box.appendChild(g);
    var out = window.TK.input("text", "filter: …", "none"); out.readOnly = true;
    box.appendChild(window.TK.field("CSS", out));
    function apply() {
      var v = {};
      Object.keys(sliders).forEach(function (k) { v[k] = sliders[k].get(); });
      var f = b8FilterString(v);
      preview.style.filter = f === "none" ? "" : f;
      out.value = "filter: " + f + ";";
    }
    inp.addEventListener("change", function () {
      var file = inp.files[0]; if (!file) return;
      window.TK.loadImage(file).then(function (im) {
        img = im;
        preview.style.background = "none";
        preview.innerHTML = "";
        var c = document.createElement("canvas");
        var scale = Math.min(1, 800 / Math.max(im.width, im.height));
        c.width = Math.round(im.width * scale); c.height = Math.round(im.height * scale);
        c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
        c.style.maxWidth = "100%"; c.style.borderRadius = "10px";
        preview.appendChild(c);
        info.textContent = file.name + " — " + im.width + "×" + im.height;
        apply();
      });
    });
    var row = window.TK.el("div", "actions");
    row.appendChild(window.TK.button(window.t("copy") + " CSS", "btn-primary", function () { window.TK.copyText(out.value); }));
    row.appendChild(window.TK.button("Reset", "", function () {
      Object.keys(sliders).forEach(function (k) {
        var def = (k === "brightness" || k === "contrast" || k === "saturate") ? 100 : 0;
        sliders[k].el.value = def;
        sliders[k].lab.textContent = sliders[k].label + ": " + def + sliders[k].unit;
      });
      apply();
    }));
    box.appendChild(row);
    box.appendChild(window.TK.note("The filter is applied live to the preview with CSS — the image file itself is not changed. Copy the CSS and use it on any <img> or element."));
    apply();
  });
  registerTool("css-variable-generator", function (box) {
    var rows = [];
    var list = window.TK.el("div", ""); box.appendChild(list);
    var out = window.TK.textarea(8, ""); out.readOnly = true; box.appendChild(window.TK.field(":root CSS", out));
    box.appendChild(window.TK.note("Design tokens: name your colours, spacing and radii once, then use var(--name) everywhere. Names are cleaned to --kebab-case automatically; colour values show a live swatch."));
    function addRow(name, value) {
      var wrap = window.TK.el("div", "row3");
      var n = window.TK.input("text", "--brand", name || "");
      var v = window.TK.input("text", "#4f46e5 or 16px", value || "");
      var sw = window.TK.el("span", "swatch", ""); sw.style.height = "34px"; sw.style.minWidth = "34px";
      wrap.appendChild(n); wrap.appendChild(v); wrap.appendChild(sw);
      var del = window.TK.button("✕", "", function () { rows = rows.filter(function (r) { return r.wrap !== wrap; }); wrap.remove(); generate(); });
      wrap.appendChild(del);
      list.appendChild(wrap);
      var r = { wrap: wrap, name: n, value: v, sw: sw };
      rows.push(r);
      [n, v].forEach(function (e) { e.addEventListener("input", generate); });
      generate();
    }
    function cleanName(s) {
      return s.trim().replace(/^--/, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
    }
    function generate() {
      var lines = [], used = {};
      rows.forEach(function (r) {
        var name = cleanName(r.name.value), val = r.value.value.trim();
        if (!name || !val || used[name]) return;
        used[name] = true;
        lines.push("  --" + name + ": " + val + ";");
        r.sw.style.background = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(val) ? val : "transparent";
        r.sw.textContent = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(val) ? "" : "—";
      });
      out.value = lines.length ? ":root {\n" + lines.join("\n") + "\n}" : "";
    }
    var row = window.TK.el("div", "actions");
    row.appendChild(window.TK.button("＋ Add token", "btn-primary", function () { addRow("", ""); }));
    row.appendChild(window.TK.button(window.t("copy") + " CSS", "", function () { if (out.value) window.TK.copyText(out.value); }));
    row.appendChild(window.TK.button(window.t("download") + " tokens.css", "", function () { if (out.value) window.TK.downloadText(out.value, "tokens.css", "text/css;charset=utf-8"); else window.TK.toast(window.t("needText")); }));
    box.appendChild(row);
    addRow("brand", "#4f46e5");
    addRow("accent", "#ec4899");
    addRow("spacing", "16px");
    addRow("radius", "10px");
  });
})();

/* Batch 9 — Design: gradient text generator + clip-path generator (fully client-side). */
"use strict";
(function () {
  registerTool("gradient-text-generator", function (box) {
    var textIn = window.TK.input("text", "Your text", "Utilix");
    box.appendChild(window.TK.field("Text", textIn));
    var c1 = window.TK.input("color", null, "#4f46e5");
    var c2 = window.TK.input("color", null, "#ec4899");
    var g = window.TK.el("div", "row2");
    g.appendChild(window.TK.field("Colour 1", c1)); g.appendChild(window.TK.field("Colour 2", c2)); box.appendChild(g);
    var angle = window.TK.input("range", null, "90"); angle.min = 0; angle.max = 360;
    var angleLab = window.TK.el("b", "", "90°");
    box.appendChild(window.TK.field("Angle", angle)); box.appendChild(angleLab);
    var size = window.TK.input("range", null, "48"); size.min = 16; size.max = 120;
    var sizeLab = window.TK.el("b", "", "48 px");
    box.appendChild(window.TK.field("Font size", size)); box.appendChild(sizeLab);
    var prev = window.TK.el("div", "result"); prev.hidden = false; prev.style.textAlign = "center"; prev.style.padding = "28px 12px"; prev.style.overflowWrap = "break-word"; box.appendChild(prev);
    var cssOut = window.TK.textarea(5, ""); cssOut.readOnly = true; box.appendChild(window.TK.field("CSS", cssOut));
    box.appendChild(window.TK.note("The preview uses background-clip: text, which works in all modern browsers. The text itself stays real text (selectable, readable by screen readers) — only its paint is a gradient."));
    function render() {
      var a = parseInt(angle.value, 10) || 0, s = parseInt(size.value, 10) || 48;
      angleLab.textContent = a + "°"; sizeLab.textContent = s + " px";
      var grad = "linear-gradient(" + a + "deg, " + c1.value + ", " + c2.value + ")";
      prev.innerHTML = "";
      var span = window.TK.el("span", "", textIn.value || "Gradient text");
      span.style.background = grad;
      span.style.webkitBackgroundClip = "text";
      span.style.backgroundClip = "text";
      span.style.color = "transparent";
      span.style.fontSize = s + "px";
      span.style.fontWeight = "800";
      prev.appendChild(span);
      cssOut.value = "background: " + grad + ";\n-webkit-background-clip: text;\nbackground-clip: text;\ncolor: transparent;";
    }
    [textIn, c1, c2, angle, size].forEach(function (e) { e.addEventListener("input", render); });
    render();
    box.appendChild(window.TK.button("Copy CSS", "btn-primary", function () { window.TK.copyText(cssOut.value); }));
  });
  registerTool("clippath-generator", function (box) {
    var shape = document.createElement("select"); shape.className = "input";
    [
      ["circle", "Circle"], ["ellipse", "Ellipse"], ["triangle", "Triangle"],
      ["diamond", "Diamond (rhombus)"], ["pentagon", "Pentagon"], ["hexagon", "Hexagon"],
      ["trapezoid", "Trapezoid"], ["arrow", "Arrow (right)"]
    ].forEach(function (o) { var el = document.createElement("option"); el.value = o[0]; el.textContent = o[1]; shape.appendChild(el); });
    box.appendChild(window.TK.field("Shape", shape));
    var sizeIn = window.TK.input("range", null, "70"); sizeIn.min = 10; sizeIn.max = 100;
    var sizeLab = window.TK.el("b", "", "70%");
    box.appendChild(window.TK.field("Size", sizeIn)); box.appendChild(sizeLab);
    var xIn = window.TK.input("range", null, "50"); xIn.min = 0; xIn.max = 100;
    var xLab = window.TK.el("b", "", "50%");
    box.appendChild(window.TK.field("Centre X", xIn)); box.appendChild(xLab);
    var yIn = window.TK.input("range", null, "50"); yIn.min = 0; yIn.max = 100;
    var yLab = window.TK.el("b", "", "50%");
    box.appendChild(window.TK.field("Centre Y", yIn)); box.appendChild(yLab);
    var prev = window.TK.el("div", "result"); prev.hidden = false; prev.style.textAlign = "center"; prev.style.padding = "16px"; box.appendChild(prev);
    var cssOut = window.TK.textarea(3, ""); cssOut.readOnly = true; box.appendChild(window.TK.field("CSS", cssOut));
    box.appendChild(window.TK.note("clip-path is pure CSS — the element is clipped visually, its box and layout stay the same. Works in all modern browsers; the shape sliders only affect circles and ellipses."));
    var POLY = {
      triangle: "polygon(50% 0%, 0% 100%, 100% 100%)",
      diamond: "polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)",
      pentagon: "polygon(50% 0%, 100% 38%, 81% 100%, 19% 100%, 0% 38%)",
      hexagon: "polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)",
      trapezoid: "polygon(20% 0%, 80% 0%, 100% 100%, 0% 100%)",
      arrow: "polygon(0% 20%, 60% 20%, 60% 0%, 100% 50%, 60% 100%, 60% 80%, 0% 80%)"
    };
    function render() {
      var s = parseInt(sizeIn.value, 10) || 70, x = parseInt(xIn.value, 10) || 50, y = parseInt(yIn.value, 10) || 50;
      sizeLab.textContent = s + "%"; xLab.textContent = x + "%"; yLab.textContent = y + "%";
      var clip;
      if (shape.value === "circle") clip = "circle(" + s + "% at " + x + "% " + y + "%)";
      else if (shape.value === "ellipse") clip = "ellipse(" + s + "% " + Math.round(s * 0.7) + "% at " + x + "% " + y + "%)";
      else clip = POLY[shape.value];
      prev.innerHTML = "";
      var demo = window.TK.el("div", "");
      demo.style.width = "260px"; demo.style.height = "180px"; demo.style.margin = "0 auto";
      demo.style.background = "linear-gradient(135deg, #4f46e5, #ec4899)";
      demo.style.clipPath = clip;
      demo.style.display = "flex"; demo.style.alignItems = "center"; demo.style.justifyContent = "center";
      demo.style.color = "#fff"; demo.style.fontWeight = "700";
      demo.textContent = shape.options[shape.selectedIndex].textContent;
      prev.appendChild(demo);
      cssOut.value = "clip-path: " + clip + ";";
    }
    [shape, sizeIn, xIn, yIn].forEach(function (e) { e.addEventListener("input", render); });
    shape.addEventListener("change", render);
    render();
    box.appendChild(window.TK.button("Copy CSS", "btn-primary", function () { window.TK.copyText(cssOut.value); }));
  });
})();
