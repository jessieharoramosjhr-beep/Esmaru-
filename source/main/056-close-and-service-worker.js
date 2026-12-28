/* 1.14.12: no reload when a new offline copy takes over. The worker now serves the page and scripts from the network first,
   so this page is already the newest; the old reload fired while the player was tapping The Story on an iPhone and threw
   them back to the title. During a game a toast still says a newer version is ready. */
/* ===================== the end of the main game closure, then the offline-copy (service worker) registration ===================== */
})();

if('serviceWorker' in navigator&&location.protocol!=='file:')window.addEventListener('load',()=>{const had=!!navigator.serviceWorker.controller;const done=()=>{if(!had||window.__swReload836)return;window.__swReload836=true;const H=window.HG;if(H&&H.running){try{H.toast('update836','A newer version is ready. It loads the next time you open the game.',6000)}catch(_){}}};navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(r=>{r.addEventListener('updatefound',()=>{const w=r.installing;if(w)w.addEventListener('statechange',()=>{if(w.state==='activated')done()})});r.update().catch(()=>{})/* without a signal this fails, which is fine */}).catch(()=>{});navigator.serviceWorker.addEventListener('controllerchange',done)});
