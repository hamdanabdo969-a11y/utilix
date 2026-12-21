/* Utilix — tool implementations (batch 5). Every IMPL entry is a real, working tool. */
"use strict";
/* ================= Batch 5 (tools 262–321) ================= */
function pixelTool(cfg){
  return imageTool({
    goLabel:cfg.goLabel,controls:cfg.controls,
    run:function(s,ws,img){
      var c=document.createElement("canvas");
      c.width=img.naturalWidth;c.height=img.naturalHeight;
      var ctx=c.getContext("2d");ctx.drawImage(img,0,0);
      var data;
      try{data=ctx.getImageData(0,0,c.width,c.height);}
      catch(e){showMsg(ws,B("تعذّرت قراءة بكسلات الصورة","Could not read image pixels"),"err");return;}
      cfg.apply(s,ws,data.data);
      ctx.putImageData(data,0,0);
      canvasBlob(c,"image/png",1,function(b){
        if(b)showImageResult(ws,b,cfg.name);
      });
    }
  });
}
IMPL["image-mirror"]=imageTool({
  goLabel:BL("اعكس ونزّل","Mirror & download"),
  controls:function(s){return '<div style="margin-top:18px">'
    +selectHTML(s,"dir",B("اتجاه العكس","Flip direction"),[
      ["h",B("أفقي (يمين ↔ يسار)","Horizontal (left ↔ right)")],
      ["v",B("عمودي (أعلى ↕ أسفل)","Vertical (top ↕ bottom)")]])+'</div>';},
  run:function(s,ws,img){
    var dir=F(ws,"dir").value;s.dir=dir;
    var c=document.createElement("canvas");
    c.width=img.naturalWidth;c.height=img.naturalHeight;
    var ctx=c.getContext("2d");
    if(dir==="h"){ctx.translate(c.width,0);ctx.scale(-1,1);}
    else{ctx.translate(0,c.height);ctx.scale(1,-1);}
    ctx.drawImage(img,0,0);
    canvasBlob(c,"image/png",1,function(b){
      if(b)showImageResult(ws,b,"utilix-mirrored.png");
    });
  }
});
IMPL["image-invert"]=pixelTool({
  goLabel:BL("اعكس الألوان ونزّل","Invert & download"),name:"utilix-inverted.png",
  apply:function(s,ws,d){
    for(var i=0;i<d.length;i+=4){d[i]=255-d[i];d[i+1]=255-d[i+1];d[i+2]=255-d[i+2];}
  }
});
IMPL["image-threshold"]=pixelTool({
  goLabel:BL("حوّل ونزّل","Convert & download"),name:"utilix-threshold.png",
  controls:function(s){return '<div style="margin-top:18px">'
    +rangeHTML(s,"amt",B("عتبة السطوع","Brightness threshold"),10,245,128)+'</div>';},
  apply:function(s,ws,d){
    var th=s.amt==null?128:s.amt;
    for(var i=0;i<d.length;i+=4){
      var lum=0.299*d[i]+0.587*d[i+1]+0.114*d[i+2];
      var v=lum>=th?255:0;d[i]=v;d[i+1]=v;d[i+2]=v;
    }
  }
});
IMPL["image-posterize"]=pixelTool({
  goLabel:BL("طبّق ونزّل","Posterize & download"),name:"utilix-posterized.png",
  controls:function(s){return '<div style="margin-top:18px">'
    +rangeHTML(s,"amt",B("عدد الدرجات لكل قناة","Levels per channel"),2,16,4)+'</div>';},
  apply:function(s,ws,d){
    var levels=Math.max(2,s.amt||4),step=255/(levels-1);
    for(var i=0;i<d.length;i+=4)for(var k=0;k<3;k++)
      d[i+k]=Math.round(Math.round(d[i+k]/step)*step);
  }
});
IMPL["image-ascii"]=imageTool({
  goLabel:BL("حوّل إلى ASCII","Convert to ASCII"),
  controls:function(s){return '<div style="margin-top:18px">'
    +rangeHTML(s,"amt",B("عرض الرسم بالأحرف","Art width in characters"),40,200,100)+'</div>'
    +'<div style="margin-top:14px">'+taHTML(s,"out",B("رسم ASCII","ASCII art"),true)+'</div>'
    +'<div class="btn-row"><button class="btn" data-tact="copy-out">'+ICONS.copy+t("copy")+'</button>'
    +'<button class="btn" data-tact="dl-out">'+ICONS.download+t("download")+'</button></div>';},
  run:function(s,ws,img){
    var w=Math.max(20,s.amt||100);
    var h=Math.max(1,Math.round(w*(img.naturalHeight/img.naturalWidth)*0.5));
    var c=document.createElement("canvas");c.width=w;c.height=h;
    var ctx=c.getContext("2d");ctx.drawImage(img,0,0,w,h);
    var d;
    try{d=ctx.getImageData(0,0,w,h).data;}
    catch(e){showMsg(ws,B("تعذّرت قراءة بكسلات الصورة","Could not read image pixels"),"err");return;}
    var chars=" .:-=+*#%@".split("").reverse().join("");
    var lines=[];
    for(var y=0;y<h;y++){
      var line="";
      for(var x=0;x<w;x++){
        var i=(y*w+x)*4;
        var lum=(0.299*d[i]+0.587*d[i+1]+0.114*d[i+2])/255;
        line+=chars[Math.min(chars.length-1,Math.floor(lum*chars.length))];
      }
      lines.push(line.replace(/\s+$/,""));
    }
    var out=F(ws,"out");out.value=lines.join("\n");s.out=out.value;
    showMsg(ws,w+"×"+h+" "+B("حرف","characters"),"ok");
  },
  bind:function(s,ws){
    onAct(ws,"copy-out",function(){copyText(F(ws,"out").value);});
    onAct(ws,"dl-out",function(){downloadText(F(ws,"out").value,"utilix-ascii.txt");});
  }
});
IMPL["pdf-metadata"]=pdfSingleTool({
  goLabel:BL("احفظ ونزّل","Save & download"),
  controls:function(s){return '<div class="field-2" style="margin-top:16px">'
    +textHTML(s,"title",B("العنوان","Title"))
    +textHTML(s,"author",B("المؤلف","Author"))
    +textHTML(s,"subject",B("الموضوع","Subject"))
    +textHTML(s,"keywords",B("كلمات مفتاحية (بفواصل)","Keywords (comma separated)"))
    +'</div><p class="note">'+B("اترك أي حقل فارغاً لإبقاء قيمته الحالية كما هي.",
      "Leave any field empty to keep its current value.")+'</p>';},
  onLoad:function(s,ws,doc){
    var map={title:doc.getTitle(),author:doc.getAuthor(),
      subject:doc.getSubject(),keywords:(doc.getKeywords()||[]).join(", ")};
    Object.keys(map).forEach(function(k){
      var el=F(ws,k);
      if(el&&!el.value&&map[k]){el.value=map[k];s[k]=map[k];}
    });
  },
  run:function(s,ws,doc){
    var title=F(ws,"title").value.trim(),author=F(ws,"author").value.trim();
    var subject=F(ws,"subject").value.trim(),kw=F(ws,"keywords").value.trim();
    if(title)doc.setTitle(title);
    if(author)doc.setAuthor(author);
    if(subject)doc.setSubject(subject);
    if(kw)doc.setKeywords(kw.split(",").map(function(x){return x.trim();}).filter(Boolean));
    doc.setModificationDate(new Date());
    return doc.save().then(function(bytes){return {bytes:bytes,
      name:"utilix-metadata.pdf",
      msg:B("حُدّثت البيانات الوصفية ونُزّل الملف","Metadata updated and downloaded")};});
  }
});
IMPL["pdf-scale"]=pdfSingleTool({
  goLabel:BL("غيّر المقاس ونزّل","Scale & download"),
  controls:function(s){return '<div style="margin-top:16px;max-width:340px">'
    +numHTML(s,"pct",B("النسبة المئوية للمقاس الجديد","New size percentage"),80,5)
    +'</div><p class="note">'+B("يتغيّر مقاس الصفحة فقط؛ المحتوى يبقى بمقاسه ومكانه الأصليين، فالنسب الصغيرة قد تقصّ الحواف.",
      "Only the page box changes; content keeps its original size and position, so small percentages may crop edges.")+'</p>';},
  run:function(s,ws,doc){
    var pct=parseFloat(F(ws,"pct").value);
    if(isNaN(pct)||pct<10||pct>400)
      return {msg:B("اكتب نسبة بين 10 و400","Enter a percentage between 10 and 400"),err:true};
    doc.getPages().forEach(function(p){
      var size=p.getSize();
      p.setSize(size.width*pct/100,size.height*pct/100);
    });
    return doc.save().then(function(bytes){return {bytes:bytes,
      name:"utilix-scaled.pdf",
      msg:B("غُيّر مقاس الصفحات إلى ","Pages scaled to ")+pct+"%"};});
  }
});
IMPL["pdf-insert-blank"]=pdfSingleTool({
  goLabel:BL("أدرج ونزّل","Insert & download"),
  controls:function(s){return '<div style="margin-top:16px;max-width:340px">'
    +numHTML(s,"after",B("أدرج بعد الصفحة رقم (0 = في البداية)","Insert after page number (0 = at start)"),1,1)
    +'</div>';},
  run:function(s,ws,doc,file,pageCount){
    var after=parseInt(F(ws,"after").value,10);
    if(isNaN(after)||after<0||after>pageCount)
      return {msg:B("رقم الصفحة يجب أن يكون بين 0 و","Page number must be between 0 and ")+pageCount,err:true};
    var ref=doc.getPage(Math.min(after,pageCount-1)).getSize();
    doc.insertPage(after,[ref.width,ref.height]);
    return doc.save().then(function(bytes){return {bytes:bytes,
      name:"utilix-blank-inserted.pdf",
      msg:B("أُدرجت صفحة فارغة، صار الملف ","Blank page inserted; file now has ")
        +(pageCount+1)+B(" صفحة"," pages")};});
  }
});
IMPL["pdf-rotate-range"]=pdfSingleTool({
  goLabel:BL("دوّر ونزّل","Rotate & download"),
  controls:function(s){return '<div class="field-2" style="margin-top:16px">'
    +textHTML(s,"pages",B("الصفحات (مثال: 1, 3-5)","Pages (e.g. 1, 3-5)"),"1")
    +selectHTML(s,"angle",B("زاوية التدوير","Rotation angle"),[
      ["90","90°"],["180","180°"],["270","270°"]])+'</div>';},
  run:function(s,ws,doc,file,pageCount){
    var idx=parsePageSpec(F(ws,"pages").value,pageCount);
    if(!idx.length)
      return {msg:B("اكتب أرقام صفحات صحيحة ضمن الملف","Enter valid page numbers within the file"),err:true};
    var angle=parseInt(F(ws,"angle").value,10);s.angle=String(angle);
    idx.forEach(function(i){
      var p=doc.getPage(i);
      var cur=p.getRotation().angle||0;
      p.setRotation(PDFLib.degrees((cur+angle)%360));
    });
    return doc.save().then(function(bytes){return {bytes:bytes,
      name:"utilix-rotated-pages.pdf",
      msg:B("دُوّرت ","Rotated ")+idx.length+B(" صفحة بمقدار "," pages by ")+angle+"°"};});
  }
});
IMPL["pdf-booklet"]=pdfSingleTool({
  goLabel:BL("رتّب ونزّل","Reorder & download"),
  controls:function(s){return '<p class="note" style="margin-top:14px">'
    +B("اطبع الناتج على وجهين (قلب على الحافة القصيرة)، ثم اطوِ الرزمة من المنتصف. إذا لم يقبل عدد الصفحات القسمة على 4 تُضاف صفحات فارغة في النهاية تلقائياً.",
      "Print double-sided (flip on short edge), then fold the stack in half. Blank pages are added at the end if the count is not a multiple of 4.")+'</p>';},
  run:function(s,ws,doc,file,pageCount){
    var total=Math.ceil(pageCount/4)*4;
    var order=[];
    for(var i=0;i<total/2;i+=2){
      order.push(total-1-i,i,i+1,total-2-i);
    }
    var real=order.filter(function(i){return i<pageCount;});
    return PDFLib.PDFDocument.create().then(function(out){
      return out.copyPages(doc,real).then(function(pages){
        var byIndex={};
        real.forEach(function(idx,j){byIndex[idx]=pages[j];});
        var ref=doc.getPage(0).getSize();
        order.forEach(function(idx){
          if(byIndex[idx])out.addPage(byIndex[idx]);
          else out.addPage([ref.width,ref.height]);
        });
        return out.save();
      });
    }).then(function(bytes){return {bytes:bytes,
      name:"utilix-booklet.pdf",
      msg:B("رُتّبت ","Reordered ")+pageCount+B(" صفحة للكتيّب"," pages for booklet printing")};});
  }
});
function csvRowsOrThrow(v){
  var rows=parseCSV(v);
  if(rows.length<2)throw new Error(B("الصق CSV بترويسة وصف بيانات واحد على الأقل",
    "Paste CSV with a header and at least one data row"));
  return rows;
}
function colIndex(head,name){
  var n=String(name||"").trim();
  if(!n)return 0;
  var asNum=parseInt(n,10);
  if(String(asNum)===n&&asNum>=1&&asNum<=head.length)return asNum-1;
  for(var i=0;i<head.length;i++)if(head[i].trim()===n)return i;
  throw new Error(B("العمود غير موجود: ","Column not found: ")+n
    +" ("+head.join(", ")+")");
}
IMPL["csv-sort"]=ioTool({
  monoIn:true,monoOut:true,download:"utilix-sorted.csv",
  ph:"name,score\nSara,85\nAbdo,90",
  extra:function(s){return '<div class="field-2" style="margin-top:14px">'
    +textHTML(s,"col",B("العمود (اسم أو رقم)","Column (name or number)"),"1")
    +selectHTML(s,"dir",B("الاتجاه","Direction"),[
      ["asc",B("تصاعدي","Ascending")],["desc",B("تنازلي","Descending")]])
    +'</div>';},
  buttons:[[ "go",BL("رتّب الصفوف","Sort rows"),true,function(v,s,ws){
    var rows=csvRowsOrThrow(v),head=rows[0],body=rows.slice(1);
    var col=colIndex(head,F(ws,"col").value);
    var dir=F(ws,"dir").value;s.dir=dir;
    var numeric=body.every(function(r){
      return String(r[col]==null?"":r[col]).trim()===""
        ||!isNaN(parseFloat(r[col]));});
    body.sort(function(a,b){
      var x=a[col]==null?"":a[col],y=b[col]==null?"":b[col];
      var cmp=numeric?(parseFloat(x)||0)-(parseFloat(y)||0)
        :String(x).localeCompare(String(y));
      return dir==="desc"?-cmp:cmp;
    });
    return {out:rowsToCSV([head].concat(body)),
      msg:B("رُتّب ","Sorted ")+body.length+B(" صفاً حسب عمود "," rows by column ")
        +head[col]+(numeric?B(" (رقمياً)"," (numeric)"):B(" (أبجدياً)"," (text)"))};
  }]]
});
IMPL["csv-filter"]=ioTool({
  monoIn:true,monoOut:true,download:"utilix-filtered.csv",
  ph:"name,city\nAbdo,Tartous\nSara,Aleppo",
  extra:function(s){return '<div class="field-2" style="margin-top:14px">'
    +textHTML(s,"col",B("العمود (اسم أو رقم، فارغ = أي عمود)","Column (name or number, empty = any)"))
    +textHTML(s,"needle",B("يحتوي على","Contains"))
    +'</div>';},
  buttons:[[ "go",BL("صفِّ الصفوف","Filter rows"),true,function(v,s,ws){
    var rows=csvRowsOrThrow(v),head=rows[0],body=rows.slice(1);
    var needle=F(ws,"needle").value.trim().toLowerCase();
    if(!needle)throw new Error(B("اكتب النص الذي تبحث عنه","Type the text to look for"));
    var colName=F(ws,"col").value.trim();
    var col=colName?colIndex(head,colName):-1;
    var kept=body.filter(function(r){
      if(col>=0)return String(r[col]==null?"":r[col]).toLowerCase().indexOf(needle)>-1;
      return r.join(" ").toLowerCase().indexOf(needle)>-1;
    });
    return {out:rowsToCSV([head].concat(kept)),
      msg:B("بقي ","Kept ")+kept.length+B(" من "," of ")+body.length+B(" صفاً"," rows")};
  }]]
});
IMPL["csv-group-count"]=ioTool({
  monoIn:true,monoOut:true,download:"utilix-counts.csv",
  ph:"city\nTartous\nAleppo\nTartous",
  extra:function(s){return '<div style="margin-top:14px;max-width:340px">'
    +textHTML(s,"col",B("العمود (اسم أو رقم)","Column (name or number)"),"1")+'</div>';},
  buttons:[[ "go",BL("عدّ القيم","Count values"),true,function(v,s,ws){
    var rows=csvRowsOrThrow(v),head=rows[0],body=rows.slice(1);
    var col=colIndex(head,F(ws,"col").value);
    var counts={};
    body.forEach(function(r){
      var key=String(r[col]==null?"":r[col]).trim()||B("(فارغ)","(empty)");
      counts[key]=(counts[key]||0)+1;
    });
    var pairs=Object.keys(counts).map(function(k){return [k,counts[k]];})
      .sort(function(a,b){return b[1]-a[1];});
    var out=[[head[col],B("العدد","count"),"%"]].concat(pairs.map(function(p){
      return [p[0],p[1],(p[1]/body.length*100).toFixed(1)];
    }));
    return {out:rowsToCSV(out),
      msg:pairs.length+B(" قيمة مختلفة في "," distinct values across ")
        +body.length+B(" صفاً"," rows")};
  }]]
});
IMPL["json-paths"]=ioTool({
  monoIn:true,monoOut:true,download:"utilix-json-paths.txt",
  ph:'{"user":{"name":"Abdo","tags":["dev"]}}',
  buttons:[[ "go",BL("استخرج المسارات","List paths"),true,function(v){
    var obj;
    try{obj=JSON.parse(v);}
    catch(e){throw new Error(B("خطأ في JSON: ","JSON error: ")+e.message);}
    var lines=[];
    (function walk(val,path){
      var type=Array.isArray(val)?"array":val===null?"null":typeof val;
      if(path)lines.push(path+" : "+type);
      if(Array.isArray(val))val.forEach(function(item,i){
        walk(item,path+"["+i+"]");});
      else if(val&&typeof val==="object")Object.keys(val).forEach(function(k){
        walk(val[k],path?path+"."+k:k);});
    })(obj,"");
    if(!lines.length)lines.push("(root) : "+(obj===null?"null":typeof obj));
    return {out:lines.join("\n"),
      msg:lines.length+B(" مساراً"," paths")};
  }]]
});
IMPL["md-table-csv"]=ioTool({
  monoIn:true,monoOut:true,download:"utilix-table.csv",
  ph:"| name | score |\n|---|---|\n| Abdo | 90 |",
  buttons:[[ "go",BL("حوّل إلى CSV","Convert to CSV"),true,function(v){
    var rows=v.split(/\r?\n/).map(function(l){return l.trim();})
      .filter(function(l){return l.indexOf("|")>-1;})
      .filter(function(l){return !/^\|?[\s:|-]+\|?$/.test(l);})
      .map(function(l){
        return l.replace(/^\||\|$/g,"").split("|")
          .map(function(c){return c.trim();});
      });
    if(rows.length<2)throw new Error(B("لا يوجد جدول Markdown صالح في النص",
      "No valid Markdown table found"));
    return {out:rowsToCSV(rows),
      msg:B("حُوّل ","Converted ")+rows.length+B(" صفاً"," rows")};
  }]]
});
IMPL["css-minify"]=ioTool({
  monoIn:true,monoOut:true,download:"utilix.min.css",
  ph:".card {\n  color: #17171c;\n  margin: 0 auto;\n}",
  buttons:[[ "go",BL("صغّر CSS","Minify CSS"),true,function(v){
    if(!v.trim())throw new Error(B("الصق كود CSS أولاً","Paste CSS first"));
    var out=v.replace(/\/\*[\s\S]*?\*\//g,"")
      .replace(/\s+/g," ")
      .replace(/\s*([{}:;,>~+])\s*/g,"$1")
      .replace(/;}/g,"}")
      .replace(/:\s/g,":")
      .trim();
    var saved=v.length?Math.round((1-out.length/v.length)*100):0;
    return {out:out,msg:B("من ","From ")+v.length+B(" إلى "," to ")+out.length
      +B(" حرفاً (وفّرت "," chars (saved ")+saved+"%)"};
  }]]
});
IMPL["html-jsx"]=ioTool({
  monoIn:true,monoOut:true,
  ph:'<div class="card"><label for="name">Name</label><br></div>',
  buttons:[[ "go",BL("حوّل إلى JSX","Convert to JSX"),true,function(v){
    if(!v.trim())throw new Error(B("الصق HTML أولاً","Paste HTML first"));
    var out=v
      .replace(/\bclass=/g,"className=")
      .replace(/\bfor=/g,"htmlFor=")
      .replace(/\btabindex=/g,"tabIndex=")
      .replace(/\breadonly(?=[\s>])/g,"readOnly")
      .replace(/\bmaxlength=/g,"maxLength=")
      .replace(/\bcolspan=/g,"colSpan=")
      .replace(/\browspan=/g,"rowSpan=")
      .replace(/<!--([\s\S]*?)-->/g,"{/*$1*/}")
      .replace(/<(br|hr|img|input|meta|link|source|area|base|col|embed|track|wbr)(\s[^<>]*?)?\s*\/?>/gi,
        function(m,tag,attrs){return "<"+tag+(attrs||"").replace(/\s+$/,"")+" />";});
    return {out:out,msg:B("حُوّل إلى JSX — راجع الخصائص الخاصة يدوياً",
      "Converted to JSX — review special attributes manually")};
  }]]
});
IMPL["sql-insert"]=ioTool({
  monoIn:true,monoOut:true,download:"utilix-insert.sql",
  ph:"name,age\nAbdo,28\nSara,25",
  extra:function(s){return '<div style="margin-top:14px;max-width:340px">'
    +textHTML(s,"table",B("اسم الجدول","Table name"),"users")+'</div>';},
  buttons:[[ "go",BL("ولّد INSERT","Generate INSERT"),true,function(v,s,ws){
    var rows=csvRowsOrThrow(v),head=rows[0],body=rows.slice(1);
    var table=(F(ws,"table").value.trim()||"table_name")
      .replace(/[^A-Za-z0-9_]/g,"_");
    function val(cell){
      var c=String(cell==null?"":cell).trim();
      if(c==="")return "NULL";
      if(/^-?\d+(\.\d+)?$/.test(c))return c;
      if(/^(true|false)$/i.test(c))return c.toUpperCase();
      return "'"+c.replace(/'/g,"''")+"'";
    }
    var cols=head.map(function(h){
      return h.trim().replace(/[^A-Za-z0-9_]/g,"_");}).join(", ");
    var lines=body.map(function(r){
      return "INSERT INTO "+table+" ("+cols+") VALUES ("
        +head.map(function(_,i){return val(r[i]);}).join(", ")+");";
    });
    return {out:lines.join("\n"),
      msg:lines.length+B(" جملة INSERT"," INSERT statements")};
  }]]
});
IMPL["http-headers"]=ioTool({
  monoIn:true,monoOut:true,
  ph:"Content-Type: text/html\nCache-Control: max-age=3600",
  buttons:[
    ["table",BL("جدول مرتب","Tidy table"),true,function(v){
      var pairs=parseHeaders(v);
      return {out:pairs.map(function(p){return p[0]+" : "+p[1];}).join("\n"),
        msg:pairs.length+B(" ترويسة"," headers")};
    }],
    ["json",BL("JSON","JSON"),false,function(v){
      var pairs=parseHeaders(v),obj={};
      pairs.forEach(function(p){
        var k=p[0].toLowerCase();
        if(obj[k]!=null)obj[k]=[].concat(obj[k],p[1]);
        else obj[k]=p[1];
      });
      return {out:JSON.stringify(obj,null,2),
        msg:pairs.length+B(" ترويسة"," headers")};
    }]
  ]
});
function parseHeaders(v){
  var pairs=[];
  String(v||"").split(/\r?\n/).forEach(function(line){
    var i=line.indexOf(":");
    if(i<1)return;
    var name=line.slice(0,i).trim(),value=line.slice(i+1).trim();
    if(name&&!/^HTTP\//i.test(name))pairs.push([name,value]);
  });
  if(!pairs.length)throw new Error(B("لا توجد ترويسات بصيغة اسم: قيمة",
    "No headers in name: value form found"));
  return pairs;
}
IMPL["json-typescript"]=ioTool({
  monoIn:true,monoOut:true,download:"utilix-types.ts",
  ph:'{"id":1,"name":"Abdo","tags":["dev"],"address":{"city":"Tartous"}}',
  extra:function(s){return '<div style="margin-top:14px;max-width:340px">'
    +textHTML(s,"root",B("اسم الواجهة الرئيسية","Root interface name"),"Root")+'</div>';},
  buttons:[[ "go",BL("ولّد الواجهات","Generate interfaces"),true,function(v,s,ws){
    var obj;
    try{obj=JSON.parse(v);}
    catch(e){throw new Error(B("خطأ في JSON: ","JSON error: ")+e.message);}
    if(!obj||typeof obj!=="object"||Array.isArray(obj))
      throw new Error(B("ابدأ بكائن JSON { } لتوليد واجهة",
        "Start with a JSON object { } to generate an interface"));
    var root=(F(ws,"root").value.trim()||"Root").replace(/[^A-Za-z0-9_]/g,"")||"Root";
    var blocks=[],seen={};
    function pascal(str){
      return String(str).replace(/[^A-Za-z0-9]+(.)/g,function(m,c){
        return c.toUpperCase();}).replace(/^./,function(c){return c.toUpperCase();});
    }
    function typeOf(val,name){
      if(val===null)return "null";
      if(Array.isArray(val)){
        if(!val.length)return "unknown[]";
        var inner=typeOf(val[0],name.replace(/s$/,"")||name);
        return inner.indexOf(" ")>-1?"("+inner+")[]":inner+"[]";
      }
      if(typeof val==="object"){
        var iname=pascal(name);
        if(!seen[iname]){seen[iname]=1;buildInterface(val,iname);}
        return iname;
      }
      return typeof val;
    }
    function buildInterface(o,name){
      var lines=["export interface "+name+" {"];
      Object.keys(o).forEach(function(k){
        var key=/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(k)?k:JSON.stringify(k);
        lines.push("  "+key+": "+typeOf(o[k],k)+";");
      });
      lines.push("}");
      blocks.push(lines.join("\n"));
    }
    seen[root]=1;
    buildInterface(obj,root);
    return {out:blocks.reverse().join("\n\n")+"\n",
      msg:blocks.length+B(" واجهة"," interfaces")};
  }]]
});
IMPL["anagram"]=ioTool({
  inLabel:BL("العبارة الأولى","First phrase"),
  extra:function(s){return '<div style="margin-top:14px">'
    +textHTML(s,"other",B("العبارة الثانية","Second phrase"))+'</div>';},
  buttons:[[ "go",BL("افحص","Check"),true,function(v,s,ws){
    var a=v,other=F(ws,"other").value;
    function norm(str){
      return Array.from(String(str).toLowerCase()
        .replace(/[^\p{L}\p{N}]/gu,"")).sort().join("");
    }
    if(!norm(a)||!norm(other))
      throw new Error(B("اكتب العبارتين أولاً","Type both phrases first"));
    var same=norm(a)===norm(other);
    return {out:same
        ?B("نعم — العبارتان مكوّنتان من الأحرف نفسها تماماً.",
           "Yes — both phrases use exactly the same letters.")
        :B("لا — الأحرف مختلفة.\nالأولى مرتبة: ","No — the letters differ.\nFirst sorted: ")
          +norm(a)+"\n"+B("الثانية مرتبة: ","Second sorted: ")+norm(other),
      msg:same?B("جناس تصحيفي صحيح","Valid anagram"):B("ليستا جناساً","Not an anagram")};
  }]]
});
IMPL["initials"]=ioTool({
  ph:"Abdo Yaser Hamdan\nSara Ali",
  buttons:[
    ["plain",BL("أحرف أولى","Initials"),true,function(v){
      var lines=v.split(/\r?\n/).map(function(l){return l.trim();}).filter(Boolean);
      if(!lines.length)throw new Error(B("اكتب اسماً واحداً على الأقل","Type at least one name"));
      return lines.map(function(name){
        return name.split(/\s+/).map(function(w){
          return Array.from(w)[0].toUpperCase();}).join("");
      }).join("\n");
    }],
    ["dots",BL("مع نقاط","With dots"),false,function(v){
      var lines=v.split(/\r?\n/).map(function(l){return l.trim();}).filter(Boolean);
      if(!lines.length)throw new Error(B("اكتب اسماً واحداً على الأقل","Type at least one name"));
      return lines.map(function(name){
        return name.split(/\s+/).map(function(w){
          return Array.from(w)[0].toUpperCase()+".";}).join(" ");
      }).join("\n");
    }]
  ]
});
IMPL["remove-emoji"]=ioTool({
  buttons:[[ "go",BL("احذف الإيموجي","Remove emoji"),true,function(v){
    var before=Array.from(v).length;
    var out=v.replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}\u{1F1E6}-\u{1F1FF}]/gu,"")
      .replace(/[ \t]{2,}/g," ").replace(/ +([.,!?؟،])/g,"$1");
    var removed=before-Array.from(out).length;
    return {out:out,msg:B("حُذف ","Removed ")+removed+B(" رمزاً"," symbols")};
  }]]
});
IMPL["text-columns"]=ioTool({
  monoOut:true,
  extra:function(s){return '<div style="margin-top:14px;max-width:340px">'
    +numHTML(s,"cols",B("عدد الأعمدة","Columns"),3,1)+'</div>';},
  buttons:[[ "go",BL("وزّع على أعمدة","Lay out columns"),true,function(v,s,ws){
    var items=v.split(/\r?\n/).map(function(l){return l.trim();}).filter(Boolean);
    if(!items.length)throw new Error(B("اكتب سطراً واحداً على الأقل","Type at least one line"));
    var cols=Math.min(8,Math.max(1,parseInt(F(ws,"cols").value,10)||3));
    var rows=Math.ceil(items.length/cols);
    var widths=[];
    for(var c=0;c<cols;c++){
      widths[c]=0;
      for(var r=0;r<rows;r++){
        var item=items[c*rows+r];
        if(item)widths[c]=Math.max(widths[c],Array.from(item).length);
      }
    }
    var lines=[];
    for(r=0;r<rows;r++){
      var parts=[];
      for(c=0;c<cols;c++){
        var it=items[c*rows+r]||"";
        parts.push(it+" ".repeat(Math.max(0,widths[c]-Array.from(it).length)));
      }
      lines.push(parts.join("   ").replace(/\s+$/,""));
    }
    return {out:lines.join("\n"),
      msg:items.length+B(" سطراً في "," lines in ")+cols+B(" أعمدة"," columns")};
  }]]
});
IMPL["keyword-density"]=ioTool({
  monoOut:true,
  buttons:[[ "go",BL("احسب الكثافة","Measure density"),true,function(v){
    var words=v.toLowerCase().match(/[\p{L}\p{N}]+/gu)||[];
    if(words.length<5)throw new Error(B("النص قصير جداً — اكتب 5 كلمات على الأقل",
      "Text too short — write at least 5 words"));
    var counts={};
    words.forEach(function(w){counts[w]=(counts[w]||0)+1;});
    var pairs=Object.keys(counts).map(function(k){return [k,counts[k]];})
      .sort(function(a,b){return b[1]-a[1];}).slice(0,30);
    var out=pairs.map(function(p){
      return p[0]+" — "+p[1]+" ("+(p[1]/words.length*100).toFixed(2)+"%)";
    }).join("\n");
    return {out:out,msg:words.length+B(" كلمة، "," words, ")
      +Object.keys(counts).length+B(" كلمة مختلفة"," distinct")};
  }]]
});
function previewBoxHTML(inner){
  return '<div style="margin-top:16px;border:1px solid var(--border);border-radius:var(--radius);'
    +'padding:18px;background:var(--surface-2);text-align:center">'+inner+'</div>';
}
IMPL["css-filter"]={
  html:function(s){
    return '<div class="field-2">'
      +rangeHTML(s,"blur","blur",0,20,0,"px")
      +rangeHTML(s,"bright","brightness",0,200,100,"%")
      +rangeHTML(s,"contrast","contrast",0,200,100,"%")
      +rangeHTML(s,"sat","saturate",0,300,100,"%")
      +rangeHTML(s,"gray","grayscale",0,100,0,"%")
      +rangeHTML(s,"sepia","sepia",0,100,0,"%")
      +'</div>'
      +previewBoxHTML('<div id="flt-demo" style="width:180px;height:120px;margin:0 auto;'
        +'border-radius:14px;background:linear-gradient(135deg,var(--accent),var(--accent2))"></div>')
      +'<div class="out-box" id="flt-out" style="margin-top:14px"></div>'
      +'<div class="btn-row"><button class="btn" data-tact="copy-out">'+ICONS.copy+t("copy")+'</button></div>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function update(){
      var val="blur("+(s.blur||0)+"px) brightness("+(s.bright==null?100:s.bright)
        +"%) contrast("+(s.contrast==null?100:s.contrast)
        +"%) saturate("+(s.sat==null?100:s.sat)
        +"%) grayscale("+(s.gray||0)+"%) sepia("+(s.sepia||0)+"%)";
      $("#flt-demo",ws).style.filter=val;
      $("#flt-out",ws).textContent="filter: "+val+";";
    }
    $all("[data-range]",ws).forEach(function(r){
      r.addEventListener("input",update);});
    onAct(ws,"copy-out",function(){
      copyText($("#flt-out",ws).textContent);});
    update();
  }
};
IMPL["svg-wave"]={
  html:function(s){
    return '<div class="field-3">'
      +'<div><label class="flabel" for="f-color">'+B("لون الموجة","Wave colour")+'</label>'
      +'<input type="color" id="f-color" value="#4f46e5"></div>'
      +rangeHTML(s,"amp",B("ارتفاع الموجة","Wave height"),10,120,60)
      +rangeHTML(s,"waves",B("عدد الموجات","Wave count"),1,6,2)
      +'</div><div id="wave-out" style="margin-top:16px"></div>'
      +'<div style="margin-top:14px">'+taHTML(s,"out","SVG",true)+'</div>'
      +'<div class="btn-row"><button class="btn" data-tact="copy-out">'+ICONS.copy+t("copy")+'</button>'
      +'<button class="btn" data-tact="dl-out">'+ICONS.download+"SVG"+'</button></div>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function update(){
      var color=F(ws,"color").value,amp=s.amp||60,n=s.waves||2;
      var W=1200,H=amp+40,seg=W/(n*2),d="M0,"+(H-amp);
      for(var i=0;i<n*2;i++){
        var up=i%2===0;
        d+=" Q"+(seg*i+seg/2)+","+(up?H-amp*2:H)+" "+(seg*(i+1))+","+(H-amp);
      }
      d+=" L"+W+","+H+" L0,"+H+" Z";
      var svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+W+" "+H
        +'" preserveAspectRatio="none"><path d="'+d+'" fill="'+color+'"/></svg>';
      $("#wave-out",ws).innerHTML=svg.replace("<svg ",'<svg style="width:100%;height:90px;display:block" ');
      var out=F(ws,"out");out.value=svg;s.out=svg;
    }
    $all("input",ws).forEach(function(el){
      el.addEventListener("input",update);});
    onAct(ws,"copy-out",function(){copyText(F(ws,"out").value);});
    onAct(ws,"dl-out",function(){
      downloadBlob(new Blob([F(ws,"out").value],{type:"image/svg+xml"}),"utilix-wave.svg");});
    update();
  }
};
IMPL["color-blind"]={
  html:function(s){
    return '<div style="max-width:340px"><label class="flabel" for="f-color">'
      +B("اللون الأصلي","Original colour")+'</label>'
      +'<input type="color" id="f-color" value="#e11d48"></div>'
      +'<div id="cb-out" style="margin-top:16px"></div>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    var types=[
      [B("طبيعي","Normal"),[1,0,0, 0,1,0, 0,0,1]],
      [B("عمى الأحمر (Protanopia)","Protanopia"),[0.567,0.433,0, 0.558,0.442,0, 0,0.242,0.758]],
      [B("عمى الأخضر (Deuteranopia)","Deuteranopia"),[0.625,0.375,0, 0.7,0.3,0, 0,0.3,0.7]],
      [B("عمى الأزرق (Tritanopia)","Tritanopia"),[0.95,0.05,0, 0,0.433,0.567, 0,0.475,0.525]],
      [B("أحادي اللون (Achromatopsia)","Achromatopsia"),[0.299,0.587,0.114, 0.299,0.587,0.114, 0.299,0.587,0.114]]
    ];
    function update(){
      var rgb=hexToRgb(F(ws,"color").value);
      if(!rgb)return;
      $("#cb-out",ws).innerHTML='<div class="stat-tiles" style="grid-template-columns:repeat(auto-fit,minmax(130px,1fr))">'
        +types.map(function(tp){
          var m=tp[1];
          var hex=rgbToHex(
            m[0]*rgb.r+m[1]*rgb.g+m[2]*rgb.b,
            m[3]*rgb.r+m[4]*rgb.g+m[5]*rgb.b,
            m[6]*rgb.r+m[7]*rgb.g+m[8]*rgb.b);
          return '<div class="stat-tile"><div style="height:52px;border-radius:10px;'
            +'border:1px solid var(--border);background:'+hex+'"></div>'
            +'<b style="font-size:1rem">'+hex+'</b><span>'+esc(tp[0])+'</span></div>';
        }).join("")+'</div><p class="note">'
        +B("محاكاة تقريبية بمصفوفات تحويل قياسية، للفحص البصري لا للتشخيص.",
          "Approximate simulation with standard transform matrices, for visual checking only.")+'</p>';
    }
    F(ws,"color").addEventListener("input",update);
    update();
  }
};
IMPL["cubic-bezier"]={
  html:function(s){
    return '<div class="field-2">'
      +rangeHTML(s,"x1","x1 ×100",0,100,25)
      +rangeHTML(s,"y1","y1 ×100",-50,150,10)
      +rangeHTML(s,"x2","x2 ×100",0,100,25)
      +rangeHTML(s,"y2","y2 ×100",-50,150,100)
      +'</div>'
      +previewBoxHTML('<div style="position:relative;height:14px;background:var(--surface);'
        +'border:1px solid var(--border);border-radius:999px">'
        +'<div id="bz-dot" style="position:absolute;top:50%;inset-inline-start:0;width:22px;height:22px;'
        +'margin-top:-11px;border-radius:50%;background:var(--accent)"></div></div>')
      +'<div class="out-box" id="bz-out" style="margin-top:14px"></div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="play">'+ICONS.play
      +B("شغّل الحركة","Play motion")+'</button>'
      +'<button class="btn" data-tact="copy-out">'+ICONS.copy+t("copy")+'</button></div>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function val(){
      return "cubic-bezier("+((s.x1==null?25:s.x1)/100)+", "+((s.y1==null?10:s.y1)/100)
        +", "+((s.x2==null?25:s.x2)/100)+", "+((s.y2==null?100:s.y2)/100)+")";
    }
    function update(){$("#bz-out",ws).textContent="transition-timing-function: "+val()+";";}
    $all("[data-range]",ws).forEach(function(r){
      r.addEventListener("input",update);});
    onAct(ws,"play",function(){
      var dot=$("#bz-dot",ws);
      dot.style.transition="none";
      dot.style.transform="translateX(0)";
      void dot.offsetWidth;
      var rtl=document.documentElement.dir==="rtl";
      var track=dot.parentElement.clientWidth-22;
      dot.style.transition="transform 1.2s "+val();
      dot.style.transform="translateX("+((rtl?-1:1)*track)+"px)";
    });
    onAct(ws,"copy-out",function(){
      copyText($("#bz-out",ws).textContent);});
    update();
  }
};
IMPL["css-mask"]={
  html:function(s){
    return '<div class="field-2">'
      +selectHTML(s,"dir",B("اتجاه التلاشي","Fade direction"),[
        ["to bottom",B("نحو الأسفل","To bottom")],
        ["to top",B("نحو الأعلى","To top")],
        ["to right",B("نحو اليمين","To right")],
        ["to left",B("نحو اليسار","To left")]])
      +rangeHTML(s,"start",B("يبدأ التلاشي عند %","Fade starts at %"),0,95,60,"%")
      +'</div>'
      +previewBoxHTML('<div id="mask-demo" style="height:130px;border-radius:14px;'
        +'background:linear-gradient(135deg,var(--accent),var(--accent2))"></div>')
      +'<div class="out-box" id="mask-out" style="margin-top:14px"></div>'
      +'<div class="btn-row"><button class="btn" data-tact="copy-out">'+ICONS.copy+t("copy")+'</button></div>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function update(){
      var dir=F(ws,"dir").value;s.dir=dir;
      var start=s.start==null?60:s.start;
      var grad="linear-gradient("+dir+", #000 "+start+"%, transparent 100%)";
      var demo=$("#mask-demo",ws);
      demo.style.webkitMaskImage=grad;demo.style.maskImage=grad;
      $("#mask-out",ws).textContent="-webkit-mask-image: "+grad+";\nmask-image: "+grad+";";
    }
    $all("input,select",ws).forEach(function(el){
      el.addEventListener("input",update);el.addEventListener("change",update);});
    onAct(ws,"copy-out",function(){
      copyText($("#mask-out",ws).textContent);});
    update();
  }
};
IMPL["merge-csv-files"]={
  html:function(s){
    return dropHTML("file",".csv,text/csv",true)
      +'<div class="file-list" id="file-list"></div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="go" disabled id="go-btn">'
      +ICONS.download+B("ادمج ونزّل","Merge & download")+'</button></div>'+msgHTML()
      +'<p class="note">'+B("تُستخدم ترويسة أول ملف، وتُتخطى ترويسات البقية. الملفات تُقرأ على جهازك فقط.",
        "The first file header is kept; later headers are skipped. Files are read on your device only.")+'</p>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    var files=[];
    bindDrop(ws,function(fs){
      files=fs;
      $("#file-list",ws).innerHTML=files.map(function(f){
        return '<div class="file-item"><b>'+esc(f.name)+'</b><span>'
          +fmtSize(f.size)+'</span></div>';}).join("");
      $("#go-btn",ws).disabled=files.length<2;
      if(files.length<2)showMsg(ws,B("اختر ملفين على الأقل للدمج",
        "Choose at least two files to merge"),"err");
      else showMsg(ws,"","");
    });
    onAct(ws,"go",function(){
      Promise.all(files.map(function(f){return f.text();})).then(function(texts){
        var all=[];
        texts.forEach(function(text,i){
          var rows=parseCSV(text);
          if(!rows.length)return;
          all=all.concat(i===0?rows:rows.slice(1));
        });
        if(all.length<2)throw new Error(B("لا توجد صفوف بيانات كافية",
          "Not enough data rows"));
        downloadText(rowsToCSV(all)+"\n","utilix-merged.csv");
        showMsg(ws,B("دُمج ","Merged ")+files.length+B(" ملفات في "," files into ")
          +(all.length-1)+B(" صف بيانات"," data rows"),"ok");
      }).catch(function(e){
        showMsg(ws,String(e&&e.message||e),"err");});
    });
  }
};
IMPL["split-csv-file"]={
  html:function(s){
    return dropHTML("file",".csv,text/csv")
      +'<div class="file-list" id="file-list"></div>'
      +'<div style="margin-top:14px;max-width:340px">'
      +numHTML(s,"per",B("صف بيانات في كل جزء","Data rows per part"),100,1)+'</div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="go" disabled id="go-btn">'
      +ICONS.download+B("قسّم ونزّل الأجزاء","Split & download parts")+'</button></div>'+msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    var rows=null,base="utilix";
    bindDrop(ws,function(fs){
      var f=fs[0];
      base=f.name.replace(/\.csv$/i,"")||"utilix";
      f.text().then(function(text){
        rows=parseCSV(text);
        if(rows.length<2){
          showMsg(ws,B("الملف يحتاج ترويسة وصف بيانات على الأقل",
            "File needs a header and at least one data row"),"err");
          rows=null;return;
        }
        $("#file-list",ws).innerHTML='<div class="file-item"><b>'+esc(f.name)
          +'</b><span>'+(rows.length-1)+" "+B("صف بيانات","data rows")
          +" · "+fmtSize(f.size)+'</span></div>';
        $("#go-btn",ws).disabled=false;
        showMsg(ws,"","");
      });
    });
    onAct(ws,"go",function(){
      if(!rows)return;
      var per=Math.max(1,parseInt(F(ws,"per").value,10)||100);
      var head=rows[0],body=rows.slice(1),parts=0;
      for(var i=0;i<body.length;i+=per){
        parts++;
        (function(chunk,n){
          setTimeout(function(){
            downloadText(rowsToCSV([head].concat(chunk))+"\n",
              base+"-part-"+n+".csv");
          },(n-1)*350);
        })(body.slice(i,i+per),parts);
      }
      showMsg(ws,B("يُنزَّل ","Downloading ")+parts
        +B(" جزءاً — قد يطلب المتصفح السماح بتنزيلات متعددة",
          " parts — your browser may ask to allow multiple downloads"),"ok");
    });
  }
};
IMPL["file-extension"]={
  html:function(s){
    return dropHTML("file","*/*")
      +'<div class="file-list" id="file-list"></div>'
      +'<div style="margin-top:14px;max-width:340px">'
      +textHTML(s,"ext",B("الامتداد الجديد (بدون نقطة)","New extension (no dot)"),"txt")+'</div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="go" disabled id="go-btn">'
      +ICONS.download+B("غيّر ونزّل","Rename & download")+'</button></div>'+msgHTML()
      +'<p class="note">'+B("تنبيه صادق: هذا يغيّر الاسم فقط، ولا يحوّل صيغة المحتوى — ملف PNG بامتداد jpg يبقى PNG من الداخل.",
        "Honest note: this only renames; it does not convert the content — a PNG named .jpg is still a PNG inside.")+'</p>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    var file=null;
    bindDrop(ws,function(fs){
      file=fs[0];
      $("#file-list",ws).innerHTML='<div class="file-item"><b>'+esc(file.name)
        +'</b><span>'+fmtSize(file.size)+'</span></div>';
      $("#go-btn",ws).disabled=false;
      showMsg(ws,"","");
    });
    onAct(ws,"go",function(){
      if(!file)return;
      var ext=F(ws,"ext").value.trim().replace(/^\./,"")
        .replace(/[^A-Za-z0-9]/g,"");
      if(!ext){showMsg(ws,B("اكتب امتداداً صحيحاً","Enter a valid extension"),"err");return;}
      var base=file.name.replace(/\.[^.]*$/,"")||file.name;
      downloadBlob(file,base+"."+ext);
      showMsg(ws,B("نُزّل باسم ","Downloaded as ")+base+"."+ext,"ok");
    });
  }
};
IMPL["base64-file-decode"]=ioTool({
  monoIn:true,monoOut:true,
  inLabel:BL("نص Base64 أو Data URL","Base64 text or Data URL"),
  extra:function(s){return '<div style="margin-top:14px;max-width:340px">'
    +textHTML(s,"fname",B("اسم الملف عند التنزيل","Download file name"),"utilix-file.bin")+'</div>';},
  buttons:[[ "go",BL("حوّل ونزّل الملف","Decode & download file"),true,function(v,s,ws){
    var text=v.trim();
    if(!text)throw new Error(B("الصق نص Base64 أولاً","Paste Base64 text first"));
    var mime="application/octet-stream";
    var m=/^data:([^;,]+)?(;base64)?,([\s\S]*)$/.exec(text);
    var b64=text;
    if(m){
      mime=m[1]||mime;
      b64=m[2]?m[3]:decodeURIComponent(m[3]);
      if(!m[2]){
        var plain=new TextEncoder().encode(b64);
        downloadBlob(new Blob([plain],{type:mime}),
          F(ws,"fname").value.trim()||"utilix-file.bin");
        return {out:B("نُزّل ملف نصي من Data URL","Downloaded a text file from the Data URL"),
          msg:fmtSize(plain.length)};
      }
    }
    var bytes;
    try{bytes=base64ToBytes(b64.replace(/\s+/g,""));}
    catch(e){throw new Error(B("نص Base64 غير صالح","Invalid Base64 text"));}
    downloadBlob(new Blob([bytes],{type:mime}),
      F(ws,"fname").value.trim()||"utilix-file.bin");
    return {out:B("نُزّل الملف بنجاح","File downloaded successfully"),
      msg:fmtSize(bytes.length)+" · "+mime};
  }]]
});
IMPL["encoding-detect"]={
  html:function(s){
    return dropHTML("file","*/*")
      +'<div class="file-list" id="file-list"></div>'
      +tilesHTML([["enc-bom",BL("علامة BOM","BOM")],
        ["enc-utf8",BL("UTF-8 صالح؟","Valid UTF-8?")],
        ["enc-size",BL("الحجم","Size")]],"c3")
      +msgHTML()
      +'<p class="note">'+B("الفحص يقرأ أول 512KB فقط، ويتحقق من صلاحية UTF-8 بصرامة دون تخمين ترميزات أخرى.",
        "Checks the first 512KB only, strictly validating UTF-8 without guessing other encodings.")+'</p>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    bindDrop(ws,function(fs){
      var f=fs[0];
      $("#file-list",ws).innerHTML='<div class="file-item"><b>'+esc(f.name)
        +'</b><span>'+fmtSize(f.size)+'</span></div>';
      setTile(ws,"enc-size",fmtSize(f.size));
      f.slice(0,524288).arrayBuffer().then(function(buf){
        var bytes=new Uint8Array(buf);
        var bom=B("لا توجد","None");
        if(bytes[0]===0xEF&&bytes[1]===0xBB&&bytes[2]===0xBF)bom="UTF-8";
        else if(bytes[0]===0xFF&&bytes[1]===0xFE)bom="UTF-16 LE";
        else if(bytes[0]===0xFE&&bytes[1]===0xFF)bom="UTF-16 BE";
        setTile(ws,"enc-bom",bom);
        var valid=true;
        try{new TextDecoder("utf-8",{fatal:true}).decode(bytes);}
        catch(e){valid=false;}
        setTile(ws,"enc-utf8",valid?B("نعم","Yes"):B("لا","No"));
        showMsg(ws,valid
          ?B("الملف UTF-8 صالح في الجزء المفحوص","Valid UTF-8 in the checked portion")
          :B("ليس UTF-8 صالحاً — قد يكون UTF-16 أو ترميزاً محلياً قديماً",
            "Not valid UTF-8 — may be UTF-16 or a legacy local encoding"),
          valid?"ok":"err");
      });
    });
  }
};
function calcFields(fields){
  return function(s){
    return '<div class="field-'+(fields.length===3?"3":"2")+'">'
      +fields.map(function(f){
        return numHTML(s,f[0],typeof f[1]==="function"?f[1]():f[1],f[2],f[3]);
      }).join("")+'</div>';
  };
}
function numOf(s,key){
  var v=parseFloat(s[key]);return isNaN(v)?null:v;
}
IMPL["triangle-calc"]=calcTool(
  calcFields([["a",BL("الضلع أ","Side a"),3,"0.1"],
    ["b",BL("الضلع ب","Side b"),4,"0.1"],
    ["c",BL("الضلع ج","Side c"),5,"0.1"]]),
  [["tr-area",BL("المساحة","Area")],["tr-per",BL("المحيط","Perimeter")],
   ["tr-ang",BL("الزوايا °","Angles °")]],
  function(s,ws){
    var a=numOf(s,"a"),b=numOf(s,"b"),c=numOf(s,"c");
    if(a==null||b==null||c==null||a<=0||b<=0||c<=0
      ||a+b<=c||a+c<=b||b+c<=a){
      ["tr-area","tr-per","tr-ang"].forEach(function(id){
        setTile(ws,id,"—");});
      showMsg(ws,B("هذه الأطوال لا تكوّن مثلثاً صالحاً",
        "These lengths do not form a valid triangle"),"err");
      return;
    }
    showMsg(ws,"","");
    var p=(a+b+c)/2;
    var area=Math.sqrt(p*(p-a)*(p-b)*(p-c));
    function ang(x,y,z){
      return Math.acos(Math.min(1,Math.max(-1,
        (y*y+z*z-x*x)/(2*y*z))))*180/Math.PI;
    }
    setTile(ws,"tr-area",fmtNum(area,3));
    setTile(ws,"tr-per",fmtNum(a+b+c,3));
    setTile(ws,"tr-ang",[ang(a,b,c),ang(b,a,c),ang(c,a,b)]
      .map(function(x){return fmtNum(x,1);}).join(" / "));
  });
