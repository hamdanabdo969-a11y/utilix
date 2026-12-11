/* Files tools — ZIP (JSZip CDN) + hashing (WebCrypto). */
"use strict";
(function () {
  registerTool("zip-creator", function (box) {
    var files = []; var list = window.TK.el("div", "result"); list.hidden = false; list.textContent = "No files yet.";
    var inp = window.TK.fileInput(null, true);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); }));
    inp.addEventListener("change", function () { files = Array.from(inp.files); list.innerHTML = files.map(function (f) { return window.TK.escapeHtml(f.name) + " — " + window.TK.fmtBytes(f.size); }).join("<br>"); });
    box.appendChild(list);
    box.appendChild(window.TK.button("Create .zip", "btn-primary", async function () {
      if (!window.JSZip) return window.TK.toast("JSZip did not load from the CDN — check your connection.");
      if (!files.length) return window.TK.toast(window.t("needFile"));
      var zip = new window.JSZip();
      for (var i = 0; i < files.length; i++) zip.file(files[i].name, files[i]);
      window.TK.downloadBlob(await zip.generateAsync({ type: "blob" }), "files.zip");
    }));
  });
  registerTool("file-hash", function (box) {
    var algo = document.createElement("select"); algo.className = "input";
    ["SHA-256", "SHA-384", "SHA-512"].forEach(function (a) { var o = document.createElement("option"); o.value = a; o.textContent = a; algo.appendChild(o); });
    box.appendChild(window.TK.field("Algorithm", algo));
    var inp = window.TK.fileInput(null, false); var info = window.TK.el("span", "note");
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", async function () { inp.click(); }));
    var out = window.TK.el("pre", ""); var res = window.TK.resultBox(); res.appendChild(out); box.appendChild(res); box.appendChild(info);
    inp.addEventListener("change", async function () {
      var f = inp.files[0]; if (!f) return; info.textContent = f.name + " — " + window.TK.fmtBytes(f.size);
      out.textContent = await window.TK.sha(algo.value, await window.TK.readFileAsArrayBuffer(f)); res.hidden = false;
    });
    var txt = window.TK.textarea(3, "Or type text to hash…"); box.appendChild(window.TK.field("Text to hash", txt));
    box.appendChild(window.TK.button("Hash text", "", async function () { if (!txt.value) return; out.textContent = await window.TK.sha(algo.value, new TextEncoder().encode(txt.value)); res.hidden = false; }));
    box.appendChild(window.TK.button(window.t("copy"), "", function () { window.TK.copyText(out.textContent); }));
  });
})();

