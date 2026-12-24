/* Utilix — tool implementations (batch 3). Every IMPL entry is a real, working tool. */
"use strict";
/* ================= Batch 3 ================= */
/* ---- Images ---- */
IMPL["image-blur"]=imageTool({
  goLabel:B("موّه ونزّل","Blur & download"),
  controls:function(s){return '<div style="margin-top:18px">'
    +rangeHTML(s,"amt",B("درجة التمويه","Blur amount"),1,60,12,"px")+'</div>';},
  run:function(s,ws,img){
    var c=document.createElement("canvas");c.width=img.naturalWidth;c.height=img.naturalHeight;
    var ctx=c.getContext("2d");ctx.filter="blur("+(s.amt||12)+"px)";
    var pad=(s.amt||12)*2;ctx.drawImage(img,-pad,-pad,c.width+pad*2,c.height+pad*2);
    canvasBlob(c,"image/png",1,function(b){if(b)showImageResult(ws,b,"utilix-blurred.png");});
  }
});
IMPL["image-border"]=imageTool({
  goLabel:B("أضف الإطار ونزّل","Add border & download"),
  controls:function(s){return '<div class="field-2" style="margin-top:18px">'
    +rangeHTML(s,"bw",B("سماكة الإطار","Border thickness"),2,200,24,"px")
    +'<div><label class="flabel" for="f-bc">'+B("لون الإطار","Border colour")+'</label>'
    +'<input type="color" id="f-bc" value="#4f46e5"></div></div>';},
  run:function(s,ws,img){
    var bw=s.bw||24,c=document.createElement("canvas");
    c.width=img.naturalWidth+bw*2;c.height=img.naturalHeight+bw*2;
    var ctx=c.getContext("2d");ctx.fillStyle=F(ws,"bc").value;ctx.fillRect(0,0,c.width,c.height);
    ctx.drawImage(img,bw,bw);
    canvasBlob(c,"image/png",1,function(b){if(b)showImageResult(ws,b,"utilix-bordered.png");});
  }
});
IMPL["image-rounded"]=imageTool({
  goLabel:B("دوّر الزوايا ونزّل","Round corners & download"),
  controls:function(s){return '<div style="margin-top:18px">'
    +rangeHTML(s,"rad",B("نصف قطر الزاوية","Corner radius"),4,400,60,"px")+'</div>';},
  run:function(s,ws,img){
    var r=Math.min(s.rad||60,img.naturalWidth/2,img.naturalHeight/2);
    var c=document.createElement("canvas");c.width=img.naturalWidth;c.height=img.naturalHeight;
    var ctx=c.getContext("2d");ctx.beginPath();
    ctx.moveTo(r,0);ctx.arcTo(c.width,0,c.width,c.height,r);ctx.arcTo(c.width,c.height,0,c.height,r);
    ctx.arcTo(0,c.height,0,0,r);ctx.arcTo(0,0,c.width,0,r);ctx.closePath();ctx.clip();
    ctx.drawImage(img,0,0);
    canvasBlob(c,"image/png",1,function(b){if(b)showImageResult(ws,b,"utilix-rounded.png");});
  }
});
IMPL["image-tint"]=imageTool({
  goLabel:B("لوّن ونزّل","Tint & download"),
  controls:function(s){return '<div class="field-2" style="margin-top:18px">'
    +rangeHTML(s,"amt",B("قوة اللون","Tint strength"),0,100,35,"%")
    +'<div><label class="flabel" for="f-tc">'+B("اللون","Colour")+'</label>'
    +'<input type="color" id="f-tc" value="#0d9488"></div></div>';},
  run:function(s,ws,img){
    var c=document.createElement("canvas");c.width=img.naturalWidth;c.height=img.naturalHeight;
    var ctx=c.getContext("2d");ctx.drawImage(img,0,0);
    ctx.globalAlpha=(s.amt==null?35:s.amt)/100;ctx.fillStyle=F(ws,"tc").value;
    ctx.fillRect(0,0,c.width,c.height);ctx.globalAlpha=1;
    canvasBlob(c,"image/png",1,function(b){if(b)showImageResult(ws,b,"utilix-tinted.png");});
  }
});
IMPL["image-strip-meta"]=imageTool({
  goLabel:B("نظّف ونزّل","Strip & download"),
  controls:function(s){return '<div style="margin-top:18px">'
    +selectHTML(s,"fmt",B("صيغة الإخراج","Output format"),
      [["image/jpeg","JPEG"],["image/png","PNG"]])+'</div>'
    +'<p class="note">'+B("إعادة الترميز من البكسلات تحذف بيانات EXIF (الموقع، الكاميرا، التاريخ) من النسخة المنزّلة.",
      "Re-encoding from pixels drops EXIF data (location, camera, date) from the downloaded copy.")+'</p>';},
  run:function(s,ws,img,file){
    var fmt=F(ws,"fmt").value;s.fmt=fmt;
    var c=document.createElement("canvas");c.width=img.naturalWidth;c.height=img.naturalHeight;
    var ctx=c.getContext("2d");
    if(fmt==="image/jpeg"){ctx.fillStyle="#ffffff";ctx.fillRect(0,0,c.width,c.height);}
    ctx.drawImage(img,0,0);
    canvasBlob(c,fmt,0.92,function(b){
      if(b)showImageResult(ws,b,"utilix-clean."+(fmt==="image/jpeg"?"jpg":"png"),[
        ["r-orig",B("الأصلي","Original"),fmtSize(file.size)],
        ["r-new",B("المنظّف","Cleaned"),fmtSize(b.size)]]);
    });
  }
});
/* ---- PDF ---- */
IMPL["pdf-watermark"]=pdfSingleTool({
  goLabel:B("اختم ونزّل","Stamp & download"),
  controls:function(s){return '<div class="field-2" style="margin-top:16px">'
    +textHTML(s,"wm",B("نص العلامة (إنجليزي/أرقام)","Watermark text (Latin/numbers)"),"DRAFT")
    +rangeHTML(s,"op",B("الشفافية","Opacity"),5,60,18,"%")+'</div>'
    +'<p class="note">'+B("خط PDF القياسي لا يدعم العربية هنا، لذا النص لاتيني فقط.",
      "The standard PDF font here has no Arabic, so text is Latin only.")+'</p>';},
  run:function(s,ws,doc){
    var txt=(F(ws,"wm").value||"DRAFT").replace(/[^\x20-\x7E]/g,"")||"DRAFT";
    return doc.embedFont(PDFLib.StandardFonts.HelveticaBold).then(function(font){
      doc.getPages().forEach(function(page){
        var w=page.getWidth(),h=page.getHeight(),size=Math.max(28,w/9);
        var tw=font.widthOfTextAtSize(txt,size);
        page.drawText(txt,{x:(w-tw)/2,y:h/2,size:size,font:font,
          color:PDFLib.rgb(0.31,0.27,0.9),opacity:(s.op||18)/100,
          rotate:PDFLib.degrees(35)});
      });
      return doc.save();
    }).then(function(bytes){return {bytes:bytes,name:"utilix-watermarked.pdf",
      msg:B("تم ختم كل الصفحات وتنزيل الملف","Every page stamped and downloaded")};});
  }
});
IMPL["pdf-reverse"]=pdfSingleTool({
  goLabel:B("اعكس ونزّل","Reverse & download"),
  run:function(s,ws,doc,file,pageCount){
    var idx=doc.getPageIndices().slice().reverse();
    return PDFLib.PDFDocument.create().then(function(out){
      return out.copyPages(doc,idx).then(function(pages){
        pages.forEach(function(p){out.addPage(p);});return out.save();
      });
    }).then(function(bytes){return {bytes:bytes,name:"utilix-reversed.pdf",
      msg:B("عُكس ترتيب ","Reversed ")+pageCount+" "+B("صفحة","pages")};});
  }
});
IMPL["pdf-crop"]=pdfSingleTool({
  goLabel:B("قصّ ونزّل","Crop & download"),
  controls:function(s){return '<div style="margin-top:16px">'
    +rangeHTML(s,"pct",B("نسبة القص من كل جهة","Crop from each side"),1,40,8,"%")+'</div>';},
  run:function(s,ws,doc){
    var p=(s.pct||8)/100;
    doc.getPages().forEach(function(page){
      var w=page.getWidth(),h=page.getHeight();
      page.setCropBox(w*p,h*p,w*(1-2*p),h*(1-2*p));
    });
    return doc.save().then(function(bytes){return {bytes:bytes,name:"utilix-cropped.pdf",
      msg:B("قُصّت الهوامش وتنزيل الملف","Margins cropped and downloaded")};});
  }
});
IMPL["pdf-blank"]=pdfSingleTool({
  goLabel:B("أضف ونزّل","Add & download"),
  controls:function(s){return '<div class="field-2" style="margin-top:16px">'
    +numHTML(s,"count",B("عدد الصفحات الفارغة","Blank pages"),1,1)
    +selectHTML(s,"pos",B("الموضع","Position"),
      [["end",B("في النهاية","At the end")],["start",B("في البداية","At the start")]])+'</div>';},
  run:function(s,ws,doc){
    var n=Math.min(100,Math.max(1,parseInt(s.count,10)||1));
    var first=doc.getPage(0),w=first.getWidth(),h=first.getHeight();
    var pos=F(ws,"pos").value;s.pos=pos;
    for(var i=0;i<n;i++){
      if(pos==="start")doc.insertPage(i,[w,h]);else doc.addPage([w,h]);
    }
    return doc.save().then(function(bytes){return {bytes:bytes,name:"utilix-blank-added.pdf",
      msg:B("أُضيفت ","Added ")+n+" "+B("صفحة فارغة","blank pages")};});
  }
});
IMPL["pdf-flatten"]=pdfSingleTool({
  goLabel:B("ثبّت ونزّل","Flatten & download"),
  run:function(s,ws,doc){
    var form=doc.getForm(),fields=form.getFields();
    if(!fields.length)return {msg:B("هذا الملف لا يحتوي حقول نموذج","This file has no form fields"),err:true};
    form.flatten();
    return doc.save().then(function(bytes){return {bytes:bytes,name:"utilix-flattened.pdf",
      msg:B("ثُبّتت ","Flattened ")+fields.length+" "+B("حقلاً","fields")};});
  }
});
/* ---- Data ---- */
function jsonToYaml(v,ind){
  var pad="  ".repeat(ind);
  if(v===null)return "null";
  if(Array.isArray(v)){
    if(!v.length)return "[]";
    return v.map(function(it){
      if(it&&typeof it==="object"){
        var sub=jsonToYaml(it,ind+1).split("\n");
        return pad+"- "+sub[0].trim()+"\n"+sub.slice(1).join("\n");
      }
      return pad+"- "+jsonToYaml(it,0);
    }).join("\n");
  }
  if(typeof v==="object"){
    var keys=Object.keys(v);
    if(!keys.length)return "{}";
    return keys.map(function(k){
      var val=v[k];
      if(val&&typeof val==="object"&&Object.keys(val).length)
        return pad+k+":\n"+jsonToYaml(val,ind+1);
      return pad+k+": "+jsonToYaml(val,0);
    }).join("\n");
  }
  if(typeof v==="string")return /[:#\[\]{}&*!|>'"%@`,]/.test(v)||v===""?JSON.stringify(v):v;
  return String(v);
}
function yamlScalar(txt){
  txt=txt.trim();
  if(txt==="null"||txt==="~")return null;
  if(txt==="true")return true; if(txt==="false")return false;
  if(/^-?\d+(\.\d+)?$/.test(txt))return parseFloat(txt);
  if(/^".*"$/.test(txt)||/^'.*'$/.test(txt)){
    try{return JSON.parse(txt.replace(/^'/,'"').replace(/'$/,'"'));}catch(e){return txt.slice(1,-1);}
  }
  if(txt==="[]")return []; if(txt==="{}")return {};
  return txt;
}
function yamlToJson(txt){
  var lines=txt.split(/\r?\n/).filter(function(l){return l.trim()&&!/^\s*#/.test(l);});
  var pos=0;
  function indentOf(l){return l.length-l.replace(/^\s+/,"").length;}
  function parseBlock(ind){
    if(pos>=lines.length)return null;
    if(/^\s*-\s/.test(lines[pos])||/^\s*-$/.test(lines[pos])){
      var arr=[];
      while(pos<lines.length&&indentOf(lines[pos])===ind&&/^\s*-/.test(lines[pos])){
        var rest=lines[pos].slice(ind+1).trim();
        if(rest===""){pos++;arr.push(parseBlock(indentOf(lines[pos]||"")));}
        else if(/^[^:\s][^:]*:/.test(rest)&&!rest.startsWith("http")){
          lines[pos]=" ".repeat(ind+2)+rest;
          arr.push(parseBlock(ind+2));
        }else{arr.push(yamlScalar(rest));pos++;}
      }
      return arr;
    }
    var obj={};
    while(pos<lines.length&&indentOf(lines[pos])===ind&&!/^\s*-/.test(lines[pos])){
      var m=/^\s*([^:]+):\s*(.*)$/.exec(lines[pos]);
      if(!m)throw new Error(B("سطر YAML غير مفهوم: ","Unrecognised YAML line: ")+lines[pos].trim());
      var key=m[1].trim(),rest=m[2].trim();pos++;
      if(rest===""){
        obj[key]=(pos<lines.length&&indentOf(lines[pos])>ind)
          ?parseBlock(indentOf(lines[pos])):null;
      }else obj[key]=yamlScalar(rest);
    }
    return obj;
  }
  if(!lines.length)return null;
  return parseBlock(indentOf(lines[0]));
}
IMPL["json-yaml"]=ioTool({monoIn:true,monoOut:true,download:"utilix.yaml",
  buttons:[
    ["to-yaml","JSON ← YAML",true,function(v){
      return jsonToYaml(JSON.parse(v),0);
    }],
    ["to-json","YAML ← JSON",false,function(v){
      return JSON.stringify(yamlToJson(v),null,2);
    }]
  ]});
IMPL["ini-json"]=ioTool({monoIn:true,monoOut:true,download:"utilix.ini",
  buttons:[
    ["to-json","INI ← JSON",true,function(v){
      var out={},cur=out;
      v.split(/\r?\n/).forEach(function(l){
        l=l.trim();if(!l||l[0]===";"||l[0]==="#")return;
        var sec=/^\[(.+)\]$/.exec(l);
        if(sec){cur=out[sec[1].trim()]={};return;}
        var eq=l.indexOf("=");
        if(eq>0)cur[l.slice(0,eq).trim()]=yamlScalar(l.slice(eq+1).trim());
      });
      return JSON.stringify(out,null,2);
    }],
    ["to-ini","JSON ← INI",false,function(v){
      var o=JSON.parse(v),lines=[];
      Object.keys(o).forEach(function(k){
        if(o[k]&&typeof o[k]==="object"){
          lines.push("["+k+"]");
          Object.keys(o[k]).forEach(function(k2){lines.push(k2+"="+o[k][k2]);});
          lines.push("");
        }else lines.push(k+"="+o[k]);
      });
      return lines.join("\n");
    }]
  ]});
IMPL["env-json"]=ioTool({monoIn:true,monoOut:true,download:".env",
  buttons:[
    ["to-json","ENV ← JSON",true,function(v){
      var out={};
      v.split(/\r?\n/).forEach(function(l){
        l=l.trim();if(!l||l[0]==="#")return;
        l=l.replace(/^export\s+/,"");
        var eq=l.indexOf("=");if(eq<1)return;
        var val=l.slice(eq+1).trim().replace(/^"(.*)"$/,"$1").replace(/^'(.*)'$/,"$1");
        out[l.slice(0,eq).trim()]=val;
      });
      return JSON.stringify(out,null,2);
    }],
    ["to-env","JSON ← ENV",false,function(v){
      var o=JSON.parse(v);
      return Object.keys(o).map(function(k){
        var val=String(o[k]);
        return k+"="+(/\s/.test(val)?'"'+val+'"':val);
      }).join("\n");
    }]
  ]});
IMPL["json-schema"]=ioTool({monoIn:true,monoOut:true,download:"schema.json",
  buttons:[["gen",B("ولّد المخطط","Generate schema"),true,function(v){
    function infer(val){
      if(val===null)return {type:"null"};
      if(Array.isArray(val)){
        return {type:"array",items:val.length?infer(val[0]):{}};
      }
      if(typeof val==="object"){
        var props={},req=[];
        Object.keys(val).forEach(function(k){props[k]=infer(val[k]);req.push(k);});
        return {type:"object",properties:props,required:req};
      }
      if(typeof val==="number")return {type:Number.isInteger(val)?"integer":"number"};
      if(typeof val==="boolean")return {type:"boolean"};
      return {type:"string"};
    }
    var schema=infer(JSON.parse(v));
    schema.$schema="https://json-schema.org/draft/2020-12/schema";
    return JSON.stringify(schema,null,2);
  }]]});
IMPL["html-table-csv"]=ioTool({monoIn:true,monoOut:true,download:"table.csv",
  buttons:[["conv",B("استخرج CSV","Extract CSV"),true,function(v){
    var doc=new DOMParser().parseFromString(v,"text/html");
    var rows=doc.querySelectorAll("tr");
    if(!rows.length)throw new Error(B("لا يوجد جدول في هذا الكود","No table found in that code"));
    return Array.prototype.map.call(rows,function(tr){
      return Array.prototype.map.call(tr.querySelectorAll("th,td"),function(td){
        var txt=td.textContent.trim().replace(/\s+/g," ");
        return /[",\n]/.test(txt)?'"'+txt.replace(/"/g,'""')+'"':txt;
      }).join(",");
    }).join("\n");
  }]]});
/* ---- Developer ---- */
IMPL["json-path"]=ioTool({monoIn:true,monoOut:true,
  extraTop:function(s){return '<div style="margin-bottom:14px">'
    +textHTML(s,"path",B("المسار (مثال: user.name أو items[0].id)","Path (e.g. user.name or items[0].id)"),"")
    +'</div>';},
  buttons:[["get",B("استخرج القيمة","Get value"),true,function(v,s,ws){
    var data=JSON.parse(v),path=F(ws,"path").value.trim();s.path=path;
    if(!path)return JSON.stringify(data,null,2);
    var parts=path.replace(/\[(\d+)\]/g,".$1").split(".").filter(Boolean),cur=data;
    for(var i=0;i<parts.length;i++){
      if(cur==null||typeof cur!=="object"||!(parts[i] in cur))
        throw new Error(B("المسار غير موجود عند: ","Path not found at: ")+parts[i]);
      cur=cur[parts[i]];
    }
    return typeof cur==="object"?JSON.stringify(cur,null,2):String(cur);
  }]]});
IMPL["ip-subnet"]=calcTool(
  function(s){return '<div class="field-2">'
    +textHTML(s,"ip","IP","192.168.1.10")
    +numHTML(s,"cidr","CIDR /",24,1)+'</div>';},
  [["st-net",B("عنوان الشبكة","Network")],["st-bcast",B("عنوان البث","Broadcast")],
   ["st-hosts",B("عدد الأجهزة","Hosts")],["st-mask",B("قناع الشبكة","Netmask")]],
  function(s,ws){
    var ip=(F(ws,"ip").value||"").trim().split(".").map(Number);
    var cidr=Math.min(32,Math.max(0,parseInt(F(ws,"cidr").value,10)||0));
    if(ip.length!==4||ip.some(function(x){return isNaN(x)||x<0||x>255;})){
      ["st-net","st-bcast","st-hosts","st-mask"].forEach(function(id){setTile(ws,id,"—");});
      return;
    }
    var num=((ip[0]<<24)|(ip[1]<<16)|(ip[2]<<8)|ip[3])>>>0;
    var mask=cidr===0?0:(0xFFFFFFFF<<(32-cidr))>>>0;
    function fmt(n){return [(n>>>24)&255,(n>>>16)&255,(n>>>8)&255,n&255].join(".");}
    setTile(ws,"st-net",fmt((num&mask)>>>0));
    setTile(ws,"st-bcast",fmt((num|(~mask>>>0))>>>0));
    setTile(ws,"st-mask",fmt(mask));
    setTile(ws,"st-hosts",cidr>=31?String(Math.pow(2,32-cidr))
      :fmtNum(Math.pow(2,32-cidr)-2,0));
  });
IMPL["unicode-points"]=ioTool({monoOut:true,
  buttons:[["show",B("اعرض النقاط","Show code points"),true,function(v){
    return Array.from(v).map(function(ch){
      var cp=ch.codePointAt(0),hex=cp.toString(16).toUpperCase();
      return (ch==="\n"?"↵":ch===" "?"␣":ch)+"\tU+"+hex.padStart(4,"0")
        +"\t&#"+cp+";\t\\"+hex;
    }).join("\n");
  }]]});
IMPL["regex-escape"]=ioTool({monoIn:true,monoOut:true,
  buttons:[
    ["esc",B("هرّب الرموز","Escape"),true,function(v){
      return v.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
    }],
    ["unesc",B("فكّ التهريب","Unescape"),false,function(v){
      return v.replace(/\\(.)/g,"$1");
    }]
  ]});
IMPL["mac-address"]={
  html:function(s){
    return textHTML(s,"mac","MAC","AA:BB:CC:DD:EE:FF")
      +'<div class="btn-row"><button class="btn primary" data-tact="check">'
      +B("تحقق ونسّق","Validate & format")+'</button>'
      +'<button class="btn" data-tact="gen">'+t("generate")+'</button></div>'
      +'<div class="kv" id="mac-out"></div>'+msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function show(mac){
      var hex=mac.replace(/[^0-9a-f]/gi,"").toUpperCase();
      var pairs=hex.match(/.{2}/g)||[];
      var rows=[
        [B("بنقطتين","Colons"),pairs.join(":")],
        [B("بشرطات","Dashes"),pairs.join("-")],
        [B("بصيغة Cisco","Cisco"),hex.match(/.{4}/g).join(".").toLowerCase()],
        [B("النوع","Type"),(parseInt(hex.slice(0,2),16)&2)
          ?B("محلي (عشوائي)","Locally administered"):B("عالمي (مصنّع)","Universally administered")],
        [B("البث","Cast"),(parseInt(hex.slice(0,2),16)&1)
          ?B("متعدد","Multicast"):B("أحادي","Unicast")]
      ];
      $("#mac-out",ws).innerHTML=rows.map(function(r){
        return '<button type="button" data-copy="'+esc(r[1])+'"><span class="k">'
          +esc(r[0])+'</span><span class="v">'+esc(r[1])+'</span></button>';
      }).join("");
      kvCopyBind(ws);
    }
    onAct(ws,"check",function(){
      var v=F(ws,"mac").value.replace(/[^0-9a-f]/gi,"");
      if(v.length!==12){showMsg(ws,B("عنوان MAC يجب أن يكون 12 رقماً ست عشرياً",
        "A MAC address is 12 hex digits"),"err");return;}
      showMsg(ws,B("عنوان صالح","Valid address"),"ok");show(v);
    });
    onAct(ws,"gen",function(){
      var b=new Uint8Array(6);crypto.getRandomValues(b);
      b[0]=(b[0]&0xFC)|0x02;
      var mac=Array.prototype.map.call(b,function(x){
        return x.toString(16).padStart(2,"0").toUpperCase();
      }).join(":");
      F(ws,"mac").value=mac;s.mac=mac;showMsg(ws,"","");show(mac);
    });
  }
};
/* ---- Text ---- */
IMPL["char-frequency"]={
  html:function(s){return taHTML(s,"text",t("inputText"))
    +'<div id="cf-out" style="margin-top:16px"></div>';},
  bind:function(s,ws){
    bindCommon(s,ws);
    var ta=F(ws,"text");
    function update(){
      var counts={};
      Array.from(ta.value.replace(/\s/g,"")).forEach(function(ch){
        counts[ch]=(counts[ch]||0)+1;
      });
      var top=Object.keys(counts).map(function(k){return [k,counts[k]];})
        .sort(function(a,b){return b[1]-a[1];}).slice(0,15);
      var max=top.length?top[0][1]:1;
      $("#cf-out",ws).innerHTML=top.length?top.map(function(r){
        return '<div class="bar-row"><span class="bar-word">'+esc(r[0])+'</span>'
          +'<span class="bar-track"><i style="width:'+Math.round(r[1]/max*100)+'%"></i></span>'
          +'<b>'+r[1]+'</b></div>';
      }).join(""):'<p class="note">'+B("اكتب نصاً لترى تكرار أحرفه","Type text to see character frequency")+'</p>';
    }
    ta.addEventListener("input",update);update();
  }
};
IMPL["remove-accents"]=ioTool({
  buttons:[["strip",B("أزل العلامات","Remove accents"),true,function(v){
    return v.normalize("NFD").replace(/[\u0300-\u036f]/g,"")
      .replace(/æ/g,"ae").replace(/Æ/g,"AE").replace(/œ/g,"oe").replace(/Œ/g,"OE")
      .replace(/ß/g,"ss").replace(/ø/g,"o").replace(/Ø/g,"O")
      .replace(/đ/g,"d").replace(/Đ/g,"D").replace(/ł/g,"l").replace(/Ł/g,"L");
  }]]});
IMPL["number-words"]=ioTool({
  buttons:[["spell",B("اكتب بالكلمات","Spell out"),true,function(v){
    var n=parseFloat(String(v).replace(/,/g,""));
    if(isNaN(n))throw new Error(B("اكتب رقماً فقط","Enter a number only"));
    var ones=["zero","one","two","three","four","five","six","seven","eight","nine",
      "ten","eleven","twelve","thirteen","fourteen","fifteen","sixteen","seventeen",
      "eighteen","nineteen"];
    var tens=["","","twenty","thirty","forty","fifty","sixty","seventy","eighty","ninety"];
    function under1000(x){
      var out=[];
      if(x>=100){out.push(ones[Math.floor(x/100)]+" hundred");x%=100;}
      if(x>=20){out.push(tens[Math.floor(x/10)]+(x%10?"-"+ones[x%10]:""));}
      else if(x>0)out.push(ones[x]);
      return out.join(" ");
    }
    function spell(x){
      if(x===0)return "zero";
      var scales=[[1e9,"billion"],[1e6,"million"],[1e3,"thousand"]],out=[];
      scales.forEach(function(sc){
        if(x>=sc[0]){out.push(under1000(Math.floor(x/sc[0]))+" "+sc[1]);x%=sc[0];}
      });
      if(x>0)out.push(under1000(x));
      return out.join(" ");
    }
    var neg=n<0,whole=Math.floor(Math.abs(n));
    var frac=Math.round((Math.abs(n)-whole)*100);
    var res=(neg?"minus ":"")+spell(whole);
    if(frac)res+=" point "+String(frac).padStart(2,"0").split("")
      .map(function(d){return ones[+d];}).join(" ");
    return res;
  }]]});
IMPL["sentence-tools"]=ioTool({
  buttons:[
    ["split",B("قسّم إلى جمل مرقمة","Split into numbered sentences"),true,function(v){
      var parts=v.replace(/\s+/g," ").trim()
        .match(/[^.!؟?]+[.!؟?]+["'”)]?|\S[^.!؟?]*$/g)||[];
      return parts.map(function(p,i){return (i+1)+". "+p.trim();}).join("\n");
    }],
    ["join",B("ادمج الأسطر في فقرة","Join lines into a paragraph"),false,function(v){
      return v.split(/\n\s*\n/).map(function(p){
        return p.split(/\r?\n/).map(function(l){return l.trim();}).join(" ")
          .replace(/\s+/g," ").trim();
      }).filter(Boolean).join("\n\n");
    }]
  ]});
IMPL["duplicate-words"]=ioTool({
  buttons:[["find",B("ابحث عن المكرر","Find duplicates"),true,function(v){
    var words=v.toLowerCase().match(/[\p{L}\p{N}]+/gu)||[];
    var counts={};
    words.forEach(function(w){counts[w]=(counts[w]||0)+1;});
    var dups=Object.keys(counts).filter(function(k){return counts[k]>1;})
      .sort(function(a,b){return counts[b]-counts[a];});
    if(!dups.length)return {out:"",msg:B("لا كلمات مكررة — نص نظيف","No duplicate words — clean text")};
    return {out:dups.map(function(k){return k+" × "+counts[k];}).join("\n"),
      msg:dups.length+" "+B("كلمة مكررة من أصل","duplicated words out of")+" "+words.length};
  }]]});
/* ---- Design ---- */
IMPL["color-shades"]={
  html:function(s){
    return '<div class="field-2"><div><label class="flabel" for="f-base">'
      +B("اللون الأساسي","Base colour")+'</label>'
      +'<input type="color" id="f-base" value="#4f46e5"></div>'
      +textHTML(s,"hex","HEX","#4f46e5",true)+'</div>'
      +'<div class="swatches" id="shades-out"></div>'
      +'<p class="note">'+B("اضغط أي درجة لنسخ كودها","Tap any shade to copy its code")+'</p>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function render(){
      var rgb=hexToRgb(F(ws,"hex").value)||hexToRgb("#4f46e5");
      var html="";
      for(var i=9;i>=1;i--){
        var f=i/10;
        html+='<button type="button" class="swatch" data-copy="'
          +rgbToHex(Math.round(rgb.r+(255-rgb.r)*f),Math.round(rgb.g+(255-rgb.g)*f),
            Math.round(rgb.b+(255-rgb.b)*f))+'" style="background:'
          +rgbToHex(Math.round(rgb.r+(255-rgb.r)*f),Math.round(rgb.g+(255-rgb.g)*f),
            Math.round(rgb.b+(255-rgb.b)*f))+'">'
          +rgbToHex(Math.round(rgb.r+(255-rgb.r)*f),Math.round(rgb.g+(255-rgb.g)*f),
            Math.round(rgb.b+(255-rgb.b)*f))+'</button>';
      }
      html+='<button type="button" class="swatch" data-copy="'+rgbToHex(rgb.r,rgb.g,rgb.b)
        +'" style="background:'+rgbToHex(rgb.r,rgb.g,rgb.b)+'">'+rgbToHex(rgb.r,rgb.g,rgb.b)+'</button>';
      for(var j=1;j<=9;j++){
        var d=1-j/10;
        var hex=rgbToHex(Math.round(rgb.r*d),Math.round(rgb.g*d),Math.round(rgb.b*d));
        html+='<button type="button" class="swatch" data-copy="'+hex
          +'" style="background:'+hex+'">'+hex+'</button>';
      }
      $("#shades-out",ws).innerHTML=html;kvCopyBind(ws);
    }
    F(ws,"base").addEventListener("input",function(){
      F(ws,"hex").value=F(ws,"base").value;s.hex=F(ws,"hex").value;render();
    });
    F(ws,"hex").addEventListener("input",function(){
      if(hexToRgb(F(ws,"hex").value)){F(ws,"base").value=F(ws,"hex").value;render();}
    });
    render();
  }
};
IMPL["grid-generator"]={
  html:function(s){
    return '<div class="field-3">'
      +rangeHTML(s,"cols",B("الأعمدة","Columns"),1,6,3)
      +rangeHTML(s,"rows",B("الصفوف","Rows"),1,6,2)
      +rangeHTML(s,"gap",B("الفجوة","Gap"),0,48,16,"px")+'</div>'
      +'<div id="grid-prev" style="margin-top:16px"></div>'
      +'<div class="out-box" id="grid-css"></div>'
      +'<div class="btn-row"><button class="btn" data-tact="copy-css">'+ICONS.copy+t("copy")+'</button></div>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function render(){
      var cols=s.cols||3,rows=s.rows||2,gap=s.gap==null?16:s.gap;
      var cells="";
      for(var i=0;i<cols*rows;i++)
        cells+='<div style="background:var(--accent);opacity:'+(0.45+0.55*((i%5)/4))
          +';border-radius:10px;min-height:52px"></div>';
      $("#grid-prev",ws).innerHTML='<div style="display:grid;grid-template-columns:repeat('
        +cols+',1fr);gap:'+gap+'px">'+cells+'</div>';
      $("#grid-css",ws).textContent=".grid {\n  display: grid;\n"
        +"  grid-template-columns: repeat("+cols+", 1fr);\n"
        +"  grid-template-rows: repeat("+rows+", 1fr);\n  gap: "+gap+"px;\n}";
    }
    $all("[data-range]",ws).forEach(function(r){r.addEventListener("input",render);});
    onAct(ws,"copy-css",function(){copyText($("#grid-css",ws).textContent);});
    render();
  }
};
IMPL["keyframes"]={
  html:function(s){
    return '<div class="field-2">'
      +selectHTML(s,"anim",B("الحركة","Animation"),[
        ["fade",B("ظهور تدريجي","Fade in")],["pulse",B("نبض","Pulse")],
        ["shake",B("اهتزاز","Shake")],["float",B("طفو","Float")],
        ["spin",B("دوران","Spin")]])
      +rangeHTML(s,"dur",B("المدة","Duration"),1,30,10,"×0.1s")+'</div>'
      +'<div style="display:grid;place-items:center;padding:28px 0">'
      +'<div id="kf-box" style="width:84px;height:84px;border-radius:20px;'
      +'background:linear-gradient(135deg,var(--accent),var(--teal))"></div></div>'
      +'<div class="out-box" id="kf-css"></div>'
      +'<div class="btn-row"><button class="btn" data-tact="copy-css">'+ICONS.copy+t("copy")+'</button></div>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    var frames={
      fade:"from { opacity: 0; transform: translateY(14px); }\n  to { opacity: 1; transform: none; }",
      pulse:"0%, 100% { transform: scale(1); }\n  50% { transform: scale(1.14); }",
      shake:"0%, 100% { transform: translateX(0); }\n  25% { transform: translateX(-7px); }\n  75% { transform: translateX(7px); }",
      float:"0%, 100% { transform: translateY(0); }\n  50% { transform: translateY(-14px); }",
      spin:"from { transform: rotate(0); }\n  to { transform: rotate(360deg); }"
    };
    function render(){
      var name=F(ws,"anim").value;s.anim=name;
      var dur=((s.dur||10)/10).toFixed(1);
      var timing=name==="fade"?"ease both":"ease-in-out infinite";
      var css="@keyframes utilix-"+name+" {\n  "+frames[name]+"\n}\n"
        +".element { animation: utilix-"+name+" "+dur+"s "+timing+"; }";
      $("#kf-css",ws).textContent=css;
      var box=$("#kf-box",ws);
      box.style.animation="none";void box.offsetWidth;
      var style=document.getElementById("kf-style");
      if(!style){style=document.createElement("style");style.id="kf-style";document.head.appendChild(style);}
      style.textContent="@keyframes utilix-"+name+" {\n  "+frames[name]+"\n}";
      box.style.animation="utilix-"+name+" "+dur+"s "+timing;
    }
    F(ws,"anim").addEventListener("change",render);
    $all("[data-range]",ws).forEach(function(r){r.addEventListener("input",render);});
    onAct(ws,"copy-css",function(){copyText($("#kf-css",ws).textContent);});
    render();
  }
};
IMPL["clip-path"]={
  html:function(s){
    return selectHTML(s,"shape",B("الشكل","Shape"),[
      ["triangle",B("مثلث","Triangle")],["circle",B("دائرة","Circle")],
      ["diamond",B("معيّن","Diamond")],["hexagon",B("سداسي","Hexagon")],
      ["star",B("نجمة","Star")],["arrow",B("سهم","Arrow")]])
      +'<div style="display:grid;place-items:center;padding:26px 0">'
      +'<div id="cp-box" style="width:150px;height:150px;'
      +'background:linear-gradient(135deg,var(--accent),var(--teal))"></div></div>'
      +'<div class="out-box" id="cp-css"></div>'
      +'<div class="btn-row"><button class="btn" data-tact="copy-css">'+ICONS.copy+t("copy")+'</button></div>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    var shapes={
      triangle:"polygon(50% 0, 100% 100%, 0 100%)",
      circle:"circle(50% at 50% 50%)",
      diamond:"polygon(50% 0, 100% 50%, 50% 100%, 0 50%)",
      hexagon:"polygon(25% 0, 75% 0, 100% 50%, 75% 100%, 25% 100%, 0 50%)",
      star:"polygon(50% 0, 63% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 37% 35%)",
      arrow:"polygon(0 25%, 60% 25%, 60% 0, 100% 50%, 60% 100%, 60% 75%, 0 75%)"
    };
    function render(){
      var v=shapes[F(ws,"shape").value];s.shape=F(ws,"shape").value;
      $("#cp-box",ws).style.clipPath=v;
      $("#cp-css",ws).textContent="clip-path: "+v+";";
    }
    F(ws,"shape").addEventListener("change",render);
    onAct(ws,"copy-css",function(){copyText($("#cp-css",ws).textContent);});
    render();
  }
};
IMPL["glassmorphism"]={
  html:function(s){
    return '<div class="field-3">'
      +rangeHTML(s,"blur",B("التمويه","Blur"),0,40,14,"px")
      +rangeHTML(s,"op",B("الشفافية","Opacity"),5,80,25,"%")
      +rangeHTML(s,"rad",B("الزوايا","Radius"),0,48,20,"px")+'</div>'
      +'<div style="margin-top:18px;border-radius:20px;padding:34px 22px;'
      +'background:linear-gradient(120deg,#4f46e5,#0d9488 55%,#db2777)">'
      +'<div id="glass-box" style="padding:26px;color:#fff;font-weight:800;'
      +'font-size:1.15rem;text-align:center">Utilix Glass</div></div>'
      +'<div class="out-box" id="glass-css"></div>'
      +'<div class="btn-row"><button class="btn" data-tact="copy-css">'+ICONS.copy+t("copy")+'</button></div>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function render(){
      var blur=s.blur==null?14:s.blur,op=(s.op==null?25:s.op)/100,rad=s.rad==null?20:s.rad;
      var box=$("#glass-box",ws);
      box.style.background="rgba(255,255,255,"+op+")";
      box.style.backdropFilter="blur("+blur+"px)";
      box.style.webkitBackdropFilter="blur("+blur+"px)";
      box.style.border="1px solid rgba(255,255,255,.45)";
      box.style.borderRadius=rad+"px";
      $("#glass-css",ws).textContent=".glass {\n  background: rgba(255,255,255,"+op+");\n"
        +"  backdrop-filter: blur("+blur+"px);\n  -webkit-backdrop-filter: blur("+blur+"px);\n"
        +"  border: 1px solid rgba(255,255,255,.45);\n  border-radius: "+rad+"px;\n}";
    }
    $all("[data-range]",ws).forEach(function(r){r.addEventListener("input",render);});
    onAct(ws,"copy-css",function(){copyText($("#glass-css",ws).textContent);});
    render();
  }
};
/* ---- Files ---- */
IMPL["gzip"]={
  html:function(s){
    return dropHTML("file","*/*")+'<div class="file-list" id="file-list"></div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="comp" disabled id="gz-c">'
      +B("اضغط GZIP","Compress to GZIP")+'</button>'
      +'<button class="btn" data-tact="decomp" disabled id="gz-d">'
      +B("فكّ GZIP","Extract GZIP")+'</button></div>'+msgHTML()
      +'<p class="note">'+B("يعتمد على دعم المتصفح لضغط GZIP المدمج؛ إن لم يتوفر ستظهر رسالة واضحة.",
        "Uses the browser built-in GZIP support; if unavailable you will see a clear message.")+'</p>';
  },
  bind:function(s,ws){
    var file=null;
    bindDrop(ws,function(fs){
      file=fs[0];
      $("#file-list",ws).innerHTML='<div class="file-item"><b>'+esc(file.name)
        +'</b><span>'+fmtSize(file.size)+'</span></div>';
      $("#gz-c",ws).disabled=false;$("#gz-d",ws).disabled=false;showMsg(ws,"","");
    });
    function pipe(stream,name,isDecomp){
      if(typeof CompressionStream==="undefined"){
        showMsg(ws,B("متصفحك لا يدعم GZIP المدمج","Your browser lacks built-in GZIP"),"err");return;
      }
      showMsg(ws,B("جارٍ العمل…","Working…"),"ok");
      new Response(file.stream().pipeThrough(stream)).blob().then(function(blob){
        downloadBlob(blob,name);
        showMsg(ws,B("تم التنزيل","Downloaded")+" · "+fmtSize(file.size)+" ← "+fmtSize(blob.size),"ok");
      }).catch(function(){
        showMsg(ws,isDecomp
          ?B("تعذّر الفكّ — يبدو أن هذا الملف ليس ملف GZIP صالحاً (اختر ملفاً ينتهي بـ .gz)",
             "Could not extract — this does not look like a valid GZIP file (choose a .gz file)")
          :B("تعذّر الضغط في هذا المتصفح","Compression failed in this browser"),"err");
      });
    }
    onAct(ws,"comp",function(){if(file)pipe(new CompressionStream("gzip"),file.name+".gz",false);});
    onAct(ws,"decomp",function(){
      if(file)pipe(new DecompressionStream("gzip"),
        file.name.replace(/\.gz$/i,"")||"utilix-extracted",true);
    });
  }
};
IMPL["hex-viewer"]={
  html:function(s){
    return dropHTML("file","*/*")+'<div class="file-list" id="file-list"></div>'
      +'<div class="out-box" id="hex-out" style="font-size:.82rem;align-items:flex-start">'
      +B("أفلت ملفاً لعرض أول 1024 بايت منه","Drop a file to view its first 1024 bytes")+'</div>';
  },
  bind:function(s,ws){
    bindDrop(ws,function(fs){
      var f=fs[0];
      $("#file-list",ws).innerHTML='<div class="file-item"><b>'+esc(f.name)
        +'</b><span>'+fmtSize(f.size)+'</span></div>';
      f.slice(0,1024).arrayBuffer().then(function(buf){
        var bytes=new Uint8Array(buf),lines=[];
        for(var i=0;i<bytes.length;i+=16){
          var chunk=bytes.subarray(i,i+16);
          var hex=Array.prototype.map.call(chunk,function(b){
            return b.toString(16).padStart(2,"0");
          }).join(" ");
          var ascii=Array.prototype.map.call(chunk,function(b){
            return b>=32&&b<127?String.fromCharCode(b):".";
          }).join("");
          lines.push(i.toString(16).padStart(8,"0")+"  "+hex.padEnd(47," ")+"  |"+ascii+"|");
        }
        $("#hex-out",ws).textContent=lines.join("\n")
          +(f.size>1024?"\n… ("+fmtSize(f.size-1024)+" "+B("أخرى","more")+")":"");
      });
    });
  }
};
IMPL["text-merge"]={
  html:function(s){
    return dropHTML("file",".txt,.md,.csv,.log,text/plain",true)
      +'<div class="file-list" id="file-list"></div>'
      +'<div class="opt-row">'+optHTML(s,"headers",
        B("إضافة اسم كل ملف كعنوان","Add each file name as a heading"),true)+'</div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="go" disabled id="tm-go">'
      +ICONS.download+B("ادمج ونزّل","Merge & download")+'</button></div>'+msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    var files=[];
    bindDrop(ws,function(fs){
      files=files.concat(fs);
      $("#file-list",ws).innerHTML=files.map(function(f){
        return '<div class="file-item"><b>'+esc(f.name)+'</b><span>'+fmtSize(f.size)+'</span></div>';
      }).join("");
      $("#tm-go",ws).disabled=files.length<2;
      showMsg(ws,files.length+" "+B("ملف جاهز للدمج","files ready to merge"),"ok");
    });
    onAct(ws,"go",function(){
      Promise.all(files.map(function(f){return f.text();})).then(function(texts){
        var out=texts.map(function(txt,i){
          return (s.headers!==false?"===== "+files[i].name+" =====\n":"")+txt;
        }).join("\n\n");
        downloadText(out,"utilix-merged.txt");
        showMsg(ws,B("دُمجت ","Merged ")+files.length+" "+B("ملفات وتنزيلها","files and downloaded"),"ok");
      });
    });
  }
};
IMPL["file-split"]={
  html:function(s){
    return '<div style="margin-bottom:14px">'
      +selectHTML(s,"mode",B("الوضع","Mode"),[
        ["split",B("تقسيم ملف إلى أجزاء","Split a file into parts")],
        ["join",B("دمج أجزاء في ملف","Join parts into a file")]])+'</div>'
      +dropHTML("file","*/*",true)
      +'<div class="file-list" id="file-list"></div>'
      +'<div style="margin-top:16px">'+numHTML(s,"partmb",
        B("حجم الجزء الواحد (ميغابايت)","Part size (MB)"),5,"0.5")+'</div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="go" disabled id="fs-go">'
      +ICONS.download+B("نفّذ ونزّل","Run & download")+'</button></div>'+msgHTML()
      +'<p class="note">'+B("الأجزاء تُسمّى .part001 و.part002… ودمجها هنا يعيد الملف الأصلي كما هو.",
        "Parts are named .part001, .part002… joining them here restores the original file.")+'</p>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    var files=[];
    bindDrop(ws,function(fs){
      files=fs;
      $("#file-list",ws).innerHTML=files.map(function(f){
        return '<div class="file-item"><b>'+esc(f.name)+'</b><span>'+fmtSize(f.size)+'</span></div>';
      }).join("");
      $("#fs-go",ws).disabled=false;showMsg(ws,"","");
    });
    onAct(ws,"go",function(){
      var mode=F(ws,"mode").value;s.mode=mode;
      if(mode==="join"){
        var sorted=files.slice().sort(function(a,b){return a.name.localeCompare(b.name);});
        var name=sorted[0].name.replace(/\.part\d+$/i,"")||"utilix-joined";
        downloadBlob(new Blob(sorted),name);
        showMsg(ws,B("دُمجت ","Joined ")+sorted.length+" "+B("أجزاء في ","parts into ")+name,"ok");
        return;
      }
      if(!window.JSZip){showMsg(ws,t("libMissing"),"err");return;}
      var f=files[0],partSize=Math.max(1024*100,(parseFloat(s.partmb)||5)*1048576);
      var count=Math.ceil(f.size/partSize);
      if(count<2){showMsg(ws,B("الملف أصغر من حجم الجزء — قلّل حجم الجزء",
        "File is smaller than one part — reduce the part size"),"err");return;}
      var zip=new JSZip();
      for(var i=0;i<count;i++){
        zip.file(f.name+".part"+String(i+1).padStart(3,"0"),
          f.slice(i*partSize,(i+1)*partSize));
      }
      showMsg(ws,B("جارٍ التقسيم…","Splitting…"),"ok");
      zip.generateAsync({type:"blob"}).then(function(blob){
        downloadBlob(blob,f.name+"-parts.zip");
        showMsg(ws,B("قُسّم الملف إلى ","Split into ")+count+" "+B("أجزاء داخل ZIP","parts in a ZIP"),"ok");
      });
    });
  }
};
IMPL["json-file"]={
  html:function(s){
    return dropHTML("file",".json,application/json")
      +'<div class="file-list" id="file-list"></div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="fmt" disabled id="jf-f">'
      +B("نسّق ونزّل","Format & download")+'</button>'
      +'<button class="btn" data-tact="min" disabled id="jf-m">'
      +B("صغّر ونزّل","Minify & download")+'</button></div>'+msgHTML();
  },
  bind:function(s,ws){
    var data=null,name="data.json";
    bindDrop(ws,function(fs){
      var f=fs[0];name=f.name;
      f.text().then(function(txt){
        try{
          data=JSON.parse(txt);
          $("#file-list",ws).innerHTML='<div class="file-item"><b>'+esc(f.name)
            +'</b><span>'+fmtSize(f.size)+' · JSON ✓</span></div>';
          $("#jf-f",ws).disabled=false;$("#jf-m",ws).disabled=false;
          showMsg(ws,B("ملف JSON صالح","Valid JSON file"),"ok");
        }catch(e){
          data=null;
          showMsg(ws,B("JSON غير صالح: ","Invalid JSON: ")+e.message,"err");
        }
      });
    });
    onAct(ws,"fmt",function(){
      if(data==null)return;
      downloadText(JSON.stringify(data,null,2),name.replace(/\.json$/i,"")+"-formatted.json");
    });
    onAct(ws,"min",function(){
      if(data==null)return;
      downloadText(JSON.stringify(data),name.replace(/\.json$/i,"")+"-min.json");
    });
  }
};
/* ---- Utilities ---- */
IMPL["byte-converter"]=calcTool(
  function(s){return '<div class="field-2">'
    +numHTML(s,"val",B("القيمة","Value"),1,"any")
    +selectHTML(s,"unit",B("الوحدة","Unit"),[
      ["0","B"],["1","KB"],["2","MB"],["3","GB"],["4","TB"]])+'</div>';},
  [["st-b","B"],["st-kb","KB"],["st-mb","MB"],["st-gb","GB"]],
  function(s,ws){
    var v=parseFloat(F(ws,"val").value)||0;
    var bytes=v*Math.pow(1024,parseInt(F(ws,"unit").value,10)||0);
    setTile(ws,"st-b",fmtNum(bytes,0));
    setTile(ws,"st-kb",fmtNum(bytes/1024,3));
    setTile(ws,"st-mb",fmtNum(bytes/1048576,4));
    setTile(ws,"st-gb",fmtNum(bytes/1073741824,5));
  });
IMPL["ppi"]=calcTool(
  function(s){return '<div class="field-3">'
    +numHTML(s,"w",B("العرض (بكسل)","Width (px)"),1920,1)
    +numHTML(s,"h",B("الارتفاع (بكسل)","Height (px)"),1080,1)
    +numHTML(s,"diag",B("القطر (بوصة)","Diagonal (inch)"),24,"0.1")+'</div>';},
  [["st-ppi","PPI"],["st-dot",B("حجم النقطة (مم)","Dot pitch (mm)")],
   ["st-mp",B("ميغابكسل","Megapixels")]],
  function(s,ws){
    var w=numVal(ws,"w")||0,h=numVal(ws,"h")||0,d=numVal(ws,"diag")||0;
    var ppi=d>0?Math.sqrt(w*w+h*h)/d:0;
    setTile(ws,"st-ppi",ppi?fmtNum(ppi,1):"—");
    setTile(ws,"st-dot",ppi?fmtNum(25.4/ppi,3):"—");
    setTile(ws,"st-mp",fmtNum(w*h/1e6,2));
  });
IMPL["fuel"]=calcTool(
  function(s){return '<div class="field-3">'
    +numHTML(s,"liters",B("الوقود (لتر)","Fuel (litres)"),40,"0.1")
    +numHTML(s,"km",B("المسافة (كم)","Distance (km)"),520,1)
    +numHTML(s,"price",B("سعر اللتر","Price per litre"),1,"0.01")+'</div>';},
  [["st-per100",B("لتر / 100 كم","L / 100 km")],["st-kmpl",B("كم / لتر","km / L")],
   ["st-cost",B("تكلفة الرحلة","Trip cost")]],
  function(s,ws){
    var l=numVal(ws,"liters")||0,km=numVal(ws,"km")||0,p=numVal(ws,"price")||0;
    setTile(ws,"st-per100",km>0?fmtNum(l/km*100,2):"—");
    setTile(ws,"st-kmpl",l>0?fmtNum(km/l,2):"—");
    setTile(ws,"st-cost",fmtNum(l*p,2));
  });
IMPL["resistor"]={
  html:function(s){
    var colors=[[0,B("أسود","Black")],[1,B("بني","Brown")],[2,B("أحمر","Red")],
      [3,B("برتقالي","Orange")],[4,B("أصفر","Yellow")],[5,B("أخضر","Green")],
      [6,B("أزرق","Blue")],[7,B("بنفسجي","Violet")],[8,B("رمادي","Grey")],
      [9,B("أبيض","White")]];
    function opts(sel){
      return colors.map(function(c){
        return [String(c[0]),c[1]+" ("+c[0]+")"];
      });
    }
    return '<div class="field-2">'
      +selectHTML(s,"d1",B("الشريط الأول","Band 1"),opts())
      +selectHTML(s,"d2",B("الشريط الثاني","Band 2"),opts())
      +selectHTML(s,"mul",B("المضاعف","Multiplier"),opts())
      +selectHTML(s,"tol",B("التسامح","Tolerance"),[
        ["5",B("ذهبي ±5%","Gold ±5%")],["10",B("فضي ±10%","Silver ±10%")],
        ["1",B("بني ±1%","Brown ±1%")],["2",B("أحمر ±2%","Red ±2%")]])
      +'</div>'+tilesHTML([["st-ohm",B("المقاومة","Resistance")],
        ["st-range",B("النطاق الفعلي","Actual range")]],"c2");
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function update(){
      var base=(parseInt(F(ws,"d1").value,10)*10+parseInt(F(ws,"d2").value,10))
        *Math.pow(10,parseInt(F(ws,"mul").value,10));
      var tol=parseFloat(F(ws,"tol").value)||5;
      function fmt(v){
        if(v>=1e6)return fmtNum(v/1e6,3)+" MΩ";
        if(v>=1e3)return fmtNum(v/1e3,3)+" kΩ";
        return fmtNum(v,1)+" Ω";
      }
      setTile(ws,"st-ohm",fmt(base)+" ±"+tol+"%");
      setTile(ws,"st-range",fmt(base*(1-tol/100))+" – "+fmt(base*(1+tol/100)));
    }
    $all("select",ws).forEach(function(el){el.addEventListener("change",update);});
    update();
  }
};
IMPL["shoe-size"]=calcTool(
  function(s){return '<div class="field-2">'
    +numHTML(s,"eu",B("المقاس الأوروبي EU","EU size"),42,"0.5")
    +selectHTML(s,"who",B("الفئة","Category"),[
      ["men",B("رجالي","Men")],["women",B("نسائي","Women")]])+'</div>'
    +'<p class="note">'+B("تحويلات تقريبية شائعة؛ قد تختلف قليلاً بين العلامات التجارية.",
      "Common approximate conversions; brands may vary slightly.")+'</p>';},
  [["st-us","US"],["st-uk","UK"],["st-cm",B("طول القدم (سم)","Foot (cm)")]],
  function(s,ws){
    var eu=numVal(ws,"eu")||0,who=F(ws,"who").value;
    var cm=(eu-1.5)*2/3;
    setTile(ws,"st-cm",eu?fmtNum(cm,1):"—");
    if(who==="men"){
      setTile(ws,"st-us",eu?fmtNum(eu-33.5,1):"—");
      setTile(ws,"st-uk",eu?fmtNum(eu-33.5-0.5,1):"—");
    }else{
      setTile(ws,"st-us",eu?fmtNum(eu-31,1):"—");
      setTile(ws,"st-uk",eu?fmtNum(eu-33,1):"—");
    }
  });
/* ---- Business ---- */
IMPL["commission"]=calcTool(
  function(s){return '<div class="field-2">'
    +numHTML(s,"sales",B("إجمالي المبيعات","Total sales"),10000,"any")
    +numHTML(s,"rate",B("نسبة العمولة %","Commission %"),5,"0.1")+'</div>';},
  [["st-comm",B("العمولة","Commission")],["st-net",B("الصافي بعد العمولة","Net after commission")]],
  function(s,ws){
    var sales=numVal(ws,"sales")||0,rate=numVal(ws,"rate")||0;
    var comm=sales*rate/100;
    setTile(ws,"st-comm",fmtNum(comm,2));
    setTile(ws,"st-net",fmtNum(sales-comm,2));
  });
IMPL["progressive-tax"]=calcTool(
  function(s){return '<div class="field-2">'
    +numHTML(s,"income",B("الدخل السنوي","Annual income"),60000,"any")
    +numHTML(s,"limit",B("حد الشريحة الأولى","First bracket limit"),20000,"any")
    +numHTML(s,"r1",B("نسبة الشريحة الأولى %","First bracket %"),10,"0.1")
    +numHTML(s,"r2",B("نسبة ما فوق الحد %","Above-limit %"),20,"0.1")+'</div>';},
  [["st-tax",B("الضريبة الكلية","Total tax")],["st-eff",B("النسبة الفعلية","Effective rate")],
   ["st-net",B("الدخل بعد الضريبة","Income after tax")]],
  function(s,ws){
    var inc=Math.max(0,numVal(ws,"income")||0);
    var limit=Math.max(0,numVal(ws,"limit")||0);
    var r1=(numVal(ws,"r1")||0)/100,r2=(numVal(ws,"r2")||0)/100;
    var tax=Math.min(inc,limit)*r1+Math.max(0,inc-limit)*r2;
    setTile(ws,"st-tax",fmtNum(tax,2));
    setTile(ws,"st-eff",inc>0?fmtNum(tax/inc*100,2)+"%":"—");
    setTile(ws,"st-net",fmtNum(inc-tax,2));
  });
IMPL["savings-goal"]=calcTool(
  function(s){return '<div class="field-3">'
    +numHTML(s,"target",B("الهدف","Target"),10000,"any")
    +numHTML(s,"monthly",B("الإيداع الشهري","Monthly deposit"),300,"any")
    +numHTML(s,"rate",B("فائدة سنوية % (اختياري)","Annual interest % (optional)"),0,"0.1")+'</div>';},
  [["st-months",B("الأشهر اللازمة","Months needed")],["st-years",B("بالسنوات","In years")],
   ["st-interest",B("إجمالي الفائدة","Total interest")]],
  function(s,ws){
    var target=numVal(ws,"target")||0,m=numVal(ws,"monthly")||0;
    var r=(numVal(ws,"rate")||0)/100/12;
    if(m<=0||target<=0){
      ["st-months","st-years","st-interest"].forEach(function(id){setTile(ws,id,"—");});
      return;
    }
    var bal=0,months=0,paid=0;
    while(bal<target&&months<1200){bal=bal*(1+r)+m;paid+=m;months++;}
    setTile(ws,"st-months",fmtNum(months,0));
    setTile(ws,"st-years",fmtNum(months/12,2));
    setTile(ws,"st-interest",fmtNum(Math.max(0,bal-paid),2));
  });
IMPL["unit-price"]=calcTool(
  function(s){return '<div class="field-2">'
    +numHTML(s,"p1",B("سعر المنتج الأول","Product 1 price"),12,"any")
    +numHTML(s,"q1",B("كمية الأول (غرام/مل)","Product 1 qty (g/ml)"),500,"any")
    +numHTML(s,"p2",B("سعر المنتج الثاني","Product 2 price"),20,"any")
    +numHTML(s,"q2",B("كمية الثاني (غرام/مل)","Product 2 qty (g/ml)"),1000,"any")+'</div>';},
  [["st-u1",B("سعر 100 وحدة — الأول","Per 100 — product 1")],
   ["st-u2",B("سعر 100 وحدة — الثاني","Per 100 — product 2")],
   ["st-win",B("الأوفر","Better deal")]],
  function(s,ws){
    var p1=numVal(ws,"p1")||0,q1=numVal(ws,"q1")||0;
    var p2=numVal(ws,"p2")||0,q2=numVal(ws,"q2")||0;
    var u1=q1>0?p1/q1*100:null,u2=q2>0?p2/q2*100:null;
    setTile(ws,"st-u1",u1==null?"—":fmtNum(u1,3));
    setTile(ws,"st-u2",u2==null?"—":fmtNum(u2,3));
    setTile(ws,"st-win",(u1==null||u2==null)?"—"
      :Math.abs(u1-u2)<1e-9?B("متساويان","Equal")
      :u1<u2?B("الأول","Product 1"):B("الثاني","Product 2"));
  });
IMPL["overtime"]=calcTool(
  function(s){return '<div class="field-3">'
    +numHTML(s,"hourly",B("أجر الساعة","Hourly wage"),20,"any")
    +numHTML(s,"hours",B("ساعات إضافية بالشهر","Overtime hours / month"),10,"0.5")
    +numHTML(s,"mult",B("المضاعف (1.5 = +50%)","Multiplier (1.5 = +50%)"),1.5,"0.25")+'</div>'
    +'<div style="margin-top:14px">'+numHTML(s,"base",
      B("الراتب الأساسي الشهري (اختياري)","Base monthly salary (optional)"),3200,"any")+'</div>';},
  [["st-ot",B("أجر الإضافي","Overtime pay")],["st-rate",B("سعر ساعة الإضافي","Overtime hour rate")],
   ["st-total",B("إجمالي الشهر","Monthly total")]],
  function(s,ws){
    var hourly=numVal(ws,"hourly")||0,hours=numVal(ws,"hours")||0;
    var mult=numVal(ws,"mult")||1,base=numVal(ws,"base")||0;
    var ot=hourly*mult*hours;
    setTile(ws,"st-ot",fmtNum(ot,2));
    setTile(ws,"st-rate",fmtNum(hourly*mult,2));
    setTile(ws,"st-total",fmtNum(base+ot,2));
  });
/* ---- Social ---- */
IMPL["utm-builder"]={
  html:function(s){
    return '<div class="field-2">'
      +textHTML(s,"url",B("رابط الصفحة","Page URL"),"https://example.com/landing")
      +textHTML(s,"source","utm_source","newsletter")
      +textHTML(s,"medium","utm_medium","email")
      +textHTML(s,"campaign","utm_campaign","spring-launch")
      +textHTML(s,"term","utm_term ("+B("اختياري","optional")+")","")
      +textHTML(s,"content","utm_content ("+B("اختياري","optional")+")","")
      +'</div><div class="out-box" id="utm-out"></div>'
      +'<div class="btn-row"><button class="btn" data-tact="copy-out">'
      +ICONS.copy+t("copy")+'</button></div>'+msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function update(){
      var base=F(ws,"url").value.trim();
      var params=[];
      [["source","utm_source"],["medium","utm_medium"],["campaign","utm_campaign"],
       ["term","utm_term"],["content","utm_content"]].forEach(function(p){
        var v=F(ws,p[0]).value.trim();
        if(v)params.push(p[1]+"="+encodeURIComponent(v));
      });
      var sep=base.indexOf("?")===-1?"?":"&";
      $("#utm-out",ws).textContent=base+(params.length?sep+params.join("&"):"");
    }
    $all("input",ws).forEach(function(el){el.addEventListener("input",update);});
    onAct(ws,"copy-out",function(){copyText($("#utm-out",ws).textContent);});
    update();
  }
};
IMPL["og-tags"]={
  html:function(s){
    return '<div class="field-2">'
      +textHTML(s,"title",B("العنوان","Title"),"Utilix")
      +textHTML(s,"url","URL","https://example.com/")
      +textHTML(s,"image",B("رابط الصورة","Image URL"),"https://example.com/cover.png")
      +textHTML(s,"site",B("اسم الموقع","Site name"),"Utilix")+'</div>'
      +'<div style="margin-top:14px">'+taHTML(s,"desc",B("الوصف","Description"))+'</div>'
      +'<div class="out-box" id="og-out" style="font-size:.85rem;align-items:flex-start"></div>'
      +'<div class="btn-row"><button class="btn" data-tact="copy-out">'
      +ICONS.copy+t("copy")+'</button></div>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function update(){
      function a(v){return esc(v).replace(/"/g,"&quot;");}
      var title=F(ws,"title").value,desc=F(ws,"desc").value;
      var url=F(ws,"url").value,img=F(ws,"image").value,site=F(ws,"site").value;
      $("#og-out",ws).textContent=[
        '<meta property="og:type" content="website">',
        '<meta property="og:title" content="'+a(title)+'">',
        '<meta property="og:description" content="'+a(desc)+'">',
        '<meta property="og:url" content="'+a(url)+'">',
        '<meta property="og:image" content="'+a(img)+'">',
        '<meta property="og:site_name" content="'+a(site)+'">',
        '<meta name="twitter:card" content="summary_large_image">',
        '<meta name="twitter:title" content="'+a(title)+'">',
        '<meta name="twitter:description" content="'+a(desc)+'">',
        '<meta name="twitter:image" content="'+a(img)+'">'
      ].join("\n");
    }
    $all("input,textarea",ws).forEach(function(el){el.addEventListener("input",update);});
    onAct(ws,"copy-out",function(){copyText($("#og-out",ws).textContent);});
    update();
  }
};
IMPL["bio-page"]={
  html:function(s){
    return '<div class="field-2">'
      +textHTML(s,"name",B("الاسم","Name"),"Utilix")
      +'<div><label class="flabel" for="f-accent">'+B("لون الصفحة","Page colour")+'</label>'
      +'<input type="color" id="f-accent" value="#4f46e5"></div></div>'
      +'<div style="margin-top:14px">'+taHTML(s,"links",
        B("الروابط — سطر لكل رابط: الاسم | الرابط","Links — one per line: Name | URL"),true,
        "Website | https://example.com\nInstagram | https://instagram.com/you")+'</div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="dl">'
      +ICONS.download+B("نزّل صفحة HTML","Download HTML page")+'</button></div>'+msgHTML()
      +'<p class="note">'+B("ملف واحد مستقل بلا أي مكتبات؛ ارفعه على أي استضافة ثابتة.",
        "One standalone file with no libraries; host it anywhere static.")+'</p>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    onAct(ws,"dl",function(){
      var name=F(ws,"name").value.trim()||"Links";
      var accent=F(ws,"accent").value;
      var items=F(ws,"links").value.split(/\r?\n/).map(function(l){
        var parts=l.split("|");
        if(parts.length<2)return "";
        var label=parts[0].trim(),href=parts.slice(1).join("|").trim();
        if(!/^https?:\/\//i.test(href))href="https://"+href;
        return '<a href="'+esc(href)+'">'+esc(label)+'</a>';
      }).filter(Boolean).join("\n");
      if(!items){showMsg(ws,B("أضف رابطاً واحداً على الأقل","Add at least one link"),"err");return;}
      var html="<!doctype html>\n<html lang=\""+state.lang+"\" dir=\""
        +(state.lang==="ar"?"rtl":"ltr")+"\">\n<head><meta charset=\"utf-8\">"
        +"<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">"
        +"<title>"+esc(name)+"</title><style>"
        +"body{margin:0;font-family:system-ui,sans-serif;background:#f7f7f2;color:#17171c;"
        +"display:grid;place-items:center;min-height:100vh;padding:24px}"
        +"main{width:min(440px,100%);text-align:center}"
        +"h1{font-size:1.7rem;margin:0 0 22px}"
        +"a{display:block;background:#fff;border:1px solid #e4e4dc;border-radius:14px;"
        +"padding:15px;margin:10px 0;color:"+accent+";font-weight:700;text-decoration:none}"
        +"a:hover{border-color:"+accent+"}</style></head><body><main><h1>"
        +esc(name)+"</h1>\n"+items+"\n</main></body></html>";
      downloadBlob(new Blob([html],{type:"text/html;charset=utf-8"}),"bio-links.html");
      showMsg(ws,B("نُزّلت الصفحة — ارفعها على استضافتك","Page downloaded — host it anywhere"),"ok");
    });
  }
};
IMPL["social-sizes"]={
  html:function(s){
    return selectHTML(s,"preset",B("المنصة ونوع الصورة","Platform & image type"),[
      ["1080x1080",B("إنستغرام منشور مربع","Instagram square post")+" 1080×1080"],
      ["1080x1350",B("إنستغرام منشور عمودي","Instagram portrait post")+" 1080×1350"],
      ["1080x1920",B("ستوري / ريلز / تيك توك","Story / Reels / TikTok")+" 1080×1920"],
      ["1600x900","X "+B("منشور","post")+" 1600×900"],
      ["1280x720",B("يوتيوب صورة مصغرة","YouTube thumbnail")+" 1280×720"],
      ["2560x1440",B("يوتيوب غلاف قناة","YouTube channel banner")+" 2560×1440"],
      ["1200x630",B("فيسبوك / رابط مشاركة","Facebook / link share")+" 1200×630"],
      ["1584x396",B("لينكدإن غلاف","LinkedIn banner")+" 1584×396"],
      ["1000x1500",B("بينترست دبوس","Pinterest pin")+" 1000×1500"]])
      +tilesHTML([["st-dim",B("الأبعاد","Dimensions")],["st-ratio",B("النسبة","Ratio")],
        ["st-mp",B("ميغابكسل","Megapixels")]],"c3")
      +'<div id="ss-prev" style="margin-top:16px;display:grid;place-items:center"></div>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function update(){
      var parts=F(ws,"preset").value.split("x").map(Number);
      s.preset=F(ws,"preset").value;
      var w=parts[0],h=parts[1],g=gcd2(w,h);
      setTile(ws,"st-dim",w+"×"+h);
      setTile(ws,"st-ratio",(w/g)+":"+(h/g));
      setTile(ws,"st-mp",fmtNum(w*h/1e6,2));
      var scale=Math.min(320/w,220/h);
      $("#ss-prev",ws).innerHTML='<div style="width:'+Math.round(w*scale)+'px;height:'
        +Math.round(h*scale)+'px;border-radius:12px;'
        +'background:linear-gradient(135deg,var(--accent),var(--teal));'
        +'display:grid;place-items:center;color:#fff;font-weight:800;direction:ltr">'
        +w+"×"+h+'</div>';
    }
    F(ws,"preset").addEventListener("change",update);update();
  }
};
IMPL["quote-card"]={
  html:function(s){
    return taHTML(s,"quote",B("الاقتباس","Quote"),false,
        B("اكتب اقتباسك هنا…","Write your quote here…"))
      +'<div class="field-3" style="margin-top:14px">'
      +textHTML(s,"author",B("صاحب الاقتباس","Author"),"")
      +'<div><label class="flabel" for="f-bg">'+B("الخلفية","Background")+'</label>'
      +'<input type="color" id="f-bg" value="#4f46e5"></div>'
      +'<div><label class="flabel" for="f-fg">'+B("لون النص","Text colour")+'</label>'
      +'<input type="color" id="f-fg" value="#ffffff"></div></div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="go">'
      +B("اصنع البطاقة","Make the card")+'</button></div>'
      +'<div id="img-out"></div>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    onAct(ws,"go",function(){
      var quote=F(ws,"quote").value.trim()||"Utilix";
      var author=F(ws,"author").value.trim();
      var c=document.createElement("canvas");c.width=1080;c.height=1080;
      var ctx=c.getContext("2d");
      ctx.fillStyle=F(ws,"bg").value;ctx.fillRect(0,0,1080,1080);
      ctx.fillStyle=F(ws,"fg").value;ctx.textAlign="center";
      var size=quote.length>140?44:quote.length>80?56:72;
      ctx.font="800 "+size+"px system-ui, sans-serif";
      var words=quote.split(/\s+/),lines=[],line="";
      words.forEach(function(w){
        var test=line?line+" "+w:w;
        if(ctx.measureText(test).width>880&&line){lines.push(line);line=w;}
        else line=test;
      });
      if(line)lines.push(line);
      var startY=540-(lines.length-1)*size*0.75;
      lines.forEach(function(l,i){ctx.fillText(l,540,startY+i*size*1.5);});
      if(author){
        ctx.font="600 40px system-ui, sans-serif";ctx.globalAlpha=0.85;
        ctx.fillText("— "+author,540,startY+lines.length*size*1.5+30);
        ctx.globalAlpha=1;
      }
      canvasBlob(c,"image/png",1,function(b){
        if(b)showImageResult(ws,b,"utilix-quote.png");
      });
    });
  }
};
/* ---- Security ---- */
IMPL["file-encrypt"]={
  html:function(s){
    return dropHTML("file","*/*")+'<div class="file-list" id="file-list"></div>'
      +'<div style="margin-top:16px">'
      +textHTML(s,"pass",B("كلمة المرور","Password"),"")+'</div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="enc" disabled id="fe-e">'
      +B("شفّر ونزّل","Encrypt & download")+'</button>'
      +'<button class="btn" data-tact="dec" disabled id="fe-d">'
      +B("فكّ التشفير ونزّل","Decrypt & download")+'</button></div>'+msgHTML()
      +'<p class="note">'+B("AES-GCM بمفتاح مشتق من كلمة مرورك (PBKDF2). إن نسيتها لا يمكن استرجاع الملف — لا توجد نسخة عندنا أصلاً.",
        "AES-GCM with a key derived from your password (PBKDF2). Forget it and the file is gone — we hold no copy.")+'</p>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    F(ws,"pass").type="password";
    var file=null;
    bindDrop(ws,function(fs){
      file=fs[0];
      $("#file-list",ws).innerHTML='<div class="file-item"><b>'+esc(file.name)
        +'</b><span>'+fmtSize(file.size)+'</span></div>';
      $("#fe-e",ws).disabled=false;$("#fe-d",ws).disabled=false;showMsg(ws,"","");
    });
    function derive(pass,salt){
      return crypto.subtle.importKey("raw",new TextEncoder().encode(pass),
        "PBKDF2",false,["deriveKey"]).then(function(base){
        return crypto.subtle.deriveKey(
          {name:"PBKDF2",salt:salt,iterations:150000,hash:"SHA-256"},
          base,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);
      });
    }
    onAct(ws,"enc",function(){
      var pass=F(ws,"pass").value;
      if(!file||pass.length<6){
        showMsg(ws,B("اختر ملفاً وكلمة مرور من 6 أحرف على الأقل",
          "Pick a file and a password of 6+ characters"),"err");return;
      }
      var salt=crypto.getRandomValues(new Uint8Array(16));
      var iv=crypto.getRandomValues(new Uint8Array(12));
      var nameBytes=new TextEncoder().encode(file.name);
      derive(pass,salt).then(function(key){
        return file.arrayBuffer().then(function(buf){
          return crypto.subtle.encrypt({name:"AES-GCM",iv:iv},key,buf);
        });
      }).then(function(cipher){
        var head=new Uint8Array(4+16+12+2+nameBytes.length);
        head.set([0x55,0x54,0x4C,0x58],0);head.set(salt,4);head.set(iv,20);
        head[32]=nameBytes.length>>8;head[33]=nameBytes.length&255;
        head.set(nameBytes,34);
        downloadBlob(new Blob([head,new Uint8Array(cipher)]),file.name+".utilixenc");
        showMsg(ws,B("شُفّر الملف وتنزيله","File encrypted and downloaded"),"ok");
      }).catch(function(e){showMsg(ws,String(e&&e.message||e),"err");});
    });
    onAct(ws,"dec",function(){
      var pass=F(ws,"pass").value;
      if(!file||!pass){showMsg(ws,B("اختر الملف المشفّر واكتب كلمة المرور",
        "Pick the encrypted file and enter the password"),"err");return;}
      file.arrayBuffer().then(function(buf){
        var bytes=new Uint8Array(buf);
        if(bytes.length<34||bytes[0]!==0x55||bytes[1]!==0x54)
          throw new Error(B("هذا ليس ملفاً مشفّراً بهذه الأداة",
            "This is not a file encrypted by this tool"));
        var salt=bytes.slice(4,20),iv=bytes.slice(20,32);
        var nameLen=(bytes[32]<<8)|bytes[33];
        var name=new TextDecoder().decode(bytes.slice(34,34+nameLen));
        return derive(pass,salt).then(function(key){
          return crypto.subtle.decrypt({name:"AES-GCM",iv:iv},key,
            bytes.slice(34+nameLen));
        }).then(function(plain){
          downloadBlob(new Blob([plain]),name||"utilix-decrypted");
          showMsg(ws,B("فُكّ التشفير وتنزيل ","Decrypted and downloaded ")+name,"ok");
        });
      }).catch(function(){
        showMsg(ws,B("فشل فك التشفير — كلمة المرور خاطئة غالباً",
          "Decryption failed — the password is probably wrong"),"err");
      });
    });
  }
};
IMPL["iban"]=ioTool({monoIn:true,monoOut:true,
  buttons:[["check",B("تحقق ونسّق","Validate & format"),true,function(v){
    var iban=v.replace(/\s+/g,"").toUpperCase();
    if(!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(iban))
      throw new Error(B("صيغة IBAN غير صحيحة","That is not an IBAN shape"));
    var rearranged=iban.slice(4)+iban.slice(0,4),num="";
    for(var i=0;i<rearranged.length;i++){
      var ch=rearranged[i];
      num+=/[A-Z]/.test(ch)?String(ch.charCodeAt(0)-55):ch;
    }
    var rem=0;
    for(var j=0;j<num.length;j+=7)rem=parseInt(String(rem)+num.slice(j,j+7),10)%97;
    var formatted=iban.replace(/(.{4})/g,"$1 ").trim();
    return {out:formatted+"\n"+B("الدولة: ","Country: ")+iban.slice(0,2)
      +"\n"+B("الطول: ","Length: ")+iban.length,
      msg:rem===1?B("IBAN صالح ✓","Valid IBAN ✓"):B("IBAN غير صالح — رقم التحقق لا يطابق","Invalid IBAN — check digits do not match"),
      err:rem!==1};
  }]]});
IMPL["luhn"]=ioTool({monoIn:true,monoOut:true,
  buttons:[["check",B("تحقق","Check"),true,function(v){
    var digits=v.replace(/[\s-]/g,"");
    if(!/^\d{12,19}$/.test(digits))
      throw new Error(B("اكتب رقماً من 12 إلى 19 خانة","Enter a 12–19 digit number"));
    function luhnSum(str){
      var sum=0,alt=false;
      for(var i=str.length-1;i>=0;i--){
        var d=parseInt(str[i],10);
        if(alt){d*=2;if(d>9)d-=9;}
        sum+=d;alt=!alt;
      }
      return sum;
    }
    var valid=luhnSum(digits)%10===0;
    var checkDigit=(10-(luhnSum(digits+"0")%10))%10;
    var brand=/^4/.test(digits)?"Visa":/^5[1-5]/.test(digits)?"Mastercard"
      :/^3[47]/.test(digits)?"Amex":/^6/.test(digits)?"Discover":"—";
    return {out:B("الشبكة المحتملة: ","Likely network: ")+brand
      +"\n"+B("خانة التحقق الصحيحة لهذا الرقم: ","Correct check digit: ")+checkDigit,
      msg:valid?B("الرقم صالح بخوارزمية Luhn ✓","Valid by Luhn ✓")
        :B("الرقم غير صالح بخوارزمية Luhn","Invalid by Luhn"),
      err:!valid};
  }]]});
IMPL["password-audit"]=ioTool({
  buttons:[["audit",B("دقّق كلمة المرور","Audit password"),true,function(v){
    var pw=v.trim();
    if(!pw)throw new Error(B("اكتب كلمة المرور أولاً","Type the password first"));
    var notes=[];
    if(pw.length<8)notes.push("✗ "+B("أقصر من 8 أحرف","Shorter than 8 characters"));
    else if(pw.length<12)notes.push("△ "+B("الطول مقبول، 12+ أفضل","Length is okay; 12+ is better"));
    else notes.push("✓ "+B("طول جيد","Good length"));
    if(!/[A-Z]/.test(pw))notes.push("✗ "+B("لا أحرف كبيرة","No uppercase letters"));
    if(!/[a-z]/.test(pw))notes.push("✗ "+B("لا أحرف صغيرة","No lowercase letters"));
    if(!/\d/.test(pw))notes.push("✗ "+B("لا أرقام","No digits"));
    if(!/[^A-Za-z0-9]/.test(pw))notes.push("△ "+B("لا رموز خاصة","No symbols"));
    if(/(.)\1\1/.test(pw))notes.push("✗ "+B("حرف مكرر ثلاث مرات أو أكثر","A character repeats 3+ times"));
    if(/012|123|234|345|456|567|678|789|abc|qwerty|asdf/i.test(pw))
      notes.push("✗ "+B("تسلسل لوحة مفاتيح أو أرقام متتالية","Keyboard or number sequence"));
    if(/password|admin|welcome|letmein|iloveyou|123456|utilix/i.test(pw))
      notes.push("✗ "+B("تحتوي كلمة شائعة يعرفها المهاجمون","Contains a common word attackers try first"));
    if(/(19|20)\d\d/.test(pw))notes.push("△ "+B("تحتوي سنة — سهلة التخمين","Contains a year — easy to guess"));
    var bad=notes.filter(function(n){return n[0]==="✗";}).length;
    return {out:notes.join("\n"),
      msg:bad===0?B("لا أنماط ضعيفة واضحة","No obvious weak patterns")
        :bad+" "+B("نمطاً ضعيفاً يستحق الإصلاح","weak patterns worth fixing"),
      err:bad>0};
  }]]});
IMPL["api-key"]={
  html:function(s){
    return '<div class="field-3">'
      +textHTML(s,"prefix",B("البادئة","Prefix"),"sk_live_")
      +rangeHTML(s,"len",B("الطول","Length"),16,64,32)
      +rangeHTML(s,"count",B("العدد","Count"),1,20,5)+'</div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="gen">'
      +t("generate")+'</button>'
      +'<button class="btn" data-tact="copy-out">'+ICONS.copy+t("copy")+'</button></div>'
      +'<div style="margin-top:14px">'+taHTML(s,"out",B("المفاتيح","Keys"),true)+'</div>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    var alphabet="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    function gen(){
      var keys=[];
      for(var k=0;k<(s.count||5);k++){
        var bytes=new Uint8Array(s.len||32);crypto.getRandomValues(bytes);
        var body="";
        for(var i=0;i<bytes.length;i++)body+=alphabet[bytes[i]%alphabet.length];
        keys.push(F(ws,"prefix").value+body);
      }
      F(ws,"out").value=keys.join("\n");s.out=F(ws,"out").value;
    }
    onAct(ws,"gen",gen);
    onAct(ws,"copy-out",function(){copyText(F(ws,"out").value);});
    gen();
  }
};
/* ---- Media ---- */
IMPL["audio-info"]={
  html:function(s){
    return dropHTML("file","audio/*")+'<div id="ai-area"></div>'
      +'<div class="kv" id="ai-out"></div>'+msgHTML();
  },
  bind:function(s,ws){
    bindDrop(ws,function(fs){
      var f=fs[0],ctx=getAudio();
      if(!ctx){showMsg(ws,B("المتصفح لا يدعم الصوت هنا","Audio is not supported here"),"err");return;}
      var url=URL.createObjectURL(f);
      $("#ai-area",ws).innerHTML='<audio controls src="'+url
        +'" style="width:100%;margin-top:14px"></audio>';
      f.arrayBuffer().then(function(buf){return ctx.decodeAudioData(buf);})
      .then(function(decoded){
        var rows=[
          [B("الملف","File"),f.name],
          [B("المدة","Duration"),fmtNum(decoded.duration,2)+" "+B("ثانية","s")],
          [B("القنوات","Channels"),String(decoded.numberOfChannels)],
          [B("معدل العينات","Sample rate"),decoded.sampleRate+" Hz"],
          [B("الحجم","Size"),fmtSize(f.size)],
          [B("معدل البت التقريبي","Approx. bitrate"),
            fmtNum(f.size*8/decoded.duration/1000,0)+" kbps"]
        ];
        $("#ai-out",ws).innerHTML=rows.map(function(r){
          return '<button type="button" data-copy="'+esc(r[1])+'"><span class="k">'
            +esc(r[0])+'</span><span class="v">'+esc(r[1])+'</span></button>';
        }).join("");
        kvCopyBind(ws);showMsg(ws,"","");
      }).catch(function(){
        showMsg(ws,B("تعذّرت قراءة هذا الملف الصوتي","Could not decode that audio file"),"err");
      });
    });
  }
};
IMPL["video-info"]={
  html:function(s){
    return dropHTML("file","video/*")+'<div id="vi-area"></div>'
      +'<div class="kv" id="vi-out"></div>'+msgHTML();
  },
  bind:function(s,ws){
    bindDrop(ws,function(fs){
      var f=fs[0],url=URL.createObjectURL(f);
      $("#vi-area",ws).innerHTML='<video controls src="'+url
        +'" style="width:100%;max-height:360px;margin-top:14px;border-radius:14px;background:#000"></video>';
      var video=$("video",ws);
      video.addEventListener("loadedmetadata",function(){
        var g=gcd2(video.videoWidth,video.videoHeight)||1;
        var rows=[
          [B("الملف","File"),f.name],
          [B("الأبعاد","Dimensions"),video.videoWidth+"×"+video.videoHeight],
          [B("نسبة العرض","Aspect ratio"),(video.videoWidth/g)+":"+(video.videoHeight/g)],
          [B("المدة","Duration"),fmtNum(video.duration,2)+" "+B("ثانية","s")],
          [B("الحجم","Size"),fmtSize(f.size)],
          [B("معدل البت التقريبي","Approx. bitrate"),
            video.duration?fmtNum(f.size*8/video.duration/1e6,2)+" Mbps":"—"]
        ];
        $("#vi-out",ws).innerHTML=rows.map(function(r){
          return '<button type="button" data-copy="'+esc(r[1])+'"><span class="k">'
            +esc(r[0])+'</span><span class="v">'+esc(r[1])+'</span></button>';
        }).join("");
        kvCopyBind(ws);showMsg(ws,"","");
      });
      video.addEventListener("error",function(){
        showMsg(ws,B("تعذّرت قراءة هذا الفيديو في المتصفح","This browser could not read that video"),"err");
      });
    });
  }
};
IMPL["bpm-delay"]=calcTool(
  function(s){return numHTML(s,"bpm","BPM",120,"0.5");},
  [["st-quarter",B("ربع نغمة","Quarter note")],["st-eighth",B("ثمن نغمة","Eighth note")],
   ["st-dotted",B("ثمن منقوط","Dotted eighth")],["st-sixteenth",B("سدس عشر","Sixteenth")]],
  function(s,ws){
    var bpm=numVal(ws,"bpm")||0;
    var q=bpm>0?60000/bpm:0;
    setTile(ws,"st-quarter",q?fmtNum(q,1)+" ms":"—");
    setTile(ws,"st-eighth",q?fmtNum(q/2,1)+" ms":"—");
    setTile(ws,"st-dotted",q?fmtNum(q*0.75,1)+" ms":"—");
    setTile(ws,"st-sixteenth",q?fmtNum(q/4,1)+" ms":"—");
  });
