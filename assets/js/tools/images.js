/* Images tools — canvas-based, fully client-side. */
"use strict";
(function () {
  function fileRow(box, onFile) {
    var inp = window.TK.fileInput("image/*", false);
    var btn = window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); });
    inp.addEventListener("change", function () { if (inp.files[0]) onFile(inp.files[0]); });
    var row = window.TK.el("div", "actions"); row.appendChild(btn);
    var info = window.TK.el("span", "note"); row.appendChild(info); box.appendChild(row); return info;
  }
  registerTool("image-compressor", function (box) {
    var img = null, file = null, info = fileRow(box, function (f) { file = f; window.TK.loadImage(f).then(function (im) { img = im; preview(); }); });
    var q = window.TK.input("range", null, 80); q.min = 10; q.max = 95;
    var w = window.TK.input("number", "Max width px (optional)", ""); w.placeholder = "Max width px — leave empty to keep original";
    var fmt = document.createElement("select"); fmt.className = "input"; ["image/jpeg", "image/png", "image/webp"].forEach(function (m) { var o = document.createElement("option"); o.value = m; o.textContent = m; fmt.appendChild(o); });
    box.appendChild(window.TK.field("Quality (%)", q)); box.appendChild(window.TK.field("Max width", w)); box.appendChild(window.TK.field("Output format", fmt));
    var prev = window.TK.el("div", "result"); box.appendChild(prev);
    var dl = window.TK.button(window.t("download"), "btn-primary", async function () {
      if (!img) return window.TK.toast(window.t("needFile"));
      var c = document.createElement("canvas"), mw = parseInt(w.value, 10);
      var scale = mw && img.width > mw ? mw / img.width : 1;
      c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      var blob = await window.TK.canvasToBlob(c, fmt.value, q.value / 100);
      var ext = fmt.value.split("/")[1]; window.TK.downloadBlob(blob, "compressed." + ext);
    }); box.appendChild(dl);
    function preview() {
      info.textContent = file.name + " — " + window.TK.fmtBytes(file.size) + " — " + img.width + "×" + img.height;
      prev.hidden = false; prev.innerHTML = "";
      var c = document.createElement("canvas"); c.className = "preview";
      var s = Math.min(1, 520 / img.width); c.width = img.width * s; c.height = img.height * s;
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); prev.appendChild(c);
    }
  });
  registerTool("image-converter", function (box) {
    var img = null, file = null, info = fileRow(box, function (f) { file = f; window.TK.loadImage(f).then(function (im) { img = im; info.textContent = f.name + " — " + window.TK.fmtBytes(f.size); }); });
    var fmt = document.createElement("select"); fmt.className = "input";
    [["image/png", "PNG"], ["image/jpeg", "JPEG"], ["image/webp", "WebP"]].forEach(function (p) { var o = document.createElement("option"); o.value = p[0]; o.textContent = p[1]; fmt.appendChild(o); });
    box.appendChild(window.TK.field("Convert to", fmt));
    box.appendChild(window.TK.note("JPEG/WebP do not keep transparency — transparent areas become white. PNG keeps it."));
    box.appendChild(window.TK.button(window.t("download"), "btn-primary", async function () {
      if (!img) return window.TK.toast(window.t("needFile"));
      var c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
      var ctx = c.getContext("2d"); if (fmt.value !== "image/png") { ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height); }
      ctx.drawImage(img, 0, 0);
      var blob = await window.TK.canvasToBlob(c, fmt.value, 0.92);
      window.TK.downloadBlob(blob, "converted." + fmt.value.split("/")[1]);
    }));
  });
})();

/* Batch 2 — Images: resizer + rotate/flip. */
"use strict";
(function () {
  registerTool("image-resizer", function (box) {
    var img = null, file = null, info = window.TK.el("span", "note");
    var inp = window.TK.fileInput("image/*", false);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); })); box.appendChild(info);
    inp.addEventListener("change", function () { file = inp.files[0]; if (!file) return; window.TK.loadImage(file).then(function (im) { img = im; info.textContent = file.name + " — " + im.width + "×" + im.height; w.value = im.width; h.value = im.height; }); });
    var w = window.TK.input("number", "Width px", "800"); w.min = 1; w.max = 8000;
    var h = window.TK.input("number", "Height px", "600"); h.min = 1; h.max = 8000;
    var lock = window.TK.input("checkbox"); lock.checked = true;
    var fmt = document.createElement("select"); fmt.className = "input";
    [["image/png", "PNG"], ["image/jpeg", "JPEG"], ["image/webp", "WebP"]].forEach(function (p) { var o = document.createElement("option"); o.value = p[0]; o.textContent = p[1]; fmt.appendChild(o); });
    var g = window.TK.el("div", "row2"); g.appendChild(window.TK.field("Width (px)", w)); g.appendChild(window.TK.field("Height (px)", h)); box.appendChild(g);
    box.appendChild(window.TK.field("Keep aspect ratio", lock)); box.appendChild(window.TK.field("Output format", fmt));
    w.addEventListener("input", function () { if (lock.checked && img) h.value = Math.max(1, Math.round(w.value * img.height / img.width)); });
    h.addEventListener("input", function () { if (lock.checked && img) w.value = Math.max(1, Math.round(h.value * img.width / img.height)); });
    box.appendChild(window.TK.button(window.t("download"), "btn-primary", async function () {
      if (!img) return window.TK.toast(window.t("needFile"));
      var tw = Math.max(1, parseInt(w.value, 10) || img.width), th = Math.max(1, parseInt(h.value, 10) || img.height);
      var c = document.createElement("canvas"); c.width = tw; c.height = th;
      var ctx = c.getContext("2d"); if (fmt.value !== "image/png") { ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, tw, th); }
      ctx.drawImage(img, 0, 0, tw, th);
      var blob = await window.TK.canvasToBlob(c, fmt.value, 0.92);
      window.TK.downloadBlob(blob, "resized-" + tw + "x" + th + "." + fmt.value.split("/")[1]);
    }));
  });
  registerTool("image-rotate-flip", function (box) {
    var img = null, file = null, info = window.TK.el("span", "note");
    var angle = 0, flipH = false, flipV = false;
    var inp = window.TK.fileInput("image/*", false);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); })); box.appendChild(info);
    var cv = document.createElement("canvas"); cv.className = "preview"; box.appendChild(cv);
    function draw() {
      if (!img) return;
      var swap = angle % 180 !== 0;
      cv.width = swap ? img.height : img.width; cv.height = swap ? img.width : img.height;
      var ctx = cv.getContext("2d");
      ctx.save(); ctx.translate(cv.width / 2, cv.height / 2); ctx.rotate(angle * Math.PI / 180); ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
      ctx.drawImage(img, -img.width / 2, -img.height / 2); ctx.restore();
      info.textContent = (file ? file.name + " — " : "") + img.width + "×" + img.height + " — rotate " + angle + "°" + (flipH ? " · flip H" : "") + (flipV ? " · flip V" : "");
    }
    inp.addEventListener("change", function () { file = inp.files[0]; if (!file) return; angle = 0; flipH = false; flipV = false; window.TK.loadImage(file).then(function (im) { img = im; draw(); }); });
    var row = window.TK.el("div", "actions");
    row.appendChild(window.TK.button("↻ 90°", "", function () { angle = (angle + 90) % 360; draw(); }));
    row.appendChild(window.TK.button("↻ 180°", "", function () { angle = (angle + 180) % 360; draw(); }));
    row.appendChild(window.TK.button("↺ 90°", "", function () { angle = (angle + 270) % 360; draw(); }));
    row.appendChild(window.TK.button("Flip horizontal", "", function () { flipH = !flipH; draw(); }));
    row.appendChild(window.TK.button("Flip vertical", "", function () { flipV = !flipV; draw(); }));
    box.appendChild(row);
    box.appendChild(window.TK.button(window.t("download"), "btn-primary", async function () {
      if (!img) return window.TK.toast(window.t("needFile"));
      var blob = await window.TK.canvasToBlob(cv, "image/png");
      window.TK.downloadBlob(blob, "rotated.png");
    }));
  });
})();

