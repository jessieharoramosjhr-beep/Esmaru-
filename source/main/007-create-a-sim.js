/* ===================== CREATE A SIM ===================== */
/* The Sims 4 Create a Sim, adapted for a phone: a live 3D preview you can spin and zoom between body and face,
   and tabs for Body (frame, height, fat, muscle and shape), Face (sculpt by region: head, eyes, brows, nose,
   mouth, jaw, ears), Hair (style, colour, beard), Skin and eyes (tone, freckles, blush, eye colour),
   Outfits (Everyday, Work, Feast, Sleep and Cold, each with top, bottom, shoes, headwear and extras in
   medieval dyes) and Style (walk style and name). Randomize everything or just the tab you are on, and undo.
   You create your settler when a new world starts, change your look at the mirror at home, and in Creative
   mode you can edit any villager. */
const mCASP=new Float32Array(16),mCASV=new Float32Array(16),mCAS=new Float32Array(16);
function holderPlayer(){return{get:()=>playerDNA(),set:d=>{FAM.dna=d},age:()=>FAM.age,name:()=>FAM.me,setName:n=>{FAM.me=n},self:true}}
function holderOf(e){return{get:()=>dnaOf(e),set:d=>{e.v.dna=d;if(d.frame<.5)e.v.sex='f';else e.v.sex='m'},age:()=>e.v.age,name:()=>e.v.name,setName:n=>{e.v.name=n}}}
const casDeep=o=>JSON.parse(JSON.stringify(o));
function openCAS(holder,opts){opts=opts||{};if(document.pointerLockElement)document.exitPointerLock();const src=holder.get();const d=casDeep(src);d.uid='cas'+Date.now();d._v=1;
  Object.assign(CAS,{on:true,holder,opts,draft:d,orig:src,tab:opts.limited?'hair':'body',region:'Head',cat:'everyday',rot:0,focus:'body',undo:[],walk:false,anim:0,t:0,drag:null,name:holder.name()});
  inMenu=true;paused=true;setHud&&setHud(false);let el=$('#cas');if(!el){el=document.createElement('div');el.id='cas';document.body.appendChild(el);casEvents(el)}el.classList.remove('hidden');document.body.classList.add('casOn');casPanel()}


function casChip(lbl,on,attr){return`<button class="cchip${on?' on':''}" ${attr}>${lbl}</button>`}



function casPush(){CAS.undo.push(casDeep(CAS.draft));if(CAS.undo.length>40)CAS.undo.shift()}
function casDirty(){const d=CAS.draft;d._v++;for(const k of[...HU.cache.keys()])if(k.startsWith(d.uid+':')&&!k.startsWith(d.uid+':'+d._v+':')){disposeHumanMesh66(HU.cache.get(k));HU.cache.delete(k)}}
function casRandTab(t){const d=CAS.draft;const sx=d.frame<.5?'f':'m';const R=randomDNA(sx,{});
  if(t==='body'||t==='all'){for(const k of BODY_KEYS)d[k]=R[k];d.baseFat=d.fat;d.baseFit=d.fit}
  if(t==='face'||t==='all')for(const k of FACE_KEYS)d[k]=R[k];
  if(t==='hair'||t==='all'){d.hair=R.hair;d.beard=R.beard}if(t==='skin'||t==='all'){d.skin=R.skin;d.freckles=R.freckles;d.blush=R.blush;d.eye=R.eye}
  if(t==='outfit'||t==='all')d.out=R.out;if(t==='style'||t==='all')d.walk=R.walk}

function casClose(ok){const d=CAS.draft;if(ok){d.uid=CAS.orig.uid||d.uid;d._v=(CAS.orig._v||1)+1;CAS.holder.set(d);if(CAS.name&&CAS.holder.setName&&!CAS.opts.limited){const old=CAS.holder.name();if(CAS.name!==old){if(CAS.holder.self){FAM.me=CAS.name}else CAS.holder.setName(CAS.name)}}
    toast('cas',CAS.opts.intro?'Welcome to the island, '+FAM.me+'.':'Looking good.',2400)}
  for(const k of[...HU.cache.keys()])if(k.startsWith('cas')){disposeHumanMesh66(HU.cache.get(k));HU.cache.delete(k)}
  CAS.on=false;$('#cas').classList.add('hidden');document.body.classList.remove('casOn');if(!IN.on){inMenu=false;paused=false;setHud&&setHud(true)}}
/* ---------- the preview ---------- */

/* ---------- where Create a Sim opens ---------- */
let casNew=false;addEventListener('pointerdown',ev=>{const b=ev.target.closest&&ev.target.closest('[data-a^="new-"],[data-m]');if(b)casNew=true},true);
{startGame=HH.host("startGame",startGame,"startGame#5");
HH.on("startGame:filter",function(r,m,cont,chosen){if(m&&!cont&&casNew){casNew=false;FAM.dna=randomDNA(Math.random()<.5?'f':'m');const go=()=>{if(running&&!inMenu)openCAS(holderPlayer(),{intro:true});else setTimeout(go,500)};setTimeout(go,1500)}return r},{id:"startGame@v101:6338",owner:"lead",order:6338,stage:"startGame#5",direct:3})}
{const _ha=homeActs;homeActs=function(sc){const a=_ha(sc);a.push({x:2.8,z:5.4,label:'Mirror: change your look',fn:()=>openCAS(holderPlayer(),{limited:true})});return a}}
SOC.cas={cat:'Work',n:'Edit in Create a Sim',ic:'',req:()=>isCreative(),run:e=>{closeSocial&&closeSocial();openCAS(holderOf(e),{});return{ok:1,say:''}}};

{const _fl=famLoad;famLoad=function(d){delete FAM.dna;return _fl(d)}}

/* ===================== SERVICE HALLS: services as big as the houses around them ===================== */
/* A service used to be a single counter or well standing in the open, tiny next to the houses. Now each one gets
   a proper building on its own plot, sized like a house: a timber tavern with a hanging sign, a white healers'
   house with a red cross, a stone schoolhouse, a watch tower with battlements, a rose plastered bathhouse for the
   stews, a roofed well house, a market under striped awnings. The plot is reserved, so roads, zones, houses and
   trees keep out of it, the land is levelled for it, and you cannot walk through its walls. You still go in with
   the Enter button, as before. Services already in your town grow into halls where there is room. */
const HALL_CFG={
  well:{W:4,D:4,st:{open:true,H:3},paint:{r:2}},market:{W:6,D:4,st:{open:true,H:3}},bucket:{W:4,D:3,st:{open:true,H:2.6}},
  shrine:{W:4,D:5,st:{wall:'stone_brick',corner:'stone_brick',roof:'slate',sign:[.95,.85,.4],signGlow:1},paint:{}},
  keg:{W:6,D:5,st:{wall:'plaster',top:'plaster',corner:'beam',roof:'thatch',F:2,sign:[.92,.7,.25]},paint:{w:0},chimney:1},
  watch:{W:4,D:4,st:{wall:'stone_brick',corner:'stone_brick',F:2,crenel:true}},
  clinic:{W:6,D:6,st:{wall:'plaster',corner:'beam',roof:'shingle',sign:[.98,.98,.98],cross:1},paint:{w:7,r:0}},
  herbalist:{W:5,D:4,st:{wall:'plaster',corner:'beam',roof:'thatch',sign:[.45,.75,.4]},paint:{w:3}},
  school:{W:5,D:5,st:{wall:'stone_brick',top:'plaster',corner:'stone_brick',roof:'slate',F:2,sign:[.35,.5,.85]}},
  schoolhouse:{W:6,D:6,st:{wall:'stone_brick',top:'plaster',corner:'stone_brick',roof:'slate',F:2,sign:[.35,.5,.85]}},
  trade:{W:6,D:5,st:{wall:'planks',corner:'log',roof:'thatch',sign:[.85,.62,.3]},paint:{}},
  nursery:{W:5,D:5,st:{wall:'plaster',corner:'beam',roof:'thatch',sign:[.95,.6,.75]},paint:{w:1},chimney:1},
  almshouse:{W:6,D:5,st:{wall:'stone_brick',corner:'stone_brick',roof:'slate',sign:[.8,.75,.6]}},
  stews:{W:6,D:6,st:{wall:'plaster',top:'plaster',corner:'beam',roof:'shingle',F:2,sign:[.95,.25,.25],signGlow:1},paint:{w:5,r:0,d:2},chimney:1}};
const HALL={};const SPC=new Int32Array(SX*SZ);const WSOL=new Uint8Array(SX*SY*SZ);let hallBusy=0;
const hallOf=p=>p&&HALL[p.id];
/* ---------- where the hall goes: its front on the road side of the service, its back away from the road ---------- */
function hallPlan(t,gx,gz,rot,selfId){const C=HALL_CFG[t.id];if(!C)return null;const cells=propCells(t,gx,gz,rot);let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const[x,z]of cells){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}
  const road=(x,z)=>x>=0&&z>=0&&x<SX&&z<SZ&&roadG[x+z*SX]>0;let best=null;
  for(const[side,cnt]of[['S',()=>{let n=0;for(let x=x0;x<=x1;x++)if(road(x,z1+1))n++;return n}],['N',()=>{let n=0;for(let x=x0;x<=x1;x++)if(road(x,z0-1))n++;return n}],['E',()=>{let n=0;for(let z=z0;z<=z1;z++)if(road(x1+1,z))n++;return n}],['W',()=>{let n=0;for(let z=z0;z<=z1;z++)if(road(x0-1,z))n++;return n}]]){const n=cnt();if(n&&(!best||n>best[1]))best=[side,n]}
  const side=best?best[0]:'S';const pw=side==='S'||side==='N'?x1-x0+1:z1-z0+1,pd=side==='S'||side==='N'?z1-z0+1:x1-x0+1;
  const own=new Set(cells.map(([x,z])=>x+z*SX));
  const tries=[[C.W,C.D],[C.W-1,C.D],[C.W,C.D-1],[C.W-1,C.D-1],[C.W-2,C.D-1],[C.W-2,C.D-2]].filter(([w,d])=>w>=pw&&d>=pd&&w>=3&&d>=3);
  for(const[W,D]of tries){let bx0,bz0,bw,bd,rot2;
    if(side==='S'){bw=W;bd=D;bx0=Math.round((x0+x1)/2-(W-1)/2);bz0=z1-D+1;rot2=0}else if(side==='N'){bw=W;bd=D;bx0=Math.round((x0+x1)/2-(W-1)/2);bz0=z0;rot2=2}
    else if(side==='E'){bw=D;bd=W;bx0=x1-D+1;bz0=Math.round((z0+z1)/2-(W-1)/2);rot2=1}else{bw=D;bd=W;bx0=x0;bz0=Math.round((z0+z1)/2-(W-1)/2);rot2=3}
    /* the prop must sit inside the plot */
    if(x0<bx0||x1>bx0+bw-1||z0<bz0||z1>bz0+bd-1)continue;let ok=true;
    for(let z=bz0;z<bz0+bd&&ok;z++)for(let x=bx0;x<bx0+bw;x++){if(x<3||z<3||x>=SX-3||z>=SZ-3){ok=false;break}const i=x+z*SX;if(own.has(i))continue;if(roadG[i]||lotAt[i]||(SPC[i]&&SPC[i]!==selfId)){ok=false;break}const g=groundY(x,z);if(g<SEA+1){ok=false;break}
      for(let y=g+1;y<=g+3;y++){const q=pcell.get(IDX(x,y,z));if(q&&q.id!==selfId){ok=false;break}const b=world[IDX(x,y,z)];if(b&&!(b===LOG||b===LEAVES||b===BID.bush)){ok=false;break}}if(!ok)break}
    if(!ok)continue;
    /* the door: a front cell the service itself does not fill */
    const lotLike={x:bx0,z:bz0,W,D,rot:rot2};let du=W>>1;const front=u=>{const c=lw(lotLike,u,D-1);return own.has(c[0]+c[1]*SX)};if(front(du)){for(let k=1;k<W;k++){if(du+k<W&&!front(du+k)){du=du+k;break}if(du-k>=0&&!front(du-k)){du=du-k;break}}}
    return{x:bx0,z:bz0,W,D,bw,bd,rot:rot2,doorU:du,side}}
  return null}
function hallCells(h){const a=[];for(let z=h.z;z<h.z+h.bd;z++)for(let x=h.x;x<h.x+h.bw;x++)a.push([x,z]);return a}
function makeHall(p,quiet){if(!p||!HALL_CFG[p.tid]||HALL[p.id])return null;const plan=hallPlan(p.t,p.x,p.z,p.rot,p.id);if(!plan)return null;const y=p.y-1;
  hallBusy=1;try{/* fell trees and clear bushes on the plot, then level it and ease the land around it */
    for(let k=treeCanopies.length-1;k>=0;k--){const tr=treeCanopies[k];const tx=Math.floor(tr.x),tz=Math.floor(tr.z);if(tx>=plan.x-1&&tx<plan.x+plan.bw+1&&tz>=plan.z-1&&tz<plan.z+plan.bd+1)grdFellTree(k)}
    const cells=hallCells(plan).filter(([x,z])=>!pcell.has(IDX(x,y+1,z)));for(const[x,z]of cells){const g=groundY(x,z);for(let yy=g+1;yy<=g+4;yy++){const b=world[IDX(x,yy,z)];if(b===BID.bush||b===LEAVES)setBlock(x,yy,z,AIR)}}
    padCells(cells,y);shapeAround(hallCells(plan),y,2)}finally{hallBusy=0}
  const h=Object.assign(plan,{y,pid:p.id,tid:p.tid});HALL[p.id]=h;hallMark(h,true);zgDirty=true;ovDirty=true;HS.sig='';
  if(!quiet)toast('hall',svcName(p)+' gets a proper building on its own plot.',2600);return h}
function hallMark(h,on){for(const[x,z]of hallCells(h))SPC[x+z*SX]=on?h.pid:0;
  /* walls you cannot walk through: the plot edge, two blocks high, with a gap for the door */
  const door=lw({x:h.x,z:h.z,W:h.W,D:h.D,rot:h.rot},h.doorU,h.D-1);const C=HALL_CFG[h.tid];const open=C&&C.st.open;
  for(const[x,z]of hallCells(h)){const edge=x===h.x||z===h.z||x===h.x+h.bw-1||z===h.z+h.bd-1;if(!edge)continue;if(open&&!((x===h.x||x===h.x+h.bw-1)&&(z===h.z||z===h.z+h.bd-1)))continue;if(x===door[0]&&z===door[1])continue;
    for(let y=h.y+1;y<=h.y+3;y++)if(y>=0&&y<SY)WSOL[IDX(x,y,z)]=on?1:0}}
function removeHall(pid){const h=HALL[pid];if(!h)return;hallMark(h,false);delete HALL[pid];zgDirty=true;ovDirty=true;HS.sig=''}
/* ---------- the drawing ---------- */
function hallSkins(){const out=[];for(const k in HALL){const h=HALL[k];const C=HALL_CFG[h.tid];if(!C)continue;const p=propById(+k);const lvl=p?(p.slv||0):0;
    const st=Object.assign({},C.st);if(!st.open&&lvl>=1&&!st.crenel)st.F=Math.max(st.F||1,lvl>=2?2:st.F||1);
    out.push({sig:'h'+k+':'+h.x+':'+h.z+':'+h.W+':'+h.D+':'+h.rot+':'+lvl+'|',lot:{id:900000+(+k),x:h.x,z:h.z,W:h.W,D:h.D,rot:h.rot,y:h.y,state:'done',doorU:h.doorU,paint:C.paint&&Object.keys(C.paint).length?C.paint:null},st,d:{cat:'svc',fkey:'svc',dens:0,chimney:C.chimney,h:8}})}return out}
/* ---------- keeping the plot clear ---------- */
{const _bc=buildableCell;buildableCell=function(x,z){if(SPC[x+z*SX])return false;return _bc(x,z)}}
{const _rc=roadCheck;roadCheck=function(a,c,b,type){const r=_rc(a,c,b,type);for(const i of r.cells)if(SPC[i]){r.lots++;break}return r}}
{const _cp=canPlaceProp;canPlaceProp=function(t,x,y,z,rot,ign){const r=_cp(t,x,y,z,rot,ign);if(r)return r;if(t.cat==='Hidden'||t.id==='bpmark')return r;for(const[cx,cz]of propCells(t,x,z,rot)){const s=SPC[cx+cz*SX];if(s)return'Part of a service building'}return null}}
{const _bs=bpSite;bpSite=function(type,rot,cx,cz){const r=_bs(type,rot,cx,cz);if(!r.ok)return r;const d=BP_DEF[type];const[Wr,Dr]=bpDims(d,rot);for(let z=r.z0;z<r.z0+Dr;z++)for(let x=r.x0;x<r.x0+Wr;x++)if(SPC[x+z*SX])return{ok:false,msg:'A service building is here',x0:r.x0,z0:r.z0};return r}}
{const _ts=treeSpot;treeSpot=function(x,z){if(SPC[x+z*SX])return-1;return _ts(x,z)}}
{const _pt=plantTree;plantTree=function(x,z){if(SPC[x+z*SX])return false;return _pt(x,z)}}
{const _ge=grdEditable;grdEditable=function(x,z){if(SPC[x+z*SX]&&!hallBusy)return false;return _ge(x,z)}}
{const _zp=zcPtOK;zcPtOK=function(x,z){if(!_zp(x,z))return false;const X=Math.floor(x),Z=Math.floor(z);return !SPC[X+Z*SX]}}
/* walls you cannot walk through, for you only (villagers come and go) */
let hallWho=null;{const _mb=moveBody;moveBody=function(e,dx,dy,dz,hw,h){hallWho=e;try{return _mb(e,dx,dy,dz,hw,h)}finally{hallWho=null}}}
{const _sa=solidAt;solidAt=function(x,y,z){if(hallWho===P&&!bmOn&&y>=0&&y<SY&&x>=0&&x<SX&&z>=0&&z<SZ&&WSOL[IDX(x,y,z)])return true;return _sa(x,y,z)}}
/* ---------- when services are placed and removed ---------- */
{const _pg=placeGhost;placeGhost=function(){const n0=props.length;const sel=bm.tool==='svc'?bm.propSel:null;const r=_pg();if(sel&&props.length>n0){const p=props[props.length-1];if(p&&p.tid===sel&&!makeHall(p)&&HALL_CFG[sel])toast('hall','No room here for a full building, so the '+svcName(p).toLowerCase()+' stays small. Leave more space behind it to get a hall.',3800)}return r}}
{const _rp=removeProp;removeProp=function(p,refund){if(p&&HALL[p.id])removeHall(p.id);return _rp(p,refund)}}
/* the plot outline while you are placing a service */
{const _dr=drawRoadTool;drawRoadTool=function(a){_dr(a);if(!(bmOn&&bm.tool==='svc'&&bm.ghost&&bm.propSel))return;const t=PROP_TYPES[bm.propSel];if(!HALL_CFG[t.id])return;const g=bm.ghost;const r=ghostOK();const plan=hallPlan(t,g[0],g[1],bm.propRot,-1);
    const col=plan&&r.ok?[.4,.8,1,.28]:[1,.6,.3,.22];const cells=plan?hallCells(plan):propCells(t,g[0],g[1],bm.propRot);for(const[x,z]of cells){const gy=groundY(x,z);quad(a,x+.04,gy+1.06,z+.04,col,.92)}}}
/* older towns: services grow into halls where there is room */
let hallSyncDone=0;function hallSync(){hallSyncDone=1;let n=0;for(const p of props){if(HALL_CFG[p.tid]&&!HALL[p.id]&&!p.lot){if(makeHall(p,true))n++}}if(n)toast('hall',n+' of your services moved into proper buildings.',3200)}
{HH.on("neighbourTick:before",function(dt){if(!hallSyncDone&&running&&town.hall)hallSync();},{id:"neighbourTick@v101:6423",owner:"sol",order:-6423,stage:"neighbourTick#4",direct:1})}
function hallSave(){return Object.values(HALL).map(h=>[h.pid,h.x,h.z,h.W,h.D,h.bw,h.bd,h.rot,h.doorU,h.y,h.tid])}
function hallLoad(d){for(const k of Object.keys(HALL))removeHall(+k);SPC.fill(0);WSOL.fill(0);hallSyncDone=0;if(!d)return;for(const a of d){const[pid,x,z,W,D,bw,bd,rot,doorU,y,tid]=a;const h={pid,x,z,W,D,bw,bd,rot,doorU,y,tid};HALL[pid]=h;hallMark(h,true)}}


EYE_COLS.push([.8,.82,.78]);EYE_NAMES.push('Pale');const PALE={camp:null,captives:[],drumT:0,raidOn:false,warned:-1};function paleDNA(e){if(e.cdna)return e.cdna;const sx=Math.random()<.75?'m':'f';const d=randomDNA(sx);d.cann=1;d.uid=900000+Math.floor(Math.random()*99999);const g=.8+Math.random()*.1;d.skinRGB=[g,g*.985,g*.93];d.fat=0;d.baseFat=0;d.fit=r01(.45,.3);d.height=r01(.55,.3);d.eye=EYE_COLS.length-1;d.blush=0;d.freckles=0;d.walk='stalk';d.hair={style:pick(['long','long','curly','bald','tonsure']),col:pick([0,0,1,9])};d.beard=sx==='m'?pick(['full','short','none']):'none';d.paintC=pick([[.62,.16,.1],[.72,.45,.18],[.12,.1,.1],[.5,.12,.1]]);for(const k of['cheek','jaw'])d[k]=r01(.25,.2);d.eyeSize=r01(.75,.2);d.chin=r01(.6,.3);const rag=pick([2,15,10,1]);const o={top:'bare',topC:rag,sleeves:'short',bottom:'loin',botC:rag,shoes:'bare',shoeC:2,head:Math.random()<.3?'skull':'none',headC:14,belt:Math.random()<.5,apron:false,cloak:Math.random()<.25,accC:pick([2,10,15])};d.out={everyday:o,work:o,feast:o,sleep:o,cold:o};e.cdna=d;return d}
function paleDraw(e,mvf,fadeA,sunF,bl){if(S.people===false||!HU.frame)return false;const dx=e.x-camEx,dz=e.z-camEz;if(dx*dx+dz*dz>(bmOn?55*55:32*32))return false;const d=paleDNA(e);const F=HU.frame;const hunt=e.state==='hunt'||e.sm==='attack'||e.snatch&&e.target;drawHumanMesh(d,30,'everyday',null,e.x,e.y,e.z,e.yaw,e.anim,mvf,performance.now()/1000,{twitch:(d.uid%13)+1,work:hunt&&e.wind>0,wave:false},{vp:mVP,sc:F.sk.sc,lvl:F.sk.lvl,amb:F.amb,sunF,bl,fogNear:F.fogNear,fogFar:F.fogFar,fogCol:F.fogCol,a:fadeA});restoreProgE();return true}
var cannibalDNA = paleDNA, cannibalDraw = paleDraw; /* [SOL v104] aliases so historic wraps keep working */
function drum(){try{tone(62,.35,.35,'sine',-20,.005);setTimeout(()=>tone(55,.3,.25,'sine',-15,.005),260)}catch(_){}}
function paleRaidNight(){return hasEnemies()&&town.pop>=3&&!gentleNow()&&dayCount>=2&&(dayCount%2===0||tribe.agg>.45)}
function paleTick(dt){return directorTick69(dt)}
function snatchTarget(e){let best=null,bs=-1;for(const v of villagers()){if(v.hidden||v.v.captive||v.dead||v.v.inside)continue;const d=Math.hypot(v.x-e.x,v.z-e.z);if(d>26)continue;const lit=litAt(v.x,v.y,v.z);let s=30-d+((v.v.age??30)<13?9:0)+((v.v.age??30)>=60?4:0)-(lit?14:0)-(covered('safety',v.x,v.z)?6:0);if(s>bs){bs=s;best=v}}return best}
function snatchSteer(e,dt){if(!town.hall)return false;if(e.carry){const c=e.carry;if(c.dead){e.carry=null;return false}
const ax=e.x-town.hall.cx,az=e.z-town.hall.cz,l=Math.hypot(ax,az)||1;steer(e,e.x+ax/l*6,e.z+az/l*6,(e.def.speed||1.9)*1.15,dt);const bx=e.x-Math.sin(e.yaw)*.6,bz=e.z-Math.cos(e.yaw)*.6;c.x=bx;c.z=bz;c.y=e.y+.15;c.vx=c.vz=0;c.yaw=e.yaw+Math.PI;if(Math.random()<dt*.6&&Math.hypot(c.x-P.x,c.z-P.z)<20)npcSay(c,pick(['Help! Help me!','Let me go!','No! NO!']),1800);if(typeof paleEscape69==='function'?paleEscape69(e,c):l>48){taken(c);e.carry=null;e.dead=true}return true}
if(!e.target||e.target.dead||e.target.hidden||e.target.v.captive)e.target=snatchTarget(e);const t=e.target;if(!t)return false;const d=Math.hypot(t.x-e.x,t.z-e.z);if(d>2.2){steer(e,t.x,t.z,(e.def.speed||1.9)*1.1,dt);return true}
const guard=villagers().find(g=>g.v.job&&(g.v.job.k==='guard'||g.v.job.k==='constable')&&!g.hidden&&Math.hypot(g.x-t.x,g.z-t.z)<7);const lit=litAt(t.x,t.y,t.z);if(guard&&Math.random()<.6){e.dead=true;burstCol(e.x,e.y+1,e.z,[.8,.8,.75],8,3);toast('saved',guard.v.name+' the '+JOBNAME[guard.v.job.k]+' drove off a snatcher before it reached '+t.v.name+'.',4000);return true}
if(lit&&Math.random()<.5){e.target=null;return true}
grab(e,t);return true}
function grab(e,t){e.carry=t;t._carrier=e;t.v.captive=1;t.v.cur='captive';t.v.act='Being dragged away!';town.fear=Math.min(100,(town.fear||0)+8);sfx.hurt&&sfx.hurt();const kid=(t.v.age??30)<13;const mine=typeof isKid==='function'&&isKid(t);toast('snatch',(mine?'They have taken YOUR child, '+t.v.name+'! ':t.v.name+(kid?', a child,':'')+' has been grabbed by a snatcher! ')+'Stop it before it reaches the trees.',6500);if(typeof emote==='function')for(const o of villagers())if(!o.hidden&&Math.hypot(o.x-t.x,o.z-t.z)<12)emote(o,'',4)}
{const _va=villagerAI;villagerAI=function(e,dt){if(e.v.captive){const c=e._carrier;if(!c||c.dead||c.carry!==e||!ents.includes(c)){releaseCaptive(e)}else{e.dirx=e.dirz=0;e.wantSp=0;return}}return _va(e,dt)}}
function releaseCaptive(c){c.v.captive=0;c.v.cur='idle';c.v.act='Running home';c._carrier=null;addStanding(groupOf(c),1,'saving '+c.v.name,{public:true});addFriend(c,8);bumpFeel&&bumpFeel(c,'warm',30);npcSay(c,'You saved me! Thank you!',3000);crier(c.v.name+' was snatched by the Pale Ones and saved before the trees.')}
function freeCarried(){}
function campSpot(){if(PALE.camp)return PALE.camp;const h=town.hall||{cx:P.x,cz:P.z};for(let k=0;k<60;k++){const a=Math.random()*6.28,r=50+Math.random()*10;const x=Math.floor(h.cx+Math.cos(a)*r),z=Math.floor(h.cz+Math.sin(a)*r);if(x<6||z<6||x>=SX-6||z>=SZ-6)continue;const g=groundY(x,z);if(g<SEA+2)continue;PALE.camp={x,z,y:g+1};break}if(!PALE.camp)PALE.camp={x:Math.floor(h.cx)+40,z:Math.floor(h.cz),y:groundY(Math.floor(h.cx)+40,Math.floor(h.cz))+1};campProps();return PALE.camp}
function campProps(){const c=PALE.camp;if(!c||c.made)return;c.made=1;const put=(id,dx,dz)=>{const x=c.x+dx,z=c.z+dz;const g=groundY(x,z);const t=PROP_TYPES[id];if(!t)return;if(canPlaceProp(t,x,g+1,z,0)===null)addProp(id,x,g+1,z,0,{camp:1})};put('cage',0,0);put('campfire_c',3,1);put('effigy',-3,2);put('effigy',2,-3);put('effigy',-2,-3)}
defP('cage','Bone Cage','Hidden',2,2,2,{block:true,desc:'A cage of lashed bones and sticks. People are kept here.'},[bx(-.85,0,-.85,.12,1.8,.12,K.white),bx(.85,0,-.85,.12,1.8,.12,K.white),bx(-.85,0,.85,.12,1.8,.12,K.white),bx(.85,0,.85,.12,1.8,.12,K.white),bx(0,1.8,0,1.9,.12,1.9,K.woodD),bx(0,0,0,1.9,.1,1.9,K.woodD),bx(-.5,0,-.85,.06,1.8,.06,K.woodD),bx(-.5,0,.85,.06,1.8,.06,K.woodD),bx(-.85,0,-.5,.06,1.8,.06,K.woodD),bx(.85,0,-.5,.06,1.8,.06,K.woodD),bx(-.15,0,-.85,.06,1.8,.06,K.woodD),bx(-.15,0,.85,.06,1.8,.06,K.woodD),bx(-.85,0,-.15,.06,1.8,.06,K.woodD),bx(.85,0,-.15,.06,1.8,.06,K.woodD),bx(.2,0,-.85,.06,1.8,.06,K.woodD),bx(.2,0,.85,.06,1.8,.06,K.woodD),bx(-.85,0,.2,.06,1.8,.06,K.woodD),bx(.85,0,.2,.06,1.8,.06,K.woodD),bx(.55,0,-.85,.06,1.8,.06,K.woodD),bx(.55,0,.85,.06,1.8,.06,K.woodD),bx(-.85,0,.55,.06,1.8,.06,K.woodD),bx(.85,0,.55,.06,1.8,.06,K.woodD),bx(0,1.2,.88,1.6,.08,.08,K.white),bx(0,.6,.88,1.6,.08,.08,K.white)]);PROP_TYPES.cage.parts=PROP_TYPES.cage.parts.map(q=>q.slice());defP('campfire_c','Pale Fire','Hidden',1,1,1,{block:false,light:1,emit:8,desc:'A low fire ringed with bones.'},[bx(0,0,0,.9,.15,.9,K.stoneD||K.stone),bx(0,.15,0,.4,.35,.4,K.flame,1),bx(.35,.05,.2,.2,.08,.08,K.white),bx(-.3,.05,-.25,.2,.08,.08,K.white)]);function taken(c){const v=c.v;const i=ents.indexOf(c);if(i>=0)ents.splice(i,1);const cp=campSpot();PALE.captives.push({v:Object.assign({},v,{captive:0,cur:'idle'}),day:dayCount,x:c.x,z:c.z});const kid=(v.age??30)<13;town.fear=Math.min(100,(town.fear||0)+12);for(const o of villagers()){const fam=o.v.home&&o.v.home===v.home;if(fam){o.v.mood=Math.max(0,(o.v.mood||60)-25);o.v.grief=dayCount}}
toast('taken',v.name+(kid?', a child,':'')+' has been carried into the forest. The Pale Ones keep their captives at a camp to the '+dirTo(cp.x,cp.z)+'. You have three days.',8000);crier(v.name+' was taken by the Pale Ones. '+(kid?'The family is beside themselves.':'Their house stands empty.'));assignHomes();assignJobs()}
function captivesDaily(){} /* 1.10.2: replaced; the working version is at 011-phase-2c-v54-the-face-scan.js:1185 */
function nearCage(){const c=PALE.camp;if(!c||!PALE.captives.length)return false;return Math.hypot(P.x-(c.x+1),P.z-(c.z+1))<3.2}
function freeCaptives(){const c=PALE.camp;const guards=ents.filter(e=>!e.dead&&(e.type==='husk'||e.type==='wanderer')&&Math.hypot(e.x-c.x,e.z-c.z)<12);if(guards.length&&Math.random()<.5){toast('cage','The cage is lashed tight, and the guards have seen you!',3000);for(const g of guards){g.prov=40;g.sm='attack';g.state='hunt'}return}
const names=[];for(const q of PALE.captives){const y=groundY(c.x+2,c.z+2)+1;const e=spawnMob('villager',c.x+2+Math.random(),y,c.z+2+Math.random());initVillager(e,q.v);e.v.captive=0;e.v.cur='idle';addFriend(e,20);bumpFeel&&bumpFeel(e,'warm',50);names.push(e.v.name)}
PALE.captives=[];addStandings({settlers:4,originals:3,crown:1,pale:-4},'rescuing captives from the Pale Ones',{public:true});town.fear=Math.max(0,(town.fear||0)-10);sfx.chime&&sfx.chime();toast('rescue','You cut the bonds. '+names.join(', ')+(names.length>1?' are':' is')+' free! Get back to town before the drums start again.',6000);crier(names.join(' and ')+' came home from the Pale Ones\' camp, alive.');assignHomes();assignJobs()}
{/* HH-TODO: Early return before original call (gate or replacement result) (v101:6453). */ const _af=actionsFor;actionsFor=function(){if(nearCage())return Object.assign([{n:'Free the captives ('+PALE.captives.length+')',ic:'',fn:freeCaptives}],{name:'The bone cage',icon:''});return _af()}}
{const _pt=promptTick;promptTick=function(dt){if(nearCage()&&!inMenu){const c=$('#ctx');if(c){c.classList.remove('hidden');c.innerHTML='<b> The bone cage</b><span>'+PALE.captives.map(q=>q.v.name).join(', ')+' inside · USE to free them</span>'}return}return _pt(dt)}}
let paleDay=0;function paleDaily(){captivesDaily();PALE.raidOn=false}
{HH.on("neighbourTick:before",function(dt){paleTick(dt);freeCarried();if(running&&town.hall&&paleDay!==dayCount){const f=!paleDay;paleDay=dayCount;if(!f)paleDaily()}},{id:"neighbourTick@v101:6456",owner:"sol",order:-6456,stage:"neighbourTick#4",direct:1})}
function paleSave(){return{camp:PALE.camp,captives:PALE.captives,warned:PALE.warned}}
function paleLoad(d){PALE.camp=null;PALE.captives=[];PALE.warned=-1;if(!d)return;PALE.camp=d.camp||null;PALE.captives=d.captives||[];PALE.warned=d.warned??-1}