/* Batch 2 — Files: type inspector (magic bytes) + batch renamer. */
"use strict";
(function () {
  var MAGIC = [
    { sig: [0x89, 0x50, 0x4E, 0x47], type: "PNG image", mime: "image/png" },
    { sig: [0xFF, 0xD8, 0xFF], type: "JPEG image", mime: "image/jpeg" },
    { sig: [0x47, 0x49, 0x46, 0x38], type: "GIF image", mime: "image/gif" },
    { sig: [0x25, 0x50, 0x44, 0x46], type: "PDF document", mime: "application/pdf" },
    { sig: [0x50, 0x4B, 0x03, 0x04], type: "ZIP archive (or Office/OpenDocument file)", mime: "application/zip" },
    { sig: [0x52, 0x49, 0x46, 0x46], type: "RIFF container (WAV / WebP / AVI — see below)", mime: "audio/wav" },
    { sig: [0x49, 0x44, 0x33], type: "MP3 audio (ID3 tag)", mime: "audio/mpeg" },
    { sig: [0xFF, 0xFB], type: "MP3 audio (frame sync)", mime: "audio/mpeg" },
    { sig: [0x1A, 0x45, 0xDF, 0xA3], type: "WebM / Matroska video", mime: "video/webm" },
    { sig: [0x00, 0x00, 0x00, 0x18, 0x66, 0x74, 0x79, 0x70], type: "MP4 video", mime: "video/mp4" },
    { sig: [0x7F, 0x45, 0x4C, 0x46], type: "Linux ELF executable", mime: "application/x-elf" },
    { sig: [0x4D, 0x5A], type: "Windows EXE / DLL (MZ)", mime: "application/x-msdownload" },
    { sig: [0x25, 0x21, 0x50, 0x53], type: "PostScript document", mime: "application/postscript" },
    { sig: [0x3C, 0x3F, 0x78, 0x6D, 0x6C], type: "XML text", mime: "text/xml" },
    { sig: [0xEF, 0xBB, 0xBF], type: "UTF-8 text (with BOM)", mime: "text/plain" }
  ];
  registerTool("file-inspector", function (box) {
    var info = window.TK.el("span", "note");
    var inp = window.TK.fileInput(null, false);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); })); box.appendChild(info);
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    inp.addEventListener("change", async function () {
      var f = inp.files[0]; if (!f) return;
      var buf = await window.TK.readFileAsArrayBuffer(f.slice(0, 64));
      var bytes = new Uint8Array(buf);
      var hex = Array.from(bytes.slice(0, 16)).map(function (b) { return b.toString(16).padStart(2, "0"); }).join(" ").toUpperCase();
      var ascii = Array.from(bytes.slice(0, 16)).map(function (b) { return (b >= 32 && b < 127) ? String.fromCharCode(b) : "."; }).join("");
      var found = null;
      MAGIC.forEach(function (m) { if (!found && m.sig.every(function (b, i) { return bytes[i] === b; })) found = m; });
      var riff = "";
      if (bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 && bytes.length >= 12) {
        var kind = String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11]);
        riff = " — RIFF form: " + kind + (kind === "WEBP" ? " (WebP image)" : kind === "WAVE" ? " (WAV audio)" : kind === "AVI " ? " (AVI video)" : "");
      }
      var rows = "<table>" +
        "<tr><th>Name</th><td>" + window.TK.escapeHtml(f.name) + "</td></tr>" +
        "<tr><th>Size</th><td>" + window.TK.fmtBytes(f.size) + " (" + f.size + " bytes)</td></tr>" +
        "<tr><th>Browser-reported type</th><td>" + window.TK.escapeHtml(f.type || "(none — unknown to the browser)") + "</td></tr>" +
        "<tr><th>Last modified</th><td>" + new Date(f.lastModified).toLocaleString() + "</td></tr>" +
        "<tr><th>First 16 bytes (hex)</th><td>" + hex + "</td></tr>" +
        "<tr><th>First 16 bytes (ASCII)</th><td>" + window.TK.escapeHtml(ascii) + "</td></tr>" +
        "<tr><th>Identified as</th><td><b>" + (found ? window.TK.escapeHtml(found.type) + riff : "Unknown signature — not in this build's table") + "</b></td></tr></table>";
      if (found && f.name.toLowerCase().split(".").pop() !== (found.mime.split("/")[1] || "")) {
        rows += "<p class='note'>Note: the file extension does not match the detected content — the file may have been renamed.</p>";
      }
      if (f.type.indexOf("image/") === 0) {
        try { var im = await window.TK.loadImage(f); rows += "<p class='note'>Image dimensions: " + im.width + " × " + im.height + " px.</p>"; } catch (e) {}
      }
      if (f.type.indexOf("text/") === 0 || f.name.match(/\.(txt|md|csv|json|html|css|js)$/i)) {
        var txt = await window.TK.readFileAsText(f.slice(0, 2000));
        rows += "<p class='note'>Text preview (first 500 chars):</p><pre>" + window.TK.escapeHtml(txt.slice(0, 500)) + "</pre>";
      }
      out.innerHTML = rows; out.hidden = false; info.textContent = f.name;
    });
    box.appendChild(window.TK.note("Identification is done from the file's first bytes (magic numbers) — a renamed file is still recognised. The table covers the most common formats; unknown files are reported as unknown, not guessed."));
  });
  registerTool("batch-renamer", function (box) {
    var files = [];
    var inp = window.TK.fileInput(null, true);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); }));
    var list = window.TK.el("div", "result"); list.hidden = false; list.textContent = "No files yet."; box.appendChild(list);
    var pattern = window.TK.input("text", "e.g. photo-{n} or {name}-v2", "photo-{n}");
    var start = window.TK.input("number", "Start number", "1"); start.min = 0;
    var g = window.TK.el("div", "row2");
    g.appendChild(window.TK.field("Rename pattern", pattern)); g.appendChild(window.TK.field("Start number", start)); box.appendChild(g);
    box.appendChild(window.TK.note("Placeholders: {n} = running number (padded to 3 digits), {name} = original name without extension, {ext} = original extension, {date} = today (YYYY-MM-DD). Example: photo-{n} → photo-001.jpg"));
    function newName(f, i) {
      var dot = f.name.lastIndexOf("."), base = dot > 0 ? f.name.slice(0, dot) : f.name, ext = dot > 0 ? f.name.slice(dot + 1) : "";
      var n = (parseInt(start.value, 10) || 1) + i;
      var d = new Date(), ds = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
      return pattern.value.replace(/\{n\}/g, String(n).padStart(3, "0")).replace(/\{name\}/g, base).replace(/\{ext\}/g, ext).replace(/\{date\}/g, ds) + (ext ? "." + ext : "");
    }
    function preview() {
      if (!files.length) { list.textContent = "No files yet."; return; }
      list.innerHTML = files.map(function (f, i) { return window.TK.escapeHtml(f.name) + " → <b>" + window.TK.escapeHtml(newName(f, i)) + "</b>"; }).join("<br>");
    }
    inp.addEventListener("change", function () { files = Array.from(inp.files); preview(); });
    [pattern, start].forEach(function (e) { e.addEventListener("input", preview); });
    box.appendChild(window.TK.button("Download renamed files as .zip", "btn-primary", async function () {
      if (!window.JSZip) return window.TK.toast("JSZip did not load from the CDN — check your connection.");
      if (!files.length) return window.TK.toast(window.t("needFile"));
      var zip = new window.JSZip();
      for (var i = 0; i < files.length; i++) zip.file(newName(files[i], i), files[i]);
      window.TK.downloadBlob(await zip.generateAsync({ type: "blob" }), "renamed.zip");
    }));
  });
})();