/* Batch 3 — Images: watermark + EXIF viewer (pure client-side parsing). */
"use strict";
(function () {
  registerTool("image-watermark", function (box) {
    var img = null, logo = null, file = null, info = window.TK.el("span", "note");
    var inp = window.TK.fileInput("image/*", false);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); })); box.appendChild(info);
    inp.addEventListener("change", function () { file = inp.files[0]; if (file) window.TK.loadImage(file).then(function (im) { img = im; info.textContent = file.name + " — " + im.width + "×" + im.height; draw(); }); });
    var text = window.TK.input("text", "Watermark text", "© Utilix");
    var size = window.TK.input("range", null, 5); size.min = 1; size.max = 15;
    var opacity = window.TK.input("range", null, 60); opacity.min = 5; opacity.max = 100;
    var pos = document.createElement("select"); pos.className = "input";
    [["br", "Bottom right"], ["bl", "Bottom left"], ["tr", "Top right"], ["tl", "Top left"], ["center", "Centre"], ["tile", "Tiled across the image"]].forEach(function (p) { var o = document.createElement("option"); o.value = p[0]; o.textContent = p[1]; pos.appendChild(o); });
    var mode = document.createElement("select"); mode.className = "input";
    [["text", "Text watermark"], ["logo", "Logo image watermark"]].forEach(function (p) { var o = document.createElement("option"); o.value = p[0]; o.textContent = p[1]; mode.appendChild(o); });
    var logoInp = window.TK.fileInput("image/*", false);
    var logoBtn = window.TK.button("Choose logo image", "", function () { logoInp.click(); });
    logoInp.addEventListener("change", function () { if (logoInp.files[0]) window.TK.loadImage(logoInp.files[0]).then(function (im) { logo = im; draw(); }); });
    var g = window.TK.el("div", "row2");
    g.appendChild(window.TK.field("Watermark type", mode)); g.appendChild(window.TK.field("Position", pos)); box.appendChild(g);
    box.appendChild(window.TK.field("Watermark text", text));
    var g2 = window.TK.el("div", "row2");
    g2.appendChild(window.TK.field("Text size (% of image width)", size)); g2.appendChild(window.TK.field("Opacity (%)", opacity)); box.appendChild(g2);
    box.appendChild(logoBtn);
    var cv = document.createElement("canvas"); cv.className = "preview"; box.appendChild(cv);
    function draw() {
      if (!img) return;
      cv.width = img.width; cv.height = img.height;
      var ctx = cv.getContext("2d"); ctx.drawImage(img, 0, 0);
      ctx.globalAlpha = (parseInt(opacity.value, 10) || 60) / 100;
      var m = 20;
      if (mode.value === "logo" && logo) {
        var lw = img.width * 0.22, lh = logo.height * (lw / logo.width);
        var x = 0, y = 0;
        if (pos.value === "br") { x = img.width - lw - m; y = img.height - lh - m; }
        else if (pos.value === "bl") { x = m; y = img.height - lh - m; }
        else if (pos.value === "tr") { x = img.width - lw - m; y = m; }
        else if (pos.value === "tl") { x = m; y = m; }
        else if (pos.value === "center") { x = (img.width - lw) / 2; y = (img.height - lh) / 2; }
        else { for (var yy = 0; yy < img.height; yy += lh + 60) for (var xx = 0; xx < img.width; xx += lw + 60) ctx.drawImage(logo, xx, yy, lw, lh); }
        if (pos.value !== "tile") ctx.drawImage(logo, x, y, lw, lh);
      } else {
        var fs = Math.max(10, Math.round(img.width * (parseInt(size.value, 10) || 5) / 100));
        ctx.font = "700 " + fs + "px sans-serif"; ctx.fillStyle = "#ffffff";
        ctx.shadowColor = "rgba(0,0,0,.6)"; ctx.shadowBlur = 6;
        var t = text.value || "";
        function place(x, y) { ctx.fillText(t, x, y); }
        var w = ctx.measureText(t).width;
        if (pos.value === "br") place(img.width - w - m, img.height - m);
        else if (pos.value === "bl") place(m, img.height - m);
        else if (pos.value === "tr") place(img.width - w - m, m + fs);
        else if (pos.value === "tl") place(m, m + fs);
        else if (pos.value === "center") { ctx.textAlign = "center"; place(img.width / 2, img.height / 2); ctx.textAlign = "left"; }
        else { var step = w + 80; for (var ry = fs + 40; ry < img.height; ry += fs + 90) for (var rx = 20; rx < img.width; rx += step) ctx.fillText(t, rx, ry); }
      }
      ctx.globalAlpha = 1; ctx.shadowBlur = 0;
    }
    [text, size, opacity, pos, mode].forEach(function (e) { e.addEventListener("input", draw); e.addEventListener("change", draw); });
    box.appendChild(window.TK.button(window.t("download"), "btn-primary", async function () {
      if (!img) return window.TK.toast(window.t("needFile"));
      draw();
      var blob = await window.TK.canvasToBlob(cv, "image/png");
      window.TK.downloadBlob(blob, "watermarked.png");
    }));
    box.appendChild(window.TK.note("The watermark is drawn into the pixels and exported as PNG. For a logo, pick a PNG with transparency for the cleanest result."));
  });
  /* --- Minimal EXIF reader: JPEG APP1 → TIFF IFD0 / ExifIFD / GPS IFD. --- */
  var EXIF_TAGS = { 271: "Camera make", 272: "Camera model", 274: "Orientation", 282: "X resolution", 283: "Y resolution", 296: "Resolution unit", 306: "Date & time", 315: "Artist", 33432: "Copyright", 33434: "Exposure time", 33437: "F-number", 34850: "Exposure program", 34855: "ISO speed", 36864: "Exif version", 36867: "Date taken (original)", 36868: "Date digitized", 37377: "Shutter speed (APEX)", 37378: "Aperture (APEX)", 37386: "Focal length", 37510: "User comment", 40961: "Colour space", 40962: "Pixel width", 40963: "Pixel height" };
  function readAscii(view, off, len) { var s = ""; for (var i = 0; i < len; i++) { var c = view.getUint8(off + i); if (c === 0) break; s += String.fromCharCode(c); } return s; }
  function readValue(view, type, count, valOff, le) {
    if (type === 2) return readAscii(view, valOff, count);
    if (type === 3) { var a = []; for (var i = 0; i < count; i++) a.push(view.getUint16(valOff + i * 2, le)); return a.length === 1 ? a[0] : a.join(", "); }
    if (type === 4) { var b = []; for (var j = 0; j < count; j++) b.push(view.getUint32(valOff + j * 4, le)); return b.length === 1 ? b[0] : b.join(", "); }
    if (type === 5 || type === 10) {
      var r = []; for (var k = 0; k < count; k++) { var n = view.getUint32(valOff + k * 8, le), d = view.getUint32(valOff + k * 8 + 4, le); r.push(d ? (n / d) : 0); }
      return r.length === 1 ? r[0] : r.join(", ");
    }
    if (type === 1 || type === 7) { var c2 = []; for (var m = 0; m < count; m++) c2.push(view.getUint8(valOff + m)); return c2.length === 1 ? c2[0] : c2.join(", "); }
    if (type === 9) { var s2 = []; for (var n2 = 0; n2 < count; n2++) s2.push(view.getInt32(valOff + n2 * 4, le)); return s2.length === 1 ? s2[0] : s2.join(", "); }
    return "(type " + type + ")";
  }
  function readIFD(view, tiffStart, ifdOff, le, out) {
    var n = view.getUint16(tiffStart + ifdOff, le), exifPtr = null, gpsPtr = null;
    for (var i = 0; i < n; i++) {
      var e = tiffStart + ifdOff + 2 + i * 12, tag = view.getUint16(e, le), type = view.getUint16(e + 2, le), count = view.getUint32(e + 4, le);
      var size = ({ 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 7: 1, 9: 4, 10: 8 })[type] || 1, total = size * count;
      var valOff = total <= 4 ? e + 8 : tiffStart + view.getUint32(e + 8, le);
      if (tag === 34665) { exifPtr = view.getUint32(e + 8, le); continue; }
      if (tag === 34853) { gpsPtr = view.getUint32(e + 8, le); continue; }
      var label = EXIF_TAGS[tag] || ("Tag 0x" + tag.toString(16));
      var v = readValue(view, type, count, valOff, le);
      out.push([label, typeof v === "number" ? Math.round(v * 1000) / 1000 : String(v)]);
    }
    if (exifPtr != null) readIFD(view, tiffStart, exifPtr, le, out);
    if (gpsPtr != null) {
      var gps = [];
      var gn = view.getUint16(tiffStart + gpsPtr, le);
      var lat = null, lon = null, latRef = "N", lonRef = "E";
      for (var j = 0; j < gn; j++) {
        var ge = tiffStart + gpsPtr + 2 + j * 12, gtag = view.getUint16(ge, le), gtype = view.getUint16(ge + 2, le), gcount = view.getUint32(ge + 4, le);
        var gsize = ({ 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 7: 1, 9: 4, 10: 8 })[gtype] || 1, gtotal = gsize * gcount;
        var gval = gtotal <= 4 ? ge + 8 : tiffStart + view.getUint32(ge + 8, le);
        var gv = readValue(view, gtype, gcount, gval, le);
        if (gtag === 1) latRef = String(gv); if (gtag === 2) lat = gv; if (gtag === 3) lonRef = String(gv); if (gtag === 4) lon = gv;
        gps.push(["GPS tag " + gtag, String(gv)]);
      }
      function dms(v) { var p = String(v).split(", ").map(Number); return p.length === 3 ? p[0] + p[1] / 60 + p[2] / 3600 : null; }
      var la = lat != null ? dms(lat) : null, lo = lon != null ? dms(lon) : null;
      if (la != null) out.push(["GPS latitude", (latRef === "S" ? -la : la).toFixed(6) + "° (" + latRef + ")"]);
      if (lo != null) out.push(["GPS longitude", (lonRef === "W" ? -lo : lo).toFixed(6) + "° (" + lonRef + ")"]);
      if (la == null && lo == null) gps.forEach(function (g) { out.push(g); });
    }
    return out;
  }
  registerTool("exif-viewer", function (box) {
    var info = window.TK.el("span", "note");
    var inp = window.TK.fileInput("image/jpeg", false);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); })); box.appendChild(info);
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    box.appendChild(window.TK.note("Reads only the metadata already inside your file — nothing is uploaded. GPS coordinates, if present, come from the photo itself; this tool never adds or looks up a location."));
    inp.addEventListener("change", async function () {
      var f = inp.files[0]; if (!f) return;
      info.textContent = "Reading " + f.name + " …";
      try {
        var buf = await window.TK.readFileAsArrayBuffer(f);
        var view = new DataView(buf), rows = [];
        rows.push(["File name", f.name]); rows.push(["File size", window.TK.fmtBytes(f.size)]);
        try { var im = await window.TK.loadImage(f); rows.push(["Dimensions", im.width + " × " + im.height + " px"]); } catch (e) {}
        if (view.getUint8(0) !== 0xFF || view.getUint8(1) !== 0xD8) {
          out.innerHTML = "<table>" + rows.map(function (r) { return "<tr><th>" + window.TK.escapeHtml(r[0]) + "</th><td>" + window.TK.escapeHtml(String(r[1])) + "</td></tr>"; }).join("") + "</table><p class='note'>Not a JPEG file — EXIF data lives in JPEG files. PNG/WebP metadata is not read in this build.</p>";
          out.hidden = false; info.textContent = f.name; return;
        }
        var off = 2, found = false;
        while (off + 4 < view.byteLength) {
          if (view.getUint8(off) !== 0xFF) break;
          var marker = view.getUint8(off + 1), len = view.getUint16(off + 2, false);
          if (marker === 0xE1 && off + 10 < view.byteLength && readAscii(view, off + 4, 4) === "Exif") {
            found = true;
            var tiff = off + 10, le = readAscii(view, tiff, 2) === "II";
            readIFD(view, tiff, view.getUint32(tiff + 4, le), le, rows);
            break;
          }
          off += 2 + len;
        }
        if (!found) rows.push(["EXIF", "No EXIF block found — this photo has no camera metadata (it may have been stripped by an editor or messenger)."]);
        out.innerHTML = "<table>" + rows.map(function (r) { return "<tr><th>" + window.TK.escapeHtml(r[0]) + "</th><td>" + window.TK.escapeHtml(String(r[1])) + "</td></tr>"; }).join("") + "</table>";
        out.hidden = false; info.textContent = f.name;
      } catch (e) { info.textContent = "Could not read this file: " + e.message; }
    });
  });
})();

