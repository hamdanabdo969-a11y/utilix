/* Utilix — tool implementations (batch 7). Every IMPL entry is a real, working tool. */
"use strict";
/* ================= Batch 7 (tools 382–441) ================= */
/* ---- Images ---- */
IMPL["image-gamma"]=pixelTool({
  goLabel:BL("طبّق ونزّل","Apply & download"),name:"utilix-gamma.png",
  controls:function(s){return '<div style="margin-top:18px">'
    +rangeHTML(s,"amt",B("قيمة غاما (100 = بلا تغيير)","Gamma (100 = unchanged)"),20,300,140,"%")+'</div>';},
  apply:function(s,ws,d){
    var g=(s.amt==null?140:s.amt)/100,inv=1/g,lut=[];
    for(var v=0;v<256;v++)lut[v]=Math.round(255*Math.pow(v/255,inv));
    for(var i=0;i<d.length;i+=4){d[i]=lut[d[i]];d[i+1]=lut[d[i+1]];d[i+2]=lut[d[i+2]];}
  }
});
IMPL["image-temperature"]=pixelTool({
  goLabel:BL("طبّق ونزّل","Apply & download"),name:"utilix-temperature.png",
  controls:function(s){return '<div style="margin-top:18px">'
    +rangeHTML(s,"amt",B("الحرارة (سالب = أبرد، موجب = أدفأ)","Temperature (negative = cooler, positive = warmer)"),-100,100,35)+'</div>';},
  apply:function(s,ws,d){
    var a=(s.amt==null?35:s.amt)/100;
    for(var i=0;i<d.length;i+=4){
      d[i]=d[i]*(1+0.25*a);
      d[i+1]=d[i+1]*(1+0.06*a);
      d[i+2]=d[i+2]*(1-0.3*a);
    }
  }
});
IMPL["image-hue-rotate"]=pixelTool({
  goLabel:BL("دوّر ونزّل","Rotate & download"),name:"utilix-hue.png",
  controls:function(s){return '<div style="margin-top:18px">'
    +rangeHTML(s,"amt",B("زاوية تدوير الألوان","Hue rotation angle"),0,360,90,"°")+'</div>';},
  apply:function(s,ws,d){
    var deg=s.amt==null?90:s.amt;
    for(var i=0;i<d.length;i+=4){
      var hsl=rgbToHsl(d[i],d[i+1],d[i+2]);
      var hex=hslToHex(hsl.h+deg,hsl.s,hsl.l);
      var rgb=hexToRgb(hex);
      d[i]=rgb.r;d[i+1]=rgb.g;d[i+2]=rgb.b;
    }
  }
});
IMPL["image-grid-split"]=imageTool({
  goLabel:BL("قسّم ونزّل ZIP","Split & download ZIP"),
  controls:function(s){return '<div class="field-2" style="margin-top:18px">'
    +numHTML(s,"rows",B("عدد الصفوف","Rows"),3,1)
    +numHTML(s,"cols",B("عدد الأعمدة","Columns"),3,1)+'</div>';},
  run:function(s,ws,img){
    if(!window.JSZip){showMsg(ws,t("libMissing"),"err");return;}
    var rows=Math.max(1,Math.min(12,parseInt(F(ws,"rows").value,10)||3));
    var cols=Math.max(1,Math.min(12,parseInt(F(ws,"cols").value,10)||3));
    s.rows=rows;s.cols=cols;
    var tw=Math.floor(img.naturalWidth/cols),th=Math.floor(img.naturalHeight/rows);
    if(tw<1||th<1){showMsg(ws,B("الصورة أصغر من الشبكة المطلوبة","Image is smaller than that grid"),"err");return;}
    var zip=new JSZip(),done=0,total=rows*cols;
    for(var r=0;r<rows;r++)for(var c=0;c<cols;c++){
      (function(r,c){
        var cv=document.createElement("canvas");cv.width=tw;cv.height=th;
        cv.getContext("2d").drawImage(img,c*tw,r*th,tw,th,0,0,tw,th);
        canvasBlob(cv,"image/png",1,function(b){
          zip.file("piece-r"+(r+1)+"-c"+(c+1)+".png",b);
          if(++done===total)zip.generateAsync({type:"blob"}).then(function(zb){
            downloadBlob(zb,"utilix-grid-pieces.zip");
            showMsg(ws,total+" "+B("قطعة في ملف ZIP","pieces in the ZIP"),"ok");
          });
        });
      })(r,c);
    }
  }
});
IMPL["image-format-compare"]=imageTool({
  goLabel:BL("قارن الصيغ","Compare formats"),
  controls:function(s){return '<div style="margin-top:18px">'
    +rangeHTML(s,"quality",B("جودة JPEG وWEBP","JPEG / WEBP quality"),10,100,85,"%")+'</div>';},
  run:function(s,ws,img,file){
    var q=(s.quality==null?85:s.quality)/100;
    var cv=document.createElement("canvas");
    cv.width=img.naturalWidth;cv.height=img.naturalHeight;
    var ctx=cv.getContext("2d");
    ctx.fillStyle="#ffffff";ctx.fillRect(0,0,cv.width,cv.height);
    ctx.drawImage(img,0,0);
    var formats=[["JPEG","image/jpeg","jpg"],["PNG","image/png","png"],["WEBP","image/webp","webp"]];
    var results=[],done=0;
    formats.forEach(function(f){
      canvasBlob(cv,f[1],q,function(b){
        results.push({label:f[0],ext:f[2],blob:b});
        if(++done<formats.length)return;
        results.sort(function(a,b){return (a.blob?a.blob.size:1e18)-(b.blob?b.blob.size:1e18);});
        var tiles=results.map(function(r,i){
          return ["fc-"+i,r.label+(i===0?" · "+B("الأصغر","smallest"):""),
            r.blob?fmtSize(r.blob.size):B("غير مدعومة","unsupported")];
        });
        var links=results.filter(function(r){return r.blob;}).map(function(r){
          return '<a class="btn" href="'+URL.createObjectURL(r.blob)+'" download="utilix-image.'+r.ext+'">'
            +ICONS.download+r.label+" · "+fmtSize(r.blob.size)+'</a>';
        }).join("");
        $("#img-out",ws).innerHTML=tilesHTML(tiles,"c3")
          +'<div class="btn-row">'+links+'</div>'
          +'<p class="note">'+B("الأصلي: ","Original: ")+fmtSize(file.size)
          +" · "+img.naturalWidth+"×"+img.naturalHeight+'</p>';
        tiles.forEach(function(tl){setTile(ws,tl[0],tl[2]);});
      });
    });
  }
});
/* ---- PDF ---- */
IMPL["pdf-n-up"]=pdfSingleTool({
  goLabel:BL("رتّب ونزّل","Arrange & download"),
  controls:function(s){return '<div style="margin-top:16px;max-width:320px">'
    +selectHTML(s,"per",B("صفحات في كل ورقة","Pages per sheet"),[
      ["2",B("صفحتان (2-up)","2 pages (2-up)")],
      ["4",B("أربع صفحات (4-up)","4 pages (4-up)")]])
    +'</div>';},
  run:function(s,ws,doc,file,pageCount){
    var per=parseInt(F(ws,"per").value,10)||2;s.per=String(per);
    return file.arrayBuffer().then(function(buf){
      return PDFLib.PDFDocument.create().then(function(out){
        var indices=doc.getPageIndices();
        return out.embedPdf(buf,indices).then(function(embedded){
          var W=595.28,H=841.89,cols=per===4?2:1,rows=per===4?2:2;
          var cellW=W/cols,cellH=H/rows,margin=18;
          for(var i=0;i<embedded.length;i+=per){
            var page=out.addPage([W,H]);
            for(var j=0;j<per&&i+j<embedded.length;j++){
              var ep=embedded[i+j];
              var col=j%cols,row=Math.floor(j/cols);
              var scale=Math.min((cellW-margin*2)/ep.width,(cellH-margin*2)/ep.height);
              var w=ep.width*scale,h=ep.height*scale;
              page.drawPage(ep,{
                x:col*cellW+(cellW-w)/2,
                y:H-(row+1)*cellH+(cellH-h)/2,
                width:w,height:h});
            }
          }
          return out.save();
        });
      });
    }).then(function(bytes){
      return {bytes:bytes,name:"utilix-"+per+"up.pdf",
        msg:pageCount+" "+B("صفحة على ","pages on ")
          +Math.ceil(pageCount/per)+" "+B("ورقة","sheets")};
    });
  }
});
IMPL["pdf-fit-page"]=pdfSingleTool({
  goLabel:BL("لائم ونزّل","Fit & download"),
  controls:function(s){return '<div style="margin-top:16px;max-width:320px">'
    +selectHTML(s,"size",B("المقاس الهدف","Target size"),[
      ["a4","A4 (210×297 mm)"],["letter","Letter (8.5×11 in)"],
      ["a5","A5 (148×210 mm)"]])
    +'</div>';},
  run:function(s,ws,doc,file,pageCount){
    var size=F(ws,"size").value;s.size=size;
    var dims={a4:[595.28,841.89],letter:[612,792],a5:[419.53,595.28]}[size];
    return file.arrayBuffer().then(function(buf){
      return PDFLib.PDFDocument.create().then(function(out){
        return out.embedPdf(buf,doc.getPageIndices()).then(function(embedded){
          embedded.forEach(function(ep){
            var landscape=ep.width>ep.height;
            var W=landscape?dims[1]:dims[0],H=landscape?dims[0]:dims[1];
            var page=out.addPage([W,H]);
            var scale=Math.min(W/ep.width,H/ep.height);
            var w=ep.width*scale,h=ep.height*scale;
            page.drawPage(ep,{x:(W-w)/2,y:(H-h)/2,width:w,height:h});
          });
          return out.save();
        });
      });
    }).then(function(bytes){
      return {bytes:bytes,name:"utilix-fitted.pdf",
        msg:pageCount+" "+B("صفحة بمقاس ","pages fitted to ")+size.toUpperCase()};
    });
  }
});
IMPL["pdf-remove-annotations"]=pdfSingleTool({
  goLabel:BL("أزل التعليقات ونزّل","Remove annotations & download"),
  run:function(s,ws,doc){
    var removed=0;
    doc.getPages().forEach(function(page){
      var annots=page.node.get(PDFLib.PDFName.of("Annots"));
      if(annots){
        try{removed+=annots.size?annots.size():1;}catch(e){removed++;}
        page.node.delete(PDFLib.PDFName.of("Annots"));
      }
    });
    return doc.save().then(function(bytes){
      return {bytes:bytes,name:"utilix-no-annotations.pdf",
        msg:removed?B("أُزيل ","Removed ")+removed+" "+B("تعليق/تمييز","annotations")
          :B("لا توجد تعليقات في هذا الملف أصلاً","This file had no annotations")};
    });
  }
});
IMPL["pdf-set-metadata"]=pdfSingleTool({
  goLabel:BL("اكتب البيانات ونزّل","Write metadata & download"),
  controls:function(s){return '<div class="field-2" style="margin-top:16px">'
    +textHTML(s,"title",B("العنوان","Title"))
    +textHTML(s,"author",B("المؤلف","Author"))
    +textHTML(s,"subject",B("الموضوع","Subject"))
    +textHTML(s,"keywords",B("كلمات مفتاحية (بفواصل)","Keywords (comma separated)"))
    +'</div><p class="note">'+B("الحقول الفارغة تُترك كما هي في الملف.",
      "Empty fields keep their current values.")+'</p>';},
  onLoad:function(s,ws,doc){
    if(doc.getTitle())F(ws,"title").value=doc.getTitle();
    if(doc.getAuthor())F(ws,"author").value=doc.getAuthor();
    if(doc.getSubject())F(ws,"subject").value=doc.getSubject();
  },
  run:function(s,ws,doc){
    var title=F(ws,"title").value.trim(),author=F(ws,"author").value.trim();
    var subject=F(ws,"subject").value.trim(),kw=F(ws,"keywords").value.trim();
    if(title)doc.setTitle(title);
    if(author)doc.setAuthor(author);
    if(subject)doc.setSubject(subject);
    if(kw)doc.setKeywords(kw.split(",").map(function(x){return x.trim();}).filter(Boolean));
    doc.setModificationDate(new Date());
    return doc.save().then(function(bytes){
      return {bytes:bytes,name:"utilix-metadata.pdf",
        msg:B("كُتبت البيانات الوصفية في الملف","Metadata written into the file")};
    });
  }
});
IMPL["pdf-move-page"]=pdfSingleTool({
  goLabel:BL("انقل ونزّل","Move & download"),
  controls:function(s){return '<div class="field-2" style="margin-top:16px">'
    +numHTML(s,"from",B("رقم الصفحة المراد نقلها","Page to move"),1,1)
    +numHTML(s,"to",B("الموضع الجديد","New position"),2,1)+'</div>';},
  run:function(s,ws,doc,file,pageCount){
    var from=parseInt(F(ws,"from").value,10),to=parseInt(F(ws,"to").value,10);
    if(!(from>=1&&from<=pageCount&&to>=1&&to<=pageCount))
      return {msg:B("الأرقام يجب أن تكون بين 1 و","Numbers must be between 1 and ")+pageCount,err:true};
    var order=doc.getPageIndices();
    var moved=order.splice(from-1,1)[0];
    order.splice(to-1,0,moved);
    return PDFLib.PDFDocument.create().then(function(out){
      return out.copyPages(doc,order).then(function(pages){
        pages.forEach(function(p){out.addPage(p);});
        return out.save();
      });
    }).then(function(bytes){
      return {bytes:bytes,name:"utilix-moved-page.pdf",
        msg:B("نُقلت الصفحة ","Moved page ")+from+B(" إلى الموضع "," to position ")+to};
    });
  }
});
/* ---- Data ---- */
IMPL["csv-column-stats"]=ioTool({
  monoIn:true,monoOut:true,download:"utilix-column-stats.csv",
  ph:"name,score,age\nAbdo,90,28\nSara,75,31",
  buttons:[["stats",BL("احسب الإحصائيات","Compute statistics"),true,function(v){
    var rows=parseCSV(v);
    if(rows.length<2)throw new Error(B("يحتاج CSV إلى عناوين وبيانات","CSV needs a header plus data"));
    var head=rows[0],out=[["column","count","sum","average","min","max","stddev"]];
    head.forEach(function(h,ci){
      var nums=[];
      rows.slice(1).forEach(function(r){
        var n=parseFloat(r[ci]);if(!isNaN(n))nums.push(n);
      });
      if(!nums.length){out.push([h.trim(),0,"","","","",""]);return;}
      var sum=nums.reduce(function(a,b){return a+b;},0),avg=sum/nums.length;
      var varc=nums.reduce(function(a,b){return a+(b-avg)*(b-avg);},0)/nums.length;
      out.push([h.trim(),nums.length,fmtNum(sum,2),fmtNum(avg,2),
        fmtNum(Math.min.apply(null,nums),2),fmtNum(Math.max.apply(null,nums),2),
        fmtNum(Math.sqrt(varc),2)]);
    });
    return {out:rowsToCSV(out),
      msg:(rows.length-1)+" "+B("سجل × ","rows × ")+head.length+" "+B("عمود","columns")};
  }]]
});
IMPL["csv-transpose"]=ioTool({
  monoIn:true,monoOut:true,download:"utilix-transposed.csv",
  ph:"name,Abdo,Sara\nage,28,31",
  buttons:[["tr",BL("اقلب الجدول","Transpose"),true,function(v){
    var rows=parseCSV(v);
    if(!rows.length)throw new Error(B("الصق بيانات CSV أولاً","Paste CSV data first"));
    var width=Math.max.apply(null,rows.map(function(r){return r.length;}));
    var out=[];
    for(var c=0;c<width;c++){
      var row=[];
      for(var r=0;r<rows.length;r++)row.push(rows[r][c]==null?"":rows[r][c]);
      out.push(row);
    }
    return {out:rowsToCSV(out),
      msg:rows.length+"×"+width+" → "+width+"×"+rows.length};
  }]]
});
IMPL["properties-json"]=ioTool({
  monoIn:true,monoOut:true,download:"utilix-converted.txt",
  ph:"app.name=Utilix\napp.port=8080",
  buttons:[
    ["p2j","Properties → JSON",true,function(v){
      var obj={};
      v.split(/\r?\n/).forEach(function(line){
        line=line.trim();
        if(!line||line[0]==="#"||line[0]==="!")return;
        var m=/^([^=:]+)[=:]([\s\S]*)$/.exec(line);
        if(!m)return;
        var key=m[1].trim(),val=m[2].trim();
        obj[key]=val!==""&&!isNaN(Number(val))?Number(val)
          :val==="true"?true:val==="false"?false:val;
      });
      if(!Object.keys(obj).length)
        throw new Error(B("لا توجد أسطر key=value صالحة","No valid key=value lines found"));
      return {out:JSON.stringify(obj,null,2),
        msg:Object.keys(obj).length+" "+B("مفتاح","keys")};
    }],
    ["j2p","JSON → Properties",false,function(v){
      var obj;
      try{obj=JSON.parse(v);}catch(e){
        throw new Error(B("JSON غير صالح: ","Invalid JSON: ")+e.message);}
      var lines=[];
      (function walk(o,prefix){
        Object.keys(o).forEach(function(k){
          var key=prefix?prefix+"."+k:k,val=o[k];
          if(val&&typeof val==="object"&&!Array.isArray(val))walk(val,key);
          else lines.push(key+"="+(Array.isArray(val)?val.join(","):String(val)));
        });
      })(obj,"");
      return {out:lines.join("\n"),msg:lines.length+" "+B("سطر","lines")};
    }]
  ]
});
IMPL["apache-log-csv"]=ioTool({
  monoIn:true,monoOut:true,download:"utilix-access-log.csv",
  ph:'127.0.0.1 - - [21/Dec/2026:10:00:00 +0300] "GET /index.html HTTP/1.1" 200 1234',
  buttons:[["parse",BL("حوّل إلى CSV","Convert to CSV"),true,function(v){
    var re=/^(\S+) \S+ (\S+) \[([^\]]+)\] "(\S+) ([^"]*?) HTTP\/[\d.]+" (\d{3}) (\S+)(?: "([^"]*)" "([^"]*)")?/;
    var out=[["ip","user","time","method","path","status","bytes","referer","user_agent"]];
    var bad=0;
    v.split(/\r?\n/).forEach(function(line){
      if(!line.trim())return;
      var m=re.exec(line.trim());
      if(!m){bad++;return;}
      out.push([m[1],m[2]==="-"?"":m[2],m[3],m[4],m[5],m[6],
        m[7]==="-"?"0":m[7],m[8]||"",m[9]||""]);
    });
    if(out.length<2)throw new Error(B("لا توجد سطور سجل بصيغة Apache/Nginx المعروفة",
      "No lines in the standard Apache/Nginx log format"));
    return {out:rowsToCSV(out),
      msg:(out.length-1)+" "+B("طلب","requests")
        +(bad?" · "+bad+" "+B("سطر غير مفهوم","unparsed lines"):"")};
  }]]
});
IMPL["vcard-csv"]=ioTool({
  monoIn:true,monoOut:true,download:"utilix-contacts.csv",
  ph:"BEGIN:VCARD\nVERSION:3.0\nFN:Abdo Hamdan\nTEL:+9639xxxxxxxx\nEMAIL:abdo@example.com\nEND:VCARD",
  buttons:[["parse",BL("حوّل إلى CSV","Convert to CSV"),true,function(v){
    var cards=v.split(/BEGIN:VCARD/i).slice(1);
    if(!cards.length)throw new Error(B("لا توجد بطاقات vCard في النص",
      "No vCards found in the text"));
    var out=[["name","phone","email","org","title"]];
    cards.forEach(function(card){
      function field(name){
        var m=new RegExp("^"+name+"(?:;[^:]*)?:(.*)$","im").exec(card);
        return m?m[1].trim():"";
      }
      var phones=[],emails=[],m;
      var telRe=/^TEL(?:;[^:]*)?:(.*)$/gim;
      while((m=telRe.exec(card)))phones.push(m[1].trim());
      var mailRe=/^EMAIL(?:;[^:]*)?:(.*)$/gim;
      while((m=mailRe.exec(card)))emails.push(m[1].trim());
      out.push([field("FN")||field("N").replace(/;/g," ").trim(),
        phones.join(" / "),emails.join(" / "),field("ORG"),field("TITLE")]);
    });
    return {out:rowsToCSV(out),msg:cards.length+" "+B("جهة اتصال","contacts")};
  }]]
});
/* ---- Developer ---- */
IMPL["oauth-pkce"]={
  html:function(s){
    return '<div class="btn-row"><button class="btn primary" data-tact="gen">'
      +ICONS.key+B("ولّد زوج PKCE","Generate PKCE pair")+'</button></div>'
      +'<div style="margin-top:14px">'+taHTML(s,"verifier","code_verifier",true)+'</div>'
      +'<div style="margin-top:14px">'+taHTML(s,"challenge","code_challenge (S256)",true)+'</div>'
      +'<div class="btn-row"><button class="btn" data-tact="copy-v">'+ICONS.copy+"verifier</button>"
      +'<button class="btn" data-tact="copy-c">'+ICONS.copy+"challenge</button></div>"
      +'<p class="note">'+B("أرسل challenge مع طلب التفويض، واحتفظ بـ verifier لطلب الرمز. يُولّد كلاهما على جهازك.",
        "Send the challenge with the authorize request; keep the verifier for the token request. Both are generated on your device.")+'</p>'
      +msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function b64url(bytes){
      return bytesToBase64(bytes).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
    }
    function gen(){
      var raw=new Uint8Array(48);
      crypto.getRandomValues(raw);
      var verifier=b64url(raw);
      crypto.subtle.digest("SHA-256",new TextEncoder().encode(verifier))
        .then(function(buf){
          var challenge=b64url(new Uint8Array(buf));
          F(ws,"verifier").value=verifier;s.verifier=verifier;
          F(ws,"challenge").value=challenge;s.challenge=challenge;
          showMsg(ws,B("زوج PKCE جديد جاهز","New PKCE pair ready"),"ok");
        });
    }
    onAct(ws,"gen",gen);
    onAct(ws,"copy-v",function(){copyText(F(ws,"verifier").value);});
    onAct(ws,"copy-c",function(){copyText(F(ws,"challenge").value);});
    if(!F(ws,"verifier").value)gen();
  }
};
IMPL["string-escape"]=ioTool({
  monoIn:true,monoOut:true,
  buttons:[
    ["js","JavaScript / JSON",true,function(v){
      return JSON.stringify(v).slice(1,-1);
    }],
    ["sql","SQL",false,function(v){
      return "'"+v.replace(/'/g,"''")+"'";
    }],
    ["shell","Shell",false,function(v){
      return "'"+v.replace(/'/g,"'\\''")+"'";
    }],
    ["unescape",BL("فك التهريب","Unescape"),false,function(v){
      try{return JSON.parse('"'+v.replace(/"/g,'\\"').replace(/\\\\"/g,'\\"')+'"');}
      catch(e){
        return v.replace(/\\n/g,"\n").replace(/\\t/g,"\t")
          .replace(/\\r/g,"\r").replace(/\\\\/g,"\\");
      }
    }]
  ]
});
IMPL["bit-operations"]=calcTool(
  function(s){
    return '<div class="field-2">'
      +numHTML(s,"a",B("العدد الأول A","First number A"),12,1)
      +numHTML(s,"b",B("العدد الثاني B","Second number B"),10,1)
      +'</div>';
  },
  [["bit-and","A AND B"],["bit-or","A OR B"],["bit-xor","A XOR B"],
   ["bit-not","NOT A"],["bit-shl","A << 1"],["bit-shr","A >> 1"]],
  function(s,ws){
    var a=numOf(s,"a"),b=numOf(s,"b");
    var ids=["bit-and","bit-or","bit-xor","bit-not","bit-shl","bit-shr"];
    if(a==null||b==null){ids.forEach(function(id){setTile(ws,id,"—");});return;}
    a=Math.trunc(a);b=Math.trunc(b);
    function show(n){
      return n+" · 0x"+(n>>>0).toString(16).toUpperCase()
        +" · "+(n>>>0).toString(2);
    }
    setTile(ws,"bit-and",show(a&b));
    setTile(ws,"bit-or",show(a|b));
    setTile(ws,"bit-xor",show(a^b));
    setTile(ws,"bit-not",show(~a));
    setTile(ws,"bit-shl",show(a<<1));
    setTile(ws,"bit-shr",show(a>>1));
  }
);
IMPL["ulid-generator"]={
  html:function(s){
    return '<div style="max-width:240px">'
      +numHTML(s,"count",B("العدد","How many"),5,1)+'</div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="gen">'
      +ICONS.refresh+t("generate")+'</button>'
      +'<button class="btn" data-tact="copy-out">'+ICONS.copy+t("copy")+'</button></div>'
      +'<div style="margin-top:14px">'+taHTML(s,"out","ULID",true)+'</div>'+msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    var ALPH="0123456789ABCDEFGHJKMNPQRSTVWXYZ";
    function ulid(){
      var time=Date.now(),out="";
      for(var i=9;i>=0;i--){out=ALPH[time%32]+out;time=Math.floor(time/32);}
      var raw=new Uint8Array(10);
      crypto.getRandomValues(raw);
      var bits=0,val=0;
      for(var j=0;j<raw.length;j++){
        val=(val<<8)|raw[j];bits+=8;
        while(bits>=5){bits-=5;out+=ALPH[(val>>>bits)&31];}
      }
      return out.slice(0,26);
    }
    function gen(){
      var n=Math.max(1,Math.min(500,parseInt(F(ws,"count").value,10)||5));
      var lines=[];
      for(var i=0;i<n;i++)lines.push(ulid());
      F(ws,"out").value=lines.join("\n");s.out=lines.join("\n");
    }
    onAct(ws,"gen",gen);
    onAct(ws,"copy-out",function(){copyText(F(ws,"out").value);});
    if(!F(ws,"out").value)gen();
  }
};
IMPL["ipv6-tool"]=ioTool({
  monoIn:true,monoOut:true,ph:"2001:db8::1",
  buttons:[
    ["expand",BL("وسّع","Expand"),true,function(v){
      var parts=parseIpv6(v);
      return parts.map(function(p){
        return p.toString(16).padStart(4,"0");}).join(":");
    }],
    ["compress",BL("اضغط","Compress"),false,function(v){
      var parts=parseIpv6(v);
      var bestStart=-1,bestLen=0,curStart=-1,curLen=0;
      parts.forEach(function(p,i){
        if(p===0){if(curStart<0){curStart=i;curLen=1;}else curLen++;}
        else{
          if(curLen>bestLen){bestLen=curLen;bestStart=curStart;}
          curStart=-1;curLen=0;
        }
      });
      if(curLen>bestLen){bestLen=curLen;bestStart=curStart;}
      var hex=parts.map(function(p){return p.toString(16);});
      if(bestLen<2)return hex.join(":");
      var left=hex.slice(0,bestStart).join(":");
      var right=hex.slice(bestStart+bestLen).join(":");
      return (left?left:"")+"::"+(right?right:"");
    }]
  ]
});
function parseIpv6(v){
  v=String(v||"").trim().toLowerCase();
  if(!v)throw new Error(B("اكتب عنوان IPv6 أولاً","Enter an IPv6 address first"));
  var halves=v.split("::");
  if(halves.length>2)throw new Error(B("عنوان IPv6 غير صالح","Invalid IPv6 address"));
  function side(str){
    if(!str)return [];
    return str.split(":").map(function(p){
      if(!/^[0-9a-f]{1,4}$/.test(p))
        throw new Error(B("جزء غير صالح: ","Invalid group: ")+p);
      return parseInt(p,16);
    });
  }
  var left=side(halves[0]),right=halves.length===2?side(halves[1]):[];
  if(halves.length===1){
    if(left.length!==8)
      throw new Error(B("العنوان الكامل يحتاج 8 مجموعات أو :: للاختصار",
        "A full address needs 8 groups, or :: to shorten"));
    return left;
  }
  var missing=8-left.length-right.length;
  if(missing<1)throw new Error(B("عنوان IPv6 غير صالح","Invalid IPv6 address"));
  var zeros=[];for(var i=0;i<missing;i++)zeros.push(0);
  return left.concat(zeros,right);
}
/* ---- Text ---- */
IMPL["zalgo-text"]=ioTool({
  live:true,
  extraTop:function(s){
    return '<div style="margin-bottom:14px">'
      +rangeHTML(s,"amt",B("درجة التراكم","Intensity"),1,30,8)+'</div>';
  },
  bind:function(s,ws,run){
    var r=F(ws,"amt");
    if(r)r.addEventListener("input",function(){run(0);});
  },
  buttons:[["z",BL("زخرف","Zalgo-fy"),true,function(v,s){
    var amt=s.amt==null?8:s.amt;
    var up=["\u030d","\u030e","\u0304","\u0305","\u033f","\u0311","\u0306","\u0310","\u0352","\u0357","\u0351","\u0307","\u0308","\u030a","\u0342","\u0343","\u0344","\u034a","\u034b","\u034c","\u0303","\u0302","\u030c","\u0350","\u0300","\u0301","\u030b","\u030f","\u0312","\u0313","\u0314","\u033d","\u0309","\u0363","\u0364","\u0365","\u0366","\u0367","\u0368","\u0369","\u036a","\u036b","\u036c","\u036d","\u036e","\u036f","\u033e","\u035b","\u0346","\u031a"];
    var mid=["\u0315","\u031b","\u0340","\u0341","\u0358","\u0321","\u0322","\u0327","\u0328","\u0334","\u0335","\u0336","\u034f","\u035c","\u035d","\u035e","\u035f","\u0360","\u0362","\u0338","\u0337","\u0361","\u0489"];
    var down=["\u0316","\u0317","\u0318","\u0319","\u031c","\u031d","\u031e","\u031f","\u0320","\u0324","\u0325","\u0326","\u0329","\u032a","\u032b","\u032c","\u032d","\u032e","\u032f","\u0330","\u0331","\u0332","\u0333","\u0339","\u033a","\u033b","\u033c","\u0345","\u0347","\u0348","\u0349","\u034d","\u034e","\u0353","\u0354","\u0355","\u0356","\u0359","\u035a","\u0323"];
    function pick(arr){return arr[randBelow(arr.length)];}
    return Array.from(v).map(function(ch){
      if(/\s/.test(ch))return ch;
      var out=ch;
      for(var i=0;i<amt;i++)out+=pick(up);
      for(var j=0;j<Math.ceil(amt/2);j++)out+=pick(mid);
      for(var k=0;k<amt;k++)out+=pick(down);
      return out;
    }).join("");
  }]]
});
IMPL["upside-down-text"]=ioTool({
  live:true,
  buttons:[["flip",BL("اقلب","Flip"),true,function(v){
    var map={a:"ɐ",b:"q",c:"ɔ",d:"p",e:"ǝ",f:"ɟ",g:"ƃ",h:"ɥ",i:"ᴉ",j:"ɾ",k:"ʞ",l:"l",m:"ɯ",n:"u",o:"o",p:"d",q:"b",r:"ɹ",s:"s",t:"ʇ",u:"n",v:"ʌ",w:"ʍ",x:"x",y:"ʎ",z:"z",
      A:"∀",B:"𐐒",C:"Ɔ",D:"ᗡ",E:"Ǝ",F:"Ⅎ",G:"Ɔ",H:"H",I:"I",J:"ſ",K:"ʞ",L:"˥",M:"W",N:"N",O:"O",P:"Ԁ",Q:"Ό",R:"ᴚ",S:"S",T:"⊥",U:"∩",V:"Λ",W:"M",X:"X",Y:"⅄",Z:"Z",
      "0":"0","1":"Ɩ","2":"ᄅ","3":"Ɛ","4":"ㄣ","5":"ϛ","6":"9","7":"ㄥ","8":"8","9":"6",
      ".":"˙",",":"'","?":"¿","!":"¡","'":",",'"':"„","(" :")",")":"(","[":"]","]":"[","{":"}","}":"{","<":">",">":"<","&":"⅋","_":"‾"};
    return Array.from(v).reverse().map(function(ch){
      return map[ch]||ch;
    }).join("");
  }]]
});
IMPL["braille-converter"]=ioTool({
  live:true,monoOut:true,
  buttons:[
    ["t2b",BL("نص → برايل","Text → Braille"),true,function(v){
      var map={a:"⠁",b:"⠃",c:"⠉",d:"⠙",e:"⠑",f:"⠋",g:"⠛",h:"⠓",i:"⠊",j:"⠚",
        k:"⠅",l:"⠇",m:"⠍",n:"⠝",o:"⠕",p:"⠏",q:"⠟",r:"⠗",s:"⠎",t:"⠞",
        u:"⠥",v:"⠧",w:"⠺",x:"⠭",y:"⠽",z:"⠵",
        "1":"⠁","2":"⠃","3":"⠉","4":"⠙","5":"⠑","6":"⠋","7":"⠛","8":"⠓","9":"⠊","0":"⠚",
        ".":"⠲",",":"⠂","?":"⠦","!":"⠖","'":"⠄","-":"⠤"," ":"⠀"};
      var out="",numMode=false;
      Array.from(v).forEach(function(ch){
        if(/[0-9]/.test(ch)){
          if(!numMode){out+="⠼";numMode=true;}
          out+=map[ch];
        }else{
          numMode=false;
          if(/[A-Z]/.test(ch))out+="⠠"+(map[ch.toLowerCase()]||ch);
          else out+=map[ch.toLowerCase()]||ch;
        }
      });
      return out;
    }],
    ["b2t",BL("برايل → نص","Braille → Text"),false,function(v){
      var rev={"⠁":"a","⠃":"b","⠉":"c","⠙":"d","⠑":"e","⠋":"f","⠛":"g","⠓":"h","⠊":"i","⠚":"j",
        "⠅":"k","⠇":"l","⠍":"m","⠝":"n","⠕":"o","⠏":"p","⠟":"q","⠗":"r","⠎":"s","⠞":"t",
        "⠥":"u","⠧":"v","⠺":"w","⠭":"x","⠽":"y","⠵":"z",
        "⠲":".","⠂":",","⠦":"?","⠖":"!","⠄":"'","⠤":"-","⠀":" "};
      var digits={a:"1",b:"2",c:"3",d:"4",e:"5",f:"6",g:"7",h:"8",i:"9",j:"0"};
      var out="",numMode=false,capNext=false;
      Array.from(v).forEach(function(ch){
        if(ch==="⠼"){numMode=true;return;}
        if(ch==="⠠"){capNext=true;return;}
        var letter=rev[ch];
        if(letter==null){out+=ch;numMode=false;return;}
        if(numMode&&digits[letter]){out+=digits[letter];return;}
        numMode=false;
        out+=capNext?letter.toUpperCase():letter;
        capNext=false;
      });
      return out;
    }]
  ]
});
IMPL["nato-phonetic"]=ioTool({
  live:true,
  buttons:[
    ["n",BL("إلى كلمات الناتو","To NATO words"),true,function(v){
      var map={a:"Alfa",b:"Bravo",c:"Charlie",d:"Delta",e:"Echo",f:"Foxtrot",
        g:"Golf",h:"Hotel",i:"India",j:"Juliett",k:"Kilo",l:"Lima",m:"Mike",
        n:"November",o:"Oscar",p:"Papa",q:"Quebec",r:"Romeo",s:"Sierra",
        t:"Tango",u:"Uniform",v:"Victor",w:"Whiskey",x:"X-ray",y:"Yankee",z:"Zulu",
        "0":"Zero","1":"One","2":"Two","3":"Three","4":"Four","5":"Five",
        "6":"Six","7":"Seven","8":"Eight","9":"Nine"};
      return Array.from(v).map(function(ch){
        if(/\s/.test(ch))return "·";
        return map[ch.toLowerCase()]||ch;
      }).join(" ");
    }],
    ["r",BL("من كلمات الناتو","From NATO words"),false,function(v){
      var rev={alfa:"A",bravo:"B",charlie:"C",delta:"D",echo:"E",foxtrot:"F",
        golf:"G",hotel:"H",india:"I",juliett:"J",kilo:"K",lima:"L",mike:"M",
        november:"N",oscar:"O",papa:"P",quebec:"Q",romeo:"R",sierra:"S",
        tango:"T",uniform:"U",victor:"V",whiskey:"W","x-ray":"X",yankee:"Y",zulu:"Z",
        zero:"0",one:"1",two:"2",three:"3",four:"4",five:"5",six:"6",
        seven:"7",eight:"8",nine:"9","·":" "};
      return v.trim().split(/\s+/).map(function(w){
        return rev[w.toLowerCase()]||w;
      }).join("");
    }]
  ]
});
IMPL["arabic-number-words"]={
  html:function(s){
    return '<div class="field-2">'
      +numHTML(s,"n",B("العدد","Number"),1250,1)
      +textHTML(s,"cur",B("العملة (اختياري، مثال: ليرة سورية)","Currency (optional)"))
      +'</div>'
      +'<div class="out-box" id="anw-out" dir="rtl" style="font-size:1.15rem"></div>'
      +'<div class="btn-row"><button class="btn" data-tact="copy-out">'
      +ICONS.copy+t("copy")+'</button></div>'+msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function words(n){
      var ones=["","واحد","اثنان","ثلاثة","أربعة","خمسة","ستة","سبعة","ثمانية","تسعة",
        "عشرة","أحد عشر","اثنا عشر","ثلاثة عشر","أربعة عشر","خمسة عشر","ستة عشر",
        "سبعة عشر","ثمانية عشر","تسعة عشر"];
      var tens=["","","عشرون","ثلاثون","أربعون","خمسون","ستون","سبعون","ثمانون","تسعون"];
      var hundreds=["","مئة","مئتان","ثلاثمئة","أربعمئة","خمسمئة","ستمئة","سبعمئة","ثمانمئة","تسعمئة"];
      function under1000(x){
        var parts=[];
        var h=Math.floor(x/100),rest=x%100;
        if(h)parts.push(hundreds[h]);
        if(rest){
          if(rest<20)parts.push(ones[rest]);
          else{
            var t=Math.floor(rest/10),o=rest%10;
            parts.push(o?ones[o]+" و"+tens[t]:tens[t]);
          }
        }
        return parts.join(" و");
      }
      if(n===0)return "صفر";
      var scales=[
        {v:1e9,one:"مليار",two:"ملياران",few:"مليارات",many:"ملياراً"},
        {v:1e6,one:"مليون",two:"مليونان",few:"ملايين",many:"مليوناً"},
        {v:1e3,one:"ألف",two:"ألفان",few:"آلاف",many:"ألفاً"}
      ];
      var parts=[];
      scales.forEach(function(sc){
        var q=Math.floor(n/sc.v);
        if(!q)return;
        n%=sc.v;
        if(q===1)parts.push(sc.one);
        else if(q===2)parts.push(sc.two);
        else if(q>=3&&q<=10)parts.push(under1000(q)+" "+sc.few);
        else parts.push(under1000(q)+" "+sc.many);
      });
      if(n)parts.push(under1000(n));
      return parts.join(" و");
    }
    function update(){
      var raw=F(ws,"n").value,cur=F(ws,"cur").value.trim();
      var n=parseFloat(raw);
      var out=$("#anw-out",ws);
      if(isNaN(n)||n<0||n>999999999999){
        out.textContent="—";
        showMsg(ws,B("أدخل عدداً بين 0 و999,999,999,999","Enter a number from 0 to 999,999,999,999"),"err");
        return;
      }
      showMsg(ws,"","");
      var whole=Math.floor(n),frac=Math.round((n-whole)*100);
      var text=words(whole);
      if(frac)text+=" و"+words(frac)+" "+B("من مئة","hundredths");
      if(cur)text+=" "+cur;
      out.textContent=text;
    }
    $all("input",ws).forEach(function(el){
      el.addEventListener("input",update);
    });
    onAct(ws,"copy-out",function(){copyText($("#anw-out",ws).textContent);});
    update();
  }
};
/* ---- Design ---- */
function cssGenTool(fieldsHTML,previewInner,build){
  return {
    html:function(s){
      return fieldsHTML(s)
        +(previewInner?previewBoxHTML(previewInner):"")
        +'<div style="margin-top:14px">'+taHTML(s,"out","CSS",true)+'</div>'
        +'<div class="btn-row"><button class="btn" data-tact="copy-out">'
        +ICONS.copy+t("copy")+'</button></div>'+msgHTML();
    },
    bind:function(s,ws){
      bindCommon(s,ws);
      function update(){
        var css=build(s,ws);
        F(ws,"out").value=css;s.out=css;
      }
      $all("input,select,textarea",ws).forEach(function(el){
        if(el.id==="f-out")return;
        el.addEventListener("input",update);
        el.addEventListener("change",update);
      });
      onAct(ws,"copy-out",function(){copyText(F(ws,"out").value);});
      update();
    }
  };
}
IMPL["css-clamp"]=cssGenTool(
  function(s){
    return '<div class="field-2">'
      +numHTML(s,"minSize",B("أصغر مقاس خط (px)","Min font size (px)"),16,1)
      +numHTML(s,"maxSize",B("أكبر مقاس خط (px)","Max font size (px)"),40,1)
      +numHTML(s,"minVw",B("عند عرض شاشة (px)","At viewport width (px)"),360,10)
      +numHTML(s,"maxVw",B("حتى عرض شاشة (px)","Up to viewport width (px)"),1280,10)
      +'</div>';
  },
  '<div id="clamp-demo" style="font-weight:800;line-height:1.2">Utilix Aa عربي</div>',
  function(s,ws){
    var minS=parseFloat(F(ws,"minSize").value)||16;
    var maxS=parseFloat(F(ws,"maxSize").value)||40;
    var minV=parseFloat(F(ws,"minVw").value)||360;
    var maxV=parseFloat(F(ws,"maxVw").value)||1280;
    if(maxV<=minV)maxV=minV+1;
    var slope=(maxS-minS)/(maxV-minV);
    var intercept=minS-slope*minV;
    var preferred="calc("+fmtNum(intercept,2)+"px + "+fmtNum(slope*100,3)+"vw)";
    var css="font-size: clamp("+minS+"px, "+preferred+", "+maxS+"px);";
    var demo=$("#clamp-demo",ws);
    if(demo)demo.style.cssText="font-weight:800;line-height:1.2;"+css;
    return css;
  }
);
IMPL["css-grid-areas"]=cssGenTool(
  function(s){
    return taHTML(s,"areas",
      B("ارسم الشبكة: اسم منطقة في كل خلية، وصف في كل سطر (نقطة = فارغ)",
        "Sketch the grid: one area name per cell, one row per line (. = empty)"),
      true,"header header header\nsidebar main main\nfooter footer footer");
  },
  '<div id="grid-demo" style="display:grid;gap:8px;min-height:150px"></div>',
  function(s,ws){
    var raw=F(ws,"areas").value.trim()||"header header\nsidebar main";
    var rows=raw.split(/\r?\n/).map(function(line){
      return line.trim().split(/\s+/).filter(Boolean);
    }).filter(function(r){return r.length;});
    var cols=Math.max.apply(null,rows.map(function(r){return r.length;}));
    rows=rows.map(function(r){
      while(r.length<cols)r.push(".");
      return r;
    });
    var names=[];
    rows.forEach(function(r){r.forEach(function(n){
      if(n!=="."&&names.indexOf(n)===-1)names.push(n);});});
    var areaCss=rows.map(function(r){
      return '    "'+r.join(" ")+'"';
    }).join("\n");
    var css=".layout {\n  display: grid;\n  gap: 16px;\n"
      +"  grid-template-columns: repeat("+cols+", 1fr);\n"
      +"  grid-template-areas:\n"+areaCss+";\n}\n"
      +names.map(function(n){
        return "."+n+" { grid-area: "+n+"; }";
      }).join("\n");
    var demo=$("#grid-demo",ws);
    if(demo){
      demo.style.gridTemplateColumns="repeat("+cols+", 1fr)";
      demo.style.gridTemplateAreas=rows.map(function(r){
        return '"'+r.join(" ")+'"';}).join(" ");
      demo.innerHTML=names.map(function(n){
        return '<div style="grid-area:'+esc(n)
          +';background:var(--accent);color:#fff;border-radius:10px;'
          +'display:flex;align-items:center;justify-content:center;'
          +'min-height:44px;font-weight:700">'+esc(n)+'</div>';
      }).join("");
    }
    return css;
  }
);
IMPL["css-selection"]=cssGenTool(
  function(s){
    return '<div class="field-2">'
      +colorFieldHTML(s,"bg",B("لون خلفية التحديد","Selection background"),"#4f46e5")
      +colorFieldHTML(s,"fg",B("لون النص المحدد","Selected text colour"),"#ffffff")
      +'</div>';
  },
  '<p id="sel-demo" style="margin:0;font-size:1.05rem">'
    +"Utilix — "+B("ظلّل هذا النص لترى لون التحديد","highlight this text to see the selection colour")+'</p>',
  function(s,ws){
    var bg=F(ws,"bg").value,fg=F(ws,"fg").value;
    s.bg=bg;s.fg=fg;
    var style=$("#sel-style",ws);
    if(!style){
      style=document.createElement("style");
      style.id="sel-style";
      ws.appendChild(style);
    }
    style.textContent="#sel-demo::selection{background:"+bg+";color:"+fg+"}";
    return "::selection {\n  background: "+bg+";\n  color: "+fg+";\n}";
  }
);
IMPL["css-focus-ring"]=cssGenTool(
  function(s){
    return '<div class="field-2">'
      +colorFieldHTML(s,"color",B("لون الحلقة","Ring colour"),"#4f46e5")
      +numHTML(s,"width",B("السماكة (px)","Width (px)"),3,1)
      +numHTML(s,"offset",B("الإزاحة (px)","Offset (px)"),2,1)
      +numHTML(s,"radius",B("استدارة الزوايا (px)","Corner radius (px)"),8,1)
      +'</div>';
  },
  '<button type="button" id="focus-demo" class="btn primary">'
    +B("اضغط Tab للوصول إليّ","Tab to me")+'</button>',
  function(s,ws){
    var color=F(ws,"color").value;s.color=color;
    var w=Math.max(1,parseFloat(F(ws,"width").value)||3);
    var off=Math.max(0,parseFloat(F(ws,"offset").value)||0);
    var rad=Math.max(0,parseFloat(F(ws,"radius").value)||0);
    var style=$("#focus-style",ws);
    if(!style){
      style=document.createElement("style");
      style.id="focus-style";
      ws.appendChild(style);
    }
    style.textContent="#focus-demo:focus-visible{outline:"+w+"px solid "+color
      +";outline-offset:"+off+"px;border-radius:"+rad+"px}";
    return ":focus-visible {\n  outline: "+w+"px solid "+color+";\n"
      +"  outline-offset: "+off+"px;\n}";
  }
);
IMPL["css-list-style"]=cssGenTool(
  function(s){
    return '<div class="field-2">'
      +selectHTML(s,"marker",B("نوع العلامة","Marker type"),[
        ["disc","● disc"],["circle","○ circle"],["square","■ square"],
        ["decimal","1. decimal"],["lower-alpha","a. lower-alpha"],
        ["upper-roman","I. upper-roman"],["custom",B("رمز مخصص","Custom symbol")]])
      +textHTML(s,"symbol",B("الرمز المخصص","Custom symbol"),"✦")
      +colorFieldHTML(s,"color",B("لون العلامة","Marker colour"),"#4f46e5")
      +numHTML(s,"size",B("حجم العلامة (%)","Marker size (%)"),110,5)
      +'</div>';
  },
  '<ul id="list-demo" style="text-align:start;display:inline-block;margin:0">'
    +'<li>'+B("عنصر أول","First item")+'</li><li>'+B("عنصر ثانٍ","Second item")
    +'</li><li>'+B("عنصر ثالث","Third item")+'</li></ul>',
  function(s,ws){
    var marker=F(ws,"marker").value;s.marker=marker;
    var symbol=F(ws,"symbol").value||"✦";
    var color=F(ws,"color").value;s.color=color;
    var size=Math.max(50,parseFloat(F(ws,"size").value)||110);
    var style=$("#list-style-el",ws);
    if(!style){
      style=document.createElement("style");
      style.id="list-style-el";
      ws.appendChild(style);
    }
    var listCss=marker==="custom"
      ?"#list-demo{list-style:none}#list-demo li::before{content:\""
        +symbol.replace(/"/g,"")+" \";color:"+color+";font-size:"+size+"%}"
      :"#list-demo{list-style-type:"+marker+"}"
        +"#list-demo li::marker{color:"+color+";font-size:"+size+"%}";
    style.textContent=listCss;
    if(marker==="custom")
      return "ul {\n  list-style: none;\n}\nli::before {\n  content: \""
        +symbol+" \";\n  color: "+color+";\n  font-size: "+size+"%;\n}";
    return "ul {\n  list-style-type: "+marker+";\n}\nli::marker {\n"
      +"  color: "+color+";\n  font-size: "+size+"%;\n}";
  }
);
/* ---- Files (office / ebook / audio tags) ---- */
function zipXmlTool(cfg){
  return fileTextTool({
    accept:cfg.accept,outLabel:cfg.outLabel,download:cfg.download,
    read:function(s,ws,file){
      if(!window.JSZip)throw new Error(t("libMissing"));
      return JSZip.loadAsync(file).then(function(zip){
        return cfg.read(zip,file);
      });
    }
  });
}
function xmlTextOf(xml,tagPattern){
  var doc=new DOMParser().parseFromString(xml,"text/xml");
  var out=[];
  var nodes=doc.getElementsByTagName("*");
  for(var i=0;i<nodes.length;i++){
    if(tagPattern.test(nodes[i].localName||nodes[i].tagName))
      out.push(nodes[i].textContent);
  }
  return out;
}
IMPL["docx-to-text"]=zipXmlTool({
  accept:".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  outLabel:BL("نص المستند","Document text"),download:"utilix-document.txt",
  read:function(zip){
    var entry=zip.file("word/document.xml");
    if(!entry)throw new Error(B("لا يبدو هذا ملف DOCX صالحاً","Not a valid DOCX file"));
    return entry.async("string").then(function(xml){
      var doc=new DOMParser().parseFromString(xml,"text/xml");
      var paras=doc.getElementsByTagName("*"),lines=[];
      for(var i=0;i<paras.length;i++){
        if((paras[i].localName||"")==="p"){
          var texts=paras[i].getElementsByTagName("*"),line="";
          for(var j=0;j<texts.length;j++){
            var ln=texts[j].localName||"";
            if(ln==="t")line+=texts[j].textContent;
            else if(ln==="tab")line+="\t";
            else if(ln==="br")line+="\n";
          }
          lines.push(line);
        }
      }
      var text=lines.join("\n").replace(/\n{3,}/g,"\n\n").trim();
      if(!text)throw new Error(B("المستند فارغ من النص","The document has no text"));
      return {out:text,msg:lines.length+" "+B("فقرة","paragraphs")
        +" · "+text.split(/\s+/).length+" "+B("كلمة","words")};
    });
  }
});
IMPL["xlsx-to-csv"]=zipXmlTool({
  accept:".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  outLabel:BL("بيانات الورقة الأولى CSV","First sheet as CSV"),
  download:"utilix-sheet.csv",
  read:function(zip){
    var sheetEntry=zip.file(/xl\/worksheets\/sheet\d+\.xml$/)[0];
    if(!sheetEntry)throw new Error(B("لا يبدو هذا ملف XLSX صالحاً","Not a valid XLSX file"));
    var sharedEntry=zip.file("xl/sharedStrings.xml");
    var sharedP=sharedEntry?sharedEntry.async("string").then(function(xml){
      var doc=new DOMParser().parseFromString(xml,"text/xml");
      var items=doc.getElementsByTagName("*"),strings=[];
      for(var i=0;i<items.length;i++){
        if((items[i].localName||"")==="si"){
          var ts=items[i].getElementsByTagName("*"),txt="";
          for(var j=0;j<ts.length;j++)
            if((ts[j].localName||"")==="t")txt+=ts[j].textContent;
          strings.push(txt);
        }
      }
      return strings;
    }):Promise.resolve([]);
    return Promise.all([sharedP,sheetEntry.async("string")]).then(function(res){
      var shared=res[0];
      var doc=new DOMParser().parseFromString(res[1],"text/xml");
      var rowNodes=doc.getElementsByTagName("*"),rows=[];
      function colIndex(ref){
        var letters=/^[A-Z]+/.exec(ref||"");
        if(!letters)return 0;
        var n=0;
        for(var i=0;i<letters[0].length;i++)
          n=n*26+(letters[0].charCodeAt(i)-64);
        return n-1;
      }
      for(var i=0;i<rowNodes.length;i++){
        if((rowNodes[i].localName||"")!=="row")continue;
        var cells=rowNodes[i].getElementsByTagName("*"),row=[];
        for(var j=0;j<cells.length;j++){
          if((cells[j].localName||"")!=="c")continue;
          var idx=colIndex(cells[j].getAttribute("r"));
          var type=cells[j].getAttribute("t");
          var vEl=null,isEl=null,inner=cells[j].getElementsByTagName("*");
          for(var k=0;k<inner.length;k++){
            if((inner[k].localName||"")==="v")vEl=inner[k];
            if((inner[k].localName||"")==="t")isEl=inner[k];
          }
          var val="";
          if(type==="s"&&vEl)val=shared[parseInt(vEl.textContent,10)]||"";
          else if(type==="inlineStr"&&isEl)val=isEl.textContent;
          else if(vEl)val=vEl.textContent;
          while(row.length<idx)row.push("");
          row[idx]=val;
        }
        rows.push(row);
      }
      if(!rows.length)throw new Error(B("الورقة فارغة","The sheet is empty"));
      return {out:rowsToCSV(rows),
        msg:rows.length+" "+B("صف — الورقة الأولى فقط","rows — first sheet only")};
    });
  }
});
IMPL["pptx-to-text"]=zipXmlTool({
  accept:".pptx,application/vnd.openxmlformats-officedocument.presentationml.presentation",
  outLabel:BL("نص الشرائح","Slide text"),download:"utilix-slides.txt",
  read:function(zip){
    var slides=zip.file(/ppt\/slides\/slide\d+\.xml$/).sort(function(a,b){
      return a.name.localeCompare(b.name,undefined,{numeric:true});
    });
    if(!slides.length)throw new Error(B("لا يبدو هذا ملف PPTX صالحاً","Not a valid PPTX file"));
    return Promise.all(slides.map(function(sl){
      return sl.async("string");
    })).then(function(xmls){
      var parts=xmls.map(function(xml,i){
        var texts=xmlTextOf(xml,/^t$/);
        return "— "+B("شريحة","Slide")+" "+(i+1)+" —\n"+texts.join("\n");
      });
      return {out:parts.join("\n\n"),
        msg:slides.length+" "+B("شريحة","slides")};
    });
  }
});
IMPL["epub-info"]=zipXmlTool({
  accept:".epub,application/epub+zip",
  outLabel:BL("بيانات الكتاب","Book info"),
  read:function(zip){
    var container=zip.file("META-INF/container.xml");
    if(!container)throw new Error(B("لا يبدو هذا ملف EPUB صالحاً","Not a valid EPUB file"));
    return container.async("string").then(function(xml){
      var m=/full-path="([^"]+)"/.exec(xml);
      if(!m)throw new Error(B("تعذّر العثور على ملف وصف الكتاب","Book descriptor not found"));
      var opf=zip.file(m[1]);
      if(!opf)throw new Error(B("ملف وصف الكتاب مفقود","Book descriptor missing"));
      return opf.async("string");
    }).then(function(xml){
      var doc=new DOMParser().parseFromString(xml,"text/xml");
      function meta(name){
        var nodes=doc.getElementsByTagName("*");
        for(var i=0;i<nodes.length;i++)
          if((nodes[i].localName||"")===name)return nodes[i].textContent.trim();
        return "";
      }
      var lines=[];
      function add(label,val){if(val)lines.push(label+": "+val);}
      add(B("العنوان","Title"),meta("title"));
      add(B("المؤلف","Author"),meta("creator"));
      add(B("اللغة","Language"),meta("language"));
      add(B("الناشر","Publisher"),meta("publisher"));
      add(B("تاريخ النشر","Published"),meta("date"));
      add(B("المعرّف","Identifier"),meta("identifier"));
      var desc=meta("description");
      if(desc)lines.push("\n"+B("الوصف","Description")+":\n"
        +desc.replace(/<[^>]+>/g,"").slice(0,600));
      var items=doc.getElementsByTagName("*"),chapters=[];
      for(var i=0;i<items.length;i++){
        if((items[i].localName||"")==="item"
          &&/xhtml|html/.test(items[i].getAttribute("media-type")||""))
          chapters.push(items[i].getAttribute("href"));
      }
      if(chapters.length){
        lines.push("\n"+B("ملفات المحتوى","Content files")
          +" ("+chapters.length+"):");
        chapters.slice(0,60).forEach(function(c){lines.push("· "+c);});
      }
      return {out:lines.join("\n"),
        msg:B("قُرئت بيانات الكتاب من ملف EPUB نفسه","Read from the EPUB file itself")};
    });
  }
});
IMPL["mp3-id3"]=fileTextTool({
  accept:".mp3,audio/mpeg",
  outLabel:BL("وسوم ID3","ID3 tags"),
  read:function(s,ws,file){
    return file.arrayBuffer().then(function(buf){
      var bytes=new Uint8Array(buf);
      function str(off,len,enc){
        var slice=bytes.subarray(off,off+len);
        try{
          return new TextDecoder(enc||"utf-8").decode(slice)
            .replace(/\0+$/g,"").trim();
        }catch(e){return "";}
      }
      var lines=[];
      if(bytes.length>10&&bytes[0]===0x49&&bytes[1]===0x44&&bytes[2]===0x33){
        var major=bytes[3];
        var size=((bytes[6]&0x7f)<<21)|((bytes[7]&0x7f)<<14)
          |((bytes[8]&0x7f)<<7)|(bytes[9]&0x7f);
        var names={TIT2:B("العنوان","Title"),TPE1:B("الفنان","Artist"),
          TALB:B("الألبوم","Album"),TYER:B("السنة","Year"),
          TDRC:B("السنة","Year"),TCON:B("النوع","Genre"),
          TRCK:B("رقم المقطع","Track"),TCOM:B("الملحن","Composer"),
          TPE2:B("فنان الألبوم","Album artist")};
        var pos=10,end=Math.min(bytes.length,10+size);
        while(pos+10<=end){
          var id=str(pos,4,"ascii");
          if(!/^[A-Z0-9]{4}$/.test(id))break;
          var frameSize=major>=4
            ?((bytes[pos+4]&0x7f)<<21)|((bytes[pos+5]&0x7f)<<14)
              |((bytes[pos+6]&0x7f)<<7)|(bytes[pos+7]&0x7f)
            :(bytes[pos+4]<<24)|(bytes[pos+5]<<16)
              |(bytes[pos+6]<<8)|bytes[pos+7];
          if(frameSize<=0||pos+10+frameSize>bytes.length+10)break;
          if(names[id]){
            var encByte=bytes[pos+10];
            var enc=encByte===1?"utf-16":encByte===2?"utf-16be"
              :encByte===3?"utf-8":"windows-1256";
            var val=str(pos+11,frameSize-1,enc);
            if(val)lines.push(names[id]+": "+val);
          }
          pos+=10+frameSize;
        }
        lines.unshift("ID3v2."+major);
      }
      if(bytes.length>=128){
        var tail=bytes.subarray(bytes.length-128);
        if(tail[0]===0x54&&tail[1]===0x41&&tail[2]===0x47){
          function tstr(off,len){
            return new TextDecoder("windows-1256")
              .decode(tail.subarray(off,off+len)).replace(/\0+$/g,"").trim();
          }
          lines.push("ID3v1:");
          if(tstr(3,30))lines.push(B("العنوان","Title")+": "+tstr(3,30));
          if(tstr(33,30))lines.push(B("الفنان","Artist")+": "+tstr(33,30));
          if(tstr(63,30))lines.push(B("الألبوم","Album")+": "+tstr(63,30));
          if(tstr(93,4))lines.push(B("السنة","Year")+": "+tstr(93,4));
        }
      }
      if(!lines.length)
        throw new Error(B("لا توجد وسوم ID3 في هذا الملف","No ID3 tags in this file"));
      return {out:lines.join("\n"),
        msg:B("قُرئت الوسوم من الملف نفسه دون رفع","Tags read locally, nothing uploaded")};
    });
  }
});
/* ---- Utilities ---- */
IMPL["zodiac-sign"]=calcTool(
  function(s){
    return '<div class="field-2">'
      +numHTML(s,"day",B("يوم الميلاد","Birth day"),15,1)
      +selectHTML(s,"month",B("شهر الميلاد","Birth month"),[
        ["1",B("كانون الثاني","January")],["2",B("شباط","February")],
        ["3",B("آذار","March")],["4",B("نيسان","April")],
        ["5",B("أيار","May")],["6",B("حزيران","June")],
        ["7",B("تموز","July")],["8",B("آب","August")],
        ["9",B("أيلول","September")],["10",B("تشرين الأول","October")],
        ["11",B("تشرين الثاني","November")],["12",B("كانون الأول","December")]])
      +'</div>';
  },
  [["zo-sign",BL("البرج","Sign")],["zo-dates",BL("فترته","Dates")],
   ["zo-element",BL("العنصر","Element")]],
  function(s,ws){
    var day=Math.trunc(numOf(s,"day")||0);
    var month=parseInt(F(ws,"month").value,10)||1;s.month=String(month);
    var signs=[
      [120,"الجدي","Capricorn","22 Dec – 19 Jan","ترابي","Earth"],
      [219,"الدلو","Aquarius","20 Jan – 18 Feb","هوائي","Air"],
      [321,"الحوت","Pisces","19 Feb – 20 Mar","مائي","Water"],
      [420,"الحمل","Aries","21 Mar – 19 Apr","ناري","Fire"],
      [521,"الثور","Taurus","20 Apr – 20 May","ترابي","Earth"],
      [621,"الجوزاء","Gemini","21 May – 20 Jun","هوائي","Air"],
      [723,"السرطان","Cancer","21 Jun – 22 Jul","مائي","Water"],
      [823,"الأسد","Leo","23 Jul – 22 Aug","ناري","Fire"],
      [923,"العذراء","Virgo","23 Aug – 22 Sep","ترابي","Earth"],
      [1023,"الميزان","Libra","23 Sep – 22 Oct","هوائي","Air"],
      [1122,"العقرب","Scorpio","23 Oct – 21 Nov","مائي","Water"],
      [1222,"القوس","Sagittarius","22 Nov – 21 Dec","ناري","Fire"],
      [1232,"الجدي","Capricorn","22 Dec – 19 Jan","ترابي","Earth"]
    ];
    if(day<1||day>31){
      ["zo-sign","zo-dates","zo-element"].forEach(function(id){
        setTile(ws,id,"—");});
      showMsg(ws,B("اليوم يجب أن يكون بين 1 و31","Day must be 1–31"),"err");
      return;
    }
    showMsg(ws,"","");
    var key=month*100+day,found=signs[signs.length-1];
    for(var i=0;i<signs.length;i++){
      if(key<signs[i][0]){found=signs[i];break;}
    }
    setTile(ws,"zo-sign",B(found[1],found[2]));
    setTile(ws,"zo-dates",found[3]);
    setTile(ws,"zo-element",B(found[4],found[5]));
  }
);
IMPL["water-intake"]=calcTool(
  function(s){
    return '<div class="field-2">'
      +numHTML(s,"weight",B("الوزن (كغ)","Weight (kg)"),70,1)
      +numHTML(s,"exercise",B("رياضة يومياً (دقيقة)","Exercise per day (min)"),30,5)
      +selectHTML(s,"climate",B("الجو","Climate"),[
        ["normal",B("معتدل","Mild")],["hot",B("حار","Hot")],
        ["veryhot",B("حار جداً","Very hot")]])
      +'</div>';
  },
  [["wa-litres",BL("ماء يومياً","Water per day")],
   ["wa-glasses",BL("أكواب (250 مل)","Glasses (250 ml)")],
   ["wa-bottles",BL("قارورات (500 مل)","Bottles (500 ml)")]],
  function(s,ws){
    var w=numOf(s,"weight"),ex=numOf(s,"exercise")||0;
    var climate=F(ws,"climate").value;s.climate=climate;
    if(w==null||w<=0){
      ["wa-litres","wa-glasses","wa-bottles"].forEach(function(id){
        setTile(ws,id,"—");});
      return;
    }
    var ml=w*35+Math.max(0,ex)*12;
    if(climate==="hot")ml*=1.15;
    if(climate==="veryhot")ml*=1.3;
    setTile(ws,"wa-litres",fmtNum(ml/1000,2)+" L");
    setTile(ws,"wa-glasses",fmtNum(ml/250,1));
    setTile(ws,"wa-bottles",fmtNum(ml/500,1));
    showMsg(ws,B("تقدير عام (35 مل لكل كغ + تعويض الرياضة والحرارة) — عطشك ولون البول دليلان أدق.",
      "A general estimate (35 ml/kg + exercise and heat) — thirst and urine colour are better guides."),"ok");
  }
);
IMPL["caffeine-calculator"]=calcTool(
  function(s){
    return '<div class="field-2">'
      +numHTML(s,"mg",B("كمية الكافيين (ملغ)","Caffeine amount (mg)"),95,5)
      +numHTML(s,"hours",B("ساعات منذ الشرب","Hours since drinking"),4,"0.5")
      +'</div><p class="note">'
      +B("مرجع سريع: قهوة مفلترة ≈ 95 ملغ، إسبريسو ≈ 63، شاي ≈ 47، مشروب طاقة ≈ 80.",
        "Quick reference: filter coffee ≈ 95 mg, espresso ≈ 63, tea ≈ 47, energy drink ≈ 80.")
      +'</p>';
  },
  [["cf-left",BL("المتبقي الآن","Left in you now")],
   ["cf-pct",BL("النسبة المتبقية","Percent remaining")],
   ["cf-sleep",BL("ينخفض تحت 50 ملغ بعد","Below 50 mg after")]],
  function(s,ws){
    var mg=numOf(s,"mg"),h=numOf(s,"hours");
    if(mg==null||h==null||mg<=0||h<0){
      ["cf-left","cf-pct","cf-sleep"].forEach(function(id){
        setTile(ws,id,"—");});
      return;
    }
    var halfLife=5.5;
    var left=mg*Math.pow(0.5,h/halfLife);
    setTile(ws,"cf-left",fmtNum(left,0)+" mg");
    setTile(ws,"cf-pct",fmtNum(left/mg*100,0)+"%");
    if(left<=50)setTile(ws,"cf-sleep",B("الآن","now"));
    else{
      var extra=halfLife*Math.log2(left/50);
      setTile(ws,"cf-sleep",fmtNum(extra,1)+" "+B("ساعة","hours"));
    }
    showMsg(ws,B("بنصف عمر تقريبي 5.5 ساعة — يختلف بين الأشخاص والأدوية والحمل.",
      "Using a ~5.5 h half-life — it varies by person, medication and pregnancy."),"ok");
  }
);
IMPL["ring-size"]=calcTool(
  function(s){
    return '<div class="field-2">'
      +numHTML(s,"diameter",B("القطر الداخلي (مم)","Inner diameter (mm)"),17.3,"0.1")
      +'</div><p class="note">'
      +B("قِس قطر خاتم يناسبك من الداخل، أو لف خيطاً حول إصبعك وقِس محيطه ثم اقسمه على π.",
        "Measure a ring that fits (inner diameter), or wrap string round your finger and divide circumference by π.")
      +'</p>';
  },
  [["rs-us",BL("المقاس الأمريكي","US size")],
   ["rs-eu",BL("المقاس الأوروبي","EU size")],
   ["rs-circ",BL("المحيط الداخلي","Inner circumference")]],
  function(s,ws){
    var d=numOf(s,"diameter");
    if(d==null||d<10||d>30){
      ["rs-us","rs-eu","rs-circ"].forEach(function(id){
        setTile(ws,id,"—");});
      if(d!=null)showMsg(ws,B("القطر المعتاد بين 14 و22 مم تقريباً",
        "Typical diameters are roughly 14–22 mm"),"err");
      return;
    }
    showMsg(ws,"","");
    var circ=Math.PI*d;
    var us=(circ-44.2)/2.55+3;
    setTile(ws,"rs-us",fmtNum(Math.round(us*2)/2,1));
    setTile(ws,"rs-eu",fmtNum(Math.round(circ),0));
    setTile(ws,"rs-circ",fmtNum(circ,1)+" mm");
  }
);
IMPL["lottery-picker"]={
  html:function(s){
    return '<div class="field-3">'
      +numHTML(s,"count",B("عدد الأرقام","Numbers to pick"),6,1)
      +numHTML(s,"max",B("من 1 إلى","From 1 to"),49,1)
      +numHTML(s,"bonus",B("أرقام إضافية","Bonus numbers"),1,1)
      +'</div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="gen">'
      +ICONS.dice+B("اختر الأرقام","Pick numbers")+'</button>'
      +'<button class="btn" data-tact="copy-out">'+ICONS.copy+t("copy")+'</button></div>'
      +'<div class="out-box" id="lot-out" style="font-size:1.3rem;text-align:center"></div>'
      +msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function pick(count,max){
      var pool=[];
      for(var i=1;i<=max;i++)pool.push(i);
      var out=[];
      for(var j=0;j<count&&pool.length;j++)
        out.push(pool.splice(randBelow(pool.length),1)[0]);
      return out.sort(function(a,b){return a-b;});
    }
    function gen(){
      var count=Math.max(1,parseInt(F(ws,"count").value,10)||6);
      var max=Math.max(count,parseInt(F(ws,"max").value,10)||49);
      var bonus=Math.max(0,Math.min(5,parseInt(F(ws,"bonus").value,10)||0));
      var main=pick(count,max);
      var extra=bonus?pick(bonus,max):[];
      $("#lot-out",ws).textContent=main.join("  ·  ")
        +(extra.length?"   +   "+extra.join("  ·  "):"");
      showMsg(ws,B("اختيار عشوائي آمن التوليد — لا يزيد فرص الفوز، فقط يوفّر الحيرة.",
        "Cryptographically random picks — they don't raise your odds, just save the dithering."),"ok");
    }
    onAct(ws,"gen",gen);
    onAct(ws,"copy-out",function(){
      copyText($("#lot-out",ws).textContent);});
    gen();
  }
};
/* ---- Business ---- */
IMPL["npv-irr"]={
  html:function(s){
    return '<div class="field-2">'
      +numHTML(s,"initial",B("الاستثمار الأولي","Initial investment"),10000,100)
      +numHTML(s,"rate",B("معدل الخصم السنوي (%)","Discount rate (%/year)"),10,"0.5")
      +'</div>'
      +'<div style="margin-top:14px">'
      +taHTML(s,"flows",B("التدفقات النقدية السنوية (رقم في كل سطر)",
        "Yearly cash flows (one per line)"),true,"3000\n3500\n4000\n4500")
      +'</div>'
      +tilesHTML([["npv-val","NPV"],["irr-val","IRR"],
        ["npv-verdict",BL("الحكم","Verdict")]],"c3")
      +msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function update(){
      var initial=parseFloat(F(ws,"initial").value);
      var rate=parseFloat(F(ws,"rate").value);
      var flows=F(ws,"flows").value.split(/[\n,;]+/)
        .map(function(x){return parseFloat(x);})
        .filter(function(x){return !isNaN(x);});
      if(isNaN(initial)||isNaN(rate)||!flows.length){
        ["npv-val","irr-val","npv-verdict"].forEach(function(id){
          setTile(ws,id,"—");});
        return;
      }
      function npv(r){
        var total=-initial;
        flows.forEach(function(f,i){total+=f/Math.pow(1+r,i+1);});
        return total;
      }
      var value=npv(rate/100);
      setTile(ws,"npv-val",fmtNum(value,0));
      var lo=-0.9,hi=10,irr=null;
      if(npv(lo)*npv(hi)<0){
        for(var i=0;i<100;i++){
          var mid=(lo+hi)/2;
          if(npv(lo)*npv(mid)<=0)hi=mid;else lo=mid;
        }
        irr=(lo+hi)/2*100;
      }
      setTile(ws,"irr-val",irr==null?"—":fmtNum(irr,1)+"%");
      setTile(ws,"npv-verdict",value>0
        ?B("مربح فوق معدل الخصم","Beats the discount rate")
        :value<0?B("لا يغطي معدل الخصم","Below the discount rate")
        :B("نقطة التعادل","Break-even"));
      showMsg(ws,flows.length+" "+B("سنة تدفقات","years of cash flows"),"ok");
    }
    $all("input,textarea",ws).forEach(function(el){
      el.addEventListener("input",update);
    });
    update();
  }
};
IMPL["depreciation"]={
  html:function(s){
    return '<div class="field-2">'
      +numHTML(s,"cost",B("كلفة الأصل","Asset cost"),12000,100)
      +numHTML(s,"salvage",B("القيمة المتبقية أخيراً","Salvage value"),2000,100)
      +numHTML(s,"years",B("العمر الإنتاجي (سنوات)","Useful life (years)"),5,1)
      +selectHTML(s,"method",B("الطريقة","Method"),[
        ["straight",B("القسط الثابت","Straight-line")],
        ["declining",B("الرصيد المتناقص (مضاعف)","Declining balance (double)")]])
      +'</div>'
      +'<div style="margin-top:14px">'
      +taHTML(s,"out",B("جدول الإهلاك","Depreciation schedule"),true)+'</div>'
      +'<div class="btn-row"><button class="btn" data-tact="copy-out">'
      +ICONS.copy+t("copy")+'</button></div>'+msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function update(){
      var cost=parseFloat(F(ws,"cost").value);
      var salvage=parseFloat(F(ws,"salvage").value)||0;
      var years=Math.max(1,Math.min(50,parseInt(F(ws,"years").value,10)||5));
      var method=F(ws,"method").value;s.method=method;
      if(isNaN(cost)||cost<=0||salvage>=cost){
        F(ws,"out").value="";
        showMsg(ws,B("الكلفة يجب أن تتجاوز القيمة المتبقية",
          "Cost must exceed salvage value"),"err");
        return;
      }
      showMsg(ws,"","");
      var lines=[B("السنة","Year")+"\t"+B("الإهلاك","Depreciation")
        +"\t"+B("القيمة الدفترية","Book value")];
      var book=cost;
      for(var y=1;y<=years;y++){
        var dep;
        if(method==="straight")dep=(cost-salvage)/years;
        else{
          dep=book*(2/years);
          if(book-dep<salvage)dep=book-salvage;
        }
        if(y===years)dep=book-salvage;
        book-=dep;
        lines.push(y+"\t"+fmtNum(dep,0)+"\t"+fmtNum(book,0));
      }
      F(ws,"out").value=lines.join("\n");s.out=lines.join("\n");
    }
    $all("input,select",ws).forEach(function(el){
      if(el.id==="f-out")return;
      el.addEventListener("input",update);
      el.addEventListener("change",update);
    });
    onAct(ws,"copy-out",function(){copyText(F(ws,"out").value);});
    update();
  }
};
IMPL["rent-vs-buy"]=calcTool(
  function(s){
    return '<div class="field-2">'
      +numHTML(s,"rent",B("الإيجار الشهري","Monthly rent"),600,50)
      +numHTML(s,"price",B("سعر المنزل","Home price"),150000,1000)
      +numHTML(s,"down",B("الدفعة الأولى (%)","Down payment (%)"),20,1)
      +numHTML(s,"rate",B("فائدة القرض (%)","Loan rate (%)"),6,"0.1")
      +numHTML(s,"years",B("سنوات المقارنة","Years to compare"),10,1)
      +numHTML(s,"growth",B("ارتفاع قيمة المنزل سنوياً (%)","Home value growth (%/year)"),3,"0.5")
      +'</div>';
  },
  [["rvb-rent",BL("كلفة الإيجار الكلية","Total rent cost")],
   ["rvb-buy",BL("كلفة الشراء الصافية","Net buying cost")],
   ["rvb-verdict",BL("الأرخص","Cheaper option")]],
  function(s,ws){
    var rent=numOf(s,"rent"),price=numOf(s,"price"),down=numOf(s,"down");
    var rate=numOf(s,"rate"),years=numOf(s,"years"),growth=numOf(s,"growth");
    if([rent,price,down,rate,years,growth].some(function(x){
      return x==null;})||price<=0||years<=0){
      ["rvb-rent","rvb-buy","rvb-verdict"].forEach(function(id){
        setTile(ws,id,"—");});
      return;
    }
    var months=Math.round(years*12);
    var rentTotal=rent*months;
    var loan=price*(1-down/100);
    var mr=rate/100/12,term=360;
    var pay=mr>0?loan*mr/(1-Math.pow(1+mr,-term)):loan/term;
    var balance=loan,interestPaid=0;
    for(var i=0;i<Math.min(months,term);i++){
      var interest=balance*mr;
      interestPaid+=interest;
      balance-=pay-interest;
    }
    var upkeep=price*0.01*years;
    var futureValue=price*Math.pow(1+growth/100,years);
    var equity=futureValue-Math.max(0,balance);
    var buyNet=price*down/100+pay*Math.min(months,term)+upkeep-equity;
    setTile(ws,"rvb-rent",fmtNum(rentTotal,0));
    setTile(ws,"rvb-buy",fmtNum(buyNet,0));
    setTile(ws,"rvb-verdict",buyNet<rentTotal
      ?B("الشراء","Buying"):B("الإيجار","Renting"));
    showMsg(ws,B("تقريب: قرض 30 سنة، صيانة 1% سنوياً، دون ضرائب أو تأمين أو كلفة فرصة الدفعة الأولى.",
      "Approximation: 30-year loan, 1%/yr upkeep, excluding taxes, insurance and down-payment opportunity cost."),"ok");
  }
);
IMPL["discount-stack"]=calcTool(
  function(s){
    return '<div class="field-3">'
      +numHTML(s,"price",B("السعر الأصلي","Original price"),200,10)
      +numHTML(s,"d1",B("الخصم الأول (%)","First discount (%)"),30,1)
      +numHTML(s,"d2",B("الخصم الإضافي (%)","Extra discount (%)"),20,1)
      +'</div>';
  },
  [["ds-final",BL("السعر النهائي","Final price")],
   ["ds-effective",BL("الخصم الفعلي","Effective discount")],
   ["ds-saved",BL("وفّرت","You saved")]],
  function(s,ws){
    var price=numOf(s,"price"),d1=numOf(s,"d1"),d2=numOf(s,"d2");
    if(price==null||d1==null||d2==null||price<0){
      ["ds-final","ds-effective","ds-saved"].forEach(function(id){
        setTile(ws,id,"—");});
      return;
    }
    var after1=price*(1-d1/100);
    var final=after1*(1-d2/100);
    var effective=price>0?(1-final/price)*100:0;
    setTile(ws,"ds-final",fmtNum(final,2));
    setTile(ws,"ds-effective",fmtNum(effective,1)+"%");
    setTile(ws,"ds-saved",fmtNum(price-final,2));
    showMsg(ws,B("بعد الخصم الأول: ","After first discount: ")
      +fmtNum(after1,2)+" · "+B("وليس ","not ")+(d1+d2)+"% "
      +B("كما يبدو","as it looks"),"ok");
  }
);
IMPL["aov-calculator"]=calcTool(
  function(s){
    return '<div class="field-3">'
      +numHTML(s,"revenue",B("إيراد الفترة","Period revenue"),50000,1000)
      +numHTML(s,"orders",B("عدد الطلبات","Number of orders"),800,10)
      +numHTML(s,"target",B("هدف المبيعات","Sales target"),80000,1000)
      +'</div>';
  },
  [["aov-val","AOV"],
   ["aov-needed",BL("طلبات لبلوغ الهدف","Orders to hit target")],
   ["aov-extra",BL("طلبات إضافية","Extra orders needed")]],
  function(s,ws){
    var revenue=numOf(s,"revenue"),orders=numOf(s,"orders");
    var target=numOf(s,"target");
    if(revenue==null||orders==null||orders<=0){
      ["aov-val","aov-needed","aov-extra"].forEach(function(id){
        setTile(ws,id,"—");});
      return;
    }
    var aov=revenue/orders;
    setTile(ws,"aov-val",fmtNum(aov,2));
    if(target!=null&&aov>0){
      var needed=Math.ceil(target/aov);
      setTile(ws,"aov-needed",fmtNum(needed,0));
      setTile(ws,"aov-extra",fmtNum(Math.max(0,needed-orders),0));
    }else{
      setTile(ws,"aov-needed","—");
      setTile(ws,"aov-extra","—");
    }
  }
);
/* ---- Social ---- */
IMPL["mailto-builder"]=linkTool(
  function(s){
    return '<div class="field-2">'
      +textHTML(s,"to",B("البريد المستلم","Recipient email"),"hello@example.com",true)
      +textHTML(s,"subject",B("الموضوع","Subject"))
      +textHTML(s,"cc","CC","",true)
      +textHTML(s,"bcc","BCC","",true)
      +'</div><div style="margin-top:14px">'
      +taHTML(s,"body",B("نص الرسالة","Message body"))+'</div>';
  },
  function(s,ws){
    var to=F(ws,"to").value.trim();
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to))
      return {err:B("اكتب بريداً صحيحاً","Enter a valid email address")};
    var params=[];
    [["subject",F(ws,"subject").value],["cc",F(ws,"cc").value.trim()],
     ["bcc",F(ws,"bcc").value.trim()],["body",F(ws,"body").value]]
      .forEach(function(pair){
        if(pair[1])params.push(pair[0]+"="+encodeURIComponent(pair[1]));
      });
    return {url:"mailto:"+to+(params.length?"?"+params.join("&"):"")};
  }
);
IMPL["share-link-builder"]={
  html:function(s){
    return '<div class="field-2">'
      +textHTML(s,"url",B("رابط الصفحة","Page URL"),"https://example.com/page",true)
      +textHTML(s,"title",B("عنوان أو نص المشاركة","Share title / text"))
      +'</div><div id="share-links" style="margin-top:16px"></div>'+msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function update(){
      var url=F(ws,"url").value.trim(),title=F(ws,"title").value.trim();
      var box=$("#share-links",ws);
      if(!/^https?:\/\//.test(url)){
        box.innerHTML="";
        showMsg(ws,B("اكتب رابطاً يبدأ بـ https://","Enter a URL starting with https://"),"err");
        return;
      }
      showMsg(ws,"","");
      var u=encodeURIComponent(url),t2=encodeURIComponent(title);
      var networks=[
        ["X","https://twitter.com/intent/tweet?url="+u+"&text="+t2],
        ["Facebook","https://www.facebook.com/sharer/sharer.php?u="+u],
        ["LinkedIn","https://www.linkedin.com/sharing/share-offsite/?url="+u],
        ["WhatsApp","https://wa.me/?text="+encodeURIComponent(
          (title?title+" ":"")+url)],
        ["Telegram","https://t.me/share/url?url="+u+"&text="+t2],
        ["Pinterest","https://pinterest.com/pin/create/button/?url="+u
          +"&description="+t2]
      ];
      box.innerHTML=networks.map(function(n){
        return '<div class="file-item" style="margin-bottom:8px"><b>'+n[0]
          +'</b><span style="word-break:break-all">'+esc(n[1])+'</span>'
          +'<button class="btn" data-copy-link="'+esc(n[1])+'">'
          +ICONS.copy+t("copy")+'</button></div>';
      }).join("");
      $all("[data-copy-link]",box).forEach(function(b){
        b.addEventListener("click",function(){
          copyText(b.getAttribute("data-copy-link"));
        });
      });
    }
    $all("input",ws).forEach(function(el){
      el.addEventListener("input",update);
    });
    update();
  }
};
IMPL["youtube-thumbnail"]={
  html:function(s){
    return textHTML(s,"url",B("رابط فيديو يوتيوب أو معرّفه",
      "YouTube video link or ID"),"https://www.youtube.com/watch?v=…",true)
      +'<div class="btn-row"><button class="btn primary" data-tact="go">'
      +ICONS.image+B("اجلب الصور المصغّرة","Get thumbnails")+'</button></div>'
      +'<div id="yt-out"></div>'+msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    onAct(ws,"go",function(){
      var raw=F(ws,"url").value.trim();
      var m=/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/.exec(raw)
        ||/^([A-Za-z0-9_-]{11})$/.exec(raw);
      if(!m){
        showMsg(ws,B("لم أتعرف على رابط يوتيوب صالح","That is not a recognisable YouTube link"),"err");
        return;
      }
      showMsg(ws,"","");
      var id=m[1];
      var sizes=[
        ["maxresdefault","1280×720"],["sddefault","640×480"],
        ["hqdefault","480×360"],["mqdefault","320×180"],
        ["default","120×90"]
      ];
      $("#yt-out",ws).innerHTML=sizes.map(function(sz){
        var src="https://i.ytimg.com/vi/"+id+"/"+sz[0]+".jpg";
        return '<div style="margin-top:16px"><img class="preview-img" src="'
          +src+'" alt="" loading="lazy">'
          +'<div class="btn-row"><a class="btn" href="'+src
          +'" target="_blank" rel="noopener">'+ICONS.download
          +sz[0]+" · "+sz[1]+'</a></div></div>';
      }).join("")
      +'<p class="note">'+B("قد لا توجد الصورة الأكبر (maxres) لكل فيديو — عندها تظهر صورة رمادية صغيرة.",
        "The largest size may not exist for every video — then a small grey placeholder appears.")+'</p>';
    });
  }
};
IMPL["meme-generator"]=imageTool({
  goLabel:BL("اصنع الميم ونزّله","Make & download meme"),
  controls:function(s){
    return '<div class="field-2" style="margin-top:18px">'
      +textHTML(s,"top",B("النص العلوي","Top text"))
      +textHTML(s,"bottom",B("النص السفلي","Bottom text"))
      +'</div>';
  },
  run:function(s,ws,img){
    var top=F(ws,"top").value.trim().toUpperCase();
    var bottom=F(ws,"bottom").value.trim().toUpperCase();
    var cv=document.createElement("canvas");
    cv.width=img.naturalWidth;cv.height=img.naturalHeight;
    var ctx=cv.getContext("2d");
    ctx.drawImage(img,0,0);
    function drawText(text,y,baseline){
      if(!text)return;
      var size=Math.max(20,Math.round(cv.width/10));
      ctx.font="900 "+size+"px Impact, 'Arial Black', sans-serif";
      while(ctx.measureText(text).width>cv.width*0.92&&size>12){
        size-=4;
        ctx.font="900 "+size+"px Impact, 'Arial Black', sans-serif";
      }
      ctx.textAlign="center";
      ctx.textBaseline=baseline;
      ctx.lineWidth=Math.max(2,size/9);
      ctx.strokeStyle="#000000";
      ctx.fillStyle="#ffffff";
      ctx.strokeText(text,cv.width/2,y);
      ctx.fillText(text,cv.width/2,y);
    }
    drawText(top,cv.height*0.03,"top");
    drawText(bottom,cv.height*0.97,"bottom");
    canvasBlob(cv,"image/png",1,function(b){
      if(b)showImageResult(ws,b,"utilix-meme.png");
    });
  }
});
IMPL["emoji-combo"]={
  html:function(s){
    return '<div style="max-width:320px">'
      +selectHTML(s,"mood",B("المزاج","Mood"),[
        ["happy",B("سعيد","Happy")],["love",B("حب","Love")],
        ["work",B("عمل ونجاح","Work & success")],
        ["nature",B("طبيعة","Nature")],["food",B("طعام","Food")],
        ["party",B("احتفال","Party")],["calm",B("هدوء","Calm")]])
      +'</div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="gen">'
      +ICONS.refresh+t("generate")+'</button>'
      +'<button class="btn" data-tact="copy-out">'+ICONS.copy+t("copy")+'</button></div>'
      +'<div class="out-box" id="emoji-out" style="font-size:1.6rem;text-align:center"></div>'
      +msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    var pools={
      happy:["😀","😄","😁","🌞","🎈","✨","🌈","😎","🤗","🥳"],
      love:["❤️","💕","💖","😍","🥰","💌","🌹","💘","😘","💞"],
      work:["💼","📈","🚀","💡","🎯","🏆","💻","📊","🔥","✅"],
      nature:["🌿","🌸","🌊","🏔️","🌅","🦋","🌲","☀️","🌙","🍃"],
      food:["🍕","🍔","🍣","🍰","☕","🍓","🥑","🍜","🧁","🍇"],
      party:["🎉","🎊","🥳","🍾","🎂","🎁","🪩","🎶","✨","🎆"],
      calm:["🧘","🍵","🌙","🕯️","🌊","📖","🌸","☁️","🕊️","💤"]
    };
    function gen(){
      var mood=F(ws,"mood").value;s.mood=mood;
      var pool=pools[mood].slice(),out=[];
      var count=4+randBelow(3);
      for(var i=0;i<count;i++)
        out.push(pool.splice(randBelow(pool.length),1)[0]);
      $("#emoji-out",ws).textContent=out.join(" ");
    }
    onAct(ws,"gen",gen);
    onAct(ws,"copy-out",function(){
      copyText($("#emoji-out",ws).textContent);});
    F(ws,"mood").addEventListener("change",gen);
    gen();
  }
};
/* ---- Security ---- */
IMPL["ssh-fingerprint"]=ioTool({
  monoIn:true,monoOut:true,
  ph:"ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAI… user@host",
  buttons:[["fp",BL("احسب البصمة","Compute fingerprint"),true,function(v){
    var parts=v.trim().split(/\s+/);
    var b64=parts.length>=2?parts[1]:parts[0];
    var bytes;
    try{bytes=base64ToBytes(b64);}catch(e){
      throw new Error(B("المفتاح ليس Base64 صالحاً","Key is not valid Base64"));
    }
    return crypto.subtle.digest("SHA-256",bytes).then(function(buf){
      var fp="SHA256:"+bytesToBase64(new Uint8Array(buf)).replace(/=+$/,"");
      return {out:fp,
        msg:(parts.length>=2?parts[0]+" · ":"")
          +B("نفس الصيغة التي يعرضها OpenSSH","Same format OpenSSH displays")};
    });
  }]]
});
IMPL["iban-generator"]=calcTool(
  function(s){
    return '<div class="field-2">'
      +textHTML(s,"country",B("رمز الدولة (حرفان)","Country code (2 letters)"),"DE",true)
      +textHTML(s,"account",B("رقم الحساب / BBAN","Account number / BBAN"),"370400440532013000",true)
      +'</div><p class="note">'
      +B("يُكمل أرقام التحقق فقط — تأكد أن طول BBAN يطابق دولة الحساب.",
        "This only computes check digits — make sure the BBAN length matches the country.")
      +'</p>';
  },
  [["ib-out","IBAN"],["ib-pretty",BL("بمسافات","Grouped")]],
  function(s,ws){
    var country=F(ws,"country").value.trim().toUpperCase();
    var bban=F(ws,"account").value.replace(/[\s-]/g,"").toUpperCase();
    if(!/^[A-Z]{2}$/.test(country)||!/^[A-Z0-9]{4,30}$/.test(bban)){
      setTile(ws,"ib-out","—");setTile(ws,"ib-pretty","—");
      return;
    }
    function numeric(str){
      return str.split("").map(function(ch){
        return /[0-9]/.test(ch)?ch:String(ch.charCodeAt(0)-55);
      }).join("");
    }
    var rearranged=numeric(bban+country+"00");
    var remainder=0;
    for(var i=0;i<rearranged.length;i++)
      remainder=(remainder*10+parseInt(rearranged[i],10))%97;
    var check=String(98-remainder).padStart(2,"0");
    var iban=country+check+bban;
    setTile(ws,"ib-out",iban);
    setTile(ws,"ib-pretty",iban.replace(/(.{4})/g,"$1 ").trim());
  }
);
IMPL["luhn-generator"]=calcTool(
  function(s){
    return '<div class="field-2">'
      +textHTML(s,"prefix",B("البادئة (أرقام)","Prefix (digits)"),"424242424242424",true)
      +'</div>';
  },
  [["lu-out",BL("الرقم الكامل","Full number")],
   ["lu-check",BL("رقم التحقق","Check digit")]],
  function(s,ws){
    var prefix=F(ws,"prefix").value.replace(/[\s-]/g,"");
    if(!/^\d{2,18}$/.test(prefix)){
      setTile(ws,"lu-out","—");setTile(ws,"lu-check","—");
      return;
    }
    for(var check=0;check<=9;check++){
      var full=prefix+check,sum=0;
      for(var i=0;i<full.length;i++){
        var d=parseInt(full[full.length-1-i],10);
        if(i%2===1){d*=2;if(d>9)d-=9;}
        sum+=d;
      }
      if(sum%10===0){
        setTile(ws,"lu-out",full.replace(/(.{4})/g,"$1 ").trim());
        setTile(ws,"lu-check",String(check));
        showMsg(ws,B("رقم صالح البنية لاختبار النماذج — ليس بطاقة حقيقية.",
          "Structurally valid for form testing — not a real card."),"ok");
        return;
      }
    }
  }
);
IMPL["ecdsa-keygen"]={
  html:function(s){
    return '<div class="btn-row"><button class="btn primary" data-tact="gen">'
      +ICONS.key+B("ولّد زوج مفاتيح ECDSA","Generate ECDSA key pair")+'</button></div>'
      +'<div class="ws-grid" style="margin-top:16px">'
      +taHTML(s,"pub",B("المفتاح العام (PEM)","Public key (PEM)"),true)
      +taHTML(s,"priv",B("المفتاح الخاص (PEM) — احفظه سراً","Private key (PEM) — keep it secret"),true)
      +'</div>'
      +'<div class="btn-row"><button class="btn" data-tact="copy-pub">'
      +ICONS.copy+B("نسخ العام","Copy public")+'</button>'
      +'<button class="btn" data-tact="dl-priv">'+ICONS.download
      +B("تنزيل الخاص","Download private")+'</button></div>'
      +'<p class="note">'+B("منحنى P-256 عبر WebCrypto — لا يغادر المفتاح جهازك.",
        "P-256 curve via WebCrypto — the key never leaves your device.")+'</p>'
      +msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    onAct(ws,"gen",function(){
      if(!window.crypto||!crypto.subtle){
        showMsg(ws,B("المتصفح لا يدعم WebCrypto هنا","WebCrypto is unavailable here"),"err");
        return;
      }
      showMsg(ws,B("جارٍ التوليد…","Generating…"),"ok");
      crypto.subtle.generateKey(
        {name:"ECDSA",namedCurve:"P-256"},true,["sign","verify"])
      .then(function(pair){
        return Promise.all([
          crypto.subtle.exportKey("spki",pair.publicKey),
          crypto.subtle.exportKey("pkcs8",pair.privateKey)
        ]);
      }).then(function(keys){
        var pub=pemEncode("PUBLIC KEY",new Uint8Array(keys[0]));
        var priv=pemEncode("PRIVATE KEY",new Uint8Array(keys[1]));
        F(ws,"pub").value=pub;s.pub=pub;
        F(ws,"priv").value=priv;s.priv=priv;
        showMsg(ws,B("زوج مفاتيح جديد جاهز","New key pair ready"),"ok");
      }).catch(function(e){
        showMsg(ws,String(e&&e.message||e),"err");
      });
    });
    onAct(ws,"copy-pub",function(){copyText(F(ws,"pub").value);});
    onAct(ws,"dl-priv",function(){
      if(F(ws,"priv").value)
        downloadText(F(ws,"priv").value,"utilix-ecdsa-private.pem");
    });
  }
};
IMPL["random-mac"]={
  html:function(s){
    return '<div class="field-2">'
      +numHTML(s,"count",B("العدد","How many"),5,1)
      +selectHTML(s,"format",B("الصيغة","Format"),[
        ["colon","AA:BB:CC:DD:EE:FF"],["hyphen","AA-BB-CC-DD-EE-FF"],
        ["cisco","aabb.ccdd.eeff"],["plain",B("بلا فواصل","No separators")]])
      +'</div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="gen">'
      +ICONS.refresh+t("generate")+'</button>'
      +'<button class="btn" data-tact="copy-out">'+ICONS.copy+t("copy")+'</button></div>'
      +'<div style="margin-top:14px">'+taHTML(s,"out","MAC",true)+'</div>'+msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function oneMac(format){
      var bytes=new Uint8Array(6);
      crypto.getRandomValues(bytes);
      bytes[0]=(bytes[0]&0xfe)|0x02;
      var hex=Array.from(bytes).map(function(b){
        return b.toString(16).padStart(2,"0").toUpperCase();
      });
      if(format==="hyphen")return hex.join("-");
      if(format==="cisco")
        return (hex[0]+hex[1]+"."+hex[2]+hex[3]+"."+hex[4]+hex[5])
          .toLowerCase();
      if(format==="plain")return hex.join("");
      return hex.join(":");
    }
    function gen(){
      var n=Math.max(1,Math.min(200,parseInt(F(ws,"count").value,10)||5));
      var format=F(ws,"format").value;s.format=format;
      var lines=[];
      for(var i=0;i<n;i++)lines.push(oneMac(format));
      F(ws,"out").value=lines.join("\n");s.out=lines.join("\n");
      showMsg(ws,B("عناوين محلية الإدارة (locally administered) لا تصطدم بمصنّع حقيقي.",
        "Locally administered addresses — they won't clash with a real vendor."),"ok");
    }
    onAct(ws,"gen",gen);
    onAct(ws,"copy-out",function(){copyText(F(ws,"out").value);});
    F(ws,"format").addEventListener("change",gen);
    if(!F(ws,"out").value)gen();
  }
};
/* ---- Media ---- */
IMPL["audio-speed"]=audioFileTool({
  goLabel:BL("غيّر السرعة ونزّل WAV","Change speed & download WAV"),
  name:"utilix-speed.wav",
  controls:function(s){return '<div style="margin-top:14px">'
    +rangeHTML(s,"speed",B("السرعة","Speed"),25,300,150,"%")+'</div>'
    +'<p class="note">'+B("تتغير حدة الصوت مع السرعة (أسرع = أحدّ).",
      "Pitch shifts with speed (faster = higher).")+'</p>';},
  transform:function(s,ws,channels){
    var speed=(s.speed==null?150:s.speed)/100;
    for(var c=0;c<channels.length;c++){
      var src=channels[c];
      var outLen=Math.max(1,Math.floor(src.length/speed));
      var out=new Float32Array(outLen);
      for(var i=0;i<outLen;i++){
        var pos=i*speed,idx=Math.floor(pos),frac=pos-idx;
        var a=src[idx]||0,b=src[Math.min(src.length-1,idx+1)]||0;
        out[i]=a+(b-a)*frac;
      }
      channels[c]=out;
    }
  }
});
IMPL["audio-silence-trim"]=audioFileTool({
  goLabel:BL("قصّ الصمت ونزّل WAV","Trim silence & download WAV"),
  name:"utilix-trimmed.wav",
  controls:function(s){return '<div style="margin-top:14px">'
    +rangeHTML(s,"threshold",B("عتبة الصمت","Silence threshold"),1,30,4,"%")+'</div>';},
  transform:function(s,ws,channels){
    var threshold=(s.threshold==null?4:s.threshold)/100;
    var len=channels[0].length,start=0,end=len-1;
    function loud(i){
      for(var c=0;c<channels.length;c++)
        if(Math.abs(channels[c][i])>threshold)return true;
      return false;
    }
    while(start<len&&!loud(start))start++;
    while(end>start&&!loud(end))end--;
    if(start>=len){
      showMsg(ws,B("الملف صامت تقريباً بالكامل — لم يُقص شيء",
        "The file is almost entirely silent — nothing trimmed"),"err");
      return;
    }
    for(var c2=0;c2<channels.length;c2++)
      channels[c2]=channels[c2].slice(start,end+1);
  }
});
IMPL["audio-echo"]=audioFileTool({
  goLabel:BL("أضف الصدى ونزّل WAV","Add echo & download WAV"),
  name:"utilix-echo.wav",
  controls:function(s){return '<div class="field-2" style="margin-top:14px">'
    +numHTML(s,"delay",B("التأخير (مللي ثانية)","Delay (ms)"),280,10)
    +rangeHTML(s,"decay",B("قوة الصدى","Echo strength"),5,90,45,"%")
    +'</div>';},
  transform:function(s,ws,channels,sampleRate){
    var delayMs=Math.max(10,parseFloat(F(ws,"delay").value)||280);
    var decay=(s.decay==null?45:s.decay)/100;
    var delaySamples=Math.floor(delayMs/1000*sampleRate);
    for(var c=0;c<channels.length;c++){
      var src=channels[c];
      var out=new Float32Array(src.length+delaySamples*3);
      out.set(src);
      for(var tap=1;tap<=3;tap++){
        var gain=Math.pow(decay,tap);
        var offset=delaySamples*tap;
        for(var i=0;i<src.length;i++)
          out[i+offset]+=src[i]*gain;
      }
      var peak=0;
      for(var j=0;j<out.length;j++)peak=Math.max(peak,Math.abs(out[j]));
      if(peak>0.98)for(var k=0;k<out.length;k++)out[k]*=0.98/peak;
      channels[c]=out;
    }
  }
});
IMPL["audio-merge"]={
  html:function(s){
    return dropHTML("file","audio/*",true)
      +'<div class="file-list" id="file-list"></div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="go" disabled id="go-btn">'
      +ICONS.download+B("ادمج ونزّل WAV","Merge & download WAV")+'</button></div>'
      +'<p class="note">'+B("اختر ملفين أو أكثر — تُدمج بالترتيب الذي اخترتها به، وتُوحّد القنوات تلقائياً.",
        "Pick two or more files — they join in selection order, channels unified automatically.")+'</p>'
      +msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    var files=[];
    bindDrop(ws,function(fs){
      files=fs;
      $("#file-list",ws).innerHTML=files.map(function(f,i){
        return '<div class="file-item"><b>'+(i+1)+". "+esc(f.name)
          +'</b><span>'+fmtSize(f.size)+'</span></div>';
      }).join("");
      $("#go-btn",ws).disabled=files.length<2;
      if(files.length<2)
        showMsg(ws,B("اختر ملفين على الأقل للدمج","Pick at least two files to merge"),"err");
      else showMsg(ws,"","");
    });
    onAct(ws,"go",function(){
      var ctx=getAudio();
      if(!ctx){
        showMsg(ws,B("المتصفح لا يدعم معالجة الصوت هنا",
          "This browser cannot process audio here"),"err");
        return;
      }
      showMsg(ws,B("جارٍ الدمج…","Merging…"),"ok");
      Promise.all(files.map(function(f){
        return f.arrayBuffer().then(function(buf){
          return ctx.decodeAudioData(buf);
        });
      })).then(function(buffers){
        var sampleRate=buffers[0].sampleRate;
        var channelCount=Math.max.apply(null,buffers.map(function(b){
          return b.numberOfChannels;
        }));
        var total=buffers.reduce(function(sum,b){
          return sum+Math.round(b.duration*sampleRate);
        },0);
        var channels=[];
        for(var c=0;c<channelCount;c++)
          channels.push(new Float32Array(total));
        var offset=0;
        buffers.forEach(function(b){
          var frames=Math.round(b.duration*sampleRate);
          for(var c2=0;c2<channelCount;c2++){
            var src=b.getChannelData(Math.min(c2,b.numberOfChannels-1));
            for(var i=0;i<frames;i++){
              var srcIdx=Math.floor(i*sampleRate/b.sampleRate);
              channels[c2][offset+i]=src[Math.min(src.length-1,srcIdx)]||0;
            }
          }
          offset+=frames;
        });
        downloadBlob(wavBlob(channels,sampleRate),"utilix-merged.wav");
        showMsg(ws,B("دُمج ","Merged ")+buffers.length+" "
          +B("ملفات — المدة الكلية ","files — total ")
          +fmtNum(total/sampleRate,1)+B(" ثانية"," seconds"),"ok");
      }).catch(function(e){
        showMsg(ws,B("تعذّرت قراءة أحد الملفات: ","Could not decode a file: ")
          +(e&&e.message||e),"err");
      });
    });
  }
};
IMPL["guitar-tuner"]={
  html:function(s){
    return '<div class="btn-row"><button class="btn primary" data-tact="toggle" id="tuner-btn">'
      +ICONS.play+B("شغّل الميكروفون","Start microphone")+'</button></div>'
      +tilesHTML([["gt-note",BL("النغمة الأقرب","Nearest note")],
        ["gt-freq",BL("التردد","Frequency")],
        ["gt-cents",BL("الانحراف (سنت)","Deviation (cents)")]],"c3")
      +'<div class="out-box" id="gt-hint" style="text-align:center">'
      +B("أوتار الغيتار القياسية: E2 ‏82.4Hz · A2 ‏110 · D3 ‏146.8 · G3 ‏196 · B3 ‏246.9 · E4 ‏329.6",
        "Standard tuning: E2 82.4Hz · A2 110 · D3 146.8 · G3 196 · B3 246.9 · E4 329.6")
      +'</div>'+msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    var stream=null,analyser=null,raf=null,running=false;
    var NOTE_NAMES=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];
    function autoCorrelate(buf,sampleRate){
      var rms=0;
      for(var i=0;i<buf.length;i++)rms+=buf[i]*buf[i];
      rms=Math.sqrt(rms/buf.length);
      if(rms<0.01)return -1;
      var bestOffset=-1,bestCorr=0,lastCorr=1;
      var maxOffset=Math.floor(sampleRate/60);
      var minOffset=Math.floor(sampleRate/1200);
      for(var offset=minOffset;offset<maxOffset;offset++){
        var corr=0;
        for(var j=0;j<buf.length-offset;j++)
          corr+=Math.abs(buf[j]-buf[j+offset]);
        corr=1-corr/(buf.length-offset);
        if(corr>0.9&&corr>lastCorr&&corr>bestCorr){
          bestCorr=corr;bestOffset=offset;
        }
        lastCorr=corr;
      }
      return bestOffset>0?sampleRate/bestOffset:-1;
    }
    function loop(){
      if(!running)return;
      var buf=new Float32Array(analyser.fftSize);
      analyser.getFloatTimeDomainData(buf);
      var freq=autoCorrelate(buf,analyser.context.sampleRate);
      if(freq>0){
        var midi=Math.round(69+12*Math.log2(freq/440));
        var target=440*Math.pow(2,(midi-69)/12);
        var cents=Math.round(1200*Math.log2(freq/target));
        setTile(ws,"gt-note",NOTE_NAMES[midi%12]+(Math.floor(midi/12)-1));
        setTile(ws,"gt-freq",fmtNum(freq,1)+" Hz");
        setTile(ws,"gt-cents",(cents>0?"+":"")+cents
          +(Math.abs(cents)<=5?" ✓":cents>0?" ↑":" ↓"));
      }
      raf=requestAnimationFrame(loop);
    }
    function stop(){
      running=false;
      if(raf)cancelAnimationFrame(raf);
      if(stream)stream.getTracks().forEach(function(tr){tr.stop();});
      stream=null;
      $("#tuner-btn",ws).innerHTML=ICONS.play
        +B("شغّل الميكروفون","Start microphone");
    }
    onAct(ws,"toggle",function(){
      if(running){stop();return;}
      if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){
        showMsg(ws,B("الميكروفون غير متاح في هذا المتصفح",
          "Microphone is unavailable in this browser"),"err");
        return;
      }
      navigator.mediaDevices.getUserMedia({audio:true}).then(function(st){
        stream=st;
        var ctx=getAudio();
        var source=ctx.createMediaStreamSource(st);
        analyser=ctx.createAnalyser();
        analyser.fftSize=4096;
        source.connect(analyser);
        running=true;
        $("#tuner-btn",ws).innerHTML=ICONS.pause+B("أوقف","Stop");
        showMsg(ws,B("اعزف وتراً واحداً وانتظر استقرار القراءة",
          "Play one string and let the reading settle"),"ok");
        loop();
      }).catch(function(){
        showMsg(ws,B("رُفض إذن الميكروفون أو تعذّر الوصول إليه",
          "Microphone permission denied or unavailable"),"err");
      });
    });
  }
};

