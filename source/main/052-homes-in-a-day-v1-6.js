/* ===================== [HOMES IN A DAY v1.6] BEGIN ===================== */
/* owner codex. New story homes use real blueprint materials, real crews and
   the existing clock, action, save and dialogue systems. */
(function(){
 'use strict';
 const B16={work:null,guide:true,seen:0,focus:null,last:.0};
 const clock=()=>Math.max(0,dayCount+tod);
 /* 1.10.2: timed homes, shifts and the crew-materials rule apply in every survival world (all story modes and a
    sandbox with Creative off), not only the story campaigns. Creative keeps its free, instant building. */
 const survival=()=>running&&!isCreative();
 const managed=bp=>!!(bp?.dayBuild16&&BP_DEF[bp.type]?.beds);
 const elapsed=bp=>bp.dayBuild16.start==null?0:Math.max(0,clock()-bp.dayBuild16.start);
 const completeCount=bp=>bp.done.reduce((n,x)=>n+(x?1:0),0);
 function allowance(bp){const f=elapsed(bp);return f>=1?bp.list.length:Math.min(bp.list.length-1,Math.floor(bp.list.length*(.12+.88*f)));}
 function phase(bp){const p=completeCount(bp)/Math.max(1,bp.list.length);return p<.3?'foundation':p<.72?'frame and walls':'roof and weatherproofing';}
 function begin(bp){if(bp.dayBuild16.start==null)bp.dayBuild16.start=clock();}
 function register(bp){if(survival()&&BP_DEF[bp?.type]?.beds&&!bp.dayBuild16){bp.dayBuild16={v:1,start:null,player:0,crew:0};B16.focus=bp.id;toast('build16','A home takes one game day once work begins. Press Y at its marker to work a shift, help without skipping time, or inspect the crew.',6500);}return bp;}
 const oldPlace=placeBP;placeBP=function(){const n=bps.length,r=oldPlace.apply(this,arguments);if(r&&bps.length>n)register(bps.at(-1));return r;};
 const oldStartLot=startPlanLot;startPlanLot=function(){return register(oldStartLot.apply(this,arguments));};
 function order(bp){if(!bp._order16||bp._order16.length!==bp.list.length)bp._order16=bp.list.map((_,i)=>i).sort((a,b)=>bp.list[a][1]-bp.list[b][1]);return bp._order16;}
 /* 1.10.2: shifts work on EVERY building site, in every survival world (not Creative).
    - An eight-hour shift fast-forwards the real world simulation (like sleeping), so a hired crew really walks out,
      fells trees or cuts stone, hauls it back and builds. Their materials come from those trips, never from your bag.
      Crews work through the night until the building is done (1.12.2).
    - Helping for a while (normal time), or building by yourself, uses real materials: the crew's stock, then your own.
    - Homes keep their one-game-day rule (managed); other buildings have no time gate. */
 const shiftable=bp=>!!bp&&bps.includes(bp)&&!!BP_DEF[bp.type]&&!isCreative();
 const crewOf=bp=>{const c=BB113.sites[bp.id];return c&&c.k!=='self'?c:null;};
 function build(bp,n,manual,crewOnly){
  if(!bps.includes(bp))return 0;const timed=managed(bp);if(timed)begin(bp);let placed=0;const cap=Math.min((timed?allowance(bp):bp.list.length)-completeCount(bp),n);if(cap<=0)return 0;
  for(const i of order(bp)){if(placed>=cap)break;if(bp.done[i])continue;const [x,y,z,b,it]=bp.list[i];
   if(B[b]?.solid&&overlapsPlayer(x,y,z)){bp.wait='Step outside the unfinished walls';break;}
   const prop=pcell.get(IDX(x,y,z));if(prop&&prop.tid!=='bpmark'){bp.wait='An object is in the way';break;}
   const current=get(x,y,z);
   if(b!==AIR&&current!==b&&it){
    if(manual){const crew=BB113.sites[bp.id];if(crew&&crew.k!=='self'){const raw=BB_RAW113[it]||'log',acc=(bp.acc[it]||0)+EFF_AUTO;if(acc>=1){if(!bbTake113(bp,it)){if(crewOnly&&raw!=='dirt'){bp.wait=ITEMS[raw]?.label||raw;break;}if(raw!=='dirt'&&haveAny(raw)<1){bp.wait=ITEMS[raw]?.label||raw;break;}if(raw!=='dirt')takeItem(raw,1);}}bp.acc[it]=acc>=1?acc-1:acc;}else{if(haveAny(it)<1){bp.wait=ITEMS[it]?.label||it;break;}takeItem(it,1);}}
    else{const acc=(bp.acc[it]||0)+EFF_AUTO;if(acc>=1&&!bbTake113(bp,it)){bp.wait=ITEMS[it]?.label||it;break;}bp.acc[it]=acc>=1?acc-1:acc;}
   }
   if(placeOne(bp,i)===null)break;placed++;bp.wait=null;
  }
  if(placed){bpVer++;if(timed)bp.dayBuild16[manual?'player':'crew']+=placed;try{sfx.place();}catch(_){} }
  if(bpLeft(bp)===0&&(!timed||elapsed(bp)>=1))bpFinish(bp);return placed;
 }
 // Leave the normal construction engine in charge of older saves and all
 // other buildings. New timed homes have one bounded construction owner.
 const oldConstruct=constructTick;constructTick=function(dt){
  const homes=bps.filter(managed),autos=homes.map(bp=>[bp,bp.auto]);
  if(isCreative()){for(const bp of homes)cmpRise(bp);return oldConstruct.apply(this,arguments);}
  for(const [bp]of autos)bp.auto=false;
  try{oldConstruct.apply(this,arguments);}finally{for(const [bp,a]of autos)bp.auto=a;}
  for(const bp of homes){if(!bps.includes(bp)||!bp.auto)continue;town.siteN++;const crew=crewN(bp);if(!crew)continue;
   begin(bp);const budget=Math.max(0,allowance(bp)-completeCount(bp));
   bp.fr=Math.min(budget,(bp.fr||0)+bbRate113(bp,Math.max(1.2,bp.list.length/90)+crew*1.6)*Math.max(0,dt));
   const n=Math.min(32,Math.floor(bp.fr));if(n){const k=build(bp,n,false);bp.fr=Math.max(0,bp.fr-k);}
   if(bpLeft(bp)===0&&elapsed(bp)>=1)bpFinish(bp);
  }
 };
 const oldFinish=bpFinish;bpFinish=function(bp){if(managed(bp)&&!bps.includes(bp))return false;if(managed(bp)&&!isCreative()&&(bp.dayBuild16.start==null||elapsed(bp)<1||bpLeft(bp)>0))return false;const report=managed(bp)&&!isCreative(),r=oldFinish.apply(this,arguments);if(report){B16.lastHome={lot:bp.lot,day:dayCount};hearthEvent63('community','A home was completed after a full building day. Its household now needs shared water, a usable street and a food reserve.');toast('build16','Your home is ready. Talk to a neighbour about streets and supplies: the household needs water, a joined path and food.',6500);}return r;};
 /* a fight stops work only when it involves you: two villagers scuffling nearby do not (damage to you still stops it, below) */
 const npcFight=e=>!!(e&&e._hhFight&&!e._hhFight.done&&e.v&&e.v.foe&&e.v.foe!==P);
 function threat(){const E=CB.engaged,L=CB.lock;return !!(E&&fightActive75(E)&&!npcFight(E)||L&&fightActive75(L)&&(cbHostile(L)||L.brawl)&&!npcFight(L));}
 function safe(bp){return bps.includes(bp)&&!P.dead&&!SURV63.pending&&!CINE69.scene&&!CINE84.on&&!IN.on&&!threat()&&!P.inWater&&Math.hypot(P.x-(bp.x0+BP_DEF[bp.type].W/2),P.z-(bp.z0+BP_DEF[bp.type].D/2))<24;}
 function work(bp,skip){
  if(!safe(bp)){toast('build16','Work from a safe place beside the building.',3500);return false;}
  if(P.stam<12||P.hunger<12||P.thirst<12){toast('build16','Eat, drink and catch your breath before working a building shift.',4500);return false;}
  const crew=crewOf(bp),crewOnly=!!(skip&&crew),timed=managed(bp);
  const remaining=order(bp).map(i=>({i,q:bp.list[i]})).find(({i,q})=>!bp.done[i]&&q[4]&&q[3]!==AIR&&get(q[0],q[1],q[2])!==q[3])?.q;
  if(remaining&&!BB113.sites[bp.id]&&haveAny(remaining[4])<1){toast('build16','Bring '+(ITEMS[remaining[4]]?.label||remaining[4])+'. Your bag and the town store both count.',4500);return false;}
  closePanel();if(timed)begin(bp);
  /* an eight-hour shift lasts eight game hours of real simulation; the world runs fast while it does (see ff below) */
  const dur=skip?8/24*Math.max(1,S.dayLen||10)*60:5,cost=skip?{stam:8.8,hunger:3.6,thirst:5.2}:{stam:4,hunger:.6,thirst:.9};
  B16.work={bp:bp.id,skip,crewOnly,start:clock(),fr:0};FF16.credit=0;if(crewOnly)B16.work.plan=plan(bp,timed,crew);
  const rate=.5+bp.list.length/500; /* one worker's pace, the same pace a crew member builds at */
  startAct({name:(skip?'Working an eight-hour shift: ':'Helping with the ')+phase(bp)+(skip?(crew?' · the crew gathers and builds':''):' · time passes normally'),dur,build16:true,
   tick(dt){if(!safe(bp)){stopAct(false);return;}const W=B16.work;if(!W)return;
    P.stam=Math.max(0,P.stam-dt*cost.stam/dur);P.hunger=Math.max(0,P.hunger-dt*cost.hunger/dur);P.thirst=Math.max(0,P.thirst-dt*cost.thirst/dur);
    if(timed)build(bp,Math.max(1,Math.ceil(bp.list.length/(dur*60))),true,crewOnly);
    else{W.fr=Math.min(3,W.fr+rate*Math.max(0,dt));const n=Math.floor(W.fr);if(n){const k=build(bp,n,true,crewOnly);W.fr-=Math.max(k,bp.wait?n:0);}}
   },end(){const W=B16.work;B16.work=null;
    if(timed&&!skip)build(bp,Math.ceil(bp.list.length*.4),true,false);
    if(!bps.includes(bp))return;
    const pct=Math.round(completeCount(bp)/bp.list.length*100),label=BP_DEF[bp.type].label;
    const sh=crew&&crew.short,note=bp.wait?(crewOnly?(sh?'The crew found no '+(sh==='log'?'trees':'stone')+' within reach of the site.':'The crew is still gathering '+bp.wait+'. They keep working, day and night, or work another shift with them.'):'Still needs '+bp.wait+'.')
      :timed&&elapsed(bp)<1?'The next stage takes time. '+(crew?'You can help again or leave the crew working.':'Come back and work on it again later.')
      :timed?'Bring the remaining materials to finish.':crew?'Work another shift or leave the crew building.':'Keep going when you have more materials.';
    toast('build16',label+': '+pct+'% built. '+note,6000);
   }});return true;
 }
 /* a crew shift: work out the raw materials the shift's blocks will use, so each haul the crew makes keeps
    pace with the work (their trips are real; the loads grow so the shift is supplied, as the rule promises) */
 function plan(bp,timed,crew){const goal=timed?Math.min(bp.list.length,Math.floor(bp.list.length*(.12+.88*Math.min(1,elapsed(bp)+8/24)))):bp.list.length;
  let n=Math.max(0,goal-completeCount(bp));const need={log:0,cobble:0};
  for(const i of order(bp)){if(n<=0)break;const q=bp.list[i];if(bp.done[i]||!q[4]||q[3]===AIR||get(q[0],q[1],q[2])===q[3])continue;n--;const r=BB_RAW113[q[4]];if(r==='log'||r==='cobble')need[r]++;}
  for(const k in need)need[k]=Math.max(0,need[k]-(crew.mat[k]||0));
  /* crew members across the island join you at the site for the shift, unless they are busy with something of their own */
  const f=planFoot(bp),cx=f.x0+f.w/2,cz=f.z0+f.h/2,R=Math.max(f.w,f.h)/2,free=new Set([undefined,null,'','bb113','work','idle','social','park','isl81','service66']);let j=0;
  for(const e of villagers())if(crew.who.includes(bbUid113(e))){e.v.bb113={ph:'pick',t:0};e.v.gk=null;e.v.path=null;
   if(Math.hypot(e.x-cx,e.z-cz)>40&&free.has(e.v.cur)&&bbCanWork113(e)&&!e.hidden&&!e.v.sleeping&&!e.v.follow13){const a=j++*.9;const x=Math.floor(cx+Math.cos(a)*(R+2)),z=Math.floor(cz+Math.sin(a)*(R+2)),g=groundY(x,z);if(g>=0&&standOK(x,g+1,z)){e.x=x+.5;e.z=z+.5;e.y=g+1.05;}else{e.x=cx+R+1.5;e.z=cz;e.y=bp.base+.05;}}}
  return{need,got:{log:0,cobble:0}};}
 {const old=bbWork113;bbWork113=function(e,dt){const W=B16.work,Pl=W&&W.plan;if(!Pl||!ffActive()||BB113.who.get(bbUid113(e))!==W.bp)return old.apply(this,arguments);
  const s=BB113.sites[W.bp];if(!s)return old.apply(this,arguments);
  const st=e.v.bb113,rem=k=>Pl.need[k]-Pl.got[k]-(s.mat[k]||0);if(st&&st.ph==='pick'&&!bbFree113()){const k=s.need&&rem(s.need)>0?s.need:rem('log')>=rem('cobble')?'log':'cobble';if(rem(k)>0){st.raw=k;st.ph='find';}}
  const b={log:s.mat.log||0,cobble:s.mat.cobble||0},r=old.apply(this,arguments);
  const f=Math.min(1,(ACT.cur.t||0)/(ACT.cur.dur||1)/.6);
  for(const k of ['log','cobble']){const got=(s.mat[k]||0)-b[k];if(got>0){const add=Math.max(got,Math.ceil(Pl.need[k]*f)-Pl.got[k]);s.mat[k]=b[k]+add;Pl.got[k]+=add;}}
  return r;};}
 /* fast-forward for eight-hour shifts: the same approach as sleeping (sleepFrame65), up to about 100x, a few
    milliseconds of simulation per frame. Everything keeps running: crews, villagers, weather, wildlife, promises. */
 const FF16={credit:0};
 function ffActive(){return !!(B16.work&&B16.work.skip&&ACT.cur&&ACT.cur.build16);}
 function ff(dt){if(!ffActive())return false;
  FF16.credit=Math.min(6,FF16.credit+Math.min(dt,.05)*100);const end=performance.now()+7;let steps=0;
  while(FF16.credit>1e-7&&steps++<64&&ffActive()){const d=Math.min(.1,FF16.credit);FF16.credit-=d;tick(d);
   if(SURV63.pending||P.dead||inMenu||paused){if(ffActive())stopAct(false);break;}if(performance.now()>=end)break;}
  return true;
 }
 const oldNotebook=open105HoldNotebook;open105HoldNotebook=function(){if(!CINE84.on&&bps.some(managed)){OPEN105.hold=false;uncover105();return true;}return oldNotebook.apply(this,arguments);};
 HH.on('tick:before',()=>{if(!CINE84.on&&bps.some(managed)&&OPEN105.hold){OPEN105.hold=false;uncover105();}},{id:'codex16/work-focus',owner:'codex',order:-160000});
 /* standing at a building site while the crew walks past is not following anyone: no 'why are you following me' quarrels during work */
 const oldReact=reactTick;reactTick=function(){if(ACT.cur?.build16){REACT.fol=null;REACT.folT=0;}return oldReact.apply(this,arguments);};
 const oldDamage=damagePlayer;damagePlayer=function(){const hp=P.hp,r=oldDamage.apply(this,arguments);if(P.hp<hp&&ACT.cur?.build16)stopAct(false);return r;};
 const oldHuman=humanDraw;humanDraw=function(e){const n=HU.q.length,r=oldHuman.apply(this,arguments),sid=e?.v&&BB113.who.get(bbUid113(e)),bp=sid!=null&&bps.find(b=>b.id===sid);if(managed(bp)&&e.working&&e.v.cur==='bb113'&&HU.q.length>n){const q=HU.q.at(-1);if(q.e===e&&!q.o.fight&&!q.o.carry63){q.o.work=false;q.o.act=null;q.o.builder16=true;q.o.obj106={kind:'mallet16'};}}return r;};
 const oldBuilderRig=rig97Write;rig97Write=function(base,L,D,dn,o,A){if(o?.builder16&&!o.fight&&!o.carry63){const p=Math.sin((A.t||0)*5.2),lift=S.reduce?0:Math.max(0,p);A.T1[0]=-.13;A.H1[0]=.18;A.la=-.58;A.lf=-1.15;A.lz=.12;A.ra=-.75-lift*.33;A.rf=-.75-lift*.40;A.rz=-.12;A.P0[0]-=.025;}return oldBuilderRig.apply(this,arguments);};
 const oldTool=b106Geo;b106Geo=function(kind){if(kind!=='mallet16')return oldTool.apply(this,arguments);const m=tw3Mesh();m.box(-.018,-.018,.10,.018,.018,-.30,[.39,.27,.15]);m.box(-.14,-.055,-.38,.14,.055,-.25,[.33,.23,.14]);const v=[];for(let i=0;i<m.V.length;i+=10)v.push(m.V[i]+G106[0],m.V[i+1]+G106[1],m.V[i+2]+G106[2],...m.V.slice(i+3,i+9),21,21,0,3,0,0,0);return new Float32Array(v);};
 const oldStop=stopAct;stopAct=function(done){const was=ACT.cur?.build16,r=oldStop.apply(this,arguments);if(was){B16.work=null;releaseHeldInput();}return r;};
 const oldWorld=HH.direct1203.world;HH.direct1203.world=function(g,B,pr,rl,dt){if(ACT.cur?.build16&&pr(1)){stopAct(false);toast('build16','You stopped working. Completed work and elapsed time are kept.',3000);return true;}return oldWorld.apply(this,arguments);};
 const oldCineReady=cine84Ok;cine84Ok=function(){return !ACT.cur?.build16&&oldCineReady.apply(this,arguments);};
 const oldPose=playerPose63;playerPose63=function(){const o=oldPose.apply(this,arguments);if(ACT.cur?.build16&&!o.fight&&!o.carry63){o.work=true;o.act={u:'craft',uw:1,ut:ACT.cur.t,ud:ACT.cur.dur,v:0};}return o;};
 function deliver(bp){const crew=BB113.sites[bp.id];if(!crew)return false;const left=bbLeft113(bp),need={};for(const k of ['log','cobble'])need[k]=Math.max(0,(left[k]||0)-(crew.mat[k]||0));const missing=Object.entries(need).filter(([k,n])=>haveAny(k)<n);if(missing.length){toast('build16','Still needed: '+missing.map(([k,n])=>(n-haveAny(k))+' '+(ITEMS[k]?.label||k)).join(', ')+'. Nothing was spent.',5000);return false;}for(const [k,n]of Object.entries(need))if(n){takeItem(k,n);crew.mat[k]=(crew.mat[k]||0)+n;}crew.need=null;crew.short=null;crew.left=bbLeft113(bp);for(const e of villagers())if(crew.who.includes(bbUid113(e)))e.v.bb113={ph:'pick',t:0};toast('build16','Materials delivered. The crew can work at the house instead of gathering.',4000);return true;}
 const oldAI=villagerAI;villagerAI=function(e,dt){const sid=e?.v&&BB113.who.get(bbUid113(e)),bp=sid!=null&&bps.find(q=>q.id===sid),v=e?.v,hr=gameHour(),shift=!!bp&&ffActive()&&B16.work.bp===bp.id;if((managed(bp)||shift)&&bbCanWork113(e)&&!bbStoryBusy113(e)&&!e.hidden&&!v.sleeping&&!v.wound11&&!(v.sick>0)&&!e.brawl&&!e.flee&&!e.surr&&!e.ko72&&!e.hold63&&!e.carried63&&!v.captive&&!v.report&&!v.follow13&&!e.cop){const old={x:e.x,y:e.y,z:e.z};v.cur='bb113';e.working=false;const used=bbWork113(e,dt);/* a jump while close to the site means the way in is blocked; from far away it is the long-walk fallback */
   const f16=planFoot(bp),near16=Math.hypot(old.x-(f16.x0+f16.w/2),old.z-(f16.z0+f16.h/2))<Math.max(f16.w,f16.h)/2+10;if(!shift&&near16&&Math.hypot(e.x-old.x,e.z-old.z)>3){Object.assign(e,old);if(v.bb113){v.bb113.ph='build';v.bb113.fail=0;}v.act='Cannot reach the house site. Clear its approach.';e.working=false;}if(managed(bp)&&allowance(bp)<=completeCount(bp)){e.working=false;v.act='Checking the frame while the next stage is prepared';}if(used)return;}return oldAI.apply(this,arguments);};
 function panel(bp){if(!bps.includes(bp))return false;B16.opened=(B16.opened||0)+1;return cmxRender(BP_DEF[bp.type].label+' · building site',()=>{
  const crew=BB113.sites[bp.id],built=Math.round(completeCount(bp)/bp.list.length*100),hours=managed(bp)?Math.max(0,24-elapsed(bp)*24):0;
  const timed=managed(bp);let h='<p>'+built+'% built. '+(!timed?'':bp.dayBuild16.start==null?'One game day of construction begins when work starts.':hours>0?hours.toFixed(1)+' game hours until the full day has passed.':'The full day has passed; finish any remaining work and materials.')+'</p>'+(timed?'<p>Foundation, frame and walls, then roof. The completed home opens only after the day and the actual work are finished.</p>':'');
  h+='<p>'+htmlText67(crew?.names?.length?'Crew: '+crew.names.join(', ')+'. They gather materials and build while present.':'No hired crew. You can build it yourself or hire available builders below.')+'</p>';
  if(bp.wait)h+='<p>Still needed: '+htmlText67(bp.wait)+'.</p>';
  if(crew)h+=cx('Deliver raw materials to this crew',()=>{deliver(bp);panel(bp);});
  h+=cx('Work a shift · advance eight game hours',()=>work(bp,true));h+=cx('Help for a while · keep normal time',()=>work(bp,false));
  h+='<p class="small">Work costs stamina, food and water. '+(crew&&crew.k!=='self'?'On an eight-hour shift the world runs fast and the crew works it with you, at any hour: they walk out, fell trees or cut stone, haul it back and build. You do not need to bring materials. Helping for a while uses the crew’s stock, then your own.':'Building by yourself uses real materials from your bag and the town store.')+' Eight-hour shifts also advance the island clock, including other promises and dangers. B stops work; the time already spent stays spent.</p>';
  if(!crew)for(const opt of bbCrewOpts113(bp.type).filter(x=>x.k!=='self'&&x.ok))h+=cx(opt.label+' · '+opt.fee+' coins',()=>{if(bbPay113(opt.fee)){bbAssign113(bp,opt.k,opt.fee);panel(bp);}else toast('build16','You need '+opt.fee+' coins.',3500);});
  if(crew)h+=cx('Release the crew and finish by hand',()=>{delete BB113.sites[bp.id];bbWho113();bp.auto=false;const l=lotOf(bp.lot);if(l){l.auto=false;l.manual=true;}panel(bp);});
  h+=cx('Cancel this building plan',()=>cmxRender('Clear this building site?',()=>'<p>Already used materials and paid wages will not be returned. The unfinished building and site will be cleared.</p>'+cx('Clear the unfinished site',()=>{const lot=lotOf(bp.lot),i=bps.indexOf(bp);if(i>=0)bps.splice(i,1);delete BB113.sites[bp.id];bbWho113();if(lot)clearForPlayer68(lot);town.anaVer=-1;worldVer++;ovDirty=true;B16.focus=null;closePanel();}),()=>panel(bp)));
  h+=cx('Track this building site',()=>{B16.focus=bp.id;try{followCampaign70({x:bp.x0,y:bp.base,z:bp.z0},(managed(bp)?'Build a home':'Build the '+BP_DEF[bp.type].label)+' · '+phase(bp));}catch(_){}});return h;
 },closePanel);}
 function requestPanel(bp){B16.requested=(B16.requested||0)+1;const gen=startGeneration105;setTimeout(()=>{if(!running||P.dead||gen!==startGeneration105||!bps.includes(bp))return;closePanel();panel(bp);},110);return true;}
 const oldLotPanel=openLotPanel;openLotPanel=function(lot){const bp=lot&&bpOfLot(lot);return managed(bp)&&!isCreative()?requestPanel(bp):oldLotPanel.apply(this,arguments);};
 const oldUse=bpUse;bpUse=function(bp){return managed(bp)&&!isCreative()?requestPanel(bp):oldUse.apply(this,arguments);};
 const oldSave=bpsSave;bpsSave=function(){const data=oldSave.apply(this,arguments);for(const q of data){const bp=bps.find(b=>b.id===q.id);if(bp?.dayBuild16)q.dayBuild16={...bp.dayBuild16};}return data;};
 const oldLoad=bpsLoad;bpsLoad=function(data){const r=oldLoad.apply(this,arguments);for(const q of data||[]){const bp=bps.find(b=>b.id===q.id),v=q.dayBuild16;if(bp&&v?.v===1)bp.dayBuild16={v:1,start:Number.isFinite(v.start)?v.start:null,player:Math.max(0,+v.player||0),crew:Math.max(0,+v.crew||0)};}B16.work=null;return r;};
 // Contextual coaching reuses the existing objective card and quest marker.
 function lesson(){const bp=bps.find(b=>b.id===B16.focus&&managed(b));if(bp)return{title:'A home that will stand',text:'D-pad Down opens the Build Book. Y at the marker opens shifts, normal-time help and crew details. '+Math.round(completeCount(bp)/bp.list.length*100)+'% built; '+Math.max(0,24-elapsed(bp)*24).toFixed(1)+'h of the build day remain.'};
  const qs=HH.civic15.state().projects,q=qs.slice().reverse().find(q=>q.completed==null||q.status==='neglected');if(!q)return B16.lastHome&&!qs.length?{title:'A home needs a neighbourhood',text:'Your home is ready. Talk to an adult neighbour and choose Talk about our streets and supplies. Agree how the well, street and food reserve will serve the households.'}:null;
  let text;if(!q.funded)text='Bring the listed materials to the marked site. Press Y and choose Fit the materials. Tap Menu, then Promises and public works, to see what is missing.';
  else if(q.status==='ready')text='The actual work is ready. Find '+q.name+' and choose Inspect '+EsmaruCivicStories.TYPES[q.type].title+'. The service opens after the neighbours check it.';
  else if(q.type==='route')text=BB113.walk?'Walk the route. Y finishes it, B cancels. D-pad Up raises a bridge; Down lowers a passage. Keep both marked ends connected.':'D-pad Down: Build Book. Choose Footpath, then Walk the road. Begin at the marked approach; walk to the other end, then press Y.';
  else if(q.type==='water')text='D-pad Down: Build Book. Place a Village Well near the marker with Y. Existing wells count. Ask the neighbour to inspect it once supplies are fitted.';
  else text='D-pad Down: Build Book. Place a chest near the marker with Y. Deliver six ready meals. Food runs out when people collect it; restock through the agreement.';
  return{title:EsmaruCivicStories.TYPES[q.type].title,text};
 }
 const oldObjective=objectiveTick837;objectiveTick837=function(){const r=oldObjective.apply(this,arguments);if(!B16.guide||!running||!guideShow837()||realFight837()||document.body.classList.contains('lawOn'))return r;const q=lesson();if(!q)return r;
  const el=document.getElementById('obj837');if(!el)return r;el.classList.remove('hidden','dark108');const key=q.title+':'+q.text;if(B16.lastLesson!==key){B16.lastLesson=key;B16.lessonAt=performance.now();}el.classList.toggle('quiet1199',performance.now()-(B16.lessonAt||0)>9000);document.body.classList.add('obj837');el.querySelector('small').textContent=(bbDark113()?'THE DARK PATH':'FIRST LIGHT')+' · BUILDING THE TOWN';el.querySelector('b').textContent=q.title;el.querySelector('p').textContent=q.text;el.dataset.k='learn16:'+q.title+':'+q.text;return r;
 };
 const pages={
  water:['A bucket is easy to promise. Fit a real well, and keep the work paid so every household can draw water.','Tap D-pad Down for the Build Book. Select Village Well and Place it. Aim at clear ground near the work marker and press Y. An existing well counts.','Bring two rope and four cobble. Press Y at the well and choose Fit the materials, then return for inspection. The agreement explains its cost and upkeep.'],
  route:['A road needs to work for someone carrying a full jar. We will judge the joined street, not the line you meant to draw.','Tap D-pad Down. In Roads choose Footpath and Walk the road. Begin at the marked approach, walk the route and press Y to finish. B cancels.','During a survey, D-pad Up raises the crossing and Down lowers it. A blocked route spends nothing. Mark the other end from Menu, Promises and public works. Then ask us to inspect.'],
  reserve:['A store needs food inside it and terms people can rely on. A chest alone cannot feed a late household.','Place a chest from the Build Book near the marked store. Deliver four logs and six ready meals through its public agreement.','Neighbours will collect the actual meals. When it empties, bring six more. Shared upkeep needs coins; exclusion orders save that payment by shutting households out.'],
  home:['Choose level space close to a path. The builders make a terrace; the doorway and the approach must stay clear.','Tap D-pad Down and choose a house in the Build Book. Choose who builds, lay the blueprint with Y, and use RB to rotate it while aiming.','In a story world the house takes one game day. Y at the marker lets you work eight-hour shifts, help at normal speed, or check a real crew. Gather the materials first.']};
 function teach(e,type='home',page=0){const lines=pages[type]||pages.home;return playStoryScene69({id:'teach16',actor:e,title:e.v.name+' · building together',line:lines[page],gesture:'listen',choices:[
  {id:'book',text:'Show that page of the Build Book.',run:()=>{endStoryScene69();closePanel();const key=type==='route'?'road:1':type==='water'?'r:well':type==='reserve'?'r:chest':'p:cabin';BB113.sel=key;const tab=BB_TABS113.find(([t])=>bbSections113(t).some(s=>s.items.some(i=>i.key===key)))?.[0]||'house';bbOpen113(tab);}},
  {id:'next',text:page+1<lines.length?'Explain the next step.':'What about building a home?',run:()=>teach(e,page+1<lines.length?type:'home',page+1<lines.length?page+1:0)},
  {id:'leave',text:'Let me try it.',run:endStoryScene69}]});}
 HH.on('actionsFor:filter',function(a){const site=tgt?.prop?.bpid&&bps.find(b=>b.id===tgt.prop.bpid);if(Array.isArray(a)&&shiftable(site))a.unshift({n:managed(site)?'Work on this house':'Work on this site',fn:()=>requestPanel(site)});const e=tgtEnt;if(Array.isArray(a)&&e?.v&&!e.dead&&!e.hold63&&!e.carried63&&!e.ko72&&!e.v.captive&&(e.v.age??30)>=18){a.push({n:'Teach me how to build our town',story105:true,fn:()=>{const q=HH.civic15.state().projects.slice().reverse().find(q=>q.completed==null);teach(e,q?.type||'home');}});}return a;},{id:'codex16/building-lessons',owner:'codex',order:160000});
 const oldDetail=bbDetail113;bbDetail113=function(it){let h=oldDetail.apply(this,arguments);if(survival()&&it?.d?.beds)h=h.replace('<div class="bbCrewT">','<p class="bbWarn">Homes take one game day of construction. Press Y at the marker to work an eight-hour shift (with a crew, they bring the materials), help in normal time, or check the crew. Building by yourself uses your own materials.</p><div class="bbCrewT">');return h;};
 HH.on('extSave:filter',d=>{d.buildGuide16={guide:B16.guide,focus:B16.focus,lastHome:B16.lastHome||null};return d;},{id:'codex16/guide-save',owner:'codex',order:160000});
 HH.on('extLoad:after',d=>{B16.guide=d?.buildGuide16?.guide!==false;B16.focus=d?.buildGuide16?.focus||null;B16.lastHome=d?.buildGuide16?.lastHome||null;B16.work=null;},{id:'codex16/guide-load',owner:'codex',order:160000});
 HH.build16={clock,allowance,elapsed,phase,work,panel,teach,lesson,state:B16,register,build,deliver,ff,shiftable};
})();
/* ===================== [HOMES IN A DAY v1.6] END ===================== */

