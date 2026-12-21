/* Utilix — tool implementations (batch 2). Every IMPL entry is a real, working tool. */
"use strict";
/* ================= Batch 2 helpers ================= */
function selectHTML(s,key,label,options){
  return '<div><label class="flabel" for="f-'+key+'">'+label+'</label>'
    +'<select class="ti" id="f-'+key+'">'
    +options.map(function(o){
        return '<option value="'+esc(o[0])+'"'+(String(s[key])===String(o[0])?" selected":"")+'>'+esc(o[1])+'</option>';
      }).join("")
    +'</select></div>';
}
function gcd2(a,b){a=Math.abs(a);b=Math.abs(b);while(b){var r=a%b;a=b;b=r;}return a||1;}
function escRe(str){return String(str).replace(/[.*+?^${}()|[\]\\]/g,"\\$&");}
function downloadText(text,name){
  downloadBlob(new Blob([text],{type:"text/plain;charset=utf-8"}),name);
}
function bytesToBase64(bytes){
  var bin="",CH=0x8000;
  for(var i=0;i<bytes.length;i+=CH)
    bin+=String.fromCharCode.apply(null,bytes.subarray(i,i+CH));
  return btoa(bin);
}
function base64ToBytes(b64){
  var bin=atob(String(b64).replace(/\s+/g,""));
  var bytes=new Uint8Array(bin.length);
  for(var i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
  return bytes;
}
function sha256Hex(data){
  return crypto.subtle.digest("SHA-256",data).then(function(buf){
    return Array.from(new Uint8Array(buf)).map(function(b){
      return b.toString(16).padStart(2,"0");
    }).join("");
  });
}
function randBelow(max){
  if(window.crypto&&crypto.getRandomValues){
    var limit=Math.floor(4294967296/max)*max,buf=new Uint32Array(1),v;
    do{crypto.getRandomValues(buf);v=buf[0];}while(v>=limit);
    return v%max;
  }
  return Math.floor(Math.random()*max);
}
function parsePageSpec(spec,count){
  var wanted=[];
  String(spec||"").split(",").forEach(function(part){
    var m=/^\s*(\d+)\s*(?:-\s*(\d+))?\s*$/.exec(part);
    if(!m)return;
    var a=parseInt(m[1],10),b=m[2]?parseInt(m[2],10):a;
    for(var i=Math.min(a,b);i<=Math.max(a,b);i++)
      if(i>=1&&i<=count&&wanted.indexOf(i-1)===-1)wanted.push(i-1);
  });
  return wanted.sort(function(x,y){return x-y;});
}
function qrRender(ws,areaId,text,filename){
  if(!window.QRCode){showMsg(ws,t("libMissing"),"err");return false;}
  var area=$("#"+areaId,ws);
  area.innerHTML='<div class="qr-box" id="'+areaId+'-box"></div>'
    +'<div class="btn-row" style="justify-content:center"><button class="btn" data-tact="qr-dl">'
    +ICONS.download+B("تنزيل PNG","Download PNG")+'</button></div>';
  try{
    new QRCode($("#"+areaId+"-box",ws),{text:text,width:264,height:264,
      correctLevel:QRCode.CorrectLevel.M});
  }catch(e){
    showMsg(ws,B("النص طويل جداً لرمز QR واحد","Text too long for one QR code"),"err");
    area.innerHTML="";return false;
  }
  onAct(ws,"qr-dl",function(){
    var canvas=$("#"+areaId+"-box canvas",ws),img=$("#"+areaId+"-box img",ws);
    if(canvas)canvasBlob(canvas,"image/png",1,function(blob){
      if(blob)downloadBlob(blob,filename||"utilix-qr.png");
    });
    else if(img){var a=document.createElement("a");a.href=img.src;a.download=filename||"utilix-qr.png";a.click();}
  });
  return true;
}

/* ================= Batch 2: Images ================= */
IMPL["image-rotate"]=imageTool({
  goLabel:B("طبّق ونزّل","Apply & download"),
  controls:function(s){
    return '<div style="margin-top:18px">'+selectHTML(s,"op",B("العملية","Operation"),[
      ["r90",B("تدوير 90° مع عقارب الساعة","Rotate 90° clockwise")],
      ["r180",B("تدوير 180°","Rotate 180°")],
      ["r270",B("تدوير 90° عكس عقارب الساعة","Rotate 90° counter-clockwise")],
      ["fh",B("قلب أفقي (مرآة)","Flip horizontal (mirror)")],
      ["fv",B("قلب عمودي","Flip vertical")]
    ])+'</div>';
  },
  run:function(s,ws,img){
    var op=F(ws,"op").value;s.op=op;
    var swap=op==="r90"||op==="r270";
    var canvas=document.createElement("canvas");
    canvas.width=swap?img.naturalHeight:img.naturalWidth;
    canvas.height=swap?img.naturalWidth:img.naturalHeight;
    var ctx=canvas.getContext("2d");
    ctx.translate(canvas.width/2,canvas.height/2);
    if(op==="r90")ctx.rotate(Math.PI/2);
    else if(op==="r180")ctx.rotate(Math.PI);
    else if(op==="r270")ctx.rotate(-Math.PI/2);
    else if(op==="fh")ctx.scale(-1,1);
    else if(op==="fv")ctx.scale(1,-1);
    ctx.drawImage(img,-img.naturalWidth/2,-img.naturalHeight/2);
    canvasBlob(canvas,"image/png",1,function(blob){
      if(blob)showImageResult(ws,blob,"utilix-rotated.png",[
        ["r-dim",B("الأبعاد الجديدة","New size"),canvas.width+"×"+canvas.height]
      ]);
    });
  }
});
IMPL["image-crop"]=imageTool({
  goLabel:B("اقصص ونزّل","Crop & download"),
  controls:function(s){
    return '<div style="margin-top:18px">'+selectHTML(s,"ratio",B("نسبة القص (من المنتصف)","Crop ratio (from centre)"),[
      ["1:1",B("1:1 — مربع (منشور)","1:1 — Square (post)")],
      ["4:5",B("4:5 — عمودي (إنستغرام)","4:5 — Portrait (Instagram)")],
      ["9:16",B("9:16 — ستوري وريلز","9:16 — Story & Reels")],
      ["16:9",B("16:9 — عريض (يوتيوب)","16:9 — Wide (YouTube)")],
      ["3:2",B("3:2 — تصوير كلاسيكي","3:2 — Classic photo")],
      ["4:3","4:3"]
    ])+'</div>';
  },
  run:function(s,ws,img){
    var parts=F(ws,"ratio").value.split(":");s.ratio=F(ws,"ratio").value;
    var target=parseFloat(parts[0])/parseFloat(parts[1]);
    var W=img.naturalWidth,H=img.naturalHeight,cw=W,ch=H;
    if(W/H>target)cw=Math.round(H*target);else ch=Math.round(W/target);
    var canvas=document.createElement("canvas");
    canvas.width=cw;canvas.height=ch;
    canvas.getContext("2d").drawImage(img,(W-cw)/2,(H-ch)/2,cw,ch,0,0,cw,ch);
    canvasBlob(canvas,"image/png",1,function(blob){
      if(blob)showImageResult(ws,blob,"utilix-cropped.png",[
        ["r-dim",B("الأبعاد الجديدة","New size"),cw+"×"+ch]
      ]);
    });
  }
});
IMPL["image-watermark"]=imageTool({
  goLabel:B("أضف العلامة ونزّل","Add watermark & download"),
  controls:function(s){
    return '<div class="field-2" style="margin-top:18px">'
      +textHTML(s,"wm",B("نص العلامة المائية","Watermark text"),"© Utilix")
      +selectHTML(s,"pos",B("الموضع","Position"),[
        ["br",B("أسفل يمين","Bottom right")],
        ["bl",B("أسفل يسار","Bottom left")],
        ["center",B("المنتصف (مائل)","Centre (diagonal)")],
        ["tile",B("مكررة على كامل الصورة","Tiled across the image")]
      ])
      +rangeHTML(s,"size",B("حجم الخط","Font size"),2,14,5,"%")
      +rangeHTML(s,"opacity",B("الشفافية","Opacity"),10,100,65,"%")
      +'</div>';
  },
  run:function(s,ws,img){
    var canvas=document.createElement("canvas");
    canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;
    var ctx=canvas.getContext("2d");
    ctx.drawImage(img,0,0);
    var text=F(ws,"wm").value||"© Utilix";s.wm=text;
    var fs=Math.max(12,Math.round(canvas.width*(s.size||5)/100));
    ctx.font="700 "+fs+"px "+getComputedStyle(document.body).fontFamily;
    ctx.fillStyle="rgba(255,255,255,"+((s.opacity||65)/100)+")";
    ctx.shadowColor="rgba(0,0,0,.45)";ctx.shadowBlur=Math.max(2,fs/8);
    var pos=F(ws,"pos").value;s.pos=pos;var pad=Math.round(fs*0.7);
    if(pos==="br"){ctx.textAlign="right";ctx.textBaseline="bottom";
      ctx.fillText(text,canvas.width-pad,canvas.height-pad);}
    else if(pos==="bl"){ctx.textAlign="left";ctx.textBaseline="bottom";
      ctx.fillText(text,pad,canvas.height-pad);}
    else if(pos==="center"){
      ctx.translate(canvas.width/2,canvas.height/2);ctx.rotate(-Math.PI/7);
      ctx.textAlign="center";ctx.textBaseline="middle";
      ctx.fillText(text,0,0);
    }else{
      ctx.textAlign="center";ctx.textBaseline="middle";
      var tw=ctx.measureText(text).width+fs*2.2;
      for(var y=fs*1.4;y<canvas.height;y+=fs*3.2)
        for(var x=tw/2;x<canvas.width+tw;x+=tw)ctx.fillText(text,x,y);
    }
    canvasBlob(canvas,"image/png",1,function(blob){
      if(blob)showImageResult(ws,blob,"utilix-watermarked.png");
    });
  }
});
IMPL["image-palette"]=imageTool({
  goLabel:B("استخرج الألوان","Extract colours"),
  run:function(s,ws,img){
    var scale=Math.min(1,140/img.naturalWidth);
    var canvas=document.createElement("canvas");
    canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));
    canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
    var ctx=canvas.getContext("2d");
    ctx.drawImage(img,0,0,canvas.width,canvas.height);
    var data;
    try{data=ctx.getImageData(0,0,canvas.width,canvas.height).data;}
    catch(e){showMsg(ws,B("تعذّرت قراءة بكسلات الصورة","Could not read image pixels"),"err");return;}
    var counts={},total=0;
    for(var i=0;i<data.length;i+=16){
      if(data[i+3]<128)continue;
      var key=[data[i],data[i+1],data[i+2]].map(function(v){
        return Math.min(255,Math.round(v/32)*32);
      }).join(",");
      counts[key]=(counts[key]||0)+1;total++;
    }
    var top=Object.keys(counts).map(function(k){
      var p=k.split(",").map(Number);
      return {hex:rgbToHex(p[0],p[1],p[2]),n:counts[k]};
    }).sort(function(a,b){return b.n-a.n;}).slice(0,10);
    $("#img-out",ws).innerHTML=
      '<p class="note" style="margin-top:16px">'+B("اضغط أي لون لنسخ كوده","Tap any colour to copy its code")+'</p>'
      +'<div class="swatches" style="grid-template-columns:repeat(5,1fr)">'
      +top.map(function(c){
          var pct=total?Math.round(c.n/total*100):0;
          return '<button type="button" class="swatch" data-copy="'+c.hex.toUpperCase()
            +'" style="background:'+c.hex+';min-height:84px">'+c.hex.toUpperCase()
            +(pct?" · "+pct+"%":"")+'</button>';
        }).join("")
      +'</div>';
    kvCopyBind(ws);
  }
});
IMPL["image-favicon"]=imageTool({
  goLabel:B("ولّد الأيقونات ZIP","Generate icons ZIP"),
  run:function(s,ws,img){
    if(!window.JSZip){showMsg(ws,t("libMissing"),"err");return;}
    var sizes=[16,32,48,64,180,192,512];
    var zip=new JSZip(),done=0;
    sizes.forEach(function(size){
      var canvas=document.createElement("canvas");
      canvas.width=size;canvas.height=size;
      var side=Math.min(img.naturalWidth,img.naturalHeight);
      canvas.getContext("2d").drawImage(img,
        (img.naturalWidth-side)/2,(img.naturalHeight-side)/2,side,side,0,0,size,size);
      canvasBlob(canvas,"image/png",1,function(blob){
        blob.arrayBuffer().then(function(buf){
          zip.file("favicon-"+size+"x"+size+".png",buf);
          if(++done===sizes.length){
            zip.file("favicon.html",
              '<link rel="icon" type="image/png" sizes="32x32" href="favicon-32x32.png">\n'
              +'<link rel="icon" type="image/png" sizes="16x16" href="favicon-16x16.png">\n'
              +'<link rel="apple-touch-icon" sizes="180x180" href="favicon-180x180.png">\n');
            zip.generateAsync({type:"blob"}).then(function(zblob){
              showImageResult(ws,zblob,"utilix-favicons.zip",[
                ["r-n",B("أحجام مولّدة","Sizes generated"),String(sizes.length)]
              ]);
              $("#img-out img",ws).remove();
            });
          }
        });
      });
    });
  }
});
IMPL["svg-png"]=imageTool({
  goLabel:B("حوّل إلى PNG","Convert to PNG"),
  controls:function(s){
    return '<div style="margin-top:18px">'
      +numHTML(s,"w",B("عرض PNG المطلوب (بكسل)","Target PNG width (px)"),1024,16)+'</div>';
  },
  run:function(s,ws,img,file){
    if(!/svg/i.test(file.type)&&!/\.svg$/i.test(file.name)){
      showMsg(ws,B("هذا الملف ليس SVG — جرّب أداة تحويل صيغة الصور","That is not an SVG — try the image format converter"),"err");
      return;
    }
    showMsg(ws,"","");
    var w=Math.max(16,parseInt(s.w,10)||1024);
    var ratio=img.naturalWidth&&img.naturalHeight?img.naturalHeight/img.naturalWidth:1;
    var canvas=document.createElement("canvas");
    canvas.width=w;canvas.height=Math.max(1,Math.round(w*ratio));
    canvas.getContext("2d").drawImage(img,0,0,canvas.width,canvas.height);
    canvasBlob(canvas,"image/png",1,function(blob){
      if(blob)showImageResult(ws,blob,"utilix-svg.png",[
        ["r-dim",B("الأبعاد","Size"),canvas.width+"×"+canvas.height]
      ]);
    });
  }
});

/* ================= Batch 2: PDF ================= */
function pdfSingleTool(cfg){
  return {
    html:function(s){
      return dropHTML("file","application/pdf")
        +'<div class="file-list" id="file-list"></div>'
        +(cfg.controls?cfg.controls(s):"")
        +'<div id="pdf-extra"></div>'
        +'<div class="btn-row"><button class="btn primary" data-tact="go" disabled id="go-btn">'
        +(typeof cfg.goLabel==="function"?cfg.goLabel():cfg.goLabel)+'</button></div>'+msgHTML();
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
          showMsg(ws,"","");
          if(cfg.onLoad)cfg.onLoad(s,ws,doc,file,pageCount);
        }).catch(function(e){
          showMsg(ws,B("تعذّرت قراءة الملف: ","Could not read file: ")+(e&&e.message||e),"err");
        });
      });
      onAct(ws,"go",function(){
        if(!file||pdfLibMissing(ws))return;
        showMsg(ws,B("جارٍ العمل…","Working…"),"ok");
        file.arrayBuffer().then(function(buf){
          return PDFLib.PDFDocument.load(buf);
        }).then(function(doc){
          return cfg.run(s,ws,doc,file,pageCount);
        }).then(function(res){
          if(!res)return;
          if(res.bytes)downloadBlob(new Blob([res.bytes],{type:"application/pdf"}),res.name||"utilix.pdf");
          showMsg(ws,res.msg||B("تم التنزيل","Downloaded"),res.err?"err":"ok");
        }).catch(function(e){
          showMsg(ws,B("تعذّر التنفيذ: ","Failed: ")+(e&&e.message||e),"err");
        });
      });
      if(cfg.bind)cfg.bind(s,ws);
    }
  };
}
IMPL["pdf-rotate"]=pdfSingleTool({
  goLabel:B("دوّر ونزّل","Rotate & download"),
  controls:function(s){
    return '<div class="field-2" style="margin-top:16px">'
      +selectHTML(s,"angle",B("زاوية التدوير","Rotation angle"),[
        ["90","90°"],["180","180°"],["270","270°"]])
      +textHTML(s,"pages",B("الصفحات (فارغ = الكل، مثال: 1-3, 5)","Pages (empty = all, e.g. 1-3, 5)"))
      +'</div>';
  },
  run:function(s,ws,doc,file,pageCount){
    var angle=parseInt(F(ws,"angle").value,10)||90;s.angle=String(angle);
    var spec=F(ws,"pages").value.trim();
    var idx=spec?parsePageSpec(spec,pageCount):doc.getPageIndices();
    if(!idx.length)return {msg:B("اكتب صفحات صالحة بين 1 و","Enter valid pages between 1 and ")+pageCount,err:true};
    idx.forEach(function(i){
      var page=doc.getPage(i);
      var cur=page.getRotation().angle||0;
      page.setRotation(PDFLib.degrees(((cur+angle)%360+360)%360));
    });
    return doc.save().then(function(bytes){
      return {bytes:bytes,name:"utilix-rotated.pdf",
        msg:B("تم تدوير ","Rotated ")+idx.length+" "+B("صفحة وتنزيل الملف","pages")};
    });
  }
});
IMPL["pdf-delete"]=pdfSingleTool({
  goLabel:B("احذف ونزّل","Delete & download"),
  controls:function(s){
    return '<div style="margin-top:16px">'
      +textHTML(s,"pages",B("الصفحات المراد حذفها (مثال: 2, 4-6)","Pages to delete (e.g. 2, 4-6)"))
      +'</div>';
  },
  run:function(s,ws,doc,file,pageCount){
    var del=parsePageSpec(F(ws,"pages").value,pageCount);
    if(!del.length)return {msg:B("اكتب صفحات صالحة بين 1 و","Enter valid pages between 1 and ")+pageCount,err:true};
    var keep=doc.getPageIndices().filter(function(i){return del.indexOf(i)===-1;});
    if(!keep.length)return {msg:B("لا يمكن حذف كل الصفحات","You cannot delete every page"),err:true};
    return PDFLib.PDFDocument.create().then(function(out){
      return out.copyPages(doc,keep).then(function(pages){
        pages.forEach(function(p){out.addPage(p);});
        return out.save();
      });
    }).then(function(bytes){
      return {bytes:bytes,name:"utilix-trimmed.pdf",
        msg:B("تم حذف ","Deleted ")+del.length+" "+B("صفحة، بقيت ","pages, ")+keep.length+" "+B("صفحة","remain")};
    });
  }
});
IMPL["pdf-info"]=pdfSingleTool({
  goLabel:B("احفظ العنوان والمؤلف ونزّل","Save title & author, download"),
  controls:function(s){
    return '<div class="field-2" style="margin-top:16px">'
      +textHTML(s,"title",B("العنوان الجديد","New title"))
      +textHTML(s,"author",B("المؤلف الجديد","New author"))
      +'</div>';
  },
  onLoad:function(s,ws,doc,file,pageCount){
    var rows=[
      [B("العنوان","Title"),doc.getTitle()||"—"],
      [B("المؤلف","Author"),doc.getAuthor()||"—"],
      [B("الموضوع","Subject"),doc.getSubject()||"—"],
      [B("الصفحات","Pages"),String(pageCount)],
      [B("الحجم","Size"),fmtSize(file.size)],
      [B("أُنشئ بـ","Created with"),doc.getCreator()||"—"],
      [B("تاريخ الإنشاء","Creation date"),
        doc.getCreationDate()?doc.getCreationDate().toLocaleString(state.lang==="ar"?"ar":"en"):"—"]
    ];
    $("#pdf-extra",ws).innerHTML='<div class="kv">'+rows.map(function(r){
      return '<button type="button" data-copy="'+esc(r[1])+'"><span class="k">'+esc(r[0])+'</span><span class="v">'+esc(r[1])+'</span></button>';
    }).join("")+'</div>';
    kvCopyBind(ws);
    if(doc.getTitle()&&!F(ws,"title").value)F(ws,"title").value=doc.getTitle();
    if(doc.getAuthor()&&!F(ws,"author").value)F(ws,"author").value=doc.getAuthor();
  },
  run:function(s,ws,doc){
    var title=F(ws,"title").value.trim(),author=F(ws,"author").value.trim();
    if(title)doc.setTitle(title);
    if(author)doc.setAuthor(author);
    doc.setModificationDate(new Date());
    return doc.save().then(function(bytes){
      return {bytes:bytes,name:"utilix-pdf-info.pdf",
        msg:B("تم حفظ البيانات وتنزيل الملف","Metadata saved and downloaded")};
    });
  }
});
IMPL["pdf-numbers"]=pdfSingleTool({
  goLabel:B("رقّم ونزّل","Number & download"),
  controls:function(s){
    return '<div class="field-3" style="margin-top:16px">'
      +numHTML(s,"start",B("رقم أول صفحة","First page number"),1,1)
      +selectHTML(s,"pos",B("الموضع","Position"),[
        ["center",B("أسفل المنتصف","Bottom centre")],
        ["right",B("أسفل اليمين","Bottom right")],
        ["left",B("أسفل اليسار","Bottom left")]])
      +numHTML(s,"size",B("حجم الخط","Font size"),11,1)
      +'</div>';
  },
  run:function(s,ws,doc){
    var start=parseInt(s.start,10)||1;
    var size=Math.max(6,parseInt(s.size,10)||11);
    var pos=F(ws,"pos").value;s.pos=pos;
    return doc.embedFont(PDFLib.StandardFonts.Helvetica).then(function(font){
      doc.getPages().forEach(function(page,i){
        var label=String(start+i);
        var w=font.widthOfTextAtSize(label,size);
        var pw=page.getWidth();
        var x=pos==="center"?(pw-w)/2:pos==="right"?pw-w-36:36;
        page.drawText(label,{x:x,y:28,size:size,font:font,
          color:PDFLib.rgb(0.35,0.32,0.45)});
      });
      return doc.save();
    }).then(function(bytes){
      return {bytes:bytes,name:"utilix-numbered.pdf",
        msg:B("تم ترقيم الصفحات وتنزيل الملف","Pages numbered and downloaded")};
    });
  }
});

