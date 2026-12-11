/* PDF tools — need the pdf-lib CDN library. If it failed to load, explain instead of faking it. */
"use strict";
(function () {
  function needLib(box) {
    if (window.PDFLib) return true;
    box.appendChild(window.TK.note("This tool needs the pdf-lib library from the CDN (internet). It did not load — check your connection and reload."));
    return false;
  }
  registerTool("pdf-merge", function (box) {
    if (!needLib(box)) return;
    var files = []; var list = window.TK.el("div", "result"); list.hidden = false;
    var inp = window.TK.fileInput("application/pdf", true);
    var btn = window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); });
    inp.addEventListener("change", function () { files = Array.from(inp.files); list.innerHTML = files.map(function (f) { return window.TK.escapeHtml(f.name); }).join("<br>") || "No files yet."; });
    box.appendChild(btn); box.appendChild(list);
    box.appendChild(window.TK.button("Merge into one PDF", "btn-primary", async function () {
      if (!files.length) return window.TK.toast(window.t("needFile"));
      var out = await window.PDFLib.PDFDocument.create();
      for (var i = 0; i < files.length; i++) {
        var buf = await window.TK.readFileAsArrayBuffer(files[i]);
        var src = await window.PDFLib.PDFDocument.load(buf);
        var pages = await out.copyPages(src, src.getPageIndices()); pages.forEach(function (p) { out.addPage(p); });
      }
      window.TK.downloadBlob(new Blob([await out.save()], { type: "application/pdf" }), "merged.pdf");
    }));
  });
  registerTool("pdf-split", function (box) {
    if (!needLib(box)) return;
    var file = null; var info = window.TK.el("span", "note");
    var inp = window.TK.fileInput("application/pdf", false);
    var btn = window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); });
    inp.addEventListener("change", async function () {
      file = inp.files[0]; if (!file) return;
      var src = await window.PDFLib.PDFDocument.load(await window.TK.readFileAsArrayBuffer(file));
      info.textContent = file.name + " — " + src.getPageCount() + " pages";
    });
    box.appendChild(btn); box.appendChild(info);
    var range = window.TK.input("text", "e.g. 1-3,5", "1-3"); box.appendChild(window.TK.field("Pages (1-based, e.g. 1-3,5)", range));
    box.appendChild(window.TK.button("Extract pages", "btn-primary", async function () {
      if (!file) return window.TK.toast(window.t("needFile"));
      var src = await window.PDFLib.PDFDocument.load(await window.TK.readFileAsArrayBuffer(file));
      var pages = [];
      range.value.split(",").forEach(function (part) {
        part = part.trim(); if (!part) return;
        if (part.indexOf("-") > -1) { var a = part.split("-"), s = parseInt(a[0], 10), e = parseInt(a[1], 10); for (var i = s; i <= e; i++) pages.push(i - 1); }
        else pages.push(parseInt(part, 10) - 1);
      });
      pages = pages.filter(function (p) { return p >= 0 && p < src.getPageCount(); });
      if (!pages.length) return window.TK.toast("No valid pages in that range.");
      var out = await window.PDFLib.PDFDocument.create();
      (await out.copyPages(src, pages)).forEach(function (p) { out.addPage(p); });
      window.TK.downloadBlob(new Blob([await out.save()], { type: "application/pdf" }), "split.pdf");
    }));
  });
})();

/* Batch 2 — PDF: rotate pages + text extraction (pdf.js CDN for text). */
"use strict";
(function () {
  function parsePages(spec, max) {
    var out = [];
    spec.split(",").forEach(function (part) {
      part = part.trim(); if (!part) return;
      if (part.indexOf("-") > -1) { var a = part.split("-"), s = parseInt(a[0], 10), e = parseInt(a[1], 10); for (var i = s; i <= e; i++) out.push(i - 1); }
      else out.push(parseInt(part, 10) - 1);
    });
    return out.filter(function (p, i) { return p >= 0 && p < max && out.indexOf(p) === i; });
  }
  registerTool("pdf-rotate", function (box) {
    if (!window.PDFLib) { box.appendChild(window.TK.note("This tool needs the pdf-lib library from the CDN (internet). It did not load — check your connection and reload.")); return; }
    var file = null, pageCount = 0, info = window.TK.el("span", "note");
    var inp = window.TK.fileInput("application/pdf", false);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); })); box.appendChild(info);
    inp.addEventListener("change", async function () {
      file = inp.files[0]; if (!file) return;
      var src = await window.PDFLib.PDFDocument.load(await window.TK.readFileAsArrayBuffer(file));
      pageCount = src.getPageCount(); info.textContent = file.name + " — " + pageCount + " pages";
    });
    var range = window.TK.input("text", "e.g. all, or 1-3,5", "all"); box.appendChild(window.TK.field("Pages (\"all\" or e.g. 1-3,5)", range));
    var deg = document.createElement("select"); deg.className = "input";
    [["90", "90° clockwise"], ["180", "180°"], ["270", "270° clockwise (90° counter-clockwise)"]].forEach(function (p) { var o = document.createElement("option"); o.value = p[0]; o.textContent = p[1]; deg.appendChild(o); });
    box.appendChild(window.TK.field("Rotation", deg));
    box.appendChild(window.TK.button("Rotate & download", "btn-primary", async function () {
      if (!file) return window.TK.toast(window.t("needFile"));
      var src = await window.PDFLib.PDFDocument.load(await window.TK.readFileAsArrayBuffer(file));
      var pages = range.value.trim().toLowerCase() === "all" ? src.getPageIndices() : parsePages(range.value, src.getPageCount());
      if (!pages.length) return window.TK.toast("No valid pages in that range.");
      var d = parseInt(deg.value, 10);
      pages.forEach(function (i) { var p = src.getPage(i); p.setRotation(window.PDFLib.degrees((p.getRotation().angle + d) % 360)); });
      window.TK.downloadBlob(new Blob([await src.save()], { type: "application/pdf" }), "rotated.pdf");
    }));
  });
  registerTool("pdf-text", function (box) {
    if (!window.pdfjsLib) { box.appendChild(window.TK.note("This tool needs the pdf.js library from the CDN (internet). It did not load — check your connection and reload.")); return; }
    var file = null, info = window.TK.el("span", "note");
    var inp = window.TK.fileInput("application/pdf", false);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); })); box.appendChild(info);
    var out = window.TK.el("pre", ""); var res = window.TK.resultBox(); res.appendChild(out); box.appendChild(res);
    box.appendChild(window.TK.note("Reads the PDF's text layer only — a scanned (image-only) page has no text layer and will come back partial or empty. No OCR is done."));
    inp.addEventListener("change", async function () {
      file = inp.files[0]; if (!file) return;
      info.textContent = "Reading " + file.name + " …";
      try {
        var data = await window.TK.readFileAsArrayBuffer(file);
        var doc = await window.pdfjsLib.getDocument({ data: data }).promise;
        var parts = [];
        for (var p = 1; p <= doc.numPages; p++) {
          var page = await doc.getPage(p);
          var tc = await page.getTextContent();
          var text = tc.items.map(function (it) { return it.str; }).join(" ");
          parts.push("— Page " + p + " —\n" + text);
        }
        out.textContent = parts.join("\n\n"); res.hidden = false;
        info.textContent = file.name + " — " + doc.numPages + " pages, text extracted.";
      } catch (e) { info.textContent = "Could not read this PDF: " + e.message; }
    });
    var row = window.TK.el("div", "actions");
    row.appendChild(window.TK.button(window.t("copy"), "", function () { window.TK.copyText(out.textContent); }));
    row.appendChild(window.TK.button(window.t("download") + " .txt", "", function () { if (out.textContent) window.TK.downloadText(out.textContent, "pdf-text.txt"); }));
    box.appendChild(row);
  });
})();

