/* Utilix — registry: the single source of truth for categories + tools.
   STARTER: ZERO tools on purpose. This is a clean starting point — you build
   every tool yourself, from scratch. To add your FIRST tool (Word Counter),
   follow README.md ("How to add a new tool"):
   ADDING A TOOL = add one entry here + one render function in assets/js/tools/<category>.js
   The directory, search, routing, sitemap and home page all read this file. */
"use strict";
window.CATEGORIES = [
  { id: "images",    name: { en: "Images",    ar: "الصور" },      desc: { en: "Compress, convert and edit images.", ar: "ضغط وتحويل وتعديل الصور." }, icon: "◐" },
  { id: "pdf",       name: { en: "PDF",       ar: "ملفات PDF" },   desc: { en: "Merge and split PDFs.", ar: "دمج وتقسيم ملفات PDF." }, icon: "▤" },
  { id: "data",      name: { en: "Data",      ar: "البيانات" },    desc: { en: "JSON and CSV studios.", ar: "أدوات JSON و CSV." }, icon: "▦" },
  { id: "developer", name: { en: "Developer", ar: "المطوّر" },     desc: { en: "Encoders and generators.", ar: "مشفّرات ومولّدات." }, icon: "</>" },
  { id: "text",      name: { en: "Text",      ar: "النص" },        desc: { en: "Counters and case tools.", ar: "عدّاد وأدوات حالة الأحرف." }, icon: "Aa" },
  { id: "design",    name: { en: "Design",    ar: "التصميم" },     desc: { en: "Colour, palettes and gradients.", ar: "ألوان ولوحات وتدرجات." }, icon: "◑" },
  { id: "files",     name: { en: "Files",     ar: "الملفات" },     desc: { en: "ZIP, hashing and inspection.", ar: "ملفات ZIP والبصمات." }, icon: "▣" },
  { id: "utilities", name: { en: "Utilities", ar: "أدوات مساعدة" },desc: { en: "QR codes and converters.", ar: "رموز QR ومحوّلات." }, icon: "⚙" },
  { id: "business",  name: { en: "Business",  ar: "الأعمال" },     desc: { en: "Invoices and VAT.", ar: "فواتير وضريبة." }, icon: "₿" },
  { id: "social",    name: { en: "Social",    ar: "التواصل" },     desc: { en: "Social sizes and captions.", ar: "مقاسات التواصل والتعليقات." }, icon: "@" },
  { id: "security",  name: { en: "Security",  ar: "الأمان" },      desc: { en: "Passwords and hashing.", ar: "كلمات المرور والبصمات." }, icon: "⚿" },
  { id: "media",     name: { en: "Media",     ar: "الوسائط" },     desc: { en: "Audio recording and rhythm.", ar: "تسجيل الصوت والإيقاع." }, icon: "♪" }
];
/* ZERO tools — the registry is empty on purpose. Add your first tool here.
   See README.md ("How to add a new tool") for the Word Counter example. */
window.TOOLS = [];
window.toolBySlug = function (slug) { return window.TOOLS.find(function (x) { return x.slug === slug; }) || null; };
window.catById = function (id) { return window.CATEGORIES.find(function (c) { return c.id === id; }) || null; };
window.toolName = function (tool) { return (tool.name && tool.name[window.TK_LANG]) || tool.name.en; };
window.toolDesc = function (tool) { return (tool.desc && tool.desc[window.TK_LANG]) || tool.desc.en; };
window.catName = function (cat) { return (cat.name && cat.name[window.TK_LANG]) || cat.name.en; };
