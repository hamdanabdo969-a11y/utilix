/* Utilix — tool implementations (batch 8). Every IMPL entry is a real, working tool. */
"use strict";
/* ================= Batch 8 (tools 442–501) ================= */
/* ---- Images ---- */
function imgCanvas(img,maxSide){
  var scale=Math.min(1,(maxSide||1600)/Math.max(img.naturalWidth,img.naturalHeight));
  var c=document.createElement("canvas");
  c.width=Math.max(1,Math.round(img.naturalWidth*scale));
  c.height=Math.max(1,Math.round(img.naturalHeight*scale));
  c.getContext("2d").drawImage(img,0,0,c.width,c.height);
  return c;
}
function imgPixels(ws,img,maxSide){
  var c=imgCanvas(img,maxSide);
  try{return {canvas:c,data:c.getContext("2d").getImageData(0,0,c.width,c.height)};}
  catch(e){showMsg(ws,B("تعذّرت قراءة بكسلات الصورة","Could not read image pixels"),"err");return null;}
}
IMPL["image-histogram"]=imageTool({
  goLabel:BL("حلّل وارسم الهيستوغرام","Analyse & draw histogram"),
  controls:function(s){
    return '<div class="field-2" style="margin-top:18px">'
      +selectHTML(s,"chan",B("القناة المعروضة","Channel shown"),
        [["all",B("كل القنوات مدمجة","All channels overlaid")],
         ["lum",B("الإضاءة فقط","Luminance only")],
         ["r",B("الأحمر","Red")],["g",B("الأخضر","Green")],["b",B("الأزرق","Blue")]])
      +'<div><label class="flabel">&nbsp;</label><button class="btn" data-tact="csv" id="hist-csv" disabled>'
      +ICONS.download+B("تنزيل البيانات CSV","Download data CSV")+'</button></div></div>';
  },
  bind:function(s,ws){
    onAct(ws,"csv",function(){
      if(!s._hist)return;
      var lines=["value,luminance,red,green,blue"];
      for(var i=0;i<256;i++)lines.push([i,s._hist.lum[i],s._hist.r[i],s._hist.g[i],s._hist.b[i]].join(","));
      downloadText(lines.join("\n"),"utilix-histogram.csv");
    });
  },
  run:function(s,ws,img){
    var px=imgPixels(ws,img,900);if(!px)return;
    var d=px.data.data,hist={lum:new Array(256).fill(0),r:new Array(256).fill(0),
      g:new Array(256).fill(0),b:new Array(256).fill(0)},n=0,sum=0,sumSq=0;
    for(var i=0;i<d.length;i+=4){
      if(d[i+3]<16)continue;
      var lum=Math.round(0.299*d[i]+0.587*d[i+1]+0.114*d[i+2]);
      hist.lum[lum]++;hist.r[d[i]]++;hist.g[d[i+1]]++;hist.b[d[i+2]]++;
      n++;sum+=lum;sumSq+=lum*lum;
    }
    if(!n){showMsg(ws,B("الصورة شفافة بالكامل","The image is fully transparent"),"err");return;}
    s._hist=hist;
    var csvBtn=$("#hist-csv",ws);if(csvBtn)csvBtn.disabled=false;
    var mean=sum/n,std=Math.sqrt(Math.max(0,sumSq/n-mean*mean));
    var acc=0,median=0;
    for(var v=0;v<256;v++){acc+=hist.lum[v];if(acc>=n/2){median=v;break;}}
    var clipB=100*(hist.lum[0]+hist.lum[1]+hist.lum[2])/n;
    var clipW=100*(hist.lum[253]+hist.lum[254]+hist.lum[255])/n;
    var mode=F(ws,"chan").value;
    var W=880,H=380,pad=44;
    var c=document.createElement("canvas");c.width=W;c.height=H;
    var ctx=c.getContext("2d");
    ctx.fillStyle="#ffffff";ctx.fillRect(0,0,W,H);
    var series=[];
    if(mode==="all"||mode==="lum")series.push([hist.lum,"rgba(23,23,28,0.55)"]);
    if(mode==="all"||mode==="r")series.push([hist.r,"rgba(220,38,38,0.55)"]);
    if(mode==="all"||mode==="g")series.push([hist.g,"rgba(22,163,74,0.55)"]);
    if(mode==="all"||mode==="b")series.push([hist.b,"rgba(37,99,235,0.55)"]);
    var max=1;
    series.forEach(function(sr){for(var i2=1;i2<255;i2++)max=Math.max(max,sr[0][i2]);});
    ctx.strokeStyle="#d8d8d0";ctx.fillStyle="#6b6b76";ctx.font="13px system-ui,sans-serif";
    [0,64,128,192,255].forEach(function(v2){
      var x=pad+(W-pad-16)*v2/255;
      ctx.beginPath();ctx.moveTo(x,18);ctx.lineTo(x,H-pad);ctx.stroke();
      ctx.fillText(String(v2),x-8,H-pad+20);
    });
    series.forEach(function(sr){
      ctx.fillStyle=sr[1];ctx.beginPath();
      ctx.moveTo(pad,H-pad);
      for(var i3=0;i3<256;i3++){
        var x=pad+(W-pad-16)*i3/255;
        var y=(H-pad)-Math.sqrt(sr[0][i3]/max)*(H-pad-30);
        ctx.lineTo(x,y);
      }
      ctx.lineTo(pad+(W-pad-16),H-pad);ctx.closePath();ctx.fill();
    });
    canvasBlob(c,"image/png",1,function(b){
      if(b)showImageResult(ws,b,"utilix-histogram.png",[
        ["hi-mean",B("متوسط الإضاءة","Mean luminance"),fmtNum(mean,1)],
        ["hi-med",B("الوسيط","Median"),String(median)],
        ["hi-std",B("الانحراف المعياري","Std deviation"),fmtNum(std,1)],
        ["hi-clip",B("قصّ أسود/أبيض ٪","Black/white clip %"),
          fmtNum(clipB,1)+"% / "+fmtNum(clipW,1)+"%"]]);
    });
  }
});
IMPL["image-anaglyph"]=imageTool({
  goLabel:BL("اصنع الصورة ثلاثية الأبعاد","Make the 3D image"),
  controls:function(s){
    return '<div class="field-2" style="margin-top:18px">'
      +rangeHTML(s,"shift",B("إزاحة العمق (بكسل)","Depth shift (px)"),0,60,14,"px")
      +selectHTML(s,"mode",B("نوع النظارات","Glasses type"),
        [["rc",B("أحمر / سماوي","Red / cyan")],
         ["mg",B("أرجواني / أخضر","Magenta / green")],
         ["ab",B("كهرماني / أزرق","Amber / blue")]])
      +'</div><p class="note">'+B("شاهد النتيجة بنظارات ثلاثية الأبعاد ملونة؛ كلما زادت الإزاحة زاد إحساس العمق وقد يظهر ازدواج.",
        "View the result with coloured 3D glasses; more shift means more depth and possibly ghosting.")+'</p>';
  },
  run:function(s,ws,img){
    var px=imgPixels(ws,img,1600);if(!px)return;
    var w=px.canvas.width,h=px.canvas.height,src=px.data.data;
    var shift=Math.round(s.shift==null?14:s.shift),mode=F(ws,"mode").value;
    var out=px.canvas.getContext("2d").createImageData(w,h),o=out.data;
    for(var y=0;y<h;y++)for(var x=0;x<w;x++){
      var xl=Math.max(0,x-shift),xr=Math.min(w-1,x+shift);
      var il=(y*w+xl)*4,ir=(y*w+xr)*4,io=(y*w+x)*4;
      var gl=0.299*src[il]+0.587*src[il+1]+0.114*src[il+2];
      var gr=0.299*src[ir]+0.587*src[ir+1]+0.114*src[ir+2];
      if(mode==="mg"){o[io]=gl;o[io+1]=gr;o[io+2]=gl;}
      else if(mode==="ab"){o[io]=gl;o[io+1]=gl*0.75;o[io+2]=gr;}
      else{o[io]=gl;o[io+1]=gr;o[io+2]=gr;}
      o[io+3]=255;
    }
    px.canvas.getContext("2d").putImageData(out,0,0);
    canvasBlob(px.canvas,"image/png",1,function(b){
      if(b)showImageResult(ws,b,"utilix-anaglyph.png",[
        ["an-size",B("الأبعاد","Dimensions"),w+"×"+h],
        ["an-shift",B("الإزاحة","Shift"),shift+" px"]]);
    });
  }
});
IMPL["image-halftone"]=imageTool({
  goLabel:BL("حوّل إلى هافتون","Convert to halftone"),
  controls:function(s){
    return '<div class="field-3" style="margin-top:18px">'
      +rangeHTML(s,"cell",B("حجم الخلية (بكسل)","Cell size (px)"),4,28,10,"px")
      +selectHTML(s,"mode",B("الأسلوب","Style"),
        [["mono",B("نقاط سوداء على أبيض","Black dots on white")],
         ["inv",B("نقاط بيضاء على أسود","White dots on black")],
         ["color",B("نقاط ملوّنة بلون المنطقة","Dots in the area colour")]])
      +rangeHTML(s,"contrast",B("تباين النقاط ٪","Dot contrast %"),50,200,110,"%")
      +'</div>';
  },
  run:function(s,ws,img){
    var px=imgPixels(ws,img,1500);if(!px)return;
    var w=px.canvas.width,h=px.canvas.height,src=px.data.data;
    var cell=Math.max(3,Math.round(s.cell==null?10:s.cell));
    var mode=F(ws,"mode").value,con=(s.contrast==null?110:s.contrast)/100;
    var c=document.createElement("canvas");c.width=w;c.height=h;
    var ctx=c.getContext("2d");
    ctx.fillStyle=mode==="inv"?"#101014":"#ffffff";ctx.fillRect(0,0,w,h);
    var dots=0;
    for(var cy=0;cy<h;cy+=cell)for(var cx=0;cx<w;cx+=cell){
      var sr=0,sg=0,sb=0,cnt=0;
      for(var y=cy;y<Math.min(h,cy+cell);y+=2)for(var x=cx;x<Math.min(w,cx+cell);x+=2){
        var i=(y*w+x)*4;sr+=src[i];sg+=src[i+1];sb+=src[i+2];cnt++;
      }
      if(!cnt)continue;
      sr/=cnt;sg/=cnt;sb/=cnt;
      var lum=(0.299*sr+0.587*sg+0.114*sb)/255;
      var dark=mode==="inv"?lum:1-lum;
      var r=(cell/2)*Math.min(1.15,Math.pow(dark,0.7)*con);
      if(r<0.4)continue;
      ctx.fillStyle=mode==="color"
        ?"rgb("+Math.round(sr)+","+Math.round(sg)+","+Math.round(sb)+")"
        :(mode==="inv"?"#ffffff":"#141418");
      ctx.beginPath();
      ctx.arc(cx+cell/2,cy+cell/2,r,0,Math.PI*2);
      ctx.fill();dots++;
    }
    canvasBlob(c,"image/png",1,function(b){
      if(b)showImageResult(ws,b,"utilix-halftone.png",[
        ["ht-dots",B("عدد النقاط","Dots"),fmtNum(dots,0)],
        ["ht-size",B("الأبعاد","Dimensions"),w+"×"+h]]);
    });
  }
});
IMPL["image-kaleidoscope"]=imageTool({
  goLabel:BL("اصنع الكاليدوسكوب","Make the kaleidoscope"),
  controls:function(s){
    return '<div class="field-3" style="margin-top:18px">'
      +selectHTML(s,"seg",B("عدد القطاعات","Segments"),
        [["4","4"],["6","6"],["8","8"],["12","12"],["16","16"],["24","24"]])
      +rangeHTML(s,"zoom",B("تقريب المصدر ٪","Source zoom %"),30,200,100,"%")
      +rangeHTML(s,"rot",B("تدوير النقش °","Pattern rotation °"),0,359,0,"°")
      +'</div>';
  },
  run:function(s,ws,img){
    var px=imgPixels(ws,img,1000);if(!px)return;
    var sw=px.canvas.width,sh=px.canvas.height,src=px.data.data;
    var side=Math.min(1000,Math.max(sw,sh));
    var c=document.createElement("canvas");c.width=side;c.height=side;
    var ctx=c.getContext("2d"),out=ctx.createImageData(side,side),o=out.data;
    var seg=parseInt(F(ws,"seg").value,10)||8;
    var zoom=(s.zoom==null?100:s.zoom)/100,rot=(s.rot||0)*Math.PI/180;
    var wedge=Math.PI*2/seg,half=wedge/2,cx=side/2,cy=side/2;
    var srcCx=sw/2,srcCy=sh/2,srcR=Math.min(sw,sh)/2;
    for(var y=0;y<side;y++)for(var x=0;x<side;x++){
      var dx=x-cx,dy=y-cy,r=Math.sqrt(dx*dx+dy*dy);
      var ang=Math.atan2(dy,dx)+rot;
      var a=((ang%wedge)+wedge)%wedge;
      if(a>half)a=wedge-a;
      var sr2=r/(side/2)*srcR/zoom;
      var sx=Math.round(srcCx+Math.cos(a-half)*sr2);
      var sy=Math.round(srcCy+Math.sin(a-half)*sr2);
      sx=Math.max(0,Math.min(sw-1,sx));sy=Math.max(0,Math.min(sh-1,sy));
      var si=(sy*sw+sx)*4,oi=(y*side+x)*4;
      o[oi]=src[si];o[oi+1]=src[si+1];o[oi+2]=src[si+2];o[oi+3]=255;
    }
    ctx.putImageData(out,0,0);
    canvasBlob(c,"image/png",1,function(b){
      if(b)showImageResult(ws,b,"utilix-kaleidoscope.png",[
        ["ka-seg",B("القطاعات","Segments"),String(seg)],
        ["ka-size",B("الأبعاد","Dimensions"),side+"×"+side]]);
    });
  }
});
IMPL["image-fisheye"]=imageTool({
  goLabel:BL("طبّق العدسة","Apply the lens"),
  controls:function(s){
    return '<div class="field-2" style="margin-top:18px">'
      +rangeHTML(s,"power",B("قوة العدسة (سالب = مقعّرة)","Lens power (negative = pincushion)"),-100,100,55)
      +rangeHTML(s,"zoom",B("التقريب ٪","Zoom %"),60,180,105,"%")
      +'</div><p class="note">'+B("قيم موجبة تنفخ مركز الصورة كعين السمكة، والسالبة تضغط الحواف للداخل.",
        "Positive values bulge the centre like a fisheye; negative values pinch the edges inward.")+'</p>';
  },
  run:function(s,ws,img){
    var px=imgPixels(ws,img,1400);if(!px)return;
    var w=px.canvas.width,h=px.canvas.height,src=px.data.data;
    var ctx=px.canvas.getContext("2d"),out=ctx.createImageData(w,h),o=out.data;
    var power=(s.power==null?55:s.power)/100,zoom=(s.zoom==null?105:s.zoom)/100;
    var cx=w/2,cy=h/2,maxR=Math.sqrt(cx*cx+cy*cy);
    for(var y=0;y<h;y++)for(var x=0;x<w;x++){
      var dx=(x-cx)/maxR,dy=(y-cy)/maxR;
      var r2=dx*dx+dy*dy;
      var f=(1+power*r2)/zoom;
      var sx=Math.round(cx+dx*maxR*f),sy=Math.round(cy+dy*maxR*f);
      var oi=(y*w+x)*4;
      if(sx<0||sx>=w||sy<0||sy>=h){o[oi+3]=0;continue;}
      var si=(sy*w+sx)*4;
      o[oi]=src[si];o[oi+1]=src[si+1];o[oi+2]=src[si+2];o[oi+3]=src[si+3];
    }
    ctx.putImageData(out,0,0);
    canvasBlob(px.canvas,"image/png",1,function(b){
      if(b)showImageResult(ws,b,"utilix-fisheye.png",[
        ["fe-power",B("القوة","Power"),String(s.power==null?55:s.power)],
        ["fe-size",B("الأبعاد","Dimensions"),w+"×"+h]]);
    });
  }
});
/* ---- PDF ---- */
function pdfMetaRows(doc,file){
  function g(fn){try{return fn()||"—";}catch(e){return "—";}}
  return [
    [B("اسم الملف","File name"),file.name],
    [B("حجم الملف","File size"),fmtSize(file.size)],
    [B("عدد الصفحات","Pages"),String(doc.getPageCount())],
    [B("العنوان","Title"),g(function(){return doc.getTitle();})],
    [B("المؤلف","Author"),g(function(){return doc.getAuthor();})],
    [B("الموضوع","Subject"),g(function(){return doc.getSubject();})],
    [B("الكلمات المفتاحية","Keywords"),g(function(){return doc.getKeywords();})],
    [B("المنشئ","Creator"),g(function(){return doc.getCreator();})],
    [B("المنتج","Producer"),g(function(){return doc.getProducer();})],
    [B("تاريخ الإنشاء","Created"),g(function(){
      var d=doc.getCreationDate();return d?d.toLocaleString():"—";})],
    [B("آخر تعديل","Modified"),g(function(){
      var d=doc.getModificationDate();return d?d.toLocaleString():"—";})]
  ];
}
IMPL["pdf-compare"]={
  html:function(s){
    return dropHTML("file","application/pdf",true)
      +'<div class="file-list" id="file-list"></div>'
      +'<div style="margin-top:14px">'+taHTML(s,"out",B("تقرير المقارنة","Comparison report"),true)+'</div>'
      +'<div class="btn-row"><button class="btn" data-tact="copy-out">'+ICONS.copy+t("copy")+'</button>'
      +'<button class="btn" data-tact="dl-out">'+ICONS.download+t("download")+'</button></div>'
      +msgHTML()
      +'<p class="note">'+B("اختر ملفي PDF معاً (أو أفلتهما) لتبدأ المقارنة فوراً.",
        "Choose two PDF files together (or drop them) and the comparison starts at once.")+'</p>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    bindDrop(ws,function(files){
      if(files.length<2){
        showMsg(ws,B("اختر ملفين اثنين للمقارنة","Choose exactly two files to compare"),"err");return;
      }
      if(pdfLibMissing(ws))return;
      var f1=files[0],f2=files[1];
      $("#file-list",ws).innerHTML=[f1,f2].map(function(f){
        return '<div class="file-item"><b>'+esc(f.name)+'</b><span>'+fmtSize(f.size)+'</span></div>';
      }).join("");
      showMsg(ws,B("جارٍ المقارنة…","Comparing…"),"ok");
      Promise.all([f1,f2].map(function(f){
        return f.arrayBuffer().then(function(buf){return PDFLib.PDFDocument.load(buf);});
      })).then(function(docs){
        var r1=pdfMetaRows(docs[0],f1),r2=pdfMetaRows(docs[1],f2);
        var lines=[],diffs=0;
        lines.push(B("وجه المقارنة","Field")+" | "+f1.name+" | "+f2.name);
        r1.forEach(function(row,i){
          var same=row[1]===r2[i][1];
          if(!same)diffs++;
          lines.push((same?"= ":"≠ ")+row[0]+": "+row[1]+"  ||  "+r2[i][1]);
        });
        function sizes(doc){
          return doc.getPages().map(function(p){
            var z=p.getSize();return Math.round(z.width)+"×"+Math.round(z.height);
          });
        }
        var s1=sizes(docs[0]),s2=sizes(docs[1]);
        var sizeDiffs=[];
        for(var i=0;i<Math.max(s1.length,s2.length);i++)
          if(s1[i]!==s2[i])sizeDiffs.push((i+1)+": "+(s1[i]||"—")+" ≠ "+(s2[i]||"—"));
        lines.push("");
        lines.push(B("مقاسات الصفحات (نقطة)","Page sizes (pt)")+":");
        lines.push("A: "+s1.join(", "));
        lines.push("B: "+s2.join(", "));
        if(sizeDiffs.length)lines.push(B("صفحات مختلفة المقاس","Pages with different sizes")
          +": "+sizeDiffs.join(" · "));
        var sameCount=docs[0].getPageCount()===docs[1].getPageCount();
        lines.push("");
        lines.push(B("الخلاصة: ","Verdict: ")
          +(diffs===0&&!sizeDiffs.length
            ?B("الملفان متطابقان في كل ما فُحص (الصفحات والمقاسات والبيانات).",
              "The files match on everything checked (pages, sizes, metadata).")
            :B("وجدنا ","Found ")+diffs+B(" فرقاً في البيانات و"," metadata differences and ")
              +sizeDiffs.length+B(" فرق مقاس صفحة."," page-size differences.")
              +(sameCount?"":" "+B("عدد الصفحات مختلف أيضاً.","Page counts differ too."))));
        lines.push(B("ملاحظة: لا تقارن هذه الأداة نص الصفحات أو صورها، بل بنيتها وبياناتها.",
          "Note: this compares structure and metadata, not page text or images."));
        var out=F(ws,"out");out.value=lines.join("\n");s.out=out.value;
        showMsg(ws,B("اكتملت المقارنة","Comparison complete"),"ok");
      }).catch(function(e){
        showMsg(ws,B("تعذّرت قراءة أحد الملفين: ","Could not read one of the files: ")
          +(e&&e.message||e),"err");
      });
    });
    onAct(ws,"copy-out",function(){copyText(F(ws,"out").value);});
    onAct(ws,"dl-out",function(){downloadText(F(ws,"out").value,"utilix-pdf-compare.txt");});
  }
};
function pdfTextOutTool(cfg){
  return pdfSingleTool({
    goLabel:cfg.goLabel,
    controls:function(s){
      return (cfg.controls?cfg.controls(s):"")
        +'<div style="margin-top:14px">'+taHTML(s,"out",cfg.outLabel(),true)+'</div>'
        +'<div class="btn-row"><button class="btn" data-tact="copy-out">'+ICONS.copy+t("copy")+'</button>'
        +'<button class="btn" data-tact="dl-out">'+ICONS.download+t("download")+'</button></div>';
    },
    bind:function(s,ws){
      onAct(ws,"copy-out",function(){copyText(F(ws,"out").value);});
      onAct(ws,"dl-out",function(){downloadText(F(ws,"out").value,cfg.download);});
      if(cfg.bind)cfg.bind(s,ws);
    },
    onLoad:cfg.onLoad,
    run:function(s,ws,doc,file,pageCount){
      return Promise.resolve(cfg.extract(s,ws,doc,file,pageCount)).then(function(res){
        var out=F(ws,"out");out.value=res.out;s.out=res.out;
        return {msg:res.msg};
      });
    }
  });
}
IMPL["pdf-outline-links"]=pdfTextOutTool({
  goLabel:BL("استخرج الفهرس والروابط","Extract outline & links"),
  outLabel:BL("الفهرس والروابط","Outline and links"),
  download:"utilix-pdf-outline.txt",
  extract:function(s,ws,doc){
    var lines=[],outlineCount=0,linkCount=0;
    try{
      var catalog=doc.catalog;
      var outlines=catalog.lookup(PDFLib.PDFName.of("Outlines"));
      function titleOf(dict){
        var t=dict.lookup(PDFLib.PDFName.of("Title"));
        if(!t)return "";
        try{return t.decodeText?t.decodeText():String(t);}catch(e){return String(t);}
      }
      function walk(ref,depth,guard){
        if(!ref||guard>500)return;
        var dict=doc.context.lookup(ref);
        if(!dict||!dict.lookup)return;
        var title=titleOf(dict);
        if(title){lines.push(new Array(depth+1).join("  ")+"- "+title);outlineCount++;}
        var first=dict.lookup(PDFLib.PDFName.of("First"));
        if(first)walk(first,depth+1,guard+1);
        var next=dict.lookup(PDFLib.PDFName.of("Next"));
        if(next)walk(next,depth,guard+1);
      }
      if(outlines){
        var first=outlines.lookup(PDFLib.PDFName.of("First"));
        if(first)walk(first,0,0);
      }
    }catch(e){/* outline is optional */}
    if(!outlineCount)lines.push(B("لا يوجد فهرس (عناوين) في هذا الملف.",
      "This file has no outline (bookmarks)."));
    lines.push("");
    lines.push(B("الروابط التشعبية:","Hyperlinks:"));
    doc.getPages().forEach(function(page,pi){
      try{
        var annots=page.node.lookup(PDFLib.PDFName.of("Annots"));
        if(!annots||!annots.asArray)return;
        annots.asArray().forEach(function(ref){
          var a=doc.context.lookup(ref);
          if(!a||!a.lookup)return;
          var sub=a.lookup(PDFLib.PDFName.of("Subtype"));
          if(!sub||String(sub)!=="/Link")return;
          var act=a.lookup(PDFLib.PDFName.of("A"));
          var uri=null;
          if(act&&act.lookup){
            var u=act.lookup(PDFLib.PDFName.of("URI"));
            if(u)uri=u.decodeText?u.decodeText():String(u);
          }
          linkCount++;
          lines.push(B("صفحة ","Page ")+(pi+1)+": "+(uri||B("رابط داخلي","internal link")));
        });
      }catch(e){/* skip page */}
    });
    if(!linkCount)lines.push(B("لا روابط تشعبية في هذا الملف.","No hyperlinks in this file."));
    return {out:lines.join("\n"),
      msg:outlineCount+" "+B("عنوان فهرس","outline entries")+" · "
        +linkCount+" "+B("رابط","links")};
  }
});
IMPL["pdf-fonts-list"]=pdfTextOutTool({
  goLabel:BL("اعرض خطوط الملف","List the fonts"),
  outLabel:BL("الخطوط المستخدمة","Fonts used"),
  download:"utilix-pdf-fonts.txt",
  extract:function(s,ws,doc){
    var found={},order=[];
    doc.context.enumerateIndirectObjects().forEach(function(pair){
      var obj=pair[1];
      if(!obj||typeof obj.lookup!=="function")return;
      try{
        var type=obj.lookup(PDFLib.PDFName.of("Type"));
        var base=obj.lookup(PDFLib.PDFName.of("BaseFont"));
        if(!base)return;
        if(type&&String(type)!=="/Font")return;
        var name=String(base).replace(/^\//,"");
        var subtype=obj.lookup(PDFLib.PDFName.of("Subtype"));
        var encoding=obj.lookup(PDFLib.PDFName.of("Encoding"));
        var embedded=false;
        var desc=obj.lookup(PDFLib.PDFName.of("FontDescriptor"));
        if(desc&&desc.lookup){
          embedded=!!(desc.lookup(PDFLib.PDFName.of("FontFile2"))
            ||desc.lookup(PDFLib.PDFName.of("FontFile3"))
            ||desc.lookup(PDFLib.PDFName.of("FontFile")));
        }
        var key=name+"|"+String(subtype);
        if(!found[key]){
          found[key]={name:name,subtype:subtype?String(subtype).slice(1):"—",
            encoding:encoding?String(encoding).slice(1):"—",embedded:embedded};
          order.push(key);
        }else if(embedded)found[key].embedded=true;
      }catch(e){/* skip object */}
    });
    var lines=order.map(function(k){
      var f=found[k];
      return f.name+"  ·  "+f.subtype+"  ·  "
        +B("الترميز: ","encoding: ")+f.encoding+"  ·  "
        +(f.embedded?B("مضمّن في الملف ✓","embedded ✓")
                     :B("غير مضمّن — يعتمد على خطوط القارئ","not embedded — relies on reader fonts"));
    });
    if(!lines.length)lines.push(B("لم نجد خطوطاً معرّفة — قد يكون الملف صوراً ممسوحة فقط.",
      "No fonts found — the file may be scanned images only."));
    return {out:lines.join("\n"),
      msg:order.length+" "+B("خطاً مختلفاً","distinct fonts")};
  }
});
IMPL["pdf-extract-images"]=pdfSingleTool({
  goLabel:BL("استخرج الصور ZIP","Extract images as ZIP"),
  run:function(s,ws,doc,file){
    if(!window.JSZip)throw new Error(t("libMissing"));
    var zip=new JSZip(),count=0,skipped=0,jobs=[];
    doc.context.enumerateIndirectObjects().forEach(function(pair){
      var obj=pair[1];
      if(!obj||!obj.dict||typeof obj.getContents!=="function")return;
      try{
        var sub=obj.dict.lookup(PDFLib.PDFName.of("Subtype"));
        if(!sub||String(sub)!=="/Image")return;
        var filter=obj.dict.lookup(PDFLib.PDFName.of("Filter"));
        var fname=filter?String(filter):"";
        var wObj=obj.dict.lookup(PDFLib.PDFName.of("Width"));
        var hObj=obj.dict.lookup(PDFLib.PDFName.of("Height"));
        var w=wObj?wObj.asNumber():0,h=hObj?hObj.asNumber():0;
        var contents=obj.getContents();
        if(fname.indexOf("DCTDecode")>=0){
          count++;
          zip.file("image-"+count+"-"+w+"x"+h+".jpg",contents);
        }else if(fname.indexOf("FlateDecode")>=0&&w&&h){
          var cs=obj.dict.lookup(PDFLib.PDFName.of("ColorSpace"));
          var bpcObj=obj.dict.lookup(PDFLib.PDFName.of("BitsPerComponent"));
          var bpc=bpcObj?bpcObj.asNumber():8;
          var csName=cs?String(cs):"";
          var comps=csName.indexOf("RGB")>=0?3:(csName.indexOf("Gray")>=0?1:0);
          if(!comps||bpc!==8){skipped++;return;}
          count++;
          (function(idx,ww,hh,cc,raw){
            jobs.push(new Promise(function(resolve){
              var stream=new Blob([raw]).stream()
                .pipeThrough(new DecompressionStream("deflate"));
              new Response(stream).arrayBuffer().then(function(buf){
                var bytes=new Uint8Array(buf);
                var c=document.createElement("canvas");c.width=ww;c.height=hh;
                var ctx=c.getContext("2d"),im=ctx.createImageData(ww,hh);
                for(var p=0;p<ww*hh;p++){
                  if(cc===3){im.data[p*4]=bytes[p*3];im.data[p*4+1]=bytes[p*3+1];im.data[p*4+2]=bytes[p*3+2];}
                  else{im.data[p*4]=im.data[p*4+1]=im.data[p*4+2]=bytes[p];}
                  im.data[p*4+3]=255;
                }
                ctx.putImageData(im,0,0);
                canvasBlob(c,"image/png",1,function(b){
                  if(b)zip.file("image-"+idx+"-"+ww+"x"+hh+".png",b);
                  resolve();
                });
              }).catch(function(){skipped++;resolve();});
            }));
          })(count,w,h,comps,contents);
        }else skipped++;
      }catch(e){skipped++;}
    });
    return Promise.all(jobs).then(function(){
      if(!count)throw new Error(B("لا صور مضمّنة قابلة للاستخراج في هذا الملف",
        "No extractable embedded images in this file"));
      return zip.generateAsync({type:"blob"}).then(function(blob){
        downloadBlob(blob,"utilix-pdf-images.zip");
        return {msg:count+" "+B("صورة استُخرجت","images extracted")
          +(skipped?" · "+skipped+" "+B("تُخطّيت (ترميز غير مدعوم)","skipped (unsupported encoding)"):"")};
      });
    });
  }
});
IMPL["pdf-form-fields"]=pdfSingleTool({
  goLabel:BL("أضف الحقل ونزّل PDF","Add the field & download PDF"),
  controls:function(s){
    return '<div class="field-3" style="margin-top:18px">'
      +selectHTML(s,"ftype",B("نوع الحقل","Field type"),
        [["text",B("حقل نص","Text field")],["check",B("مربع اختيار","Checkbox")]])
      +textHTML(s,"fname",B("اسم الحقل (إنجليزي)","Field name"),"full_name",true)
      +numHTML(s,"page",B("رقم الصفحة","Page number"),1,"1")
      +numHTML(s,"fx",B("الموضع الأفقي X (نقطة من اليسار)","X position (pt from left)"),60,"1")
      +numHTML(s,"fy",B("الموضع العمودي Y (نقطة من الأسفل)","Y position (pt from bottom)"),700,"1")
      +numHTML(s,"fw",B("العرض (نقطة)","Width (pt)"),240,"1")
      +numHTML(s,"fh",B("الارتفاع (نقطة)","Height (pt)"),28,"1")
      +textHTML(s,"fdef",B("القيمة الافتراضية (للنص)","Default value (text)"),"")
      +numHTML(s,"fsize",B("حجم الخط","Font size"),12,"1")
      +'</div><div class="opt-row">'
      +optHTML(s,"freq",B("حقل إلزامي","Required field"),false)
      +optHTML(s,"fmulti",B("نص متعدد الأسطر","Multiline text"),false)
      +'</div><p class="note" id="ff-note"></p>';
  },
  onLoad:function(s,ws,doc,file,pageCount){
    var sizes=doc.getPages().map(function(p){
      var z=p.getSize();return Math.round(z.width)+"×"+Math.round(z.height);
    });
    var existing=[];
    try{existing=doc.getForm().getFields().map(function(f){return f.getName();});}catch(e){}
    var note=$("#ff-note",ws);
    if(note)note.textContent=B("مقاس الصفحة الأولى: ","First page size: ")+sizes[0]
      +B(" نقطة · الحقول الموجودة أصلاً: "," pt · Existing fields: ")
      +(existing.length?existing.join(", "):B("لا شيء","none"));
  },
  run:function(s,ws,doc,file,pageCount){
    var name=(F(ws,"fname").value||"").trim();
    if(!name)throw new Error(B("اكتب اسم الحقل أولاً","Enter a field name first"));
    var pageNo=Math.round(numVal(ws,"page")||1);
    if(pageNo<1||pageNo>pageCount)
      throw new Error(B("رقم الصفحة خارج النطاق 1–","Page number out of range 1–")+pageCount);
    var form=doc.getForm();
    var exists=form.getFields().some(function(f){return f.getName()===name;});
    if(exists)throw new Error(B("يوجد حقل بهذا الاسم أصلاً: ","A field with this name already exists: ")+name);
    var page=doc.getPage(pageNo-1),size=page.getSize();
    var x=numVal(ws,"fx")||0,y=numVal(ws,"fy")||0;
    var w=Math.max(10,numVal(ws,"fw")||200),h=Math.max(10,numVal(ws,"fh")||28);
    if(x<0||y<0||x+w>size.width||y+h>size.height)
      throw new Error(B("الحقل يخرج عن حدود الصفحة (","The field falls outside the page (")
        +Math.round(size.width)+"×"+Math.round(size.height)+B(" نقطة)"," pt)"));
    var opts={x:x,y:y,width:w,height:h,
      borderColor:PDFLib.rgb(0.31,0.27,0.9),borderWidth:1,
      backgroundColor:PDFLib.rgb(0.94,0.94,1)};
    if(F(ws,"ftype").value==="check"){
      var cb=form.createCheckBox(name);
      cb.addToPage(page,opts);
      if(s.freq)cb.enableRequired();
      return doc.save().then(function(bytes){
        return {bytes:bytes,name:"utilix-form.pdf",
          msg:B("أُضيف الحقل «","Field added: ")+name+B("» إلى الصفحة "," to page ")+pageNo};
      });
    }
    /* Text field: embed a standard font and add the widget to the page
       BEFORE setText/setFontSize — pdf-lib needs the widget's /DA entry,
       which only exists after addToPage, otherwise it throws
       "No /DA (default appearance) entry found". */
    return doc.embedFont(PDFLib.StandardFonts.Helvetica).then(function(font){
      var tf=form.createTextField(name);
      tf.addToPage(page,opts);
      var def=F(ws,"fdef").value;
      if(def)tf.setText(def);
      tf.setFontSize(Math.max(6,numVal(ws,"fsize")||12));
      if(s.fmulti)tf.enableMultiline();
      if(s.freq)tf.enableRequired();
      form.updateFieldAppearances(font);
      return doc.save();
    }).then(function(bytes){
      return {bytes:bytes,name:"utilix-form.pdf",
        msg:B("أُضيف الحقل «","Field added: ")+name+B("» إلى الصفحة "," to page ")+pageNo};
    });
  }
});

/* ---- Data ---- */
IMPL["csv-pivot"]=ioTool({
  monoIn:true,monoOut:true,download:"utilix-pivot.csv",
  ph:"city,product,sales\nTartous,Tea,120\nAleppo,Tea,90\nTartous,Coffee,75",
  extra:function(s){
    return '<div class="field-3" style="margin-top:16px">'
      +textHTML(s,"rowcol",B("عمود الصفوف","Row column"),"city",true)
      +textHTML(s,"colcol",B("عمود الأعمدة","Column column"),"product",true)
      +textHTML(s,"valcol",B("عمود القيم","Value column"),"sales",true)
      +selectHTML(s,"agg",B("التجميع","Aggregation"),
        [["sum",B("المجموع","Sum")],["count",B("العدّ","Count")],
         ["avg",B("المتوسط","Average")],["min",B("الأدنى","Minimum")],["max",B("الأعلى","Maximum")]])
      +optHTML(s,"totals",B("إضافة صف وعمود مجاميع","Add total row and column"),true)
      +'</div>';
  },
  buttons:[["go",BL("ابنِ الجدول المحوري","Build pivot table"),true,function(v,s,ws){
    var rows=csvRowsOrThrow(v),head=rows[0].map(function(x){return x.trim();});
    var ri=colIndex(head,F(ws,"rowcol").value),ci=colIndex(head,F(ws,"colcol").value);
    var vi=colIndex(head,F(ws,"valcol").value),agg=F(ws,"agg").value;
    var rowKeys=[],colKeys=[],cells={};
    rows.slice(1).forEach(function(r){
      var rk=(r[ri]||"").trim(),ck=(r[ci]||"").trim();
      if(rowKeys.indexOf(rk)<0)rowKeys.push(rk);
      if(colKeys.indexOf(ck)<0)colKeys.push(ck);
      var key=rk+"\u0001"+ck;
      if(!cells[key])cells[key]=[];
      var num=parseFloat(String(r[vi]||"").replace(/,/g,""));
      cells[key].push(isNaN(num)?null:num);
    });
    function aggregate(list){
      if(!list||!list.length)return "";
      var nums=list.filter(function(x){return x!=null;});
      if(agg==="count")return list.length;
      if(!nums.length)return "";
      if(agg==="sum")return Math.round(nums.reduce(function(a,b){return a+b;},0)*100)/100;
      if(agg==="avg")return Math.round(nums.reduce(function(a,b){return a+b;},0)/nums.length*100)/100;
      if(agg==="min")return Math.min.apply(null,nums);
      return Math.max.apply(null,nums);
    }
    var out=[[head[ri]+" \\ "+head[ci]].concat(colKeys)];
    if(s.totals!==false)out[0].push(B("المجموع","Total"));
    rowKeys.forEach(function(rk){
      var row=[rk],rowList=[];
      colKeys.forEach(function(ck){
        var list=cells[rk+"\u0001"+ck]||[];
        rowList=rowList.concat(list);
        row.push(aggregate(list));
      });
      if(s.totals!==false)row.push(aggregate(rowList));
      out.push(row);
    });
    if(s.totals!==false){
      var trow=[B("المجموع","Total")],all=[];
      colKeys.forEach(function(ck){
        var list=[];
        rowKeys.forEach(function(rk){list=list.concat(cells[rk+"\u0001"+ck]||[]);});
        all=all.concat(list);
        trow.push(aggregate(list));
      });
      trow.push(aggregate(all));
      out.push(trow);
    }
    return {out:rowsToCSV(out),
      msg:rowKeys.length+" "+B("صفاً ×","rows ×")+" "+colKeys.length+" "+B("عموداً","columns")};
  }]]
});
function validateAgainstSchema(data,schema,path,errors,root){
  path=path||"$";errors=errors||[];root=root||schema;
  if(schema===true||schema==null)return errors;
  if(schema===false){errors.push(path+": "+B("القيمة ممنوعة هنا","value is not allowed here"));return errors;}
  if(schema.$ref){
    var ref=String(schema.$ref);
    var m=/^#\/(\$defs|definitions)\/(.+)$/.exec(ref);
    if(m&&root[m[1]]&&root[m[1]][m[2]])
      return validateAgainstSchema(data,root[m[1]][m[2]],path,errors,root);
    errors.push(path+": "+B("مرجع $ref غير مدعوم: ","unsupported $ref: ")+ref);
    return errors;
  }
  if(schema.allOf)schema.allOf.forEach(function(sub){
    validateAgainstSchema(data,sub,path,errors,root);});
  if(schema.anyOf){
    var okAny=schema.anyOf.some(function(sub){
      return validateAgainstSchema(data,sub,path,[],root).length===0;});
    if(!okAny)errors.push(path+": "+B("لا يطابق أي خيار من anyOf","matches none of the anyOf options"));
  }
  if(schema.oneOf){
    var matches=schema.oneOf.filter(function(sub){
      return validateAgainstSchema(data,sub,path,[],root).length===0;}).length;
    if(matches!==1)errors.push(path+": "+B("يطابق ","matches ")+matches
      +B(" خياراً من oneOf والمطلوب واحد بالضبط"," oneOf options, exactly one required"));
  }
  if(schema.not){
    if(validateAgainstSchema(data,schema.not,path,[],root).length===0)
      errors.push(path+": "+B("يطابق مخطط not الممنوع","matches the forbidden not schema"));
  }
  if("const" in schema&&JSON.stringify(data)!==JSON.stringify(schema.const))
    errors.push(path+": "+B("يجب أن يساوي ","must equal ")+JSON.stringify(schema.const));
  if(schema.enum&&!schema.enum.some(function(e){return JSON.stringify(e)===JSON.stringify(data);}))
    errors.push(path+": "+B("القيمة ليست من القيم المسموحة ","value is not one of ")
      +schema.enum.map(function(e){return JSON.stringify(e);}).join(", "));
  function typeOf(v){
    if(v===null)return "null";
    if(Array.isArray(v))return "array";
    if(typeof v==="number")return Number.isInteger(v)?"integer":"number";
    return typeof v;
  }
  if(schema.type){
    var types=Array.isArray(schema.type)?schema.type:[schema.type];
    var actual=typeOf(data);
    var typeOk=types.some(function(tp){
      return tp===actual||(tp==="number"&&actual==="integer");});
    if(!typeOk){
      errors.push(path+": "+B("النوع ","type is ")+actual+B(" والمطلوب "," but expected ")
        +types.join(" | "));
      return errors;
    }
  }
  if(typeof data==="number"){
    if(schema.minimum!=null&&data<schema.minimum)
      errors.push(path+": "+data+" < minimum "+schema.minimum);
    if(schema.maximum!=null&&data>schema.maximum)
      errors.push(path+": "+data+" > maximum "+schema.maximum);
    if(schema.exclusiveMinimum!=null&&data<=schema.exclusiveMinimum)
      errors.push(path+": "+data+" ≤ exclusiveMinimum "+schema.exclusiveMinimum);
    if(schema.exclusiveMaximum!=null&&data>=schema.exclusiveMaximum)
      errors.push(path+": "+data+" ≥ exclusiveMaximum "+schema.exclusiveMaximum);
    if(schema.multipleOf&&Math.abs(data/schema.multipleOf-Math.round(data/schema.multipleOf))>1e-9)
      errors.push(path+": "+data+B(" ليس مضاعفاً لـ "," is not a multiple of ")+schema.multipleOf);
  }
  if(typeof data==="string"){
    var len=Array.from(data).length;
    if(schema.minLength!=null&&len<schema.minLength)
      errors.push(path+": "+B("الطول ","length ")+len+" < minLength "+schema.minLength);
    if(schema.maxLength!=null&&len>schema.maxLength)
      errors.push(path+": "+B("الطول ","length ")+len+" > maxLength "+schema.maxLength);
    if(schema.pattern){
      var re;
      try{re=new RegExp(schema.pattern);}catch(e){re=null;}
      if(re&&!re.test(data))
        errors.push(path+": "+B("لا يطابق النمط ","does not match pattern ")+schema.pattern);
    }
    if(schema.format){
      var formats={
        email:/^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        uri:/^[a-z][a-z0-9+.-]*:\S+$/i,
        ipv4:/^(\d{1,3}\.){3}\d{1,3}$/,
        date:/^\d{4}-\d{2}-\d{2}$/,
        "date-time":/^\d{4}-\d{2}-\d{2}[Tt ]\d{2}:\d{2}/,
        uuid:/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
      };
      if(formats[schema.format]&&!formats[schema.format].test(data))
        errors.push(path+": "+B("الصيغة ليست ","format is not ")+schema.format);
    }
  }
  if(Array.isArray(data)){
    if(schema.minItems!=null&&data.length<schema.minItems)
      errors.push(path+": "+B("عدد العناصر ","items ")+data.length+" < minItems "+schema.minItems);
    if(schema.maxItems!=null&&data.length>schema.maxItems)
      errors.push(path+": "+B("عدد العناصر ","items ")+data.length+" > maxItems "+schema.maxItems);
    if(schema.uniqueItems){
      var seen={},dup=false;
      data.forEach(function(item){
        var k=JSON.stringify(item);if(seen[k])dup=true;seen[k]=1;});
      if(dup)errors.push(path+": "+B("فيه عناصر مكررة وuniqueItems مطلوب",
        "has duplicate items but uniqueItems is required"));
    }
    if(schema.items)data.forEach(function(item,i){
      validateAgainstSchema(item,schema.items,path+"["+i+"]",errors,root);});
    if(schema.prefixItems)schema.prefixItems.forEach(function(sub,i){
      if(i<data.length)validateAgainstSchema(data[i],sub,path+"["+i+"]",errors,root);});
  }
  if(data&&typeof data==="object"&&!Array.isArray(data)){
    (schema.required||[]).forEach(function(k){
      if(!(k in data))errors.push(path+": "+B("الحقل الإلزامي مفقود: ","missing required field: ")+k);
    });
    var props=schema.properties||{};
    Object.keys(data).forEach(function(k){
      if(props[k])validateAgainstSchema(data[k],props[k],path+"."+k,errors,root);
      else if(schema.additionalProperties===false)
        errors.push(path+"."+k+": "+B("حقل إضافي غير مسموح","additional property not allowed"));
      else if(schema.additionalProperties&&typeof schema.additionalProperties==="object")
        validateAgainstSchema(data[k],schema.additionalProperties,path+"."+k,errors,root);
    });
    if(schema.minProperties!=null&&Object.keys(data).length<schema.minProperties)
      errors.push(path+": "+B("عدد الحقول أقل من ","fewer properties than ")+schema.minProperties);
    if(schema.maxProperties!=null&&Object.keys(data).length>schema.maxProperties)
      errors.push(path+": "+B("عدد الحقول أكثر من ","more properties than ")+schema.maxProperties);
  }
  return errors;
}
IMPL["json-schema-validator"]={
  html:function(s){
    return '<div class="ws-grid">'
      +taHTML(s,"data",B("بيانات JSON","JSON data"),true,'{"name":"Abdo","age":28}')
      +taHTML(s,"schema",B("مخطط JSON Schema","JSON Schema"),true,
        '{"type":"object","required":["name"],"properties":{"name":{"type":"string"},"age":{"type":"integer","minimum":0}}}')
      +'</div>'
      +'<div style="margin-top:14px">'+taHTML(s,"out",B("نتيجة التحقق","Validation result"),true)+'</div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="go">'
      +B("تحقق الآن","Validate now")+'</button>'
      +'<button class="btn" data-tact="copy-out">'+ICONS.copy+t("copy")+'</button></div>'
      +msgHTML()
      +'<p class="note">'+B("يدعم: type وrequired وproperties وitems وenum وconst وحدود الأرقام والنصوص وpattern وformat وallOf/anyOf/oneOf/not ومراجع $defs المحلية.",
        "Supports type, required, properties, items, enum, const, numeric and string bounds, pattern, format, allOf/anyOf/oneOf/not and local $defs refs.")+'</p>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    onAct(ws,"go",function(){
      var data,schema;
      try{data=JSON.parse(F(ws,"data").value);}
      catch(e){showMsg(ws,B("بيانات JSON غير صالحة: ","Invalid JSON data: ")+e.message,"err");return;}
      try{schema=JSON.parse(F(ws,"schema").value);}
      catch(e){showMsg(ws,B("المخطط غير صالح: ","Invalid schema: ")+e.message,"err");return;}
      var errors=validateAgainstSchema(data,schema);
      var out=F(ws,"out");
      if(!errors.length){
        out.value="✓ "+B("البيانات مطابقة للمخطط بالكامل.","The data fully matches the schema.");
        showMsg(ws,B("مطابق ✓","Valid ✓"),"ok");
      }else{
        out.value=errors.map(function(e,i){return (i+1)+". "+e;}).join("\n");
        showMsg(ws,errors.length+" "+B("خطأ في المطابقة","validation errors"),"err");
      }
      s.out=out.value;
    });
    onAct(ws,"copy-out",function(){copyText(F(ws,"out").value);});
  }
};
IMPL["csv-join"]={
  html:function(s){
    return '<div class="ws-grid">'
      +taHTML(s,"left",B("الجدول الأول CSV","First table CSV"),true,"id,name\n1,Abdo\n2,Sara")
      +taHTML(s,"right",B("الجدول الثاني CSV","Second table CSV"),true,"id,city\n1,Tartous\n3,Aleppo")
      +'</div><div class="field-3" style="margin-top:16px">'
      +textHTML(s,"lkey",B("عمود المفتاح في الأول","Key column in first"),"id",true)
      +textHTML(s,"rkey",B("عمود المفتاح في الثاني","Key column in second"),"id",true)
      +selectHTML(s,"jtype",B("نوع الدمج","Join type"),
        [["inner",B("داخلي — المتطابق فقط","Inner — matches only")],
         ["left",B("يساري — كل الأول","Left — all of first")],
         ["right",B("يميني — كل الثاني","Right — all of second")],
         ["full",B("كامل — كل الصفوف","Full — every row")]])
      +'</div>'
      +'<div style="margin-top:14px">'+taHTML(s,"out",B("النتيجة CSV","Result CSV"),true)+'</div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="go">'+B("ادمج الجدولين","Join tables")+'</button>'
      +'<button class="btn" data-tact="copy-out">'+ICONS.copy+t("copy")+'</button>'
      +'<button class="btn" data-tact="dl-out">'+ICONS.download+t("download")+'</button></div>'
      +msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    onAct(ws,"go",function(){
      try{
        var L=csvRowsOrThrow(F(ws,"left").value),R=csvRowsOrThrow(F(ws,"right").value);
        var lh=L[0].map(function(x){return x.trim();}),rh=R[0].map(function(x){return x.trim();});
        var li=colIndex(lh,F(ws,"lkey").value),ri=colIndex(rh,F(ws,"rkey").value);
        var type=F(ws,"jtype").value;
        var rIndex={};
        R.slice(1).forEach(function(r){
          var k=(r[ri]||"").trim();
          if(!rIndex[k])rIndex[k]=[];
          rIndex[k].push(r);
        });
        var rCols=rh.map(function(h,i){return i;}).filter(function(i){return i!==ri;});
        var outHead=lh.concat(rCols.map(function(i){
          return lh.indexOf(rh[i])>=0?rh[i]+"_2":rh[i];}));
        var out=[outHead],matched=0,leftOnly=0;
        var usedRight={};
        L.slice(1).forEach(function(lr){
          var k=(lr[li]||"").trim(),matches=rIndex[k]||[];
          if(matches.length){
            matches.forEach(function(rr){
              matched++;usedRight[k]=1;
              out.push(lr.concat(rCols.map(function(i){return rr[i]||"";})));
            });
          }else{
            leftOnly++;
            if(type==="left"||type==="full")
              out.push(lr.concat(rCols.map(function(){return "";})));
          }
        });
        var rightOnly=0;
        if(type==="right"||type==="full"){
          R.slice(1).forEach(function(rr){
            var k=(rr[ri]||"").trim();
            if(usedRight[k])return;
            rightOnly++;
            var row=lh.map(function(h,i){return i===li?rr[ri]:"";});
            out.push(row.concat(rCols.map(function(i){return rr[i]||"";})));
          });
        }else{
          R.slice(1).forEach(function(rr){
            if(!usedRight[(rr[ri]||"").trim()])rightOnly++;
          });
        }
        var outEl=F(ws,"out");outEl.value=rowsToCSV(out);s.out=outEl.value;
        showMsg(ws,(out.length-1)+" "+B("صفاً في النتيجة","rows in result")
          +" · "+matched+" "+B("تطابق","matched")
          +" · "+leftOnly+" "+B("من الأول بلا مقابل","from first unmatched")
          +" · "+rightOnly+" "+B("من الثاني بلا مقابل","from second unmatched"),"ok");
      }catch(e){showMsg(ws,String(e&&e.message||e),"err");}
    });
    onAct(ws,"copy-out",function(){copyText(F(ws,"out").value);});
    onAct(ws,"dl-out",function(){downloadText(F(ws,"out").value,"utilix-joined.csv");});
  }
};
function haversineKm(lat1,lon1,lat2,lon2){
  var R=6371,dLat=(lat2-lat1)*Math.PI/180,dLon=(lon2-lon1)*Math.PI/180;
  var a=Math.sin(dLat/2)*Math.sin(dLat/2)
    +Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)
    *Math.sin(dLon/2)*Math.sin(dLon/2);
  return 2*R*Math.asin(Math.min(1,Math.sqrt(a)));
}
IMPL["geojson-analyzer"]={
  html:function(s){
    return dropHTML("file",".geojson,.json,application/geo+json,application/json")
      +'<div style="margin-top:14px">'
      +taHTML(s,"text",B("أو الصق GeoJSON هنا","Or paste GeoJSON here"),true,
        '{"type":"FeatureCollection","features":[{"type":"Feature","geometry":{"type":"Point","coordinates":[35.88,34.89]},"properties":{"name":"Tartous"}}]}')
      +'</div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="go">'+B("حلّل واعرض الخريطة","Analyse & draw map")+'</button></div>'
      +'<div id="gj-map"></div><div class="kv" id="gj-out"></div>'+msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    bindDrop(ws,function(files){
      files[0].text().then(function(txt){
        F(ws,"text").value=txt;s.text=txt;run();
      });
    });
    function collectCoords(geom,acc){
      if(!geom)return;
      if(geom.type==="GeometryCollection"){
        (geom.geometries||[]).forEach(function(g){collectCoords(g,acc);});
        return;
      }
      (function walk(c){
        if(!Array.isArray(c))return;
        if(typeof c[0]==="number"&&typeof c[1]==="number"){acc.push(c);return;}
        c.forEach(walk);
      })(geom.coordinates);
    }
    function lineLength(coords){
      var total=0;
      for(var i=1;i<coords.length;i++)
        total+=haversineKm(coords[i-1][1],coords[i-1][0],coords[i][1],coords[i][0]);
      return total;
    }
    function run(){
      var doc;
      try{doc=JSON.parse(F(ws,"text").value);}
      catch(e){showMsg(ws,B("GeoJSON غير صالح: ","Invalid GeoJSON: ")+e.message,"err");return;}
      var features=[];
      if(doc.type==="FeatureCollection")features=doc.features||[];
      else if(doc.type==="Feature")features=[doc];
      else if(doc.type)features=[{type:"Feature",geometry:doc,properties:{}}];
      if(!features.length){
        showMsg(ws,B("لا معالم في هذا الملف","No features in this file"),"err");return;
      }
      var byType={},allCoords=[],propKeys={},totalLine=0;
      features.forEach(function(f){
        var g=f.geometry;
        var gt=g?g.type:B("بلا هندسة","no geometry");
        byType[gt]=(byType[gt]||0)+1;
        collectCoords(g,allCoords);
        Object.keys(f.properties||{}).forEach(function(k){propKeys[k]=1;});
        if(g&&(g.type==="LineString"))totalLine+=lineLength(g.coordinates);
        if(g&&g.type==="MultiLineString")
          g.coordinates.forEach(function(line){totalLine+=lineLength(line);});
      });
      if(!allCoords.length){
        showMsg(ws,B("لا إحداثيات في المعالم","No coordinates in the features"),"err");return;
      }
      var minLon=1e9,maxLon=-1e9,minLat=1e9,maxLat=-1e9,sumLon=0,sumLat=0;
      allCoords.forEach(function(c){
        minLon=Math.min(minLon,c[0]);maxLon=Math.max(maxLon,c[0]);
        minLat=Math.min(minLat,c[1]);maxLat=Math.max(maxLat,c[1]);
        sumLon+=c[0];sumLat+=c[1];
      });
      var W=860,H=460,pad=30;
      var spanLon=Math.max(1e-9,maxLon-minLon),spanLat=Math.max(1e-9,maxLat-minLat);
      var scale=Math.min((W-pad*2)/spanLon,(H-pad*2)/spanLat);
      function proj(c){
        return [pad+(c[0]-minLon)*scale,H-pad-(c[1]-minLat)*scale];
      }
      var svgParts=['<svg viewBox="0 0 '+W+" "+H+'" style="width:100%;height:auto;background:var(--surface-2);border-radius:14px;margin-top:14px" role="img">'];
      function drawGeom(g){
        if(!g)return;
        var col="#0891b2";
        if(g.type==="Point"){
          var p=proj(g.coordinates);
          svgParts.push('<circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)
            +'" r="6" fill="#e11d48" stroke="#fff" stroke-width="2"/>');
        }else if(g.type==="MultiPoint"){
          g.coordinates.forEach(function(c){
            var p=proj(c);
            svgParts.push('<circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)
              +'" r="5" fill="#e11d48" stroke="#fff" stroke-width="2"/>');
          });
        }else if(g.type==="LineString"||g.type==="MultiLineString"){
          var lines=g.type==="LineString"?[g.coordinates]:g.coordinates;
          lines.forEach(function(line){
            svgParts.push('<polyline fill="none" stroke="'+col+'" stroke-width="3" points="'
              +line.map(function(c){var p=proj(c);return p[0].toFixed(1)+","+p[1].toFixed(1);}).join(" ")+'"/>');
          });
        }else if(g.type==="Polygon"||g.type==="MultiPolygon"){
          var polys=g.type==="Polygon"?[g.coordinates]:g.coordinates;
          polys.forEach(function(poly){
            poly.forEach(function(ring){
              svgParts.push('<polygon fill="rgba(8,145,178,.25)" stroke="'+col
                +'" stroke-width="2" points="'
                +ring.map(function(c){var p=proj(c);return p[0].toFixed(1)+","+p[1].toFixed(1);}).join(" ")+'"/>');
            });
          });
        }else if(g.type==="GeometryCollection"){
          (g.geometries||[]).forEach(drawGeom);
        }
      }
      features.forEach(function(f){drawGeom(f.geometry);});
      svgParts.push("</svg>");
      $("#gj-map",ws).innerHTML=svgParts.join("");
      var rows=[
        [B("عدد المعالم","Features"),String(features.length)],
        [B("أنواع الهندسة","Geometry types"),
          Object.keys(byType).map(function(k){return k+" ×"+byType[k];}).join(" · ")],
        [B("عدد الإحداثيات","Coordinate points"),fmtNum(allCoords.length,0)],
        [B("الحدود (غرب، جنوب) ← (شرق، شمال)","Bounds (W,S) → (E,N)"),
          minLon.toFixed(5)+", "+minLat.toFixed(5)+" ← "+maxLon.toFixed(5)+", "+maxLat.toFixed(5)],
        [B("مركز الإحداثيات","Coordinate centre"),
          (sumLon/allCoords.length).toFixed(5)+", "+(sumLat/allCoords.length).toFixed(5)],
        [B("طول الخطوط الكلي","Total line length"),fmtNum(totalLine,2)+" km"],
        [B("حقول الخصائص","Property fields"),
          Object.keys(propKeys).join(", ")||"—"]
      ];
      $("#gj-out",ws).innerHTML=rows.map(function(r){
        return '<button type="button" data-copy="'+esc(r[1])+'"><span class="k">'
          +esc(r[0])+'</span><span class="v">'+esc(r[1])+'</span></button>';
      }).join("");
      kvCopyBind(ws);
      showMsg(ws,B("اكتمل التحليل — الخريطة تقريبية بإسقاط خطي بسيط",
        "Analysis complete — the map uses a simple linear projection"),"ok");
    }
    onAct(ws,"go",run);
  }
};
IMPL["ical-parser"]={
  html:function(s){
    return dropHTML("file",".ics,text/calendar")
      +'<div style="margin-top:14px">'
      +taHTML(s,"text",B("أو الصق محتوى ICS هنا","Or paste ICS content here"),true,
        "BEGIN:VCALENDAR\nBEGIN:VEVENT\nSUMMARY:اجتماع الفريق\nDTSTART:20261225T090000Z\nDTEND:20261225T100000Z\nEND:VEVENT\nEND:VCALENDAR")
      +'</div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="go">'+B("اقرأ الأحداث","Read events")+'</button>'
      +'<button class="btn" data-tact="dl-csv" id="ics-csv" disabled>'+ICONS.download+'CSV</button></div>'
      +'<div style="margin-top:14px">'+taHTML(s,"out",B("الأحداث مرتبة زمنياً","Events in time order"),true)+'</div>'
      +msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    bindDrop(ws,function(files){
      files[0].text().then(function(txt){F(ws,"text").value=txt;s.text=txt;run();});
    });
    function parseIcsDate(val,params){
      if(!val)return null;
      var m=/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?(Z)?)?$/.exec(val.trim());
      if(!m)return {raw:val,date:null};
      var isUtc=!!m[7];
      var d=isUtc
        ?new Date(Date.UTC(+m[1],+m[2]-1,+m[3],+(m[4]||0),+(m[5]||0),+(m[6]||0)))
        :new Date(+m[1],+m[2]-1,+m[3],+(m[4]||0),+(m[5]||0),+(m[6]||0));
      return {date:d,allDay:!m[4],tz:(params&&params.TZID)||(isUtc?"UTC":"")};
    }
    function unescapeIcs(v){
      return String(v||"").replace(/\\n/gi,"\n").replace(/\\,/g,",")
        .replace(/\\;/g,";").replace(/\\\\/g,"\\");
    }
    function run(){
      var raw=F(ws,"text").value.replace(/\r\n[ \t]/g,"").replace(/\n[ \t]/g,"");
      var lines=raw.split(/\r?\n/);
      var events=[],cur=null;
      lines.forEach(function(line){
        var idx=line.indexOf(":");
        if(idx<0)return;
        var left=line.slice(0,idx),value=line.slice(idx+1);
        var parts=left.split(";"),name=parts[0].toUpperCase(),params={};
        parts.slice(1).forEach(function(p){
          var eq=p.indexOf("=");
          if(eq>0)params[p.slice(0,eq).toUpperCase()]=p.slice(eq+1);
        });
        if(name==="BEGIN"&&value==="VEVENT")cur={};
        else if(name==="END"&&value==="VEVENT"){if(cur)events.push(cur);cur=null;}
        else if(cur){
          if(name==="SUMMARY")cur.summary=unescapeIcs(value);
          else if(name==="LOCATION")cur.location=unescapeIcs(value);
          else if(name==="DESCRIPTION")cur.description=unescapeIcs(value);
          else if(name==="DTSTART")cur.start=parseIcsDate(value,params);
          else if(name==="DTEND")cur.end=parseIcsDate(value,params);
          else if(name==="RRULE")cur.rrule=value;
          else if(name==="UID")cur.uid=value;
          else if(name==="ORGANIZER")cur.organizer=value.replace(/^mailto:/i,"");
        }
      });
      if(!events.length){
        showMsg(ws,B("لا أحداث VEVENT في هذا المحتوى","No VEVENT entries in this content"),"err");
        return;
      }
      events.sort(function(a,b){
        var ta=a.start&&a.start.date?a.start.date.getTime():0;
        var tb=b.start&&b.start.date?b.start.date.getTime():0;
        return ta-tb;
      });
      var now=new Date(),upcoming=0;
      var outLines=events.map(function(ev,i){
        var start=ev.start&&ev.start.date,end=ev.end&&ev.end.date;
        if(start&&start>=now)upcoming++;
        var when=start
          ?(ev.start.allDay?start.toLocaleDateString()
            :start.toLocaleString()+(ev.start.tz?" ("+ev.start.tz+")":""))
          :"—";
        var dur="";
        if(start&&end){
          var mins=Math.round((end-start)/60000);
          dur=" · "+B("المدة ","duration ")
            +(mins>=1440?fmtNum(mins/1440,1)+" "+B("يوم","days")
              :mins>=60?fmtNum(mins/60,1)+" "+B("ساعة","hours")
              :mins+" "+B("دقيقة","min"));
        }
        return (i+1)+". "+(ev.summary||B("(بلا عنوان)","(no title)"))
          +"\n   "+when+dur
          +(ev.location?"\n   📍 "+ev.location:"")
          +(ev.organizer?"\n   "+B("المنظم: ","Organizer: ")+ev.organizer:"")
          +(ev.rrule?"\n   "+B("تكرار: ","Repeats: ")+ev.rrule:"")
          +(ev.description?"\n   "+ev.description.split("\n").join("\n   "):"");
      });
      var outEl=F(ws,"out");outEl.value=outLines.join("\n\n");s.out=outEl.value;
      s._icsCsv=rowsToCSV([[B("العنوان","Title"),B("البداية","Start"),B("النهاية","End"),
        B("المكان","Location"),B("الوصف","Description")]].concat(events.map(function(ev){
        return [ev.summary||"",
          ev.start&&ev.start.date?ev.start.date.toISOString():"",
          ev.end&&ev.end.date?ev.end.date.toISOString():"",
          ev.location||"",ev.description||""];
      })));
      $("#ics-csv",ws).disabled=false;
      showMsg(ws,events.length+" "+B("حدثاً","events")+" · "+upcoming+" "
        +B("قادماً من الآن","upcoming from now"),"ok");
    }
    onAct(ws,"go",run);
    onAct(ws,"dl-csv",function(){
      if(s._icsCsv)downloadText(s._icsCsv,"utilix-events.csv");
    });
  }
};
/* ---- Developer ---- */
IMPL["dns-records-builder"]={
  html:function(s){
    return '<div class="field-3">'
      +textHTML(s,"domain",B("النطاق","Domain"),"example.com",true)
      +selectHTML(s,"spfAll",B("قاعدة SPF النهائية","SPF final rule"),
        [["-all",B("-all صارم (موصى)","-all hard fail (recommended)")],
         ["~all",B("~all مرن","~all soft fail")],["?all",B("?all محايد","?all neutral")]])
      +selectHTML(s,"dmarcPol",B("سياسة DMARC","DMARC policy"),
        [["none",B("none مراقبة فقط","none — monitor only")],
         ["quarantine",B("quarantine حجر","quarantine")],
         ["reject",B("reject رفض (الأقوى)","reject — strongest")]])
      +textHTML(s,"spfInclude",B("SPF include (مفصولة بفواصل)","SPF includes (comma separated)"),
        "_spf.google.com",true)
      +textHTML(s,"spfIp",B("عناوين IP مرسلة (مفصولة بفواصل)","Sending IPs (comma separated)"),"",true)
      +textHTML(s,"rua",B("بريد تقارير DMARC","DMARC report email"),"dmarc@example.com",true)
      +textHTML(s,"dkimSel",B("محدد DKIM","DKIM selector"),"default",true)
      +textHTML(s,"caa",B("جهة إصدار الشهادات CAA","CAA certificate issuer"),"letsencrypt.org",true)
      +numHTML(s,"dmarcPct",B("نسبة تطبيق DMARC ٪","DMARC apply percentage %"),100,"1")
      +'</div>'
      +'<div style="margin-top:14px">'
      +taHTML(s,"dkimKey",B("مفتاح DKIM العام (Base64، اختياري)","DKIM public key (Base64, optional)"),true)
      +'</div>'
      +'<div style="margin-top:14px">'+taHTML(s,"out",B("السجلات الجاهزة للصق","Records ready to paste"),true)+'</div>'
      +'<div class="btn-row"><button class="btn" data-tact="copy-out">'+ICONS.copy+t("copy")+'</button>'
      +'<button class="btn" data-tact="dl-out">'+ICONS.download+B("ملف Zone","Zone file")+'</button></div>'
      +msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function update(){
      var domain=(F(ws,"domain").value||"example.com").trim().replace(/\.$/,"");
      var includes=F(ws,"spfInclude").value.split(",").map(function(x){return x.trim();}).filter(Boolean);
      var ips=F(ws,"spfIp").value.split(",").map(function(x){return x.trim();}).filter(Boolean);
      var spf="v=spf1"
        +includes.map(function(i){return " include:"+i;}).join("")
        +ips.map(function(ip){return (ip.indexOf(":")>=0?" ip6:":" ip4:")+ip;}).join("")
        +" "+F(ws,"spfAll").value;
      var pct=Math.max(0,Math.min(100,Math.round(numVal(ws,"dmarcPct")||100)));
      var rua=F(ws,"rua").value.trim();
      var dmarc="v=DMARC1; p="+F(ws,"dmarcPol").value+"; pct="+pct
        +(rua?"; rua=mailto:"+rua:"")+"; adkim=s; aspf=s";
      var lines=[];
      lines.push("; "+B("سجلات DNS لنطاق ","DNS records for ")+domain);
      lines.push(domain+".  IN TXT  \""+spf+"\"");
      lines.push("_dmarc."+domain+".  IN TXT  \""+dmarc+"\"");
      var key=F(ws,"dkimKey").value.replace(/\s+/g,"")
        .replace(/-----BEGIN[^-]+-----/g,"").replace(/-----END[^-]+-----/g,"");
      if(key){
        var dkim="v=DKIM1; k=rsa; p="+key;
        var chunks=[];
        for(var i=0;i<dkim.length;i+=200)chunks.push("\""+dkim.slice(i,i+200)+"\"");
        lines.push((F(ws,"dkimSel").value.trim()||"default")+"._domainkey."+domain
          +".  IN TXT  ("+chunks.join(" ")+")");
      }else{
        lines.push("; "+B("DKIM: الصق المفتاح العام أعلاه ليُولّد سجله مقسّماً على أجزاء آمنة.",
          "DKIM: paste the public key above to generate its record in safe chunks."));
      }
      var caa=F(ws,"caa").value.trim();
      if(caa)lines.push(domain+".  IN CAA  0 issue \""+caa+"\"");
      lines.push("");
      lines.push(B("شرح سريع:","Quick guide:"));
      lines.push(B("- SPF يحدد الخوادم المسموح لها بالإرسال باسم نطاقك.",
        "- SPF lists the servers allowed to send mail as your domain."));
      lines.push(B("- DMARC يخبر المستقبِل ماذا يفعل بالرسائل الفاشلة ويرسل لك تقارير.",
        "- DMARC tells receivers what to do with failing mail and sends you reports."));
      lines.push(B("- ابدأ DMARC بـ none للمراقبة ثم ارفعها تدريجياً إلى reject.",
        "- Start DMARC at none to monitor, then raise it gradually to reject."));
      lines.push(B("- CAA يقيّد جهات إصدار شهادات HTTPS لنطاقك.",
        "- CAA restricts which authorities may issue HTTPS certificates for your domain."));
      var out=F(ws,"out");out.value=lines.join("\n");s.out=out.value;
      showMsg(ws,spf.length>255
        ?B("تنبيه: سجل SPF أطول من 255 حرفاً وقد يحتاج تقسيماً أو تقليل includes",
          "Warning: the SPF record exceeds 255 characters; split it or trim includes")
        :"",spf.length>255?"err":"");
    }
    $all("input,select,textarea",ws).forEach(function(el){
      if(el.id==="f-out")return;
      el.addEventListener("input",update);el.addEventListener("change",update);
    });
    update();
    onAct(ws,"copy-out",function(){copyText(F(ws,"out").value);});
    onAct(ws,"dl-out",function(){downloadText(F(ws,"out").value,"utilix-dns-zone.txt");});
  }
};
IMPL["sitemap-generator"]=ioTool({
  monoIn:true,monoOut:true,download:"sitemap.xml",
  ph:"https://example.com/\nhttps://example.com/about | 0.8 | monthly\nhttps://example.com/blog/post-1 | 0.6 | weekly | 2026-12-20",
  inLabel:BL("الروابط — واحد في كل سطر (اختياري: | الأولوية | التكرار | آخر تعديل)",
    "URLs — one per line (optional: | priority | changefreq | lastmod)"),
  outLabel:BL("sitemap.xml","sitemap.xml"),
  buttons:[["go",BL("ولّد خريطة الموقع","Generate sitemap"),true,function(v){
    var freqs=["always","hourly","daily","weekly","monthly","yearly","never"];
    var seen={},urls=[],warnings=[];
    v.split(/\r?\n/).map(function(l){return l.trim();}).filter(Boolean).forEach(function(line,i){
      var parts=line.split("|").map(function(p){return p.trim();});
      var url=parts[0];
      if(!/^https?:\/\/\S+$/.test(url)){
        warnings.push(B("سطر ","Line ")+(i+1)+B(": رابط غير صالح تُخطّي"," : invalid URL skipped"));
        return;
      }
      if(seen[url]){warnings.push(B("رابط مكرر تُخطّي: ","Duplicate skipped: ")+url);return;}
      seen[url]=1;
      var entry={url:url};
      if(parts[1]){
        var pr=parseFloat(parts[1]);
        if(pr>=0&&pr<=1)entry.priority=pr.toFixed(1);
        else warnings.push(url+B(": أولوية خارج 0–1 تُجاهلت"," priority outside 0–1 ignored"));
      }
      if(parts[2]){
        if(freqs.indexOf(parts[2].toLowerCase())>=0)entry.changefreq=parts[2].toLowerCase();
        else warnings.push(url+B(": تكرار غير معروف تُجاهل"," unknown changefreq ignored"));
      }
      if(parts[3]){
        if(/^\d{4}-\d{2}-\d{2}$/.test(parts[3]))entry.lastmod=parts[3];
        else warnings.push(url+B(": تاريخ آخر تعديل يجب أن يكون YYYY-MM-DD"," lastmod must be YYYY-MM-DD"));
      }
      urls.push(entry);
    });
    if(!urls.length)throw new Error(B("لا روابط صالحة في القائمة","No valid URLs in the list"));
    function xesc(t2){
      return t2.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
    }
    var xml=['<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'];
    urls.forEach(function(e){
      xml.push("  <url>");
      xml.push("    <loc>"+xesc(e.url)+"</loc>");
      if(e.lastmod)xml.push("    <lastmod>"+e.lastmod+"</lastmod>");
      if(e.changefreq)xml.push("    <changefreq>"+e.changefreq+"</changefreq>");
      if(e.priority)xml.push("    <priority>"+e.priority+"</priority>");
      xml.push("  </url>");
    });
    xml.push("</urlset>");
    var origin=urls[0].url.match(/^https?:\/\/[^/]+/)[0];
    xml.push("");
    xml.push("<!-- "+B("أضف هذا السطر إلى robots.txt:","Add this line to robots.txt:")
      +" Sitemap: "+origin+"/sitemap.xml -->");
    if(urls.length>50000)warnings.push(B("أكثر من 50,000 رابط: تحتاج فهرس خرائط موقع",
      "Over 50,000 URLs: you need a sitemap index"));
    return {out:xml.join("\n"),
      msg:urls.length+" "+B("رابطاً","URLs")+(warnings.length?" · "+warnings.join(" · "):""),
      err:warnings.length>0};
  }]]
});
IMPL["xpath-tester"]={
  html:function(s){
    return '<div class="ws-grid">'
      +taHTML(s,"xml","XML",true,
        "<library>\n  <book price=\"25\"><title>Utilix Guide</title></book>\n  <book price=\"40\"><title>Advanced Tools</title></book>\n</library>")
      +taHTML(s,"out",B("العقد المطابقة","Matching nodes"),true)
      +'</div>'
      +'<div style="margin-top:14px">'
      +textHTML(s,"expr",B("تعبير XPath","XPath expression"),"//book[price>30]/title",true)
      +'</div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="go">'+B("نفّذ الاستعلام","Run query")+'</button>'
      +'<button class="btn" data-xp="//book/@price">//book/@price</button>'
      +'<button class="btn" data-xp="count(//book)">count(//book)</button>'
      +'<button class="btn" data-xp="//title/text()">//title/text()</button></div>'
      +msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function run(){
      var doc;
      try{doc=parseXml(F(ws,"xml").value);}
      catch(e){showMsg(ws,String(e.message||e),"err");return;}
      var expr=F(ws,"expr").value.trim();
      if(!expr){showMsg(ws,B("اكتب تعبير XPath أولاً","Enter an XPath expression first"),"err");return;}
      try{
        var result=doc.evaluate(expr,doc,null,XPathResult.ANY_TYPE,null);
        var out=F(ws,"out");
        if(result.resultType===XPathResult.NUMBER_TYPE){
          out.value=String(result.numberValue);
          showMsg(ws,B("نتيجة رقمية","Numeric result"),"ok");
        }else if(result.resultType===XPathResult.STRING_TYPE){
          out.value=result.stringValue;
          showMsg(ws,B("نتيجة نصية","String result"),"ok");
        }else if(result.resultType===XPathResult.BOOLEAN_TYPE){
          out.value=String(result.booleanValue);
          showMsg(ws,B("نتيجة منطقية","Boolean result"),"ok");
        }else{
          var nodes=[],node;
          while((node=result.iterateNext()))nodes.push(node);
          out.value=nodes.map(function(n,i){
            var val=n.nodeType===2?n.value:(n.textContent||"").trim();
            var label=n.nodeType===2?"@"+n.nodeName:(n.nodeName||"node");
            return (i+1)+". <"+label+"> "+val;
          }).join("\n")||B("لا عقد مطابقة","No matching nodes");
          showMsg(ws,nodes.length+" "+B("عقدة مطابقة","matching nodes"),
            nodes.length?"ok":"err");
        }
        s.out=out.value;
      }catch(e){
        showMsg(ws,B("تعبير XPath غير صالح: ","Invalid XPath: ")+(e.message||e),"err");
      }
    }
    onAct(ws,"go",run);
    $all("[data-xp]",ws).forEach(function(b){
      b.addEventListener("click",function(){
        F(ws,"expr").value=b.getAttribute("data-xp");run();
      });
    });
  }
};
IMPL["package-json-analyzer"]=ioTool({
  monoIn:true,monoOut:true,download:"utilix-package-report.md",
  ph:'{\n  "name": "my-app",\n  "version": "1.0.0",\n  "scripts": {"dev": "vite", "build": "vite build"},\n  "dependencies": {"react": "^18.2.0"}\n}',
  buttons:[["go",BL("حلّل الملف","Analyse package"),true,function(v){
    var pkg;
    try{pkg=JSON.parse(v);}
    catch(e){throw new Error(B("package.json غير صالح: ","Invalid package.json: ")+e.message);}
    var lines=[],warnings=[];
    lines.push("# "+(pkg.name||B("(بلا اسم)","(unnamed)"))+" @ "+(pkg.version||"?"));
    if(pkg.description)lines.push(pkg.description);
    lines.push("");
    ["name","version","description","license","main","scripts"].forEach(function(k){
      if(!pkg[k])warnings.push(B("حقل مفقود أو فارغ: ","Missing or empty field: ")+k);
    });
    if(pkg.private)lines.push(B("حزمة خاصة (private: true) — لن تُنشر على npm.",
      "Private package (private: true) — will not publish to npm."));
    if(pkg.engines)lines.push(B("محركات مطلوبة: ","Engines: ")
      +Object.keys(pkg.engines).map(function(k){return k+" "+pkg.engines[k];}).join(", "));
    if(pkg.license)lines.push(B("الترخيص: ","License: ")+pkg.license);
    var scripts=pkg.scripts||{};
    lines.push("");
    lines.push("## "+B("السكربتات","Scripts")+" ("+Object.keys(scripts).length+")");
    Object.keys(scripts).forEach(function(k){
      lines.push("- `npm run "+k+"` → "+scripts[k]);
    });
    if(!scripts.test)warnings.push(B("لا سكربت اختبار test","No test script"));
    function depSection(title,deps){
      deps=deps||{};
      var names=Object.keys(deps);
      lines.push("");
      lines.push("## "+title+" ("+names.length+")");
      names.sort().forEach(function(name){
        var range=String(deps[name]);
        var kind=/^\^/.test(range)?B("تحديثات صغيرة مسموحة (^)","minor updates allowed (^)")
          :/^~/.test(range)?B("تصحيحات فقط (~)","patches only (~)")
          :range==="*"||range==="latest"?B("⚠ غير مثبّت إطلاقاً","⚠ completely unpinned")
          :/^\d/.test(range)?B("مثبّت بدقة","exactly pinned")
          :B("نطاق مخصص","custom range");
        if(range==="*"||range==="latest")
          warnings.push(name+B(" بإصدار غير مثبّت: "," has an unpinned version: ")+range);
        lines.push("- "+name+"  "+range+"  ("+kind+")");
      });
      return names;
    }
    var depNames=depSection(B("التبعيات","Dependencies"),pkg.dependencies);
    var devNames=depSection(B("تبعيات التطوير","Dev dependencies"),pkg.devDependencies);
    depSection(B("تبعيات الأقران","Peer dependencies"),pkg.peerDependencies);
    depNames.forEach(function(n){
      if(devNames.indexOf(n)>=0)
        warnings.push(n+B(" موجود في dependencies وdevDependencies معاً",
          " appears in both dependencies and devDependencies"));
    });
    lines.push("");
    lines.push("## "+B("تنبيهات","Warnings")+" ("+warnings.length+")");
    if(warnings.length)warnings.forEach(function(w){lines.push("- ⚠ "+w);});
    else lines.push("- ✓ "+B("لا تنبيهات","No warnings"));
    return {out:lines.join("\n"),
      msg:depNames.length+" "+B("تبعية","dependencies")+" · "+devNames.length+" dev · "
        +warnings.length+" "+B("تنبيه","warnings")};
  }]]
});
IMPL["git-commit-builder"]={
  html:function(s){
    return '<div class="field-3">'
      +selectHTML(s,"ctype",B("نوع التغيير","Change type"),
        [["feat",B("feat ميزة جديدة","feat — new feature")],
         ["fix",B("fix إصلاح عطل","fix — bug fix")],
         ["docs",B("docs توثيق","docs — documentation")],
         ["style",B("style تنسيق فقط","style — formatting only")],
         ["refactor",B("refactor إعادة هيكلة","refactor — restructure")],
         ["perf",B("perf أداء","perf — performance")],
         ["test",B("test اختبارات","test — tests")],
         ["build",B("build بناء وتبعيات","build — build/deps")],
         ["ci",B("ci تكامل مستمر","ci — continuous integration")],
         ["chore",B("chore أعمال صيانة","chore — maintenance")],
         ["revert",B("revert تراجع","revert — undo a commit")]])
      +textHTML(s,"scope",B("النطاق (اختياري)","Scope (optional)"),"auth",true)
      +textHTML(s,"refs",B("مراجع قضايا (اختياري)","Issue refs (optional)"),"#123",true)
      +'</div>'
      +'<div style="margin-top:14px">'
      +textHTML(s,"subject",B("الوصف المختصر بصيغة الأمر","Short imperative description"),
        B("أضف تسجيل الدخول بالبريد","add email login"))
      +'</div>'
      +'<div style="margin-top:14px">'
      +taHTML(s,"body",B("شرح إضافي (اختياري) — لماذا هذا التغيير؟","Body (optional) — why this change?"))
      +'</div>'
      +'<div class="opt-row">'+optHTML(s,"breaking",B("تغيير كاسر للتوافق BREAKING CHANGE","Breaking change"),false)+'</div>'
      +'<div style="margin-top:14px">'+taHTML(s,"out",B("رسالة commit والأمر الجاهز","Commit message & ready command"),true)+'</div>'
      +tilesHTML([["gc-len",B("طول السطر الأول","Subject length")],
        ["gc-check",B("فحص القواعد","Lint")]],"c2")
      +'<div class="btn-row"><button class="btn" data-tact="copy-msg">'+ICONS.copy
      +B("نسخ الرسالة","Copy message")+'</button>'
      +'<button class="btn" data-tact="copy-cmd">'+ICONS.copy+B("نسخ الأمر","Copy command")+'</button></div>'
      +msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function build(){
      var type=F(ws,"ctype").value,scope=F(ws,"scope").value.trim();
      var subject=F(ws,"subject").value.trim().replace(/\.$/,"");
      var breaking=!!s.breaking;
      var head=type+(scope?"("+scope+")":"")+(breaking?"!":"")+": "+subject;
      var parts=[head];
      var body=F(ws,"body").value.trim();
      if(body)parts.push(body);
      var footers=[];
      if(breaking)footers.push("BREAKING CHANGE: "
        +B("اشرح هنا ما الذي انكسر وكيف يهاجر المستخدمون.",
          "describe what broke and how users migrate."));
      var refs=F(ws,"refs").value.trim();
      if(refs)footers.push("Refs: "+refs);
      if(footers.length)parts.push(footers.join("\n"));
      var message=parts.join("\n\n");
      var cmd="git commit -m \""+head.replace(/"/g,"\\\"")+"\""
        +(body?" -m \""+body.replace(/"/g,"\\\"").replace(/\n/g," ")+"\"":"")
        +(footers.length?" -m \""+footers.join(" ").replace(/"/g,"\\\"")+"\"":"");
      var problems=[];
      if(!subject)problems.push(B("الوصف فارغ","empty description"));
      if(head.length>72)problems.push(B("السطر الأول أطول من 72 حرفاً","subject over 72 characters"));
      if(subject&&/^[A-Z]/.test(subject)&&state.lang==="en")
        problems.push(B("ابدأ بحرف صغير","start lowercase"));
      if(/^(added|fixed|changed|updated|removed)\b/i.test(subject))
        problems.push(B("استخدم صيغة الأمر: add/fix/change","use imperative: add/fix/change"));
      setTile(ws,"gc-len",head.length+" / 72");
      setTile(ws,"gc-check",problems.length?"⚠ "+problems.join(" · "):"✓");
      var out=F(ws,"out");
      out.value=message+"\n\n$ "+cmd;
      s.out=out.value;s._msg=message;s._cmd=cmd;
    }
    $all("input,select,textarea",ws).forEach(function(el){
      if(el.id==="f-out")return;
      el.addEventListener("input",build);el.addEventListener("change",build);
    });
    build();
    onAct(ws,"copy-msg",function(){copyText(s._msg||"");});
    onAct(ws,"copy-cmd",function(){copyText(s._cmd||"");});
  }
};