/* Batch 3 — PDF: page reorder/delete + metadata viewer/editor (pdf-lib). */
"use strict";
(function () {
  function needLib(box) {
    if (window.PDFLib) return true;
    box.appendChild(window.TK.note("This tool needs the pdf-lib library from the CDN (internet). It did not load — check your connection and reload."));
    return false;
  }
  registerTool("pdf-reorder", function (box) {
    if (!needLib(box)) return;
    var file = null, src = null, order = [], info = window.TK.el("span", "note");
    var inp = window.TK.fileInput("application/pdf", false);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); })); box.appendChild(info);
    var list = window.TK.el("div", "result"); list.hidden = true; box.appendChild(list);
    box.appendChild(window.TK.note("Move pages up/down or remove them, then export. The original file is never changed — a new PDF is downloaded."));
    function drawList() {
      list.hidden = false;
      list.innerHTML = "";
      order.forEach(function (p, i) {
        var row = window.TK.el("div", "actions");
        row.appendChild(window.TK.el("b", "", "Page " + (p + 1) + (i === 0 ? "  (first)" : "")));
        row.appendChild(window.TK.button("↑ Up", "", function () { if (i > 0) { var t = order[i - 1]; order[i - 1] = order[i]; order[i] = t; drawList(); } }));
        row.appendChild(window.TK.button("↓ Down", "", function () { if (i < order.length - 1) { var t = order[i + 1]; order[i + 1] = order[i]; order[i] = t; drawList(); } }));
        row.appendChild(window.TK.button("✕ Remove", "", function () { order.splice(i, 1); drawList(); }));
        list.appendChild(row);
      });
      var n = window.TK.el("p", "note", order.length + " page(s) in the new document.");
      list.appendChild(n);
    }
    inp.addEventListener("change", async function () {
      file = inp.files[0]; if (!file) return;
      info.textContent = "Loading " + file.name + " …";
      try {
        src = await window.PDFLib.PDFDocument.load(await window.TK.readFileAsArrayBuffer(file));
        order = src.getPageIndices();
        info.textContent = file.name + " — " + order.length + " pages";
        drawList();
      } catch (e) { info.textContent = "Could not open this PDF: " + e.message; }
    });
    box.appendChild(window.TK.button("Export reordered PDF", "btn-primary", async function () {
      if (!src) return window.TK.toast(window.t("needFile"));
      if (!order.length) return window.TK.toast("All pages were removed — keep at least one page.");
      var out = await window.PDFLib.PDFDocument.create();
      (await out.copyPages(src, order)).forEach(function (p) { out.addPage(p); });
      window.TK.downloadBlob(new Blob([await out.save()], { type: "application/pdf" }), "reordered.pdf");
    }));
  });
  registerTool("pdf-metadata", function (box) {
    if (!needLib(box)) return;
    var file = null, src = null, info = window.TK.el("span", "note");
    var inp = window.TK.fileInput("application/pdf", false);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); })); box.appendChild(info);
    var title = window.TK.input("text", "Title", ""), author = window.TK.input("text", "Author", ""),
        subject = window.TK.input("text", "Subject", ""), keywords = window.TK.input("text", "Keywords (comma separated)", "");
    var g = window.TK.el("div", "row2");
    g.appendChild(window.TK.field("Title", title)); g.appendChild(window.TK.field("Author", author)); box.appendChild(g);
    g = window.TK.el("div", "row2");
    g.appendChild(window.TK.field("Subject", subject)); g.appendChild(window.TK.field("Keywords", keywords)); box.appendChild(g);
    var meta = window.TK.el("div", "result"); meta.hidden = true; box.appendChild(meta);
    inp.addEventListener("change", async function () {
      file = inp.files[0]; if (!file) return;
      info.textContent = "Loading " + file.name + " …";
      try {
        src = await window.PDFLib.PDFDocument.load(await window.TK.readFileAsArrayBuffer(file));
        title.value = src.getTitle() || ""; author.value = src.getAuthor() || "";
        subject.value = src.getSubject() || ""; keywords.value = (src.getKeywords() || "").split(" ").join(", ");
        var fmt = function (d) { return d ? d.toLocaleString() : "—"; };
        meta.innerHTML = "<table>" +
          "<tr><th>Pages</th><td>" + src.getPageCount() + "</td></tr>" +
          "<tr><th>Producer</th><td>" + window.TK.escapeHtml(src.getProducer() || "—") + "</td></tr>" +
          "<tr><th>Creator</th><td>" + window.TK.escapeHtml(src.getCreator() || "—") + "</td></tr>" +
          "<tr><th>Created</th><td>" + fmt(src.getCreationDate()) + "</td></tr>" +
          "<tr><th>Modified</th><td>" + fmt(src.getModificationDate()) + "</td></tr></table>";
        meta.hidden = false;
        info.textContent = file.name + " — " + src.getPageCount() + " pages";
      } catch (e) { info.textContent = "Could not open this PDF: " + e.message; }
    });
    box.appendChild(window.TK.button("Save a copy with these details", "btn-primary", async function () {
      if (!src) return window.TK.toast(window.t("needFile"));
      src.setTitle(title.value || undefined); src.setAuthor(author.value || undefined);
      src.setSubject(subject.value || undefined);
      src.setKeywords(keywords.value.split(",").map(function (s) { return s.trim(); }).filter(Boolean));
      window.TK.downloadBlob(new Blob([await src.save()], { type: "application/pdf" }), "metadata-updated.pdf");
    }));
    box.appendChild(window.TK.note("Only the four editable fields above are changed; producer/creator and dates are shown read-only. The original file is never changed — a new copy is downloaded."));
  });
})();