/* Batch 3 — Files: splitter/rejoiner + duplicate finder (SHA-256 grouping). */
"use strict";
(function () {
  registerTool("file-splitter", function (box) {
    var file = null, info = window.TK.el("span", "note");
    var inp = window.TK.fileInput(null, false);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); })); box.appendChild(info);
    inp.addEventListener("change", function () { file = inp.files[0]; if (file) info.textContent = file.name + " — " + window.TK.fmtBytes(file.size); });
    var size = window.TK.input("number", "Chunk size (MB)", "5"); size.min = 0.1; size.step = 0.5;
    box.appendChild(window.TK.field("Chunk size (MB)", size));
    box.appendChild(window.TK.button("Split & download parts as .zip", "btn-primary", async function () {
      if (!window.JSZip) return window.TK.toast("JSZip did not load from the CDN — check your connection.");
      if (!file) return window.TK.toast(window.t("needFile"));
      var chunk = Math.max(1024, Math.round((parseFloat(size.value) || 5) * 1024 * 1024));
      var n = Math.ceil(file.size / chunk);
      var zip = new window.JSZip();
      for (var i = 0; i < n; i++) {
        var part = file.slice(i * chunk, Math.min(file.size, (i + 1) * chunk));
        zip.file(file.name + ".part" + String(i + 1).padStart(3, "0") + "-of-" + String(n).padStart(3, "0"), part);
      }
      window.TK.downloadBlob(await zip.generateAsync({ type: "blob" }), file.name + "-parts.zip");
      window.TK.toast("Split into " + n + " part(s).");
    }));
    box.appendChild(window.TK.note("Part files are named like name.ext.part001-of-003 — keep the names, the rejoiner below sorts by part number."));
    var sep = window.TK.el("hr", ""); box.appendChild(window.TK.el("h3", "", "Rejoin parts"));
    var parts = [];
    var pinp = window.TK.fileInput(null, true);
    box.appendChild(window.TK.button("Choose part files", "btn-primary", function () { pinp.click(); }));
    var plist = window.TK.el("div", "result"); plist.hidden = false; plist.textContent = "No parts yet."; box.appendChild(plist);
    var outName = window.TK.input("text", "Output file name", "");
    box.appendChild(window.TK.field("Output file name (leave empty to guess from the first part)", outName));
    pinp.addEventListener("change", function () {
      parts = Array.from(pinp.files).sort(function (a, b) {
        var na = parseInt((a.name.match(/part(\d+)/) || [0, 0])[1], 10), nb = parseInt((b.name.match(/part(\d+)/) || [0, 0])[1], 10);
        return (na || 0) - (nb || 0) || a.name.localeCompare(b.name);
      });
      plist.innerHTML = parts.map(function (f) { return window.TK.escapeHtml(f.name) + " — " + window.TK.fmtBytes(f.size); }).join("<br>") || "No parts yet.";
      if (parts.length && !outName.value) {
        var m = parts[0].name.match(/^(.*)\.part\d+-of-\d+$/);
        outName.value = m ? m[1] : parts[0].name;
      }
    });
    box.appendChild(window.TK.button("Rejoin & download", "btn-primary", async function () {
      if (!parts.length) return window.TK.toast(window.t("needFile"));
      var bufs = [];
      for (var i = 0; i < parts.length; i++) bufs.push(await window.TK.readFileAsArrayBuffer(parts[i]));
      window.TK.downloadBlob(new Blob(bufs), outName.value || "rejoined.bin");
    }));
    box.appendChild(window.TK.note("Rejoining just concatenates the parts in part-number order. If a part is missing or renamed, the result will be wrong — the tool does not verify completeness beyond the part numbers in the file names."));
  });
  registerTool("duplicate-finder", function (box) {
    var files = [];
    var inp = window.TK.fileInput(null, true);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); }));
    var list = window.TK.el("div", "result"); list.hidden = false; list.textContent = "No files yet — pick a folder's files (or several files)."; box.appendChild(list);
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    box.appendChild(window.TK.note("Files are grouped by SHA-256 hash of their full contents — same hash means byte-for-byte identical, even with different names. Hashing happens in your browser; nothing is uploaded. Very large batches may take a while."));
    inp.addEventListener("change", function () {
      files = Array.from(inp.files);
      list.innerHTML = files.length + " file(s) selected — " + window.TK.fmtBytes(files.reduce(function (a, f) { return a + f.size; }, 0)) + " total.";
      out.hidden = true;
    });
    box.appendChild(window.TK.button("Find duplicates", "btn-primary", async function () {
      if (!files.length) return window.TK.toast(window.t("needFile"));
      out.innerHTML = "<p class='note'>Hashing " + files.length + " file(s)…</p>"; out.hidden = false;
      var groups = {};
      for (var i = 0; i < files.length; i++) {
        var f = files[i];
        var h = await window.TK.sha("SHA-256", await window.TK.readFileAsArrayBuffer(f));
        (groups[h] = groups[h] || []).push(f);
        out.innerHTML = "<p class='note'>Hashing… " + (i + 1) + " / " + files.length + "</p>";
      }
      var dups = Object.keys(groups).filter(function (h) { return groups[h].length > 1; });
      var wasted = 0;
      dups.forEach(function (h) { var g = groups[h]; wasted += g[0].size * (g.length - 1); });
      if (!dups.length) { out.innerHTML = "<p><b>No duplicates found</b> — all " + files.length + " file(s) have different contents.</p>"; return; }
      var html = "<p><b>" + dups.length + " duplicate group(s)</b> — keeping one copy of each would free about " + window.TK.fmtBytes(wasted) + ".</p>";
      dups.forEach(function (h, gi) {
        html += "<h3>Group " + (gi + 1) + " — " + groups[h].length + " copies · " + window.TK.fmtBytes(groups[h][0].size) + " each</h3><table><tr><th>File</th><th>Size</th><th>Modified</th></tr>";
        groups[h].forEach(function (f) { html += "<tr><td>" + window.TK.escapeHtml(f.name) + "</td><td>" + window.TK.fmtBytes(f.size) + "</td><td>" + new Date(f.lastModified).toLocaleDateString() + "</td></tr>"; });
        html += "</table>";
      });
      out.innerHTML = html;
    }));
  });
})();

