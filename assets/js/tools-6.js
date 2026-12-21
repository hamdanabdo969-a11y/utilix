/* Utilix — tool implementations (batch 6). Every IMPL entry is a real, working tool. */
"use strict";
/* ================= Batch 6 (tools 322–381) ================= */
function convTool(cfg){
  return imageTool({
    goLabel:cfg.goLabel,controls:cfg.controls,
    run:function(s,ws,img){
      var w=img.naturalWidth,h=img.naturalHeight;
      var c=document.createElement("canvas");c.width=w;c.height=h;
      var ctx=c.getContext("2d");ctx.drawImage(img,0,0);
      var src;
      try{src=ctx.getImageData(0,0,w,h);}
      catch(e){showMsg(ws,B("تعذّرت قراءة بكسلات الصورة","Could not read image pixels"),"err");return;}
      var out=ctx.createImageData(w,h);
      cfg.apply(s,ws,src.data,out.data,w,h);
      ctx.putImageData(out,0,0);
      canvasBlob(c,"image/png",1,function(b){
        if(b)showImageResult(ws,b,cfg.name);
      });
    }
  });
}
function convolve(src,out,w,h,kernel,div,offset,gray){
  for(var y=0;y<h;y++)for(var x=0;x<w;x++){
    var i=(y*w+x)*4;
    for(var ch=0;ch<3;ch++){
      var sum=0;
      for(var ky=-1;ky<=1;ky++)for(var kx=-1;kx<=1;kx++){
        var px=Math.min(w-1,Math.max(0,x+kx)),py=Math.min(h-1,Math.max(0,y+ky));
        sum+=src[(py*w+px)*4+ch]*kernel[(ky+1)*3+(kx+1)];
      }
      out[i+ch]=sum/div+(offset||0);
    }
    out[i+3]=src[i+3];
    if(gray){var g=0.299*out[i]+0.587*out[i+1]+0.114*out[i+2];
      out[i]=g;out[i+1]=g;out[i+2]=g;}
  }
}
IMPL["image-vignette"]=pixelTool({
  goLabel:BL("طبّق ونزّل","Apply & download"),name:"utilix-vignette.png",
  controls:function(s){return '<div style="margin-top:18px">'
    +rangeHTML(s,"amt",B("قوة التظليل","Vignette strength"),10,100,55,"%")+'</div>';},
  apply:function(s,ws,d){
    /* pixelTool gives no dimensions; approximate via square root is wrong,
       so this tool re-derives size from the preview image instead */
    var img=$("#img-area img",ws);
    var w=img?img.naturalWidth:0,h=img?img.naturalHeight:0;
    if(!w||w*h*4!==d.length)return;
    var strength=(s.amt==null?55:s.amt)/100;
    var cx=w/2,cy=h/2,maxDist=Math.sqrt(cx*cx+cy*cy);
    for(var y=0;y<h;y++)for(var x=0;x<w;x++){
      var dist=Math.sqrt((x-cx)*(x-cx)+(y-cy)*(y-cy))/maxDist;
      var f=1-strength*Math.pow(Math.max(0,dist-0.35)/0.65,2);
      var i=(y*w+x)*4;
      d[i]*=f;d[i+1]*=f;d[i+2]*=f;
    }
  }
});
IMPL["image-sharpen"]=convTool({
  goLabel:BL("زوّد الحدة ونزّل","Sharpen & download"),name:"utilix-sharpened.png",
  controls:function(s){return '<div style="margin-top:18px">'
    +rangeHTML(s,"amt",B("قوة الحدة","Sharpen amount"),1,10,5)+'</div>';},
  apply:function(s,ws,src,out,w,h){
    var a=(s.amt==null?5:s.amt)/2;
    convolve(src,out,w,h,[0,-a,0,-a,1+4*a,-a,0,-a,0],1,0,false);
  }
});
IMPL["image-emboss"]=convTool({
  goLabel:BL("انقش ونزّل","Emboss & download"),name:"utilix-embossed.png",
  apply:function(s,ws,src,out,w,h){
    convolve(src,out,w,h,[-2,-1,0,-1,1,1,0,1,2],1,128,true);
  }
});
IMPL["image-solarize"]=pixelTool({
  goLabel:BL("طبّق ونزّل","Solarize & download"),name:"utilix-solarized.png",
  controls:function(s){return '<div style="margin-top:18px">'
    +rangeHTML(s,"amt",B("عتبة الانعكاس","Inversion threshold"),0,255,128)+'</div>';},
  apply:function(s,ws,d){
    var th=s.amt==null?128:s.amt;
    for(var i=0;i<d.length;i+=4)for(var k=0;k<3;k++)
      if(d[i+k]>th)d[i+k]=255-d[i+k];
  }
});
IMPL["image-edges"]=convTool({
  goLabel:BL("اكشف الحواف ونزّل","Detect edges & download"),name:"utilix-edges.png",
  apply:function(s,ws,src,out,w,h){
    var gray=new Float32Array(w*h);
    for(var p=0;p<w*h;p++)
      gray[p]=0.299*src[p*4]+0.587*src[p*4+1]+0.114*src[p*4+2];
    for(var y=0;y<h;y++)for(var x=0;x<w;x++){
      function g(xx,yy){
        return gray[Math.min(h-1,Math.max(0,yy))*w+Math.min(w-1,Math.max(0,xx))];
      }
      var gx=-g(x-1,y-1)-2*g(x-1,y)-g(x-1,y+1)+g(x+1,y-1)+2*g(x+1,y)+g(x+1,y+1);
      var gy=-g(x-1,y-1)-2*g(x,y-1)-g(x+1,y-1)+g(x-1,y+1)+2*g(x,y+1)+g(x+1,y+1);
      var mag=Math.min(255,Math.sqrt(gx*gx+gy*gy));
      var i=(y*w+x)*4;
      out[i]=mag;out[i+1]=mag;out[i+2]=mag;out[i+3]=255;
    }
  }
});
IMPL["pdf-page-sizes"]=pdfSingleTool({
  goLabel:BL("اعرض المقاسات","Show sizes"),
  run:function(s,ws,doc,file,pageCount){
    var lines=doc.getPages().map(function(p,i){
      var size=p.getSize();
      var cm=function(v){return fmtNum(v*2.54/72,1);};
      return B("صفحة ","Page ")+(i+1)+": "+fmtNum(size.width,0)+"×"
        +fmtNum(size.height,0)+" pt · "+cm(size.width)+"×"+cm(size.height)+" cm";
    });
    $("#pdf-extra",ws).innerHTML='<div style="margin-top:14px">'
      +taHTML(s,"out",B("مقاسات الصفحات","Page sizes"),true)+'</div>';
    var out=F(ws,"out");out.value=lines.join("\n");s.out=out.value;
    return {msg:pageCount+" "+B("صفحة","pages")};
  }
});
IMPL["pdf-clear-metadata"]=pdfSingleTool({
  goLabel:BL("امسح ونزّل","Clear & download"),
  run:function(s,ws,doc){
    doc.setTitle("");doc.setAuthor("");doc.setSubject("");
    doc.setKeywords([]);doc.setProducer("Utilix");doc.setCreator("Utilix");
    return doc.save().then(function(bytes){return {bytes:bytes,
      name:"utilix-clean-metadata.pdf",
      msg:B("مُسحت البيانات الوصفية ونُزّل الملف","Metadata cleared and downloaded")};});
  }
});
IMPL["pdf-shuffle"]=pdfSingleTool({
  goLabel:BL("اخلط ونزّل","Shuffle & download"),
  run:function(s,ws,doc,file,pageCount){
    if(pageCount<2)return {msg:B("الملف صفحة واحدة، لا شيء لخلطه","One page only — nothing to shuffle"),err:true};
    return PDFLib.PDFDocument.create().then(function(out){
      var order=doc.getPageIndices();
      for(var i=order.length-1;i>0;i--){
        var j=randBelow(i+1),tmp=order[i];order[i]=order[j];order[j]=tmp;
      }
      return out.copyPages(doc,order).then(function(pages){
        pages.forEach(function(p){out.addPage(p);});
        return out.save();
      }).then(function(bytes){return {bytes:bytes,name:"utilix-shuffled.pdf",
        msg:B("خُلط ترتيب ","Shuffled ")+pageCount+B(" صفحة"," pages")};});
    });
  }
});
IMPL["pdf-attach-file"]=pdfSingleTool({
  goLabel:BL("أرفق ونزّل","Attach & download"),
  controls:function(s){return '<div style="margin-top:16px">'
    +'<label class="flabel" for="f-attach">'
    +B("الملف المراد إرفاقه داخل PDF","File to attach inside the PDF")+'</label>'
    +'<input class="ti" type="file" id="f-attach"></div>';},
  run:function(s,ws,doc){
    var input=F(ws,"attach");
    if(!input.files.length)
      return {msg:B("اختر ملفاً لإرفاقه أولاً","Choose a file to attach first"),err:true};
    var f=input.files[0];
    return f.arrayBuffer().then(function(buf){
      return doc.attach(new Uint8Array(buf),f.name,{
        mimeType:f.type||"application/octet-stream",
        description:B("مرفق عبر Utilix","Attached with Utilix")});
    }).then(function(){return doc.save();})
    .then(function(bytes){return {bytes:bytes,name:"utilix-with-attachment.pdf",
      msg:B("أُرفق ","Attached ")+f.name+B(" داخل PDF"," inside the PDF")};});
  }
});
IMPL["pdf-pages-zip"]=pdfSingleTool({
  goLabel:BL("قسّم ونزّل ZIP","Split & download ZIP"),
  run:function(s,ws,doc,file,pageCount){
    if(!window.JSZip){showMsg(ws,t("libMissing"),"err");return null;}
    var zip=new JSZip(),chain=Promise.resolve();
    doc.getPageIndices().forEach(function(idx){
      chain=chain.then(function(){
        return PDFLib.PDFDocument.create().then(function(single){
          return single.copyPages(doc,[idx]).then(function(pages){
            single.addPage(pages[0]);
            return single.save();
          });
        }).then(function(bytes){
          zip.file("page-"+(idx+1)+".pdf",bytes);
        });
      });
    });
    return chain.then(function(){
      return zip.generateAsync({type:"blob"});
    }).then(function(blob){
      downloadBlob(blob,"utilix-pdf-pages.zip");
      return {msg:pageCount+" "+B("ملف صفحة داخل ZIP","page files inside the ZIP")};
    });
  }
});
function sortKeysDeep(v){
  if(Array.isArray(v))return v.map(sortKeysDeep);
  if(v&&typeof v==="object"){
    var o={};
    Object.keys(v).sort().forEach(function(k){o[k]=sortKeysDeep(v[k]);});
    return o;
  }
  return v;
}
IMPL["json-sort-keys"]=ioTool({
  monoIn:true,monoOut:true,ph:'{"b":1,"a":{"d":4,"c":3}}',
  buttons:[["go",BL("رتّب المفاتيح","Sort keys"),true,function(v){
    var data;
    try{data=JSON.parse(v);}catch(e){
      return {msg:B("JSON غير صالح: ","Invalid JSON: ")+e.message,err:true};}
    return {out:JSON.stringify(sortKeysDeep(data),null,2),
      msg:B("رُتّبت المفاتيح أبجدياً","Keys sorted alphabetically")};
  }]]
});
IMPL["json-merge"]=ioTool({
  monoIn:true,monoOut:true,
  inLabel:BL("JSON الأول","First JSON"),
  ph:'{"name":"Abdo"}',
  extra:function(s){return '<div style="margin-top:14px">'
    +taHTML(s,"second",B("JSON الثاني","Second JSON"),true,'{"age":28}')+'</div>';},
  buttons:[["go",BL("ادمج","Merge"),true,function(v,s,ws){
    var a,b;
    try{a=JSON.parse(v);}catch(e){
      return {msg:B("الأول غير صالح: ","First is invalid: ")+e.message,err:true};}
    try{b=JSON.parse(F(ws,"second").value);}catch(e){
      return {msg:B("الثاني غير صالح: ","Second is invalid: ")+e.message,err:true};}
    var merged;
    if(Array.isArray(a)&&Array.isArray(b))merged=a.concat(b);
    else if(a&&b&&typeof a==="object"&&typeof b==="object"
      &&!Array.isArray(a)&&!Array.isArray(b)){
      merged={};
      Object.keys(a).forEach(function(k){merged[k]=a[k];});
      Object.keys(b).forEach(function(k){merged[k]=b[k];});
    }else return {msg:B("يجب أن يكون الاثنان كائنين أو مصفوفتين",
      "Both must be objects or both arrays"),err:true};
    return {out:JSON.stringify(merged,null,2),
      msg:B("تم الدمج — الثاني يطغى عند تكرار المفتاح",
        "Merged — second wins on duplicate keys")};
  }]]
});
IMPL["json-unflatten"]=ioTool({
  monoIn:true,monoOut:true,ph:'{"user.name":"Abdo","user.age":28}',
  buttons:[["go",BL("فك التسطيح","Unflatten"),true,function(v){
    var data;
    try{data=JSON.parse(v);}catch(e){
      return {msg:B("JSON غير صالح: ","Invalid JSON: ")+e.message,err:true};}
    if(!data||typeof data!=="object"||Array.isArray(data))
      return {msg:B("يجب أن يكون كائناً بمفاتيح منقطة",
        "Must be an object with dotted keys"),err:true};
    var out={};
    Object.keys(data).forEach(function(key){
      var parts=key.split("."),node=out;
      for(var i=0;i<parts.length-1;i++){
        if(!node[parts[i]]||typeof node[parts[i]]!=="object")
          node[parts[i]]=/^\d+$/.test(parts[i+1])?[]:{};
        node=node[parts[i]];
      }
      node[parts[parts.length-1]]=data[key];
    });
    return {out:JSON.stringify(out,null,2),
      msg:Object.keys(data).length+" "+B("مفتاح","keys")};
  }]]
});
IMPL["csv-split-column"]=ioTool({
  monoIn:true,monoOut:true,ph:"name,city-country\nAbdo,Tartous-Syria",
  extra:function(s){return '<div class="field-2" style="margin-top:14px">'
    +numHTML(s,"col",B("رقم العمود (يبدأ من 1)","Column number (from 1)"),2,1)
    +textHTML(s,"sep",B("الفاصل","Separator"),"-",true)+'</div>';},
  buttons:[["go",BL("قسّم العمود","Split column"),true,function(v,s,ws){
    var rows=parseCSV(v);
    if(rows.length<1)return {msg:B("الصق بيانات CSV أولاً","Paste CSV data first"),err:true};
    var col=(parseInt(F(ws,"col").value,10)||1)-1;
    var sep=F(ws,"sep").value;
    if(!sep)return {msg:B("اكتب فاصلاً","Enter a separator"),err:true};
    var out=rows.map(function(r){
      var cell=r[col]==null?"":r[col];
      var at=cell.indexOf(sep);
      var left=at===-1?cell:cell.slice(0,at);
      var right=at===-1?"":cell.slice(at+sep.length);
      return r.slice(0,col).concat([left,right],r.slice(col+1));
    });
    return {out:rowsToCSV(out),msg:out.length+" "+B("سطر","rows")};
  }]]
});
IMPL["csv-to-html"]=ioTool({
  monoIn:true,monoOut:true,ph:"name,age\nAbdo,28",
  buttons:[["go",BL("حوّل إلى HTML","Convert to HTML"),true,function(v){
    var rows=parseCSV(v);
    if(rows.length<1)return {msg:B("الصق بيانات CSV أولاً","Paste CSV data first"),err:true};
    var head=rows[0],body=rows.slice(1);
    var html="<table>\n  <thead>\n    <tr>"
      +head.map(function(c){return "<th>"+esc(c)+"</th>";}).join("")
      +"</tr>\n  </thead>\n  <tbody>\n"
      +body.map(function(r){
        return "    <tr>"+r.map(function(c){
          return "<td>"+esc(c)+"</td>";}).join("")+"</tr>";
      }).join("\n")
      +"\n  </tbody>\n</table>";
    return {out:html,msg:body.length+" "+B("سطر بيانات","data rows")};
  }]]
});
var B32_ALPHABET="ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
IMPL["base32-codec"]=ioTool({
  monoIn:true,monoOut:true,
  buttons:[
    ["enc",BL("رمّز Base32","Encode Base32"),true,function(v){
      var bytes=new TextEncoder().encode(v),out="",bits=0,val=0;
      bytes.forEach(function(b){
        val=(val<<8)|b;bits+=8;
        while(bits>=5){out+=B32_ALPHABET[(val>>>(bits-5))&31];bits-=5;}
      });
      if(bits>0)out+=B32_ALPHABET[(val<<(5-bits))&31];
      while(out.length%8)out+="=";
      return {out:out,msg:bytes.length+" "+B("بايت","bytes")};
    }],
    ["dec",BL("فك Base32","Decode Base32"),false,function(v){
      var clean=v.toUpperCase().replace(/[^A-Z2-7]/g,"");
      if(!clean)return {msg:B("لا توجد رموز Base32 صالحة","No valid Base32 symbols"),err:true};
      var bytes=[],bits=0,val=0;
      for(var i=0;i<clean.length;i++){
        val=(val<<5)|B32_ALPHABET.indexOf(clean[i]);bits+=5;
        if(bits>=8){bytes.push((val>>>(bits-8))&255);bits-=8;}
      }
      try{
        return {out:new TextDecoder("utf-8",{fatal:true})
          .decode(new Uint8Array(bytes)),
          msg:bytes.length+" "+B("بايت","bytes")};
      }catch(e){
        return {msg:B("النتيجة ليست نص UTF-8 صالحاً","Result is not valid UTF-8 text"),err:true};
      }
    }]]
});
IMPL["cron-explain"]=ioTool({
  monoIn:true,ph:"30 9 * * 1-5",
  buttons:[["go",BL("اشرح التعبير","Explain expression"),true,function(v){
    var f=v.trim().split(/\s+/);
    if(f.length!==5)return {msg:B("تعبير Cron يحتاج 5 خانات: دقيقة ساعة يوم شهر يوم-أسبوع",
      "Cron needs 5 fields: minute hour day month weekday"),err:true};
    var namesAr=["الدقيقة","الساعة","يوم الشهر","الشهر","يوم الأسبوع"];
    var namesEn=["minute","hour","day of month","month","weekday"];
    var daysAr=["الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"];
    var daysEn=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
    function describe(part,idx){
      var label=state.lang==="ar"?namesAr[idx]:namesEn[idx];
      if(part==="*")return label+": "+B("كل قيمة","every value");
      var step=/^\*\/(\d+)$/.exec(part);
      if(step)return label+": "+B("كل ","every ")+step[1];
      if(idx===4&&/^\d$/.test(part)){
        var d=parseInt(part,10)%7;
        return label+": "+(state.lang==="ar"?daysAr[d]:daysEn[d]);
      }
      if(idx===4&&/^\d-\d$/.test(part)){
        var a=parseInt(part[0],10)%7,b=parseInt(part[2],10)%7;
        return label+": "+(state.lang==="ar"
          ?daysAr[a]+" إلى "+daysAr[b]:daysEn[a]+" to "+daysEn[b]);
      }
      return label+": "+part.replace(/,/g,B(" و",", "))
        .replace(/-/g,B(" إلى "," to "));
    }
    var lines=f.map(describe);
    var summary="";
    if(/^\d+$/.test(f[0])&&/^\d+$/.test(f[1])){
      var hh=String(parseInt(f[1],10)).padStart(2,"0");
      var mm=String(parseInt(f[0],10)).padStart(2,"0");
      summary=B("يعمل الساعة ","Runs at ")+hh+":"+mm+"\n";
    }
    return {out:summary+lines.join("\n"),
      msg:B("خمس خانات: دقيقة، ساعة، يوم، شهر، يوم أسبوع",
        "Five fields: minute, hour, day, month, weekday")};
  }]]
});
IMPL["uuid-validator"]=ioTool({
  monoIn:true,monoOut:true,
  ph:"550e8400-e29b-41d4-a716-446655440000",
  buttons:[["go",BL("تحقق","Validate"),true,function(v){
    var u=v.trim().toLowerCase();
    var m=/^([0-9a-f]{8})-([0-9a-f]{4})-([0-9a-f]{4})-([0-9a-f]{4})-([0-9a-f]{12})$/.exec(u);
    if(!m)return {out:B("غير صالح — الصيغة يجب أن تكون 8-4-4-4-12 خانة ست عشرية",
      "Invalid — format must be 8-4-4-4-12 hex digits"),
      msg:B("UUID غير صالح","Invalid UUID"),err:true};
    var version=m[3][0];
    var variant=m[4][0];
    var variantName=/[89ab]/.test(variant)
      ?B("RFC 4122 (القياسي)","RFC 4122 (standard)")
      :variant<"8"?B("NCS (قديم)","NCS (legacy)")
      :B("محجوز","Reserved");
    var lines=[
      B("صالح ✓","Valid ✓"),
      B("الإصدار: ","Version: ")+version
        +(version==="4"?B(" (عشوائي)"," (random)")
          :version==="1"?B(" (زمني)"," (time-based)"):""),
      B("النوع: ","Variant: ")+variantName,
      B("بدون شرطات: ","Without dashes: ")+u.replace(/-/g,"")
    ];
    return {out:lines.join("\n"),msg:"UUID v"+version};
  }]]
});
IMPL["ipv4-converter"]=ioTool({
  monoIn:true,monoOut:true,ph:"192.168.1.1",
  buttons:[["go",BL("حوّل العنوان","Convert address"),true,function(v){
    var t=v.trim(),num=null;
    var parts=t.split(".");
    if(parts.length===4&&parts.every(function(p){
        return /^\d+$/.test(p)&&parseInt(p,10)<=255;})){
      num=parts.reduce(function(acc,p){return acc*256+parseInt(p,10);},0);
    }else if(/^\d+$/.test(t)&&Number(t)<=4294967295){
      num=Number(t);
    }
    if(num===null)return {msg:B("اكتب عنوان IPv4 مثل 192.168.1.1 أو رقماً عشرياً",
      "Enter an IPv4 like 192.168.1.1 or a decimal number"),err:true};
    var octets=[24,16,8,0].map(function(sh){
      return Math.floor(num/Math.pow(2,sh))%256;});
    var lines=[
      "IPv4: "+octets.join("."),
      B("عشري: ","Decimal: ")+num,
      B("ست عشري: ","Hex: 0x")+num.toString(16).toUpperCase().padStart(8,"0"),
      B("ثنائي: ","Binary: ")+octets.map(function(o){
        return o.toString(2).padStart(8,"0");}).join(".")
    ];
    return {out:lines.join("\n"),msg:octets.join(".")};
  }]]
});
IMPL["js-to-json"]=ioTool({
  monoIn:true,monoOut:true,ph:"{name: 'Abdo', age: 28, tags: ['a',],}",
  buttons:[["go",BL("حوّل إلى JSON","Convert to JSON"),true,function(v){
    var out="",i=0,n=v.length;
    function isIdStart(c){return /[A-Za-z_$]/.test(c);}
    function isId(c){return /[A-Za-z0-9_$]/.test(c);}
    while(i<n){
      var c=v[i];
      if(c==="'"||c==='"'||c==="`"){
        var q=c,j=i+1,str="";
        while(j<n&&v[j]!==q){
          if(v[j]==="\\"&&j+1<n){str+=v[j]+v[j+1];j+=2;}
          else{str+=v[j];j++;}
        }
        out+=JSON.stringify(str.replace(/\\'/g,"'").replace(/\\"/g,'"'));
        i=j+1;
      }else if(isIdStart(c)){
        var k=i;
        while(k<n&&isId(v[k]))k++;
        var word=v.slice(i,k);
        var rest=v.slice(k).replace(/^\s+/,"");
        if(rest[0]===":"&&word!=="true"&&word!=="false"&&word!=="null")
          out+=JSON.stringify(word);
        else out+=word;
        i=k;
      }else if(c===","){
        var after=v.slice(i+1).replace(/^\s+/,"");
        if(after[0]!=="}"&&after[0]!=="]")out+=",";
        i++;
      }else{out+=c;i++;}
    }
    try{
      var data=JSON.parse(out);
      return {out:JSON.stringify(data,null,2),
        msg:B("JSON صالح الآن","Valid JSON now")};
    }catch(e){
      return {out:out,msg:B("حوّلت ما أمكن لكن بقي خطأ: ",
        "Converted what I could; still an error: ")+e.message,err:true};
    }
  }]]
});
IMPL["rot13-atbash"]=ioTool({
  buttons:[
    ["rot",BL("ROT13","ROT13"),true,function(v){
      return v.replace(/[A-Za-z]/g,function(c){
        var base=c<="Z"?65:97;
        return String.fromCharCode((c.charCodeAt(0)-base+13)%26+base);
      });
    }],
    ["atb",BL("Atbash","Atbash"),false,function(v){
      return v.replace(/[A-Za-z]/g,function(c){
        var base=c<="Z"?65:97;
        return String.fromCharCode(base+25-(c.charCodeAt(0)-base));
      });
    }]]
});
IMPL["vigenere"]=ioTool({
  extra:function(s){return '<div style="margin-top:14px;max-width:340px">'
    +textHTML(s,"key",B("مفتاح الكلمة (إنجليزي)","Keyword (English letters)"),"key",true)
    +'</div>';},
  buttons:[
    ["enc",BL("شفّر","Encrypt"),true,function(v,s,ws){
      return vigenereRun(v,F(ws,"key").value,1);}],
    ["dec",BL("فك التشفير","Decrypt"),false,function(v,s,ws){
      return vigenereRun(v,F(ws,"key").value,-1);}]]
});
function vigenereRun(text,key,dir){
  var k=key.toLowerCase().replace(/[^a-z]/g,"");
  if(!k)return {msg:B("اكتب مفتاحاً من أحرف إنجليزية",
    "Enter a keyword of English letters"),err:true};
  var ki=0;
  var out=text.replace(/[A-Za-z]/g,function(c){
    var base=c<="Z"?65:97;
    var shift=(k.charCodeAt(ki%k.length)-97)*dir;
    ki++;
    return String.fromCharCode(
      ((c.charCodeAt(0)-base+shift)%26+26)%26+base);
  });
  return {out:out,msg:B("المفتاح: ","Key: ")+k};
}
IMPL["caesar-brute"]=ioTool({
  monoOut:true,ph:"Khoor zruog",
  buttons:[["go",BL("جرّب كل الإزاحات","Try all shifts"),true,function(v){
    if(!/[A-Za-z]/.test(v))
      return {msg:B("النص يحتاج أحرفاً إنجليزية","Text needs English letters"),err:true};
    var lines=[];
    for(var shift=1;shift<=25;shift++){
      var decoded=v.replace(/[A-Za-z]/g,function(c){
        var base=c<="Z"?65:97;
        return String.fromCharCode(
          ((c.charCodeAt(0)-base-shift)%26+26)%26+base);
      });
      lines.push(B("إزاحة ","Shift ")+shift+": "+decoded);
    }
    return {out:lines.join("\n"),
      msg:B("ابحث عن السطر المقروء","Look for the readable line")};
  }]]
});
IMPL["pig-latin"]=ioTool({
  ph:"Hello world, this is a test",
  buttons:[["go",BL("حوّل","Convert"),true,function(v){
    var out=v.replace(/[A-Za-z]+/g,function(word){
      var lower=word.toLowerCase();
      var m=/^([^aeiou]*)(.*)$/.exec(lower);
      var result=m[1]===""?lower+"way":m[2]+m[1]+"ay";
      if(word[0]>="A"&&word[0]<="Z")
        result=result[0].toUpperCase()+result.slice(1);
      return result;
    });
    return {out:out,msg:B("Pig Latin جاهزة","Pig Latin ready")};
  }]]
});
IMPL["shuffle-text"]=ioTool({
  buttons:[
    ["words",BL("اخلط الكلمات","Shuffle words"),true,function(v){
      var words=v.split(/\s+/).filter(Boolean);
      shuffleArr(words);
      return {out:words.join(" "),msg:words.length+" "+B("كلمة","words")};
    }],
    ["lines",BL("اخلط الأسطر","Shuffle lines"),false,function(v){
      var lines=v.split("\n").filter(function(l){return l.trim()!=="";});
      shuffleArr(lines);
      return {out:lines.join("\n"),msg:lines.length+" "+B("سطر","lines")};
    }]]
});
function shuffleArr(a){
  for(var i=a.length-1;i>0;i--){
    var j=randBelow(i+1),tmp=a[i];a[i]=a[j];a[j]=tmp;
  }
  return a;
}
function colorFieldHTML(s,key,label,def){
  var v=s[key]||def;
  return '<div><label class="flabel" for="f-'+key+'">'+label+'</label>'
    +'<input type="color" id="f-'+key+'" value="'+esc(v)
    +'" style="width:100%;height:44px;border:1px solid var(--border);'
    +'border-radius:10px;background:var(--surface);cursor:pointer"></div>';
}
IMPL["css-scrollbar"]={
  html:function(s){
    return '<div class="field-2">'
      +colorFieldHTML(s,"thumb",B("لون المقبض","Thumb colour"),"#4f46e5")
      +colorFieldHTML(s,"track",B("لون المسار","Track colour"),"#e4e4dc")
      +numHTML(s,"width",B("العرض (px)","Width (px)"),10,1)
      +numHTML(s,"radius",B("استدارة الزوايا (px)","Corner radius (px)"),8,1)
      +'</div>'
      +'<div style="margin-top:16px">'+taHTML(s,"out","CSS",true)+'</div>'
      +'<div class="btn-row"><button class="btn" data-tact="copy-out">'
      +ICONS.copy+t("copy")+'</button></div>'+msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function update(){
      var thumb=F(ws,"thumb").value,track=F(ws,"track").value;
      var w=Math.max(2,parseInt(F(ws,"width").value,10)||10);
      var r=Math.max(0,parseInt(F(ws,"radius").value,10)||0);
      s.thumb=thumb;s.track=track;
      var css="::-webkit-scrollbar { width: "+w+"px; height: "+w+"px; }\n"
        +"::-webkit-scrollbar-track { background: "+track+"; }\n"
        +"::-webkit-scrollbar-thumb { background: "+thumb
        +"; border-radius: "+r+"px; }\n"
        +"* { scrollbar-width: thin; scrollbar-color: "+thumb+" "+track+"; }";
      var out=F(ws,"out");out.value=css;s.out=css;
    }
    $all("input",ws).forEach(function(el){
      el.addEventListener("input",update);});
    onAct(ws,"copy-out",function(){copyText(F(ws,"out").value);});
    update();
  }
};
IMPL["css-text-gradient"]={
  html:function(s){
    return '<div class="field-2">'
      +colorFieldHTML(s,"c1",B("اللون الأول","First colour"),"#4f46e5")
      +colorFieldHTML(s,"c2",B("اللون الثاني","Second colour"),"#0d9488")
      +numHTML(s,"angle",B("الزاوية (°)","Angle (°)"),90,5)
      +textHTML(s,"preview",B("نص المعاينة","Preview text"),"Utilix")
      +'</div>'
      +'<div id="tg-preview" style="font-size:44px;font-weight:800;'
      +'text-align:center;margin:20px 0"></div>'
      +taHTML(s,"out","CSS",true)
      +'<div class="btn-row"><button class="btn" data-tact="copy-out">'
      +ICONS.copy+t("copy")+'</button></div>'+msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function update(){
      var c1=F(ws,"c1").value,c2=F(ws,"c2").value;
      var angle=parseInt(F(ws,"angle").value,10)||0;
      s.c1=c1;s.c2=c2;
      var grad="linear-gradient("+angle+"deg, "+c1+", "+c2+")";
      var prev=$("#tg-preview",ws);
      prev.textContent=F(ws,"preview").value||"Utilix";
      prev.style.background=grad;
      prev.style.webkitBackgroundClip="text";
      prev.style.backgroundClip="text";
      prev.style.color="transparent";
      var css=".gradient-text {\n  background: "+grad+";\n"
        +"  -webkit-background-clip: text;\n  background-clip: text;\n"
        +"  color: transparent;\n}";
      var out=F(ws,"out");out.value=css;s.out=css;
    }
    $all("input",ws).forEach(function(el){
      el.addEventListener("input",update);});
    onAct(ws,"copy-out",function(){copyText(F(ws,"out").value);});
    update();
  }
};
IMPL["svg-blob"]={
  html:function(s){
    return '<div class="field-2">'
      +colorFieldHTML(s,"fill",B("لون الشكل","Blob colour"),"#4f46e5")
      +numHTML(s,"points",B("عدد النقاط","Points"),7,1)
      +'</div>'
      +'<div id="blob-area" style="text-align:center;margin:18px 0"></div>'
      +taHTML(s,"out","SVG",true)
      +'<div class="btn-row"><button class="btn primary" data-tact="gen">'
      +ICONS.refresh+B("شكل جديد","New blob")+'</button>'
      +'<button class="btn" data-tact="copy-out">'+ICONS.copy+t("copy")
      +'</button></div>'+msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function gen(){
      var n=Math.min(14,Math.max(4,parseInt(F(ws,"points").value,10)||7));
      var fill=F(ws,"fill").value;s.fill=fill;
      var pts=[];
      for(var i=0;i<n;i++){
        var ang=(i/n)*Math.PI*2;
        var radius=62+randBelow(30);
        pts.push([100+radius*Math.cos(ang),100+radius*Math.sin(ang)]);
      }
      function mid(a,b){return [(a[0]+b[0])/2,(a[1]+b[1])/2];}
      var start=mid(pts[n-1],pts[0]);
      var d="M"+start[0].toFixed(1)+","+start[1].toFixed(1);
      for(var j=0;j<n;j++){
        var m=mid(pts[j],pts[(j+1)%n]);
        d+=" Q"+pts[j][0].toFixed(1)+","+pts[j][1].toFixed(1)
          +" "+m[0].toFixed(1)+","+m[1].toFixed(1);
      }
      d+=" Z";
      var svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">'
        +'<path d="'+d+'" fill="'+fill+'"/></svg>';
      $("#blob-area",ws).innerHTML=
        '<div style="width:220px;height:220px;margin:0 auto">'+svg+'</div>';
      var out=F(ws,"out");out.value=svg;s.out=svg;
    }
    onAct(ws,"gen",gen);
    onAct(ws,"copy-out",function(){copyText(F(ws,"out").value);});
    F(ws,"fill").addEventListener("input",gen);
    gen();
  }
};
IMPL["css-pattern"]={
  html:function(s){
    return '<div class="field-2">'
      +selectHTML(s,"kind",B("نوع النمط","Pattern type"),[
        ["dots",B("نقاط","Dots")],["stripes",B("خطوط مائلة","Diagonal stripes")],
        ["grid",B("شبكة","Grid")],["checker",B("مربعات شطرنج","Checkerboard")]])
      +colorFieldHTML(s,"fg",B("لون النمط","Pattern colour"),"#4f46e5")
      +colorFieldHTML(s,"bg",B("لون الخلفية","Background colour"),"#f7f7f2")
      +numHTML(s,"size",B("حجم التكرار (px)","Tile size (px)"),24,2)
      +'</div>'
      +'<div id="pat-preview" style="height:170px;border-radius:14px;'
      +'border:1px solid var(--border);margin:18px 0"></div>'
      +taHTML(s,"out","CSS",true)
      +'<div class="btn-row"><button class="btn" data-tact="copy-out">'
      +ICONS.copy+t("copy")+'</button></div>'+msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function update(){
      var kind=F(ws,"kind").value,fg=F(ws,"fg").value,bg=F(ws,"bg").value;
      var size=Math.max(6,parseInt(F(ws,"size").value,10)||24);
      s.kind=kind;s.fg=fg;s.bg=bg;
      var css;
      if(kind==="dots")
        css="background-color: "+bg+";\nbackground-image: radial-gradient("
          +fg+" 2px, transparent 2px);\nbackground-size: "+size+"px "+size+"px;";
      else if(kind==="stripes")
        css="background: repeating-linear-gradient(45deg, "+fg+" 0 6px, "
          +bg+" 6px "+size+"px);";
      else if(kind==="grid")
        css="background-color: "+bg+";\nbackground-image: "
          +"linear-gradient("+fg+" 1px, transparent 1px), "
          +"linear-gradient(90deg, "+fg+" 1px, transparent 1px);\n"
          +"background-size: "+size+"px "+size+"px;";
      else
        css="background: repeating-conic-gradient("+fg+" 0% 25%, "+bg
          +" 0% 50%) 0 0 / "+size+"px "+size+"px;";
      var prev=$("#pat-preview",ws);
      prev.style.cssText="height:170px;border-radius:14px;"
        +"border:1px solid var(--border);margin:18px 0;"+css;
      var out=F(ws,"out");out.value=css;s.out=css;
    }
    $all("input,select",ws).forEach(function(el){
      el.addEventListener("input",update);
      el.addEventListener("change",update);});
    onAct(ws,"copy-out",function(){copyText(F(ws,"out").value);});
    update();
  }
};
var TAILWIND_COLORS=[
["slate-500","#64748b"],["gray-500","#6b7280"],["zinc-500","#71717a"],
["neutral-500","#737373"],["stone-500","#78716c"],["red-500","#ef4444"],
["orange-500","#f97316"],["amber-500","#f59e0b"],["yellow-500","#eab308"],
["lime-500","#84cc16"],["green-500","#22c55e"],["emerald-500","#10b981"],
["teal-500","#14b8a6"],["cyan-500","#06b6d4"],["sky-500","#0ea5e9"],
["blue-500","#3b82f6"],["indigo-500","#6366f1"],["violet-500","#8b5cf6"],
["purple-500","#a855f7"],["fuchsia-500","#d946ef"],["pink-500","#ec4899"],
["rose-500","#f43f5e"],["red-700","#b91c1c"],["blue-700","#1d4ed8"],
["green-700","#15803d"],["indigo-600","#4f46e5"],["teal-600","#0d9488"],
["slate-900","#0f172a"],["gray-100","#f3f4f6"],["amber-100","#fef3c7"],
["emerald-100","#d1fae5"],["sky-100","#e0f2fe"],["rose-100","#ffe4e6"]];
IMPL["color-tailwind"]=ioTool({
  monoIn:true,monoOut:true,ph:"#4f46e5",
  buttons:[["go",BL("جد الأقرب","Find nearest"),true,function(v){
    var m=/^#?([0-9a-fA-F]{6})$/.exec(v.trim());
    if(!m)return {msg:B("اكتب لون HEX من 6 خانات مثل #4f46e5",
      "Enter a 6-digit HEX like #4f46e5"),err:true};
    var target=hexToRgb("#"+m[1]);
    var ranked=TAILWIND_COLORS.map(function(c){
      var rgb=hexToRgb(c[1]);
      var dist=Math.sqrt(
        Math.pow(rgb.r-target.r,2)+Math.pow(rgb.g-target.g,2)
        +Math.pow(rgb.b-target.b,2));
      return {name:c[0],hex:c[1],dist:dist};
    }).sort(function(a,b){return a.dist-b.dist;}).slice(0,5);
    var lines=ranked.map(function(c,i){
      return (i+1)+". "+c.name+"  "+c.hex
        +"  ("+B("المسافة ","distance ")+fmtNum(c.dist,0)+")";
    });
    return {out:lines.join("\n"),
      msg:B("الأقرب: ","Nearest: ")+ranked[0].name};
  }]]
});
function fileTextTool(cfg){
  return {
    html:function(s){
      return dropHTML("file",cfg.accept||"*/*")
        +'<div class="file-list" id="file-list"></div>'
        +(cfg.controls?cfg.controls(s):"")
        +'<div style="margin-top:14px">'
        +taHTML(s,"out",cfg.outLabel(),true)+'</div>'
        +'<div class="btn-row"><button class="btn" data-tact="copy-out">'
        +ICONS.copy+t("copy")+'</button>'
        +(cfg.download?'<button class="btn" data-tact="dl-out">'
          +ICONS.download+t("download")+'</button>':"")
        +'</div>'+msgHTML();
    },
    bind:function(s,ws){
      bindCommon(s,ws);
      bindDrop(ws,function(fs){
        var file=fs[0];
        $("#file-list",ws).innerHTML='<div class="file-item"><b>'
          +esc(file.name)+'</b><span>'+fmtSize(file.size)+'</span></div>';
        cfg.read(s,ws,file).then(function(res){
          var out=F(ws,"out");out.value=res.out;s.out=res.out;
          showMsg(ws,res.msg||"",res.err?"err":"ok");
        }).catch(function(e){
          showMsg(ws,B("تعذّرت قراءة الملف: ","Could not read file: ")
            +(e&&e.message||e),"err");
        });
      });
      onAct(ws,"copy-out",function(){copyText(F(ws,"out").value);});
      if(cfg.download)onAct(ws,"dl-out",function(){
        downloadText(F(ws,"out").value,cfg.download);});
    }
  };
}
IMPL["tar-viewer"]=fileTextTool({
  accept:".tar,application/x-tar",
  outLabel:BL("محتويات الأرشيف","Archive contents"),
  read:function(s,ws,file){
    return file.arrayBuffer().then(function(buf){
      var bytes=new Uint8Array(buf);
      function str(off,len){
        var out="";
        for(var i=0;i<len&&bytes[off+i];i++)out+=String.fromCharCode(bytes[off+i]);
        return out;
      }
      function octal(off,len){
        var t=str(off,len).trim();
        return t?parseInt(t,8)||0:0;
      }
      var lines=[],offset=0,count=0;
      while(offset+512<=bytes.length){
        var name=str(offset,100);
        if(!name)break;
        var prefix=str(offset+345,155);
        if(prefix)name=prefix+"/"+name;
        var size=octal(offset+124,12);
        var type=String.fromCharCode(bytes[offset+156]||48);
        lines.push((type==="5"?"[dir] ":"")+name
          +(type==="5"?"":"  ·  "+fmtSize(size)));
        count++;
        offset+=512+Math.ceil(size/512)*512;
      }
      if(!count)throw new Error(B("لا يبدو هذا ملف TAR صالحاً",
        "This does not look like a valid TAR file"));
      return {out:lines.join("\n"),
        msg:count+" "+B("عنصر في الأرشيف","entries in archive")};
    });
  }
});
IMPL["srt-to-text"]=fileTextTool({
  accept:".srt,text/plain",
  outLabel:BL("نص الحوار","Dialogue text"),
  download:"utilix-subtitles.txt",
  read:function(s,ws,file){
    return file.text().then(function(text){
      var blocks=text.replace(/\r/g,"").split(/\n\s*\n/);
      var lines=[];
      blocks.forEach(function(block){
        var parts=block.split("\n").filter(function(l){
          return l.trim()!==""&&!/^\d+$/.test(l.trim())
            &&l.indexOf("-->")===-1;
        });
        var joined=parts.join(" ").replace(/<[^>]+>/g,"").trim();
        if(joined)lines.push(joined);
      });
      if(!lines.length)throw new Error(B("لا يوجد حوار في هذا الملف",
        "No dialogue found in this file"));
      return {out:lines.join("\n"),
        msg:lines.length+" "+B("سطر حوار","dialogue lines")};
    });
  }
});
IMPL["text-file-analyzer"]=fileTextTool({
  accept:"text/*,.md,.csv,.json,.log",
  outLabel:BL("تحليل الملف","File analysis"),
  read:function(s,ws,file){
    return file.text().then(function(text){
      var lines=text.split("\n");
      var words=(text.match(/\S+/g)||[]).length;
      var longest=lines.reduce(function(a,l){
        return l.length>a.length?l:a;},"");
      var empty=lines.filter(function(l){return l.trim()==="";}).length;
      var out=[
        B("الملف: ","File: ")+file.name,
        B("الحجم: ","Size: ")+fmtSize(file.size),
        B("الأسطر: ","Lines: ")+lines.length,
        B("الأسطر الفارغة: ","Empty lines: ")+empty,
        B("الكلمات: ","Words: ")+words,
        B("الأحرف: ","Characters: ")+text.length,
        B("أطول سطر: ","Longest line: ")+longest.length
          +B(" حرفاً"," characters"),
        B("متوسط طول السطر: ","Average line length: ")
          +fmtNum(text.length/Math.max(1,lines.length),1)
      ].join("\n");
      return {out:out,msg:lines.length+" "+B("سطر","lines")};
    });
  }
});
IMPL["filename-cleaner"]=ioTool({
  monoOut:true,ph:"My Report (final) v2.PDF\nصورة العائلة 2024!!.jpg",
  buttons:[["go",BL("نظّف الأسماء","Clean names"),true,function(v){
    var names=v.split("\n").map(function(l){return l.trim();})
      .filter(Boolean);
    if(!names.length)
      return {msg:B("اكتب اسم ملف واحداً على الأقل","Enter at least one filename"),err:true};
    var cleaned=names.map(function(name){
      var dot=name.lastIndexOf(".");
      var base=dot>0?name.slice(0,dot):name;
      var ext=dot>0?name.slice(dot+1).toLowerCase():"";
      base=base.toLowerCase()
        .replace(/[\u064B-\u0652]/g,"")
        .replace(/[^\p{L}\p{N}]+/gu,"-")
        .replace(/^-+|-+$/g,"")||"file";
      return ext?base+"."+ext:base;
    });
    return {out:cleaned.join("\n"),
      msg:cleaned.length+" "+B("اسم نظيف","clean names")};
  }]]
});
IMPL["file-strings"]=fileTextTool({
  accept:"*/*",
  outLabel:BL("السلاسل النصية","Text strings"),
  download:"utilix-strings.txt",
  controls:function(s){return '<div style="margin-top:14px;max-width:340px">'
    +numHTML(s,"minlen",B("أقل طول للسلسلة","Minimum string length"),4,1)
    +'</div>';},
  read:function(s,ws,file){
    var minLen=Math.max(2,parseInt(F(ws,"minlen").value,10)||4);
    return file.arrayBuffer().then(function(buf){
      var bytes=new Uint8Array(buf),found=[],cur="";
      for(var i=0;i<bytes.length;i++){
        var b=bytes[i];
        if(b>=32&&b<=126)cur+=String.fromCharCode(b);
        else{
          if(cur.length>=minLen)found.push(cur);
          cur="";
        }
      }
      if(cur.length>=minLen)found.push(cur);
      var shown=found.slice(0,2000);
      return {out:shown.join("\n"),
        msg:found.length+" "+B("سلسلة نصية","strings")
          +(found.length>2000
            ?B(" — عُرضت أول 2000"," — showing first 2000"):"")};
    });
  }
});
IMPL["tdee-calculator"]=calcTool(
  calcFields([["weight",BL("الوزن (كغ)","Weight (kg)"),75,"0.5"],
    ["height",BL("الطول (سم)","Height (cm)"),175,"1"],
    ["age",BL("العمر (سنة)","Age (years)"),30,"1"],
    ["activity",BL("عامل النشاط (1.2 خامل – 1.9 رياضي)","Activity factor (1.2 sedentary – 1.9 athlete)"),1.55,"0.05"]]),
  [["td-bmr",BL("الأيض الأساسي BMR","Base metabolism BMR")],
   ["td-maintain",BL("سعرات الحفاظ","Maintenance calories")],
   ["td-lose",BL("سعرات إنقاص الوزن","Weight-loss calories")]],
  function(s,ws){
    var w=numOf(s,"weight"),h=numOf(s,"height"),a=numOf(s,"age"),
        act=numOf(s,"activity");
    if(w==null||h==null||a==null||act==null||w<=0||h<=0||a<=0){
      ["td-bmr","td-maintain","td-lose"].forEach(function(id){
        setTile(ws,id,"—");});return;
    }
    /* Mifflin-St Jeor, averaged male/female constants noted in message */
    var bmr=10*w+6.25*h-5*a-78;
    setTile(ws,"td-bmr",fmtNum(bmr,0)+" kcal");
    setTile(ws,"td-maintain",fmtNum(bmr*act,0)+" kcal");
    setTile(ws,"td-lose",fmtNum(Math.max(1200,bmr*act-500),0)+" kcal");
    showMsg(ws,B("بمعادلة Mifflin-St Jeor بمتوسط ثابتَي الذكر والأنثى — تقدير تقريبي لا نصيحة طبية.",
      "Mifflin-St Jeor with averaged male/female constants — a rough estimate, not medical advice."),"ok");
  });