/* ===================== CONTROLLERS (DualSense and others) AND MOBILE PERFORMANCE ===================== */
/* A DualSense paired to the phone or computer over Bluetooth shows up through the browser's Gamepad API.
   The game reads it every frame and maps it to everything: walking, looking, gathering and placing, talking,
   the town view (pan, rotate, zoom, place at the centre marker), buildings you go inside, every menu and
   panel (move a highlight with the D pad, Cross to press, Circle to go back), Create a Sim and the minigames.
   A bar at the bottom shows what each button does right now, and a full illustrated guide opens the first time
   a controller connects, from the pause menu, or by pressing the touchpad. Hits rumble the controller where the
   browser allows it. Xbox and other standard controllers work too, with A B X Y shown instead.
   For phones: the game now watches its own frame rate and lowers resolution and detail when it struggles,
   draws people in one batch, builds at most two new people per frame, keeps fewer of them in memory on low
   settings, and slows rendering behind menus to save battery. */
/* ---------- performance ---------- */
const DR={scale:1,ema:16,lowT:0,hiT:0,level:0};HU.res=1;HU.lod=30;HU.q=[];HU.builds=0;HU.cap=140;
function perfApply(){const L=DR.level;const q=S.quality;HU.res=q===0?.62:[1,.82,.68][L];HU.lod=q===0?20:[30,24,20][L];HU.cap=q===0?60:[140,100,70][L];DR.scale=q===2?1:[1,.85,.72][L];resize()}
{const _rs=resize;removeEventListener('resize',_rs);
/* one size calculation and at most one canvas reallocation (before, the canvas was resized to full and then shrunk again every time) */
resize=function(){const dpr=window.devicePixelRatio||1;const q=S.quality;const sc=window.HHPhone1202?HHPhone1202.scale(q,dpr):(q===0?.65:q===1?Math.min(dpr,1.5):Math.min(dpr,2));const ds=(DR.scale<1&&S.autoPerf!==false)?DR.scale:1;
  let w=Math.max(2,Math.floor(innerWidth*sc*ds)),h=Math.max(2,Math.floor(innerHeight*sc*ds));const cap=q===2?4.2e6:2.6e6;if(w*h>cap){const f=Math.sqrt(cap/(w*h));w=Math.floor(w*f);h=Math.floor(h*f)}
  if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}rScale=w/innerWidth};
addEventListener('resize',()=>resize())}
function perfTick(dt){if(!running||inMenu||S.autoPerf===false)return;DR.ema=DR.ema*.95+dt*1000*.05;
  if(DR.ema>27&&DR.level<2){DR.lowT+=dt;if(DR.lowT>1.2/* 15 Dec 2026: react within a second and a bit, not 2.5 s of stutter */){DR.level++;DR.lowT=0;perfApply();if(!DR.told){DR.told=1;toast('perf','Lowered detail a little to keep the game smooth. You can turn this off in Settings.',3200)}}}else DR.lowT=Math.max(0,DR.lowT-dt);
  if(DR.ema<17&&DR.level>0){DR.hiT+=dt;if(DR.hiT>8){DR.level--;DR.hiT=0;perfApply()}}else DR.hiT=0}
/* people: queue them during the entity pass, draw them together afterwards */
{const _mf=meshFor;meshFor=function(dn,age,ok,eff){const r0=HU.res;if(CAS.on)HU.res=1.55;let m,key;try{key=huKey(dn,age,ok,eff);m=_mf(dn,age,ok,eff)}finally{HU.res=r0}
  if(HU.cache.get(key)===m){HU.cache.delete(key);HU.cache.set(key,m)}
  while(HU.cache.size>HU.cap){const[k,q]=HU.cache.entries().next().value;if(q===m)break;disposeHumanMesh66(q);HU.cache.delete(k)}return m}}
function huKey(dn,age,ok,eff){return dn.uid+':'+dn._v+':'+ok+':'+ageBucket(age)+':'+Math.round(dn.fat*20)+':'+Math.round(dn.fit*20)+':'+(HU.res||1)+':r101'+(typeof RIG97!=='undefined'?RIG97.cap:'')+(eff?':'+JSON.stringify(eff):'')}/* v106 claudeB: the same key meshFor caches under; without the rig suffix every person looked unbuilt, the build budget ran out and people went undrawn */
/* at most two new people are built per frame; the rest keep the simple look until their turn */
/* people are queued and drawn in one pass: see humanDraw, cannibalDraw and flushHumans in js9p (level of detail and off screen skipping) */
/* lighter people on low settings: fewer rings and segments */
/* (hSph and hTube read HU.res) */
/* battery: behind a still menu, draw only every fourth frame */
let menuFrame=0;function menuSkip(){if(demo94IsSandbox()||!inMenu||CAS.on||IN.on||(typeof MG!=='undefined'&&MG.on)||STW||BG)return false;menuFrame=(menuFrame+1)%4;return menuFrame!==0}
/* too many messages at once: keep the newest three */
{const _t=toast;toast=function(key,text,ms){const r=_t(key,text,ms);const box=$('#toast');if(box&&box.children.length>3){for(let i=0;i<box.children.length-3;i++){const c=box.children[i];c.style.display='none';setTimeout(()=>c.remove(),50)}}return r}}
/* a full phone storage should not crash the save */
function saveErrorText83(e){const kind=e?.name||'Error';return kind==='SecurityError'?'This browser blocked on-device saving. Keep the game open; allow storage for this game or use its hosted version.':kind==='QuotaExceededError'||e?.code===22||e?.code===1014?'The browser storage limit was reached. Your existing worlds and checkpoints have been kept.':'The game could not be saved. Your previous save has been kept.'}
{const _ws=writeSave;writeSave=function(json){try{const r=_ws(json);if(r!==false)window.hhSaveError83=null;return r}catch(e){window.hhSaveError83={kind:e?.name||'Error',message:String(e?.message||e),userText:saveErrorText83(e),at:Date.now()};toast('save',window.hhSaveError83.userText,6500);return false}}}


/* ---------- the controller ---------- */
const PAD={idx:null,on:false,prev:[],focus:null,navT:0,ownMove:false,tvHold:false,tvHov:0,ps:true,guideSeen:false,scrollT:0};
try{PAD.guideSeen=localStorage.getItem('hh_padguide')==='1'}catch(_){}
const PS_NAMES={0:'&#10005;',1:'&#9675;',2:'&#9633;',3:'&#9651;',4:'L1',5:'R1',6:'L2',7:'R2',8:'Create',9:'Options',10:'L3',11:'R3',12:'&#8593;',13:'&#8595;',14:'&#8592;',15:'&#8594;',16:'PS',17:'Touchpad'};
const XB_NAMES={0:'A',1:'B',2:'X',3:'Y',4:'LB',5:'RB',6:'LT',7:'RT',8:'View',9:'Menu',10:'LS',11:'RS',12:'&#8593;',13:'&#8595;',14:'&#8592;',15:'&#8594;',16:'Home',17:'Touchpad'};
const bn=i=>typeof padName71==='function'?padName71(i):(PAD.ps?PS_NAMES:XB_NAMES)[i];
addEventListener('gamepadconnected',e=>{PAD.idx=e.gamepad.index;PAD.on=true;PAD.ps=typeof padLabelsPS71==='function'?padLabelsPS71(e.gamepad):/054c|dualsense|dualshock|playstation/i.test(e.gamepad.id);document.body.classList.add('pad');
  toast('pad',(PAD.ps?'DualSense':'Controller')+' connected. Press the touchpad'+(PAD.ps?'':' (or View)')+' any time to see what every button does.',5000);if(!PAD.guideSeen&&S.padGuideAuto!==false)setTimeout(()=>openPadGuide(true),600)});
addEventListener('gamepaddisconnected',e=>{if(e.gamepad.index===PAD.idx){PAD.on=false;PAD.idx=null;document.body.classList.remove('pad');padFocus(null);toast('pad','Controller disconnected. Reconnect it to keep playing.',3500);if(PAD.ownMove){inp.mx=inp.mz=0;PAD.ownMove=false}}});
function padGet(){} /* 1.10.2: replaced; the working version is at 011-phase-2c-v54-the-face-scan.js:880 */
const dz=(v,d)=>{d=d??(typeof padDeadzone71==='function'?padDeadzone71():.16);return Math.abs(v)<d?0:(v-Math.sign(v)*d)/(1-d)};
function rumble(){} /* 1.10.2: replaced; the working version is at 011-phase-2c-v54-the-face-scan.js:908 */
{const _dp=damagePlayer;damagePlayer=function(n,src,fx,fz){const r=_dp(n,src,fx,fz);if(PAD.on)rumble(Math.min(1,.3+n/20),.4,180);return r}}
/* what the game is showing decides what the buttons do */
function vis(el){if(!el)return false;if(el.classList.contains('hidden'))return false;const r=el.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(el).display!=='none'&&getComputedStyle(el).visibility!=='hidden'}
function padRoot(){const c=$('#cas');if(c&&CAS.on)return c;const st=$('#stw');if(st&&vis(st))return st;const pg=$('#padGuide');if(pg&&vis(pg))return pg;const mg=$('#mg');if(mg&&vis(mg)&&typeof MG!=='undefined'&&MG.on){const card=$('#mgCard');if(card&&vis(card)&&card.querySelector('button'))return card;return'mini'}
  const pie=$('#pie');if(pie&&vis(pie))return pie;const dlg=$('#dlg');if(dlg&&vis(dlg))return dlg;if(scr&&vis(scr)&&scr.querySelector('button,input'))return scr;return null}
function padMode(){const r=padRoot();if(r==='mini')return'mini';if(r)return'menu';if(!running)return'menu';if(IN.on)return'inside';if(bmOn)return'tv';return'walk'}
function focusables(root){return[...root.querySelectorAll('button,input[type=range],input[type=text],.sw,.cchip,[data-tab]')].filter(el=>{if(el.disabled)return false;const r=el.getBoundingClientRect();return r.width>2&&r.height>2&&getComputedStyle(el).visibility!=='hidden'})}
function padFocus(el){if(PAD.focus&&PAD.focus!==el)PAD.focus.classList.remove('padfocus');PAD.focus=el;if(el){PAD.fText=el.textContent;const r=el.closest('#screen,#cas,#stw,#mg,#pie,#dlg,#padGuide');if(r)PAD.fIdx=focusables(r).indexOf(el);el.classList.add('padfocus');el.scrollIntoView&&el.scrollIntoView({block:'nearest',inline:'nearest'})}}
function padNav(root,dx,dy){const F=focusables(root);if(!F.length)return;let cur=PAD.focus&&F.includes(PAD.focus)?PAD.focus:null;if(!cur){padFocus(F.find(f=>f.classList.contains('pri'))||F[0]);return}
  const a=cur.getBoundingClientRect(),ax=a.left+a.width/2,ay=a.top+a.height/2;let best=null,bs=1e9;
  for(const f of F){if(f===cur)continue;const b=f.getBoundingClientRect(),bx2=b.left+b.width/2,by=b.top+b.height/2;const vx=bx2-ax,vy=by-ay;const along=vx*dx+vy*dy;if(along<=4)continue;const side=Math.abs(vx*dy-vy*dx);const sc=along+side*2.2;if(sc<bs){bs=sc;best=f}}
  if(best)padFocus(best)}
function tapEl(el){if(!el)return;const r=el.getBoundingClientRect();const o={bubbles:true,cancelable:true,clientX:r.left+r.width/2,clientY:r.top+r.height/2,pointerId:91,pointerType:'touch',isPrimary:true,button:0};
  if(el.tagName==='INPUT'&&el.type==='text'){el.focus();return}el.dispatchEvent(new PointerEvent('pointerdown',o));el.dispatchEvent(new PointerEvent('pointerup',o));el.dispatchEvent(new MouseEvent('click',o));sfx.ui&&sfx.ui()}
function key(code,up){const ev=new KeyboardEvent(up?'keyup':'keydown',{code,key:code,bubbles:true,cancelable:true});dispatchEvent(ev)}
function padBack(root){const sel='[data-a=close],[data-a=back],[data-cancel],[data-x],#inLeave,[data-a=resume],.dlgClose';const b=root&&root!=='mini'&&[...root.querySelectorAll(sel)].find(vis);if(b){tapEl(b);return}
  if(root&&root.id==='padGuide'){closePadGuide();return}if(root&&root.id==='pie'){root.classList.add('hidden');inMenu=false;return}if(root&&root.id==='dlg'&&typeof closeDlg==='function'){closeDlg();return}if(typeof closePanel==='function'&&scr&&vis(scr))closePanel()}
function padTabs(root,dir){const T=[...root.querySelectorAll('.tabs button,.castabs button,[data-tab]')].filter(vis);if(!T.length)return;let i=T.findIndex(t=>t.classList.contains('on'));i=(i+dir+T.length)%T.length;tapEl(T[i])}
function padTick(dt){const g=padGet();if(!g)return;const B=g.buttons.map(b=>b.pressed||b.value>.5),A=g.axes;const pr=i=>B[i]&&!PAD.prev[i],rl=i=>!B[i]&&PAD.prev[i];
  const lx=dz(A[0]||0),ly=dz(A[1]||0),rx=dz(A[2]||0),ry=dz(A[3]||0);const mode=padMode();const any=B.some(x=>x)||lx||ly||rx||ry;if(any&&!document.body.classList.contains('pad'))document.body.classList.add('pad');
  const rdw=mode==='walk';if(pr(17)){/* v113 claudeA: the touchpad opens and closes the map; Town View and the guide are buttons inside it */if(typeof MAP113!=='undefined'&&MAP113.open)bbMapClose113();else if(mode==='walk'&&bbMapOK113())bbMapOpen113();else if(rdw)toggleTV();else openPadGuide();PAD.prev=B;return}
  if(any){wakeOn();padReticle()}else if(bmOn!==PAD.lastBm){PAD.lastBm=bmOn;padReticle()}
  if(pr(9))PAD.optT=0;if(B[9]&&PAD.optT!=null){PAD.optT+=dt;if(PAD.optT>.8){PAD.optT=null;if(rdw)toggleTV();else openPadGuide();PAD.prev=B;return}}const optTap=rl(9)&&PAD.optT!=null;if(rl(9))PAD.optT=null;
  if(PAD.r2hold&&(!B[7]||mode!=='walk')){inp.mine=false;PAD.r2hold=false;PAD.r2t=null}if(mode!=='walk')PAD.r2t=null;
  if(PAD.l2&&(!B[6]||mode!=='walk')){inp.keyUse=false;PAD.l2=false}if(!B[PAD.jumpB??0]&&PAD.jumpHeld){inp.jump=false;PAD.jumpHeld=false}
  /* left stick drives movement everywhere outside menus */
  if(mode==='walk'||mode==='inside'||mode==='tv'){if(lx||ly){inp.mx=lx;inp.mz=-ly;PAD.ownMove=true}else if(PAD.ownMove){inp.mx=inp.mz=0;PAD.ownMove=false}}else if(PAD.ownMove){inp.mx=inp.mz=0;PAD.ownMove=false}
  if(mode==='menu'||mode==='mini'){const root=padRoot();
    if(mode==='mini'){const map={0:['Space','Digit1'],1:['Digit2'],2:['Digit3'],3:['Digit4'],14:['ArrowLeft'],15:['ArrowRight']};for(const k in map){if(pr(+k))for(const c of map[k])key(c);if(rl(+k))for(const c of map[k])key(c,true)}
      if(lx<-.5&&!PAD.lxl){PAD.lxl=1;key('ArrowLeft')}else if(lx>=-.5&&PAD.lxl){PAD.lxl=0;key('ArrowLeft',true)}if(lx>.5&&!PAD.lxr){PAD.lxr=1;key('ArrowRight')}else if(lx<=.5&&PAD.lxr){PAD.lxr=0;key('ArrowRight',true)}
      if(optTap){const q=$('#mgQuit');q&&tapEl(q)}}
    else if(root&&root!=='mini'&&(root.id==='dlg'||root.id==='pie')&&Math.hypot(lx,ly)>.6&&(PAD.away=(PAD.away||0)+dt)>.18){PAD.away=0;padFocus(null);if(root.id==='dlg')closeDlg();else{root.classList.add('hidden');inMenu=false}}
    else if(root&&root!=='mini'){PAD.navT-=dt;const light=root.id==='dlg'||root.id==='pie';if(!light||Math.hypot(lx,ly)<.3)PAD.away=0;let nx=0,ny=0;const sy=light?0:ly,sx=light?0:lx;if(B[12]||sy<-.55)ny=-1;else if(B[13]||sy>.55)ny=1;if(B[14]||sx<-.55)nx=-1;else if(B[15]||sx>.55)nx=1;
      if(PAD.focus&&!root.contains(PAD.focus)){const F=focusables(root);const t=PAD.fText;const m=F.find(x=>x.textContent===t)||F[Math.min(PAD.fIdx||0,F.length-1)];padFocus(m||null)}
      const f=PAD.focus;if(f&&f.type==='range'&&nx){if(PAD.navT<=0){f.value=Math.max(+f.min,Math.min(+f.max,+f.value+nx*4));f.dispatchEvent(new Event('input',{bubbles:true}));PAD.navT=.06}}
      else if((nx||ny)&&PAD.navT<=0){padNav(root,nx,ny);PAD.navT=(PAD.dirHeld?.13:.32);PAD.dirHeld=1}else if(!nx&&!ny){PAD.dirHeld=0;PAD.navT=0}
      if(!PAD.focus){const F=focusables(root);if(F.length&&(nx||ny||pr(0)))padFocus(F.find(x=>x.classList.contains('pri'))||F[0]);else if(!F.length&&pr(0)&&root.id==='dlg')dlgTap()}
      else if(pr(0))tapEl(PAD.focus);
      if(pr(1))padBack(root);if(pr(4))padTabs(root,-1);if(pr(5))padTabs(root,1);
      if(ry){const sc=root.querySelector('.casbody,.panel,.stwbox')||root;sc.scrollTop+=ry*dt*700}
      if(CAS.on){if(rx)CAS.rot+=rx*dt*2.4;if(pr(3))CAS.focus=CAS.focus==='face'?'body':'face',casPanel()}}
    else if(!running){/* title screen with no buttons focusable yet */}
    PAD.prev=B;padHints(mode);return}
  if(document.querySelector('.padfocus'))padFocus(null);
  if(rdw){padWalkRD(B,pr,rl,lx,ly,rx,ry,dt);if(optTap)openPause()}
  else if(mode==='inside'){if(pr(2)){const a=$('#inA');if(a&&vis(a))tapEl(a)}if(pr(1)){const l=$('#inLeave');if(l)tapEl(l)}if(pr(3))openBag();if(pr(14)){if(IN.sc?.kind==='home')homeLedger65();else openServices66()}if(pr(13))openPurpose66();if(optTap)openPause()}
  else if(mode==='tv'){padTV(B,pr,rl,lx,ly,rx,ry,dt,g);if(optTap)openPause()}
  PAD.prev=B;padHints(mode)}
/* ---------- the hint bar ---------- */
function padHints(mode){let el=$('#padHints');if(!el){el=document.createElement('div');el.id='padHints';document.body.appendChild(el)}if(!PAD.on||S.padHints===false){if(el.innerHTML)el.innerHTML='';el.dataset.h='';return}
  const H={walk:rdHints(),inside:[[0,'Use'],[1,'Leave'],[14,IN.sc?.kind==='home'?'Household':'Local life'],[13,'Our future'],[3,'Bag'],[9,'Pause']],
    tv:bm&&bm.tool==='doze'?[[0,'Pick, again to clear'],[1,'Cancel'],[2,'Leave bulldozer'],[3,'Filter (hold: menu)'],[6,'Zoom'],[14,'Filters'],[4,'Tools']]:[[0,'Select / place'],[1,'Cancel'],[2,'Bulldoze'],[3,'Brush (hold: menu)'],[14,'Choices'],[4,'Tools'],[7,'Zoom'],[8,'Walk']],menu:[[12,'Move'],[0,'Press'],[1,'Back'],[4,'Tabs'],[17,'Guide']],mini:[[0,'Action'],[14,'Left'],[15,'Right'],[9,'Stop']]}[mode]||[];
  const h=H.map(([i,t])=>`<span><b>${typeof i==='number'?bn(i):i}</b>${t}</span>`).join('');if(el.dataset.h!==h){el.dataset.h=h;el.innerHTML=h}}
/* ---------- the guide ---------- */
function padSVG(){const L=(x,y,t,a)=>`<text x="${x}" y="${y}" text-anchor="${a||'middle'}">${t}</text>`;const ps=PAD.ps;
  return`<svg viewBox="0 0 520 290" class="padsvg" role="img" aria-label="Controller layout"><path d="M120 70 Q260 40 400 70 Q470 85 492 170 Q505 245 455 262 Q420 272 392 230 L360 188 Q260 205 160 188 L128 230 Q100 272 65 262 Q15 245 28 170 Q50 85 120 70Z" fill="#f4f1ec" stroke="#3a2a14" stroke-width="4"/>
  <rect x="200" y="78" width="120" height="52" rx="12" fill="#e2ddd5" stroke="#3a2a14" stroke-width="2"/>${L(260,110,ps?'Touchpad':'View / Menu')}
  <rect x="96" y="44" width="70" height="20" rx="8" fill="#ccc6bc" stroke="#3a2a14" stroke-width="2"/><rect x="354" y="44" width="70" height="20" rx="8" fill="#ccc6bc" stroke="#3a2a14" stroke-width="2"/>${L(131,58,bn(4)+' / '+bn(6))}${L(389,58,bn(5)+' / '+bn(7))}
  <g transform="translate(118,122)"><rect x="-10" y="-30" width="20" height="60" rx="4" fill="#555"/><rect x="-30" y="-10" width="60" height="20" rx="4" fill="#555"/></g>${L(118,170,'D pad')}
  <g font-size="20" font-weight="800"><circle cx="402" cy="96" r="14" fill="#fff" stroke="#3a2a14" stroke-width="2"/>${L(402,103,bn(3))}<circle cx="372" cy="124" r="14" fill="#fff" stroke="#3a2a14" stroke-width="2"/>${L(372,131,bn(2))}<circle cx="432" cy="124" r="14" fill="#fff" stroke="#3a2a14" stroke-width="2"/>${L(432,131,bn(1))}<circle cx="402" cy="152" r="14" fill="#fff" stroke="#3a2a14" stroke-width="2"/>${L(402,159,bn(0))}</g>
  <circle cx="190" cy="178" r="24" fill="#444"/><circle cx="330" cy="178" r="24" fill="#444"/>${L(190,222,'Left stick ('+bn(10)+')')}${L(330,222,'Right stick ('+bn(11)+')')}
  <rect x="168" y="82" width="22" height="12" rx="4" fill="#888"/><rect x="330" y="82" width="22" height="12" rx="4" fill="#888"/>${L(179,76,bn(8))}${L(341,76,bn(9))}</svg>`}
function openPadGuide(first){let el=$('#padGuide');if(!el){el=document.createElement('div');el.id='padGuide';document.body.appendChild(el);el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.pgx)closePadGuide();else if(b.dataset.pgt){PAD.pgt=b.dataset.pgt;openPadGuide()}})}
  const T=PAD.pgt||'connect';PAD.wasMenu=PAD.wasMenu??inMenu;inMenu=true;paused=true;const row=(i,t)=>`<div class="pgr"><b>${typeof i==='number'?bn(i):i}</b><span>${t}</span></div>`;
  const tabs=[['connect','Connecting'],['walk','Walking'],['fight','Fighting'],['town','Town view'],['inside','Inside & talking'],['menus','Menus'],['mini','Minigames'],['tips','Tips']];
  const body={connect:`<h3>Pair your DualSense over Bluetooth</h3><ol><li>Turn the controller off. Hold <b>Create</b> (the small button left of the touchpad) and the <b>PS</b> button together for about three seconds, until the light bar blinks quickly. That is pairing mode.</li><li>On your phone or computer open <b>Settings, Bluetooth</b> and tap <b>DualSense Wireless Controller</b> when it appears. The light bar stays lit when it is paired.</li><li>Come back to Esmaru: Those Who Come Home and press any button (Cross is best). A message says the controller is connected, and this guide's button names switch to ${PAD.ps?'PlayStation symbols':'your controller\'s letters'}.</li><li>To go back to touch, just touch the screen. Both work at the same time.</li></ol>
    <p class="small">Works in Chrome, Edge and Samsung Internet on Android, Chrome and Edge on computers, and Safari on iPhone and iPad (iOS 16 or newer). Rumble works where the browser allows it (Chrome on Android and computers). Browsers cannot change the light bar colour or the adaptive triggers, so those stay at their defaults. Xbox and most other controllers work the same way, with A B X Y instead of ${bn(0)} ${bn(1)} ${bn(2)} ${bn(3)}.</p>
    <p class="small">If the controller connects but nothing happens: press a button once while the game is open (browsers only share a controller after a button press), make sure only one controller is paired, and if needed turn it off and on again.</p>`,
   fight:rdGuideFight(row),
   walk:rdGuideWalk(row),
   town:`<h3>Town view, laid out like Cities: Skylines on PS4</h3><p class="small">A gold marker sits in the middle of the screen. You move the camera and the marker stays put, just like the console Skylines. Everything you press happens where the marker points.</p>
    <h3>Camera</h3>${row('Left stick','Move the camera over the town.')}${row('Right stick','Left and right turn the camera, up and down tilt it.')}${row(6,'Zoom out (press harder to go faster).')}${row(7,'Zoom in.')}${row(10,'Click the left stick to pause or restart time.')}${row(11,'Click the right stick for a tip about the tool you have.')}
    <h3>Tools and choices</h3>${row(bn(14)+' '+bn(15),'Switch options for the selected tool: road type, zone type, service, brush, or view.')}${row(bn(4)+' / '+bn(5),'Cycle building tools, including those under More: Look, Roads, Zones, Land, Wards, Services, Build, Bulldoze, Views.')}${row(bn(12)+' '+bn(13),'Fine adjust: road Build or Upgrade, zone brush size, rotate a building, building level in Build.')}${row(3,'Tap to change the brush: straight or curved roads, zone brush, fill or box, rotate a service, bulldozer filter.')}${row('Hold '+bn(3),'Radial menu: Info views, Budget, Town, Wards, Undo, Walk. Aim with a stick, let go to pick.')}
    <h3>Doing things</h3>${row(0,'Select or place at the marker.')}${row(1,'Cancel what you are doing. Press again to step back to the Look tool.')}${row(2,'Bulldoze. Opens the bulldozer set for what you were doing (roads clear roads, zones clear zoning, services clear buildings). Press again to go back.')}${row(8,'Back to walking.')}${row(9,'Pause menu and saving (hold it for this guide).')}
    <h3>Roads, step by step</h3><ol><li>${bn(4)}/${bn(5)} to Roads, ${bn(14)}/${bn(15)} to pick the road type.</li><li>Point the marker at the start and press ${bn(0)}.</li><li>Move the camera to the end and press ${bn(0)} again. The road is built and the next one starts from there, so keep pressing ${bn(0)} to chain a street.</li><li>Tap ${bn(3)} for curves: ${bn(0)} the start, ${bn(0)} where it bends, ${bn(0)} the end.</li><li>${bn(1)} finishes the street. ${bn(12)} switches to Upgrade, then ${bn(0)} on a road turns it into the type you picked.</li></ol>
    <h3>Zoning</h3><ol><li>Pick Zones, then ${bn(14)}/${bn(15)} for Homes, Market, Workshops and the rest.</li><li>Hold ${bn(0)} and move the camera to paint cells along the road. ${bn(12)}/${bn(13)} changes the brush size.</li><li>Tap ${bn(3)} for Fill (one press zones the whole block) or Box (hold ${bn(0)} and drag a rectangle).</li><li>To remove zoning, pick Unzone with ${bn(5)}, or press ${bn(2)} and the bulldozer clears zoning.</li></ol>
    <h3>Bulldozing</h3><ol><li>Press ${bn(2)} from any tool. Whatever the marker points at glows red.</li><li>Press ${bn(0)} to pick it, then ${bn(0)} again on the same thing to clear it. Or hold ${bn(0)} and drag to clear a whole area.</li><li>Tap ${bn(3)} or use ${bn(14)}/${bn(15)} to choose what it clears: Everything, Roads, Buildings, Zoning or My blocks.</li><li>Made a mistake? Hold ${bn(3)} and pick Undo. Grown houses cannot come back, everything else can.</li></ol>
    <h3>Services and building</h3><ol><li>Services: ${bn(14)}/${bn(15)} picks the building, the ghost follows the marker, ${bn(12)}/${bn(13)} or a tap of ${bn(3)} rotates it, ${bn(0)} builds it when it is green.</li><li>Build tool: ${bn(14)}/${bn(15)} for Plans, Wall, Room, Floor, Roof, Door, Window, Furnish. Hold ${bn(0)} and drag for walls, rooms and floors. ${bn(12)}/${bn(13)} changes the level you build on.</li></ol>`,
   inside:`<h3>Inside buildings and talking</h3>${row('Left stick','Walk around the room.')}${row(bn(0)+' or '+bn(2),'Talk to someone, read a notice or use what is nearby (the button at the bottom shows what).')}${row(1,'Leave the building.')}${row(3,'Bag.')}<h3>Conversations and the action wheel</h3>${row('D pad or left stick','Move the highlight between answers or actions.')}${row(0,'Choose.')}${row(1,'Close or go back.')}<p class="small">Outside, tap D-pad up to holster. Hold ${bn(6)} to focus on a neighbour, then ${bn(3)} to talk. ${bn(1)} crouches while walking and goes Back or Leave in a conversation. Separate conversations build familiarity; dates lead to dialogue choices.</p>`,
   menus:`<h3>Every menu and panel</h3>${row('D pad or left stick','Move the gold highlight to a button, chip, swatch or slider.')}${row(0,'Press the highlighted button.')}${row(1,'Back or close.')}${row(bn(4)+' / '+bn(5),'Previous / next tab (Town panel, Bag, Create a Sim).')}${row('Right stick','Scroll long panels.')}${row(bn(14)+' '+bn(15),'On a slider: lower or raise it.')}<h3>Create a Sim</h3>${row('Right stick','Spin your character.')}${row(3,'Switch between body and face close up.')}${row(0,'Choose highlighted option, swatch or button. Use '+bn(4)+' / '+bn(5)+' for the tabs.')}`,
   mini:`<h3>Minigames (work shifts)</h3>${row(0,'The main action: pour, catch, strike, dig, tap in time.')}${row(bn(14)+' '+bn(15)+' / left stick','Move left and right (catching games).')}${row(bn(0)+' '+bn(1)+' '+bn(2)+' '+bn(3),'In serving games, the four shelf items from left to right.')}${row(9,'Stop the shift.')}<h3>The stews</h3><p class="small">The hostess shift and the evening banter use the highlight: D pad to pick a button or an answer, ${bn(0)} to choose.</p>`,
   tips:`<h3>Good to know</h3><ul><li>The bar along the bottom always shows what the buttons do right now.</li><li>Hits from the Pale and from wolves make the controller rumble (where your browser supports it).</li><li>Turn the look speed up or down with the Sensitivity setting in Settings.</li><li>Touch still works while a controller is connected, so you can tap a menu if it is quicker.</li><li>Hold Options for a second (or press the touchpad) to open this guide again. It is also in the pause menu and in Settings.</li><li>Playing on a phone in a clip or on a stand: the screen stays awake while you use the controller, the touch buttons hide themselves, and the hints move out of the way. Touch the screen and the touch buttons come back.</li><li>Building feels slow? Zoom out with ${bn(6)} so the camera moves further with each push of the stick.</li></ul>`}[T];
  el.innerHTML=`<div class="pgbox"><div class="pgtop"><b> Controller guide</b><button data-pgx="1">${first?'Got it':'Close'}</button></div>${padSVG()}<div class="pgtabs">${tabs.map(([k,l])=>`<button data-pgt="${k}" class="${T===k?'on':''}">${l}</button>`).join('')}</div><div class="pgbody">${body}</div></div>`;el.classList.remove('hidden')}