/* ===================== [PALM AND LIGHT v1.6] BEGIN ===================== */
/* owner codex. A photo-informed fictional Keilan home and adjustable cinema. */
(function(){
 'use strict';
 function palmGen(){const L=[],cx=5,cz=5,put=(x,y,z,b)=>L.push([x,y,z,b]);
  for(let x=0;x<11;x++)for(let z=0;z<11;z++){const r=Math.hypot(x-cx,z-cz),wall=r>=3.2&&r<=4.0,door=x===5&&z>=8;
   if(r<=4)put(x,-1,z,'dirt');if(wall)for(let y=0;y<3;y++)if(!door||y>=2)put(x,y,z,y===0?'log':'planks');
   for(let y=3;y<=7;y++){const rad=4.7-(y-3)*1.05;if(rad<.5){if(x===5&&z===5)put(x,y,z,'thatch');}else if(r<=rad&&r>=rad-1.15)put(x,y,z,'thatch');}
  }return L;
 }
 function palmMesh(h){const M=tw3Mesh(),g=h.y+1,cx=5.5,cz=5.5,wood=[.33,.23,.13],reed=[.48,.39,.23],thatch=[.49,.40,.24],N=40;
  const P=(a,r,y)=>[cx+Math.sin(a)*r,y,cz+Math.cos(a)*r];
  for(let k=0;k<N;k++){const a=k/N*Math.PI*2,b=(k+1)/N*Math.PI*2,m=(a+b)/2,door=Math.abs(Math.atan2(Math.sin(m),Math.cos(m)))<.22;
   M.quad([cx,g+.015,cz],P(b,3.55,g+.015),P(a,3.55,g+.015),P(a,3.55,g+.015),[.39,.32,.22]);
   if(!door){M.quad(P(a,3.57,g),P(b,3.57,g),P(b,3.57,g+2.65),P(a,3.57,g+2.65),M.jit(reed,k,.13));
    M.quad(P(b,3.5,g),P(a,3.5,g),P(a,3.5,g+2.65),P(b,3.5,g+2.65),M.jit(reed,k+7,.12));
    for(let j=0;j<3;j++)M.beam(P(a,3.61,g+.25+j*.85),P(b,3.61,g+.25+j*.85),.055,.045,wood);
   }
   for(let band=0;band<6;band++){const t0=band/6,t1=(band+1)/6,r0=4.65*(1-t0)+.10,r1=4.65*(1-t1)+.10,y0=g+2.65+3.8*t0,y1=g+2.65+3.8*t1,jit=(hash3(k,band,16,SEED)-.5)*.09;
    M.quad(P(b,r0,y0+jit),P(a,r0,y0+jit),P(a,r1,y1),P(b,r1,y1),M.jit(thatch,k+band*19,.12));
    M.quad(P(a,r0-.06,y0-.10+jit),P(b,r0-.06,y0-.10+jit),P(b,r1-.04,y1-.10),P(a,r1-.04,y1-.10),[.30,.24,.15]);
    if(band===0&&k%2===0)M.beam(P(m,4.69,g+2.69),P(m,4.75,g+2.50+hash3(k,1,1,SEED)*.1),.07,.04,thatch);
   }
  }
  for(let k=0;k<12;k++){const a=k/12*Math.PI*2;if(Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))<.2)continue;M.beam(P(a,3.59,g-.05),P(a,3.59,g+2.75),.14,.14,wood);M.beam(P(a,4.55,g+2.62),[cx,g+6.35,cz],.10,.11,[.27,.19,.11]);}
  for(const x of [4.95,6.05])M.beam([x,g,9.1],[x,g+2.4,9.1],.17,.17,wood);M.beam([4.9,g+2.35,9.1],[6.1,g+2.35,9.1],.15,.16,wood);
  return M.V;
 }
 const fin=[['door',5,9,0,0],['bed',3,4,0,0],['bed',7,4,0,0],['hearth',5,5,0,0],['jars81',7,6,0,0]];
 const def={label:'Keilan Palm House',W:11,D:11,h:9,beds:2,theme:'Keilan homes',gen:palmGen,fin,mesh:palmMesh};
 HH.city1205.prefabs.keilan_palm16=def;
 defPlan('keilan_palm16',def.label,'home',11,11,'A Keilan adaptation informed by Taíno bohío reconstructions: timber posts, woven palm walls, an earth floor and a broad palm-thatch roof. Wide eaves shed rain; a clear front entrance serves two beds. It is a game interpretation, not a measured historic reconstruction.',palmGen,{...def,city1205:true,tier:1,mark:[5,10],rent:1,lv:1});
 const oldLock=bbPlanLocked113;bbPlanLocked113=function(d){if(d?.id==='keilan_palm16')return isCreative()||BB113.isl.asked?'':'Ask an Original to teach the palm-house craft.';return oldLock.apply(this,arguments);};
 HH.on('actionsFor:filter',function(a){const e=tgtEnt;if(Array.isArray(a)&&e?.v?.native63&&!e.dead&&!e.hold63&&!e.carried63&&!e.ko72&&!e.v.captive&&(e.v.age??30)>=18&&!BB113.isl.asked)a.push({n:'Learn the Keilan palm-house craft',story105:true,fn:()=>playStoryScene69({id:'palm16-teaching',actor:e,title:e.v.name+' · the palm house',line:'We choose straight posts, bind the walls and lay the palm so the rain leaves the roof. Keep the ground dry and the doorway clear. Learning the shape does not give you the land beneath it.',choices:[{id:'learn',text:'Teach me. We will choose the site together.',run:()=>{BB113.isl={asked:true,by:e.v.name,day:dayCount};endStoryScene69();toast('palm16','Keilan Palm House learned. D-pad Down opens the Build Book. Choose a clear, agreed site.',6000);}},{id:'more',text:'Tell me how we should build.',run:()=>HH.build16.teach(e,'home')},{id:'leave',text:'I will return when I am ready.',run:endStoryScene69}]})});return a;},{id:'codex16/palm-craft',owner:'codex',order:160010});
 // An intensity setting, independent of the fixed controller layout.
 const amount=()=>clamp(Number.isFinite(S.cinema16)?S.cinema16:.35,0,1);
 function settings(back){return cmxRender('Cinematic camera and lighting',()=>'<p>Camera intensity changes gentle breathing and scene framing. Your chosen first-person or third-person view stays in use. Reduce motion stops the added camera movement.</p>'+cx('Camera intensity: '+Math.round(amount()*100)+'% · change',()=>{S.cinema16=(Math.round(amount()*4)+1)%5/4;saveSettings();settings(back);})+cx('Reduce motion: '+(S.reduce?'On':'Off'),()=>{S.reduce=!S.reduce;saveSettings();settings(back);})+cx('Building lessons: '+(HH.build16.state.guide?'On':'Off'),()=>{HH.build16.state.guide=!HH.build16.state.guide;saveGame(false);settings(back);})+'<p class="small">Lighting keeps night silhouettes and nearby faces readable. No letterboxing is added to ordinary play. Touch and controller use the same settings.</p>',back||closePanel);}
 if(HH.handheld1202){const h=HH.handheld1202,old=h.openHub;h.openHub=function(){const r=old.apply(this,arguments),box=document.querySelector('#hh1202-hub .hh1202-buttons');if(running&&box&&!document.getElementById('cinema16-open')){const b=document.createElement('button');b.id='cinema16-open';b.className='btn';b.textContent='Cinematic camera and lighting';b.onclick=()=>h.runWorld(()=>settings(()=>{closePanel();h.openHub();}));box.appendChild(b);}return r;};}
 HH.on('settingsScreen:after',function(){if(!scr.querySelector('.panel')||scr.querySelector('#cinema16-setting'))return;const b=document.createElement('button');b.className='btn';b.id='cinema16-setting';b.textContent='Cinematic camera and lighting';b.onclick=()=>settings(()=>settingsScreen());scr.querySelector('.panel').appendChild(b);},{id:'codex16/cinema-settings',owner:'codex',order:160000});
 const oldCamera=cameraFrame63;cameraFrame63=function(){const r=oldCamera.apply(this,arguments),k=S.reduce?0:amount();if(!k||IN.on||CAS.on||CINE69.scene||CINE84.on||CB.aim||realFight837())return r;
  const dy=Math.sin(performance.now()/1000*1.1)*.004*k;
  const dx=thirdPerson63()?Math.cos(P.yaw)*.24*k:0,dz=thirdPerson63()?-Math.sin(P.yaw)*.24*k:0;
  if(!cameraBlocked63(camEx+dx,camEy+dy,camEz+dz)&&!camSolid106(camEx+dx,camEy+dy,camEz+dz,.2)){camEx+=dx;camEy+=dy;camEz+=dz;}return r;
 };
 const oldLight=darkHouseLight110;darkHouseLight110=function(sk){const r=oldLight.apply(this,arguments);if(!running||IN.on||CAS.on)return r;const n=clamp(1-skyDay(),0,1),k=amount();
  r.lvl=Math.max(r.lvl,.13+n*.055);if(Array.isArray(r.sc))r.sc=r.sc.map((v,i)=>v*(1+([-.015,.005,.035][i])*n*k));return r;
 };
 HH.art16={palmMesh,settings,amount};
})();
/* ===================== [PALM AND LIGHT v1.6] END ===================== */

/* ===================== [BEFORE THE SECOND RAIN v1.7] BEGIN ===================== */
/* owner codex. One housing story uses real people, repairs, title, blueprints and movement. */
(function(){
 'use strict';
 const API=window.EsmaruHousingStories;if(!API)return;
 let M=API.create(),scan=0;const errors=[];
 const id=e=>String(uid68(e)),alive=e=>!!(e?.v&&!e.dead&&!e._dyT&&(e.v.age??30)>=18),people=()=>villagers().filter(alive);
 const person=i=>people().find(e=>id(e)===String(i)),q=()=>M.state(),original=e=>!!(e?.v?.native63||HH.weight12?.peopleOf(e)==='keilan');
 const active=()=>running&&!demo94IsSandbox()&&q().stage!=='idle';
 const available=k=>(inv[k]||0)+(town.stock[k]||0),esc=htmlText67;
 const safe=e=>alive(e)&&!e.hidden&&!e.v.sleeping&&!e.v.captive&&!e.hold63&&!e.carried63&&!e.ko72&&!e.brawl&&!e.flee&&!e.cop&&!e.v.report&&!e.v.follow13&&!e.v.wound11&&!(e.v.sick>0);
 const note=t=>{M.note(dayCount,t);hearthEvent63('community',t);};
 const later=f=>{const gen=startGeneration105;setTimeout(()=>{if(gen!==startGeneration105||!running)return;if(CINE69.scene)endStoryScene69(false);closePanel();f();},110);};
 function homeOf(e){const p=e?.v&&propById(e.v.home);if(!p)return null;const l=p.lot&&lotOf(p.lot);if(l&&l.state==='done')return{x:l.x,z:l.z,y:l.y,W:l.W,D:l.D,lot:l.id,door:homeDoor(p)||{x:p.cx,y:p.y,z:p.cz},name:l.name};const h=(CAMP70.homes||[]).find(h=>!h.ruined&&h.residents.includes(uid68(e)));return h||null;}
 function ownerHome(){return homeOf(person(q().owner))||q().home;}
 function plotFor(e){const h=homeOf(e);if(!h)return null;const cx=h.x+h.W/2,cz=h.z+h.D/2;
  const existing=lots.filter(l=>l.state==='done'&&!l.player&&(!l.owner||l.owner==='player'||l.use==='community')&&BP_DEF[l.plan]?.beds>=2&&!residentsOf(l).length&&Math.hypot(l.x+l.W/2-cx,l.z+l.D/2-cz)<65&&props.some(p=>p.lot===l.id&&['door','housedoor'].includes(p.tid))).sort((a,b)=>Math.hypot(a.x-cx,a.z-cz)-Math.hypot(b.x-cx,b.z-cz))[0];if(existing)return{x:existing.x+existing.W/2,z:existing.z+existing.D/2,y:existing.y+1,r:13,existing:existing.id};
  for(let r=19;r<=55;r+=5)for(let a=0;a<16;a++){const x=Math.round(cx+Math.cos(a/16*6.2832)*r),z=Math.round(cz+Math.sin(a/16*6.2832)*r);if(x<15||z<15||x>SX-16||z>SZ-16)continue;const S=bpSite('keilan_palm16',0,x,z);if(!S.ok)continue;const st=HH.life1205.spot(x,z,2);if(!st||Math.hypot(st[0]-x,st[2]-z)>9)continue;return{x,z,y:S.base||groundY(x,z)+1,r:13};}return null;
 }
 function start(owner,quiet=false){if(active())return false;const os=owner?[owner]:people().filter(original),o=os.find(e=>homeOf(e)&&plotFor(e));if(!o){toast('housing17','A living Original household with a usable home and a clear nearby building site is needed. No residents were created or changed.',6500);return false;}
  const crew=people().filter(e=>!original(e)&&(campaignOn70()?CREW112.includes(e.v.name):true)&&!e.v.captive).slice(0,7);if(!crew.length){toast('housing17','Bring newcomers to the town first. Creative tools can create residents; an empty island stays empty until you do.',6000);return false;}
  const C=crew.map(e=>({id:id(e),name:e.v.name}));M.start({kind:campaignOn70()?'crew':'town',owner:id(o),ownerName:o.v.name,home:(()=>{const h=homeOf(o);return{x:h.x,y:h.y,z:h.z,W:h.W,D:h.D,lot:h.lot||null,door:{x:h.door.x,y:h.door.y,z:h.door.z}};})(),crew:C,plot:plotFor(o),day:dayCount,clock:dayCount+tod,repaired:campaignOn70()&&o.v.name==='Willa Reed'&&CAMP70.repair.done});M.priority(C.slice(0,2).map(e=>e.id));makeNotice();saveGame(false);if(!quiet)talk(o);else toast('housing17','The repair is done. Your crew still needs homes. Speak to '+o.v.name+' about an agreed parcel, or read the housing chapter from Menu.',6500);return true;
 }
 PROP_TYPES.housing17={...PROP_TYPES.tally70,id:'housing17',cat:'Hidden',label:'Housing agreement and parcel boundary',w:1,d:1,h:1,block:false,parts:[[-.3,.45,0,.07,.9,.07,[.36,.25,.14],0],[.3,.45,0,.07,.9,.07,[.36,.25,.14],0],[0,.75,0,.8,.4,.08,[.81,.74,.56],0]]};
 function notice(){return q().plot&&props.find(p=>p.tid==='housing17'&&Math.hypot(p.cx-q().plot.x,p.cz-q().plot.z)<19);}
 function makeNotice(){if(!active()||notice())return false;const p=HH.life1205.spot(q().plot.x,q().plot.z+q().plot.r+2,2);if(!p)return false;addProp('housing17',Math.floor(p[0]),Math.floor(p[1]),Math.floor(p[2]),0,{});return true;}
 function scene(e,line,choices){if(!safe(e)){toast('housing17','Speak when the neighbour is awake, nearby and safe.',3500);return false;}if(Math.hypot(e.x-P.x,e.z-P.z)>5){followCampaign70(e,'Speak to '+e.v.name);return false;}return playStoryScene69({id:'housing17',actor:e,title:e.v.name+' · Before the Second Rain',line,gesture:'listen',choices:choices.concat([{id:'leave',text:'Let me think about it.',run:endStoryScene69}])});}
 function talk(e){if(!active())return start(original(e)?e:null);const Q=q(),owner=person(Q.owner);
  if(!owner&&original(e)){const h=homeOf(e),same=h&&Q.home&&Math.hypot(h.x-Q.home.x,h.z-Q.home.z)<2;if(same)return scene(e,'The person you spoke to is gone. This is still our household, and those are still our promises. I can speak for us now.',[{id:'represent',text:'Carry the household agreement forward.',run:()=>{M.represent(id(e),e.v.name,dayCount);if(Q.lot&&Q.terms==='shared')title(lotOf(Q.lot));later(board);}}]);}
  if(Q.independent.includes(id(e)))return scene(e,'I found a place for myself here. I am still your neighbour. That does not mean I am waiting for your orders.',[{id:'where',text:'How is your new life treating you?',run:()=>scene(e,e.v.job?'There is work, and people who expect me back tomorrow. Ask what this place needs, and I may help.':'A roof and a place at somebody\u2019s table. That is enough to begin with.',[{id:'work',text:'What does the neighbourhood need?',run:()=>later(()=>HH.civic15.offer(e))}])}]);
  if(original(e)&&id(e)!==Q.owner){const lines={
   'Asha Wren':'A doorway is not a boundary. Leave room to carry a basket between our homes, and do not put your fence across the path we agreed to keep.',
   'Ivo Reed':'Walk the approach carrying something heavy before you call it finished. A straight line on your plan can be a bad road underfoot.',
   'Kellan Fen':'Write the household in the agreement. Names outlast the person holding the pen. The charter left ours out once already.',
   'Lina Fen':'A dry bed, a door that holds, and somebody to keep the fire. Start there. Fine walls do not excuse forgetting any of them.',
   'Mira Vale':'A loan of ground and a sale are different promises. I will help put the words where both households can read them.',
   'Nessa Clay':'We have room for neighbours. That is not the same as having nothing of our own. Tell us where the water and the working space will go.',
   'Amara Vale':'You will hear our doors at night from that house. Decide now whether another household calling for help is your business.',
   'Toma Fen':'There has to be room to work outside as well as sleep inside. Do not fill every clear patch and then ask where the pots should dry.',
   'Soren Moss':'The Keeping is something you do tomorrow too. A housewarming is easy. Keep wood, water and somebody at the door after the visitors leave.',
   'Dara Wren':'People will walk between these houses long after your builders go home. Let us choose the paths together.',
   'Oren Clay':'Somebody will have to carry food home by this route in the rain. Make that person part of your plan.',
   'Tobin Moss':'A household needs a little privacy as well as neighbours. Leave space between the windows and the working yard.',
   'Bram Vale':'If the lane cannot take a horse, say so before somebody brings a cart down it. Build for the traffic you actually want.',
   'Willa Reed':'Build beside a household and you become part of what it has to live with. Remember that when the first house is finished.'};
   return scene(e,Q.terms==='seized'?'You claimed ground the household uses. They have told us what happened. Do not expect a new building to make that disappear.':lines[e.v.name]||'Leave our household its ground and its way to water. Ask us what will change before you put a wall across it.',[{id:'work',text:'What does your household need in practice?',run:()=>{endStoryScene69();later(()=>HH.civic15.offer(e));}},{id:'plan',text:'Let us look at the actual housing plan.',run:()=>later(board)}]);
  }
  if(id(e)!==Q.owner){const n=e.v.name,line=n==='Gil'&&Q.terms==='seized'?'You put the charter to use. Keep a proper place for our people in what comes next.':n==='Gil'?'Your paper says land, and our beds are still under the sky. How much of our timber are you giving away?':n==='Samuel'?'A house is a promise somebody has to live inside. Ask whose ground it stands on before you promise it to me.':n==='Inés'?'You can call this patience. I call it another night with my bedding wet. Tell me who gets a roof first.':Q.kind==='town'?'Some people here are still waiting for a permanent roof. Tell us who gets a place first, and how the rest are meant to live until then.':'We came with you, and you are asking us to wait while somebody else sets the terms. We need homes of our own.';
   return scene(e,line,[{id:'terms',text:'We will build on agreed ground.',run:()=>scene(e,'Then tell us what it costs, who builds, and who has to wait. A promise is not a blanket.',[{id:'ledger',text:'Let us look at the housing plan.',run:()=>later(board)}])},{id:'take',text:'I could claim the parcel under the charter.',run:()=>later(confirmSeize)}]);}
  if(Q.stage==='repair')return scene(e,'You ask for ground while our door will not hold. Mend what is already sheltering people. Then we can talk about the place beside us. Helping does not buy the land.',[{id:'repair',text:'Show me the repair and the materials.',run:()=>later(repairPanel)},{id:'take',text:'The charter lets me claim it.',run:()=>later(confirmSeize)}]);
  if(Q.stage==='terms')return scene(e,'Repair is not a sale. Our household keeps title. We choose the boundary together, keep the path and water open, and pay anyone we ask to build. Your people may make a home beside us on those terms.',[{id:'agree',text:'Keep your title. We will share the path and water.',run:()=>{M.agree('shared',dayCount);BB113.isl={asked:true,by:e.v.name,day:dayCount};addFriend(e,4);note('The household’s retained title was recorded publicly. Most of the crew had wanted a claim instead.');later(board);}},{id:'design',text:'What should the house be made from?',run:()=>later(designPanel)},{id:'take',text:'I will claim the used parcel instead.',run:()=>later(confirmSeize)}]);
  if(Q.terms==='seized')return scene(e,'You put your name over ground we use. Our house has not moved, and neither has the path. Do not call that an agreement.',[{id:'plan',text:'Show me what has been built.',run:()=>later(board)}]);
  return scene(e,Q.stage==='settled'?'They have reached the house. Now keep the water and path open, and remember whose ground you promised to respect.':'Show us a house people can reach, with room for those you named. We will inspect the door, the route and the water together.',[{id:'inspect',text:'Inspect the promised home.',run:()=>later(inspect)},{id:'plan',text:'Review our boundary and housing plan.',run:()=>later(board)}]);
 }
 function repairPanel(){const h=ownerHome();if(!h)return board();const door=props.find(p=>['door','housedoor'].includes(p.tid)&&(h.lot?p.lot===h.lot:campaignHomeProp70(h,p)));if(!door){toast('housing17','This household needs an actual home and entrance before its door can be repaired. Rehouse them or restore the building first.',6000);return board();}cmxRender('Repair the existing home',()=>'<p>Three logs repair the door bar. The actual home and door must remain. Stand outside its entrance. A repair already completed in First Light counts.</p>'+cx('Mark the household entrance',()=>followCampaign70(h.door,'Repair '+q().ownerName+'\u2019s door'))+cx('Work on the door bar',()=>{
   if(!nearHouse(h)){toast('housing17','Go to the marked door, outside and clear of combat.',4000);return;}
   if(campaignOn70()&&q().ownerName==='Willa Reed'){if(CAMP70.repair.done){M.repair(dayCount);board();return;}if(available('log')<3&&!isCreative()){toast('housing17','Bring three logs. Nothing was spent.',3500);return;}
    if(isCreative()){stockAdd('log',Math.max(0,3-(town.stock.log||0)));M.assist('repair supplied in Creative',dayCount);}const missing=Math.max(0,3-(town.stock.log||0));if(missing){inv.log=(inv.log||0)-missing;stockAdd('log',missing);}if(repairFirstDoor70('town'))closePanel();else{if(missing){inv.log=(inv.log||0)+missing;stockAdd('log',-missing);}toast('housing17','Finish the current door work, or clear the doorway and try again.',4500);}return;}
   if(!isCreative()&&available('log')<3){toast('housing17','Bring three logs. Nothing was spent.',3500);return;}closePanel();startAct({name:'Fitting a new door bar',dur:5,housing17:true,tick(){if(!nearHouse(h))stopAct(false);},end(){if(!nearHouse(h)||(!isCreative()&&available('log')<3))return;if(!isCreative())takeItem('log',3);else M.assist('repair supplied in Creative',dayCount);M.repair(dayCount);const p=props.find(p=>['door','housedoor'].includes(p.tid)&&(h.lot?p.lot===h.lot:campaignHomeProp70(h,p)));if(p)p.latchMended=true;note(q().ownerName+'\u2019s household has a fitted door bar.');toast('housing17','Repair complete. Return to the homeowner to agree on the plot.',5000);}});
  }),board);}
 function nearHouse(h){return !P.dead&&!IN.on&&!realFight837()&&Math.hypot(P.x-h.door.x,P.z-h.door.z)<4&&Math.abs(P.y-h.door.y)<3;}
 function designPanel(){cmxRender('Choose the first home',()=>'<p>The material and shape are real Build Book plans. Both take a building day in a story. Costs are shown before placement. Choose the layout and builders in the Book; keep the door facing a usable approach.</p>'+cx('Timber and palm · two beds',()=>{M.design('keilan_palm16');board();})+cx('Casa terrera · two beds',()=>{M.design('rustic2');board();}),board);}
 function book(){closePanel();BB113.sel='p:'+q().design;bbOpen113('house');}
 function board(){if(!active())return selector();const Q=q(),o=person(Q.owner),l=Q.lot&&lotOf(Q.lot),p=Q.plot;
  return cmxRender('Before the Second Rain',()=>{let h='<p><b>'+esc(Q.ownerName)+'\u2019s parcel.</b> '+esc(Q.terms==='shared'?'The household retains title. Paths and water stay shared; builders receive their agreed pay.':Q.terms==='seized'?'Claimed under the charter. The household opposed the claim.':'No right to build has been agreed yet.')+'</p><p>Repair: '+(Q.repair?'inspected':'still needed')+'. Home: '+esc(l?l.state==='done'?'built; inspect its access': 'under construction':'not yet reserved')+'.</p>';
   h+='<p>First places: '+Q.priority.map(i=>esc(Q.crew.find(e=>e.id===i)?.name||'A resident')).join(' and ')+'.</p><p class="small">Story urgency pauses in Creative. Food, danger and other existing world systems still use their ordinary rules. Usable Creative-built infrastructure counts; Survival restores normal needs and costs.</p>';
   if(Q.assisted.length)h+='<p class="small">Creative assistance: '+Q.assisted.map(x=>esc(x.why)).join('; ')+'.</p>';
   h+=cx('Find the homeowner',()=>o?followCampaign70(o,'Housing agreement'):toast('housing17','The homeowner is gone. Ask another Original adult to carry the household agreement.',5000));
   h+=cx('Mark the agreed parcel',()=>followCampaign70({x:p.x,y:p.y,z:p.z},'Build within 13 metres of this parcel marker'));
   if(!Q.repair&&!Q.terms)h+=cx('Repair the existing home',repairPanel);
   h+=cx('Choose materials and home layout',designPanel);
   if(!Q.lot||Q.priority.some(i=>!person(i)))h+=cx(Q.lot?'Reassign the vacant places':'Choose who gets the first home',()=>priorityPanel());
   if(Q.terms)h+=cx('Open the house plans',book)+cx('Use a suitable existing house',()=>adoptPanel())+cx('Inspect the home and its approach',inspect);
   if(!Q.terms)h+=cx('Discuss the land agreement',()=>{if(o){closePanel();talk(o);}})+cx('Claim the used parcel under the charter',confirmSeize);
   if(!notice())h+=cx('Remark the parcel · one log',()=>{if(!isCreative()&&available('log')<1){toast('housing17','One log is needed.',2500);return;}if(makeNotice()&&!isCreative())takeItem('log',1);board();});
   if(Q.stage==='settled')h+=cx('Plan the neighbourhood water, street and store',()=>{if(o){closePanel();HH.civic15.offer(o);}});
   h+='<h3>What happened here</h3>'+Q.history.slice(-7).map(x=>'<p class="small">Day '+x.day+': '+esc(x.text)+'</p>').join('');return h;
  },closePanel);
 }
 function priorityPanel(){const C=q().crew.filter(e=>person(e.id)&&!q().independent.includes(e.id));return cmxRender('Who gets the first home?',()=>'<p>Two places first. Other newcomers can make their own arrangements while they wait.</p>'+C.map((e,i)=>{const b=C[(i+1)%C.length];return cx(e.name+(b.id===e.id?'':' and '+b.name),()=>{const ids=[e.id,b.id];if(q().lot)M.reassign(ids,dayCount);else M.priority(ids);board();});}).join(''),board);}
 function inPlot(l){return l&&q().plot&&Math.hypot(l.x+l.W/2-q().plot.x,l.z+l.D/2-q().plot.z)<=q().plot.r;}
 function usable(l){if(!l||l.state!=='done'||!BP_DEF[l.plan]?.beds||BP_DEF[l.plan].beds<q().priority.filter(i=>!q().independent.includes(i)).length)return false;const others=residentsOf(l).filter(e=>!q().priority.includes(id(e)));if(others.length>BP_DEF[l.plan].beds-q().priority.filter(i=>!q().independent.includes(i)).length)return false;const p=props.find(p=>p.lot===l.id&&['door','housedoor'].includes(p.tid));if(!p)return false;return true;}
 function title(l){if(!l)return false;l.owner=q().terms==='shared'?q().owner:'player';l.oname=q().terms==='shared'?q().ownerName:FAM.me;l.use='community';l.lease=q().terms==='shared';}
 function adoptPanel(){const C=lots.filter(l=>inPlot(l)&&usable(l));return cmxRender('Use a home already built',()=>'<p>Only vacant, usable homes inside the agreed parcel are offered. Construction already completed in Creative counts without a retroactive building charge. Inspection, agreements and everyday supplies still matter.</p>'+(C.length?C.map(l=>cx(l.name,()=>{if(M.attach(l.id,dayCount,isCreative()))title(l);board();})).join(''):'<p>No suitable vacant home in this parcel yet. Build there, or free a suitable home without evicting its residents.</p>'),board);}
 function inspect(){const Q=q(),l=Q.lot&&lotOf(Q.lot);if(!usable(l)){toast('housing17','The named household needs a finished home with enough places, an entrance and no other residents displaced.',6000);return false;}const d=homeDoor(props.find(p=>p.lot===l.id&&['door','housedoor'].includes(p.tid)))||{x:l.x+l.W/2,y:l.y+1,z:l.z+l.D};
  if(Math.hypot(P.x-d.x,P.z-d.z)>14){followCampaign70(d,'Inspect the promised home');return false;}
  const road=net.segs.some(s=>!RT[s.t]?.wall&&closestOnSeg(s,[d.x,d.z]).d<=7),water=props.some(p=>p.tid==='well'&&Math.hypot(p.cx-d.x,p.cz-d.z)<48);
  if(!road||!water){toast('housing17',!road?'Join a real path to the entrance before inspection.':'Provide a real well within reach before inspection.',5500);return false;}
  if(!M.inspect(true,dayCount))return false;title(l);analyzeHomes();assignHomes();
  const beds=props.filter(p=>p.lot===l.id&&['bed','household'].includes(p.tid));const anchor=beds.find(p=>p.tid==='household');let k=0;
  for(const i of Q.priority){if(Q.independent.includes(i))continue;const e=person(i);if(!e)continue;const b=anchor||beds[k++];if(!b)continue;e.v.home=b.id;e.v.gk=null;e.v.path=null;e.v.housing17={lot:l.id,moving:true};}
  note('The first household has reserved real places and is walking to the new entrance.');closePanel();return true;
 }
 function confirmSeize(){const Q=q();if(Q.terms)return board();return cmxRender('Claim occupied-use land?',()=>'<p>'+esc(Q.ownerName)+'\u2019s household uses this parcel. They have not agreed to sell or surrender it. Posting the claim replaces their title with yours.</p><p><b>'+(city112()?'This commits First Light to the Dark Path.':'This takes this housing story down the Dark Path; the authored campaign is a separate start.')+'</b> The household remembers the seizure. Back returns without changing ownership or the story path.</p>'+cx('Post the claim and take the Dark Path',()=>seize()),board);}
 function seize(){if(q().terms||!active())return false;const C=city112();if(C&&C.route().current!=='darkPath'){
   const ticket=HH.darkPath107.prepareDoor(6),r=HH.darkPath107.cross(ticket,{unlocked:true,chosen:true});if(!r?.ok){toast('housing17','The protected pre-claim save could not be written. No claim or route change was made.',6000);return false;}
   const ev='housing17:seizure:'+q().owner;C.unlock('forced-displacement','unlock:'+ev,dayCount,{parcel:q().plot,household:q().owner});C.commit('chosen','commit:'+ev,dayCount,{parcel:q().plot,household:q().owner});
   CAMP70.dark=Object.assign(CAMP70.dark||{v:1},{crossed:true,door:6,victim:null,by:q().ownerName,day:dayCount,hour:gameHour(),cause:'land-seizure',list:{house:null,hostages:[],hearths:0,castilian:0,hold:0,heir:false},burned:false});if(CAMP70.supper?.status==='planned')CAMP70.supper.status='darkpath';emit112('route',{kind:'committed',cause:'forced-displacement',eventId:ev});
  }
  if(!M.agree('seized',dayCount))return false;if(!BB113.isl.asked)M.design('rustic2');const o=person(q().owner);if(o){addFriend(o,-18);remember68(o,'housing17claim','The steward claimed our used ground against our wishes.',P);}
  try{addStandings({originals:-15},'a used parcel was seized',{public:true});}catch(_){}note('A land claim was posted. Nobody was recorded as killed.');saveGame(false);board();return true;
 }
 function selector(){if(HH.townStory17)return HH.townStory17.selector();return cmxRender('Stories in this town',()=>cx('Begin the housing story',()=>start()),closePanel);}
 const oldNotebook=open105HoldNotebook;open105HoldNotebook=function(){if(active()&&!CINE84.on){OPEN105.hold=false;uncover105();return true;}return oldNotebook.apply(this,arguments);};
 HH.on('tick:before',()=>{if(active()&&!CINE84.on&&OPEN105.hold){OPEN105.hold=false;uncover105();}},{id:'codex17/housing-notebook',owner:'codex',order:-170000});
 const oldPlace=placeBP;placeBP=function(type,rot,cx,cz){const Q=q(),inside=active()&&!Q.lot&&BP_DEF[type]?.beds&&Math.hypot(cx-Q.plot.x,cz-Q.plot.z)<Q.plot.r;
  if(inside&&BP_DEF[type].beds<Q.priority.filter(i=>!Q.independent.includes(i)).length){toast('housing17','Choose a home with enough places for the named household. No materials were spent.',5000);return false;}
  if(inside&&!Q.terms&&!isCreative()){toast('housing17','Agree the plot with its household, or explicitly post a claim, before building here.',5500);return false;}const n=bps.length,r=oldPlace.apply(this,arguments);
  if(r&&inside&&bps.length>n){const bp=bps.at(-1),l=lotOf(bp.lot);if(isCreative())M.assist('a home was built in Creative in this parcel',dayCount);if(!isCreative()&&!bp.dayBuild16){bp.dayBuild16={v:1,start:null,player:0,crew:0};HH.build16.state.focus=bp.id;}if(M.attach(l.id,dayCount,isCreative()))title(l);}return r;
 };
 HH.on('actionsFor:filter',a=>{if(!Array.isArray(a)||!running||demo94IsSandbox())return a;const e=tgtEnt;
  if(alive(e)&&!e.v.captive&&!e.hold63&&!e.ko72)a.push({n:active()?'Talk about the newcomers\u2019 homes':'Homes before the second rain',story105:true,fn:()=>talk(e)});
  if(tgt?.prop?.tid==='housing17')a.unshift({n:'Read the housing agreement',fn:()=>later(board)});return a;},{id:'codex17/housing-actions',owner:'codex',order:170000});
 const oldPlanFinish=planFinish;planFinish=function(bp){const communal=isCreative()||(active()&&q().lot===bp.lot),auto=bp.auto;if(communal)bp.auto=true;try{return oldPlanFinish.apply(this,arguments);}finally{bp.auto=auto;}};
 let reserving=false;
 const oldCap=homeCap;homeCap=function(p){const n=oldCap.apply(this,arguments);return reserving&&p?.lot===q().lot?Math.max(0,n-q().priority.filter(i=>!q().independent.includes(i)&&person(i)).length):n;};
 const oldAssign=assignHomes;assignHomes=function(){if(!active()||q().stage!=='build'||!q().lot)return oldAssign.apply(this,arguments);const beds=props.filter(p=>p.lot===q().lot&&p.tid==='bed'),n=q().priority.filter(i=>!q().independent.includes(i)&&person(i)).length,rooms=beds.slice(0,n).map(p=>[p,p.room]);reserving=true;for(const [p,r]of rooms)p.room={...(r||{}),ok:false};try{return oldAssign.apply(this,arguments);}finally{reserving=false;for(const [p,r]of rooms)p.room=r;}};
 const oldAI=villagerAI;villagerAI=function(e,dt){const i=alive(e)&&id(e),Q=q(),l=Q.lot&&lotOf(Q.lot);if(active()&&Q.stage==='moving'&&Q.priority.includes(i)&&!Q.moved.includes(i)&&!Q.independent.includes(i)&&safe(e)&&l){const p=props.find(p=>p.lot===l.id&&['door','housedoor'].includes(p.tid)),d=p&&(homeDoor(p)||{x:p.cx,y:p.y,z:p.cz});if(d){const before={x:e.x,y:e.y,z:e.z};const st=goTo(e,'housing17:'+l.id,()=>({goal:nearGoal(d.x,d.z,d.y,2),gx:d.x,gy:d.y,gz:d.z}),dt);if(Math.hypot(e.x-before.x,e.z-before.z)>3){Object.assign(e,before);e.v.pf=true;e.v.path=null;}e.v.act='Moving to the promised home';if(st==='arrived'&&Math.hypot(e.x-d.x,e.z-d.z)<4&&nearGoal(d.x,d.z,d.y,2)(IDX(Math.floor(e.x),Math.floor(e.y+.05),Math.floor(e.z)))){M.arrived(i,dayCount);e.v.housing17=null;e.v.gk=null;e.v.path=null;}return;}}return oldAI.apply(this,arguments);};
 function update(dt){if(!active())return;M.advance(dayCount+tod,isCreative());scan-=dt;if(scan>0)return;scan=1;
  if(!q().repair&&q().ownerName==='Willa Reed'&&campaignOn70()&&CAMP70.repair.done)M.repair(dayCount);
  if(q().lot&&!lotOf(q().lot))M.lost(dayCount);
  if(isCreative()&&q().lot&&lotOf(q().lot)?.state==='done')M.assist('house built in Creative',dayCount);
  const jobs=q().age>=3?jobSlots():[];if(q().age>=3)for(const c of q().crew){const e=person(c.id),p=e?.v.home&&propById(e.v.home),l=p?.lot&&lotOf(p.lot);if(e&&!e.v.captive&&!e.hold63&&!e.carried63&&!q().priority.includes(c.id)&&!BB113.who.has(bbUid113(e))&&((l?.state==='done'&&l.id!==q().lot&&(!campaignOn70()||!CAMP70.homes.some(h=>campaignHomeProp70(h,p))))||jobs.some(j=>j.pid===e.v.job?.pid&&j.k===e.v.job?.k)))M.independent(c.id,dayCount);}
  const p=notice();if(p){const state=q().terms==='seized'?'seized':'shared',col=state==='seized'?[.55,.17,.12]:[.81,.74,.56];if(p.housingTone17!==state){p.housingTone17=state;p.t={...PROP_TYPES.housing17,parts:PROP_TYPES.housing17.parts.map((a,i)=>i===2?[...a.slice(0,6),col,0]:a)};}}
 }
 HH.on('tick:after',update,{id:'codex17/housing-tick',owner:'codex',order:170000});
 HH.on('extSave:filter',d=>{d.housing17=M.snapshot();return d;},{id:'codex17/housing-save',owner:'codex',order:170000});
 HH.on('extLoad:after',d=>{M=API.create(d?.housing17);scan=0;},{id:'codex17/housing-load',owner:'codex',order:170000});
 HH.on('extReset:after',()=>{M=API.create();scan=0;},{id:'codex17/housing-reset',owner:'codex',order:170000});
 const oldObjective=objectiveTick837;objectiveTick837=function(){const r=oldObjective.apply(this,arguments);if(!active()||!HH.build16.state.guide||!guideShow837()||realFight837())return r;const el=document.getElementById('obj837');if(!el)return r;const Q=q(),text=Q.stage==='repair'?'Repair '+Q.ownerName+'\u2019s actual door. Menu, Stories in this town, shows the materials and entrance.':Q.stage==='terms'?'Return to '+Q.ownerName+' to agree the parcel, retained title, paths, water and paid work.':Q.stage==='build'?'Use the agreed parcel and the Build Book. Choose the home, facing and builders. Then inspect its finished entrance, path and water.':Q.stage==='moving'?'The named residents must reach the home. Clear the route; failed navigation does not complete the move.':'The household is home. Food, water and shared access still matter. Ask a neighbour about public works.';el.classList.remove('hidden');el.querySelector('small').textContent='BEFORE THE SECOND RAIN';el.querySelector('b').textContent=Q.terms==='seized'?'A claim on somebody\u2019s ground':'A home beside theirs';el.querySelector('p').textContent=text;return r;};
 const oldReset=extReset;extReset=function(){const r=oldReset.apply(this,arguments);M=API.create();scan=0;return r;};
 const oldDoorFinish=finishDoor70;finishDoor70=function(){const r=oldDoorFinish.apply(this,arguments);if(r&&!active()&&campaignOn70()&&campaignPerson70('Willa Reed'))start(campaignPerson70('Willa Reed'),true);return r;};
 HH.housing17={reset:()=>{M=API.create();scan=0;},start,talk,board,repairPanel,designPanel,confirmSeize,seize,inspect,adoptPanel,selector,makeNotice,canMove:safe,state:()=>M.snapshot(),model:()=>M,person,homeOf,plotFor,usable,errors};
})();
/* ===================== [BEFORE THE SECOND RAIN v1.7] END ===================== */