IMPL["circle-calc"]=calcTool(
  function(s){return '<div class="field-2">'
    +numHTML(s,"r",B("نصف القطر","Radius"),5,"0.1")
    +selectHTML(s,"given",B("القيمة المدخلة هي","Input value is"),[
      ["r",B("نصف القطر","Radius")],["d",B("القطر","Diameter")],
      ["c",B("المحيط","Circumference")],["a",B("المساحة","Area")]])
    +'</div>';},
  [["ci-r",BL("نصف القطر","Radius")],["ci-d",BL("القطر","Diameter")],
   ["ci-c",BL("المحيط","Circumference")],["ci-a",BL("المساحة","Area")]],
  function(s,ws){
    var v=numOf(s,"r"),given=F(ws,"given")?F(ws,"given").value:"r";
    s.given=given;
    if(v==null||v<=0){
      ["ci-r","ci-d","ci-c","ci-a"].forEach(function(id){
        setTile(ws,id,"—");});
      return;
    }
    var r=given==="r"?v:given==="d"?v/2:given==="c"?v/(2*Math.PI)
      :Math.sqrt(v/Math.PI);
    setTile(ws,"ci-r",fmtNum(r,4));
    setTile(ws,"ci-d",fmtNum(2*r,4));
    setTile(ws,"ci-c",fmtNum(2*Math.PI*r,4));
    setTile(ws,"ci-a",fmtNum(Math.PI*r*r,4));
  });
