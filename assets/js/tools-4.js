/* Utilix — tool implementations (batch 4). Every IMPL entry is a real, working tool. */
"use strict";
/* ================= Batch 4 ================= */
function BL(ar,en){return function(){return B(ar,en);};}
function csvCell(v){
  v=String(v==null?"":v);
  return /[",\n\r]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v;
}
function rowsToCSV(rows){
  return rows.map(function(r){return r.map(csvCell).join(",");}).join("\n");
}
/* ---- Images ---- */
IMPL["image-pixelate"]=imageTool({
  goLabel:BL("بكسل ونزّل","Pixelate & download"),
  controls:function(s){return '<div style="margin-top:18px">'
    +rangeHTML(s,"amt",B("حجم البكسل","Pixel size"),2,80,16,"px")+'</div>';},
  run:function(s,ws,img){
    var amt=s.amt||16;
    var sw=Math.max(1,Math.round(img.naturalWidth/amt));
    var sh=Math.max(1,Math.round(img.naturalHeight/amt));
    var small=document.createElement("canvas");small.width=sw;small.height=sh;
    small.getContext("2d").drawImage(img,0,0,sw,sh);
    var c=document.createElement("canvas");
    c.width=img.naturalWidth;c.height=img.naturalHeight;
    var ctx=c.getContext("2d");ctx.imageSmoothingEnabled=false;
    ctx.drawImage(small,0,0,c.width,c.height);
    canvasBlob(c,"image/png",1,function(b){
      if(b)showImageResult(ws,b,"utilix-pixelated.png",[
        ["r-grid",B("شبكة البكسلات","Pixel grid"),sw+"×"+sh]]);
    });
  }
});
IMPL["image-duotone"]=imageTool({
  goLabel:BL("لوّن ونزّل","Apply duotone & download"),
  controls:function(s){return '<div class="field-3" style="margin-top:18px">'
    +'<div><label class="flabel" for="f-dark">'+B("لون الظلال","Shadow colour")+'</label>'
    +'<input type="color" id="f-dark" value="#1e1b4b"></div>'
    +'<div><label class="flabel" for="f-light">'+B("لون الإضاءة","Highlight colour")+'</label>'
    +'<input type="color" id="f-light" value="#5eead4"></div>'
    +rangeHTML(s,"amt",B("القوة","Strength"),0,100,100,"%")+'</div>';},
  run:function(s,ws,img){
    var dark=hexToRgb(F(ws,"dark").value),light=hexToRgb(F(ws,"light").value);
    var amt=(s.amt==null?100:s.amt)/100;
    var c=document.createElement("canvas");
    c.width=img.naturalWidth;c.height=img.naturalHeight;
    var ctx=c.getContext("2d");ctx.drawImage(img,0,0);
    var data;
    try{data=ctx.getImageData(0,0,c.width,c.height);}
    catch(e){showMsg(ws,B("تعذّرت قراءة بكسلات الصورة","Could not read image pixels"),"err");return;}
    var d=data.data;
    for(var i=0;i<d.length;i+=4){
      var lum=(0.2126*d[i]+0.7152*d[i+1]+0.0722*d[i+2])/255;
      d[i]=d[i]+((dark.r+(light.r-dark.r)*lum)-d[i])*amt;
      d[i+1]=d[i+1]+((dark.g+(light.g-dark.g)*lum)-d[i+1])*amt;
      d[i+2]=d[i+2]+((dark.b+(light.b-dark.b)*lum)-d[i+2])*amt;
    }
    ctx.putImageData(data,0,0);
    canvasBlob(c,"image/png",1,function(b){if(b)showImageResult(ws,b,"utilix-duotone.png");});
  }
});
IMPL["image-collage"]={
  html:function(s){
    return dropHTML("image","image/*",true)
      +'<div class="file-list" id="file-list"></div>'
      +'<div class="field-3" style="margin-top:18px">'
      +selectHTML(s,"cols",B("عدد الأعمدة","Columns"),[["2","2"],["3","3"],["4","4"],["5","5"]])
      +rangeHTML(s,"gap",B("الفجوة بين الصور","Gap between photos"),0,60,12,"px")
      +'<div><label class="flabel" for="f-bg">'+B("لون الخلفية","Background colour")+'</label>'
      +'<input type="color" id="f-bg" value="#ffffff"></div></div>'
      +'<p class="note">'+B("كل صورة تُقصّ من المنتصف لملء خليتها (نسبة 4:3).",
        "Each photo is centre-cropped to fill its cell (4:3).")+'</p>'
      +'<div class="btn-row"><button class="btn primary" data-tact="go" disabled id="go-btn">'
      +B("اجمع ونزّل","Build collage & download")+'</button></div>'
      +'<div id="img-out"></div>'+msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    var files=[];
    bindDrop(ws,function(fs){
      files=fs.filter(function(f){return /^image\//.test(f.type);});
      if(!files.length){showMsg(ws,B("اختر صوراً من فضلك","Please choose images"),"err");return;}
      showMsg(ws,"","");
      $("#file-list",ws).innerHTML=files.map(function(f){
        return '<div class="file-item"><b>'+esc(f.name)+'</b><span>'+fmtSize(f.size)+'</span></div>';
      }).join("");
      $("#go-btn",ws).disabled=false;
    });
    onAct(ws,"go",function(){
      if(!files.length)return;
      var cols=parseInt(F(ws,"cols").value,10)||3;s.cols=String(cols);
      var gap=s.gap==null?12:s.gap,bg=F(ws,"bg").value;
      var cellW=720,cellH=540;
      var rows=Math.ceil(files.length/cols);
      Promise.all(files.map(function(f){
        return new Promise(function(res){loadImage(f,function(img){res(img);});});
      })).then(function(imgs){
        imgs=imgs.filter(Boolean);
        if(!imgs.length){showMsg(ws,B("تعذّرت قراءة الصور","Could not read those images"),"err");return;}
        var c=document.createElement("canvas");
        c.width=cols*cellW+(cols+1)*gap;
        c.height=rows*cellH+(rows+1)*gap;
        var ctx=c.getContext("2d");ctx.fillStyle=bg;ctx.fillRect(0,0,c.width,c.height);
        imgs.forEach(function(img,i){
          var x=gap+(i%cols)*(cellW+gap),y=gap+Math.floor(i/cols)*(cellH+gap);
          var scale=Math.max(cellW/img.naturalWidth,cellH/img.naturalHeight);
          var dw=img.naturalWidth*scale,dh=img.naturalHeight*scale;
          ctx.save();ctx.beginPath();ctx.rect(x,y,cellW,cellH);ctx.clip();
          ctx.drawImage(img,x+(cellW-dw)/2,y+(cellH-dh)/2,dw,dh);
          ctx.restore();
        });
        canvasBlob(c,"image/png",1,function(b){
          if(b)showImageResult(ws,b,"utilix-collage.png",[
            ["r-n",B("صورة","photos"),String(imgs.length)],
            ["r-dim",B("الأبعاد","Size"),c.width+"×"+c.height]]);
        });
      });
    });
  }
};
IMPL["image-caption"]=imageTool({
  goLabel:BL("أضف الشريط ونزّل","Add caption & download"),
  controls:function(s){return '<div class="field-2" style="margin-top:18px">'
    +textHTML(s,"cap",B("نص الشريط","Caption text"),"Utilix")
    +selectHTML(s,"pos",B("الموضع","Position"),[
      ["bottom",B("أسفل الصورة","Below the image")],
      ["top",B("أعلى الصورة","Above the image")]])
    +'<div><label class="flabel" for="f-barbg">'+B("لون الشريط","Bar colour")+'</label>'
    +'<input type="color" id="f-barbg" value="#17171c"></div>'
    +'<div><label class="flabel" for="f-barfg">'+B("لون النص","Text colour")+'</label>'
    +'<input type="color" id="f-barfg" value="#ffffff"></div>'
    +rangeHTML(s,"barh",B("ارتفاع الشريط","Bar height"),6,30,13,"%")+'</div>';},
  run:function(s,ws,img){
    var text=F(ws,"cap").value||"Utilix";s.cap=text;
    var pos=F(ws,"pos").value;s.pos=pos;
    var barH=Math.max(36,Math.round(img.naturalHeight*(s.barh||13)/100));
    var c=document.createElement("canvas");
    c.width=img.naturalWidth;c.height=img.naturalHeight+barH;
    var ctx=c.getContext("2d");
    var imgY=pos==="top"?barH:0,barY=pos==="top"?0:img.naturalHeight;
    ctx.fillStyle=F(ws,"barbg").value;ctx.fillRect(0,0,c.width,c.height);
    ctx.drawImage(img,0,imgY);
    var fs=Math.round(barH*0.46);
    ctx.font="700 "+fs+"px "+getComputedStyle(document.body).fontFamily;
    while(ctx.measureText(text).width>c.width*0.92&&fs>10){
      fs-=2;ctx.font="700 "+fs+"px "+getComputedStyle(document.body).fontFamily;
    }
    ctx.fillStyle=F(ws,"barfg").value;
    ctx.textAlign="center";ctx.textBaseline="middle";
    ctx.fillText(text,c.width/2,barY+barH/2);
    canvasBlob(c,"image/png",1,function(b){if(b)showImageResult(ws,b,"utilix-caption.png");});
  }
});
IMPL["image-channels"]=imageTool({
  goLabel:BL("بدّل ونزّل","Swap & download"),
  controls:function(s){return '<div style="margin-top:18px">'
    +selectHTML(s,"perm",B("ترتيب القنوات الجديد","New channel order"),[
      ["gbr","R←G, G←B, B←R"],["brg","R←B, G←R, B←G"],
      ["grb","R←G, G←R, B←B"],["rbg","R←R, G←B, B←G"],
      ["bgr","R←B, G←G, B←R"]])+'</div>';},
  run:function(s,ws,img){
    var perm=F(ws,"perm").value;s.perm=perm;
    var idx={r:0,g:1,b:2};
    var map=[idx[perm[0]],idx[perm[1]],idx[perm[2]]];
    var c=document.createElement("canvas");
    c.width=img.naturalWidth;c.height=img.naturalHeight;
    var ctx=c.getContext("2d");ctx.drawImage(img,0,0);
    var data;
    try{data=ctx.getImageData(0,0,c.width,c.height);}
    catch(e){showMsg(ws,B("تعذّرت قراءة بكسلات الصورة","Could not read image pixels"),"err");return;}
    var d=data.data;
    for(var i=0;i<d.length;i+=4){
      var r=d[i],g=d[i+1],b=d[i+2],src=[r,g,b];
      d[i]=src[map[0]];d[i+1]=src[map[1]];d[i+2]=src[map[2]];
    }
    ctx.putImageData(data,0,0);
    canvasBlob(c,"image/png",1,function(bb){if(bb)showImageResult(ws,bb,"utilix-channels.png");});
  }
});
/* ---- PDF ---- */
IMPL["pdf-reorder"]=pdfSingleTool({
  goLabel:BL("رتّب ونزّل","Reorder & download"),
  controls:function(s){return '<div style="margin-top:16px">'
    +textHTML(s,"order",B("الترتيب الجديد (مثال: 3, 1, 2 — يمكنك حذف صفحات بتركها خارج القائمة)",
      "New order (e.g. 3, 1, 2 — leave pages out to drop them)"))+'</div>';},
  run:function(s,ws,doc,file,pageCount){
    var spec=F(ws,"order").value.trim();
    var parts=spec.split(/[,\s]+/).filter(Boolean);
    var idx=[],seen={};
    for(var i=0;i<parts.length;i++){
      var n=parseInt(parts[i],10);
      if(isNaN(n)||n<1||n>pageCount)
        return {msg:B("رقم صفحة غير صالح: ","Invalid page number: ")+parts[i]
          +" ("+B("الملف فيه ","file has ")+pageCount+" "+B("صفحة","pages")+")",err:true};
      if(seen[n])return {msg:B("الصفحة مكررة في الترتيب: ","Page repeated in order: ")+n,err:true};
      seen[n]=1;idx.push(n-1);
    }
    if(!idx.length)return {msg:B("اكتب ترتيب الصفحات أولاً","Type the page order first"),err:true};
    return PDFLib.PDFDocument.create().then(function(out){
      return out.copyPages(doc,idx).then(function(pages){
        pages.forEach(function(p){out.addPage(p);});return out.save();
      });
    }).then(function(bytes){return {bytes:bytes,name:"utilix-reordered.pdf",
      msg:B("أُعيد ترتيب ","Reordered ")+idx.length+" "+B("صفحة وتنزيل الملف","pages and downloaded")};});
  }
});
IMPL["pdf-duplicate"]=pdfSingleTool({
  goLabel:BL("كرّر ونزّل","Duplicate & download"),
  controls:function(s){return '<div class="field-2" style="margin-top:16px">'
    +textHTML(s,"pages",B("الصفحات (فارغ = الكل، مثال: 1-3, 5)","Pages (empty = all, e.g. 1-3, 5)"))
    +numHTML(s,"copies",B("نسخ إضافية لكل صفحة مختارة","Extra copies per chosen page"),1,1)
    +'</div>';},
  run:function(s,ws,doc,file,pageCount){
    var spec=F(ws,"pages").value.trim();
    var chosen=spec?parsePageSpec(spec,pageCount):doc.getPageIndices();
    if(!chosen.length)return {msg:B("اكتب صفحات صالحة بين 1 و","Enter valid pages between 1 and ")+pageCount,err:true};
    var copies=Math.min(10,Math.max(1,parseInt(s.copies,10)||1));
    var idx=[];
    doc.getPageIndices().forEach(function(i){
      idx.push(i);
      if(chosen.indexOf(i)!==-1)for(var k=0;k<copies;k++)idx.push(i);
    });
    return PDFLib.PDFDocument.create().then(function(out){
      return out.copyPages(doc,idx).then(function(pages){
        pages.forEach(function(p){out.addPage(p);});return out.save();
      });
    }).then(function(bytes){return {bytes:bytes,name:"utilix-duplicated.pdf",
      msg:B("صار الملف ","File now has ")+idx.length+" "+B("صفحة وتنزيله","pages and downloaded")};});
  }
});
IMPL["pdf-odd-even"]=pdfSingleTool({
  goLabel:BL("استخرج ونزّل","Extract & download"),
  controls:function(s){return '<div style="margin-top:16px">'
    +selectHTML(s,"which",B("الصفحات المطلوبة","Pages to keep"),[
      ["odd",B("الفردية فقط (1، 3، 5…)","Odd only (1, 3, 5…)")],
      ["even",B("الزوجية فقط (2، 4، 6…)","Even only (2, 4, 6…)")]])+'</div>';},
  run:function(s,ws,doc,file,pageCount){
    var which=F(ws,"which").value;s.which=which;
    var idx=doc.getPageIndices().filter(function(i){
      return which==="odd"?i%2===0:i%2===1;
    });
    if(!idx.length)return {msg:B("لا توجد صفحات من هذا النوع في الملف","No pages of that kind in this file"),err:true};
    return PDFLib.PDFDocument.create().then(function(out){
      return out.copyPages(doc,idx).then(function(pages){
        pages.forEach(function(p){out.addPage(p);});return out.save();
      });
    }).then(function(bytes){return {bytes:bytes,
      name:"utilix-"+which+"-pages.pdf",
      msg:B("استُخرجت ","Extracted ")+idx.length+" "+B("صفحة وتنزيل الملف","pages and downloaded")};});
  }
});
function pdfCreateTool(withText){
  return {
    html:function(s){
      var h="";
      if(withText)h+=taHTML(s,"text",B("النص (لاتيني وأرقام فقط — خط PDF القياسي لا يدعم العربية هنا)",
        "Text (Latin and numbers only — the standard PDF font here has no Arabic)"));
      h+='<div class="field-3" style="margin-top:16px">';
      if(!withText)h+=numHTML(s,"count",B("عدد الصفحات","Pages"),5,1);
      else h+=rangeHTML(s,"fsize",B("حجم الخط","Font size"),9,22,12,"pt");
      h+=selectHTML(s,"size",B("حجم الصفحة","Page size"),
          [["a4","A4"],["letter","Letter"],["a5","A5"]])
        +selectHTML(s,"orient",B("الاتجاه","Orientation"),[
          ["portrait",B("عمودي","Portrait")],["landscape",B("أفقي","Landscape")]])
        +'</div>'
        +'<div class="btn-row"><button class="btn primary" data-tact="go">'
        +ICONS.download+B("أنشئ ونزّل PDF","Create & download PDF")+'</button></div>'
        +msgHTML();
      return h;
    },
    bind:function(s,ws){
      bindCommon(s,ws);
      onAct(ws,"go",function(){
        if(pdfLibMissing(ws))return;
        var sizes={a4:[595.28,841.89],letter:[612,792],a5:[419.53,595.28]};
        var dim=sizes[F(ws,"size").value]||sizes.a4;s.size=F(ws,"size").value;
        var orient=F(ws,"orient").value;s.orient=orient;
        var w=orient==="landscape"?dim[1]:dim[0];
        var h=orient==="landscape"?dim[0]:dim[1];
        PDFLib.PDFDocument.create().then(function(doc){
          if(!withText){
            var n=Math.min(500,Math.max(1,parseInt(s.count,10)||1));
            for(var i=0;i<n;i++)doc.addPage([w,h]);
            return doc.save().then(function(bytes){
              downloadBlob(new Blob([bytes],{type:"application/pdf"}),"utilix-blank.pdf");
              showMsg(ws,B("أُنشئ ملف من ","Created a ")+n+B(" صفحة فارغة","-page blank PDF"),"ok");
            });
          }
          var raw=F(ws,"text").value;
          var stripped=raw.replace(/[^\x09\x0A\x0D\x20-\x7E]/g,"");
          if(!stripped.trim()){
            showMsg(ws,B("النص فارغ أو كله غير لاتيني — هذا الخط لا يدعم العربية",
              "Text is empty or entirely non-Latin — this font has no Arabic"),"err");
            return;
          }
          return doc.embedFont(PDFLib.StandardFonts.Helvetica).then(function(font){
            var fs=s.fsize||12,margin=54,lineH=fs*1.5,maxW=w-margin*2;
            var lines=[];
            stripped.split(/\r?\n/).forEach(function(para){
              if(!para.trim()){lines.push("");return;}
              var words=para.split(/\s+/),cur="";
              words.forEach(function(word){
                var trial=cur?cur+" "+word:word;
                if(font.widthOfTextAtSize(trial,fs)>maxW&&cur){
                  lines.push(cur);cur=word;
                }else cur=trial;
              });
              if(cur)lines.push(cur);
            });
            var page=doc.addPage([w,h]),y=h-margin;
            lines.forEach(function(line){
              if(y<margin){page=doc.addPage([w,h]);y=h-margin;}
              if(line)page.drawText(line,{x:margin,y:y,size:fs,font:font,
                color:PDFLib.rgb(0.09,0.09,0.11)});
              y-=lineH;
            });
            return doc.save().then(function(bytes){
              downloadBlob(new Blob([bytes],{type:"application/pdf"}),"utilix-text.pdf");
              var removed=raw.length-stripped.length;
              showMsg(ws,B("أُنشئ PDF من ","Created a ")+doc.getPageCount()
                +B(" صفحة","-page PDF")
                +(removed>0?B(" — وحُذف "," — and removed ")+removed
                  +B(" حرفاً غير لاتيني"," non-Latin characters"):""),"ok");
            });
          });
        }).catch(function(e){
          showMsg(ws,B("تعذّر الإنشاء: ","Could not create: ")+(e&&e.message||e),"err");
        });
      });
    }
  };
}
IMPL["pdf-create-blank"]=pdfCreateTool(false);
IMPL["text-to-pdf"]=pdfCreateTool(true);
/* ---- Data ---- */
IMPL["tsv-csv"]=ioTool({
  monoIn:true,monoOut:true,download:"utilix-table.csv",
  buttons:[
    ["t2c","TSV → CSV",true,function(v){
      var rows=v.replace(/\r\n?/g,"\n").split("\n")
        .filter(function(l){return l!=="";})
        .map(function(l){return l.split("\t");});
      if(!rows.length)throw new Error(B("الصق بيانات TSV أولاً","Paste TSV data first"));
      return {out:rowsToCSV(rows),msg:rows.length+" "+B("صفاً","rows")};
    }],
    ["c2t","CSV → TSV",false,function(v){
      var rows=parseCSV(v);
      if(!rows.length)throw new Error(B("الصق بيانات CSV أولاً","Paste CSV data first"));
      return {out:rows.map(function(r){
        return r.map(function(c){return String(c).replace(/[\t\r\n]+/g," ");}).join("\t");
      }).join("\n"),msg:rows.length+" "+B("صفاً","rows")};
    }]
  ]
});
IMPL["json-flatten"]=ioTool({
  monoIn:true,monoOut:true,
  buttons:[
    ["flat",BL("سطّح","Flatten"),true,function(v){
      var obj=JSON.parse(v),out={};
      (function walk(val,path){
        if(val&&typeof val==="object"&&Object.keys(val).length){
          Object.keys(val).forEach(function(k){
            walk(val[k],path?path+"."+k:k);
          });
        }else out[path]=val;
      })(obj,"");
      return {out:JSON.stringify(out,null,2),
        msg:Object.keys(out).length+" "+B("مفتاحاً مسطحاً","flat keys")};
    }],
    ["unflat",BL("أعد البناء","Unflatten"),false,function(v){
      var flat=JSON.parse(v),root={};
      Object.keys(flat).forEach(function(path){
        var parts=path.split("."),node=root;
        parts.forEach(function(part,i){
          if(i===parts.length-1){node[part]=flat[path];return;}
          if(node[part]==null)
            node[part]=/^\d+$/.test(parts[i+1])?[]:{};
          node=node[part];
        });
      });
      return JSON.stringify(root,null,2);
    }]
  ]
});
IMPL["csv-stats"]={
  html:function(s){
    return taHTML(s,"text",B("بيانات CSV (السطر الأول ترويسة)","CSV data (first row is the header)"),true,
        "name,score\nAbdo,90\nSara,85")
      +'<div class="btn-row"><button class="btn primary" data-tact="go">'
      +B("احسب الإحصائيات","Compute statistics")+'</button></div>'
      +'<div id="stats-out"></div>'+msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    onAct(ws,"go",function(){
      var rows=parseCSV(F(ws,"text").value);
      if(rows.length<2){
        showMsg(ws,B("الصق CSV بترويسة وصف بيانات واحد على الأقل",
          "Paste CSV with a header and at least one data row"),"err");return;
      }
      var head=rows[0],body=rows.slice(1);
      var html='<div class="table-wrap" style="margin-top:16px"><table class="data-table"><thead><tr>'
        +"<th>"+B("العمود","Column")+"</th><th>"+B("قيم رقمية","Numeric values")+"</th><th>"
        +B("المجموع","Sum")+"</th><th>"+B("المتوسط","Average")+"</th><th>"
        +B("الأصغر","Min")+"</th><th>"+B("الأكبر","Max")+"</th></tr></thead><tbody>";
      head.forEach(function(name,col){
        var nums=[];
        body.forEach(function(r){
          var n=parseFloat(String(r[col]==null?"":r[col]).replace(/,/g,""));
          if(!isNaN(n)&&String(r[col]).trim()!=="")nums.push(n);
        });
        var sum=nums.reduce(function(a,b){return a+b;},0);
        var cells=nums.length
          ?[nums.length,fmtNum(sum),fmtNum(sum/nums.length),
            fmtNum(Math.min.apply(null,nums)),fmtNum(Math.max.apply(null,nums))]
          :["0","—","—","—","—"];
        var labels=[B("قيم رقمية","Numeric"),B("المجموع","Sum"),B("المتوسط","Average"),
          B("الأصغر","Min"),B("الأكبر","Max")];
        html+="<tr><td data-label=\""+esc(B("العمود","Column"))+"\"><b>"+esc(name)+"</b></td>"
          +cells.map(function(c,i){
            return '<td data-label="'+esc(labels[i])+'">'+esc(c)+"</td>";
          }).join("")+"</tr>";
      });
      html+="</tbody></table></div>";
      $("#stats-out",ws).innerHTML=html;
      showMsg(ws,body.length+" "+B("صف بيانات","data rows")+" · "
        +head.length+" "+B("عموداً","columns"),"ok");
    });
  }
};
IMPL["csv-dedupe"]=ioTool({
  monoIn:true,monoOut:true,download:"utilix-deduped.csv",
  extra:function(s){return '<div class="opt-row">'
    +optHTML(s,"header",B("السطر الأول ترويسة (يبقى دائماً)","First row is a header (always kept)"),true)
    +optHTML(s,"trim",B("تجاهل المسافات الطرفية عند المقارنة","Ignore surrounding spaces when comparing"),true)
    +'</div>';},
  buttons:[["dedupe",BL("احذف المكرر","Remove duplicates"),true,function(v,s){
    var rows=parseCSV(v);
    if(!rows.length)throw new Error(B("الصق بيانات CSV أولاً","Paste CSV data first"));
    var head=s.header!==false?[rows[0]]:[];
    var body=s.header!==false?rows.slice(1):rows;
    var seen={},kept=[];
    body.forEach(function(r){
      var key=r.map(function(c){
        return s.trim!==false?String(c).trim():String(c);
      }).join("\u0001");
      if(!seen[key]){seen[key]=1;kept.push(r);}
    });
    return {out:rowsToCSV(head.concat(kept)),
      msg:B("حُذف ","Removed ")+(body.length-kept.length)
        +B(" صفاً مكرراً، بقي "," duplicate rows, kept ")+kept.length};
  }]]
});
IMPL["ndjson"]=ioTool({
  monoIn:true,monoOut:true,
  buttons:[
    ["n2j",BL("NDJSON ← مصفوفة JSON","NDJSON → JSON array"),true,function(v){
      var lines=v.split(/\r?\n/).filter(function(l){return l.trim()!=="";});
      if(!lines.length)throw new Error(B("الصق سطور NDJSON أولاً","Paste NDJSON lines first"));
      var arr=lines.map(function(l,i){
        try{return JSON.parse(l);}
        catch(e){throw new Error(B("سطر غير صالح رقم ","Invalid line ")+(i+1));}
      });
      return {out:JSON.stringify(arr,null,2),msg:arr.length+" "+B("عنصراً","items")};
    }],
    ["j2n",BL("مصفوفة JSON ← NDJSON","JSON array → NDJSON"),false,function(v){
      var data=JSON.parse(v);
      var arr=Array.isArray(data)?data:[data];
      return {out:arr.map(function(x){return JSON.stringify(x);}).join("\n"),
        msg:arr.length+" "+B("سطراً","lines")};
    }]
  ]
});

/* ---- Developer ---- */
function specificityOf(sel){
  sel=String(sel||"").trim();
  var extra=[0,0,0];
  function stripFn(name,scoreArgs){
    var out="",i=0;
    while(i<sel.length){
      var at=sel.toLowerCase().indexOf(":"+name+"(",i);
      if(at===-1){out+=sel.slice(i);break;}
      out+=sel.slice(i,at);
      var depth=0,j=at+name.length+1,start=j+1;
      for(;j<sel.length;j++){
        if(sel[j]==="(")depth++;
        else if(sel[j]===")"){depth--;if(!depth)break;}
      }
      if(scoreArgs){
        var args=sel.slice(start,j).split(",");
        var best=[0,0,0];
        args.forEach(function(a){
          var sp=specificityOf(a);
          if(sp[0]*10000+sp[1]*100+sp[2]>best[0]*10000+best[1]*100+best[2])best=sp;
        });
        extra[0]+=best[0];extra[1]+=best[1];extra[2]+=best[2];
      }
      i=j+1;
    }
    sel=out;
  }
  stripFn("where",false);
  ["is","not","has","matches"].forEach(function(n){stripFn(n,true);});
  var a=(sel.match(/#[\w-]+/g)||[]).length;
  var attrs=(sel.match(/\[[^\]]*\]/g)||[]).length;
  var noAttr=sel.replace(/\[[^\]]*\]/g," ");
  var classes=(noAttr.match(/\.[\w-]+/g)||[]).length;
  var pseudoEl=(noAttr.match(/::[\w-]+/g)||[]).length;
  var legacy=(noAttr.replace(/::[\w-]+/g," ")
    .match(/:(before|after|first-line|first-letter)\b/g)||[]).length;
  var pseudoCl=(noAttr.match(/:[\w-]+(\([^)]*\))?/g)||[]).length-pseudoEl-legacy;
  var rest=noAttr
    .replace(/#[\w-]+/g," ").replace(/\.[\w-]+/g," ")
    .replace(/::?[\w-]+(\([^)]*\))?/g," ");
  var elements=rest.split(/[\s>+~,*]+/).filter(function(t){
    return /^[a-zA-Z][\w-]*$/.test(t);
  }).length;
  return [a+extra[0],classes+attrs+Math.max(0,pseudoCl)+extra[1],
    elements+pseudoEl+legacy+extra[2]];
}
IMPL["css-specificity"]={
  html:function(s){
    return textHTML(s,"sel",B("محدّد CSS","CSS selector"),"#nav .item:hover",true)
      +tilesHTML([["sp-a",BL("معرّفات (a)","IDs (a)")],
        ["sp-b",BL("أصناف وسمات (b)","Classes & attrs (b)")],
        ["sp-c",BL("عناصر (c)","Elements (c)")]],"c3")
      +'<div class="out-box" id="sp-out"></div>'
      +'<p class="note">'+B("يُحسب :is و:not و:has بوزن أقوى وسيط داخلها، و:where بوزن صفر — حسب مواصفة CSS.",
        ":is, :not and :has count as their strongest argument, :where counts as zero — per the CSS spec.")+'</p>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    var inp=F(ws,"sel");
    function update(){
      var sp=specificityOf(inp.value);
      setTile(ws,"sp-a",sp[0]);setTile(ws,"sp-b",sp[1]);setTile(ws,"sp-c",sp[2]);
      $("#sp-out",ws).textContent="specificity: ("+sp.join(", ")+")";
    }
    inp.addEventListener("input",update);update();
  }
};
function b64url(bytes){
  return bytesToBase64(bytes).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
}
IMPL["jwt-builder"]={
  html:function(s){
    return taHTML(s,"payload",B("حمولة JSON (Payload)","JSON payload"),true)
      +'<div class="field-2" style="margin-top:16px">'
      +textHTML(s,"secret",B("مفتاح التوقيع السري","Signing secret"),"",true)
      +numHTML(s,"exp",B("انتهاء بعد (دقائق، 0 = بلا انتهاء)","Expires in (minutes, 0 = none)"),60,1)
      +'</div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="sign">'
      +ICONS.key+B("وقّع HS256","Sign HS256")+'</button>'
      +'<button class="btn" data-tact="copy-out">'+ICONS.copy+t("copy")+'</button></div>'
      +'<div style="margin-top:14px">'+taHTML(s,"out",B("الرمز الموقّع","Signed token"),true)+'</div>'
      +'<p class="note">'+B("التوقيع يتم على جهازك؛ المفتاح لا يغادر المتصفح ولا يُحفظ.",
        "Signing happens on your device; the secret never leaves the browser and is not stored.")+'</p>'
      +msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    if(!F(ws,"payload").value)
      F(ws,"payload").value='{\n  "sub": "123",\n  "name": "Abdo",\n  "role": "admin"\n}';
    onAct(ws,"sign",function(){
      var payload;
      try{payload=JSON.parse(F(ws,"payload").value);}
      catch(e){showMsg(ws,B("JSON غير صالح: ","Invalid JSON: ")+e.message,"err");return;}
      var secret=F(ws,"secret").value;
      if(!secret){showMsg(ws,B("اكتب مفتاح التوقيع أولاً","Enter a signing secret first"),"err");return;}
      var mins=parseFloat(F(ws,"exp").value)||0;
      var now=Math.floor(Date.now()/1000);
      payload.iat=now;
      if(mins>0)payload.exp=now+Math.round(mins*60);
      var enc=new TextEncoder();
      var head=b64url(enc.encode(JSON.stringify({alg:"HS256",typ:"JWT"})));
      var body=b64url(enc.encode(JSON.stringify(payload)));
      var data=head+"."+body;
      crypto.subtle.importKey("raw",enc.encode(secret),
        {name:"HMAC",hash:"SHA-256"},false,["sign"])
      .then(function(key){
        return crypto.subtle.sign("HMAC",key,enc.encode(data));
      }).then(function(sig){
        var token=data+"."+b64url(new Uint8Array(sig));
        F(ws,"out").value=token;s.out=token;
        showMsg(ws,B("تم التوقيع — جرّب فكّه بأداة فك تشفير JWT",
          "Signed — try decoding it with the JWT Decoder tool"),"ok");
      }).catch(function(e){
        showMsg(ws,B("تعذّر التوقيع: ","Signing failed: ")+(e&&e.message||e),"err");
      });
    });
    onAct(ws,"copy-out",function(){copyText(F(ws,"out").value);});
  }
};
IMPL["curl-builder"]={
  html:function(s){
    return '<div class="field-2">'
      +selectHTML(s,"method",B("الطريقة","Method"),
        [["GET","GET"],["POST","POST"],["PUT","PUT"],["PATCH","PATCH"],["DELETE","DELETE"]])
      +textHTML(s,"url","URL","https://api.example.com/users",true)+'</div>'
      +'<div class="ws-grid" style="margin-top:16px">'
      +taHTML(s,"headers",B("الترويسات (سطر لكل واحدة: Name: value)","Headers (one per line: Name: value)"),true)
      +taHTML(s,"body",B("الجسم (اختياري)","Body (optional)"),true)+'</div>'
      +'<div style="margin-top:16px">'+taHTML(s,"out",B("أمر cURL","cURL command"),true)+'</div>'
      +'<div class="btn-row"><button class="btn" data-tact="copy-out">'
      +ICONS.copy+t("copy")+'</button></div>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    if(!F(ws,"headers").value)F(ws,"headers").value="Content-Type: application/json";
    function q(str){return "'"+String(str).replace(/'/g,"'\\''")+"'";}
    function update(){
      var method=F(ws,"method").value;s.method=method;
      var url=F(ws,"url").value.trim()||"https://api.example.com";
      var parts=["curl -X "+method+" "+q(url)];
      F(ws,"headers").value.split(/\r?\n/).forEach(function(line){
        if(line.trim())parts.push("-H "+q(line.trim()));
      });
      var body=F(ws,"body").value;
      if(body.trim())parts.push("--data-raw "+q(body));
      F(ws,"out").value=parts.join(" \\\n  ");
    }
    $all("input,select,textarea",ws).forEach(function(el){
      el.addEventListener("input",update);el.addEventListener("change",update);
    });
    update();
    onAct(ws,"copy-out",function(){copyText(F(ws,"out").value);});
  }
};
IMPL["cron-builder"]={
  html:function(s){
    var fields=[
      ["minute",B("الدقيقة (0–59)","Minute (0–59)")],
      ["hour",B("الساعة (0–23)","Hour (0–23)")],
      ["dom",B("يوم الشهر (1–31)","Day of month (1–31)")],
      ["month",B("الشهر (1–12)","Month (1–12)")],
      ["dow",B("يوم الأسبوع (0–6، 0=الأحد)","Day of week (0–6, 0=Sunday)")]
    ];
    return '<div class="field-3">'
      +fields.map(function(f){
        return textHTML(s,f[0],f[1],s[f[0]]||"*",true);
      }).join("")+'</div>'
      +'<p class="note">'+B("أمثلة: * = كل قيمة، */15 = كل 15، 1-5 = من 1 إلى 5، 0,30 = عند 0 و30.",
        "Examples: * = every value, */15 = every 15, 1-5 = 1 through 5, 0,30 = at 0 and 30.")+'</p>'
      +'<div class="btn-row">'
      +'<button class="btn" data-preset="0 9 * * 1-5">'+B("أيام العمل 9 صباحاً","Weekdays 9am")+'</button>'
      +'<button class="btn" data-preset="*/15 * * * *">'+B("كل 15 دقيقة","Every 15 minutes")+'</button>'
      +'<button class="btn" data-preset="0 0 1 * *">'+B("أول كل شهر","1st of month")+'</button>'
      +'<button class="btn" data-preset="30 3 * * 0">'+B("الأحد 3:30 فجراً","Sunday 3:30am")+'</button></div>'
      +'<div class="out-box" id="cron-out"></div>'
      +'<div class="btn-row"><button class="btn" data-tact="copy-out">'
      +ICONS.copy+t("copy")+'</button></div>'+msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    var keys=["minute","hour","dom","month","dow"];
    var ranges=[[0,59],[0,23],[1,31],[1,12],[0,6]];
    function validField(v,lo,hi){
      return v.split(",").every(function(part){
        var m=/^(\*|\d+(?:-\d+)?)(?:\/(\d+))?$/.exec(part.trim());
        if(!m)return false;
        if(m[2]&&parseInt(m[2],10)<1)return false;
        if(m[1]==="*")return true;
        return m[1].split("-").every(function(n){
          var x=parseInt(n,10);return x>=lo&&x<=hi;
        });
      });
    }
    function update(){
      var vals=keys.map(function(k){return F(ws,k).value.trim()||"*";});
      var bad=vals.findIndex(function(v,i){
        return !validField(v,ranges[i][0],ranges[i][1]);
      });
      $("#cron-out",ws).textContent=vals.join(" ");
      if(bad!==-1)showMsg(ws,B("حقل غير صالح أو خارج النطاق: ",
        "Invalid or out-of-range field: ")+vals[bad],"err");
      else showMsg(ws,B("تعبير صالح — الصقه في شارح Cron لمعرفة مواعيد التشغيل",
        "Valid expression — paste it into the Cron Explainer for run times"),"ok");
    }
    keys.forEach(function(k){F(ws,k).addEventListener("input",update);});
    $all("[data-preset]",ws).forEach(function(b){
      b.addEventListener("click",function(){
        var parts=b.getAttribute("data-preset").split(" ");
        keys.forEach(function(k,i){F(ws,k).value=parts[i];s[k]=parts[i];});
        update();
      });
    });
    update();
    onAct(ws,"copy-out",function(){copyText($("#cron-out",ws).textContent);});
  }
};
IMPL["sql-in"]=ioTool({
  monoIn:true,monoOut:true,
  inLabel:BL("القيم (سطر أو فاصلة لكل قيمة)","Values (one per line or comma)"),
  extra:function(s){return '<div class="opt-row">'
    +optHTML(s,"quote",B("اقتباس كل القيم كنصوص","Quote every value as text"),true)
    +optHTML(s,"placeholders",B("علامات استفهام (?) بدل القيم","Placeholders (?) instead of values"),false)
    +'</div>';},
  buttons:[["build",BL("ابنِ عبارة IN","Build IN clause"),true,function(v,s){
    var vals=v.split(/[\n,]+/).map(function(x){return x.trim();})
      .filter(function(x){return x!=="";});
    if(!vals.length)throw new Error(B("اكتب قيمة واحدة على الأقل","Enter at least one value"));
    var items=vals.map(function(x){
      if(s.placeholders)return "?";
      if(s.quote!==false||isNaN(Number(x)))
        return "'"+x.replace(/'/g,"''")+"'";
      return x;
    });
    return {out:"IN ("+items.join(", ")+")",
      msg:vals.length+" "+B("قيمة","values")};
  }]]
});
/* ---- Text ---- */
IMPL["strip-html"]=ioTool({
  monoIn:true,
  buttons:[
    ["text",BL("استخرج النص","Extract text"),true,function(v){
      var doc=new DOMParser().parseFromString(v,"text/html");
      doc.querySelectorAll("script,style,noscript").forEach(function(el){el.remove();});
      doc.querySelectorAll("br").forEach(function(el){
        el.replaceWith(doc.createTextNode("\n"));
      });
      doc.querySelectorAll("p,div,li,tr,h1,h2,h3,h4,h5,h6,section,article")
        .forEach(function(el){el.appendChild(doc.createTextNode("\n"));});
      var text=(doc.body?doc.body.textContent:"")
        .replace(/[ \t]+/g," ").replace(/\n{3,}/g,"\n\n").trim();
      if(!text)throw new Error(B("لا يوجد نص مقروء في هذا HTML","No readable text in that HTML"));
      return text;
    }],
    ["links",BL("استخرج الروابط","Extract links"),false,function(v){
      var doc=new DOMParser().parseFromString(v,"text/html");
      var links=[];
      doc.querySelectorAll("a[href]").forEach(function(a){
        links.push((a.textContent.trim()||a.getAttribute("href"))
          +" — "+a.getAttribute("href"));
      });
      if(!links.length)throw new Error(B("لا توجد روابط في هذا HTML","No links in that HTML"));
      return {out:links.join("\n"),msg:links.length+" "+B("رابطاً","links")};
    }]
  ]
});
IMPL["readability"]={
  html:function(s){
    return taHTML(s,"text",B("النص الإنجليزي","English text"))
      +tilesHTML([["rd-score","Flesch"],["rd-level",BL("المستوى","Level")],
        ["rd-words",BL("كلمة","Words")],["rd-sent",BL("جملة","Sentences")]])
      +'<p class="note" id="rd-note"></p>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    var ta=F(ws,"text");
    function syllables(word){
      word=word.toLowerCase().replace(/[^a-z]/g,"");
      if(!word)return 0;
      if(word.length<=3)return 1;
      word=word.replace(/(?:[^laeiouy]e|ed|es)$/,"").replace(/^y/,"");
      var m=word.match(/[aeiouy]{1,2}/g);
      return Math.max(1,m?m.length:1);
    }
    function update(){
      var v=ta.value.trim();
      var words=v?v.split(/\s+/):[];
      var sents=v?(v.match(/[^.!?]+[.!?]+/g)||[v]).length:0;
      setTile(ws,"rd-words",words.length);
      setTile(ws,"rd-sent",sents);
      var arabic=(v.match(/[\u0600-\u06FF]/g)||[]).length;
      if(!words.length||!sents){
        setTile(ws,"rd-score","—");setTile(ws,"rd-level","—");
        $("#rd-note",ws).textContent=B("الصق نصاً إنجليزياً لحساب الدرجة.",
          "Paste English text to compute the score.");
        return;
      }
      if(arabic>words.length){
        setTile(ws,"rd-score","—");
        setTile(ws,"rd-level",B("عربي","Arabic"));
        $("#rd-note",ws).textContent=B("درجة Flesch مصممة للإنجليزية، لذا لا تُحسب للنص العربي. متوسط طول الجملة عندك: ",
          "Flesch is designed for English, so it is not computed for Arabic. Your average sentence length: ")
          +fmtNum(words.length/sents,1)+" "+B("كلمة","words")+".";
        return;
      }
      var syl=words.reduce(function(a,w){return a+syllables(w);},0);
      var score=206.835-1.015*(words.length/sents)-84.6*(syl/words.length);
      score=Math.max(0,Math.min(100,score));
      setTile(ws,"rd-score",fmtNum(score,0));
      var level=score>=80?B("سهل جداً","Very easy")
        :score>=60?B("سهل","Easy")
        :score>=50?B("متوسط","Fairly difficult")
        :score>=30?B("صعب","Difficult"):B("صعب جداً","Very difficult");
      setTile(ws,"rd-level",level);
      $("#rd-note",ws).textContent=B("المقاطع تقديرية بخوارزمية إنجليزية شائعة؛ الدرجة الأعلى تعني قراءة أسهل.",
        "Syllables are estimated with a common English heuristic; higher means easier to read.");
    }
    ta.addEventListener("input",update);update();
  }
};
IMPL["text-summary"]=ioTool({
  extra:function(s){return '<div style="margin-top:14px;max-width:320px">'
    +rangeHTML(s,"count",B("عدد جمل الملخص","Summary sentences"),1,10,3)+'</div>';},
  buttons:[["sum",BL("لخّص","Summarise"),true,function(v,s){
    var sentences=v.replace(/\s+/g," ").match(/[^.!؟?]+[.!؟?]+/g)||[];
    sentences=sentences.map(function(x){return x.trim();})
      .filter(function(x){return x.split(/\s+/).length>=4;});
    if(sentences.length<2)
      throw new Error(B("النص قصير جداً — يحتاج جملتين كاملتين على الأقل",
        "Text too short — needs at least two full sentences"));
    var stop={};
    ("the a an and or but of to in is are was were be been it its this that with for on as at by from "
      +"في من إلى على أن إن ما لا لم لن هو هي كان كانت يكون هذا هذه ذلك التي الذي مع عن بعد عند لدى بين غير كل أي")
      .split(/\s+/).forEach(function(w){stop[w]=1;});
    var freq={};
    sentences.forEach(function(sent){
      sent.toLowerCase().split(/[^\p{L}\p{N}]+/u).forEach(function(w){
        if(w.length>2&&!stop[w])freq[w]=(freq[w]||0)+1;
      });
    });
    var scored=sentences.map(function(sent,i){
      var words=sent.toLowerCase().split(/[^\p{L}\p{N}]+/u)
        .filter(function(w){return w.length>2&&!stop[w];});
      var score=words.reduce(function(a,w){return a+(freq[w]||0);},0)
        /Math.max(1,words.length);
      return {sent:sent,i:i,score:score};
    });
    var n=Math.min(s.count||3,sentences.length);
    var picked=scored.slice().sort(function(a,b){return b.score-a.score;})
      .slice(0,n).sort(function(a,b){return a.i-b.i;});
    return {out:picked.map(function(p){return p.sent;}).join(" "),
      msg:B("اخترنا ","Picked ")+n+B(" من "," of ")+sentences.length
        +B(" جملة، بترتيبها الأصلي"," sentences, in original order")};
  }]]
});
IMPL["leet-speak"]=ioTool({
  buttons:[
    ["to",BL("إلى Leet","To leet"),true,function(v){
      var map={a:"4",e:"3",g:"6",i:"1",l:"1",o:"0",s:"5",t:"7",z:"2"};
      return v.replace(/[a-zA-Z]/g,function(c){
        return map[c.toLowerCase()]||c;
      });
    }],
    ["from",BL("من Leet","From leet"),false,function(v){
      var map={"4":"a","3":"e","6":"g","1":"i","0":"o","5":"s","7":"t","2":"z"};
      return {out:v.replace(/[43610572]/g,function(c){return map[c];}),
        msg:B("ملاحظة: الرقم 1 قد يكون i أو l — اخترنا i",
          "Note: 1 can be i or l — we chose i")};
    }]
  ]
});
IMPL["punctuation-remover"]=ioTool({
  extra:function(s){return '<div class="opt-row">'
    +optHTML(s,"punct",B("علامات الترقيم","Punctuation"),true)
    +optHTML(s,"nums",B("الأرقام","Numbers"),false)
    +optHTML(s,"emoji",B("الإيموجي","Emoji"),false)
    +optHTML(s,"spaces",B("توحيد المسافات","Collapse spaces"),true)
    +'</div>';},
  buttons:[["clean",BL("نظّف","Clean"),true,function(v,s){
    var out=v,removed=0;
    function strip(re){
      out=out.replace(re,function(m){removed+=m.length;return "";});
    }
    if(s.punct!==false)strip(/\p{P}/gu);
    if(s.nums)strip(/\p{N}/gu);
    if(s.emoji)strip(/\p{Extended_Pictographic}/gu);
    if(s.spaces!==false)out=out.replace(/[ \t]{2,}/g," ")
      .replace(/ +\n/g,"\n").trim();
    return {out:out,msg:B("حُذف ","Removed ")+removed+B(" حرفاً"," characters")};
  }]]
});
/* ---- Design ---- */
function shadeHex(hex,pct){
  var c=hexToRgb(hex);if(!c)return hex;
  function adj(v){
    return pct<0?Math.round(v*(1+pct/100))
      :Math.round(v+(255-v)*pct/100);
  }
  return rgbToHex(adj(c.r),adj(c.g),adj(c.b));
}
IMPL["neumorphism"]={
  html:function(s){
    return '<div class="field-3">'
      +'<div><label class="flabel" for="f-base">'+B("لون الخلفية","Background colour")+'</label>'
      +'<input type="color" id="f-base" value="#e8e8f0"></div>'
      +rangeHTML(s,"dist",B("مسافة الظل","Shadow distance"),2,30,10,"px")
      +rangeHTML(s,"blur",B("تمويه الظل","Shadow blur"),4,60,24,"px")
      +rangeHTML(s,"rad",B("استدارة الزوايا","Corner radius"),0,60,20,"px")
      +selectHTML(s,"mode",B("النوع","Style"),[
        ["raised",B("بارز","Raised")],["inset",B("غائر","Inset")]])
      +'</div>'
      +'<div id="neu-preview" style="margin-top:20px;min-height:190px;border-radius:18px;'
      +'display:grid;place-items:center">'
      +'<div id="neu-box" style="width:190px;height:110px;display:grid;place-items:center;'
      +'font-weight:800">Utilix</div></div>'
      +'<div class="out-box" id="neu-code"></div>'
      +'<div class="btn-row"><button class="btn" data-tact="copy-out">'
      +ICONS.copy+t("copy")+'</button></div>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function update(){
      var base=F(ws,"base").value,dist=s.dist||10,blur=s.blur||24;
      var mode=F(ws,"mode").value;s.mode=mode;
      var dark=shadeHex(base,-16),light=shadeHex(base,55);
      var inset=mode==="inset"?"inset ":"";
      var shadow=inset+dist+"px "+dist+"px "+blur+"px "+dark+", "
        +inset+"-"+dist+"px -"+dist+"px "+blur+"px "+light;
      $("#neu-preview",ws).style.background=base;
      var box=$("#neu-box",ws);
      box.style.background=base;
      box.style.borderRadius=(s.rad==null?20:s.rad)+"px";
      box.style.boxShadow=shadow;
      box.style.color=shadeHex(base,-55);
      $("#neu-code",ws).textContent="background: "+base+";\n"
        +"border-radius: "+(s.rad==null?20:s.rad)+"px;\n"
        +"box-shadow: "+shadow+";";
    }
    $all("input,select",ws).forEach(function(el){
      el.addEventListener("input",update);el.addEventListener("change",update);
    });
    update();
    onAct(ws,"copy-out",function(){copyText($("#neu-code",ws).textContent);});
  }
};
IMPL["type-scale"]={
  html:function(s){
    return '<div class="field-2">'
      +numHTML(s,"base",B("الحجم الأساسي (px)","Base size (px)"),16,1)
      +selectHTML(s,"ratio",B("النسبة","Ratio"),[
        ["1.125","1.125 — "+B("ثانية كبرى","Major second")],
        ["1.2","1.2 — "+B("ثالثة صغرى","Minor third")],
        ["1.25","1.25 — "+B("ثالثة كبرى","Major third")],
        ["1.333","1.333 — "+B("رابعة تامة","Perfect fourth")],
        ["1.5","1.5 — "+B("خامسة تامة","Perfect fifth")],
        ["1.618","1.618 — "+B("النسبة الذهبية","Golden ratio")]])
      +'</div><div id="scale-out" style="margin-top:18px"></div>'
      +'<div class="out-box" id="scale-code"></div>'
      +'<div class="btn-row"><button class="btn" data-tact="copy-out">'
      +ICONS.copy+t("copy")+'</button></div>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function update(){
      var base=parseFloat(F(ws,"base").value)||16;
      var ratio=parseFloat(F(ws,"ratio").value)||1.25;s.ratio=F(ws,"ratio").value;
      var steps=[["--text-xs",-2],["--text-sm",-1],["--text-base",0],
        ["--text-lg",1],["--text-xl",2],["--text-2xl",3],
        ["--text-3xl",4],["--text-4xl",5]];
      var lines=[],preview="";
      steps.slice().reverse().forEach(function(st){
        var px=base*Math.pow(ratio,st[1]);
        preview+='<div style="font-size:'+px.toFixed(1)+'px;line-height:1.25;'
          +'font-weight:700;overflow:hidden;white-space:nowrap;text-overflow:ellipsis">'
          +"Utilix <span style=\"font-size:.8rem;color:var(--muted);font-weight:600\">"
          +st[0]+" · "+px.toFixed(1)+"px · "+(px/16).toFixed(3)+"rem</span></div>";
      });
      steps.forEach(function(st){
        var px=base*Math.pow(ratio,st[1]);
        lines.push("  "+st[0]+": "+(px/16).toFixed(3)+"rem; /* "+px.toFixed(1)+"px */");
      });
      $("#scale-out",ws).innerHTML=preview;
      $("#scale-code",ws).textContent=":root{\n"+lines.join("\n")+"\n}";
    }
    $all("input,select",ws).forEach(function(el){
      el.addEventListener("input",update);el.addEventListener("change",update);
    });
    update();
    onAct(ws,"copy-out",function(){copyText($("#scale-code",ws).textContent);});
  }
};
IMPL["css-transform"]={
  html:function(s){
    return '<div class="field-3">'
      +rangeHTML(s,"rot",B("تدوير","Rotate"),-180,180,12,"°")
      +rangeHTML(s,"scale",B("تكبير","Scale"),30,200,110,"%")
      +rangeHTML(s,"skew",B("إمالة X","Skew X"),-60,60,0,"°")
      +rangeHTML(s,"tx",B("إزاحة X","Translate X"),-80,80,0,"px")
      +rangeHTML(s,"ty",B("إزاحة Y","Translate Y"),-80,80,0,"px")
      +'</div>'
      +'<div style="margin-top:18px;min-height:190px;display:grid;place-items:center;'
      +'background:var(--surface-2);border-radius:16px;overflow:hidden">'
      +'<div id="tf-box" style="width:150px;height:96px;border-radius:14px;'
      +'background:linear-gradient(135deg,var(--accent),var(--accent2));color:#fff;'
      +'display:grid;place-items:center;font-weight:800">Utilix</div></div>'
      +'<div class="out-box" id="tf-code"></div>'
      +'<div class="btn-row"><button class="btn" data-tact="copy-out">'
      +ICONS.copy+t("copy")+'</button></div>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function update(){
      var val="rotate("+(s.rot||0)+"deg) scale("+((s.scale||110)/100)+") "
        +"skewX("+(s.skew||0)+"deg) translate("+(s.tx||0)+"px, "+(s.ty||0)+"px)";
      $("#tf-box",ws).style.transform=val;
      $("#tf-code",ws).textContent="transform: "+val+";";
    }
    $all("[data-range]",ws).forEach(function(el){
      el.addEventListener("input",update);
    });
    update();
    onAct(ws,"copy-out",function(){copyText($("#tf-code",ws).textContent);});
  }
};
IMPL["css-transition"]={
  html:function(s){
    return '<div class="field-3">'
      +selectHTML(s,"prop",B("الخاصية","Property"),[
        ["transform","transform"],["opacity","opacity"],
        ["background-color","background-color"],["border-radius","border-radius"]])
      +rangeHTML(s,"dur",B("المدة","Duration"),50,2000,450,"ms")
      +selectHTML(s,"ease",B("التسارع","Easing"),[
        ["ease","ease"],["linear","linear"],["ease-in","ease-in"],
        ["ease-out","ease-out"],["ease-in-out","ease-in-out"],
        ["cubic-bezier(.34,1.56,.64,1)","cubic-bezier — "+B("نابض","spring")]])
      +'</div>'
      +'<p class="note">'+B("مرّر المؤشر أو المس المعاينة لتجربة الانتقال.",
        "Hover or touch the preview to feel the transition.")+'</p>'
      +'<div style="min-height:180px;display:grid;place-items:center;'
      +'background:var(--surface-2);border-radius:16px">'
      +'<div id="tr-box" style="width:160px;height:100px;border-radius:14px;'
      +'background:var(--accent);color:var(--accent-ink);display:grid;'
      +'place-items:center;font-weight:800;cursor:pointer">Utilix</div></div>'
      +'<div class="out-box" id="tr-code"></div>'
      +'<div class="btn-row"><button class="btn" data-tact="copy-out">'
      +ICONS.copy+t("copy")+'</button></div>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    var box=$("#tr-box",ws);
    var targets={
      "transform":["none","translateY(-14px) scale(1.08) rotate(-3deg)"],
      "opacity":["1","0.35"],
      "background-color":["var(--accent)","var(--accent2)"],
      "border-radius":["14px","50px"]
    };
    function reset(){
      var prop=F(ws,"prop").value;
      box.style.transform="none";box.style.opacity="1";
      box.style.background="var(--accent)";box.style.borderRadius="14px";
      box.style[prop]=targets[prop][0];
    }
    function update(){
      var prop=F(ws,"prop").value;s.prop=prop;
      var ease=F(ws,"ease").value;s.ease=ease;
      var dur=s.dur||450;
      box.style.transition=prop+" "+dur+"ms "+ease;
      reset();
      $("#tr-code",ws).textContent="transition: "+prop+" "+dur+"ms "+ease+";";
    }
    box.addEventListener("pointerenter",function(){
      var prop=F(ws,"prop").value;
      box.style[prop]=targets[prop][1];
    });
    box.addEventListener("pointerleave",reset);
    $all("input,select",ws).forEach(function(el){
      el.addEventListener("input",update);el.addEventListener("change",update);
    });
    update();
    onAct(ws,"copy-out",function(){copyText($("#tr-code",ws).textContent);});
  }
};
IMPL["css-cursor"]={
  html:function(s){
    var cursors=["pointer","grab","grabbing","text","move","not-allowed",
      "wait","progress","crosshair","zoom-in","zoom-out","help",
      "copy","alias","cell","col-resize","row-resize","nwse-resize",
      "nesw-resize","ew-resize","ns-resize","all-scroll","context-menu","none"];
    return '<div id="cursor-preview" style="min-height:150px;display:grid;'
      +'place-items:center;background:var(--surface-2);border-radius:16px;'
      +'font-weight:800;font-size:1.15rem;text-align:center;padding:16px">'
      +B("مرّر المؤشر هنا بعد اختيار قيمة","Hover here after choosing a value")+'</div>'
      +'<div class="filters" style="margin-top:16px">'
      +cursors.map(function(c){
        return '<button class="fchip" data-cursor="'+c+'" style="cursor:'+c+'">'+c+'</button>';
      }).join("")+'</div>'
      +'<div class="out-box" id="cursor-code">cursor: pointer;</div>'
      +'<div class="btn-row"><button class="btn" data-tact="copy-out">'
      +ICONS.copy+t("copy")+'</button></div>'
      +'<p class="note">'+B("على شاشات اللمس لا يظهر مؤشر، لذا جرّبها بفأرة أو لوحة لمس.",
        "Touch screens have no cursor — try this with a mouse or trackpad.")+'</p>';
  },
  bind:function(s,ws){
    var preview=$("#cursor-preview",ws);
    $all("[data-cursor]",ws).forEach(function(b){
      b.addEventListener("click",function(){
        var c=b.getAttribute("data-cursor");
        preview.style.cursor=c;
        preview.textContent="cursor: "+c;
        $("#cursor-code",ws).textContent="cursor: "+c+";";
        $all("[data-cursor]",ws).forEach(function(x){
          x.setAttribute("aria-pressed",String(x===b));
        });
      });
    });
    onAct(ws,"copy-out",function(){copyText($("#cursor-code",ws).textContent);});
  }
};

/* ---- Files ---- */
IMPL["multi-file-hash"]={
  html:function(s){
    return dropHTML("file","*/*",true)
      +'<div class="file-list" id="file-list"></div>'
      +'<div class="btn-row"><button class="btn" data-tact="dl" disabled id="dl-btn">'
      +ICONS.download+B("تنزيل تقرير البصمات","Download hash report")+'</button></div>'
      +msgHTML();
  },
  bind:function(s,ws){
    var report="";
    bindDrop(ws,function(files){
      showMsg(ws,B("جارٍ حساب البصمات…","Computing hashes…"),"ok");
      Promise.all(files.map(function(f){
        return f.arrayBuffer().then(sha256Hex).then(function(hex){
          return {name:f.name,size:f.size,hex:hex};
        });
      })).then(function(items){
        $("#file-list",ws).innerHTML=items.map(function(it){
          return '<div class="file-item"><b>'+esc(it.name)+'</b><span>'
            +fmtSize(it.size)+'</span><span style="font-family:var(--mono);'
            +'direction:ltr;word-break:break-all">'+it.hex+'</span></div>';
        }).join("");
        report=items.map(function(it){
          return it.hex+"  "+it.name+" ("+it.size+" bytes)";
        }).join("\n")+"\n";
        $("#dl-btn",ws).disabled=false;
        showMsg(ws,B("حُسبت بصمات ","Hashed ")+items.length+B(" ملفاً"," files"),"ok");
      }).catch(function(e){
        showMsg(ws,B("تعذّر الحساب: ","Failed: ")+(e&&e.message||e),"err");
      });
    });
    onAct(ws,"dl",function(){if(report)downloadText(report,"utilix-hashes.txt");});
  }
};
IMPL["folder-analyzer"]={
  html:function(s){
    return '<button type="button" class="dropzone" id="dropzone">'+ICONS.folder
      +'<b>'+B("اختر مجلداً أو أفلت ملفات هنا","Choose a folder or drop files here")+'</b>'
      +B("يُقرأ محلياً فقط — لا يُرفع أي ملف","Read locally only — nothing is uploaded")
      +'</button><input type="file" id="file-input" multiple webkitdirectory hidden>'
      +tilesHTML([["fa-count",BL("ملف","Files")],["fa-total",BL("الحجم الكلي","Total size")],
        ["fa-largest",BL("أكبر ملف","Largest file")]],"c3")
      +'<div id="fa-out" style="margin-top:16px"></div>'+msgHTML();
  },
  bind:function(s,ws){
    bindDrop(ws,function(files){
      if(!files.length)return;
      var total=files.reduce(function(a,f){return a+f.size;},0);
      var largest=files.slice().sort(function(a,b){return b.size-a.size;})[0];
      setTile(ws,"fa-count",files.length.toLocaleString("en-US"));
      setTile(ws,"fa-total",fmtSize(total));
      setTile(ws,"fa-largest",fmtSize(largest.size));
      var byExt={};
      files.forEach(function(f){
        var m=/\.([^.]+)$/.exec(f.name);
        var ext=m?m[1].toLowerCase():B("(بلا امتداد)","(no extension)");
        if(!byExt[ext])byExt[ext]={n:0,size:0};
        byExt[ext].n++;byExt[ext].size+=f.size;
      });
      var rows=Object.keys(byExt).map(function(ext){
        return {ext:ext,n:byExt[ext].n,size:byExt[ext].size};
      }).sort(function(a,b){return b.size-a.size;}).slice(0,12);
      $("#fa-out",ws).innerHTML='<p class="note">'
        +B("أكبر ملف: ","Largest file: ")+esc(largest.webkitRelativePath||largest.name)+'</p>'
        +rows.map(function(r){
          var pct=total?Math.round(r.size/total*100):0;
          return '<div class="bar-row"><span class="bar-word">.'+esc(r.ext)
            +" ("+r.n+')</span><span class="bar-track"><i style="width:'
            +Math.max(2,pct)+'%"></i></span><b>'+fmtSize(r.size)+"</b></div>";
        }).join("");
      showMsg(ws,"","");
    });
  }
};
IMPL["encoding-converter"]={
  html:function(s){
    return dropHTML("file",".txt,.csv,.md,.srt,text/plain")
      +'<div class="file-list" id="file-list"></div>'
      +'<div style="margin-top:16px;max-width:360px">'
      +selectHTML(s,"enc",B("ترميز الملف الأصلي","Source encoding"),[
        ["windows-1256","Windows-1256 — "+B("عربي قديم","legacy Arabic")],
        ["utf-8","UTF-8"],
        ["windows-1252","Windows-1252 — "+B("غربي","Western")],
        ["iso-8859-1","ISO-8859-1"],
        ["utf-16le","UTF-16 LE"]])+'</div>'
      +'<div style="margin-top:16px">'+taHTML(s,"out",B("معاينة النص بعد التحويل","Preview after conversion"))+'</div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="dl" disabled id="dl-btn">'
      +ICONS.download+B("تنزيل UTF-8","Download UTF-8")+'</button></div>'+msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    var file=null,buf=null;
    function convert(){
      if(!buf)return;
      var enc=F(ws,"enc").value;s.enc=enc;
      try{
        var text=new TextDecoder(enc).decode(buf);
        F(ws,"out").value=text;s.out=text;
        $("#dl-btn",ws).disabled=false;
        showMsg(ws,B("حُوّل ","Converted ")+text.length+B(" حرفاً — راجع المعاينة قبل التنزيل",
          " characters — check the preview before downloading"),"ok");
      }catch(e){
        showMsg(ws,B("ترميز غير مدعوم في هذا المتصفح: ","Encoding not supported here: ")+enc,"err");
      }
    }
    bindDrop(ws,function(files){
      file=files[0];
      $("#file-list",ws).innerHTML='<div class="file-item"><b>'+esc(file.name)
        +'</b><span>'+fmtSize(file.size)+'</span></div>';
      file.arrayBuffer().then(function(b){buf=b;convert();});
    });
    F(ws,"enc").addEventListener("change",convert);
    onAct(ws,"dl",function(){
      if(!file)return;
      var name=file.name.replace(/\.[^.]+$/,"")+"-utf8.txt";
      downloadBlob(new Blob(["\uFEFF"+F(ws,"out").value],
        {type:"text/plain;charset=utf-8"}),name);
    });
  }
};
IMPL["line-endings"]=ioTool({
  download:"utilix-lines.txt",
  extra:function(s){return '<p class="note" id="le-note"></p>';},
  buttons:[
    ["lf","LF (Unix)",true,function(v){
      var crlf=(v.match(/\r\n/g)||[]).length;
      var cr=(v.match(/\r(?!\n)/g)||[]).length;
      var lf=(v.match(/\n/g)||[]).length-crlf;
      return {out:v.replace(/\r\n?/g,"\n"),
        msg:"CRLF: "+crlf+" · LF: "+lf+" · CR: "+cr+" → LF"};
    }],
    ["crlf","CRLF (Windows)",false,function(v){
      return {out:v.replace(/\r\n?/g,"\n").replace(/\n/g,"\r\n"),
        msg:B("حُوّلت كل النهايات إلى CRLF","All endings converted to CRLF")};
    }],
    ["cr","CR (Classic Mac)",false,function(v){
      return {out:v.replace(/\r\n?/g,"\n").replace(/\n/g,"\r"),
        msg:B("حُوّلت كل النهايات إلى CR","All endings converted to CR")};
    }]
  ]
});
IMPL["test-file"]={
  html:function(s){
    return '<div class="field-3">'
      +numHTML(s,"size",B("الحجم","Size"),5,1)
      +selectHTML(s,"unit",B("الوحدة","Unit"),
        [["1024","KB"],["1048576","MB"]])
      +selectHTML(s,"fill",B("المحتوى","Content"),[
        ["zeros",B("أصفار","Zeros")],
        ["random",B("بايتات عشوائية","Random bytes")],
        ["text",B("نص مكرر","Repeated text")]])
      +'</div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="go">'
      +ICONS.download+B("أنشئ ونزّل الملف","Create & download file")+'</button></div>'
      +'<p class="note">'+B("الحد الأقصى 100MB حتى لا يتجمد المتصفح.",
        "Capped at 100MB so the browser stays responsive.")+'</p>'+msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    onAct(ws,"go",function(){
      var size=parseFloat(F(ws,"size").value)||0;
      var unit=parseInt(F(ws,"unit").value,10)||1024;s.unit=F(ws,"unit").value;
      var fill=F(ws,"fill").value;s.fill=fill;
      var bytes=Math.round(size*unit);
      if(bytes<=0){showMsg(ws,B("اكتب حجماً أكبر من صفر","Enter a size above zero"),"err");return;}
      if(bytes>100*1048576){
        showMsg(ws,B("الحجم أكبر من الحد الأقصى 100MB","Size exceeds the 100MB cap"),"err");return;
      }
      var data=new Uint8Array(bytes);
      if(fill==="random"){
        for(var i=0;i<bytes;i+=65536)
          crypto.getRandomValues(data.subarray(i,Math.min(bytes,i+65536)));
      }else if(fill==="text"){
        var pat=new TextEncoder().encode("Utilix test file. ");
        for(var j=0;j<bytes;j++)data[j]=pat[j%pat.length];
      }
      downloadBlob(new Blob([data],{type:"application/octet-stream"}),
        "utilix-test-"+bytes+"b.bin");
      showMsg(ws,B("نُزّل ملف بحجم ","Downloaded a ")+fmtSize(bytes)
        +" ("+bytes.toLocaleString("en-US")+" B)","ok");
    });
  }
};
/* ---- Utilities ---- */
IMPL["cooking-converter"]=calcTool(
  function(s){
    return '<div class="field-2">'
      +numHTML(s,"amount",B("المقدار","Amount"),1,"0.25")
      +selectHTML(s,"from",B("من وحدة","From"),[
        ["cup",B("كوب","Cup")],["tbsp",B("ملعقة كبيرة","Tablespoon")],
        ["tsp",B("ملعقة صغيرة","Teaspoon")],["ml","ml"],
        ["l",B("لتر","Litre")],["floz",B("أونصة سائلة","Fluid ounce")]])
      +'</div><p class="note">'
      +B("تحويل حجم فقط — وزن الكوب يختلف حسب المكوّن (دقيق، سكر…) لذا لا نحسب الغرام هنا.",
        "Volume only — a cup weighs differently per ingredient, so grams are not computed here.")
      +'</p>';
  },
  [["ck-ml","ml"],["ck-cup",BL("كوب","Cups")],
   ["ck-tbsp",BL("ملعقة كبيرة","Tablespoons")],["ck-tsp",BL("ملعقة صغيرة","Teaspoons")]],
  function(s,ws){
    var toMl={cup:236.588,tbsp:14.787,tsp:4.929,ml:1,l:1000,floz:29.574};
    var amount=parseFloat(s.amount);
    var from=F(ws,"from")?F(ws,"from").value:"cup";s.from=from;
    if(isNaN(amount)){["ck-ml","ck-cup","ck-tbsp","ck-tsp"]
      .forEach(function(id){setTile(ws,id,"—");});return;}
    var ml=amount*toMl[from];
    setTile(ws,"ck-ml",fmtNum(ml,1));
    setTile(ws,"ck-cup",fmtNum(ml/toMl.cup,3));
    setTile(ws,"ck-tbsp",fmtNum(ml/toMl.tbsp,2));
    setTile(ws,"ck-tsp",fmtNum(ml/toMl.tsp,2));
  }
);
IMPL["electricity-cost"]=calcTool(
  function(s){
    return '<div class="field-3">'
      +numHTML(s,"watts",B("قدرة الجهاز (واط)","Device power (W)"),100,10)
      +numHTML(s,"hours",B("ساعات التشغيل يومياً","Hours per day"),8,"0.5")
      +numHTML(s,"price",B("سعر الكيلوواط/ساعة","Price per kWh"),0.15,"0.01")
      +'</div>';
  },
  [["el-kwh",BL("kWh يومياً","kWh / day")],["el-day",BL("كلفة اليوم","Cost / day")],
   ["el-month",BL("كلفة الشهر","Cost / month")],["el-year",BL("كلفة السنة","Cost / year")]],
  function(s,ws){
    var w=parseFloat(s.watts),h=parseFloat(s.hours),p=parseFloat(s.price);
    if([w,h,p].some(isNaN)||w<0||h<0||h>24||p<0){
      ["el-kwh","el-day","el-month","el-year"]
        .forEach(function(id){setTile(ws,id,"—");});
      showMsg(ws,h>24?B("ساعات اليوم لا تتجاوز 24","Hours per day cannot exceed 24"):"",h>24?"err":"");
      return;
    }
    showMsg(ws,"","");
    var kwh=w/1000*h;
    setTile(ws,"el-kwh",fmtNum(kwh,3));
    setTile(ws,"el-day",fmtNum(kwh*p,3));
    setTile(ws,"el-month",fmtNum(kwh*p*30,2));
    setTile(ws,"el-year",fmtNum(kwh*p*365,2));
  }
);
IMPL["countdown-date"]={
  html:function(s){
    var def=s.when;
    if(!def){
      var d=new Date(Date.now()+7*864e5);
      def=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"
        +String(d.getDate()).padStart(2,"0")+"T"
        +String(d.getHours()).padStart(2,"0")+":"
        +String(d.getMinutes()).padStart(2,"0");
    }
    return '<div class="field-2">'
      +textHTML(s,"label",B("اسم الموعد","Event name"),B("موعدي","My event"))
      +'<div><label class="flabel" for="f-when">'+B("التاريخ والوقت","Date & time")+'</label>'
      +'<input class="ti" type="datetime-local" id="f-when" value="'+esc(def)+'"></div></div>'
      +tilesHTML([["cd-d",BL("يوم","Days")],["cd-h",BL("ساعة","Hours")],
        ["cd-m",BL("دقيقة","Minutes")],["cd-s",BL("ثانية","Seconds")]])
      +'<p class="note" id="cd-note" style="text-align:center"></p>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    var iv=null;
    function update(){
      var val=F(ws,"when").value;s.when=val;
      var target=new Date(val).getTime();
      if(isNaN(target)){
        ["cd-d","cd-h","cd-m","cd-s"].forEach(function(id){setTile(ws,id,"—");});
        $("#cd-note",ws).textContent=B("اختر تاريخاً ووقتاً","Pick a date and time");
        return;
      }
      var diff=target-Date.now();
      var past=diff<0;diff=Math.abs(diff);
      setTile(ws,"cd-d",Math.floor(diff/864e5).toLocaleString("en-US"));
      setTile(ws,"cd-h",String(Math.floor(diff/36e5)%24).padStart(2,"0"));
      setTile(ws,"cd-m",String(Math.floor(diff/6e4)%60).padStart(2,"0"));
      setTile(ws,"cd-s",String(Math.floor(diff/1e3)%60).padStart(2,"0"));
      $("#cd-note",ws).textContent=past
        ?B("مرّ هذا الموعد منذ المدة أعلاه","This date passed the time above ago")
        :B("متبقٍّ على: ","Until: ")+(F(ws,"label").value||"");
    }
    F(ws,"when").addEventListener("input",update);
    F(ws,"label").addEventListener("input",update);
    update();
    iv=setInterval(update,1000);
    cleanupFns.push(function(){clearInterval(iv);});
  }
};
IMPL["grade-calculator"]={
  html:function(s){
    return taHTML(s,"text",
        B("درجة في كل سطر — واختيارياً وزنها بعد مسافة (مثال: 90 2)",
          "One score per line — optionally its weight after a space (e.g. 90 2)"),
        true,"90 2\n85 1\n78 1")
      +tilesHTML([["gr-avg",BL("المعدل الموزون","Weighted average")],
        ["gr-letter",BL("التقدير","Letter")],
        ["gr-count",BL("عدد الدرجات","Scores")],
        ["gr-range",BL("الأدنى – الأعلى","Min – Max")]])
      +msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    var ta=F(ws,"text");
    function update(){
      var items=[];
      ta.value.split(/\r?\n/).forEach(function(line){
        var parts=line.trim().split(/[\s,]+/).filter(Boolean);
        if(!parts.length)return;
        var score=parseFloat(parts[0]);
        var weight=parts[1]==null?1:parseFloat(parts[1]);
        if(!isNaN(score)&&!isNaN(weight)&&weight>0)
          items.push({score:score,weight:weight});
      });
      if(!items.length){
        ["gr-avg","gr-letter","gr-count","gr-range"]
          .forEach(function(id){setTile(ws,id,"—");});
        showMsg(ws,B("اكتب درجة واحدة على الأقل","Enter at least one score"),"err");
        return;
      }
      showMsg(ws,"","");
      var wsum=items.reduce(function(a,x){return a+x.weight;},0);
      var avg=items.reduce(function(a,x){return a+x.score*x.weight;},0)/wsum;
      var scores=items.map(function(x){return x.score;});
      setTile(ws,"gr-avg",fmtNum(avg,2));
      setTile(ws,"gr-letter",avg>=90?"A":avg>=80?"B":avg>=70?"C":avg>=60?"D":"F");
      setTile(ws,"gr-count",items.length);
      setTile(ws,"gr-range",fmtNum(Math.min.apply(null,scores),0)
        +" – "+fmtNum(Math.max.apply(null,scores),0));
    }
    ta.addEventListener("input",update);update();
  }
};
IMPL["pace-calculator"]=calcTool(
  function(s){
    return '<div class="field-3">'
      +numHTML(s,"dist",B("المسافة (كم)","Distance (km)"),10,"0.5")
      +numHTML(s,"mins",B("الزمن — دقائق","Time — minutes"),50,1)
      +numHTML(s,"secs",B("الزمن — ثوانٍ إضافية","Time — extra seconds"),0,1)
      +'</div>';
  },
  [["pc-pace",BL("الإيقاع /كم","Pace /km")],["pc-speed",BL("السرعة كم/س","Speed km/h")],
   ["pc-5k",BL("زمن 5 كم","5K time")],["pc-marathon",BL("زمن ماراثون","Marathon time")]],
  function(s,ws){
    var dist=parseFloat(s.dist),mins=parseFloat(s.mins),secs=parseFloat(s.secs)||0;
    if(isNaN(dist)||isNaN(mins)||dist<=0||mins<0){
      ["pc-pace","pc-speed","pc-5k","pc-marathon"]
        .forEach(function(id){setTile(ws,id,"—");});return;
    }
    var totalSec=mins*60+secs,paceSec=totalSec/dist;
    function fmt(sec){
      sec=Math.round(sec);
      var h=Math.floor(sec/3600),m=Math.floor(sec%3600/60),x=sec%60;
      return (h?h+":"+String(m).padStart(2,"0"):m)+":"+String(x).padStart(2,"0");
    }
    setTile(ws,"pc-pace",fmt(paceSec));
    setTile(ws,"pc-speed",fmtNum(dist/(totalSec/3600),2));
    setTile(ws,"pc-5k",fmt(paceSec*5));
    setTile(ws,"pc-marathon",fmt(paceSec*42.195));
  }
);
/* ---- Business ---- */
IMPL["debt-payoff"]=calcTool(
  function(s){
    return '<div class="field-3">'
      +numHTML(s,"balance",B("رصيد الدين","Debt balance"),5000,100)
      +numHTML(s,"apr",B("الفائدة السنوية %","Annual interest % (APR)"),18,"0.5")
      +numHTML(s,"pay",B("الدفعة الشهرية","Monthly payment"),250,10)
      +'</div>';
  },
  [["db-months",BL("شهراً للسداد","Months to clear")],
   ["db-interest",BL("إجمالي الفائدة","Total interest")],
   ["db-total",BL("إجمالي المدفوع","Total paid")]],
  function(s,ws){
    var bal=parseFloat(s.balance),apr=parseFloat(s.apr),pay=parseFloat(s.pay);
    function clear(msg){
      ["db-months","db-interest","db-total"]
        .forEach(function(id){setTile(ws,id,"—");});
      showMsg(ws,msg||"",msg?"err":"");
    }
    if([bal,apr,pay].some(isNaN)||bal<=0||pay<=0||apr<0){clear("");return;}
    var r=apr/100/12;
    if(r>0&&pay<=bal*r){
      clear(B("الدفعة لا تغطي حتى فائدة الشهر الأول — الدين لن يُسدد أبداً بهذه الدفعة.",
        "The payment does not even cover the first month interest — this debt never clears."));
      return;
    }
    showMsg(ws,"","");
    var months=r===0?bal/pay:-Math.log(1-r*bal/pay)/Math.log(1+r);
    months=Math.ceil(months);
    setTile(ws,"db-months",months.toLocaleString("en-US"));
    setTile(ws,"db-interest",fmtNum(pay*months-bal));
    setTile(ws,"db-total",fmtNum(pay*months));
  }
);
IMPL["emergency-fund"]=calcTool(
  function(s){
    return '<div class="field-2">'
      +numHTML(s,"expenses",B("المصاريف الشهرية الأساسية","Essential monthly expenses"),1200,50)
      +numHTML(s,"months",B("أشهر التغطية المستهدفة","Target months of cover"),6,1)
      +numHTML(s,"saved",B("المُدّخر حتى الآن","Saved so far"),1500,50)
      +numHTML(s,"monthly",B("الادخار الشهري","Monthly saving"),300,25)
      +'</div>';
  },
  [["ef-target",BL("الهدف","Target")],["ef-left",BL("المتبقي","Still needed")],
   ["ef-progress",BL("التقدم","Progress")],["ef-time",BL("شهراً للوصول","Months to reach")]],
  function(s,ws){
    var exp=parseFloat(s.expenses),mo=parseFloat(s.months);
    var saved=parseFloat(s.saved)||0,monthly=parseFloat(s.monthly);
    if(isNaN(exp)||isNaN(mo)||exp<=0||mo<=0){
      ["ef-target","ef-left","ef-progress","ef-time"]
        .forEach(function(id){setTile(ws,id,"—");});return;
    }
    var target=exp*mo,left=Math.max(0,target-saved);
    setTile(ws,"ef-target",fmtNum(target));
    setTile(ws,"ef-left",fmtNum(left));
    setTile(ws,"ef-progress",fmtNum(Math.min(100,saved/target*100),1)+"%");
    setTile(ws,"ef-time",left===0?"0"
      :(isNaN(monthly)||monthly<=0?"∞":fmtNum(Math.ceil(left/monthly),0)));
  }
);
IMPL["subscription-cost"]=calcTool(
  function(s){
    return '<div class="field-3">'
      +numHTML(s,"monthly",B("السعر الشهري","Monthly price"),12,"0.5")
      +numHTML(s,"yearly",B("السعر السنوي (0 = لا يوجد)","Yearly price (0 = none)"),120,5)
      +numHTML(s,"years",B("عدد السنوات","Years"),5,1)
      +'</div>';
  },
  [["sb-monthly",BL("بالشهري إجمالاً","Monthly plan total")],
   ["sb-yearly",BL("بالسنوي إجمالاً","Yearly plan total")],
   ["sb-save",BL("التوفير بالسنوي","Yearly saving")],
   ["sb-day",BL("الكلفة اليومية","Cost per day")]],
  function(s,ws){
    var m=parseFloat(s.monthly),y=parseFloat(s.yearly)||0,years=parseFloat(s.years);
    if(isNaN(m)||isNaN(years)||m<0||years<=0){
      ["sb-monthly","sb-yearly","sb-save","sb-day"]
        .forEach(function(id){setTile(ws,id,"—");});return;
    }
    var monthlyTotal=m*12*years;
    var yearlyTotal=(y>0?y:m*12)*years;
    setTile(ws,"sb-monthly",fmtNum(monthlyTotal));
    setTile(ws,"sb-yearly",fmtNum(yearlyTotal));
    setTile(ws,"sb-save",fmtNum(monthlyTotal-yearlyTotal));
    setTile(ws,"sb-day",fmtNum(Math.min(monthlyTotal,yearlyTotal)/(years*365),3));
  }
);
IMPL["sales-target"]=calcTool(
  function(s){
    return '<div class="field-3">'
      +numHTML(s,"goal",B("هدف الإيراد","Revenue goal"),100000,1000)
      +numHTML(s,"deal",B("متوسط قيمة الصفقة","Average deal value"),2500,100)
      +numHTML(s,"close",B("نسبة الإغلاق %","Close rate %"),20,1)
      +'</div>';
  },
  [["st-deals",BL("صفقة مطلوبة","Deals needed")],
   ["st-leads",BL("عميل محتمل مطلوب","Leads needed")],
   ["st-permonth",BL("صفقة شهرياً","Deals / month")]],
  function(s,ws){
    var goal=parseFloat(s.goal),deal=parseFloat(s.deal),close=parseFloat(s.close);
    if([goal,deal,close].some(isNaN)||goal<=0||deal<=0||close<=0||close>100){
      ["st-deals","st-leads","st-permonth"]
        .forEach(function(id){setTile(ws,id,"—");});
      showMsg(ws,close>100?B("نسبة الإغلاق لا تتجاوز 100%","Close rate cannot exceed 100%"):"",
        close>100?"err":"");
      return;
    }
    showMsg(ws,"","");
    var deals=Math.ceil(goal/deal);
    setTile(ws,"st-deals",deals.toLocaleString("en-US"));
    setTile(ws,"st-leads",Math.ceil(deals/(close/100)).toLocaleString("en-US"));
    setTile(ws,"st-permonth",fmtNum(deals/12,1));
  }
);
IMPL["reorder-point"]=calcTool(
  function(s){
    return '<div class="field-2">'
      +numHTML(s,"daily",B("الاستهلاك اليومي (وحدة)","Daily usage (units)"),20,1)
      +numHTML(s,"lead",B("مدة التوريد (أيام)","Lead time (days)"),7,1)
      +numHTML(s,"safety",B("أيام مخزون الأمان","Safety stock (days)"),3,1)
      +numHTML(s,"stock",B("المخزون الحالي","Current stock"),180,10)
      +'</div>';
  },
  [["ro-point",BL("نقطة إعادة الطلب","Reorder point")],
   ["ro-safety",BL("مخزون الأمان","Safety stock")],
   ["ro-days",BL("أيام يكفي المخزون","Days of stock left")],
   ["ro-now",BL("اطلب الآن؟","Order now?")]],
  function(s,ws){
    var daily=parseFloat(s.daily),lead=parseFloat(s.lead);
    var safety=parseFloat(s.safety)||0,stock=parseFloat(s.stock);
    if([daily,lead,stock].some(isNaN)||daily<=0||lead<0){
      ["ro-point","ro-safety","ro-days","ro-now"]
        .forEach(function(id){setTile(ws,id,"—");});return;
    }
    var point=daily*lead+daily*safety;
    setTile(ws,"ro-point",fmtNum(Math.ceil(point),0));
    setTile(ws,"ro-safety",fmtNum(Math.ceil(daily*safety),0));
    setTile(ws,"ro-days",fmtNum(stock/daily,1));
    setTile(ws,"ro-now",stock<=point?B("نعم — اطلب","Yes — order"):B("لا بعد","Not yet"));
  }
);

/* ---- Social ---- */
function linkTool(fieldsHTML,build){
  return {
    html:function(s){
      return fieldsHTML(s)
        +'<div class="out-box" id="lk-out"></div>'
        +'<div class="btn-row"><button class="btn" data-tact="copy-out">'
        +ICONS.copy+t("copy")+'</button>'
        +'<a class="btn primary" id="lk-open" target="_blank" rel="noopener">'
        +B("فتح الرابط","Open link")+'</a></div>'+msgHTML();
    },
    bind:function(s,ws){
      bindCommon(s,ws);
      function update(){
        var r=build(s,ws);
        var out=$("#lk-out",ws),open=$("#lk-open",ws);
        if(r.err){
          out.textContent="—";open.removeAttribute("href");
          showMsg(ws,r.err,"err");
        }else{
          out.textContent=r.url;open.href=r.url;
          showMsg(ws,r.msg||"","ok");
        }
      }
      $all("input,textarea,select",ws).forEach(function(el){
        el.addEventListener("input",update);el.addEventListener("change",update);
      });
      update();
      onAct(ws,"copy-out",function(){
        var txt=$("#lk-out",ws).textContent;
        if(txt&&txt!=="—")copyText(txt);
      });
    }
  };
}
IMPL["whatsapp-link"]=linkTool(
  function(s){
    return '<div class="field-2">'
      +textHTML(s,"phone",B("رقم الهاتف مع رمز الدولة","Phone with country code"),"+963 9xx xxx xxx",true)
      +'</div><div style="margin-top:16px">'
      +taHTML(s,"msg",B("الرسالة الجاهزة (اختيارية)","Pre-filled message (optional)"))+'</div>';
  },
  function(s,ws){
    var digits=F(ws,"phone").value.replace(/\D/g,"");
    if(digits.length<7)
      return {err:B("اكتب رقماً كاملاً مع رمز الدولة (دون + أو أصفار بادئة)",
        "Enter a full number with country code (no + or leading zeros)")};
    var msg=F(ws,"msg").value.trim();
    return {url:"https://wa.me/"+digits+(msg?"?text="+encodeURIComponent(msg):"")};
  }
);
IMPL["youtube-timestamp"]=linkTool(
  function(s){
    return textHTML(s,"url",B("رابط فيديو يوتيوب","YouTube video URL"),
        "https://www.youtube.com/watch?v=…",true)
      +'<div class="field-2" style="margin-top:16px">'
      +numHTML(s,"mins",B("الدقيقة","Minute"),1,1)
      +numHTML(s,"secs",B("الثانية","Second"),30,1)+'</div>';
  },
  function(s,ws){
    var url=F(ws,"url").value.trim();
    var m=/(?:youtube\.com\/(?:watch\?[^#]*v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{6,})/.exec(url);
    if(!m)return {err:B("لم نتعرّف على رابط يوتيوب صالح","That does not look like a YouTube link")};
    var total=Math.max(0,(parseInt(F(ws,"mins").value,10)||0)*60
      +(parseInt(F(ws,"secs").value,10)||0));
    return {url:"https://youtu.be/"+m[1]+(total?"?t="+total:""),
      msg:B("يبدأ التشغيل عند ","Starts at ")+total+B(" ثانية"," seconds")};
  }
);
IMPL["thread-splitter"]=ioTool({
  extra:function(s){return '<div style="margin-top:14px;max-width:340px">'
    +rangeHTML(s,"max",B("حد أحرف المنشور","Characters per post"),80,500,280)+'</div>';},
  buttons:[["split",BL("قسّم إلى سلسلة","Split into thread"),true,function(v,s){
    var max=s.max||280;
    var words=v.replace(/\s+/g," ").trim().split(" ").filter(Boolean);
    if(!words.length)throw new Error(B("الصق النص الطويل أولاً","Paste the long text first"));
    var reserve=9,posts=[],cur="";
    words.forEach(function(word){
      if(word.length>max-reserve)
        throw new Error(B("في النص كلمة أطول من حد المنشور: ","A word exceeds the post limit: ")
          +word.slice(0,40)+"…");
      var trial=cur?cur+" "+word:word;
      if(trial.length>max-reserve){posts.push(cur);cur=word;}
      else cur=trial;
    });
    if(cur)posts.push(cur);
    var out=posts.map(function(p,i){
      return p+" ("+(i+1)+"/"+posts.length+")";
    }).join("\n\n");
    return {out:out,msg:posts.length+" "+B("منشوراً مرقّماً","numbered posts")};
  }]]
});
IMPL["email-signature"]={
  html:function(s){
    return '<div class="field-2">'
      +textHTML(s,"name",B("الاسم","Name"),"Abdo Hamdan")
      +textHTML(s,"title",B("المسمى الوظيفي","Job title"),"Senior Software Engineer")
      +textHTML(s,"company",B("الشركة","Company"),"Utilix")
      +textHTML(s,"email",B("البريد","Email"),"hello@example.com",true)
      +textHTML(s,"phone",B("الهاتف (اختياري)","Phone (optional)"),"",true)
      +textHTML(s,"site",B("الموقع (اختياري)","Website (optional)"),"",true)
      +'<div><label class="flabel" for="f-sigcolor">'+B("لون التمييز","Accent colour")+'</label>'
      +'<input type="color" id="f-sigcolor" value="#4f46e5"></div></div>'
      +'<label class="flabel" style="margin-top:20px">'+B("المعاينة","Preview")+'</label>'
      +'<div id="sig-preview" style="background:#fff;color:#17171c;border:1px solid var(--line);'
      +'border-radius:14px;padding:18px"></div>'
      +'<div style="margin-top:16px">'+taHTML(s,"out","HTML",true)+'</div>'
      +'<div class="btn-row"><button class="btn" data-tact="copy-out">'
      +ICONS.copy+B("نسخ HTML","Copy HTML")+'</button>'
      +'<button class="btn" data-tact="dl">'+ICONS.download
      +B("تنزيل ملف HTML","Download HTML file")+'</button></div>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function update(){
      var name=F(ws,"name").value.trim(),title=F(ws,"title").value.trim();
      var company=F(ws,"company").value.trim(),email=F(ws,"email").value.trim();
      var phone=F(ws,"phone").value.trim(),site=F(ws,"site").value.trim();
      var color=F(ws,"sigcolor").value;
      var siteHref=site&&!/^https?:\/\//i.test(site)?"https://"+site:site;
      var html='<table cellpadding="0" cellspacing="0" style="font-family:Arial,sans-serif;color:#17171c">'
        +'<tr><td style="border-left:4px solid '+color+';padding-left:14px">'
        +'<div style="font-size:17px;font-weight:bold">'+esc(name)+'</div>'
        +(title||company?'<div style="font-size:13px;color:#555;margin-top:2px">'
          +esc([title,company].filter(Boolean).join(" · "))+'</div>':"")
        +'<div style="font-size:13px;margin-top:8px">'
        +(email?'<a href="mailto:'+esc(email)+'" style="color:'+color
          +';text-decoration:none">'+esc(email)+'</a>':"")
        +(phone?(email?" &nbsp;·&nbsp; ":"")+esc(phone):"")
        +(site?' &nbsp;·&nbsp; <a href="'+esc(siteHref)+'" style="color:'+color
          +';text-decoration:none">'+esc(site.replace(/^https?:\/\//i,""))+'</a>':"")
        +'</div></td></tr></table>';
      $("#sig-preview",ws).innerHTML=html;
      F(ws,"out").value=html;s.out=html;
    }
    $all("input",ws).forEach(function(el){
      el.addEventListener("input",update);el.addEventListener("change",update);
    });
    update();
    onAct(ws,"copy-out",function(){copyText(F(ws,"out").value);});
    onAct(ws,"dl",function(){
      downloadBlob(new Blob(["<!doctype html><html><body>"
        +F(ws,"out").value+"</body></html>"],{type:"text/html"}),
        "utilix-signature.html");
    });
  }
};
IMPL["telegram-share"]=linkTool(
  function(s){
    return textHTML(s,"url",B("رابط الصفحة","Page URL"),"https://example.com",true)
      +'<div style="margin-top:16px">'
      +taHTML(s,"msg",B("نص مرافق (اختياري)","Accompanying text (optional)"))+'</div>';
  },
  function(s,ws){
    var url=F(ws,"url").value.trim();
    if(!/^https?:\/\/\S+$/.test(url))
      return {err:B("اكتب رابطاً كاملاً يبدأ بـ https://","Enter a full URL starting with https://")};
    var msg=F(ws,"msg").value.trim();
    return {url:"https://t.me/share/url?url="+encodeURIComponent(url)
      +(msg?"&text="+encodeURIComponent(msg):"")};
  }
);
/* ---- Security ---- */
function pemEncode(label,bytes){
  var b64=bytesToBase64(bytes),lines=[];
  for(var i=0;i<b64.length;i+=64)lines.push(b64.slice(i,i+64));
  return "-----BEGIN "+label+"-----\n"+lines.join("\n")
    +"\n-----END "+label+"-----";
}
IMPL["rsa-keygen"]={
  html:function(s){
    return '<div style="max-width:320px">'
      +selectHTML(s,"bits",B("حجم المفتاح","Key size"),[
        ["2048","2048 bit"],["3072","3072 bit"],["4096","4096 bit"]])
      +'</div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="gen">'
      +ICONS.key+B("ولّد زوج المفاتيح","Generate key pair")+'</button></div>'
      +'<div class="ws-grid" style="margin-top:16px">'
      +taHTML(s,"pub",B("المفتاح العام (PEM)","Public key (PEM)"),true)
      +taHTML(s,"priv",B("المفتاح الخاص (PEM) — سرّي","Private key (PEM) — secret"),true)
      +'</div>'
      +'<div class="btn-row">'
      +'<button class="btn" data-tact="copy-pub">'+ICONS.copy+B("نسخ العام","Copy public")+'</button>'
      +'<button class="btn" data-tact="copy-priv">'+ICONS.copy+B("نسخ الخاص","Copy private")+'</button>'
      +'<button class="btn" data-tact="dl-priv">'+ICONS.download+B("تنزيل الخاص","Download private")+'</button></div>'
      +'<p class="note">'+B("المفاتيح تُولّد على جهازك ولا تُرفع ولا تُحفظ. من يملك المفتاح الخاص يملك الهوية — احفظه بمكان آمن.",
        "Keys are generated on your device, never uploaded or stored. Whoever holds the private key holds the identity — keep it safe.")+'</p>'
      +msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    onAct(ws,"gen",function(){
      var bits=parseInt(F(ws,"bits").value,10)||2048;s.bits=F(ws,"bits").value;
      showMsg(ws,B("جارٍ التوليد… قد يستغرق ثواني","Generating… this can take a few seconds"),"ok");
      crypto.subtle.generateKey(
        {name:"RSASSA-PKCS1-v1_5",modulusLength:bits,
         publicExponent:new Uint8Array([1,0,1]),hash:"SHA-256"},
        true,["sign","verify"])
      .then(function(pair){
        return Promise.all([
          crypto.subtle.exportKey("spki",pair.publicKey),
          crypto.subtle.exportKey("pkcs8",pair.privateKey)
        ]);
      }).then(function(bufs){
        F(ws,"pub").value=pemEncode("PUBLIC KEY",new Uint8Array(bufs[0]));
        F(ws,"priv").value=pemEncode("PRIVATE KEY",new Uint8Array(bufs[1]));
        s.pub=F(ws,"pub").value;s.priv=F(ws,"priv").value;
        showMsg(ws,B("تم توليد زوج مفاتيح RSA-","Generated an RSA-")+bits
          +B(" للتوقيع والتحقق"," signing key pair"),"ok");
      }).catch(function(e){
        showMsg(ws,B("تعذّر التوليد: ","Generation failed: ")+(e&&e.message||e),"err");
      });
    });
    onAct(ws,"copy-pub",function(){copyText(F(ws,"pub").value);});
    onAct(ws,"copy-priv",function(){copyText(F(ws,"priv").value);});
    onAct(ws,"dl-priv",function(){
      if(F(ws,"priv").value)downloadText(F(ws,"priv").value+"\n","utilix-rsa-private.pem");
    });
  }
};
IMPL["hmac"]={
  html:function(s){
    return taHTML(s,"msg",B("الرسالة","Message"))
      +'<div class="field-2" style="margin-top:16px">'
      +textHTML(s,"key",B("المفتاح السري","Secret key"),"",true)
      +selectHTML(s,"algo",B("الخوارزمية","Algorithm"),
        [["SHA-256","HMAC-SHA256"],["SHA-384","HMAC-SHA384"],["SHA-512","HMAC-SHA512"]])
      +'</div><div class="kv" id="hmac-out"></div>'+msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function update(){
      var msg=F(ws,"msg").value,key=F(ws,"key").value;
      var algo=F(ws,"algo").value;s.algo=algo;
      if(!key){
        $("#hmac-out",ws).innerHTML="";
        showMsg(ws,B("اكتب المفتاح السري لحساب البصمة","Enter the secret key to compute the HMAC"),"err");
        return;
      }
      showMsg(ws,"","");
      var enc=new TextEncoder();
      crypto.subtle.importKey("raw",enc.encode(key),
        {name:"HMAC",hash:algo},false,["sign"])
      .then(function(k){return crypto.subtle.sign("HMAC",k,enc.encode(msg));})
      .then(function(sig){
        var bytes=new Uint8Array(sig);
        var hex=Array.from(bytes).map(function(b){
          return b.toString(16).padStart(2,"0");
        }).join("");
        $("#hmac-out",ws).innerHTML=
          '<button type="button" data-copy="'+hex+'"><span class="k">Hex</span>'
          +'<span class="v">'+hex+'</span></button>'
          +'<button type="button" data-copy="'+esc(bytesToBase64(bytes))+'">'
          +'<span class="k">Base64</span><span class="v">'
          +esc(bytesToBase64(bytes))+'</span></button>';
        kvCopyBind(ws);
      }).catch(function(e){
        showMsg(ws,B("تعذّر الحساب: ","Failed: ")+(e&&e.message||e),"err");
      });
    }
    $all("input,textarea,select",ws).forEach(function(el){
      el.addEventListener("input",update);el.addEventListener("change",update);
    });
    update();
  }
};
IMPL["backup-codes"]={
  html:function(s){
    return '<div class="field-2">'
      +rangeHTML(s,"count",B("عدد الرموز","Number of codes"),4,20,10)
      +selectHTML(s,"len",B("طول الرمز","Code length"),[
        ["8",B("8 أحرف (XXXX-XXXX)","8 chars (XXXX-XXXX)")],
        ["12",B("12 حرفاً (XXXX-XXXX-XXXX)","12 chars (XXXX-XXXX-XXXX)")]])
      +'</div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="gen">'
      +ICONS.refresh+B("ولّد رموزاً جديدة","Generate new codes")+'</button>'
      +'<button class="btn" data-tact="copy-out">'+ICONS.copy+t("copy")+'</button>'
      +'<button class="btn" data-tact="dl">'+ICONS.download+t("download")+'</button></div>'
      +'<div style="margin-top:14px">'+taHTML(s,"out",B("الرموز","Codes"),true)+'</div>'
      +'<p class="note">'+B("كل رمز يُستخدم مرة واحدة عند فقدان تطبيق التحقق. اطبعها أو اكتبها ورقياً — لا تحفظها بصورة على الهاتف نفسه.",
        "Each code works once if you lose your authenticator. Print or write them on paper — not as a photo on the same phone.")+'</p>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    var alphabet="ABCDEFGHJKMNPQRSTUVWXYZ23456789";
    function gen(){
      var count=s.count||10,len=parseInt(F(ws,"len").value,10)||8;
      s.len=F(ws,"len").value;
      var codes=[];
      for(var i=0;i<count;i++){
        var raw="";
        for(var j=0;j<len;j++)raw+=alphabet[randBelow(alphabet.length)];
        codes.push(raw.match(/.{1,4}/g).join("-"));
      }
      F(ws,"out").value=codes.join("\n");s.out=F(ws,"out").value;
    }
    onAct(ws,"gen",gen);
    onAct(ws,"copy-out",function(){copyText(F(ws,"out").value);});
    onAct(ws,"dl",function(){
      if(F(ws,"out").value)downloadText(F(ws,"out").value+"\n","utilix-backup-codes.txt");
    });
    if(!F(ws,"out").value)gen();
  }
};
IMPL["entropy-calculator"]=calcTool(
  function(s){
    return '<div class="field-2">'
      +numHTML(s,"len",B("طول كلمة المرور","Password length"),12,1)
      +selectHTML(s,"charset",B("مجموعة الأحرف","Character set"),[
        ["10",B("أرقام فقط (10)","Digits only (10)")],
        ["26",B("أحرف صغيرة (26)","Lowercase (26)")],
        ["52",B("صغيرة وكبيرة (52)","Lower + upper (52)")],
        ["62",B("أحرف وأرقام (62)","Letters + digits (62)")],
        ["94",B("كل لوحة المفاتيح (94)","Full keyboard (94)")]])
      +'</div><p class="note">'
      +B("الحساب يفترض اختياراً عشوائياً تماماً لكل حرف؛ كلمة مرور من كلمات معروفة أضعف من هذا الرقم.",
        "This assumes every character is chosen fully at random; a password of known words is weaker than this number.")
      +'</p>';
  },
  [["en-bits",BL("بت إنتروبيا","Entropy bits")],
   ["en-combos",BL("عدد الاحتمالات","Combinations")],
   ["en-crack",BL("زمن الكسر التقديري","Estimated crack time")]],
  function(s,ws){
    var len=parseFloat(s.len);
    var charset=parseInt(F(ws,"charset")?F(ws,"charset").value:"62",10);
    s.charset=String(charset);
    if(isNaN(len)||len<=0){
      ["en-bits","en-combos","en-crack"]
        .forEach(function(id){setTile(ws,id,"—");});return;
    }
    var bits=len*Math.log2(charset);
    setTile(ws,"en-bits",fmtNum(bits,1));
    var exp10=bits*Math.log10(2);
    setTile(ws,"en-combos",exp10<15
      ?Math.pow(10,exp10).toLocaleString("en-US",{maximumFractionDigits:0})
      :"10^"+fmtNum(exp10,1));
    var seconds=Math.pow(2,bits-1)/1e10;
    var label;
    if(seconds<60)label=fmtNum(seconds,1)+" "+B("ثانية","seconds");
    else if(seconds<3600)label=fmtNum(seconds/60,1)+" "+B("دقيقة","minutes");
    else if(seconds<86400)label=fmtNum(seconds/3600,1)+" "+B("ساعة","hours");
    else if(seconds<31557600)label=fmtNum(seconds/86400,1)+" "+B("يوم","days");
    else{
      var years=seconds/31557600;
      label=years<1e6?fmtNum(years,1)+" "+B("سنة","years")
        :"10^"+fmtNum(Math.log10(years),1)+" "+B("سنة","years");
    }
    setTile(ws,"en-crack",label);
  }
);
IMPL["random-bytes"]={
  html:function(s){
    return '<div style="max-width:360px">'
      +rangeHTML(s,"len",B("عدد البايتات","Number of bytes"),4,64,32)+'</div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="gen">'
      +ICONS.refresh+B("ولّد بايتات جديدة","Generate new bytes")+'</button></div>'
      +'<div class="kv" id="rb-out"></div>'
      +'<p class="note">'+B("من مولّد العشوائية الآمن في المتصفح (crypto.getRandomValues) — صالحة للمفاتيح والرموز السرية.",
        "From the browser secure random generator (crypto.getRandomValues) — suitable for keys and secrets.")+'</p>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function base32(bytes){
      var alphabet="ABCDEFGHIJKLMNOPQRSTUVWXYZ234567",bits=0,val=0,out="";
      bytes.forEach(function(b){
        val=(val<<8)|b;bits+=8;
        while(bits>=5){out+=alphabet[(val>>>(bits-5))&31];bits-=5;}
      });
      if(bits>0)out+=alphabet[(val<<(5-bits))&31];
      return out;
    }
    function gen(){
      var len=s.len||32,bytes=new Uint8Array(len);
      crypto.getRandomValues(bytes);
      var hex=Array.from(bytes).map(function(b){
        return b.toString(16).padStart(2,"0");
      }).join("");
      var rows=[["Hex",hex],["Base64",bytesToBase64(bytes)],
        ["Base64URL",b64url(bytes)],["Base32",base32(bytes)]];
      $("#rb-out",ws).innerHTML=rows.map(function(r){
        return '<button type="button" data-copy="'+esc(r[1])+'">'
          +'<span class="k">'+r[0]+'</span><span class="v">'+esc(r[1])+'</span></button>';
      }).join("");
      kvCopyBind(ws);
    }
    onAct(ws,"gen",gen);
    gen();
  }
};
/* ---- Media ---- */
IMPL["audio-recorder"]={
  html:function(s){
    return '<div class="big-clock" id="rec-time">00:00</div>'
      +'<div class="btn-row" style="justify-content:center">'
      +'<button class="btn primary" data-tact="start">'+ICONS.play
      +B("ابدأ التسجيل","Start recording")+'</button>'
      +'<button class="btn" data-tact="stop" disabled id="rec-stop">'
      +B("إيقاف","Stop")+'</button></div>'
      +'<div id="rec-out" style="margin-top:16px"></div>'
      +'<p class="note">'+B("سيطلب المتصفح إذن الميكروفون. التسجيل يبقى على جهازك ولا يُرفع لأي خادم.",
        "The browser will ask for microphone permission. The recording stays on your device.")+'</p>'
      +msgHTML();
  },
  bind:function(s,ws){
    var recorder=null,chunks=[],stream=null,started=0,iv=null;
    function fmtTime(sec){
      return String(Math.floor(sec/60)).padStart(2,"0")+":"
        +String(Math.floor(sec%60)).padStart(2,"0");
    }
    function cleanup(){
      if(iv)clearInterval(iv);iv=null;
      if(stream)stream.getTracks().forEach(function(tr){tr.stop();});
      stream=null;
    }
    cleanupFns.push(function(){
      if(recorder&&recorder.state!=="inactive")recorder.stop();
      cleanup();
    });
    onAct(ws,"start",function(){
      if(!navigator.mediaDevices||!window.MediaRecorder){
        showMsg(ws,B("هذا المتصفح لا يدعم التسجيل الصوتي","This browser does not support audio recording"),"err");
        return;
      }
      navigator.mediaDevices.getUserMedia({audio:true}).then(function(st){
        stream=st;chunks=[];
        recorder=new MediaRecorder(st);
        recorder.ondataavailable=function(e){
          if(e.data.size)chunks.push(e.data);
        };
        recorder.onstop=function(){
          cleanup();
          var blob=new Blob(chunks,{type:recorder.mimeType||"audio/webm"});
          var url=URL.createObjectURL(blob);
          var ext=/mp4|m4a/.test(blob.type)?"m4a":/ogg/.test(blob.type)?"ogg":"webm";
          $("#rec-out",ws).innerHTML='<audio controls src="'+url
            +'" style="width:100%"></audio>'
            +'<div class="btn-row"><a class="btn primary" href="'+url
            +'" download="utilix-recording.'+ext+'">'+ICONS.download
            +t("download")+" · "+fmtSize(blob.size)+"</a></div>";
          $("#rec-stop",ws).disabled=true;
          showMsg(ws,B("انتهى التسجيل — استمع أو نزّله","Recording finished — listen or download"),"ok");
        };
        recorder.start();
        started=Date.now();
        $("#rec-stop",ws).disabled=false;
        showMsg(ws,B("جارٍ التسجيل…","Recording…"),"ok");
        iv=setInterval(function(){
          $("#rec-time",ws).textContent=fmtTime(Math.floor((Date.now()-started)/1000));
        },250);
      }).catch(function(e){
        showMsg(ws,B("تعذّر الوصول للميكروفون: ","Microphone unavailable: ")
          +(e&&e.name||e),"err");
      });
    });
    onAct(ws,"stop",function(){
      if(recorder&&recorder.state!=="inactive")recorder.stop();
    });
  }
};
IMPL["webcam-snapshot"]={
  html:function(s){
    return '<div id="cam-area" style="background:var(--surface-2);border-radius:16px;'
      +'min-height:220px;display:grid;place-items:center;color:var(--muted);'
      +'font-weight:700;padding:16px;text-align:center">'
      +B("اضغط تشغيل الكاميرا للبدء","Tap start camera to begin")+'</div>'
      +'<div class="btn-row" style="justify-content:center">'
      +'<button class="btn primary" data-tact="start">'+ICONS.play
      +B("تشغيل الكاميرا","Start camera")+'</button>'
      +'<button class="btn" data-tact="shot" disabled id="cam-shot">'
      +B("التقط صورة","Take photo")+'</button>'
      +'<button class="btn" data-tact="stop" disabled id="cam-stop">'
      +B("إيقاف","Stop")+'</button></div>'
      +'<div id="cam-out"></div>'
      +'<p class="note">'+B("سيطلب المتصفح إذن الكاميرا. الصورة تُحفظ على جهازك فقط ولا تُرفع لأي خادم.",
        "The browser will ask for camera permission. The photo stays on your device only.")+'</p>'
      +msgHTML();
  },
  bind:function(s,ws){
    var stream=null,video=null;
    function stop(){
      if(stream)stream.getTracks().forEach(function(tr){tr.stop();});
      stream=null;
      var shot=$("#cam-shot",ws),stopBtn=$("#cam-stop",ws);
      if(shot)shot.disabled=true;
      if(stopBtn)stopBtn.disabled=true;
    }
    cleanupFns.push(stop);
    onAct(ws,"start",function(){
      if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){
        showMsg(ws,B("هذا المتصفح لا يدعم الوصول للكاميرا","This browser does not support camera access"),"err");
        return;
      }
      navigator.mediaDevices.getUserMedia({video:{facingMode:"user"},audio:false})
      .then(function(st){
        stream=st;
        video=document.createElement("video");
        video.autoplay=true;video.playsInline=true;video.muted=true;
        video.style.cssText="width:100%;border-radius:16px;display:block";
        video.srcObject=st;
        var area=$("#cam-area",ws);
        area.innerHTML="";area.style.padding="0";area.appendChild(video);
        $("#cam-shot",ws).disabled=false;
        $("#cam-stop",ws).disabled=false;
        showMsg(ws,"","");
      }).catch(function(e){
        showMsg(ws,B("تعذّر تشغيل الكاميرا: ","Camera unavailable: ")
          +(e&&e.name||e),"err");
      });
    });
    onAct(ws,"shot",function(){
      if(!video||!video.videoWidth)return;
      var c=document.createElement("canvas");
      c.width=video.videoWidth;c.height=video.videoHeight;
      c.getContext("2d").drawImage(video,0,0);
      canvasBlob(c,"image/png",1,function(b){
        if(!b)return;
        var url=URL.createObjectURL(b);
        $("#cam-out",ws).innerHTML='<img class="preview-img" src="'+url+'" alt="">'
          +'<div class="btn-row"><a class="btn primary" href="'+url
          +'" download="utilix-photo.png">'+ICONS.download+t("download")
          +" · "+fmtSize(b.size)+"</a></div>";
      });
    });
    onAct(ws,"stop",function(){
      stop();
      $("#cam-area",ws).innerHTML=B("أُوقفت الكاميرا","Camera stopped");
    });
  }
};
IMPL["audio-waveform"]={
  html:function(s){
    return dropHTML("file","audio/*")
      +'<div class="file-list" id="file-list"></div>'
      +'<canvas id="wave" width="960" height="220" style="width:100%;margin-top:16px;'
      +'background:var(--surface-2);border-radius:14px"></canvas>'
      +tilesHTML([["wv-dur",BL("المدة","Duration")],
        ["wv-rate",BL("معدل العينات","Sample rate")],
        ["wv-chan",BL("القنوات","Channels")],
        ["wv-peak",BL("أعلى مستوى","Peak level")]])
      +msgHTML();
  },
  bind:function(s,ws){
    bindDrop(ws,function(files){
      var file=files[0];
      $("#file-list",ws).innerHTML='<div class="file-item"><b>'+esc(file.name)
        +'</b><span>'+fmtSize(file.size)+'</span></div>';
      file.arrayBuffer().then(function(buf){
        var AC=window.AudioContext||window.webkitAudioContext;
        if(!AC)throw new Error(B("المتصفح لا يدعم فك الصوت","Browser cannot decode audio"));
        var ctx=new AC();
        return ctx.decodeAudioData(buf).then(function(audio){
          var data=audio.getChannelData(0);
          var canvas=$("#wave",ws),g=canvas.getContext("2d");
          var W=canvas.width,H=canvas.height,mid=H/2;
          g.clearRect(0,0,W,H);
          var accent=getComputedStyle(document.documentElement)
            .getPropertyValue("--accent").trim()||"#4f46e5";
          g.fillStyle=accent;
          var peak=0,per=Math.floor(data.length/W)||1;
          for(var x=0;x<W;x++){
            var min=1,max=-1,start=x*per;
            for(var i=0;i<per;i+=Math.max(1,Math.floor(per/60))){
              var v=data[start+i]||0;
              if(v<min)min=v;
              if(v>max)max=v;
              if(Math.abs(v)>peak)peak=Math.abs(v);
            }
            var y1=mid-max*mid*0.92,y2=mid-min*mid*0.92;
            g.fillRect(x,y1,1,Math.max(1,y2-y1));
          }
          var mins=Math.floor(audio.duration/60);
          var secs=Math.round(audio.duration%60);
          setTile(ws,"wv-dur",mins+":"+String(secs).padStart(2,"0"));
          setTile(ws,"wv-rate",audio.sampleRate.toLocaleString("en-US")+" Hz");
          setTile(ws,"wv-chan",audio.numberOfChannels);
          setTile(ws,"wv-peak",peak>0
            ?fmtNum(20*Math.log10(peak),1)+" dB":"-∞ dB");
          showMsg(ws,"","");
          if(ctx.close)ctx.close();
        });
      }).catch(function(e){
        showMsg(ws,B("تعذّر فك ترميز هذا الملف الصوتي","Could not decode that audio file"),"err");
      });
    });
  }
};
function srtTimeToSec(t){
  var m=/(\d+):(\d+):(\d+)[,.](\d+)/.exec(t);
  if(!m)return null;
  return (+m[1])*3600+(+m[2])*60+(+m[3])+(+m[4])/1000;
}
function secToSrtTime(sec,comma){
  sec=Math.max(0,sec);
  var h=Math.floor(sec/3600),m=Math.floor(sec%3600/60);
  var s=Math.floor(sec%60),ms=Math.round((sec-Math.floor(sec))*1000);
  if(ms===1000){ms=0;s++;}
  return String(h).padStart(2,"0")+":"+String(m).padStart(2,"0")+":"
    +String(s).padStart(2,"0")+(comma?",":".")+String(ms).padStart(3,"0");
}
IMPL["subtitle-convert"]=ioTool({
  monoIn:true,monoOut:true,download:"utilix-subtitles.srt",
  buttons:[
    ["s2v","SRT → VTT",true,function(v){
      if(!/-->/.test(v))throw new Error(B("لا توجد توقيتات ترجمة في النص","No subtitle timings found"));
      var out=v.replace(/\r\n?/g,"\n")
        .replace(/^\d+\s*$/gm,"")
        .replace(/(\d+:\d+:\d+),(\d+)/g,"$1.$2")
        .replace(/\n{3,}/g,"\n\n").trim();
      return {out:"WEBVTT\n\n"+out+"\n",
        msg:B("حُوّل إلى WebVTT","Converted to WebVTT")};
    }],
    ["v2s","VTT → SRT",false,function(v){
      if(!/-->/.test(v))throw new Error(B("لا توجد توقيتات ترجمة في النص","No subtitle timings found"));
      var blocks=v.replace(/\r\n?/g,"\n").replace(/^WEBVTT.*$/m,"")
        .split(/\n{2,}/).map(function(b){return b.trim();})
        .filter(function(b){return /-->/.test(b);});
      var out=blocks.map(function(block,i){
        var lines=block.split("\n").filter(function(l){
          return !/^NOTE\b/.test(l);
        });
        var tIdx=lines.findIndex(function(l){return /-->/.test(l);});
        var timing=lines[tIdx]
          .replace(/(\d+:\d+:\d+)\.(\d+)/g,"$1,$2")
          .replace(/\s+align:\S+|\s+position:\S+|\s+line:\S+/g,"");
        var text=lines.slice(tIdx+1).join("\n")
          .replace(/<[^>]+>/g,"");
        return (i+1)+"\n"+timing+"\n"+text;
      }).join("\n\n");
      return {out:out+"\n",msg:blocks.length+" "+B("مقطع ترجمة","cues")};
    }]
  ]
});
IMPL["subtitle-shift"]=ioTool({
  monoIn:true,monoOut:true,download:"utilix-shifted.srt",
  extra:function(s){return '<div style="margin-top:14px;max-width:340px">'
    +numHTML(s,"offset",B("الإزاحة بالثواني (سالب = تقديم)","Shift in seconds (negative = earlier)"),2,"0.5")
    +'</div>';},
  buttons:[["shift",BL("أزح التوقيتات","Shift timings"),true,function(v,s,ws){
    var offset=parseFloat(F(ws,"offset").value);
    if(isNaN(offset))throw new Error(B("اكتب مقدار الإزاحة بالثواني","Enter the shift in seconds"));
    var count=0;
    var out=v.replace(/(\d+:\d+:\d+[,.]\d+)\s*-->\s*(\d+:\d+:\d+[,.]\d+)/g,
      function(m,a,b){
        count++;
        return secToSrtTime(srtTimeToSec(a)+offset,true)+" --> "
          +secToSrtTime(srtTimeToSec(b)+offset,true);
      });
    if(!count)throw new Error(B("لا توجد توقيتات SRT في النص","No SRT timings found"));
    return {out:out,msg:B("أُزيح ","Shifted ")+count
      +B(" مقطعاً بمقدار "," cues by ")+offset+B(" ثانية"," seconds")};
  }]]
});