function closePadGuide(){const el=$('#padGuide');if(el)el.classList.add('hidden');PAD.guideSeen=true;try{localStorage.setItem('hh_padguide','1')}catch(_){}if(!PAD.wasMenu){inMenu=false;paused=false}PAD.wasMenu=undefined;padFocus(null)}
/* a way in from the pause menu and settings */
{openPause=HH.host("openPause",openPause,"openPause#6");
HH.on("openPause:filter",function(r){const p=scr&&scr.querySelector('.panel');if(p&&!p.querySelector('[data-padguide]')){const b=document.createElement('button');b.className='btn sm';b.dataset.padguide='1';b.innerHTML=' Controller guide';p.appendChild(b)}return r},{id:"openPause@v101:6608",owner:"codex",order:6608,stage:"openPause#6",direct:0})}
addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-padguide]');if(!b)return;e.preventDefault();e.stopPropagation();openPadGuide()},true);

if(S.autoPerf===undefined)S.autoPerf=true;
{const _pa=perfApply;perfApply=function(){if(S.autoPerf===false)DR.level=0;_pa()}}
{const _a=applySettings;applySettings=function(){_a();perfApply()}}
/* touching the screen brings the touch controls back; the controller hides them again */
addEventListener('pointerdown',e=>{if(e.isTrusted&&e.pointerType==='touch'&&document.body.classList.contains('pad')){document.body.classList.remove('pad');padFocus(null)}},true);
setTimeout(()=>{try{perfApply()}catch(_){}},0);

function disposeHumanMesh66(m){if(!m)return;gl.deleteBuffer(m.buf);if(m.armBuf63&&m.armBuf63!==m.buf)gl.deleteBuffer(m.armBuf63)}

/* ===================== BULLDOZER AND CITIES: SKYLINES STYLE CONTROLLER BUILDING ===================== */
/* One bulldozer for everything, like the red button in Skylines. It sits in the town view tool bar and as a red
   Bulldoze chip at the front of the Roads, Zones, Services, Build, Landscape and Wards options, so it is one tap
   away whatever you are doing. Tap a thing to light it up red, tap it again (or press Bulldoze) to clear it.
   Drag a box to clear an area. Filters: Everything, Roads, Buildings, Zoning, My blocks. Undo works for roads,
   zoning, services and blocks. Grown houses come down for good, like in Skylines. */
const DZ={pend:null,f:'all',back:null,hovKey:'',prev:null,ask:true};
const DZ_F=[['all','Everything'],['road','Roads'],['bld','Buildings'],['zone','Zoning'],['block','My blocks']];
const DZ_CTX={road:'road',zone:'zone',svc:'bld',build:'all',land:'all',ward:'all'};
function dzRect(a,b){return rectCells(a,b)}
function dozeSel(r,tap){const f=DZ.f;const S={segs:[],legacy:[],lots:[],props:[],zones:[],blocks:[],r};const inR=(x,z)=>x>=r.x0&&x<=r.x1&&z>=r.z0&&z<=r.z1;
  if(f==='all'||f==='bld'){for(const l of lots){if(lotCells(l).some(([x,z])=>inR(x,z)))S.lots.push(l)}
    for(const p of props){if(p.fixed||p.t.fixed)continue;if(p.lot&&S.lots.some(l=>l.id===p.lot))continue;let hit=false;const h=HALL[p.id];
      if(h)hit=!(h.x+h.bw-1<r.x0||h.x>r.x1||h.z+h.bd-1<r.z0||h.z>r.z1);else for(const[x,z]of propCells(p.t,p.x,p.z,p.rot))if(inR(x,z)){hit=true;break}
      if(hit)S.props.push(p)}
    if(tap){if(S.props.length){const h=S.props.find(p=>HALL[p.id]);S.props=[h||S.props[0]];S.lots=[]}else if(S.lots.length>1)S.lots.length=1}}
  if((f==='all'||f==='road')&&!(tap&&(S.lots.length||S.props.length))){const rr=tap?{x0:r.x0-1,x1:r.x1+1,z0:r.z0-1,z1:r.z1+1}:r;let segs=segsInRect(rr);
    if(tap&&segs.length>1){const cx=r.x0+.5,cz=r.z0+.5;let best=null,bd=1e9;for(const s of segs)for(const[x,z]of segPoly(s,16)){const d=(x-cx)**2+(z-cz)**2;if(d<bd){bd=d;best=s}}segs=[best]}
    S.segs=segs;S.legacy=r.c.filter(([x,z])=>roadG[x+z*SX]&&!roadT[x+z*SX])}
  if(f==='zone'){if(zgDirty)computeZoneGrid();const seen=new Set();for(const[x,z]of r.c){const i=x+z*SX;const k=ZC.own[i];if(k>=0&&ZC.cells[k]){for(const j of ZC.cells[k].w)if(zone[j]&&!lotAt[j]&&!seen.has(j)){seen.add(j);S.zones.push(j)}}else if(zone[i]&&!lotAt[i]&&!seen.has(i)){seen.add(i);S.zones.push(i)}}}
  if(f==='block'||(f==='all'&&(!tap||!(S.lots.length||S.props.length||S.segs.length)))){for(const[x,z]of r.c){const i=x+z*SX;if(lotAt[i]||SPC[i])continue;const g=groundY(x,z);
      for(let y=g+1;y<=Math.min(SY-2,g+24);y++){const o=world[IDX(x,y,z)];if(o&&!NATURAL.has(o)&&!pcell.get(IDX(x,y,z)))S.blocks.push([x,y,z])}}}
  S.n=S.segs.length+S.legacy.length+S.lots.length+S.props.length+S.zones.length+S.blocks.length;
  S.key=[S.segs.map(s=>s.id).join(','),S.lots.map(l=>l.id).join(','),S.props.map(p=>p.id).join(','),S.zones.length,S.blocks.length,r.x0,r.z0,r.x1,r.z1].join('|');return S}
function dozeName(S){const out=[];const pl=(n,a,b)=>n+' '+(n>1?b:a);
  if(S.segs.length)out.push(S.segs.length===1?('the '+(RT[S.segs[0].t]?RT[S.segs[0].t].n:'road')):pl(S.segs.length,'road piece','road pieces'));if(S.legacy.length)out.push(pl(S.legacy.length,'path tile','path tiles'));
  if(S.lots.length)out.push(S.lots.length===1?(S.lots[0].name||'a house'):pl(S.lots.length,'house','houses'));
  if(S.props.length)out.push(S.props.length===1?('the '+(S.props[0].t.label||'building')):pl(S.props.length,'building','buildings'));
  if(S.zones.length)out.push(pl(S.zones.length,'zoned tile','zoned tiles'));if(S.blocks.length)out.push(pl(S.blocks.length,'block','blocks'));
  if(!out.length)return'nothing';return out.length===1?out[0]:out.slice(0,-1).join(', ')+' and '+out[out.length-1]}
function dozeCells(S,hov){const c=[];const y1=(x,z)=>groundY(x,z)+(roadG[x+z*SX]?1.22:1.08);const add=(x,z)=>c.push([x,y1(x,z),z]);
  for(const s of S.segs){const w=(RT[s.t]?RT[s.t].w:2)/2+.4;const seen=new Set();for(const[px,pz]of segPoly(s,48)){for(let dz=-2;dz<=2;dz++)for(let dx=-2;dx<=2;dx++){const x=Math.floor(px+dx),z=Math.floor(pz+dz);if(Math.hypot(x+.5-px,z+.5-pz)>w)continue;const k=x+z*SX;if(!seen.has(k)){seen.add(k);add(x,z)}}}}
  for(const[x,z]of S.legacy)add(x,z);
  const ring=(x0,z0,x1,z1)=>{for(let z=z0-1;z<=z1+1;z++)for(let x=x0-1;x<=x1+1;x++)add(x,z)};
  for(const l of S.lots){let x0=1e9,x1=-1,z0=1e9,z1=-1;for(const[x,z]of lotCells(l)){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}ring(x0,z0,x1,z1)}
  for(const p of S.props){const h=HALL[p.id];if(h)ring(h.x,h.z,h.x+h.bw-1,h.z+h.bd-1);else for(const[x,z]of propCells(p.t,p.x,p.z,p.rot))add(x,z)}
  for(const i of S.zones)add(i%SX,(i/SX)|0);const bs=new Set();for(const[x,y,z]of S.blocks){const k=x+z*SX;if(!bs.has(k)){bs.add(k);c.push([x,y+1.06,z])}}
  if(c.length>2400)c.length=2400;return c}
function dozeShow(S,hov){DZ.prev=S&&S.n?{cells:dozeCells(S,hov),col:hov?[1,.35,.25,.28]:[1,.18,.12,.55]}:null}
function dozeSelect(r,tap){const S=dozeSel(r,tap);if(!S.n){DZ.pend=null;dozeShow(null);refreshConfirm();toast('doz',DZ.f==='zone'?'No zoning there.':DZ.f==='road'?'No road there.':'Nothing to bulldoze there.',1600);return}
  if(DZ.pend&&DZ.pend.key===S.key||!DZ.ask){dozeRun(S);return}
  DZ.pend=S;dozeShow(S);refreshConfirm();setInfo('Bulldoze '+dozeName(S)+'? Press A again to clear it.',true);if(PAD.on)rumble(.15,.3,60)}
function dozeRun(S){if(!S||!S.n)return;txBegin();const oldZ=zone.slice();let refund=0;
  if(S.segs.length||S.legacy.length){tx.net=netClone();if(S.segs.length)removeSegs(S.segs);for(const[x,z]of S.legacy){const i=x+z*SX;tx.roads.push([i,roadG[i]]);txSet(x,groundY(x,z),z,GRASS);roadG[i]=0}rasterNet();markRoadChunks();zgDirty=true}
  for(const l of S.lots){if(!lots.includes(l))continue;let x0=1e9,x1=-1,z0=1e9,z1=-1;const rc=lotCells(l);for(const[x,z]of rc){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}
    demolishLot(l);for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){const f=world[IDX(x,l.y,z)];if(f===BID.wfloor||f===BID.tfloor||f===BID.cpath)setBlock(x,l.y,z,GRASS)}}
  for(const p of S.props){if(!props.includes(p))continue;tx.removed.push({tid:p.tid,x:p.x,y:p.y,z:p.z,rot:p.rot,lot:p.lot});if(!isCreative()&&p.t.coin){const c=Math.floor(p.t.coin*.5);town.coin+=c;refund+=c}removeProp(p,true)}
  if(S.zones.length)paintZone(S.zones.map(i=>[i%SX,(i/SX)|0]),0);
  for(const[x,y,z]of S.blocks)txSet(x,y,z,AIR);
  const dropped=S.segs.length?dropOrphanZones():0;for(let i=0;i<zone.length;i++)if(oldZ[i]!==zone[i])tx.zones.push([i,oldZ[i]]);
  txEnd('bulldoze');HS.sig='';ovDirty=true;zgDirty=true;town.anaVer=-1;try{computeLandValue()}catch(_){}
  sfx.brk(S.blocks.length&&!S.lots.length?BID.planks:BID.dirt);if(PAD.on)rumble(.7,.5,220);
  toast('doz','Bulldozed '+dozeName(S)+(dropped?', with the zoning beside it':'')+(refund?'. Got back '+refund+' coins':'')+'.',2600);DZ.pend=null;dozeShow(null);refreshConfirm();setInfo('')}
/* the tool itself */
{const _rt=renderTools;renderTools=function(){TOOLHINT.doze='Bulldoze: press A on something to light it up red, A again to clear it. Y changes what it clears.';if(!TOOLS.some(t=>t[0]==='doze')){const i=TOOLS.findIndex(t=>t[0]==='build');TOOLS.splice(i+1,0,['doze',' Bulldoze'])}_rt();const b=[...document.querySelectorAll('#tvTools .tool')].find(x=>/Bulldoze/.test(x.textContent));if(b)b.classList.add('doztool')}}
function dozeEnter(from){DZ.back=from&&from!=='doze'&&from!=='look'?from:DZ.back;DZ.f=DZ_CTX[from]||DZ.f||'all';DZ.pend=null;selectTool('doze')}
function dozeLeave(){const b=DZ.back;DZ.pend=null;dozeShow(null);selectTool(b||'look')}
{const _ro=renderOpts;renderOpts=function(){const t=bm.tool;if(t!=='doze'){_ro();
    if(DZ_CTX[t]){const o=$('#tvOpts');const r=o&&o.querySelector('.orow');if(r){const c=chip(' Bulldoze',false,()=>dozeEnter(t),'dozchip');r.insertBefore(c,r.firstChild)}
      if(t==='build'){const d=[...o.querySelectorAll('.chip2')].find(x=>x.textContent.trim()==='Demolish');if(d)d.remove()}}
    return}
  const o=$('#tvOpts');o.innerHTML='';const row=()=>{const r=mk('div','orow');o.appendChild(r);return r};const r=row();
  for(const[k,l]of DZ_F)r.appendChild(chip(l,DZ.f===k,()=>{DZ.f=k;DZ.pend=null;dozeShow(null);refreshConfirm();renderOpts()},'dozf'));
  const r2=row();r2.appendChild(chip('Ask first',DZ.ask,()=>{DZ.ask=!DZ.ask;renderOpts()}));if(DZ.back)r2.appendChild(chip('&#8617; Back to '+((TOOLS.find(x=>x[0]===DZ.back)||[0,'building'])[1]),false,()=>dozeLeave()));
  r2.appendChild(chip('Undo',false,()=>{try{undo()}catch(_){}}))}}
{const _st=selectTool;selectTool=function(id){if(id!=='doze'){DZ.pend=null;DZ.prev=null}return _st(id)}}
/* pointer: tap or drag a box */
{const _d=bmDown;bmDown=function(e){_d(e);if(bm.tool==='doze'&&bm.op&&bm.op.start)bm.op.dz=true}}
{const _m=bmMove;bmMove=function(e){_m(e);if(bm.tool!=='doze')return;const op=bm.op;if(op&&op.dz&&op.cur&&(op.cur[0]!==op.start[0]||op.cur[1]!==op.start[1])){const S=dozeSel(dzRect(op.start,op.cur),false);DZ.drag=S;dozeShow(S,true);setInfo('Bulldoze '+dozeName(S)+'?',true)}}}
{const _c=commitTool;commitTool=function(op){if(bm.tool==='doze'&&op&&op.start){const tap=!op.cur||op.cur[0]===op.start[0]&&op.cur[1]===op.start[1];dozeSelect(dzRect(op.start,op.cur||op.start),tap);return}return _c(op)}}
/* mouse or controller hover lights up what is under the pointer */
function dozeHover(){if(!bmOn||bm.tool!=='doze'||DZ.pend||bm.op)return;const c=bm.hover;const k=c?c[0]+','+c[1]+DZ.f:'';if(k===DZ.hovKey)return;DZ.hovKey=k;if(!c){dozeShow(null);return}const S=dozeSel(dzRect(c,c),true);dozeShow(S,true)}
{const _do=drawOverlays;drawOverlays=function(){if(bmOn&&bm.tool==='doze'){dozeHover();bm.prev=DZ.prev}return _do()}}
{const _rc=refreshConfirm;refreshConfirm=function(){const rot=$('#tvRot');if(rot)rot.style.display='';if(bmOn&&bm.tool==='doze'){const c=$('#tvConfirm');if(!c)return;c.classList.toggle('hidden',!DZ.pend);if(!DZ.pend)return;
    $('#tvCmsg').textContent='Bulldoze '+dozeName(DZ.pend)+'?';$('#tvCmsg').className='bad';$('#tvPlace').textContent='Bulldoze';if(rot)rot.style.display='none';return}const r=_rc();const pb=$('#tvPlace');if(pb&&!(bm.tool==='road'&&RD.pend))pb.textContent='Place';return r}}
{const _pg=placeGhost;placeGhost=function(){if(bm.tool==='doze'){if(DZ.pend)dozeRun(DZ.pend);return}return _pg()}}
addEventListener('pointerdown',e=>{if(e.target.closest&&e.target.closest('#tvCancel')&&bm.tool==='doze'){DZ.pend=null;dozeShow(null);setTimeout(refreshConfirm,0)}},true);
addEventListener('keydown',e=>{if(!bmOn||inMenu)return;if(e.code==='KeyX'&&!e.repeat&&!e.ctrlKey&&!e.metaKey){if(bm.tool==='doze')dozeLeave();else dozeEnter(bm.tool);e.preventDefault()}});

/* ===================== CONTROLLER IN THE TOWN VIEW, SKYLINES STYLE =====================
   Researched from the PS4 and Xbox editions of Cities: Skylines: the cursor stays in the middle and the left
   stick moves the camera, the right stick turns and tilts it, L2 and R2 zoom, Cross selects, Circle cancels
   and steps back, Triangle held opens the radial menu (info views, budget and so on), Triangle tapped inside a
   tool changes the brush, Square bulldozes, L1 and R1 switch tabs, the D pad moves along the tool bar, a click of
   the left stick pauses time and a click of the right stick shows the tip for the tool. */
const WHEEL=[['Info views','',()=>selectTool('view')],['Budget','',()=>openTown('budget')],['Town','',()=>openTown('overview')],['Wards','',()=>selectTool('ward')],['Undo','&#8630;',()=>{try{undo()}catch(_){}}],['Walk','',()=>toggleTV()]];
function wheelOpen(){let w=$('#padWheel');if(!w){w=document.createElement('div');w.id='padWheel';document.body.appendChild(w)}
  w.innerHTML=WHEEL.map(([l,ic],i)=>{const a=-Math.PI/2+i*Math.PI*2/WHEEL.length;return`<div class="wi" data-i="${i}" style="left:calc(50% + ${Math.cos(a)*118}px);top:calc(50% + ${Math.sin(a)*118}px)"><span>${ic}</span>${l}</div>`}).join('')+`<div class="wc">${bn(3)}<br><small>aim, then let go</small></div>`;w.classList.remove('hidden');PAD.wheel=-1;sfx.ui&&sfx.ui()}
function wheelAim(x,y){if(Math.hypot(x,y)<.45)return;let a=Math.atan2(y,x)+Math.PI/2;if(a<0)a+=Math.PI*2;const i=Math.round(a/(Math.PI*2/WHEEL.length))%WHEEL.length;if(i!==PAD.wheel){PAD.wheel=i;document.querySelectorAll('#padWheel .wi').forEach((el,k)=>el.classList.toggle('on',k===i));rumble(0,.15,30)}}
function wheelClose(pick){const w=$('#padWheel');if(w)w.classList.add('hidden');const i=PAD.wheel;PAD.wheel=null;if(pick&&i>=0)WHEEL[i][2]()}
function tvChips(rowIdx){const rows=[...document.querySelectorAll('#tvOpts .orow')];const r=rows[rowIdx||0];return r?[...r.querySelectorAll('.chip2')].filter(c=>vis(c)&&!c.classList.contains('dozchip')):[]}
function cycleChips(dir,rowIdx){const C=tvChips(rowIdx);if(!C.length)return false;let i=C.findIndex(c=>c.classList.contains('on'));i=i<0?(dir>0?0:C.length-1):(i+dir+C.length)%C.length;tapEl(C[i]);return true}
function tvBrush(){const t=bm.tool;
  if(t==='road'){RD.curve=!RD.curve;RD.ctrl=null;renderOpts();toast('br',RD.curve?'Curved roads: '+bn(0)+' the start, '+bn(0)+' the bend, '+bn(0)+' the end.':'Straight roads.',2200);return}
  if(t==='zone'){const M=['brush','fill','rect'];bm.zoneMode=M[(M.indexOf(bm.zoneMode||'brush')+1)%3];renderOpts();toast('br','Zone brush: '+({brush:'paint while holding '+bn(0),fill:bn(0)+' fills a whole block',rect:'hold '+bn(0)+' and move to draw a box'})[bm.zoneMode]+'.',2400);return}
  if(t==='doze'){const i=DZ_F.findIndex(f=>f[0]===DZ.f);DZ.f=DZ_F[(i+1)%DZ_F.length][0];DZ.pend=null;DZ.hovKey='';dozeShow(null);refreshConfirm();renderOpts();toast('br','Bulldozer clears: '+DZ_F.find(f=>f[0]===DZ.f)[1]+'.',1600);return}
  const rot=$('#tvRot');if(rot&&vis(rot)){tapEl(rot);return}if(t==='svc'||t==='build'&&(bm.sub==='furn'||bm.sub==='plans')){bm.propRot=(bm.propRot+1)&3;refreshConfirm();return}
  cycleChips(1,1)}
function tvSecondary(dir){const t=bm.tool;
  if(t==='build'&&bm.sub!=='plans'&&bm.sub!=='furn'){bm.level=clamp(bm.level+dir,1,SY-8);renderOpts();toast('lvl','Building level '+bm.level+'.',1000);return}
  if(t==='svc'||t==='build'){bm.propRot=(bm.propRot+(dir>0?1:3))&3;refreshConfirm();return}
  if(t==='zone'){bm.zoneBrush=clamp((bm.zoneBrush??1)+dir,0,2);renderOpts();toast('br','Brush size: '+['small','medium','large'][bm.zoneBrush]+'.',1000);return}
  if(t==='road'){const S=['road','upgrade'];bm.sub=S[(S.indexOf(bm.sub)+1)%2];roadReset();roadInfo();renderOpts();toast('rd',bm.sub==='upgrade'?'Upgrade: '+bn(0)+' on a road turns it into the selected type.':'Build roads.',1800);return}
  cycleChips(dir,1)}
function tvCancel(){if(DZ.pend){DZ.pend=null;DZ.hovKey='';dozeShow(null);refreshConfirm();setInfo('');return}
  if(RD.a||RD.pend){roadReset();refreshConfirm();roadInfo();return}if(bm.ghost&&bm.propSel){bm.ghost=null;refreshConfirm();return}
  if(bm.tool==='doze'){dozeLeave();return}if(bm.tool!=='look'){selectTool('look');return}toast('tvb','Press '+bn(8)+' to walk again, or hold '+bn(3)+' for the menu.',2200)}
function padTV(B,pr,rl,lx,ly,rx,ry,dt,g){const cx=innerWidth/2,cy=innerHeight*.47;
  if(PAD.wheel!=null){inp.mx=inp.mz=0;PAD.ownMove=false;wheelAim(lx||rx,ly||ry);if(rl(3))wheelClose(true);else if(pr(1))wheelClose(false);return}
  if(rx)bm.yaw+=rx*dt*1.9;if(ry)bm.pitch=clamp(bm.pitch+ry*dt*1.1,-1.45,-.35);
  const l2=g.buttons[6]?g.buttons[6].value||(B[6]?1:0):0,r2=g.buttons[7]?g.buttons[7].value||(B[7]?1:0):0;if(l2>.05||r2>.05)bm.dist=clamp(bm.dist*(1+(l2-r2)*dt*1.5),8,bmMaxD());
  PAD.tvHov-=dt;if(PAD.tvHov<=0&&!PAD.tvHold){PAD.tvHov=.08;try{bmMove({pointerId:-5,clientX:cx,clientY:cy,pointerType:'mouse'})}catch(_){}}
  const ev=t=>({pointerId:77,clientX:cx,clientY:cy,pointerType:'mouse',button:0,buttons:1,preventDefault(){},stopPropagation(){},type:t});
  if(pr(0)){if(bm.tool==='road'&&RD.pend){placeGhost();return}PAD.tvHold=true;PAD.tvHoldT=0;try{bmDown(ev('pointerdown'))}catch(_){}}
  else if(PAD.tvHold&&B[0]){PAD.tvHoldT+=dt;try{bmMove(ev('pointermove'))}catch(_){}}
  else if(PAD.tvHold){PAD.tvHold=false;try{bmUp(ev('pointerup'))}catch(_){}
    if((bm.tool==='svc'||bm.tool==='build'&&(bm.sub==='furn'||bm.sub==='plans'))&&bm.ghost){const r=bm.sub==='plans'?{ok:true}:ghostOK();if(r.ok)placeGhost();else toast('gh',r.msg||'Not here.',1800)}}
  if(pr(1))tvCancel();if(pr(2)){if(bm.tool==='doze')dozeLeave();else dozeEnter(bm.tool)}
  if(pr(3))PAD.triT=0;if(B[3]&&PAD.triT!=null){PAD.triT+=dt;if(PAD.triT>.3&&PAD.wheel==null){PAD.triT=null;wheelOpen()}}if(rl(3)&&PAD.triT!=null){PAD.triT=null;tvBrush()}
  if(pr(14)||pr(15)){const T=[...document.querySelectorAll('#tvTools button.tool')].filter(b=>(vis(b)||b.classList.contains('inmore'))&&b.dataset.tool!=='budget'&&b.dataset.tool!=='town');if(T.length){let i=T.findIndex(t=>t.classList.contains('on'));i=(i+(pr(15)?1:-1)+T.length)%T.length;tapEl(T[i])}}
  if(pr(12))tvSecondary(1);if(pr(13))tvSecondary(-1);
  if(pr(4))cycleChips(-1,0);if(pr(5))cycleChips(1,0);
  if(pr(10)){const sp=[...document.querySelectorAll('#tvSpeed button')];const b=bm.speed===0?sp.find(x=>x.dataset.sp==='1'):sp.find(x=>x.dataset.sp==='0');if(b){tapEl(b);toast('sp',bm.speed===0?'Time paused.':'Time running.',1200)}}
  if(pr(11)){const h=TOOLHINT[bm.tool]||'Look around: move the camera with the left stick and press '+bn(0)+' on a building or person to inspect it.';toast('tip',h,4500)}
  if(pr(8))toggleTV()}
/* the centre marker for controller players */
function padReticle(){let r=$('#padRet');if(!r){r=document.createElement('div');r.id='padRet';document.body.appendChild(r)}r.classList.toggle('on',PAD.on&&document.body.classList.contains('pad')&&bmOn&&!inMenu);document.body.classList.toggle('padtv',!!bmOn)}
/* keep a phone awake while you play with a controller (no touches means the screen would dim) */
const WAKE={lock:null,t:0};async function wakeOn(){if(WAKE.lock||!navigator.wakeLock)return;try{WAKE.lock=await navigator.wakeLock.request('screen');WAKE.lock.addEventListener('release',()=>{WAKE.lock=null})}catch(_){}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&PAD.on)wakeOn()});

/* ===================== PERFORMANCE PASS (v20) =====================
   Measured on a 15 house, 22 villager town before this pass: about 700 draw calls and 700k to 870k vertices per
   frame. Most of it came from four places, each handled here:
   1. People: every villager was a full detail 11k vertex body even far away or behind the camera.
      Now they are skipped when off screen and use three levels of detail by distance.
   2. Trees: every trunk and every crown lobe was its own draw call (about 230 a frame).
      Now all trunks are one instanced draw and all crowns another.
   3. Props (stalls, beds, wells and so on) were one draw per cube part. Now one instanced draw.
   4. Ground decoration (grass, three rock colours, three flower colours) was seven draws per chunk.
      Now one draw per chunk with the colour baked into the mesh.
   Chunks are also culled against the real view frustum, in the town view too (before, every chunk was drawn there). */
/* ---------- view frustum ---------- */
const FR={p:new Float32Array(24)};
function frusUpdate(m){const p=FR.p;for(let i=0;i<6;i++){const r=i>>1,s=(i&1)?-1:1;const a=m[3]+s*m[r],b=m[7]+s*m[4+r],c=m[11]+s*m[8+r],d=m[15]+s*m[12+r];const l=Math.hypot(a,b,c)||1;p[i*4]=a/l;p[i*4+1]=b/l;p[i*4+2]=c/l;p[i*4+3]=d/l}}
function frusSphere(x,y,z,r){const p=FR.p;for(let i=0;i<24;i+=4)if(p[i]*x+p[i+1]*y+p[i+2]*z+p[i+3]<-r)return false;return true}
function frusBox(x0,y0,z0,x1,y1,z1){const p=FR.p;for(let i=0;i<24;i+=4){const a=p[i],b=p[i+1],c=p[i+2];if(a*(a>0?x1:x0)+b*(b>0?y1:y0)+c*(c>0?z1:z0)+p[i+3]<0)return false}return true}
/* ---------- instanced boxes and meshes ---------- */
const IB={ext:gl.getExtension('ANGLE_instanced_arrays'),prog:null,buf:null,data:new Float32Array(14*4096),q:{},meshes:{}};
function ibProg(){if(IB.prog)return IB.prog;IB.prog=mkProg(`attribute vec3 aPos;attribute vec3 aNor;attribute vec4 iA;attribute vec4 iB;attribute vec4 iC;attribute vec2 iD;uniform mat4 uVP;uniform vec3 uCam,uLkF;uniform float uTime,uSway;uniform vec4 uSun,uHt;varying float vS,vD;varying vec4 vC;varying vec3 vX;
void main(){float c=cos(iA.w),s=sin(iA.w);vec3 q=aPos*iB.xyz;vec3 wp=vec3(c*q.x+s*q.z,q.y,-s*q.x+c*q.z)+iA.xyz;float sw=(sin(uTime*1.15+iA.x*.37+iA.z*.23)+.35*sin(uTime*2.3+iA.z*.5))*(aPos.y+1.)*.5*uSway;wp.x+=sw*.13;wp.z+=sw*.08;
if(uHt.x>0.){float hh=(aPos.y+1.)*.5;vec2 to=uCam.xz-iA.xz;float dl=length(to)+.001;float seen=dot(normalize(iA.xyz-uCam),uLkF);float lean=uHt.x*smoothstep(.86,.3,seen)*smoothstep(40.,7.,dl);float tw=step(.9,fract(sin(floor(uTime*2.3+iA.x*1.7)*12.9898+iA.z*.31)*43758.5453));wp.xz+=to/dl*hh*hh*iB.y*.18*lean+vec2(.7,.45)*hh*iB.y*.05*tw*uHt.x*sin(uTime*31.+iA.x);}
vec3 nq=aNor*iB.xyz;vec3 n=normalize(vec3(c*nq.x+s*nq.z,nq.y,-s*nq.x+c*nq.z));
float sk=max(dot(n,uSun.xyz),0.);vS=mix(clamp(.72+.28*n.y+.06*n.x,.45,1.),clamp(.56+.16*n.y+.42*sk,.4,1.12),clamp(uSun.w,0.,1.));vD=length(wp-uCam);vC=iC;vX=vec3(iB.w,iD.x,iD.y);gl_Position=uVP*vec4(wp,1.);}`,
`precision mediump float;uniform vec3 uSkyCol;uniform float uSkyLevel,uAmb,uFoliage64;varying float vS,vD;varying vec4 vC;varying vec3 vX;${FOGF}
void main(){if(uFoliage64>.5&&vC.a<.999){vec2 p=mod(floor(gl_FragCoord.xy),2.);float threshold=(mod(p.x*2.+p.y*3.,4.)+.5)/4.;if(vC.a<threshold)discard;}vec3 lit=(max(uSkyCol*uSkyLevel*vX.y,vec3(.80,.88,1.)*uAmb)+vec3(1.,.74,.44)*vX.z)*vS;vec3 c=vX.x>.5?vC.rgb:vC.rgb*lit;gl_FragColor=vec4(post(c,vD),uFoliage64>.5?1.:vC.a);}`);IB.buf=gl.createBuffer();return IB.prog}
IB.meshes={cube:()=>({buf:cubeBuf,n:cubeV.length/6}),trunk:()=>({buf:trunkBuf,n:trunkV.length/6}),crown:()=>({buf:crownBuf,n:crownV.length/6})};
/* one instance: position, yaw, scale, emissive, colour with alpha, sun and block light */
function ibAdd(mesh,x,y,z,yaw,sx,sy,sz,r,g,b,a,emit,sunF,bl){if(mesh==='cube')mesh='box';let q=IB.q[mesh];if(!q)q=IB.q[mesh]={n:0,d:new Float32Array(14*256)};if((q.n+1)*14>q.d.length){const d=new Float32Array(q.d.length*2);d.set(q.d);q.d=d}
  if(mesh==='crown'&&typeof foliageVisibility64==='function')a*=foliageVisibility64(x,y,z,sx,sy,sz);
  const d=q.d,o=q.n*14;d[o]=x;d[o+1]=y;d[o+2]=z;d[o+3]=yaw;d[o+4]=sx;d[o+5]=sy;d[o+6]=sz;d[o+7]=emit;d[o+8]=r;d[o+9]=g;d[o+10]=b;d[o+11]=a;d[o+12]=sunF;d[o+13]=bl;q.n++}