/* ===================== [WHOSE DOORS v1.7] BEGIN ===================== */
/* owner codex. The first home leads into real light, watch and Gil's growing opposition. */
(function(){
 'use strict';const H=HH.housing17,raw=()=>H.model().state();
 function home(){const Q=raw(),l=Q.lot&&lotOf(Q.lot);if(!l||l.state!=='done')return null;let h=CAMP70.homes.find(h=>h.lot17===l.id);if(h)return h;const door=props.find(p=>p.lot===l.id&&['door','housedoor'].includes(p.tid));if(!door)return null;const [W,D]=bpDims(BP_DEF[l.plan],bpRotOfLot(l));h={index:Math.max(3,...CAMP70.homes.map(h=>h.index))+1,structure:-1,lot17:l.id,residents:Q.priority.map(i=>uid68(H.person(i))).filter(Boolean),x:l.x,z:l.z,y:l.y,W,D,name:l.name,owner:'The newcomers',door:(()=>{const d=homeDoor(door)||{x:door.cx,y:door.y,z:door.cz};return{x:d.x,y:d.y,z:d.z};})(),priority:false,watch:0,repaired:true,ruined:false,fuelDay:0,lit:false,wait:0};CAMP70.homes.push(h);return h;}
 const occupied=h=>!h.ruined&&h.residents.some(i=>{const e=actor69(i);return e&&!e.dead;});
 function choices(){const Q=raw();return Q.stage==='settled'&&!P.dead&&campaignOn70();}
 function panel(){const h=home();if(!choices()||!h)return H.board();const homes=CAMP70.homes.filter(occupied),cost=homes.filter(a=>a.fuelDay!==nightId70()).length*2,ownCost=h.fuelDay===nightId70()?0:2;
  return cmxRender('Whose doors do we light?',()=>'<p>Gil wants the crew\u2019s supplies spent on the crew. The Originals remind you that a quiet house next door is part of your safety too.</p><p>Two real logs stock each household\u2019s light for tonight. The existing night system burns them and checks whether a watcher is actually present. Future nights still need fuel.</p>'+cx('Stock every occupied household · '+cost+' logs',()=>fund('shared'))+cx('Stock the new crew home · '+ownCost+' logs',()=>fund('crew'))+'<p class="small">Existing watch assignments and already funded lights are kept. This choice never silently takes fuel back from another household. A watcher must be alive, available and able to reach the door.</p>',H.board);
 }
 function fund(choice){const h=home();if(!choices()||!h)return false;const homes=(choice==='shared'?CAMP70.homes:[h]).filter(occupied),night=nightId70(),needs=homes.filter(h=>h.fuelDay!==night),cost=needs.length*2;
  if(!isCreative()&&(inv.log||0)+(town.stock.log||0)<cost){toast('defence17','Bring '+cost+' logs. No fuel or watch assignment was changed.',4500);return false;}
  if(!isCreative())takeItem('log',cost);else H.model().assist('night lights supplied in Creative',dayCount);
  for(const a of homes){a.priority=true;if(a.fuelDay!==night){a.fuelDay=night;campaignEvent70('fuel','Two logs reserved tonight\u2019s light at '+a.name,0,{home:a.index,source:'housing17'});}if(gameHour()>=18||gameHour()<6)setHomeLight70(a,true);}
  const who=['Arkaitz','Inés','Diego'].map(campaignPerson70).find(e=>e&&!e.dead&&!e.v.captive&&!e.ko72&&!e.v.sick&&!e.v.wound11&&!e.brawl&&!e.flee&&!BB113.who.has(bbUid113(e))&&!CAMP70.homes.some(a=>a.watch===uid68(e)));
  if(who)assignWatch70(h.index,uid68(who));
  const old=raw().defence17,effective=old?.night===night&&old.choice==='shared'?'shared':choice;raw().defence17={choice:effective,night,home:h.index,watch:who?uid68(who):h.watch||0};
  if(!old||old.night!==night||(old.choice==='crew'&&effective==='shared')){const gil=campaignPerson70('Gil');if(gil){addFriend(gil,choice==='shared'?-3:1);remember68(gil,'housing17watch',choice==='shared'?'The steward spent scarce supplies to light the Original households as well as our own.':'The steward gave the crew home first call on tonight\u2019s fuel.',P);}raw().gilRival17=Math.min(4,(raw().gilRival17||0)+(effective==='shared'?1:0));}
  H.model().note(dayCount,(choice==='shared'?'The occupied households':'The new crew home')+' received real fuel for tonight.'+(who?' '+who.v.name+' agreed to keep watch at the new door.':' No new watcher was available.'));
  saveGame(false);closePanel();toast('defence17','Tonight\u2019s fuel is reserved.'+(who?' '+who.v.name+' must reach the door to count as watching.':' Assign a watcher when somebody is available.'),6000);return true;
 }
 HH.on('actionsFor:filter',a=>{const e=tgtEnt;if(Array.isArray(a)&&choices()&&e?.v&&!e.dead&&!e.v.captive&&!e.ko72&&['Gil','Willa Reed','Arkaitz'].includes(e.v.name))a.push({n:'Whose doors do we protect tonight?',story105:true,fn:()=>playStoryScene69({id:'defence17',actor:e,title:e.v.name+' · whose doors',line:e.v.name==='Gil'&&raw().terms==='seized'?'You claimed the parcel. Now keep the light and the watch for our people. That was what I thought we were doing here.':e.v.name==='Gil'?'You mended their door, gave them title, and now you want our timber burning at every hearth. We crossed with you. When do you stand with us?':'A house is not safe because you stopped building it. The light needs wood, and a watcher needs to be here when the voice comes.',choices:[{id:'light',text:'Show me the fuel and watch plan.',run:()=>{endStoryScene69();closePanel();setTimeout(panel,110);}},{id:'leave',text:'I need to see the town first.',run:endStoryScene69}]})});return a;},{id:'codex17/defence-dialogue',owner:'codex',order:170100});
 const oldBoard=H.board;H.board=function(){const r=oldBoard.apply(this,arguments);if(choices()){const p=scr.querySelector('.cmx120'),buttons=p&&p.querySelector('.cmxBody');const host=buttons||p;if(host&&!host.querySelector('#defence17-open')){const b=document.createElement('button');b.id='defence17-open';b.className='btn cmxb';b.textContent='Plan tonight\u2019s lights and watch';b.onclick=panel;host.appendChild(b);}}return r;};
 const oldCampaign=openCampaign70;openCampaign70=function(){const r=oldCampaign.apply(this,arguments);const panel=scr.querySelector('.panel');if(panel&&!panel.querySelector('#housing17-notebook')){const b=document.createElement('button');b.id='housing17-notebook';b.className='btn';b.textContent=H.state().stage==='idle'?'Homes before the second rain':'Continue the housing chapter';b.onclick=()=>{closePanel();if(H.state().stage==='idle')H.start(campaignPerson70('Willa Reed'));else H.board();};panel.appendChild(b);}return r;};
 HH.defence17={panel,fund,home};
})();
/* ===================== [WHOSE DOORS v1.7] END ===================== */

/* ===================== [STORIES IN YOUR TOWN v1.7] BEGIN ===================== */
/* owner codex. Explicit, non-destructive starts, normal mode changes, and a protected origin save. */
(function(){
 'use strict';
 let T={v:1,adapted:false,origin:null,creativeVisits:0};const errors=[];
 const groups=[['Willa Reed','Ivo Reed','Toma Fen','Nessa Clay'],['Lina Fen','Amara Vale','Soren Moss','Dara Wren'],['Oren Clay','Mira Vale','Tobin Moss'],['Asha Wren','Kellan Fen','Bram Vale']];
 const crew=['Fray Tomás','Gil','Battista','Inés','Arkaitz','Samuel','Diego'];
 const women=new Set(['Willa Reed','Lina Fen','Amara Vale','Dara Wren','Nessa Clay','Mira Vale','Asha Wren','Inés']);
 const key=()=> 'hh_story_origin17:'+curSlot+':'+SEED;
 const e=htmlText67;
 const nearBook=()=>{closePanel();bbOpen113('house');};
 function preflight(){
  const why=[],homes=[],used=[];if(!running||demo94IsSandbox())why.push('Enter a world first.');if(campaignOn70())why.push('This world already has its authored campaign. Continue it instead of replacing its cast.');
  if(!['idle','settled'].includes(HH.housing17.state().stage))why.push('Finish the current housing chapter before beginning a different campaign.');
  if(partnerEnt()||myKids().length)why.push('Continue your existing family through resident-led stories. The fixed founder start requires a world without an active player family.');
  const castNames=new Set(groups.flat().concat(crew)),collisions=villagers().filter(e=>!e.dead&&castNames.has(e.v.name));if(collisions.length)why.push('Existing residents already use these cast names: '+collisions.map(e=>e.v.name).join(', ')+'. Use resident-led stories or give those residents distinct names in Creative first.');
  if(!town.hall)why.push('Place a Hearthstone or town hall from the Build Book.');
  const C=lots.filter(l=>l.state==='done'&&!l.player&&(!l.owner||l.owner==='player'||l.use==='community')&&BP_DEF[l.plan]?.beds>=3&&!residentsOf(l).length&&props.some(p=>p.lot===l.id&&['bed','household'].includes(p.tid))&&props.some(p=>p.lot===l.id&&['door','housedoor'].includes(p.tid))).sort((a,b)=>BP_DEF[b.plan].beds-BP_DEF[a.plan].beds);
  for(const need of [4,4,3,3]){const l=C.find(l=>BP_DEF[l.plan].beds>=need&&!homes.includes(l));if(l)homes.push(l);}
  if(homes.length<4)why.push('Reserve four vacant homes you can assign: two with at least four places and two with at least three. Occupied homes and your personal home are kept.');
  const spot=(x,z,r=2)=>{for(let j=0;j<12;j++){const a=j*.6,p=HH.life1205.spot(x+Math.cos(a)*j*.8,z+Math.sin(a)*j*.8,r);if(p&&used.every(q=>Math.hypot(q[0]-p[0],q[2]-p[2])>1.2)){used.push(p);return p;}}return null;};
  const native=[];if(homes.length===4)for(let i=0;i<4;i++){const l=homes[i],door=props.find(p=>p.lot===l.id&&['door','housedoor'].includes(p.tid));for(const name of groups[i]){const p=spot(door.cx,door.cz+3);if(!p)why.push('Clear the approach to '+l.name+'.');native.push({name,p,lot:l.id,group:i});}}
  const camp=[];if(town.hall)for(let i=0;i<7;i++){let bed=null;for(let r=8;r<=30&&!bed;r+=3)for(let a=0;a<24&&!bed;a++){const x=Math.floor(town.hall.cx+Math.cos(a/24*6.2832)*r),z=Math.floor(town.hall.cz+Math.sin(a/24*6.2832)*r),y=groundY(x,z)+1;if(camp.some(q=>Math.hypot(q.bed.x-x,q.bed.z-z)<3)||canPlaceProp(PROP_TYPES.bed,x,y,z,0)!==null||!standOK(x,y,z-1))continue;const p=spot(x+.5,z-1);if(p)bed={x,y,z,p};}if(!bed){why.push('Clear dry space near the hall for seven temporary camp beds.');break;}camp.push({name:crew[i],p:bed.p,bed});}
  let gathering=null;
  if(town.hall){outer:for(let r=24;r<=75;r+=3)for(let a=0;a<32;a++){const x=Math.floor(town.hall.cx+Math.cos(a/32*6.2832)*r),z=Math.floor(town.hall.cz+Math.sin(a/32*6.2832)*r),y=groundY(x,z)+1;if(x<4||z<4||x>SX-10||z>SZ-5||y<=SEA+1||canPlaceProp(PROP_TYPES.supper70,x,y,z,0)!==null)continue;if(used.some(p=>p[0]>x-.8&&p[0]<x+6.8&&p[2]>z-.8&&p[2]<z+1.8))continue;if(camp.some(q=>q.bed.x>x-1&&q.bed.x<x+7&&q.bed.z>z-2&&q.bed.z<z+2))continue;let desk=null;for(let k=0;k<24;k++){const X=Math.floor(x+Math.cos(k/24*6.2832)*6),Z=Math.floor(z+Math.sin(k/24*6.2832)*6),Y=groundY(X,Z)+1;if(Y<=SEA+1||canPlaceProp(PROP_TYPES.tally70,X,Y,Z,0)!==null||used.some(p=>Math.hypot(p[0]-X,p[2]-Z)<1.4)||camp.some(q=>Math.hypot(q.bed.x-X,q.bed.z-Z)<2.3))continue;desk={x:X,y:Y,z:Z};break;}if(desk){gathering={table:{x,y,z},desk};break outer;}}if(!gathering)why.push('Clear a dry gathering place near the town: a level six-metre table space and a provision counter.');}
  return{ok:!why.length,why:[...new Set(why)],homes:homes.map(l=>l.id),native,camp,gathering};
 }
 function selector(){return cmxRender('Stories in this town',()=>{
  let h='<p>Your buildings and residents remain. Choose everyday stories based on the people here, or use this town as the setting for the authored cast.</p>';
  if(HH.housing17.state().stage!=='idle')h+=cx('Continue Before the Second Rain',HH.housing17.board);
  else h+=cx('Resident-led housing story',()=>{closePanel();HH.housing17.start();});
  if(campaignOn70())h+=cx('Continue the authored campaign',()=>{closePanel();openCampaign70();});
  else h+=cx('First Light in this town',()=>confirm('firstLight'))+cx('The Dark Path in this town',()=>confirm('darkPath'));
  h+=cx(isCreative()?'Turn Creative off · keep this town':'Turn Creative on · keep this town',()=>{closePanel();HH.life1205.challenge(isCreative()?'survival':'creative');});
  h+='<p class="small">Creative-built usable homes and roads count. Switching back restores ordinary food, staffing, upkeep and building costs. The story clock is held by default while you edit an active story. Deliberate time changes still affect nights and people. Existing dangers continue; earlier consequences are kept. Earlier land claims and relationships stay.</p>';
  if(T.chapterArchives?.length)h+='<h3>Earlier housing stories</h3>'+T.chapterArchives.map(q=>'<p>'+e(q.ownerName)+': '+e(q.terms)+', '+e(q.stage)+'. Earlier title and residents remain in the town.</p>').join('');
  if(T.origin)h+=cx('Restore the town from before its campaign',restoreConfirm);
  return h;
 },closePanel);}
 function confirm(route){const p=preflight();return cmxRender(route==='darkPath'?'The Dark Path in your town':'First Light in your town',()=>{
  let h='<p>The fixed founder and confirmed cast will begin the campaign here. Your current player appearance is replaced by the story protagonist. A completed resident-led housing chapter is kept in the town history. Existing residents, structures, supplies and terrain remain. Four vacant homes are offered to the fourteen Original residents under their household title; seven shipmates arrive at a temporary camp. Vacant rentals you own can be offered. Your personal home and occupied homes are kept.</p><p>A protected restore point keeps the complete town and your current character before this change. This adapts the authored opening to your town; it does not replay a ship landing over your streets.</p>';
  if(!p.ok)h+='<h3>Prepare the town first</h3>'+p.why.map(t=>'<p>'+e(t)+'</p>').join('')+cx('Open the Build Book',nearBook);
  else h+=cx('Save this town and begin '+(route==='darkPath'?'The Dark Path':'First Light'),()=>begin(route));
  return h;
 },selector);}
 function begin(route){const p=preflight();if(!p.ok)return confirm(route);if(CINE84.on||CINE69.scene||ACT.cur||BODY63.carry){toast('townStory17','Finish the current scene, action or carry first.',4000);return false;}
  let origin;try{origin=JSON.stringify(worldSnapshot63());localStorage.setItem(key(),origin);}catch(err){toast('townStory17','There is no room for the protected town save. No campaign was started.',6500);return false;}
  const restore={coin:town.coin,stock:{...town.stock},purse:law.purse,name:town.name,tod,day:dayCount};
  closePanel();if(isCreative()&&!HH.life1205.challenge('survival'))return false;
  try{
   const previous=HH.housing17.state();HH.housing17.reset();
   Object.assign(CAMP70,freshCampaign70(),{active:true,started:dayCount,seed:(SEED^0x6a70cafe)>>>0});
   const spawn=(a,native)=>{const spec=CAST_SPEC112[castId112(a.name)]||CAST_DATA112[castId112(a.name)]||{},sex=spec.sex||(women.has(a.name)?'f':'m'),v=spawnMob('villager',...a.p);initVillager(v);Object.assign(v.v,{name:a.name,sex,age:spec.age??(native?32:35),native63:!!native,job:null,retired:false,castId112:castId112(a.name)});v.v.dna=castDNA112(castId112(a.name),sex,v.v.dna);CAMP70.cast[a.name]=uid68(v);v.onGround=true;return v;};
   for(const a of p.native){const v=spawn(a,true),l=lotOf(a.lot),B=props.filter(b=>b.lot===l.id&&['bed','household'].includes(b.tid)),anchor=B.find(b=>b.tid==='household'),i=groups[a.group].indexOf(a.name);v.v.home=(anchor||B[i])?.id;}
   for(const a of p.camp){const bed=addProp('bed',a.bed.x,a.bed.y,a.bed.z,0,{}),v=spawn(a,false);v.v.home=bed.id;bed.campaignBed70=uid68(v);}
   CAMP70.homes=p.homes.map((i,index)=>{const l=lotOf(i),d=BP_DEF[l.plan],[W,D]=bpDims(d,bpRotOfLot(l)),door=props.find(p=>p.lot===i&&['door','housedoor'].includes(p.tid)),raw=homeDoor(door)||{x:door.cx,y:door.y,z:door.cz},pos={x:raw.x,y:raw.y,z:raw.z},owner=groups[index][0];l.owner=String(CAMP70.cast[owner]);l.oname=owner;l.use='community';return{index,structure:-1,lot17:i,residents:groups[index].map(n=>CAMP70.cast[n]),x:l.x,z:l.z,y:l.y,W,D,name:l.name,owner,door:pos,priority:false,watch:0,repaired:false,ruined:false,fuelDay:0,lit:false,wait:0};});
   CAMP70.kin=CAMP70.homes.map(h=>({home:h.index,relative:CAMP70.cast[h.owner],relation:'A returning relative of '+h.owner+'\u2019s household',threat:null}));CAMP70.secrets.hybrids=[CAMP70.cast['Amara Vale'],CAMP70.cast['Toma Fen']];CAMP70.secrets.flesh112={[CAMP70.cast['Amara Vale']]:true,[CAMP70.cast['Toma Fen']]:false};
   const founder=CAST_SPEC112['pc.founder'];FAM.dna=castDNA112('pc.founder',founder.sex,FAM.dna);FAM.me=founder.name;FAM.age=founder.age;FAM.trueName112=founder.trueName;FAM.castId112='pc.founder';kidEyes();
   const asha=campaignPerson70('Asha Wren'),dara=campaignPerson70('Dara Wren');asha.v.partner66=uid68(dara);dara.v.partner66=uid68(asha);
   const oldPoint=campaignPoint70;let point=0;campaignPoint70=function(){return ++point===1?p.gathering.table:p.gathering.desk;};try{createSupper70();}finally{campaignPoint70=oldPoint;}if(gameHour()>=19.25)CAMP70.supper.day=dayCount+1;placeGilTimber70();placeWell70();createCensus70();
   Object.assign(town,{coin:restore.coin,stock:restore.stock,name:restore.name});law.purse=restore.purse;dayCount=restore.day;tod=restore.tod;
   originalPeople68();SAGA69.actors=ORIGINAL68.people.map(a=>({id:a.id,original:a.original,name:a.name}));
   cityWorld112();CITY112.eng.startRoute(route,'route-start',dayCount);dpWorld107();registerAll112();grantKit112();if(CITY112.eng.once('kit:town-rations17','arrival',dayCount)){stockAdd('bread',48);stockAdd('log',4);campaignEvent70('cargo17','The arriving company brought forty-eight bread and four logs to the shared camp store.');}if(route==='darkPath')beginDark112();
   T={v:1,adapted:true,origin:key(),creativeVisits:T.creativeVisits,chapterArchives:[...(T.chapterArchives||[]),...(previous.stage==='settled'?[previous]:[])].slice(-4)};VX84.lfDone=true;OPEN105.hold=false;uncover105();CITY112.intro=null;SAGA69.on=false;CMX.heirPending=false;cmxSw().story=true;
   campaignEvent70('townOpening','The authored company made camp in the existing town. Its inhabitants and buildings were kept.');analyzeHomes();assignHomes();registerAll112();saveGame(false);toast('townStory17','The campaign begins in your existing town. Your protected original town is available from Stories in this town.',7000);HH.housing17.start(campaignPerson70('Willa Reed'));return true;
  }catch(err){errors.push(String(err.message||err));try{writeSave(origin);startGame(null,true);}catch(_){}toast('townStory17','The adapted start could not finish. Restoring the protected town.',6500);return false;}
 }
 function restoreConfirm(){return cmxRender('Restore the original town?',()=>'<p>This returns to the complete snapshot before the authored campaign began, including your former character. Later campaign progress in this world is replaced. Your current save remains until you confirm.</p>'+cx('Restore the protected town',()=>{const data=T.origin&&localStorage.getItem(T.origin);if(!data){toast('townStory17','The protected town snapshot is unavailable. Your current world was kept.',5000);return;}try{JSON.parse(data);writeSave(data);closePanel();startGame(null,true);}catch(_){toast('townStory17','The protected snapshot could not be loaded. Your current world was kept.',5000);}}),selector);}
 const oldMode=HH.life1205.challenge;HH.life1205.challenge=function(target){const before=isCreative(),frozen=timeFrozen;HH.housing17.model().advance(dayCount+tod,before);const r=oldMode.apply(this,arguments);if(r&&before!==isCreative()){if(isCreative()){if(campaignOn70()||HH.housing17.state().stage!=='idle'){T.editClock17={frozen};timeFrozen=true;}T.creativeVisits++;if(HH.housing17.state().stage!=='idle')HH.housing17.model().assist('Creative used during this chapter',dayCount);}if(!isCreative()&&T.editClock17){timeFrozen=!!T.editClock17.frozen;delete T.editClock17;}HH.housing17.model().advance(dayCount+tod,isCreative());saveGame(false);}return r;};
 const oldAddProp=addProp;addProp=function(tid){const p=oldAddProp.apply(this,arguments);if(p&&tid==='hall'&&!town.hall){town.hall=p;town.anaVer=-1;}return p;};
 const oldRemoveProp=removeProp;removeProp=function(p){const hall=p&&p===town.hall,r=oldRemoveProp.apply(this,arguments);if(hall){town.hall=props.find(p=>p.tid==='hall')||null;town.anaVer=-1;}return r;};
 const oldNight=campaignNightTick70;campaignNightTick70=function(){for(const h of CAMP70.homes)if(h.lot17&&!lotOf(h.lot17))h.ruined=true;return oldNight.apply(this,arguments);};
 if(HH.handheld1202){const H=HH.handheld1202,old=H.openHub;H.openHub=function(){const r=old.apply(this,arguments),box=document.querySelector('#hh1202-hub .hh1202-buttons');if(running&&box&&!document.getElementById('stories17-hub')){const b=document.createElement('button');b.id='stories17-hub';b.className='btn';b.textContent='Stories in this town';b.onclick=()=>H.runWorld(selector);box.appendChild(b);}return r;};}
 HH.on('extSave:filter',d=>{d.townStory17={...T};return d;},{id:'codex17/townstory-save',owner:'codex',order:170010});
 HH.on('extLoad:after',d=>{T={v:1,adapted:false,origin:null,creativeVisits:0,...d?.townStory17};},{id:'codex17/townstory-load',owner:'codex',order:170010});
 const oldReady=finishStart;finishStart=function(loaded){const adapted=!!(loaded&&T.adapted),saved=loaded?loadSave():null,r=oldReady.apply(this,arguments);if(saved?.town?.ext?.routes1208?.empty){if(Number.isFinite(saved.tod))tod=saved.tod;timeFrozen=!!saved.frozen;}if(adapted){CAMP70.active=true;cmxSw().story=true;OPEN105.hold=false;uncover105();}return r;};
 const oldReset=extReset;extReset=function(){const r=oldReset.apply(this,arguments);T={v:1,adapted:false,origin:null,creativeVisits:0};return r;};
 const style=document.createElement('style');style.textContent='#screen .cmx120 .cmxb{min-height:44px!important;padding:.4rem .6rem!important}#screen .cmx120{overscroll-behavior:contain}';document.head.appendChild(style);
 HH.townStory17={selector,preflight,confirm,begin,state:()=>({...T}),restoreConfirm,errors};
})();
/* ===================== [STORIES IN YOUR TOWN v1.7] END ===================== */