/* ================= Batch 2: Data ================= */
function formatXmlNode(node,depth){
  var pad="  ".repeat(depth),out=[];
  Array.prototype.forEach.call(node.childNodes,function(child){
    if(child.nodeType===3){
      var txt=child.nodeValue.trim();
      if(txt)out.push(pad+esc(txt));
    }else if(child.nodeType===1){
      var attrs=Array.prototype.map.call(child.attributes,function(a){
        return " "+a.name+'="'+esc(a.value)+'"';
      }).join("");
      var kids=Array.prototype.filter.call(child.childNodes,function(c){
        return c.nodeType===1||(c.nodeType===3&&c.nodeValue.trim());
      });
      if(!kids.length)out.push(pad+"<"+child.nodeName+attrs+"/>");
      else if(kids.length===1&&kids[0].nodeType===3)
        out.push(pad+"<"+child.nodeName+attrs+">"+esc(kids[0].nodeValue.trim())+"</"+child.nodeName+">");
      else{
        out.push(pad+"<"+child.nodeName+attrs+">");
        out.push(formatXmlNode(child,depth+1));
        out.push(pad+"</"+child.nodeName+">");
      }
    }
  });
  return out.join("\n");
}
function parseXml(text){
  var doc=new DOMParser().parseFromString(text,"text/xml");
  var err=doc.querySelector("parsererror");
  if(err)throw new Error(B("XML غير صالح: ","Invalid XML: ")
    +err.textContent.replace(/\s+/g," ").slice(0,140));
  return doc;
}
IMPL["xml-format"]=ioTool({
  monoIn:true,monoOut:true,
  ph:'<note><to>Utilix</to><body>Hello</body></note>',
  buttons:[
    ["format",B("نسّق","Format"),true,function(v){
      var doc=parseXml(v);
      return formatXmlNode(doc,0);
    }],
    ["minify",B("صغّر","Minify"),false,function(v){
      parseXml(v);
      return v.replace(/>\s+</g,"><").trim();
    }]
  ],
  download:"utilix.xml"
});
function xmlNodeToObj(node){
  var obj={},has=false;
  Array.prototype.forEach.call(node.attributes,function(a){
    obj["@"+a.name]=a.value;has=true;
  });
  Array.prototype.forEach.call(node.childNodes,function(child){
    if(child.nodeType===1){
      has=true;
      var val=xmlNodeToObj(child);
      if(obj[child.nodeName]===undefined)obj[child.nodeName]=val;
      else if(Array.isArray(obj[child.nodeName]))obj[child.nodeName].push(val);
      else obj[child.nodeName]=[obj[child.nodeName],val];
    }
  });
  var text=Array.prototype.filter.call(node.childNodes,function(c){return c.nodeType===3;})
    .map(function(c){return c.nodeValue.trim();}).filter(Boolean).join(" ");
  if(!has)return text;
  if(text)obj["#text"]=text;
  return obj;
}
function objToXml(name,value,depth){
  var pad="  ".repeat(depth);
  var safe=String(name).replace(/[^\w.-]/g,"_").replace(/^(\d)/,"_$1")||"item";
  if(value===null||typeof value!=="object")
    return pad+"<"+safe+">"+esc(value==null?"":value)+"</"+safe+">";
  if(Array.isArray(value))
    return value.map(function(item){return objToXml(safe,item,depth);}).join("\n");
  var attrs="",inner=[];
  Object.keys(value).forEach(function(k){
    if(k.charAt(0)==="@")attrs+=" "+k.slice(1)+'="'+esc(value[k])+'"';
    else if(k==="#text")inner.push(pad+"  "+esc(value[k]));
    else inner.push(objToXml(k,value[k],depth+1));
  });
  if(!inner.length)return pad+"<"+safe+attrs+"/>";
  return pad+"<"+safe+attrs+">\n"+inner.join("\n")+"\n"+pad+"</"+safe+">";
}
IMPL["json-xml"]=ioTool({
  monoIn:true,monoOut:true,
  ph:'{"name":"Utilix","tools":141}',
  buttons:[
    ["j2x","JSON → XML",true,function(v){
      var data;
      try{data=JSON.parse(v);}
      catch(e){throw new Error(B("JSON غير صالح: ","Invalid JSON: ")+e.message);}
      return Array.isArray(data)?objToXml("root",{item:data},0):objToXml("root",data,0);
    }],
    ["x2j","XML → JSON",false,function(v){
      var doc=parseXml(v),root=doc.documentElement;
      var obj={};obj[root.nodeName]=xmlNodeToObj(root);
      return JSON.stringify(obj,null,2);
    }]
  ]
});
IMPL["csv-viewer"]={
  html:function(s){
    return dropHTML("file",".csv,text/csv,text/plain")
      +'<div style="margin-top:16px">'+taHTML(s,"text","CSV",true,
        "name,city,tools\nUtilix,Tartous,141")+'</div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="go">'
      +B("اعرض الجدول","Show table")+'</button><span class="note" id="csv-note"></span></div>'
      +'<div id="csv-out" style="margin-top:14px"></div>'+msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function render(){
      var rows=parseCSV(F(ws,"text").value).filter(function(r){
        return r.some(function(c){return String(c).trim()!=="";});
      });
      if(!rows.length){
        $("#csv-out",ws).innerHTML="";
        $("#csv-note",ws).textContent="";
        showMsg(ws,B("الصق بيانات CSV أولاً","Paste CSV data first"),"err");
        return;
      }
      showMsg(ws,"","");
      var head=rows[0],body=rows.slice(1,201);
      $("#csv-out",ws).innerHTML='<div class="table-wrap"><table class="data-table"><thead><tr>'
        +head.map(function(h){return "<th>"+esc(h)+"</th>";}).join("")
        +"</tr></thead><tbody>"
        +body.map(function(r){
            return "<tr>"+head.map(function(h,i){
              return '<td data-label="'+esc(h)+'">'+esc(r[i]==null?"":r[i])+"</td>";
            }).join("")+"</tr>";
          }).join("")
        +"</tbody></table></div>";
      $("#csv-note",ws).textContent=(rows.length-1)+" "+B("صف","rows")
        +" · "+head.length+" "+B("عمود","columns")
        +(rows.length>201?" · "+B("يُعرض أول 200 صف","showing first 200 rows"):"");
    }
    onAct(ws,"go",render);
    bindDrop(ws,function(files){
      files[0].text().then(function(txt){
        F(ws,"text").value=txt;s.text=txt;render();
      });
    });
    if(F(ws,"text").value.trim())render();
  }
};
IMPL["sql-format"]=ioTool({
  monoIn:true,monoOut:true,
  ph:"select id, name from users where age > 18 order by name;",
  buttons:[["go",B("نسّق الاستعلام","Format query"),true,function(v){
    var strings=[];
    var work=v.replace(/'(?:[^']|'')*'/g,function(m){
      strings.push(m);return "\u0001"+(strings.length-1)+"\u0002";
    });
    var KEYWORDS=["SELECT","FROM","WHERE","AND","OR","NOT","IN","IS","NULL","LIKE",
      "BETWEEN","EXISTS","JOIN","LEFT","RIGHT","INNER","OUTER","FULL","CROSS","ON",
      "GROUP BY","ORDER BY","HAVING","LIMIT","OFFSET","INSERT INTO","VALUES","UPDATE",
      "SET","DELETE FROM","CREATE TABLE","ALTER TABLE","DROP TABLE","UNION ALL","UNION",
      "AS","DISTINCT","COUNT","SUM","AVG","MAX","MIN","CASE","WHEN","THEN","ELSE","END",
      "ASC","DESC","PRIMARY KEY","REFERENCES","DEFAULT","RETURNING"];
    work=work.replace(/\s+/g," ").trim();
    KEYWORDS.slice().sort(function(a,b){return b.length-a.length;}).forEach(function(kw){
      work=work.replace(new RegExp("\\b"+kw.replace(/ /g,"\\s+")+"\\b","gi"),kw);
    });
    ["SELECT","FROM","WHERE","GROUP BY","ORDER BY","HAVING","LIMIT","OFFSET",
     "INSERT INTO","VALUES","UPDATE","SET","DELETE FROM","UNION ALL","UNION",
     "LEFT JOIN","RIGHT JOIN","INNER JOIN","FULL JOIN","CROSS JOIN","JOIN"]
    .forEach(function(kw){
      work=work.replace(new RegExp("\\s+"+kw.replace(/ /g,"\\s+")+"\\b","g"),"\n"+kw);
    });
    work=work.replace(/\s+(AND|OR)\b/g,"\n  $1");
    work=work.replace(/,\s*/g,",\n  ");
    work=work.replace(/\u0001(\d+)\u0002/g,function(m,i){return strings[+i];});
    return work.replace(/^\n+/,"");
  }]]
});
IMPL["cron"]={
  html:function(s){
    return '<div class="field-2">'+textHTML(s,"expr",
        B("تعبير Cron (دقيقة ساعة يوم شهر يوم-أسبوع)","Cron expression (min hour day month weekday)"),
        "30 9 * * 1-5",true)
      +'<div class="btn-row" style="margin-top:26px"><button class="btn primary" data-tact="go">'
      +B("اشرح واحسب","Explain & compute")+'</button></div></div>'
      +'<div id="cron-out" style="margin-top:16px"></div>'+msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    var MONTHS={JAN:1,FEB:2,MAR:3,APR:4,MAY:5,JUN:6,JUL:7,AUG:8,SEP:9,OCT:10,NOV:11,DEC:12};
    var DAYS={SUN:0,MON:1,TUE:2,WED:3,THU:4,FRI:5,SAT:6};
    function parseField(field,min,max,names){
      var set={};
      field.split(",").forEach(function(part){
        var stepParts=part.split("/"),range=stepParts[0];
        var step=stepParts[1]?parseInt(stepParts[1],10):1;
        if(!step||step<1)throw new Error(B("خطوة غير صالحة: ","Bad step: ")+part);
        var lo,hi;
        if(range==="*"){lo=min;hi=max;}
        else if(range.indexOf("-")>-1){
          var ab=range.split("-");
          lo=val(ab[0]);hi=val(ab[1]);
        }else{lo=hi=val(range);if(stepParts[1])hi=max;}
        function val(x){
          x=String(x).toUpperCase();
          if(names&&names[x]!=null)return names[x];
          var n=parseInt(x,10);
          if(isNaN(n))throw new Error(B("قيمة غير صالحة: ","Bad value: ")+x);
          return n;
        }
        if(lo<min||hi>max||lo>hi)
          throw new Error(B("قيمة خارج النطاق: ","Out of range: ")+part+" ("+min+"–"+max+")");
        for(var i=lo;i<=hi;i+=step)set[i]=true;
      });
      return set;
    }
    function describe(field,label){
      if(field==="*")return B("كل ","every ")+label;
      if(/^\*\/(\d+)$/.test(field))
        return B("كل ","every ")+RegExp.$1+" "+label;
      return label+": "+field;
    }
    function run(){
      try{
        var parts=F(ws,"expr").value.trim().split(/\s+/);
        if(parts.length!==5)
          throw new Error(B("التعبير يجب أن يكون 5 حقول","Expression must have 5 fields"));
        var mins=parseField(parts[0],0,59),hours=parseField(parts[1],0,23),
            dom=parseField(parts[2],1,31),months=parseField(parts[3],1,12,MONTHS),
            dow=parseField(parts[4],0,7,DAYS);
        if(dow[7]){dow[0]=true;delete dow[7];}
        var labels=B(
          ["دقيقة","ساعة","يوم من الشهر","شهر","يوم من الأسبوع"],
          ["minute","hour","day of month","month","day of week"]);
        var explain=parts.map(function(p,i){return describe(p,labels[i]);}).join(" · ");
        var next=[],cursor=new Date();
        cursor.setSeconds(0,0);cursor.setMinutes(cursor.getMinutes()+1);
        var limit=366*24*60;
        for(var i=0;i<limit&&next.length<5;i++){
          var domOk=!!dom[cursor.getDate()],dowOk=!!dow[cursor.getDay()];
          var dayOk=(parts[2]!=="*"&&parts[4]!=="*")?(domOk||dowOk):(domOk&&dowOk);
          if(mins[cursor.getMinutes()]&&hours[cursor.getHours()]
             &&months[cursor.getMonth()+1]&&dayOk)
            next.push(new Date(cursor));
          cursor.setMinutes(cursor.getMinutes()+1);
        }
        showMsg(ws,"","");
        $("#cron-out",ws).innerHTML=
          '<div class="out-box" style="font-family:var(--font);direction:inherit;text-align:start">'+esc(explain)+'</div>'
          +'<label class="flabel" style="margin-top:16px">'+B("المواعيد الخمسة القادمة (توقيت جهازك)","Next five runs (your device time)")+'</label>'
          +'<div class="file-list">'+(next.length?next.map(function(d){
              return '<div class="file-item"><b>'+esc(d.toLocaleString(state.lang==="ar"?"ar":"en",
                {weekday:"long",year:"numeric",month:"short",day:"numeric",hour:"2-digit",minute:"2-digit"}))+'</b></div>';
            }).join(""):'<div class="file-item"><b>'+B("لا موعد خلال سنة","No run within a year")+'</b></div>')
          +'</div>';
      }catch(e){showMsg(ws,String(e&&e.message||e),"err");}
    }
    onAct(ws,"go",run);
    run();
  }
};
IMPL["mime"]={
  html:function(s){
    return textHTML(s,"q",B("ابحث بامتداد أو نوع (مثال: png أو image)","Search by extension or type (e.g. png or image)"),"",true)
      +'<div class="kv" id="mime-out" style="margin-top:16px"></div>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    var TYPES={html:"text/html",css:"text/css",js:"text/javascript",json:"application/json",
      xml:"application/xml",txt:"text/plain",md:"text/markdown",csv:"text/csv",
      png:"image/png",jpg:"image/jpeg",jpeg:"image/jpeg",gif:"image/gif",webp:"image/webp",
      svg:"image/svg+xml",ico:"image/x-icon",bmp:"image/bmp",avif:"image/avif",
      pdf:"application/pdf",zip:"application/zip",gz:"application/gzip",tar:"application/x-tar",
      rar:"application/vnd.rar","7z":"application/x-7z-compressed",
      mp3:"audio/mpeg",wav:"audio/wav",ogg:"audio/ogg",m4a:"audio/mp4",
      mp4:"video/mp4",webm:"video/webm",mov:"video/quicktime",avi:"video/x-msvideo",
      doc:"application/msword",
      docx:"application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      xls:"application/vnd.ms-excel",
      xlsx:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      pptx:"application/vnd.openxmlformats-officedocument.presentationml.presentation",
      woff:"font/woff",woff2:"font/woff2",ttf:"font/ttf",otf:"font/otf",
      wasm:"application/wasm",apk:"application/vnd.android.package-archive",
      exe:"application/octet-stream",bin:"application/octet-stream"};
    function render(){
      var q=F(ws,"q").value.trim().toLowerCase().replace(/^\./,"");
      var keys=Object.keys(TYPES).filter(function(k){
        return !q||k.indexOf(q)>-1||TYPES[k].indexOf(q)>-1;
      }).sort();
      $("#mime-out",ws).innerHTML=keys.length?keys.map(function(k){
        return '<button type="button" data-copy="'+esc(TYPES[k])+'"><span class="k">.'+esc(k)
          +'</span><span class="v">'+esc(TYPES[k])+'</span></button>';
      }).join(""):'<p class="note">'+B("لا نتيجة — جرّب امتداداً آخر","No match — try another extension")+'</p>';
      kvCopyBind(ws);
    }
    F(ws,"q").addEventListener("input",render);render();
  }
};


