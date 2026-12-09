/* Installed WebKit apps can return visible while document.hasFocus() remains false.
   Recover on foreground and trusted touch, without changing controller mappings or requiring a model-specific UA. */
(function () {
  'use strict';
  const standalone=()=>navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
  const status={recoveries:0,reason:'',armed:false};
  function recover(reason) {
    if(document.hidden)return false;
    releaseHeldInput();PAD61.suspended=false;PAD61.neutral=true;PAD.prev=[];
    status.reason=reason;status.armed=true;status.recoveries++;
    // This read occurs synchronously inside the tap handler. WebKit may expose paired pads only after activation.
    const pads=padListSafe();const g=pads.find(p=>p&&p.connected);
    if(g){PAD.idx=g.index;PAD.on=true;document.body.classList.add('pad');}
    return !!g;
  }
  addEventListener('pageshow',()=>recover('pageshow'));
  addEventListener('focus',()=>{if(PAD61.suspended)recover('focus');});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)recover('foreground');});
  function activate(ev){if(ev.isTrusted&&standalone()&&(PAD61.suspended||!status.armed))recover('touch');}
  addEventListener('pointerdown',activate,{capture:true,passive:true});
  addEventListener('touchend',activate,{capture:true,passive:true});
  // A reachable touch action also handles first-launch activation when no gamepad event is delivered.
  const wake=document.createElement('button');wake.id='controllerWake127';wake.className='btn';wake.textContent='Enable controller';
  wake.style.cssText='position:fixed;z-index:1001;bottom:calc(env(safe-area-inset-bottom,0px) + 46px);left:50%;transform:translateX(-50%);max-width:90vw;min-height:44px;display:none';
  wake.onclick=()=>{const found=recover('enable-button');wake.textContent=found?'Controller ready · release buttons':'Press a controller button, then tap here';};document.body.appendChild(wake);
  let elapsed=0;
  HH.on('tick:after',dt=>{elapsed+=Number(dt)||.016;if(elapsed<.5)return;elapsed=0;
    wake.style.display=standalone()&&!document.hidden&&(!PAD.on||PAD61.suspended)?'block':'none';
  },{id:'controller127/activation',owner:'codex',order:200100});
  // The title can be paused before the world's tick hooks run.
  const timer=setInterval(()=>{wake.style.display=standalone()&&!document.hidden&&(!PAD.on||PAD61.suspended)?'block':'none';},750);
  addEventListener('pagehide',()=>{releaseHeldInput();PAD61.neutral=true;status.armed=false;});
  HH.controllerResume127={recover,status,standalone,timer};
})();
