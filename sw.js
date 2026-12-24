/* Utilix service worker — versioned cache.
   Bump CACHE on every publish: activate deletes every older cache, so a
   stale JS/CSS file can never be served after an update. */
"use strict";
var CACHE = "utilix-v18-501";
var ASSETS = [
  "./",
  "index.html",
  "assets/css/main.css",
  "manifest.webmanifest",
  "assets/icons/icon.svg",
  "data/tools.json",
  "assets/js/config.js",
  "assets/js/i18n.js",
  "assets/js/data.js",
  "assets/js/shared.js",
  "assets/js/tools-shared.js",
  "assets/js/tools-helpers.js",
  "assets/js/tools-1.js",
  "assets/js/tools-2.js",
  "assets/js/tools-3.js",
  "assets/js/tools-4.js",
  "assets/js/tools-5.js",
  "assets/js/tools-6.js",
  "assets/js/tools-7.js",
  "assets/js/tools-8.js",
  "assets/js/tools-register.js",
  "assets/js/app.js"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) { return cache.addAll(ASSETS); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (key) {
        return key === CACHE ? null : caches.delete(key);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (event) {
  var req = event.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  /* SEO files: always network, never serve a stale cached copy. */
  if (url.origin === self.location.origin &&
      /(?:robots\.txt|sitemap\.xml)$/.test(url.pathname)) return;
  if (url.origin !== self.location.origin) {
    /* Arabic webfont (Google Fonts): cache-first so Arabic stays pretty
       offline after first load; if it never loaded, CSS falls back. */
    if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") {
      event.respondWith(
        caches.match(req).then(function (hit) {
          if (hit) return hit;
          return fetch(req).then(function (res) {
            if (res && (res.ok || res.type === "opaque")) {
              var copy = res.clone();
              caches.open(CACHE).then(function (cache) { cache.put(req, copy); });
            }
            return res;
          });
        })
      );
    }
    return; /* other CDN libraries: network, tools show a clear message if absent */
  }
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE).then(function (cache) { cache.put(req, copy); });
        }
        return res;
      }).catch(function () {
        if (req.mode === "navigate") return caches.match("index.html");
        return Response.error();
      });
    })
  );
});
