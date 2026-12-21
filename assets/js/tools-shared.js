/* Utilix — shared engines: canvas image work + crypto hashing. */
"use strict";
window.TK.canvasToBlob = function (canvas, type, quality) {
  return new Promise(function (res) { canvas.toBlob(function (b) { res(b); }, type, quality); });
};
window.TK.drawCover = function (canvas, img, tw, th) {
  canvas.width = tw; canvas.height = th; var ctx = canvas.getContext("2d");
  var s = Math.max(tw / img.width, th / img.height), w = img.width * s, h = img.height * s;
  ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, tw, th);
  ctx.drawImage(img, (tw - w) / 2, (th - h) / 2, w, h); return ctx;
};
window.TK.hexToRgb = function (hex) {
  hex = hex.replace("#", ""); if (hex.length === 3) hex = hex.split("").map(function (c) { return c + c; }).join("");
  var n = parseInt(hex, 16); return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
};
window.TK.rgbToHsl = function (r, g, b) {
  r /= 255; g /= 255; b /= 255; var max = Math.max(r, g, b), min = Math.min(r, g, b), h = 0, s = 0, l = (max + min) / 2;
  if (max !== min) { var d = max - min; s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0); else if (max === g) h = (b - r) / d + 2; else h = (r - g) / d + 4; h *= 60; }
  return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
};
window.TK.hslToHex = function (h, s, l) {
  h = (((Number(h) || 0) % 360) + 360) % 360;
  s = Math.max(0, Math.min(100, Number(s) || 0)) / 100;
  l = Math.max(0, Math.min(100, Number(l) || 0)) / 100;
  var k = function (n) { return (n + h / 30) % 12; }, a = s * Math.min(l, 1 - l);
  var f = function (n) {
    var c = l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
    return Math.round(255 * c).toString(16).padStart(2, "0");
  };
  return "#" + f(0) + f(8) + f(4);
};
window.TK.sha = function (algo, data) {
  if (typeof crypto === "undefined" || !crypto || !crypto.subtle || typeof crypto.subtle.digest !== "function") {
    var msg = (typeof window !== "undefined" && typeof window.t === "function")
      ? window.t("cryptoUnavailable")
      : "Web Crypto API (crypto.subtle) is unavailable in this context. Use HTTPS or localhost.";
    return Promise.reject(new Error(msg));
  }
  var input = data;
  if (typeof data === "string") {
    if (typeof TextEncoder === "undefined") {
      return Promise.reject(new Error("TextEncoder is unavailable in this browser."));
    }
    input = new TextEncoder().encode(data);
  }
  return crypto.subtle.digest(algo, input).then(function (buf) {
    return Array.from(new Uint8Array(buf)).map(function (b) { return b.toString(16).padStart(2, "0"); }).join("");
  });
};
window.TK.escapeHtml = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
