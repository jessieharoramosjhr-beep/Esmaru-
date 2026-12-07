/* ===================== [NEIGHBOURS AND COMMON GROUND v1.10] END ===================== */








})();

if('serviceWorker' in navigator&&location.protocol!=='file:')window.addEventListener('load',()=>{const had=!!navigator.serviceWorker.controller;const done=()=>{if(!had||window.__swReload836)return;window.__swReload836=true;const H=window.HG;if(!(H&&H.running)&&document.getElementById('release836'))location.reload();else{try{H.toast('update836','A newer version is ready. It loads the next time you open the game.',6000)}catch(_){}}};navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(r=>{r.addEventListener('updatefound',()=>{const w=r.installing;if(w)w.addEventListener('statechange',()=>{if(w.state==='activated')done()})});try{r.update()}catch(_){}}).catch(()=>{});navigator.serviceWorker.addEventListener('controllerchange',done)});