function ibFlush(L){const ext=IB.ext;let any=false;for(const k in IB.q)if(IB.q[k].n){any=true;break}if(!any)return;const pr=ibProg();
  gl.useProgram(pr.p);const A=pr.a;enableAttrs(A.aPos,A.aNor,A.iA,A.iB,A.iC,A.iD);
  gl.uniformMatrix4fv(pr.u.uVP,false,L.vp||mVP);gl.uniform3f(pr.u.uCam,camEx,camEy,camEz);gl.uniform3fv(pr.u.uSkyCol,L.sk.sc);gl.uniform1f(pr.u.uSkyLevel,L.sk.lvl);gl.uniform1f(pr.u.uAmb,L.amb);setFogU(pr,L.fogNear,L.fogFar,L.fogCol);
  const hadCull=gl.isEnabled(gl.CULL_FACE);gl.disable(gl.CULL_FACE);
  gl.uniform1f(pr.u.uTime,(performance.now()/1000)%600);for(const k in IB.q){const q=IB.q[k];if(!q.n)continue;const Mfn=IB.meshes[k];if(typeof Mfn!=='function'){q.n=0;continue}const M=Mfn();gl.uniform1f(pr.u.uSway,((IB.sw&&IB.sw[k]!==undefined)?IB.sw[k]:(k==='crown'?1:0))*windNow());if(pr.u.uHt)gl.uniform4f(pr.u.uHt,k==='crown'&&typeof treeHaunt831==='function'?treeHaunt831('crown'):0,0,0,0);gl.uniform1f(pr.u.uFoliage64,k==='crown'?1:0);
    gl.bindBuffer(gl.ARRAY_BUFFER,M.buf);gl.vertexAttribPointer(A.aPos,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(A.aNor,3,gl.FLOAT,false,24,12);
    gl.bindBuffer(gl.ARRAY_BUFFER,IB.buf);gl.bufferData(gl.ARRAY_BUFFER,q.d.subarray(0,q.n*14),gl.STREAM_DRAW);
    gl.vertexAttribPointer(A.iA,4,gl.FLOAT,false,56,0);gl.vertexAttribPointer(A.iB,4,gl.FLOAT,false,56,16);gl.vertexAttribPointer(A.iC,4,gl.FLOAT,false,56,32);gl.vertexAttribPointer(A.iD,2,gl.FLOAT,false,56,48);
    ext.vertexAttribDivisorANGLE(A.iA,1);ext.vertexAttribDivisorANGLE(A.iB,1);ext.vertexAttribDivisorANGLE(A.iC,1);ext.vertexAttribDivisorANGLE(A.iD,1);
    ext.drawArraysInstancedANGLE(gl.TRIANGLES,0,M.n,q.n);q.n=0}
  ext.vertexAttribDivisorANGLE(A.iA,0);ext.vertexAttribDivisorANGLE(A.iB,0);ext.vertexAttribDivisorANGLE(A.iC,0);ext.vertexAttribDivisorANGLE(A.iD,0);
  if(hadCull)gl.enable(gl.CULL_FACE);
  /* hand the entity program back exactly as the old code expects it */
  gl.useProgram(progE.p);enableAttrs(progE.a.aPos,progE.a.aNor);gl.bindBuffer(gl.ARRAY_BUFFER,cubeBuf);gl.vertexAttribPointer(progE.a.aPos,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(progE.a.aNor,3,gl.FLOAT,false,24,12)}
/* ---------- trees: two instanced draws instead of hundreds ---------- */
function treeTall(tr){if(tr._tv===worldVer)return tr._tall;tr._tv=worldVer;return tr._tall=treeTrunkHeight(tr)}
function drawTreesI(){} /* 1.10.2: replaced; the working version is at 008-combat-v104.js:718 */
/* crown lobes, with heights relative to the top of the tree (same numbers as before) */
const TREE_LOBES=[[0,-.8,0,1.65,1.55,1.6],[.82,-1.15,.18,1.22,1.25,1.2],[-.72,-1.25,-.22,1.25,1.2,1.25],[.05,-.25,.58,1.22,1.15,1.18]];
/* ---------- props: one instanced draw ---------- */
/* Instanced props replace the base pass only when both the extension and frame lighting exist. */
drawProps=HH.host('drawProps',drawProps,'drawProps#instances105');
HH.on('drawProps:gate',function(){if(!IB.ext||!PF.L)return;
  const far=(FARS[S.dist]||66)+6;/* v119 claudeA: FARS follows the fog */const fx=bmOn?bm.fx:camEx,fz=bmOn?bm.fz:camEz;const lim=bmOn?Math.max(60,bm.dist*1.6):far;const L2=lim*lim;
  for(const p of props){const dx=p.cx-fx,dz=p.cz-fz;if(dx*dx+dz*dz>L2)continue;if(bmOn&&bm.clipY<900&&p.y>bm.clipY)continue;if(!frusSphere(p.cx,p.y+1,p.cz,Math.max(p.W||1,p.D||1)+2))continue;
    if(p._lv!==worldVer){p._lv=worldVer;p._sun=sunFrac(Math.floor(p.cx),p.y+1,Math.floor(p.cz));p._bl=blight[IDX(clamp(Math.floor(p.cx),0,SX-1),clamp(p.y,0,SY-1),clamp(Math.floor(p.cz),0,SZ-1))]/10}
    const a=p.visualYaw1??p.rot*Math.PI/2,c=Math.cos(a),s=Math.sin(a);
    for(const q of p.t.parts){const lx=q[0],lz=q[2];const col=q[6];ibAdd('cube',p.cx+c*lx+s*lz,p.y+q[1],p.cz-s*lx+c*lz,a,q[3],q[4],q[5],col[0],col[1],col[2],1,q[7]?1:0,p._sun,p._bl)}}
  ibFlush(PF.L);return false;
},{id:'drawProps@v105:instances',owner:'codex',stage:'drawProps#instances105'});
const PF={L:null};
/* ---------- ground decoration: one coloured mesh per chunk ---------- */
const DECO_COL={grass:[.28,.43,.16],rock:[[.18,.176,.17],[.225,.215,.203],[.275,.25,.215]]/* basalt (23 Dec 2026): they were pale greys, white on black sand; 055zzzzz1 gives them the rock's surface */,flower:[[.88,.43,.59],[.96,.78,.29],[.86,.82,.68]]};
let progV=null;function vProg(){if(progV)return progV;progV=mkProg(`attribute vec3 aPos;attribute vec3 aNor;attribute vec3 aCol;attribute float aW;uniform mat4 uVP;uniform vec3 uCam;uniform float uTime,uWind;varying float vS,vD;varying vec3 vC;
void main(){vec3 p=aPos;float h=clamp(fract(p.y)*2.6,0.,1.)*aW;float sw=sin(uTime*1.8+p.x*.55+p.z*.37)+.45*sin(uTime*3.1+p.x*1.3-p.z*.8);p.x+=sw*h*.07*uWind;p.z+=sw*h*.045*uWind;gl_Position=uVP*vec4(p,1.);vec3 n=normalize(aNor);vS=clamp(.72+.28*n.y+.06*n.x,.45,1.);vD=length(aPos-uCam);vC=aCol;}`,
`precision mediump float;uniform vec3 uSkyCol;uniform float uSkyLevel,uAmb,uSunF;varying float vS,vD;varying vec3 vC;${FOGF}
void main(){vec3 lit=max(uSkyCol*uSkyLevel*uSunF,vec3(.80,.88,1.)*uAmb)*vS;gl_FragColor=vec4(post(vC*lit,vD),1.);}`);return progV}
{const _mc=meshChunk;meshChunk=function(c){const r=_mc(c);
  /* merge grass, rocks and flowers into one coloured mesh, sized up front so nothing is copied twice */
  const parts=[[r.EV,r.EI,DECO_COL.grass,1]];for(let k=0;k<3;k++){parts.push([r.RV[k],r.RI[k],DECO_COL.rock[k],0],[r.FV[k],r.FI[k],DECO_COL.flower[k],.8])}
  let nv=0,ni=0;for(const[V,I]of parts)if(I.length){nv+=V.length/6;ni+=I.length}
  if(ni){const V=new Float32Array(nv*10),I=(u32&&nv>65000)?new Uint32Array(ni):new Uint16Array(ni);let vo=0,io=0,base=0;
    for(const[SV,SI,col,w]of parts){if(!SI.length)continue;const n=SV.length/6;for(let i=0;i<n;i++){const o=i*6;V[vo]=SV[o];V[vo+1]=SV[o+1];V[vo+2]=SV[o+2];V[vo+3]=SV[o+3];V[vo+4]=SV[o+4];V[vo+5]=SV[o+5];V[vo+6]=col[0];V[vo+7]=col[1];V[vo+8]=col[2];V[vo+9]=w;vo+=10}
      for(let j=0;j<SI.length;j++)I[io++]=SI[j]+base;base+=n}
    c._dv=V;c._di=I}else{c._dv=null;c._di=new Uint16Array(0)}
  r.EV=[];r.EI=[];r.RV=[[],[],[]];r.RI=[[],[],[]];r.FV=[[],[],[]];r.FI=[[],[],[]];return r}}
{const _bc=buildChunkNow;buildChunkNow=function(c){_bc(c);if(!c._di)return;const V=c._dv,I=c._di;c._dv=c._di=null;
  if(!I.length){if(c.deco){gl.deleteBuffer(c.deco.vb);gl.deleteBuffer(c.deco.ib);c.deco=null}return}
  const m=c.deco||{vb:gl.createBuffer(),ib:gl.createBuffer(),n:0};gl.bindBuffer(gl.ARRAY_BUFFER,m.vb);GLMEM16.points(gl,V,10,'f3 n3 c3 f1',gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.ib);m.idx32=I instanceof Uint32Array;gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,I,gl.STATIC_DRAW);m.n=I.length;c.deco=m}}
function drawDeco(vis,sk,amb,fogNear,fogFar,fogCol){const pr=vProg();gl.useProgram(pr.p);enableAttrs(pr.a.aPos,pr.a.aNor,pr.a.aCol,pr.a.aW);gl.uniformMatrix4fv(pr.u.uVP,false,mVP);gl.uniform1f(pr.u.uTime,(performance.now()/1000)%600);gl.uniform1f(pr.u.uWind,windNow());gl.uniform3f(pr.u.uCam,camEx,camEy,camEz);
  gl.uniform3fv(pr.u.uSkyCol,sk.sc);gl.uniform1f(pr.u.uSkyLevel,sk.lvl);gl.uniform1f(pr.u.uAmb,amb);gl.uniform1f(pr.u.uSunF,.9);setFogU(pr,fogNear,fogFar,fogCol);gl.disable(gl.CULL_FACE);
  /* grass and flowers fade out with distance anyway, so far chunks skip them */
  const D2=bmOn?1e9:Math.pow(Math.max(40,(FARS[S.dist]||66)*.8),2);
  for(const c of vis){const m=c.deco;if(!m)continue;const mx=c.cx*CH+8-camEx,mz=c.cz*CH+8-camEz;if(mx*mx+mz*mz>D2)continue;
    gl.bindBuffer(gl.ARRAY_BUFFER,m.vb);gl.vertexAttribPointer(pr.a.aPos,3,gl.FLOAT,false,40,0);gl.vertexAttribPointer(pr.a.aNor,3,gl.FLOAT,false,40,12);gl.vertexAttribPointer(pr.a.aCol,3,gl.FLOAT,false,40,24);gl.vertexAttribPointer(pr.a.aW,1,gl.FLOAT,false,40,36);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.ib);gl.drawElements(gl.TRIANGLES,m.n,m.idx32?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT,0)}
  gl.enable(gl.CULL_FACE)}
/* ---------- people: off screen people are skipped, far people use lighter bodies ---------- */
const HU_TIERS=[1,.6,.42];
function huTier(d2){return d2<49?0:d2<256?1:2}
function huPick(){} /* 1.10.2: replaced; the working version is at 011-phase-2c-v54-the-face-scan.js:517 */
/* Queue visible humans at their selected mesh resolution; keep the replacement behind an immutable hook host. */
humanDraw=HH.host('humanDraw',function(e,mvf,fadeA,sunF,bl){if(S.people===false||!HU.frame)return false;const dx=e.x-camEx,dz=e.z-camEz;const d2=dx*dx+dz*dz;const R=bmOn?55:HU.lod;if(d2>R*R)return false;
  if(!frusSphere(e.x,e.y+.9,e.z,1.2))return true;
  const dn=dnaOf(e);const ok=outfitKeyFor(e);const eff=ok==='work'?workOutfit(dn,e):null;const res=huPick(dn,e.v.age,ok,eff,bmOn?Math.min(2,huTier(d2)+1):huTier(d2));if(!res)return false;
  HU.q.push({dn,age:e.v.age,ok,eff,e,mvf,fadeA,sunF,bl,res,o:{work:e.working&&!e.brawl,talk:!e.brawl&&(e.v.chatT>performance.now()||(typeof socE!=='undefined'&&socE===e)),fight:typeof cbPoseOf==='function'?cbPoseOf(e):null,react:typeof cbReactOf==='function'?cbReactOf(e):null},t:performance.now()/1000+(dn.uid%100)});return true},'humanDraw#queued105');
cannibalDraw=function(e,mvf,fadeA,sunF,bl){if(S.people===false||!HU.frame)return false;const dx=e.x-camEx,dz=e.z-camEz;const d2=dx*dx+dz*dz;const R=bmOn?55:HU.lod+2;if(d2>R*R)return false;
  if(!frusSphere(e.x,e.y+.9,e.z,1.2))return true;const d=cannibalDNA(e);const res=huPick(d,30,'everyday',null,huTier(d2));if(!res)return false;
  const hunt=e.state==='hunt'||e.sm==='attack'||e.snatch&&e.target;HU.q.push({dn:d,age:30,ok:'everyday',eff:null,e,mvf,fadeA,sunF,bl,res,o:{twitch:(d.uid%13)+1,work:false,fight:typeof cbPoseOf==='function'?cbPoseOf(e):(hunt&&e.wind>0?{st:'punch',k:.8,side:1,dir:1}:null),react:typeof cbReactOf==='function'?cbReactOf(e):null},t:performance.now()/1000});return true};
function flushHumans(){const F=HU.frame;if(!HU.q.length||!F)return;const base=HU.res;
  for(const q of HU.q){const e=q.e;HU.res=q.res||base;drawHumanMesh(q.dn,q.age,q.ok,q.eff,e.x,e.y,e.z,e.yaw,e.anim,q.mvf,q.t,q.o,{vp:mVP,sc:F.sk.sc,lvl:F.sk.lvl,amb:F.amb,sunF:q.sunF,bl:q.bl,fogNear:F.fogNear,fogFar:F.fogFar,fogCol:F.fogCol,a:q.fadeA})}
  HU.res=base;HU.q.length=0;restoreProgE()}
/* entity cubes behind the camera are skipped too */
function entVisible(e){return frusSphere(e.x,e.y+.8,e.z,1.6)}

/* ===================== VIBE AND FEEL (v21) =====================
   Weather (rain, storms with thunder, snow in winter, morning mist), a living soundscape (birds by day,
   crickets and owls at night, water, fire, bells, rain on the ground, footsteps that sound like what you
   walk on), plucked lute music that changes with the hour, grass and tree crowns that move in the wind,
   fireflies, falling autumn leaves and drifting pollen, a softer camera (landing dip and a small sprint
   widening when reduce motion is off), haptic taps on phones, smooth fades between walking and the town
   view, and a few safety nets: saving when the phone puts the game in the background, a problem log,
   and an on screen frame counter for testing on real phones. */
const VB={t:0,fov:0,dip:0,air:false,fallV:0,gust:0,gustT:0};
/* seasonNow() comes from the medieval calendar (js7k): 0 spring, 1 summer, 2 autumn, 3 winter */
function windNow(){return .32+VB.gust*.35+WX.r*.75+WX.s*.2}
/* ---------- weather ---------- */
const WX={kind:'clear',r:0,rT:0,s:0,sT:0,fog:0,fogT:0,next:75+Math.random()*60,flash:0,thT:14,N:0,d:null,leaf:null,fly:null,mote:null};
const WX_TXT={rain:'It starts to rain.',storm:'A storm rolls in. Thunder over the hills.',snow:'Snow begins to fall.',mist:'A thick mist settles over the valley.'};
function wxRoll(force){const se=seasonNow(),r=Math.random();let k='clear';
  if(force)k=force;else if(se===3)k=r<.38?'snow':r<.48?'mist':'clear';else if(se===2)k=r<.28?'rain':r<.38?'storm':r<.55?'mist':'clear';else if(se===0)k=r<.28?'rain':r<.36?'storm':r<.46?'mist':'clear';else k=r<.14?'rain':r<.24?'storm':'clear';
  if(S.weather===false)k='clear';const was=WX.kind;WX.kind=k;WX.next=(k==='clear'?110:70)+Math.random()*140;
  WX.rT=k==='rain'?.6:k==='storm'?1:0;WX.sT=k==='snow'?1:0;WX.fogT=k==='mist'?1:k==='storm'?.45:k==='rain'?.25:k==='snow'?.35:0;
  if(k!==was&&k!=='clear'&&running&&!inMenu)toast('wx',WX_TXT[k],2600);if(k==='clear'&&was!=='clear'&&running&&!inMenu)toast('wx',was==='mist'?'The mist lifts.':'The sky clears.',2000)}
function wxTick(dt){if(!running)return;WX.next-=dt;if(WX.next<=0)wxRoll();if(S.weather===false&&WX.kind!=='clear')wxRoll('clear');
  const k=Math.min(1,dt*.12);WX.r+=(WX.rT-WX.r)*k;WX.s+=(WX.sT-WX.s)*k;WX.fog+=(WX.fogT-WX.fog)*k*.7;
  VB.gustT-=dt;if(VB.gustT<=0){VB.gustT=2+Math.random()*5;VB.gustTo=Math.random()<.3?1:Math.random()*.4}VB.gust+=((VB.gustTo||0)-VB.gust)*Math.min(1,dt*.8);
  if(WX.kind==='storm'&&WX.r>.6){WX.thT-=dt;if(WX.thT<=0){WX.thT=11+Math.random()*26;const far=Math.random();WX.flash=far<.4?1:.55;const delay=300+far*2600;setTimeout(()=>thunder(1-far*.6),delay);if(S.captions)caption('[ thunder ]')}}
  if(WX.flash>0)WX.flash=Math.max(0,WX.flash-dt*4.5)}
function thunder(v){if(!AC||S.volume<=0)return;const t=AC.currentTime,s=AC.createBufferSource();s.buffer=noiseBuffer;const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(220,t);f.frequency.exponentialRampToValueAtTime(70,t+3);
  const g=AC.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.55*v,t+.08);g.gain.exponentialRampToValueAtTime(.0001,t+3.4);s.connect(f);f.connect(g);g.connect(master);s.start(t,Math.random(),3.5);if(PAD.on)rumble(.35*v,.2,500)}
/* the sky greys out in bad weather and flashes with lightning */
{const _ss=skyState;skyState=function(){const k=_ss();if(IN.on)return k;const w=Math.max(WX.r*.85,WX.s*.55,WX.fog*.5);
  if(w>.01){const g=(c,m)=>{const l=c[0]*.3+c[1]*.59+c[2]*.11;return[lerp(c[0],l*m,w),lerp(c[1],l*m,w),lerp(c[2],l*m*1.05,w)]};k.top=g(k.top,.78);k.hor=g(k.hor,.95);k.sc=g(k.sc,.92);k.lvl*=1-w*.3}
  if(WX.flash>0){const f=WX.flash;k.lvl=Math.min(1.7,k.lvl+f*.9);k.top=k.top.map(v=>Math.min(1,v+f*.45));k.hor=k.hor.map(v=>Math.min(1,v+f*.35))}return k}}
/* ---------- rain, snow, fireflies, leaves, pollen ---------- */
function topAt(x,z){const ix=x|0,iz=z|0;if(ix<0||iz<0||ix>=SX||iz>=SZ)return 0;return topAny[ix+iz*SX]+1}
function wxPool(n,f){const a=new Float32Array(n*f);for(let i=0;i<n;i++)a[i*f+1]=-999;return a}
function drawAmbient(L){if(!L||!IB.ext||IN.on)return;const now=performance.now()/1000,dt=Math.min(.05,now-(VB.lt||now));VB.lt=now;
  const q=S.quality,MAX=q===0?110:q===1?220:320;const cx=bmOn?bm.fx:camEx,cz=bmOn?bm.fz:camEz,cy=bmOn?groundY(cx|0,cz|0)+18:camEy;const R=bmOn?26:15;const wind=windNow();
  /* rain and snow */
  const want=!bmOn&&HH.marks16&&HH.marks16.falls?0/* on foot rain and snow are drawn on the card (055zzzzzzzzq) */:Math.round(MAX*Math.max(WX.r,WX.s*.8));const sl=Math.min(1,.38+L.sk.lvl*.62);if(!WX.d)WX.d=wxPool(320,4);const D=WX.d;const snow=WX.s>WX.r;
  for(let i=0;i<320;i++){const o=i*4;if(i>=want){D[o+1]=-999;continue}let x=D[o],y=D[o+1],z=D[o+2];
    if(y<-500||Math.abs(x-cx)>R+4||Math.abs(z-cz)>R+4){x=cx+(Math.random()*2-1)*R;z=cz+(Math.random()*2-1)*R;y=cy+(bmOn?0:4)+Math.random()*10;D[o+3]=Math.random()}
    if(snow){y-=dt*(1.1+D[o+3]*.6);x+=dt*(wind*.9+Math.sin(now*1.3+i)*.5);z+=dt*Math.cos(now*1.1+i*.7)*.4}else{y-=dt*(15+D[o+3]*4);x+=dt*wind*2.2}
    if(y<topAt(x,z)){y=-999}D[o]=x;D[o+1]=y;D[o+2]=z;if(y<-500)continue;
    if(snow)ibAdd('cube',x,y,z,now+i,bmOn?.22:.1,bmOn?.22:.1,bmOn?.22:.1,sl,sl,Math.min(1,sl*1.04),.95,1,1,0);else ibAdd('cube',x,y,z,0,bmOn?.07:.022,bmOn?1.3:.58,bmOn?.07:.022,.62*sl+.15,.68*sl+.15,.8*sl+.15,bmOn?.42:.46,1,1,0)}
  if(!bmOn){const sd=skyDay(),se=seasonNow();
    /* fireflies on warm nights */
    const nf=(sd<.3&&se!==3&&WX.r<.25)?(q===0?8:16):0;if(!WX.fly)WX.fly=wxPool(16,4);const F=WX.fly;
    for(let i=0;i<16;i++){const o=i*4;if(i>=nf){F[o+1]=-999;continue}if(F[o+1]<-500||Math.hypot(F[o]-cx,F[o+2]-cz)>10){F[o]=cx+(Math.random()*2-1)*8;F[o+2]=cz+(Math.random()*2-1)*8;F[o+1]=topAt(F[o],F[o+2])+.4+Math.random()*1.4;F[o+3]=Math.random()*6.28}
      const ph=F[o+3];F[o]+=Math.sin(now*.7+ph)*dt*.5;F[o+2]+=Math.cos(now*.6+ph*1.3)*dt*.5;F[o+1]+=Math.sin(now*1.1+ph)*dt*.2;const b=Math.max(0,Math.sin(now*2.2+ph*3));if(b<.05)continue;
      /* claudeA 23 Dec 2026: a small round light with a faint glow, not a yellow cube; none against the lens */if(Math.hypot(F[o]-camEx,F[o+1]-camEy,F[o+2]-camEz)<1.4)continue;ibAdd('ell81',F[o],F[o+1],F[o+2],0,.014,.014,.014,1,.96,.6,b,1,1,0);ibAdd('ell81',F[o],F[o+1],F[o+2],0,.045,.045,.045,.8,.85,.3,b*.16,1,1,0)}
    /* autumn leaves drift down near trees */
    const nl=se===2?(q===0?10:22):se===0?4:0;if(!WX.leaf)WX.leaf=wxPool(22,5);const Lf=WX.leaf;
    for(let i=0;i<22;i++){const o=i*5;if(i>=nl){Lf[o+1]=-999;continue}
      if(Lf[o+1]<-500){let tr=null;for(let k=0;k<6&&!tr;k++){const t=treeCanopies[(Math.random()*treeCanopies.length)|0];if(t&&Math.hypot(t.x-cx,t.z-cz)<16)tr=t}
        if(!tr){continue}Lf[o]=tr.x+(Math.random()*2-1)*1.6;Lf[o+2]=tr.z+(Math.random()*2-1)*1.6;Lf[o+1]=tr.y+tr.h-.4;Lf[o+3]=Math.random()*6.28;Lf[o+4]=Math.random()}
      const ph=Lf[o+3];Lf[o+1]-=dt*(.45+Lf[o+4]*.3);Lf[o]+=dt*(Math.sin(now*1.7+ph)*.6+wind*.5);Lf[o+2]+=dt*Math.cos(now*1.3+ph)*.4;if(Lf[o+1]<topAt(Lf[o],Lf[o+2])){Lf[o+1]=-999;continue}
      const c=se===2?(Lf[o+4]<.4?[.78,.36,.1]:Lf[o+4]<.75?[.86,.55,.14]:[.6,.25,.08]):[.98,.85,.9];ibAdd('cube',Lf[o],Lf[o+1],Lf[o+2],now*2+ph,.1,.012,.07,c[0],c[1],c[2],1,0,1,0)}
    /* pollen and dust in sunny weather */
    const nm=(!HH.rooms16?.inside&&sd>.55&&WX.r<.1&&WX.s<.1&&se!==3)?(q===0?6:14):0;if(!WX.mote)WX.mote=wxPool(14,4);const M=WX.mote;
    for(let i=0;i<14;i++){const o=i*4;if(i>=nm){M[o+1]=-999;continue}if(M[o+1]<-500||Math.hypot(M[o]-cx,M[o+2]-cz)>8){M[o]=cx+(Math.random()*2-1)*7;M[o+2]=cz+(Math.random()*2-1)*7;M[o+1]=camEy-1+Math.random()*2.5;M[o+3]=Math.random()*6.28}
      const ph=M[o+3];M[o]+=dt*(wind*.25+Math.sin(now*.4+ph)*.1);M[o+1]+=dt*Math.sin(now*.5+ph)*.08;/* claudeA 26 Dec 2026: a speck, not a 2 cm cube */ibAdd('ell81',M[o],M[o+1],M[o+2],ph,.005,.004,.006,1,.97,.82,.4,1,1,0)}}
  gl.depthMask(false);ibFlush(L);gl.depthMask(true)}
/* ---------- the soundscape ---------- */
const SND={on:false,birdT:3,crkT:2,owlT:40,fireT:.4,chkT:0,near:{water:0,fire:0,site:0},bellH:-1,knockT:3};
function sndLoop(type,f,q){const s=AC.createBufferSource();s.buffer=noiseBuffer;s.loop=true;const fl=AC.createBiquadFilter();fl.type=type;fl.frequency.value=f;if(q)fl.Q.value=q;const g=AC.createGain();g.gain.value=0;s.connect(fl);fl.connect(g);g.connect(master);s.start(0,Math.random()*1.5);return g}
function sndInit(){if(SND.on||!AC||!noiseBuffer)return;SND.on=true;SND.rainHi=sndLoop('highpass',1800);SND.rainLo=sndLoop('lowpass',500);SND.water=sndLoop('bandpass',380,.7);
  try{SND.pan=!!AC.createStereoPanner}catch(_){SND.pan=false}}
function tn(f,d,v,type,slide,pan,att){if(!AC||S.volume<=0)return;const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(20,slide),t+d);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+(att||.008));g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);if(SND.pan&&pan){const p=AC.createStereoPanner();p.pan.value=pan;g.connect(p);p.connect(master)}else g.connect(master);o.start(t);o.stop(t+d+.05)}
function setG(g,v,tc){if(g)g.gain.setTargetAtTime(v,AC.currentTime,tc||.4)}
function bird(){const p=Math.random()*1.6-.8,f=2300+Math.random()*1900,k=Math.random();
  if(k<.35){tn(f,.13,.022,'sine',f*1.3,p);setTimeout(()=>tn(f*1.08,.17,.018,'sine',f*.86,p),170)}
  else if(k<.7){const n=4+((Math.random()*5)|0);for(let i=0;i<n;i++)setTimeout(()=>tn(f+Math.random()*260,.045,.013,'sine',f*1.25,p),i*58)}
  else if(k<.88){tn(f*.8,.22,.016,'sine',f*1.15,p);setTimeout(()=>tn(f*1.15,.09,.014,'sine',f*.7,p),240);setTimeout(()=>tn(f*.95,.09,.012,'sine',f*.7,p),360)}
  else{for(let i=0;i<3;i++)setTimeout(()=>tn(430,.36,.016,'sine',385,p,.06),i*520)}}
function cricket(){const p=Math.random()*1.6-.8,f=4300+Math.random()*700;for(let i=0;i<3;i++)setTimeout(()=>tn(f,.028,.007,'sine',null,p),i*46)}
function owl(){const p=Math.random()*1.2-.6;tn(390,.38,.03,'triangle',360,p,.05);setTimeout(()=>tn(370,.6,.028,'triangle',330,p,.07),520)}
function crackle(v){if(!AC)return;const t=AC.currentTime,s=AC.createBufferSource();s.buffer=noiseBuffer;const f=AC.createBiquadFilter();f.type='highpass';f.frequency.value=2500+Math.random()*2500;const g=AC.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.03);s.connect(f);f.connect(g);g.connect(master);s.start(t,Math.random()*1.8,.05)}
function bell(n){for(let i=0;i<n;i++)setTimeout(()=>{tn(392,3.4,.03,'sine',null,.3,.004);tn(392*2.76,1.6,.012,'sine',null,.3,.004);tn(392*5.4,.7,.006,'sine',null,.3,.004)},i*1300)}
function sndTick(dt){if(!AC||S.volume<=0||!running)return;sndInit();if(!SND.on)return;const sd=skyDay(),se=seasonNow(),inside=IN.on,tv=bmOn;
  const out=inside?.25:tv?.55:1;const rain=WX.r*(snowy()?0:1);
  setG(SND.rainHi,rain*.11*out,1.2);setG(SND.rainLo,rain*.07*out,1.2);if(windG)setG(windG,(.03+VB.gust*.05+WX.r*.06+WX.s*.04)*(inside?.3:1),1.5);
  SND.chkT-=dt;if(SND.chkT<=0){SND.chkT=1;const px=camEx|0,pz=camEz|0;let w=0;if(!inside&&!tv)for(let k=0;k<14;k++){const a=k*.45,rr=2+k*.4,x=(px+Math.cos(a)*rr)|0,z=(pz+Math.sin(a)*rr)|0;if(x>=0&&z>=0&&x<SX&&z<SZ&&world[IDX(x,Math.max(0,topAny[x+z*SX]),z)]===WATER){w++}}
    SND.near.water=Math.min(1,w/5);let fd=99;if(!tv)for(const L of lights.values()){const d=Math.hypot(L.x-P.x,L.z-P.z);if(d<fd)fd=d}SND.near.fire=inside?.5:fd<6?1-fd/6:0;
    let site=0;if(!inside)for(const l of lots)if(l.state==='site'&&Math.hypot(l.x-camEx,l.z-camEz)<26)site++;SND.near.site=site}
  setG(SND.water,SND.recordedWater?0:SND.near.water*.06*out,1);
  if(SND.near.fire>0){SND.fireT-=dt;if(SND.fireT<=0){SND.fireT=.05+Math.random()*.35;crackle(.05*SND.near.fire)}}
  if(!inside&&WX.r<.4){if(sd>.45&&se!==3){SND.birdT-=dt*(se===1?1.2:1);if(SND.birdT<=0){SND.birdT=1.2+Math.random()*4.5;bird()}}
    else if(sd<.3&&se!==3){SND.crkT-=dt;if(SND.crkT<=0){SND.crkT=.35+Math.random()*1.4;cricket()}SND.owlT-=dt;if(SND.owlT<=0){SND.owlT=35+Math.random()*60;owl()}}}
  if(SND.near.site&&sd>.4){SND.knockT-=dt;if(SND.knockT<=0){SND.knockT=.9+Math.random()*2.6;const p=Math.random()*1.4-.7;for(let i=0;i<2+((Math.random()*2)|0);i++)setTimeout(()=>tn(240+Math.random()*60,.07,.03*out,'triangle',160,p),i*260)}}
  const h=Math.floor(typeof gameHour==='function'?gameHour():12);if(town&&town.hall&&(h===6||h===12||h===18)&&SND.bellH!==h+dayCount*24){SND.bellH=h+dayCount*24;bell(h===12?3:2)}}