/* ===================== [THE SHORE v1.8] BEGIN ===================== */
// standOK checks solid cells. The walked triangle can still be a steep
// chute beside the canoe. Require walking grade and dry support at rest.
function bankRest18(x,y,z){
  const grade=pk119Grade(x,z);
  if(grade===null)return !waterAt(x,y,z)&&!coll(x,y,z,P.hw,P.h);
  if(grade>WALK111.slope)return false;
  const top=terrainSupport111(x,z,P.hw);
  return top!==null&&top>SEA+1&&Math.abs(top-y)<.55&&!waterAt(x,top+.05,z)&&
    !bodyBlocked111(x,top+WALK111.skin,z,P.hw,P.h,true);
}
function lowBank18(x,y,z,high=3.5){
  return y>SEA+1&&y<=SEA+high&&groundY(x|0,z|0)+1===(y|0)&&standOK(x|0,y|0,z|0)&&
    !accessColl63(x,y,z)&&bankRest18(x,y,z)&&
    !props.some(p=>p.t.block!==false&&Math.hypot(p.cx-x,p.cz-z)<.9);
}
function firstBank18(s,boat,route,beds,far=8,steps=8,high=3.5){
  // Walk back up the same route before considering a different cove.
  for(let i=-1;i<Math.min(steps,route.length);i++){
    const q=i<0?s:route[i],{x,y,z}=q;
    if(Math.hypot(x-boat.x,z-boat.z)>=far||!lowBank18(x,y,z,high))continue;
    if(beds.some(b=>x>=b.x&&x<b.x+1&&z>=b.z-1&&z<b.z+2))continue;
    return q;
  }
  return null;
}
/* owner codex. New authored campaigns land outside town; old saves and adapted towns retain their own opening. */
(function(){
 'use strict';
 const fresh=()=>({v:1,on:false,met:false,unloaded:false,camp:false,cargo:{},land:null,route:[],crew:{},nightsFrom:0,firstArrival:0});let R=fresh(),pending=false,scan=0;const errors=[];
 const active=()=>R.on&&campaignOn70()&&!demo94IsSandbox();
 const early=()=>active()&&!R.met;
 const e=htmlText67;
 function oceanMap(){const a=new Uint8Array(SX*SZ),q=[];const add=(x,z)=>{const i=x+z*SX;if(x<1||z<1||x>=SX-1||z>=SZ-1||a[i]||groundY(x,z)>SEA-1)return;a[i]=1;q.push(i);};for(let x=1;x<SX-1;x++){add(x,1);add(x,SZ-2);}for(let z=1;z<SZ-1;z++){add(1,z);add(SX-2,z);}for(let k=0;k<q.length;k++){const i=q[k],x=i%SX,z=(i/SX)|0;add(x-1,z);add(x+1,z);add(x,z-1);add(x,z+1);}return a;}
 // A coastal track bends through the wooded shoulder before the well.
 // Select from real, reachable tree margins. Keep the direct path if an
 // island cannot support a continuous detour, or if its track already winds.
 function coastTrack16(start,end,direct){
  if(direct.length>=295)return direct;
  const dx=end.x-start.x,dz=end.z-start.z,d2=dx*dx+dz*dz;
  let best=null,score=Infinity;
  for(const tree of treeCanopies){
    if(tree.felled)continue;
    const x=Math.floor(tree.x+2),z=Math.floor(tree.z),u=((x-start.x)*dx+(z-start.z)*dz)/d2;
    if(u<.17||u>.84||x<4||z<4||x>=SX-4||z>=SZ-4)continue;
    const y=groundY(x,z)+1;
    if(y<SEA+5||!standOK(x,y,z)||waterAt(x+.5,y,z+.5))continue;
    const run=Math.abs(x-start.x)+Math.abs(z-start.z)+Math.abs(x-end.x)+Math.abs(z-end.z);
    const cost=Math.abs(run-330)+Math.abs(y-SEA-12)*.8;
    if(cost<score){best={x,y,z};score=cost}
  }
  if(!best)return direct;
  const {x,y,z}=best;
  const a=findPath(start.x|0,start.y|0,start.z|0,id=>id===IDX(x,y,z),x,y,z,25000);
  if(!a?.length)return direct;
  const b=findPath(x,y,z,nearGoal(end.x|0,end.z|0,end.y|0,3),end.x|0,end.y|0,end.z|0,25000);
  if(!b?.length||a.length+b.length<=direct.length||a.length+b.length>440)return direct;
  const seen=new Set(a);
  for(let i=2;i<b.length;i++)if(seen.has(b[i]))return direct;
  return a.concat(b);
 }
 function shores(wet,target){const C=[];
  for(let z=5;z<SZ-5;z+=2)for(let x=5;x<SX-5;x+=2){const y=groundY(x,z)+1,d=Math.hypot(x-target.x,z-target.z);if(y<=SEA+1||y>SEA+5||d<42||d>202||!standOK(x,y,z)||accessColl63(x+.5,y+.02,z+.5))continue;if(CAMP70.homes.some(h=>Math.hypot(h.x+h.W/2-x,h.z+h.D/2-z)<34))continue;let coast=false;for(const [dx,dz]of [[4,0],[-4,0],[0,4],[0,-4],[7,0],[-7,0],[0,7],[0,-7],[5,5],[-5,5],[5,-5],[-5,-5]])if(wet[x+dx+(z+dz)*SX])coast=true;if(coast)C.push({x:x+.5,y:y+.02,z:z+.5,score:Math.abs(d-161)+Math.abs(y-SEA-2)*3
     +Math.max(0,115-d)*2+(HH.herShore16?.away?.(x,z)||0)+(lawLOS(x+.5,y+1.55,z+.5,target.x,target.y+1.6,target.z)?26:0)});}
  return C.sort((a,b)=>a.score-b.score);
 }
 function berth(s,wet){for(let r=3;r<=8;r++)for(let k=0;k<16;k++){const a=k/16*6.2832,bx=s.x+Math.cos(a)*r,bz=s.z+Math.sin(a)*r;if(!wet[Math.floor(bx)+Math.floor(bz)*SX])continue;for(const yaw of [a+Math.PI/2,a-Math.PI/2,a])if(HH.canoe18.floatable(bx,bz,yaw))return {x:bx,z:bz,yaw};}return null;}
 function sevenBeds(s){const beds=[];for(let dz=-10;dz<=10&&beds.length<7;dz+=2)for(let dx=-10;dx<=10&&beds.length<7;dx+=2){const x=Math.floor(s.x)+dx,z=Math.floor(s.z)+dz,y=groundY(x,z)+1;if(y<=SEA+1||Math.abs(y-s.y)>3||canPlaceProp(PROP_TYPES.bed,x,y,z,0)!==null||!standOK(x,y,z-1)||beds.some(p=>Math.hypot(p.x-x,p.z-z)<3))continue;beds.push({x,y,z});}return beds;}
 // The ninety best places, by the rules the landing has always had: an island that answers here keeps its landing. When none of
 // them will do, HH.landing16 (055zzzzzz5) goes on asking for less, a step at a time, until the island gives one. `got` notes
 // what a place lacked, so nothing is measured twice.
 function choose(){const wet=oceanMap(),target=campaignHome70(0).door,C=shores(wet,target),water=props.find(p=>p.tid==='well'),end=water?{x:water.cx,y:water.y,z:water.cz}:target;
  for(const s of C.slice(0,90)){s.got='berth';const boat=berth(s,wet);if(!boat)continue;
   s.got='beds';const beds=sevenBeds(s);if(beds.length!==7)continue;
   s.got='way';const t=[Math.floor(end.x),Math.floor(end.y),Math.floor(end.z)],path=findPath(Math.floor(s.x),Math.floor(s.y),Math.floor(s.z),nearGoal(t[0],t[2],t[1],3),...t,28000);if(!path?.length)continue;const route=coastTrack16(s,end,path).map(i=>({x:i%SX+.5,z:Math.floor(i/SX)%SZ+.5,y:Math.floor(i/(SX*SZ))+.02}));
   s.got='bank';const foot=firstBank18(s,boat,route,beds);
   if(foot)return{...s,foot,boat,beds,route,wet};
  }return HH.landing16.wider({list:C,wet,target,end,boat:berth,beds:sevenBeds,track:coastTrack16,bank:firstBank18});
 }
 PROP_TYPES.shorecache18={...PROP_TYPES.tally70,id:'shorecache18',cat:'Hidden',label:'The canoe cargo',block:false};
 PROP_TYPES.shorecamp18={...PROP_TYPES.tally70,id:'shorecamp18',cat:'Hidden',label:'The landing windbreak',w:3,d:2,hc:3,block:false,light:0,emit:0,parts:[[-1.35,1.05,-1,.11,2.1,.11,[.34,.23,.14],0],[1.35,1.05,-1,.11,2.1,.11,[.34,.23,.14],0],[-1.35,.8,1,.11,1.6,.11,[.34,.23,.14],0],[1.35,.8,1,.11,1.6,.11,[.34,.23,.14],0],[0,2.05,-.15,2.9,.07,1.8,[.65,.55,.38],0],[0,1.05,-.82,2.8,1.8,.055,[.52,.43,.3],0]]};
 // Nothing in here may end the start. A start that was given up left the player in the village as Mateo, without the three days
 // that are Lisuna's (Jessie, 24 Dec 2026). Whatever goes wrong is noted, and her night begins all the same.
 const sure=(what,f)=>{try{return f()}catch(e){errors.push(what+': '+(e&&e.message||e));return null}};
 function begin(){
  const s=sure('The landing',()=>HH.shore18.choose())||sure('The last landing',()=>{const w=props.find(p=>p.tid==='well'),d=campaignHome70(0).door;return HH.landing16.bare({wet:oceanMap(),end:w?{x:w.cx,y:w.y,z:w.cz}:d})})
    ||{x:P.x,y:P.y,z:P.z,foot:{x:P.x,y:P.y,z:P.z},boat:null,beds:[],wet:null,route:[{x:P.x,y:P.y,z:P.z},{x:P.x,y:P.y,z:P.z}]};
  const foot=s.foot;
  R={...fresh(),on:true,land:{x:foot.x,y:foot.y,z:foot.z},route:s.route,firstArrival:dayCount,lisuna:HH.firstNight.take()};
  if(R.lisuna){
    if(s.wet)R.aulinai=sure('The first strand',()=>HH.firstStrand.choose(s,s.wet));
    if(R.aulinai)R.aulinai.dna=Object.assign(randomDNA('f',{skin:.12}),{fat:.01,fit:.06,hair:{style:'bob',col:0},skinRGB:[.72,.668,.604]});
  }
  for(const k of ['bread','log']){const n=Math.min(k==='bread'?48:4,town.stock[k]||0);R.cargo[k]=n;stockAdd(k,-n);}
  for(const p of props.filter(p=>p.campaignBed70||p.tid==='timber70'))removeProp(p);
  for(let i=0;i<CREW112.length;i++){const a=campaignPerson70(CREW112[i]);if(!a)continue;const p=s.beds[i],at=p?{x:p.x+.5,y:p.y+.02,z:p.z-.5}:s.stand?.[i]||foot;
   if(p){const bed=addProp('bed',p.x,p.y,p.z,0,{});bed.campaignBed70=uid68(a);a.v.home=bed.id;}else a.v.home=0;
   a.v.job=null;a.v.path=null;a.v.gk=null;Object.assign(a,{x:at.x,y:at.y,z:at.z,vx:0,vz:0,hidden:false});a.v.sleeping=false;R.crew[String(uid68(a))]={x:a.x,y:a.y,z:a.z};}
  const gil=campaignPerson70('Gil');
  const cache=sure('The cargo',()=>HH.life1205.spot(s.x+2,s.z+2,5));if(cache)addProp('shorecache18',Math.floor(cache[0]),Math.floor(cache[1]),Math.floor(cache[2]),0,{});
  if(s.boat)HH.canoe18.install({...s.boat,land:R.land});Object.assign(P,{x:foot.x,y:foot.y,z:foot.z,vx:0,vy:0,vz:0,onGround:true,flying:false,inWater:false,headWater:false,yaw:s.boat?Math.atan2(-(s.boat.x-foot.x),-(s.boat.z-foot.z)):P.yaw,pitch:-.5});spawnPt={x:P.x,y:P.y,z:P.z};if(gil){placeGilTimber70();R.crew[String(uid68(gil))]={x:gil.x,y:gil.y,z:gil.z};}
  NAV69.target=null;VX84.lfDone=true;CITY112.intro=null;OPEN105.hold=false;uncover105();for(const h of CAMP70.homes)setHomeLight70(h,true);R.nightsFrom=Infinity;CAMP70.supper.day=dayCount+1;
  if(R.lisuna?.pending){R.lookout16=lookoutIndex();saveGame(false);night();return true}
  return dawn();
 }
 function night(){
  sure('A flatter strand',()=>HH.firstStrand.again(R,oceanMap()));
  lisunaOpening(result=>{R.lisuna=result;if(!result)delete R.aulinai;else if(result.post)R.memories16=[];dawn()},true);
 }
 // The shoreline path can cross shallow water. Both perspectives need the same
 // dry patch, including the last steps where Lisuna kneels opposite Ivo.
 function lookoutIndex(){
  const dry=p=>p&&p.y>SEA+1.5&&!waterAt(p.x,p.y,p.z);
  // Preserve the same patch of ash even if the growth meshes become
  // available in a different order after Continue. Fall back if submerged.
  if(Number.isInteger(R.lookout16)&&dry(R.route[R.lookout16]))return R.lookout16;
  // A walkable point can be on top of a hut, or inside a tree mesh. Both
  // leads need the same ash on the ground for the tracks to make sense.
  let fallback=-1,level=-1;
  for(let i=0;i<R.route.length;i++){
    const q=R.route[i];
    if(Math.hypot(q.x-R.land.x,q.z-R.land.z)<12||!dry(q))continue;
    if(fallback<0)fallback=i;
    if(dry(R.route[i+1])&&dry(R.route[i+2])&&dry(R.route[i+3])&&
       Math.abs(q.y-R.route[i+1].y)<.5&&Math.abs(q.y-R.route[i+2].y)<.5){
      if(level<0)level=i;
      if(typeof c117Gy==='function'&&Math.abs(q.y-c117Gy(q.x,q.z))>.55)continue;
      if(typeof lisunaLensRoom==='function'&&lisunaLensRoom(q.x,q.y+.9,q.z)<1.15)continue;
      if(typeof VALE63!=='undefined'&&VALE63.structures?.some(h=>!h.removed&&h.W&&h.D&&
        Math.hypot(q.x-h.x-h.W/2,q.z-h.z-h.D/2)<(h.style81?BERMR81:Math.max(h.W,h.D)/2)+2))continue;
      return i;
    }
  }
  return level>=0?level:fallback;
 }
 function dawn(){
  // Only a completed vigil owns this objective. Saves from before her act keep the original arrival.
  if(R.lisuna?.post){
    const q=R.route[lookoutIndex()];
    if(q){
      R.watch16={...q};
      P.yaw=Math.atan2(P.x-q.x,P.z-q.z);P.pitch=-.08;
    }
  }
  campaignEvent70('shore18','The ship has left. The company landed by canoe outside the inhabited valley.');checkpoint63('At the canoe landing');saveGame(false);const gen=startGeneration105;setTimeout(()=>{if(gen===startGeneration105&&early())film();},50);return true;
 }
 function film(){if(!early()||CINE84.on||inMenu||S.cine84===false||S.reduce)return false;const p=R.land,b=HH.canoe18.state().boat;if(!b)return false;const at=[b.x,SEA+.95,b.z],from=[p.x,p.y+1.7,p.z];
  const shot=(tag,dur,pos,look,caption)=>({tag,dur,force:true,noClear:true,keys:[{u:0,p:pos,l:look},{u:1,p:pos,l:look}],caption});
  if(R.watch16){
    const q=R.watch16,eye=[q.x,q.y+1.15,q.z];
    return cine84Play('shore16-watch',[
      shot('oar16',5.6,from,at,'“Don Álvaro?” Gil asks again. “Do we go after her?”'),
      shot('ridge16',6.5,from,eye,R.lisuna.post==='guard'?'Two shapes above the landing. One slips away toward the spring.':'The woman from the first beach. She came around the point ahead of you.')
    ],{title:'The first oar',subtitle:'Mateo Arnal · the second landing',skippable:true,force:true,fadeOut:true});
  }
  return cine84Play('shore18-arrival',[shot('canoe18',3.8,[p.x,p.y+2.3,p.z],at,'The ship has gone. The canoe is all that remains of the crossing.'),shot('camp18',4,[p.x+3,p.y+2,p.z+2],from,'Wet bedding. A little food. Enough timber to begin.'),shot('inland18',3.4,from,[R.route[Math.min(3,R.route.length-1)].x,p.y+1,R.route[Math.min(3,R.route.length-1)].z],'A worn path climbs inland. The sea cannot supply drinking water.')],{title:'Esmaru: Those Who Come Home',subtitle:'At the shore',skippable:true,force:true,fadeOut:true});
 }
 const near=()=>R.land&&Math.hypot(P.x-R.land.x,P.z-R.land.z)<23&&!IN.on&&!P.dead&&!realFight837();
 // Two loads, one saved manifest. See docs/CANOE.md.
 function cargoCount(){return R.unloaded?0:(R.cargo.bread>0?1:0)+(R.cargo.log>0?1:0);}
 function finishCargo(){
  if(R.unloaded)return;
    for(const [k,n]of Object.entries(R.cargo))if(n)stockAdd(k,n);
    delete R.assignment;R.cargo={};R.unloaded=true;
    campaignEvent70('cargo18','The crew carried the canoe cargo into the landing stockpile.');
    sfx.place?.();
    landingMemory16('cargo',()=>toast('shore18','The canoe is empty. The supplies are in the shared store.',3500));
 }
 function cargoRetry(){
  const m=R.assignment;
  if(!m||R.unloaded||!active()||inMenu||ACT.cur||P.dead||SURV63.pending||realFight837())return;
  if(m.running){m.running=false;m.failures++;saveGame(false)}
  if(!near()){followCampaign70(R.land,'Return to the canoe');return}
  return playStoryScene69({id:'cargo18-retry',mission:true,title:'Mission failed · The landing',
    line:'The cargo is still aboard. Finish the remaining load before leaving the shore.',
    choices:[{id:'retry',text:'Retry from the last load',run:unload},
      ...(m.failures>=3?[{id:'skip',text:'Skip unloading · let the crew finish',run:()=>{closePanel();finishCargo()}}]:[])]});
 }
 function followWatch16(){
  closePanel();
  return followCampaign70(R.watch16,'The lookout above the canoe');
 }
 function watch16(){
  if(!R.watch16||!early()||paused||inMenu||CINE84.on||CINE69.scene||P.dead||ACT.cur||realFight837())return;
  const q=R.watch16;
  if(Math.hypot(P.x-q.x,P.z-q.z)>3.8||Math.abs(P.y-q.y)>3)return;
  const marks=R.lisuna.post==='guard'?'Two sets of prints part here. One follows the water.':'One set of bare footprints. She waited here long enough to wear two hollows in the ash.';
  const trace=R.lisuna.cord==='wrist'?' A thread of ochre wool has caught on a thorn.':'';
  const answer=order=>{
    if(!R.watch16)return;
    delete R.watch16;R.order16=order;NAV69.target=null;closePanel();
    const gil=campaignPerson70('Gil');
    if(gil&&!gil.dead)addFriend(gil,order==='hide'?-1:1);
    campaignEvent70('watch16',order==='hide'?'You swept the tracks away and told Gil there was no one.':'You showed Gil the tracks and ordered the company to stay on the beach.');
    landingMemory16('lookout',()=>toast('watch16',order==='hide'?'Gil looks down at the ash on your boot. “As you say, Don Álvaro.”':'“Then get the food ashore before they come back.” Gil heads for the canoe.',5200));
  };
  playStoryScene69({id:'watch16',mission:true,title:'The first oar · the lookout',
    line:marks+trace+'\n\nGil calls up from the beach. “Well? Was it the one you saw before?”',
    choices:[{id:'hide',text:'Brush away the prints. “A goat. Get back to the boat.”',run:()=>answer('hide')},
      {id:'show',text:'“She was here. Nobody goes inland without my leave.”',run:()=>answer('show')}]});
 }
 function unload(){
  if(R.watch16){followWatch16();return false}
  if(!active()||R.unloaded||ACT.cur)return false;
  if(!near()){followCampaign70(R.land,'Unload the canoe cargo');return false;}
  closePanel();
  R.assignment||={failures:0};R.assignment.running=true;
  startAct({name:'Unloading the canoe cargo',dur:cargoCount()===2?4:2,shore18:true,unloading18:true,
   tick(){
    if(!near()){stopAct(false);return;}
    if(this.t>=2&&cargoCount()===2){
     stockAdd('bread',R.cargo.bread);
     delete R.cargo.bread;
     sfx.place?.();
     toast('shore18','Bread ashore. One load of timber left.',1800);
     saveGame(false);
    }
   },
   end(){
    if(!near()||R.unloaded)return;
    finishCargo();
   }
  });
  return true;
 }
 // Reach low, draw the load against the chest and turn it over to the next pair of hands.
 HH.on('poseBones:pose',(A,D,dn,o)=>{
  const a=ACT.cur;
  if(!a?.unloading18||!o.player63||o.fight)return;
  const u=(a.t%2)*.5, weight=Math.sin(Math.PI*u), reach=Math.sin(Math.PI*2*u);
  const bend=Math.max(0,reach)*weight, pass=Math.max(0,-reach)*weight;
  A.T1[0]-=.42*bend+.13*pass;
  A.T1[1]+=.47*pass-.15*bend;
  A.la+=(1.05+.38*pass-A.la)*weight;
  A.ra+=(1.05+.22*pass-A.ra)*weight;
  A.lf+=(1.15*weight-A.lf)*weight;
  A.rf+=(1.15*weight-A.rf)*weight;
 },{id:'shore18/unload-pose',owner:'lead',order:99640});
 function buildCamp(){if(!active()||!R.unloaded){toast('shore18','Unload the real cargo first.',3500);return false;}if(props.some(p=>p.tid==='shorecamp18'))return true;if(!near())return followCampaign70(R.land,'Build the landing camp');if(!isCreative()&&have('log')<2){toast('shore18','The windbreak needs two logs and canvas salvaged with the cargo.',4500);return false;}
  let at=null;for(let r=2;r<23&&!at;r++)for(let k=0;k<24&&!at;k++){const x=Math.floor(R.land.x+Math.cos(k/24*6.283)*r),z=Math.floor(R.land.z+Math.sin(k/24*6.283)*r),y=groundY(x,z)+1;if(y>SEA+1&&canPlaceProp(PROP_TYPES.shorecamp18,x,y,z,0)===null)at={x,y,z};}if(!at){toast('shore18','Clear a small dry place for the windbreak near the landing.',4500);return false;}
  closePanel();startAct({name:'Raising the landing windbreak',dur:6,shore18:true,tick(){if(!near())stopAct(false);},end(){if(!near()||props.some(p=>p.tid==='shorecamp18')||(!isCreative()&&have('log')<2))return;if(!isCreative())takeItem('log',2);addProp('shorecamp18',at.x,at.y,at.z,0,{});R.camp=true;R.campAt=at;for(let r=3;r<=8&&!R.fire;r++)for(let k=0;k<12&&!R.fire;k++){const x=Math.floor(at.x+Math.cos(k/12*6.283)*r),z=Math.floor(at.z+Math.sin(k/12*6.283)*r),y=groundY(x,z)+1;if(y>SEA+1&&canPlaceProp(PROP_TYPES.fire70,x,y,z,0)===null){const f=addProp('fire70',x,y,z,0,{});R.fire=f.id;}}campaignEvent70('camp18','Two logs and the salvaged canvas became a real landing windbreak. The temporary beds remain by the shore.');landingMemory16('camp',()=>toast('shore18','The camp is standing. You can keep building here, fish from the canoe, or follow the path inland.',6000));}});return true;
 }
 function guide(){if(!active())return false;closePanel();const n=R.route.reduce((a,p,i)=>Math.hypot(P.x-p.x,P.z-p.z)<Math.hypot(P.x-R.route[a].x,P.z-R.route[a].z)?i:a,0),q=R.route[Math.min(n+6,R.route.length-1)];followCampaign70(q,'Follow the worn path to fresh water');R.guiding=true;return true;}
 function board(){if(R.watch16)return followWatch16();return cmxRender('At the canoe landing',()=>'<p>The ship has already left. The canoe is tied below the bank. The crew has temporary beds here, but no permanent settlement yet. The coast looks quiet; paths and worked ground may belong to people you have not met.</p><p>Cargo: '+(R.unloaded?'unloaded into the real shared store':Object.entries(R.cargo).map(([k,n])=>n+' '+(ITEMS[k]?.label||k)).join(', '))+'. Windbreak: '+(props.some(p=>p.tid==='shorecamp18')?'standing':'not yet raised')+'.</p>'+(!R.unloaded?cx('Unload the canoe supplies',unload):'')+cx('Raise the landing windbreak · two logs',buildCamp)+cx('Open the Build Book · build at the shore',()=>{closePanel();bbOpen113();})+cx('Find the canoe and go fishing',()=>{closePanel();HH.canoe18.panel();})+cx('Follow the worn path to fresh water',guide)+(R.met?'<p>You have met the inland households. Your shore camp and canoe remain.</p>':'<p>Establish your camp first if you want to. You can also explore before it is finished. Meeting the Originals begins the valley chapter.</p>'),closePanel);}
 function contactUnderstood(actor){if(R.watch16){followWatch16();return false}if(!early()||!actor?.v?.native63||actor.dead||actor.hidden||actor.v.sleeping||Math.hypot(P.x-actor.x,P.z-actor.z)>5)return false;
  document.getElementById('obj837')?.removeAttribute('data-k');R.met=true;R.metDay=dayCount;R.nightsFrom=dayCount+(gameHour()>=17?1:0);R.guiding=false;CAMP70.started=dayCount;CAMP70.reportNight=0;if(CAMP70.supper.status==='planned')CAMP70.supper.day=R.nightsFrom;
  for(const h of CAMP70.homes)if(gameHour()<17)setHomeLight70(h,false);campaignEvent70('contact18','The company first met '+actor.v.name+' after landing outside the valley. Its shore camp remains.');saveGame(false);
  return playStoryScene69({id:'shore18-contact',actor,title:actor.v.name+' · the path from the shore',line:['Mira Vale','Bram Vale'].includes(actor.v.name)?'I speak Castilian. My father spoke it at home. You need drinking water and homes for the people at the shore. I can help you understand the households. I cannot give you their ground.':R.camp?'I saw the canvas by the water. You have made a beginning. Now tell us what you mean to build beside people already living here.':'You came up from the landing. You will need water, shelter and somewhere your people can work. Begin by asking whose ground you are standing on.',choices:[{id:'homes',text:'Our people need permanent homes. Can we talk?',run:()=>{endStoryScene69();setTimeout(()=>HH.housing17.start(actor),120);}},{id:'path',text:'Show me how to reach the households and water.',run:()=>{endStoryScene69();followCampaign70(campaignPerson70('Willa Reed'),'Speak to Willa about her household');}},{id:'leave',text:'Let me look around before making promises.',run:endStoryScene69}]});
 }
 function contact(actor){return HH.contact18?HH.contact18.meet(actor):contactUnderstood(actor);}
 const oldStart=startCampaign70;startCampaign70=function(){pending=true;const r=oldStart.apply(this,arguments);if(r===false)pending=false;return r;};
 /* 15 Dec 2026: a new story on the title's small island resizes it and reloads the page (009 hhResize); that start comes back through startGame with campaignIntent70 set, never through startCampaign70, so it landed without the canoe or its cargo */
 // Temporary beds and pre-transfer stocks must not announce village outcomes.
 let preparing=false;
 const villageFood=GOALS.find(g=>g.id==='village'), hasFood=villageFood.done;
 villageFood.done=()=>!preparing&&!early()&&hasFood();
 const work=GOALS.find(g=>g.id==='hamlet'), hasJob=work.done;
 work.done=()=>!preparing&&!early()&&hasJob();
 // The reserves are still in the canoe. Keep the hold on rations, but do
 // not log a famine while the landing crew can still bring the bread in.
 const scarceNote=piece03NoteScarce;
 piece03NoteScarce=function(){
  if(preparing || (active() && R.cargo.bread>0))return;
  return scarceNote.apply(this,arguments);
 };
 const crowdNote=links85CrowdNote;
 links85CrowdNote=function(){if(!preparing&&!early())return crowdNote.apply(this,arguments);};
 const oldReady=finishStart;finishStart=function(loaded){
  const freshStart=(pending||campaignIntent70&&!(typeof HR3!=='undefined'&&HR3.start))&&!loaded;
  pending=false;preparing=!!freshStart;
  let r;
  try{r=oldReady.apply(this,arguments);if(freshStart&&campaignOn70())begin();}
  finally{preparing=false;}
  if(loaded&&active()){if(R.lisuna?.pending)resumeNight16();VX84.lfDone=true;CITY112.intro=null;OPEN105.hold=false;uncover105();}return r;};
 const oldNotebook=openCampaign70;openCampaign70=function(){if(early()){OPEN105.hold=false;uncover105();return CINE84.on?true:board();}return oldNotebook.apply(this,arguments);};
 const oldHold=open105HoldNotebook;open105HoldNotebook=function(){if(early()){OPEN105.hold=false;uncover105();return true;}return oldHold.apply(this,arguments);};
 const oldLandfall=cine84Landfall;cine84Landfall=function(){return active()?film():oldLandfall.apply(this,arguments);};
 const oldTalk=openTalk;openTalk=function(a){if(early()&&a?.v?.native63&&contact(a))return;return oldTalk.apply(this,arguments);};
 const oldNight=campaignNightTick70;campaignNightTick70=function(){if(active()&&(!R.met||dayCount<R.nightsFrom))return;return oldNight.apply(this,arguments);};
 const oldSupper=campaignSupperTick70;campaignSupperTick70=function(){if(early())return;return oldSupper.apply(this,arguments);};
 const oldWant=civicWant;civicWant=function(a,w,hr){if(early()&&R.crew[String(uid68(a))]&&!a.dead&&!a.hidden&&!a.v.sleeping&&!a.v.captive&&!a.hold63&&!a.carried63&&!a.ko72&&!a.brawl&&!a.flee&&!a.v.report&&!a.v.follow13&&!a.v.wound11&&!(a.v.sick>0))return'shore18';return oldWant.apply(this,arguments);};
 const oldAI=villagerAI;villagerAI=function(a,dt){const p=R.crew[String(uid68(a))];if(early()&&p&&a.v.cur==='shore18'&&!a.dead&&!a.hidden&&!a.v.sleeping&&!a.v.captive&&!a.hold63&&!a.carried63&&!a.ko72&&!a.brawl&&!a.flee&&!a.v.report&&!a.v.follow13&&!a.v.wound11&&!(a.v.sick>0)){goTo(a,'shore18',()=>({goal:nearGoal(Math.floor(p.x),Math.floor(p.z),Math.floor(p.y),2),gx:p.x,gy:p.y,gz:p.z}),dt);a.v.act='Keeping the landing camp';return;}return oldAI.apply(this,arguments);};
 HH.on('actionsFor:filter',a=>{if(!active()||!Array.isArray(a))return a;if(tgt?.prop?.tid==='shorecache18')a.unshift({n:'The landing supplies and camp',story105:true,fn:board});if(early()&&tgtEnt?.v?.native63)a.unshift({n:'Meet this household',story105:true,fn:()=>contact(tgtEnt)});return a;},{id:'codex18/shore-actions',owner:'codex',order:180000});
 const oldStep=stepTarget837;stepTarget837=function(){if(!early())return oldStep.apply(this,arguments);const b=HH.canoe18.state().boat,p=!R.unloaded?R.land:!R.camp?R.land:R.route[Math.min(R.route.length-1,R.route.reduce((a,q,i)=>Math.hypot(P.x-q.x,P.z-q.z)<Math.hypot(P.x-R.route[a].x,P.z-R.route[a].z)?i:a,0)+6)];return{x:p.x,y:p.y,z:p.z,title:!R.unloaded?'The landing cargo':!R.camp?'Raise the landing windbreak':'The worn path to fresh water',person:0};};
 const oldObjective=objectiveTick837;objectiveTick837=function(){const r=oldObjective.apply(this,arguments);if(!early()||!guideShow837()||realFight837())return r;const el=document.getElementById('obj837');if(el){el.classList.remove('hidden');el.querySelector('small').textContent='AT THE SHORE';el.querySelector('b').textContent=!R.unloaded?'Bring the cargo ashore':!R.camp?'Make a place for the crew':HH.contact18?.state().water?'Find someone who understands you':'Find fresh water along the worn path';el.querySelector('p').textContent=!R.unloaded?'Interact with the landing cargo or canoe. Unload the real food and timber before building.':!R.camp?'Menu, Stories in this town, opens the landing plan. Raise a windbreak, build more, fish, or explore.':HH.contact18?.state().water?'You found drinking water. Gestures can help, but agreements need understood words. Find Mira or Bram, or learn Keilan.':'The crew needs drinking water. Follow the well-used path inland. Your shore camp and canoe will remain.';}return r;};
 const oldDirect=HH.direct1203.world;HH.direct1203.world=function(g,B,pr){if(early()&&pr(3)&&tgtEnt?.v?.native63&&contact(tgtEnt))return true;return oldDirect.apply(this,arguments);};
 if(HH.handheld1202){const h=HH.handheld1202,old=h.openHub;h.openHub=function(){const r=old.apply(this,arguments),box=document.querySelector('#hh1202-hub .hh1202-buttons');if(active()&&box&&!box.querySelector('#shore18-open')){const b=document.createElement('button');b.id='shore18-open';b.className='btn';b.textContent='The shore camp and canoe';b.onclick=()=>h.runWorld(board);box.appendChild(b);}return r;};}
 HH.on('tick:after',dt=>{if(!active())return;scan-=dt;if(scan>0)return;scan=.5;if(R.watch16)watch16();else if(R.assignment&&!R.unloaded)cargoRetry();if(early()){CITY112.intro=null;VX84.lfDone=true;OPEN105.hold=false;uncover105();}if(R.guiding&&!inMenu&&!CINE69.scene){const index=R.route.reduce((a,p,i)=>Math.hypot(P.x-p.x,P.z-p.z)<Math.hypot(P.x-R.route[a].x,P.z-R.route[a].z)?i:a,0);if(index!=null&&index<R.route.length-1)followCampaign70(R.route[Math.min(index+6,R.route.length-1)],'Follow the path inland');}},{id:'codex18/shore-tick',owner:'codex',order:180000});
 HH.on('extSave:filter',d=>{d.shore18=JSON.parse(JSON.stringify({...R,nightsFrom:Number.isFinite(R.nightsFrom)?R.nightsFrom:null}));return d;},{id:'codex18/shore-save',owner:'codex',order:180000});
 HH.on('extLoad:after',d=>{R={...fresh(),...d?.shore18};if(R.on&&!R.met)R.nightsFrom=Infinity;scan=0;},{id:'codex18/shore-load',owner:'codex',order:180000});
 const oldReset=extReset;extReset=function(){const r=oldReset.apply(this,arguments);R=fresh();scan=0;return r;};
 // The outer finishStart wrapper in 055zp restores the founder and actors
 // from savedMoment1. Let that finish before borrowing P for Lisuna, still
 // before the first animation frame. Never resume a superseded world.
 function resumeNight16(){
   const world=R,gen=startGeneration105;
   queueMicrotask(()=>{
     if(world===R&&gen===startGeneration105&&R.lisuna?.pending&&active())night();
   });
 }
 // Only a new, completed Lisuna act starts the reel. Old landings already
 // saw the entire film. Record each milestone before playback, even on skip.
 function landingMemory16(event,after){
   const seen=R.memories16;
   if(!seen||seen.includes(event)||seen.length>=4){
     saveGame(false);after();return;
   }
   const index=seen.push(event);
   saveGame(false);
   lisunaOpening(after,false,index);
 }
 function nightSave(state){
  if(HH.whoWakes16?.keep(state))return saveGame(false); /* one of her later days (055zzzzo) */
  if(!R.lisuna?.pending)return false;
  R.lisuna={pending:true,...state};
  return saveGame(false);
 }
 HH.shore18={choose,nightSave,landingMemory16,lookoutIndex,oceanMap,checkStrand:()=>HH.firstStrand.check(R),active,early,cargoCount,board,unload,buildCamp,guide,contact,acceptContact:contactUnderstood,film,state:()=>JSON.parse(JSON.stringify(R)),view:()=>R /* only to be looked at: for whoever asks in every picture, without a copy of everything (28 Dec 2026) */,place:(id,x,y,z)=>{const p=R.crew[id];if(p){p.x=x;p.y=y;p.z=z;}return !!p;} /* a new standing place for one of the crew (CLEAR16, 055zzzzzv) */,errors};

})();
/* ===================== [THE SHORE v1.8] END ===================== */

/* ===================== [CANOE v1.8] BEGIN ===================== */
/* owner codex. A persistent hollow-log craft with hand-held paddle, shore access and ordinary-world rendering. */
(function(){
 'use strict';const Motion=window.EsmaruCanoeMotion;if(!Motion)return;const fresh=()=>({v:2,boat:null,on:false,moor:null,eye:null,side:1,wrecks:[]});let R=fresh(),transfer=null,move=0;const errors=[];
 const surface=(x,z,t)=>(typeof tideSurf1125==='function'?tideSurf1125():SEA+.88)+Math.sin(t*.85+x*.22)*.027+Math.sin(t*1.15+z*.18)*.016;
 function floatable(x,z,yaw){const cs=Math.cos(yaw),sn=Math.sin(yaw);for(const u of [-3.3,-1.65,0,1.65,3.3])for(const v of [-.5,0,.5]){const X=x+v*cs+u*sn,Z=z-v*sn+u*cs,ix=Math.floor(X),iz=Math.floor(Z);if(ix<2||iz<2||ix>=SX-2||iz>=SZ-2||groundY(ix,iz)+1>SEA+.53||get(ix,SEA,iz)!==WATER)return false;const deck=HH.city1205?.deck(X,Z,.2);if(Number.isFinite(deck)&&deck>SEA+.7&&deck<SEA+3)return false;for(let dy=0;dy<=2;dy++){const p=pcell.get(IDX(ix,SEA+dy,iz));if(p?.t.block)return false;}}return true;}
 function install(o){const wrecks=(R.wrecks||[]).slice(-3);if(R.boat?.status==='sunk')wrecks.push({...R.boat});R={...fresh(),wrecks,boat:Motion.create({x:o.x,z:o.z,y:SEA+.82,yaw:o.yaw}),moor:{...o.land}};return true;}
 const near=()=>R.boat&&!IN.on&&!P.dead&&Math.hypot(P.x-R.boat.x,P.z-R.boat.z)<8;
 function safeBank(radius=9){
  if(!R.boat)return null;
  // Enumerate real cell centres. Radial spokes missed narrow safe shelves.
  const b=R.boat;
  let best=null,limit=radius*radius;
  for(let iz=Math.floor(b.z-radius);iz<=b.z+radius;iz++)for(let ix=Math.floor(b.x-radius);ix<=b.x+radius;ix++){
    const x=ix+.5,z=iz+.5,d2=(x-b.x)**2+(z-b.z)**2;
    if(d2>limit)continue;
    const y=groundY(ix,iz)+1.02;
    if(!lowBank18(x,y,z))continue;
    limit=d2;best={x,y,z,d:Math.sqrt(d2)};
  }
  return best;
 }
 function board(){if(R.boat?.status!=='afloat'){toast('canoe18','The canoe has sunk. Make a replacement through the Build Book.',4000);return false;}if(!near()||R.on||transfer||ACT.cur||BODY63.carry||BODY63.phase||P.riding||IN.on||realFight837()){toast('canoe18','Approach the canoe on foot, with your hands free and clear of combat.',4000);return false;}if(!floatable(R.boat.x,R.boat.z,R.boat.yaw)){toast('canoe18','The canoe needs a clear stretch of water before you can board.',4000);return false;}
  closePanel();R.on=true;R.eye=P.eye;R.moor=null;R.boat.vx=R.boat.vz=R.boat.turn=0;CB.lock=null;CB.engaged=null;CB.swing=null;CB.crouch=false;CB.holster=true;const dest=seat();transfer={from:{x:P.x,y:P.y,z:P.z},to:dest,t:0,board:true};releaseHeldInput();toast('canoe18','Left stick paddles and steers. X uses fishing gear. Y opens the canoe menu. B cancels fishing or steps onto a nearby bank.',6500);saveGame(false);return true;
 }
 function seat(){const b=R.boat;return{x:b.x+Math.sin(b.yaw)*1.3,y:b.y-.1,z:b.z+Math.cos(b.yaw)*1.3};}
 function leave(){if(!R.on||transfer)return false;if(HH.fishing18?.busy()){HH.fishing18.cancel();return true;}const p=safeBank();if(!p){toast('canoe18','Paddle close to a low, clear bank before stepping ashore.',4500);return false;}
  closePanel();transfer={from:{x:P.x,y:P.y,z:P.z},to:p,t:0,board:false};R.boat.vx=R.boat.vz=R.boat.turn=0;releaseHeldInput();return true;
 }
 function release(){R.on=false;transfer=null;if(R.eye!=null)P.eye=R.eye;R.eye=null;P.vx=P.vy=P.vz=P.fall=0;P.boating18=false;releaseHeldInput();}
 function panel(){if(HH.canoe18?.details)return HH.canoe18.details();if(!R.boat)return false;return cmxRender('The canoe',()=>'<p>A hollowed wooden hull, a hand-held paddle and fishing gear. It remains where you leave it. The crossing ship has already gone.</p>'+(R.on?cx('Step onto a nearby bank',leave):cx('Board the canoe',board))+cx('Fishing gear and methods',()=>HH.fishing18?.panel())+(HH.shore18.active()?cx('The shore camp and supplies',HH.shore18.board):'')+'<p class="small">Left stick: paddle and steer. Right stick: look. X: use fishing gear. Y: canoe menu. B: cancel a cast, or step ashore when a bank is in reach. You can keep your first-person or third-person camera.</p>',closePanel);}
 const oldPlayer=updatePlayer;updatePlayer=function(dt){if(!R.on&&!transfer)return oldPlayer.apply(this,arguments);if(P.dead||BODY63.phase||body106Recovering(P)){release();return oldPlayer.apply(this,arguments);}if(paused||inMenu)return;
  if(transfer){transfer.t+=dt;const t=Math.min(1,transfer.t/.8),u=t*t*(3-2*t);for(const k of ['x','y','z'])P[k]=transfer.from[k]+(transfer.to[k]-transfer.from[k])*u;P.y+=Math.sin(t*Math.PI)*.12;P.vx=P.vy=P.vz=0;P.fall=0;if(t===1){const a=transfer;transfer=null;if(!a.board){R.moor={...a.to};release();P.onGround=true;saveGame(false);}else{P.eye=.98;saveGame(false);}}return;}
  const [kx,kz]=kbMove(),steer=clamp(inp.mx+kx,-1,1),throttle=clamp(inp.mz+kz,-1,1),busy=HH.fishing18?.busy(),power=!isCreative()&&P.stam<4?.35:1;
  move=Math.abs(throttle)+Math.abs(steer);if(Math.abs(steer)>.15)R.side=steer>0?1:-1;
  Motion.step(R.boat,dt,{throttle:busy?0:throttle,steer:busy?0:steer,power},{surface,canFloat:floatable,bed:(x,z)=>groundY(Math.floor(x),Math.floor(z))+1});if(R.boat.status!=='afloat'){HH.canoe18.founder();return oldPlayer.apply(this,arguments);}const p=seat();Object.assign(P,{x:p.x,y:p.y,z:p.z,vx:R.boat.vx,vy:0,vz:R.boat.vz,flying:false,onGround:false,inWater:false,headWater:false,fall:0,boating18:true});P.eye=.98;P.sprint=false;
  if(!isCreative()&&move>.1&&!busy)P.stam=Math.max(0,P.stam-dt*.55);if(R.boat.blocked&&move>.1)toast('canoe18bank','Shallow water or a low crossing. Back-paddle or turn toward deeper water.',2200);
  HH.fishing18?.tick(dt);return;
 };
 const oldDirect=HH.direct1203.world;HH.direct1203.world=function(g,B,pr,rl,dt){if(R.on||transfer){if(!transfer){inp.mx=dz(g.axes[0]||0);inp.mz=-dz(g.axes[1]||0);PAD.ownMove=!!(inp.mx||inp.mz);P.yaw-=dz(g.axes[2]||0)*(dt||1/60)*2.7*S.sens;P.pitch=clamp(P.pitch-dz(g.axes[3]||0)*(dt||1/60)*2.1*S.sens,-1.1,1.1);}if(pr(8)){map8Open();return true;}if(pr(1)){if(!transfer)leave();return true;}if(pr(3)){if(!transfer)panel();return true;}if(pr(2)){if(!transfer)HH.fishing18?.press();return true;}if(pr(0)||pr(4)||pr(5)||pr(6)||pr(7)||pr(10)||pr(11)||pr(12)||pr(13)||pr(14)||pr(15))return true;return true;}
  if(pr(3)&&near()&&!tgtEnt&&!ACT.cur&&!BODY63.carry&&!CINE69.scene){panel();return true;}return oldDirect.apply(this,arguments);};
 HH.on('actionsFor:filter',a=>{if(Array.isArray(a)&&near()&&!R.on)a.unshift({n:'Board or inspect the canoe',story105:true,fn:panel});return a;},{id:'codex18/canoe-actions',owner:'codex',order:180100});
 const oldPose=playerPose63;playerPose63=function(){const o=oldPose.apply(this,arguments)||{};if(R.on){o.player63=true;o.seat=true;o.spd=0;}return o;};
 const oldHuman=drawHumanMesh;drawHumanMesh=function(dn,age,out,eff,x,y,z,yaw,anim,mvf,t,o,L){if(R.on&&o?.player63){yaw=R.boat.yaw;mvf=0;}return oldHuman.call(this,dn,age,out,eff,x,y,z,yaw,anim,mvf,t,o,L);};
 const oldWeapon=cbWeapon;cbWeapon=function(){return R.on?null:oldWeapon.apply(this,arguments);};const oldBow=cbBow;cbBow=function(){return R.on?null:oldBow.apply(this,arguments);};
 const oldUse=doUse;doUse=function(){if(R.on){panel();return true;}return oldUse.apply(this,arguments);};
 HH.on('poseBones:pose',(A,D,dn,o)=>{if(!R.on||!o.player63)return;const b=R.boat,ph=b.phase*6.283,pull=Math.sin(ph),side=R.side;A.P0[0]=D.legLen*.25;A.P0[2]=0;A.P0[3]=b.roll*.4;A.legs=[1.4,-1.8,1.4,-1.8];A.kL=A.kR=0;A.T1[0]=-.10-Math.max(0,pull)*move*.08;A.T1[1]=side*pull*move*.13;A.la=.85+pull*.18*move;A.ra=.9+pull*.22*move;A.lf=.7;A.rf=.35;A.lz=.12;A.rz=-.12;},{id:'codex18/canoe-pose',owner:'codex',order:180100});
 HH.on('drawViewModel:gate',()=>!R.on||thirdPerson63(),{id:'codex18/canoe-viewmodel',owner:'codex',order:-180100});
 C117_BUILD.canoe18=d=>{const half=u=>Math.max(.018,.68*Math.pow(Math.sin(Math.PI*u),.48)),rim=u=>.28+.32*Math.pow(Math.abs(2*u-1),3),keel=u=>-.33+.42*Math.pow(Math.abs(2*u-1),5);
  const pt=(u,v,side,inner)=>{const a=v*Math.PI/2,w=Math.max(.006,half(u)-(inner?.065:0)),lo=keel(u)+(inner?.065:0);return[side*w*Math.sin(a),lo+(rim(u)-lo)*(1-Math.cos(a)),3.7-7.4*u];};
  for(const side of [-1,1])for(const inner of [false,true])mbGrid(d,28,8,(u,v)=>pt(u,v,side,inner),(u,v,i,j)=>{const tone=.85+.08*Math.sin(u*83+v*4)+.025*Math.cos(v*49+u*17),c=inner?[.48,.31,.16]:[.34,.21,.105];return c.map(x=>x*tone);},side>0!==inner);
  for(const side of [-1,1])for(let i=0;i<28;i++){const a=pt(i/28,1,side,false),b=pt((i+1)/28,1,side,false);mbCyl(d,a,b,.035,.035,5,[.26,.16,.08],true);}
  for(let i=3;i<24;i+=2){const u=i/28,z=3.7-7.4*u,y=keel(u)+.075;mbCyl(d,[-half(u)*.5,y+.025,z],[-half(u)*.25,y,z+.12],.008,.004,3,[.34,.21,.11],false);}
  for(const z of [-.6,1.4])mbBox(d,0,.08,z,.92,.045,.13,[.4,.25,.13]);
  mbCyl(d,[-.25,-.17,.5],[.18,-.17,.5],.1,.07,9,[.48,.31,.13],true);
 };
 C117_BUILD.paddle18=d=>{mbCyl(d,[0,.05,0],[0,-.72,0],.019,.022,7,[.43,.27,.13],true);mbCyl(d,[-.095,.05,0],[.095,.05,0],.022,.022,6,[.43,.27,.13],true);mbGrid(d,4,12,(u,v)=>[(u-.5)*.22*Math.pow(Math.sin(Math.PI*v),.45),-.61-.65*v,Math.sin(u*Math.PI)*.012],()=>[.5,.32,.16]);};
 C117_BUILD.canoePost18=d=>mbCyl(d,[0,0,0],[0,.65,0],.06,.045,7,[.32,.21,.12],true);
 C117_BUILD.canoeCargo18=d=>{mbBox(d,0,.2,0,.65,.42,.6,[.57,.44,.26]);for(const z of [-.2,.2])mbCyl(d,[-.38,.4,z],[.38,.4,z],.018,.018,5,[.28,.23,.14],true);};
 C117_BUILD.canoeLine18=d=>mbCyl(d,[0,0,0],[0,1,0],.006,.006,4,[.69,.6,.4],true);
 function line(a,b,width){const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],len=Math.hypot(dx,dy,dz);if(len<.001)return;const yaw=Math.atan2(dx,dz),pitch=Math.acos(clamp(dy/len,-1,1));c117Put('canoeLine18',mM(c117TRS(a[0],a[1],a[2],yaw,pitch,0),mS(width||1,len,width||1)));}
 function draw(L){if(HH.islandNight?.active||!R.boat||!running||IN.on||bmOn)return;const b=R.boat;if(Math.hypot(b.x-camEx,b.z-camEz)>125){if(HH.fishing18){const q=C117.q;C117.q=[];try{HH.fishing18.draw(L,null,line);c117Draw(L);}finally{C117.q=q;restoreProgE();}}return;}const old=C117.q;C117.q=[];try{const t=performance.now()/1000,y=b.y,pitch=b.pitch,roll=b.roll,M=c117TRS(b.x,y,b.z,b.yaw,pitch,roll);c117Put('canoe18',M);for(const w of R.wrecks||[])if(Math.hypot(w.x-camEx,w.z-camEz)<100)c117Put('canoe18',c117TRS(w.x,w.y,w.z,w.yaw,w.pitch,w.roll));
   if(b.status==='afloat'&&HH.shore18.active())for(let i=0,n=HH.shore18.cargoCount();i<n;i++)c117Put('canoeCargo18',mM(M,mT(0,.02,i?-1.2:-1.9)));
   if(R.moor&&b.status==='afloat'){const bow=c117Pt(M,[0,.32,-2.7]);c117Put('canoePost18',c117TRS(R.moor.x,R.moor.y,R.moor.z,0));line([R.moor.x,R.moor.y+.38,R.moor.z],bow,1.8);}
   const stroke=Math.sin(b.phase*6.283),p=R.on?c117Pt(M,[R.side*.68,.88,1.1-stroke*.45]):c117Pt(M,[.28,.35,-.3]);c117Put('paddle18',c117TRS(p[0],p[1],p[2],b.yaw,R.on?.25+stroke*.5:1.42,R.on?R.side*.23:0));
   HH.fishing18?.draw(L,M,line);c117Draw(L);
  }catch(err){if(errors.length<8)errors.push(String(err.message||err));}finally{C117.q=old;restoreProgE();}}
 HH.on('drawAmbient:after',draw,{id:'codex18/canoe-draw',owner:'codex',order:180100});
 const hud=document.createElement('div');hud.id='canoe18hud';hud.style.cssText='position:fixed;z-index:280;bottom:max(12px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);display:none;max-width:90%;padding:6px;background:#171b18e8;border:1px solid #c8af7c;border-radius:10px;color:#f4e7ca;text-align:center;font:14px Georgia';
 hud.innerHTML='<span class="status"></span><div style="display:flex;gap:5px;justify-content:center"><button class="btn" data-c="fish" style="min-width:85px;min-height:44px">X Fish</button><button class="btn" data-c="menu" style="min-width:85px;min-height:44px">Y Canoe</button><button class="btn" data-c="back" style="min-width:85px;min-height:44px">B Shore</button></div>';document.body.appendChild(hud);hud.onclick=ev=>{const c=ev.target.closest('[data-c]')?.dataset.c;if(c==='fish'){if(R.on)HH.fishing18?.press();else panel();}else if(c==='menu')panel();else if(c==='back')leave();};
 const style=document.createElement('style');style.textContent='body.boating18 #qg837,body.boating18 #padHints{display:none!important}';document.head.appendChild(style);
 HH.on('render:after',()=>{document.body.classList.toggle('boating18',R.on);const show=running&&!inMenu&&!paused&&!CINE84.on&&!CINE69.scene&&!ACT.cur?.unloading18&&(R.on||near())&&!S.clean118;hud.style.display=show?'block':'none';if(show){hud.querySelector('.status').textContent=(HH.canoe18.status?HH.canoe18.status()+' · ':'')+(R.on?(HH.fishing18?.status()||'Left stick paddles and steers. Right stick looks.'):'The landing canoe');hud.querySelector('[data-c=fish]').style.display=R.on?'':'none';hud.querySelector('[data-c=back]').style.display=R.on?'':'none';}},{id:'codex18/canoe-hud',owner:'codex',order:180100});
 HH.on('extSave:filter',d=>{d.canoe18=JSON.parse(JSON.stringify(R));return d;},{id:'codex18/canoe-save',owner:'codex',order:180100});
 HH.on('extLoad:after',d=>{R={...fresh(),...d?.canoe18};if(R.boat)R.boat=Motion.create({...R.boat});transfer=null;},{id:'codex18/canoe-load',owner:'codex',order:180100});
 const oldReady=finishStart;finishStart=function(){const r=oldReady.apply(this,arguments);if(R.on&&R.boat){if(R.boat.status==='afloat'&&floatable(R.boat.x,R.boat.z,R.boat.yaw)){Object.assign(P,seat());P.eye=.98;P.boating18=true;}else{const p=safeBank(18);release();if(p)Object.assign(P,p);toast('canoe18','The landing changed while away. Returned to a clear bank.',5000);}}return r;};
 const oldReset=extReset;extReset=function(){const r=oldReset.apply(this,arguments);R=fresh();transfer=null;move=0;return r;};
 HH.canoe18={install,floatable,near,board,leave,panel,release,seat,safeBank,surface,line,occupied:()=>R.on||!!transfer,state:()=>JSON.parse(JSON.stringify(R)),riding:()=>R.on&&!transfer,model:()=>R.boat,errors};
})();
/* ===================== [CANOE v1.8] END ===================== */