IMPL["weekday-finder"]={
  html:function(s){
    var today=new Date().toISOString().slice(0,10);
    return '<div style="max-width:340px"><label class="flabel" for="f-date">'
      +B("التاريخ","Date")+'</label>'
      +'<input class="ti" type="date" id="f-date" value="'+esc(s.date||today)+'"></div>'
      +tilesHTML([["wd-day",BL("يوم الأسبوع","Weekday")],
        ["wd-diff",BL("الفرق عن اليوم","From today")]],"c2")+msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function update(){
      var val=F(ws,"date").value;s.date=val;
      var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(val||"");
      if(!m){setTile(ws,"wd-day","—");setTile(ws,"wd-diff","—");return;}
      var d=new Date(Date.UTC(+m[1],+m[2]-1,+m[3]));
      var namesAr=["الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"];
      var namesEn=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
      setTile(ws,"wd-day",state.lang==="ar"?namesAr[d.getUTCDay()]:namesEn[d.getUTCDay()]);
      var now=new Date();
      var todayUtc=Date.UTC(now.getFullYear(),now.getMonth(),now.getDate());
      var diff=Math.round((d.getTime()-todayUtc)/86400000);
      setTile(ws,"wd-diff",diff===0?B("اليوم","Today")
        :(diff>0?B("بعد ","in ")+diff+B(" يوم"," days")
          :B("قبل ","")+Math.abs(diff)+B(" يوم"," days ago")));
    }
    F(ws,"date").addEventListener("input",update);
    F(ws,"date").addEventListener("change",update);
    update();
  }
};
IMPL["duration-calc"]=ioTool({
  monoIn:true,monoOut:true,ph:"1:30:00\n0:45:30\n2:15",
  inLabel:BL("المدد (سطر لكل مدة)","Durations (one per line)"),
  buttons:[[ "go",BL("اجمع المدد","Add durations"),true,function(v){
    var lines=v.split(/\r?\n/).map(function(l){return l.trim();}).filter(Boolean);
    if(!lines.length)throw new Error(B("اكتب مدة واحدة على الأقل بصيغة 1:30:00",
      "Write at least one duration like 1:30:00"));
    var total=0;
    lines.forEach(function(line){
      var parts=line.split(":").map(function(p){return parseFloat(p);});
      if(parts.length>3||parts.some(function(p){return isNaN(p)||p<0;}))
        throw new Error(B("صيغة غير صحيحة: ","Invalid format: ")+line);
      while(parts.length<3)parts.push(0);
      total+=parts[0]*3600+parts[1]*60+parts[2];
    });
    var h=Math.floor(total/3600),m=Math.floor(total%3600/60),
      sec=Math.round(total%60);
    if(sec===60){sec=0;m++;}
    if(m===60){m=0;h++;}
    var fmt=h+":"+String(m).padStart(2,"0")+":"+String(sec).padStart(2,"0");
    return {out:fmt+"\n"+B("المجموع بالدقائق: ","Total minutes: ")
        +fmtNum(total/60,2)+"\n"+B("المجموع بالثواني: ","Total seconds: ")
        +fmtNum(total,0),
      msg:B("جُمعت ","Added ")+lines.length+B(" مدة"," durations")};
  }]]
});
IMPL["sleep-cycle"]={
  html:function(s){
    return '<div class="field-2">'
      +'<div><label class="flabel" for="f-bed">'+B("وقت النوم","Bedtime")+'</label>'
      +'<input class="ti" type="time" id="f-bed" value="'+esc(s.bed||"23:00")+'"></div>'
      +numHTML(s,"fall",B("دقائق حتى تغفو","Minutes to fall asleep"),15,5)
      +'</div><div id="sleep-out" style="margin-top:16px"></div>'
      +'<p class="note">'+B("دورة النوم تقارب 90 دقيقة؛ الاستيقاظ في نهاية دورة أسهل عادة. هذه إرشادات عامة لا نصيحة طبية.",
        "A sleep cycle is roughly 90 minutes; waking at a cycle end is usually easier. General guidance, not medical advice.")+'</p>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function fmt(mins){
      mins=((mins%1440)+1440)%1440;
      return String(Math.floor(mins/60)).padStart(2,"0")+":"
        +String(mins%60).padStart(2,"0");
    }
    function update(){
      var bed=F(ws,"bed").value;s.bed=bed;
      var fall=parseFloat(F(ws,"fall").value);s.fall=F(ws,"fall").value;
      if(isNaN(fall)||fall<0)fall=15;
      var m=/^(\d{1,2}):(\d{2})$/.exec(bed||"");
      if(!m){$("#sleep-out",ws).innerHTML="";return;}
      var start=(+m[1])*60+(+m[2])+fall;
      var tiles=[3,4,5,6].map(function(cycles){
        return '<div class="stat-tile"><b>'+fmt(start+cycles*90)+'</b><span>'
          +cycles+" "+B("دورات","cycles")+" · "+(cycles*1.5)+" "
          +B("ساعة نوم","hours sleep")+'</span></div>';
      }).join("");
      $("#sleep-out",ws).innerHTML='<div class="stat-tiles">'+tiles+'</div>';
    }
    $all("input",ws).forEach(function(el){
      el.addEventListener("input",update);el.addEventListener("change",update);});
    update();
  }
};
IMPL["markup-calc"]=calcTool(
  calcFields([["cost",BL("التكلفة","Cost"),100,"0.01"],
    ["pct",BL("نسبة الزيادة %","Markup %"),40,"0.1"]]),
  [["mk-price",BL("سعر البيع","Selling price")],
   ["mk-profit",BL("الربح","Profit")],
   ["mk-margin",BL("الهامش من السعر %","Margin on price %")]],
  function(s,ws){
    var cost=numOf(s,"cost"),pct=numOf(s,"pct");
    if(cost==null||pct==null||cost<0){
      ["mk-price","mk-profit","mk-margin"].forEach(function(id){
        setTile(ws,id,"—");});return;
    }
    var price=cost*(1+pct/100),profit=price-cost;
    setTile(ws,"mk-price",fmtNum(price));
    setTile(ws,"mk-profit",fmtNum(profit));
    setTile(ws,"mk-margin",price>0?fmtNum(profit/price*100,1)+"%":"—");
  });