/* ================= Batch 2: Developer ================= */
IMPL["http-status"]={
  html:function(s){
    return textHTML(s,"q",B("ابحث برقم أو كلمة (مثال: 404 أو redirect)","Search by number or word (e.g. 404 or redirect)"),"",true)
      +'<div class="kv" id="http-out" style="margin-top:16px"></div>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    var CODES=[
      [100,"Continue","تابع الإرسال"],[101,"Switching Protocols","تبديل البروتوكول"],
      [200,"OK","نجح الطلب"],[201,"Created","تم إنشاء المورد"],[202,"Accepted","قُبل الطلب للمعالجة"],
      [204,"No Content","نجح بلا محتوى"],[206,"Partial Content","محتوى جزئي"],
      [301,"Moved Permanently","انتقل نهائياً"],[302,"Found","تحويل مؤقت"],
      [304,"Not Modified","لم يتغير منذ آخر مرة"],[307,"Temporary Redirect","تحويل مؤقت يحفظ الطريقة"],
      [308,"Permanent Redirect","تحويل دائم يحفظ الطريقة"],
      [400,"Bad Request","طلب غير صالح"],[401,"Unauthorized","يلزم تسجيل الدخول"],
      [403,"Forbidden","ممنوع الوصول"],[404,"Not Found","المورد غير موجود"],
      [405,"Method Not Allowed","الطريقة غير مسموحة"],[408,"Request Timeout","انتهت مهلة الطلب"],
      [409,"Conflict","تعارض مع الحالة الحالية"],[410,"Gone","حُذف نهائياً"],
      [413,"Payload Too Large","الحمولة كبيرة جداً"],[415,"Unsupported Media Type","نوع وسائط غير مدعوم"],
      [422,"Unprocessable Entity","بيانات غير قابلة للمعالجة"],[429,"Too Many Requests","طلبات كثيرة — هدّئ السرعة"],
      [500,"Internal Server Error","خطأ داخلي في الخادم"],[501,"Not Implemented","غير منفّذ"],
      [502,"Bad Gateway","بوابة سيئة"],[503,"Service Unavailable","الخدمة غير متاحة مؤقتاً"],
      [504,"Gateway Timeout","انتهت مهلة البوابة"]
    ];
    function render(){
      var q=F(ws,"q").value.trim().toLowerCase();
      var rows=CODES.filter(function(c){
        return !q||String(c[0]).indexOf(q)>-1||c[1].toLowerCase().indexOf(q)>-1||c[2].indexOf(q)>-1;
      });
      $("#http-out",ws).innerHTML=rows.length?rows.map(function(c){
        var label=state.lang==="ar"?c[2]:c[1];
        var sub=state.lang==="ar"?c[1]:c[2];
        return '<button type="button" data-copy="'+c[0]+" "+esc(c[1])+'"><span class="k">'+c[0]
          +'</span><span class="v" style="font-family:var(--font)">'+esc(label)
          +' <span style="color:var(--muted)">· '+esc(sub)+'</span></span></button>';
      }).join(""):'<p class="note">'+B("لا كود يطابق بحثك","No code matches your search")+'</p>';
      kvCopyBind(ws);
    }
    F(ws,"q").addEventListener("input",render);render();
  }
};
IMPL["css-format"]=ioTool({
  monoIn:true,monoOut:true,
  ph:".card { color: #4f46e5; padding: 16px; }",
  buttons:[
    ["beautify",B("نسّق","Beautify"),true,function(v){
      var depth=0,out=[];
      v.replace(/\/\*[\s\S]*?\*\//g,"").split(/([{};])/).forEach(function(tok){
        tok=tok.trim();if(!tok)return;
        if(tok==="{"){out.push(" {");depth++;}
        else if(tok==="}"){depth=Math.max(0,depth-1);out.push("\n"+"  ".repeat(depth)+"}");}
        else if(tok===";")out.push(";");
        else out.push("\n"+"  ".repeat(depth)+tok.replace(/\s*:\s*/,": ").replace(/\s+/g," "));
      });
      return out.join("").replace(/^\n+/,"").trim();
    }],
    ["minify",B("صغّر","Minify"),false,function(v){
      var min=v.replace(/\/\*[\s\S]*?\*\//g,"")
        .replace(/\s+/g," ")
        .replace(/\s*([{}:;,>~+])\s*/g,"$1")
        .replace(/;}/g,"}").trim();
      return {out:min,msg:fmtSize(new Blob([v]).size)+" → "+fmtSize(new Blob([min]).size)};
    }]
  ],
  download:"utilix.css"
});
IMPL["html-format"]=ioTool({
  monoIn:true,monoOut:true,
  ph:"<div><h1>Hello</h1><p>World</p></div>",
  buttons:[
    ["beautify",B("نسّق","Beautify"),true,function(v){
      var VOID={area:1,base:1,br:1,col:1,embed:1,hr:1,img:1,input:1,link:1,meta:1,source:1,track:1,wbr:1};
      var tokens=v.replace(/>\s+</g,"><").split(/(<[^>]+>)/).filter(function(x){return x.trim();});
      var depth=0,out=[];
      tokens.forEach(function(tok){
        if(tok.charAt(0)!=="<"){out.push("  ".repeat(depth)+tok.trim());return;}
        var m=/^<\s*(\/?)\s*([a-zA-Z][\w-]*)/.exec(tok);
        if(!m){out.push("  ".repeat(depth)+tok);return;}
        var closing=m[1]==="/",name=m[2].toLowerCase();
        var selfClose=/\/>$/.test(tok)||VOID[name];
        if(closing)depth=Math.max(0,depth-1);
        out.push("  ".repeat(depth)+tok);
        if(!closing&&!selfClose)depth++;
      });
      return out.join("\n");
    }],
    ["minify",B("صغّر","Minify"),false,function(v){
      var min=v.replace(/<!--[\s\S]*?-->/g,"")
        .replace(/>\s+</g,"><").replace(/\s{2,}/g," ").trim();
      return {out:min,msg:fmtSize(new Blob([v]).size)+" → "+fmtSize(new Blob([min]).size)};
    }]
  ],
  download:"utilix.html"
});
IMPL["json-diff"]={
  html:function(s){
    return '<div class="ws-grid">'
      +taHTML(s,"text",B("JSON الأول","First JSON"),true,'{"name":"Utilix","tools":68}')
      +taHTML(s,"other",B("JSON الثاني","Second JSON"),true,'{"name":"Utilix","tools":141,"free":true}')
      +'</div><div class="btn-row"><button class="btn primary" data-tact="go">'
      +B("قارن","Compare")+'</button><span class="note" id="jd-note"></span></div>'
      +'<div id="jd-out" style="margin-top:14px"></div>'+msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function flatten(value,path,out){
      if(value&&typeof value==="object"){
        var keys=Object.keys(value);
        if(!keys.length)out[path]=Array.isArray(value)?"[]":"{}";
        keys.forEach(function(k){
          flatten(value[k],path?path+"."+k:k,out);
        });
      }else out[path]=JSON.stringify(value);
      return out;
    }
    onAct(ws,"go",function(){
      var a,b;
      try{a=JSON.parse(F(ws,"text").value);}
      catch(e){showMsg(ws,B("الأول غير صالح: ","First is invalid: ")+e.message,"err");return;}
      try{b=JSON.parse(F(ws,"other").value);}
      catch(e){showMsg(ws,B("الثاني غير صالح: ","Second is invalid: ")+e.message,"err");return;}
      showMsg(ws,"","");
      var fa=flatten(a,"",{}),fb=flatten(b,"",{});
      var lines=[],added=0,removed=0,changed=0;
      Object.keys(fb).forEach(function(k){
        if(!(k in fa)){lines.push(["diff-add","+ "+k+" = "+fb[k]]);added++;}
        else if(fa[k]!==fb[k]){lines.push(["diff-add","~ "+k+": "+fa[k]+" → "+fb[k]]);changed++;}
      });
      Object.keys(fa).forEach(function(k){
        if(!(k in fb)){lines.push(["diff-del","- "+k+" = "+fa[k]]);removed++;}
      });
      $("#jd-out",ws).innerHTML=lines.length
        ?lines.map(function(l){return '<div class="diff-line '+l[0]+'">'+esc(l[1])+'</div>';}).join("")
        :'<div class="empty"><b>'+B("متطابقان تماماً","Identical")+'</b>'
          +B("لا فرق بين الكائنين.","There is no difference between the two.")+'</div>';
      $("#jd-note",ws).textContent="+"+added+" / −"+removed+" / ~"+changed;
    });
  }
};
IMPL["query-string"]=ioTool({
  monoIn:true,monoOut:true,
  ph:"https://example.com/search?q=utilix&page=2&lang=ar",
  buttons:[
    ["parse",B("فكّك الرابط","Parse URL"),true,function(v){
      var q=v.trim();
      var qi=q.indexOf("?");
      if(qi>-1)q=q.slice(qi+1);
      q=q.split("#")[0];
      if(!q)throw new Error(B("لا معاملات في هذا الرابط","No parameters in that URL"));
      var params=new URLSearchParams(q),lines=[];
      params.forEach(function(val,key){lines.push(key+" = "+val);});
      return {out:lines.join("\n"),msg:lines.length+" "+B("معامل","parameters")};
    }],
    ["build",B("ابنِ من قائمة","Build from list"),false,function(v){
      var params=new URLSearchParams();
      v.split(/\r?\n/).forEach(function(line){
        var m=/^\s*([^=]+?)\s*=\s*(.*)$/.exec(line);
        if(m)params.append(m[1].trim(),m[2].trim());
      });
      var qs=params.toString();
      if(!qs)throw new Error(B("اكتب أسطراً بصيغة مفتاح = قيمة","Write lines as key = value"));
      return "?"+qs;
    }]
  ]
});
IMPL["user-agent"]={
  html:function(s){
    return taHTML(s,"text","User Agent",true)
      +'<div class="btn-row"><button class="btn primary" data-tact="go">'+B("حلّل","Parse")+'</button>'
      +'<button class="btn" data-tact="mine">'+B("متصفحي الحالي","My current browser")+'</button></div>'
      +'<div class="kv" id="ua-out"></div>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function parse(ua){
      var browser=B("غير معروف","Unknown"),version="";
      var rules=[
        [/Edg\/([\d.]+)/,"Microsoft Edge"],[/OPR\/([\d.]+)/,"Opera"],
        [/SamsungBrowser\/([\d.]+)/,"Samsung Internet"],
        [/Firefox\/([\d.]+)/,"Firefox"],[/Chrome\/([\d.]+)/,"Chrome"],
        [/Version\/([\d.]+).*Safari/,"Safari"],[/MSIE ([\d.]+)/,"Internet Explorer"]
      ];
      for(var i=0;i<rules.length;i++){
        var m=rules[i][0].exec(ua);
        if(m){browser=rules[i][1];version=m[1];break;}
      }
      var os=B("غير معروف","Unknown");
      if(/Windows NT 10/.test(ua))os="Windows 10/11";
      else if(/Windows/.test(ua))os="Windows";
      else if(/Android ([\d.]+)/.test(ua))os="Android "+RegExp.$1;
      else if(/iPhone|iPad/.test(ua)){
        var im=/OS ([\d_]+)/.exec(ua);
        os="iOS"+(im?" "+im[1].replace(/_/g,"."):"");
      }
      else if(/Mac OS X ([\d_]+)/.test(ua))os="macOS "+RegExp.$1.replace(/_/g,".");
      else if(/Linux/.test(ua))os="Linux";
      var device=/iPad|Tablet/i.test(ua)?B("لوحي","Tablet")
        :/Mobi|Android|iPhone/i.test(ua)?B("هاتف","Phone"):B("حاسوب","Desktop");
      var engine=/AppleWebKit/.test(ua)?(/Chrome|Edg|OPR/.test(ua)?"Blink":"WebKit")
        :/Gecko\//.test(ua)?"Gecko":"—";
      return [
        [B("المتصفح","Browser"),browser+(version?" "+version:"")],
        [B("نظام التشغيل","Operating system"),os],
        [B("الجهاز","Device"),device],
        [B("المحرك","Engine"),engine]
      ];
    }
    function run(){
      var ua=F(ws,"text").value.trim();
      if(!ua){$("#ua-out",ws).innerHTML="";return;}
      $("#ua-out",ws).innerHTML=parse(ua).map(function(r){
        return '<button type="button" data-copy="'+esc(r[1])+'"><span class="k">'+esc(r[0])+'</span><span class="v" style="font-family:var(--font)">'+esc(r[1])+'</span></button>';
      }).join("");
      kvCopyBind(ws);
    }
    onAct(ws,"go",run);
    onAct(ws,"mine",function(){
      F(ws,"text").value=navigator.userAgent;s.text=navigator.userAgent;run();
    });
    if(!F(ws,"text").value){F(ws,"text").value=navigator.userAgent;s.text=navigator.userAgent;}
    run();
  }
};
IMPL["chmod"]={
  html:function(s){
    var groups=[[B("المالك","Owner"),"u"],[B("المجموعة","Group"),"g"],[B("الآخرون","Others"),"o"]];
    var perms=[["r",B("قراءة","Read")],["w",B("كتابة","Write")],["x",B("تنفيذ","Execute")]];
    return '<div class="check-grid">'
      +groups.map(function(g){
          return '<div class="check-col"><b>'+g[0]+'</b>'
            +perms.map(function(p){
                var key=g[1]+p[0];
                return '<label class="opt"><input type="checkbox" data-perm="'+key+'">'
                  +p[0]+" — "+p[1]+'</label>';
              }).join("")
            +'</div>';
        }).join("")
      +'</div>'
      +tilesHTML([["ch-octal",B("الرقم","Octal")],["ch-sym",B("الرمزي","Symbolic")],
        ["ch-cmd",B("الأمر","Command")]],"c3")
      +'<div class="btn-row">'
      +[755,644,777,600,700].map(function(n){
          return '<button class="chip" data-preset="'+n+'">'+n+'</button>';
        }).join("")
      +'<button class="btn" data-tact="copy-cmd">'+ICONS.copy+B("نسخ الأمر","Copy command")+'</button></div>';
  },
  bind:function(s,ws){
    var ORDER=["ur","uw","ux","gr","gw","gx","or","ow","ox"];
    var VALS={r:4,w:2,x:1};
    function update(){
      var digits=[],sym="";
      ["u","g","o"].forEach(function(g){
        var d=0;
        ["r","w","x"].forEach(function(p){
          var on=ws.querySelector('[data-perm="'+g+p+'"]').checked;
          if(on)d+=VALS[p];
          sym+=on?p:"-";
        });
        digits.push(d);
      });
      var octal=digits.join("");
      s.octal=octal;
      setTile(ws,"ch-octal",octal);
      setTile(ws,"ch-sym",sym);
      setTile(ws,"ch-cmd","chmod "+octal+" file");
    }
    function setOctal(n){
      String(n).split("").forEach(function(digit,gi){
        var d=parseInt(digit,10),g=["u","g","o"][gi];
        ws.querySelector('[data-perm="'+g+'r"]').checked=!!(d&4);
        ws.querySelector('[data-perm="'+g+'w"]').checked=!!(d&2);
        ws.querySelector('[data-perm="'+g+'x"]').checked=!!(d&1);
      });
      update();
    }
    $all("[data-perm]",ws).forEach(function(cb){
      cb.addEventListener("change",update);
    });
    $all("[data-preset]",ws).forEach(function(b){
      b.addEventListener("click",function(){setOctal(b.getAttribute("data-preset"));});
    });
    onAct(ws,"copy-cmd",function(){copyText("chmod "+(s.octal||"755")+" file");});
    setOctal(755);
  }
};
IMPL["gitignore"]={
  html:function(s){
    var names=["Node","Python","Java","Android","Flutter","React / Next.js","VS Code","macOS","Windows","Docker"];
    return '<label class="flabel">'+B("اختر مكونات مشروعك","Pick your stack")+'</label>'
      +'<div class="opt-row">'
      +names.map(function(n,i){
          return optHTML(s,"tpl"+i,n,i===0||i===6);
        }).join("")
      +'</div>'
      +'<div style="margin-top:16px">'+taHTML(s,"out",".gitignore",true)+'</div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="gen">'+B("ولّد الملف","Generate")+'</button>'
      +'<button class="btn" data-tact="copy-out">'+ICONS.copy+t("copy")+'</button>'
      +'<button class="btn" data-tact="dl">'+ICONS.download+B("تنزيل .gitignore","Download .gitignore")+'</button></div>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    var TEMPLATES=[
      ["Node","node_modules/\nnpm-debug.log*\nyarn-error.log*\n.env\n.env.local\ndist/\nbuild/\ncoverage/"],
      ["Python","__pycache__/\n*.py[cod]\n.venv/\nvenv/\n.env\n.pytest_cache/\n*.egg-info/"],
      ["Java","*.class\ntarget/\n*.jar\n*.war\n.gradle/\nbuild/"],
      ["Android","*.iml\n.gradle/\n/local.properties\n/build/\n/captures/\n.externalNativeBuild/\n.cxx/"],
      ["Flutter",".dart_tool/\n.packages\nbuild/\n.flutter-plugins*\n.pub-cache/\n*.iml"],
      ["React / Next.js","node_modules/\n.next/\nout/\n.env*.local\n.vercel/\n*.tsbuildinfo"],
      ["VS Code",".vscode/*\n!.vscode/extensions.json\n*.code-workspace"],
      ["macOS",".DS_Store\n.AppleDouble\n.LSOverride\n._*\n.Spotlight-V100"],
      ["Windows","Thumbs.db\nehthumbs.db\nDesktop.ini\n$RECYCLE.BIN/"],
      ["Docker","docker-compose.override.yml\n.dockerignore.bak"]
    ];
    function gen(){
      var parts=[];
      TEMPLATES.forEach(function(tpl,i){
        var cb=ws.querySelector('[data-opt="tpl'+i+'"]');
        if(cb&&cb.checked)parts.push("# "+tpl[0]+"\n"+tpl[1]);
      });
      var out=parts.length?parts.join("\n\n")+"\n"
        :B("# اختر مكوناً واحداً على الأقل","# Pick at least one component")+"\n";
      F(ws,"out").value=out;s.out=out;
    }
    $all("[data-opt]",ws).forEach(function(cb){cb.addEventListener("change",gen);});
    onAct(ws,"gen",gen);
    onAct(ws,"copy-out",function(){copyText(F(ws,"out").value);});
    onAct(ws,"dl",function(){downloadText(F(ws,"out").value,".gitignore");});
    gen();
  }
};
IMPL["semver"]={
  html:function(s){
    return '<div class="field-2">'
      +textHTML(s,"a",B("الإصدار الأول","First version"),"1.4.2",true)
      +textHTML(s,"b",B("الإصدار الثاني","Second version"),"2.0.0",true)
      +'</div>'
      +tilesHTML([["sv-cmp",B("المقارنة","Comparison")],
        ["sv-major",B("الكبير التالي","Next major")],
        ["sv-minor",B("الصغير التالي","Next minor")],
        ["sv-patch",B("التصحيحي التالي","Next patch")]])
      +msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function parse(v){
      var m=/^v?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?$/.exec(String(v).trim());
      if(!m)return null;
      return {major:+m[1],minor:+m[2],patch:+m[3],pre:m[4]||""};
    }
    function compare(a,b){
      if(a.major!==b.major)return a.major-b.major;
      if(a.minor!==b.minor)return a.minor-b.minor;
      if(a.patch!==b.patch)return a.patch-b.patch;
      if(!a.pre&&!b.pre)return 0;
      if(!a.pre)return 1;
      if(!b.pre)return -1;
      var pa=a.pre.split("."),pb=b.pre.split(".");
      for(var i=0;i<Math.max(pa.length,pb.length);i++){
        if(pa[i]==null)return -1;
        if(pb[i]==null)return 1;
        var na=/^\d+$/.test(pa[i]),nb=/^\d+$/.test(pb[i]);
        if(na&&nb){if(+pa[i]!==+pb[i])return +pa[i]-+pb[i];}
        else if(na)return -1;
        else if(nb)return 1;
        else if(pa[i]!==pb[i])return pa[i]<pb[i]?-1:1;
      }
      return 0;
    }
    function update(){
      var a=parse(F(ws,"a").value),b=parse(F(ws,"b").value);
      if(!a||!b){
        showMsg(ws,B("صيغة الإصدار: رقم.رقم.رقم مثل 1.4.2","Version format: number.number.number, e.g. 1.4.2"),"err");
        return;
      }
      showMsg(ws,"","");
      var c=compare(a,b);
      setTile(ws,"sv-cmp",c===0?B("متساويان","Equal")
        :c>0?B("الأول أحدث","First is newer"):B("الثاني أحدث","Second is newer"));
      setTile(ws,"sv-major",(a.major+1)+".0.0");
      setTile(ws,"sv-minor",a.major+"."+(a.minor+1)+".0");
      setTile(ws,"sv-patch",a.major+"."+a.minor+"."+(a.patch+1));
    }
    $all("input",ws).forEach(function(el){el.addEventListener("input",update);});
    update();
  }
};