IMPL["ideal-weight"]=calcTool(
  calcFields([["height",BL("الطول (سم)","Height (cm)"),175,"1"]]),
  [["iw-devine",BL("معادلة Devine","Devine formula")],
   ["iw-robinson",BL("معادلة Robinson","Robinson formula")],
   ["iw-bmi",BL("نطاق BMI الصحي","Healthy BMI range")]],
  function(s,ws){
    var h=numOf(s,"height");
    if(h==null||h<100||h>250){
      ["iw-devine","iw-robinson","iw-bmi"].forEach(function(id){
        setTile(ws,id,"—");});
      showMsg(ws,B("اكتب طولاً بين 100 و250 سم","Enter height 100–250 cm"),"err");
      return;
    }
    showMsg(ws,B("القيم بمتوسط معادلتَي الذكر والأنثى — مرجع تقريبي.",
      "Values average male/female formulas — a rough reference."),"ok");
    var overInches=(h/2.54)-60;
    setTile(ws,"iw-devine",fmtNum(47.75+2.3*overInches,1)+" kg");
    setTile(ws,"iw-robinson",fmtNum(49+1.9*overInches,1)+" kg");
    var m=h/100;
    setTile(ws,"iw-bmi",fmtNum(18.5*m*m,1)+" – "+fmtNum(24.9*m*m,1)+" kg");
  });