IMPL["churn-rate"]=calcTool(
  calcFields([["start",BL("عملاء بداية الشهر","Customers at month start"),1000,1],
    ["lost",BL("عملاء فُقدوا خلاله","Customers lost"),50,1]]),
  [["ch-month",BL("الفقدان الشهري %","Monthly churn %")],
   ["ch-year",BL("المكافئ السنوي %","Yearly equivalent %")],
   ["ch-life",BL("متوسط عمر العميل (شهر)","Avg customer life (months)")]],
  function(s,ws){
    var start=numOf(s,"start"),lost=numOf(s,"lost");
    if(start==null||lost==null||start<=0||lost<0||lost>start){
      ["ch-month","ch-year","ch-life"].forEach(function(id){
        setTile(ws,id,"—");});return;
    }
    var rate=lost/start;
    setTile(ws,"ch-month",fmtNum(rate*100,2)+"%");
    setTile(ws,"ch-year",fmtNum((1-Math.pow(1-rate,12))*100,1)+"%");
    setTile(ws,"ch-life",rate>0?fmtNum(1/rate,1):"∞");
  });
IMPL["cac-ltv"]=calcTool(
  calcFields([["spend",BL("إنفاق التسويق والمبيعات","Marketing & sales spend"),5000,"1"],
    ["newc",BL("عملاء جدد","New customers"),100,1],
    ["rev",BL("إيراد العميل شهرياً","Monthly revenue per customer"),30,"0.01"],
    ["months",BL("متوسط بقاء العميل (شهر)","Avg customer lifetime (months)"),18,1]]),
  [["cl-cac",BL("كلفة الاكتساب CAC","CAC")],
   ["cl-ltv",BL("قيمة العميل LTV","LTV")],
   ["cl-ratio",BL("نسبة LTV : CAC","LTV : CAC ratio")]],
  function(s,ws){
    var spend=numOf(s,"spend"),newc=numOf(s,"newc"),
      rev=numOf(s,"rev"),months=numOf(s,"months");
    if(spend==null||newc==null||rev==null||months==null
      ||newc<=0||spend<0||rev<0||months<0){
      ["cl-cac","cl-ltv","cl-ratio"].forEach(function(id){
        setTile(ws,id,"—");});return;
    }
    var cac=spend/newc,ltv=rev*months;
    setTile(ws,"cl-cac",fmtNum(cac));
    setTile(ws,"cl-ltv",fmtNum(ltv));
    setTile(ws,"cl-ratio",cac>0?fmtNum(ltv/cac,2)+" : 1":"—");
  });
