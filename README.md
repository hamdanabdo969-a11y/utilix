# Utilix — STARTER (v0.1.0-starter)

**This folder is a clean starting point, not the finished site.** It contains the whole
working platform (home page, search, command palette, routing, favourites, dark/light,
English + Arabic, drag-and-drop, offline PWA) with **ZERO tools on purpose** — the
catalogue is completely empty. Your job — in Antigravity with Gemini, on your own
laptop — is to build every tool yourself, from scratch, starting with Word Counter
below as your first tool.

> The full version built earlier in this project — **v0.9.0 with 216 tools** — lives on
> the git branch **`muse-built-v0.9.0`**, not in this folder. Do not copy its tool code
> here: the point of this starter is that **you** build every tool yourself.

## What it is

Utilix is a free, privacy-first collection of everyday browser tools: images, PDFs,
data, code, text, design, files, business, social, security and media. Every tool
runs **100% on the user's device** — files are never uploaded anywhere, there is no
account, no backend, no database.

## The rules (non-negotiable)

1. **Vanilla only** — plain HTML + CSS + JavaScript. No React, Next.js, Vue, or any
   framework. No `npm`, no build step, no bundler.
2. **Client-side only** — a tool that cannot be done fully in the browser does not
   get built. Never fake a result: no fake "live" currency rates, no fake background
   removal, no fake breach check. If a tool needs the network (e.g. a real check),
   say so in the tool and don't build a pretend version.
3. **No fake tools** — every tool in the directory must actually work. A tool that
   only shows a nice UI is worse than no tool.
4. **One tool = one registry entry + one render function** (see below).
5. **Bump the service-worker cache version on every publish** — in `sw.js`, change
   `CACHE_VERSION` (e.g. `utilix-starter-v1` → `utilix-starter-v2`) every time you
   deploy, otherwise returning visitors keep seeing the old cached files. This exact
   bug bit the v0.9.0 live site once; the fix was only a cache bump.
6. **Bilingual** — every tool needs an English **and** Arabic name, description and
   keywords (the `name` / `desc` / `kw` objects). Arabic is RTL; the layout already
   handles it.

## Run it locally

No install. From this folder:

```sh
python -m http.server 8000
```

Then open <http://localhost:8000> in any modern browser. (On Windows, Python from
python.org with "Add Python to PATH" if `python` is not recognised.)

To put it online with GitHub Pages:

1. Create a repo (e.g. `utilix`) and push this folder to branch `main`.
2. Settings → Pages → "Deploy from a branch" → branch `main`, folder `/ (root)`.
3. Your site is live at `https://<your-username>.github.io/utilix/` within a minute or two.

## Architecture (plain words)

```
index.html                  Page shell: header, nav, search button, language + theme,
                            the #app container, the command palette, and the
                            <script> tags (order matters — see below).
assets/
  css/main.css              All styles. Vanilla CSS, custom properties,
                            light/dark via [data-theme] on <html>.
  js/
    config.js               ONE place for the site name / version / phase.
    i18n.js                 English + Arabic UI strings; t(key) + setLang().
    data.js                 THE REGISTRY: CATEGORIES (12) + TOOLS (0 in the
                            starter — empty on purpose) + lookup helpers. The directory, search,
                            routing and home page all read this file.
    shared.js               TK helpers every tool uses: el(), input(),
                            textarea(), button(), field(), note(), resultBox(),
                            downloadBlob(), copyText(), toast(), fmtBytes(),
                            readFileAsText(), loadImage(), and registerTool().
    tools-shared.js         Shared engines: canvas helpers, colour math,
                            WebCrypto hashing (TK.sha), escapeHtml.
    tools/                  One file per category. Each file registers its
                            tools with registerTool(slug, renderFunction).
    app.js                  The platform: hash routing (#/, #/tools,
                            #/tool/<slug>, #/recent, #/favorites, #/how),
                            search, Ctrl/⌘+K palette, favourites + recents
                            (localStorage), theme, drag-and-drop file
                            suggestions, clipboard paste, service-worker
                            registration.
manifest.webmanifest        PWA manifest (name, icons, theme colour).
sw.js                       Service worker: network-first for HTML/JS/CSS
                            (a deploy reaches users on the next visit),
                            stale-while-revalidate for CDN libraries.
data/tools.json             The same catalogue as data.js, as plain JSON
                            (regenerate it when the registry changes).
.nojekyll                   Tells GitHub Pages not to run Jekyll.
```

