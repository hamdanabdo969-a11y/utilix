/* Utilix — registry: the single source of truth for categories + tools.
   501 tools. ADDING A TOOL = add one entry here + one implementation in
   assets/js/tools-*.js (registered via tools-register.js). The directory,
   search, routing, palette and home page all read this file. */
"use strict";
window.CATEGORIES = [
  {
    "id": "images",
    "name": {
      "en": "Images",
      "ar": "الصور"
    },
    "desc": {
      "en": "Compress, convert and edit images.",
      "ar": "ضغط وتحويل وتعديل الصور."
    },
    "icon": "◐"
  },
  {
    "id": "pdf",
    "name": {
      "en": "PDF",
      "ar": "ملفات PDF"
    },
    "desc": {
      "en": "Merge and split PDFs.",
      "ar": "دمج وتقسيم ملفات PDF."
    },
    "icon": "▤"
  },
  {
    "id": "data",
    "name": {
      "en": "Data",
      "ar": "البيانات"
    },
    "desc": {
      "en": "JSON and CSV studios.",
      "ar": "أدوات JSON و CSV."
    },
    "icon": "▦"
  },
  {
    "id": "developer",
    "name": {
      "en": "Developer",
      "ar": "المطوّر"
    },
    "desc": {
      "en": "Encoders and generators.",
      "ar": "مشفّرات ومولّدات."
    },
    "icon": "</>"
  },
  {
    "id": "text",
    "name": {
      "en": "Text",
      "ar": "النص"
    },
    "desc": {
      "en": "Counters and case tools.",
      "ar": "عدّاد وأدوات حالة الأحرف."
    },
    "icon": "Aa"
  },
  {
    "id": "design",
    "name": {
      "en": "Design",
      "ar": "التصميم"
    },
    "desc": {
      "en": "Colour, palettes and gradients.",
      "ar": "ألوان ولوحات وتدرجات."
    },
    "icon": "◑"
  },
  {
    "id": "files",
    "name": {
      "en": "Files",
      "ar": "الملفات"
    },
    "desc": {
      "en": "ZIP, hashing and inspection.",
      "ar": "ملفات ZIP والبصمات."
    },
    "icon": "▣"
  },
  {
    "id": "utilities",
    "name": {
      "en": "Utilities",
      "ar": "أدوات مساعدة"
    },
    "desc": {
      "en": "QR codes and converters.",
      "ar": "رموز QR ومحوّلات."
    },
    "icon": "⚙"
  },
  {
    "id": "business",
    "name": {
      "en": "Business",
      "ar": "الأعمال"
    },
    "desc": {
      "en": "Invoices and VAT.",
      "ar": "فواتير وضريبة."
    },
    "icon": "₿"
  },
  {
    "id": "social",
    "name": {
      "en": "Social",
      "ar": "التواصل"
    },
    "desc": {
      "en": "Social sizes and captions.",
      "ar": "مقاسات التواصل والتعليقات."
    },
    "icon": "@"
  },
  {
    "id": "security",
    "name": {
      "en": "Security",
      "ar": "الأمان"
    },
    "desc": {
      "en": "Passwords and hashing.",
      "ar": "كلمات المرور والبصمات."
    },
    "icon": "⚿"
  },
  {
    "id": "media",
    "name": {
      "en": "Media",
      "ar": "الوسائط"
    },
    "desc": {
      "en": "Audio recording and rhythm.",
      "ar": "تسجيل الصوت والإيقاع."
    },
    "icon": "♪"
  }
];
window.TOOLS = [
 {
  "slug": "image-compress",
  "cat": "images",
  "icon": "image",
  "match": [
   "image/"
  ],
  "name": {
   "en": "Image Compressor",
   "ar": "ضاغط الصور"
  },
  "desc": {
   "en": "Compress images on your device — nothing is uploaded.",
   "ar": "اضغط الصور وقلّل حجمها على جهازك دون رفعها إلى أي خادم."
  },
  "kw": {
   "en": "image compress photo",
   "ar": "صورة ضغط حجم"
  }
 },
 {
  "slug": "pdf-merge",
  "cat": "pdf",
  "icon": "fileText",
  "match": [
   ".pdf",
   "application/pdf"
  ],
  "name": {
   "en": "Merge PDF",
   "ar": "دمج ملفات PDF"
  },
  "desc": {
   "en": "Combine several PDFs into one file, in your order.",
   "ar": "ادمج عدة ملفات PDF في ملف واحد، بالترتيب الذي تختاره."
  },
  "kw": {
   "en": "merge combine pdf",
   "ar": "دمج"
  }
 },
 {
  "slug": "json",
  "cat": "developer",
  "icon": "braces",
  "match": [
   ".json",
   "application/json"
  ],
  "name": {
   "en": "JSON Formatter",
   "ar": "منسّق JSON"
  },
  "desc": {
   "en": "Format, minify and validate JSON with clear errors.",
   "ar": "تنسيق وتصغير والتحقق من صحة JSON مع تحديد الخطأ."
  },
  "kw": {
   "en": "json format validate",
   "ar": "تنسيق"
  }
 },
 {
  "slug": "word-counter",
  "cat": "text",
  "icon": "fileText",
  "match": [
   ".txt",
   "text/plain"
  ],
  "name": {
   "en": "Word Counter",
   "ar": "عدّاد الكلمات"
  },
  "desc": {
   "en": "Count words, characters, sentences and reading time.",
   "ar": "عدّ الكلمات والأحرف والجمل وزمن القراءة، مع إفلات ملف نصي."
  },
  "kw": {
   "en": "words count",
   "ar": "كلمات أحرف عد"
  }
 },
 {
  "slug": "qr",
  "cat": "utilities",
  "icon": "qr",
  "match": [],
  "name": {
   "en": "QR Code Generator",
   "ar": "مولّد رمز QR"
  },
  "desc": {
   "en": "A QR code for any text or link, ready to download.",
   "ar": "رمز QR لأي نص أو رابط، جاهز للتنزيل كصورة."
  },
  "kw": {
   "en": "qr code",
   "ar": "رمز"
  }
 },
 {
  "slug": "password",
  "cat": "security",
  "icon": "key",
  "match": [],
  "name": {
   "en": "Password Generator",
   "ar": "مولّد كلمات المرور"
  },
  "desc": {
   "en": "Strong passwords generated locally, never uploaded.",
   "ar": "كلمات مرور قوية تُولّد محلياً ولا تغادر جهازك."
  },
  "kw": {
   "en": "password generator",
   "ar": "كلمة مرور"
  }
 },
 {
  "slug": "text-speech",
  "cat": "text",
  "icon": "music",
  "match": [],
  "name": {
   "en": "Text to Speech",
   "ar": "نطق النص"
  },
  "desc": {
   "en": "Hear your text spoken in Arabic or English at your speed.",
   "ar": "استمع إلى نصك منطوقاً بالعربية أو الإنجليزية بسرعة تختارها."
  },
  "kw": {
   "en": "speech tts voice",
   "ar": "نطق صوت قراءة"
  }
 },
 {
  "slug": "scientific",
  "cat": "utilities",
  "icon": "calc",
  "match": [],
  "name": {
   "en": "Scientific Calculator",
   "ar": "آلة حاسبة علمية"
  },
  "desc": {
   "en": "Evaluate full expressions with trig, logs and roots.",
   "ar": "احسب تعابير كاملة بالدوال المثلثية واللوغاريتمات والجذور."
  },
  "kw": {
   "en": "calculator scientific",
   "ar": "حاسبة علمية رياضيات"
  }
 },
 {
  "slug": "invoice",
  "cat": "business",
  "icon": "fileText",
  "match": [],
  "name": {
   "en": "Invoice Generator",
   "ar": "مولّد الفواتير"
  },
  "desc": {
   "en": "A tidy invoice with items, tax and discount, downloadable to print.",
   "ar": "فاتورة مرتبة ببنود وضريبة وخصم، تُنزّل كملف جاهز للطباعة."
  },
  "kw": {
   "en": "invoice bill",
   "ar": "فاتورة"
  }
 },
 {
  "slug": "piano",
  "cat": "media",
  "icon": "music",
  "match": [],
  "name": {
   "en": "Browser Piano",
   "ar": "بيانو المتصفح"
  },
  "desc": {
   "en": "Play a two-octave piano with mouse, touch or keyboard.",
   "ar": "اعزف على بيانو بأوكتافين بماوسك أو لمسك أو لوحة مفاتيحك."
  },
  "kw": {
   "en": "piano play keys",
   "ar": "بيانو عزف مفاتيح"
  }
 },
 {
  "slug": "audio-recorder",
  "cat": "media",
  "icon": "music",
  "match": [
   "audio/"
  ],
  "name": {
   "en": "Audio Recorder",
   "ar": "مسجّل الصوت"
  },
  "desc": {
   "en": "Record from your microphone, listen back and download — nothing uploaded.",
   "ar": "سجّل صوتك من الميكروفون واستمع ونزّل التسجيل، دون رفع أي شيء."
  },
  "kw": {
   "en": "audio record microphone",
   "ar": "تسجيل صوت ميكروفون"
  }
 },
 {
  "slug": "image-resize",
  "cat": "images",
  "icon": "ruler",
  "match": [
   "image/"
  ],
  "name": {
   "en": "Image Resizer",
   "ar": "تغيير أبعاد الصور"
  },
  "desc": {
   "en": "Resize an image to exact pixels, keeping its ratio.",
   "ar": "غيّر عرض الصورة وارتفاعها بالبكسل مع الحفاظ على النسبة."
  },
  "kw": {
   "en": "resize dimensions",
   "ar": "أبعاد تغيير حجم"
  }
 },
 {
  "slug": "image-convert",
  "cat": "images",
  "icon": "convert",
  "match": [
   "image/"
  ],
  "name": {
   "en": "Image Format Converter",
   "ar": "تحويل صيغة الصور"
  },
  "desc": {
   "en": "Convert between PNG, JPEG and WEBP in your browser.",
   "ar": "حوّل بين PNG وJPEG وWEBP مباشرة في المتصفح."
  },
  "kw": {
   "en": "png jpeg webp convert",
   "ar": "صيغة تحويل"
  }
 },
 {
  "slug": "image-filters",
  "cat": "images",
  "icon": "palette",
  "match": [
   "image/"
  ],
  "name": {
   "en": "Image Filters",
   "ar": "فلاتر الصور"
  },
  "desc": {
   "en": "Grayscale, sepia, brightness and contrast — then download.",
   "ar": "أبيض وأسود وسيبيا وسطوع وتباين، ثم نزّل النتيجة."
  },
  "kw": {
   "en": "filter grayscale sepia",
   "ar": "فلتر أبيض أسود"
  }
 },
 {
  "slug": "image-base64",
  "cat": "images",
  "icon": "binary",
  "match": [
   "image/"
  ],
  "name": {
   "en": "Image to Base64",
   "ar": "صورة إلى Base64"
  },
  "desc": {
   "en": "Turn any image into a Base64 string for your code.",
   "ar": "حوّل أي صورة إلى نص Base64 جاهز للصق في الكود."
  },
  "kw": {
   "en": "base64 data uri",
   "ar": "صورة ترميز"
  }
 },
 {
  "slug": "pdf-split",
  "cat": "pdf",
  "icon": "list",
  "match": [
   ".pdf",
   "application/pdf"
  ],
  "name": {
   "en": "Split PDF",
   "ar": "تقسيم PDF"
  },
  "desc": {
   "en": "Extract chosen pages from a PDF into a new file.",
   "ar": "استخرج صفحات محددة من ملف PDF إلى ملف جديد."
  },
  "kw": {
   "en": "split extract pages pdf",
   "ar": "تقسيم صفحات"
  }
 },
 {
  "slug": "images-to-pdf",
  "cat": "pdf",
  "icon": "image",
  "match": [
   ".pdf",
   "application/pdf"
  ],
  "name": {
   "en": "Images to PDF",
   "ar": "صور إلى PDF"
  },
  "desc": {
   "en": "Gather your images into one PDF, one per page.",
   "ar": "اجمع صورك في ملف PDF واحد، صورة في كل صفحة."
  },
  "kw": {
   "en": "images pdf convert",
   "ar": "صور تحويل"
  }
 },
 {
  "slug": "csv-json",
  "cat": "data",
  "icon": "database",
  "match": [
   ".csv",
   "text/csv"
  ],
  "name": {
   "en": "CSV ⇄ JSON",
   "ar": "CSV إلى JSON والعكس"
  },
  "desc": {
   "en": "Convert tables between CSV and JSON, both ways.",
   "ar": "حوّل الجداول بين CSV وJSON باتجاهين، مع دعم العربية."
  },
  "kw": {
   "en": "csv json table",
   "ar": "جدول بيانات"
  }
 },
 {
  "slug": "markdown",
  "cat": "data",
  "icon": "text",
  "match": [
   ".md",
   "text/markdown"
  ],
  "name": {
   "en": "Markdown Preview",
   "ar": "معاينة Markdown"
  },
  "desc": {
   "en": "Write Markdown and see it rendered live.",
   "ar": "اكتب Markdown وشاهد النتيجة منسّقة لحظياً."
  },
  "kw": {
   "en": "markdown preview md",
   "ar": "معاينة"
  }
 },
 {
  "slug": "table-gen",
  "cat": "data",
  "icon": "list",
  "match": [],
  "name": {
   "en": "Table Generator",
   "ar": "مولّد الجداول"
  },
  "desc": {
   "en": "Turn comma-separated data into a Markdown or HTML table.",
   "ar": "حوّل بيانات مفصولة بفواصل إلى جدول Markdown أو HTML."
  },
  "kw": {
   "en": "table markdown html",
   "ar": "جدول"
  }
 },
 {
  "slug": "base64",
  "cat": "developer",
  "icon": "binary",
  "match": [],
  "name": {
   "en": "Base64 Encoder",
   "ar": "ترميز Base64"
  },
  "desc": {
   "en": "Encode and decode Base64 with full Unicode support.",
   "ar": "ترميز وفك ترميز Base64 مع دعم كامل للنصوص العربية."
  },
  "kw": {
   "en": "base64 encode decode",
   "ar": "ترميز"
  }
 },
 {
  "slug": "url-encode",
  "cat": "developer",
  "icon": "globe",
  "match": [],
  "name": {
   "en": "URL Encoder",
   "ar": "ترميز الروابط URL"
  },
  "desc": {
   "en": "Encode and decode URLs and query strings.",
   "ar": "ترميز وفك ترميز عناوين URL والاستعلامات."
  },
  "kw": {
   "en": "url encode decode",
   "ar": "رابط ترميز"
  }
 },
 {
  "slug": "jwt",
  "cat": "developer",
  "icon": "key",
  "match": [],
  "name": {
   "en": "JWT Decoder",
   "ar": "فك تشفير JWT"
  },
  "desc": {
   "en": "Read a JWT payload and expiry — never sent anywhere.",
   "ar": "اقرأ محتوى رمز JWT وتاريخ انتهائه دون إرساله لأي خادم."
  },
  "kw": {
   "en": "jwt token decode",
   "ar": "رمز"
  }
 },
 {
  "slug": "hash",
  "cat": "developer",
  "icon": "hash",
  "match": [],
  "name": {
   "en": "Hash Generator",
   "ar": "مولّد البصمات Hash"
  },
  "desc": {
   "en": "SHA-1, SHA-256 and SHA-512 hashes of any text.",
   "ar": "بصمات SHA-1 وSHA-256 وSHA-512 لأي نص."
  },
  "kw": {
   "en": "hash sha256",
   "ar": "بصمة تشفير"
  }
 },
 {
  "slug": "uuid",
  "cat": "developer",
  "icon": "dice",
  "match": [],
  "name": {
   "en": "UUID Generator",
   "ar": "مولّد UUID"
  },
  "desc": {
   "en": "Random UUID v4 identifiers, one or a whole batch.",
   "ar": "معرّفات UUID v4 عشوائية، واحداً أو دفعة كاملة."
  },
  "kw": {
   "en": "uuid guid",
   "ar": "معرف"
  }
 },
 {
  "slug": "regex",
  "cat": "developer",
  "icon": "search",
  "match": [],
  "name": {
   "en": "Regex Tester",
   "ar": "مختبِر التعابير النمطية"
  },
  "desc": {
   "en": "Test a regular expression and see matches live.",
   "ar": "جرّب تعبيراً نمطياً على نص وشاهد المطابقات فوراً."
  },
  "kw": {
   "en": "regex pattern",
   "ar": "تعبير نمطي"
  }
 },
 {
  "slug": "timestamp",
  "cat": "developer",
  "icon": "clock",
  "match": [],
  "name": {
   "en": "Timestamp Converter",
   "ar": "محوّل الطابع الزمني"
  },
  "desc": {
   "en": "Convert between Unix timestamps and readable dates.",
   "ar": "حوّل بين Unix timestamp والتاريخ المقروء."
  },
  "kw": {
   "en": "timestamp unix epoch",
   "ar": "وقت تاريخ"
  }
 },
 {
  "slug": "base-convert",
  "cat": "developer",
  "icon": "binary",
  "match": [],
  "name": {
   "en": "Number Base Converter",
   "ar": "محوّل أنظمة الأعداد"
  },
  "desc": {
   "en": "Convert between binary, decimal, hex and octal.",
   "ar": "حوّل بين الثنائي والعشري والست عشري والثماني."
  },
  "kw": {
   "en": "binary hex decimal",
   "ar": "ثنائي ست عشري"
  }
 },
 {
  "slug": "html-entities",
  "cat": "developer",
  "icon": "code",
  "match": [],
  "name": {
   "en": "HTML Entities",
   "ar": "ترميز HTML"
  },
  "desc": {
   "en": "Encode special characters as HTML entities and back.",
   "ar": "حوّل الرموز الخاصة إلى كيانات HTML والعكس."
  },
  "kw": {
   "en": "html entities escape",
   "ar": "رموز"
  }
 },
 {
  "slug": "case-converter",
  "cat": "text",
  "icon": "caseIcon",
  "match": [],
  "name": {
   "en": "Case Converter",
   "ar": "محوّل حالة الأحرف"
  },
  "desc": {
   "en": "Switch text to UPPER, lower, Title or Sentence case.",
   "ar": "حوّل النص إلى أحرف كبيرة أو صغيرة أو حالة عنوان."
  },
  "kw": {
   "en": "upper lower title",
   "ar": "أحرف كبيرة صغيرة"
  }
 },
 {
  "slug": "text-cleaner",
  "cat": "text",
  "icon": "list",
  "match": [],
  "name": {
   "en": "Text Cleaner",
   "ar": "منظّف النصوص"
  },
  "desc": {
   "en": "Remove duplicate and empty lines and extra spaces.",
   "ar": "احذف الأسطر المكررة والفارغة والمسافات الزائدة."
  },
  "kw": {
   "en": "duplicate lines clean",
   "ar": "مكرر أسطر تنظيف"
  }
 },
 {
  "slug": "lorem",
  "cat": "text",
  "icon": "lorem",
  "match": [],
  "name": {
   "en": "Lorem Ipsum Generator",
   "ar": "مولّد النص التجريبي"
  },
  "desc": {
   "en": "Placeholder paragraphs for designs and prototypes.",
   "ar": "فقرات نص تجريبي جاهزة للتصاميم والنماذج الأولية."
  },
  "kw": {
   "en": "lorem placeholder",
   "ar": "تجريبي"
  }
 },
 {
  "slug": "find-replace",
  "cat": "text",
  "icon": "search",
  "match": [],
  "name": {
   "en": "Find & Replace",
   "ar": "بحث واستبدال"
  },
  "desc": {
   "en": "Replace every occurrence of a word in long text.",
   "ar": "استبدل كل تكرارات كلمة أو عبارة في نص طويل."
  },
  "kw": {
   "en": "find replace",
   "ar": "بحث استبدال"
  }
 },
 {
  "slug": "text-reverse",
  "cat": "text",
  "icon": "swap",
  "match": [],
  "name": {
   "en": "Text Reverser",
   "ar": "عكس النص"
  },
  "desc": {
   "en": "Reverse characters, words or lines.",
   "ar": "اعكس ترتيب الأحرف أو الكلمات أو الأسطر."
  },
  "kw": {
   "en": "reverse",
   "ar": "عكس قلب"
  }
 },
 {
  "slug": "slug",
  "cat": "text",
  "icon": "globe",
  "match": [],
  "name": {
   "en": "Slug Generator",
   "ar": "مولّد الروابط Slug"
  },
  "desc": {
   "en": "Turn titles into clean, SEO-friendly URL slugs.",
   "ar": "حوّل العناوين إلى روابط نظيفة صديقة لمحركات البحث."
  },
  "kw": {
   "en": "slug url seo",
   "ar": "رابط عنوان"
  }
 },
 {
  "slug": "extract",
  "cat": "text",
  "icon": "list",
  "match": [],
  "name": {
   "en": "Extract Emails & URLs",
   "ar": "استخراج الإيميلات والروابط"
  },
  "desc": {
   "en": "Pull every email, URL and number out of any text.",
   "ar": "اسحب كل الإيميلات والروابط والأرقام من أي نص."
  },
  "kw": {
   "en": "extract email url",
   "ar": "استخراج ايميل روابط"
  }
 },
 {
  "slug": "line-tools",
  "cat": "text",
  "icon": "list",
  "match": [],
  "name": {
   "en": "Line Tools",
   "ar": "أدوات الأسطر"
  },
  "desc": {
   "en": "Number lines, or add a prefix and suffix to each.",
   "ar": "رقّم الأسطر أو أضف بادئة ولاحقة لكل سطر."
  },
  "kw": {
   "en": "lines prefix number",
   "ar": "أسطر ترقيم"
  }
 },
 {
  "slug": "diff",
  "cat": "text",
  "icon": "swap",
  "match": [],
  "name": {
   "en": "Diff Checker",
   "ar": "مقارنة النصوص"
  },
  "desc": {
   "en": "Compare two texts line by line, additions and removals.",
   "ar": "قارن نصين سطراً بسطر وشاهد الإضافات والحذف."
  },
  "kw": {
   "en": "diff compare",
   "ar": "مقارنة اختلاف"
  }
 },
 {
  "slug": "color",
  "cat": "design",
  "icon": "droplet",
  "match": [],
  "name": {
   "en": "Color Converter",
   "ar": "محوّل الألوان"
  },
  "desc": {
   "en": "Convert between HEX, RGB and HSL, explore shades.",
   "ar": "حوّل بين HEX وRGB وHSL واستكشف درجات اللون."
  },
  "kw": {
   "en": "color hex rgb hsl",
   "ar": "لون ألوان"
  }
 },
 {
  "slug": "gradient",
  "cat": "design",
  "icon": "palette",
  "match": [],
  "name": {
   "en": "Gradient Generator",
   "ar": "مولّد التدرجات"
  },
  "desc": {
   "en": "A gradient at your angle, with copy-ready CSS.",
   "ar": "تدرج لوني بزاوية تختارها، مع كود CSS جاهز للنسخ."
  },
  "kw": {
   "en": "gradient css",
   "ar": "تدرج"
  }
 },
 {
  "slug": "palette-gen",
  "cat": "design",
  "icon": "palette",
  "match": [],
  "name": {
   "en": "Palette Generator",
   "ar": "مولّد لوحات الألوان"
  },
  "desc": {
   "en": "Harmonious colour palettes — tap any colour to copy.",
   "ar": "لوحات ألوان متناسقة بضغطة واحدة، اضغط أي لون لنسخه."
  },
  "kw": {
   "en": "palette colors",
   "ar": "لوحة ألوان"
  }
 },
 {
  "slug": "box-shadow",
  "cat": "design",
  "icon": "palette",
  "match": [],
  "name": {
   "en": "Box Shadow Generator",
   "ar": "مولّد ظلال CSS"
  },
  "desc": {
   "en": "Box shadows with live preview and ready CSS.",
   "ar": "ظل صندوقي بمعاينة حية وكود CSS جاهز."
  },
  "kw": {
   "en": "shadow css",
   "ar": "ظل"
  }
 },
 {
  "slug": "border-radius",
  "cat": "design",
  "icon": "palette",
  "match": [],
  "name": {
   "en": "Border Radius Generator",
   "ar": "مولّد استدارة الزوايا"
  },
  "desc": {
   "en": "Control each corner radius and see it live.",
   "ar": "تحكّم باستدارة كل زاوية وشاهد النتيجة فوراً."
  },
  "kw": {
   "en": "border radius corners",
   "ar": "زوايا استدارة"
  }
 },
 {
  "slug": "px-rem",
  "cat": "design",
  "icon": "ruler",
  "match": [],
  "name": {
   "en": "PX ⇄ REM Converter",
   "ar": "محوّل px وrem"
  },
  "desc": {
   "en": "Convert px, rem and em at your base font size.",
   "ar": "حوّل بين البكسل وrem وem على أساس حجم خط تختاره."
  },
  "kw": {
   "en": "px rem em css",
   "ar": "بكسل"
  }
 },
 {
  "slug": "file-hash",
  "cat": "files",
  "icon": "hash",
  "match": [
   ".txt",
   "text/plain"
  ],
  "name": {
   "en": "File Hash & Info",
   "ar": "بصمة ومعلومات ملف"
  },
  "desc": {
   "en": "SHA-256 hash, size and type of any file — fully local.",
   "ar": "بصمة SHA-256 وحجم ونوع أي ملف، محلياً بالكامل."
  },
  "kw": {
   "en": "file hash sha256",
   "ar": "ملف بصمة"
  }
 },
 {
  "slug": "zip-create",
  "cat": "files",
  "icon": "folder",
  "match": [
   ".zip"
  ],
  "name": {
   "en": "Create ZIP",
   "ar": "إنشاء ملف ZIP"
  },
  "desc": {
   "en": "Bundle several files into one ZIP archive.",
   "ar": "اجمع عدة ملفات في أرشيف ZIP واحد ونزّله."
  },
  "kw": {
   "en": "zip compress archive",
   "ar": "ضغط ملفات"
  }
 },
 {
  "slug": "zip-view",
  "cat": "files",
  "icon": "folder",
  "match": [
   ".zip"
  ],
  "name": {
   "en": "Open ZIP",
   "ar": "فتح ملف ZIP"
  },
  "desc": {
   "en": "List a ZIP archive and download any file inside.",
   "ar": "اعرض محتويات أرشيف ZIP ونزّل أي ملف منه."
  },
  "kw": {
   "en": "zip extract unzip",
   "ar": "فك ضغط"
  }
 },
 {
  "slug": "units",
  "cat": "utilities",
  "icon": "ruler",
  "match": [],
  "name": {
   "en": "Unit Converter",
   "ar": "محوّل الوحدات"
  },
  "desc": {
   "en": "Convert length, weight and temperature between units.",
   "ar": "حوّل الطول والوزن والحرارة بين الوحدات."
  },
  "kw": {
   "en": "unit convert",
   "ar": "وحدات طول وزن حرارة"
  }
 },
 {
  "slug": "stopwatch",
  "cat": "utilities",
  "icon": "timer",
  "match": [],
  "name": {
   "en": "Stopwatch",
   "ar": "ساعة إيقاف"
  },
  "desc": {
   "en": "A precise stopwatch with lap times.",
   "ar": "ساعة إيقاف دقيقة مع تسجيل اللفات."
  },
  "kw": {
   "en": "stopwatch lap",
   "ar": "ساعة إيقاف"
  }
 },
 {
  "slug": "timer",
  "cat": "utilities",
  "icon": "clock",
  "match": [],
  "name": {
   "en": "Countdown Timer",
   "ar": "مؤقّت العد التنازلي"
  },
  "desc": {
   "en": "Countdown in minutes and seconds with a beep.",
   "ar": "عدّ تنازلي بالدقائق والثواني مع تنبيه صوتي."
  },
  "kw": {
   "en": "timer countdown",
   "ar": "مؤقت عد تنازلي"
  }
 },
 {
  "slug": "age",
  "cat": "utilities",
  "icon": "calendar",
  "match": [],
  "name": {
   "en": "Age Calculator",
   "ar": "حاسبة العمر"
  },
  "desc": {
   "en": "Your age in years, months and days, plus next birthday.",
   "ar": "عمرك بالسنوات والأشهر والأيام، وموعد عيد ميلادك القادم."
  },
  "kw": {
   "en": "age birthday",
   "ar": "عمر ميلاد"
  }
 },
 {
  "slug": "bmi",
  "cat": "utilities",
  "icon": "calc",
  "match": [],
  "name": {
   "en": "BMI Calculator",
   "ar": "حاسبة مؤشر كتلة الجسم"
  },
  "desc": {
   "en": "Body mass index from height and weight, explained.",
   "ar": "مؤشر كتلة الجسم من طولك ووزنك مع تفسير النتيجة."
  },
  "kw": {
   "en": "bmi weight height",
   "ar": "كتلة جسم وزن"
  }
 },
 {
  "slug": "random-picker",
  "cat": "utilities",
  "icon": "dice",
  "match": [],
  "name": {
   "en": "Random Picker",
   "ar": "الاختيار العشوائي"
  },
  "desc": {
   "en": "Add your options and let chance pick one.",
   "ar": "ضع قائمة خيارات ودع الحظ يختار واحداً منها."
  },
  "kw": {
   "en": "random pick choice",
   "ar": "عشوائي اختيار قرعة"
  }
 },
 {
  "slug": "dice-coin",
  "cat": "utilities",
  "icon": "dice",
  "match": [],
  "name": {
   "en": "Dice & Coin",
   "ar": "نرد وعملة"
  },
  "desc": {
   "en": "Roll dice or flip a coin, with a results log.",
   "ar": "ارمِ النرد أو اقلب عملة، مع سجل للنتائج."
  },
  "kw": {
   "en": "dice coin",
   "ar": "نرد عملة"
  }
 },
 {
  "slug": "world-clock",
  "cat": "utilities",
  "icon": "globe",
  "match": [],
  "name": {
   "en": "World Clock",
   "ar": "الساعة العالمية"
  },
  "desc": {
   "en": "The time right now in major world cities.",
   "ar": "الوقت الآن في مدن العالم الرئيسية."
  },
  "kw": {
   "en": "world clock time",
   "ar": "ساعة عالمية وقت"
  }
 },
 {
  "slug": "date-diff",
  "cat": "utilities",
  "icon": "calendar",
  "match": [],
  "name": {
   "en": "Date Difference",
   "ar": "الفرق بين تاريخين"
  },
  "desc": {
   "en": "Days, months and years between any two dates.",
   "ar": "كم يوماً وشهراً وسنة بين أي تاريخين."
  },
  "kw": {
   "en": "date difference days",
   "ar": "تاريخ فرق أيام"
  }
 },
 {
  "slug": "percentage",
  "cat": "business",
  "icon": "percent",
  "match": [],
  "name": {
   "en": "Percentage Calculator",
   "ar": "حاسبة النسبة المئوية"
  },
  "desc": {
   "en": "Percentages, increases, decreases and shares.",
   "ar": "احسب النسب والزيادة والنقصان ونسبة قيمة من أخرى."
  },
  "kw": {
   "en": "percent percentage",
   "ar": "نسبة مئوية"
  }
 },
 {
  "slug": "discount",
  "cat": "business",
  "icon": "percent",
  "match": [],
  "name": {
   "en": "Discount Calculator",
   "ar": "حاسبة الخصم"
  },
  "desc": {
   "en": "Price after discount and exactly what you saved.",
   "ar": "السعر بعد الخصم ومقدار ما وفّرته بالضبط."
  },
  "kw": {
   "en": "discount sale",
   "ar": "خصم تخفيض سعر"
  }
 },
 {
  "slug": "vat",
  "cat": "business",
  "icon": "calc",
  "match": [],
  "name": {
   "en": "VAT Calculator",
   "ar": "حاسبة الضريبة VAT"
  },
  "desc": {
   "en": "Add VAT to a price or extract it from one.",
   "ar": "أضف الضريبة إلى سعر أو استخرجها منه."
  },
  "kw": {
   "en": "vat tax",
   "ar": "ضريبة"
  }
 },
 {
  "slug": "loan",
  "cat": "business",
  "icon": "briefcase",
  "match": [],
  "name": {
   "en": "Loan Calculator",
   "ar": "حاسبة القروض"
  },
  "desc": {
   "en": "Monthly payment and total interest for any loan.",
   "ar": "القسط الشهري وإجمالي الفائدة لأي قرض."
  },
  "kw": {
   "en": "loan mortgage",
   "ar": "قرض قسط فائدة"
  }
 },
 {
  "slug": "tip",
  "cat": "business",
  "icon": "calc",
  "match": [],
  "name": {
   "en": "Tip Calculator",
   "ar": "حاسبة البقشيش"
  },
  "desc": {
   "en": "Tip amount and bill split per person.",
   "ar": "البقشيش وتقسيم الفاتورة على عدد الأشخاص."
  },
  "kw": {
   "en": "tip bill split",
   "ar": "بقشيش فاتورة تقسيم"
  }
 },
 {
  "slug": "profit",
  "cat": "business",
  "icon": "briefcase",
  "match": [],
  "name": {
   "en": "Profit Margin",
   "ar": "هامش الربح"
  },
  "desc": {
   "en": "Profit, margin and markup on cost.",
   "ar": "الربح وهامشه ونسبة الزيادة على التكلفة."
  },
  "kw": {
   "en": "profit margin",
   "ar": "ربح هامش"
  }
 },
 {
  "slug": "salary",
  "cat": "business",
  "icon": "briefcase",
  "match": [],
  "name": {
   "en": "Salary Converter",
   "ar": "محوّل الراتب"
  },
  "desc": {
   "en": "Convert pay between hour, day, month and year.",
   "ar": "حوّل الراتب بين الساعة واليوم والشهر والسنة."
  },
  "kw": {
   "en": "salary hourly",
   "ar": "راتب شهري سنوي"
  }
 },
 {
  "slug": "hashtags",
  "cat": "social",
  "icon": "hash",
  "match": [],
  "name": {
   "en": "Hashtag Generator",
   "ar": "مولّد الهاشتاغات"
  },
  "desc": {
   "en": "Turn your words into ready-to-post hashtags.",
   "ar": "حوّل كلماتك إلى هاشتاغات جاهزة للنسخ والنشر."
  },
  "kw": {
   "en": "hashtag tags",
   "ar": "هاشتاغ وسوم"
  }
 },
 {
  "slug": "post-counter",
  "cat": "social",
  "icon": "text",
  "match": [],
  "name": {
   "en": "Post Character Counter",
   "ar": "عدّاد منشورات التواصل"
  },
  "desc": {
   "en": "Your post length against X, Instagram and Facebook limits.",
   "ar": "أحرف منشورك مقابل حدود X وإنستغرام وفيسبوك."
  },
  "kw": {
   "en": "twitter x instagram characters",
   "ar": "منشور أحرف"
  }
 },
 {
  "slug": "fancy-text",
  "cat": "social",
  "icon": "caseIcon",
  "match": [],
  "name": {
   "en": "Fancy Text Generator",
   "ar": "النص المزخرف"
  },
  "desc": {
   "en": "Turn English text into fancy Unicode styles to copy.",
   "ar": "حوّل نصك الإنجليزي إلى خطوط يونيكود مزخرفة للنسخ."
  },
  "kw": {
   "en": "fancy unicode fonts",
   "ar": "مزخرف خطوط"
  }
 },
 {
  "slug": "emoji",
  "cat": "social",
  "icon": "share",
  "match": [],
  "name": {
   "en": "Emoji Picker",
   "ar": "منتقي الإيموجي"
  },
  "desc": {
   "en": "Categorised emoji — tap any one to copy it.",
   "ar": "إيموجي مصنّفة، اضغط أي واحد لنسخه فوراً."
  },
  "kw": {
   "en": "emoji copy",
   "ar": "ايموجي رموز"
  }
 },
 {
  "slug": "pass-strength",
  "cat": "security",
  "icon": "shield",
  "match": [],
  "name": {
   "en": "Password Strength",
   "ar": "قوة كلمة المرور"
  },
  "desc": {
   "en": "Rate your password strength and crack time, locally.",
   "ar": "قيّم قوة كلمة مرورك ووقت كسرها التقديري، محلياً."
  },
  "kw": {
   "en": "password strength",
   "ar": "قوة كلمة مرور"
  }
 },
 {
  "slug": "passphrase",
  "cat": "security",
  "icon": "key",
  "match": [],
  "name": {
   "en": "Passphrase Generator",
   "ar": "مولّد عبارات المرور"
  },
  "desc": {
   "en": "Memorable passphrases from random words.",
   "ar": "عبارات مرور من كلمات عشوائية سهلة الحفظ وقوية."
  },
  "kw": {
   "en": "passphrase words",
   "ar": "عبارة مرور"
  }
 },
 {
  "slug": "pin",
  "cat": "security",
  "icon": "dice",
  "match": [],
  "name": {
   "en": "PIN Generator",
   "ar": "مولّد رمز PIN"
  },
  "desc": {
   "en": "Random numeric PINs at your chosen length.",
   "ar": "رموز PIN رقمية عشوائية بطول تختاره."
  },
  "kw": {
   "en": "pin code",
   "ar": "رمز رقمي"
  }
 },
 {
  "slug": "metronome",
  "cat": "media",
  "icon": "music",
  "match": [
   "audio/"
  ],
  "name": {
   "en": "Metronome",
   "ar": "ميترونوم"
  },
  "desc": {
   "en": "A precise beat in BPM with an audible click.",
   "ar": "إيقاع دقيق بالنبضات في الدقيقة مع نقرة مسموعة."
  },
  "kw": {
   "en": "metronome bpm tempo",
   "ar": "ميترونوم إيقاع"
  }
 },
 {
  "slug": "tone",
  "cat": "media",
  "icon": "music",
  "match": [
   "audio/"
  ],
  "name": {
   "en": "Tone Generator",
   "ar": "مولّد النغمات"
  },
  "desc": {
   "en": "An audio tone at any frequency, 20–20000 Hz.",
   "ar": "نغمة صوتية بأي تردد تختاره، من 20 إلى 20000 هرتز."
  },
  "kw": {
   "en": "tone frequency hz",
   "ar": "نغمة تردد صوت"
  }
 },
 {
  "slug": "video-frame",
  "cat": "media",
  "icon": "image",
  "match": [
   "video/"
  ],
  "name": {
   "en": "Video Frame Grabber",
   "ar": "لقطة من فيديو"
  },
  "desc": {
   "en": "Grab a still image from any moment of a video file.",
   "ar": "استخرج صورة من أي لحظة في ملف فيديو على جهازك."
  },
  "kw": {
   "en": "video frame thumbnail",
   "ar": "فيديو لقطة صورة"
  }
 },
 {
  "slug": "image-rotate",
  "cat": "images",
  "icon": "refresh",
  "match": [
   "image/"
  ],
  "name": {
   "en": "Rotate & Flip Image",
   "ar": "تدوير وقلب الصور"
  },
  "desc": {
   "en": "Rotate an image 90° or 180°, or flip it horizontally and vertically.",
   "ar": "دوّر الصورة 90 أو 180 درجة أو اقلبها أفقياً وعمودياً."
  },
  "kw": {
   "en": "rotate flip image",
   "ar": "تدوير قلب صورة"
  }
 },
 {
  "slug": "image-crop",
  "cat": "images",
  "icon": "image",
  "match": [
   "image/"
  ],
  "name": {
   "en": "Image Cropper",
   "ar": "قصّ الصور"
  },
  "desc": {
   "en": "Centre-crop to ready ratios: square, story, wide and more.",
   "ar": "قصّ من المنتصف بنسب جاهزة: مربع، ستوري، عريض وغيرها."
  },
  "kw": {
   "en": "crop ratio",
   "ar": "قص صورة نسبة"
  }
 },
 {
  "slug": "image-watermark",
  "cat": "images",
  "icon": "text",
  "match": [
   "image/"
  ],
  "name": {
   "en": "Image Watermark",
   "ar": "علامة مائية على صورة"
  },
  "desc": {
   "en": "Add your name or text as a watermark on any image.",
   "ar": "أضف اسمك أو نصك كعلامة مائية على أي صورة."
  },
  "kw": {
   "en": "watermark",
   "ar": "علامة مائية صورة"
  }
 },
 {
  "slug": "image-palette",
  "cat": "images",
  "icon": "palette",
  "match": [
   "image/"
  ],
  "name": {
   "en": "Image Colour Palette",
   "ar": "ألوان صورة"
  },
  "desc": {
   "en": "Extract the dominant colours from an image as copyable HEX codes.",
   "ar": "استخرج الألوان الغالبة من صورة مع أكواد HEX للنسخ."
  },
  "kw": {
   "en": "palette colors extract",
   "ar": "ألوان صورة استخراج"
  }
 },
 {
  "slug": "image-favicon",
  "cat": "images",
  "icon": "image",
  "match": [
   "image/"
  ],
  "name": {
   "en": "Favicon Generator",
   "ar": "مولّد أيقونة الموقع"
  },
  "desc": {
   "en": "Turn an image into website icons in several sizes, zipped.",
   "ar": "حوّل صورة إلى أيقونات موقع بأحجام متعددة داخل ملف ZIP."
  },
  "kw": {
   "en": "favicon icon",
   "ar": "أيقونة موقع"
  }
 },
 {
  "slug": "svg-png",
  "cat": "images",
  "icon": "convert",
  "match": [
   ".svg",
   "image/svg+xml"
  ],
  "name": {
   "en": "SVG to PNG",
   "ar": "SVG إلى PNG"
  },
  "desc": {
   "en": "Convert an SVG file to a PNG at your chosen width.",
   "ar": "حوّل ملف SVG إلى صورة PNG بالعرض الذي تختاره."
  },
  "kw": {
   "en": "svg png convert",
   "ar": "تحويل"
  }
 },
 {
  "slug": "pdf-rotate",
  "cat": "pdf",
  "icon": "refresh",
  "match": [
   ".pdf",
   "application/pdf"
  ],
  "name": {
   "en": "Rotate PDF Pages",
   "ar": "تدوير صفحات PDF"
  },
  "desc": {
   "en": "Rotate all or selected PDF pages by your chosen angle.",
   "ar": "دوّر كل صفحات PDF أو صفحات محددة بزاوية تختارها."
  },
  "kw": {
   "en": "pdf rotate",
   "ar": "تدوير صفحات"
  }
 },
 {
  "slug": "pdf-delete",
  "cat": "pdf",
  "icon": "trash",
  "match": [
   ".pdf",
   "application/pdf"
  ],
  "name": {
   "en": "Delete PDF Pages",
   "ar": "حذف صفحات PDF"
  },
  "desc": {
   "en": "Remove chosen pages from a PDF and download the new file.",
   "ar": "احذف صفحات محددة من ملف PDF ونزّل النسخة الجديدة."
  },
  "kw": {
   "en": "pdf delete remove pages",
   "ar": "حذف صفحات"
  }
 },
 {
  "slug": "pdf-info",
  "cat": "pdf",
  "icon": "fileText",
  "match": [
   ".pdf",
   "application/pdf"
  ],
  "name": {
   "en": "PDF Info & Metadata",
   "ar": "معلومات PDF وتعديلها"
  },
  "desc": {
   "en": "View a PDF title, author and page count — and edit title and author.",
   "ar": "اعرض عنوان PDF ومؤلفه وعدد صفحاته، وعدّل العنوان والمؤلف."
  },
  "kw": {
   "en": "pdf metadata title author",
   "ar": "معلومات عنوان مؤلف"
  }
 },
 {
  "slug": "pdf-numbers",
  "cat": "pdf",
  "icon": "list",
  "match": [
   ".pdf",
   "application/pdf"
  ],
  "name": {
   "en": "Add PDF Page Numbers",
   "ar": "ترقيم صفحات PDF"
  },
  "desc": {
   "en": "Add page numbers at the foot of every page, from your start number.",
   "ar": "أضف أرقام صفحات أسفل كل صفحة برقم بداية تختاره."
  },
  "kw": {
   "en": "pdf page numbers",
   "ar": "ترقيم صفحات"
  }
 },
 {
  "slug": "xml-format",
  "cat": "data",
  "icon": "code",
  "match": [],
  "name": {
   "en": "XML Formatter",
   "ar": "منسّق XML"
  },
  "desc": {
   "en": "Format, minify and validate XML with clear errors.",
   "ar": "تنسيق وتصغير والتحقق من صحة XML مع إظهار الخطأ."
  },
  "kw": {
   "en": "xml format validate",
   "ar": "تنسيق"
  }
 },
 {
  "slug": "json-xml",
  "cat": "data",
  "icon": "convert",
  "match": [
   ".json",
   "application/json"
  ],
  "name": {
   "en": "JSON ⇄ XML",
   "ar": "JSON إلى XML والعكس"
  },
  "desc": {
   "en": "Convert data between JSON and XML, both ways.",
   "ar": "حوّل البيانات بين JSON وXML باتجاهين."
  },
  "kw": {
   "en": "json xml convert",
   "ar": "تحويل"
  }
 },
 {
  "slug": "csv-viewer",
  "cat": "data",
  "icon": "list",
  "match": [
   ".csv",
   "text/csv"
  ],
  "name": {
   "en": "CSV Viewer",
   "ar": "عارض CSV"
  },
  "desc": {
   "en": "Paste CSV data or drop a file and see it as a tidy table.",
   "ar": "الصق بيانات CSV أو أفلت ملفاً وشاهدها جدولاً منظماً."
  },
  "kw": {
   "en": "csv table viewer",
   "ar": "جدول عرض"
  }
 },
 {
  "slug": "sql-format",
  "cat": "data",
  "icon": "database",
  "match": [],
  "name": {
   "en": "SQL Formatter",
   "ar": "منسّق SQL"
  },
  "desc": {
   "en": "Format an SQL query with clear lines and uppercase keywords.",
   "ar": "نسّق استعلام SQL بأسطر واضحة وكلمات مفتاحية كبيرة."
  },
  "kw": {
   "en": "sql query format",
   "ar": "استعلام تنسيق"
  }
 },
 {
  "slug": "cron",
  "cat": "data",
  "icon": "clock",
  "match": [],
  "name": {
   "en": "Cron Explainer",
   "ar": "شارح Cron"
  },
  "desc": {
   "en": "Explain a cron expression and compute its next five runs.",
   "ar": "اشرح تعبير Cron واحسب مواعيد تشغيله الخمسة القادمة."
  },
  "kw": {
   "en": "cron schedule",
   "ar": "تعبير جدولة مواعيد"
  }
 },
 {
  "slug": "mime",
  "cat": "data",
  "icon": "fileText",
  "match": [],
  "name": {
   "en": "MIME Type Lookup",
   "ar": "أنواع MIME"
  },
  "desc": {
   "en": "Look up the MIME type for any file extension, or reverse.",
   "ar": "ابحث عن نوع MIME لأي امتداد ملف أو العكس."
  },
  "kw": {
   "en": "mime extension file type",
   "ar": "امتداد نوع ملف"
  }
 },
 {
  "slug": "http-status",
  "cat": "developer",
  "icon": "globe",
  "match": [],
  "name": {
   "en": "HTTP Status Codes",
   "ar": "أكواد حالة HTTP"
  },
  "desc": {
   "en": "Look up what any HTTP status code means.",
   "ar": "ابحث عن معنى أي كود حالة HTTP بالعربية والإنجليزية."
  },
  "kw": {
   "en": "http status code 404 500",
   "ar": "كود حالة"
  }
 },
 {
  "slug": "css-format",
  "cat": "developer",
  "icon": "code",
  "match": [],
  "name": {
   "en": "CSS Formatter & Minifier",
   "ar": "تنسيق وتصغير CSS"
  },
  "desc": {
   "en": "Beautify CSS or minify it to shrink its size.",
   "ar": "نسّق كود CSS أو صغّره لتقليل حجمه قبل النشر."
  },
  "kw": {
   "en": "css minify format",
   "ar": "تصغير تنسيق"
  }
 },
 {
  "slug": "html-format",
  "cat": "developer",
  "icon": "code",
  "match": [],
  "name": {
   "en": "HTML Formatter & Minifier",
   "ar": "تنسيق وتصغير HTML"
  },
  "desc": {
   "en": "Indent HTML neatly or minify away the whitespace.",
   "ar": "نسّق HTML بمسافات بادئة أو صغّره بحذف الفراغات."
  },
  "kw": {
   "en": "html minify format",
   "ar": "تصغير تنسيق"
  }
 },
 {
  "slug": "json-diff",
  "cat": "developer",
  "icon": "swap",
  "match": [
   ".json",
   "application/json"
  ],
  "name": {
   "en": "JSON Diff",
   "ar": "مقارنة JSON"
  },
  "desc": {
   "en": "Compare two JSON objects: added, removed and changed keys.",
   "ar": "قارن كائني JSON وشاهد المفاتيح المضافة والمحذوفة والمتغيرة."
  },
  "kw": {
   "en": "json diff compare",
   "ar": "مقارنة اختلاف"
  }
 },
 {
  "slug": "query-string",
  "cat": "developer",
  "icon": "globe",
  "match": [],
  "name": {
   "en": "Query String Parser",
   "ar": "محلّل روابط الاستعلام"
  },
  "desc": {
   "en": "Break down a URL query, or build one from a list.",
   "ar": "فكّك معاملات أي رابط، أو ابنِ رابط استعلام من قائمة."
  },
  "kw": {
   "en": "query string url params",
   "ar": "معاملات رابط"
  }
 },
 {
  "slug": "user-agent",
  "cat": "developer",
  "icon": "search",
  "match": [],
  "name": {
   "en": "User Agent Parser",
   "ar": "محلّل User Agent"
  },
  "desc": {
   "en": "Identify browser, OS and device from a user-agent string.",
   "ar": "اعرف المتصفح ونظام التشغيل والجهاز من سلسلة User Agent."
  },
  "kw": {
   "en": "user agent browser",
   "ar": "متصفح نظام جهاز"
  }
 },
 {
  "slug": "chmod",
  "cat": "developer",
  "icon": "shield",
  "match": [],
  "name": {
   "en": "chmod Calculator",
   "ar": "حاسبة صلاحيات chmod"
  },
  "desc": {
   "en": "Pick owner, group and other permissions; get the number and command.",
   "ar": "اختر صلاحيات المالك والمجموعة والآخرين واحصل على الرقم والأمر."
  },
  "kw": {
   "en": "chmod permissions linux",
   "ar": "صلاحيات"
  }
 },
 {
  "slug": "gitignore",
  "cat": "developer",
  "icon": "folder",
  "match": [],
  "name": {
   "en": ".gitignore Generator",
   "ar": "مولّد gitignore"
  },
  "desc": {
   "en": "Combine .gitignore templates for your stack into one file.",
   "ar": "اجمع قوالب gitignore للغات وأدوات مشروعك في ملف واحد."
  },
  "kw": {
   "en": "gitignore git template",
   "ar": "قالب"
  }
 },
 {
  "slug": "semver",
  "cat": "developer",
  "icon": "list",
  "match": [],
  "name": {
   "en": "SemVer Compare",
   "ar": "مقارنة الإصدارات SemVer"
  },
  "desc": {
   "en": "Compare two versions and compute the next major, minor and patch.",
   "ar": "قارن رقمَي إصدار واحسب الإصدار التالي الكبير والصغير والتصحيحي."
  },
  "kw": {
   "en": "semver version",
   "ar": "إصدار مقارنة"
  }
 },
 {
  "slug": "word-frequency",
  "cat": "text",
  "icon": "list",
  "match": [],
  "name": {
   "en": "Word Frequency",
   "ar": "تكرار الكلمات"
  },
  "desc": {
   "en": "The most repeated words in your text, with counts.",
   "ar": "أكثر الكلمات تكراراً في نصك مع عدد مرات ظهور كل كلمة."
  },
  "kw": {
   "en": "word frequency count",
   "ar": "تكرار كلمات"
  }
 },
 {
  "slug": "morse",
  "cat": "text",
  "icon": "music",
  "match": [],
  "name": {
   "en": "Morse Code",
   "ar": "شفرة مورس"
  },
  "desc": {
   "en": "Convert English text and numbers to Morse code and back.",
   "ar": "حوّل النص الإنجليزي والأرقام إلى مورس والعكس."
  },
  "kw": {
   "en": "morse code",
   "ar": "شفرة مورس"
  }
 },
 {
  "slug": "caesar",
  "cat": "text",
  "icon": "key",
  "match": [],
  "name": {
   "en": "Caesar Cipher",
   "ar": "شفرة قيصر"
  },
  "desc": {
   "en": "Shift English text by your chosen amount, or decode it.",
   "ar": "شفّر النص الإنجليزي بإزاحة تختارها، أو فكّ التشفير."
  },
  "kw": {
   "en": "caesar cipher rot13",
   "ar": "شفرة قيصر تشفير"
  }
 },
 {
  "slug": "binary-text",
  "cat": "text",
  "icon": "binary",
  "match": [],
  "name": {
   "en": "Text ⇄ Binary",
   "ar": "نص إلى ثنائي"
  },
  "desc": {
   "en": "Convert any text to binary and back, Arabic included.",
   "ar": "حوّل أي نص إلى أرقام ثنائية والعكس، مع دعم العربية."
  },
  "kw": {
   "en": "binary text",
   "ar": "ثنائي نص"
  }
 },
 {
  "slug": "arabic-clean",
  "cat": "text",
  "icon": "text",
  "match": [],
  "name": {
   "en": "Arabic Text Cleaner",
   "ar": "تنظيف النص العربي"
  },
  "desc": {
   "en": "Strip diacritics and tatweel; normalise hamza, teh marbuta and yeh.",
   "ar": "احذف التشكيل والتطويل ووحّد الهمزات والتاء المربوطة والياء."
  },
  "kw": {
   "en": "arabic diacritics",
   "ar": "تشكيل همزة تنظيف عربي"
  }
 },
 {
  "slug": "sort-lines",
  "cat": "text",
  "icon": "list",
  "match": [],
  "name": {
   "en": "Sort Lines",
   "ar": "ترتيب الأسطر"
  },
  "desc": {
   "en": "Sort lines A–Z or by length, or shuffle them.",
   "ar": "رتّب الأسطر أبجدياً أو حسب الطول، أو اخلطها عشوائياً."
  },
  "kw": {
   "en": "sort lines shuffle",
   "ar": "ترتيب أسطر خلط"
  }
 },
 {
  "slug": "palindrome",
  "cat": "text",
  "icon": "swap",
  "match": [],
  "name": {
   "en": "Palindrome & Anagram",
   "ar": "المتناظر والجناس"
  },
  "desc": {
   "en": "Check palindromes, and whether two words are anagrams.",
   "ar": "تحقق هل النص يُقرأ من الجهتين، وهل كلمتان جناس لبعضهما."
  },
  "kw": {
   "en": "palindrome anagram",
   "ar": "متناظر جناس"
  }
 },
 {
  "slug": "wrap-text",
  "cat": "text",
  "icon": "text",
  "match": [],
  "name": {
   "en": "Text Wrapper",
   "ar": "لفّ النص"
  },
  "desc": {
   "en": "Wrap text to a maximum line width, or unwrap it.",
   "ar": "قسّم النص إلى أسطر بعرض أقصى تختاره، أو ادمج الأسطر."
  },
  "kw": {
   "en": "wrap lines width",
   "ar": "لف أسطر عرض"
  }
 },
 {
  "slug": "contrast",
  "cat": "design",
  "icon": "droplet",
  "match": [],
  "name": {
   "en": "Contrast Checker",
   "ar": "فحص تباين الألوان"
  },
  "desc": {
   "en": "Contrast ratio of two colours with WCAG grades.",
   "ar": "نسبة تباين لونين ودرجات WCAG للنص العادي والكبير."
  },
  "kw": {
   "en": "contrast wcag accessibility",
   "ar": "تباين ألوان"
  }
 },
 {
  "slug": "aspect-ratio",
  "cat": "design",
  "icon": "ruler",
  "match": [],
  "name": {
   "en": "Aspect Ratio Calculator",
   "ar": "حاسبة نسبة الأبعاد"
  },
  "desc": {
   "en": "Simplify a width:height ratio and scale it to a new width.",
   "ar": "بسّط نسبة العرض إلى الارتفاع واحسب ارتفاعاً جديداً لعرض معين."
  },
  "kw": {
   "en": "aspect ratio",
   "ar": "نسبة أبعاد عرض ارتفاع"
  }
 },
 {
  "slug": "color-mix",
  "cat": "design",
  "icon": "palette",
  "match": [],
  "name": {
   "en": "Colour Mixer",
   "ar": "مزج الألوان"
  },
  "desc": {
   "en": "Mix two colours at your ratio and see the steps between.",
   "ar": "امزج لونين بنسبة تختارها وشاهد درجات المزج بينهما."
  },
  "kw": {
   "en": "color mix blend",
   "ar": "مزج ألوان خلط"
  }
 },
 {
  "slug": "text-shadow",
  "cat": "design",
  "icon": "palette",
  "match": [],
  "name": {
   "en": "Text Shadow Generator",
   "ar": "مولّد ظل النص"
  },
  "desc": {
   "en": "Text shadows with live preview and copy-ready CSS.",
   "ar": "ظل نص بمعاينة حية وكود CSS جاهز للنسخ."
  },
  "kw": {
   "en": "text shadow css",
   "ar": "ظل نص"
  }
 },
 {
  "slug": "flexbox",
  "cat": "design",
  "icon": "list",
  "match": [],
  "name": {
   "en": "Flexbox Playground",
   "ar": "ملعب Flexbox"
  },
  "desc": {
   "en": "Try Flexbox direction and alignment; watch the CSS generate live.",
   "ar": "جرّب اتجاه ومحاذاة Flexbox وشاهد الكود يتولد لحظياً."
  },
  "kw": {
   "en": "flexbox css layout",
   "ar": "محاذاة تخطيط"
  }
 },
 {
  "slug": "css-triangle",
  "cat": "design",
  "icon": "palette",
  "match": [],
  "name": {
   "en": "CSS Triangle Generator",
   "ar": "مولّد مثلث CSS"
  },
  "desc": {
   "en": "A CSS triangle in any direction, size and colour, code included.",
   "ar": "مثلث CSS بأي اتجاه وحجم ولون، مع الكود جاهزاً."
  },
  "kw": {
   "en": "css triangle",
   "ar": "مثلث"
  }
 },
 {
  "slug": "file-base64",
  "cat": "files",
  "icon": "binary",
  "match": [],
  "name": {
   "en": "File ⇄ Base64",
   "ar": "ملف إلى Base64 والعكس"
  },
  "desc": {
   "en": "Turn any file into Base64 text, or rebuild a file from Base64.",
   "ar": "حوّل أي ملف إلى نص Base64، أو أعد بناء ملف من نص Base64."
  },
  "kw": {
   "en": "file base64",
   "ar": "ملف ترميز"
  }
 },
 {
  "slug": "duplicate-files",
  "cat": "files",
  "icon": "folder",
  "match": [],
  "name": {
   "en": "Duplicate File Finder",
   "ar": "كاشف الملفات المكررة"
  },
  "desc": {
   "en": "Hash your files to find exact duplicates and wasted space.",
   "ar": "قارن بصمات ملفاتك واكتشف النسخ المكررة وحجمها الضائع."
  },
  "kw": {
   "en": "duplicate files hash",
   "ar": "مكررة ملفات بصمة"
  }
 },
 {
  "slug": "file-type",
  "cat": "files",
  "icon": "search",
  "match": [],
  "name": {
   "en": "True File Type Detector",
   "ar": "كاشف نوع الملف الحقيقي"
  },
  "desc": {
   "en": "Identify a file by its internal signature, not its extension.",
   "ar": "اعرف نوع الملف من بصمته الداخلية لا من امتداده."
  },
  "kw": {
   "en": "file type magic bytes",
   "ar": "نوع ملف امتداد"
  }
 },
 {
  "slug": "batch-rename",
  "cat": "files",
  "icon": "folder",
  "match": [],
  "name": {
   "en": "Batch Rename Files",
   "ar": "إعادة تسمية جماعية"
  },
  "desc": {
   "en": "Rename many files with one pattern and download them zipped.",
   "ar": "أعد تسمية عدة ملفات بنمط واحد ونزّلها في ZIP."
  },
  "kw": {
   "en": "rename batch files",
   "ar": "إعادة تسمية ملفات"
  }
 },
 {
  "slug": "roman",
  "cat": "utilities",
  "icon": "list",
  "match": [],
  "name": {
   "en": "Roman Numerals",
   "ar": "الأرقام الرومانية"
  },
  "desc": {
   "en": "Convert between ordinary and Roman numerals, both ways.",
   "ar": "حوّل بين الأرقام العادية والرومانية باتجاهين."
  },
  "kw": {
   "en": "roman numerals",
   "ar": "أرقام رومانية"
  }
 },
 {
  "slug": "prime",
  "cat": "utilities",
  "icon": "hash",
  "match": [],
  "name": {
   "en": "Prime Number Tools",
   "ar": "أدوات الأعداد الأولية"
  },
  "desc": {
   "en": "Is it prime? Its factors, and all primes up to your limit.",
   "ar": "هل العدد أولي؟ عوامله، والأعداد الأولية حتى حد تختاره."
  },
  "kw": {
   "en": "prime factors",
   "ar": "أولي عوامل"
  }
 },
 {
  "slug": "gcd-lcm",
  "cat": "utilities",
  "icon": "calc",
  "match": [],
  "name": {
   "en": "GCD & LCM",
   "ar": "القاسم والمضاعف المشترك"
  },
  "desc": {
   "en": "Greatest common divisor, least common multiple, simplify a fraction.",
   "ar": "القاسم المشترك الأكبر والمضاعف المشترك الأصغر وتبسيط كسر."
  },
  "kw": {
   "en": "gcd lcm",
   "ar": "قاسم مضاعف مشترك"
  }
 },
 {
  "slug": "fraction",
  "cat": "utilities",
  "icon": "calc",
  "match": [],
  "name": {
   "en": "Fraction Calculator",
   "ar": "حاسبة الكسور"
  },
  "desc": {
   "en": "Add, subtract, multiply and divide fractions, auto-simplified.",
   "ar": "اجمع واطرح واضرب واقسم الكسور مع التبسيط التلقائي."
  },
  "kw": {
   "en": "fraction",
   "ar": "كسور كسر"
  }
 },
 {
  "slug": "quadratic",
  "cat": "utilities",
  "icon": "calc",
  "match": [],
  "name": {
   "en": "Quadratic Solver",
   "ar": "حل المعادلة التربيعية"
  },
  "desc": {
   "en": "Roots, discriminant and vertex of ax²+bx+c.",
   "ar": "جذرا المعادلة ax²+bx+c والمميز ونقطة الرأس."
  },
  "kw": {
   "en": "quadratic equation",
   "ar": "معادلة تربيعية جذور"
  }
 },
 {
  "slug": "timezone",
  "cat": "utilities",
  "icon": "globe",
  "match": [],
  "name": {
   "en": "Time Zone Converter",
   "ar": "محوّل المناطق الزمنية"
  },
  "desc": {
   "en": "Convert a time between two cities, daylight saving included.",
   "ar": "حوّل موعداً بين مدينتين مع مراعاة التوقيت الصيفي."
  },
  "kw": {
   "en": "timezone convert",
   "ar": "منطقة زمنية توقيت"
  }
 },
 {
  "slug": "date-add",
  "cat": "utilities",
  "icon": "calendar",
  "match": [],
  "name": {
   "en": "Date Add & Subtract",
   "ar": "إضافة وطرح التواريخ"
  },
  "desc": {
   "en": "What date is 90 days later or 3 months earlier? Instantly.",
   "ar": "ما التاريخ بعد 90 يوماً أو قبل 3 أشهر؟ احسبه فوراً."
  },
  "kw": {
   "en": "date add days",
   "ar": "تاريخ إضافة أيام"
  }
 },
 {
  "slug": "random-number",
  "cat": "utilities",
  "icon": "dice",
  "match": [],
  "name": {
   "en": "Random Number Generator",
   "ar": "مولّد أرقام عشوائية"
  },
  "desc": {
   "en": "Random numbers in a range, without repeats if you like.",
   "ar": "أرقام عشوائية ضمن نطاق، دون تكرار إن أردت."
  },
  "kw": {
   "en": "random number",
   "ar": "عشوائي أرقام قرعة"
  }
 },
 {
  "slug": "team-generator",
  "cat": "utilities",
  "icon": "share",
  "match": [],
  "name": {
   "en": "Random Team Generator",
   "ar": "مقسّم الفرق العشوائي"
  },
  "desc": {
   "en": "Split names randomly into balanced teams in one tap.",
   "ar": "وزّع الأسماء عشوائياً على فرق متوازنة بضغطة واحدة."
  },
  "kw": {
   "en": "teams random groups",
   "ar": "فرق تقسيم عشوائي"
  }
 },
 {
  "slug": "pomodoro",
  "cat": "utilities",
  "icon": "timer",
  "match": [],
  "name": {
   "en": "Pomodoro Timer",
   "ar": "مؤقّت بومودورو"
  },
  "desc": {
   "en": "Alternating focus and break sessions with a beep at each switch.",
   "ar": "جلسات تركيز واستراحة متناوبة مع تنبيه عند كل تبديل."
  },
  "kw": {
   "en": "pomodoro focus timer",
   "ar": "بومودورو تركيز مؤقت"
  }
 },
 {
  "slug": "compound",
  "cat": "business",
  "icon": "briefcase",
  "match": [],
  "name": {
   "en": "Compound Interest",
   "ar": "الفائدة المركبة"
  },
  "desc": {
   "en": "Savings growth with compound interest and optional monthly deposits.",
   "ar": "نمو مدخراتك مع فائدة مركبة وإيداع شهري اختياري."
  },
  "kw": {
   "en": "compound interest savings",
   "ar": "فائدة مركبة ادخار"
  }
 },
 {
  "slug": "roi",
  "cat": "business",
  "icon": "percent",
  "match": [],
  "name": {
   "en": "ROI Calculator",
   "ar": "العائد على الاستثمار"
  },
  "desc": {
   "en": "Total and annualised return between start and end amounts.",
   "ar": "نسبة العائد الكلية والسنوية بين مبلغ البداية والنهاية."
  },
  "kw": {
   "en": "roi return investment",
   "ar": "عائد استثمار"
  }
 },
 {
  "slug": "break-even",
  "cat": "business",
  "icon": "calc",
  "match": [],
  "name": {
   "en": "Break-Even Calculator",
   "ar": "نقطة التعادل"
  },
  "desc": {
   "en": "How many units must you sell to cover fixed and variable costs?",
   "ar": "كم وحدة تبيع لتغطي تكاليفك الثابتة والمتغيرة؟"
  },
  "kw": {
   "en": "break even",
   "ar": "نقطة تعادل تكاليف"
  }
 },
 {
  "slug": "currency-manual",
  "cat": "business",
  "icon": "convert",
  "match": [],
  "name": {
   "en": "Currency Converter (Your Rate)",
   "ar": "محوّل عملات بسعرك"
  },
  "desc": {
   "en": "Convert between two currencies at a rate you enter — no live-rate claims.",
   "ar": "حوّل بين عملتين بسعر صرف تدخله أنت — دون ادعاء أسعار حية."
  },
  "kw": {
   "en": "currency exchange rate",
   "ar": "عملة سعر صرف تحويل"
  }
 },
 {
  "slug": "freelance-rate",
  "cat": "business",
  "icon": "briefcase",
  "match": [],
  "name": {
   "en": "Freelance Hourly Rate",
   "ar": "سعر ساعة العمل الحر"
  },
  "desc": {
   "en": "The hourly rate that hits your monthly target after costs and tax.",
   "ar": "سعر الساعة الذي يحقق دخلك الشهري بعد المصاريف والضريبة."
  },
  "kw": {
   "en": "freelance hourly rate",
   "ar": "عمل حر سعر ساعة"
  }
 },
 {
  "slug": "username",
  "cat": "social",
  "icon": "share",
  "match": [],
  "name": {
   "en": "Username Generator",
   "ar": "مولّد أسماء مستخدمين"
  },
  "desc": {
   "en": "Username ideas from your name in varied styles, ready to copy.",
   "ar": "اقتراحات أسماء مستخدمين من اسمك بأنماط متنوعة للنسخ."
  },
  "kw": {
   "en": "username handle",
   "ar": "اسم مستخدم"
  }
 },
 {
  "slug": "wifi-qr",
  "cat": "social",
  "icon": "qr",
  "match": [],
  "name": {
   "en": "Wi-Fi QR Code",
   "ar": "رمز QR للواي فاي"
  },
  "desc": {
   "en": "A QR code that joins guests to your Wi-Fi without typing the password.",
   "ar": "رمز QR يصل ضيوفك بشبكة الواي فاي دون كتابة كلمة المرور."
  },
  "kw": {
   "en": "wifi qr password",
   "ar": "واي فاي رمز شبكة"
  }
 },
 {
  "slug": "vcard-qr",
  "cat": "social",
  "icon": "qr",
  "match": [],
  "name": {
   "en": "Contact Card QR",
   "ar": "بطاقة اتصال QR"
  },
  "desc": {
   "en": "A vCard contact with QR code and a file to save on any phone.",
   "ar": "بطاقة اتصال vCard برمز QR وملف جاهز للحفظ في الهاتف."
  },
  "kw": {
   "en": "vcard contact qr",
   "ar": "بطاقة اتصال جهة"
  }
 },
 {
  "slug": "caption",
  "cat": "social",
  "icon": "text",
  "match": [],
  "name": {
   "en": "Caption Formatter",
   "ar": "منسّق الكابشن"
  },
  "desc": {
   "en": "Tidy a post caption and gather its hashtags neatly at the end.",
   "ar": "نظّف كابشن المنشور واجمع هاشتاغاته في النهاية بشكل مرتب."
  },
  "kw": {
   "en": "caption instagram",
   "ar": "كابشن منشور تنسيق"
  }
 },
 {
  "slug": "random-string",
  "cat": "security",
  "icon": "key",
  "match": [],
  "name": {
   "en": "Random String Generator",
   "ar": "مولّد سلاسل عشوائية"
  },
  "desc": {
   "en": "Secure random strings of any length and charset, in a batch.",
   "ar": "سلاسل عشوائية آمنة لأي طول ومجموعة أحرف، دفعة واحدة."
  },
  "kw": {
   "en": "random string token",
   "ar": "سلسلة عشوائية رمز"
  }
 },
 {
  "slug": "aes",
  "cat": "security",
  "icon": "shield",
  "match": [],
  "name": {
   "en": "AES Password Encryption",
   "ar": "تشفير AES بكلمة مرور"
  },
  "desc": {
   "en": "Encrypt text with a password (AES-GCM) and decrypt it — all on-device.",
   "ar": "شفّر نصاً بكلمة مرور AES-GCM وفكّ تشفيره — كله على جهازك."
  },
  "kw": {
   "en": "aes encrypt decrypt",
   "ar": "تشفير فك كلمة مرور"
  }
 },
 {
  "slug": "totp",
  "cat": "security",
  "icon": "timer",
  "match": [],
  "name": {
   "en": "TOTP Code Generator",
   "ar": "مولّد رموز TOTP"
  },
  "desc": {
   "en": "Two-factor codes from your secret key, with a refresh countdown.",
   "ar": "رمز تحقق بخطوتين من مفتاحك السري مع عدّاد للتجديد."
  },
  "kw": {
   "en": "totp 2fa otp",
   "ar": "تحقق بخطوتين رمز"
  }
 },
 {
  "slug": "checksum-verify",
  "cat": "security",
  "icon": "check",
  "match": [],
  "name": {
   "en": "Checksum Verifier",
   "ar": "التحقق من البصمة"
  },
  "desc": {
   "en": "Compare an expected SHA-256 checksum against your text or file.",
   "ar": "قارن بصمة SHA-256 متوقعة مع نص أو ملف عندك."
  },
  "kw": {
   "en": "checksum sha256 verify",
   "ar": "بصمة تحقق"
  }
 },
 {
  "slug": "tap-tempo",
  "cat": "media",
  "icon": "music",
  "match": [],
  "name": {
   "en": "Tap Tempo",
   "ar": "قياس الإيقاع بالنقر"
  },
  "desc": {
   "en": "Tap along to a song and get its tempo in BPM.",
   "ar": "انقر على إيقاع أغنية واحسب سرعتها بالنبضات في الدقيقة."
  },
  "kw": {
   "en": "tap tempo bpm",
   "ar": "إيقاع نقر سرعة"
  }
 },
 {
  "slug": "note-frequency",
  "cat": "media",
  "icon": "music",
  "match": [],
  "name": {
   "en": "Note Frequency",
   "ar": "تردد النغمات"
  },
  "desc": {
   "en": "Frequency and MIDI number of any musical note, playable instantly.",
   "ar": "تردد أي نغمة موسيقية ورقمها MIDI مع سماعها فوراً."
  },
  "kw": {
   "en": "note frequency midi",
   "ar": "نغمة تردد موسيقى"
  }
 },
 {
  "slug": "noise",
  "cat": "media",
  "icon": "music",
  "match": [],
  "name": {
   "en": "Noise Generator",
   "ar": "مولّد الضوضاء"
  },
  "desc": {
   "en": "White, pink and brown noise for focus and sleep, at your volume.",
   "ar": "ضوضاء بيضاء ووردية وبنية للتركيز والنوم، بمستوى صوت تختاره."
  },
  "kw": {
   "en": "white noise pink",
   "ar": "ضوضاء بيضاء تركيز نوم"
  }
 },
 {
  "slug": "audio-trim",
  "cat": "media",
  "icon": "music",
  "match": [
   "audio/"
  ],
  "name": {
   "en": "Audio Trimmer",
   "ar": "قصّ الصوت"
  },
  "desc": {
   "en": "Trim a slice from an audio file by seconds and download it as WAV.",
   "ar": "قصّ مقطعاً من ملف صوتي بالثواني ونزّله WAV جاهزاً."
  },
  "kw": {
   "en": "audio trim cut wav",
   "ar": "قص صوت مقطع"
  }
 },
 {
  "slug": "image-blur",
  "cat": "images",
  "icon": "palette",
  "match": [
   "image/"
  ],
  "name": {
   "en": "Image Blur",
   "ar": "تمويه الصور"
  },
  "desc": {
   "en": "Blur a whole image by your chosen amount before sharing.",
   "ar": "موّه صورة كاملة بدرجة تختارها، لإخفاء التفاصيل قبل المشاركة."
  },
  "kw": {
   "en": "blur pixelate",
   "ar": "تمويه طمس صورة"
  }
 },
 {
  "slug": "image-border",
  "cat": "images",
  "icon": "image",
  "match": [
   "image/"
  ],
  "name": {
   "en": "Image Border",
   "ar": "إطار حول الصورة"
  },
  "desc": {
   "en": "Add a coloured border of any thickness around your image.",
   "ar": "أضف إطاراً ملوّناً بأي سماكة حول صورتك."
  },
  "kw": {
   "en": "border frame",
   "ar": "إطار صورة حدود"
  }
 },
 {
  "slug": "image-rounded",
  "cat": "images",
  "icon": "image",
  "match": [
   "image/"
  ],
  "name": {
   "en": "Rounded Image Corners",
   "ar": "زوايا دائرية للصورة"
  },
  "desc": {
   "en": "Round an image corners with transparency, ready for designs.",
   "ar": "اجعل زوايا الصورة دائرية بخلفية شفافة، جاهزة للتصاميم."
  },
  "kw": {
   "en": "rounded corners transparent",
   "ar": "زوايا دائرية شفاف"
  }
 },
 {
  "slug": "image-tint",
  "cat": "images",
  "icon": "droplet",
  "match": [
   "image/"
  ],
  "name": {
   "en": "Image Tint",
   "ar": "تلوين الصور"
  },
  "desc": {
   "en": "Blend a colour over an image at your chosen strength.",
   "ar": "امزج لوناً فوق الصورة بنسبة تختارها لتغيير مزاجها."
  },
  "kw": {
   "en": "tint color overlay",
   "ar": "تلوين لون صورة"
  }
 },
 {
  "slug": "image-strip-meta",
  "cat": "images",
  "icon": "shield",
  "match": [
   "image/"
  ],
  "name": {
   "en": "Strip Image Metadata",
   "ar": "إزالة بيانات الصورة"
  },
  "desc": {
   "en": "Re-encode an image to remove EXIF data like location and camera.",
   "ar": "أعد ترميز الصورة لإزالة بيانات EXIF كالموقع والكاميرا قبل النشر."
  },
  "kw": {
   "en": "exif metadata privacy",
   "ar": "بيانات وصفية خصوصية موقع"
  }
 },
 {
  "slug": "pdf-watermark",
  "cat": "pdf",
  "icon": "text",
  "match": [
   ".pdf",
   "application/pdf"
  ],
  "name": {
   "en": "PDF Watermark",
   "ar": "علامة مائية PDF"
  },
  "desc": {
   "en": "Stamp every PDF page with diagonal translucent text.",
   "ar": "اختم كل صفحات PDF بنص مائل شفاف كاسمك أو «مسودة»."
  },
  "kw": {
   "en": "pdf watermark stamp",
   "ar": "علامة مائية ختم"
  }
 },
 {
  "slug": "pdf-reverse",
  "cat": "pdf",
  "icon": "swap",
  "match": [
   ".pdf",
   "application/pdf"
  ],
  "name": {
   "en": "Reverse PDF Pages",
   "ar": "عكس ترتيب صفحات PDF"
  },
  "desc": {
   "en": "Reverse page order: last page becomes first.",
   "ar": "اعكس ترتيب الصفحات: الأخيرة تصبح الأولى."
  },
  "kw": {
   "en": "pdf reverse order",
   "ar": "عكس ترتيب صفحات"
  }
 },
 {
  "slug": "pdf-crop",
  "cat": "pdf",
  "icon": "image",
  "match": [
   ".pdf",
   "application/pdf"
  ],
  "name": {
   "en": "Crop PDF Margins",
   "ar": "قصّ هوامش PDF"
  },
  "desc": {
   "en": "Crop a percentage off every page margin to remove extra space.",
   "ar": "قصّ نسبة من هوامش كل صفحة لإزالة الفراغات الزائدة."
  },
  "kw": {
   "en": "pdf crop margins",
   "ar": "قص هوامش"
  }
 },
 {
  "slug": "pdf-blank",
  "cat": "pdf",
  "icon": "fileText",
  "match": [
   ".pdf",
   "application/pdf"
  ],
  "name": {
   "en": "Add Blank PDF Pages",
   "ar": "إضافة صفحات فارغة PDF"
  },
  "desc": {
   "en": "Add blank pages matching the first page size, at start or end.",
   "ar": "أضف صفحات فارغة بنفس مقاس الصفحة الأولى في النهاية أو البداية."
  },
  "kw": {
   "en": "pdf blank pages add",
   "ar": "صفحات فارغة إضافة"
  }
 },
 {
  "slug": "pdf-flatten",
  "cat": "pdf",
  "icon": "check",
  "match": [
   ".pdf",
   "application/pdf"
  ],
  "name": {
   "en": "Flatten PDF Form",
   "ar": "تثبيت نماذج PDF"
  },
  "desc": {
   "en": "Flatten filled form fields so they cannot change after sending.",
   "ar": "ثبّت حقول النموذج المعبّأة حتى لا تتغيّر بعد الإرسال."
  },
  "kw": {
   "en": "pdf flatten form",
   "ar": "نموذج تثبيت حقول"
  }
 },
 {
  "slug": "json-yaml",
  "cat": "data",
  "icon": "convert",
  "match": [
   ".json",
   "application/json"
  ],
  "name": {
   "en": "JSON ⇄ YAML",
   "ar": "JSON إلى YAML والعكس"
  },
  "desc": {
   "en": "Convert between JSON and YAML for common structures.",
   "ar": "حوّل بين JSON وYAML للبنى الشائعة: كائنات وقوائم وقيم."
  },
  "kw": {
   "en": "json yaml convert",
   "ar": "تحويل"
  }
 },
 {
  "slug": "ini-json",
  "cat": "data",
  "icon": "database",
  "match": [
   ".json",
   "application/json"
  ],
  "name": {
   "en": "INI ⇄ JSON",
   "ar": "INI إلى JSON والعكس"
  },
  "desc": {
   "en": "Convert INI config files to JSON and back, sections included.",
   "ar": "حوّل ملفات إعدادات INI إلى JSON وبالعكس مع الأقسام."
  },
  "kw": {
   "en": "ini json config",
   "ar": "إعدادات تحويل"
  }
 },
 {
  "slug": "env-json",
  "cat": "data",
  "icon": "key",
  "match": [
   ".json",
   "application/json"
  ],
  "name": {
   "en": "ENV ⇄ JSON",
   "ar": "ملف ENV إلى JSON"
  },
  "desc": {
   "en": "Convert .env variables to JSON and back, never uploaded.",
   "ar": "حوّل متغيرات بيئة .env إلى JSON وبالعكس دون رفعها لأي مكان."
  },
  "kw": {
   "en": "env dotenv variables",
   "ar": "متغيرات بيئة"
  }
 },
 {
  "slug": "json-schema",
  "cat": "data",
  "icon": "braces",
  "match": [
   ".json",
   "application/json"
  ],
  "name": {
   "en": "JSON Schema Generator",
   "ar": "مولّد JSON Schema"
  },
  "desc": {
   "en": "Infer a JSON Schema from a sample of your data.",
   "ar": "استنتج مخطط JSON Schema من مثال بيانات عندك."
  },
  "kw": {
   "en": "json schema infer",
   "ar": "مخطط استنتاج"
  }
 },
 {
  "slug": "html-table-csv",
  "cat": "data",
  "icon": "list",
  "match": [
   ".csv",
   "text/csv"
  ],
  "name": {
   "en": "HTML Table to CSV",
   "ar": "جدول HTML إلى CSV"
  },
  "desc": {
   "en": "Paste HTML table code and extract its data as CSV.",
   "ar": "الصق كود جدول HTML واستخرج بياناته ملف CSV جاهزاً."
  },
  "kw": {
   "en": "html table csv extract",
   "ar": "جدول استخراج"
  }
 },
 {
  "slug": "json-path",
  "cat": "developer",
  "icon": "search",
  "match": [
   ".json",
   "application/json"
  ],
  "name": {
   "en": "JSON Path Query",
   "ar": "استعلام JSON Path"
  },
  "desc": {
   "en": "Pull a value from JSON with a path like user.address.city.",
   "ar": "استخرج قيمة من JSON بمسار مثل user.address.city أو items[0]."
  },
  "kw": {
   "en": "json path query",
   "ar": "مسار استعلام"
  }
 },
 {
  "slug": "ip-subnet",
  "cat": "developer",
  "icon": "globe",
  "match": [],
  "name": {
   "en": "IP Subnet Calculator",
   "ar": "حاسبة شبكات IP"
  },
  "desc": {
   "en": "Network, broadcast and host count from an IP and CIDR prefix.",
   "ar": "عنوان الشبكة والبث وعدد الأجهزة من IP وقناع CIDR."
  },
  "kw": {
   "en": "ip subnet cidr network",
   "ar": "شبكة عنوان قناع"
  }
 },
 {
  "slug": "unicode-points",
  "cat": "developer",
  "icon": "binary",
  "match": [],
  "name": {
   "en": "Unicode Code Points",
   "ar": "نقاط يونيكود"
  },
  "desc": {
   "en": "Show every character with its U+, HTML and CSS code.",
   "ar": "اعرض كل حرف ورقمه في يونيكود بصيغ U+ وHTML وCSS."
  },
  "kw": {
   "en": "unicode code point",
   "ar": "يونيكود حرف رمز"
  }
 },
 {
  "slug": "regex-escape",
  "cat": "developer",
  "icon": "code",
  "match": [],
  "name": {
   "en": "Regex Escape",
   "ar": "تهريب Regex"
  },
  "desc": {
   "en": "Escape special characters to match literal text in a regex.",
   "ar": "هرّب الرموز الخاصة لتطابق نصاً حرفياً داخل تعبير نمطي."
  },
  "kw": {
   "en": "regex escape",
   "ar": "تهريب رموز"
  }
 },
 {
  "slug": "mac-address",
  "cat": "developer",
  "icon": "hash",
  "match": [],
  "name": {
   "en": "MAC Address Tools",
   "ar": "أدوات MAC Address"
  },
  "desc": {
   "en": "Validate and format a MAC address, or generate local random ones.",
   "ar": "تحقق من عنوان MAC ونسّقه، أو ولّد عناوين عشوائية محلية."
  },
  "kw": {
   "en": "mac address validate",
   "ar": "عنوان شبكة"
  }
 },
 {
  "slug": "char-frequency",
  "cat": "text",
  "icon": "list",
  "match": [],
  "name": {
   "en": "Character Frequency",
   "ar": "تكرار الأحرف"
  },
  "desc": {
   "en": "The most frequent characters in your text, with simple bars.",
   "ar": "أكثر الأحرف تكراراً في نصك مع رسم بياني بسيط."
  },
  "kw": {
   "en": "character frequency",
   "ar": "تكرار أحرف"
  }
 },
 {
  "slug": "remove-accents",
  "cat": "text",
  "icon": "text",
  "match": [],
  "name": {
   "en": "Remove Accents",
   "ar": "إزالة علامات التشكيل اللاتينية"
  },
  "desc": {
   "en": "Turn café into cafe by stripping Latin accents.",
   "ar": "حوّل café إلى cafe بإزالة العلامات عن الأحرف اللاتينية."
  },
  "kw": {
   "en": "accents diacritics remove",
   "ar": "علامات لاتيني"
  }
 },
 {
  "slug": "number-words",
  "cat": "text",
  "icon": "calc",
  "match": [],
  "name": {
   "en": "Number to English Words",
   "ar": "الأرقام بالكلمات الإنجليزية"
  },
  "desc": {
   "en": "Spell out any number up to billions in English words.",
   "ar": "حوّل أي رقم حتى المليارات إلى كلمات إنجليزية مكتوبة."
  },
  "kw": {
   "en": "number words spell",
   "ar": "رقم كلمات إنجليزي"
  }
 },
 {
  "slug": "sentence-tools",
  "cat": "text",
  "icon": "list",
  "match": [],
  "name": {
   "en": "Sentence Tools",
   "ar": "أدوات الجمل"
  },
  "desc": {
   "en": "Split text into numbered sentences, or join lines into one paragraph.",
   "ar": "قسّم النص إلى جمل مرقمة، أو ادمج الأسطر في فقرة واحدة."
  },
  "kw": {
   "en": "sentences split join",
   "ar": "جمل تقسيم دمج"
  }
 },
 {
  "slug": "duplicate-words",
  "cat": "text",
  "icon": "search",
  "match": [],
  "name": {
   "en": "Duplicate Words Finder",
   "ar": "الكلمات المكررة"
  },
  "desc": {
   "en": "Find repeated words in your text and how often each appears.",
   "ar": "اكتشف الكلمات المكررة في نصك وعدد مرات كل منها."
  },
  "kw": {
   "en": "duplicate repeated words",
   "ar": "كلمات مكررة"
  }
 },
 {
  "slug": "color-shades",
  "cat": "design",
  "icon": "palette",
  "match": [],
  "name": {
   "en": "Colour Shades & Tints",
   "ar": "درجات اللون"
  },
  "desc": {
   "en": "Lighter tints and darker shades of any colour — tap to copy.",
   "ar": "درجات أفتح وأغمق من أي لون، اضغط أي درجة لنسخها."
  },
  "kw": {
   "en": "shades tints color",
   "ar": "درجات لون أفتح أغمق"
  }
 },
 {
  "slug": "grid-generator",
  "cat": "design",
  "icon": "list",
  "match": [],
  "name": {
   "en": "CSS Grid Generator",
   "ar": "مولّد CSS Grid"
  },
  "desc": {
   "en": "A CSS grid with columns, rows and gaps — preview and code.",
   "ar": "شبكة CSS بأعمدة وصفوف وفجوات، بمعاينة وكود جاهز."
  },
  "kw": {
   "en": "css grid layout",
   "ar": "شبكة تخطيط"
  }
 },
 {
  "slug": "keyframes",
  "cat": "design",
  "icon": "refresh",
  "match": [],
  "name": {
   "en": "CSS Keyframes Generator",
   "ar": "مولّد حركة CSS"
  },
  "desc": {
   "en": "Fade, pulse or shake animations with copy-ready @keyframes.",
   "ar": "حركة ظهور أو نبض أو اهتزاز بكود @keyframes جاهز للنسخ."
  },
  "kw": {
   "en": "css animation keyframes",
   "ar": "حركة أنيميشن"
  }
 },
 {
  "slug": "clip-path",
  "cat": "design",
  "icon": "palette",
  "match": [],
  "name": {
   "en": "Clip Path Generator",
   "ar": "مولّد Clip Path"
  },
  "desc": {
   "en": "Clip an element into a triangle, circle or star with ready CSS.",
   "ar": "قصّ عنصراً بشكل مثلث أو دائرة أو نجمة بكود CSS جاهز."
  },
  "kw": {
   "en": "clip path shape",
   "ar": "قص شكل"
  }
 },
 {
  "slug": "glassmorphism",
  "cat": "design",
  "icon": "droplet",
  "match": [],
  "name": {
   "en": "Glassmorphism Generator",
   "ar": "مولّد الزجاجي Glass"
  },
  "desc": {
   "en": "Frosted-glass effect with blur, opacity and border, code included.",
   "ar": "تأثير زجاجي ضبابي بتمويه وشفافية وحدود، مع الكود."
  },
  "kw": {
   "en": "glass glassmorphism blur",
   "ar": "زجاجي ضبابي"
  }
 },
 {
  "slug": "gzip",
  "cat": "files",
  "icon": "folder",
  "match": [
   ".zip"
  ],
  "name": {
   "en": "GZIP Compress & Extract",
   "ar": "ضغط وفك GZIP"
  },
  "desc": {
   "en": "Compress any file to GZIP or extract one, in your browser.",
   "ar": "اضغط أي ملف بصيغة GZIP أو فكّ ملفاً مضغوطاً، داخل المتصفح."
  },
  "kw": {
   "en": "gzip compress decompress",
   "ar": "ضغط فك"
  }
 },
 {
  "slug": "hex-viewer",
  "cat": "files",
  "icon": "binary",
  "match": [
   ".txt",
   "text/plain"
  ],
  "name": {
   "en": "File Hex Viewer",
   "ar": "عارض Hex للملفات"
  },
  "desc": {
   "en": "View the first bytes of any file as hex with ASCII alongside.",
   "ar": "اعرض أول بايتات أي ملف بصيغة Hex مع النص المقابل."
  },
  "kw": {
   "en": "hex viewer bytes",
   "ar": "عرض بايتات"
  }
 },
 {
  "slug": "text-merge",
  "cat": "files",
  "icon": "fileText",
  "match": [],
  "name": {
   "en": "Merge Text Files",
   "ar": "دمج ملفات نصية"
  },
  "desc": {
   "en": "Merge several text files into one, in the order you pick.",
   "ar": "ادمج عدة ملفات نصية في ملف واحد بترتيب اختيارك."
  },
  "kw": {
   "en": "merge text files",
   "ar": "دمج ملفات نصية"
  }
 },
 {
  "slug": "file-split",
  "cat": "files",
  "icon": "swap",
  "match": [],
  "name": {
   "en": "Split & Join Files",
   "ar": "تقسيم ودمج الملفات"
  },
  "desc": {
   "en": "Split a large file into small parts, or join parts back together.",
   "ar": "قسّم ملفاً كبيراً إلى أجزاء صغيرة، أو ادمج الأجزاء من جديد."
  },
  "kw": {
   "en": "split join parts",
   "ar": "تقسيم دمج أجزاء"
  }
 },
 {
  "slug": "json-file",
  "cat": "files",
  "icon": "braces",
  "match": [
   ".json",
   "application/json"
  ],
  "name": {
   "en": "JSON File Formatter",
   "ar": "تنسيق ملف JSON"
  },
  "desc": {
   "en": "Drop a JSON file to format or minify it and download again.",
   "ar": "أفلت ملف JSON لتنسيقه أو تصغيره وتنزيله من جديد."
  },
  "kw": {
   "en": "json file format minify",
   "ar": "ملف تنسيق"
  }
 },
 {
  "slug": "byte-converter",
  "cat": "utilities",
  "icon": "database",
  "match": [],
  "name": {
   "en": "Data Size Converter",
   "ar": "محوّل أحجام البيانات"
  },
  "desc": {
   "en": "Convert between bytes, KB, MB, GB and beyond.",
   "ar": "حوّل بين البايت والكيلوبايت والميغابايت والغيغابايت وأكثر."
  },
  "kw": {
   "en": "bytes kb mb gb",
   "ar": "حجم بيانات بايت"
  }
 },
 {
  "slug": "ppi",
  "cat": "utilities",
  "icon": "ruler",
  "match": [],
  "name": {
   "en": "Screen PPI Calculator",
   "ar": "حاسبة كثافة الشاشة PPI"
  },
  "desc": {
   "en": "Your screen pixel density from its resolution and diagonal.",
   "ar": "كثافة بكسلات شاشتك من أبعادها وقطرها بالبوصة."
  },
  "kw": {
   "en": "ppi dpi screen density",
   "ar": "شاشة كثافة بكسل"
  }
 },
 {
  "slug": "fuel",
  "cat": "utilities",
  "icon": "calc",
  "match": [],
  "name": {
   "en": "Fuel Consumption",
   "ar": "حاسبة استهلاك الوقود"
  },
  "desc": {
   "en": "Fuel use per 100 km and trip cost from one fill-up.",
   "ar": "استهلاك سيارتك لكل 100 كم وتكلفة الرحلة من تعبئة واحدة."
  },
  "kw": {
   "en": "fuel consumption mpg",
   "ar": "وقود استهلاك بنزين"
  }
 },
 {
  "slug": "resistor",
  "cat": "utilities",
  "icon": "hash",
  "match": [],
  "name": {
   "en": "Resistor Colour Code",
   "ar": "حاسبة مقاومات الألوان"
  },
  "desc": {
   "en": "Resistance in ohms from its four colour bands.",
   "ar": "قيمة المقاومة بالأوم من ألوان أشرطتها الأربعة."
  },
  "kw": {
   "en": "resistor ohm color code",
   "ar": "مقاومة أوم ألوان"
  }
 },
 {
  "slug": "shoe-size",
  "cat": "utilities",
  "icon": "ruler",
  "match": [],
  "name": {
   "en": "Shoe Size Converter",
   "ar": "محوّل مقاسات الأحذية"
  },
  "desc": {
   "en": "Convert shoe sizes between EU, US, UK and centimetres.",
   "ar": "حوّل مقاس الحذاء بين الأوروبي والأمريكي والبريطاني والسنتيمتر."
  },
  "kw": {
   "en": "shoe size eu us uk",
   "ar": "مقاس حذاء"
  }
 },
 {
  "slug": "commission",
  "cat": "business",
  "icon": "percent",
  "match": [],
  "name": {
   "en": "Commission Calculator",
   "ar": "حاسبة العمولة"
  },
  "desc": {
   "en": "Your commission on sales, and what remains after it.",
   "ar": "عمولتك من المبيعات، وصافي ما يبقى بعدها للشركة."
  },
  "kw": {
   "en": "commission sales",
   "ar": "عمولة مبيعات"
  }
 },
 {
  "slug": "progressive-tax",
  "cat": "business",
  "icon": "calc",
  "match": [],
  "name": {
   "en": "Progressive Tax Calculator",
   "ar": "ضريبة دخل بشرائح"
  },
  "desc": {
   "en": "Tax in brackets you set, with the effective rate.",
   "ar": "ضريبة بشرائح تختار حدودها ونسبها، مع النسبة الفعلية."
  },
  "kw": {
   "en": "tax brackets income",
   "ar": "ضريبة شرائح دخل"
  }
 },
 {
  "slug": "savings-goal",
  "cat": "business",
  "icon": "briefcase",
  "match": [],
  "name": {
   "en": "Savings Goal Calculator",
   "ar": "هدف الادخار"
  },
  "desc": {
   "en": "How many months to reach your goal with monthly deposits.",
   "ar": "كم شهراً تحتاج لبلوغ هدفك بإيداع شهري وفائدة اختيارية."
  },
  "kw": {
   "en": "savings goal",
   "ar": "ادخار هدف توفير"
  }
 },
 {
  "slug": "unit-price",
  "cat": "business",
  "icon": "percent",
  "match": [],
  "name": {
   "en": "Unit Price Compare",
   "ar": "مقارنة سعر الوحدة"
  },
  "desc": {
   "en": "Which pack is cheaper? Compare price per gram or litre.",
   "ar": "أي عبوة أوفر؟ قارن سعر الغرام أو اللتر بين منتجين."
  },
  "kw": {
   "en": "unit price compare",
   "ar": "سعر وحدة مقارنة أوفر"
  }
 },
 {
  "slug": "overtime",
  "cat": "business",
  "icon": "clock",
  "match": [],
  "name": {
   "en": "Overtime Pay Calculator",
   "ar": "حاسبة العمل الإضافي"
  },
  "desc": {
   "en": "Overtime pay at your multiplier, plus total monthly pay.",
   "ar": "أجر ساعاتك الإضافية بمضاعف تختاره وإجمالي راتب الشهر."
  },
  "kw": {
   "en": "overtime pay hours",
   "ar": "عمل إضافي أجر ساعات"
  }
 },
 {
  "slug": "utm-builder",
  "cat": "social",
  "icon": "globe",
  "match": [],
  "name": {
   "en": "UTM Link Builder",
   "ar": "منشئ روابط UTM"
  },
  "desc": {
   "en": "Add UTM tracking parameters to your campaign link, error-free.",
   "ar": "أضف معاملات تتبع UTM لرابط حملتك دون أخطاء يدوية."
  },
  "kw": {
   "en": "utm campaign tracking link",
   "ar": "رابط حملة تتبع"
  }
 },
 {
  "slug": "og-tags",
  "cat": "social",
  "icon": "code",
  "match": [],
  "name": {
   "en": "Open Graph Tags",
   "ar": "مولّد وسوم Open Graph"
  },
  "desc": {
   "en": "Link-preview tags for Facebook and X, ready to paste.",
   "ar": "وسوم معاينة الرابط لفيسبوك وX جاهزة للصق في صفحتك."
  },
  "kw": {
   "en": "open graph og meta twitter",
   "ar": "وسوم معاينة رابط"
  }
 },
 {
  "slug": "bio-page",
  "cat": "social",
  "icon": "share",
  "match": [],
  "name": {
   "en": "Link-in-Bio Page",
   "ar": "صفحة روابط Bio"
  },
  "desc": {
   "en": "A simple personal links page downloaded as one HTML file.",
   "ar": "صفحة روابط شخصية بسيطة تُنزّل ملف HTML واحداً جاهزاً للنشر."
  },
  "kw": {
   "en": "bio links page",
   "ar": "صفحة روابط"
  }
 },
 {
  "slug": "social-sizes",
  "cat": "social",
  "icon": "ruler",
  "match": [],
  "name": {
   "en": "Social Image Sizes",
   "ar": "مقاسات صور التواصل"
  },
  "desc": {
   "en": "Image dimensions for Instagram, X, YouTube and more, with ratios.",
   "ar": "أبعاد صور إنستغرام وX ويوتيوب وغيرها مع نسبة العرض للارتفاع."
  },
  "kw": {
   "en": "image sizes instagram dimensions",
   "ar": "مقاسات صور أبعاد"
  }
 },
 {
  "slug": "quote-card",
  "cat": "social",
  "icon": "image",
  "match": [
   "image/"
  ],
  "name": {
   "en": "Quote Card Maker",
   "ar": "بطاقة اقتباس"
  },
  "desc": {
   "en": "Turn a quote into a tidy image in your colours, ready to post.",
   "ar": "حوّل اقتباساً إلى صورة أنيقة بألوانك، جاهزة للنشر."
  },
  "kw": {
   "en": "quote card image",
   "ar": "اقتباس بطاقة صورة"
  }
 },
 {
  "slug": "file-encrypt",
  "cat": "security",
  "icon": "shield",
  "match": [],
  "name": {
   "en": "Encrypt File with Password",
   "ar": "تشفير ملف بكلمة مرور"
  },
  "desc": {
   "en": "Encrypt any file with AES-GCM and a password; decrypt it here later.",
   "ar": "شفّر أي ملف AES-GCM بكلمة مرور، وفكّه لاحقاً بنفس الأداة."
  },
  "kw": {
   "en": "encrypt file aes password",
   "ar": "تشفير ملف كلمة مرور"
  }
 },
 {
  "slug": "iban",
  "cat": "security",
  "icon": "check",
  "match": [],
  "name": {
   "en": "IBAN Validator",
   "ar": "التحقق من IBAN"
  },
  "desc": {
   "en": "Check an IBAN is valid and format it in groups of four.",
   "ar": "تحقق من صحة رقم IBAN ونسّقه بمجموعات من أربعة."
  },
  "kw": {
   "en": "iban bank validate",
   "ar": "حساب بنك تحقق"
  }
 },
 {
  "slug": "luhn",
  "cat": "security",
  "icon": "check",
  "match": [],
  "name": {
   "en": "Card Number Luhn Check",
   "ar": "التحقق من رقم بطاقة Luhn"
  },
  "desc": {
   "en": "Check a card number with the Luhn algorithm, fully locally.",
   "ar": "تحقق من رقم بطاقة بخوارزمية Luhn محلياً دون إرساله لأي مكان."
  },
  "kw": {
   "en": "luhn card validate",
   "ar": "بطاقة تحقق رقم"
  }
 },
 {
  "slug": "password-audit",
  "cat": "security",
  "icon": "shield",
  "match": [],
  "name": {
   "en": "Password Audit",
   "ar": "تدقيق كلمة المرور"
  },
  "desc": {
   "en": "Spot weak patterns in your password: repeats, sequences, common words.",
   "ar": "اكتشف الأنماط الضعيفة في كلمة مرورك: تكرار وتسلسل وكلمات شائعة."
  },
  "kw": {
   "en": "password audit weak",
   "ar": "تدقيق كلمة مرور ضعيفة"
  }
 },
 {
  "slug": "api-key",
  "cat": "security",
  "icon": "key",
  "match": [],
  "name": {
   "en": "API Key Generator",
   "ar": "مولّد مفاتيح API"
  },
  "desc": {
   "en": "Secure random API keys with your prefix and length, in a batch.",
   "ar": "مفاتيح API عشوائية آمنة ببادئة وطول تختارهما، دفعة واحدة."
  },
  "kw": {
   "en": "api key token secret",
   "ar": "مفتاح رمز سري"
  }
 },
 {
  "slug": "audio-info",
  "cat": "media",
  "icon": "music",
  "match": [
   "audio/"
  ],
  "name": {
   "en": "Audio File Info",
   "ar": "معلومات ملف صوتي"
  },
  "desc": {
   "en": "Duration, channels, sample rate and size of an audio file.",
   "ar": "مدة الملف الصوتي وقنواته ومعدل عيناته وحجمه."
  },
  "kw": {
   "en": "audio info duration",
   "ar": "معلومات صوت مدة"
  }
 },
 {
  "slug": "video-info",
  "cat": "media",
  "icon": "image",
  "match": [
   "video/"
  ],
  "name": {
   "en": "Video File Info",
   "ar": "معلومات ملف فيديو"
  },
  "desc": {
   "en": "Video dimensions, duration, ratio and size — never uploaded.",
   "ar": "أبعاد الفيديو ومدته ونسبة عرضه وحجمه دون رفعه لأي خادم."
  },
  "kw": {
   "en": "video info duration",
   "ar": "معلومات فيديو أبعاد"
  }
 },
 {
  "slug": "bpm-delay",
  "cat": "media",
  "icon": "timer",
  "match": [
   "audio/"
  ],
  "name": {
   "en": "BPM Delay Calculator",
   "ar": "حاسبة تأخير BPM"
  },
  "desc": {
   "en": "Delay times in milliseconds synced to your song tempo.",
   "ar": "أزمنة الديلاي بالملي ثانية متزامنة مع إيقاع أغنيتك."
  },
  "kw": {
   "en": "bpm delay ms",
   "ar": "ديلاي إيقاع زمن"
  }
 },
 {
  "slug": "chord-notes",
  "cat": "media",
  "icon": "music",
  "match": [],
  "name": {
   "en": "Chord Notes Finder",
   "ar": "نغمات الأكورد"
  },
  "desc": {
   "en": "The notes of any chord, playable instantly in one tap.",
   "ar": "نغمات أي أكورد موسيقي مع سماعها فوراً بضغطة واحدة."
  },
  "kw": {
   "en": "chord notes music",
   "ar": "أكورد نغمات موسيقى"
  }
 },
 {
  "slug": "image-pixelate",
  "cat": "images",
  "icon": "image",
  "match": [
   "image/"
  ],
  "name": {
   "en": "Pixelate Image",
   "ar": "بكسلة الصور"
  },
  "desc": {
   "en": "Turn an image into large pixels at your chosen size — hide detail or make art.",
   "ar": "حوّل الصورة إلى بكسلات كبيرة بدرجة تختارها، لإخفاء التفاصيل أو لأثر فني."
  },
  "kw": {
   "en": "pixelate mosaic blur",
   "ar": "بكسلة موزاييك إخفاء"
  }
 },
 {
  "slug": "image-duotone",
  "cat": "images",
  "icon": "palette",
  "match": [
   "audio/"
  ],
  "name": {
   "en": "Duotone Image",
   "ar": "ثنائية اللون للصور"
  },
  "desc": {
   "en": "Colour an image with just two tones: one for shadows, one for highlights.",
   "ar": "لوّن الصورة بلونين فقط: لون للظلال ولون للإضاءة، بقوة تتحكم بها."
  },
  "kw": {
   "en": "duotone two color",
   "ar": "ثنائي لون صورة"
  }
 },
 {
  "slug": "image-collage",
  "cat": "images",
  "icon": "image",
  "match": [
   "image/"
  ],
  "name": {
   "en": "Photo Collage",
   "ar": "تجميع صور (كولاج)"
  },
  "desc": {
   "en": "Combine several photos into one grid with your columns, gaps and background.",
   "ar": "اجمع عدة صور في شبكة واحدة بأعمدة وفجوات ولون خلفية تختارها."
  },
  "kw": {
   "en": "collage grid photos",
   "ar": "كولاج تجميع صور شبكة"
  }
 },
 {
  "slug": "image-caption",
  "cat": "images",
  "icon": "text",
  "match": [
   "image/"
  ],
  "name": {
   "en": "Image Caption Bar",
   "ar": "شريط نص على صورة"
  },
  "desc": {
   "en": "Add a caption bar above or below an image in colours you choose.",
   "ar": "أضف شريطاً نصياً أعلى الصورة أو أسفلها بلونين تختارهما."
  },
  "kw": {
   "en": "caption text bar",
   "ar": "شريط نص صورة تعليق"
  }
 },
 {
  "slug": "image-channels",
  "cat": "images",
  "icon": "convert",
  "match": [
   "image/"
  ],
  "name": {
   "en": "RGB Channel Swap",
   "ar": "تبديل قنوات الألوان"
  },
  "desc": {
   "en": "Swap the red, green and blue channels of an image for a surreal tint.",
   "ar": "بدّل قنوات الأحمر والأخضر والأزرق في الصورة لأثر لوني غريب."
  },
  "kw": {
   "en": "rgb channels swap",
   "ar": "قنوات ألوان تبديل"
  }
 },
 {
  "slug": "pdf-reorder",
  "cat": "pdf",
  "icon": "list",
  "match": [
   ".pdf",
   "application/pdf"
  ],
  "name": {
   "en": "Reorder PDF Pages",
   "ar": "إعادة ترتيب صفحات PDF"
  },
  "desc": {
   "en": "Put PDF pages in exactly the order you type, like 3, 1, 2.",
   "ar": "رتّب صفحات PDF بالترتيب الذي تكتبه، مثل 3, 1, 2."
  },
  "kw": {
   "en": "pdf reorder pages",
   "ar": "ترتيب صفحات"
  }
 },
 {
  "slug": "pdf-duplicate",
  "cat": "pdf",
  "icon": "fileText",
  "match": [
   ".pdf",
   "application/pdf"
  ],
  "name": {
   "en": "Duplicate PDF Pages",
   "ar": "تكرار صفحات PDF"
  },
  "desc": {
   "en": "Repeat chosen pages, or every page, several times inside the file.",
   "ar": "كرّر صفحات محددة أو كل الصفحات عدة مرات داخل الملف نفسه."
  },
  "kw": {
   "en": "pdf duplicate repeat pages",
   "ar": "تكرار صفحات"
  }
 },
 {
  "slug": "pdf-odd-even",
  "cat": "pdf",
  "icon": "list",
  "match": [
   ".pdf",
   "application/pdf"
  ],
  "name": {
   "en": "Extract Odd / Even PDF Pages",
   "ar": "استخراج الصفحات الفردية أو الزوجية"
  },
  "desc": {
   "en": "Pull out only the odd pages or only the even pages into a new file.",
   "ar": "استخرج الصفحات الفردية فقط أو الزوجية فقط إلى ملف جديد."
  },
  "kw": {
   "en": "pdf odd even extract",
   "ar": "فردي زوجي صفحات"
  }
 },
 {
  "slug": "pdf-create-blank",
  "cat": "pdf",
  "icon": "fileText",
  "match": [
   ".pdf",
   "application/pdf"
  ],
  "name": {
   "en": "Create Blank PDF",
   "ar": "إنشاء PDF فارغ"
  },
  "desc": {
   "en": "Create a blank PDF with your page count, size and orientation.",
   "ar": "أنشئ ملف PDF فارغاً بعدد صفحات وحجم واتجاه تختاره."
  },
  "kw": {
   "en": "pdf blank create empty",
   "ar": "إنشاء فارغ صفحات"
  }
 },
 {
  "slug": "text-to-pdf",
  "cat": "pdf",
  "icon": "fileText",
  "match": [
   ".pdf",
   "application/pdf"
  ],
  "name": {
   "en": "Text to PDF",
   "ar": "نص إلى PDF"
  },
  "desc": {
   "en": "Turn Latin text into a PDF, paginated automatically.",
   "ar": "حوّل نصاً لاتينياً إلى ملف PDF مرقّم الصفحات تلقائياً."
  },
  "kw": {
   "en": "text pdf create",
   "ar": "نص تحويل إنشاء"
  }
 },
 {
  "slug": "tsv-csv",
  "cat": "data",
  "icon": "database",
  "match": [
   ".csv",
   "text/csv"
  ],
  "name": {
   "en": "TSV ⇄ CSV",
   "ar": "TSV إلى CSV والعكس"
  },
  "desc": {
   "en": "Convert tables between tab-separated and comma-separated, correctly quoted.",
   "ar": "حوّل الجداول بين الفاصل Tab والفاصلة، مع اقتباس صحيح للخلايا."
  },
  "kw": {
   "en": "tsv csv tab convert",
   "ar": "جدول تحويل"
  }
 },
 {
  "slug": "json-flatten",
  "cat": "data",
  "icon": "braces",
  "match": [
   ".json",
   "application/json"
  ],
  "name": {
   "en": "JSON Flatten / Unflatten",
   "ar": "تسطيح JSON وفكّه"
  },
  "desc": {
   "en": "Flatten nested JSON into dotted keys, or rebuild it from those keys.",
   "ar": "سطّح JSON المتداخل إلى مفاتيح نقطية، أو أعد بناءه من المفاتيح."
  },
  "kw": {
   "en": "json flatten nested",
   "ar": "تسطيح متداخل مفاتيح"
  }
 },
 {
  "slug": "csv-stats",
  "cat": "data",
  "icon": "calc",
  "match": [
   ".csv",
   "text/csv"
  ],
  "name": {
   "en": "CSV Column Statistics",
   "ar": "إحصائيات أعمدة CSV"
  },
  "desc": {
   "en": "Sum, average, minimum and maximum for every numeric CSV column.",
   "ar": "مجموع ومتوسط وأصغر وأكبر قيمة لكل عمود رقمي في جدول CSV."
  },
  "kw": {
   "en": "csv statistics column",
   "ar": "إحصائيات أعمدة متوسط"
  }
 },
 {
  "slug": "csv-dedupe",
  "cat": "data",
  "icon": "list",
  "match": [
   ".csv",
   "text/csv"
  ],
  "name": {
   "en": "Remove Duplicate CSV Rows",
   "ar": "حذف صفوف CSV المكررة"
  },
  "desc": {
   "en": "Drop duplicate CSV rows, keeping the header and first occurrence.",
   "ar": "احذف الصفوف المكررة من جدول CSV مع إبقاء الترويسة وأول ظهور."
  },
  "kw": {
   "en": "csv duplicate rows",
   "ar": "مكررة صفوف حذف"
  }
 },
 {
  "slug": "ndjson",
  "cat": "data",
  "icon": "database",
  "match": [
   ".json",
   "application/json"
  ],
  "name": {
   "en": "NDJSON ⇄ JSON",
   "ar": "NDJSON إلى JSON والعكس"
  },
  "desc": {
   "en": "Convert between newline-delimited JSON and a single JSON array.",
   "ar": "حوّل بين سطور JSON المتتالية ومصفوفة JSON واحدة."
  },
  "kw": {
   "en": "ndjson json lines",
   "ar": "سطور مصفوفة"
  }
 },
 {
  "slug": "css-specificity",
  "cat": "developer",
  "icon": "code",
  "match": [],
  "name": {
   "en": "CSS Specificity Calculator",
   "ar": "حاسبة خصوصية CSS"
  },
  "desc": {
   "en": "Score any CSS selector: IDs, classes and elements.",
   "ar": "احسب وزن أي محدّد CSS: المعرفات والأصناف والعناصر."
  },
  "kw": {
   "en": "css specificity selector",
   "ar": "خصوصية محدد وزن"
  }
 },
 {
  "slug": "jwt-builder",
  "cat": "developer",
  "icon": "key",
  "match": [],
  "name": {
   "en": "JWT Builder (HS256)",
   "ar": "بناء وتوقيع JWT"
  },
  "desc": {
   "en": "Build a JWT and sign it with HS256 using your secret, fully on-device.",
   "ar": "ابنِ رمز JWT ووقّعه بـ HS256 بمفتاحك، كلياً على جهازك."
  },
  "kw": {
   "en": "jwt sign hs256 builder",
   "ar": "توقيع بناء رمز"
  }
 },
 {
  "slug": "curl-builder",
  "cat": "developer",
  "icon": "code",
  "match": [],
  "name": {
   "en": "cURL Command Builder",
   "ar": "مولّد أوامر cURL"
  },
  "desc": {
   "en": "Build a cURL command from method, URL, headers and body.",
   "ar": "ابنِ أمر cURL من الطريقة والرابط والترويسات والجسم."
  },
  "kw": {
   "en": "curl command http api",
   "ar": "أمر طلب"
  }
 },
 {
  "slug": "cron-builder",
  "cat": "developer",
  "icon": "clock",
  "match": [],
  "name": {
   "en": "Cron Expression Builder",
   "ar": "بناء تعبير Cron"
  },
  "desc": {
   "en": "Build a cron expression from its five fields, each explained.",
   "ar": "ابنِ تعبير Cron من حقوله الخمسة مع شرح كل حقل."
  },
  "kw": {
   "en": "cron builder schedule",
   "ar": "بناء جدولة تعبير"
  }
 },
 {
  "slug": "sql-in",
  "cat": "developer",
  "icon": "database",
  "match": [],
  "name": {
   "en": "SQL IN List Builder",
   "ar": "مولّد قائمة SQL IN"
  },
  "desc": {
   "en": "Turn a list of values into a ready-to-paste SQL IN clause.",
   "ar": "حوّل قائمة قيم إلى عبارة IN جاهزة للصق في استعلام SQL."
  },
  "kw": {
   "en": "sql in list values",
   "ar": "قائمة قيم استعلام"
  }
 },
 {
  "slug": "strip-html",
  "cat": "text",
  "icon": "code",
  "match": [],
  "name": {
   "en": "Strip HTML Tags",
   "ar": "استخراج النص من HTML"
  },
  "desc": {
   "en": "Extract readable text from HTML code, or list the links inside it.",
   "ar": "استخرج النص المقروء من كود HTML، أو قائمة الروابط التي فيه."
  },
  "kw": {
   "en": "html strip tags text",
   "ar": "استخراج نص وسوم روابط"
  }
 },
 {
  "slug": "readability",
  "cat": "text",
  "icon": "fileText",
  "match": [],
  "name": {
   "en": "Readability Score",
   "ar": "قابلية قراءة النص الإنجليزي"
  },
  "desc": {
   "en": "Flesch reading-ease for English text, with syllable and sentence counts.",
   "ar": "درجة Flesch لسهولة قراءة النص الإنجليزي مع عدد المقاطع والجمل."
  },
  "kw": {
   "en": "readability flesch reading",
   "ar": "قراءة سهولة نص"
  }
 },
 {
  "slug": "text-summary",
  "cat": "text",
  "icon": "list",
  "match": [],
  "name": {
   "en": "Extractive Text Summary",
   "ar": "تلخيص النص استخراجياً"
  },
  "desc": {
   "en": "Summarise long text by picking its most important original sentences.",
   "ar": "لخّص نصاً طويلاً باختيار أهم جمله الأصلية كما هي، دون إعادة صياغة."
  },
  "kw": {
   "en": "summary summarize",
   "ar": "تلخيص ملخص جمل"
  }
 },
 {
  "slug": "leet-speak",
  "cat": "text",
  "icon": "caseIcon",
  "match": [],
  "name": {
   "en": "Leet Speak Converter",
   "ar": "نص Leet"
  },
  "desc": {
   "en": "Convert English text to leet speak with numbers and symbols, and back.",
   "ar": "حوّل النص الإنجليزي إلى أسلوب Leet بالأرقام والرموز والعكس."
  },
  "kw": {
   "en": "leet speak converter",
   "ar": "تحويل رموز أرقام"
  }
 },
 {
  "slug": "punctuation-remover",
  "cat": "text",
  "icon": "text",
  "match": [],
  "name": {
   "en": "Remove Punctuation & More",
   "ar": "حذف الترقيم والأرقام والإيموجي"
  },
  "desc": {
   "en": "Remove punctuation, numbers or emoji from text — your choice.",
   "ar": "احذف علامات الترقيم أو الأرقام أو الإيموجي من النص بخيارات تختارها."
  },
  "kw": {
   "en": "punctuation remove emoji",
   "ar": "ترقيم حذف أرقام"
  }
 },
 {
  "slug": "neumorphism",
  "cat": "design",
  "icon": "palette",
  "match": [],
  "name": {
   "en": "Neumorphism Generator",
   "ar": "مولّد Neumorphism"
  },
  "desc": {
   "en": "Soft raised and inset neumorphic shadows with ready CSS.",
   "ar": "ظلال ناعمة بارزة وغائرة بأسلوب Neumorphism مع كود CSS جاهز."
  },
  "kw": {
   "en": "neumorphism soft shadow css",
   "ar": "ظل ناعم"
  }
 },
 {
  "slug": "type-scale",
  "cat": "design",
  "icon": "text",
  "match": [],
  "name": {
   "en": "Type Scale Generator",
   "ar": "سلّم أحجام الخطوط"
  },
  "desc": {
   "en": "A harmonious font-size scale from a mathematical ratio, as CSS variables.",
   "ar": "سلّم أحجام خطوط متناسق بنسبة رياضية، مع متغيرات CSS للنسخ."
  },
  "kw": {
   "en": "type scale font size",
   "ar": "سلّم خطوط أحجام"
  }
 },
 {
  "slug": "css-transform",
  "cat": "design",
  "icon": "convert",
  "match": [],
  "name": {
   "en": "CSS Transform Generator",
   "ar": "مولّد تحويلات CSS"
  },
  "desc": {
   "en": "Rotate, scale, skew and translate with live preview and ready CSS.",
   "ar": "تدوير وتكبير وإمالة وإزاحة بمعاينة حية وكود CSS جاهز."
  },
  "kw": {
   "en": "css transform rotate scale",
   "ar": "تحويل تدوير"
  }
 },
 {
  "slug": "css-transition",
  "cat": "design",
  "icon": "refresh",
  "match": [],
  "name": {
   "en": "CSS Transition Generator",
   "ar": "مولّد انتقالات CSS"
  },
  "desc": {
   "en": "A CSS transition with your duration and easing — hover the preview to try it.",
   "ar": "انتقال CSS بمدة وتسارع تختارهما، جرّبه بتمرير المؤشر فوق المعاينة."
  },
  "kw": {
   "en": "css transition easing animation",
   "ar": "انتقال حركة"
  }
 },
 {
  "slug": "css-cursor",
  "cat": "design",
  "icon": "search",
  "match": [],
  "name": {
   "en": "CSS Cursor Gallery",
   "ar": "معرض مؤشرات CSS"
  },
  "desc": {
   "en": "Try every CSS cursor value over the preview and copy the code.",
   "ar": "جرّب كل قيم مؤشر CSS فوق المعاينة وانسخ الكود بضغطة."
  },
  "kw": {
   "en": "css cursor pointer",
   "ar": "مؤشر فأرة"
  }
 },
 {
  "slug": "multi-file-hash",
  "cat": "files",
  "icon": "hash",
  "match": [
   ".txt",
   "text/plain"
  ],
  "name": {
   "en": "Hash Multiple Files",
   "ar": "بصمات عدة ملفات"
  },
  "desc": {
   "en": "SHA-256 hashes for many files at once, with a downloadable report.",
   "ar": "بصمة SHA-256 لعدة ملفات دفعة واحدة مع تقرير قابل للتنزيل."
  },
  "kw": {
   "en": "hash files sha256",
   "ar": "بصمات ملفات تقرير"
  }
 },
 {
  "slug": "folder-analyzer",
  "cat": "files",
  "icon": "folder",
  "match": [],
  "name": {
   "en": "Folder & Files Analyzer",
   "ar": "تحليل مجلد وملفات"
  },
  "desc": {
   "en": "File count, total size and breakdown by extension — nothing uploaded.",
   "ar": "عدد الملفات وحجمها الكلي وتوزيعها حسب الامتداد، دون رفع أي شيء."
  },
  "kw": {
   "en": "folder analyze size",
   "ar": "مجلد تحليل حجم امتداد"
  }
 },
 {
  "slug": "encoding-converter",
  "cat": "files",
  "icon": "convert",
  "match": [
   ".txt",
   "text/plain"
  ],
  "name": {
   "en": "Text Encoding Converter",
   "ar": "محوّل ترميز الملفات النصية"
  },
  "desc": {
   "en": "Read a file in a legacy encoding like Windows-1256 and download clean UTF-8.",
   "ar": "اقرأ ملفاً بترميز قديم مثل Windows-1256 ونزّله UTF-8 سليماً."
  },
  "kw": {
   "en": "encoding utf8 windows-1256",
   "ar": "ترميز عربي ملف"
  }
 },
 {
  "slug": "line-endings",
  "cat": "files",
  "icon": "list",
  "match": [],
  "name": {
   "en": "Line Ending Converter",
   "ar": "محوّل نهايات الأسطر"
  },
  "desc": {
   "en": "Convert line endings between CRLF, LF and CR, then download.",
   "ar": "حوّل نهايات الأسطر بين CRLF وLF وCR ونزّل النتيجة ملفاً."
  },
  "kw": {
   "en": "crlf lf line endings",
   "ar": "نهايات أسطر تحويل"
  }
 },
 {
  "slug": "test-file",
  "cat": "files",
  "icon": "fileText",
  "match": [],
  "name": {
   "en": "Test File Generator",
   "ar": "مولّد ملف اختبار بحجم محدد"
  },
  "desc": {
   "en": "Create a file of an exact size to test uploads, speed and storage.",
   "ar": "أنشئ ملفاً بحجم دقيق تختاره لاختبار الرفع والسرعة والمساحة."
  },
  "kw": {
   "en": "test file size generate",
   "ar": "ملف اختبار حجم"
  }
 },
 {
  "slug": "cooking-converter",
  "cat": "utilities",
  "icon": "ruler",
  "match": [],
  "name": {
   "en": "Cooking Measure Converter",
   "ar": "محوّل مقادير الطبخ"
  },
  "desc": {
   "en": "Convert cups, spoons, millilitres and fluid ounces for cooking.",
   "ar": "حوّل بين الكوب والملعقة والمليلتر وأونصة السوائل في المطبخ."
  },
  "kw": {
   "en": "cooking cup tablespoon",
   "ar": "طبخ كوب ملعقة مقادير"
  }
 },
 {
  "slug": "electricity-cost",
  "cat": "utilities",
  "icon": "calc",
  "match": [],
  "name": {
   "en": "Electricity Cost Calculator",
   "ar": "حاسبة استهلاك الكهرباء"
  },
  "desc": {
   "en": "Running cost per day, month and year from watts and your kWh price.",
   "ar": "كلفة تشغيل أي جهاز باليوم والشهر والسنة من واطه وسعر الكيلوواط."
  },
  "kw": {
   "en": "electricity watts cost",
   "ar": "كهرباء استهلاك واط كلفة"
  }
 },
 {
  "slug": "countdown-date",
  "cat": "utilities",
  "icon": "timer",
  "match": [],
  "name": {
   "en": "Countdown to a Date",
   "ar": "عدّ تنازلي لتاريخ"
  },
  "desc": {
   "en": "A live countdown in days, hours, minutes and seconds to your date.",
   "ar": "عدّ حي بالأيام والساعات والدقائق والثواني حتى موعد تختاره."
  },
  "kw": {
   "en": "countdown date event",
   "ar": "عد تنازلي تاريخ موعد"
  }
 },
 {
  "slug": "grade-calculator",
  "cat": "utilities",
  "icon": "calc",
  "match": [],
  "name": {
   "en": "Grade Calculator",
   "ar": "حاسبة المعدل والدرجات"
  },
  "desc": {
   "en": "Weighted average from your scores and weights, with letter grade.",
   "ar": "معدل موزون من درجاتك وأوزانها مع التقدير الحرفي وأعلى وأدنى درجة."
  },
  "kw": {
   "en": "grade gpa average",
   "ar": "معدل درجات تقدير"
  }
 },
 {
  "slug": "pace-calculator",
  "cat": "utilities",
  "icon": "timer",
  "match": [],
  "name": {
   "en": "Running Pace Calculator",
   "ar": "حاسبة إيقاع الجري"
  },
  "desc": {
   "en": "Your pace per kilometre, speed, and projected times for known distances.",
   "ar": "إيقاعك بالدقيقة لكل كيلومتر وسرعتك وزمنك المتوقع لمسافات معروفة."
  },
  "kw": {
   "en": "running pace speed",
   "ar": "جري إيقاع سرعة"
  }
 },
 {
  "slug": "debt-payoff",
  "cat": "business",
  "icon": "briefcase",
  "match": [],
  "name": {
   "en": "Debt Payoff Calculator",
   "ar": "حاسبة سداد الدين"
  },
  "desc": {
   "en": "Months to clear a debt with interest, and the total interest paid.",
   "ar": "كم شهراً لسداد دين بفائدة، وإجمالي الفائدة التي ستدفعها."
  },
  "kw": {
   "en": "debt payoff interest",
   "ar": "دين سداد فائدة"
  }
 },
 {
  "slug": "emergency-fund",
  "cat": "business",
  "icon": "briefcase",
  "match": [],
  "name": {
   "en": "Emergency Fund Planner",
   "ar": "صندوق الطوارئ"
  },
  "desc": {
   "en": "Your emergency-fund target from monthly expenses, and time to reach it.",
   "ar": "هدف صندوق الطوارئ من مصاريفك الشهرية وكم يلزمك للوصول إليه."
  },
  "kw": {
   "en": "emergency fund savings",
   "ar": "طوارئ صندوق ادخار"
  }
 },
 {
  "slug": "subscription-cost",
  "cat": "business",
  "icon": "calc",
  "match": [],
  "name": {
   "en": "Subscription Cost Calculator",
   "ar": "كلفة الاشتراكات"
  },
  "desc": {
   "en": "Monthly versus yearly subscription cost over the years, plus per-day cost.",
   "ar": "كلفة اشتراك شهري مقابل سنوي عبر السنوات، وكلفته اليومية."
  },
  "kw": {
   "en": "subscription monthly yearly",
   "ar": "اشتراك شهري سنوي كلفة"
  }
 },
 {
  "slug": "sales-target",
  "cat": "business",
  "icon": "briefcase",
  "match": [],
  "name": {
   "en": "Sales Target Calculator",
   "ar": "هدف المبيعات والعملاء"
  },
  "desc": {
   "en": "Deals and leads you need to hit your revenue goal.",
   "ar": "كم صفقة وكم عميلاً محتملاً تحتاج لتحقيق هدف إيرادك."
  },
  "kw": {
   "en": "sales target leads deals",
   "ar": "مبيعات هدف عملاء صفقات"
  }
 },
 {
  "slug": "reorder-point",
  "cat": "business",
  "icon": "list",
  "match": [],
  "name": {
   "en": "Inventory Reorder Point",
   "ar": "نقطة إعادة طلب المخزون"
  },
  "desc": {
   "en": "When to reorder stock from daily usage, lead time and safety stock.",
   "ar": "متى تطلب مخزوناً جديداً من استهلاكك اليومي ومدة التوريد ومخزون الأمان."
  },
  "kw": {
   "en": "inventory reorder stock",
   "ar": "مخزون إعادة طلب نقطة"
  }
 },
 {
  "slug": "whatsapp-link",
  "cat": "social",
  "icon": "share",
  "match": [],
  "name": {
   "en": "WhatsApp Link Generator",
   "ar": "مولّد رابط واتساب"
  },
  "desc": {
   "en": "A wa.me link with your number and a ready message, to copy or open.",
   "ar": "رابط wa.me برقمك ورسالة جاهزة، للنسخ أو الفتح مباشرة."
  },
  "kw": {
   "en": "whatsapp wa.me link",
   "ar": "واتساب رابط رسالة"
  }
 },
 {
  "slug": "youtube-timestamp",
  "cat": "social",
  "icon": "share",
  "match": [],
  "name": {
   "en": "YouTube Timestamp Link",
   "ar": "رابط يوتيوب بلحظة محددة"
  },
  "desc": {
   "en": "A YouTube link that starts at the minute and second you choose.",
   "ar": "رابط يوتيوب يبدأ من الدقيقة والثانية التي تختارها."
  },
  "kw": {
   "en": "youtube timestamp time",
   "ar": "يوتيوب لحظة وقت رابط"
  }
 },
 {
  "slug": "thread-splitter",
  "cat": "social",
  "icon": "list",
  "match": [],
  "name": {
   "en": "Thread Splitter",
   "ar": "تقسيم نص إلى سلسلة منشورات"
  },
  "desc": {
   "en": "Split long text into numbered posts at your character limit.",
   "ar": "قسّم نصاً طويلاً إلى منشورات مرقّمة بحد أحرف تختاره."
  },
  "kw": {
   "en": "thread posts split",
   "ar": "سلسلة منشورات تقسيم"
  }
 },
 {
  "slug": "email-signature",
  "cat": "social",
  "icon": "fileText",
  "match": [],
  "name": {
   "en": "Email Signature Generator",
   "ar": "مولّد توقيع البريد"
  },
  "desc": {
   "en": "A tidy HTML email signature with live preview — copy or download it.",
   "ar": "توقيع بريد HTML أنيق بمعاينة حية، انسخ الكود أو نزّله ملفاً."
  },
  "kw": {
   "en": "email signature html",
   "ar": "توقيع بريد"
  }
 },
 {
  "slug": "telegram-share",
  "cat": "social",
  "icon": "share",
  "match": [],
  "name": {
   "en": "Telegram Share Link",
   "ar": "رابط مشاركة تيليغرام"
  },
  "desc": {
   "en": "A Telegram share link for any page, with your accompanying text.",
   "ar": "رابط مشاركة تيليغرام لأي صفحة مع نص مرافق تختاره."
  },
  "kw": {
   "en": "telegram share link",
   "ar": "تيليغرام مشاركة رابط"
  }
 },
 {
  "slug": "rsa-keygen",
  "cat": "security",
  "icon": "key",
  "match": [],
  "name": {
   "en": "RSA Key Pair Generator",
   "ar": "مولّد مفاتيح RSA"
  },
  "desc": {
   "en": "An RSA key pair in PEM format, generated on your device and never leaving it.",
   "ar": "زوج مفاتيح RSA بصيغة PEM يُولّد على جهازك ولا يغادره."
  },
  "kw": {
   "en": "rsa key pair pem",
   "ar": "مفاتيح توليد"
  }
 },
 {
  "slug": "hmac",
  "cat": "security",
  "icon": "shield",
  "match": [],
  "name": {
   "en": "HMAC Generator",
   "ar": "مولّد HMAC"
  },
  "desc": {
   "en": "An HMAC of your message and key, in hex and Base64.",
   "ar": "بصمة HMAC برسالتك ومفتاحك، بصيغتي Hex وBase64."
  },
  "kw": {
   "en": "hmac sha256 signature",
   "ar": "بصمة مفتاح"
  }
 },
 {
  "slug": "backup-codes",
  "cat": "security",
  "icon": "list",
  "match": [],
  "name": {
   "en": "Backup Codes Generator",
   "ar": "رموز احتياطية للتحقق"
  },
  "desc": {
   "en": "Random two-factor recovery codes — copy or download and store on paper.",
   "ar": "رموز استرداد عشوائية للتحقق بخطوتين، انسخها أو نزّلها واحفظها ورقياً."
  },
  "kw": {
   "en": "backup codes recovery 2fa",
   "ar": "رموز احتياطية استرداد"
  }
 },
 {
  "slug": "entropy-calculator",
  "cat": "security",
  "icon": "shield",
  "match": [],
  "name": {
   "en": "Password Entropy Calculator",
   "ar": "حاسبة إنتروبيا كلمة المرور"
  },
  "desc": {
   "en": "Password strength in bits, total combinations and estimated crack time.",
   "ar": "قوة كلمة المرور بالبتات وعدد الاحتمالات وزمن الكسر التقديري."
  },
  "kw": {
   "en": "entropy bits password",
   "ar": "إنتروبيا قوة بتات"
  }
 },
 {
  "slug": "random-bytes",
  "cat": "security",
  "icon": "dice",
  "match": [],
  "name": {
   "en": "Secure Random Bytes",
   "ar": "مولّد بايتات عشوائية آمنة"
  },
  "desc": {
   "en": "Random bytes from the browser secure generator as hex, Base64 and Base32.",
   "ar": "بايتات عشوائية من مولّد المتصفح الآمن بصيغ Hex وBase64 وBase32."
  },
  "kw": {
   "en": "random bytes hex base32",
   "ar": "عشوائي بايتات"
  }
 },
 {
  "slug": "webcam-snapshot",
  "cat": "media",
  "icon": "image",
  "match": [],
  "name": {
   "en": "Webcam Snapshot",
   "ar": "لقطة من الكاميرا"
  },
  "desc": {
   "en": "Take a photo with your device camera and download it as PNG.",
   "ar": "التقط صورة من كاميرا جهازك ونزّلها PNG، دون رفع أي شيء."
  },
  "kw": {
   "en": "webcam camera snapshot",
   "ar": "كاميرا لقطة صورة"
  }
 },
 {
  "slug": "audio-waveform",
  "cat": "media",
  "icon": "music",
  "match": [
   "audio/"
  ],
  "name": {
   "en": "Audio Waveform Viewer",
   "ar": "شكل موجة الصوت"
  },
  "desc": {
   "en": "Draw an audio file waveform with duration, sample rate and peak level.",
   "ar": "ارسم موجة ملف صوتي مع مدته ومعدل عيناته وأعلى مستوى فيه."
  },
  "kw": {
   "en": "audio waveform peaks",
   "ar": "موجة صوت رسم"
  }
 },
 {
  "slug": "subtitle-convert",
  "cat": "media",
  "icon": "list",
  "match": [
   ".srt",
   ".vtt"
  ],
  "name": {
   "en": "SRT ⇄ VTT Converter",
   "ar": "تحويل SRT وVTT"
  },
  "desc": {
   "en": "Convert subtitle files between SRT and WebVTT, both ways.",
   "ar": "حوّل ملفات الترجمة بين صيغتي SRT وWebVTT باتجاهين."
  },
  "kw": {
   "en": "srt vtt subtitle",
   "ar": "ترجمة تحويل ملف"
  }
 },
 {
  "slug": "subtitle-shift",
  "cat": "media",
  "icon": "timer",
  "match": [
   ".srt",
   ".vtt"
  ],
  "name": {
   "en": "Subtitle Time Shifter",
   "ar": "إزاحة توقيت الترجمة"
  },
  "desc": {
   "en": "Shift every SRT timestamp by your seconds to sync with the video.",
   "ar": "قدّم أو أخّر كل توقيتات ملف SRT بثوانٍ تختارها لمزامنته مع الفيديو."
  },
  "kw": {
   "en": "srt shift sync subtitle",
   "ar": "إزاحة توقيت ترجمة مزامنة"
  }
 },
 {
  "slug": "image-mirror",
  "cat": "images",
  "icon": "image",
  "match": [
   "image/"
  ],
  "name": {
   "en": "Image Mirror",
   "ar": "عكس الصورة مرآتياً"
  },
  "desc": {
   "en": "Flip an image horizontally or vertically and download PNG.",
   "ar": "اعكس الصورة أفقياً أو عمودياً ونزّل النتيجة PNG."
  },
  "kw": {
   "en": "mirror flip",
   "ar": "عكس مرآة صورة"
  }
 },
 {
  "slug": "image-invert",
  "cat": "images",
  "icon": "palette",
  "match": [
   "image/"
  ],
  "name": {
   "en": "Image Colour Invert",
   "ar": "عكس ألوان الصورة"
  },
  "desc": {
   "en": "Turn an image into its colour negative on your device.",
   "ar": "حوّل الصورة إلى سالبها اللوني (نيغاتيف) على جهازك."
  },
  "kw": {
   "en": "invert negative",
   "ar": "نيغاتيف عكس ألوان"
  }
 },
 {
  "slug": "image-threshold",
  "cat": "images",
  "icon": "image",
  "match": [
   "image/"
  ],
  "name": {
   "en": "Image Threshold B/W",
   "ar": "صورة أبيض وأسود بعتبة"
  },
  "desc": {
   "en": "Convert to pure black and white with a brightness threshold you control.",
   "ar": "حوّل الصورة إلى أبيض وأسود صِرف بعتبة سطوع تتحكم بها."
  },
  "kw": {
   "en": "threshold black white",
   "ar": "عتبة أبيض أسود"
  }
 },
 {
  "slug": "image-posterize",
  "cat": "images",
  "icon": "palette",
  "match": [
   "image/"
  ],
  "name": {
   "en": "Image Posterize",
   "ar": "تقليل درجات ألوان الصورة"
  },
  "desc": {
   "en": "Reduce colour levels for a poster-art effect.",
   "ar": "قلّل عدد درجات اللون في الصورة لتأثير بوستر فني."
  },
  "kw": {
   "en": "posterize levels",
   "ar": "بوستر درجات لون"
  }
 },
 {
  "slug": "image-ascii",
  "cat": "images",
  "icon": "binary",
  "match": [
   "image/"
  ],
  "name": {
   "en": "Image to ASCII Art",
   "ar": "صورة إلى فن ASCII"
  },
  "desc": {
   "en": "Turn an image into ASCII art you can copy or download as text.",
   "ar": "حوّل الصورة إلى رسم بأحرف ASCII تنسخه أو تنزّله نصاً."
  },
  "kw": {
   "en": "ascii art text",
   "ar": "صورة أحرف رسم"
  }
 },
 {
  "slug": "pdf-metadata",
  "cat": "pdf",
  "icon": "fileText",
  "match": [
   ".pdf",
   "application/pdf"
  ],
  "name": {
   "en": "PDF Metadata Editor",
   "ar": "تعديل بيانات PDF الوصفية"
  },
  "desc": {
   "en": "Edit a PDF title, author, subject and keywords.",
   "ar": "غيّر عنوان ملف PDF ومؤلفه وموضوعه وكلماته المفتاحية."
  },
  "kw": {
   "en": "pdf metadata title author",
   "ar": "بيانات وصفية عنوان مؤلف"
  }
 },
 {
  "slug": "pdf-scale",
  "cat": "pdf",
  "icon": "ruler",
  "match": [
   ".pdf",
   "application/pdf"
  ],
  "name": {
   "en": "PDF Page Scaler",
   "ar": "تصغير أو تكبير صفحات PDF"
  },
  "desc": {
   "en": "Scale PDF page size by a percentage, keeping content in place.",
   "ar": "غيّر مقاس صفحات PDF بنسبة مئوية مع إبقاء المحتوى في مكانه."
  },
  "kw": {
   "en": "pdf scale resize page",
   "ar": "تصغير تكبير صفحات مقاس"
  }
 },
 {
  "slug": "pdf-insert-blank",
  "cat": "pdf",
  "icon": "fileText",
  "match": [
   ".pdf",
   "application/pdf"
  ],
  "name": {
   "en": "Insert Blank Page in PDF",
   "ar": "إدراج صفحة فارغة في PDF"
  },
  "desc": {
   "en": "Insert a blank page, same size as its neighbour, after any page.",
   "ar": "أدرج صفحة فارغة بنفس مقاس جارتها بعد أي صفحة تختارها."
  },
  "kw": {
   "en": "pdf insert blank page",
   "ar": "إدراج صفحة فارغة"
  }
 },
 {
  "slug": "pdf-rotate-range",
  "cat": "pdf",
  "icon": "convert",
  "match": [
   ".pdf",
   "application/pdf"
  ],
  "name": {
   "en": "Rotate Selected PDF Pages",
   "ar": "تدوير صفحات محددة من PDF"
  },
  "desc": {
   "en": "Rotate only the pages you list by number; leave the rest untouched.",
   "ar": "دوّر صفحات تختارها بأرقامها فقط، واترك الباقي كما هو."
  },
  "kw": {
   "en": "pdf rotate pages",
   "ar": "تدوير صفحات محددة"
  }
 },
 {
  "slug": "pdf-booklet",
  "cat": "pdf",
  "icon": "list",
  "match": [
   ".pdf",
   "application/pdf"
  ],
  "name": {
   "en": "PDF Booklet Order",
   "ar": "ترتيب صفحات كتيّب PDF"
  },
  "desc": {
   "en": "Reorder pages for double-sided folded booklet printing.",
   "ar": "أعد ترتيب الصفحات لطباعة كتيّب مطوي على وجهين."
  },
  "kw": {
   "en": "pdf booklet print order",
   "ar": "كتيب طباعة ترتيب"
  }
 },
 {
  "slug": "csv-sort",
  "cat": "data",
  "icon": "list",
  "match": [
   ".csv",
   "text/csv"
  ],
  "name": {
   "en": "CSV Row Sorter",
   "ar": "ترتيب صفوف CSV"
  },
  "desc": {
   "en": "Sort CSV rows by any column, numeric or text, ascending or descending.",
   "ar": "رتّب صفوف CSV حسب أي عمود، رقمياً أو أبجدياً، صعوداً أو نزولاً."
  },
  "kw": {
   "en": "csv sort rows",
   "ar": "ترتيب صفوف عمود"
  }
 },
 {
  "slug": "csv-filter",
  "cat": "data",
  "icon": "database",
  "match": [
   ".csv",
   "text/csv"
  ],
  "name": {
   "en": "CSV Row Filter",
   "ar": "تصفية صفوف CSV"
  },
  "desc": {
   "en": "Keep only rows whose chosen column contains your text.",
   "ar": "احتفظ فقط بالصفوف التي يحتوي عمودها على نص تكتبه."
  },
  "kw": {
   "en": "csv filter rows",
   "ar": "تصفية صفوف بحث"
  }
 },
 {
  "slug": "csv-group-count",
  "cat": "data",
  "icon": "database",
  "match": [
   ".csv",
   "text/csv"
  ],
  "name": {
   "en": "CSV Value Counter",
   "ar": "عدّ تكرار قيم CSV"
  },
  "desc": {
   "en": "Count how often each value appears in a CSV column, with percentages.",
   "ar": "عدّ كم مرة تتكرر كل قيمة في عمود من CSV مع نسبتها."
  },
  "kw": {
   "en": "csv count group frequency",
   "ar": "عد تكرار قيم"
  }
 },
 {
  "slug": "json-paths",
  "cat": "data",
  "icon": "braces",
  "match": [
   ".json",
   "application/json"
  ],
  "name": {
   "en": "JSON Path Lister",
   "ar": "قائمة مسارات JSON"
  },
  "desc": {
   "en": "List every key path in JSON with each value type.",
   "ar": "استخرج كل مسارات المفاتيح في JSON مع نوع كل قيمة."
  },
  "kw": {
   "en": "json paths keys",
   "ar": "مسارات مفاتيح"
  }
 },
 {
  "slug": "md-table-csv",
  "cat": "data",
  "icon": "list",
  "match": [
   ".csv",
   "text/csv"
  ],
  "name": {
   "en": "Markdown Table to CSV",
   "ar": "جدول Markdown إلى CSV"
  },
  "desc": {
   "en": "Convert a Markdown table into spreadsheet-ready CSV.",
   "ar": "حوّل جدول Markdown إلى CSV جاهز للجداول الحسابية."
  },
  "kw": {
   "en": "markdown table csv",
   "ar": "جدول تحويل"
  }
 },
 {
  "slug": "css-minify",
  "cat": "developer",
  "icon": "code",
  "match": [],
  "name": {
   "en": "CSS Minifier",
   "ar": "تصغير CSS"
  },
  "desc": {
   "en": "Minify CSS by safely removing comments and extra whitespace.",
   "ar": "صغّر كود CSS بحذف التعليقات والمسافات الزائدة بأمان."
  },
  "kw": {
   "en": "css minify compress",
   "ar": "تصغير ضغط"
  }
 },
 {
  "slug": "html-jsx",
  "cat": "developer",
  "icon": "code",
  "match": [],
  "name": {
   "en": "HTML to JSX",
   "ar": "HTML إلى JSX"
  },
  "desc": {
   "en": "Convert HTML to JSX: className, self-closing tags, React attributes.",
   "ar": "حوّل HTML إلى JSX: className وإغلاق ذاتي وخصائص React."
  },
  "kw": {
   "en": "html jsx react",
   "ar": "تحويل"
  }
 },
 {
  "slug": "sql-insert",
  "cat": "developer",
  "icon": "database",
  "match": [],
  "name": {
   "en": "CSV to SQL INSERT",
   "ar": "مولّد INSERT من CSV"
  },
  "desc": {
   "en": "Turn CSV data into ready INSERT statements for your database.",
   "ar": "حوّل بيانات CSV إلى جمل INSERT جاهزة لقاعدة بياناتك."
  },
  "kw": {
   "en": "sql insert csv database",
   "ar": "إدخال قاعدة بيانات"
  }
 },
 {
  "slug": "http-headers",
  "cat": "developer",
  "icon": "list",
  "match": [],
  "name": {
   "en": "HTTP Headers Parser",
   "ar": "محلّل ترويسات HTTP"
  },
  "desc": {
   "en": "Paste HTTP headers and get a tidy table plus JSON.",
   "ar": "الصق ترويسات HTTP واحصل عليها جدولاً وJSON مرتباً."
  },
  "kw": {
   "en": "http headers parse",
   "ar": "ترويسات تحليل"
  }
 },
 {
  "slug": "json-typescript",
  "cat": "developer",
  "icon": "braces",
  "match": [
   ".json",
   "application/json"
  ],
  "name": {
   "en": "JSON to TypeScript",
   "ar": "JSON إلى TypeScript"
  },
  "desc": {
   "en": "Generate TypeScript interfaces from a JSON sample you paste.",
   "ar": "ولّد واجهات TypeScript من مثال JSON تلصقه."
  },
  "kw": {
   "en": "json typescript interface types",
   "ar": "واجهات أنواع"
  }
 },
 {
  "slug": "anagram",
  "cat": "text",
  "icon": "caseIcon",
  "match": [],
  "name": {
   "en": "Anagram Checker",
   "ar": "فحص الجناس التصحيفي"
  },
  "desc": {
   "en": "Check whether two words or phrases use exactly the same letters.",
   "ar": "تحقق هل كلمتان أو عبارتان مكوّنتان من الأحرف نفسها."
  },
  "kw": {
   "en": "anagram letters",
   "ar": "جناس أحرف كلمات"
  }
 },
 {
  "slug": "initials",
  "cat": "text",
  "icon": "caseIcon",
  "match": [],
  "name": {
   "en": "Initials Generator",
   "ar": "مولّد الأحرف الأولى"
  },
  "desc": {
   "en": "Extract initials from names, one name per line.",
   "ar": "استخرج الأحرف الأولى من الأسماء، سطراً لكل اسم."
  },
  "kw": {
   "en": "initials names",
   "ar": "أحرف أولى أسماء"
  }
 },
 {
  "slug": "remove-emoji",
  "cat": "text",
  "icon": "text",
  "match": [],
  "name": {
   "en": "Emoji Remover",
   "ar": "حذف الإيموجي من النص"
  },
  "desc": {
   "en": "Strip emoji and pictographs from text, keeping the words.",
   "ar": "احذف الإيموجي والرموز المصوّرة من النص وأبقِ الكلمات."
  },
  "kw": {
   "en": "emoji remove strip",
   "ar": "حذف إيموجي رموز"
  }
 },
 {
  "slug": "text-columns",
  "cat": "text",
  "icon": "list",
  "match": [],
  "name": {
   "en": "Text to Columns",
   "ar": "النص في أعمدة"
  },
  "desc": {
   "en": "Lay text lines out in aligned parallel columns.",
   "ar": "وزّع أسطر النص على أعمدة متوازية بمسافات متساوية."
  },
  "kw": {
   "en": "columns layout",
   "ar": "أعمدة توزيع أسطر"
  }
 },
 {
  "slug": "keyword-density",
  "cat": "text",
  "icon": "percent",
  "match": [],
  "name": {
   "en": "Keyword Density",
   "ar": "كثافة الكلمات المفتاحية"
  },
  "desc": {
   "en": "Measure each word count and density for SEO review.",
   "ar": "احسب تكرار كل كلمة ونسبتها في النص لمراجعة SEO."
  },
  "kw": {
   "en": "keyword density seo",
   "ar": "كثافة كلمات تكرار"
  }
 },
 {
  "slug": "css-filter",
  "cat": "design",
  "icon": "palette",
  "match": [],
  "name": {
   "en": "CSS Filter Generator",
   "ar": "مولّد فلاتر CSS"
  },
  "desc": {
   "en": "Build a filter value with sliders and preview it live.",
   "ar": "ابنِ قيمة filter بمنزلقات وشاهد النتيجة على صورة تجريبية."
  },
  "kw": {
   "en": "css filter blur brightness",
   "ar": "فلاتر ضبابية سطوع"
  }
 },
 {
  "slug": "svg-wave",
  "cat": "design",
  "icon": "image",
  "match": [
   ".svg",
   "image/svg+xml"
  ],
  "name": {
   "en": "SVG Wave Generator",
   "ar": "مولّد موجة SVG"
  },
  "desc": {
   "en": "Generate an SVG wave section divider with copy-ready code.",
   "ar": "ولّد موجة SVG لفاصل أقسام، مع كود جاهز للنسخ."
  },
  "kw": {
   "en": "svg wave divider",
   "ar": "موجة فاصل أقسام"
  }
 },
 {
  "slug": "color-blind",
  "cat": "design",
  "icon": "palette",
  "match": [],
  "name": {
   "en": "Colour-Blindness Simulator",
   "ar": "محاكاة عمى الألوان"
  },
  "desc": {
   "en": "Preview a colour as seen with common colour-vision deficiencies.",
   "ar": "شاهد أي لون كما يراه المصابون بأنواع عمى الألوان الشائعة."
  },
  "kw": {
   "en": "color blind simulation",
   "ar": "عمى ألوان محاكاة"
  }
 },
 {
  "slug": "cubic-bezier",
  "cat": "design",
  "icon": "convert",
  "match": [],
  "name": {
   "en": "Cubic Bezier Easing",
   "ar": "منحنى Cubic Bezier"
  },
  "desc": {
   "en": "Tune easing curve points and get a ready CSS value.",
   "ar": "اضبط نقاط منحنى التسارع واحصل على قيمة CSS جاهزة."
  },
  "kw": {
   "en": "cubic bezier easing animation",
   "ar": "منحنى تسارع حركة"
  }
 },
 {
  "slug": "css-mask",
  "cat": "design",
  "icon": "image",
  "match": [],
  "name": {
   "en": "CSS Gradient Mask",
   "ar": "مولّد قناع تدرّج CSS"
  },
  "desc": {
   "en": "Generate a gradient mask-image that fades an element edge.",
   "ar": "ولّد mask-image بتدرّج يخفي طرف العنصر تدريجياً."
  },
  "kw": {
   "en": "css mask gradient fade",
   "ar": "قناع تدرج تلاشي"
  }
 },
 {
  "slug": "merge-csv-files",
  "cat": "files",
  "icon": "database",
  "match": [
   ".csv",
   "text/csv"
  ],
  "name": {
   "en": "Merge CSV Files",
   "ar": "دمج ملفات CSV"
  },
  "desc": {
   "en": "Merge several CSV files under one header into a single download.",
   "ar": "ادمج عدة ملفات CSV بترويسة واحدة في ملف واحد تنزّله."
  },
  "kw": {
   "en": "merge csv files",
   "ar": "دمج ملفات"
  }
 },
 {
  "slug": "split-csv-file",
  "cat": "files",
  "icon": "list",
  "match": [
   ".csv",
   "text/csv"
  ],
  "name": {
   "en": "Split CSV File",
   "ar": "تقسيم ملف CSV"
  },
  "desc": {
   "en": "Split a large CSV into parts of a row count you choose.",
   "ar": "قسّم ملف CSV كبيراً إلى أجزاء بعدد صفوف تختاره."
  },
  "kw": {
   "en": "split csv parts",
   "ar": "تقسيم ملف أجزاء"
  }
 },
 {
  "slug": "file-extension",
  "cat": "files",
  "icon": "folder",
  "match": [],
  "name": {
   "en": "File Extension Changer",
   "ar": "تغيير امتداد ملف"
  },
  "desc": {
   "en": "Rename any file extension and download — content itself is not converted.",
   "ar": "غيّر اسم امتداد أي ملف ونزّله — دون تحويل محتواه فعلياً."
  },
  "kw": {
   "en": "extension rename",
   "ar": "امتداد تغيير اسم ملف"
  }
 },
 {
  "slug": "base64-file-decode",
  "cat": "files",
  "icon": "binary",
  "match": [],
  "name": {
   "en": "Base64 to File",
   "ar": "Base64 إلى ملف"
  },
  "desc": {
   "en": "Turn Base64 text or a Data URL back into a real downloadable file.",
   "ar": "حوّل نص Base64 أو Data URL إلى ملف حقيقي تنزّله."
  },
  "kw": {
   "en": "base64 decode file",
   "ar": "فك ترميز ملف"
  }
 },
 {
  "slug": "encoding-detect",
  "cat": "files",
  "icon": "fileText",
  "match": [
   ".txt",
   "text/plain"
  ],
  "name": {
   "en": "Text Encoding Detector",
   "ar": "كشف ترميز ملف نصي"
  },
  "desc": {
   "en": "Check BOM and UTF-8 validity in a text file before opening it.",
   "ar": "افحص BOM وصلاحية UTF-8 في ملف نصي قبل فتحه."
  },
  "kw": {
   "en": "encoding utf-8 bom detect",
   "ar": "ترميز كشف ملف"
  }
 },
 {
  "slug": "triangle-calc",
  "cat": "utilities",
  "icon": "ruler",
  "match": [],
  "name": {
   "en": "Triangle Calculator",
   "ar": "حاسبة المثلث"
  },
  "desc": {
   "en": "Compute triangle area, perimeter and angles from its sides.",
   "ar": "احسب مساحة المثلث ومحيطه وزواياه من أطوال أضلاعه."
  },
  "kw": {
   "en": "triangle area angles",
   "ar": "مثلث مساحة زوايا"
  }
 },
 {
  "slug": "circle-calc",
  "cat": "utilities",
  "icon": "ruler",
  "match": [],
  "name": {
   "en": "Circle Calculator",
   "ar": "حاسبة الدائرة"
  },
  "desc": {
   "en": "Circumference, area and diameter from radius, or the reverse.",
   "ar": "المحيط والمساحة والقطر من نصف القطر أو العكس."
  },
  "kw": {
   "en": "circle radius area",
   "ar": "دائرة نصف قطر مساحة"
  }
 },
 {
  "slug": "weekday-finder",
  "cat": "utilities",
  "icon": "calendar",
  "match": [],
  "name": {
   "en": "Weekday Finder",
   "ar": "يوم الأسبوع لأي تاريخ"
  },
  "desc": {
   "en": "Find the weekday of any past or future date instantly.",
   "ar": "اعرف يوم الأسبوع لأي تاريخ ماضٍ أو قادم فوراً."
  },
  "kw": {
   "en": "weekday date day",
   "ar": "يوم أسبوع تاريخ"
  }
 },
 {
  "slug": "duration-calc",
  "cat": "utilities",
  "icon": "timer",
  "match": [],
  "name": {
   "en": "Time Duration Calculator",
   "ar": "حاسبة جمع المدد الزمنية"
  },
  "desc": {
   "en": "Add durations in h:mm:ss form and get the total.",
   "ar": "اجمع مدداً بصيغة ساعة:دقيقة:ثانية واحصل على المجموع."
  },
  "kw": {
   "en": "duration time add",
   "ar": "مدة زمن جمع ساعات"
  }
 },
 {
  "slug": "sleep-cycle",
  "cat": "utilities",
  "icon": "clock",
  "match": [],
  "name": {
   "en": "Sleep Cycle Calculator",
   "ar": "حاسبة دورات النوم"
  },
  "desc": {
   "en": "Work out wake times from your bedtime in 90-minute cycles.",
   "ar": "احسب أوقات الاستيقاظ المناسبة من وقت نومك بدورات 90 دقيقة."
  },
  "kw": {
   "en": "sleep cycle wake",
   "ar": "نوم دورات استيقاظ"
  }
 },
 {
  "slug": "markup-calc",
  "cat": "business",
  "icon": "percent",
  "match": [],
  "name": {
   "en": "Markup Calculator",
   "ar": "حاسبة هامش الربح على التكلفة"
  },
  "desc": {
   "en": "From cost and markup percent, get selling price, profit and margin.",
   "ar": "من التكلفة ونسبة الزيادة احسب سعر البيع والربح والهامش."
  },
  "kw": {
   "en": "markup margin price",
   "ar": "هامش ربح سعر بيع تكلفة"
  }
 },
 {
  "slug": "churn-rate",
  "cat": "business",
  "icon": "briefcase",
  "match": [],
  "name": {
   "en": "Churn Rate Calculator",
   "ar": "حاسبة معدل فقدان العملاء"
  },
  "desc": {
   "en": "Compute monthly customer churn and what it means yearly.",
   "ar": "احسب نسبة العملاء المفقودين شهرياً وما تعنيه سنوياً."
  },
  "kw": {
   "en": "churn rate customers",
   "ar": "فقدان عملاء معدل"
  }
 },
 {
  "slug": "cac-ltv",
  "cat": "business",
  "icon": "briefcase",
  "match": [],
  "name": {
   "en": "CAC & LTV Calculator",
   "ar": "حاسبة CAC و LTV"
  },
  "desc": {
   "en": "Customer acquisition cost, lifetime value and the LTV to CAC ratio.",
   "ar": "كلفة اكتساب العميل وقيمته مدى الحياة ونسبة LTV إلى CAC."
  },
  "kw": {
   "en": "cac ltv customer",
   "ar": "كلفة اكتساب قيمة عميل"
  }
 },
 {
  "slug": "inventory-turnover",
  "cat": "business",
  "icon": "database",
  "match": [],
  "name": {
   "en": "Inventory Turnover",
   "ar": "حاسبة دوران المخزون"
  },
  "desc": {
   "en": "Inventory turnover and days on hand from COGS and average stock.",
   "ar": "معدل دوران المخزون وأيام بقائه من كلفة البضاعة ومتوسط المخزون."
  },
  "kw": {
   "en": "inventory turnover stock",
   "ar": "دوران مخزون أيام"
  }
 },
 {
  "slug": "cash-runway",
  "cat": "business",
  "icon": "briefcase",
  "match": [],
  "name": {
   "en": "Cash Runway Calculator",
   "ar": "حاسبة مدة بقاء السيولة"
  },
  "desc": {
   "en": "How many months your current cash lasts at your monthly burn.",
   "ar": "كم شهراً تكفي سيولتك الحالية بمعدل حرقك الشهري."
  },
  "kw": {
   "en": "cash runway burn",
   "ar": "سيولة حرق شهري بقاء"
  }
 },
 {
  "slug": "twitter-card",
  "cat": "social",
  "icon": "share",
  "match": [],
  "name": {
   "en": "Twitter Card Tags",
   "ar": "مولّد وسوم Twitter Card"
  },
  "desc": {
   "en": "Generate Twitter Card tags for link previews on X.",
   "ar": "ولّد وسوم Twitter Card لمعاينة روابطك على منصة X."
  },
  "kw": {
   "en": "twitter card x meta",
   "ar": "وسوم معاينة رابط"
  }
 },
 {
  "slug": "linkedin-formatter",
  "cat": "social",
  "icon": "text",
  "match": [],
  "name": {
   "en": "LinkedIn Post Formatter",
   "ar": "منسّق منشورات LinkedIn"
  },
  "desc": {
   "en": "Format a LinkedIn post with unicode bold headings and clean lines.",
   "ar": "نسّق منشور LinkedIn بعناوين عريضة يونيكود وأسطر نظيفة."
  },
  "kw": {
   "en": "linkedin post format bold",
   "ar": "منشور تنسيق عريض"
  }
 },
 {
  "slug": "mention-extractor",
  "cat": "social",
  "icon": "hash",
  "match": [],
  "name": {
   "en": "Mention & Hashtag Extractor",
   "ar": "استخراج المنشن والهاشتاغ"
  },
  "desc": {
   "en": "Extract every @mention and #hashtag from text, deduplicated.",
   "ar": "استخرج كل @منشن و#هاشتاغ من أي نص دون تكرار."
  },
  "kw": {
   "en": "mention hashtag extract",
   "ar": "منشن هاشتاغ استخراج"
  }
 },
 {
  "slug": "caption-splitter",
  "cat": "social",
  "icon": "list",
  "match": [],
  "name": {
   "en": "Caption & Hashtag Splitter",
   "ar": "فصل التعليق عن الهاشتاغات"
  },
  "desc": {
   "en": "Split caption text from its hashtags for a first comment.",
   "ar": "افصل نص التعليق عن هاشتاغاته لتضعها في أول تعليق."
  },
  "kw": {
   "en": "caption hashtag split",
   "ar": "تعليق هاشتاغ فصل"
  }
 },
 {
  "slug": "social-counter",
  "cat": "social",
  "icon": "caseIcon",
  "match": [],
  "name": {
   "en": "Platform Limit Counter",
   "ar": "عدّاد حدود المنصات"
  },
  "desc": {
   "en": "Count your text against X, LinkedIn, Instagram and other limits.",
   "ar": "عدّ أحرف نصك مقابل حدود X وLinkedIn وInstagram وغيرها."
  },
  "kw": {
   "en": "character limit platforms",
   "ar": "عد أحرف حدود منصات"
  }
 },
 {
  "slug": "crc32",
  "cat": "security",
  "icon": "hash",
  "match": [],
  "name": {
   "en": "CRC32 Calculator",
   "ar": "حاسبة CRC32"
  },
  "desc": {
   "en": "Compute the CRC32 checksum of any text for quick integrity checks.",
   "ar": "احسب بصمة CRC32 لأي نص للتحقق السريع من سلامته."
  },
  "kw": {
   "en": "crc32 checksum",
   "ar": "بصمة تحقق سلامة"
  }
 },
 {
  "slug": "hash-compare",
  "cat": "security",
  "icon": "shield",
  "match": [],
  "name": {
   "en": "Hash Comparer",
   "ar": "مقارنة بصمتين"
  },
  "desc": {
   "en": "Compare two hashes and see if they match despite case and spaces.",
   "ar": "قارن بصمتين Hash واعرف هل تتطابقان رغم اختلاف الحالة والمسافات."
  },
  "kw": {
   "en": "hash compare match",
   "ar": "مقارنة بصمة تطابق"
  }
 },
 {
  "slug": "test-card",
  "cat": "security",
  "icon": "key",
  "match": [],
  "name": {
   "en": "Test Card Generator",
   "ar": "مولّد بطاقات اختبار"
  },
  "desc": {
   "en": "Luhn-valid test card numbers for development only — never real.",
   "ar": "أرقام بطاقات اختبار صالحة Luhn لبيئات التطوير فقط — ليست حقيقية."
  },
  "kw": {
   "en": "test card luhn",
   "ar": "بطاقة اختبار تطوير"
  }
 },
 {
  "slug": "otp-generator",
  "cat": "security",
  "icon": "key",
  "match": [],
  "name": {
   "en": "OTP Code Generator",
   "ar": "مولّد رموز تحقق رقمية"
  },
  "desc": {
   "en": "Generate secure random numeric verification codes, any length and count.",
   "ar": "ولّد رموز تحقق رقمية عشوائية آمنة بالطول والعدد الذي تريده."
  },
  "kw": {
   "en": "otp code random",
   "ar": "رمز تحقق عشوائي"
  }
 },
 {
  "slug": "session-token",
  "cat": "security",
  "icon": "shield",
  "match": [],
  "name": {
   "en": "Session Token Generator",
   "ar": "مولّد توكن جلسة"
  },
  "desc": {
   "en": "Secure random session tokens as Base64URL, Hex or UUID.",
   "ar": "توكنات جلسة عشوائية آمنة بصيغ Base64URL أو Hex أو UUID."
  },
  "kw": {
   "en": "session token random",
   "ar": "توكن جلسة عشوائي أمان"
  }
 },
 {
  "slug": "audio-reverse",
  "cat": "media",
  "icon": "music",
  "match": [
   "audio/"
  ],
  "name": {
   "en": "Audio Reverser",
   "ar": "عكس ملف صوتي"
  },
  "desc": {
   "en": "Reverse any audio file end-to-start and download WAV.",
   "ar": "اعكس أي ملف صوتي من آخره لأوله ونزّله WAV."
  },
  "kw": {
   "en": "audio reverse wav",
   "ar": "عكس صوت ملف"
  }
 },
 {
  "slug": "audio-fade",
  "cat": "media",
  "icon": "music",
  "match": [
   "audio/"
  ],
  "name": {
   "en": "Audio Fade In/Out",
   "ar": "تلاشي صوتي دخول وخروج"
  },
  "desc": {
   "en": "Apply gradual fade-in and fade-out, then download WAV.",
   "ar": "طبّق تلاشياً تدريجياً في بداية الصوت ونهايته ونزّل WAV."
  },
  "kw": {
   "en": "audio fade in out",
   "ar": "تلاشي صوت بداية نهاية"
  }
 },
 {
  "slug": "video-thumbnail",
  "cat": "media",
  "icon": "image",
  "match": [
   "video/"
  ],
  "name": {
   "en": "Video Thumbnail at Time",
   "ar": "لقطة من فيديو عند ثانية"
  },
  "desc": {
   "en": "Grab a PNG frame from a video at the second you choose.",
   "ar": "استخرج لقطة PNG من فيديو عند الثانية التي تختارها."
  },
  "kw": {
   "en": "video thumbnail frame",
   "ar": "لقطة فيديو ثانية صورة"
  }
 },
 {
  "slug": "frequency-note",
  "cat": "media",
  "icon": "music",
  "match": [],
  "name": {
   "en": "Frequency to Note",
   "ar": "التردد إلى نغمة موسيقية"
  },
  "desc": {
   "en": "Convert any frequency in Hz to the nearest note and cents deviation.",
   "ar": "حوّل أي تردد بالهرتز إلى أقرب نغمة وانحرافها بالسنت."
  },
  "kw": {
   "en": "frequency note hz",
   "ar": "تردد نغمة هرتز"
  }
 },
 {
  "slug": "subtitle-stats",
  "cat": "media",
  "icon": "list",
  "match": [
   ".srt",
   ".vtt"
  ],
  "name": {
   "en": "Subtitle File Stats",
   "ar": "إحصائيات ملف ترجمة"
  },
  "desc": {
   "en": "Cue count, duration and reading speed of an SRT file.",
   "ar": "عدد المقاطع والمدة وسرعة القراءة في ملف SRT."
  },
  "kw": {
   "en": "subtitle srt stats",
   "ar": "ترجمة إحصائيات مقاطع"
  }
 },
 {
  "slug": "image-vignette",
  "cat": "images",
  "icon": "image",
  "match": [
   "image/"
  ],
  "name": {
   "en": "Image Vignette",
   "ar": "تظليل حواف الصورة"
  },
  "desc": {
   "en": "Add a soft circular darkening to image edges at your chosen strength.",
   "ar": "أضف تظليلاً دائرياً ناعماً على حواف الصورة بقوة تختارها."
  },
  "kw": {
   "en": "vignette edges darken",
   "ar": "تظليل حواف صورة"
  }
 },
 {
  "slug": "image-sharpen",
  "cat": "images",
  "icon": "image",
  "match": [
   "image/"
  ],
  "name": {
   "en": "Image Sharpen",
   "ar": "زيادة حدة الصورة"
  },
  "desc": {
   "en": "Sharpen image detail with a real convolution filter.",
   "ar": "زوّد حدة تفاصيل الصورة بمرشح التفاف حقيقي."
  },
  "kw": {
   "en": "sharpen detail convolution",
   "ar": "حدة تفاصيل صورة"
  }
 },
 {
  "slug": "image-emboss",
  "cat": "images",
  "icon": "image",
  "match": [
   "image/"
  ],
  "name": {
   "en": "Image Emboss",
   "ar": "نقش بارز للصورة"
  },
  "desc": {
   "en": "Turn an image into a grey 3D embossed relief.",
   "ar": "حوّل الصورة إلى نقش بارز رمادي ثلاثي الأبعاد."
  },
  "kw": {
   "en": "emboss relief",
   "ar": "نقش بارز صورة"
  }
 },
 {
  "slug": "image-solarize",
  "cat": "images",
  "icon": "palette",
  "match": [
   "image/"
  ],
  "name": {
   "en": "Image Solarize",
   "ar": "تأثير Solarize للصورة"
  },
  "desc": {
   "en": "Invert tones above a threshold for a solarized art effect.",
   "ar": "اعكس الدرجات فوق عتبة تختارها لتأثير شمسي فني."
  },
  "kw": {
   "en": "solarize invert threshold",
   "ar": "تأثير شمسي صورة"
  }
 },
 {
  "slug": "image-edges",
  "cat": "images",
  "icon": "image",
  "match": [
   "image/"
  ],
  "name": {
   "en": "Image Edge Detection",
   "ar": "كشف حواف الصورة"
  },
  "desc": {
   "en": "Extract image edges as white lines on black (Sobel).",
   "ar": "استخرج حواف الصورة بخطوط بيضاء على أسود (Sobel)."
  },
  "kw": {
   "en": "edges sobel outline",
   "ar": "حواف كشف صورة"
  }
 },
 {
  "slug": "pdf-page-sizes",
  "cat": "pdf",
  "icon": "ruler",
  "match": [
   ".pdf",
   "application/pdf"
  ],
  "name": {
   "en": "PDF Page Sizes",
   "ar": "مقاسات صفحات PDF"
  },
  "desc": {
   "en": "List every PDF page size in points and centimetres.",
   "ar": "اعرض مقاس كل صفحة في PDF بالنقاط والسنتيمتر."
  },
  "kw": {
   "en": "pdf page size dimensions",
   "ar": "مقاسات صفحات"
  }
 },
 {
  "slug": "pdf-clear-metadata",
  "cat": "pdf",
  "icon": "shield",
  "match": [
   ".pdf",
   "application/pdf"
  ],
  "name": {
   "en": "Clear PDF Metadata",
   "ar": "مسح بيانات PDF الوصفية"
  },
  "desc": {
   "en": "Strip title, author and keywords from a PDF before sharing.",
   "ar": "احذف العنوان والمؤلف والكلمات المفتاحية من PDF قبل مشاركته."
  },
  "kw": {
   "en": "pdf metadata clear privacy",
   "ar": "مسح بيانات وصفية خصوصية"
  }
 },
 {
  "slug": "pdf-shuffle",
  "cat": "pdf",
  "icon": "refresh",
  "match": [
   ".pdf",
   "application/pdf"
  ],
  "name": {
   "en": "Shuffle PDF Pages",
   "ar": "خلط ترتيب صفحات PDF"
  },
  "desc": {
   "en": "Randomly shuffle PDF page order and download the result.",
   "ar": "اخلط ترتيب صفحات PDF عشوائياً ونزّل النسخة الجديدة."
  },
  "kw": {
   "en": "pdf shuffle random pages",
   "ar": "خلط صفحات عشوائي"
  }
 },
 {
  "slug": "pdf-attach-file",
  "cat": "pdf",
  "icon": "folder",
  "match": [
   ".pdf",
   "application/pdf"
  ],
  "name": {
   "en": "Attach File to PDF",
   "ar": "إرفاق ملف داخل PDF"
  },
  "desc": {
   "en": "Embed any file as an attachment inside a PDF.",
   "ar": "ضمّن أي ملف كمرفق داخل PDF يفتحه قارئ PDF."
  },
  "kw": {
   "en": "pdf attach embed file",
   "ar": "إرفاق ملف مرفق"
  }
 },
 {
  "slug": "pdf-pages-zip",
  "cat": "pdf",
  "icon": "folder",
  "match": [
   ".pdf",
   "application/pdf"
  ],
  "name": {
   "en": "PDF Pages to ZIP",
   "ar": "كل صفحة PDF في ملف ZIP"
  },
  "desc": {
   "en": "Split a PDF into one file per page inside a single ZIP.",
   "ar": "قسّم PDF إلى ملف مستقل لكل صفحة داخل أرشيف ZIP واحد."
  },
  "kw": {
   "en": "pdf split pages zip",
   "ar": "تقسيم صفحات أرشيف"
  }
 },
 {
  "slug": "json-sort-keys",
  "cat": "data",
  "icon": "braces",
  "match": [
   ".json",
   "application/json"
  ],
  "name": {
   "en": "JSON Key Sorter",
   "ar": "ترتيب مفاتيح JSON"
  },
  "desc": {
   "en": "Sort JSON keys alphabetically at every nesting level.",
   "ar": "رتّب مفاتيح JSON أبجدياً في كل المستويات المتداخلة."
  },
  "kw": {
   "en": "json sort keys alphabetical",
   "ar": "ترتيب مفاتيح"
  }
 },
 {
  "slug": "json-merge",
  "cat": "data",
  "icon": "braces",
  "match": [
   ".json",
   "application/json"
  ],
  "name": {
   "en": "JSON Merger",
   "ar": "دمج ملفي JSON"
  },
  "desc": {
   "en": "Merge two JSON objects or arrays into one result.",
   "ar": "ادمج كائني JSON أو مصفوفتين في نتيجة واحدة."
  },
  "kw": {
   "en": "json merge combine",
   "ar": "دمج"
  }
 },
 {
  "slug": "json-unflatten",
  "cat": "data",
  "icon": "braces",
  "match": [
   ".json",
   "application/json"
  ],
  "name": {
   "en": "JSON Unflattener",
   "ar": "فك تسطيح JSON"
  },
  "desc": {
   "en": "Turn dotted keys like a.b.c back into nested objects.",
   "ar": "حوّل مفاتيح منقطة مثل a.b.c إلى كائنات متداخلة."
  },
  "kw": {
   "en": "json unflatten nested dotted",
   "ar": "فك تسطيح متداخل"
  }
 },
 {
  "slug": "csv-split-column",
  "cat": "data",
  "icon": "database",
  "match": [
   ".csv",
   "text/csv"
  ],
  "name": {
   "en": "CSV Column Splitter",
   "ar": "تقسيم عمود CSV"
  },
  "desc": {
   "en": "Split a CSV column into two at a separator you choose.",
   "ar": "قسّم عموداً في CSV إلى عمودين عند فاصل تختاره."
  },
  "kw": {
   "en": "csv split column",
   "ar": "تقسيم عمود"
  }
 },
 {
  "slug": "csv-to-html",
  "cat": "data",
  "icon": "code",
  "match": [
   ".csv",
   "text/csv"
  ],
  "name": {
   "en": "CSV to HTML Table",
   "ar": "CSV إلى جدول HTML"
  },
  "desc": {
   "en": "Convert CSV data into ready-to-paste HTML table code.",
   "ar": "حوّل بيانات CSV إلى كود جدول HTML جاهز للصق."
  },
  "kw": {
   "en": "csv html table",
   "ar": "جدول كود"
  }
 },
 {
  "slug": "base32-codec",
  "cat": "developer",
  "icon": "binary",
  "match": [],
  "name": {
   "en": "Base32 Codec",
   "ar": "ترميز Base32"
  },
  "desc": {
   "en": "Encode text to Base32 and decode it back, Arabic included.",
   "ar": "رمّز النص إلى Base32 وفك ترميزه مع دعم العربية."
  },
  "kw": {
   "en": "base32 encode decode",
   "ar": "ترميز فك"
  }
 },
 {
  "slug": "cron-explain",
  "cat": "developer",
  "icon": "clock",
  "match": [],
  "name": {
   "en": "Cron Expression Explainer",
   "ar": "شرح تعبير Cron"
  },
  "desc": {
   "en": "Explain a five-field cron expression in plain language.",
   "ar": "اشرح تعبير Cron بخمس خانات بلغة بسيطة."
  },
  "kw": {
   "en": "cron explain schedule",
   "ar": "شرح جدولة"
  }
 },
 {
  "slug": "uuid-validator",
  "cat": "developer",
  "icon": "check",
  "match": [],
  "name": {
   "en": "UUID Validator",
   "ar": "التحقق من UUID"
  },
  "desc": {
   "en": "Validate a UUID and identify its version and variant.",
   "ar": "تحقق من صحة UUID واعرف إصداره ونوعه."
  },
  "kw": {
   "en": "uuid validate version",
   "ar": "تحقق إصدار"
  }
 },
 {
  "slug": "ipv4-converter",
  "cat": "developer",
  "icon": "globe",
  "match": [],
  "name": {
   "en": "IPv4 Converter",
   "ar": "محوّل عناوين IPv4"
  },
  "desc": {
   "en": "Convert IPv4 between dotted, decimal, binary and hex.",
   "ar": "حوّل عنوان IPv4 بين النقطي والعشري والثنائي والست عشري."
  },
  "kw": {
   "en": "ipv4 ip convert binary",
   "ar": "عنوان تحويل"
  }
 },
 {
  "slug": "js-to-json",
  "cat": "developer",
  "icon": "code",
  "match": [
   ".json",
   "application/json"
  ],
  "name": {
   "en": "JS Object to JSON",
   "ar": "كائن JavaScript إلى JSON"
  },
  "desc": {
   "en": "Convert a JavaScript object with unquoted keys into valid JSON.",
   "ar": "حوّل كائن JavaScript بمفاتيح غير مقتبسة إلى JSON صالح."
  },
  "kw": {
   "en": "javascript object json convert",
   "ar": "كائن تحويل"
  }
 },
 {
  "slug": "rot13-atbash",
  "cat": "text",
  "icon": "refresh",
  "match": [],
  "name": {
   "en": "ROT13 & Atbash Cipher",
   "ar": "تشفير ROT13 وAtbash"
  },
  "desc": {
   "en": "Apply ROT13 or Atbash to English text; same tool decodes.",
   "ar": "طبّق ROT13 أو Atbash على النص الإنجليزي وفكّه بنفس الأداة."
  },
  "kw": {
   "en": "rot13 atbash cipher",
   "ar": "تشفير"
  }
 },
 {
  "slug": "vigenere",
  "cat": "text",
  "icon": "key",
  "match": [],
  "name": {
   "en": "Vigenère Cipher",
   "ar": "تشفير Vigenère"
  },
  "desc": {
   "en": "Encrypt text with a keyword and decrypt with the same key.",
   "ar": "شفّر النص بمفتاح كلمة وفك تشفيره بنفس المفتاح."
  },
  "kw": {
   "en": "vigenere cipher keyword",
   "ar": "تشفير مفتاح"
  }
 },
 {
  "slug": "caesar-brute",
  "cat": "text",
  "icon": "key",
  "match": [],
  "name": {
   "en": "Caesar Cipher Cracker",
   "ar": "كسر تشفير قيصر"
  },
  "desc": {
   "en": "Try all 25 Caesar shifts and show them to pick the right one.",
   "ar": "جرّب كل إزاحات قيصر الـ25 واعرضها لاختيار الصحيحة."
  },
  "kw": {
   "en": "caesar brute crack shift",
   "ar": "كسر قيصر إزاحة"
  }
 },
 {
  "slug": "pig-latin",
  "cat": "text",
  "icon": "text",
  "match": [],
  "name": {
   "en": "Pig Latin Converter",
   "ar": "محوّل Pig Latin"
  },
  "desc": {
   "en": "Convert English text into playful Pig Latin.",
   "ar": "حوّل النص الإنجليزي إلى Pig Latin المرحة."
  },
  "kw": {
   "en": "pig latin convert english",
   "ar": "تحويل"
  }
 },
 {
  "slug": "shuffle-text",
  "cat": "text",
  "icon": "refresh",
  "match": [],
  "name": {
   "en": "Text Shuffler",
   "ar": "خلط الكلمات والأسطر"
  },
  "desc": {
   "en": "Randomly shuffle the words or lines of a text.",
   "ar": "اخلط ترتيب كلمات النص أو أسطره عشوائياً."
  },
  "kw": {
   "en": "shuffle words lines random",
   "ar": "خلط كلمات أسطر"
  }
 },
 {
  "slug": "css-scrollbar",
  "cat": "design",
  "icon": "code",
  "match": [],
  "name": {
   "en": "CSS Scrollbar Generator",
   "ar": "مولّد شريط تمرير CSS"
  },
  "desc": {
   "en": "Design a coloured scrollbar and get ready CSS code.",
   "ar": "صمّم شريط تمرير ملوّناً واحصل على كود CSS جاهز."
  },
  "kw": {
   "en": "css scrollbar generator",
   "ar": "شريط تمرير"
  }
 },
 {
  "slug": "css-text-gradient",
  "cat": "design",
  "icon": "palette",
  "match": [],
  "name": {
   "en": "CSS Gradient Text",
   "ar": "نص متدرج الألوان CSS"
  },
  "desc": {
   "en": "Make the text itself a colour gradient with ready CSS.",
   "ar": "اجعل النص نفسه متدرج الألوان مع كود CSS جاهز."
  },
  "kw": {
   "en": "css gradient text",
   "ar": "نص متدرج ألوان"
  }
 },
 {
  "slug": "svg-blob",
  "cat": "design",
  "icon": "palette",
  "match": [
   ".svg",
   "image/svg+xml"
  ],
  "name": {
   "en": "SVG Blob Generator",
   "ar": "مولّد أشكال Blob SVG"
  },
  "desc": {
   "en": "Generate a random organic blob shape as copy-ready SVG.",
   "ar": "ولّد شكلاً عضوياً عشوائياً كـ SVG جاهز للنسخ."
  },
  "kw": {
   "en": "svg blob shape organic",
   "ar": "شكل عضوي"
  }
 },
 {
  "slug": "css-pattern",
  "cat": "design",
  "icon": "palette",
  "match": [],
  "name": {
   "en": "CSS Pattern Generator",
   "ar": "مولّد أنماط CSS"
  },
  "desc": {
   "en": "Dot, stripe and grid patterns as lightweight CSS, no images.",
   "ar": "أنماط نقاط وخطوط وشبكة بخلفية CSS خفيفة بدون صور."
  },
  "kw": {
   "en": "css pattern background dots",
   "ar": "أنماط خلفية نقاط"
  }
 },
 {
  "slug": "color-tailwind",
  "cat": "design",
  "icon": "palette",
  "match": [],
  "name": {
   "en": "Nearest Tailwind Colour",
   "ar": "أقرب لون Tailwind"
  },
  "desc": {
   "en": "Find the nearest Tailwind palette colour to any HEX you enter.",
   "ar": "جد أقرب لون في لوحة Tailwind لأي لون HEX تدخله."
  },
  "kw": {
   "en": "tailwind color nearest palette",
   "ar": "لون أقرب"
  }
 },
 {
  "slug": "tar-viewer",
  "cat": "files",
  "icon": "folder",
  "match": [
   ".tar"
  ],
  "name": {
   "en": "TAR Archive Viewer",
   "ar": "عارض أرشيف TAR"
  },
  "desc": {
   "en": "List the files and sizes inside a TAR archive without extracting.",
   "ar": "اعرض ملفات أرشيف TAR وأحجامها دون فكّه."
  },
  "kw": {
   "en": "tar archive list view",
   "ar": "أرشيف عرض ملفات"
  }
 },
 {
  "slug": "srt-to-text",
  "cat": "files",
  "icon": "fileText",
  "match": [
   ".srt",
   ".vtt"
  ],
  "name": {
   "en": "SRT to Plain Text",
   "ar": "ترجمة SRT إلى نص"
  },
  "desc": {
   "en": "Extract just the dialogue text from an SRT subtitle file.",
   "ar": "استخرج نص الحوار فقط من ملف ترجمة SRT."
  },
  "kw": {
   "en": "srt subtitle text dialogue",
   "ar": "ترجمة نص حوار"
  }
 },
 {
  "slug": "text-file-analyzer",
  "cat": "files",
  "icon": "fileText",
  "match": [
   ".txt",
   "text/plain"
  ],
  "name": {
   "en": "Text File Analyzer",
   "ar": "محلّل ملف نصي"
  },
  "desc": {
   "en": "Lines, words, characters and longest line of any text file.",
   "ar": "أسطر وكلمات وأحرف وأطول سطر لأي ملف نصي ترفعه."
  },
  "kw": {
   "en": "text file analyze lines words",
   "ar": "محلل ملف نصي"
  }
 },
 {
  "slug": "filename-cleaner",
  "cat": "files",
  "icon": "list",
  "match": [],
  "name": {
   "en": "Filename Cleaner",
   "ar": "منظّف أسماء الملفات"
  },
  "desc": {
   "en": "Clean a list of filenames from symbols and extra spaces.",
   "ar": "نظّف قائمة أسماء ملفات من الرموز والمسافات الزائدة."
  },
  "kw": {
   "en": "filename clean sanitize",
   "ar": "أسماء ملفات تنظيف"
  }
 },
 {
  "slug": "file-strings",
  "cat": "files",
  "icon": "binary",
  "match": [
   ".txt",
   "text/plain"
  ],
  "name": {
   "en": "Binary File Strings",
   "ar": "استخراج نصوص ملف ثنائي"
  },
  "desc": {
   "en": "Extract readable text strings from any binary file.",
   "ar": "استخرج السلاسل النصية المقروءة من أي ملف ثنائي."
  },
  "kw": {
   "en": "strings binary extract",
   "ar": "نصوص ملف ثنائي استخراج"
  }
 },
 {
  "slug": "tdee-calculator",
  "cat": "utilities",
  "icon": "calc",
  "match": [],
  "name": {
   "en": "TDEE Calculator",
   "ar": "حاسبة السعرات اليومية TDEE"
  },
  "desc": {
   "en": "Daily calories to maintain or lose weight from your activity.",
   "ar": "سعراتك اليومية للحفاظ على الوزن أو إنقاصه من نشاطك."
  },
  "kw": {
   "en": "tdee calories bmr",
   "ar": "سعرات يومية وزن"
  }
 },
 {
  "slug": "ideal-weight",
  "cat": "utilities",
  "icon": "ruler",
  "match": [],
  "name": {
   "en": "Ideal Weight Calculator",
   "ar": "حاسبة الوزن المثالي"
  },
  "desc": {
   "en": "Ideal weight for your height by several known formulas.",
   "ar": "الوزن المثالي لطولك بعدة معادلات طبية معروفة."
  },
  "kw": {
   "en": "ideal weight height",
   "ar": "وزن مثالي طول"
  }
 },
 {
  "slug": "heart-rate-zones",
  "cat": "utilities",
  "icon": "timer",
  "match": [],
  "name": {
   "en": "Heart Rate Zones",
   "ar": "مناطق نبض القلب"
  },
  "desc": {
   "en": "Five training zones from your age and resting heart rate.",
   "ar": "مناطق التدريب الخمس من عمرك ونبض الراحة."
  },
  "kw": {
   "en": "heart rate zones training",
   "ar": "نبض قلب مناطق تدريب"
  }
 },
 {
  "slug": "paper-sizes",
  "cat": "utilities",
  "icon": "ruler",
  "match": [],
  "name": {
   "en": "Paper Size Converter",
   "ar": "مقاسات الورق"
  },
  "desc": {
   "en": "A, B and Letter paper sizes in mm, inches and pixels.",
   "ar": "مقاسات A وB وLetter بالمليمتر والبوصة والبكسل."
  },
  "kw": {
   "en": "paper size a4 letter",
   "ar": "مقاسات ورق"
  }
 },
 {
  "slug": "dice-notation",
  "cat": "utilities",
  "icon": "dice",
  "match": [],
  "name": {
   "en": "Dice Notation Roller",
   "ar": "رامي نرد بصيغة NdM"
  },
  "desc": {
   "en": "Roll dice in notation like 2d6+3 and see every roll.",
   "ar": "ارمِ النرد بصيغة مثل 2d6+3 وشاهد كل رمية."
  },
  "kw": {
   "en": "dice notation roll 2d6",
   "ar": "نرد رمي صيغة"
  }
 },
 {
  "slug": "roas-calculator",
  "cat": "business",
  "icon": "percent",
  "match": [],
  "name": {
   "en": "ROAS Calculator",
   "ar": "حاسبة عائد الإعلان ROAS"
  },
  "desc": {
   "en": "Return per unit of ad spend and your break-even point.",
   "ar": "عائد كل وحدة تنفقها على الإعلان ونقطة التعادل."
  },
  "kw": {
   "en": "roas ad spend return",
   "ar": "عائد إعلان إنفاق"
  }
 },
 {
  "slug": "conversion-rate",
  "cat": "business",
  "icon": "percent",
  "match": [],
  "name": {
   "en": "Conversion Rate Calculator",
   "ar": "حاسبة معدل التحويل"
  },
  "desc": {
   "en": "Conversion rate from visitors to customers and expected sales.",
   "ar": "معدل التحويل من الزوار إلى عملاء وعدد العملاء المتوقع."
  },
  "kw": {
   "en": "conversion rate visitors",
   "ar": "معدل تحويل زوار"
  }
 },
 {
  "slug": "meeting-cost",
  "cat": "business",
  "icon": "clock",
  "match": [],
  "name": {
   "en": "Meeting Cost Calculator",
   "ar": "حاسبة كلفة الاجتماع"
  },
  "desc": {
   "en": "The true cost of a meeting from attendees and their pay.",
   "ar": "الكلفة الحقيقية لأي اجتماع من عدد الحضور ورواتبهم."
  },
  "kw": {
   "en": "meeting cost attendees",
   "ar": "كلفة اجتماع حضور"
  }
 },
 {
  "slug": "employee-cost",
  "cat": "business",
  "icon": "briefcase",
  "match": [],
  "name": {
   "en": "True Employee Cost",
   "ar": "حاسبة كلفة الموظف الكاملة"
  },
  "desc": {
   "en": "The full cost of an employee beyond base salary.",
   "ar": "الكلفة الكاملة للموظف فوق راتبه الأساسي."
  },
  "kw": {
   "en": "employee cost salary overhead",
   "ar": "كلفة موظف راتب"
  }
 },
 {
  "slug": "price-elasticity",
  "cat": "business",
  "icon": "percent",
  "match": [],
  "name": {
   "en": "Price Elasticity Calculator",
   "ar": "حاسبة مرونة السعر"
  },
  "desc": {
   "en": "How demand changes when you change price, via elasticity.",
   "ar": "كيف يتغيّر الطلب عندما تغيّر السعر، بمعامل المرونة."
  },
  "kw": {
   "en": "price elasticity demand",
   "ar": "مرونة سعر طلب"
  }
 },
 {
  "slug": "insta-grid-splitter",
  "cat": "social",
  "icon": "image",
  "match": [],
  "name": {
   "en": "Instagram Grid Splitter",
   "ar": "تقسيم صورة شبكة إنستغرام"
  },
  "desc": {
   "en": "Split an image into 9 squares for an Instagram grid, zipped.",
   "ar": "قسّم صورة إلى 9 مربعات لشبكة إنستغرام داخل ZIP."
  },
  "kw": {
   "en": "instagram grid split squares",
   "ar": "إنستغرام شبكة تقسيم"
  }
 },
 {
  "slug": "circle-avatar",
  "cat": "social",
  "icon": "image",
  "match": [
   "image/"
  ],
  "name": {
   "en": "Circle Avatar Cropper",
   "ar": "قص صورة دائرية للبروفايل"
  },
  "desc": {
   "en": "Crop your photo into a transparent-edged circle for profiles.",
   "ar": "قصّ صورتك دائرة شفافة الحواف جاهزة للبروفايل."
  },
  "kw": {
   "en": "avatar circle crop profile",
   "ar": "صورة دائرية بروفايل قص"
  }
 },
 {
  "slug": "caption-spacer",
  "cat": "social",
  "icon": "text",
  "match": [],
  "name": {
   "en": "Caption Line Spacer",
   "ar": "فواصل أسطر التعليقات"
  },
  "desc": {
   "en": "Keep caption line breaks when posting with an invisible spacer.",
   "ar": "حافظ على فواصل أسطر تعليقك عند النشر برمز خفي."
  },
  "kw": {
   "en": "caption line breaks spacer",
   "ar": "تعليق فواصل أسطر"
  }
 },
 {
  "slug": "hashtag-cleaner",
  "cat": "social",
  "icon": "hash",
  "match": [],
  "name": {
   "en": "Hashtag Cleaner",
   "ar": "منظّف الهاشتاغات"
  },
  "desc": {
   "en": "Remove duplicate hashtags, sort them and unify casing.",
   "ar": "أزل الهاشتاغات المكررة ورتّبها ووحّد حالتها."
  },
  "kw": {
   "en": "hashtag clean dedupe",
   "ar": "هاشتاغ تنظيف مكرر"
  }
 },
 {
  "slug": "discord-timestamp",
  "cat": "social",
  "icon": "clock",
  "match": [],
  "name": {
   "en": "Discord Timestamp Generator",
   "ar": "طابع ديسكورد الزمني"
  },
  "desc": {
   "en": "Generate <t:...> codes that show time in each reader's timezone.",
   "ar": "ولّد صيغة <t:...> التي تعرض الوقت بتوقيت كل قارئ."
  },
  "kw": {
   "en": "discord timestamp time",
   "ar": "ديسكورد طابع زمني وقت"
  }
 },
 {
  "slug": "hash-identifier",
  "cat": "security",
  "icon": "hash",
  "match": [],
  "name": {
   "en": "Hash Type Identifier",
   "ar": "مُعرّف نوع البصمة"
  },
  "desc": {
   "en": "Guess a hash type from its length and format: MD5, SHA and more.",
   "ar": "خمّن نوع بصمة من طولها وصيغتها: MD5 أو SHA وغيرها."
  },
  "kw": {
   "en": "hash identify type md5 sha",
   "ar": "نوع بصمة تعريف"
  }
 },
 {
  "slug": "password-policy",
  "cat": "security",
  "icon": "shield",
  "match": [],
  "name": {
   "en": "Password Policy Checker",
   "ar": "فحص سياسة كلمة المرور"
  },
  "desc": {
   "en": "Check a password against length and symbol rules you set.",
   "ar": "افحص كلمة مرور مقابل قواعد طول ورموز تختارها."
  },
  "kw": {
   "en": "password policy rules check",
   "ar": "سياسة كلمة مرور قواعد"
  }
 },
 {
  "slug": "adler-fnv",
  "cat": "security",
  "icon": "hash",
  "match": [],
  "name": {
   "en": "Adler32 & FNV-1a Hash",
   "ar": "بصمتا Adler32 وFNV-1a"
  },
  "desc": {
   "en": "Compute fast Adler32 and FNV-1a checksums for any text.",
   "ar": "احسب بصمتي Adler32 وFNV-1a السريعتين لأي نص."
  },
  "kw": {
   "en": "adler32 fnv hash checksum",
   "ar": "بصمة سريعة"
  }
 },
 {
  "slug": "emoji-password",
  "cat": "security",
  "icon": "key",
  "match": [],
  "name": {
   "en": "Emoji Password Generator",
   "ar": "كلمة مرور إيموجي"
  },
  "desc": {
   "en": "Generate a password from random emoji with its strength.",
   "ar": "ولّد كلمة مرور من إيموجي عشوائية مع حساب قوتها."
  },
  "kw": {
   "en": "emoji password generate",
   "ar": "كلمة مرور إيموجي توليد"
  }
 },
 {
  "slug": "key-fingerprint",
  "cat": "security",
  "icon": "key",
  "match": [],
  "name": {
   "en": "Key Fingerprint",
   "ar": "بصمة مفتاح SHA-256"
  },
  "desc": {
   "en": "Grouped SHA-256 fingerprint for any key or text you paste.",
   "ar": "بصمة SHA-256 مجمّعة لأي مفتاح أو نص تلصقه."
  },
  "kw": {
   "en": "key fingerprint sha256",
   "ar": "بصمة مفتاح"
  }
 },
 {
  "slug": "audio-normalize",
  "cat": "media",
  "icon": "music",
  "match": [
   "audio/"
  ],
  "name": {
   "en": "Audio Normalizer",
   "ar": "تطبيع مستوى الصوت"
  },
  "desc": {
   "en": "Raise audio to a safe peak without distortion, download WAV.",
   "ar": "ارفع مستوى الصوت إلى ذروة آمنة دون تشويه ونزّل WAV."
  },
  "kw": {
   "en": "audio normalize volume peak",
   "ar": "تطبيع صوت مستوى"
  }
 },
 {
  "slug": "audio-mono",
  "cat": "media",
  "icon": "music",
  "match": [
   "audio/"
  ],
  "name": {
   "en": "Stereo to Mono Mixer",
   "ar": "تحويل الصوت إلى مونو"
  },
  "desc": {
   "en": "Mix stereo channels into one balanced mono track, WAV out.",
   "ar": "ادمج قناتي الستيريو في قناة واحدة متوازنة ونزّل WAV."
  },
  "kw": {
   "en": "audio mono stereo mix",
   "ar": "مونو ستيريو دمج صوت"
  }
 },
 {
  "slug": "music-scale",
  "cat": "media",
  "icon": "music",
  "match": [],
  "name": {
   "en": "Music Scale Generator",
   "ar": "مولّد السلالم الموسيقية"
  },
  "desc": {
   "en": "Notes of any scale: major, minor, pentatonic and more.",
   "ar": "نغمات أي سلم موسيقي: كبير وصغير وبنتاتونيك وغيرها."
  },
  "kw": {
   "en": "music scale notes major minor",
   "ar": "سلم موسيقي نغمات"
  }
 },
 {
  "slug": "note-interval",
  "cat": "media",
  "icon": "music",
  "match": [],
  "name": {
   "en": "Note Interval Calculator",
   "ar": "حاسبة المسافة بين نغمتين"
  },
  "desc": {
   "en": "The musical interval between two notes, name and semitones.",
   "ar": "المسافة الموسيقية بين نغمتين بالاسم وأنصاف الدرجات."
  },
  "kw": {
   "en": "interval notes semitones",
   "ar": "مسافة نغمتين موسيقية"
  }
 },
 {
  "slug": "drum-sequencer",
  "cat": "media",
  "icon": "music",
  "match": [],
  "name": {
   "en": "Step Drum Sequencer",
   "ar": "آلة إيقاع بسيطة"
  },
  "desc": {
   "en": "An 8-step drum machine: kick, snare and hi-hat synthesized live.",
   "ar": "آلة إيقاع 8 خطوات: كيك وسنير وهاي هات تُصنع بالمتصفح."
  },
  "kw": {
   "en": "drum sequencer beat kick snare",
   "ar": "إيقاع طبول آلة"
  }
 },
 {
  "slug": "image-gamma",
  "cat": "images",
  "icon": "palette",
  "match": [
   "image/"
  ],
  "name": {
   "en": "Image Gamma Correction",
   "ar": "تصحيح غاما للصور"
  },
  "desc": {
   "en": "Adjust mid-tone brightness with gamma correction.",
   "ar": "عدّل سطوع الدرجات الوسطى بتصحيح غاما دون حرق الأبيض والأسود."
  },
  "kw": {
   "en": "gamma brightness midtones",
   "ar": "غاما سطوع درجات"
  }
 },
 {
  "slug": "image-temperature",
  "cat": "images",
  "icon": "droplet",
  "match": [
   "image/"
  ],
  "name": {
   "en": "Image Colour Temperature",
   "ar": "حرارة ألوان الصورة"
  },
  "desc": {
   "en": "Warm up or cool down a photo's colour balance.",
   "ar": "اجعل الصورة أدفأ أو أبرد بتحويل توازن الألوان الأزرق والبرتقالي."
  },
  "kw": {
   "en": "temperature warm cool white balance",
   "ar": "حرارة ألوان دافئ بارد"
  }
 },
 {
  "slug": "image-hue-rotate",
  "cat": "images",
  "icon": "palette",
  "match": [
   "image/"
  ],
  "name": {
   "en": "Image Hue Rotation",
   "ar": "تدوير درجات ألوان الصورة"
  },
  "desc": {
   "en": "Rotate every colour in a photo around the colour wheel.",
   "ar": "دوّر كل ألوان الصورة حول عجلة الألوان بزاوية تختارها."
  },
  "kw": {
   "en": "hue rotate shift colours",
   "ar": "تدوير ألوان درجة"
  }
 },
 {
  "slug": "image-grid-split",
  "cat": "images",
  "icon": "list",
  "match": [
   "image/"
  ],
  "name": {
   "en": "Image Grid Splitter",
   "ar": "تقسيم الصورة إلى شبكة"
  },
  "desc": {
   "en": "Split an image into rows and columns, download all pieces as ZIP.",
   "ar": "قسّم صورة إلى صفوف وأعمدة ونزّل القطع كلها في ZIP واحد."
  },
  "kw": {
   "en": "grid split tiles slices",
   "ar": "تقسيم شبكة قطع"
  }
 },
 {
  "slug": "image-format-compare",
  "cat": "images",
  "icon": "image",
  "match": [
   "image/"
  ],
  "name": {
   "en": "Image Format Size Compare",
   "ar": "مقارنة أحجام صيغ الصورة"
  },
  "desc": {
   "en": "Compare your image as JPEG, PNG and WEBP at one quality.",
   "ar": "قارن حجم صورتك بصيغ JPEG وPNG وWEBP بنفس الجودة ونزّل الأصغر."
  },
  "kw": {
   "en": "format compare size jpeg png webp",
   "ar": "مقارنة صيغ حجم"
  }
 },
 {
  "slug": "pdf-n-up",
  "cat": "pdf",
  "icon": "list",
  "match": [
   ".pdf",
   "application/pdf"
  ],
  "name": {
   "en": "PDF N-up (2/4 per sheet)",
   "ar": "عدة صفحات PDF في صفحة"
  },
  "desc": {
   "en": "Place 2 or 4 PDF pages on one sheet for economical printing.",
   "ar": "ضع صفحتين أو أربع صفحات من PDF في ورقة واحدة للطباعة الموفرة."
  },
  "kw": {
   "en": "n-up 2up 4up print booklet",
   "ar": "صفحتين ورقة طباعة"
  }
 },
 {
  "slug": "pdf-fit-page",
  "cat": "pdf",
  "icon": "ruler",
  "match": [
   ".pdf",
   "application/pdf"
  ],
  "name": {
   "en": "Fit PDF Pages to Size",
   "ar": "ملاءمة صفحات PDF لمقاس"
  },
  "desc": {
   "en": "Scale every PDF page to fit A4 or Letter, keeping ratio.",
   "ar": "أعد تحجيم كل صفحات PDF لتناسب A4 أو Letter مع الحفاظ على النسبة."
  },
  "kw": {
   "en": "fit resize a4 letter scale",
   "ar": "ملاءمة مقاس تحجيم"
  }
 },
 {
  "slug": "pdf-remove-annotations",
  "cat": "pdf",
  "icon": "trash",
  "match": [
   ".pdf",
   "application/pdf"
  ],
  "name": {
   "en": "Remove PDF Annotations",
   "ar": "إزالة تعليقات PDF"
  },
  "desc": {
   "en": "Strip comments, highlights and annotation links from all pages.",
   "ar": "احذف التعليقات والتمييزات والروابط التوضيحية من كل الصفحات."
  },
  "kw": {
   "en": "annotations comments highlights remove",
   "ar": "تعليقات تمييز إزالة"
  }
 },
 {
  "slug": "pdf-set-metadata",
  "cat": "pdf",
  "icon": "fileText",
  "match": [
   ".pdf",
   "application/pdf"
  ],
  "name": {
   "en": "Set PDF Metadata",
   "ar": "تعيين بيانات PDF الوصفية"
  },
  "desc": {
   "en": "Write title, author, subject and keywords into a PDF.",
   "ar": "اكتب عنوان المستند والمؤلف والموضوع والكلمات المفتاحية داخل PDF."
  },
  "kw": {
   "en": "metadata title author subject",
   "ar": "بيانات وصفية عنوان مؤلف"
  }
 },
 {
  "slug": "pdf-move-page",
  "cat": "pdf",
  "icon": "swap",
  "match": [
   ".pdf",
   "application/pdf"
  ],
  "name": {
   "en": "Move PDF Page",
   "ar": "نقل صفحة داخل PDF"
  },
  "desc": {
   "en": "Move one page to a new position inside the same PDF.",
   "ar": "انقل صفحة من موضعها إلى موضع جديد داخل نفس الملف."
  },
  "kw": {
   "en": "move page reorder position",
   "ar": "نقل صفحة ترتيب"
  }
 },
 {
  "slug": "csv-column-stats",
  "cat": "data",
  "icon": "calc",
  "match": [
   ".csv",
   "text/csv"
  ],
  "name": {
   "en": "CSV Column Statistics with Deviation",
   "ar": "إحصائيات أعمدة CSV مع الانحراف"
  },
  "desc": {
   "en": "Per numeric column: count, sum, average, min, max, deviation.",
   "ar": "لكل عمود رقمي: العدد والمجموع والمتوسط والأدنى والأعلى والانحراف."
  },
  "kw": {
   "en": "csv statistics column average",
   "ar": "إحصائيات أعمدة متوسط"
  }
 },
 {
  "slug": "csv-transpose",
  "cat": "data",
  "icon": "swap",
  "match": [
   ".csv",
   "text/csv"
  ],
  "name": {
   "en": "CSV Transpose",
   "ar": "قلب صفوف وأعمدة CSV"
  },
  "desc": {
   "en": "Turn table rows into columns and columns into rows.",
   "ar": "حوّل صفوف الجدول إلى أعمدة وأعمدته إلى صفوف."
  },
  "kw": {
   "en": "transpose csv flip rows columns",
   "ar": "قلب صفوف أعمدة"
  }
 },
 {
  "slug": "properties-json",
  "cat": "data",
  "icon": "braces",
  "match": [
   ".json",
   "application/json"
  ],
  "name": {
   "en": "Properties ⇄ JSON",
   "ar": "ملفات Properties ⇄ JSON"
  },
  "desc": {
   "en": "Convert Java .properties config files to JSON and back.",
   "ar": "حوّل ملفات إعدادات Java ‏.properties إلى JSON والعكس."
  },
  "kw": {
   "en": "properties java config json",
   "ar": "إعدادات تحويل"
  }
 },
 {
  "slug": "apache-log-csv",
  "cat": "data",
  "icon": "list",
  "match": [
   ".csv",
   "text/csv"
  ],
  "name": {
   "en": "Apache Log to CSV",
   "ar": "سجل Apache إلى CSV"
  },
  "desc": {
   "en": "Turn Apache/Nginx access log lines into an analysable CSV.",
   "ar": "حوّل سطور سجل وصول Apache/Nginx إلى جدول CSV قابل للتحليل."
  },
  "kw": {
   "en": "apache nginx log csv access",
   "ar": "سجل خادم تحليل"
  }
 },
 {
  "slug": "vcard-csv",
  "cat": "data",
  "icon": "list",
  "match": [
   ".csv",
   "text/csv"
  ],
  "name": {
   "en": "vCard to CSV",
   "ar": "جهات اتصال vCard إلى CSV"
  },
  "desc": {
   "en": "Convert a .vcf contacts file into a CSV of names, phones, emails.",
   "ar": "حوّل ملف جهات اتصال .vcf إلى جدول CSV بالأسماء والهواتف والبريد."
  },
  "kw": {
   "en": "vcard vcf contacts csv",
   "ar": "جهات اتصال"
  }
 },
 {
  "slug": "oauth-pkce",
  "cat": "developer",
  "icon": "key",
  "match": [],
  "name": {
   "en": "OAuth PKCE Generator",
   "ar": "مولّد PKCE لـ OAuth"
  },
  "desc": {
   "en": "Generate a code_verifier and its S256 code_challenge for OAuth.",
   "ar": "ولّد code_verifier وبصمة S256 ‏(code_challenge) لتسجيل دخول OAuth آمن."
  },
  "kw": {
   "en": "oauth pkce code verifier challenge",
   "ar": "تسجيل دخول"
  }
 },
 {
  "slug": "string-escape",
  "cat": "developer",
  "icon": "code",
  "match": [],
  "name": {
   "en": "String Escaper",
   "ar": "تهريب النصوص للكود"
  },
  "desc": {
   "en": "Escape text for safe pasting into JavaScript, JSON, SQL or Shell.",
   "ar": "هرّب أي نص للصقه بأمان في JavaScript أو JSON أو SQL أو Shell."
  },
  "kw": {
   "en": "escape string quote sql shell",
   "ar": "تهريب نص اقتباس"
  }
 },
 {
  "slug": "bit-operations",
  "cat": "developer",
  "icon": "binary",
  "match": [],
  "name": {
   "en": "Bitwise Operations Calculator",
   "ar": "حاسبة العمليات البتّية"
  },
  "desc": {
   "en": "AND, OR, XOR and shifts with binary and hex display.",
   "ar": "عمليات AND وOR وXOR والإزاحة مع العرض الثنائي والست عشري."
  },
  "kw": {
   "en": "bitwise and or xor shift binary",
   "ar": "بت عمليات ثنائي"
  }
 },
 {
  "slug": "ulid-generator",
  "cat": "developer",
  "icon": "dice",
  "match": [],
  "name": {
   "en": "ULID Generator",
   "ar": "مولّد ULID"
  },
  "desc": {
   "en": "Time-ordered 26-character ULID identifiers, one or a batch.",
   "ar": "معرّفات ULID مرتبة زمنياً من 26 حرفاً، واحداً أو دفعة."
  },
  "kw": {
   "en": "ulid identifier sortable",
   "ar": "معرف مرتب"
  }
 },
 {
  "slug": "ipv6-tool",
  "cat": "developer",
  "icon": "globe",
  "match": [],
  "name": {
   "en": "IPv6 Expand & Compress",
   "ar": "توسيع وضغط IPv6"
  },
  "desc": {
   "en": "Expand an IPv6 address to full form or compress it to shortest.",
   "ar": "وسّع عنوان IPv6 لصيغته الكاملة أو اضغطه لأقصر صيغة صحيحة."
  },
  "kw": {
   "en": "ipv6 expand compress address",
   "ar": "عنوان توسيع ضغط"
  }
 },
 {
  "slug": "zalgo-text",
  "cat": "text",
  "icon": "text",
  "match": [],
  "name": {
   "en": "Zalgo Text Generator",
   "ar": "نص زالغو المزخرف"
  },
  "desc": {
   "en": "Stack combining marks above and below letters, intensity adjustable.",
   "ar": "أضف علامات تشكيل متراكمة فوق الحروف وتحتها بدرجة تتحكم بها."
  },
  "kw": {
   "en": "zalgo glitch combining marks",
   "ar": "زالغو مزخرف تشكيل"
  }
 },
 {
  "slug": "upside-down-text",
  "cat": "text",
  "icon": "swap",
  "match": [],
  "name": {
   "en": "Upside Down Text",
   "ar": "قلب النص رأساً على عقب"
  },
  "desc": {
   "en": "Flip English text into upside-down Unicode letters.",
   "ar": "حوّل النص الإنجليزي إلى حروف مقلوبة تُقرأ عند قلب الشاشة."
  },
  "kw": {
   "en": "upside down flip rotate text",
   "ar": "قلب نص مقلوب"
  }
 },
 {
  "slug": "braille-converter",
  "cat": "text",
  "icon": "text",
  "match": [],
  "name": {
   "en": "Braille Converter",
   "ar": "محوّل برايل"
  },
  "desc": {
   "en": "Convert English text and numbers to Braille and back (grade 1).",
   "ar": "حوّل النص الإنجليزي والأرقام إلى برايل والعكس (الدرجة الأولى)."
  },
  "kw": {
   "en": "braille blind dots converter",
   "ar": "برايل مكفوفين"
  }
 },
 {
  "slug": "nato-phonetic",
  "cat": "text",
  "icon": "list",
  "match": [],
  "name": {
   "en": "NATO Phonetic Alphabet",
   "ar": "أبجدية الناتو الصوتية"
  },
  "desc": {
   "en": "Convert letters and digits to NATO words (Alfa, Bravo…) and back.",
   "ar": "حوّل الحروف والأرقام إلى كلمات الناتو (Alfa, Bravo…) والعكس."
  },
  "kw": {
   "en": "nato phonetic alfa bravo alphabet",
   "ar": "ناتو صوتية"
  }
 },
 {
  "slug": "arabic-number-words",
  "cat": "text",
  "icon": "text",
  "match": [],
  "name": {
   "en": "Arabic Number to Words",
   "ar": "الأرقام بالحروف العربية"
  },
  "desc": {
   "en": "Write any number up to billions in Arabic words, optional currency.",
   "ar": "اكتب أي عدد حتى المليارات بالحروف العربية، مع عملة اختيارية."
  },
  "kw": {
   "en": "arabic number words tafqeet",
   "ar": "أرقام حروف تفقيط"
  }
 },
 {
  "slug": "css-clamp",
  "cat": "design",
  "icon": "ruler",
  "match": [],
  "name": {
   "en": "CSS clamp() Generator",
   "ar": "مولّد CSS clamp للخطوط"
  },
  "desc": {
   "en": "Fluid type that scales between two sizes with one clamp().",
   "ar": "خط سائل يتدرج بين مقاسين حسب عرض الشاشة بصيغة clamp واحدة."
  },
  "kw": {
   "en": "clamp fluid typography responsive",
   "ar": "خط سائل متجاوب"
  }
 },
 {
  "slug": "css-grid-areas",
  "cat": "design",
  "icon": "list",
  "match": [],
  "name": {
   "en": "CSS Grid Areas Generator",
   "ar": "مولّد مناطق CSS Grid"
  },
  "desc": {
   "en": "Sketch your layout with area names, get grid-template-areas CSS.",
   "ar": "ارسم شبكتك بأسماء المناطق واحصل على grid-template-areas جاهزة."
  },
  "kw": {
   "en": "grid areas template layout",
   "ar": "شبكة مناطق تخطيط"
  }
 },
 {
  "slug": "css-selection",
  "cat": "design",
  "icon": "palette",
  "match": [],
  "name": {
   "en": "CSS ::selection Generator",
   "ar": "مولّد لون تحديد النص"
  },
  "desc": {
   "en": "Selection background and text colours when visitors highlight text.",
   "ar": "لون خلفية ونص التحديد عند تظليل الزائر للنص في موقعك."
  },
  "kw": {
   "en": "selection highlight colour",
   "ar": "تحديد نص تظليل"
  }
 },
 {
  "slug": "css-focus-ring",
  "cat": "design",
  "icon": "palette",
  "match": [],
  "name": {
   "en": "CSS Focus Ring Generator",
   "ar": "مولّد إطار التركيز"
  },
  "desc": {
   "en": "A clear :focus-visible ring with width, colour and offset.",
   "ar": "حلقة تركيز واضحة لعناصر :focus-visible بسماكة ولون وإزاحة."
  },
  "kw": {
   "en": "focus ring outline accessibility",
   "ar": "تركيز إطار وصول"
  }
 },
 {
  "slug": "css-list-style",
  "cat": "design",
  "icon": "list",
  "match": [],
  "name": {
   "en": "CSS List Marker Generator",
   "ar": "مولّد علامات القوائم"
  },
  "desc": {
   "en": "Custom list markers: symbols, numbers and spacing via ::marker.",
   "ar": "علامات قوائم مخصصة: رموز وأرقام ومسافات بأسلوب ::marker."
  },
  "kw": {
   "en": "list marker bullet style",
   "ar": "قائمة علامات نقاط"
  }
 },
 {
  "slug": "docx-to-text",
  "cat": "files",
  "icon": "fileText",
  "match": [
   ".docx"
  ],
  "name": {
   "en": "DOCX to Text",
   "ar": "Word إلى نص"
  },
  "desc": {
   "en": "Extract the full text of a Word .docx in your browser.",
   "ar": "استخرج نص مستند Word ‏(.docx) كاملاً في متصفحك دون رفع."
  },
  "kw": {
   "en": "docx word extract text",
   "ar": "وورد استخراج نص"
  }
 },
 {
  "slug": "xlsx-to-csv",
  "cat": "files",
  "icon": "database",
  "match": [
   ".xlsx"
  ],
  "name": {
   "en": "XLSX to CSV",
   "ar": "Excel إلى CSV"
  },
  "desc": {
   "en": "Convert the first sheet of an Excel .xlsx file to CSV.",
   "ar": "حوّل الورقة الأولى من ملف Excel ‏(.xlsx) إلى CSV."
  },
  "kw": {
   "en": "xlsx excel csv sheet",
   "ar": "إكسل جدول تحويل"
  }
 },
 {
  "slug": "pptx-to-text",
  "cat": "files",
  "icon": "fileText",
  "match": [
   ".pptx"
  ],
  "name": {
   "en": "PPTX to Text",
   "ar": "PowerPoint إلى نص"
  },
  "desc": {
   "en": "Extract the text of every slide from a PowerPoint .pptx.",
   "ar": "استخرج نص كل شريحة من عرض PowerPoint ‏(.pptx)."
  },
  "kw": {
   "en": "pptx powerpoint slides text",
   "ar": "شرائح عرض"
  }
 },
 {
  "slug": "epub-info",
  "cat": "files",
  "icon": "fileText",
  "match": [
   ".epub"
  ],
  "name": {
   "en": "EPUB Book Info",
   "ar": "معلومات كتاب EPUB"
  },
  "desc": {
   "en": "Read an EPUB's title, author, language and chapter list.",
   "ar": "اقرأ عنوان الكتاب الإلكتروني ومؤلفه ولغته وفصوله من ملف EPUB."
  },
  "kw": {
   "en": "epub ebook book metadata",
   "ar": "كتاب إلكتروني معلومات"
  }
 },
 {
  "slug": "mp3-id3",
  "cat": "files",
  "icon": "music",
  "match": [
   "audio/"
  ],
  "name": {
   "en": "MP3 ID3 Tag Viewer",
   "ar": "وسوم MP3 ‏(ID3)"
  },
  "desc": {
   "en": "Read title, artist, album and year from an MP3's ID3 tags.",
   "ar": "اقرأ عنوان الأغنية والفنان والألبوم والسنة من وسوم ID3 داخل MP3."
  },
  "kw": {
   "en": "mp3 id3 tags title artist",
   "ar": "وسوم أغنية فنان"
  }
 },
 {
  "slug": "zodiac-sign",
  "cat": "utilities",
  "icon": "calendar",
  "match": [],
  "name": {
   "en": "Zodiac Sign Finder",
   "ar": "برجك من تاريخ ميلادك"
  },
  "desc": {
   "en": "Your sun sign, its element and traits from your birth day and month.",
   "ar": "اعرف برجك الشمسي وعنصره وصفاته من يوم وشهر ميلادك."
  },
  "kw": {
   "en": "zodiac sign horoscope birth",
   "ar": "برج ميلاد فلك"
  }
 },
 {
  "slug": "water-intake",
  "cat": "utilities",
  "icon": "droplet",
  "match": [],
  "name": {
   "en": "Water Intake Calculator",
   "ar": "حاسبة شرب الماء"
  },
  "desc": {
   "en": "Suggested daily water from your weight, activity and heat.",
   "ar": "كمية الماء اليومية المقترحة حسب وزنك ونشاطك وحرارة الجو."
  },
  "kw": {
   "en": "water intake hydration drink",
   "ar": "ماء شرب ترطيب"
  }
 },
 {
  "slug": "caffeine-calculator",
  "cat": "utilities",
  "icon": "timer",
  "match": [],
  "name": {
   "en": "Caffeine Half-Life Calculator",
   "ar": "حاسبة الكافيين في جسمك"
  },
  "desc": {
   "en": "How much caffeine is left in you now and when it drops for sleep.",
   "ar": "كم بقي من الكافيين في جسمك الآن ومتى ينخفض لمستوى النوم."
  },
  "kw": {
   "en": "caffeine coffee half life sleep",
   "ar": "كافيين قهوة نوم"
  }
 },
 {
  "slug": "ring-size",
  "cat": "utilities",
  "icon": "ruler",
  "match": [],
  "name": {
   "en": "Ring Size Converter",
   "ar": "محوّل مقاسات الخواتم"
  },
  "desc": {
   "en": "Convert US and EU ring sizes and inner diameter in millimetres.",
   "ar": "حوّل بين مقاس الخاتم الأمريكي والأوروبي وقطر الإصبع بالمليمتر."
  },
  "kw": {
   "en": "ring size diameter finger",
   "ar": "خاتم مقاس قطر"
  }
 },
 {
  "slug": "lottery-picker",
  "cat": "utilities",
  "icon": "dice",
  "match": [],
  "name": {
   "en": "Random Number Picker",
   "ar": "منتقي أرقام عشوائية"
  },
  "desc": {
   "en": "Pick unique numbers from your range, with optional bonus numbers.",
   "ar": "اختر أرقاماً فريدة من نطاق تختاره، مع أرقام إضافية اختيارية."
  },
  "kw": {
   "en": "lottery random pick numbers",
   "ar": "يانصيب أرقام عشوائية"
  }
 },
 {
  "slug": "npv-irr",
  "cat": "business",
  "icon": "calc",
  "match": [],
  "name": {
   "en": "NPV & IRR Calculator",
   "ar": "صافي القيمة الحالية وIRR"
  },
  "desc": {
   "en": "Judge a project from its cash flows: NPV and internal rate of return.",
   "ar": "قيّم مشروعاً من تدفقاته النقدية: NPV ومعدل العائد الداخلي IRR."
  },
  "kw": {
   "en": "npv irr cash flow investment",
   "ar": "قيمة حالية عائد استثمار"
  }
 },
 {
  "slug": "depreciation",
  "cat": "business",
  "icon": "calc",
  "match": [],
  "name": {
   "en": "Depreciation Calculator",
   "ar": "حاسبة الإهلاك"
  },
  "desc": {
   "en": "Asset depreciation schedule: straight-line or declining balance.",
   "ar": "جدول إهلاك الأصول: القسط الثابت أو الرصيد المتناقص سنة بسنة."
  },
  "kw": {
   "en": "depreciation asset book value",
   "ar": "إهلاك أصول قيمة دفترية"
  }
 },
 {
  "slug": "rent-vs-buy",
  "cat": "business",
  "icon": "briefcase",
  "match": [],
  "name": {
   "en": "Rent vs Buy Calculator",
   "ar": "إيجار أم شراء منزل؟"
  },
  "desc": {
   "en": "Compare renting with buying over years: payments, upkeep, resale.",
   "ar": "قارن كلفة الإيجار بشراء منزل عبر سنوات: أقساط وصيانة وقيمة بيع."
  },
  "kw": {
   "en": "rent buy house mortgage",
   "ar": "إيجار شراء منزل قرض"
  }
 },
 {
  "slug": "discount-stack",
  "cat": "business",
  "icon": "percent",
  "match": [],
  "name": {
   "en": "Stacked Discount Calculator",
   "ar": "الخصومات المتراكبة"
  },
  "desc": {
   "en": "Discount on discount: the true effective rate and price per stage.",
   "ar": "خصم فوق خصم: النسبة الفعلية النهائية والسعر بعد كل مرحلة."
  },
  "kw": {
   "en": "stacked discount effective sale",
   "ar": "خصم متراكب تخفيض"
  }
 },
 {
  "slug": "aov-calculator",
  "cat": "business",
  "icon": "briefcase",
  "match": [],
  "name": {
   "en": "Average Order Value (AOV)",
   "ar": "متوسط قيمة الطلب AOV"
  },
  "desc": {
   "en": "Average order value and orders needed to hit your sales target.",
   "ar": "متوسط قيمة الطلب وعدد الطلبات اللازمة لبلوغ هدف مبيعاتك."
  },
  "kw": {
   "en": "aov average order value sales",
   "ar": "متوسط طلب مبيعات"
  }
 },
 {
  "slug": "mailto-builder",
  "cat": "social",
  "icon": "share",
  "match": [],
  "name": {
   "en": "Mailto Link Builder",
   "ar": "منشئ روابط البريد mailto"
  },
  "desc": {
   "en": "A ready mailto link with subject, body, CC and BCC for contact buttons.",
   "ar": "رابط بريد جاهز بالموضوع والنص ونسخ CC وBCC لزر «راسلنا»."
  },
  "kw": {
   "en": "mailto email link subject",
   "ar": "بريد رابط موضوع"
  }
 },
 {
  "slug": "share-link-builder",
  "cat": "social",
  "icon": "share",
  "match": [],
  "name": {
   "en": "Share Link Builder",
   "ar": "منشئ روابط المشاركة"
  },
  "desc": {
   "en": "Ready share links for X, Facebook, LinkedIn, WhatsApp and Telegram.",
   "ar": "روابط مشاركة جاهزة لـ X وفيسبوك ولينكدإن وواتساب وتيليغرام."
  },
  "kw": {
   "en": "share links social intent",
   "ar": "مشاركة روابط"
  }
 },
 {
  "slug": "youtube-thumbnail",
  "cat": "social",
  "icon": "image",
  "match": [],
  "name": {
   "en": "YouTube Thumbnail Getter",
   "ar": "صور مصغّرة يوتيوب"
  },
  "desc": {
   "en": "Get any YouTube video's thumbnail in every size from its link.",
   "ar": "احصل على الصورة المصغّرة لأي فيديو يوتيوب بكل المقاسات من رابطه."
  },
  "kw": {
   "en": "youtube thumbnail image video",
   "ar": "مصغرة يوتيوب صورة"
  }
 },
 {
  "slug": "meme-generator",
  "cat": "social",
  "icon": "image",
  "match": [
   "image/"
  ],
  "name": {
   "en": "Meme Generator",
   "ar": "صانع الميمات"
  },
  "desc": {
   "en": "Bold top and bottom text on your image — download the meme.",
   "ar": "نص علوي وسفلي بخط عريض على صورتك، ثم نزّل الميم جاهزاً."
  },
  "kw": {
   "en": "meme generator caption image",
   "ar": "ميم صورة نص"
  }
 },
 {
  "slug": "emoji-combo",
  "cat": "social",
  "icon": "dice",
  "match": [],
  "name": {
   "en": "Emoji Combo Generator",
   "ar": "مولّد توليفات إيموجي"
  },
  "desc": {
   "en": "Random emoji combos by mood for post titles and bios.",
   "ar": "توليفات إيموجي عشوائية حسب المزاج لعناوين منشوراتك وسيرتك."
  },
  "kw": {
   "en": "emoji combo random mood",
   "ar": "إيموجي توليفة مزاج"
  }
 },
 {
  "slug": "ssh-fingerprint",
  "cat": "security",
  "icon": "key",
  "match": [],
  "name": {
   "en": "SSH Key Fingerprint",
   "ar": "بصمة مفتاح SSH"
  },
  "desc": {
   "en": "The SHA256 fingerprint of an SSH public key, exactly as OpenSSH shows.",
   "ar": "بصمة SHA256 لمفتاح SSH العام بنفس صيغة OpenSSH تماماً."
  },
  "kw": {
   "en": "ssh fingerprint public key openssh",
   "ar": "بصمة مفتاح"
  }
 },
 {
  "slug": "iban-generator",
  "cat": "security",
  "icon": "shield",
  "match": [],
  "name": {
   "en": "IBAN Generator",
   "ar": "مولّد IBAN"
  },
  "desc": {
   "en": "Generate a structurally valid IBAN with correct check digits.",
   "ar": "ولّد رقم IBAN صحيح البنية بأرقام تحقق سليمة لأي دولة ورقم حساب."
  },
  "kw": {
   "en": "iban generate check digits",
   "ar": "توليد رقم حساب دولي"
  }
 },
 {
  "slug": "luhn-generator",
  "cat": "security",
  "icon": "hash",
  "match": [],
  "name": {
   "en": "Luhn Number Generator",
   "ar": "مولّد أرقام Luhn"
  },
  "desc": {
   "en": "Complete any prefix with a valid Luhn check digit for form testing.",
   "ar": "أكمل أي بادئة برقم تحقق Luhn صحيح لاختبار نماذج الدفع."
  },
  "kw": {
   "en": "luhn check digit generate",
   "ar": "رقم تحقق توليد"
  }
 },
 {
  "slug": "ecdsa-keygen",
  "cat": "security",
  "icon": "key",
  "match": [],
  "name": {
   "en": "ECDSA Key Generator",
   "ar": "مولّد مفاتيح ECDSA"
  },
  "desc": {
   "en": "An ECDSA P-256 key pair in PEM, generated only on your device.",
   "ar": "زوج مفاتيح ECDSA ‏(P-256) بصيغة PEM يُولّد على جهازك فقط."
  },
  "kw": {
   "en": "ecdsa key pair pem p-256",
   "ar": "مفاتيح توليد"
  }
 },
 {
  "slug": "random-mac",
  "cat": "security",
  "icon": "dice",
  "match": [],
  "name": {
   "en": "Random MAC Address",
   "ar": "مولّد عناوين MAC"
  },
  "desc": {
   "en": "Random MAC addresses in colon, hyphen and Cisco formats.",
   "ar": "عناوين MAC عشوائية بصيغ النقطتين والشرطة وسيسكو."
  },
  "kw": {
   "en": "mac address random network",
   "ar": "عنوان شبكة عشوائي"
  }
 },
 {
  "slug": "audio-speed",
  "cat": "media",
  "icon": "music",
  "match": [
   "audio/"
  ],
  "name": {
   "en": "Audio Speed Changer",
   "ar": "تغيير سرعة الصوت"
  },
  "desc": {
   "en": "Speed up or slow down audio, download WAV (pitch shifts too).",
   "ar": "سرّع أو بطّئ ملفاً صوتياً ونزّله WAV (تتغير حدة الصوت مع السرعة)."
  },
  "kw": {
   "en": "audio speed tempo faster slower",
   "ar": "سرعة صوت تسريع"
  }
 },
 {
  "slug": "audio-silence-trim",
  "cat": "media",
  "icon": "music",
  "match": [
   "audio/"
  ],
  "name": {
   "en": "Audio Silence Trimmer",
   "ar": "قصّ صمت الصوت"
  },
  "desc": {
   "en": "Automatically cut silence from a recording's start and end.",
   "ar": "احذف الصمت من بداية التسجيل ونهايته تلقائياً ونزّل WAV."
  },
  "kw": {
   "en": "silence trim audio cut",
   "ar": "صمت قص تسجيل"
  }
 },
 {
  "slug": "audio-echo",
  "cat": "media",
  "icon": "music",
  "match": [
   "audio/"
  ],
  "name": {
   "en": "Audio Echo Effect",
   "ar": "صدى صوتي Echo"
  },
  "desc": {
   "en": "Add echo with adjustable delay and decay to any audio file.",
   "ar": "أضف صدى بتأخير وتلاشٍ تتحكم بهما إلى أي ملف صوتي."
  },
  "kw": {
   "en": "echo delay reverb audio",
   "ar": "صدى تأخير صوت"
  }
 },
 {
  "slug": "audio-merge",
  "cat": "media",
  "icon": "music",
  "match": [
   "audio/"
  ],
  "name": {
   "en": "Audio Merger",
   "ar": "دمج ملفين صوتيين"
  },
  "desc": {
   "en": "Join two audio clips one after another into a single WAV.",
   "ar": "ادمج مقطعين صوتيين واحداً بعد الآخر في ملف WAV واحد."
  },
  "kw": {
   "en": "merge join audio concat",
   "ar": "دمج صوت مقطعين"
  }
 },
 {
  "slug": "guitar-tuner",
  "cat": "media",
  "icon": "music",
  "match": [
   ".tar"
  ],
  "name": {
   "en": "Guitar Tuner",
   "ar": "ضابط أوتار الغيتار"
  },
  "desc": {
   "en": "Tune your guitar with the mic: nearest note and cents deviation.",
   "ar": "اضبط أوتار غيتارك بالميكروفون: النغمة الأقرب وانحرافها بالسنت."
  },
  "kw": {
   "en": "guitar tuner pitch microphone",
   "ar": "غيتار ضبط نغمة"
  }
 },
 {
  "slug": "image-histogram",
  "cat": "images",
  "icon": "palette",
  "match": [
   "image/"
  ],
  "name": {
   "en": "Image Histogram Analyzer",
   "ar": "محلّل هيستوغرام الصور"
  },
  "desc": {
   "en": "Plot luminance and RGB channel distribution with mean, median and clipping.",
   "ar": "رسم توزيع الإضاءة وقنوات RGB مع المتوسط والوسيط ونسب القصّ."
  },
  "kw": {
   "en": "histogram exposure luminance",
   "ar": "هيستوغرام إضاءة تعريض"
  }
 },
 {
  "slug": "image-anaglyph",
  "cat": "images",
  "icon": "image",
  "match": [
   "image/"
  ],
  "name": {
   "en": "3D Anaglyph Maker",
   "ar": "صورة ثلاثية الأبعاد Anaglyph"
  },
  "desc": {
   "en": "Turn a photo into a red-cyan 3D anaglyph for 3D glasses.",
   "ar": "حوّل صورتك إلى صورة ثلاثية الأبعاد تُشاهد بنظارات أحمر وسماوي."
  },
  "kw": {
   "en": "anaglyph 3d red cyan",
   "ar": "ثلاثية نظارات"
  }
 },
 {
  "slug": "image-halftone",
  "cat": "images",
  "icon": "dice",
  "match": [
   "audio/"
  ],
  "name": {
   "en": "Halftone Effect",
   "ar": "تأثير الهافتون الطباعي"
  },
  "desc": {
   "en": "Convert a photo into halftone dots like newspaper print.",
   "ar": "حوّل الصورة إلى نقاط هافتون كصور الصحف والمطبوعات القديمة."
  },
  "kw": {
   "en": "halftone dots newspaper",
   "ar": "نقاط طباعة صحيفة"
  }
 },
 {
  "slug": "image-kaleidoscope",
  "cat": "images",
  "icon": "palette",
  "match": [
   "image/"
  ],
  "name": {
   "en": "Kaleidoscope Maker",
   "ar": "مشكال كاليدوسكوب"
  },
  "desc": {
   "en": "Create rotating symmetric patterns from any photo, choosing the segments.",
   "ar": "اصنع زخارف متناظرة دوّارة من أي صورة بعدد قطاعات تختاره."
  },
  "kw": {
   "en": "kaleidoscope pattern symmetry",
   "ar": "زخرفة تناظر مشكال"
  }
 },
 {
  "slug": "image-fisheye",
  "cat": "images",
  "icon": "globe",
  "match": [
   "image/"
  ],
  "name": {
   "en": "Fisheye Lens Effect",
   "ar": "عدسة عين السمكة"
  },
  "desc": {
   "en": "Warp a photo with a fisheye or pincushion lens at your strength.",
   "ar": "شوّه الصورة بعدسة عين سمكة أو عدسة مقعّرة بقوة تتحكم بها."
  },
  "kw": {
   "en": "fisheye lens distortion barrel",
   "ar": "عدسة تشويه"
  }
 },
 {
  "slug": "pdf-compare",
  "cat": "pdf",
  "icon": "list",
  "match": [
   ".pdf",
   "application/pdf"
  ],
  "name": {
   "en": "Compare Two PDFs",
   "ar": "مقارنة ملفي PDF"
  },
  "desc": {
   "en": "Compare two PDFs: pages, sizes, metadata and their differences.",
   "ar": "قارن ملفين: الصفحات والمقاسات والبيانات الوصفية والفروق بينهما."
  },
  "kw": {
   "en": "compare pdf diff difference",
   "ar": "مقارنة فروق"
  }
 },
 {
  "slug": "pdf-outline-links",
  "cat": "pdf",
  "icon": "list",
  "match": [
   ".pdf",
   "application/pdf"
  ],
  "name": {
   "en": "PDF Outline & Links",
   "ar": "فهرس وروابط PDF"
  },
  "desc": {
   "en": "Extract a PDF outline (bookmarks) and every hyperlink inside it.",
   "ar": "استخرج عناوين فهرس PDF وكل الروابط التشعبية داخله."
  },
  "kw": {
   "en": "outline bookmarks links",
   "ar": "فهرس روابط عناوين"
  }
 },
 {
  "slug": "pdf-fonts-list",
  "cat": "pdf",
  "icon": "text",
  "match": [
   ".pdf",
   "application/pdf"
  ],
  "name": {
   "en": "PDF Fonts Lister",
   "ar": "خطوط ملف PDF"
  },
  "desc": {
   "en": "List every font used in a PDF and whether it is embedded.",
   "ar": "اعرف كل الخطوط المستخدمة في PDF وهل هي مضمّنة في الملف."
  },
  "kw": {
   "en": "fonts embedded typeface",
   "ar": "خطوط مضمنة"
  }
 },
 {
  "slug": "pdf-extract-images",
  "cat": "pdf",
  "icon": "image",
  "match": [
   ".pdf",
   "application/pdf"
  ],
  "name": {
   "en": "Extract PDF Images",
   "ar": "استخراج صور PDF"
  },
  "desc": {
   "en": "Pull the embedded images out of a PDF into one ZIP file.",
   "ar": "استخرج الصور المضمّنة داخل PDF واحفظها في ملف ZIP واحد."
  },
  "kw": {
   "en": "extract images embedded",
   "ar": "استخراج صور مضمنة"
  }
 },
 {
  "slug": "pdf-form-fields",
  "cat": "pdf",
  "icon": "fileText",
  "match": [
   ".pdf",
   "application/pdf"
  ],
  "name": {
   "en": "PDF Form Field Creator",
   "ar": "إضافة حقول نموذج PDF"
  },
  "desc": {
   "en": "Add a fillable text field or checkbox to any PDF page.",
   "ar": "أضف حقل نص أو مربع اختيار قابلاً للتعبئة إلى أي صفحة PDF."
  },
  "kw": {
   "en": "form field fillable checkbox",
   "ar": "نموذج حقل تعبئة"
  }
 },
 {
  "slug": "csv-pivot",
  "cat": "data",
  "icon": "database",
  "match": [
   ".csv",
   "text/csv"
  ],
  "name": {
   "en": "CSV Pivot Table",
   "ar": "جدول محوري CSV Pivot"
  },
  "desc": {
   "en": "Summarise CSV with a pivot table: rows, columns, sum, average or count.",
   "ar": "لخّص CSV بجدول محوري: صفوف وأعمدة ومجموع أو متوسط أو عدّ."
  },
  "kw": {
   "en": "pivot table summary",
   "ar": "محوري تلخيص تجميع"
  }
 },
 {
  "slug": "json-schema-validator",
  "cat": "data",
  "icon": "check",
  "match": [
   ".json",
   "application/json"
  ],
  "name": {
   "en": "JSON Schema Validator",
   "ar": "التحقق من JSON Schema"
  },
  "desc": {
   "en": "Validate JSON data against a JSON Schema with precise error paths.",
   "ar": "تحقق من بيانات JSON مقابل مخطط Schema مع قائمة أخطاء دقيقة."
  },
  "kw": {
   "en": "json schema validate",
   "ar": "تحقق مخطط"
  }
 },
 {
  "slug": "csv-join",
  "cat": "data",
  "icon": "database",
  "match": [
   ".csv",
   "text/csv"
  ],
  "name": {
   "en": "CSV Join (Two Tables)",
   "ar": "دمج جدولين CSV بمفتاح"
  },
  "desc": {
   "en": "Join two CSV tables on a shared key: inner, left, right or full.",
   "ar": "ادمج جدولَي CSV على عمود مشترك: داخلي أو يساري أو كامل."
  },
  "kw": {
   "en": "join merge tables key",
   "ar": "دمج جداول مفتاح"
  }
 },
 {
  "slug": "geojson-analyzer",
  "cat": "data",
  "icon": "globe",
  "match": [
   ".json",
   "application/json"
  ],
  "name": {
   "en": "GeoJSON Analyzer",
   "ar": "محلّل GeoJSON"
  },
  "desc": {
   "en": "Analyse GeoJSON: features, bounds, distances and a map preview.",
   "ar": "حلّل ملف GeoJSON: المعالم والحدود والمسافات ومعاينة خريطة."
  },
  "kw": {
   "en": "geojson map features gis",
   "ar": "خريطة معالم"
  }
 },
 {
  "slug": "ical-parser",
  "cat": "data",
  "icon": "calendar",
  "match": [],
  "name": {
   "en": "ICS Calendar Parser",
   "ar": "قارئ تقويم ICS"
  },
  "desc": {
   "en": "Read an ICS calendar file and list its events sorted, with CSV export.",
   "ar": "اقرأ ملف تقويم ICS واعرض أحداثه مرتبة مع تصدير CSV."
  },
  "kw": {
   "en": "ics ical calendar events",
   "ar": "تقويم أحداث"
  }
 },
 {
  "slug": "dns-records-builder",
  "cat": "developer",
  "icon": "globe",
  "match": [],
  "name": {
   "en": "DNS Records Builder",
   "ar": "باني سجلات DNS"
  },
  "desc": {
   "en": "Build SPF, DMARC, DKIM and CAA records ready to paste into DNS.",
   "ar": "ابنِ سجلات SPF وDMARC وDKIM وCAA جاهزة للصق في DNS."
  },
  "kw": {
   "en": "dns spf dmarc dkim caa",
   "ar": "سجلات نطاق"
  }
 },
 {
  "slug": "sitemap-generator",
  "cat": "developer",
  "icon": "list",
  "match": [],
  "name": {
   "en": "Sitemap XML Generator",
   "ar": "مولّد خريطة الموقع Sitemap"
  },
  "desc": {
   "en": "Turn your list of URLs into a valid sitemap.xml ready to download.",
   "ar": "حوّل قائمة روابط موقعك إلى sitemap.xml صحيح جاهز للتنزيل."
  },
  "kw": {
   "en": "sitemap xml seo urls",
   "ar": "خريطة موقع روابط"
  }
 },
 {
  "slug": "xpath-tester",
  "cat": "developer",
  "icon": "code",
  "match": [],
  "name": {
   "en": "XPath Tester",
   "ar": "مختبِر XPath"
  },
  "desc": {
   "en": "Test an XPath expression on XML and see matching nodes live.",
   "ar": "جرّب تعبير XPath على مستند XML وشاهد العقد المطابقة فوراً."
  },
  "kw": {
   "en": "xpath xml query",
   "ar": "استعلام عقد"
  }
 },
 {
  "slug": "package-json-analyzer",
  "cat": "developer",
  "icon": "code",
  "match": [
   ".json",
   "application/json"
  ],
  "name": {
   "en": "package.json Analyzer",
   "ar": "محلّل package.json"
  },
  "desc": {
   "en": "Inspect your project dependencies, scripts, versions and gaps.",
   "ar": "افحص تبعيات مشروعك وسكربتاته وإصداراته وتنبيهات النقص."
  },
  "kw": {
   "en": "package.json dependencies npm",
   "ar": "تبعيات مشروع"
  }
 },
 {
  "slug": "git-commit-builder",
  "cat": "developer",
  "icon": "check",
  "match": [],
  "name": {
   "en": "Git Commit Message Builder",
   "ar": "باني رسائل Git Commit"
  },
  "desc": {
   "en": "Write a professional Conventional Commits message with lint checks.",
   "ar": "اكتب رسالة commit احترافية بصيغة Conventional Commits مع فحصها."
  },
  "kw": {
   "en": "git commit conventional message",
   "ar": "رسالة"
  }
 },
 {
  "slug": "arabic-transliteration",
  "cat": "text",
  "icon": "text",
  "match": [],
  "name": {
   "en": "Arabic Transliteration",
   "ar": "نقحرة العربية إلى لاتينية"
  },
  "desc": {
   "en": "Transliterate Arabic to Latin letters and back, with shadda and sun-letter options.",
   "ar": "حوّل النص العربي إلى حروف لاتينية والعكس، مع خيارات الشدة والشمسية."
  },
  "kw": {
   "en": "transliteration arabic latin",
   "ar": "نقحرة عربي لاتيني"
  }
 },
 {
  "slug": "typing-speed-test",
  "cat": "text",
  "icon": "timer",
  "match": [],
  "name": {
   "en": "Typing Speed Test",
   "ar": "اختبار سرعة الكتابة"
  },
  "desc": {
   "en": "Test your Arabic or English typing speed: WPM and accuracy.",
   "ar": "اختبر سرعتك بالكتابة بالعربية أو الإنجليزية: كلمات بالدقيقة ودقة."
  },
  "kw": {
   "en": "typing speed wpm test",
   "ar": "سرعة كتابة اختبار"
  }
 },
 {
  "slug": "scrabble-score",
  "cat": "text",
  "icon": "dice",
  "match": [],
  "name": {
   "en": "Scrabble Score Calculator",
   "ar": "حاسبة نقاط سكرابل"
  },
  "desc": {
   "en": "Score your Scrabble word with letter and word multipliers and bingo.",
   "ar": "احسب نقاط كلمتك في سكرابل مع مضاعفات الحروف والكلمة والبينغو."
  },
  "kw": {
   "en": "scrabble score points tiles",
   "ar": "نقاط لعبة كلمات"
  }
 },
 {
  "slug": "haiku-checker",
  "cat": "text",
  "icon": "text",
  "match": [],
  "name": {
   "en": "Haiku Syllable Checker",
   "ar": "فاحص الهايكو والمقاطع"
  },
  "desc": {
   "en": "Count syllables per line and check haiku 5-7-5 or tanka form.",
   "ar": "عدّ مقاطع كل سطر وتحقق من وزن الهايكو 5-7-5 أو التانكا."
  },
  "kw": {
   "en": "haiku syllables poem",
   "ar": "هايكو مقاطع شعر"
  }
 },
 {
  "slug": "acrostic-generator",
  "cat": "text",
  "icon": "lorem",
  "match": [],
  "name": {
   "en": "Acrostic Poem Generator",
   "ar": "مولّد شعر الأكروستيك"
  },
  "desc": {
   "en": "Make an acrostic poem whose lines start with your chosen word.",
   "ar": "اصنع قصيدة أكروستيك تبدأ أسطرها بحروف اسم أو كلمة تختارها."
  },
  "kw": {
   "en": "acrostic poem name",
   "ar": "شعر اسم حروف"
  }
 },
 {
  "slug": "svg-path-inspector",
  "cat": "design",
  "icon": "code",
  "match": [
   ".svg",
   "image/svg+xml"
  ],
  "name": {
   "en": "SVG Path Inspector",
   "ar": "فاحص مسار SVG"
  },
  "desc": {
   "en": "Preview an SVG path, measure its length and bounds, break down commands.",
   "ar": "اعاين مسار SVG واحسب طوله وحدوده وتفصيل أوامره ثم نزّله."
  },
  "kw": {
   "en": "svg path length bounds",
   "ar": "مسار طول حدود"
  }
 },
 {
  "slug": "responsive-preview",
  "cat": "design",
  "icon": "ruler",
  "match": [],
  "name": {
   "en": "Responsive Preview",
   "ar": "معاينة التجاوب Responsive"
  },
  "desc": {
   "en": "Preview an HTML snippet at phone, tablet and desktop widths together.",
   "ar": "اعاين مقطع HTML عند عروض الهاتف والتابلت والحاسوب معاً."
  },
  "kw": {
   "en": "responsive preview widths mobile",
   "ar": "تجاوب عروض هاتف"
  }
 },
 {
  "slug": "font-pairing",
  "cat": "design",
  "icon": "text",
  "match": [],
  "name": {
   "en": "Font Pairing Preview",
   "ar": "تنسيق أزواج الخطوط"
  },
  "desc": {
   "en": "Try heading and body font pairings from system stacks and copy the CSS.",
   "ar": "جرّب أزواج خطوط العناوين والنصوص من خطوط النظام وانسخ CSS."
  },
  "kw": {
   "en": "font pairing typography",
   "ar": "خطوط عناوين تنسيق"
  }
 },
 {
  "slug": "css-spinner",
  "cat": "design",
  "icon": "refresh",
  "match": [],
  "name": {
   "en": "CSS Loading Spinner Generator",
   "ar": "مولّد مؤشرات تحميل CSS"
  },
  "desc": {
   "en": "Create an animated CSS loading spinner: ring, dots or bars, copy the code.",
   "ar": "اصنع مؤشر تحميل CSS متحركاً: حلقة أو نقاط أو أشرطة، وانسخ الكود."
  },
  "kw": {
   "en": "spinner loader loading css",
   "ar": "تحميل مؤشر دوران"
  }
 },
 {
  "slug": "css-scroll-snap",
  "cat": "design",
  "icon": "list",
  "match": [],
  "name": {
   "en": "CSS Scroll Snap Generator",
   "ar": "مولّد Scroll Snap"
  },
  "desc": {
   "en": "Build a card scroller that snaps into place, with live preview and code.",
   "ar": "ابنِ شريط تمرير يلتصق بالبطاقات مع معاينة حية وكود جاهز."
  },
  "kw": {
   "en": "scroll snap carousel css",
   "ar": "تمرير بطاقات التصاق"
  }
 },
 {
  "slug": "exif-viewer",
  "cat": "files",
  "icon": "image",
  "match": [
   ".jpg",
   ".jpeg"
  ],
  "name": {
   "en": "EXIF Photo Viewer",
   "ar": "قارئ بيانات EXIF للصور"
  },
  "desc": {
   "en": "Read JPEG shooting data: camera, settings and GPS location.",
   "ar": "اقرأ بيانات تصوير JPEG: الكاميرا والإعدادات والموقع الجغرافي."
  },
  "kw": {
   "en": "exif camera gps metadata",
   "ar": "بيانات صورة كاميرا موقع"
  }
 },
 {
  "slug": "font-info",
  "cat": "files",
  "icon": "text",
  "match": [
   ".ttf",
   ".otf"
  ],
  "name": {
   "en": "Font File Inspector",
   "ar": "معلومات ملف الخط"
  },
  "desc": {
   "en": "Inspect a TTF or OTF font file: name, weight, glyph count and tables.",
   "ar": "افحص ملف خط TTF أو OTF: الاسم والوزن وعدد المحارف والجداول."
  },
  "kw": {
   "en": "font ttf otf glyphs",
   "ar": "خط محارف وزن"
  }
 },
 {
  "slug": "eml-parser",
  "cat": "files",
  "icon": "fileText",
  "match": [
   ".eml"
  ],
  "name": {
   "en": "EML Email Parser",
   "ar": "قارئ ملفات البريد EML"
  },
  "desc": {
   "en": "Open an EML email file: headers, body and downloadable attachments.",
   "ar": "افتح ملف بريد EML: الترويسات والنص والمرفقات قابلة للتنزيل."
  },
  "kw": {
   "en": "eml email attachments",
   "ar": "بريد مرفقات رسالة"
  }
 },
 {
  "slug": "torrent-info",
  "cat": "files",
  "icon": "folder",
  "match": [
   ".torrent"
  ],
  "name": {
   "en": "Torrent File Inspector",
   "ar": "معلومات ملف Torrent"
  },
  "desc": {
   "en": "Show a torrent file contents, size, infohash and its magnet link.",
   "ar": "اعرض محتويات ملف torrent وحجمه وبصمته ورابط magnet الخاص به."
  },
  "kw": {
   "en": "torrent magnet infohash",
   "ar": "ملف مغناطيس بصمة"
  }
 },
 {
  "slug": "gpx-analyzer",
  "cat": "files",
  "icon": "globe",
  "match": [
   ".gpx"
  ],
  "name": {
   "en": "GPX Track Analyzer",
   "ar": "محلّل مسارات GPX"
  },
  "desc": {
   "en": "Analyse a GPX track: distance, elevation, speed and profile chart.",
   "ar": "حلّل مسار GPX: المسافة والارتفاع والسرعة ورسم الملف الجانبي."
  },
  "kw": {
   "en": "gpx gps track elevation",
   "ar": "مسار ارتفاع مسافة"
  }
 },
 {
  "slug": "moon-phase",
  "cat": "utilities",
  "icon": "moon",
  "match": [],
  "name": {
   "en": "Moon Phase Calculator",
   "ar": "حاسبة طور القمر"
  },
  "desc": {
   "en": "Find the moon phase, illumination, age and next new and full moons.",
   "ar": "اعرف طور القمر وإضاءته وعمره وموعدَي المحاق والبدر التاليين."
  },
  "kw": {
   "en": "moon phase lunar",
   "ar": "قمر طور بدر محاق"
  }
 },
 {
  "slug": "sunrise-sunset",
  "cat": "utilities",
  "icon": "sun",
  "match": [],
  "name": {
   "en": "Sunrise & Sunset Calculator",
   "ar": "حاسبة الشروق والغروب"
  },
  "desc": {
   "en": "Calculate sunrise, sunset, solar noon and day length for any place.",
   "ar": "احسب الشروق والغروب والظهر وطول النهار لأي مدينة وتاريخ."
  },
  "kw": {
   "en": "sunrise sunset solar",
   "ar": "شروق غروب نهار"
  }
 },
 {
  "slug": "qibla-direction",
  "cat": "utilities",
  "icon": "globe",
  "match": [],
  "name": {
   "en": "Qibla Direction Finder",
   "ar": "اتجاه القبلة"
  },
  "desc": {
   "en": "Calculate the qibla bearing in degrees and distance to the Kaaba.",
   "ar": "احسب اتجاه القبلة بالدرجات والمسافة إلى الكعبة من موقعك."
  },
  "kw": {
   "en": "qibla kaaba direction",
   "ar": "قبلة كعبة اتجاه"
  }
 },
 {
  "slug": "paint-calculator",
  "cat": "utilities",
  "icon": "palette",
  "match": [],
  "name": {
   "en": "Paint Quantity Calculator",
   "ar": "حاسبة كمية الدهان"
  },
  "desc": {
   "en": "Work out paint litres and cans for a room with doors, windows and coats.",
   "ar": "احسب لترات الدهان وعلب الشراء لغرفة بأبوابها ونوافذها وطبقاتها."
  },
  "kw": {
   "en": "paint room litres walls",
   "ar": "دهان غرفة لترات جدران"
  }
 },
 {
  "slug": "periodic-table",
  "cat": "utilities",
  "icon": "database",
  "match": [],
  "name": {
   "en": "Periodic Table",
   "ar": "الجدول الدوري للعناصر"
  },
  "desc": {
   "en": "Browse all 118 chemical elements, search them, see masses and categories.",
   "ar": "تصفّح العناصر الكيميائية الـ118 وابحث عنها واعرف كتلها وتصنيفاتها."
  },
  "kw": {
   "en": "periodic table elements chemistry",
   "ar": "جدول دوري عناصر كيمياء"
  }
 },
 {
  "slug": "cap-table",
  "cat": "business",
  "icon": "briefcase",
  "match": [],
  "name": {
   "en": "Cap Table & Dilution",
   "ar": "حاسبة حصص الملكية Cap Table"
  },
  "desc": {
   "en": "Calculate founder dilution in a funding round with an option pool.",
   "ar": "احسب تخفيف حصص المؤسسين عند جولة استثمار مع خيارات الموظفين."
  },
  "kw": {
   "en": "cap table equity dilution shares",
   "ar": "ملكية حصص استثمار"
  }
 },
 {
  "slug": "zakat-calculator",
  "cat": "business",
  "icon": "percent",
  "match": [],
  "name": {
   "en": "Zakat Calculator",
   "ar": "حاسبة الزكاة"
  },
  "desc": {
   "en": "Calculate zakat on cash, gold, silver and trade goods against nisab.",
   "ar": "احسب زكاة مالك وذهبك وفضتك وبضاعتك مقابل نصاب الذهب أو الفضة."
  },
  "kw": {
   "en": "zakat nisab gold silver",
   "ar": "زكاة نصاب ذهب فضة"
  }
 },
 {
  "slug": "shipping-volumetric",
  "cat": "business",
  "icon": "briefcase",
  "match": [],
  "name": {
   "en": "Volumetric Shipping Calculator",
   "ar": "حاسبة الوزن الحجمي للشحن"
  },
  "desc": {
   "en": "Calculate volumetric and chargeable weight and shipping cost for a parcel.",
   "ar": "احسب الوزن الحجمي والمحاسَب وكلفة شحن طرد بأبعاده ووزنه الفعلي."
  },
  "kw": {
   "en": "shipping volumetric weight parcel",
   "ar": "شحن وزن حجمي طرد"
  }
 },
 {
  "slug": "working-capital",
  "cat": "business",
  "icon": "calc",
  "match": [],
  "name": {
   "en": "Working Capital Calculator",
   "ar": "حاسبة رأس المال العامل"
  },
  "desc": {
   "en": "Calculate working capital and current, quick and cash liquidity ratios.",
   "ar": "احسب رأس المال العامل ونسب السيولة الجارية والسريعة والنقدية."
  },
  "kw": {
   "en": "working capital liquidity ratio",
   "ar": "رأس مال سيولة نسبة"
  }
 },
 {
  "slug": "business-model-canvas",
  "cat": "business",
  "icon": "list",
  "match": [],
  "name": {
   "en": "Business Model Canvas",
   "ar": "لوحة نموذج العمل"
  },
  "desc": {
   "en": "Fill the nine business model canvas blocks and export them organised.",
   "ar": "املأ خانات نموذج العمل التسع وصدّرها ملفاً منظماً جاهزاً للمشاركة."
  },
  "kw": {
   "en": "business model canvas",
   "ar": "نموذج عمل لوحة مشروع"
  }
 },
 {
  "slug": "engagement-rate",
  "cat": "social",
  "icon": "percent",
  "match": [],
  "name": {
   "en": "Engagement Rate Calculator",
   "ar": "حاسبة معدل التفاعل"
  },
  "desc": {
   "en": "Calculate your engagement rate from likes, comments, shares and saves.",
   "ar": "احسب معدل تفاعل حسابك من الإعجاب والتعليقات والمشاركات والحفظ."
  },
  "kw": {
   "en": "engagement rate social",
   "ar": "تفاعل حساب متابعين"
  }
 },
 {
  "slug": "content-calendar",
  "cat": "social",
  "icon": "calendar",
  "match": [],
  "name": {
   "en": "Content Calendar Generator",
   "ar": "مولّد تقويم محتوى"
  },
  "desc": {
   "en": "Generate a dated content plan for your niche: pillars, formats, hooks, CTAs.",
   "ar": "ولّد خطة محتوى مؤرخة بمجالك: ركائز وصيغ وخطافات ودعوات إجراء."
  },
  "kw": {
   "en": "content calendar plan posts",
   "ar": "محتوى تقويم خطة منشورات"
  }
 },
 {
  "slug": "poll-chart",
  "cat": "social",
  "icon": "palette",
  "match": [],
  "name": {
   "en": "Poll Results Chart Maker",
   "ar": "صانع رسم نتائج استطلاع"
  },
  "desc": {
   "en": "Turn poll options and votes into a downloadable bar or donut chart.",
   "ar": "حوّل خيارات استطلاعك وأصواته إلى رسم أعمدة أو دائري قابل للتنزيل."
  },
  "kw": {
   "en": "poll chart votes results",
   "ar": "استطلاع رسم أصوات نتائج"
  }
 },
 {
  "slug": "alt-text-helper",
  "cat": "social",
  "icon": "text",
  "match": [],
  "name": {
   "en": "Alt Text Helper & Checker",
   "ar": "مساعد النص البديل Alt Text"
  },
  "desc": {
   "en": "Write good alt text for images and check existing text for common mistakes.",
   "ar": "اكتب نصاً بديلاً جيداً لصورك وافحص نصاً موجوداً من الأخطاء الشائعة."
  },
  "kw": {
   "en": "alt text accessibility image",
   "ar": "نص بديل وصول صورة"
  }
 },
 {
  "slug": "highlight-covers",
  "cat": "social",
  "icon": "image",
  "match": [
   "image/"
  ],
  "name": {
   "en": "Instagram Highlight Covers",
   "ar": "أغلفة هايلايت إنستغرام"
  },
  "desc": {
   "en": "Make a matching set of highlight covers in your colours, download together.",
   "ar": "اصنع مجموعة أغلفة هايلايت متناسقة بألوانك ونزّلها دفعة واحدة."
  },
  "kw": {
   "en": "highlight covers instagram",
   "ar": "أغلفة هايلايت إنستغرام"
  }
 },
 {
  "slug": "pbkdf2-tool",
  "cat": "security",
  "icon": "key",
  "match": [],
  "name": {
   "en": "PBKDF2 Key Derivation",
   "ar": "مشتق مفاتيح PBKDF2"
  },
  "desc": {
   "en": "Derive a key from a password and salt with PBKDF2, and verify it.",
   "ar": "اشتق مفتاحاً من كلمة مرور وملح بتكرارات PBKDF2 وتحقق منه."
  },
  "kw": {
   "en": "pbkdf2 password salt derive",
   "ar": "كلمة مرور ملح اشتقاق"
  }
 },
 {
  "slug": "x509-decoder",
  "cat": "security",
  "icon": "shield",
  "match": [],
  "name": {
   "en": "X.509 Certificate Decoder",
   "ar": "فك شهادات X.509"
  },
  "desc": {
   "en": "Read a PEM certificate: issuer, validity, SANs and fingerprint.",
   "ar": "اقرأ شهادة PEM: الجهة والصلاحية والأسماء البديلة وبصمتها."
  },
  "kw": {
   "en": "x509 certificate pem ssl",
   "ar": "شهادة بصمة صلاحية"
  }
 },
 {
  "slug": "phishing-url-analyzer",
  "cat": "security",
  "icon": "shield",
  "match": [],
  "name": {
   "en": "Phishing URL Analyzer",
   "ar": "محلّل روابط التصيّد"
  },
  "desc": {
   "en": "Check a suspicious URL: fake domains, fraud signs and a risk score.",
   "ar": "افحص رابطاً مشبوهاً: نطاقات مزيفة وعلامات احتيال ودرجة خطر."
  },
  "kw": {
   "en": "phishing url scam fake",
   "ar": "تصيد رابط احتيال مزيف"
  }
 },
 {
  "slug": "csp-builder",
  "cat": "security",
  "icon": "shield",
  "match": [],
  "name": {
   "en": "Content Security Policy Builder",
   "ar": "باني سياسة CSP"
  },
  "desc": {
   "en": "Build a Content-Security-Policy header for your site with safety warnings.",
   "ar": "ابنِ ترويسة Content-Security-Policy لموقعك مع تنبيهات الأمان."
  },
  "kw": {
   "en": "csp content security policy header",
   "ar": "سياسة أمان ترويسة"
  }
 },
 {
  "slug": "image-steganography",
  "cat": "security",
  "icon": "image",
  "match": [
   "image/"
  ],
  "name": {
   "en": "Image Steganography",
   "ar": "إخفاء نص داخل صورة"
  },
  "desc": {
   "en": "Hide a secret message inside PNG pixels and extract it with a password.",
   "ar": "اخفِ رسالة سرية داخل بكسلات صورة PNG واستخرجها بكلمة مرور."
  },
  "kw": {
   "en": "steganography hide secret image",
   "ar": "إخفاء رسالة صورة سرية"
  }
 },
 {
  "slug": "audio-spectrogram",
  "cat": "media",
  "icon": "music",
  "match": [
   "audio/"
  ],
  "name": {
   "en": "Audio Spectrogram",
   "ar": "مخطط طيف الصوت Spectrogram"
  },
  "desc": {
   "en": "Plot an audio file frequency spectrum over time and download it.",
   "ar": "ارسم طيف ترددات ملف صوتي عبر الزمن ونزّله صورة."
  },
  "kw": {
   "en": "spectrogram fft frequency",
   "ar": "طيف ترددات صوت"
  }
 },
 {
  "slug": "bpm-detector",
  "cat": "media",
  "icon": "timer",
  "match": [
   "audio/"
  ],
  "name": {
   "en": "Song BPM Detector",
   "ar": "كاشف إيقاع الأغنية BPM"
  },
  "desc": {
   "en": "Estimate an audio file tempo in BPM with alternatives and confidence.",
   "ar": "قدّر سرعة إيقاع ملف صوتي BPM مع مرشحات بديلة ودرجة ثقة."
  },
  "kw": {
   "en": "bpm tempo detect beat",
   "ar": "إيقاع سرعة أغنية كشف"
  }
 },
 {
  "slug": "video-to-gif",
  "cat": "media",
  "icon": "image",
  "match": [
   "video/"
  ],
  "name": {
   "en": "Video to GIF Converter",
   "ar": "تحويل فيديو إلى GIF"
  },
  "desc": {
   "en": "Turn a video clip into an animated GIF at your fps and size.",
   "ar": "حوّل مقطعاً من فيديو إلى صورة GIF متحركة بإطارات وحجم تختارهما."
  },
  "kw": {
   "en": "video gif animated convert",
   "ar": "فيديو متحركة تحويل"
  }
 },
 {
  "slug": "audio-eq",
  "cat": "media",
  "icon": "music",
  "match": [
   "audio/"
  ],
  "name": {
   "en": "5-Band Audio Equalizer",
   "ar": "معادل صوت EQ خماسي"
  },
  "desc": {
   "en": "Adjust bass and treble of audio in five bands and download the WAV.",
   "ar": "عدّل باس وتريبل ملف صوتي بخمسة نطاقات ونزّله WAV معدلاً."
  },
  "kw": {
   "en": "equalizer eq bass treble",
   "ar": "معادل باس تريبل صوت"
  }
 },
 {
  "slug": "midi-analyzer",
  "cat": "media",
  "icon": "music",
  "match": [
   ".mid",
   ".midi"
  ],
  "name": {
   "en": "MIDI File Analyzer",
   "ar": "محلّل ملفات MIDI"
  },
  "desc": {
   "en": "Inspect a MIDI file: tracks, notes, tempo, instruments and duration.",
   "ar": "افحص ملف MIDI: المسارات والنغمات والإيقاع والآلات والمدة."
  },
  "kw": {
   "en": "midi tracks notes tempo",
   "ar": "ملف نغمات مسارات إيقاع"
  }
 }
];
window.toolBySlug = function (slug) { return window.TOOLS.find(function (x) { return x.slug === slug; }) || null; };
window.catById = function (id) { return window.CATEGORIES.find(function (c) { return c.id === id; }) || null; };
window.toolName = function (tool) { return (tool.name && tool.name[window.TK_LANG]) || tool.name.en; };
window.toolDesc = function (tool) { return (tool.desc && tool.desc[window.TK_LANG]) || tool.desc.en; };
window.catName = function (cat) { return (cat.name && cat.name[window.TK_LANG]) || cat.name.en; };