/* ---- Text ---- */
function arabicToLatin(text,opts){
  opts=opts||{};
  var map={"ا":"a","ب":"b","ت":"t","ث":"th","ج":"j","ح":"h","خ":"kh","د":"d","ذ":"dh",
    "ر":"r","ز":"z","س":"s","ش":"sh","ص":"s","ض":"d","ط":"t","ظ":"z","ع":"'","غ":"gh",
    "ف":"f","ق":"q","ك":"k","ل":"l","م":"m","ن":"n","ه":"h","و":"w","ي":"y",
    "ى":"a","ؤ":"'","ئ":"'","ء":"'","أ":"a","إ":"i","آ":"aa","ٱ":"a"};
  var sun="تثدذرزسشصضطظنل";
  var out="",chars=Array.from(text);
  for(var i=0;i<chars.length;i++){
    var ch=chars[i];
    if(ch==="ة"){out+=opts.tehT?"t":"h";continue;}
    if(ch==="ّ"){ /* shadda: double previous consonant */
      var prev=out.match(/[a-z]+$/);
      if(prev)out+=prev[0].slice(-2)==="sh"||prev[0].slice(-2)==="kh"
        ||prev[0].slice(-2)==="th"||prev[0].slice(-2)==="dh"
        ||prev[0].slice(-2)==="gh"?prev[0].slice(-2):prev[0].slice(-1);
      continue;
    }
    if(ch==="َ"){out+="a";continue;}
    if(ch==="ِ"){out+="i";continue;}
    if(ch==="ُ"){out+="u";continue;}
    if(ch==="ً"){out+="an";continue;}
    if(ch==="ٍ"){out+="in";continue;}
    if(ch==="ٌ"){out+="un";continue;}
    if(ch==="ْ"||ch==="ٰ"||ch==="ـ")continue;
    if(ch==="ا"&&chars[i-1]==="ل"&&i>=2&&chars[i-2]==="ا"){
      continue; /* handled by article logic below */
    }
    if(ch==="ا"&&chars[i+1]==="ل"&&chars[i+2]&&/[\u0627-\u064A]/.test(chars[i+2])){
      var next=chars[i+2];
      if(opts.sun!==false&&sun.indexOf(next)>=0&&next!=="ل"){
        out+="a"+(map[next]||"")+"-";
        i+=1; /* skip lam, next letter processed normally and doubled by hyphen reading */
        continue;
      }
      out+="al-";i+=1;continue;
    }
    if(map[ch]!=null){out+=map[ch];continue;}
    out+=ch;
  }
  return out;
}
function latinToArabic(text){
  var digraphs=[["sh","ش"],["kh","خ"],["th","ث"],["dh","ذ"],["gh","غ"],["ch","تش"],
    ["aa","ا"],["ee","ي"],["oo","و"],["ou","و"],["ai","اي"],["ei","ي"]];
  var single={a:"ا",b:"ب",t:"ت",j:"ج",h:"ه",d:"د",r:"ر",z:"ز",s:"س",f:"ف",
    q:"ق",k:"ك",l:"ل",m:"م",n:"ن",w:"و",y:"ي",p:"ب",v:"ف",g:"غ",c:"ك",x:"كس",
    e:"ي",i:"ي",o:"و",u:"و","'":"ع"};
  var lower=text.toLowerCase(),out="",i=0;
  while(i<lower.length){
    var matched=false;
    for(var d=0;d<digraphs.length;d++){
      if(lower.substr(i,2)===digraphs[d][0]){
        out+=digraphs[d][1];i+=2;matched=true;break;
      }
    }
    if(matched)continue;
    var ch=lower[i];
    out+=single[ch]!=null?single[ch]:text[i];
    i++;
  }
  return out;
}
IMPL["arabic-transliteration"]=ioTool({
  ph:B("مرحباً بالعالم، الشمس مشرقة اليوم","marhaban bil-alam"),
  extra:function(s){
    return '<div class="opt-row">'
      +optHTML(s,"sun",B("إدغام الحروف الشمسية (الشمس ← ash-shams)","Assimilate sun letters (الشمس → ash-shams)"),true)
      +optHTML(s,"tehT",B("التاء المربوطة t بدل h","Teh marbuta as t instead of h"),false)
      +'</div><p class="note">'+B("النقحرة تقريبية لأن العربية تُكتب غالباً بلا تشكيل؛ أضف التشكيل لنتيجة أدق للحركات القصيرة.",
        "Transliteration is approximate because Arabic is usually written without diacritics; add tashkeel for exact short vowels.")+'</p>';
  },
  buttons:[
    ["ar2la",BL("عربي ← لاتيني","Arabic → Latin"),true,function(v,s){
      if(!v.trim())throw new Error(B("اكتب نصاً عربياً أولاً","Enter Arabic text first"));
      return arabicToLatin(v,{sun:s.sun!==false,tehT:!!s.tehT});
    }],
    ["la2ar",BL("لاتيني ← عربي","Latin → Arabic"),false,function(v){
      if(!v.trim())throw new Error(B("اكتب نصاً لاتينياً أولاً","Enter Latin text first"));
      return latinToArabic(v);
    }]
  ],
  download:"utilix-transliteration.txt"
});
IMPL["typing-speed-test"]={
  html:function(s){
    return '<div class="field-2">'
      +selectHTML(s,"lang2",B("لغة النص","Passage language"),
        [["ar",B("العربية","Arabic")],["en","English"]])
      +selectHTML(s,"level",B("النص","Passage"),
        [["1",B("نص 1","Passage 1")],["2",B("نص 2","Passage 2")],["3",B("نص 3","Passage 3")]])
      +'</div>'
      +'<div class="out-box" id="tt-passage" style="margin-top:14px;align-items:flex-start;font-size:1.08rem;line-height:2"></div>'
      +'<div style="margin-top:14px">'
      +taHTML(s,"typed",B("اكتب هنا — يبدأ المؤقّت مع أول حرف","Type here — the timer starts on your first character"))
      +'</div>'
      +tilesHTML([["tt-wpm",B("كلمة بالدقيقة","words per minute")],
        ["tt-acc",B("الدقة ٪","accuracy %")],
        ["tt-time",B("الزمن (ثانية)","time (seconds)")],
        ["tt-prog",B("التقدم ٪","progress %")]])
      +'<div class="btn-row"><button class="btn" data-tact="restart">'+ICONS.refresh
      +B("ابدأ من جديد","Restart")+'</button></div>'+msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    var passages={
      ar:[
        "العلم في الصغر كالنقش على الحجر ومن جد وجد ومن زرع حصد فاجتهد في طلب المعرفة كل يوم",
        "تقع مدينة طرطوس على ساحل البحر الأبيض المتوسط وتشتهر بمينائها وجزيرة أرواد القريبة منها",
        "البرمجة مهارة تجمع بين المنطق والإبداع فكل سطر تكتبه يبني جزءا من حل لمشكلة حقيقية تواجه الناس"
      ],
      en:[
        "the quick brown fox jumps over the lazy dog while the sun rises over the quiet hills",
        "good software is built by small careful steps tested often and improved with honest feedback",
        "typing fast is a skill that grows with daily practice accuracy first and speed will follow"
      ]
    };
    var startTime=null,iv=null,finished=false;
    function passage(){
      var lang=F(ws,"lang2").value,idx=parseInt(F(ws,"level").value,10)-1;
      return passages[lang][idx]||passages[lang][0];
    }
    function renderPassage(){
      var target=passage(),typed=F(ws,"typed").value;
      var html="";
      for(var i=0;i<target.length;i++){
        var ch=esc(target[i]);
        if(i<typed.length)
          html+='<span style="color:'+(typed[i]===target[i]?"var(--teal)":"#dc2626")
            +';font-weight:700">'+ch+'</span>';
        else if(i===typed.length)
          html+='<span style="background:color-mix(in srgb,var(--accent) 25%,transparent)">'+ch+'</span>';
        else html+=ch;
      }
      var box=$("#tt-passage",ws);
      box.innerHTML=html;
      box.dir=F(ws,"lang2").value==="ar"?"rtl":"ltr";
      box.style.textAlign=F(ws,"lang2").value==="ar"?"right":"left";
    }
    function update(){
      var target=passage(),typed=F(ws,"typed").value;
      var correct=0;
      for(var i=0;i<Math.min(typed.length,target.length);i++)
        if(typed[i]===target[i])correct++;
      var elapsed=startTime?(Date.now()-startTime)/1000:0;
      var wpm=elapsed>2?(correct/5)/(elapsed/60):0;
      setTile(ws,"tt-wpm",fmtNum(wpm,0));
      setTile(ws,"tt-acc",typed.length?fmtNum(100*correct/typed.length,0)+"%":"—");
      setTile(ws,"tt-time",fmtNum(elapsed,1));
      setTile(ws,"tt-prog",fmtNum(Math.min(100,100*typed.length/target.length),0)+"%");
      renderPassage();
      if(!finished&&typed.length>=target.length){
        finished=true;
        if(iv)clearInterval(iv);
        showMsg(ws,B("أنهيت النص! سرعتك ","Finished! Your speed: ")+fmtNum(wpm,0)
          +" "+B("كلمة بالدقيقة بدقة ","WPM at ")
          +fmtNum(100*correct/Math.max(1,typed.length),0)+"% "+B("دقة","accuracy"),"ok");
      }
    }
    function restart(){
      startTime=null;finished=false;
      if(iv)clearInterval(iv);
      F(ws,"typed").value="";s.typed="";
      showMsg(ws,"","");
      update();
    }
    F(ws,"typed").addEventListener("input",function(){
      if(!startTime&&F(ws,"typed").value.length){
        startTime=Date.now();
        iv=setInterval(update,250);
      }
      update();
    });
    F(ws,"lang2").addEventListener("change",restart);
    F(ws,"level").addEventListener("change",restart);
    onAct(ws,"restart",restart);
    cleanupFns.push(function(){if(iv)clearInterval(iv);});
    restart();
  }
};
IMPL["scrabble-score"]={
  html:function(s){
    return '<div class="field-3">'
      +textHTML(s,"word",B("الكلمة (إنجليزية)","Word (English)"),"utilix",true)
      +textHTML(s,"dl",B("مواضع حرف مضاعف ×2 (مثال 1,4)","Double-letter positions (e.g. 1,4)"),"",true)
      +textHTML(s,"tl",B("مواضع حرف ثلاثي ×3","Triple-letter positions"),"",true)
      +selectHTML(s,"wm",B("مضاعف الكلمة","Word multiplier"),
        [["1",B("بدون مضاعف","None")],["2",B("كلمة مضاعفة ×2","Double word ×2")],
         ["3",B("كلمة ثلاثية ×3","Triple word ×3")]])
      +'</div>'
      +'<div class="opt-row">'
      +optHTML(s,"bingo",B("استخدمت بلاطاتي السبع كلها (بينغو +50)","Used all 7 rack tiles (bingo +50)"),false)
      +'</div>'
      +tilesHTML([["sc-total",B("المجموع الكلي","Total score")],
        ["sc-letters",B("نقاط الحروف","Letter points")],
        ["sc-best",B("أعلى حرف","Best letter")]],"c3")
      +'<div class="kv" id="sc-break"></div>'+msgHTML()
      +'<p class="note">'+B("المواضع تُعدّ من 1. البلاطة الفارغة تُكتب ؟ وقيمتها صفر.",
        "Positions count from 1. Write a blank tile as ? — it scores zero.")+'</p>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    var VALUES={a:1,b:3,c:3,d:2,e:1,f:4,g:2,h:4,i:1,j:8,k:5,l:1,m:3,n:1,o:1,
      p:3,q:10,r:1,s:1,t:1,u:1,v:4,w:4,x:8,y:4,z:10};
    var COUNTS={a:9,b:2,c:2,d:4,e:12,f:2,g:3,h:2,i:9,j:1,k:1,l:4,m:2,n:6,o:8,
      p:2,q:1,r:6,s:4,t:6,u:4,v:2,w:2,x:1,y:2,z:1};
    function positions(v){
      return String(v||"").split(/[,\s]+/).map(function(x){return parseInt(x,10);})
        .filter(function(x){return x>=1;});
    }
    function update(){
      var word=(F(ws,"word").value||"").toLowerCase().replace(/[^a-z?]/g,"");
      var dl=positions(F(ws,"dl").value),tl=positions(F(ws,"tl").value);
      var sum=0,best="—",bestVal=-1,rows=[];
      Array.from(word).forEach(function(ch,i){
        var base=ch==="?"?0:(VALUES[ch]||0);
        var mult=tl.indexOf(i+1)>=0?3:(dl.indexOf(i+1)>=0?2:1);
        var pts=base*mult;
        sum+=pts;
        if(pts>bestVal){bestVal=pts;best=ch.toUpperCase()+" = "+pts;}
        rows.push([ch.toUpperCase()+" ("+(i+1)+")",
          base+(mult>1?" × "+mult:"")+" = "+pts
          +(COUNTS[ch]?"  ·  "+B("في اللعبة ","in the set: ")+COUNTS[ch]:"")]);
      });
      var wm=parseInt(F(ws,"wm").value,10)||1;
      var total=sum*wm+(s.bingo?50:0);
      setTile(ws,"sc-total",word?String(total):"—");
      setTile(ws,"sc-letters",word?String(sum):"—");
      setTile(ws,"sc-best",word?best:"—");
      $("#sc-break",ws).innerHTML=rows.map(function(r){
        return '<button type="button" data-copy="'+esc(r[1])+'"><span class="k">'
          +esc(r[0])+'</span><span class="v">'+esc(r[1])+'</span></button>';
      }).join("");
      kvCopyBind(ws);
      showMsg(ws,word&&word.length>15
        ?B("اللوح 15×15 — كلمة أطول من 15 حرفاً لا تتسع في صف واحد",
          "The board is 15×15 — a word over 15 letters cannot fit one row"):"",word.length>15?"err":"");
    }
    $all("input,select",ws).forEach(function(el){
      el.addEventListener("input",update);el.addEventListener("change",update);
    });
    update();
  }
};
function countSyllablesEn(word){
  word=word.toLowerCase().replace(/[^a-z]/g,"");
  if(!word)return 0;
  if(word.length<=3)return 1;
  word=word.replace(/(?:[^laeiouy]e|ed|es)$/,"").replace(/^y/,"");
  var m=word.match(/[aeiouy]{1,2}/g);
  return Math.max(1,m?m.length:1);
}
function countSyllablesAr(line){
  var diacritics=(line.match(/[\u064B-\u0650]/g)||[]).length;
  if(diacritics>=3)return diacritics;
  var words=line.trim().split(/\s+/).filter(Boolean);
  var total=0;
  words.forEach(function(w){
    var vowels=(w.match(/[اويى]/g)||[]).length;
    total+=Math.max(1,vowels);
  });
  return total;
}
IMPL["haiku-checker"]={
  html:function(s){
    return selectHTML(s,"form",B("الشكل الشعري","Poem form"),
        [["haiku",B("هايكو 5-7-5","Haiku 5-7-5")],
         ["tanka",B("تانكا 5-7-5-7-7","Tanka 5-7-5-7-7")]])
      +'<div style="margin-top:14px">'
      +taHTML(s,"poem",B("قصيدتك — سطر في كل سطر","Your poem — one line per line"),false,
        B("قمرٌ فوق البحر\nيهمس للموج بهدوء\nوالليل يصغي","an old silent pond\na frog jumps into the pond\nsplash silence again"))
      +'</div>'
      +'<div class="kv" id="hk-out"></div>'
      +tilesHTML([["hk-verdict",B("الحكم","Verdict")],
        ["hk-total",B("مجموع المقاطع","Total syllables")]],"c2")
      +msgHTML()
      +'<p class="note">'+B("عدّ المقاطع العربية تقديري (يعتمد على حروف المد والتشكيل إن وُجد)، والإنجليزية بقاعدة صوتية شائعة — قد يختلف عن النطق الشعري أحياناً.",
        "Arabic syllable counting is an estimate (long vowels and diacritics if present); English uses a common phonetic rule — poetic pronunciation may differ.")+'</p>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function update(){
      var target=F(ws,"form").value==="tanka"?[5,7,5,7,7]:[5,7,5];
      var lines=F(ws,"poem").value.split(/\r?\n/).map(function(l){return l.trim();})
        .filter(Boolean);
      var rows=[],total=0,allOk=lines.length===target.length;
      lines.forEach(function(line,i){
        var isAr=/[\u0600-\u06FF]/.test(line);
        var count=isAr?countSyllablesAr(line)
          :line.split(/\s+/).reduce(function(a,w){return a+countSyllablesEn(w);},0);
        total+=count;
        var want=target[i];
        var ok=want!=null&&count===want;
        if(!ok)allOk=false;
        rows.push([B("السطر ","Line ")+(i+1),
          count+(want!=null?" / "+want:"")+" "+(ok?"✓":"✗")+" — "+line]);
      });
      $("#hk-out",ws).innerHTML=rows.map(function(r){
        return '<button type="button" data-copy="'+esc(r[1])+'"><span class="k">'
          +esc(r[0])+'</span><span class="v" style="direction:inherit;text-align:start">'
          +esc(r[1])+'</span></button>';
      }).join("");
      kvCopyBind(ws);
      setTile(ws,"hk-verdict",!lines.length?"—"
        :allOk?"✓ "+B("وزن صحيح","Correct form")
        :B("يحتاج تعديلاً","Needs adjustment"));
      setTile(ws,"hk-total",lines.length?String(total):"—");
      showMsg(ws,lines.length&&lines.length!==target.length
        ?B("هذا الشكل يحتاج ","This form needs ")+target.length
          +B(" أسطر، وعندك "," lines; you have ")+lines.length:"",lines.length!==target.length&&lines.length?"err":"");
    }
    $all("input,select,textarea",ws).forEach(function(el){
      el.addEventListener("input",update);el.addEventListener("change",update);
    });
    update();
  }
};
IMPL["acrostic-generator"]={
  html:function(s){
    return '<div class="field-2">'
      +textHTML(s,"word",B("الكلمة أو الاسم","Word or name"),B("سلام","hope"))
      +selectHTML(s,"theme",B("الموضوع","Theme"),
        [["hope",B("أمل وتفاؤل","Hope")],["nature",B("طبيعة","Nature")],
         ["love",B("محبة","Love")],["tech",B("تقنية ومعرفة","Tech & knowledge")]])
      +'</div>'
      +'<div style="margin-top:14px">'+taHTML(s,"out",B("القصيدة","The poem"))+'</div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="gen">'+ICONS.refresh
      +B("ولّد نسخة أخرى","Generate another")+'</button>'
      +'<button class="btn" data-tact="copy-out">'+ICONS.copy+t("copy")+'</button>'
      +'<button class="btn" data-tact="dl-out">'+ICONS.download+t("download")+'</button></div>'
      +msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    var BANK_EN={
      hope:{a:["Always believe in brighter days","A new dawn waits for you"],
        b:["Brave hearts never stop trying","Beyond the clouds, light remains"],
        c:["Courage grows in quiet moments","Carry your dreams with pride"],
        d:["Dreams are seeds of tomorrow","Dawn always follows night"],
        e:["Every step brings you closer","Even small sparks light the way"],
        f:["Faith turns fear into strength","Forward, always forward"],
        g:["Gentle hope guides your path","Grow through what you go through"],
        h:["Hope is a light that never dims","Hold on, better days are near"],
        i:["In every heart, a sunrise","Imagine all you can become"],
        j:["Joy finds those who keep going","Just one more step today"],
        k:["Keep your head held high","Kindness opens every door"],
        l:["Light lives inside your story","Let your spirit shine"],
        m:["Morning brings new chances","Mountains move for the patient"],
        n:["Never give up on yourself","New beginnings start now"],
        o:["Open your heart to tomorrow","One day at a time"],
        p:["Patience turns stones to bridges","Possibilities are endless"],
        q:["Quiet strength wins in the end","Quest onward, brave soul"],
        r:["Rise again, stronger than before","Rivers carve through stone"],
        s:["Stars shine brightest in darkness","Strength grows from struggle"],
        t:["Tomorrow belongs to the hopeful","Trust the journey you are on"],
        u:["Under every cloud, silver lines","Unbreakable is your spirit"],
        v:["Victory loves the persistent","Voices of hope never fade"],
        w:["Wings grow where courage lives","Waves return to the shore"],
        x:["X marks the start of something great","eXtraordinary things await you"],
        y:["Your story is still being written","You are stronger than you know"],
        z:["Zeal lights the longest road","Zero doubt, full heart"]},
      nature:{a:["Amber leaves drift on the breeze"],b:["Birds greet the morning sky"],
        c:["Cedars whisper to the wind"],d:["Dew sparkles on green fields"],
        e:["Earth breathes in quiet rhythms"],f:["Forests hold ancient secrets"],
        g:["Golden fields sway in sunlight"],h:["Hills roll toward the horizon"],
        i:["In the valley, rivers sing"],j:["Jasmine perfumes the evening"],
        k:["Kites dance above the meadow"],l:["Leaves paint the autumn gold"],
        m:["Moonlight silver on the sea"],n:["Night wraps the world in velvet"],
        o:["Oceans hum their endless song"],p:["Pines stand guard on the ridge"],
        q:["Quiet rain feeds the roots"],r:["Rainbows follow every storm"],
        s:["Snow crowns the silent peaks"],t:["Tides write poems on the shore"],
        u:["Under the oak, shade and peace"],v:["Valleys bloom after the rain"],
        w:["Winds carry seeds of spring"],x:["eXpanse of sky without end"],
        y:["Young shoots reach for the sun"],z:["Zephyrs cool the summer noon"]},
      love:{a:["All my days begin with you"],b:["Beside you, time stands still"],
        c:["Closer than a heartbeat"],d:["Dearest, you are my home"],
        e:["Every smile of yours is spring"],f:["Forever starts in your eyes"],
        g:["Gentle as your whispered name"],h:["Holding your hand, holding the world"],
        i:["In your laughter, I find light"],j:["Just you, always you"],
        k:["Kisses written in the stars"],l:["Love grows where you are"],
        m:["My heart learned your name by heart"],n:["Nothing compares to your presence"],
        o:["Only you make ordinary days golden"],p:["Promises kept in every glance"],
        q:["Quiet moments, loudest love"],r:["Roses envy your blush"],
        s:["Softly, you changed everything"],t:["Two hearts, one rhythm"],
        u:["Until the stars forget to shine"],v:["Vows spoken without words"],
        w:["Warmth lives in your embrace"],x:["eXactly where I belong: with you"],
        y:["You are my favourite hello"],z:["Zero distance between our hearts"]},
      tech:{a:["Algorithms turn ideas into action"],b:["Bytes carry the world's stories"],
        c:["Code is poetry machines can read"],d:["Data flows like a digital river"],
        e:["Every bug teaches a lesson"],f:["Functions build the future"],
        g:["Git remembers every step"],h:["Hardware hums, software dreams"],
        i:["Innovation starts with curiosity"],j:["JavaScript dances in the browser"],
        k:["Keyboards click, worlds are built"],l:["Logic lights the path"],
        m:["Machines learn, humans imagine"],n:["Networks connect every corner"],
        o:["Open source, open minds"],p:["Pixels paint new realities"],
        q:["Queries answer in milliseconds"],r:["Refactor today, relax tomorrow"],
        s:["Servers never sleep so ideas can"],t:["Tests guard the gates of quality"],
        u:["Users first, always"],v:["Versions evolve, visions endure"],
        w:["Websites welcome the whole world"],x:["eXperiments drive discovery"],
        y:["Your next build starts now"],z:["Zero to deployed in minutes"]}
    };
    var BANK_AR={
      "ا":["أملٌ يشرق في كل صباح","أنت البداية وكل الحكاية"],
      "ب":["بحرٌ من العطاء لا ينضب","بسمةٌ تضيء الدرب الطويل"],
      "ت":["تشرق الشمس من عينيك","تعبُ اليوم غداً يزهر"],
      "ث":["ثقةٌ تمضي بك إلى القمة"],
      "ج":["جمالٌ يسكن تفاصيلك","جسرٌ نحو أحلام بعيدة"],
      "ح":["حبٌّ يملأ القلب نوراً","حلمٌ يقترب كل يوم"],
      "خ":["خيرٌ يفيض من يديك"],
      "د":["دربٌ من نور ينتظرك","دفءٌ يشبه حضن الوطن"],
      "ذ":["ذكرى جميلة لا تُنسى"],
      "ر":["روحٌ تعانق السماء","ربيعٌ دائم في قلبك"],
      "ز":["زهرةٌ تتفتح في الشتاء"],
      "س":["سلامٌ يسكن روحك","سماءٌ صافية كقلبك"],
      "ش":["شمسٌ لا تغيب عن أيامك","شوقٌ يكبر ولا يهدأ"],
      "ص":["صباحٌ يليق بوجهك","صبرٌ جميل وفرج قريب"],
      "ض":["ضوءٌ يهدي الحائرين"],
      "ط":["طريقٌ مفروش بالأمل","طيبةٌ تسبق خطاك"],
      "ظ":["ظلٌّ وارف في هجير الحياة"],
      "ع":["عيناك بحرٌ من الحكايات","عطاءٌ بلا حدود"],
      "غ":["غيمةٌ تمطر خيراً أينما حلّت"],
      "ف":["فرحٌ يليق بقلبك","فجرٌ جديد يولد من صبرك"],
      "ق":["قلبٌ كبير يحتوي الجميع","قمرٌ ينير لياليك"],
      "ك":["كرمٌ يشبه مطر الشتاء"],
      "ل":["ليلٌ هادئ وأحلام وردية","لطفٌ يذيب أقسى القلوب"],
      "م":["محبةٌ تجمعنا دائماً","مطرٌ يغسل تعب الأيام"],
      "ن":["نورٌ يمشي أمامك","نسيمٌ عليل في صيف حار"],
      "ه":["هدوءٌ يشبه سكون البحر"],
      "و":["وردٌ يزهر في حديقة عمرك","وفاءٌ نادر في زمن سريع"],
      "ي":["يومٌ جديد وفرصة جديدة","يدٌ تمتد بالخير دائماً"],
      "ة":["تاءٌ مربوطة بحبل المحبة"],
      "ى":["ألفٌ مقصورة ومدى واسع"]
    };
    function generate(){
      var word=F(ws,"word").value.trim();
      var out=F(ws,"out");
      if(!word){
        out.value="";showMsg(ws,B("اكتب كلمة أو اسماً أولاً","Enter a word or name first"),"err");
        return;
      }
      var theme=F(ws,"theme").value;
      var letters=Array.from(word.replace(/\s+/g,""));
      var lines=letters.map(function(ch){
        var lower=ch.toLowerCase();
        var bank=BANK_EN[theme]&&BANK_EN[theme][lower];
        if(bank)return bank[randBelow(bank.length)];
        if(BANK_AR[ch])return BANK_AR[ch][randBelow(BANK_AR[ch].length)];
        return ch+" — "+B("حرفٌ يليق بقصيدتك","a letter worthy of your poem");
      });
      out.value=lines.join("\n");s.out=out.value;
      showMsg(ws,letters.length+" "+B("سطراً بحروف «","lines from ")+word+"»","ok");
    }
    onAct(ws,"gen",generate);
    F(ws,"word").addEventListener("input",generate);
    F(ws,"theme").addEventListener("change",generate);
    onAct(ws,"copy-out",function(){copyText(F(ws,"out").value);});
    onAct(ws,"dl-out",function(){downloadText(F(ws,"out").value,"utilix-acrostic.txt");});
    generate();
  }
};
/* ---- Design ---- */
IMPL["svg-path-inspector"]={
  html:function(s){
    return '<div style="margin-top:0">'
      +taHTML(s,"d",B("بيانات المسار d","Path data d"),true,
        "M20 90 C 60 10, 120 10, 160 90 S 260 170, 300 90")
      +'</div><div class="field-3" style="margin-top:16px">'
      +colorFieldHTML(s,"stroke",B("لون الحد","Stroke colour"),"#4f46e5")
      +colorFieldHTML(s,"fill",B("لون التعبئة","Fill colour"),"#0d9488")
      +rangeHTML(s,"sw",B("سماكة الحد","Stroke width"),1,16,4)
      +'</div><div class="opt-row">'
      +optHTML(s,"filled",B("تعبئة الشكل","Fill the shape"),false)
      +'</div>'
      +'<div id="sp-preview"></div>'
      +tilesHTML([["sp-len",B("طول المسار","Path length")],
        ["sp-box",B("صندوق الحدود","Bounding box")],
        ["sp-cmds",B("الأوامر","Commands")]],"c3")
      +'<div class="kv" id="sp-break"></div>'
      +'<div class="btn-row"><button class="btn" data-tact="dl-svg">'+ICONS.download
      +B("تنزيل ملف SVG","Download SVG file")+'</button></div>'+msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function update(){
      var d=F(ws,"d").value.trim();
      var preview=$("#sp-preview",ws);
      if(!d){preview.innerHTML="";return;}
      if(!/^[Mm]/.test(d)||/[^MLHVCSTQAZmlhvcstqaz0-9eE.,\s+\-]/.test(d)){
        preview.innerHTML="";
        showMsg(ws,B("مسار SVG غير صالح — يجب أن يبدأ بـ M ويحتوي أوامر وأرقاماً فقط",
          "Invalid SVG path — it must start with M and contain only commands and numbers"),"err");
        return;
      }
      var stroke=$("#f-stroke",ws).value,fill=$("#f-fill",ws).value;
      var sw=s.sw==null?4:s.sw;
      var svg='<svg viewBox="0 0 320 200" style="width:100%;height:auto;background:var(--surface-2);border-radius:14px;margin-top:14px">'
        +'<path id="sp-path" d="'+esc(d)+'" fill="'+(s.filled?fill:"none")
        +'" stroke="'+stroke+'" stroke-width="'+sw+'" stroke-linecap="round"/></svg>';
      preview.innerHTML=svg;
      var path=$("#sp-path",ws);
      try{
        var len=path.getTotalLength(),box=path.getBBox();
        setTile(ws,"sp-len",fmtNum(len,1));
        setTile(ws,"sp-box",fmtNum(box.width,0)+"×"+fmtNum(box.height,0)
          +" @ "+fmtNum(box.x,0)+","+fmtNum(box.y,0));
        var counts={},names={M:B("نقل M","Move M"),L:B("خط L","Line L"),
          H:B("أفقي H","Horizontal H"),V:B("عمودي V","Vertical V"),
          C:B("منحنى C","Cubic C"),S:B("منحنى ناعم S","Smooth S"),
          Q:B("تربيعي Q","Quadratic Q"),T:B("تربيعي ناعم T","Smooth quad T"),
          A:B("قوس A","Arc A"),Z:B("إغلاق Z","Close Z")};
        (d.match(/[MLHVCSTQAZ]/gi)||[]).forEach(function(c){
          var k=c.toUpperCase();counts[k]=(counts[k]||0)+1;
        });
        var total=Object.keys(counts).reduce(function(a,k){return a+counts[k];},0);
        setTile(ws,"sp-cmds",String(total));
        $("#sp-break",ws).innerHTML=Object.keys(counts).sort().map(function(k){
          return '<button type="button" data-copy="'+counts[k]+'"><span class="k">'
            +esc(names[k]||k)+'</span><span class="v">×'+counts[k]+'</span></button>';
        }).join("");
        kvCopyBind(ws);
        s._svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="'
          +Math.floor(box.x-10)+" "+Math.floor(box.y-10)+" "
          +Math.ceil(box.width+20)+" "+Math.ceil(box.height+20)+'">\n'
          +'  <path d="'+d+'" fill="'+(s.filled?fill:"none")
          +'" stroke="'+stroke+'" stroke-width="'+sw+'" stroke-linecap="round"/>\n</svg>';
        showMsg(ws,"","");
      }catch(e){
        showMsg(ws,B("مسار SVG غير صالح — تحقق من الأوامر والأرقام",
          "Invalid SVG path — check the commands and numbers"),"err");
      }
    }
    $all("input,textarea",ws).forEach(function(el){
      el.addEventListener("input",update);el.addEventListener("change",update);
    });
    update();
    onAct(ws,"dl-svg",function(){
      if(s._svg)downloadBlob(new Blob([s._svg],{type:"image/svg+xml"}),"utilix-path.svg");
    });
  }
};
IMPL["responsive-preview"]={
  html:function(s){
    return taHTML(s,"html",B("مقطع HTML مع CSS داخلي","HTML snippet with inline CSS"),true,
      '<style>body{font-family:system-ui;margin:0;padding:20px}.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}.card{background:#4f46e5;color:#fff;border-radius:14px;padding:22px;text-align:center}@media(max-width:640px){.grid{grid-template-columns:1fr}}</style><h2>Utilix</h2><div class="grid"><div class="card">1</div><div class="card">2</div><div class="card">3</div></div>')
      +'<div class="field-2" style="margin-top:16px">'
      +rangeHTML(s,"custom",B("عرض مخصص (بكسل)","Custom width (px)"),280,1440,480,"px")
      +'<div><label class="flabel">&nbsp;</label><button class="btn primary" data-tact="render">'
      +B("اعرض المعاينات","Render previews")+'</button></div></div>'
      +'<div id="rp-out"></div>'+msgHTML()
      +'<p class="note">'+B("المعاينة تعمل في إطارات معزولة بلا سكربتات، فتظهر التخطيطات والوسائط المتجاوبة كما في المتصفح تماماً.",
        "Previews run in sandboxed frames without scripts, so layouts and media queries behave exactly as in a browser.")+'</p>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function frame(width,label){
      var scale=Math.min(1,520/width);
      var shownW=Math.round(width*scale),shownH=Math.round(420*scale);
      return '<div style="flex:none">'
        +'<p class="note" style="margin:0 0 6px">'+label+" — "+width+"px"
        +(scale<1?" ("+B("مصغّرة","scaled")+" "+Math.round(scale*100)+"%)":"")+'</p>'
        +'<div style="width:'+shownW+'px;height:'+shownH
        +'px;overflow:hidden;border:1px solid var(--border);border-radius:12px;background:#fff">'
        +'<iframe sandbox="" title="'+label+'" style="width:'+width
        +'px;height:420px;border:0;transform:scale('+scale+');transform-origin:top left"></iframe>'
        +'</div></div>';
    }
    function render(){
      var custom=Math.round(s.custom==null?480:s.custom);
      var widths=[[360,B("هاتف","Phone")],[768,B("تابلت","Tablet")],
        [1280,B("حاسوب","Desktop")],[custom,B("مخصص","Custom")]];
      $("#rp-out",ws).innerHTML='<div style="display:flex;flex-wrap:wrap;gap:18px;margin-top:16px">'
        +widths.map(function(w){return frame(w[0],w[1]);}).join("")+'</div>';
      var code=F(ws,"html").value;
      $all("iframe",ws).forEach(function(f){f.srcdoc=code;});
      showMsg(ws,B("تُعرض الآن 4 عروض — جرّب تغيير العرض المخصص",
        "Showing 4 widths — try changing the custom width"),"ok");
    }
    onAct(ws,"render",render);
    F(ws,"custom")&&F(ws,"custom").addEventListener("change",render);
    render();
  }
};
IMPL["font-pairing"]={
  html:function(s){
    var stacks=[
      ["system",B("نظامي حديث","Modern system"),"system-ui,-apple-system,'Segoe UI',Roboto,sans-serif"],
      ["georgia","Georgia","Georgia,'Times New Roman',serif"],
      ["palatino","Palatino","'Palatino Linotype','Book Antiqua',Palatino,serif"],
      ["helvetica","Helvetica / Arial","'Helvetica Neue',Helvetica,Arial,sans-serif"],
      ["verdana","Verdana","Verdana,Geneva,sans-serif"],
      ["trebuchet","Trebuchet MS","'Trebuchet MS','Lucida Grande',sans-serif"],
      ["courier","Courier New","'Courier New',Courier,monospace"],
      ["impact","Impact","Impact,'Arial Black',sans-serif"],
      ["arabic",B("عربي نظامي","Arabic system"),"'Noto Sans Arabic','Segoe UI',Tahoma,sans-serif"],
      ["tahoma","Tahoma","Tahoma,Geneva,sans-serif"]
    ];
    s._stacks=stacks;
    function opts(){return stacks.map(function(x){return [x[0],x[1]];});}
    return '<div class="field-3">'
      +selectHTML(s,"head",B("خط العناوين","Heading font"),opts())
      +selectHTML(s,"body",B("خط النصوص","Body font"),opts())
      +rangeHTML(s,"hsize",B("حجم العنوان","Heading size"),24,64,40,"px")
      +rangeHTML(s,"bsize",B("حجم النص","Body size"),13,24,17,"px")
      +rangeHTML(s,"lh",B("ارتفاع السطر ×10","Line height ×10"),12,24,17)
      +selectHTML(s,"weight",B("وزن العنوان","Heading weight"),
        [["400","400"],["600","600"],["700","700"],["800","800"],["900","900"]])
      +'</div>'
      +'<div style="margin-top:14px">'
      +textHTML(s,"sampleH",B("نص العنوان التجريبي","Sample heading"),
        B("أدوات صغيرة تنجز بسرعة","Small tools, done fast"))
      +'</div><div id="fp-preview"></div>'
      +'<div style="margin-top:14px">'+taHTML(s,"out","CSS",true)+'</div>'
      +'<div class="btn-row"><button class="btn" data-tact="copy-out">'+ICONS.copy+t("copy")+'</button></div>'
      +msgHTML()
      +'<p class="note">'+B("كل الخطوط من نظام التشغيل — بلا تحميل أي خط خارجي، التزاماً بسرعة الموقع.",
        "Every font comes from the operating system — no external font downloads, keeping the site fast.")+'</p>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    if(!s.head){F(ws,"head").value="georgia";}
    if(!s.body){F(ws,"body").value="system";}
    function stackOf(id){
      var found=s._stacks.filter(function(x){return x[0]===id;})[0];
      return found?found[2]:"system-ui,sans-serif";
    }
    function update(){
      var headStack=stackOf(F(ws,"head").value),bodyStack=stackOf(F(ws,"body").value);
      var hsize=s.hsize==null?40:s.hsize,bsize=s.bsize==null?17:s.bsize;
      var lh=(s.lh==null?17:s.lh)/10,weight=F(ws,"weight").value;
      var heading=F(ws,"sampleH").value||"Utilix";
      $("#fp-preview",ws).innerHTML=previewBoxHTML(
        '<div style="text-align:start">'
        +'<div style="font-family:'+headStack+';font-size:'+hsize
        +'px;font-weight:'+weight+';line-height:1.2;margin-bottom:10px">'+esc(heading)+'</div>'
        +'<p style="font-family:'+bodyStack+';font-size:'+bsize+'px;line-height:'+lh
        +';margin:0;color:var(--muted)">'
        +esc(B("هذا نص تجريبي لمعاينة تناسق الخطين معاً في فقرة حقيقية. لاحظ تباين الوزن والحجم ووضوح القراءة على الشاشات الصغيرة والكبيرة.",
          "This sample paragraph shows how the two fonts work together in real text. Notice the contrast in weight and size and the readability on small and large screens."))
        +'</p></div>');
      var css=":root{\n  --font-heading: "+headStack+";\n  --font-body: "+bodyStack+";\n}\n"
        +"h1,h2,h3{\n  font-family:var(--font-heading);\n  font-weight:"+weight+";\n}\n"
        +"body{\n  font-family:var(--font-body);\n  font-size:"+bsize+"px;\n  line-height:"+lh+";\n}";
      var out=F(ws,"out");out.value=css;s.out=css;
    }
    $all("input,select",ws).forEach(function(el){
      if(el.id==="f-out")return;
      el.addEventListener("input",update);el.addEventListener("change",update);
    });
    update();
    onAct(ws,"copy-out",function(){copyText(F(ws,"out").value);});
  }
};
IMPL["css-spinner"]=cssGenTool(
  function(s){
    return '<div class="field-3">'
      +selectHTML(s,"style",B("شكل المؤشر","Spinner style"),
        [["ring",B("حلقة دوّارة","Spinning ring")],
         ["dual",B("حلقة مزدوجة","Dual ring")],
         ["dots",B("نقاط نابضة","Pulsing dots")],
         ["bars",B("أشرطة متموجة","Waving bars")],
         ["pulse",B("دائرة نابضة","Pulsing circle")]])
      +rangeHTML(s,"size",B("الحجم","Size"),24,96,52,"px")
      +rangeHTML(s,"thick",B("السماكة","Thickness"),2,14,6,"px")
      +rangeHTML(s,"speed",B("مدة الدورة ×10 ثانية","Cycle ×0.1s"),4,30,10)
      +colorFieldHTML(s,"color",B("اللون","Colour"),"#4f46e5")
      +'</div>';
  },
  '<div id="spin-preview" style="display:grid;place-items:center;min-height:110px"></div>',
  function(s,ws){
    var style=F(ws,"style").value,size=s.size==null?52:s.size;
    var thick=s.thick==null?6:s.thick,speed=((s.speed==null?10:s.speed)/10).toFixed(1);
    var color=$("#f-color",ws).value;
    var css="",html="";
    if(style==="ring"){
      css=".spinner{\n  width:"+size+"px;height:"+size+"px;border-radius:50%;\n"
        +"  border:"+thick+"px solid color-mix(in srgb,"+color+" 25%,transparent);\n"
        +"  border-top-color:"+color+";\n"
        +"  animation:spin "+speed+"s linear infinite;\n}\n"
        +"@keyframes spin{to{transform:rotate(360deg)}}";
      html='<div class="spinner"></div>';
    }else if(style==="dual"){
      css=".spinner{\n  width:"+size+"px;height:"+size+"px;border-radius:50%;\n"
        +"  border:"+thick+"px solid transparent;\n"
        +"  border-top-color:"+color+";border-bottom-color:"+color+";\n"
        +"  animation:spin "+speed+"s linear infinite;\n}\n"
        +"@keyframes spin{to{transform:rotate(360deg)}}";
      html='<div class="spinner"></div>';
    }else if(style==="dots"){
      var dot=Math.round(size/4);
      css=".spinner{display:flex;gap:"+Math.round(dot/2)+"px}\n"
        +".spinner i{\n  width:"+dot+"px;height:"+dot+"px;border-radius:50%;\n"
        +"  background:"+color+";animation:bounce "+speed+"s ease-in-out infinite;\n}\n"
        +".spinner i:nth-child(2){animation-delay:.15s}\n"
        +".spinner i:nth-child(3){animation-delay:.3s}\n"
        +"@keyframes bounce{0%,100%{transform:translateY(0);opacity:.4}"
        +"50%{transform:translateY(-"+Math.round(dot*0.8)+"px);opacity:1}}";
      html='<div class="spinner"><i></i><i></i><i></i></div>';
    }else if(style==="bars"){
      var bw=Math.max(3,thick);
      css=".spinner{display:flex;gap:"+Math.round(bw*0.8)+"px;align-items:center;height:"+size+"px}\n"
        +".spinner i{\n  width:"+bw+"px;height:"+Math.round(size*0.7)+"px;border-radius:"+bw+"px;\n"
        +"  background:"+color+";animation:wave "+speed+"s ease-in-out infinite;\n}\n"
        +".spinner i:nth-child(2){animation-delay:.1s}\n"
        +".spinner i:nth-child(3){animation-delay:.2s}\n"
        +".spinner i:nth-child(4){animation-delay:.3s}\n"
        +".spinner i:nth-child(5){animation-delay:.4s}\n"
        +"@keyframes wave{0%,100%{transform:scaleY(.4)}50%{transform:scaleY(1)}}";
      html='<div class="spinner"><i></i><i></i><i></i><i></i><i></i></div>';
    }else{
      css=".spinner{\n  width:"+size+"px;height:"+size+"px;border-radius:50%;\n"
        +"  background:"+color+";\n"
        +"  animation:pulse "+speed+"s ease-in-out infinite;\n}\n"
        +"@keyframes pulse{0%,100%{transform:scale(.6);opacity:.5}"
        +"50%{transform:scale(1);opacity:1}}";
      html='<div class="spinner"></div>';
    }
    var preview=$("#spin-preview",ws);
    if(preview)preview.innerHTML="<style>"+css+"</style>"+html;
    return "<!-- HTML -->\n"+html+"\n\n/* CSS */\n"+css
      +"\n\n@media (prefers-reduced-motion: reduce){\n  .spinner,.spinner i{animation:none}\n}";
  }
);
IMPL["css-scroll-snap"]=cssGenTool(
  function(s){
    return '<div class="field-3">'
      +selectHTML(s,"dir",B("اتجاه التمرير","Scroll direction"),
        [["x",B("أفقي","Horizontal")],["y",B("عمودي","Vertical")]])
      +selectHTML(s,"type",B("قوة الالتصاق","Snap strength"),
        [["mandatory",B("mandatory إلزامي","mandatory")],
         ["proximity",B("proximity تقريبي","proximity")]])
      +selectHTML(s,"align",B("محاذاة البطاقة","Card alignment"),
        [["start",B("البداية","Start")],["center",B("المنتصف","Centre")],["end",B("النهاية","End")]])
      +rangeHTML(s,"gap",B("الفجوة","Gap"),0,48,16,"px")
      +rangeHTML(s,"cardw",B("عرض البطاقة ٪","Card width %"),40,100,72,"%")
      +rangeHTML(s,"radius",B("استدارة البطاقات","Card radius"),0,32,16,"px")
      +'</div>';
  },
  '<div id="snap-preview"></div>',
  function(s,ws){
    var dir=F(ws,"dir").value,type=F(ws,"type").value,align=F(ws,"align").value;
    var gap=s.gap==null?16:s.gap,cardw=s.cardw==null?72:s.cardw;
    var radius=s.radius==null?16:s.radius;
    var horiz=dir==="x";
    var css=".snap-track{\n  display:flex;gap:"+gap+"px;\n"
      +(horiz?"  overflow-x:auto;scroll-snap-type:x "+type+";\n"
              :"  flex-direction:column;overflow-y:auto;max-height:340px;\n"
               +"  scroll-snap-type:y "+type+";\n")
      +"  padding:6px;scrollbar-width:none;\n}\n"
      +".snap-track::-webkit-scrollbar{display:none}\n"
      +".snap-card{\n  flex:0 0 "+cardw+"%;scroll-snap-align:"+align+";\n"
      +"  border-radius:"+radius+"px;padding:28px 20px;\n"
      +"  background:var(--surface-2,#efefe7);min-height:120px;\n}";
    var cards=[1,2,3,4,5].map(function(n){
      return '<div class="snap-card" style="display:grid;place-items:center;font-weight:800;font-size:1.3rem;background:'
        +["#4f46e5","#0d9488","#db2777","#ea580c","#0891b2"][n-1]
        +';color:#fff">'+n+'</div>';
    }).join("");
    var preview=$("#snap-preview",ws);
    if(preview)preview.innerHTML="<style>"+css+"</style>"
      +'<div class="snap-track" style="text-align:center">'+cards+'</div>'
      +'<p class="note">'+B("مرّر داخل الشريط لتشعر بالالتصاق","Scroll inside the strip to feel the snap")+'</p>';
    return "<!-- HTML -->\n<div class=\"snap-track\">\n"
      +"  <div class=\"snap-card\">…</div>\n  <div class=\"snap-card\">…</div>\n</div>"
      +"\n\n/* CSS */\n"+css;
  }
);