/* Batch 4 — PDF: lossy compress (pdf.js render → pdf-lib rebuild) + text watermark (pdf-lib). */
"use strict";
(function () {
  function needLib(box, lib) {
    if (lib === "pdfjs" && window.pdfjsLib) return true;
    if (lib === "pdflib" && window.PDFLib) return true;
    box.appendChild(window.TK.note("This tool needs the " + (lib === "pdfjs" ? "pdf.js" : "pdf-lib") + " library from the CDN (internet). It did not load — check your connection and reload."));
    return false;
  }
  registerTool("pdf-compress", function (box) {
    if (!needLib(box, "pdfjs") || !needLib(box, "pdflib")) return;
    var file = null, pageCount = 0, info = window.TK.el("span", "note");
    var inp = window.TK.fileInput("application/pdf", false);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); })); box.appendChild(info);
    inp.addEventListener("change", async function () {
      file = inp.files[0]; if (!file) return;
      info.textContent = "Reading " + file.name + " (" + window.TK.fmtBytes(file.size) + ") …";
      try {
        var doc = await window.pdfjsLib.getDocument({ data: await window.TK.readFileAsArrayBuffer(file) }).promise;
        pageCount = doc.numPages;
        info.textContent = file.name + " — " + pageCount + " page(s) — " + window.TK.fmtBytes(file.size);
      } catch (e) { info.textContent = "Could not open this PDF: " + e.message; }
    });
    var scale = document.createElement("select"); scale.className = "input";
    [["0.5", "Small — render at 50% (smallest file)"], ["0.75", "Medium — render at 75%"], ["1", "Large — render at 100% (best quality)"]].forEach(function (p) { var o = document.createElement("option"); o.value = p[0]; o.textContent = p[1]; scale.appendChild(o); });
    scale.value = "0.75";
    var quality = window.TK.input("range", null, 70); quality.min = 30; quality.max = 95;
    var g = window.TK.el("div", "row2");
    g.appendChild(window.TK.field("Output size", scale)); g.appendChild(window.TK.field("JPEG quality (%)", quality)); box.appendChild(g);
    var status = window.TK.el("p", "note", ""); box.appendChild(status);
    box.appendChild(window.TK.note("Honest warning — this is a LOSSY compress: every page is re-rendered as a JPEG image and rebuilt into a new PDF. The text layer is lost (text can no longer be selected or copied), vector graphics become pixels, and very small text may blur. It is the only compression possible fully in the browser — a lossless compressor needs a server. Scanned PDFs compress best; text-heavy PDFs are already small and may not shrink much."));
    box.appendChild(window.TK.button("Compress & download", "btn-primary", async function () {
      if (!file) return window.TK.toast(window.t("needFile"));
      var q = (parseInt(quality.value, 10) || 70) / 100, s = parseFloat(scale.value) || 0.75;
      try {
        status.textContent = "Rendering pages…";
        var data = await window.TK.readFileAsArrayBuffer(file);
        var doc = await window.pdfjsLib.getDocument({ data: data }).promise;
        var out = await window.PDFLib.PDFDocument.create();
        for (var p = 1; p <= doc.numPages; p++) {
          status.textContent = "Rendering page " + p + " of " + doc.numPages + "…";
          var page = await doc.getPage(p);
          var vp = page.getViewport({ scale: s });
          var c = document.createElement("canvas"); c.width = Math.max(1, Math.round(vp.width)); c.height = Math.max(1, Math.round(vp.height));
          var ctx = c.getContext("2d"); ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, c.width, c.height);
          await page.render({ canvasContext: ctx, viewport: vp }).promise;
          var blob = await window.TK.canvasToBlob(c, "image/jpeg", q);
          var bytes = new Uint8Array(await blob.arrayBuffer());
          var img = await out.embedJpg(bytes);
          var pg = out.addPage([vp.width, vp.height]);
          pg.drawImage(img, { x: 0, y: 0, width: vp.width, height: vp.height });
        }
        var saved = await out.save();
        status.textContent = "Done — " + window.TK.fmtBytes(file.size) + " → " + window.TK.fmtBytes(saved.length) + " (" + Math.round(saved.length / file.size * 100) + "% of the original).";
        window.TK.downloadBlob(new Blob([saved], { type: "application/pdf" }), "compressed.pdf");
      } catch (e) { status.textContent = "Compression failed: " + e.message; }
    }));
  });
  registerTool("pdf-watermark", function (box) {
    if (!needLib(box, "pdflib")) return;
    var file = null, pageCount = 0, info = window.TK.el("span", "note");
    var inp = window.TK.fileInput("application/pdf", false);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); })); box.appendChild(info);
    inp.addEventListener("change", async function () {
      file = inp.files[0]; if (!file) return;
      try {
        var src = await window.PDFLib.PDFDocument.load(await window.TK.readFileAsArrayBuffer(file));
        pageCount = src.getPageCount();
        info.textContent = file.name + " — " + pageCount + " page(s)";
      } catch (e) { info.textContent = "Could not open this PDF: " + e.message; }
    });
    var text = window.TK.input("text", "Watermark text", "CONFIDENTIAL");
    var size = window.TK.input("number", "Font size", "48"); size.min = 8; size.max = 200;
    var opacity = window.TK.input("range", null, 25); opacity.min = 5; opacity.max = 90;
    var angle = document.createElement("select"); angle.className = "input";
    [["-45", "Diagonal −45° (classic)"], ["0", "Horizontal"], ["45", "Diagonal +45°"], ["-90", "Vertical"]].forEach(function (p) { var o = document.createElement("option"); o.value = p[0]; o.textContent = p[1]; angle.appendChild(o); });
    var pos = document.createElement("select"); pos.className = "input";
    [["center", "Centre of each page"], ["top", "Top of each page"], ["bottom", "Bottom of each page"]].forEach(function (p) { var o = document.createElement("option"); o.value = p[0]; o.textContent = p[1]; pos.appendChild(o); });
    var color = window.TK.input("color", null, "#888888"); color.style.height = "56px";
    var g = window.TK.el("div", "row2");
    g.appendChild(window.TK.field("Watermark text", text)); g.appendChild(window.TK.field("Font size", size)); box.appendChild(g);
    g = window.TK.el("div", "row2");
    g.appendChild(window.TK.field("Opacity (%)", opacity)); g.appendChild(window.TK.field("Angle", angle)); box.appendChild(g);
    g = window.TK.el("div", "row2");
    g.appendChild(window.TK.field("Position", pos)); g.appendChild(window.TK.field("Colour", color)); box.appendChild(g);
    box.appendChild(window.TK.note("The stamp is drawn on every page as real PDF text (not an image), so the file stays searchable. It is a visible deterrent, not copy protection — anyone can still copy the text or remove the stamp with a PDF editor."));
    box.appendChild(window.TK.button("Add watermark & download", "btn-primary", async function () {
      if (!file) return window.TK.toast(window.t("needFile"));
      try {
        var src = await window.PDFLib.PDFDocument.load(await window.TK.readFileAsArrayBuffer(file));
        var font = await src.embedFont(window.PDFLib.StandardFonts.HelveticaBold);
        var fs = Math.max(8, parseInt(size.value, 10) || 48), op = (parseInt(opacity.value, 10) || 25) / 100;
        var deg = parseInt(angle.value, 10) || 0, rgb = window.PDFLib.rgb;
        var c = window.TK.hexToRgb(color.value);
        var pages = src.getPages();
        pages.forEach(function (pg) {
          var w = pg.getWidth(), h = pg.getHeight(), tw = font.widthOfTextAtSize(text.value || "", fs);
          var x = (w - tw) / 2, y = h / 2;
          if (pos.value === "top") y = h - fs - 40;
          if (pos.value === "bottom") y = 40;
          pg.drawText(text.value || "", {
            x: x, y: y, size: fs, font: font,
            color: rgb(c.r / 255, c.g / 255, c.b / 255),
            opacity: op, rotate: window.PDFLib.degrees(deg)
          });
        });
        window.TK.downloadBlob(new Blob([await src.save()], { type: "application/pdf" }), "watermarked.pdf");
        window.TK.toast("Watermark added to " + pages.length + " page(s).");
      } catch (e) { window.TK.toast("Watermark failed: " + e.message); }
    }));
  });
})();