/* ================= Batch 2: Text ================= */
IMPL["word-frequency"]={
  html:function(s){
    return taHTML(s,"text",t("inputText"))
      +'<div class="opt-row">'+optHTML(s,"stop",B("تجاهل الكلمات الشائعة (في، من، the…)","Ignore common words (the, and, في…)"),true)+'</div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="go">'+B("احسب التكرار","Count frequency")+'</button>'
      +'<span class="note" id="wf-note"></span></div>'
      +'<div id="wf-out" style="margin-top:14px"></div>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    var STOP=new Set(("the and for with that this from are was were has have had not but all can her his its one our out you your "
      +"في من إلى على أن إن ما لا لم لن هو هي كان كانت يكون هذا هذه ذلك التي الذي مع عن عند بعد قبل بين غير أكثر أي كل لدى نحو").split(" "));
    onAct(ws,"go",function(){
      var words=(F(ws,"text").value.toLowerCase().match(/[\p{L}\p{N}']+/gu)||[]);
      var counts={};
      words.forEach(function(w){
        if(s.stop!==false&&STOP.has(w))return;
        counts[w]=(counts[w]||0)+1;
      });
      var top=Object.keys(counts).map(function(w){return [w,counts[w]];})
        .sort(function(a,b){return b[1]-a[1]||a[0].localeCompare(b[0]);}).slice(0,30);
      var max=top.length?top[0][1]:1;
      $("#wf-out",ws).innerHTML=top.length?top.map(function(pair){
        return '<div class="bar-row"><span class="bar-word">'+esc(pair[0])+'</span>'
          +'<span class="bar-track"><i style="width:'+Math.round(pair[1]/max*100)+'%"></i></span>'
          +'<b>'+pair[1]+'</b></div>';
      }).join(""):'<p class="note">'+B("اكتب نصاً أولاً","Write some text first")+'</p>';
      $("#wf-note",ws).textContent=words.length+" "+B("كلمة","words")
        +" · "+Object.keys(counts).length+" "+B("كلمة فريدة","unique");
    });
  }
};
var MORSE_MAP={A:".-",B:"-...",C:"-.-.",D:"-..",E:".",F:"..-.",G:"--.",H:"....",I:"..",
  J:".---",K:"-.-",L:".-..",M:"--",N:"-.",O:"---",P:".--.",Q:"--.-",R:".-.",S:"...",
  T:"-",U:"..-",V:"...-",W:".--",X:"-..-",Y:"-.--",Z:"--..",
  "1":".----","2":"..---","3":"...--","4":"....-","5":".....",
  "6":"-....","7":"--...","8":"---..","9":"----.","0":"-----",
  ".":".-.-.-",",":"--..--","?":"..--..","'":".----.","!":"-.-.--","/":"-..-."};
IMPL["morse"]=ioTool({
  monoOut:true,
  ph:"SOS Utilix",
  buttons:[
    ["enc",B("إلى مورس","To Morse"),true,function(v){
      return v.toUpperCase().split(/\s+/).filter(Boolean).map(function(word){
        return Array.from(word).map(function(ch){return MORSE_MAP[ch]||"";})
          .filter(Boolean).join(" ");
      }).filter(Boolean).join("  /  ");
    }],
    ["dec",B("من مورس","From Morse"),false,function(v){
      var rev={};
      Object.keys(MORSE_MAP).forEach(function(k){rev[MORSE_MAP[k]]=k;});
      return v.trim().split(/\s*\/\s*/).map(function(word){
        return word.trim().split(/\s+/).map(function(code){
          return rev[code]||"�";
        }).join("");
      }).join(" ");
    }]
  ]
});
IMPL["caesar"]=ioTool({
  extra:function(s){
    return '<div style="margin-top:16px;max-width:340px">'
      +rangeHTML(s,"shift",B("مقدار الإزاحة","Shift amount"),1,25,3)+'</div>';
  },
  ph:"Hello Utilix",
  buttons:[
    ["enc",B("شفّر","Encode"),true,function(v,s){return caesarShift(v,s.shift||3);}],
    ["dec",B("فك التشفير","Decode"),false,function(v,s){return caesarShift(v,-(s.shift||3));}],
    ["rot13","ROT13",false,function(v){return caesarShift(v,13);}]
  ]
});
function caesarShift(text,shift){
  shift=((shift%26)+26)%26;
  return text.replace(/[A-Za-z]/g,function(ch){
    var base=ch<="Z"?65:97;
    return String.fromCharCode(base+(ch.charCodeAt(0)-base+shift)%26);
  });
}
IMPL["binary-text"]=ioTool({
  monoOut:true,
  buttons:[
    ["enc",B("نص إلى ثنائي","Text to binary"),true,function(v){
      var bytes=new TextEncoder().encode(v);
      return Array.from(bytes).map(function(b){
        return b.toString(2).padStart(8,"0");
      }).join(" ");
    }],
    ["dec",B("ثنائي إلى نص","Binary to text"),false,function(v){
      var groups=v.trim().split(/\s+/).filter(Boolean);
      if(!groups.length||groups.some(function(g){return !/^[01]{1,8}$/.test(g);}))
        throw new Error(B("اكتب مجموعات ثنائية من 8 أرقام مفصولة بمسافات","Enter 8-digit binary groups separated by spaces"));
      var bytes=new Uint8Array(groups.map(function(g){return parseInt(g,2);}));
      return new TextDecoder().decode(bytes);
    }]
  ]
});
IMPL["arabic-clean"]=ioTool({
  extra:function(s){
    return '<div class="opt-row">'
      +optHTML(s,"diac",B("حذف التشكيل","Remove diacritics"),true)
      +optHTML(s,"tatweel",B("حذف التطويل ـــ","Remove tatweel ـــ"),true)
      +optHTML(s,"alef",B("توحيد الهمزات (إ أ آ ← ا)","Normalise alef (إ أ آ → ا)"),false)
      +optHTML(s,"teh",B("التاء المربوطة ← ه","Teh marbuta → ه"),false)
      +optHTML(s,"yeh",B("الألف المقصورة ← ي","Alef maksura → ي"),false)
      +'</div>';
  },
  buttons:[["go",B("نظّف النص","Clean text"),true,function(v,s){
    var out=v;
    if(s.diac!==false)out=out.replace(/[\u064B-\u065F\u0670]/g,"");
    if(s.tatweel!==false)out=out.replace(/\u0640/g,"");
    if(s.alef)out=out.replace(/[إأآٱ]/g,"ا");
    if(s.teh)out=out.replace(/ة/g,"ه");
    if(s.yeh)out=out.replace(/ى/g,"ي");
    return {out:out,msg:B("قبل ","Before ")+v.length+B(" حرف، بعد "," chars, after ")+out.length+B(" حرف"," chars")};
  }]]
});
IMPL["sort-lines"]=ioTool({
  buttons:[
    ["az",B("أبجدي A–Z","Sort A–Z"),true,function(v){
      return v.split(/\r?\n/).sort(function(a,b){
        return a.localeCompare(b,state.lang==="ar"?"ar":"en",{numeric:true});
      }).join("\n");
    }],
    ["za",B("عكسي Z–A","Sort Z–A"),false,function(v){
      return v.split(/\r?\n/).sort(function(a,b){
        return b.localeCompare(a,state.lang==="ar"?"ar":"en",{numeric:true});
      }).join("\n");
    }],
    ["len",B("حسب الطول","By length"),false,function(v){
      return v.split(/\r?\n/).sort(function(a,b){return a.length-b.length;}).join("\n");
    }],
    ["shuffle",B("خلط عشوائي","Shuffle"),false,function(v){
      var lines=v.split(/\r?\n/);
      for(var i=lines.length-1;i>0;i--){
        var j=randBelow(i+1),tmp=lines[i];lines[i]=lines[j];lines[j]=tmp;
      }
      return lines.join("\n");
    }]
  ],
  download:"utilix-sorted.txt"
});
IMPL["text-speech"]={
  html:function(s){
    return taHTML(s,"text",B("النص المراد نطقه","Text to speak"),false,
        B("اكتب نصاً هنا واستمع إليه…","Type text here and hear it spoken…"))
      +'<div class="field-3" style="margin-top:16px">'
      +selectHTML(s,"lang",B("لغة النطق","Speech language"),[
        ["ar-SA",B("العربية","Arabic")],["en-US","English (US)"],
        ["en-GB","English (UK)"],["fr-FR","Français"],["de-DE","Deutsch"],
        ["es-ES","Español"],["tr-TR","Türkçe"]])
      +rangeHTML(s,"rate",B("السرعة","Speed"),50,200,100,"%")
      +rangeHTML(s,"pitch",B("حدة الصوت","Pitch"),50,200,100,"%")
      +'</div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="speak">'+ICONS.play
      +B("انطق","Speak")+'</button>'
      +'<button class="btn" data-tact="stop">'+ICONS.pause+B("إيقاف","Stop")+'</button></div>'
      +msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function stop(){if(window.speechSynthesis)speechSynthesis.cancel();}
    onAct(ws,"speak",function(){
      if(!window.speechSynthesis){
        showMsg(ws,B("متصفحك لا يدعم نطق النص","Your browser does not support speech"),"err");
        return;
      }
      var text=F(ws,"text").value.trim();
      if(!text){showMsg(ws,B("اكتب نصاً أولاً","Write some text first"),"err");return;}
      showMsg(ws,"","");
      stop();
      var utter=new SpeechSynthesisUtterance(text);
      utter.lang=F(ws,"lang").value;s.lang=utter.lang;
      utter.rate=(s.rate||100)/100;
      utter.pitch=(s.pitch||100)/100;
      var voices=speechSynthesis.getVoices();
      var match=voices.filter(function(v){return v.lang===utter.lang;})[0]
        ||voices.filter(function(v){return v.lang.indexOf(utter.lang.slice(0,2))===0;})[0];
      if(match)utter.voice=match;
      speechSynthesis.speak(utter);
    });
    onAct(ws,"stop",stop);
    cleanupFns.push(stop);
  }
};
IMPL["palindrome"]={
  html:function(s){
    return '<div class="field-2">'
      +textHTML(s,"a",B("النص أو الكلمة الأولى","First text or word"),"level")
      +textHTML(s,"b",B("الكلمة الثانية (للجناس)","Second word (for anagram)"),"listen")
      +'</div>'
      +tilesHTML([["pa-pal",B("هل الأول متناظر؟","Is the first a palindrome?")],
        ["pa-ana",B("هل هما جناس؟","Are they anagrams?")],
        ["pa-clean",B("بعد التنظيف","Cleaned form")]],"c3");
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function clean(v){
      return v.toLowerCase().replace(/[\u064B-\u065F\u0670]/g,"")
        .replace(/[^\p{L}\p{N}]/gu,"");
    }
    function update(){
      var a=clean(F(ws,"a").value),b=clean(F(ws,"b").value);
      var rev=Array.from(a).reverse().join("");
      setTile(ws,"pa-pal",!a?"—":a===rev?B("نعم ✓","Yes ✓"):B("لا","No"));
      var sorted=function(x){return Array.from(x).sort().join("");};
      setTile(ws,"pa-ana",!a||!b?"—":sorted(a)===sorted(b)?B("نعم ✓","Yes ✓"):B("لا","No"));
      setTile(ws,"pa-clean",a||"—");
    }
    $all("input",ws).forEach(function(el){el.addEventListener("input",update);});
    update();
  }
};
IMPL["wrap-text"]=ioTool({
  extra:function(s){
    return '<div style="margin-top:16px;max-width:260px">'
      +numHTML(s,"width",B("أقصى عرض للسطر (حرف)","Max line width (chars)"),60,10)+'</div>';
  },
  buttons:[
    ["wrap",B("لفّ النص","Wrap"),true,function(v,s,ws){
      var width=Math.max(10,parseInt(F(ws,"width").value,10)||60);
      return v.split(/\n\s*\n/).map(function(para){
        var words=para.replace(/\s+/g," ").trim().split(" ").filter(Boolean);
        var lines=[],line="";
        words.forEach(function(w){
          if(line&&(line+" "+w).length>width){lines.push(line);line=w;}
          else line=line?line+" "+w:w;
        });
        if(line)lines.push(line);
        return lines.join("\n");
      }).join("\n\n");
    }],
    ["unwrap",B("ادمج الأسطر","Unwrap"),false,function(v){
      return v.split(/\n\s*\n/).map(function(para){
        return para.replace(/\s*\n\s*/g," ").trim();
      }).join("\n\n");
    }]
  ]
});


/* ================= Batch 2: Design ================= */
function luminance(hex){
  var rgb=hexToRgb(hex);if(!rgb)return 0;
  function ch(v){v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4);}
  return 0.2126*ch(rgb.r)+0.7152*ch(rgb.g)+0.0722*ch(rgb.b);
}
IMPL["contrast"]={
  html:function(s){
    return '<div class="field-2">'
      +'<div><label class="flabel" for="f-fg">'+B("لون النص","Text colour")+'</label>'
      +'<input type="color" id="f-fg" value="'+esc(s.fg||"#17171c")+'"></div>'
      +'<div><label class="flabel" for="f-bg">'+B("لون الخلفية","Background colour")+'</label>'
      +'<input type="color" id="f-bg" value="'+esc(s.bg||"#f7f7f2")+'"></div></div>'
      +'<div id="ct-preview" style="margin-top:18px;border-radius:16px;padding:26px;border:1px solid var(--line)">'
      +'<b style="font-size:1.35rem">'+B("نص كبير للمعاينة","Large preview text")+'</b>'
      +'<p style="margin:6px 0 0">'+B("وهذا نص عادي بحجم القراءة اليومي لترى وضوحه الحقيقي.","And this is normal reading-size text so you can judge real clarity.")+'</p></div>'
      +tilesHTML([["ct-ratio",B("نسبة التباين","Contrast ratio")],
        ["ct-aa",B("AA نص عادي","AA normal text")],
        ["ct-aaa",B("AAA نص عادي","AAA normal text")],
        ["ct-large",B("AA نص كبير","AA large text")]]);
  },
  bind:function(s,ws){
    function grade(ok){return ok?B("ناجح ✓","Pass ✓"):B("راسب ✗","Fail ✗");}
    function update(){
      var fg=F(ws,"fg").value,bg=F(ws,"bg").value;
      s.fg=fg;s.bg=bg;
      var l1=luminance(fg),l2=luminance(bg);
      var ratio=(Math.max(l1,l2)+0.05)/(Math.min(l1,l2)+0.05);
      var prev=$("#ct-preview",ws);
      prev.style.background=bg;prev.style.color=fg;
      setTile(ws,"ct-ratio",fmtNum(ratio,2)+" : 1");
      setTile(ws,"ct-aa",grade(ratio>=4.5));
      setTile(ws,"ct-aaa",grade(ratio>=7));
      setTile(ws,"ct-large",grade(ratio>=3));
    }
    $all("input",ws).forEach(function(el){el.addEventListener("input",update);});
    update();
  }
};
IMPL["aspect-ratio"]=calcTool(
  function(s){
    return '<div class="field-3">'
      +numHTML(s,"w",B("العرض","Width"),1920,1)
      +numHTML(s,"h",B("الارتفاع","Height"),1080,1)
      +numHTML(s,"neww",B("عرض جديد","New width"),1280,1)+'</div>';
  },
  [["ar-ratio",B("النسبة المبسطة","Simplified ratio")],
   ["ar-dec",B("النسبة العشرية","Decimal ratio")],
   ["ar-newh",B("الارتفاع الجديد","New height")]],
  function(s,ws){
    var w=numVal(ws,"w"),h=numVal(ws,"h"),nw=numVal(ws,"neww");
    if(!w||!h||w<=0||h<=0)return;
    var g=gcd2(Math.round(w),Math.round(h));
    setTile(ws,"ar-ratio",Math.round(w)/g+" : "+Math.round(h)/g);
    setTile(ws,"ar-dec",fmtNum(w/h,3));
    setTile(ws,"ar-newh",nw?fmtNum(nw*h/w,1):"—");
  }
);
IMPL["color-mix"]={
  html:function(s){
    return '<div class="field-3">'
      +'<div><label class="flabel" for="f-c1">'+B("اللون الأول","First colour")+'</label>'
      +'<input type="color" id="f-c1" value="'+esc(s.c1||"#4f46e5")+'"></div>'
      +'<div><label class="flabel" for="f-c2">'+B("اللون الثاني","Second colour")+'</label>'
      +'<input type="color" id="f-c2" value="'+esc(s.c2||"#f59e0b")+'"></div>'
      +rangeHTML(s,"ratio",B("نسبة الأول","First colour share"),0,100,50,"%")
      +'</div>'
      +'<div class="swatches" id="mix-steps" style="margin-top:18px"></div>'
      +'<p class="note" style="margin-top:10px">'+B("اللون الأوسط هو نتيجتك — اضغط أي لون لنسخه.","The middle colour is your mix — tap any colour to copy.")+'</p>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function mix(c1,c2,f){
      var a=hexToRgb(c1),b=hexToRgb(c2);
      return rgbToHex(a.r*f+b.r*(1-f),a.g*f+b.g*(1-f),a.b*f+b.b*(1-f));
    }
    function update(){
      var c1=F(ws,"c1").value,c2=F(ws,"c2").value;
      s.c1=c1;s.c2=c2;
      var f=(s.ratio==null?50:s.ratio)/100;
      var steps=[1,0.75,f,0.25,0].map(function(x){return mix(c1,c2,x);});
      $("#mix-steps",ws).innerHTML=steps.map(function(c,i){
        return '<button type="button" class="swatch" data-copy="'+c.toUpperCase()
          +'" style="background:'+c+';min-height:'+(i===2?104:76)+'px'
          +(i===2?";outline:3px solid var(--accent);outline-offset:2px":"")+'">'
          +c.toUpperCase()+'</button>';
      }).join("");
      kvCopyBind(ws);
    }
    $all("input",ws).forEach(function(el){el.addEventListener("input",update);});
    update();
  }
};
IMPL["text-shadow"]={
  html:function(s){
    return '<div class="field-2">'
      +rangeHTML(s,"x",B("إزاحة أفقية","Offset X"),-20,20,3,"px")
      +rangeHTML(s,"y",B("إزاحة عمودية","Offset Y"),-20,20,3,"px")
      +rangeHTML(s,"blur",B("التمويه","Blur"),0,40,6,"px")
      +'<div><label class="flabel" for="f-color">'+B("لون الظل","Shadow colour")+'</label>'
      +'<input type="color" id="f-color" value="'+esc(s.color||"#4f46e5")+'"></div></div>'
      +'<div style="text-align:center;padding:34px 0 22px;font-size:2.6rem;font-weight:800" id="ts-preview">Utilix</div>'
      +'<div class="out-box" id="ts-css"></div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="copy-css">'+ICONS.copy+B("نسخ CSS","Copy CSS")+'</button></div>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function update(){
      var color=F(ws,"color").value;s.color=color;
      var value=(s.x==null?3:s.x)+"px "+(s.y==null?3:s.y)+"px "+(s.blur==null?6:s.blur)+"px "+color;
      $("#ts-preview",ws).style.textShadow=value;
      s.css="text-shadow: "+value+";";
      $("#ts-css",ws).textContent=s.css;
    }
    $all("input",ws).forEach(function(el){el.addEventListener("input",update);});
    onAct(ws,"copy-css",function(){copyText(s.css||"");});
    update();
  }
};
IMPL["flexbox"]={
  html:function(s){
    return '<div class="field-3">'
      +selectHTML(s,"dir","flex-direction",[
        ["row","row"],["row-reverse","row-reverse"],["column","column"],["column-reverse","column-reverse"]])
      +selectHTML(s,"justify","justify-content",[
        ["flex-start","flex-start"],["center","center"],["flex-end","flex-end"],
        ["space-between","space-between"],["space-around","space-around"],["space-evenly","space-evenly"]])
      +selectHTML(s,"align","align-items",[
        ["stretch","stretch"],["flex-start","flex-start"],["center","center"],
        ["flex-end","flex-end"],["baseline","baseline"]])
      +selectHTML(s,"wrap","flex-wrap",[["nowrap","nowrap"],["wrap","wrap"]])
      +rangeHTML(s,"gap","gap",0,40,12,"px")
      +'</div>'
      +'<div id="flex-demo" style="margin-top:18px;border:1.5px dashed var(--line);border-radius:16px;padding:14px;min-height:170px;background:var(--bg)">'
      +[1,2,3,4,5].map(function(n){
          return '<div style="background:linear-gradient(135deg,var(--accent),var(--teal));color:#fff;'
            +'font-weight:800;border-radius:12px;padding:14px 20px;text-align:center">'+n+'</div>';
        }).join("")
      +'</div>'
      +'<div class="out-box" id="flex-css" style="white-space:pre-wrap"></div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="copy-css">'+ICONS.copy+B("نسخ CSS","Copy CSS")+'</button></div>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function update(){
      var dir=F(ws,"dir").value,justify=F(ws,"justify").value,
          align=F(ws,"align").value,wrap=F(ws,"wrap").value;
      s.dir=dir;s.justify=justify;s.align=align;s.wrap=wrap;
      var demo=$("#flex-demo",ws);
      demo.style.display="flex";
      demo.style.flexDirection=dir;
      demo.style.justifyContent=justify;
      demo.style.alignItems=align;
      demo.style.flexWrap=wrap;
      demo.style.gap=(s.gap==null?12:s.gap)+"px";
      s.css=".container {\n  display: flex;\n  flex-direction: "+dir
        +";\n  justify-content: "+justify+";\n  align-items: "+align
        +";\n  flex-wrap: "+wrap+";\n  gap: "+(s.gap==null?12:s.gap)+"px;\n}";
      $("#flex-css",ws).textContent=s.css;
    }
    $all("input,select",ws).forEach(function(el){
      el.addEventListener("input",update);el.addEventListener("change",update);
    });
    onAct(ws,"copy-css",function(){copyText(s.css||"");});
    update();
  }
};
IMPL["css-triangle"]={
  html:function(s){
    return '<div class="field-3">'
      +selectHTML(s,"dir",B("الاتجاه","Direction"),[
        ["up",B("لأعلى","Up")],["down",B("لأسفل","Down")],
        ["left",B("لليسار","Left")],["right",B("لليمين","Right")]])
      +rangeHTML(s,"size",B("الحجم","Size"),10,90,40,"px")
      +'<div><label class="flabel" for="f-color">'+B("اللون","Colour")+'</label>'
      +'<input type="color" id="f-color" value="'+esc(s.color||"#4f46e5")+'"></div></div>'
      +'<div style="display:grid;place-items:center;padding:40px 0 28px"><div id="tri-preview"></div></div>'
      +'<div class="out-box" id="tri-css" style="white-space:pre-wrap"></div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="copy-css">'+ICONS.copy+B("نسخ CSS","Copy CSS")+'</button></div>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function update(){
      var dir=F(ws,"dir").value,color=F(ws,"color").value,size=s.size||40;
      s.dir=dir;s.color=color;
      var borders={
        up:"border-left: "+size+"px solid transparent;\n  border-right: "+size+"px solid transparent;\n  border-bottom: "+(size*1.6)+"px solid "+color+";",
        down:"border-left: "+size+"px solid transparent;\n  border-right: "+size+"px solid transparent;\n  border-top: "+(size*1.6)+"px solid "+color+";",
        left:"border-top: "+size+"px solid transparent;\n  border-bottom: "+size+"px solid transparent;\n  border-right: "+(size*1.6)+"px solid "+color+";",
        right:"border-top: "+size+"px solid transparent;\n  border-bottom: "+size+"px solid transparent;\n  border-left: "+(size*1.6)+"px solid "+color+";"
      };
      s.css=".triangle {\n  width: 0;\n  height: 0;\n  "+borders[dir]+"\n}";
      var prev=$("#tri-preview",ws);
      prev.style.cssText="width:0;height:0;"+borders[dir].replace(/\n\s*/g,"");
      $("#tri-css",ws).textContent=s.css;
    }
    $all("input,select",ws).forEach(function(el){
      el.addEventListener("input",update);el.addEventListener("change",update);
    });
    onAct(ws,"copy-css",function(){copyText(s.css||"");});
    update();
  }
};