IMPL["heart-rate-zones"]=calcTool(
  calcFields([["age",BL("العمر (سنة)","Age (years)"),30,"1"],
    ["rest",BL("نبض الراحة","Resting heart rate"),65,"1"]]),
  [["hr-max",BL("النبض الأقصى التقديري","Estimated max HR")],
   ["hr-z2",BL("المنطقة 2 (حرق دهون)","Zone 2 (fat burn)")],
   ["hr-z4",BL("المنطقة 4 (عتبة)","Zone 4 (threshold)")]],
  function(s,ws){
    var age=numOf(s,"age"),rest=numOf(s,"rest");
    if(age==null||rest==null||age<10||age>100||rest<30||rest>120){
      ["hr-max","hr-z2","hr-z4"].forEach(function(id){
        setTile(ws,id,"—");});return;
    }
    var max=220-age,reserve=max-rest;
    function zone(lo,hi){
      return Math.round(rest+reserve*lo)+"–"+Math.round(rest+reserve*hi)
        +" bpm";
    }
    setTile(ws,"hr-max",max+" bpm");
    setTile(ws,"hr-z2",zone(0.6,0.7));
    setTile(ws,"hr-z4",zone(0.8,0.9));
    showMsg(ws,B("بطريقة Karvonen (احتياطي النبض) — المناطق: 1: ‏50–60٪، 2: ‏60–70٪، 3: ‏70–80٪، 4: ‏80–90٪، 5: ‏90–100٪.",
      "Karvonen (heart-rate reserve) — zones: 1: 50–60%, 2: 60–70%, 3: 70–80%, 4: 80–90%, 5: 90–100%."),"ok");
  });