const snowy=()=>WX.s>WX.r;
/* footsteps that sound like the ground */
const STEP={stone:new Set(),wood:new Set(),sand:new Set(),soft:new Set()};
for(const n of['stone','cobble','stone_brick','brick','slate','cpath','coal_ore','iron_ore','metal'])if(BID[n]!==undefined)STEP.stone.add(BID[n]);
for(const n of['planks','wfloor','tfloor','beam','log','logx','logz','crate','workbench','bed'])if(BID[n]!==undefined)STEP.wood.add(BID[n]);
STEP.sand.add(SAND);
{const _st=sfx.step;sfx.step=function(){if(!AC||S.volume<=0)return;const x=Math.floor(P.x),z=Math.floor(P.z);let b=get(x,Math.floor(P.y-.08),z);const ri=x+z*SX;const v=P.sprint?1.25:1;
  if(P.headWater||b===WATER){noiseHit(.12,.07*v,900,'bandpass');tn(300,.08,.015,'sine',620);return}
  if(roadG&&roadG[ri]&&roadT){const T=RT[roadT[ri]];if(T&&T.blk==='cobble')b=BID.cobble;else b=-2}
  if(STEP.stone.has(b)){noiseHit(.04,.06*v,2700,'bandpass');tn(1000+Math.random()*250,.03,.009*v,'triangle')}
  else if(STEP.wood.has(b)){tn(165+Math.random()*35,.06,.04*v,'triangle',115);noiseHit(.04,.035*v,900)}
  else if(STEP.sand.has(b)){noiseHit(.09,.05*v,3000,'highpass')}
  else if(b===-2||b===BID.path){noiseHit(.06,.065*v,700);noiseHit(.03,.02*v,2200,'bandpass')}
  else{noiseHit(.07,.055*v,430);noiseHit(.035,.018*v,1300,'bandpass');if(WX.r>.35)noiseHit(.05,.025,1600,'bandpass')}}}
/* ---------- music: a plucked lute in D dorian ---------- */
const MU={bufs:{},q:[],t:4,bus:null,wet:null,phr:null,i:0,next:0};
const MU_SCALE=[0,2,3,5,7,9,10];
function muFreq(deg){const o=Math.floor(deg/7),k=((deg%7)+7)%7;return 146.83*Math.pow(2,o+MU_SCALE[k]/12)}
function muBuf(deg){if(MU.bufs[deg])return MU.bufs[deg];const f=muFreq(deg),sr=AC.sampleRate,len=Math.floor(sr*(deg<0?2.6:1.9)),b=AC.createBuffer(1,len,sr),d=b.getChannelData(0);const N=Math.max(2,Math.round(sr/f));const r=new Float32Array(N);
  for(let i=0;i<N;i++)r[i]=(Math.random()*2-1)*(.6+.4*Math.sin(i/N*Math.PI));let p=0,last=0;const damp=deg<0?.9975:.996;for(let i=0;i<len;i++){const a=r[p],nx=r[(p+1)%N];const v=(a+nx)*.5*damp;r[p]=v;last=last*.2+a*.8;d[i]=last;p=(p+1)%N}
  for(let i=0;i<120&&i<len;i++)d[i]*=i/120;return MU.bufs[deg]=b}
function muBus(){if(MU.bus)return;MU.bus=AC.createGain();MU.bus.gain.value=1;const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2600;MU.bus.connect(lp);lp.connect(master);
  try{const cv=AC.createConvolver();const n=Math.floor(AC.sampleRate*2.2),ir=AC.createBuffer(2,n,AC.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2.6)}cv.buffer=ir;const w=AC.createGain();w.gain.value=.32;lp.connect(cv);cv.connect(w);w.connect(master)}catch(_){}}
function muNote(deg,when,vol,pan){const src=AC.createBufferSource();src.buffer=muBuf(deg);const g=AC.createGain();g.gain.value=vol;src.connect(g);if(SND.pan){const p=AC.createStereoPanner();p.pan.value=pan||0;g.connect(p);p.connect(MU.bus)}else g.connect(MU.bus);src.start(when)}
function muPhrase(){const night=skyDay()<.3,inside=IN.on;const len=night?5+((Math.random()*3)|0):6+((Math.random()*5)|0);let deg=[0,4,2,7][(Math.random()*4)|0];const out=[];const rh=night?[1,1.5,2,1]:inside?[.5,.5,1,.5,1]:[1,.5,.5,1,1.5,1];
  for(let i=0;i<len;i++){out.push([deg,rh[(Math.random()*rh.length)|0]]);const step=[-2,-1,-1,1,1,2,0][(Math.random()*7)|0];deg=Math.max(-1,Math.min(11,deg+step))}
  out.push([Math.random()<.6?0:4,2]);return out}
musicTick=function(dt){if(!AC||!S.music||S.volume<=0)return;muBus();if(MU.warm===undefined)MU.warm=-8;if(MU.warm<=13){muBuf(MU.warm++);return}const danger=(typeof PALE!=='undefined'&&(PALE.raidOn||PALE.warned===dayCount&&skyDay()<.5&&skyDay()>.15))||WX.kind==='storm'&&WX.r>.6;
  MU.t-=dt;if(MU.t>0)return;if(danger){MU.t=4;return}const night=skyDay()<.3,inside=IN.on;const bpm=inside?112:night?62:84;const beat=60/bpm;const ph=muPhrase();let t=AC.currentTime+.05;
  const vol=.085;muNote(ph[0][0]-7,t,vol*.9,0);if(!night&&Math.random()<.5)muNote(ph[0][0]-3,t+beat*2,vol*.5,-.2);
  for(const[deg,len]of ph){muNote(deg,t,vol*(.8+Math.random()*.3),(Math.random()-.5)*.5);if(!night&&Math.random()<.18)muNote(deg+2,t+.02,vol*.4,.3);t+=len*beat}
  MU.t=(t-AC.currentTime)+(night?6:3.5)+Math.random()*(night?9:6)};
/* ---------- camera feel and haptics ---------- */
function buzz(ms){if(S.haptics===false||PAD.on||!navigator.vibrate)return;try{navigator.vibrate(ms)}catch(_){}}
function vibeTick(dt){wxTick(dt);sndTick(dt);
  if(!bmOn&&!IN.on){if(!P.onGround){VB.air=true;VB.fallV=Math.max(VB.fallV,-(P.vy||0))}else if(VB.air){VB.air=false;const v=VB.fallV;VB.fallV=0;if(v>6.5&&!P.flying){noiseHit(.12,Math.min(.24,v*.018),300);tn(78,.13,Math.min(.1,v*.008),'sine',48);buzz(14);if(!S.reduce)VB.dip=Math.min(.22,v*.017)}}}
  VB.dip=Math.max(0,VB.dip-dt*.9);const mv=Math.hypot(P.vx||0,P.vz||0);const want=(typeof CB!=='undefined'&&CB.aim)?-14*Math.min(1,CB.aim.t/.85):(!S.reduce&&P.sprint&&mv>3&&!bmOn)?6:0;VB.fov+=(want-VB.fov)*Math.min(1,dt*4)}
{const _dp=damagePlayer;damagePlayer=function(n,src,fx,fz){const r=_dp(n,src,fx,fz);buzz(Math.min(60,20+n*3));const h=$('#hhHurt');if(h){h.classList.remove('on');void h.offsetWidth;h.classList.add('on')}return r}}
{const _b=sfx.brk;sfx.brk=function(b){buzz(9);return _b(b)}}
{const _pl=sfx.place;sfx.place=function(){buzz(7);return _pl()}}
addEventListener('pointerdown',e=>{if(!e.isTrusted||e.pointerType!=='touch')return;const b=e.target.closest&&e.target.closest('button,.tb,.chip2,.pb');if(b)buzz(5)},true);
/* ---------- a soft fade when switching between walking and the town view ---------- */
function blink(){const f=$('#hhFade');if(!f)return;f.style.transition='none';f.style.opacity='1';void f.offsetWidth;f.style.transition='opacity .32s ease-out';f.style.opacity='0'}
{const _e=enterTV;enterTV=function(...a){const r=_e(...a);blink();return r}}
{const _x=exitTV;exitTV=function(...a){const r=_x(...a);blink();return r}}
/* night vignette for mood */
function vigTick(){const v=$('#hhVig');if(!v)return;const sd=skyDay();const o=IN.on||CAS.on?0:Math.min(.85,(1-sd)*.7+WX.r*.25+WX.fog*.15);const k=Math.round(o*20)/20;if(v._o!==k){v._o=k;v.style.opacity=k}}
/* ---------- safety nets ---------- */
/* phones kill background tabs without warning, so save the moment the game is hidden */
function bgSave(){try{if(running&&!CAS.on)saveGame(false)}catch(_){}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)bgSave()});addEventListener('pagehide',bgSave);
/* a problem log the next developer can read (Settings, Problem log) */
const ERRLOG=(()=>{try{return JSON.parse(localStorage.getItem('hh_errors')||'[]')}catch(_){return[]}})();let errToast=false;
function logErr(msg,where){ERRLOG.push({t:new Date().toISOString(),v:'v21',m:String(msg).slice(0,300),w:String(where||'').slice(0,200),day:typeof dayCount!=='undefined'?dayCount:0});while(ERRLOG.length>20)ERRLOG.shift();
  try{localStorage.setItem('hh_errors',JSON.stringify(ERRLOG))}catch(_){}if(!errToast&&running){errToast=true;toast('err','Something hiccupped but the game kept going. Details are in Settings, Problem log.',4500)}}
addEventListener('error',e=>logErr(e.message,(e.filename||'').split('/').pop()+':'+e.lineno+':'+e.colno));addEventListener('unhandledrejection',e=>logErr(e.reason&&e.reason.message||e.reason,'promise'));
function openProblems(){inMenu=true;paused=true;const rows=ERRLOG.slice().reverse().map(e=>`<div class="note"><b>${e.t.slice(0,16).replace('T',' ')}</b> · day ${e.day}<br>${e.m.replace(/</g,'&lt;')}<br><small>${e.w.replace(/</g,'&lt;')}</small></div>`).join('')||'<p>No problems recorded. Nice.</p>';
  showScreen(`<div class="panel"><h2>Problem log</h2><p class="sub">If something breaks, the error lands here. Copy it and send it to whoever works on the game.</p>${rows}<button class="btn" data-pl="copy">Copy all</button><button class="btn" data-pl="clear">Clear</button><button class="btn pri" data-a="close">Close</button></div>`);
  scr.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.pl==='copy'){try{navigator.clipboard.writeText(JSON.stringify(ERRLOG,null,1));toast('pl','Copied.',1500)}catch(_){}}else if(b.dataset.pl==='clear'){ERRLOG.length=0;try{localStorage.removeItem('hh_errors')}catch(_){}openProblems()}else{if(running)closePanel();else{hideScreen();inMenu=false;paused=false}}}}
addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-problems]');if(!b)return;e.preventDefault();e.stopPropagation();openProblems()},true);
/* an on screen frame counter for testing on a real phone (Settings, Show frame rate) */
const FPS={n:0,t:0,draws:0,el:null,hooked:false};
function fpsHook(){if(FPS.hooked)return;FPS.hooked=true;for(const n of['drawArrays','drawElements']){const o=gl[n].bind(gl);gl[n]=(...a)=>{FPS.draws++;return o(...a)}}if(IB.ext){const o=IB.ext.drawArraysInstancedANGLE.bind(IB.ext);IB.ext.drawArraysInstancedANGLE=(...a)=>{FPS.draws++;return o(...a)}}}
function fpsTick(dt){if(!S.fps){if(FPS.el)FPS.el.style.display='none';return}fpsHook();if(!FPS.el){FPS.el=document.createElement('div');FPS.el.id='hhFps';document.body.appendChild(FPS.el)}FPS.el.style.display='';FPS.n++;FPS.t+=dt;
  if(FPS.t>=.5){const f=FPS.n/FPS.t;FPS.el.textContent=Math.round(f)+' fps · '+Math.round(FPS.draws/FPS.n)+' draws · detail '+(DR.level+1)+'/3 · '+cv.width+'×'+cv.height+(typeof ASTC1500!=='undefined'?' · ASTC '+(ASTC1500.ext?ASTC1500.used+' maps':'not supported'):'');FPS.n=0;FPS.t=0;FPS.draws=0}}
/* chunk building uses a time budget: fast on good phones, no stutter on slow ones */
function buildBudget(){const t0=performance.now(),lim=window.EsmaruPerf131?.enabled()?2:running&&!inMenu?5:14;let n=0;while(n<24&&processDirty(1)){n++;if(performance.now()-t0>lim)break}return n}
/* music on by default from this version (once; turn it off in Settings and it stays off) */
if(!S.v21){S.v21=1;S.music=true;if(S.weather===undefined)S.weather=true;if(S.haptics===undefined)S.haptics=true;try{saveSettings()}catch(_){}}
/* the overlay layers used above */
for(const id of['hhFade','hhVig','hhHurt']){if(!document.getElementById(id)){const d=document.createElement('div');d.id=id;document.body.appendChild(d)}}
/* people comment on the weather now and then */
const WX_LINES={rain:['Blasted rain. My washing is still out.','Good for the turnips, at least.','In you come, it is pouring!','My boots will never dry.'],storm:['Did you hear that thunder? Stay off the hill.','Get indoors, the sky is angry tonight.','The old oak got struck once, you know.'],snow:['Mind the ice by the well.','Snow on the roofs again. Pretty, but cold.','The children will want to make a snow knight.'],mist:['Cannot see my own hand in this mist.','Mist like this, the Pale Ones love it.','Stay on the road in this murk.']};
let wxSayT=12;{vibeTick=HH.host("vibeTick",vibeTick,"vibeTick#7");
HH.on("vibeTick:filter",function(__hhResult,dt){if(WX.kind==='clear'||bmOn||IN.on||inMenu)return;wxSayT-=dt;if(wxSayT>0)return;wxSayT=18+Math.random()*25;
  let best=null,bd=64;for(const e of ents){if(e.type!=='villager'||e.dead||e.hidden||e.v.sleeping)continue;const d=(e.x-P.x)**2+(e.z-P.z)**2;if(d<bd){bd=d;best=e}}
  if(best&&typeof npcSay==='function'){const L=WX_LINES[WX.kind];npcSay(best,L[(Math.random()*L.length)|0],3200)}},{id:"vibeTick@v101:7027",owner:"lead",order:7027,stage:"vibeTick#7",direct:1})}

/* ===================== FIGHTING: Red Dead fists, Kingdom Come weapons (v22) =====================
   The body controls translate physical RT strike, X kick and LT guard to logical slots 2, 0 and 7 (see
   padWalkRD and docs/CONTROLLER.md). The Kingdom Come attack directions and the combat rose are gone: enemies raise and
   drop a guard, a target plate shows it and the perfect block moment, a riposte or Master Strike right after it,
   three hit combos with names, stamina
   for every swing and block, slash, stab and blunt damage against armour, and a bow with no aim assist.
   Everything is first person, with your fists or weapon drawn in front of the camera. Fist fights knock
   people out instead of killing them. */
const CB={lock:null,soft:false,swing:null,block:false,blockT:-9,breakT:0,rip:null,combo:[],grap:null,dodge:null,dodgeCd:0,holster:false,arrows:[],aim:null,eagle:0,crouch:false,engaged:null,side:1,recent:0,msgT:0,wheel:null};
const cbNow=()=>performance.now()/1000;
/* weapon classes: fists, sword, heavy (axe, mace, pick) */
const WC={fists:{cls:'fists',mul:1,wind:.13,rec:.3,reach:1.95,stam:6,dt:'blunt'},/* v111 claudeA: the kick is a fists-class blow with more reach and push and a slower recovery */kick:{cls:'fists',kick:1,mul:.85,wind:.22,rec:.42,reach:2.35,stam:9,dt:'blunt'},sword:{cls:'sword',mul:1.25,wind:.27,rec:.42,reach:2.6,stam:10,dt:'slash'},axe:{cls:'heavy',mul:1.45,wind:.38,rec:.56,reach:2.45,stam:13,dt:'slash',axe:1},dagger:{cls:'dagger',mul:1.2,wind:.1,rec:.26,reach:2.05,stam:5,dt:'slash'},
  mace:{cls:'heavy',mul:1.3,wind:.37,rec:.52,reach:2.35,stam:12,dt:'blunt'},pick:{cls:'heavy',mul:.9,wind:.36,rec:.5,reach:2.35,stam:11,dt:'blunt'}};
/* combos (v111 claudeA): three landed blows in a row, by attack type, not by direction.
   p punch / light strike, P strong punch or strike (RB), k kick, K strong kick. */
const COMBOS={sword:[[['p','p','P'],'Mittelhaw'],[['k','p','P'],'Lower Strike']],heavy:[[['p','P'],'Crushing Blow'],[['k','p','P'],'Lower Strike']],
  fists:[[['p','p','P'],'One-two and Haymaker'],[['p','k','P'],'Elbow Uppercut'],[['k','p','p'],'Shoulder Throw']],dagger:[[['p','p','p'],'Flurry'],[['k','p','P'],'Gutting Cut']]};
/* new weapons: a stone and an iron mace (blunt, good against armour), a hunting bow and arrows */
TDMG.mace=[1,3,5,6];TNAME.mace='Mace';for(let t=2;t<=3;t++)defI('mace_'+t,TIER[t]+' Mace','tool',{tool:{type:'mace',tier:t,dmg:TDMG.mace[t]}});
defI('bow','Hunting Bow','tool',{tool:{type:'bow',tier:1,dmg:5}});defI('arrow','Arrow','mat');
RECIPES.push({out:'mace_2',n:1,need:{cobble:4,stick:2},bench:1},{out:'mace_3',n:1,need:{iron_ingot:3,stick:2},bench:1},{out:'bow',n:1,need:{stick:3,rope:2},bench:1},{out:'arrow',n:6,need:{stick:2,cobble:1}});
{const _ic=iconURL;iconURL=function(id){if(id!=='bow'&&id!=='arrow'&&!(id||'').startsWith('mace'))return _ic(id);if(iconCache[id])return iconCache[id];const c=document.createElement('canvas');c.width=c.height=16;const x=c.getContext('2d');const px=(a,b,col,w,h)=>{x.fillStyle=col;x.fillRect(a,b,w||1,h||1)};
  if(id==='bow'){for(let i=0;i<12;i++){const yy=2+i,xx=4+Math.round(Math.sin(i/11*Math.PI)*5);px(xx,yy,'#7a4e26',2,1)}px(5,2,'#e8dcc0',1,12)}
  else if(id==='arrow'){for(let i=0;i<10;i++)px(3+i,12-i,'#9a7044',1,1);px(12,2,'#8f939b',2,2);px(13,1,'#8f939b',1,1);px(2,12,'#d84',2,2)}
  else{const hd=id==='mace_2'?'#8f939b':'#cfdbe6';for(let i=0;i<9;i++)px(2+i,13-i,'#6b4a28',2,1);px(9,2,hd,5,5);px(8,4,hd,1,1);px(14,4,hd,1,1);px(11,1,hd,1,1);px(11,7,hd,1,1)}
  return iconCache[id]=c.toDataURL()}}
/* holstering puts your weapon away (fists), and maces count as weapons */
weapon=function(){if(CB.holster)return null;const h=held();return h&&h.kind==='tool'&&(h.tool.type==='sword'||h.tool.type==='axe'||h.tool.type==='mace'||h.tool.type==='dagger')?h:null};
function cbWeapon(){if(CB.holster)return null;const h=held();if(!h||h.kind!=='tool')return null;return WC[h.tool.type]?h:null}
function cbBow(){if(CB.holster)return null;const h=held();return h&&h.kind==='tool'&&h.tool.type==='bow'?h:null}
/* ---------- sounds ---------- */
const CBS={swish(heavy){noiseHit(heavy?.2:.13,heavy?.07:.05,heavy?1400:2600,'bandpass')},
  /* v106 mantecas: impacts defer to [AUDIO v106], which plays a material-specific sound when a combat event names the blow */
  punch(){legacyFoley106(()=>{noiseHit(.07,.2,380);tn(95,.09,.08,'sine',55)})},slash(){legacyFoley106(()=>{noiseHit(.08,.14,2200,'bandpass');tn(180,.07,.05,'triangle',90)})},blunt(){legacyFoley106(()=>{noiseHit(.1,.2,260);tn(70,.14,.11,'sine',40)})},
  clang(){legacyFoley106(()=>{tn(880,.18,.05,'square',840);tn(1320,.14,.03,'triangle');noiseHit(.05,.08,4200,'highpass')})},perfect(){tn(1760,.25,.05,'sine');tn(2640,.18,.025,'sine');noiseHit(.04,.06,5000,'highpass')},
  master(){tn(220,.5,.09,'sawtooth',110);tn(1760,.3,.04,'sine');noiseHit(.15,.2,900)},grunt(){tn(130+Math.random()*30,.16,.05,'sawtooth',90)},
  draw(){noiseHit(.5,.035,700,'bandpass')},twang(){tn(190,.22,.07,'triangle',95);noiseHit(.06,.08,2000,'bandpass')},thunk(){noiseHit(.06,.14,600);tn(150,.06,.05,'triangle',80)},
  ko(){legacyFoley106(()=>{tn(660,.4,.04,'sine',330);setTimeout(()=>tn(440,.5,.035,'sine',220),180)})}};
function cbMsg(t,cls){let m=$('#cbMsg');if(!m){m=document.createElement('div');m.id='cbMsg';document.body.appendChild(m)}m.className=cls||'';m.textContent=t;m.style.opacity='1';CB.msgT=1.6}
/* ---------- who can be fought ---------- */
function cbFoe(e){return e&&!e.dead&&!e.hidden&&(e.type==='husk'||e.type==='wanderer'||e.type==='burster'||e.type==='deer'||e.type==='rabbit'||e.type==='villager')}
function cbHostile(e){return e&&!e.dead&&((e.type==='husk'||e.type==='wanderer')&&(e.hostile||e.sm==='attack'||e.state==='hunt'||(e.wind||0)>0)||(e.brawl&&!e.brawl.ko))}
function cbProf(e){if(e.brawl)return{wind:.55,block:.45+(hasT(e,'brave')?.15:0),armor:e.v&&e.v.job&&(e.v.job.k==='guard'||e.v.job.k==='constable')?2:0};if(e.type==='wanderer')return{wind:.65,block:.55,armor:1};if(e.type==='husk')return{wind:.8,block:.32,armor:0};return{wind:1,block:0,armor:0}}
function cbFwd(){return[-Math.sin(P.yaw),-Math.cos(P.yaw)]}
function cbFacing(e){const[fx,fz]=cbFwd();const dx=e.x-P.x,dz=e.z-P.z,l=Math.hypot(dx,dz)||1;return(fx*dx+fz*dz)/l}
function cbFind(maxD,cone,skip){let best=null,bs=1e9;for(const e of ents){if(!cbFoe(e)||e===skip)continue;const d=Math.hypot(e.x-P.x,e.z-P.z);if(d>maxD)continue;const f=cbFacing(e);if(f<cone)continue;const s=d*(1.6-f)*(cbHostile(e)?.6:1);if(s<bs){bs=s;best=e}}return best}
function cbTarget(reach){if(CB.lock&&!CB.lock.dead&&Math.hypot(CB.lock.x-P.x,CB.lock.z-P.z)<=reach+.35)return CB.lock;return cbFind(reach+.2,.55)}
/* ---------- starting a swing ---------- */
function cbStart(kind){/* v105 codex: Sol may select an attack before its costs and timing are computed. */ kind=HH.filter('combat:swingKind',kind,{attacker:P,defender:CB.lock});if(!kickKind112(kind)&&cbWeapon()&&FIGHT106.on){endTest106('stopped',null);CB.holster=false;}if(body106Recovering(P)||CB.swing||CB.breakT>0||(CB.grap&&CB.grap.type==='held')||CB.td)return false;/* v111 claudeA: kinds are punch, slash, thrust, heavy (held RT), kick and heavykick (held X). There is no attack direction. */
  const kick=kind==='kick'||kind==='heavykick';if(!kick&&cbStartPre105(kind))return false;const w=kick?null:cbWeapon();const cls=kick?WC.kick:(kind==='punch'||!w)?WC.fists:WC[w.tool.type];
  const heavy=kind==='heavy'||kind==='heavykick';if(kick)kind='kick';else if(heavy)kind=cls.cls==='dagger'?'thrust':cls.cls==='fists'?'punch':'slash';
  const cost=(kind==='thrust'?cls.stam*.8:cls.stam)*(heavy?1.6:1);if(!isCreative()&&P.stam<cost*.5){cbMsg('Too tired to swing');return false}if(!isCreative())P.stam=Math.max(0,P.stam-cost);
  /* the side alternates by itself (left, right) only so the blow is animated from a hand; it never decides a hit or a block */
  CB.side=CB.side===1?-1:1;let side=CB.side,dir=side<0?3:1,straight=cls.cls==='fists'&&!kick&&!heavy;
  if(kick){dir=2;side=1}else if(heavy&&cls.cls==='fists'){side=1;dir=1}else if(heavy&&kind!=='thrust')dir=0;
  /* after a perfect block any blow is a riposte; a strong blow in that moment is a Master Strike (Martial 2) */
  let rip=false,master=false;if(CB.rip&&cbNow()<CB.rip.until){rip=true;master=heavy&&!kick&&(skill('martial')>=2||isCreative());CB.rip=null}
  const wind=(rip?.07:kind==='thrust'?cls.wind*.75:cls.wind)*(heavy?(kick?1.9:cls.cls==='heavy'?1.4:cls.cls==='fists'?2.3:1.8):1);CB.swing={kind:kick?'kick':cls.cls==='fists'?'punch':kind,kick,dir,side,straight,heavy,t:0,wind,dur:wind+cls.rec*(heavy?1.25:1),cls,w,hit:false,rip,master,reach:(kind==='thrust'?cls.reach+.25:cls.reach)+(heavy&&cls.cls==='dagger'?.35:0)};
  CB.recent=3;CBS.swish(cls.cls==='heavy'||heavy);try{const def=CB.lock||(typeof cbTarget==='function'?cbTarget(CB.swing.reach):null);CB.swing.tgt111=def||null;if(def&&typeof fireCombatStartIfNew==='function')fireCombatStartIfNew(P,def,cls.cls!=='fists')}catch(_){}return true}
/* ---------- landing a hit ---------- */
/* v111 claudeA: no blow lands through a wall, a trunk or a rock, either way (TEAM-PLAN section 2: no damage through solid cover) */
function cbClear111(e){return !e||lawLOS(e.x,e.y+1.15,e.z,P.x,P.y+1.15,P.z)}
function cbResolve(sw){CB._n=(CB._n||0)+1;const e=cbTarget(sw.reach);if(!e||!cbClear111(e)){CB._miss=(CB._miss||0)+1;return}const pf=cbProf(e);const b=e.brawl;ARENA104.st.sw++;
  const grabbed=CB.grap&&CB.grap.e===e&&CB.grap.type==='hold';const open=sw.rip||sw.master||grabbed||(e.stunT>0)||cbExhausted105(e)||(b&&(b.st==='stagger'||b.st==='grappled'));
  const winding=(e.wind||0)>0||(b&&b.st==='wind');
  /* v111 claudeA: no directions. A raised guard facing you stops any blow (COMBAT-SPEC 4.2 stays: decided, never dice, tier 3+ may parry).
     Openings are their own wind-up and recovery, a dropped guard, stagger and exhaustion. A kick into a raised guard crushes it:
     no harm, but it costs them far more guard and pushes them back; a strong kick breaks it outright. */
  if(!open&&!winding&&pf.block>0&&cbGuardUp111(e)){
    if(!sw.kick&&cbParryCheck104(e,sw))return;
    CB._blk=(CB._blk||0)+1;ARENA104.st.blk++;const T111=COMBAT_TUNING;
    if(e._hh31Brawl){const Bb=e._hh31Brawl;Bb.stam=(Bb.stam??60)-T111.blockCost*(sw.kick?T111.kickStam:1);if(Bb.stam<=0){Bb.stam=0;Bb.exh=cbNow()+T111.exhaustT;Bb.phase='exhausted'}}
    e.blockT=.35;if(sw.kick)CBS.blunt();else CBS.clang();burstCol(e.x,e.y+1.3,e.z,[1,.9,.5],3,3);
    const crush=sw.kick?(sw.heavy?999:T111.kickGuard):(sw.cls.cls==='heavy'?26:16)*(sw.heavy?1.5:1);e.cst=(e.cst??100)-crush;CB.combo.length=0;if(PAD.on)rumble(.3,.5,90);
    if(sw.kick){const dx=e.x-P.x,dz=e.z-P.z,l=Math.hypot(dx,dz)||1;e.vx=(e.vx||0)+dx/l*(sw.heavy?5:3.5);e.vz=(e.vz||0)+dz/l*(sw.heavy?5:3.5)}
    if(e.cst<=0){e.cst=60;cbStagger(e,1);e.gu=false;e.guT=1;cbMsg(talkLabel105('guard.broken',{faction:groupOf(e),name:e.v&&e.v.name}),'good')}else cbMsg(talkLabel105(sw.kick?'guard.kicked':'guard.up',{faction:groupOf(e),name:e.v&&e.v.name}),sw.kick?'good':'bad');
    try{HH.run('combat:guard',{who:hookId102(e),side:0})}catch(_){}try{fireCombatHit102(P,e,{zone:'guard',damage:0,weapon:sw.cls.cls,item:CB.imp105&&!sw.kick?CB.imp105.label:sw.cls.cls==='fists'?'fist':(sw.w&&sw.w.tool.type)||sw.cls.cls,heavy:!!sw.heavy,blocked:true,parried:false,lethal:false,move:sw.kick?'kick':sw.kind})}catch(_){}return}
  /* combos */
  const cl=sw.cls.cls;let combo=null;{const code=sw.kick?(sw.heavy?'K':'k'):(sw.heavy?'P':'p');CB.combo.push({d:code,t:cbNow()});CB.combo=CB.combo.filter(c=>cbNow()-c.t<1.8).slice(-3);
    for(const[seq,name]of COMBOS[cl]||[]){const n=seq.length,tail=CB.combo.slice(-n);if(tail.length===n&&seq.every((d,i)=>tail[i].d===d)){combo=name;CB.combo.length=0;break}}}
  cbHitRaise111(e);
  let mul=sw.master?2.6:combo?2.2:sw.rip?1.45:1;if(grabbed)mul*=1.4;if(sw.heavy)mul*=cl==='heavy'?1.75:1.6;if(sw.fin)mul*=2.6;if(sw.kick)mul*=COMBAT_TUNING.kickMul;
  const armor=pf.armor||0;const dt=sw.kind==='thrust'?'stab':sw.cls.dt;const arm=dt==='blunt'?1:dt==='stab'?1-armor*.12:1-armor*.25;
  if(sw.master){CBS.master();cbMsg('Master Strike!','master');if(PAD.on)rumble(.9,.6,260);addXP('martial',4)}else if(combo){CBS.master();cbMsg(combo+'!','combo');addXP('martial',3)}else if(sw.rip)cbMsg('Riposte','good');
  const hk=(sw.master||combo||(sw.heavy&&cl!=='dagger')||(cl==='heavy'&&Math.random()<.5))?'heavy':(sw.kind==='thrust'||sw.heavy&&cl==='dagger')?'stab':sw.kick?'body':cl==='fists'?(sw.heavy?'upper':'head'):'slash';
  const HZ=cbZone(sw,e);e.hitKind=HZ.zone==='gut'?(sw.kind==='thrust'||cl==='dagger'?'stab':'body'):hk==='heavy'?'heavy':HZ.zone==='head'&&cl==='fists'?(HZ.chin?'upper':'head'):hk;e.hitDur=e.hitKind==='heavy'?.62:e.hitKind==='stab'?.72:e.hitKind==='body'?.58:e.hitKind==='slash'?.48:.36;e.hitT=e.hitDur;e.hitSide=sw.dir===3?1:-1;
  cbReact(e,HZ.F,HZ.K*(sw.heavy?1.3:1)*(combo?1.3:1)*(sw.master?1.6:1),HZ.zone,{chin:HZ.chin});if(cl!=='fists'||sw.heavy||combo)cbBlood(e,HZ.F,HZ.zone,cl==='fists'?2:dt==='blunt'?3:6);if(cl!=='fists'&&(dt!=='blunt'||hk==='heavy'))cbWound(e,HZ.zone);cbKick((sw.side||1)*(hk==='heavy'?.03:.014),hk==='heavy'?.022:.01);VB.hs=Math.max(VB.hs||0,hk==='heavy'||sw.master?.07:cl==='fists'?.025:.04);
  if(cl!=='fists'&&(dt==='slash'||dt==='stab')&&e.type!=='villager'){e.bleed={t:hk==='stab'?6:4,dps:Math.max(.3,(sw.w?sw.w.tool.dmg:2)*.12)}}if(cl==='fists')CBS.punch();else if(dt==='blunt')CBS.blunt();else CBS.slash();if(PAD.on&&!sw.master)rumble(.45,.35,110);buzz(16);
  if(e.type==='villager'){
    if(cl!=='fists'){const before=e.hp??(e.def.hp||20);strike(e);const after=e.hp??before;try{if(typeof fireCombatHit102==='function')fireCombatHit102(P,e,{zone:HZ.zone,damage:Math.max(0,before-after),weapon:cl,item:(sw.w&&sw.w.tool.type)||cl,heavy:!!sw.heavy,blocked:false,parried:false,lethal:!!(e.dead||e._dyT)})}catch(_){}if(!e.dead&&!e._dyT&&after<before){if(dt!=='blunt')e.bleed={t:hk==='stab'?7:5,dps:.9};if(!cbLawman(e)&&!e.flee&&Math.random()<.8)cbFlee(e,12,'hurt')}return}
    const str=skill('strength')||0;const dmg=combatDamage105((COMBAT_TUNING.punch+str*1.6+Math.random()*4)*mul*arm*(sw.kick?1:imp105Mul()),P,e,'fists'); /* v105 codex: damage query before subtraction. */if(!e.brawl)cbBrawl(e,'player');if(!e.brawl){if(!e.v.struckBy){e.v.struckBy=1;punch(e)}return}
    if(!e.brawl.hit){e.brawl.hit=1;if(!CB.imp105||sw.kick)punch(e)}e.brawl.hp-=dmg;if(!sw.kick&&imp105Hit(e))return;e.hurt=.3;burstCol(e.x,e.y+1.5,e.z,[.75,.15,.1],2,2);const dx=e.x-P.x,dz=e.z-P.z,l=Math.hypot(dx,dz)||1,kb=combo||sw.master?5:sw.kick?(sw.heavy?6:4.5):2.5;e.vx+=dx/l*kb;e.vz+=dz/l*kb;
    if(e.brawl.st==='wind'&&(sw.master||combo||sw.heavy||sw.kick||Math.random()<.5)){e.brawl.st='stagger';e.brawl.t=.45}if(combo||sw.master||sw.kick&&sw.heavy||sw.heavy&&Math.random()<.4)cbStagger(e,sw.heavy?.9:1.1);addXP('martial',1);addXP('strength',1);
    try{if(typeof fireCombatHit102==='function')fireCombatHit102(P,e,{zone:HZ.zone,damage:dmg,weapon:cl,item:CB.imp105&&!sw.kick?CB.imp105.label:'fist',heavy:!!sw.heavy,blocked:false,parried:false,lethal:false,move:sw.kick?'kick':sw.kind})}catch(_){}if(e.brawl.hp<=0)cbKO(e);return}
  const base=cl==='fists'?1.4+(skill('strength')||0)*.15:Math.max(1,sw.w.tool.dmg)*sw.cls.mul;const dmg=combatDamage105(base*mul*arm,P,e,cl); /* v105 codex: damage query before subtraction. */
  e.hp-=dmg;e.hurt=.3;if(e.type==='husk'){e.prov=40;e.sm='attack'}const dx=e.x-P.x,dz=e.z-P.z,l=Math.hypot(dx,dz)||1;const kb=sw.master||combo?7:sw.kick?5.5:cl==='fists'?3:4.5;e.vx+=dx/l*kb;e.vz+=dz/l*kb;if(e.onGround)e.vy=3.2*launchScale1145;
  burstCol(e.x,e.y+e.def.h*.6,e.z,[.72,.1,.08],cl==='fists'?2:4,2.4);if(e.type==='wanderer'){tribe.agg=Math.min(1,tribe.agg+.3);e.angry=30}if(e.type==='rabbit'||e.type==='deer')e.state='flee';
  if(winding&&(sw.master||combo||cl==='heavy'||sw.heavy||sw.kick||Math.random()<.35))e.wind=0;if(sw.master||combo)cbStagger(e,1.3);
  if(hk==='heavy'&&e.hp>0&&(e.hp<(e.def.hp||10)*.5||sw.master)&&Math.random()<.65){e.knT=1.7;e.knD=1.7;e.stunT=1.7;e.wind=0;cbMsg(cl==='heavy'?'Knocked down':'Down they go','good')}addXP('martial',1);try{if(typeof fireCombatHit102==='function')fireCombatHit102(P,e,{zone:HZ.zone,damage:dmg,weapon:cl,item:cl==='fists'?'fist':(sw.w&&sw.w.tool.type)||cl,heavy:!!sw.heavy,blocked:false,parried:false,lethal:e.hp<=0,move:sw.kick?'kick':sw.kind})}catch(_){}}
