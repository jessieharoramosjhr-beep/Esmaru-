/* =====================================================================================================================
   055zzzzzzy OFFLINE16: the page's half of the offline copy (HH.offline16); game/sw.js is the other half.
   Jessie, 28 Dec 2026: "The offline version of the game is also not up to date like at all".
   Research and design: docs/IPHONE.md, "Updates and the offline copy"; docs/PERFORMANCE.md.
   What:
   - Tells the worker which build this page is and which files it has read, so the copy holds what this player meets
     (faces, clothes, voices, films), not only the start of the game.
   - Has the copy filled while a menu is up. In play it is one file now and then, so it never competes with a scene.
   - Settings: a line that says whether the copy on this device is complete, and "Keep the whole game on this device".
   Frame rules: nothing per frame. One timer that looks every 3 seconds, so the filling starts as soon as the title is up, and asks the worker every 9 in a menu and every 12 in play.
   Save: nothing in the world save. The choice lives with the copy itself (the worker's own store).
   ===================================================================================================================== */
HH.offline16=(()=>{
  const api={state:null,err:null};
  if(!('serviceWorker' in navigator)||location.protocol==='file:')return api;
  const BUILD=(/hh_build=(esmaru-[\w.-]+)/.exec(document.querySelector('link[rel=manifest]')?.href||'')||[])[1]||null;
  let read=0,worker=null,asked=0,kept=false;
  try{performance.setResourceTimingBufferSize(3000)}catch(_){}
  const menu=()=>inMenu||!!document.querySelector('#newCampaign70,#pause16:not([hidden])');
  const mb=n=>n<10?n.toFixed(1):String(Math.round(n));
  function send(more){
    const w=navigator.serviceWorker.controller||worker;if(!w)return;
    const all=performance.getEntriesByType('resource'),used=[];
    for(;read<all.length;read++){const u=all[read].name;if(u.startsWith(location.origin))used.push(u.split('?')[0])}
    asked=performance.now();w.postMessage({offline16:1,build:BUILD,used,...more});
  }
  api.complete=()=>{const s=api.state;return !!(s&&s.now&&s.now===BUILD&&s.have>=s.need)};
  function tick(){
    try{
      if(document.hidden||document.getElementById('boot110'))return;
      if(navigator.onLine===false)return api.state?undefined:send({});
      const m=menu();if(asked&&performance.now()-asked<(m?9000:12000))return;
      if(!kept){kept=true;navigator.storage?.persist?.().catch(()=>{})}
      const full=api.state?.full;send(full&&api.complete()?{}:{fill:m?20000:1500,gentle:!m});
    }catch(e){api.err=String(e)}
  }
  function text(){
    const s=api.state;if(!s)return 'Not on this device yet.';
    const same=s.now===BUILD,whole=s.whole?'The whole game':'What you have played so far';
    if(s.full&&s.have<s.need)return `This device has no more room for it: ${s.have} of ${s.need} files are kept.`;
    if(same&&s.have>=s.need)return `Up to date. ${whole} opens without a signal (${mb(s.haveMB)} MB).`;
    if(navigator.onLine===false)return s.now?'No signal. The copy on this device is being played.':'No signal, and no complete copy yet.';
    return `${s.now&&!same?'A newer version is being saved':'Being saved'}: ${s.have} of ${s.need} files, ${mb(s.haveMB)} of ${mb(s.needMB)} MB. Leave the game open here.`;
  }
  function show(){
    const l=document.getElementById('offline16line'),b=document.getElementById('offline16whole'),s=api.state;if(!l)return;
    l.textContent=text();if(b){b.classList.toggle('on',!!s?.whole);b.setAttribute('aria-pressed',String(!!s?.whole));document.getElementById('offline16size').textContent=s&&s.allMB?` About ${mb(s.allMB)} MB.`:''}
  }
  navigator.serviceWorker.addEventListener('message',e=>{const s=e.data&&e.data.offline16;if(s){api.state=s;show()}});
  HH.on('settingsScreen:after',function(){try{
    const p=scr.querySelector('.panel');if(!p||p.querySelector('#offline16line'))return;
    const rows=[...p.querySelectorAll('.row')],at=rows[rows.length-1];if(!at)return;
    at.insertAdjacentHTML('afterend','<div class="row"><label>Playing without a signal<small id="offline16line"></small></label></div><div class="row"><label>Keep the whole game on this device<small>Every place, voice and film, also what you have not reached yet.<span id="offline16size"></span></small></label><button class="tog" id="offline16whole" aria-label="Keep the whole game on this device"></button></div>');
    document.getElementById('offline16whole').onclick=e=>{e.stopPropagation();const on=!(api.state&&api.state.whole);if(api.state)api.state.whole=on;show();send({whole:on,fill:on?20000:0})};
    show();send({});
  }catch(e){api.err=String(e)}},{id:'claude1-offline16-setting',owner:'claude1',order:2000,stage:'settingsScreen#menu94'});
  navigator.serviceWorker.ready.then(r=>{worker=r.active;tick()}).catch(()=>{});
  setInterval(tick,3000);
  api.send=send;api.text=text;
  return api;
})();