/* ---- Files ---- */
function parseExif(bytes){
  function u16(o,le){return le?bytes[o]|(bytes[o+1]<<8):(bytes[o]<<8)|bytes[o+1];}
  function u32(o,le){
    return le?(bytes[o]|(bytes[o+1]<<8)|(bytes[o+2]<<16)|(bytes[o+3]<<24))>>>0
      :((bytes[o]<<24)|(bytes[o+1]<<16)|(bytes[o+2]<<8)|bytes[o+3])>>>0;
  }
  if(bytes.length<4||bytes[0]!==0xFF||bytes[1]!==0xD8)
    throw new Error(B("هذا الملف ليس JPEG — بيانات EXIF هنا لصور JPEG فقط",
      "This is not a JPEG — EXIF here is for JPEG photos only"));
  var pos=2,app1=null;
  while(pos+4<=bytes.length){
    if(bytes[pos]!==0xFF)break;
    var marker=bytes[pos+1];
    if(marker===0xDA)break;
    var len=(bytes[pos+2]<<8)|bytes[pos+3];
    if(marker===0xE1&&len>8
      &&String.fromCharCode(bytes[pos+4],bytes[pos+5],bytes[pos+6],bytes[pos+7])==="Exif"){
      app1=pos+10;break;
    }
    pos+=2+len;
  }
  if(app1==null)throw new Error(B("لا بيانات EXIF في هذه الصورة — ربما حُذفت أو لم تُسجّل",
    "No EXIF data in this photo — it may have been stripped or never recorded"));
  var le=bytes[app1]===0x49&&bytes[app1+1]===0x49;
  if(!le&&!(bytes[app1]===0x4D&&bytes[app1+1]===0x4D))
    throw new Error(B("بنية EXIF غير مفهومة","Unrecognised EXIF structure"));
  var TYPE_SIZES={1:1,2:1,3:2,4:4,5:8,7:1,9:4,10:8};
  function readValue(entryOff,type,count){
    var size=(TYPE_SIZES[type]||1)*count;
    var valOff=size<=4?entryOff+8:app1+u32(entryOff+8,le);
    if(type===2){
      var str="";
      for(var i=0;i<count&&bytes[valOff+i];i++)str+=String.fromCharCode(bytes[valOff+i]);
      return str.trim();
    }
    var vals=[];
    for(var j=0;j<count;j++){
      if(type===3)vals.push(u16(valOff+j*2,le));
      else if(type===4||type===9)vals.push(u32(valOff+j*4,le));
      else if(type===5||type===10){
        var num=u32(valOff+j*8,le),den=u32(valOff+j*8+4,le);
        vals.push(den?num/den:0);
      }else vals.push(bytes[valOff+j]);
    }
    return count===1?vals[0]:vals;
  }
  function readIFD(offset){
    var entries={},count=u16(app1+offset,le);
    for(var i=0;i<count;i++){
      var e=app1+offset+2+i*12;
      if(e+12>bytes.length)break;
      var tag=u16(e,le),type=u16(e+2,le),cnt=u32(e+4,le);
      try{entries[tag]=readValue(e,type,cnt);}catch(err){}
    }
    return entries;
  }
  var ifd0=readIFD(u32(app1+4,le));
  var exif=ifd0[0x8769]?readIFD(ifd0[0x8769]):{};
  var gps=ifd0[0x8825]?readIFD(ifd0[0x8825]):{};
  function dmsToDeg(v,ref){
    if(!Array.isArray(v)||v.length<3)return null;
    var deg=v[0]+v[1]/60+v[2]/3600;
    if(ref==="S"||ref==="W")deg=-deg;
    return deg;
  }
  return {
    make:ifd0[0x010F],model:ifd0[0x0110],software:ifd0[0x0131],
    dateTime:ifd0[0x0132],orientation:ifd0[0x0112],
    xRes:ifd0[0x011A],yRes:ifd0[0x011B],
    exposure:exif[0x829A],fNumber:exif[0x829D],iso:exif[0x8827],
    dateOriginal:exif[0x9003],focal:exif[0x920A],flash:exif[0x9209],
    width:exif[0xA002],height:exif[0xA003],lens:exif[0xA434],
    lat:dmsToDeg(gps[2],gps[1]),lon:dmsToDeg(gps[4],gps[3]),
    altitude:Array.isArray(gps[6])?gps[6][0]:gps[6]
  };
}
IMPL["exif-viewer"]=fileTextTool({
  accept:"image/jpeg,.jpg,.jpeg",
  outLabel:BL("بيانات EXIF","EXIF data"),
  download:"utilix-exif.txt",
  read:function(s,ws,file){
    return file.arrayBuffer().then(function(buf){
      var ex=parseExif(new Uint8Array(buf));
      var lines=[];
      function add(label,val){
        if(val!=null&&val!=="")lines.push(label+": "+val);
      }
      add(B("الملف","File"),file.name+" ("+fmtSize(file.size)+")");
      add(B("الكاميرا","Camera"),[ex.make,ex.model].filter(Boolean).join(" "));
      add(B("العدسة","Lens"),ex.lens);
      add(B("تاريخ التصوير","Taken"),ex.dateOriginal||ex.dateTime);
      add(B("الأبعاد","Dimensions"),
        ex.width&&ex.height?ex.width+"×"+ex.height+" px":null);
      if(ex.exposure)add(B("زمن التعريض","Exposure"),
        ex.exposure<1?"1/"+Math.round(1/ex.exposure)+" s":ex.exposure+" s");
      if(ex.fNumber)add(B("فتحة العدسة","Aperture"),"f/"+fmtNum(ex.fNumber,1));
      add("ISO",ex.iso);
      if(ex.focal)add(B("البعد البؤري","Focal length"),fmtNum(ex.focal,0)+" mm");
      if(ex.flash!=null)add(B("الفلاش","Flash"),
        (ex.flash&1)?B("استُخدم","fired"):B("لم يُستخدم","did not fire"));
      var orientations={1:B("طبيعي","normal"),3:B("مقلوب 180°","rotated 180°"),
        6:B("مدوّر 90° باتجاه عقارب الساعة","rotated 90° clockwise"),
        8:B("مدوّر 90° عكس عقارب الساعة","rotated 90° counter-clockwise")};
      add(B("الاتجاه","Orientation"),orientations[ex.orientation]);
      add(B("البرنامج","Software"),ex.software);
      if(ex.lat!=null&&ex.lon!=null){
        add(B("الموقع الجغرافي","GPS location"),
          ex.lat.toFixed(6)+", "+ex.lon.toFixed(6));
        if(ex.altitude!=null)add(B("الارتفاع","Altitude"),fmtNum(ex.altitude,0)+" m");
        lines.push(B("رابط الخريطة: ","Map link: ")
          +"https://www.google.com/maps?q="+ex.lat.toFixed(6)+","+ex.lon.toFixed(6));
        lines.push(B("⚠ تنبيه خصوصية: هذه الصورة تحمل موقع تصويرها — احذف EXIF قبل مشاركتها علناً إن كان الموقع حساساً.",
          "⚠ Privacy warning: this photo carries where it was taken — strip EXIF before sharing publicly if the location is sensitive."));
      }else{
        lines.push(B("لا موقع جغرافي مسجل في هذه الصورة.","No GPS location recorded in this photo."));
      }
      if(lines.length<=2)
        lines.push(B("وجدنا قسم EXIF لكنه شبه فارغ.","Found an EXIF block, but it is nearly empty."));
      return {out:lines.join("\n"),
        msg:B("قُرئت بيانات EXIF محلياً — لم تغادر الصورة جهازك",
          "EXIF read locally — the photo never left your device")};
    });
  }
});
function parseFontInfo(bytes){
  function u16(o){return (bytes[o]<<8)|bytes[o+1];}
  function u32(o){return ((bytes[o]<<24)|(bytes[o+1]<<16)|(bytes[o+2]<<8)|bytes[o+3])>>>0;}
  function tag(o){return String.fromCharCode(bytes[o],bytes[o+1],bytes[o+2],bytes[o+3]);}
  if(bytes.length<12)throw new Error(B("الملف صغير جداً ليكون خطاً","File too small to be a font"));
  var sig=tag(0);
  var kind=null;
  if(sig==="\x00\x01\x00\x00"||sig==="true")kind="TrueType (TTF)";
  else if(sig==="OTTO")kind="OpenType/CFF (OTF)";
  else if(sig==="ttcf")throw new Error(B("هذا ملف مجموعة خطوط TTC — استخرج خطاً واحداً منه أولاً",
    "This is a TTC font collection — extract a single font first"));
  else if(sig==="wOFF"||sig==="wOF2")throw new Error(B("خطوط WOFF/WOFF2 مضغوطة — جرّب نسخة TTF أو OTF من الخط",
    "WOFF/WOFF2 fonts are compressed — try a TTF or OTF version"));
  else throw new Error(B("توقيع الملف لا يطابق خط TTF أو OTF","File signature is not TTF or OTF"));
  var numTables=u16(4),tables={};
  for(var i=0;i<numTables;i++){
    var o=12+i*16;
    tables[tag(o)]={offset:u32(o+8),length:u32(o+12)};
  }
  var names={};
  if(tables.name){
    var no=tables.name.offset,count=u16(no+2),storage=no+u16(no+4);
    for(var j=0;j<count;j++){
      var r=no+6+j*12;
      var platform=u16(r),nameId=u16(r+6),len=u16(r+8),off=storage+u16(r+10);
      if(names[nameId]&&platform!==3)continue;
      var str="";
      if(platform===3||platform===0){
        for(var k=0;k+1<len;k+=2)str+=String.fromCharCode(u16(off+k));
      }else{
        for(var k2=0;k2<len;k2++)str+=String.fromCharCode(bytes[off+k2]);
      }
      if(str.trim())names[nameId]=str.trim();
    }
  }
  var info={kind:kind,tables:Object.keys(tables).sort(),
    family:names[1],subfamily:names[2],full:names[4],version:names[5],
    postScript:names[6],designer:names[9],license:names[13]};
  if(tables.head){
    info.unitsPerEm=u16(tables.head.offset+18);
    info.macStyle=u16(tables.head.offset+44);
  }
  if(tables.maxp)info.numGlyphs=u16(tables.maxp.offset+4);
  if(tables["OS/2"]){
    info.weightClass=u16(tables["OS/2"].offset+4);
    info.widthClass=u16(tables["OS/2"].offset+6);
  }
  if(tables.hhea){
    info.ascender=(u16(tables.hhea.offset+4)<<16)>>16;
    info.descender=(u16(tables.hhea.offset+6)<<16)>>16;
  }
  if(tables.cmap)info.hasCmap=true;
  return info;
}
IMPL["font-info"]=fileTextTool({
  accept:".ttf,.otf,font/ttf,font/otf",
  outLabel:BL("معلومات الخط","Font information"),
  download:"utilix-font-info.txt",
  read:function(s,ws,file){
    return file.arrayBuffer().then(function(buf){
      var f=parseFontInfo(new Uint8Array(buf));
      var lines=[];
      function add(label,val){if(val!=null&&val!=="")lines.push(label+": "+val);}
      add(B("الملف","File"),file.name+" ("+fmtSize(file.size)+")");
      add(B("النوع","Type"),f.kind);
      add(B("عائلة الخط","Family"),f.family);
      add(B("النمط","Style"),f.subfamily);
      add(B("الاسم الكامل","Full name"),f.full);
      add("PostScript",f.postScript);
      add(B("الإصدار","Version"),f.version);
      add(B("المصمم","Designer"),f.designer);
      if(f.weightClass){
        var weights={100:"Thin",200:"ExtraLight",300:"Light",400:"Regular",
          500:"Medium",600:"SemiBold",700:"Bold",800:"ExtraBold",900:"Black"};
        add(B("الوزن","Weight"),f.weightClass+" ("+(weights[f.weightClass]||"—")+")");
      }
      add(B("عدد المحارف (Glyphs)","Glyph count"),f.numGlyphs);
      add(B("وحدات لكل Em","Units per em"),f.unitsPerEm);
      if(f.ascender!=null)add(B("الصاعد/النازل","Ascender/descender"),
        f.ascender+" / "+f.descender);
      if(f.macStyle!=null)add(B("عريض/مائل","Bold/italic"),
        ((f.macStyle&1)?B("عريض ","bold "):"")+((f.macStyle&2)?B("مائل","italic"):"")
        ||B("عادي","regular"));
      add(B("الترخيص","License"),f.license);
      lines.push("");
      lines.push(B("جداول الخط (","Font tables (")+f.tables.length+"): "+f.tables.join(", "));
      return {out:lines.join("\n"),
        msg:(f.family||file.name)+" · "+(f.numGlyphs||"?")+" glyphs"};
    });
  }
});
function decodeMimeWords(str){
  return String(str||"").replace(/=\?([^?]+)\?([BbQq])\?([^?]*)\?=/g,
    function(m,charset,enc,data){
      try{
        var bytes;
        if(enc.toUpperCase()==="B")bytes=base64ToBytes(data);
        else{
          var qp=data.replace(/_/g," ");
          bytes=decodeQuotedPrintable(qp);
        }
        return new TextDecoder(charset.toLowerCase()).decode(bytes);
      }catch(e){return m;}
    }).replace(/\?=\s+=\?/g,"?==?");
}
function decodeQuotedPrintable(str){
  var out=[];
  for(var i=0;i<str.length;i++){
    if(str[i]==="="&&/^[0-9A-Fa-f]{2}$/.test(str.substr(i+1,2))){
      out.push(parseInt(str.substr(i+1,2),16));i+=2;
    }else if(str[i]==="="&&(str[i+1]==="\n"||str[i+1]==="\r")){
      while(str[i+1]==="\n"||str[i+1]==="\r")i++;
    }else out.push(str.charCodeAt(i)&0xFF);
  }
  return new Uint8Array(out);
}
function parseEml(text){
  var splitAt=text.search(/\r?\n\r?\n/);
  var headText=splitAt>=0?text.slice(0,splitAt):text;
  var bodyText=splitAt>=0?text.slice(splitAt).replace(/^\r?\n\r?\n/,""):"";
  var headers={};
  headText.replace(/\r?\n[ \t]+/g," ").split(/\r?\n/).forEach(function(line){
    var idx=line.indexOf(":");
    if(idx<1)return;
    var name=line.slice(0,idx).trim().toLowerCase();
    var value=decodeMimeWords(line.slice(idx+1).trim());
    if(headers[name])headers[name]+=", "+value;
    else headers[name]=value;
  });
  var attachments=[],plainBody="";
  function parsePart(partHeaders,partBody){
    var ctype=(partHeaders["content-type"]||"text/plain").toLowerCase();
    var encoding=(partHeaders["content-transfer-encoding"]||"").toLowerCase();
    var disposition=(partHeaders["content-disposition"]||"").toLowerCase();
    var boundaryMatch=/boundary="?([^";]+)"?/.exec(partHeaders["content-type"]||"");
    if(ctype.indexOf("multipart/")===0&&boundaryMatch){
      var boundary=boundaryMatch[1];
      partBody.split("--"+boundary).slice(1).forEach(function(chunk){
        if(chunk.indexOf("--")===0)return;
        var sub=parseEml(chunk.replace(/^\r?\n/,""));
        if(sub.plainBody&&!plainBody)plainBody=sub.plainBody;
        attachments=attachments.concat(sub.attachments);
      });
      return;
    }
    var nameMatch=/filename="?([^";]+)"?/.exec(partHeaders["content-disposition"]||"")
      ||/name="?([^";]+)"?/.exec(partHeaders["content-type"]||"");
    var isAttachment=disposition.indexOf("attachment")>=0
      ||(nameMatch&&ctype.indexOf("text/")!==0);
    function bodyBytes(){
      if(encoding==="base64")return base64ToBytes(partBody);
      if(encoding==="quoted-printable")return decodeQuotedPrintable(partBody);
      return new TextEncoder().encode(partBody);
    }
    if(isAttachment){
      var bytes=bodyBytes();
      attachments.push({name:decodeMimeWords(nameMatch?nameMatch[1]:"attachment"),
        type:ctype.split(";")[0],size:bytes.length,bytes:bytes});
    }else if(ctype.indexOf("text/plain")===0&&!plainBody){
      var charsetMatch=/charset="?([^";]+)"?/.exec(partHeaders["content-type"]||"");
      try{
        plainBody=new TextDecoder(charsetMatch?charsetMatch[1].toLowerCase():"utf-8")
          .decode(bodyBytes());
      }catch(e){plainBody=partBody;}
    }
  }
  parsePart(headers,bodyText);
  return {headers:headers,plainBody:plainBody.trim(),attachments:attachments};
}
IMPL["eml-parser"]={
  html:function(s){
    return dropHTML("file",".eml,message/rfc822")
      +'<div class="file-list" id="file-list"></div>'
      +'<div style="margin-top:14px">'+taHTML(s,"out",B("محتوى الرسالة","Message content"))+'</div>'
      +'<div id="eml-atts"></div>'
      +'<div class="btn-row"><button class="btn" data-tact="copy-out">'+ICONS.copy+t("copy")+'</button>'
      +'<button class="btn" data-tact="dl-out">'+ICONS.download+B("نص الرسالة","Message text")+'</button></div>'
      +msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    bindDrop(ws,function(files){
      var file=files[0];
      $("#file-list",ws).innerHTML='<div class="file-item"><b>'+esc(file.name)
        +'</b><span>'+fmtSize(file.size)+'</span></div>';
      file.text().then(function(text){
        var eml=parseEml(text),h=eml.headers,lines=[];
        function add(label,val){if(val)lines.push(label+": "+val);}
        add(B("من","From"),h.from);
        add(B("إلى","To"),h.to);
        add(B("نسخة","Cc"),h.cc);
        add(B("الموضوع","Subject"),h.subject);
        add(B("التاريخ","Date"),h.date);
        if(h["authentication-results"])
          add(B("نتائج المصادقة","Authentication"),h["authentication-results"]);
        lines.push("");
        lines.push(eml.plainBody||B("(لا نص عادي في الرسالة — ربما HTML فقط)",
          "(no plain-text body — HTML only, perhaps)"));
        var out=F(ws,"out");out.value=lines.join("\n");s.out=out.value;
        var atts=$("#eml-atts",ws);
        if(eml.attachments.length){
          atts.innerHTML='<p class="note" style="margin-top:14px">'
            +B("المرفقات:","Attachments:")+'</p><div class="file-list">'
            +eml.attachments.map(function(a,i){
              return '<div class="file-item"><b>'+esc(a.name)+'</b><span>'
                +esc(a.type)+" · "+fmtSize(a.size)
                +'</span><button class="btn" data-att="'+i+'">'+ICONS.download
                +t("download")+'</button></div>';
            }).join("")+'</div>';
          $all("[data-att]",ws).forEach(function(b){
            b.addEventListener("click",function(){
              var a=eml.attachments[parseInt(b.getAttribute("data-att"),10)];
              downloadBlob(new Blob([a.bytes],{type:a.type}),a.name);
            });
          });
        }else atts.innerHTML="";
        showMsg(ws,B("قُرئت الرسالة محلياً","Message read locally")+" · "
          +eml.attachments.length+" "+B("مرفق","attachments"),"ok");
      }).catch(function(e){
        showMsg(ws,B("تعذّرت قراءة الملف: ","Could not read file: ")+(e.message||e),"err");
      });
    });
    onAct(ws,"copy-out",function(){copyText(F(ws,"out").value);});
    onAct(ws,"dl-out",function(){downloadText(F(ws,"out").value,"utilix-email.txt");});
  }
};
function parseBencode(bytes){
  var pos=0;
  function parse(){
    var start=pos,ch=String.fromCharCode(bytes[pos]);
    if(ch==="i"){
      var end=pos+1;
      while(bytes[end]!==0x65)end++;
      var num=parseInt(new TextDecoder().decode(bytes.subarray(pos+1,end)),10);
      pos=end+1;
      return num;
    }
    if(ch==="l"){
      pos++;var list=[];
      while(bytes[pos]!==0x65)list.push(parse());
      pos++;return list;
    }
    if(ch==="d"){
      pos++;var dict={};
      while(bytes[pos]!==0x65){
        var key=parse();
        var keyStr=typeof key==="string"?key:new TextDecoder().decode(key);
        if(keyStr==="info")dict.__infoStart=pos;
        dict[keyStr]=parse();
        if(keyStr==="info")dict.__infoEnd=pos;
      }
      pos++;return dict;
    }
    if(ch>="0"&&ch<="9"){
      var colon=pos;
      while(bytes[colon]!==0x3A)colon++;
      var len=parseInt(new TextDecoder().decode(bytes.subarray(pos,colon)),10);
      var data=bytes.subarray(colon+1,colon+1+len);
      pos=colon+1+len;
      return data;
    }
    throw new Error("bencode @"+start);
  }
  return parse();
}
function bencodeStr(v){
  if(v==null)return "";
  if(typeof v==="string")return v;
  if(v instanceof Uint8Array)return new TextDecoder().decode(v);
  return String(v);
}
IMPL["torrent-info"]={
  html:function(s){
    return dropHTML("file",".torrent,application/x-bittorrent")
      +'<div class="file-list" id="file-list"></div>'
      +'<div style="margin-top:14px">'+taHTML(s,"out",B("محتويات ملف torrent","Torrent contents"),true)+'</div>'
      +'<div class="btn-row"><button class="btn" data-tact="copy-magnet" id="magnet-btn" disabled>'
      +ICONS.copy+B("نسخ رابط magnet","Copy magnet link")+'</button>'
      +'<button class="btn" data-tact="copy-out">'+ICONS.copy+t("copy")+'</button></div>'
      +msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    bindDrop(ws,function(files){
      var file=files[0];
      $("#file-list",ws).innerHTML='<div class="file-item"><b>'+esc(file.name)
        +'</b><span>'+fmtSize(file.size)+'</span></div>';
      file.arrayBuffer().then(function(buf){
        var bytes=new Uint8Array(buf);
        var root=parseBencode(bytes);
        var info=root.info||{};
        var name=bencodeStr(info.name)||file.name;
        var pieceLength=info["piece length"]||0;
        var pieces=info.pieces?Math.floor(info.pieces.length/20):0;
        var fileList=[],total=0;
        if(Array.isArray(info.files)){
          info.files.forEach(function(f){
            var path=(f.path||[]).map(bencodeStr).join("/");
            fileList.push({path:path,size:f.length||0});
            total+=f.length||0;
          });
        }else{
          fileList.push({path:name,size:info.length||0});
          total=info.length||0;
        }
        var trackers=[];
        if(root.announce)trackers.push(bencodeStr(root.announce));
        if(Array.isArray(root["announce-list"]))
          root["announce-list"].forEach(function(tier){
            (Array.isArray(tier)?tier:[tier]).forEach(function(t){
              var u=bencodeStr(t);
              if(trackers.indexOf(u)<0)trackers.push(u);
            });
          });
        var infoBytes=bytes.subarray(root.__infoStart,root.__infoEnd);
        return crypto.subtle.digest("SHA-1",infoBytes).then(function(hashBuf){
          var infohash=Array.from(new Uint8Array(hashBuf)).map(function(b){
            return b.toString(16).padStart(2,"0");
          }).join("");
          var magnet="magnet:?xt=urn:btih:"+infohash
            +"&dn="+encodeURIComponent(name)
            +trackers.slice(0,5).map(function(t){
              return "&tr="+encodeURIComponent(t);}).join("");
          s._magnet=magnet;
          $("#magnet-btn",ws).disabled=false;
          var lines=[];
          lines.push(B("الاسم: ","Name: ")+name);
          lines.push(B("الحجم الكلي: ","Total size: ")+fmtSize(total)
            +" ("+fmtNum(total,0)+" bytes)");
          lines.push(B("عدد الملفات: ","Files: ")+fileList.length);
          lines.push(B("حجم القطعة: ","Piece length: ")+fmtSize(pieceLength)
            +" · "+B("عدد القطع: ","pieces: ")+pieces);
          lines.push("Infohash (SHA-1): "+infohash);
          if(root["created by"])lines.push(B("أُنشئ بواسطة: ","Created by: ")
            +bencodeStr(root["created by"]));
          if(root["creation date"])lines.push(B("تاريخ الإنشاء: ","Created: ")
            +new Date(root["creation date"]*1000).toLocaleString());
          if(info.private)lines.push(B("تورنت خاص (private) — بلا تبادل أقران DHT.",
            "Private torrent — no DHT peer exchange."));
          lines.push("");
          lines.push(B("الملفات:","Files:"));
          fileList.slice(0,200).forEach(function(f){
            lines.push("- "+f.path+"  ("+fmtSize(f.size)+")");
          });
          if(fileList.length>200)lines.push("… +"+(fileList.length-200));
          lines.push("");
          lines.push(B("المتعقّبات (Trackers):","Trackers:"));
          trackers.forEach(function(t){lines.push("- "+t);});
          lines.push("");
          lines.push("Magnet: "+magnet);
          var out=F(ws,"out");out.value=lines.join("\n");s.out=out.value;
          showMsg(ws,fileList.length+" "+B("ملفاً","files")+" · "+fmtSize(total),"ok");
        });
      }).catch(function(e){
        showMsg(ws,B("تعذّرت قراءة ملف torrent: ","Could not read torrent: ")
          +(e.message||e),"err");
      });
    });
    onAct(ws,"copy-magnet",function(){if(s._magnet)copyText(s._magnet);});
    onAct(ws,"copy-out",function(){copyText(F(ws,"out").value);});
  }
};
IMPL["gpx-analyzer"]={
  html:function(s){
    return dropHTML("file",".gpx,application/gpx+xml")
      +'<div style="margin-top:14px">'
      +taHTML(s,"text",B("أو الصق محتوى GPX هنا","Or paste GPX content here"),true,
        '<gpx><trk><trkseg><trkpt lat="34.89" lon="35.88"><ele>10</ele><time>2026-12-21T08:00:00Z</time></trkpt></trkseg></trk></gpx>')
      +'</div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="go">'
      +B("حلّل المسار","Analyse track")+'</button></div>'
      +'<div id="gpx-chart"></div><div class="kv" id="gpx-out"></div>'+msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    bindDrop(ws,function(files){
      files[0].text().then(function(txt){F(ws,"text").value=txt;s.text=txt;run();});
    });
    function run(){
      var doc;
      try{doc=parseXml(F(ws,"text").value);}
      catch(e){showMsg(ws,String(e.message||e),"err");return;}
      var pts=[];
      var nodes=doc.getElementsByTagName("trkpt");
      if(!nodes.length)nodes=doc.getElementsByTagName("rtept");
      if(!nodes.length)nodes=doc.getElementsByTagName("wpt");
      for(var i=0;i<nodes.length;i++){
        var n=nodes[i];
        var ele=n.getElementsByTagName("ele")[0];
        var time=n.getElementsByTagName("time")[0];
        pts.push({
          lat:parseFloat(n.getAttribute("lat")),
          lon:parseFloat(n.getAttribute("lon")),
          ele:ele?parseFloat(ele.textContent):null,
          time:time?new Date(time.textContent):null
        });
      }
      pts=pts.filter(function(p){return isFinite(p.lat)&&isFinite(p.lon);});
      if(pts.length<2){
        showMsg(ws,B("نحتاج نقطتين على الأقل في المسار","Need at least two track points"),"err");
        return;
      }
      var dist=0,gain=0,loss=0,maxEle=-1e9,minEle=1e9,maxSpeed=0;
      for(var j=1;j<pts.length;j++){
        var seg=haversineKm(pts[j-1].lat,pts[j-1].lon,pts[j].lat,pts[j].lon);
        dist+=seg;
        if(pts[j].ele!=null&&pts[j-1].ele!=null){
          var dEle=pts[j].ele-pts[j-1].ele;
          if(dEle>0)gain+=dEle;else loss-=dEle;
        }
        if(pts[j].time&&pts[j-1].time){
          var hours=(pts[j].time-pts[j-1].time)/3600000;
          if(hours>0)maxSpeed=Math.max(maxSpeed,seg/hours);
        }
      }
      pts.forEach(function(p){
        if(p.ele!=null){maxEle=Math.max(maxEle,p.ele);minEle=Math.min(minEle,p.ele);}
      });
      var first=pts[0],last=pts[pts.length-1];
      var durationH=first.time&&last.time?(last.time-first.time)/3600000:null;
      var rows=[
        [B("نقاط المسار","Track points"),fmtNum(pts.length,0)],
        [B("المسافة الكلية","Total distance"),fmtNum(dist,2)+" km"],
        [B("صعود الارتفاع","Elevation gain"),fmtNum(gain,0)+" m"],
        [B("نزول الارتفاع","Elevation loss"),fmtNum(loss,0)+" m"],
        [B("أعلى/أدنى ارتفاع","Highest/lowest point"),
          maxEle>-1e8?fmtNum(maxEle,0)+" m / "+fmtNum(minEle,0)+" m":"—"],
        [B("المدة","Duration"),durationH!=null
          ?Math.floor(durationH)+"h "+Math.round((durationH%1)*60)+"m":"—"],
        [B("السرعة المتوسطة","Average speed"),
          durationH?fmtNum(dist/durationH,1)+" km/h":"—"],
        [B("أقصى سرعة لحظية","Max segment speed"),
          maxSpeed?fmtNum(maxSpeed,1)+" km/h":"—"],
        [B("نقطة البداية","Start point"),first.lat.toFixed(5)+", "+first.lon.toFixed(5)],
        [B("نقطة النهاية","End point"),last.lat.toFixed(5)+", "+last.lon.toFixed(5)]
      ];
      $("#gpx-out",ws).innerHTML=rows.map(function(r){
        return '<button type="button" data-copy="'+esc(r[1])+'"><span class="k">'
          +esc(r[0])+'</span><span class="v">'+esc(r[1])+'</span></button>';
      }).join("");
      kvCopyBind(ws);
      var withEle=pts.filter(function(p){return p.ele!=null;});
      if(withEle.length>1&&maxEle>minEle){
        var W=860,H=240,pad=28,step=Math.max(1,Math.floor(withEle.length/300));
        var sampled=withEle.filter(function(_,idx){return idx%step===0;});
        var points=sampled.map(function(p,idx){
          var x=pad+(W-pad*2)*idx/(sampled.length-1);
          var y=H-pad-(H-pad*2)*(p.ele-minEle)/(maxEle-minEle);
          return x.toFixed(1)+","+y.toFixed(1);
        }).join(" ");
        $("#gpx-chart",ws).innerHTML='<svg viewBox="0 0 '+W+" "+H
          +'" style="width:100%;height:auto;background:var(--surface-2);border-radius:14px;margin-top:14px" role="img">'
          +'<polyline fill="none" stroke="#b45309" stroke-width="3" points="'+points+'"/></svg>'
          +'<p class="note">'+B("الملف الجانبي للارتفاع عبر المسار","Elevation profile along the track")+'</p>';
      }else $("#gpx-chart",ws).innerHTML="";
      showMsg(ws,fmtNum(dist,2)+" km · "+pts.length+" "+B("نقطة","points"),"ok");
    }
    onAct(ws,"go",run);
  }
};
/* ---- Utilities ---- */
function moonPhaseInfo(date){
  var synodic=29.53058867;
  var knownNew=Date.UTC(2000,0,6,18,14)/86400000;
  var days=date.getTime()/86400000-knownNew;
  var age=((days%synodic)+synodic)%synodic;
  var illum=(1-Math.cos(2*Math.PI*age/synodic))/2;
  var names=[
    [B("محاق","New moon"),1.84566],[B("هلال متزايد","Waxing crescent"),5.53699],
    [B("تربيع أول","First quarter"),9.22831],[B("أحدب متزايد","Waxing gibbous"),12.91963],
    [B("بدر","Full moon"),16.61096],[B("أحدب متناقص","Waning gibbous"),20.30228],
    [B("تربيع أخير","Last quarter"),23.99361],[B("هلال متناقص","Waning crescent"),27.68493],
    [B("محاق","New moon"),29.53059]
  ];
  var name=names[names.length-1][0];
  for(var i=0;i<names.length;i++)if(age<names[i][1]){name=names[i][0];break;}
  return {age:age,illum:illum,name:name,
    nextNew:new Date(date.getTime()+(synodic-age)*86400000),
    nextFull:new Date(date.getTime()
      +(((synodic/2-age)%synodic+synodic)%synodic)*86400000)};
}
IMPL["moon-phase"]=calcTool(
  function(s){
    var today=new Date().toISOString().slice(0,10);
    return '<div class="field-2">'
      +'<div><label class="flabel" for="f-date">'+B("التاريخ","Date")+'</label>'
      +'<input class="ti" type="date" id="f-date" value="'+(s.date||today)+'"></div>'
      +'<div><label class="flabel">&nbsp;</label><button class="btn" data-tact="today">'
      +B("اليوم","Today")+'</button></div></div>'
      +'<div id="moon-visual" style="display:grid;place-items:center;padding:18px 0"></div>';
  },
  [["mp-name",B("الطور","Phase")],["mp-illum",B("الإضاءة","Illumination")],
   ["mp-age",B("عمر القمر (يوم)","Moon age (days)")],
   ["mp-next",B("البدر القادم","Next full moon")]],
  function(s,ws){
    var dateEl=F(ws,"date");
    var date=dateEl&&dateEl.value?new Date(dateEl.value+"T12:00:00"):new Date();
    var info=moonPhaseInfo(date);
    setTile(ws,"mp-name",info.name);
    setTile(ws,"mp-illum",fmtNum(info.illum*100,1)+"%");
    setTile(ws,"mp-age",fmtNum(info.age,1));
    setTile(ws,"mp-next",info.nextFull.toLocaleDateString());
    var r=70,cx=90,cy=90;
    var k=Math.cos(2*Math.PI*info.age/29.53058867);
    var rx=Math.abs(k)*r;
    var waxing=info.age<14.765;
    var sweepOuter=waxing?1:0;
    var sweepInner=(waxing?(k>0?0:1):(k>0?1:0));
    var d="M "+cx+" "+(cy-r)
      +" A "+r+" "+r+" 0 0 "+sweepOuter+" "+cx+" "+(cy+r)
      +" A "+rx.toFixed(1)+" "+r+" 0 0 "+sweepInner+" "+cx+" "+(cy-r)+" Z";
    var visual=$("#moon-visual",ws);
    if(visual)visual.innerHTML='<svg viewBox="0 0 180 180" style="width:180px;height:180px" role="img">'
      +'<circle cx="90" cy="90" r="70" fill="#23232e"/>'
      +'<path d="'+d+'" fill="#f5c542"/></svg>'
      +'<p class="note">'+B("المحاق القادم: ","Next new moon: ")
      +info.nextNew.toLocaleDateString()+'</p>';
  },
  function(s,ws,update){
    onAct(ws,"today",function(){
      F(ws,"date").value=new Date().toISOString().slice(0,10);
      update();
    });
  }
);
function sunTimes(date,lat,lon,tzOffsetHours){
  var rad=Math.PI/180;
  var start=Date.UTC(date.getFullYear(),0,0);
  var dayOfYear=Math.floor((Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())-start)/86400000);
  var lngHour=lon/15;
  function calc(isSunrise,zenith){
    var t=dayOfYear+(((isSunrise?6:18)-lngHour)/24);
    var M=(0.9856*t)-3.289;
    var L=M+(1.916*Math.sin(M*rad))+(0.020*Math.sin(2*M*rad))+282.634;
    L=((L%360)+360)%360;
    var RA=Math.atan(0.91764*Math.tan(L*rad))/rad;
    RA=((RA%360)+360)%360;
    RA+=(Math.floor(L/90)*90-Math.floor(RA/90)*90);
    RA/=15;
    var sinDec=0.39782*Math.sin(L*rad);
    var cosDec=Math.cos(Math.asin(sinDec));
    var cosH=(Math.cos(zenith*rad)-sinDec*Math.sin(lat*rad))/(cosDec*Math.cos(lat*rad));
    if(cosH>1)return {polar:"night"};
    if(cosH<-1)return {polar:"day"};
    var H=isSunrise?360-Math.acos(cosH)/rad:Math.acos(cosH)/rad;
    H/=15;
    var T=H+RA-(0.06571*t)-6.622;
    var UT=T-lngHour;
    var local=((UT+tzOffsetHours)%24+24)%24;
    return {hours:local};
  }
  return {
    sunrise:calc(true,90.833),sunset:calc(false,90.833),
    dawn:calc(true,96),dusk:calc(false,96),
    noon:calc(true,90.833).hours!=null&&calc(false,90.833).hours!=null
      ?(calc(true,90.833).hours+calc(false,90.833).hours)/2:null
  };
}
function fmtClock(hours){
  if(hours==null||!isFinite(hours))return "—";
  var h=Math.floor(hours),m=Math.round((hours-h)*60);
  if(m===60){h=(h+1)%24;m=0;}
  return String(h).padStart(2,"0")+":"+String(m).padStart(2,"0");
}
var CITY_PRESETS=[
  ["tartous",B("طرطوس","Tartous"),34.89,35.88,3],
  ["damascus",B("دمشق","Damascus"),33.51,36.29,3],
  ["aleppo",B("حلب","Aleppo"),36.20,37.13,3],
  ["beirut",B("بيروت","Beirut"),33.89,35.50,3],
  ["cairo",B("القاهرة","Cairo"),30.04,31.24,2],
  ["riyadh",B("الرياض","Riyadh"),24.71,46.68,3],
  ["dubai",B("دبي","Dubai"),25.20,55.27,4],
  ["istanbul",B("إسطنبول","Istanbul"),41.01,28.98,3],
  ["berlin",B("برلين","Berlin"),52.52,13.40,1],
  ["london",B("لندن","London"),51.51,-0.13,0]
];
function cityPresetHTML(s,key){
  return selectHTML(s,key,B("مدينة جاهزة","Preset city"),
    CITY_PRESETS.map(function(c){return [c[0],c[1]];}));
}
IMPL["sunrise-sunset"]=calcTool(
  function(s){
    var today=new Date().toISOString().slice(0,10);
    return '<div class="field-3">'
      +cityPresetHTML(s,"city")
      +'<div><label class="flabel" for="f-date">'+B("التاريخ","Date")+'</label>'
      +'<input class="ti" type="date" id="f-date" value="'+(s.date||today)+'"></div>'
      +numHTML(s,"tz",B("فرق التوقيت عن UTC (ساعات)","UTC offset (hours)"),3,"0.5")
      +numHTML(s,"lat",B("خط العرض","Latitude"),34.89,"any")
      +numHTML(s,"lon",B("خط الطول","Longitude"),35.88,"any")
      +'</div>';
  },
  [["ss-rise",B("الشروق","Sunrise")],["ss-set",B("الغروب","Sunset")],
   ["ss-noon",B("الظهر الشمسي","Solar noon")],["ss-len",B("طول النهار","Day length")],
   ["ss-dawn",B("الفجر المدني","Civil dawn")],["ss-dusk",B("الغسق المدني","Civil dusk")]],
  function(s,ws){
    var lat=numVal(ws,"lat"),lon=numVal(ws,"lon"),tz=numVal(ws,"tz");
    if(lat==null||lon==null||Math.abs(lat)>90||Math.abs(lon)>180){
      showMsg(ws,B("أدخل إحداثيات صالحة: العرض بين -90 و90 والطول بين -180 و180",
        "Enter valid coordinates: latitude -90..90, longitude -180..180"),"err");
      return;
    }
    var dateEl=F(ws,"date");
    var date=dateEl&&dateEl.value?new Date(dateEl.value+"T12:00:00"):new Date();
    var res=sunTimes(date,lat,lon,tz||0);
    if(res.sunrise.polar){
      showMsg(ws,res.sunrise.polar==="day"
        ?B("شمس منتصف الليل: لا تغرب الشمس في هذا اليوم هنا",
          "Midnight sun: the sun does not set here on this day")
        :B("ليل قطبي: لا تشرق الشمس في هذا اليوم هنا",
          "Polar night: the sun does not rise here on this day"),"err");
      ["ss-rise","ss-set","ss-noon","ss-len","ss-dawn","ss-dusk"].forEach(function(id){
        setTile(ws,id,"—");});
      return;
    }
    showMsg(ws,"","");
    setTile(ws,"ss-rise",fmtClock(res.sunrise.hours));
    setTile(ws,"ss-set",fmtClock(res.sunset.hours));
    setTile(ws,"ss-noon",fmtClock(res.noon));
    var len=res.sunset.hours-res.sunrise.hours;
    if(len<0)len+=24;
    setTile(ws,"ss-len",Math.floor(len)+"h "+Math.round((len%1)*60)+"m");
    setTile(ws,"ss-dawn",fmtClock(res.dawn.hours));
    setTile(ws,"ss-dusk",fmtClock(res.dusk.hours));
  },
  function(s,ws,update){
    F(ws,"city").addEventListener("change",function(){
      var c=CITY_PRESETS.filter(function(x){return x[0]===F(ws,"city").value;})[0];
      if(!c)return;
      F(ws,"lat").value=c[2];F(ws,"lon").value=c[3];F(ws,"tz").value=c[4];
      update();
    });
  }
);
function qiblaInfo(lat,lon){
  var kaabaLat=21.4225,kaabaLon=39.8262,rad=Math.PI/180;
  var dLon=(kaabaLon-lon)*rad;
  var y=Math.sin(dLon);
  var x=Math.cos(lat*rad)*Math.tan(kaabaLat*rad)-Math.sin(lat*rad)*Math.cos(dLon);
  var bearing=(Math.atan2(y,x)/rad+360)%360;
  return {bearing:bearing,distanceKm:haversineKm(lat,lon,kaabaLat,kaabaLon)};
}
IMPL["qibla-direction"]=calcTool(
  function(s){
    return '<div class="field-3">'
      +cityPresetHTML(s,"city")
      +numHTML(s,"lat",B("خط العرض","Latitude"),34.89,"any")
      +numHTML(s,"lon",B("خط الطول","Longitude"),35.88,"any")
      +'</div>'
      +'<div class="btn-row"><button class="btn" data-tact="geo">'
      +B("استخدم موقعي الحالي","Use my current location")+'</button></div>'
      +'<div id="qibla-visual" style="display:grid;place-items:center;padding:14px 0"></div>';
  },
  [["qb-deg",B("اتجاه القبلة","Qibla bearing")],
   ["qb-compass",B("الاتجاه التقريبي","Compass point")],
   ["qb-dist",B("المسافة إلى الكعبة","Distance to Kaaba")]], 
  function(s,ws){
    var lat=numVal(ws,"lat"),lon=numVal(ws,"lon");
    if(lat==null||lon==null||Math.abs(lat)>90||Math.abs(lon)>180){
      showMsg(ws,B("أدخل إحداثيات صالحة","Enter valid coordinates"),"err");
      return;
    }
    showMsg(ws,"","");
    var info=qiblaInfo(lat,lon);
    var pointsAr=["شمال","شمال شرقي","شرق","جنوب شرقي","جنوب","جنوب غربي","غرب","شمال غربي"];
    var pointsEn=["North","North-east","East","South-east","South","South-west","West","North-west"];
    var idx=Math.round(info.bearing/45)%8;
    setTile(ws,"qb-deg",fmtNum(info.bearing,1)+"°");
    setTile(ws,"qb-compass",state.lang==="ar"?pointsAr[idx]:pointsEn[idx]);
    setTile(ws,"qb-dist",fmtNum(info.distanceKm,0)+" km");
    var visual=$("#qibla-visual",ws);
    if(visual){
      var rad=(info.bearing-90)*Math.PI/180;
      var x2=100+78*Math.cos(rad),y2=100+78*Math.sin(rad);
      visual.innerHTML='<svg viewBox="0 0 200 200" style="width:200px;height:200px" role="img">'
        +'<circle cx="100" cy="100" r="88" fill="none" stroke="var(--border)" stroke-width="2"/>'
        +'<text x="100" y="24" text-anchor="middle" font-weight="800" fill="var(--muted)">N</text>'
        +'<text x="182" y="106" text-anchor="middle" font-weight="800" fill="var(--muted)">E</text>'
        +'<text x="100" y="192" text-anchor="middle" font-weight="800" fill="var(--muted)">S</text>'
        +'<text x="18" y="106" text-anchor="middle" font-weight="800" fill="var(--muted)">W</text>'
        +'<line x1="100" y1="100" x2="'+x2.toFixed(1)+'" y2="'+y2.toFixed(1)
        +'" stroke="#0d9488" stroke-width="5" stroke-linecap="round"/>'
        +'<circle cx="'+x2.toFixed(1)+'" cy="'+y2.toFixed(1)+'" r="9" fill="#0d9488"/>'
        +'<circle cx="100" cy="100" r="6" fill="var(--ink)"/></svg>';
    }
  },
  function(s,ws,update){
    F(ws,"city").addEventListener("change",function(){
      var c=CITY_PRESETS.filter(function(x){return x[0]===F(ws,"city").value;})[0];
      if(!c)return;
      F(ws,"lat").value=c[2];F(ws,"lon").value=c[3];
      update();
    });
    onAct(ws,"geo",function(){
      if(!navigator.geolocation){
        showMsg(ws,B("المتصفح لا يدعم تحديد الموقع","Geolocation is not supported here"),"err");
        return;
      }
      showMsg(ws,B("جارٍ تحديد موقعك…","Locating you…"),"ok");
      navigator.geolocation.getCurrentPosition(function(pos){
        F(ws,"lat").value=pos.coords.latitude.toFixed(5);
        F(ws,"lon").value=pos.coords.longitude.toFixed(5);
        update();
      },function(){
        showMsg(ws,B("رُفض إذن الموقع أو تعذّر تحديده",
          "Location permission denied or unavailable"),"err");
      });
    });
  }
);
IMPL["paint-calculator"]=calcTool(
  calcFields([
    ["len",BL("طول الغرفة (م)","Room length (m)"),4,"any"],
    ["wid",BL("عرض الغرفة (م)","Room width (m)"),3.5,"any"],
    ["hei",BL("ارتفاع الجدران (م)","Wall height (m)"),2.8,"any"],
    ["doors",BL("عدد الأبواب","Doors"),1,"1"],
    ["windows",BL("عدد النوافذ","Windows"),2,"1"],
    ["coats",BL("عدد الطبقات","Coats"),2,"1"],
    ["coverage",BL("تغطية اللتر (م²)","Coverage per litre (m²)"),10,"any"],
    ["waste",BL("هامش هدر ٪","Waste margin %"),10,"1"]
  ]),
  [["pc-area",B("مساحة الجدران الصافية","Net wall area")],
   ["pc-litres",B("الدهان المطلوب","Paint needed")],
   ["pc-cans",B("علب مقترحة","Suggested cans")],
   ["pc-ceil",B("دهان السقف إضافياً","Ceiling paint extra")]],
  function(s,ws){
    var len=numOf(s,"len")||0,wid=numOf(s,"wid")||0,hei=numOf(s,"hei")||0;
    var doors=Math.max(0,numOf(s,"doors")||0),windows=Math.max(0,numOf(s,"windows")||0);
    var coats=Math.max(1,numOf(s,"coats")||1);
    var coverage=Math.max(1,numOf(s,"coverage")||10);
    var waste=Math.max(0,numOf(s,"waste")||0)/100;
    var gross=2*(len+wid)*hei;
    var openings=doors*2.0+windows*1.5;
    var net=Math.max(0,gross-openings);
    var litres=net*coats/coverage*(1+waste);
    var ceilLitres=len*wid*coats/coverage*(1+waste);
    var sizes=[10,5,2.5,1],remaining=litres,cans=[];
    sizes.forEach(function(size){
      var n=Math.floor(remaining/size);
      if(n>0){cans.push(n+"×"+size+"L");remaining-=n*size;}
    });
    if(remaining>0.05)cans.push("1×1L");
    setTile(ws,"pc-area",fmtNum(net,1)+" m²");
    setTile(ws,"pc-litres",fmtNum(litres,1)+" L");
    setTile(ws,"pc-cans",cans.join(" + ")||"—");
    setTile(ws,"pc-ceil",fmtNum(ceilLitres,1)+" L");
    showMsg(ws,openings>gross&&gross>0
      ?B("فتحات الأبواب والنوافذ أكبر من الجدران — راجع الأبعاد",
        "Doors and windows exceed the wall area — check dimensions"):"",openings>gross&&gross>0?"err":"");
  }
);