function cbStagger(e,t){if(e.brawl){e.brawl.st='stagger';e.brawl.t=t;e.brawl.wind=0}else{e.stunT=t;e.wind=0}}
/* ---------- fist fights with villagers (they end in a knockout, not a death) ---------- */
function cbBrawl(e,who){if(!e||e.type!=='villager'||e.dead)return;/* v109 codex: children cannot join Dark Path brawls. */if(treeActive109()&&(!Number.isFinite(e.v.age)||e.v.age<18))return;if(e.brawl&&!e.brawl.ko)return;const v=e.v;
  if((v.age||30)<14){v.scared=dayCount;cbFlee(e,12,'child');return}
  if(who==='player'&&cbWeak(e)){v.scared=dayCount;cbFlee(e,10+Math.random()*4,'fight');return}
  e.brawl={hp:cbBrawlHp105(e),hpMax:cbBrawlHp105(e),st:'guard',t:0,wind:0,cd:.9+Math.random(),hit:0,ko:0};e.gu=undefined;e.cst=100;CB.lock=CB.lock||e;CB.recent=6;
  npcSay(e,who==='them'?pick(['That is it! Put them up!','You asked for this!','Right then. Fists up.','You will not walk away from this.']):pick(['Oh, you want a fight?','Come on then!','You first, then.','Fine. Let us settle it.']),2400);emote(e,'',3);bumpFeel&&bumpFeel(e,'anger',30,'a fist fight','you');try{if(typeof fireCombatStartIfNew==='function')fireCombatStartIfNew(who==='player'||!who?P:e,e,false)}catch(_){}}
function cbKO(e){const b=e.brawl;b.ko=koTime105();b.st='ko';CBS.ko();emote(e,'',7);cbMsg(e.v.name+' is knocked out','good');addXP('martial',3);addXP('strength',2);try{if(typeof fireCombatEvent==='function')fireCombatEvent('ko',hookCombatPayload102('ko',P,e,{lethal:false}))}catch(_){}
  for(const w of witnessesAt(e.x,e.z))if(w!==e&&Math.random()<.5)fightSay105(w,pick(['What a punch!','Someone fetch the healer!','Fight! Fight!']),2200);if(CB.lock===e)CB.lock=null}
function cbEndBrawl(e,msg){if(!e.brawl)return;e.brawl=null;e._staffless111=0;if(DIS111.e===e)DIS111.e=null;e.koT=0;if(msg)npcSay(e,msg,2600);if(CB.lock===e&&!CB.soft)CB.lock=null;try{if(typeof fireCombatEnd102==='function')fireCombatEnd102(P,e,{why:msg||'brawl-end'})}catch(_){}}
/* the villager's side of a fist fight, and stunned enemies; runs in place of their normal brain */
function cbAI(e,dt){
  if(e.stunT>0){e.stunT-=dt;e.wind=0;e.dirx=e.dirz=0;return true}
  if(e.flee){const f=e.flee;f.t-=dt;const dx=e.x-P.x,dz=e.z-P.z,d=Math.hypot(dx,dz)||1;if(f.t<=0||d>28){e.flee=null;e.fleeCd=cbNow()+35;return false}e.working=false;steer(e,e.x+dx/d*4,e.z+dz/d*4,d<10?3.9:3.1,dt);return true}
  const b=e.brawl;if(!b)return false;const dx=P.x-e.x,dz=P.z-e.z,d=Math.hypot(dx,dz);e.koT=b.ko>0?1:0;
  if(b.rec>0)b.rec-=dt;if(b.ko>0){b.koP=Math.min(1,(b.koP||0)+dt*2.2);b.ko-=dt;e.dirx=e.dirz=0;e.wind=0;if(b.ko<=0){koWake105(e);cbEndBrawl(e,pick(['Ugh... my head...','Alright, alright. You win.','I will remember this.']))}return true}
  if(d>13||e.v.sleeping){cbEndBrawl(e,d>13?'And stay away!':'');return false}
  faceTo(e,dx,dz,9,dt);
  if(b.st==='stagger'||b.st==='grappled'){b.t-=dt;if(b.t<=0)b.st='guard';return true}
  e.working=b.st==='wind';if(b.st==='wind'){b.wind+=dt;e.wind=b.wind;if(b.wind>=.55){b.st='guard';b.wind=0;e.wind=0;b.rec=.3;b.lastSide=cbSideOf(e.cad);b.lastDir=e.cad;b.cd=.85+Math.random()*1.4;if(d<2.25)cbFistHit(e,4.5+(hasT(e,'hotheaded')?2:0)+(hasT(e,'brave')?1:0))}return true}
  if(d>1.85)steer(e,P.x,P.z,2.7,dt);else if(d<1.15)steer(e,e.x-dx,e.z-dz,1.6,dt);
  b.cd-=dt;if(b.cd<=0&&d<2.35){if(!CB.grap&&Math.random()<.12){CB.grap={e,type:'held',t:2.4,mash:0,need:5+Math.round((hasT(e,'brave')?2:0)+Math.random()*2)};b.st='grappled';b.t=2.4;CBS.grunt();cbMsg('Grabbed! Tap '+bn(1)+' fast to break free','bad');try{fireCombatEvent('grab',hookCombatPayload102('grab',e,P,{broke:false}))}catch(_){}}
    else{b.st='wind';b.wind=0;e.cad=Math.random()<.5?1:3;e.cadS=Math.random()<.45}}
  return true}
const _dpBase=damagePlayer;
function cbFistHit(e,dmg){if(!cbClear111(e))return;dmg*=cbDmg104(e);ARENA104.st.att++;impNpcBlow105(e);const dodged=!!(CB.dodge&&CB.dodge.t<.34),def=cbDefend(e,dmg,'fists'),heavy=!!(e._hh31Brawl&&e._hh31Brawl.att==='heavy');
  try{fireCombatHit102(e,P,{zone:'body',damage:def?0:dmg,item:e._imp105?e._imp105.label:'fist',heavy,blocked:def&&!dodged,parried:false,dodged:def&&dodged,lethal:false})}catch(_){}if(def)return;ARENA104.st.hit++;cbPlayerHurt(e,dmg,e._imp105&&e._imp105.heavy?'blunt':'fists')}
function cbPlayerHurt(e,dmg,src){dmg=combatDamage105(dmg,e,P,src); /* v105 codex: incoming melee shares the query. */ const hs=e&&e.cad===1?-1:e&&e.cad===3?1:(Math.random()<.5?-1:1);cbKick(hs*(e&&e.cad===0?.02:.055),e&&e.cad===0?.07:e&&e.cad===2?-.03:.035);CB.jolt=.3;if(src==='fists'&&P.hp-dmg<12){dmg=Math.max(0,P.hp-12);_dpBase(dmg,src,e.x,e.z);cbLose(e);return}_dpBase(dmg,src,e.x,e.z);CB.combo.length=0}
function cbLose(e){FIGHT105.outcome='loss';try{fireCombatEvent('ko',hookCombatPayload102('ko',e,P,{lethal:false}))}catch(_){}blink();toast('ko','You were knocked down. '+e.v.name+' wins this one.',3500);npcSay(e,pick(['Stay down!','That will teach you.','Had enough?','Stay there. It is finished.','Learn something from it.']),2600);cbEndBrawl(e);P.fun=Math.max(0,(P.fun||0)-10);
  P.stam=10}
/* blocking, perfect blocks and dodges against any melee hit */
function cbDefend(e,dmg,src){const now=cbNow();
  if(CB.dodge&&CB.dodge.t<.34){cbMsg('Dodged','good');return true}
  if(CB.block&&CB.breakT<=0&&cbFacing(e)>.2){const t=now-CB.blockT;
    if(t<cbPerfectWin105()){CBS.perfect();cbMsg('Perfect block','perfect');if(PAD.on)rumble(.2,.8,120);buzz(20);CB.rip={e,until:now+.7};if(e.brawl){e.brawl.st='stagger';e.brawl.t=.5}else{e.stunT=.45;e.wind=0}addXP('martial',2);return true}
    CBS.clang();const cost=dmg*2.6;if(!isCreative())P.stam-=cost;if(P.stam<0){P.stam=0;CB.breakT=.9;cbMsg('Guard broken','bad');_dpBase(dmg*.5,src,e.x,e.z);return true}if(e&&e._hh31Brawl&&e._hh31Brawl.att==='heavy'){CB.breakT=.9;cbMsg('Guard broken','bad');P.stam=Math.max(0,P.stam-20)}_dpBase(dmg*COMBAT_TUNING.blockChip,src,e.x,e.z);if(PAD.on)rumble(.4,.3,90);return true}
  return false}
/* hits from the Pale go through the same blocking rules */
damagePlayer=function(n,src,fx,fz){if(fx!==undefined&&/pale|hit/i.test(src||'')){let at=null,bd=9;for(const e of ents){if(e.dead||!(e.type==='husk'||e.type==='wanderer'||e.type==='villager'))continue;const d=(e.x-fx)**2+(e.z-fz)**2;if(d<bd){bd=d;at=e}}
    if(at&&cbDefend(at,n,src))return;if(at&&n>0){cbKick((Math.random()<.5?-1:1)*.05,.03);CB.jolt=.3}}return _dpBase(n,src,fx,fz)};
/* ---------- grapples (Red Dead Triangle, Kingdom Come clinch) ---------- */
function cbGrapple(){const e=cbTarget(1.9);if(!e||e.type==='rabbit'||e.type==='deer')return;if(!isCreative()&&P.stam<10){cbMsg('Too tired');return}if(!isCreative())P.stam-=12;CBS.grunt();
  if(CB.grap&&CB.grap.type==='hold'&&CB.grap.e===e){/* second Triangle: throw them */const dx=e.x-P.x,dz=e.z-P.z,l=Math.hypot(dx,dz)||1;e.vx+=dx/l*9;e.vz+=dz/l*9;e.vy=4*launchScale1145;CB.grap=null;cbStagger(e,1.2);
    if(e.brawl){e.brawl.hp-=14;if(e.brawl.hp<=0)cbKO(e)}else{e.hp-=2}cbMsg('Thrown!','combo');CBS.blunt();return}
  if(e.type==='villager'&&!e.brawl){cbBrawl(e,'player');if(!e.brawl)return;punch(e);e.brawl.hit=1}
  const b=e.brawl;const winding=(e.wind||0)>0||(b&&b.st==='wind');
  if(winding&&Math.random()<.55){CB.grap={e,type:'held',t:2.2,mash:0,need:6};if(b){b.st='grappled';b.t=2.2}cbMsg('Countered! Tap '+bn(1)+' fast to break free','bad');try{fireCombatEvent('grab',hookCombatPayload102('grab',e,P,{broke:false,counter:true}))}catch(_){}return}
  CB.grap={e,type:'hold',t:1.5};try{fireCombatEvent('grab',hookCombatPayload102('grab',P,e,{broke:false}))}catch(_){}if(b){b.st='grappled';b.t=1.5}else{e.stunT=1.5;e.wind=0}cbMsg('Grappled: punch now, or '+bn(3)+' again to throw','good')}
function cbMash(){const g=CB.grap;if(!g||g.type!=='held')return false;g.mash++;CBS.grunt();if(PAD.on)rumble(.2,.2,40);if(g.mash>=g.need){CB.grap=null;cbStagger(g.e,1);cbMsg('Broke free!','good');try{fireCombatEvent('grab',hookCombatPayload102('grab',g.e,P,{broke:true}))}catch(_){}}return true}
/* ---------- dodges (Red Dead combat dive) ---------- */
function cbDodge(dx,dz){if(body106Recovering(P)||CB.dodgeCd>0||(!isCreative()&&P.stam<10))return;const l=Math.hypot(dx,dz)||1;CB.dodge={x:dx/l,z:dz/l,t:0,side:(dx*Math.cos(P.yaw)-dz*Math.sin(P.yaw))>=0?1:-1};CB.dodgeCd=.6;if(!isCreative())P.stam-=14;noiseHit(.12,.06,900);CB.block=false;
  /* v106 sol: combat:dodge for sound and animation; side is the player's right (1) or left (-1) */combatEv106('dodge',P,CB.lock||null,{side:(dx*Math.cos(P.yaw)-dz*Math.sin(P.yaw))>=0?1:-1})}
/* ---------- the bow (Kingdom Come style: hold to draw, no aim help, it shakes if you hold too long) ---------- */
function cbAim(on){if(on&&cbBow()){if(!CB.aim){if(!isCreative()&&!(inv.arrow>0)){toast('arrow','No arrows. Craft some: 2 sticks and 1 cobble make 6.',2600);return}CB.aim={t:0};CBS.draw()}}else if(!on)CB.aim=null}
function cbFire(){if(body106Recovering(P))return;const a=CB.aim;if(!a||!cbBow())return;CB.aim=null;if(!isCreative()){if(!(inv.arrow>0))return;takeItem('arrow',1)}const draw=Math.min(1,a.t/.85);if(draw<.15)return;
  const ld=lookDir();const sp=16+22*draw;CB.arrows.push({x:camEx+ld[0]*.5,y:camEy-.06+ld[1]*.5,z:camEz+ld[2]*.5,vx:ld[0]*sp,vy:ld[1]*sp,vz:ld[2]*sp,life:8,stuck:false,dmg:3+9*draw});CBS.twang();if(PAD.on)rumble(.1,.4,80);CB.recent=3}
function cbArrows(dt){for(const a of CB.arrows){if(a.stuck){a.life-=dt;continue}a.life-=dt;const steps=3;for(let s=0;s<steps;s++){a.vy-=9.8*dt/steps;a.x+=a.vx*dt/steps;a.y+=a.vy*dt/steps;a.z+=a.vz*dt/steps;
    if(solidAt(Math.floor(a.x),Math.floor(a.y),Math.floor(a.z))){a.stuck=true;a.life=6;CBS.thunk();break}
    let hit=null;for(const e of ents){if(e.dead||e.hidden)continue;const h=e.def.h,w=e.def.w+.22;if(Math.abs(a.x-e.x)<w&&Math.abs(a.z-e.z)<w&&a.y>e.y&&a.y<e.y+h){hit=e;break}}
    if(hit){a.life=0;cbArrowHit(hit,a);break}}}CB.arrows=CB.arrows.filter(a=>a.life>0)}
function cbArrowHit(e,a){if(e?.v)e._armedHarm112=true;CBS.thunk();burstCol(a.x,a.y,a.z,[.7,.1,.08],3,2);const head=a.y>e.y+e.def.h*.82;const dmg=combatDamage105(a.dmg*(head?2:1)*(e.type==='villager'?2:1),P,e,'arrow'); /* v105 codex: query final arrow damage once. */ if(head)cbMsg('Headshot','combo');
  if(e.type==='villager'){if(e.hp===undefined)e.hp=e.def.hp||20;e.hp-=dmg;e.hurt=.3;if(!e.v.struck){e.v.struck=1;npcSay(e,pick(ASSAULT105),2400);crime('assault',e.x,e.z,e)}if(e.hp<=0)murder(e);return}
  e.hp-=dmg;e.hurt=.3;if(e.type==='husk'){e.prov=40;e.sm='attack'}if(e.type==='wanderer'){tribe.agg=Math.min(1,tribe.agg+.3);e.angry=30}if(e.type==='rabbit'||e.type==='deer')e.state='flee';addXP('martial',1)}
/* ---------- Red Dead social focus: Square greet (or defuse), Circle antagonize, again to fight ---------- */
function cbAntag(e){if(!e)return;const v=e.v;const last=v.antag&&performance.now()-v.antag<9000;if(last&&!e.brawl){/* second Circle: throw the first punch */cbBrawl(e,'player');if(e.brawl){cbStart('punch')}return}
  const r=antagonize(e,'insult');if(r&&r.say)npcSay(e,r.say,2600);if(!e.brawl&&(hasT(e,'hotheaded')||friendOf(e)<-25)&&Math.random()<.6)setTimeout(()=>cbBrawl(e,'them'),700)}
/* hotheads used to land a free punch when antagonized; now they start a proper fist fight */
{const _an=antagonize;antagonize=function(e,how){if(hasT(e,'hotheaded')&&!e.brawl){const v=e.v;v.antag=performance.now();addFriend(e,-4);addStanding(groupOf(e),-.6,'antagonize',{witnesses:[e]});setTimeout(()=>cbBrawl(e,'them'),500);return{ok:0,say:pick(['Say that again!','You want a fight? You have one!'])}}return _an(e,how)}}
/* the old tap or hold attack on creatures now swings with direction, blocking and combos */
{const _at=attack;attack=function(e){if(e.type==='villager')return _at(e);if(CB.swing)return;cbStart(cbWeapon()?'slash':'punch')}}
/* v111 claudeA: crouching (B) only hides you behind real cover. Close by (4 m at night, 7 m by day) people still notice you;
   beyond that a crouched player is unseen only if something solid blocks their line of sight. Crouching in the open hides nothing. */
{const _wa=witnessesAt;witnessesAt=function(x,z){const W=_wa(x,z);if(!CB.crouch)return W;return W.filter(e=>Math.hypot(e.x-P.x,e.z-P.z)<(skyDay()<.35?4:7)||lawLOS(e.x,e.y+1.5,e.z,P.x,P.y+.95,P.z))}}
/* ---------- the combat tick ---------- */
function combatTick(dt){if(!running||bmOn||IN.on||inMenu){if(!inMenu){CB.lock=null;CB.aim=null}CB.block=false;CB.msgT=0;const message=$('#cbMsg');if(message)message.style.opacity='0';cbHud(null);document.body.classList.remove('cbOn');return}const now=cbNow();
  if(CB.msgT>0){CB.msgT-=dt;if(CB.msgT<=0){const m=$('#cbMsg');if(m)m.style.opacity='0'}}
  CB.recent-=dt;if(CB.jolt>0)CB.jolt-=dt;{const kd=Math.exp(-11*dt);VB.ky=(VB.ky||0)*kd;VB.kp=(VB.kp||0)*kd}CB.breakT-=dt;CB.dodgeCd-=dt;
  if(CB.swing){const s=CB.swing;s.t+=dt;if(!s.hit&&s.t>=s.wind){s.hit=true;cbResolve(s)}if(CB.swing===s&&s.taps)HH.closeCombat.follow(s);if(CB.swing===s&&s.t>=s.dur)CB.swing=null}
  if(CB.dodge){const d=CB.dodge;d.t+=dt;if(d.t<.22){P.vx=d.x*9;P.vz=d.z*9}if(d.t>.4)CB.dodge=null}
  if(CB.grap){const g=CB.grap;g.t-=dt;if(!g.e||g.e.dead){CB.grap=null}else if(g.t<=0){if(g.type==='held'){CB.grap=null;cbPlayerHurt(g.e,6,g.e.type==='villager'?'fists':'hit');cbMsg('Thrown off balance','bad');P.vx+=Math.sin(P.yaw)*5;P.vz+=Math.cos(P.yaw)*5}else CB.grap=null}}
  if(CB.block&&!isCreative())P.stam=Math.max(0,P.stam-dt*3);
  if(CB.aim){CB.aim.t+=dt;if(CB.aim.t>2.6){const k=Math.min(1,(CB.aim.t-2.6)/2)*.0035;P.yaw+=Math.sin(now*2.3)*k;P.pitch+=Math.cos(now*1.7)*k*.8}}
  cbArrows(dt);
  /* lock on: keep facing the target */
  if(CB.lock&&(CB.lock.dead||CB.lock.hidden||Math.hypot(CB.lock.x-P.x,CB.lock.z-P.z)>13||(CB.lock.brawl&&CB.lock.brawl.ko))){CB.lock=null;CB.soft=false}
  /* touch players get a soft lock when something is fighting them */
  if(!PAD.on){let foe=null,bd=4.2;for(const e of ents){if(!cbHostile(e))continue;const d=Math.hypot(e.x-P.x,e.z-P.z);if(d<bd){bd=d;foe=e}}CB.engaged=foe;if(foe&&!CB.lock){CB.lock=foe;CB.soft=true}else if(!foe&&CB.soft){CB.lock=null;CB.soft=false}}
  if(CB.lock){const e=CB.lock;const dx=e.x-P.x,dz=e.z-P.z;const ty=Math.atan2(-dx,-dz);let d=ty-P.yaw;while(d>Math.PI)d-=6.2832;while(d<-Math.PI)d+=6.2832;P.yaw+=d*Math.min(1,(CB.soft?5:COMBAT_TUNING.lockTurn)*dt);
    const dist=Math.hypot(dx,dz)||1;const tp=Math.atan2((e.y+(e.def?e.def.h*.62:1.1))-(P.y+P.eye),dist);P.pitch+=(tp-P.pitch)*Math.min(1,4*dt)}
  /* v111: enemies raise and drop a guard (cbGuardTick111) and telegraph their wind-up */
  for(const e of ents){if(e.dead||!(cbHostile(e)||e.brawl))continue;if(Math.hypot(e.x-P.x,e.z-P.z)>14)continue;cbGuardTick111(e,dt);
    e.cst=Math.min(100,(e.cst??100)+dt*COMBAT_TUNING.guard111.regen);const w=e.wind||0;if((e._pw||0)>0&&w<=0&&!e.brawl)e.rec=.3;e._pw=w;if(e.rec>0)e.rec-=dt;if(e.hitT>0)e.hitT-=dt;if(e.blockT>0)e.blockT-=dt;if(w>0&&!e._aw){e._aw=1;if(e.cad===undefined||!e.brawl)e.cad=Math.random()<.5?1:3}if(w<=0)e._aw=0}
  if(CB.eagle>0){CB.eagle-=dt;if(CB.eagle<=0)document.body.classList.remove('eagle')}
  cbHud(CB.lock||CB.engaged)}
/* ---------- v111 claudeA: the target plate (replaces the combat rose; no directions) ----------
   Under the crosshair while you fight: a shield that is solid while their guard is up and opens (gold, OPEN) when you can hit;
   a ring that fills while they wind up a blow, turns gold in the perfect-block moment and red for a strong blow (STRONG);
   their health, their guard strength (kicks wear it) and your stamina. */
function cbWind111(e){const B=e._hh31Brawl,O=e._orig106;if(O&&origFighter106(e)){if(O.ph!=='wind'||!O.mv||O.hit)return{t:0,w:1,heavy:false};/* the blow lands at its contact frame, not at the end of the wind-up */const c=contact106(O.k),L=lesson106(e),w0=Math.max(.3/c,L&&L.wind&&O.k===L.only?L.wind:O.mv.wind);return{t:O.t,w:w0*c,heavy:O.k==='sweep'||O.k==='clinch'}}
  if(B&&e.brawl){if(B.phase!=='wind')return{t:0,w:1,heavy:false};const A=COMBAT_TUNING.atk[B.attackKind==='kick'?'kick':(B.att||'strike')];return{t:B.t,w:(A&&A.wind)||.55,heavy:B.att==='heavy'}}
  const pf=cbProf(e),w=e.brawl?e.brawl.wind:(e.wind||0);return{t:w,w:pf.wind<1?pf.wind:.55,heavy:false}}
function cbHud(e){let r=$('#cbPlate');if(!r){r=document.createElement('div');r.id='cbPlate';r.innerHTML='<svg viewBox="-22 -22 44 44"><circle class="ring" r="17"/><circle class="fill" r="17" pathLength="100"/><path class="shd" d="M0 -10 L8.5 -6 L7.5 4 L0 11 L-7.5 4 L-8.5 -6 Z"/></svg><b class="lab"></b><div class="bars"><i class="hp"><u></u></i><i class="gd"><u></u></i><i class="st"><u></u></i></div>';document.body.appendChild(r)}
  const show=e&&!e.dead&&(cbHostile(e)||(e.brawl&&!e.brawl.ko)||(CB.lock===e&&e.type!=='villager'));if(!show){if(r.style.display!=='none')r.style.display='none';return}
  if(!toScreen(e.x,e.y+1,e.z)){r.style.display='none';return}r.style.display='';
  const W=cbWind111(e),prog=W.t>0?Math.min(1,W.t/W.w):0,left=W.w-W.t,up=cbGuardUp111(e),rip=!!(CB.rip&&cbNow()<CB.rip.until);
  const perfect=prog>0&&left<=cbPerfectWin105()+.05&&left>-.05,open=!up&&prog<=0;
  r.classList.toggle('up',up&&prog<=0);r.classList.toggle('open',open);r.classList.toggle('inc',prog>0);r.classList.toggle('heavy',prog>0&&W.heavy);r.classList.toggle('now',perfect);r.classList.toggle('rip',rip);
  r.querySelector('.fill').style.strokeDasharray=(prog*100).toFixed(1)+' 100';
  const lab=rip?talkLabel105('plate.riposte',{}):perfect?talkLabel105('plate.now',{}):prog>0&&W.heavy?talkLabel105('plate.strong',{}):open?talkLabel105('plate.open',{}):'';const lb=r.querySelector('.lab');if(lb.textContent!==lab)lb.textContent=lab;
  const hp=e.brawl?e.brawl.hp/(e.brawl.hpMax||100):(e.hp??e.def.hp)/(e.def.hp||10);r.querySelector('.hp u').style.width=Math.max(0,Math.min(100,hp*100)).toFixed(0)+'%';
  r.querySelector('.gd u').style.width=Math.max(0,Math.min(100,e.cst??100)).toFixed(0)+'%';r.querySelector('.st u').style.width=Math.round(Math.max(0,P.stam))+'%'}
/* ---------- first person view model: your fists or weapon ---------- */
const VMM=new Float32Array(16);
function vmEuler(rx,ry,rz){rx=-rx;const cx=Math.cos(rx),sx=Math.sin(rx),cy=Math.cos(ry),sy=Math.sin(ry),cz=Math.cos(rz),sz=Math.sin(rz);
  /* R = Ry * Rx * Rz, columns */
  const m=[cz,sz,0,-sz,cz,0,0,0,1];const ax=[m[0],m[1]*cx,m[1]*sx],ay=[m[3],m[4]*cx,m[4]*sx],az=[0,-sx,cx];
  const Y=v=>[cy*v[0]+sy*v[2],v[1],-sy*v[0]+cy*v[2]];return[Y(ax),Y(ay),Y(az)]}