/* Category names/descriptions in the 8 added UI languages (overlay merged
   into CATEGORIES at load; tool names/descriptions stay EN/AR with English
   fallback via toolName/toolDesc above). */
(function () {
  var CAT_I18N = {
    images:    { es: ["Imágenes", "Comprime, convierte y edita imágenes."], fr: ["Images", "Compressez, convertissez et modifiez des images."], de: ["Bilder", "Bilder komprimieren, konvertieren und bearbeiten."], pt: ["Imagens", "Comprima, converta e edite imagens."], ru: ["Изображения", "Сжимайте, конвертируйте и редактируйте изображения."], zh: ["图片", "压缩、转换和编辑图片。"], hi: ["छवियाँ", "छवियों को संपीड़ित, परिवर्तित और संपादित करें।"], ja: ["画像", "画像の圧縮・変換・編集。"] },
    pdf:       { es: ["PDF", "Une y divide archivos PDF."], fr: ["PDF", "Fusionnez et divisez des PDF."], de: ["PDF", "PDFs zusammenführen und teilen."], pt: ["PDF", "Una e divida PDFs."], ru: ["PDF", "Объединяйте и разделяйте PDF."], zh: ["PDF", "合并与拆分 PDF。"], hi: ["PDF", "PDF जोड़ें और विभाजित करें।"], ja: ["PDF", "PDFの結合と分割。"] },
    data:      { es: ["Datos", "Estudios de JSON y CSV."], fr: ["Données", "Ateliers JSON et CSV."], de: ["Daten", "JSON- und CSV-Werkzeuge."], pt: ["Dados", "Estúdios de JSON e CSV."], ru: ["Данные", "Инструменты JSON и CSV."], zh: ["数据", "JSON 与 CSV 工具。"], hi: ["डेटा", "JSON और CSV उपकरण।"], ja: ["データ", "JSONとCSVのツール。"] },
    developer: { es: ["Desarrollo", "Codificadores y generadores."], fr: ["Développement", "Encodeurs et générateurs."], de: ["Entwicklung", "Encoder und Generatoren."], pt: ["Desenvolvimento", "Codificadores e geradores."], ru: ["Разработка", "Кодировщики и генераторы."], zh: ["开发", "编码器与生成器。"], hi: ["डेवलपर", "एनकोडर और जेनरेटर।"], ja: ["開発", "エンコーダーとジェネレーター。"] },
    text:      { es: ["Texto", "Contadores y herramientas de mayúsculas."], fr: ["Texte", "Compteurs et outils de casse."], de: ["Text", "Zähler und Schreibweisen-Tools."], pt: ["Texto", "Contadores e ferramentas de caixa."], ru: ["Текст", "Счётчики и инструменты регистра."], zh: ["文本", "计数与大小写工具。"], hi: ["पाठ", "काउंटर और केस उपकरण।"], ja: ["テキスト", "カウンターとケース変換。"] },
    design:    { es: ["Diseño", "Color, paletas y degradados."], fr: ["Design", "Couleur, palettes et dégradés."], de: ["Design", "Farbe, Paletten und Verläufe."], pt: ["Design", "Cor, paletas e gradientes."], ru: ["Дизайн", "Цвет, палитры и градиенты."], zh: ["设计", "颜色、调色板与渐变。"], hi: ["डिज़ाइन", "रंग, पैलेट और ग्रेडिएंट।"], ja: ["デザイン", "色・パレット・グラデーション。"] },
    files:     { es: ["Archivos", "ZIP, hashes e inspección."], fr: ["Fichiers", "ZIP, hachage et inspection."], de: ["Dateien", "ZIP, Hashing und Prüfung."], pt: ["Arquivos", "ZIP, hash e inspeção."], ru: ["Файлы", "ZIP, хэши и проверка."], zh: ["文件", "ZIP、哈希与检查。"], hi: ["फ़ाइलें", "ZIP, हैशिंग और निरीक्षण।"], ja: ["ファイル", "ZIP・ハッシュ・検査。"] },
    utilities: { es: ["Utilidades", "Códigos QR y conversores."], fr: ["Utilitaires", "Codes QR et convertisseurs."], de: ["Werkzeuge", "QR-Codes und Konverter."], pt: ["Utilitários", "Códigos QR e conversores."], ru: ["Утилиты", "QR-коды и конвертеры."], zh: ["实用工具", "二维码与转换器。"], hi: ["उपयोगिताएँ", "QR कोड और कन्वर्टर।"], ja: ["ユーティリティ", "QRコードと変換ツール。"] },
    business:  { es: ["Negocios", "Facturas e IVA."], fr: ["Entreprise", "Factures et TVA."], de: ["Business", "Rechnungen und MwSt."], pt: ["Negócios", "Faturas e IVA."], ru: ["Бизнес", "Счета и НДС."], zh: ["商务", "发票与增值税。"], hi: ["व्यवसाय", "चालान और VAT।"], ja: ["ビジネス", "請求書と消費税。"] },
    social:    { es: ["Social", "Tamaños sociales y textos."], fr: ["Réseaux sociaux", "Formats sociaux et légendes."], de: ["Social Media", "Social-Größen und Bildtexte."], pt: ["Social", "Tamanhos sociais e legendas."], ru: ["Соцсети", "Размеры и подписи для соцсетей."], zh: ["社交", "社交尺寸与文案。"], hi: ["सोशल", "सोशल आकार और कैप्शन।"], ja: ["ソーシャル", "SNSサイズとキャプション。"] },
    security:  { es: ["Seguridad", "Contraseñas y hashes."], fr: ["Sécurité", "Mots de passe et hachage."], de: ["Sicherheit", "Passwörter und Hashing."], pt: ["Segurança", "Senhas e hash."], ru: ["Безопасность", "Пароли и хэширование."], zh: ["安全", "密码与哈希。"], hi: ["सुरक्षा", "पासवर्ड और हैशिंग।"], ja: ["セキュリティ", "パスワードとハッシュ。"] },
    media:     { es: ["Multimedia", "Grabación de audio y ritmo."], fr: ["Média", "Enregistrement audio et rythme."], de: ["Medien", "Audioaufnahme und Rhythmus."], pt: ["Mídia", "Gravação de áudio e ritmo."], ru: ["Медиа", "Запись звука и ритм."], zh: ["媒体", "录音与节奏。"], hi: ["मीडिया", "ऑडियो रिकॉर्डिंग और लय।"], ja: ["メディア", "録音とリズム。"] }
  };
  window.CATEGORIES.forEach(function (cat) {
    var extra = CAT_I18N[cat.id];
    if (!extra) return;
    Object.keys(extra).forEach(function (lang) {
      cat.name[lang] = extra[lang][0];
      cat.desc[lang] = extra[lang][1];
    });
  });
})();
