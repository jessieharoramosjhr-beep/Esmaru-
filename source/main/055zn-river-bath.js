/* River bathing: tracked scrub reference, body coverage and the clip's four controls.
   Xbox RT: scrub; left stick: move hands; B: finish bathing and dress again. */
const RIVER_BATH=(()=>{
  const api={active:false,preview:false,err:null,clean:false,target:[.5,.45],coverage:Array(6).fill(0),phase:0,keys:{},scrub:false,padScrub:false,holdLeave:0};
  const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),bathOut={top:'bare',topC:14,sleeves:'short',bottom:'loin',botC:14,shoes:'bare',shoeC:0,head:'none',headC:14,belt:false,apron:false,cloak:false,accC:0};
  OUTFITS.bathRiver1={n:'Bathing wrap',pr:0,price:0,lvl:1,armor:0,d:'Undressed for bathing.'};
  let panel=null,reticle=null,savedOutfit='tunic',startHp=0,startYaw=0,lastFrame=0,bodyDNA=null,bodyKey='',circle=false,drag=null,generation=startGeneration105;
  function state(){const root=!CHARLAB.on?(CAMP70.riverBath1||={people:{}}):(api.local||={people:{}});return root.people[id71(P)]||=( {undressed:false,savedOutfit:law.outfit||'tunic'} );}
  function dnaFor(dn){const key=dn.uid+':'+dn._v;if(bodyKey!==key){bodyKey=key;bodyDNA=Object.assign({},dn,{_v:(dn._v||0)+73100,out:Object.assign({},dn.out,{bathRiver1:bathOut})});}return bodyDNA;}
  function sample(t,lower=false){const c=PALE_BATH_DATA.clips[lower?'scrubLower':'scrubUpper'],time=((t%c.duration)+c.duration)%c.duration,p=time*c.fps,i=Math.min(c.frames.length-1,Math.floor(p)),a=c.frames[i],b=c.frames[Math.min(i+1,c.frames.length-1)],q={};let seam=cl((time-(c.duration-.45))/.45);seam=seam*seam*(3-2*seam);PALE_BATH_DATA.keys.forEach((k,j)=>q[k]=(a[j]+(b[j]-a[j])*(p-i))*(1-seam)+c.frames[0][j]*seam);return q;}
  // Two-link contact solve in chest space. The recorded upper arm supplies the
  // elbow pole; hidden wrists use a body-relative target, not guessed video depth.
  function contactArm(D,side,target,recorded){
    const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),norm=a=>{const n=Math.hypot(...a)||1;return a.map(x=>x/n);},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
    const origin=[side*D.shX,D.torso-.035,0],v=target.map((x,i)=>x-origin[i]),n=norm(v),l1=D.ua,l2=D.fa,d=cl(Math.hypot(...v),Math.abs(l1-l2)+.01,l1+l2-.018),a=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-a*a));
    const [x,y,z]=recorded,cx=Math.cos(x),sx=Math.sin(x),cy=Math.cos(y),sy=Math.sin(y),cz=Math.cos(z),sz=Math.sin(z),pole=[cy*sz-sy*sx*cz,-cx*cz,-sy*sz-cy*sx*cz];
    // Outward bias keeps the elbow clear of the rib cage when tracking is occluded.
    pole[0]+=side*.65;pole[1]-=.25;const pn=dot(pole,n),p=norm(pole.map((x,i)=>x-pn*n[i])),e=n.map((x,i)=>x*a+p[i]*h),u=norm(e),f=norm(n.map((x,i)=>x*d-e[i])),bend=Math.acos(cl(dot(u,f),-1,1)),perp=norm(f.map((x,i)=>x-u[i]*Math.cos(bend))),Y=u.map(x=>-x),Z=perp.map(x=>-x),X=cross(Y,Z);
    return {pitch:Math.asin(cl(-Z[1],-1,1)),yaw:Math.atan2(Z[0],Z[2]),roll:Math.atan2(X[1],Y[1]),bend,reach:d};
  }
  function canStart(){const surface=sw119Surface(P.x,P.y+.5,P.z);return running&&!IN.on&&!bmOn&&!P.riding&&!P.headWater&&P.hp>0&&!BODY63.carry&&!BODY63.phase&&!CB.grap&&!CB.swing&&(P.inWater||surface!=null&&surface>P.y+.08);}
  function removeUI(){panel?.remove();reticle?.remove();panel=reticle=null;document.body.classList.remove('riverBath');}
  function end(dress=true){if(!api.active)return false;api.active=false;api.scrub=api.padScrub=false;api.keys={};api.holdLeave=0;circle=false;drag=null;
    if(!api.preview){state().undressed=false;law.outfit=savedOutfit;releaseHeldInput();CB.swing=null;P.vx=P.vz=0;setHud(true);}
    removeUI();return true;}
  function complete(){if(api.clean)return;api.clean=true;state().wetAt=now71();api.finishing=true;try{wash0(P,'water');}finally{api.finishing=false;}toast('riverBathClean','The dirt, blood and remains are washed away.',3500);}
  function begin(preview=false){if(api.active||!preview&&!canStart())return false;const heading=preview?P.yaw:pickYaw();if(heading==null){toast('riverBathRoom','Find a more open stretch of water to bathe.',3000);return false;}generation=startGeneration105;api.active=true;api.preview=preview;api.clean=false;api.target=[.5,.45];api.coverage=Array(6).fill(0);api.phase=0;api.scrub=api.padScrub=api.padCircle=false;api.keys={};api.holdLeave=0;circle=false;lastFrame=performance.now();startHp=P.hp;startYaw=heading;if(!preview){P.yaw=heading;const turn=nat95State(playerDNA().uid);turn.bodyYaw=turn.headYaw=heading;turn.bodyW=0;}
    savedOutfit=law.outfit==='bathRiver1'?state().savedOutfit:(law.outfit||'tunic');state().savedOutfit=savedOutfit;state().undressed=true;state().wetAt=now71();if(!preview){law.outfit='bathRiver1';releaseHeldInput();ACT.cur&&stopAct(false);CB.swing=null;P.vx=P.vz=0;setHud(false);if(document.pointerLockElement)document.exitPointerLock();}
    api.contact=api.target.slice();api.lowerMix=0;api.motion=0;
    if(preview){CHARLAB.subject='0';CHARLAB.view='upper';if(CHARLAB.people[0])CHARLAB.people[0].yaw=Math.PI;}
    ui();return true;}
  function scrubStep(dt,held,dx=0,dy=0){if(!api.active)return;api.target[0]=cl(api.target[0]+dx*dt*.65,.04,.96);api.target[1]=cl(api.target[1]+dy*dt*.65,.04,.96);
    const ease=1-Math.exp(-dt*9);api.motion+=(Number(!!held)-api.motion)*ease;api.phase+=dt*api.motion;api.contact||=api.target.slice();api.contact=api.contact.map((x,i)=>x+(api.target[i]-x)*ease);api.lowerMix+=((api.contact[1]>.55?1:0)-api.lowerMix)*ease;
    if(held){const col=api.target[0]<.5?0:1,row=Math.min(2,Math.floor(api.target[1]*3)),i=row*2+col;api.coverage[i]=cl(api.coverage[i]+dt*.42);if(api.coverage.every(x=>x>=.9))complete();}
  }
  function circleInput(down,dt){if(down){api.holdLeave+=dt;if(api.holdLeave>=.7){end(true);return;}}else if(circle){end(true);return;}circle=down;}
  function padInput(g,dt){if(!api.active)return;api.padScrub=!!g?.buttons?.[7]&&(g.buttons[7].pressed||g.buttons[7].value>.2);api.padX=Math.abs(g?.axes?.[0]||0)>.12?g.axes[0]:0;api.padY=Math.abs(g?.axes?.[1]||0)>.12?g.axes[1]:0;
    const menu=!!g?.buttons?.[9]?.pressed;if(menu&&!api.prevMenu&&!api.preview&&typeof openPause==='function'){api.waitNeutral=true;api.padScrub=false;openPause();}api.prevMenu=menu;
    if(api.waitNeutral){if(g?.buttons?.some(b=>b.pressed||b.value>.2)){api.padScrub=false;return;}api.waitNeutral=false;}
    api.padCircle=!!(g?.buttons?.[1]?.pressed||g?.buttons?.[1]?.value>.5);if(g){circleInput(api.padCircle,dt);PAD.prev=g.buttons.map(b=>b.pressed||b.value>.5);}}
  const pad=padTick;padTick=function(dt){if(api.active&&(api.preview||!inMenu)){const g=padGet();if(g)PAD.prev=g.buttons.map(b=>b.pressed||b.value>.5);return;}return pad.apply(this,arguments);};
  const player=updatePlayer;updatePlayer=function(dt){if(api.active&&!api.preview){P.vx=P.vy=P.vz=0;P.yaw=startYaw;P.sprint=false;P.inWater=waterAt(P.x,P.y+.35,P.z);P.headWater=waterAt(P.x,P.y+P.eye,P.z);return;}return player.apply(this,arguments);};
  const combat=combatTick;combatTick=function(){if(api.active&&!api.preview){CB.swing=null;CB.aim=null;CB.block=false;return;}return combat.apply(this,arguments);};
  function bathCamera(y=startYaw,at=P){const H=bodyDims(playerDNA(),FAM.age).H*HSC,E=[at.x+Math.sin(y)*H*.95,at.y+H*.92,at.z+Math.cos(y)*H*.95],T=[at.x,at.y+H*.67,at.z];
    for(const point of [[at.x,at.z],[E[0],E[2]]]){const surface=sw119Surface(point[0],at.y+.35,point[1]);if(surface!=null)E[1]=Math.max(E[1],surface+.22);}
    const dx=T[0]-E[0],dy=T[1]-E[1],dz=T[2]-E[2];return{x:E[0],y:E[1],z:E[2],yaw:Math.atan2(-dx,-dz),pitch:Math.asin(dy/Math.hypot(dx,dy,dz))};}
  function pickYaw(at=P){for(const turn of [0,.5,-.5,1,-1,1.6,-1.6,Math.PI]){const yaw=P.yaw+turn,c=bathCamera(yaw,at),H=bodyDims(playerDNA(),FAM.age).H*HSC;let clear=true;for(let t=.2;t<=1;t+=.1)if(cameraBlocked63(at.x+(c.x-at.x)*t,at.y+H*.7+(c.y-at.y-H*.7)*t,at.z+(c.z-at.z)*t)){clear=false;break;}if(clear)return yaw;}return null;}
  const camera=cinematicFrame69;cinematicFrame69=function(){return api.active&&!api.preview?bathCamera():camera.apply(this,arguments);};
  const fov=camFovY;camFovY=function(asp){return api.active&&!api.preview?(asp<1?50:40)*Math.PI/180:fov.apply(this,arguments);};
  const vm=drawViewModel;drawViewModel=function(){if(api.active)return;return vm.apply(this,arguments);};
  const wash0=hyg107Wash;hyg107Wash=function(e,way){if((!e||e===P)&&way==='water'&&!api.finishing){return begin(false);}return wash0.apply(this,arguments);};
  // Legacy context actions must enter this scene before their timed wash can run.
  const action=startAct;startAct=function(a){if(/^Washing in the (river|sea)/i.test(a?.name||'')&&!api.finishing)return begin(false);return action.apply(this,arguments);};
  const washScene=wash108;wash108=function(way,how){if(way==='water'&&!api.finishing)return begin(false);return washScene.apply(this,arguments);};
  HH.on('actionsFor:filter',a=>{if(!canStart())return a;let found=false;for(const o of a)if(/^Wash in the (river|sea)|^Wash$/.test(o.n)){o.n='Bathe in the river';o.fn=()=>begin();found=true;}if(!found)a.push({n:'Bathe in the river',ic:'',fn:()=>begin()});return a;},{id:'actionsFor@riverBath',owner:'codex',order:220001});
  HH.on('poseBones:pose',(A,D,dn,o)=>{if(!o?.riverBath)return;const q=sample(api.phase),lower=sample(api.phase,true);for(const k of PALE_BATH_DATA.keys)q[k]+=(lower[k]-q[k])*(api.lowerMix||0);const [u,v]=api.contact||api.target,wave=Math.sin(api.phase*5.5),active=api.motion;
    A.m=0;A.legs=[.03,-.08,-.03,-.08];A.P0[0]=D.legLen;A.P0[1]=A.P0[2]=0;A.P0[3]=q.roll*.12;A.T1[0]=q.lean*.35;A.T1[1]=(u-.5)*.12;A.T1[2]=q.roll*.4;A.H1[0]=.10+v*.12;A.H1[1]=(u-.5)*.2;
    // Recorded body motion is the base. Controller offsets move its hand contact over the torso.
    A.la=cl(q.la+( .5-v)*.8,-.1,1.65);A.ra=cl(q.ra+(.5-v)*.8,-.1,1.65);
    A.lf=cl(q.lf+(.5-v)*.25+(active*wave*.04),.4,2.4);A.rf=cl(q.rf+(.5-v)*.25-(active*wave*.04),.4,2.4);
    A.lz=q.lz*.8+(u-.5)*.3;A.rz=q.rz*.8+(u-.5)*.3;o._ly=q.ly*.8+(u-.5)*.25;o._ry=q.ry*.8+(u-.5)*.25;o.handRest98='soft';
    for(const side of [-1,1]){const left=side<0,key=left?'l':'r',working=left===(u<.5),tx=(u-.5)*D.shH*.85,ty=D.torso-.10-v*.27+(working?wave*.012*active:0),target=[tx,ty,-Math.max(.09,D.chD)-.035];
      if(!working){target[0]=side*D.shH*.45;target[1]-=.09;}
      const s=contactArm(D,side,target,[q[key+'a'],q[key+'y'],q[key+'z']]);A[key+'a']=s.pitch;A[key+'f']=s.bend;A[key+'z']=s.roll-side*HMB.ab;o['_'+key+'y']=s.yaw;
    }
    o.paleCaptureWrists=[.02,.02];
  },{id:'poseBones:pose@riverBath',owner:'codex',order:1300});
  const draw=drawHumanMesh;drawHumanMesh=function(dn,age,ok,eff,x,y,z,yaw,anim,mvf,t,o,L){const preview=api.active&&api.preview&&CHARLAB.people.some(p=>p.dn===dn),player=dn?.uid===playerDNA().uid;
    if(preview){yaw=Math.PI;const turn=nat95State(dn.uid);turn.bodyYaw=turn.headYaw=yaw;turn.bodyW=0;}
    if(player&&!api.active&&state().undressed&&law.outfit!=='bathRiver1')state().undressed=false;
    if(preview||player&&(api.active||state().undressed)){dn=dnaFor(dn);ok='bathRiver1';o=Object.assign({},o,{riverBath:api.active,face:Object.assign({},o?.face,{smile:.05})});}
    return draw.call(this,dn,age,ok,eff,x,y,z,yaw,anim,mvf,t,o,L);};
  const uniforms=faceUniforms;faceUniforms=function(pr,dn,age,o){const r=uniforms.apply(this,arguments);if(pr?.u?.uBathWet){const own=dn?.uid===playerDNA().uid,wet=o?.riverBath?1:own&&state().wetAt!=null?cl(1-(now71()-state().wetAt)/1.5):0;gl.uniform1f(pr.u.uBathWet,wet);}return r;};
  const props0=drawProps;drawProps=function(){const r=props0.apply(this,arguments);if(api.active&&!api.preview&&HU.frame){const res=HU.res,detail=HU.singleActorDetail;try{HU.res=1.35;HU.singleActorDetail=1.35;drawHumanMesh(playerDNA(),FAM.age,'bathRiver1',null,P.x,P.y,P.z,startYaw,0,0,performance.now()/1000,{riverBath:true},rideL(1));
      if((api.scrub||api.padScrub)&&!S.reduce&&Math.random()<.12)burstCol(P.x-Math.sin(startYaw)*.25,P.y+1.15,P.z-Math.cos(startYaw)*.25,[.8,.9,.95],1,.2);
    }catch(e){api.err=String(e.stack||e);}finally{HU.res=res;HU.singleActorDetail=detail;restoreProgE();}}return r;};
  const arm=vmArm;vmArm=function(h,side,el,skin,sleeve,cuff,vb){if(state().undressed){sleeve=skin;cuff=skin;}return arm.call(this,h,side,el,skin,sleeve,cuff,vb);};
  function ui(){removeUI();document.body.classList.add('riverBath');const style=document.createElement('style');style.textContent='.riverBath > :not(canvas):not(.riverBathControls):not(.riverBathTarget):not(style):not(script):not(#screen){visibility:hidden!important}.riverBathControls{position:fixed;right:max(18px,env(safe-area-inset-right));bottom:max(20px,env(safe-area-inset-bottom));z-index:100000;color:white;display:grid;gap:7px;text-align:right;font:700 18px Impact,Arial,sans-serif;text-shadow:1px 1px 2px #000,-1px -1px 2px #000}.riverBathControls button{font:inherit;text-transform:uppercase;text-align:right;background:none;color:white;border:0;padding:5px 0;touch-action:none;cursor:pointer}.riverBathControls i{font:700 14px Arial;display:inline-grid;place-items:center;width:30px;height:30px;border:2px solid white;border-radius:50%;margin-left:8px;background:#5555;box-shadow:0 0 0 2px #000}.riverBathControls small{font:12px Arial;color:#eee}.riverBathTarget{position:fixed;width:17px;height:17px;border:2px solid #ffffffb0;border-radius:50%;z-index:99998;pointer-events:none;box-shadow:0 0 5px #000}';
    panel=document.createElement('div');panel.className='riverBathControls';panel.append(style);const status=document.createElement('small');status.id='riverBathStatus';status.textContent='Move your hands over every area';panel.append(status);
    const make=(label,glyph)=>{const b=document.createElement('button');b.innerHTML=label+' <i>'+glyph+'</i>';panel.append(b);return b;};
    const scrub=make('Scrub','RT');scrub.title='Hold Xbox RT, Space, or this button';scrub.onpointerdown=e=>{e.preventDefault();scrub.setPointerCapture(e.pointerId);api.scrub=true;};scrub.onpointerup=scrub.onpointercancel=()=>api.scrub=false;
    const move=make('Move hands','LS');move.title='Left stick, WASD, or drag this control';move.onpointerdown=e=>{e.preventDefault();move.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,target:api.target.slice()};};move.onpointermove=e=>{if(drag)api.target=[cl(drag.target[0]+(e.clientX-drag.x)/120,.04,.96),cl(drag.target[1]+(e.clientY-drag.y)/120,.04,.96)];};move.onpointerup=move.onpointercancel=()=>drag=null;
    const dress=make('Leave and dress','B');dress.title='Hold Xbox B or Q; tap this button to dress and leave';dress.onpointerdown=e=>{e.preventDefault();end(true);};
    const leave=make('Finish bathing','B');leave.title='Tap Xbox B or Q to dress and leave';leave.onpointerdown=e=>{e.preventDefault();end(false);};document.body.append(panel);
    reticle=document.createElement('div');reticle.className='riverBathTarget';document.body.append(reticle);
  }
  addEventListener('keydown',e=>{if(!api.active||!['KeyW','KeyA','KeyS','KeyD','Space','KeyQ','Escape'].includes(e.code))return;e.preventDefault();e.stopImmediatePropagation();api.keys[e.code]=true;},true);
  addEventListener('keyup',e=>{if(!api.active||!['KeyW','KeyA','KeyS','KeyD','Space','KeyQ','Escape'].includes(e.code))return;e.preventDefault();e.stopImmediatePropagation();api.keys[e.code]=false;if(e.code==='Escape')end(false);},true);
  addEventListener('mousedown',e=>{if(api.active){e.preventDefault();e.stopImmediatePropagation();}},true);
  function frame(now){try{if(api.active){const pause=!api.preview&&(paused||inMenu);if(panel)panel.style.visibility=pause?'hidden':'';if(reticle)reticle.style.visibility=pause?'hidden':'';const dt=Math.min(.25,Math.max(0,(now-lastFrame)/1000));lastFrame=now;
    if(generation!==startGeneration105){api.active=false;removeUI();generation=startGeneration105;}else if(!api.preview&&(P.hp<startHp||P.hp<=0||IN.on||bmOn)){end(false);}else if(api.preview||!paused&&!inMenu){
      padInput(padGet(),dt);if(!api.active){requestAnimationFrame(frame);return;}
      const x=(api.keys.KeyD?1:0)-(api.keys.KeyA?1:0)+(api.padX||0),y=(api.keys.KeyS?1:0)-(api.keys.KeyW?1:0)+(api.padY||0);scrubStep(dt,api.scrub||api.padScrub||api.keys.Space,x,y);if(api.keys.KeyQ)circleInput(true,dt);else if(circle&&!api.padCircle)circleInput(false,dt);
      const s=document.getElementById('riverBathStatus');if(s)s.textContent=api.clean?'Clean':Math.round(api.coverage.reduce((a,b)=>a+b,0)/6*100)+'% washed';if(reticle){reticle.style.left=(42+api.target[0]*16)+'%';reticle.style.top=(24+api.target[1]*35)+'%';}
    }}}
    catch(e){api.err=String(e.stack||e);}requestAnimationFrame(frame);}
  requestAnimationFrame(frame);
  HH.on('extSave:filter',d=>{d.riverBath1=copy69(CAMP70.riverBath1||{people:{}});return d;},{id:'extSave@riverBath',owner:'codex',order:220001});
  HH.on('extLoad:filter',(r,d)=>{api.active=false;api.scrub=api.padScrub=false;api.keys={};removeUI();CAMP70.riverBath1=d?.riverBath1||{people:{}};if(law.outfit==='bathRiver1')law.outfit=state().savedOutfit||'tunic';state().undressed=false;bodyKey='';return r;},{id:'extLoad@riverBath',owner:'codex',order:220001});
  if(new URLSearchParams(location.search).has('bath')&&CHARLAB.on){const wait=()=>{if(CHARLAB.ready)begin(true);else setTimeout(wait,100);};setTimeout(wait,100);}
  Object.assign(api,{begin,end,canStart,sample,contactArm,bathCamera,pickYaw,scrubStep,circleInput,padInput,state,complete});if(window.__HH_TEST||CHARLAB.on)window.__riverBath=api;return api;
})();