/* v105 claudeB: vmBox takes an optional unit mesh (sphere, tube) in place of the cube, for the round first-person arm */
function vmBox(G,ox,oy,oz,sx,sy,sz,col,vb,L,emit,mesh){const[a,b,c]=G.R;const lx=G.p[0]+a[0]*ox+b[0]*oy+c[0]*oz,ly=G.p[1]+a[1]*ox+b[1]*oy+c[1]*oz,lz=G.p[2]+a[2]*ox+b[2]*oy+c[2]*oz;
  const R=vb.r,U=vb.u,F=vb.f;const W=v=>[R[0]*v[0]+U[0]*v[1]+F[0]*v[2],R[1]*v[0]+U[1]*v[1]+F[1]*v[2],R[2]*v[0]+U[2]*v[1]+F[2]*v[2]];const A=W(a),B=W(b),C=W(c),T=W([lx,ly,lz]);
  VMM[0]=A[0]*sx;VMM[1]=A[1]*sx;VMM[2]=A[2]*sx;VMM[3]=0;VMM[4]=B[0]*sy;VMM[5]=B[1]*sy;VMM[6]=B[2]*sy;VMM[7]=0;VMM[8]=C[0]*sz;VMM[9]=C[1]*sz;VMM[10]=C[2]*sz;VMM[11]=0;VMM[12]=(vb.origin?vb.origin[0]:camEx)+T[0];VMM[13]=(vb.origin?vb.origin[1]:camEy)+T[1];VMM[14]=(vb.origin?vb.origin[2]:camEz)+T[2];VMM[15]=1;
  gl.uniformMatrix4fv(progE.u.uModel,false,VMM);gl.uniform4f(progE.u.uColor,col[0],col[1],col[2],1);gl.uniform1f(progE.u.uEmit,emit?1:0);
  if(mesh){gl.bindBuffer(gl.ARRAY_BUFFER,mesh.b);gl.vertexAttribPointer(progE.a.aPos,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(progE.a.aNor,3,gl.FLOAT,false,24,12);gl.drawArrays(gl.TRIANGLES,0,mesh.n);gl.bindBuffer(gl.ARRAY_BUFFER,cubeBuf);gl.vertexAttribPointer(progE.a.aPos,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(progE.a.aNor,3,gl.FLOAT,false,24,12)}
  else gl.drawArrays(gl.TRIANGLES,0,cubeV.length/6)}
const VM_GUARD=[{p:[.2,-.15,.55],r:[-.25,0,.2]},{p:[.3,-.22,.55],r:[-.6,-.5,-.45]},{p:[.2,-.36,.6],r:[-1.25,.15,0]},{p:[-.04,-.22,.55],r:[-.6,.5,.45]}];
const VM_END=[{p:[.04,-.44,.72],r:[-2.3,0,.1]},{p:[-.22,-.24,.7],r:[-1.5,-1.15,0]},{p:[.14,-.04,.7],r:[-.45,-.1,0]},{p:[.34,-.24,.7],r:[-1.5,1.15,0]}];
const lerpA=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
const VMD={guard:{p:[.2,-.24,.6],r:[-.95,0,-.2]},from:[{p:[.16,-.36,.55],r:[-1.6,0,0]},{p:[.32,-.2,.52],r:[-1.35,-.8,0]},{p:[.14,-.22,.5],r:[-1.5,0,0]},{p:[-.12,-.22,.55],r:[-1.35,.8,0]}],
  to:[{p:[.06,-.02,.74],r:[-.6,0,0]},{p:[-.16,-.22,.72],r:[-1.35,.8,0]},{p:[.1,-.2,.92],r:[-1.52,0,0]},{p:[.3,-.22,.72],r:[-1.35,-.8,0]}]};
function vmPose(){const s=CB.swing&&!CB.swing.kick?CB.swing:null,dir=1;const bob=Math.sin(P.bob||0)*.012;let pose;const w=cbWeapon();const dag=w&&w.tool.type==='dagger',axe=w&&(w.tool.type==='axe'||w.tool.type==='pick'||w.tool.type==='mace');
  if(CB.td){const T=CB.td,k=T.t/T.dur;if(dag){const st=k<.35?0:k<.55?(k-.35)/.2:k<.7?1-(k-.55)/.15:k<.85?(k-.7)/.15:1-(k-.85)/.15;pose={p:lerpA([.16,-.2,.5],[.04,-.14,.74],ease(Math.max(0,st))),r:[-1.5,0,0]}}else pose={p:[.12,-.14,.62],r:[-.4,0,-.6]};return pose}
  if(CB.block&&CB.breakT<=0)pose=dag?{p:[.1,-.12,.5],r:[-.4,0,1.3]}:{p:[.05,-.12,.53],r:[-.3,0,1.45]};
  else if(s&&dag&&s.kind!=='punch'){const k=s.t<s.wind?s.t/s.wind:Math.min(1,(s.t-s.wind)/Math.max(.05,s.dur-s.wind));const fr=s.kind==='thrust'?VMD.from[2]:VMD.from[s.dir],to=s.kind==='thrust'?VMD.to[2]:VMD.to[s.dir];
    if(s.t<s.wind)pose={p:lerpA(VMD.guard.p,fr.p,ease(k)),r:lerpA(VMD.guard.r,fr.r,ease(k))};else{const ex=Math.min(1,k*2.2),back=k>.5?ease((k-.5)/.5):0;const m={p:lerpA(fr.p,to.p,ease(ex)),r:lerpA(fr.r,to.r,ease(ex))};pose={p:lerpA(m.p,VMD.guard.p,back),r:lerpA(m.r,VMD.guard.r,back)}}}
  else if(s&&s.kind!=='punch'){const g=VM_GUARD[s.dir],en=VM_END[s.dir];if(s.kind==='thrust'){const k=s.t<s.wind?s.t/s.wind:Math.max(0,1-(s.t-s.wind)/(s.dur-s.wind));pose={p:[g.p[0]*.6+.06,-.2,.52+k*.38],r:[-1.5,0,0]}}
    else if(s.t<s.wind){const k=s.t/s.wind;const big=(s.heavy||axe)?1:0;/* heavy weapons wind up far over the shoulder */
      const wp=big?[g.p[0]*1.1+.04,g.p[1]+.14+(s.dir===0?.12:0),g.p[2]-.14]:[g.p[0]*1.15,g.p[1]+.04,g.p[2]-.06],wr=big?[g.r[0]+.75,g.r[1]*1.4,g.r[2]*1.4]:[g.r[0]+.15,g.r[1]*1.2,g.r[2]*1.2];pose={p:lerpA(g.p,wp,ease(k)),r:lerpA(g.r,wr,ease(k))}}
    else{const fast=(s.heavy||axe)?.1:.12;const k=Math.min(1,(s.t-s.wind)/fast);const back=Math.max(0,(s.t-s.wind-.2)/(s.dur-s.wind-.2));const big=(s.heavy||axe)?1:0;const g2={p:big?[g.p[0]*1.1+.04,g.p[1]+.14+(s.dir===0?.12:0),g.p[2]-.14]:g.p,r:big?[g.r[0]+.75,g.r[1]*1.4,g.r[2]*1.4]:g.r};
      const en2=big?{p:[en.p[0],en.p[1]-.06,en.p[2]+.04],r:[en.r[0]-.25,en.r[1]*1.1,en.r[2]]}:en;const mid={p:lerpA(g2.p,en2.p,ease(k)),r:lerpA(g2.r,en2.r,ease(k))};pose=back>0?{p:lerpA(mid.p,VM_GUARD[dir].p,ease(Math.min(1,back))),r:lerpA(mid.r,VM_GUARD[dir].r,ease(Math.min(1,back)))}:mid}}
  else if(axe&&!CB.lock&&(inp.mine||actionMineBurst>0)&&tgt&&!tgt.none){/* chopping wood or mining: a steady overhead chop */const c=(cbNow()*1.9)%1;const up={p:[.24,-.02,.5],r:[.55,0,.15]},dn={p:[.1,-.36,.72],r:[-1.95,0,.1]};
    pose=c<.55?{p:lerpA(dn.p,up.p,ease(c/.55)),r:lerpA(dn.r,up.r,ease(c/.55))}:c<.72?{p:lerpA(up.p,dn.p,ease((c-.55)/.17)),r:lerpA(up.r,dn.r,ease((c-.55)/.17))}:dn}
  else{const fight=CB.lock||CB.recent>0;pose=dag?(fight?VMD.guard:{p:[.24,-.3+bob,.6],r:[-1.05,0,-.25]}):fight?VM_GUARD[dir]:{p:[.26,-.205+bob,.6],r:[-.42,-.2,-.3]}}/* v105 claudeB: carried low but in frame, so the hand on the haft shows on a phone screen */
  return pose}
function drawViewModel(vb,sk,amb,fogNear,fogFar,fogCol){if(bmOn||IN.on||!running||S.viewmodel===false||P.riding&&!CB.lock)return;const w=cbWeapon(),bow=cbBow();const fists=!w&&!bow&&(CB.lock||CB.recent>0||CB.swing||CB.grap);if(!w&&!bow&&!fists){/* v1.12.14 claudeA: an empty hand still reaches, gathers and pounds */if(typeof fpBare1214==='function')fpBare1214(vb,sk,amb,fogNear,fogFar,fogCol);return}
  gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(progE.p);enableAttrs(progE.a.aPos,progE.a.aNor);gl.bindBuffer(gl.ARRAY_BUFFER,cubeBuf);gl.vertexAttribPointer(progE.a.aPos,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(progE.a.aNor,3,gl.FLOAT,false,24,12);
  gl.uniformMatrix4fv(progE.u.uVP,false,mVP);gl.uniform3f(progE.u.uCam,camEx,camEy,camEz);gl.uniform3fv(progE.u.uSkyCol,sk.sc);const hs=HH.oneLight16&&HH.oneLight16.on?HH.oneLight16.own():null;/* the light at her hands: 055zzzzzzzj */gl.uniform1f(progE.u.uSkyLevel,sk.lvl);gl.uniform1f(progE.u.uAmb,hs?amb*hs.k:amb);
  gl.uniform1f(progE.u.uSunF,hs?hs.f:sunFrac(Math.floor(P.x),Math.floor(P.y+1.6),Math.floor(P.z)));gl.uniform1f(progE.u.uBL,blight[IDX(clamp(Math.floor(P.x),0,SX-1),clamp(Math.floor(P.y+1),0,SY-1),clamp(Math.floor(P.z),0,SZ-1))]/10);setFogU(progE,200,400,fogCol);
  const skin=skinCol(playerDNA()),sleeve=[.42,.32,.22];
  if(CB.swing&&CB.swing.kick)vmKick111(vb);
  if(fists){const s=CB.swing&&!CB.swing.kick?CB.swing:null;const blk=CB.block&&CB.breakT<=0;const t=cbNow();const wv=S.reduce?.3:1;const cuff=[.3,.22,.15];
    const weave=[Math.sin(t*2.1)*.012*wv,Math.abs(Math.sin(t*4.2))*.01*wv-(CB.jolt>0?CB.jolt*.25:0)];const hold=CB.grap&&CB.grap.type==='hold',grabbed=CB.grap&&CB.grap.type==='held';
    for(const side of[-1,1]){let p=side<0?[-.15,-.15,.6]:[.17,-.19,.53];let r=side<0?[-.1,.12,-.1]:[-.08,-.1,.12];p=[p[0]+weave[0],p[1]+weave[1],p[2]];
      if(blk){p=[side*.085,-.02,.42];r=[.25,0,-side*.2]}
      else if(CB.choke){const ck=Math.min(1,CB.choke.t/CB.choke.need);const shk=S.reduce?0:Math.sin(t*22+side)*.012;p=[side*(.075-.02*ck)+shk,-.11+shk,.56-.06*ck];r=[-.25,0,-side*.65]}
      else if(hold){p=[side*.13,-.17,.66];r=[-.3,0,0]}
      else if(grabbed){p=[side*.11,-.11+Math.sin(t*16+side)*.02,.52];r=[.2,0,side*.3]}
      else if(s){if(s.side===side){const d=s.dir;const pre=s.t<s.wind;const k=pre?s.t/s.wind:Math.min(1,(s.t-s.wind)/Math.max(.05,s.dur-s.wind));let from,to,ctrl=null;
          if(s.straight){from=[p[0],p[1]+.01,p[2]-.08];to=[side*.03,-.08,.98]}else if(d===0){from=[side*.11,-.38,.48];to=[side*.03,-.03,.8];ctrl=[side*.1,-.24,.68]}
          else if(d===2){from=[side*.17,-.28,.48];to=[side*.01,-.34,.92]}else{from=[side*.36,-.13,.45];to=[-side*.06,-.11,.84];ctrl=[side*.25,-.1,.82]}
          if(pre)p=lerpA(p,from,ease(k));else{const ex=Math.sin(Math.min(1,k*1.8)*Math.PI/2);const back=k>.55?ease((k-.55)/.45):0;const q=ctrl?bez3(from,ctrl,to,ex):lerpA(from,to,ex);p=lerpA(q,p,back)}
          r=[-.05,side*(s.straight?.05:-.38),side*(d===0?0:.22)]}
        else p=[p[0]+side*.02,p[1]+.025,p[2]-.05]}
      const G={p,R:vmEuler(r[0],r[1],r[2])};/* v105 claudeB: mitten fists */vmHand105(G,side,skin,vb);vmArm(p,side,blk?[side*.05,-.26,-.06]:null,skin,sleeve,cuff,vb)}
    return}
  if(bow){const draw=CB.aim?Math.min(1,CB.aim.t/.85):0;const wood=[.33,.2,.09],str=[.85,.8,.68];const g=[-.17+draw*.07,-.12-(1-draw)*.07,.66];
    const top=[g[0]+.03,g[1]+.33,g[2]-.07],bot=[g[0]+.03,g[1]-.33,g[2]-.07],mt=[g[0]+.01,g[1]+.17,g[2]+.02],mb=[g[0]+.01,g[1]-.17,g[2]+.02];
    const h=[g[0]+.05+draw*.07,g[1]-.01,g[2]-.06-draw*.3],own=HH.tools16&&HH.tools16.bow&&HH.tools16.bow(g,mt,top,mb,bot,h,draw>.04||!!CB.aim,vb,null,fogCol,200,400),sg=own?()=>{}:vmSeg;/* 055zzzzzzzzg: a real bow; the sticks only if it cannot be drawn */
    sg(g,mt,.022,wood,vb);sg(mt,top,.016,wood,vb);sg(g,mb,.022,wood,vb);sg(mb,bot,.016,wood,vb);vmHand105({p:g,R:vmEuler(0,0,0)},-1,skin,vb,'bow');/* v1.12.14 claudeA: the bow hand closes round a wrapped riser */vmArm(g,-1,[-.06,-.2,-.24],skin,sleeve,[.3,.22,.15],vb);
    sg(top,h,.004,str,vb);sg(h,bot,.004,str,vb);
    if(draw>.04||CB.aim){sg(h,[g[0]+.005,g[1]+.005,g[2]+.2],.011,[.55,.42,.26],vb);sg([g[0]+.004,g[1]+.004,g[2]+.17],[g[0]+.003,g[1]+.003,g[2]+.23],.022,[.62,.64,.66],vb)}
    vmHand105({p:h,R:vmEuler(-.2,0,0)},1,skin,vb,'draw');/* the string in the crease of three fingers */vmArm(h,1,[.12,-.12,-.16],skin,sleeve,[.3,.22,.15],vb);return}
  const pose=vmPose();const G={p:pose.p,R:vmEuler(pose.r[0],pose.r[1],pose.r[2])};const ty=w.tool.type,tier=w.tool.tier;const metal=tier===1?[.55,.4,.24]:tier===2?[.55,.56,.58]:[.82,.86,.9],wood=[.4,.27,.14],dark=[.2,.16,.12];
  /* v105 claudeB: a mitten hand closed on the grip */vmHand105(G,1,skin,vb);vmArm(G.p,1,null,skin,sleeve,[.3,.22,.15],vb);
  if(ty==='sword'){vmBox(G,0,-.02,0,.035,.16,.035,dark,vb);vmBox(G,0,-.12,0,.05,.045,.05,metal,vb);vmBox(G,0,.07,0,.22,.035,.045,metal,vb);vmBox(G,0,.46,0,.05,.74,.014,metal,vb);vmBox(G,0,.84,0,.03,.05,.012,metal,vb)}
  else if(ty==='axe'){vmBox({p:G.p,R:[G.R[0],[-G.R[2][0],-G.R[2][1],-G.R[2][2]],G.R[1]]},0,0,.22,.042,.04,.7,wood,vb,0,0,vm105().taper);/* v105 claudeB: a round, slightly tapered haft */vmBox(G,0,.53,0,.05,.09,.06,dark,vb);vmBox(G,.075,.53,0,.11,.1,.024,metal,vb);vmBox(G,.14,.5,0,.035,.17,.022,metal,vb);vmBox(G,.115,.44,0,.04,.06,.022,metal,vb);vmBox(G,-.035,.53,0,.035,.05,.04,metal,vb);vmBox(G,.16,.5,0,.008,.17,.026,[.92,.94,.96],vb)}
  else if(ty==='dagger'){vmBox(G,0,-.03,0,.03,.11,.03,dark,vb);vmBox(G,0,-.09,0,.04,.025,.04,metal,vb);vmBox(G,0,.035,0,.1,.022,.03,metal,vb);vmBox(G,0,.15,0,.034,.2,.008,metal,vb);vmBox(G,0,.27,0,.02,.05,.007,metal,vb);vmBox(G,.012,.15,0,.006,.2,.009,[.92,.94,.96],vb);
    if(!(CB.block&&CB.breakT<=0)){const t=cbNow();const lp=(CB.td||CB.ex)?[-.05,-.06,.64]:[-.15+Math.sin(t*2.1)*.01,-.16,.58];const LG={p:lp,R:vmEuler((CB.td||CB.ex)?-.2:-.12,.12,-.1)};vmHand105(LG,-1,skin,vb,'rest');/* v1.12.14 claudeA: a real off hand, relaxed */vmArm(lp,-1,null,skin,sleeve,[.3,.22,.15],vb)}}
  else if(ty==='mace'){vmBox(G,0,.18,0,.036,.56,.036,wood,vb);vmBox(G,0,.5,0,.12,.14,.12,metal,vb);vmBox(G,0,.5,0,.17,.04,.04,metal,vb);vmBox(G,0,.5,0,.04,.04,.17,metal,vb)}
  else if(ty==='pick'){vmBox(G,0,.2,0,.036,.6,.036,wood,vb);vmBox(G,0,.5,0,.36,.05,.04,metal,vb)}}
/* arrows and the bow's aim zoom ride on the shared instanced pass */
{drawAmbient=HH.host("drawAmbient",drawAmbient,"drawAmbient#8");
HH.on("drawAmbient:before",function(L){for(const a of CB.arrows){const yaw=Math.atan2(-a.vx,-a.vz);ibAdd('cube',a.x,a.y,a.z,yaw,.025,.025,.6,.55,.42,.26,1,0,1,0)}},{id:"drawAmbient@v101:7281",owner:"claude2",order:-7281,stage:"drawAmbient#8",direct:1})}
/* ---------- the body wheel (16 Dec, BODYPAD16 055zzz1): gear where it hangs on Álvaro, in place of the old hotbar ring.
   Hold D-pad up, point the right stick at a place (up the back, right the right hip, down the hands, left the left hip),
   LB / RB step through that place's gear, let go to take it in hand. Only gear: blocks, seeds, materials and food live
   in the satchel and the Build Book. Equipping goes through hotbar / sel / cbSetSel, so keys 1-8 and saves are as before. */
const BW16={places:[{k:'back',n:'Back',types:['axe','mace','club','staff','bow']},{k:'right',n:'Right hip',types:['dagger','sword']},{k:'hands',n:'Hands',types:[]},{k:'left',n:'Left hip',types:['torch','pick','lasso']}],sel:[0,0,0,0]};
function bw16Items(p){const Q=BW16.places[p];if(Q.k==='hands')return[null,'hood'];const out=[];for(const id in inv){const it=ITEMS[id];if(!it||it.kind!=='tool'||!it.tool||!Q.types.includes(it.tool.type))continue;if(!(inv[id]>0))continue;out.push(id)}
  out.sort((a,b)=>Q.types.indexOf(ITEMS[a].tool.type)-Q.types.indexOf(ITEMS[b].tool.type)||(ITEMS[b].tool.tier||0)-(ITEMS[a].tool.tier||0));return out}
function bw16Label(id){if(id===null)return'Bare hands';if(id==='hood')return typeof LAW!=='undefined'&&LAW.mask?'Hood down':'Hood up';return ITEMS[id]?ITEMS[id].label:id}
function bw16Render(){const w=$('#cbWheel');if(!w||!CB.wheel)return;const pos=[['50%','calc(50% - 150px)'],['calc(50% + 170px)','50%'],['50%','calc(50% + 150px)'],['calc(50% - 170px)','50%']];
  w.innerHTML=`<svg class="bw16body" viewBox="0 0 60 120" aria-hidden="true"><circle cx="30" cy="12" r="9"/><path d="M30 22 L30 70 M30 30 L12 52 M30 30 L48 52 M30 70 L18 112 M30 70 L42 112"/></svg>`+BW16.places.map((Q,p)=>{const L=bw16Items(p),n=L.length,s=n?BW16.sel[p]%n:0;const id=n?L[s]:undefined;return`<div class="ws bw16 ${p===CB.wheel.pick?'on':''} ${n?'':'empty'}" style="left:${pos[p][0]};top:${pos[p][1]}"><small>${Q.n}</small>${id!==undefined&&id!==null&&id!=='hood'?`<img src="${iconURL(id)}">`:''}<b>${n?bw16Label(id):'Nothing'}</b>${n>1?`<small>${s+1} of ${n}</small>`:''}</div>`}).join('')+`<div class="wc">${bnP(4)} ◂ ▸ ${bnP(5)}<small>let go to take it</small></div>`}
function wheelShow(on){let w=$('#cbWheel');if(!on){if(w)w.classList.add('hidden');return}if(!w){w=document.createElement('div');w.id='cbWheel';document.body.appendChild(w)}
  const h=held(),t=h&&h.kind==='tool'&&h.tool?h.tool.type:null;let pick=2;BW16.places.forEach((Q,p)=>{if(t&&Q.types.includes(t)){pick=p;const L=bw16Items(p),k=L.indexOf(h.id);if(k>=0)BW16.sel[p]=k}});
  CB.wheel={pick};w.classList.add('bw16w');bw16Render();w.classList.remove('hidden');try{SFX.rustle(undefined,undefined,undefined,.04)}catch(_){}}
function wheelAimRD(x,y){if(!CB.wheel||Math.hypot(x,y)<.5)return;const p=Math.abs(x)>Math.abs(y)?(x>0?1:3):(y<0?0:2);if(p!==CB.wheel.pick){CB.wheel.pick=p;bw16Render();rumble(0,.12,25)}}
function wheelCycle(d){if(!CB.wheel)return;const p=CB.wheel.pick,n=bw16Items(p).length;if(n<2)return;BW16.sel[p]=((BW16.sel[p]+d)%n+n)%n;bw16Render();sfx.ui&&sfx.ui()}
function bw16Equip(id){if(id===null){const e=hotbar.indexOf(null);if(e>=0)cbSetSel(e);else{CB.holster=true;refreshHotbar()}return}let i=hotbar.indexOf(id);if(i<0){i=hotbar.indexOf(null);if(i<0)i=sel;hotbar[i]=id}cbSetSel(i)}
function wheelDone(){if(!CB.wheel)return;const p=CB.wheel.pick;CB.wheel=null;wheelShow(false);const L=bw16Items(p);if(!L.length)return;const id=L[BW16.sel[p]%L.length];
  if(id==='hood'){if(typeof lawHood==='function')lawHood(!LAW.mask)}else bw16Equip(id);sfx.ui&&sfx.ui()}
{const st=document.createElement('style');st.textContent=`#cbWheel.bw16w{background:radial-gradient(circle at 50% 50%,#1a120acc 0,#1a120a66 38%,#0000 62%)}
#cbWheel.bw16w .bw16body{position:fixed;left:50%;top:50%;width:90px;height:180px;transform:translate(-50%,-50%);fill:none;stroke:#e9dcc0;stroke-width:3.2;stroke-linecap:round;opacity:.75}
#cbWheel.bw16w .bw16body circle{fill:none}
#cbWheel.bw16w .ws.bw16{position:fixed;transform:translate(-50%,-50%);min-width:7.5rem;padding:.45rem .8rem;border-radius:14px;border:2px solid #5a3d1f;background:#fbf4e2ee;color:#2c1f0e;text-align:center;display:flex;flex-direction:column;align-items:center;gap:2px;font:700 .9rem/1.15 Georgia,serif}
#cbWheel.bw16w .ws.bw16 small{font:600 .7rem/1 system-ui,sans-serif;opacity:.7}
#cbWheel.bw16w .ws.bw16 img{width:30px;height:30px;image-rendering:pixelated}
#cbWheel.bw16w .ws.bw16.on{border-color:#f3c95c;box-shadow:0 0 0 3px #f3c95c,0 0 18px #f3c95caa}
#cbWheel.bw16w .ws.bw16.empty{opacity:.5}
#cbWheel.bw16w .wc{position:fixed;left:50%;top:calc(50% + 215px);transform:translateX(-50%);color:#f4ecdc;font:700 .85rem/1.2 system-ui,sans-serif;text-shadow:0 1px 3px #000;text-align:center}
#cbWheel.bw16w .wc small{display:block;opacity:.8;font-weight:500}`;document.head.appendChild(st)}
/* ---------- Eagle Eye (L3 and R3 together) ---------- */
function eagleEye(){CB.eagle=8;document.body.classList.add('eagle');toast('eagle','Eagle Eye: people, animals and danger stand out.',2200);
  for(const e of ents){if(e.dead||e.hidden)continue;if(Math.hypot(e.x-P.x,e.z-P.z)>40)continue;const ic=e.type==='villager'?(e.v.report?'':''):cbHostile(e)||e.type==='husk'||e.type==='wanderer'?'':e.type==='deer'||e.type==='rabbit'?'':null;if(ic&&e.v)emote(e,ic,8);else if(ic){e.mark=ic;e.markT=8}}}
/* ---------- walking and fighting on the pad (v111 claudeA, now behind the body controls) ----------
   The physical layout is 055zzz1 BODYPAD16 ("the pad is Álvaro's body", docs/CONTROLLER.md); padWalkRD below reads the
   logical buttons it produces. Menus keep A confirm and B back. One physical press has one owner. */
const RDP={triT:null,yT:null,upT:null,xw:null,spr:false,rsT:0,pv:null,pvT:0,lastL3:0,lastR3:0};
function fightActive75(e){return !!(e&&!e.dead&&!e.hidden&&(e.hp??e.def?.hp??1)>0&&e._dyT===undefined&&!e.ko72&&!e.v?.sleeping&&!(e.brawl?.ko>0)&&Math.hypot(e.x-P.x,e.z-P.z)<12)}
function fightNow111(){const L=CB.lock;return fightActive75(L)&&!!(cbHostile(L)||L.brawl)||fightActive75(CB.engaged)}
/* X or A at a peaceful person asks first: the second press within 3 s starts the fight. Nobody is hit by accident. */
function provoke111(kick){if(!kick&&cbWeapon()){RDP.pv=null;return false}const t=cbFind(2.6,.55);if(!t||t.type!=='villager'||t.brawl||cbHostile(t)||t.cop||t.gang||t.outlaw||t.dead||t.hidden)return false;
  /* the confirmed quarrel with a peaceful person starts as a fist fight: any drawn weapon is put away first (v105 did this for the axe).
     Drawing it again afterwards (D-pad up) is a deliberate choice, and then blows are armed. */
  const now=cbNow();if(RDP.pv===t&&now-RDP.pvT<(RDP.pvWin||3)){/* v1.3: the window is tunable (tests on slow machines) */RDP.pv=null;const w=cbWeapon();if(w){CB.holster=true;cbMsg(talkLabel105('fight.stow',{item:(w.label||ITEMS[w.id]?.label||'weapon').toLowerCase()}))}
    /* v1.3 claudeA: the confirm reached 2.6 m but a fist reaches under 2, so a confirmed quarrel used to whiff into nothing. Now the fight starts
       on the second press (as Circle twice does) and you step in with the blow. */
    try{if(!t.brawl)cbBrawl(t,'player')}catch(_){}{const dx=t.x-P.x,dz=t.z-P.z,l=Math.hypot(dx,dz);if(l>1.6){const k=Math.min(l-1.5,.9)/l;P.x+=dx*k;P.z+=dz*k}}return false}
  RDP.pv=t;RDP.pvT=now;cbMsg(talkLabel105('fight.confirm',{name:t.v&&t.v.name,keys:PAD.on?bn(kick?0:2):kick?'KICK':'PUNCH'}),'bad');return true}
/* one press, one blow: RB held when X or A goes down makes it strong, with no light blow first */
function melee111(kick,strong,fight){if(cbMash())return false;if(!kick&&!cbWeapon()&&(tdTry()||exTry()||cbFinisher()))return true;
  if(!kick&&!strong&&disarm111())return true;
  if(!fight&&!CB.grap&&provoke111(kick))return false;
  return cbStart(kick?(strong?'heavykick':'kick'):strong?'heavy':(cbWeapon()?'slash':'punch'))}
/* ---------- v111 claudeA: the disarm (Jessie, 23 Nov 2026: "time it correctly and hit the punch button twice and you can take their weapon") ----------
   Bare-handed, when an armed opponent winds up a blow: the first punch press catches at the weapon (no punch is thrown),
   the second press must come within 0.5 s and land in the block moment just before their blow connects (the plate's gold NOW).
   Right: you twist the weapon out of their hands. A stool, jar or log becomes yours, an Original's staff becomes yours
   (they fight on with the clinch and stones), an outlaw's or watchman's sword goes to your satchel and they are left without it.
   Wrong (too early, or too late): the catch is spent and your guard is open for a moment, so their blow lands. A kick still
   stops a wind-up outright. Disarming a watchman is assault. Not during Ivo's lessons. */
const DIS111={e:null,t:0};
function armedOf111(e,any){if(!e||e.dead||e._dyT!==undefined)return null;if(e._imp105)return'imp';if(origFighter106(e)&&!e._staffless111)return'staff';
  if(!e._disarm111&&(e.outlaw&&(any?e.outlaw.st==='fight':e.outlaw.swingT>0)||e.cop&&(any?e.cop.st!=='return'&&e.cop.st!=='dead':e.cop.swingT>0)))return'blade';return null}
function armedWind111(e){if(e.outlaw&&e.outlaw.swingT>0)return{t:1-e.outlaw.swingT,w:.55};if(e.cop&&e.cop.swingT>0)return{t:e.cop.swingD-e.cop.swingT,w:.55*e.cop.swingD};return cbWind111(e)}
function disarm111(){if(cbWeapon()||CB.imp105||cbBow()||CB.grap||CB.swing||CB.td||body106Recovering(P)||FIGHT106.on&&!FIGHT106.real)return false;
  const now=cbNow(),T=COMBAT_TUNING.disarm;if(DIS111.e&&now-DIS111.t>T.gap)DIS111.e=null;
  if(DIS111.e){const e=DIS111.e,W=armedWind111(e),left=W.w-W.t;DIS111.e=null;
    if(armedOf111(e)&&W.t>0&&left<=cbPerfectWin105()+T.slack&&left>=-.05&&Math.hypot(e.x-P.x,e.z-P.z)<2.8&&cbClear111(e)){takeWeapon111(e);return true}
    cbMsg(talkLabel105(W.t>0&&left>0?'disarm.early':'disarm.late',{}),'bad');CB.breakT=Math.max(CB.breakT,T.miss);return true}
  const L=CB.lock,e=L&&armedOf111(L)?L:cbFind(2.8,.55);if(!e||!armedOf111(e))return false;const W=armedWind111(e);if(!(W.t>0))return false;
  DIS111.e=e;DIS111.t=now;CB.recent=3;cbMsg(talkLabel105('disarm.catch',{keys:PAD.on?bn(2):'PUNCH'}),'good');try{CBS.grunt()}catch(_){}return true}
function takeWeapon111(e){const k=armedOf111(e),who=hookId102(e);let label;
  if(k==='imp'){const o=e._imp105;e._imp105=null;CB.imp105=o;label=o.label}
  else if(k==='staff'){e._staffless111=1;CB.imp105={tid:'staff111',src:'taken',label:'staff',heavy:0,dur:5,mul:1.7};label='staff';const O=e._orig106;if(O){O.ph='read';O.t=0;O.cd=Math.max(O.cd||0,1.2)}}
  else{e._disarm111=1;const lance=e.cop&&e.cop.role==='lance';label=lance?'lance':'sword';if(!lance)giveItem('sword_2',1);
    if(e.outlaw){e.outlaw.swingT=0;e.outlaw.st='flee'}if(e.cop){e.cop.swingT=0;e.cop.cd=9;try{crime('assault',e.x,e.z,e)}catch(_){}}}
  e.wind=0;if(e.brawl){e.brawl.st='stagger';e.brawl.t=1.1;e.brawl.wind=0}else e.stunT=Math.max(e.stunT||0,1.1);if(e._hh31Brawl){e._hh31Brawl.phase='read';e._hh31Brawl.cd=1}
  CBS.perfect();VB.hs=Math.max(VB.hs||0,.06);if(PAD.on)rumble(.5,.7,160);buzz(25);addXP('martial',3);
  cbMsg(talkLabel105('disarm.done',{item:label}),'master');
  HH.run('weapon:grab',{who:'player',item:label,heavy:false,target:who,disarm:true});combatEv106('parry',P,e,{side:1,item:label,disarm:true})}
function crouch111(on){if(CB.crouch!==!!on)stanceStart16(!!on,performance.now()/1000);CB.crouch=!!on;P.eye=P.riding?HORSE16.eye(myHorse):(CB.crouch?1.15:1.62)*HSC;if(on)RDP.spr=false;toast('crouch',talkLabel105(CB.crouch?'move.crouch':'move.stand',{}),1400)}
function whistle111(){if(myHorse){if(!P.riding){myHorse.called=true;sfx.chime();toast('whistle','You whistle for '+myHorse.name+'.',2000)}}else toast('horse','No horse yet.',1600)}
/* Y outside a fight: the action shown, then the horse, then a door */
function interact111(L,focusV){if(ropeInteract112(L?.v?L:tgtEnt))return;const c=promptContext70();
  if(focusV&&L?.v){openTalk(L);return}
  if(c?.obj837&&c.rows&&c.rows[0]&&String(c.rows[0][2]).startsWith('a72:')){promptRun70(c.rows[0][2]);return}
  if(P.riding){horseBtn();return}
  if(walkUse())return;
  if(TAME.on||nearWild(4.5)||myHorse&&Math.hypot(myHorse.x-P.x,myHorse.z-P.z)<3.2){horseBtn();return}
  const en=[...document.querySelectorAll('button')].find(b=>/^\s*\W*\s*Enter /.test(b.textContent)&&vis(b));if(en){tapEl(en);return}
  inp.useEdge=true}
/* padWalkRD reads LOGICAL buttons: the body controls (055zzz1 BODYPAD16) turn the physical pad into them, so the
   numbers below are jobs, not the buttons under the thumbs: 0 kick (X), 1 crouch (B), 2 strike / work (RT), 3 use (Y),
   5 strong (a held RT or X), 6 focus / draw (LT), 7 block in a fight (LT) and throw / loose (RT), 10 sprint (L3),
   11 lock / switch (R3), 12 holster and the body wheel (D-pad up), 16 the jump being held (A). */
function padWalkRD(B,pr,rl,lx,ly,rx,ry,dt){
  const now=cbNow(),moving=Math.hypot(lx,ly)>.2;
  if(typeof gate72Reason==='function'&&gate72Reason()){releaseHeldInput();return;}
  /* LT: focus on, or lock on to, whoever is in front; in a fight it keeps the lock. With a bow it draws. LT never guards. */
  const inFight105=fightNow111();
  if(B[6]){if(cbBow())cbAim(true);else if(inFight105){if(!CB.lock&&CB.engaged){CB.lock=CB.engaged;CB.soft=false}}else{if(!CB.lock||CB.soft){const e=cbFind(10,.35);if(e){CB.lock=e;CB.soft=false;CB.recent=Math.max(CB.recent,.5)}}}}
  else if(PAD.l2Was){if(CB.aim)CB.aim=null;if(!CB.soft&&!inFight105)CB.lock=null}PAD.l2Was=!!B[6];
  const L=CB.lock,focusV=!!(L?.v&&!L.brawl&&!cbHostile(L)),fight=fightNow111();
  /* right stick: the camera, always. Locked on in a fight, the lock still turns you slowly back to them;
     a firm sideways push held for half a second lets go of a bad target (R3 switches or clears it). */
  if(CB.wheel)wheelAimRD(rx,ry);
  else if(rx||ry){P.yaw-=rx*dt*2.7*S.sens;P.pitch=clamp(P.pitch-ry*dt*2.1*S.sens,-1.52,1.52);
    if(L&&!CB.soft&&!focusV&&!B[6]){RDP.rsT=Math.abs(rx)>.7?RDP.rsT+dt:0;if(RDP.rsT>.5){RDP.rsT=0;CB.lock=null;CB.soft=false;cbMsg(talkLabel105('fight.unlock',{}))}}else RDP.rsT=0}
  else RDP.rsT=0;
  /* L3: sprint until you stop moving; crouching ends it */
  if(pr(10)){if(CB.crouch)crouch111(false);RDP.spr=!RDP.spr}if(!moving)RDP.spr=false;
  P.sprint=!!(RDP.spr&&moving&&!CB.crouch);if(CB.crouch&&PAD.ownMove){const k=lowStick16(inp.mx,inp.mz);inp.mx*=k;inp.mz*=k}
  /* jump (A), stepping aside (LB / RB) and the body wheel's LB / RB are done by the body controls (055zzz1) */
  /* Slot 7 is LT guard in combat or RT to loose a drawn arrow. */
  CB.mod=!!B[5];
  if(pr(7)&&CB.aim)cbFire();
  const guard=!!(B[7]&&!cbBow()&&!CB.grap&&!CB.choke&&!CB.aim);
  if(guard&&!CB.block)CB.blockT=now;CB.block=guard||!!CB.blkM;/* blkM: a mouse button or touch BLOCK held at the same time */
  /* RT strikes through logical slot 2. Holding it in combat sets the strength flag. Out of combat RT works the block or tree
     in front (tap, or hold to keep working), and a peaceful person is asked first (fight.confirm). */
  if(pr(2)){
    if(ACT.cur&&!fight)stopAct(false);
    else if(!fight&&!CB.grap&&!TD.e&&!tgtEnt&&!!tgt&&!tgt.none&&!tgt.prop&&canHarvestInWalk(tgt.b))RDP.xw={at:now,fired:false};
    else melee111(false,!!B[5],fight)}
  const xw=RDP.xw;
  if(xw&&B[2]&&!xw.fired&&now-xw.at>=.32){xw.fired=true;inp.mine=true;PAD.xhold=true}
  if(rl(2)&&xw){if(!xw.fired)actionMineBurst=Math.max(actionMineBurst,.35);inp.mine=false;PAD.xhold=false;RDP.xw=null}
  /* Logical 0 is physical X. A held kick sets the strength flag in slot 5. */
  if(pr(0))melee111(true,!!B[5],fight);
  /* B: break free, let go or cancel first; otherwise crouch (a toggle). Menus and conversations handle their own B Back before this runs. */
  if(pr(1)){
    if(cbMash()){}
    else if(CB.choke)chokeEnd(false);
    else if(CB.grap?.type==='hold'){const e=CB.grap.e;CB.grap=null;if(e.brawl){e.brawl.st='stagger';e.brawl.t=.5}else e.stunT=.6}
    else if(ACT.cur)stopAct(false);
    else crouch111(!CB.crouch);
  }
  /* Y: the action shown (talk, use, collect, mount, enter). In a fight Y grabs: tap again to throw, hold for an unarmed choke;
     hold Y beside a stool, jar or log to take it up as a weapon (it is never picked up by a punch). */
  CB.chokeHold=!!B[3];
  if(B[3]&&RDP.triT!=null&&now-RDP.triT>.3&&!CB.choke&&chokeStart())RDP.triT=null;
  if(B[3]&&RDP.yT!=null&&now-RDP.yT>.35){RDP.yT=null;if(!impGrab111())cbGrapple()}
  if(rl(3)){if(RDP.triT!=null){RDP.triT=null;if(!CB.choke)cbGrapple()}else if(RDP.yT!=null){RDP.yT=null;cbGrapple()}}
  if(pr(3)){
    if(CB.grap?.type==='hold'&&!cbWeapon())RDP.triT=now;
    else if(CB.grap)cbGrapple();
    else if(fight){if(impCan111())RDP.yT=now;else cbGrapple()}
    else interact111(L,focusV);
  }
  /* D-pad up: tap to ready or holster (or drop an improvised weapon); hold for the weapon wheel, pick with the right stick and let go. */
  /* 16 Dec: the hold builds frame by frame, at most 0.08 s a frame, so a tap across slow frames (1-2 fps in a cave, a hitch on a phone) stays a holster and does not open the wheel */
  if(pr(12)){RDP.upT=now;RDP.upH=0}else if(B[12]&&RDP.upT!=null)RDP.upH=(RDP.upH||0)+Math.min(.08,dt||0);if(B[12]&&RDP.upT!=null&&now-RDP.upT>.22&&(RDP.upH||0)>.22&&!CB.wheel)wheelShow(true);
  if(rl(12)){if(CB.wheel){wheelDone()}else if(RDP.upT!=null){if(CB.imp105)impDrop111();else{CB.holster=!CB.holster;toast('hol',CB.holster?'Weapon holstered.':'Weapon drawn.',1200);sfx.ui&&sfx.ui()}}RDP.upT=null}
  /* R3: switch target; with no one else in front it clears the lock. Not locked: recentre (creative: flight). */
  if(pr(11)){if(focusPadR3()){}else if(CB.lock){const e=cbFind(10,.1,CB.lock);if(e)CB.lock=e;else{CB.lock=null;CB.soft=false}}else{P.pitch=0;if(mode==='creative'){P.flying=!P.flying;updateFlyUI()}}}
  /* D-pad right, left and down, View, and L3 + R3 (Eagle Eye) are the body controls' (055zzz1) */
}
{const old=releaseHeldInput;releaseHeldInput=function(){const r=old.apply(this,arguments);RDP.xw=null;RDP.triT=null;RDP.yT=null;RDP.upT=null;RDP.spr=false;RDP.rsT=0;if(PAD.xhold){PAD.xhold=false;inp.mine=false}CB.mod=false;CB.block=false;CB.blkM=false;CB.chokeHold=false;return r;};}

/* touch and mouse (v111 claudeA): PUNCH (hold for a strong punch or strike), KICK (hold for a strong kick), BLOCK (hold),
   GRAB (hold beside a stool or log to take it up) and STEP (swipe for the direction). No swipe picks an attack side. */
function cbTouchUI(){let t=$('#cbTouch');if(!t){t=document.createElement('div');t.id='cbTouch';t.innerHTML='<button class="tb cbS" data-c="punch">PUNCH<small>hold: strong</small></button><button class="tb cbK" data-c="kick">KICK<small>hold: strong</small></button><button class="tb cbB" data-c="block">BLOCK</button><button class="tb cbG" data-c="grab">GRAB</button><button class="tb cbD" data-c="step">STEP<small>swipe</small></button>';document.body.appendChild(t);
    let st=null;t.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b)return;e.preventDefault();e.stopPropagation();audioInit&&audioInit();const c=b.dataset.c;st={c,x:e.clientX,y:e.clientY,id:e.pointerId,t0:performance.now()};try{b.setPointerCapture(e.pointerId)}catch(_){}
      if(c==='block'){CB.block=true;CB.blkM=true;CB.blockT=cbNow()}
      else if(c==='grab'){if(cbMash()){}else if(CB.grap&&CB.grap.type==='hold'&&!cbWeapon()){st.grabHold=1;CB.chokeHold=true;st.tm=setTimeout(()=>{if(st&&st.grabHold&&typeof chokeStart==='function')chokeStart()},300)}else if(impCan111()){st.pick=1;st.tm=setTimeout(()=>{if(st&&st.pick===1){st.pick=2;impGrab111()}},350)}else cbGrapple()}buzz(6)});
    const up=e=>{if(!st||e.pointerId!==st.id)return;const s0=st,dx=e.clientX-s0.x,dy=e.clientY-s0.y,c=s0.c,held=performance.now()-s0.t0;if(s0.tm)clearTimeout(s0.tm);st=null;
      if(c==='block'){CB.block=false;CB.blkM=false}
      else if(c==='grab'){CB.chokeHold=false;if(s0.pick===1)cbGrapple();else if(s0.grabHold&&!CB.choke&&held<300&&CB.grap&&CB.grap.type==='hold')cbGrapple()}
      else if(c==='punch'||c==='kick')melee111(c==='kick',held>380,true);
      else if(c==='step'){const[fx,fz]=cbFwd(),m=Math.hypot(dx,dy),sx=m>18?dx/m:0,sy=m>18?dy/m:1;cbDodge(fx*-sy+(-fz)*sx,fz*-sy+fx*sx)}};
    t.addEventListener('pointerup',up);t.addEventListener('pointercancel',e=>{if(!st||e.pointerId!==st.id)return;if(st.tm)clearTimeout(st.tm);st=null;CB.block=false;CB.blkM=false;CB.chokeHold=false})}
  const exOn=typeof EX!=='undefined'&&!!EX.e;const tdOn=typeof TD!=='undefined'&&!!TD.e||exOn;const on=!PAD.on&&running&&!bmOn&&!IN.on&&!inMenu&&(!!(CB.lock&&(cbHostile(CB.lock)||CB.lock.brawl)||CB.engaged)||tdOn);document.body.classList.toggle('cbOn',on);const sb=t.querySelector('.cbS');const lab=exOn?'EXECUTE<small>finish them</small>':tdOn?'TAKEDOWN<small>from behind</small>':(cbWeapon()?'STRIKE':'PUNCH')+'<small>hold: strong</small>';if(sb.innerHTML!==lab)sb.innerHTML=lab}
