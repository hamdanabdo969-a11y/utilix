/* Data tools — JSON + CSV, pure JavaScript. */
"use strict";
(function () {
  registerTool("json-formatter", function (box) {
    var inp = window.TK.textarea(8, '{"name": "Utilix"}'); box.appendChild(window.TK.field("JSON input", inp));
    var out = window.TK.el("pre", ""); var res = window.TK.resultBox(); res.appendChild(out); box.appendChild(res);
    var row = window.TK.el("div", "actions");
    row.appendChild(window.TK.button("Format", "btn-primary", function () { run(2); }));
    row.appendChild(window.TK.button("Minify", "", function () { run(0); }));
    row.appendChild(window.TK.button(window.t("copy"), "", function () { window.TK.copyText(out.textContent); }));
    box.appendChild(row);
    function run(spaces) {
      try { var v = JSON.parse(inp.value); out.textContent = JSON.stringify(v, null, spaces || undefined); res.hidden = false; }
      catch (e) { out.textContent = window.t("invalidJson") + e.message; res.hidden = false; }
    }
  });
  function parseCSV(text) {
    var rows = [], row = [], cur = "", q = false;
    for (var i = 0; i < text.length; i++) { var c = text[i];
      if (q) { if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
      else if (c === '"') q = true; else if (c === ",") { row.push(cur); cur = ""; }
      else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; row.push(cur); rows.push(row); row = []; cur = ""; }
      else cur += c; }
    if (cur !== "" || row.length) { row.push(cur); rows.push(row); } return rows;
  }
  registerTool("csv-to-json", function (box) {
    var inp = window.TK.textarea(8, "name,age\nAda,36\nGrace,28"); box.appendChild(window.TK.field("CSV input (first row = headers)", inp));
    var out = window.TK.el("pre", ""); var res = window.TK.resultBox(); res.appendChild(out); box.appendChild(res);
    var row = window.TK.el("div", "actions");
    row.appendChild(window.TK.button("Convert", "btn-primary", function () {
      var rows = parseCSV(inp.value).filter(function (r) { return r.some(function (c) { return c.trim() !== ""; }); });
      if (rows.length < 2) { out.textContent = "Need a header row plus at least one data row."; res.hidden = false; return; }
      var head = rows[0], arr = rows.slice(1).map(function (r) { var o = {}; head.forEach(function (h, i) { o[h.trim() || ("col" + i)] = (r[i] || "").trim(); }); return o; });
      out.textContent = JSON.stringify(arr, null, 2); res.hidden = false;
    }));
    row.appendChild(window.TK.button(window.t("download"), "", function () { if (out.textContent) window.TK.downloadText(out.textContent, "data.json", "application/json"); }));
    box.appendChild(row);
  });
})();