/* Batch 4 — Files: byte comparator + text-file line counter (batch). */
"use strict";
(function () {
  registerTool("file-comparator", function (box) {
    var fileA = null, fileB = null;
    var infoA = window.TK.el("span", "note"), infoB = window.TK.el("span", "note");
    var inA = window.TK.fileInput(null, false), inB = window.TK.fileInput(null, false);
    var g = window.TK.el("div", "row2");
    var colA = window.TK.el("div", "");
    colA.appendChild(window.TK.button("Choose file A", "btn-primary", function () { inA.click(); })); colA.appendChild(infoA);
    var colB = window.TK.el("div", "");
    colB.appendChild(window.TK.button("Choose file B", "btn-primary", function () { inB.click(); })); colB.appendChild(infoB);
    g.appendChild(colA); g.appendChild(colB); box.appendChild(g);
    inA.addEventListener("change", function () { fileA = inA.files[0]; if (fileA) infoA.textContent = fileA.name + " — " + window.TK.fmtBytes(fileA.size); });
    inB.addEventListener("change", function () { fileB = inB.files[0]; if (fileB) infoB.textContent = fileB.name + " — " + window.TK.fmtBytes(fileB.size); });
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    box.appendChild(window.TK.note("Compares bytes, not names or dates: two files with different names are identical if every byte matches. Hashing (SHA-256) is done first for speed; only if the hashes differ does it scan for the first differing byte. Everything happens in your browser."));
    box.appendChild(window.TK.button("Compare", "btn-primary", async function () {
      if (!fileA || !fileB) return window.TK.toast("Choose both files first.");
      out.hidden = false;
      out.innerHTML = "<p class='note'>Comparing " + window.TK.escapeHtml(fileA.name) + " (" + window.TK.fmtBytes(fileA.size) + ") with " + window.TK.escapeHtml(fileB.name) + " (" + window.TK.fmtBytes(fileB.size) + ")…</p>";
      try {
        var hA = await window.TK.sha("SHA-256", await window.TK.readFileAsArrayBuffer(fileA));
        var hB = await window.TK.sha("SHA-256", await window.TK.readFileAsArrayBuffer(fileB));
        if (hA === hB) {
          out.innerHTML = "<p><b>✓ Identical</b> — both files are byte-for-byte the same (" + window.TK.fmtBytes(fileA.size) + ").</p><p class='note'>SHA-256: " + hA + "</p>";
          return;
        }
        var html = "<p><b>✗ Different</b></p><table>" +
          "<tr><th></th><th>File A</th><th>File B</th></tr>" +
          "<tr><th>Size</th><td>" + window.TK.fmtBytes(fileA.size) + " (" + fileA.size + " bytes)</td><td>" + window.TK.fmtBytes(fileB.size) + " (" + fileB.size + " bytes)</td></tr></table>";
        if (fileA.size !== fileB.size) {
          html += "<p class='note'>The sizes already differ, so the files cannot be identical. The first differing byte is at or before offset " + Math.min(fileA.size, fileB.size) + " (the end of the shorter file).</p>";
        } else {
          var CHUNK = 1024 * 1024, first = -1, bA = 0, bB = 0;
          for (var off = 0; off < fileA.size && first === -1; off += CHUNK) {
            var a = new Uint8Array(await window.TK.readFileAsArrayBuffer(fileA.slice(off, off + CHUNK)));
            var b = new Uint8Array(await window.TK.readFileAsArrayBuffer(fileB.slice(off, off + CHUNK)));
            for (var i = 0; i < a.length; i++) {
              if (a[i] !== b[i]) { first = off + i; bA = a[i]; bB = b[i]; break; }
            }
          }
          html += "<p>First difference at byte offset <b>" + first + "</b> (0x" + first.toString(16).toUpperCase() + ") — file A has byte " + bA + " (0x" + bA.toString(16).padStart(2, "0") + "), file B has byte " + bB + " (0x" + bB.toString(16).padStart(2, "0") + ").</p>";
        }
        out.innerHTML = html;
      } catch (e) { out.innerHTML = "<p class='note'>Comparison failed: " + window.TK.escapeHtml(e.message) + "</p>"; }
    }));
  });
  registerTool("text-line-counter", function (box) {
    var files = [];
    var inp = window.TK.fileInput(".txt,.md,.csv,.json,.log,.js,.css,.html,text/plain", true);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); }));
    var list = window.TK.el("div", "result"); list.hidden = false; list.textContent = "No files yet — pick one or several text files."; box.appendChild(list);
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    box.appendChild(window.TK.note("Counts lines, words and characters per file, plus totals. A line is counted by line breaks — a file with no trailing newline still counts its last line. Binary files (images, PDFs, ZIPs) will give meaningless numbers, so this tool is for text files only."));
    inp.addEventListener("change", function () {
      files = Array.from(inp.files);
      list.innerHTML = files.length + " file(s) selected — " + window.TK.fmtBytes(files.reduce(function (a, f) { return a + f.size; }, 0)) + " total.";
      out.hidden = true;
    });
    box.appendChild(window.TK.button("Count lines", "btn-primary", async function () {
      if (!files.length) return window.TK.toast(window.t("needFile"));
      var rows = [], tot = { lines: 0, words: 0, chars: 0, nonEmpty: 0 };
      for (var i = 0; i < files.length; i++) {
        var f = files[i];
        var text = await window.TK.readFileAsText(f);
        var lines = text === "" ? [] : text.replace(/\r\n/g, "\n").replace(/\r/g, "\n").split("\n");
        if (text !== "" && text.charAt(text.length - 1) === "\n") lines.pop();
        var words = text.trim() === "" ? 0 : text.trim().split(/\s+/).length;
        var nonEmpty = lines.filter(function (l) { return l.trim() !== ""; }).length;
        rows.push({ name: f.name, size: f.size, lines: lines.length, words: words, chars: text.length, nonEmpty: nonEmpty });
        tot.lines += lines.length; tot.words += words; tot.chars += text.length; tot.nonEmpty += nonEmpty;
      }
      out.innerHTML = "<table><tr><th>File</th><th>Size</th><th>Lines</th><th>Non-empty</th><th>Words</th><th>Chars</th></tr>" +
        rows.map(function (r) { return "<tr><td>" + window.TK.escapeHtml(r.name) + "</td><td>" + window.TK.fmtBytes(r.size) + "</td><td>" + r.lines + "</td><td>" + r.nonEmpty + "</td><td>" + r.words + "</td><td>" + r.chars + "</td></tr>"; }).join("") +
        "<tr><th>Total (" + rows.length + " file(s))</th><th></th><th>" + tot.lines + "</th><th>" + tot.nonEmpty + "</th><th>" + tot.words + "</th><th>" + tot.chars + "</th></tr></table>";
      out.hidden = false;
    }));
  });
})();