IMPL["chord-notes"]={
  html:function(s){
    var roots=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];
    return '<div class="field-2">'
      +selectHTML(s,"root",B("النغمة الأساسية","Root note"),
        roots.map(function(r){return [r,r];}))
      +selectHTML(s,"type",B("نوع الأكورد","Chord type"),[
        ["maj",B("كبير Major","Major")],["min",B("صغير Minor","Minor")],
        ["7",B("سابع Dominant 7","Dominant 7")],["maj7","Major 7"],
        ["min7","Minor 7"],["dim",B("ناقص Diminished","Diminished")],
        ["aug",B("زائد Augmented","Augmented")],["sus4","Sus4"]])
      +'</div><div class="big-result" id="chord-out" style="text-align:center;padding:18px 0;direction:ltr"></div>'
      +'<div class="btn-row" style="justify-content:center">'
      +'<button class="btn primary" data-tact="play">'+ICONS.play+B("اسمع الأكورد","Play chord")+'</button></div>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    var names=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];
    var intervals={maj:[0,4,7],min:[0,3,7],"7":[0,4,7,10],maj7:[0,4,7,11],
      min7:[0,3,7,10],dim:[0,3,6],aug:[0,4,8],sus4:[0,5,7]};
    function notes(){
      var root=names.indexOf(F(ws,"root").value);
      return intervals[F(ws,"type").value].map(function(iv){
        return {name:names[(root+iv)%12],midi:60+root+iv};
      });
    }
    function update(){
      s.root=F(ws,"root").value;s.type=F(ws,"type").value;
      $("#chord-out",ws).textContent=notes().map(function(n){return n.name;}).join(" · ");
    }
    $all("select",ws).forEach(function(el){el.addEventListener("change",update);});
    onAct(ws,"play",function(){
      var ctx=getAudio();if(!ctx)return;
      if(ctx.state==="suspended")ctx.resume();
      notes().forEach(function(n){
        var osc=ctx.createOscillator(),gain=ctx.createGain();
        osc.type="triangle";
        osc.frequency.value=440*Math.pow(2,(n.midi-69)/12);
        gain.gain.setValueAtTime(0.0001,ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.22,ctx.currentTime+0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001,ctx.currentTime+1.6);
        osc.connect(gain);gain.connect(ctx.destination);
        osc.start();osc.stop(ctx.currentTime+1.7);
      });
    });
    update();
  }
};
IMPL["piano"]={
  html:function(s){
    return '<p class="note">'+B("اضغط المفاتيح بالماوس أو اللمس، أو استخدم مفاتيح A–K وQ–U من لوحة المفاتيح.",
      "Tap the keys, or use A–K and Q–U on your keyboard.")+'</p>'
      +'<div id="piano-keys" dir="ltr" style="position:relative;display:flex;height:190px;'
      +'border:1.5px solid var(--line);border-radius:14px;overflow:hidden;background:#fff"></div>';
  },
  bind:function(s,ws){
    var names=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];
    var whiteCount=14,html="";
    var startMidi=60;
    var whites=[];
    for(var m=startMidi;m<startMidi+24;m++){
      if(names[m%12].indexOf("#")===-1)whites.push(m);
    }
    whites.forEach(function(midi){
      html+='<button type="button" data-midi="'+midi+'" aria-label="'+names[midi%12]
        +'" style="flex:1;background:#fff;border:0;border-inline-end:1px solid #ddd;'
        +'display:flex;align-items:flex-end;justify-content:center;padding-bottom:10px;'
        +'font-weight:700;color:#888;font-size:.78rem">'+names[midi%12]+'</button>';
    });
    $("#piano-keys",ws).innerHTML=html;
    var whiteIndex=0;
    for(var mm=startMidi;mm<startMidi+24;mm++){
      if(names[mm%12].indexOf("#")===-1){whiteIndex++;continue;}
      var left=(whiteIndex/whiteCount*100);
      var key=document.createElement("button");
      key.type="button";key.setAttribute("data-midi",mm);
      key.setAttribute("aria-label",names[mm%12]);
      key.style.cssText="position:absolute;top:0;height:58%;width:4.4%;left:calc("
        +left+"% - 2.2%);background:#17171c;border:0;border-radius:0 0 7px 7px;z-index:2";
      $("#piano-keys",ws).appendChild(key);
    }
    function play(midi,btn){
      var ctx=getAudio();if(!ctx)return;
      if(ctx.state==="suspended")ctx.resume();
      var osc=ctx.createOscillator(),gain=ctx.createGain();
      osc.type="triangle";
      osc.frequency.value=440*Math.pow(2,(midi-69)/12);
      gain.gain.setValueAtTime(0.0001,ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.3,ctx.currentTime+0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001,ctx.currentTime+1.4);
      osc.connect(gain);gain.connect(ctx.destination);
      osc.start();osc.stop(ctx.currentTime+1.5);
      if(btn){
        var old=btn.style.background;
        btn.style.background="var(--accent)";
        setTimeout(function(){btn.style.background=old;},220);
      }
    }
    $all("[data-midi]",ws).forEach(function(btn){
      btn.addEventListener("pointerdown",function(){
        play(parseInt(btn.getAttribute("data-midi"),10),btn);
      });
    });
    var keyMap={a:60,w:61,s:62,e:63,d:64,f:65,t:66,g:67,y:68,h:69,u:70,j:71,k:72,
      o:73,l:74,p:75,";":76};
    function onKey(e){
      if(e.metaKey||e.ctrlKey||e.altKey)return;
      var midi=keyMap[e.key.toLowerCase()];
      if(midi)play(midi,ws.querySelector('[data-midi="'+midi+'"]'));
    }
    document.addEventListener("keydown",onKey);
    cleanupFns.push(function(){document.removeEventListener("keydown",onKey);});
  }
};