**Script load order in `index.html` matters:** `config.js` → `i18n.js` → `data.js` →
`shared.js` → `tools-shared.js` → `tools/*.js` → `app.js`. `app.js` runs last and
renders the page. A category file that loads before `shared.js` will crash, because
`registerTool` does not exist yet.

**How a tool page works:** `app.js` reads the hash `#/tool/<slug>`, looks the tool up
in `window.TOOLS`, renders the header, then calls `window.TOOL_RENDERERS[slug](box)`
with an empty `<div class="tool-box">`. Your render function fills that box with
controls and results using the `window.TK` helpers. That is the whole contract.

## How to add a new tool (the 3 steps)

Worked example: build **Word Counter** (text category) as your FIRST tool, from
scratch. There is no live copy of it anywhere in this starter — the code below is
a snippet in this README only. Type it in yourself (or have Gemini generate it
from the description) and you will understand the whole pattern. The finished
version of this exact tool exists on branch `muse-built-v0.9.0` if you want to
compare afterwards — but write it yourself first.

### Step 1 — Registry entry in `assets/js/data.js`

Add one object to `window.TOOLS` (which is currently an empty list `[]`):

```js
{ slug: "word-counter", cat: "text", icon: "123", match: [".txt", "text/"],
  name: { en: "Word Counter", ar: "عدّاد الكلمات" },
  desc: { en: "Live word, character, sentence and reading-time counts.",
          ar: "عدّ الكلمات والأحرف والجمل وزمن القراءة مباشرة." },
  kw:   { en: "word count characters sentences",
          ar: "عد كلمات أحرف" } },
```

Field guide:

- `slug` — unique, lowercase, dashes only. It becomes the URL: `#/tool/case-converter`.
- `cat` — one of the 12 category ids in `window.CATEGORIES` (`images`, `pdf`, `data`,
  `developer`, `text`, `design`, `files`, `utilities`, `business`, `social`,
  `security`, `media`).
- `icon` — one short character/emoji shown on the card.
- `match` — file types this tool handles, for drag-and-drop suggestions, e.g.
  `["image/"]`, `["application/pdf", ".pdf"]`, `[".txt", "text/"]`, or `[]` if the
  tool takes no file.
- `name` / `desc` / `kw` — always both `en` and `ar`.

### Step 2 — Render function in `assets/js/tools/<category>.js`

In `assets/js/tools/text.js` (currently only a comment), add:

```js
registerTool("word-counter", function (box) {
  var inp = window.TK.textarea(8, "Paste or type text here…");
  box.appendChild(window.TK.field("Text", inp));
  var res = window.TK.resultBox();
  res.hidden = false;
  box.appendChild(res);
  function update() {
    var v = inp.value, words = v.trim() ? v.trim().split(/\s+/).length : 0;
    var sentences = v.trim() ? (v.match(/[.!?]+/g) || []).length : 0;
    var paras = v.trim() ? v.split(/\n\s*\n/).length : 0;
    res.innerHTML = "<table><tr><th>Words</th><td>" + words + "</td></tr>"
      + "<tr><th>Characters</th><td>" + v.length + "</td></tr>"
      + "<tr><th>Characters (no spaces)</th><td>" + v.replace(/\s/g, "").length + "</td></tr>"
      + "<tr><th>Sentences</th><td>" + sentences + "</td></tr>"
      + "<tr><th>Paragraphs</th><td>" + paras + "</td></tr>"
      + "<tr><th>Reading time</th><td>≈ " + Math.max(1, Math.ceil(words / 200)) + " min</td></tr></table>";
  }
  inp.addEventListener("input", update);
  update();
});
```