/* keyboard and mouse in a fight (v111 claudeA): left click punch or strike, R kick, Shift held makes either strong,
   right button held block, Space steps aside, G grabs (hold G beside a stool or log to take it up). Outside a fight they keep their walking jobs. */
{const K111={g:0};
  addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||!running||inMenu||bmOn||IN.on||!fightNow111()||e.target.closest&&e.target.closest('button,input,select,textarea,a,.panel,#cbTouch,#touch,#hotbar,#pr70,#padGuide'))return;
    if(e.button===0){e.stopImmediatePropagation();e.preventDefault();melee111(false,!!(keys.ShiftLeft||keys.ShiftRight),true)}
    else if(e.button===2){e.stopImmediatePropagation();e.preventDefault();CB.block=true;CB.blkM=true;CB.blockT=cbNow();K111.blk=1}},true);
  addEventListener('pointerup',e=>{if(e.pointerType==='mouse'&&e.button===2&&K111.blk){K111.blk=0;CB.block=false;CB.blkM=false}},true);
  addEventListener('keydown',e=>{if(e.repeat||!running||inMenu||bmOn||IN.on||!fightNow111()&&!CB.grap)return;
    if(e.code==='KeyR'){e.preventDefault();e.stopImmediatePropagation();melee111(true,!!(keys.ShiftLeft||keys.ShiftRight),true)}
    else if(e.code==='Space'&&!CB.grap){e.preventDefault();e.stopImmediatePropagation();const[fx,fz]=cbFwd(),[mx,mz]=kbMove(),m=Math.hypot(mx,mz);cbDodge(m?fx*mz/m-fz*mx/m:-fx,m?fz*mz/m+fx*mx/m:-fz)}
    else if(e.code==='KeyG'&&!(typeof LAW!=='undefined'&&LAW.ctx)){e.preventDefault();e.stopImmediatePropagation();if(cbMash())return;if(CB.grap&&CB.grap.type==='hold'&&!cbWeapon()){K111.g=performance.now();K111.choke=setTimeout(()=>{if(K111.g&&typeof chokeStart==='function'){CB.chokeHold=true;chokeStart()}},300);return}if(impCan111()){K111.pick=setTimeout(()=>{K111.pick=0;impGrab111()},350);return}cbGrapple()}},true);
  addEventListener('keyup',e=>{if(e.code!=='KeyG')return;if(K111.pick){clearTimeout(K111.pick);K111.pick=0;cbGrapple()}if(K111.g){clearTimeout(K111.choke);const quick=performance.now()-K111.g<300;K111.g=0;CB.chokeHold=false;if(quick&&!CB.choke&&CB.grap&&CB.grap.type==='hold')cbGrapple()}})}
/* the bow on touch and mouse: hold USE to draw, let go to loose */
addEventListener('pointerdown',e=>{if(!cbBow()||PAD.on)return;const b=e.target.closest&&e.target.closest('#bPlace');if(!b)return;e.stopImmediatePropagation();e.preventDefault();cbAim(true);
  const up=ev=>{removeEventListener('pointerup',up,true);cbFire()};addEventListener('pointerup',up,true)},true);
{let wasUse=false;combatTick=HH.host("combatTick",combatTick,"combatTick#9");
HH.on("combatTick:filter",function(__hhResult,dt){cbTouchUI();if(!PAD.on&&cbBow()){if(inp.keyUse&&!wasUse)cbAim(true);if(!inp.keyUse&&wasUse&&CB.aim)cbFire();wasUse=!!inp.keyUse}},{id:"combatTick@v101:7363",owner:"claude2",order:7363,stage:"combatTick#9",direct:1})}
/* the social bar shows the Red Dead buttons when a controller is connected */


/* Eagle Eye markers for animals and cannibals (people get an emote) */
function eagleTick(){let box=$('#eagleMarks');if(CB.eagle<=0){if(box)box.innerHTML='';return}if(!box){box=document.createElement('div');box.id='eagleMarks';document.body.appendChild(box)}let h='';let n=0;
  for(const e of ents){if(e.dead||e.hidden||e.v||n>=16)continue;const ic=e.type==='husk'||e.type==='wanderer'||e.type==='burster'?'':e.type==='deer'||e.type==='rabbit'?'':null;if(!ic)continue;if(Math.hypot(e.x-P.x,e.z-P.z)>45)continue;const s=toScreen(e.x,e.y+e.def.h+.4,e.z);if(!s)continue;n++;h+=`<span style="transform:translate(${s[0]|0}px,${s[1]|0}px)">${ic}</span>`}
  box.innerHTML=h}
{HH.on("combatTick:filter",function(__hhResult,dt){eagleTick()},{id:"combatTick@v101:7371",owner:"claude2",order:7371,stage:"combatTick#9",direct:1})}
{HH.on("vibeTick:filter",function(__hhResult,dt){try{combatTick(dt)}catch(err){logErr(err&&err.message,'combat')}},{id:"vibeTick@v101:7372",owner:"claude2",order:7372,stage:"vibeTick#7",direct:1})}
/* the hint bar for the Red Dead layout */
function rdHints(){const c=promptContext70();return c?c.rows.map(r=>[r[0],r[1]]):[[3,'Interact'],[4,'Jump'],[2,'Punch'],[0,'Kick'],[1,'Crouch'],[9,'Menu']]}
/* guide pages: the body controls (055zzz1). Labels are the physical buttons, named by the controller you hold. */
function bnP(i){try{if(typeof BODYPAD16!=='undefined'&&BODYPAD16.phys)return BODYPAD16.phys(i)}catch(_){}return bn(i)}
function rdGuideWalk(row){const b=bnP;return `<h3>The pad is Álvaro's body</h3><p class="small">The triggers are his hands, the shoulder buttons his shoulders, A his legs, X his foot, B low, Y his reach, the D-pad the parts of his body, and both sticks clicked together his eyes. A tap does the obvious thing; a hold does the bigger one.</p>
  <h3>Walking</h3>${row('Left stick','Move.')}${row('Right stick','Look. It only ever moves the camera.')}${row(b(7),'Right hand: strike, or use what is in your hand (hold to keep working the ground or tree in front). Carrying someone: throw. Bow drawn: loose. Lit torch: set alight what is in front.')}${row(b(6),'Left hand: hold to focus on, or lock on to, whoever is in front. With a bow: draw and aim. Lit torch: hold it high.')}${row(b(4)+' / '+b(5),'Step aside to the left or the right. Both together: step back.')}${row(b(0),'Jump or vault. Creative flight: rise.')}${row(b(2),'Kick. With the lasso in hand: reel it in.')}${row(b(1),'Crouch (again to stand). Crouched behind cover, people beyond arm’s reach lose sight of you. B also lets go, cancels a task, and goes back in menus. Creative flight: sink.')}${row(b(3),'Tap: the action shown (talk, use, collect, eat, mount, enter). Hold: every action for what you face.')}${row(b(10),'Sprint until you stop moving. Crouching ends it.')}${row(b(11),'Lock on, switch target; with nobody in front it clears the lock, or recentres. Creative: toggle flight.')}${row(b(10)+' + '+b(11),'Click both sticks together: Eagle Eye. Click both again to come out of it.')}
  <h3>The D-pad and the small buttons</h3>${row(b(12),'Back. Tap: ready or holster your weapon (or drop a stool or log). Hold: the body wheel. Point the right stick at where the gear hangs (back, right hip, hands, left hip), tap '+b(4)+'/'+b(5)+' to go through what hangs there, let go to take it. Hands: bare hands, and hood up or down.')}${row(b(15),'Mouth. Tap: speak, Álvaro’s way (rude). With '+b(2)+': speak kindly. Hurt, he cries out; in a fight, he taunts. Hold: whistle for your horse.')}${row(b(14),'Satchel. Tap: open it. Hold: crafting.')}${row(b(13),'Plans. Tap: the Build Book. Hold: town and goals.')}${row(b(8),'Tap: the map. Hold: clean view (hide the display but the compass; hold again to bring it back).')}${row(b(9),'The hub: map, satchel, needs and mood, Build Book, Town View, clear display, camera, save, controller setup and this guide.')}${row(b(17),'The map.')}
  <p>A confirms menu choices; B backs out. Keyboard: U clean view, ArrowUp three times clear display.</p>`}
function rdGuideFight(row){const b=bnP;return`<h3>Fighting</h3>${row(b(7),'Strike, or punch bare-handed. Quick: it lands before a slow fighter can raise a guard. Hold for a strong blow: more damage and stagger, more stamina, a longer recovery.')}${row(b(2),'Kick. Slower than a blow, but it reaches further, shoves them back, always stops a blow they are winding up and wears a raised guard down. Hold for a strong kick: it breaks a raised guard outright.')}${row(b(6),'Guard: hold to block blows from the front. Raise it just as a blow lands for a perfect block, then hit back at once for a riposte they cannot block. A strong blow after a perfect block is a Master Strike (Martial 2).')}${row(b(4)+' / '+b(5),'Step aside to that side; both together, step back. The answer to strong blows, sweeps and grabs.')}${row(b(7)+' '+b(7),'Disarm, bare-handed. When an armed opponent winds up, press once to catch at the weapon, then again just as the blow lands (the gold NOW).')}${row(b(3),'Grab. Tap again to throw, hold for a choke with bare hands. Hold beside a stool, jar or log to take it up as a weapon.')}${row(b(1)+' (tap fast)','Break free when you are grabbed. B also lets go of your own hold.')}${row(b(11),'Lock on, and switch target. Push the right stick firmly to one side to let go of a bad target.')}${row(b(15),'Taunt them. With '+b(2)+': try to calm it down.')}
  <h3>Reading a fight</h3><ol><li><b>Their guard.</b> The shield under your crosshair is solid while their guard is up: punches are blocked. When it opens (gold, OPEN), hit. A guard is down while they wind up, recover from a blow, stagger or run out of breath.</li><li><b>Their blow.</b> The ring fills as they wind up. It turns gold (NOW) when a perfect block is possible, red (STRONG) for a blow that breaks a normal block: step aside or time the block.</li><li><b>Feints.</b> A feint pulls back and starts again. Watch the ring restart instead of guessing.</li><li><b>Kicks against a turtle.</b> Every kick into a raised guard wears it down (the middle bar); a strong kick breaks it.</li><li><b>Stamina.</b> Blows, blocks and steps cost stamina (the lower bar). Run dry and your guard breaks. They tire too.</li><li><b>Combos.</b> Three blows landing in a row: punch, punch, strong punch; punch, kick, strong punch; kick, punch, punch. With weapons: strike, strike, strong strike.</li><li><b>Groups.</b> Two can close on you at once on Fair. Put your back to a wall, a doorway or a narrow path.</li></ol>
  <p class="small">Not everyone fights back. Children, the old, the timid and the frail run away, and so does anyone far weaker than a trained fighter. Fist fights end in a knockout, not a death; a kick is still a fist fight. Punching people is still assault: witnesses talk and the watch may come. Swinging an axe at a peaceful person puts it away first.</p>
  <h3>Heavy weapons and the hunting knife</h3>${row('Hold '+b(7),'A big overhead chop with an axe or mace, a lunging stab with the knife. Slower, costs more stamina, staggers and can knock people down.')}${row(b(1)+' then '+b(7),'Crouch, sneak up behind someone who has not noticed you, and press '+b(7)+' when Takedown shows: a silent kill with a blade, or a choke out with bare hands.')}${row(b(3)+' then '+b(7),'Grab, then '+b(7)+' with the knife for a knife finisher.')}<p class="small">Everyone starts with a hunting knife. Weapons are only used when you equip them: ready one with ${b(12)}. Knife and weapon attacks on people count as armed: cuts and stabs make people bleed, and killing someone is murder.</p>
  <h3>How people react</h3><p class="small">Jabs snap the head back, kicks and body shots double them over, uppercuts lift the chin, cuts twist them away clutching the wound, heavy blows send them stumbling or to the ground. Badly hurt people hunch and limp, bleeding drips, and the dying fall instead of vanishing.</p>
  <h3>The bow</h3>${row(b(6),'Hold to draw. Full draw takes about a second.')}${row(b(7),'While drawn: loose the arrow. Arrows drop over distance, and headshots hurt twice as much. With a bow in hand RT never blocks.')}<p class="small">Hold the draw too long and your aim starts to shake. Craft a bow at a workbench (3 sticks, 2 rope) and arrows by hand (2 sticks and 1 cobble make 6). Maces need a workbench too.</p>
  <h3>Keyboard and mouse</h3><p class="small">In a fight: left click punch or strike (twice, timed, to disarm), R kick, hold Shift with either for a strong one, hold the right button to block, Space to step aside, G to grab (hold G beside a stool or log to take it up). The on-screen fight buttons work with the mouse too.</p>
  <h3>On a phone without a controller</h3><p class="small">When something fights you, PUNCH, KICK, BLOCK, GRAB and STEP appear. Hold PUNCH or KICK for a strong one, tap PUNCH twice as an armed blow lands to disarm, hold BLOCK, swipe STEP for the direction, hold GRAB beside a stool or log to take it up. With a bow, hold USE to draw and let go to shoot.</p>`}
function cbSetSel(i){sel=i;CB.holster=false;refreshHotbar()}

const bez3=(a,c,b,t)=>a.map((v,i)=>(1-t)*(1-t)*v+2*(1-t)*t*c[i]+t*t*b[i]);
/* v111 claudeA: a first-person kick, a boot and shin rising from below the screen (Claude B may replace it with the real leg) */
function vmKick111(vb){const s=CB.swing;const k=s.t<s.wind?s.t/s.wind:Math.max(0,1-(s.t-s.wind)/Math.max(.05,s.dur-s.wind));const x=ease(Math.min(1,k)),hv=s.heavy?1:0;
  const foot=[.07,-.8+.52*x+hv*.05*x,.36+.5*x],knee=[.12,-1.05,.26+.12*x];vmSeg(knee,foot,.12,[.31,.26,.2],vb);vmBox({p:foot,R:vmEuler(-.2+.6*x,0,0)},0,-.02,.05,.12,.1,.25,[.22,.15,.1],vb)}
function cbKick(y,p){const m=S.reduce?.4:1;VB.ky=(VB.ky||0)+y*m;VB.kp=(VB.kp||0)+p*m}
function cbSideOf(d){return d===3||d===2?-1:1}
/* what pose a fighter is in, for the body animation (js9c poseBones) */
function cbPoseOf(e){if(e._dyT!==undefined)return{st:'die',k:Math.min(1,1-e._dyT/.95),fwd:!!e._dyFwd};if(e.tdV)return{st:e.tdV.k>0?'die':'grabbed',k:e.tdV.k,fwd:true};
  if(e.knT>0){const D=e.knD||1.7,el=D-e.knT;return{st:'ko',k:el<.35?el/.35:e.knT<.45?e.knT/.45:1}}
  if(e.hitT>0&&(e.hitKind==='body'||e.hitKind==='stab'||e.hitKind==='slash'))return{st:'hit',k:1-e.hitT/(e.hitDur||.36),side:e.impactSide||e.hitSide||1,kind:e.hitKind};if(e.hitT>0&&e.hitKind==='heavy'&&e.hitT>e.hitDur*.4)return{st:'stagger',side:e.impactSide||1};const b=e.brawl;
  if(e.flee&&e.type==='villager')return(e.hp!==undefined&&e.hp<(e.def.hp||20)*.6)||e.bleed||e.wound?{st:'wounded',zone:e.wound&&e.wound.zone,side:e.wound&&e.wound.side}:null;
  if(b){if(b.ko>0||b.st==='ko')return{st:'ko',k:b.koP||0};if(b.st==='stagger')return{st:'stagger',side:e.hitSide||1};
    if(b.st==='grappled')return{st:CB.grap&&CB.grap.e===e&&CB.grap.type==='held'?'grab':'grabbed'};
    if(b.st==='wind')return{st:'punch',k:Math.min(.99,b.wind/.55),side:cbSideOf(e.cad),dir:e.cad,straight:!!e.cadS};
    if(b.rec>0)return{st:'punch',k:1+(1-b.rec/.3)*.6,side:b.lastSide||1,dir:b.lastDir??1,straight:!!e.cadS};
    if(e.blockT>0)return{st:'block'};return b.hp<35?{st:'wounded',guard:1,zone:e.wound?e.wound.zone:'gut',side:e.wound?e.wound.side:1}:{st:'guard'}}
  if(e.type==='husk'||e.type==='wanderer'){const pf=cbProf(e);const d=e.cad??1;if((e.wind||0)>0)return{st:'punch',k:Math.min(.99,e.wind/pf.wind),side:cbSideOf(d),dir:d};
    if(e.stunT>0)return{st:'stagger',side:e.hitSide||1};if(e.rec>0)return{st:'punch',k:1+(1-e.rec/.3)*.6,side:cbSideOf(d),dir:d};if(e.blockT>0)return{st:'block'};
    if(cbHostile(e)&&Math.hypot(e.x-P.x,e.z-P.z)<6)return(e.hp<(e.def.hp||10)*.35||e.wound)?{st:'wounded',guard:1,zone:e.wound?e.wound.zone:'gut',side:e.wound?e.wound.side:1}:{st:'guard'}}
  return null}

/* a forearm from the hand back and down to the bottom of the screen */
function vmArm(h,side,el,skin,sleeve,cuff,vb){const e=el||[side*.08,-.2,-.2];const d=[-e[0],-e[1],-e[2]];const L=Math.hypot(d[0],d[1],d[2]);const ry=Math.atan2(d[0],d[2]),rx=Math.asin(d[1]/L);
  const c=[h[0]+e[0]*.5,h[1]+e[1]*.5,h[2]+e[2]*.5];const G={p:c,R:vmEuler(rx,ry,0)};const M=vm105();
  /* v105 claudeB: bare wrist and forearm, a turned-back cuff, then the sleeve to the elbow; the sleeve is a round tube that narrows to the wrist */
  vmBox(G,0,0,L*.5-.085,.054,.05,.11,skin,vb,0,0,M.taper);vmBox(G,0,0,L*.5-.142,.084,.08,.032,cuff,vb,0,0,M.cyl);vmBox(G,0,-.003,L*.5-.15-L*.42,.09,.084,L*.84,sleeve,vb,0,0,M.taper);
  vmBox(G,0,0,L*.5-.142,.088,.084,.008,sc3(cuff,.75),vb,0,0,M.cyl)}
/* hide the talk bar while you are fighting that person */


/* a thin box from point a to point b in camera space (bow limbs, string, arrow) */
function vmSeg(a,b,th,col,vb){const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]];const L=Math.hypot(d[0],d[1],d[2])||.001;const G={p:[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2],R:vmEuler(Math.asin(d[1]/L),Math.atan2(d[0],d[2]),0)};vmBox(G,0,0,0,th,th,L,col,vb)}

/* ---------- the weak run, and a bad name makes people run ---------- */
function cbLawman(e){const j=e.v&&e.v.job;return!!(j&&(j.k==='guard'||j.k==='constable'))}
function cbFamily(e){const v=e.v;if(typeof FAM!=='undefined'&&(FAM.partner===v.name||FAM.court===v.name))return true;try{if(typeof myKids==='function'&&myKids().includes(e))return true}catch(_){}return false}
/* who counts as weak: children, the old, the timid, the frail, and anyone far outmatched by a trained fighter */
function cbWeak(e){const v=e.v,age=v.age||30;if(cbLawman(e))return false;if(age<14||age>=62)return true;if(hasT(e,'timid'))return true;if(hasT(e,'hotheaded'))return false;
  const d=typeof dnaOf==='function'?dnaOf(e):null;if(d&&d.fit<.22&&Math.random()<.6)return true;if(hasT(e,'shy')&&Math.random()<.4)return true;
  const me=(skill('martial')||0)+(skill('strength')||0)*.5;return me>=6&&Math.random()<.5}
function cbFlee(e,secs,why){if(!e||e.dead||e.type!=='villager')return;/* v107 claudeB (Sol's combat area): someone who has taken up a lance for the hearths does not flee your weapon; they came for it. Only a real wound can still send them off. */if(e.cop&&e.cop.st!=='dead'&&e.cop.st!=='return'&&why!=='hurt'){e.flee=null;return}e.flee={t:secs||10,why};if(e.brawl)e.brawl=null;e.working=false;emote(e,'',3);
  const L={fight:['Help! Somebody help!','Leave me be!','I want no trouble!'],child:['I am just a child! Mama!','Help! Help!'],hurt:/* v105 bea: Murder! only for a death */['I am bleeding! Help me!','Watch! Someone help!','Get away from me!'],rep:['It is them! Run!','Stay away from me!','Please, do not hurt me!','Lock your doors, it is the brute!'],weapon:['Put that away!','They have a weapon! Run!']}[why]||['Help!'];
  npcSay(e,pick(L),2400);try{bumpFeel(e,'fear',why==='rep'?18:30,why==='rep'?'your reputation':'you tried to fight them','you')}catch(_){}if(CB.lock===e&&!CB.soft)CB.lock=null;CB.fled=(CB.fled||0)+1}
/* fear of a bad name: checked twice a second for people near you */
let cbFearT=0;function cbFearTick(dt){cbFearT-=dt;if(cbFearT>0)return;cbFearT=.5;if(IN.on||bmOn)return;const h=standing('settlers');const wanted=(law&&law.wanted>0)?1:0;const fear=(town.fear||0)/100;
  const bad=Math.max(0,(-h-20)/80);const armed=!!(cbWeapon()||CB.aim);const base=bad*.42+wanted*.3+fear*.1+(armed&&bad>0?.15:0)+(CB.aim?.15:0);if(base<=0)return;const now=cbNow();
  for(const e of villagers()){if(e.dead||e.hidden||e.v.sleeping||e.flee||e.brawl||cbLawman(e)||cbFamily(e))continue;if(e.fleeCd&&now<e.fleeCd)continue;const d=Math.hypot(e.x-P.x,e.z-P.z);if(d>7.5)continue;
    let p=base*(d<3.5?1.4:1);if(hasT(e,'timid'))p*=1.8;if(hasT(e,'hotheaded')||hasT(e,'greedy'))p*=.4;if((e.v.age||30)>=62||(e.v.age||30)<14)p*=1.5;if(friendOf(e)>30)p*=.3;
    if(Math.random()<p*.75){cbFlee(e,6+Math.random()*5,CB.aim||armed&&bad<=0?'weapon':'rep')}else e.fleeCd=now+4}}
{HH.on("combatTick:filter",function(__hhResult,dt){if(running&&!inMenu)cbFearTick(dt)},{id:"combatTick@v101:7429",owner:"claude2",order:7429,stage:"combatTick#9",direct:1})}