IMPL["inventory-turnover"]=calcTool(
  calcFields([["cogs",BL("كلفة البضاعة المباعة سنوياً","Annual COGS"),120000,"1"],
    ["avg",BL("متوسط قيمة المخزون","Average inventory value"),20000,"1"]]),
  [["inv-turn",BL("معدل الدوران سنوياً","Turnover per year")],
   ["inv-days",BL("أيام بقاء المخزون","Days inventory on hand")]],
  function(s,ws){
    var cogs=numOf(s,"cogs"),avg=numOf(s,"avg");
    if(cogs==null||avg==null||cogs<0||avg<=0){
      setTile(ws,"inv-turn","—");setTile(ws,"inv-days","—");return;
    }
    var turn=cogs/avg;
    setTile(ws,"inv-turn",fmtNum(turn,2));
    setTile(ws,"inv-days",turn>0?fmtNum(365/turn,0):"—");
  });
IMPL["cash-runway"]=calcTool(
  calcFields([["cash",BL("السيولة الحالية","Current cash"),60000,"1"],
    ["burn",BL("الحرق الشهري الصافي","Net monthly burn"),8000,"1"]]),
  [["rw-months",BL("أشهر البقاء","Months of runway")],
   ["rw-date",BL("ينفد تقريباً في","Runs out around")]],
  function(s,ws){
    var cash=numOf(s,"cash"),burn=numOf(s,"burn");
    if(cash==null||burn==null||cash<0){
      setTile(ws,"rw-months","—");setTile(ws,"rw-date","—");return;
    }
    if(burn<=0){
      setTile(ws,"rw-months","∞");
      setTile(ws,"rw-date",B("لا حرق صافٍ","No net burn"));
      return;
    }
    var months=cash/burn;
    setTile(ws,"rw-months",fmtNum(months,1));
    var d=new Date();
    d.setDate(d.getDate()+Math.round(months*30.44));
    setTile(ws,"rw-date",d.toLocaleDateString(
      state.lang==="ar"?"ar":"en-GB",
      {year:"numeric",month:"short",day:"numeric"}));
  });