/* ===================== [WATERS AND WORK v1.8] BEGIN ===================== */
/* owner codex. Three real techniques, actual fish, saved gear, finite catches and culturally situated teaching. */
(function(){
 'use strict';const fresh=()=>({v:1,method:'line',net:0,netMade:false,traps:[],next:1,catches:{},lessons:{},style:'castilian'});let R=fresh(),cast=null,target=null;const errors=[];const clock=()=>dayCount+tod;
 const fishTypes=new Set(['viejaF','viejaM','bogue']);const fishName={viejaF:'parrotfish',viejaM:'parrotfish',bogue:'bogue'};
 defI('fresh_fish18','Fresh Fish','food',{food:{hunger:10,thirst:0,hp:0},cook:'cooked_fish18'});defI('cooked_fish18','Cooked Fish','food',{food:{hunger:32,thirst:0,hp:4}});READY67.push('cooked_fish18');RECIPES67.fish18={name:'Cooked fish',need:{fresh_fish18:1},out:'cooked_fish18',n:1};
 const oldIcon=iconURL;iconURL=function(id){if(!['fresh_fish18','cooked_fish18'].includes(id))return oldIcon.apply(this,arguments);if(iconCache[id])return iconCache[id];const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d');g.fillStyle=id==='fresh_fish18'?'#9ba89a':'#ad7d43';g.beginPath();g.ellipse(15,16,10,6,-.2,0,6.283);g.fill();g.beginPath();g.moveTo(23,15);g.lineTo(31,8);g.lineTo(30,23);g.closePath();g.fill();g.fillStyle='#ecdfc0';g.beginPath();g.ellipse(12,18,6,2,-.2,0,6.283);g.fill();g.fillStyle='#1a2422';g.beginPath();g.arc(8,14,1.6,0,6.283);g.fill();return iconCache[id]=c.toDataURL();};
 HH.on('drawViewModel:gate',()=>!['fresh_fish18','cooked_fish18'].includes(held()?.id),{id:'codex18/fish-hands',owner:'codex',order:-180200});
 const traditions={
  keilan:{name:'Keilan',method:'basket',line:'The basket holds fish because of its mouth, not because you leave it anywhere in the sea. Set it in a shallow run, mark it, and come back. Other households fish this water too.'},
  castilian:{name:'Castilian',method:'line',line:'Keep the line quiet and watch the float. An iron hook does not help if you drag it past every fish. Save part of the catch for the people waiting by the fire.'},
  ndasaro:{name:'Ndasaro',method:'basket',line:'At home the river decided when we worked together. Here I must learn its channels before I claim to know them. Place the mouth of a basket where fish actually pass, and remember who set the next one.'},
  talowe:{name:'Talowe',method:'net',line:'A cast net must open before its weights pull it under. Turn from the hips, release the gathered mesh, then let it settle. A lagoon is a workplace, and people notice whose catch reaches the landing.'},
  hirombe:{name:'Hirombe',method:'basket',line:'The channels carry food into the mangroves and back out. Do not trample the roots to reach it. A shallow basket and a clear marker let you work without forgetting the place you depend on.'},
  bigbaka:{name:'Bigbaka',method:'net',line:'One of us knows river baskets. Another knows how to mend a net. The sea has made us learn from each other. We share the hauling, and we should share the catch.'},
  ladino:{name:'Ladino',method:'net',line:'I can bargain at the Castilian counter and mend the net my family taught me to make. Both matter here. Count the catch honestly, and do not let the person who owns the stall pretend they did all the work.'},
  keistila:{name:'Keistila',method:'basket',line:'There is more than one hearth in what we know. We have kept the local basket mouth and changed the cordage. Watch it work in this channel before you decide whose way is better.'},
  french:{name:'French',method:'line',line:'A quiet line works while a busy crew prepares the shore gear. Check the hook, keep your footing, and bring the fish home before it spoils.'},
  english:{name:'English',method:'line',line:'You cannot pull a net through every rocky bottom. Here a line gives us a better chance. Learn the ground beneath the water before you choose the gear.'}
 };
 function identity(e){let k=e?.v?.p118?.people||HH.weight12?.peopleOf(e)||'castilian';if(e?.v?.native63)k='keilan';return({kastila:'castilian',castile:'castilian','keistila-main':'keistila',meiskeila:'keistila'})[k]||k;}
 function cell(x,z){return dayCount+':'+Math.floor(x/20)+':'+Math.floor(z/20);}
 function allowance(x,z){return Math.max(0,4-(R.catches[cell(x,z)]||0));}
 function fishAt(x,z,r=14){return(SEA119.agents||[]).filter(a=>fishTypes.has(a.type)&&Math.hypot(a.x-x,a.z-z)<=r&&a.y<SEA+.8&&a.y>groundY(a.x|0,a.z|0));}
 function capture(a,x,z){if(!a||!(SEA119.agents||[]).includes(a)||!allowance(x,z))return false;SEA119.agents.splice(SEA119.agents.indexOf(a),1);if(a.school?.m){const i=a.school.m.indexOf(a);if(i>=0)a.school.m.splice(i,1);}const k=cell(x,z);R.catches[k]=(R.catches[k]||0)+1;const keys=Object.keys(R.catches);if(keys.length>80)for(const k of keys.slice(0,-80))delete R.catches[k];giveItem('fresh_fish18',1,true);return true;}
 function cancel(){cast=null;target=null;return true;}
 function status(){if(!cast)return R.method==='line'?'X: bait and cast the handline. Y: gear and canoe.':R.method==='net'?'X: cast the net. Y: gear and canoe.':'X: set a woven basket in shallow water. Y: manage gear.';if(cast.kind==='line')return cast.t<cast.bite?'Watch the float. Wait for the bite.':'Bite! Press X to pull the line. B lets it go.';return cast.t<2.4?'Let the cast net open and settle.':'Press X to haul the net: '+cast.haul+' of 3 pulls.';}
 function press(){if(!HH.canoe18.riding())return false;if(cast){if(cast.kind==='line'){if(cast.t<cast.bite){toast('fish18','Let the float settle. Pull when it dips.',2500);return false;}const c=cast,a=target;cancel();if(a&&Math.hypot(a.x-c.x,a.z-c.z)<8&&capture(a,c.x,c.z)){toast('fish18','A '+fishName[a.type]+' is aboard. Cook it or put food into the shared store.',5000);saveGame(false);return true;}toast('fish18','The fish escaped. Try a quieter place.',3500);return false;}
   if(cast.t<2.4){toast('fish18','Let the weights settle before hauling.',2200);return false;}if(cast.t-cast.lastPull<.35)return false;cast.lastPull=cast.t;cast.haul++;if(cast.haul>=3){const c=cast;cancel();let n=0;for(const a of fishAt(c.x,c.z,3.8).slice(0,2))if(capture(a,c.x,c.z))n++;toast('fish18',n?'You hauled '+n+' fish into the canoe.':'The net came back empty. Watch for a school before casting.',4500);saveGame(false);}return true;}
  if(R.method==='basket')return placeTrap();const b=HH.canoe18.model();if(Math.hypot(b.vx,b.vz)>.65){toast('fish18','Let the canoe slow before handling the fishing gear.',3500);return false;}const x=b.x-Math.sin(b.yaw)*4,z=b.z-Math.cos(b.yaw)*4;if(!allowance(x,z)){toast('fish18','You have worked this patch today. Try another stretch of water.',4500);return false;}
  if(R.method==='line'){const F=fishAt(x,z,14).sort((a,c)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(c.x-x,c.z-z));if(!F.length){toast('fish18','No fish are moving nearby. Try the reef edge or a shallow run.',4500);return false;}if(!isCreative()&&have('bread')<1){toast('fish18','Bring one bread for bait. The canoe already carries the handline.',4500);return false;}if(!isCreative())takeItem('bread',1);target=F[0];cast={kind:'line',t:0,bite:4.5+Math.min(3,Math.hypot(target.x-b.x,target.z-b.z)*.12),x:target.x,z:target.z,signalled:false};toast('fish18','The baited line is out. Watch the float, then press X at the bite.',4500);}
  else{if(R.net<=0){toast('fish18','Weave or mend a cast net from Fishing gear first.',4000);return false;}if(!isCreative())R.net--;cast={kind:'net',t:0,x,z,haul:0,lastPull:-1};toast('fish18','The net opens over the water. Let it settle, then make three measured pulls with X.',4500);}return true;
 }
 function tick(dt){if(!cast)return;cast.t+=dt;const b=HH.canoe18.model();if(!b||Math.hypot(b.x-cast.x,b.z-cast.z)>23){cancel();toast('fish18','The canoe moved too far from the fishing gear.',3500);return;}if(cast.kind==='line'){if(cast.t>=cast.bite&&!cast.signalled){cast.signalled=true;rumble(.16,.2,180);toast('fish18','The float dips. X: pull the line.',2400);}if(cast.t>cast.bite+(S.reduce?3.2:2.5)){cancel();toast('fish18','The bite passed. Bait another cast when ready.',3500);}}else if(cast.t>20){cancel();toast('fish18','The net drifted out of reach. Cast again when the canoe is steady.',4000);}}
 function spend(needs){if(isCreative())return true;if(Object.entries(needs).some(([k,n])=>have(k)<n)){toast('fish18','Needed: '+Object.entries(needs).map(([k,n])=>n+' '+ITEMS[k].label).join(', ')+'. Nothing was spent.',5000);return false;}for(const[k,n]of Object.entries(needs))takeItem(k,n);return true;}
 function enough(needs){return isCreative()||Object.entries(needs).every(([k,n])=>have(k)>=n);}
 function craftNet(){const mend=R.netMade||R.net>0,needs=mend?{fiber:2,rope:1}:{fiber:5,rope:2};if(!enough(needs)){toast('fish18','Bring the materials shown in Fishing gear. Nothing was spent.',4000);return false;}closePanel();startAct({name:mend?'Mending the cast net':'Weaving and weighting a cast net',dur:5,fishing18:true,end(){if(!spend(needs))return;R.netMade=true;R.net=12;R.method='net';saveGame(false);toast('fish18','The net is ready for twelve casts. Reeds and cordage can mend it later.',5000);}});return true;}

 function shallowPoint(){const b=HH.canoe18.model();if(!b)return null;for(let r=2;r<=6;r++)for(let k=0;k<16;k++){const a=b.yaw+(k/16-.5)*Math.PI,x=b.x-Math.sin(a)*r,z=b.z-Math.cos(a)*r,y=groundY(x|0,z|0)+1,depth=SEA+.88-y;if(depth<.55||depth>2.8||x<2||z<2||x>SX-3||z>SZ-3||get(x|0,SEA,z|0)!==WATER||R.traps.some(t=>Math.hypot(t.x-x,t.z-z)<7))continue;return{x,y,z,yaw:a};}return null;}
 function placeTrap(){if(!HH.canoe18.riding())return false;if(R.traps.length>=8){toast('fish18','You already have eight marked baskets. Bring one back before setting another.',4500);return false;}const p=shallowPoint();if(!p){toast('fish18','Find a shallow run with clear water and room between the baskets.',4500);return false;}if(!spend({fiber:3,stick:2,rope:1}))return false;R.traps.push({id:R.next++,...p,start:clock(),style:R.style});saveGame(false);toast('fish18','A woven basket is anchored and marked. Check it after four game hours. Creative baskets can be checked immediately.',6000);return true;}
 function collect(id,remove=false){const t=R.traps.find(t=>t.id===id);if(!t||Math.hypot(P.x-t.x,P.z-t.z)>8){toast('fish18','Reach the actual basket before checking it.',3500);return false;}if(!remove&&!isCreative()&&clock()-t.start<1/6){toast('fish18','The basket needs time in the water. Four game hours between checks.',4000);return false;}let n=0;if(isCreative()||clock()-t.start>=1/6){for(const a of fishAt(t.x,t.z,8).slice(0,2))if(capture(a,t.x,t.z))n++;t.start=clock();}if(remove){R.traps=R.traps.filter(a=>a!==t);giveItem('fiber',2,true);giveItem('stick',2,true);}saveGame(false);toast('fish18',(n?'Collected '+n+' fish. ':'No fish in the basket. ')+(remove?'The reusable frame is back aboard.':'The basket stays in its marked position.'),4500);return true;}
 function cook(shared){if(HH.canoe18.riding()){toast('fish18','Step ashore and use a real fire to cook.',3500);return false;}const fire=props.find(p=>['fire70','hearth','campfire'].includes(p.tid)&&Math.hypot(p.cx-P.x,p.cz-P.z)<5);if(!fire){toast('fish18','Stand by a real camp fire or hearth.',3500);return false;}if(!enough({fresh_fish18:1,log:1})){toast('fish18','Bring one fresh fish and one log. Nothing was spent.',3500);return false;}closePanel();startAct({name:'Cooking the fresh catch',dur:5,fishing18:true,tick(){if(!props.includes(fire)||Math.hypot(fire.cx-P.x,fire.cz-P.z)>5)stopAct(false);},end(){if(!props.includes(fire)||Math.hypot(fire.cx-P.x,fire.cz-P.z)>5||!spend({fresh_fish18:1,log:1}))return;if(shared)stockAdd('cooked_fish18',1);else giveItem('cooked_fish18',1,true);saveGame(false);toast('fish18',shared?'A cooked fish is in the shared food store.':'Your cooked fish is ready to eat.',4000);}});return true;}
 function panel(){return cmxRender('Fishing gear and methods',()=>'<p>Choose the technique for the water. All of these skills can be taught across communities. Actual fish must be present, and a worked patch needs time before another day\u2019s catch.</p>'+cx('Use a baited handline · one bread per cast',()=>{cancel();R.method='line';closePanel();})+cx('Use the cast net · '+R.net+' casts left',()=>{cancel();R.method='net';closePanel();})+cx(R.netMade||R.net>0?'Mend the cast net · two fibre, one rope':'Weave a cast net · five fibre, two rope',craftNet)+cx('Set woven fish baskets · three fibre, two sticks, one rope',()=>{cancel();R.method='basket';closePanel();})+R.traps.map(t=>'<p>Basket '+t.id+': '+(isCreative()||clock()-t.start>=1/6?'ready to check':'soaking')+'</p>'+cx('Check basket '+t.id,()=>collect(t.id))+cx('Bring basket '+t.id+' back',()=>collect(t.id,true))+cx('Mark basket '+t.id,()=>{closePanel();followCampaign70(t,'Your marked fish basket');})).join('')+cx('Cook a fish for yourself at a nearby fire',()=>cook(false))+cx('Cook a fish for the shared store',()=>cook(true))+'<p class="small">Handline: wait for the float to dip, then X. Cast net: let it open, then make three X pulls. Basket: leave it in a shallow run for four game hours. B cancels the gear you are handling. Fishing does not require a keyboard.</p>'+'<h3>People you learned with</h3>'+Object.values(R.lessons).map(l=>'<p>'+htmlText67(l.name)+' · '+htmlText67(l.culture)+'</p>').join(''),()=>HH.canoe18.panel());}
 function teach(a){if(!a?.v||a.dead||a.hidden||a.v.sleeping||a.v.captive||a.ko72||a.v.sick>0||a.v.wound11||Math.hypot(a.x-P.x,a.z-P.z)>5)return false;if(a.v.native63&&HH.contact18&&!HH.contact18.canUnderstand(a))return HH.contact18.meet(a);const k=identity(a),t=traditions[k]||traditions.castilian;
  return playStoryScene69({id:'fishing18-teach',actor:a,title:a.v.name+' · working the water',line:t.line,gesture:'listen',choices:[{id:'gear',text:'Show me how the gear works.',run:()=>{const id=String(uid68(a));if(!R.lessons[id]){R.lessons[id]={name:a.v.name,culture:t.name,day:dayCount};addFriend(a,2);}R.style=k;R.method=t.method;endStoryScene69();setTimeout(panel,120);saveGame(false);}},{id:'catch',text:'What should we do with the catch?',run:()=>playStoryScene69({id:'fishing18-catch',actor:a,title:a.v.name+' · the catch',line:k==='bigbaka'||k==='keilan'?'Feed the people who helped before you count what you can sell. The fishing ground and the landing must stay usable tomorrow.':k==='ladino'?'Bring food home, pay the people who helped, and keep account of what the market takes. A good catch can still leave a household hungry.':'Cook what we will eat, put a share in the store, and leave the small fish to grow. Supplies do not become somebody else\u2019s responsibility when you leave the canoe.',choices:[{id:'cook',text:'Show me cooking and the shared store.',run:()=>{endStoryScene69();setTimeout(panel,120);}},{id:'bye',text:'I will remember that.',run:endStoryScene69}]})},{id:'bye',text:'Another time.',run:endStoryScene69}]});
 }
 HH.on('actionsFor:filter',a=>{if(Array.isArray(a)&&tgtEnt?.v&&!tgtEnt.dead)a.push({n:'Fishing, gear and the people who work the water',story105:true,fn:()=>teach(tgtEnt)});return a;},{id:'codex18/fishing-dialogue',owner:'codex',order:180200});
 C117_BUILD.fishFloat18=d=>{mbCyl(d,[0,-.06,0],[0,.08,0],.045,.026,7,[.61,.42,.21],true);};
 C117_BUILD.fishBasket18=d=>{for(let i=0;i<18;i++){const a=i/18*6.283,b=(i+1)/18*6.283;for(let j=0;j<8;j++){const y=.06+j*.07,r=.32*(1-j*.055);mbCyl(d,[Math.cos(a)*r,y,Math.sin(a)*r],[Math.cos(b)*r,y,Math.sin(b)*r],.009,.009,3,[.5,.36,.17],false);}mbCyl(d,[Math.cos(a)*.32,.03,Math.sin(a)*.32],[Math.cos(a)*.19,.57,Math.sin(a)*.19],.008,.008,3,[.58,.42,.2],false);}mbCyl(d,[0,.58,0],[0,.36,0],.11,.045,12,[.29,.21,.1],false);};
 C117_BUILD.castNet18=d=>{for(let i=0;i<16;i++){const a=i/16*6.283,b=(i+1)/16*6.283;mbCyl(d,[0,.12,0],[Math.cos(a),0,Math.sin(a)],.004,.004,3,[.62,.54,.35],false);for(const r of [.25,.5,.75,1])mbCyl(d,[Math.cos(a)*r,.12*(1-r),Math.sin(a)*r],[Math.cos(b)*r,.12*(1-r),Math.sin(b)*r],.004,.004,3,[.62,.54,.35],false);mbBox(d,Math.cos(a),-.025,Math.sin(a),.035,.04,.045,[.3,.3,.27]);}};
 function draw(L,M,line){const b=HH.canoe18.model(),time=b?.time||0;for(const t of R.traps){if(Math.hypot(t.x-camEx,t.z-camEz)>55)continue;c117Put('fishBasket18',c117TRS(t.x,t.y+.04,t.z,t.yaw));const y=HH.canoe18.surface(t.x,t.z,time);c117Put('fishFloat18',c117TRS(t.x,y,t.z,0));line([t.x,t.y+.55,t.z],[t.x,y,t.z],1);}
  if(!cast||!b)return;const y=HH.canoe18.surface(cast.x,cast.z,time),from=[P.x+Math.cos(P.yaw)*.2,P.y+.7,P.z-Math.sin(P.yaw)*.2];if(cast.kind==='line'){const bob=cast.t>=cast.bite?-.07*Math.abs(Math.sin(cast.t*15)):0;c117Put('fishFloat18',c117TRS(cast.x,y+bob,cast.z,0));line(from,[cast.x,y+bob,cast.z],.65);}else{const u=clamp(cast.t/1.5,0,1),x=b.x+(cast.x-b.x)*u,z=b.z+(cast.z-b.z)*u,scale=cast.t<1.5?.2+u*1.9:Math.max(.25,2.1-cast.haul*.55),Y=y+Math.sin(u*Math.PI)*.65-(cast.t>2?.12:0);c117Put('castNet18',c117TRS(x,Y,z,0,0,0,scale));line(from,[x,Y,z],1);}}
 HH.on('poseBones:pose',(A,D,dn,o)=>{if(!o.player63)return;if(ACT.cur?.fishing18){const v=Math.sin(ACT.cur.t*5);A.la=1.1+v*.12;A.ra=1.05-v*.12;A.lf=A.rf=.8;A.T1[0]=-.13;}if(!cast)return;if(cast.kind==='net'&&cast.t<1.5){const u=cast.t/1.5;A.T1[1]=-.3+.7*u;A.la=A.ra=.8+.7*Math.sin(u*Math.PI);A.lf=A.rf=.5;}else{const v=cast.kind==='net'?Math.sin((cast.t-cast.lastPull)*7):0;A.la=.85+v*.15;A.ra=.65-v*.15;A.lf=.8;A.rf=.65;A.T1[0]=-.12;}},{id:'codex18/fishing-pose',owner:'codex',order:180200});
 HH.on('extSave:filter',d=>{d.fishing18=JSON.parse(JSON.stringify(R));return d;},{id:'codex18/fishing-save',owner:'codex',order:180200});
 HH.on('extLoad:after',d=>{R={...fresh(),...d?.fishing18};cast=null;target=null;},{id:'codex18/fishing-load',owner:'codex',order:180200});
 const oldReset=extReset;extReset=function(){const r=oldReset.apply(this,arguments);R=fresh();cast=null;target=null;return r;};
 HH.fishing18={panel,press,tick,cancel,status,draw,teach,collect,placeTrap,cook,craftNet,identity,traditions,busy:()=>!!cast,state:()=>JSON.parse(JSON.stringify({...R,cast})),fishAt,errors};
})();
/* ===================== [WATERS AND WORK v1.8] END ===================== */

/* ===================== [THE WORN PATH v1.8] BEGIN ===================== */
/* owner codex. A seen watcher, embodied gestures and local interpreters connect landing, water and housing. */
(function(){
 'use strict';const fresh=()=>({v:1,prepared:false,scout:0,phase:'none',watch:null,home:null,seen:0,water:false,approached:false,following:0,path:[]});let R=fresh(),gesture=null,scan=0,pathMask=new Set();const errors=[];
 const active=()=>HH.shore18.active();const interpreters=new Set(['Mira Vale','Bram Vale']);
 const safe=a=>!!(a?.v&&!a.dead&&!a.hidden&&!a.v.sleeping&&!a.v.captive&&!a.hold63&&!a.carried63&&!a.ko72&&!a.brawl&&!a.flee&&!a.v.report&&!a.v.wound11&&!(a.v.sick>0));
 const person=id=>villagers().find(a=>String(uid68(a))===String(id));
 const nearby=a=>safe(a)&&Math.hypot(P.x-a.x,P.z-a.z)<7&&Math.abs(P.y-a.y)<3;
 function bridge(a){if(interpreters.has(a?.v?.name))return safe(a)?a:null;return villagers().find(b=>(interpreters.has(b.v.name)||!!(HH.two1125&&HH.two1125.lengua(b)))&&nearby(b)&&Math.hypot(a.x-b.x,a.z-b.z)<7)||null;}/* v1.12.5: the sisters from the landing boat interpret once they have listened (055l) */
 function canUnderstand(a){return !active()||!a?.v?.native63||keilanSkill72()>=35||!!bridge(a);}
 function water(){const a=props.filter(p=>p.tid==='well');return a.sort((a,b)=>Math.hypot(a.cx-P.x,a.cz-P.z)-Math.hypot(b.cx-P.x,b.cz-P.z))[0]||null;}
 function point(){const w=water();if(w)return{x:w.cx,y:w.y,z:w.cz};return HH.shore18.state().route.at(-1);}
 function pose(a,kind){gesture={id:uid68(a),kind,t:performance.now()/1000};faceTo(a,P.x-a.x,P.z-a.z,20,1);}
 function lookForTranslator(){const a=villagers().filter(a=>interpreters.has(a.v.name)&&!a.dead&&!a.hidden&&!a.v.captive).sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z))[0];endStoryScene69();if(a){followCampaign70(a,'Find someone who speaks Castilian');toast('contact18','A gesture leads toward another household. You still have to meet them.',4500);}else toast('contact18','No interpreter is available. Follow the water path and learn Keilan through repeated conversations and lessons.',6000);return!!a;}
 function meet(a){if(!active()||!nearby(a)||!a.v.native63)return false;if(R.phase==='watching'&&String(uid68(a))===String(R.scout)){flee(a);return true;}R.approached=true;
  if(canUnderstand(a)){const t=bridge(a);pose(a,'listen');if(HH.shore18.early())return HH.shore18.acceptContact(a);return playStoryScene69({id:'contact18-understood',actor:a,title:a.v.name+' · the landing company',line:interpreters.has(a.v.name)?'You do not need to shout. I speak Castilian. My father spoke it at home. I can help you understand the households, but I cannot promise you their ground. First draw water. Then ask what work and boundaries a home here would require.':'The landing is a beginning, not an agreement over the valley. Our households need their paths, water and fields. Speak with us before deciding where more houses will stand.',choices:[{id:'water',text:'Our crew needs fresh water.',run:()=>{pose(a,'point');endStoryScene69();followCampaign70(point(),'Reach the drinking-water well');}},{id:'homes',text:'Let us discuss repairs and permanent homes.',run:()=>{endStoryScene69();setTimeout(()=>HH.housing17.start(a),120);}},{id:'escort',text:'Will you come and interpret nearby?',run:()=>escort(t||a)},{id:'bye',text:'We will return before making promises.',run:endStoryScene69}]});}
  const p=phrase72('welcome');hearPhrase72(p);pose(a,'palm');return playStoryScene69({id:'contact18-untranslated',actor:a,title:a.v.name+' · speaking Keilan',line:p.k+'\n\nYou recognise no complete sentence. An open hand asks you to keep your distance. Their eyes move from you toward the path.',choices:[{id:'water',text:'Point to your empty cup, then inland.',run:()=>{pose(a,'point');endStoryScene69();followCampaign70(point(),'Follow their gesture toward fresh water');toast('contact18','They point uphill, then mime lifting a cup. You have a direction, not permission to build.',5500);}},{id:'listen',text:'Repeat the greeting and listen.',run:()=>{hearPhrase72(p);pose(a,'listen');endStoryScene69();toast('contact18','You repeat '+p.k+' Understanding grows through the language journal and real lessons.',5000);}},{id:'translate',text:'Gesture that you need someone who understands.',run:lookForTranslator},{id:'leave',text:'Lower your hands and step away.',run:endStoryScene69}]});
 }
 function escort(a){if(!nearby(a)||!interpreters.has(a.v.name))return false;endStoryScene69();R.following=uid68(a);a.v.path=null;a.v.gk=null;pose(a,'listen');toast('contact18',a.v.name+' will walk with you nearby. They stop to sleep, flee danger, or when you dismiss them.',5000);saveGame(false);return true;}
 function dismiss(){R.following=0;saveGame(false);toast('contact18','The interpreter returns to their own work and household.',4000);return true;}
 function fetchWater(){const w=water();if(!w||Math.hypot(P.x-w.cx,P.z-w.cz)>5)return false;closePanel();startAct({name:'Drawing drinking water for the landing',dur:4,contact18:true,tick(){if(!props.includes(w)||Math.hypot(P.x-w.cx,P.z-w.cz)>5)stopAct(false);},end(){if(!props.includes(w)||Math.hypot(P.x-w.cx,P.z-w.cz)>5)return;P.thirst=100;if(!R.water)giveItem('water72',1,true);R.water=true;campaignEvent70('water18','The shore company found a working drinking-water well along the worn inland path.');HH.shore18.landingMemory16('well',()=>toast('contact18','Drinking water found. The filled jug can go back to camp. The well and its approach are used by the inland households.',6000));}});return true;}
 function prepare(){if(!active()||R.prepared)return;const s=HH.shore18.state(),a=campaignPerson70('Ivo Reed');if(!safe(a))return;const choices=s.route.filter(p=>Math.hypot(p.x-s.land.x,p.z-s.land.z)>=26&&Math.hypot(p.x-s.land.x,p.z-s.land.z)<=42);let q=choices[0];if(!q)return;for(const p of choices){const h=raycast(s.land.x,s.land.y+1.6,s.land.z,(p.x-s.land.x)/Math.hypot(p.x-s.land.x,p.z-s.land.z),0,(p.z-s.land.z)/Math.hypot(p.x-s.land.x,p.z-s.land.z),Math.hypot(p.x-s.land.x,p.z-s.land.z));if(h.none){q=p;break;}}
  R.path=s.route.map(p=>[Math.floor(p.x),Math.floor(p.z)]);pathMask=new Set(R.path.map(p=>p[0]+p[1]*SX));for(const [x,z]of R.path){const y=groundY(x,z);if(get(x,y,z)===GRASS&&!lotAt[x+z*SX])setBlock(x,y,z,DIRT);for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++)for(let dy=1;dy<=3;dy++){const X=x+dx,Z=z+dz,Y=y+dy,b=get(X,Y,Z);if(b===LEAVES||b===BID.bush)setBlock(X,Y,Z,AIR);}}
  R.returnPath=s.route.slice(s.route.indexOf(q)).map(p=>IDX(Math.floor(p.x),Math.floor(p.y),Math.floor(p.z)));R.prepared=true;R.scout=uid68(a);R.home={x:a.x,y:a.y,z:a.z};R.watch={...q};R.phase='watching';Object.assign(a,{x:q.x,y:q.y,z:q.z,vx:0,vz:0});a.v.path=null;a.v.gk=null;faceTo(a,s.land.x-a.x,s.land.z-a.z,20,1);
  // This connects existing reachable cells. It never stamps a road, clears a field or silently grants land.
  const w=water();if(w)R.waterAt={x:w.cx,y:w.y,z:w.cz};saveGame(false);
 }
 function flee(a){if(!safe(a)||R.phase!=='watching')return false;R.phase='fleeing';a.v.path=R.returnPath?.slice()||null;a.v.gk='observer18';a.v.pi=0;a.v.pf=false;a.v.pfT=0;a.v.stuck=0;R.seen=0;pose(a,'startle');campaignEvent70('watcher18','A watcher near the landing saw that the company had noticed them and ran back inland.');toast('contact18','Someone was watching the camp. They turn and run up the path.',5000);saveGame(false);return true;}
 function seen(a){const dx=a.x-P.x,dz=a.z-P.z,dy=a.y+1.3-(P.y+P.eye),d=Math.hypot(dx,dy,dz);if(d>48||d<.01)return false;const f=lookDir(),dot=(dx*f[0]+dy*f[1]+dz*f[2])/d;if(dot<.91&&d>7)return false;const h=raycast(P.x,P.y+P.eye,P.z,dx/d,dy/d,dz/d,Math.max(0,d-.6));return h.none||h.t>=d-.8;}
 const oldAI=villagerAI;villagerAI=function(a,dt){if(active()&&safe(a)){
  if(String(uid68(a))===String(R.scout)&&R.phase==='watching'){a.v.act='Watching the distant landing';a.v.cur='watch18';const l=HH.shore18.state().land;faceTo(a,l.x-a.x,l.z-a.z,.8,dt);return;}
  if(String(uid68(a))===String(R.scout)&&R.phase==='fleeing'){const p=R.home;a.v.cur='flee18';const r=goTo(a,'observer18',()=>({goal:nearGoal(Math.floor(p.x),Math.floor(p.z),Math.floor(p.y),2),gx:p.x,gy:p.y,gz:p.z}),dt);a.v.act='Running back to warn the household';if(r==='arrived'){R.phase='returned';a.v.path=null;a.v.gk=null;saveGame(false);}return;}
  if(String(uid68(a))===String(R.following)&&gameHour()>6&&gameHour()<20){if(Math.hypot(P.x-a.x,P.z-a.z)<4){a.v.act='Interpreting nearby';a.v.cur='interpret18';faceTo(a,P.x-a.x,P.z-a.z,2,dt);return;}a.v.cur='interpret18';goTo(a,'interpreter18',()=>({goal:nearGoal(Math.floor(P.x),Math.floor(P.z),Math.floor(P.y),3),gx:P.x,gy:P.y,gz:P.z}),dt);a.v.act='Walking with the landing company';return;}}
  return oldAI.apply(this,arguments);};
 // Access recovery must agree with the rendered smooth soil, including edited dirt paths. Walls, props and ceilings still block.
 const oldAccess=accessColl63;accessColl63=function(x,y,z,hw=P.hw||.3,h=P.h||1.8){if(!oldAccess.call(this,x,y,z,hw,h))return false;const top=terrainSupport111(x,z,hw);if(!IN.on&&top!==null&&y>=top-.015&&y<top+1&&!bodyBlocked111(x,y,z,hw,h,true))return false;return true;};
 const oldPlant=HH.city1205.plant;HH.city1205.plant=function(f){if(active()&&pathMask.has(Math.floor(f.x)+Math.floor(f.z)*SX))return false;return oldPlant.apply(this,arguments);};
 const oldDirect=HH.direct1203.world;HH.direct1203.world=function(g,B,pr){if(active()&&pr(3)&&tgtEnt?.v?.native63&&!CINE69.scene&&meet(tgtEnt))return true;return oldDirect.apply(this,arguments);};
 const oldPace=villagerPace103;villagerPace103=function(a){if(active()&&String(uid68(a))===String(R.scout)&&R.phase==='fleeing'&&safe(a))return Math.max(3.4,oldPace.apply(this,arguments)||0);return oldPace.apply(this,arguments);};
 const oldScene=playStoryScene69;playStoryScene69=function(q){if(active()&&q?.actor?.v?.native63&&!/^contact18-/.test(q.id||'')){if(!canUnderstand(q.actor))return meet(q.actor);const t=bridge(q.actor);if(t&&t!==q.actor)q={...q,title:q.title+' · '+t.v.name+' interprets'};}return oldScene.call(this,q);};
 const oldTalk=openTalk;openTalk=function(a){if(active()&&a?.v?.native63&&!canUnderstand(a))return meet(a);return oldTalk.apply(this,arguments);};
 const oldSay=npcSay;npcSay=function(a,text){if(active()&&a?.v?.native63&&!canUnderstand(a)&&!(typeof text==='string'&&text[0]==='\u0001'&&phrase72(text.slice(1)))/* a line named by its id is Keilan too: until now all they said to one another became the welcome */&&!Object.values(KEILAN72.phrases).some(p=>text===p.k)){const p=phrase72('welcome');return oldSay.call(this,a,p.k+' [Keilan; you do not understand the sentence.]',arguments[2]);}return oldSay.apply(this,arguments);};
 const oldStart=HH.housing17.start;HH.housing17.start=function(a){const actor=a?.v?a:campaignPerson70('Willa Reed');if(active()&&actor?.v?.native63&&!canUnderstand(actor))return meet(actor);return oldStart.apply(this,arguments);};
 HH.on('actionsFor:filter',list=>{if(!active()||!Array.isArray(list))return list;const a=tgtEnt;if(a?.v?.native63){list.unshift({n:canUnderstand(a)?'Speak about the landing and household':'Try words and gestures',story105:true,fn:()=>meet(a)});if(interpreters.has(a.v.name))list.unshift({n:String(R.following)===String(uid68(a))?'Ask the interpreter to return home':'Ask for an interpreter to walk with you',story105:true,fn:()=>String(R.following)===String(uid68(a))?dismiss():escort(a)});}if(tgt?.prop?.tid==='well')list.unshift({n:R.water?'Draw drinking water':'Draw water for the landing company',story105:true,fn:fetchWater});return list;},{id:'codex18/contact-actions',owner:'codex',order:180250});
 HH.on('poseBones:pose',(A,D,dn,o)=>{if(!active()||o.player63)return;const uid=String(dn.uid),t=performance.now()/1000;if(uid===String(R.scout)&&R.phase==='watching'){A.H1[1]=Math.sin(t*.55)*.12;A.ra=.7;A.rf=1.05;A.la=.15;A.T1[0]=-.05;}if(uid===String(R.scout)&&R.phase==='fleeing')A.T1[0]=-.16;if(gesture&&uid===String(gesture.id)&&t-gesture.t<5){const k=Math.min(1,(t-gesture.t)*3);if(gesture.kind==='point'){A.ra=1.42*k;A.rf=.12;A.rz=-.12;}else if(gesture.kind==='palm'){A.la=1.05*k;A.lf=1.05;A.lz=.25;}else if(gesture.kind==='listen'){A.H1[0]=Math.sin((t-gesture.t)*3)*.06;A.la=.15;A.ra=.3;}else if(gesture.kind==='startle'){A.H1[1]=-.4;A.T1[1]=-.2;}}},{id:'codex18/contact-pose',owner:'codex',order:180250});
 HH.on('tick:after',dt=>{if(!active()||!running||inMenu||paused||CINE84.on)return;prepare();const a=person(R.scout);if(R.phase==='watching'&&safe(a)){R.seen=seen(a)?R.seen+dt:0;if(R.seen>.22)flee(a);}scan-=dt;if(scan<=0){scan=1;if(R.following){const a=person(R.following);if(!safe(a)||gameHour()<=6||gameHour()>=20){R.following=0;toast('contact18','Your interpreter has returned to their own needs. Find them again when it is safe and they are awake.',5000);}}}},{id:'codex18/contact-tick',owner:'codex',order:180250});
 HH.on('extSave:filter',d=>{d.contact18=JSON.parse(JSON.stringify(R));return d;},{id:'codex18/contact-save',owner:'codex',order:180250});
 HH.on('extLoad:after',d=>{R={...fresh(),...d?.contact18};gesture=null;pathMask=new Set(R.path.map(p=>p[0]+p[1]*SX));scan=0;},{id:'codex18/contact-load',owner:'codex',order:180250});
 const oldReset=extReset;extReset=function(){const r=oldReset.apply(this,arguments);R=fresh();gesture=null;pathMask.clear();return r;};
 HH.contact18={followingId:()=>R.following,meet,canUnderstand,bridge,escort,dismiss,fetchWater,prepare,seen,point,state:()=>JSON.parse(JSON.stringify(R)),errors};
})();
/* ===================== [THE WORN PATH v1.8] END ===================== */