IMPL["paper-sizes"]=ioTool({
  monoOut:true,ph:"A4",
  buttons:[["go",BL("اعرض المقاس","Show size"),true,function(v){
    var sizes={
      "A0":[841,1189],"A1":[594,841],"A2":[420,594],"A3":[297,420],
      "A4":[210,297],"A5":[148,210],"A6":[105,148],"A7":[74,105],
      "B4":[250,353],"B5":[176,250],
      "LETTER":[216,279],"LEGAL":[216,356],"TABLOID":[279,432]
    };
    var key=v.trim().toUpperCase().replace(/\s+/g,"");
    var size=sizes[key];
    if(!size)return {msg:B("المقاسات المتاحة: A0–A7 وB4 وB5 وLetter وLegal وTabloid",
      "Available: A0–A7, B4, B5, Letter, Legal, Tabloid"),err:true};
    var lines=[
      key+": "+size[0]+" × "+size[1]+" mm",
      B("بوصة: ","Inches: ")+fmtNum(size[0]/25.4,2)+" × "+fmtNum(size[1]/25.4,2),
      B("بكسل عند 300dpi: ","Pixels at 300dpi: ")
        +Math.round(size[0]/25.4*300)+" × "+Math.round(size[1]/25.4*300),
      B("بكسل عند 72dpi: ","Pixels at 72dpi: ")
        +Math.round(size[0]/25.4*72)+" × "+Math.round(size[1]/25.4*72)
    ];
    return {out:lines.join("\n"),msg:key};
  }]]
});
IMPL["dice-notation"]=ioTool({
  monoIn:true,monoOut:true,ph:"2d6+3",
  buttons:[["go",BL("ارمِ النرد","Roll dice"),true,function(v){
    var m=/^\s*(\d*)d(\d+)\s*([+-]\s*\d+)?\s*$/i.exec(v);
    if(!m)return {msg:B("الصيغة مثل 2d6 أو 1d20+5 أو d100",
      "Notation like 2d6, 1d20+5 or d100"),err:true};
    var count=m[1]?parseInt(m[1],10):1;
    var sides=parseInt(m[2],10);
    var mod=m[3]?parseInt(m[3].replace(/\s+/g,""),10):0;
    if(count<1||count>100||sides<2||sides>1000)
      return {msg:B("العدد 1–100 والوجوه 2–1000","Count 1–100, sides 2–1000"),err:true};
    var rolls=[];
    for(var i=0;i<count;i++)rolls.push(randBelow(sides)+1);
    var total=rolls.reduce(function(a,b){return a+b;},0)+mod;
    var out=B("الرميات: ","Rolls: ")+rolls.join(" + ")
      +(mod?(mod>0?" + "+mod:" − "+Math.abs(mod)):"")
      +"\n"+B("المجموع: ","Total: ")+total;
    return {out:out,msg:B("المجموع ","Total ")+total};
  }]]
});
IMPL["roas-calculator"]=calcTool(
  calcFields([["spend",BL("الإنفاق الإعلاني","Ad spend"),1000,"10"],
    ["revenue",BL("الإيراد من الإعلان","Revenue from ads"),3500,"10"],
    ["margin",BL("هامش الربح ٪","Profit margin %"),40,"1"]]),
  [["ro-roas","ROAS"],["ro-profit",BL("الربح بعد الإعلان","Profit after ads")],
   ["ro-break",BL("ROAS التعادل","Break-even ROAS")]],
  function(s,ws){
    var spend=numOf(s,"spend"),rev=numOf(s,"revenue"),margin=numOf(s,"margin");
    if(spend==null||rev==null||margin==null||spend<=0||margin<=0){
      ["ro-roas","ro-profit","ro-break"].forEach(function(id){
        setTile(ws,id,"—");});return;
    }
    setTile(ws,"ro-roas",fmtNum(rev/spend,2)+"×");
    setTile(ws,"ro-profit",fmtNum(rev*margin/100-spend,0));
    setTile(ws,"ro-break",fmtNum(100/margin,2)+"×");
  });