/* ================= Batch 2: Files ================= */
IMPL["file-base64"]={
  html:function(s){
    return dropHTML("file","*/*")
      +'<div style="margin-top:16px">'+taHTML(s,"out","Base64",true)+'</div>'
      +'<div class="btn-row"><button class="btn" data-tact="copy-out">'+ICONS.copy+t("copy")+'</button>'
      +'<span class="note" id="fb-note"></span></div>'
      +'<hr style="border:0;border-top:1px solid var(--line);margin:26px 0">'
      +'<label class="flabel">'+B("أو أعد بناء ملف من Base64 أعلاه","Or rebuild a file from the Base64 above")+'</label>'
      +'<div class="field-2">'
      +textHTML(s,"name",B("اسم الملف الناتج","Output file name"),"utilix-file.bin",true)
      +textHTML(s,"mime","MIME type","application/octet-stream",true)
      +'</div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="decode">'
      +ICONS.download+B("فكّ ونزّل الملف","Decode & download file")+'</button></div>'
      +msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    bindDrop(ws,function(files){
      var f=files[0];
      f.arrayBuffer().then(function(buf){
        var b64=bytesToBase64(new Uint8Array(buf));
        F(ws,"out").value=b64;s.out=b64;
        $("#fb-note",ws).textContent=f.name+" · "+fmtSize(f.size)
          +" → "+b64.length.toLocaleString("en-US")+" "+B("حرف","chars");
        if(f.type)F(ws,"mime").value=f.type;
      });
    });
    onAct(ws,"copy-out",function(){copyText(F(ws,"out").value);});
    onAct(ws,"decode",function(){
      try{
        var raw=F(ws,"out").value.trim();
        var comma=raw.indexOf(",");
        if(raw.indexOf("data:")===0&&comma>-1)raw=raw.slice(comma+1);
        var bytes=base64ToBytes(raw);
        downloadBlob(new Blob([bytes],{type:F(ws,"mime").value||"application/octet-stream"}),
          F(ws,"name").value.trim()||"utilix-file.bin");
        showMsg(ws,B("تم بناء الملف وتنزيله: ","File rebuilt and downloaded: ")+fmtSize(bytes.length),"ok");
      }catch(e){
        showMsg(ws,B("نص Base64 غير صالح","That Base64 text is not valid"),"err");
      }
    });
  }
};
IMPL["duplicate-files"]={
  html:function(s){
    return dropHTML("file","*/*",true)
      +'<div class="file-list" id="dup-list"></div>'+msgHTML();
  },
  bind:function(s,ws){
    bindDrop(ws,function(files){
      if(files.length<2){
        showMsg(ws,B("اختر ملفين على الأقل للمقارنة","Choose at least two files to compare"),"err");
        return;
      }
      showMsg(ws,B("جارٍ حساب البصمات…","Hashing files…"),"ok");
      var chain=Promise.resolve(),results=[];
      files.forEach(function(f){
        chain=chain.then(function(){return f.arrayBuffer();})
          .then(function(buf){return sha256Hex(buf);})
          .then(function(hex){results.push({file:f,hex:hex});});
      });
      chain.then(function(){
        var groups={};
        results.forEach(function(r){
          if(!groups[r.hex])groups[r.hex]=[];
          groups[r.hex].push(r.file);
        });
        var dupGroups=Object.keys(groups).filter(function(k){return groups[k].length>1;});
        var wasted=0;
        dupGroups.forEach(function(k){
          wasted+=groups[k][0].size*(groups[k].length-1);
        });
        $("#dup-list",ws).innerHTML=dupGroups.length
          ?dupGroups.map(function(k,i){
              return '<div class="file-item" style="display:block"><b>'
                +B("مجموعة مكررة ","Duplicate group ")+(i+1)
                +" · "+fmtSize(groups[k][0].size)+'</b>'
                +groups[k].map(function(f){
                    return '<div style="color:var(--muted)">'+esc(f.name)+'</div>';
                  }).join("")
                +'</div>';
            }).join("")
          :'<div class="empty"><b>'+B("لا ملفات مكررة","No duplicates")+'</b>'
            +B("كل الملفات المختارة مختلفة المحتوى.","Every selected file has unique content.")+'</div>';
        showMsg(ws,results.length+" "+B("ملفاً فُحص","files checked")
          +(dupGroups.length?" · "+dupGroups.length+" "+B("مجموعة مكررة","duplicate groups")
            +" · "+B("حجم ضائع ","wasted ")+fmtSize(wasted):""),"ok");
      }).catch(function(e){
        showMsg(ws,B("تعذّر الفحص: ","Check failed: ")+(e&&e.message||e),"err");
      });
    });
  }
};
IMPL["file-type"]={
  html:function(s){
    return dropHTML("file","*/*")
      +'<div class="kv" id="ft-out"></div>'+msgHTML();
  },
  bind:function(s,ws){
    var SIGS=[
      ["89504e47","PNG image","image/png"],["ffd8ff","JPEG image","image/jpeg"],
      ["47494638","GIF image","image/gif"],["25504446","PDF document","application/pdf"],
      ["504b0304","ZIP archive (or Office/JAR/APK)","application/zip"],
      ["1f8b","GZIP archive","application/gzip"],
      ["52617221","RAR archive","application/vnd.rar"],
      ["377abcaf271c","7-Zip archive","application/x-7z-compressed"],
      ["494433","MP3 audio (ID3)","audio/mpeg"],["fffb","MP3 audio","audio/mpeg"],
      ["52494646","WAV/WebP (RIFF container)","audio/wav"],
      ["4d5a","Windows executable (EXE/DLL)","application/octet-stream"],
      ["7f454c46","Linux ELF executable","application/octet-stream"],
      ["cafebabe","Java class / Mach-O","application/octet-stream"],
      ["0000001866747970","MP4 video","video/mp4"],
      ["0000002066747970","MP4 video","video/mp4"],
      ["1a45dfa3","WebM / Matroska video","video/webm"]
    ];
    bindDrop(ws,function(files){
      var f=files[0];
      f.slice(0,32).arrayBuffer().then(function(buf){
        var bytes=new Uint8Array(buf);
        var hex=Array.from(bytes).map(function(b){
          return b.toString(16).padStart(2,"0");
        }).join("");
        var found=null;
        for(var i=0;i<SIGS.length;i++)
          if(hex.indexOf(SIGS[i][0])===0){found=SIGS[i];break;}
        var headText=new TextDecoder().decode(bytes.slice(0,64)).trim();
        if(!found&&/^<\?xml|^<svg/i.test(headText))found=["","SVG image","image/svg+xml"];
        if(!found&&/^<!doctype html|^<html/i.test(headText))found=["","HTML document","text/html"];
        if(!found&&/^[{[]/.test(headText))found=["","JSON-like text","application/json"];
        var ext=(f.name.split(".").pop()||"").toLowerCase();
        var rows=[
          [B("اسم الملف","File name"),f.name],
          [B("الامتداد","Extension"),"."+ext],
          [B("النوع المعلن","Declared type"),f.type||"—"],
          [B("النوع الحقيقي","True type"),found?found[1]:B("غير معروف من البصمة","Unknown from signature")],
          [B("أول بايتات (hex)","First bytes (hex)"),hex.slice(0,32)],
          [B("الحجم","Size"),fmtSize(f.size)]
        ];
        $("#ft-out",ws).innerHTML=rows.map(function(r){
          return '<button type="button" data-copy="'+esc(r[1])+'"><span class="k">'+esc(r[0])
            +'</span><span class="v">'+esc(r[1])+'</span></button>';
        }).join("");
        kvCopyBind(ws);
        if(found&&f.type&&found[2]!==f.type&&found[2]!=="application/octet-stream")
          showMsg(ws,B("تنبيه: النوع الحقيقي لا يطابق النوع المعلن للملف.",
            "Note: the true type does not match the file's declared type."),"err");
        else showMsg(ws,"","");
      });
    });
  }
};
IMPL["batch-rename"]={
  html:function(s){
    return dropHTML("file","*/*",true)
      +'<div class="field-2" style="margin-top:16px">'
      +textHTML(s,"pattern",B("نمط الاسم — {name} الأصلي، {n} الرقم، {ext} الامتداد",
          "Name pattern — {name} original, {n} number, {ext} extension"),"utilix-{n}.{ext}",true)
      +numHTML(s,"start",B("رقم البداية","Start number"),1,1)
      +'</div>'
      +'<div class="file-list" id="rn-list"></div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="go" disabled id="rn-go">'
      +ICONS.download+B("أعد التسمية ونزّل ZIP","Rename & download ZIP")+'</button></div>'
      +msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    var files=[];
    function newNames(){
      var pattern=F(ws,"pattern").value||"utilix-{n}.{ext}";
      var start=parseInt(F(ws,"start").value,10)||1;
      var used={};
      return files.map(function(f,i){
        var dot=f.name.lastIndexOf(".");
        var base=dot>0?f.name.slice(0,dot):f.name;
        var ext=dot>0?f.name.slice(dot+1):"";
        var name=pattern.replace(/\{name\}/g,base)
          .replace(/\{n\}/g,String(start+i))
          .replace(/\{ext\}/g,ext)
          .replace(/[\\/:*?"<>|]/g,"-").replace(/\.+$/,"");
        if(!name)name="file-"+(start+i);
        var candidate=name,extra=2;
        while(used[candidate]){
          var d=name.lastIndexOf(".");
          candidate=d>0?name.slice(0,d)+"-"+extra+name.slice(d):name+"-"+extra;
          extra++;
        }
        used[candidate]=true;
        return candidate;
      });
    }
    function refresh(){
      var names=newNames();
      $("#rn-list",ws).innerHTML=files.map(function(f,i){
        return '<div class="file-item"><b>'+esc(f.name)+'</b><span>← '+esc(names[i])+'</span></div>';
      }).join("");
      $("#rn-go",ws).disabled=!files.length;
    }
    bindDrop(ws,function(fs){files=files.concat(fs);refresh();});
    ["pattern","start"].forEach(function(k){
      F(ws,k).addEventListener("input",refresh);
    });
    onAct(ws,"go",function(){
      if(!window.JSZip){showMsg(ws,t("libMissing"),"err");return;}
      var zip=new JSZip(),names=newNames();
      files.forEach(function(f,i){zip.file(names[i],f);});
      zip.generateAsync({type:"blob"}).then(function(blob){
        downloadBlob(blob,"utilix-renamed.zip");
        showMsg(ws,B("تمت إعادة تسمية ","Renamed ")+files.length+" "+B("ملفاً وتنزيلها","files"),"ok");
      });
    });
  }
};

/* ================= Batch 2: Utilities ================= */
IMPL["scientific"]={
  html:function(s){
    return textHTML(s,"expr",B("التعبير الرياضي","Expression"),"sqrt(144) + 3^2 * sin(30)",true)
      +'<div class="opt-row">'+optHTML(s,"deg",B("الزوايا بالدرجات","Angles in degrees"),true)+'</div>'
      +'<div class="btn-row" id="sci-keys" dir="ltr" style="justify-content:flex-start">'
      +["7","8","9","/","sqrt(","4","5","6","*","^","1","2","3","-","(",
        "0",".","pi","+ ",")","sin(","cos(","tan(","log(","ln("]
        .map(function(k){
          return '<button class="chip" data-key="'+esc(k.trim())+'">'+esc(k.trim())+'</button>';
        }).join("")
      +'</div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="go">= '+B("احسب","Calculate")+'</button>'
      +'<button class="btn" data-tact="clear">'+ICONS.trash+t("clear")+'</button></div>'
      +'<div class="big-result" id="sci-out" style="text-align:center;padding:14px 0;direction:ltr"></div>'
      +'<div class="file-list" id="sci-history"></div>'+msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    var history=[];
    function tokenize(src){
      var tokens=[],i=0;
      while(i<src.length){
        var ch=src[i];
        if(/\s/.test(ch)){i++;continue;}
        if(/[0-9.]/.test(ch)){
          var num="";
          while(i<src.length&&/[0-9.]/.test(src[i]))num+=src[i++];
          if((num.match(/\./g)||[]).length>1)throw new Error(B("رقم غير صالح: ","Bad number: ")+num);
          tokens.push({t:"num",v:parseFloat(num)});
        }else if(/[a-zA-Z]/.test(ch)){
          var name="";
          while(i<src.length&&/[a-zA-Z]/.test(src[i]))name+=src[i++];
          tokens.push({t:"name",v:name.toLowerCase()});
        }else if("+-*/%^(),".indexOf(ch)>-1){
          tokens.push({t:ch});i++;
        }else throw new Error(B("رمز غير معروف: ","Unknown symbol: ")+ch);
      }
      return tokens;
    }
    function evaluate(src,deg){
      var tokens=tokenize(src),pos=0;
      var FUNCS={
        sin:function(x){return Math.sin(deg?x*Math.PI/180:x);},
        cos:function(x){return Math.cos(deg?x*Math.PI/180:x);},
        tan:function(x){return Math.tan(deg?x*Math.PI/180:x);},
        asin:function(x){var r=Math.asin(x);return deg?r*180/Math.PI:r;},
        acos:function(x){var r=Math.acos(x);return deg?r*180/Math.PI:r;},
        atan:function(x){var r=Math.atan(x);return deg?r*180/Math.PI:r;},
        sqrt:Math.sqrt,log:function(x){return Math.log10(x);},
        ln:function(x){return Math.log(x);},abs:Math.abs,
        round:Math.round,floor:Math.floor,ceil:Math.ceil,exp:Math.exp
      };
      function peek(){return tokens[pos];}
      function parseExpr(){
        var v=parseTerm();
        while(peek()&&(peek().t==="+"||peek().t==="-")){
          var op=tokens[pos++].t,rhs=parseTerm();
          v=op==="+"?v+rhs:v-rhs;
        }
        return v;
      }
      function parseTerm(){
        var v=parseFactor();
        while(true){
          var tk=peek();
          if(tk&&(tk.t==="*"||tk.t==="/"||tk.t==="%")){
            pos++;var rhs=parseFactor();
            v=tk.t==="*"?v*rhs:tk.t==="/"?v/rhs:v%rhs;
          }else if(tk&&(tk.t==="num"||tk.t==="name"||tk.t==="(")){
            v=v*parseFactor();
          }else break;
        }
        return v;
      }
      function parseFactor(){
        var base=parseUnary();
        if(peek()&&peek().t==="^"){
          pos++;
          return Math.pow(base,parseFactor());
        }
        return base;
      }
      function parseUnary(){
        if(peek()&&peek().t==="-"){pos++;return -parseUnary();}
        if(peek()&&peek().t==="+"){pos++;return parseUnary();}
        return parseAtom();
      }
      function parseAtom(){
        var tk=tokens[pos++];
        if(!tk)throw new Error(B("تعبير ناقص","Incomplete expression"));
        if(tk.t==="num")return tk.v;
        if(tk.t==="("){
          var v=parseExpr();
          if(!peek()||peek().t!==")")throw new Error(B("قوس غير مغلق","Unclosed parenthesis"));
          pos++;return v;
        }
        if(tk.t==="name"){
          if(tk.v==="pi")return Math.PI;
          if(tk.v==="e")return Math.E;
          if(FUNCS[tk.v]){
            if(!peek()||peek().t!=="(")
              throw new Error(B("الدالة تحتاج قوساً: ","Function needs parentheses: ")+tk.v);
            pos++;
            var arg=parseExpr();
            if(!peek()||peek().t!==")")throw new Error(B("قوس غير مغلق","Unclosed parenthesis"));
            pos++;
            return FUNCS[tk.v](arg);
          }
          throw new Error(B("اسم غير معروف: ","Unknown name: ")+tk.v);
        }
        throw new Error(B("تعبير غير صالح","Invalid expression"));
      }
      var result=parseExpr();
      if(pos<tokens.length)throw new Error(B("بقايا غير مفهومة في التعبير","Unexpected trailing input"));
      return result;
    }
    function run(){
      var expr=F(ws,"expr").value.trim();
      if(!expr)return;
      try{
        var result=evaluate(expr,s.deg!==false);
        if(!isFinite(result))throw new Error(B("النتيجة غير معرفة (قسمة على صفر؟)","Result is undefined (division by zero?)"));
        var pretty=Math.abs(result-Math.round(result))<1e-12
          ?String(Math.round(result)):String(parseFloat(result.toPrecision(12)));
        $("#sci-out",ws).textContent="= "+pretty;
        showMsg(ws,"","");
        history.unshift(expr+" = "+pretty);
        $("#sci-history",ws).innerHTML=history.slice(0,6).map(function(h){
          return '<div class="file-item"><b style="font-family:var(--mono);direction:ltr">'+esc(h)+'</b></div>';
        }).join("");
      }catch(e){
        $("#sci-out",ws).textContent="";
        showMsg(ws,String(e&&e.message||e),"err");
      }
    }
    onAct(ws,"go",run);
    onAct(ws,"clear",function(){F(ws,"expr").value="";s.expr="";$("#sci-out",ws).textContent="";});
    $all("[data-key]",ws).forEach(function(b){
      b.addEventListener("click",function(){
        var inp=F(ws,"expr");
        inp.value+=b.getAttribute("data-key");
        s.expr=inp.value;inp.focus();
      });
    });
    F(ws,"expr").addEventListener("keydown",function(e){
      if(e.key==="Enter"){e.preventDefault();run();}
    });
    run();
  }
};
IMPL["roman"]={
  html:function(s){
    return '<div class="field-2">'
      +numHTML(s,"num",B("الرقم العادي (1 – 3999)","Ordinary number (1 – 3999)"),2026,1)
      +textHTML(s,"roman",B("الرقم الروماني","Roman numeral"),"MMXXVI",true)
      +'</div>'
      +tilesHTML([["rm-out",B("النتيجة","Result")],
        ["rm-check",B("التحقق","Check")]],"c2")+msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    var TABLE=[[1000,"M"],[900,"CM"],[500,"D"],[400,"CD"],[100,"C"],[90,"XC"],
      [50,"L"],[40,"XL"],[10,"X"],[9,"IX"],[5,"V"],[4,"IV"],[1,"I"]];
    function toRoman(n){
      var out="";
      TABLE.forEach(function(pair){
        while(n>=pair[0]){out+=pair[1];n-=pair[0];}
      });
      return out;
    }
    function fromRoman(str){
      var values={I:1,V:5,X:10,L:50,C:100,D:500,M:1000},total=0;
      str=str.toUpperCase();
      for(var i=0;i<str.length;i++){
        var cur=values[str[i]];
        if(!cur)return null;
        var next=values[str[i+1]]||0;
        total+=cur<next?-cur:cur;
      }
      return total;
    }
    var updating=false;
    function fromNum(){
      if(updating)return;updating=true;
      var n=parseInt(F(ws,"num").value,10);
      if(n>=1&&n<=3999){
        F(ws,"roman").value=toRoman(n);
        setTile(ws,"rm-out",toRoman(n));
        setTile(ws,"rm-check",n+" ✓");
        showMsg(ws,"","");
      }else{
        setTile(ws,"rm-out","—");setTile(ws,"rm-check","—");
        showMsg(ws,B("الرقم يجب أن يكون بين 1 و3999","Number must be between 1 and 3999"),"err");
      }
      updating=false;
    }
    function fromRom(){
      if(updating)return;updating=true;
      var str=F(ws,"roman").value.trim().toUpperCase();
      var n=fromRoman(str);
      if(n&&n>=1&&n<=3999&&toRoman(n)===str){
        F(ws,"num").value=n;
        setTile(ws,"rm-out",String(n));
        setTile(ws,"rm-check",str+" ✓");
        showMsg(ws,"","");
      }else{
        setTile(ws,"rm-out","—");setTile(ws,"rm-check","—");
        if(str)showMsg(ws,B("رقم روماني غير صالح","Invalid Roman numeral"),"err");
      }
      updating=false;
    }
    F(ws,"num").addEventListener("input",fromNum);
    F(ws,"roman").addEventListener("input",fromRom);
    fromNum();
  }
};
IMPL["prime"]={
  html:function(s){
    return '<div class="field-2">'
      +numHTML(s,"num",B("العدد المراد فحصه","Number to check"),97,1)
      +numHTML(s,"limit",B("الأعداد الأولية حتى","Primes up to"),100,1)
      +'</div>'
      +tilesHTML([["pr-is",B("هل هو أولي؟","Is it prime?")],
        ["pr-factors",B("العوامل","Factors")],
        ["pr-next",B("الأولي التالي","Next prime")],
        ["pr-count",B("عدد الأولية حتى الحد","Primes up to limit")]])
      +'<div class="out-box" id="pr-list" style="font-size:.92rem"></div>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function isPrime(n){
      if(n<2)return false;
      for(var i=2;i*i<=n;i++)if(n%i===0)return false;
      return true;
    }
    function update(){
      var n=Math.floor(numVal(ws,"num")||0);
      var limit=Math.min(100000,Math.max(2,Math.floor(numVal(ws,"limit")||100)));
      setTile(ws,"pr-is",n<2?"—":isPrime(n)?B("نعم، أولي ✓","Yes, prime ✓"):B("لا، مركّب","No, composite"));
      var factors=[];
      var rest=n;
      for(var p=2;p*p<=rest;p++){
        while(rest%p===0){factors.push(p);rest/=p;}
      }
      if(rest>1)factors.push(rest);
      setTile(ws,"pr-factors",n<2?"—":factors.join(" × "));
      var next=n+1;
      while(next<n+100000&&!isPrime(next))next++;
      setTile(ws,"pr-next",n<1?"—":String(next));
      var sieve=new Array(limit+1).fill(true);
      sieve[0]=sieve[1]=false;
      for(var i=2;i*i<=limit;i++)if(sieve[i])
        for(var j=i*i;j<=limit;j+=i)sieve[j]=false;
      var primes=[];
      for(i=2;i<=limit;i++)if(sieve[i])primes.push(i);
      setTile(ws,"pr-count",primes.length.toLocaleString("en-US"));
      $("#pr-list",ws).textContent=primes.slice(0,300).join(", ")
        +(primes.length>300?" …":"");
    }
    $all("input",ws).forEach(function(el){el.addEventListener("input",update);});
    update();
  }
};
IMPL["gcd-lcm"]=calcTool(
  function(s){
    return '<div class="field-3">'
      +numHTML(s,"a",B("العدد الأول","First number"),48,1)
      +numHTML(s,"b",B("العدد الثاني","Second number"),36,1)
      +numHTML(s,"c",B("عدد ثالث (اختياري)","Third number (optional)"),"",1)
      +'</div>';
  },
  [["gl-gcd",B("القاسم المشترك الأكبر","GCD")],
   ["gl-lcm",B("المضاعف المشترك الأصغر","LCM")],
   ["gl-frac",B("الكسر الأول/الثاني مبسطاً","First/second simplified")]],
  function(s,ws){
    var a=Math.abs(Math.round(numVal(ws,"a")||0));
    var b=Math.abs(Math.round(numVal(ws,"b")||0));
    var c=numVal(ws,"c");
    if(!a||!b)return;
    var g=gcd2(a,b),l=a/g*b;
    if(c){
      c=Math.abs(Math.round(c));
      g=gcd2(g,c);
      l=l/gcd2(l,c)*c;
    }
    setTile(ws,"gl-gcd",g.toLocaleString("en-US"));
    setTile(ws,"gl-lcm",l.toLocaleString("en-US"));
    var fg=gcd2(a,b);
    setTile(ws,"gl-frac",(a/fg)+" / "+(b/fg));
  }
);
IMPL["fraction"]={
  html:function(s){
    return '<div class="field-3">'
      +numHTML(s,"a",B("بسط الأول","First numerator"),3,1)
      +numHTML(s,"b",B("مقام الأول","First denominator"),4,1)
      +selectHTML(s,"op",B("العملية","Operation"),[
        ["+","+"],["-","−"],["*","×"],["/","÷"]])
      +numHTML(s,"c",B("بسط الثاني","Second numerator"),1,1)
      +numHTML(s,"d",B("مقام الثاني","Second denominator"),2,1)
      +'</div>'
      +tilesHTML([["fr-result",B("النتيجة مبسطة","Simplified result")],
        ["fr-mixed",B("عدد كسري","Mixed number")],
        ["fr-dec",B("عشري","Decimal")]],"c3")+msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function update(){
      var a=numVal(ws,"a"),b=numVal(ws,"b"),c=numVal(ws,"c"),d=numVal(ws,"d");
      var op=F(ws,"op").value;s.op=op;
      if([a,b,c,d].some(function(v){return v==null;}))return;
      if(b===0||d===0||(op==="/"&&c===0)){
        showMsg(ws,B("المقام لا يمكن أن يكون صفراً","Denominator cannot be zero"),"err");
        return;
      }
      showMsg(ws,"","");
      var num,den;
      if(op==="+"){num=a*d+c*b;den=b*d;}
      else if(op==="-"){num=a*d-c*b;den=b*d;}
      else if(op==="*"){num=a*c;den=b*d;}
      else{num=a*d;den=b*c;}
      if(den<0){num=-num;den=-den;}
      var g=gcd2(Math.round(Math.abs(num)),Math.round(Math.abs(den)))||1;
      var sn=Math.round(num)/g,sd=Math.round(den)/g;
      setTile(ws,"fr-result",sd===1?String(sn):sn+" / "+sd);
      var whole=Math.trunc(sn/sd),rem=Math.abs(sn%sd);
      setTile(ws,"fr-mixed",rem===0?String(whole)
        :(whole!==0?whole+" ":"")+(sn<0&&whole===0?"-":"")+rem+" / "+sd);
      setTile(ws,"fr-dec",fmtNum(sn/sd,6));
    }
    $all("input,select",ws).forEach(function(el){
      el.addEventListener("input",update);el.addEventListener("change",update);
    });
    update();
  }
};
IMPL["quadratic"]=calcTool(
  function(s){
    return '<div class="field-3">'
      +numHTML(s,"a","a",1,"0.1")+numHTML(s,"b","b",-5,"0.1")+numHTML(s,"c","c",6,"0.1")
      +'</div><p class="note" style="margin-top:10px">ax² + bx + c = 0</p>';
  },
  [["q-disc",B("المميز Δ","Discriminant Δ")],
   ["q-r1",B("الجذر الأول","First root")],
   ["q-r2",B("الجذر الثاني","Second root")],
   ["q-vertex",B("نقطة الرأس","Vertex")]],
  function(s,ws){
    var a=numVal(ws,"a"),b=numVal(ws,"b"),c=numVal(ws,"c");
    if(a==null||b==null||c==null||a===0){
      setTile(ws,"q-disc","—");
      if(a===0)showMsg(ws,B("قيمة a لا يمكن أن تكون صفراً","a cannot be zero"),"err");
      return;
    }
    showMsg(ws,"","");
    var disc=b*b-4*a*c;
    setTile(ws,"q-disc",fmtNum(disc,4));
    if(disc>=0){
      var sq=Math.sqrt(disc);
      setTile(ws,"q-r1",fmtNum((-b+sq)/(2*a),6));
      setTile(ws,"q-r2",fmtNum((-b-sq)/(2*a),6));
    }else{
      var real=-b/(2*a),imag=Math.sqrt(-disc)/(2*Math.abs(a));
      setTile(ws,"q-r1",fmtNum(real,4)+" + "+fmtNum(imag,4)+"i");
      setTile(ws,"q-r2",fmtNum(real,4)+" − "+fmtNum(imag,4)+"i");
    }
    var vx=-b/(2*a),vy=a*vx*vx+b*vx+c;
    setTile(ws,"q-vertex","("+fmtNum(vx,3)+", "+fmtNum(vy,3)+")");
  }
);
IMPL["timezone"]={
  html:function(s){
    var zones=[
      ["Asia/Damascus",B("دمشق","Damascus")],["Asia/Riyadh",B("الرياض","Riyadh")],
      ["Asia/Dubai",B("دبي","Dubai")],["Africa/Cairo",B("القاهرة","Cairo")],
      ["Europe/Istanbul",B("إسطنبول","Istanbul")],["Europe/Berlin",B("برلين","Berlin")],
      ["Europe/London",B("لندن","London")],["Europe/Paris",B("باريس","Paris")],
      ["America/New_York",B("نيويورك","New York")],["America/Chicago",B("شيكاغو","Chicago")],
      ["America/Los_Angeles",B("لوس أنجلوس","Los Angeles")],
      ["Asia/Tokyo",B("طوكيو","Tokyo")],["Australia/Sydney",B("سيدني","Sydney")],
      ["UTC","UTC"]
    ];
    var now=new Date();
    var local=new Date(now.getTime()-now.getTimezoneOffset()*60000)
      .toISOString().slice(0,16);
    return '<div class="field-3">'
      +'<div><label class="flabel" for="f-when">'+B("الموعد","Date & time")+'</label>'
      +'<input class="ti" type="datetime-local" id="f-when" value="'+esc(s.when||local)+'"></div>'
      +selectHTML(s,"from",B("من مدينة","From city"),zones)
      +selectHTML(s,"to",B("إلى مدينة","To city"),zones)
      +'</div>'
      +'<div class="out-box" id="tz-out" style="font-family:var(--font);font-size:1.15rem;font-weight:700"></div>'
      +msgHTML();
  },
  bind:function(s,ws){
    if(!s.from)F(ws,"from").value="Asia/Damascus";
    if(!s.to)F(ws,"to").value="Europe/Berlin";
    function offsetMs(date,zone){
      var parts=new Intl.DateTimeFormat("en-US",{
        timeZone:zone,year:"numeric",month:"2-digit",day:"2-digit",
        hour:"2-digit",minute:"2-digit",second:"2-digit",hour12:false
      }).formatToParts(date);
      var map={};
      parts.forEach(function(p){map[p.type]=p.value;});
      var asUTC=Date.UTC(+map.year,+map.month-1,+map.day,
        +map.hour%24,+map.minute,+map.second);
      return asUTC-date.getTime();
    }
    function wallToUtc(wall,zone){
      var guess=new Date(wall+"Z");
      var utc=new Date(guess.getTime()-offsetMs(guess,zone));
      utc=new Date(guess.getTime()-offsetMs(utc,zone));
      return utc;
    }
    function update(){
      var when=F(ws,"when").value;
      var from=F(ws,"from").value,to=F(ws,"to").value;
      s.when=when;s.from=from;s.to=to;
      if(!when)return;
      try{
        var utc=wallToUtc(when.length===16?when+":00":when,from);
        var fmt=function(zone){
          return new Intl.DateTimeFormat(state.lang==="ar"?"ar":"en",{
            timeZone:zone,weekday:"long",year:"numeric",month:"short",day:"numeric",
            hour:"2-digit",minute:"2-digit"
          }).format(utc);
        };
        $("#tz-out",ws).textContent=fmt(to);
        showMsg(ws,"UTC: "+utc.toISOString().replace("T"," ").slice(0,16),"ok");
      }catch(e){
        showMsg(ws,B("تعذّر التحويل لهذا الموعد","Could not convert that time"),"err");
      }
    }
    $all("input,select",ws).forEach(function(el){
      el.addEventListener("input",update);el.addEventListener("change",update);
    });
    update();
  }
};
IMPL["date-add"]={
  html:function(s){
    var today=new Date().toISOString().slice(0,10);
    return '<div class="field-3">'
      +'<div><label class="flabel" for="f-date">'+B("التاريخ الأساسي","Base date")+'</label>'
      +'<input class="ti" type="date" id="f-date" value="'+esc(s.date||today)+'"></div>'
      +numHTML(s,"amount",B("المقدار","Amount"),90,1)
      +selectHTML(s,"unit",B("الوحدة","Unit"),[
        ["days",B("يوم","days")],["weeks",B("أسبوع","weeks")],
        ["months",B("شهر","months")],["years",B("سنة","years")]])
      +'</div>'
      +tilesHTML([["da-plus",B("بعد الإضافة","After adding")],
        ["da-minus",B("قبل الطرح","After subtracting")]],"c2");
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function shift(date,amount,unit){
      var d=new Date(date.getFullYear(),date.getMonth(),date.getDate());
      if(unit==="days")d.setDate(d.getDate()+amount);
      else if(unit==="weeks")d.setDate(d.getDate()+amount*7);
      else if(unit==="months")d.setMonth(d.getMonth()+amount);
      else d.setFullYear(d.getFullYear()+amount);
      return d;
    }
    function fmt(d){
      return d.toLocaleDateString(state.lang==="ar"?"ar":"en",
        {weekday:"long",year:"numeric",month:"long",day:"numeric"});
    }
    function update(){
      var val=F(ws,"date").value;
      s.date=val;s.unit=F(ws,"unit").value;
      if(!val)return;
      var base=new Date(val+"T00:00:00");
      var amount=Math.round(numVal(ws,"amount")||0);
      setTile(ws,"da-plus",fmt(shift(base,amount,s.unit)));
      setTile(ws,"da-minus",fmt(shift(base,-amount,s.unit)));
    }
    $all("input,select",ws).forEach(function(el){
      el.addEventListener("input",update);el.addEventListener("change",update);
    });
    update();
  }
};
IMPL["random-number"]={
  html:function(s){
    return '<div class="field-3">'
      +numHTML(s,"min",B("من","From"),1,1)
      +numHTML(s,"max",B("إلى","To"),100,1)
      +numHTML(s,"count",B("كم رقماً","How many"),6,1)
      +'</div>'
      +'<div class="opt-row">'
      +optHTML(s,"unique",B("بدون تكرار","No repeats"),true)
      +optHTML(s,"sorted",B("مرتبة تصاعدياً","Sorted ascending"),false)
      +'</div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="gen">'+ICONS.dice
      +B("ولّد الأرقام","Generate numbers")+'</button>'
      +'<button class="btn" data-tact="copy-out">'+ICONS.copy+t("copy")+'</button></div>'
      +'<div class="big-result" id="rn-out" style="text-align:center;padding:16px 0;direction:ltr"></div>'
      +msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function gen(){
      var min=Math.floor(numVal(ws,"min")||0),max=Math.floor(numVal(ws,"max")||0);
      var count=Math.max(1,Math.min(500,Math.floor(numVal(ws,"count")||1)));
      if(max<min){var tmp=min;min=max;max=tmp;}
      var range=max-min+1;
      if(s.unique!==false&&count>range){
        showMsg(ws,B("النطاق فيه ","Range holds only ")+range
          +B(" رقماً فقط — قلّل العدد أو وسّع النطاق"," numbers — reduce count or widen the range"),"err");
        return;
      }
      showMsg(ws,"","");
      var out=[],seen={};
      while(out.length<count){
        var n=min+randBelow(range);
        if(s.unique!==false&&seen[n])continue;
        seen[n]=true;out.push(n);
      }
      if(s.sorted)out.sort(function(a,b){return a-b;});
      s.result=out.join(", ");
      $("#rn-out",ws).textContent=s.result;
    }
    onAct(ws,"gen",gen);
    onAct(ws,"copy-out",function(){if(s.result)copyText(s.result);});
    gen();
  }
};
IMPL["team-generator"]={
  html:function(s){
    return taHTML(s,"text",B("الأسماء — واحد في كل سطر","Names — one per line"),false,
        B("أحمد\nسارة\nليلى\nعمر\nنور\nكريم","Alex\nSara\nLina\nOmar\nNour\nKarim"))
      +'<div class="field-2" style="margin-top:16px">'
      +numHTML(s,"teams",B("عدد الفرق","Number of teams"),2,1)
      +'<div class="btn-row" style="margin-top:26px"><button class="btn primary" data-tact="go">'
      +ICONS.dice+B("وزّع الفرق","Split into teams")+'</button></div></div>'
      +'<div id="team-out" style="margin-top:16px"></div>'+msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    onAct(ws,"go",function(){
      var names=F(ws,"text").value.split(/\r?\n/)
        .map(function(x){return x.trim();}).filter(Boolean);
      var teamCount=Math.max(1,Math.floor(numVal(ws,"teams")||2));
      if(names.length<teamCount){
        showMsg(ws,B("الأسماء أقل من عدد الفرق","Fewer names than teams"),"err");
        return;
      }
      showMsg(ws,"","");
      for(var i=names.length-1;i>0;i--){
        var j=randBelow(i+1),tmp=names[i];names[i]=names[j];names[j]=tmp;
      }
      var teams=[];
      for(i=0;i<teamCount;i++)teams.push([]);
      names.forEach(function(name,i){teams[i%teamCount].push(name);});
      $("#team-out",ws).innerHTML='<div class="cats" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr))">'
        +teams.map(function(team,i){
            return '<div class="cat-card" style="--c:var(--accent);cursor:default">'
              +'<h3>'+B("الفريق ","Team ")+(i+1)+' · '+team.length+'</h3>'
              +team.map(function(name){
                  return '<p style="color:var(--ink);font-weight:600">'+esc(name)+'</p>';
                }).join("")
              +'</div>';
          }).join("")
        +'</div>';
    });
  }
};
IMPL["pomodoro"]={
  html:function(s){
    return '<div class="field-2">'
      +numHTML(s,"work",B("دقائق التركيز","Focus minutes"),25,1)
      +numHTML(s,"rest",B("دقائق الاستراحة","Break minutes"),5,1)
      +'</div>'
      +'<p style="text-align:center;font-weight:800;font-size:1.1rem;margin:18px 0 0" id="po-phase">'
      +B("وقت التركيز","Focus time")+'</p>'
      +'<div class="big-clock" id="po-display">25:00</div>'
      +'<div class="btn-row" style="justify-content:center">'
      +'<button class="btn primary" data-tact="toggle" id="po-toggle">'+ICONS.play+B("ابدأ","Start")+'</button>'
      +'<button class="btn" data-tact="skip">'+B("تخطَّ المرحلة","Skip phase")+'</button>'
      +'<button class="btn" data-tact="reset">'+ICONS.refresh+B("تصفير","Reset")+'</button></div>'
      +'<p class="note" style="text-align:center" id="po-done"></p>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    var phase="work",remainMs=null,running=false,interval=null,endAt=0,completed=0;
    var display=$("#po-display",ws),toggleBtn=$("#po-toggle",ws),phaseEl=$("#po-phase",ws);
    function phaseMs(){
      var mins=phase==="work"?(numVal(ws,"work")||25):(numVal(ws,"rest")||5);
      return Math.max(1,mins)*60000;
    }
    function fmt(ms){
      var sec=Math.max(0,Math.ceil(ms/1000));
      return String(Math.floor(sec/60)).padStart(2,"0")+":"+String(sec%60).padStart(2,"0");
    }
    function beep(){
      var ctx=getAudio();if(!ctx)return;
      [0,0.3].forEach(function(delay){
        var osc=ctx.createOscillator(),gain=ctx.createGain();
        osc.frequency.value=880;osc.connect(gain);gain.connect(ctx.destination);
        gain.gain.setValueAtTime(0.22,ctx.currentTime+delay);
        gain.gain.exponentialRampToValueAtTime(0.001,ctx.currentTime+delay+0.25);
        osc.start(ctx.currentTime+delay);osc.stop(ctx.currentTime+delay+0.27);
      });
    }
    function setPhase(next){
      phase=next;remainMs=phaseMs();
      phaseEl.textContent=phase==="work"?B("وقت التركيز","Focus time"):B("وقت الاستراحة","Break time");
      display.textContent=fmt(remainMs);
      $("#po-done",ws).textContent=completed
        ?B("جلسات تركيز مكتملة: ","Completed focus sessions: ")+completed:"";
    }
    function tick(){
      remainMs=endAt-Date.now();
      display.textContent=fmt(remainMs);
      if(remainMs<=0){
        beep();
        if(phase==="work")completed++;
        setPhase(phase==="work"?"rest":"work");
        endAt=Date.now()+remainMs;
      }
    }
    function stop(){
      running=false;
      if(interval)clearInterval(interval);
      toggleBtn.innerHTML=ICONS.play+B("ابدأ","Start");
    }
    onAct(ws,"toggle",function(){
      if(running){remainMs=endAt-Date.now();stop();
        toggleBtn.innerHTML=ICONS.play+B("تابع","Resume");return;}
      if(remainMs==null)remainMs=phaseMs();
      getAudio();
      endAt=Date.now()+remainMs;running=true;
      toggleBtn.innerHTML=ICONS.pause+B("إيقاف","Pause");
      interval=setInterval(tick,250);tick();
    });
    onAct(ws,"skip",function(){
      if(phase==="work")completed++;
      setPhase(phase==="work"?"rest":"work");
      if(running)endAt=Date.now()+remainMs;
    });
    onAct(ws,"reset",function(){
      stop();completed=0;setPhase("work");
    });
    ["work","rest"].forEach(function(k){
      F(ws,k).addEventListener("input",function(){
        s[k]=F(ws,k).value;
        if(!running)setPhase(phase);
      });
    });
    setPhase("work");
    cleanupFns.push(stop);
  }
};


/* ================= Batch 2: Business ================= */
IMPL["compound"]=calcTool(
  function(s){
    return '<div class="field-2">'
      +numHTML(s,"principal",B("المبلغ الأساسي","Principal"),10000)
      +numHTML(s,"rate",B("الفائدة السنوية ٪","Annual rate %"),8,"0.1")
      +numHTML(s,"years",B("المدة (سنوات)","Years"),10,1)
      +numHTML(s,"monthly",B("إيداع شهري (اختياري)","Monthly deposit (optional)"),200)
      +'</div>';
  },
  [["cp-final",B("القيمة النهائية","Final value")],
   ["cp-paid",B("مجموع ما دفعت","Total you paid in")],
   ["cp-interest",B("الفائدة المكتسبة","Interest earned")]],
  function(s,ws){
    var p=numVal(ws,"principal"),rate=numVal(ws,"rate"),
        years=numVal(ws,"years"),monthly=numVal(ws,"monthly")||0;
    if(p==null||rate==null||years==null)return;
    var r=rate/100/12,n=Math.round(years*12);
    var fv=r===0?p+monthly*n
      :p*Math.pow(1+r,n)+monthly*(Math.pow(1+r,n)-1)/r;
    var paid=p+monthly*n;
    setTile(ws,"cp-final",fmtNum(fv));
    setTile(ws,"cp-paid",fmtNum(paid));
    setTile(ws,"cp-interest",fmtNum(fv-paid));
  }
);
IMPL["roi"]=calcTool(
  function(s){
    return '<div class="field-3">'
      +numHTML(s,"initial",B("المبلغ المستثمر","Amount invested"),5000)
      +numHTML(s,"final",B("القيمة النهائية","Final value"),6500)
      +numHTML(s,"years",B("المدة (سنوات)","Years"),2,"0.5")
      +'</div>';
  },
  [["roi-total",B("العائد الكلي","Total ROI")],
   ["roi-annual",B("العائد السنوي","Annualised return")],
   ["roi-profit",B("الربح","Profit")]],
  function(s,ws){
    var initial=numVal(ws,"initial"),final=numVal(ws,"final"),years=numVal(ws,"years");
    if(!initial||final==null)return;
    var roi=(final-initial)/initial*100;
    setTile(ws,"roi-total",fmtNum(roi,2)+"%");
    setTile(ws,"roi-annual",years&&final>0
      ?fmtNum((Math.pow(final/initial,1/years)-1)*100,2)+"%":"—");
    setTile(ws,"roi-profit",fmtNum(final-initial));
  }
);
IMPL["break-even"]=calcTool(
  function(s){
    return '<div class="field-3">'
      +numHTML(s,"fixed",B("التكاليف الثابتة","Fixed costs"),12000)
      +numHTML(s,"price",B("سعر بيع الوحدة","Price per unit"),50)
      +numHTML(s,"variable",B("تكلفة الوحدة المتغيرة","Variable cost per unit"),30)
      +'</div>';
  },
  [["be-units",B("وحدات التعادل","Break-even units")],
   ["be-revenue",B("إيراد التعادل","Break-even revenue")],
   ["be-margin",B("هامش مساهمة الوحدة","Contribution per unit")]],
  function(s,ws){
    var fixed=numVal(ws,"fixed"),price=numVal(ws,"price"),variable=numVal(ws,"variable");
    if(fixed==null||price==null||variable==null)return;
    var margin=price-variable;
    setTile(ws,"be-margin",fmtNum(margin));
    if(margin<=0){
      setTile(ws,"be-units","—");setTile(ws,"be-revenue","—");
      showMsg(ws,B("سعر البيع لا يغطي تكلفة الوحدة — لا نقطة تعادل بهذه الأرقام.",
        "Price does not cover unit cost — no break-even at these numbers."),"err");
      return;
    }
    showMsg(ws,"","");
    var units=Math.ceil(fixed/margin);
    setTile(ws,"be-units",units.toLocaleString("en-US"));
    setTile(ws,"be-revenue",fmtNum(units*price));
  }
);
IMPL["invoice"]={
  html:function(s){
    var today=new Date().toISOString().slice(0,10);
    return '<div class="field-3">'
      +textHTML(s,"from",B("من (اسمك أو شركتك)","From (you or your business)"),"Utilix Studio")
      +textHTML(s,"to",B("إلى (العميل)","To (client)"))
      +textHTML(s,"number",B("رقم الفاتورة","Invoice number"),"INV-001",true)
      +'<div><label class="flabel" for="f-date">'+B("التاريخ","Date")+'</label>'
      +'<input class="ti" type="date" id="f-date" value="'+esc(s.date||today)+'"></div>'
      +textHTML(s,"currency",B("العملة","Currency"),"$")
      +numHTML(s,"tax",B("الضريبة ٪","Tax %"),0,"0.5")
      +'</div>'
      +'<div style="margin-top:16px">'+taHTML(s,"items",
        B("البنود — سطر لكل بند: الوصف | الكمية | السعر","Items — one per line: description | qty | price"),
        false,B("تصميم واجهة | 1 | 500\nاستضافة شهرية | 3 | 20","UI design | 1 | 500\nMonthly hosting | 3 | 20"))
      +'</div>'
      +'<div class="field-2" style="margin-top:14px">'
      +numHTML(s,"discount",B("الخصم ٪","Discount %"),0,"0.5")
      +'<div class="btn-row" style="margin-top:26px">'
      +'<button class="btn primary" data-tact="dl">'+ICONS.download+B("تنزيل الفاتورة HTML","Download invoice HTML")+'</button>'
      +'<button class="btn" data-tact="copy-sum">'+ICONS.copy+B("نسخ الملخص","Copy summary")+'</button></div></div>'
      +'<div id="inv-preview" style="margin-top:18px"></div>'+msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function parseItems(){
      return F(ws,"items").value.split(/\r?\n/).map(function(line){
        var parts=line.split("|").map(function(x){return x.trim();});
        if(!parts[0])return null;
        var qty=parseFloat(parts[1])||1,price=parseFloat(parts[2])||0;
        return {name:parts[0],qty:qty,price:price,total:qty*price};
      }).filter(Boolean);
    }
    function totals(){
      var items=parseItems();
      var subtotal=items.reduce(function(sum,i){return sum+i.total;},0);
      var discount=subtotal*(numVal(ws,"discount")||0)/100;
      var taxed=subtotal-discount;
      var tax=taxed*(numVal(ws,"tax")||0)/100;
      return {items:items,subtotal:subtotal,discount:discount,tax:tax,total:taxed+tax};
    }
    function money(n){return fmtNum(n,2)+" "+(F(ws,"currency").value||"");}
    function render(){
      s.date=F(ws,"date").value;
      var t=totals();
      $("#inv-preview",ws).innerHTML=
        '<div class="invoice-preview">'
        +'<div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px">'
        +'<div><b style="font-size:1.3rem">'+esc(F(ws,"from").value||"Utilix")+'</b>'
        +'<div style="color:var(--muted)">'+B("إلى: ","To: ")+esc(F(ws,"to").value||"—")+'</div></div>'
        +'<div style="text-align:end"><b>'+B("فاتورة ","Invoice ")+esc(F(ws,"number").value)+'</b>'
        +'<div style="color:var(--muted)">'+esc(F(ws,"date").value)+'</div></div></div>'
        +'<div class="table-wrap" style="margin-top:16px"><table class="data-table"><thead><tr>'
        +'<th>'+B("الوصف","Description")+'</th><th>'+B("الكمية","Qty")+'</th>'
        +'<th>'+B("السعر","Price")+'</th><th>'+B("المجموع","Total")+'</th></tr></thead><tbody>'
        +(t.items.length?t.items.map(function(i){
            return "<tr><td data-label=\""+B("الوصف","Description")+"\">"+esc(i.name)
              +"</td><td data-label=\""+B("الكمية","Qty")+"\">"+fmtNum(i.qty)
              +"</td><td data-label=\""+B("السعر","Price")+"\">"+money(i.price)
              +"</td><td data-label=\""+B("المجموع","Total")+"\">"+money(i.total)+"</td></tr>";
          }).join("")
          :'<tr><td colspan="4">'+B("أضف بنوداً أعلاه","Add items above")+'</td></tr>')
        +'</tbody></table></div>'
        +'<div style="text-align:end;margin-top:14px;line-height:1.9">'
        +B("المجموع الفرعي: ","Subtotal: ")+money(t.subtotal)+"<br>"
        +(t.discount?B("الخصم: −","Discount: −")+money(t.discount)+"<br>":"")
        +(t.tax?B("الضريبة: ","Tax: ")+money(t.tax)+"<br>":"")
        +'<b style="font-size:1.2rem">'+B("الإجمالي: ","Total: ")+money(t.total)+"</b></div></div>";
      return t;
    }
    $all("input,textarea",ws).forEach(function(el){
      el.addEventListener("input",render);
    });
    onAct(ws,"dl",function(){
      var t=render();
      if(!t.items.length){
        showMsg(ws,B("أضف بنداً واحداً على الأقل","Add at least one item"),"err");
        return;
      }
      showMsg(ws,"","");
      var dir=state.lang==="ar"?"rtl":"ltr";
      var rows=t.items.map(function(i){
        return "<tr><td>"+esc(i.name)+"</td><td>"+fmtNum(i.qty)+"</td><td>"
          +money(i.price)+"</td><td>"+money(i.total)+"</td></tr>";
      }).join("");
      var doc="<!doctype html><html lang=\""+state.lang+"\" dir=\""+dir+"\"><head><meta charset=\"utf-8\">"
        +"<title>"+B("فاتورة ","Invoice ")+esc(F(ws,"number").value)+"</title>"
        +"<style>body{font-family:system-ui,sans-serif;max-width:760px;margin:40px auto;padding:0 20px;color:#1a1626}"
        +"table{width:100%;border-collapse:collapse;margin-top:20px}th,td{border-bottom:1px solid #e7e3d9;padding:10px;text-align:start}"
        +".total{text-align:end;margin-top:16px;line-height:1.9}</style></head><body>"
        +"<h1>"+esc(F(ws,"from").value||"Utilix")+"</h1>"
        +"<p>"+B("إلى: ","To: ")+esc(F(ws,"to").value||"—")+"<br>"
        +B("فاتورة ","Invoice ")+esc(F(ws,"number").value)+" · "+esc(F(ws,"date").value)+"</p>"
        +"<table><thead><tr><th>"+B("الوصف","Description")+"</th><th>"+B("الكمية","Qty")
        +"</th><th>"+B("السعر","Price")+"</th><th>"+B("المجموع","Total")+"</th></tr></thead>"
        +"<tbody>"+rows+"</tbody></table>"
        +"<div class=\"total\">"+B("المجموع الفرعي: ","Subtotal: ")+money(t.subtotal)+"<br>"
        +(t.discount?B("الخصم: −","Discount: −")+money(t.discount)+"<br>":"")
        +(t.tax?B("الضريبة: ","Tax: ")+money(t.tax)+"<br>":"")
        +"<b>"+B("الإجمالي: ","Total: ")+money(t.total)+"</b></div></body></html>";
      downloadBlob(new Blob([doc],{type:"text/html;charset=utf-8"}),
        "invoice-"+(F(ws,"number").value||"utilix")+".html");
    });
    onAct(ws,"copy-sum",function(){
      var t=render();
      copyText(B("فاتورة ","Invoice ")+F(ws,"number").value
        +" · "+B("الإجمالي: ","Total: ")+money(t.total));
    });
    render();
  }
};
IMPL["currency-manual"]=calcTool(
  function(s){
    return '<div class="field-3">'
      +numHTML(s,"amount",B("المبلغ","Amount"),100,"0.01")
      +numHTML(s,"rate",B("سعر الصرف الذي تعرفه (1 من الأولى = ؟ من الثانية)",
          "Rate you know (1 of first = ? of second)"),0.92,"0.0001")
      +textHTML(s,"pair",B("العملتان (مثال: USD → EUR)","Currencies (e.g. USD → EUR)"),"USD → EUR",true)
      +'</div><p class="note" style="margin-top:10px">'
      +B("السعر من إدخالك أنت — هذه الأداة لا تجلب أسعاراً حية ولا تدّعي ذلك.",
          "The rate is yours to enter — this tool fetches no live rates and claims none.")
      +'</p>';
  },
  [["cm-forward",B("التحويل المباشر","Forward conversion")],
   ["cm-back",B("التحويل العكسي","Reverse conversion")],
   ["cm-inverse",B("السعر العكسي","Inverse rate")]],
  function(s,ws){
    var amount=numVal(ws,"amount"),rate=numVal(ws,"rate");
    if(amount==null||!rate)return;
    setTile(ws,"cm-forward",fmtNum(amount*rate,4));
    setTile(ws,"cm-back",fmtNum(amount/rate,4));
    setTile(ws,"cm-inverse",fmtNum(1/rate,6));
  }
);
IMPL["freelance-rate"]=calcTool(
  function(s){
    return '<div class="field-2">'
      +numHTML(s,"target",B("الدخل الشهري الصافي المستهدف","Target monthly net income"),2000)
      +numHTML(s,"expenses",B("مصاريف شهرية (أدوات، إنترنت…)","Monthly expenses (tools, internet…)"),150)
      +numHTML(s,"hours",B("ساعات قابلة للفوترة أسبوعياً","Billable hours per week"),25)
      +numHTML(s,"tax",B("احتياطي ضريبة ٪","Tax reserve %"),15)
      +'</div>';
  },
  [["fl-hourly",B("سعر الساعة","Hourly rate")],
   ["fl-daily",B("سعر يوم (8 ساعات)","Day rate (8h)")],
   ["fl-gross",B("الإيراد الشهري المطلوب","Gross monthly needed")]],
  function(s,ws){
    var target=numVal(ws,"target"),expenses=numVal(ws,"expenses")||0,
        hours=numVal(ws,"hours"),tax=numVal(ws,"tax")||0;
    if(target==null||!hours||tax>=100)return;
    var gross=(target+expenses)/(1-tax/100);
    var monthlyHours=hours*52/12;
    var hourly=gross/monthlyHours;
    setTile(ws,"fl-hourly",fmtNum(hourly,2));
    setTile(ws,"fl-daily",fmtNum(hourly*8,2));
    setTile(ws,"fl-gross",fmtNum(gross,2));
  }
);

/* ================= Batch 2: Social ================= */
IMPL["username"]={
  html:function(s){
    return textHTML(s,"name",B("اسمك (بالأحرف الإنجليزية)","Your name (English letters)"),"Abdo Hamdan")
      +'<div class="opt-row">'
      +optHTML(s,"nums",B("إضافة أرقام","Add numbers"),true)
      +optHTML(s,"dots",B("نقاط وشرطات سفلية","Dots & underscores"),true)
      +optHTML(s,"prefix",B("بادئات (the, its, mr…)","Prefixes (the, its, mr…)"),false)
      +'</div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="gen">'+ICONS.refresh
      +B("اقترح أسماء","Suggest usernames")+'</button>'
      +'<span class="note">'+B("اضغط أي اسم لنسخه","Tap any name to copy")+'</span></div>'
      +'<div class="kv" id="un-out" style="margin-top:14px"></div>'+msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function gen(){
      var raw=F(ws,"name").value.toLowerCase()
        .normalize("NFD").replace(/[\u0300-\u036f]/g,"");
      var parts=raw.split(/[^a-z0-9]+/).filter(Boolean);
      if(!parts.length){
        showMsg(ws,B("اكتب الاسم بأحرف إنجليزية — أسماء المستخدمين لا تقبل العربية غالباً",
          "Write the name in English letters — usernames rarely accept Arabic"),"err");
        $("#un-out",ws).innerHTML="";
        return;
      }
      showMsg(ws,"","");
      var first=parts[0],last=parts[1]||"";
      var bases=[first+last,first+"."+last,first+"_"+last,
        (first[0]||"")+last,first+(last[0]||""),last+first,
        first+"."+(last[0]||""),first+"_"+(last[0]||"")]
        .filter(function(x){return x.replace(/[._]/g,"").length>=3;});
      var suffixes=["",".dev","_dev",".io","hq","labs","studio","official","x","pro"];
      var prefixes=s.prefix?["the","its","mr","im","hello"]:[""];
      var out=new Set();
      var guard=0;
      while(out.size<18&&guard++<300){
        var base=bases[randBelow(bases.length)];
        if(s.dots===false)base=base.replace(/[._]/g,"");
        var name=prefixes[randBelow(prefixes.length)]
          +(prefixes.length>1&&s.dots!==false?".":"")+base
          +suffixes[randBelow(suffixes.length)];
        if(s.nums!==false&&Math.random()<0.45)name+=String(10+randBelow(990));
        name=name.replace(/^[._]+|[._]+$/g,"");
        if(name.length>=3&&name.length<=30)out.add(name);
      }
      $("#un-out",ws).innerHTML=Array.from(out).map(function(name){
        return '<button type="button" data-copy="'+esc(name)+'"><span class="k">@</span>'
          +'<span class="v">'+esc(name)+'</span></button>';
      }).join("");
      kvCopyBind(ws);
    }
    onAct(ws,"gen",gen);
    $all("[data-opt]",ws).forEach(function(cb){cb.addEventListener("change",gen);});
    gen();
  }
};
function wifiEscape(str){
  return String(str).replace(/([\\;,:"])/g,"\\$1");
}
IMPL["wifi-qr"]={
  html:function(s){
    return '<div class="field-2">'
      +textHTML(s,"ssid",B("اسم الشبكة (SSID)","Network name (SSID)"))
      +textHTML(s,"pass",B("كلمة المرور","Password"))
      +selectHTML(s,"security",B("نوع الحماية","Security type"),[
        ["WPA","WPA / WPA2 / WPA3"],["WEP","WEP"],["nopass",B("بدون كلمة مرور","No password")]])
      +'<div class="opt-row" style="align-items:end">'
      +optHTML(s,"hidden",B("شبكة مخفية","Hidden network"),false)+'</div>'
      +'</div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="gen">'
      +B("ولّد الرمز","Generate QR")+'</button></div>'
      +'<div id="wifi-area"></div>'+msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    onAct(ws,"gen",function(){
      var ssid=F(ws,"ssid").value.trim();
      if(!ssid){showMsg(ws,B("اكتب اسم الشبكة أولاً","Enter the network name first"),"err");return;}
      var security=F(ws,"security").value;s.security=security;
      var payload="WIFI:T:"+security+";S:"+wifiEscape(ssid)+";";
      if(security!=="nopass")payload+="P:"+wifiEscape(F(ws,"pass").value)+";";
      if(s.hidden)payload+="H:true;";
      payload+=";";
      showMsg(ws,"","");
      qrRender(ws,"wifi-area",payload,"utilix-wifi-qr.png");
    });
  }
};
IMPL["vcard-qr"]={
  html:function(s){
    return '<div class="field-2">'
      +textHTML(s,"name",B("الاسم الكامل","Full name"))
      +textHTML(s,"phone",B("رقم الهاتف","Phone"),"",true)
      +textHTML(s,"email",B("البريد الإلكتروني","Email"),"",true)
      +textHTML(s,"org",B("الجهة / الشركة","Organisation"))
      +textHTML(s,"url",B("الموقع أو الرابط","Website or link"),"",true)
      +textHTML(s,"title",B("المسمى الوظيفي","Job title"))
      +'</div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="gen">'
      +B("ولّد البطاقة والرمز","Generate card & QR")+'</button>'
      +'<button class="btn" data-tact="dl-vcf">'+ICONS.download+B("تنزيل .vcf","Download .vcf")+'</button></div>'
      +'<div id="vcard-area"></div>'+msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function build(){
      var name=F(ws,"name").value.trim();
      if(!name)return null;
      var lines=["BEGIN:VCARD","VERSION:3.0","FN:"+name];
      var phone=F(ws,"phone").value.trim();
      var email=F(ws,"email").value.trim();
      var org=F(ws,"org").value.trim();
      var url=F(ws,"url").value.trim();
      var title=F(ws,"title").value.trim();
      if(phone)lines.push("TEL;TYPE=CELL:"+phone);
      if(email)lines.push("EMAIL:"+email);
      if(org)lines.push("ORG:"+org);
      if(title)lines.push("TITLE:"+title);
      if(url)lines.push("URL:"+url);
      lines.push("END:VCARD");
      return lines.join("\n");
    }
    onAct(ws,"gen",function(){
      var card=build();
      if(!card){showMsg(ws,B("اكتب الاسم أولاً","Enter the name first"),"err");return;}
      showMsg(ws,"","");
      s.card=card;
      qrRender(ws,"vcard-area",card,"utilix-contact-qr.png");
    });
    onAct(ws,"dl-vcf",function(){
      var card=build();
      if(!card){showMsg(ws,B("اكتب الاسم أولاً","Enter the name first"),"err");return;}
      downloadBlob(new Blob([card],{type:"text/vcard;charset=utf-8"}),"utilix-contact.vcf");
    });
  }
};
IMPL["caption"]=ioTool({
  ph:B("الصق كابشن المنشور هنا…","Paste your post caption here…"),
  buttons:[
    ["tidy",B("نظّف واجمع الهاشتاغات","Tidy & gather hashtags"),true,function(v){
      var tags=v.match(/#[\p{L}\p{N}_]+/gu)||[];
      var body=v.replace(/#[\p{L}\p{N}_]+/gu,"")
        .split(/\r?\n/).map(function(l){return l.trim().replace(/\s+/g," ");})
        .join("\n").replace(/\n{3,}/g,"\n\n").trim();
      var uniq=Array.from(new Set(tags));
      var out=body+(uniq.length?"\n\n"+uniq.join(" "):"");
      var mentions=(v.match(/@[\w.]+/g)||[]).length;
      return {out:out,msg:Array.from(out).length+" "+B("حرف","chars")
        +" · "+uniq.length+" "+B("هاشتاغ","hashtags")
        +" · "+mentions+" "+B("إشارة","mentions")};
    }],
    ["tags",B("الهاشتاغات فقط","Hashtags only"),false,function(v){
      var tags=Array.from(new Set(v.match(/#[\p{L}\p{N}_]+/gu)||[]));
      return {out:tags.join(" "),msg:tags.length+" "+B("هاشتاغ","hashtags")};
    }]
  ]
});

/* ================= Batch 2: Security ================= */
IMPL["random-string"]={
  html:function(s){
    return '<div class="field-2">'
      +rangeHTML(s,"len",B("طول السلسلة","String length"),4,64,24)
      +numHTML(s,"count",B("كم سلسلة","How many"),5,1)
      +'</div>'
      +'<div class="opt-row">'
      +optHTML(s,"upper",B("أحرف كبيرة","Uppercase"),true)
      +optHTML(s,"lower",B("أحرف صغيرة","Lowercase"),true)
      +optHTML(s,"nums",B("أرقام","Numbers"),true)
      +optHTML(s,"syms",B("رموز","Symbols"),false)
      +optHTML(s,"hex",B("ست عشري فقط (0-9a-f)","Hex only (0-9a-f)"),false)
      +'</div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="gen">'+ICONS.refresh+t("generate")+'</button>'
      +'<button class="btn" data-tact="copy-all">'+ICONS.copy+B("نسخ الكل","Copy all")+'</button></div>'
      +'<div class="kv" id="rs-out"></div>';
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function gen(){
      var charset="";
      if(s.hex)charset="0123456789abcdef";
      else{
        if(s.upper!==false)charset+="ABCDEFGHJKLMNPQRSTUVWXYZ";
        if(s.lower!==false)charset+="abcdefghijkmnpqrstuvwxyz";
        if(s.nums!==false)charset+="23456789";
        if(s.syms)charset+="!@#$%^&*()-_=+";
      }
      if(!charset)charset="abcdefghijkmnpqrstuvwxyz23456789";
      var len=s.len||24;
      var count=Math.max(1,Math.min(50,Math.floor(numVal(ws,"count")||5)));
      var rows=[];
      for(var i=0;i<count;i++){
        var str="";
        for(var j=0;j<len;j++)str+=charset[randBelow(charset.length)];
        rows.push(str);
      }
      s.rows=rows;
      $("#rs-out",ws).innerHTML=rows.map(function(str,i){
        return '<button type="button" data-copy="'+esc(str)+'"><span class="k">'+(i+1)
          +'</span><span class="v">'+esc(str)+'</span></button>';
      }).join("");
      kvCopyBind(ws);
    }
    F(ws,"len").addEventListener("input",gen);
    F(ws,"count").addEventListener("input",gen);
    $all("[data-opt]",ws).forEach(function(cb){cb.addEventListener("change",gen);});
    onAct(ws,"gen",gen);
    onAct(ws,"copy-all",function(){
      if(s.rows)copyText(s.rows.join("\n"));
    });
    gen();
  }
};
IMPL["aes"]={
  html:function(s){
    return '<div><label class="flabel" for="f-pass">'
      +B("كلمة المرور (لا تغادر جهازك)","Password (never leaves your device)")+'</label>'
      +'<input class="ti" type="password" id="f-pass" autocomplete="off" placeholder="••••••••"></div>'
      +'<div style="margin-top:16px">'+taHTML(s,"text",B("النص","Text"))+'</div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="enc">'+ICONS.shield
      +B("شفّر","Encrypt")+'</button>'
      +'<button class="btn" data-tact="dec">'+B("فك التشفير","Decrypt")+'</button>'
      +'<button class="btn" data-tact="copy-out">'+ICONS.copy+t("copy")+'</button></div>'
      +'<p class="note">'+B("AES-GCM بمفتاح مشتق من كلمة المرور (PBKDF2). احفظ كلمة المرور — بدونها لا يمكن استرجاع النص.",
          "AES-GCM with a password-derived key (PBKDF2). Keep the password — without it the text cannot be recovered.")+'</p>'
      +msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function deriveKey(password,salt){
      return crypto.subtle.importKey("raw",
        new TextEncoder().encode(password),"PBKDF2",false,["deriveKey"])
        .then(function(base){
          return crypto.subtle.deriveKey(
            {name:"PBKDF2",salt:salt,iterations:150000,hash:"SHA-256"},
            base,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);
        });
    }
    function password(){
      var pw=F(ws,"pass").value;
      if(!pw)throw new Error(B("اكتب كلمة مرور أولاً","Enter a password first"));
      if(!window.crypto||!crypto.subtle)
        throw new Error(B("التشفير غير متاح في هذا السياق","Encryption is unavailable in this context"));
      return pw;
    }
    onAct(ws,"enc",function(){
      try{
        var pw=password();
        var text=F(ws,"text").value;
        if(!text)throw new Error(B("اكتب نصاً لتشفيره","Write text to encrypt"));
        var salt=crypto.getRandomValues(new Uint8Array(16));
        var iv=crypto.getRandomValues(new Uint8Array(12));
        deriveKey(pw,salt).then(function(key){
          return crypto.subtle.encrypt({name:"AES-GCM",iv:iv},key,
            new TextEncoder().encode(text));
        }).then(function(cipher){
          var payload=new Uint8Array(16+12+cipher.byteLength);
          payload.set(salt,0);payload.set(iv,16);
          payload.set(new Uint8Array(cipher),28);
          var out="UTILIX1."+bytesToBase64(payload);
          F(ws,"text").value=out;s.text=out;
          showMsg(ws,B("تم التشفير — انسخ النص المشفر واحفظ كلمة المرور","Encrypted — copy the cipher text and keep the password"),"ok");
        }).catch(function(e){showMsg(ws,String(e&&e.message||e),"err");});
      }catch(e){showMsg(ws,String(e&&e.message||e),"err");}
    });
    onAct(ws,"dec",function(){
      try{
        var pw=password();
        var raw=F(ws,"text").value.trim();
        if(raw.indexOf("UTILIX1.")!==0)
          throw new Error(B("هذا النص ليس مشفراً بهذه الأداة","That text was not encrypted with this tool"));
        var payload=base64ToBytes(raw.slice(8));
        if(payload.length<29)throw new Error(B("نص مشفر تالف","Corrupt cipher text"));
        var salt=payload.slice(0,16),iv=payload.slice(16,28),cipher=payload.slice(28);
        deriveKey(pw,salt).then(function(key){
          return crypto.subtle.decrypt({name:"AES-GCM",iv:iv},key,cipher);
        }).then(function(plain){
          var out=new TextDecoder().decode(plain);
          F(ws,"text").value=out;s.text=out;
          showMsg(ws,B("تم فك التشفير","Decrypted"),"ok");
        }).catch(function(){
          showMsg(ws,B("فشل الفك — كلمة المرور خاطئة أو النص تالف","Decryption failed — wrong password or corrupt text"),"err");
        });
      }catch(e){showMsg(ws,String(e&&e.message||e),"err");}
    });
    onAct(ws,"copy-out",function(){copyText(F(ws,"text").value);});
  }
};
IMPL["totp"]={
  html:function(s){
    return '<div class="field-2">'
      +textHTML(s,"secret",B("المفتاح السري (Base32)","Secret key (Base32)"),"",true)
      +selectHTML(s,"digits",B("عدد الأرقام","Digits"),[["6","6"],["8","8"]])
      +'</div>'
      +'<div class="big-clock" id="totp-code">------</div>'
      +'<div class="meter" aria-hidden="true"><i id="totp-meter" style="width:100%"></i></div>'
      +'<p class="note" style="text-align:center" id="totp-note"></p>'
      +'<div class="btn-row" style="justify-content:center">'
      +'<button class="btn" data-tact="copy-code">'+ICONS.copy+B("نسخ الرمز","Copy code")+'</button>'
      +'<button class="btn" data-tact="example">'+B("جرّب مفتاحاً تجريبياً","Try a demo key")+'</button></div>'
      +msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    function base32Decode(str){
      var alphabet="ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
      var clean=str.toUpperCase().replace(/[\s=-]/g,"");
      var bits=0,value=0,out=[];
      for(var i=0;i<clean.length;i++){
        var idx=alphabet.indexOf(clean[i]);
        if(idx===-1)throw new Error(B("المفتاح ليس Base32 صالحاً","Secret is not valid Base32"));
        value=(value<<5)|idx;bits+=5;
        if(bits>=8){out.push((value>>>(bits-8))&255);bits-=8;}
      }
      if(!out.length)throw new Error(B("اكتب المفتاح السري أولاً","Enter the secret key first"));
      return new Uint8Array(out);
    }
    function compute(){
      var secret=F(ws,"secret").value.trim();
      var digits=parseInt(F(ws,"digits").value,10)||6;s.digits=String(digits);
      var period=30;
      var nowSec=Math.floor(Date.now()/1000);
      var remain=period-(nowSec%period);
      $("#totp-meter",ws).style.width=(remain/period*100)+"%";
      $("#totp-note",ws).textContent=secret
        ?B("يتجدد الرمز بعد ","Code refreshes in ")+remain+B(" ثانية","s"):"";
      if(!secret){$("#totp-code",ws).textContent="------";return;}
      var keyBytes;
      try{keyBytes=base32Decode(secret);}
      catch(e){showMsg(ws,String(e.message||e),"err");return;}
      showMsg(ws,"","");
      var counter=Math.floor(nowSec/period);
      var counterBytes=new Uint8Array(8);
      var tmp=counter;
      for(var i=7;i>=0;i--){counterBytes[i]=tmp&255;tmp=Math.floor(tmp/256);}
      crypto.subtle.importKey("raw",keyBytes,
        {name:"HMAC",hash:"SHA-1"},false,["sign"])
        .then(function(key){return crypto.subtle.sign("HMAC",key,counterBytes);})
        .then(function(sig){
          var bytes=new Uint8Array(sig);
          var offset=bytes[bytes.length-1]&15;
          var code=((bytes[offset]&127)<<24)|(bytes[offset+1]<<16)
            |(bytes[offset+2]<<8)|bytes[offset+3];
          var otp=String(code%Math.pow(10,digits)).padStart(digits,"0");
          s.code=otp;
          $("#totp-code",ws).textContent=digits===6
            ?otp.slice(0,3)+" "+otp.slice(3):otp.slice(0,4)+" "+otp.slice(4);
        }).catch(function(e){
          showMsg(ws,B("تعذّر توليد الرمز: ","Could not generate code: ")+(e&&e.message||e),"err");
        });
    }
    F(ws,"secret").addEventListener("input",compute);
    F(ws,"digits").addEventListener("change",compute);
    onAct(ws,"copy-code",function(){if(s.code)copyText(s.code);});
    onAct(ws,"example",function(){
      F(ws,"secret").value="JBSWY3DPEHPK3PXP";
      s.secret="JBSWY3DPEHPK3PXP";compute();
    });
    compute();
    var iv=setInterval(compute,1000);
    cleanupFns.push(function(){clearInterval(iv);});
  }
};
IMPL["checksum-verify"]={
  html:function(s){
    return textHTML(s,"expected",B("بصمة SHA-256 المتوقعة","Expected SHA-256 checksum"),"",true)
      +'<div style="margin-top:16px">'+taHTML(s,"text",
        B("النص المراد فحصه (أو أفلت ملفاً أسفل)","Text to check (or drop a file below)"))+'</div>'
      +'<div style="margin-top:16px">'+dropHTML("file","*/*")+'</div>'
      +'<div class="file-list" id="cv-file"></div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="go">'
      +B("تحقق","Verify")+'</button>'
      +'<button class="btn" data-tact="clear-file">'+B("إلغاء الملف","Clear file")+'</button></div>'
      +'<div class="kv" id="cv-out"></div>'+msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    var file=null;
    bindDrop(ws,function(files){
      file=files[0];
      $("#cv-file",ws).innerHTML='<div class="file-item"><b>'+esc(file.name)
        +'</b><span>'+fmtSize(file.size)+'</span></div>';
    });
    onAct(ws,"clear-file",function(){
      file=null;$("#cv-file",ws).innerHTML="";
    });
    onAct(ws,"go",function(){
      var expected=F(ws,"expected").value.trim().toLowerCase().replace(/\s+/g,"");
      if(!/^[0-9a-f]{64}$/.test(expected)){
        showMsg(ws,B("البصمة المتوقعة يجب أن تكون 64 رقماً ست عشرياً",
          "Expected checksum must be 64 hex characters"),"err");
        return;
      }
      var dataPromise=file?file.arrayBuffer()
        :Promise.resolve(new TextEncoder().encode(F(ws,"text").value));
      dataPromise.then(function(data){return sha256Hex(data);})
        .then(function(actual){
          var match=actual===expected;
          $("#cv-out",ws).innerHTML=
            '<button type="button" data-copy="'+actual+'"><span class="k">'
            +B("البصمة الفعلية","Actual")+'</span><span class="v">'+actual+'</span></button>';
          kvCopyBind(ws);
          showMsg(ws,match
            ?B("✓ متطابقة — المحتوى سليم كما هو متوقع","✓ Match — content is exactly as expected")
            :B("✗ غير متطابقة — المحتوى مختلف عن البصمة المتوقعة","✗ Mismatch — content differs from the expected checksum"),
            match?"ok":"err");
        }).catch(function(e){
          showMsg(ws,B("تعذّر الحساب: ","Failed: ")+(e&&e.message||e),"err");
        });
    });
  }
};

/* ================= Batch 2: Media ================= */
IMPL["tap-tempo"]={
  html:function(s){
    return '<div class="big-clock" id="tap-bpm">— BPM</div>'
      +'<div class="btn-row" style="justify-content:center">'
      +'<button class="btn primary" data-tact="tap" style="min-width:190px;min-height:64px;font-size:1.15rem">'
      +B("انقر على الإيقاع","Tap the beat")+'</button>'
      +'<button class="btn" data-tact="reset">'+ICONS.refresh+B("تصفير","Reset")+'</button></div>'
      +'<p class="note" style="text-align:center" id="tap-note">'
      +B("انقر 4 مرات على الأقل بإيقاع ثابت","Tap at least 4 times at a steady beat")+'</p>';
  },
  bind:function(s,ws){
    var taps=[];
    onAct(ws,"tap",function(){
      var now=performance.now();
      if(taps.length&&now-taps[taps.length-1]>2500)taps=[];
      taps.push(now);
      if(taps.length>9)taps.shift();
      if(taps.length>=2){
        var intervals=[];
        for(var i=1;i<taps.length;i++)intervals.push(taps[i]-taps[i-1]);
        var avg=intervals.reduce(function(a,b){return a+b;},0)/intervals.length;
        var bpm=Math.round(60000/avg);
        $("#tap-bpm",ws).textContent=bpm+" BPM";
        $("#tap-note",ws).textContent=taps.length+" "+B("نقرات","taps")
          +" · "+(bpm<70?B("إيقاع هادئ","Slow")
            :bpm<110?B("إيقاع متوسط","Moderate")
            :bpm<150?B("إيقاع نشيط","Upbeat"):B("إيقاع سريع","Fast"));
      }
    });
    onAct(ws,"reset",function(){
      taps=[];
      $("#tap-bpm",ws).textContent="— BPM";
      $("#tap-note",ws).textContent=B("انقر 4 مرات على الأقل بإيقاع ثابت","Tap at least 4 times at a steady beat");
    });
  }
};
IMPL["note-frequency"]={
  html:function(s){
    return '<div class="field-2">'
      +selectHTML(s,"note",B("النغمة","Note"),[
        ["C","C"],["C#","C# / Db"],["D","D"],["D#","D# / Eb"],["E","E"],["F","F"],
        ["F#","F# / Gb"],["G","G"],["G#","G# / Ab"],["A","A"],["A#","A# / Bb"],["B","B"]])
      +rangeHTML(s,"octave",B("الأوكتاف","Octave"),1,8,4)
      +'</div>'
      +tilesHTML([["nf-freq",B("التردد","Frequency")],
        ["nf-midi","MIDI"],
        ["nf-name",B("النغمة الكاملة","Full note")]],"c3")
      +'<div class="btn-row" style="justify-content:center">'
      +'<button class="btn primary" data-tact="toggle" id="nf-toggle">'+ICONS.play
      +B("اسمع النغمة","Play note")+'</button></div>'+msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    var SEMITONES={C:0,"C#":1,D:2,"D#":3,E:4,F:5,"F#":6,G:7,"G#":8,A:9,"A#":10,B:11};
    var osc=null,gain=null;
    function freq(){
      var oct=s.octave==null?4:s.octave;
      var midi=(oct+1)*12+SEMITONES[F(ws,"note").value];
      return {midi:midi,hz:440*Math.pow(2,(midi-69)/12)};
    }
    function update(){
      s.note=F(ws,"note").value;
      var f=freq();
      setTile(ws,"nf-freq",fmtNum(f.hz,2)+" Hz");
      setTile(ws,"nf-midi",String(f.midi));
      setTile(ws,"nf-name",s.note+(s.octave==null?4:s.octave));
      if(osc)osc.frequency.value=f.hz;
    }
    function stop(){
      if(osc){try{osc.stop();}catch(e){}osc.disconnect();osc=null;}
      $("#nf-toggle",ws).innerHTML=ICONS.play+B("اسمع النغمة","Play note");
    }
    onAct(ws,"toggle",function(){
      if(osc){stop();return;}
      var ctx=getAudio();
      if(!ctx){showMsg(ws,B("المتصفح لا يدعم الصوت هنا","Audio is not supported here"),"err");return;}
      osc=ctx.createOscillator();gain=ctx.createGain();
      osc.type="sine";osc.frequency.value=freq().hz;
      gain.gain.value=0.22;
      osc.connect(gain);gain.connect(ctx.destination);
      osc.start();
      $("#nf-toggle",ws).innerHTML=ICONS.pause+B("أوقف","Stop");
    });
    F(ws,"note").addEventListener("change",update);
    F(ws,"octave").addEventListener("input",update);
    update();
    cleanupFns.push(stop);
  }
};
IMPL["noise"]={
  html:function(s){
    return '<div class="field-2">'
      +selectHTML(s,"type",B("نوع الضوضاء","Noise type"),[
        ["white",B("بيضاء — حادة وواضحة","White — bright and crisp")],
        ["pink",B("وردية — متوازنة ومريحة","Pink — balanced and soft")],
        ["brown",B("بنية — عميقة كالمطر","Brown — deep, like rain")]])
      +rangeHTML(s,"vol",B("مستوى الصوت","Volume"),1,100,35,"%")
      +'</div>'
      +'<div class="btn-row" style="justify-content:center">'
      +'<button class="btn primary" data-tact="toggle" id="noise-toggle">'+ICONS.play
      +B("شغّل","Play")+'</button></div>'+msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    var source=null,gain=null;
    function makeBuffer(ctx,type){
      var len=ctx.sampleRate*3;
      var buffer=ctx.createBuffer(1,len,ctx.sampleRate);
      var data=buffer.getChannelData(0);
      var b0=0,b1=0,b2=0,last=0;
      for(var i=0;i<len;i++){
        var white=Math.random()*2-1;
        if(type==="pink"){
          b0=0.997*b0+0.029591*white;
          b1=0.985*b1+0.032534*white;
          b2=0.95*b2+0.048056*white;
          data[i]=(b0+b1+b2+white*0.05)*3.2;
        }else if(type==="brown"){
          last=(last+0.02*white)/1.02;
          data[i]=last*3.4;
        }else data[i]=white*0.6;
      }
      return buffer;
    }
    function stop(){
      if(source){try{source.stop();}catch(e){}source.disconnect();source=null;}
      $("#noise-toggle",ws).innerHTML=ICONS.play+B("شغّل","Play");
    }
    function start(){
      var ctx=getAudio();
      if(!ctx){showMsg(ws,B("المتصفح لا يدعم الصوت هنا","Audio is not supported here"),"err");return;}
      s.type=F(ws,"type").value;
      source=ctx.createBufferSource();
      source.buffer=makeBuffer(ctx,s.type);
      source.loop=true;
      gain=ctx.createGain();
      gain.gain.value=(s.vol||35)/100*0.5;
      source.connect(gain);gain.connect(ctx.destination);
      source.start();
      $("#noise-toggle",ws).innerHTML=ICONS.pause+B("أوقف","Stop");
    }
    onAct(ws,"toggle",function(){source?stop():start();});
    F(ws,"type").addEventListener("change",function(){
      if(source){stop();start();}
    });
    F(ws,"vol").addEventListener("input",function(){
      if(gain)gain.gain.value=(s.vol||35)/100*0.5;
    });
    cleanupFns.push(stop);
  }
};
IMPL["audio-trim"]={
  html:function(s){
    return dropHTML("file","audio/*")
      +'<div id="audio-area"></div>'
      +'<div class="field-2" style="margin-top:16px">'
      +numHTML(s,"start",B("من الثانية","From second"),0,"0.1")
      +numHTML(s,"end",B("إلى الثانية","To second"),10,"0.1")
      +'</div>'
      +'<div class="btn-row"><button class="btn primary" data-tact="go" disabled id="at-go">'
      +ICONS.download+B("قصّ ونزّل WAV","Trim & download WAV")+'</button>'
      +'<span class="note" id="at-note"></span></div>'+msgHTML();
  },
  bind:function(s,ws){
    bindCommon(s,ws);
    var buffer=null;
    bindDrop(ws,function(files){
      var f=files[0];
      var ctx=getAudio();
      if(!ctx){showMsg(ws,B("المتصفح لا يدعم الصوت هنا","Audio is not supported here"),"err");return;}
      var url=URL.createObjectURL(f);
      $("#audio-area",ws).innerHTML='<audio controls src="'+url
        +'" style="width:100%;margin-top:14px"></audio>';
      f.arrayBuffer().then(function(buf){
        return ctx.decodeAudioData(buf);
      }).then(function(decoded){
        buffer=decoded;
        F(ws,"end").value=Math.round(decoded.duration*10)/10;
        s.end=F(ws,"end").value;
        $("#at-note",ws).textContent=f.name+" · "+fmtNum(decoded.duration,1)
          +" "+B("ثانية","seconds")+" · "+decoded.numberOfChannels+" ch";
        $("#at-go",ws).disabled=false;
        showMsg(ws,"","");
      }).catch(function(){
        showMsg(ws,B("تعذّرت قراءة هذا الملف الصوتي","Could not decode that audio file"),"err");
      });
    });
    function encodeWav(buf,startSec,endSec){
      var rate=buf.sampleRate,channels=buf.numberOfChannels;
      var startFrame=Math.floor(startSec*rate);
      var frames=Math.floor((endSec-startSec)*rate);
      var bytes=44+frames*channels*2;
      var out=new ArrayBuffer(bytes),view=new DataView(out);
      function writeStr(offset,str){
        for(var i=0;i<str.length;i++)view.setUint8(offset+i,str.charCodeAt(i));
      }
      writeStr(0,"RIFF");view.setUint32(4,bytes-8,true);writeStr(8,"WAVE");
      writeStr(12,"fmt ");view.setUint32(16,16,true);
      view.setUint16(20,1,true);view.setUint16(22,channels,true);
      view.setUint32(24,rate,true);view.setUint32(28,rate*channels*2,true);
      view.setUint16(32,channels*2,true);view.setUint16(34,16,true);
      writeStr(36,"data");view.setUint32(40,frames*channels*2,true);
      var channelData=[];
      for(var c=0;c<channels;c++)channelData.push(buf.getChannelData(c));
      var offset=44;
      for(var i=0;i<frames;i++){
        for(c=0;c<channels;c++){
          var sample=Math.max(-1,Math.min(1,channelData[c][startFrame+i]||0));
          view.setInt16(offset,sample<0?sample*32768:sample*32767,true);
          offset+=2;
        }
      }
      return new Blob([out],{type:"audio/wav"});
    }
    onAct(ws,"go",function(){
      if(!buffer)return;
      var start=Math.max(0,numVal(ws,"start")||0);
      var end=Math.min(buffer.duration,numVal(ws,"end")||buffer.duration);
      if(end<=start){
        showMsg(ws,B("ثانية النهاية يجب أن تكون بعد البداية","End second must be after start"),"err");
        return;
      }
      var blob=encodeWav(buffer,start,end);
      downloadBlob(blob,"utilix-trimmed.wav");
      showMsg(ws,B("تم قصّ ","Trimmed ")+fmtNum(end-start,1)+" "
        +B("ثانية وتنزيلها","seconds and downloaded")+" · "+fmtSize(blob.size),"ok");
    });
  }
};