/* Batch 5 — Files: text-file merger + folder tree printer (webkitdirectory). */
"use strict";
(function () {
  registerTool("file-merger", function (box) {
    var files = [];
    var list = window.TK.el("div", "result"); list.hidden = true; box.appendChild(list);
    var inp = window.TK.fileInput("text/*,.txt,.md,.csv,.json,.log", true);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); }));
    var sep = document.createElement("select"); sep.className = "input";
    [["newline", "Single newline between files"], ["blank", "Blank line between files"], ["none", "No separator (join directly)"], ["header", "File-name header line between files"]].forEach(function (p) { var o = document.createElement("option"); o.value = p[0]; o.textContent = p[1]; sep.appendChild(o); });
    box.appendChild(window.TK.field("Separator between files", sep));
    var out = window.TK.textarea(8, "Merged preview"); out.readOnly = true;
    box.appendChild(window.TK.field("Merged preview", out));
    function drawList() {
      list.hidden = false; list.innerHTML = "";
      files.forEach(function (f, i) {
        var row = window.TK.el("div", "actions");
        row.appendChild(window.TK.el("b", "", (i + 1) + ". " + f.name + " (" + window.TK.fmtBytes(f.size) + ")"));
        row.appendChild(window.TK.button("↑", "", function () { if (i > 0) { var t = files[i - 1]; files[i - 1] = files[i]; files[i] = t; drawList(); } }));
        row.appendChild(window.TK.button("↓", "", function () { if (i < files.length - 1) { var t = files[i + 1]; files[i + 1] = files[i]; files[i] = t; drawList(); } }));
        row.appendChild(window.TK.button("✕", "", function () { files.splice(i, 1); drawList(); }));
        list.appendChild(row);
      });
      if (!files.length) list.innerHTML = "<p class='note'>No files yet.</p>";
    }
    inp.addEventListener("change", function () { files = files.concat(Array.from(inp.files)); drawList(); });
    drawList();
    box.appendChild(window.TK.button("Merge & download merged.txt", "btn-primary", async function () {
      if (!files.length) return window.TK.toast(window.t("needFile"));
      var parts = [];
      for (var i = 0; i < files.length; i++) {
        var text = await window.TK.readFileAsText(files[i]);
        if (sep.value === "header") parts.push("===== " + files[i].name + " =====\n" + text);
        else parts.push(text);
      }
      var joiner = sep.value === "blank" ? "\n\n" : sep.value === "none" ? "" : "\n";
      var merged = parts.join(joiner);
      out.value = merged.slice(0, 20000) + (merged.length > 20000 ? "\n… (preview cut at 20,000 characters — the download has the full text)" : "");
      window.TK.downloadText(merged, "merged.txt");
    }));
    box.appendChild(window.TK.note("Text files only — binary files (images, PDFs, ZIPs) will come out as unreadable characters. Files are joined in the order shown; use ↑ / ↓ to reorder."));
  });
  registerTool("folder-tree", function (box) {
    var inp = document.createElement("input"); inp.type = "file";
    inp.setAttribute("webkitdirectory", ""); inp.setAttribute("directory", "");
    var info = window.TK.el("span", "note");
    box.appendChild(window.TK.button("Choose a folder", "btn-primary", function () { inp.click(); })); box.appendChild(info);
    var out = window.TK.textarea(12, "Folder tree appears here…"); out.readOnly = true; out.style.fontFamily = "monospace";
    box.appendChild(window.TK.field("Tree", out));
    var row = window.TK.el("div", "actions");
    row.appendChild(window.TK.button(window.t("copy"), "", function () { if (out.value) window.TK.copyText(out.value); }));
    row.appendChild(window.TK.button(window.t("download") + " .txt", "", function () { if (out.value) window.TK.downloadText(out.value, "folder-tree.txt"); }));
    box.appendChild(row);
    box.appendChild(window.TK.note("The browser only reveals file names and sizes — never the contents — and only for the folder you pick. In some browsers the folder picker is labelled \"Upload\"; nothing is uploaded, everything stays on your device."));
    inp.addEventListener("change", function () {
      var files = Array.from(inp.files || []);
      if (!files.length) { info.textContent = "No files in that folder."; return; }
      files.sort(function (a, b) { return (a.webkitRelativePath || a.name).localeCompare(b.webkitRelativePath || b.name); });
      var root = files[0].webkitRelativePath ? files[0].webkitRelativePath.split("/")[0] : "folder";
      var total = files.reduce(function (s, f) { return s + f.size; }, 0);
      info.textContent = files.length + " file(s) — " + window.TK.fmtBytes(total);
      // Build a nested tree, then print it with ├── │ └── lines.
      var tree = {};
      files.forEach(function (f) {
        var parts = (f.webkitRelativePath || f.name).split("/");
        parts.shift();
        var node = tree;
        parts.forEach(function (p, i) {
          if (i === parts.length - 1) node[p] = f.size;
          else { node[p] = node[p] || {}; node = node[p]; }
        });
      });
      var lines = [root + "/"];
      function walk(node, prefix) {
        var keys = Object.keys(node);
        keys.forEach(function (k, i) {
          var last = i === keys.length - 1;
          var branch = last ? "└── " : "├── ";
          if (typeof node[k] === "number") lines.push(prefix + branch + k + "  (" + window.TK.fmtBytes(node[k]) + ")");
          else {
            lines.push(prefix + branch + k + "/");
            walk(node[k], prefix + (last ? "    " : "│   "));
          }
        });
      }
      walk(tree, "");
      out.value = lines.join("\n");
    });
  });
})();