IMPL["conversion-rate"]=calcTool(
  calcFields([["visitors",BL("عدد الزوار","Visitors"),10000,"100"],
    ["customers",BL("عدد العملاء","Customers"),250,"10"],
    ["target",BL("هدف التحويل ٪","Target conversion %"),3,"0.1"]]),
  [["cv-rate",BL("معدل التحويل","Conversion rate")],
   ["cv-needed",BL("عملاء للهدف","Customers for target")],
   ["cv-gap",BL("الفجوة عن الهدف","Gap to target")]],
  function(s,ws){
    var vis=numOf(s,"visitors"),cust=numOf(s,"customers"),
        target=numOf(s,"target");
    if(vis==null||cust==null||target==null||vis<=0){
      ["cv-rate","cv-needed","cv-gap"].forEach(function(id){
        setTile(ws,id,"—");});return;
    }
    var rate=cust/vis*100;
    var needed=Math.ceil(vis*target/100);
    setTile(ws,"cv-rate",fmtNum(rate,2)+"%");
    setTile(ws,"cv-needed",fmtNum(needed,0));
    setTile(ws,"cv-gap",(needed-cust>0?"+" :"")+fmtNum(needed-cust,0));
  });
IMPL["meeting-cost"]=calcTool(
  calcFields([["people",BL("عدد الحضور","Attendees"),6,"1"],
    ["hours",BL("مدة الاجتماع (ساعات)","Duration (hours)"),1,"0.25"],
    ["hourly",BL("متوسط كلفة الساعة للشخص","Avg hourly cost per person"),25,"1"]]),
  [["mt-total",BL("كلفة الاجتماع","Meeting cost")],
   ["mt-person",BL("كلفة الشخص","Cost per person")],
   ["mt-year",BL("لو تكرر أسبوعياً/سنة","If weekly, per year")]],
  function(s,ws){
    var p=numOf(s,"people"),h=numOf(s,"hours"),rate=numOf(s,"hourly");
    if(p==null||h==null||rate==null||p<=0||h<=0){
      ["mt-total","mt-person","mt-year"].forEach(function(id){
        setTile(ws,id,"—");});return;
    }
    setTile(ws,"mt-total",fmtNum(p*h*rate,0));
    setTile(ws,"mt-person",fmtNum(h*rate,0));
    setTile(ws,"mt-year",fmtNum(p*h*rate*52,0));
  });
