/* Utilix STARTER service worker — installable + offline.
   Navigation + .js + .css + .html: NETWORK FIRST, cache as fallback (a deploy reaches users next visit).
   Images / fonts / manifest: stale-while-revalidate. CDN libraries: stale-while-revalidate. */
var CACHE_VERSION = "utilix-starter-v1";
var CORE = ["./", "index.html", "manifest.webmanifest", "assets/css/main.css",
  "assets/js/config.js", "assets/js/i18n.js", "assets/js/data.js", "assets/js/shared.js", "assets/js/tools-shared.js",
  "assets/js/tools/images.js", "assets/js/tools/pdf.js", "assets/js/tools/data.js", "assets/js/tools/developer.js",
  "assets/js/tools/text.js", "assets/js/tools/design.js", "assets/js/tools/files.js", "assets/js/tools/utilities.js",
  "assets/js/tools/business.js", "assets/js/tools/social.js", "assets/js/tools/security.js", "assets/js/tools/media.js",
  "assets/js/app.js"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE_VERSION).then(function (c) { return c.addAll(CORE); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) { return Promise.all(keys.filter(function (k) { return k !== CACHE_VERSION; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  var url = new URL(e.request.url);
  if (url.origin !== self.location.origin) {
    e.respondWith(caches.match(e.request).then(function (hit) { var f = fetch(e.request).then(function (r) { var c = r.clone(); caches.open(CACHE_VERSION).then(function (ca) { ca.put(e.request, c); }); return r; }).catch(function () { return hit; }); return hit || f; }));
    return;
  }
  e.respondWith(fetch(e.request).then(function (r) { var c = r.clone(); caches.open(CACHE_VERSION).then(function (ca) { ca.put(e.request, c); }); return r; }).catch(function () { return caches.match(e.request); }));
});