/* Batch 5 — PDF: page-size changer (pdf-lib) + outline/bookmark viewer (pdf.js). */
"use strict";
(function () {
  function needLib(box, lib) {
    if (lib === "pdfjs" && window.pdfjsLib) return true;
    if (lib === "pdflib" && window.PDFLib) return true;
    box.appendChild(window.TK.note("This tool needs the " + (lib === "pdfjs" ? "pdf.js" : "pdf-lib") + " library from the CDN (internet). It did not load — check your connection and reload."));
    return false;
  }
  var SIZES = { "A4": [595.28, 841.89], "Letter": [612, 792], "A5": [419.53, 595.28], "Legal": [612, 1008], "A3": [841.89, 1190.55] };
  registerTool("pdf-page-size", function (box) {
    if (!needLib(box, "pdflib")) return;
    var file = null, pageCount = 0, info = window.TK.el("span", "note");
    var inp = window.TK.fileInput("application/pdf", false);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); })); box.appendChild(info);
    inp.addEventListener("change", async function () {
      file = inp.files[0]; if (!file) return;
      try {
        var src = await window.PDFLib.PDFDocument.load(await window.TK.readFileAsArrayBuffer(file));
        pageCount = src.getPageCount();
        var p0 = src.getPage(0);
        info.textContent = file.name + " — " + pageCount + " page(s), first page " + Math.round(p0.getWidth()) + " × " + Math.round(p0.getHeight()) + " pt";
      } catch (e) { info.textContent = "Could not open this PDF: " + e.message; }
    });
    var size = document.createElement("select"); size.className = "input";
    Object.keys(SIZES).forEach(function (k) { var o = document.createElement("option"); o.value = k; o.textContent = k + " (" + Math.round(SIZES[k][0]) + " × " + Math.round(SIZES[k][1]) + " pt)"; size.appendChild(o); });
    var mode = document.createElement("select"); mode.className = "input";
    [["fit", "Fit — scale the page to fit, centred (keeps proportions)"], ["fill", "Fill — stretch to fill the whole page (may distort)"]].forEach(function (p) { var o = document.createElement("option"); o.value = p[0]; o.textContent = p[1]; mode.appendChild(o); });
    var g = window.TK.el("div", "row2");
    g.appendChild(window.TK.field("New page size", size)); g.appendChild(window.TK.field("Scaling", mode)); box.appendChild(g);
    box.appendChild(window.TK.note("Every page is placed onto a new page of the chosen size. Text and vectors stay real PDF content — nothing is re-rendered as an image. Pages with a rotation flag are placed at their unrotated size; rotate them first if needed."));
    box.appendChild(window.TK.button("Resize pages & download", "btn-primary", async function () {
      if (!file) return window.TK.toast(window.t("needFile"));
      try {
        var src = await window.PDFLib.PDFDocument.load(await window.TK.readFileAsArrayBuffer(file));
        var tw = SIZES[size.value][0], th = SIZES[size.value][1];
        var out = await window.PDFLib.PDFDocument.create();
        var pages = src.getPages();
        for (var i = 0; i < pages.length; i++) {
          var embedded = await out.embedPage(pages[i]);
          var pw = pages[i].getWidth(), ph = pages[i].getHeight();
          var pg = out.addPage([tw, th]);
          var w, h, x, y;
          if (mode.value === "fill") { w = tw; h = th; x = 0; y = 0; }
          else { var s = Math.min(tw / pw, th / ph); w = pw * s; h = ph * s; x = (tw - w) / 2; y = (th - h) / 2; }
          pg.drawPage(embedded, { x: x, y: y, width: w, height: h });
        }
        window.TK.downloadBlob(new Blob([await out.save()], { type: "application/pdf" }), "resized-" + size.value + ".pdf");
        window.TK.toast("Resized " + pages.length + " page(s) to " + size.value + ".");
      } catch (e) { window.TK.toast("Resize failed: " + e.message); }
    }));
  });
  registerTool("pdf-outline", function (box) {
    if (!needLib(box, "pdfjs")) return;
    var file = null, info = window.TK.el("span", "note");
    var inp = window.TK.fileInput("application/pdf", false);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); })); box.appendChild(info);
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    box.appendChild(window.TK.note("Shows the PDF's bookmark / outline tree (the table of contents the author embedded). A PDF without an outline has no tree to show — that is normal for many exported PDFs. Page numbers are shown only when the bookmark's destination can be resolved; some PDFs store destinations the browser cannot map to a page."));
    inp.addEventListener("change", async function () {
      file = inp.files[0]; if (!file) return;
      info.textContent = "Reading " + file.name + " …";
      try {
        var doc = await window.pdfjsLib.getDocument({ data: await window.TK.readFileAsArrayBuffer(file) }).promise;
        var outline = await doc.getOutline();
        if (!outline || !outline.length) {
          out.innerHTML = "<p class='note'>This PDF has no outline / bookmarks embedded. (" + doc.numPages + " pages.)</p>";
          out.hidden = false; info.textContent = file.name + " — no outline found.";
          return;
        }
        async function pageOf(item) {
          try {
            var dest = item.dest;
            if (typeof dest === "string") dest = await doc.getDestination(dest);
            if (Array.isArray(dest) && dest[0]) return (await doc.getPageIndex(dest[0])) + 1;
          } catch (e) {}
          return null;
        }
        async function render(items, depth) {
          var html = "<ul>";
          for (var i = 0; i < items.length; i++) {
            var pg = await pageOf(items[i]);
            html += "<li>" + window.TK.escapeHtml(items[i].title || "(untitled)") + (pg ? " <span class='note'>— page " + pg + "</span>" : "") + "</li>";
            if (items[i].items && items[i].items.length) html += render(items[i].items, depth + 1);
          }
          return html + "</ul>";
        }
        var total = 0;
        (function count(items) { items.forEach(function (it) { total++; if (it.items) count(it.items); }); })(outline);
        out.innerHTML = "<p><b>" + total + " bookmark(s)</b> in " + doc.numPages + " page(s).</p>" + (await render(outline, 0));
        out.hidden = false;
        info.textContent = file.name + " — " + total + " bookmark(s).";
      } catch (e) { info.textContent = "Could not read this PDF: " + e.message; }
    });
  });
})();