(For your SECOND tool, Case Converter, the same shape applies: one
`registerTool("case-converter", ...)` block with UPPER/lower buttons — the
finished version exists on branch `muse-built-v0.9.0` if you want to compare
afterwards.)

Notes:

- The `slug` in `registerTool(...)` **must exactly match** the `slug` in `data.js`,
  or the tool page will say "not implemented yet".
- Use the `window.TK` helpers (`textarea`, `input`, `field`, `button`, `note`,
  `resultBox`, `downloadText`, `downloadBlob`, `copyText`, `toast`, `fmtBytes`,
  `readFileAsText`, `readFileAsArrayBuffer`, `loadImage`, `canvasToBlob`, `sha`,
  `escapeHtml`) instead of hand-writing DOM code — every tool then looks and
  behaves consistently.
- Never put user text into the page with `innerHTML` — use `textContent` (the
  helpers do this) or `window.TK.escapeHtml()`. This is the one security rule
  that matters in a tools site.
- Keep the tool's own strings in English inside the panel (as the existing tools
  do); the name/description/keywords in the registry carry the Arabic.

### Step 3 — Test it

1. Reload `http://localhost:8000` (hard reload if the service worker cached the
   old files: `Ctrl+Shift+R`).
2. Search for it (Ctrl/⌘+K), open it from the directory, and open it directly at
   `#/tool/word-counter`.
3. Try it with real input — including empty input, huge input, and Arabic text.
   Fix what breaks.
4. Check the browser console (F12): **zero errors**.
5. Run `node --check assets/js/data.js assets/js/tools/text.js` (or all JS files)
   before every commit.
6. Update `data/tools.json` so it matches the registry (copy the new entry over),
   and bump `version` in `assets/js/config.js` when you publish a batch.

Then repeat for the next tool. Suggested order for your tools after Word Counter
(one per category, all doable with browser APIs only): Case Converter (text), Base64
Encoder (developer), JSON Formatter (data), Unit Converter (utilities), Color
Picker (design), File Hash SHA-256 (files), QR Code Generator (utilities — needs
the `qrcode` CDN library, see below), Image Compressor (images — canvas only),
Password Strength Checker (security), Invoice Generator (business — printable),
Social Image Resizer (images — canvas), Audio Recorder (media — MediaRecorder).

## CDN libraries (add only when a tool needs one)

The starter has **no tools, so it has no CDN libraries** — Word Counter needs none
either. When a tool genuinely
needs one, add its `<script>` tag in `index.html` just above `</head>` and list it
here. Libraries used by the full v0.9.0 build:

| Library | Used by | CDN |
|---|---|---|
| pdf-lib 1.17.1 | PDF merge / split / rotate / watermark | jsdelivr |
| pdf.js 3.11.174 | PDF text extraction / search | cdnjs |
| JSZip 3.10.1 | ZIP creator / batch download | cdnjs |
| qrcode 1.5.3 | QR code generator | jsdelivr |
| JsBarcode 3.11.6 | Barcode generator | jsdelivr |

Rule: a tool that depends on a CDN library **must** show a clear message when the
library fails to load (offline), never a fake result. Pure-browser tools work
offline once the page has loaded.

## File list (starter)

```
index.html  manifest.webmanifest  sw.js  .nojekyll  README.md
assets/css/main.css  assets/icons/icon.svg
assets/js/config.js  assets/js/i18n.js  assets/js/data.js
assets/js/shared.js  assets/js/tools-shared.js  assets/js/app.js
assets/js/tools/{images,pdf,data,developer,text,design,files,utilities,business,social,security,media}.js
data/tools.json
```

26 files. None of the 12 category files contains a real tool yet; all 12 contain
only instructions. The first tool you build (Word Counter) goes in
`assets/js/tools/text.js`.

## Honest limits (carried over from the full build)

- PDF text tools read the PDF's **text layer**; a scanned page may come back
  partial or empty — that is not a bug in your code, say it in the tool.
- JPEG/WebP conversion drops transparency; say so where relevant.
- Browser audio recording format is browser-dependent (usually WebM).
- The `p3t` "works offline" claim covers the app shell and pure-browser tools;
  CDN-library tools need the internet on first load.
