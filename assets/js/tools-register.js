/* Utilix — register every IMPL implementation with the app shell (registerTool).
   Each tool renders its HTML into the tool box and binds its behaviour;
   cleanup functions pushed during bind run when leaving the tool route. */
"use strict";
Object.keys(IMPL).forEach(function(slug){
  registerTool(slug,function(box){
    var impl=IMPL[slug],s=ts(slug);
    cleanupFns=[];
    box.innerHTML=impl.html(s);
    impl.bind(s,box);
    var fns=cleanupFns.slice();cleanupFns=[];
    return function(){fns.forEach(function(f){try{f();}catch(e){}});};
  });
});
