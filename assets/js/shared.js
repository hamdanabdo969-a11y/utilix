/* Utilix — shared helpers used by every tool. No dependencies. */
"use strict";
window.TK = window.TK || {};
window.TK.el = function (tag, cls, text) {
  var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e;
};
window.TK.html = function (tag, cls, html) {
  var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e;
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
  function done() { if (btn) { var old = btn.textContent; btn.textContent = window.t("copied"); setTimeout(function () { btn.textContent = old; }, 1200); } else window.TK.toast(window.t("copied")); }
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function () { window.TK.fallbackCopy(text); done(); });
  else { window.TK.fallbackCopy(text); done(); }
};
window.TK.fallbackCopy = function (text) {
  var ta = document.createElement("textarea"); ta.value = text; document.body.appendChild(ta); ta.select();
  try { document.execCommand("copy"); } catch (e) {} ta.remove();
};
window.TK.toast = function (msg) {
  var box = document.getElementById("toast"); if (!box) return;
  box.textContent = msg; box.classList.add("show"); clearTimeout(box._t);
  box._t = setTimeout(function () { box.classList.remove("show"); }, 2200);
};
window.TK.readFileAsDataURL = function (file) { return new Promise(function (res, rej) { var r = new FileReader(); r.onload = function () { res(r.result); }; r.onerror = rej; r.readAsDataURL(file); }); };
window.TK.readFileAsText = function (file) { return new Promise(function (res, rej) { var r = new FileReader(); r.onload = function () { res(r.result); }; r.onerror = rej; r.readAsText(file); }); };
window.TK.readFileAsArrayBuffer = function (file) { return new Promise(function (res, rej) { var r = new FileReader(); r.onload = function () { res(r.result); }; r.onerror = rej; r.readAsArrayBuffer(file); }); };
window.TK.loadImage = function (fileOrUrl) { return new Promise(function (res, rej) { var img = new Image(); img.onload = function () { res(img); }; img.onerror = rej; img.src = typeof fileOrUrl === "string" ? fileOrUrl : URL.createObjectURL(fileOrUrl); }); };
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
/* Tool registry for render functions: registerTool(slug, fn) in each category file. */
window.TOOL_RENDERERS = window.TOOL_RENDERERS || {};
window.registerTool = function (slug, fn) { window.TOOL_RENDERERS[slug] = fn; };
