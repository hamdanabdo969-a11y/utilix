/* Utilix — shared helpers, consistent SVG icon set, and semantic toasts. No dependencies. */
"use strict";
window.TK = window.TK || {};
window.TK.el = function (tag, cls, text) {
  var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e;
};
window.TK.html = function (tag, cls, html) {
  var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e;
};

/* Consistent 24x24 outline SVG icon family (Doc 01 §6 — zero mixed emoji/Unicode/filled styles) */
window.TK.ICONS = {
  search: [["circle", { cx: 11, cy: 11, r: 7 }], ["path", { d: "M20 20l-3.5-3.5" }]],
  sun: [["circle", { cx: 12, cy: 12, r: 4 }], ["path", { d: "M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" }]],
  moon: [["path", { d: "M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" }]],
  menu: [["path", { d: "M4 7h16M4 12h16M4 17h16" }]],
  close: [["path", { d: "M18 6L6 18M6 6l12 12" }]],
  star: [["path", { d: "M12 3l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.8 6.2 20.9l1.1-6.5L2.6 9.8l6.5-.9L12 3z" }]],
  "star-filled": [["path", { d: "M12 3l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.8 6.2 20.9l1.1-6.5L2.6 9.8l6.5-.9L12 3z", fill: "currentColor" }]],
  pin: [["path", { d: "M12 17v5M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V17h14v-1.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V6a1 1 0 0 1 1-1h.5V3h-9v2H8a1 1 0 0 1 1 1v4.76z" }]],
  "pin-filled": [["path", { d: "M12 17v5M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V17h14v-1.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V6a1 1 0 0 1 1-1h.5V3h-9v2H8a1 1 0 0 1 1 1v4.76z", fill: "currentColor" }]],
  "arrow-right": [["path", { d: "M5 12h14M13 6l6 6-6 6" }]],
  "chevron-right": [["path", { d: "M9 6l6 6-6 6" }]],
  upload: [["path", { d: "M12 16V4M7 9l5-5 5 5M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" }]],
  download: [["path", { d: "M12 4v12M7 11l5 5 5-5M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" }]],
  save: [["path", { d: "M5 3h11l3 3v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" }], ["path", { d: "M7 3v5h8V3M8 21v-6h8v6" }]],
  minus: [["circle", { cx: 12, cy: 12, r: 9 }], ["path", { d: "M8 12h8" }]],
  shield: [["path", { d: "M12 3l7 3v6c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V6l7-3z" }], ["path", { d: "M9.5 12.2l1.8 1.8 3.5-3.8" }]],
  "user-off": [["circle", { cx: 10, cy: 8, r: 4 }], ["path", { d: "M3 20a7 7 0 0 1 11-5.7M16 14l5 5M21 14l-5 5" }]],
  offline: [["path", { d: "M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0M12 20h.01" }]],
  copy: [["rect", { x: 9, y: 9, width: 11, height: 11, rx: 2 }], ["path", { d: "M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" }]],
  trash: [["path", { d: "M3 6h18M8 6V4h8v2M6 6l1 14a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-14M10 11v6M14 11v6" }]],
  check: [["circle", { cx: 12, cy: 12, r: 9 }], ["path", { d: "M8.5 12.3l2.3 2.3 4.7-5.2" }]],
  "alert-circle": [["circle", { cx: 12, cy: 12, r: 9 }], ["path", { d: "M12 8v5M12 16.5h.01" }]],
  "alert-triangle": [["path", { d: "M10.3 4.3L2.6 18a2 2 0 0 0 1.7 3h15.4a2 2 0 0 0 1.7-3L13.7 4.3a2 2 0 0 0-3.4 0z" }], ["path", { d: "M12 10v4M12 17.5h.01" }]],
  info: [["circle", { cx: 12, cy: 12, r: 9 }], ["path", { d: "M12 11v5M12 8h.01" }]],
  compass: [["circle", { cx: 12, cy: 12, r: 9 }], ["path", { d: "M15.5 8.5l-2 5-5 2 2-5 5-2z" }]],
  /* 12 Category functional outline icons */
  images: [["rect", { x: 3, y: 4, width: 18, height: 16, rx: 2 }], ["circle", { cx: 8.5, cy: 9.5, r: 1.5 }], ["path", { d: "M21 15l-5-5-8 8" }]],
  pdf: [["path", { d: "M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" }], ["path", { d: "M14 3v6h6M8 13h8M8 17h5" }]],
  data: [["rect", { x: 3, y: 4, width: 18, height: 16, rx: 2 }], ["path", { d: "M3 10h18M9 4v16M15 4v16" }]],
  developer: [["path", { d: "M8 9l-4 3 4 3M16 9l4 3-4 3M13 6l-2 12" }]],
  text: [["path", { d: "M4 6h16M4 12h12M4 18h8M17 14v6M14 17h6" }]],
  design: [["circle", { cx: 12, cy: 12, r: 9 }], ["circle", { cx: 9, cy: 10, r: 1 }], ["circle", { cx: 14, cy: 8.5, r: 1 }], ["circle", { cx: 15.5, cy: 13, r: 1 }], ["path", { d: "M9.5 16a2.5 2.5 0 0 0 3.5 0" }]],
  files: [["path", { d: "M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" }]],
  utilities: [["path", { d: "M4 7h10M18 7h2M4 17h4M12 17h8" }], ["circle", { cx: 16, cy: 7, r: 2 }], ["circle", { cx: 10, cy: 17, r: 2 }]],
  business: [["path", { d: "M6 3h12v18l-3-2-3 2-3-2-3 2V3z" }], ["path", { d: "M9 8h6M9 12h6M9 16h4" }]],
  social: [["circle", { cx: 18, cy: 5, r: 2.5 }], ["circle", { cx: 6, cy: 12, r: 2.5 }], ["circle", { cx: 18, cy: 19, r: 2.5 }], ["path", { d: "M8.3 10.9l7.4-4.8M8.3 13.1l7.4 4.8" }]],
  security: [["rect", { x: 4, y: 11, width: 16, height: 10, rx: 2 }], ["path", { d: "M8 11V7a4 4 0 0 1 8 0v4" }]],
  media: [["circle", { cx: 12, cy: 12, r: 9 }], ["path", { d: "M10 8.5l6 3.5-6 3.5v-7z" }]]
};

