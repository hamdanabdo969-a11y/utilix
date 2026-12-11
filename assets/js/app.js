/* Utilix — app: hash routing, search, command palette, favorites/recents, theme, drag-and-drop. */
"use strict";
(function () {
  var app = document.getElementById("app");
  var favs = JSON.parse(localStorage.getItem("tk_fav") || "[]");
  var recents = JSON.parse(localStorage.getItem("tk_recent") || "[]");
  function saveFavs() { localStorage.setItem("tk_fav", JSON.stringify(favs)); }
  function saveRecents() { localStorage.setItem("tk_recent", JSON.stringify(recents)); }
  function pushRecent(slug) { recents = [slug].concat(recents.filter(function (s) { return s !== slug; })).slice(0, 12); saveRecents(); }
  function isFav(slug) { return favs.indexOf(slug) !== -1; }
  function toggleFav(slug) { var i = favs.indexOf(slug); if (i === -1) favs.push(slug); else favs.splice(i, 1); saveFavs(); render(); }

  /* Theme */
  var theme = localStorage.getItem("tk_theme") || "light";
  function applyTheme() { document.documentElement.setAttribute("data-theme", theme); var b = document.getElementById("themeBtn"); if (b) b.textContent = theme === "dark" ? "☀" : "◐"; }
  document.getElementById("themeBtn").addEventListener("click", function () { theme = theme === "dark" ? "light" : "dark"; localStorage.setItem("tk_theme", theme); applyTheme(); });
  document.getElementById("langSel").value = window.TK_LANG;
  document.getElementById("langSel").addEventListener("change", function (e) { window.setLang(e.target.value); render(); });
  applyTheme();

  function toolCard(tool) {
    var card = window.TK.el("article", "card");
    card.appendChild(window.TK.el("div", "ic", tool.icon || "•"));
    card.appendChild(window.TK.el("h3", "", window.toolName(tool)));
    card.appendChild(window.TK.el("p", "", window.toolDesc(tool)));
    var row = window.TK.el("div", "row");
    var cat = window.catById(tool.cat);
    row.appendChild(window.TK.el("span", "tag", cat ? window.catName(cat) : tool.cat));
    var fav = window.TK.el("button", "fav" + (isFav(tool.slug) ? " on" : ""), isFav(tool.slug) ? "★" : "☆");
    fav.type = "button"; fav.title = window.t("favAdd");
    fav.addEventListener("click", function (e) { e.preventDefault(); toggleFav(tool.slug); });
    row.appendChild(fav);
    var a = window.TK.el("a", "btn btn-primary", window.t("openTool")); a.href = "#/tool/" + tool.slug;
    card.appendChild(row); card.appendChild(a); return card;
  }
  function searchTools(q) {
    q = (q || "").trim().toLowerCase(); if (!q) return window.TOOLS.slice();
    return window.TOOLS.filter(function (tool) {
      var hay = [tool.name.en, tool.name.ar, tool.desc.en, tool.desc.ar, tool.kw.en, tool.kw.ar, tool.slug].join(" ").toLowerCase();
      return q.split(/\s+/).every(function (w) { return hay.indexOf(w) !== -1; });
    });
  }
  function section(title, sub) { var s = window.TK.el("section", "section"); s.appendChild(window.TK.el("h2", "", title)); if (sub) s.appendChild(window.TK.el("p", "sub", sub)); return s; }

  function renderHome(suggest) {
    app.innerHTML = "";
    var hero = window.TK.el("div", "hero");
    hero.appendChild(window.TK.el("div", "eyebrow", window.APP_CONFIG.taglineEn + " · " + window.APP_CONFIG.siteNameAr));
    hero.appendChild(window.TK.el("h1", "", window.t("heroTitle")));
    hero.appendChild(window.TK.el("p", "lede", window.t("heroLede")));
    var srch = window.TK.el("div", "hero-search");
    var inp = window.TK.input("search", window.t("searchPh")); inp.id = "heroSearch";
    var go = window.TK.button(window.t("searchBtn"), "btn-primary", function () { location.hash = "#/tools?q=" + encodeURIComponent(inp.value); });
    srch.appendChild(inp); srch.appendChild(go); hero.appendChild(srch);
    var resBox = window.TK.el("div", "search-results"); hero.appendChild(resBox);
    inp.addEventListener("input", function () {
      var r = searchTools(inp.value); resBox.innerHTML = "";
      if (inp.value.trim() && !r.length) resBox.appendChild(window.TK.el("p", "note", window.t("noResults")));
      r.slice(0, 5).forEach(function (tool) { var a = window.TK.el("a", "pal-item", "<span>" + window.toolName(tool) + "</span><small>" + window.toolDesc(tool) + "</small>"); a.href = "#/tool/" + tool.slug; resBox.appendChild(a); });
    });
    app.appendChild(hero);
    if (suggest) app.appendChild(suggest);
    var dz = window.TK.el("div", "dropzone");
    dz.appendChild(window.TK.el("h3", "", window.t("dropTitle"))); dz.appendChild(window.TK.el("p", "sub", window.t("dropLede")));
    dz.appendChild(window.TK.el("p", "note", window.t("dropHint") + "  ⌘V"));
    app.appendChild(dz);
    var feat = section(window.t("featured"), window.t("featuredLede"));
    var grid = window.TK.el("div", "grid");
    window.TOOLS.slice(0, 6).forEach(function (tool) { grid.appendChild(toolCard(tool)); });
    feat.appendChild(grid); app.appendChild(feat);
    var priv = section(window.t("privacyTitle"), window.t("privacyLede"));
    var pgrid = window.TK.el("div", "privacy");
    [["p1t", "p1d"], ["p2t", "p2d"], ["p3t", "p3d"]].forEach(function (p) { var c = window.TK.el("div", "card"); c.appendChild(window.TK.el("h3", "", window.t(p[0]))); c.appendChild(window.TK.el("p", "", window.t(p[1]))); pgrid.appendChild(c); });
    priv.appendChild(pgrid); app.appendChild(priv);
    var cats = section(window.t("browseDir"), window.TOOLS.length + " " + window.t("toolsCount") + " · " + window.CATEGORIES.length + " categories");
    var cgrid = window.TK.el("div", "grid");
    window.CATEGORIES.forEach(function (cat) {
      var n = window.TOOLS.filter(function (x) { return x.cat === cat.id; }).length;
      var c = window.TK.el("div", "card"); c.appendChild(window.TK.el("div", "ic", cat.icon));
      c.appendChild(window.TK.el("h3", "", window.catName(cat) + " (" + n + ")"));
      c.appendChild(window.TK.el("p", "", (cat.desc && cat.desc[window.TK_LANG]) || cat.desc.en));
      var a = window.TK.el("a", "btn", window.t("browseDir")); a.href = "#/tools?cat=" + cat.id; c.appendChild(a); cgrid.appendChild(c);
    });
    cats.appendChild(cgrid); app.appendChild(cats);
  }

  function renderDirectory() {
    app.innerHTML = "";
    var params = new URLSearchParams((location.hash.split("?")[1] || ""));
    var q = params.get("q") || "", catF = params.get("cat") || "";
    var s = section(window.t("dirTitle"), window.t("dirLede"));
    var inp = window.TK.input("search", window.t("searchPh"), q); s.appendChild(inp);
    app.appendChild(s);
    var out = window.TK.el("div", ""); app.appendChild(out);
    function draw() {
      out.innerHTML = ""; var list = searchTools(inp.value);
      if (catF) list = list.filter(function (x) { return x.cat === catF; });
      if (!list.length) { out.appendChild(window.TK.el("p", "note", window.t("noResults"))); return; }
      window.CATEGORIES.forEach(function (cat) {
        var items = list.filter(function (x) { return x.cat === cat.id; }); if (!items.length) return;
        var block = window.TK.el("div", "cat-block"); block.appendChild(window.TK.el("h3", "", window.catName(cat) + " — " + items.length));
        var grid = window.TK.el("div", "grid"); items.forEach(function (tool) { grid.appendChild(toolCard(tool)); });
        block.appendChild(grid); out.appendChild(block);
      });
    }
    inp.addEventListener("input", draw); draw();
  }

  function renderListPage(kind) {
    app.innerHTML = "";
    var slugs = kind === "favorites" ? favs : recents;
    var s = section(kind === "favorites" ? window.t("favorites") : window.t("recent"), "");
    app.appendChild(s);
    if (!slugs.length) { app.appendChild(window.TK.el("p", "note", kind === "favorites" ? window.t("noFav") : window.t("noRecent"))); return; }
    var grid = window.TK.el("div", "grid");
    slugs.forEach(function (slug) { var tool = window.toolBySlug(slug); if (tool) grid.appendChild(toolCard(tool)); });
    app.appendChild(grid);
  }

  function renderHow() {
    app.innerHTML = "";
    var s = section(window.t("howTitle"), "");
    [window.t("how1"), window.t("how2"), window.t("how3")].forEach(function (x) { s.appendChild(window.TK.el("p", "", x)); });
    s.appendChild(window.TK.el("h3", "", window.t("addToolTitle")));
    s.appendChild(window.TK.el("p", "", window.t("addToolBody")));
    app.appendChild(s);
  }

  function renderTool(slug) {
    var tool = window.toolBySlug(slug); app.innerHTML = "";
    if (!tool) { app.appendChild(window.TK.el("p", "note", "Tool not found.")); return; }
    pushRecent(slug);
    var back = window.TK.el("a", "", window.t("back")); back.href = "#/tools"; app.appendChild(back);
    var head = window.TK.el("div", "tool-head");
    var left = window.TK.el("div", ""); left.appendChild(window.TK.el("h2", "", window.toolName(tool))); left.appendChild(window.TK.el("p", "sub", window.toolDesc(tool)));
    head.appendChild(left);
    var fav = window.TK.button(isFav(slug) ? "★ " + window.t("favRemove") : "☆ " + window.t("favAdd"), "", function () { toggleFav(slug); });
    head.appendChild(fav); app.appendChild(head);
    var box = window.TK.el("div", "tool-box"); app.appendChild(box);
    var fn = window.TOOL_RENDERERS[slug];
    if (fn) { try { fn(box); } catch (e) { box.appendChild(window.TK.note("This tool failed to start: " + e.message)); } }
    else box.appendChild(window.TK.note("This tool is not implemented yet in this build."));
  }

  function renderNav() {
    var nav = document.getElementById("mainNav"); nav.innerHTML = "";
    [["#/", "discover"], ["#/tools", "allTools"], ["#/recent", "recent"], ["#/favorites", "favorites"], ["#/how", "how"]].forEach(function (p) {
      var a = window.TK.el("a", "", window.t(p[1])); a.href = p[0]; if (location.hash === p[0] || (p[0] === "#/" && location.hash === "")) a.classList.add("active"); nav.appendChild(a);
    });
    document.getElementById("brandName").textContent = window.APP_CONFIG.siteName;
    document.getElementById("brandSub").textContent = (window.APP_CONFIG.phase || "") + " · " + window.TOOLS.length + " " + window.t("toolsCount");
    document.getElementById("footerText").textContent = window.t("footer");
    document.getElementById("searchBtnLabel").textContent = window.t("searchBtn");
    document.title = window.APP_CONFIG.siteName + " — " + window.t("heroTitle");
  }

  function render(suggest) {
    renderNav();
    var hash = location.hash || "#/";
    var path = hash.split("?")[0];
    if (path === "#/tools") renderDirectory();
    else if (path === "#/recent") renderListPage("recent");
    else if (path === "#/favorites") renderListPage("favorites");
    else if (path === "#/how") renderHow();
    else if (path.indexOf("#/tool/") === 0) renderTool(path.slice(7));
    else renderHome(suggest);
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", function () { render(); });

  /* Command palette */
  var pal = document.getElementById("palette"), palInp = document.getElementById("paletteInput"), palList = document.getElementById("paletteList");
  function openPal() { pal.classList.add("open"); palInp.value = ""; drawPal(""); palInp.focus(); }
  function closePal() { pal.classList.remove("open"); }
  function drawPal(q) {
    palList.innerHTML = ""; var r = searchTools(q).slice(0, 12);
    if (!r.length) palList.appendChild(window.TK.el("p", "note", window.t("noResults")));
    r.forEach(function (tool) { var a = window.TK.el("a", "pal-item", "<span>" + window.toolName(tool) + "</span><small>" + window.toolDesc(tool) + "</small>"); a.href = "#/tool/" + tool.slug; a.addEventListener("click", closePal); palList.appendChild(a); });
  }
  document.getElementById("searchBtn").addEventListener("click", openPal);
  palInp.addEventListener("input", function () { drawPal(palInp.value); });
  pal.addEventListener("click", function (e) { if (e.target === pal) closePal(); });
  document.addEventListener("keydown", function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); pal.classList.contains("open") ? closePal() : openPal(); }
    if (e.key === "Escape") closePal();
  });

  /* Drag-and-drop anywhere + clipboard paste */
  function matchTools(file) {
    return window.TOOLS.filter(function (tool) {
      return (tool.match || []).some(function (m) {
        if (m.endsWith("/")) return file.type && file.type.indexOf(m) === 0;
        return file.name.toLowerCase().endsWith(m.toLowerCase()) || (file.type && file.type === m);
      });
    });
  }
  function suggestFor(file) {
    var matches = matchTools(file);
    var box = window.TK.el("div", "tool-box");
    box.appendChild(window.TK.el("h3", "", window.t("suggested")));
    box.appendChild(window.TK.el("p", "note", file.name + " — " + window.TK.fmtBytes(file.size) + (file.type ? " — " + file.type : "")));
    if (!matches.length) { box.appendChild(window.TK.el("p", "note", window.t("fileTypeUnknown"))); }
    else { var grid = window.TK.el("div", "grid"); matches.forEach(function (tool) { grid.appendChild(toolCard(tool)); }); box.appendChild(grid); }
    render(box);
  }
  var overlay = document.getElementById("dropOverlay"); overlay.textContent = window.t("dropTitle");
  var dragDepth = 0;
  window.addEventListener("dragenter", function (e) { e.preventDefault(); dragDepth++; overlay.classList.add("show"); });
  window.addEventListener("dragleave", function () { dragDepth--; if (dragDepth <= 0) overlay.classList.remove("show"); });
  window.addEventListener("dragover", function (e) { e.preventDefault(); });
  window.addEventListener("drop", function (e) {
    e.preventDefault(); dragDepth = 0; overlay.classList.remove("show");
    if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) suggestFor(e.dataTransfer.files[0]);
  });
  document.addEventListener("paste", function (e) {
    var items = (e.clipboardData || window.clipboardData || {}).items || [];
    for (var i = 0; i < items.length; i++) if (items[i].kind === "file") { suggestFor(items[i].getAsFile()); break; }
  });

  /* PWA service worker (best effort — file:// will skip it silently) */
  if ("serviceWorker" in navigator && location.protocol.indexOf("http") === 0) {
    navigator.serviceWorker.register("sw.js").catch(function () {});
  }
  render();
})();
