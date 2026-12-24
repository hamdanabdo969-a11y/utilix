# Utilix

**501 free everyday tools that run entirely in your browser.** No sign-up, no uploads — your files never leave your device. Visits are counted anonymously (GoatCounter, no cookies, no personal data).

**Live:** https://utilixkit.vercel.app (primary) · https://hamdanabdo969-a11y.github.io/utilix/ (GitHub Pages mirror)

## What it is

- **501 real, working tools** in **12 categories**: Images, PDF, Data, Developer, Text, Design, Files, Utilities, Business, Social, Security, Media.
- **One single page** (`index.html`): every tool opens inside it. There is no page per tool.
- **Vanilla HTML + CSS + JavaScript only.** No frameworks, no build step, no npm, no backend, no database.
- **Client-side only:** all processing happens in the browser. Nothing is uploaded anywhere.
- **10 languages:** English, العربية (RTL, IBM Plex Sans Arabic), Español, Français, Deutsch, Português, Русский, 中文简体, हिन्दी, 日本語 — with light and dark themes. UI strings and category names are translated in all 10; tool names/descriptions exist in English/Arabic and fall back to English in the other languages.
- **PWA:** installable and works offline after the first load (service worker with a versioned cache).
- Three small libraries are loaded from a CDN for the tools that truly need them — `pdf-lib` (PDF), `JSZip` (ZIP), `qrcodejs` (QR codes). If a library fails to load, the affected tool says so clearly instead of faking a result. Everything else is hand-written vanilla code with a system font stack; the one webfont is IBM Plex Sans Arabic (400/600/700, Google Fonts, `display=swap`) for the Arabic UI, with graceful fallback if it cannot load.

## Run it locally

Open the folder in VS Code / Antigravity, install the **Live Server** extension, right-click `index.html` → **Open with Live Server**. That is all — no install step, no build.

(Any static file server works too, e.g. `python -m http.server 8000`, then open `http://localhost:8000`. Opening `index.html` directly as a `file://` page mostly works, but the service worker/offline mode needs a server.)

## Structure

```
index.html                  the ONE single page
assets/css/main.css         the whole design system (Balanced Glassmorphism + Bento Grid;
                            warm stone neutrals, deep pine-sage #315B50, warm clay)
assets/js/config.js         site name/version (single place to rebrand)
assets/js/i18n.js           UI strings in 10 languages (ar is RTL)
assets/js/data.js           registry: 12 categories + 501-tool catalogue
assets/js/shared.js         TK helpers, icon set, toasts, registerTool
assets/js/tools-shared.js   canvas/crypto shared engines
assets/js/tools-helpers.js  workspace helpers for the implementations
assets/js/tools-1..8.js     the 501 tool implementations, in batches
assets/js/tools-register.js registers every implementation with the shell
assets/js/app.js            shell: hash routing, home/directory/tool pages,
                            Ctrl+K palette, favorites/recents, drag-and-drop
assets/icons/icon.svg       app icon
data/tools.json             machine-readable catalogue (count: 501)
manifest.webmanifest        PWA manifest
sw.js                       service worker (versioned cache: bump on publish)
```

Adding a tool = one registry entry in `data.js` + one `IMPL["slug"]` implementation in a tools file + regenerate `data/tools.json`.

## Honest limits

Every tool is real, and its limits are stated inside the tool itself. Examples: the currency converter uses a rate you type in (no fake live rates); the username generator does not check availability on any platform; PDF compression is lossy; tools that need the microphone/camera ask for your permission and work only on your device. If something cannot be done honestly in the browser, it is not faked.

---

# يوتيليكس (Utilix)

**٥٠١ أداة مجانية يومية تعمل بالكامل في متصفحك.** بدون تسجيل، وبدون رفع ملفات، وبدون تتبّع — ملفاتك لا تغادر جهازك أبداً.

## ما هو

- **٥٠١ أداة حقيقية شغالة** في **١٢ تصنيفاً**: الصور، PDF، البيانات، المطوّر، النص، التصميم، الملفات، أدوات مساعدة، الأعمال، التواصل، الأمان، الوسائط.
- **صفحة واحدة فقط** (`index.html`): كل أداة تفتح داخلها، ولا توجد صفحة لكل أداة.
- **HTML و CSS و JavaScript خام فقط (Vanilla).** بدون أطر عمل، وبدون خطوة بناء، وبدون npm، وبدون خادم أو قاعدة بيانات.
- **المعالجة في المتصفح فقط:** لا يُرفع أي شيء إلى أي مكان.
- **١٠ لغات:** الإنجليزية، العربية (RTL، بخط IBM Plex Sans Arabic)، الإسبانية، الفرنسية، الألمانية، البرتغالية، الروسية، الصينية المبسطة، الهندية، اليابانية — مع مظهر فاتح وليلي. نصوص الواجهة وأسماء التصنيفات مترجمة باللغات العشر؛ أسماء الأدوات ووصفها بالإنجليزية والعربية، وتظهر بالإنجليزية في بقية اللغات.
- **تطبيق ويب تقدمي (PWA):** قابل للتثبيت ويعمل دون اتصال بعد أول تحميل.
- ثلاث مكتبات صغيرة تُحمَّل من CDN للأدوات التي تحتاجها فعلاً — `pdf-lib` و `JSZip` و `qrcodejs` — وإذا فشل تحميل أي مكتبة، تقول الأداة ذلك بوضوح بدل اختلاق نتيجة. الباقي كله كود خام مكتوب يدوياً بخطوط النظام؛ الخط الخارجي الوحيد هو IBM Plex Sans Arabic للواجهة العربية، مع بديل سلس إذا تعذّر تحميله.

## التشغيل محلياً

افتح المجلد في VS Code / Antigravity، ثبّت إضافة **Live Server**، ثم انقر بزر الفأرة الأيمن على `index.html` واختر **Open with Live Server**. هذا كل شيء — لا تثبيت ولا بناء.

(أي خادم ملفات ثابت يعمل أيضاً، مثلاً `python -m http.server 8000` ثم افتح `http://localhost:8000`. فتح الملف مباشرة بصيغة `file://` يعمل غالباً، لكن وضع عدم الاتصال يحتاج خادماً.)

## حدود صادقة

كل أداة حقيقية، وحدودها مكتوبة داخلها. أمثلة: محوّل العملات يستخدم سعراً تكتبه أنت (لا أسعار حيّة وهمية)؛ مولّد أسماء المستخدمين لا يتحقق من التوفر على أي منصة؛ ضغط PDF يفقد بعض الجودة؛ والأدوات التي تحتاج الميكروفون أو الكاميرا تطلب إذنك وتعمل على جهازك فقط. ما لا يمكن فعله بصدق في المتصفح لا يُزيَّف.