window.TK.icon = function (name, cls) {
  var ns = "http://www.w3.org/2000/svg";
  var svg = document.createElementNS(ns, "svg");
  var isDir = name === "arrow-right" || name === "chevron-right";
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("width", "18");
  svg.setAttribute("height", "18");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "1.8");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("class", "ico" + (isDir ? " ico-dir" : "") + (cls ? " " + cls : ""));
  var shapes = window.TK.ICONS[name] || window.TK.ICONS.utilities;
  for (var i = 0; i < shapes.length; i++) {
    var node = document.createElementNS(ns, shapes[i][0]);
    var attrs = shapes[i][1];
    for (var k in attrs) {
      if (Object.prototype.hasOwnProperty.call(attrs, k)) node.setAttribute(k, String(attrs[k]));
    }
    svg.appendChild(node);
  }
  return svg;
};

window.TK.fmtBytes = function (n) {
  if (n < 1024) return n + " B"; if (n < 1048576) return (n / 1024).toFixed(1) + " KB";
  return (n / 1048576).toFixed(2) + " MB";
};
window.TK.downloadBlob = function (blob, filename) {
  var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = filename;
  document.body.appendChild(a); a.click();
  setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 800);
};
window.TK.downloadText = function (text, filename, mime) {
  window.TK.downloadBlob(new Blob([text], { type: mime || "text/plain;charset=utf-8" }), filename);
};
window.TK.copyText = function (text, btn) {
  function done() {
    if (btn) {
      var lbl = btn.querySelector("[data-btn-label]") || btn;
      if (btn._copyOrig == null) btn._copyOrig = lbl.textContent;
      clearTimeout(btn._copyTimer);
      lbl.textContent = window.t("copied");
      btn._copyTimer = setTimeout(function () {
        lbl.textContent = btn._copyOrig;
        delete btn._copyOrig;
        btn._copyTimer = null;
      }, 1400);
    }
    window.TK.toast(window.t("copied"), { type: "success" });
  }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(done, function () { window.TK.fallbackCopy(text); done(); });
  } else {
    window.TK.fallbackCopy(text);
    done();
  }
};
window.TK.fallbackCopy = function (text) {
  var ta = document.createElement("textarea"); ta.value = text; document.body.appendChild(ta); ta.select();
  try { document.execCommand("copy"); } catch (e) {} ta.remove();
};

