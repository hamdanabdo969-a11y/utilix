/* Utilix — i18n: English + Arabic (RTL). Original strings, written for this project.
   t(key) returns the string for the current language; lang is stored in localStorage. */
"use strict";
window.I18N_STRINGS = {
  en: {
    heroTitle: "Less busywork. More possibility.",
    heroLede: "Free tools for images, PDFs, code and everything in between. No sign-up. No uploads. Just get it done — on your device.",
    searchPh: "What do you need to do? e.g. compress image, merge PDF, format JSON",
    searchBtn: "Search", allTools: "All tools", discover: "Discover", recent: "Recent", favorites: "Favorites",
    how: "How it works", dark: "Dark mode", light: "Light mode", lang: "Language",
    dropTitle: "Drop a file. Find your flow.",
    dropLede: "We will suggest the right tools for your file. Images, PDFs, data, audio and more.",
    dropHint: "or paste from clipboard",
    featured: "Small tasks. Big time savers.", featuredLede: "A shortcut to the tools you will reach for every day.",
    openTool: "Open tool", browseDir: "Browse directory", dirTitle: "The full directory",
    dirLede: "Every tool in this build, grouped by category. Search filters names, descriptions and keywords in both languages.",
    privacyTitle: "Private by design", privacyLede: "Your files. Your device. Nobody else's business.",
    p1t: "No uploads. Ever.", p1d: "Files are processed right in your browser.",
    p2t: "No accounts. No friction.", p2d: "Open a tool and get straight to work.",
    p3t: "Works offline.", p3d: "Once loaded, most tools work wherever you go.",
    noFav: "No favorites yet — tap the star on any tool to pin it here.",
    noRecent: "No recent tools yet — open a tool and it will appear here.",
    back: "← All tools", favAdd: "Add to favorites", favRemove: "Remove from favorites",
    copy: "Copy", copied: "Copied!", download: "Download", clear: "Clear", run: "Run", generate: "Generate",
    chooseFile: "Choose file", dropFile: "Drop file here", or: "or",
    howTitle: "How it works", how1: "1. Pick a tool from the directory or press Ctrl/⌘+K to search.",
    how2: "2. Drop a file or paste text — nothing leaves your device.",
    how3: "3. Download the result. No account, no waiting, no upload.",
    addToolTitle: "How to add a new tool", addToolBody: "1) Add one entry in assets/js/data.js. 2) Write one render function in assets/js/tools/<category>.js and register it. 3) Reload — routing, search and the directory pick it up automatically.",
    footer: "Utilix — free, client-side tools. Built with vanilla HTML, CSS and JavaScript. No backend, no tracking.",
    resultsFor: "results", noResults: "No tools match that search yet.",
    suggested: "Suggested tools for this file:", fileTypeUnknown: "That file type has no matching tool in this build yet.",
    needFile: "Choose a file first.", needText: "Enter some text first.", invalidJson: "Invalid JSON: ",
    toolsCount: "tools"
  },
  ar: {
    heroTitle: "شغل أقل. إمكانيات أكثر.",
    heroLede: "أدوات مجانية للصور وملفات PDF والبرمجة وكل شيء بينها. بدون تسجيل، بدون رفع ملفات. أنجز شغلك — على جهازك.",
    searchPh: "شو بدك تعمل؟ مثلاً: ضغط صورة، دمج PDF، تنسيق JSON",
    searchBtn: "بحث", allTools: "كل الأدوات", discover: "اكتشف", recent: "الأخيرة", favorites: "المفضلة",
    how: "كيف يعمل", dark: "الوضع الداكن", light: "الوضع الفاتح", lang: "اللغة",
    dropTitle: "أسقط ملفاً. وستجد طريقك.",
    dropLede: "سنقترح عليك الأدوات المناسبة لملفك. صور، PDF، بيانات، صوت وأكثر.",
    dropHint: "أو الصق من الحافظة",
    featured: "مهام صغيرة. توفير كبير للوقت.", featuredLede: "اختصار للأدوات التي ستستخدمها كل يوم.",
    openTool: "افتح الأداة", browseDir: "تصفح الدليل", dirTitle: "الدليل الكامل",
    dirLede: "كل أدوات هذه النسخة، مرتبة حسب التصنيف. البحث يشمل الاسم والوصف والكلمات المفتاحية باللغتين.",
    privacyTitle: "خصوصية بالتصميم", privacyLede: "ملفاتك. جهازك. لا شأن لأحد بها.",
    p1t: "بدون رفع. أبداً.", p1d: "تتم معالجة الملفات في متصفحك مباشرة.",
    p2t: "بدون حسابات. بدون تعقيد.", p2d: "افتح الأداة وابدأ العمل فوراً.",
    p3t: "يعمل دون اتصال.", p3d: "بعد التحميل الأول، تعمل معظم الأدوات أينما كنت.",
    noFav: "لا توجد مفضلة بعد — اضغط على النجمة بأي أداة لتثبيتها هنا.",
    noRecent: "لا توجد أدوات أخيرة بعد — افتح أداة وستظهر هنا.",
    back: "← كل الأدوات", favAdd: "أضف إلى المفضلة", favRemove: "أزل من المفضلة",
    copy: "نسخ", copied: "تم النسخ!", download: "تنزيل", clear: "مسح", run: "تشغيل", generate: "توليد",
    chooseFile: "اختر ملفاً", dropFile: "أسقط الملف هنا", or: "أو",
    howTitle: "كيف يعمل", how1: "1. اختر أداة من الدليل أو اضغط Ctrl/⌘+K للبحث.",
    how2: "2. أسقط ملفاً أو الصق نصاً — لا شيء يغادر جهازك.",
    how3: "3. نزّل النتيجة. بدون حساب، بدون انتظار، بدون رفع.",
    addToolTitle: "كيف تضيف أداة جديدة", addToolBody: "1) أضف سطراً واحداً في assets/js/data.js. 2) اكتب دالة عرض واحدة في assets/js/tools/<التصنيف>.js وسجّلها. 3) أعد التحميل — التوجيه والبحث والدليل يلتقطونها تلقائياً.",
    footer: "Utilix — أدوات مجانية تعمل على جهازك. مبنية بـ HTML و CSS و JavaScript فقط. بدون خادم وبدون تتبع.",
    resultsFor: "نتيجة", noResults: "لا توجد أدوات تطابق هذا البحث بعد.",
    suggested: "الأدوات المقترحة لهذا الملف:", fileTypeUnknown: "لا توجد أداة مطابقة لنوع هذا الملف في هذه النسخة بعد.",
    needFile: "اختر ملفاً أولاً.", needText: "أدخل نصاً أولاً.", invalidJson: "JSON غير صالح: ",
    toolsCount: "أداة"
  }
};
window.TK_LANG = localStorage.getItem("tk_lang") || window.APP_CONFIG.defaultLang || "en";
window.t = function (key) {
  var s = window.I18N_STRINGS[window.TK_LANG] || window.I18N_STRINGS.en;
  return s[key] || window.I18N_STRINGS.en[key] || key;
};
window.setLang = function (lang) {
  if (window.APP_CONFIG.supportedLangs.indexOf(lang) === -1) lang = "en";
  window.TK_LANG = lang; localStorage.setItem("tk_lang", lang);
  document.documentElement.lang = lang;
  document.documentElement.dir = (lang === "ar") ? "rtl" : "ltr";
};
window.setLang(window.TK_LANG);