/* Batch 4 — Images: border/frame adder + pixelate/blur (canvas, fully client-side). */
"use strict";
(function () {
  registerTool("image-frame", function (box) {
    var img = null, file = null, info = window.TK.el("span", "note");
    var inp = window.TK.fileInput("image/*", false);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); })); box.appendChild(info);
    inp.addEventListener("change", function () { file = inp.files[0]; if (file) window.TK.loadImage(file).then(function (im) { img = im; info.textContent = file.name + " — " + im.width + "×" + im.height; draw(); }); });
    var bw = window.TK.input("number", "Border width (px)", "24"); bw.min = 0; bw.max = 200;
    var color = window.TK.input("color", null, "#111827"); color.style.height = "56px";
    var radius = window.TK.input("range", null, 0); radius.min = 0; radius.max = 120;
    var fmt = document.createElement("select"); fmt.className = "input";
    [["image/png", "PNG"], ["image/jpeg", "JPEG"], ["image/webp", "WebP"]].forEach(function (p) { var o = document.createElement("option"); o.value = p[0]; o.textContent = p[1]; fmt.appendChild(o); });
    var g = window.TK.el("div", "row3");
    g.appendChild(window.TK.field("Border width (px)", bw)); g.appendChild(window.TK.field("Border colour", color)); g.appendChild(window.TK.field("Output format", fmt)); box.appendChild(g);
    box.appendChild(window.TK.field("Corner radius (px) — 0 = square corners", radius));
    var cv = document.createElement("canvas"); cv.className = "preview"; box.appendChild(cv);
    function draw() {
      if (!img) return;
      var b = Math.max(0, parseInt(bw.value, 10) || 0), r = Math.max(0, parseInt(radius.value, 10) || 0);
      cv.width = img.width + b * 2; cv.height = img.height + b * 2;
      var ctx = cv.getContext("2d");
      ctx.fillStyle = color.value; ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.save();
      if (r > 0) {
        var rr = Math.min(r, img.width / 2, img.height / 2);
        ctx.beginPath();
        ctx.moveTo(b + rr, b); ctx.lineTo(b + img.width - rr, b); ctx.arcTo(b + img.width, b, b + img.width, b + rr, rr);
        ctx.lineTo(b + img.width, b + img.height - rr); ctx.arcTo(b + img.width, b + img.height, b + img.width - rr, b + img.height, rr);
        ctx.lineTo(b + rr, b + img.height); ctx.arcTo(b, b + img.height, b, b + img.height - rr, rr);
        ctx.lineTo(b, b + rr); ctx.arcTo(b, b, b + rr, b, rr); ctx.closePath(); ctx.clip();
      }
      ctx.drawImage(img, b, b);
      ctx.restore();
    }
    [bw, color, radius, fmt].forEach(function (e) { e.addEventListener("input", draw); e.addEventListener("change", draw); });
    box.appendChild(window.TK.button(window.t("download"), "btn-primary", async function () {
      if (!img) return window.TK.toast(window.t("needFile"));
      draw();
      var c = document.createElement("canvas"); c.width = cv.width; c.height = cv.height;
      var ctx = c.getContext("2d");
      if (fmt.value !== "image/png") { ctx.fillStyle = color.value; ctx.fillRect(0, 0, c.width, c.height); }
      ctx.drawImage(cv, 0, 0);
      window.TK.downloadBlob(await window.TK.canvasToBlob(c, fmt.value, 0.92), "framed." + fmt.value.split("/")[1]);
    }));
    box.appendChild(window.TK.note("The border is drawn around the original pixels. Rounded corners are transparent in PNG, or filled with the border colour in JPEG/WebP."));
  });
  registerTool("image-pixelate", function (box) {
    var img = null, file = null, info = window.TK.el("span", "note");
    var inp = window.TK.fileInput("image/*", false);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); })); box.appendChild(info);
    inp.addEventListener("change", function () { file = inp.files[0]; if (file) window.TK.loadImage(file).then(function (im) { img = im; info.textContent = file.name + " — " + im.width + "×" + im.height; draw(); }); });
    var mode = document.createElement("select"); mode.className = "input";
    [["pixelate", "Pixelate (mosaic blocks)"], ["blur", "Blur (soft focus)"]].forEach(function (p) { var o = document.createElement("option"); o.value = p[0]; o.textContent = p[1]; mode.appendChild(o); });
    var amount = window.TK.input("range", null, 12); amount.min = 2; amount.max = 60;
    var g = window.TK.el("div", "row2");
    g.appendChild(window.TK.field("Effect", mode)); g.appendChild(window.TK.field("Strength (px)", amount)); box.appendChild(g);
    var amountLabel = window.TK.el("b", "", "Block size: 12 px"); box.appendChild(amountLabel);
    var cv = document.createElement("canvas"); cv.className = "preview"; box.appendChild(cv);
    function draw() {
      if (!img) return;
      var a = parseInt(amount.value, 10) || 12;
      amountLabel.textContent = mode.value === "pixelate" ? "Block size: " + a + " px" : "Blur radius: " + a + " px";
      cv.width = img.width; cv.height = img.height;
      var ctx = cv.getContext("2d");
      if (mode.value === "blur") {
        ctx.filter = "blur(" + a + "px)";
        ctx.drawImage(img, 0, 0);
        ctx.filter = "none";
      } else {
        var small = document.createElement("canvas");
        small.width = Math.max(1, Math.round(img.width / a)); small.height = Math.max(1, Math.round(img.height / a));
        small.getContext("2d").drawImage(img, 0, 0, small.width, small.height);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(small, 0, 0, small.width, small.height, 0, 0, img.width, img.height);
        ctx.imageSmoothingEnabled = true;
      }
    }
    [mode, amount].forEach(function (e) { e.addEventListener("input", draw); e.addEventListener("change", draw); });
    box.appendChild(window.TK.button(window.t("download"), "btn-primary", async function () {
      if (!img) return window.TK.toast(window.t("needFile"));
      draw();
      window.TK.downloadBlob(await window.TK.canvasToBlob(cv, "image/png"), "pixelated.png");
    }));
    box.appendChild(window.TK.note("Pixelate shrinks the image to small blocks and scales it back up — good for hiding a face or a number plate. Blur uses the canvas blur filter; very old browsers may ignore it and export the original image."));
  });
})();