IMPL["employee-cost"]=calcTool(
  calcFields([["salary",BL("الراتب الشهري الأساسي","Monthly base salary"),2000,"50"],
    ["overhead",BL("نفقات إضافية ٪ (تأمين، مكتب، أدوات)","Overhead % (insurance, office, tools)"),25,"1"],
    ["bonus",BL("مكافآت سنوية","Annual bonuses"),1000,"50"]]),
  [["em-month",BL("الكلفة الشهرية الكاملة","Full monthly cost")],
   ["em-year",BL("الكلفة السنوية","Annual cost")],
   ["em-mult",BL("مضاعف الراتب","Salary multiplier")]],
  function(s,ws){
    var sal=numOf(s,"salary"),oh=numOf(s,"overhead"),bonus=numOf(s,"bonus");
    if(sal==null||oh==null||bonus==null||sal<=0){
      ["em-month","em-year","em-mult"].forEach(function(id){
        setTile(ws,id,"—");});return;
    }
    var monthly=sal*(1+oh/100)+bonus/12;
    setTile(ws,"em-month",fmtNum(monthly,0));
    setTile(ws,"em-year",fmtNum(monthly*12,0));
    setTile(ws,"em-mult",fmtNum(monthly/sal,2)+"×");
  });
IMPL["price-elasticity"]=calcTool(
  calcFields([["p1",BL("السعر الحالي","Current price"),50,"1"],
    ["q1",BL("الطلب الحالي (وحدة)","Current demand (units)"),1000,"10"],
    ["p2",BL("السعر الجديد","New price"),55,"1"],
    ["q2",BL("الطلب المتوقع عند السعر الجديد","Expected demand at new price"),920,"10"]]),
  [["pe-elast",BL("معامل المرونة","Elasticity")],
   ["pe-rev1",BL("الإيراد الحالي","Current revenue")],
   ["pe-rev2",BL("الإيراد الجديد","New revenue")]],
  function(s,ws){
    var p1=numOf(s,"p1"),q1=numOf(s,"q1"),p2=numOf(s,"p2"),q2=numOf(s,"q2");
    if(p1==null||q1==null||p2==null||q2==null||p1<=0||q1<=0||p2===p1){
      ["pe-elast","pe-rev1","pe-rev2"].forEach(function(id){
        setTile(ws,id,"—");});return;
    }
    var elast=((q2-q1)/q1)/((p2-p1)/p1);
    setTile(ws,"pe-elast",fmtNum(elast,2)
      +(Math.abs(elast)>1?B(" (مرن)"," (elastic)"):B(" (غير مرن)"," (inelastic)")));
    setTile(ws,"pe-rev1",fmtNum(p1*q1,0));
    setTile(ws,"pe-rev2",fmtNum(p2*q2,0));
  });