/* Batch 6 — Files: extension lister + size sorter (batch tools, no upload). */
"use strict";
(function () {
  var MIME_GUESS = {
    jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", gif: "image/gif", webp: "image/webp", svg: "image/svg+xml", bmp: "image/bmp", ico: "image/x-icon",
    pdf: "application/pdf", zip: "application/zip", json: "application/json", xml: "text/xml", html: "text/html", htm: "text/html", css: "text/css", js: "text/javascript", md: "text/markdown",
    txt: "text/plain", csv: "text/csv", tsv: "text/tab-separated-values", srt: "application/x-subrip",
    mp3: "audio/mpeg", wav: "audio/wav", ogg: "audio/ogg", webm: "video/webm", mp4: "video/mp4", mov: "video/quicktime", mkv: "video/x-matroska", avi: "video/x-msvideo",
    doc: "application/msword", docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    xls: "application/vnd.ms-excel", xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    ppt: "application/vnd.ms-powerpoint", pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    exe: "application/x-msdownload", apk: "application/vnd.android.package-archive", dmg: "application/x-apple-diskimage",
    gz: "application/gzip", tar: "application/x-tar", "7z": "application/x-7z-compressed", rar: "application/vnd.rar"
  };
  function extOf(name) {
    var i = name.lastIndexOf(".");
    if (i <= 0 || i === name.length - 1) return "";
    return name.slice(i + 1).toLowerCase();
  }
  registerTool("file-extension-lister", function (box) {
    var files = [], info = window.TK.el("span", "note");
    var inp = window.TK.fileInput("", true);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); })); box.appendChild(info);
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    box.appendChild(window.TK.note("The MIME type is a GUESS from the extension (a local table) — the browser's own reported type is shown too when it has one. Only names and sizes are read; file contents are never opened."));
    inp.addEventListener("change", function () {
      files = Array.from(inp.files);
      if (!files.length) return;
      var rows = files.map(function (f) {
        var ext = extOf(f.name), guess = ext ? (MIME_GUESS[ext] || "unknown extension") : "(no extension)";
        return "<tr><td>" + window.TK.escapeHtml(f.name) + "</td><td>" + (ext ? "." + window.TK.escapeHtml(ext) : "—") + "</td><td>" + window.TK.escapeHtml(guess) + "</td><td>" + window.TK.escapeHtml(f.type || "—") + "</td><td>" + window.TK.fmtBytes(f.size) + "</td></tr>";
      }).join("");
      out.innerHTML = "<table><tr><th>File</th><th>Extension</th><th>MIME guess</th><th>Browser reports</th><th>Size</th></tr>" + rows + "</table>";
      out.hidden = false;
      info.textContent = files.length + " file(s) listed.";
    });
  });
  registerTool("file-size-sorter", function (box) {
    var files = [], info = window.TK.el("span", "note");
    var inp = window.TK.fileInput("", true);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); })); box.appendChild(info);
    var dir = document.createElement("select"); dir.className = "input";
    [["desc", "Largest first"], ["asc", "Smallest first"]].forEach(function (p) { var o = document.createElement("option"); o.value = p[0]; o.textContent = p[1]; dir.appendChild(o); });
    box.appendChild(window.TK.field("Sort order", dir));
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    function render() {
      if (!files.length) return;
      var sorted = files.slice().sort(function (a, b) { return dir.value === "desc" ? b.size - a.size : a.size - b.size; });
      var total = files.reduce(function (s, f) { return s + f.size; }, 0);
      var rows = sorted.map(function (f, i) {
        return "<tr><td>" + (i + 1) + "</td><td>" + window.TK.escapeHtml(f.name) + "</td><td>" + window.TK.fmtBytes(f.size) + "</td><td>" + f.size.toLocaleString("en-US") + " bytes</td></tr>";
      }).join("");
      out.innerHTML = "<p><b>" + files.length + " file(s)</b> — total " + window.TK.fmtBytes(total) + " · largest " + window.TK.escapeHtml(sorted[0].name) + " (" + window.TK.fmtBytes(sorted[0].size) + ") · smallest " + window.TK.escapeHtml(sorted[sorted.length - 1].name) + " (" + window.TK.fmtBytes(sorted[sorted.length - 1].size) + ").</p>" +
        "<table><tr><th>#</th><th>File</th><th>Size</th><th>Exact bytes</th></tr>" + rows + "</table>";
      out.hidden = false;
    }
    inp.addEventListener("change", function () { files = Array.from(inp.files); info.textContent = files.length + " file(s) chosen."; render(); });
    dir.addEventListener("change", render);
    box.appendChild(window.TK.button(window.t("download") + " sorted list .txt", "", function () {
      if (!files.length) return window.TK.toast(window.t("needFile"));
      var sorted = files.slice().sort(function (a, b) { return dir.value === "desc" ? b.size - a.size : a.size - b.size; });
      var txt = sorted.map(function (f, i) { return (i + 1) + ". " + f.name + " — " + f.size + " bytes (" + window.TK.fmtBytes(f.size) + ")"; }).join("\n");
      window.TK.downloadText(txt + "\n\nTotal: " + files.length + " files, " + files.reduce(function (s, f) { return s + f.size; }, 0) + " bytes.", "sorted-files.txt");
    }));
  });
})();