/* Batch 5 — Images: canvas filters + drag-select cropper (fully client-side). */
"use strict";
(function () {
  registerTool("image-filter", function (box) {
    var img = null, file = null, info = window.TK.el("span", "note");
    var inp = window.TK.fileInput("image/*", false);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); })); box.appendChild(info);
    inp.addEventListener("change", function () { file = inp.files[0]; if (file) window.TK.loadImage(file).then(function (im) { img = im; info.textContent = file.name + " — " + im.width + "×" + im.height; draw(); }); });
    var preset = document.createElement("select"); preset.className = "input";
    [["grayscale", "Grayscale (black & white)"], ["sepia", "Sepia (warm brown)"], ["invert", "Invert (negative)"], ["warm", "Warm (golden)"], ["cool", "Cool (blue tint)"], ["vintage", "Vintage (faded sepia)"]].forEach(function (p) { var o = document.createElement("option"); o.value = p[0]; o.textContent = p[1]; preset.appendChild(o); });
    var strength = window.TK.input("range", null, 100); strength.min = 0; strength.max = 100;
    var g = window.TK.el("div", "row2");
    g.appendChild(window.TK.field("Filter", preset)); g.appendChild(window.TK.field("Strength (%)", strength)); box.appendChild(g);
    var cv = document.createElement("canvas"); cv.className = "preview"; box.appendChild(cv);
    function filterString() {
      var v = (parseInt(strength.value, 10) || 0) / 100;
      if (preset.value === "grayscale") return "grayscale(" + v + ")";
      if (preset.value === "sepia") return "sepia(" + v + ")";
      if (preset.value === "invert") return "invert(" + v + ")";
      if (preset.value === "warm") return "sepia(" + (v * 0.55) + ") saturate(" + (1 + v * 0.5) + ") brightness(" + (1 + v * 0.04) + ")";
      if (preset.value === "cool") return "hue-rotate(" + Math.round(v * 30) + "deg) saturate(" + (1 - v * 0.25) + ") brightness(" + (1 + v * 0.06) + ")";
      return "sepia(" + (v * 0.8) + ") contrast(" + (1 - v * 0.15) + ") brightness(" + (1 + v * 0.08) + ") saturate(" + (1 - v * 0.3) + ")";
    }
    function draw() {
      if (!img) return;
      cv.width = img.width; cv.height = img.height;
      var ctx = cv.getContext("2d");
      ctx.filter = filterString();
      ctx.drawImage(img, 0, 0);
      ctx.filter = "none";
    }
    [preset, strength].forEach(function (e) { e.addEventListener("input", draw); e.addEventListener("change", draw); });
    box.appendChild(window.TK.button(window.t("download"), "btn-primary", async function () {
      if (!img) return window.TK.toast(window.t("needFile"));
      draw();
      window.TK.downloadBlob(await window.TK.canvasToBlob(cv, "image/png"), "filtered.png");
    }));
    box.appendChild(window.TK.note("Filters are drawn into the pixels and exported as PNG. The original file is never changed."));
  });
  registerTool("image-cropper", function (box) {
    var img = null, file = null, info = window.TK.el("span", "note");
    var inp = window.TK.fileInput("image/*", false);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); })); box.appendChild(info);
    inp.addEventListener("change", function () { file = inp.files[0]; if (!file) return; window.TK.loadImage(file).then(function (im) { img = im; sel = null; info.textContent = file.name + " — " + im.width + "×" + im.height + " — drag on the image to select a region."; draw(); }); });
    var cv = document.createElement("canvas"); cv.className = "preview"; cv.style.cursor = "crosshair"; cv.style.touchAction = "none"; box.appendChild(cv);
    var sel = null, drag = null, scale = 1;
    function draw() {
      if (!img) return;
      scale = Math.min(1, 640 / img.width);
      cv.width = Math.round(img.width * scale); cv.height = Math.round(img.height * scale);
      var ctx = cv.getContext("2d");
      ctx.drawImage(img, 0, 0, cv.width, cv.height);
      var r = drag || sel;
      if (r) {
        ctx.fillStyle = "rgba(0,0,0,0.45)";
        var x = Math.min(r.x0, r.x1) * scale, y = Math.min(r.y0, r.y1) * scale, w = Math.abs(r.x1 - r.x0) * scale, h = Math.abs(r.y1 - r.y0) * scale;
        ctx.fillRect(0, 0, cv.width, y); ctx.fillRect(0, y + h, cv.width, cv.height - y - h);
        ctx.fillRect(0, y, x, h); ctx.fillRect(x + w, y, cv.width - x - w, h);
        ctx.strokeStyle = "#4f46e5"; ctx.lineWidth = 2; ctx.strokeRect(x, y, w, h);
        info.textContent = (file ? file.name + " — " : "") + "Selected: " + Math.round(Math.abs(r.x1 - r.x0)) + " × " + Math.round(Math.abs(r.y1 - r.y0)) + " px";
      }
    }
    function pos(e) {
      var r = cv.getBoundingClientRect();
      return { x: Math.max(0, Math.min(img.width, (e.clientX - r.left) / scale)), y: Math.max(0, Math.min(img.height, (e.clientY - r.top) / scale)) };
    }
    cv.addEventListener("pointerdown", function (e) { if (!img) return; var p = pos(e); drag = { x0: p.x, y0: p.y, x1: p.x, y1: p.y }; cv.setPointerCapture(e.pointerId); draw(); });
    cv.addEventListener("pointermove", function (e) { if (!drag) return; var p = pos(e); drag.x1 = p.x; drag.y1 = p.y; draw(); });
    cv.addEventListener("pointerup", function () { if (!drag) return; sel = drag; drag = null; draw(); });
    var row = window.TK.el("div", "actions");
    row.appendChild(window.TK.button("Crop & download PNG", "btn-primary", async function () {
      if (!img || !sel) return window.TK.toast(sel ? window.t("needFile") : "Drag on the image to select a region first.");
      var x = Math.round(Math.min(sel.x0, sel.x1)), y = Math.round(Math.min(sel.y0, sel.y1));
      var w = Math.round(Math.abs(sel.x1 - sel.x0)), h = Math.round(Math.abs(sel.y1 - sel.y0));
      if (w < 1 || h < 1) return window.TK.toast("Selection is too small.");
      var c = document.createElement("canvas"); c.width = w; c.height = h;
      c.getContext("2d").drawImage(img, x, y, w, h, 0, 0, w, h);
      window.TK.downloadBlob(await window.TK.canvasToBlob(c, "image/png"), "cropped-" + w + "x" + h + ".png");
    }));
    row.appendChild(window.TK.button("Clear selection", "", function () { sel = null; draw(); if (file) info.textContent = file.name + " — drag on the image to select a region."; }));
    box.appendChild(row);
    box.appendChild(window.TK.note("Drag with the mouse (or your finger) on the image to select the crop area. The crop is exported at the original resolution, not the small preview size."));
  });
})();

