/* Utilix — workspace helpers for the 501 tool implementations (tools-1.js…tools-8.js).
   Bridges the implementations to the app shell: language follows window.TK_LANG,
   toasts/copy/download delegate to window.TK (shared.js). */
"use strict";
var TOOL_STR={
  ar:{copy:"نسخ",copied:"تم النسخ",clear:"مسح",download:"تنزيل",generate:"توليد جديد",
    inputText:"النص",outputText:"النتيجة",typeHere:"اكتب أو الصق النص هنا…",
    dropTitle:"أفلت ملفاً هنا",dropSub:"أو اضغط للاختيار من جهازك — يُقرأ محلياً فقط",
    dropImgTitle:"أفلت صورة هنا",dropImgSub:"أو اضغط للاختيار — تُعالج على جهازك دون رفع",
    libMissing:"هذه الأداة تحتاج مكتبة خارجية لم تُحمّل — تحقق من اتصالك وأعد تحميل الصفحة."},
  en:{copy:"Copy",copied:"Copied",clear:"Clear",download:"Download",generate:"Generate",
    inputText:"Text",outputText:"Result",typeHere:"Type or paste your text here…",
    dropTitle:"Drop a file here",dropSub:"or tap to choose — read locally only",
    dropImgTitle:"Drop an image here",dropImgSub:"or tap to choose — processed on your device",
    libMissing:"This tool needs an external library that did not load — check your connection and reload."}
};
function t(k){
  var s=TOOL_STR[window.TK_LANG]||TOOL_STR.en;
  if(s[k]!=null)return s[k];
  var shell=(window.I18N_STRINGS&&window.I18N_STRINGS[window.TK_LANG])||{};
  var en=(window.I18N_STRINGS&&window.I18N_STRINGS.en)||{};
  return shell[k]||en[k]||k;
}
window.t=t;
function B(ar,en){return window.TK_LANG==="ar"?ar:en;}
function L(o){return window.TK_LANG==="ar"?o.ar:o.en;}
var state={};
Object.defineProperty(state,"lang",{get:function(){return window.TK_LANG;}});
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){
  return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function $(sel,root){return (root||document).querySelector(sel);}
function $all(sel,root){return Array.prototype.slice.call((root||document).querySelectorAll(sel));}
var _toolState={};
function ts(id){if(!_toolState[id])_toolState[id]={};return _toolState[id];}
function fmtNum(n,dec){
  if(n==null||!isFinite(n))return "—";
  return n.toLocaleString("en-US",{maximumFractionDigits:dec==null?2:dec});
}
function fmtSize(bytes){
  if(bytes<1024)return bytes+" B";
  if(bytes<1048576)return (bytes/1024).toFixed(1)+" KB";
  return (bytes/1048576).toFixed(2)+" MB";
}
function toast(msg){if(window.TK&&window.TK.toast)window.TK.toast(msg,{type:"success"});}
function copyText(text){if(window.TK&&window.TK.copyText)window.TK.copyText(text);}
function downloadBlob(blob,name){if(window.TK&&window.TK.downloadBlob)window.TK.downloadBlob(blob,name);}
var cleanupFns=[];

/* ================= Tool icons ================= */
function svg(inner){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+inner+'</svg>';}
function svgText(t,size){return '<svg viewBox="0 0 24 24" aria-hidden="true"><text x="12" y="16.5" text-anchor="middle" font-size="'+(size||11)+'" font-weight="800" fill="currentColor" font-family="ui-monospace,Menlo,Consolas,monospace">'+t+'</text></svg>';}
var ICONS={
  search:svg('<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>'),
  sun:svg('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
  moon:svg('<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/>'),
  copy:svg('<rect x="9" y="9" width="12" height="12" rx="2.5"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>'),
  download:svg('<path d="M12 3v12m0 0 4.5-4.5M12 15 7.5 10.5"/><path d="M4 19h16"/>'),
  upload:svg('<path d="M12 16V5m0 0L7.5 9.5M12 5l4.5 4.5"/><path d="M4 19h16"/>'),
  refresh:svg('<path d="M21 12a9 9 0 1 1-2.6-6.4"/><path d="M21 3v6h-6"/>'),
  swap:svg('<path d="M7 4 3.5 7.5 7 11"/><path d="M3.5 7.5H20"/><path d="m17 13 3.5 3.5L17 20"/><path d="M20.5 16.5H4"/>'),
  trash:svg('<path d="M4 7h16M9 7V4h6v3m-8 0 1 13h8l1-13"/>'),
  check:svg('<path d="m4.5 12.5 5 5 10-11"/>'),
  play:svg('<path d="M7 4.5v15l13-7.5Z"/>'),
  pause:svg('<path d="M8 5v14M16 5v14"/>'),
  text:svg('<path d="M5 6V4h14v2M12 4v16m-3 0h6"/>'),
  code:svg('<path d="m8 8-4 4 4 4M16 8l4 4-4 4"/>'),
  calc:svg('<rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M8.5 7.5h7M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 15.5h.01M12 15.5h.01M15.5 15.5h.01"/>'),
  palette:svg('<circle cx="12" cy="12" r="9"/><circle cx="8.5" cy="10" r="1" fill="currentColor"/><circle cx="12" cy="7.5" r="1" fill="currentColor"/><circle cx="15.5" cy="10" r="1" fill="currentColor"/><path d="M12 21c-1 0-1.5-.8-1.5-1.7 0-1.2 1.2-1.8 2.6-1.8H17a4 4 0 0 0 4-4"/>'),
  shield:svg('<path d="M12 3 5 5.8v5.4c0 4.6 3 7.7 7 9.3 4-1.6 7-4.7 7-9.3V5.8Z"/><path d="m9 11.6 2.2 2.2L15.4 9.6"/>'),
  convert:svg('<path d="M7 4 3.5 7.5 7 11"/><path d="M3.5 7.5H20"/><path d="m17 13 3.5 3.5L17 20"/><path d="M20.5 16.5H4"/>'),
  fileText:svg('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>'),
  list:svg('<path d="M9 6h11M9 12h11M9 18h11"/><path d="m3.5 5.5 1 1 2-2M3.5 11.5l1 1 2-2M3.5 17.5l1 1 2-2"/>'),
  key:svg('<circle cx="8" cy="15" r="4.5"/><path d="m11.2 11.8 8.3-8.3M16 7l3 3M13.5 9.5l2.5 2.5"/>'),
  calendar:svg('<rect x="3.5" y="5" width="17" height="16" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'),
  image:svg('<rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="9" cy="10" r="1.8"/><path d="m4.5 18 5-5 3.5 3.5L17 12l2.5 2.5"/>'),
  droplet:svg('<path d="M12 3.5s6.5 7 6.5 11.3a6.5 6.5 0 1 1-13 0C5.5 10.5 12 3.5 12 3.5Z"/>'),
  ruler:svg('<rect x="2.5" y="9" width="19" height="7" rx="1.5" transform="rotate(-8 12 12)"/><path d="M7 10.5v2.5M11 9.9v2.5M15 9.3v2.5"/>'),
  clock:svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>'),
  timer:svg('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9.5 2.5h5"/>'),
  qr:svg('<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><path d="M13.5 13.5h3v3h-3zM20.5 13.5v.01M13.5 20.5v.01M17.5 17.5h3v3h-3z"/>'),
  folder:svg('<path d="M3 7a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>'),
  database:svg('<ellipse cx="12" cy="5.5" rx="8" ry="3"/><path d="M4 5.5v13c0 1.7 3.6 3 8 3s8-1.3 8-3v-13"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>'),
  briefcase:svg('<rect x="3" y="8" width="18" height="12" rx="2.5"/><path d="M9 8V6a3 3 0 0 1 3-3v0a3 3 0 0 1 3 3v2M3 13.5h18"/>'),
  share:svg('<circle cx="6" cy="12" r="3"/><circle cx="18" cy="5.5" r="3"/><circle cx="18" cy="18.5" r="3"/><path d="m8.7 10.6 6.6-3.7M8.7 13.4l6.6 3.7"/>'),
  music:svg('<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>'),
  hash:svg('<path d="M9 3 7 21M17 3l-2 18M4 8.5h17M3 15.5h17"/>'),
  dice:svg('<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M8 8h.01M16 8h.01M12 12h.01M8 16h.01M16 16h.01"/>'),
  globe:svg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.7 2.6 4 5.6 4 9s-1.3 6.4-4 9c-2.7-2.6-4-5.6-4-9s1.3-6.4 4-9Z"/>'),
  caseIcon:svgText("Aa",12), braces:svgText("{}",11), binary:svgText("01",11),
  percent:svgText("%",14), lorem:svg('<path d="M4 6h16M4 10h16M4 14h10M4 18h13"/>')
};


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