/* Batch 7 — Files: file name cleaner + empty file finder. */
"use strict";
(function () {
  /* Pure helper (also unit-tested): clean one file name. */
  function b7CleanName(name, opts) {
    var dot = name.lastIndexOf("."), base = dot > 0 ? name.slice(0, dot) : name, ext = dot > 0 ? name.slice(dot) : "";
    if (opts.stripAccents) base = base.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    base = base.replace(/\s+/g, opts.spaceChar || "-");
    base = base.replace(/[^A-Za-z0-9._-]/g, "");
    base = base.replace(/[-_]{2,}/g, function (m) { return m[0]; }).replace(/^[-_.]+|[-_.]+$/g, "");
    if (opts.lowercase) { base = base.toLowerCase(); ext = ext.toLowerCase(); }
    if (!base) base = "file";
    return base + ext;
  }
  registerTool("file-name-cleaner", function (box) {
    if (!window.JSZip) { box.appendChild(window.TK.note("This tool needs the JSZip library from the CDN (internet) to build the download. It did not load — check your connection and reload.")); return; }
    var files = [], info = window.TK.el("span", "note");
    var inp = window.TK.fileInput(null, true);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); })); box.appendChild(info);
    var spaceSel = document.createElement("select"); spaceSel.className = "input";
    [["-", "Spaces → dash (-)"], ["_", "Spaces → underscore (_)"], ["", "Remove spaces"]].forEach(function (p) { var o = document.createElement("option"); o.value = p[0]; o.textContent = p[1]; spaceSel.appendChild(o); });
    var lower = document.createElement("input"); lower.type = "checkbox";
    var accents = document.createElement("input"); accents.type = "checkbox"; accents.checked = true;
    var g = window.TK.el("div", "row3");
    g.appendChild(window.TK.field("Spaces", spaceSel));
    var l1 = window.TK.el("label", "field"); l1.appendChild(lower); l1.appendChild(document.createTextNode(" Lowercase")); g.appendChild(l1);
    var l2 = window.TK.el("label", "field"); l2.appendChild(accents); l2.appendChild(document.createTextNode(" Strip accents")); g.appendChild(l2);
    box.appendChild(g);
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    box.appendChild(window.TK.note("Preview every new name before downloading — nothing is renamed on your computer; you download a ZIP with copies under the cleaned names. Two files that clean to the same name get a -2, -3 suffix."));
    function opts() { return { spaceChar: spaceSel.value, lowercase: lower.checked, stripAccents: accents.checked }; }
    function draw() {
      if (!files.length) { out.hidden = true; return; }
      var seen = {}, rows = files.map(function (f) {
        var clean = b7CleanName(f.name, opts());
        if (seen[clean] != null) {
          seen[clean]++;
          var dot = clean.lastIndexOf(".");
          clean = (dot > 0 ? clean.slice(0, dot) : clean) + "-" + (seen[clean] + 1) + (dot > 0 ? clean.slice(dot) : "");
        } else seen[clean] = 0;
        return "<tr><td>" + window.TK.escapeHtml(f.name) + "</td><td>" + window.TK.escapeHtml(clean) + "</td></tr>";
      }).join("");
      out.innerHTML = "<p><b>" + files.length + " file(s)</b> — preview:</p><table><tr><th>Original name</th><th>Cleaned name</th></tr>" + rows + "</table>";
      out.hidden = false;
    }
    inp.addEventListener("change", function () { files = Array.from(inp.files || []); info.textContent = files.length + " file(s) selected."; draw(); });
    [spaceSel, lower, accents].forEach(function (e) { e.addEventListener("change", draw); });
    box.appendChild(window.TK.button("Download cleaned files as ZIP", "btn-primary", async function () {
      if (!files.length) return window.TK.toast(window.t("needFile"));
      var zip = new window.JSZip(), seen = {};
      for (var i = 0; i < files.length; i++) {
        var clean = b7CleanName(files[i].name, opts());
        if (seen[clean] != null) { seen[clean]++; var dot = clean.lastIndexOf("."); clean = (dot > 0 ? clean.slice(0, dot) : clean) + "-" + (seen[clean] + 1) + (dot > 0 ? clean.slice(dot) : ""); }
        else seen[clean] = 0;
        zip.file(clean, await window.TK.readFileAsArrayBuffer(files[i]));
      }
      window.TK.downloadBlob(await zip.generateAsync({ type: "blob" }), "cleaned-files.zip");
    }));
  });
  registerTool("empty-file-finder", function (box) {
    var info = window.TK.el("span", "note");
    var inp = window.TK.fileInput(null, true);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); })); box.appendChild(info);
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    box.appendChild(window.TK.note("Lists files that are exactly 0 bytes. A file can be 0 bytes because a download or save failed — or because it is meant to be a placeholder. Only names and sizes are read; contents are never opened."));
    inp.addEventListener("change", function () {
      var files = Array.from(inp.files || []);
      var empty = files.filter(function (f) { return f.size === 0; });
      out.innerHTML = empty.length
        ? "<p><b>" + empty.length + " empty file(s)</b> out of " + files.length + " checked:</p><ul>" + empty.map(function (f) { return "<li>" + window.TK.escapeHtml(f.name) + "</li>"; }).join("") + "</ul>"
        : "<p class='note'>No empty files — all " + files.length + " file(s) have content.</p>";
      out.hidden = false;
      info.textContent = files.length + " file(s) checked, " + empty.length + " empty.";
    });
  });
})();

/* Batch 8 — Files: human size formatter + last-modified sorter. */
"use strict";
(function () {
  /* Pure helper (also unit-tested): bytes → human-readable size. */
  function b8FormatBytes(n) {
    if (n < 0) return "0 B";
    if (n < 1024) return n + " B";
    var units = ["KB", "MB", "GB", "TB"], v = n, i = -1;
    do { v /= 1024; i++; } while (v >= 1024 && i < units.length - 1);
    return (Math.round(v * 100) / 100) + " " + units[i];
  }
  function fileTable(files, cols) {
    var rows = files.map(function (f) {
      return "<tr>" + cols.map(function (c) { return "<td>" + c(f) + "</td>"; }).join("") + "</tr>";
    }).join("");
    return rows;
  }
  registerTool("file-size-formatter", function (box) {
    var info = window.TK.el("span", "note");
    var inp = window.TK.fileInput("", true);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); })); box.appendChild(info);
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    box.appendChild(window.TK.note("Sizes are decimal-friendly binary units (1 KB = 1024 B) — the same convention your operating system uses. Nothing is uploaded; the list is built from the files you pick."));
    inp.addEventListener("change", function () {
      var files = Array.from(inp.files || []);
      if (!files.length) return;
      var total = files.reduce(function (s, f) { return s + f.size; }, 0);
      var rows = fileTable(files, [
        function (f) { return window.TK.escapeHtml(f.name); },
        function (f) { return f.size.toLocaleString() + " B"; },
        function (f) { return "<b>" + b8FormatBytes(f.size) + "</b>"; },
        function (f) { return window.TK.escapeHtml(f.type || "(no type reported)"); }
      ]);
      out.innerHTML = "<p><b>" + files.length + " file(s)</b> — total " + b8FormatBytes(total) + " (" + total.toLocaleString() + " B).</p>" +
        "<table><tr><th>File</th><th>Exact bytes</th><th>Human size</th><th>Type</th></tr>" + rows + "</table>";
      out.hidden = false;
      info.textContent = files.length + " file(s) — total " + b8FormatBytes(total) + ".";
    });
  });
  registerTool("file-modified-sorter", function (box) {
    var info = window.TK.el("span", "note");
    var inp = window.TK.fileInput("", true);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); })); box.appendChild(info);
    var dir = document.createElement("select"); dir.className = "input";
    [["desc", "Newest first"], ["asc", "Oldest first"]].forEach(function (p) { var o = document.createElement("option"); o.value = p[0]; o.textContent = p[1]; dir.appendChild(o); });
    box.appendChild(window.TK.field("Order", dir));
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    box.appendChild(window.TK.note("Dates come from the files themselves (last-modified time). A file copied from elsewhere keeps its original date, so a “new” copy can sort as old — that is the file's own timestamp, not a mistake."));
    var files = [];
    function draw() {
      if (!files.length) { out.hidden = true; return; }
      var sorted = files.slice().sort(function (a, b) { return dir.value === "desc" ? b.lastModified - a.lastModified : a.lastModified - b.lastModified; });
      var rows = fileTable(sorted, [
        function (f) { return window.TK.escapeHtml(f.name); },
        function (f) { return new Date(f.lastModified).toLocaleString(); },
        function (f) { return b8FormatBytes(f.size); }
      ]);
      out.innerHTML = "<p><b>" + files.length + " file(s)</b>, " + (dir.value === "desc" ? "newest first" : "oldest first") + ".</p>" +
        "<table><tr><th>File</th><th>Last modified</th><th>Size</th></tr>" + rows + "</table>";
      out.hidden = false;
    }
    dir.addEventListener("change", draw);
    inp.addEventListener("change", function () {
      files = Array.from(inp.files || []);
      info.textContent = files.length + " file(s) loaded.";
      draw();
    });
  });
})();

