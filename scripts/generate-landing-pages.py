#!/usr/bin/env python3
"""Generate one static SEO landing page per Utilix tool (tools/<slug>.html)
plus sitemap.xml, from data/tools.json. The app itself stays a single page;
each landing page links into it at /#/tool/<slug>. Regenerate after any
catalogue change: python3 scripts/generate-landing-pages.py"""
import json, html, os, datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = "https://utilixkit.vercel.app"
data = json.load(open(os.path.join(ROOT, "data/tools.json"), encoding="utf-8"))
tools, cats = data["tools"], {c["id"]: c for c in data["categories"]}
today = datetime.date.today().isoformat()
e = html.escape

CSS = """*{box-sizing:border-box}body{margin:0;font-family:system-ui,'Segoe UI',Tahoma,Arial,sans-serif;background:#F4F2EC;color:#242923;line-height:1.8}
.wrap{max-width:820px;margin:0 auto;padding:28px 20px 56px}
.brand{font-weight:800;color:#315B50;text-decoration:none;font-size:20px}
.crumb{color:#6b7168;font-size:14px;margin:14px 0 0}.crumb a{color:#315B50}
h1{font-size:34px;line-height:1.35;margin:10px 0 4px}
.en-name{color:#8A5630;font-weight:700;margin:0 0 14px;text-align:right}
.lead{font-size:18px;margin:0 0 18px}
.cta{display:inline-block;background:#315B50;color:#FFFEFA;text-decoration:none;font-weight:800;
padding:13px 30px;border-radius:999px;font-size:17px}
.cta:hover{background:#274A41}
.card{background:#FFFEFA;border:1px solid #e3ded2;border-radius:18px;padding:18px 22px;margin:22px 0}
.card h2{margin:0 0 8px;font-size:20px;color:#315B50}
ul{margin:6px 0;padding-inline-start:22px}
.rel{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
.rel a{background:#F4F2EC;border:1px solid #e3ded2;color:#242923;text-decoration:none;
padding:6px 14px;border-radius:999px;font-size:14px}
.rel a:hover{border-color:#315B50;color:#315B50}
.en{direction:ltr;text-align:left}
footer{color:#6b7168;font-size:14px;margin-top:34px}footer a{color:#315B50}"""

def page(t):
    cat = cats[t["cat"]]
    slug, ar, en = t["slug"], t["name"]["ar"], t["name"]["en"]
    dar, den = t["desc"]["ar"], t["desc"]["en"]
    url = f"{BASE}/tools/{slug}.html"
    title = f"{ar} مجاناً دون رفع ملفات | Utilix"
    meta = (dar + " مجاناً، دون تسجيل ودون رفع أي ملف إلى خادم — كل المعالجة على جهازك.")[:158]
    related = [x for x in tools if x["cat"] == t["cat"] and x["slug"] != slug][:8]
    rel = "".join(f'<a href="{x["slug"]}.html">{e(x["name"]["ar"])}</a>' for x in related)
    kw = (t.get("kw", {}).get("ar", "") + " " + t.get("kw", {}).get("en", "")).strip()
    ld = json.dumps({
        "@context": "https://schema.org", "@type": "WebApplication",
        "name": f"{ar} — {en}", "url": url, "description": dar,
        "applicationCategory": "UtilitiesApplication", "operatingSystem": "Any",
        "inLanguage": ["ar", "en"],
        "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"},
        "isPartOf": {"@type": "WebSite", "name": "Utilix", "url": BASE + "/"},
    }, ensure_ascii=False)
    return f"""<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)}</title>
<meta name="description" content="{e(meta)}">
<meta name="robots" content="index, follow">
<link rel="canonical" href="{url}">
<meta property="og:type" content="website">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(meta)}">
<meta property="og:url" content="{url}">
<meta property="og:site_name" content="Utilix">
<link rel="icon" href="../assets/icons/icon.svg" type="image/svg+xml">
<script type="application/ld+json">{ld}</script>
<style>{CSS}</style>
</head>
<body>
<div class="wrap">
<a class="brand" href="{BASE}/">Utilix · يوتيليكس</a>
<p class="crumb"><a href="{BASE}/">الرئيسية</a> ← أدوات {e(cat['name']['ar'])} ← {e(ar)}</p>
<h1>{e(ar)}</h1>
<p class="en-name" dir="ltr">{e(en)}</p>
<p class="lead">{e(dar)}</p>
<p><a class="cta" href="{BASE}/#/tool/{slug}">افتح الأداة مجاناً ←</a></p>
<div class="card">
<h2>كيف تستخدم {e(ar)}؟</h2>
<ul>
<li>اضغط زر «افتح الأداة» فتفتح مباشرة داخل موقع Utilix دون تسجيل أو تثبيت.</li>
<li>أدخل ملفك أو نصك أو بياناتك في الأداة — تبقى على جهازك ولا تُرفع إلى أي خادم.</li>
<li>نفّذ العملية ثم انسخ النتيجة أو حمّلها فوراً.</li>
</ul>
</div>
<div class="card">
<h2>ليش <bdi>Utilix</bdi>؟</h2>
<ul>
<li>مجاني بالكامل ودون حساب ودون حدود استخدام مصطنعة.</li>
<li>المعالجة محلية داخل متصفحك: ملفاتك لا تغادر جهازك أبداً.</li>
<li>يعمل دون إنترنت بعد أول تحميل، على الكمبيوتر والموبايل.</li>
<li>واحدة من {len(tools)} أداة في {len(cats)} فئة: {e(cat['desc']['ar'])}</li>
</ul>
</div>
<div class="card en" lang="en">
<h2>{e(en)} — free, no uploads</h2>
<p>{e(den)} Part of Utilix, {len(tools)} free browser tools that run entirely on your device: no sign-up, no uploads, works offline after first load.</p>
<p><a class="cta" href="{BASE}/#/tool/{slug}">Open the tool →</a></p>
</div>
<div class="card">
<h2>أدوات قريبة في فئة {e(cat['name']['ar'])}</h2>
<div class="rel">{rel}</div>
</div>
<footer>Utilix — أدوات متصفح مجانية تعمل على جهازك. عدّ زيارات مجهول فقط، دون كوكيز.
<a href="{BASE}/">كل الأدوات الـ{len(tools)}</a>{(' · كلمات مرتبطة: ' + e(kw)) if kw else ''}</footer>
</div>
<script data-goatcounter="https://utilix-abdo.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script>
</body>
</html>
"""

outdir = os.path.join(ROOT, "tools")
os.makedirs(outdir, exist_ok=True)
for t in tools:
    with open(os.path.join(outdir, t["slug"] + ".html"), "w", encoding="utf-8") as f:
        f.write(page(t))

urls = [(BASE + "/", "1.0")] + [(f"{BASE}/tools/{t['slug']}.html", "0.8") for t in tools]
sm = ['<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
for loc, pri in urls:
    sm += ["  <url>", f"    <loc>{loc}</loc>", f"    <lastmod>{today}</lastmod>",
           "    <changefreq>weekly</changefreq>", f"    <priority>{pri}</priority>", "  </url>"]
sm.append("</urlset>")
open(os.path.join(ROOT, "sitemap.xml"), "w", encoding="utf-8").write("\n".join(sm) + "\n")
print(f"generated {len(tools)} landing pages + sitemap with {len(urls)} urls")