var ELEMENTS=[
[1,"H","Hydrogen","هيدروجين",1.008,"nonmetal"],[2,"He","Helium","هيليوم",4.003,"noble"],
[3,"Li","Lithium","ليثيوم",6.94,"alkali"],[4,"Be","Beryllium","بيريليوم",9.012,"alkearth"],
[5,"B","Boron","بورون",10.81,"metalloid"],[6,"C","Carbon","كربون",12.011,"nonmetal"],
[7,"N","Nitrogen","نيتروجين",14.007,"nonmetal"],[8,"O","Oxygen","أكسجين",15.999,"nonmetal"],
[9,"F","Fluorine","فلور",18.998,"halogen"],[10,"Ne","Neon","نيون",20.180,"noble"],
[11,"Na","Sodium","صوديوم",22.990,"alkali"],[12,"Mg","Magnesium","مغنيسيوم",24.305,"alkearth"],
[13,"Al","Aluminium","ألمنيوم",26.982,"post"],[14,"Si","Silicon","سيليكون",28.085,"metalloid"],
[15,"P","Phosphorus","فوسفور",30.974,"nonmetal"],[16,"S","Sulfur","كبريت",32.06,"nonmetal"],
[17,"Cl","Chlorine","كلور",35.45,"halogen"],[18,"Ar","Argon","أرغون",39.948,"noble"],
[19,"K","Potassium","بوتاسيوم",39.098,"alkali"],[20,"Ca","Calcium","كالسيوم",40.078,"alkearth"],
[21,"Sc","Scandium","سكانديوم",44.956,"transition"],[22,"Ti","Titanium","تيتانيوم",47.867,"transition"],
[23,"V","Vanadium","فاناديوم",50.942,"transition"],[24,"Cr","Chromium","كروم",51.996,"transition"],
[25,"Mn","Manganese","منغنيز",54.938,"transition"],[26,"Fe","Iron","حديد",55.845,"transition"],
[27,"Co","Cobalt","كوبالت",58.933,"transition"],[28,"Ni","Nickel","نيكل",58.693,"transition"],
[29,"Cu","Copper","نحاس",63.546,"transition"],[30,"Zn","Zinc","زنك",65.38,"transition"],
[31,"Ga","Gallium","غاليوم",69.723,"post"],[32,"Ge","Germanium","جرمانيوم",72.630,"metalloid"],
[33,"As","Arsenic","زرنيخ",74.922,"metalloid"],[34,"Se","Selenium","سيلينيوم",78.971,"nonmetal"],
[35,"Br","Bromine","بروم",79.904,"halogen"],[36,"Kr","Krypton","كريبتون",83.798,"noble"],
[37,"Rb","Rubidium","روبيديوم",85.468,"alkali"],[38,"Sr","Strontium","سترونتيوم",87.62,"alkearth"],
[39,"Y","Yttrium","إيتريوم",88.906,"transition"],[40,"Zr","Zirconium","زركونيوم",91.224,"transition"],
[41,"Nb","Niobium","نيوبيوم",92.906,"transition"],[42,"Mo","Molybdenum","موليبدينوم",95.95,"transition"],
[43,"Tc","Technetium","تكنيشيوم",98,"transition"],[44,"Ru","Ruthenium","روثينيوم",101.07,"transition"],
[45,"Rh","Rhodium","روديوم",102.91,"transition"],[46,"Pd","Palladium","بلاديوم",106.42,"transition"],
[47,"Ag","Silver","فضة",107.87,"transition"],[48,"Cd","Cadmium","كادميوم",112.41,"transition"],
[49,"In","Indium","إنديوم",114.82,"post"],[50,"Sn","Tin","قصدير",118.71,"post"],
[51,"Sb","Antimony","أنتيمون",121.76,"metalloid"],[52,"Te","Tellurium","تيلوريوم",127.60,"metalloid"],
[53,"I","Iodine","يود",126.90,"halogen"],[54,"Xe","Xenon","زينون",131.29,"noble"],
[55,"Cs","Caesium","سيزيوم",132.91,"alkali"],[56,"Ba","Barium","باريوم",137.33,"alkearth"],
[57,"La","Lanthanum","لانثانوم",138.91,"lanthanide"],[58,"Ce","Cerium","سيريوم",140.12,"lanthanide"],
[59,"Pr","Praseodymium","براسيوديميوم",140.91,"lanthanide"],[60,"Nd","Neodymium","نيوديميوم",144.24,"lanthanide"],
[61,"Pm","Promethium","بروميثيوم",145,"lanthanide"],[62,"Sm","Samarium","ساماريوم",150.36,"lanthanide"],
[63,"Eu","Europium","يوروبيوم",151.96,"lanthanide"],[64,"Gd","Gadolinium","غادولينيوم",157.25,"lanthanide"],
[65,"Tb","Terbium","تيربيوم",158.93,"lanthanide"],[66,"Dy","Dysprosium","ديسبروسيوم",162.50,"lanthanide"],
[67,"Ho","Holmium","هولميوم",164.93,"lanthanide"],[68,"Er","Erbium","إربيوم",167.26,"lanthanide"],
[69,"Tm","Thulium","ثوليوم",168.93,"lanthanide"],[70,"Yb","Ytterbium","إيتربيوم",173.05,"lanthanide"],
[71,"Lu","Lutetium","لوتيشيوم",174.97,"lanthanide"],[72,"Hf","Hafnium","هافنيوم",178.49,"transition"],
[73,"Ta","Tantalum","تنتالوم",180.95,"transition"],[74,"W","Tungsten","تنغستن",183.84,"transition"],
[75,"Re","Rhenium","رينيوم",186.21,"transition"],[76,"Os","Osmium","أوزميوم",190.23,"transition"],
[77,"Ir","Iridium","إيريديوم",192.22,"transition"],[78,"Pt","Platinum","بلاتين",195.08,"transition"],
[79,"Au","Gold","ذهب",196.97,"transition"],[80,"Hg","Mercury","زئبق",200.59,"transition"],
[81,"Tl","Thallium","ثاليوم",204.38,"post"],[82,"Pb","Lead","رصاص",207.2,"post"],
[83,"Bi","Bismuth","بزموت",208.98,"post"],[84,"Po","Polonium","بولونيوم",209,"post"],
[85,"At","Astatine","أستاتين",210,"halogen"],[86,"Rn","Radon","رادون",222,"noble"],
[87,"Fr","Francium","فرانسيوم",223,"alkali"],[88,"Ra","Radium","راديوم",226,"alkearth"],
[89,"Ac","Actinium","أكتينيوم",227,"actinide"],[90,"Th","Thorium","ثوريوم",232.04,"actinide"],
[91,"Pa","Protactinium","بروتكتينيوم",231.04,"actinide"],[92,"U","Uranium","يورانيوم",238.03,"actinide"],
[93,"Np","Neptunium","نبتونيوم",237,"actinide"],[94,"Pu","Plutonium","بلوتونيوم",244,"actinide"],
[95,"Am","Americium","أمريسيوم",243,"actinide"],[96,"Cm","Curium","كوريوم",247,"actinide"],
[97,"Bk","Berkelium","بركيليوم",247,"actinide"],[98,"Cf","Californium","كاليفورنيوم",251,"actinide"],
[99,"Es","Einsteinium","آينشتاينيوم",252,"actinide"],[100,"Fm","Fermium","فيرميوم",257,"actinide"],
[101,"Md","Mendelevium","مندليفيوم",258,"actinide"],[102,"No","Nobelium","نوبليوم",259,"actinide"],
[103,"Lr","Lawrencium","لورنسيوم",266,"actinide"],[104,"Rf","Rutherfordium","رذرفورديوم",267,"transition"],
[105,"Db","Dubnium","دوبنيوم",268,"transition"],[106,"Sg","Seaborgium","سيبورغيوم",269,"transition"],
[107,"Bh","Bohrium","بوريوم",270,"transition"],[108,"Hs","Hassium","هاسيوم",277,"transition"],
[109,"Mt","Meitnerium","مايتنريوم",278,"unknown"],[110,"Ds","Darmstadtium","دارمشتاتيوم",281,"unknown"],
[111,"Rg","Roentgenium","رونتغينيوم",282,"unknown"],[112,"Cn","Copernicium","كوبرنيسيوم",285,"transition"],
[113,"Nh","Nihonium","نيهونيوم",286,"unknown"],[114,"Fl","Flerovium","فليروفيوم",289,"post"],
[115,"Mc","Moscovium","موسكوفيوم",290,"unknown"],[116,"Lv","Livermorium","ليفرموريوم",293,"unknown"],
[117,"Ts","Tennessine","تينيسين",294,"halogen"],[118,"Og","Oganesson","أوغانيسون",294,"noble"]
];
function elementPosition(n){
  if(n===1)return [1,1];
  if(n===2)return [1,18];
  if(n<=4)return [2,n-2];
  if(n<=10)return [2,n+8];
  if(n<=12)return [3,n-10];
  if(n<=18)return [3,n];
  if(n<=36)return [4,n-18];
  if(n<=54)return [5,n-36];
  if(n<=56)return [6,n-54];
  if(n>=57&&n<=71)return [8,n-54];
  if(n<=86)return [6,n-68];
  if(n<=88)return [7,n-86];
  if(n>=89&&n<=103)return [9,n-86];
  return [7,n-100];
}
IMPL["periodic-table"]={
  html:function(s){
    var cats=[["all",B("كل التصنيفات","All categories")],
      ["alkali",B("فلزات قلوية","Alkali metals")],
      ["alkearth",B("فلزات قلوية ترابية","Alkaline earth")],
      ["transition",B("فلزات انتقالية","Transition metals")],
      ["post",B("فلزات بعد انتقالية","Post-transition")],
      ["metalloid",B("أشباه فلزات","Metalloids")],
      ["nonmetal",B("لافلزات","Nonmetals")],
      ["halogen",B("هالوجينات","Halogens")],
      ["noble",B("غازات نبيلة","Noble gases")],
      ["lanthanide",B("لانثانيدات","Lanthanides")],
      ["actinide",B("أكتينيدات","Actinides")]];
    return '<div class="field-2">'
      +textHTML(s,"q",B("ابحث بالاسم أو الرمز أو الرقم","Search name, symbol or number"),"",true)
      +selectHTML(s,"cat",B("التصنيف","Category"),cats)
      +'</div>'
      +'<div id="pt-grid" style="margin-top:16px"></div>'
      +'<div class="kv" id="pt-detail"></div>'+msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    var COLORS={alkali:"#f43f5e",alkearth:"#f97316",transition:"#eab308",
      post:"#84cc16",metalloid:"#14b8a6",nonmetal:"#3b82f6",halogen:"#8b5cf6",
      noble:"#ec4899",lanthanide:"#06b6d4",actinide:"#6366f1",unknown:"#9ca3af"};
    var CAT_NAMES={alkali:B("فلز قلوي","Alkali metal"),alkearth:B("فلز قلوي ترابي","Alkaline earth metal"),
      transition:B("فلز انتقالي","Transition metal"),post:B("فلز بعد انتقالي","Post-transition metal"),
      metalloid:B("شبه فلز","Metalloid"),nonmetal:B("لافلز","Nonmetal"),
      halogen:B("هالوجين","Halogen"),noble:B("غاز نبيل","Noble gas"),
      lanthanide:B("لانثانيد","Lanthanide"),actinide:B("أكتينيد","Actinide"),
      unknown:B("خصائص غير مؤكدة","Unknown properties")};
    function showDetail(el){
      var pos=elementPosition(el[0]);
      var rows=[
        [B("العنصر","Element"),el[1]+" — "+(state.lang==="ar"?el[3]+" ("+el[2]+")":el[2])],
        [B("العدد الذري","Atomic number"),String(el[0])],
        [B("الكتلة الذرية","Atomic mass"),el[4]+" u"],
        [B("التصنيف","Category"),CAT_NAMES[el[5]]],
        [B("الدورة / المجموعة","Period / group"),
          (pos[0]>7?(pos[0]-2)+" (f)":pos[0])+" / "+pos[1]],
        [B("البروتونات / الإلكترونات","Protons / electrons"),el[0]+" / "+el[0]],
        [B("النيوترونات (أشهر نظير)","Neutrons (common isotope)"),
          String(Math.round(el[4])-el[0])]
      ];
      $("#pt-detail",ws).innerHTML=rows.map(function(r){
        return '<button type="button" data-copy="'+esc(r[1])+'"><span class="k">'
          +esc(r[0])+'</span><span class="v" style="direction:inherit">'
          +esc(r[1])+'</span></button>';
      }).join("");
      kvCopyBind(ws);
    }
    function render(){
      var q=(F(ws,"q").value||"").trim().toLowerCase();
      var cat=F(ws,"cat").value;
      var cells={};
      var shown=0;
      ELEMENTS.forEach(function(el){
        var matchQ=!q||el[1].toLowerCase()===q
          ||el[2].toLowerCase().indexOf(q)>=0
          ||el[3].indexOf(F(ws,"q").value.trim())>=0
          ||String(el[0])===q;
        var matchC=cat==="all"||el[5]===cat;
        var pos=elementPosition(el[0]);
        var active=matchQ&&matchC;
        if(active)shown++;
        cells[pos[0]+"-"+pos[1]]='<button type="button" data-el="'+el[0]
          +'" title="'+esc(el[2])+'" style="grid-row:'+pos[0]+';grid-column:'+pos[1]
          +';border:0;border-radius:6px;padding:4px 1px;min-height:44px;cursor:pointer;'
          +"background:"+COLORS[el[5]]+";color:#fff;opacity:"+(active?1:0.14)
          +';font-weight:800;font-size:.82rem;line-height:1.15">'
          +'<span style="display:block;font-size:.58rem;font-weight:600">'+el[0]+'</span>'
          +el[1]+'</button>';
      });
      var html='<div style="display:grid;grid-template-columns:repeat(18,1fr);gap:3px" dir="ltr">';
      for(var r=1;r<=9;r++)for(var c=1;c<=18;c++)
        html+=cells[r+"-"+c]||'<span style="grid-row:'+r+';grid-column:'+c+'"></span>';
      html+="</div>";
      $("#pt-grid",ws).innerHTML=html;
      $all("[data-el]",ws).forEach(function(b){
        b.addEventListener("click",function(){
          var n=parseInt(b.getAttribute("data-el"),10);
          var el=ELEMENTS.filter(function(e){return e[0]===n;})[0];
          if(el)showDetail(el);
        });
      });
      showMsg(ws,shown+" "+B("عنصراً ظاهراً — اضغط أي عنصر لتفاصيله",
        "elements highlighted — tap any element for details"),"ok");
    }
    F(ws,"q").addEventListener("input",render);
    F(ws,"cat").addEventListener("change",render);
    render();
    showDetail(ELEMENTS[25]); /* iron */
  }
};