IMPL["insta-grid-splitter"]=imageTool({
  goLabel:BL("قسّم ونزّل ZIP","Split & download ZIP"),
  run:function(s,ws,img){
    if(!window.JSZip){showMsg(ws,t("libMissing"),"err");return;}
    var side=Math.min(img.naturalWidth,img.naturalHeight);
    var ox=(img.naturalWidth-side)/2,oy=(img.naturalHeight-side)/2;
    var tile=Math.floor(side/3);
    var zip=new JSZip(),done=0;
    /* Instagram shows newest first: name tiles in posting order */
    for(var row=0;row<3;row++)for(var col=0;col<3;col++){
      (function(row,col){
        var c=document.createElement("canvas");
        c.width=tile;c.height=tile;
        c.getContext("2d").drawImage(img,
          ox+col*tile,oy+row*tile,tile,tile,0,0,tile,tile);
        canvasBlob(c,"image/png",1,function(b){
          var postOrder=9-(row*3+col);
          zip.file("grid-"+postOrder+".png",b);
          if(++done===9){
            zip.generateAsync({type:"blob"}).then(function(blob){
              downloadBlob(blob,"utilix-insta-grid.zip");
              showMsg(ws,B("9 مربعات — انشرها بترتيب أسمائها من 1 إلى 9",
                "9 squares — post them in filename order 1 to 9"),"ok");
            });
          }
        });
      })(row,col);
    }
  }
});
IMPL["circle-avatar"]=imageTool({
  goLabel:BL("قصّ دائرة ونزّل","Crop circle & download"),
  run:function(s,ws,img){
    var side=Math.min(img.naturalWidth,img.naturalHeight);
    var c=document.createElement("canvas");
    c.width=side;c.height=side;
    var ctx=c.getContext("2d");
    ctx.beginPath();
    ctx.arc(side/2,side/2,side/2,0,Math.PI*2);
    ctx.closePath();ctx.clip();
    ctx.drawImage(img,(img.naturalWidth-side)/2,
      (img.naturalHeight-side)/2,side,side,0,0,side,side);
    canvasBlob(c,"image/png",1,function(b){
      if(b)showImageResult(ws,b,"utilix-avatar.png",[
        ["av-size",B("الأبعاد","Dimensions"),side+"×"+side]]);
    });
  }
});
IMPL["caption-spacer"]=ioTool({
  buttons:[
    ["add",BL("أضف فواصل خفية","Add invisible spacers"),true,function(v){
      var out=v.split("\n").join("\n\u2800\n");
      return {out:out,msg:B("انسخها والصقها في تعليقك",
        "Copy and paste into your caption")};
    }],
    ["remove",BL("أزل الفواصل الخفية","Remove spacers"),false,function(v){
      return v.replace(/\n\u2800\n/g,"\n").replace(/\u2800/g,"");
    }]]
});
IMPL["hashtag-cleaner"]=ioTool({
  ph:"#Travel #travel #Photo #travel2024",
  buttons:[["go",BL("نظّف الهاشتاغات","Clean hashtags"),true,function(v){
    var tags=v.match(/#[\p{L}\p{N}_]+/gu)||[];
    if(!tags.length)
      return {msg:B("لا توجد هاشتاغات في النص","No hashtags in the text"),err:true};
    var seen={},unique=[];
    tags.forEach(function(t){
      var key=t.toLowerCase();
      if(!seen[key]){seen[key]=true;unique.push(key);}
    });
    unique.sort();
    return {out:unique.join(" "),
      msg:unique.length+" "+B("هاشتاغ فريد من أصل ","unique of ")+tags.length};
  }]]
});
IMPL["discord-timestamp"]={
  html:function(s){
    return '<div class="field-2">'
      +'<div><label class="flabel" for="f-when">'
      +B("التاريخ والوقت","Date and time")+'</label>'
      +'<input class="ti" type="datetime-local" id="f-when"></div>'
      +selectHTML(s,"style",B("أسلوب العرض","Display style"),[
        ["f",B("تاريخ ووقت كامل","Full date and time")],
        ["F",B("تاريخ كامل مع اليوم","Full with weekday")],
        ["R",B("نسبي (قبل/بعد)","Relative (ago/from now)")],
        ["t",B("وقت فقط","Time only")],
        ["d",B("تاريخ فقط","Date only")]])
      +'</div>'
      +'<div style="margin-top:14px">'+taHTML(s,"out",B("كود ديسكورد","Discord code"),true)+'</div>'
      +'<div class="btn-row"><button class="btn" data-tact="copy-out">'
      +ICONS.copy+t("copy")+'</button></div>'+msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    var when=F(ws,"when");
    var now=new Date();
    now.setMinutes(now.getMinutes()-now.getTimezoneOffset());
    when.value=now.toISOString().slice(0,16);
    function update(){
      var date=new Date(when.value);
      if(isNaN(date.getTime()))return;
      var unix=Math.floor(date.getTime()/1000);
      var style=F(ws,"style").value;s.style=style;
      var code="<t:"+unix+":"+style+">";
      var out=F(ws,"out");out.value=code;s.out=code;
      showMsg(ws,B("يعرضه ديسكورد بتوقيت كل قارئ — Unix: ",
        "Discord shows it in each reader's timezone — Unix: ")+unix,"ok");
    }
    when.addEventListener("input",update);
    F(ws,"style").addEventListener("change",update);
    onAct(ws,"copy-out",function(){copyText(F(ws,"out").value);});
    update();
  }
};
IMPL["hash-identifier"]=ioTool({
  monoIn:true,monoOut:true,
  ph:"5d41402abc4b2a76b9719d911017c592",
  buttons:[["go",BL("عرّف النوع","Identify type"),true,function(v){
    var h=v.trim();
    var guesses=[];
    if(/^\$2[aby]\$\d{2}\$/.test(h))guesses.push("bcrypt");
    else if(/^\$argon2/.test(h))guesses.push("Argon2");
    else if(/^[0-9a-fA-F]+$/.test(h)){
      var map={8:["CRC32 / Adler32"],32:["MD5","NTLM"],
        40:["SHA-1","RIPEMD-160"],56:["SHA-224"],
        64:["SHA-256","SHA3-256","BLAKE2s"],
        96:["SHA-384"],128:["SHA-512","SHA3-512","BLAKE2b"]};
      guesses=map[h.length]||[];
    }else if(/^[A-Za-z0-9+/=]+$/.test(h)&&h.length%4===0){
      guesses=[B("Base64 (ليس بصمة بحد ذاته)","Base64 (not a hash itself)")];
    }
    if(!guesses.length)
      return {out:B("لم أتعرّف على الصيغة — الطول ",
        "Unrecognised format — length ")+h.length,
        msg:B("غير معروف","Unknown"),err:true};
    var lines=[B("الاحتمالات الأقرب:","Most likely:")]
      .concat(guesses.map(function(g){return "• "+g;}));
    lines.push(B("ملاحظة: التعريف تخمين من الطول والصيغة فقط.",
      "Note: identification is a guess from length and format only."));
    return {out:lines.join("\n"),msg:guesses[0]};
  }]]
});
IMPL["password-policy"]=ioTool({
  extra:function(s){return '<div class="field-2" style="margin-top:14px">'
    +numHTML(s,"minlen",B("أقل طول","Minimum length"),12,1)
    +'</div><div style="margin-top:10px;display:flex;gap:16px;flex-wrap:wrap">'
    +optHTML(s,"needUpper",B("حرف كبير","Uppercase"),true)
    +optHTML(s,"needDigit",B("رقم","Digit"),true)
    +optHTML(s,"needSymbol",B("رمز خاص","Symbol"),true)
    +'</div>';},
  buttons:[["go",BL("افحص كلمة المرور","Check password"),true,function(v,s,ws){
    var pw=v.trim();
    var minLen=parseInt(F(ws,"minlen").value,10)||12;
    var checks=[
      [pw.length>=minLen,
        B("الطول ","Length ")+pw.length+" / "+minLen],
      [!s.needUpper||/[A-Z]/.test(pw),B("حرف كبير","Uppercase letter")],
      [!s.needDigit||/\d/.test(pw),B("رقم","Digit")],
      [!s.needSymbol||/[^A-Za-z0-9]/.test(pw),B("رمز خاص","Symbol")],
      [!/\s/.test(pw),B("بدون مسافات","No spaces")]
    ];
    var passed=checks.filter(function(c){return c[0];}).length;
    var out=checks.map(function(c){
      return (c[0]?"✓ ":"✗ ")+c[1];}).join("\n");
    return {out:out,
      msg:passed+"/"+checks.length+" "+B("قاعدة مستوفاة","rules met"),
      err:passed<checks.length};
  }]]
});
IMPL["adler-fnv"]=ioTool({
  monoOut:true,
  buttons:[["go",BL("احسب البصمتين","Compute both"),true,function(v){
    var bytes=new TextEncoder().encode(v);
    var a=1,b=0;
    bytes.forEach(function(byte){
      a=(a+byte)%65521;b=(b+a)%65521;
    });
    var adler=((b<<16)|a)>>>0;
    var fnv=0x811c9dc5;
    bytes.forEach(function(byte){
      fnv^=byte;
      fnv=Math.imul(fnv,0x01000193)>>>0;
    });
    function hex(n){return n.toString(16).toUpperCase().padStart(8,"0");}
    return {out:"Adler32: "+hex(adler)+"\nFNV-1a:  "+hex(fnv),
      msg:bytes.length+" "+B("بايت","bytes")};
  }]]
});
IMPL["emoji-password"]={
  html:function(s){
    return '<div style="max-width:340px">'
      +numHTML(s,"count",B("عدد الإيموجي","Emoji count"),8,1)+'</div>'
      +'<div style="margin-top:14px">'
      +taHTML(s,"out",B("كلمة المرور","Password"),false)+'</div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="gen">'
      +ICONS.refresh+B("ولّد","Generate")+'</button>'
      +'<button class="btn" data-tact="copy-out">'+ICONS.copy+t("copy")
      +'</button></div>'+msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    var pool=["🍎","🚀","🎸","🌊","🔥","⭐","🎲","🍕","🚗","🌲",
      "🦁","🎩","⚽","🍇","🚲","🎨","🔑","🌙","🍩","🐙",
      "🎧","🏀","🌈","🍓","✈️","🎭","🧲","🍋","🐢","🎺",
      "🏰","🍿","🦋","🚁","🎯","🍦","🐳","🎻","🌵","🍔"];
    function gen(){
      var n=Math.min(32,Math.max(4,parseInt(F(ws,"count").value,10)||8));
      var picked=[];
      for(var i=0;i<n;i++)picked.push(pool[randBelow(pool.length)]);
      var out=F(ws,"out");out.value=picked.join("");s.out=out.value;
      var bits=Math.round(n*Math.log2(pool.length));
      showMsg(ws,B("قوة تقريبية: ","Approx strength: ")+bits
        +B(" بت — تأكد أن الموقع يقبل الإيموجي قبل الاعتماد عليها.",
          " bits — make sure the site accepts emoji before relying on it."),"ok");
    }
    onAct(ws,"gen",gen);
    onAct(ws,"copy-out",function(){copyText(F(ws,"out").value);});
    gen();
  }
};
IMPL["key-fingerprint"]=ioTool({
  monoIn:true,monoOut:true,
  ph:"-----BEGIN PUBLIC KEY----- …",
  buttons:[["go",BL("احسب البصمة","Compute fingerprint"),true,function(v){
    if(!v.trim())
      return {msg:B("الصق المفتاح أو النص أولاً","Paste the key or text first"),err:true};
    var data=new TextEncoder().encode(v.trim());
    return sha256Hex(data).then(function(hex){
      var grouped=hex.toUpperCase().match(/.{1,4}/g).join(" ");
      return {out:"SHA256:\n"+grouped+"\n\n"+hex,
        msg:B("بصمة SHA-256","SHA-256 fingerprint")};
    });
  }]]
});
IMPL["audio-normalize"]=audioFileTool({
  goLabel:BL("طبّع ونزّل WAV","Normalize & download WAV"),
  name:"utilix-normalized.wav",
  transform:function(s,ws,channels){
    var peak=0;
    channels.forEach(function(data){
      for(var i=0;i<data.length;i++)
        peak=Math.max(peak,Math.abs(data[i]));
    });
    if(peak===0)return;
    var gain=0.95/peak;
    channels.forEach(function(data){
      for(var i=0;i<data.length;i++)data[i]*=gain;
    });
  }
});
IMPL["audio-mono"]=audioFileTool({
  goLabel:BL("ادمج مونو ونزّل WAV","Mix to mono & download WAV"),
  name:"utilix-mono.wav",
  transform:function(s,ws,channels){
    if(channels.length<2)return;
    var frames=channels[0].length;
    for(var i=0;i<frames;i++){
      var sum=0;
      channels.forEach(function(data){sum+=data[i];});
      var avg=sum/channels.length;
      channels.forEach(function(data){data[i]=avg;});
    }
  }
});
var NOTE_NAMES=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];
IMPL["music-scale"]=ioTool({
  monoIn:true,monoOut:true,ph:"D minor",
  buttons:[["go",BL("اعرض النغمات","Show notes"),true,function(v){
    var m=/^\s*([A-Ga-g])(#|b)?\s+(major|minor|pentatonic|blues|dorian|phrygian|lydian|mixolydian)\s*$/i
      .exec(v);
    if(!m)return {msg:B("الصيغة مثل: D minor أو F# major أو A pentatonic",
      "Format like: D minor, F# major, A pentatonic"),err:true};
    var rootName=m[1].toUpperCase()+(m[2]==="#"?"#":"");
    var root=NOTE_NAMES.indexOf(rootName);
    if(m[2]==="b")root=(NOTE_NAMES.indexOf(m[1].toUpperCase())+11)%12;
    var scales={
      major:[0,2,4,5,7,9,11],minor:[0,2,3,5,7,8,10],
      pentatonic:[0,2,4,7,9],blues:[0,3,5,6,7,10],
      dorian:[0,2,3,5,7,9,10],phrygian:[0,1,3,5,7,8,10],
      lydian:[0,2,4,6,7,9,11],mixolydian:[0,2,4,5,7,9,10]
    };
    var steps=scales[m[3].toLowerCase()];
    var notes=steps.map(function(st){
      return NOTE_NAMES[(root+st)%12];});
    var chords=steps.length===7
      ?B("\nدرجات الأكوردات: ","\nChord degrees: ")
        +notes.map(function(n,i){
          return n+([0,3,4].indexOf(i)>-1?""
            :i===6?"°":"m");}).join(" · ")
      :"";
    return {out:notes.join(" – ")+chords,
      msg:notes.length+" "+B("نغمات","notes")};
  }]]
});
IMPL["note-interval"]=ioTool({
  monoIn:true,monoOut:true,ph:"C4 G4",
  buttons:[["go",BL("احسب المسافة","Calculate interval"),true,function(v){
    function parseNote(t){
      var m=/^([A-Ga-g])(#|b)?(-?\d)$/.exec(t.trim());
      if(!m)return null;
      var idx=NOTE_NAMES.indexOf(m[1].toUpperCase()+(m[2]==="#"?"#":""));
      if(m[2]==="b")idx=(NOTE_NAMES.indexOf(m[1].toUpperCase())+11)%12;
      return idx+(parseInt(m[3],10)+1)*12;
    }
    var parts=v.trim().split(/[\s,]+/);
    if(parts.length!==2)
      return {msg:B("اكتب نغمتين مثل C4 G4","Enter two notes like C4 G4"),err:true};
    var a=parseNote(parts[0]),b=parseNote(parts[1]);
    if(a===null||b===null)
      return {msg:B("صيغة النغمة مثل C4 أو F#3 أو Bb2",
        "Note format like C4, F#3 or Bb2"),err:true};
    var semis=Math.abs(b-a);
    var namesAr=["يونيسون","ثانية صغيرة","ثانية كبيرة","ثالثة صغيرة",
      "ثالثة كبيرة","رابعة تامة","تريتون","خامسة تامة","سادسة صغيرة",
      "سادسة كبيرة","سابعة صغيرة","سابعة كبيرة","أوكتاف"];
    var namesEn=["Unison","Minor 2nd","Major 2nd","Minor 3rd","Major 3rd",
      "Perfect 4th","Tritone","Perfect 5th","Minor 6th","Major 6th",
      "Minor 7th","Major 7th","Octave"];
    var name=semis<=12
      ?(state.lang==="ar"?namesAr[semis]:namesEn[semis])
      :B("أكثر من أوكتاف","More than an octave");
    return {out:name+" · "+semis+" "+B("نصف درجة","semitones")
      +(b<a?B(" (هابطة)"," (descending)"):b>a?B(" (صاعدة)"," (ascending)"):""),
      msg:name};
  }]]
});
IMPL["drum-sequencer"]={
  html:function(s){
    var rows=[["kick",B("كيك","Kick")],["snare",B("سنير","Snare")],
      ["hat",B("هاي هات","Hi-hat")]];
    var grid=rows.map(function(r){
      var cells="";
      for(var i=0;i<8;i++)
        cells+='<button type="button" class="btn" data-step="'+r[0]+":"+i
          +'" aria-pressed="false" style="min-width:33px;padding:10px 0">'
          +(i+1)+'</button>';
      return '<div dir="ltr" style="display:flex;gap:5px;align-items:center;'
        +'margin-top:8px;flex-wrap:wrap"><b style="min-width:74px">'
        +r[1]+'</b>'+cells+'</div>';
    }).join("");
    return '<div style="max-width:340px">'
      +numHTML(s,"bpm","BPM",112,1)+'</div>'+grid
      +'<div class="btn-row"><button class="btn primary" data-tact="play">'
      +ICONS.play+B("شغّل / أوقف","Play / stop")+'</button>'
      +'<button class="btn" data-tact="clear">'+ICONS.trash+t("clear")
      +'</button></div>'+msgHTML()
      +'<p class="note">'+B("اضغط الخطوات لتفعيلها ثم شغّل الإيقاع.",
        "Tap steps to toggle them, then play the beat.")+'</p>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    if(!s.pattern)s.pattern={kick:[1,0,0,0,1,0,0,0],
      snare:[0,0,1,0,0,0,1,0],hat:[1,1,1,1,1,1,1,1]};
    var timer=null,step=0;
    function paint(){
      $all("[data-step]",ws).forEach(function(btn){
        var parts=btn.getAttribute("data-step").split(":");
        var on=s.pattern[parts[0]][parseInt(parts[1],10)];
        btn.setAttribute("aria-pressed",String(!!on));
        btn.classList.toggle("primary",!!on);
      });
    }
    $all("[data-step]",ws).forEach(function(btn){
      btn.addEventListener("click",function(){
        var parts=btn.getAttribute("data-step").split(":");
        var idx=parseInt(parts[1],10);
        s.pattern[parts[0]][idx]=s.pattern[parts[0]][idx]?0:1;
        paint();
      });
    });
    function noiseBuffer(ctx){
      var buf=ctx.createBuffer(1,ctx.sampleRate*0.3,ctx.sampleRate);
      var data=buf.getChannelData(0);
      for(var i=0;i<data.length;i++)data[i]=Math.random()*2-1;
      return buf;
    }
    function playStep(){
      var ctx=getAudio();
      if(!ctx)return;
      var t0=ctx.currentTime;
      if(s.pattern.kick[step]){
        var osc=ctx.createOscillator(),gain=ctx.createGain();
        osc.frequency.setValueAtTime(150,t0);
        osc.frequency.exponentialRampToValueAtTime(45,t0+0.12);
        gain.gain.setValueAtTime(0.9,t0);
        gain.gain.exponentialRampToValueAtTime(0.001,t0+0.16);
        osc.connect(gain).connect(ctx.destination);
        osc.start(t0);osc.stop(t0+0.18);
      }
      if(s.pattern.snare[step]||s.pattern.hat[step]){
        var src=ctx.createBufferSource();
        src.buffer=noiseBuffer(ctx);
        var filter=ctx.createBiquadFilter();
        var g2=ctx.createGain();
        if(s.pattern.snare[step]){
          filter.type="bandpass";filter.frequency.value=1800;
          g2.gain.setValueAtTime(0.55,t0);
          g2.gain.exponentialRampToValueAtTime(0.001,t0+0.14);
        }else{
          filter.type="highpass";filter.frequency.value=7500;
          g2.gain.setValueAtTime(0.28,t0);
          g2.gain.exponentialRampToValueAtTime(0.001,t0+0.05);
        }
        src.connect(filter).connect(g2).connect(ctx.destination);
        src.start(t0);src.stop(t0+0.2);
      }
      step=(step+1)%8;
    }
    onAct(ws,"play",function(){
      if(timer){clearInterval(timer);timer=null;
        showMsg(ws,B("توقف الإيقاع","Beat stopped"),"ok");return;}
      var bpm=Math.min(240,Math.max(40,
        parseInt(F(ws,"bpm").value,10)||112));
      step=0;playStep();
      timer=setInterval(playStep,60000/bpm/2);
      showMsg(ws,B("يعمل عند ","Playing at ")+bpm+" BPM","ok");
    });
    onAct(ws,"clear",function(){
      Object.keys(s.pattern).forEach(function(k){
        s.pattern[k]=[0,0,0,0,0,0,0,0];});
      paint();
    });
    paint();
  }
};