IMPL["twitter-card"]=ioTool({
  monoOut:true,
  inLabel:BL("عنوان الصفحة","Page title"),
  extra:function(s){return '<div class="field-2" style="margin-top:14px">'
    +textHTML(s,"desc",B("الوصف","Description"))
    +textHTML(s,"url",B("رابط الصفحة","Page URL"),"https://example.com/page",true)
    +textHTML(s,"image",B("رابط صورة المعاينة","Preview image URL"),"https://example.com/cover.png",true)
    +selectHTML(s,"card",B("نوع البطاقة","Card type"),[
      ["summary_large_image",B("صورة كبيرة","Large image")],
      ["summary",B("ملخص صغير","Small summary")]])
    +'</div>';},
  buttons:[[ "go",BL("ولّد الوسوم","Generate tags"),true,function(v,s,ws){
    var title=v.trim();
    if(!title)throw new Error(B("اكتب عنوان الصفحة أولاً","Type the page title first"));
    var card=F(ws,"card").value;s.card=card;
    function tag(name,content){
      return content?'<meta name="'+name+'" content="'+esc(content)+'">':null;
    }
    var lines=[
      tag("twitter:card",card),
      tag("twitter:title",title),
      tag("twitter:description",F(ws,"desc").value.trim()),
      tag("twitter:url",F(ws,"url").value.trim()),
      tag("twitter:image",F(ws,"image").value.trim())
    ].filter(Boolean);
    return {out:lines.join("\n"),
      msg:B("الصقها داخل <head> في صفحتك","Paste inside your page <head>")};
  }]]
});
IMPL["linkedin-formatter"]=ioTool({
  buttons:[
    ["bold-first",BL("عريض: السطر الأول","Bold: first line"),true,function(v){
      var lines=v.split(/\r?\n/);
      if(!lines[0]||!lines[0].trim())
        throw new Error(B("اكتب منشورك أولاً","Write your post first"));
      lines[0]=unicodeBold(lines[0]);
      return lines.join("\n");
    }],
    ["bold-all",BL("عريض: كل النص","Bold: whole text"),false,function(v){
      if(!v.trim())throw new Error(B("اكتب منشورك أولاً","Write your post first"));
      return unicodeBold(v);
    }],
    ["clean",BL("تنظيف الأسطر الزائدة","Clean extra blank lines"),false,function(v){
      return v.replace(/\n{3,}/g,"\n\n").replace(/[ \t]+$/gm,"").trim();
    }]
  ]
});
function unicodeBold(str){
  return String(str).replace(/[A-Za-z0-9]/g,function(c){
    var code=c.charCodeAt(0);
    if(code>=65&&code<=90)return String.fromCodePoint(0x1D400+code-65);
    if(code>=97&&code<=122)return String.fromCodePoint(0x1D41A+code-97);
    return String.fromCodePoint(0x1D7CE+code-48);
  });
}
IMPL["mention-extractor"]=ioTool({
  buttons:[
    ["both",BL("المنشن والهاشتاغ","Mentions & hashtags"),true,function(v){
      var mentions=uniqueMatches(v,/@[\p{L}\p{N}_]+/gu);
      var tags=uniqueMatches(v,/#[\p{L}\p{N}_]+/gu);
      if(!mentions.length&&!tags.length)
        throw new Error(B("لا يوجد منشن أو هاشتاغ في النص",
          "No mentions or hashtags in the text"));
      return {out:B("المنشن:\n","Mentions:\n")+(mentions.join("\n")||"—")
          +"\n\n"+B("الهاشتاغات:\n","Hashtags:\n")+(tags.join("\n")||"—"),
        msg:mentions.length+" @ · "+tags.length+" #"};
    }],
    ["tags",BL("الهاشتاغات فقط","Hashtags only"),false,function(v){
      var tags=uniqueMatches(v,/#[\p{L}\p{N}_]+/gu);
      if(!tags.length)throw new Error(B("لا توجد هاشتاغات في النص",
        "No hashtags in the text"));
      return {out:tags.join(" "),msg:tags.length+B(" هاشتاغ"," hashtags")};
    }]
  ]
});
function uniqueMatches(v,re){
  return Array.from(new Set(String(v).match(re)||[]));
}
IMPL["caption-splitter"]=ioTool({
  buttons:[[ "go",BL("افصل الهاشتاغات","Split hashtags"),true,function(v){
    var tags=uniqueMatches(v,/#[\p{L}\p{N}_]+/gu);
    if(!tags.length)throw new Error(B("لا توجد هاشتاغات في النص",
      "No hashtags in the text"));
    var caption=v.replace(/#[\p{L}\p{N}_]+/gu,"")
      .replace(/[ \t]{2,}/g," ").replace(/\n{3,}/g,"\n\n").trim();
    return {out:caption+"\n\n"+B("— أول تعليق —\n","— first comment —\n")
        +tags.join(" "),
      msg:tags.length+B(" هاشتاغ فُصل عن التعليق"," hashtags split from caption")};
  }]]
});
IMPL["social-counter"]={
  html:function(s){
    return taHTML(s,"text",B("نص المنشور","Post text"))
      +'<div id="sc-out" style="margin-top:16px"></div>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    var limits=[["X (Twitter)",280],["LinkedIn",3000],
      ["Instagram caption",2200],["Threads",500],
      ["YouTube title",100],["TikTok caption",2200]];
    function update(){
      var len=Array.from(F(ws,"text").value).length;
      $("#sc-out",ws).innerHTML='<div class="stat-tiles" style="grid-template-columns:repeat(auto-fit,minmax(140px,1fr))">'
        +limits.map(function(l){
          var over=len>l[1];
          return '<div class="stat-tile"><b style="color:'
            +(over?"#dc2626":"var(--accent2)")+'">'+len+" / "+l[1]
            +'</b><span>'+esc(l[0])+(over
              ?" · "+B("تجاوزت بـ ","over by ")+(len-l[1])
              :" · "+B("بقي ","")+ (l[1]-len)+B(""," left"))+'</span></div>';
        }).join("")+'</div><p class="note">'
        +B("العدّ بالأحرف المرئية تقريباً؛ الروابط والإيموجي قد تُحسب بشكل مختلف في كل منصة.",
          "Counts visible characters approximately; links and emoji may count differently per platform.")+'</p>';
    }
    F(ws,"text").addEventListener("input",update);
    update();
  }
};
IMPL["crc32"]=ioTool({
  monoOut:true,
  buttons:[[ "go",BL("احسب CRC32","Compute CRC32"),true,function(v){
    var bytes=new TextEncoder().encode(v);
    var crc=0xFFFFFFFF;
    for(var i=0;i<bytes.length;i++){
      crc^=bytes[i];
      for(var k=0;k<8;k++)
        crc=(crc>>>1)^((crc&1)?0xEDB88320:0);
    }
    crc=(crc^0xFFFFFFFF)>>>0;
    var hex=crc.toString(16).toUpperCase().padStart(8,"0");
    return {out:"CRC32: "+hex+"\n"+B("عشري: ","Decimal: ")+crc,
      msg:bytes.length+B(" بايت"," bytes")};
  }]]
});
IMPL["hash-compare"]=ioTool({
  monoIn:true,monoOut:true,
  inLabel:BL("البصمة الأولى","First hash"),
  extra:function(s){return '<div style="margin-top:14px">'
    +textHTML(s,"other",B("البصمة الثانية","Second hash"),"",true)+'</div>';},
  buttons:[[ "go",BL("قارن البصمتين","Compare hashes"),true,function(v,s,ws){
    function norm(x){return String(x).replace(/[^0-9a-fA-F]/g,"").toLowerCase();}
    var a=norm(v),b=norm(F(ws,"other").value);
    if(!a||!b)throw new Error(B("الصق البصمتين أولاً","Paste both hashes first"));
    var same=a===b;
    var kinds={32:"MD5",40:"SHA-1",56:"SHA-224",64:"SHA-256",
      96:"SHA-384",128:"SHA-512"};
    return {out:(same
        ?B("متطابقتان تماماً ✓","Exact match ✓")
        :B("مختلفتان ✗","Different ✗"))
        +"\n"+B("طول الأولى: ","First length: ")+a.length
        +(kinds[a.length]?" ("+kinds[a.length]+")":"")
        +"\n"+B("طول الثانية: ","Second length: ")+b.length
        +(kinds[b.length]?" ("+kinds[b.length]+")":""),
      msg:same?B("تطابق","Match"):B("لا تطابق","No match")};
  }]]
});
IMPL["test-card"]={
  html:function(s){
    return '<div class="field-2">'
      +selectHTML(s,"brand",B("الشبكة","Network"),[
        ["visa","Visa"],["mastercard","Mastercard"],["amex","Amex"]])
      +numHTML(s,"count",B("العدد","Count"),5,1)
      +'</div><div style="margin-top:14px">'+taHTML(s,"out",
        B("أرقام اختبار فقط","Test numbers only"),true)+'</div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="gen">'
      +ICONS.refresh+B("ولّد","Generate")+'</button>'
      +'<button class="btn" data-tact="copy-out">'+ICONS.copy+t("copy")+'</button></div>'
      +'<p class="note">'+B("أرقام وهمية صالحة حسابياً (Luhn) لاختبار نماذج الدفع في بيئة التطوير فقط — ليست بطاقات حقيقية ولا تصلح لأي شراء.",
        "Fake Luhn-valid numbers for testing payment forms in development only — not real cards, unusable for purchases.")+'</p>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function gen(){
      var brand=F(ws,"brand").value;s.brand=brand;
      var count=Math.min(50,Math.max(1,parseInt(F(ws,"count").value,10)||5));
      var prefixes={visa:["4"],mastercard:["51","52","53","54","55"],
        amex:["34","37"]};
      var len=brand==="amex"?15:16;
      var out=[];
      for(var n=0;n<count;n++){
        var prefix=prefixes[brand][randBelow(prefixes[brand].length)];
        var digits=prefix.split("").map(Number);
        while(digits.length<len-1)digits.push(randBelow(10));
        var sum=0;
        for(var i=0;i<digits.length;i++){
          var d=digits[digits.length-1-i];
          if(i%2===0){d*=2;if(d>9)d-=9;}
          sum+=d;
        }
        digits.push((10-(sum%10))%10);
        var raw=digits.join("");
        out.push(brand==="amex"
          ?raw.slice(0,4)+" "+raw.slice(4,10)+" "+raw.slice(10)
          :raw.replace(/(\d{4})(?=\d)/g,"$1 "));
      }
      var el=F(ws,"out");el.value=out.join("\n");s.out=el.value;
    }
    onAct(ws,"gen",gen);
    onAct(ws,"copy-out",function(){copyText(F(ws,"out").value);});
    if(!F(ws,"out").value)gen();
  }
};
IMPL["otp-generator"]={
  html:function(s){
    return '<div class="field-2">'
      +numHTML(s,"len",B("عدد الأرقام","Digits"),6,1)
      +numHTML(s,"count",B("عدد الرموز","Codes"),5,1)
      +'</div><div style="margin-top:14px">'+taHTML(s,"out",
        B("الرموز المولّدة","Generated codes"),true)+'</div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="gen">'
      +ICONS.refresh+B("ولّد رموزاً جديدة","Generate new codes")+'</button>'
      +'<button class="btn" data-tact="copy-out">'+ICONS.copy+t("copy")+'</button></div>'
      +'<p class="note">'+B("تُولّد بعشوائية آمنة من المتصفح (crypto) على جهازك فقط.",
        "Generated with secure browser randomness (crypto) on your device only.")+'</p>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function gen(){
      var len=Math.min(12,Math.max(3,parseInt(F(ws,"len").value,10)||6));
      var count=Math.min(100,Math.max(1,parseInt(F(ws,"count").value,10)||5));
      var codes=[];
      for(var i=0;i<count;i++){
        var code="";
        for(var j=0;j<len;j++)code+=randBelow(10);
        codes.push(code);
      }
      var el=F(ws,"out");el.value=codes.join("\n");s.out=el.value;
    }
    onAct(ws,"gen",gen);
    onAct(ws,"copy-out",function(){copyText(F(ws,"out").value);});
    if(!F(ws,"out").value)gen();
  }
};
IMPL["session-token"]={
  html:function(s){
    return '<div class="field-2">'
      +selectHTML(s,"fmt",B("الصيغة","Format"),[
        ["b64url","Base64URL"],["hex","Hex"],["uuid","UUID v4"]])
      +numHTML(s,"bytes",B("عدد البايتات (لغير UUID)","Bytes (non-UUID)"),32,1)
      +'</div><div style="margin-top:14px">'+taHTML(s,"out",
        B("التوكن","Token"),true)+'</div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="gen">'
      +ICONS.refresh+B("ولّد توكناً جديداً","Generate new token")+'</button>'
      +'<button class="btn" data-tact="copy-out">'+ICONS.copy+t("copy")+'</button></div>'
      +msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function gen(){
      var fmt=F(ws,"fmt").value;s.fmt=fmt;
      var token;
      if(fmt==="uuid"){
        token=(crypto.randomUUID?crypto.randomUUID()
          :"xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g,function(c){
            var r=randBelow(16);
            return (c==="x"?r:(r&0x3)|0x8).toString(16);}));
      }else{
        var n=Math.min(128,Math.max(8,parseInt(F(ws,"bytes").value,10)||32));
        var bytes=new Uint8Array(n);
        crypto.getRandomValues(bytes);
        token=fmt==="hex"
          ?Array.from(bytes).map(function(b){
            return b.toString(16).padStart(2,"0");}).join("")
          :bytesToBase64(bytes).replace(/\+/g,"-").replace(/\//g,"_")
            .replace(/=+$/,"");
      }
      var el=F(ws,"out");el.value=token;s.out=token;
      showMsg(ws,B("طوله ","Length ")+token.length+B(" حرفاً"," characters"),"ok");
    }
    onAct(ws,"gen",gen);
    onAct(ws,"copy-out",function(){copyText(F(ws,"out").value);});
    if(!F(ws,"out").value)gen();
  }
};
function wavBlob(channels,sampleRate){
  var ch=channels.length,frames=channels[0].length;
  var bytes=44+frames*ch*2;
  var out=new ArrayBuffer(bytes),view=new DataView(out);
  function writeStr(offset,str){
    for(var i=0;i<str.length;i++)view.setUint8(offset+i,str.charCodeAt(i));
  }
  writeStr(0,"RIFF");view.setUint32(4,bytes-8,true);writeStr(8,"WAVE");
  writeStr(12,"fmt ");view.setUint32(16,16,true);
  view.setUint16(20,1,true);view.setUint16(22,ch,true);
  view.setUint32(24,sampleRate,true);
  view.setUint32(28,sampleRate*ch*2,true);
  view.setUint16(32,ch*2,true);view.setUint16(34,16,true);
  writeStr(36,"data");view.setUint32(40,frames*ch*2,true);
  var offset=44;
  for(var i=0;i<frames;i++)for(var c=0;c<ch;c++){
    var sample=Math.max(-1,Math.min(1,channels[c][i]));
    view.setInt16(offset,sample<0?sample*0x8000:sample*0x7FFF,true);
    offset+=2;
  }
  return new Blob([out],{type:"audio/wav"});
}
function audioFileTool(cfg){
  return {
    html:function(s){
      return dropHTML("file","audio/*")
        +'<div class="file-list" id="file-list"></div>'
        +(cfg.controls?cfg.controls(s):"")
        +'<div class="btn-row"><button class="btn primary" data-tact="go" disabled id="go-btn">'
        +ICONS.download+(typeof cfg.goLabel==="function"?cfg.goLabel():cfg.goLabel)
        +'</button></div>'+msgHTML();
    },
    bind:function(s,ws){
      bindCommon(s,ws);
      var file=null;
      bindDrop(ws,function(fs){
        file=fs[0];
        $("#file-list",ws).innerHTML='<div class="file-item"><b>'+esc(file.name)
          +'</b><span>'+fmtSize(file.size)+'</span></div>';
        $("#go-btn",ws).disabled=false;
        showMsg(ws,"","");
      });
      onAct(ws,"go",function(){
        if(!file)return;
        var ctx=getAudio();
        if(!ctx){showMsg(ws,B("المتصفح لا يدعم معالجة الصوت هنا",
          "This browser cannot process audio here"),"err");return;}
        showMsg(ws,B("جارٍ العمل…","Working…"),"ok");
        file.arrayBuffer().then(function(buf){
          return ctx.decodeAudioData(buf);
        }).then(function(audio){
          var channels=[];
          for(var c=0;c<audio.numberOfChannels;c++)
            channels.push(new Float32Array(audio.getChannelData(c)));
          cfg.transform(s,ws,channels,audio.sampleRate);
          downloadBlob(wavBlob(channels,audio.sampleRate),cfg.name);
          showMsg(ws,B("تم التنزيل WAV — المدة ","Downloaded WAV — duration ")
            +fmtNum(audio.duration,1)+B(" ثانية"," seconds"),"ok");
        }).catch(function(e){
          showMsg(ws,B("تعذّرت قراءة الملف الصوتي: ","Could not decode audio: ")
            +(e&&e.message||e),"err");
        });
      });
    }
  };
}
IMPL["audio-reverse"]=audioFileTool({
  goLabel:BL("اعكس ونزّل WAV","Reverse & download WAV"),
  name:"utilix-reversed.wav",
  transform:function(s,ws,channels){
    channels.forEach(function(data){data.reverse();});
  }
});
IMPL["audio-fade"]=audioFileTool({
  goLabel:BL("طبّق التلاشي ونزّل WAV","Apply fade & download WAV"),
  name:"utilix-faded.wav",
  controls:function(s){return '<div class="field-2" style="margin-top:14px">'
    +numHTML(s,"fin",B("تلاشي الدخول (ثوانٍ)","Fade in (seconds)"),2,"0.5")
    +numHTML(s,"fout",B("تلاشي الخروج (ثوانٍ)","Fade out (seconds)"),3,"0.5")
    +'</div>';},
  transform:function(s,ws,channels,sampleRate){
    var fin=Math.max(0,parseFloat(F(ws,"fin").value)||0);
    var fout=Math.max(0,parseFloat(F(ws,"fout").value)||0);
    channels.forEach(function(data){
      var inFrames=Math.min(data.length,Math.floor(fin*sampleRate));
      var outFrames=Math.min(data.length,Math.floor(fout*sampleRate));
      for(var i=0;i<inFrames;i++)data[i]*=i/Math.max(1,inFrames);
      for(var j=0;j<outFrames;j++)
        data[data.length-1-j]*=j/Math.max(1,outFrames);
    });
  }
});
IMPL["video-thumbnail"]={
  html:function(s){
    return dropHTML("file","video/*")
      +'<div class="file-list" id="file-list"></div>'
      +'<div style="margin-top:14px;max-width:340px">'
      +numHTML(s,"at",B("اللقطة عند الثانية","Frame at second"),1,"0.1")+'</div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="go" disabled id="go-btn">'
      +ICONS.download+B("استخرج اللقطة PNG","Grab PNG frame")+'</button></div>'
      +'<div id="thumb-out"></div>'+msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    var file=null,url=null;
    bindDrop(ws,function(fs){
      file=fs[0];
      if(url)URL.revokeObjectURL(url);
      url=URL.createObjectURL(file);
      $("#file-list",ws).innerHTML='<div class="file-item"><b>'+esc(file.name)
        +'</b><span>'+fmtSize(file.size)+'</span></div>';
      $("#go-btn",ws).disabled=false;
      showMsg(ws,"","");
    });
    onAct(ws,"go",function(){
      if(!file||!url)return;
      var at=Math.max(0,parseFloat(F(ws,"at").value)||0);
      var video=document.createElement("video");
      video.muted=true;video.playsInline=true;video.src=url;
      video.addEventListener("loadedmetadata",function(){
        video.currentTime=Math.min(at,Math.max(0,video.duration-0.05));
      });
      video.addEventListener("seeked",function(){
        var c=document.createElement("canvas");
        c.width=video.videoWidth;c.height=video.videoHeight;
        c.getContext("2d").drawImage(video,0,0);
        canvasBlob(c,"image/png",1,function(b){
          if(b)showImageResult(ws,b,"utilix-thumbnail.png",[
            ["th-size",B("الأبعاد","Dimensions"),c.width+"×"+c.height],
            ["th-at",B("الثانية","Second"),fmtNum(video.currentTime,2)]]);
        });
        showMsg(ws,B("استُخرجت اللقطة","Frame grabbed"),"ok");
      });
      video.addEventListener("error",function(){
        showMsg(ws,B("تعذّرت قراءة الفيديو في هذا المتصفح",
          "Could not read this video in this browser"),"err");
      });
    });
  }
};
IMPL["frequency-note"]=calcTool(
  calcFields([["hz",BL("التردد بالهرتز Hz","Frequency in Hz"),440,"0.1"]]),
  [["fn-note",BL("أقرب نغمة","Nearest note")],
   ["fn-cents",BL("الانحراف (سنت)","Deviation (cents)")],
   ["fn-exact",BL("تردد النغمة الدقيق","Exact note frequency")]],
  function(s,ws){
    var hz=numOf(s,"hz");
    if(hz==null||hz<=0){
      ["fn-note","fn-cents","fn-exact"].forEach(function(id){
        setTile(ws,id,"—");});return;
    }
    var midi=Math.round(69+12*Math.log2(hz/440));
    var names=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];
    var exact=440*Math.pow(2,(midi-69)/12);
    var cents=1200*Math.log2(hz/exact);
    setTile(ws,"fn-note",names[((midi%12)+12)%12]+(Math.floor(midi/12)-1));
    setTile(ws,"fn-cents",(cents>0?"+":"")+fmtNum(cents,1));
    setTile(ws,"fn-exact",fmtNum(exact,2)+" Hz");
  });
