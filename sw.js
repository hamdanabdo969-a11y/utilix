/* Utilix service worker — multi-tier versioned cache.
   - SHELL_CACHE (versioned): core app shell + tool bundles, refreshed when bumped.
   - FONT_CACHE (persistent): Google Fonts CSS & woff2 files (kept across app updates).
   - CDN_CACHE (persistent): pinned immutable CDN libraries (pdf-lib, JSZip, qrcodejs, pako, utif, heic2any). */
"use strict";

var SHELL_CACHE = "utilix-shell-v26-501";
var FONT_CACHE = "utilix-fonts-v1";
var CDN_CACHE = "utilix-cdn-v1";
var ACTIVE_CACHES = [SHELL_CACHE, FONT_CACHE, CDN_CACHE];

/* Critical shell: must succeed for offline boot. */
var CORE_ASSETS = [
  "./",
  "index.html",
  "assets/css/main.css",
  "manifest.webmanifest",
  "assets/icons/icon.svg",
  "assets/js/config.js",
  "assets/js/i18n.js",
  "assets/js/data.js",
  "assets/js/shared.js",
  "assets/js/app.js"
];

/* Tool bundles: precached resiliently so a transient blip never aborts install. */
var TOOL_ASSETS = [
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
  "assets/js/tools-register.js"
];

/* Pinned immutable libraries used by PDF, ZIP and QR tools. */
var CDN_ASSETS = [
  "https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js",
  "https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js",
  "https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"
];

function absUrl(path) {
  return new URL(path, self.registration.scope).href;
}

function safePut(cacheName, req, res) {
  if (!res || (!res.ok && res.type !== "opaque")) return;
  var copy;
  try { copy = res.clone(); } catch (e) { return; }
  caches.open(cacheName).then(function (cache) {
    return cache.put(req, copy);
  }).catch(function () {});
}

function cacheAssetWithRetry(cache, url, retries, fetchOpts) {
  var req = new Request(url, fetchOpts || {});
  return fetch(req).then(function (res) {
    if (!res || (!res.ok && res.type !== "opaque")) {
      throw new Error("Bad response for " + url);
    }
    return cache.put(url, res);
  }).catch(function (err) {
    if (retries > 0) {
      return cacheAssetWithRetry(cache, url, retries - 1, fetchOpts);
    }
    throw err;
  });
}

function warmToolAssets() {
  return caches.open(SHELL_CACHE).then(function (cache) {
    return Promise.allSettled(TOOL_ASSETS.map(function (asset) {
      var url = absUrl(asset);
      return cache.match(url).then(function (hit) {
        if (hit) return;
        return cacheAssetWithRetry(cache, url, 1, { cache: "reload" });
      });
    }));
  }).catch(function () {});
}

function warmCdnAssets() {
  return caches.open(CDN_CACHE).then(function (cache) {
    return Promise.allSettled(CDN_ASSETS.map(function (url) {
      return cache.match(url).then(function (hit) {
        if (hit) return;
        return cacheAssetWithRetry(cache, url, 1, { mode: "cors", credentials: "omit" })
          .catch(function () {
            /* Fallback to opaque response if a CDN blocks CORS headers. */
            return cacheAssetWithRetry(cache, url, 0, { mode: "no-cors", credentials: "omit" });
          });
      });
    }));
  }).catch(function () {});
}

function isFontRequest(url) {
  return url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com";
}

function isCdnLibRequest(url) {
  return url.hostname === "cdnjs.cloudflare.com" || url.hostname === "cdn.jsdelivr.net";
}

function isBypassedRequest(url) {
  return url.hostname === "gc.zgo.at" ||
    (url.origin === self.location.origin && /(?:robots\.txt|sitemap\.xml)$/.test(url.pathname));
}

function cacheFirstExternal(req, cacheName) {
  return caches.open(cacheName).then(function (cache) {
    return cache.match(req).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        safePut(cacheName, req, res);
        return res;
      }).catch(function () {
        return Response.error();
      });
    });
  });
}