/* Batch 6 — Images: brightness/contrast adjuster + aspect-ratio cropper (fully client-side). */
"use strict";
(function () {
  registerTool("image-brightness", function (box) {
    var img = null, file = null, info = window.TK.el("span", "note");
    var inp = window.TK.fileInput("image/*", false);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); })); box.appendChild(info);
    inp.addEventListener("change", function () { file = inp.files[0]; if (file) window.TK.loadImage(file).then(function (im) { img = im; info.textContent = file.name + " — " + im.width + "×" + im.height; draw(); }); });
    function slider(def) { var s = window.TK.input("range", null, def); s.min = 0; s.max = 200; return s; }
    var br = slider(100), co = slider(100), sa = slider(100);
    var g = window.TK.el("div", "row3");
    g.appendChild(window.TK.field("Brightness (%)", br)); g.appendChild(window.TK.field("Contrast (%)", co)); g.appendChild(window.TK.field("Saturation (%)", sa)); box.appendChild(g);
    var brLab = window.TK.el("p", "note", "Brightness 100% · Contrast 100% · Saturation 100%"); box.appendChild(brLab);
    var cv = document.createElement("canvas"); cv.className = "preview"; box.appendChild(cv);
    function draw() {
      if (!img) return;
      cv.width = img.width; cv.height = img.height;
      var ctx = cv.getContext("2d");
      ctx.filter = "brightness(" + (br.value / 100) + ") contrast(" + (co.value / 100) + ") saturate(" + (sa.value / 100) + ")";
      ctx.drawImage(img, 0, 0);
      ctx.filter = "none";
      brLab.textContent = "Brightness " + br.value + "% · Contrast " + co.value + "% · Saturation " + sa.value + "%";
    }
    [br, co, sa].forEach(function (e) { e.addEventListener("input", draw); e.addEventListener("change", draw); });
    var row = window.TK.el("div", "actions");
    row.appendChild(window.TK.button(window.t("download") + " PNG", "btn-primary", async function () {
      if (!img) return window.TK.toast(window.t("needFile"));
      draw();
      window.TK.downloadBlob(await window.TK.canvasToBlob(cv, "image/png"), "adjusted.png");
    }));
    row.appendChild(window.TK.button("Reset sliders", "", function () { br.value = 100; co.value = 100; sa.value = 100; draw(); }));
    box.appendChild(row);
    box.appendChild(window.TK.note("100% means 'no change' on every slider. Adjustments are baked into the exported PNG; the original file is never changed."));
  });
  registerTool("image-ratio-crop", function (box) {
    var img = null, file = null, info = window.TK.el("span", "note");
    var inp = window.TK.fileInput("image/*", false);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); })); box.appendChild(info);
    inp.addEventListener("change", function () { file = inp.files[0]; if (file) window.TK.loadImage(file).then(function (im) { img = im; info.textContent = file.name + " — " + im.width + "×" + im.height; draw(); }); });
    var ratio = document.createElement("select"); ratio.className = "input";
    [["1:1", "1:1 — square"], ["4:3", "4:3 — classic photo"], ["3:2", "3:2 — camera photo"], ["16:9", "16:9 — widescreen"], ["9:16", "9:16 — vertical / story"], ["2:3", "2:3 — portrait"], ["21:9", "21:9 — ultra-wide"]].forEach(function (p) { var o = document.createElement("option"); o.value = p[0]; o.textContent = p[1]; ratio.appendChild(o); });
    box.appendChild(window.TK.field("Aspect ratio", ratio));
    var cv = document.createElement("canvas"); cv.className = "preview"; box.appendChild(cv);
    var crop = null;
    function calc() {
      if (!img) return null;
      var parts = ratio.value.split(":"), rw = parseFloat(parts[0]), rh = parseFloat(parts[1]), target = rw / rh, cur = img.width / img.height, w, h;
      if (cur > target) { h = img.height; w = Math.round(h * target); } else { w = img.width; h = Math.round(w / target); }
      return { x: Math.round((img.width - w) / 2), y: Math.round((img.height - h) / 2), w: w, h: h };
    }
    function draw() {
      if (!img) return;
      crop = calc();
      cv.width = crop.w; cv.height = crop.h;
      cv.getContext("2d").drawImage(img, crop.x, crop.y, crop.w, crop.h, 0, 0, crop.w, crop.h);
      info.textContent = (file ? file.name + " — " : "") + img.width + "×" + img.height + " → " + crop.w + "×" + crop.h + " (" + ratio.value + ", centre crop)";
    }
    ratio.addEventListener("change", draw);
    box.appendChild(window.TK.button(window.t("download") + " cropped PNG", "btn-primary", async function () {
      if (!img || !crop) return window.TK.toast(window.t("needFile"));
      draw();
      window.TK.downloadBlob(await window.TK.canvasToBlob(cv, "image/png"), "cropped-" + ratio.value.replace(":", "x") + ".png");
    }));
    box.appendChild(window.TK.note("The crop is always taken from the centre of the image — nothing is ever stretched or squashed. For a free-form crop, use the Image Cropper tool instead."));
  });
})();