/* Semantic Global Toast (Doc 02 §1): supports success, error, warning, info + icon + Undo + dismiss */
window.TK.toast = function (msg, actionOrOpts, onAction) {
  var box = document.getElementById("toast"); if (!box) return;
  var opts = (actionOrOpts && typeof actionOrOpts === "object")
    ? actionOrOpts
    : { type: "info", actionLabel: actionOrOpts, onAction: onAction };
  var kind = opts.type || "info";
  if (["success", "error", "warning", "info"].indexOf(kind) === -1) kind = "info";
  var iconMap = { success: "check", error: "alert-circle", warning: "alert-triangle", info: "info" };

  clearTimeout(box._t);
  box.className = "toast-" + kind;
  box.setAttribute("role", (kind === "error" || kind === "warning") ? "alert" : "status");
  box.innerHTML = "";
  box.appendChild(window.TK.icon(iconMap[kind], "ico-sm"));
  box.appendChild(window.TK.el("span", "toast-msg", msg));

  if (opts.actionLabel && typeof opts.onAction === "function") {
    var undoBtn = window.TK.el("button", "toast-undo", opts.actionLabel);
    undoBtn.type = "button";
    undoBtn.addEventListener("click", function () {
      clearTimeout(box._t);
      box.classList.remove("show");
      opts.onAction();
    });
    box.appendChild(undoBtn);
  }

  var closeBtn = window.TK.el("button", "toast-close");
  closeBtn.type = "button";
  closeBtn.setAttribute("aria-label", window.t("close"));
  closeBtn.appendChild(window.TK.icon("close", "ico-sm"));
  closeBtn.addEventListener("click", function () {
    clearTimeout(box._t);
    box.classList.remove("show");
  });
  box.appendChild(closeBtn);

  box.classList.add("show");
  box._t = setTimeout(function () { box.classList.remove("show"); }, opts.actionLabel ? 5500 : 2800);
};

