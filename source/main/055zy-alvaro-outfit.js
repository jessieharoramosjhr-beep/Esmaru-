/* Álvaro's clothes (Jessie, 15 Dec 2026): the supplied medieval outfit (doublet, open coat, hose, boots, belt with pouch
   and dagger, flat cap) is his everyday clothing. The cap is optional. At any water's edge, "Look at your reflection"
   shows him in the water: there he changes clothes (this outfit, the bathing wrap, anything else in his wardrobe:
   tailor's outfits, clothing taken from people) and puts the cap on or takes it off. A guide says so the first time he
   reaches water. The outfit is drawn by ALVARO_MESH (055zt) on his own skeleton; its coat skirt, doublet skirt, pouch
   and dagger swing with the same per-person clothing spring and breeze as every native garment.
   Other modules can add a row after the clothes (ALVARO_WEAR.extra, a list of functions that return {n, note, fn} or null)
   and open a page of their own in the same words (ALVARO_WEAR.page = {title, note, rows: [{n, note, fn}], back, leave}; ui()
   draws it): his beard (055zzz7n) does.
   Save: alvaroWear1 {hat, given, guided}. */
const ALVARO_WEAR=(()=>{
  const ID='alvaroMedieval1',api={active:false,err:null,id:ID,shots:0,extra:[],page:null};
  OUTFITS[ID]={n:'Doublet, coat and cap',pr:8,price:0,lvl:1,armor:0,d:'Álvaro’s own clothes: a red doublet under an open coat, hose, boots, a belt with pouch and dagger, and a flat cap.'};
  const fresh=()=>({hat:true,given:false,guided:false});
  const state=()=>CAMP70.alvaroWear1||=fresh();
  const founder=()=>{try{return playerDNA()?.castId==='pc.founder';}catch(_){return false;}};
  const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
  const urlLab=new URLSearchParams(location.search);

  /* ---------- what he wears ---------- */
  ALVARO_MESH.wearFor=function(d,ok){
    if(CHARLAB.on){const w=urlLab.get('outfit');return w!=null&&w!=='off'?{hat:w!=='nohat'}:null;}
    // During the encounter the founder is in the cast even while the player is Lisuna.
    if(HH.firstEncounter?.founder()===d&&ok==='everyday')return{hat:state().hat!==false};
    if(d.uid!==playerDNA().uid||ok==='bathRiver1'||RIVER_BATH.active||law.outfit!==ID)return null;
    return{hat:state().hat!==false&&!api.bare};   // bare: off for a moment (Gil's razor), not a choice
  };
  function give(){const st=state();if(st.given||!running||!founder())return;law.wardrobe||=['tunic'];if(!law.wardrobe.includes(ID))law.wardrobe.unshift(ID);if(law.outfit==='tunic')law.outfit=ID;st.hat=st.hat!==false;st.given=true;}
  const reset=lawReset;lawReset=function(){const r=reset.apply(this,arguments);CAMP70.alvaroWear1=fresh();return r;};
  // first-person sleeves take the doublet's colour
  const arm=vmArm;vmArm=function(h,side,el,skin,sleeve,cuff,vb){if(law.outfit===ID&&founder()&&ALVARO_MESH.outfitReady&&!RIVER_BATH.state().undressed){const c=ALVARO_MESH.meta?.outfit?.sleeveColor;if(c){sleeve=c;cuff=[.86,.84,.78];}}return arm.call(this,h,side,el,skin,sleeve,cuff,vb);};

  /* ---------- where there is water to look into ---------- */
  function waterSpot(at=P){
    let best=null;
    for(let k=0;k<16;k++){const a=k/16*Math.PI*2,fx=-Math.sin(a),fz=-Math.cos(a);
      for(const r of [.7,1.2,1.8,2.5]){const x=at.x+fx*r,z=at.z+fz*r,s=sw119Surface(x,at.y+.6,z);
        if(s!=null&&s>at.y-2.4&&s<at.y+1.1){const score=r+Math.abs(((a-at.yaw+Math.PI*3)%(Math.PI*2))-Math.PI)*-.15;if(!best||score<best.score)best={x,z,y:s,yaw:a,r,score};break;}}}
    return best;
  }
  function canLook(){return running&&!IN.on&&!bmOn&&!inMenu&&!paused&&!P.riding&&!P.headWater&&P.hp>0&&!BODY63.carry&&!BODY63.phase&&!CB.grap&&!RIVER_BATH.active&&!api.active&&!!waterSpot();}

  /* ---------- the reflection scene ---------- */
  let spot=null,startYaw=0,startHp=0,panel=null,overlay=null,sel=0,prev=[],generation=startGeneration105,lastFrame=0;
  // the player turns the view around him: right stick / left stick sideways / D-pad left-right, LB/RB zoom; A-D/arrows, R-F, wheel; drag
  const view={orbit:0,tilt:0,zoom:1},held={};let drag=null;/* 25 Dec 2026: was a constant, so a finger or mouse on the reflection threw an error and never turned him */
  function choices(){
    const W=law.wardrobe||['tunic'],list=[];
    if(founder()&&ALVARO_MESH.outfitReady)list.push(ID);
    list.push('bathRiver1');
    for(const k of W)if(OUTFITS[k]&&!list.includes(k))list.push(k);
    return list;
  }
  /* the rows as they stand: a page another module opened, or the clothes and what other modules add after them */
  function extras(){const out=[];for(const f of api.extra)try{const r=f();if(r)out.push(r);}catch(e){api.err=String(e.stack||e);}return out;}
  function rows(){return api.page?api.page.rows||[]:choices().map(k=>({k,n:OUTFITS[k]?.n||k,fn:()=>wear(k)})).concat(extras());}
  function pick(i){const r=rows()[i];if(r&&!r.off&&r.fn)r.fn();}
  function back(){if(api.page?.back)api.page.back();else end();}
  function wearing(){return RIVER_BATH.state().undressed||law.outfit==='bathRiver1'?'bathRiver1':law.outfit;}
  function wear(k){
    const R=RIVER_BATH.state();
    if(k==='bathRiver1'){if(wearing()!=='bathRiver1'){R.savedOutfit=law.outfit||ID;R.undressed=true;law.outfit='bathRiver1';}}
    else{R.undressed=false;if(BORROWED_WEAR.state().pieces[k])BORROWED_WEAR.equip(k);else law.outfit=k;}
    releaseHeldInput();ui();
  }
  function toggleHat(){if(wearing()!==ID)return;state().hat=!state().hat;ui();}
  function begin(){
    if(!canLook())return false;spot=waterSpot();if(!spot)return false;
    api.active=true;api.page=null;generation=startGeneration105;startHp=P.hp;startYaw=Math.atan2(-(spot.x-P.x),-(spot.z-P.z));P.yaw=startYaw;P.vx=P.vz=0;
    ACT.cur&&stopAct(false);CB.swing=null;releaseHeldInput();setHud(false);if(document.pointerLockElement)document.exitPointerLock();
    view.orbit=view.tilt=0;view.zoom=1;sel=Math.max(0,choices().indexOf(wearing()));prev=padGet()?.buttons?.map(b=>b.pressed||b.value>.5)||[];
    ui();return true;
  }
  function end(){if(!api.active)return false;api.active=false;api.page=null;removeUI();setHud(true);P.vx=P.vz=0;releaseHeldInput();const g=padGet();if(g)PAD.prev=g.buttons.map(b=>b.pressed||b.value>.5);return true;}
  /* the view from the water: in front of him, low over the surface, looking up at his face; drawn mirrored, through the water */
  function camera(){const H=bodyDims(playerDNA(),FAM.age).H*HSC,a=startYaw+view.orbit,fx=-Math.sin(a),fz=-Math.cos(a),T=[P.x,P.y+H*(.74-view.tilt*.25),P.z];
    let dist=H*1.05*view.zoom;const E=[0,0,0],at=k=>{E[0]=P.x+fx*k;E[2]=P.z+fz*k;E[1]=P.y+H*(.58+view.tilt);const s=sw119Surface(E[0],E[1],E[2]);if(s!=null)E[1]=Math.max(E[1],s+.18);};
    // pull in toward him rather than look through a bank, tree or wall
    at(dist);for(let k=0;k<12;k++){let blocked=false;for(let t=.3;t<=1;t+=.14)if(cameraBlocked63(T[0]+(E[0]-T[0])*t,T[1]+(E[1]-T[1])*t,T[2]+(E[2]-T[2])*t)){blocked=true;break;}if(!blocked||dist<.5)break;dist*=.85;at(dist);}
    const dx=T[0]-E[0],dy=T[1]-E[1],dz=T[2]-E[2];api.view={orbit:view.orbit,tilt:view.tilt,zoom:view.zoom,dist};
    return{x:E[0],y:E[1],z:E[2],yaw:Math.atan2(-dx,-dz),pitch:Math.asin(dy/Math.hypot(dx,dy,dz))};}
  const cine=cinematicFrame69;cinematicFrame69=function(){return api.active?camera():cine.apply(this,arguments);};
  const fov=camFovY;camFovY=function(asp){return api.active?(asp<1?48:34)*Math.PI/180:fov.apply(this,arguments);};
  const player=updatePlayer;updatePlayer=function(dt){if(api.active){P.vx=P.vy=P.vz=0;P.yaw=startYaw;P.sprint=false;P.inWater=waterAt(P.x,P.y+.35,P.z);P.headWater=waterAt(P.x,P.y+P.eye,P.z);return;}return player.apply(this,arguments);};
  const combat=combatTick;combatTick=function(){if(api.active){CB.swing=null;CB.aim=null;CB.block=false;return;}return combat.apply(this,arguments);};
  const vm=drawViewModel;drawViewModel=function(){if(api.active)return;return vm.apply(this,arguments);};
  const props0=drawProps;drawProps=function(){const r=props0.apply(this,arguments);if(api.active&&HU.frame){const res=HU.res,detail=HU.singleActorDetail;try{HU.res=1.35;HU.singleActorDetail=1.35;drawHumanMesh(playerDNA(),FAM.age,'everyday',null,P.x,P.y,P.z,startYaw,0,0,performance.now()/1000,{alvaroReflect:true},rideL(1));api.shots++;}catch(e){api.err=String(e.stack||e);}finally{HU.res=res;HU.singleActorDetail=detail;restoreProgE();}}return r;};
  // he leans a little and looks down into the water
  HH.on('poseBones:pose',(A,D,dn,o)=>{if(!o?.alvaroReflect)return;A.T1[0]-=.06;A.H1[0]=(A.H1[0]||0)+.14;o.handRest98='soft';},{id:'poseBones:pose@alvaroReflect',owner:'lead',order:1310});
  HH.on('actionsFor:filter',a=>{if(canLook()&&!a.some(o=>o.n==='Look at your reflection'))a.push({n:'Look at your reflection',ic:'',fn:()=>begin()});return a;},{id:'actionsFor@alvaroReflect',owner:'lead',order:220002});

  /* ---------- the panel: Xbox D-pad/stick + A, X for the cap, B to leave; touch and mouse; arrows/Enter/H/Q ---------- */
  function removeUI(){panel?.remove();overlay?.remove();panel=overlay=null;document.body.classList.remove('alvaroReflect');if(typeof cv!=='undefined'&&cv)cv.style.transform='';}
  function ui(){
    if(!api.active)return;const page=api.page,list=rows(),now=wearing();sel=cl(sel,0,Math.max(0,list.length-1));
    if(!panel){document.body.classList.add('alvaroReflect');cv.style.transform='scaleX(-1)';
      overlay=document.createElement('div');overlay.className='alvaroReflectWater';document.body.append(overlay);
      panel=document.createElement('div');panel.className='alvaroReflectPanel';document.body.append(panel);}
    const st=document.createElement('style');st.textContent=`.alvaroReflect > :not(canvas):not(.alvaroReflectPanel):not(.alvaroReflectWater):not(style):not(script):not(#screen):not(#toast){visibility:hidden!important}
.alvaroReflectWater{position:fixed;inset:0;pointer-events:none;z-index:99999;background:radial-gradient(ellipse at 50% 45%,rgba(40,70,80,0) 42%,rgba(14,32,40,.6) 74%,rgba(6,16,22,.9)),linear-gradient(rgba(80,120,125,.3),rgba(30,62,70,.36));mix-blend-mode:multiply;animation:alvRip 5s ease-in-out infinite alternate}
.alvaroReflectWater::after{content:'';position:absolute;inset:0;background:repeating-radial-gradient(ellipse at 50% 58%,rgba(255,255,255,.05) 0 2px,rgba(255,255,255,0) 3px 19px);animation:alvRip2 3.2s linear infinite;mix-blend-mode:screen}
@keyframes alvRip{from{filter:blur(.2px)}to{filter:blur(.6px)}}@keyframes alvRip2{from{transform:scale(1)}to{transform:scale(1.08)}}
.alvaroReflectPanel{position:fixed;right:max(4vw,env(safe-area-inset-right));bottom:max(6vh,env(safe-area-inset-bottom));z-index:100000;color:#f4ead6;display:flex;flex-direction:column;align-items:flex-end;text-align:right;gap:0;max-width:min(44vw,560px);max-height:88vh;overflow-y:auto;scrollbar-width:none;font:400 clamp(16px,2.7vh,22px)/1.32 Georgia,serif;text-shadow:0 1px 2px #000,0 0 10px #000c}
.alvaroReflectPanel h3{margin:0 0 .3em;font:600 12px/1.4 system-ui;letter-spacing:.16em;text-transform:uppercase;color:#e2b765}.alvaroReflectPanel small{margin:0 0 .45em;max-width:30em;font-size:clamp(14px,2.1vh,17px);opacity:.86}
.alvaroReflectPanel button{all:unset;cursor:pointer;padding:.16em 0;opacity:.62}
.alvaroReflectPanel button.sel{opacity:1;color:#fff7e8}.alvaroReflectPanel button.off{opacity:.34}.alvaroReflectPanel button i{font-style:normal;font-size:.74em;color:#e2b765;margin-left:.7em}
@media(max-aspect-ratio:1/1){.alvaroReflectPanel{max-width:84vw}.beard16 .alvaroReflectPanel{font-size:clamp(15px,2.2vh,19px)}}@media(pointer:coarse){.alvaroReflectPanel button{padding:.42em 0}}
@media(max-height:440px) and (min-aspect-ratio:1/1){.beard16 .alvaroReflectPanel{display:grid;grid-auto-flow:column;grid-template-rows:repeat(2,auto) repeat(5,auto);justify-items:end;column-gap:1.5em;max-width:60vw}.beard16 .alvaroReflectPanel h3{grid-area:1/1/2/3}.beard16 .alvaroReflectPanel small{grid-area:2/1/3/3}}`;
    panel.replaceChildren(st);const h=document.createElement('h3');h.textContent=page?.title||'Your reflection';panel.append(h);
    const note=document.createElement('small');note.textContent=page?page.note||'':PAD.on?'Choose what to wear. Right stick: look around · LB/RB: closer, farther.':'Choose what to wear. Drag, A/D or ←/→: look around · R/F: higher, lower · wheel: closer, farther.';panel.append(note);
    list.forEach((r,i)=>{const b=document.createElement('button');if(r.k)b.dataset.k=r.k;if(r.id)b.id=r.id;b.className=(i===sel?'sel':'')+(r.off?' off':'');b.textContent=r.n;const w=!page&&r.k===now?'wearing':r.note;if(w){const t=document.createElement('i');t.textContent=w;b.append(t);}
      b.onpointerdown=e=>{e.preventDefault();sel=i;pick(i);};panel.append(b);});
    if(now===ID&&!page){const b=document.createElement('button');b.id='alvaroHat';b.textContent=state().hat?'Take off the cap':'Put on the cap';const t=document.createElement('i');t.textContent='X';b.append(t);b.onpointerdown=e=>{e.preventDefault();toggleHat();};panel.append(b);}
    const b=document.createElement('button');b.textContent=page?page.leave||'Back':'Leave';const t=document.createElement('i');t.textContent='B';b.append(t);b.onpointerdown=e=>{e.preventDefault();back();};panel.append(b);
  }
  // while he looks into the water the pad belongs to this panel: 055zzz1 gives A, X and the D-pad their work on foot only when the mode is 'walk'
  {const mode=padMode;padMode=function(){return api.active&&!inMenu?'reflect':mode.apply(this,arguments);};}
  const pad=padTick;padTick=function(dt){if(api.active&&!inMenu){const g=padGet();if(g){const B=g.buttons.map(b=>b.pressed||b.value>.5),hit=i=>B[i]&&!prev[i],ay=g.axes?.[1]||0;
      const list=rows();
      if(hit(12)||ay<-.6&&!(prev.ay<-.6)){sel=(sel+list.length-1)%list.length;ui();}
      if(hit(13)||ay>.6&&!(prev.ay>.6)){sel=(sel+1)%list.length;ui();}
      look(dt||1/60,(Math.abs(g.axes?.[2]||0)>.15?g.axes[2]:0)+(Math.abs(g.axes?.[0]||0)>.3?g.axes[0]:0)+(B[15]?1:0)-(B[14]?1:0),Math.abs(g.axes?.[3]||0)>.15?-g.axes[3]:0,(B[5]?1:0)-(B[4]?1:0));
      if(hit(0))pick(sel);if(hit(2)&&!api.page)toggleHat();if(hit(1))back();
      prev=B;prev.ay=ay;PAD.prev=B.slice();}return;}return pad.apply(this,arguments);};
  addEventListener('keydown',e=>{if(!api.active||inMenu)return;const list=rows(),c=e.code;let used=true;
    if(c==='ArrowUp'||c==='KeyW'){sel=(sel+list.length-1)%list.length;ui();}else if(c==='ArrowDown'||c==='KeyS'){sel=(sel+1)%list.length;ui();}
    else if(['ArrowLeft','ArrowRight','KeyA','KeyD','KeyR','KeyF'].includes(c))held[c]=true;
    else if(c==='Enter'||c==='Space'){if(!e.repeat)pick(sel);}else if(c==='KeyH'||c==='KeyX'){if(!api.page)toggleHat();}else if(c==='Escape'||c==='KeyQ'||c==='KeyB')back();else used=false;
    if(used){e.preventDefault();e.stopImmediatePropagation();}},true);
  addEventListener('keyup',e=>{if(held[e.code]){held[e.code]=false;if(api.active){e.preventDefault();e.stopImmediatePropagation();}}},true);
  addEventListener('mousedown',e=>{if(api.active&&!panel?.contains(e.target)){e.preventDefault();e.stopImmediatePropagation();}},true);
  addEventListener('pointerdown',e=>{if(!api.active||panel?.contains(e.target))return;drag={x:e.clientX,y:e.clientY,id:e.pointerId};e.preventDefault();e.stopImmediatePropagation();},true);
  addEventListener('pointermove',e=>{if(!api.active||!drag||e.pointerId!==drag.id)return;view.orbit-=(e.clientX-drag.x)*.008;view.tilt=cl(view.tilt+(e.clientY-drag.y)*.004,-.35,.55);drag.x=e.clientX;drag.y=e.clientY;e.preventDefault();e.stopImmediatePropagation();},true);
  addEventListener('pointerup',e=>{if(drag&&e.pointerId===drag.id)drag=null;},true);addEventListener('pointercancel',()=>drag=null,true);
  addEventListener('wheel',e=>{if(!api.active)return;view.zoom=cl(view.zoom*Math.exp(e.deltaY*.0012),.55,2.2);e.preventDefault();e.stopImmediatePropagation();},{capture:true,passive:false});
  /* turn around him (sideways), raise or lower the view, come closer or step back */
  function look(dt,turn,rise,zoom){view.orbit-=turn*dt*1.9;view.tilt=cl(view.tilt+rise*dt*.7,-.35,.55);view.zoom=cl(view.zoom*Math.exp(-zoom*dt*1.1),.55,2.2);}

  /* ---------- the guide ---------- */
  function guide(){const st=state();if(st.guided||api.active||!canLook()&&!RIVER_BATH.canStart())return;st.guided=true;
    const how=PAD.on?'press Y':'open your actions';
    toast('alvaroWaterGuide','At the water, '+how+': “Look at your reflection” to change clothes or take your cap on and off, or “Bathe in the river” to wash.',9000);}

  function frame(now){try{const dt=Math.min(.25,Math.max(0,(now-lastFrame)/1000));lastFrame=now;
    if(api.active){if(generation!==startGeneration105||P.hp<startHp||P.hp<=0||IN.on||bmOn||!running)end();
      else{if(panel)panel.style.visibility=paused||inMenu?'hidden':'';if(!paused&&!inMenu)look(dt,(held.KeyD||held.ArrowRight?1:0)-(held.KeyA||held.ArrowLeft?1:0),(held.KeyR?1:0)-(held.KeyF?1:0),0);}}
    if((api.tick=(api.tick||0)+dt)>.5){api.tick=0;give();if(running&&!paused&&!inMenu)guide();}
  }catch(e){api.err=String(e.stack||e);}requestAnimationFrame(frame);}
  requestAnimationFrame(frame);

  /* ---------- saves (after the river bath and borrowed clothing have loaded theirs) ---------- */
  HH.on('extSave:filter',d=>{d.alvaroWear1=copy69(state());if(law.outfit==='bathRiver1'&&!RIVER_BATH.active)d.alvaroWrapWorn1=true;return d;},{id:'extSave@alvaroWear',owner:'lead',order:240010});
  HH.on('extLoad:filter',(r,d)=>{if(api.active){api.active=false;api.page=null;removeUI();}CAMP70.alvaroWear1=Object.assign(fresh(),d?.alvaroWear1||{});
    // the river bath puts its saved outfit back on load; a wrap chosen at the water stays on
    if(d?.alvaroWrapWorn1&&law.outfit!=='bathRiver1'){const R=RIVER_BATH.state();R.savedOutfit=law.outfit;R.undressed=true;law.outfit='bathRiver1';}
    return r;},{id:'extLoad@alvaroWear',owner:'lead',order:240010});

  Object.assign(api,{look,viewState:view,state,begin,end,canLook,waterSpot,wear,toggleHat,choices,rows,ui,select:i=>{sel=i;ui();},yaw:()=>startYaw,spot:()=>spot,give,guide,camera});window.ALVARO_WEAR=api;return api;
})();