/* Batch 7 — Images: duotone tint + DPI/PPI reader (fully client-side). */
"use strict";
(function () {
  /* Pure helper (also unit-tested): mix two RGB colours. c1/c2 are [r,g,b], t in 0..1. */
  function b7Mix(c1, c2, t) {
    return [Math.round(c1[0] + (c2[0] - c1[0]) * t), Math.round(c1[1] + (c2[1] - c1[1]) * t), Math.round(c1[2] + (c2[2] - c1[2]) * t)];
  }
  registerTool("image-duotone", function (box) {
    var img = null, file = null, info = window.TK.el("span", "note");
    var inp = window.TK.fileInput("image/*", false);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); })); box.appendChild(info);
    inp.addEventListener("change", function () { file = inp.files[0]; if (file) window.TK.loadImage(file).then(function (im) { img = im; info.textContent = file.name + " — " + im.width + "×" + im.height; draw(); }); });
    var presets = { "Midnight": ["#0f172a", "#f8fafc"], "Teal & amber": ["#134e4a", "#fbbf24"], "Plum & pink": ["#4a044e", "#fbcfe8"], "Forest & lime": ["#052e16", "#bef264"], "Navy & gold": ["#172554", "#fde68a"], "Custom": ["#111111", "#ffffff"] };
    var preset = document.createElement("select"); preset.className = "input";
    Object.keys(presets).forEach(function (p) { var o = document.createElement("option"); o.value = p; o.textContent = p; preset.appendChild(o); });
    var dark = window.TK.input("color", null, "#0f172a"), light = window.TK.input("color", null, "#f8fafc");
    var g = window.TK.el("div", "row3");
    g.appendChild(window.TK.field("Preset", preset)); g.appendChild(window.TK.field("Dark colour", dark)); g.appendChild(window.TK.field("Light colour", light)); box.appendChild(g);
    var cv = document.createElement("canvas"); cv.className = "preview"; box.appendChild(cv);
    function draw() {
      if (!img) return;
      var scale = Math.min(1, 1600 / Math.max(img.width, img.height));
      cv.width = Math.round(img.width * scale); cv.height = Math.round(img.height * scale);
      var ctx = cv.getContext("2d"); ctx.drawImage(img, 0, 0, cv.width, cv.height);
      var d = ctx.getImageData(0, 0, cv.width, cv.height), px = d.data;
      var dc = window.TK.hexToRgb(dark.value), lc = window.TK.hexToRgb(light.value);
      for (var i = 0; i < px.length; i += 4) {
        var lum = (0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2]) / 255;
        var m = b7Mix([dc.r, dc.g, dc.b], [lc.r, lc.g, lc.b], lum);
        px[i] = m[0]; px[i + 1] = m[1]; px[i + 2] = m[2];
      }
      ctx.putImageData(d, 0, 0);
      info.textContent = (file ? file.name + " — " : "") + "Duotone: " + dark.value + " → " + light.value;
    }
    preset.addEventListener("change", function () { var p = presets[preset.value]; dark.value = p[0]; light.value = p[1]; draw(); });
    [dark, light].forEach(function (e) { e.addEventListener("input", draw); e.addEventListener("change", draw); });
    box.appendChild(window.TK.button(window.t("download") + " PNG", "btn-primary", async function () {
      if (!img) return window.TK.toast(window.t("needFile"));
      draw();
      window.TK.downloadBlob(await window.TK.canvasToBlob(cv, "image/png"), "duotone.png");
    }));
    box.appendChild(window.TK.note("Each pixel is re-coloured by its brightness: dark areas take the dark colour, bright areas the light colour. The preview is capped at 1600 px on the long side; the original file is never changed."));
  });
  /* Pure helper (also unit-tested): read DPI from PNG pHYs or JFIF APP0. Returns {dpi, source} or null. */
  function b7ParseDpi(u) {
    function be32(o) { return (u[o] << 24) | (u[o + 1] << 16) | (u[o + 2] << 8) | u[o + 3]; }
    function be16(o) { return (u[o] << 8) | u[o + 1]; }
    if (u.length > 8 && u[0] === 137 && u[1] === 80 && u[2] === 78 && u[3] === 71) {
      var o = 8;
      while (o + 8 <= u.length) {
        var len = be32(o), type = String.fromCharCode(u[o + 4], u[o + 5], u[o + 6], u[o + 7]);
        if (type === "pHYs" && len >= 9 && u[o + 16] === 1) return { dpi: Math.round(be32(o + 8) * 0.0254), source: "PNG pHYs chunk" };
        if (type === "IEND") break;
        o += 12 + len;
      }
      return null;
    }
    if (u.length >= 20 && u[0] === 0xFF && u[1] === 0xD8) {
      var p = 2;
      while (p + 4 <= u.length) {
        if (u[p] !== 0xFF) break;
        var marker = u[p + 1], segLen = be16(p + 2);
        if (marker === 0xE0 && segLen >= 16 && String.fromCharCode(u[p + 4], u[p + 5], u[p + 6], u[p + 7]) === "JFIF") {
          var units = u[p + 11], xd = be16(p + 12);
          if (units === 1 && xd > 0) return { dpi: xd, source: "JFIF APP0 (dots per inch)" };
          if (units === 2 && xd > 0) return { dpi: Math.round(xd * 2.54), source: "JFIF APP0 (dots per cm)" };
          return null;
        }
        if (marker === 0xDA || marker === 0xD9) break;
        p += 2 + segLen;
      }
      return null;
    }
    return null;
  }
  registerTool("image-dpi-reader", function (box) {
    var info = window.TK.el("span", "note");
    var inp = window.TK.fileInput("image/*", false);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); })); box.appendChild(info);
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    box.appendChild(window.TK.note("Reads the DPI/PPI stored in PNG (pHYs chunk) and JPEG (JFIF APP0) headers. Many images store no DPI at all — that is normal; browsers and printers then assume a default (usually 72 or 96). WebP is not read in this build."));
    inp.addEventListener("change", async function () {
      var file = inp.files[0]; if (!file) return;
      info.textContent = "Reading " + file.name + " …";
      try {
        var img = await window.TK.loadImage(file);
        var r = b7ParseDpi(new Uint8Array(await window.TK.readFileAsArrayBuffer(file)));
        out.innerHTML = "<p><b>" + window.TK.escapeHtml(file.name) + "</b> — " + img.width + "×" + img.height + " px, " + window.TK.fmtBytes(file.size) + "</p>" +
          (r ? "<p><b>Stored DPI: " + r.dpi + "</b> (" + window.TK.escapeHtml(r.source) + "). Print size at that DPI: " + (img.width / r.dpi).toFixed(2) + " × " + (img.height / r.dpi).toFixed(2) + " in.</p>"
             : "<p class='note'>This file stores no DPI value. A print shop will usually assume 300 DPI (print size " + (img.width / 300).toFixed(2) + " × " + (img.height / 300).toFixed(2) + " in) or 72 DPI on screen.</p>");
        out.hidden = false; info.textContent = file.name + " — done.";
      } catch (e) { info.textContent = "Could not read this image: " + e.message; }
    });
  });
})();