window.TK.readFileAsDataURL = function (file) { return new Promise(function (res, rej) { var r = new FileReader(); r.onload = function () { res(r.result); }; r.onerror = rej; r.readAsDataURL(file); }); };
window.TK.readFileAsText = function (file) { return new Promise(function (res, rej) { var r = new FileReader(); r.onload = function () { res(r.result); }; r.onerror = rej; r.readAsText(file); }); };
window.TK.readFileAsArrayBuffer = function (file) { return new Promise(function (res, rej) { var r = new FileReader(); r.onload = function () { res(r.result); }; r.onerror = rej; r.readAsArrayBuffer(file); }); };
window.TK.loadImage = function (fileOrUrl) {
  return new Promise(function (res, rej) {
    var img = new Image();
    var objUrl = typeof fileOrUrl === "string" ? null : URL.createObjectURL(fileOrUrl);
    function release() {
      if (objUrl) {
        URL.revokeObjectURL(objUrl);
        objUrl = null;
      }
    }
    img.onload = function () { release(); res(img); };
    img.onerror = function (err) { release(); rej(err); };
    img.src = objUrl || fileOrUrl;
  });
};
window.TK.fileInput = function (accept, multiple) {
  var inp = document.createElement("input"); inp.type = "file"; if (accept) inp.accept = accept; if (multiple) inp.multiple = true; return inp;
};
/* Small labelled field builders — keep every tool's markup consistent. */
window.TK.field = function (label, control) {
  var wrap = window.TK.el("label", "field"); wrap.appendChild(window.TK.el("span", "field-label", label)); wrap.appendChild(control); return wrap;
};
window.TK.textarea = function (rows, ph) { var ta = document.createElement("textarea"); ta.rows = rows || 6; ta.placeholder = ph || ""; ta.className = "input"; return ta; };
window.TK.input = function (type, ph, val) { var i = document.createElement("input"); i.type = type || "text"; if (ph) i.placeholder = ph; if (val != null) i.value = val; i.className = "input"; return i; };
window.TK.button = function (label, cls, fn) { var b = window.TK.el("button", "btn " + (cls || "btn-primary"), label); b.type = "button"; if (fn) b.addEventListener("click", fn); return b; };
window.TK.note = function (text) { return window.TK.el("p", "note", text); };
window.TK.resultBox = function () { var d = window.TK.el("div", "result"); d.hidden = true; return d; };
/* Shared Favorites / Pinning Store (localStorage key: tk_fav, cross-tab synced). */
window.TK.favorites = (function () {
  var STORAGE_KEY = "tk_fav";
  var listeners = [];

  function sanitize(arr) {
    if (!Array.isArray(arr)) return [];
    var seen = {};
    var out = [];
    for (var i = 0; i < arr.length; i++) {
      var slug = arr[i];
      if (typeof slug === "string" && slug.length > 0 && !seen[slug]) {
        seen[slug] = true;
        out.push(slug);
      }
    }
    return out;
  }

  function read() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      return sanitize(JSON.parse(raw));
    } catch (e) {
      return [];
    }
  }

  var items = read();

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (e) {}
  }

  function emit(change) {
    var snapshot = items.slice();
    for (var i = 0; i < listeners.length; i++) {
      try { listeners[i](snapshot, change); } catch (e) {}
    }
  }

  function list() {
    return items.slice();
  }

  function has(slug) {
    return items.indexOf(slug) !== -1;
  }

  function add(slug) {
    if (typeof slug !== "string" || !slug || has(slug)) return false;
    items.push(slug);
    persist();
    emit({ action: "add", slug: slug, on: true });
    return true;
  }

  function insert(slug, index) {
    if (typeof slug !== "string" || !slug) return false;
    var existing = items.indexOf(slug);
    if (existing !== -1) items.splice(existing, 1);
    var pos = typeof index === "number" ? Math.max(0, Math.min(index, items.length)) : items.length;
    items.splice(pos, 0, slug);
    persist();
    emit({ action: "insert", slug: slug, index: pos, on: true });
    return true;
  }

  function remove(slug) {
    var idx = items.indexOf(slug);
    if (idx === -1) return -1;
    items.splice(idx, 1);
    persist();
    emit({ action: "remove", slug: slug, index: idx, on: false });
    return idx;
  }

  function toggle(slug) {
    var idx = items.indexOf(slug);
    if (idx !== -1) {
      remove(slug);
      return { removed: true, index: idx, on: false };
    }
    add(slug);
    return { removed: false, index: items.length - 1, on: true };
  }

  function move(slug, delta) {
    var idx = items.indexOf(slug);
    if (idx === -1) return false;
    var target = idx + (delta < 0 ? -1 : 1);
    if (target < 0 || target >= items.length) return false;
    var tmp = items[idx];
    items[idx] = items[target];
    items[target] = tmp;
    persist();
    emit({ action: "reorder", slug: slug, from: idx, to: target });
    return true;
  }

  function clear() {
    var prev = items.slice();
    if (!prev.length) return prev;
    items = [];
    persist();
    emit({ action: "clear", prev: prev });
    return prev;
  }

  function restoreAll(prev) {
    items = sanitize(prev);
    persist();
    emit({ action: "restore" });
  }

  function subscribe(fn) {
    if (typeof fn !== "function") return function () {};
    listeners.push(fn);
    return function () {
      var idx = listeners.indexOf(fn);
      if (idx !== -1) listeners.splice(idx, 1);
    };
  }

  if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
    window.addEventListener("storage", function (e) {
      if (e.key !== STORAGE_KEY && e.key !== null) return;
      items = read();
      emit({ action: "sync" });
    });
  }

  return {
    KEY: STORAGE_KEY,
    list: list,
    has: has,
    add: add,
    insert: insert,
    remove: remove,
    toggle: toggle,
    move: move,
    clear: clear,
    restoreAll: restoreAll,
    subscribe: subscribe
  };
})();

/* Tool registry for render functions: registerTool(slug, fn) in each category file.
   fn(box) may optionally return a cleanup function invoked when leaving the tool route. */
window.TOOL_RENDERERS = window.TOOL_RENDERERS || {};
window.registerTool = function (slug, fn) { window.TOOL_RENDERERS[slug] = fn; };
