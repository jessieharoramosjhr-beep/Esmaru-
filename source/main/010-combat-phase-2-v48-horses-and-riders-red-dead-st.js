/* ===================== COMBAT PHASE 2 (v48): HORSES AND RIDERS, RED DEAD STYLE; A LIVING TOWN =====================
   1. A new horse: rounded barrel, chest and rump, a neck and head that bob, ears, mane and a tail that swings,
      and legs that bend at the knee and hock. Four gaits with their own footfalls: walk, trot, canter, gallop.
      Idle horses shift, swish their tails and drop their heads to graze. Horses rear, buck, and go down.
   2. Riders are the real villagers, seated on the saddle with feet in the stirrups and hands on the reins, rocking
      with the gait and leaning into a gallop. Carters sit on the bench, and some wagons carry an armed guard.
   3. Riders can be struck or shot. They are knocked out of the saddle and their horse bolts. Hotheads and brave
      men get up and fight, the rest run. Attack a wagon and the carter whips the horses and flees while the guard
      jumps down to fight you. Horses can be shot and killed.
   4. Your horse: health, stamina, hunger and dirt like Red Dead's cores, bond levels 1 to 4 (bigger stats, calmer
      under attack, a longer whistle). Hits taken in the saddle can hurt the horse, and a green horse may throw
      you. A horse that goes down can be saved with a Horse Reviver within a minute and a half, or it dies.
      Tap HORSE twice beside it for care: pat, brush, feed, revive.
   5. Wild horses graze in herds away from town. Approach slowly (a run or a gallop sends the herd off), press
      HORSE to calm it until it settles, mount, then lean against every buck (left, right or back) to break it.
   6. Red Dead style stables: your horses with stat bars, up to three kept at the stable, horses for sale in a
      choice of coats, saddles, blankets and saddlebags, provisions and the reviver, renaming and selling.
   7. From Rockstar's playbook, people react to you: they glance at you as you pass, comment on blood, a drawn
      weapon, your bounty, your horse, the weather or the plague, greet you by name if they like you, and get angry
      if you follow them. */

/* ---------- small matrix kit ---------- */
const HM4=()=>new Float32Array(16);
function mT(x,y,z){const o=HM4();o[0]=o[5]=o[10]=o[15]=1;o[12]=x;o[13]=y;o[14]=z;return o}
function mRx(a){const o=HM4(),c=Math.cos(a),s=Math.sin(a);o[0]=1;o[5]=c;o[6]=s;o[9]=-s;o[10]=c;o[15]=1;return o}
function mRy(a){const o=HM4(),c=Math.cos(a),s=Math.sin(a);o[0]=c;o[2]=-s;o[5]=1;o[8]=s;o[10]=c;o[15]=1;return o}
function mRz(a){const o=HM4(),c=Math.cos(a),s=Math.sin(a);o[0]=c;o[1]=s;o[4]=-s;o[5]=c;o[10]=1;o[15]=1;return o}
function mS(x,y,z){const o=HM4();o[0]=x;o[5]=y;o[10]=z;o[15]=1;return o}
function mM(...L){let a=L[0];for(let i=1;i<L.length;i++){const o=HM4();mmul(o,a,L[i]);a=o}return a}
function hbx(par,M,sx,sy,sz,c,hang){const W=mM(par,M,hang?mT(0,-sy/2,0):mT(0,0,0),mS(sx,sy,sz));gl.uniformMatrix4fv(progE.u.uModel,false,W);gl.uniform4f(progE.u.uColor,c[0],c[1],c[2],1);gl.drawArrays(gl.TRIANGLES,0,cubeV.length/6)}

/* ---------- 1. the horse ---------- */
const GAIT={walk:{o:[.25,.75,0,.5],a:.36,k:.55,b:.015},trot:{o:[0,.5,.5,0],a:.5,k:.85,b:.05},canter:{o:[.42,.55,0,.12],a:.62,k:1,b:.06},gallop:{o:[.48,.6,0,.12],a:.82,k:1.25,b:.08}};
function gaitOf(sp){return sp<.25?null:sp<2.8?'walk':sp<5.6?'trot':sp<8.2?'canter':'gallop'}
function drawHorse(h){const c=h.coat||[.45,.28,.14],dk=[c[0]*.55,c[1]*.5,c[2]*.48],mane=h.mane||(c[0]>.6?[.3,.28,.26]:[.1,.08,.07]),hoof=[.12,.1,.09];const sock=h.sock?[.85,.82,.76]:[c[0]*.7,c[1]*.66,c[2]*.62];
  const g=gaitOf(h.spd||0),G=g?GAIT[g]:null,ph=(h.ph||0)%1,TAU=6.2832,t=(performance.now()/1000)+(h.seed||0)*10;
  const bob=G?Math.abs(Math.sin(ph*TAU*(g==='trot'?2:1)))*G.b:0,rock=G&&(g==='gallop'||g==='canter')?Math.sin(ph*TAU)*.07:0;
  const dn=h.down||0,rear=h.rear||0,buck=h.buck||0;
  let B=mM(mT(h.x,h.y+bob,h.z),mRy(h.yaw||0));
  if(dn>0)B=mM(B,mT(0,.2*dn,0),mRz(1.45*dn*(h.side||1)));
  if(rear>0)B=mM(B,mT(0,.9,.55),mRx(-.75*rear),mT(0,-.9,-.55));
  if(buck>0)B=mM(B,mT(0,.9,-.55),mRx(.42*buck),mT(0,-.9,.55));
  B=mM(B,mT(0,1.2,0),mRx(rock),mT(0,-1.2,0));
  /* body */
  hbx(B,mT(0,1.2,0),.5,.54,1.22,c);hbx(B,mT(0,1.16,-.56),.46,.5,.38,c);hbx(B,mT(0,1.24,.55),.5,.52,.44,[c[0]*.96,c[1]*.96,c[2]*.96]);hbx(B,mT(0,.97,0),.38,.12,.9,[c[0]*.85,c[1]*.85,c[2]*.85]);
  /* legs: front left, front right, hind left, hind right */
  const LP=[[-.16,1.0,-.56],[.16,1.0,-.56],[-.16,1.04,.58],[.16,1.04,.58]];
  for(let i=0;i<4;i++){const front=i<2;let a=0,kn=0;if(G){const s=Math.sin((ph+G.o[i])*TAU),cs=Math.cos((ph+G.o[i])*TAU);a=G.a*s;kn=Math.max(0,cs)*G.k}
    else if(!dn){a=(h.idle||0)*(i===3?.08:0)}
    if(rear>0&&front){a=.95*rear;kn=1.3*rear}if(buck>0&&!front){a=-.85*buck;kn=-.2}if(dn>0){a=a*(1-dn)+(front?.5:-.4)*dn;kn=kn*(1-dn)+.3*dn}
    const J=mM(B,mT(...LP[i]),mRx(a));hbx(J,mT(0,0,0),front?.13:.15,.52,front?.15:.2,c,true);
    const K=mM(J,mT(0,-.5,front?0:.04),mRx(front?-kn:kn*.75));hbx(K,mT(0,0,0),.085,.44,.09,sock,true);hbx(K,mT(0,-.46,-.015),.11,.08,.13,hoof)}
  /* neck and head */
  let na=-.7+(G?Math.sin(ph*TAU*2)*(g==='gallop'?.1:.05):0)+(h.graze||0)*1.25-rear*.3;if(dn>0)na=na*(1-dn)+.6*dn;
  const N=mM(B,mT(0,1.36,-.66),mRx(na));hbx(N,mT(0,.36,-.04),.22,.78,.34,c);hbx(N,mT(0,.36,.13),.07,.74,.12,mane);
  const Hd=mM(N,mT(0,.74,-.08),mRx(.55-(h.graze||0)*.2+rear*.2));hbx(Hd,mT(0,-.02,-.22),.2,.22,.52,c);hbx(Hd,mT(0,-.07,-.48),.16,.17,.14,[c[0]*.75,c[1]*.75,c[2]*.75]);
  hbx(Hd,mT(-.07,.16,.02),.05,.12,.05,dk);hbx(Hd,mT(.07,.16,.02),.05,.12,.05,dk);hbx(Hd,mT(-.105,.02,-.24),.02,.04,.04,[.04,.04,.04]);hbx(Hd,mT(.105,.02,-.24),.02,.04,.04,[.04,.04,.04]);
  if(h.bridle)hbx(Hd,mT(0,-.04,-.36),.215,.04,.04,[.18,.12,.08]);
  /* tail */
  const sw=Math.sin(t*1.7+(h.seed||0)*7)*.35*(G?.4:1),lift=G&&g==='gallop'?.75:G&&g==='canter'?.45:.12;
  const Tl=mM(B,mT(0,1.38,.78),mRx(.25+lift),mRz(sw*.3));hbx(Tl,mT(0,0,0),.1,.36,.1,mane,true);const T2=mM(Tl,mT(0,-.34,0),mRx(-.15-lift*.5),mRz(sw*.4));hbx(T2,mT(0,0,0),.13,.48,.12,mane,true);
  /* tack */
  if(h.saddle){const sc=h.saddleC||[.3,.17,.09],bc=h.blanket||[.42,.12,.1];hbx(B,mT(0,1.47,-.02),.58,.05,.7,bc);hbx(B,mT(0,1.52,-.02),.42,.09,.48,sc);hbx(B,mT(0,1.6,-.22),.18,.12,.1,sc);
    for(const sd of[-1,1]){hbx(B,mT(sd*.29,1.3,-.02),.02,.34,.04,[.16,.11,.07]);hbx(B,mT(sd*.29,1.1,-.02),.07,.04,.1,[.4,.4,.42])}if(h.bags)for(const sd of[-1,1])hbx(B,mT(sd*.3,1.32,.38),.1,.26,.26,[.36,.26,.15])}}

/* ---------- 2. seated people ---------- */
function rideL(sf){const F=HU.frame;if(!F)return null;return{vp:mVP,sc:F.sk.sc,lvl:F.sk.lvl,amb:F.amb,sunF:sf,bl:0,fogNear:F.fogNear,fogFar:F.fogFar,fogCol:F.fogCol,a:1}}
function seatHuman(e,x,y,z,yaw,gal,ph,bench,speed){const L=rideL(sunFrac(Math.floor(x),Math.floor(y+1),Math.floor(z)));if(!L)return true;let dn;try{dn=dnaOf(e)}catch(_){return false}
  const res=HU.res;
  try{const age=e.v.age??35;let ok=outfitKeyFor(e);if(ok==='sleep')ok='everyday';
    const dx=x-camEx,dz=z-camEz;const picked=huPick(dn,age,ok,null,huTier(dx*dx+dz*dz));
    /* Share the world mesh budget. Waiting for a body never flashes the old box rider. */
    if(!picked)return true;HU.res=picked;
    const D=bodyDims(dn,ageBucket(age));let rock=0;
    if(!bench){const gait=gaitOf(speed??(gal?gal> .5?9:6:0)),G=gait&&GAIT[gait];
      if(G){y+=Math.abs(Math.sin(ph*Math.PI*2*(gait==='trot'?2:1)))*G.b;
        if(gait==='gallop'||gait==='canter')rock=Math.sin(ph*Math.PI*2)*.07}
      const off=-(SEATY-1.2)*Math.sin(rock)-.02;x+=Math.sin(yaw)*off;z+=Math.cos(yaw)*off;
      y+=(SEATY-1.2)*(Math.cos(rock)-1)}
    /* y names the pelvis contact point, independent of the rider's height. */
    drawHumanMesh(dn,age,ok,null,x,y-D.legLen*.5*HSC,z,yaw,0,0,performance.now()/1000+((dn.uid||1)%100),{fight:{st:'ride',k:1,gal,ph,rock,bench:!!bench},splay:bench?0:.48,sw:[0,0,0]},L)
  }catch(err){logErr(err&&err.message,'rider');return true}finally{HU.res=res;restoreProgE()}return true}
function rigProxy(r,role){const k=role+'P';if(!r[k]){r[k]={type:'villager',v:{name:role==='guard'?'Guard':role==='rd'?pk(['Tom Rider','Will Drover','Hugh Walker','Ada Traveller','Joan Pilgrim']):'Carter',age:28+Math.floor(Math.random()*30),sex:'m'},x:r.x,z:r.z,tint:r.coat}}return r[k]}
const LOOSE=[],DEADH=[];let SEATY=1.64,BENCHY=1.02;
function rigSpeed(r){return(RIG_SPEED[r.kind]||3)*(r.slow||1)*(r.flee?2.2:1)}
drawRigs=function(){const far2=110*110,near2=110*110;
  for(const r of rigs){if(r.wait>0)continue;const dx=r.x-camEx,dz=r.z-camEz,d2=dx*dx+dz*dz;if(d2>far2)continue;if(!frusSphere(r.x,r.y+1.2,r.z,3))continue;const sf=sunFrac(Math.floor(r.x),Math.floor(r.y+1),Math.floor(r.z));gl.uniform1f(progE.u.uSunF,sf);gl.uniform1f(progE.u.uBL,0);gl.uniform1f(progE.u.uEmit,0);
    const sp=r.visSp??rigSpeed(r);const ph=r.visSp!=null?(performance.now()/1000*r.visSp*.12)%1:r.anim*.085;const cs=Math.cos(r.yaw),sn=Math.sin(r.yaw);const W=(lx,lz)=>[r.x+cs*lx+sn*lz,r.z-sn*lx+cs*lz];
    const isCart=r.kind==='cart'||r.kind==='wagon';drawHorse({x:r.x,y:r.y,z:r.z,yaw:r.yaw,ph,spd:sp,coat:r.coat,seed:(r.from||1)*.13,saddle:!isCart,bridle:true});
    if(isCart){const parts=MODEL_CART.concat(r.cargo&&!r.back?[{p:[0,1.02,1.55],s:[.9,.32,1.1],c:CARGO_COL[r.cargo]||CARGO_COL.goods}]:[]).concat(r.kind==='wagon'?MODEL_CANOPY:[]);drawParts(parts,r.x,r.y,r.z,r.yaw,r.anim,1,{});
      const near=d2<near2;const seat=W(r.guard?-.22:0,.95);seatHuman(rigProxy(r,'drv'),seat[0],r.y+BENCHY,seat[1],r.yaw,r.flee?1:0,ph,true);
      if(r.guard){const gs=W(.26,.95);seatHuman(rigProxy(r,'guard'),gs[0],r.y+BENCHY,gs[1],r.yaw,0,ph,true)}}
    else seatHuman(r.owner||rigProxy(r,r.kind==='patrol'?'guard':'rd'),r.x,r.y+SEATY,r.z,r.yaw,sp>8?1:sp>5?.5:0,ph,false,sp)}
  for(const h of LOOSE){gl.uniform1f(progE.u.uSunF,sunFrac(Math.floor(h.x),Math.floor(h.y+1),Math.floor(h.z)));drawHorse(h)}
  for(const h of DEADH){gl.uniform1f(progE.u.uSunF,sunFrac(Math.floor(h.x),Math.floor(h.y+1),Math.floor(h.z)));drawHorse(Object.assign({},h,{down:1}))}
  for(const h of WILD.list){const dx=h.x-camEx,dz=h.z-camEz;if(dx*dx+dz*dz>far2)continue;gl.uniform1f(progE.u.uSunF,sunFrac(Math.floor(h.x),Math.floor(h.y+1),Math.floor(h.z)));if(TAME.on&&TAME.h===h){const ph=TAME.dir==='fwd';drawHorse(Object.assign({},h,{spd:0,graze:0,buck:ph?0:TAME.bk,rear:ph?TAME.bk:0}))}else drawHorse(h)}
  if(myHorse){const h=myHorse;const ride=P.riding;const x=ride?P.x:h.x,y=ride?P.y:h.y,z=ride?P.z:h.z,yaw=ride?P.yaw:h.yaw;gl.uniform1f(progE.u.uSunF,sunFrac(Math.floor(x),Math.floor(y+1),Math.floor(z)));
    const sp=ride?Math.hypot(P.vx||0,P.vz||0):(h.mv||0)*7;h.ph=((h.ph||0)+(HSE.dt||0)*sp*.12)%1;const tk=TACK[h.saddleK||'riding']||TACK.riding;
    drawHorse({x,y,z,yaw,ph:h.ph,spd:sp,coat:h.coat,seed:.7,saddle:!h.wild||h.saddled,saddleC:tk.c,blanket:BLANKETS[h.blanketK||'red']||BLANKETS.red,bags:!!h.bags,bridle:true,down:h.downT>0?1:0,rear:h.rearT>0?Math.sin(Math.min(1,h.rearT/.9)*Math.PI):0,graze:!ride&&!(h.mv>0)&&Math.sin(performance.now()/4000)>.4?1:0})}}

/* ---------- 3. hitting riders, wagons and horses ---------- */
function rigLocal(r,x,z){const dx=x-r.x,dz=z-r.z,cs=Math.cos(r.yaw),sn=Math.sin(r.yaw);return[cs*dx-sn*dz,sn*dx+cs*dz]}
function rigHit(x,y,z){for(const r of rigs){if(r.wait>0)continue;if(Math.abs(x-r.x)>3||Math.abs(z-r.z)>3)continue;const[lx,lz]=rigLocal(r,x,z);const yy=y-r.y;const isCart=r.kind==='cart'||r.kind==='wagon';
    if(!isCart&&Math.abs(lx)<.34&&Math.abs(lz)<.4&&yy>1.45&&yy<2.65)return{r,part:'rider'};
    if(isCart&&Math.abs(lx)<.6&&lz>.6&&lz<1.25&&yy>1.2&&yy<2.4)return{r,part:'seat'};
    if(isCart&&Math.abs(lx)<.65&&lz>.6&&lz<2.4&&yy>.3&&yy<1.5)return{r,part:'cart'};
    if(Math.abs(lx)<.34&&lz>-1.3&&lz<.85&&yy>.6&&yy<2.1)return{r,part:'horse'}}return null}
function rigRemove(r){const i=rigs.indexOf(r);if(i>=0)rigs.splice(i,1)}
function looseHorse(r,flee){LOOSE.push({x:r.x,y:r.y,z:r.z,yaw:r.yaw,coat:r.coat,seed:Math.random(),saddle:true,bridle:true,t:0,flee:flee?7:0,ph:0,spd:0})}
function throwRider(r,why){const e=r.owner;rigRemove(r);if(!e)return null;e.hidden=false;if(e.v){e.v.riding=null;e.v.path=null;e.v.gk=null}const cs=Math.cos(r.yaw),sn=Math.sin(r.yaw);const sd=Math.random()<.5?-1:1;
  e.x=r.x+cs*.9*sd;e.z=r.z-sn*.9*sd;const g=groundY(Math.floor(e.x),Math.floor(e.z));e.y=(g>0?g+1:r.y)+.02;e.vy=0;e.yaw=r.yaw;e.knT=1.5;e.knD=1.5;e.stunT=1.5;e._dmReact=performance.now()+1500;e._dmWhy=why;
  if(why!=='horse')looseHorse(r,true);try{CBS.thunk&&CBS.thunk()}catch(_){}return e}

function killRigHorse(r){const isCart=r.kind==='cart'||r.kind==='wagon';DEADH.push({x:r.x,y:r.y,z:r.z,yaw:r.yaw,coat:r.coat,seed:Math.random(),saddle:!isCart,side:Math.random()<.5?-1:1,t:0});try{bloodPool(r.x,r.z,.9,.1,r.y)}catch(_){}
  if(r.kind==='rider'&&r.owner){const e=throwRider(r,'horse');if(e){e.knT=2.2;e.stunT=2.2}}else if(r.kind==='rider'||r.kind==='traveller'||r.kind==='patrol')throwStranger(r,'horse');else{rigRemove(r);if(isCart){WRECK.push({r,t:0});if(r.guard)cartGuard(r)}}cbMsg('The horse is down','bad')}
const WRECK=[];
function spawnFighter(x,z,name,st,hp,col){const g=spawnCop(x,z,'sword',{});g.cop=null;g.guard=1;g.outlaw={st,camp:{x,z},cd:.6,koHp:70,ko:0,wp:null,sayT:0};g.v.name=name;g.hp=hp;g.maxHp=hp;g.lawArm=st==='fight'?'sword':null;g.knT=1.3;g.knD=1.3;g.stunT=1.2;
  if(col){const dn=dnaOf(g);for(const k of Object.keys(dn.out))dn.out[k]=Object.assign({},dn.out[k],{top:'tunic',topC:col,cloak:st!=='fight',head:'hood',headC:col+3});dn._v=(dn._v||0)+1}return g}
function cartGuard(r){if(!r.guard)return;r.guard=false;try{const cs=Math.cos(r.yaw),sn=Math.sin(r.yaw);const x=r.x+cs*1.1+sn*1,z=r.z-sn*1.1+cs*1;const g=spawnFighter(x,z,'Caravan guard','fight',40);g.stunT=0;g.knT=0;npcSay(g,pk(['Get away from the cart!','You picked the wrong wagon, thief.','Drive on! I have him!']),2600)}catch(e){console.warn('guard',e)}}
/* travellers and the mounted watch are not townsfolk: they hit the ground as strangers who fight or run */
function throwStranger(r,why){rigRemove(r);if(why!=='horse')looseHorse(r,true);const cs=Math.cos(r.yaw),sn=Math.sin(r.yaw);const x=r.x+cs*.9,z=r.z-sn*.9;try{CBS.thunk&&CBS.thunk()}catch(_){}
  try{if(r.kind==='patrol'){const g=spawnFighter(x,z,'Mounted watchman','fight',52);npcSay(g,pk(['Assaulting the watch? You will hang for this!','In the name of the reeve!']),2600);crime('assault',x,z,null);return g}
    const fight=Math.random()<.45;const g=spawnFighter(x,z,pk(['Traveller','Drover','Pilgrim','Pedlar']),fight?'fight':'flee',32,2);npcSay(g,fight?pk(['You will pay for that!','Robbing honest folk on the king\'s road? Come here!']):pk(['Mercy! I have nothing!','Thieves on the road! Help!']),2600);crime('assault',x,z,null);return g}catch(e){console.warn('stranger',e)}return null}
function cartAttacked(r){if(r.flee)return;r.flee=1;cbMsg(r.guard?'The carter whips the horses on and the guard jumps down':'The carter whips the horses and flees','bad');cartGuard(r);try{crime('theft',r.x,r.z,null)}catch(_){}}
function rigHorseHit(r,dmg){r.hhp=(r.hhp??55)-dmg;try{bloodPool(r.x,r.z,.12,.4,r.y)}catch(_){}if(r.hhp<=0){killRigHorse(r);return}if(r.kind==='cart'||r.kind==='wagon')cartAttacked(r);else{r.flee=1}}
/* melee: nobody in reach, so look for a rider, a wagon or a horse in front */
/* Mounted melee is resolved once, by mountTarget in jsCJ. */
{const _ca=cbArrows;cbArrows=function(dt){try{for(const a of CB.arrows){if(a.stuck)continue;for(let s=1;s<=6;s++){const f=s/6;const x=a.x+a.vx*dt*f,y=a.y+a.vy*dt*f,z=a.z+a.vz*dt*f;const h=rigHit(x,y,z);if(!h)continue;
        a.stuck=true;a.life=.1;if(h.part==='rider'){const e=h.r.owner?throwRider(h.r,'arrow'):throwStranger(h.r,'arrow');if(e){a.x=e.x;a.y=e.y+1.2;a.z=e.z;try{cbArrowHit(e,a)}catch(_){}}}else if(h.part==='horse')rigHorseHit(h.r,(a.dmg||10)*1.4);else cartAttacked(h.r);break}}}catch(err){console.warn('rigarrow',err)}return _ca.apply(this,arguments)}}
/* wagons sometimes carry a guard; every rig horse has health */
{const _sr=spawnRig;spawnRig=function(kind,a,b,o){const r=_sr.apply(this,arguments);if(r){r.hhp=55;if((kind==='wagon'||kind==='cart'&&r.cargo&&!r.hearse&&!r.refuse)&&Math.random()<.4)r.guard=true}return r}}
function rigAdvance(r,left){while(left>0&&r.i<r.pts.length-1){const a=r.pts[r.i],b=r.pts[r.i+1];const L=Math.hypot(b[0]-a[0],b[2]-a[2])||.001;const rem=(1-r.f)*L;if(left<rem){r.f+=left/L;left=0}else{left-=rem;r.i++;r.f=0}}
  if(r.i>=r.pts.length-1){rigArrive(r);rigRemove(r);return}const a=r.pts[r.i],b=r.pts[r.i+1];r.x=a[0]+(b[0]-a[0])*r.f;r.y=a[1]+(b[1]-a[1])*r.f;r.z=a[2]+(b[2]-a[2])*r.f}
{const _rt=rigsTick;rigsTick=function(dt){const r0=_rt.apply(this,arguments);try{for(const r of rigs.slice()){if(r.flee&&!(r.wait>0)){rigAdvance(r,(RIG_SPEED[r.kind]||3)*1.2*dt);r.anim+=dt*8}}}catch(_){}return r0}}

/* ---------- 4. your horse ---------- */
const HSE={dt:0,t:0,lastTap:0};
const TACK={riding:{n:'Riding Saddle',price:0,c:[.3,.17,.09],d:'Plain and worn.'},hunter:{n:'Hunter\'s Saddle',price:45,c:[.36,.24,.12],d:'Stamina drains 15 percent slower.'},war:{n:'War Saddle',price:90,c:[.18,.14,.12],d:'Steel fittings. Your horse takes a quarter less harm.'},fine:{n:'Fine Saddle',price:140,c:[.42,.12,.08],d:'Light and fast. Gallop 5 percent quicker.'}};
const BLANKETS={red:[.42,.12,.1],blue:[.16,.2,.36],green:[.18,.28,.16],black:[.08,.08,.08],grey:[.4,.4,.38],wool:[.6,.55,.45]};
const HSUP={oats:2,apple:2,reviver:0,stim:0};
function hLevel(h){return Math.min(4,1+Math.floor((h.bond||0)*4.0001))}
function hFix(h){if(h.hp===undefined)h.hp=100;if(h.hunger===undefined)h.hunger=85;if(h.dirt===undefined)h.dirt=.1;if(!h.saddleK)h.saddleK='riding';if(!h.blanketK)h.blanketK='red'}
function horseCareTick(dt){if(!myHorse)return;const h=myHorse;hFix(h);HSE.dt=dt;const ride=P.riding;const sp=ride?Math.hypot(P.vx||0,P.vz||0):0;
  h.hunger=Math.max(0,h.hunger-dt*(ride?(sp>7?.03:.016):.006));h.dirt=Math.min(1,h.dirt+dt*(ride?.0025+(WX.r||0)*.006:0));
  if(h.hp<100&&h.hunger>25&&!(h.downT>0))h.hp=Math.min(100,h.hp+dt*.4);if(h.rearT>0)h.rearT-=dt;
  if(ride&&P.sprint&&sp>6&&!isCreative()){if(h.saddleK==='hunter')h.stam=Math.min(100,h.stam+2.1*dt);if(hLevel(h)>=3)h.stam=Math.min(100,h.stam+1.6*dt);if(h.hunger<20)h.stam=Math.max(0,h.stam-4*dt)}
  if(h.downT>0){h.called=false;h.mv=0;h.downT-=dt;if(h.downT<=0){horseDies(h)}}
  const lv=hLevel(h);if(h._lv&&lv>h._lv){toast('bond','Bond level '+lv+' with '+h.name+'. '+(['','','No longer throws you when struck.','Tires less at a gallop.','Fearless. A little faster, and no longer rears when hit.'][lv]||''),4000)}h._lv=lv}
function horseDown(h){if(h.downT>0)return;h.downT=90;h.hp=0;if(P.riding){dismount();P.vy=4*launchScale1145;try{damagePlayer(6,'fall')}catch(_){}}toast('hdown',h.name+' is down and bleeding. Use a Horse Reviver quickly, or lose them.',6000);cbMsg(h.name+' is down','bad');try{bloodPool(h.x,h.z,.8,.12,h.y)}catch(_){}}
function horseDies(h){DEADH.push({x:h.x,y:h.y,z:h.z,yaw:h.yaw,coat:h.coat,seed:.7,saddle:true,side:1,t:0});crier(h.name+' is dead.');toast('hdead',h.name+' is dead. You will need another horse.',6000);myHorse=null;try{syncHorseBtn()}catch(_){}}
/* hits taken in the saddle can land on the horse, and a green horse may throw you */
{const _ph=cbPlayerHurt;cbPlayerHurt=function(e,dmg,src){if(P.riding&&myHorse&&Math.random()<.4){const h=myHorse;hFix(h);const war=h.saddleK==='war'?.75:1;h.hp-=dmg*1.5*war;if(hLevel(h)<4)h.rearT=.9;try{SFX.neigh&&SFX.neigh()}catch(_){}if(h.hp<=0){horseDown(h);return}
    if(hLevel(h)<=1&&dmg>6&&Math.random()<.35&&!isCreative()){dismount();P.vy=5*launchScale1145;toast('thrown',h.name+' panics and throws you.',2500)}return}return _ph.apply(this,arguments)}}
{const _hs=horseSpeed;horseSpeed=function(){const v=_hs();const h=myHorse;return h?v*(h.saddleK==='fine'?1.05:1)*(hLevel(h)>=4?1.03:1)*(h.hp<30?.85:1):v}}
{const _hg=horseGallop;horseGallop=function(){const v=_hg();const h=myHorse;return h?v*(h.saddleK==='fine'?1.05:1)*(hLevel(h)>=4?1.03:1)*(h.hp<30?.85:1):v}}
/* care: tap HORSE twice beside your horse */
{const _hb=horseBtn;horseBtn=function(){const now=performance.now();if(TAME.on)return;const w=nearWild(4.5);if(w&&!P.riding){tameAct(w);return}
  if(myHorse&&!P.riding&&Math.hypot(myHorse.x-P.x,myHorse.z-P.z)<3.2){if(myHorse.downT>0){openCare();return}if(now-HSE.lastTap<420){HSE.lastTap=0;openCare();return}HSE.lastTap=now;setTimeout(()=>{if(HSE.lastTap===now){HSE.lastTap=0;_hb()}},430);return}return _hb()}}
function openCare(){const h=myHorse;if(!h)return;hFix(h);if(document.pointerLockElement)document.exitPointerLock();inMenu=true;paused=true;setHud(false);const lv=hLevel(h);const bar=(n,v)=>`<div class="recipe"><div><b>${n}</b></div><span style="flex:1;max-width:55%"><i style="display:block;height:8px;border-radius:4px;background:linear-gradient(90deg,#c9a45a ${Math.round(v)}%,#3a322a ${Math.round(v)}%)"></i></span></div>`;
  showScreen(`<div class="panel"><div style="display:flex;justify-content:space-between;align-items:center"><h2>${h.name}</h2><button class="btn sm" data-a="close">Done</button></div>
  <p class="sub">${(HORSE_BREEDS[h.breed]||{n:'Horse'}).n}${h.wild?' (wild caught)':''} · Bond level ${lv}${h.downT>0?' · <b style="color:#d9776a">Down, '+Math.ceil(h.downT)+'s left</b>':''}</p>
  ${bar('Health',h.hp)}${bar('Stamina',h.stam??100)}${bar('Fed',h.hunger)}${bar('Clean',100-h.dirt*100)}
  ${h.downT>0?`<button class="btn pri" data-a="revive">Use a Horse Reviver (${HSUP.reviver} left)</button>`:`<button class="btn" data-a="pat">Pat and calm</button><button class="btn" data-a="brush">Brush</button>
  <button class="btn" data-a="oats">Feed oats (${HSUP.oats})</button><button class="btn" data-a="apple">Feed an apple (${HSUP.apple})</button>${HSUP.stim?`<button class="btn" data-a="stim">Horse stimulant (${HSUP.stim})</button>`:''}`}
  <p class="small">Buy oats, apples, revivers, tack and more horses at any stable.</p></div>`);
  scr.onclick=ev=>{const b=ev.target.closest('[data-a]');if(!b)return;sfx.ui();const k=b.dataset.a;const now=performance.now();
    if(k==='close'){closePanel();return}
    if(k==='revive'){if(HSUP.reviver<1){toast('rv','You have no Horse Reviver.',2000);return}HSUP.reviver--;h.downT=0;h.hp=45;toast('rv',h.name+' staggers back to their feet.',3000);openCare();return}
    if(k==='pat'){if(now-(h.patT||0)>45000){h.patT=now;h.bond=Math.min(1,h.bond+.012)}toast('pat','You pat '+h.name+'\'s neck.',1500);openCare();return}
    if(k==='brush'){const was=h.dirt;h.dirt=0;if(was>.15)h.bond=Math.min(1,h.bond+.03);toast('br',h.name+' is clean.',1500);openCare();return}
    if(k==='oats'||k==='apple'){if(HSUP[k]<1){toast('fd','You have none. Buy some at a stable.',2000);return}HSUP[k]--;h.hunger=Math.min(100,h.hunger+(k==='oats'?45:20));h.bond=Math.min(1,h.bond+(k==='oats'?.025:.04));h.stam=Math.min(100,(h.stam??100)+20);openCare();return}
    if(k==='stim'){if(HSUP.stim<1)return;HSUP.stim--;h.stam=100;openCare()}}}

/* ---------- 5. wild horses ---------- */
Object.assign(HORSE_BREEDS,{moor:{n:'Moorland Pony',walk:6.6,gallop:10.4,price:30,lvl:1,wild:1,d:'Small, shaggy and sure footed. Caught wild on the heath.'},wildcourser:{n:'Wild Courser',walk:7.4,gallop:12.2,price:80,lvl:1,wild:1,d:'A lean wild runner. Hard to break, fast once you have.'}});
const HSTAT={cob:[6,7,3,4,5],palfrey:[5,6,5,5,7],courser:[5,5,7,7,6],destrier:[8,6,6,4,4],moor:[5,6,4,5,6],wildcourser:[5,5,6,7,5]};
const WILD={list:[],seed:null,t:0};
const WCOATS=[[.45,.28,.14],[.62,.36,.18],[.2,.15,.12],[.72,.7,.66],[.55,.42,.3],[.5,.45,.36],[.33,.3,.28],[.8,.76,.68]];
function wildSpawn(){WILD.seed=SEED;WILD.list.length=0;const hx=town.hall?town.hall.cx:SX/2,hz=town.hall?town.hall.cz:SZ/2;let herds=0;
  for(let k=0;k<400&&herds<3;k++){const x=8+Math.random()*(SX-16),z=8+Math.random()*(SZ-16);if(Math.hypot(x-hx,z-hz)<70)continue;const g=groundY(Math.floor(x),Math.floor(z));if(g<SEA+2)continue;if(world[IDX(Math.floor(x),g,Math.floor(z))]!==GRASS)continue;
    let flat=true,open=0;for(let dz=-6;dz<=6;dz+=3)for(let dx=-6;dx<=6;dx+=3){const gg=groundY(Math.floor(x+dx),Math.floor(z+dz));if(Math.abs(gg-g)>2)flat=false;if(!get(Math.floor(x+dx),gg+1,Math.floor(z+dz)))open++}if(!flat||open<20)continue;
    herds++;const n=3+Math.floor(Math.random()*3);const br=Math.random()<.6?'moor':'wildcourser';for(let i=0;i<n;i++){const a=Math.random()*6.28,r=Math.random()*5;WILD.list.push({x:x+Math.cos(a)*r,z:z+Math.sin(a)*r,y:g+1,yaw:Math.random()*6.28,coat:WCOATS[(Math.random()*WCOATS.length)|0],sock:Math.random()<.3,seed:Math.random(),breed:br,hx:x,hz:z,st:'graze',t:Math.random()*5,ph:0,spd:0,calm:0,ag:0,graze:0})}}}
function nearWild(r){let best=null,bd=r;for(const h of WILD.list){const d=Math.hypot(h.x-P.x,h.z-P.z);if(d<bd){bd=d;best=h}}return best}
function wildTick(dt){if(!running||bmOn&&!WILD.list.length)return;if(WILD.seed!==SEED&&town.hall)wildSpawn();const pSp=P.riding?Math.hypot(P.vx||0,P.vz||0):(P.sprint?6:Math.hypot(P.vx||0,P.vz||0));
  for(const h of WILD.list){if(TAME.on&&TAME.h===h)continue;const dx=h.x-P.x,dz=h.z-P.z,d=Math.hypot(dx,dz);if(d>140)continue;h.t-=dt;
    if(h.st!=='flee'&&d<14&&(P.sprint&&pSp>5||P.riding&&pSp>6.5||CB.swing||d<1.6&&h.calm<.3)){for(const o of WILD.list)if(Math.hypot(o.hx-h.hx,o.hz-h.hz)<1){o.st='flee';o.t=4+Math.random()*2;o.fx=(o.x-P.x)/(Math.hypot(o.x-P.x,o.z-P.z)||1);o.fz=(o.z-P.z)/(Math.hypot(o.x-P.x,o.z-P.z)||1)}try{SFX.neigh&&SFX.neigh()}catch(_){}}
    let vx=0,vz=0;if(h.st==='flee'){vx=h.fx*10;vz=h.fz*10;h.graze=0;if(h.t<=0){h.st='graze';h.hx=h.x;h.hz=h.z;h.t=4}}
    else{if(h.t<=0){h.t=3+Math.random()*6;if(Math.random()<.5){const a=Math.random()*6.28;h.tx=h.hx+Math.cos(a)*6;h.tz=h.hz+Math.sin(a)*6;h.st='walk'}else{h.st='graze';h.tx=null}}
      if(h.st==='walk'&&h.tx!=null){const ex=h.tx-h.x,ez=h.tz-h.z,l=Math.hypot(ex,ez);if(l<.6)h.st='graze';else{vx=ex/l*1.4;vz=ez/l*1.4}}
      h.graze+=((h.st==='graze'&&d>5?1:0)-h.graze)*Math.min(1,dt*1.5);if(d<5)h.ag=Math.max(0,h.ag-dt*.05);h.calm=Math.max(0,h.calm-dt*.12)}
    const sp=Math.hypot(vx,vz);if(sp>.05){const nx=h.x+vx*dt,nz=h.z+vz*dt;const g=groundY(Math.floor(nx),Math.floor(nz));if(g>SEA&&Math.abs(g+1-h.y)<1.6){h.x=nx;h.z=nz;h.y+=((g+1)-h.y)*Math.min(1,dt*8)}else{h.fx=-(h.fx||0);h.fz=-(h.fz||0);h.st=h.st==='flee'?'flee':'graze'}
      const ty=Math.atan2(-vx,-vz);let dd=ty-h.yaw;while(dd>Math.PI)dd-=6.283;while(dd<-Math.PI)dd+=6.283;h.yaw+=dd*Math.min(1,dt*4)}h.spd=sp;h.ph=((h.ph||0)+dt*sp*.12)%1}
  tameUI()}
/* taming: calm, mount, ride out the bucks */
const TAME={on:false,h:null,t:0,ok:0,fail:0,dir:null,dirT:0,bk:0};
function tameAct(h){if(h.st==='flee'){toast('tm','It is spooked. Let the herd settle.',1500);return}h.calm=Math.min(1.2,h.calm+.26);h.ag=Math.max(0,h.ag-.1);h.st='graze';h.t=6;if(h.calm<1){cbMsg('Easy... easy now ('+Math.round(h.calm*100)+'%)','combo');return}
  /* mount up and start the bucking */
  TAME.on=true;TAME.h=h;TAME.t=0;TAME.ok=0;TAME.fail=0;TAME.dir=null;TAME.dirT=.9;TAME.ex=P.x+1.1;TAME.ez=P.z;P.x=h.x;P.z=h.z;P.y=h.y;P.eye=2.45;P.vx=P.vz=0;cbMsg('Hold on! Lean against the bucks','master')}
function tameTick(dt){if(!TAME.on)return;const h=TAME.h;TAME.t+=dt;P.x=h.x;P.z=h.z;P.y=Math.max(P.y,h.y);P.vx=P.vz=0;
  TAME.dirT-=dt;TAME.bk=Math.max(0,TAME.bk-dt*2.5);
  if(!TAME.dir&&TAME.dirT<=0){TAME.dir=pk(['left','right','fwd']);TAME.dirT=.9;TAME.bk=1;try{SFX.neigh&&SFX.neigh()}catch(_){}if(PAD.on)try{rumble(.7,.5,180)}catch(_){}P.yaw+=TAME.dir==='left'?.35:TAME.dir==='right'?-.35:0;VB.ky=(VB.ky||0)+(TAME.dir==='left'?.08:-.08)}
  if(TAME.dir){const mx=inp.mx||0,mz=inp.mz||0;const good=TAME.dir==='left'?mx>.45:TAME.dir==='right'?mx<-.45:mz<-.45;const bad=TAME.dir==='left'?mx<-.45:TAME.dir==='right'?mx>.45:mz>.45;
    if(good){TAME.ok++;TAME.dir=null;TAME.dirT=.55+Math.random()*.5;cbMsg('Good! '+TAME.ok+'/3','good')}else if(bad||TAME.dirT<=0){TAME.fail++;TAME.dir=null;TAME.dirT=.7;cbMsg('Losing it!','bad')}}
  if(TAME.ok>=3){tameWin(h)}else if(TAME.fail>=2){tameLose(h)}}
function tameWin(h){TAME.on=false;const i=WILD.list.indexOf(h);if(i>=0)WILD.list.splice(i,1);if(myHorse){if(STB.list.length<3){STB.list.push(myHorse);toast('stb',myHorse.name+' has gone to the stable.',3000)}}
  myHorse={breed:h.breed,name:HORSE_NAMES[(Math.random()*HORSE_NAMES.length)|0],x:h.x,y:h.y,z:h.z,yaw:h.yaw,coat:h.coat,bond:.04,stam:100,hp:100,hunger:70,dirt:.4,anim:0,mv:0,called:false,wild:1,saddled:false};
  mount();toast('tamed','Broken! You call the horse '+myHorse.name+'. Riding bareback until a stable fits a saddle.',5000);cbMsg('Horse broken','master')}
function tameLose(h){TAME.on=false;P.eye=HSC*1.62;P.vy=5*launchScale1145;P.x+=1.2;try{damagePlayer(5,'fall')}catch(_){}h.st='flee';h.t=5;h.fx=(h.x-P.x)||1;h.fz=(h.z-P.z)||0;const l=Math.hypot(h.fx,h.fz)||1;h.fx/=l;h.fz/=l;h.calm=0;toast('thrown','Thrown! It bolts. Find it again and start over.',3000)}
function tameUI(){let b=$('#bTame');const w=!P.riding&&!TAME.on?nearWild(4.5):null;if(!b){b=document.createElement('button');b.id='bTame';b.className='hbtn round';b.textContent='CALM';$('#hud').appendChild(b);b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();audioInit();horseBtn()})}
  b.classList.toggle('hidden',!w);if(w)b.textContent=w.calm>=1?'MOUNT':'CALM'}
/* loose and dead horses */
function looseTick(dt){for(let i=LOOSE.length-1;i>=0;i--){const h=LOOSE[i];h.t+=dt;if(h.flee>0){h.flee-=dt;const dx=h.x-P.x,dz=h.z-P.z,l=Math.hypot(dx,dz)||1;const nx=h.x+dx/l*9*dt,nz=h.z+dz/l*9*dt;const g=groundY(Math.floor(nx),Math.floor(nz));if(g>SEA){h.x=nx;h.z=nz;h.y+=((g+1)-h.y)*Math.min(1,dt*8)}h.yaw=Math.atan2(-dx/l,-dz/l);h.spd=9}else h.spd=0;h.ph=((h.ph||0)+dt*h.spd*.12)%1;h.graze=h.flee>0?0:1;if(h.t>150)LOOSE.splice(i,1)}
  for(let i=DEADH.length-1;i>=0;i--){DEADH[i].t+=dt;if(DEADH[i].t>420)DEADH.splice(i,1)}for(let i=WRECK.length-1;i>=0;i--){WRECK[i].t+=dt;if(WRECK[i].t>200)WRECK.splice(i,1)}}

/* ---------- 6. the stable, Red Dead style ---------- */
const STB={list:[]};
const PROV={oats:{n:'Oats',p:3,d:'Feeds well and builds the bond.'},apple:{n:'Apples',p:2,d:'A treat. Big bond, little food.'},reviver:{n:'Horse Reviver',p:12,d:'Brings a downed horse back to its feet.'},stim:{n:'Horse Stimulant',p:5,d:'Refills stamina at once.'}};
function hStatBars(k){const s=HSTAT[k]||[5,5,5,5,5];const nm=['Health','Stamina','Speed','Acceleration','Handling'];return`<div class="hstats">${s.map((v,i)=>`<div><small>${nm[i]}</small><i><b style="width:${v*12.5}%"></b></i></div>`).join('')}</div>`}
openStable=function(p){if(document.pointerLockElement)document.exitPointerLock();inMenu=true;paused=true;setHud(false);const e=keeperOf(p);const L=p&&p.lot?lotOf(p.lot):null;const pm=k=>isCreative()?0:Math.round(k*priceMul(e,p?p.id:0));
  if(myHorse)hFix(myHorse);const cur=myHorse;const tab=STB.tab||'horses';
  const tabs=['horses','buy','tack','prov'].map(t=>`<button class="chip2${t===tab?' on':''}" data-tab="${t}">${{horses:'Your horses',buy:'Horses for sale',tack:'Tack',prov:'Provisions'}[t]}</button>`).join('');
  let body='';
  if(tab==='horses'){const card=(h,i)=>`<div class="recipe" style="display:block"><div style="display:flex;justify-content:space-between;align-items:center"><div><b>${h.name}</b> <small>${(HORSE_BREEDS[h.breed]||{n:'Horse'}).n} · bond ${hLevel(h)}${h.wild?' · wild caught':''}</small></div><span>${i<0?'<small>Riding</small>':`<button data-sw="${i}">Ride out</button> <button data-sell="${i}">Sell ${Math.round(((HORSE_BREEDS[h.breed]||{price:30}).price||30)*.4)}</button>`}</span></div>${hStatBars(h.breed)}</div>`;
    body=(cur?card(cur,-1)+`<p><button class="btn" data-a="care">Brush, feed and water ${cur.name} (2)</button> <button class="btn" data-a="rename">Rename</button> ${cur.wild&&!cur.saddled?'<button class="btn pri" data-a="saddle">Fit a saddle to '+cur.name+' (free)</button>':''} <button class="btn" data-a="fetch">Bring ${cur.name} here</button></p>`:'<p>You have no horse with you.</p>')+(STB.list.length?'<h3>Kept here</h3>'+STB.list.map(card).join(''):'')+`<p class="small">The stable keeps up to three horses besides the one you ride.</p>`}
  else if(tab==='buy'){const cc=STB.coat??0;body=`<p>Coat: ${HORSE_COATS.concat(WCOATS.slice(5)).map((c,i)=>`<button class="chip2${i===cc?' on':''}" data-coat="${i}" style="background:rgb(${c.map(v=>v*255|0)})">&nbsp;&nbsp;</button>`).join('')}</p>`+
    Object.entries(HORSE_BREEDS).filter(([k,b])=>!b.wild).map(([k,b])=>{const lk=!isCreative()&&town.level<b.lvl;return`<div class="recipe" style="display:block"><div style="display:flex;justify-content:space-between"><div><b>${b.n}</b><div class="need">${b.d}</div></div><span>${lk?`<small>${(TOWN_LEVELS[b.lvl-1]||{n:'Later'}).n}</small>`:`<button data-horse="${k}" data-price="${pm(b.price)}">Buy ${pm(b.price)}</button>`}</span></div>${hStatBars(k)}</div>`}).join('')}
  else if(tab==='tack'){body=(cur?'':'<p>Bring a horse to fit tack.</p>')+'<h3>Saddles</h3>'+Object.entries(TACK).map(([k,t])=>`<div class="recipe"><div><b>${t.n}</b><div class="need">${t.d}</div></div><span>${cur&&cur.saddleK===k?'<small>Fitted</small>':`<button data-tack="${k}" data-price="${pm(t.price)}">${t.price?'Buy '+pm(t.price):'Fit'}</button>`}</span></div>`).join('')+
    '<h3>Blankets</h3><p>'+Object.entries(BLANKETS).map(([k,c])=>`<button class="chip2${cur&&cur.blanketK===k?' on':''}" data-blanket="${k}" style="background:rgb(${c.map(v=>v*255|0)})">${k}</button>`).join(' ')+' <small>4 each</small></p>'+
    `<h3>Saddlebags</h3><div class="recipe"><div><b>Leather saddlebags</b><div class="need">Carry six of each provision instead of two.</div></div><span>${cur&&cur.bags?'<small>Fitted</small>':`<button data-a="bags" data-price="${pm(25)}">Buy ${pm(25)}</button>`}</span></div>`}
  else{const cap=cur&&cur.bags?6:2;body=Object.entries(PROV).map(([k,q])=>`<div class="recipe"><div><b>${q.n}</b> <small>(${HSUP[k]}/${k==='reviver'?3:cap})</small><div class="need">${q.d}</div></div><span><button data-prov="${k}" data-price="${pm(q.p)}">Buy ${pm(q.p)}</button></span></div>`).join('')}
  showScreen(`<div class="panel wide"><div style="display:flex;justify-content:space-between;align-items:center"><h2>${(L&&L.name)||'Stables'}</h2><button class="btn sm" data-a="close">Leave</button></div>
  ${e?`<p><b>${e.v.name}</b>, the groom: "${greetLine(e)}"</p>`:'<p>The groom is out, but the stalls are open.</p>'}<div class="stats"><div><b>${isCreative()?'free':law.purse}</b><span>your purse</span></div></div><p>${tabs}</p>${body}</div>`);
  scr.onclick=ev=>{const b=ev.target.closest('button');if(!b)return;sfx.ui();const d=b.dataset;const re=()=>openStable(p);
    if(d.a==='close'){closePanel();return}if(d.tab){STB.tab=d.tab;re();return}if(d.coat!==undefined){STB.coat=+d.coat;re();return}
    if(d.horse){if(!pay(+d.price))return;if(myHorse&&STB.list.length<3)STB.list.push(myHorse);buyHorse(d.horse);const cc=HORSE_COATS.concat(WCOATS.slice(5));myHorse.coat=cc[STB.coat??0]||myHorse.coat;hFix(myHorse);toast('horse','Meet '+myHorse.name+'.',3000);G.horse=1;STB.tab='horses';re();return}
    if(d.sw!==undefined){const i=+d.sw;const nh=STB.list[i];if(!nh)return;STB.list.splice(i,1);if(myHorse)STB.list.push(myHorse);myHorse=nh;myHorse.x=P.x+1.5;myHorse.z=P.z+1.5;const g=groundY(Math.floor(myHorse.x),Math.floor(myHorse.z));myHorse.y=g>0?g+1:P.y;try{syncHorseBtn()}catch(_){}re();return}
    if(d.sell!==undefined){const i=+d.sell;const h=STB.list[i];if(!h)return;STB.list.splice(i,1);if(!isCreative())law.purse+=Math.round(((HORSE_BREEDS[h.breed]||{price:30}).price||30)*.4);re();return}
    if(d.a==='care'&&myHorse){if(!pay(2))return;myHorse.dirt=0;myHorse.hunger=100;myHorse.stam=100;myHorse.bond=Math.min(1,myHorse.bond+.04);re();return}
    if(d.a==='rename'&&myHorse){const n=prompt('A new name for '+myHorse.name,myHorse.name);if(n&&n.trim())myHorse.name=n.trim().slice(0,16);re();return}
    if(d.a==='saddle'&&myHorse){myHorse.saddled=true;myHorse.wild=1;toast('sd',myHorse.name+' takes the saddle.',2000);re();return}
    if(d.a==='fetch'&&myHorse){myHorse.x=P.x+1.5;myHorse.z=P.z+1.5;const g=groundY(Math.floor(myHorse.x),Math.floor(myHorse.z));myHorse.y=g>0?g+1:P.y;try{syncHorseBtn()}catch(_){}closePanel();return}
    if(d.tack&&myHorse){if(+d.price&&!pay(+d.price))return;myHorse.saddleK=d.tack;re();return}
    if(d.blanket&&myHorse){if(!pay(4))return;myHorse.blanketK=d.blanket;re();return}
    if(d.a==='bags'&&myHorse){if(!pay(+d.price))return;myHorse.bags=true;re();return}
    if(d.prov){const cap=d.prov==='reviver'?3:(myHorse&&myHorse.bags?6:2);if(HSUP[d.prov]>=cap){toast('cap','You cannot carry more.',1500);return}if(!pay(+d.price))return;HSUP[d.prov]++;re()}}}

/* ---------- 7. people react to you ---------- */
const GZ=new Map();
{HH.on("drawHumanMesh:before",function(dn,age,ok,eff,x,y,z,yaw,anim,mvf,t,opts,L){try{if(opts&&!opts.fight&&L&&L.vp!==mCAS&&dn&&dn.uid!=null&&!bmOn){const dx=P.x-x,dz=P.z-z,d=Math.hypot(dx,dz);let want=0;
      if(d<11&&d>.5){let a=Math.atan2(-dx,-dz)-yaw;while(a>Math.PI)a-=6.283;while(a<-Math.PI)a+=6.283;const now=performance.now()/1000,u=(dn.uid%97)*.37;const stare=REACT.stare>now;const glance=Math.sin(now*.45+u)>.25;
        if(Math.abs(a)<1.9&&(d<4.5||stare||glance&&d<8))want=Math.max(-1.05,Math.min(1.05,a))}
      const g=GZ.get(dn.uid)||0;const ng=g+(want-g)*Math.min(1,(HSE.dt||.016)*4);GZ.set(dn.uid,ng);if(Math.abs(ng)>.01)opts.gaze=ng}}catch(_){}},{id:"drawHumanMesh@v101:9525",owner:"claude2",order:-9525,stage:"drawHumanMesh#19",direct:null})}
const REACT={t:0,stare:0,cd:new Map(),fol:null,folT:0};
function rLine(e){const v=e.v;const rel=(typeof law!=='undefined'&&law.rel&&law.rel[v.name])||0;const nm=FAM&&FAM.me?FAM.me.split(' ')[0]:'';const now=performance.now();
  const bloody=BLD.pools.some(p=>Math.hypot(p.x-P.x,p.z-P.z)<4&&dayCount-p.day<1)||(CB.recent||0)>.5;const armed=!!(cbWeapon&&cbWeapon())&&CB.lock;const bounty=(town.bounty||0)+(law.wanted||0);
  if(bloody&&!(typeof FIGHT106!=='undefined'&&e===ivo106()&&(FIGHT106.on||FIGHT106S.day===dayCount)))/* v106 sol: Ivo just fought you himself */return pk(['Christ... is that blood on you?','Keep away from me. You reek of the butcher\'s yard.','Whose blood is that?']);
  if(armed)return pk(['Put that away, for God\'s sake.','I want no trouble.','Easy with that blade.']);
  if(bounty>20)return pk(['That\'s the one on the reeve\'s poster.','I know your face. Wanted, aren\'t you?','The watch is looking for you.']);
  if((law.dirt||0)>65)return pk(['God, the stink on you.','Ever heard of a bath?','You smell like a midden.']);
  if(typeof plg==='function'&&plg().on)return pk(['Don\'t come close. The sickness.','Pray for us. The plague takes another every night.','Cover your mouth, stranger.']);
  if(P.riding&&myHorse&&hLevel(myHorse)>=3)return pk(['Fine horse.','That beast knows you.','Handsome animal.']);
  if(rel>30)return pk([(nm?nm+'. ':'')+'Good to see you.','There\'s a friendly face.','Keeping well?']);
  if(rel<-20)return pk(['Bastard.','You\'ve got some nerve showing your face.','Go on, keep walking.']);
  if((WX.r||0)>.4)return pk(['Foul weather.','This rain will rot the barley.','Wet to the bone again.']);
  if(skyDay()<.25)return pk(['Late to be wandering.','Mind the dark, there are worse than wolves out.','Off home with you.']);
  if((v.mood??60)<30)return pk(['Leave me be.','What do you want?','Another miserable day.']);
  return pk(['Morning.','God keep you.','Mind how you go.','Fair day.','Stranger.'])}
function reactTick(dt){REACT.t-=dt;if(REACT.t>0||bmOn||!running||IN.on)return;REACT.t=1.2;const now=performance.now();if(CB.lock||CB.recent>0)REACT.stare=now/1000+6;
  let near=null,nd=4.2;for(const e of villagers()){if(e.hidden||e.dead||e.brawl||e.flee||e.v.sleeping)continue;const d=Math.hypot(e.x-P.x,e.z-P.z);if(d<nd){nd=d;near=e}}
  /* being followed */
  if(near&&nd<3.6&&Math.hypot(near.vx||0,near.vz||0)>.4){if(REACT.fol===near){REACT.folT+=1.2;if(REACT.folT>14&&!near._folSaid){near._folSaid=1;npcSay(near,pk(['Why are you following me?','Stop dogging my steps.','Are you following me?']),3000)}
      else if(REACT.folT>28&&near._folSaid===1){near._folSaid=2;npcSay(near,pk(['I said leave me alone!','Follow me one more step and you\'ll regret it.']),3000);near.v.mood=Math.max(0,(near.v.mood||60)-6);if(hasT(near,'hotheaded'))cbBrawl(near,'player');else cbFlee(near,10,'scared')}}else{REACT.fol=near;REACT.folT=0}}else if(!near||nd>6){REACT.fol=null;REACT.folT=0}
  if(!near||nd>3.4)return;const last=REACT.cd.get(near.v.name)||0;if(now-last<90000||Math.random()>.35)return;REACT.cd.set(near.v.name,now);try{npcSay(near,rLine(near),2800)}catch(_){}}

{const _od=outDone;outDone=function(e,how){if(e&&e.guard)return;return _od.apply(this,arguments)}}
function guardTick(dt){for(let i=ents.length-1;i>=0;i--){const e=ents[i];if(!e.guard||!e.outlaw)continue;const d=Math.hypot(e.x-P.x,e.z-P.z);if((e.outlaw.st==='idle'&&d>24)||(e.corpse===undefined&&d>70)){ents.splice(i,1)}}}
/* ---------- ticks and save ---------- */
{HH.on("vibeTick:before",function(dt){const d=typeof dt==='number'&&dt<1?dt:.016;try{horseCareTick(d);wildTick(d);tameTick(d);looseTick(d);reactTick(d);guardTick(d)}catch(err){console.warn('p2',err)}},{id:"vibeTick@v101:9554",owner:"claude2",order:-9554,stage:"vibeTick#7",direct:null})}
{/* HH-TODO: Original call is conditional, scoped, or shares locals across before/after (v101:9555). */ const _s=extSave;extSave=function(){const o=_s.apply(this,arguments)||{};try{o.c2={stb:STB.list,sup:HSUP}}catch(_){}return o}}
{HH.on("extLoad:filter",function(r,d){try{if(d&&d.c2){STB.list=d.c2.stb||[];Object.assign(HSUP,d.c2.sup||{})}}catch(_){}return r},{id:"extLoad@v101:9556",owner:"claude2",order:9556,stage:"extLoad#18",direct:null})}
{const st=document.createElement('style');st.textContent='.hstats{display:grid;grid-template-columns:repeat(5,1fr);gap:.3rem;margin-top:.3rem}.hstats small{display:block;font-size:10px;color:#a99a80}.hstats i{display:block;height:6px;background:#3a322a;border-radius:3px;overflow:hidden}.hstats b{display:block;height:100%;background:#c9a45a}';document.head.appendChild(st)}

/* ===================== COMBAT PHASE 3 (v49): AIM, BATTLE FOCUS, CORES =====================
   1. Aiming like Red Dead: drawing the bow snaps onto the nearest threat (Aim assist, on by default, in Settings),
      then the view follows them gently while you hold. Nudge the reticle up and it follows the head instead.
      The reticle tightens as the draw comes up, turns red over a body, marks the head, and a small dot shows
      where a full draw arrow will drop at that range. Holding a full draw costs stamina; run dry and the bow shakes.
   2. Battle Focus, this world's Dead Eye. Fill the meter by landing hits, kills and headshots. Trigger it with
      FOCUS (touch), R3 while drawing or R3 held while locked on (DualSense), or V on a keyboard. The world slows,
      colour drains, your heart pounds. With the bow, rest the reticle on a target to paint it (R1 paints at once),
      up to five marks, then loose: an arrow flies to every mark. In melee your own blows stay at full speed and
      enemy wind ups flash red. Killing anyone while in Focus plays the kill cam.
   3. Cores, as in Red Dead: Health, Stamina and Focus each have a core (the small circle beside the bar). Cores
      drain over time and with hard use, and set how fast the bar refills. Proper meals fill health and stamina
      cores, ale feeds focus, sleep fills them all. Tonics fortify a core (gold ring) for a few minutes:
      Healing Tonic, the new Vigor Tonic and Bitter Draught from the apothecary. Arrows are now sold by the smith. */

const FOC={on:false,v:40,marks:[],dw:null,dwT:0,offT:0,beat:0,volley:null,kcE:null,last:0,rdt:.016,r1:false,r3T:0,r3Used:false,tip:false};
const CORE={h:85,s:85,f:70,gh:0,gs:0,gf:0,warn:{}};
const AIM={tgt:null,snapT:0,yaw:0,pitch:0,part:'chest',aimObj:null,hov:null,hovPart:null,hovD:0};

/* ---------- targets ---------- */
function tgtOK(e){return!!(e&&!e.dead&&!e.hidden&&e.def&&e.hp>0&&e._dyT===undefined&&e.corpse===undefined&&!(e.brawl&&e.brawl.ko)&&(e.outlaw||e.cop||e.hostile||cbFoe(e)))}
function tgtThreat(e){return!!(e.outlaw&&e.outlaw.st==='fight'||e.hostile||e.brawl||e.cop&&law.wanted>0||cbHostile&&cbHostile(e))}
function partPt(e,part){const h=(e.def&&e.def.h)||1.7;return[e.x,e.y+h*(part==='head'?.9:.6),e.z]}
function bowSpeed(){const t=CB.aim?CB.aim.t:0;return 16+22*Math.min(1,Math.max(.85,t)/.85)}
function aimAt(pt){const cx=camEx,cy=camEy,cz=camEz;const dx=pt[0]-cx,dz=pt[2]-cz,hd=Math.hypot(dx,dz)||.01;const sp=bowSpeed();const tt=hd/sp;const drop=4.9*tt*tt;return[Math.atan2(-dx,-dz),Math.atan2(pt[1]+drop-cy,hd)]}
function angGap(a,b){let d=a-b;while(d>Math.PI)d-=6.2832;while(d<-Math.PI)d+=6.2832;return d}
/* what the look ray passes over: target, part, distance */
function rayHover(maxD){const ld=lookDir();let best=null,bp=null,bd=0,bs=1e9;
  for(const e of ents){if(!tgtOK(e))continue;const dx=e.x-camEx,dz=e.z-camEz;if(dx*dx+dz*dz>maxD*maxD)continue;
    for(const part of['head','chest']){const p=partPt(e,part);const vx=p[0]-camEx,vy=p[1]-camEy,vz=p[2]-camEz;const t=vx*ld[0]+vy*ld[1]+vz*ld[2];if(t<1)continue;
      const px=vx-ld[0]*t,py=vy-ld[1]*t,pz=vz-ld[2]*t;const r=Math.hypot(px,py,pz);const tol=part==='head'?Math.max(.2,t*.012):Math.max(.42,t*.022);if(r>tol)continue;const sc=r/tol+(part==='head'?-.15:0);if(sc<bs){bs=sc;best=e;bp=part;bd=t}}}
  return best?{e:best,part:bp,d:bd}:null}
function coneBest(maxD,cone){const ld=lookDir();const fy=Math.atan2(-ld[0],-ld[2]);let best=null,bs=1e9;
  for(const e of ents){if(!tgtOK(e))continue;const p=partPt(e,'chest');const dx=p[0]-camEx,dz=p[2]-camEz,d=Math.hypot(dx,dz);if(d>maxD||d<1.2)continue;const a=Math.abs(angGap(Math.atan2(-dx,-dz),fy));if(a>cone)continue;
    try{if(!lawLOS(camEx,camEy,camEz,p[0],p[1],p[2]))continue}catch(_){}const sc=a*2+d/maxD*.6-(tgtThreat(e)?.5:0);if(sc<bs){bs=sc;best=e}}return best}

function rayClear(x0,y0,z0,x1,y1,z1){const d=Math.hypot(x1-x0,y1-y0,z1-z0);const n=Math.ceil(d/.2);for(let i=2;i<n-1;i++){const t=i/n;if(solidAt(Math.floor(x0+(x1-x0)*t),Math.floor(y0+(y1-y0)*t),Math.floor(z0+(z1-z0)*t)))return false}return true}
/* ---------- 1. aiming ---------- */
function aimTick(dt,rdt){const a=CB.aim;if(!a||!cbBow()){AIM.tgt=null;AIM.aimObj=null;AIM.hov=null;return}
  if(AIM.aimObj!==a){AIM.aimObj=a;AIM.tgt=null;if(S.aimassist!==false&&!bmOn){const e=coneBest(45,.4);if(e){AIM.tgt=e;AIM.part='chest';AIM.snapT=.2}}}
  const e=AIM.tgt;if(e&&!tgtOK(e))AIM.tgt=null;
  if(AIM.tgt){const[ty,tp]=aimAt(partPt(AIM.tgt,AIM.part));const gy=angGap(ty,P.yaw),gp=tp-P.pitch;
    if(AIM.snapT>0){AIM.snapT-=rdt;const k=Math.min(1,rdt*11);P.yaw+=gy*k;P.pitch+=gp*k}
    else{const gap=Math.hypot(gy,gp);if(gap>.16)AIM.tgt=null;else{
        /* the reticle nudged toward the head follows the head, and back */
        const[hy,hp]=aimAt(partPt(AIM.tgt,'head')),[cy2,cp2]=aimAt(partPt(AIM.tgt,'chest'));const dH=Math.hypot(angGap(hy,P.yaw),hp-P.pitch),dC=Math.hypot(angGap(cy2,P.yaw),cp2-P.pitch);AIM.part=dH<dC*.8?'head':'chest';
        const k=Math.min(1,rdt*3.2);P.yaw+=gy*k;P.pitch+=gp*k}}}
  AIM.hov=rayHover(55);
  /* a long full draw costs stamina; empty, the bow shakes */
  if(a.t>.85&&!FOC.on&&!isCreative()){P.stam=Math.max(0,P.stam-6*dt);if(P.stam<4&&a.t<2.7)a.t=2.7}}
let retEl=null;
function retUI(){if(!retEl){retEl=document.createElement('div');retEl.id='aimRet';retEl.innerHTML='<i class="r"></i><i class="h"></i><i class="d"></i>';document.body.appendChild(retEl)}
  const a=CB.aim;const on=!!(a&&cbBow()&&running&&!bmOn&&!IN.on&&!KC.on);retEl.classList.toggle('on',on);if(!on)return;
  const draw=Math.min(1,a.t/.85);const r=retEl.querySelector('.r');const sz=46-28*draw;r.style.width=r.style.height=sz+'px';
  const hv=AIM.hov;retEl.classList.toggle('tgt',!!hv);retEl.classList.toggle('head',!!(hv&&hv.part==='head'));
  const d=retEl.querySelector('.d');if(hv&&hv.d>6){const ld=lookDir();const sp=16+22*Math.max(draw,.85);const tt=hv.d/sp;const drop=4.9*tt*tt;const s0=toScreen(camEx+ld[0]*hv.d,camEy+ld[1]*hv.d,camEz+ld[2]*hv.d),s1=toScreen(camEx+ld[0]*hv.d,camEy+ld[1]*hv.d-drop,camEz+ld[2]*hv.d);
    if(s0&&s1){d.style.display='block';d.style.transform=`translate(-50%,-50%) translateY(${Math.min(140,s1[1]-s0[1])|0}px)`}else d.style.display='none'}else d.style.display='none'}

/* ---------- 2. battle focus ---------- */
let focEl=null,focMk=null;
function focusOn(){if(FOC.on){focusEnd('off');return}if(bmOn||IN.on||!running||KC.on)return;if(FOC.v<15){cbMsg('Not enough focus','bad');return}
  FOC.on=true;FOC.marks=[];FOC.dw=null;FOC.dwT=0;FOC.beat=0;FOC.kcE=null;document.body.classList.add('focus');try{tone(140,.5,.2,'sine',50)}catch(_){}if(PAD.on)try{rumble(.4,.2,120)}catch(_){}
  if(!FOC.tip){FOC.tip=true;toast('focus',cbBow()&&CB.aim?'Battle Focus. Rest the reticle on targets to mark them, then loose.':'Battle Focus. Your blows stay quick while the world slows.',3200)}}
function focusEnd(why){if(!FOC.on)return;FOC.on=false;FOC.offT=performance.now();FOC.marks=[];FOC.dw=null;if(!KC.on)VB.slow=0;document.body.classList.remove('focus');try{tone(70,.35,.15,'sine',160)}catch(_){}}
function paintAt(hv){if(!hv||FOC.marks.length>=focCap())return false;try{const p=partPt(hv.e,hv.part);if(!rayClear(camEx,camEy,camEz,p[0],p[1],p[2])){cbMsg('No clear shot','bad');return false}}catch(_){}if(FOC.marks.some(m=>m.e===hv.e&&m.part===hv.part))return false;FOC.marks.push({e:hv.e,part:hv.part});try{tone(880,.05,.12,'triangle')}catch(_){}if(PAD.on)try{rumble(0,.35,40)}catch(_){}return true}
function focCap(){return isCreative()?5:Math.min(5,inv.arrow||0)}
function startVolley(){const list=FOC.marks.slice();FOC.marks=[];FOC.volley={list,i:0,t:0,arrows:[]};CB.recent=4}
function volleyTick(rdt){const V=FOC.volley;if(!V)return;V.t-=rdt;
  if(V.i<V.list.length&&V.t<=0){const m=V.list[V.i++];V.t=.16;if(!isCreative()){if(!(inv.arrow>0)){V.i=V.list.length}else takeItem('arrow',1)}
    if(V.i<=V.list.length&&m.e){const p=partPt(m.e,m.part);const ld=lookDir();const x=camEx+ld[0]*.5,y=camEy-.06+ld[1]*.5,z=camEz+ld[2]*.5;const dx=p[0]-x,dy=p[1]-y,dz=p[2]-z,l=Math.hypot(dx,dy,dz)||1;
      const ar={x,y,z,vx:dx/l*40,vy:dy/l*40,vz:dz/l*40,life:4,stuck:false,dmg:13,guide:m};CB.arrows.push(ar);V.arrows.push(ar);try{CBS.twang()}catch(_){}if(PAD.on)try{rumble(.15,.4,60)}catch(_){}}}
  /* guided arrows home on their mark and cancel the drop */
  for(const ar of V.arrows){if(ar.stuck||!ar.guide)continue;const e=ar.guide.e;if(!e||e.dead){ar.guide=null;continue}const p=partPt(e,ar.guide.part);const dx=p[0]-ar.x,dy=p[1]-ar.y,dz=p[2]-ar.z,l=Math.hypot(dx,dy,dz)||1;ar.vx=dx/l*40;ar.vz=dz/l*40;ar.vy=dy/l*40+9.8*Math.min(.05,FOC.rdt*(VB.slow||1))}
  const done=V.i>=V.list.length&&V.arrows.every(a=>a.stuck||a.life<=0||!a.guide);if(done){FOC.volley=null;const e=FOC.kcE;FOC.kcE=null;focusEnd('volley');if(e)killCam(e)}}
function focusTick(dt,rdt){FOC.rdt=rdt;FOC.fx=(FOC.fx||0)+((FOC.on?1:0)-(FOC.fx||0))*Math.min(1,rdt*5);document.body.classList.toggle('focusCss',FOC.on&&!(typeof POST!=='undefined'&&POST.active));
  if(FOC.on){if(!KC.on)VB.slow=.3;FOC.v-=rdt*(FOC.volley?0:9);CORE.f=Math.max(0,CORE.f-rdt*(CORE.gf>0?0:.5));if(FOC.v<=0&&!FOC.volley){FOC.v=0;focusEnd('empty')}
    if(bmOn||IN.on||!running)focusEnd('menu');
    /* your own moves at full speed */
    const extra=rdt-dt;if(extra>0){if(CB.aim)CB.aim.t+=extra;if(CB.swing)CB.swing.t+=extra*.85}if(CB.aim&&CB.aim.t>2.4)CB.aim.t=1.2;
    FOC.beat-=rdt;if(FOC.beat<=0){FOC.beat=.82;try{tone(52,.11,.32,'sine');setTimeout(()=>{try{tone(46,.1,.24,'sine')}catch(_){}},150)}catch(_){}if(PAD.on)try{rumble(.28,0,70)}catch(_){}}
    /* painting with the bow */
    if(CB.aim&&cbBow()&&!FOC.volley){const hv=AIM.hov;if(hv&&FOC.dw&&FOC.dw.e===hv.e&&FOC.dw.part===hv.part){FOC.dwT+=rdt;if(FOC.dwT>.32){paintAt(hv);FOC.dwT=-9}}else{FOC.dw=hv;FOC.dwT=0}}}
  else if(FOC.v<CORE.f){FOC.v=Math.min(CORE.f,FOC.v+rdt*(CORE.gf>0?2:.5))}
  volleyTick(rdt)}
/* the kill cam in focus, and focus earned from kills */
const DW=new Map();
function deathWatch(){const now=performance.now();const inF=FOC.on||now-FOC.offT<450;
  for(const e of ents){if(!e.def||e.hidden)continue;const d=Math.hypot(e.x-P.x,e.z-P.z);if(d>45){DW.delete(e);continue}const alive=tgtOK(e);const was=DW.get(e);DW.set(e,alive);
    if(was===true&&!alive&&!(e.brawl&&e.brawl.ko&&!e.dead)){const mine=CB.recent>0||e.lastHitBy==='player'||d<4;if(mine)focusGain(10);
      if(inF&&mine&&S.killcam!==false){if(FOC.volley){FOC.kcE=e}else if(FOC.on){focusEnd('kill');killCam(e)}else killCam(e)}}}
  if(DW.size>200)DW.clear()}
function focusGain(n){FOC.v=Math.min(100,FOC.v+n*(CORE.f<20?.5:1))}
{const _ah=cbArrowHit;cbArrowHit=function(e,a){const head=a&&e&&e.def&&a.y>e.y+e.def.h*.82;try{if(FOC.volley&&!(e.hp<=0))e._kcHold=1}catch(_){}const r=_ah.apply(this,arguments);try{focusGain(head?14:6);if(e)e.lastHitBy='player'}catch(_){}return r}}
{const _cr=cbReact;cbReact=function(e){try{if(e&&!e.dead&&CB.swing){focusGain(4);e.lastHitBy='player'}}catch(_){}return _cr.apply(this,arguments)}}
/* during a volley the kill cam waits for the last arrow */
{const _kc=killCam;killCam=function(e){if(FOC.volley){FOC.kcE=e;return}if(FOC.on)focusEnd('kill');return _kc.apply(this,arguments)}}
{const _cf=cbFire;cbFire=function(){if(FOC.on&&FOC.marks.length&&CB.aim&&cbBow()){CB.aim=null;startVolley();return}return _cf.apply(this,arguments)}}
/* the DualSense: look stays quick in slow motion; R3 for focus; R1 paints */
{/* HH-TODO: Changes arguments or receiver passed to original (v101:9657). */ const _pt=padTick;padTick=function(dt){return _pt.call(this,FOC.on&&VB.slow&&!KC.on?dt/VB.slow:dt)}}
function focusPadR3(){if(CB.aim&&cbBow()){focusOn();return true}return false}
function padFocusTick(rdt){if(!PAD.on)return;let gp=null;try{const L=navigator.getGamepads?navigator.getGamepads():[];gp=L[PAD.idx??0]||[...L].find(g=>g)}catch(_){}if(!gp)return;const b=i=>!!(gp.buttons[i]&&gp.buttons[i].pressed);
  const r1=b(5);if(r1&&!FOC.r1&&FOC.on&&CB.aim)paintAt(AIM.hov);FOC.r1=r1;
  const r3=b(11);if(r3){FOC.r3T+=rdt;if(FOC.r3T>.45&&!FOC.r3Used&&CB.lock&&!CB.aim){FOC.r3Used=true;focusOn()}}else{FOC.r3T=0;FOC.r3Used=false}}
addEventListener('keydown',ev=>{if(ev.code==='KeyV'&&running&&!inMenu&&!ev.repeat){focusOn()}});
let focBtn=null;
function focusUI(){if(!focEl){focEl=document.createElement('div');focEl.id='focFx';document.body.appendChild(focEl);focMk=document.createElement('div');focMk.id='focMarks';document.body.appendChild(focMk)}
  if(!focBtn){focBtn=document.createElement('button');focBtn.id='bFocus';focBtn.className='hbtn round';focBtn.innerHTML='FOCUS<s></s>';const hud=$('#hud');if(hud)hud.appendChild(focBtn);focBtn.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();audioInit();focusOn()})}
  const fight=!!(CB.aim&&cbBow()||CB.lock&&tgtThreat(CB.lock)||CB.recent>0||FOC.on);focBtn.classList.toggle('hidden',!fight||bmOn||IN.on||!running);focBtn.classList.toggle('on',FOC.on);focBtn.classList.toggle('dim',FOC.v<15&&!FOC.on);focBtn.querySelector('s').style.height=Math.round(FOC.v)+'%';
  /* marks and warnings */
  let h='';if(FOC.on||FOC.volley){for(const m of FOC.marks.concat(FOC.volley?FOC.volley.list.slice(FOC.volley.i):[])){if(!m.e||m.e.dead)continue;const p=partPt(m.e,m.part);const s=toScreen(p[0],p[1],p[2]);if(s)h+=`<b style="transform:translate(${s[0]|0}px,${s[1]|0}px)">&#10005;</b>`}
    if(FOC.on)for(const e of ents){if(!e.wind||e.wind<=0||e.dead||Math.hypot(e.x-P.x,e.z-P.z)>12)continue;const p=partPt(e,'head');const s=toScreen(p[0],p[1]+.45,p[2]);if(s)h+=`<i style="transform:translate(${s[0]|0}px,${s[1]|0}px)">!</i>`}}
  if(focMk._h!==h){focMk._h=h;focMk.innerHTML=h}}

/* ---------- 3. cores ---------- */
defI('vigor_tonic','Vigor Tonic','food',{food:{hunger:0,thirst:6,hp:0},desc:'Fills and fortifies your stamina core.'});
defI('focus_draught','Bitter Draught','food',{food:{hunger:0,thirst:4,hp:0},desc:'Fills your focus and fortifies its core.'});
const CORE_FOOD={tonic:{gh:150},stew:{gh:60,gs:60},vigor_tonic:{s:100,gs:180,stam:100},focus_draught:{f:100,gf:180,fv:100},ale:{f:10}};
{const _sg=shopGoods;shopGoods=function(kind){const g=_sg.apply(this,arguments);try{const add=(id,price)=>{if(ITEMS[id]&&!g.some(x=>x.id===id))g.push({id,price,src:null})};if(kind==='apothecary'){add('vigor_tonic',9);add('focus_draught',14)}if(kind==='smith')add('arrow',1);if(kind==='tavern')add('focus_draught',16)}catch(_){}return g}}
{const _ic=iconURL;iconURL=function(id){if(id!=='vigor_tonic'&&id!=='focus_draught')return _ic(id);if(iconCache[id])return iconCache[id];const c=document.createElement('canvas');c.width=c.height=16;const x=c.getContext('2d');const px=(a,b,col,w,h)=>{x.fillStyle=col;x.fillRect(a,b,w||1,h||1)};
  const liq=id==='vigor_tonic'?'#d9a82e':'#5a7a3a',hi=id==='vigor_tonic'?'#f4d77a':'#8fb86a';px(6,1,'#7a5530',4,2);px(7,3,'#cfd6dc',2,2);px(4,5,'#cfd6dc',8,9);px(5,7,liq,6,6);px(5,7,hi,2,2);px(4,14,'#8b949c',8,1);iconCache[id]=c.toDataURL();return iconCache[id]}}
function coreFood(id,f){const c=CORE_FOOD[id]||{};if(f){CORE.h=Math.min(100,CORE.h+(f.hp||0)*1.6+(f.hunger||0)*.7);CORE.s=Math.min(100,CORE.s+(f.hunger||0)*.5+(f.thirst||0)*.8)}
  if(c.s)CORE.s=c.s;if(c.f)CORE.f=Math.min(100,CORE.f+c.f);if(c.gh)CORE.gh=Math.max(CORE.gh,c.gh);if(c.gs)CORE.gs=Math.max(CORE.gs,c.gs);if(c.gf)CORE.gf=Math.max(CORE.gf,c.gf);if(c.stam)P.stam=c.stam;if(c.fv)FOC.v=c.fv;
  if(c.gh||c.gs||c.gf)toast('core',(c.gh?'Health':c.gs?'Stamina':'Focus')+' core fortified.',2200)}
{const _e=eat;eat=function(h){const id=h&&h.id,f=h&&h.food;const full=P.hunger>=99&&P.thirst>=99&&P.hp>=99;
  if(full&&CORE_FOOD[id]&&(id==='vigor_tonic'||id==='focus_draught'||id==='tonic')&&!isCreative()){takeItem(id,1);try{sfx.eat()}catch(_){}coreFood(id,f);return}
  const h0=P.hunger,t0=P.thirst;const r=_e.apply(this,arguments);if(P.hunger!==h0||P.thirst!==t0||isCreative()){CORE.eatF=1;coreFood(id,f)}return r}}
let lastTod=null;
function coreTick(dt){if(!running||bmOn)return;if(isCreative()){CORE.h=CORE.s=CORE.f=100;return}
  /* v65: jsDH restores cores by hours slept; clock edits and midnight give no free refill. */
  lastTod=tod;if(SLEEP65.simulating)return;
  const cold=(WX.r||0)>.3||Math.floor(((Math.max(1,dayCount)-1)%32)/8)===3;
  if(CORE.gh>0)CORE.gh-=dt;else CORE.h=Math.max(0,CORE.h-dt/32*(cold?1.5:1)*(P.hunger<20?2:1));
  if(CORE.gs>0)CORE.gs-=dt;else CORE.s=Math.max(0,CORE.s-dt/28*(P.sprint?2.5:1)*(P.thirst<20?2:1));
  if(CORE.gf>0)CORE.gf-=dt;else CORE.f=Math.max(0,CORE.f-dt/48);
  for(const[k,n]of[['h','health'],['s','stamina'],['f','focus']]){if(CORE[k]<12&&!CORE.warn[k]){CORE.warn[k]=1;toast('core'+k,'Your '+n+' core is nearly empty. '+(k==='f'?'Sleep, or drink ale or a Bitter Draught.':'Eat a proper meal or sleep.'),3600)}if(CORE[k]>30)CORE.warn[k]=0}}
function coreMul(c,g){return g>0?1.6:.22+.78*Math.min(1,c/45)}
let regenPrev=null;
function regenScale(){if(!running||bmOn||isCreative()){regenPrev=null;return}const cur={hp:P.hp,st:P.stam};
  if(regenPrev&&!CORE.eatF){const dh=cur.hp-regenPrev.hp;if(dh>0&&dh<=3.3)P.hp=Math.min(100,regenPrev.hp+dh*coreMul(CORE.h,CORE.gh));const ds=cur.st-regenPrev.st;if(ds>0&&ds<6)P.stam=Math.min(100,regenPrev.st+ds*coreMul(CORE.s,CORE.gs))}
  CORE.eatF=0;regenPrev={hp:P.hp,st:P.stam}}
/* the HUD: a core pip beside HP and STAM, and a FOCUS row */
let coreEls=null,coreT=0;
function coreUI(rdt){coreT-=rdt;if(coreT>0)return;coreT=.25;const st=$('#stats');if(!st)return;
  if(!coreEls){coreEls={};const pip=()=>{const e=document.createElement('em');e.className='core';e.innerHTML='<s></s>';return e};
    for(const[k,id]of[['h','st-hp'],['s','st-stam']]){const row=$('#'+id);if(!row)continue;const p=pip();row.appendChild(p);coreEls[k]=p}
    if(focBtn){const p=pip();focBtn.appendChild(p);coreEls.f=p}}
  for(const[k,g]of[['h','gh'],['s','gs'],['f','gf']]){const p=coreEls[k];if(!p)continue;p.querySelector('s').style.height=Math.round(CORE[k])+'%';p.classList.toggle('gold',CORE[g]>0);p.classList.toggle('lowc',CORE[k]<15)}
}

/* ---------- ticks, save, styles ---------- */
{/* HH-TODO: Original call is conditional, scoped, or shares locals across before/after (v101:9709). */ const _vt=vibeTick;vibeTick=function(dt){const now=performance.now();const rdt=Math.min(.05,Math.max(.001,(now-(FOC.last||now))/1000))||.016;FOC.last=now;const d=typeof dt==='number'?dt:.016;
  try{regenScale();coreTick(rdt);aimTick(d,rdt);focusTick(d,rdt);padFocusTick(rdt);deathWatch()}catch(err){console.warn('p3',err)}const r=_vt.apply(this,arguments);try{retUI();focusUI();coreUI(rdt)}catch(err){console.warn('p3ui',err)}return r}}
{/* HH-TODO: Original call is conditional, scoped, or shares locals across before/after (v101:9711). */ const _s=extSave;extSave=function(){const o=_s.apply(this,arguments)||{};try{o.c3={h:CORE.h,s:CORE.s,f:CORE.f,gh:CORE.gh,gs:CORE.gs,gf:CORE.gf,fv:FOC.v}}catch(_){}return o}}
{HH.on("extLoad:filter",function(r,d){try{const c=d&&d.c3;if(c){Object.assign(CORE,{h:c.h??85,s:c.s??85,f:c.f??70,gh:c.gh||0,gs:c.gs||0,gf:c.gf||0});FOC.v=c.fv??40}else{Object.assign(CORE,{h:85,s:85,f:70,gh:0,gs:0,gf:0});FOC.v=40}focusEnd('load')}catch(_){}return r},{id:"extLoad@v101:9712",owner:"claude2",order:9712,stage:"extLoad#18",direct:null})}
{const st=document.createElement('style');st.textContent=`
#aimRet{position:fixed;left:50%;top:50%;width:0;height:0;pointer-events:none;z-index:6;display:none}#aimRet.on{display:block}body.killcam #aimRet{display:none}
#aimRet .r{position:absolute;left:0;top:0;transform:translate(-50%,-50%);border:2px solid rgba(255,255,255,.75);border-radius:50%;box-shadow:0 0 2px #000;transition:width .08s,height .08s}
#aimRet .h{position:absolute;left:0;top:0;width:4px;height:4px;transform:translate(-50%,-50%);background:#fff;border-radius:50%;box-shadow:0 0 2px #000}
#aimRet.tgt .r{border-color:#e0453a}#aimRet.tgt .h{background:#e0453a}#aimRet.head .h{width:9px;height:9px;background:none;border:2px solid #e0453a}
#aimRet .d{position:absolute;left:0;top:0;width:5px;height:5px;background:rgba(255,215,140,.9);border-radius:50%;display:none;box-shadow:0 0 2px #000}
#focFx{position:fixed;inset:0;pointer-events:none;z-index:4;opacity:0;transition:opacity .35s;background:radial-gradient(ellipse at center,rgba(60,30,8,0) 38%,rgba(40,18,4,.62) 100%),rgba(150,95,30,.16)}
body.focus #focFx{opacity:1}body.focusCss #gl{filter:saturate(.4) contrast(1.08) sepia(.18)}
#focMarks{position:fixed;left:0;top:0;pointer-events:none;z-index:6}#focMarks b,#focMarks i{position:absolute;left:0;top:0;margin:-11px 0 0 -8px;color:#e0453a;font:900 20px/1 system-ui;text-shadow:0 0 3px #000}#focMarks i{color:#ff6a3a;font-size:24px;margin:-14px 0 0 -4px;animation:focBlink .25s infinite alternate}
@keyframes focBlink{from{opacity:.4}to{opacity:1}}
#bFocus{position:absolute;left:calc(max(18px,env(safe-area-inset-left)) + 13rem);bottom:calc(max(18px,env(safe-area-inset-bottom)) + 4.8rem);width:3.3rem;height:3.3rem;border-radius:50%;font-size:.6rem;font-weight:800;letter-spacing:.04em;pointer-events:auto;background:rgba(70,40,14,.72);border:1.5px solid rgba(240,190,90,.7);color:#fff;overflow:hidden}
body.lefty #bFocus{left:auto;right:calc(max(18px,env(safe-area-inset-right)) + 13rem)}#bFocus em.core{position:absolute;top:.3rem;left:50%;margin:0 0 0 -.31rem}#bFocus s{position:absolute;left:0;right:0;bottom:0;background:rgba(214,150,40,.45);z-index:-1;pointer-events:none}#bFocus.on{background:rgba(190,110,20,.9);box-shadow:0 0 12px rgba(255,180,60,.8)}#bFocus.dim{opacity:.55}
#bTame{position:absolute;right:calc(max(10px,env(safe-area-inset-right)) + 10.4rem);bottom:calc(max(10px,env(safe-area-inset-bottom)) + 10.6rem);min-width:4.4rem;height:2.6rem;border-radius:1.3rem;font-size:.66rem;font-weight:800;letter-spacing:.04em;pointer-events:auto;background:rgba(120,84,46,.75);border:1.5px solid rgba(255,220,160,.6);color:#fff}
#stats .st{position:relative}#stats em.core{position:absolute;right:-.95rem;top:50%;margin:-.31rem 0 0 0}em.core{display:inline-block;position:relative;width:.62rem;height:.62rem;border-radius:50%;border:1.5px solid rgba(255,255,255,.65);overflow:hidden;vertical-align:-1px;margin-right:.28rem;font-style:normal}
em.core s{position:absolute;left:0;right:0;bottom:0;background:rgba(255,255,255,.85)}em.core.gold{border-color:#efc451;box-shadow:0 0 5px #efc451}em.core.gold s{background:#efc451}em.core.lowc{border-color:#e0453a}
`;document.head.appendChild(st)}


const GANGS=[];const AMBX={cd:150,kills:0,keyX:false};const G_EPI=['Black','Red','Mad','One Eyed','Crooked','Gallows','Mire','Wolf','Ash','Grim'];const G_SAY={spot:['There he is!','Up, lads! We have company!','Blades out!','Look alive! We have a visitor!'],flank:['Get round behind him!','Flank him!','Circle him, circle!','Cut him off!'],shoot:['Shooting!','Bolt coming!','Hold still, dog!','Loose! Loose!'],down:['They killed $!','$ is down!','God, $!','They have $!'],lead:['The chief is dead!','Wat... no. Run!','The chief is down! Move!'],broken:['Run! Run for it!','This is not worth it!','I am done, I am done!','I want no more of this!'],yield:['I yield! Mercy!','Don\'t! Please!','I have children... please.','I am done! Spare me!'],halt:['Hold it right there. Coin or blood, stranger.','That is far enough. The road has a toll.','Your purse. Now. Or we open you up.','Stand and pay, or stand and bleed.'],paid:['Pleasure doing business.','Off you go then.','Good lad. Keep walking.','Sensible. Walk on.'],scared:['Not worth it. Let\'s go.','Leave it. Leave him!','Another day, friend.','Leave him. We have had worse days.'],fail:['Wrong answer.','Ha! Get him!','Brave. And stupid.','That was your last chance.'],refuse:['Have it your way.','Then we take it from your corpse.','So be it. Take him.'],slow:['Too slow.','I asked you nicely.','I have no more patience.'],run:['Running? Get him!','After him!','Do not let him reach the road!']};function gSay(g,e,k,name){if(!e||e.dead)return;const now=performance.now();if(now-(g.sayT||0)<1800)return;g.sayT=now;let t=pk(G_SAY[k]);if(name)t=t.replace('$',name);try{npcSay(e,t,2400)}catch(_){}}
function gangNew(x,z,o){const g=Object.assign({id:Math.random(),x,z,members:[],tok:[],tokT:0,morale:100,st:'camp',t:0,col:(Math.random()*6)|0,name:pk(G_EPI)+' '+pk(['Hand','Jacks','Riders','Dogs','Company','Boys']),sayT:0,dead:new Set(),born:performance.now()},o||{});GANGS.push(g);return g}
function gangMember(g,x,z,role,o){let e=null;try{e=spawnCop(x,z,'sword',{})}catch(_){}if(!e)return null;e.cop=null;e.guard=1;e.gang=g;e.role=role;e.outlaw={st:'idle',camp:{x:g.x,z:g.z},cd:.8+Math.random()*1.2,koHp:70,ko:0,wp:null,sayT:4+Math.random()*4};e.v.name=pk(COP_NAMES);e.lawArm=role==='archer'?'xbow':'sword';const hp=role==='leader'?60:role==='archer'?30:40;e.hp=hp;e.maxHp=hp;e.tint=[.25,.2,.16];try{const dn=dnaOf(e);for(const k of Object.keys(dn.out))dn.out[k]=Object.assign({},dn.out[k],{top:'tunic',topC:g.col+(role==='leader'?1:0),cloak:role!=='archer',head:role==='leader'?'hat':'hood',headC:10+g.col,accC:1,apron:false});dn._v=(dn._v||0)+1}catch(_){}
if(o&&o.mount)mountUp(e);g.members.push(e);return e}
function gLive(g){return g.members.filter(e=>!e.dead&&e.hp>0&&!e.crawl&&e._dyT===undefined&&e.corpse===undefined&&!(e.outlaw&&e.outlaw.ko>0)&&ents.includes(e))}
function gangFight(g,why){if(g.st==='fight'||g.st==='broken'||g.st==='leave')return;g.st='fight';AMBX.ctxOn=false;for(const e of gLive(g)){if(e.surr)continue;e.outlaw.st='fight';e.lawArm=e.role==='archer'?'xbow':'sword'}const ld=gLive(g)[0];if(ld)gSay(g,ld,why==='run'?'run':why==='slow'?'slow':why==='fail'?'fail':why==='refuse'?'refuse':'spot');CB.recent=Math.max(CB.recent,4)}
{const _os=outSpawn;outSpawn=function(){const e=_os.apply(this,arguments);try{if(e&&!e.gang){const g=gangNew(e.x,e.z);e.gang=g;e.role='leader';g.members.push(e);e.hp=e.maxHp=56;const n=2+(town.level>=3?1:0);for(let i=0;i<n;i++){const a=i/n*6.283+Math.random(),r=3+Math.random()*2;gangMember(g,e.x+Math.cos(a)*r,e.z+Math.sin(a)*r,i===0?'archer':'blade')}}}catch(err){console.warn('gang',err)}return e}}
function gShoot(e,sy){const d=Math.hypot(P.x-e.x,P.z-e.z);const lead=d/34;const tx=P.x+(P.vx||0)*lead,tz=P.z+(P.vz||0)*lead,ty=P.y+1.25;const sx=e.x-Math.sin(e.yaw)*.4,y0=sy??e.y+1.5,sz=e.z-Math.cos(e.yaw)*.4;const spread=.03+d*.004+(Math.hypot(P.vx||0,P.vz||0)>3?.06:0)+(CB.crouch?.01:0)+(e.mount?.05:0);let dx=tx-sx,dy=ty-y0,dz=tz-sz;const L=Math.hypot(dx,dy,dz)||1;dx=dx/L+(Math.random()-.5)*spread*2;dy=dy/L+(Math.random()-.5)*spread+d*.004;dz=dz/L+(Math.random()-.5)*spread*2;LAW.bolts.push({x:sx,y:y0,z:sz,vx:dx*36,vy:dy*36,vz:dz*36,life:2.5,by:e,near:false,stuck:false});try{SFX.xbow(sx,y0,sz)}catch(_){}}
function gTokens(g){const L=gLive(g).filter(e=>!e.surr&&e.role!=='archer'&&!e.mount);const close=L.map(e=>[e,Math.hypot(e.x-P.x,e.z-P.z)]).sort((a,b)=>a[1]-b[1]);const keep=g.tok.filter(e=>L.includes(e)&&!(e.stunT>0)&&!(e.knT>0));const out=keep.slice(0,2);for(const[e]of close){if(out.length>=2)break;if(!out.includes(e))out.push(e)}
if(g.tokT<=0&&close.length>2){g.tokT=3+Math.random()*2;const back=close.find(([e])=>!out.includes(e));if(back){out.shift();out.push(back[0])}}g.tok=out}
function gFlankPt(e,g,i,n){const base=[1.9,-1.9,3.14,1.2,-1.2][i%5];const a=Math.atan2(-Math.cos(P.yaw),-Math.sin(P.yaw))+base;const r=3.4+(i%2)*.6;return[P.x+Math.cos(a)*r,P.z+Math.sin(a)*r]}
function gangAI(e,dt,_oa){const g=e.gang,o=e.outlaw;const dx=P.x-e.x,dz=P.z-e.z,d=Math.hypot(dx,dz)||.01;if(e.role==='archer'){faceTo(e,dx,dz,8,dt);e.wind=0;o.reload=(o.reload||0)-dt;if(o.reload>0){e.lawPose={st:'reload'};e.dirx=e.dirz=0;return true}
if(d<6.5)steer(e,e.x-dx,e.z-dz,2.6,dt);else if(d>17)steer(e,P.x,P.z,3,dt);else{const s=e.side||(e.side=Math.random()<.5?-1:1);steer(e,e.x+dz/d*s,e.z-dx/d*s,.9,dt)}
let see=false;try{see=lawLOS(e.x,e.y+1.6,e.z,P.x,P.y+1.2,P.z)}catch(_){}if(see&&d<26){o.aimT=(o.aimT||0)+dt;e.lawPose={st:'aim'};if(o.aimT>1.3){o.aimT=0;o.reload=1.9;gShoot(e);gSay(g,e,'shoot')}}else{o.aimT=0;e.lawPose={st:'aim'}}return true}
if(g.tok.includes(e))return _oa(e,dt);const L=gLive(g).filter(q=>!q.surr&&q.role!=='archer'&&!q.mount&&!g.tok.includes(q));const i=Math.max(0,L.indexOf(e));const[tx,tz]=gFlankPt(e,g,i,L.length);const td=Math.hypot(tx-e.x,tz-e.z);if(td>.7)steer(e,tx,tz,td>3?3.2:1.8,dt);else e.dirx=e.dirz=0;faceTo(e,dx,dz,8,dt);e.lawPose={st:'sword'};e.wind=0;if(i===0&&Math.random()<dt*.15)gSay(g,e,'flank');return true}
function surrAI(e,dt){const o=e.outlaw;e.dirx=e.dirz=0;e.wind=0;e.lawArm=null;const dx=P.x-e.x,dz=P.z-e.z;faceTo(e,dx,dz,5,dt);e.surr.t+=dt;e.lawPose={st:e.surr.t%5<3.4?'handsup':'cower'};if(e.surr.spared){steer(e,e.x-dx,e.z-dz,3.6,dt);e.lawPose=null}return true}
{const _oa=outlawAI;outlawAI=function(e,dt){const g=e.gang;if(!g)return _oa(e,dt);if(e.mount&&e.hidden)return riderAI(e,dt);if(e.hp<=0||e._dyT!==undefined||e.outlaw.ko>0||e.stunT>0)return _oa(e,dt);if(e.surr)return surrAI(e,dt);if(g.st==='ambush')return ambushAI(e,dt);if(g.st==='leave'||g.st==='broken'||e.outlaw.st==='flee'){const dx=e.x-P.x,dz=e.z-P.z,d=Math.hypot(dx,dz)||1;steer(e,e.x+dx/d*4,e.z+dz/d*4,3.6,dt);faceTo(e,dx,dz,6,dt);e.lawPose=null;e.wind=0;return true}
if(e.outlaw.st==='idle'){const r=_oa(e,dt);if(e.outlaw.st==='fight')gangFight(g,'spot');return r}
if(g.st!=='fight')gangFight(g,'spot');return gangAI(e,dt,_oa)}}
function gangTick(dt){for(let gi=GANGS.length-1;gi>=0;gi--){const g=GANGS[gi];g.tokT-=dt;g.t+=dt;for(const e of g.members){const gone=e.dead||e.crawl||e.hp<=0||e._dyT!==undefined||e.corpse!==undefined||(e.outlaw&&e.outlaw.ko>0);if(gone&&!g.dead.has(e)){g.dead.add(e);if(!e.surr){g.morale-=e.role==='leader'?40:28;AMBX.kills++}
const s=gLive(g).find(q=>!q.surr);if(s&&!e.surr)gSay(g,s,e.role==='leader'?'lead':'down',e.v&&e.v.name)}}
const live=gLive(g);if(g.st==='fight'){gTokens(g);for(const e of live){if(!e.surr&&e.hp<(e.maxHp||40)*.3&&!e._lowSeen){e._lowSeen=1;g.morale-=12}}
if(g.morale<35&&live.length){g.st='broken';for(const e of live){if(e.surr)continue;const lowHp=e.hp<(e.maxHp||40)*.45;if(lowHp||Math.random()<.35){e.surr={t:0};gSay(g,e,'yield');try{if(typeof fireCombatEvent==='function')fireCombatEvent('surrender',hookCombatPayload102('surrender',P,e,{surrendered:true}))}catch(_){}}else{e.outlaw.st='flee';gSay(g,e,'broken')}}}}
for(const e of live){const d=Math.hypot(e.x-P.x,e.z-P.z);if(((g.st==='leave'||g.st==='broken')&&!e.surr||e.surr&&e.surr.spared)&&d>34||e.surr&&!e.surr.spared&&d>40){const i=ents.indexOf(e);if(i>=0&&e!==OUT.e)ents.splice(i,1)}}
if(!gLive(g).length&&g.t>5||g.t>900){GANGS.splice(gi,1)}}}
function startAmbush(force){if(GANGS.some(g=>g.st==='ambush'||g.st==='fight'))return null;const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw);let ax=P.x+fx*17,az=P.z+fz*17;const ok=(x,z)=>{const gy=groundY(Math.floor(x),Math.floor(z));return gy>SEA&&!solidAt(Math.floor(x),gy+1,Math.floor(z))};if(!ok(ax,az)){ax=P.x-fx*15;az=P.z-fz*15;if(!ok(ax,az))return null}const g=gangNew(ax,az,{st:'ambush',t:0,toll:0});const night=skyDay()<.3;const n=2+(Math.random()<.5?1:0)+(night?1:0);const riders=P.riding?Math.min(n,1+(Math.random()<.5?1:0)):0;for(let i=0;i<n;i++){const a=(i-(n-1)/2)*.9,r=1.5+i*.4;const x=ax+Math.cos(P.yaw)*a*2,z=az-Math.sin(P.yaw)*a*2;const role=i===0?'leader':(i===n-1&&n>2)?'archer':'blade';gangMember(g,x,z,role,{mount:i<riders})}
g.toll=Math.max(4,Math.min(40,6+n*4+Math.round((law.purse||0)*.15)));g.t0=0;try{SFX.draw&&SFX.draw(ax,P.y+1.4,az)}catch(_){}return g}
function ambushAI(e,dt){const g=e.gang;const dx=P.x-e.x,dz=P.z-e.z,d=Math.hypot(dx,dz)||.01;const ld=g.members[0];const L=gLive(g);const i=L.indexOf(e);const want=e===ld?5:6.4;const a=Math.atan2(e.z-P.z,e.x-P.x)+(i===0?0:(i%2?.5:-.5));const tx=P.x+Math.cos(a)*want,tz=P.z+Math.sin(a)*want;if(Math.abs(d-want)>.8)steer(e,tx,tz,d>want?2.4:1.6,dt);else e.dirx=e.dirz=0;faceTo(e,dx,dz,6,dt);e.lawPose={st:e===ld?(g.t%6<2.2?'point':'halt'):(e.role==='archer'?'aim':'sword')};e.wind=0;if(e===ld){g.t+=dt;if(!g.halted&&d<9){g.halted=1;g.t=0;gSay(g,e,'halt');toast('amb',g.name+' block the road. They want '+g.toll+' coin.',4200);AMBX.ctxOn=true}
if(g.halted&&g.t>13)gangFight(g,'slow');if(g.halted&&d>17)gangFight(g,'run')}
if(L.some(q=>q.outlaw.st==='fight'||q.hp<(q.maxHp||40)))gangFight(g,'spot');return true}
function ambushTick(dt){if(!running||bmOn||IN.on)return;if(isCreative()&&!window.__p4)return;AMBX.cd-=dt;if(AMBX.cd>0)return;AMBX.cd=25;if(dayCount<2&&!window.__p4)return;const hx=town.hall?town.hall.cx:SX/2,hz=town.hall?town.hall.cz:SZ/2;if(Math.hypot(P.x-hx,P.z-hz)<70)return;const onRoad=roadT[Math.floor(P.x)+Math.floor(P.z)*SX]>0;const ch=(onRoad?.3:.16)+(skyDay()<.3?.12:0);if(Math.random()<ch){if(startAmbush())AMBX.cd=300+Math.random()*240}}
function ambPay(g){const ld=gLive(g)[0];if(isCreative()||law.purse>=g.toll){if(!isCreative())law.purse-=g.toll;g.st='leave';AMBX.ctxOn=false;gSay(g,ld,'paid');toast('amb','You hand over '+g.toll+' coin.',2600)}else{toast('amb','You do not have '+g.toll+' coin.',2200);gangFight(g,'fail')}}
function ambIntim(g){if(g.tried)return;g.tried=1;const armed=!CB.holster&&(cbWeapon()||cbBow());const live=gLive(g).length;const ch=.2+(armed?.25:0)+Math.min(.3,AMBX.kills*.04)+(P.riding?.05:0)-(live-2)*.08;const ld=gLive(g)[0];if(Math.random()<ch){g.st='leave';AMBX.ctxOn=false;gSay(g,ld,'scared');cbMsg('They back down','good')}else{gangFight(g,'fail')}}
function mountUp(e){e.mount={coat:HORSE_COATS[(Math.random()*HORSE_COATS.length)|0],ph:0,spd:0,hhp:50,passT:1,dir:e.yaw,orbit:Math.random()<.5?1:-1};e.hidden=true}
function dismountE(e,why){if(!e.mount)return e;const m=e.mount;e.mount=null;e.hidden=false;const sd=Math.random()<.5?-1:1;e.x+=Math.cos(m.dir)*.9*sd;e.z-=Math.sin(m.dir)*.9*sd;const gy=groundY(Math.floor(e.x),Math.floor(e.z));e.y=(gy>0?gy+1:e.y)+.02;e.vy=0;e.knT=1.8;e.knD=1.8;e.stunT=1.6;if(why!=='horse')LOOSE.push({x:e.x,y:e.y,z:e.z,yaw:m.dir,coat:m.coat,seed:Math.random(),saddle:true,bridle:true,t:0,flee:6,ph:0,spd:0});try{CBS.thunk&&CBS.thunk()}catch(_){}if(e.gang&&e.gang.st!=='fight')gangFight(e.gang,'spot');return e}
function riderHit(x,y,z){for(const e of ents){if(!e.mount||!e.hidden||e.dead)continue;if(Math.abs(x-e.x)>2.5||Math.abs(z-e.z)>2.5)continue;const dx=x-e.x,dz=z-e.z,cs=Math.cos(e.mount.dir),sn=Math.sin(e.mount.dir);const lx=cs*dx-sn*dz,lz=sn*dx+cs*dz;const yy=y-e.y;if(Math.abs(lx)<.36&&Math.abs(lz)<.42&&yy>1.45&&yy<2.75)return{e,part:'rider'};if(Math.abs(lx)<.36&&lz>-1.3&&lz<.85&&yy>.5&&yy<2.1)return{e,part:'horse'}}return null}
function riderHorseHit(e,dmg){const m=e.mount;if(!m)return;m.hhp-=dmg;try{bloodPool(e.x,e.z,.12,.4,e.y)}catch(_){}if(m.hhp<=0){DEADH.push({x:e.x,y:e.y,z:e.z,yaw:m.dir,coat:m.coat,seed:Math.random(),saddle:true,side:Math.random()<.5?-1:1,t:0});try{bloodPool(e.x,e.z,.9,.1,e.y)}catch(_){}cbMsg('The horse goes down','bad');dismountE(e,'horse');e.knT=2.4;e.stunT=2.2}}
function riderAI(e,dt){const m=e.mount,g=e.gang,o=e.outlaw;const dx=P.x-e.x,dz=P.z-e.z,d=Math.hypot(dx,dz)||.01;let tx=P.x,tz=P.z,sp=0;if(e.hp<=0){dismountE(e,'hit');return true}
if(g.st==='ambush'){const a=Math.atan2(e.z-P.z,e.x-P.x);tx=P.x+Math.cos(a)*7;tz=P.z+Math.sin(a)*7;sp=Math.hypot(tx-e.x,tz-e.z)>1?2.5:0;if(gLive(g).some(q=>q.outlaw.st==='fight'))gangFight(g,'spot');if(g.members[0]===e){ambushAI(e,dt)}}
else if(g.st==='leave'||g.st==='broken'||o.st==='flee'){tx=e.x-dx;tz=e.z-dz;sp=9}
else if(e.role==='archer'){const a=Math.atan2(e.z-P.z,e.x-P.x)+m.orbit*.6;tx=P.x+Math.cos(a)*12;tz=P.z+Math.sin(a)*12;sp=6;o.reload=(o.reload||0)-dt;if(o.reload<=0&&d<24){o.aimT=(o.aimT||0)+dt;if(o.aimT>.9){o.aimT=0;o.reload=2.4;gShoot(e,e.y+2.35);gSay(g,e,'shoot')}}}
else{m.passT-=dt;const fwd=[Math.cos(m.dir),Math.sin(m.dir)];const ahead=(dx*-Math.sin(m.dir)+dz*-Math.cos(m.dir));if(m.mode!=='wheel'){tx=P.x+dx/d*7;tz=P.z+dz/d*7;sp=9.5;if(d<2.6&&m.passT<=0){m.passT=2.2;const f=(-Math.sin(e.yaw)*dx-Math.cos(e.yaw)*dz)/d;if(f>-.2){try{if(!cbDefend(e,14,'hit'))cbPlayerHurt(e,14,'sword')}catch(_){}try{CBS.swish&&CBS.swish(true)}catch(_){}}}if(d>2&&ahead<-2){m.mode='wheel';m.wT=1.6}}
else{m.wT-=dt;tx=e.x+(-Math.sin(m.dir)+dz/d)*4;tz=e.z+(-Math.cos(m.dir)-dx/d)*4;sp=7;if(m.wT<=0)m.mode='charge'}}
const want=Math.atan2(-(tx-e.x),-(tz-e.z));let dd=want-m.dir;while(dd>Math.PI)dd-=6.2832;while(dd<-Math.PI)dd+=6.2832;m.dir+=Math.max(-2.1*dt,Math.min(2.1*dt,dd));m.spd+=(sp-m.spd)*Math.min(1,dt*1.6);const nx=e.x-Math.sin(m.dir)*m.spd*dt,nz=e.z-Math.cos(m.dir)*m.spd*dt;const g0=groundY(Math.floor(e.x),Math.floor(e.z)),g1=groundY(Math.floor(nx),Math.floor(nz));if(g1>SEA&&g1-g0<=1&&!solidAt(Math.floor(nx),g1+1,Math.floor(nz))&&!solidAt(Math.floor(nx),g1+2,Math.floor(nz))){e.x=nx;e.z=nz}else{m.dir+=1.3*m.orbit;m.spd*=.5}
const s=typeof surfY==='function'?surfY(e.x,e.z):null;e.y=s!=null?s:groundY(Math.floor(e.x),Math.floor(e.z))+1;e.vy=0;e.yaw=m.dir;e.dirx=e.dirz=0;m.ph=(m.ph+dt*m.spd*.12)%1;return true}
{const _dr=drawRigs;drawRigs=function(){const r=_dr.apply(this,arguments);try{for(const e of ents){if(!e.mount||!e.hidden||e.dead)continue;const dx=e.x-camEx,dz=e.z-camEz;if(dx*dx+dz*dz>110*110)continue;const m=e.mount;gl.uniform1f(progE.u.uSunF,sunFrac(Math.floor(e.x),Math.floor(e.y+1),Math.floor(e.z)));gl.uniform1f(progE.u.uBL,0);gl.uniform1f(progE.u.uEmit,0);drawHorse({x:e.x,y:e.y,z:e.z,yaw:m.dir,ph:m.ph,spd:m.spd,coat:m.coat,seed:(e.v&&e.v.name||'').length*.1,saddle:true,bridle:true,saddleC:[.2,.13,.08],blanket:[.15,.12,.1]});seatHuman(e,e.x,e.y+SEATY,e.z,m.dir,m.spd>8?1:m.spd>5?.5:0,m.ph,false,m.spd)}}catch(err){console.warn('rdraw',err)}return r}}
{const _ca=cbArrows;cbArrows=function(dt){try{for(const a of CB.arrows){if(a.stuck)continue;for(let s=1;s<=6;s++){const f=s/6;const x=a.x+a.vx*dt*f,y=a.y+a.vy*dt*f,z=a.z+a.vz*dt*f;const h=riderHit(x,y,z);if(!h)continue;a.stuck=true;a.life=.1;if(h.part==='rider'){const e=h.e;const ry=y-e.y-SEATY+.05;dismountE(e,'arrow');a.x=e.x;a.z=e.z;a.y=e.y+Math.max(.2,ry);try{cbArrowHit(e,a)}catch(_){}}else riderHorseHit(h.e,(a.dmg||10)*1.4);break}}}catch(err){console.warn('rarrow',err)}return _ca.apply(this,arguments)}}
const CROWD={t:0,center:null,sayT:0,was:false};const CIVIC_DUTY73=new Set(['work','school','healer','gil70','fray70','case70','supper70','repair70','watch70','care71','carePatient71','claim71','lesson72','gather68','move69','leave69','return69']);function hasCivicDuty73(e){return!!(e?.working||e?.v?.visit66?.kind==='work'||CIVIC_DUTY73.has(e?.v?.cur));}
/* v105 bea: the crowd's lines live in [STORY v105] BEA_BARKS105.fight.bystander (one pool) */function crowdTick(dt){CROWD.t-=dt;if(CROWD.t>0)return;CROWD.t=.5;let br=null;for(const e of villagers()){if(e.brawl&&!e.dead&&Math.hypot(e.x-P.x,e.z-P.z)<12){br=e;break}}
const armed=!!(CB.aim||br&&(br.bleed||br.wound||br.hp!==undefined&&br.hp<=0));if(br&&!armed){const pair=br._hhFight,other=pair?(pair.a===br?pair.b:pair.a):P,cx=(br.x+other.x)/2,cz=(br.z+other.z)/2;CROWD.was=true;let n=villagers().filter(e=>e.watchFight&&!hasCivicDuty73(e)).length;for(const e of villagers()){if(e.watchFight&&hasCivicDuty73(e))e.watchFight=null;if(n>=7)continue;if(e===br||e.brawl||e.flee||e.dead||e.hidden||e.v.sleeping||e.watchFight||hasCivicDuty73(e))continue;const d=Math.hypot(e.x-cx,e.z-cz);if(d>18)continue;e.watchFight={ang:Math.atan2(e.z-cz,e.x-cx),r:4.6+Math.random()*1.4,t:1+Math.random()*3};n++}
for(const e of villagers())if(e.watchFight){e.watchFight.cx=cx;e.watchFight.cz=cz}}
else if(CROWD.was){CROWD.was=false;let said=false;for(const e of villagers()){if(!e.watchFight)continue;e.watchFight=null;if(armed&&!e.flee){try{cbFlee(e,10,'weapon')}catch(_){}}else if(!said&&Math.random()<.5){said=true;try{npcSay(e,pk(['Show\'s over.','Ha! Well fought.','That will leave a mark.']),2200)}catch(_){}}}}}
{/* HH-TODO: Early return before original call (gate or replacement result) (v101:9783). */ const _ai=cbAI;cbAI=function(e,dt){if(e.watchFight&&hasCivicDuty73(e))e.watchFight=null;const w=e.watchFight;if(w&&w.cx!=null&&!e.brawl&&!e.flee&&!e.dead&&!e.hidden){const tx=w.cx+Math.cos(w.ang)*w.r,tz=w.cz+Math.sin(w.ang)*w.r;const d=Math.hypot(tx-e.x,tz-e.z);if(d>.6)steer(e,tx,tz,d>3?3:1.6,dt);else e.dirx=e.dirz=0;faceTo(e,w.cx-e.x,w.cz-e.z,6,dt);e.working=false;w.t-=dt;e.cheerT=Math.max(0,(e.cheerT||0)-dt);if(w.t<=0){w.t=2+Math.random()*4;e.cheerT=1.3;const now=performance.now();if(now-CROWD.sayT>3500){CROWD.sayT=now;try{npcSay(e,beaBarkLine105('fight.bystander',null)||'Fight!',1800)/* v105 bea: one crowd pool */}catch(_){}}}return true}return _ai(e,dt)}}
{/* HH-TODO: Early return before original call (gate or replacement result) (v101:9784). */ const _cp=cbPoseOf;cbPoseOf=function(e){if(e&&e.watchFight&&!e.brawl&&e.cheerT>0)return{st:'point',k:1};return _cp(e)}}
const LOOT={busy:0};function lootable(e){return(e.corpse!==undefined||e._dyDone||e._dyT!==undefined&&e.hp<=0||e.dead&&e.type==='villager')&&!e.looted&&!e.hidden&&!e.crawl}
function lootBody(e){if(LOOT.busy)return;LOOT.busy=1;e.looted=1;toast('loot','Searching the body...',1100);try{CBS.grunt&&CBS.grunt()}catch(_){}VB.dip=(VB.dip||0)+.12;setTimeout(()=>{LOOT.busy=0;const got=[];const add=(id,n,label)=>{if(n<=0)return;if(id==='coin'){if(!isCreative())law.purse+=n;got.push(n+' coin')}else{giveItem(id,n,true);got.push((n>1?n+' ':'a ')+label)}};const R=Math.random;if(e.gang||e.outlaw){add('coin',2+((R()*7)|0));if(e.role==='archer')add('arrow',2+((R()*4)|0),'arrows');else if(R()<.25)add('arrow',1+((R()*3)|0),'arrows');if(R()<.3)add('bread',1,'heel of bread');if(R()<.15)add('ale',1,'flask of ale');if(R()<.08)add('tonic',1,'healing tonic')}
else if(e.type==='reeve'){add('coin',1+((R()*4)|0));add('arrow',2,'arrows')}
else{add('coin',(R()*5)|0);if(R()<.2)add('bread',1,'heel of bread');try{crime('theft',e.x,e.z,e)}catch(_){}}
toast('loot',got.length?'You find '+got.join(', ')+'.':'Nothing worth taking.',3200)},900)}
function spareE(e){e.surr.spared=1;e.lawPose=null;try{npcSay(e,pk(['Thank you... thank you.','You will not see me again.','God bless you.']),2400)}catch(_){}cbMsg('Spared','good');try{addStandings({settlers:2,crown:1},'sparing a beaten outlaw',{witnesses:[e]})}catch(_){}}
function tieE(e){const bounty=e===OUT.e;e.surr=null;e.outlaw.ko=14;e.knT=14;e.knD=14;e.lawArm=null;e.lawPose=null;if(bounty){try{outDone(e,'alive')}catch(_){}}else{if(!isCreative())law.purse+=4;toast('tie','Tied up for the watch. 4 coin when they collect.',2600)}cbMsg('Hog tied','good')}
function execE(e){try{if(typeof fireCombatEvent==='function')fireCombatEvent('kill',hookCombatPayload102('kill',P,e,{surrendered:true,lethal:true}))}catch(_){}try{addStandings({settlers:-3,crown:-2,[groupOf(e)]:-5},'killing a man who yielded',{public:true})}catch(_){}e.surr=null;e.hitKind='slash';e.hp=0;e._dyFwd=false;try{bloodPool(e.x,e.z,.4,.25,e.y)}catch(_){}try{CBS.thunk&&CBS.thunk()}catch(_){}}
function helpUp(e){try{cbEndBrawl(e,pk(['No hard feelings.','Fair fight. Help me up then.','You hit like a mule.','I will take your hand. Thank you.','We are done. Help me up.']))}catch(_){}try{law.rel[e.v.name]=(law.rel[e.v.name]||0)+6}catch(_){}cbMsg('Helped them up','good');try{addStanding(groupOf(e),1,'helping a beaten man up',{witnesses:[e]})}catch(_){}}
function robE(e){const n=1+((Math.random()*4)|0);if(!isCreative())law.purse+=n;try{crime('theft',e.x,e.z,e)}catch(_){}try{law.rel[e.v.name]=(law.rel[e.v.name]||0)-20}catch(_){}try{cbEndBrawl(e,pk(['Thief! You rotten thief!','Give that back!']))}catch(_){}toast('rob','You take '+n+' coin from their purse.',2400);try{addStandings({settlers:-2,[groupOf(e)]:-2},'robbing a beaten man',{witnesses:[e]})}catch(_){}}
function p4Ctx(){if(!running||inMenu||bmOn||IN.on)return null;for(const g of GANGS){if(g.st!=='ambush'||!g.halted)continue;const ld=gLive(g)[0];if(!ld||Math.hypot(ld.x-P.x,ld.z-P.z)>11)continue;return{k:'amb',e:ld,acts:[{b:2,key:'G',n:'Pay '+g.toll+' coin',fn:()=>ambPay(g)},{b:3,key:'F',n:g.tried?'Intimidate (no)':'Intimidate',fn:()=>ambIntim(g)},{b:1,key:'X',n:'Refuse',fn:()=>gangFight(g,'refuse')}]}}
let best=null,bd=9;for(const e of ents){if(e.dead&&e.type!=='villager')continue;const d=Math.hypot(e.x-P.x,e.z-P.z);if(d>=bd||d>5)continue;if(e.surr&&!e.surr.spared&&!e.hidden&&d<4.5){best={k:'yield',e,acts:[{b:2,key:'G',n:'Spare',fn:()=>spareE(e)},{b:3,key:'F',n:'Tie up',fn:()=>tieE(e)},{b:1,key:'X',n:'Finish them',fn:()=>execE(e)}]};bd=d}
else if(e.brawl&&(e.brawl.ko>0||e.brawl.st==='ko')&&e.type==='villager'&&d<5){best={k:'down',e,acts:[{b:2,key:'G',n:'Help up',fn:()=>helpUp(e)},{b:3,key:'F',n:'Rob',fn:()=>robE(e)}]};bd=d}
else if(lootable(e)&&d<2.4&&!LOOT.busy){best={k:'loot',e,acts:[{b:3,key:'F',n:'Search the body',fn:()=>lootBody(e)}]};bd=d}}
return best}
{const _lc=lawCtxCalc;lawCtxCalc=function(){const c=_lc.apply(this,arguments);if(c)return c;try{return p4Ctx()}catch(err){console.warn('p4ctx',err);return null}}}
addEventListener('keydown',ev=>{if(ev.code!=='KeyX'||!running||inMenu||ev.repeat)return;const C=LAW.ctx;if(!C||!['amb','yield'].includes(C.k))return;for(const a of C.acts)if(a.key==='X'){a.fn();ev.preventDefault();break}});{vibeTick=HH.host("vibeTick",vibeTick,"vibeTick#20");
HH.on("vibeTick:before",function(dt){const d=typeof dt==='number'?dt:.016;try{gangTick(d);ambushTick(d);crowdTick(d)}catch(err){console.warn('p4',err)}},{id:"vibeTick@v101:9801",owner:"claude2",order:-9801,stage:"vibeTick#20",direct:null})}
{HH.on("extLoad:filter",function(r,d){try{GANGS.length=0;AMBX.cd=150}catch(_){}return r},{id:"extLoad@v101:9802",owner:"claude2",order:9802,stage:"extLoad#18",direct:null})}




function actPose(o,A,D,dn){const a=o.act;if(!a)return;if(a.raw){const r=a.raw;for(const k of['la','ra','lf','rf','lz','rz'])if(r[k]!=null)A[k]=r[k];if(r.legs)A.legs=r.legs.slice();if(r.P0)r.P0.forEach((v,i)=>{if(v!=null)A.P0[i]=v*(i===0&&r.rel?D.legLen:1)});if(r.T1)r.T1.forEach((v,i)=>{if(v!=null)A.T1[i]=v});if(r.H1)r.H1.forEach((v,i)=>{if(v!=null)A.H1[i]=v});o._ly=r.ly||0;o._ry=r.ry||0;return}
if(a.g&&a.gw>0&&GAITS[a.g])GAITS[a.g](A,a.gw,A.t,D,o,a);if(a.u&&a.uw>0&&ACTS[a.u])ACTS[a.u](A,a.uw,A.t,D,o,a)}
const GAITS={},ACTS={};{/* HH-TODO: Original call is conditional, scoped, or shares locals across before/after (v101:9809). */ const _hd=humanDraw;humanDraw=function(e,mvf,fadeA,sunF,bl){const n=HU.q.length;const r=_hd.apply(this,arguments);try{if(HU.q.length>n){const q=HU.q[HU.q.length-1];if(q&&q.e===e&&q.o){if(e._raw){q.o.act={raw:e._raw}}else{if(e._force&&e._force.walk){q.mvf=1;q.o.spd=1.6;e.anim=performance.now()/1000*5.2}}if(e._raw){}else if(!q.o.fight&&typeof lifeAct==='function'){q.o.act=lifeAct(e,q.o,q.mvf)}}}}catch(err){console.warn('life',err)}return r}}
const lW=(A,k,v,w)=>{A[k]+=(v-A[k])*w};const lwA=(a,i,v,w)=>{a[i]+=(v-a[i])*w};const lwO=(o,k,v,w)=>{o[k]=(o[k]||0)+(v-(o[k]||0))*w};const lbell=(ut,ud,e)=>{e=e||.35;return Math.max(0,Math.min(1,ut/e,(ud-ut)/e))};function lLegs(A,L,w){if(!A.legs)A.legs=[0,0,0,0];for(let i=0;i<4;i++)A.legs[i]+=(L[i]-A.legs[i])*w}
function lArms(A,o,w,s,side){const b=side!=='r',c=side!=='l';const[a,f,z,y]=s;if(b){lW(A,'la',a,w);lW(A,'lf',f,w);lW(A,'lz',z,w);lwO(o,'_ly',y,w)}if(c){lW(A,'ra',a,w);lW(A,'rf',f,w);lW(A,'rz',-z,w);lwO(o,'_ry',-y,w)}}
const SH={cross:[-.4,-1.9,.3,1.0],belt:[0,-1.6,.5,.8],behind:[.45,-1.0,-.1,.6],pray:[-.5,-1.6,-.3,.8],front:[-.75,-1.15,-.05,.3],face:[-1.4,-2.2,-.1,.7],knees:[-.35,-.2,.12,0],hang:[0,-.05,.06,0],protect:[-1.6,-2.3,-.1,.5],hold:[-.7,-1.4,.05,.5],fine:[-.7,-1.6,.05,.7],overhead:[-2.9,-.2,.05,0]};GAITS.limp=(A,w,t,D,o)=>{const s=Math.sin(A.ph),m=A.m;o.gR=1-.55*w;lwA(A.P0,3,A.P0[3]+s*.07*m,w);A.P0[0]-=Math.max(0,s)*.035*w*m;lwA(A.T1,2,A.T1[2]+s*.07*m,w);lwA(A.H1,0,A.H1[0]-.12,w);lW(A,'ra',-.25,w);lW(A,'rf',-1.4,w);lW(A,'rz',.12,w);lwO(o,'_ry',-.8,w)};GAITS.drunk=(A,w,t,D,o)=>{lwA(A.P0,3,A.P0[3]+Math.sin(t*1.3)*.09,w);lwA(A.T1,2,A.T1[2]+Math.sin(t*1.1+1)*.11,w);lwA(A.T1,0,A.T1[0]+Math.sin(t*.7)*.09,w);lwA(A.H1,2,Math.sin(t*1.7)*.14,w);lwA(A.H1,0,-.15+Math.sin(t*.9)*.1,w);lW(A,'lz',A.lz+.28,w);lW(A,'rz',A.rz-.28,w);lW(A,'la',A.la*1.4,w);lW(A,'ra',A.ra*1.4,w);o.gL=1+.3*Math.sin(t*.5)*w;o.gR=1-.3*Math.sin(t*.5)*w};GAITS.grief=(A,w)=>{lwA(A.H1,0,-.45,w);lwA(A.T1,0,A.T1[0]-.14,w);lW(A,'la',A.la*.35,w);lW(A,'ra',A.ra*.35,w);lW(A,'lz',.02,w);lW(A,'rz',-.02,w)};GAITS.sad=(A,w)=>{lwA(A.H1,0,-.3,w);lwA(A.T1,0,A.T1[0]-.08,w);lW(A,'la',A.la*.5,w);lW(A,'ra',A.ra*.5,w)};GAITS.happy=(A,w,t)=>{lwA(A.H1,0,A.H1[0]+.1,w);A.P0[0]+=Math.abs(Math.sin(A.ph))*.025*w*A.m;lW(A,'la',A.la*1.25,w);lW(A,'ra',A.ra*1.25,w);lwA(A.H1,2,Math.sin(A.ph)*.06,w)};GAITS.cold=(A,w,t,D,o)=>{lArms(A,o,w,SH.cross);lwA(A.H1,0,-.25,w);lwA(A.T1,0,A.T1[0]-.15,w);A.T1[2]+=Math.sin(t*40)*.012*w};GAITS.rain=(A,w,t,D,o)=>{lW(A,'ra',-2.7,w);lW(A,'rf',-1.4,w);lW(A,'rz',-.4,w);lwA(A.T1,0,A.T1[0]-.25,w);lwA(A.H1,0,-.2,w);o.gL=o.gR=1+.12*w};GAITS.elder=(A,w,t,D,o)=>{lwA(A.T1,0,A.T1[0]-.22,w);lwA(A.H1,0,A.H1[0]+.14,w);lArms(A,o,w,SH.behind);o.gL=o.gR=1-.3*w;o.gKb=.15*w};GAITS.skip=(A,w)=>{A.P0[0]+=Math.abs(Math.sin(A.ph))*.06*w*A.m;lW(A,'la',A.la*1.6,w);lW(A,'ra',A.ra*1.6,w);lwA(A.H1,0,A.H1[0]+.1,w)};GAITS.box=(A,w,t,D,o)=>{lArms(A,o,w,SH.front);lwA(A.T1,0,A.T1[0]+.06,w);o.gL=o.gR=1-.15*w};GAITS.shoulder=(A,w,t,D,o)=>{lW(A,'ra',-2.5,w);lW(A,'rf',-2.3,w);lW(A,'rz',-.15,w);lwA(A.T1,2,A.T1[2]+.09,w);lwA(A.H1,2,-.1,w)};GAITS.buckets=(A,w,t,D,o)=>{lArms(A,o,w,[0,-.05,.2,0]);lwA(A.T1,0,A.T1[0]-.05,w);o.gL=o.gR=1-.15*w};GAITS.tired=(A,w,t)=>{lwA(A.T1,0,A.T1[0]-.12+Math.sin(t*5)*.04,w);lwA(A.H1,0,A.H1[0]+.1,w);lW(A,'la',A.la*.6,w);lW(A,'ra',A.ra*.6,w)};const kneelL=D=>[0,-1.55,0,-1.55];function ACTpose(name,fn){ACTS[name]=fn}
ACTpose('cross',(A,w,t,D,o)=>{lArms(A,o,w,SH.cross);lwA(A.H1,2,.06,w)});ACTpose('belt',(A,w,t,D,o)=>{lArms(A,o,w,SH.belt);lwA(A.T1,0,A.T1[0]+.04,w)});ACTpose('behind',(A,w,t,D,o)=>{lArms(A,o,w,SH.behind);lwA(A.T1,0,A.T1[0]+.06,w)});ACTpose('look',(A,w,t,D,o,a)=>{lwA(A.H1,1,Math.sin(a.ut*.9)*.75,w);lwA(A.H1,0,.05,w)});ACTpose('scratch',(A,w,t,D,o,a)=>{const k=w*lbell(a.ut,a.ud,.5);lW(A,'ra',-2.6,k);lW(A,'rf',-1.9+Math.sin(t*14)*.15,k);lW(A,'rz',-.3,k);lwA(A.H1,2,.12,k)});ACTpose('neck',(A,w,t,D,o,a)=>{const k=w*lbell(a.ut,a.ud,.5);lW(A,'ra',-2.2,k);lW(A,'rf',-2.3,k);lW(A,'rz',-.1,k);lwO(o,'_ry',-.6,k);lwA(A.H1,0,-.2,k);lwA(A.H1,2,Math.sin(t*1.5)*.15,k)});ACTpose('stretch',(A,w,t,D,o,a)=>{const k=w*Math.sin(Math.PI*Math.min(1,a.ut/a.ud));lArms(A,o,k,SH.overhead);lwA(A.T1,0,.16,k);lwA(A.H1,0,.22,k)});ACTpose('yawn',(A,w,t,D,o,a)=>{const p=Math.min(1,a.ut/a.ud),k=w*Math.sin(Math.PI*p);if(p<.6){lArms(A,o,k,SH.overhead);lwA(A.T1,0,.12,k);lwA(A.H1,0,.4,k)}else{lW(A,'ra',-1.4,k);lW(A,'rf',-2.2,k);lwO(o,'_ry',-.6,k);lwA(A.H1,0,.15,k)}});ACTpose('shift',(A,w,t,D,o,a)=>{lwA(A.P0,3,Math.sin(a.ut*1.2)*.06,w);lLegs(A,[.06,-.3,-.04,-.02],w);lArms(A,o,w*.6,SH.belt)});ACTpose('sky',(A,w,t,D,o,a)=>{const k=w*lbell(a.ut,a.ud,.6);lW(A,'ra',-2.0,k);lW(A,'rf',-2.3,k);lW(A,'rz',-.25,k);lwO(o,'_ry',-.5,k);lwA(A.H1,0,.38,k);lwA(A.H1,1,Math.sin(a.ut*.6)*.3,k)});ACTpose('kick',(A,w,t,D,o,a)=>{lLegs(A,[0,-.05,.45*Math.max(0,Math.sin(a.ut*5)),-.35],w);lwA(A.H1,0,-.35,w);lArms(A,o,w*.7,SH.belt)});ACTpose('check',(A,w,t,D,o)=>{lArms(A,o,w,[-.6,-1.6,.05,.4],'l');lwA(A.H1,0,-.42,w);lW(A,'lf',A.lf+Math.sin(t*2)*.08,w)});ACTpose('shiver',(A,w,t,D,o)=>{lArms(A,o,w,SH.cross);lwA(A.H1,0,-.25,w);A.T1[2]+=Math.sin(t*38)*.02*w;A.P0[0]+=Math.sin(t*31)*.006*w;lwA(A.T1,0,-.1,w)});ACTpose('rubhands',(A,w,t,D,o)=>{lArms(A,o,w,[-.7,-2.1,-.15,.5]);A.lf+=Math.sin(t*9)*.12*w;A.rf+=Math.sin(t*9+1.5)*.12*w;lwA(A.H1,0,-.1,w)});ACTpose('wipe',(A,w,t,D,o,a)=>{const k=w*lbell(a.ut,a.ud,.5);lW(A,'ra',-2.3,k);lW(A,'rf',-2.0,k);lwO(o,'_ry',Math.sin(a.ut*3)*.5,k);lwA(A.H1,0,-.12,k)});ACTpose('backache',(A,w,t,D,o)=>{lArms(A,o,w,[.55,-1.4,.25,-.6]);lwA(A.T1,0,.25,w);lwA(A.H1,0,.15,w)});ACTpose('hop',(A,w,t,D,o)=>{const h=Math.abs(Math.sin(t*6));A.P0[0]+=h*.12*w;lLegs(A,[.4*(1-h),-.7*(1-h),.4*(1-h),-.7*(1-h)],w);lW(A,'la',-.9-h*.6,w);lW(A,'ra',-.9-h*.6,w)});ACTpose('spin',(A,w,t,D,o,a)=>{lwA(A.P0,2,(a.ut*4.2)%6.2832,w>.9?1:0);lW(A,'lz',1.0,w);lW(A,'rz',-1.0,w);lwA(A.H1,0,.15,w)});ACTpose('sigh',(A,w,t,D,o,a)=>{const k=Math.sin(Math.PI*Math.min(1,a.ut/a.ud));lwA(A.T1,0,-.06-.1*k,w);lwA(A.H1,0,-.2-.3*k,w);lW(A,'lz',.03,w);lW(A,'rz',-.03,w)});ACTpose('facepalm',(A,w,t,D,o)=>{lArms(A,o,w,SH.face);lwA(A.H1,0,-.5,w);lwA(A.T1,0,-.25+Math.sin(t*7)*.03,w)});ACTpose('whistle',(A,w,t,D,o)=>{lArms(A,o,w,SH.behind);lwA(A.H1,2,Math.sin(t*2.2)*.08,w);lwA(A.H1,0,.08,w);A.P0[0]+=Math.abs(Math.sin(t*2.2))*.008*w});ACTpose('cough',(A,w,t,D,o,a)=>{const k=w*lbell(a.ut,a.ud,.25),j=Math.abs(Math.sin(a.ut*9));lwA(A.T1,0,A.T1[0]-.38*j,k);lW(A,'ra',-1.4,k);lW(A,'rf',-2.2,k);lwO(o,'_ry',-.6,k);lwA(A.H1,0,-.3,k)});ACTpose('pray',(A,w,t,D,o)=>{lLegs(A,kneelL(D),w);lwA(A.P0,0,D.thigh+.06,w);lArms(A,o,w,SH.pray);lwA(A.H1,0,-.45,w)});ACTpose('standpray',(A,w,t,D,o,a)=>{const bless=Math.sin(a.ut*.5)>.85;lArms(A,o,w,bless?[-2.3,-.3,.6,0]:SH.pray);lwA(A.H1,0,bless?.25:-.4,w)});ACTpose('mourn',(A,w,t,D,o)=>{lLegs(A,kneelL(D),w);lwA(A.P0,0,D.thigh+.06,w);lArms(A,o,w,SH.face);lwA(A.H1,0,-.55,w);lwA(A.T1,0,-.3+Math.sin(t*6.5)*.035,w)});ACTpose('sit',(A,w,t,D,o,a)=>{const hug=a.v===1;lwA(A.P0,0,.16,w);lwA(A.P0,1,0,w);if(hug){lLegs(A,[2.1,-2.25,2.1,-2.25],w);lArms(A,o,w,[-.9,-.9,.15,.6]);lwA(A.H1,0,-.15,w);lwA(A.T1,0,-.15,w)}
else{lLegs(A,[1.42,-.25,1.2,-.7],w);lArms(A,o,w,[.7,-.1,.25,0]);lwA(A.T1,0,.2,w);lwA(A.H1,1,Math.sin(t*.3+a.v)*.4,w)}});ACTpose('winded',(A,w,t,D,o)=>{lLegs(A,[.55,-.7,.55,-.7],w);lwA(A.P0,0,D.legLen*.84,w);lwA(A.T1,0,-.75+Math.sin(t*5.5)*.06,w);lArms(A,o,w,SH.knees);lwA(A.H1,0,.38,w)});ACTpose('flinch',(A,w,t,D,o,a)=>{const k=w*lbell(a.ut,a.ud,.12);lArms(A,o,k,SH.protect);lwA(A.T1,0,-.25,k);lwA(A.H1,0,-.35,k);A.P0[0]-=.08*k;lwA(A.H1,1,a.look||0,w*(1-k))});ACTpose('wave',(A,w,t,D,o,a)=>{const k=w*lbell(a.ut,a.ud,.3);lW(A,'ra',-2.6,k);lW(A,'rf',-.8+Math.sin(t*11)*.45,k);lW(A,'rz',-.25,k);lwA(A.H1,0,.06,k)});ACTpose('nod',(A,w,t,D,o,a)=>{lwA(A.H1,0,A.H1[0]-.28*Math.abs(Math.sin(Math.min(a.ut,.9)*7)),w)});ACTpose('tip',(A,w,t,D,o,a)=>{const k=w*lbell(a.ut,a.ud,.35);lW(A,'ra',-2.3,k);lW(A,'rf',-2.1,k);lW(A,'rz',-.2,k);lwA(A.H1,0,-.15,k)});ACTpose('scoff',(A,w,t,D,o,a)=>{lArms(A,o,w,SH.cross);lwA(A.H1,1,Math.sin(a.ut*12)*.25*Math.max(0,1-a.ut/1.2),w);lwA(A.H1,0,.12,w)});ACTpose('speak',(A,w,t,D,o,a)=>{const s=a.v||0;lW(A,'la',-.6+Math.sin(t*2.7+s)*.35,w);lW(A,'lf',-1.4+Math.sin(t*3.9+s)*.4,w);lW(A,'lz',.25,w);lwO(o,'_ly',-.4,w);lW(A,'ra',-.5+Math.sin(t*2.2+s+1.7)*.4,w);lW(A,'rf',-1.3+Math.sin(t*3.3+s)*.45,w);lW(A,'rz',-.28,w);lwO(o,'_ry',.4,w);lwA(A.T1,1,Math.sin(t*1.3+s)*.09,w);lwA(A.H1,0,Math.sin(t*4.1+s)*.06,w)});ACTpose('listen',(A,w,t,D,o,a)=>{lArms(A,o,w,a.v===1?SH.belt:a.v===2?SH.behind:SH.cross);const nod=Math.sin(t*.8+(a.s||0))>.82;lwA(A.H1,0,nod?-.2*Math.abs(Math.sin(t*7)):.02,w);lwA(A.H1,2,.07,w)});ACTpose('laugh',(A,w,t,D,o,a)=>{const k=w*lbell(a.ut,a.ud,.3);lwA(A.H1,0,.3,k);lwA(A.T1,0,.1+Math.sin(t*16)*.035,k);lW(A,'la',-.3,k);lW(A,'lf',-1.6,k);lW(A,'lz',.15,k);lwO(o,'_ly',.6,k);A.P0[0]+=Math.abs(Math.sin(t*16))*.008*k});const cyc=(t,p)=>(t%p)/p;ACTpose('w_chop',(A,w,t,D,o)=>{const p=cyc(t,1.5);let a,tl;if(p<.6){const q=p/.6;a=-.6-2.3*q*q*(3-2*q);tl=-.1+.25*q}else if(p<.7){const q=(p-.6)/.1;a=-2.9+2.4*q;tl=.15-.55*q}else{const q=(p-.7)/.3;a=-.5-.1*q;tl=-.4+.3*q}
lArms(A,o,w,[a,-.4,.05,.35]);lwA(A.T1,0,tl,w);lLegs(A,[.25,-.3,-.1,-.15],w)});ACTpose('w_pick',(A,w,t,D,o)=>{const p=cyc(t,1.7);let a,tl;if(p<.55){const q=p/.55;a=-.5-2.2*q*q*(3-2*q);tl=-.2+.3*q}else if(p<.66){const q=(p-.55)/.11;a=-2.7+2.5*q;tl=.1-.75*q}else{const q=(p-.66)/.34;a=-.2-.3*q;tl=-.65+.45*q}
lArms(A,o,w,[a,-.35,.05,.35]);lwA(A.T1,0,tl,w);lLegs(A,[.4,-.55,.15,-.4],w);lwA(A.P0,0,D.legLen*.94,w)});ACTpose('w_hoe',(A,w,t,D,o)=>{const p=cyc(t,1.25),s=Math.sin(p*6.2832);lArms(A,o,w,[-.7+.35*s,-.6,.05,.3]);lwA(A.T1,0,-.42+.1*s,w);lLegs(A,[.35,-.4,-.05,-.2],w);lwA(A.H1,0,-.25,w)});ACTpose('w_hammer',(A,w,t,D,o)=>{const p=cyc(t,.85);const a=p<.55?-.6-1.6*(p/.55):p<.65?-2.2+1.7*((p-.55)/.1):-.5;lW(A,'ra',a,w);lW(A,'rf',-1.2,w);lW(A,'rz',-.1,w);lArms(A,o,w,SH.hold,'l');lwA(A.T1,0,-.2,w);lwA(A.H1,0,-.38,w)});ACTpose('w_stir',(A,w,t,D,o)=>{lArms(A,o,w,[-.8,-1.2,.1+Math.cos(t*3)*.1,.5+Math.sin(t*3)*.4]);lwA(A.T1,1,Math.sin(t*3)*.08,w);lwA(A.H1,0,-.3,w);lwA(A.T1,0,-.12,w)});ACTpose('w_fine',(A,w,t,D,o)=>{lArms(A,o,w,SH.fine);A.lf+=Math.sin(t*7)*.08*w;A.rf+=Math.sin(t*6+1)*.08*w;lwA(A.H1,0,-.45,w);lwA(A.T1,0,-.15,w)});ACTpose('w_sell',(A,w,t,D,o)=>{lArms(A,o,w,SH.belt,'l');lW(A,'ra',-1.2+Math.sin(t*1.6)*.4,w);lW(A,'rf',-.6,w);lW(A,'rz',-.5+Math.sin(t*1.6)*.2,w);lwA(A.H1,1,Math.sin(t*.7)*.5,w)});ACTpose('w_guard',(A,w,t,D,o)=>{lArms(A,o,w,SH.behind);lwA(A.H1,1,Math.sin(t*.35)*.6,w);lwA(A.T1,0,.05,w)});ACTpose('w_heal',(A,w,t,D,o)=>{lLegs(A,kneelL(D),w);lwA(A.P0,0,D.thigh+.06,w);lArms(A,o,w,[-1.1,-.6+Math.sin(t*2.5)*.2,.05,.3]);lwA(A.H1,0,-.5,w);lwA(A.T1,0,-.3,w)});ACTpose('w_sweep',(A,w,t,D,o)=>{lW(A,'la',-.9,w);lW(A,'lf',-.5,w);lW(A,'ra',-.6,w);lW(A,'rf',-.9,w);lwO(o,'_ly',.3,w);lwO(o,'_ry',-.3,w);lwA(A.T1,1,Math.sin(t*2.4)*.35,w);lwA(A.T1,0,-.22,w);lwA(A.H1,0,-.25,w)});ACTpose('w_jacks',(A,w,t,D,o)=>{const s=(Math.sin(t*6)+1)/2;lArms(A,o,w,[-.2-2.6*s,-.1,.35+.3*s,0]);lLegs(A,[0,-.15*(1-s),0,-.15*(1-s)],w);A.P0[0]+=Math.abs(Math.sin(t*6))*.06*w});ACTpose('w_teach',(A,w,t,D,o)=>{lW(A,'ra',-1.6,w);lW(A,'rf',-.2+Math.sin(t*1.4)*.15,w);lW(A,'rz',-.3+Math.sin(t*.7)*.25,w);lArms(A,o,w,SH.belt,'l');lwA(A.H1,1,Math.sin(t*.6)*.4,w)});const JOB_ACT={wood:'w_chop',sawyer:'w_chop',stone:'w_pick',sexton:'w_pick',farm:'w_hoe',gardener:'w_hoe',smith:'w_hammer',cook:'w_stir',alewife:'w_stir',tapster:'w_stir',miller:'w_stir',tanner:'w_fine',tailor:'w_fine',scribe:'w_fine',clerk:'w_fine',archivist:'w_fine',student:'w_fine',apprentice:'w_hammer',merchant:'w_sell',shopkeeper:'w_sell',trader:'w_sell',hostess:'w_sell',almoner:'w_sell',guard:'w_guard',constable:'w_guard',warden:'w_guard',master:'w_guard',priest:'standpray',healer:'w_heal',nursemaid:'w_heal',groom:'w_sweep',raker:'w_sweep',collector:'w_sweep',athlete:'w_jacks',teacher:'w_teach',waterbearer:'w_fine'};const LIFEA={booms:[],carry:[],n:0};function lifeBoom(x,z){if(!isFinite(x))return;LIFEA.booms.push({x,z,t:performance.now()/1000});if(LIFEA.booms.length>8)LIFEA.booms.shift()}
{const _ah=cbArrowHit;cbArrowHit=function(e,a){try{lifeBoom(e.x,e.z)}catch(_){}return _ah.apply(this,arguments)}}
{const _cr=cbReact;cbReact=function(e){try{if(e)lifeBoom(e.x,e.z)}catch(_){}return _cr.apply(this,arguments)}}
{const _dp=damagePlayer;damagePlayer=function(n,src){try{if(n>3)lifeBoom(P.x,P.z)}catch(_){}return _dp.apply(this,arguments)}}
const hsh=(a,b)=>{const x=Math.sin(a*127.1+b*311.7)*43758.5453;return x-Math.floor(x)};function pickW(L,r){let s=0;for(const k in L)s+=L[k];let u=r*s;for(const k in L){u-=L[k];if(u<=0)return k}return null}
function lifeIdlePool(e,c){const P2={look:3,cross:3,belt:2,behind:2,shift:2.4,scratch:1.2,neck:.9,stretch:1,check:.8,kick:.7,sky:.5};if(c.morning||c.night)P2.yawn=1.6;if(c.cold){P2.shiver=6;P2.rubhands=4;P2.cross+=3}if(c.hot)P2.wipe=3;if(c.elder){P2.behind+=4;P2.backache=2.5;P2.kick=0;P2.stretch=.3}
if(c.child){P2.hop=4;P2.spin=2;P2.kick=2;P2.behind=0;P2.belt=0}if(c.mood<35){P2.sigh=4;P2.facepalm=c.mood<20?2:0;P2.stretch=0}if(c.mood>75){P2.whistle=3;P2.stretch+=1.5}if(c.sick)P2.cough=6;return P2}
function lifeAct(e,o,mvf){const now=performance.now()/1000;const L=e._life||(e._life={u:null,uw:0,ut:0,ud:0,uv:0,g:null,gw:0,last:now,next:now+1+Math.random()*3,runT:0,fat:0,still:0,greetT:-99,flSeen:now,fl:null,seed:Math.random()});const dt=Math.min(.1,Math.max(0,now-L.last));L.last=now;const v=e.v||{};const sp=o.spd||0,m=Math.min(1,mvf||0),moving=m>.15||sp>.5;const age=v.age??30,mood=v.mood??60,job=v.job&&v.job.k,day=skyDay(),season=Math.floor(((Math.max(1,dayCount)-1)%32)/8);const c={age,mood,child:age<13,elder:age>=62,cold:season===3||(WX.s||0)>.2,rain:(WX.r||0)>.35,hot:season===1&&day>.4&&day<.75,night:day<.22,morning:day>.22&&day<.32,sick:(v.sick||0)>0,grief:v.grief&&dayCount-v.grief<=4,hurt:!!(e.wound||e.bleed||e.hp!=null&&e.def&&e.hp<(e.maxHp||e.def.hp||20)*.45),drunk:day<.25&&mood>50&&(v.cur==='social'||v.want==='rowdy')&&hsh(e.v.dna&&e.v.dna.uid||1,dayCount)<.4};if(sp>4.6)L.runT+=dt;else{if(L.runT>5&&!moving&&!c.child)L.fat=3+Math.random()*1.5;L.runT=Math.max(0,L.runT-dt*2)}if(L.fat>0)L.fat-=dt;L.still=moving?0:L.still+dt;let g=null;if(moving||v.load67){const uid=(e.v.dna&&e.v.dna.uid)||1;const hr=Math.floor(day*24);const load=v.load67?(v.load67.id==='log'?'logs':'box'):null;g=c.hurt?'limp':c.drunk?'drunk':load==='box'?'box':load==='sack'||load==='logs'?'shoulder':load==='buckets'?'buckets':c.rain&&!e.brawl?'rain':c.cold?'cold':c.grief?'grief':c.elder?'elder':c.child&&hsh(uid,7)<.6?'skip':L.runT>3&&sp<4?'tired':mood<30?'sad':mood>78?'happy':null;L.load=g==='box'||g==='shoulder'||g==='buckets'?load:null}else L.load=null;if(e._force&&e._force.g!==undefined){g=e._force.g;L.load=e._force.load||null}
if(g===L.g)L.gw=Math.min(1,L.gw+dt*2.5);else{L.gw-=dt*3;if(L.gw<=0){L.g=g;L.gw=0}}
let want=null,dur=0,vari=0;const lb=LIFEA.booms[LIFEA.booms.length-1];if(lb&&lb.t>L.flSeen&&Math.hypot(lb.x-e.x,lb.z-e.z)<15&&!e.brawl){L.flSeen=lb.t;if(!(typeof hasT==='function'&&hasT(e,'brave')&&Math.random()<.5)){L.fl={t:now,look:Math.atan2(-(lb.x-e.x),-(lb.z-e.z))-(e.yaw||0)}}}
if(e._force){want=e._force.u||null;dur=e._force.d||99;vari=e._force.v||0;if(e._force.walk)LIFEA.n++}
else if(L.fl&&now-L.fl.t<1){want='flinch';dur=1}
else if(o.work&&sp<1.2){want=JOB_ACT[job]||null;dur=99}
else if(o.talk){const turn=(Math.floor((now+L.seed*5)/3.4)+((e.v.dna&&e.v.dna.uid)||0))%2===0;want=turn?'speak':(mood>62&&Math.sin(now*.37+L.seed*9)>.9?'laugh':'listen');dur=99;vari=Math.floor(L.seed*3)}
else if(L.fat>0&&!moving){want='winded';dur=99}
else if(!moving&&L.greet&&now-L.greet.t<L.greet.d){want=L.greet.k;dur=L.greet.d}
else if(!moving&&c.grief&&L.still>3){want=L.still>9&&Math.sin(now*.05+L.seed*6)>.3?'mourn':'facepalm';dur=99}
else if(!moving&&job==='priest'&&v.cur!=='work'&&L.still>5&&Math.sin(now*.04+L.seed*7)>.4){want='pray';dur=99}
else if(!moving&&L.still>4&&!c.rain&&(v.cur==='social'||v.cur==='park'||v.cur==='idle'||!v.cur)&&(day>.62||day<.2)&&hsh((e.v.dna&&e.v.dna.uid)||1,dayCount)<.55){want='sit';dur=99;vari=hsh(L.seed,3)<.35?1:2}
else if(!moving&&L.still>.8){if(L.u&&ACTS[L.u]&&L.ut<L.ud&&!['flinch','speak','listen','laugh','winded','sit','mourn','pray'].includes(L.u)&&!L.u.startsWith('w_')){want=L.u;dur=L.ud;vari=L.uv}
else if(now>L.next){const pool=lifeIdlePool(e,c);want=pickW(pool,Math.random());dur=2.5+Math.random()*3.5;L.next=now+dur+1+Math.random()*3}}
if(moving&&c.sick&&Math.random()<dt*.05){want='cough';dur=1.6}
if(L.u==='cough'&&L.ut<L.ud)want='cough';if(want===L.u&&want){L.uw=Math.min(1,L.uw+dt*2.6);L.ut+=dt}else{L.uw-=dt*(L.u==='flinch'?5:3);L.ut+=dt;if(L.uw<=0){L.u=want;L.ut=0;L.ud=dur;L.uv=vari;L.uw=0}}
if(L.u==='flinch'&&L.uw<1)L.uw=Math.min(1,L.uw+dt*8);const look=L.fl&&L.u==='flinch'?L.fl.look:0;if(L.load&&L.gw>.4)LIFEA.carry.push({e,k:L.load});return{g:L.g,gw:lEase(L.gw),u:L.u,uw:lEase(L.uw),ut:L.ut,ud:L.ud||1,v:L.uv,s:L.seed*9,look}}
function lEase(x){x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
function lifeGreetTick(){const now=performance.now()/1000;for(const e of villagers()){const L=e._life;if(!L||e.brawl||e.flee||e.hidden)continue;const d=Math.hypot(e.x-P.x,e.z-P.z);if(d>4.6||d<1)continue;if(now-L.greetT<80)continue;const a=Math.atan2(-(P.x-e.x),-(P.z-e.z))-(e.yaw||0);let aa=a;while(aa>Math.PI)aa-=6.283;while(aa<-Math.PI)aa+=6.283;if(Math.abs(aa)>1.3)continue;const rel=(law.rel&&law.rel[e.v.name])||0;const age=e.v.age??30;L.greetT=now;if((e.v.mood??60)<30&&rel<20)continue;const k=rel<-20?'scoff':age<13||rel>25?'wave':(age>45&&sexOf(e)==='m')||(e.v.job&&['guard','merchant','constable'].includes(e.v.job.k))?'tip':'nod';L.greet={k,t:now,d:k==='nod'?1.2:1.8}}}
const LOADC={box:[.48,.34,.22],sack:[.72,.64,.48],logs:[.45,.3,.17],buckets:[.42,.36,.3]};{HH.on("drawProps:before",function(){try{for(const c of LIFEA.carry){const e=c.e;const yw=e.yaw||0,fx=-Math.sin(yw),fz=-Math.cos(yw),rx=Math.cos(yw),rz=-Math.sin(yw);const s=typeof HSC!=='undefined'?HSC:1;const col=LOADC[c.k]||LOADC.box;if(c.k==='box')ibAdd('cube',e.x+fx*.36,e.y+1.0*s,e.z+fz*.36,yw,.46,.32,.34,col[0],col[1],col[2],1,0,1,0);else if(c.k==='sack')ibAdd('cube',e.x+rx*.2-fx*.05,e.y+1.62*s,e.z+rz*.2-fz*.05,yw,.36,.3,.44,col[0],col[1],col[2],1,0,1,0);else if(c.k==='logs'){for(let i=0;i<3;i++)ibAdd('cube',e.x+rx*(.16+i*.07)-fx*.1,e.y+1.6*s+(i%2)*.07,e.z+rz*(.16+i*.07)-fz*.1,yw,.1,.1,1.2,col[0]*(1-i*.08),col[1]*(1-i*.08),col[2],1,0,1,0)}
else if(c.k==='buckets'){for(const sd of[-1,1])ibAdd('cube',e.x+rx*.34*sd,e.y+.5*s,e.z+rz*.34*sd,yw,.2,.24,.2,col[0],col[1],col[2],1,0,1,0)}}}catch(_){}LIFEA.carry.length=0;},{id:"drawProps@v101:9842",owner:"claude2",order:-9842,stage:"drawProps#12",direct:null})}
{HH.on("vibeTick:before",function(dt){try{LIFEA.gT=(LIFEA.gT||0)-(dt||.016);if(LIFEA.gT<=0){LIFEA.gT=.35;lifeGreetTick()}}catch(err){console.warn('life2',err)}},{id:"vibeTick@v101:9844",owner:"claude2",order:-9844,stage:"vibeTick#20",direct:null})}

/* ===================== CHARACTER PHASE 1 (v51): A NEW BODY =====================
   Grounded, semi realistic people that belong to the land.
   1. Flesh, not dolls: every joint now bends smoothly. Vertices near the elbow, knee, shoulder, hip, waist and neck
      are shared by the two bones that meet there (two bone linear blend skinning), so arms and legs bend in a
      curve instead of hinging between rigid tubes.
   2. A body shader that knows what it is drawing: skin scatters warm light into its shadows and has a soft sheen,
      cloth shows its weave and takes mud at the hem, leather and metal catch highlights, hair has strands and a
      sheen along them. Light comes from the sky above and bounces up warm from the ground, and the ground darkens
      the feet and shins (contact shadow).
   3. More anatomy: a thumb on every hand, a sloped trapezius from neck to shoulder, a seat, heels.
   4. Earthy dyes: the clothing palette is pulled toward the muted, plant and mineral dyed colours of the period,
      and skin tones are less pale and pink. */

/* ---------- the shader ---------- */
{HH.on("drawHumanMesh:before",function(dn,age,ok,eff,x,y,z,yaw,anim,mvf,t,opts,L){try{const pr=huProg();gl.useProgram(pr.p);if(pr.u.uFeet)gl.uniform1f(pr.u.uFeet,y);bodyLightU(pr,x,z,L);if(pr.u.uDirt)gl.uniform1f(pr.u.uDirt,opts&&opts.dirt!=null?opts.dirt:(L&&L.vp===mIn?0:.45))}catch(_){}},{id:"drawHumanMesh@v101:9886",owner:"lead",order:-9886,stage:"drawHumanMesh#19",direct:null})}

/* ---------- skinning weights, materials and extra anatomy for every body ---------- */
function restOrigins(D){const O=[];O[0]=[0,D.legLen,0];O[1]=[0,D.legLen+.075*D.H/1.75,0];O[2]=[0,O[1][1]+D.torso+D.neck,0];
  O[3]=[-D.shX,O[1][1]+D.torso-.035,0];O[4]=[O[3][0],O[3][1]-D.ua,0];O[5]=[D.shX,O[3][1],0];O[6]=[D.shX,O[4][1],0];
  O[7]=[-D.hipX,D.legLen-.02,0];O[8]=[O[7][0],O[7][1]-D.thigh,0];O[9]=[D.hipX,O[7][1],0];O[10]=[D.hipX,O[8][1],0];return O}
const smt=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
function jointOf(b,p,fx,D){const y=p[1];const T=D.torso,sh=D.shin-.055*D.H/1.75;
  switch(b){
    case 3:case 5:{const c=b+1;if(y<-D.ua*.68)return[c,.5*smt((-y-D.ua*.68)/(D.ua*.32))];if(y>-D.ua*.2)return[1,.42*smt((y+D.ua*.2)/(D.ua*.2+.05))];return null}
    case 4:case 6:{if(y>-D.fa*.26)return[b-1,.5*smt((y+D.fa*.26)/(D.fa*.26))];return null}
    case 7:case 9:{if(y<-D.thigh*.7)return[b+1,.5*smt((-y-D.thigh*.7)/(D.thigh*.3))];if(y>-D.thigh*.22&&fx<=0)return[0,.45*smt((y+D.thigh*.22)/(D.thigh*.22+.04))];return null}
    case 8:case 10:{if(y>-sh*.24)return[b-1,.5*smt((y+sh*.24)/(sh*.24))];return null}
    case 1:{if(fx>0)return null;if(y<T*.18)return[0,.5*smt((T*.18-y)/(T*.18+.02))];if(y>T*.97)return[2,.65*smt((y-T*.97)/(D.neck+.05))];return null}
    case 2:{if(y<0)return[1,.65*smt(-y/(D.neck+.05))];return null}
    case 0:{if(fx>0)return null;if(y>.02)return[1,.5*smt((y-.02)/(.075*D.H/1.75-.02+.001))];return null}}return null}
const cdist=(a,r,g,b)=>Math.abs(a[0]-r)+Math.abs(a[1]-g)+Math.abs(a[2]-b);
{HH.on("buildHuman:filter",function(r,dn,age,ok){try{
    /* extra anatomy built with the same helpers, then joined */
    const D=r.D;const M=HB();const out=(dn.out&&dn.out[ok])||dn.out.everyday;const skin=skinCol(dn);const top=cp8Dye(DYES[out.topC]||DYES[0],skin),bot=cp8Dye(DYES[out.botC]||DYES[1],skin),shoe=DYES[out.shoeC]||DYES[2];
    const longSkirt=['dress','gown','robe','chemise','kirtle'].includes(out.top),tunic=out.top==='tunic'||out.top==='surcoat'||out.top==='cotehardie',skirtB=out.bottom==='skirt';
    const seatC=out.bottom==='loin'?bot:longSkirt||skirtB||tunic?top:(out.bottom==='none'?skin:bot);const T=D.torso;const bare=out.shoes==='bare';
    if(!HMB.on)for(const sd of[-1,1]){/* trapezius: the slope from neck to shoulder */hEll(M,1,[sd*D.shH*.45,T*.93,.004],[D.shH*.36,.026*D.H/1.75,D.chD*.56],out.top==='bare'?skin:top,{seg:10,ring:5,mask:d=>d[1]>-.2});
      /* the seat */hEll(M,0,[sd*D.hipH*.42,-.035*D.H/1.75,D.waD*.5],[D.hipH*.5,.07*D.H/1.75,D.waD*.55],seatC,{seg:10,ring:6});
      /* thumbs and the heel of the hand */const hb=sd<0?4:6;hEll(M,hb,[-sd*D.faR*.55,-D.fa-.03*D.H/1.75,-D.faR*.55],[D.faR*.32,.032*D.H/1.75,D.faR*.32],skin,{seg:6,ring:4});
      hEll(M,hb,[0,-D.fa-.062*D.H/1.75,-.003],[D.faR*.5,.026*D.H/1.75,D.faR*.92],skin,{seg:8,ring:4});
      }
    const extra=new Float32Array(M.v);const all=new Float32Array(r.v.length+extra.length);all.set(r.v,0);all.set(extra,r.v.length);
    const n=all.length/10;const O=restOrigins(D);const hc=hairCol(dn,age??30);const acc=DYES[out.accC]||DYES[2];
    const V=new Float32Array(n*16);
    for(let i=0;i<n;i++){const s=i*10,o=i*16;for(let k=0;k<10;k++)V[o+k]=all[s+k];const ab=all[s+9];const b=Math.floor(ab+.02),fx=ab-b;const p=[all[s],all[s+1],all[s+2]];
      const j=jointOf(b,p,fx,D);let b2=b,w=0,off=[0,0,0];if(j&&j[1]>.001){b2=j[0];w=j[1];off=[O[b][0]-O[b2][0],O[b][1]-O[b2][1],O[b][2]-O[b2][2]]}
      const c=[all[s+6],all[s+7],all[s+8]];let mat=1;
      if(cdist(c,skin[0],skin[1],skin[2])<.12||cdist(c,skin[0]*.97,skin[1]*.97,skin[2]*.97)<.05||cdist(c,skin[0]*.95,skin[1]*.95,skin[2]*.95)<.05)mat=0;
      else if(cdist(c,hc[0]*.92,hc[1]*.92,hc[2]*.92)<.12||cdist(c,hc[0],hc[1],hc[2])<.1||cdist(c,hc[0]*.85,hc[1]*.85,hc[2]*.85)<.06)mat=2;
      else if(cdist(c,shoe[0],shoe[1],shoe[2])<.03||cdist(c,acc[0]*.8,acc[1]*.8,acc[2]*.8)<.03)mat=3;
      else if(cdist(c,.92,.76,.3)<.06||cdist(c,.86,.68,.28)<.06)mat=4;
      V[o+10]=b2;V[o+11]=w;V[o+12]=mat;V[o+13]=off[0];V[o+14]=off[1];V[o+15]=off[2]}
    r.v=V;r.n=n;r.stride=16}catch(err){console.warn('skin',err)}return r},{id:"buildHuman@v101:9903",owner:"lead",order:9903,stage:"buildHuman#14",direct:null})}

/* ---------- earthy dyes and less ghostly skin ---------- */
(function(){const warm=[.45,.38,.28];for(let i=0;i<DYES.length;i++){const c=DYES[i];const l=c[0]*.3+c[1]*.59+c[2]*.11;const k=i===14||i===0?.85:.7;
    DYES[i]=[0,1,2].map(j=>{const v=(l+(c[j]-l)*k)*.9;return+(v+(warm[j]-v)*.1).toFixed(3)})}
  for(let i=0;i<SKIN_RAMP.length;i++){const c=SKIN_RAMP[i];const f=i<3?.94:i<6?.97:1;SKIN_RAMP[i]=[c[0]*f,c[1]*f*.99,c[2]*f*.97]}
  try{HU.cache&&HU.cache.clear()}catch(_){}})();

/* ---------- the world around them: sun light, shade and cast shadows ---------- */
function sunCol(sy){const k=Math.max(0,Math.min(1,(sy-.06)/.45));return[1,.6+.36*k,.36+.54*k]}
function shadeAt(x,z){if(S.shadows===false||!SHD.buf||SHD.night)return 1;const R=SHD.R,N=SX*R;const ix=Math.floor(x*R),iz=Math.floor(z*R);if(ix<0||iz<0||ix>=N||iz>=N)return 1;let v=0;for(const[dx,dz]of[[0,0],[1,0],[0,1],[-1,0],[0,-1]]){const j=Math.max(0,Math.min(N-1,ix+dx))+Math.max(0,Math.min(N-1,iz+dz))*N;v+=SHD.buf[j]}return 1-Math.min(1,v/5/255*1.15)*.85}
function bodyLightU(pr,x,z,L){const inside=L&&(L.vp===mIn||L.vp===mCAS);const sd=sunDir();if(pr.u.uSunD)gl.uniform3f(pr.u.uSunD,sd[0],sd[1],sd[2]);const c=sunCol(sd[1]);if(pr.u.uSunC)gl.uniform3f(pr.u.uSunC,c[0],c[1],c[2]);
  if(pr.u.uSunUp)gl.uniform1f(pr.u.uSunUp,inside?.6:Math.max(0,Math.min(1,(sd[1]-.06)*4))*(1-(WX.r||0)*.5)*(L?Math.min(1,L.sunF*1.4+.1):1));if(pr.u.uShade)gl.uniform1f(pr.u.uShade,inside?1:shadeAt(x,z))}
/* soft cast shadows for people and horses: an oval stretched away from the sun, long at dawn and dusk */
const SSH={q:[],prog:null,buf:null};
function softShadow(x,y,z,w,h){if(SSH.q.length>=800)return;let ys=y;try{const s2=typeof surfY==='function'?surfY(x,z):null;if(s2!=null&&Math.abs(s2-y)<1.6)ys=Math.max(y,s2)}catch(_){}SSH.q.push(x,ys,z,w,h)}
function ssProg(){if(SSH.prog)return SSH.prog;SSH.prog=mkProg(`attribute vec2 aQ;uniform mat4 uVP;uniform vec3 uC;uniform vec2 uA,uB;varying vec2 vQ;void main(){vQ=aQ;vec3 p=uC+vec3(uA.x,0.,uA.y)*aQ.x+vec3(uB.x,0.,uB.y)*aQ.y;gl_Position=uVP*vec4(p,1.);}`,
  `precision mediump float;uniform float uK;varying vec2 vQ;void main(){float r=length(vQ);float a=(1.-smoothstep(.25,1.,r))*uK;gl_FragColor=vec4(0.,0.,0.,a);}`);
  SSH.buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,SSH.buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,1,1,-1,-1,1,1,-1,1]),gl.STATIC_DRAW);return SSH.prog}
function flushSoftShadows(){const Q=SSH.q;if(!Q.length)return;try{const pr=ssProg();gl.useProgram(pr.p);enableAttrs(pr.a.aQ);gl.bindBuffer(gl.ARRAY_BUFFER,SSH.buf);gl.vertexAttribPointer(pr.a.aQ,2,gl.FLOAT,false,0,0);gl.uniformMatrix4fv(pr.u.uVP,false,mVP);
    const wasB=gl.isEnabled(gl.BLEND),wasC=gl.isEnabled(gl.CULL_FACE);gl.disable(gl.CULL_FACE);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-2,-2);
    const sd=sunDir();const up=Math.max(0,Math.min(1,(sd[1]-.06)*4))*(1-(WX.r||0)*.6);const hz=Math.hypot(sd[0],sd[2])||1;const ox=-sd[0]/hz,oz=-sd[2]/hz;const k=Math.min(4.5,hz/Math.max(.12,sd[1]));
    for(let i=0;i<Q.length;i+=5){const x=Q[i],y=Q[i+1],z=Q[i+2],w=Q[i+3],h=Q[i+4];const sh=shadeAt(x,z);const len=h*k*up;
      /* the contact blob under the feet */gl.uniform3f(pr.u.uC,x,y+.03,z);gl.uniform2f(pr.u.uA,w*.85,0);gl.uniform2f(pr.u.uB,0,w*.85);gl.uniform1f(pr.u.uK,.34);gl.drawArrays(gl.TRIANGLES,0,6);
      if(len>.15&&sh>.4){gl.uniform3f(pr.u.uC,x+ox*len*.5,y+.035,z+oz*len*.5);gl.uniform2f(pr.u.uA,ox*(len*.5+w*.5),oz*(len*.5+w*.5));gl.uniform2f(pr.u.uB,-oz*w*.72,ox*w*.72);gl.uniform1f(pr.u.uK,.3*up*sh);gl.drawArrays(gl.TRIANGLES,0,6)}}
    gl.disable(gl.POLYGON_OFFSET_FILL);gl.depthMask(true);if(!wasB)gl.disable(gl.BLEND);if(wasC)gl.enable(gl.CULL_FACE)}catch(err){console.warn('ssh',err)}Q.length=0;try{restoreProgE()}catch(_){}}
{const _dr=drawRigs;drawRigs=function(){try{for(const r of rigs){if(r.wait>0)continue;const dx=r.x-camEx,dz=r.z-camEz;if(dx*dx+dz*dz>60*60)continue;softShadow(r.x,r.y,r.z,.6,1.8)}
    for(const e of ents){if(e.mount&&e.hidden&&!e.dead){const dx=e.x-camEx,dz=e.z-camEz;if(dx*dx+dz*dz<60*60)softShadow(e.x,e.y,e.z,.6,2.4)}}for(const h of WILD.list){const dx=h.x-camEx,dz=h.z-camEz;if(dx*dx+dz*dz<60*60)softShadow(h.x,h.y,h.z,.55,1.7)}
    if(myHorse){const rd=P.riding;softShadow(rd?P.x:myHorse.x,rd?P.y:myHorse.y,rd?P.z:myHorse.z,.6,rd?2.6:1.8)}flushSoftShadows()}catch(err){console.warn('rsh',err)}return _dr.apply(this,arguments)}}

/* ---------- ground light per corner, and the last of the black squares ---------- */
/* torch and fire light is stored per block; averaged over the four columns a ground corner touches, it fades
   smoothly instead of stepping in one metre squares around the camp */
function vBl(vx,vz,fb){if(vx<1||vz<1||vx>=SX||vz>=SZ)return fb;let s=0;for(const[dx,dz]of[[-1,-1],[0,-1],[-1,0],[0,0]]){const x=vx+dx,z=vz+dz;const y=terrainHeights[x+z*SX]+1;s+=inB(x,y,z)?blight[IDX(x,y,z)]/10:fb}return s*.25}
/* a few ground cells can be meshed before the world finishes settling and stay empty (the black squares).
   Once the first build has drained and things have been quiet for a moment, everything near you is rebuilt once */
(function(){let ph=0,t0=0,was=false;setInterval(()=>{try{if(!running){was=false;return}if(!was){was=true;ph=0}
  if(ph===0&&dirtyChunks.size===0){ph=1;t0=performance.now()}else if(ph===1&&dirtyChunks.size>0)ph=0;
  else if(ph===1&&performance.now()-t0>1500){ph=2;const cx=Math.floor(P.x)>>4,cz=Math.floor(P.z)>>4;for(let z=cz-5;z<=cz+5;z++)for(let x=cx-5;x<=cx+5;x++)if(x>=0&&z>=0&&x<NCX&&z<NCZ)dirtyChunks.add(x+z*NCX)}}catch(_){}},600)})();

/* ===================== CHARACTER PHASE 2 (v52): FACES =====================
   1. A sculpted skull: eyes sit in sockets under a brow ridge, cheekbones catch the light, a real nose bridge
      (straight, humped or hooked). New creator sliders: Cheekbones, Brow ridge, Eye depth, Heavy lids,
      Nose bridge, Mouth corners and Weathering.
   2. Living eyes: upper lids that blink (now and then, faster when nervous, slowly when tired), lashes that ride
      the lid, eyes that turn to look at you before the head follows, and lids that drop a little when looking down.
   3. A jaw that opens, with teeth and a dark mouth behind the lips. Lips move when people talk.
   4. Expressions from mood and situation: a resting face set by mood and the mouth corner slider, smiles,
      frowns, anger (brows pulled down and in, lips pressed), fear (brows up, eyes wide, mouth open), pain
      (squint and grimace), grief (inner brows raised), laughter, drunk heavy lids, winded open mouth, sleep,
      unconscious, and the half closed stare of the dead.
   5. Face shading: shadow in the eye sockets and under the lower lip, and age lines on foreheads and at the eyes.
   6. Better feet: a flat sole, a rounded toe and a heel instead of a pointed oval. */

/* ---------- new genes and creator sliders ---------- */
const FACE_NEW={Head:[['cheekB','Cheekbones']],Eyes:[['socket','Eye depth'],['lidHeavy','Heavy lids']],Brows:[['browRidge','Brow ridge']],Nose:[['noseBridge','Bridge']],Mouth:[['mouthCorner','Corners']],Wear:[['weather','Weathering']]};
for(const r in FACE_NEW){if(!FACE_REGIONS[r])FACE_REGIONS[r]=[];for(const q of FACE_NEW[r]){FACE_REGIONS[r].push(q);if(!FACE_KEYS.includes(q[0]))FACE_KEYS.push(q[0])}}
const g5=(dn,k)=>dn[k]??.5;
{const _rd=randomDNA;randomDNA=function(sex,o){const d=_rd.apply(this,arguments);try{const fem=sex==='f';d.browRidge=r01(fem?.3:.62,.3);d.weather=r01(.35,.4);d.lidHeavy=r01(.4,.4)}catch(_){}return d}}
{const _id=inheritDNA;inheritDNA=function(a,b,sex){const c=_id.apply(this,arguments);try{for(const r in FACE_NEW)for(const[k]of FACE_NEW[r]){const t=Math.random();c[k]=clamp(g5(a,k)*t+g5(b,k)*(1-t)+(Math.random()+Math.random()-1)*.06,0,1)}}catch(_){}return c}}

/* ---------- the skull: sockets, brow ridge, cheekbones (face surface only, not hair or hats) ---------- */
{const _hf=headFn;headFn=function(d,D,dn,k){const p=_hf(d,D,dn,k);if(k!==undefined&&Math.abs(k-1)>.001)return p;if(d[2]>-.2)return p;
  const sc=D.headH/.235;const ex=.3+g5(dn,'eyeGap')*.14,ey=.05+(g5(dn,'eyeY')-.5)*.16;const fr=Math.min(1,(-d[2]-.2)/.4);
  let dz=0,dx=0;for(const sd of[-1,1]){const ux=d[0]-sd*ex,uy=d[1]-ey;const r2=(ux*ux)/(.05)+(uy*uy)/(.035);if(r2<1)dz+=(1-r2)*(1-r2)*(.004+.007*g5(dn,'socket'))*sc;
    const cx=d[0]-sd*(ex+.12),cy=d[1]-(ey-.28);const c2=(cx*cx)/.05+(cy*cy)/.03;if(c2<1){const f=(1-c2)*(1-c2)*(.002+.007*g5(dn,'cheekB'))*sc;dz-=f;dx+=sd*f*.7}}
  const by=d[1]-(ey+.2);const b2=(by*by)/.008+(d[0]*d[0])/.32;if(b2<1){const masc=.4+.6*(D.fm||0);dz-=(1-b2)*(1-b2)*(.002+.008*g5(dn,'browRidge')*masc)*sc}
  return[p[0]+dx*fr,p[1],p[2]+dz*fr]}}

/* ---------- landmarks for a face (head bone space) ---------- */
function faceLM(dn,age){const D=bodyDims(dn,ageBucket(age));const ex=.3+dn.eyeGap*.14,ey=.05+(dn.eyeY-.5)*.16;const p=headPoint(D,dn,ex,ey,.006);const es=.72+dn.eyeSize*.22;
  const mp=headPoint(D,dn,0,-.5+(dn.mouthY-.5)*.1,.006);const mw=.021+dn.mouthW*.011;const bp=headPoint(D,dn,ex+.02,ey+.13+(dn.browY-.5)*.08,.012);
  return{eye:[Math.abs(p[0]),p[1],p[2]+.004,es],tilt:(dn.eyeTilt-.5)*.5,mouth:[mp[1],mp[2],mw,.0032+dn.lipFull*.0036],brow:[Math.abs(bp[0]),bp[1],bp[2]],headH:D.headH,elder:D.elder||0,D}}

/* ---------- extra face geometry and material tags ---------- */
const FMAT={skin:0,cloth:1,hair:2,leather:3,metal:4,lid:5,mouth:6,eyeW:7,iris:8,teeth:9,lash:10,lidLo:11};
function to16(src,mat,out){const n=src.length/10;for(let i=0;i<n;i++){const s=i*10;for(let k=0;k<10;k++)out.push(src[s+k]);out.push(Math.floor(src[s+9]+.02),0,mat,0,0,0)}}
{HH.on("buildHuman:filter",function(r,dn,age,ok){try{if(r.stride!==16)return r;const V=r.v,n=r.n;const skin=skinCol(dn);const ir=EYE_COLS[dn.eye]||EYE_COLS[0];
    const lip=mix3(skin,[.78,.36,.38],.45),lip2=sc3(lip,.92);const near=(o,c,t)=>Math.abs(V[o+6]-c[0])+Math.abs(V[o+7]-c[1])+Math.abs(V[o+8]-c[2])<(t||.006);
    for(let i=0;i<n;i++){const o=i*16;if(Math.floor(V[o+9]+.02)!==2||V[o+11]>.001)continue;
      if(near(o,[.98,.97,.95]))V[o+12]=FMAT.eyeW;else if(near(o,ir)||near(o,[.04,.03,.03])||near(o,[1,1,1]))V[o+12]=FMAT.iris;else if(near(o,[.12,.08,.07]))V[o+12]=FMAT.lash;else if(near(o,lip,.01)||near(o,lip2,.01))V[o+12]=FMAT.skin}
    /* the old pointed feet go: their vertices are folded away and new feet are built below */
    const D=r.D;const sh=D.shin-.055*D.H/1.75;if(!HMB.on)for(let i=0;i<n;i++){const o=i*16;const b=Math.floor(V[o+9]+.02);if((b===8||b===10)&&V[o+1]<-sh-.0015){V[o]=0;V[o+1]=-sh+.01;V[o+2]=0}}
    const lm=faceLM(dn,age);const out=[];const M=HB();const es=lm.eye[3];const kid=(age??30)<13;
    if(!HMH.on){for(const sd of[-1,1]){const c=[sd*lm.eye[0],lm.eye[1],lm.eye[2]];
      hEll(M,2,c,[.026*es*1.1,.019*es*1.18,.018],sc3(skin,.93),{rot:-lm.tilt*sd,seg:12,ring:7,mask:d=>d[1]>-.06})}
    to16(M.v,FMAT.lid,out);M.v.length=0;
    for(const sd of[-1,1]){const c=[sd*lm.eye[0],lm.eye[1],lm.eye[2]];hEll(M,2,c,[.026*es*1.08,.019*es*1.12,.0165],sc3(skin,.95),{rot:-lm.tilt*sd,seg:12,ring:7,mask:d=>d[1]<.06})}
    to16(M.v,FMAT.lidLo,out);M.v.length=0;
    const[my,mz,mw]=lm.mouth;hEll(M,2,[0,my-.001,mz+.003],[mw*.8,.008,.0055],[.12,.04,.04],{seg:12,ring:5});to16(M.v,FMAT.mouth,out);M.v.length=0;
    if(!kid||(age??30)>=7){hEll(M,2,[0,my+.0015,mz+.0012],[mw*.72,.005,.0042],[.86,.82,.72],{seg:10,ring:4});to16(M.v,FMAT.teeth,out);M.v.length=0}}
    /* fingers, slightly curled toward the palm */
    if(!HMB.on){const K=D.H/1.75;for(const[hb,sd]of[[4,-1],[6,1]]){const y0=-D.fa-.064*K;const L4=[.92,1,.96,.8];for(let j=0;j<4;j++){const z=(j-1.5)*D.faR*.44,L=.06*K*L4[j],fr=.0084*K*(j===3?.85:1);
        hTube(M,hb,[{y:y0,rx:fr,rz:fr,cz:z},{y:y0-L*.5,rx:fr*.95,rz:fr*.95,cx:-sd*.004*K,cz:z},{y:y0-L,rx:fr*.8,rz:fr*.82,cx:-sd*.011*K,cz:z}],()=>skin,{seg:6,capBot:true})}}
      to16(M.v,FMAT.skin,out);M.v.length=0}
    /* feet: a flat sole, rounded toes, a heel */
    const shoe=DYES[(((dn.out&&dn.out[ok])||dn.out.everyday).shoeC)]||DYES[2];const bare=(((dn.out&&dn.out[ok])||dn.out.everyday).shoes==='bare');const fc=bare?skin:shoe;const K=D.H/1.75;
    if(!HMB.on)for(const fb of[8,10]){hSph(M,fb,d=>{const toe=Math.max(0,-d[2]);const rx=.045*K*(1-.18*toe),ry=.034*K*(1-.42*toe),rz=.112*K;let y=d[1]*ry;if(y<-ry*.55)y=-ry*.55;return[d[0]*rx,-sh-.022*K+y,-.038*K+d[2]*rz]},
      d=>d[1]<-.5?sc3(fc,.62):fc,{ring:7,seg:12})}
    to16(M.v,FMAT.skin,out);
    /* feet keep the material of what they are: leather shoes or skin */
    const nf=out.length/16;
    const all=new Float32Array(V.length+out.length);all.set(V,0);all.set(out,V.length);
    for(let i=n;i<n+nf;i++){const o=i*16;const b=Math.floor(all[o+9]+.02);if((b===8||b===10))all[o+12]=bare?FMAT.skin:FMAT.leather}
    r.v=all;r.n=n+nf;r.lm=lm}catch(err){console.warn('face',err)}return r},{id:"buildHuman@v101:10001",owner:"lead",order:10001,stage:"buildHuman#14",direct:null})}

/* ---------- the shader ---------- */
/* the human shader: skin, cloth, hair, eyes and the face's live shapes on the 56-bone rig */
var huProg=function(){if(HU.prog)return HU.prog;if(HU.vtf===undefined){try{HU.vtf=gl.getParameter(gl.MAX_VERTEX_TEXTURE_IMAGE_UNITS)>0}catch(_){HU.vtf=false}}const p=mkProg(`precision highp float;attribute vec3 aPos;attribute vec3 aNor;attribute vec3 aCol;attribute float aB;attribute vec3 aJ;attribute vec3 aO;
uniform mat4 uVP;${rig97BoneSrc()}uniform vec3 uCam;uniform vec3 uSw;uniform float uFeet;
uniform float uBathWet;uniform vec4 uRot16,uRotB;uniform vec4 uF0,uF1,uEye,uEye2,uMou,uBrw,uEyeC;uniform vec4 uFaceGaze,uFaceLips,uFaceA;uniform float uBeard,uConv;uniform vec4 uX0,uX1,uX2,uXS;
${HU.vtf?'uniform highp sampler2D uXT;vec3 xmT(float u,float id){float r=floor(id/128.);float c=id-r*128.;return (texture2D(uXT,vec2((c+.5)/128.,(u*40.+r+.5)/512.)).xyz*255.-128.)/127.;}':'vec3 xmT(float u,float id){return vec3(0.);}'}
varying vec3 vC,vN,vV;varying float vD;varying vec3 vLP;varying float vBn,vM,vH,vLat,vFA,vJointFold;varying vec2 vEQ;varying vec4 vFT;
void main(){float w=aJ.y;float mc=aJ.z;float mi=floor((mc+.5)/32.);float mt=mc-mi*32.;vec3 p=aPos;float bn=floor(aB+.02);vJointFold=0.;vLat=1.;vFA=1.;vEQ=vec2(0.);vFT=vec4(1.,1.,1.,0.);
if(abs(bn-2.)<.5&&w<.001){float s=p.x<0.?-1.:1.;float my=uMou.x,mz=uMou.y,mw=uMou.z;vec2 fg=mix(uF1.zw,s<0.?uFaceGaze.xy:uFaceGaze.zw,uFaceA.w);float flid=mix(uF0.x,s<0.?uFaceA.x:uFaceA.y,uFaceA.w);
  if(mi>.5&&uXS.x>0.){float id=mi-1.;vec3 d=vec3(0.);if(uX0.x>.001)d+=uX0.x*xmT(0.,id);if(uX0.y>.001)d+=uX0.y*xmT(1.,id);if(uX0.z>.001)d+=uX0.z*xmT(2.,id);if(uX0.w>.001)d+=uX0.w*xmT(3.,id);
    if(uX1.x>.001)d+=uX1.x*xmT(4.,id);if(uX1.y>.001)d+=uX1.y*xmT(5.,id);if(uX1.z>.001)d+=uX1.z*xmT(6.,id);if(uX1.w>.001)d+=uX1.w*xmT(7.,id);
    if(uX2.x>.001)d+=uX2.x*xmT(8.,id);if(uX2.y>.001)d+=uX2.y*xmT(9.,id);if(uX2.z>.001)d+=uX2.z*xmT(10.,id);if(uX2.w>.001)d+=uX2.w*xmT(11.,id);p+=vec3(-d.x*uXS.y,d.y*uXS.z,-d.z*uXS.w)*uXS.x;}if(uFaceA.w>.5&&mt<.5&&p.z<mz+.035){float fw=exp(-((p.x/(mw*1.8))*(p.x/(mw*1.8)))-(((p.y-my)/.028)*((p.y-my)/.028)));float low=1.-smoothstep(my-.005,my+.004,p.y);p.x+=fw*(uFaceLips.x*.004+uFaceLips.y*.004*low);p.z+=fw*(mix(uFaceLips.z,uFaceLips.w,low)*.003-uFaceA.z*.003*low);}
  if(abs(mt-5.)<.5||abs(mt-10.)<.5){vec3 c=vec3(s*uEye.x,uEye.y+s*uEye2.w,uEye.z);vec3 r=vec3(.026*uEye.w*1.1,.019*uEye.w*1.18*uEye2.z,.018);vec3 q=p-c;float a=uEye2.x*s;float ca=cos(a),sa=sin(a);
    q.xy=vec2(q.x*ca-q.y*sa,q.x*sa+q.y*ca);float e=clamp(mix(uEye2.y,-1.05,flid)+uF1.y*.14-max(0.,-fg.y)*.18,-1.05,.97);
    if(abs(mt-5.)<.5){float lat=max(q.y/r.y,0.);vLat=lat;float l2=e+(1.-e)*lat;float h=sqrt(max(1.-lat*lat,.0004)),h2=sqrt(max(1.-l2*l2,0.));q.y=l2*r.y;q.xz*=h2/h;}
    else{q.y+=(e-uEye2.y)*r.y;q.z-=.003*clamp(uEye2.y-e,0.,1.);}
    q.xy=vec2(q.x*ca+q.y*sa,-q.x*sa+q.y*ca);p=c+q;}
  else if(abs(mt-11.)<.5){vec3 c=vec3(s*uEye.x,uEye.y+s*uEye2.w,uEye.z);vec3 r=vec3(.026*uEye.w*1.08,.019*uEye.w*1.12*uEye2.z,.0165);vec3 q=p-c;float a=uEye2.x*s;float ca=cos(a),sa=sin(a);q.xy=vec2(q.x*ca-q.y*sa,q.x*sa+q.y*ca);
    float e=clamp(-.72+max(uF0.z,0.)*.32+flid*.25-uF1.y*.2,-.95,.2);float lat=max(-q.y/r.y,0.);vLat=lat;float l2=-e+(1.+e)*lat;float h=sqrt(max(1.-lat*lat,.0004)),h2=sqrt(max(1.-l2*l2,0.));q.y=-l2*r.y;q.xz*=h2/h;q.xy=vec2(q.x*ca+q.y*sa,-q.x*sa+q.y*ca);p=c+q;}
  else if(abs(mt-13.)<.5){vec3 c=vec3(s*uEyeC.x,uEyeC.y,uEyeC.z);vec3 dd=normalize(p-c);vFA=mix(1.,.58,smoothstep(-.1,.75,dd.y));vec3 g=normalize(vec3(fg.x*.32,fg.y*.22,-1.));vEQ=vec2(dot(dd,g),atan(dd.y,dd.x+.0001));}
  else if(abs(mt-7.)<.5){vEQ=vec2((p.x-s*uEye.x)*s/(.026*uEye.w),(p.y-uEye.y-s*uEye2.w)/(.019*uEye.w*uEye2.z));}
  else if(abs(mt-8.)<.5){vEQ=vec2(aPos.x-s*uEye.x,aPos.y-uEye.y-s*uEye2.w)/(.0145*uEye.w);p.x+=fg.x*.0048*uEye.w-s*(uConv>0.00001?uConv:.00115);p.y+=fg.y*.0036*uEye.w;}
  else if(abs(mt-6.)<.5&&mi<.5){float sc=clamp(uF0.y*1.6,0.,1.);p.y=my-uF0.y*.01+(p.y-my)*sc;}
  else if(abs(mt-9.)<.5&&mi<.5){float sc=clamp(uF0.y*1.3,0.,.9);p.y=my+.003+(p.y-(my+.002))*sc;}
  else if(mt<.5||abs(mt-2.)<.5){if(mi<.5||uXS.x<=0.){
    if(p.y<my&&p.z<mz+.1){float k=smoothstep(my-.002,my-.014,p.y)*smoothstep(mz+.1,mz+.03,p.z)*(1.-smoothstep(mw*2.2,mw*3.6,abs(p.x)));float th=uF0.y*.27*k;vec2 rl=vec2(p.y-(my+.015),p.z-(mz+.085));
      p.y=my+.015+rl.x*cos(th)+rl.y*sin(th);p.z=mz+.085-rl.x*sin(th)+rl.y*cos(th);}
    if(p.z<mz+.035){float d=length(vec2(abs(p.x)-mw,p.y-my));float rr=mw*1.1+.008;float k=pow(max(0.,1.-d/rr),1.3);float lo=p.y<my?.6:1.;p.y+=uF0.z*.012*k*lo*(1.+s*uBrw.w*.35);p.x+=s*uF0.z*.005*k;p.z+=uF0.z*.002*k;
      float d2=length(vec2(abs(p.x)-mw*1.7,p.y-(my+.03)));float k2=((max(0.,1.-d2/.03))*(max(0.,1.-d2/.03)))*step(0.,uF0.z);p.y+=uF0.z*.003*k2;p.z-=uF0.z*.002*k2;}
    if(p.z<uBrw.z+.025&&p.y>uEye.y+.004){float d=length(vec2(abs(p.x)-uBrw.x,p.y-uBrw.y));float k=pow(max(0.,1.-d/.034),1.5);float inn=smoothstep(uBrw.x+.012,uBrw.x-.022,abs(p.x));
      p.y+=(uF0.w*.008+uF1.x*.007*inn+s*uBrw.w*.008)*k;p.x-=s*.003*inn*k*max(-uF1.x,0.);}}
    if(mt<.5){float de=length(vec2(abs(aPos.x)-uEye.x,(aPos.y-uEye.y)*1.3));vFA=1.-.3*exp(-de*de/(.0006*uEye.w*uEye.w));
      float dl=aPos.y-(my-.013);vFA*=1.-.18*exp(-dl*dl/.000025)*(1.-smoothstep(mw,mw*1.5,abs(aPos.x)))*step(aPos.z,mz+.01);
      float ax=abs(aPos.x),ay=aPos.y,dy=ay-my;vec3 tn=vec3(1.);float yn=mix(uEye.y,my,.62);
      float ck=exp(-(((ax-uEye.x-.008)*(ax-uEye.x-.008))+((ay-uEye.y+.032)*(ay-uEye.y+.032)))/.0005);tn*=mix(vec3(1.),vec3(1.04,.94,.92),ck*.4);
      float nsr=exp(-(ax*ax+((ay-yn)*(ay-yn)))/.00022)*step(aPos.z,mz);tn*=mix(vec3(1.),vec3(1.03,.95,.93),nsr*.35);
      float ue=exp(-(((ax-uEye.x)*(ax-uEye.x))+(((ay-uEye.y+.017)*1.6)*((ay-uEye.y+.017)*1.6)))/.00012);tn*=mix(vec3(1.),vec3(.9,.87,.92),ue*.45);
      tn*=1.-.42*exp(-dy*dy/.0000035)*(1.-smoothstep(mw*.75,mw*1.05,ax))*step(aPos.z,mz+.006);
      tn*=1.-.08*exp(-ax*ax/.000025)*smoothstep(my+.003,my+.007,ay)*(1.-smoothstep(my+.015,my+.02,ay));
      float bz=uBeard*smoothstep(my+.016,my+.006,ay)*smoothstep(mz+.1,mz+.05,aPos.z)*(1.-exp(-dy*dy/.00003)*step(ax,mw*1.05));tn=mix(tn,tn*vec3(.8,.82,.86),bz);
      tn*=mix(vec3(1.),vec3(1.04,.94,.92),step(uEye.x*2.1,ax)*smoothstep(.02,0.,abs(ay-uEye.y)));
      vFT=vec4(tn,nsr*.9+smoothstep(uBrw.y+.01,uBrw.y+.03,ay)*.5);}}}
/* 055zzzzzd: shade that stays where limbs meet the body, under the chin and under a skirt; laid on the corners so it never steps at a joint */
if(mt<.5){vec3 q=aPos;float o=1.;if(abs(bn-7.)<.5||abs(bn-9.)<.5)o=mix(.42,1.,smoothstep(-.04,-.36,q.y));
 else if(abs(bn-3.)<.5||abs(bn-5.)<.5)o=1.-.42*smoothstep(-.02,.035,bn<4.?q.x:-q.x)*smoothstep(-.2,-.07,q.y)*(1.-smoothstep(-.05,.0,q.y)*.6);
 else if(bn<1.5&&bn>.5)o=1.-.3*smoothstep(.09,.16,abs(q.x))*smoothstep(.1,.26,q.y)*(1.-smoothstep(.34,.42,q.y));
 else if(abs(bn-2.)<.5)o=mix(1.,.62,smoothstep(.035,-.005,q.y)*(1.-smoothstep(-.03,-.11,q.y))*smoothstep(.03,-.03,q.z));vFA*=o;}
mat4 M1=boneAt(aB);mat4 M2=boneAt(aJ.x);/* BODIES16: what is left sinks onto the bones, each part about its own bone */vec3 pA=p,pB=p+aO;if(uRotB.z>.001){float kB=uRotB.z,limb=step(2.5,bn)*step(bn,10.5),trunk=step(bn,1.5)+step(10.5,bn)*step(bn,12.5);pA.xz*=1.-kB*limb*.42;pB.xz*=1.-kB*limb*.42;pA.z*=1.-kB*trunk*.4;pB.z*=1.-kB*trunk*.4;pA.x*=1.-kB*trunk*.08;pB.x*=1.-kB*trunk*.08;}vec4 wp=M1*vec4(pA,1.);if(w>.001){wp=mix(wp,M2*vec4(pB,1.),w);if(uBathWet>.001&&mt<.5){float loss=max(0.,1.-dot(normalize(M1[1].xyz),normalize(M2[1].xyz)));vJointFold=loss*4.*w*(1.-w);vec3 ns=normalize(mix((M1*vec4(aNor,0.)).xyz,(M2*vec4(aNor,0.)).xyz,w));wp.xyz+=ns*.005*vJointFold;}}
vLP=(abs(bn-2.)<.5&&w<.001&&dot(aO,aO)>0.)?aO:aPos;vBn=bn;/* [119.4 claudeA] the photo and painted features stay on the skin they were laid on when the face is reshaped */vM=mt;float fx=aB-floor(aB+.02);wp.xyz+=uSw*fx*2.4;wp.y+=length(uSw)*fx*.5;/* ROT16: the dead swell in the bloat stage, then fall in */if(uRotB.z>.001)wp.y-=.045*uRotB.z;if(abs(uRot16.w)>.001&&bn<1.5)wp.xyz+=normalize((M1*vec4(aNor,0.)).xyz)*uRot16.w*.04;gl_Position=uVP*wp;
vec3 n1=(M1*vec4(aNor,0.)).xyz;if(w>.001)n1=mix(n1,(M2*vec4(aNor,0.)).xyz,w);vN=normalize(n1);vV=uCam-wp.xyz;vD=length(vV);vC=aCol;vH=wp.y-uFeet;}`,
`precision highp float;uniform float uAlvaro;uniform sampler2D uAlvaroBrow;uniform float uBathWet;uniform vec4 uRot16,uRotB;uniform sampler2D uPh;uniform vec4 uPhF,uPhB;uniform float uPhOn;uniform vec3 uSkyCol,uSunD,uSunC;uniform float uSkyLevel,uAmb,uSunF,uBL,uA,uDirt,uBlood,uShade,uSunUp,uAge,uHeadH;uniform vec4 uSk,uSk2,uEyeF,uMouF,uBrwF,uNL,uHL;uniform float uCI,uCF;uniform vec4 uBd0,uBd1,uRim;varying vec3 vC,vN,vV;varying float vD;varying vec3 vLP;varying float vBn,vM,vH,vLat,vFA,vJointFold;varying vec2 vEQ;varying vec4 vFT;${FOGF}${typeof BLIGHT16!=='undefined'&&BLIGHT16.folk||''}
void main(){vec3 n=normalize(vN);vec3 V=normalize(vV);vec3 Ld=length(uSunD)>.1?normalize(uSunD):normalize(vec3(.4,.8,-.45));float nl=dot(n,Ld);float key=uShade*uSunUp;
float m=floor(vM+.5);float mheye=float(abs(m-13.)<.5);float skin=float(m<.5||abs(m-5.)<.5||abs(m-11.)<.5),cloth=float(abs(m-1.)<.5||abs(m-15.)<.5),hair=float(abs(m-2.)<.5||abs(m-10.)<.5||abs(m-14.)<.5),leather=float(abs(m-3.)<.5),metal=float(abs(m-4.)<.5),eye=float(abs(m-7.)<.5||abs(m-8.)<.5||abs(m-13.)<.5);
/* The founder gets fine surface relief; material and anatomical masks keep it off NPCs and clothing. */
if(uAlvaro>.5){
 float micro=sin(vLP.x*1350.+sin(vLP.z*910.))*sin(vLP.y*1280.-vLP.z*740.);
 if(skin>.5){n=normalize(n+vec3(cos(vLP.x*1350.),sin(vLP.y*1280.),cos(vLP.z*1190.))*.012*(1.-uBathWet*.7));}
 if(hair>.5){float strand=sin(vLP.y*1200.+vLP.x*160.+sin(vLP.z*110.)*3.);n=normalize(n+vec3(strand*.025,0.,strand*.017));}
 nl=dot(n,Ld);
}
if(uAlvaro>.5&&abs(m-14.)<.5&&vLP.y<uEyeF.y+.002)discard;
float wrap=mix(.12,.42,skin);float d=clamp((nl+wrap)/(1.+wrap),0.,1.);
float s=.46+.54*d*key+.28*(1.-key)*(n.y*.5+.5);vec3 warm=mix(vec3(1.),uSunC,d*key);vec3 hemi=mix(vec3(.80,.74,.66),vec3(1.03,1.03,1.05),n.y*.5+.5);
vec3 lit=(max(uSkyCol*uSkyLevel*uSunF,vec3(.80,.88,1.)*uAmb)+vec3(1.,.74,.44)*uBL);lit=mix(lit,vec3(dot(lit,vec3(.3,.59,.11)))*vec3(1.05,.985,.93),skin*.5);
vec3 cc=vC*(1.-skin*uBathWet*.045);float g1=sin(vLP.y*640.)*sin((vLP.x+vLP.z)*610.)*.5+.5;float g2=sin(vLP.y*23.+vLP.x*17.)*sin(vLP.z*19.-vLP.y*11.)*.5+.5;cc*=1.-cloth*(.045*g1+.025*g2);
if(uAlvaro>.5&&skin>.5){
 float pores=sin(vLP.x*1390.)*sin(vLP.y*1310.)*sin(vLP.z*1220.);cc*=.99+.012*pores;
 if(abs(vBn-2.)<.5){float mouthY=uMouF.x,mouthZ=uMouF.y,mw=max(.015,uMouF.z),ax=abs(vLP.x);float lips=exp(-pow((vLP.y-mouthY)/.011,2.))*exp(-pow(ax/(mw*1.15),4.))*step(vLP.z,mouthZ+.008);
  cc*=1.-lips*.05*(.5+.5*sin(vLP.x*2100.+sin(vLP.y*600.)));
  float underEye=exp(-pow((vLP.y-(uEyeF.y-.016))/.008,2.))*exp(-pow((ax-uEyeF.x)/.025,2.))*step(vLP.z,uEyeF.z+.015);cc*=1.-underEye*.055;
  float cheekWarm=exp(-pow((ax-uEyeF.x*1.25)/.029,2.)-pow((vLP.y-(uEyeF.y-.035))/.025,2.));cc*=mix(vec3(1.),vec3(1.025,.985,.97),cheekWarm);
  float hs=uHeadH/.235,front=1.-smoothstep(-.025,.005,vLP.z);
  // A fixed right-cheek beauty mark: rest-skin coordinates keep it attached to expressions.
  vec2 mark=vec2(uEyeF.x+.015*hs,uEyeF.y-.032*hs);
  float mole=1.-smoothstep(.00065*hs,.00115*hs,length(vLP.xy-mark));
  cc=mix(cc,cc*vec3(.30,.24,.22),mole*front*.90);
  // Soft underpainting plus individual curved hairs from the digital brow study.
  float bu=(ax-(uEyeF.x-.019*hs))/(.052*hs);
  float by=uEyeF.y+.023*hs+.0045*hs*sin(clamp(bu,0.,1.)*3.14159)-.0035*hs*bu;
  vec2 browUV=vec2(bu,.5-(vLP.y-by)/(.014*hs));
  if(browUV.x>0.&&browUV.x<1.&&browUV.y>0.&&browUV.y<1.){
   vec4 paint=texture2D(uAlvaroBrow,browUV);cc=mix(cc,paint.rgb,paint.a*front*.92);
  }
 }
}
float st=sin(vLP.x*170.+vLP.z*150.+sin(vLP.y*40.)*3.)*.5+.5;cc*=1.-hair*.16*st;
if(abs(m-15.)<.5&&uCI>.5&&(gl_FrontFacing==(uCF>.5)))cc*=.42;if(skin>.5){cc*=vFT.rgb;cc*=.975+.025*sin(vLP.x*900.)*sin(vLP.y*870.)*sin(vLP.z*910.);}if(uPhOn>.001&&skin>.5&&abs(vBn-2.)<.5){vec2 fq=vec2(vLP.x/uPhF.z,(uPhF.y-vLP.y)/uPhF.z);vec2 tq=vec2((fq.x-uPhB.x)*uPhB.y,(fq.y-uPhB.z)*uPhB.w);if(tq.x>0.&&tq.x<1.&&tq.y>0.&&tq.y<1.){vec4 tp=texture2D(uPh,tq);float fw=tp.a*smoothstep(-.015,-.055,vLP.z)*uPhOn;cc*=mix(vec3(1.),tp.rgb*2.,fw);}} /* [119.4] the photo on the face */
#ifdef FOLK16
if(abs(vBn-2.)<.5&&uHr16.w>.5&&(skin>.5||abs(m-2.)<.5)){float kb=face16(cc,vLP,abs(m-2.)<.5?1.:0.,smoothstep(1.6,4.5,vD));if(kb<0.)discard;}
#endif
cc=mix(cc,cc*vec3(1.06,.9,.86),skin*(1.-d)*.55);
if(abs(m-7.)<.5){cc*=mix(1.,.58,smoothstep(.05,.95,vEQ.y));cc=mix(cc,vec3(.88,.62,.58)*max(cc.r,.5),smoothstep(.5,1.,abs(vEQ.x))*.35);}
if(mheye>.5){float a=vEQ.x;float iri=smoothstep(.905,.918,a);float pup=smoothstep(.982,.987,a);float fib=.5+.5*sin(vEQ.y*34.+a*60.);vec3 scl=vec3(.82,.78,.74)*mix(1.,.82,smoothstep(.6,.2,a));scl=mix(scl,vec3(.92,.74,.7),smoothstep(.55,.15,a)*.25);
  vec3 irc=vC*(.75+.35*fib)*mix(1.,.55,smoothstep(.96,.915,a));irc=mix(irc,irc*.32,smoothstep(.935,.909,a));cc=mix(scl,irc,iri);cc=mix(cc,vec3(.02,.015,.015),pup);}
if(abs(m-8.)<.5){float rr=length(vEQ);float fb=.5+.5*sin(atan(vEQ.y,vEQ.x+.0001)*22.+rr*9.);cc*=.84+.3*fb*smoothstep(.3,.62,rr);cc*=mix(1.,.38,smoothstep(.78,1.05,rr));cc*=mix(1.,.66,smoothstep(.2,1.,vEQ.y));}
if(abs(m-5.)<.5)cc*=mix(.45,1.,smoothstep(.0,.16,vLat));if(abs(m-11.)<.5)cc*=mix(.7,1.,smoothstep(.0,.2,vLat));
if(abs(vBn-2.)<.5&&skin>.5&&uAge>.01){float y=vLP.y/uHeadH;float fh=smoothstep(.66,.74,y)*(1.-smoothstep(.86,.94,y))*step(vLP.z,-.02);float ln=smoothstep(.55,1.,sin(vLP.y*620.+sin(vLP.x*40.)*1.5));
  float cf=step(.06,abs(vLP.x))*smoothstep(.4,.5,y)*(1.-smoothstep(.56,.64,y))*step(vLP.z,.0)*smoothstep(.55,1.,sin(atan(vLP.y-uHeadH*.52,abs(vLP.x)-.075)*24.));cc*=1.-uAge*(.08*fh*ln+.09*cf);}
if(abs(vBn-2.)<.5&&skin>.5&&abs(m-5.)>.5&&abs(m-11.)>.5){vec2 q=vec2(abs(vLP.x),vLP.y);vec2 qs=vLP.xy;float fr=step(vLP.z,.012);float ew=.026*uEyeF.w*1.1;
  float eb=uSk.x*fr*exp(-(((q.x-uEyeF.x)/(ew*.75))*((q.x-uEyeF.x)/(ew*.75))))*exp(-(((q.y-(uEyeF.y-ew*.85))/(ew*.28))*((q.y-(uEyeF.y-ew*.85))/(ew*.28))));cc*=1.-.2*eb;
  vec2 A=vec2(uNL.x+.003,uNL.y+.001),B=vec2(uMouF.z*1.15,uMouF.x-.007);vec2 ab=B-A;float tt=clamp(dot(q-A,ab)/dot(ab,ab),0.,1.);vec2 dd=q-A-ab*tt;float sl=uSk.y*fr*exp(-dot(dd,dd)/.0000028);cc*=1.-.22*sl;cc*=1.+.06*uSk.y*fr*exp(-((length(dd)-.0035)*(length(dd)-.0035))/.000003)*step(0.,dd.x);
  float bc=uSk.z*fr*exp(-(((q.x-.0055)/.0011)*((q.x-.0055)/.0011)))*smoothstep(uEyeF.y+.004,uEyeF.y+.014,q.y)*(1.-smoothstep(uBrwF.y,uBrwF.y+.012,q.y));cc*=1.-.25*bc;
  float mb=uSk2.x;vec2 M1=vec2(uEyeF.x+.014,uMouF.x+.018),M2=vec2(-.016,uMouF.x+.012),M3=vec2(.011,uMouF.w+.016),M4=vec2(-(uEyeF.x+.017),uEyeF.y-.014);
  float ml=0.;if(mod(mb,2.)>.5)ml=max(ml,smoothstep(.0021,.0011,length(qs-M1)));if(mod(floor(mb/2.),2.)>.5)ml=max(ml,smoothstep(.0019,.001,length(qs-M2)));if(mod(floor(mb/4.),2.)>.5)ml=max(ml,smoothstep(.0021,.0011,length(qs-M3)));if(mod(floor(mb/8.),2.)>.5)ml=max(ml,smoothstep(.0018,.0009,length(qs-M4)));
  cc=mix(cc,cc*vec3(.42,.3,.26),ml*fr);
  float st2=uSk.w;if(st2>.5){vec2 a2,b2;if(st2<1.5){a2=vec2(uBrwF.x-.012,uBrwF.y+.014);b2=vec2(uBrwF.x+.006,uBrwF.y-.016);}else if(st2<2.5){a2=vec2(uEyeF.x+.004,uEyeF.y-.024);b2=vec2(uEyeF.x+.024,uMouF.x+.004);}else if(st2<3.5){a2=vec2(.007,uMouF.x+.016);b2=vec2(.011,uMouF.x-.012);}else if(st2<4.5){a2=vec2(-.009,uEyeF.y-.014);b2=vec2(.009,uEyeF.y-.006);}else{a2=vec2(-.03,uBrwF.y+.035);b2=vec2(.005,uBrwF.y+.022);}
    vec2 ab2=b2-a2;float t2=clamp(dot(qs-a2,ab2)/dot(ab2,ab2),0.,1.);float d2=length(qs-a2-ab2*t2);float sc2=smoothstep(.0014,.0005,d2)*fr;cc=mix(cc,mix(cc,vec3(.93,.74,.7)*max(cc.r,.55),.6),sc2);cc*=1.-.25*smoothstep(.0022,.0014,d2)*(1.-sc2)*fr;}
  if(uHL.w>0.){float dh=length(vec3(abs(vLP.x)-abs(uHL.x),vLP.y-uHL.y,vLP.z-uHL.z));float g=smoothstep(uHL.w,uHL.w*.35,dh);cc=mix(cc,cc*vec3(1.3,1.12,.82)+vec3(.05,.03,0.),g*.55);}}
float ao=(.7+.3*smoothstep(0.,.5,vH))*vFA*(1.-skin*uBathWet*clamp(vJointFold,0.,1.)*.14);
/* BODIES16 (055zzzzzb): flesh goes in patches, face, hands and feet first, and cloth rots into holes; the edges of both are dark */if(uRotB.x+uRotB.y>.002){vec3 qb=vLP*27.+uRotB.w;float n1=sin(qb.x*1.1+sin(qb.y*.9)*1.7)*sin(qb.y*1.3+sin(qb.z*1.1)*1.5)*sin(qb.z*1.2+sin(qb.x*.8)*1.6)*.5+.5,n2=sin(qb.x*3.1+qb.y*1.7)*sin(qb.y*2.9-qb.z*2.1)*sin(qb.z*3.3+qb.x*1.3)*.5+.5,nb=n1*.68+n2*.32;
float part=abs(vBn-2.)<.5?.2:vBn>18.5?.24:vBn>2.5&&vBn<10.5?.05:-.05;float gone=uRotB.x*1.5-.3+part*step(.03,uRotB.x);if(eye>.5&&uRotB.x>.05)discard;if(skin+hair>.5){if(nb<gone)discard;cc=mix(cc,vec3(.085,.05,.035),(1.-smoothstep(gone,gone+.16,nb))*.85);}
else if(cloth+leather>.5){float ho=uRotB.y*1.15-.12;float nc=n2*.6+n1*.4;if(nc<ho)discard;cc=mix(cc,cc*vec3(.42,.36,.3),clamp(uRotB.y*1.6,0.,.75)+(1.-smoothstep(ho,ho+.1,nc))*step(.01,uRotB.y)*.25);}}
/* ROT16: decay by stage on the dead: pallor and green mottling, darkening, then leather, then bone; cloth darkens and stains */if(uRot16.x+uRot16.y+uRot16.z>.001){float gm=.5+.5*sin(vLP.x*53.+vLP.z*41.)*sin(vLP.y*47.+vLP.x*13.);vec3 s1=mix(cc,cc*vec3(.74,.84,.66)*(.85+.3*gm),uRot16.x);s1=mix(s1,vec3(.2,.17,.12)*(.75+.5*gm),uRot16.y*.85);float dz=clamp(uRot16.z,0.,1.),bz=clamp(uRot16.z-1.,0.,1.);s1=mix(s1,vec3(.4,.28,.17)*(.8+.35*gm),dz*.9);s1=mix(s1,vec3(.78,.73,.6)*(.85+.25*gm),bz*.9);cc=mix(cc,s1,skin+hair*.5);cc*=1.-(cloth+leather)*(uRot16.x*.12+uRot16.y*.35+dz*.25)*(.8+.4*gm);}float mud=smoothstep(.42,.02,vH)*uDirt*(cloth+leather*.6);cc=mix(cc,vec3(.25,.19,.13),mud*.55);float gr=clamp((uDirt-.4)/.6,0.,1.);float gn=.5+.5*sin(vLP.x*131.+vLP.y*97.)*sin(vLP.z*149.-vLP.y*71.);float gl2=.5+.5*sin(vLP.y*9.+vLP.x*3.);cc=mix(cc,cc*vec3(.58,.51,.43),gr*(.42+.22*gn+.12*gl2)*(cloth+leather+skin*.65));float hb1=sin(vLP.x*97.+vLP.y*13.)*sin(vLP.y*83.-vLP.z*29.)*sin(vLP.z*89.+vLP.x*31.);float hb2=sin(vLP.x*211.-vLP.z*57.)*sin(vLP.y*197.+vLP.x*41.)*sin(vLP.z*223.-vLP.y*17.);float hbs=hb1*.7+hb2*.45;float bfr=.2+.8*smoothstep(.06,-.08,vLP.z);float bbd=smoothstep(.55,.75,vH)*(1.-.8*smoothstep(1.27,1.36,vH));float hbm=.5+.5*sin(vLP.x*6.+vLP.y*4.3)*sin(vLP.y*5.2-vLP.z*7.+1.3)+.25*sin(vLP.x*11.-vLP.z*9.+vLP.y*3.);float bl=uBlood*bfr*bbd*smoothstep(.55-.3*uBlood,.8-.3*uBlood,hbm)*smoothstep(.5-.32*uBlood,.72-.32*uBlood,hbs);cc=mix(cc,vec3(.24,.02,.015)*(.85+.15*hb2),clamp(bl,0.,.9)*(cloth+skin+leather));
float sn=.5+.25*(sin(vLP.x*41.+vLP.y*29.)+sin(vLP.y*37.-vLP.z*43.+vLP.x*11.));if(abs(vBn-uBd0.x)<.5)cc=mix(cc,vec3(.3,.025,.02),smoothstep(1.-uBd0.y,1.12-uBd0.y,sn)*.92);if(abs(vBn-uBd1.x)<.5)cc=mix(cc,vec3(.3,.025,.02),smoothstep(1.-uBd1.y,1.12-uBd1.y,sn)*.92);
vec3 Hh=normalize(Ld+V);float sp=max(dot(n,Hh),0.);float spec=skin*pow(sp,mix(16.,58.,uBathWet))*mix(.07,.21,uBathWet)*(1.+vFT.a*2.2)+hair*pow(sp,28.)*.14*mix(1.,.55,uAlvaro)*(.5+st)+leather*pow(sp,22.)*.16+metal*pow(sp,40.)*.6+eye*pow(sp,60.)*.55;
float rim=pow(1.-max(dot(n,V),0.),2.6)*(.12+skin*.06);float back=pow(max(dot(-V,Ld),0.),3.)*((1.-max(dot(n,V),0.))*(1.-max(dot(n,V),0.)))*key*(1.-smoothstep(.25,.6,Ld.y));
vec3 col=cc*lit*(s+rim)*hemi*ao*warm+lit*(spec*step(0.,nl)*key)+cc*uSunC*back*.8*lit;
#ifdef FOLK16
if(uL116On>.5&&skin+cloth+hair+leather>.5){float o16=vFA*(1.-skin*uBathWet*clamp(vJointFold,0.,1.)*.2)*(.78+.22*smoothstep(0.,.45,vH));
 col=folk16(cc,skin>.5?pore16(n,vLP,vD):n,n,V,skin,hair,cloth+leather*.35,mix(mix(.9,.54-.07*vFT.a,skin),.5,leather),max(uBathWet,0.),o16,L116S*mix(1.,uShade,.35));}
#endif
if(uRim.w>0.){float rr=pow(1.-max(dot(n,V),0.),2.2)*max(dot(n,normalize(uRim.xyz)),0.);col+=cc*vec3(1.05,1.,.95)*rr*uRim.w;}
if(abs(m-6.)<.5)col=vC*lit*.35;if(abs(m-12.)<.5)col=vC*lit*s*.6;if(abs(m-9.)<.5)col=vC*lit*(.45+.25*d);
if(skin>.5||hair>.5){float mx=max(col.r,max(col.g,col.b));if(mx>.8){col*=(.8+(mx-.8)/(1.+(mx-.8)*3.5))/mx;}}
gl_FragColor=vec4(post(col,vD),uA);}`);
  p.uB=gl.getUniformLocation(p.p,'uB');p.uSw=gl.getUniformLocation(p.p,'uSw');HU.prog=p;return p};
HU.prog=null;

/* ---------- expressions ---------- */
const FST=new Map();const FNEU={lid:0,jaw:0,smile:0,brow:0,browIn:0,wide:0,talk:0};
function faceOf(e,o){if(e._faceF)return Object.assign({},e._faceF);const v=e.v||{};const now=performance.now()/1000;const F=o.fight;const L=e._life||{};const fs=F&&F.st;const mood=v.mood??60;
  let f={smile:(mood-55)/95,browIn:mood<30?.5:0};
  if(e._dyT!==undefined||e.corpse!==undefined||e.dead||fs==='die')f={lid:.62,jaw:.5,dead:1};
  else if(e.knT>0||fs==='ko'||e.brawl&&e.brawl.ko>0)f={lid:1,jaw:.32};
  else if(v.sleeping)f={lid:1,jaw:.08};
  else if(fs==='hit'||fs==='stagger'||fs==='wounded'||fs==='crawl'||fs==='choked'||fs==='grabbed'||e.hitT>0||e.crawl)f={lid:.55,jaw:.5,smile:-.7,brow:-.2,browIn:-.8};
  else if(e.flee||e.surr||L.u==='flinch'||e.lawPose&&(e.lawPose.st==='cower'||e.lawPose.st==='handsup'))f={wide:1,brow:1,browIn:.6,jaw:.4,smile:-.3};
  else if(fs||e.brawl||e.outlaw&&e.outlaw.st==='fight'||e.lawPose&&(e.lawPose.st==='sword'||e.lawPose.st==='aim'||e.lawPose.st==='halt'))f={browIn:-1,brow:-.15,smile:-.5,jaw:fs==='punch'?.35:.06,lid:.15};
  else if(L.u==='laugh')f={smile:1,jaw:.35+.3*Math.abs(Math.sin(now*13)),lid:.4,brow:.2};
  else if(L.u==='mourn'||L.u==='facepalm'||L.g==='grief')f={browIn:1,brow:.1,smile:-.55,lid:.28};
  else if(L.g==='drunk')f={lid:.45,smile:.35,jaw:.06};
  else if(L.u==='winded'||L.g==='tired')f={jaw:.45,lid:.3,browIn:.3};
  else if(L.u==='wave'||L.u==='tip'||L.u==='nod')f={smile:.65,brow:.3};
  else if(L.u==='scoff')f={smile:-.35,browIn:-.45,lid:.2};
  else if(L.u==='shiver'||L.g==='cold')f={lid:.22,browIn:.35,smile:-.2,jaw:.03+.02*Math.abs(Math.sin(now*30))};
  else if(L.u==='yawn')f={jaw:.9,lid:.6,brow:.3};
  else if(L.u==='sigh')f={browIn:.5,smile:-.2,lid:.2};
  else if(L.u&&L.u.startsWith('w_'))f={browIn:-.2,smile:-.05,lid:.1};
  if(e._talkT>now*1000||L.u==='speak')f.talk=1;
  let rel=0;try{rel=(law.rel&&law.rel[v.name])||0}catch(_){}
  /* where the eyes look: at you, if you are close and in front of them, otherwise small glances */
  const dx=P.x-e.x,dz=P.z-e.z,dd=Math.hypot(dx,dz);if(dd<9&&!f.dead&&!(f.lid>=1)){let a=Math.atan2(-dx,-dz)-(e.yaw||0);while(a>Math.PI)a-=6.283;while(a<-Math.PI)a+=6.283;if(Math.abs(a)<1.7){let g=0;try{const dn=e.v.dna;g=dn&&typeof GZ!=='undefined'?GZ.get(dn.uid)||0:0}catch(_){}f.lx=Math.max(-1,Math.min(1,(a-g)/.55));f.ly=Math.max(-1,Math.min(1,((P.y+1.5)-(e.y+1.6))/Math.max(1,dd)*2));if(rel>20&&dd<6&&!fs&&!e.flee)f.smile=Math.max(f.smile||0,.45+Math.min(.3,rel/200));if(rel<-25&&dd<6&&!fs)f.browIn=Math.min(f.browIn||0,-.5)}}
  return f}
{/* HH-TODO: Original call is conditional, scoped, or shares locals across before/after (v101:10138). */ const _hd=humanDraw;humanDraw=function(e,mvf,fadeA,sunF,bl){const n=HU.q.length;const r=_hd.apply(this,arguments);try{if(HU.q.length>n){const q=HU.q[HU.q.length-1];if(q&&q.e===e&&q.o)q.o.face=faceOf(e,q.o)}}catch(err){console.warn('face2',err)}return r}}
{const _ns=npcSay;npcSay=function(e,text,ms){try{if(e)e._talkT=performance.now()+Math.min(ms||3200,500+String(text).length*70)}catch(_){}return _ns.apply(this,arguments)}}
function faceUniforms(pr,dn,age,opts){const now=performance.now()/1000;let S2=FST.get(dn.uid);if(!S2){S2={c:Object.assign({},FNEU),nb:now+1+Math.random()*3,bt:-1,lx:0,ly:0,sx:0,sy:0,st:now+1,last:now};FST.set(dn.uid,S2);if(FST.size>400){const k=FST.keys().next().value;FST.delete(k)}}
  const dt=Math.min(.1,Math.max(0,now-S2.last));S2.last=now;const t=Object.assign({},FNEU,(opts&&opts.face)||{});t.smile=(t.smile||0)+(g5(dn,'mouthCorner')-.5)*.5;
  /* micro expressions: a brief brow flash, a pressed lip, a half smile */
  if(!t.dead&&!(t.lid>=1)&&!(opts&&opts.paleCapture)){if(!S2.mt||now>S2.mt){S2.mt=now+3.5+Math.random()*6;S2.mk=Math.random()<.55?null:['brow','press','smirk'][(Math.random()*3)|0];S2.m0=now}
    const mp=S2.mk?Math.sin(Math.PI*Math.min(1,(now-S2.m0)/.7)):0;if(mp>0){if(S2.mk==='brow')t.brow=(t.brow||0)+.4*mp;else if(S2.mk==='press'){t.smile-=.15*mp;t.jaw=Math.max(0,(t.jaw||0)-.05)}else t.smile+=.25*mp}}
  const c=S2.c;const k=Math.min(1,dt*7);for(const key of['lid','jaw','smile','brow','browIn','wide'])c[key]+=((t[key]||0)-c[key])*k;
  /* blinking */if(!t.dead&&!(t.lid>=1)){if(now>S2.nb&&S2.bt<0){S2.bt=0;const nerv=t.wide>0||t.browIn<-.5;S2.nb=now+(nerv?1:2.2)+Math.random()*(nerv?2:4.5);if(Math.random()<.15)S2.nb=now+.32}}
  let blink=0;if(S2.bt>=0){S2.bt+=dt;const d=t.lid>.35?.3:.15;blink=Math.sin(Math.PI*Math.min(1,S2.bt/d));if(S2.bt>=d)S2.bt=-1}
  /* glances when nobody holds their eye */if(t.lx===undefined){if(now>S2.st){S2.st=now+.8+Math.random()*2.6;S2.sx=Math.random()<.5?0:(Math.random()-.5)*1.2;S2.sy=(Math.random()-.6)*.6}t.lx=S2.sx;t.ly=S2.sy}
  S2.lx+=(t.lx-S2.lx)*Math.min(1,dt*14);S2.ly+=(t.ly-S2.ly)*Math.min(1,dt*14);
  let jaw=c.jaw;if(t.talk){const w=Math.sin(now*15.5+dn.uid)*.5+Math.sin(now*9.3+dn.uid*2)*.5;jaw=Math.max(jaw,.12+.24*Math.max(0,w))}
  const lm=(typeof faceLMd==='function'?faceLMd:faceLM)(dn,age);const lid=Math.min(1,Math.max(c.lid,blink));const eo=.64-.28*g5(dn,'lidHeavy');S2.lidO=lid;S2.jawO=Math.min(1,jaw);S2.tO=t;
  gl.uniform4f(pr.u.uF0,lid,Math.min(1,jaw),Math.max(-1,Math.min(1,c.smile)),c.brow);gl.uniform4f(pr.u.uF1,c.browIn,c.wide,S2.lx,S2.ly);
  gl.uniform4f(pr.u.uEye,lm.eye[0],lm.eye[1],lm.eye[2],lm.eye[3]);gl.uniform4f(pr.u.uEye2,lm.tilt,eo,lm.eyeV||1,lm.asym||0);gl.uniform4f(pr.u.uMou,lm.mouth[0],lm.mouth[1],lm.mouth[2],lm.mouth[3]);gl.uniform4f(pr.u.uBrw,lm.brow[0],lm.brow[1],lm.brow[2],0);
  if(pr.u.uBeard){const adult=(age??30)>=17,masc=(dn.frame??.5)>.5;gl.uniform1f(pr.u.uBeard,adult&&masc?(dn.beard==='stubble'?.45:dn.beard==='full'||dn.beard==='short'?.3:0):0)}
  if(pr.u.uAge)gl.uniform1f(pr.u.uAge,Math.min(1,Math.max(0,((age??30)-34)/40)+g5(dn,'weather')*.35-.1));if(pr.u.uHeadH)gl.uniform1f(pr.u.uHeadH,lm.headH)}
{/* HH-TODO: Original call is conditional, scoped, or shares locals across before/after (v101:10156). */ const _dhm=drawHumanMesh;drawHumanMesh=function(dn,age,ok,eff,x,y,z,yaw,anim,mvf,t,opts,L){try{const pr=huProg();gl.useProgram(pr.p);if(pr.u.uF0)faceUniforms(pr,dn,age,opts)}catch(err){console.warn('faceU',err)}
  /* bodies draw both sides: some closed shapes (the feet among them) are wound inside out and vanished when culled */
  const wasC=gl.isEnabled(gl.CULL_FACE);if(wasC)gl.disable(gl.CULL_FACE);try{return _dhm.apply(this,arguments)}finally{if(wasC)gl.enable(gl.CULL_FACE)}}}
try{HU.cache&&HU.cache.forEach(m=>{try{gl.deleteBuffer(m.buf)}catch(_){}});HU.cache&&HU.cache.clear()}catch(_){}

/* ---------- a finer mesh for people right in front of you ---------- */
HU_TIERS[3]=1.55;{const _ht=huTier;huTier=function(d2){return d2<10.5?3:_ht(d2)}}


const SCULPT={head:[['headS','Head size','c'],['headL','Head height'],['headW','Head width'],['headD','Head protrusion','c'],['forehead','Forehead']],brows:[['browShape','Brow shape','c'],['browY','Brow height'],['browW','Brow width','c'],['browRidge','Brow protrusion'],['browTilt','Brow angle'],['browThick','Brow thickness'],['browAsym','Brow symmetry','c']],eyes:[['eyeSize','Eyes size'],['eyeGap','Eyes separation'],['eyeY','Eyes height'],['socket','Eyes depth'],['lidHeavy','Eyes fold'],['eyeShape','Eyes shape','c'],['eyeTilt','Eyes tilt'],['eyeAsym','Eyes symmetry','c']],cheeks:[['cheek','Cheek bulk'],['cheekW','Cheek width','c'],['cheekY','Cheek position','c'],['cheekB','Cheekbones']],nose:[['noseY','Nose position','c'],['noseOut','Nose protrusion','c'],['noseBridge','Nose bridge'],['noseBreak','Nose break','c'],['noseLen','Nose length'],['noseW','Nose width'],['noseTipY','Tip position','c'],['noseTip','Tip protrusion'],['noseTipR','Tip shape','c'],['noseTipW','Tip width','c'],['nostTilt','Nostril tilt','c'],['nostSize','Nostril size','c']],mouth:[['bite','Mouth bite','c'],['mouthCorner','Mouth corners'],['mouthY','Mouth height'],['mouthW','Mouth width'],['mouthOut','Mouth protrusion','c'],['mouthTilt','Mouth tilt','c'],['lipUp','Upper lip','c'],['lipLo','Lower lip','c'],['lipFull','Lip fullness']],jaw:[['jawD','Jaw depth','c'],['jawY','Jaw height','c'],['jaw','Jaw width'],['jawBulk','Jaw bulk','c'],['chin','Chin height'],['chinW','Chin width','c'],['chinFwd','Chin protrusion'],['chinCleft','Chin cleft','a']],ears:[['earSize','Ear size'],['earOut','Ears protrusion','c'],['earLobe','Earlobe','c'],['earCaul','Cauliflower','a'],['earPoint','Ear point']]};const SKIN_DET=[['skinWarm','Undertone','c'],['weather','Weathering'],['eyeBags','Eye bags','a'],['smileL','Smile lines','a'],['browCrease','Brow crease','a'],['freckles','Freckles','a'],['blush','Blush']];const SC_KIND={};for(const g in SCULPT)for(const q of SCULPT[g])SC_KIND[q[0]]=q[2]||'o';for(const q of SKIN_DET)SC_KIND[q[0]]=q[2]||'o';const SC_KEYS=Object.keys(SC_KIND);for(const k of SC_KEYS)if(!FACE_KEYS.includes(k)&&k!=='freckles'&&k!=='blush')FACE_KEYS.push(k);const gC=(dn,k)=>(dn[k]??.5)-.5,gA=(dn,k)=>dn[k]??0;{const _rd=randomDNA;randomDNA=function(sex,o){const d=_rd.apply(this,arguments);try{for(const k of SC_KEYS){const kd=SC_KIND[k];if(kd==='c')d[k]=r01(.5,.17);else if(kd==='a')d[k]=Math.random()<.35?r01(.22,.2):0}
d.eyeAsym=r01(.5,.08);d.browAsym=r01(.5,.1);d.mouthTilt=r01(.5,.1);d.noseBreak=r01(.5,.1);d.moles=Math.random()<.3?1+((Math.random()*15)|0):0;d.scar=0;d.eye2=-1}catch(_){}return d}}
{const _id=inheritDNA;inheritDNA=function(a,b,sex){const c=_id.apply(this,arguments);try{for(const k of SC_KEYS){const t=Math.random();const av=a[k]??(SC_KIND[k]==='a'?0:.5),bv=b[k]??(SC_KIND[k]==='a'?0:.5);c[k]=clamp(av*t+bv*(1-t)+(Math.random()+Math.random()-1)*.05,0,1)}
c.moles=Math.random()<.5?(a.moles||0):(b.moles||0);c.scar=0;c.eye2=Math.random()<.03?((Math.random()*EYE_COLS.length)|0):-1}catch(_){}return c}}
{const _sc=skinCol;skinCol=function(dn){const c=_sc.apply(this,arguments);const w=gC(dn,'skinWarm')*2;if(!w)return c;return[clamp(c[0]*(1+.03*w),0,1),clamp(c[1]*(1+.015*w),0,1),clamp(c[2]*(1-.07*w),0,1)]}}
const BLMC=new Map();function baseLM(dn,age){const key=dn.uid+':'+dn._v+':'+ageBucket(age);let L=BLMC.get(key);if(L)return L;const lm=faceLM(dn,age);const D=lm.D;const sc=D.headH/.235;const ex=.3+dn.eyeGap*.14,ey=.05+(dn.eyeY-.5)*.16;const np=headPoint(D,dn,0,-.1,0);const nl=.017+dn.noseLen*.012,nw=.0095+dn.noseW*.008;const tip=[0,np[1]-nl*.75,np[2]-.012-dn.noseTip*.008];const nrm=v=>{const l=Math.hypot(...v);return v.map(x=>x/l)};L={D,sc,lm,e:lm.eye,ew:.026*lm.eye[3]*1.1,b:lm.brow,m:lm.mouth,n:[0,(np[1]+headPoint(D,dn,0,ey,0)[1])/2,np[2]],t:tip,a:[nw*.95,tip[1]-nw*.3,tip[2]+.008],nw,nl,er:headFn([1,.02,.08],D,dn),ch:headPoint(D,dn,0,-.93,0),j:headFn(nrm([.8,-.62,.12]),D,dn),c:headPoint(D,dn,ex+.12,ey-.28,0),fh:headPoint(D,dn,0,.55,0),ns:headPoint(D,dn,0,ey,0)};BLMC.set(key,L);if(BLMC.size>600)BLMC.delete(BLMC.keys().next().value);return L}
function sculptGenes(dn){const G={};for(const k of SC_KEYS)G[k]=SC_KIND[k]==='a'?gA(dn,k):gC(dn,k);G.socket=gC(dn,'socket');return G}
function sculptActive(G){for(const k in G)if(Math.abs(G[k])>.004)return true;return false}
function sculptP(p,G,L){const sc=L.sc;let x=p[0],y=p[1],z=p[2];const s=x<0?-1:1,ax=Math.abs(x);let dS=0,dA=0,dy=0,dz=0;const ex=Math.exp;const W=(c,rx,ry,rz)=>ex(-((ax-c[0])*(ax-c[0])/(rx*rx)+(y-c[1])*(y-c[1])/(ry*ry)+(z-c[2])*(z-c[2])/(rz*rz)));const Wc=(c,rx,ry,rz)=>ex(-(x*x/(rx*rx)+(y-c[1])*(y-c[1])/(ry*ry)+(z-c[2])*(z-c[2])/(rz*rz)));const S=sc;const wb=W(L.b,.05*S,.03*S,.045*S);if(wb>.002){dS+=G.browW*.016*S*wb;dy+=G.browShape*.012*S*wb*ex(-(ax-L.b[0])*(ax-L.b[0])/(.0004*S*S))+s*G.browAsym*.012*S*wb}
const we=W(L.e,.045*S,.05*S,.04*S);if(we>.002){dy+=(y-L.e[1])*G.eyeShape*.7*we+s*G.eyeAsym*.014*S*we;dz+=G.socket*.006*S*we;const wbg=W([L.e[0],L.e[1]-.021*S,L.e[2]],.02*S,.008*S,.03*S);dz-=G.eyeBags*.004*S*wbg}
const wc=W(L.c,.04*S,.035*S,.05*S);if(wc>.002){dS+=G.cheekW*.016*S*wc;dy+=G.cheekY*.016*S*wc}
const wn=Wc(L.n,.024*S,.042*S,.045*S);if(wn>.002){dy+=G.noseY*.02*S*wn;dz-=G.noseOut*.018*S*wn;dA+=G.noseBreak*.016*S*wn*Math.max(0,Math.min(1,(L.n[1]+.01*S-y)/(.05*S)))}
const wt=Wc(L.t,.016*S,.014*S,.02*S);if(wt>.002){dy+=G.noseTipY*.014*S*wt+(y-L.t[1])*G.noseTipR*.5*wt;dz+=(z-L.t[2])*G.noseTipR*.5*wt;dS+=ax*G.noseTipW*.8*wt}
const wa=W(L.a,.009*S,.008*S,.012*S);if(wa>.002){dS+=(ax-L.a[0])*G.nostSize*.8*wa+G.nostSize*.003*S*wa;dy+=(y-L.a[1])*G.nostSize*.6*wa+G.nostTilt*.008*S*wa}
const mw=L.m[2];const wm=Wc([0,L.m[0],L.m[1]],mw*1.6,.018*S,.035*S);if(wm>.002){dz-=G.mouthOut*.014*S*wm;dy+=x*G.mouthTilt*.35*wm;const up=y-L.m[0];const lipW=ex(-(x*x)/(mw*mw*1.1));if(up>0)dy+=G.lipUp*.007*S*wm*lipW*Math.min(1,up/(.004*S));else dy+=G.lipLo*.007*S*wm*lipW*Math.max(-1,up/(.004*S))}
const wbt=Wc([0,L.m[0]-.024*S,L.m[1]+.006*S],.045*S,.028*S,.045*S);if(wbt>.002&&y<L.m[0]+.002*S)dz-=G.bite*.012*S*wbt*Math.min(1,(L.m[0]+.002*S-y)/(.006*S));const wj=W(L.j,.05*S,.045*S,.06*S);if(wj>.002){dz+=G.jawD*.02*S*wj;dy+=G.jawY*.02*S*wj;dS+=G.jawBulk*.018*S*wj}
const wch=Wc(L.ch,.032*S,.028*S,.04*S);if(wch>.002){dS+=ax*G.chinW*.6*wch;dz+=G.chinCleft*.005*S*ex(-x*x/(.00003*S*S))*wch}
const wr=W(L.er,.022*S,.045*S,.035*S);if(wr>.002){dS+=G.earOut*.018*S*wr*Math.max(0,Math.min(1,(z-L.er[2]+.012*S)/(.03*S)));dy-=G.earLobe*.014*S*wr*Math.max(0,Math.min(1,(L.er[1]-y)/(.03*S)));dS+=G.earCaul*.006*S*wr*(.5+.5*Math.sin(y*900/S)*Math.sin(z*800/S))}
x+=s*dS+dA;y+=dy;z+=dz;if(z<0){z+=z*G.headD*.3*Math.min(1,-z/(.06*S))}
const f=1+G.headS*.16;const py=.03*S;x*=f;y=py+(y-py)*f;z*=f;return[x,y,z]}
{/* HH-TODO: Original call is conditional, scoped, or shares locals across before/after (v101:10185). */ const _bh=buildHuman;buildHuman=function(dn,age,ok){HHEAD.range=null;const r=_bh.apply(this,arguments);try{if(r.stride!==16)return r;const hr0=HHEAD.range;if(hr0)for(let i=hr0[0];i<hr0[1];i++)r.v[i*16+12]=0;if(typeof HMH!=='undefined'&&HMH.on)return r;const G=sculptGenes(dn);if(!sculptActive(G))return r;const L=baseLM(dn,age);const V=r.v,n=r.n;const h=.0018*L.sc;const near=(HU.res||1)>=.95;const e2=dn.eye2??-1;const ir2=e2>=0?EYE_COLS[e2]:null,ir=EYE_COLS[dn.eye]||EYE_COLS[0];const hr=HHEAD.range;for(let i=0;i<n;i++){const o=i*16;if(Math.floor(V[o+9]+.02)!==2)continue;if(hr&&i>=hr[0]&&i<hr[1]){V[o+12]=0;continue}const p=[V[o],V[o+1],V[o+2]];const q=sculptP(p,G,L);const d0=Math.abs(q[0]-p[0])+Math.abs(q[1]-p[1])+Math.abs(q[2]-p[2]);if(d0>1e-6){if(near){const N=[V[o+3],V[o+4],V[o+5]];const g=[0,0,0];for(let a=0;a<3;a++){const pp=p.slice(),pm=p.slice();pp[a]+=h;pm[a]-=h;const A=sculptP(pp,G,L),B=sculptP(pm,G,L);let t=0;for(let b=0;b<3;b++){const dd=((A[b]-pp[b])-(B[b]-pm[b]))/(2*h);t+=dd*N[b]}g[a]=t}const nx=N[0]-g[0],ny=N[1]-g[1],nz=N[2]-g[2];const l=Math.hypot(nx,ny,nz)||1;V[o+3]=nx/l;V[o+4]=ny/l;V[o+5]=nz/l}
V[o]=q[0];V[o+1]=q[1];V[o+2]=q[2]}
if(ir2&&p[0]>0&&V[o+12]===8&&Math.abs(V[o+6]-ir[0])+Math.abs(V[o+7]-ir[1])+Math.abs(V[o+8]-ir[2])<.006){V[o+6]=ir2[0];V[o+7]=ir2[1];V[o+8]=ir2[2]}}}catch(err){console.warn('sculpt',err)}return r}}
{buildHuman=HH.host("buildHuman",buildHuman,"buildHuman#21");
HH.on("buildHuman:filter",function(r,dn,age,ok){try{const e2=dn.eye2??-1;if(r.stride!==16||e2<0)return r;const G=sculptGenes(dn);if(sculptActive(G))return r;const ir=EYE_COLS[dn.eye]||EYE_COLS[0],ir2=EYE_COLS[e2];const V=r.v;for(let i=0;i<r.n;i++){const o=i*16;if(V[o+12]===8&&V[o]>0&&Math.floor(V[o+9]+.02)===2&&Math.abs(V[o+6]-ir[0])+Math.abs(V[o+7]-ir[1])+Math.abs(V[o+8]-ir[2])<.006){V[o+6]=ir2[0];V[o+7]=ir2[1];V[o+8]=ir2[2]}}}catch(_){}return r},{id:"buildHuman@v101:10188",owner:"lead",order:10188,stage:"buildHuman#21",direct:null})}
const DLMC=new Map();function faceLMd(dn,age){const key=dn.uid+':'+dn._v+':'+ageBucket(age);let R=DLMC.get(key);if(R)return R;const L=baseLM(dn,age);const G=sculptGenes(dn);const lm=L.lm;const eR=sculptP([lm.eye[0],lm.eye[1],lm.eye[2]],G,L),eL=sculptP([-lm.eye[0],lm.eye[1],lm.eye[2]],G,L);const m=sculptP([0,lm.mouth[0],lm.mouth[1]],G,L);const b=sculptP(lm.brow,G,L);R=Object.assign({},lm,{eye:[(eR[0]-eL[0])/2,(eR[1]+eL[1])/2,(eR[2]+eL[2])/2,lm.eye[3]],asym:(eR[1]-eL[1])/2,eyeV:1+G.eyeShape*.65,mouth:[m[1],m[2],lm.mouth[2]*(1+G.headS*.16),lm.mouth[3]],brow:b,nose:sculptP(L.t,G,L),ala:sculptP(L.a,G,L),chin:sculptP(L.ch,G,L)});DLMC.set(key,R);if(DLMC.size>600)DLMC.delete(DLMC.keys().next().value);return R}
const CHL={on:0,c:[0,0,0],r:0};{drawHumanMesh=HH.host("drawHumanMesh",drawHumanMesh,"drawHumanMesh#22");
HH.on("drawHumanMesh:before",function(dn,age,ok,eff,x,y,z,yaw,anim,mvf,t,opts,L){try{const pr=huProg();if(pr.u.uSk){gl.useProgram(pr.p);const lm=faceLMd(dn,age);gl.uniform4f(pr.u.uSk,gA(dn,'eyeBags'),gA(dn,'smileL')+Math.max(0,((age??30)-45)/60),gA(dn,'browCrease'),dn.scar||0);gl.uniform4f(pr.u.uSk2,dn.moles||0,0,0,0);gl.uniform4f(pr.u.uEyeF,lm.eye[0],lm.eye[1],lm.eye[2],lm.eye[3]);gl.uniform4f(pr.u.uMouF,lm.mouth[0],lm.mouth[1],lm.mouth[2],lm.chin[1]);gl.uniform4f(pr.u.uBrwF,lm.brow[0],lm.brow[1],lm.brow[2],0);gl.uniform4f(pr.u.uNL,lm.ala[0],lm.ala[1],lm.nose[1],lm.nose[2]);const hl=L&&L.vp===mCAS&&CHL.on;gl.uniform4f(pr.u.uHL,CHL.c[0],CHL.c[1],CHL.c[2],hl?CHL.r:0)}}catch(err){console.warn('skinU',err)}},{id:"drawHumanMesh@v101:10190",owner:"lead",order:-10190,stage:"drawHumanMesh#22",direct:null})}
const TEMPLATES=[['Balanced',{}],['Strong jaw',{jaw:.78,jawBulk:.72,chin:.56,chinW:.68,browRidge:.72,cheekB:.62,noseW:.6,lipFull:.42}],['Fine boned',{headW:.4,jaw:.3,chinW:.32,noseW:.36,noseLen:.46,eyeSize:.6,lipFull:.56,cheekB:.66,jawBulk:.35}],['Round',{headW:.7,cheek:.78,jaw:.56,chin:.4,noseTipR:.72,eyeShape:.64,cheekW:.62}],['Long',{headL:.76,headW:.4,noseLen:.7,chin:.72,jawY:.38,cheekY:.4}],['Weathered',{weather:.9,eyeBags:.7,smileL:.75,browCrease:.6,socket:.72,cheekB:.66,lidHeavy:.66}],['Hawk',{noseBridge:.88,noseOut:.72,noseTip:.36,browRidge:.72,socket:.72,eyeShape:.36,cheekB:.72,noseTipY:.36}],['Broad',{headW:.72,noseW:.76,nostSize:.72,mouthW:.7,lipFull:.72,jaw:.66,eyeGap:.62,cheekW:.62}],['Brawler',{noseBreak:.82,noseBridge:.62,earCaul:.8,browRidge:.82,jawBulk:.72,eyeBags:.4,scar:1}],['Youthful',{eyeSize:.66,cheek:.66,jaw:.36,chin:.4,noseLen:.4,noseTipR:.62,lipFull:.62,weather:0}],['Gaunt',{cheek:.18,cheekB:.82,socket:.82,jawBulk:.3,chinW:.4,eyeBags:.5,headW:.42}],['Heavy set',{cheek:.85,jawBulk:.8,headW:.72,jaw:.7,chin:.38,cheekW:.68,eyeSize:.42}]];const FEATURE_PRESETS={nose:[['Straight',{noseBridge:.4,noseTip:.5,noseTipR:.5,noseTipY:.5}],['Roman',{noseBridge:.85,noseOut:.62,noseTipY:.4}],['Button',{noseLen:.3,noseTipR:.75,noseTipY:.68,noseBridge:.2,noseOut:.4}],['Broad',{noseW:.82,nostSize:.75,noseTipW:.7,noseBridge:.3}],['Hooked',{noseBridge:.9,noseTipY:.22,noseTip:.65,noseOut:.66}],['Broken',{noseBreak:.85,noseBridge:.66,noseTipW:.6}]],eyes:[['Almond',{eyeShape:.42,eyeTilt:.6,lidHeavy:.45}],['Round',{eyeShape:.78,eyeSize:.62,lidHeavy:.3}],['Hooded',{lidHeavy:.85,eyeShape:.38,socket:.6}],['Deep set',{socket:.88,browRidge:.72,eyeSize:.45}],['Narrow',{eyeShape:.2,eyeSize:.48,lidHeavy:.6}],['Downturned',{eyeTilt:.22,lidHeavy:.62}]],mouth:[['Full',{lipFull:.82,lipUp:.62,lipLo:.68}],['Thin',{lipFull:.18,lipUp:.35,lipLo:.35}],['Wide',{mouthW:.82,lipFull:.5}],['Pout',{mouthOut:.7,lipLo:.7,lipFull:.62}],['Stern',{mouthCorner:.2,lipFull:.35,lipUp:.4}],['Smiling',{mouthCorner:.82,cheek:.6}]],jaw:[['Square',{jaw:.8,jawBulk:.7,chinW:.75,jawY:.4}],['Tapered',{jaw:.3,chinW:.3,chin:.6}],['Round',{jaw:.55,jawBulk:.6,chinW:.6,chin:.42}],['Strong chin',{chinFwd:.8,chin:.62,chinW:.6}],['Weak chin',{chinFwd:.2,chin:.4,bite:.36}],['Cleft',{chinCleft:.85,chinW:.62}]],brows:[['Straight',{browShape:.3,browTilt:.5}],['Arched',{browShape:.85,browTilt:.55}],['Heavy',{browThick:.9,browRidge:.75,browY:.38}],['Thin',{browThick:.15}],['Angry',{browTilt:.2,browY:.4,browRidge:.7}],['Soft',{browTilt:.65,browShape:.6,browThick:.4}]],ears:[['Close',{earOut:.2,earSize:.45}],['Protruding',{earOut:.88}],['Large',{earSize:.85,earLobe:.66}],['Small',{earSize:.2,earLobe:.35}],['Pointed',{earPoint:.9}],['Fighter',{earCaul:.85,earOut:.55}]]};function applyGenes(d,obj,t){t=t??1;for(const k in obj){const v=obj[k];if(typeof v!=='number')continue;if(k==='scar'||k==='moles'){if(t>=.5)d[k]=v;continue}const base=d[k]??(SC_KIND[k]==='a'?0:.5);d[k]=clamp(base+(v-base)*t,0,1)}}
function templateFace(i){const T=TEMPLATES[i]||TEMPLATES[0];const f={};for(const k of SC_KEYS)f[k]=SC_KIND[k]==='a'?0:.5;for(const k of['headW','headL','forehead','cheek','eyeSize','eyeGap','eyeTilt','eyeY','browThick','browY','browTilt','noseLen','noseW','noseTip','lipFull','mouthW','mouthY','jaw','chin','chinFwd','earSize','earPoint','cheekB','socket','lidHeavy','browRidge','noseBridge','mouthCorner'])f[k]=.5;f.earPoint=.2;f.scar=0;return Object.assign(f,T[1])}
const FC_KEYS=['headW','headL','forehead','cheek','eyeSize','eyeGap','eyeTilt','eyeY','browThick','browY','browTilt','noseLen','noseW','noseTip','lipFull','mouthW','mouthY','jaw','chin','chinFwd','earSize','earPoint',...SC_KEYS.filter(k=>!['headW','headL','forehead','cheek','eyeSize','eyeGap','eyeTilt','eyeY','browThick','browY','browTilt','noseLen','noseW','noseTip','lipFull','mouthW','mouthY','jaw','chin','chinFwd','earSize','earPoint'].includes(k)),'skin'];function faceCode(){} /* 1.10.2: replaced; the working version is at 011-phase-2c-v54-the-face-scan.js:226 */
function readFaceCode(d,code){const m=/^HH1-([0-9a-z]+)-([0-9a-z]*)$/i.exec((code||'').trim());if(!m)return false;const a=m[1].toLowerCase();if(a.length<FC_KEYS.length*2)return false;FC_KEYS.forEach((k,i)=>{d[k]=parseInt(a.substr(i*2,2),36)/1295});const e=m[2].toLowerCase();if(e.length>=5){d.eye=parseInt(e[0],36);d.eye2=parseInt(e[1],36)-1;if(d.hair)d.hair.col=parseInt(e[2],36);d.moles=parseInt(e[3],36);d.scar=parseInt(e[4],36)}return true}

/* ===================== CHARACTER LEVEL UP (v53): THE NEW CREATOR =====================
   A UFC 5 style list of sculpt rows (label, value 0 to 100, bar) beside a large studio lit preview, built
   for the DualSense first and touch second:
   - every tab is a list: Templates, Scan, Head, Brows, Eyes, Cheeks, Nose, Mouth, Jaw & chin, Ears, Skin,
     Hair, Body, Outfits, Style. Hair, outfits and colours are rows too, so the whole creator works by pad.
   - the camera frames whatever you are editing (ears turn to the side, the body tabs pull back), and the part
     a row changes glows gold on the face.
   - Sims style: tap a glowing point on the face and drag to sculpt it directly; feature presets on every tab.
   - DualSense: L1 R1 tabs, up and down rows, left and right adjust (hold to speed up), L2 R2 by ten,
     cross selects, square undo, triangle face or body, create randomizes the tab, right stick turns and
     zooms, options is done, circle twice leaves without saving. The button help sits under the list,
     never over the face. */

const CBT={tab:'templates',row:0,rows:[],rotT:null,zoom:1,zoomT:1,pitch:0,tpl:0,tpl2:1,blend:.5,refShow:'off',refA:.45,refS:.5,refY:.5,circleT:0,rep:{},prev:[],hlT:0};
const TABS_ALL=[['templates','Templates'],['scan','Scan'],['head','Head'],['brows','Brows'],['eyes','Eyes'],['cheeks','Cheeks'],['nose','Nose'],['mouth','Mouth'],['jaw','Jaw & chin'],['ears','Ears'],['skin','Skin'],['hair','Hair'],['body','Body'],['outfit','Outfits'],['style','Style']];
const FACE_TABS=['templates','scan','head','brows','eyes','cheeks','nose','mouth','jaw','ears','skin','hair'];
const CAMS={templates:{z:.95,r:.25},scan:{z:.95,r:0},head:{z:.95,r:.35},brows:{z:.62,r:.2},eyes:{z:.55,r:.15},cheeks:{z:.7,r:.45},nose:{z:.6,r:.55},mouth:{z:.6,r:.3},jaw:{z:.85,r:.75},ears:{z:.7,r:1.45},skin:{z:.8,r:.25},hair:{z:1.05,r:.6}};
function cbTabs(){return CAS.opts.limited?TABS_ALL.filter(t=>['hair','outfit','style'].includes(t[0])):TABS_ALL}
const pct=v=>Math.round((v??.5)*100);

/* ---------- rows ---------- */
function rS(k,l,reg){return{t:'s',k,l,reg,get:()=>CAS.draft[k]??(SC_KIND[k]==='a'?0:.5),set:v=>{CAS.draft[k]=v;if(k==='fat')CAS.draft.baseFat=v;if(k==='fit')CAS.draft.baseFit=v}}}
function rV(l,get,set,reg,nd){return{t:'s',l,get,set,reg,virt:1,nd}}
function rC(l,opts,get,set,reg){return{t:'c',l,o:opts,get,set,reg}}
function rW(l,cols,names,get,set,reg){return{t:'w',l,cols,names,get,set,reg}}
function rB(l,fn,reg){return{t:'b',l,fn,reg}}
const REG_OF_ROW={chin:'chin',chinW:'chin',chinFwd:'chin',chinCleft:'chin',noseTipY:'tip',noseTip:'tip',noseTipR:'tip',noseTipW:'tip',nostTilt:'ala',nostSize:'ala',bite:'mouth',eyeBags:'eyes',smileL:'smile',browCrease:'crease',jaw:'jaw',jawD:'jaw',jawY:'jaw',jawBulk:'jaw'};
function featureRows(tab,label){const d=CAS.draft;const R=[];const P=FEATURE_PRESETS[tab];
  if(P)R.push(rC('Preset',[[-1,'Choose a '+label+' preset'],...P.map((p,i)=>[i,p[0]])],()=>CBT['pre_'+tab]??-1,v=>{CBT['pre_'+tab]=v;if(v>=0)applyGenes(d,P[v][1])},tab));
  for(const q of SCULPT[tab])R.push(rS(q[0],q[1],REG_OF_ROW[q[0]]||tab));
  R.push(rB('Shuffle the '+label,()=>{const Rr=randomDNA(d.frame<.5?'f':'m');for(const q of SCULPT[tab])d[q[0]]=Rr[q[0]]},tab));
  R.push(rB('Reset the '+label,()=>{for(const q of SCULPT[tab])d[q[0]]=(q[2]==='a'?0:.5)},tab));return R}
function casRows(tab){const d=CAS.draft;const kid=(CAS.holder.age()??30)<13;const o=d.out&&d.out[CAS.cat];const names=TEMPLATES.map((t,i)=>[i,t[0]]);
  const dyes=k=>rW(k[1],DYES,DYE_NAMES,()=>o[k[0]],v=>{o[k[0]]=v;if(CAS.cat==='work')d.out.work.auto=0});
  const pick=(l,arr,nm,key)=>rC(l,arr.map(v=>[v,nm[v]||v]),()=>o[key],v=>{o[key]=v;if(CAS.cat==='work')d.out.work.auto=0});
  switch(tab){
    case'templates':return[rC('Template',names,()=>CBT.tpl,v=>{CBT.tpl=v;cbBlendApply()},'face'),rC('Blend with',names,()=>CBT.tpl2,v=>{CBT.tpl2=v;cbBlendApply()},'face'),
      rV('Blend',()=>CBT.blend,v=>{CBT.blend=v;cbBlendApply()},'face'),rB('Random face',()=>casRandTab('face'),'face'),
      rB('Mix with a random face',()=>{const Rr=randomDNA(d.frame<.5?'f':'m');for(const k of FACE_KEYS)if(Rr[k]!=null)d[k]=((d[k]??.5)+Rr[k])/2},'face'),
      rB('Copy this face as a code',()=>{const c=faceCode(d);CBT.code=c;try{navigator.clipboard&&navigator.clipboard.writeText(c)}catch(_){}toast('code','Face code copied: '+c.slice(0,24)+'...',3500)}),
      rB('Paste a face code',()=>{const c=prompt('Paste a face code',CBT.code||'');if(c&&!readFaceCode(d,c))toast('code','That is not a face code.',2500)})];
    case'scan':return[rB('Scan the front of a face',()=>window.SCAN&&SCAN.start('front')),rB('Scan the left side',()=>window.SCAN&&SCAN.start('left')),rB('Scan the right side',()=>window.SCAN&&SCAN.start('right')),
      rB(window.SCAN&&SCAN.ready()?'Match the face to the scan':'Match the face (scan the front first)',()=>window.SCAN&&SCAN.apply()),
      rC('Reference photo',[['off','Off'],['front','Front'],['left','Left side'],['right','Right side']],()=>CBT.refShow,v=>{CBT.refShow=v;if(v==='left')CBT.rotT=-1.57;else if(v==='right')CBT.rotT=1.57;else if(v==='front')CBT.rotT=0}),
      rV('Photo opacity',()=>CBT.refA,v=>CBT.refA=v,0,1),rV('Photo size',()=>CBT.refS,v=>CBT.refS=v,0,1),rV('Photo height',()=>CBT.refY,v=>CBT.refY=v,0,1)];
    case'head':return featureRows('head','head');case'brows':return featureRows('brows','brows');case'eyes':{const R=featureRows('eyes','eyes');const ec=EYE_COLS.map((c,i)=>i);
      R.splice(1,0,rW('Eye colour',EYE_COLS,EYE_NAMES,()=>d.eye,v=>d.eye=v,'eyes'),rC('Other eye',[[-1,'Same colour'],...ec.map(i=>[i,EYE_NAMES[i]])],()=>d.eye2??-1,v=>d.eye2=v,'eyes'));return R}
    case'cheeks':return featureRows('cheeks','cheeks');case'nose':return featureRows('nose','nose');case'mouth':return featureRows('mouth','mouth');case'jaw':return featureRows('jaw','jaw');case'ears':return featureRows('ears','ears');
    case'skin':return[rS('skin','Skin tone','face'),...SKIN_DET.map(q=>rS(q[0],q[1],REG_OF_ROW[q[0]]||'face')),
      rC('Moles',[[0,'None'],[1,'Cheek'],[2,'Above the lip'],[4,'Chin'],[8,'Under the eye'],[3,'Cheek and lip'],[12,'Chin and eye'],[15,'All four']],()=>d.moles||0,v=>d.moles=v,'face'),
      rC('Scar',[[0,'None'],[1,'Brow'],[2,'Cheek'],[3,'Lip'],[4,'Nose'],[5,'Forehead']],()=>d.scar||0,v=>d.scar=v,'face')];
    case'hair':{const R=[rC('Hairstyle',HAIRS.map(h=>[h,HAIR_STYLE_NAMES[h]]),()=>d.hair.style,v=>d.hair.style=v),rW('Hair colour',HAIR_COLS,HAIR_NAMES,()=>d.hair.col,v=>d.hair.col=v)];
      if(!kid)R.push(rC('Facial hair',BEARDS.map(b=>[b,BEARD_NAMES[b]]),()=>d.beard,v=>d.beard=v));return R}
    case'body':return[rC('Frame',[['m','Masculine'],['f','Feminine']],()=>d.frame>=.5?'m':'f',v=>{d.frame=v==='m'?.88:.12;if(d.frame<.5&&d.beard!=='none')d.beard='none'}),
      rC('Body type',[['-','Choose a body type'],['Slim','Slim'],['Average','Average'],['Sturdy','Sturdy'],['Strong','Strong']],()=>CBT.bt||'-',v=>{CBT.bt=v;const P2={Slim:[.25,.35,.4],Average:[.4,.4,.5],Sturdy:[.72,.45,.6],Strong:[.25,.85,.75]}[v];if(P2){d.fat=d.baseFat=P2[0];d.fit=d.baseFit=P2[1];d.shoulders=P2[2]}}),
      ...BODY_SLIDERS.map(([k,l])=>rS(k,l))];
    case'outfit':{const R=[rC('Outfit for',OUTFIT_CATS,()=>CAS.cat,v=>{CAS.cat=v}),pick('Top',TOPS,TOP_NAMES,'top'),rC('Sleeves',[['long','Long'],['short','Short']],()=>o.sleeves==='short'?'short':'long',v=>o.sleeves=v),dyes(['topC','Top colour']),
        pick('Bottom',BOTTOMS,BOT_NAMES,'bottom'),dyes(['botC','Bottom colour']),pick('Shoes',SHOES,SHOE_NAMES,'shoes'),dyes(['shoeC','Shoe colour']),pick('Headwear',HATS,HAT_NAMES,'head'),dyes(['headC','Headwear colour']),
        ...['belt','apron','cloak'].map(k=>rC(k[0].toUpperCase()+k.slice(1),[[false,'Off'],[true,'On']],()=>!!o[k],v=>o[k]=v)),dyes(['accC','Belt, apron and cloak colour']),
        rB('Copy this outfit to all',()=>{for(const[k]of OUTFIT_CATS)if(k!=='sleep'&&k!==CAS.cat)d.out[k]=Object.assign({},o)})];
      if(CAS.cat==='work')R.push(rC('Dress for my job',[[0,'Off'],[1,'On']],()=>o.auto?1:0,v=>o.auto=v));return R}
    case'style':{const R=[rC('Walk',Object.keys(WALKS).map(w=>[w,WALK_NAMES[w]||w]),()=>d.walk,v=>d.walk=v),rB(CAS.walk?'Stop the walk preview':'Preview the walk',()=>{CAS.walk=!CAS.walk})];
      if(!CAS.opts.limited)R.push(rB('Name: '+(CAS.name||''),()=>{const n=prompt('Name',CAS.name||'');if(n!=null)CAS.name=n.replace(/[<>"]/g,'').trim().slice(0,16)}));return R}}
  return[]}
function cbBlendApply(){const d=CAS.draft;const A=templateFace(CBT.tpl),B=templateFace(CBT.tpl2);for(const k in A){if(typeof A[k]!=='number')continue;d[k]=k==='scar'?(CBT.blend<.5?A[k]:B[k]):A[k]+((B[k]??A[k])-A[k])*CBT.blend}}
{const _rt=casRandTab;casRandTab=function(t){const tab=t==='face'?'face':t;if(['head','brows','eyes','cheeks','nose','mouth','jaw','ears'].includes(t)){const d=CAS.draft;const R=randomDNA(d.frame<.5?'f':'m');for(const q of SCULPT[t])d[q[0]]=R[q[0]];return}
  if(t==='templates'){return _rt('face')}if(t==='skin'){const d=CAS.draft;const R=randomDNA(d.frame<.5?'f':'m');for(const q of SKIN_DET)d[q[0]]=R[q[0]];d.skin=R.skin;d.eye=R.eye;d.moles=R.moles;return}return _rt(tab)}}

/* ---------- the panel ---------- */
function casPanel(){const el=$('#cas');el.classList.add('v53');const T=cbTabs();if(!T.some(t=>t[0]===CBT.tab))CBT.tab=T[0][0];CAS.tab=CBT.tab;CBT.rows=casRows(CBT.tab);if(CBT.row>=CBT.rows.length)CBT.row=Math.max(0,CBT.rows.length-1);
  const pad=document.body.classList.contains('pad');
  el.innerHTML=`<div class="casview"><div class="casfocus">${casChip('Face',CAS.focus==='face','data-focus="face"')}${casChip('Body',CAS.focus!=='face','data-focus="body"')}${casChip('&#8634;',false,'data-spin="-1"')}${casChip('&#8635;',false,'data-spin="1"')}${casChip('&#8853;',false,'data-zoom="-1"')}${casChip('&#8854;',false,'data-zoom="1"')}</div>
    <img id="casRef" alt=""><div id="casDots"></div>${CAS.opts.intro?'<div class="casintro">'+(/* v118.2 claudeA: the new person's origin */ (()=>{try{const o=String(P118.heirOrigin||'');return o.startsWith('nasi')?'Create your Afro-Keilan heir':o.startsWith('main')?'Create your person of the boats':o==='keilan'?'Create your Keilan heir':'Create your settler'}catch(_){return 'Create your settler'}})())+'</div>':''}</div>
   <div class="caspanel"><div class="castabs">${pad?'<i class="gl">L1</i>':''}${T.map(([k,l])=>`<button class="${CBT.tab===k?'on':''}" data-tab="${k}">${l}</button>`).join('')}${pad?'<i class="gl">R1</i>':''}</div>
   <div class="casbody">${CBT.rows.map((r,i)=>cbRowHTML(r,i)).join('')}</div>
   <div class="cashelp">${pad?cbHelp():'Tap a gold point on the face and drag it to sculpt. Drag elsewhere to turn.'}</div>
   <div class="casfoot"><button data-rand="tab"> Tab</button><button data-rand="all"> All</button><button data-undo="1">&#8630; Undo</button><button data-cancel="1">Cancel</button><button class="pri" data-done="1">Done</button></div></div>`;
  cbSel(CBT.row,true);cbCam()}
function cbRowHTML(r,i){const v=r.get?r.get():null;
  if(r.t==='s')return`<div class="sr" data-r="${i}"><span class="sl">${r.l}</span><b>${pct(v)}</b><input type="range" min="0" max="100" value="${pct(v)}" data-r="${i}"></div>`;
  if(r.t==='c'){const o=r.o.find(q=>q[0]===v)||r.o[0];return`<div class="sr ch" data-r="${i}"><span class="sl">${r.l}</span><button data-dec="${i}">&#9664;</button><em>${o?o[1]:''}</em><button data-inc="${i}">&#9654;</button></div>`}
  if(r.t==='w')return`<div class="sr sw" data-r="${i}"><span class="sl">${r.l}<small>${r.names[v]||''}</small></span><div class="sws">${r.cols.map((c,j)=>`<button class="swb${j===v?' on':''}" data-sw="${i}" data-j="${j}" style="background:rgb(${c.map(x=>Math.round(x*255)).join(',')})"></button>`).join('')}</div></div>`;
  return`<div class="sr bt" data-r="${i}"><button data-btn="${i}">${r.l}</button></div>`}
function cbHelp(){const g=i=>`<i class="gl">${typeof bn==='function'?bn(i):i}</i>`;return`${g(12)}${g(13)} Choose  ${g(14)}${g(15)} Adjust  ${g(6)}${g(7)} By 10  ${g(0)} Select  ${g(2)} Undo  ${g(3)} Face or body  ${g(8)} Shuffle tab  <i class="gl">R</i> Turn and zoom  ${g(9)} Done`}
function cbSel(i,quiet){CBT.row=Math.max(0,Math.min(CBT.rows.length-1,i));const el=$('#cas');if(!el)return;el.querySelectorAll('.sr.sel').forEach(x=>x.classList.remove('sel'));const r=el.querySelector(`.sr[data-r="${CBT.row}"]`);
  if(r){r.classList.add('sel');if(!quiet||document.body.classList.contains('pad'))r.scrollIntoView({block:'nearest'})}const row=CBT.rows[CBT.row];cbHighlight(row&&row.reg);CBT.hlT=performance.now()}
function cbRefresh(i){const el=$('#cas');const r=CBT.rows[i];if(!el||!r)return;const node=el.querySelector(`.sr[data-r="${i}"]`);if(!node)return;const tmp=document.createElement('div');tmp.innerHTML=cbRowHTML(r,i);const nn=tmp.firstChild;if(i===CBT.row)nn.classList.add('sel');node.replaceWith(nn)}
function cbChange(i,fn){const r=CBT.rows[i];if(!r)return;if(r.nd||r.l==='Reference photo'){fn(r);cbRefresh(i);return}casPush();fn(r);casDirty();if(r.t==='b'||r.t==='c'&&(r.reg===CBT.tab||r.l==='Template'||r.l==='Blend with'||r.l==='Outfit for'||r.l==='Frame'||r.l==='Body type'||r.l==='Preset')||r.l==='Hairstyle'){const sc=$('.casbody');const top=sc?sc.scrollTop:0;casPanel();const s2=$('.casbody');if(s2)s2.scrollTop=top}else{cbRefresh(i);if(r.l==='Blend')cbRefreshAll()}}
function cbRefreshAll(){for(let i=0;i<CBT.rows.length;i++)cbRefresh(i)}
function cbStep(i,dir,mult){const r=CBT.rows[i];if(!r)return;if(r.t==='s'){cbChange(i,r=>{const v=Math.round(r.get()*100)+dir*(mult||1);r.set(Math.max(0,Math.min(100,v))/100)});try{sfx.ui&&mult>=10&&sfx.ui()}catch(_){}}
  else if(r.t==='c'){const k=r.o.findIndex(q=>q[0]===r.get());const n=(k+dir+r.o.length)%r.o.length;cbChange(i,r=>r.set(r.o[n][0]));try{sfx.ui&&sfx.ui()}catch(_){}}
  else if(r.t==='w'){const n=((r.get()??0)+dir+r.cols.length)%r.cols.length;cbChange(i,r=>r.set(n));try{sfx.ui&&sfx.ui()}catch(_){}}}
function cbPress(i){const r=CBT.rows[i];if(!r)return;try{sfx.ui&&sfx.ui()}catch(_){}if(r.t==='b'){casPush();r.fn();casDirty();const sc=$('.casbody');const top=sc?sc.scrollTop:0;casPanel();const s2=$('.casbody');if(s2)s2.scrollTop=top}else if(r.t==='c'||r.t==='w')cbStep(i,1)}
function cbTab(k){CBT.tab=k;CAS.tab=k;CBT.row=0;const c=CAMS[k];if(c){CAS.focus='face';CBT.zoomT=c.z;CBT.rotT=c.r}else{CAS.focus='body';CBT.zoomT=1;CBT.rotT=k==='body'?.35:.2}casPanel();const t=$('.castabs button.on');t&&t.scrollIntoView({inline:'center',block:'nearest'})}
function cbCam(){}
/* events */
function casEvents(el){
  el.addEventListener('input',ev=>{const t=ev.target;if(t.type==='range'&&t.dataset.r!=null){const i=+t.dataset.r;const r=CBT.rows[i];if(!r)return;if(r.nd){r.set(+t.value/100);const b0=t.parentNode.querySelector('b');if(b0)b0.textContent=t.value;return}if(!CAS.sliding){casPush();CAS.sliding=true}r.set(+t.value/100);casDirty();const b=t.parentNode.querySelector('b');if(b)b.textContent=t.value;if(r.l==='Blend')for(let j=0;j<CBT.rows.length;j++)if(j!==i)cbRefresh(j);if(i!==CBT.row)cbSel(i,true);else cbHighlight(r.reg),CBT.hlT=performance.now()}});
  el.addEventListener('change',()=>{CAS.sliding=false});
  el.addEventListener('pointerdown',ev=>{const v=ev.target.closest('.casview');if(v&&!ev.target.closest('button'))cbViewDown(ev);const sr=ev.target.closest('.sr');if(sr&&!ev.target.closest('input'))cbSel(+sr.dataset.r,true)},true);
  el.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b||!CAS.on)return;ev.preventDefault();ev.stopPropagation();const x=b.dataset;
    if(x.tab){cbTab(x.tab);return}if(x.focus){CAS.focus=x.focus;CBT.zoomT=x.focus==='face'?(CAMS[CBT.tab]||{z:.9}).z:1;casPanel();return}if(x.spin){CBT.rotT=(CBT.rotT??CAS.rot)+(+x.spin)*.6;return}if(x.zoom){CBT.zoomT=Math.max(.35,Math.min(1.6,CBT.zoomT+(+x.zoom)*.15));return}
    if(x.dec!=null){cbSel(+x.dec,true);cbStep(+x.dec,-1);return}if(x.inc!=null){cbSel(+x.inc,true);cbStep(+x.inc,1);return}
    if(x.sw!=null){const i=+x.sw;cbSel(i,true);cbChange(i,r=>r.set(+x.j));return}if(x.btn!=null){cbSel(+x.btn,true);cbPress(+x.btn);return}
    if(x.undo){const u=CAS.undo.pop();if(u){const d=CAS.draft;const uid=d.uid,v=d._v;CAS.draft=u;CAS.draft.uid=uid;CAS.draft._v=v;casDirty();casPanel()}return}
    if(x.cancel){casClose(false);return}if(x.done){casClose(true);return}
    if(x.rand){casPush();casRandTab(x.rand==='all'?'all':(FACE_TABS.includes(CBT.tab)&&!SCULPT[CBT.tab]&&CBT.tab!=='skin'&&CBT.tab!=='hair'?'face':CBT.tab));casDirty();casPanel()}},true)}

/* ---------- highlight and touch sculpting on the face ---------- */
const REG_DRAG={brows:['browW','browY',1],eyes:['eyeGap','eyeY',1],cheeks:['cheekW','cheekY',1],nose:['noseW','noseY',1],tip:['noseTipW','noseTipY',1],mouth:['mouthW','mouthY',1],jaw:['jaw','jawY',1],chin:['chinW','chin',-1],ears:['earOut','earSize',1],head:['headW','headL',1]};
const REG_TAB={brows:'brows',eyes:'eyes',cheeks:'cheeks',nose:'nose',tip:'nose',ala:'nose',mouth:'mouth',jaw:'jaw',chin:'jaw',ears:'ears',head:'head'};
function regPoint(reg){const d=CAS.draft;const age=CAS.holder.age();let lm,L,G;try{lm=faceLMd(d,age);L=baseLM(d,age);G=sculptGenes(d)}catch(_){return null}const S=L.sc;const sp=p=>sculptP(p,G,L);
  switch(reg){case'brows':return[...lm.brow,.034*S];case'eyes':return[...lm.eye.slice(0,3),.03*S];case'cheeks':return[...sp(L.c),.035*S];case'nose':return[...sp(L.n),.03*S];case'tip':return[...sp(L.t),.018*S];case'ala':return[...sp(L.a),.012*S];
    case'mouth':return[0,lm.mouth[0],lm.mouth[1],.028*S];case'jaw':return[...sp(L.j),.045*S];case'chin':return[...sp(L.ch),.03*S];case'ears':return[...sp(L.er),.04*S];case'smile':{const a=sp(L.a);return[a[0]+.008*S,(a[1]+lm.mouth[0])/2,a[2]+.006*S,.022*S]}
    case'crease':return[0,(lm.eye[1]+lm.brow[1])/2,lm.brow[2],.016*S];case'head':return[0,L.D.headH*.55,0,.0001]}return null}
function cbHighlight(reg){const p=reg&&reg!=='face'&&reg!=='head'?regPoint(reg):null;if(p){CHL.on=1;CHL.c=[p[0],p[1],p[2]];CHL.r=p[3]}else CHL.on=0}
function cbProject(p){const M=CBT.headM;if(!M||!CBT.vp)return null;const w=[M[0]*p[0]+M[4]*p[1]+M[8]*p[2]+M[12],M[1]*p[0]+M[5]*p[1]+M[9]*p[2]+M[13],M[2]*p[0]+M[6]*p[1]+M[10]*p[2]+M[14]];const m=mCAS;
  const cw=m[3]*w[0]+m[7]*w[1]+m[11]*w[2]+m[15];if(cw<=.01)return null;const cx=(m[0]*w[0]+m[4]*w[1]+m[8]*w[2]+m[12])/cw,cy=(m[1]*w[0]+m[5]*w[1]+m[9]*w[2]+m[13])/cw;const V=CBT.vp;return[V.x+(cx*.5+.5)*V.w,V.y+(.5-cy*.5)*V.h]}
function cbDots(){const box=$('#casDots');if(!box)return;let h='';if(CAS.focus==='face'&&(FACE_TABS.includes(CBT.tab)||CBT.tab==='quick')&&CBT.tab!=='scan'){for(const reg of['brows','eyes','cheeks','nose','tip','mouth','jaw','chin','ears']){ /* [119.4] sculpt the face by its dots from the Quick tab too, as in The Sims */const p=regPoint(reg);if(!p)continue;
      const pts=['brows','eyes','cheeks','jaw','ears'].includes(reg)?[[p[0],p[1],p[2]],[-p[0],p[1],p[2]]]:[[p[0],p[1],p[2]]];for(const q of pts){const s=cbProject(q);if(s)h+=`<b class="${REG_TAB[reg]===CBT.tab?'on':''}" data-reg="${reg}" data-side="${q[0]<0?-1:1}" style="left:${s[0]|0}px;top:${s[1]|0}px"></b>`}}}
  if(box._h!==h){box._h=h;box.innerHTML=h}}
function cbViewDown(ev){const pts=CBT.pts||(CBT.pts=new Map());pts.set(ev.pointerId,[ev.clientX,ev.clientY]);ev.preventDefault();
  const dot=ev.target.closest&&ev.target.closest('#casDots b');if(dot&&pts.size===1){const reg=dot.dataset.reg;const tab=REG_TAB[reg];if(tab&&tab!==CBT.tab&&FACE_TABS.includes(CBT.tab))cbTab(tab);const rd=REG_DRAG[reg];
    if(rd){casPush();CBT.drag={mode:'sculpt',reg,x:ev.clientX,y:ev.clientY,a:CAS.draft[rd[0]]??.5,b:CAS.draft[rd[1]]??.5,c:CAS.draft[(typeof XS4_DEPTH!=='undefined'&&XS4_DEPTH[reg])||'headD']??.5,side:+dot.dataset.side||1};cbHighlight(reg);return}}
  if(pts.size===2){const P2=[...pts.values()];CBT.drag={mode:'pinch',d:Math.hypot(P2[0][0]-P2[1][0],P2[0][1]-P2[1][1]),z:CBT.zoomT};return}
  CBT.drag={mode:'turn',x:ev.clientX,y:ev.clientY,rot:CAS.rot,p:CBT.pitch}}
addEventListener('pointermove',ev=>{if(!CAS.on||!CBT.drag)return;const pts=CBT.pts;if(pts&&pts.has(ev.pointerId))pts.set(ev.pointerId,[ev.clientX,ev.clientY]);const D2=CBT.drag;
  if(D2.mode==='turn'){CBT.rotT=null;CAS.rot=D2.rot+(ev.clientX-D2.x)*.012;CBT.pitch=Math.max(-.5,Math.min(.5,D2.p+(ev.clientY-D2.y)*.004))}
  else if(D2.mode==='pinch'&&pts&&pts.size>=2){const P2=[...pts.values()];const d=Math.hypot(P2[0][0]-P2[1][0],P2[0][1]-P2[1][1]);CBT.zoomT=Math.max(.35,Math.min(1.6,D2.z*D2.d/Math.max(20,d)))}
  else if(D2.mode==='sculpt'){const rd=REG_DRAG[D2.reg];const V=CBT.vp||{h:400};const k=1.6/V.h;const dx=(ev.clientX-D2.x)*k*D2.side*(Math.cos(CAS.rot)>=0?1:-1),dy=-(ev.clientY-D2.y)*k*rd[2];
    const prof=typeof XS4_DEPTH!=='undefined'&&Math.abs(Math.sin(CAS.rot))>.7;if(prof){const dk=XS4_DEPTH[D2.reg];if(dk)CAS.draft[dk]=clamp(D2.c+(ev.clientX-D2.x)*k*xs4Fwd(),0,1)}else CAS.draft[rd[0]]=clamp(D2.a+dx,0,1);CAS.draft[rd[1]]=clamp(D2.b+dy,0,1);casDirty(); /* [119.4] from the side, a sideways drag moves the feature out or in */if(performance.now()-(CBT.rfT||0)>120){CBT.rfT=performance.now();cbRefreshAll()}}});
addEventListener('pointerup',ev=>{if(CBT.pts)CBT.pts.delete(ev.pointerId);if(CBT.drag&&CBT.drag.mode==='sculpt')cbRefreshAll();if(!CBT.pts||!CBT.pts.size)CBT.drag=null});
addEventListener('pointercancel',ev=>{if(CBT.pts)CBT.pts.delete(ev.pointerId);CBT.drag=null});
addEventListener('wheel',ev=>{if(!CAS.on||!ev.target.closest||!ev.target.closest('.casview'))return;CBT.zoomT=Math.max(.35,Math.min(1.6,CBT.zoomT*(ev.deltaY>0?1.08:.93)))},{passive:true});

/* ---------- the studio ---------- */
const CSTU={prog:null};
function cbStudioProg(){if(CSTU.prog)return CSTU.prog;CSTU.prog=mkProg(`attribute vec2 aQ;varying vec2 vU;void main(){vU=aQ;gl_Position=vec4(aQ,.999,1.);}`,
  `precision mediump float;varying vec2 vU;void main(){float v=vU.y*.5+.5;vec3 top=vec3(.36,.33,.3),bot=vec3(.13,.115,.105);vec3 c=mix(bot,top,smoothstep(.0,1.,v));float g=exp(-dot(vU*vec2(.9,1.2),vU*vec2(.9,1.2))*1.1);c+=vec3(.09,.075,.06)*g;c*=1.-.35*smoothstep(.6,1.5,length(vU));gl_FragColor=vec4(c,1.);}`);return CSTU.prog}
{const _bl=bodyLightU;bodyLightU=function(pr,x,z,L){/* v105 claudeB: uRim is a back light only ?charlab sets; ?charlab also fixes key and fill, so the look is judged the same at any game hour */if(pr.u.uRim)gl.uniform4f(pr.u.uRim,0,0,0,0);if(L&&L.lab){const k=L.lab.key,r=L.lab.rim;if(pr.u.uSunD)gl.uniform3f(pr.u.uSunD,k[0],k[1],k[2]);if(pr.u.uSunC)gl.uniform3f(pr.u.uSunC,1,.9,.76);if(pr.u.uSunUp)gl.uniform1f(pr.u.uSunUp,1);if(pr.u.uShade)gl.uniform1f(pr.u.uShade,1);if(pr.u.uRim)gl.uniform4f(pr.u.uRim,r[0],r[1],r[2],r[3]);return}if(!(L&&L.vp===mCAS)){const r=_bl.apply(this,arguments);light106(pr,x,z,L);/* v106 claudeA: warm key and sky rim in play */return r}const cy=Math.PI+CAS.rot;const cx=Math.sin(cy),cz=Math.cos(cy),rx=Math.cos(cy),rz=-Math.sin(cy);
  const k=[cx*.72-rx*.62,.62,cz*.72-rz*.62];const l=Math.hypot(...k);if(pr.u.uSunD)gl.uniform3f(pr.u.uSunD,k[0]/l,k[1]/l,k[2]/l);if(pr.u.uSunC)gl.uniform3f(pr.u.uSunC,1,.93,.84);if(pr.u.uSunUp)gl.uniform1f(pr.u.uSunUp,1);if(pr.u.uShade)gl.uniform1f(pr.u.uShade,1)}}
function renderCAS(){const W=cv.width,H=cv.height;const dpr=W/Math.max(1,innerWidth);const view=$('#cas .casview');const R=view?view.getBoundingClientRect():{left:0,top:0,width:innerWidth*.5,height:innerHeight};
  const vx=Math.round(R.left*dpr),vw=Math.max(1,Math.round(R.width*dpr)),vh=Math.max(1,Math.round(R.height*dpr)),vy=Math.round(H-(R.top+R.height)*dpr);CBT.vp={x:R.left,y:R.top,w:R.width,h:R.height};
  gl.viewport(0,0,W,H);gl.clearColor(.08,.07,.065,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.viewport(vx,vy,vw,vh);gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);
  try{const sp=cbStudioProg();gl.useProgram(sp.p);enableAttrs(sp.a.aQ);gl.bindBuffer(gl.ARRAY_BUFFER,quadBuf);gl.vertexAttribPointer(sp.a.aQ,2,gl.FLOAT,false,0,0);gl.drawArrays(gl.TRIANGLES,0,6)}catch(err){console.warn('studio',err)}
  gl.enable(gl.DEPTH_TEST);gl.depthMask(true);
  const d=CAS.draft,age=CAS.holder.age();const D=bodyDims(d,age);const now=performance.now()/1000;const dt=Math.min(.05,now-(CAS.t||now));CAS.t=now;if(CAS.walk)CAS.anim+=dt*4.2;
  if(CBT.rotT!=null){let dd=CBT.rotT-CAS.rot;while(dd>Math.PI)dd-=6.283;while(dd<-Math.PI)dd+=6.283;CAS.rot+=dd*Math.min(1,dt*5);if(Math.abs(dd)<.002)CBT.rotT=null}CBT.zoom+=(CBT.zoomT-CBT.zoom)*Math.min(1,dt*6);
  const face=CAS.focus==='face';const headY=D.legLen+.075*D.H/1.75+D.torso+D.neck+D.headH*.5;const ty=face?headY:D.H*.52;const base=face?.85*(D.headH/.235)+.1:Math.max(1.9,D.H*1.7);const dist=base*CBT.zoom;
  const cy=Math.PI+CAS.rot;const pitch=(face?-.02:-.08)+CBT.pitch*.6;camEx=Math.sin(cy)*dist*Math.cos(pitch);camEz=Math.cos(cy)*dist*Math.cos(pitch);camEy=ty-Math.sin(pitch)*dist+(face?0:.12);
  persp(mCASP,(face?28:34)*Math.PI/180,vw/vh,.03,60);viewM(mCASV,camEx,camEy,camEz,cy,pitch);mmul(mCAS,mCASP,mCASV);
  gl.useProgram(progE.p);enableAttrs(progE.a.aPos,progE.a.aNor);gl.bindBuffer(gl.ARRAY_BUFFER,crownBuf);gl.vertexAttribPointer(progE.a.aPos,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(progE.a.aNor,3,gl.FLOAT,false,24,12);
  gl.uniformMatrix4fv(progE.u.uVP,false,mCAS);gl.uniform3f(progE.u.uCam,camEx,camEy,camEz);gl.uniform3fv(progE.u.uSkyCol,[1,.96,.9]);gl.uniform1f(progE.u.uSkyLevel,.7);gl.uniform1f(progE.u.uAmb,.4);gl.uniform1f(progE.u.uSunF,1);gl.uniform1f(progE.u.uBL,0);gl.uniform1f(progE.u.uEmit,0);setFogU(progE,200,400,[.2,.18,.16]);
  setTRS(tA,0,-.03,0,0,.7,.03,.7);gl.uniformMatrix4fv(progE.u.uModel,false,tA);gl.uniform4f(progE.u.uColor,.3,.27,.24,1);if(foliageVisibility64(tA[12],tA[13],tA[14],tA[0],tA[5],tA[10])>.5)gl.drawArrays(gl.TRIANGLES,0,crownV.length/6);
  const ok=CBT.tab==='outfit'?CAS.cat:'everyday';
  drawHumanMesh(d,age,ok,null,0,0,0,0,CAS.anim,CAS.walk?1:0,now,{wave:CAS.opts.intro&&now%9<1.6,face:{smile:.08,lx:0,ly:0}},{vp:mCAS,sc:[1,.96,.9],lvl:.82,amb:.42,sunF:1,bl:0,fogNear:200,fogFar:400,fogCol:[.2,.18,.16],a:1});
  try{CBT.headM=Float32Array.from(HU.bones.subarray(32,48))}catch(_){}restoreProgE();gl.viewport(0,0,W,H);
  /* the highlight fades when you stop editing; dots and the reference photo follow the camera */
  if(CHL.on&&performance.now()-CBT.hlT>2600&&!(CBT.drag&&CBT.drag.mode==='sculpt'))CHL.on=0;
  try{cbDots();cbRef()}catch(_){}}
function cbRef(){const img=$('#casRef');if(!img)return;const src=CBT.refShow!=='off'&&window.SCAN&&SCAN.photo(CBT.refShow);if(!src){img.style.display='none';return}if(img._src!==src){img._src=src;img.src=src}
  const p=cbProject([0,(CBT.headM?0:0)+bodyDims(CAS.draft,CAS.holder.age()).headH*.5,0]);const V=CBT.vp;img.style.display='block';img.style.opacity=CBT.refA;const h=V.h*(.4+CBT.refS*1.2);img.style.height=h+'px';
  img.style.left=((p?p[0]:V.x+V.w/2)-V.x)+'px';img.style.top=((p?p[1]:V.y+V.h/2)-V.y+(CBT.refY-.5)*V.h*.6)+'px'}
{const _oc=openCAS;openCAS=function(h,o){CBT.row=0;CBT.tab=(o&&o.limited)?'hair':'templates';CBT.rotT=.25;CBT.zoomT=.95;CBT.zoom=.95;CBT.pitch=0;const r=_oc.apply(this,arguments);CAS.focus='face';casPanel();return r}}
{const _cc=casClose;casClose=function(ok){CHL.on=0;return _cc.apply(this,arguments)}}

/* ---------- the DualSense in the creator ---------- */
function casPad(dt){const g=padGet();if(!g)return false;const B=g.buttons.map(b=>b.pressed||b.value>.5),A=g.axes;const P0=CBT.prev;const pr=i=>B[i]&&!P0[i];CBT.prev=B;PAD.prev=B;if(B.some(x=>x)&&!document.body.classList.contains('pad')){document.body.classList.add('pad');casPanel()}
  if(window.SCAN&&SCAN.on){SCAN.pad(B,P0,A,dt);return true}
  const dz2=v=>Math.abs(v)<.22?0:v;const lx=dz2(A[0]||0),ly=dz2(A[1]||0),rx=dz2(A[2]||0),ry=dz2(A[3]||0);
  const rep=(key,on,first,next)=>{const R=CBT.rep;if(!on){R[key]=0;return 0}if(!R[key]){R[key]={t:first,n:1};return 1}R[key].t-=dt;if(R[key].t<=0){R[key].t=next;R[key].n++;return R[key].n}return 0};
  const T=cbTabs().map(t=>t[0]);const ti=T.indexOf(CBT.tab);if(pr(4))cbTab(T[(ti-1+T.length)%T.length]);if(pr(5))cbTab(T[(ti+1)%T.length]);
  const up=B[12]||ly<-.55,dn=B[13]||ly>.55;let n;if((n=rep('up',up&&!dn,.32,.09)))cbSel(CBT.row-1);if((n=rep('dn',dn&&!up,.32,.09)))cbSel(CBT.row+1);
  const left=B[14]||lx<-.55,right=B[15]||lx>.55;const row=CBT.rows[CBT.row];const fast=row&&row.t==='s';
  if((n=rep('lt',left&&!right,fast?.28:.35,fast?.045:.2)))cbStep(CBT.row,-1,fast?(n>20?3:n>8?2:1):1);if((n=rep('rt',right&&!left,fast?.28:.35,fast?.045:.2)))cbStep(CBT.row,1,fast?(n>20?3:n>8?2:1):1);
  if(pr(6))cbStep(CBT.row,-1,10);if(pr(7))cbStep(CBT.row,1,10);
  if(pr(0))cbPress(CBT.row);
  if(pr(2)){const u=CAS.undo.pop();if(u){const d=CAS.draft;const uid=d.uid,v=d._v;CAS.draft=u;CAS.draft.uid=uid;CAS.draft._v=v;casDirty();casPanel();toast('undo','Undone',900)}}
  if(pr(3)){CAS.focus=CAS.focus==='face'?'body':'face';CBT.zoomT=CAS.focus==='face'?(CAMS[CBT.tab]||{z:.9}).z:1;casPanel()}
  if(pr(8)){casPush();casRandTab(SCULPT[CBT.tab]||CBT.tab==='skin'||CBT.tab==='templates'?CBT.tab:CBT.tab==='hair'||CBT.tab==='body'||CBT.tab==='outfit'||CBT.tab==='style'?CBT.tab:'face');casDirty();casPanel()}
  if(pr(11)){CBT.rotT=(CAMS[CBT.tab]||{r:.2}).r;CBT.zoomT=(CAMS[CBT.tab]||{z:1}).z;CBT.pitch=0}
  if(rx){CBT.rotT=null;CAS.rot+=rx*dt*2.4}if(ry)CBT.zoomT=Math.max(.35,Math.min(1.6,CBT.zoomT*(1+ry*dt*1.4)));
  if(pr(9)){casClose(true);return true}
  if(pr(1)){const now=performance.now();if(now-CBT.circleT<2200){casClose(false)}else{CBT.circleT=now;toast('cas','Press '+(typeof bn==='function'?bn(1):'Circle')+' again to leave without saving.',2200)}}
  return true}
{/* HH-TODO: Early return before original call (gate or replacement result) (v101:10381). */ const _pt=padTick;padTick=function(dt){if(CAS.on){try{if(casPad(dt))return}catch(err){console.warn('caspad',err)}}return _pt.apply(this,arguments)}}

/* ---------- styles ---------- */
{const st=document.createElement('style');st.textContent=`
body.casOn #padHints{display:none!important}
#cas.v53{flex-direction:row!important;background:transparent}
#cas.v53 .caspanel{order:0;width:44%!important;flex:0 0 44%!important;border:0!important;background:rgba(18,15,13,.94)!important;color:#efe6d8!important;font-family:inherit}
#cas.v53 .casview{order:1;flex:1!important}
@media (orientation:portrait){#cas.v53{flex-direction:column!important}#cas.v53 .casview{order:0;flex:0 0 46%!important}#cas.v53 .caspanel{order:1;width:100%!important;flex:1 1 auto!important}}
#cas.v53 .castabs{background:rgba(0,0,0,.35)!important;padding:.35rem .4rem!important;gap:.25rem;align-items:center;scrollbar-width:none}
#cas.v53 .castabs button{background:transparent!important;color:#cdbfa8!important;border:1.5px solid rgba(255,255,255,.15)!important;border-radius:.45rem!important;padding:.22rem .55rem!important;font-size:.72rem!important;letter-spacing:.04em;text-transform:uppercase}
#cas.v53 .castabs button.on{background:#b4382f!important;color:#fff!important;border-color:#e06a5c!important}
#cas.v53 .gl{display:inline-block;min-width:1.5em;padding:0 .3em;border-radius:.35em;background:#efe6d8;color:#1a1512;font-style:normal;font-weight:900;font-size:.68rem;text-align:center;margin:0 .15em}
#cas.v53 .casbody{padding:.25rem .35rem!important}
#cas.v53 .sr{display:grid;grid-template-columns:minmax(7.2rem,42%) 2.2rem 1fr;align-items:center;gap:.35rem;min-height:1.85rem;padding:.12rem .45rem;margin:.1rem 0;border-radius:.35rem;background:rgba(255,255,255,.045);border:1.5px solid transparent;font-size:.72rem;font-weight:800;letter-spacing:.04em;text-transform:uppercase}
#cas.v53 .sr.sel{border-color:#d9493c;background:rgba(217,73,60,.14)}
#cas.v53 .sr b{text-align:right;font-variant-numeric:tabular-nums;color:#fff}
#cas.v53 .sr input[type=range]{width:100%;accent-color:#e9e2d6;height:1.2rem}
#cas.v53 .sr.ch{grid-template-columns:minmax(7.2rem,42%) 1.8rem 1fr 1.8rem}
#cas.v53 .sr.ch em{font-style:normal;text-align:center;text-transform:none;letter-spacing:0;font-weight:700;color:#fff;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
#cas.v53 .sr.ch button{background:rgba(255,255,255,.08);border:0;color:#f2b8ae;border-radius:.3rem;height:1.5rem;font-size:.7rem}
#cas.v53 .sr.sw{grid-template-columns:minmax(7.2rem,42%) 1fr}#cas.v53 .sr.sw small{display:block;text-transform:none;letter-spacing:0;font-weight:600;opacity:.7}
#cas.v53 .sws{display:flex;flex-wrap:wrap;gap:.22rem}#cas.v53 .swb{width:1.35rem;height:1.35rem;border-radius:50%;border:2px solid rgba(255,255,255,.18)}#cas.v53 .swb.on{border-color:#fff;box-shadow:0 0 0 2px #d9493c}
#cas.v53 .sr.bt{display:block;padding:.15rem}#cas.v53 .sr.bt button{width:100%;background:rgba(255,255,255,.08);border:0;color:#efe6d8;border-radius:.35rem;padding:.35rem;font-weight:800;font-size:.72rem;letter-spacing:.04em;text-transform:uppercase}
#cas.v53 .cashelp{padding:.3rem .5rem;font-size:.66rem;line-height:1.7;color:#bfb2a0;border-top:1px solid rgba(255,255,255,.08);flex:0 0 auto}
#cas.v53 .casfoot{border-top:1px solid rgba(255,255,255,.08)!important;padding:.3rem!important}#cas.v53 .casfoot button{background:rgba(255,255,255,.08)!important;border:0!important;color:#efe6d8!important;font-size:.7rem!important;padding:.35rem .2rem!important;border-radius:.4rem!important}
#cas.v53 .casfoot button.pri{background:#3f8f4a!important;color:#fff!important}
#cas.v53 .casfocus{z-index:3}#cas.v53 .casfocus .cchip{background:rgba(0,0,0,.45);color:#efe6d8;border:1.5px solid rgba(255,255,255,.25);font-size:.72rem;padding:.2rem .5rem}#cas.v53 .casfocus .cchip.on{background:#b4382f;border-color:#e06a5c}
#casRef{position:absolute;transform:translate(-50%,-50%);pointer-events:none;display:none;z-index:1;max-width:none}
#casDots{position:absolute;inset:0;pointer-events:none;z-index:2}#casDots b{position:fixed;width:18px;height:18px;margin:-9px 0 0 -9px;border-radius:50%;border:2px solid rgba(255,214,120,.85);background:rgba(255,190,80,.25);pointer-events:auto;touch-action:none}
#casDots b.on{background:rgba(255,190,80,.6);border-color:#fff;box-shadow:0 0 8px rgba(255,200,90,.9)}
body.pad #casDots{display:none}`;document.head.appendChild(st)}


const HHEAD={range:null};function warpLUT(rho){const N=400;const c=new Float32Array(N+1);for(let i=1;i<=N;i++)c[i]=c[i-1]+rho((i-.5)/N);const T=c[N];for(let i=0;i<=N;i++)c[i]/=T;return u=>{let lo=0,hi=N;while(hi-lo>1){const m=(lo+hi)>>1;if(c[m]<u)lo=m;else hi=m}const a=c[lo],b=c[hi];return(lo+(b>a?(u-a)/(b-a):0))/N}}
const WTH=warpLUT(t=>.22+Math.exp(-Math.pow((t-.53)/.2,4))*1.4),WPH=warpLUT(t=>.14+Math.exp(-Math.pow((t-.75)/.15,2))*1.6);function faceSculpt(p,dn,L){const S=L.sc;let[x,y,z]=p;if(z>-.015*S)return{p,lip:0,nos:0};const ax=Math.abs(x);let dz=0;const E=Math.exp;const yn=L.ns[1]-.002*S,yt=L.t[1],ys=yt-(.0065+.003*dn.noseLen)*S;const Pt=(.0125+(dn.noseTip??.5)*.008)*S,Ps=.0045*S;const hump=((dn.noseBridge??.5)-.35)*.007*S;const nw=dn.noseW??.5;let P=0,Wd=0;if(y>yn){P=.003*S*E(-Math.pow((y-yn)/(.006*S),2));Wd=(.006+.004*nw)*S}
else if(y>yt){const t=(yn-y)/(yn-yt);P=.003*S+(Pt-.003*S)*Math.pow(t,1.35)+hump*Math.pow(Math.sin(Math.PI*Math.min(1,t*1.15)),2);Wd=((.0055+.0035*nw)+((.0075+.004*nw)-(.0055+.0035*nw))*t*t)*S;if(t>.82){const k=(t-.82)/.18;P-=(P-Pt)*k*k}}
else if(y>ys){const u=(yt-y)/(yt-ys);P=Ps+(Pt-Ps)*Math.pow(Math.cos(u*Math.PI/2),1.4);Wd=(.0075+.004*nw)*S*(1-.35*u)}
else{const v=(ys-y)/(.005*S);P=Ps*E(-v*v*2.2);Wd=(.0048+.002*nw)*S}
const fu=ax/Math.max(1e-5,Wd);let nose=fu<1?P*Math.pow(1-fu*fu,1.6):0;const axl=(.0102+.0055*nw)*S,ya=(yt+ys)/2+.0006*S,ra=(.0062+.0016*nw)*S;const r=Math.hypot((ax-axl)/ra,(y-ya)/(ra*.85));const ala=r<1?Pt*.46*Math.pow(1-r*r,1.4):0;nose=Math.max(nose,ala);dz-=nose;if(r>.85&&r<1.45&&y>ys-.002*S)dz+=.001*S*E(-Math.pow((r-1.08)/.16,2));const nos=E(-(Math.pow((ax-.0042*S)/(.0026*S),2)+Math.pow((y-(ys+.0011*S))/(.0015*S),2)));const my=L.m[0],mw=L.m[2];const lf=dn.lipFull??.5;const lu=(.0042+lf*.0034)*S,ll=lu*1.3;const xw=ax/(mw*1.02);const lm=xw<1?1-Math.pow(xw,2.4):0;const topY=my+lu*(1-.28*E(-Math.pow(x/(.0024*S),2))+.12*E(-Math.pow((ax-.0045*S)/(.0024*S),2)))*Math.sqrt(Math.max(0,lm));let lip=0;if(y>=my&&lm>0&&y<=topY+.001*S){const t=(y-my)/Math.max(1e-5,topY-my);const b=Math.pow(Math.sin(Math.PI*Math.min(1,Math.max(0,t*.86+.12))),.8);dz-=(.0026+.0022*lf)*S*b*lm;lip=t<=1?Math.min(1,lm*3):0}
if(y<my&&y>my-ll-.001*S&&lm>0){const t=(my-y)/ll;const b=Math.pow(Math.sin(Math.PI*Math.min(1,Math.max(0,t*.8+.14))),.75);dz-=(.0032+.0026*lf)*S*b*lm;lip=t<=1?Math.min(1,lm*3):0}
dz+=.0009*S*E(-Math.pow((y-my)/(.0007*S),2))*lm;dz+=.0013*S*E(-(Math.pow((ax-mw*1.06)/(.003*S),2)+Math.pow((y-my)/(.0045*S),2)));if(y>topY&&y<ys){const h=Math.min(1,(y-topY)/(.002*S))*Math.min(1,(ys-y)/(.002*S));dz+=.0008*S*E(-Math.pow(x/(.0021*S),2))*h;dz-=.0006*S*E(-Math.pow((ax-.0041*S)/(.0015*S),2))*h;dz-=.0016*S*h*E(-Math.pow(x/(.012*S),2))}
const y0=my-ll-.004*S;dz+=.0014*S*E(-(Math.pow((y-y0)/(.0032*S),2)+Math.pow(x/(mw*1.25),2)));const yc=my-ll-.016*S;dz-=.0018*S*E(-(Math.pow((y-yc)/(.008*S),2)+Math.pow(x/(.016*S),2)));const A=[axl+ra*.7,ya],B=[mw*1.15,my-.006*S];const ab=[B[0]-A[0],B[1]-A[1]];const tt=Math.max(0,Math.min(1,((ax-A[0])*ab[0]+(y-A[1])*ab[1])/(ab[0]*ab[0]+ab[1]*ab[1])));const dx2=ax-A[0]-ab[0]*tt,dy2=y-A[1]-ab[1]*tt;const sd=dx2*ab[1]-dy2*ab[0]>0?1:-1;const dd=Math.hypot(dx2,dy2);const sl=.3+(dn.smileL??0)+Math.max(0,((L.D.elder||0)));if(tt>0&&tt<1){dz+=.0006*S*sl*E(-Math.pow(dd/(.0014*S),2));if(sd>0)dz-=.0011*S*sl*E(-Math.pow((dd-.0035*S)/(.0028*S),2))}
return{p:[x,y,z+dz],lip,nos}}
function hHeadCode(M,D,dn,faceCol){const age=D.kid>0?30*(1-D.kid):30;let L;try{L=baseLM(dn,age)}catch(_){L=null}
if(!L){hSph(M,2,d=>headFn(d,D,dn),faceCol,{seg:18,ring:12,nfn:d=>d});return}
const res=HU.res||1;const R=Math.max(14,Math.round(44*res)),S=Math.max(18,Math.round(56*res));const G=sculptGenes(dn);const act=sculptActive(G);const skin=skinCol(dn);const lipC=mix3(skin,[.78,.36,.38],.45);const nosC=sc3(skin,.42);const P=[],C=[];for(let i=0;i<=R;i++){const th=Math.PI*WTH(i/R);const row=[],crow=[];for(let j=0;j<=S;j++){const ph=Math.PI*2*WPH((j%S)/S);const d=[Math.sin(th)*Math.cos(ph),Math.cos(th),Math.sin(th)*Math.sin(ph)];const f=faceSculpt(headFn(d,D,dn),dn,L);let q=f.p;if(act)q=sculptP(q,G,L);row.push(q);let c=faceCol(d);if(f.lip>0)c=mix3(c,lipC,Math.min(1,f.lip));if(f.nos>.05)c=mix3(c,nosC,Math.min(.95,f.nos*1.3));crow.push(c)}P.push(row);C.push(crow)}
const N=(i,j)=>{const jl=(j-1+S)%S,jr=(j+1)%S;const iu=Math.max(0,i-1),id=Math.min(R,i+1);const a=P[i][jr],b=P[i][jl],c=P[iu][j],e=P[id][j];const tx=[a[0]-b[0],a[1]-b[1],a[2]-b[2]],ty=[e[0]-c[0],e[1]-c[1],e[2]-c[2]];let n=[tx[1]*ty[2]-tx[2]*ty[1],tx[2]*ty[0]-tx[0]*ty[2],tx[0]*ty[1]-tx[1]*ty[0]];const p=P[i][j];const ctr=[0,D.headH*.5,0];if(n[0]*(p[0]-ctr[0])+n[1]*(p[1]-ctr[1])+n[2]*(p[2]-ctr[2])<0)n=n.map(v=>-v);const l=Math.hypot(...n);if(l<1e-9){const v=[p[0]-ctr[0],p[1]-ctr[1],p[2]-ctr[2]];const lv=Math.hypot(...v)||1;return v.map(x=>x/lv)}return n.map(v=>v/l)};const NN=[];for(let i=0;i<=R;i++){const r=[];for(let j=0;j<=S;j++)r.push(N(i,j%S));NN.push(r)}
const s0=M.v.length/10;for(let i=0;i<R;i++)for(let j=0;j<S;j++){const q=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]];hQuad(M,2,q.map(([a,b])=>P[a][b]),q.map(([a,b])=>NN[a][b]),q.map(([a,b])=>C[a][b]))}
HHEAD.range=[s0,M.v.length/10];HHEAD.sculpted=act}


/* MHD is loaded from mh-data.js */


const HMH={on:false,ok:false};const MH={};function mhInit(){if(HMH.ok)return true;if(HMH.fail||typeof MHD==='undefined')return false;try{const B=s=>{const r=atob(s);const u=new Uint8Array(r.length);for(let i=0;i<r.length;i++)u[i]=r.charCodeAt(i);return u.buffer};MH.n=MHD.n;MH.pos=new Float32Array(B(MHD.pos));MH.idx=new Uint16Array(B(MHD.idx));MH.R=MHD.ranges;MH.lm=MHD.lm;MH.T={};for(const k in MHD.t){const t=MHD.t[k];MH.T[k]={i:new Uint16Array(B(t[0])),o:new Int16Array(B(t[1])),s:t[2]}}
const mag=names=>{const m=new Float32Array(MH.n);for(const nm of names){const t=MH.T[nm];if(!t)continue;for(let j=0;j<t.i.length;j++){const a=t.o[j*3]*t.s,b=t.o[j*3+1]*t.s,c=t.o[j*3+2]*t.s;m[t.i[j]]+=Math.hypot(a,b,c)}}let mx=0;for(const v of m)mx=Math.max(mx,v);if(mx>0)for(let i=0;i<m.length;i++)m[i]/=mx;return m};MH.mLip=mag(['mouth/mouth-upperlip-volume-incr','mouth/mouth-lowerlip-volume-incr']);MH.mBrow=mag(['expr/eyebrows-left-up','expr/eyebrows-right-up']);MH.mNos=mag(['nose/nose-flaring-incr']);const vs=k=>{const s=new Set();const[a,n]=MH.R[k];for(let i=a;i<a+n;i++)s.add(MH.idx[i]);return[...s]};MH.vEyeL=vs('eyeL');MH.vEyeR=vs('eyeR');MH.isSkin=new Uint8Array(MH.n);for(const i of vs('skin'))MH.isSkin[i]=1;MH.scalp=new Float32Array(MH.n);MH.mEar=mag(['ears/l-ear-scale-incr','ears/r-ear-scale-incr','ears/l-ear-wing-incr','ears/r-ear-wing-incr']);mhInit2();HMH.ok=true;return true}catch(err){HMH.fail=1;console.warn('mh',err);return false}}
const MHMAP=[['headD','head/head-scale-depth-decr','head/head-scale-depth-incr',1],['forehead','forehead/forehead-scale-vert-decr','forehead/forehead-scale-vert-incr',1],['foreheadF','forehead/forehead-trans-backward','forehead/forehead-trans-forward',1],['temple','forehead/forehead-temple-decr','forehead/forehead-temple-incr',1],['headFat','head/head-fat-decr','head/head-fat-incr',1],['headAngle','head/head-angle-in','head/head-angle-out',1],['headBack','head/head-back-scale-depth-decr','head/head-back-scale-depth-incr',1],['browY','eyebrows/eyebrows-trans-down','eyebrows/eyebrows-trans-up',1],['browTilt','eyebrows/eyebrows-angle-down','eyebrows/eyebrows-angle-up',1],['browRidge','eyebrows/eyebrows-trans-backward','eyebrows/eyebrows-trans-forward',1],['eyeSize','lr:eyes/%-eye-scale-decr','lr:eyes/%-eye-scale-incr',1],['eyeGap','lr:eyes/%-eye-trans-in','lr:eyes/%-eye-trans-out',1],['eyeY','lr:eyes/%-eye-trans-down','lr:eyes/%-eye-trans-up',1],['socket','lr:eyes/%-eye-push1-out','lr:eyes/%-eye-push1-in',1],['lidHeavy','lr:eyes/%-eye-eyefold-up','lr:eyes/%-eye-eyefold-down',1],['eyeShape','lr:eyes/%-eye-height2-decr','lr:eyes/%-eye-height2-incr',1],['eyeTilt','lr:eyes/%-eye-corner2-down','lr:eyes/%-eye-corner2-up',1],['eyeInner','lr:eyes/%-eye-corner1-down','lr:eyes/%-eye-corner1-up',1],['epic','lr:eyes/%-eye-epicanthus-in','lr:eyes/%-eye-epicanthus-out',1],['eyeBagH','lr:eyes/%-eye-bag-height-decr','lr:eyes/%-eye-bag-height-incr',1],['cheek','lr:cheek/%-cheek-volume-decr','lr:cheek/%-cheek-volume-incr',1],['cheekB','lr:cheek/%-cheek-bones-decr','lr:cheek/%-cheek-bones-incr',1],['cheekY','lr:cheek/%-cheek-trans-down','lr:cheek/%-cheek-trans-up',1],['cheekW','lr:cheek/%-cheek-inner-decr','lr:cheek/%-cheek-inner-incr',1],['noseY','nose/nose-trans-down','nose/nose-trans-up',1],['noseOut','nose/nose-trans-backward','nose/nose-trans-forward',1],['noseBreak','nose/nose-trans-in','nose/nose-trans-out',1],['noseCurve','nose/nose-curve-concave','nose/nose-curve-convex',1],['noseBridge','nose/nose-hump-decr','nose/nose-hump-incr',1],['noseLen','nose/nose-scale-vert-decr','nose/nose-scale-vert-incr',1],['noseW','nose/nose-scale-horiz-decr','nose/nose-scale-horiz-incr',1],['noseTipY','nose/nose-point-down','nose/nose-point-up',1],['noseTip','nose/nose-scale-depth-decr','nose/nose-scale-depth-incr',1],['noseTipR','nose/nose-volume-decr','nose/nose-volume-incr',1],['noseTipW','nose/nose-point-width-decr','nose/nose-point-width-incr',1],['nostTilt','nose/nose-nostrils-angle-down','nose/nose-nostrils-angle-up',1],['nostSize','nose/nose-flaring-decr','nose/nose-flaring-incr',1],['nostW','nose/nose-nostrils-width-decr','nose/nose-nostrils-width-incr',1],['noseGreek','nose/nose-greek-decr','nose/nose-greek-incr',1],['noseSeptum','nose/nose-septumangle-decr','nose/nose-septumangle-incr',1],['noseBase','nose/nose-base-down','nose/nose-base-up',1],['noseBridgeW','nose/nose-width1-decr','nose/nose-width1-incr',1],['noseMidW','nose/nose-width2-decr','nose/nose-width2-incr',1],['noseCompress','nose/nose-compression-compress','nose/nose-compression-uncompress',1],['bite','chin/chin-prognathism-decr','chin/chin-prognathism-incr',1],['mouthCorner','mouth/mouth-angles-down','mouth/mouth-angles-up',1],['mouthY','mouth/mouth-trans-down','mouth/mouth-trans-up',1],['mouthW','mouth/mouth-scale-horiz-decr','mouth/mouth-scale-horiz-incr',1],['mouthOut','mouth/mouth-trans-backward','mouth/mouth-trans-forward',1],['lipUp','mouth/mouth-upperlip-height-decr','mouth/mouth-upperlip-height-incr',1],['lipLo','mouth/mouth-lowerlip-height-decr','mouth/mouth-lowerlip-height-incr',1],['lipFull','mouth/mouth-upperlip-volume-decr','mouth/mouth-upperlip-volume-incr',.8],['lipFull','mouth/mouth-lowerlip-volume-decr','mouth/mouth-lowerlip-volume-incr',.8],['cupid','mouth/mouth-cupidsbow-decr','mouth/mouth-cupidsbow-incr',1],['cupidW','mouth/mouth-cupidsbow-width-decr','mouth/mouth-cupidsbow-width-incr',1],['philtrum','mouth/mouth-philtrum-volume-decr','mouth/mouth-philtrum-volume-incr',1],['dimples','mouth/mouth-dimples-in','mouth/mouth-dimples-out',1],['lipUpMid','mouth/mouth-upperlip-middle-down','mouth/mouth-upperlip-middle-up',1],['lipLoMid','mouth/mouth-lowerlip-middle-down','mouth/mouth-lowerlip-middle-up',1],['mouthDepth','mouth/mouth-scale-depth-decr','mouth/mouth-scale-depth-incr',1],['jaw','chin/chin-bones-decr','chin/chin-bones-incr',1],['jawY','chin/chin-jaw-drop-decr','chin/chin-jaw-drop-incr',1],['chin','chin/chin-height-decr','chin/chin-height-incr',1],['chinW','chin/chin-width-decr','chin/chin-width-incr',1],['chinFwd','chin/chin-prominent-decr','chin/chin-prominent-incr',1],['earSize','lr:ears/%-ear-scale-decr','lr:ears/%-ear-scale-incr',1],['earOut','lr:ears/%-ear-wing-decr','lr:ears/%-ear-wing-incr',1],['earLobe','lr:ears/%-ear-lobe-decr','lr:ears/%-ear-lobe-incr',1],['earCaul','lr:ears/%-ear-flap-decr','lr:ears/%-ear-flap-incr',1],['earY','lr:ears/%-ear-trans-down','lr:ears/%-ear-trans-up',1],['earRot','lr:ears/%-ear-rot-backward','lr:ears/%-ear-rot-forward',1],['neckW','neck/neck-scale-horiz-decr','neck/neck-scale-horiz-incr',1]];const MHONE=[['chinCleft','chin/chin-cleft-incr',0],['eyeBags','lr:eyes/%-eye-bag-incr',0],['smileL','mouth/mouth-laugh-lines-out',0],['earPoint','lr:ears/%-ear-shape-pointed',.35]];const MH_NEW=[['foreheadF','Forehead slope','head'],['temple','Temples','head'],['headFat','Face fullness','head'],['headAngle','Head shape','head'],['headBack','Back of head','head'],['eyeInner','Inner corners','eyes'],['epic','Epicanthic fold','eyes'],['eyeBagH','Under eye','eyes'],['noseCurve','Nose curve','nose'],['nostW','Nostril width','nose'],['noseGreek','Greek nose','nose'],['noseSeptum','Septum angle','nose'],['noseBase','Nose base','nose'],['noseBridgeW','Bridge width','nose'],['noseMidW','Middle width','nose'],['noseCompress','Nose compression','nose'],['cupid',"Cupid's bow",'mouth'],['cupidW',"Bow width",'mouth'],['philtrum','Philtrum','mouth'],['dimples','Dimples','mouth'],['lipUpMid','Upper lip middle','mouth'],['lipLoMid','Lower lip middle','mouth'],['mouthDepth','Mouth depth','mouth'],['earY','Ear height','ears'],['earRot','Ear angle','ears'],['neckW','Neck width','head']];for(const[k,l,g]of MH_NEW){if(!SCULPT[g].some(q=>q[0]===k))SCULPT[g].push([k,l,'c']);SC_KIND[k]='c';if(!SC_KEYS.includes(k))SC_KEYS.push(k);if(!FACE_KEYS.includes(k))FACE_KEYS.push(k)}
const HERIT=[['ethAf','African heritage'],['ethAs','Asian heritage'],['ethEu','European heritage']];for(const[k]of HERIT){SC_KIND[k]='h';if(!FACE_KEYS.includes(k))FACE_KEYS.push(k)}
{const _rd=randomDNA;randomDNA=function(sex,o){const d=_rd.apply(this,arguments);try{for(const k of FACE_KEYS){if(SC_KIND[k]==='a'||SC_KIND[k]==='h'||k==='earPoint'||k==='browThick')continue;d[k]=r01(.5,.11)}const w=[Math.random(),Math.random(),Math.random()].map(v=>Math.pow(v,2.2));const s=w[0]+w[1]+w[2]||1;d.ethAf=w[0]/s;d.ethAs=w[1]/s;d.ethEu=w[2]/s}catch(_){}return d}}
{const _id=inheritDNA;inheritDNA=function(a,b,sex){const c=_id.apply(this,arguments);try{for(const[k]of HERIT)c[k]=((a[k]??1/3)+(b[k]??1/3))/2}catch(_){}return c}}
function mhEth(dn){let a=dn.ethAf??1/3,b=dn.ethAs??1/3,c=dn.ethEu??1/3;a=Number.isFinite(a)?Math.max(0,a):0;b=Number.isFinite(b)?Math.max(0,b):0;c=Number.isFinite(c)?Math.max(0,c):0;const s=a+b+c;if(s<1e-8)return[1/3,1/3,1/3];return[a/s,b/s,c/s]}
function mhAgeW(age){const a=age??30;if(a<=1)return[1,0,0,0];if(a<11){const t=(a-1)/10;return[1-t,t,0,0]}if(a<25){const t=(a-11)/14;return[0,1-t,t,0]}const t=Math.min(1,(a-25)/65);return[0,0,1-t,t]}
function mhWeights(dn,age){const W=new Map();const add=(n,w)=>{if(Math.abs(w)<1e-3)return;W.set(n,(W.get(n)||0)+w)};const E=mhEth(dn),A=mhAgeW(age),gm=Math.max(0,Math.min(1,dn.frame??.5)),Gs=[1-gm,gm];const en=['african','asian','caucasian'],gn=['female','male'],an=['baby','child','young','old'];for(let e=0;e<3;e++)for(let g=0;g<2;g++)for(let a=0;a<4;a++)add('macro/'+en[e]+'-'+gn[g]+'-'+an[a],E[e]*Gs[g]*A[a]);const side=(t,f)=>{if(t.startsWith('lr:')){const b=t.slice(3);f(b.replace('%','l'));f(b.replace('%','r'))}else f(t)};for(const[k,lo,hi,s]of MHMAP){/* v105 claudeB: eyes a touch larger on everyone (read at talk distance on a phone); the gene still varies them */const v=(dn[k]??.5)-.5+(k==='eyeSize'?.14:0);if(Math.abs(v)<.004)continue;let w=Math.abs(v)*2*s;const t=v>0?hi:lo;side(t,n=>add(n,w))}
const ea=(dn.eyeAsym??.5)-.5;if(Math.abs(ea)>.004){add(ea>0?'eyes/l-eye-trans-up':'eyes/l-eye-trans-down',Math.abs(ea));add(ea>0?'eyes/r-eye-trans-down':'eyes/r-eye-trans-up',Math.abs(ea))}
const ba=(dn.browAsym??.5)-.5;if(Math.abs(ba)>.004){add(ba>0?'expr/eyebrows-left-up':'expr/eyebrows-right-up',Math.abs(ba)*.8)}
for(const[k,t,base]of MHONE){const v=dn[k]??base;const w=base?Math.max(0,(v-base)/(1-base)):v;if(w>.004)side(t,n=>add(n,w))}
const fat=(dn.fat??.35)-.35;if(Math.abs(fat)>.02)add(fat>0?'head/head-fat-incr':'head/head-fat-decr',Math.abs(fat)*.9);return W}
const MHC=new Map();function mhShape(dn,age){if(!mhInit())return null;const key=dn.uid+':'+dn._v+':'+ageBucket(age);let R=MHC.get(key);if(R)return R;const P=new Float32Array(MH.pos);for(const[n,w]of mhWeights(dn,age)){const t=MH.T[n];if(!t)continue;const s=t.s*w,I=t.i,O=t.o;for(let j=0;j<I.length;j++){const i=I[j]*3,o=j*3;P[i]+=O[o]*s;P[i+1]+=O[o+1]*s;P[i+2]+=O[o+2]*s}}
R={P};MHC.set(key,R);if(MHC.size>200)MHC.delete(MHC.keys().next().value);return R}
function mhFit(P,D,dn){const L=MH.lm;const sc=D.headH/.235;const rx=.105*(.92+(dn.headW??.5)*.16)*sc,rz=.118*sc;const top=P[L.top*3+1],chin=P[L.chin*3+1],back=P[L.back*3+2],side=Math.abs(P[L.side*3]);const hs=1+((dn.headS??.5)-.5)*.16;const sy=D.headH*.985/(top-chin)*hs,sx=rx*1.02/side*hs;const sz=(sx+sy)/2;const zc=back+rz*1.0/sz;return{sx,sy,sz,chin,zc}}
function mhTo(F,x,y,z){return[-x*F.sx,(y-F.chin)*F.sy,-(z-F.zc)*F.sz]}
function mhLM(dn,age){const S=mhShape(dn,age);if(!S)return null;if(S.lm)return S.lm;const D=bodyDims(dn,ageBucket(age));const F=mhFit(S.P,D,dn);const P=S.P;const c=ids=>{let x=0,y=0,z=0;for(const i of ids){x+=P[i*3];y+=P[i*3+1];z+=P[i*3+2]}const n=ids.length;return mhTo(F,x/n,y/n,z/n)};const eL=c(MH.vEyeL),eR=c(MH.vEyeR);let rr=0;for(const i of MH.vEyeL){const q=mhTo(F,P[i*3],P[i*3+1],P[i*3+2]);rr=Math.max(rr,Math.hypot(q[0]-eL[0],q[1]-eL[1],q[2]-eL[2]))}
const tip=mhTo(F,P[MH.lm.tip*3],P[MH.lm.tip*3+1],P[MH.lm.tip*3+2]),chin=mhTo(F,P[MH.lm.chin*3],P[MH.lm.chin*3+1],P[MH.lm.chin*3+2]);let lx=0,ly=0,lz=0,ln=0,mx=0;for(let i=0;i<MH.n;i++){const w=MH.mLip[i];if(w>.25){const q=mhTo(F,P[i*3],P[i*3+1],P[i*3+2]);lx+=q[0]*w;ly+=q[1]*w;lz+=q[2]*w;ln+=w;mx=Math.max(mx,Math.abs(q[0]))}}
let bx=0,by=0,bz=0,bn=0;for(let i=0;i<MH.n;i++){const w=MH.mBrow[i];if(w>.4){const q=mhTo(F,P[i*3],P[i*3+1],P[i*3+2]);bx+=Math.abs(q[0])*w;by+=q[1]*w;bz+=q[2]*w;bn+=w}}
let ax=0,ay=0,az=0,an=0;for(let i=0;i<MH.n;i++){const w=MH.mNos[i];if(w>.5){const q=mhTo(F,P[i*3],P[i*3+1],P[i*3+2]);if(q[0]>0){ax+=q[0]*w;ay+=q[1]*w;az+=q[2]*w;an+=w}}}
const ex=(Math.abs(eL[0])+Math.abs(eR[0]))/2;const R2={ala:[ax/(an||1),ay/(an||1),az/(an||1)],F,D,eyeL:eL,eyeR:eR,eyeR0:rr,eye:[ex,(eL[1]+eR[1])/2,Math.min(eL[2],eR[2])-rr*.8,rr/.0175],asym:(eR[1]-eL[1])/2,mouth:[ly/(ln||1),lz/(ln||1)+.004,mx*.92,.006],brow:[bx/(bn||1),by/(bn||1),bz/(bn||1)],nose:tip,chin};S.lm=R2;return R2}
const mhS=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};function hHead(M,D,dn,faceCol){HMH.on=false;/* Preserve eye sockets and lip loops on the Pale even with a phone crowd body. */const res=Math.max(HU.res||1,dn.cann?.9:0);if(!mhInit()){hHeadCode(M,D,dn,faceCol);return}
const lod=res>=1.3?0:res>=.9?1:res>=.55?2:3;const RG=MH.R[lod?'skinL'+lod:'skin']||MH.R.skin;const age=dn._mhAge??30;const S=mhShape(dn,age);if(!S){hHeadCode(M,D,dn,faceCol);return}const P=S.P;const F=mhFit(P,D,dn);const n=MH.n;const Q=new Float32Array(n*3);for(let i=0;i<n;i++){const q=mhTo(F,P[i*3],P[i*3+1],P[i*3+2]);Q[i*3]=q[0];Q[i*3+1]=q[1];Q[i*3+2]=q[2]}
const ctr=[0,D.headH*.5,0];const rx=.105*(.92+(dn.headW??.5)*.16)*(D.headH/.235),ry=D.headH*.5,rz=.118*(D.headH/.235);const DIR=new Float32Array(n*3);const GT=24,GP=48,G=new Float32Array(GT*GP);for(let i=0;i<n;i++){const x=Q[i*3]-ctr[0],y=Q[i*3+1]-ctr[1],z=Q[i*3+2]-ctr[2];let d0=x/rx,d1=y/ry,d2=z/rz;const l=Math.hypot(d0,d1,d2)||1;d0/=l;d1/=l;d2/=l;DIR[i*3]=d0;DIR[i*3+1]=d1;DIR[i*3+2]=d2;if(!MH.isSkin[i]||MH.mEar[i]>.25)continue;const H=headFn([d0,d1,d2],D,dn);const rh=Math.hypot(H[0]-ctr[0],H[1]-ctr[1],H[2]-ctr[2]),rq=Math.hypot(x,y,z);const ti=Math.min(GT-1,Math.floor(Math.acos(Math.max(-1,Math.min(1,d1)))/Math.PI*GT)),pi=((Math.floor((Math.atan2(d2,d0)/(Math.PI*2)+1)*GP)%GP)+GP)%GP;const g=ti*GP+pi;G[g]=Math.max(G[g],rq/rh)}
{const at=(t,p)=>G[Math.max(0,Math.min(GT-1,t))*GP+((p%GP)+GP)%GP];const A=new Float32Array(G.length);for(let t=0;t<GT;t++)for(let p=0;p<GP;p++){let m=0;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)m=Math.max(m,at(t+a,p+b));A[t*GP+p]=Math.max(1,m)}
for(let t=0;t<GT;t++)for(let p=0;p<GP;p++){let m=0;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)m+=A[Math.max(0,Math.min(GT-1,t+a))*GP+(((p+b)%GP)+GP)%GP];G[t*GP+p]=Math.max(A[t*GP+p]*.985,m/9)}}
HMH.grid={G,GT,GP,dn,rx,ry,rz};for(let i=0;i<n;i++)if(MH.isSkin[i]){const d1=DIR[i*3+1],d2=DIR[i*3+2];MH.scalp[i]=Math.max(mhS(.3,.55,d1),mhS(-.05,.3,d2)*mhS(-.55,-.3,d1))*(1-Math.min(1,MH.mEar[i]*3))}
const Nn=new Float32Array(n*3);const[s0,sn]=MH.R.skin;for(let t=s0;t<s0+sn;t+=3){const a=MH.idx[t]*3,b=MH.idx[t+1]*3,c=MH.idx[t+2]*3;const ux=Q[b]-Q[a],uy=Q[b+1]-Q[a+1],uz=Q[b+2]-Q[a+2],vx=Q[c]-Q[a],vy=Q[c+1]-Q[a+1],vz=Q[c+2]-Q[a+2];const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;for(const k of[a,b,c]){Nn[k]+=nx;Nn[k+1]+=ny;Nn[k+2]+=nz}}
let fl=1;{let sg=0;for(let t=s0;t<s0+sn;t++){const i=MH.idx[t];sg+=Nn[i*3]*(Q[i*3]-ctr[0])+Nn[i*3+1]*(Q[i*3+1]-ctr[1])+Nn[i*3+2]*(Q[i*3+2]-ctr[2])}fl=sg<0?-1:1}
for(let i=0;i<n;i++){const l=(Math.hypot(Nn[i*3],Nn[i*3+1],Nn[i*3+2])||1)*fl;Nn[i*3]/=l;Nn[i*3+1]/=l;Nn[i*3+2]/=l}
const lm=mhLM(dn,age);HMH.Q=Q;HMH.N=Nn;HMH.RG=RG;HMH.lod=lod;HMH.DIR=DIR;const skin=skinCol(dn),lipC=mix3(skin,[.7,.32,.33],.42),hc=hairCol(dn,age);const kid=age<13;const bt=.45+(dn.browThick??.5)*.8;const hs=hairStyle105(dn);const hairOn=hs&&hs!=='bald';const HM=hairOn&&typeof mhHairMask==='function'?mhHairMask(dn,age):null;HMH.hm=HM;const bs=kid?'none':(dn.beard||'none');const BM=new Float32Array(n);if(bs!=='none'){const my=lm.mouth[0],mw=lm.mouth[2],sub=lm.ala[1]-.002,cy=lm.chin[1],ey=lm.eye[1];for(let i=0;i<n;i++){if(!MH.isSkin[i])continue;const x=Math.abs(Q[i*3]),y=Q[i*3+1],d2=DIR[i*3+2];let m=0;const back=1-mhS(.0,.28,d2);const must=mhS(my+.002,my+.005,y)*(1-mhS(sub-.007,sub-.002,y))*(1-mhS(mw*1.15,mw*1.5,x))*(1-mhS(-.45,-.25,d2));const corner=mhS(mw*.9,mw*1.05,x)*(1-mhS(mw*1.3,mw*1.55,x))*mhS(my-.018,my-.012,y)*(1-mhS(my+.002,my+.006,y));if(bs==='stubble'||bs==='mustache'||bs==='short'||bs==='full')m=Math.max(must,bs==='mustache'?corner*.9:0);if(bs==='stubble'||bs==='short'||bs==='full'){const up=bs==='full'?ey-.034:my+.006;const uY=my-.011+(up-(my-.011))*mhS(mw*1.1,mw*(bs==='full'?2.4:1.9),x);const low=mhS(cy-.034,cy-.014,y);const ch=(1-mhS(uY-.003,uY+.002,y))*low*back;m=Math.max(m,ch)}
m*=(1-mhS(.15,.35,MH.mLip[i]))*(1-mhS(.25,.45,MH.mNos[i]));BM[i]=m}
{const[s0b,snb]=MH.R.skin;const acc=new Float32Array(n),cnt=new Float32Array(n);for(let pass=0;pass<2;pass++){acc.fill(0);cnt.fill(0);for(let t=s0b;t<s0b+snb;t+=3){const a=MH.idx[t],b=MH.idx[t+1],c=MH.idx[t+2];const v=(BM[a]+BM[b]+BM[c])/3;acc[a]+=v;acc[b]+=v;acc[c]+=v;cnt[a]++;cnt[b]++;cnt[c]++}
for(let i=0;i<n;i++)if(cnt[i])BM[i]=BM[i]*.45+acc[i]/cnt[i]*.55}}}
const BRW=mhBrows(dn);const B16=typeof BLIGHT16!=='undefined'&&BLIGHT16.face?BLIGHT16.face(dn,kid,P,F,BRW,skin,hc,bs):false;/* 055zzzzzd draws the brows hair by hair */const col=new Array(n);for(let i=0;i<n;i++){const d=[DIR[i*3],DIR[i*3+1],DIR[i*3+2]];let c=faceCol(d);const lp=MH.mLip[i];if(lp>.2)c=mix3(c,lipC,Math.min(1,(lp-.2)*2.2));const ns=MH.mNos[i];if(ns>.55&&Nn[i*3+1]<0)c=sc3(c,1-.35*(ns-.55)/.45);if(BRW[i]>.01){c=mix3(c,sc3(hc,kid?.95:.68),BRW[i]*(B16?.1:kid?.45:.9))}if(MH.mouthIn[i])c=mix3(c,[.36,.13,.13],MH.mouthIn[i]);if(HM){const w=HM[i];if(w>.02)c=mix3(c,sc3(hc,.6),Math.min(1,w*1.15)*.9)}else if(hairOn&&!kid){let w=MH.scalp[i];if(hs==='tonsure'&&d[1]>.72)w=0;if(w>.02)c=mix3(c,sc3(hc,.7),w*.8)}
if(BM[i]>.01)c=bs==='stubble'?mix3(c,mix3(sc3(skin,.8),sc3(hc,.8),.45),BM[i]*.3):mix3(c,sc3(hc,.8),BM[i]*.7);col[i]=c}/* v105 claudeB: stubble is a shadow on the same skin, not a darker face */
const VX=[];HMH.vix=VX;const put=(i,b,cc)=>{VX.push(i);hpush(M,[Q[i*3],Q[i*3+1],Q[i*3+2]],[Nn[i*3],Nn[i*3+1],Nn[i*3+2]],cc||col[i],b)};{const s=M.v.length/10;for(let t=RG[0];t<RG[0]+RG[1];t++)put(MH.idx[t],2);HMH.skin=[s,M.v.length/10]}
HMH.beard=null;if(bs==='mustache'||bs==='short'||bs==='full'){/* v105 claudeB: beards have body (the thin shells read as paint at talk distance) */const th=bs==='full'?.016:bs==='short'?.0085:.0055;const s=M.v.length/10;const bc=sc3(hc,.85);for(let t=RG[0];t<RG[0]+RG[1];t+=3){const a=MH.idx[t],b=MH.idx[t+1],c=MH.idx[t+2];if(BM[a]+BM[b]+BM[c]<.12)continue;for(const i of[a,b,c]){const m=mhS(.04,.75,BM[i]);const nz=.7+.6*Math.sin(Q[i*3]*900+Q[i*3+1]*700)*Math.sin(Q[i*3+1]*800-Q[i*3+2]*600);const o=th*Math.pow(m,1.4)*nz;VX.push(i);hpush(M,[Q[i*3]+Nn[i*3]*o,Q[i*3+1]+Nn[i*3+1]*o,Q[i*3+2]+Nn[i*3+2]*o],[Nn[i*3],Nn[i*3+1],Nn[i*3+2]],mix3(col[i],sc3(bc,.92+.08*nz),mhS(.1,.6,BM[i])),2)}}HMH.beard=[s,M.v.length/10]}
{const s=M.v.length/10;if(lod<2)for(const k of['teethU','teethL']){const[r0,rn]=MH.R[k];for(let t=r0;t<r0+rn;t++){const i=MH.idx[t];VX.push(i);hpush(M,[Q[i*3]*.94,Q[i*3+1]+(k==='teethU'?.0012:-.0006),Q[i*3+2]+.0035],[0,0,-1],[.8,.76,.67],2)}}HMH.teeth=[s,M.v.length/10]}
{const s=M.v.length/10;if(lod<2&&MH.R.tongue){const[r0,rn]=MH.R.tongue;for(let t=r0;t<r0+rn;t++){const i=MH.idx[t];VX.push(i);hpush(M,[Q[i*3],Q[i*3+1],Q[i*3+2]],[0,.6,-.8],[.66,.3,.3],2)}}HMH.tongue=[s,M.v.length/10]}
{const s=M.v.length/10;if(MH.R.lash&&lod<3){const[r0,rn]=MH.R.lash;const lk=(dn.frame??.5)>.5?.5:.62;const r0e=lm.eyeR0*1.04;const lc=mix3([.06,.045,.04],sc3(hc,.45),.3);for(let t=r0;t<r0+rn;t++){const i=MH.idx[t];const e=Q[i*3]<0?lm.eyeL:lm.eyeR;const ce=Q[i*3]*e[0]>0?e:(e===lm.eyeL?lm.eyeR:lm.eyeL);let vx=Q[i*3]-ce[0],vy=Q[i*3+1]-ce[1],vz=Q[i*3+2]-ce[2];const r=Math.hypot(vx,vy,vz)||1;const k=(r0e+Math.max(0,r-r0e)*lk)/r;VX.push(i);hpush(M,[ce[0]+vx*k,ce[1]+vy*k,ce[2]+vz*k],[0,.3,-1],lc,2)}}HMH.lash=[s,M.v.length/10]}
{const s=M.v.length/10;const ir=EYE_COLS[dn.eye]||EYE_COLS[0],ir2=(dn.eye2??-1)>=0?EYE_COLS[dn.eye2]:ir;for(const[e,c]of[[lm.eyeL,ir],[lm.eyeR,ir2]]){const r=lm.eyeR0*.98;hSph(M,2,d=>[e[0]+d[0]*r,e[1]+d[1]*r,e[2]+d[2]*r],()=>c,{ring:[14,12,12,10][lod],seg:[20,16,16,12][lod],nfn:d=>d})}HMH.eyes=[s,M.v.length/10];HMH.lm=lm}
HHEAD.range=[HMH.skin[0],HMH.eyes[1]];HMH.on=true}
{/* HH-TODO: Original call is conditional, scoped, or shares locals across before/after (v101:10480). */ const _bh=buildHuman;buildHuman=function(dn,age,ok){dn._mhAge=age;HMH.on=false;HMH.grid=null;HMH.skin=HMH.beard=HMH.teeth=HMH.tongue=HMH.lash=HMH.eyes=null;HMH.vix=null;const r=_bh.apply(this,arguments);try{if(HMH.on&&r.stride===16){const V=r.v;const tag=(rg,m)=>{if(!rg)return;for(let i=rg[0];i<rg[1];i++)V[i*16+12]=m};tag(HMH.skin,0);tag(HMH.beard,2);tag(HMH.teeth,9);tag(HMH.tongue,6);tag(HMH.lash,14);tag(HMH.eyes,13);r.mh=1;const X=HMH.vix;if(X&&HMH.skin){const b0=HMH.skin[0];for(let k=0;k<X.length;k++)V[(b0+k)*16+12]+=32*(X[k]+1)}}}catch(err){console.warn('mhtag',err)}HMH.grid=null;return r}}
{const _hf=headFn;headFn=function(d,D,dn,k){const p=_hf.apply(this,arguments);const g=HMH.grid;if(!g||g.dn!==dn)return p;const l=Math.hypot(d[0],d[1],d[2])||1;const tt=Math.acos(Math.max(-1,Math.min(1,d[1]/l)))/Math.PI*g.GT-.5,pp=(Math.atan2(d[2]/l,d[0]/l)/(Math.PI*2)+1)*g.GP-.5;const t0=Math.floor(tt),p0=Math.floor(pp),ft=tt-t0,fp=pp-p0;const at=(t,q)=>g.G[Math.max(0,Math.min(g.GT-1,t))*g.GP+((q%g.GP)+g.GP)%g.GP];const r=(at(t0,p0)*(1-fp)+at(t0,p0+1)*fp)*(1-ft)+(at(t0+1,p0)*(1-fp)+at(t0+1,p0+1)*fp)*ft;const cy=D.headH*.5;return[p[0]*r,cy+(p[1]-cy)*r,p[2]*r]}}
{const _fl=faceLMd;faceLMd=function(dn,age){const R=_fl.apply(this,arguments);try{if(mhInit()){const m=mhLM(dn,ageBucket(age));if(m)return Object.assign({},R,{eye:m.eye,asym:m.asym,eyeV:1,mouth:m.mouth,brow:m.brow,nose:m.nose,chin:m.chin,ala:m.ala,eyeC:[m.eyeL,m.eyeR],eyeRad:m.eyeR0})}}catch(_){}return R}}
{HH.on("drawHumanMesh:before",function(dn,age,ok,eff,x,y,z,yaw,anim,mvf,t,opts,L){try{const pr=huProg();if(pr.u.uEyeC){gl.useProgram(pr.p);const lm=faceLMd(dn,age);const e=lm.eyeC;if(e)gl.uniform4f(pr.u.uEyeC,(Math.abs(e[0][0])+Math.abs(e[1][0]))/2,(e[0][1]+e[1][1])/2,(e[0][2]+e[1][2])/2,lm.eyeRad||.012)}}catch(_){}},{id:"drawHumanMesh@v101:10483",owner:"lead",order:-10483,stage:"drawHumanMesh#22",direct:null})}
function herRows(){const d=CAS.draft;const set=(k,v)=>{const E=mhEth(d);const ks=['ethAf','ethAs','ethEu'];const i=ks.indexOf(k);v=Math.max(0,Math.min(1,v));const rest=1-E[i];const left=1-v;for(let j=0;j<3;j++){if(j===i)continue;d[ks[j]]=rest>1e-4?E[j]/rest*left:left/2}d[k]=v};return HERIT.map(([k,l])=>rV(l,()=>mhEth(d)[['ethAf','ethAs','ethEu'].indexOf(k)],v=>set(k,v),'face'))}
{const _cr=casRows;casRows=function(tab){const R=_cr.apply(this,arguments);try{if(tab==='head'&&typeof HMH!=='undefined'&&mhInit())R.unshift(...herRows())}catch(_){}return R}}
function mhInit2(){const P=MH.pos;const cen=ids=>{let x=0,y=0,z=0;for(const i of ids){x+=P[i*3];y+=P[i*3+1];z+=P[i*3+2]}const n=ids.length;const c=[x/n,y/n,z/n];let r=0;for(const i of ids)r=Math.max(r,Math.hypot(P[i*3]-c[0],P[i*3+1]-c[1],P[i*3+2]-c[2]));c.push(r);return c};MH.eB=[cen(MH.vEyeL),cen(MH.vEyeR)];let ly=0,lz=0,ln=0;for(let i=0;i<MH.n;i++){const w=MH.mLip[i];if(w>.3){ly+=P[i*3+1]*w;lz+=P[i*3+2]*w;ln+=w}}ly/=ln||1;lz/=ln||1;MH.lipB=[ly,lz];const BN=new Float32Array(MH.n*3);{const[s0,sn]=MH.R.skin;for(let t=s0;t<s0+sn;t+=3){const a=MH.idx[t]*3,b=MH.idx[t+1]*3,c=MH.idx[t+2]*3;const ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2];const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;for(const k of[a,b,c]){BN[k]+=nx;BN[k+1]+=ny;BN[k+2]+=nz}}}
let sg=0;for(let i=0;i<MH.n;i++)if(MH.isSkin[i])sg+=BN[i*3+2]*(P[i*3+2]-.3);const fl=sg<0?-1:1;MH.mouthIn=new Float32Array(MH.n);for(let i=0;i<MH.n;i++){if(!MH.isSkin[i])continue;const x=P[i*3],y=P[i*3+1],z=P[i*3+2];if(Math.abs(x)>.3||Math.abs(y-ly)>.3||z>lz-.03)continue;const l=Math.hypot(BN[i*3],BN[i*3+1],BN[i*3+2])||1;const nz=BN[i*3+2]/l*fl;MH.mouthIn[i]=mhS(.1,-.35,nz)*mhS(.04,.14,lz-z)*(1-mhS(.3,.45,lz-z))}}
function mhBrows(dn){const n=MH.n,P=MH.pos,B=new Float32Array(n);const sh=dn.browShape??.5,bw=dn.browW??.5,tk=dn.browThick??.5;for(let i=0;i<n;i++){if(!MH.isSkin[i])continue;const x=P[i*3],y=P[i*3+1],z=P[i*3+2];if(dn.brow119&&typeof xs4BrowW==='function'){B[i]=xs4BrowW(dn.brow119,x,y,z,MH.eB);continue} /* [119.4] brows measured from the photo */const e=(MH.eB[0][0]>0)===(x>0)?MH.eB[0]:MH.eB[1];const er=e[3],ax=Math.abs(x),ex=Math.abs(e[0]);if(z<e[2]-er*2.4||y<e[1]+er*.6||y>e[1]+er*3.2)continue;const x0=ex-er*1.15,x1=ex+er*(1.75+.5*(bw-.5));const u=(ax-x0)/(x1-x0);if(u<-.1||u>1.1)continue;const bump=u<.66?Math.sin(Math.max(0,u)/.66*Math.PI/2):1-Math.pow((u-.66)/.34,2)*.85;const yc=e[1]+er*1.42+er*(.12+.4*sh)*bump-er*.2*Math.max(0,u-.75)/.25;const th=er*(.2+.26*tk)*(1-.5*Math.max(0,u))*(u<.12?.85+.15*u/.12:1);const w=(1-mhS(.5,1.05,Math.abs(y-yc)/th))*mhS(-.07,.05,u)*(1-mhS(.9,1.04,u))*(.78+.22*mhS(0,.2,u));B[i]=w}
return B}
const MHX=[[['expr/eye-left-closure',1],['expr/eye-right-closure',1]],[['expr/eye-left-opened-up',1],['expr/eye-right-opened-up',1]],[['expr/mouth-open',1]],[['expr/mouth-corner-puller',1]],[['expr/mouth-depression',1]],[['expr/eyebrows-left-up',1],['expr/eyebrows-right-up',1],['expr/eyebrows-left-extern-up',.4],['expr/eyebrows-right-extern-up',.4]],[['expr/eyebrows-left-down',1],['expr/eyebrows-right-down',1]],[['expr/eyebrows-left-inner-up',1],['expr/eyebrows-right-inner-up',1]],[['expr/mouth-pursing',1]],[['expr/mouth-retraction',1]],[['expr/nose-left-elevation',1],['expr/nose-right-elevation',1],['expr/mouth-upward-retraction',.4]],[['expr/eye-left-slit',1],['expr/eye-right-slit',1]]];function mhXTex(){if(HMH.xt!==undefined)return HMH.xt;HMH.xt=null;try{if(!HU.vtf||!mhInit())return null;const n=MH.n;const U=MHX.map(list=>{const A=new Float32Array(n*3);for(const[nm,f]of list){const t=MH.T[nm];if(!t)continue;for(let j=0;j<t.i.length;j++){const o=t.i[j]*3;A[o]+=t.o[j*3]*t.s*f;A[o+1]+=t.o[j*3+1]*t.s*f;A[o+2]+=t.o[j*3+2]*t.s*f}}return A});let mx=1e-6;for(const A of U)for(const v of A)mx=Math.max(mx,Math.abs(v));const W=128,H=512;const D=new Uint8Array(W*H*4).fill(128);U.forEach((A,u)=>{for(let i=0;i<n;i++){const r=Math.floor(i/W),c=i-r*W;const o=((u*40+r)*W+c)*4;for(let k=0;k<3;k++)D[o+k]=Math.max(1,Math.min(255,Math.round(A[i*3+k]/mx*127+128)));D[o+3]=255}});const tx=gl.createTexture();gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,tx);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,W,H,0,gl.RGBA,gl.UNSIGNED_BYTE,D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.activeTexture(gl.TEXTURE0);HMH.xt=tx;HMH.xs=mx}catch(err){console.warn('mhx',err);HMH.xt=null}return HMH.xt}
{const _fo=faceOf;faceOf=function(e,o){const f=_fo.apply(this,arguments);try{if(e._faceF)return f;const L=e._life||{};const F=o&&o.fight;const fs=F&&F.st;if(L.u==='scoff')f.sneer=.65;if(fs==='hit'||fs==='stagger'||fs==='wounded'||fs==='crawl'||fs==='choked'||e.hitT>0){f.squint=.8;f.sneer=.5}if(L.u==='laugh')f.squint=.6;if(L.u==='yawn'){f.squint=.5}
if(fs==='punch'||fs==='swing')f.sneer=Math.max(f.sneer||0,.35)}catch(_){}return f}}
{const _fu=faceUniforms;faceUniforms=function(pr,dn,age,opts){_fu.apply(this,arguments);try{if(!pr.u.uXS)return;const xt=mhXTex();if(!xt||!mhInit()){gl.uniform4f(pr.u.uXS,0,0,0,0);return}
const S2=FST.get(dn.uid);if(!S2)return;const c=S2.c,t=S2.tO||{};const now=performance.now()/1000;const X=S2.x||(S2.x={purse:0,retr:0,sneer:0,squint:0,last:now});const dt=Math.min(.1,Math.max(0,now-X.last));X.last=now;const k=Math.min(1,dt*8);let purse=0,retr=0;if(t.talk){const ph=now+dn.uid*.37;purse=.55*Math.max(0,Math.sin(ph*7.3))*Math.max(0,Math.sin(ph*2.1+1));retr=.45*Math.max(0,Math.sin(ph*11.7+2))}
X.purse+=(purse-X.purse)*Math.min(1,dt*18);X.retr+=(retr-X.retr)*Math.min(1,dt*18);X.sneer+=((t.sneer||0)+Math.max(0,-c.browIn)*.3-X.sneer)*k;X.squint+=((t.squint||0)+Math.max(0,c.smile-.45)*.9-X.squint)*k;const sm=c.smile,lid=S2.lidO||0,jaw=S2.jawO||0;gl.uniform4f(pr.u.uX0,lid,Math.max(0,c.wide),jaw*.85,Math.max(0,sm)*.95);gl.uniform4f(pr.u.uX1,Math.max(0,-sm)*.9,Math.max(0,c.brow)+Math.max(0,c.browIn)*.25,Math.max(0,-c.brow)+Math.max(0,-c.browIn)*.95,Math.max(0,c.browIn));gl.uniform4f(pr.u.uX2,X.purse,X.retr,Math.min(1,X.sneer),Math.min(1,X.squint)*(1-lid));const lm=mhLM(dn,ageBucket(age));const F=lm&&lm.F;if(!F){gl.uniform4f(pr.u.uXS,0,0,0,0);return}
/* slot 4, not 6: 6 is the sun's shadow map, and everything drawn after a person, the sea too, was shaded from this picture of face shapes (fix, 23 Dec 2026) */gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,xt);gl.uniform1i(pr.u.uXT,4);gl.activeTexture(gl.TEXTURE0);gl.uniform4f(pr.u.uXS,HMH.xs,F.sx,F.sy,F.sz)}catch(err){console.warn('mhxu',err)}}}