/* Batch 8 — Images: pixel colour picker + format info (fully client-side). */
"use strict";
(function () {
  /* Pure helper (also unit-tested): RGB → #rrggbb. */
  function b8RgbToHex(r, g, b) {
    function h(n) { return Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0"); }
    return "#" + h(r) + h(g) + h(b);
  }
  /* Pure helper (also unit-tested): read format info from PNG/GIF/JPEG headers. */
  function b8ParseImageHeader(u) {
    function be16(o) { return (u[o] << 8) | u[o + 1]; }
    function be32(o) { return (u[o] << 24) | (u[o + 1] << 16) | (u[o + 2] << 8) | u[o + 3]; }
    function le16(o) { return u[o] | (u[o + 1] << 8); }
    if (u.length > 24 && u[0] === 137 && u[1] === 80 && u[2] === 78 && u[3] === 71) {
      var ct = { 0: "Greyscale", 2: "Truecolour (RGB)", 3: "Indexed colour", 4: "Greyscale + alpha", 6: "Truecolour + alpha" }[u[25]] || ("Colour type " + u[25]);
      return { format: "PNG", width: be32(16), height: be32(20), bitDepth: u[24], colorType: ct };
    }
    if (u.length > 10 && (String.fromCharCode(u[0], u[1], u[2]) === "GIF")) {
      var packed = u[10], bits = ((packed >> 4) & 7) + 1;
      return { format: "GIF", width: le16(6), height: le16(8), bitDepth: bits, colorType: (packed & 0x80) ? "Indexed (global palette)" : "Indexed (no global palette)" };
    }
    if (u.length >= 4 && u[0] === 0xFF && u[1] === 0xD8) {
      var p = 2;
      while (p + 9 <= u.length) {
        if (u[p] !== 0xFF) break;
        var marker = u[p + 1], segLen = be16(p + 2);
        if (marker >= 0xC0 && marker <= 0xC3 && marker !== 0xC4) {
          var mode = marker === 0xC2 ? "Progressive" : "Baseline";
          return { format: "JPEG", width: be16(p + 7), height: be16(p + 5), bitDepth: u[p + 4], colorType: mode + " JPEG (8-bit samples)" };
        }
        if (marker === 0xDA || marker === 0xD9) break;
        p += 2 + segLen;
      }
      return { format: "JPEG", width: null, height: null, bitDepth: null, colorType: "JPEG (no SOF marker found in header)" };
    }
    return null;
  }
  registerTool("image-color-picker", function (box) {
    var img = null, file = null, info = window.TK.el("span", "note");
    var inp = window.TK.fileInput("image/*", false);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); })); box.appendChild(info);
    var cv = document.createElement("canvas"); cv.className = "preview"; cv.style.cursor = "crosshair"; box.appendChild(cv);
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    box.appendChild(window.TK.note("Click anywhere on the image to read that pixel's colour. The preview is scaled down for display, but the colour is read from the pixel you clicked."));
    var scale = 1, dw = 0, dh = 0;
    function draw() {
      if (!img) return;
      scale = Math.min(1, 900 / Math.max(img.width, img.height));
      dw = Math.round(img.width * scale); dh = Math.round(img.height * scale);
      cv.width = dw; cv.height = dh;
      cv.getContext("2d").drawImage(img, 0, 0, dw, dh);
    }
    inp.addEventListener("change", function () {
      file = inp.files[0]; if (!file) return;
      window.TK.loadImage(file).then(function (im) { img = im; info.textContent = file.name + " — " + im.width + "×" + im.height + ". Click a pixel."; draw(); });
    });
    cv.addEventListener("click", function (e) {
      if (!img) return window.TK.toast(window.t("needFile"));
      var r = cv.getBoundingClientRect();
      var px = Math.floor((e.clientX - r.left) * (dw / r.width) / scale);
      var py = Math.floor((e.clientY - r.top) * (dh / r.height) / scale);
      px = Math.max(0, Math.min(img.width - 1, px)); py = Math.max(0, Math.min(img.height - 1, py));
      var ctx = cv.getContext("2d");
      var d = ctx.getImageData(Math.floor(px * scale), Math.floor(py * scale), 1, 1).data;
      var hex = b8RgbToHex(d[0], d[1], d[2]);
      var hsl = window.TK.rgbToHsl(d[0], d[1], d[2]);
      out.innerHTML = "<p><b>Pixel (" + px + ", " + py + ")</b></p>" +
        "<p><span class='swatch' style='display:inline-block;width:64px;height:64px;background:" + hex + ";border:1px solid var(--border)'></span></p>" +
        "<table><tr><th>HEX</th><td>" + hex + "</td></tr><tr><th>RGB</th><td>rgb(" + d[0] + ", " + d[1] + ", " + d[2] + ")</td></tr><tr><th>HSL</th><td>hsl(" + hsl.h + ", " + hsl.s + "%, " + hsl.l + "%)</td></tr><tr><th>Alpha</th><td>" + (d[3] / 255).toFixed(2) + "</td></tr></table>";
      out.hidden = false;
      var row = window.TK.el("div", "actions");
      row.appendChild(window.TK.button("Copy HEX", "", function () { window.TK.copyText(hex); }));
      row.appendChild(window.TK.button("Copy RGB", "", function () { window.TK.copyText("rgb(" + d[0] + ", " + d[1] + ", " + d[2] + ")"); }));
      out.appendChild(row);
    });
  });
  registerTool("image-format-info", function (box) {
    var info = window.TK.el("span", "note");
    var inp = window.TK.fileInput("image/*", false);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); })); box.appendChild(info);
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    box.appendChild(window.TK.note("Reads the file's own header — PNG (IHDR), JPEG (SOF marker) and GIF. WebP and AVIF store their size differently and are not read in this build; their dimensions are still shown from the browser's decoder."));
    inp.addEventListener("change", async function () {
      var file = inp.files[0]; if (!file) return;
      info.textContent = "Reading " + file.name + " …";
      try {
        var img = await window.TK.loadImage(file);
        var head = b8ParseImageHeader(new Uint8Array(await window.TK.readFileAsArrayBuffer(file)));
        var rows = "<tr><th>File</th><td>" + window.TK.escapeHtml(file.name) + "</td></tr>" +
          "<tr><th>Size on disk</th><td>" + window.TK.fmtBytes(file.size) + "</td></tr>" +
          "<tr><th>Browser MIME type</th><td>" + window.TK.escapeHtml(file.type || "(none reported)") + "</td></tr>" +
          "<tr><th>Dimensions (browser)</th><td>" + img.width + " × " + img.height + " px</td></tr>";
        if (head) {
          rows += "<tr><th>Format (header)</th><td>" + head.format + "</td></tr>" +
            "<tr><th>Dimensions (header)</th><td>" + (head.width != null ? head.width + " × " + head.height + " px" : "not found in header") + "</td></tr>" +
            "<tr><th>Bit depth</th><td>" + (head.bitDepth != null ? head.bitDepth + "-bit" : "—") + "</td></tr>" +
            "<tr><th>Colour type</th><td>" + window.TK.escapeHtml(head.colorType) + "</td></tr>";
        } else {
          rows += "<tr><th>Format (header)</th><td>Header not recognised (WebP/AVIF/BMP are not parsed in this build).</td></tr>";
        }
        out.innerHTML = "<table>" + rows + "</table>";
        out.hidden = false; info.textContent = file.name + " — done.";
      } catch (e) { info.textContent = "Could not read this image: " + e.message; }
    });
  });
})();