/* ===================== [CHARTED GROUND v1.8] BEGIN ===================== */
/* owner codex. One saved exploration grid masks both maps, their labels and unvisited quest pins. */
(function(){
 'use strict';const CELL=4;let E=null,version=0,lastMark=null,mode=null;const mask=document.createElement('canvas'),known=document.createElement('canvas');const fog='#202825';
 function init(){const n=Math.ceil(SX/CELL);E={v:1,seed:SEED,n,bits:new Uint8Array(Math.ceil(n*n/8)),count:0};lastMark=null;version++;}
 function ready(){if(!E||E.seed!==SEED||E.n!==Math.ceil(SX/CELL))init();}
 function knows(x,z){if(!E||E.seed!==SEED||x<0||z<0||x>=SX||z>=SZ)return false;const i=Math.floor(x/CELL)+Math.floor(z/CELL)*E.n;return!!(E.bits[i>>3]&(1<<(i&7)));}
 function mark(x,z,r=12){ready();let changed=false;for(let j=Math.max(0,Math.floor((z-r)/CELL));j<=Math.min(E.n-1,Math.floor((z+r)/CELL));j++)for(let i=Math.max(0,Math.floor((x-r)/CELL));i<=Math.min(E.n-1,Math.floor((x+r)/CELL));i++){if(Math.hypot((i+.5)*CELL-x,(j+.5)*CELL-z)>r)continue;const k=i+j*E.n,bit=1<<(k&7);if(!(E.bits[k>>3]&bit)){E.bits[k>>3]|=bit;E.count++;changed=true;}}if(changed)version++;return changed;}
 function visit(){if(!running||demo94IsSandbox()||IN.on||P.dead||CINE84.on||CINE69.scene||P.flying)return;const wet=P.inWater||P.headWater||HH.canoe18?.riding(),ground=P.onGround;if(!wet&&!ground)return;ready();if(lastMark&&Math.hypot(P.x-lastMark.x,P.z-lastMark.z)<2)return;const now={x:P.x,z:P.z};if(lastMark){const d=Math.hypot(now.x-lastMark.x,now.z-lastMark.z);if(d<12)for(let f=.25;f<1;f+=.25)mark(lastMark.x+(now.x-lastMark.x)*f,lastMark.z+(now.z-lastMark.z)*f,12);}mark(P.x,P.z,12);lastMark=now;}
 function image(){ready();if(known._version===version)return known;known.width=known.height=E.n;const g=known.getContext('2d'),im=g.createImageData(E.n,E.n);for(let i=0;i<E.n*E.n;i++)if(E.bits[i>>3]&(1<<(i&7))){im.data[i*4]=im.data[i*4+1]=im.data[i*4+2]=255;im.data[i*4+3]=255;}g.putImageData(im,0,0);known._version=version;return known;}
 function cover(g,W,H,dpr,project){const mw=Math.max(1,Math.round(W*dpr)),mh=Math.max(1,Math.round(H*dpr));if(mask.width!==mw)mask.width=mw;if(mask.height!==mh)mask.height=mh;const m=mask.getContext('2d');m.setTransform(dpr,0,0,dpr,0,0);m.clearRect(0,0,W,H);m.fillStyle=fog;m.fillRect(0,0,W,H);m.globalCompositeOperation='destination-out';m.save();project(m);m.imageSmoothingEnabled=true;m.drawImage(image(),0,0,SX,SZ);m.restore();m.globalCompositeOperation='source-over';g.save();g.setTransform(dpr,0,0,dpr,0,0);g.drawImage(mask,0,0,W,H);g.restore();}
 const oldMini=mmDraw111;let lastMini=-1,lastVersion=-1;mmDraw111=function(){if(version!==lastVersion)MM111.last=0;const r=oldMini.apply(this,arguments);if(!running||demo94IsSandbox()||!MM111.shown||!MM111.cx||!MM111.cv)return r;if(lastMini===MM111.last&&lastVersion===version)return r;lastMini=MM111.last;lastVersion=version;const el=MM111.el,W=el.clientWidth,H=el.clientHeight-16,g=MM111.cx,dpr=MM111.cv.width/W,k=W/90,cx=W/2,cy=H*.56;if(W<20||H<20)return r;
  cover(g,W,H,dpr,c=>{c.translate(cx,cy);c.rotate(P.yaw);c.scale(k,k);c.translate(-P.x,-P.z);});
  g.save();g.setTransform(dpr,0,0,dpr,0,0);const ca=Math.cos(P.yaw),sa=Math.sin(P.yaw),dx=sa,dy=-ca,tx=dx>1e-6?(W-11-cx)/dx:dx<-1e-6?(11-cx)/dx:1e9,ty=dy>1e-6?(H-11-cy)/dy:dy<-1e-6?(11-cy)/dy:1e9,t=Math.min(tx,ty);g.fillStyle='#30291d';g.beginPath();g.arc(cx+dx*t,cy+dy*t,8,0,6.283);g.fill();g.fillStyle='#f4e3b0';g.font='700 11px Georgia';g.textAlign='center';g.textBaseline='middle';g.fillText('N',cx+dx*t,cy+dy*t+.5);g.restore();return r;};
 const oldOverlay=map8MMOverlay;map8MMOverlay=function(){if(running&&!demo94IsSandbox())return;return oldOverlay.apply(this,arguments);};
 const oldName=mmHereName111;mmHereName111=function(){const near=map8Towns().some(t=>knows(t.x,t.z)&&Math.hypot(t.x-P.x,t.z-P.z)<40);return near?oldName.apply(this,arguments):(P.inWater||HH.canoe18?.riding()?'Charting the waters':'Charting the island');};
 const oldMap=map8Draw;map8Draw=function(){if(!MAP8.open||!MAP8.cv)return oldMap.apply(this,arguments);const box=MAP8.cv.getBoundingClientRect(),k=map8K(box);mode={W:box.width,H:box.height,k,vx:MAP8.vx,vz:MAP8.vz};let r;try{r=oldMap.apply(this,arguments);}finally{mode=null;}const cv=MAP8.cv,g=cv.getContext('2d'),dpr=cv.width/box.width;
  cover(g,box.width,box.height,dpr,c=>{c.translate(box.width/2,box.height/2);c.scale(k,k);c.translate(-MAP8.vx,-MAP8.vz);});g.save();g.setTransform(dpr,0,0,dpr,0,0);g.fillStyle='#eee1bd';g.font='14px Georgia';g.fillText('Uncharted ground stays hidden. Walk, swim or paddle to map it.',12,box.height-16);g.restore();return r;};
 const oldLabel=map8Label;map8Label=function(g,text,x,y,o){if(mode&&!knows((x-mode.W/2)/mode.k+mode.vx,(y-mode.H/2)/mode.k+mode.vz))return;return oldLabel.apply(this,arguments);};
 const oldQ=map8Quests;map8Quests=function(){return oldQ.apply(this,arguments).filter(q=>knows(q.x,q.z));};
 const oldTalk=map8Talk;map8Talk=function(){return oldTalk.apply(this,arguments).filter(a=>knows(a.x,a.z));};
 const oldPlaces=map8Places;map8Places=function(){return oldPlaces.apply(this,arguments).filter(a=>knows(a[1],a[2]));};
 function snapshot(){if(!E)return null;return{v:1,seed:E.seed,n:E.n,data:btoa(String.fromCharCode(...E.bits)),count:E.count};}
 HH.on('tick:after',visit,{id:'codex18/explore-visit',owner:'codex',order:180300});
 HH.on('extSave:filter',d=>{d.exploration18=snapshot();return d;},{id:'codex18/explore-save',owner:'codex',order:180300});
 HH.on('extLoad:after',d=>{init();const s=d?.exploration18;if(s?.v===1&&s.seed===SEED&&s.n===E.n&&typeof s.data==='string')try{const a=Uint8Array.from(atob(s.data),c=>c.charCodeAt(0));if(a.length===E.bits.length){E.bits=a;E.count=0;for(let i=0;i<E.n*E.n;i++)if(a[i>>3]&(1<<(i&7)))E.count++;version++;}}catch(_){}},{id:'codex18/explore-load',owner:'codex',order:180300});
 const oldReady=finishStart;finishStart=function(loaded){const r=oldReady.apply(this,arguments);if(!loaded)init();else ready();if(!loaded||!loadSave()?.town?.ext?.exploration18){for(const l of lots)if(l.manual&&(l.owner==='player'||l.player)){mark(l.x+l.W/2,l.z+l.D/2,Math.max(l.W,l.D)/2+5);}}if(!P.flying)mark(P.x,P.z,12);lastMark={x:P.x,z:P.z};MM111.last=0;return r;};
 const oldFinish=planFinish;planFinish=function(bp){const r=oldFinish.apply(this,arguments);const l=lotOf(bp.lot);if(r!==false&&l&&(l.manual||isCreative()))mark(l.x+l.W/2,l.z+l.D/2,Math.max(l.W,l.D)/2+5);return r;};
 const oldReset=extReset;extReset=function(){const r=oldReset.apply(this,arguments);E=null;lastMark=null;version++;lastMini=-1;return r;};
 HH.exploration18={known:knows,visit,snapshot,count:()=>E?.count||0,cell:CELL};
})();
/* ===================== [CHARTED GROUND v1.8] END ===================== */