/* Batch 6 — PDF: text search (pdf.js) + AcroForm field lister (pdf-lib). */
"use strict";
(function () {
  registerTool("pdf-text-search", function (box) {
    if (!window.pdfjsLib) { box.appendChild(window.TK.note("This tool needs the pdf.js library from the CDN (internet). It did not load — check your connection and reload.")); return; }
    var file = null, info = window.TK.el("span", "note");
    var inp = window.TK.fileInput("application/pdf", false);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); })); box.appendChild(info);
    var phrase = window.TK.input("text", "Phrase to find, e.g. invoice total", "");
    box.appendChild(window.TK.field("Search phrase", phrase));
    var caseBox = document.createElement("input"); caseBox.type = "checkbox";
    var caseLab = window.TK.el("label", "field"); caseLab.appendChild(caseBox); caseLab.appendChild(document.createTextNode(" Match case")); box.appendChild(caseLab);
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    box.appendChild(window.TK.note("Searches the PDF's text layer only — a scanned (image-only) page has no text layer and cannot be searched. No OCR is done."));
    inp.addEventListener("change", function () { file = inp.files[0]; if (file) info.textContent = file.name + " — ready to search."; });
    box.appendChild(window.TK.button("Search", "btn-primary", async function () {
      if (!file) return window.TK.toast(window.t("needFile"));
      var q = phrase.value; if (!q) return window.TK.toast(window.t("needText"));
      info.textContent = "Searching " + file.name + " …";
      try {
        var doc = await window.pdfjsLib.getDocument({ data: await window.TK.readFileAsArrayBuffer(file) }).promise;
        var needle = caseBox.checked ? q : q.toLowerCase(), hits = 0, rows = "";
        for (var p = 1; p <= doc.numPages; p++) {
          var page = await doc.getPage(p);
          var tc = await page.getTextContent();
          var text = tc.items.map(function (it) { return it.str; }).join(" ");
          var hay = caseBox.checked ? text : text.toLowerCase();
          var idx = hay.indexOf(needle);
          while (idx !== -1) {
            hits++;
            var s0 = Math.max(0, idx - 45), s1 = Math.min(text.length, idx + q.length + 45);
            var snip = (s0 > 0 ? "… " : "") + text.slice(s0, idx) + "<b>" + window.TK.escapeHtml(text.slice(idx, idx + q.length)) + "</b>" + window.TK.escapeHtml(text.slice(idx + q.length, s1)) + (s1 < text.length ? " …" : "");
            rows += "<tr><td>" + p + "</td><td>" + snip + "</td></tr>";
            idx = hay.indexOf(needle, idx + Math.max(1, q.length));
          }
        }
        out.innerHTML = hits ? "<p><b>" + hits + " match(es)</b> for “" + window.TK.escapeHtml(q) + "”.</p><table><tr><th>Page</th><th>Snippet</th></tr>" + rows + "</table>"
          : "<p class='note'>No matches for “" + window.TK.escapeHtml(q) + "” in this PDF.</p>";
        out.hidden = false;
        info.textContent = file.name + " — " + doc.numPages + " pages searched, " + hits + " match(es).";
      } catch (e) { info.textContent = "Could not read this PDF: " + e.message; }
    }));
  });
  registerTool("pdf-form-fields", function (box) {
    if (!window.PDFLib) { box.appendChild(window.TK.note("This tool needs the pdf-lib library from the CDN (internet). It did not load — check your connection and reload.")); return; }
    var file = null, info = window.TK.el("span", "note");
    var inp = window.TK.fileInput("application/pdf", false);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); })); box.appendChild(info);
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    box.appendChild(window.TK.note("Reads AcroForm fields only. XFA forms and JavaScript-driven forms are not supported — a PDF can look like a form without having AcroForm fields."));
    inp.addEventListener("change", async function () {
      file = inp.files[0]; if (!file) return;
      info.textContent = "Reading " + file.name + " …";
      try {
        var L = window.PDFLib;
        var src = await L.PDFDocument.load(await window.TK.readFileAsArrayBuffer(file));
        var fields = src.getForm().getFields();
        if (!fields.length) { out.innerHTML = "<p class='note'>This PDF has no AcroForm fields.</p>"; out.hidden = false; info.textContent = file.name + " — no form fields."; return; }
        var rows = fields.map(function (f) {
          var type = "Unknown", value = "";
          try {
            if (f instanceof L.PDFTextField) { type = "Text field"; value = f.getText() || ""; }
            else if (f instanceof L.PDFCheckBox) { type = "Checkbox"; value = f.isChecked() ? "checked" : "unchecked"; }
            else if (f instanceof L.PDFDropdown) { type = "Dropdown"; value = (f.getSelected() || []).join(", "); }
            else if (f instanceof L.PDFRadioGroup) { type = "Radio group"; value = f.getSelected() || ""; }
            else if (f instanceof L.PDFOptionList) { type = "Option list"; value = (f.getSelected() || []).join(", "); }
            else if (f instanceof L.PDFButton) { type = "Button"; value = ""; }
          } catch (e) { value = "(could not read value)"; }
          return "<tr><td>" + window.TK.escapeHtml(f.getName()) + "</td><td>" + type + "</td><td>" + window.TK.escapeHtml(String(value)) + "</td></tr>";
        }).join("");
        out.innerHTML = "<p><b>" + fields.length + " field(s)</b> in this PDF.</p><table><tr><th>Name</th><th>Type</th><th>Value</th></tr>" + rows + "</table>";
        out.hidden = false;
        info.textContent = file.name + " — " + fields.length + " form field(s) found.";
      } catch (e) { info.textContent = "Could not read this PDF: " + e.message; }
    });
  });
})();

