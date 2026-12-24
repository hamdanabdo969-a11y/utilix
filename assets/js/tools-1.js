/* Utilix — tool implementations (batch 1). Every IMPL entry is a real, working tool. */
"use strict";
var IMPL={};

/* ================= Text tools ================= */
IMPL["word-counter"]={
  html:function(s){
    return dropHTML("file",".txt,.md,text/plain")
      +'<div style="margin-top:18px">'+taHTML(s,"text",t("inputText"))+'</div>'
      +tilesHTML([["st-words",B("كلمة","words")],["st-chars",B("حرف","characters")],
        ["st-sent",B("جملة","sentences")],["st-read",B("دقيقة قراءة","min read")]])
      +'<div class="btn-row"><button class="btn" data-tact="clear">'+ICONS.trash+t("clear")+'</button></div>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    var ta=F(ws,"text");
    function update(){
      var v=ta.value;
      var words=(v.trim().match(/\S+/g)||[]).length;
      setTile(ws,"st-words",words.toLocaleString("en-US"));
      setTile(ws,"st-chars",v.length.toLocaleString("en-US"));
      setTile(ws,"st-sent",((v.match(/[.!؟?]+(?=\s|$)/g)||[]).length).toLocaleString("en-US"));
      setTile(ws,"st-read",words?String(Math.max(1,Math.round(words/200))):"0");
    }
    ta.addEventListener("input",update);update();
    bindDrop(ws,function(files){
      files[0].text().then(function(txt){ta.value=txt;s.text=txt;update();});
    });
    onAct(ws,"clear",function(){ta.value="";s.text="";update();ta.focus();});
  }
};
IMPL["case-converter"]={
  html:function(s){
    return taHTML(s,"text",t("inputText"))
      +'<div class="btn-row">'
      +'<button class="btn primary" data-case="upper">'+B("أحرف كبيرة","UPPERCASE")+'</button>'
      +'<button class="btn" data-case="lower">'+B("أحرف صغيرة","lowercase")+'</button>'
      +'<button class="btn" data-case="title">'+B("حالة عنوان","Title Case")+'</button>'
      +'<button class="btn" data-case="sentence">'+B("حالة جملة","Sentence case")+'</button>'
      +'<button class="btn" data-tact="copy-in">'+ICONS.copy+t("copy")+'</button>'
      +'<button class="btn" data-tact="clear">'+ICONS.trash+t("clear")+'</button></div>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    var ta=F(ws,"text");
    $all("[data-case]",ws).forEach(function(b){
      b.addEventListener("click",function(){
        var mode=b.getAttribute("data-case"),v=ta.value;
        if(mode==="upper")v=v.toUpperCase();
        else if(mode==="lower")v=v.toLowerCase();
        else if(mode==="title")v=v.toLowerCase().replace(/(^|\s)(\S)/g,function(m,p,c){return p+c.toUpperCase();});
        else v=v.toLowerCase().replace(/(^\s*\S|[.!؟?]\s*\S)/g,function(c){return c.toUpperCase();});
        ta.value=v;s.text=v;
      });
    });
    onAct(ws,"copy-in",function(){copyText(ta.value);});
    onAct(ws,"clear",function(){ta.value="";s.text="";ta.focus();});
  }
};
IMPL["text-cleaner"]=ioTool({
  extra:function(s){
    return '<div class="opt-row">'
      +optHTML(s,"dedupe",B("حذف الأسطر المكررة","Remove duplicate lines"),true)
      +optHTML(s,"noEmpty",B("حذف الأسطر الفارغة","Remove empty lines"),true)
      +optHTML(s,"trimLines",B("تقليم المسافات","Trim spaces"),true)
      +optHTML(s,"sortLines",B("ترتيب أبجدي","Sort A–Z"),false)+'</div>';
  },
  buttons:[["clean",B("نظّف النص","Clean text"),true,function(v,s){
    var lines=v.split(/\r?\n/),before=lines.length;
    if(s.trimLines!==false)lines=lines.map(function(l){return l.trim().replace(/\s+/g," ");});
    if(s.noEmpty!==false)lines=lines.filter(function(l){return l.trim()!=="";});
    if(s.dedupe!==false){
      var seen={},res=[];
      lines.forEach(function(l){if(!seen[l]){seen[l]=1;res.push(l);}});
      lines=res;
    }
    if(s.sortLines)lines=lines.slice().sort(function(a,b){return a.localeCompare(b);});
    return {out:lines.join("\n"),
      msg:before+" "+B("سطر قبل","lines before")+" ← "+lines.length+" "+B("سطر بعد","lines after")};
  }]]
});
IMPL["lorem"]={
  html:function(s){
    return '<div class="field-2">'+rangeHTML(s,"count",B("عدد الفقرات","Paragraphs"),1,12,3)
      +'<div class="btn-row" style="margin-top:26px"><button class="btn primary" data-tact="gen">'+ICONS.refresh+B("ولّد النص","Generate")+'</button>'
      +'<button class="btn" data-tact="copy-out">'+ICONS.copy+t("copy")+'</button></div></div>'
      +'<div style="margin-top:16px">'+taHTML(s,"out",t("outputText"))+'</div>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    var out=F(ws,"out");
    var WORDS=("lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor "
      +"incididunt ut labore et dolore magna aliqua enim ad minim veniam quis nostrud "
      +"exercitation ullamco laboris nisi aliquip ex ea commodo consequat duis aute irure "
      +"in reprehenderit voluptate velit esse cillum fugiat nulla pariatur").split(" ");
    function sentence(){
      var n=6+Math.floor(Math.random()*9),w=[];
      for(var i=0;i<n;i++)w.push(WORDS[Math.floor(Math.random()*WORDS.length)]);
      var str=w.join(" ");
      return str.charAt(0).toUpperCase()+str.slice(1)+".";
    }
    function gen(){
      var paras=[],count=s.count||3;
      for(var p=0;p<count;p++){
        var sents=[],n=3+Math.floor(Math.random()*3);
        for(var i=0;i<n;i++)sents.push(sentence());
        paras.push(sents.join(" "));
      }
      out.value=paras.join("\n\n");s.out=out.value;
    }
    onAct(ws,"gen",gen);
    onAct(ws,"copy-out",function(){copyText(out.value);});
    if(!out.value)gen();
  }
};
IMPL["find-replace"]=ioTool({
  extra:function(s){
    return '<div class="field-2" style="margin-top:16px">'
      +textHTML(s,"find",B("ابحث عن","Find"))
      +textHTML(s,"repl",B("واستبدل بـ","Replace with"))+'</div>'
      +'<div class="opt-row">'+optHTML(s,"caseSens",B("مطابقة حالة الأحرف","Match case"),false)+'</div>';
  },
  buttons:[["go",B("استبدل الكل","Replace all"),true,function(v,s){
    if(!s.find)return {msg:B("اكتب ما تبحث عنه أولاً","Type what to find first"),err:true};
    var escRe=s.find.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
    var re=new RegExp(escRe,s.caseSens?"g":"gi");
    var count=(v.match(re)||[]).length;
    return {out:v.replace(re,s.repl||""),
      msg:count+" "+B("استبدال","replacements")};
  }]]
});
IMPL["text-reverse"]=ioTool({
  buttons:[
    ["chars",B("عكس الأحرف","Reverse characters"),true,function(v){
      return Array.from(v).reverse().join("");
    }],
    ["words",B("عكس الكلمات","Reverse words"),false,function(v){
      return v.split(/\s+/).filter(Boolean).reverse().join(" ");
    }],
    ["lines",B("عكس الأسطر","Reverse lines"),false,function(v){
      return v.split(/\r?\n/).reverse().join("\n");
    }]
  ]
});
IMPL["slug"]=ioTool({
  live:true,
  inLabel:B("العنوان","Title"),outLabel:"Slug",
  ph:B("مثال: أفضل 10 أدوات مجانية 2026","e.g. Best 10 Free Tools 2026"),
  buttons:[["go",B("حوّل","Convert"),true,function(v){
    return v.trim().toLowerCase()
      .replace(/[\u064B-\u0652]/g,"")
      .replace(/[^\p{L}\p{N}]+/gu,"-")
      .replace(/^-+|-+$/g,"");
  }]]
});
IMPL["extract"]=ioTool({
  buttons:[
    ["emails",B("الإيميلات","Emails"),true,function(v){
      var m=v.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g)||[];
      var uniq=Array.from(new Set(m));
      return {out:uniq.join("\n"),msg:uniq.length+" "+B("إيميل","emails")};
    }],
    ["urls",B("الروابط","URLs"),false,function(v){
      var m=v.match(/https?:\/\/[^\s<>"')]+/g)||[];
      var uniq=Array.from(new Set(m));
      return {out:uniq.join("\n"),msg:uniq.length+" "+B("رابط","URLs")};
    }],
    ["nums",B("الأرقام","Numbers"),false,function(v){
      var m=v.match(/-?\d[\d,]*(?:\.\d+)?/g)||[];
      return {out:m.join("\n"),msg:m.length+" "+B("رقم","numbers")};
    }]
  ],
  download:"utilix-extracted.txt"
});
IMPL["line-tools"]=ioTool({
  extra:function(s){
    return '<div class="field-2" style="margin-top:16px">'
      +textHTML(s,"prefix",B("بادئة كل سطر","Line prefix"))
      +textHTML(s,"suffix",B("لاحقة كل سطر","Line suffix"))+'</div>';
  },
  buttons:[
    ["apply",B("طبّق البادئة واللاحقة","Apply prefix & suffix"),true,function(v,s){
      return v.split(/\r?\n/).map(function(l){return (s.prefix||"")+l+(s.suffix||"");}).join("\n");
    }],
    ["number",B("ترقيم الأسطر","Number lines"),false,function(v){
      return v.split(/\r?\n/).map(function(l,i){return (i+1)+". "+l;}).join("\n");
    }],
    ["join",B("دمج بفواصل","Join with commas"),false,function(v){
      return v.split(/\r?\n/).map(function(l){return l.trim();}).filter(Boolean).join(", ");
    }],
    ["split",B("تقسيم عند الفواصل","Split on commas"),false,function(v){
      return v.split(",").map(function(l){return l.trim();}).filter(Boolean).join("\n");
    }]
  ]
});
IMPL["diff"]={
  html:function(s){
    return '<div class="ws-grid">'
      +taHTML(s,"text",B("النص الأصلي","Original"))
      +taHTML(s,"other",B("النص الجديد","New version"))+'</div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="go">'+B("قارن","Compare")+'</button>'
      +'<span class="note" id="diff-note"></span></div>'
      +'<div id="diff-out" style="margin-top:14px"></div>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    onAct(ws,"go",function(){
      var a=F(ws,"text").value.split(/\r?\n/),b=F(ws,"other").value.split(/\r?\n/);
      var n=a.length,m=b.length;
      if(n*m>400000){
        $("#diff-note",ws).textContent=B("النصان كبيران جداً للمقارنة هنا","Texts too large to compare here");
        return;
      }
      var dp=[];
      for(var i=0;i<=n;i++){dp.push(new Array(m+1).fill(0));}
      for(i=n-1;i>=0;i--)for(var j=m-1;j>=0;j--)
        dp[i][j]=a[i]===b[j]?dp[i+1][j+1]+1:Math.max(dp[i+1][j],dp[i][j+1]);
      var html="",added=0,removed=0;i=0;j=0;
      while(i<n&&j<m){
        if(a[i]===b[j]){html+='<div class="diff-line">'+esc(a[i]||" ")+'</div>';i++;j++;}
        else if(dp[i+1][j]>=dp[i][j+1]){html+='<div class="diff-line diff-del">- '+esc(a[i])+'</div>';removed++;i++;}
        else{html+='<div class="diff-line diff-add">+ '+esc(b[j])+'</div>';added++;j++;}
      }
      while(i<n){html+='<div class="diff-line diff-del">- '+esc(a[i])+'</div>';removed++;i++;}
      while(j<m){html+='<div class="diff-line diff-add">+ '+esc(b[j])+'</div>';added++;j++;}
      $("#diff-out",ws).innerHTML=html;
      $("#diff-note",ws).textContent="+"+added+" / −"+removed+" "+B("سطر","lines");
    });
  }
};