/* ===================== [A PLACE AT THE FIRE v1.9] BEGIN ===================== */
/* owner codex. One chapter reads the actual settlement, with real supplies, routes, arrival and night observation. */
(function(){
 'use strict';const H=HH.housing17,copy=x=>JSON.parse(JSON.stringify(x));
 const fresh=()=>({v:1,on:false,completed:false,started:0,history:[],lessons:{},duties:{},waterDay:-1,cookDay:-1,meal:null,night:null,report:null,access:{ok:null,base:0,incident:0,ack:false,since:null,path:[]}});let R=fresh(),scan=0,accessScan=0,interpreter19=0;const errors=[];let pathMask=new Set();
 const clock=()=>dayCount+tod,id=a=>String(uid68(a)),person=i=>villagers().find(a=>id(a)===String(i)),Q=()=>H.model().state(),active=()=>R.on&&running&&!demo94IsSandbox(),safe=a=>!!(a?.v&&!a.dead&&!a.hidden&&!a.v.sleeping&&!a.v.captive&&!a.hold63&&!a.carried63&&!a.ko72&&!a.brawl&&!a.flee&&!a.v.report&&!a.cop&&!a.v.wound11&&!(a.v.sick>0)),near=(a,r=5)=>safe(a)&&!P.dead&&!IN.on&&!realFight837()&&Math.hypot(P.x-a.x,P.z-a.z)<r&&Math.abs(P.y-a.y)<3;
 function status(a){if(!a||a.dead)return 'gone';if(a.v.captive||a.hold63||a.carried63)return 'not free to travel';if(a.v.wound11||a.v.sick>0||a.ko72)return 'needs treatment';if(a.v.sleeping||a.hidden)return 'resting or indoors';if(a.v.report||a.brawl||a.flee)return 'responding to danger';if(a.v.follow13)return 'following another request';return 'available';}
 const log=t=>{R.history.push({day:dayCount,hour:gameHour(),text:t});R.history=R.history.slice(-40);campaignEvent70('chapter19',t);};
 const owner=()=>person(Q().owner)||campaignPerson70('Willa Reed'),home=()=>Q().lot&&lotOf(Q().lot),door=()=>{const l=home(),p=l&&props.find(p=>p.lot===l.id&&['door','housedoor'].includes(p.tid));if(!p)return null;const d=homeDoor(p)||{x:p.cx,y:p.y,z:p.cz};return{x:d.x,y:d.y,z:d.z};};
 const well=()=>props.filter(p=>p.tid==='well').sort((a,b)=>{const d=door()||P;return Math.hypot(a.cx-d.x,a.cz-d.z)-Math.hypot(b.cx-d.x,b.cz-d.z);})[0];
 const anchor=()=>door()||HH.shore18.state().land||{x:P.x,y:P.y,z:P.z};
 function path(a,b,r=3){if(!a||!b)return null;const y=terrainSupport111(a.x,a.z,.27)??a.y,by=b.y??groundY(b.x|0,b.z|0)+1;if(!Number.isFinite(y)||!Number.isFinite(by))return null;return findPath(a.x|0,y|0,a.z|0,nearGoal(b.x|0,b.z|0,by|0,r),b.x|0,by|0,b.z|0,28000);}
 function sourceDoor(){return H.homeOf(owner())?.door||Q().home?.door;}
 function checkAccess(){const a=sourceDoor(),w=well();if(!a||!Q().terms)return null;const p=w?path(a,{x:w.cx,y:w.y,z:w.cz}):null,n=p?.length||0;let ok=!!n;if(ok&&R.access.base&&n>R.access.base*1.7+12)ok=false;if(ok&&!R.access.base)R.access.base=n;
  R.access.ok=ok;R.access.path=(p||[]).map(i=>({x:i%SX+.5,z:Math.floor(i/SX)%SZ+.5,y:Math.floor(i/(SX*SZ))+.06}));pathMask=new Set(R.access.path.map(p=>(p.x|0)+(p.z|0)*SX));
  if(!ok&&Q().terms==='shared'){R.access.since??=clock();if(clock()-R.access.since>=.05&&!R.access.ack){R.access.ack=true;R.access.incident++;const a=owner();if(a)addFriend(a,-3);log('The promised water approach was blocked or made a severe detour. The household asked for it back.');}}
  else{if(R.access.since!=null&&R.access.ack)log('The shared water approach is passable again. The earlier complaint remains in the record.');R.access.since=null;}return ok;
 }
 function stage(){if(!active())return'idle';if(R.completed)return'neighbours';const s=HH.shore18.view();if(s.on&&s.watch16)return'lookout';if(s.on&&!s.unloaded)return'cargo';if(s.on&&!s.camp)return'camp';if(s.on&&!HH.contact18.state().water)return'water';if(s.on&&!s.met)return'words';if(Q().stage==='idle')return'ask';if(Q().stage==='repair')return'repair';if(!Q().terms)return'agreement';if(Q().stage==='build')return home()?.state==='done'?'inspect':'build';if(Q().stage==='moving')return'arrival';if(!R.meal?.player||Object.keys(R.meal?.ate||{}).filter(i=>Q().priority.includes(i)).length<Math.min(2,Q().priority.filter(i=>person(i)&&!Q().independent.includes(i)).length))return'meal';if(!Q().defence17)return'watch';if(!R.report)return'night';return'report';}
 const text={lookout:['Check the tracks above the canoe','Gil wants to know who was watching. Follow the path up to the lookout.'],cargo:['Bring the supplies ashore','Unload the finite cargo at the canoe. Those logs and food become the shared store.'],camp:['Make a dry beginning','Raise the windbreak and fire, or use the Build Book to improve the landing.'],water:['Find drinking water','Follow the worn path inland. Seawater will not supply the camp.'],words:['Find a way to understand','Use gestures, learn Keilan, or speak with Mira or Bram. Directions are not a land agreement.'],ask:['Ask whose ground this is','Meet a household. Your crew needs permanent homes, and the valley already has people using it.'],repair:['Mend a home before promising another','Repair the real door. Then discuss title, the boundary, the water approach and paid work.'],agreement:['Agree what building will change','Cooperation keeps the household title and shared access. A claim is an explicit consequential choice.'],build:['Build the promised home','Choose its materials, entrance and builders. A story house takes a full building day and real work.'],inspect:['Walk the entrance and water route','The finished home needs actual beds, an entrance, a path and reachable water.'],arrival:['Let the household arrive','Clear its route. Reserved beds do not count as residents reaching their new home.'],meal:['Put food behind the promise','Invite the household to its new door. People eat only after arriving and using a real portion.'],watch:['Decide whose doors stay lit','Stock the existing night lights with real logs. The assigned watcher must reach the door.'],night:['Keep the first household through the night','You can work, fish, visit neighbours or rest. The morning report uses the light, watch and residents actually observed.'],report:['Hear what the first night changed','Speak to a neighbour about what held, what failed, and the next shared work.'],neighbours:['Keep building a town people can live in','Daily water, cooking, safe approaches and earlier promises continue after this chapter.']};
 function enable(){if(!campaignOn70()||R.on)return false;R.on=true;R.started=clock();log('The settlement chapter began in the existing world. Its people, buildings and supplies were retained.');return true;}
 function go(a,title){if(!a)return false;closePanel();return followCampaign70(a,title);}
 function buildBook(){closePanel();BB113.sel='p:'+(Q().design||'keilan_palm16');bbOpen113('house');}
 function action(){switch(stage()){case'lookout':case'cargo':case'camp':return HH.shore18.board();case'water':return HH.shore18.guide();case'words':{const a=['Mira Vale','Bram Vale'].map(campaignPerson70).find(a=>a&&!a.dead&&!a.v.captive);if(a)return go(a,'Find a nearby interpreter');toast('chapter19','The fluent interpreters are unavailable. The language journal lists other teachers and ways to learn.',5500);return openLetters72();}case'ask':if(!near(owner()))return go(owner(),'Speak to the household');return H.start(owner());case'repair':return H.repairPanel();case'agreement':if(!near(owner()))return go(owner(),'Discuss the land agreement');return H.talk(owner());case'build':{const b=bps.find(b=>b.lot===Q().lot);return b?HH.build16.panel(b):buildBook();}case'inspect':return H.inspect();case'arrival':return go(door(),'Clear the moving household approach');case'meal':return mealPanel();case'watch':return HH.defence17.panel();case'night':return go(door(),'The household at night');case'report':if(!near(owner()))return go(owner(),'Hear the morning account');return reportScene(owner());default:return H.board();}}
 function board(){if(!active()){enable();}const st=stage(),t=text[st]||text.neighbours;return cmxRender('A place at the fire',()=>'<p><b>'+t[0]+'.</b> '+t[1]+'</p><p>Household: '+htmlText67(Q().ownerName||'not yet agreed')+'. Title: '+(Q().terms==='shared'?'retained by the household':Q().terms==='seized'?'claimed by the steward':'undecided')+'. Water approach: '+(R.access.ok===null?'not yet surveyed':R.access.ok?'passable':'blocked or a severe detour')+'.</p>'+(Q().stage==='moving'?'<p>'+Q().priority.map(i=>htmlText67(person(i)?.v.name||'A resident')+': '+status(person(i))).join('<br>')+'</p>':'')+cx('Continue: '+t[0],action)+cx('Open the full housing agreement',H.board)+cx('Choose volunteer water and cooking work',dutiesPanel)+(R.access.ack&&R.access.ok?cx('Repair the broken access promise',()=>restitution()):'')+cx('See the working day and supplies',dayPanel)+cx('Open the Build Book',buildBook)+cx('Keilan words and available teachers',()=>openLetters72())+'<h3>What people will remember</h3>'+R.history.slice(-7).map(q=>'<p class="small">Day '+q.day+': '+htmlText67(q.text)+'</p>').join('')+'<p class="small">Creative holds story urgency. Existing homes count when usable; food, staffing, agreements and upkeep return when Creative is off.</p>',closePanel);}
 function restitution(){const a=owner();if(!near(a)||!HH.contact18.canUnderstand(a))return go(a,'Discuss the restored approach');if(!checkAccess()||!R.access.ack)return false;if(!isCreative()&&have('log')<2){toast('chapter19','Bring two logs to replace the household time and materials lost. Nothing was spent.',4500);return false;}if(!isCreative())takeItem('log',2);R.access.ack=false;addFriend(a,2);log('The steward restored access and gave two logs in restitution. The original complaint was not erased.');saveGame(false);return board();}
 function mealPanel(){if(!door())return H.board();return cmxRender('A meal at the new door',()=>'<p>Invite people to the actual entrance. Every person must arrive before taking one ready portion from the shared store. A meal is not a cutscene reward. Your household and the Originals may attend; an imposed claim does not make its former owner accept an invitation.</p><p>Shared ready portions: '+READY67.reduce((n,k)=>n+(town.stock[k]||0),0)+'. Arrivals who ate: '+Object.keys(R.meal?.ate||{}).map(i=>htmlText67(person(i)?.v.name||'a neighbour')).join(', ')+'.</p>'+cx('Look at the home together · short skippable scene',()=>{closePanel();if(!film())toast('chapter19','Meet the homeowner near the completed home. Reduce motion or Cinema off keeps the normal view.',4500);})+cx('Invite the household to its new door',inviteMeal)+cx('Put up to four ready portions from my bag into the store',donate)+cx('Take my portion at the door',eat)+cx('Mark the meal entrance',()=>go(door(),'The household meal')),board);}
 function donate(){let n=0;for(const k of READY67){const a=Math.min(4-n,inv[k]||0);if(a){takeItem(k,a);stockAdd(k,a);n+=a;}if(n>=4)break;}toast('chapter19',n?n+' real portions moved to the shared store.':'Bring cooked fish, bread or another ready food in your bag.',4500);saveGame(false);return mealPanel();}
 function inviteMeal(){const d=door();if(!d||Math.hypot(P.x-d.x,P.z-d.z)>12)return go(d,'Invite people at the new door');if(R.meal&&clock()-R.meal.start<.13){closePanel();return true;}const ids=Q().priority.filter(i=>safe(person(i))),a=owner();if(Q().terms==='shared'&&safe(a))ids.push(id(a));R.meal={start:clock(),at:d,invited:[...new Set(ids)],ate:{},timers:{},player:false};log('A meal was offered at the new doorway. Only actual arrivals and portions will count.');closePanel();saveGame(false);return true;}
 function eat(){const m=R.meal;if(!m||Math.hypot(P.x-m.at.x,P.z-m.at.z)>8)return go(door(),'Reach the meal before taking a portion');if(m.player)return false;const k=READY67.find(k=>(town.stock[k]||0)>0);if(!k){toast('chapter19','The shared pot is empty. Bring real ready food.',4000);return false;}stockAdd(k,-1);m.player=true;P.hunger=Math.min(100,P.hunger+25);P.social=Math.min(100,(P.social||0)+6);log('The player ate one real '+ITEMS[k].label+' at the new doorway.');saveGame(false);return mealPanel();}
 function dutiesPanel(){const C=Q().crew.map(c=>person(c.id)).filter(safe);return cmxRender('Work the household can sustain',()=>'<p>Volunteers keep their normal survival needs. Danger, sickness, captivity, building work and night watch take priority. A task produces supplies only after the real trip and work are complete.</p>'+['water','cook'].map(k=>'<h3>'+(k==='water'?'Morning water':'Cooking the catch')+'</h3><p>Now: '+htmlText67(person(R.duties[k])?.v.name||'unassigned')+'</p>'+C.map(a=>cx('Ask '+a.v.name+' to '+(k==='water'?'carry water':'cook one fish'),()=>assignDuty(k,a))).join('')+cx('Leave '+k+' unassigned',()=>{delete R.duties[k];saveGame(false);dutiesPanel();})).join(''),board);}
 function assignDuty(k,a){if(!safe(a)||BB113.who.has(bbUid113(a))||CAMP70.homes.some(h=>h.watch===uid68(a))){toast('chapter19','That person is unavailable or already committed to building or watch.',4000);return false;}for(const t of Object.keys(R.duties))if(R.duties[t]===id(a))delete R.duties[t];R.duties[k]=id(a);a.v.path=null;a.v.gk=null;log(a.v.name+' agreed to '+(k==='water'?'draw water and carry it home.':'cook one fresh fish when fuel and a hearth are available.'));saveGame(false);return dutiesPanel();}
 function dayPanel(){const h=home(),b=h&&bps.find(b=>b.lot===h.id);return cmxRender('The working day',()=>'<p>Morning: a water carrier walks to the well, draws two jugs, and brings them home. Daytime: actual builders use delivered materials. Evening: people eat real portions at the door. Night: stocked lights and a present watcher protect the household.</p><p>Water in store: '+(town.stock.water72||0)+'. Fresh fish: '+(town.stock.fresh_fish18||0)+'. Ready food: '+READY67.reduce((n,k)=>n+(town.stock[k]||0),0)+'. Logs: '+(town.stock.log||0)+'.</p>'+(b?'<p>Construction: '+htmlText67(HH.build16.phase(b))+'. The crew and actual completed pieces determine progress.</p>':'')+cx('Go to the well',()=>{const w=well();return go(w&&{x:w.cx,y:w.y,z:w.cz},'The working well');})+cx('Fishing gear and canoe',HH.canoe18.panel)+cx('Review food and invitations',mealPanel)+cx('Plan the actual night lights',HH.defence17.panel),board);}
 function duty(a,dt){if(!active())return false;const who=id(a);if(!R.meal?.invited.includes(who)&&R.duties.water!==who&&R.duties.cook!==who)return false;if(!active()||!safe(a)||a.v.follow13||BB113.who.has(bbUid113(a))||CAMP70.homes.some(h=>h.watch===uid68(a))||HH.contact18.state().following==uid68(a))return false;const hr=gameHour(),m=R.meal;
  if(m&&clock()-m.start<.13&&m.invited.includes(id(a))&&!m.ate[id(a)]){const p=m.at;a.v.cur='meal19';a.v.act='Coming to the new household meal';const r=goTo(a,'meal19',()=>({goal:nearGoal(p.x|0,p.z|0,p.y|0,3),gx:p.x,gy:p.y,gz:p.z}),dt);if(r==='arrived'||Math.hypot(a.x-p.x,a.z-p.z)<4){a.dirx=a.dirz=a.wantSp=0;m.timers[id(a)]=(m.timers[id(a)]||0)+dt;a.v.act='Waiting for a portion at the new door';if(m.timers[id(a)]>=3){const k=READY67.find(k=>(town.stock[k]||0)>0);if(k){stockAdd(k,-1);m.ate[id(a)]={day:dayCount,food:k};a.v.hunger=Math.min(100,(a.v.hunger||0)+30);a.v.chapterPose19={kind:'eat',until:performance.now()+3500};log(a.v.name+' arrived and ate one '+ITEMS[k].label+'.');saveGame(false);}}}return true;}
  if(!door()||hr<6||hr>18)return false;const k=R.duties.water===id(a)?'water':R.duties.cook===id(a)?'cook':null;if(!k||R[k+'Day']===dayCount)return false;
  const st=a.v.work19||(a.v.work19={kind:k,phase:'out',t:0,day:dayCount});if(st.kind!==k||st.day!==dayCount){a.v.work19={kind:k,phase:'out',t:0,day:dayCount};return true;}
  if(k==='water'){const w=well();if(!w)return false;const p=st.phase==='home'?door():{x:w.cx,y:w.y,z:w.cz};a.v.cur='water19';a.v.act=st.phase==='home'?'Carrying two drawn jugs home':'Going to draw drinking water';const r=goTo(a,'water19-'+st.phase,()=>({goal:nearGoal(p.x|0,p.z|0,p.y|0,2),gx:p.x,gy:p.y,gz:p.z}),dt);if(r==='arrived'||Math.hypot(a.x-p.x,a.z-p.z)<3){a.dirx=a.dirz=a.wantSp=0;st.t+=dt;a.v.chapterPose19={kind:st.phase==='home'?'carry':'draw',until:performance.now()+1200};if(st.phase==='out'&&st.t>=4){st.phase='home';st.t=0;a.v.path=null;a.v.gk=null;}else if(st.phase==='home'&&st.t>=1){stockAdd('water72',2);R.waterDay=dayCount;delete a.v.work19;log(a.v.name+' returned from the well with two real jugs for the shared store.');saveGame(false);}}return true;}
  const d=door(),f=props.find(p=>['hearth','fire70','campfire'].includes(p.tid)&&Math.hypot(p.cx-d.x,p.cz-d.z)<16);if(!f||!(town.stock.fresh_fish18>0)||!(town.stock.log>0))return false;const p={x:f.cx,y:f.y,z:f.cz};a.v.cur='cook19';a.v.act='Cooking the catch for the household';const r=goTo(a,'cook19',()=>({goal:nearGoal(p.x|0,p.z|0,p.y|0,2),gx:p.x,gy:p.y,gz:p.z}),dt);if(r==='arrived'||Math.hypot(a.x-p.x,a.z-p.z)<3){a.dirx=a.dirz=a.wantSp=0;st.t+=dt;a.v.chapterPose19={kind:'cook',until:performance.now()+1200};if(st.t>=5&&town.stock.fresh_fish18>0&&town.stock.log>0){stockAdd('fresh_fish18',-1);stockAdd('log',-1);stockAdd('cooked_fish18',1);R.cookDay=dayCount;delete a.v.work19;log(a.v.name+' cooked one actual fish with one log at the hearth.');saveGame(false);}}return true;
 }
 function observeNight(dt){if(Q().stage!=='settled'||!Q().defence17)return;const h=HH.defence17.home();if(!h)return;const night=gameHour()>=18||gameHour()<6;if(night){const n=nightId70();if(!R.night||R.night.id!==n)R.night={id:n,seconds:0,lit:0,watched:0,residents:Q().priority.map(i=>{const a=person(i);return{id:i,hp:a?.hp||0};})};R.night.seconds+=dt;if(h.lit)R.night.lit+=dt;if(h.lit&&watchPresent70(h))R.night.watched+=dt;}else if(R.night&&!R.report&&R.night.seconds>=1){R.report={...R.night,day:dayCount,people:R.night.residents.map(p=>{const a=person(p.id);return{id:p.id,name:a?.v.name||'a household member',alive:!!(a&&!a.dead),hurt:!!(a&&(a.hp<p.hp||a.v.wound11))};})};log('Dawn arrived. The household night account records observed light, watch and actual residents.');saveGame(false);}}
 function reportScene(a){if(!near(a))return go(a,'Hear the household account');const r=R.report;if(!r)return board();const covered=r.watched/Math.max(1,r.seconds),hurt=r.people.some(p=>!p.alive||p.hurt);return playStoryScene69({id:'chapter19-report',actor:a,title:a.v.name+' · the first household morning',line:(r.observed===false?'We did not follow the full watch. Look at the doors, the stores and the people before deciding what held. ':hurt?'We must tend to who was hurt before we celebrate a roof. ':covered>.7?'The light held, and someone was at the door. That took wood and somebody giving up sleep. ':'The house stood, but the watch did not cover much of the night we saw. A name on a list did not keep the door. ')+(Q().terms==='shared'?'You kept our title in the agreement. Now keep its path and water usable tomorrow too.':'You claimed the parcel. Our household has not forgotten who decided it should be yours.'),choices:[{id:'next',text:'Let the next work answer what happened here.',run:()=>{R.completed=true;log('The first settlement chapter ended with a real home, meal and observed night. The town keeps its supplies, title and consequences.');endStoryScene69();saveGame(false);setTimeout(()=>HH.civic15.offer(a),130);}},{id:'review',text:'Show me the household and night record.',run:()=>{endStoryScene69();setTimeout(board,130);}},{id:'leave',text:'I will return after checking on everyone.',run:endStoryScene69}]});}
 const lines={
  'Willa Reed':'A new roof does not make a promise finished. The ground still has a household, the well still has neighbours, and tomorrow someone must carry the water.',
  'Inés':'Tell me which night I can put my bedding somewhere dry. I can work, but I need to know whose roof we are finishing and who waits after them.',
  'Gil':'Every shared promise has come out of our timber. I followed you here. I want to know when our people get to decide what this town becomes.',
  'Diego':'There are fish beyond the landing, but a catch is not dinner until somebody brings it in and cooks it. Give the work a place in your plan.',
  'Mira Vale':'I will translate what you mean, and what they answer. I will not turn a loan into a sale or call their ground empty to make your words easier.',
  'Bram Vale':'I learned Castilian at home. I also know which paths this household uses. If your plan erases one, the two languages will not make that disappear.',
  'Lina Fen':'A well nearby is no use if the way to it is shut. Before you promise a healthy town, walk the route someone ill will have to manage.',
  'Samuel':'Water, food and a dry bed are the first medicine we can afford. Put them into the day, before somebody needs me at night.',
  'Arkaitz':'I can take a watch, but not build all day and stand at every door all night. Choose where I go, and make sure the light has fuel.',
  'Fray Tomás':'I can put a title into the record. I cannot make that record agree with the people who live on the ground. They will remember both.',
  'Battista':'A town that eats its last stores has nothing ready when another boat arrives. Build the daily work before promising more passengers a place.',
  'Asha Wren':'Leave a path wide enough to bring a basket home. A housewarming is one evening. We will be neighbours on every other day.'};
 function talk(a){if(!near(a))return false;if(a.v.native63&&(HH.shore18.early()||!HH.contact18.canUnderstand(a)))return HH.contact18.meet(a);const st=stage(),lead=R.access.ack&&a.v.native63?'You promised that approach would stay usable. We have had to ask for it back. ':Q().independent.includes(id(a))?'I found work or a place of my own while you were deciding. I am your neighbour now, not a vacant place in your plan. ':'';
  const choices=[{id:'work',text:'Let us deal with the work that needs doing.',run:()=>{endStoryScene69();setTimeout(action,130);}}];if(['Mira Vale','Bram Vale'].includes(a.v.name))choices.push({id:'interpret',text:'Translate honestly and walk with me nearby.',run:()=>{endStoryScene69();if(HH.contact18.escort(a))interpreter19=uid68(a);}});else choices.push({id:'day',text:'Show me the household work and supplies.',run:()=>{endStoryScene69();setTimeout(dayPanel,130);}});
  if(a.v.native63)choices.push({id:'words',text:'Teach me the words for keeping the light.',run:()=>lesson(a)});else choices.push({id:'plan',text:'Review the actual house and night plan.',run:()=>{endStoryScene69();setTimeout(board,130);}});
  choices.push({id:'other',text:'Other matters.',run:()=>{endStoryScene69();setTimeout(()=>{if(a.v.native63)HH.contact18.meet(a);else H.talk(a);},130);}});
  if(st==='report')return reportScene(a);return playStoryScene69({id:'chapter19-talk',actor:a,title:a.v.name+' · '+(text[st]?.[0]||'our neighbourhood'),line:lead+(lines[a.v.name]||'We need the promises on the plan to hold in the place where we live.'),choices});
 }
 function lesson(a){if(!near(a))return false;const p=phrase72('keepLight'),key=id(a)+':'+dayCount;if(!R.lessons[key]){R.lessons[key]=true;hearPhrase72(p);log(a.v.name+' practised the lamp phrase with the player in person.');}return playStoryScene69({id:'chapter19-lesson',actor:a,title:a.v.name+' · words for a night at home',line:p.k+'\n\nThey indicate the household lamp and repeat the words slowly. This is Keilan, not a new language invented for the visitor.',choices:[{id:'journal',text:'Keep those words in mind while we stock the light.',run:()=>{endStoryScene69();setTimeout(HH.defence17.panel,130);}},{id:'leave',text:'Repeat the phrase and return to work.',run:endStoryScene69}]});}
 function film(){const d=door(),a=owner();if(!d||!safe(a)||!near(a,12)||S.reduce||S.cine84===false||CINE84.on||CINE69.scene||ACT.cur||realFight837())return false;return cine84Play('first-home19',[{tag:'door19',dur:3.4,keys:[{p:[d.x+3,d.y+2.4,d.z+4],l:[d.x,d.y+1,d.z]},{p:[d.x+2,d.y+2,d.z+3],l:[d.x,d.y+1,d.z]}],caption:'A doorway for the people who came with you.'},{tag:'neighbour19',dur:3,keys:[{p:[a.x+2.5,a.y+1.8,a.z+2.5],l:[a.x,a.y+1.3,a.z]}],caption:Q().terms==='shared'?'A neighbour’s title. A shared way to water.':'A roof raised on a claim the household opposed.'}],{title:'A place at the fire',skippable:true,fadeOut:true});}
 // Hook only the new chapter; normal life retains its own urgent priorities.
 function intent(a){if(!active())return null;const who=id(a);if(!Q().priority.includes(who)&&!R.meal?.invited.includes(who)&&R.duties.water!==who&&R.duties.cook!==who&&String(interpreter19)!==who)return null;if(!active()||!safe(a)||a.v.follow13||a.v.cur==='healer'||a.v.visit66?.kind==='healer'||BB113.who.has(bbUid113(a))||CAMP70.homes.some(h=>h.watch===uid68(a)))return null;const i=id(a);if(String(interpreter19)===i&&gameHour()>6&&gameHour()<20)return 'interpret18';if(Q().stage==='moving'&&Q().priority.includes(i)&&!Q().moved.includes(i))return 'moving19';if(R.meal&&clock()-R.meal.start<.13&&R.meal.invited.includes(i)&&!R.meal.ate[i])return 'meal19';if(!door()||gameHour()<6||gameHour()>18)return null;if(R.duties.water===i&&R.waterDay!==dayCount)return 'water19';if(R.duties.cook===i&&R.cookDay!==dayCount&&town.stock.fresh_fish18>0&&town.stock.log>0)return 'cook19';return null;}
 const oldGo=goTo;goTo=function(a,key,mk,dt){if((!active()&&!HH.neighbours110?.enabled())||!(/^(housing17:|water19-|cook19$|meal19$|interpreter18$|assembly110:)/.test(key)))return oldGo.apply(this,arguments);const v=a.v,sp=mk();if(!sp)return 'fail';const cell=IDX(a.x|0,(a.y+.05)|0,a.z|0);if(sp.goal(cell)){v.path=null;v.gk=key;return 'arrived';}let n=v.nav19;if(!n||n.key!==key)n=v.nav19={key,t:0,x:a.x,z:a.z,blocked:[],retry:0};n.t+=dt;n.retry=Math.max(0,n.retry-dt);if(v.gk!==key){v.gk=key;v.path=null;v.pi=0;}
 if(n.t>1.6){if(v.path?.[v.pi]!=null&&(Math.hypot(a.x-n.x,a.z-n.z)<.18||(n.next===v.path[v.pi]&&Math.hypot(a.x-(idxXYZ(n.next)[0]+.5),a.z-(idxXYZ(n.next)[2]+.5))>=n.dist-.12))){const i=v.path[v.pi];if(!n.blocked.includes(i))n.blocked.push(i);n.blocked=n.blocked.slice(-14);v.path=null;v.pi=0;}n.x=a.x;n.z=a.z;n.t=0;n.next=v.path?.[v.pi];n.dist=n.next!=null?Math.hypot(a.x-(idxXYZ(n.next)[0]+.5),a.z-(idxXYZ(n.next)[2]+.5)):0;}
 if(!v.path){if(n.retry>0)return 'wait';const saved=[];try{for(const i of n.blocked){const [x,y,z]=idxXYZ(i);if((a.x|0)===x&&(a.z|0)===z)continue;for(let dy=-1;dy<=1;dy++){const k=IDX(x,y+dy,z);saved.push([k,psolid[k]]);psolid[k]=1;}}v.path=findPath(a.x|0,(a.y+.05)|0,a.z|0,sp.goal,sp.gx,sp.gy,sp.gz,28000);v.pi=0;v.pf=false;}finally{for(const[i,b]of saved)psolid[i]=b;}if(!v.path){n.retry=2.5;if(n.blocked.length)n.blocked.shift();a.v.act='The route is blocked. Clear a way to the doorway.';a.dirx=a.dirz=a.wantSp=0;return 'fail';}}
 while(v.pi<v.path.length){const[x,y,z]=idxXYZ(v.path[v.pi]);if(Math.hypot(x+.5-a.x,z+.5-a.z)<.36&&Math.abs(a.y-y)<1.6){v.pi++;continue;}steer(a,x+.5,z+.5,villagerWalkSpeed103(a,'walk'),dt);return 'moving';}v.path=null;return sp.goal(IDX(a.x|0,(a.y+.05)|0,a.z|0))?'arrived':'moving';};
 const oldWant=civicWant;civicWant=function(a){const t=intent(a);if(t){if(a.v.visit66)leaveService66(a);return t;}return oldWant.apply(this,arguments);};for(const k of ['moving19','meal19','water19','cook19','interpret18'])CIVIC_DUTY73.add(k);
 const oldAI=villagerAI;villagerAI=function(a,dt){if(active()&&Q().stage==='moving'&&Q().priority.includes(id(a))&&!Q().moved.includes(id(a))&&safe(a)){a.v.cur='moving19';const key='housing17:'+Q().lot;if((a.v.gk!==key||!a.v.path)&&(!a.v.planAt19||performance.now()-a.v.planAt19>3000)){a.v.planAt19=performance.now();const p=path(a,door(),1.5);if(p){a.v.gk=key;a.v.path=p;a.v.pi=0;a.v.pf=false;a.v.pfN=0;a.v.pfT=0;}else{a.v.act='Cannot reach the promised home. Clear the approach.';a.dirx=a.dirz=a.wantSp=0;return;}}}if(duty(a,dt))return;return oldAI.apply(this,arguments);};
 const oldModel=H.model;H.model=function(){const m=oldModel();if(!m._guard19){m._guard19=true;const old=m.inspect;m.inspect=function(ok,day){if(active()&&ok&&home()?.state==='done'){const d=door(),w=well();if(!w||!path(d,{x:w.cx,y:w.y,z:w.cz})){toast('chapter19','Keep the actual home-to-water route passable before moving the household.',5000);return false;}}return old.apply(this,arguments);};}return m;};
 const oldInspect=H.inspect;H.inspect=function(){if(active()&&home()?.state==='done'){const d=door(),w=well();if(!w||!path(d,{x:w.cx,y:w.y,z:w.cz})){toast('chapter19','The finished door needs a walkable route to the real well. Restore the approach before moving anyone in.',6000);return false;}}return oldInspect.apply(this,arguments);};
 const oldDirect=HH.direct1203.world;HH.direct1203.world=function(g,B,pr){if(active()&&pr(1)&&ACT.cur?.chapter19){stopAct(false);releaseHeldInput();return true;}if(active()&&pr(3)&&!HH.canoe18.riding()&&!gp.on&&!BODY63.carry&&!BODY63.phase&&!CARRY72.e&&near(tgtEnt)&&lines[tgtEnt.v.name]&&talk(tgtEnt))return true;return oldDirect.apply(this,arguments);};
 const oldOffer=HH.civic15.offer;HH.civic15.offer=function(a,type){if(window.EsmaruCivicStories.TYPES[type])return oldOffer.apply(this,arguments);if(!near(a))return go(a,'Choose the next neighbourhood work');return cmxRender('Next work in the neighbourhood',()=>'<p>Choose a concrete need. Each project keeps its own materials, terms, inspection and everyday upkeep.</p>'+Object.entries(window.EsmaruCivicStories.TYPES).filter(([k])=>!HH.civic15.state().projects.some(p=>p.type===k&&p.status!=='abandoned')).map(([k,d])=>cx(d.title,()=>{closePanel();oldOffer(a,k);})).join('')+cx('Review existing public works',HH.civic15.open),board);};
 const oldNotebook=openCampaign70;openCampaign70=function(){if(active()&&!R.completed)return board();return oldNotebook.apply(this,arguments);};
 // Until the first home chapter ends, the larger valley supper waits rather than expiring unseen at the shore.
 const oldFund=HH.defence17.fund;HH.defence17.fund=function(){const r=oldFund.apply(this,arguments);if(r&&active()){R.plannedAt??=clock();saveGame(false);}return r;};
 const oldSupper=campaignSupperTick70;campaignSupperTick70=function(){if(active()&&!R.completed&&CAMP70.supper?.status==='planned'){CAMP70.supper.day=dayCount+1;return;}return oldSupper.apply(this,arguments);};
 const oldObjective=objectiveTick837;objectiveTick837=function(){const r=oldObjective.apply(this,arguments);if(!active()||R.completed||!guideShow837()||realFight837())return r;const st=stage(),t=text[st],el=document.getElementById('obj837');if(t&&el){el.classList.remove('hidden');el.querySelector('small').textContent=st==='lookout'?'THE FIRST OAR':'A PLACE AT THE FIRE';el.querySelector('b').textContent=t[0];el.querySelector('p').textContent=t[1];el.removeAttribute('data-k');}return r;};
 const oldGuide=stepTarget837;stepTarget837=function(){if(!active()||R.completed)return oldGuide.apply(this,arguments);const st=stage(),s=HH.shore18.view();let p;if(st==='lookout')p=s.watch16;else if(st==='cargo'||st==='camp')p=s.land;else if(st==='water')return oldGuide.apply(this,arguments);else if(st==='words')p=campaignPerson70('Mira Vale');else if(['ask','repair','agreement','report'].includes(st))p=owner();else p=door()||Q().plot;return p?{x:p.x,y:p.y,z:p.z,title:text[st]?.[0]||'The household',person:p.v?uid68(p):0}:null;};
 if(HH.handheld1202){const h=HH.handheld1202,old=h.openHub;h.openHub=function(){const r=old.apply(this,arguments),box=document.querySelector('#hh1202-hub .hh1202-buttons');if(running&&box&&!box.querySelector('#chapter19-open')){const b=document.createElement('button');b.id='chapter19-open';b.className='btn';b.textContent=active()?'A place at the fire · settlement journal':'Begin the settlement chapter here';b.onclick=()=>h.runWorld(board);box.appendChild(b);}return r;};}
 HH.on('actionsFor:filter',list=>{if(active()&&Array.isArray(list)&&safe(tgtEnt)&&(lines[tgtEnt.v.name]||Q().crew.some(c=>c.id===id(tgtEnt))))list.unshift({n:'The first settlement and its everyday work',story105:true,fn:()=>talk(tgtEnt)});return list;},{id:'codex19/chapter-actions',owner:'codex',order:190000});
 HH.on('tick:after',dt=>{if(!active()||((paused||inMenu)&&!SLEEP65.simulating)||CINE84.on||isCreative())return;if(Q().defence17&&R.plannedAt==null)R.plannedAt=clock();observeNight(dt);scan-=dt;if(scan<=0){scan=1;interpreter19=HH.contact18.state().following||0;const st=stage();if(st==='night'&&!R.report&&!R.night&&R.plannedAt!=null&&clock()-R.plannedAt>.6){R.report={observed:false,seconds:0,lit:0,watched:0,day:dayCount,people:Q().priority.map(i=>{const a=person(i);return{id:i,name:a?.v.name||'a resident',alive:!!(a&&!a.dead),hurt:!!a?.v.wound11};})};log('Time passed over the planned watch. Its coverage was not observed; the morning account records that uncertainty.');}if(st!==R.lastStage){R.lastStage=st;log('The chapter now asks: '+(text[st]?.[0]||st)+'.');}for(const a of villagers())if(a.v.work19&&!Object.values(R.duties).includes(id(a)))delete a.v.work19;}accessScan-=dt;if(accessScan<=0){accessScan=5;checkAccess();}},{id:'codex19/chapter-tick',owner:'codex',order:190000});
 HH.on('poseBones:pose',(A,D,dn,o)=>{const a=HH.craft19?.poseByUid.get(String(dn.uid)),p=a?.v.chapterPose19;if(!p||performance.now()>p.until||!safe(a)||o.fight||o.player63)return;const t=performance.now()/1000;if(p.kind==='eat'){A.ra=.9+Math.sin(t*2)*.08;A.rf=1.5;A.T1[0]=-.04;}else if(p.kind==='draw'){A.la=A.ra=.7;A.lf=A.rf=.55;A.T1[0]=-.2+Math.sin(t*2)*.06;}else if(p.kind==='cook'){A.ra=.8;A.rf=.6+Math.sin(t*3)*.18;A.T1[0]=-.12;}else if(p.kind==='carry'){A.la=A.ra=.22;A.lf=A.rf=.5;}},{id:'codex19/work-pose',owner:'codex',order:190000});
 HH.on('extSave:filter',d=>{d.chapter19=copy(R);return d;},{id:'codex19/chapter-save',owner:'codex',order:190000});
 HH.on('extLoad:after',d=>{R={...fresh(),...d?.chapter19};scan=accessScan=0;interpreter19=0;for(const a of villagers()){delete a.v.chapterPose19;delete a.v.planAt19;delete a.v.nav19;}pathMask=new Set(R.access.path.map(p=>(p.x|0)+(p.z|0)*SX));},{id:'codex19/chapter-load',owner:'codex',order:190000});
 const oldReset=extReset;extReset=function(){const r=oldReset.apply(this,arguments);R=fresh();scan=accessScan=0;interpreter19=0;pathMask.clear();return r;};const oldReady=finishStart;finishStart=function(loaded){const r=oldReady.apply(this,arguments);if(!loaded&&HH.shore18.active())enable();return r;};
 HH.chapter19={isComplete:()=>R.completed,board,stage,action,talk,enable,checkAccess,path,assignDuty,dutiesPanel,mealPanel,inviteMeal,donate,eat,dayPanel,restitution,reportScene,film,state:()=>copy(R),errors};

})();

/* ===================== [A PLACE AT THE FIRE v1.9] END ===================== */

/* ===================== [BUILD IT TO BE LIVED IN v1.9] BEGIN ===================== */
/* owner codex. Readable placement, construction feedback, task contact props and safe controller handovers. */
(function(){
 'use strict';let preview=null,lastKey='',stamp=0,toolFrames=[];const ghostDone=new WeakMap();const errors=[];const C=HH.chapter19;
 function survey(){if(!gp.on||gp.kind!=='bp'||!gp.show||!BP_DEF[gp.key]?.beds){preview=null;return null;}const key=[gp.key,gp.rot,gp.x0,gp.z0,gp.base,gp.ok,net.ver,worldVer].join(':');if(key===lastKey&&performance.now()-stamp<300)return preview;lastKey=key;stamp=performance.now();const d=BP_DEF[gp.key],[W,D]=bpDims(d,gp.rot),bp={type:gp.key,rot:gp.rot,x0:gp.x0,z0:gp.z0},A=bpWorld(bp,d.W>>1,d.D-1),B=bpWorld(bp,d.W>>1,d.D+3),cost=bpCost(gp.key),heights=[];for(const[x,z]of [[gp.x0,gp.z0],[gp.x0+W-1,gp.z0],[gp.x0,gp.z0+D-1],[gp.x0+W-1,gp.z0+D-1]])heights.push(groundY(x|0,z|0)+1);let shared=false;const q=HH.housing17.state();if(q.terms==='shared')for(const p of C.state().access.path){if(p.x>=gp.x0&&p.x<gp.x0+W&&p.z>=gp.z0&&p.z<gp.z0+D)shared=true;}
  return preview={type:gp.key,ok:gp.ok,x:gp.x0,z:gp.z0,y:gp.base,W,D,door:{x:A[0]+.5,z:A[1]+.5},end:{x:B[0]+.5,z:B[1]+.5},beds:d.beds,cost,grade:Math.max(...heights)-Math.min(...heights),shared};
 }
 const oldOverlay=drawBPOverlay;drawBPOverlay=function(){if(isCreative()||bmOn)return oldOverlay.apply(this,arguments);const saved=[];for(const b of bps)if(BP_DEF[b.type]?.beds){let all=ghostDone.get(b);if(!all||all.length!==b.list.length){all=new Array(b.list.length).fill(true);ghostDone.set(b,all);}saved.push([b,b.done]);b.done=all;}try{return oldOverlay.apply(this,arguments);}finally{for(const[b,done]of saved)b.done=done;}};
 const panel=document.createElement('div');panel.id='craft19';panel.style.cssText='position:fixed;right:max(12px,env(safe-area-inset-right));top:max(76px,env(safe-area-inset-top));max-width:min(280px,40vw);z-index:90;padding:8px 10px;border:1px solid #bba270;border-radius:9px;background:#1c211de8;color:#f1e4c8;font:14px/1.35 Georgia;display:none;pointer-events:none';document.body.appendChild(panel);
 C117_BUILD.planLine19=d=>mbBox(d,0,0,0,1,.055,1,[.83,.76,.53]);
 C117_BUILD.mallet19=d=>{mbCyl(d,[0,0,0],[0,-.36,0],.024,.019,7,[.37,.24,.13],true);mbBox(d,0,-.02,0,.26,.11,.12,[.47,.31,.16]);};
 C117_BUILD.workJug19=d=>{mbCyl(d,[0,.08,0],[0,.3,0],.11,.14,9,[.47,.29,.17],true);mbCyl(d,[0,.3,0],[0,.41,0],.14,.055,9,[.47,.29,.17],true);mbCyl(d,[0,.41,0],[0,.44,0],.055,.055,8,[.25,.16,.1],false);};
 function strip(a,b,width,color){const dx=b.x-a.x,dz=b.z-a.z,L=Math.hypot(dx,dz);if(L<.01)return;const m=c117TRS((a.x+b.x)/2,(a.y+b.y)/2+.07,(a.z+b.z)/2,Math.atan2(dx,dz));c117Put('planLine19',mM(m,mS(width,1,L)),{tint:color});}
 HH.on('drawAmbient:after',L=>{if(!running||IN.on||bmOn)return;const p=survey(),old=C117.q;C117.q=[];try{if(p){const col=p.ok?[.55,1,.6]:[1,.35,.25],Y=p.y+.05,corners=[{x:p.x,z:p.z,y:Y},{x:p.x+p.W,z:p.z,y:Y},{x:p.x+p.W,z:p.z+p.D,y:Y},{x:p.x,z:p.z+p.D,y:Y}];for(let i=0;i<4;i++)strip(corners[i],corners[(i+1)%4],.1,col);for(let i=0;i<5;i++){const f=i/5,g=(i+.65)/5,x=p.door.x+(p.end.x-p.door.x)*f,z=p.door.z+(p.end.z-p.door.z)*f,X=p.door.x+(p.end.x-p.door.x)*g,Z=p.door.z+(p.end.z-p.door.z)*g;strip({x,y:terrainSupport111(x,z,.1)??Y,z},{x:X,y:terrainSupport111(X,Z,.1)??Y,z:Z},.8,[.6,.9,1]);}if(p.shared)for(const q of C.state().access.path.filter(q=>q.x>p.x-6&&q.x<p.x+p.W+6&&q.z>p.z-6&&q.z<p.z+p.D+6).slice(0,35))c117Put('planLine19',c117TRS(q.x,q.y+.12,q.z,0,0,0,[.55,1,.55]),{tint:[1,.6,.2]});}
  for(const b of bps){if(isCreative()||!BP_DEF[b.type]?.beds||Math.hypot(b.x0-camEx,b.z0-camEz)>45)continue;const d=BP_DEF[b.type],[W,D]=bpDims(d,b.rot),h=HH.build16.phase(b)==='foundation'?1.2:4.5;for(const[x,z]of [[b.x0-.3,b.z0-.3],[b.x0+W+.3,b.z0-.3],[b.x0-.3,b.z0+D+.3],[b.x0+W+.3,b.z0+D+.3]])c117Put('planLine19',c117TRS(x,b.base+h/2,z,0,0,0,[.12,h/.055,.12]),{tint:[.52,.33,.15]});}
  for(const a of villagers()){if(!a.v.work19||!safeWork(a)||a.v.work19.kind!=='water'||a.v.work19.phase!=='home'||Math.hypot(a.x-camEx,a.z-camEz)>30)continue;for(const side of[-1,1]){const x=a.x+Math.cos(a.yaw)*side*.3,z=a.z-Math.sin(a.yaw)*side*.3;c117Put('workJug19',c117TRS(x,a.y+.35,z,a.yaw));}}c117Draw(L);
 }catch(e){if(errors.length<8)errors.push(String(e.message||e));}finally{C117.q=old;restoreProgE();}},{id:'codex19/craft-draw',owner:'codex',order:190050});
 function safeWork(a){return a?.v&&!a.dead&&!a.hidden&&!a.v.captive&&!a.ko72&&!a.brawl&&!a.hold63&&!a.carried63;}
 HH.on('render:after',()=>{const p=survey(),on=!!p&&!inMenu&&!paused&&!CINE84.on&&!S.clean118;panel.style.display=on?'block':'none';if(!on)return;const cost=Object.entries(p.cost).map(([k,n])=>n+' '+(ITEMS[k]?.label||k)).join(', ');panel.textContent='HOME PLAN · '+p.beds+' places\n'+p.W+' × '+p.D+' metres. '+(isCreative()?'Instant in Creative.':'One building day after work starts.')+'\nGreen: valid foundation. Red: blocked. Blue: entrance and approach. '+(p.grade>1?'A level terrace supports this hillside home. ':'')+(p.shared?'Shared water approach crosses this footprint. Keep it open or provide a usable alternate. ':'')+'Materials: '+cost;panel.style.whiteSpace='pre-line';},{id:'codex19/craft-overlay',owner:'codex',order:190050});
 const oldSite=HH.build16.panel;HH.build16.panel=function(bp){const r=oldSite.apply(this,arguments),host=scr.querySelector('.cmxBody')||scr.querySelector('.cmx120');if(host&&!host.querySelector('#craft19-stage')){const e=document.createElement('p');e.id='craft19-stage';e.textContent='Current work: '+HH.build16.phase(bp)+'. '+(BB113.sites[bp.id]?.names||[]).join(', ')+'. A worker must arrive, use real materials and finish the full building day. The entrance and beds open only when construction is complete.';host.prepend(e);}return r;};
 // NPC pose lookup is cached by identity, avoiding a population scan for every rendered body.
 const poseByUid=new Map();let cacheT=0;
 HH.on('tick:after',dt=>{cacheT-=dt;if(cacheT<=0){cacheT=1;poseByUid.clear();for(const a of villagers())if(a.v.chapterPose19||(a.v.bb113&&a.working))poseByUid.set(String(uid68(a)),a);}},{id:'codex19/pose-cache',owner:'codex',order:189990});
 HH.on('render:before',()=>{toolFrames=[];},{id:'codex19/tools-reset',owner:'codex',order:190060});
 const oldHuman=drawHumanMesh;drawHumanMesh=function(dn,age,out,eff,x,y,z,yaw,anim,mvf,t,o,L){const r=oldHuman.apply(this,arguments),a=poseByUid.get(String(dn.uid));if((o?.player63&&ACT.cur?.build16)||(a?.working&&a.v.bb113&&safeWork(a))){if(HM.w[21])toolFrames.push(new Float32Array(HM.w[21]));}return r;};
 HH.on('poseBones:pose',(A,D,dn,o)=>{const a=poseByUid.get(String(dn.uid)),working=o.player63?ACT.cur?.build16:a?.working&&a.v.bb113&&safeWork(a);if(!working||o.fight)return;const t=performance.now()/1000,u=Math.sin(t*4.2),bp=o.player63?bps.find(b=>b.id===HH.build16.state.work?.bp):bps.find(b=>BB113.who.get(bbUid113(a))===b.id),roof=bp&&HH.build16.phase(bp)==='roof and weatherproofing';A.ra=(roof?1.8:1.15)+u*.32;A.rf=.65-u*.22;A.la=.8;A.lf=.45;A.T1[0]=roof?-.04:-.2;A.H1[0]=roof?-.1:.15;},{id:'codex19/build-contact-pose',owner:'codex',order:190060});
 const oldWeapon=cbWeapon;cbWeapon=function(){return ACT.cur?.build16?null:oldWeapon.apply(this,arguments);};
 HH.on('render:after',()=>{if(!running||IN.on||bmOn||CINE84.on)return;const old=C117.q;C117.q=[];try{for(const m of toolFrames)c117Put('mallet19',m);if(ACT.cur?.build16&&!thirdPerson63()){const f=lookDir(),t=performance.now()/1000,x=P.x+f[0]*.55+Math.cos(P.yaw)*.22,y=P.y+P.eye-.34+Math.sin(t*4.2)*.035,z=P.z+f[2]*.55-Math.sin(P.yaw)*.22;c117Put('mallet19',c117TRS(x,y,z,P.yaw,.5+Math.sin(t*4.2)*.3,0));}c117Draw(HU.frame);}catch(e){if(errors.length<8)errors.push(String(e.message||e));}finally{C117.q=old;restoreProgE();}},{id:'codex19/tools-draw',owner:'codex',order:190060});
 const oldDoor=homeDoor;homeDoor=function(p){const d=oldDoor.apply(this,arguments);if(d||!p||!['door','housedoor'].includes(p.tid)||!p.lot)return d;const l=lotOf(p.lot);if(!l)return null;const def=BP_DEF[l.plan],[W,D]=def?bpDims(def,bpRotOfLot(l)):[l.W,l.D],vx=p.cx-(l.x+W/2),vz=p.cz-(l.z+D/2),dirs=[[0,1],[1,0],[0,-1],[-1,0]].sort((a,b)=>(b[0]*vx+b[1]*vz)-(a[0]*vx+a[1]*vz));for(const[dx,dz]of dirs)for(let r=1;r<=5;r++){const x=Math.floor(p.cx+dx*r),z=Math.floor(p.cz+dz*r);if(lotAt[x+z*SX]===l.id)continue;const y=terrainSupport111(x+.5,z+.5,.3)??groundY(x,z)+1;if(y<=SEA+1||Math.abs(y-p.y)>3||accessColl63(x+.5,y+.02,z+.5,.3,1.8))continue;return{x:x+.5,y:y+.02,z:z+.5,door:p};}return null;};
 HH.on('extLoad:after',()=>{poseByUid.clear();cacheT=0;lastKey='';toolFrames=[];},{id:'codex19/craft-load',owner:'codex',order:190060});
 HH.on('extReset:after',()=>{poseByUid.clear();cacheT=0;lastKey='';toolFrames=[];},{id:'codex19/craft-reset',owner:'codex',order:190060});
 const oldCarryWatch=carryWatch78;carryWatch78=function(){if(isCreative()||carriedLogs78()>CARRY78.cap){CARRY78.wasDrawn=!CB.holster;CARRY78.wasFight=!!(CB.swing||CB.grap||CB.choke||CB.lock);return;}return oldCarryWatch.apply(this,arguments);};
 const oldShoulder=shoulderLogs78;shoulderLogs78=function(){if(isCreative()||ACT.cur?.build16||(CINE84.on&&CINE84.name==='first-home19')||carriedLogs78()>CARRY78.cap){CARRY78.view.length=0;return CARRY78.view;}return oldShoulder.apply(this,arguments);};
 const oldDropLogs=dropLogs78;dropLogs78=function(why){const n=carriedLogs78();if(n<=CARRY78.cap)return oldDropLogs.apply(this,arguments);if(why==='weapon')return 0;const k=CARRY78.cap;takeItem('log',k);spawnDrop('log',k,P.x+Math.cos(P.yaw)*.8,P.y+.7,P.z-Math.sin(P.yaw)*.8,{kind:'log'});toast('carry19','Set down three logs. The remaining timber is still in your inventory; stack it at the camp store.',4000);return k;};
 const disconnect=()=>{releaseHeldInput();P.vx=P.vz=0;PAD.prev=[];};addEventListener('gamepaddisconnected',disconnect);document.addEventListener('visibilitychange',()=>{if(document.hidden)disconnect();});
 if(typeof pk119Free==='function'){const old=pk119Free;pk119Free=function(){if(HH.canoe18.riding())return false;return old.apply(this,arguments);};}
 HH.craft19={survey,state:()=>preview&&{...preview},errors,disconnect,poseByUid};
})();
/* ===================== [BUILD IT TO BE LIVED IN v1.9] END ===================== */