/* Batch 7 — PDF: link extractor + text statistics (pdf.js). */
"use strict";
(function () {
  registerTool("pdf-link-extractor", function (box) {
    if (!window.pdfjsLib) { box.appendChild(window.TK.note("This tool needs the pdf.js library from the CDN (internet). It did not load — check your connection and reload.")); return; }
    var file = null, info = window.TK.el("span", "note");
    var inp = window.TK.fileInput("application/pdf", false);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); })); box.appendChild(info);
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    box.appendChild(window.TK.note("Lists real link annotations embedded in the PDF. Plain text that merely looks like a URL (but was never turned into a link by the author) is not listed — the PDF has to contain the link."));
    inp.addEventListener("change", async function () {
      file = inp.files[0]; if (!file) return;
      info.textContent = "Reading " + file.name + " …";
      try {
        var doc = await window.pdfjsLib.getDocument({ data: await window.TK.readFileAsArrayBuffer(file) }).promise;
        var rows = "", total = 0;
        for (var p = 1; p <= doc.numPages; p++) {
          var anns = await (await doc.getPage(p)).getAnnotations();
          anns.forEach(function (a) {
            if (a.subtype !== "Link") return;
            total++;
            var target = a.url ? window.TK.escapeHtml(a.url) : (a.dest ? "Internal destination: " + window.TK.escapeHtml(typeof a.dest === "string" ? a.dest : JSON.stringify(a.dest)) : "(no target)");
            rows += "<tr><td>" + p + "</td><td>" + (a.url ? "URL" : "Internal") + "</td><td>" + target + "</td></tr>";
          });
        }
        out.innerHTML = total ? "<p><b>" + total + " link(s)</b> in " + doc.numPages + " page(s).</p><table><tr><th>Page</th><th>Type</th><th>Target</th></tr>" + rows + "</table>"
          : "<p class='note'>No link annotations found in this PDF (" + doc.numPages + " pages).</p>";
        out.hidden = false; info.textContent = file.name + " — " + total + " link(s).";
      } catch (e) { info.textContent = "Could not read this PDF: " + e.message; }
    });
  });
  registerTool("pdf-text-stats", function (box) {
    if (!window.pdfjsLib) { box.appendChild(window.TK.note("This tool needs the pdf.js library from the CDN (internet). It did not load — check your connection and reload.")); return; }
    var file = null, info = window.TK.el("span", "note");
    var inp = window.TK.fileInput("application/pdf", false);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); })); box.appendChild(info);
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    box.appendChild(window.TK.note("Counts words and characters from the PDF's text layer only — a scanned (image-only) page has no text layer and counts as zero words. No OCR is done."));
    inp.addEventListener("change", async function () {
      file = inp.files[0]; if (!file) return;
      info.textContent = "Reading " + file.name + " …";
      try {
        var doc = await window.pdfjsLib.getDocument({ data: await window.TK.readFileAsArrayBuffer(file) }).promise;
        var rows = "", tw = 0, tc = 0;
        for (var p = 1; p <= doc.numPages; p++) {
          var text = (await (await doc.getPage(p)).getTextContent()).items.map(function (it) { return it.str; }).join(" ");
          var words = text.split(/\s+/).filter(Boolean).length, chars = text.length;
          tw += words; tc += chars;
          rows += "<tr><td>" + p + "</td><td>" + words + "</td><td>" + chars + "</td></tr>";
        }
        out.innerHTML = "<p><b>" + doc.numPages + " page(s)</b> — " + tw + " words, " + tc + " characters total (average " + (doc.numPages ? Math.round(tw / doc.numPages) : 0) + " words/page).</p><table><tr><th>Page</th><th>Words</th><th>Characters</th></tr>" + rows + "</table>";
        out.hidden = false; info.textContent = file.name + " — " + tw + " words.";
      } catch (e) { info.textContent = "Could not read this PDF: " + e.message; }
    });
  });
})();