/* Batch 9 — Files: file type counter + natural file-name sorter (fully client-side). */
"use strict";
(function () {
  /* Pure helper (also unit-tested): split a string into digit / non-digit chunks for natural sort. */
  function b9NaturalChunks(s) {
    var chunks = [], cur = "", isDigit = null;
    for (var i = 0; i < s.length; i++) {
      var d = s[i] >= "0" && s[i] <= "9";
      if (isDigit === null) { isDigit = d; cur = s[i]; }
      else if (d === isDigit) cur += s[i];
      else { chunks.push({ t: cur, n: isDigit }); cur = s[i]; isDigit = d; }
    }
    if (cur) chunks.push({ t: cur, n: isDigit });
    return chunks;
  }
  /* Pure helper (also unit-tested): natural comparison — file2 sorts before file10. */
  function b9NaturalCompare(a, b) {
    var ca = b9NaturalChunks(a), cb = b9NaturalChunks(b);
    for (var i = 0; i < Math.max(ca.length, cb.length); i++) {
      if (!ca[i]) return -1;
      if (!cb[i]) return 1;
      if (ca[i].n && cb[i].n) {
        var diff = parseInt(ca[i].t, 10) - parseInt(cb[i].t, 10);
        if (diff) return diff;
        if (ca[i].t.length !== cb[i].t.length) return ca[i].t.length - cb[i].t.length;
      } else if (ca[i].t !== cb[i].t) return ca[i].t < cb[i].t ? -1 : 1;
    }
    return 0;
  }
  registerTool("file-type-counter", function (box) {
    var files = [], info = window.TK.el("span", "note");
    var inp = window.TK.fileInput(null, true);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); })); box.appendChild(info);
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    box.appendChild(window.TK.note("Extensions are read from the file name only, lower-cased — a renamed file keeps its name's extension. Contents are never read, and nothing leaves your device."));
    inp.addEventListener("change", function () {
      files = Array.from(inp.files);
      if (!files.length) { out.hidden = true; info.textContent = ""; return; }
      var groups = {};
      files.forEach(function (f) {
        var m = f.name.match(/\.([^.]+)$/);
        var ext = m ? m[1].toLowerCase() : "(no extension)";
        groups[ext] = groups[ext] || { count: 0, size: 0 };
        groups[ext].count++; groups[ext].size += f.size;
      });
      var total = files.length, totalSize = files.reduce(function (a, f) { return a + f.size; }, 0);
      var keys = Object.keys(groups).sort(function (a, b) { return groups[b].count - groups[a].count; });
      var rows = "<tr><th>Extension</th><th>Files</th><th>Share</th><th>Total size</th></tr>";
      keys.forEach(function (k) {
        rows += "<tr><td>." + window.TK.escapeHtml(k) + "</td><td>" + groups[k].count + "</td><td>" + Math.round(groups[k].count / total * 100) + "%</td><td>" + window.TK.fmtBytes(groups[k].size) + "</td></tr>";
      });
      rows += "<tr><td><b>Total</b></td><td><b>" + total + "</b></td><td><b>100%</b></td><td><b>" + window.TK.fmtBytes(totalSize) + "</b></td></tr>";
      out.innerHTML = "<table>" + rows + "</table>";
      out.hidden = false;
      info.textContent = total + " file(s), " + keys.length + " type(s).";
    });
  });
  registerTool("file-natural-sorter", function (box) {
    var files = [], info = window.TK.el("span", "note");
    var inp = window.TK.fileInput(null, true);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); })); box.appendChild(info);
    var dir = document.createElement("select"); dir.className = "input";
    [["asc", "A → Z (natural)"], ["desc", "Z → A (natural)"]].forEach(function (o) {
      var el = document.createElement("option"); el.value = o[0]; el.textContent = o[1]; dir.appendChild(el);
    });
    box.appendChild(window.TK.field("Order", dir));
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    box.appendChild(window.TK.note("Natural sort splits names into text and number runs, so file2 comes before file10 and chapter9 before chapter10. Sorting is by name only — file contents and dates are ignored, and no files are renamed or moved."));
    function render() {
      if (!files.length) { out.hidden = true; return; }
      var names = files.map(function (f) { return f.name; });
      names.sort(function (a, b) { var c = b9NaturalCompare(a, b); return dir.value === "desc" ? -c : c; });
      out.innerHTML = "<ol>" + names.map(function (n) { return "<li>" + window.TK.escapeHtml(n) + "</li>"; }).join("") + "</ol>";
      out.hidden = false;
      info.textContent = names.length + " file(s) sorted.";
    }
    inp.addEventListener("change", function () { files = Array.from(inp.files); render(); });
    dir.addEventListener("change", render);
    var row = window.TK.el("div", "actions");
    row.appendChild(window.TK.button("Copy list", "", function () {
      if (!files.length) return window.TK.toast(window.t("needFile"));
      var names = files.map(function (f) { return f.name; });
      names.sort(function (a, b) { var c = b9NaturalCompare(a, b); return dir.value === "desc" ? -c : c; });
      window.TK.copyText(names.join("\n"));
    }));
    row.appendChild(window.TK.button(window.t("download") + " .txt", "", function () {
      if (!files.length) return window.TK.toast(window.t("needFile"));
      var names = files.map(function (f) { return f.name; });
      names.sort(function (a, b) { var c = b9NaturalCompare(a, b); return dir.value === "desc" ? -c : c; });
      window.TK.downloadText(names.join("\n"), "sorted-files.txt", "text/plain;charset=utf-8");
    }));
    box.appendChild(row);
  });
})();