/* ---- Business ---- */
IMPL["cap-table"]={
  html:function(s){
    return taHTML(s,"holders",B("المساهمون الحاليون — الاسم، الأسهم في كل سطر",
        "Current shareholders — name, shares per line"),true,
        B("عبدو، 600000\nشريك، 400000","Founder A, 600000\nFounder B, 400000"))
      +'<div class="field-3" style="margin-top:16px">'
      +numHTML(s,"investment",B("مبلغ الاستثمار الجديد","New investment amount"),500000,"any")
      +numHTML(s,"premoney",B("التقييم قبل الاستثمار","Pre-money valuation"),2000000,"any")
      +numHTML(s,"pool",B("مجمع خيارات موظفين جديد ٪ (من بعد الجولة)","New option pool % (post-round)"),10,"any")
      +'</div>'
      +'<div style="margin-top:14px">'+taHTML(s,"out",B("جدول الملكية بعد الجولة","Ownership after the round"),true)+'</div>'
      +tilesHTML([["ct-price",B("سعر السهم","Price per share")],
        ["ct-new",B("أسهم المستثمر الجديدة","Investor new shares")],
        ["ct-post",B("التقييم بعد الاستثمار","Post-money valuation")]],"c3")
      +'<div class="btn-row"><button class="btn primary" data-tact="go">'
      +B("احسب التخفيف","Calculate dilution")+'</button>'
      +'<button class="btn" data-tact="dl-csv">'+ICONS.download+'CSV</button></div>'
      +msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function run(){
      var holders=[];
      F(ws,"holders").value.split(/\r?\n/).forEach(function(line){
        var parts=line.split(/[,،\t]/).map(function(p){return p.trim();});
        if(parts.length<2)return;
        var shares=parseFloat(parts[parts.length-1].replace(/[^\d.]/g,""));
        var name=parts.slice(0,-1).join(" ");
        if(name&&shares>0)holders.push({name:name,shares:shares});
      });
      if(!holders.length){
        showMsg(ws,B("أدخل مساهماً واحداً على الأقل بصيغة: الاسم، الأسهم",
          "Enter at least one shareholder as: name, shares"),"err");
        return;
      }
      var investment=numVal(ws,"investment")||0;
      var pre=numVal(ws,"premoney")||0;
      var poolPct=Math.max(0,Math.min(90,numVal(ws,"pool")||0))/100;
      if(investment<=0||pre<=0){
        showMsg(ws,B("أدخل مبلغ الاستثمار والتقييم قبل الاستثمار",
          "Enter the investment amount and pre-money valuation"),"err");
        return;
      }
      var existing=holders.reduce(function(a,h){return a+h.shares;},0);
      /* pool is created pre-money: price based on existing + pool shares */
      var poolShares=0;
      /* total post = existing + pool + investorShares;
         pool = poolPct * total; investorShares = investment/price;
         price = pre / (existing + pool) — solved by iteration below */
      var investorShares,price;
      if(poolPct>0){
        /* total = (existing + investment/pre*(existing+pool)) / (1-poolPct) ... iterate */
        poolShares=existing*poolPct/(1-poolPct);
        for(var i=0;i<60;i++){
          price=pre/(existing+poolShares);
          investorShares=investment/price;
          var total=existing+poolShares+investorShares;
          var newPool=poolPct*total;
          if(Math.abs(newPool-poolShares)<0.01){poolShares=newPool;break;}
          poolShares=newPool;
        }
        price=pre/(existing+poolShares);
        investorShares=investment/price;
      }else{
        poolShares=0;
        price=pre/existing;
        investorShares=investment/price;
      }
      var totalPost=existing+poolShares+investorShares;
      var rows=holders.map(function(h){
        return {name:h.name,shares:h.shares,
          before:100*h.shares/existing,after:100*h.shares/totalPost};
      });
      if(poolShares>0)rows.push({name:B("مجمع خيارات الموظفين","Option pool"),
        shares:poolShares,before:0,after:100*poolShares/totalPost});
      rows.push({name:B("المستثمر الجديد","New investor"),shares:investorShares,
        before:0,after:100*investorShares/totalPost});
      var lines=[B("المساهم","Shareholder")+" | "+B("الأسهم","Shares")+" | "
        +B("قبل ٪","Before %")+" | "+B("بعد ٪","After %")];
      rows.forEach(function(r){
        lines.push(r.name+" | "+fmtNum(Math.round(r.shares),0)
          +" | "+fmtNum(r.before,2)+"% | "+fmtNum(r.after,2)+"%");
      });
      lines.push(B("المجموع","Total")+" | "+fmtNum(Math.round(totalPost),0)
        +" | 100% | 100%");
      var out=F(ws,"out");out.value=lines.join("\n");s.out=out.value;
      s._csv=rowsToCSV([[B("المساهم","Shareholder"),B("الأسهم","Shares"),
        B("قبل ٪","Before %"),B("بعد ٪","After %")]].concat(rows.map(function(r){
        return [r.name,Math.round(r.shares),r.before.toFixed(2),r.after.toFixed(2)];
      })));
      setTile(ws,"ct-price",fmtNum(price,4));
      setTile(ws,"ct-new",fmtNum(Math.round(investorShares),0));
      setTile(ws,"ct-post",fmtNum(pre+investment,0));
      showMsg(ws,B("حصة المستثمر بعد الجولة: ","Investor stake after the round: ")
        +fmtNum(100*investorShares/totalPost,2)+"%","ok");
    }
    onAct(ws,"go",run);
    onAct(ws,"dl-csv",function(){
      if(s._csv)downloadText(s._csv,"utilix-cap-table.csv");
    });
    run();
  }
};
IMPL["zakat-calculator"]=calcTool(
  function(s){
    return '<div class="field-3">'
      +numHTML(s,"cash",B("النقد والحسابات","Cash and bank accounts"),0,"any")
      +numHTML(s,"goldG",B("الذهب (غرام)","Gold (grams)"),0,"any")
      +numHTML(s,"goldPrice",B("سعر غرام الذهب","Gold price per gram"),60,"any")
      +numHTML(s,"silverG",B("الفضة (غرام)","Silver (grams)"),0,"any")
      +numHTML(s,"silverPrice",B("سعر غرام الفضة","Silver price per gram"),0.8,"any")
      +numHTML(s,"goods",B("بضاعة التجارة (بسعر السوق)","Trade goods (market value)"),0,"any")
      +numHTML(s,"receivables",B("ديون لك عند الناس (مرجوّة)","Receivables owed to you"),0,"any")
      +numHTML(s,"debts",B("ديون عليك تُخصم","Debts you owe (deducted)"),0,"any")
      +selectHTML(s,"basis",B("أساس النصاب","Nisab basis"),
        [["gold",B("الذهب — 85 غراماً","Gold — 85 grams")],
         ["silver",B("الفضة — 595 غراماً","Silver — 595 grams")]])
      +'</div><div class="opt-row">'
      +optHTML(s,"hawl",B("مرّ حول كامل (سنة قمرية) على المال","A full lunar year (hawl) has passed"),true)
      +'</div>';
  },
  [["zk-total",B("المال الزكوي","Zakatable wealth")],
   ["zk-nisab",B("النصاب","Nisab threshold")],
   ["zk-due",B("الزكاة المستحقة 2.5٪","Zakat due 2.5%")]],
  function(s,ws){
    var cash=numOf(s,"cash")||0;
    var gold=(numOf(s,"goldG")||0)*(numOf(s,"goldPrice")||0);
    var silver=(numOf(s,"silverG")||0)*(numOf(s,"silverPrice")||0);
    var goods=numOf(s,"goods")||0,recv=numOf(s,"receivables")||0;
    var debts=numOf(s,"debts")||0;
    var total=Math.max(0,cash+gold+silver+goods+recv-debts);
    var basis=F(ws,"basis").value;
    var nisab=basis==="silver"?595*(numOf(s,"silverPrice")||0)
      :85*(numOf(s,"goldPrice")||0);
    var due=total>=nisab&&nisab>0?total*0.025:0;
    setTile(ws,"zk-total",fmtNum(total,2));
    setTile(ws,"zk-nisab",fmtNum(nisab,2));
    setTile(ws,"zk-due",fmtNum(due,2));
    if(total<=0)showMsg(ws,B("أدخل أموالك لحساب الزكاة","Enter your wealth to calculate zakat"),"");
    else if(nisab<=0)showMsg(ws,B("أدخل سعر الغرام لحساب النصاب","Enter the gram price to compute nisab"),"err");
    else if(total<nisab)showMsg(ws,B("مالك دون النصاب — لا زكاة مستحقة حالياً",
      "Your wealth is below nisab — no zakat due currently"),"ok");
    else if(!s.hawl&&s.hawl!==undefined&&s.hawl===false)
      showMsg(ws,B("بلغت النصاب، لكن الزكاة تستحق بعد مرور حول كامل على المال",
        "Nisab reached, but zakat is due after a full lunar year"),"ok");
    else showMsg(ws,B("بلغت النصاب ومرّ الحول — الزكاة 2.5٪ من مالك الزكوي",
      "Nisab reached and hawl passed — zakat is 2.5% of your zakatable wealth"),"ok");
  }
);
IMPL["shipping-volumetric"]=calcTool(
  function(s){
    return '<div class="field-3">'
      +numHTML(s,"len",B("الطول (سم)","Length (cm)"),40,"any")
      +numHTML(s,"wid",B("العرض (سم)","Width (cm)"),30,"any")
      +numHTML(s,"hei",B("الارتفاع (سم)","Height (cm)"),20,"any")
      +numHTML(s,"actual",B("الوزن الفعلي (كغ)","Actual weight (kg)"),3,"any")
      +selectHTML(s,"divisor",B("معامل القسمة الحجمي","Volumetric divisor"),
        [["5000",B("5000 — شحن جوي شائع","5000 — common air freight")],
         ["4000",B("4000 — بعض شركات الطرود","4000 — some couriers")],
         ["6000",B("6000 — شحن بحري/بري","6000 — sea/land freight")]])
      +numHTML(s,"qty",B("عدد الطرود","Parcels"),1,"1")
      +numHTML(s,"rate",B("السعر لكل كغ محاسَب","Rate per chargeable kg"),8,"any")
      +numHTML(s,"fuel",B("رسوم وقود إضافية ٪","Fuel surcharge %"),15,"any")
      +numHTML(s,"fixed",B("رسوم ثابتة للشحنة","Fixed shipment fee"),0,"any")
      +'</div>';
  },
  [["sv-vol",B("الوزن الحجمي للطرد","Volumetric weight / parcel")],
   ["sv-charge",B("الوزن المحاسَب الكلي","Total chargeable weight")],
   ["sv-cost",B("كلفة الشحن الكلية","Total shipping cost")],
   ["sv-basis",B("أساس الحساب","Billing basis")]],
  function(s,ws){
    var len=numOf(s,"len")||0,wid=numOf(s,"wid")||0,hei=numOf(s,"hei")||0;
    var actual=numOf(s,"actual")||0;
    var divisor=parseFloat(F(ws,"divisor").value)||5000;
    var qty=Math.max(1,Math.round(numOf(s,"qty")||1));
    var rate=numOf(s,"rate")||0,fuel=(numOf(s,"fuel")||0)/100;
    var fixed=numOf(s,"fixed")||0;
    var volumetric=len*wid*hei/divisor;
    var perParcel=Math.max(actual,volumetric);
    var rounded=Math.ceil(perParcel*2)/2;
    var totalWeight=rounded*qty;
    var cost=totalWeight*rate*(1+fuel)+fixed;
    setTile(ws,"sv-vol",fmtNum(volumetric,2)+" kg");
    setTile(ws,"sv-charge",fmtNum(totalWeight,1)+" kg");
    setTile(ws,"sv-cost",fmtNum(cost,2));
    setTile(ws,"sv-basis",volumetric>actual
      ?B("الوزن الحجمي أكبر","Volumetric is heavier")
      :B("الوزن الفعلي أكبر","Actual is heavier"));
    showMsg(ws,B("يُقرَّب الوزن المحاسَب لأقرب نصف كيلوغرام للأعلى كما تفعل شركات الشحن عادة.",
      "Chargeable weight is rounded up to the nearest 0.5 kg, as carriers usually do."),"ok");
  }
);
IMPL["working-capital"]=calcTool(
  calcFields([
    ["cash",BL("النقد وما يعادله","Cash and equivalents"),50000,"any"],
    ["recv",BL("ذمم مدينة (مستحقات على العملاء)","Accounts receivable"),80000,"any"],
    ["inv",BL("المخزون","Inventory"),60000,"any"],
    ["oca",BL("أصول متداولة أخرى","Other current assets"),10000,"any"],
    ["pay",BL("ذمم دائنة (للموردين)","Accounts payable"),70000,"any"],
    ["debt",BL("ديون قصيرة الأجل","Short-term debt"),40000,"any"],
    ["ocl",BL("التزامات متداولة أخرى","Other current liabilities"),15000,"any"]
  ]),
  [["wc-val",B("رأس المال العامل","Working capital")],
   ["wc-current",B("النسبة الجارية","Current ratio")],
   ["wc-quick",B("النسبة السريعة","Quick ratio")],
   ["wc-cash",B("نسبة النقدية","Cash ratio")]],
  function(s,ws){
    var cash=numOf(s,"cash")||0,recv=numOf(s,"recv")||0,inv=numOf(s,"inv")||0;
    var oca=numOf(s,"oca")||0,pay=numOf(s,"pay")||0,debt=numOf(s,"debt")||0;
    var ocl=numOf(s,"ocl")||0;
    var ca=cash+recv+inv+oca,cl=pay+debt+ocl;
    var wc=ca-cl;
    setTile(ws,"wc-val",fmtNum(wc,0));
    setTile(ws,"wc-current",cl>0?fmtNum(ca/cl,2):"—");
    setTile(ws,"wc-quick",cl>0?fmtNum((ca-inv)/cl,2):"—");
    setTile(ws,"wc-cash",cl>0?fmtNum(cash/cl,2):"—");
    var msg="";
    if(cl>0){
      var cr=ca/cl;
      msg=cr>=2?B("سيولة مريحة — الأصول المتداولة ضعف الالتزامات أو أكثر، وقد يعني أيضاً نقداً راكداً.",
          "Comfortable liquidity — current assets are at least double liabilities; may also mean idle cash.")
        :cr>=1.2?B("سيولة سليمة عموماً في نطاق 1.2–2 الشائع.",
          "Generally healthy liquidity in the common 1.2–2 range.")
        :cr>=1?B("سيولة ضيقة — هامش أمان صغير أمام تأخر التحصيل.",
          "Tight liquidity — little safety margin if collections slip.")
        :B("⚠ رأس مال عامل سالب — الالتزامات قصيرة الأجل تفوق الأصول المتداولة.",
          "⚠ Negative working capital — short-term liabilities exceed current assets.");
    }
    showMsg(ws,msg,wc<0?"err":"ok");
  }
);
IMPL["business-model-canvas"]={
  html:function(s){
    var blocks=[
      ["partners",B("الشركاء الرئيسيون","Key Partners")],
      ["activities",B("الأنشطة الرئيسية","Key Activities")],
      ["resources",B("الموارد الرئيسية","Key Resources")],
      ["value",B("عرض القيمة","Value Proposition")],
      ["relations",B("علاقات العملاء","Customer Relationships")],
      ["channels",B("القنوات","Channels")],
      ["segments",B("شرائح العملاء","Customer Segments")],
      ["costs",B("هيكل التكاليف","Cost Structure")],
      ["revenue",B("مصادر الإيرادات","Revenue Streams")]
    ];
    s._blocks=blocks;
    return textHTML(s,"project",B("اسم المشروع","Project name"),
        B("مشروعي الجديد","My new project"))
      +'<div class="field-3" style="margin-top:16px">'
      +blocks.map(function(b){return taHTML(s,b[0],b[1]);}).join("")
      +'</div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="export">'
      +ICONS.download+B("تصدير Markdown","Export Markdown")+'</button>'
      +'<button class="btn" data-tact="example">'+B("املأ مثالاً","Fill an example")+'</button>'
      +'<button class="btn" data-tact="clear">'+ICONS.trash+t("clear")+'</button></div>'
      +tilesHTML([["bmc-filled",B("خانات مكتملة","Blocks completed")]],"c2")
      +msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function updateCount(){
      var filled=s._blocks.filter(function(b){
        return (F(ws,b[0]).value||"").trim();
      }).length;
      setTile(ws,"bmc-filled",filled+" / 9");
    }
    $all("textarea",ws).forEach(function(el){
      el.addEventListener("input",updateCount);
    });
    updateCount();
    onAct(ws,"export",function(){
      var lines=["# "+B("لوحة نموذج العمل: ","Business Model Canvas: ")
        +(F(ws,"project").value||"—"),""];
      s._blocks.forEach(function(b){
        lines.push("## "+b[1]);
        lines.push((F(ws,b[0]).value||"").trim()||B("(فارغ بعد)","(empty yet)"));
        lines.push("");
      });
      downloadText(lines.join("\n"),"utilix-business-model-canvas.md");
      showMsg(ws,B("تم تصدير اللوحة","Canvas exported"),"ok");
    });
    onAct(ws,"example",function(){
      var ex=state.lang==="ar"?{
        partners:"محامص قهوة محلية\nمورّد حليب طازج",
        activities:"تحضير القهوة المختصة\nتسويق عبر إنستغرام",
        resources:"باريستا محترف\nموقع حيوي\nماكينة إسبريسو",
        value:"قهوة مختصة سريعة بجودة ثابتة وأسعار عادلة للطلاب",
        relations:"بطاقة ولاء\nورشات تذوق شهرية",
        channels:"المحل\nتطبيقات التوصيل\nإنستغرام",
        segments:"طلاب الجامعة\nموظفو المكاتب القريبة",
        costs:"إيجار\nرواتب\nبن وحليب\nكهرباء",
        revenue:"مشروبات\nحبوب للمنزل\nاشتراك شهري"
      }:{
        partners:"Local coffee roasters\nFresh milk supplier",
        activities:"Brewing specialty coffee\nInstagram marketing",
        resources:"Skilled barista\nBusy location\nEspresso machine",
        value:"Fast specialty coffee, consistent quality, fair prices for students",
        relations:"Loyalty card\nMonthly tasting workshops",
        channels:"The shop\nDelivery apps\nInstagram",
        segments:"University students\nNearby office workers",
        costs:"Rent\nSalaries\nBeans and milk\nElectricity",
        revenue:"Drinks\nBeans for home\nMonthly subscription"
      };
      Object.keys(ex).forEach(function(k){
        F(ws,k).value=ex[k];s[k]=ex[k];
      });
      updateCount();
      showMsg(ws,B("هذا مثال مقهى — عدّله ليناسب مشروعك",
        "This is a coffee-shop example — adapt it to your project"),"ok");
    });
    onAct(ws,"clear",function(){
      s._blocks.forEach(function(b){F(ws,b[0]).value="";s[b[0]]="";});
      updateCount();
    });
  }
};
/* ---- Social ---- */
IMPL["engagement-rate"]=calcTool(
  function(s){
    return '<div class="field-3">'
      +numHTML(s,"followers",B("عدد المتابعين","Followers"),10000,"1")
      +numHTML(s,"posts",B("عدد المنشورات المحسوبة","Posts counted"),10,"1")
      +numHTML(s,"likes",B("مجموع الإعجاب","Total likes"),4500,"1")
      +numHTML(s,"comments",B("مجموع التعليقات","Total comments"),600,"1")
      +numHTML(s,"shares",B("مجموع المشاركات","Total shares"),300,"1")
      +numHTML(s,"saves",B("مجموع الحفظ","Total saves"),400,"1")
      +numHTML(s,"reach",B("متوسط الوصول للمنشور (اختياري)","Average reach per post (optional)"),0,"1")
      +numHTML(s,"target",B("معدل تفاعل مستهدف ٪","Target engagement rate %"),5,"any")
      +'</div>';
  },
  [["er-followers",B("المعدل بالمتابعين","Rate by followers")],
   ["er-reach",B("المعدل بالوصول","Rate by reach")],
   ["er-avg",B("متوسط التفاعل للمنشور","Avg engagement / post")],
   ["er-needed",B("تفاعل لازم للهدف","Engagement needed for target")]],
  function(s,ws){
    var followers=numOf(s,"followers")||0,posts=Math.max(1,numOf(s,"posts")||1);
    var total=(numOf(s,"likes")||0)+(numOf(s,"comments")||0)
      +(numOf(s,"shares")||0)+(numOf(s,"saves")||0);
    var avg=total/posts;
    var reach=numOf(s,"reach")||0,target=numOf(s,"target")||0;
    var rate=followers>0?100*avg/followers:null;
    setTile(ws,"er-followers",rate!=null?fmtNum(rate,2)+"%":"—");
    setTile(ws,"er-reach",reach>0?fmtNum(100*avg/reach,2)+"%":"—");
    setTile(ws,"er-avg",fmtNum(avg,0));
    setTile(ws,"er-needed",followers>0&&target>0
      ?fmtNum(Math.ceil(followers*target/100),0):"—");
    var msg="";
    if(rate!=null){
      msg=rate>=6?B("معدل ممتاز — أعلى من 6٪ يعدّ استثنائياً لمعظم الحسابات.",
          "Excellent rate — above 6% is exceptional for most accounts.")
        :rate>=3.5?B("معدل عالٍ — بين 3.5٪ و6٪ أداء قوي.",
          "High rate — 3.5% to 6% is strong performance.")
        :rate>=1?B("معدل متوسط — بين 1٪ و3.5٪ هو النطاق الشائع للحسابات النشطة.",
          "Average rate — 1% to 3.5% is the common range for active accounts.")
        :B("معدل منخفض — دون 1٪ جرّب محتوى يدعو للحفظ والمشاركة والتعليق.",
          "Low rate — below 1%, try content that invites saves, shares and comments.");
      msg+=" "+B("(نطاقات إرشادية عامة تختلف حسب المنصة والمجال)",
        "(general guide ranges; they vary by platform and niche)");
    }
    showMsg(ws,msg,"ok");
  }
);
IMPL["content-calendar"]={
  html:function(s){
    return '<div class="field-3">'
      +selectHTML(s,"niche",B("مجال الحساب","Account niche"),
        [["restaurant",B("مطعم / طعام","Restaurant / food")],
         ["fitness",B("لياقة وصحة","Fitness & health")],
         ["tech",B("تقنية وبرمجة","Tech & coding")],
         ["education",B("تعليم ودورات","Education & courses")],
         ["beauty",B("جمال وعناية","Beauty & care")],
         ["realestate",B("عقارات","Real estate")],
         ["general",B("عام / علامة شخصية","General / personal brand")]])
      +selectHTML(s,"days",B("مدة الخطة","Plan length"),
        [["7",B("7 أيام","7 days")],["14",B("14 يوماً","14 days")],
         ["30",B("30 يوماً","30 days")]])
      +selectHTML(s,"perWeek",B("منشورات أسبوعياً","Posts per week"),
        [["3","3"],["4","4"],["5","5"],["7",B("يومياً","Daily")]])
      +'</div>'
      +'<div style="margin-top:14px">'+taHTML(s,"out",B("خطة المحتوى المؤرخة","Dated content plan"),true)+'</div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="gen">'+ICONS.refresh
      +B("ولّد خطة أخرى","Generate another plan")+'</button>'
      +'<button class="btn" data-tact="dl-csv">'+ICONS.download+'CSV</button>'
      +'<button class="btn" data-tact="copy-out">'+ICONS.copy+t("copy")+'</button></div>'
      +msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    var IDEAS={
      restaurant:{
        ar:[["تعليمي","ريل","سرّ تتبيلة لا يعرفه إلا الشيف","احفظ الوصفة وجرّبها"],
          ["خلف الكواليس","ستوري","يوم كامل في مطبخنا من الفجر","صوّت لطبق الغد"],
          ["اجتماعي","منشور","آراء زبائننا هذا الأسبوع","شاركنا رأيك بتعليق"],
          ["عرض","ريل","طبق الأسبوع بسعر خاص","اطلب الآن من الرابط"],
          ["تفاعلي","ستوري","خمّن مكوّن الطبق السري","أجب في الملصق"],
          ["تعليمي","كاروسيل","5 أخطاء تفسد الأرز","احفظ المنشور"],
          ["قصة","ريل","كيف بدأ مطعمنا من عربة صغيرة","تابعنا للقصة كاملة"]],
        en:[["Educational","Reel","The seasoning secret only our chef knows","Save and try it"],
          ["Behind scenes","Story","A full day in our kitchen from dawn","Vote for tomorrow's dish"],
          ["Social proof","Post","What customers said this week","Tell us in comments"],
          ["Offer","Reel","Dish of the week at a special price","Order from the link"],
          ["Interactive","Story","Guess the secret ingredient","Answer in the sticker"],
          ["Educational","Carousel","5 mistakes that ruin rice","Save this post"],
          ["Story","Reel","How our restaurant started as a small cart","Follow for the full story"]]},
      fitness:{
        ar:[["تعليمي","ريل","صحّح وضعية السكوات في 30 ثانية","احفظ وطبّق اليوم"],
          ["تحدي","ستوري","تحدي 7 أيام: 50 ضغطة يومياً","شارك تقدمك"],
          ["تغذية","كاروسيل","وجبة بروتين كاملة بأقل كلفة","احفظ القائمة"],
          ["تحفيز","منشور","تقدم أحد متدربينا في 90 يوماً","ابدأ رحلتك اليوم"],
          ["خرافات","ريل","هل التعرق يعني حرق دهون؟","شارك مع صديق"],
          ["برنامج","كاروسيل","جدول تمرين أسبوعي للمبتدئين","نزّل الجدول"],
          ["أسئلة","ستوري","اسأل المدرب أي شيء","اطرح سؤالك"]],
        en:[["Educational","Reel","Fix your squat form in 30 seconds","Save and apply today"],
          ["Challenge","Story","7-day challenge: 50 push-ups daily","Share your progress"],
          ["Nutrition","Carousel","A full protein meal on a budget","Save the list"],
          ["Motivation","Post","One trainee's 90-day progress","Start your journey today"],
          ["Myths","Reel","Does sweating mean burning fat?","Share with a friend"],
          ["Program","Carousel","Weekly beginner workout split","Download the plan"],
          ["Q&A","Story","Ask the coach anything","Drop your question"]]},
      tech:{
        ar:[["تعليمي","كاروسيل","شرح API بمثال من الحياة","احفظ المنشور"],
          ["أدوات","ريل","3 أدوات مجانية تسرّع عملك","جرّبها وأخبرنا"],
          ["كود","منشور","حيلة CSS بسطر واحد","انسخ الكود"],
          ["مسيرة","ريل","أخطاء وقعت فيها كمبتدئ","شارك خطأك"],
          ["أخبار","ستوري","أهم تحديث تقني هذا الأسبوع","صوّت لرأيك"],
          ["مشروع","كاروسيل","بنيت أداة في عطلة نهاية أسبوع","جرّب الرابط"],
          ["أسئلة","ستوري","اسألني عن البرمجة","اطرح سؤالك"]],
        en:[["Educational","Carousel","APIs explained with a real-life analogy","Save this post"],
          ["Tools","Reel","3 free tools that speed up your work","Try them and tell us"],
          ["Code","Post","A one-line CSS trick","Copy the code"],
          ["Journey","Reel","Mistakes I made as a beginner","Share yours"],
          ["News","Story","This week's biggest tech update","Vote your take"],
          ["Project","Carousel","I built a tool in one weekend","Try the link"],
          ["Q&A","Story","Ask me about coding","Drop your question"]]},
      education:{
        ar:[["درس","ريل","قاعدة لغوية في دقيقة واحدة","احفظ وكرر"],
          ["اختبار","ستوري","سؤال اليوم: اختر الإجابة","صوّت الآن"],
          ["نصائح","كاروسيل","كيف تذاكر بذكاء لا بجهد","احفظ الخطة"],
          ["قصص","منشور","طالب تفوق بعد أن كاد يستسلم","شارك قصتك"],
          ["مصادر","كاروسيل","5 مصادر مجانية لتعلم مهارة","احفظ الروابط"],
          ["تحدي","ريل","تحدي 30 يوماً لعادة تعلم","انضم إلينا"],
          ["أسئلة","ستوري","ما أصعب درس عليك؟","أخبرنا"]],
        en:[["Lesson","Reel","One grammar rule in one minute","Save and repeat"],
          ["Quiz","Story","Question of the day: pick the answer","Vote now"],
          ["Tips","Carousel","Study smarter, not harder","Save the plan"],
          ["Stories","Post","A student who almost quit, then excelled","Share your story"],
          ["Resources","Carousel","5 free resources to learn a skill","Save the links"],
          ["Challenge","Reel","30-day learning habit challenge","Join us"],
          ["Q&A","Story","What is your hardest lesson?","Tell us"]]},
      beauty:{
        ar:[["روتين","ريل","روتين صباحي بخمس دقائق","احفظ الخطوات"],
          ["أخطاء","كاروسيل","أخطاء تدمر بشرتك دون أن تدري","شاركي مع صديقة"],
          ["قبل بعد","منشور","نتيجة جلسة عناية واحدة","احجزي موعدك"],
          ["منتجات","ريل","مكونات ابحثي عنها في المرطب","احفظ القائمة"],
          ["أسئلة","ستوري","اسألي خبيرة البشرة","اطرحي سؤالك"],
          ["نصيحة","ريل","حيلة مكياج للمبتدئات","جرّبيها اليوم"],
          ["عرض","ستوري","خصم نهاية الأسبوع","احجزي قبل النفاد"]],
        en:[["Routine","Reel","A five-minute morning routine","Save the steps"],
          ["Mistakes","Carousel","Mistakes ruining your skin unknowingly","Share with a friend"],
          ["Before/after","Post","Result of one care session","Book your slot"],
          ["Products","Reel","Ingredients to look for in moisturiser","Save the list"],
          ["Q&A","Story","Ask the skin expert","Drop your question"],
          ["Tip","Reel","A makeup trick for beginners","Try it today"],
          ["Offer","Story","Weekend discount","Book before it ends"]]},
      realestate:{
        ar:[["جولة","ريل","جولة في شقة بإطلالة بحرية","احجز معاينة"],
          ["نصائح","كاروسيل","قبل شراء شقتك الأولى افحص هذا","احفظ القائمة"],
          ["سوق","منشور","أسعار الأحياء هذا الشهر","اطلب التقرير"],
          ["قصص","ريل","عائلة وجدت بيتها معنا","ابدأ بحثك"],
          ["استثمار","كاروسيل","حساب عائد الإيجار ببساطة","احفظ المثال"],
          ["أسئلة","ستوري","اسأل عن التمويل العقاري","اطرح سؤالك"],
          ["عرض","منشور","وحدات جديدة وصلت اليوم","تواصل معنا"]],
        en:[["Tour","Reel","Tour of a sea-view apartment","Book a viewing"],
          ["Tips","Carousel","Check this before buying your first flat","Save the checklist"],
          ["Market","Post","Neighbourhood prices this month","Request the report"],
          ["Stories","Reel","A family that found home with us","Start your search"],
          ["Investment","Carousel","Rental yield calculated simply","Save the example"],
          ["Q&A","Story","Ask about property finance","Drop your question"],
          ["Offer","Post","New units arrived today","Contact us"]]},
      general:{
        ar:[["قيمة","كاروسيل","درس تعلمته بالطريقة الصعبة","احفظ المنشور"],
          ["قصة","ريل","يوم من حياتي بلا فلترة","تابعني للمزيد"],
          ["تفاعل","ستوري","سؤال للمتابعين: رأيكم؟","صوّت الآن"],
          ["نصيحة","منشور","عادة صغيرة غيّرت يومي","جرّبها أسبوعاً"],
          ["خلف الكواليس","ريل","كيف أصنع محتواي","اسألني أي شيء"],
          ["إنجاز","منشور","محطة جديدة في الرحلة","شكراً لدعمكم"],
          ["تحدي","ستوري","تحدي الأسبوع معاً","شارك نتيجتك"]],
        en:[["Value","Carousel","A lesson I learned the hard way","Save this post"],
          ["Story","Reel","A day in my life, unfiltered","Follow for more"],
          ["Engagement","Story","Question for followers: your take?","Vote now"],
          ["Tip","Post","A small habit that changed my day","Try it for a week"],
          ["Behind scenes","Reel","How I make my content","Ask me anything"],
          ["Milestone","Post","A new milestone in the journey","Thanks for your support"],
          ["Challenge","Story","This week's challenge together","Share your result"]]}
    };
    function generate(){
      var niche=F(ws,"niche").value;
      var days=parseInt(F(ws,"days").value,10)||14;
      var perWeek=parseInt(F(ws,"perWeek").value,10)||4;
      var ideas=(IDEAS[niche]||IDEAS.general)[state.lang];
      var offset=randBelow(ideas.length);
      var rows=[],lines=[];
      var start=new Date();start.setHours(12,0,0,0);
      var postIndex=0;
      for(var d=0;d<days;d++){
        var weekday=(start.getDay()+d)%7;
        var isPostDay=perWeek>=7||(weekday<perWeek);
        if(!isPostDay)continue;
        var idea=ideas[(offset+postIndex)%ideas.length];
        postIndex++;
        var date=new Date(start.getTime()+d*86400000);
        var dateStr=date.toLocaleDateString(state.lang==="ar"?"ar":"en",
          {weekday:"short",day:"numeric",month:"short"});
        rows.push([date.toISOString().slice(0,10),idea[0],idea[1],idea[2],idea[3]]);
        lines.push(dateStr+" · "+idea[0]+" · "+idea[1]+"\n   "+idea[2]
          +"\n   CTA: "+idea[3]);
      }
      var out=F(ws,"out");out.value=lines.join("\n\n");s.out=out.value;
      s._csv=rowsToCSV([[B("التاريخ","Date"),B("الركيزة","Pillar"),
        B("الصيغة","Format"),B("الفكرة","Idea"),"CTA"]].concat(rows));
      showMsg(ws,rows.length+" "+B("منشوراً مخططاً في ","posts planned over ")
        +days+" "+B("يوماً","days"),"ok");
    }
    onAct(ws,"gen",generate);
    ["niche","days","perWeek"].forEach(function(k){
      F(ws,k).addEventListener("change",generate);
    });
    onAct(ws,"dl-csv",function(){
      if(s._csv)downloadText(s._csv,"utilix-content-calendar.csv");
    });
    onAct(ws,"copy-out",function(){copyText(F(ws,"out").value);});
    generate();
  }
};
IMPL["poll-chart"]={
  html:function(s){
    return '<div class="field-2">'
      +textHTML(s,"title",B("عنوان الاستطلاع","Poll title"),
        B("ما أداتك المفضلة؟","Your favourite tool?"))
      +selectHTML(s,"type",B("نوع الرسم","Chart type"),
        [["bar",B("أعمدة أفقية","Horizontal bars")],
         ["donut",B("دائري مجوّف","Donut")]])
      +'</div>'
      +'<div style="margin-top:14px">'
      +taHTML(s,"data",B("الخيارات والأصوات — خيار، أصوات في كل سطر","Options and votes — option, votes per line"),true,
        B("ضاغط الصور، 420\nدمج PDF، 310\nعدّاد الكلمات، 260\nمولّد QR، 180",
          "Image compressor, 420\nMerge PDF, 310\nWord counter, 260\nQR generator, 180"))
      +'</div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="go">'
      +B("ارسم النتائج","Draw results")+'</button></div>'
      +'<div id="img-out"></div>'+msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    onAct(ws,"go",function(){
      var items=[];
      F(ws,"data").value.split(/\r?\n/).forEach(function(line){
        var parts=line.split(/[,،\t]/).map(function(p){return p.trim();});
        if(parts.length<2)return;
        var votes=parseFloat(parts[parts.length-1].replace(/[^\d.]/g,""));
        var name=parts.slice(0,-1).join(" ");
        if(name&&votes>=0)items.push({name:name,votes:votes});
      });
      if(items.length<2){
        showMsg(ws,B("أدخل خيارين على الأقل بصيغة: الخيار، الأصوات",
          "Enter at least two options as: option, votes"),"err");
        return;
      }
      items.sort(function(a,b){return b.votes-a.votes;});
      var total=items.reduce(function(a,i){return a+i.votes;},0)||1;
      var colors=["#4f46e5","#0d9488","#db2777","#ea580c","#0891b2","#9333ea",
        "#059669","#dc2626","#b45309","#0284c7"];
      var S=1080,c=document.createElement("canvas");
      c.width=S;c.height=S;
      var ctx=c.getContext("2d");
      ctx.fillStyle="#ffffff";ctx.fillRect(0,0,S,S);
      ctx.fillStyle="#17171c";ctx.textAlign="center";
      ctx.font="800 54px system-ui,sans-serif";
      ctx.fillText(F(ws,"title").value||B("نتائج الاستطلاع","Poll results"),S/2,110);
      ctx.font="600 34px system-ui,sans-serif";ctx.fillStyle="#6b6b76";
      ctx.fillText(fmtNum(total,0)+" "+B("صوتاً","votes"),S/2,165);
      var type=F(ws,"type").value;
      if(type==="bar"){
        var top=240,areaH=S-top-90,rowH=Math.min(130,areaH/items.length);
        var maxVotes=Math.max.apply(null,items.map(function(i){return i.votes;}))||1;
        items.forEach(function(item,i){
          var y=top+i*rowH;
          var pct=100*item.votes/total;
          ctx.textAlign="left";ctx.fillStyle="#17171c";
          ctx.font="700 36px system-ui,sans-serif";
          ctx.fillText(item.name,70,y+38);
          ctx.textAlign="right";ctx.fillStyle=colors[i%colors.length];
          ctx.font="800 38px system-ui,sans-serif";
          ctx.fillText(fmtNum(pct,1)+"%",S-70,y+38);
          ctx.fillStyle="#efefe7";
          ctx.beginPath();
          ctx.roundRect(70,y+52,S-140,34,17);
          ctx.fill();
          ctx.fillStyle=colors[i%colors.length];
          ctx.beginPath();
          ctx.roundRect(70,y+52,Math.max(34,(S-140)*item.votes/maxVotes),34,17);
          ctx.fill();
        });
      }else{
        var cx=S/2,cy=560,r=300,inner=175,start=-Math.PI/2;
        items.forEach(function(item,i){
          var sweep=2*Math.PI*item.votes/total;
          ctx.fillStyle=colors[i%colors.length];
          ctx.beginPath();
          ctx.arc(cx,cy,r,start,start+sweep);
          ctx.arc(cx,cy,inner,start+sweep,start,true);
          ctx.closePath();ctx.fill();
          start+=sweep;
        });
        ctx.fillStyle="#17171c";ctx.textAlign="center";
        ctx.font="800 64px system-ui,sans-serif";
        ctx.fillText(fmtNum(total,0),cx,cy+8);
        ctx.font="600 32px system-ui,sans-serif";ctx.fillStyle="#6b6b76";
        ctx.fillText(B("صوت","votes"),cx,cy+56);
        var ly=930;
        ctx.font="700 34px system-ui,sans-serif";
        items.slice(0,4).forEach(function(item,i){
          var x=120+(i%2)*480,y=ly+Math.floor(i/2)*58;
          ctx.fillStyle=colors[i%colors.length];
          ctx.fillRect(x,y-26,30,30);
          ctx.fillStyle="#17171c";ctx.textAlign="left";
          ctx.fillText(item.name+" "+fmtNum(100*item.votes/total,1)+"%",x+44,y);
        });
      }
      canvasBlob(c,"image/png",1,function(b){
        if(b)showImageResult(ws,b,"utilix-poll-results.png",[
          ["poll-total",B("مجموع الأصوات","Total votes"),fmtNum(total,0)],
          ["poll-winner",B("الخيار الأول","Leading option"),
            items[0].name+" "+fmtNum(100*items[0].votes/total,1)+"%"]]);
      });
      showMsg(ws,"","");
    });
  }
};
IMPL["alt-text-helper"]={
  html:function(s){
    return '<div class="field-2">'
      +textHTML(s,"subject",B("الموضوع الرئيسي في الصورة","Main subject"),
        B("رجل يبتسم أمام حاسوبه","A man smiling at his laptop"))
      +textHTML(s,"setting",B("المكان أو السياق","Setting or context"),
        B("في مكتب منزلي مضيء","in a bright home office"))
      +textHTML(s,"details",B("تفاصيل مهمة (ألوان، أعداد، مشاعر)","Important details (colours, counts, mood)"),
        B("يرتدي قميصاً أزرق","wearing a blue shirt"))
      +textHTML(s,"imgText",B("نص مكتوب داخل الصورة (إن وجد)","Text inside the image (if any)"),"")
      +'</div>'
      +'<div class="opt-row">'
      +optHTML(s,"decorative",B("صورة زخرفية فقط (لا تضيف معلومة)","Decorative only (adds no information)"),false)
      +'</div>'
      +'<div style="margin-top:14px">'+taHTML(s,"out",B("النص البديل المقترح","Suggested alt text"))+'</div>'
      +tilesHTML([["alt-len",B("الطول (حرف)","Length (chars)")],
        ["alt-score",B("تقييم الجودة","Quality check")]],"c2")
      +'<div style="margin-top:14px">'
      +taHTML(s,"check",B("أو افحص نصاً بديلاً موجوداً","Or check existing alt text"))
      +'</div><div class="kv" id="alt-issues"></div>'
      +'<div class="btn-row"><button class="btn" data-tact="copy-out">'+ICONS.copy+t("copy")+'</button></div>'
      +msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function checkAlt(text){
      var issues=[];
      var t2=text.trim();
      if(!t2)return [B("النص فارغ — قارئ الشاشة سيتخطى الصورة أو يقرأ اسم الملف",
        "Empty — screen readers will skip it or read the file name")];
      if(/^(image|picture|photo|صورة|رسم)\s+(of|لـ|ل)/i.test(t2))
        issues.push(B("ابدأ بالمحتوى مباشرة دون «صورة لـ» — قارئ الشاشة يعلن أنها صورة أصلاً",
          "Start with the content, not 'image of' — screen readers already announce it"));
      if(t2.length>150)
        issues.push(B("أطول من 150 حرفاً — اختصر إلى الأساسي أو انقل التفاصيل لوصف طويل منفصل",
          "Over 150 characters — trim to the essential or move detail to a long description"));
      if(/\.(jpg|jpeg|png|gif|webp|svg)\b/i.test(t2))
        issues.push(B("يحتوي اسم ملف — اكتب وصفاً بشرياً بدلاً منه",
          "Contains a file name — write a human description instead"));
      if(/^(img|dsc|pxl|screenshot)[-_ ]?\d+/i.test(t2))
        issues.push(B("يبدو اسم ملف كاميرا — استبدله بوصف حقيقي",
          "Looks like a camera file name — replace with a real description"));
      var words=t2.toLowerCase().split(/\s+/);
      var counts={};
      words.forEach(function(w){counts[w]=(counts[w]||0)+1;});
      var stuffed=Object.keys(counts).some(function(w){
        return w.length>3&&counts[w]>=4;});
      if(stuffed)issues.push(B("تكرار كلمات مفتاحية — اكتب للقارئ لا لمحرك البحث",
        "Keyword stuffing — write for the reader, not the search engine"));
      if(/click here|اضغط هنا/i.test(t2))
        issues.push(B("«اضغط هنا» لا تصف الصورة ولا وجهتها",
          "'Click here' describes neither the image nor its destination"));
      return issues;
    }
    function update(){
      var out=F(ws,"out");
      if(s.decorative){
        out.value='alt=""';
        setTile(ws,"alt-len","0");
        setTile(ws,"alt-score","✓ "+B("زخرفية","Decorative"));
      }else{
        var parts=[F(ws,"subject").value.trim(),F(ws,"setting").value.trim(),
          F(ws,"details").value.trim()].filter(Boolean);
        var text=parts.join(" ");
        var imgText=F(ws,"imgText").value.trim();
        if(imgText)text+=(text?". ":"")+B("النص في الصورة: «","Text in image: \"")
          +imgText+(state.lang==="ar"?"»":"\"");
        out.value=text;
        s.out=text;
        setTile(ws,"alt-len",String(text.length));
        var issues=checkAlt(text);
        setTile(ws,"alt-score",issues.length?"⚠ "+issues.length:"✓");
      }
      var checkText=F(ws,"check").value;
      var target=checkText.trim()?checkText:out.value;
      var found=checkAlt(target);
      $("#alt-issues",ws).innerHTML=(found.length?found
        :["✓ "+B("لا ملاحظات — نص بديل سليم","No issues — solid alt text")])
        .map(function(issue){
          return '<button type="button" data-copy="'+esc(issue)+'"><span class="k">'
            +(issue.indexOf("✓")===0?"✓":"⚠")+'</span><span class="v" style="direction:inherit;text-align:start">'
            +esc(issue)+'</span></button>';
        }).join("");
      kvCopyBind(ws);
    }
    $all("input,textarea",ws).forEach(function(el){
      if(el.id==="f-out")return;
      el.addEventListener("input",update);el.addEventListener("change",update);
    });
    update();
    onAct(ws,"copy-out",function(){copyText(F(ws,"out").value);});
  }
};
IMPL["highlight-covers"]={
  html:function(s){
    return '<div class="field-3">'
      +colorFieldHTML(s,"bg1",B("لون الخلفية الأول","Background colour 1"),"#4f46e5")
      +colorFieldHTML(s,"bg2",B("لون الخلفية الثاني","Background colour 2"),"#0d9488")
      +colorFieldHTML(s,"fg",B("لون الأيقونة والنص","Icon & text colour"),"#ffffff")
      +selectHTML(s,"style",B("الأسلوب","Style"),
        [["gradient",B("تدرج لوني","Gradient")],["solid",B("لون موحد","Solid")],
         ["ring",B("حلقة حول الأيقونة","Ring around icon")]])
      +'</div>'
      +'<div style="margin-top:14px">'
      +taHTML(s,"labels",B("عناوين الأغلفة — واحد في كل سطر (حتى 8)","Cover labels — one per line (up to 8)"),false,
        B("جديد\nعروض\nأسئلة\nآراء\nتواصل","New\nOffers\nFAQ\nReviews\nContact"))
      +'</div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="go">'
      +B("اصنع الأغلفة","Make the covers")+'</button>'
      +'<button class="btn" data-tact="zip" id="hc-zip" disabled>'+ICONS.download
      +B("تنزيل الكل ZIP","Download all ZIP")+'</button></div>'
      +'<div id="hc-out" style="display:flex;flex-wrap:wrap;gap:14px;margin-top:14px"></div>'
      +msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    var icons=["★","♥","?","✓","☎","✉","⌂","⚑"];
    onAct(ws,"go",function(){
      var labels=F(ws,"labels").value.split(/\r?\n/)
        .map(function(l){return l.trim();}).filter(Boolean).slice(0,8);
      if(!labels.length){
        showMsg(ws,B("اكتب عنواناً واحداً على الأقل","Enter at least one label"),"err");
        return;
      }
      var bg1=$("#f-bg1",ws).value,bg2=$("#f-bg2",ws).value,fg=$("#f-fg",ws).value;
      var style=F(ws,"style").value;
      s._covers=[];
      var out=$("#hc-out",ws);out.innerHTML="";
      labels.forEach(function(label,i){
        var S=1080,c=document.createElement("canvas");
        c.width=S;c.height=S;
        var ctx=c.getContext("2d");
        if(style==="gradient"){
          var grad=ctx.createLinearGradient(0,0,S,S);
          grad.addColorStop(0,bg1);grad.addColorStop(1,bg2);
          ctx.fillStyle=grad;
        }else ctx.fillStyle=bg1;
        ctx.fillRect(0,0,S,S);
        if(style==="ring"){
          ctx.strokeStyle=fg;ctx.lineWidth=18;
          ctx.beginPath();ctx.arc(S/2,S/2-60,300,0,Math.PI*2);ctx.stroke();
        }
        ctx.fillStyle=fg;ctx.textAlign="center";
        ctx.font="400 340px system-ui,sans-serif";
        ctx.fillText(icons[i%icons.length],S/2,S/2+40);
        ctx.font="800 92px system-ui,sans-serif";
        ctx.fillText(label,S/2,S-170);
        var wrap=document.createElement("div");
        wrap.style.cssText="text-align:center";
        var img=document.createElement("img");
        img.alt=label;
        img.style.cssText="width:150px;height:150px;border-radius:50%;border:1px solid var(--border)";
        wrap.appendChild(img);
        var cap=document.createElement("p");
        cap.className="note";cap.textContent=label;
        wrap.appendChild(cap);
        out.appendChild(wrap);
        canvasBlob(c,"image/png",1,function(b){
          if(!b)return;
          img.src=URL.createObjectURL(b);
          s._covers.push({name:"highlight-"+(i+1)+"-"+label+".png",blob:b});
          if(s._covers.length===labels.length)$("#hc-zip",ws).disabled=false;
        });
      });
      showMsg(ws,labels.length+" "+B("غلافاً بمقاس 1080×1080","covers at 1080×1080"),"ok");
    });
    onAct(ws,"zip",function(){
      if(!window.JSZip){showMsg(ws,t("libMissing"),"err");return;}
      var zip=new JSZip();
      (s._covers||[]).forEach(function(cov){zip.file(cov.name,cov.blob);});
      zip.generateAsync({type:"blob"}).then(function(blob){
        downloadBlob(blob,"utilix-highlight-covers.zip");
      });
    });
  }
};