/* Batch 8 — PDF: annotation counter + word cloud (pdf.js text layer). */
"use strict";
(function () {
  /* Pure helper (also unit-tested): tally annotation subtypes. */
  function b8CountAnnotations(anns) {
    var counts = {};
    anns.forEach(function (a) {
      var s = a.subtype || "Unknown";
      counts[s] = (counts[s] || 0) + 1;
    });
    return counts;
  }
  /* Pure helper (also unit-tested): most frequent words in a text. */
  function b8TopWords(text, limit) {
    var stop = { the: 1, and: 1, of: 1, to: 1, a: 1, in: 1, is: 1, it: 1, that: 1, for: 1, on: 1, with: 1, as: 1, are: 1, was: 1, be: 1, by: 1, this: 1, at: 1, from: 1, or: 1, an: 1, not: 1, but: 1, have: 1, has: 1, had: 1, we: 1, you: 1, they: 1, he: 1, she: 1, his: 1, her: 1, their: 1, our: 1, your: 1, its: 1, if: 1, so: 1, do: 1, does: 1, can: 1, will: 1, all: 1, more: 1, one: 1, no: 1, than: 1, which: 1, when: 1, what: 1, there: 1, use: 1, used: 1, using: 1 };
    var counts = {};
    text.toLowerCase().split(/[^\p{L}\p{N}]+/u).forEach(function (w) {
      if (w.length < 3 || stop[w]) return;
      counts[w] = (counts[w] || 0) + 1;
    });
    return Object.keys(counts).map(function (w) { return { word: w, count: counts[w] }; })
      .sort(function (a, b) { return b.count - a.count || (a.word < b.word ? -1 : 1); })
      .slice(0, limit || 30);
  }
  function needPdfJs(box) {
    if (window.pdfjsLib) return true;
    box.appendChild(window.TK.note("This tool needs the pdf.js library from the CDN (internet). It did not load — check your connection and reload."));
    return false;
  }
  registerTool("pdf-annotation-counter", function (box) {
    if (!needPdfJs(box)) return;
    var file = null, info = window.TK.el("span", "note");
    var inp = window.TK.fileInput("application/pdf", false);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); })); box.appendChild(info);
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    box.appendChild(window.TK.note("Counts real PDF annotations: links, highlights, underlines, comments, stamps, form widgets and more. A PDF with no annotations at all is normal — most PDFs have none."));
    inp.addEventListener("change", async function () {
      file = inp.files[0]; if (!file) return;
      info.textContent = "Reading " + file.name + " …";
      try {
        var doc = await window.pdfjsLib.getDocument({ data: await window.TK.readFileAsArrayBuffer(file) }).promise;
        var total = {}, perPage = [], grand = 0;
        for (var p = 1; p <= doc.numPages; p++) {
          var anns = await (await doc.getPage(p)).getAnnotations();
          var c = b8CountAnnotations(anns);
          var n = anns.length; grand += n;
          perPage.push({ page: p, count: n, counts: c });
          Object.keys(c).forEach(function (k) { total[k] = (total[k] || 0) + c[k]; });
        }
        var rows = Object.keys(total).sort(function (a, b) { return total[b] - total[a]; }).map(function (k) {
          return "<tr><td>" + window.TK.escapeHtml(k) + "</td><td>" + total[k] + "</td></tr>";
        }).join("");
        var pageRows = perPage.filter(function (x) { return x.count > 0; }).map(function (x) {
          return "<tr><td>" + x.page + "</td><td>" + x.count + "</td><td>" + window.TK.escapeHtml(Object.keys(x.counts).join(", ")) + "</td></tr>";
        }).join("");
        out.innerHTML = "<p><b>" + grand + " annotation(s)</b> in " + doc.numPages + " page(s).</p>" +
          (grand ? "<table><tr><th>Type</th><th>Count</th></tr>" + rows + "</table>" +
            (pageRows ? "<table><tr><th>Page</th><th>Count</th><th>Types on this page</th></tr>" + pageRows + "</table>" : "")
            : "<p class='note'>This PDF has no annotations.</p>");
        out.hidden = false; info.textContent = file.name + " — " + grand + " annotation(s).";
      } catch (e) { info.textContent = "Could not read this PDF: " + e.message; }
    });
  });
  registerTool("pdf-word-cloud", function (box) {
    if (!needPdfJs(box)) return;
    var file = null, info = window.TK.el("span", "note");
    var inp = window.TK.fileInput("application/pdf", false);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); })); box.appendChild(info);
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    box.appendChild(window.TK.note("An approximation: it counts words from the PDF's text layer only (scanned pages have no text layer), drops common English stop-words and words shorter than 3 letters, and shows the 30 most frequent. Frequencies are exact counts — the “cloud” is a ranked bar list, not a picture."));
    inp.addEventListener("change", async function () {
      file = inp.files[0]; if (!file) return;
      info.textContent = "Reading " + file.name + " …";
      try {
        var doc = await window.pdfjsLib.getDocument({ data: await window.TK.readFileAsArrayBuffer(file) }).promise;
        var all = "";
        for (var p = 1; p <= doc.numPages; p++) {
          all += " " + (await (await doc.getPage(p)).getTextContent()).items.map(function (it) { return it.str; }).join(" ");
        }
        var top = b8TopWords(all, 30);
        if (!top.length) { out.innerHTML = "<p class='note'>No words found in this PDF's text layer (scanned pages have no text).</p>"; out.hidden = false; return; }
        var max = top[0].count;
        var rows = top.map(function (w, i) {
          return "<tr><td>" + (i + 1) + "</td><td><b>" + window.TK.escapeHtml(w.word) + "</b></td><td>" + w.count + "</td><td style='min-width:120px'><div class='meter'><i style='width:" + Math.round(w.count / max * 100) + "%'></i></div></td></tr>";
        }).join("");
        out.innerHTML = "<p><b>" + top.length + " most frequent words</b> in " + doc.numPages + " page(s).</p><table><tr><th>#</th><th>Word</th><th>Count</th><th></th></tr>" + rows + "</table>";
        out.hidden = false; info.textContent = file.name + " — " + top.length + " words listed.";
      } catch (e) { info.textContent = "Could not read this PDF: " + e.message; }
    });
  });
})();

