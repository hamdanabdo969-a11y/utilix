/* Utilix — app: Balanced Glassmorphism + Bento UI, grouped Ctrl+K palette, URL-state directory, DnD, PWA. */
"use strict";
(function () {
  var app = document.getElementById("app");
  var overlay = document.getElementById("dropOverlay");
  var overlayCard = document.getElementById("dropOverlayCard");
  var pal = document.getElementById("palette");
  var palInp = document.getElementById("paletteInput");
  var palList = document.getElementById("paletteList");
  var palFoot = document.getElementById("paletteFoot");
  var palCloseBtn = document.getElementById("paletteCloseBtn");
  var mainNav = document.getElementById("mainNav");
  var menuBtn = document.getElementById("menuBtn");
  var menuIcon = document.getElementById("menuIcon");
  var themeIcon = document.getElementById("themeIcon");
  var topSearchKbd = document.getElementById("topSearchKbd");
  var isMac = /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent || "");
  var currentToolCleanup = null;
  var dragDepth = 0;

  var CAT_TONES = {
    text: "pine", images: "clay", pdf: "clay", data: "slate", developer: "slate",
    design: "ochre", files: "moss", utilities: "stone", business: "ochre",
    social: "moss", security: "pine", media: "stone"
  };

  /* ========================================================================
     Scroll-reveal motion (2026-12-22, user's request): as the user scrolls
     down, sections and cards animate in with fade/rise and staggered
     pop-in. Progressive enhancement only — the hidden pre-reveal state is
     applied by JS (html.rv-on) solely when IntersectionObserver exists and
     the user has not asked for reduced motion, so content is never hidden
     without JS, without IO, or under prefers-reduced-motion. Transform /
     opacity only; each element animates once.
     ======================================================================== */
  var motionOK = typeof window.IntersectionObserver === "function" &&
    !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var revealObserver = null;
  var REVEAL_SELECTORS = [
    ".hero-intro", ".bento-featured", ".bento-drop", ".section-head",
    ".dir-panel", ".cat-block > h2", ".empty-state", ".site-footer"
  ].join(",");
  var REVEAL_POP_SELECTORS = [
    ".featured-tool-row", ".trust-item", ".cat-tile", ".card", ".doc-card",
    ".hero-chips .chip"
  ].join(",");

  function revealNow(el) {
    el.classList.add("rv-in");
    if (revealObserver) revealObserver.unobserve(el);
  }
  function ensureRevealObserver() {
    if (revealObserver || !motionOK) return revealObserver;
    revealObserver = new window.IntersectionObserver(function (entries) {
      for (var i = 0; i < entries.length; i++) {
        var entry = entries[i];
        if (!entry.isIntersecting) continue;
        var el = entry.target;
        /* Filter redraws: cards already in view appear immediately
           (no pop/flicker per keystroke); below-fold cards still
           animate when scrolled to. */
        if (el._rvInstantUntil && Date.now() < el._rvInstantUntil) {
          el.classList.add("rv-now");
        }
        revealNow(el);
      }
    }, { threshold: 0.08, rootMargin: "0px 0px -6% 0px" });
    return revealObserver;
  }
  /* Tag + observe revealable elements under root. opts.instantVisible:
     elements intersecting right away skip the animation (filter redraws). */
  function armReveal(root, opts) {
    if (!root || !root.querySelectorAll) return;
    var scope = root === document ? document : root;
    var found = [];
    var rise = scope.querySelectorAll(REVEAL_SELECTORS);
    var pop = scope.querySelectorAll(REVEAL_POP_SELECTORS);
    var i, el;
    for (i = 0; i < rise.length; i++) found.push([rise[i], "rise"]);
    for (i = 0; i < pop.length; i++) found.push([pop[i], "pop"]);
    if (!found.length) return;
    if (!motionOK) return; /* content simply stays visible */
    document.documentElement.classList.add("rv-on");
    var observer = ensureRevealObserver();
    if (!observer) { /* IO vanished: never leave anything hidden */
      document.documentElement.classList.remove("rv-on");
      return;
    }
    var perParent = new Map();
    for (i = 0; i < found.length; i++) {
      el = found[i][0];
      if (el.classList.contains("rv-in") || el.hasAttribute("data-rv")) continue;
      el.setAttribute("data-rv", found[i][1]);
      /* Stagger siblings within their container, capped so long
         grids (501 cards) never lag behind the scroll. */
      var parent = el.parentElement || scope;
      if (parent.tagName === "LI" && parent.parentElement) parent = parent.parentElement;
      var idx = perParent.get(parent) || 0;
      perParent.set(parent, idx + 1);
      var step = found[i][1] === "pop" ? 55 : 80;
      el.style.setProperty("--rv-d", Math.min(idx, 10) * step + "ms");
      if (opts && opts.instantVisible) el._rvInstantUntil = Date.now() + 160;
      observer.observe(el);
    }
  }
  /* Smooth view transition on route change (home <-> tool <-> pages). */
  function animateViewIn() {
    if (!motionOK || !app) return;
    app.classList.remove("view-in");
    void app.offsetWidth; /* restart the animation */
    app.classList.add("view-in");
  }

  /* Safe storage helpers */
  function storageGet(key, fallback) {
    try {
      var v = localStorage.getItem(key);
      return v == null ? fallback : v;
    } catch (e) {
      return fallback;
    }
  }
  function storageSet(key, val) {
    try { localStorage.setItem(key, val); } catch (e) {}
  }
  function readSlugList(key) {
    try {
      var parsed = JSON.parse(storageGet(key, "[]"));
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(function (x) { return typeof x === "string" && x.length > 0; });
    } catch (e) {
      return [];
    }
  }

  var favs = readSlugList("tk_fav");
  var recents = readSlugList("tk_recent");
  function saveFavs() { storageSet("tk_fav", JSON.stringify(favs)); }
  function saveRecents() { storageSet("tk_recent", JSON.stringify(recents)); }
  function pushRecent(slug) { recents = [slug].concat(recents.filter(function (s) { return s !== slug; })).slice(0, 12); saveRecents(); }
  function isFav(slug) { return favs.indexOf(slug) !== -1; }

  /* Route, SEO & tool lifecycle helpers */
  function currentPath() {
    var hash = location.hash || "#/";
    return hash.split("?")[0] || "#/";
  }
  function isToolRoute() {
    return currentPath().indexOf("#/tool/") === 0;
  }
  function getSiteName() {
    return (window.TK_LANG === "ar" && window.APP_CONFIG && window.APP_CONFIG.siteNameAr)
      ? window.APP_CONFIG.siteNameAr
      : (window.APP_CONFIG && window.APP_CONFIG.siteName) || "Utilix";
  }
  function setPageMeta(pageTitle, desc) {
    var siteName = getSiteName();
    document.title = pageTitle ? (pageTitle + " · " + siteName) : siteName;
    var meta = document.querySelector('meta[name="description"]');
    if (meta && desc) meta.setAttribute("content", desc);
  }
  function runToolCleanup() {
    var fn = currentToolCleanup;
    currentToolCleanup = null;
    if (typeof fn === "function") {
      try { fn(); } catch (e) {}
    }
  }
  window.addEventListener("pagehide", runToolCleanup);

  /* Mobile menu collapse (Doc 02 §1) */
  function setMenuOpen(open) {
    if (!mainNav || !menuBtn) return;
    mainNav.classList.toggle("open", !!open);
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    if (menuIcon) {
      menuIcon.innerHTML = "";
      menuIcon.appendChild(window.TK.icon(open ? "close" : "menu"));
    }
  }
  if (menuBtn) {
    setMenuOpen(false);
    menuBtn.addEventListener("click", function () {
      setMenuOpen(!mainNav.classList.contains("open"));
    });
  }

  /* Floating island topbar: condense + deepen shadow once scrolled */
  var topbarEl = document.querySelector(".topbar");
  if (topbarEl) {
    var topbarTick = false;
    var syncTopbar = function () {
      topbarTick = false;
      topbarEl.classList.toggle("scrolled", window.scrollY > 24);
    };
    window.addEventListener("scroll", function () {
      if (!topbarTick) { topbarTick = true; window.requestAnimationFrame(syncTopbar); }
    }, { passive: true });
    syncTopbar();
  }

  /* XSS-safe text highlighting for search & palette (Doc 02 §3) */
  function appendHighlighted(container, text, query) {
    var src = String(text || "");
    var tokens = (query || "").trim().split(/\s+/).filter(Boolean);
    if (!tokens.length) {
      container.appendChild(document.createTextNode(src));
      return;
    }
    var escaped = tokens.map(function (tok) { return tok.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); });
    var re = new RegExp("(" + escaped.join("|") + ")", "gi");
    var parts = src.split(re);
    for (var i = 0; i < parts.length; i++) {
      if (!parts[i]) continue;
      if (i % 2 === 1) container.appendChild(window.TK.el("mark", "hl", parts[i]));
      else container.appendChild(document.createTextNode(parts[i]));
    }
  }

  /* Favorites (in-place button sync + semantic Undo toast) */
  function applyFavBtn(btn, on, kind) {
    var label = on ? window.t("favRemove") : window.t("favAdd");
    btn.setAttribute("aria-pressed", on ? "true" : "false");
    btn.title = label;
    btn.innerHTML = "";
    btn.appendChild(window.TK.icon(on ? "star-filled" : "star", "ico-sm"));
    if (kind === "tool") {
      btn.setAttribute("aria-label", label);
      btn.appendChild(window.TK.el("span", "fav-label", label));
    } else {
      btn.className = "fav" + (on ? " on" : "");
      btn.setAttribute("aria-label", label);
    }
  }
  function syncFavButtons(slug) {
    var on = isFav(slug);
    var btns = app.querySelectorAll("[data-fav-slug]");
    for (var i = 0; i < btns.length; i++) {
      if (btns[i].getAttribute("data-fav-slug") === slug) {
        applyFavBtn(btns[i], on, btns[i].getAttribute("data-fav-kind"));
      }
    }
  }
  function toggleFav(slug) {
    var idx = favs.indexOf(slug);
    var removed = idx !== -1;
    if (!removed) favs.push(slug);
    else favs.splice(idx, 1);
    saveFavs();
    if (currentPath() === "#/favorites") {
      renderListPage("favorites");
    } else {
      syncFavButtons(slug);
    }
    if (removed) {
      window.TK.toast(window.t("favRemovedToast"), {
        type: "info",
        actionLabel: window.t("undo"),
        onAction: function () {
          if (favs.indexOf(slug) === -1) {
            favs.splice(Math.min(idx, favs.length), 0, slug);
            saveFavs();
            if (currentPath() === "#/favorites") renderListPage("favorites");
            else syncFavButtons(slug);
          }
        }
      });
    } else {
      window.TK.toast(window.t("favAddedToast"), { type: "success" });
    }
  }

  /* Theme */
  var savedTheme = storageGet("tk_theme", "");
  var theme = (savedTheme === "dark" || savedTheme === "light")
    ? savedTheme
    : (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  function applyTheme() {
    document.documentElement.setAttribute("data-theme", theme);
    var b = document.getElementById("themeBtn");
    if (b) {
      var label = theme === "dark" ? window.t("light") : window.t("dark");
      b.title = label;
      b.setAttribute("aria-label", label);
      if (themeIcon) {
        themeIcon.innerHTML = "";
        themeIcon.appendChild(window.TK.icon(theme === "dark" ? "sun" : "moon"));
      }
    }
  }
  document.getElementById("themeBtn").addEventListener("click", function () {
    theme = theme === "dark" ? "light" : "dark";
    storageSet("tk_theme", theme);
    applyTheme();
  });
  /* Custom language menu (2026-12-22, user's request: the native select
     dropdown was an ugly OS list against the glass design). Glass panel,
     native name + code pill + check on the active language, full keyboard
     support; selection goes through the existing setLang path. */
  var LANG_OPTIONS = [
    { code: "en", native: "English", english: "English" },
    { code: "ar", native: "العربية", english: "Arabic" },
    { code: "es", native: "Español", english: "Spanish" },
    { code: "fr", native: "Français", english: "French" },
    { code: "de", native: "Deutsch", english: "German" },
    { code: "pt", native: "Português", english: "Portuguese" },
    { code: "ru", native: "Русский", english: "Russian" },
    { code: "zh", native: "中文简体", english: "Chinese (Simplified)" },
    { code: "hi", native: "हिन्दी", english: "Hindi" },
    { code: "ja", native: "日本語", english: "Japanese" }
  ];
  var langBtn = document.getElementById("langBtn");
  var langMenu = document.getElementById("langMenu");
  var langBtnLabel = document.getElementById("langBtnLabel");
  var langOptionEls = [];
  function langNative(code) {
    for (var i = 0; i < LANG_OPTIONS.length; i++) {
      if (LANG_OPTIONS[i].code === code) return LANG_OPTIONS[i].native;
    }
    return "English";
  }
  function syncLangMenu() {
    if (langBtnLabel) langBtnLabel.textContent = langNative(window.TK_LANG);
    langOptionEls.forEach(function (el) {
      var active = el.getAttribute("data-lang") === window.TK_LANG;
      el.classList.toggle("active", active);
      el.setAttribute("aria-selected", active ? "true" : "false");
    });
  }
  function langMenuOpen() {
    return !!(langMenu && !langMenu.hidden);
  }
  function closeLangMenu(refocus) {
    if (!langMenuOpen()) return;
    langMenu.hidden = true;
    if (langBtn) {
      langBtn.setAttribute("aria-expanded", "false");
      if (refocus) langBtn.focus();
    }
  }
  function openLangMenu(focusActive) {
    if (!langMenu || !langBtn) return;
    syncLangMenu();
    langMenu.hidden = false;
    langBtn.setAttribute("aria-expanded", "true");
    if (focusActive) {
      var target = null;
      langOptionEls.forEach(function (el) {
        if (el.getAttribute("data-lang") === window.TK_LANG) target = el;
      });
      (target || langOptionEls[0]).focus();
    }
  }
  function chooseLang(code) {
    closeLangMenu(false);
    if (code !== window.TK_LANG) {
      window.setLang(code);
      applyTheme();
      render();
    }
    syncLangMenu();
    if (langBtn) langBtn.focus();
  }
  if (langBtn && langMenu) {
    LANG_OPTIONS.forEach(function (opt) {
      var row = document.createElement("button");
      row.type = "button";
      row.className = "lang-option";
      row.setAttribute("role", "option");
      row.setAttribute("aria-selected", "false");
      row.setAttribute("data-lang", opt.code);
      row.setAttribute("lang", opt.code);
      row.tabIndex = -1;
      var name = document.createElement("span");
      name.className = "lang-option-name";
      name.textContent = opt.native;
      var meta = document.createElement("span");
      meta.className = "lang-option-meta";
      meta.textContent = opt.code.toUpperCase();
      meta.title = opt.english;
      var check = document.createElement("span");
      check.className = "lang-option-check";
      check.setAttribute("aria-hidden", "true");
      check.innerHTML = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.5l5 5L20 6.5"/></svg>';
      row.appendChild(name);
      row.appendChild(meta);
      row.appendChild(check);
      row.addEventListener("click", function () { chooseLang(opt.code); });
      langMenu.appendChild(row);
      langOptionEls.push(row);
    });
    syncLangMenu();
    langBtn.addEventListener("click", function () {
      if (langMenuOpen()) closeLangMenu(false);
      else openLangMenu(false);
    });
    langBtn.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        openLangMenu(true);
      } else if (e.key === "Escape" && langMenuOpen()) {
        e.preventDefault();
        closeLangMenu(true);
      }
    });
    langMenu.addEventListener("keydown", function (e) {
      var idx = langOptionEls.indexOf(document.activeElement);
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        var next = e.key === "ArrowDown"
          ? (idx + 1) % langOptionEls.length
          : (idx - 1 + langOptionEls.length) % langOptionEls.length;
        langOptionEls[next].focus();
      } else if (e.key === "Home") {
        e.preventDefault();
        langOptionEls[0].focus();
      } else if (e.key === "End") {
        e.preventDefault();
        langOptionEls[langOptionEls.length - 1].focus();
      } else if ((e.key === "Enter" || e.key === " ") && idx !== -1) {
        e.preventDefault();
        chooseLang(langOptionEls[idx].getAttribute("data-lang"));
      } else if (e.key === "Escape") {
        e.preventDefault();
        closeLangMenu(true);
      } else if (e.key === "Tab") {
        closeLangMenu(false);
      }
    });
    document.addEventListener("pointerdown", function (e) {
      if (langMenuOpen() && !e.target.closest(".lang-wrap")) closeLangMenu(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && langMenuOpen()) closeLangMenu(true);
    });
  }
  applyTheme();

  /* Data & search helpers */
  function searchTools(q) {
    q = (q || "").trim().toLowerCase(); if (!q) return window.TOOLS.slice();
    return window.TOOLS.filter(function (tool) {
      var n = tool.name || {}, d = tool.desc || {}, k = tool.kw || {};
      var cat = window.catById(tool.cat), cn = (cat && cat.name) || {};
      var hay = [n.en || "", n.ar || "", d.en || "", d.ar || "", k.en || "", k.ar || "", tool.slug || "", tool.cat || ""]
        .concat(Object.keys(cn).map(function (l) { return cn[l]; })).join(" ").toLowerCase();
      return q.split(/\s+/).every(function (w) { return hay.indexOf(w) !== -1; });
    });
  }
  function searchCategories(q) {
    q = (q || "").trim().toLowerCase(); if (!q) return window.CATEGORIES.slice();
    return window.CATEGORIES.filter(function (cat) {
      var n = cat.name || {}, d = cat.desc || {};
      var hay = [cat.id || ""]
        .concat(Object.keys(n).map(function (l) { return n[l]; }))
        .concat(Object.keys(d).map(function (l) { return d[l]; })).join(" ").toLowerCase();
      return q.split(/\s+/).every(function (w) { return hay.indexOf(w) !== -1; });
    });
  }
  function fmtToolsCount(n) {
    return typeof window.tToolsCount === "function"
      ? window.tToolsCount(n)
      : (n + " " + window.t("toolsCount"));
  }
  function collectSupportedFormats() {
    var out = [], seen = {};
    window.TOOLS.forEach(function (tool) {
      (tool.match || []).forEach(function (m) {
        var label = m.endsWith("/") ? (m + "*") : m;
        if (!seen[label]) { seen[label] = true; out.push(label); }
      });
    });
    return out;
  }
  function buildPopularChips() {
    var list = [], seen = {};
    function alreadyCovered(lower) {
      for (var i = 0; i < list.length; i++) {
        if (list[i].toLowerCase().indexOf(lower) !== -1) return true;
      }
      return false;
    }
    function addChip(label, skipSubstr) {
      var clean = (label || "").trim();
      var lower = clean.toLowerCase();
      if (!clean || seen[lower] || list.length >= 4) return;
      if (skipSubstr && alreadyCovered(lower)) return;
      if (!searchTools(clean).length) return;
      seen[lower] = true;
      list.push(clean);
    }
    window.TOOLS.slice(0, 2).forEach(function (tool) { addChip(window.toolName(tool), false); });
    window.CATEGORIES.forEach(function (cat) {
      if (window.TOOLS.some(function (x) { return x.cat === cat.id; })) addChip(window.catName(cat), false);
    });
    var lang = window.TK_LANG;
    window.TOOLS.forEach(function (tool) {
      var kwStr = (tool.kw && (tool.kw[lang] || tool.kw.en)) || "";
      kwStr.split(/\s+/).forEach(function (tok) {
        if (tok.length < 3) return;
        var display = (lang === "en") ? (tok.charAt(0).toUpperCase() + tok.slice(1)) : tok;
        addChip(display, true);
      });
    });
    return list;
  }

  /* Reusable Cards & Search Result Items */
  function toolCard(tool, headingTag) {
    var hTag = headingTag || "h3";
    var card = window.TK.el("article", "card");
    var top = window.TK.el("div", "card-top");
    var idGroup = window.TK.el("div", "card-id");
    var badge = window.TK.el("span", "tool-icon-badge");
    badge.appendChild(window.TK.icon(tool.cat));
    idGroup.appendChild(badge);
    var cat = window.catById(tool.cat);
    idGroup.appendChild(window.TK.el("span", "tag", cat ? window.catName(cat) : tool.cat));
    top.appendChild(idGroup);
    var fav = window.TK.el("button", "fav");
    fav.type = "button";
    fav.setAttribute("data-fav-slug", tool.slug);
    fav.setAttribute("data-fav-kind", "card");
    applyFavBtn(fav, isFav(tool.slug), "card");
    fav.addEventListener("click", function (e) { e.preventDefault(); toggleFav(tool.slug); });
    top.appendChild(fav);
    card.appendChild(top);
    var body = window.TK.el("div", "card-body");
    body.appendChild(window.TK.el(hTag, "", window.toolName(tool)));
    body.appendChild(window.TK.el("p", "", window.toolDesc(tool)));
    card.appendChild(body);
    var a = window.TK.el("a", "btn btn-ghost card-open-link");
    a.href = "#/tool/" + tool.slug;
    a.appendChild(window.TK.el("span", "", window.t("openTool")));
    a.appendChild(window.TK.icon("arrow-right", "ico-sm"));
    card.appendChild(a);
    return card;
  }

  function buildSearchHit(tool, query) {
    var a = window.TK.el("a", "search-hit");
    a.href = "#/tool/" + tool.slug;
    var main = window.TK.el("div", "search-hit-main");
    var ico = window.TK.el("span", "search-hit-ico");
    ico.appendChild(window.TK.icon(tool.cat));
    main.appendChild(ico);
    var text = window.TK.el("div", "search-hit-text");
    var titleEl = window.TK.el("span", "search-hit-title");
    appendHighlighted(titleEl, window.toolName(tool), query);
    var descEl = window.TK.el("span", "search-hit-desc");
    appendHighlighted(descEl, window.toolDesc(tool), query);
    text.appendChild(titleEl);
    text.appendChild(descEl);
    main.appendChild(text);
    a.appendChild(main);
    var end = window.TK.el("div", "search-hit-end");
    var cat = window.catById(tool.cat);
    end.appendChild(window.TK.el("span", "tag", cat ? window.catName(cat) : tool.cat));
    end.appendChild(window.TK.icon("arrow-right", "ico-sm"));
    a.appendChild(end);
    return a;
  }

  function section(title, sub, headingTag) {
    var s = window.TK.el("section", "section");
    s.appendChild(window.TK.el(headingTag || "h2", "", title));
    if (sub) s.appendChild(window.TK.el("p", "sub", sub));
    return s;
  }

  /* Drag-and-drop helpers */
  function hasFiles(dt) {
    if (!dt || !dt.types) return false;
    if (typeof dt.types.indexOf === "function") return dt.types.indexOf("Files") !== -1;
    if (typeof dt.types.contains === "function") return dt.types.contains("Files");
    return Array.prototype.indexOf.call(dt.types, "Files") !== -1;
  }
  function clearDragVisuals() {
    dragDepth = 0;
    if (overlay) overlay.classList.remove("show");
    var zones = app.querySelectorAll(".dropzone.over");
    for (var i = 0; i < zones.length; i++) zones[i].classList.remove("over");
  }
  function renderDropOverlayContent() {
    if (!overlayCard) return;
    overlayCard.innerHTML = "";
    overlayCard.appendChild(window.TK.icon("upload", "ico-lg"));
    overlayCard.appendChild(window.TK.el("span", "", window.t("dropTitle")));
  }

  /* ========================================================================
     Home Page — Search-First Hero + Balanced Glass + Disciplined Bento Grid
     ======================================================================== */
  function renderHome(suggest) {
    setPageMeta(window.t("heroTitle"), window.t("metaDescHome"));
    app.innerHTML = "";

    /* 1. First viewport: empty breathing space, only the floating
       search box centred in the page. Headline, lede and popular chips
       live in the intro section below, revealed on scroll. */
    var hero = window.TK.el("section", "hero hero-first");
    var heroIn = window.TK.el("div", "hero-inner");

    var srchWrap = window.TK.el("div", "hero-search-wrap");
    var srch = window.TK.el("div", "hero-search");
    srch.appendChild(window.TK.icon("search", "hero-search-ico"));
    var srchLabel = window.TK.el("label", "sr-only", window.t("heroSearchLabel"));
    srchLabel.htmlFor = "heroSearch";
    var inp = window.TK.input("search", window.t("searchPh"));
    inp.id = "heroSearch";
    inp.className = "";
    var clearBtn = window.TK.el("button", "hero-clear-btn");
    clearBtn.type = "button";
    clearBtn.hidden = true;
    clearBtn.setAttribute("aria-label", window.t("clearSearch"));
    clearBtn.appendChild(window.TK.icon("close", "ico-sm"));
    var kbd = window.TK.el("kbd", "search-kbd", window.t(isMac ? "shortcutHintMac" : "shortcutHint"));
    kbd.title = window.t("paletteLabel");
    function submitHeroSearch() { location.hash = "#/tools?q=" + encodeURIComponent(inp.value.trim()); }
    var go = window.TK.button(window.t("searchBtn"), "btn-primary", submitHeroSearch);

    srch.appendChild(srchLabel);
    srch.appendChild(inp);
    srch.appendChild(clearBtn);
    srch.appendChild(kbd);
    srch.appendChild(go);
    srchWrap.appendChild(srch);

    var resBox = window.TK.el("div", "search-results");
    resBox.setAttribute("aria-live", "polite");
    srchWrap.appendChild(resBox);
    heroIn.appendChild(srchWrap);

    var heroHitIndex = -1;
    function syncChipPressed() {
      var val = inp.value.trim().toLowerCase();
      var chips = app.querySelectorAll("button.chip");
      for (var i = 0; i < chips.length; i++) {
        chips[i].setAttribute("aria-pressed", chips[i].textContent.trim().toLowerCase() === val ? "true" : "false");
      }
    }
    function updateHeroSelection() {
      var hits = resBox.querySelectorAll(".search-hit");
      for (var i = 0; i < hits.length; i++) {
        hits[i].setAttribute("aria-selected", i === heroHitIndex ? "true" : "false");
      }
    }
    function runHeroFilter() {
      resBox.innerHTML = "";
      heroHitIndex = -1;
      var q = inp.value.trim();
      clearBtn.hidden = !q;
      syncChipPressed();
      if (!q) return;
      var r = searchTools(q);
      if (!r.length) {
        var emptyCard = window.TK.el("div", "search-empty-card");
        emptyCard.appendChild(window.TK.el("p", "", window.t("noResults")));
        var acts = window.TK.el("div", "actions");
        acts.appendChild(window.TK.button(window.t("clearSearch"), "", function () {
          inp.value = "";
          runHeroFilter();
          inp.focus();
        }));
        var dirA = window.TK.el("a", "btn btn-ghost", window.t("browseDir"));
        dirA.href = "#/tools";
        acts.appendChild(dirA);
        emptyCard.appendChild(acts);
        resBox.appendChild(emptyCard);
        return;
      }
      r.slice(0, 5).forEach(function (tool) { resBox.appendChild(buildSearchHit(tool, q)); });
    }

    clearBtn.addEventListener("click", function () {
      inp.value = "";
      runHeroFilter();
      inp.focus();
    });
    inp.addEventListener("input", runHeroFilter);
    inp.addEventListener("keydown", function (e) {
      var hits = resBox.querySelectorAll(".search-hit");
      if (e.key === "ArrowDown" && hits.length) {
        e.preventDefault();
        heroHitIndex = (heroHitIndex + 1) % hits.length;
        updateHeroSelection();
      } else if (e.key === "ArrowUp" && hits.length) {
        e.preventDefault();
        heroHitIndex = (heroHitIndex - 1 + hits.length) % hits.length;
        updateHeroSelection();
      } else if (e.key === "Escape" && inp.value) {
        e.preventDefault();
        inp.value = "";
        runHeroFilter();
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (heroHitIndex >= 0 && hits[heroHitIndex]) hits[heroHitIndex].click();
        else submitHeroSearch();
      }
    });

    /* Popular Search Chips (strictly from real data + "All tools" link) */
    var chipLabels = buildPopularChips();
    if (chipLabels.length) {
      var chipsRow = window.TK.el("div", "hero-chips");
      chipsRow.appendChild(window.TK.el("span", "chips-label", window.t("popularLabel")));
      chipLabels.forEach(function (label) {
        var chip = window.TK.el("button", "chip", label);
        chip.type = "button";
        chip.setAttribute("aria-pressed", "false");
        chip.addEventListener("click", function () {
          inp.value = label;
          runHeroFilter();
          srchWrap.scrollIntoView({ behavior: "smooth", block: "center" });
          inp.focus({ preventScroll: true });
        });
        chipsRow.appendChild(chip);
      });
      var moreChip = window.TK.el("a", "chip chip-more");
      moreChip.href = "#/tools";
      moreChip.appendChild(window.TK.el("span", "", window.t("moreChip")));
      moreChip.appendChild(window.TK.icon("arrow-right", "ico-sm"));
      chipsRow.appendChild(moreChip);
    }

    /* Quiet scroll hint at the bottom of the first viewport */
    var scrollHint = window.TK.el("div", "scroll-hint");
    scrollHint.setAttribute("aria-hidden", "true");
    hero.appendChild(heroIn);
    hero.appendChild(scrollHint);
    app.appendChild(hero);

    /* 1b. Intro below the fold: headline, lede, popular chips */
    var intro = window.TK.el("section", "hero-intro");
    var introIn = window.TK.el("div", "hero-inner");
    introIn.appendChild(window.TK.el("h1", "hero-title", window.t("heroTitle")));
    introIn.appendChild(window.TK.el("p", "hero-lede", window.t("heroLede")));
    if (typeof chipsRow !== "undefined" && chipsRow) introIn.appendChild(chipsRow);
    intro.appendChild(introIn);
    app.appendChild(intro);

    var suggestSlot = window.TK.el("div", "");
    suggestSlot.id = "suggestSlot";
    if (suggest) suggestSlot.appendChild(suggest);
    app.appendChild(suggestSlot);

    /* 2. Bento Spotlight Row: Featured Tools (span 7) + Local File Drop (span 5) */
    var spotlight = window.TK.el("section", "bento-spotlight");
    spotlight.setAttribute("aria-label", window.t("featured"));

    var featTile = window.TK.el("div", "bento-featured");
    var kicker = window.TK.el("div", "bento-kicker");
    kicker.appendChild(window.TK.el("span", "", window.t("featured") + " · " + fmtToolsCount(window.TOOLS.length)));
    var viewAllLink = window.TK.el("a", "btn btn-ghost");
    viewAllLink.href = "#/tools";
    viewAllLink.appendChild(window.TK.el("span", "", window.t("browseAll")));
    viewAllLink.appendChild(window.TK.icon("arrow-right", "ico-sm"));
    kicker.appendChild(viewAllLink);
    featTile.appendChild(kicker);

    var featList = window.TK.el("div", "bento-featured-list");
    if (window.TOOLS.length) {
      window.TOOLS.slice(0, 3).forEach(function (tool) {
        var row = window.TK.el("article", "featured-tool-row");
        var head = window.TK.el("div", "featured-tool-head");
        var id = window.TK.el("div", "featured-tool-id");
        var ico = window.TK.el("span", "tool-icon-badge");
        ico.appendChild(window.TK.icon(tool.cat));
        id.appendChild(ico);
        var txt = window.TK.el("div", "");
        txt.appendChild(window.TK.el("h3", "", window.toolName(tool)));
        txt.appendChild(window.TK.el("p", "", window.toolDesc(tool)));
        id.appendChild(txt);
        head.appendChild(id);
        var fav = window.TK.el("button", "fav");
        fav.type = "button";
        fav.setAttribute("data-fav-slug", tool.slug);
        fav.setAttribute("data-fav-kind", "card");
        applyFavBtn(fav, isFav(tool.slug), "card");
        fav.addEventListener("click", function (e) { e.preventDefault(); toggleFav(tool.slug); });
        head.appendChild(fav);
        row.appendChild(head);
        var foot = window.TK.el("div", "featured-tool-foot");
        var cat = window.catById(tool.cat);
        foot.appendChild(window.TK.el("span", "tag", cat ? window.catName(cat) : tool.cat));
        var openA = window.TK.el("a", "btn btn-ghost card-open-link");
        openA.href = "#/tool/" + tool.slug;
        openA.appendChild(window.TK.el("span", "", window.t("openTool")));
        openA.appendChild(window.TK.icon("arrow-right", "ico-sm"));
        foot.appendChild(openA);
        row.appendChild(foot);
        featList.appendChild(row);
      });
    } else {
      featList.appendChild(window.TK.el("p", "note", window.t("noResults")));
    }
    featTile.appendChild(featList);
    spotlight.appendChild(featTile);

    /* Local File Drop Bento Tile */
    var dropWrap = window.TK.el("div", "bento-drop");
    var dz = window.TK.el("div", "dropzone");
    dz.tabIndex = 0;
    dz.setAttribute("role", "button");
    dz.setAttribute("aria-label", window.t("dropTitle") + " (" + window.t("chooseFile") + ")");
    var dzHead = window.TK.el("div", "dropzone-head");
    var dzIco = window.TK.el("span", "dropzone-ico");
    dzIco.appendChild(window.TK.icon("upload"));
    dzHead.appendChild(dzIco);
    var dzTxt = window.TK.el("div", "");
    dzTxt.appendChild(window.TK.el("h2", "", window.t("dropTitle")));
    dzTxt.appendChild(window.TK.el("p", "sub", window.t("dropLede")));
    dzHead.appendChild(dzTxt);
    dz.appendChild(dzHead);

    var dzMeta = window.TK.el("div", "dropzone-meta");
    var formats = collectSupportedFormats();
    var fmtGroup = window.TK.el("div", "format-pills");
    if (formats.length) {
      fmtGroup.appendChild(window.TK.el("span", "", window.t("dropFormats")));
      formats.slice(0, 4).forEach(function (f) { fmtGroup.appendChild(window.TK.el("span", "format-pill", f)); });
    }
    dzMeta.appendChild(fmtGroup);
    var pasteWrap = window.TK.el("span", "");
    pasteWrap.appendChild(document.createTextNode(window.t("dropHint") + " "));
    pasteWrap.appendChild(window.TK.el("kbd", "", isMac ? "⌘V" : "Ctrl+V"));
    dzMeta.appendChild(pasteWrap);
    dz.appendChild(dzMeta);

    var dzInp = window.TK.fileInput("", false);
    dzInp.hidden = true;
    dzInp.tabIndex = -1;
    dz.appendChild(dzInp);
    dz.addEventListener("click", function (e) { if (e.target !== dzInp) dzInp.click(); });
    dz.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); dzInp.click(); }
    });
    dzInp.addEventListener("change", function () {
      if (dzInp.files && dzInp.files[0]) { suggestFor(dzInp.files[0]); dzInp.value = ""; }
    });
    var dzDepth = 0;
    dz.addEventListener("dragenter", function (e) {
      if (!hasFiles(e.dataTransfer)) return;
      e.preventDefault(); dzDepth++; dz.classList.add("over");
    });
    dz.addEventListener("dragover", function (e) {
      if (!hasFiles(e.dataTransfer)) return;
      e.preventDefault(); dz.classList.add("over");
    });
    dz.addEventListener("dragleave", function () {
      dzDepth = Math.max(0, dzDepth - 1);
      if (dzDepth === 0) dz.classList.remove("over");
    });
    dz.addEventListener("drop", function (e) {
      e.preventDefault(); e.stopPropagation();
      dzDepth = 0; clearDragVisuals();
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) suggestFor(e.dataTransfer.files[0]);
    });
    dropWrap.appendChild(dz);
    spotlight.appendChild(dropWrap);
    app.appendChild(spotlight);

    /* 3. Honest Trust & Value Strip (Doc 02 §2.3) */
    var trust = window.TK.el("dl", "trust-bento");
    trust.setAttribute("aria-label", window.t("privacyTitle"));
    [["shield", "p1t", "p1d"], ["user-off", "p2t", "p2d"], ["offline", "p3t", "p3d"]].forEach(function (item) {
      var cell = window.TK.el("div", "trust-item");
      var ic = window.TK.el("span", "trust-ico");
      ic.appendChild(window.TK.icon(item[0]));
      cell.appendChild(ic);
      var tWrap = window.TK.el("div", "");
      tWrap.appendChild(window.TK.el("dt", "", window.t(item[1])));
      tWrap.appendChild(window.TK.el("dd", "", window.t(item[2])));
      cell.appendChild(tWrap);
      trust.appendChild(cell);
    });
    app.appendChild(trust);

    /* 4. Category Discovery — Disciplined 12-Col Bento (Active categories elevated first) */
    var catSec = window.TK.el("section", "section");
    var catHead = window.TK.el("div", "section-head");
    var catHeadLeft = window.TK.el("div", "");
    catHeadLeft.appendChild(window.TK.el("h2", "", window.t("browseDir")));
    catHeadLeft.appendChild(window.TK.el("p", "sub", fmtToolsCount(window.TOOLS.length) + " · " + window.CATEGORIES.length + " " + window.t("categoriesCount")));
    catHead.appendChild(catHeadLeft);
    var catAllLink = window.TK.el("a", "btn");
    catAllLink.href = "#/tools";
    catAllLink.appendChild(window.TK.el("span", "", window.t("allTools")));
    catAllLink.appendChild(window.TK.icon("arrow-right", "ico-sm"));
    catHead.appendChild(catAllLink);
    catSec.appendChild(catHead);

    var orderedCats = window.CATEGORIES.slice().sort(function (a, b) {
      var na = window.TOOLS.filter(function (x) { return x.cat === a.id; }).length;
      var nb = window.TOOLS.filter(function (x) { return x.cat === b.id; }).length;
      return nb - na;
    });

    var catGrid = window.TK.el("ul", "cat-bento");
    orderedCats.forEach(function (cat) {
      var n = window.TOOLS.filter(function (x) { return x.cat === cat.id; }).length;
      var li = window.TK.el("li", "");
      var tile = window.TK.el("a", "cat-tile" + (n > 0 ? " is-active-cat" : " is-empty-cat"));
      tile.href = "#/tools?cat=" + cat.id;
      tile.setAttribute("data-tone", CAT_TONES[cat.id] || "stone");

      var top = window.TK.el("div", "cat-tile-top");
      var ico = window.TK.el("span", "cat-tile-ico");
      ico.appendChild(window.TK.icon(cat.id));
      top.appendChild(ico);
      var countPill = window.TK.el("span", "cat-count" + (n > 0 ? " has-tools" : ""), n > 0 ? fmtToolsCount(n) : String(n));
      top.appendChild(countPill);
      tile.appendChild(top);

      var body = window.TK.el("div", "cat-tile-body");
      body.appendChild(window.TK.el("span", "cat-tile-name", window.catName(cat)));
      body.appendChild(window.TK.el("p", "cat-tile-desc", (cat.desc && cat.desc[window.TK_LANG]) || cat.desc.en));
      tile.appendChild(body);

      if (n > 0) {
        var foot = window.TK.el("span", "cat-tile-foot");
        foot.appendChild(window.TK.el("span", "", window.t("availableNow")));
        foot.appendChild(window.TK.icon("arrow-right", "ico-sm"));
        tile.appendChild(foot);
      }
      li.appendChild(tile);
      catGrid.appendChild(li);
    });
    catSec.appendChild(catGrid);
    app.appendChild(catSec);
  }

  /* ========================================================================
     Directory / Category Browsing (#/tools with URL State)
     ======================================================================== */
  function renderDirectory() {
    setPageMeta(window.t("dirTitle"), window.t("metaDescDir"));
    app.innerHTML = "";
    var params = new URLSearchParams((location.hash.split("?")[1] || ""));
    var state = {
      q: params.get("q") || "",
      cat: params.get("cat") || "",
      sort: params.get("sort") === "za" ? "za" : "az"
    };

    var s = section(window.t("dirTitle"), window.t("dirLede"), "h1");
    var panel = window.TK.el("div", "dir-panel");

    var bar = window.TK.el("div", "dir-bar");
    var srchField = window.TK.el("div", "field");
    var srchLbl = window.TK.el("label", "field-label", window.t("dirSearchLabel"));
    srchLbl.htmlFor = "dirSearch";
    var inp = window.TK.input("search", window.t("searchPh"), state.q);
    inp.id = "dirSearch";
    srchField.appendChild(srchLbl); srchField.appendChild(inp);

    var sortField = window.TK.el("div", "field dir-sort");
    var sortLbl = window.TK.el("label", "field-label", window.t("sortLabel"));
    sortLbl.htmlFor = "dirSort";
    var sortSel = window.TK.el("select", "input");
    sortSel.id = "dirSort";
    [["az", "sortAZ"], ["za", "sortZA"]].forEach(function (opt) {
      var o = window.TK.el("option", "", window.t(opt[1]));
      o.value = opt[0];
      if (state.sort === opt[0]) o.selected = true;
      sortSel.appendChild(o);
    });
    sortField.appendChild(sortLbl); sortField.appendChild(sortSel);
    bar.appendChild(srchField); bar.appendChild(sortField);
    panel.appendChild(bar);

    var pills = window.TK.el("div", "filter-pills");
    function drawPills() {
      pills.innerHTML = "";
      var allBtn = window.TK.el("button", "filter-pill" + (!state.cat ? " active" : ""), window.t("allCategories") + " (" + window.TOOLS.length + ")");
      allBtn.type = "button";
      allBtn.setAttribute("aria-pressed", !state.cat ? "true" : "false");
      allBtn.addEventListener("click", function () { state.cat = ""; syncUrl(); drawPills(); draw(); });
      pills.appendChild(allBtn);
      window.CATEGORIES.forEach(function (cat) {
        var count = window.TOOLS.filter(function (x) { return x.cat === cat.id; }).length;
        var active = state.cat === cat.id;
        var b = window.TK.el("button", "filter-pill" + (active ? " active" : ""), window.catName(cat) + " (" + count + ")");
        b.type = "button";
        b.setAttribute("aria-pressed", active ? "true" : "false");
        b.addEventListener("click", function () {
          state.cat = active ? "" : cat.id;
          syncUrl();
          drawPills();
          draw();
        });
        pills.appendChild(b);
      });
    }
    panel.appendChild(pills);
    s.appendChild(panel);
    app.appendChild(s);

    var out = window.TK.el("div", "");
    out.setAttribute("aria-live", "polite");
    app.appendChild(out);
    var drawCount = 0;

    function syncUrl() {
      var sp = new URLSearchParams();
      if (state.q.trim()) sp.set("q", state.q.trim());
      if (state.cat) sp.set("cat", state.cat);
      if (state.sort === "za") sp.set("sort", "za");
      var qs = sp.toString();
      var nextHash = "#/tools" + (qs ? "?" + qs : "");
      if (location.hash !== nextHash && typeof history !== "undefined" && history.replaceState) {
        try { history.replaceState(null, "", nextHash); } catch (e) {}
      }
    }

    function draw() {
      out.innerHTML = "";
      var list = searchTools(state.q);
      if (state.cat) list = list.filter(function (x) { return x.cat === state.cat; });
      list.sort(function (a, b) {
        var cmp = window.toolName(a).localeCompare(window.toolName(b), window.TK_LANG);
        return state.sort === "za" ? -cmp : cmp;
      });
      if (!list.length) {
        var empty = window.TK.el("div", "empty-state");
        empty.appendChild(window.TK.el("p", "", window.t("noResults")));
        if (state.q.trim() || state.cat || state.sort !== "az") {
          empty.appendChild(window.TK.button(window.t("resetFilters"), "btn-primary", function () {
            state.q = ""; state.cat = ""; state.sort = "az";
            inp.value = ""; sortSel.value = "az";
            syncUrl(); drawPills(); draw(); inp.focus();
          }));
        }
        out.appendChild(empty);
        armReveal(out, { instantVisible: ++drawCount > 1 });
        return;
      }
      window.CATEGORIES.forEach(function (cat) {
        var items = list.filter(function (x) { return x.cat === cat.id; });
        if (!items.length) return;
        var block = window.TK.el("section", "cat-block");
        block.appendChild(window.TK.el("h2", "", window.catName(cat) + " (" + items.length + ")"));
        var grid = window.TK.el("div", "grid");
        items.forEach(function (tool) { grid.appendChild(toolCard(tool, "h3")); });
        block.appendChild(grid);
        out.appendChild(block);
      });
      /* First draw animates on scroll; filter/search redraws show
         in-view cards immediately and keep scroll pop below the fold. */
      armReveal(out, { instantVisible: ++drawCount > 1 });
    }

    inp.addEventListener("input", function () { state.q = inp.value; syncUrl(); draw(); });
    sortSel.addEventListener("change", function () { state.sort = sortSel.value; syncUrl(); draw(); });
    drawPills();
    draw();
  }

  /* ========================================================================
     Favorites & Recent Pages
     ======================================================================== */
  function renderListPage(kind) {
    var isFavPage = kind === "favorites";
    setPageMeta(window.t(isFavPage ? "favorites" : "recent"), window.t(isFavPage ? "metaDescFav" : "metaDescRecent"));
    app.innerHTML = "";
    var slugs = isFavPage ? favs : recents;
    var items = [];
    slugs.forEach(function (slug) { var tool = window.toolBySlug(slug); if (tool) items.push(tool); });
    var sec = window.TK.el("section", "section");
    var head = window.TK.el("div", "section-head");
    head.appendChild(window.TK.el("h1", "", window.t(isFavPage ? "favorites" : "recent")));
    if (!isFavPage && items.length) {
      var clearBtn = window.TK.el("button", "btn btn-danger");
      clearBtn.type = "button";
      clearBtn.appendChild(window.TK.icon("trash", "ico-sm"));
      clearBtn.appendChild(window.TK.el("span", "", window.t("clearHistory")));
      clearBtn.addEventListener("click", function () {
        var prev = recents.slice();
        recents = [];
        saveRecents();
        renderListPage("recent");
        window.TK.toast(window.t("historyCleared"), {
          type: "warning",
          actionLabel: window.t("undo"),
          onAction: function () {
            recents = prev;
            saveRecents();
            if (currentPath() === "#/recent") renderListPage("recent");
          }
        });
      });
      head.appendChild(clearBtn);
    }
    sec.appendChild(head);
    if (!items.length) {
      var empty = window.TK.el("div", "empty-state");
      empty.appendChild(window.TK.el("p", "", window.t(isFavPage ? "noFav" : "noRecent")));
      var dirLink = window.TK.el("a", "btn btn-primary");
      dirLink.href = "#/tools";
      dirLink.appendChild(window.TK.el("span", "", window.t("allTools")));
      dirLink.appendChild(window.TK.icon("arrow-right", "ico-sm"));
      empty.appendChild(dirLink);
      sec.appendChild(empty);
      app.appendChild(sec);
      armReveal(sec);
      return;
    }
    var grid = window.TK.el("div", "grid");
    items.forEach(function (tool) { grid.appendChild(toolCard(tool, "h2")); });
    sec.appendChild(grid);
    app.appendChild(sec);
    armReveal(sec);
  }

  /* ========================================================================
     How It Works / Architecture Page
     ======================================================================== */
  function renderHow() {
    setPageMeta(window.t("howTitle"), window.t("metaDescHow"));
    app.innerHTML = "";
    var s = section(window.t("howTitle"), "", "h1");
    var grid = window.TK.el("div", "doc-grid");
    [
      ["shield", "howLocalTitle", "howLocalBody", false],
      ["offline", "howOfflineTitle", "howOfflineBody", false],
      ["developer", "addToolTitle", "addToolBody", true]
    ].forEach(function (entry) {
      var card = window.TK.el("article", "doc-card" + (entry[3] ? " doc-wide" : ""));
      var h = window.TK.el("h2", "");
      h.appendChild(window.TK.icon(entry[0]));
      h.appendChild(window.TK.el("span", "", window.t(entry[1])));
      card.appendChild(h);
      card.appendChild(window.TK.el("p", "", window.t(entry[2])));
      grid.appendChild(card);
    });
    s.appendChild(grid);
    app.appendChild(s);
  }

  /* ========================================================================
     Shared Tool Workspace Template (Doc 02 §5)
     ======================================================================== */
  function renderTool(rawSlug) {
    var slug = rawSlug;
    try { slug = decodeURIComponent(rawSlug); } catch (e) {}
    var tool = window.toolBySlug(slug);
    app.innerHTML = "";

    var wrap = window.TK.el("div", "tool-wrap");

    /* Breadcrumbs */
    var crumb = window.TK.el("nav", "breadcrumbs");
    crumb.setAttribute("aria-label", "Breadcrumb");
    var homeA = window.TK.el("a", "", window.t("discover")); homeA.href = "#/";
    var dirA = window.TK.el("a", "", window.t("allTools")); dirA.href = "#/tools";
    crumb.appendChild(homeA);
    crumb.appendChild(window.TK.icon("chevron-right", "ico-sm"));
    crumb.appendChild(dirA);
    crumb.appendChild(window.TK.icon("chevron-right", "ico-sm"));
    var curCrumb = window.TK.el("span", "", tool ? window.toolName(tool) : window.t("toolNotFound"));
    curCrumb.setAttribute("aria-current", "page");
    crumb.appendChild(curCrumb);
    wrap.appendChild(crumb);

    if (!tool) {
      setPageMeta(window.t("toolNotFound"), window.t("metaDescDir"));
      var empty = window.TK.el("div", "empty-state");
      empty.appendChild(window.TK.el("h1", "", window.t("toolNotFound")));
      empty.appendChild(window.TK.el("p", "", window.t("noResults")));
      var backBtn = window.TK.el("a", "btn btn-primary", window.t("allTools"));
      backBtn.href = "#/tools";
      empty.appendChild(backBtn);
      wrap.appendChild(empty);
      app.appendChild(wrap);
      return;
    }

    setPageMeta(window.toolName(tool), window.toolDesc(tool));
    pushRecent(slug);

    /* Workspace Header */
    var head = window.TK.el("div", "tool-head");
    var main = window.TK.el("div", "tool-head-main");
    var ico = window.TK.el("span", "tool-head-ico");
    ico.appendChild(window.TK.icon(tool.cat, "ico-lg"));
    main.appendChild(ico);

    var textCol = window.TK.el("div", "tool-head-text");
    textCol.appendChild(window.TK.el("h1", "", window.toolName(tool)));
    textCol.appendChild(window.TK.el("p", "sub", window.toolDesc(tool)));
    var privPill = window.TK.el("span", "privacy-pill");
    privPill.appendChild(window.TK.icon("shield", "ico-sm"));
    privPill.appendChild(window.TK.el("span", "", window.t("localBadge")));
    textCol.appendChild(privPill);
    main.appendChild(textCol);
    head.appendChild(main);

    var fav = window.TK.el("button", "btn");
    fav.type = "button";
    fav.setAttribute("data-fav-slug", slug);
    fav.setAttribute("data-fav-kind", "tool");
    applyFavBtn(fav, isFav(slug), "tool");
    fav.addEventListener("click", function () { toggleFav(slug); });
    head.appendChild(fav);
    wrap.appendChild(head);

    /* Opaque Primary Work Panel */
    var box = window.TK.el("div", "tool-box");
    wrap.appendChild(box);
    app.appendChild(wrap);

    var fn = window.TOOL_RENDERERS[slug];
    if (fn) {
      try {
        var cleanup = fn(box);
        if (typeof cleanup === "function") {
          currentToolCleanup = cleanup;
        } else if (cleanup && typeof cleanup.destroy === "function") {
          currentToolCleanup = function () { cleanup.destroy(); };
        }
      } catch (e) {
        var errBox = window.TK.el("div", "callout callout-error");
        errBox.setAttribute("role", "alert");
        errBox.appendChild(window.TK.icon("alert-circle", "ico-sm"));
        errBox.appendChild(window.TK.el("span", "", window.t("toolFailed") + e.message));
        box.appendChild(errBox);
      }
    } else {
      var warnBox = window.TK.el("div", "callout callout-warning");
      warnBox.appendChild(window.TK.icon("alert-triangle", "ico-sm"));
      warnBox.appendChild(window.TK.el("span", "", window.t("toolNotImpl")));
      box.appendChild(warnBox);
    }
  }

  /* ========================================================================
     Navigation Chrome & Router
     ======================================================================== */
  function renderNav() {
    mainNav.innerHTML = "";
    var curPath = currentPath();
    [["#/", "discover"], ["#/tools", "allTools"], ["#/recent", "recent"], ["#/favorites", "favorites"], ["#/how", "how"]].forEach(function (p) {
      var a = window.TK.el("a", "", window.t(p[1]));
      a.href = p[0];
      if (curPath === p[0]) {
        a.classList.add("active");
        a.setAttribute("aria-current", "page");
      }
      a.addEventListener("click", function () { setMenuOpen(false); });
      mainNav.appendChild(a);
    });
    var siteName = getSiteName();
    document.getElementById("brandName").textContent = siteName;
    document.getElementById("brandSub").textContent = fmtToolsCount(window.TOOLS.length);
    document.getElementById("footerText").textContent = window.t("footer");
    document.getElementById("searchBtnLabel").textContent = window.t("searchBtn");
    if (topSearchKbd) topSearchKbd.textContent = window.t(isMac ? "shortcutHintMac" : "shortcutHint");
    if (palInp) palInp.placeholder = window.t("palettePh");
    renderDropOverlayContent();
    renderPaletteFooter();
  }

  function render(suggest) {
    runToolCleanup();
    clearDragVisuals();
    setMenuOpen(false);
    renderNav();
    var path = currentPath();
    if (path === "#/tools") renderDirectory();
    else if (path === "#/recent") renderListPage("recent");
    else if (path === "#/favorites") renderListPage("favorites");
    else if (path === "#/how") renderHow();
    else if (path.indexOf("#/tool/") === 0) renderTool(path.slice(7));
    else renderHome(suggest);
    window.scrollTo(0, 0);
    animateViewIn();
    armReveal(document);
  }
  window.addEventListener("hashchange", function () { render(); });

  /* ========================================================================
     Command Palette — Grouped Tools / Categories / Navigation + Focus Trap
     ======================================================================== */
  var palIndex = -1;
  var palLastFocus = null;

  function renderPaletteFooter() {
    if (!palFoot) return;
    palFoot.innerHTML = "";
    [["↑↓", "palHintNav"], ["↵", "palHintOpen"], ["Esc", "palHintClose"]].forEach(function (h) {
      var span = window.TK.el("span", "pal-hint");
      span.appendChild(window.TK.el("kbd", "", h[0]));
      span.appendChild(window.TK.el("span", "", window.t(h[1])));
      palFoot.appendChild(span);
    });
  }

  function getPalFocusable() {
    var out = [palInp];
    if (palCloseBtn) out.push(palCloseBtn);
    var items = palList.querySelectorAll("a.pal-item, button");
    for (var i = 0; i < items.length; i++) out.push(items[i]);
    return out;
  }

  function updatePalSelection() {
    var items = palList.querySelectorAll(".pal-item");
    for (var i = 0; i < items.length; i++) {
      items[i].setAttribute("aria-selected", i === palIndex ? "true" : "false");
    }
    if (palIndex >= 0 && items[palIndex]) {
      palInp.setAttribute("aria-activedescendant", items[palIndex].id);
      if (items[palIndex].scrollIntoView) items[palIndex].scrollIntoView({ block: "nearest" });
    } else {
      palInp.removeAttribute("aria-activedescendant");
    }
  }

  function openPal() {
    setMenuOpen(false);
    palLastFocus = document.activeElement;
    pal.classList.add("open");
    palInp.setAttribute("aria-expanded", "true");
    palInp.value = "";
    drawPal("");
    palInp.focus();
  }

  function closePal(restoreFocus) {
    var wasOpen = pal.classList.contains("open");
    pal.classList.remove("open");
    palInp.setAttribute("aria-expanded", "false");
    palInp.removeAttribute("aria-activedescendant");
    if (wasOpen && restoreFocus && palLastFocus && typeof palLastFocus.focus === "function") {
      try { palLastFocus.focus(); } catch (e) {}
    }
    palLastFocus = null;
  }

  function drawPal(q) {
    palList.innerHTML = "";
    var query = (q || "").trim();
    var optCounter = 0;

    function addGroup(title, entries) {
      if (!entries.length) return;
      palList.appendChild(window.TK.el("div", "pal-group", title));
      entries.forEach(function (entry) {
        var a = window.TK.el("a", "pal-item");
        a.href = entry.href;
        a.id = "pal-opt-" + (optCounter++);
        a.setAttribute("role", "option");
        a.setAttribute("aria-selected", "false");

        var main = window.TK.el("div", "pal-item-main");
        main.appendChild(window.TK.icon(entry.icon, "pal-item-ico"));
        var text = window.TK.el("div", "pal-item-text");
        var tEl = window.TK.el("span", "pal-item-title");
        appendHighlighted(tEl, entry.title, query);
        text.appendChild(tEl);
        if (entry.desc) {
          var dEl = window.TK.el("span", "pal-item-desc");
          appendHighlighted(dEl, entry.desc, query);
          text.appendChild(dEl);
        }
        main.appendChild(text);
        a.appendChild(main);

        var end = window.TK.el("div", "pal-item-end");
        if (entry.badge) end.appendChild(window.TK.el("span", "tag", entry.badge));
        end.appendChild(window.TK.el("span", "pal-enter-cue", "↵"));
        a.appendChild(end);

        a.addEventListener("click", function () { closePal(false); });
        palList.appendChild(a);
      });
    }

    var matchedTools = searchTools(query).slice(0, 6).map(function (tool) {
      var cat = window.catById(tool.cat);
      return {
        href: "#/tool/" + tool.slug,
        icon: tool.cat,
        title: window.toolName(tool),
        desc: window.toolDesc(tool),
        badge: cat ? window.catName(cat) : tool.cat
      };
    });

    var matchedCats = searchCategories(query).slice(0, query ? 5 : 4).map(function (cat) {
      var n = window.TOOLS.filter(function (x) { return x.cat === cat.id; }).length;
      return {
        href: "#/tools?cat=" + cat.id,
        icon: cat.id,
        title: window.catName(cat),
        desc: (cat.desc && cat.desc[window.TK_LANG]) || cat.desc.en,
        badge: String(n)
      };
    });

    var navItems = [
      { href: "#/", key: "discover" },
      { href: "#/tools", key: "allTools" },
      { href: "#/favorites", key: "favorites" },
      { href: "#/recent", key: "recent" },
      { href: "#/how", key: "how" }
    ].filter(function (item) {
      if (!query) return true;
      return window.t(item.key).toLowerCase().indexOf(query.toLowerCase()) !== -1;
    }).map(function (item) {
      return {
        href: item.href,
        icon: "compass",
        title: window.t(item.key),
        desc: "",
        badge: ""
      };
    });

    addGroup(window.t("palGroupTools"), matchedTools);
    addGroup(window.t("palGroupCats"), matchedCats);
    addGroup(window.t("palGroupNav"), navItems);

    if (optCounter === 0) {
      var emptyCard = window.TK.el("div", "search-empty-card");
      emptyCard.appendChild(window.TK.el("p", "", window.t("noResults")));
      emptyCard.appendChild(window.TK.button(window.t("clearSearch"), "", function () {
        palInp.value = "";
        drawPal("");
        palInp.focus();
      }));
      palList.appendChild(emptyCard);
    }

    palIndex = optCounter > 0 ? 0 : -1;
    updatePalSelection();
  }

  document.getElementById("searchBtn").addEventListener("click", openPal);
  if (palCloseBtn) palCloseBtn.addEventListener("click", function () { closePal(true); });
  palInp.addEventListener("input", function () { drawPal(palInp.value); });
  pal.addEventListener("keydown", function (e) {
    if (!pal.classList.contains("open")) return;
    if (e.key === "Tab") {
      var focusables = getPalFocusable();
      if (!focusables.length) return;
      var first = focusables[0], last = focusables[focusables.length - 1];
      if (e.shiftKey) {
        if (document.activeElement === first || !pal.contains(document.activeElement)) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (document.activeElement === last || !pal.contains(document.activeElement)) {
          e.preventDefault();
          first.focus();
        }
      }
      return;
    }
    if (document.activeElement !== palInp) return;
    var items = palList.querySelectorAll(".pal-item");
    if (!items.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      palIndex = (palIndex + 1) % items.length;
      updatePalSelection();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      palIndex = (palIndex - 1 + items.length) % items.length;
      updatePalSelection();
    } else if (e.key === "Enter") {
      e.preventDefault();
      items[palIndex >= 0 ? palIndex : 0].click();
    }
  });
  pal.addEventListener("click", function (e) { if (e.target === pal) closePal(true); });
  document.addEventListener("keydown", function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      pal.classList.contains("open") ? closePal(true) : openPal();
    }
    if (e.key === "Escape") {
      if (pal.classList.contains("open")) closePal(true);
      else if (mainNav && mainNav.classList.contains("open")) { setMenuOpen(false); if (menuBtn) menuBtn.focus(); }
    }
  });

  /* ========================================================================
     Global Drag-and-Drop & Clipboard Paste (Disabled on Active Tool Routes)
     ======================================================================== */
  function matchTools(file) {
    return window.TOOLS.filter(function (tool) {
      return (tool.match || []).some(function (m) {
        if (m.endsWith("/")) return file.type && file.type.indexOf(m) === 0;
        return file.name.toLowerCase().endsWith(m.toLowerCase()) || (file.type && file.type === m);
      });
    });
  }
  function suggestFor(file) {
    if (!file || isToolRoute()) return;
    var matches = matchTools(file);
    var box = window.TK.el("div", "tool-box");
    box.setAttribute("data-suggest-box", "1");
    box.appendChild(window.TK.el("h2", "", window.t("suggested")));
    var metaLine = window.TK.el("p", "note");
    metaLine.appendChild(window.TK.el("span", "bidi-ltr", file.name));
    metaLine.appendChild(document.createTextNode(" · " + window.TK.fmtBytes(file.size) + (file.type ? " · " + file.type : "")));
    box.appendChild(metaLine);
    if (!matches.length) {
      var warn = window.TK.el("div", "callout callout-warning");
      warn.appendChild(window.TK.icon("alert-triangle", "ico-sm"));
      warn.appendChild(window.TK.el("span", "", window.t("fileTypeUnknown")));
      box.appendChild(warn);
    } else {
      var grid = window.TK.el("div", "grid");
      matches.forEach(function (tool) { grid.appendChild(toolCard(tool, "h3")); });
      box.appendChild(grid);
    }
    var slot = document.getElementById("suggestSlot");
    if (slot) {
      slot.innerHTML = "";
      slot.appendChild(box);
    } else {
      var prev = app.querySelector("[data-suggest-box]");
      if (prev) prev.remove();
      app.insertBefore(box, app.firstChild);
      window.scrollTo(0, 0);
    }
    armReveal(box);
  }
  window.addEventListener("dragenter", function (e) {
    if (isToolRoute() || !hasFiles(e.dataTransfer)) return;
    e.preventDefault(); dragDepth++; overlay.classList.add("show");
  });
  window.addEventListener("dragleave", function () {
    if (isToolRoute()) return;
    dragDepth = Math.max(0, dragDepth - 1);
    if (dragDepth <= 0) clearDragVisuals();
  });
  window.addEventListener("dragover", function (e) {
    if (isToolRoute() || !hasFiles(e.dataTransfer)) return;
    e.preventDefault();
  });
  window.addEventListener("drop", function (e) {
    if (isToolRoute()) return;
    e.preventDefault();
    clearDragVisuals();
    if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) suggestFor(e.dataTransfer.files[0]);
  });
  window.addEventListener("dragend", clearDragVisuals);
  window.addEventListener("blur", clearDragVisuals);
  document.addEventListener("paste", function (e) {
    if (isToolRoute()) return;
    var items = (e.clipboardData || window.clipboardData || {}).items || [];
    for (var i = 0; i < items.length; i++) {
      if (items[i].kind === "file") {
        var f = items[i].getAsFile();
        if (f) suggestFor(f);
        break;
      }
    }
  });

  /* PWA service worker (best effort — file:// will skip it silently) */
  if ("serviceWorker" in navigator && location.protocol.indexOf("http") === 0) {
    navigator.serviceWorker.register("sw.js").catch(function () {});
  }
  render();
})();