/* ===================== [COMMON ACTIONS AND SUPPORT v1.10] BEGIN ===================== */
/* owner codex. Derive action state from the live owners; never maintain a parallel movement lock. */
(function(){
 'use strict';
 const stats={cancelled:0,missing:0,recovered:0,checks:0,rejected:0,rolledBack:0},cache=new Map();
 function state(){return P.dead||SURV63.pending?'defeat':CINE84.on?'film':CINE69.scene?'dialogue':inMenu||paused?'menu':gp.on||WB.tool?'placement':CARRY63.task||ROPE118.task?'restraint':ACT.cur?'work':body106Recovering(P)?'recovering':HH.canoe18.riding()?'canoe':IN.on?'inside':'walking';}
 function release(){releaseHeldInput();HH.direct1203?.reset();P.vx=P.vz=0;}
 function cancel(){if(CARRY63.task){cancelLivingTask63();stats.cancelled++;release();return true;}if(ROPE118.task){ROPE118.task=null;stats.cancelled++;release();return true;}if(ACT.cur){stopAct(false);stats.cancelled++;release();return true;}return false;}
 function audit(){
  const T=CARRY63.task;if(T?.e&&(!ents.includes(T.e)||T.e.dead)){cancelLivingTask63();stats.missing++;release();}
  if(ROPE118.task?.e&&(!ents.includes(ROPE118.task.e)||ROPE118.task.e.dead)){ROPE118.task=null;stats.missing++;release();}
  if(CINE69.scene?.actor&&(CINE69.scene.actor.dead||!ents.includes(CINE69.scene.actor))){endStoryScene69(false);stats.missing++;release();}
  if(BODY63.phase==='lift'&&!BODY63.target&&!CARRY63.task||['lower','bury'].includes(BODY63.phase)&&!BODY63.carry){BODY63.phase='';BODY63.t=0;release();stats.missing++;}
  if(P.dead||SURV63.pending||P.ko72||P.brawl?.ko>0||CB.grap||CB.choke)return;
  const r=P._b106,end=body106RecoveryEnd(P);if(r&&end>0&&end+.7<cbNow()&&!b106KO(P)){
   delete r.down;delete r.up;delete r.thrown;if(DOWN106.eye!=null){P.eye=DOWN106.eye;DOWN106.eye=null;}DOWN106.t=DOWN106.rise=0;DOWN106.pin=null;stats.recovered++;release();
  }
 }
 const oldWorld=HH.direct1203.world;HH.direct1203.world=function(g,B,pr){audit();if(pr(1)&&!inMenu&&!paused&&!CINE84.on&&!CINE69.scene&&cancel())return true;return oldWorld.apply(this,arguments);};
 HH.on('padTick:before',audit,{id:'codex110/action-validity',owner:'codex',order:-200000});
 HH.on('tick:after',audit,{id:'codex110/action-maintenance',owner:'codex',order:200000});
 const support=(x,z,hw=.3)=>{const d=HH.city1205.deck(x,z,hw);return d==null?terrainSupport111(x,z,hw):d;};
 function preview(type,rot,cx,cz,site){
  if(!site.ok||!BP_DEF[type]?.beds)return{ok:site.ok,reason:site.msg||'',site};
  const key=[type,rot,cx,cz,site.base,worldVer,net.ver,props.length].join(':');if(cache.has(key))return cache.get(key);stats.checks++;
  const D=BP_DEF[type],bp={type,rot,x0:site.x0,z0:site.z0},a=bpWorld(bp,D.W>>1,D.D-1),b=bpWorld(bp,D.W>>1,D.D+4),dx=Math.sign(b[0]-a[0]),dz=Math.sign(b[1]-a[1]);
  let clear=null;for(let r=2;r<=7&&!clear;r++){const x=a[0]+dx*r+.5,z=a[1]+dz*r+.5,y=support(x,z)??groundY(x|0,z|0)+1;
   if(y<=SEA+1||Math.abs(y-site.base)>3.2||bodyBlocked111(x,y+.025,z,.3,1.8,true))continue;
   if(lotAt[(x|0)+(z|0)*SX])continue;clear={x,y:y+.025,z};}
  let connection='standalone',reachable=!!clear;
  if(clear){let anchor=null,best=Infinity;for(let r=2;r<=24;r+=2)for(let k=0;k<16;k++){const x=Math.round(clear.x+Math.cos(k*Math.PI/8)*r),z=Math.round(clear.z+Math.sin(k*Math.PI/8)*r);if(x<1||z<1||x>=SX-1||z>=SZ-1)continue;const i=x+z*SX;if(!(roadG[i]||roadFoot[i])||(roadT[i]>>4)===2)continue;const y=support(x+.5,z+.5)??groundY(x,z)+1,d=Math.hypot(x-clear.x,z-clear.z);if(y>SEA+1&&d<best){best=d;anchor={x:x+.5,y,z:z+.5};}}
   if(anchor){const route=findPath(clear.x|0,clear.y|0,clear.z|0,nearGoal(anchor.x|0,anchor.z|0,anchor.y|0,1.5),anchor.x|0,anchor.y|0,anchor.z|0,4000);reachable=route!==null;connection=reachable?'connected':'blocked';}}
  const reason=!clear?'No safe outside approach. Move or rotate the home, or prepare a path first.':!reachable?'A path is nearby, but the entrance approach cannot reach it. Clear or extend the path before placing this home.':connection==='connected'?'The clear outside approach reaches the nearby path.':'A clear outside approach is available. Build a path to connect this standalone home.';
  const result={ok:reachable,reason,site,entrance:clear,connection};
  if(cache.size>64)cache.clear();cache.set(key,result);return result;
 }
 const oldSite=bpSite;bpSite=function(type,rot,cx,cz){const s=oldSite.apply(this,arguments);if(!running||DEMO94.on||!s.ok||!BP_DEF[type]?.beds)return s;const p=preview(type,rot,cx,cz,s);if(!p.ok){stats.rejected++;return{...s,ok:false,msg:p.reason};}return s;};
 // An unsuccessful placement must not leave the flattening operation behind.
 const oldPlace=placeBP;placeBP=function(){if(!running||DEMO94.on)return oldPlace.apply(this,arguments);const heights=terrainHeights.slice(),grades=new Map(GRD.h),overrides=new Map(terrainOverrides),trees=treeCanopies.slice(),treeFlags=trees.map(t=>[t,t.felled,t._fell]),saplings=treeSaplings.slice(),townTrees=town.trees?.slice(),flora={plan:F119.plan,crops:F119.crops,extra:F119.extra},scatter=SC82.items.map(t=>[t,t.ok]),editsBefore=new Map(),write=setBlock;setBlock=function(x,y,z,b){const i=IDX(x,y,z);if(!editsBefore.has(i))editsBefore.set(i,{x,y,z,b:world[i],had:edits.has(i),edit:edits.get(i)});return write.apply(this,arguments);};let result;
  try{result=oldPlace.apply(this,arguments);return result;}finally{setBlock=write;if(result!==true){for(const p of editsBefore.values()){write(p.x,p.y,p.z,p.b);if(p.had)edits.set(IDX(p.x,p.y,p.z),p.edit);else edits.delete(IDX(p.x,p.y,p.z));}terrainHeights.set(heights);GRD.h.clear();for(const [k,v]of grades)GRD.h.set(k,v);terrainOverrides.clear();for(const [k,v]of overrides)terrainOverrides.set(k,v);treeCanopies.splice(0,treeCanopies.length,...trees);for(const [t,a,b]of treeFlags){if(a===undefined)delete t.felled;else t.felled=a;if(b===undefined)delete t._fell;else t._fell=b;}treeSaplings.splice(0,treeSaplings.length,...saplings);if(townTrees)town.trees=townTrees;Object.assign(F119,flora);for(const [t,ok]of scatter)t.ok=ok;for(const g of SC82.grid.values())g.ver=-2;HH.city1205.invalidate();HH.routes1208.invalidatePads();cache.clear();stats.rolledBack++;}}
 };
 HH.on('extLoad:after',()=>cache.clear(),{id:'codex110/support-load',owner:'codex',order:200000});
 HH.on('extReset:after',()=>cache.clear(),{id:'codex110/support-reset',owner:'codex',order:200000});
 HH.actions110={state,cancel,audit,stats};HH.support110={support,preview,stats};
})();
/* ===================== [COMMON ACTIONS AND SUPPORT v1.10] END ===================== */


/* ===================== [NEIGHBOURS AND COMMON GROUND v1.10] BEGIN ===================== */
/* owner codex. Existing residents, stock, paths and work make the assembly real. */
(function(){
 'use strict';const API=window.EsmaruNeighbourhoods;if(!API)return;
 let M=API.create(),scanT=0,groups=[],seen={},known={},affiliations={},track=null;const tasks=new Map(),cached=new Map(),errors=[];
 let saveQueued=null;function persist(){const gen=startGeneration105;if(saveQueued===gen)return;saveQueued=gen;queueMicrotask(()=>{if(saveQueued!==gen)return;saveQueued=null;if(running&&startGeneration105===gen)saveGame(false);});}
 const clock=()=>dayCount+tod,uid=a=>String(uid68(a)),person=id=>villagers().find(a=>uid(a)===String(id)),now=()=>dayCount+tod;
 const adult=a=>!!a?.v&&(a.v.age??30)>=18&&!a.dead;
 const safe=a=>adult(a)&&!a.hidden&&!a.v.sleeping&&!a.v.captive&&!a.hold63&&!a.carried63&&!a.ko72&&!a.brawl&&!a.flee&&!a.cop&&!a.v.report&&!a.v.wound11&&!(a.v.sick>0)&&!a.v.follow13&&!BB113.who.has(bbUid113(a))&&!CAMP70.homes.some(h=>h.watch===uid68(a))&&HH.contact18.followingId()!=uid68(a);
 const enabled=()=>running&&!demo94IsSandbox()&&(!campaignOn70()||HH.chapter19.isComplete());
 const foods=()=>READY67.filter(k=>(town.stock[k]||0)>0),foodCount=()=>READY67.reduce((n,k)=>n+(town.stock[k]||0),0);
 function communities(){
  const all=villagers(),towns=HH.jobs13.towns(),chapter=HH.chapter19.state(),housing=HH.housing17.state();if(!towns.length&&all.length>=4){const a=all[0];towns.push({key:'neighbours',name:town.name||'the neighbourhood',x:a.x,z:a.z,kind:'colony'});}
  const used=new Set(),result=[];for(const t of towns){const locals=HH.jobs13.residents(t);for(const a of locals)if(!affiliations[uid(a)])affiliations[uid(a)]=t.key;for(const a of all)if(a.v.cmx?.town===t.name)affiliations[uid(a)]=t.key;const people=all.filter(a=>!a.dead&&affiliations[uid(a)]===t.key&&!used.has(uid(a)));if(people.length<4)continue;for(const a of people)used.add(uid(a));
   const board=HH.jobs13.boardOf(t),place={x:board?.cx??t.x,z:board?.cz??t.z,y:board?.y??(HH.support110.support(t.x,t.z)??groundY(t.x|0,t.z|0)+1)};
   const list=people.map(a=>({id:uid(a),name:a.v.name,adult:(a.v.age??30)>=18,alive:!a.dead,captive:!!(a.v.captive||a.hold63||a.carried63),available:safe(a),present:!a.hidden&&!a.v.sleeping&&Math.hypot(a.x-place.x,a.z-place.z)<12,work:(a.v.job?1:0)+(a.v.work19?1:0)+(chapter.duties.water===uid(a)||chapter.duties.cook===uid(a)?2:0),playerTrust:friendOf(a)}));
   const g=M.group(t.key),relations={},nominees=list.filter(p=>p.adult&&p.available).sort((a,b)=>b.work-a.work||API.hash(a.id)-API.hash(b.id)).slice(0,3).map(p=>person(p.id));if(!g||g.phase==='petition')for(const a of people.filter(adult)){relations[uid(a)]={};for(const b of nominees)relations[uid(a)][uid(b)]=nrel(a,b);}
   const wells=props.filter(p=>p.tid==='well'&&Math.hypot(p.cx-place.x,p.cz-place.z)<55),homes=people.filter(a=>a.v.home&&propById(a.v.home)||HH.housing17.homeOf(a));
   let issue=null,need=people.length;const shared=housing;if(shared.terms==='shared'&&shared.stage==='settled'&&Math.hypot(place.x-(shared.plot?.x??0),place.z-(shared.plot?.z??0))<70&&HH.chapter19.state().access.ok===false)issue='access';
   const needs={food:foodCount()<Math.ceil(all.length*.6),water:!wells.length,housing:homes.length<Math.ceil(people.length*.65),access:issue==='access'};issue=needs.access?'access':needs.food?'food':needs.water?'water':needs.housing?'housing':null;
   result.push({id:t.key,name:t.name,place,people:list,relations,issue,needs,need,playerName:FAM.me,requireQuorum:true,raw:t});
  }return result;
 }
 function nearest(){return groups.filter(c=>known[c.id]).sort((a,b)=>Math.hypot(P.x-a.place.x,P.z-a.place.z)-Math.hypot(P.x-b.place.x,P.z-b.place.z))[0]||null;}
 function note(g,text){if(!known[g.id]||Math.hypot(P.x-g.place.x,P.z-g.place.z)>=45)return;crier(text,g.leaderName||g.name);toast('neighbour110',text,6500);}
 function clearRoles(){for(const a of villagers())if(a.v.assembly110)a.v.assembly110=null;}
 function scan(force=false){
  if(!enabled()){if(running&&!demo94IsSandbox())M.mode(clock(),true);tasks.clear();clearRoles();return;}const creative=isCreative();M.mode(clock(),creative);if(creative){tasks.clear();clearRoles();return;}
  const before=M.state();groups=communities();for(const c of groups)if(!P.flying&&Math.abs(P.y-c.place.y)<8&&Math.hypot(P.x-c.place.x,P.z-c.place.z)<45)known[c.id]=true;M.observe({clock:clock(),communities:groups});tasks.clear();cached.clear();for(const c of groups)cached.set(c.id,M.group(c.id));
  for(const c of groups){const g=cached.get(c.id);if(!g||!['petition','mandate'].includes(g.phase))continue;const k=g.term+':'+g.phase+':'+!!g.challenged;
   if(seen[c.id]!==k){seen[c.id]=k;const text=g.phase==='petition'?c.name+' are organizing a meeting about '+g.issue+'. They will choose their own spokesperson.':g.challenged?g.leaderName+' asks the steward to answer the neighbourhood’s unmet '+g.issue+' request.':g.leaderName+' was elected. The result and actual votes are in the neighbourhood ledger.';note(g,text);const a=person(g.leader||g.candidates[0]?.id);if(safe(a)){a.v.assemblyNotice110={group:c.id,term:g.term};}}
   const speaker=person(g.leader||g.candidates[0]?.id),members=c.people.map(p=>person(p.id)).filter(safe);
   const cook=g.issue==='food'?members.find(a=>a!==speaker):null;
   for(const p of c.people){const a=person(p.id);if(a&&!p.adult&&g.phase==='mandate'&&g.issue==='food'&&!g.served.includes(p.id))tasks.set(p.id,{group:c.id,role:'meal'});}
   for(const a of members){if(g.phase==='petition'&&a!==speaker){tasks.set(uid(a),{group:c.id,role:'meeting'});continue;}if(a===cook&&g.phase==='mandate'){tasks.set(uid(a),{group:c.id,role:'cook'});continue;}if(a===speaker){tasks.set(uid(a),{group:c.id,role:'speaker'});continue;}if(g.phase==='mandate'&&g.issue==='food'&&!g.served.includes(uid(a)))tasks.set(uid(a),{group:c.id,role:'meal'});}
   if(before.groups[c.id]?.phase!==g.phase)persist();
  }
  for(const a of villagers()){const task=tasks.get(uid(a));if(a.v.assembly110&&(!task||!['speaker','cook'].includes(task.role)||!safe(a)))a.v.assembly110=null;}
 }
 function walk(a,key,p,r,dt){const y=HH.support110.support(p.x,p.z)??p.y??groundY(p.x|0,p.z|0)+1;const result=goTo(a,'assembly110:'+key,()=>({goal:nearGoal(p.x|0,p.z|0,y|0,r),gx:p.x,gy:y,gz:p.z}),dt);return result==='arrived'||Math.hypot(a.x-p.x,a.z-p.z)<r&&Math.abs(a.y-y)<2;}
 function work(a,dt){
  const t=tasks.get(uid(a));if(!enabled()||isCreative()||!t)return false;const mealSafe=t.role==='meal'&&a?.v&&!a.dead&&!a.hidden&&!a.v.sleeping&&!a.v.captive&&!a.hold63&&!a.carried63&&!a.ko72&&!a.brawl&&!a.flee&&!a.v.report&&!a.v.wound11&&!(a.v.sick>0);if(!mealSafe&&!safe(a))return false;const g=cached.get(t.group);if(!g||!['petition','mandate'].includes(g.phase))return false;a.v.cur='assembly110';a.v.assembly110=t.role==='meeting'||t.role==='meal'?null:t.group;
  if(t.role==='cook'){
   const raw=['fresh_fish18','raw_meat'].find(k=>(town.stock[k]||0)>0),f=props.find(p=>['hearth','fire70','campfire'].includes(p.tid)&&Math.hypot(p.cx-g.place.x,p.cz-g.place.z)<40);
   if(raw&&town.stock.log>0&&f&&a.v.cookedAssembly110!==dayCount){const p={x:f.cx,y:f.y,z:f.cz};a.v.act='Cooking a real catch for the common meal';if(walk(a,'cook:'+f.id,p,2.5,dt)){a.dirx=a.dirz=a.wantSp=0;a.v.cookAssemblyT110=(a.v.cookAssemblyT110||0)+dt;a.v.chapterPose19={kind:'cook',until:performance.now()+1200};if(a.v.cookAssemblyT110>=5){stockAdd(raw,-1);stockAdd('log',-1);stockAdd(raw==='fresh_fish18'?'cooked_fish18':'cooked_meat',1);a.v.cookedAssembly110=dayCount;a.v.cookAssemblyT110=0;note(g,a.v.name+' cooked a catch with actual fuel for the neighbours.');persist();}}return true;}
  }
  const p=g.phase==='mandate'&&t.role==='speaker'&&a.v.assemblyNotice110&&Math.hypot(P.x-g.place.x,P.z-g.place.z)<24?{x:P.x,y:P.y,z:P.z}:g.place;
  a.v.act=t.role==='speaker'?'Speaking for the neighbourhood':foodCount()?'Going to the common meal':'Waiting for real food at the common meeting';
  if(walk(a,t.role+':'+g.term,p,t.role==='speaker'?3:5,dt)){a.dirx=a.dirz=a.wantSp=0;
   if(t.role==='speaker'&&a.v.assemblyNotice110&&Math.hypot(a.x-P.x,a.z-P.z)<4){if(HH.contact18.canUnderstand(a))npcSay(a,g.phase==='petition'?'We are meeting about '+g.issue+'. You can speak there, but the choice of spokesperson is ours.':'They chose me to ask you about '+g.issue+'. Come and hear what we agreed.',5000);else gesture68(a,'listen',2);delete a.v.assemblyNotice110;}
   if(g.phase==='mandate'&&g.issue==='food'&&!g.served.includes(uid(a))&&Math.hypot(a.x-g.place.x,a.z-g.place.z)<8){a.v.mealAssemblyT110=(a.v.mealAssemblyT110||0)+dt;if(a.v.mealAssemblyT110>=3){const k=foods()[0];if(k&&M.serve(g.id,uid(a),clock())){g.served.push(uid(a));g.delivered=g.served.length;stockAdd(k,-1);a.v.hunger=Math.min(100,(a.v.hunger||0)+30);a.v.chapterPose19={kind:'eat',until:performance.now()+3000};a.v.mealAssemblyT110=0;persist();}}}
  }return true;
 }
 function groupOfActor(a){return groups.find(c=>c.id===affiliations[uid(a)])||null;}
 function liveGroup(id){const c=groups.find(c=>c.id===id)||nearest();return c&&M.group(c.id);}
 function later(fn){const gen=startGeneration105;setTimeout(()=>{if(running&&gen===startGeneration105)fn();},100);}
 function donate(id,candidate){const g=liveGroup(id);if(!g||isCreative())return false;if(Math.hypot(P.x-g.place.x,P.z-g.place.z)>15){toast('neighbour110','Bring the provisions to the neighbourhood meeting.',4500);return false;}
  const held=READY67.filter(k=>(inv[k]||0)>0),total=held.reduce((n,k)=>n+inv[k],0);if(total<4){toast('neighbour110','Bring four ready portions in your own bag. Nothing was spent.',4000);return false;}
  if(candidate&&(g.phase!=='petition'||!g.candidates.some(n=>n.id===String(candidate)))){toast('neighbour110','The nominations changed. Review the current meeting before offering support. Nothing was spent.',4500);return false;}
  if(candidate&&g.backing){toast('neighbour110','Your support is already recorded for this meeting.',4000);return false;}let left=4;for(const k of held){const n=Math.min(left,inv[k]);takeItem(k,n);stockAdd(k,n);left-=n;if(!left)break;}
  if(candidate)M.back(g.id,candidate,'provided',clock());note(g,'Four real portions were added to the shared meal. They still need to reach the neighbours.');persist();scan();return panel(g.id);
 }
 function share(a){const c=a?.v&&groupOfActor(a),g=c&&M.group(c.id);if(!g||g.phase!=='mandate'||g.issue!=='food'||g.served.includes(uid(a))||a.dead||Math.hypot(P.x-a.x,P.z-a.z)>4||isCreative()||realFight837())return false;const k=READY67.find(k=>(inv[k]||0)>0);if(!k){toast('neighbour110','Bring a ready portion in your own bag. Nothing was spent.',4000);return false;}startAct({name:'Sharing a portion with '+a.v.name,icon:'food',dur:1.5,end:()=>{if(!isCreative()&&!realFight837()&&ents.includes(a)&&!a.dead&&Math.hypot(P.x-a.x,P.z-a.z)<4&&(inv[k]||0)>0&&M.serve(g.id,uid(a),clock())){takeItem(k,1);a.v.hunger=Math.min(100,(a.v.hunger||0)+30);a.v.chapterPose19={kind:'eat',until:performance.now()+3000};addFriend(a,1);persist();}else toast('neighbour110','The handover could not finish. Your portion remains in your bag.',3500);}});return true;}
 function waiting(a){if(!a||a.dead)return 'no longer here';if(a.v.wound11||a.v.sick>0)return 'needs treatment';if(a.v.captive||a.hold63||a.carried63)return 'cannot travel freely';if(a.v.sleeping||a.hidden)return 'resting or indoors';if(CAMP70.homes.some(h=>h.watch===uid68(a)))return 'keeping the watch';if(BB113.who.has(bbUid113(a)))return 'finishing a building commitment';return 'has not yet reached the meal';}
 function recognize(id,choice){const g=liveGroup(id),a=g&&person(g.leader);if(!g||!safe(a)||Math.hypot(P.x-a.x,P.z-a.z)>6||!HH.contact18.canUnderstand(a)){toast('neighbour110','Speak with the elected representative nearby, with an interpreter if needed.',5000);return false;}if(M.recognize(g.id,choice,clock())){for(const p of groups.find(c=>c.id===g.id).people){const e=person(p.id);if(e)addFriend(e,choice==='shared'?1:-3);}remember68(a,'assembly110-'+g.term,choice==='shared'?'The steward recognized the neighbours’ chosen voice.':'The steward rejected the neighbours’ chosen voice.',P);persist();}return panel(g.id);}
 function panel(id){scan();const g=liveGroup(id);if(!g)return cmxRender('Neighbourhood assemblies',()=>'<p>A neighbourhood forms when at least four adults live together. Build homes and invite residents, then turn Creative off to let daily needs and assemblies develop.</p>',closePanel);track=g.id;
  return cmxRender(g.name+' · neighbours',()=>'<p><b>'+({quiet:'An ordinary working day',petition:'A meeting is being organized',mandate:'The neighbours chose '+g.leaderName,resolved:'The request was answered'}[g.phase]||g.phase)+'</b></p><p>People: '+g.population+'. Adult voters: '+g.voters.length+'. Current request: '+(g.issue||'none')+'. Ready food in the shared store: '+foodCount()+'.</p>'+(isCreative()?'<p>Creative pauses assembly deadlines and decisions. Your residents and decisions remain when you return to Survival.</p>':'')+(g.phase==='petition'?'<p>'+htmlText67(g.waiting||'Residents are gathering at the common meeting')+'. The vote is in '+Math.max(0,Math.ceil((g.voteAt-clock())*24))+' game hours. Residents choose through their relationships and useful work. Support helps only where your deeds are trusted.</p>'+g.candidates.map(n=>cx('Support '+n.name+' with four real portions',()=>donate(g.id,n.id))+cx('Record my vote for '+n.name,()=>{if(Math.hypot(P.x-g.place.x,P.z-g.place.z)>15||isCreative()||FAM.age<18)return toast('neighbour110','Vote at the meeting while Creative is off.',4000);M.vote(g.id,n.id);persist();panel(g.id);})).join(''):'')+(g.leader?'<p>Elected voice: '+htmlText67(g.leaderName)+'. Recognition: '+g.recognition+'. Actual portions served: '+g.delivered+'/'+g.need+'.</p>'+cx('Find the elected spokesperson',()=>{closePanel();const a=person(g.leader);if(a)followCampaign70(a,'The elected neighbourhood voice');})+(g.phase==='mandate'&&g.recognition==='unanswered'?cx('Recognize the assembly and negotiate',()=>recognize(g.id,'shared'))+cx('Reject the assembly’s authority',()=>recognize(g.id,'imposed')):'')+(g.phase==='mandate'&&!g.promises.some(p=>p.term===g.term)?cx('Promise an answer within one day',()=>{if(!isCreative())M.promise(g.id,clock());persist();panel(g.id);}):''):'')+cx('Bring four ready portions to the common meal',()=>donate(g.id))+cx('Open the Build Book for the actual work',()=>{closePanel();bbOpen113();})+cx('Review the existing public works',()=>HH.civic15.open())+(g.phase==='mandate'&&g.issue==='food'?'<h3>People still waiting for a portion</h3><p>Members who are on watch, ill or committed to building may need a portion brought to them. Take real ready food in your bag, approach them and choose Give a ready meal portion.</p>'+groups.find(c=>c.id===g.id).people.filter(p=>!g.served.includes(p.id)).slice(0,12).map(p=>'<p>'+htmlText67(p.name+': '+waiting(person(p.id)))+'</p>'+cx('Bring a portion to '+p.name,()=>{track=null;closePanel();const a=person(p.id);if(a)followCampaign70(a,'Bring a ready portion to '+p.name);})).join(''):'')+'<h3>Votes</h3><p>'+g.ballots.map(b=>htmlText67((b.voterName||groups.find(c=>c.id===g.id)?.people.find(p=>p.id===b.voter)?.name||'A former resident')+' voted for '+(g.candidates.find(n=>n.id===b.candidate)?.name||b.candidate))).join('<br>')+'</p><h3>What the neighbourhood remembers</h3>'+g.history.slice(-12).reverse().map(e=>'<p>Day '+Math.floor(e.clock)+': '+htmlText67(e.text)+'</p>').join(''),closePanel);
 }
 function shouldTalk(a){const c=a?.v&&groupOfActor(a),g=c&&M.group(c.id);return !!(enabled()&&!isCreative()&&safe(a)&&g&&['petition','mandate'].includes(g.phase)&&(uid(a)===g.leader||a.v.assemblyNotice110));}
 function talk(a){if(!safe(a)||Math.hypot(P.x-a.x,P.z-a.z)>6)return false;if(!HH.contact18.canUnderstand(a))return HH.contact18.meet(a);const c=groupOfActor(a),g=c&&M.group(c.id);if(!g)return false;delete a.v.assemblyNotice110;
  const opening=g.phase==='petition'?'The neighbours are meeting about '+g.issue+'. We will choose a person to speak. You can help with the work, but you cannot choose our votes for us.':g.recognition==='imposed'?'You refused to recognize the person we chose. That did not fill a bowl or make the path usable. We are still here.':g.challenged?'You had the day you asked for. Now we are dividing the work ourselves. If you want people to follow your plan, come and answer ours.':'They chose me to speak about '+g.issue+'. This is work we need, not a title I want. Let us decide who carries it and where the supplies come from.';
  const personal={'Willa Reed':'A promise has to leave room for the household already on the ground. ','Inés':'A dry bed was the beginning. I need to know who gets a full bowl tomorrow. ','Gil':'You hold the charter. We carry the timber. People want a say in what the work is for. ','Mira Vale':'I can carry your words across the two languages. I cannot make agreement out of silence. ','Samuel':'Hunger will bring them to my door before any argument about authority does. ','Diego':'The catch still needs a fire, a cook and a fair share. ','Asha Wren':'Leave us a way home with our baskets. Then listen to what people bring back. ','Bram Vale':'They asked me to carry their answer, not to soften it. '};return playStoryScene69({id:'assembly110-talk',actor:a,title:a.v.name+' · '+c.name,line:(personal[a.v.name]||'We live with the result of this work every day. ')+opening,choices:[{id:'listen',text:'Show me the request, the votes and the real supplies.',run:()=>{endStoryScene69();later(()=>panel(c.id));}},{id:'help',text:'I will bring food and help with the work.',run:()=>{endStoryScene69();M.promise(c.id,clock());later(()=>panel(c.id));}},{id:'recognize',text:'Your elected voice deserves an answer.',run:()=>{endStoryScene69();if(g.phase==='mandate')recognize(c.id,'shared');else later(()=>panel(c.id));}},{id:'leave',text:'I need to return to the town. We will speak again.',run:endStoryScene69}]});
 }
 const canWork0=bbCanWork113;bbCanWork113=function(a){const id=a?.v&&affiliations[uid(a)],g=id&&cached.get(id);if(!isCreative()&&g?.phase==='mandate'&&g.recognition==='imposed'&&bbGroup113(a)!=='enslaved'&&!BB113.who.has(bbUid113(a)))return false;return canWork0.apply(this,arguments);};
 const detail0=bbDetail113;bbDetail113=function(){const r=detail0.apply(this,arguments);return [...cached.values()].some(g=>g.phase==='mandate'&&g.recognition==='imposed')?r+'<p class="bbWarn">Some neighbours refuse new voluntary building work while their assembly is rejected and its needs remain unmet. Current paid commitments continue.</p>':r;};
 const ai0=villagerAI;villagerAI=function(a,dt){if(work(a,dt))return;return ai0.apply(this,arguments);};
 const want0=civicWant;civicWant=function(a,want,hr){if(tasks.has(uid(a))&&(safe(a)||tasks.get(uid(a)).role==='meal'&&!a.dead&&!a.v.wound11&&!a.v.report))return'assembly110';return want0.apply(this,arguments);};
 HH.on('tick:after',dt=>{scanT-=dt;if(scanT>0)return;scanT=2;try{scan();}catch(e){if(errors.length<10)errors.push(String(e.message||e));}},{id:'codex110/neighbourhood-clock',owner:'codex',order:200010});
 HH.on('actionsFor:filter',list=>{if(!enabled()||!Array.isArray(list))return list;const a=tgtEnt,c=a?.v&&groupOfActor(a);if(c){list.unshift({n:'Our neighbourhood and its elected voice',story105:true,fn:()=>talk(a)||panel(c.id)});const g=M.group(c.id);if(g?.phase==='mandate'&&g.issue==='food'&&!g.served.includes(uid(a)))list.unshift({n:'Give a ready meal portion',fn:()=>share(a)});}if(tgt?.prop&&['noticeboard','markpost13','housing17'].includes(tgt.prop.tid))list.unshift({n:'Neighbourhood requests and recorded votes',fn:()=>panel()});return list;},{id:'codex110/neighbourhood-actions',owner:'codex',order:200010});
 const world0=HH.direct1203.world;HH.direct1203.world=function(g,B,pr){if(pr(3)&&!gp.on&&!ACT.cur&&!BODY63.carry&&!BODY63.phase&&!CARRY72.e&&shouldTalk(tgtEnt)&&talk(tgtEnt))return true;return world0.apply(this,arguments);};
 const hub0=HH.handheld1202.openHub;HH.handheld1202.openHub=function(){const r=hub0.apply(this,arguments),box=document.querySelector('#hh1202-hub .hh1202-buttons');if(running&&box&&!box.querySelector('#assembly110-menu')){const b=document.createElement('button');b.id='assembly110-menu';b.className='btn';b.textContent='Neighbourhood assemblies';b.onclick=()=>HH.handheld1202.runWorld(()=>panel());box.appendChild(b);}return r;};
 HH.on('openPause:after',()=>{const box=scr.querySelector('.panel');if(box&&!box.querySelector('#assembly110-pause')){const b=document.createElement('button');b.id='assembly110-pause';b.className='btn';b.textContent='Neighbourhood assemblies';b.onclick=()=>panel();box.appendChild(b);}},{id:'codex110/neighbourhood-pause',owner:'codex',order:200010});
 const target0=stepTarget837;stepTarget837=function(){if(track&&enabled()){const g=M.group(track);if(g&&['petition','mandate'].includes(g.phase)){const a=person(g.leader||g.candidates[0]?.id);return a?{x:a.x,y:a.y,z:a.z,title:'The neighbourhood asks for '+g.issue,person:uid68(a)}:{...g.place,title:'The neighbourhood meeting'};}}return target0.apply(this,arguments);};
 HH.on('extSave:filter',d=>{d.neighbours110={model:M.state(),seen:{...seen},known:{...known},affiliations:{...affiliations},track};return d;},{id:'codex110/neighbourhood-save',owner:'codex',order:200010});
 HH.on('extLoad:after',d=>{M=API.create(d?.neighbours110?.model);seen={...d?.neighbours110?.seen};known={...d?.neighbours110?.known};affiliations={...d?.neighbours110?.affiliations};track=d?.neighbours110?.track||null;groups=[];tasks.clear();cached.clear();clearRoles();scanT=0;},{id:'codex110/neighbourhood-load',owner:'codex',order:200010});
 HH.on('extReset:after',()=>{M=API.create();seen={};known={};affiliations={};track=null;groups=[];tasks.clear();cached.clear();clearRoles();scanT=0;},{id:'codex110/neighbourhood-reset',owner:'codex',order:200010});
 HH.neighbours110={enabled,scan,panel,talk,shouldTalk,donate,recognize,work,nearest,groups:()=>groups.map(g=>({id:g.id,name:g.name,place:g.place,people:g.people})),state:()=>M.state(),model:()=>M,share,waiting,tasks,errors};
 Object.assign(RELEASE83,{version:1,point:12,label:'1.12 · Island Sounds',source:'esmaru-esmaru-esmaru-esmaru-esmaru-esmaru-esmaru-1.14.95-202612312035-202612312035-202612312029-202612312020-202612312009-202612312002-202612311936'});window.Esmaru1=Object.freeze({version:'1.12',title:'Esmaru: Those Who Come Home',build:'esmaru-esmaru-esmaru-esmaru-esmaru-esmaru-esmaru-1.14.95-202612312035-202612312035-202612312029-202612312020-202612312009-202612312002-202612311936'});
 const screen0=showScreen;showScreen=function(){const r=screen0.apply(this,arguments);M.mode(clock(),isCreative()||!enabled());const v=scr.querySelector('#m94 .ttl .ver');if(v)v.textContent='Version 1.12';return r;};const label=scr.querySelector('#m94 .ttl .ver');if(label)label.textContent='Version 1.12';
})();