/* Batch 2 — Data: JSON to CSV + CSV sort & filter. */
"use strict";
(function () {
  function parseCSV2(text) {
    var rows = [], row = [], cur = "", q = false;
    for (var i = 0; i < text.length; i++) { var c = text[i];
      if (q) { if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
      else if (c === '"') q = true; else if (c === ",") { row.push(cur); cur = ""; }
      else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; row.push(cur); rows.push(row); row = []; cur = ""; }
      else cur += c; }
    if (cur !== "" || row.length) { row.push(cur); rows.push(row); } return rows;
  }
  function csvCell(v) { v = String(v == null ? "" : v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
  function rowsToTable(rows) {
    if (!rows.length) return "<p class='note'>No rows.</p>";
    var h = "<table><tr>" + rows[0].map(function (c) { return "<th>" + window.TK.escapeHtml(c) + "</th>"; }).join("") + "</tr>";
    h += rows.slice(1).map(function (r) { return "<tr>" + r.map(function (c) { return "<td>" + window.TK.escapeHtml(c) + "</td>"; }).join("") + "</tr>"; }).join("");
    return h + "</table>";
  }
  registerTool("json-to-csv", function (box) {
    var inp = window.TK.textarea(8, '[{"name": "Ada", "age": 36}, {"name": "Grace", "age": 28}]');
    box.appendChild(window.TK.field("JSON input — an array of objects (a single object also works)", inp));
    var out = window.TK.el("pre", ""); var res = window.TK.resultBox(); res.appendChild(out); box.appendChild(res);
    var row = window.TK.el("div", "actions");
    row.appendChild(window.TK.button("Convert", "btn-primary", function () {
      try {
        var v = JSON.parse(inp.value); if (!Array.isArray(v)) v = [v];
        if (!v.length || typeof v[0] !== "object") { out.textContent = "Need an array of objects, e.g. [{\"name\": \"Ada\"}]"; res.hidden = false; return; }
        var keys = []; v.forEach(function (o) { Object.keys(o).forEach(function (k) { if (keys.indexOf(k) === -1) keys.push(k); }); });
        var lines = [keys.map(csvCell).join(",")];
        v.forEach(function (o) { lines.push(keys.map(function (k) { var val = o[k]; if (val != null && typeof val === "object") val = JSON.stringify(val); return csvCell(val); }).join(",")); });
        out.textContent = lines.join("\n"); res.hidden = false;
      } catch (e) { out.textContent = window.t("invalidJson") + e.message; res.hidden = false; }
    }));
    row.appendChild(window.TK.button(window.t("copy"), "", function () { window.TK.copyText(out.textContent); }));
    row.appendChild(window.TK.button(window.t("download") + " .csv", "", function () { if (out.textContent) window.TK.downloadText(out.textContent, "data.csv", "text/csv;charset=utf-8"); }));
    box.appendChild(row);
    box.appendChild(window.TK.note("Nested objects/arrays become JSON strings inside one CSV cell."));
  });
  registerTool("csv-sort-filter", function (box) {
    var inp = window.TK.textarea(8, "name,age,city\nAda,36,London\nGrace,28,Paris\nAlan,41,London");
    box.appendChild(window.TK.field("CSV input (first row = headers)", inp));
    var colSel = document.createElement("select"); colSel.className = "input";
    var dirSel = document.createElement("select"); dirSel.className = "input";
    [["asc", "Sort ascending (A→Z / 0→9)"], ["desc", "Sort descending (Z→A / 9→0)"]].forEach(function (p) { var o = document.createElement("option"); o.value = p[0]; o.textContent = p[1]; dirSel.appendChild(o); });
    var filt = window.TK.input("text", "Filter text (keeps rows containing it)", "");
    var g = window.TK.el("div", "row3");
    g.appendChild(window.TK.field("Sort by column", colSel)); g.appendChild(window.TK.field("Direction", dirSel)); g.appendChild(window.TK.field("Filter rows", filt)); box.appendChild(g);
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    var curRows = [];
    function run() {
      var rows = parseCSV2(inp.value).filter(function (r) { return r.some(function (c) { return c.trim() !== ""; }); });
      if (rows.length < 2) { out.innerHTML = "<p class='note'>Need a header row plus at least one data row.</p>"; out.hidden = false; curRows = []; return; }
      var head = rows[0], body = rows.slice(1);
      colSel.innerHTML = ""; head.forEach(function (h, i) { var o = document.createElement("option"); o.value = i; o.textContent = h || ("Column " + (i + 1)); colSel.appendChild(o); });
      var q = filt.value.trim().toLowerCase();
      if (q) body = body.filter(function (r) { return r.join(" ").toLowerCase().indexOf(q) !== -1; });
      var ci = parseInt(colSel.value, 10) || 0;
      body.sort(function (a, b) {
        var x = a[ci] || "", y = b[ci] || "", nx = parseFloat(x), ny = parseFloat(y);
        var cmp = (!isNaN(nx) && !isNaN(ny) && x.trim() !== "" && y.trim() !== "") ? (nx - ny) : x.localeCompare(y, undefined, { sensitivity: "base" });
        return dirSel.value === "desc" ? -cmp : cmp;
      });
      curRows = [head].concat(body);
      out.innerHTML = rowsToTable(curRows) + "<p class='note'>" + body.length + " row(s) shown.</p>"; out.hidden = false;
    }
    var row = window.TK.el("div", "actions");
    row.appendChild(window.TK.button("Sort & filter", "btn-primary", run));
    row.appendChild(window.TK.button(window.t("download") + " .csv", "", function () {
      if (!curRows.length) return window.TK.toast(window.t("needText"));
      window.TK.downloadText(curRows.map(function (r) { return r.map(csvCell).join(","); }).join("\n"), "sorted.csv", "text/csv;charset=utf-8");
    }));
    box.appendChild(row);
  });
})();

/* Batch 3 — Data: JSON ↔ YAML (honest subset converter). */
"use strict";
(function () {
  function yamlScalar(v) {
    if (v === null) return "null";
    if (typeof v === "number") return String(v);
    if (typeof v === "boolean") return v ? "true" : "false";
    var s = String(v);
    if (s === "" || /[:#\n\r]/.test(s) || /^\s|\s$/.test(s) || /^(true|false|null|yes|no|on|off)$/i.test(s) || /^-?\d+(\.\d+)?$/.test(s)) return JSON.stringify(s);
    return s;
  }
  function toYaml(v, indent) {
    var pad = new Array(indent + 1).join("  ");
    if (v === null || typeof v !== "object") return pad + yamlScalar(v) + "\n";
    if (Array.isArray(v)) {
      if (!v.length) return pad + "[]\n";
      var out = "";
      v.forEach(function (item) {
        if (item !== null && typeof item === "object") {
          var sub = toYaml(item, indent + 1).replace(/^  /, "");
          var lines = sub.split("\n").filter(function (l) { return l !== ""; });
          out += pad + "- " + (lines[0] || "") + "\n" + lines.slice(1).map(function (l) { return "  " + l; }).join("\n") + (lines.length > 1 ? "\n" : "");
        } else out += pad + "- " + yamlScalar(item) + "\n";
      });
      return out;
    }
    var keys = Object.keys(v);
    if (!keys.length) return pad + "{}\n";
    var o = "";
    keys.forEach(function (k) {
      var val = v[k], key = /[:#\s]/.test(k) ? JSON.stringify(k) : k;
      if (val !== null && typeof val === "object") {
        if (Array.isArray(val) && !val.length) o += pad + key + ": []\n";
        else if (!Array.isArray(val) && !Object.keys(val).length) o += pad + key + ": {}\n";
        else o += pad + key + ":\n" + toYaml(val, indent + 1);
      } else o += pad + key + ": " + yamlScalar(val) + "\n";
    });
    return o;
  }
  registerTool("json-to-yaml", function (box) {
    var inp = window.TK.textarea(8, '{\n  "name": "Utilix",\n  "tools": 72,\n  "free": true,\n  "tags": ["images", "pdf"]\n}');
    box.appendChild(window.TK.field("JSON input", inp));
    var out = window.TK.el("pre", ""); var res = window.TK.resultBox(); res.appendChild(out); box.appendChild(res);
    var row = window.TK.el("div", "actions");
    row.appendChild(window.TK.button("Convert", "btn-primary", function () {
      try { var v = JSON.parse(inp.value); out.textContent = toYaml(v, 0); res.hidden = false; }
      catch (e) { out.textContent = window.t("invalidJson") + e.message; res.hidden = false; }
    }));
    row.appendChild(window.TK.button(window.t("copy"), "", function () { window.TK.copyText(out.textContent); }));
    row.appendChild(window.TK.button(window.t("download") + " .yaml", "", function () { if (out.textContent) window.TK.downloadText(out.textContent, "data.yaml", "text/yaml;charset=utf-8"); }));
    box.appendChild(row);
  });
  /* --- Small YAML subset parser: indentation maps/lists, scalars, flow [] / {} --- */
  function parseScalar(s) {
    s = s.trim();
    if (s === "" || s === "~" || s === "null" || s === "Null" || s === "NULL") return null;
    if (s === "true" || s === "True" || s === "TRUE") return true;
    if (s === "false" || s === "False" || s === "FALSE") return false;
    if ((s[0] === '"' && s[s.length - 1] === '"') || (s[0] === "'" && s[s.length - 1] === "'")) {
      try { return s[0] === '"' ? JSON.parse(s) : s.slice(1, -1).replace(/''/g, "'"); } catch (e) { return s.slice(1, -1); }
    }
    if (/^-?\d+$/.test(s)) return parseInt(s, 10);
    if (/^-?\d*\.\d+$/.test(s)) return parseFloat(s);
    if (s[0] === "[" && s[s.length - 1] === "]") {
      var inner = s.slice(1, -1).trim(); if (!inner) return [];
      return splitTop(inner).map(parseScalar);
    }
    if (s[0] === "{" && s[s.length - 1] === "}") {
      var o = {}, body = s.slice(1, -1).trim(); if (!body) return o;
      splitTop(body).forEach(function (pair) { var i = pair.indexOf(":"); if (i > -1) o[stripQuotes(pair.slice(0, i).trim())] = parseScalar(pair.slice(i + 1)); });
      return o;
    }
    return s;
  }
  function stripQuotes(s) { if ((s[0] === '"' && s[s.length - 1] === '"') || (s[0] === "'" && s[s.length - 1] === "'")) return s.slice(1, -1); return s; }
  function splitTop(s) {
    var parts = [], cur = "", depth = 0, q = null;
    for (var i = 0; i < s.length; i++) { var c = s[i];
      if (q) { cur += c; if (c === q) q = null; }
      else if (c === '"' || c === "'") { q = c; cur += c; }
      else if (c === "[" || c === "{") { depth++; cur += c; }
      else if (c === "]" || c === "}") { depth--; cur += c; }
      else if (c === "," && depth === 0) { parts.push(cur); cur = ""; }
      else cur += c;
    }
    if (cur.trim() !== "") parts.push(cur);
    return parts;
  }
  function stripComment(line) {
    var q = null;
    for (var i = 0; i < line.length; i++) { var c = line[i];
      if (q) { if (c === q) q = null; }
      else if (c === '"' || c === "'") q = c;
      else if (c === "#" && (i === 0 || /\s/.test(line[i - 1]))) return line.slice(0, i).replace(/\s+$/, "");
    }
    return line;
  }
  function parseYaml(text) {
    var raw = text.split(/\r?\n/).map(function (l) { return stripComment(l); }).filter(function (l) { return l.trim() !== "" && l.trim() !== "---" && l.trim() !== "..."; });
    if (!raw.length) return null;
    var lines = raw.map(function (l) { var ind = l.match(/^ */)[0].length; return { ind: ind, text: l.slice(ind) }; });
    var pos = 0;
    function parseBlock(indent) {
      if (pos >= lines.length || lines[pos].ind < indent) return null;
      if (lines[pos].text.indexOf("- ") === 0 || lines[pos].text === "-") {
        var arr = [];
        while (pos < lines.length && lines[pos].ind === indent && (lines[pos].text.indexOf("- ") === 0 || lines[pos].text === "-")) {
          var item = lines[pos].text.slice(1).trim(); pos++;
          if (item === "") { arr.push(parseBlock(indent + 2)); continue; }
          if (item.indexOf(":") > -1 && !/^["']/.test(item)) {
            var firstKey = item.slice(0, item.indexOf(":")).trim();
            var obj = {};
            obj[stripQuotes(firstKey)] = parseScalar(item.slice(item.indexOf(":") + 1)) === "" ? null : parseScalar(item.slice(item.indexOf(":") + 1));
            while (pos < lines.length && lines[pos].ind > indent) {
              var sub = lines[pos];
              var ci = sub.text.indexOf(":");
              if (ci === -1) throw new Error("Expected 'key: value' at line: " + sub.text);
              var k = stripQuotes(sub.text.slice(0, ci).trim()), rest = sub.text.slice(ci + 1).trim(); pos++;
              obj[k] = rest === "" ? (pos < lines.length && lines[pos].ind > sub.ind ? parseBlock(lines[pos].ind) : null) : parseScalar(rest);
            }
            arr.push(obj);
          } else arr.push(parseScalar(item));
        }
        return arr;
      }
      var obj2 = {};
      while (pos < lines.length && lines[pos].ind === indent) {
        var line = lines[pos]; pos++;
        var ci2 = line.text.indexOf(":");
        if (ci2 === -1) throw new Error("Expected 'key: value' at line: " + line.text);
        var k2 = stripQuotes(line.text.slice(0, ci2).trim()), rest2 = line.text.slice(ci2 + 1).trim();
        if (rest2 === "") obj2[k2] = (pos < lines.length && lines[pos].ind > indent) ? parseBlock(lines[pos].ind) : null;
        else obj2[k2] = parseScalar(rest2);
      }
      return obj2;
    }
    var result = parseBlock(lines[0].ind);
    if (pos < lines.length) throw new Error("Could not parse line " + (pos + 1) + ": " + lines[pos].text + " — check the indentation.");
    return result;
  }
  registerTool("yaml-to-json", function (box) {
    var inp = window.TK.textarea(8, "name: Utilix\ntools: 96\nfree: true\ntags:\n  - images\n  - pdf\nmeta:\n  version: 0.4.0");
    box.appendChild(window.TK.field("YAML input", inp));
    var out = window.TK.el("pre", ""); var res = window.TK.resultBox(); res.appendChild(out); box.appendChild(res);
    var row = window.TK.el("div", "actions");
    row.appendChild(window.TK.button("Convert", "btn-primary", function () {
      try { out.textContent = JSON.stringify(parseYaml(inp.value), null, 2); res.hidden = false; }
      catch (e) { out.textContent = "Invalid YAML for this parser: " + e.message; res.hidden = false; }
    }));
    row.appendChild(window.TK.button(window.t("copy"), "", function () { window.TK.copyText(out.textContent); }));
    row.appendChild(window.TK.button(window.t("download") + " .json", "", function () { if (out.textContent) window.TK.downloadText(out.textContent, "data.json", "application/json"); }));
    box.appendChild(row);
    box.appendChild(window.TK.note("Honest limits — this is a small YAML subset parser, written for this tool: it handles indentation-based maps and lists, plain/quoted scalars, numbers, booleans, null, inline [ ] and { }, and # comments. It does NOT support anchors (& / *), multi-line block scalars (| / >), tags (!!), or multi-document files (---)."));
  });
})();

/* Batch 4 — Data: CSV → Markdown table + JSON Schema validator (subset, honest limits). */
"use strict";
(function () {
  function parseCSV(text) {
    var rows = [], row = [], cur = "", q = false;
    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      if (q) {
        if (ch === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; }
        else cur += ch;
      } else if (ch === '"') q = true;
      else if (ch === ",") { row.push(cur); cur = ""; }
      else if (ch === "\n" || ch === "\r") { if (ch === "\r" && text[i + 1] === "\n") i++; row.push(cur); rows.push(row); row = []; cur = ""; }
      else cur += ch;
    }
    if (cur !== "" || row.length) { row.push(cur); rows.push(row); }
    return rows;
  }
  function mdCell(v) { return String(v == null ? "" : v).replace(/\|/g, "\\|").replace(/\r?\n/g, "<br>"); }
  registerTool("csv-to-markdown", function (box) {
    var inp = window.TK.textarea(7, "Name,Role,City\nAbdo,Engineer,Tartous\nLayla,Designer,Damascus");
    box.appendChild(window.TK.field("CSV input (first row = headers)", inp));
    var useHeader = window.TK.input("checkbox"); useHeader.checked = true;
    var align = document.createElement("select"); align.className = "input";
    [["left", "Left aligned"], ["center", "Centred"], ["right", "Right aligned"]].forEach(function (p) { var o = document.createElement("option"); o.value = p[0]; o.textContent = p[1]; align.appendChild(o); });
    var g = window.TK.el("div", "row2");
    g.appendChild(window.TK.field("First row is the header", useHeader)); g.appendChild(window.TK.field("Alignment", align)); box.appendChild(g);
    var out = window.TK.textarea(8, ""); out.readOnly = true; box.appendChild(window.TK.field("Markdown table", out));
    var prev = window.TK.el("div", "result"); prev.hidden = true; box.appendChild(prev);
    function run() {
      var rows = parseCSV(inp.value).filter(function (r) { return r.some(function (c) { return c.trim() !== ""; }); });
      if (!rows.length) { out.value = ""; prev.hidden = true; return; }
      var n = Math.max.apply(null, rows.map(function (r) { return r.length; }));
      var norm = rows.map(function (r) { while (r.length < n) r.push(""); return r; });
      var sep = align.value === "center" ? ":---:" : align.value === "right" ? "---:" : "---";
      var lines = [];
      var head = useHeader.checked ? norm[0] : norm[0].map(function (_, i) { return "Column " + (i + 1); });
      lines.push("| " + head.map(mdCell).join(" | ") + " |");
      lines.push("| " + head.map(function () { return sep; }).join(" | ") + " |");
      norm.slice(useHeader.checked ? 1 : 0).forEach(function (r) { lines.push("| " + r.map(mdCell).join(" | ") + " |"); });
      out.value = lines.join("\n");
      prev.hidden = false;
      prev.innerHTML = "<table>" + norm.map(function (r, i) {
        var tag = (useHeader.checked && i === 0) ? "th" : "td";
        return "<tr>" + r.map(function (c) { return "<" + tag + ">" + window.TK.escapeHtml(c) + "</" + tag + ">"; }).join("") + "</tr>";
      }).join("") + "</table>";
    }
    var row = window.TK.el("div", "actions");
    row.appendChild(window.TK.button("Convert", "btn-primary", run));
    row.appendChild(window.TK.button(window.t("copy"), "", function () { window.TK.copyText(out.value); }));
    row.appendChild(window.TK.button(window.t("download") + " .md", "", function () { if (out.value) window.TK.downloadText(out.value, "table.md", "text/markdown;charset=utf-8"); }));
    box.appendChild(row);
    box.appendChild(window.TK.note("Cells containing | are escaped as \\| and line breaks become <br>, so the table stays valid Markdown. The preview above is a rendered HTML table — the text field is the Markdown you copy."));
    inp.addEventListener("input", run); run();
  });
  /* --- JSON Schema subset validator: types, required, properties, items, enum, min/max, length, pattern. --- */
  function typeOf(v) {
    if (v === null) return "null";
    if (Array.isArray(v)) return "array";
    if (Number.isInteger(v)) return "integer";
    return typeof v;
  }
  function validate(value, schema, path, errors) {
    path = path || "$";
    if (!schema || typeof schema !== "object") return;
    if (schema.type) {
      var types = Array.isArray(schema.type) ? schema.type : [schema.type];
      var actual = typeOf(value);
      var ok = types.some(function (t) { return t === actual || (t === "number" && (actual === "integer" || actual === "number")); });
      if (!ok) { errors.push(path + ": expected type " + types.join(" or ") + ", got " + actual); return; }
    }
    if (schema.enum && schema.enum.indexOf(value) === -1 && JSON.stringify(schema.enum).indexOf(JSON.stringify(value)) === -1) {
      errors.push(path + ": value is not one of the allowed enum values " + JSON.stringify(schema.enum));
    }
    if (typeof value === "number") {
      if (schema.minimum != null && value < schema.minimum) errors.push(path + ": " + value + " is below minimum " + schema.minimum);
      if (schema.maximum != null && value > schema.maximum) errors.push(path + ": " + value + " is above maximum " + schema.maximum);
      if (schema.exclusiveMinimum != null && value <= schema.exclusiveMinimum) errors.push(path + ": " + value + " must be greater than " + schema.exclusiveMinimum);
      if (schema.exclusiveMaximum != null && value >= schema.exclusiveMaximum) errors.push(path + ": " + value + " must be less than " + schema.exclusiveMaximum);
      if (schema.multipleOf != null && Math.abs(value / schema.multipleOf - Math.round(value / schema.multipleOf)) > 1e-9) errors.push(path + ": " + value + " is not a multiple of " + schema.multipleOf);
    }
    if (typeof value === "string") {
      if (schema.minLength != null && value.length < schema.minLength) errors.push(path + ": string is shorter than minLength " + schema.minLength);
      if (schema.maxLength != null && value.length > schema.maxLength) errors.push(path + ": string is longer than maxLength " + schema.maxLength);
      if (schema.pattern) {
        try { if (!new RegExp(schema.pattern).test(value)) errors.push(path + ": string does not match pattern " + schema.pattern); }
        catch (e) { errors.push(path + ": invalid pattern in schema: " + e.message); }
      }
    }
    if (Array.isArray(value)) {
      if (schema.minItems != null && value.length < schema.minItems) errors.push(path + ": array has fewer than minItems " + schema.minItems);
      if (schema.maxItems != null && value.length > schema.maxItems) errors.push(path + ": array has more than maxItems " + schema.maxItems);
      if (schema.uniqueItems) {
        var seen = {};
        value.forEach(function (v, i) { var k = JSON.stringify(v); if (seen[k] != null) errors.push(path + "[" + i + "]: duplicate item (uniqueItems)"); seen[k] = i; });
      }
      if (schema.items) value.forEach(function (v, i) { validate(v, schema.items, path + "[" + i + "]", errors); });
    }
    if (value !== null && typeof value === "object" && !Array.isArray(value)) {
      (schema.required || []).forEach(function (k) {
        if (value[k] === undefined) errors.push(path + ": missing required property '" + k + "'");
      });
      if (schema.properties) Object.keys(schema.properties).forEach(function (k) {
        if (value[k] !== undefined) validate(value[k], schema.properties[k], path + "." + k, errors);
      });
      if (schema.additionalProperties === false && schema.properties) {
        Object.keys(value).forEach(function (k) {
          if (!schema.properties[k]) errors.push(path + ": additional property '" + k + "' is not allowed");
        });
      }
    }
  }
  registerTool("json-schema-validator", function (box) {
    var doc = window.TK.textarea(6, '{\n  "name": "Abdo",\n  "age": 29,\n  "role": "engineer",\n  "tags": ["js", "qa"]\n}');
    box.appendChild(window.TK.field("JSON document", doc));
    var schema = window.TK.textarea(6, '{\n  "type": "object",\n  "required": ["name", "age"],\n  "properties": {\n    "name": { "type": "string", "minLength": 2 },\n    "age": { "type": "integer", "minimum": 0, "maximum": 120 },\n    "role": { "type": "string", "enum": ["engineer", "designer", "manager"] },\n    "tags": { "type": "array", "items": { "type": "string" } }\n  }\n}');
    box.appendChild(window.TK.field("JSON Schema", schema));
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    box.appendChild(window.TK.note("Honest limits — this is a subset validator: type (incl. integer), required, properties, items, enum, minimum/maximum, exclusiveMinimum/exclusiveMaximum, multipleOf, minLength/maxLength, pattern, minItems/maxItems, uniqueItems and additionalProperties:false. It does NOT support $ref, allOf/anyOf/oneOf/not, format, or nested $defs — use a full validator library for those."));
    box.appendChild(window.TK.button("Validate", "btn-primary", function () {
      var v, s;
      try { v = JSON.parse(doc.value); } catch (e) { out.innerHTML = "<p><b>Invalid JSON document:</b> " + window.TK.escapeHtml(e.message) + "</p>"; out.hidden = false; return; }
      try { s = JSON.parse(schema.value); } catch (e) { out.innerHTML = "<p><b>Invalid JSON Schema:</b> " + window.TK.escapeHtml(e.message) + "</p>"; out.hidden = false; return; }
      var errors = [];
      validate(v, s, "$", errors);
      if (!errors.length) out.innerHTML = "<p><b>✓ Valid</b> — the document matches the schema (within this validator's subset).</p>";
      else out.innerHTML = "<p><b>✗ Invalid — " + errors.length + " problem(s):</b></p><ul>" + errors.map(function (e) { return "<li>" + window.TK.escapeHtml(e) + "</li>"; }).join("") + "</ul>";
      out.hidden = false;
    }));
  });
})();

/* Batch 5 — Data: JSON to XML + JSON-array deduplicator. */
"use strict";
(function () {
  function xmlEscape(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;"); }
  function validTag(t) { return /^[A-Za-z_][A-Za-z0-9_.-]*$/.test(t) ? t : "item"; }
  function toXml(value, tag, depth) {
    var pad = new Array(depth + 1).join("  ");
    if (value === null || value === undefined) return pad + "<" + tag + "/>\n";
    if (Array.isArray(value)) {
      return value.map(function (v) { return toXml(v, tag, depth); }).join("");
    }
    if (typeof value === "object") {
      var keys = Object.keys(value);
      if (!keys.length) return pad + "<" + tag + "/>\n";
      var inner = keys.map(function (k) { return toXml(value[k], validTag(k), depth + 1); }).join("");
      return pad + "<" + tag + ">\n" + inner + pad + "</" + tag + ">\n";
    }
    return pad + "<" + tag + ">" + xmlEscape(value) + "</" + tag + ">\n";
  }
  registerTool("json-to-xml", function (box) {
    var inp = window.TK.textarea(8, 'Paste JSON here, e.g. {"name": "Ada", "tags": ["a", "b"]}');
    box.appendChild(window.TK.field("JSON input", inp));
    var root = window.TK.input("text", "Root element name", "root");
    box.appendChild(window.TK.field("Root element name", root));
    var out = window.TK.textarea(10, "XML output"); out.readOnly = true;
    box.appendChild(window.TK.field("XML output", out));
    var row = window.TK.el("div", "actions");
    row.appendChild(window.TK.button("Convert to XML", "btn-primary", function () {
      try {
        var data = JSON.parse(inp.value);
        var r = validTag((root.value || "root").trim());
        out.value = '<?xml version="1.0" encoding="UTF-8"?>\n' + toXml(data, r, 0).replace(/\n$/, "");
        window.TK.toast("Converted.");
      } catch (e) { window.TK.toast("Invalid JSON: " + e.message); }
    }));
    row.appendChild(window.TK.button(window.t("copy"), "", function () { if (out.value) window.TK.copyText(out.value); }));
    row.appendChild(window.TK.button(window.t("download") + " .xml", "", function () { if (out.value) window.TK.downloadText(out.value, "converted.xml", "application/xml"); }));
    box.appendChild(row);
    box.appendChild(window.TK.note("Arrays become repeated elements with the same tag. Object keys that are not valid XML names become <item>. Attributes are not produced — values starting with @ are treated as ordinary fields."));
  });
  registerTool("data-dedup", function (box) {
    var inp = window.TK.textarea(8, 'Paste a JSON array, e.g. [{"id": 1, "name": "Ada"}, {"id": 1, "name": "Ada"}]');
    box.appendChild(window.TK.field("JSON array input", inp));
    var key = window.TK.input("text", "Field name — leave empty to compare whole objects", "");
    box.appendChild(window.TK.field("Deduplicate by field (optional)", key));
    var stats = window.TK.el("p", "note", ""); box.appendChild(stats);
    var out = window.TK.textarea(10, "Deduplicated JSON"); out.readOnly = true;
    box.appendChild(window.TK.field("Deduplicated output", out));
    var row = window.TK.el("div", "actions");
    row.appendChild(window.TK.button("Remove duplicates", "btn-primary", function () {
      var data;
      try { data = JSON.parse(inp.value); } catch (e) { return window.TK.toast("Invalid JSON: " + e.message); }
      if (!Array.isArray(data)) return window.TK.toast("Input must be a JSON array (starting with [ ]).");
      var k = (key.value || "").trim();
      var seen = {}, kept = [], removed = 0;
      data.forEach(function (item) {
        var sig;
        if (k) {
          if (item && typeof item === "object" && k in item) sig = JSON.stringify(item[k]);
          else sig = "__missing__:" + JSON.stringify(item);
        } else sig = JSON.stringify(item);
        if (seen[sig]) removed++;
        else { seen[sig] = true; kept.push(item); }
      });
      out.value = JSON.stringify(kept, null, 2);
      stats.textContent = data.length + " item(s) in, " + kept.length + " unique kept, " + removed + " duplicate(s) removed. " + (k ? "Compared by field \"" + k + "\" — items missing that field were compared as whole objects." : "Compared whole objects. (Key order inside objects matters for the comparison.)");
    }));
    row.appendChild(window.TK.button(window.t("copy"), "", function () { if (out.value) window.TK.copyText(out.value); }));
    row.appendChild(window.TK.button(window.t("download") + " .json", "", function () { if (out.value) window.TK.downloadText(out.value, "deduplicated.json", "application/json"); }));
    box.appendChild(row);
    box.appendChild(window.TK.note("The first occurrence of each item is kept and the order is preserved. Two objects count as duplicates only when their JSON is identical, including key order."));
  });
})();

/* Batch 6 — Data: XML → JSON (DOMParser) + TSV → JSON. */
"use strict";
(function () {
  function xmlNodeToJson(node) {
    var obj = {};
    if (node.attributes && node.attributes.length) {
      var attrs = {};
      for (var i = 0; i < node.attributes.length; i++) attrs["@" + node.attributes[i].name] = node.attributes[i].value;
      obj["@attributes"] = attrs;
    }
    var kids = [];
    for (var j = 0; j < node.childNodes.length; j++) {
      var c = node.childNodes[j];
      if (c.nodeType === 3) { if (c.nodeValue.trim()) kids.push({ _text: c.nodeValue.trim() }); }
      else if (c.nodeType === 1) kids.push(c);
    }
    var hasElements = kids.some(function (k) { return k.nodeType === 1; });
    if (!hasElements) {
      var txt = kids.length ? kids[0]._text : "";
      if (obj["@attributes"]) { obj["#text"] = txt; return obj; }
      return txt;
    }
    kids.forEach(function (k) {
      if (k.nodeType !== 1) return;
      var val = xmlNodeToJson(k), name = k.nodeName;
      if (obj[name] === undefined) obj[name] = val;
      else if (Array.isArray(obj[name])) obj[name].push(val);
      else obj[name] = [obj[name], val];
    });
    return obj;
  }
  registerTool("xml-to-json", function (box) {
    var inp = window.TK.textarea(10, "<catalog>\n  <book id=\"1\">\n    <title>Example</title>\n    <price>9.99</price>\n  </book>\n</catalog>");
    box.appendChild(window.TK.field("XML input", inp));
    var out = window.TK.el("pre", ""); var res = window.TK.resultBox(); res.appendChild(out); box.appendChild(res);
    box.appendChild(window.TK.note("Attributes become \"@attributes\", mixed text becomes \"#text\". A malformed document is reported, not guessed."));
    box.appendChild(window.TK.button("Convert to JSON", "btn-primary", function () {
      if (!inp.value.trim()) return window.TK.toast(window.t("needText"));
      var doc = new DOMParser().parseFromString(inp.value, "text/xml");
      var err = doc.getElementsByTagName("parsererror")[0];
      if (err) { out.textContent = "Invalid XML: " + err.textContent; res.hidden = false; return; }
      var root = doc.documentElement, result = {};
      result[root.nodeName] = xmlNodeToJson(root);
      out.textContent = JSON.stringify(result, null, 2); res.hidden = false;
    }));
    var row = window.TK.el("div", "actions");
    row.appendChild(window.TK.button(window.t("copy"), "", function () { window.TK.copyText(out.textContent); }));
    row.appendChild(window.TK.button(window.t("download") + " .json", "", function () { if (out.textContent) window.TK.downloadText(out.textContent, "converted.json", "application/json;charset=utf-8"); }));
    box.appendChild(row);
  });
  registerTool("tsv-to-json", function (box) {
    var inp = window.TK.textarea(8, "name\tage\tcity\nAda\t36\tLondon\nGrace\t28\tParis");
    box.appendChild(window.TK.field("TSV input (tab-separated, first row = headers)", inp));
    var hdr = document.createElement("input"); hdr.type = "checkbox"; hdr.checked = true;
    var hdrLab = window.TK.el("label", "field"); hdrLab.appendChild(hdr); hdrLab.appendChild(document.createTextNode(" First row is headers")); box.appendChild(hdrLab);
    var out = window.TK.el("pre", ""); var res = window.TK.resultBox(); res.appendChild(out); box.appendChild(res);
    box.appendChild(window.TK.note("Columns are split on TAB characters. Rows with fewer cells than the header are padded with empty strings; extra cells are kept as extra_1, extra_2, …"));
    box.appendChild(window.TK.button("Convert to JSON", "btn-primary", function () {
      var lines = inp.value.split(/\r?\n/).filter(function (l) { return l.trim() !== ""; });
      if (!lines.length) return window.TK.toast(window.t("needText"));
      var rows = lines.map(function (l) { return l.split("\t"); });
      var headers = hdr.checked ? rows[0] : rows[0].map(function (_, i) { return "col" + (i + 1); });
      var body = hdr.checked ? rows.slice(1) : rows;
      var arr = body.map(function (r) {
        var o = {};
        headers.forEach(function (h, i) { o[h || ("col" + (i + 1))] = r[i] !== undefined ? r[i] : ""; });
        for (var i = headers.length; i < r.length; i++) o["extra_" + (i - headers.length + 1)] = r[i];
        return o;
      });
      out.textContent = JSON.stringify(arr, null, 2); res.hidden = false;
    }));
    var row = window.TK.el("div", "actions");
    row.appendChild(window.TK.button(window.t("copy"), "", function () { window.TK.copyText(out.textContent); }));
    row.appendChild(window.TK.button(window.t("download") + " .json", "", function () { if (out.textContent) window.TK.downloadText(out.textContent, "converted.json", "application/json;charset=utf-8"); }));
    box.appendChild(row);
  });
})();

/* Batch 7 — Data: JSONL to JSON converter + CSV data profiler. */
"use strict";
(function () {
  /* Pure helper (also unit-tested): parse one JSON object per line. */
  function b7ParseJsonl(text) {
    var items = [], errors = [];
    text.split(/\r?\n/).forEach(function (line, i) {
      if (!line.trim()) return;
      try { items.push(JSON.parse(line)); }
      catch (e) { errors.push({ line: i + 1, error: e.message }); }
    });
    return { items: items, errors: errors };
  }
  registerTool("jsonl-to-json", function (box) {
    var ta = window.TK.textarea(8, "{\"name\": \"Ada\"}\n{\"name\": \"Grace\"}");
    box.appendChild(window.TK.field("JSONL — one JSON object per line", ta));
    var out = window.TK.textarea(8, ""); out.readOnly = true; box.appendChild(window.TK.field("JSON array", out));
    var info = window.TK.el("span", "note"); box.appendChild(info);
    box.appendChild(window.TK.note("Each line must be a complete JSON value on its own. Empty lines are skipped; a bad line is reported by line number and the good lines still convert."));
    var row = window.TK.el("div", "actions");
    row.appendChild(window.TK.button("Convert", "btn-primary", function () {
      var r = b7ParseJsonl(ta.value);
      out.value = JSON.stringify(r.items, null, 2);
      info.textContent = r.items.length + " object(s) converted" + (r.errors.length ? " — " + r.errors.length + " line(s) failed: " + r.errors.map(function (e) { return "line " + e.line + " (" + e.error + ")"; }).join("; ") : " — no errors.");
    }));
    row.appendChild(window.TK.button(window.t("copy"), "", function () { if (out.value) window.TK.copyText(out.value); }));
    row.appendChild(window.TK.button(window.t("download") + " JSON", "", function () { if (out.value) window.TK.downloadText(out.value, "data.json", "application/json"); else window.TK.toast(window.t("needText")); }));
    box.appendChild(row);
  });
  /* Local quote-aware CSV parser (this file defines one per batch IIFE). */
  function b7ParseCsv(text) {
    var rows = [], row = [], cur = "", q = false;
    for (var i = 0; i < text.length; i++) {
      var c = text[i];
      if (q) { if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
      else if (c === '"') q = true;
      else if (c === ",") { row.push(cur); cur = ""; }
      else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; row.push(cur); rows.push(row); row = []; cur = ""; }
      else cur += c;
    }
    if (cur !== "" || row.length) { row.push(cur); rows.push(row); }
    return rows.filter(function (r) { return !(r.length === 1 && r[0] === ""); });
  }
  /* Pure helper (also unit-tested): guess a column's type from its values. */
  function b7ProfileColumn(values) {
    var nonEmpty = values.filter(function (v) { return v !== "" && v != null; });
    var unique = new Set(nonEmpty.map(String)).size;
    var type = "text";
    if (nonEmpty.length) {
      if (nonEmpty.every(function (v) { return /^-?\d+$/.test(String(v).trim()); })) type = "integer";
      else if (nonEmpty.every(function (v) { return /^-?\d+(\.\d+)?$/.test(String(v).trim()); })) type = "number";
      else if (nonEmpty.every(function (v) { return /^(true|false)$/i.test(String(v).trim()); })) type = "boolean";
      else if (nonEmpty.every(function (v) { return !isNaN(Date.parse(String(v).trim())); })) type = "date";
    }
    return { type: type, empty: values.length - nonEmpty.length, unique: unique, total: values.length };
  }
  registerTool("data-profiler", function (box) {
    var file = null, info = window.TK.el("span", "note");
    var inp = window.TK.fileInput(".csv,text/csv", false);
    box.appendChild(window.TK.button(window.t("chooseFile"), "btn-primary", function () { inp.click(); })); box.appendChild(info);
    var out = window.TK.el("div", "result"); out.hidden = true; box.appendChild(out);
    box.appendChild(window.TK.note("Reads the first row as column headers. Types are guessed from the values (integer / number / boolean / date / text) — a column with one stray value becomes text, so check the samples. Only the file you pick is read, in your browser."));
    inp.addEventListener("change", async function () {
      file = inp.files[0]; if (!file) return;
      info.textContent = "Reading " + file.name + " …";
      try {
        var rows = b7ParseCsv(await window.TK.readFileAsText(file));
        if (rows.length < 2) { out.innerHTML = "<p class='note'>Need at least a header row and one data row.</p>"; out.hidden = false; return; }
        var headers = rows[0], data = rows.slice(1);
        var html = "<p><b>" + data.length + " row(s)</b>, " + headers.length + " column(s).</p><table><tr><th>Column</th><th>Guessed type</th><th>Empty</th><th>Unique values</th><th>Sample</th></tr>";
        headers.forEach(function (h, ci) {
          var vals = data.map(function (r) { return r[ci] == null ? "" : r[ci]; });
          var p = b7ProfileColumn(vals);
          var sample = vals.filter(function (v) { return v !== ""; }).slice(0, 3).join(", ");
          html += "<tr><td>" + window.TK.escapeHtml(h || "(column " + (ci + 1) + ")") + "</td><td>" + p.type + "</td><td>" + p.empty + "</td><td>" + p.unique + " / " + p.total + "</td><td>" + window.TK.escapeHtml(sample) + "</td></tr>";
        });
        out.innerHTML = html + "</table>"; out.hidden = false;
        info.textContent = file.name + " — " + data.length + " rows profiled.";
      } catch (e) { info.textContent = "Could not read this file: " + e.message; }
    });
  });
})();

/* Batch 8 — Data: JSON array sorter + CSV column extractor. */
"use strict";
(function () {
  /* Local quote-aware CSV parser (this file defines one per batch IIFE). */
  function b8ParseCsv(text) {
    var rows = [], row = [], cur = "", q = false;
    for (var i = 0; i < text.length; i++) {
      var c = text[i];
      if (q) { if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
      else if (c === '"') q = true;
      else if (c === ",") { row.push(cur); cur = ""; }
      else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; row.push(cur); rows.push(row); row = []; cur = ""; }
      else cur += c;
    }
    if (cur !== "" || row.length) { row.push(cur); rows.push(row); }
    return rows.filter(function (r) { return !(r.length === 1 && r[0] === ""); });
  }
  /* Pure helper (also unit-tested): quote one CSV cell. */
  function b8CsvEscape(cell) {
    cell = String(cell == null ? "" : cell);
    return /[",\n\r]/.test(cell) ? '"' + cell.replace(/"/g, '""') + '"' : cell;
  }
  /* Pure helper (also unit-tested): sort an array of objects by a field. Missing values go last. */
  function b8SortRows(arr, field, dir) {
    var d = dir === "desc" ? -1 : 1;
    return arr.slice().sort(function (a, b) {
      var x = a ? a[field] : undefined, y = b ? b[field] : undefined;
      if (x == null && y == null) return 0;
      if (x == null) return 1;
      if (y == null) return -1;
      if (typeof x === "number" && typeof y === "number") return (x - y) * d;
      return String(x).localeCompare(String(y)) * d;
    });
  }
  registerTool("data-sorter", function (box) {
    var ta = window.TK.textarea(8, '[{"name": "Grace", "age": 28}, {"name": "Ada", "age": 36}]');
    box.appendChild(window.TK.field("JSON input — an array of objects", ta));
    var field = window.TK.input("text", "Field to sort by, e.g. age", "age");
    var dir = document.createElement("select"); dir.className = "input";
    [["asc", "Ascending"], ["desc", "Descending"]].forEach(function (p) { var o = document.createElement("option"); o.value = p[0]; o.textContent = p[1]; dir.appendChild(o); });
    var g = window.TK.el("div", "row2");
    g.appendChild(window.TK.field("Sort field", field)); g.appendChild(window.TK.field("Direction", dir)); box.appendChild(g);
    var out = window.TK.textarea(8, ""); out.readOnly = true; box.appendChild(window.TK.field("Sorted JSON", out));
    var info = window.TK.el("span", "note"); box.appendChild(info);
    box.appendChild(window.TK.note("Numbers sort numerically, text sorts alphabetically; items missing the field go last. The original order of equal items is kept."));
    var row = window.TK.el("div", "actions");
    row.appendChild(window.TK.button("Sort", "btn-primary", function () {
      var f = field.value.trim();
      if (!f) return window.TK.toast("Enter a field name first.");
      try {
        var parsed = JSON.parse(ta.value);
        if (!Array.isArray(parsed)) throw new Error("The JSON must be an array.");
        out.value = JSON.stringify(b8SortRows(parsed, f, dir.value), null, 2);
        info.textContent = parsed.length + " item(s) sorted by “" + f + "” (" + dir.value + ").";
      } catch (e) { info.textContent = "Invalid JSON: " + e.message; }
    }));
    row.appendChild(window.TK.button(window.t("copy"), "", function () { if (out.value) window.TK.copyText(out.value); }));
    row.appendChild(window.TK.button(window.t("download") + " JSON", "", function () { if (out.value) window.TK.downloadText(out.value, "sorted.json", "application/json"); else window.TK.toast(window.t("needText")); }));
    box.appendChild(row);
  });
  registerTool("csv-column-extractor", function (box) {
    var ta = window.TK.textarea(8, "name,age,city\nAda,36,London\nGrace,28,Paris");
    box.appendChild(window.TK.field("CSV input (first row = headers)", ta));
    var mode = document.createElement("select"); mode.className = "input";
    [["keep", "Keep checked columns"], ["drop", "Drop checked columns"]].forEach(function (p) { var o = document.createElement("option"); o.value = p[0]; o.textContent = p[1]; mode.appendChild(o); });
    box.appendChild(window.TK.field("Mode", mode));
    var cols = window.TK.el("div", ""); box.appendChild(cols);
    var out = window.TK.textarea(8, ""); out.readOnly = true; box.appendChild(window.TK.field("Result CSV", out));
    var info = window.TK.el("span", "note"); box.appendChild(info);
    box.appendChild(window.TK.note("Quoted cells (commas and quotes inside \"…\") are handled. The header row decides the columns — every row keeps the same column order."));
    function drawCols() {
      cols.innerHTML = "";
      try {
        var rows = b8ParseCsv(ta.value);
        if (!rows.length) return;
        rows[0].forEach(function (h, i) {
          var lab = window.TK.el("label", "field");
          var cb = document.createElement("input"); cb.type = "checkbox"; cb.checked = true; cb.setAttribute("data-col", i);
          lab.appendChild(cb); lab.appendChild(document.createTextNode(" " + (h || "(column " + (i + 1) + ")")));
          cols.appendChild(lab);
        });
      } catch (e) { /* wait for valid input */ }
    }
    ta.addEventListener("input", drawCols);
    drawCols();
    var row = window.TK.el("div", "actions");
    row.appendChild(window.TK.button("Extract", "btn-primary", function () {
      try {
        var rows = b8ParseCsv(ta.value);
        if (rows.length < 1) return window.TK.toast(window.t("needText"));
        var checked = {};
        cols.querySelectorAll("[data-col]").forEach(function (c) { checked[+c.getAttribute("data-col")] = c.checked; });
        var keep = rows[0].map(function (_, i) { return mode.value === "keep" ? !!checked[i] : !checked[i]; });
        if (!keep.some(Boolean)) { info.textContent = "Nothing left — every column would be removed."; out.value = ""; return; }
        var text = rows.map(function (r) {
          return r.filter(function (_, i) { return keep[i]; }).map(b8CsvEscape).join(",");
        }).join("\n");
        out.value = text;
        info.textContent = keep.filter(Boolean).length + " of " + rows[0].length + " column(s) kept, " + rows.length + " row(s).";
      } catch (e) { info.textContent = "Could not parse this CSV: " + e.message; }
    }));
    row.appendChild(window.TK.button(window.t("copy"), "", function () { if (out.value) window.TK.copyText(out.value); }));
    row.appendChild(window.TK.button(window.t("download") + " CSV", "", function () { if (out.value) window.TK.downloadText(out.value, "extracted.csv", "text/csv;charset=utf-8"); else window.TK.toast(window.t("needText")); }));
    box.appendChild(row);
  });
})();

/* Batch 9 — Data: JSON to TSV + CSV to XML (fully client-side). */
"use strict";
(function () {
  /* Pure helper (also unit-tested): minimal CSV parser — quoted fields, "" escapes, CRLF. */
  function b9ParseCsv(text) {
    var rows = [], row = [], cur = "", inQ = false;
    for (var i = 0; i < text.length; i++) {
      var c = text[i];
      if (inQ) {
        if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else inQ = false; }
        else cur += c;
      } else if (c === '"') inQ = true;
      else if (c === ",") { row.push(cur); cur = ""; }
      else if (c === "\n" || c === "\r") {
        if (c === "\r" && text[i + 1] === "\n") i++;
        row.push(cur); cur = ""; rows.push(row); row = [];
      } else cur += c;
    }
    if (cur !== "" || row.length) { row.push(cur); rows.push(row); }
    return rows.filter(function (r) { return !(r.length === 1 && r[0] === ""); });
  }
  function b9XmlEscape(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function b9XmlName(s) {
    var n = String(s || "").trim().replace(/[^A-Za-z0-9_.-]/g, "_");
    if (!/^[A-Za-z_]/.test(n)) n = "field_" + n;
    return n || "field";
  }
  registerTool("json-to-tsv", function (box) {
    var ta = window.TK.textarea(8, '[{"name": "Ada", "age": 36}, {"name": "Grace", "age": 28}]');
    box.appendChild(window.TK.field("JSON — an array of objects (or one object)", ta));
    var out = window.TK.textarea(8, ""); out.readOnly = true; box.appendChild(window.TK.field("TSV output", out));
    var info = window.TK.el("span", "note"); box.appendChild(info);
    box.appendChild(window.TK.note("Headers are the union of all object keys, in first-seen order. Tabs and line breaks inside a value become a single space, so the table stays aligned — that is a deliberate, visible loss."));
    function convert() {
      var raw = ta.value.trim();
      if (!raw) { out.value = ""; info.textContent = ""; return; }
      try {
        var data = JSON.parse(raw);
        if (!Array.isArray(data)) data = [data];
        if (!data.length) { out.value = ""; info.textContent = "Empty array — nothing to convert."; return; }
        var keys = [];
        data.forEach(function (o) {
          if (o && typeof o === "object" && !Array.isArray(o)) Object.keys(o).forEach(function (k) { if (keys.indexOf(k) === -1) keys.push(k); });
        });
        if (!keys.length) { out.value = ""; info.textContent = "No objects with keys found."; return; }
        var lines = [keys.join("\t")];
        data.forEach(function (o) {
          lines.push(keys.map(function (k) {
            var v = o ? o[k] : undefined;
            if (v == null) v = "";
            else if (typeof v === "object") v = JSON.stringify(v);
            else v = String(v);
            return v.replace(/[\t\r\n]+/g, " ");
          }).join("\t"));
        });
        out.value = lines.join("\n");
        info.textContent = data.length + " row(s), " + keys.length + " column(s).";
      } catch (e) { out.value = ""; info.textContent = "Invalid JSON: " + e.message; }
    }
    ta.addEventListener("input", convert);
    var row = window.TK.el("div", "actions");
    row.appendChild(window.TK.button("Convert", "btn-primary", convert));
    row.appendChild(window.TK.button("Copy TSV", "", function () { if (out.value) window.TK.copyText(out.value); else window.TK.toast(window.t("needText")); }));
    row.appendChild(window.TK.button(window.t("download") + " .tsv", "", function () { if (out.value) window.TK.downloadText(out.value, "data.tsv", "text/tab-separated-values;charset=utf-8"); else window.TK.toast(window.t("needText")); }));
    box.appendChild(row);
  });
  registerTool("csv-to-xml", function (box) {
    var ta = window.TK.textarea(8, "name,age\nAda,36\nGrace,28");
    box.appendChild(window.TK.field("CSV text (first row = headers)", ta));
    var rootIn = window.TK.input("text", "Root element", "rows"); rootIn.value = "rows";
    var rowIn = window.TK.input("text", "Row element", "row"); rowIn.value = "row";
    var g = window.TK.el("div", "row2");
    g.appendChild(window.TK.field("Root element name", rootIn)); g.appendChild(window.TK.field("Row element name", rowIn)); box.appendChild(g);
    var out = window.TK.textarea(8, ""); out.readOnly = true; box.appendChild(window.TK.field("XML output", out));
    var info = window.TK.el("span", "note"); box.appendChild(info);
    box.appendChild(window.TK.note("Output uses elements only — no attributes. A header that is not a valid XML name (spaces, digits first, symbols) becomes field, field_2, … so the result is always well-formed."));
    function convert() {
      var raw = ta.value.trim();
      if (!raw) { out.value = ""; info.textContent = ""; return; }
      var rows = b9ParseCsv(raw);
      if (rows.length < 2) { out.value = ""; info.textContent = "Need at least a header row and one data row."; return; }
      var root = b9XmlName(rootIn.value), rowEl = b9XmlName(rowIn.value);
      var headers = rows[0].map(function (h, i) { return b9XmlName(h) || ("field_" + (i + 1)); });
      var seen = {};
      headers = headers.map(function (h) { if (seen[h]) { seen[h]++; return h + "_" + seen[h]; } seen[h] = 1; return h; });
      var lines = ['<?xml version="1.0" encoding="UTF-8"?>', "<" + root + ">"];
      for (var i = 1; i < rows.length; i++) {
        lines.push("  <" + rowEl + ">");
        for (var j = 0; j < headers.length; j++) {
          var v = rows[i][j] == null ? "" : rows[i][j];
          lines.push("    <" + headers[j] + ">" + b9XmlEscape(v) + "</" + headers[j] + ">");
        }
        lines.push("  </" + rowEl + ">");
      }
      lines.push("</" + root + ">");
      out.value = lines.join("\n");
      info.textContent = (rows.length - 1) + " row(s), " + headers.length + " column(s).";
    }
    ta.addEventListener("input", convert);
    [rootIn, rowIn].forEach(function (e) { e.addEventListener("input", convert); });
    var row = window.TK.el("div", "actions");
    row.appendChild(window.TK.button("Convert", "btn-primary", convert));
    row.appendChild(window.TK.button("Copy XML", "", function () { if (out.value) window.TK.copyText(out.value); else window.TK.toast(window.t("needText")); }));
    row.appendChild(window.TK.button(window.t("download") + " .xml", "", function () { if (out.value) window.TK.downloadText(out.value, "data.xml", "text/xml;charset=utf-8"); else window.TK.toast(window.t("needText")); }));
    box.appendChild(row);
  });
})();