/* ---- Security ---- */
IMPL["pbkdf2-tool"]={
  html:function(s){
    return '<div class="field-2">'
      +'<div><label class="flabel" for="f-pw">'+B("كلمة المرور","Password")+'</label>'
      +'<input class="ti" type="password" id="f-pw" autocomplete="off"></div>'
      +textHTML(s,"salt",B("الملح Salt (نص)","Salt (text)"),"",true)
      +numHTML(s,"iters",B("عدد التكرارات","Iterations"),600000,"1")
      +selectHTML(s,"hash",B("دالة البصمة","Hash function"),
        [["SHA-256","SHA-256"],["SHA-512","SHA-512"],["SHA-1","SHA-1"]])
      +selectHTML(s,"keylen",B("طول المفتاح (بايت)","Key length (bytes)"),
        [["16","16"],["32","32"],["64","64"]])
      +'</div>'
      +'<div class="btn-row"><button class="btn" data-tact="gensalt">'+ICONS.refresh
      +B("ولّد ملحاً عشوائياً","Generate random salt")+'</button>'
      +'<button class="btn primary" data-tact="derive">'+B("اشتق المفتاح","Derive key")+'</button></div>'
      +'<div class="kv" id="pb-out"></div>'
      +'<div style="margin-top:14px">'
      +textHTML(s,"expected",B("للتحقق: الصق المفتاح المتوقع (Hex)","To verify: paste expected key (hex)"),"",true)
      +'</div>'
      +'<div class="btn-row"><button class="btn" data-tact="verify">'
      +B("تحقق من التطابق","Verify match")+'</button></div>'
      +msgHTML()
      +'<p class="note">'+B("توصية OWASP الحالية: 600,000 تكرار لـ PBKDF2-HMAC-SHA256. كل الحساب على جهازك، وكلمة المرور لا تُحفظ.",
        "Current OWASP guidance: 600,000 iterations for PBKDF2-HMAC-SHA256. Everything runs on your device; the password is never stored.")+'</p>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function derive(){
      var pw=F(ws,"pw").value;
      if(!pw)return Promise.reject(new Error(B("اكتب كلمة المرور أولاً","Enter a password first")));
      if(!window.crypto||!crypto.subtle)
        return Promise.reject(new Error(B("المتصفح لا يدعم WebCrypto هنا","WebCrypto is not available here")));
      var saltText=F(ws,"salt").value;
      var saltBytes=/^[0-9a-fA-F]+$/.test(saltText)&&saltText.length%2===0&&saltText.length>=16
        ?new Uint8Array(saltText.match(/../g).map(function(h){return parseInt(h,16);}))
        :new TextEncoder().encode(saltText);
      var iters=Math.max(1,Math.min(5000000,Math.round(numVal(ws,"iters")||600000)));
      return crypto.subtle.importKey("raw",new TextEncoder().encode(pw),
        "PBKDF2",false,["deriveBits"]).then(function(key){
        return crypto.subtle.deriveBits({
          name:"PBKDF2",salt:saltBytes,iterations:iters,
          hash:F(ws,"hash").value
        },key,parseInt(F(ws,"keylen").value,10)*8);
      }).then(function(bits){
        var bytes=new Uint8Array(bits);
        var hex=Array.from(bytes).map(function(b){
          return b.toString(16).padStart(2,"0");}).join("");
        return {hex:hex,base64:bytesToBase64(bytes),iters:iters};
      });
    }
    onAct(ws,"gensalt",function(){
      var bytes=new Uint8Array(16);
      crypto.getRandomValues(bytes);
      F(ws,"salt").value=Array.from(bytes).map(function(b){
        return b.toString(16).padStart(2,"0");}).join("");
      showMsg(ws,B("وُلّد ملح عشوائي 16 بايت بصيغة Hex — احفظه مع المفتاح",
        "Generated a random 16-byte salt in hex — store it with the key"),"ok");
    });
    onAct(ws,"derive",function(){
      showMsg(ws,B("جارٍ الاشتقاق… قد يستغرق ثوانٍ عند تكرارات عالية",
        "Deriving… high iteration counts take a few seconds"),"ok");
      derive().then(function(res){
        s._derived=res.hex;
        var rows=[
          [B("المفتاح Hex","Key hex"),res.hex],
          [B("المفتاح Base64","Key Base64"),res.base64],
          [B("المعاملات","Parameters"),
            "PBKDF2-"+F(ws,"hash").value+" · "+fmtNum(res.iters,0)+" "
            +B("تكرار","iterations")]
        ];
        $("#pb-out",ws).innerHTML=rows.map(function(r){
          return '<button type="button" data-copy="'+esc(r[1])+'"><span class="k">'
            +esc(r[0])+'</span><span class="v">'+esc(r[1])+'</span></button>';
        }).join("");
        kvCopyBind(ws);
        showMsg(ws,B("تم الاشتقاق — اضغط أي قيمة لنسخها","Derived — tap any value to copy"),"ok");
      }).catch(function(e){showMsg(ws,String(e.message||e),"err");});
    });
    onAct(ws,"verify",function(){
      var expected=F(ws,"expected").value.trim().toLowerCase();
      if(!expected){
        showMsg(ws,B("الصق المفتاح المتوقع أولاً","Paste the expected key first"),"err");
        return;
      }
      derive().then(function(res){
        var match=res.hex.length===expected.length;
        var diff=0;
        for(var i=0;i<Math.max(res.hex.length,expected.length);i++)
          diff|=(res.hex.charCodeAt(i)||0)^(expected.charCodeAt(i)||0);
        match=match&&diff===0;
        showMsg(ws,match
          ?B("✓ متطابق — كلمة المرور والملح والمعاملات صحيحة",
            "✓ Match — password, salt and parameters are correct")
          :B("✗ غير متطابق — راجع كلمة المرور أو الملح أو عدد التكرارات",
            "✗ No match — check the password, salt or iteration count"),
          match?"ok":"err");
      }).catch(function(e){showMsg(ws,String(e.message||e),"err");});
    });
  }
};
function parseAsn1(bytes,start,end){
  var pos=start;
  function readNode(){
    var nodeStart=pos;
    var tag=bytes[pos++];
    var lenByte=bytes[pos++];
    var len;
    if(lenByte&0x80){
      var n=lenByte&0x7F;len=0;
      for(var i=0;i<n;i++)len=(len<<8)|bytes[pos++];
    }else len=lenByte;
    var contentStart=pos,contentEnd=pos+len;
    var node={tag:tag,start:nodeStart,contentStart:contentStart,
      contentEnd:contentEnd,children:null};
    if(tag&0x20){
      node.children=[];
      pos=contentStart;
      while(pos<contentEnd)node.children.push(readNode());
    }
    pos=contentEnd;
    return node;
  }
  return readNode();
}
function asn1Oid(bytes,node){
  var parts=[],first=bytes[node.contentStart];
  parts.push(Math.floor(first/40),first%40);
  var val=0;
  for(var i=node.contentStart+1;i<node.contentEnd;i++){
    val=(val<<7)|(bytes[i]&0x7F);
    if(!(bytes[i]&0x80)){parts.push(val);val=0;}
  }
  return parts.join(".");
}
function asn1String(bytes,node){
  var slice=bytes.subarray(node.contentStart,node.contentEnd);
  if(node.tag===0x1E){
    var str="";
    for(var i=0;i+1<slice.length;i+=2)
      str+=String.fromCharCode((slice[i]<<8)|slice[i+1]);
    return str;
  }
  try{return new TextDecoder("utf-8").decode(slice);}
  catch(e){return new TextDecoder("latin1").decode(slice);}
}
function asn1IntHex(bytes,node){
  return Array.from(bytes.subarray(node.contentStart,node.contentEnd))
    .map(function(b){return b.toString(16).padStart(2,"0");}).join(":");
}
IMPL["x509-decoder"]=ioTool({
  monoIn:true,monoOut:true,download:"utilix-certificate.txt",
  ph:"-----BEGIN CERTIFICATE-----\nMIIB...\n-----END CERTIFICATE-----",
  buttons:[["go",BL("فكّ الشهادة","Decode certificate"),true,function(v){
    var b64=v.replace(/-----BEGIN CERTIFICATE-----/g,"")
      .replace(/-----END CERTIFICATE-----/g,"").replace(/\s+/g,"");
    if(!b64)throw new Error(B("الصق شهادة PEM أولاً","Paste a PEM certificate first"));
    var bytes;
    try{bytes=base64ToBytes(b64);}
    catch(e){throw new Error(B("محتوى Base64 غير صالح في الشهادة","Invalid Base64 in the certificate"));}
    var cert=parseAsn1(bytes,0,bytes.length);
    if(!cert.children||cert.children.length<3)
      throw new Error(B("بنية الشهادة غير مفهومة","Unrecognised certificate structure"));
    var tbs=cert.children[0];
    var idx=0;
    var version=1;
    if(tbs.children[0].tag===0xA0){
      version=bytes[tbs.children[0].children[0].contentStart]+1;
      idx=1;
    }
    var serial=tbs.children[idx++];
    var sigAlgNode=tbs.children[idx++];
    var issuer=tbs.children[idx++];
    var validity=tbs.children[idx++];
    var subject=tbs.children[idx++];
    var spki=tbs.children[idx++];
    var OID_NAMES={"1.2.840.113549.1.1.11":"SHA256withRSA",
      "1.2.840.113549.1.1.12":"SHA384withRSA","1.2.840.113549.1.1.13":"SHA512withRSA",
      "1.2.840.113549.1.1.5":"SHA1withRSA","1.2.840.10045.4.3.2":"ECDSA-with-SHA256",
      "1.2.840.10045.4.3.3":"ECDSA-with-SHA384","1.3.101.112":"Ed25519",
      "1.2.840.113549.1.1.1":"RSA","1.2.840.10045.2.1":"EC",
      "2.5.4.3":"CN","2.5.4.6":"C","2.5.4.7":"L","2.5.4.8":"ST","2.5.4.10":"O",
      "2.5.4.11":"OU","1.2.840.113549.1.9.1":"emailAddress",
      "1.2.840.10045.3.1.7":"P-256","1.3.132.0.34":"P-384","1.3.132.0.35":"P-521"};
    function oidName(node){
      var oid=asn1Oid(bytes,node);
      return (OID_NAMES[oid]?OID_NAMES[oid]+" ":"")+"("+oid+")";
    }
    function rdnToString(nameNode){
      var parts=[];
      (nameNode.children||[]).forEach(function(set){
        (set.children||[]).forEach(function(pair){
          if(pair.children&&pair.children.length>=2){
            var oid=asn1Oid(bytes,pair.children[0]);
            parts.push((OID_NAMES[oid]||oid)+"="+asn1String(bytes,pair.children[1]));
          }
        });
      });
      return parts.join(", ");
    }
    function parseTime(node){
      var str=asn1String(bytes,node);
      var m=/^(\d{2}|\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})Z$/.exec(str);
      if(!m)return str;
      var year=m[1].length===2?(parseInt(m[1],10)<50?2000+ +m[1]:1900+ +m[1]):+m[1];
      return new Date(Date.UTC(year,+m[2]-1,+m[3],+m[4],+m[5],+m[6]));
    }
    var notBefore=parseTime(validity.children[0]);
    var notAfter=parseTime(validity.children[1]);
    var lines=[];
    lines.push(B("إصدار الشهادة: ","Certificate version: ")+"v"+version);
    lines.push(B("الرقم التسلسلي: ","Serial: ")+asn1IntHex(bytes,serial));
    lines.push(B("خوارزمية التوقيع: ","Signature algorithm: ")
      +oidName(sigAlgNode.children[0]));
    lines.push(B("الجهة المُصدرة: ","Issuer: ")+rdnToString(issuer));
    lines.push(B("الموضوع: ","Subject: ")+rdnToString(subject));
    lines.push(B("صالحة من: ","Valid from: ")
      +(notBefore instanceof Date?notBefore.toLocaleString():notBefore));
    lines.push(B("صالحة حتى: ","Valid until: ")
      +(notAfter instanceof Date?notAfter.toLocaleString():notAfter));
    if(notAfter instanceof Date){
      var daysLeft=Math.floor((notAfter-new Date())/86400000);
      lines.push(daysLeft>=0
        ?B("متبقٍ على الانتهاء: ","Days until expiry: ")+daysLeft
        :B("⚠ منتهية منذ ","⚠ Expired ")+(-daysLeft)+B(" يوماً"," days ago"));
    }
    var keyAlg=spki.children[0].children[0];
    var keyInfo=oidName(keyAlg);
    try{
      var pubBits=spki.children[1];
      if(asn1Oid(bytes,keyAlg)==="1.2.840.113549.1.1.1"){
        var rsaSeq=parseAsn1(bytes,pubBits.contentStart+1,pubBits.contentEnd);
        var modulus=rsaSeq.children[0];
        var modBytes=modulus.contentEnd-modulus.contentStart;
        if(bytes[modulus.contentStart]===0)modBytes--;
        keyInfo+=" · "+(modBytes*8)+"-bit";
      }else if(spki.children[0].children[1]){
        keyInfo+=" · "+oidName(spki.children[0].children[1]);
      }
    }catch(e){/* key details optional */}
    lines.push(B("المفتاح العام: ","Public key: ")+keyInfo);
    var sans=[];
    tbs.children.forEach(function(child){
      if(child.tag!==0xA3)return;
      var extSeq=child.children[0];
      (extSeq.children||[]).forEach(function(ext){
        if(!ext.children||ext.children.length<2)return;
        var oid=asn1Oid(bytes,ext.children[0]);
        if(oid!=="2.5.29.17")return;
        var valueNode=ext.children[ext.children.length-1];
        var inner=parseAsn1(bytes,valueNode.contentStart,valueNode.contentEnd);
        (inner.children||[]).forEach(function(gn){
          var val=asn1String(bytes,gn);
          if(gn.tag===0x82)sans.push("DNS:"+val);
          else if(gn.tag===0x87){
            var ip=Array.from(bytes.subarray(gn.contentStart,gn.contentEnd)).join(".");
            sans.push("IP:"+ip);
          }else if(gn.tag===0x81)sans.push("email:"+val);
        });
      });
    });
    if(sans.length)lines.push(B("الأسماء البديلة SAN: ","Subject alternative names: ")
      +sans.join(", "));
    return crypto.subtle.digest("SHA-256",bytes).then(function(buf){
      var fp=Array.from(new Uint8Array(buf)).map(function(b){
        return b.toString(16).padStart(2,"0").toUpperCase();}).join(":");
      lines.push(B("بصمة SHA-256: ","SHA-256 fingerprint: ")+fp);
      return {out:lines.join("\n"),
        msg:B("فُكّت الشهادة محلياً دون إرسالها لأي خادم",
          "Certificate decoded locally, never sent anywhere")};
    });
  }]]
});
IMPL["phishing-url-analyzer"]=ioTool({
  monoIn:true,monoOut:false,
  ph:"https://secure-login.example-bank.com@evil-site.xyz/verify",
  buttons:[["go",BL("افحص الرابط","Analyse URL"),true,function(v){
    var raw=v.trim();
    if(!raw)throw new Error(B("الصق رابطاً أولاً","Paste a URL first"));
    var url;
    try{url=new URL(/^[a-z]+:\/\//i.test(raw)?raw:"https://"+raw);}
    catch(e){throw new Error(B("هذا ليس رابطاً صالحاً","That is not a valid URL"));}
    var host=url.hostname.toLowerCase();
    var checks=[];
    function add(score,okText,badText,isBad){
      checks.push({score:isBad?score:0,text:isBad?badText:okText,bad:isBad});
    }
    add(25,B("الاتصال مشفر HTTPS","Encrypted HTTPS connection"),
      B("اتصال HTTP غير مشفر — البيانات مكشوفة","Plain HTTP — data is exposed"),
      url.protocol!=="https:");
    var isIp=/^\d{1,3}(\.\d{1,3}){3}$/.test(host)||host.indexOf(":")>=0;
    add(30,B("النطاق اسم وليس عنوان IP","Domain name, not a raw IP"),
      B("النطاق عنوان IP مباشر — علامة تصيّد شائعة","Raw IP address host — a common phishing sign"),
      isIp);
    add(30,B("لا علامة @ مضللة في الرابط","No misleading @ in the URL"),
      B("فيه علامة @ — المتصفح يذهب لما بعدها لا لما قبلها",
        "Contains @ — the browser goes to what follows it, not before"),
      raw.indexOf("@")>=0&&raw.indexOf("@")<raw.indexOf("/",raw.indexOf("://")+3));
    add(20,B("لا ترميز Punycode مخفي","No hidden punycode"),
      B("نطاق Punycode (xn--) قد يخفي حروفاً شبيهة بحروف لاتينية",
        "Punycode domain (xn--) may hide lookalike letters"),
      host.indexOf("xn--")>=0);
    var labels=host.split(".");
    add(15,B("عدد نطاقات فرعية طبيعي","Normal subdomain count"),
      B("نطاقات فرعية كثيرة ("+labels.length+") لإخفاء النطاق الحقيقي",
        "Many subdomains ("+labels.length+") hiding the real domain"),
      labels.length>=5);
    var brands=["paypal","google","apple","amazon","microsoft","facebook",
      "instagram","netflix","whatsapp","telegram","binance","chase","wellsfargo"];
    var brandHit=brands.filter(function(b){
      return host.indexOf(b)>=0
        &&!(host===b+".com"||host.endsWith("."+b+".com"));
    })[0];
    add(35,B("لا اسم علامة مشهورة داخل نطاق غريب","No famous brand inside a strange domain"),
      B("اسم علامة «"+brandHit+"» داخل نطاق ليس نطاقها الرسمي",
        "Brand name '"+brandHit+"' inside a domain that is not theirs"),
      !!brandHit);
    var suspiciousTlds=["xyz","top","click","zip","mov","gq","tk","ml","cf","work","buzz"];
    var tld=labels[labels.length-1];
    add(10,B("امتداد نطاق مألوف","Familiar domain extension"),
      B("امتداد نطاق رخيص يكثر في التصيّد: ."+tld,
        "Cheap TLD common in phishing: ."+tld),
      suspiciousTlds.indexOf(tld)>=0);
    var shorteners=["bit.ly","tinyurl.com","t.co","goo.gl","rb.gy","cutt.ly","is.gd"];
    add(15,B("رابط مباشر غير مختصر","Direct, unshortened link"),
      B("رابط مختصر يخفي وجهته الحقيقية","Shortened link hides its real destination"),
      shorteners.indexOf(host)>=0);
    add(10,B("طول رابط طبيعي","Normal URL length"),
      B("رابط طويل جداً ("+raw.length+" حرفاً) لإخفاء الوجهة",
        "Very long URL ("+raw.length+" chars) hiding the destination"),
      raw.length>100);
    add(15,B("لا منفذ غريب","No unusual port"),
      B("منفذ غير قياسي: "+url.port,"Non-standard port: "+url.port),
      !!url.port&&url.port!=="443"&&url.port!=="80");
    var hyphenCount=(labels[labels.length-2]||"").split("-").length-1;
    add(10,B("اسم نطاق بسيط","Simple domain name"),
      B("شرطات كثيرة في اسم النطاق ("+hyphenCount+")",
        "Many hyphens in the domain name ("+hyphenCount+")"),
      hyphenCount>=3);
    var urgentWords=["verify","login","secure","update","confirm","suspended",
      "unlock","billing","password","account-recovery"];
    var pathHit=urgentWords.filter(function(w){
      return (url.pathname+url.search).toLowerCase().indexOf(w)>=0;})[0];
    add(10,B("لا كلمات إلحاح في المسار","No urgency words in the path"),
      B("كلمة إلحاح في المسار: "+pathHit,"Urgency word in path: "+pathHit),
      !!pathHit);
    var score=Math.min(100,checks.reduce(function(a,c){return a+c.score;},0));
    var verdict=score>=50?B("🔴 خطر عالٍ — لا تدخل أي بيانات هنا",
        "🔴 High risk — do not enter any data here")
      :score>=25?B("🟠 مشبوه — تحقق من المصدر قبل المتابعة",
        "🟠 Suspicious — verify the source before continuing")
      :score>0?B("🟡 ملاحظات بسيطة — كن حذراً كالمعتاد",
        "🟡 Minor notes — stay normally careful")
      :B("🟢 لا علامات تصيّد ظاهرة في هذا الفحص",
        "🟢 No phishing signs found in this check");
    var lines=[B("الرابط: ","URL: ")+url.href,
      B("النطاق الحقيقي الذي ستزوره: ","Real domain you would visit: ")+host,
      B("درجة الخطر: ","Risk score: ")+score+"/100",
      verdict,""];
    checks.forEach(function(c){
      lines.push((c.bad?"✗ ":"✓ ")+c.text+(c.bad?" (+"+c.score+")":""));
    });
    lines.push("");
    lines.push(B("هذا فحص إرشادي بالعلامات الظاهرة فقط ولا يزور الرابط؛ غياب العلامات لا يضمن الأمان.",
      "This is a heuristic check of visible signs only and never visits the URL; no signs does not guarantee safety."));
    return {out:lines.join("\n"),msg:verdict,err:score>=25};
  }]]
});
IMPL["csp-builder"]={
  html:function(s){
    var directives=[
      ["defaultSrc","default-src"],["scriptSrc","script-src"],["styleSrc","style-src"],
      ["imgSrc","img-src"],["fontSrc","font-src"],["connectSrc","connect-src"],
      ["frameSrc","frame-src"],["mediaSrc","media-src"]
    ];
    s._dirs=directives;
    var sourceOpts=[["self",B("'self' موقعي فقط","'self' my site only")],
      ["self-inline",B("'self' + inline","'self' + inline")],
      ["self-cdn",B("'self' + نطاقات CDN أكتبها","'self' + CDN domains I list")],
      ["https",B("https: أي موقع آمن","https: any secure site")],
      ["none",B("'none' ممنوع كلياً","'none' block entirely")],
      ["skip",B("لا تضف هذا التوجيه","Skip this directive")]];
    return '<div class="field-3">'
      +directives.map(function(d){
        return selectHTML(s,d[0],d[1],sourceOpts);
      }).join("")
      +textHTML(s,"cdn",B("نطاقات CDN (مفصولة بمسافات)","CDN domains (space separated)"),
        "https://cdnjs.cloudflare.com",true)
      +textHTML(s,"report",B("رابط تقارير الانتهاك (اختياري)","Violation report URL (optional)"),"",true)
      +'</div>'
      +'<div class="opt-row">'
      +optHTML(s,"objectNone",B("object-src 'none' (موصى)","object-src 'none' (recommended)"),true)
      +optHTML(s,"baseSelf",B("base-uri 'self' (موصى)","base-uri 'self' (recommended)"),true)
      +optHTML(s,"frameAncestors",B("frame-ancestors 'self' ضد النقر الخادع","frame-ancestors 'self' anti-clickjacking"),true)
      +optHTML(s,"upgrade",B("upgrade-insecure-requests","upgrade-insecure-requests"),false)
      +'</div>'
      +'<div style="margin-top:14px">'+taHTML(s,"out",B("الترويسة ووسم meta","Header and meta tag"),true)+'</div>'
      +'<div class="btn-row"><button class="btn" data-tact="copy-out">'+ICONS.copy+t("copy")+'</button></div>'
      +msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    var defaults={defaultSrc:"self",scriptSrc:"self",styleSrc:"self-inline",
      imgSrc:"https",fontSrc:"self",connectSrc:"self",frameSrc:"skip",mediaSrc:"skip"};
    Object.keys(defaults).forEach(function(k){
      if(!s[k])F(ws,k).value=defaults[k];
    });
    function update(){
      var cdn=F(ws,"cdn").value.trim();
      var warnings=[];
      var parts=[];
      s._dirs.forEach(function(d){
        var v=F(ws,d[0]).value;
        if(v==="skip")return;
        var sources=v==="self"?"'self'"
          :v==="self-inline"?"'self' 'unsafe-inline'"
          :v==="self-cdn"?"'self'"+(cdn?" "+cdn:"")
          :v==="https"?"https: data:"
          :"'none'";
        if(v==="self-inline"&&d[0]==="scriptSrc")
          warnings.push(B("⚠ 'unsafe-inline' في script-src يلغي أهم حماية CSP ضد XSS",
            "⚠ 'unsafe-inline' in script-src cancels CSP's main XSS protection"));
        if(v==="https"&&d[0]==="scriptSrc")
          warnings.push(B("⚠ السماح بسكربتات من أي https يضعف الحماية كثيراً",
            "⚠ Allowing scripts from any https site weakens protection a lot"));
        parts.push(d[1]+" "+sources);
      });
      if(s.objectNone!==false)parts.push("object-src 'none'");
      if(s.baseSelf!==false)parts.push("base-uri 'self'");
      if(s.frameAncestors!==false)parts.push("frame-ancestors 'self'");
      if(s.upgrade)parts.push("upgrade-insecure-requests");
      var report=F(ws,"report").value.trim();
      if(report)parts.push("report-uri "+report);
      var policy=parts.join("; ");
      var out=F(ws,"out");
      out.value="Content-Security-Policy: "+policy
        +"\n\n<meta http-equiv=\"Content-Security-Policy\" content=\""+policy+"\">"
        +(warnings.length?"\n\n"+warnings.join("\n"):"")
        +"\n\n"+B("جرّب أولاً بوضع Report-Only حتى تتأكد أن شيئاً لا ينكسر:",
          "Test first in report-only mode so nothing breaks:")
        +"\nContent-Security-Policy-Report-Only: "+policy;
      s.out=out.value;
      showMsg(ws,warnings.length?warnings[0]:"",warnings.length?"err":"");
    }
    $all("input,select",ws).forEach(function(el){
      if(el.id==="f-out")return;
      el.addEventListener("input",update);el.addEventListener("change",update);
    });
    update();
    onAct(ws,"copy-out",function(){copyText(F(ws,"out").value);});
  }
};
function stegKeystream(password,length){
  if(!password)return Promise.resolve(new Uint8Array(length));
  var out=new Uint8Array(length),offset=0,counter=0;
  function next(){
    if(offset>=length)return Promise.resolve(out);
    var data=new TextEncoder().encode(password+"#"+counter++);
    return crypto.subtle.digest("SHA-256",data).then(function(buf){
      var bytes=new Uint8Array(buf);
      var take=Math.min(bytes.length,length-offset);
      out.set(bytes.subarray(0,take),offset);
      offset+=take;
      return next();
    });
  }
  return next();
}
IMPL["image-steganography"]={
  html:function(s){
    return '<div class="field-2">'
      +selectHTML(s,"mode",B("الوضع","Mode"),
        [["hide",B("إخفاء رسالة في صورة","Hide a message in an image")],
         ["extract",B("استخراج رسالة من صورة","Extract a message from an image")]])
      +'<div><label class="flabel" for="f-pw">'+B("كلمة مرور (اختيارية)","Password (optional)")+'</label>'
      +'<input class="ti" type="password" id="f-pw" autocomplete="off"></div>'
      +'</div>'
      +'<div style="margin-top:14px">'+dropHTML("image","image/png,image/*")+'</div>'
      +'<div class="file-list" id="file-list"></div>'
      +'<div style="margin-top:14px" id="steg-secret-wrap">'
      +taHTML(s,"secret",B("الرسالة السرية","Secret message"))+'</div>'
      +'<div style="margin-top:14px">'+taHTML(s,"out",B("الرسالة المستخرجة","Extracted message"))+'</div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="go" disabled id="go-btn">'
      +B("نفّذ","Run")+'</button>'
      +'<button class="btn" data-tact="copy-out">'+ICONS.copy+t("copy")+'</button></div>'
      +'<div id="img-out"></div>'+msgHTML()
      +'<p class="note">'+B("تُخفى الرسالة في البت الأقل أهمية من كل قناة لون. النتيجة PNG حصراً — تحويلها إلى JPEG أو ضغطها يدمر الرسالة.",
        "The message hides in the least significant bit of each colour channel. Output is PNG only — converting to JPEG or compressing destroys it.")+'</p>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    var imgEl=null;
    function syncMode(){
      $("#steg-secret-wrap",ws).style.display
        =F(ws,"mode").value==="hide"?"":"none";
    }
    F(ws,"mode").addEventListener("change",syncMode);
    syncMode();
    bindDrop(ws,function(files){
      var file=files[0];
      loadImage(file,function(img,url){
        if(!img){
          showMsg(ws,B("تعذّرت قراءة الصورة","Could not read that image"),"err");
          return;
        }
        imgEl=img;
        $("#file-list",ws).innerHTML='<div class="file-item"><b>'+esc(file.name)
          +'</b><span>'+img.naturalWidth+"×"+img.naturalHeight+" · "
          +B("سعة الإخفاء ~","hiding capacity ~")
          +fmtNum(Math.floor(img.naturalWidth*img.naturalHeight*3/8),0)
          +" "+B("بايت","bytes")+'</span></div>';
        $("#go-btn",ws).disabled=false;
        showMsg(ws,"","");
      });
    });
    onAct(ws,"go",function(){
      if(!imgEl)return;
      var px=imgPixels(ws,imgEl,4000);
      if(!px)return;
      var data=px.data.data;
      var capacity=Math.floor(data.length/4*3/8);
      var password=F(ws,"pw").value;
      if(F(ws,"mode").value==="hide"){
        var secretBytes=new TextEncoder().encode(F(ws,"secret").value);
        if(!secretBytes.length){
          showMsg(ws,B("اكتب الرسالة السرية أولاً","Enter the secret message first"),"err");
          return;
        }
        var payload=new Uint8Array(8+secretBytes.length);
        payload.set([0x55,0x54,0x4C,0x58],0); /* UTLX */
        payload[4]=(secretBytes.length>>>24)&255;
        payload[5]=(secretBytes.length>>>16)&255;
        payload[6]=(secretBytes.length>>>8)&255;
        payload[7]=secretBytes.length&255;
        payload.set(secretBytes,8);
        if(payload.length>capacity){
          showMsg(ws,B("الرسالة أكبر من سعة الصورة (","Message exceeds image capacity (")
            +fmtNum(capacity,0)+B(" بايت) — استخدم صورة أكبر"," bytes) — use a larger image"),"err");
          return;
        }
        stegKeystream(password,payload.length).then(function(stream){
          var bitIndex=0;
          for(var i=0;i<payload.length;i++){
            var byte=payload[i]^stream[i];
            for(var bit=7;bit>=0;bit--){
              var channel=Math.floor(bitIndex/3),ch=bitIndex%3;
              var idx=channel*4+ch;
              data[idx]=(data[idx]&0xFE)|((byte>>bit)&1);
              bitIndex++;
            }
          }
          px.canvas.getContext("2d").putImageData(px.data,0,0);
          canvasBlob(px.canvas,"image/png",1,function(b){
            if(b)showImageResult(ws,b,"utilix-secret.png",[
              ["st-bytes",B("بايتات مخفية","Bytes hidden"),fmtNum(secretBytes.length,0)],
              ["st-cap",B("سعة الصورة","Image capacity"),fmtNum(capacity,0)+" B"]]);
          });
          showMsg(ws,B("أُخفيت الرسالة — نزّل PNG وشاركها كما هي دون إعادة ضغط",
            "Message hidden — download the PNG and share it as-is without recompression"),"ok");
        });
      }else{
        function readBytes(count){
          var out=new Uint8Array(count),bitIndex=0;
          for(var i=0;i<count;i++){
            var byte=0;
            for(var bit=0;bit<8;bit++){
              var channel=Math.floor(bitIndex/3),ch=bitIndex%3;
              byte=(byte<<1)|(data[channel*4+ch]&1);
              bitIndex++;
            }
            out[i]=byte;
          }
          return out;
        }
        var header=readBytes(8);
        stegKeystream(password,8).then(function(stream){
          var plain=header.map(function(b,i){return b^stream[i];});
          var magic=String.fromCharCode(plain[0],plain[1],plain[2],plain[3]);
          if(magic!=="UTLX"){
            showMsg(ws,B("لا رسالة مخفية بأداة Utilix هنا، أو كلمة المرور خاطئة",
              "No Utilix-hidden message here, or the password is wrong"),"err");
            return;
          }
          var len=(plain[4]<<24)|(plain[5]<<16)|(plain[6]<<8)|plain[7];
          if(len<0||len+8>capacity){
            showMsg(ws,B("بيانات الرسالة تالفة أو كلمة المرور خاطئة",
              "Message data is corrupted or the password is wrong"),"err");
            return;
          }
          var full=readBytes(8+len);
          return stegKeystream(password,8+len).then(function(stream2){
            var secret=new Uint8Array(len);
            for(var i=0;i<len;i++)secret[i]=full[8+i]^stream2[8+i];
            var text=new TextDecoder().decode(secret);
            var out=F(ws,"out");out.value=text;s.out=text;
            showMsg(ws,B("استُخرجت الرسالة (","Message extracted (")+len
              +B(" بايت)"," bytes)"),"ok");
          });
        }).catch(function(e){showMsg(ws,String(e.message||e),"err");});
      }
    });
    onAct(ws,"copy-out",function(){copyText(F(ws,"out").value);});
  }
};
/* ---- Media ---- */
function fftMagnitudes(samples){
  var n=samples.length;
  var re=new Float64Array(n),im=new Float64Array(n);
  for(var i=0;i<n;i++){
    var window=0.5*(1-Math.cos(2*Math.PI*i/(n-1)));
    re[i]=samples[i]*window;
  }
  for(var j=1,k=0;j<n;j++){
    var bit=n>>1;
    for(;k&bit;bit>>=1)k^=bit;
    k^=bit;
    if(j<k){
      var tr=re[j];re[j]=re[k];re[k]=tr;
      var ti=im[j];im[j]=im[k];im[k]=ti;
    }
  }
  for(var len=2;len<=n;len<<=1){
    var ang=-2*Math.PI/len;
    var wr=Math.cos(ang),wi=Math.sin(ang);
    for(var a=0;a<n;a+=len){
      var cwr=1,cwi=0;
      for(var b=0;b<len/2;b++){
        var ur=re[a+b],ui=im[a+b];
        var vr=re[a+b+len/2]*cwr-im[a+b+len/2]*cwi;
        var vi=re[a+b+len/2]*cwi+im[a+b+len/2]*cwr;
        re[a+b]=ur+vr;im[a+b]=ui+vi;
        re[a+b+len/2]=ur-vr;im[a+b+len/2]=ui-vi;
        var nwr=cwr*wr-cwi*wi;
        cwi=cwr*wi+cwi*wr;cwr=nwr;
      }
    }
  }
  var mags=new Float64Array(n/2);
  for(var m=0;m<n/2;m++)mags[m]=Math.sqrt(re[m]*re[m]+im[m]*im[m]);
  return mags;
}
IMPL["audio-spectrogram"]={
  html:function(s){
    return dropHTML("file","audio/*")
      +'<div class="file-list" id="file-list"></div>'
      +'<div class="field-2" style="margin-top:16px">'
      +selectHTML(s,"cmap",B("لوحة الألوان","Colour map"),
        [["heat",B("حرارية (أسود ← أحمر ← أصفر)","Heat (black → red → yellow)")],
         ["ocean",B("محيطية (أزرق ← سماوي ← أبيض)","Ocean (blue → cyan → white)")],
         ["gray",B("رمادية","Grayscale")]])
      +selectHTML(s,"fftSize",B("دقة التردد FFT","FFT resolution"),
        [["1024","1024"],["2048","2048"],["4096","4096"]])
      +'</div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="go" disabled id="go-btn">'
      +B("ارسم الطيف","Draw spectrogram")+'</button></div>'
      +'<div id="img-out"></div>'+msgHTML()
      +'<p class="note">'+B("المحور الأفقي الزمن والعمودي التردد (لوغاريتمي)؛ السطوع يعني طاقة أقوى عند ذلك التردد.",
        "Horizontal axis is time, vertical is frequency (log scale); brightness means stronger energy at that frequency.")+'</p>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    var file=null;
    bindDrop(ws,function(files){
      file=files[0];
      $("#file-list",ws).innerHTML='<div class="file-item"><b>'+esc(file.name)
        +'</b><span>'+fmtSize(file.size)+'</span></div>';
      $("#go-btn",ws).disabled=false;
    });
    onAct(ws,"go",function(){
      if(!file)return;
      var ctx=getAudio();
      if(!ctx){
        showMsg(ws,B("المتصفح لا يدعم معالجة الصوت هنا","Audio processing unsupported here"),"err");
        return;
      }
      showMsg(ws,B("جارٍ تحليل الطيف…","Analysing spectrum…"),"ok");
      file.arrayBuffer().then(function(buf){return ctx.decodeAudioData(buf);})
      .then(function(audio){
        var fftSize=parseInt(F(ws,"fftSize").value,10)||2048;
        var hop=fftSize/4;
        var channel=audio.getChannelData(0);
        var frames=Math.max(1,Math.floor((channel.length-fftSize)/hop));
        var W=Math.min(1400,Math.max(300,frames)),H=560;
        var c=document.createElement("canvas");c.width=W;c.height=H;
        var g=c.getContext("2d");
        var image=g.createImageData(W,H);
        var cmap=F(ws,"cmap").value;
        function colorFor(t){
          t=Math.max(0,Math.min(1,t));
          if(cmap==="gray"){var v=Math.round(t*255);return [v,v,v];}
          if(cmap==="ocean"){
            return [Math.round(255*Math.pow(t,2.2)),
              Math.round(255*Math.min(1,t*1.6)),
              Math.round(80+175*Math.min(1,t*1.2))];
          }
          return [Math.round(255*Math.min(1,t*2.2)),
            Math.round(255*Math.max(0,t*2-0.55)),
            Math.round(255*Math.max(0,t*2.6-1.7))];
        }
        var maxMag=0.0001,columns=[];
        for(var x=0;x<W;x++){
          var frameIdx=Math.floor(x/W*frames);
          var start=frameIdx*hop;
          var slice=new Float32Array(fftSize);
          for(var i=0;i<fftSize;i++)slice[i]=channel[start+i]||0;
          var mags=fftMagnitudes(slice);
          columns.push(mags);
          for(var m=0;m<mags.length;m++)maxMag=Math.max(maxMag,mags[m]);
        }
        var minFreq=30,maxFreq=audio.sampleRate/2;
        for(var px=0;px<W;px++){
          var mags2=columns[px];
          for(var py=0;py<H;py++){
            var frac=1-py/H;
            var freq=minFreq*Math.pow(maxFreq/minFreq,frac);
            var bin=Math.min(mags2.length-1,
              Math.max(0,Math.round(freq/audio.sampleRate*fftSize)));
            var db=20*Math.log10((mags2[bin]+1e-9)/maxMag);
            var t=Math.max(0,Math.min(1,(db+80)/80));
            var col=colorFor(t);
            var idx=(py*W+px)*4;
            image.data[idx]=col[0];image.data[idx+1]=col[1];
            image.data[idx+2]=col[2];image.data[idx+3]=255;
          }
        }
        g.putImageData(image,0,0);
        canvasBlob(c,"image/png",1,function(b){
          if(b)showImageResult(ws,b,"utilix-spectrogram.png",[
            ["sp-dur",B("المدة","Duration"),fmtNum(audio.duration,1)+" s"],
            ["sp-sr",B("معدل العينات","Sample rate"),audio.sampleRate+" Hz"],
            ["sp-fft","FFT",String(fftSize)]]);
        });
        showMsg(ws,B("اكتمل رسم الطيف","Spectrogram complete"),"ok");
      }).catch(function(e){
        showMsg(ws,B("تعذّرت قراءة الملف الصوتي: ","Could not decode audio: ")
          +(e.message||e),"err");
      });
    });
  }
};
function estimateBpm(samples,sampleRate){
  var hop=256,frameSize=1024;
  var energies=[];
  for(var start=0;start+frameSize<samples.length;start+=hop){
    var sum=0;
    for(var i=0;i<frameSize;i++){
      var v=samples[start+i];
      sum+=v*v;
    }
    energies.push(Math.sqrt(sum/frameSize));
  }
  var onset=new Float64Array(energies.length);
  for(var j=1;j<energies.length;j++)
    onset[j]=Math.max(0,energies[j]-energies[j-1]);
  var fps=sampleRate/hop;
  var candidates=[];
  for(var bpm=40;bpm<=200;bpm+=0.5){
    var lag=Math.round(60*fps/bpm);
    if(lag<2||lag>=onset.length)continue;
    var score=0,count=0;
    for(var k=0;k+lag<onset.length;k++){
      score+=onset[k]*onset[k+lag];
      count++;
    }
    score/=Math.max(1,count);
    /* gentle preference for the common 80–160 range */
    var weight=bpm>=80&&bpm<=180?1:0.7;
    candidates.push({bpm:bpm,score:score*weight});
  }
  candidates.sort(function(a,b){return b.score-a.score;});
  var top=candidates[0]||{bpm:0,score:0};
  var alternatives=[];
  candidates.forEach(function(cand){
    if(alternatives.length>=3)return;
    var near=alternatives.some(function(a){
      return Math.abs(a.bpm-cand.bpm)<4
        ||Math.abs(a.bpm*2-cand.bpm)<4||Math.abs(a.bpm/2-cand.bpm)<4;
    })||Math.abs(top.bpm-cand.bpm)<4;
    if(!near&&cand!==top)alternatives.push(cand);
  });
  var second=alternatives[0]?alternatives[0].score:0;
  var confidence=top.score>0
    ?Math.min(98,Math.round(45+55*(1-second/top.score))):0;
  return {bpm:top.bpm,alternatives:alternatives,confidence:confidence};
}
IMPL["bpm-detector"]={
  html:function(s){
    return dropHTML("file","audio/*")
      +'<div class="file-list" id="file-list"></div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="go" disabled id="go-btn">'
      +B("اكشف الإيقاع","Detect tempo")+'</button></div>'
      +tilesHTML([["bpm-main","BPM"],["bpm-conf",B("الثقة","Confidence")],
        ["bpm-alt",B("بدائل محتملة","Alternatives")]],"c3")
      +msgHTML()
      +'<p class="note">'+B("الكشف تقديري بتحليل بدايات النغمات والارتباط الذاتي؛ الأغاني بلا إيقاع واضح أو بتغيّر سرعة قد تعطي نصف القيمة أو ضعفها.",
        "Detection is an estimate from onset analysis and autocorrelation; songs without a clear beat or with tempo changes may read half or double.")+'</p>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    var file=null;
    bindDrop(ws,function(files){
      file=files[0];
      $("#file-list",ws).innerHTML='<div class="file-item"><b>'+esc(file.name)
        +'</b><span>'+fmtSize(file.size)+'</span></div>';
      $("#go-btn",ws).disabled=false;
    });
    onAct(ws,"go",function(){
      if(!file)return;
      var ctx=getAudio();
      if(!ctx){
        showMsg(ws,B("المتصفح لا يدعم معالجة الصوت هنا","Audio processing unsupported here"),"err");
        return;
      }
      showMsg(ws,B("جارٍ تحليل الإيقاع…","Analysing tempo…"),"ok");
      file.arrayBuffer().then(function(buf){return ctx.decodeAudioData(buf);})
      .then(function(audio){
        var maxSamples=audio.sampleRate*90;
        var channel=audio.getChannelData(0);
        var samples=channel.length>maxSamples
          ?channel.subarray(0,maxSamples):channel;
        var result=estimateBpm(samples,audio.sampleRate);
        setTile(ws,"bpm-main",result.bpm?fmtNum(result.bpm,1):"—");
        setTile(ws,"bpm-conf",result.confidence+"%");
        setTile(ws,"bpm-alt",result.alternatives.length
          ?result.alternatives.map(function(a){return fmtNum(a.bpm,0);}).join(" · ")
          :"—");
        showMsg(ws,result.bpm
          ?B("الإيقاع المقدّر ","Estimated tempo ")+fmtNum(result.bpm,1)+" BPM"
          :B("تعذّر تقدير إيقاع واضح","Could not estimate a clear tempo"),
          result.bpm?"ok":"err");
      }).catch(function(e){
        showMsg(ws,B("تعذّرت قراءة الملف الصوتي: ","Could not decode audio: ")
          +(e.message||e),"err");
      });
    });
  }
};
function gifEncode(frames,width,height,delayCs){
  /* frames: array of Uint8Array palette indices; global 256-colour palette
     is supplied via frames.palette */
  var palette=frames.palette;
  var bytes=[];
  function pushStr(str){for(var i=0;i<str.length;i++)bytes.push(str.charCodeAt(i));}
  function push16(v){bytes.push(v&255,(v>>8)&255);}
  pushStr("GIF89a");
  push16(width);push16(height);
  bytes.push(0xF7,0,0);
  for(var p=0;p<256;p++){
    var col=palette[p]||[0,0,0];
    bytes.push(col[0],col[1],col[2]);
  }
  pushStr("!\xFF\x0BNETSCAPE2.0\x03\x01\x00\x00\x00");
  frames.forEach(function(indices){
    pushStr("!\xF9\x04\x00");
    push16(delayCs);
    bytes.push(0,0);
    bytes.push(0x2C);
    push16(0);push16(0);push16(width);push16(height);
    bytes.push(0);
    var minCodeSize=8;
    bytes.push(minCodeSize);
    var clearCode=1<<minCodeSize,endCode=clearCode+1;
    var dict={},nextCode=endCode+1,codeSize=minCodeSize+1;
    var bitBuffer=0,bitCount=0,compressed=[];
    function emit(code){
      bitBuffer|=code<<bitCount;
      bitCount+=codeSize;
      while(bitCount>=8){
        compressed.push(bitBuffer&255);
        bitBuffer>>=8;bitCount-=8;
      }
    }
    function resetDict(){
      dict={};
      for(var i=0;i<clearCode;i++)dict[String.fromCharCode(i)]=i;
      nextCode=endCode+1;
      codeSize=minCodeSize+1;
    }
    resetDict();
    emit(clearCode);
    var current=String.fromCharCode(indices[0]);
    for(var i=1;i<indices.length;i++){
      var ch=String.fromCharCode(indices[i]);
      var combined=current+ch;
      if(dict[combined]!=null){
        current=combined;
      }else{
        emit(dict[current]);
        if(nextCode<4096){
          dict[combined]=nextCode++;
          if(nextCode-1>=(1<<codeSize)&&codeSize<12)codeSize++;
        }else{
          emit(clearCode);
          resetDict();
        }
        current=ch;
      }
    }
    emit(dict[current]);
    emit(endCode);
    if(bitCount>0)compressed.push(bitBuffer&255);
    for(var o=0;o<compressed.length;o+=255){
      var chunk=compressed.slice(o,o+255);
      bytes.push(chunk.length);
      chunk.forEach(function(b){bytes.push(b);});
    }
    bytes.push(0);
  });
  bytes.push(0x3B);
  return new Uint8Array(bytes);
}
function medianCutPalette(pixels,maxColors){
  var boxes=[pixels];
  while(boxes.length<maxColors){
    var splitIdx=-1,splitRange=0,splitChannel=0;
    boxes.forEach(function(box,bi){
      if(box.length<2)return;
      for(var ch=0;ch<3;ch++){
        var min=255,max=0;
        box.forEach(function(px){
          min=Math.min(min,px[ch]);max=Math.max(max,px[ch]);
        });
        if(max-min>splitRange){
          splitRange=max-min;splitIdx=bi;splitChannel=ch;
        }
      }
    });
    if(splitIdx<0)break;
    var box=boxes.splice(splitIdx,1)[0];
    box.sort(function(a,b){return a[splitChannel]-b[splitChannel];});
    var mid=Math.floor(box.length/2);
    boxes.push(box.slice(0,mid),box.slice(mid));
  }
  return boxes.map(function(box){
    var sum=[0,0,0];
    box.forEach(function(px){sum[0]+=px[0];sum[1]+=px[1];sum[2]+=px[2];});
    var n=Math.max(1,box.length);
    return [Math.round(sum[0]/n),Math.round(sum[1]/n),Math.round(sum[2]/n)];
  });
}
IMPL["video-to-gif"]={
  html:function(s){
    return dropHTML("file","video/*")
      +'<div class="file-list" id="file-list"></div>'
      +'<div id="vg-area"></div>'
      +'<div class="field-3" style="margin-top:16px">'
      +numHTML(s,"start",B("بداية المقطع (ثانية)","Clip start (seconds)"),0,"any")
      +numHTML(s,"duration",B("مدة المقطع (ثانية، حتى 10)","Clip duration (seconds, max 10)"),3,"any")
      +selectHTML(s,"fps",B("إطارات بالثانية","Frames per second"),
        [["8","8"],["12","12"],["15","15"],["20","20"]])
      +selectHTML(s,"width",B("عرض GIF","GIF width"),
        [["320","320px"],["480","480px"],["640","640px"]])
      +'</div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="go" disabled id="go-btn">'
      +B("حوّل إلى GIF","Convert to GIF")+'</button></div>'
      +'<div id="img-out"></div>'+msgHTML()
      +'<p class="note">'+B("يُبنى GIF بلوحة 256 لوناً محسوبة من إطارات المقطع؛ المقاطع الأقصر والأصغر تعطي ملفات أخف بكثير.",
        "The GIF uses a 256-colour palette computed from the clip frames; shorter, smaller clips give much lighter files.")+'</p>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    var video=null;
    bindDrop(ws,function(files){
      var file=files[0],url=URL.createObjectURL(file);
      $("#file-list",ws).innerHTML='<div class="file-item"><b>'+esc(file.name)
        +'</b><span>'+fmtSize(file.size)+'</span></div>';
      $("#vg-area",ws).innerHTML='<video controls src="'+url
        +'" style="width:100%;max-height:320px;margin-top:14px;border-radius:14px;background:#000"></video>';
      video=$("video",ws);
      video.addEventListener("loadedmetadata",function(){
        $("#go-btn",ws).disabled=false;
        showMsg(ws,B("مدة الفيديو ","Video duration ")+fmtNum(video.duration,1)
          +" "+B("ثانية","seconds")+" · "+video.videoWidth+"×"+video.videoHeight,"ok");
      });
    });
    onAct(ws,"go",function(){
      if(!video)return;
      var start=Math.max(0,numVal(ws,"start")||0);
      var duration=Math.max(0.2,Math.min(10,numVal(ws,"duration")||3));
      var fps=parseInt(F(ws,"fps").value,10)||12;
      var width=parseInt(F(ws,"width").value,10)||480;
      var height=Math.max(2,Math.round(width*video.videoHeight/video.videoWidth));
      var frameCount=Math.max(2,Math.round(duration*fps));
      if(start+duration>video.duration+0.05){
        showMsg(ws,B("المقطع يتجاوز نهاية الفيديو (","Clip exceeds the video end (")
          +fmtNum(video.duration,1)+B(" ثانية)"," seconds)"),"err");
        return;
      }
      var btn=$("#go-btn",ws);btn.disabled=true;
      var canvas=document.createElement("canvas");
      canvas.width=width;canvas.height=height;
      var ctx=canvas.getContext("2d",{willReadFrequently:true});
      var rawFrames=[];
      var idx=0;
      showMsg(ws,B("جارٍ التقاط الإطارات…","Capturing frames…"),"ok");
      function seekTo(time){
        return new Promise(function(resolve){
          function onSeeked(){
            video.removeEventListener("seeked",onSeeked);
            resolve();
          }
          video.addEventListener("seeked",onSeeked);
          video.currentTime=time;
        });
      }
      function captureNext(){
        if(idx>=frameCount){
          finish();
          return;
        }
        var time=start+idx/fps;
        seekTo(Math.min(time,video.duration-0.01)).then(function(){
          ctx.drawImage(video,0,0,width,height);
          try{
            rawFrames.push(new Uint8ClampedArray(
              ctx.getImageData(0,0,width,height).data));
          }catch(e){
            btn.disabled=false;
            showMsg(ws,B("تعذّرت قراءة إطارات الفيديو في هذا المتصفح",
              "Could not read video frames in this browser"),"err");
            return;
          }
          idx++;
          if(idx%6===0)showMsg(ws,B("التقطنا ","Captured ")+idx+" / "+frameCount
            +" "+B("إطاراً","frames"),"ok");
          captureNext();
        });
      }
      function finish(){
        showMsg(ws,B("جارٍ ترميز GIF…","Encoding GIF…"),"ok");
        setTimeout(function(){
          try{
            var samples=[];
            rawFrames.forEach(function(frame,fi){
              if(fi%Math.max(1,Math.floor(rawFrames.length/6))!==0)return;
              for(var i=0;i<frame.length;i+=16)
                samples.push([frame[i],frame[i+1],frame[i+2]]);
            });
            var palette=medianCutPalette(samples,256);
            while(palette.length<256)palette.push([0,0,0]);
            var cache={};
            function nearestIndex(r,g,b){
              var key=(r>>3)+","+(g>>3)+","+(b>>3);
              if(cache[key]!=null)return cache[key];
              var best=0,bestDist=1e18;
              for(var i=0;i<256;i++){
                var dr=r-palette[i][0],dg=g-palette[i][1],db=b-palette[i][2];
                var dist=dr*dr+dg*dg+db*db;
                if(dist<bestDist){bestDist=dist;best=i;}
              }
              cache[key]=best;
              return best;
            }
            var frames=rawFrames.map(function(frame){
              var indices=new Uint8Array(width*height);
              for(var p=0;p<width*height;p++)
                indices[p]=nearestIndex(frame[p*4],frame[p*4+1],frame[p*4+2]);
              return indices;
            });
            frames.palette=palette;
            var gifBytes=gifEncode(frames,width,height,Math.round(100/fps));
            var blob=new Blob([gifBytes],{type:"image/gif"});
            showImageResult(ws,blob,"utilix-video.gif",[
              ["vg-frames",B("الإطارات","Frames"),String(frameCount)],
              ["vg-size",B("الأبعاد","Dimensions"),width+"×"+height]]);
            showMsg(ws,B("تم إنشاء GIF — يعمل بتكرار لا نهائي",
              "GIF created — loops forever"),"ok");
          }catch(e){
            showMsg(ws,B("تعذّر إنشاء GIF: ","Could not create GIF: ")+(e.message||e),"err");
          }
          btn.disabled=false;
        },30);
      }
      video.pause();
      captureNext();
    });
  }
};
IMPL["audio-eq"]={
  html:function(s){
    var bands=[[60,B("باس عميق","Sub bass")],[230,B("باس","Bass")],
      [910,B("وسط","Midrange")],[3600,B("حضور","Presence")],[14000,B("تريبل","Treble")]];
    s._bands=bands;
    return dropHTML("file","audio/*")
      +'<div class="file-list" id="file-list"></div><div id="eq-area"></div>'
      +'<div class="field-2" style="margin-top:16px">'
      +selectHTML(s,"preset",B("إعداد جاهز","Preset"),
        [["flat",B("مسطّح (بدون تغيير)","Flat (no change)")],
         ["bass",B("تعزيز الباس","Bass boost")],
         ["vocal",B("وضوح الصوت البشري","Vocal clarity")],
         ["bright",B("سطوع وتريبل","Bright")],
         ["warm",B("دافئ","Warm")],
         ["podcast",B("بودكاست","Podcast")]])
      +'</div>'
      +'<div class="field-3" style="margin-top:14px">'
      +bands.map(function(b,i){
        return rangeHTML(s,"band"+i,b[0]+" Hz — "+b[1],-12,12,0," dB");
      }).join("")
      +'</div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="go" disabled id="go-btn">'
      +ICONS.download+B("طبّق ونزّل WAV","Apply & download WAV")+'</button></div>'
      +msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    var file=null;
    bindDrop(ws,function(files){
      file=files[0];
      $("#file-list",ws).innerHTML='<div class="file-item"><b>'+esc(file.name)
        +'</b><span>'+fmtSize(file.size)+'</span></div>';
      $("#eq-area",ws).innerHTML='<audio controls src="'+URL.createObjectURL(file)
        +'" style="width:100%;margin-top:14px"></audio>';
      $("#go-btn",ws).disabled=false;
    });
    var PRESETS={flat:[0,0,0,0,0],bass:[8,6,0,-2,-2],vocal:[-3,-1,3,5,2],
      bright:[-2,0,1,5,8],warm:[5,4,1,-2,-4],podcast:[-4,0,4,4,-1]};
    F(ws,"preset").addEventListener("change",function(){
      var values=PRESETS[F(ws,"preset").value]||PRESETS.flat;
      values.forEach(function(v,i){
        var el=F(ws,"band"+i);
        el.value=v;s["band"+i]=v;
        var lab=$("#rv-band"+i,ws);
        if(lab)lab.textContent=v;
      });
    });
    onAct(ws,"go",function(){
      if(!file)return;
      var ctx=getAudio();
      if(!ctx||!window.OfflineAudioContext){
        showMsg(ws,B("المتصفح لا يدعم معالجة الصوت هنا","Audio processing unsupported here"),"err");
        return;
      }
      showMsg(ws,B("جارٍ تطبيق المعادل…","Applying equalizer…"),"ok");
      file.arrayBuffer().then(function(buf){return ctx.decodeAudioData(buf);})
      .then(function(audio){
        var offline=new OfflineAudioContext(
          Math.min(2,audio.numberOfChannels),audio.length,audio.sampleRate);
        var source=offline.createBufferSource();
        source.buffer=audio;
        var node=source;
        s._bands.forEach(function(band,i){
          var filter=offline.createBiquadFilter();
          filter.type=i===0?"lowshelf":(i===s._bands.length-1?"highshelf":"peaking");
          filter.frequency.value=band[0];
          filter.Q.value=0.9;
          filter.gain.value=s["band"+i]==null?0:s["band"+i];
          node.connect(filter);
          node=filter;
        });
        node.connect(offline.destination);
        source.start();
        return offline.startRendering();
      }).then(function(rendered){
        var channels=[];
        for(var c=0;c<rendered.numberOfChannels;c++)
          channels.push(new Float32Array(rendered.getChannelData(c)));
        downloadBlob(wavBlob(channels,rendered.sampleRate),"utilix-eq.wav");
        showMsg(ws,B("تم التنزيل WAV بالمعادل المطبق","Downloaded WAV with EQ applied"),"ok");
      }).catch(function(e){
        showMsg(ws,B("تعذّرت معالجة الملف الصوتي: ","Could not process audio: ")
          +(e.message||e),"err");
      });
    });
  }
};
function parseMidi(bytes){
  function u32(o){return ((bytes[o]<<24)|(bytes[o+1]<<16)|(bytes[o+2]<<8)|bytes[o+3])>>>0;}
  function u16(o){return (bytes[o]<<8)|bytes[o+1];}
  function str(o,len){
    return String.fromCharCode.apply(null,Array.from(bytes.subarray(o,o+len)));
  }
  if(bytes.length<14||str(0,4)!=="MThd")
    throw new Error(B("هذا الملف ليس MIDI (لا ترويسة MThd)","This is not a MIDI file (no MThd header)"));
  var format=u16(8),trackCount=u16(10),division=u16(12);
  var pos=8+u32(4);
  var tracks=[],tempos=[],timeSigs=[];
  for(var t=0;t<trackCount&&pos+8<=bytes.length;t++){
    if(str(pos,4)!=="MTrk")break;
    var trackLen=u32(pos+4),trackEnd=pos+8+trackLen;
    var p=pos+8,runningStatus=0,tick=0;
    var notes=0,minNote=127,maxNote=0,programs={},name="";
    var noteOnTicks={};
    function readVarLen(){
      var value=0;
      while(p<trackEnd){
        var b=bytes[p++];
        value=(value<<7)|(b&0x7F);
        if(!(b&0x80))break;
      }
      return value;
    }
    while(p<trackEnd){
      tick+=readVarLen();
      var status=bytes[p];
      if(status&0x80){runningStatus=status;p++;}
      else status=runningStatus;
      if(status===0xFF){
        var metaType=bytes[p++];
        var metaLen=readVarLen();
        var metaStart=p;
        if(metaType===0x51&&metaLen===3){
          var mpq=(bytes[p]<<16)|(bytes[p+1]<<8)|bytes[p+2];
          tempos.push({tick:tick,bpm:60000000/mpq});
        }else if(metaType===0x58&&metaLen>=2){
          timeSigs.push(bytes[p]+"/"+Math.pow(2,bytes[p+1]));
        }else if(metaType===0x03){
          name=new TextDecoder().decode(bytes.subarray(p,p+metaLen));
        }
        p=metaStart+metaLen;
      }else if(status===0xF0||status===0xF7){
        var sysexLen=readVarLen();
        p+=sysexLen;
      }else{
        var hi=status&0xF0;
        var dataBytes=(hi===0xC0||hi===0xD0)?1:2;
        var d1=bytes[p],d2=dataBytes>1?bytes[p+1]:0;
        if(hi===0x90&&d2>0){
          notes++;
          minNote=Math.min(minNote,d1);maxNote=Math.max(maxNote,d1);
          noteOnTicks[d1]=tick;
        }else if(hi===0xC0){
          programs[d1]=1;
        }
        p+=dataBytes;
      }
    }
    tracks.push({name:name,notes:notes,minNote:notes?minNote:null,
      maxNote:notes?maxNote:null,ticks:tick,
      programs:Object.keys(programs).map(Number)});
    pos=trackEnd;
  }
  var maxTicks=Math.max.apply(null,tracks.map(function(t){return t.ticks;}).concat([0]));
  var durationSec=null;
  if(!(division&0x8000)&&division>0){
    var sorted=tempos.slice().sort(function(a,b){return a.tick-b.tick;});
    if(!sorted.length||sorted[0].tick>0)sorted.unshift({tick:0,bpm:120});
    durationSec=0;
    for(var i=0;i<sorted.length;i++){
      var segEnd=i+1<sorted.length?sorted[i+1].tick:maxTicks;
      var segTicks=Math.max(0,Math.min(segEnd,maxTicks)-sorted[i].tick);
      durationSec+=segTicks/division*60/sorted[i].bpm;
    }
  }
  return {format:format,trackCount:trackCount,division:division,
    tracks:tracks,tempos:tempos,timeSigs:timeSigs,
    maxTicks:maxTicks,durationSec:durationSec};
}
IMPL["midi-analyzer"]=fileTextTool({
  accept:".mid,.midi,audio/midi",
  outLabel:BL("تحليل ملف MIDI","MIDI analysis"),
  download:"utilix-midi.txt",
  read:function(s,ws,file){
    return file.arrayBuffer().then(function(buf){
      var midi=parseMidi(new Uint8Array(buf));
      var NOTE_NAMES=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];
      function noteName(n){
        return n==null?"—":NOTE_NAMES[n%12]+(Math.floor(n/12)-1);
      }
      var GM=["Acoustic Grand Piano","Bright Piano","Electric Grand","Honky-tonk",
        "Electric Piano 1","Electric Piano 2","Harpsichord","Clavinet","Celesta",
        "Glockenspiel","Music Box","Vibraphone","Marimba","Xylophone","Tubular Bells",
        "Dulcimer","Drawbar Organ","Percussive Organ","Rock Organ","Church Organ",
        "Reed Organ","Accordion","Harmonica","Tango Accordion","Acoustic Guitar (nylon)",
        "Acoustic Guitar (steel)","Electric Guitar (jazz)","Electric Guitar (clean)",
        "Electric Guitar (muted)","Overdriven Guitar","Distortion Guitar","Guitar Harmonics",
        "Acoustic Bass","Electric Bass (finger)","Electric Bass (pick)","Fretless Bass",
        "Slap Bass 1","Slap Bass 2","Synth Bass 1","Synth Bass 2","Violin","Viola",
        "Cello","Contrabass","Tremolo Strings","Pizzicato Strings","Orchestral Harp",
        "Timpani","String Ensemble 1","String Ensemble 2","Synth Strings 1",
        "Synth Strings 2","Choir Aahs","Voice Oohs","Synth Choir","Orchestra Hit",
        "Trumpet","Trombone","Tuba","Muted Trumpet","French Horn","Brass Section",
        "Synth Brass 1","Synth Brass 2","Soprano Sax","Alto Sax","Tenor Sax",
        "Baritone Sax","Oboe","English Horn","Bassoon","Clarinet","Piccolo","Flute",
        "Recorder","Pan Flute","Blown Bottle","Shakuhachi","Whistle","Ocarina",
        "Lead 1 (square)","Lead 2 (sawtooth)","Lead 3 (calliope)","Lead 4 (chiff)",
        "Lead 5 (charang)","Lead 6 (voice)","Lead 7 (fifths)","Lead 8 (bass+lead)",
        "Pad 1 (new age)","Pad 2 (warm)","Pad 3 (polysynth)","Pad 4 (choir)",
        "Pad 5 (bowed)","Pad 6 (metallic)","Pad 7 (halo)","Pad 8 (sweep)",
        "FX 1 (rain)","FX 2 (soundtrack)","FX 3 (crystal)","FX 4 (atmosphere)",
        "FX 5 (brightness)","FX 6 (goblins)","FX 7 (echoes)","FX 8 (sci-fi)",
        "Sitar","Banjo","Shamisen","Koto","Kalimba","Bagpipe","Fiddle","Shanai",
        "Tinkle Bell","Agogo","Steel Drums","Woodblock","Taiko Drum","Melodic Tom",
        "Synth Drum","Reverse Cymbal","Guitar Fret Noise","Breath Noise","Seashore",
        "Bird Tweet","Telephone Ring","Helicopter","Applause","Gunshot"];
      var lines=[];
      lines.push(B("الملف: ","File: ")+file.name+" ("+fmtSize(file.size)+")");
      lines.push(B("الصيغة: ","Format: ")+"Type "+midi.format
        +(midi.format===0?B(" (مسار واحد)"," (single track)")
          :midi.format===1?B(" (مسارات متزامنة)"," (simultaneous tracks)"): ""));
      lines.push(B("عدد المسارات: ","Tracks: ")+midi.trackCount);
      lines.push(B("الدقة: ","Resolution: ")+(midi.division&0x8000
        ?"SMPTE":midi.division+" ticks/beat"));
      if(midi.durationSec!=null)
        lines.push(B("المدة التقديرية: ","Estimated duration: ")
          +Math.floor(midi.durationSec/60)+":"
          +String(Math.round(midi.durationSec%60)).padStart(2,"0"));
      if(midi.tempos.length)
        lines.push(B("الإيقاعات BPM: ","Tempos BPM: ")
          +midi.tempos.map(function(t){return fmtNum(t.bpm,1);}).join(", "));
      if(midi.timeSigs.length)
        lines.push(B("الميزان: ","Time signature: ")+midi.timeSigs.join(", "));
      var totalNotes=midi.tracks.reduce(function(a,t){return a+t.notes;},0);
      lines.push(B("مجموع النغمات: ","Total notes: ")+fmtNum(totalNotes,0));
      lines.push("");
      midi.tracks.forEach(function(track,i){
        lines.push(B("مسار ","Track ")+(i+1)
          +(track.name?": "+track.name:"")
          +" — "+track.notes+" "+B("نغمة","notes")
          +(track.notes?" · "+B("المدى ","range ")
            +noteName(track.minNote)+"–"+noteName(track.maxNote):"")
          +(track.programs.length?" · "
            +track.programs.map(function(p){
              return GM[p]||("Program "+p);}).join(", "):""));
      });
      return {out:lines.join("\n"),
        msg:midi.trackCount+" "+B("مساراً","tracks")+" · "
          +fmtNum(totalNotes,0)+" "+B("نغمة","notes")};
    });
  }
});