IMPL["subtitle-stats"]=ioTool({
  monoIn:true,monoOut:true,
  ph:"1\n00:00:01,000 --> 00:00:03,500\nHello world",
  buttons:[[ "go",BL("احسب الإحصائيات","Compute stats"),true,function(v){
    function toSec(t){
      var m=/(\d+):(\d+):(\d+)[,.](\d+)/.exec(t);
      return m?(+m[1])*3600+(+m[2])*60+(+m[3])+(+m[4])/1000:0;
    }
    var cues=[];
    var re=/(\d+:\d+:\d+[,.]\d+)\s*-->\s*(\d+:\d+:\d+[,.]\d+)([^\n]*)\n([\s\S]*?)(?=\n\s*\n|\s*$)/g;
    var m;
    while((m=re.exec(v))!==null){
      var text=m[4].replace(/<[^>]+>/g,"").trim();
      cues.push({start:toSec(m[1]),end:toSec(m[2]),
        chars:Array.from(text.replace(/\s+/g," ")).length,
        words:(text.match(/\S+/g)||[]).length});
    }
    if(!cues.length)throw new Error(B("لا توجد مقاطع SRT في النص",
      "No SRT cues found in the text"));
    var totalChars=cues.reduce(function(a,c){return a+c.chars;},0);
    var totalWords=cues.reduce(function(a,c){return a+c.words;},0);
    var span=cues[cues.length-1].end-cues[0].start;
    var fast=cues.filter(function(c){
      return c.end>c.start&&c.chars/(c.end-c.start)>20;}).length;
    function clock(sec){
      var h=Math.floor(sec/3600),mm=Math.floor(sec%3600/60),ss=Math.floor(sec%60);
      return h+":"+String(mm).padStart(2,"0")+":"+String(ss).padStart(2,"0");
    }
    var out=[
      B("المقاطع: ","Cues: ")+cues.length,
      B("من ","From ")+clock(cues[0].start)+B(" إلى "," to ")
        +clock(cues[cues.length-1].end),
      B("المدة المغطاة: ","Covered span: ")+fmtNum(span/60,1)+B(" دقيقة"," minutes"),
      B("الكلمات: ","Words: ")+totalWords,
      B("الأحرف: ","Characters: ")+totalChars,
      B("متوسط أحرف المقطع: ","Avg chars per cue: ")
        +fmtNum(totalChars/cues.length,1),
      B("مقاطع سريعة القراءة (>20 حرف/ثانية): ","Fast cues (>20 chars/sec): ")+fast
    ].join("\n");
    return {out:out,msg:cues.length+B(" مقطع ترجمة"," subtitle cues")};
  }]]
});