/* Batch 9 — PDF: document info + render pages to PNG (pdf-lib / pdf.js CDN). */
"use strict";
(function () {
  function b9Need(box, lib) {
    if (lib === "pdflib" && window.PDFLib) return true;
    if (lib === "pdfjs" && window.pdfjsLib) return true;
    if (lib === "zip" && window.JSZip) return true;
    box.appendChild(window.TK.note("This tool needs the " + lib + " library from the CDN (internet). It did not load — check your connection and reload."));
    return false;
  }
  function b9PtToMm(pt) { return (pt * 25.4 / 72).toFixed(1); }
  registerTool("pdf-info", function (box) {
    if (!b9Need(box, "pdflib")) return;
    var file = null, info = window.TK.el("span", "note");
    var inp = window.TK.fileInput("application/pdf", false);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); })); box.appendChild(info);
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    box.appendChild(window.TK.note("Metadata is whatever the file itself stores — an empty field means the file never recorded it, not that the tool missed it. Page sizes are the stored page boxes, before any rotation is applied."));
    inp.addEventListener("change", async function () {
      file = inp.files[0]; if (!file) return;
      info.textContent = "Reading " + file.name + " …";
      try {
        var src = await window.PDFLib.PDFDocument.load(await window.TK.readFileAsArrayBuffer(file));
        var n = src.getPageCount(), sizes = {}, rows = "";
        for (var i = 0; i < n; i++) {
          var p = src.getPage(i), key = Math.round(p.getWidth()) + " × " + Math.round(p.getHeight()) + " pt";
          sizes[key] = (sizes[key] || 0) + 1;
        }
        var sizeText = Object.keys(sizes).map(function (k) {
          var wh = k.split(" × "); return wh[0] + " × " + wh[1] + " pt (" + b9PtToMm(parseFloat(wh[0])) + " × " + b9PtToMm(parseFloat(wh[1])) + " mm) — " + sizes[k] + " page(s)";
        }).join("<br>");
        function meta(label, v) { return "<tr><th>" + label + "</th><td>" + (v ? window.TK.escapeHtml(String(v)) : "<span class='note'>(not stored in this file)</span>") + "</td></tr>"; }
        rows += "<tr><th>File</th><td>" + window.TK.escapeHtml(file.name) + " (" + window.TK.fmtBytes(file.size) + ")</td></tr>";
        rows += "<tr><th>Pages</th><td><b>" + n + "</b></td></tr>";
        rows += "<tr><th>Page size(s)</th><td>" + sizeText + "</td></tr>";
        rows += meta("Title", src.getTitle());
        rows += meta("Author", src.getAuthor());
        rows += meta("Subject", src.getSubject());
        rows += meta("Keywords", src.getKeywords());
        rows += meta("Creator", src.getCreator());
        rows += meta("Producer", src.getProducer());
        var cd = src.getCreationDate(), md = src.getModificationDate();
        rows += meta("Created", cd ? cd.toLocaleString() : null);
        rows += meta("Modified", md ? md.toLocaleString() : null);
        out.innerHTML = "<table>" + rows + "</table>";
        out.hidden = false; info.textContent = file.name + " — done.";
      } catch (e) { info.textContent = "Could not read this PDF: " + e.message; }
    });
  });
  registerTool("pdf-to-images", function (box) {
    if (!b9Need(box, "pdfjs")) return;
    if (!b9Need(box, "zip")) return;
    var file = null, info = window.TK.el("span", "note");
    var inp = window.TK.fileInput("application/pdf", false);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); })); box.appendChild(info);
    var scaleSel = document.createElement("select"); scaleSel.className = "input";
    [["1", "1× (~72 DPI)"], ["2", "2× (~144 DPI)"], ["3", "3× (~216 DPI)"]].forEach(function (o) {
      var el = document.createElement("option"); el.value = o[0]; el.textContent = o[1]; if (o[0] === "2") el.selected = true; scaleSel.appendChild(el);
    });
    box.appendChild(window.TK.field("Render scale", scaleSel));
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    box.appendChild(window.TK.note("Each page is rendered as a PNG image at the scale you pick — the text layer is lost, because a PNG is a picture, not text. Scanned PDFs render fine, since this is visual rendering, not text extraction. Very large PDFs take a while and use a lot of memory."));
    inp.addEventListener("change", async function () {
      file = inp.files[0]; if (!file) return;
      info.textContent = "Reading " + file.name + " …";
      try {
        var doc = await window.pdfjsLib.getDocument({ data: await window.TK.readFileAsArrayBuffer(file) }).promise;
        info.textContent = file.name + " — " + doc.numPages + " page(s). Pick a scale, then render.";
        out.innerHTML = "<p><b>" + doc.numPages + " page(s)</b> ready to render.</p>"; out.hidden = false;
        out._doc = doc;
      } catch (e) { info.textContent = "Could not read this PDF: " + e.message; }
    });
    box.appendChild(window.TK.button("Render all pages & download ZIP", "btn-primary", async function () {
      if (!file || !out._doc) return window.TK.toast(window.t("needFile"));
      var doc = out._doc, scale = parseFloat(scaleSel.value) || 2;
      var zip = new window.JSZip(), base = file.name.replace(/\.pdf$/i, "");
      info.textContent = "Rendering 0 / " + doc.numPages + " …";
      try {
        for (var i = 1; i <= doc.numPages; i++) {
          var page = await doc.getPage(i);
          var vp = page.getViewport({ scale: scale });
          var cv = document.createElement("canvas"); cv.width = Math.round(vp.width); cv.height = Math.round(vp.height);
          await page.render({ canvasContext: cv.getContext("2d"), viewport: vp }).promise;
          var blob = await window.TK.canvasToBlob(cv, "image/png");
          zip.file(base + "-page-" + String(i).padStart(3, "0") + ".png", blob);
          info.textContent = "Rendering " + i + " / " + doc.numPages + " …";
        }
        var zipBlob = await zip.generateAsync({ type: "blob" });
        window.TK.downloadBlob(zipBlob, base + "-pages.zip");
        info.textContent = "Done — " + doc.numPages + " PNG(s) downloaded as " + base + "-pages.zip.";
      } catch (e) { info.textContent = "Rendering failed: " + e.message; }
    }));
  });
})();
