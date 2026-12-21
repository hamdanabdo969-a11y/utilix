/* Utilix — i18n (Arabic RTL + English), shell rendering, workspace helpers, IMPL registry. */
"use strict";
/* ================= i18n ================= */
var STR={
  ar:{
    navTools:"الأدوات",navCats:"التصنيفات",navDesign:"الهوية",
    heroA:"أدوات صغيرة،",heroB:"تنجز بسرعة",
    lead:"مجموعة أدوات مجانية تعمل مباشرة في متصفحك — بدون تسجيل، وبدون أن تغادر ملفاتك جهازك.",
    searchPh:"ابحث عن أداة… جرّب: كلمات، JSON، PDF، ألوان",searchGo:"ابحث",
    popular:"شائعة:",free:"مجاني بالكامل",noSignup:"بدون تسجيل",inBrowser:"يعمل في متصفحك",
    toolsReady:"أداة جاهزة للتجربة",
    catsTitle:"تصفّح حسب التصنيف",catsSub:"12 تصنيفاً، كل تصنيف بلونه — تجد أداتك من أول نظرة",
    allTools:"كل الأدوات",all:"الكل",toolWord:"أداة",toolsWord:"أدوات",
    resultsFor:"نتيجة عن",clearSearch:"مسح البحث",
    emptyTitle:"لا توجد أداة بهذا الاسم بعد",emptyBody:"جرّب كلمة أخرى، أو تصفّح التصنيفات أعلاه.",
    home:"الرئيسية",related:"أدوات ذات صلة",
    copy:"نسخ",copied:"تم النسخ",clear:"مسح",download:"تنزيل",generate:"توليد جديد",
    inputText:"النص",outputText:"النتيجة",typeHere:"اكتب أو الصق النص هنا…",
    dropTitle:"أفلت ملفاً هنا",dropSub:"أو اضغط للاختيار من جهازك — يُقرأ محلياً فقط",
    dropImgTitle:"أفلت صورة هنا",dropImgSub:"أو اضغط للاختيار — تُعالج على جهازك دون رفع",
    libMissing:"هذه الأداة تحتاج مكتبة خارجية لم تُحمّل — تحقق من اتصالك وأعد تحميل الصفحة.",
    tokensTitle:"هوية Utilix — متغيرات التصميم",
    tokensSub:"كل الواجهة مبنية على هذه المتغيرات فقط. غيّر قيمة واحدة في ملف main.css فيتغيّر الموقع كله — وهذا ما يجعل التصميم سريعاً وسهل الصيانة.",
    copyTokens:"نسخ متغيرات CSS",
    insp1T:"البحث هو البطل",insp1:"صندوق بحث كبير في المنتصف مع اختصارَي ⌘K و / وشيبسات للأدوات الشائعة تحته، ومنطقة إفلات ملفات بخط متقطع داخل الأدوات.",
    insp2T:"تصنيفات ملوّنة",insp2:"لكل تصنيف لونه وعدّاد أدواته على بطاقته، وشريط إحصائيات صغير تحت البحث: العدد، مجاني، بدون تسجيل.",
    insp3T:"بطاقات مدمجة",insp3:"بطاقات أدوات صغيرة بأيقونات ملوّنة ووصف من سطرين — كثافة مريحة تعرض أدوات كثيرة دون ازدحام.",
    footNote:"كل الأدوات تعمل داخل متصفحك — لا تُرفع ملفاتك ولا نصوصك إلى أي خادم.",
    langBtn:"EN",themeLabel:"تبديل الوضع الليلي",
    tokBg:"خلفية الريبو",tokSurface:"البطاقات",tokInk:"النص --text",tokAccent:"نيلي Utilix",
    tokTeal:"تركوازي Utilix",tokMuted:"نص ثانوي",tokLine:"الحدود --border",tokRadius:"استدارة الزوايا"
  },
  en:{
    navTools:"Tools",navCats:"Categories",navDesign:"Identity",
    heroA:"Small tools,",heroB:"done fast",
    lead:"A free toolbox that runs right in your browser — no sign-up, and your files never leave your device.",
    searchPh:"Search for a tool… try: words, JSON, PDF, color",searchGo:"Search",
    popular:"Popular:",free:"Completely free",noSignup:"No sign-up",inBrowser:"Runs in your browser",
    toolsReady:"tools ready to try",
    catsTitle:"Browse by category",catsSub:"12 categories, each with its own colour — spot your tool at a glance",
    allTools:"All tools",all:"All",toolWord:"tool",toolsWord:"tools",
    resultsFor:"results for",clearSearch:"Clear search",
    emptyTitle:"No tool with that name yet",emptyBody:"Try another word, or browse the categories above.",
    home:"Home",related:"Related tools",
    copy:"Copy",copied:"Copied",clear:"Clear",download:"Download",generate:"Generate",
    inputText:"Text",outputText:"Result",typeHere:"Type or paste your text here…",
    dropTitle:"Drop a file here",dropSub:"or tap to choose — read locally only",
    dropImgTitle:"Drop an image here",dropImgSub:"or tap to choose — processed on your device",
    libMissing:"This tool needs an external library that did not load — check your connection and reload.",
    tokensTitle:"Utilix identity — design tokens",
    tokensSub:"The whole interface is built on these variables alone. Change one value in main.css and the entire site follows — that is what keeps it fast and easy to maintain.",
    copyTokens:"Copy CSS variables",
    insp1T:"Search is the hero",insp1:"A large centred search box with ⌘K and / shortcuts, popular-tool chips beneath it, and a dashed dropzone inside tools.",
    insp2T:"Colourful categories",insp2:"Each category carries its own colour and tool count, with a small stats strip under the search: count, free, no sign-up.",
    insp3T:"Compact cards",insp3:"Small tool cards with colourful icons and two-line descriptions — comfortable density that shows many tools without clutter.",
    footNote:"Every tool runs inside your browser — your files and text are never uploaded anywhere.",
    langBtn:"عربي",themeLabel:"Toggle dark mode",
    tokBg:"Repo background",tokSurface:"Cards",tokInk:"Text",tokAccent:"Utilix indigo",
    tokTeal:"Utilix teal",tokMuted:"Secondary text",tokLine:"Borders --border",tokRadius:"Corner radius"
  }
};
var state={
  lang:"ar",
  theme:(window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches)?"dark":"light",
  query:"",cat:"all",view:"home",ts:{}
};
function t(k){return STR[state.lang][k]||k;}
function B(ar,en){return state.lang==="ar"?ar:en;}
function L(o){return state.lang==="ar"?o.ar:o.en;}
function LD(o){return state.lang==="ar"?o.arD:o.enD;}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){
  return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function $(sel,root){return (root||document).querySelector(sel);}
function $all(sel,root){return Array.prototype.slice.call((root||document).querySelectorAll(sel));}
function ts(id){if(!state.ts[id])state.ts[id]={};return state.ts[id];}
function fmtNum(n,dec){
  if(n==null||!isFinite(n))return "—";
  return n.toLocaleString("en-US",{maximumFractionDigits:dec==null?2:dec});
}
function fmtSize(bytes){
  if(bytes<1024)return bytes+" B";
  if(bytes<1048576)return (bytes/1024).toFixed(1)+" KB";
  return (bytes/1048576).toFixed(2)+" MB";
}
var toastTimer=null;
function toast(msg){
  var el=$("#toast");el.querySelector("span").textContent=msg;
  el.classList.add("show");clearTimeout(toastTimer);
  toastTimer=setTimeout(function(){el.classList.remove("show");},1900);
}
function copyText(text){
  function done(){toast(t("copied"));}
  if(navigator.clipboard&&navigator.clipboard.writeText){
    navigator.clipboard.writeText(text).then(done,fallback);
  }else fallback();
  function fallback(){
    var ta=document.createElement("textarea");
    ta.value=text;ta.style.position="fixed";ta.style.opacity="0";
    document.body.appendChild(ta);ta.select();
    try{document.execCommand("copy");done();}catch(e){}
    document.body.removeChild(ta);
  }
}
function downloadBlob(blob,name){
  var a=document.createElement("a");
  a.href=URL.createObjectURL(blob);a.download=name;
  document.body.appendChild(a);a.click();a.remove();
  setTimeout(function(){URL.revokeObjectURL(a.href);},4000);
}

/* ================= Shell rendering ================= */
function headerHTML(){
  return '<header class="top"><div class="wrap top-in">'
    +'<button class="brand" data-act="home" aria-label="Utilix home">'
    +'<span class="mark" aria-hidden="true"></span>'
    +'<b>Utili<span>x</span></b></button>'
    +'<nav class="main">'
    +'<button data-act="goto-tools">'+t("navTools")+'</button>'
    +'<button data-act="goto-cats">'+t("navCats")+'</button>'
    +'<button data-act="goto-design">'+t("navDesign")+'</button></nav>'
    +'<div class="top-actions">'
    +'<button class="icon-btn" data-act="lang" aria-label="Language">'+t("langBtn")+'</button>'
    +'<button class="icon-btn" data-act="theme" aria-label="'+t("themeLabel")+'">'
    +(state.theme==="dark"?ICONS.sun:ICONS.moon)+'</button>'
    +'</div></div></header>';
}
function footerHTML(){
  return '<footer><div class="wrap foot-in">'
    +'<span><b>Utilix</b> — '+t("heroA")+' '+t("heroB")+'</span>'
    +'<span>'+t("footNote")+'</span></div></footer>';
}
function toolCardHTML(tool){
  var c=catById(tool.cat);
  return '<button class="tool-card" style="--c:'+c.color+'" data-open="'+tool.id+'">'
    +'<span class="tool-ico">'+(ICONS[tool.icon]||ICONS[c.icon])+'</span>'
    +'<span><h3>'+esc(L(tool))+'</h3><p>'+esc(LD(tool))+'</p>'
    +'<span class="tag">'+esc(L(c))+'</span></span></button>';
}
function filteredTools(){
  var q=state.query.trim().toLowerCase();
  return TOOLS.filter(function(tool){
    if(state.cat!=="all"&&tool.cat!==state.cat)return false;
    if(!q)return true;
    var hay=(tool.ar+" "+tool.en+" "+tool.arD+" "+tool.enD+" "+tool.kw+" "
      +catById(tool.cat).ar+" "+catById(tool.cat).en).toLowerCase();
    return q.split(/\s+/).every(function(w){return hay.indexOf(w)>-1;});
  });
}
function gridHTML(){
  var list=filteredTools(),note="";
  if(state.query.trim()||state.cat!=="all"){
    note='<p class="results-note"><b>'+list.length+'</b> '+(list.length===1?t("toolWord"):t("toolsWord"))
      +(state.query.trim()?' '+t("resultsFor")+' «'+esc(state.query.trim())+'»':"")+'</p>';
  }
  if(!list.length){
    return note+'<div class="empty"><b>'+t("emptyTitle")+'</b>'+t("emptyBody")
      +'<div class="btn-row" style="justify-content:center"><button class="btn" data-act="clear-search">'
      +t("clearSearch")+'</button></div></div>';
  }
  return note+'<div class="tools">'+list.map(toolCardHTML).join("")+'</div>';
}
function homeHTML(){
  var pop=TOOLS.filter(function(x){return x.pop;});
  var h='<section class="hero"><div class="wrap">'
    +'<h1>'+t("heroA")+' <span class="hl">'+t("heroB")+'</span></h1>'
    +'<p class="lead">'+t("lead")+'</p>'
    +'<form class="searchbox" id="search-form" role="search">'+ICONS.search
    +'<input id="search-input" type="search" autocomplete="off" placeholder="'+t("searchPh")+'" value="'+esc(state.query)+'" aria-label="'+t("searchGo")+'">'
    +'<kbd>⌘K</kbd><kbd>/</kbd>'
    +'<button class="search-go" type="submit">'+t("searchGo")+'</button></form>'
    +'<div class="popular"><span>'+t("popular")+'</span>'
    +pop.map(function(tool){
        return '<button class="chip" data-open="'+tool.id+'"><i style="background:'+catById(tool.cat).color+'"></i>'+esc(L(tool))+'</button>';
      }).join("")
    +'</div>'
    +'<div class="stats"><span><b>'+TOOLS.length+'</b> '+t("toolsReady")+'</span><i class="dot"></i>'
    +'<span><b>'+CATS.length+'</b> '+(state.lang==="ar"?"تصنيفاً":"categories")+'</span><i class="dot"></i>'
    +'<span>'+t("free")+'</span><i class="dot"></i><span>'+t("noSignup")+'</span><i class="dot"></i>'
    +'<span>'+t("inBrowser")+'</span></div>'
    +'</div></section>';
  h+='<section class="block" id="cats"><div class="wrap">'
    +'<div class="sec-head"><h2>'+t("catsTitle")+'</h2><p>'+t("catsSub")+'</p></div>'
    +'<div class="cats">'
    +CATS.map(function(c){
        var n=toolsInCat(c.id).length;
        return '<button class="cat-card" style="--c:'+c.color+'" data-cat="'+c.id+'">'
          +'<span class="row"><span class="cat-ico">'+ICONS[c.icon]+'</span>'
          +'<span class="cat-count">'+n+' '+(n===1?t("toolWord"):t("toolsWord"))+'</span></span>'
          +'<h3>'+esc(L(c))+'</h3><p>'+esc(LD(c))+'</p></button>';
      }).join("")
    +'</div></div></section>';
  h+='<section class="block" id="tools"><div class="wrap">'
    +'<div class="sec-head"><h2>'+t("allTools")+'</h2></div>'
    +'<div class="filters" id="filters">'
    +'<button class="fchip" data-fcat="all" aria-pressed="'+(state.cat==="all")+'">'+t("all")+'</button>'
    +CATS.map(function(c){
        return '<button class="fchip" data-fcat="'+c.id+'" aria-pressed="'+(state.cat===c.id)+'">'
          +'<i style="background:'+c.color+'"></i>'+esc(L(c))+'</button>';
      }).join("")
    +'</div><div id="grid">'+gridHTML()+'</div></div></section>';
  var tokens=[
    [t("tokBg"),"#f7f7f2","#f7f7f2"],[t("tokSurface"),"#fff","#ffffff"],
    [t("tokInk"),"#17171c","#17171c"],[t("tokAccent"),"#4f46e5","#4f46e5"],
    [t("tokTeal"),"#0d9488","#0d9488"],[t("tokMuted"),"#6b6b76","#6b6b76"],
    [t("tokLine"),"#e4e4dc","#e4e4dc"],[t("tokRadius"),"14px","linear-gradient(135deg,#4f46e5,#0d9488)"]
  ];
  h+='<section class="block" id="design"><div class="wrap"><div class="tokens">'
    +'<h2>'+t("tokensTitle")+'</h2><p>'+t("tokensSub")+'</p>'
    +'<div class="token-grid">'
    +tokens.map(function(tk){
        return '<div class="token"><div class="fill" style="background:'+tk[2]+'"></div>'
          +'<div class="meta"><b>'+tk[0]+'</b><span>'+tk[1]+'</span></div></div>';
      }).join("")
    +'</div><div class="inspire">'
    +'<div><h3>'+t("insp1T")+'</h3><p>'+t("insp1")+'</p></div>'
    +'<div><h3>'+t("insp2T")+'</h3><p>'+t("insp2")+'</p></div>'
    +'<div><h3>'+t("insp3T")+'</h3><p>'+t("insp3")+'</p></div></div>'
    +'<div class="btn-row"><button class="btn primary" data-act="copy-tokens">'+ICONS.copy+t("copyTokens")+'</button></div>'
    +'</div></div></section>';
  return h;
}
function toolPageHTML(tool){
  var c=catById(tool.cat);
  var rel=toolsInCat(tool.cat).filter(function(x){return x.id!==tool.id;});
  TOOLS.forEach(function(x){
    if(rel.length<3&&x.id!==tool.id&&rel.indexOf(x)===-1&&x.pop)rel.push(x);
  });
  return '<div class="wrap">'
    +'<div class="crumb"><button data-act="home">'+t("home")+'</button><span aria-hidden="true">/</span>'
    +'<button data-act="goto-cat" data-cat="'+c.id+'">'+esc(L(c))+'</button>'
    +'<span aria-hidden="true">/</span><span>'+esc(L(tool))+'</span></div>'
    +'<div class="tool-head" style="--c:'+c.color+'"><span class="tool-ico">'+(ICONS[tool.icon]||ICONS[c.icon])+'</span>'
    +'<div><h1>'+esc(L(tool))+'</h1><p>'+esc(LD(tool))+'</p></div></div>'
    +'<div class="workspace" id="workspace"></div>'
    +'<section class="related"><h2>'+t("related")+'</h2><div class="tools">'
    +rel.slice(0,3).map(toolCardHTML).join("")
    +'</div></section></div>';
}
var cleanupFns=[];
function render(){
  cleanupFns.forEach(function(f){try{f();}catch(e){}});
  cleanupFns=[];
  document.documentElement.lang=state.lang;
  document.documentElement.dir=state.lang==="ar"?"rtl":"ltr";
  document.documentElement.setAttribute("data-theme",state.theme);
  var main=state.view==="home"?homeHTML():toolPageHTML(toolById(state.view));
  $("#app").innerHTML=headerHTML()+'<main>'+main+'</main>'+footerHTML();
  bindShell();
  if(state.view==="home")bindHome();
  else{
    var impl=IMPL[state.view];
    var ws=$("#workspace");
    if(impl){ws.innerHTML=impl.html(ts(state.view));impl.bind(ts(state.view),ws);}
  }
}
function openTool(id){state.view=id;render();window.scrollTo(0,0);}
function goHome(anchor){
  state.view="home";render();
  if(anchor){
    var el=document.getElementById(anchor);
    if(el)el.scrollIntoView({behavior:"smooth",block:"start"});
  }else window.scrollTo(0,0);
}
function bindOpenButtons(root){
  $all("[data-open]",root).forEach(function(b){
    b.addEventListener("click",function(){openTool(b.getAttribute("data-open"));});
  });
}
function bindShell(){
  bindOpenButtons(document);
  $all("[data-act]").forEach(function(b){
    b.addEventListener("click",function(){
      var act=b.getAttribute("data-act");
      if(act==="home"){state.query="";state.cat="all";goHome();}
      else if(act==="goto-tools")goHome("tools");
      else if(act==="goto-cats")goHome("cats");
      else if(act==="goto-design")goHome("design");
      else if(act==="goto-cat"){state.cat=b.getAttribute("data-cat");state.query="";goHome("tools");}
      else if(act==="lang"){state.lang=state.lang==="ar"?"en":"ar";render();}
      else if(act==="theme"){state.theme=state.theme==="dark"?"light":"dark";render();}
      else if(act==="copy-tokens")copyText(TOKENS_CSS);
    });
  });
}
function refreshGrid(){
  var g=$("#grid");if(!g)return;
  g.innerHTML=gridHTML();bindOpenButtons(g);
  var clr=$('[data-act="clear-search"]',g);
  if(clr)clr.addEventListener("click",function(){
    state.query="";state.cat="all";
    var inp=$("#search-input");if(inp)inp.value="";
    refreshGrid();refreshFilters();
  });
}
function refreshFilters(){
  $all("[data-fcat]").forEach(function(b){
    b.setAttribute("aria-pressed",String(b.getAttribute("data-fcat")===state.cat));
  });
}
function bindHome(){
  var inp=$("#search-input"),form=$("#search-form");
  inp.addEventListener("input",function(){state.query=inp.value;refreshGrid();});
  form.addEventListener("submit",function(e){
    e.preventDefault();
    var list=filteredTools();
    if(list.length===1)openTool(list[0].id);
    else{var el=document.getElementById("tools");if(el)el.scrollIntoView({behavior:"smooth"});}
  });
  $all("[data-cat]").forEach(function(b){
    b.addEventListener("click",function(){
      state.cat=b.getAttribute("data-cat");refreshGrid();refreshFilters();
      var el=document.getElementById("tools");if(el)el.scrollIntoView({behavior:"smooth"});
    });
  });
  $all("[data-fcat]").forEach(function(b){
    b.addEventListener("click",function(){
      state.cat=b.getAttribute("data-fcat");refreshGrid();refreshFilters();
    });
  });
}
var TOKENS_CSS=":root{\n"
  +"  --bg:#f7f7f2; --surface:#fff; --text:#17171c; --muted:#6b6b76;\n"
  +"  --border:#e4e4dc; --accent:#4f46e5; --accent2:#0d9488;\n"
  +"  --radius:14px; --shadow:0 6px 24px rgba(20,20,40,.08);\n"
  +"  --font:\"Inter\",system-ui,-apple-system,\"Segoe UI\",Roboto,Arial,sans-serif;\n"
  +"}\n[data-theme=\"dark\"]{\n"
  +"  --bg:#121218; --surface:#1c1c24; --text:#f2f2f5; --muted:#a2a2b0;\n"
  +"  --border:#2e2e3a; --accent:#818cf8; --accent2:#2dd4bf;\n}";

/* ================= Workspace helpers ================= */
function taHTML(s,key,label,mono,ph){
  return '<div><label class="flabel" for="f-'+key+'">'+label+'</label>'
    +'<textarea class="ta'+(mono?" mono":"")+'" id="f-'+key+'" data-k="'+key+'" placeholder="'+esc(ph||t("typeHere"))+'">'
    +esc(s[key]||"")+'</textarea></div>';
}
function numHTML(s,key,label,def,step){
  var v=s[key]==null?def:s[key];
  return '<div><label class="flabel" for="f-'+key+'">'+label+'</label>'
    +'<input class="ti" type="number" inputmode="decimal" id="f-'+key+'" data-num="'+key+'"'
    +(step?' step="'+step+'"':"")+' value="'+esc(v)+'"></div>';
}
function textHTML(s,key,label,def,mono){
  var v=s[key]==null?(def||""):s[key];
  return '<div><label class="flabel" for="f-'+key+'">'+label+'</label>'
    +'<input class="ti'+(mono?" mono":"")+'" id="f-'+key+'" data-k="'+key+'" value="'+esc(v)+'" spellcheck="false"></div>';
}
function optHTML(s,key,label,defOn){
  var on=s[key]==null?!!defOn:!!s[key];
  return '<label class="opt"><input type="checkbox" data-opt="'+key+'"'+(on?" checked":"")+'>'+label+'</label>';
}
function rangeHTML(s,key,label,min,max,def,unit){
  var v=s[key]==null?def:s[key];
  return '<div><label class="flabel" for="f-'+key+'">'+label+': <span id="rv-'+key+'">'+v+'</span>'+(unit||"")+'</label>'
    +'<div class="range-row"><input type="range" id="f-'+key+'" data-range="'+key+'" min="'+min+'" max="'+max+'" value="'+v+'"></div></div>';
}
function tilesHTML(items,cls){
  return '<div class="stat-tiles '+(cls||"")+'">'+items.map(function(it){
    return '<div class="stat-tile"><b id="'+it[0]+'">—</b><span>'+(typeof it[1]==="function"?it[1]():it[1])+'</span></div>';
  }).join("")+'</div>';
}
function dropHTML(kind,accept,multiple){
  var img=kind==="image";
  return '<button type="button" class="dropzone" id="dropzone">'+ICONS.upload
    +'<b>'+(img?t("dropImgTitle"):t("dropTitle"))+'</b>'+(img?t("dropImgSub"):t("dropSub"))
    +'</button><input type="file" id="file-input" accept="'+accept+'"'+(multiple?" multiple":"")+' hidden>';
}
function msgHTML(){return '<div class="msg" id="tool-msg" role="alert"></div>';}
function showMsg(ws,text,kind){
  var m=$("#tool-msg",ws);if(!m)return;
  m.textContent=text;m.className="msg "+(kind||"");
}
function bindCommon(s,ws){
  $all("textarea[data-k],input[data-k]",ws).forEach(function(el){
    el.addEventListener("input",function(){s[el.getAttribute("data-k")]=el.value;});
  });
  $all("[data-opt]",ws).forEach(function(cb){
    cb.addEventListener("change",function(){s[cb.getAttribute("data-opt")]=cb.checked;});
  });
  $all("[data-range]",ws).forEach(function(r){
    r.addEventListener("input",function(){
      s[r.getAttribute("data-range")]=parseFloat(r.value);
      var lab=$("#rv-"+r.getAttribute("data-range"),ws);
      if(lab)lab.textContent=r.value;
    });
  });
}
function F(ws,key){return $("#f-"+key,ws);}
function numVal(ws,key){
  var el=F(ws,key);if(!el)return null;
  var v=parseFloat(el.value);return isNaN(v)?null:v;
}
function onAct(ws,name,fn){
  var b=ws.querySelector('[data-tact="'+name+'"]');
  if(b)b.addEventListener("click",fn);
  return b;
}
function bindDrop(ws,onFiles){
  var dz=$("#dropzone",ws),fi=$("#file-input",ws);
  if(!dz||!fi)return;
  dz.addEventListener("click",function(){fi.click();});
  fi.addEventListener("change",function(){
    if(fi.files.length)onFiles(Array.prototype.slice.call(fi.files));
    fi.value="";
  });
  ["dragenter","dragover"].forEach(function(ev){
    dz.addEventListener(ev,function(e){e.preventDefault();dz.classList.add("over");});
  });
  ["dragleave","drop"].forEach(function(ev){
    dz.addEventListener(ev,function(e){e.preventDefault();dz.classList.remove("over");});
  });
  dz.addEventListener("drop",function(e){
    var files=e.dataTransfer?Array.prototype.slice.call(e.dataTransfer.files):[];
    if(files.length)onFiles(files);
  });
}
function loadImage(file,cb){
  var url=URL.createObjectURL(file),img=new Image();
  img.onload=function(){cb(img,url);};
  img.onerror=function(){cb(null,url);};
  img.src=url;
}
function canvasBlob(canvas,type,quality,cb){
  if(canvas.toBlob)canvas.toBlob(cb,type,quality);
  else{
    var data=canvas.toDataURL(type,quality).split(",")[1];
    var bin=atob(data),arr=new Uint8Array(bin.length);
    for(var i=0;i<bin.length;i++)arr[i]=bin.charCodeAt(i);
    cb(new Blob([arr],{type:type}));
  }
}
/* generic in/out text tool: buttons = [[name,label,primary,fn(v,s)->string|{out,msg,err}]] */
function ioTool(opts){
  return {
    html:function(s){
      var h="";
      if(opts.extraTop)h+=opts.extraTop(s);
      h+='<div class="ws-grid">'
        +taHTML(s,"text",(typeof opts.inLabel==="function"?opts.inLabel():opts.inLabel)||t("inputText"),opts.monoIn,opts.ph)
        +taHTML(s,"out",(typeof opts.outLabel==="function"?opts.outLabel():opts.outLabel)||t("outputText"),opts.monoOut)+'</div>';
      if(opts.extra)h+=opts.extra(s);
      h+='<div class="btn-row">'
        +opts.buttons.map(function(b,i){
            return '<button class="btn'+(b[2]?" primary":"")+'" data-io="'+i+'">'+esc(typeof b[1]==="function"?b[1]():b[1])+'</button>';
          }).join("")
        +'<button class="btn" data-tact="copy-out">'+ICONS.copy+t("copy")+'</button>'
        +(opts.download?'<button class="btn" data-tact="dl-out">'+ICONS.download+t("download")+'</button>':"")
        +'<span class="note" id="io-note"></span></div>'+msgHTML();
      return h;
    },
    bind:function(s,ws){
      bindCommon(s,ws);
      var inp=F(ws,"text"),out=F(ws,"out");
      function run(i){
        function apply(r){
          if(typeof r==="string"){out.value=r;s.out=r;showMsg(ws,"","");}
          else if(r){
            if(r.out!=null){out.value=r.out;s.out=r.out;}
            showMsg(ws,r.msg||"",r.err?"err":"ok");
          }
        }
        try{
          var r=opts.buttons[i][3](inp.value,s,ws);
          if(r&&typeof r.then==="function")
            r.then(apply).catch(function(e){
              showMsg(ws,String(e&&e.message||e),"err");});
          else apply(r);
        }catch(e){showMsg(ws,String(e&&e.message||e),"err");}
      }
      $all("[data-io]",ws).forEach(function(b){
        b.addEventListener("click",function(){run(parseInt(b.getAttribute("data-io"),10));});
      });
      if(opts.live){
        inp.addEventListener("input",function(){run(opts.liveIndex||0);});
        if(inp.value)run(opts.liveIndex||0);
      }
      onAct(ws,"copy-out",function(){copyText(out.value);});
      if(opts.download)onAct(ws,"dl-out",function(){
        downloadBlob(new Blob([out.value],{type:"text/plain;charset=utf-8"}),opts.download);
      });
      if(opts.bind)opts.bind(s,ws,run);
    }
  };
}
/* generic calculator: fields html + compute(s,ws) sets tile values */
function calcTool(fieldsHTML,tiles,compute,extraBind){
  return {
    html:function(s){
      return fieldsHTML(s)+tilesHTML(tiles,tiles.length===3?"c3":tiles.length===2?"c2":"")+msgHTML();
    },
    bind:function(s,ws){
      bindCommon(s,ws);
      function update(){
        $all("[data-num]",ws).forEach(function(el){s[el.getAttribute("data-num")]=el.value;});
        compute(s,ws);
      }
      $all("input,select",ws).forEach(function(el){
        el.addEventListener("input",update);el.addEventListener("change",update);
      });
      if(extraBind)extraBind(s,ws,update);
      update();
    }
  };
}
function setTile(ws,id,val){var el=$("#"+id,ws);if(el)el.textContent=val;}