/* Batch 9 — Images: tile splitter + average colour (fully client-side). */
"use strict";
(function () {
  registerTool("image-tile-splitter", function (box) {
    if (!window.JSZip) { box.appendChild(window.TK.note("This tool needs the JSZip library from the CDN (internet) to build the ZIP download. It did not load — check your connection and reload.")); return; }
    var img = null, file = null, info = window.TK.el("span", "note");
    var inp = window.TK.fileInput("image/*", false);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); })); box.appendChild(info);
    var cols = window.TK.input("number", "Columns", "2"); cols.min = 1; cols.max = 8;
    var rows = window.TK.input("number", "Rows", "2"); rows.min = 1; rows.max = 8;
    var g = window.TK.el("div", "row2");
    g.appendChild(window.TK.field("Columns", cols)); g.appendChild(window.TK.field("Rows", rows)); box.appendChild(g);
    var fmt = document.createElement("select"); fmt.className = "input";
    ["png", "jpeg"].forEach(function (f) { var o = document.createElement("option"); o.value = f; o.textContent = f.toUpperCase(); fmt.appendChild(o); });
    box.appendChild(window.TK.field("Tile format", fmt));
    var cv = document.createElement("canvas"); cv.className = "preview"; box.appendChild(cv);
    box.appendChild(window.TK.note("The image is cut into equal tiles (columns × rows). If the pixels do not divide evenly, the last column and row take the leftover pixels. Tiles keep the original pixels at full resolution and download together as one ZIP."));
    function draw() {
      if (!img) return;
      var c = Math.max(1, Math.min(8, parseInt(cols.value, 10) || 2));
      var r = Math.max(1, Math.min(8, parseInt(rows.value, 10) || 2));
      var scale = Math.min(1, 900 / Math.max(img.width, img.height));
      cv.width = Math.round(img.width * scale); cv.height = Math.round(img.height * scale);
      var ctx = cv.getContext("2d"); ctx.drawImage(img, 0, 0, cv.width, cv.height);
      ctx.strokeStyle = "#4f46e5"; ctx.lineWidth = 2;
      for (var i = 1; i < c; i++) { ctx.beginPath(); ctx.moveTo(cv.width * i / c, 0); ctx.lineTo(cv.width * i / c, cv.height); ctx.stroke(); }
      for (var j = 1; j < r; j++) { ctx.beginPath(); ctx.moveTo(0, cv.height * j / r); ctx.lineTo(cv.width, cv.height * j / r); ctx.stroke(); }
      info.textContent = file.name + " — " + img.width + "×" + img.height + " px → " + (c * r) + " tiles of about " + Math.round(img.width / c) + "×" + Math.round(img.height / r) + " px.";
    }
    inp.addEventListener("change", function () {
      file = inp.files[0]; if (!file) return;
      window.TK.loadImage(file).then(function (im) { img = im; draw(); });
    });
    [cols, rows].forEach(function (e) { e.addEventListener("input", draw); });
    box.appendChild(window.TK.button("Split & download ZIP", "btn-primary", async function () {
      if (!img) return window.TK.toast(window.t("needFile"));
      var c = Math.max(1, Math.min(8, parseInt(cols.value, 10) || 2));
      var r = Math.max(1, Math.min(8, parseInt(rows.value, 10) || 2));
      var type = fmt.value === "jpeg" ? "image/jpeg" : "image/png";
      var ext = fmt.value === "jpeg" ? "jpg" : "png";
      var zip = new window.JSZip();
      var base = file.name.replace(/\.[^.]+$/, "");
      var jobs = [];
      for (var j = 0; j < r; j++) for (var i = 0; i < c; i++) {
        (function (i, j) {
          var x0 = Math.floor(img.width * i / c), x1 = Math.floor(img.width * (i + 1) / c);
          var y0 = Math.floor(img.height * j / r), y1 = Math.floor(img.height * (j + 1) / r);
          var t = document.createElement("canvas"); t.width = x1 - x0; t.height = y1 - y0;
          t.getContext("2d").drawImage(img, x0, y0, t.width, t.height, 0, 0, t.width, t.height);
          jobs.push(window.TK.canvasToBlob(t, type, 0.92).then(function (b) {
            zip.file(base + "-tile-" + (j + 1) + "x" + (i + 1) + "." + ext, b);
          }));
        })(i, j);
      }
      info.textContent = "Cutting " + (c * r) + " tiles…";
      await Promise.all(jobs);
      var blob = await zip.generateAsync({ type: "blob" });
      window.TK.downloadBlob(blob, base + "-tiles.zip");
      info.textContent = "Done — " + (c * r) + " tiles downloaded as " + base + "-tiles.zip.";
    }));
  });
  registerTool("image-average-color", function (box) {
    var img = null, file = null, info = window.TK.el("span", "note");
    var inp = window.TK.fileInput("image/*", false);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); })); box.appendChild(info);
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    box.appendChild(window.TK.note("The average is computed from a downscaled copy (longest side 200 px) — the average of the sampled pixels, which is very close to the true average. Transparent pixels are blended over white."));
    inp.addEventListener("change", async function () {
      file = inp.files[0]; if (!file) return;
      info.textContent = "Reading " + file.name + " …";
      try {
        img = await window.TK.loadImage(file);
        var scale = Math.min(1, 200 / Math.max(img.width, img.height));
        var w = Math.max(1, Math.round(img.width * scale)), h = Math.max(1, Math.round(img.height * scale));
        var cv = document.createElement("canvas"); cv.width = w; cv.height = h;
        var ctx = cv.getContext("2d");
        ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        var d = ctx.getImageData(0, 0, w, h).data, n = w * h, sr = 0, sg = 0, sb = 0;
        for (var i = 0; i < d.length; i += 4) { sr += d[i]; sg += d[i + 1]; sb += d[i + 2]; }
        var r = Math.round(sr / n), g = Math.round(sg / n), b = Math.round(sb / n);
        var hex = "#" + [r, g, b].map(function (v) { return v.toString(16).padStart(2, "0"); }).join("");
        var hsl = window.TK.rgbToHsl(r, g, b);
        var lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        out.innerHTML = "<p><b>" + window.TK.escapeHtml(file.name) + "</b> — " + img.width + "×" + img.height + " px</p>" +
          "<p><span class='swatch' style='display:inline-block;width:96px;height:96px;background:" + hex + ";border:1px solid var(--border)'></span></p>" +
          "<table><tr><th>HEX</th><td>" + hex + "</td></tr><tr><th>RGB</th><td>rgb(" + r + ", " + g + ", " + b + ")</td></tr>" +
          "<tr><th>HSL</th><td>hsl(" + hsl.h + ", " + hsl.s + "%, " + hsl.l + "%)</td></tr>" +
          "<tr><th>Lightness</th><td>" + (lum >= 0.5 ? "Light — dark text reads best on it." : "Dark — light text reads best on it.") + "</td></tr></table>";
        var row = window.TK.el("div", "actions");
        row.appendChild(window.TK.button("Copy HEX", "", function () { window.TK.copyText(hex); }));
        row.appendChild(window.TK.button("Copy RGB", "", function () { window.TK.copyText("rgb(" + r + ", " + g + ", " + b + ")"); }));
        out.appendChild(row);
        out.hidden = false; info.textContent = file.name + " — done.";
      } catch (e) { info.textContent = "Could not read this image: " + e.message; }
    });
  });
})();