function staleWhileRevalidate(req, cacheName, event) {
  return caches.open(cacheName).then(function (cache) {
    return cache.match(req, { ignoreSearch: true }).then(function (hit) {
      var networkFetch = fetch(req).then(function (res) {
        if (res && res.ok) {
          safePut(cacheName, req, res);
        }
        return res;
      });
      if (hit) {
        /* Return cached copy instantly; refresh cache quietly in the background. */
        event.waitUntil(networkFetch.catch(function () {}));
        return hit;
      }
      return networkFetch.catch(function () {
        if (req.mode === "navigate") {
          return cache.match(absUrl("index.html")).then(function (idx) {
            return idx || cache.match(absUrl("./")) || Response.error();
          });
        }
        return Response.error();
      });
    });
  });
}

function handleNavigation(req, event) {
  return caches.open(SHELL_CACHE).then(function (cache) {
    var indexUrl = absUrl("index.html");
    var isRootNav = req.url === absUrl("./") || req.url === indexUrl ||
      new URL(req.url).pathname === new URL(self.registration.scope).pathname;
    var lookupKey = isRootNav ? indexUrl : req;

    return cache.match(lookupKey, { ignoreSearch: true }).then(function (hit) {
      var preloadPromise = event.preloadResponse ? event.preloadResponse : Promise.resolve(null);
      var networkFetch = preloadPromise.then(function (preloaded) {
        return preloaded || fetch(req);
      }).then(function (res) {
        if (res && res.ok) {
          safePut(SHELL_CACHE, lookupKey, res);
        }
        return res;
      });

      if (hit) {
        event.waitUntil(networkFetch.catch(function () {}));
        return hit;
      }
      return networkFetch.catch(function () {
        return cache.match(indexUrl).then(function (idx) {
          return idx || cache.match(absUrl("./")) || Response.error();
        });
      });
    });
  });
}

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(SHELL_CACHE).then(function (cache) {
      /* Core shell uses reload to avoid seeding from a stale HTTP cache. */
      return Promise.all(CORE_ASSETS.map(function (asset) {
        var url = absUrl(asset);
        return cacheAssetWithRetry(cache, url, 1, { cache: "reload" });
      })).then(function () {
        /* Tool bundles warm individually so a single blip cannot fail install. */
        return Promise.allSettled(TOOL_ASSETS.map(function (asset) {
          var url = absUrl(asset);
          return cacheAssetWithRetry(cache, url, 1, { cache: "reload" });
        }));
      });
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    Promise.all([
      caches.keys().then(function (keys) {
        return Promise.all(keys.map(function (key) {
          if (key.indexOf("utilix-") === 0 && ACTIVE_CACHES.indexOf(key) === -1) {
            return caches.delete(key);
          }
          return null;
        }));
      }),
      self.registration.navigationPreload
        ? self.registration.navigationPreload.enable().catch(function () {})
        : null
    ]).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener("message", function (event) {
  var data = event.data;
  if (!data || typeof data !== "object") return;
  if (data.type === "WARM_TOOLS") {
    event.waitUntil(warmToolAssets());
  } else if (data.type === "WARM_CDN") {
    event.waitUntil(warmCdnAssets());
  } else if (data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

self.addEventListener("fetch", function (event) {
  var req = event.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.protocol !== "http:" && url.protocol !== "https:") return;
  if (isBypassedRequest(url)) return;

  if (url.origin !== self.location.origin) {
    if (isFontRequest(url)) {
      event.respondWith(cacheFirstExternal(req, FONT_CACHE));
      return;
    }
    if (isCdnLibRequest(url)) {
      event.respondWith(cacheFirstExternal(req, CDN_CACHE));
      return;
    }
    return;
  }

  if (req.mode === "navigate") {
    event.respondWith(handleNavigation(req, event));
    return;
  }

  event.respondWith(staleWhileRevalidate(req, SHELL_CACHE, event));
});