/* ================= Developer tools ================= */
IMPL["json"]={
  html:function(s){
    return taHTML(s,"text","JSON",true,'{"name":"Utilix","tools":141}')
      +'<div class="btn-row"><button class="btn primary" data-tact="format">'+B("تنسيق","Format")+'</button>'
      +'<button class="btn" data-tact="minify">'+B("تصغير","Minify")+'</button>'
      +'<button class="btn" data-tact="copy-in">'+ICONS.copy+t("copy")+'</button>'
      +'<button class="btn" data-tact="clear">'+ICONS.trash+t("clear")+'</button></div>'+msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    var ta=F(ws,"text");
    function parse(){
      try{return {ok:true,val:JSON.parse(ta.value)};}
      catch(e){return {ok:false,err:e.message};}
    }
    function apply(indent){
      var r=parse();
      if(!r.ok){showMsg(ws,B("خطأ في JSON: ","JSON error: ")+r.err,"err");return;}
      ta.value=JSON.stringify(r.val,null,indent);s.text=ta.value;
      showMsg(ws,B("JSON صحيح","Valid JSON"),"ok");
    }
    onAct(ws,"format",function(){apply(2);});
    onAct(ws,"minify",function(){apply(0);});
    onAct(ws,"copy-in",function(){copyText(ta.value);});
    onAct(ws,"clear",function(){ta.value="";s.text="";showMsg(ws,"","");ta.focus();});
  }
};
IMPL["base64"]=ioTool({
  monoOut:true,
  buttons:[
    ["enc",B("ترميز","Encode"),true,function(v){
      var bytes=new TextEncoder().encode(v),bin="";
      bytes.forEach(function(b){bin+=String.fromCharCode(b);});
      return btoa(bin);
    }],
    ["dec",B("فك الترميز","Decode"),false,function(v){
      try{
        var bin=atob(v.trim()),bytes=new Uint8Array(bin.length);
        for(var i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
        return new TextDecoder().decode(bytes);
      }catch(e){return {msg:B("هذا النص ليس Base64 صالحاً","That is not valid Base64"),err:true};}
    }]
  ]
});
IMPL["url-encode"]=ioTool({
  monoOut:true,
  buttons:[
    ["enc",B("ترميز","Encode"),true,function(v){return encodeURIComponent(v);}],
    ["dec",B("فك الترميز","Decode"),false,function(v){
      try{return decodeURIComponent(v.trim());}
      catch(e){return {msg:B("ترميز URL غير صالح","Invalid URL encoding"),err:true};}
    }]
  ]
});
IMPL["html-entities"]=ioTool({
  monoOut:true,
  buttons:[
    ["enc",B("ترميز","Encode"),true,function(v){
      return v.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")
        .replace(/"/g,"&quot;").replace(/'/g,"&#39;");
    }],
    ["dec",B("فك الترميز","Decode"),false,function(v){
      var ta=document.createElement("textarea");ta.innerHTML=v;return ta.value;
    }]
  ]
});
IMPL["jwt"]=ioTool({
  monoIn:true,inLabel:"JWT",outLabel:B("المحتوى","Payload"),
  ph:"eyJhbGciOi…",
  buttons:[["go",B("فك التشفير","Decode"),true,function(v){
    var parts=v.trim().split(".");
    if(parts.length<2)return {msg:B("هذا ليس رمز JWT صالحاً","Not a valid JWT"),err:true};
    function dec(p){
      p=p.replace(/-/g,"+").replace(/_/g,"/");
      while(p.length%4)p+="=";
      var bin=atob(p),bytes=new Uint8Array(bin.length);
      for(var i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
      return JSON.parse(new TextDecoder().decode(bytes));
    }
    var header=dec(parts[0]),payload=dec(parts[1]);
    var msg="";
    if(payload.exp){
      var d=new Date(payload.exp*1000);
      msg=B("ينتهي في: ","Expires: ")+d.toLocaleString(state.lang==="ar"?"ar":"en")
        +(d<new Date()?" — "+B("منتهٍ","expired"):"");
    }
    return {out:JSON.stringify({header:header,payload:payload},null,2),msg:msg};
  }]]
});
IMPL["hash"]={
  html:function(s){
    return taHTML(s,"text",t("inputText"))
      +'<div class="kv" id="hash-kv"></div>'+msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    var ta=F(ws,"text");
    function hex(buf){
      return Array.from(new Uint8Array(buf)).map(function(b){
        return b.toString(16).padStart(2,"0");
      }).join("");
    }
    function update(){
      if(!window.crypto||!crypto.subtle){
        showMsg(ws,B("المتصفح لا يدعم التشفير هنا","Crypto is not available here"),"err");return;
      }
      var data=new TextEncoder().encode(ta.value);
      Promise.all(["SHA-1","SHA-256","SHA-512"].map(function(algo){
        return crypto.subtle.digest(algo,data).then(function(buf){
          return [algo,hex(buf)];
        });
      })).then(function(rows){
        $("#hash-kv",ws).innerHTML=rows.map(function(r){
          return '<button type="button" data-copy="'+r[1]+'"><span class="k">'+r[0]
            +'</span><span class="v">'+r[1]+'</span></button>';
        }).join("");
        $all("[data-copy]",ws).forEach(function(b){
          b.addEventListener("click",function(){copyText(b.getAttribute("data-copy"));});
        });
      });
    }
    ta.addEventListener("input",update);update();
  }
};
IMPL["uuid"]={
  html:function(s){
    return '<div class="field-2">'+rangeHTML(s,"count",B("العدد","Count"),1,50,5)
      +'<div class="btn-row" style="margin-top:26px"><button class="btn primary" data-tact="gen">'+ICONS.refresh+t("generate")+'</button>'
      +'<button class="btn" data-tact="copy-out">'+ICONS.copy+t("copy")+'</button></div></div>'
      +'<div style="margin-top:16px">'+taHTML(s,"out","UUID",true)+'</div>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    var out=F(ws,"out");
    function uuid(){
      if(window.crypto&&crypto.randomUUID)return crypto.randomUUID();
      return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g,function(c){
        var r=Math.random()*16|0,v=c==="x"?r:(r&0x3|0x8);
        return v.toString(16);
      });
    }
    function gen(){
      var arr=[],n=s.count||5;
      for(var i=0;i<n;i++)arr.push(uuid());
      out.value=arr.join("\n");s.out=out.value;
    }
    onAct(ws,"gen",gen);
    onAct(ws,"copy-out",function(){copyText(out.value);});
    if(!out.value)gen();
  }
};
IMPL["regex"]={
  html:function(s){
    return '<div class="field-2">'
      +textHTML(s,"pattern",B("التعبير النمطي","Pattern"),"\\d+",true)
      +textHTML(s,"flags",B("الأعلام","Flags"),"gi",true)+'</div>'
      +'<div style="margin-top:16px">'+taHTML(s,"text",B("نص الاختبار","Test text"))+'</div>'
      +'<div class="kv" id="regex-out"></div>'+msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function update(){
      var pat=F(ws,"pattern").value,flags=F(ws,"flags").value||"g";
      if(flags.indexOf("g")===-1)flags+="g";
      var re;
      try{re=new RegExp(pat,flags);}
      catch(e){showMsg(ws,e.message,"err");$("#regex-out",ws).innerHTML="";return;}
      showMsg(ws,"","");
      var text=F(ws,"text").value,matches=[],m,guard=0;
      while((m=re.exec(text))!==null&&guard++<200){
        matches.push(m[0]);
        if(m[0]==="")re.lastIndex++;
      }
      $("#regex-out",ws).innerHTML=
        '<button type="button"><span class="k">'+B("المطابقات","Matches")+'</span><span class="v">'+matches.length+'</span></button>'
        +matches.slice(0,50).map(function(x){
          return '<button type="button" data-copy="'+esc(x)+'"><span class="k">match</span><span class="v">'+esc(x)+'</span></button>';
        }).join("");
      $all("[data-copy]",ws).forEach(function(b){
        b.addEventListener("click",function(){copyText(b.getAttribute("data-copy"));});
      });
    }
    $all("input,textarea",ws).forEach(function(el){el.addEventListener("input",update);});
    update();
  }
};
IMPL["timestamp"]=calcTool(
  function(s){
    return '<div class="field-2">'
      +numHTML(s,"ts","Unix timestamp (s)",Math.floor(Date.now()/1000))
      +'<div><label class="flabel" for="f-dt">'+B("التاريخ والوقت","Date & time")+'</label>'
      +'<input class="ti" type="datetime-local" id="f-dt" value="'+esc(s.dt||"")+'"></div></div>'
      +'<div class="btn-row"><button class="btn" data-tact="now">'+B("الآن","Now")+'</button></div>';
  },
  [["ts-local",B("بالتوقيت المحلي","Local time")],["ts-utc","UTC"],["ts-iso","ISO 8601"]],
  function(s,ws){
    var v=numVal(ws,"ts");
    if(v==null){setTile(ws,"ts-local","—");setTile(ws,"ts-utc","—");setTile(ws,"ts-iso","—");return;}
    var d=new Date(v*1000);
    if(isNaN(d))return;
    setTile(ws,"ts-local",d.toLocaleString(state.lang==="ar"?"ar":"en"));
    setTile(ws,"ts-utc",d.toUTCString());
    setTile(ws,"ts-iso",d.toISOString());
  },
  function(s,ws,update){
    var dt=F(ws,"dt");
    dt.addEventListener("input",function(){
      s.dt=dt.value;
      if(dt.value){F(ws,"ts").value=Math.floor(new Date(dt.value).getTime()/1000);update();}
    });
    onAct(ws,"now",function(){
      F(ws,"ts").value=Math.floor(Date.now()/1000);update();
    });
  }
);
IMPL["base-convert"]=calcTool(
  function(s){
    return '<div class="field-2">'
      +textHTML(s,"val",B("القيمة","Value"),"255",true)
      +'<div><label class="flabel" for="f-from">'+B("من نظام","From base")+'</label>'
      +'<select class="ti" id="f-from">'
      +'<option value="2">'+B("ثنائي","Binary")+' (2)</option>'
      +'<option value="8">'+B("ثماني","Octal")+' (8)</option>'
      +'<option value="10" selected>'+B("عشري","Decimal")+' (10)</option>'
      +'<option value="16">'+B("ست عشري","Hex")+' (16)</option>'
      +'</select></div></div>';
  },
  [["bc-bin",B("ثنائي","Binary")],["bc-oct",B("ثماني","Octal")],
   ["bc-dec",B("عشري","Decimal")],["bc-hex",B("ست عشري","Hex")]],
  function(s,ws){
    var raw=F(ws,"val").value.trim(),from=parseInt(F(ws,"from").value,10);
    var n=parseInt(raw,from);
    if(!raw||isNaN(n)){
      ["bc-bin","bc-oct","bc-dec","bc-hex"].forEach(function(id){setTile(ws,id,"—");});
      return;
    }
    setTile(ws,"bc-bin",n.toString(2));
    setTile(ws,"bc-oct",n.toString(8));
    setTile(ws,"bc-dec",n.toString(10));
    setTile(ws,"bc-hex",n.toString(16).toUpperCase());
  }
);

/* ================= Data tools ================= */
function parseCSV(text){
  var rows=[],row=[],cur="",inQ=false;
  for(var i=0;i<text.length;i++){
    var c=text[i];
    if(inQ){
      if(c==='"'){if(text[i+1]==='"'){cur+='"';i++;}else inQ=false;}
      else cur+=c;
    }else if(c==='"')inQ=true;
    else if(c===","){row.push(cur);cur="";}
    else if(c==="\n"){row.push(cur);rows.push(row);row=[];cur="";}
    else if(c!=="\r")cur+=c;
  }
  if(cur!==""||row.length){row.push(cur);rows.push(row);}
  return rows.filter(function(r){return r.length>1||r[0].trim()!=="";});
}
IMPL["csv-json"]=ioTool({
  monoIn:true,monoOut:true,
  ph:"name,age\nAbdo,28",
  buttons:[
    ["c2j","CSV → JSON",true,function(v){
      var rows=parseCSV(v);
      if(rows.length<2)return {msg:B("يحتاج CSV إلى سطر عناوين وسطر بيانات على الأقل","CSV needs a header row plus data"),err:true};
      var head=rows[0];
      var objs=rows.slice(1).map(function(r){
        var o={};
        head.forEach(function(h,i){
          var val=r[i]==null?"":r[i].trim();
          o[h.trim()]=val!==""&&!isNaN(Number(val))?Number(val):val;
        });
        return o;
      });
      return {out:JSON.stringify(objs,null,2),msg:objs.length+" "+B("سجل","records")};
    }],
    ["j2c","JSON → CSV",false,function(v){
      var data;
      try{data=JSON.parse(v);}catch(e){return {msg:B("JSON غير صالح: ","Invalid JSON: ")+e.message,err:true};}
      if(!Array.isArray(data)||!data.length)return {msg:B("يجب أن يكون JSON مصفوفة كائنات","JSON must be an array of objects"),err:true};
      var keys=[];
      data.forEach(function(o){Object.keys(o).forEach(function(k){if(keys.indexOf(k)===-1)keys.push(k);});});
      function cell(x){
        var str=x==null?"":String(x);
        return /[",\n]/.test(str)?'"'+str.replace(/"/g,'""')+'"':str;
      }
      var lines=[keys.join(",")].concat(data.map(function(o){
        return keys.map(function(k){return cell(o[k]);}).join(",");
      }));
      return {out:lines.join("\n"),msg:data.length+" "+B("سجل","records")};
    }]
  ],
  download:"utilix-data.txt"
});
IMPL["markdown"]={
  html:function(s){
    return '<div class="ws-grid">'+taHTML(s,"text","Markdown",false,"# "+B("عنوان","Heading")+"\n\n"+B("نص **عريض** و*مائل* و[رابط](https://example.com)","**Bold**, *italic* and a [link](https://example.com)"))
      +'<div><label class="flabel">'+B("المعاينة","Preview")+'</label><div class="md-preview" id="md-out"></div></div></div>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    var ta=F(ws,"text");
    function renderMd(src){
      var lines=src.split(/\r?\n/),html="",inList=false;
      function inline(x){
        return esc(x)
          .replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>")
          .replace(/\*([^*]+)\*/g,"<em>$1</em>")
          .replace(/`([^`]+)`/g,"<code>$1</code>")
          .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g,'<a href="$2" target="_blank" rel="noopener">$1</a>');
      }
      lines.forEach(function(line){
        var h=/^(#{1,3})\s+(.*)/.exec(line);
        var li=/^\s*[-*]\s+(.*)/.exec(line);
        if(li){
          if(!inList){html+="<ul>";inList=true;}
          html+="<li>"+inline(li[1])+"</li>";
          return;
        }
        if(inList){html+="</ul>";inList=false;}
        if(h)html+="<h"+h[1].length+">"+inline(h[2])+"</h"+h[1].length+">";
        else if(/^>\s?/.test(line))html+="<blockquote>"+inline(line.replace(/^>\s?/,""))+"</blockquote>";
        else if(line.trim())html+="<p>"+inline(line)+"</p>";
      });
      if(inList)html+="</ul>";
      return html;
    }
    function update(){$("#md-out",ws).innerHTML=renderMd(ta.value);}
    ta.addEventListener("input",update);update();
  }
};
IMPL["table-gen"]=ioTool({
  monoIn:true,monoOut:true,
  ph:"name,city\nAbdo,Tartous",
  buttons:[
    ["md","Markdown",true,function(v){
      var rows=parseCSV(v);
      if(!rows.length)return {msg:B("أدخل بيانات CSV أولاً","Enter CSV data first"),err:true};
      var head=rows[0];
      var lines=["| "+head.join(" | ")+" |",
        "| "+head.map(function(){return "---";}).join(" | ")+" |"]
        .concat(rows.slice(1).map(function(r){
          return "| "+head.map(function(_,i){return r[i]||"";}).join(" | ")+" |";
        }));
      return lines.join("\n");
    }],
    ["html","HTML",false,function(v){
      var rows=parseCSV(v);
      if(!rows.length)return {msg:B("أدخل بيانات CSV أولاً","Enter CSV data first"),err:true};
      var head=rows[0];
      var out="<table>\n  <thead><tr>"+head.map(function(h){return "<th>"+esc(h)+"</th>";}).join("")+"</tr></thead>\n  <tbody>\n"
        +rows.slice(1).map(function(r){
          return "    <tr>"+head.map(function(_,i){return "<td>"+esc(r[i]||"")+"</td>";}).join("")+"</tr>";
        }).join("\n")
        +"\n  </tbody>\n</table>";
      return out;
    }]
  ]
});

/* ================= Image tools ================= */
function imageTool(cfg){
  return {
    html:function(s){
      return dropHTML("image",cfg.accept||"image/*")
        +'<div id="img-area"></div>'
        +(cfg.controls?cfg.controls(s):"")
        +'<div class="btn-row"><button class="btn primary" data-tact="go" disabled id="go-btn">'+(typeof cfg.goLabel==="function"?cfg.goLabel():cfg.goLabel)+'</button>'
        +'<span class="note" id="img-note"></span></div>'
        +'<div id="img-out"></div>'+msgHTML();
    },
    bind:function(s,ws){
      bindCommon(s,ws);
      var imgEl=null,origFile=null,btn=$("#go-btn",ws);
      bindDrop(ws,function(files){
        var file=files[0];
        var ok=cfg.isImageFile?cfg.isImageFile(file):/^image\//.test(file.type);
        if(!ok){
          showMsg(ws,B("هذا الملف ليس صورة","That file is not an image"),"err");return;
        }
        showMsg(ws,"","");
        origFile=file;imgEl=null;btn.disabled=true;
        function done(img,url){
          if(!img){showMsg(ws,B("تعذّرت قراءة الصورة — قد لا يدعم متصفحك هذا النوع","Could not read that image — your browser may not support this type"),"err");return;}
          imgEl=img;
          $("#img-area",ws).innerHTML='<img class="preview-img" src="'+url+'" alt="">';
          $("#img-note",ws).textContent=file.name+" · "+img.naturalWidth+"×"+img.naturalHeight
            +" · "+fmtSize(file.size);
          btn.disabled=false;
          if(cfg.onLoad)cfg.onLoad(s,ws,img,file);
        }
        function fail(msg){showMsg(ws,msg,"err");}
        if(cfg.decode)cfg.decode(s,ws,file,done,fail);
        else loadImage(file,done);
      });
      onAct(ws,"go",function(){
        if(imgEl)cfg.run(s,ws,imgEl,origFile);
      });
      if(cfg.bind)cfg.bind(s,ws,function(){return imgEl;},function(){return origFile;});
    }
  };
}
function showImageResult(ws,blob,name,extraTiles){
  var out=$("#img-out",ws);
  if(!out)return;
  var url=URL.createObjectURL(blob);
  var tiles=extraTiles||[];
  out.innerHTML=
    (tiles.length?tilesHTML(tiles,tiles.length===3?"c3":"c2"):"")
    +'<div class="btn-row"><a class="btn primary" href="'+url+'" download="'+name+'">'
    +ICONS.download+t("download")+" · "+fmtSize(blob.size)+'</a></div>'
    +'<img class="preview-img" src="'+url+'" alt="">';
  tiles.forEach(function(tl){setTile(ws,tl[0],tl[2]);});
}
/* Lazy-load a decoder library only when a file actually needs it
   (TIFF / HEIC): the image itself is still processed on-device. */
var _scriptCache={};
function loadScriptOnce(url){
  if(_scriptCache[url])return _scriptCache[url];
  _scriptCache[url]=new Promise(function(resolve,reject){
    var sc=document.createElement("script");
    sc.src=url;sc.onload=resolve;
    sc.onerror=function(){delete _scriptCache[url];reject(new Error("load failed"));};
    document.head.appendChild(sc);
  });
  return _scriptCache[url];
}
IMPL["image-compress"]=imageTool({
  goLabel:B("اضغط الصورة","Compress image"),
  accept:"image/*,.heic,.heif,.tif,.tiff,.avif,.bmp,.ico,.svg,.jfif",
  isImageFile:function(file){
    return /^image\//.test(file.type||"")
      ||/\.(heic|heif|tiff?|avif|bmp|ico|svg|jfif|png|jpe?g|webp|gif)$/i.test(file.name||"");
  },
  controls:function(s){
    return '<p class="note" style="margin-top:14px">'
      +B("الأنواع المدعومة: JPG وPNG وWebP وGIF وBMP وAVIF وSVG وICO وTIFF وHEIC/HEIF (صور آيفون). الصورة المتحركة تُضغط كإطار أول ثابت، وTIFF وHEIC يحتاجان تحميل مفكّك إضافي أول مرة فقط ثم تتم المعالجة على جهازك دون رفع.",
         "Supported types: JPG, PNG, WebP, GIF, BMP, AVIF, SVG, ICO, TIFF and HEIC/HEIF (iPhone photos). Animated images compress as a still first frame; TIFF and HEIC load an extra decoder once, then everything runs on your device with no uploads.")
      +'</p><div class="field-2" style="margin-top:14px">'
      +rangeHTML(s,"quality",B("الجودة","Quality"),10,100,80,"%")
      +numHTML(s,"maxw",B("أقصى عرض (بكسل)","Max width (px)"),1600,50)+'</div>';
  },
  decode:function(s,ws,file,done,fail){
    var name=(file.name||"").toLowerCase(),type=file.type||"";
    function fromBlob(blob){
      var url=URL.createObjectURL(blob),img=new Image();
      img.onload=function(){done(img,url);};
      img.onerror=function(){fail(B("تعذّرت قراءة الصورة بعد فكّ ترميزها","Could not read the image after decoding it"));};
      img.src=url;
    }
    if(/\.svg$/.test(name)||type==="image/svg+xml"){
      /* SVG without width/height rasterizes tiny or not at all in some
         browsers: give it an explicit size from its viewBox. */
      file.text().then(function(txt){
        var m=/viewBox\s*=\s*"([\d.\s,-]+)"/.exec(txt);
        var hasSize=/<svg[^>]*\swidth\s*=/.test(txt);
        if(m&&!hasSize){
          var p=m[1].trim().split(/[\s,]+/).map(parseFloat);
          if(p.length===4&&p[2]>0&&p[3]>0){
            var w=Math.round(Math.min(1600,Math.max(p[2],800)));
            var h=Math.round(w*p[3]/p[2]);
            txt=txt.replace(/<svg/,function(t){return t+' width="'+w+'" height="'+h+'"';});
            fromBlob(new Blob([txt],{type:"image/svg+xml"}));
            return;
          }
        }
        loadImage(file,done);
      }).catch(function(){loadImage(file,done);});
      return;
    }
    if(/\.tiff?$/.test(name)||type==="image/tiff"){
      showMsg(ws,B("جارٍ تحميل مفكّك TIFF وفكّ الصورة على جهازك…","Loading the TIFF decoder and decoding on your device…"),"ok");
      loadScriptOnce("https://cdn.jsdelivr.net/npm/pako@2.1.0/dist/pako.min.js")
        .then(function(){return loadScriptOnce("https://cdn.jsdelivr.net/npm/utif@3.1.0/UTIF.js");})
        .then(function(){return file.arrayBuffer();})
        .then(function(buf){
          var ifds=UTIF.decode(buf);
          if(!ifds||!ifds.length)throw new Error("no pages");
          UTIF.decodeImage(buf,ifds[0]);
          var rgba=UTIF.toRGBA8(ifds[0]);
          var canvas=document.createElement("canvas");
          canvas.width=ifds[0].width;canvas.height=ifds[0].height;
          var ctx=canvas.getContext("2d");
          var im=ctx.createImageData(canvas.width,canvas.height);
          im.data.set(rgba);ctx.putImageData(im,0,0);
          if(ifds.length>1)showMsg(ws,B("ملف TIFF متعدد الصفحات — ضُغطت الصفحة الأولى","Multi-page TIFF — the first page was compressed"),"ok");
          canvasBlob(canvas,"image/png",1,function(blob){
            if(blob)fromBlob(blob);
            else fail(B("تعذّر فكّ صورة TIFF","Could not decode this TIFF image"));
          });
        })
        .catch(function(){
          fail(B("تعذّر فكّ صورة TIFF — تحقق من اتصالك أول مرة لتحميل المفكّك، أو حوّلها إلى JPG وحاول مجدداً",
                 "Could not decode this TIFF — check your connection for the one-time decoder download, or convert it to JPG and retry"));
        });
      return;
    }
    if(/\.(heic|heif)$/.test(name)||type==="image/heic"||type==="image/heif"){
      showMsg(ws,B("جارٍ تحميل مفكّك HEIC وفكّ الصورة على جهازك… قد يستغرق ثواني","Loading the HEIC decoder and decoding on your device… this can take a few seconds"),"ok");
      loadScriptOnce("https://cdn.jsdelivr.net/npm/heic2any@0.0.4/dist/heic2any.min.js")
        .then(function(){return heic2any({blob:file,toType:"image/png"});})
        .then(function(blob){fromBlob(Array.isArray(blob)?blob[0]:blob);})
        .catch(function(){
          fail(B("تعذّر فكّ صورة HEIC — تحقق من اتصالك أول مرة لتحميل المفكّك، أو من إعدادات آيفون اختر «الأكثر توافقاً» لالتقاط JPG",
                 "Could not decode this HEIC image — check your connection for the one-time decoder download, or set iPhone camera to Most Compatible for JPG"));
        });
      return;
    }
    loadImage(file,function(img,url){
      if(img)done(img,url);
      else fail(B("متصفحك لا يستطيع قراءة هذا النوع من الصور — جرّب متصفحاً أحدث أو حوّلها إلى JPG/PNG",
                   "Your browser cannot read this image type — try a newer browser or convert it to JPG/PNG"));
    });
  },
  run:function(s,ws,img,file){
    var scale=Math.min(1,(s.maxw||1600)/img.naturalWidth);
    var W=Math.max(1,Math.round(img.naturalWidth*scale));
    var H=Math.max(1,Math.round(img.naturalHeight*scale));
    var q=(s.quality||80)/100;
    /* Detect transparency on a small sample: JPEG would turn it black
       and PNG screenshots often grow when forced to JPEG, so the format
       must follow the image, not be fixed. */
    var probe=document.createElement("canvas");
    probe.width=Math.min(64,W);probe.height=Math.min(64,H);
    var pctx=probe.getContext("2d",{willReadFrequently:true});
    pctx.drawImage(img,0,0,probe.width,probe.height);
    var hasAlpha=false;
    try{
      var data=pctx.getImageData(0,0,probe.width,probe.height).data;
      for(var i=3;i<data.length;i+=4){if(data[i]<255){hasAlpha=true;break;}}
    }catch(e){}
    function encode(type,whiteBg){
      return new Promise(function(resolve){
        var canvas=document.createElement("canvas");
        canvas.width=W;canvas.height=H;
        var ctx=canvas.getContext("2d");
        if(whiteBg){ctx.fillStyle="#ffffff";ctx.fillRect(0,0,W,H);}
        ctx.drawImage(img,0,0,W,H);
        canvasBlob(canvas,type,q,function(blob){
          /* Safari may silently fall back to PNG for WebP: trust blob.type */
          resolve(blob&&blob.type===type?blob:null);
        });
      });
    }
    var jobs=hasAlpha
      ?[encode("image/webp",false),encode("image/png",false)]
      :[encode("image/jpeg",true),encode("image/webp",false),encode("image/png",false)];
    showMsg(ws,B("جارٍ الضغط…","Compressing…"),"ok");
    Promise.all(jobs).then(function(blobs){
      var best=null;
      blobs.forEach(function(b){if(b&&(!best||b.size<best.size))best=b;});
      if(!best){showMsg(ws,B("تعذّر ضغط الصورة في هذا المتصفح","Could not compress this image in this browser"),"err");return;}
      var base=(file.name||"image").replace(/\.[^.]+$/,"")||"image";
      if(best.size>=file.size){
        /* Already optimized: never hand back a bigger file as "compressed" */
        showImageResult(ws,file,file.name,[
          ["r-orig",B("الحجم الأصلي","Original"),fmtSize(file.size)],
          ["r-new",B("أصغر ناتج ممكن","Smallest possible"),fmtSize(best.size)],
          ["r-saved",B("وفّرت","You saved"),"0%"]
        ]);
        showMsg(ws,B("صورتك مضغوطة أصلاً — أي إعادة ضغط ستكبّرها، فالتنزيل هو ملفك الأصلي كما هو. جرّب خفض الجودة أو أقصى عرض إن أردت حجماً أصغر.",
          "Your image is already optimized — re-compressing would only make it bigger, so the download is your original file. Lower the quality or max width if you need it smaller."),"ok");
        return;
      }
      var ext={"image/jpeg":"jpg","image/webp":"webp","image/png":"png"}[best.type]||"jpg";
      var saved=Math.round((1-best.size/file.size)*100);
      showImageResult(ws,best,base+"-compressed."+ext,[
        ["r-orig",B("الحجم الأصلي","Original"),fmtSize(file.size)],
        ["r-new",B("الحجم الجديد","New size"),fmtSize(best.size)],
        ["r-saved",B("وفّرت","You saved"),saved+"%"]
      ]);
      showMsg(ws,B("اخترنا أصغر صيغة تلقائياً: ","Smallest format chosen automatically: ")
        +ext.toUpperCase()
        +(hasAlpha?B(" — مع الحفاظ على الشفافية"," — transparency preserved"):"")
        +(best.type==="image/png"?B(" (دون فقدان جودة)"," (lossless)"):""),"ok");
    });
  }
});
IMPL["image-resize"]=imageTool({
  goLabel:B("غيّر الأبعاد","Resize"),
  controls:function(s){
    return '<div class="field-2" style="margin-top:18px">'
      +numHTML(s,"w",B("العرض (بكسل)","Width (px)"),800,1)
      +numHTML(s,"h",B("الارتفاع (بكسل)","Height (px)"),600,1)+'</div>'
      +'<div class="opt-row">'+optHTML(s,"keepRatio",B("الحفاظ على نسبة الأبعاد","Keep aspect ratio"),true)+'</div>';
  },
  onLoad:function(s,ws,img){
    F(ws,"w").value=img.naturalWidth;F(ws,"h").value=img.naturalHeight;
    s.w=img.naturalWidth;s.h=img.naturalHeight;
  },
  bind:function(s,ws,getImg){
    var w=F(ws,"w"),h=F(ws,"h");
    w.addEventListener("input",function(){
      s.w=w.value;
      var img=getImg();
      if(img&&s.keepRatio!==false&&parseFloat(w.value)>0){
        h.value=Math.round(parseFloat(w.value)*img.naturalHeight/img.naturalWidth);
        s.h=h.value;
      }
    });
    h.addEventListener("input",function(){
      s.h=h.value;
      var img=getImg();
      if(img&&s.keepRatio!==false&&parseFloat(h.value)>0){
        w.value=Math.round(parseFloat(h.value)*img.naturalWidth/img.naturalHeight);
        s.w=w.value;
      }
    });
  },
  run:function(s,ws,img){
    var canvas=document.createElement("canvas");
    canvas.width=Math.max(1,parseInt(s.w,10)||img.naturalWidth);
    canvas.height=Math.max(1,parseInt(s.h,10)||img.naturalHeight);
    canvas.getContext("2d").drawImage(img,0,0,canvas.width,canvas.height);
    canvasBlob(canvas,"image/png",1,function(blob){
      if(blob)showImageResult(ws,blob,"utilix-resized.png",[
        ["r-dim",B("الأبعاد الجديدة","New size"),canvas.width+"×"+canvas.height]
      ]);
    });
  }
});
IMPL["image-convert"]=imageTool({
  goLabel:B("حوّل الصيغة","Convert"),
  controls:function(s){
    return '<div class="field-2" style="margin-top:18px"><div><label class="flabel" for="f-fmt">'
      +B("الصيغة المطلوبة","Target format")+'</label>'
      +'<select class="ti" id="f-fmt">'
      +'<option value="image/png">PNG</option>'
      +'<option value="image/jpeg">JPEG</option>'
      +'<option value="image/webp">WEBP</option></select></div>'
      +rangeHTML(s,"quality",B("الجودة","Quality"),10,100,90,"%")+'</div>';
  },
  run:function(s,ws,img){
    var fmt=F(ws,"fmt").value;
    var canvas=document.createElement("canvas");
    canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;
    var ctx=canvas.getContext("2d");
    if(fmt==="image/jpeg"){ctx.fillStyle="#ffffff";ctx.fillRect(0,0,canvas.width,canvas.height);}
    ctx.drawImage(img,0,0);
    canvasBlob(canvas,fmt,(s.quality||90)/100,function(blob){
      if(!blob)return;
      var ext=fmt.split("/")[1].replace("jpeg","jpg");
      showImageResult(ws,blob,"utilix-image."+ext,[
        ["r-fmt",B("الصيغة","Format"),ext.toUpperCase()],
        ["r-size",B("الحجم","Size"),fmtSize(blob.size)]
      ]);
    });
  }
});
IMPL["image-filters"]=imageTool({
  goLabel:B("طبّق الفلتر","Apply filter"),
  controls:function(s){
    return '<div class="field-2" style="margin-top:18px">'
      +rangeHTML(s,"gray",B("أبيض وأسود","Grayscale"),0,100,0,"%")
      +rangeHTML(s,"sepia","Sepia",0,100,0,"%")
      +rangeHTML(s,"bright",B("السطوع","Brightness"),50,150,100,"%")
      +rangeHTML(s,"contrast",B("التباين","Contrast"),50,150,100,"%")+'</div>';
  },
  run:function(s,ws,img){
    var canvas=document.createElement("canvas");
    canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;
    var ctx=canvas.getContext("2d");
    ctx.filter="grayscale("+(s.gray||0)+"%) sepia("+(s.sepia||0)+"%) brightness("
      +(s.bright==null?100:s.bright)+"%) contrast("+(s.contrast==null?100:s.contrast)+"%)";
    ctx.drawImage(img,0,0);
    canvasBlob(canvas,"image/png",1,function(blob){
      if(blob)showImageResult(ws,blob,"utilix-filtered.png");
    });
  }
});
IMPL["image-base64"]={
  html:function(s){
    return dropHTML("image","image/*")
      +'<div id="img-area"></div>'
      +'<div style="margin-top:16px">'+taHTML(s,"out","Base64",true)+'</div>'
      +'<div class="btn-row"><button class="btn" data-tact="copy-out">'+ICONS.copy+t("copy")+'</button>'
      +'<span class="note" id="img-note"></span></div>'+msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    bindDrop(ws,function(files){
      var file=files[0];
      if(!/^image\//.test(file.type)){
        showMsg(ws,B("هذا الملف ليس صورة","That file is not an image"),"err");return;
      }
      var reader=new FileReader();
      reader.onload=function(){
        F(ws,"out").value=reader.result;s.out=reader.result;
        $("#img-area",ws).innerHTML='<img class="preview-img" src="'+reader.result+'" alt="">';
        $("#img-note",ws).textContent=file.name+" · "+fmtSize(file.size)
          +" → "+reader.result.length.toLocaleString("en-US")+" "+B("حرف","chars");
      };
      reader.readAsDataURL(file);
    });
    onAct(ws,"copy-out",function(){copyText(F(ws,"out").value);});
  }
};

/* ================= PDF tools (pdf-lib) ================= */
function pdfLibMissing(ws){
  if(window.PDFLib)return false;
  showMsg(ws,t("libMissing"),"err");
  return true;
}
IMPL["pdf-merge"]={
  html:function(s){
    return dropHTML("file","application/pdf",true)
      +'<div class="file-list" id="file-list"></div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="go" disabled id="go-btn">'
      +B("ادمج ونزّل","Merge & download")+'</button>'
      +'<button class="btn" data-tact="clear">'+ICONS.trash+t("clear")+'</button></div>'+msgHTML();
  },
  bind:function(s,ws){
    var files=[];
    function refresh(){
      $("#file-list",ws).innerHTML=files.map(function(f,i){
        return '<div class="file-item"><b>'+(i+1)+". "+esc(f.name)+'</b><span>'+fmtSize(f.size)+'</span></div>';
      }).join("");
      $("#go-btn",ws).disabled=files.length<2;
    }
    bindDrop(ws,function(fs){
      fs.forEach(function(f){
        if(f.type==="application/pdf"||/\.pdf$/i.test(f.name))files.push(f);
      });
      refresh();
    });
    onAct(ws,"clear",function(){files=[];refresh();showMsg(ws,"","");});
    onAct(ws,"go",function(){
      if(pdfLibMissing(ws))return;
      showMsg(ws,B("جارٍ الدمج…","Merging…"),"ok");
      PDFLib.PDFDocument.create().then(function(out){
        var chain=Promise.resolve();
        files.forEach(function(f){
          chain=chain.then(function(){return f.arrayBuffer();})
            .then(function(buf){return PDFLib.PDFDocument.load(buf);})
            .then(function(src){
              return out.copyPages(src,src.getPageIndices()).then(function(pages){
                pages.forEach(function(p){out.addPage(p);});
              });
            });
        });
        return chain.then(function(){return out.save();});
      }).then(function(bytes){
        downloadBlob(new Blob([bytes],{type:"application/pdf"}),"utilix-merged.pdf");
        showMsg(ws,B("تم الدمج والتنزيل","Merged and downloaded"),"ok");
      }).catch(function(e){
        showMsg(ws,B("تعذّر الدمج: ","Merge failed: ")+(e&&e.message||e),"err");
      });
    });
  }
};
IMPL["pdf-split"]={
  html:function(s){
    return dropHTML("file","application/pdf")
      +'<div class="file-list" id="file-list"></div>'
      +'<div style="margin-top:16px">'+textHTML(s,"pages",
        B("الصفحات المطلوبة (مثال: 1-3, 5)","Pages to extract (e.g. 1-3, 5)"))+'</div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="go" disabled id="go-btn">'
      +B("استخرج ونزّل","Extract & download")+'</button></div>'+msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    var file=null,pageCount=0;
    bindDrop(ws,function(fs){
      file=fs[0];
      if(pdfLibMissing(ws))return;
      file.arrayBuffer().then(function(buf){
        return PDFLib.PDFDocument.load(buf);
      }).then(function(doc){
        pageCount=doc.getPageCount();
        $("#file-list",ws).innerHTML='<div class="file-item"><b>'+esc(file.name)
          +'</b><span>'+pageCount+" "+B("صفحة","pages")+" · "+fmtSize(file.size)+'</span></div>';
        $("#go-btn",ws).disabled=false;
        if(!F(ws,"pages").value)F(ws,"pages").value="1-"+pageCount;
      }).catch(function(e){
        showMsg(ws,B("تعذّرت قراءة الملف: ","Could not read file: ")+(e&&e.message||e),"err");
      });
    });
    onAct(ws,"go",function(){
      if(!file||pdfLibMissing(ws))return;
      var wanted=[];
      F(ws,"pages").value.split(",").forEach(function(part){
        var m=/^\s*(\d+)\s*(?:-\s*(\d+))?\s*$/.exec(part);
        if(!m)return;
        var a=parseInt(m[1],10),b=m[2]?parseInt(m[2],10):a;
        for(var i=Math.min(a,b);i<=Math.max(a,b);i++)
          if(i>=1&&i<=pageCount&&wanted.indexOf(i-1)===-1)wanted.push(i-1);
      });
      if(!wanted.length){
        showMsg(ws,B("اكتب صفحات صالحة بين 1 و","Enter valid pages between 1 and ")+pageCount,"err");
        return;
      }
      file.arrayBuffer().then(function(buf){
        return PDFLib.PDFDocument.load(buf);
      }).then(function(src){
        return PDFLib.PDFDocument.create().then(function(out){
          return out.copyPages(src,wanted).then(function(pages){
            pages.forEach(function(p){out.addPage(p);});
            return out.save();
          });
        });
      }).then(function(bytes){
        downloadBlob(new Blob([bytes],{type:"application/pdf"}),"utilix-extracted.pdf");
        showMsg(ws,B("تم استخراج ","Extracted ")+wanted.length+" "+B("صفحة وتنزيلها","pages"),"ok");
      }).catch(function(e){
        showMsg(ws,B("تعذّر الاستخراج: ","Extract failed: ")+(e&&e.message||e),"err");
      });
    });
  }
};
IMPL["images-to-pdf"]={
  html:function(s){
    return dropHTML("image","image/*",true)
      +'<div class="file-list" id="file-list"></div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="go" disabled id="go-btn">'
      +B("أنشئ PDF ونزّله","Create & download PDF")+'</button>'
      +'<button class="btn" data-tact="clear">'+ICONS.trash+t("clear")+'</button></div>'+msgHTML();
  },
  bind:function(s,ws){
    var files=[];
    function refresh(){
      $("#file-list",ws).innerHTML=files.map(function(f,i){
        return '<div class="file-item"><b>'+(i+1)+". "+esc(f.name)+'</b><span>'+fmtSize(f.size)+'</span></div>';
      }).join("");
      $("#go-btn",ws).disabled=!files.length;
    }
    bindDrop(ws,function(fs){
      fs.forEach(function(f){if(/^image\//.test(f.type))files.push(f);});
      refresh();
    });
    onAct(ws,"clear",function(){files=[];refresh();showMsg(ws,"","");});
    onAct(ws,"go",function(){
      if(pdfLibMissing(ws))return;
      showMsg(ws,B("جارٍ الإنشاء…","Building…"),"ok");
      PDFLib.PDFDocument.create().then(function(doc){
        var chain=Promise.resolve();
        files.forEach(function(f){
          chain=chain.then(function(){
            return new Promise(function(resolve){
              loadImage(f,function(img){
                if(!img){resolve();return;}
                var canvas=document.createElement("canvas");
                canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;
                var cctx=canvas.getContext("2d");
                cctx.fillStyle="#ffffff";cctx.fillRect(0,0,canvas.width,canvas.height);
                cctx.drawImage(img,0,0);
                canvasBlob(canvas,"image/jpeg",0.92,function(blob){
                  blob.arrayBuffer().then(function(buf){
                    return doc.embedJpg(buf);
                  }).then(function(emb){
                    var page=doc.addPage([emb.width,emb.height]);
                    page.drawImage(emb,{x:0,y:0,width:emb.width,height:emb.height});
                    resolve();
                  }).catch(resolve);
                });
              });
            });
          });
        });
        return chain.then(function(){return doc.save();});
      }).then(function(bytes){
        downloadBlob(new Blob([bytes],{type:"application/pdf"}),"utilix-images.pdf");
        showMsg(ws,B("تم إنشاء PDF وتنزيله","PDF created and downloaded"),"ok");
      }).catch(function(e){
        showMsg(ws,B("تعذّر الإنشاء: ","Failed: ")+(e&&e.message||e),"err");
      });
    });
  }
};

/* ================= Design tools ================= */
function hexToRgb(hex){
  var m=/^#?([0-9a-f]{6})$/i.exec(String(hex).trim());
  if(!m)return null;
  var n=parseInt(m[1],16);
  return {r:(n>>16)&255,g:(n>>8)&255,b:n&255};
}
function rgbToHex(r,g,b){
  return "#"+[r,g,b].map(function(v){
    return Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,"0");
  }).join("");
}
function rgbToHsl(r,g,b){
  r/=255;g/=255;b/=255;
  var mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,h=0,sat=0;
  if(mx!==mn){
    var d=mx-mn;
    sat=l>0.5?d/(2-mx-mn):d/(mx+mn);
    if(mx===r)h=(g-b)/d+(g<b?6:0);
    else if(mx===g)h=(b-r)/d+2;
    else h=(r-g)/d+4;
    h*=60;
  }
  return {h:Math.round(h),s:Math.round(sat*100),l:Math.round(l*100)};
}
function hslToHex(h,s,l){
  s/=100;l/=100;h=((h%360)+360)%360;
  var c=(1-Math.abs(2*l-1))*s,x=c*(1-Math.abs((h/60)%2-1)),m=l-c/2,r=0,g=0,b=0;
  if(h<60){r=c;g=x;}else if(h<120){r=x;g=c;}else if(h<180){g=c;b=x;}
  else if(h<240){g=x;b=c;}else if(h<300){r=x;b=c;}else{r=c;b=x;}
  return rgbToHex((r+m)*255,(g+m)*255,(b+m)*255);
}
function kvCopyBind(ws){
  $all("[data-copy]",ws).forEach(function(b){
    b.addEventListener("click",function(){copyText(b.getAttribute("data-copy"));});
  });
}
IMPL["color"]={
  html:function(s){
    var hex=s.hex||"#4f46e5";
    return '<div class="color-row"><div class="color-preview" id="color-preview" style="background:'+esc(hex)+'"></div>'
      +'<div style="flex:1;min-width:220px"><label class="flabel" for="f-color">'+B("اختر لوناً","Pick a colour")+'</label>'
      +'<input type="color" id="f-color" value="'+esc(hex)+'">'
      +'<label class="flabel" for="f-hex" style="margin-top:14px">HEX</label>'
      +'<input class="ti mono" id="f-hex" value="'+esc(hex)+'" maxlength="7" spellcheck="false"></div></div>'
      +'<div class="kv" id="color-kv"></div>'
      +'<label class="flabel" style="margin-top:20px">'+B("درجات اللون — اضغط للنسخ","Shades — tap to copy")+'</label>'
      +'<div class="swatches" id="shades"></div>';
  },
  bind:function(s,ws){
    var picker=F(ws,"color"),hexIn=F(ws,"hex");
    function update(hex){
      var rgb=hexToRgb(hex);if(!rgb)return;
      hex=rgbToHex(rgb.r,rgb.g,rgb.b);
      s.hex=hex;picker.value=hex;hexIn.value=hex;
      $("#color-preview",ws).style.background=hex;
      var hsl=rgbToHsl(rgb.r,rgb.g,rgb.b);
      var rows=[["HEX",hex.toUpperCase()],
        ["RGB","rgb("+rgb.r+", "+rgb.g+", "+rgb.b+")"],
        ["HSL","hsl("+hsl.h+", "+hsl.s+"%, "+hsl.l+"%)"]];
      $("#color-kv",ws).innerHTML=rows.map(function(r){
        return '<button type="button" data-copy="'+esc(r[1])+'"><span class="k">'+r[0]
          +'</span><span class="v">'+esc(r[1])+'</span></button>';
      }).join("");
      var shades=[0.45,0.22,0,-0.22,-0.45].map(function(f){
        var c=f===0?hex:f>0
          ?rgbToHex(rgb.r+(255-rgb.r)*f,rgb.g+(255-rgb.g)*f,rgb.b+(255-rgb.b)*f)
          :rgbToHex(rgb.r*(1+f),rgb.g*(1+f),rgb.b*(1+f));
        return '<button type="button" class="swatch" data-copy="'+c.toUpperCase()
          +'" style="background:'+c+'">'+c.toUpperCase()+'</button>';
      }).join("");
      $("#shades",ws).innerHTML=shades;
      kvCopyBind(ws);
    }
    picker.addEventListener("input",function(){update(picker.value);});
    hexIn.addEventListener("input",function(){if(hexToRgb(hexIn.value))update(hexIn.value);});
    update(s.hex||"#4f46e5");
  }
};
IMPL["gradient"]={
  html:function(s){
    return '<div class="field-3">'
      +'<div><label class="flabel" for="f-c1">'+B("اللون الأول","First colour")+'</label>'
      +'<input type="color" id="f-c1" value="'+esc(s.c1||"#4f46e5")+'"></div>'
      +'<div><label class="flabel" for="f-c2">'+B("اللون الثاني","Second colour")+'</label>'
      +'<input type="color" id="f-c2" value="'+esc(s.c2||"#0d9488")+'"></div>'
      +rangeHTML(s,"angle",B("الزاوية","Angle"),0,360,135,"°")+'</div>'
      +'<div id="grad-preview" style="height:170px;border-radius:16px;margin-top:18px;border:1px solid var(--line)"></div>'
      +'<div class="out-box" id="grad-css"></div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="copy-css">'+ICONS.copy+B("نسخ CSS","Copy CSS")+'</button>'
      +'<button class="btn" data-tact="random">'+ICONS.refresh+B("عشوائي","Random")+'</button></div>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function update(){
      s.c1=F(ws,"c1").value;s.c2=F(ws,"c2").value;
      var css="background: linear-gradient("+(s.angle==null?135:s.angle)+"deg, "+s.c1+", "+s.c2+");";
      $("#grad-preview",ws).style.background="linear-gradient("+(s.angle==null?135:s.angle)+"deg,"+s.c1+","+s.c2+")";
      $("#grad-css",ws).textContent=css;
      s.css=css;
    }
    $all("input",ws).forEach(function(el){el.addEventListener("input",update);});
    onAct(ws,"copy-css",function(){copyText(s.css||"");});
    onAct(ws,"random",function(){
      F(ws,"c1").value=hslToHex(Math.random()*360,70,55);
      F(ws,"c2").value=hslToHex(Math.random()*360,70,55);
      update();
    });
    update();
  }
};
IMPL["palette-gen"]={
  html:function(s){
    return '<div class="btn-row" style="margin-top:0"><button class="btn primary" data-tact="gen">'
      +ICONS.refresh+B("لوحة جديدة","New palette")+'</button>'
      +'<span class="note">'+B("اضغط أي لون لنسخه","Tap any colour to copy it")+'</span></div>'
      +'<div class="swatches" id="palette" style="margin-top:18px"></div>';
  },
  bind:function(s,ws){
    function gen(){
      var base=Math.random()*360;
      var offsets=[0,32,150,182,210];
      var colors=offsets.map(function(o,i){
        return hslToHex(base+o,62+((i*13)%25),42+((i*17)%28));
      });
      s.colors=colors;
      $("#palette",ws).innerHTML=colors.map(function(c){
        return '<button type="button" class="swatch" data-copy="'+c.toUpperCase()
          +'" style="background:'+c+';min-height:110px">'+c.toUpperCase()+'</button>';
      }).join("");
      kvCopyBind(ws);
    }
    onAct(ws,"gen",gen);
    if(s.colors){
      $("#palette",ws).innerHTML=s.colors.map(function(c){
        return '<button type="button" class="swatch" data-copy="'+c.toUpperCase()
          +'" style="background:'+c+';min-height:110px">'+c.toUpperCase()+'</button>';
      }).join("");
      kvCopyBind(ws);
    }else gen();
  }
};
IMPL["box-shadow"]={
  html:function(s){
    return '<div class="field-2">'
      +rangeHTML(s,"x",B("إزاحة أفقية","Offset X"),-40,40,0,"px")
      +rangeHTML(s,"y",B("إزاحة عمودية","Offset Y"),-40,40,12,"px")
      +rangeHTML(s,"blur",B("التمويه","Blur"),0,80,28,"px")
      +rangeHTML(s,"spread",B("الانتشار","Spread"),-20,40,-8,"px")+'</div>'
      +'<div style="display:grid;place-items:center;padding:44px 0 30px">'
      +'<div id="shadow-box" style="width:170px;height:110px;border-radius:16px;background:var(--surface);border:1px solid var(--line)"></div></div>'
      +'<div class="out-box" id="shadow-css"></div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="copy-css">'+ICONS.copy+B("نسخ CSS","Copy CSS")+'</button></div>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function update(){
      var css="box-shadow: "+(s.x||0)+"px "+(s.y==null?12:s.y)+"px "+(s.blur==null?28:s.blur)
        +"px "+(s.spread==null?-8:s.spread)+"px rgba(26,22,38,.22);";
      $("#shadow-box",ws).style.boxShadow=css.replace("box-shadow: ","").replace(";","");
      $("#shadow-css",ws).textContent=css;
      s.css=css;
    }
    $all("input",ws).forEach(function(el){el.addEventListener("input",update);});
    onAct(ws,"copy-css",function(){copyText(s.css||"");});
    update();
  }
};
IMPL["border-radius"]={
  html:function(s){
    return '<div class="field-2">'
      +rangeHTML(s,"tl",B("أعلى يسار","Top left"),0,90,24,"px")
      +rangeHTML(s,"tr",B("أعلى يمين","Top right"),0,90,24,"px")
      +rangeHTML(s,"br",B("أسفل يمين","Bottom right"),0,90,24,"px")
      +rangeHTML(s,"bl",B("أسفل يسار","Bottom left"),0,90,24,"px")+'</div>'
      +'<div style="display:grid;place-items:center;padding:36px 0 26px">'
      +'<div id="radius-box" style="width:200px;height:140px;background:linear-gradient(135deg,var(--accent),var(--teal))"></div></div>'
      +'<div class="out-box" id="radius-css"></div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="copy-css">'+ICONS.copy+B("نسخ CSS","Copy CSS")+'</button></div>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function v(k){return (s[k]==null?24:s[k])+"px";}
    function update(){
      var css="border-radius: "+v("tl")+" "+v("tr")+" "+v("br")+" "+v("bl")+";";
      $("#radius-box",ws).style.borderRadius=v("tl")+" "+v("tr")+" "+v("br")+" "+v("bl");
      $("#radius-css",ws).textContent=css;
      s.css=css;
    }
    $all("input",ws).forEach(function(el){el.addEventListener("input",update);});
    onAct(ws,"copy-css",function(){copyText(s.css||"");});
    update();
  }
};
IMPL["px-rem"]=calcTool(
  function(s){
    return '<div class="field-3">'
      +numHTML(s,"px","px",16)
      +numHTML(s,"base",B("حجم خط الأساس (px)","Base font size (px)"),16)
      +numHTML(s,"rem","rem",1,"0.01")+'</div>';
  },
  [["pr-rem","rem"],["pr-em","em"],["pr-px","px"]],
  function(s,ws){
    var px=numVal(ws,"px"),base=numVal(ws,"base")||16,rem=numVal(ws,"rem");
    setTile(ws,"pr-rem",px==null?"—":fmtNum(px/base,4)+"rem");
    setTile(ws,"pr-em",px==null?"—":fmtNum(px/base,4)+"em");
    setTile(ws,"pr-px",rem==null?"—":fmtNum(rem*base,2)+"px");
  }
);

/* ================= File tools ================= */
IMPL["file-hash"]={
  html:function(s){
    return dropHTML("file","*/*")
      +'<div class="kv" id="file-kv"></div>'+msgHTML();
  },
  bind:function(s,ws){
    bindDrop(ws,function(files){
      var f=files[0];
      var rows=[[B("الاسم","Name"),f.name],
        [B("الحجم","Size"),fmtSize(f.size)+" ("+f.size.toLocaleString("en-US")+" B)"],
        [B("النوع","Type"),f.type||"—"],
        [B("آخر تعديل","Modified"),new Date(f.lastModified).toLocaleString(state.lang==="ar"?"ar":"en")]];
      function render(extra){
        $("#file-kv",ws).innerHTML=rows.concat(extra||[]).map(function(r){
          return '<button type="button" data-copy="'+esc(r[1])+'"><span class="k">'+esc(r[0])
            +'</span><span class="v">'+esc(r[1])+'</span></button>';
        }).join("");
        kvCopyBind(ws);
      }
      render([[ "SHA-256",B("جارٍ الحساب…","computing…")]]);
      if(!window.crypto||!crypto.subtle){
        showMsg(ws,B("المتصفح لا يدعم التشفير هنا","Crypto is not available here"),"err");
        return;
      }
      f.arrayBuffer().then(function(buf){
        return crypto.subtle.digest("SHA-256",buf);
      }).then(function(hash){
        var hex=Array.from(new Uint8Array(hash)).map(function(b){
          return b.toString(16).padStart(2,"0");
        }).join("");
        render([["SHA-256",hex]]);
      }).catch(function(e){
        showMsg(ws,String(e&&e.message||e),"err");
      });
    });
  }
};
IMPL["zip-create"]={
  html:function(s){
    return dropHTML("file","*/*",true)
      +'<div class="file-list" id="file-list"></div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="go" disabled id="go-btn">'
      +B("أنشئ ZIP ونزّله","Create & download ZIP")+'</button>'
      +'<button class="btn" data-tact="clear">'+ICONS.trash+t("clear")+'</button></div>'+msgHTML();
  },
  bind:function(s,ws){
    var files=[];
    function refresh(){
      var total=files.reduce(function(a,f){return a+f.size;},0);
      $("#file-list",ws).innerHTML=files.map(function(f){
        return '<div class="file-item"><b>'+esc(f.name)+'</b><span>'+fmtSize(f.size)+'</span></div>';
      }).join("")+(files.length
        ?'<div class="file-item"><b>'+files.length+" "+B("ملف","files")+'</b><span>'+fmtSize(total)+'</span></div>'
        :"");
      $("#go-btn",ws).disabled=!files.length;
    }
    bindDrop(ws,function(fs){files=files.concat(fs);refresh();});
    onAct(ws,"clear",function(){files=[];refresh();showMsg(ws,"","");});
    onAct(ws,"go",function(){
      if(!window.JSZip){showMsg(ws,t("libMissing"),"err");return;}
      var zip=new JSZip();
      files.forEach(function(f){zip.file(f.name,f);});
      showMsg(ws,B("جارٍ الضغط…","Compressing…"),"ok");
      zip.generateAsync({type:"blob",compression:"DEFLATE"}).then(function(blob){
        downloadBlob(blob,"utilix-archive.zip");
        showMsg(ws,B("تم إنشاء الأرشيف: ","Archive created: ")+fmtSize(blob.size),"ok");
      }).catch(function(e){
        showMsg(ws,String(e&&e.message||e),"err");
      });
    });
  }
};
IMPL["zip-view"]={
  html:function(s){
    return dropHTML("file",".zip,application/zip")
      +'<div class="file-list" id="file-list"></div>'+msgHTML();
  },
  bind:function(s,ws){
    bindDrop(ws,function(files){
      if(!window.JSZip){showMsg(ws,t("libMissing"),"err");return;}
      var f=files[0];
      JSZip.loadAsync(f).then(function(zip){
        var entries=Object.keys(zip.files).filter(function(name){
          return !zip.files[name].dir;
        });
        if(!entries.length){
          $("#file-list",ws).innerHTML="";
          showMsg(ws,B("الأرشيف فارغ","The archive is empty"),"err");
          return;
        }
        showMsg(ws,entries.length+" "+B("ملف داخل الأرشيف","files inside"),"ok");
        $("#file-list",ws).innerHTML=entries.map(function(name,i){
          return '<div class="file-item"><b>'+esc(name)+'</b>'
            +'<button class="btn" data-entry="'+i+'">'+ICONS.download+t("download")+'</button></div>';
        }).join("");
        $all("[data-entry]",ws).forEach(function(b){
          b.addEventListener("click",function(){
            var name=entries[parseInt(b.getAttribute("data-entry"),10)];
            zip.files[name].async("blob").then(function(blob){
              downloadBlob(blob,name.split("/").pop());
            });
          });
        });
      }).catch(function(e){
        showMsg(ws,B("تعذّر فتح الأرشيف: ","Could not open archive: ")+(e&&e.message||e),"err");
      });
    });
  }
};

/* ================= Utilities ================= */
IMPL["units"]={
  html:function(s){
    return '<div class="field-2"><div><label class="flabel" for="f-type">'+B("نوع التحويل","Conversion type")+'</label>'
      +'<select class="ti" id="f-type">'
      +'<option value="length"'+(s.type==="length"?" selected":"")+'>'+B("الطول","Length")+'</option>'
      +'<option value="weight"'+(s.type==="weight"?" selected":"")+'>'+B("الوزن","Weight")+'</option>'
      +'<option value="temp"'+(s.type==="temp"?" selected":"")+'>'+B("الحرارة","Temperature")+'</option>'
      +'<option value="data"'+(s.type==="data"?" selected":"")+'>'+B("حجم البيانات","Data size")+'</option>'
      +'</select></div>'
      +numHTML(s,"val",B("القيمة","Value"),1)+'</div>'
      +'<div class="field-3" style="margin-top:16px;align-items:end">'
      +'<div><label class="flabel" for="f-from">'+B("من","From")+'</label><select class="ti" id="f-from"></select></div>'
      +'<button class="btn" data-tact="swap" aria-label="Swap" style="justify-content:center">'+ICONS.swap+'</button>'
      +'<div><label class="flabel" for="f-to">'+B("إلى","To")+'</label><select class="ti" id="f-to"></select></div></div>'
      +'<div class="out-box" id="unit-out" style="font-size:1.3rem;font-weight:800"></div>';
  },
  bind:function(s,ws){
    var UNITS={
      length:{m:1,km:1000,cm:0.01,mm:0.001,mi:1609.344,yd:0.9144,ft:0.3048,in:0.0254},
      weight:{kg:1,g:0.001,t:1000,lb:0.45359237,oz:0.0283495231},
      temp:{C:1,F:1,K:1},
      data:{B:1,KB:1024,MB:1048576,GB:1073741824,TB:1099511627776}
    };
    var LABELS={
      ar:{m:"متر",km:"كيلومتر",cm:"سنتيمتر",mm:"مليمتر",mi:"ميل",yd:"ياردة",ft:"قدم",in:"بوصة",
          kg:"كيلوغرام",g:"غرام",t:"طن",lb:"رطل",oz:"أونصة",C:"مئوية °C",F:"فهرنهايت °F",K:"كلفن K",
          B:"بايت",KB:"كيلوبايت",MB:"ميغابايت",GB:"غيغابايت",TB:"تيرابايت"},
      en:{m:"Metre (m)",km:"Kilometre (km)",cm:"Centimetre (cm)",mm:"Millimetre (mm)",
          mi:"Mile (mi)",yd:"Yard (yd)",ft:"Foot (ft)",in:"Inch (in)",
          kg:"Kilogram (kg)",g:"Gram (g)",t:"Tonne (t)",lb:"Pound (lb)",oz:"Ounce (oz)",
          C:"Celsius °C",F:"Fahrenheit °F",K:"Kelvin K",
          B:"Bytes",KB:"Kilobytes",MB:"Megabytes",GB:"Gigabytes",TB:"Terabytes"}
    };
    var type=F(ws,"type"),from=F(ws,"from"),to=F(ws,"to"),val=F(ws,"val");
    function fillUnits(){
      var keys=Object.keys(UNITS[type.value]);
      var opts=keys.map(function(k){
        return '<option value="'+k+'">'+LABELS[state.lang][k]+'</option>';
      }).join("");
      from.innerHTML=opts;to.innerHTML=opts;
      from.value=s.from&&keys.indexOf(s.from)>-1?s.from:keys[0];
      to.value=s.to&&keys.indexOf(s.to)>-1&&s.to!==from.value?s.to:(keys[1]||keys[0]);
    }
    function convert(){
      s.type=type.value;s.from=from.value;s.to=to.value;s.val=val.value;
      var v=parseFloat(val.value);
      if(isNaN(v)){$("#unit-out",ws).textContent="—";return;}
      var res;
      if(type.value==="temp"){
        var c=from.value==="C"?v:from.value==="F"?(v-32)*5/9:v-273.15;
        res=to.value==="C"?c:to.value==="F"?c*9/5+32:c+273.15;
      }else{
        res=v*UNITS[type.value][from.value]/UNITS[type.value][to.value];
      }
      var pretty=Math.abs(res)>=0.0001||res===0?fmtNum(res,4):res.toExponential(3);
      $("#unit-out",ws).textContent=pretty+" "+to.value;
    }
    type.addEventListener("change",function(){s.from=null;s.to=null;fillUnits();convert();});
    [from,to,val].forEach(function(el){el.addEventListener("input",convert);});
    onAct(ws,"swap",function(){
      var tmp=from.value;from.value=to.value;to.value=tmp;convert();
    });
    fillUnits();convert();
  }
};
IMPL["qr"]={
  html:function(s){
    return taHTML(s,"text",B("النص أو الرابط","Text or link"),false,"https://example.com")
      +'<div class="btn-row"><button class="btn primary" data-tact="gen">'+B("ولّد الرمز","Generate QR")+'</button>'
      +'<button class="btn" data-tact="dl" disabled id="qr-dl">'+ICONS.download+B("تنزيل PNG","Download PNG")+'</button></div>'
      +'<div id="qr-area"></div>'+msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function gen(){
      if(!window.QRCode){showMsg(ws,t("libMissing"),"err");return;}
      var v=F(ws,"text").value.trim();
      if(!v){showMsg(ws,B("اكتب نصاً أو رابطاً أولاً","Enter text or a link first"),"err");return;}
      showMsg(ws,"","");
      var area=$("#qr-area",ws);
      area.innerHTML='<div class="qr-box" id="qr-box"></div>';
      try{
        new QRCode($("#qr-box",ws),{text:v,width:264,height:264,
          correctLevel:QRCode.CorrectLevel.M});
      }catch(e){
        showMsg(ws,B("النص طويل جداً لرمز QR واحد","Text too long for one QR code"),"err");
        area.innerHTML="";return;
      }
      $("#qr-dl",ws).disabled=false;
    }
    onAct(ws,"gen",gen);
    onAct(ws,"dl",function(){
      var img=$("#qr-box img",ws),canvas=$("#qr-box canvas",ws);
      if(canvas){
        canvasBlob(canvas,"image/png",1,function(blob){
          if(blob)downloadBlob(blob,"utilix-qr.png");
        });
      }else if(img){
        var a=document.createElement("a");
        a.href=img.src;a.download="utilix-qr.png";a.click();
      }
    });
    if(F(ws,"text").value.trim())gen();
  }
};
IMPL["stopwatch"]={
  html:function(s){
    return '<div class="big-clock" id="sw-display">00:00.00</div>'
      +'<div class="btn-row" style="justify-content:center">'
      +'<button class="btn primary" data-tact="toggle" id="sw-toggle">'+ICONS.play+B("ابدأ","Start")+'</button>'
      +'<button class="btn" data-tact="lap">'+B("لفة","Lap")+'</button>'
      +'<button class="btn" data-tact="reset">'+ICONS.refresh+B("تصفير","Reset")+'</button></div>'
      +'<div class="file-list" id="sw-laps"></div>';
  },
  bind:function(s,ws){
    var startAt=0,elapsed=0,running=false,raf=null,laps=[];
    var display=$("#sw-display",ws),toggleBtn=$("#sw-toggle",ws);
    function fmt(ms){
      var cs=Math.floor(ms/10)%100,sec=Math.floor(ms/1000)%60,min=Math.floor(ms/60000);
      return String(min).padStart(2,"0")+":"+String(sec).padStart(2,"0")+"."+String(cs).padStart(2,"0");
    }
    function tick(){
      display.textContent=fmt(elapsed+(running?Date.now()-startAt:0));
      if(running)raf=requestAnimationFrame(tick);
    }
    onAct(ws,"toggle",function(){
      if(running){
        elapsed+=Date.now()-startAt;running=false;
        toggleBtn.innerHTML=ICONS.play+B("تابع","Resume");
      }else{
        startAt=Date.now();running=true;
        toggleBtn.innerHTML=ICONS.pause+B("إيقاف","Pause");
        tick();
      }
      display.textContent=fmt(elapsed);
    });
    onAct(ws,"lap",function(){
      var now=elapsed+(running?Date.now()-startAt:0);
      if(!now)return;
      laps.unshift(now);
      $("#sw-laps",ws).innerHTML=laps.map(function(l,i){
        return '<div class="file-item"><b>'+B("لفة","Lap")+" "+(laps.length-i)
          +'</b><span style="font-family:var(--mono)">'+fmt(l)+'</span></div>';
      }).join("");
    });
    onAct(ws,"reset",function(){
      running=false;elapsed=0;laps=[];
      if(raf)cancelAnimationFrame(raf);
      display.textContent="00:00.00";
      $("#sw-laps",ws).innerHTML="";
      toggleBtn.innerHTML=ICONS.play+B("ابدأ","Start");
    });
    cleanupFns.push(function(){running=false;if(raf)cancelAnimationFrame(raf);});
  }
};
IMPL["timer"]={
  html:function(s){
    return '<div class="field-2">'
      +numHTML(s,"min",B("الدقائق","Minutes"),5,1)
      +numHTML(s,"sec",B("الثواني","Seconds"),0,1)+'</div>'
      +'<div class="big-clock" id="tm-display">05:00</div>'
      +'<div class="btn-row" style="justify-content:center">'
      +'<button class="btn primary" data-tact="toggle" id="tm-toggle">'+ICONS.play+B("ابدأ","Start")+'</button>'
      +'<button class="btn" data-tact="reset">'+ICONS.refresh+B("تصفير","Reset")+'</button></div>'
      +msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    var remainMs=null,running=false,interval=null,endAt=0;
    var display=$("#tm-display",ws),toggleBtn=$("#tm-toggle",ws);
    function totalMs(){
      return ((parseInt(F(ws,"min").value,10)||0)*60+(parseInt(F(ws,"sec").value,10)||0))*1000;
    }
    function fmt(ms){
      ms=Math.max(0,ms);
      var sec=Math.ceil(ms/1000);
      return String(Math.floor(sec/60)).padStart(2,"0")+":"+String(sec%60).padStart(2,"0");
    }
    function beep(){
      try{
        var ctx=new (window.AudioContext||window.webkitAudioContext)();
        [0,0.35,0.7].forEach(function(delay){
          var osc=ctx.createOscillator(),gain=ctx.createGain();
          osc.frequency.value=880;osc.connect(gain);gain.connect(ctx.destination);
          gain.gain.setValueAtTime(0.25,ctx.currentTime+delay);
          gain.gain.exponentialRampToValueAtTime(0.001,ctx.currentTime+delay+0.3);
          osc.start(ctx.currentTime+delay);osc.stop(ctx.currentTime+delay+0.32);
        });
      }catch(e){}
    }
    function stop(){
      running=false;
      if(interval)clearInterval(interval);
      toggleBtn.innerHTML=ICONS.play+B("ابدأ","Start");
    }
    function tick(){
      remainMs=endAt-Date.now();
      display.textContent=fmt(remainMs);
      if(remainMs<=0){
        stop();remainMs=0;display.textContent="00:00";
        beep();
        showMsg(ws,B("انتهى الوقت!","Time is up!"),"ok");
      }
    }
    onAct(ws,"toggle",function(){
      if(running){
        remainMs=endAt-Date.now();stop();
        toggleBtn.innerHTML=ICONS.play+B("تابع","Resume");
        return;
      }
      if(remainMs==null||remainMs<=0)remainMs=totalMs();
      if(remainMs<=0){
        showMsg(ws,B("حدّد مدة أولاً","Set a duration first"),"err");return;
      }
      showMsg(ws,"","");
      endAt=Date.now()+remainMs;running=true;
      toggleBtn.innerHTML=ICONS.pause+B("إيقاف","Pause");
      interval=setInterval(tick,200);tick();
    });
    onAct(ws,"reset",function(){
      stop();remainMs=null;
      display.textContent=fmt(totalMs());
      showMsg(ws,"","");
    });
    ["min","sec"].forEach(function(k){
      F(ws,k).addEventListener("input",function(){
        s[k]=F(ws,k).value;
        if(!running){remainMs=null;display.textContent=fmt(totalMs());}
      });
    });
    display.textContent=fmt(totalMs());
    cleanupFns.push(stop);
  }
};
IMPL["age"]=calcTool(
  function(s){
    return '<div class="field-2"><div><label class="flabel" for="f-birth">'+B("تاريخ الميلاد","Date of birth")+'</label>'
      +'<input class="ti" type="date" id="f-birth" value="'+esc(s.birth||"")+'"></div>'
      +'<div><label class="flabel">'+B("عيد ميلادك القادم بعد","Next birthday in")+'</label>'
      +'<div class="big-result" id="age-next">—</div></div></div>';
  },
  [["age-y",B("سنة","years")],["age-m",B("شهر","months")],
   ["age-d",B("يوم","days")],["age-total",B("مجموع الأيام","total days")]],
  function(s,ws){
    var birth=F(ws,"birth");s.birth=birth.value;
    if(!birth.value)return;
    var b=new Date(birth.value+"T00:00:00"),now=new Date();
    if(isNaN(b)||b>now)return;
    var y=now.getFullYear()-b.getFullYear();
    var m=now.getMonth()-b.getMonth();
    var d=now.getDate()-b.getDate();
    if(d<0){m--;d+=new Date(now.getFullYear(),now.getMonth(),0).getDate();}
    if(m<0){y--;m+=12;}
    setTile(ws,"age-y",y.toLocaleString("en-US"));
    setTile(ws,"age-m",m.toLocaleString("en-US"));
    setTile(ws,"age-d",d.toLocaleString("en-US"));
    setTile(ws,"age-total",Math.floor((now-b)/86400000).toLocaleString("en-US"));
    var next=new Date(now.getFullYear(),b.getMonth(),b.getDate());
    if(next<=now)next=new Date(now.getFullYear()+1,b.getMonth(),b.getDate());
    $("#age-next",ws).textContent=Math.ceil((next-now)/86400000).toLocaleString("en-US")
      +" "+B("يوم","days");
  }
);
IMPL["bmi"]=calcTool(
  function(s){
    return '<div class="field-2">'
      +numHTML(s,"h",B("الطول (سم)","Height (cm)"),175)
      +numHTML(s,"w",B("الوزن (كغ)","Weight (kg)"),75)+'</div>';
  },
  [["bmi-val","BMI"],["bmi-cat",B("التصنيف","Category")],
   ["bmi-range",B("الوزن الصحي لطولك","Healthy range for you")]],
  function(s,ws){
    var h=numVal(ws,"h"),w=numVal(ws,"w");
    if(!h||!w||h<=0){setTile(ws,"bmi-val","—");return;}
    var m=h/100,bmi=w/(m*m);
    setTile(ws,"bmi-val",fmtNum(bmi,1));
    var cat=bmi<18.5?B("نحافة","Underweight")
      :bmi<25?B("وزن صحي","Healthy")
      :bmi<30?B("زيادة وزن","Overweight"):B("سمنة","Obese");
    setTile(ws,"bmi-cat",cat);
    setTile(ws,"bmi-range",fmtNum(18.5*m*m,0)+"–"+fmtNum(24.9*m*m,0)+" "+B("كغ","kg"));
  }
);
IMPL["random-picker"]={
  html:function(s){
    return taHTML(s,"text",B("الخيارات — واحد في كل سطر","Options — one per line"),false,
        B("أحمد\nسارة\nليلى\nعمر","Apple\nBanana\nCherry"))
      +'<div class="btn-row"><button class="btn primary" data-tact="pick">'+ICONS.dice
      +B("اختر عشوائياً","Pick randomly")+'</button></div>'
      +'<div class="big-result" id="pick-out" style="text-align:center;padding:16px 0"></div>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    onAct(ws,"pick",function(){
      var opts=F(ws,"text").value.split(/\r?\n/).map(function(l){return l.trim();}).filter(Boolean);
      var out=$("#pick-out",ws);
      if(!opts.length){out.textContent=B("أضف خيارات أولاً","Add some options first");return;}
      var spins=0;
      var iv=setInterval(function(){
        out.textContent=opts[Math.floor(Math.random()*opts.length)];
        if(++spins>14){
          clearInterval(iv);
          out.textContent="🎉 "+opts[Math.floor(Math.random()*opts.length)];
        }
      },70);
      cleanupFns.push(function(){clearInterval(iv);});
    });
  }
};
IMPL["dice-coin"]={
  html:function(s){
    return '<div class="field-2">'+rangeHTML(s,"dice",B("عدد أحجار النرد","Dice count"),1,6,2)
      +'<div class="btn-row" style="margin-top:26px">'
      +'<button class="btn primary" data-tact="roll">'+ICONS.dice+B("ارمِ النرد","Roll dice")+'</button>'
      +'<button class="btn" data-tact="flip">'+B("اقلب عملة","Flip a coin")+'</button></div></div>'
      +'<div class="big-result" id="dice-out" style="text-align:center;padding:18px 0"></div>'
      +'<div class="file-list" id="dice-log"></div>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    var log=[];
    var faces=["⚀","⚁","⚂","⚃","⚄","⚅"];
    function addLog(text){
      log.unshift(text);
      $("#dice-log",ws).innerHTML=log.slice(0,8).map(function(l){
        return '<div class="file-item"><b>'+esc(l)+'</b></div>';
      }).join("");
    }
    onAct(ws,"roll",function(){
      var n=s.dice||2,rolls=[];
      for(var i=0;i<n;i++)rolls.push(1+Math.floor(Math.random()*6));
      var sum=rolls.reduce(function(a,b){return a+b;},0);
      $("#dice-out",ws).textContent=rolls.map(function(r){return faces[r-1];}).join(" ")
        +"  =  "+sum;
      addLog(B("نرد: ","Dice: ")+rolls.join(" + ")+" = "+sum);
    });
    onAct(ws,"flip",function(){
      var heads=Math.random()<0.5;
      $("#dice-out",ws).textContent=heads?"🪙 "+B("صورة","Heads"):"🪙 "+B("كتابة","Tails");
      addLog(B("عملة: ","Coin: ")+(heads?B("صورة","Heads"):B("كتابة","Tails")));
    });
  }
};
IMPL["world-clock"]={
  html:function(s){
    return '<div class="kv" id="clock-kv"></div>';
  },
  bind:function(s,ws){
    var cities=[
      [B("دمشق","Damascus"),"Asia/Damascus"],[B("الرياض","Riyadh"),"Asia/Riyadh"],
      [B("دبي","Dubai"),"Asia/Dubai"],[B("القاهرة","Cairo"),"Africa/Cairo"],
      [B("إسطنبول","Istanbul"),"Europe/Istanbul"],[B("برلين","Berlin"),"Europe/Berlin"],
      [B("لندن","London"),"Europe/London"],[B("نيويورك","New York"),"America/New_York"],
      [B("طوكيو","Tokyo"),"Asia/Tokyo"],[B("سيدني","Sydney"),"Australia/Sydney"]
    ];
    function update(){
      var now=new Date();
      $("#clock-kv",ws).innerHTML=cities.map(function(c){
        var time;
        try{
          time=new Intl.DateTimeFormat(state.lang==="ar"?"ar":"en",
            {hour:"2-digit",minute:"2-digit",second:"2-digit",timeZone:c[1]}).format(now);
        }catch(e){time="—";}
        return '<button type="button"><span class="k">'+c[0]+'</span><span class="v">'+time+'</span></button>';
      }).join("");
    }
    update();
    var iv=setInterval(update,1000);
    cleanupFns.push(function(){clearInterval(iv);});
  }
};
IMPL["date-diff"]=calcTool(
  function(s){
    return '<div class="field-2">'
      +'<div><label class="flabel" for="f-d1">'+B("من تاريخ","From")+'</label>'
      +'<input class="ti" type="date" id="f-d1" value="'+esc(s.d1||"")+'"></div>'
      +'<div><label class="flabel" for="f-d2">'+B("إلى تاريخ","To")+'</label>'
      +'<input class="ti" type="date" id="f-d2" value="'+esc(s.d2||"")+'"></div></div>';
  },
  [["dd-days",B("يوم","days")],["dd-weeks",B("أسبوع","weeks")],
   ["dd-months",B("شهر تقريباً","months approx")],["dd-years",B("سنة تقريباً","years approx")]],
  function(s,ws){
    s.d1=F(ws,"d1").value;s.d2=F(ws,"d2").value;
    if(!s.d1||!s.d2)return;
    var a=new Date(s.d1+"T00:00:00"),b=new Date(s.d2+"T00:00:00");
    if(isNaN(a)||isNaN(b))return;
    var days=Math.abs(Math.round((b-a)/86400000));
    setTile(ws,"dd-days",days.toLocaleString("en-US"));
    setTile(ws,"dd-weeks",fmtNum(days/7,1));
    setTile(ws,"dd-months",fmtNum(days/30.44,1));
    setTile(ws,"dd-years",fmtNum(days/365.25,2));
  }
);

/* ================= Business calculators ================= */
IMPL["percentage"]={
  html:function(s){
    return '<div class="field-3">'
      +numHTML(s,"p1",B("كم يساوي","What is"),15)
      +numHTML(s,"p2",B("٪ من","% of"),200)
      +'<div><label class="flabel">'+B("النتيجة","Result")+'</label><div class="big-result" id="r1">—</div></div></div>'
      +'<hr style="border:0;border-top:1px solid var(--line);margin:24px 0">'
      +'<div class="field-3">'
      +numHTML(s,"p3",B("قيمة","Value"),50)
      +numHTML(s,"p4",B("هي كم ٪ من","is what % of"),200)
      +'<div><label class="flabel">'+B("النتيجة","Result")+'</label><div class="big-result" id="r2">—</div></div></div>'
      +'<hr style="border:0;border-top:1px solid var(--line);margin:24px 0">'
      +'<div class="field-3">'
      +numHTML(s,"p5",B("من","From"),100)
      +numHTML(s,"p6",B("إلى","To"),125)
      +'<div><label class="flabel">'+B("النتيجة","Result")+'</label><div class="big-result" id="r3">—</div></div></div>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function update(){
      ["p1","p2","p3","p4","p5","p6"].forEach(function(k){s[k]=F(ws,k).value;});
      var a=numVal(ws,"p1"),b=numVal(ws,"p2"),c=numVal(ws,"p3"),
          d=numVal(ws,"p4"),e=numVal(ws,"p5"),f=numVal(ws,"p6");
      $("#r1",ws).textContent=(a!=null&&b!=null)?fmtNum(a/100*b):"—";
      $("#r2",ws).textContent=(c!=null&&d)?fmtNum(c/d*100)+"%":"—";
      if(e&&f!=null){
        var ch=(f-e)/Math.abs(e)*100;
        $("#r3",ws).textContent=fmtNum(Math.abs(ch))+"% "
          +(ch>=0?B("زيادة","increase"):B("نقصان","decrease"));
      }else $("#r3",ws).textContent="—";
    }
    $all("input",ws).forEach(function(el){el.addEventListener("input",update);});
    update();
  }
};
IMPL["discount"]=calcTool(
  function(s){
    return '<div class="field-2">'
      +numHTML(s,"price",B("السعر الأصلي","Original price"),100)
      +numHTML(s,"pct",B("نسبة الخصم ٪","Discount %"),25)+'</div>';
  },
  [["dc-final",B("السعر بعد الخصم","Final price")],
   ["dc-saved",B("وفّرت","You save")],
   ["dc-pay",B("تدفع من السعر","You pay")]],
  function(s,ws){
    var price=numVal(ws,"price"),pct=numVal(ws,"pct");
    if(price==null||pct==null)return;
    var saved=price*pct/100;
    setTile(ws,"dc-final",fmtNum(price-saved));
    setTile(ws,"dc-saved",fmtNum(saved));
    setTile(ws,"dc-pay",fmtNum(100-pct,1)+"%");
  }
);
IMPL["vat"]=calcTool(
  function(s){
    return '<div class="field-2">'
      +numHTML(s,"amount",B("المبلغ","Amount"),100)
      +numHTML(s,"rate",B("نسبة الضريبة ٪","VAT rate %"),15)+'</div>';
  },
  [["vat-add",B("مع الضريبة","With VAT added")],
   ["vat-tax",B("قيمة الضريبة","VAT amount")],
   ["vat-net",B("بدون ضريبة (إذا كان شاملاً)","Net (if amount includes VAT)")]],
  function(s,ws){
    var a=numVal(ws,"amount"),r=numVal(ws,"rate");
    if(a==null||r==null)return;
    setTile(ws,"vat-add",fmtNum(a*(1+r/100)));
    setTile(ws,"vat-tax",fmtNum(a*r/100));
    setTile(ws,"vat-net",fmtNum(a/(1+r/100)));
  }
);
IMPL["loan"]=calcTool(
  function(s){
    return '<div class="field-3">'
      +numHTML(s,"amount",B("مبلغ القرض","Loan amount"),10000)
      +numHTML(s,"rate",B("الفائدة السنوية ٪","Annual interest %"),8,"0.1")
      +numHTML(s,"years",B("المدة (سنوات)","Term (years)"),3)+'</div>';
  },
  [["ln-monthly",B("القسط الشهري","Monthly payment")],
   ["ln-total",B("إجمالي المدفوع","Total paid")],
   ["ln-interest",B("إجمالي الفائدة","Total interest")]],
  function(s,ws){
    var p=numVal(ws,"amount"),rate=numVal(ws,"rate"),years=numVal(ws,"years");
    if(p==null||rate==null||!years)return;
    var n=Math.round(years*12),r=rate/100/12;
    var monthly=r===0?p/n:p*r/(1-Math.pow(1+r,-n));
    setTile(ws,"ln-monthly",fmtNum(monthly));
    setTile(ws,"ln-total",fmtNum(monthly*n));
    setTile(ws,"ln-interest",fmtNum(monthly*n-p));
  }
);
IMPL["tip"]=calcTool(
  function(s){
    return '<div class="field-3">'
      +numHTML(s,"bill",B("قيمة الفاتورة","Bill amount"),80)
      +numHTML(s,"pct",B("البقشيش ٪","Tip %"),10)
      +numHTML(s,"people",B("عدد الأشخاص","People"),4,1)+'</div>';
  },
  [["tip-amt",B("البقشيش","Tip")],
   ["tip-total",B("الإجمالي","Total")],
   ["tip-each",B("على كل شخص","Per person")]],
  function(s,ws){
    var bill=numVal(ws,"bill"),pct=numVal(ws,"pct"),people=numVal(ws,"people")||1;
    if(bill==null||pct==null)return;
    var tip=bill*pct/100;
    setTile(ws,"tip-amt",fmtNum(tip));
    setTile(ws,"tip-total",fmtNum(bill+tip));
    setTile(ws,"tip-each",fmtNum((bill+tip)/Math.max(1,people)));
  }
);
IMPL["profit"]=calcTool(
  function(s){
    return '<div class="field-2">'
      +numHTML(s,"cost",B("التكلفة","Cost"),60)
      +numHTML(s,"price",B("سعر البيع","Selling price"),100)+'</div>';
  },
  [["pf-profit",B("الربح","Profit")],
   ["pf-margin",B("هامش الربح","Margin")],
   ["pf-markup",B("الزيادة على التكلفة","Markup")]],
  function(s,ws){
    var cost=numVal(ws,"cost"),price=numVal(ws,"price");
    if(cost==null||price==null)return;
    var profit=price-cost;
    setTile(ws,"pf-profit",fmtNum(profit));
    setTile(ws,"pf-margin",price?fmtNum(profit/price*100,1)+"%":"—");
    setTile(ws,"pf-markup",cost?fmtNum(profit/cost*100,1)+"%":"—");
  }
);
IMPL["salary"]=calcTool(
  function(s){
    return '<div class="field-3">'
      +numHTML(s,"monthly",B("الراتب الشهري","Monthly salary"),1200)
      +numHTML(s,"hours",B("ساعات العمل أسبوعياً","Hours per week"),40)
      +numHTML(s,"days",B("أيام العمل أسبوعياً","Days per week"),5)+'</div>';
  },
  [["sal-year",B("سنوياً","Yearly")],
   ["sal-day",B("يومياً","Daily")],
   ["sal-hour",B("بالساعة","Hourly")]],
  function(s,ws){
    var m=numVal(ws,"monthly"),hours=numVal(ws,"hours")||40,days=numVal(ws,"days")||5;
    if(m==null)return;
    setTile(ws,"sal-year",fmtNum(m*12));
    setTile(ws,"sal-day",fmtNum(m*12/(52*days)));
    setTile(ws,"sal-hour",fmtNum(m*12/(52*hours)));
  }
);

/* ================= Social tools ================= */
IMPL["hashtags"]=ioTool({
  ph:B("اكتب كلمات مفصولة بمسافات أو فواصل…","Type words separated by spaces or commas…"),
  buttons:[["go",B("ولّد الهاشتاغات","Generate hashtags"),true,function(v){
    var words=v.split(/[\s,،]+/).map(function(w){
      return w.replace(/^#+/,"").replace(/[^\p{L}\p{N}_]/gu,"");
    }).filter(Boolean);
    var uniq=Array.from(new Set(words));
    return {out:uniq.map(function(w){return "#"+w;}).join(" "),
      msg:uniq.length+" "+B("هاشتاغ","hashtags")};
  }]]
});
IMPL["post-counter"]={
  html:function(s){
    return taHTML(s,"text",B("منشورك","Your post"))
      +tilesHTML([["pc-chars",B("حرف","characters")],
        ["pc-x","X / Twitter (280)"],
        ["pc-ig","Instagram (2,200)"],
        ["pc-fb","Facebook (63,206)"]]);
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    var ta=F(ws,"text");
    function update(){
      var n=Array.from(ta.value).length;
      setTile(ws,"pc-chars",n.toLocaleString("en-US"));
      [["pc-x",280],["pc-ig",2200],["pc-fb",63206]].forEach(function(pair){
        var left=pair[1]-n;
        setTile(ws,pair[0],left>=0
          ?left.toLocaleString("en-US")+" "+B("متبقٍ","left")
          :Math.abs(left).toLocaleString("en-US")+" "+B("زائد!","over!"));
      });
    }
    ta.addEventListener("input",update);update();
  }
};
IMPL["fancy-text"]={
  html:function(s){
    return textHTML(s,"text",B("نصك الإنجليزي","Your English text"),"Utilix")
      +'<div class="kv" id="fancy-out"></div>'
      +'<p class="note" style="margin-top:12px">'
      +B("اضغط أي سطر لنسخه. تعمل الزخرفة على الأحرف الإنجليزية والأرقام.",
         "Tap any line to copy it. Styling applies to English letters and digits.")+'</p>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    var STYLES=[
      [B("عريض","Bold"),0x1D400,0x1D41A,0x1D7CE],
      [B("مائل","Italic"),0x1D434,0x1D44E,null],
      [B("عريض مائل","Bold italic"),0x1D468,0x1D482,null],
      [B("مخطوط","Script"),0x1D49C,0x1D4B6,null],
      [B("مزدوج","Double-struck"),0x1D538,0x1D552,0x1D7D8],
      [B("أحادي","Monospace"),0x1D670,0x1D68A,0x1D7F6],
      [B("فقاعات","Circled"),0x24B6,0x24D0,null]
    ];
    var EXCEPTIONS={0x1D455:"ℎ",0x1D49D:"ℬ",0x1D4A0:"ℰ",0x1D4A1:"ℱ",
      0x1D4A3:"ℋ",0x1D4A4:"ℐ",0x1D4A7:"ℒ",0x1D4A8:"ℳ",0x1D4AD:"ℛ",
      0x1D53A:"ℂ",0x1D53F:"ℍ",0x1D545:"ℕ",0x1D547:"ℙ",0x1D548:"ℚ",
      0x1D549:"ℝ",0x1D551:"ℤ"};
    function convert(text,style){
      return Array.from(text).map(function(ch){
        var code=ch.charCodeAt(0),cp=null;
        if(code>=65&&code<=90)cp=style[1]+(code-65);
        else if(code>=97&&code<=122)cp=style[2]+(code-97);
        else if(code>=48&&code<=57&&style[3]!=null)cp=style[3]+(code-48);
        if(cp==null)return ch;
        return EXCEPTIONS[cp]||String.fromCodePoint(cp);
      }).join("");
    }
    function update(){
      var v=F(ws,"text").value||"Utilix";
      $("#fancy-out",ws).innerHTML=STYLES.map(function(style){
        var out=convert(v,style);
        return '<button type="button" data-copy="'+esc(out)+'"><span class="k">'+style[0]
          +'</span><span class="v" style="font-family:var(--font)">'+esc(out)+'</span></button>';
      }).join("");
      kvCopyBind(ws);
    }
    F(ws,"text").addEventListener("input",update);update();
  }
};
IMPL["emoji"]={
  html:function(s){
    return '<div id="emoji-area"></div>'
      +'<p class="note" style="margin-top:14px">'+B("اضغط أي إيموجي لنسخه فوراً.","Tap any emoji to copy it.")+'</p>';
  },
  bind:function(s,ws){
    var GROUPS=[
      [B("وجوه","Faces"),"😀 😁 😂 🤣 😊 😍 😘 😎 🤔 😴 😭 😡 🥳 🤯 😇 🙃 😉 😋 🤗 🤫"],
      [B("قلوب ورموز","Hearts & symbols"),"❤️ 🧡 💛 💚 💙 💜 🖤 🤍 💯 ✨ ⭐ 🔥 💥 ✅ ❌ ⚠️ ♻️ 🔔 📌"],
      [B("أيدٍ","Hands"),"👍 👎 👏 🙏 💪 🤝 ✌️ 🤞 👌 🖐️ 👆 👇 👈 👉 ✍️ 🫶"],
      [B("طبيعة","Nature"),"🌸 🌹 🌻 🌲 🍀 🌙 ☀️ ⛅ 🌧️ ❄️ 🌊 🐱 🐶 🦁 🐦 🦋"],
      [B("طعام","Food"),"🍎 🍌 🍇 🍓 🍕 🍔 🍟 🌮 🍰 ☕ 🍵 🧃 🍫 🍩"],
      [B("أشياء","Objects"),"📱 💻 ⌚ 📷 🎧 🚗 ✈️ 🏠 💡 📚 ✏️ 🎁 💰 🔑 ⚽ 🎸"]
    ];
    $("#emoji-area",ws).innerHTML=GROUPS.map(function(g){
      return '<label class="flabel" style="margin-top:16px">'+g[0]+'</label>'
        +'<div class="emoji-grid">'
        +g[1].split(" ").map(function(e){
            return '<button type="button" data-emoji="'+e+'" aria-label="'+e+'">'+e+'</button>';
          }).join("")
        +'</div>';
    }).join("");
    $all("[data-emoji]",ws).forEach(function(b){
      b.addEventListener("click",function(){copyText(b.getAttribute("data-emoji"));});
    });
  }
};

/* ================= Security tools ================= */
function randInt(max){
  if(window.crypto&&crypto.getRandomValues){
    var buf=new Uint32Array(1);
    crypto.getRandomValues(buf);
    return buf[0]%max;
  }
  return Math.floor(Math.random()*max);
}
IMPL["password"]={
  html:function(s){
    return '<label class="flabel">'+t("outputText")+'</label>'
      +'<div class="out-box" id="pass-out" style="margin-top:0"></div>'
      +'<div class="meter" aria-hidden="true"><i id="pass-meter" style="width:0%"></i></div>'
      +'<p style="margin:8px 0 0;color:var(--muted);font-weight:700" id="pass-strength"></p>'
      +'<div style="margin-top:18px">'+rangeHTML(s,"len",B("طول كلمة المرور","Password length"),6,64,16)+'</div>'
      +'<div class="opt-row">'
      +optHTML(s,"upper",B("أحرف كبيرة A-Z","Uppercase A-Z"),true)
      +optHTML(s,"lower",B("أحرف صغيرة a-z","Lowercase a-z"),true)
      +optHTML(s,"nums",B("أرقام 0-9","Numbers 0-9"),true)
      +optHTML(s,"syms",B("رموز !@#$","Symbols !@#$"),false)
      +'</div><div class="btn-row"><button class="btn primary" data-tact="gen">'+ICONS.refresh+t("generate")+'</button>'
      +'<button class="btn" data-tact="copy-pass">'+ICONS.copy+t("copy")+'</button></div>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function gen(){
      var sets="";
      if(s.upper!==false)sets+="ABCDEFGHJKLMNPQRSTUVWXYZ";
      if(s.lower!==false)sets+="abcdefghijkmnpqrstuvwxyz";
      if(s.nums!==false)sets+="23456789";
      if(s.syms)sets+="!@#$%^&*()-_=+";
      if(!sets){
        sets="abcdefghijkmnpqrstuvwxyz";s.lower=true;
        var cb=ws.querySelector('[data-opt="lower"]');if(cb)cb.checked=true;
      }
      var n=s.len||16,out="";
      for(var i=0;i<n;i++)out+=sets[randInt(sets.length)];
      s.pass=out;
      $("#pass-out",ws).textContent=out;
      var entropy=n*Math.log2(sets.length);
      var meter=$("#pass-meter",ws);
      meter.style.width=Math.min(100,Math.round(entropy/1.1))+"%";
      var label,color;
      if(entropy<45){label=B("ضعيفة","Weak");color="#dc2626";}
      else if(entropy<70){label=B("مقبولة","Fair");color="#d97706";}
      else if(entropy<100){label=B("قوية","Strong");color="var(--teal)";}
      else{label=B("ممتازة","Excellent");color="var(--teal)";}
      meter.style.background=color;
      $("#pass-strength",ws).textContent=label+" · ~"+Math.round(entropy)+" bits";
    }
    F(ws,"len").addEventListener("input",gen);
    $all("[data-opt]",ws).forEach(function(cb){cb.addEventListener("change",gen);});
    onAct(ws,"gen",gen);
    onAct(ws,"copy-pass",function(){if(s.pass)copyText(s.pass);});
    gen();
  }
};
IMPL["pass-strength"]={
  html:function(s){
    return '<div><label class="flabel" for="f-pass">'+B("كلمة المرور (لا تغادر جهازك)","Password (never leaves your device)")+'</label>'
      +'<input class="ti mono" type="password" id="f-pass" autocomplete="off" placeholder="••••••••"></div>'
      +'<div class="meter" aria-hidden="true"><i id="ps-meter" style="width:0%"></i></div>'
      +tilesHTML([["ps-label",B("القوة","Strength")],
        ["ps-entropy","Entropy (bits)"],
        ["ps-crack",B("وقت الكسر التقديري","Estimated crack time")]],"c3");
  },
  bind:function(s,ws){
    var input=F(ws,"pass");
    function crackTime(entropy){
      var seconds=Math.pow(2,entropy)/1e10/2;
      if(seconds<60)return B("أقل من دقيقة","under a minute");
      if(seconds<3600)return fmtNum(seconds/60,0)+" "+B("دقيقة","minutes");
      if(seconds<86400)return fmtNum(seconds/3600,0)+" "+B("ساعة","hours");
      if(seconds<31557600)return fmtNum(seconds/86400,0)+" "+B("يوم","days");
      var years=seconds/31557600;
      if(years<1000)return fmtNum(years,0)+" "+B("سنة","years");
      if(years<1e6)return fmtNum(years/1000,0)+" "+B("ألف سنة","thousand years");
      if(years<1e9)return fmtNum(years/1e6,0)+" "+B("مليون سنة","million years");
      return B("مليارات السنين","billions of years");
    }
    function update(){
      var v=input.value;
      var pool=0;
      if(/[a-z]/.test(v))pool+=26;
      if(/[A-Z]/.test(v))pool+=26;
      if(/\d/.test(v))pool+=10;
      if(/[^A-Za-z0-9]/.test(v))pool+=33;
      var entropy=v.length&&pool?v.length*Math.log2(pool):0;
      var meter=$("#ps-meter",ws);
      meter.style.width=Math.min(100,Math.round(entropy/1.1))+"%";
      var label,color;
      if(!v){label="—";color="var(--teal)";}
      else if(entropy<40){label=B("ضعيفة","Weak");color="#dc2626";}
      else if(entropy<65){label=B("مقبولة","Fair");color="#d97706";}
      else if(entropy<95){label=B("قوية","Strong");color="var(--teal)";}
      else{label=B("ممتازة","Excellent");color="var(--teal)";}
      meter.style.background=color;
      setTile(ws,"ps-label",label);
      setTile(ws,"ps-entropy",v?String(Math.round(entropy)):"—");
      setTile(ws,"ps-crack",v?crackTime(entropy):"—");
    }
    input.addEventListener("input",update);update();
  }
};
IMPL["passphrase"]={
  html:function(s){
    return '<div class="field-2">'+rangeHTML(s,"words",B("عدد الكلمات","Word count"),3,8,4)
      +'<div class="btn-row" style="margin-top:26px"><button class="btn primary" data-tact="gen">'
      +ICONS.refresh+t("generate")+'</button>'
      +'<button class="btn" data-tact="copy-out">'+ICONS.copy+t("copy")+'</button></div></div>'
      +'<div class="out-box" id="phrase-out" style="font-size:1.25rem;font-weight:700"></div>'
      +'<div class="opt-row">'+optHTML(s,"addNum",B("إضافة رقم في النهاية","Add a number at the end"),true)+'</div>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    var WORDS=("apple river stone cloud tiger lemon ocean forest silver golden happy "
      +"brave quiet rapid solar lunar amber coral ivory jade marble velvet copper "
      +"harbor meadow summit valley breeze ember frost glacier lagoon oasis pearl "
      +"quartz ridge saddle timber urban violet walnut yellow zephyr anchor beacon "
      +"cinder delta echo falcon garden hammer island jungle kettle ladder magnet").split(" ");
    function gen(){
      var n=s.words||4,parts=[];
      for(var i=0;i<n;i++)parts.push(WORDS[randInt(WORDS.length)]);
      var phrase=parts.join("-");
      if(s.addNum!==false)phrase+="-"+(10+randInt(90));
      s.phrase=phrase;
      $("#phrase-out",ws).textContent=phrase;
    }
    F(ws,"words").addEventListener("input",gen);
    $all("[data-opt]",ws).forEach(function(cb){cb.addEventListener("change",gen);});
    onAct(ws,"gen",gen);
    onAct(ws,"copy-out",function(){if(s.phrase)copyText(s.phrase);});
    gen();
  }
};
IMPL["pin"]={
  html:function(s){
    return '<div class="field-2">'+rangeHTML(s,"len",B("طول الرمز","PIN length"),4,10,6)
      +'<div class="btn-row" style="margin-top:26px"><button class="btn primary" data-tact="gen">'
      +ICONS.refresh+t("generate")+'</button>'
      +'<button class="btn" data-tact="copy-out">'+ICONS.copy+t("copy")+'</button></div></div>'
      +'<div class="big-result" id="pin-out" style="text-align:center;padding:18px 0;letter-spacing:.35em"></div>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function gen(){
      var n=s.len||6,out="";
      for(var i=0;i<n;i++)out+=randInt(10);
      s.pin=out;
      $("#pin-out",ws).textContent=out;
    }
    F(ws,"len").addEventListener("input",gen);
    onAct(ws,"gen",gen);
    onAct(ws,"copy-out",function(){if(s.pin)copyText(s.pin);});
    gen();
  }
};

/* ================= Media tools ================= */
var audioCtx=null;
function getAudio(){
  if(!audioCtx){
    var AC=window.AudioContext||window.webkitAudioContext;
    if(!AC)return null;
    audioCtx=new AC();
  }
  if(audioCtx.state==="suspended")audioCtx.resume();
  return audioCtx;
}
IMPL["metronome"]={
  html:function(s){
    return rangeHTML(s,"bpm","BPM — "+B("نبضة في الدقيقة","beats per minute"),40,220,90)
      +'<div class="big-clock" id="metro-beat" aria-hidden="true">●</div>'
      +'<div class="btn-row" style="justify-content:center">'
      +'<button class="btn primary" data-tact="toggle" id="metro-toggle">'+ICONS.play+B("ابدأ","Start")+'</button></div>'
      +msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    var running=false,interval=null,beatEl=$("#metro-beat",ws),btn=$("#metro-toggle",ws);
    function click(){
      var ctx=getAudio();
      if(!ctx)return;
      var osc=ctx.createOscillator(),gain=ctx.createGain();
      osc.frequency.value=1000;osc.connect(gain);gain.connect(ctx.destination);
      gain.gain.setValueAtTime(0.3,ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001,ctx.currentTime+0.07);
      osc.start();osc.stop(ctx.currentTime+0.08);
      beatEl.style.color="var(--accent)";
      setTimeout(function(){beatEl.style.color="var(--line)";},110);
    }
    function start(){
      if(!getAudio()){
        showMsg(ws,B("المتصفح لا يدعم الصوت هنا","Audio is not supported here"),"err");
        return;
      }
      running=true;
      btn.innerHTML=ICONS.pause+B("إيقاف","Stop");
      click();
      interval=setInterval(click,60000/(s.bpm||90));
    }
    function stop(){
      running=false;
      if(interval)clearInterval(interval);
      btn.innerHTML=ICONS.play+B("ابدأ","Start");
      beatEl.style.color="var(--line)";
    }
    onAct(ws,"toggle",function(){running?stop():start();});
    F(ws,"bpm").addEventListener("input",function(){
      if(running){clearInterval(interval);interval=setInterval(click,60000/(s.bpm||90));}
    });
    beatEl.style.color="var(--line)";
    cleanupFns.push(stop);
  }
};
IMPL["tone"]={
  html:function(s){
    return '<div class="field-2">'
      +numHTML(s,"freq",B("التردد (هرتز)","Frequency (Hz)"),440,1)
      +rangeHTML(s,"vol",B("مستوى الصوت","Volume"),1,100,30,"%")+'</div>'
      +'<div class="btn-row" style="justify-content:center">'
      +'<button class="btn primary" data-tact="toggle" id="tone-toggle">'+ICONS.play+B("شغّل النغمة","Play tone")+'</button></div>'
      +'<div class="btn-row" style="justify-content:center">'
      +[261.63,329.63,392,440,523.25,880].map(function(f){
          return '<button class="chip" data-freq="'+f+'">'+f+" Hz</button>";
        }).join("")
      +'</div>'+msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    var osc=null,gain=null,btn=$("#tone-toggle",ws);
    function stop(){
      if(osc){try{osc.stop();}catch(e){}osc.disconnect();osc=null;}
      btn.innerHTML=ICONS.play+B("شغّل النغمة","Play tone");
    }
    function start(){
      var ctx=getAudio();
      if(!ctx){
        showMsg(ws,B("المتصفح لا يدعم الصوت هنا","Audio is not supported here"),"err");
        return;
      }
      var freq=Math.max(20,Math.min(20000,parseFloat(F(ws,"freq").value)||440));
      F(ws,"freq").value=freq;s.freq=freq;
      osc=ctx.createOscillator();gain=ctx.createGain();
      osc.type="sine";osc.frequency.value=freq;
      gain.gain.value=(s.vol||30)/100*0.4;
      osc.connect(gain);gain.connect(ctx.destination);
      osc.start();
      btn.innerHTML=ICONS.pause+B("أوقف النغمة","Stop tone");
    }
    onAct(ws,"toggle",function(){osc?stop():start();});
    F(ws,"freq").addEventListener("input",function(){
      s.freq=F(ws,"freq").value;
      if(osc)osc.frequency.value=Math.max(20,Math.min(20000,parseFloat(F(ws,"freq").value)||440));
    });
    F(ws,"vol").addEventListener("input",function(){
      if(gain)gain.gain.value=(s.vol||30)/100*0.4;
    });
    $all("[data-freq]",ws).forEach(function(b){
      b.addEventListener("click",function(){
        F(ws,"freq").value=b.getAttribute("data-freq");
        s.freq=b.getAttribute("data-freq");
        if(osc)osc.frequency.value=parseFloat(b.getAttribute("data-freq"));
      });
    });
    cleanupFns.push(stop);
  }
};
IMPL["video-frame"]={
  html:function(s){
    return dropHTML("file","video/*")
      +'<div id="video-area"></div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="grab" disabled id="grab-btn">'
      +ICONS.image+B("التقط اللقطة الحالية","Grab current frame")+'</button>'
      +'<span class="note">'+B("شغّل الفيديو أو حرّك شريط الوقت ثم التقط","Play or scrub the video, then grab")+'</span></div>'
      +'<div id="frame-out"></div>'+msgHTML();
  },
  bind:function(s,ws){
    var video=null;
    bindDrop(ws,function(files){
      var f=files[0];
      if(!/^video\//.test(f.type)){
        showMsg(ws,B("هذا الملف ليس فيديو","That file is not a video"),"err");return;
      }
      showMsg(ws,"","");
      var url=URL.createObjectURL(f);
      $("#video-area",ws).innerHTML='<video id="vf-video" controls playsinline '
        +'style="width:100%;border-radius:14px;margin-top:14px;background:#000" src="'+url+'"></video>';
      video=$("#vf-video",ws);
      video.addEventListener("loadedmetadata",function(){
        $("#grab-btn",ws).disabled=false;
      });
    });
    onAct(ws,"grab",function(){
      if(!video||!video.videoWidth)return;
      var canvas=document.createElement("canvas");
      canvas.width=video.videoWidth;canvas.height=video.videoHeight;
      canvas.getContext("2d").drawImage(video,0,0);
      canvasBlob(canvas,"image/png",1,function(blob){
        if(!blob)return;
        var url=URL.createObjectURL(blob);
        $("#frame-out",ws).innerHTML=
          '<div class="btn-row"><a class="btn primary" href="'+url+'" download="utilix-frame.png">'
          +ICONS.download+t("download")+" · "+canvas.width+"×"+canvas.height+'</a></div>'
          +'<img class="preview-img" src="'+url+'" alt="">';
      });
    });
  }
};


