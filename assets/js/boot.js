/* Utilix — keyboard shortcuts, first render, service worker registration. */
"use strict";
/* ================= Keyboard: ⌘K and / focus search ================= */
document.addEventListener("keydown",function(e){
  var tag=(e.target&&e.target.tagName)||"";
  var typing=/INPUT|TEXTAREA|SELECT/.test(tag)||e.target.isContentEditable;
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="k"){
    e.preventDefault();
    if(state.view!=="home")goHome();
    var inp=$("#search-input");if(inp){inp.focus();inp.select();}
  }else if(e.key==="/"&&!typing){
    e.preventDefault();
    if(state.view!=="home")goHome();
    var inp2=$("#search-input");if(inp2)inp2.focus();
  }else if(e.key==="Escape"&&state.view!=="home"&&!typing){
    goHome();
  }
});

render();

/* PWA: offline after first load; versioned cache, old caches deleted in sw.js. */
if("serviceWorker" in navigator && (location.protocol==="https:"||location.hostname==="localhost"||location.hostname==="127.0.0.1")){
  window.addEventListener("load",function(){
    navigator.serviceWorker.register("sw.js").catch(function(){});
  });
}
