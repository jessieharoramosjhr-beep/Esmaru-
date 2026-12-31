/* ===================== PROPS (furniture, services, workplaces) ===================== */
const PROP_TYPES={};const PROP_LIST=[];
const props=[];let propSeq=1;const pcell=new Map();const psolid=new Uint8Array(SX*SY*SZ);
const K={wood:C(166,118,68),woodD:C(104,72,42),iron:C(74,76,86),stone:C(142,140,134),stoneD:C(98,96,92),red:C(176,60,52),white:C(236,230,214),straw:C(220,190,100),gold:C(232,190,70),flame:C(255,170,60),blue:C(70,130,200),pink:C(226,120,150),green:C(70,140,64),cream:C(226,196,120),dark:C(44,36,30),clay:C(170,90,60),slate:C(86,98,118),pot:C(160,86,60)};
const bx=(x,y,z,w,h,d,c,em)=>[x,y+h/2,z,w,h,d,c,em?1:0];
function defP(id,label,cat,w,d,h,o,parts){const t=Object.assign({id,label,cat,w,d,h,hc:Math.ceil(h),cost:{},coin:0,upkeep:0,cmf:0,block:true,lvl:1,parts},o||{});PROP_TYPES[id]=t;PROP_LIST.push(t);return t}
defP('bed','Straw Bed','Home',1,2,1,{cost:{planks:3,fiber:3},cmf:6,desc:'A villager sleeps here. Needs an enclosed room with a door.'},[
 bx(0,0,0,.94,.25,1.9,K.woodD),bx(0,.25,.05,.84,.16,1.7,K.straw),bx(0,.41,-.35,.88,.06,1.0,K.red),bx(0,.41,.7,.6,.12,.35,K.white),bx(0,.1,.93,.94,.75,.1,K.wood),bx(0,.1,-.93,.94,.4,.08,K.wood)]);
defP('table','Table','Home',2,1,1,{cost:{planks:4},cmf:3},[bx(0,.72,0,1.9,.12,.9,K.wood),bx(-.8,0,-.35,.12,.72,.12,K.woodD),bx(.8,0,-.35,.12,.72,.12,K.woodD),bx(-.8,0,.35,.12,.72,.12,K.woodD),bx(.8,0,.35,.12,.72,.12,K.woodD),bx(-.4,.84,0,.3,.1,.3,K.clay),bx(.4,.84,.05,.22,.14,.22,K.white)]);
defP('chair','Chair','Home',1,1,1,{cost:{planks:2},cmf:2},[bx(-.22,0,-.22,.1,.42,.1,K.woodD),bx(.22,0,-.22,.1,.42,.1,K.woodD),bx(-.22,0,.22,.1,.42,.1,K.woodD),bx(.22,0,.22,.1,.42,.1,K.woodD),bx(0,.42,0,.58,.08,.58,K.wood),bx(0,.5,.26,.58,.6,.07,K.wood)]);
defP('stool','Stool','Home',1,1,1,{cost:{planks:1},cmf:1},[bx(-.17,0,-.17,.08,.36,.08,K.woodD),bx(.17,0,-.17,.08,.36,.08,K.woodD),bx(-.17,0,.17,.08,.36,.08,K.woodD),bx(.17,0,.17,.08,.36,.08,K.woodD),bx(0,.36,0,.5,.08,.5,K.wood)]);
defP('shelf','Bookshelf','Home',1,1,2,{cost:{planks:4},cmf:3},[bx(0,0,.33,.94,1.9,.1,K.woodD),bx(-.45,0,.1,.08,1.9,.5,K.wood),bx(.45,0,.1,.08,1.9,.5,K.wood),bx(0,.02,.1,.9,.07,.5,K.wood),bx(0,.62,.1,.9,.07,.5,K.wood),bx(0,1.22,.1,.9,.07,.5,K.wood),bx(0,1.84,.1,.9,.07,.5,K.wood),
 bx(-.25,.09,.1,.14,.45,.3,K.red),bx(0,.09,.1,.12,.4,.3,K.blue),bx(.25,.09,.1,.14,.45,.3,K.green),bx(-.2,.69,.1,.14,.4,.3,K.gold),bx(.15,.69,.1,.2,.4,.3,K.red),bx(.1,1.29,.1,.3,.35,.3,K.white)]);
defP('chest','Storage Chest','Home',1,1,1,{cost:{planks:5},cmf:2},[bx(0,0,0,.84,.5,.56,K.wood),bx(0,.5,0,.86,.14,.58,K.woodD),bx(0,0,-.285,.12,.55,.02,K.iron),bx(0,.34,-.3,.1,.1,.02,K.gold)]);
defP('barrel','Barrel','Home',1,1,1,{cost:{planks:3},cmf:1},[bx(0,0,0,.7,.85,.7,K.wood),bx(0,.14,0,.74,.08,.74,K.iron),bx(0,.62,0,.74,.08,.74,K.iron)]);
defP('rug','Woven Rug','Decor',2,2,.1,{cost:{fiber:6},cmf:4,block:false},[bx(0,0,0,1.9,.04,1.9,K.red),bx(0,.04,0,1.5,.03,1.5,K.cream),bx(0,.07,0,.9,.03,.9,K.red)]);
defP('hearth','Hearth','Home',1,1,2,{cost:{cobble:6},cmf:5,warm:1,light:1,emit:9,desc:'Warms the home. Villagers need one nearby on cold nights.'},[bx(0,0,.05,.98,.3,.88,K.stone),bx(-.38,.3,.05,.22,1.2,.88,K.stone),bx(.38,.3,.05,.22,1.2,.88,K.stone),bx(0,1.5,.05,.98,.25,.88,K.stone),bx(0,.3,.38,.6,1.2,.12,K.stoneD),bx(0,.3,.05,.4,.25,.3,K.flame,1),bx(0,1.75,.2,.6,.3,.5,K.stone)]);
defP('torch','Standing Torch','Decor',1,1,2,{cost:{stick:2,coal:1},cmf:1,light:1,emit:10},[bx(0,0,0,.14,1.5,.14,K.woodD),bx(0,1.5,0,.26,.12,.26,K.iron),bx(0,1.62,0,.18,.28,.18,K.flame,1)]);
defP('banner','Banner','Decor',1,1,3,{cost:{stick:2,fiber:3},cmf:2},[bx(0,0,0,.1,2.7,.1,K.woodD),bx(0,2.5,0,.7,.08,.08,K.woodD),bx(0,1.35,-.02,.55,1.15,.04,K.red),bx(0,1.8,-.05,.2,.2,.02,K.gold)]);
defP('planter','Flower Planter','Decor',1,1,1,{cost:{planks:1,dirt:2},cmf:2,block:false},[bx(0,0,0,.6,.35,.6,K.pot),bx(0,.35,0,.5,.04,.5,K.dark),bx(-.12,.39,0,.1,.28,.1,K.pink),bx(.12,.39,.08,.1,.22,.1,K.gold),bx(0,.39,-.12,.1,.3,.1,K.red)]);
defP('hay','Hay Bale','Decor',1,1,1,{cost:{fiber:4},cmf:1},[bx(0,0,0,.9,.6,.7,K.straw),bx(0,.05,0,.92,.1,.2,K.woodD),bx(0,.4,0,.92,.1,.2,K.woodD)]);
defP('door','Door','Home',1,1,2,{cost:{planks:2},block:false,tool:'door',desc:'Closes off a room so it counts as a home.'},[bx(-.46,0,0,.12,2,.22,K.wood),bx(.46,0,0,.12,2,.22,K.wood),bx(0,1.85,0,1.04,.2,.28,K.woodD),bx(-.4,0,.3,.06,1.85,.55,K.wood)]);
// services (Skylines style coverage)
defP('well','Village Well','Service',2,2,3,{coin:60,upkeep:2,lvl:1,svc:{t:'water',r:16},cmf:0,desc:'Fresh water. Covers homes within 16 blocks.'},[bx(0,0,-.8,1.9,.75,.3,K.stone),bx(0,0,.8,1.9,.75,.3,K.stone),bx(-.8,0,0,.3,.75,1.3,K.stone),bx(.8,0,0,.3,.75,1.3,K.stone),bx(0,.4,0,1.2,.05,1.2,K.blue),bx(-.8,.75,0,.12,1.5,.12,K.wood),bx(.8,.75,0,.12,1.5,.12,K.wood),bx(0,2.1,0,1.9,.14,1.1,K.clay),bx(0,1.9,0,.06,.3,.06,K.woodD),bx(0,1.55,0,.22,.22,.22,K.woodD)]);
defP('market','Market Stall','Service',2,1,2,{coin:80,upkeep:2,lvl:2,svc:{t:'market',r:14},job:{k:'merchant',n:1},desc:'Food and trade. Covers homes within 14 blocks and employs a merchant.'},[bx(0,0,.1,1.9,.7,.6,K.wood),bx(-.5,.7,.1,.4,.2,.4,K.red),bx(0,.7,.1,.4,.18,.4,K.gold),bx(.5,.7,.1,.4,.2,.4,K.green),bx(-.9,0,-.4,.1,2,.1,K.wood),bx(.9,0,-.4,.1,2,.1,K.wood),bx(-.72,1.9,-.05,.46,.1,1.2,K.red),bx(-.24,1.9,-.05,.46,.1,1.2,K.white),bx(.24,1.9,-.05,.46,.1,1.2,K.red),bx(.72,1.9,-.05,.46,.1,1.2,K.white)]);
defP('shrine','Wayside Shrine','Service',1,1,2,{coin:120,upkeep:3,lvl:3,svc:{t:'faith',r:18},light:1,emit:6,desc:'Calm and comfort. Raises wellbeing within 18 blocks.'},[bx(0,0,0,.8,.5,.8,K.stone),bx(0,.5,0,.4,.6,.4,K.stoneD),bx(0,1.1,0,.1,.18,.1,K.cream,1),bx(0,1.28,0,.9,.12,.9,K.slate)]);
defP('keg','Tavern Keg','Service',1,1,1,{coin:80,upkeep:2,lvl:3,svc:{t:'social',r:14},light:1,emit:5,desc:'A place to gather. Villagers visit in the evening.'},[bx(0,0,0,.9,.4,.7,K.woodD),bx(0,.4,0,.7,.7,.6,K.wood),bx(0,.55,-.33,.1,.1,.1,K.gold),bx(0,.7,0,.74,.08,.64,K.iron)]);
defP('watch','Watch Post','Service',1,1,4,{coin:90,upkeep:4,lvl:3,svc:{t:'safety',r:22},job:{k:'guard',n:1},desc:'Keeps the peace. A guard watches for trouble within 22 blocks.'},[bx(0,0,0,.3,3.2,.3,K.woodD),bx(0,3.2,0,1.0,.12,1.0,K.wood),bx(-.45,3.3,0,.06,.5,1.0,K.wood),bx(.45,3.3,0,.06,.5,1.0,K.wood),bx(0,3.7,.3,.06,.7,.06,K.woodD),bx(.2,3.8,.3,.4,.4,.04,K.red)]);
defP('clinic','Healers House','Service',3,3,3,{coin:180,upkeep:5,lvl:2,svc:{t:'health',r:24},job:{k:'healer',n:1},desc:'Healthcare coverage for nearby homes. Improves settlement wellbeing within 24 blocks.'},[bx(0,0,0,2.8,.35,2.8,K.stoneD),bx(0,.35,0,2.5,1.45,2.5,K.cream),bx(0,1.9,0,2.9,.18,2.9,K.red),bx(0,2.5,0,1.4,.95,1.4,K.white),bx(0,2.55,-.73,.32,.72,.06,K.red),bx(0,2.55,-.76,.06,.78,.08,K.red),bx(-.55,1.1,-1.28,.42,.6,.06,K.blue),bx(.55,1.1,-1.28,.42,.6,.06,K.blue)]);
defP('graveyard','Churchyard','Service',3,3,1,{coin:140,upkeep:3,lvl:2,svc:{t:'deathcare',r:22},desc:'A maintained burial ground that provides deathcare coverage within 22 blocks.'},[bx(0,0,0,2.8,.18,2.8,K.green),bx(-.65,.2,-.35,.42,.8,.12,K.stone),bx(-.65,.52,-.35,.12,.55,.14,K.stone),bx(.35,.2,.45,.42,.8,.12,K.stone),bx(.35,.52,.45,.12,.55,.14,K.stone),bx(.35,.95,.45,.6,.12,.12,K.stoneD),bx(0,.12,0,2.5,.05,2.5,K.green)]);
// workplaces
defP('chop','Woodcutter Post','Work',1,1,1,{coin:30,lvl:1,job:{k:'wood',n:2},desc:'Two villagers fetch wood from nearby trees.'},[bx(0,0,0,.6,.45,.6,K.cream),bx(0,.45,0,.5,.03,.5,K.straw),bx(.1,.45,0,.08,.45,.08,K.woodD),bx(.1,.8,0,.28,.18,.06,K.iron)]);
defP('quarry','Quarry Post','Work',1,1,2,{coin:40,lvl:2,job:{k:'stone',n:2},desc:'Two villagers gather stone.'},[bx(-.4,0,0,.1,1.1,.1,K.wood),bx(.4,0,0,.1,1.1,.1,K.wood),bx(0,1.0,0,.9,.08,.08,K.wood),bx(-.1,.5,0,.08,.5,.06,K.woodD),bx(-.1,.95,0,.4,.1,.08,K.iron),bx(.2,0,.1,.4,.25,.3,K.stone)]);
defP('hall','Village Hearthstone','Town',2,2,3,{fixed:1,emit:11,light:1,cmf:3,desc:'The heart of your settlement.'},[
 bx(-.8,0,-.8,.5,.3,.5,K.stone),bx(0,0,-.88,.6,.3,.4,K.stoneD),bx(.8,0,-.8,.5,.3,.5,K.stone),bx(.88,0,0,.4,.3,.6,K.stoneD),bx(.8,0,.8,.5,.3,.5,K.stone),bx(0,0,.88,.6,.3,.4,K.stone),bx(-.8,0,.8,.5,.3,.5,K.stoneD),bx(-.88,0,0,.4,.3,.6,K.stone),
 bx(0,.1,0,.7,.45,.7,K.flame,1),bx(.9,.3,.9,.1,3.1,.1,K.woodD),bx(.9,2.4,.55,.04,.8,.6,K.red),bx(0,.05,0,1.2,.1,1.2,K.dark)]);
for(const t of PROP_LIST){t.parts=t.parts.map(q=>q.slice())}
let propVerCount=0;
function propRotDims(t,rot){return(rot&1)?[t.d,t.w]:[t.w,t.d]}
function propCells(t,x,z,rot){const[W,D]=propRotDims(t,rot);const a=[];for(let dz=0;dz<D;dz++)for(let dx=0;dx<W;dx++)a.push([x+dx,z+dz]);return a}
function canPlaceProp(t,x,y,z,rot,ignoreFloor){
  for(const[cx,cz]of propCells(t,x,z,rot)){
    if(cx<1||cz<1||cx>=SX-1||cz>=SZ-1||y<1||y+t.hc>=SY)return'Out of bounds';
    const fb=world[IDX(cx,y-1,cz)];if(!fb||fb===WATER||!B[fb].solid)return'Needs solid ground';
    if(!ignoreFloor&&B[fb].leaf)return'Needs solid ground';
    for(let k=0;k<t.hc;k++){const b=world[IDX(cx,y+k,cz)];if(b&&!(B[b].bush))return'Something is in the way';if(pcell.has(IDX(cx,y+k,cz)))return'Another object is here'}}
  return null}
function addProp(id,x,y,z,rot,extra){const t=extra?.houseService1?Object.assign({},PROP_TYPES[id],{w:1,d:1,hc:0,block:false,parts:[],emit:0}):PROP_TYPES[id];const p=Object.assign({id:propSeq++,tid:id,t,x,y,z,rot:rot&3,cx:0,cz:0,lot:0},extra||{});
  const[W,D]=propRotDims(t,p.rot);p.cx=x+W/2;p.cz=z+D/2;p.W=W;p.D=D;
  for(const[cx,cz]of propCells(t,x,z,p.rot))for(let k=0;k<t.hc;k++){const i=IDX(cx,y+k,cz);pcell.set(i,p);if(t.block)psolid[i]=1}
  if(t.emit){const L={x:Math.floor(p.cx),y:y+(t.hc>1?1:0),z:Math.floor(p.cz),r:t.emit};p.lightKey='p'+p.id;lights.set(p.lightKey,L);relight(L.x,L.y,L.z,L.r)}
  props.push(p);worldVer++;if(t.camp)G.campus=1;if(t.svc&&(t.svc.t==='green'||t.svc.t==='refuse'))G.clean=1;return p}
function removeProp(p,refund,reason){ /* v105 codex: optional removal reason is an event only, never saved. */
  if(p.bpid)bpCancel(p.bpid);
  for(const[cx,cz]of propCells(p.t,p.x,p.z,p.rot))for(let k=0;k<p.t.hc;k++){const i=IDX(cx,p.y+k,cz);pcell.delete(i);psolid[i]=0}
  if(p.lightKey){const L=lights.get(p.lightKey);lights.delete(p.lightKey);if(L)relight(L.x,L.y,L.z,L.r)}
  const i=props.indexOf(p);if(i>=0){props.splice(i,1);if(reason==='break')HH.run('prop:break',{prop:p,actor:P});}worldVer++; /* v105 codex: report an actual break, not cleanup or moving. */
  if(refund&&!isCreative())for(const k in p.t.cost)giveItem(k,Math.max(1,Math.floor(p.t.cost[k]/2)),true)}
function clearProps(){props.length=0;pcell.clear();psolid.fill(0);for(const k of[...lights.keys()])if(typeof k==='string')lights.delete(k);propSeq=1}
function propsToSave(){return props.map(p=>[p.tid,p.x,p.y,p.z,p.rot,p.lot||0,p.ward||0,p.bpid||0,p.slv||1,p.bornDay||0,p.houseService1||0,p.visualYaw1??null])}
function propsFromSave(a){for(const q of a||[]){if(PROP_TYPES[q[0]])addProp(q[0],q[1],q[2],q[3],q[4],{lot:q[5]||0,ward:q[6]||0,bpid:q[7]||0,slv:q[8]||1,bornDay:q[9]||0,houseService1:q[10]||0,visualYaw1:q[11]??null})}}

function propAtCell(x,y,z){return pcell.get(IDX(x,y,z))||null}
/* draw */
function drawProps(){
  const far=(FARS[S.dist]||66)+6;/* v119 claudeA: FARS follows the fog */const fx=bmOn?bm.fx:camEx,fz=bmOn?bm.fz:camEz;const lim=bmOn?Math.max(60,bm.dist*1.6):far;
  for(const p of props){const dx=p.cx-fx,dz=p.cz-fz;if(dx*dx+dz*dz>lim*lim)continue;if(bmOn&&bm.clipY<900&&p.y>bm.clipY)continue;
    gl.uniform1f(progE.u.uSunF,sunFrac(Math.floor(p.cx),p.y+1,Math.floor(p.cz)));gl.uniform1f(progE.u.uBL,blight[IDX(clamp(Math.floor(p.cx),0,SX-1),clamp(p.y,0,SY-1),clamp(Math.floor(p.cz),0,SZ-1))]/10);
    const a=p.visualYaw1??p.rot*Math.PI/2,c=Math.cos(a),s=Math.sin(a);
    for(const q of p.t.parts){const lx=q[0],lz=q[2];setTRS(tA,p.cx+c*lx+s*lz,p.y+q[1],p.cz-s*lx+c*lz,a,q[3],q[4],q[5]);
      gl.uniformMatrix4fv(progE.u.uModel,false,tA);const col=q[6];gl.uniform4f(progE.u.uColor,col[0],col[1],col[2],1);gl.uniform1f(progE.u.uEmit,q[7]);gl.drawArrays(gl.TRIANGLES,0,cubeV.length/6)}}}
function drawGhostProp(t,x,y,z,rot,ok){const[W,D]=propRotDims(t,rot);const cx=x+W/2,cz=z+D/2;const a=rot*Math.PI/2,c=Math.cos(a),s=Math.sin(a);gl.uniform1f(progE.u.uEmit,1);
  for(const q of t.parts){const col=ok?[.55,.95,.6]:[.95,.4,.35];setTRS(tA,cx+c*q[0]+s*q[2],y+q[1],cz-s*q[0]+c*q[2],a,q[3],q[4],q[5]);gl.uniformMatrix4fv(progE.u.uModel,false,tA);gl.uniform4f(progE.u.uColor,col[0],col[1],col[2],.62);gl.drawArrays(gl.TRIANGLES,0,cubeV.length/6)}}
function useProp(p){
  if(useWild(p))return;if(lawUseProp(p))return;
  if(p.tid==='hall'){openTown();return}
  if(p.tid==='bed'){sleepNow({bed:p});return}
  if(p.tid==='hearth'||p.tid==='torch'){toast('hearth','Warm and safe here.',1800);return}
  if(p.tid==='chest'){openTown('stock');return}
  if(p.tid==='market'||p.tid==='stall'){openMarket(p);return}
  toast('prop',p.t.label+(p.t.desc?': '+p.t.desc:''),3000)}
function openMarket(p){
  if(!running)return;if(document.pointerLockElement)document.exitPointerLock();inMenu=true;paused=true;setHud(false);
  const merchant=villagers().find(e=>e.v.job&&e.v.job.k==='merchant');
  const goods=[['bread',4],['berries',2],['wheat',3],['planks',5],['cobble',4],['fiber',2]];
  const title=p.tid==='stall'?'Village Market':'Market Stall';
  const rows=goods.map(([id,price])=>`<div class="recipe"><img class="ico" src="${iconURL(id)}"><div><b>${ITEMS[id]?.label||id}</b><div class="need">${price} coins · You have ${inv[id]||0}</div></div><span><button data-buy="${id}" data-price="${price}">Buy 1</button> <button data-sell="${id}" data-price="${Math.max(1,Math.floor(price*.55))}" ${inv[id]?'':'disabled'}>Sell 1</button></span></div>`).join('');
  showScreen(`<div class="panel wide"><h2>${title}</h2><p>${merchant?merchant.v.name+' is tending the stall.':'No merchant is assigned; the market is operating on limited self-service.'} Trade goods with the settlement. Renown and standing affect how welcoming the town becomes.</p><div class="stats"><div><b>${town.coin}</b><span>coins</span></div><div><b>${town.reputation??50}</b><span>renown</span></div><div><b>${town.honor??0}</b><span>settler standing</span></div></div>${rows}<button class="btn pri" data-a="close">Leave market</button></div>`);
  scr.onclick=e=>{const b=e.target.closest('button');if(!b)return;sfx.ui();if(b.dataset.a==='close'){closePanel();return}
    if(b.dataset.buy){const id=b.dataset.buy,price=+b.dataset.price;if(town.coin<price){toast('market','You cannot afford that.',1800);return}town.coin-=price;giveItem(id,1,true);town.reputation=clamp((town.reputation??50)+.1,0,100);openMarket(p)}
    else if(b.dataset.sell){const id=b.dataset.sell,price=+b.dataset.price;if(!(inv[id]>0)){openMarket(p);return}takeItem(id,1);town.coin+=price;town.reputation=clamp((town.reputation??50)+.1,0,100);openMarket(p)}}
}
/* ===================== TOWN SIMULATION (Skylines style) ===================== */
const town={name:'Hearthmoor',stock:{},coin:400,level:1,pop:0,mood:60,tax:1,edicts:{watch:false,feast:false},hall:null,arriveT:18,honor:0,reputation:50,bounty:0,lawEvents:[],
 demand:{home:0,craft:0,market:0,farm:0},hist:[],reached:{},notes:[],inc:0,exp:0,lastInc:0,lastExp:0,beds:0,free:0,jobsOpen:0,unemp:0,foodN:0,lastDay:1,growT:6,anaT:0,anaVer:-1,statT:0,raidT:0,raidsStopped:0,builtLots:0,tithes:0};
const zone=new Uint8Array(SX*SZ),roadG=new Uint8Array(SX*SZ),lotAt=new Int32Array(SX*SZ);
const lots=[];let lotSeq=1;
const ZNAME=['None','Homes','Fields','Workshops','Market','Greenbelt','Dense Homes'];
const ZCOL=[null,[.42,.86,.46,.5],[.96,.82,.28,.5],[.92,.55,.22,.5],[.4,.68,.96,.5],[.3,.62,.3,.5]];
const TOWN_LEVELS=[{n:'Camp',pop:0},{n:'Hamlet',pop:4},{n:'Village',pop:12},{n:'Town',pop:24},{n:'Noble City',pop:40},{n:'Kingdom',pop:65},{n:'Golden Realm',pop:95}];
const FOODS=['cooked_meat','bread','berries','wheat','raw_meat'];
const NAMES=['Mara','Tobin','Elsa','Garrick','Wynne','Alder','Brisa','Corwin','Dara','Edric','Fenna','Gareth','Hilde','Ivo','Jora','Kell','Lysa','Merrick','Nessa','Osric','Perrin','Quill','Rowan','Sable','Tamsin','Ulric','Vera','Wystan','Yara','Zeb'];
const N6=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
let stockAdd/* 011 puts another in its place for a day when the islanders hold back bread: a constant made that day fail */=(id,n)=>{town.stock[id]=(town.stock[id]||0)+n;if(town.stock[id]<=0)delete town.stock[id]};
const idxXYZ=i=>{const y=(i/(SX*SZ))|0,r=i-y*SX*SZ,z=(r/SX)|0;return[r-z*SX,y,z]};
const gameHour=()=>(phaseOf(tod)*24+6)%24;
function foodCount(){} /* 1.10.2: replaced; the working version is at 011-phase-2c-v54-the-face-scan.js:2033 */
function eatFromStock(){} /* 1.10.2: replaced; the working version is at 011-phase-2c-v54-the-face-scan.js:2033 */
/* ---- ground helpers ---- */
const GROUNDB=new Set([GRASS,DIRT,STONE,SAND,BID.path,BID.cpath,BID.farm0,BID.farm1,BID.farm2,BID.farm3,BID.coal_ore,BID.iron_ore]);
function groundY(x,z){if(x<0||z<0||x>=SX||z>=SZ)return-1;for(let y=Math.min(SY-1,topAny[x+z*SX]);y>=0;y--)if(GROUNDB.has(world[IDX(x,y,z)]))return y;return-1}
function buildableCell(x,z){const g=groundY(x,z);if(g<SEA+2)return false;if(world[IDX(x,g+1,z)]===WATER)return false;const b=world[IDX(x,g,z)];return b===GRASS||b===DIRT||b===SAND}
const VEG=new Set([LEAVES,LOG,BID.bush]);
function scanRoads(){roadG.fill(0);for(let z=0;z<SZ;z++)for(let x=0;x<SX;x++){const g=groundY(x,z);if(g<0)continue;const b=world[IDX(x,g,z)];if(b===BID.path)roadG[x+z*SX]=1;else if(b===BID.cpath)roadG[x+z*SX]=2}roadT.fill(0);rasterNet()}
/* ---- roads and zones ---- */
function expandRoadCells(cells,width=1){
  if(width<=1||cells.length<2)return cells;
  const a=cells[0],b=cells[cells.length-1],horizontal=Math.abs(b[0]-a[0])>=Math.abs(b[1]-a[1]);
  const out=[],seen=new Set(),lo=-(Math.floor((width-1)/2)),hi=lo+width-1;
  for(const [x,z] of cells)for(let k=lo;k<=hi;k++){const q=horizontal?[x,z+k]:[x+k,z],key=q[0]+q[1]*SX;if(!seen.has(key)){seen.add(key);out.push(q)}}
  return out;
}

function paintRoad(cells,kind){let n=0,cost=0,blocked=0;const per=kind===2?3:1;
  for(const[x,z]of cells){if(x<2||z<2||x>=SX-2||z>=SZ-2||lotAt[x+z*SX]>0)continue;const g=groundY(x,z);if(g<SEA+1)continue;if(world[IDX(x,g+1,z)]===WATER)continue;
    if(roadG[x+z*SX]===kind)continue;const a=world[IDX(x,g+1,z)],b2=world[IDX(x,g+2,z)];if((a&&B[a].solid&&!B[a].bush)||(b2&&B[b2].solid&&!B[b2].bush)){blocked++;continue}
    if(!isCreative()&&town.coin<cost+per){toast('coin','Not enough coins for more road.',2500);break}
    cost+=per;setBlock(x,g,z,kind===2?BID.cpath:BID.path);if(world[IDX(x,g+1,z)]===BID.bush)setBlock(x,g+1,z,AIR);roadG[x+z*SX]=kind;if(zone[x+z*SX]!==2)zone[x+z*SX]=0;n++}
  if(!isCreative())town.coin-=cost;if(blocked)toast('tree','Trees are in the way. Chop them first.',3000);if(n){ovDirty=true;G.road=1;checkGoals()}return n}
function eraseRoad(cells){let n=0;for(const[x,z]of cells){if(!roadG[x+z*SX]||lotAt[x+z*SX]>0)continue;const g=groundY(x,z);if(g<0)continue;if(world[IDX(x,g,z)]===BID.path||world[IDX(x,g,z)]===BID.cpath){setBlock(x,g,z,GRASS);roadG[x+z*SX]=0;n++}}if(n)ovDirty=true;return n}
function paintZone(cells,kind){let n=0;
  for(const[x,z]of cells){if(x<3||z<3||x>=SX-3||z>=SZ-3)continue;const i=x+z*SX;if(lotAt[i]>0)continue;
    if(kind===0){if(zone[i]===2){const g=groundY(x,z);if(g>=0&&B[world[IDX(x,g,z)]].farm!==undefined)setBlock(x,g,z,GRASS)}if(zone[i]){zone[i]=0;n++}continue}
    if(roadG[i]||!buildableCell(x,z)){continue}
    if(kind!==2&&kind!==5&&!zoneOK(i))continue;
    if(kind===2){const g=groundY(x,z);if(world[IDX(x,g+1,z)]&&!B[world[IDX(x,g+1,z)]].bush)continue;if(world[IDX(x,g+1,z)])setBlock(x,g+1,z,AIR);setBlock(x,g,z,BID.farm0)}
    if(zone[i]!==kind){zone[i]=kind;n++}}
  if(n){ovDirty=true;G.zone=1;if(kind===2)G.post=1;checkGoals()}return n}
/* ---- land value and coverage ---- */
const LV_N=SX/4;const landV=new Float32Array(LV_N*LV_N);const waterNear=new Uint8Array(LV_N*LV_N);const treeValue=new Float32Array(LV_N*LV_N),roadNear=new Uint8Array(LV_N*LV_N),svcAsked=[];
function calcWaterNear(){for(let cz=0;cz<LV_N;cz++)for(let cx=0;cx<LV_N;cx++){let n=0;for(let dz=-8;dz<=8;dz+=4)for(let dx=-8;dx<=8;dx+=4){const x=cx*4+2+dx,z=cz*4+2+dz;if(x>=0&&z>=0&&x<SX&&z<SZ&&world[IDX(x,SEA,z)]===WATER)n++}waterNear[cx+cz*LV_N]=n>0?1:0}}
function services(t){const a=[];if(town.coin<0)return a;for(const p of props)if(p.t.svc&&p.t.svc.t===t&&svcLinked(p)&&svcWorks(p))a.push(p);return a}
let svcCache={};function rebuildSvcCache(){svcCache={};for(const t of['water','market','faith','social','safety','health','fire','learn','trade','refuse','green','deathcare','stable','school'])svcCache[t]=services(t)}
function covered(t,x,z){if(t==='safety'&&wardPolAt('watch',x,z))return true;const a=svcCache[t];if(!a)return false;const fr=fundR(t);for(const p of a){if(p.ward&&wardIdAt(x,z)!==p.ward)continue;const dx=p.cx-x,dz=p.cz-z;const r=(p.t.svc.r+(t==='safety'&&town.edicts.watch?5:0))*fr*svcMul(p);if(dx*dx+dz*dz<=r*r)return true}return false}
function computeLandValue(){rebuildSvcCache();const hx=town.hall?town.hall.cx:SX/2,hz=town.hall?town.hall.cz:SZ/2;treeValue.fill(0);
  // Trees make a place scenic, with a seasonal modifier: evergreen pines retain their
  // contribution while deciduous trees provide less visual cover in late autumn/winter.
  const season=Math.floor(((Math.max(1,dayCount)-1)%32)/8),deciduousFactor=[.95,1,.88,.62][season];
  for(const tr of treeCanopies){if(!treeHasCrown(tr))continue;const minX=clamp(Math.floor((tr.x-14)/4),0,LV_N-1),maxX=clamp(Math.floor((tr.x+14)/4),0,LV_N-1),minZ=clamp(Math.floor((tr.z-14)/4),0,LV_N-1),maxZ=clamp(Math.floor((tr.z+14)/4),0,LV_N-1);
    const scenicFactor=tr.pine?1:deciduousFactor;
    for(let cz=minZ;cz<=maxZ;cz++)for(let cx=minX;cx<=maxX;cx++){const d=Math.hypot(cx*4+2-tr.x,cz*4+2-tr.z);if(d<14)treeValue[cx+cz*LV_N]+=3.2*(1-d/14)*scenicFactor}}
  // Where roads are at all, in squares of four by four, asked once: the look over the 81 squares round a place is only taken where one of them can hold a road (28 Dec 2026, same numbers, docs/PERFORMANCE.md).
  roadNear.fill(0);for(let z=0,i=0;z<SZ;z++)for(let x=0;x<SX;x++,i++)if(roadG[i])for(let dz=-1,bx=x>>2,bz=z>>2;dz<=1;dz++)for(let dx=-1;dx<=1;dx++)if(bx+dx>=0&&bx+dx<LV_N&&bz+dz>=0&&bz+dz<LV_N)roadNear[bx+dx+(bz+dz)*LV_N]=1;
  svcAsked.length=0;for(const t in svcCache)if(svcCache[t].length||t==='safety')svcAsked.push(t);
  for(let cz=0;cz<LV_N;cz++)for(let cx=0;cx<LV_N;cx++){const x=cx*4+2,z=cz*4+2,vi=cx+cz*LV_N;let v=28;if(waterNear[vi])v+=10;v+=Math.min(16,treeValue[vi]);
    for(const t of svcAsked)if(covered(t,x,z))v+=9;
    let roadBonus=0;if(roadNear[vi])for(let dz=-4;dz<=4;dz++)for(let dx=-4;dx<=4;dx++){const rx=x+dx,rz=z+dz;if(rx<0||rz<0||rx>=SX||rz>=SZ||!roadG[rx+rz*SX])continue;const h=!!(roadG[rx-1+rz*SX]||roadG[rx+1+rz*SX]),vRoad=!!(roadG[rx+(rz-1)*SX]||roadG[rx+(rz+1)*SX]);let cross=0;if(h)cross+=(roadG[rx+(rz-1)*SX]?1:0)+(roadG[rx+(rz+1)*SX]?1:0);if(vRoad)cross+=(roadG[rx-1+rz*SX]?1:0)+(roadG[rx+1+rz*SX]?1:0);const dist=Math.abs(dx)+Math.abs(dz);const bonus=(cross>=4?9:cross>=2?7:6)*(1-dist/10);if(bonus>roadBonus)roadBonus=bonus}v+=Math.max(0,roadBonus);
    if(Math.hypot(x-hx,z-hz)<26)v+=10;landV[cx+cz*LV_N]=Math.min(100,v+wardLandBonus(x,z)-pollPenalty(x,z)+lotLVAt(x,z)+roadTypeLV(x,z)+civicLV(x,z))}}
const landAt=(x,z)=>landV[clamp(x>>2,0,LV_N-1)+clamp(z>>2,0,LV_N-1)*LV_N];
/* ---- materials ---- */
function haveAny(id){return(inv[id]||0)+(town.stock[id]||0)}
function canSpend(c){if(isCreative()||S.buildCost==='free')return true;for(const k in c)if(haveAny(k)<c[k])return false;return true}
function missingText(c){const m=[];for(const k in c){const n=c[k]-haveAny(k);if(n>0)m.push(n+' '+ITEMS[k].label)}return m.join(', ')}
function spend(c){if(isCreative()||S.buildCost==='free')return;for(const k in c){let n=c[k];const s=Math.min(n,town.stock[k]||0);if(s)stockAdd(k,-s);n-=s;if(n>0)takeItem(k,n)}}
/* ---- lots and auto-growing buildings ---- */
const HOME_SPEC=[null,{W:5,D:5,cost:{log:5,cobble:3},name:'Cottage'},{W:7,D:6,cost:{log:9,cobble:6},name:'Timber House'},{W:9,D:7,cost:{log:14,cobble:14},name:'Manor'},{W:11,D:8,cost:{log:22,cobble:18},name:'High-density Rowhouse'}];

function lw(lot,u,v){if(!Number.isInteger(lot.rot)){const q=FREE_BUILD.cell(u,v,lot.W,lot.D,(4-lot.rot)%4);return[lot.x+q[0],lot.z+q[1]];}const W=lot.W,D=lot.D;switch(lot.rot){case 0:return[lot.x+u,lot.z+v];case 2:return[lot.x+W-1-u,lot.z+D-1-v];case 1:return[lot.x+v,lot.z+W-1-u];default:return[lot.x+D-1-v,lot.z+u]}}
function lotCells(lot){if(!Number.isInteger(lot.rot))return FREE_BUILD.footprint(lot);const a=[];for(let v=0;v<lot.D;v++)for(let u=0;u<lot.W;u++)a.push(lw(lot,u,v));return a}
function LB(lot,u,v,y,b){const[x,z]=lw(lot,u,v);setBlock(x,lot.y+y,z,b)}
function lotProp(lot,id,u,v,er){const t=PROP_TYPES[id];let mx=1e9,mz=1e9;for(let dv=0;dv<t.d;dv++)for(let du=0;du<t.w;du++){const[x,z]=lw(lot,u+du,v+dv);mx=Math.min(mx,x);mz=Math.min(mz,z)}
  const rot=(lot.rot+(er||0))&3;if(canPlaceProp(t,mx,lot.y+1,mz,rot)!==null)return null;const p=addProp(id,mx,lot.y+1,mz,rot,{lot:lot.id});lot.props.push(p.id);return p}
function homeLevelForLand(v){return town.level>=5&&v>=82?4:town.level>=3&&v>=62?3:town.level>=2&&v>=44?2:1}
function findLot(kind,W,D,landTier=0){const cand=[];for(let i=0;i<zone.length;i++)if(zone[i]===kind&&!lotAt[i]&&(!landTier||kind!==1||homeLevelForLand(landAt(i%SX,(i/SX)|0))===landTier))cand.push(i);if(!cand.length)return null;
  for(let a=0;a<90;a++){const zi=cand[(Math.random()*cand.length)|0];let x=zi%SX,z=(zi/SX)|0;if(x<4||z<4||x>=SX-4||z>=SZ-4)continue;
    let best=null;for(let r=1;r<=5&&!best;r++)for(const[dx,dz,rot]of[[0,r,0],[0,-r,2],[r,0,1],[-r,0,3]]){const rx=x+dx,rz=z+dz;if(rx>=0&&rz>=0&&rx<SX&&rz<SZ&&roadG[rx+rz*SX]){best=[dx,dz,rot,r];break}}
    if(!best)continue;{const r0=best[3]-1;x+=Math.sign(best[0])*r0;z+=Math.sign(best[1])*r0}const rot=best[2];let x0,z0;
    if(rot===0){x0=x-(W>>1);z0=z-(D-1)}else if(rot===2){x0=x-(W>>1);z0=z}else if(rot===1){x0=x-(D-1);z0=z-(W>>1)}else{x0=x;z0=z-(W>>1)}
    const lot={id:0,kind,x:x0,z:z0,W,D,rot,y:0,props:[]};const cells=lotCells(lot);let ok=true,mn=99,mx=-99;const hs=[];
    for(const[cx,cz]of cells){const ci=cx+cz*SX;if(zone[ci]!==kind||lotAt[ci]||roadG[ci]||!buildableCell(cx,cz)){ok=false;break}const g=groundY(cx,cz);mn=Math.min(mn,g);mx=Math.max(mx,g);hs.push(g)}
    if(ok){const xs=cells.map(c=>c[0]),zs=cells.map(c=>c[1]);const X0=Math.min(...xs)-1,X1=Math.max(...xs)+1,Z0=Math.min(...zs)-1,Z1=Math.max(...zs)+1;for(let zz=Z0;zz<=Z1&&ok;zz++)for(let xx=X0;xx<=X1;xx++)if(xx>=0&&zz>=0&&xx<SX&&zz<SZ&&lotAt[xx+zz*SX]){ok=false;break}}
    if(!ok||mx-mn>5)continue;hs.sort((p,q)=>p-q);lot.y=hs[hs.length>>1];{const rg=groundY(x+Math.sign(best[0]),z+Math.sign(best[1]));if(rg>=0)lot.y=clamp(lot.y,rg-1,rg+1)}lot.road=best;return lot}
  return null}
function flattenLot(lot){for(const[x,z]of lotCells(lot)){const g=groundY(x,z);const gy=lot.y;
    for(let y=gy+1;y<=Math.min(SY-2,Math.max(g,gy)+14);y++){const b=world[IDX(x,y,z)];if(b&&(VEG.has(b)||GROUNDB.has(b)||b===BID.bush))setBlock(x,y,z,AIR)}
    for(let y=Math.max(1,Math.min(g+1,gy-1));y<=gy;y++){const b=world[IDX(x,y,z)];if(!b||b===WATER)setBlock(x,y,z,DIRT)}
    setBlock(x,gy,z,DIRT);lotAt[x+z*SX]=lot.id}}
function connectLot(lot){const[dx,dz,,r]=lot.road;const fx=Math.sign(dx),fz=Math.sign(dz);const[u0]=[lot.W>>1];const[ex,ez]=lw(lot,lot.doorU??(lot.W>>1),lot.D-1);
  for(let k=1;k<r;k++){const x=ex+fx*k,z=ez+fz*k;if(roadG[x+z*SX])break;const g=groundY(x,z);if(g<0)break;setBlock(x,g,z,BID.path);roadG[x+z*SX]=1;zone[x+z*SX]=0}ovDirty=true}
function startLot(lot,spec,label){lot.id=lotSeq++;lot.state='site';lot.t=0;lot.name=label;flattenLot(lot);lots.push(lot);
  for(let v=0;v<lot.D;v++)for(let u=0;u<lot.W;u++){const edge=u===0||v===0||u===lot.W-1||v===lot.D-1;LB(lot,u,v,0,BID.wfloor);if(edge&&(u===0||u===lot.W-1)&&(v===0||v===lot.D-1)){LB(lot,u,v,1,BID.beam);LB(lot,u,v,2,BID.beam)}}
  ovDirty=true;toast('grow','Builders have started a '+label+'.',3500)}
function roofGable(lot,y0,mat){for(let k=0;;k++){const u0=-1+k,u1=lot.W-k;if(u0>u1)break;for(let u=u0;u<=u1;u++)for(let v=-1;v<=lot.D;v++){if(k>0&&u!==u0&&u!==u1&&v!==-1&&v!==lot.D)continue;const[x,z]=lw(lot,u,v);const y=lot.y+y0+k;if(y>=SY-1)continue;const b=world[IDX(x,y,z)];if(!b||b===LEAVES||b===BID.bush)setBlock(x,y,z,mat)}}}
function wallRing(lot,m1,m2,hgt){for(let v=0;v<lot.D;v++)for(let u=0;u<lot.W;u++){const edge=u===0||v===0||u===lot.W-1||v===lot.D-1;if(!edge)continue;const corner=(u===0||u===lot.W-1)&&(v===0||v===lot.D-1);
    for(let y=1;y<=hgt;y++)LB(lot,u,v,y,corner?BID.beam:(y>hgt-1&&m2?m2:m1))}}
function finishHome(lot){const L=lot.level,sp=HOME_SPEC[lot.level],W=sp.W,D=sp.D;
  const wall=L>=3?BID.stone_brick:BID.plaster,top=L>=3?BID.plaster:0,roof=[0,BID.thatch,BID.shingle,BID.slate,BID.slate][L];
  for(let v=1;v<D-1;v++)for(let u=1;u<W-1;u++)LB(lot,u,v,0,L===3?BID.tfloor:BID.wfloor);
  wallRing(lot,wall,top,3);const dU=W>>1;lot.doorU=dU;
  // Late-game rowhouses have a genuine second storey and shared footprint, increasing housing capacity without block-based player construction.
  if(L===4){for(let v=1;v<D-1;v++)for(let u=1;u<W-1;u++)LB(lot,u,v,4,BID.tfloor);
    for(let v=0;v<D;v++)for(let u=0;u<W;u++)if(u===0||v===0||u===W-1||v===D-1){const corner=(u===0||u===W-1)&&(v===0||v===D-1);for(let yy=5;yy<=7;yy++)LB(lot,u,v,yy,corner?BID.beam:(yy===7?BID.plaster:BID.stone_brick))}
    for(const[u,v]of[[0,2],[0,5],[W-1,2],[W-1,5],[3,0],[7,0],[3,D-1],[7,D-1]])LB(lot,u,v,6,BID.window);
    roofGable(lot,8,BID.slate);
  }
  const wins=L===1?[[0,2],[W-1,2],[2,0]]:L===2?[[0,2],[0,4],[W-1,2],[W-1,4],[3,0]]:[[0,2],[0,4],[W-1,2],[W-1,4],[2,0],[6,0],[3,D-1],[5,D-1]];
  for(const[u,v]of wins)LB(lot,u,v,2,BID.window);
  LB(lot,dU,D-1,1,AIR);LB(lot,dU,D-1,2,AIR);LB(lot,dU,D-1,0,BID.cpath);
  // Exposed sill and lintel beams create a recognizable timber-framed medieval facade.
  for(let v=0;v<D;v++)for(let u=0;u<W;u++)if(u===0||v===0||u===W-1||v===D-1){
    const doorFront=v===D-1&&u===dU;
    if(!doorFront&&get(lw(lot,u,v)[0],lot.y+1,lw(lot,u,v)[1])!==AIR)LB(lot,u,v,1,BID.beam);
    LB(lot,u,v,3,BID.beam)
  }
  // Slightly wider eaves soften the roofline and help it read as a built roof, not a flat cap.
  roofGable(lot,4,roof);
  lotProp(lot,'door',dU,D-1,0);
  if(L===1){lotProp(lot,'bed',1,1,2);lotProp(lot,'bed',3,1,2);lotProp(lot,'hearth',2,1,2);lotProp(lot,'chair',1,3,0)}
  else if(L===2){lotProp(lot,'bed',1,1,2);lotProp(lot,'bed',3,1,2);lotProp(lot,'bed',5,1,2);lotProp(lot,'hearth',2,1,2);lotProp(lot,'shelf',4,1,2);lotProp(lot,'table',2,3,0);lotProp(lot,'chair',4,3,0);lotProp(lot,'chair',1,4,0)}
  else{lotProp(lot,'bed',1,1,2);lotProp(lot,'bed',3,1,2);lotProp(lot,'bed',5,1,2);lotProp(lot,'bed',7,1,2);lotProp(lot,'hearth',2,1,2);lotProp(lot,'hearth',6,1,2);lotProp(lot,'shelf',4,1,2);lotProp(lot,'table',3,3,0);lotProp(lot,'chair',2,3,0);lotProp(lot,'chair',5,3,0);lotProp(lot,'banner',7,4,0);lotProp(lot,'rug',1,4,0)}
  if(L===4){for(const[u,v]of[[1,1],[3,1],[5,1],[7,1],[9,1],[2,4],[5,4],[8,4]])lotProp(lot,'bed',u,v,4);lotProp(lot,'table',4,3,0);lotProp(lot,'chair',6,3,0)}
  lotProp(lot,'torch',Math.min(W-2,dU+1),D,0);lotProp(lot,'planter',Math.max(1,dU-1),D,0)}
function finishCraft(lot,key){const W=lot.W,D=lot.D;
  for(let v=0;v<D;v++)for(let u=0;u<W;u++)LB(lot,u,v,0,key==='stall'?BID.cpath:BID.path);
  for(const[u,v]of[[0,0],[W-1,0],[0,D-1],[W-1,D-1]])for(let y=1;y<=3;y++)LB(lot,u,v,y,BID.beam);
  const roof=key==='stall'?BID.shingle:BID.thatch;for(let v=-1;v<=D;v++)for(let u=-1;u<=W;u++){const[x,z]=lw(lot,u,v);const y=lot.y+4;const b=world[IDX(x,y,z)];if(!b||b===LEAVES)setBlock(x,y,z,roof)}
  lot.doorU=W>>1;
  if(key==='lumber'){lotProp(lot,'chop',2,1,0);lotProp(lot,'chop',1,2,0);lotProp(lot,'barrel',3,1,0);lotProp(lot,'hay',3,2,0)}
  else if(key==='quarry'){lotProp(lot,'quarry',1,1,0);lotProp(lot,'quarry',3,1,0);lotProp(lot,'barrel',2,3,0)}
  else{lotProp(lot,'market',1,1,0);lotProp(lot,'market',2,2,0);lotProp(lot,'barrel',0,2,0);lotProp(lot,'banner',4,1,0)}
  lotProp(lot,'torch',W>>1,D,0)}
function completeLot(lot){lot.state='done';lot.t=0;
  if(lot.key==='home')finishHome(lot);else finishCraft(lot,lot.key);
  town.builtLots++;ovDirty=true;worldVer++;sfx.chime();toast('built',(lot.name||'A building')+' is finished.',3500);G.lot=1;checkGoals()}


function tryUpgradeHome(lot){
  if(!lot||lot.key!=='home'||lot.state!=='done'||(lot.upgradeWait||0)>0||lot.level>=4)return false;
  const lv=landAt(lot.x+(lot.W>>1),lot.z+(lot.D>>1));
  const target=town.level>=5&&lv>=82?4:town.level>=3&&lv>=62?3:town.level>=2&&lv>=44?2:1;
  if(target<=lot.level)return false;
  const spec=HOME_SPEC[target],oldCells=lotCells(lot),oldSet=new Set(oldCells.map(([x,z])=>x+z*SX));
  const minX=Math.min(...oldCells.map(c=>c[0])),maxX=Math.max(...oldCells.map(c=>c[0]));
  const minZ=Math.min(...oldCells.map(c=>c[1])),maxZ=Math.max(...oldCells.map(c=>c[1]));
  const cx=(minX+maxX)/2,cz=(minZ+maxZ)/2;
  const newLot={...lot,W:spec.W,D:spec.D,props:[]};
  if(newLot.rot===0||newLot.rot===2){newLot.x=Math.round(cx-(spec.W-1)/2);newLot.z=Math.round(cz-(spec.D-1)/2)}
  else{newLot.x=Math.round(cx-(spec.D-1)/2);newLot.z=Math.round(cz-(spec.W-1)/2)}
  const cells=lotCells(newLot);let valid=true;
  for(const [x,z] of cells){const i=x+z*SX;if(x<3||z<3||x>=SX-3||z>=SZ-3||roadG[i]||(lotAt[i]&&lotAt[i]!==lot.id)){valid=false;break}
    if(!oldSet.has(i)&&(zone[i]!==1||!buildableCell(x,z))){valid=false;break}}
  if(!valid||!canSpend(spec.cost))return false;
  const oldName=lot.name||HOME_SPEC[lot.level].name;
  demolishLot(lot);newLot.id=0;newLot.level=target;newLot.key='home';newLot.kind=1;newLot.name=spec.name;newLot.state='site';newLot.t=0;newLot.upgradeWait=150;
  spend(spec.cost);startLot(newLot,spec,spec.name);connectLot(newLot);newLot.upgradeWait=150;
  town.reputation=clamp((town.reputation||50)+1,0,100);town.notes.unshift(oldName+' is being upgraded to a '+spec.name+'.');return true
}
function tickHomeUpgrades(dt){for(const l of lots){if(l.upgradeWait>0)l.upgradeWait=Math.max(0,l.upgradeWait-dt)}
  if(!town.hall||town.level<2)return;
  town.upgradeT=(town.upgradeT||0)-dt;if(town.upgradeT>0)return;town.upgradeT=18;
  for(const l of lots){if(l.key==='home'&&!l.plan&&l.state==='done'&&tryUpgradeHome(l))break}
}
function demolishLot(lot){const bq=bpOfLot(lot);if(bq){const qi=bps.indexOf(bq);if(qi>=0)bps.splice(qi,1);bpVer++}for(const p of props.filter(p=>p.lot===lot.id))removeProp(p,false);
  for(const[x,z]of lotCells(lot)){for(let y=lot.y+1;y<=lot.y+34&&y<SY;y++){const b=world[IDX(x,y,z)];if(b&&!NATURAL.has(b))setBlock(x,y,z,AIR)}lotAt[x+z*SX]=0}
  const i=lots.indexOf(lot);if(i>=0)lots.splice(i,1)}
/* ---- analysis: rooms, housing, jobs, demand ---- */
function roomOf(bed){const q=[IDX(bed.x,bed.y,bed.z)];const seen=new Set(q);let leak=false,h=0;
  while(h<q.length){const i=q[h++];const[x,y,z]=idxXYZ(i);if(y>topAny[x+z*SX]){leak=true;break}if(seen.size>900){leak=true;break}
    for(const[dx,dy,dz]of N6){const nx=x+dx,ny=y+dy,nz=z+dz;if(nx<0||nz<0||nx>=SX||nz>=SZ||ny<0||ny>=SY){leak=true;continue}const ni=IDX(nx,ny,nz);if(seen.has(ni))continue;const b=world[ni];if(b&&B[b].solid)continue;const pr=pcell.get(ni);if(pr&&pr.tid==='door')continue;seen.add(ni);q.push(ni)}}
  return{cells:seen,leak,size:seen.size}}
function analyzeHomes(){town.anaVer=worldVer;let beds=0;const rooms=[];
  for(const p of props){if(p.tid!=='bed')continue;beds++;if(p.room&&p.room.cells&&p.room.ver===worldVer)continue;
    let rm=null;for(const r of rooms)if(r.cells.has(IDX(p.x,p.y,p.z))){rm=r;break}
    if(!rm){rm=roomOf(p);rm.ver=worldVer;rm.props=[];rm.cmf=0;rm.warm=false;rm.light=false;rm.beds=0;
      if(!rm.leak&&rm.size>=6)for(const q of props)if(rm.cells.has(IDX(q.x,q.y,q.z))){rm.props.push(q);rm.cmf+=q.t.cmf;if(q.t.warm)rm.warm=true;if(q.t.light)rm.light=true;if(q.tid==='bed')rm.beds++}
      rm.ok=!rm.leak&&rm.size>=6;rooms.push(rm)}
    p.room=rm}
  planHomeRooms();town.beds=0;for(const p of props)if(p.tid==='bed'&&p.room&&p.room.ok)town.beds++}
function approachCells(bed){const set=new Set();const rm=bed.room;if(!rm||!rm.ok)return set;
  for(const[cx,cz]of propCells(bed.t,bed.x,bed.z,bed.rot))for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){const x=cx+dx,z=cz+dz,i=IDX(x,bed.y,z);if(rm.cells.has(i)&&standOK(x,bed.y,z))set.add(i)}
  return set}
function jobSlots(){const s=[];for(const p of props){if(p.t.job&&!(p.lot&&lotOf(p.lot)&&lotOf(p.lot).state!=='done')){const n=slotN(p);if(n>0)s.push({k:p.t.job.k,pid:p.id,n,p})}}
  const fn=Math.min(8,Math.ceil(farmCells.size/5));if(fn)s.push({k:'farm',pid:0,n:fn});return s}
const lotOf=id=>lots.find(l=>l.id===id);
const propById=id=>props.find(p=>p.id===id);
function villagers(){return ents.filter(e=>e.type==='villager'&&!e.dead)}

function computeDemand(){const d=town.demand,V=villagers().length;
  d.home=clamp((town.free<=0?42:-18*town.free)+(town.jobsOpen>0?24:0)+(town.mood-52)*.7+(foodCount()>=V?10:-30),-100,100);
  d.craft=clamp((town.unemp>0?26+12*town.unemp:-22)+((town.stock.log||0)<12?18:0)+((town.stock.cobble||0)<8?10:0),-100,100);
  let merch=0;for(const e of villagers())if(e.v.job&&e.v.job.k==='merchant')merch++;
  d.market=clamp(V>=5?(merch<V/5?36+8*(V/5-merch):-12):-60,-100,100);
  d.farm=clamp(foodCount()<V*3?40:-20,-100,100);extraDemand(d,V)}
/* ---- mood ---- */
function moodOf(e){const v=e.v;let m=50;const R=[];const add=(n,t)=>{m+=n;R.push([n,t])};
  const bed=propById(v.home);
  if(!bed)add(-18,'No bed of their own. Build a house or a bed in a closed room with a door.');
  else if(!bed.room||!bed.room.ok)add(-12,'Their home is not closed in. It needs walls, a roof and a door.');
  else{const rm=bed.room;add(Math.min(20,Math.round(rm.cmf*1.4/Math.max(1,rm.beds))),'Comfortable home');
    if(rm.warm)add(6,'Warm hearth');else add(-6,'Cold home. A hearth would help.');if(!rm.light)add(-4,'Dark home. Add a torch or hearth.')}
  const fn=foodCount(),V=Math.max(1,town.pop);
  if(!v.fed)add(-16,'Went hungry today. The stockpile is out of food.');else if(fn>=V*2)add(4,'Well fed');
  const hx=bed?bed.cx:e.x,hz=bed?bed.cz:e.z;
  if(town.level>=2){if(covered('water',hx,hz))add(6,'Fresh water nearby');else add(-6,'No well in reach of home');if(covered('health',hx,hz))add(5,'Healthcare nearby');else add(-2,'No healthcare nearby');if(covered('deathcare',hx,hz))add(3,'Burial care nearby')}
  if(covered('faith',hx,hz))add(5,'Peaceful shrine nearby');if(covered('market',hx,hz))add(4,'Market nearby');if(covered('social',hx,hz))add(5,'Tavern nearby');
  if(hasEnemies()){if(covered('safety',hx,hz)||town.edicts.watch)add(5,'Feels safe');else if(town.level>=2)add(-3,'No watch post covers home')}
  if(v.job)add(4,'Has work: '+JOBNAME[v.job.k]);else if(town.level>=2)add(-3,'No work available. Try a Workshop zone.');
  if(town.edicts.feast)add(6,'Harvest Feast');if(town.tax===0)add(3,'Low tithes');if(town.tax===2)add(-6,'High tithes');
  if(town.coin<0)add(-6,'The treasury is empty');
  extraMood(e,bed,add);v.mood=clamp(m,0,100);v.reasons=R}
const JOBNAME={wood:'woodcutter',stone:'stone gatherer',farm:'farmer',merchant:'merchant',guard:'guard',smith:'smith',tanner:'tanner',miller:'miller',collector:'rubbish collector',master:'chancellor',student:'scholar in training',apprentice:'apprentice',archivist:'archivist',cook:'refectory cook',athlete:'varsity athlete',healer:'healer',warden:'fire warden',scribe:'scribe',trader:'trader'};
function advisor(){const N=[];const V=villagers();
  if(!town.hall)return N;
  let roads=0;for(let i=0;i<roadG.length;i+=7)if(roadG[i])roads++;
  if(!roads)N.push('Build a road with the Roads tool. Buildings grow beside roads.');
  let zn=0;for(let i=0;i<zone.length;i++)if(zone[i]===1){zn++;break}
  if(roads&&!zn)N.push('Paint a Homes zone next to a road and houses will start to grow.');
  if(town.waitMat)N.push('Waiting on materials for a '+town.waitFor+': need '+town.waitMat+'. Chop trees or mine stone, or add a Woodcutter Post.');
  const homeless=V.filter(e=>!e.v.home).length;if(homeless)N.push(homeless+' villager'+(homeless>1?'s have':' has')+' no bed. Zone more Homes or build a house.');
  if(town.level>=2&&V.length){let nowell=0;for(const e of V){const b=propById(e.v.home);if(b&&!covered('water',b.cx,b.cz))nowell++}if(nowell)N.push(nowell+' home'+(nowell>1?'s':'')+' too far from a well. Place a Village Well (Services).')}
  if(town.coin<60)N.push('Coins are low. Add a Market zone, or raise tithes in Budget.');
  if(town.unemp>0&&V.length>2)N.push(town.unemp+' villager'+(town.unemp>1?'s':'')+' without work. Paint a Workshops or Fields zone.');
  if(foodCount()<V.length*2&&V.length)N.push('Food is running low. Paint a Fields zone or collect berries.');
  if(hasEnemies()&&town.level>=2&&!services('safety').length)N.push('Nights are dangerous. Place a Watch Post (Services) so guards defend the town.');
  if(town.level>=2&&V.length&&!services('health').length)N.push('Your growing settlement has no healthcare. Build a Healers House in Services.');
  if(town.level>=3&&V.length&&!services('deathcare').length)N.push('Your town has no deathcare coverage. Reserve land for a Churchyard (Services).');
  if(V.some(e=>e.v.home&&(!propById(e.v.home)||!propById(e.v.home).room||!propById(e.v.home).room.ok)))N.push('Some homes are not enclosed. Check walls, roof and door.');
  const nx=TOWN_LEVELS[town.level];if(nx)N.push('Next milestone: '+nx.n+' at '+nx.pop+' villagers.');
  const X=advisorExtra();return X.concat(N).slice(0,6)}
/* ---- per-day economy ---- */

function checkMilestones(){let lv=0;for(let i=0;i<TOWN_LEVELS.length;i++)if(town.pop>=TOWN_LEVELS[i].pop)lv=i;
  if(lv>town.level-1){town.level=lv+1;const t=TOWN_LEVELS[lv];sfx.chime();toast('lvl','Milestone: '+t.n+'! New buildings are available.',6000);if(lv===1)G.hamlet=1;if(lv===2)G.village=1;if(lv===4)toast('nobleearthworks','Noble City charter granted: terrain-shaping public works are now available, at a substantial cost.',6000);G.level=lv+1;syncTerrainButton();checkGoals()}}
/* ---- main town tick ---- */
let pathBudget=3;
function townTick(dt,realDt){
  if(!town.hall){pathBudget=3;return}/* Esmaru 1.1: without a hall (the empty sandbox) the path budget was never refilled, so after three routes nobody could walk anywhere */
  if(dayCount!==town.lastDay){const n=dayCount-town.lastDay;town.lastDay=dayCount;if(n>0&&n<4&&villagers().length)settleDay()}
  town.anaT-=dt;
  if(town.anaVer!==worldVer&&town.anaT<=0){town.anaT=1.2;analyzeHomes()}
  town.statT-=dt;
  if(town.statT<=0){town.statT=3;const V=villagers();town.pop=V.length;
    if(town.statT>-1){}
    computeLandValue();assignHomes();assignJobs();for(const e of V)moodOf(e);
    town.mood=V.length?Math.round(V.reduce((a,e)=>a+e.v.mood,0)/V.length):60;town.foodN=foodCount();computeDemand();town.notes=advisor();checkMilestones();
    if(town.mood>=70&&town.pop>=3){G.mood=1}checkGoals();updateTownChip()}
  // Keep the economic timers on the calendar. Navigation, combat and
  // feedback still advance at real speed. Managed homes use dayCount.
  const calendarDt=dt*10/S.dayLen;
  // lots under construction
  for(const l of lots)if(l.state==='site'&&!l.bpid){l.t+=isCreative()?dt:calendarDt;if(l.t>=(isCreative()?4:22))completeLot(l)}
  // Homes in valuable, well-developed neighborhoods automatically upgrade when the town can afford the materials.
  tickHomeUpgrades(calendarDt);
  // growth
  town.growT-=calendarDt;if(town.growT<=0){town.growT=7;
    const d=town.demand;if(d.home>8)tryGrow(1);if(d.craft>8)tryGrow(3);if(d.market>8)tryGrow(4);if(d.dmarket>8)tryGrow(7);if(d.office>8)tryGrow(8);if(d.dense>8)tryGrow(6)}
  // farm growth
  town.farmT=(town.farmT||0)-calendarDt;if(town.farmT<=0){town.farmT=5;const gm=growthMul();for(const i of farmCells){const b=world[i];const f=B[b].farm;if(f===1&&Math.random()<5/45*gm*fertMul(i)||f===2&&Math.random()<5/60*gm*fertMul(i)){const[x,y,z]=idxXYZ(i);setBlock(x,y,z,f===1?BID.farm2:BID.farm3)}}}
  // immigration
  town.arriveT-=calendarDt;if(town.arriveT<=0){town.arriveT=(town.pop<4?30:55)*immigMul();
    if(town.free>0&&town.pop<110&&(town.pop<3||(town.mood>=45&&foodCount()>=2)))spawnNewcomer()}
  // raids
  extraTick(dt);raidTick(dt);
  pathBudget=3}
function spawnNewcomer(){const hh=town.hall||{cx:P.x,cz:P.z},hx=hh.cx,hz=hh.cz;{const cs=connectedSpawn();if(cs){const y=surfaceY(cs[0],cs[1]);if(y>SEA+1){const e=spawnMob('villager',cs[0],y,cs[1]);initVillager(e);toast('arrive',e.v.name+' came along the Ferry Road looking for a home.',5000);sfx.chime();G.vill=1;checkGoals();return e}}}
  for(let a=0;a<30;a++){const an=Math.random()*6.28,r=24+Math.random()*8;const x=hx+Math.cos(an)*r,z=hz+Math.sin(an)*r;const y=surfaceY(x,z);if(y<SEA+1)continue;if(!standOK(Math.floor(x),y,Math.floor(z)))continue;
    const e=spawnMob('villager',x,y,z);initVillager(e);toast('arrive',e.v.name+' has arrived and is looking for a home.',5000);sfx.chime();G.vill=1;checkGoals();return e}
  return null}
function initVillager(e,saved){const hats=[[.75,.55,.25],[.3,.5,.3],[.55,.3,.25],[.3,.3,.5],[.8,.75,.5]];
  e.v=Object.assign({name:NAMES[(Math.random()*NAMES.length)|0],tint:[.36+Math.random()*.4,.3+Math.random()*.35,.28+Math.random()*.35],hat:hats[(Math.random()*hats.length)|0],job:null,home:null,mood:60,reasons:[],act:'Looking around',cur:'idle',phase:0,timer:0,path:null,pi:0,gk:null,pf:false,pfT:0,sleeping:false,fed:true,stuck:0,lx:e.x,lz:e.z,lt:0,spot:null,eatDay:0},saved||{});
  e.tint=e.v.tint;e.hatc=e.v.hat}
/* ---- raids (survival) ---- */
function raidTick(dt){if(!hasEnemies()||town.pop<3||gentleNow()||!town.hall)return;
  if(typeof raidOutcomes69==='function'){raidOutcomes69(dt);return}
  const night=skyDay()<.3;
  if(night&&town.raidT<=0&&dayCount>=2){town.raidT=1e9;const n=Math.min(1+((town.pop/6)|0),4);let c=0;
    for(let k=0;k<12&&c<n;k++){const spot=raidPoint66();if(!spot)continue;const{x,y,z}=spot;const e=spawnMob('husk',x,y,z);e.raid=true;c++}
    if(c)toast('raid','The Pale are drifting toward the village. Guards and torches will hold them off.',6000)}
  if(!night&&skyDay()>.6)town.raidT=0;
  for(const e of ents){if(!e.raid||e.dead)continue;const d=Math.hypot(e.x-town.hall.cx,e.z-town.hall.cz);
    if(d<5.5){e.dead=true;const lost=Math.min(foodCount(),2+town.level);for(let k=0;k<lost;k++)eatFromStock();burstCol(e.x,e.y+1,e.z,[.5,.7,.4],8,3);toast('pillage','The Pale got into the stockpile and took '+lost+' food. Place a Watch Post to stop them.',5000)}}}
/* ===================== VILLAGERS: pathfinding + daily life ===================== */
function standOK(x,y,z){if(x<1||z<1||x>=SX-1||z>=SZ-1||y<1||y>=SY-2)return false;const fb=world[IDX(x,y-1,z)];if(!fb||fb===WATER||!B[fb].solid)return false;return!solidAt(x,y,z)&&!solidAt(x,y+1,z)}
class Heap{constructor(){this.a=[]}push(k,v){const a=this.a;a.push([k,v]);let i=a.length-1;while(i>0){const p=(i-1)>>1;if(a[p][0]<=a[i][0])break;[a[p],a[i]]=[a[i],a[p]];i=p}}
  pop(){const a=this.a;const t=a[0];const l=a.pop();if(a.length){a[0]=l;let i=0;for(;;){let c=i*2+1;if(c>=a.length)break;if(c+1<a.length&&a[c+1][0]<a[c][0])c++;if(a[i][0]<=a[c][0])break;[a[i],a[c]]=[a[c],a[i]];i=c}}return t}get size(){return this.a.length}}
/* pause (29 Dec 2026): {until} lets a long search lie down when the clock says so. It then answers with pause itself; ask again with the same words and a later until, and it goes on where it was (one search across the
   island is 25 ms and more, docs/PERFORMANCE.md). Without it nothing is different. */
function findPath(sx,sy,sz,isGoal,gx,gy,gz,maxN,hw,avoid,pause){const kept=pause?pause.kept:null;if(kept){hw=kept.hw;pause.kept=null}const hk=hw||.55;
  let s=-1;for(const dy of[0,-1,1,-2]){if(standOK(sx,sy+dy,sz)){s=IDX(sx,sy+dy,sz);break}}if(s<0)return null;if(isGoal(s))return[];
  /* a laid path's own cells are in roadFoot (008); roadT/roadG mark only its verges, so read both (fix, 16 Dec) */const RFo=window.__roadFoot16||null;const open=kept?kept.open:new Heap(),g=kept?kept.g:new Map([[s,0]]),par=kept?kept.par:new Map(),closed=kept?kept.closed:new Set();/* the estimate is scaled to a step on a path (.55), not on grass: at .8 it overestimated any route along a path, and the search went straight across the grass beside it (fix, 16 Dec) */const hf=(x,y,z)=>(Math.abs(x-gx)+Math.abs(z-gz)+Math.abs(y-gy)*.5)*hk;if(!kept)open.push(hf(sx,sy,sz),s);let n=kept?kept.n:0;const n0=n;
  while(open.size&&n<maxN){if(pause&&n!==n0&&!(n&31)&&performance.now()>pause.until){pause.kept={open,g,par,closed,n,hw};return pause}const[,cur]=open.pop();if(closed.has(cur))continue;closed.add(cur);n++;
    if(isGoal(cur)){const p=[];let c=cur;while(c!==s){p.push(c);c=par.get(c)}return p.reverse()}
    const[x,y,z]=idxXYZ(cur);const gc=g.get(cur);
    for(let d=0;d<4;d++){const nx=x+(d===0)-(d===1),nz=z+(d===2)-(d===3);if(nx<1||nz<1||nx>=SX-1||nz>=SZ-1||avoid?.has(nx+nz*SX))continue;
      for(const dy of[0,1,-1,-2,-3]){const ny=y+dy;if(!standOK(nx,ny,nz))continue;if(dy===1&&solidAt(x,y+2,z))continue;if(dy<0&&(solidAt(nx,y,nz)||solidAt(nx,y+1,nz)))continue;
        const ni=IDX(nx,ny,nz);if(closed.has(ni))break;const fb=world[IDX(nx,ny-1,nz)];
        /* Jessie, 16 Dec: "Make sure that npcs actually walk on the paths I've never seen them do it". Laid paths are the road
           network (roadT/roadG cells over grass), not 'path' blocks, so the search never saw them: a step on a path now costs
           about half a step through the grass, a little less on a better road, so people keep to the paths (fix, 16 Dec) */
        const ri=nx+nz*SX,rt=roadT[ri]&15,onRoad=rt?.5/((RT[rt]&&RT[rt].spd)||1):(roadG[ri]||(RFo&&RFo[ri]))?.55:0;
        const cost=gc+(onRoad||((fb===BID.path||fb===BID.cpath)?.65:(window.TREAD16?TREAD16.cost(ri):1)))+(dy?dy<-1?dy<-2?14:5:.4:0);/* a drop of two or three blocks is a leap off a bank: only where there is no other way (31 Dec) */
        if(!g.has(ni)||cost<g.get(ni)){g.set(ni,cost);par.set(ni,cur);open.push(cost+hf(nx,ny,nz),ni)}break}}}
  /* the even estimate explores wider: if it runs out of steps on broken ground, search again the old, greedier way so a route is still found */
  return hw?null:findPath(sx,sy,sz,isGoal,gx,gy,gz,maxN,.8,avoid,pause)}
const nearGoal=(cx,cz,cy,r)=>id=>{const[x,y,z]=idxXYZ(id);return Math.abs(x+.5-cx)<=r&&Math.abs(z+.5-cz)<=r&&Math.abs(y-cy)<=3};
function rescueVillager(e){const h=town.hall;if(!h||Math.hypot(e.x-h.cx,e.z-h.cz)<7)return;for(let r=3;r<10;r++)for(let k=0;k<12;k++){const a=k/12*6.283;const x=Math.floor(h.cx+Math.cos(a)*r),z=Math.floor(h.cz+Math.sin(a)*r);const g=groundY(x,z);if(g<0)continue;if(standOK(x,g+1,z)){e.x=x+.5;e.z=z+.5;e.y=g+1.02;e.vy=0;e.v.path=null;e.v.pf=false;return}}}
function goTo(e,key,mk,dt){const v=e.v;
  if(v.gk!==key){v.gk=key;v.path=null;v.pi=0;v.pf=false;v.pfT=0}
  /* A completed route is not arrival forever: combat, crowds and moving
     destinations can displace a person after the last waypoint. */
  if(v.path&&v.pi>=v.path.length){const sp=mk();if(!sp||!sp.goal(IDX(Math.floor(e.x),Math.floor(e.y+.05),Math.floor(e.z)))){v.path=null;v.pi=0;}}
  if(v.pf){v.pfT+=dt;if(v.pfT>8){v.pf=false;v.path=null;v.pfT=0}return'fail'}
  if(v.riding)return'moving';
  if(!v.path){if(pathBudget<=0)return'wait';pathBudget--;const sp=mk();if(sp&&tryRide(e,sp.gx,sp.gz))return'moving';if(!sp){v.pf=true;return'fail'}
    let p=findPath(Math.floor(e.x),Math.floor(e.y+.05),Math.floor(e.z),sp.goal,sp.gx,sp.gy,sp.gz,2600);v.wp=0;
    /* 1.12.2: the search above covers about 25-30 blocks. For a longer walk, head for a reachable point on the way and search again from there */
    if(p===null){p=wayPath1122(e,sp);if(p)v.wp=1}
    if(p===null){v.pf=true;v.pfN=(v.pfN||0)+1;if(v.pfN>=3){v.pfN=0;rescueVillager(e)}return'fail'}v.pfN=0;v.path=p;v.pi=0}
  if(v.pi>=v.path.length){if(v.wp){v.wp=0;v.path=null;return'moving'}return'arrived'}followStep(e,dt);if(v.pi>=v.path.length&&v.wp){v.wp=0;v.path=null;return'moving'}return v.pi>=v.path.length?'arrived':'moving'}
function wayPath1122(e,sp){const sx=Math.floor(e.x),sy=Math.floor(e.y+.05),sz=Math.floor(e.z),dx=sp.gx-e.x,dz=sp.gz-e.z,d=Math.hypot(dx,dz);if(!(d>18))return null;const a0=Math.atan2(dz,dx);
  for(const r of[17,10])for(const da of[0,.55,-.55,1.1,-1.1]){const a=a0+da,x=Math.floor(e.x+Math.cos(a)*r),z=Math.floor(e.z+Math.sin(a)*r),g=groundY(x,z);if(g<0)continue;let y=g+1;if(!standOK(x,y,z))continue;
    const p=findPath(sx,sy,sz,nearGoal(x+.5,z+.5,y,1.5),x,y,z,1800);if(p&&p.length)return p}
  return null}
function villagerPace103(e,tx,tz){
  if(!e||e.type!=='villager')return null;
  const d=Math.hypot((tx??e.x)-e.x,(tz??e.z)-e.z);
  const hr=typeof gameHour==='function'?gameHour():12;
  const v=e.v||{};
  let kind='walk';
  if(v.cur==='idle'||v.cur==='social')kind='stroll';
  if(v.cur==='work'&&hr>=8.5)kind='hurry';
  if(v.cur==='sleep'&&hr>=22)kind='hurry';
  if(v.cur==='eat'&&hr>=6.7)kind='hurry';
  if(v.cur==='home'&&hr>=20.8)kind='hurry';
  if(d>28)kind='hurry';
  if(v.report||v.cur==='report')kind='hurry';
  return villagerWalkSpeed103(e,kind);
}
function safeStandTeleport103(e,x,y,z){
  const tryAt=(X,Y,Z)=>{if(typeof standOK==='function'&&!standOK(Math.floor(X),Math.floor(Y),Math.floor(Z)))return false;if(typeof accessStand63==='function'){const p=accessStand63(Math.floor(X),Math.floor(Z),Y);if(p){e.x=p.x;e.z=p.z;e.y=p.y;e.vy=0;return true}return false}e.x=X;e.z=Z;e.y=Y;e.vy=0;return true};
  if(tryAt(x+.5,y+.02,z+.5))return true;
  for(const[dx,dz] of[[1,0],[-1,0],[0,1],[0,-1],[2,0],[-2,0],[0,2],[0,-2]])if(tryAt(x+dx+.5,y+.02,z+dz+.5))return true;
  return false;
}
function followStep(e,dt){const v=e.v;const id=v.path[v.pi];const[x,y,z]=idxXYZ(id);const tx=x+.5,tz=z+.5;
  if(Math.hypot(tx-e.x,tz-e.z)<.38&&Math.abs(e.y-y)<1.5){v.pi++;return}
  const walk=villagerPace103(e,tx,tz);const sp=(walk!=null?walk:e.def.speed)*roadSpeed(x,z)*trafficSlow(x,z)*(v.sick>0?.7:1);
  steer(e,tx,tz,sp,dt);e.wantSp=crossingPace11410(e,e.wantSp);addTraffic(x,z,dt,e);
  v.lt+=dt;if(v.lt>2){const mv=Math.hypot(e.x-v.lx,e.z-v.lz);v.lx=e.x;v.lz=e.z;v.lt=0;if(mv<.4&&dt>0){v.stuck++;if(v.stuck>=2){if(!safeStandTeleport103(e,x,y,z)){e.x=tx;e.z=tz;e.y=y+.02;e.vy=0}v.stuck=0;v.pi++}}else v.stuck=0}}
const hallGoal=()=>{const h=town.hall;if(!h)return null;/* Esmaru 1.1: no hall in the empty sandbox */return{goal:nearGoal(h.cx,h.cz,h.y,3),gx:h.cx,gy:h.y,gz:h.cz}};
const propGoal=(p,r)=>()=>({goal:nearGoal(p.cx,p.cz,p.y,r),gx:p.cx,gy:p.y,gz:p.cz});
function randStand(cx,cz,rad){for(let k=0;k<10;k++){const x=Math.floor(cx+(Math.random()*2-1)*rad),z=Math.floor(cz+(Math.random()*2-1)*rad);const g=groundY(x,z);if(g<SEA+1)continue;if(standOK(x,g+1,z))return[x,g+1,z]}return null}
function wander(e,dt,cx,cz,rad,act){const v=e.v;v.act=act;
  if(v.phase===0){const t=randStand(cx,cz,rad);if(!t){v.timer+=dt;return}v.target=t;v.phase=1;v.wk='w'+((Math.random()*1e6)|0)}
  if(v.phase===1&&!v.target)v.phase=0;
      if(v.phase===1){const t=v.target;const st=goTo(e,v.wk,()=>({goal:id=>id===IDX(t[0],t[1],t[2]),gx:t[0],gy:t[1],gz:t[2]}),dt);
    if(st==='arrived'||st==='fail'){v.phase=2;v.timer=2+Math.random()*6}}
  else if(v.phase===2){v.timer-=dt;if(v.timer<=0)v.phase=0}}
function sleepIn(e,bed){const v=e.v;v.sleeping=true;e.hidden=true;e.x=bed.cx;e.z=bed.cz;e.y=bed.y+.3;e.vx=e.vz=e.vy=0}
function doorStandOf103(hd){if(!hd)return null;if(typeof accessStand63==='function'){const p=accessStand63(Math.floor(hd.x),Math.floor(hd.z),hd.y);if(p)return p;const q=accessStand63(Math.floor(hd.x),Math.floor(hd.z),hd.y+1);if(q)return q}return{x:hd.x+.5,y:hd.y+.02,z:hd.z+.5}}
function wake(e){const v=e.v;v.sleeping=false;v.inside=false;e.hidden=false;const bed=propById(v.home);const hd=bed&&homeDoor(bed);if(hd){const st=doorStandOf103(hd);e.x=st.x;e.z=st.z;e.y=st.y;e.vy=0;return}if(bed){const a=[...approachCells(bed)];if(a.length){const[x,y,z]=idxXYZ(a[0]);if(typeof safeStandTeleport103==='function'&&safeStandTeleport103(e,x,y,z)){return}e.x=x+.5;e.z=z+.5;e.y=y+.02}}e.vy=0}
function treeSpots(cx,cz,rad){const a=[];for(let z=Math.max(2,Math.floor(cz-rad));z<Math.min(SZ-2,cz+rad);z++)for(let x=Math.max(2,Math.floor(cx-rad));x<Math.min(SX-2,cx+rad);x++){const t=topOpq[x+z*SX];if(t<0||world[IDX(x,t,z)]!==LOG)continue;let y=t;while(y>1&&world[IDX(x,y-1,z)]===LOG)y--;if(!GROUNDB.has(world[IDX(x,y-1,z)]))continue;
    for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){if(standOK(x+dx,y,z+dz)){a.push({tx:x,ty:y,tz:z,sx:x+dx,sy:y,sz:z+dz});break}}}return a}
function stoneSpots(cx,cz,rad){const a=[];for(let k=0;k<400&&a.length<30;k++){const x=Math.floor(cx+(Math.random()*2-1)*rad),z=Math.floor(cz+(Math.random()*2-1)*rad);if(x<2||z<2||x>=SX-2||z>=SZ-2)continue;const g=groundY(x,z);if(g<SEA+2||world[IDX(x,g,z)]!==STONE)continue;if(standOK(x,g+1,z))a.push({tx:x,ty:g,tz:z,sx:x,sy:g+1,sz:z})}return a}
function workSpot(post,kind){if(!post)return null;if(!post.spots||performance.now()-post.spotT>45000){post.spotT=performance.now();post.spots=kind==='wood'?treeSpots(post.cx,post.cz,34):stoneSpots(post.cx,post.cz,36)}
  const a=post.spots;if(!a||!a.length)return null;return a[(Math.random()*a.length)|0]}
const JOBACT={healer:'Tending herbs',warden:'Watching for smoke',scribe:'Copying ledgers',trader:'Bargaining with travelers',smith:'Hammering at the forge',tanner:'Scraping hides',miller:'Grinding flour',collector:'Turning the compost',master:'Running the Collegium',student:'Attending lectures',apprentice:'Learning a trade',archivist:'Cataloguing codices',cook:'Preparing the meal',athlete:'Training for the tourney'};
/* Esmaru 1.1 claudeA: where to idle when the world has no town hall yet (the empty sandbox): home, else where they stand */
function hallOr11(e){try{const h=e&&e.v&&e.v.home!=null&&typeof homeOf==='function'?homeOf(e):null;if(h&&isFinite(h[0]))return{cx:Math.floor(h[0]),cz:Math.floor(h[1])};}catch(_){}if(!e.v._idle11)e.v._idle11=[Math.floor(e.x),Math.floor(e.z)];return{cx:e.v._idle11[0],cz:e.v._idle11[1]}}
function villagerAI(e,dt){const v=e.v;e.working=false;const hr=gameHour();if(lawBrain(e,dt))return;
  if(e.type==='villager'&&e.fade>0)e.fade=0;
  if(hr>=12&&hr<13)v.ate=false;
  let want;if(hr>=21.5||hr<5.5)want='sleep';else if(hr<7)want=v.ate?'idle':'eat';else if(hr<17)want=holyDay()?'social':(v.job?'work':(marketDay()&&hr>=13?'social':'idle'));else want=hr<(polOn('curfew')?19:20.5)?'social':'home';
  want=civicWant(e,want,hr);
  // defend if raiders are close (guards)
  if(v.job&&v.job.k==='guard'&&hr>=5.5&&hr<21.5){for(const o of ents){if(!o.dead&&(o.hostile||o.raid)&&o.type!=='wanderer'&&Math.hypot(o.x-e.x,o.z-e.z)<20){want='fight';v.foe=o;break}}}
  if(want!==v.cur){if((v.sleeping||v.inside)&&want!=='sleep'&&want!=='home')wake(e);v.cur=want;v.phase=0;v.timer=0;v.gk=null;v.path=null}
  const bed=propById(v.home);
  if(visitInside(e,dt))return;if(civicCase(e,dt,hr))return;maybeGoInside(e);
  switch(v.cur){
  case'sleep':case'home':{if(homeByDoor(e,bed,dt))break;const ok=bed&&bed.room&&bed.room.ok;
    if(ok){if(!v.sleeping){v.act=v.cur==='sleep'?'Heading to bed':'Heading home';const st=goTo(e,'bed'+bed.id,()=>{const s=approachCells(bed);if(!s.size)return null;return{goal:id=>s.has(id),gx:bed.cx,gy:bed.y,gz:bed.cz}},dt);
        if(st==='arrived'&&v.cur==='sleep')sleepIn(e,bed);else if(st==='arrived')v.act='At home'; if(st==='fail')v.act='Cannot reach their bed. Is the way blocked?'}else v.act='Sleeping'}
    else{const st=goTo(e,'hallrest',hallGoal,dt);v.act=bed?'Home is not closed in. Resting by the hearthstone.':'No bed. Resting by the hearthstone.';if(st==='arrived')v.phase=0}
    break}
  case'eat':{v.act='Heading to breakfast';const st=goTo(e,'eat',hallGoal,dt);if(st==='arrived'){v.act='Having breakfast';v.timer+=dt;if(v.timer>2.5){v.fed=eatFromStock();v.ate=true;v.timer=0}}if(st==='fail'){v.ate=true}break}
  case'work':{const j=v.job;
    if(j.k==='wood'||j.k==='stone'){const post=propById(j.pid);
      if(!post){v.job=null;break}
      if(v.phase===0){v.spot=workSpot(post,j.k);if(!v.spot){v.act='Waiting for work: no '+(j.k==='wood'?'trees':'stone')+' nearby';v.timer+=dt;if(v.timer>5){v.timer=0}break}v.phase=1;v.gk=null}
      if(v.phase===1){v.act='Walking to '+(j.k==='wood'?'a tree':'the stone');const sp=v.spot;const st=goTo(e,'w'+sp.sx+'_'+sp.sz,()=>({goal:id=>id===IDX(sp.sx,sp.sy,sp.sz),gx:sp.sx,gy:sp.sy,gz:sp.sz}),dt);if(st==='arrived'){v.phase=2;v.timer=0}else if(st==='fail'){v.phase=0;post.spots=null}}
      else if(v.phase===2){v.act=j.k==='wood'?'Chopping wood':'Gathering stone';e.working=true;faceTo(e,v.spot.tx+.5-e.x,v.spot.tz+.5-e.z,8,dt);v.timer+=dt;if(Math.random()<dt*2&&dt>0)burstCol(v.spot.tx+.5,v.spot.ty+.6,v.spot.tz+.5,j.k==='wood'?[.6,.45,.25]:[.6,.6,.6],1,1.5);if(v.timer>9){v.phase=3;v.gk=null}}
      else if(v.phase===3){if(v.returnRetry66>0){v.returnRetry66=Math.max(0,v.returnRetry66-dt);v.act='Carrying supplies · the stockpile route is blocked';break}v.act='Carrying '+(j.k==='wood'?'wood':'stone')+' to the stockpile';const st=goTo(e,'dep',hallGoal,dt);if(st==='arrived'){const m=(.7+v.mood/100*.6)*workMult(e);stockAdd(j.k==='wood'?'log':'cobble',Math.max(1,Math.round((j.k==='wood'?3:2)*m)));v.phase=0}else if(st==='fail'){v.gk=null;v.path=null;v.pf=false;v.returnRetry66=4;v.act='Carrying supplies · the stockpile route is blocked'}}
    }else if(j.k==='farm'){
      if(v.phase===0){let best=null,bd=1e9,rank=9;for(const i of farmCells){const f=B[world[i]].farm;if(f===1||f===2)continue;if(f!==3&&polOn('rotation')&&fallowCell(i))continue;const r=f===3?0:1;const[x,y,z]=idxXYZ(i);const d=Math.hypot(x-e.x,z-e.z);if(r<rank||(r===rank&&d<bd)){rank=r;bd=d;best=i}}
        if(best===null){v.act='Resting by the fields';const c=randStand(e.x,e.z,6);if(c)wander(e,dt,e.x,e.z,5,'Resting by the fields');break}v.spot=best;v.phase=1;v.gk=null}
      if(v.phase===1){const i=v.spot;v.act='Heading to the fields';const sid=i+SX*SZ;const[x,y,z]=idxXYZ(i);const st=goTo(e,'f'+i,()=>({goal:id=>id===sid,gx:x,gy:y+1,gz:z}),dt);if(st==='arrived'){v.phase=2;v.timer=0}else if(st==='fail'){v.phase=0}}
      else if(v.phase===2){const i=v.spot;const f=B[world[i]].farm;e.working=true;v.timer+=dt;const[x,y,z]=idxXYZ(i);v.act=f===3?'Harvesting wheat':'Planting seeds';faceTo(e,x+.5-e.x,z+.5-e.z,8,dt);
        if(v.timer>3){if(f===3){setBlock(x,y,z,BID.farm0);stockAdd('wheat',Math.max(1,Math.round(2*(.7+v.mood/100*.6)*workMult(e)*harvestMul())));burstCol(x+.5,y+1,z+.5,[.9,.8,.3],5,2)}else if(f===0)setBlock(x,y,z,BID.farm1);v.phase=0}}
    }else if(j.k==='merchant'){const p=propById(j.pid);if(p)wander(e,dt,p.cx,p.cz+(p.rot===0?-1.5:1.5),2,'Selling at the market');e.working=false}
    else if(JOBACT[j.k]){const p=propById(j.pid);if(p)wander(e,dt,p.cx,p.cz+(p.rot===0?-1.8:1.8),2.2,JOBACT[j.k]);e.working=false}
    else if(j.k==='guard'){const p=propById(j.pid);const h=town.hall||hallOr11(e);/* Esmaru 1.1: no hall in the empty sandbox */
      if(v.phase===0){v.phase=1;v.pt=Math.random()<.5?p:null;v.timer=0}
      if(v.phase===1){const tgt=v.pt||{cx:h.cx,cz:h.cz,y:h.y??surfaceY(h.cx,h.cz)};v.act='On patrol';const st=goTo(e,'pat'+(v.pt?v.pt.id:'h'),()=>({goal:nearGoal(tgt.cx,tgt.cz,tgt.y,2.5),gx:tgt.cx,gy:tgt.y,gz:tgt.cz}),dt);if(st==='arrived'||st==='fail'){v.timer+=dt;v.act='Keeping watch';if(v.timer>12){v.phase=0}}}}
    break}
  case'fight':{const o=v.foe;if(!o||o.dead||o.hp<=0||o._dyT!==undefined){v.cur='idle';break}v.act='Defending the village';const dx=o.x-e.x,dz=o.z-e.z,d=Math.hypot(dx,dz)||.01;
    if(d>1.8)steer(e,o.x,o.z,e.def.speed*1.3,dt);else{faceTo(e,dx,dz,8,dt);e.working=true;v.timer+=dt;if(v.timer>.8){v.timer=0;o.hp-=5;o.hurt=.3;o.vx+=dx/d*4;o.vz+=dz/d*4;sfx.hit();burstCol(o.x,o.y+1,o.z,[.9,.8,.6],3,2);if(o.hp<=0){killEnt(o);town.raidsStopped++;burstCol(o.x,o.y+1,o.z,[.5,.7,.4],8,3);toast('guard',v.name+' drove off a Husk.',3000)}}}
    break}
  case'social':{let spots=[...services('social'),...services('market'),...services('faith')];const h=town.hall||hallOr11(e);/* Esmaru 1.1: Crown inspectors and friars landed in the empty sandbox threw here every frame */
    if(v.phase===0||!v.sp){v.sp=spots.length?spots[(Math.random()*spots.length)|0]:null;v.phase=1;v.timer=0}
    const cx=v.sp?v.sp.cx:h.cx,cz=v.sp?v.sp.cz:h.cz;
    v.timer+=dt;if(v.timer>22){v.phase=0}
    wander(e,dt,cx,cz+2,4,v.sp?(v.sp.tid==='keg'?'Gathering at the tavern':v.sp.tid==='shrine'?'Quiet time at the shrine':'Browsing the market'):'Chatting by the hearthstone');if(v.phase===0)v.sp=null;break}
  default:{if(!v.job&&hr>=6.5&&hr<17.5&&buildAI(e,dt))break;{const hc=town.hall||hallOr11(e);wander(e,dt,hc.cx,hc.cz,12,v.job?'Taking a break':'Wandering around the village')}}} /* Esmaru 1.1 claudeA: the empty sandbox has no town hall; this threw every frame at night once people were spawned */
}
/* ---- save / load ---- */
function townSave(){const runs=[];let i=0;while(i<zone.length){const z=zone[i];if(!z){i++;continue}let j=i;while(j<zone.length&&zone[j]===z)j++;runs.push([i,j-i,z]);i=j}
  const V=villagers().map(e=>({v:{name:e.v.name,tint:e.v.tint,hat:e.v.hat,job:e.v.job,mood:e.v.mood,fed:e.v.fed,ate:e.v.ate,sick:e.v.sick||0,edu:e.v.edu||0,age:e.v.age??30,schoolDays:e.v.schoolDays||0,retired:!!e.v.retired,study:e.v.study||0,lit:e.v.lit||0,bg:e.v.bg||'',kin:e.v.kin||'',parent:e.v.parent||'',spouse:!!e.v.spouse,wasLord:!!e.v.wasLord,sk:e.v.sk||null,traits:e.v.traits||null,best:e.v.best||0,care:e.v.care??60,beggar:e.v.beggar||0,alms:e.v.alms||0,orphan:e.v.orphan||0,grief:e.v.grief||0,feel:e.v.feel||null,prefs:e.v.prefs||null,knownLove:e.v.knownLove||0,gifts:e.v.gifts||null,dna:e.v.dna||null,sex:e.v.sex||''},hi:(()=>{const b=propById(e.v.home);return b?props.indexOf(b):-1})(),x:e.x,y:e.y,z:e.z}));
  return{t:{stock:town.stock,coin:town.coin,level:town.level,tax:town.tax,edicts:town.edicts,arriveT:town.arriveT,reached:town.reached,hist:town.hist,lastDay:town.lastDay,tithes:town.tithes,honor:standing('settlers'),reputation:COLONY.renown??town.reputation??50,bounty:town.bounty||0,lawEvents:town.lawEvents||[],colony:colonySave103()},ext:extSave(),zone:runs,
    lots:lots.map(l=>({id:l.id,kind:l.kind,x:l.x,z:l.z,W:l.W,D:l.D,rot:l.rot,y:l.y,level:l.level,key:l.key,state:l.state,t:l.t,name:l.name,doorU:l.doorU,upgradeWait:l.upgradeWait||0,plan:l.plan,lin:l.lin,lvl:l.lvl,bpid:l.bpid,auto:l.auto,manual:l.manual,upg:l.upg,player:l.player||false,owner:l.owner||'',oname:l.oname||'',use:l.use||'',rentLv:l.rentLv||'',debt:l.debt||0,vacantUntil:l.vacantUntil||0,whyDebt:l.whyDebt||null,lease:!!l.lease,trash:l.trash||0,grief:l.grief||0,paint:l.paint||null})),props:propsToSave(),V,seq:lotSeq}}
function townLoad(d){Object.assign(town,d.t);const savedColony=town.colony||(d.t&&d.t.colony);delete town.colony;colonyLoad103(savedColony);town.stock=d.t.stock||{};zone.fill(0);for(const[s,n,z]of d.zone||[])zone.fill(z,s,s+n);
  lots.length=0;lotAt.fill(0);for(const l of d.lots||[]){l.props=[];lots.push(l);for(const[x,z]of lotCells(l))lotAt[x+z*SX]=l.id}lotSeq=d.seq||lots.length+1;
  clearProps();propsFromSave(d.props);for(const p of props)if(p.lot){const l=lotOf(p.lot);if(l)l.props.push(p.id)}
  town.hall=props.find(p=>p.tid==='hall')||null;
  ents.length=0;for(const s of d.V||[]){const y=s.y;const e=spawnMob('villager',s.x,y,s.z);initVillager(e,s.v);if(s.hi>=0&&props[s.hi])e.v.home=props[s.hi].id}
  extLoad(d.ext);scanRoads();rescanSpecial();town.anaVer=-1;worldVer++;ovDirty=true}
function resetTown(){colonyReset103(false);Object.assign(town,{stock:{},coin:400,level:1,pop:0,mood:60,tax:1,edicts:{watch:false,feast:false},hall:null,arriveT:18,honor:COLONY.standing.settlers,reputation:COLONY.renown,bounty:0,lawEvents:[],demand:{home:0,craft:0,market:0,farm:0},hist:[],reached:{},notes:[],lastInc:0,lastExp:0,beds:0,free:0,jobsOpen:0,unemp:0,foodN:0,lastDay:1,growT:6,anaT:0,anaVer:-1,statT:0,raidT:0,raidsStopped:0,builtLots:0,tithes:0,waitMat:null});
  zone.fill(0);roadG.fill(0);lotAt.fill(0);lots.length=0;lotSeq=1;clearProps();extReset()}
function foundTown(){const h=addProp('hall',spawn.hallX,spawn.gy+1,spawn.hallZ,0,{});town.hall=h;
  // starter props inside the ruined tower
  const c=spawn.cx,gy=spawn.gy;const t1=addProp('barrel',c+2,gy+1,spawn.cz+1,0,{});
  const lantern=addProp('torch',c-1,gy+1,spawn.cz+2,0,{});addProp('bonfire',c+3,gy+1,spawn.cz+6,0,{});
  scanRoads();calcWaterNear();ovDirty=true;town.anaVer=-1}
/* ===================== WARDS, POLICIES, TRAFFIC, FIRE, SICKNESS, CRIME, TRADE ===================== */
const dist=new Uint8Array(SX*SZ);const wards=[];let wardDirty=true;
const WARD_COL=[null,[.95,.55,.45],[.5,.7,.98],[.6,.9,.55],[.95,.82,.4],[.8,.6,.95],[.5,.9,.88],[.95,.65,.8],[.85,.75,.6]];
const WARD_NAMES=['Old Quarter','Millbrook','Tanners Row','Highgate','Lowmarket','Chapel Hill','Brewers Lane','Saltgate'];
function newWard(){if(wards.length>=8)return null;const used=new Set(wards.map(w=>w.id));let id=1;while(used.has(id))id++;const w={id,name:WARD_NAMES[(id-1)%8],pol:{}};wards.push(w);wardDirty=true;return w}
const wardById=id=>wards.find(w=>w.id===id)||null;
const wardIdAt=(x,z)=>dist[clamp(x|0,0,SX-1)+clamp(z|0,0,SZ-1)*SX];
function wardPolAt(k,x,z){const id=wardIdAt(x,z);if(!id)return false;const w=wardById(id);return!!(w&&w.pol[k])}
function paintWard(cells,id){let n=0;for(const[x,z]of cells){if(x<1||z<1||x>=SX-1||z>=SZ-1)continue;const g=groundY(x,z);if(g<SEA)continue;const i=x+z*SX;if(dist[i]!==id){dist[i]=id;n++}}if(n){wardDirty=true;ovDirty=true;townDirty();if(id)G.ward=1;checkGoals()}return n}
function townDirty(){town.statT=Math.min(town.statT,.2)}
const WARD_POL=[
 {k:'watch',n:'Ward Watch',lvl:2,up:4,d:'Guards patrol here. Counts as safety cover and cuts thefts. Mood up on dangerous nights.'},
 {k:'relief',n:'Tithe Relief',lvl:1,up:0,d:'Homes here pay no tithes. Happier, but less coin for the treasury.'},
 {k:'charter',n:'Market Charter',lvl:2,up:2,d:'Merchants and traders working here earn 30 percent more.'},
 {k:'guild',n:'Guild Charter',lvl:3,up:4,d:'Workers here produce 25 percent more, but long hours lower mood.'},
 {k:'quiet',n:'Quiet Hours',lvl:2,up:1,d:'Raises land value here. Workers here produce 15 percent less.'},
 {k:'stone',n:'Stone Hearths Only',lvl:3,up:3,d:'No fires can start in this ward.'},
 {k:'herbs',n:'Herb Gardens',lvl:2,up:2,d:'Sickness is far less likely here and people recover faster.'},
 {k:'nocarts',n:'No Carts',lvl:2,up:1,d:'Keeps heavy carts out. Roads here stay clear and quiet, mood up.'},
 {k:'gated',n:'Gated Ward',lvl:3,up:3,d:'Walls and a gate. Thefts nearly stop and raiders pick other targets.'}];
const CITY_POL=[
 {k:'watch',n:'Night Watch',lvl:1,up:4,d:'Safer nights across the whole village.'},
 {k:'feast',n:'Harvest Feast',lvl:1,up:0,d:'Raises mood. Everyone eats an extra meal a day.'},
 {k:'reserve',n:'Grain Reserve',lvl:2,up:0,d:'Meals use 20 percent less food. Rationing lowers mood a little.'},
 {k:'plague',n:'Plague Wards',lvl:2,up:5,d:'Halves sickness everywhere. Costs 5 coins a day.'},
 {k:'gates',n:'Open Gates',lvl:2,up:0,d:'Newcomers arrive much faster. Raiders come in bigger groups.'},
 {k:'levy',n:'Levy of Labor',lvl:3,up:0,d:'Everyone works 20 percent harder. Mood drops.'},
 {k:'fair',n:'Market Fair',lvl:3,up:6,d:'Merchants earn 25 percent more and more newcomers come, but thieves follow the crowds.'}];
const polOn=k=>!!town.edicts[k];
/* ---- service funding (CS2 style budget sliders) ---- */
const FUND_GROUPS={safety:'safety',water:'water',fire:'water',health:'health',learn:'health',faith:'faith',social:'faith',market:'faith',trade:'faith'};
const FUND_NAMES={safety:'Watch and guards',water:'Wells and fire buckets',health:'Healers and scribes',faith:'Faith, taverns and markets'};
const FUND_LV=['Lean','Normal','Generous'];
const fundOf=t=>{const g=FUND_GROUPS[t];return g?town.fund[g]:1};
const fundR=t=>[.86,1,1.14][fundOf(t)];
const fundU=t=>[.6,1,1.5][fundOf(t)];
/* ---- new services ---- */
defP('herbalist','Herbalist Hut','Service',2,2,2,{coin:90,upkeep:3,lvl:2,svc:{t:'health',r:18},job:{k:'healer',n:1},desc:'Heals the sick and keeps sickness away within 18 blocks.'},[
 bx(0,0,.3,1.9,.7,.9,K.wood),bx(0,.7,.3,2,.1,1.1,K.straw),bx(-.6,.8,.3,.35,.4,.35,K.green),bx(0,.8,.3,.3,.3,.3,K.pink),bx(.6,.8,.3,.35,.4,.35,K.gold),bx(-.6,1.2,-.6,.06,.7,.06,K.woodD),bx(.6,1.2,-.6,.06,.7,.06,K.woodD),bx(0,1.9,-.6,1.4,.06,.06,K.woodD),bx(-.4,1.35,-.6,.25,.5,.08,K.green),bx(.1,1.4,-.6,.25,.45,.08,K.pink),bx(.5,1.3,-.6,.2,.55,.08,K.green)]);
defP('bucket','Bucket Post','Service',1,1,2,{coin:70,upkeep:2,lvl:2,svc:{t:'fire',r:20},job:{k:'warden',n:1},desc:'A cistern and buckets. A fire warden puts out fires within 20 blocks.'},[
 bx(0,0,0,.8,.8,.8,K.woodD),bx(0,.8,0,.7,.06,.7,K.blue),bx(-.3,.05,-.3,.08,1.8,.08,K.wood),bx(.3,.05,-.3,.08,1.8,.08,K.wood),bx(0,1.7,-.3,.7,.08,.08,K.wood),bx(-.2,1.3,-.3,.22,.3,.22,K.iron),bx(.2,1.3,-.3,.22,.3,.22,K.iron)]);
defP('school','Scriptorium','Service',2,1,2,{coin:130,upkeep:4,lvl:3,svc:{t:'learn',r:20},job:{k:'scribe',n:1},light:1,emit:6,desc:'Letters and ledgers. Raises land value and mood within 20 blocks.'},[
 bx(0,0,.1,1.9,.75,.7,K.wood),bx(0,.75,.1,2,.08,.8,K.woodD),bx(-.5,.83,.1,.5,.06,.4,K.cream),bx(.2,.83,.1,.4,.18,.3,K.red),bx(.6,.83,.1,.3,.1,.3,K.blue),bx(.8,.83,-.1,.08,.5,.08,K.gold,1),bx(-.8,0,-.45,.4,1.3,.3,K.woodD),bx(-.8,1.3,-.45,.5,.08,.4,K.cream)]);
defP('trade','Trade Post','Service',3,2,3,{coin:150,upkeep:3,lvl:2,svc:{t:'trade',r:12},job:{k:'trader',n:1},desc:'A wagon of foreign traders. Buys your surplus and sells what you lack. Set goods under Budget.'},[
 bx(0,.5,0,2.8,.2,1.6,K.wood),bx(-1.2,0,-.9,.8,.8,.12,K.woodD),bx(1.2,0,-.9,.8,.8,.12,K.woodD),bx(-1.2,0,.9,.8,.8,.12,K.woodD),bx(1.2,0,.9,.8,.8,.12,K.woodD),
 bx(-.2,.7,0,1.8,1.3,1.3,K.cream),bx(-.2,2,0,1.9,.15,1.4,K.red),bx(.9,.7,.3,.5,.5,.5,K.wood),bx(1.1,.7,-.3,.5,.4,.4,K.woodD),bx(-1.5,.7,0,.4,.8,.4,K.straw),bx(1.5,.7,0,.3,.1,.1,K.gold,1)]);
for(const id of['herbalist','bucket','school','trade']){const t=PROP_TYPES[id];t.parts=t.parts.map(q=>q.slice())}
/* ---- world state for new systems ---- */
town.fund={safety:1,water:1,health:1,faith:1};town.trade={log:0,cobble:0,wheat:0};town.crier=[];town.lastTrade=0;town.lastTheft=0;town.lastSick=0;town.congest=0;town.threat=0;
const traffic=new Float32Array(SX*SZ);const fires=[];let fireSeq=1;
function crier(text,who){town.crier.push({d:dayCount,t:text,w:who||''});if(town.crier.length>40)town.crier.shift()}
const CRIER_KEYS=new Set(['built','arrive','lvl','raid','day','fire','sick','trade','crime','guard']);
{const _t=toast;toast=function(k,t,ms){if(CRIER_KEYS.has(k)&&town.hall)crier(t);return _t(k,t,ms)}}
/* ---- coverage patched: wards, funding ---- */
function trafficCap(x,z){return trafficCapT(x,z)}
function trafficSlow(x,z){const c=traffic[x+z*SX],cap=trafficCap(x,z);return c>cap?Math.max(.5,1-(c-cap)*.08):1}
function addTraffic(x,z,dt,e){const i=x+z*SX;const k=(wardPolAt('nocarts',x,z)?.5:1)*(e&&e.v&&e.v.phase===3?1.8:1);traffic[i]=Math.min(30,traffic[i]+dt*1.2*k)}
function decayTraffic(dt){const f=Math.exp(-dt/22);for(let i=0;i<traffic.length;i++)if(traffic[i]>.01)traffic[i]*=f;else traffic[i]=0}
/* ---- ward analytics ---- */
let wardInfo={};
function computeWards(){wardInfo={};for(const w of wards)wardInfo[w.id]={cells:0,sx:0,sz:0,pop:0,mood:0,homes:0,sick:0,work:0,land:0,jobs:0,crime:0,unc:0};
  for(let z=0;z<SZ;z++)for(let x=0;x<SX;x++){const id=dist[x+z*SX];if(!id)continue;const w=wardInfo[id];if(!w){dist[x+z*SX]=0;continue}w.cells++;w.sx+=x;w.sz+=z}
  for(const id in wardInfo){const w=wardInfo[id];if(w.cells){w.cx=w.sx/w.cells;w.cz=w.sz/w.cells;w.land=Math.round(landAt(w.cx,w.cz))}}
  for(const e of villagers()){const bed=propById(e.v.home);const x=bed?bed.cx:e.x,z=bed?bed.cz:e.z;const w=wardInfo[wardIdAt(x,z)];if(w){w.pop++;w.mood+=e.v.mood;if(e.v.sick>0)w.sick++;if(bed&&bed.room&&bed.room.ok)w.homes++;if(!covered('safety',x,z))w.unc++}
    if(e.v.job){const p=propById(e.v.job.pid);const w2=p?wardInfo[wardIdAt(p.cx,p.cz)]:null;if(w2)w2.work++}}
  for(const id in wardInfo){const w=wardInfo[id];w.mood=w.pop?Math.round(w.mood/w.pop):0}
  wardDirty=false}
/* ---- policy effects ---- */
function workMult(e){const v=e.v;let m=1;const p=v.job?propById(v.job.pid):null;
  if(polOn('levy'))m*=1.2;if(p){if(wardPolAt('guild',p.cx,p.cz))m*=1.25;if(wardPolAt('quiet',p.cx,p.cz))m*=.85}
  if(v.sick>0)m*=.5;const edu=v.edu||0;if(edu>=2)m*=1.2;if(edu>=3)m*=1.1;if(v.job&&v.job.k==='farm')m*=farmBoost();if(p&&p.t.poll){if(polOn('cleanair'))m*=.9;if(wardPolAt('smokeless',p.cx,p.cz))m*=.9}return m}
function wardLandBonus(x,z){let b=0;if(wardPolAt('quiet',x,z))b+=8;if(wardPolAt('gated',x,z))b+=5;if(wardPolAt('herbs',x,z))b+=3;if(wardPolAt('nocarts',x,z))b+=4;return b}
function immigMul(){let m=1;if(fairDay())m*=.5;if(!town.connected)m*=2.2;if(polOn('gates'))m*=.55;if(polOn('fair'))m*=.8;return m}
function extraMood(e,bed,add){const v=e.v;const hx=bed?bed.cx:e.x,hz=bed?bed.cz:e.z;
  if(wardPolAt('relief',hx,hz))add(4,'Tithe relief in this ward');
  if(wardPolAt('watch',hx,hz)&&hasEnemies())add(4,'Ward watch patrols the streets');
  if(wardPolAt('quiet',hx,hz))add(3,'Quiet hours keep the lanes calm');
  if(wardPolAt('nocarts',hx,hz))add(3,'No carts rattling past');
  if(wardPolAt('herbs',hx,hz))add(2,'Herb gardens smell lovely');
  if(wardPolAt('gated',hx,hz))add(3,'Safe behind the gate');
  if(wardPolAt('stone',hx,hz))add(1,'Stone hearths feel safe');
  const wi=wardPolAt('guild',hx,hz)||(v.job&&propById(v.job.pid)&&wardPolAt('guild',propById(v.job.pid).cx,propById(v.job.pid).cz));if(wi)add(-3,'Long guild hours');
  if(polOn('reserve'))add(-2,'Rations are tight');if(polOn('levy'))add(-4,'Levy of labor is exhausting');
  if(v.sick>0)add(-10,'Feeling unwell');
  if(town.level>=2&&covered('health',hx,hz))add(4,'Healer close by');
  if(town.level>=3&&covered('learn',hx,hz))add(3,'Scriptorium nearby');
  if(town.level>=3&&town.pop>=6&&!covered('safety',hx,hz)&&!wardPolAt('gated',hx,hz))add(-3,'Cutpurses lurk near home');
  const near=nearTraffic(hx,hz);if(near>7)add(-3,'Crowded, noisy lanes');extraMood2(e,bed,add)}
function nearTraffic(x,z){let m=0;for(let dz=-2;dz<=2;dz++)for(let dx=-2;dx<=2;dx++){const xx=Math.floor(x)+dx,zz=Math.floor(z)+dz;if(xx<0||zz<0||xx>=SX||zz>=SZ)continue;const c=traffic[xx+zz*SX];if(c>m)m=c}return m}
function advisorExtra(){const N=[];
  if(fires.length)N.push('A building is on fire! Bucket Posts and wells put fires out. Place one nearby.');
  const sick=villagers().filter(e=>e.v.sick>0).length;if(sick>1&&!services('health').length)N.push(sick+' villagers are sick. An Herbalist Hut will help.');
  if(town.congest>6)N.push('Lanes are crowded. Upgrade busy dirt paths to cobble roads, or spread workplaces out.');
  if(town.level>=2&&!wards.length&&town.pop>=5)N.push('Try the Wards tool: paint a ward and give it its own policies.');
  if(town.lastTheft>6)N.push('Thieves took '+town.lastTheft+' coins yesterday. Add a Watch Post or a Ward Watch.');
  return N}
/* ---- daily systems ---- */
function dailyExtra(){
  const V=villagers();const night=0;
  // sickness
  let sickNew=0,rec=0;
  for(const e of V){const v=e.v;const bed=propById(v.home);const hx=bed?bed.cx:e.x,hz=bed?bed.cz:e.z;
    if(v.sick>0){let r=covered('health',hx,hz)?1.2:.55;if(wardPolAt('herbs',hx,hz))r*=1.4;v.sick-=r;if(v.sick<=0){v.sick=0;rec++}continue}
    if(V.length<5||dayCount<3)continue;
    let p=.03*sickPol(hx,hz);if(!covered('water',hx,hz))p*=1.8;if(bed&&bed.room&&bed.room.beds>2)p*=1.5;if(covered('health',hx,hz))p*=.4;if(wardPolAt('herbs',hx,hz))p*=.35;if(polOn('plague'))p*=.5;
    /* v107 codex: per-person cleanliness contributes to the existing sickness roll. */p*=dpEffects107(e).sickness;if(Math.random()<p){v.sick=2+Math.random()*2;sickNew++}}
  town.lastSick=V.filter(e=>e.v.sick>0).length;
  if(sickNew)toast('sick',sickNew===1?'A villager has taken ill.':sickNew+' villagers have taken ill.',4000);
  // fire
  if(hasEnemies()&&V.length>=4&&dayCount>=4&&Math.random()<.5){const cand=lots.filter(l=>l.state==='done'&&(l.key==='home'||l.key==='lumber'||l.key==='stall'||l.key==='quarry'));
    if(cand.length){const l=cand[(Math.random()*cand.length)|0];const cx=l.x+l.W/2,cz=l.z+l.D/2;let p=(l.key==='home'&&l.level<=1?1.2:.8)*(1+denseOf(l)*.6);if(covered('fire',cx,cz))p*=.3;if(wardPolAt('stone',cx,cz))p=0;if(Math.random()<p*.5)startFire(l)}}
  // thieves
  let theft=0;if(V.length>=6&&town.level>=2&&!isCreative()){for(const e of V){const bed=propById(e.v.home);if(!bed)continue;const x=bed.cx,z=bed.cz;if(covered('safety',x,z)||wardPolAt('gated',x,z))continue;theft+=.55*(polOn('fair')?1.5:1)*(polOn('curfew')?.5:1)*(.6+Math.random()*.8)}}
  theft=Math.round(theft);town.lastTheft=theft;if(theft>0){town.coin-=theft;toast('crime','Cutpurses took '+theft+' coins from uncovered streets.',3500)}
  // Trade Post policies dispatch the same real, reserved shipments as manual orders.
  tradePostDaily67(V);
  // quips
  const talk=V.filter(e=>e.v.reasons&&e.v.reasons.length);for(let k=0;k<Math.min(2,talk.length);k++){const e=talk[(Math.random()*talk.length)|0];const r=e.v.reasons.slice().sort((a,b)=>Math.abs(b[0])-Math.abs(a[0]))[0];crier(quipFor(e,r),e.v.name)}
  wildDaily()}
function quipFor(e,r){const t=r?r[1]:'';const m=e.v.mood;
  if(/unwell/.test(t))return'"My head is pounding. Is there a healer in town?"';if(/hungry/.test(t))return'"My stomach is louder than the village bell."';
  if(/No well/.test(t))return'"Carrying water from so far is wearing me out."';if(/Cold/.test(t))return'"A hearth would do wonders for this house."';
  if(/Cutpurses/.test(t))return'"Someone lifted my purse again. We need guards."';if(/Crowded/.test(t))return'"The lane outside is a river of boots."';
  if(/guild/i.test(t))return'"Guild hours are long but the work is steady."';if(/No bed/.test(t))return'"I would give anything for a bed."';
  if(/Warm hearth|Comfortable/.test(t)&&m>=70)return'"Warm fire, full belly. Life is good in Hearthmoor."';
  if(m>=75)return'"This village feels like home."';if(m<40)return'"Things could be better around here."';return'"Another day, another log."'}
/* ---- fires ---- */
function startFire(l){if(fires.some(f=>f.lot===l.id))return;const f={id:fireSeq++,lot:l.id,x:l.x+l.W/2,z:l.z+l.D/2,y:l.y+2,out:0,burn:0,pt:0,sp:0};fires.push(f);
  const L={x:Math.floor(f.x),y:f.y,z:Math.floor(f.z),r:10};f.lk='f'+f.id;lights.set(f.lk,L);relight(L.x,L.y,L.z,L.r);
  sfx.chime();toast('fire',(l.name||'A building')+' is on fire!',5000);caption('[crackle] Fire')}
function endFire(f){const L=lights.get(f.lk);lights.delete(f.lk);if(L)relight(L.x,L.y,L.z,L.r);const i=fires.indexOf(f);if(i>=0)fires.splice(i,1)}
function fireTick(dt){if(!fires.length)return;
  for(const f of fires.slice()){const l=lotOf(f.lot);if(!l){endFire(f);continue}
    const cov=covered('fire',f.x,f.z);const wardens=villagers().filter(e=>e.v.job&&e.v.job.k==='warden'&&!e.v.sleeping).length;
    f.pt-=dt;if(f.pt<=0){f.pt=.22;const px=l.x+Math.random()*l.W,pz=l.z+Math.random()*l.D;burstCol(px,l.y+3+Math.random()*2.5,pz,Math.random()<.6?[1,.55,.15]:[.9,.85,.3],2,2.5);if(Math.random()<.4)burstCol(px,l.y+5.5,pz,[.3,.3,.3],1,1.5)}
    if(cov&&wardens>0){f.out+=dt/11}else if(cov){f.out+=dt/26}
    f.burn+=dt;
    if(f.out>=1){toast('fire',(l.name||'The fire')+' was put out.',3500);endFire(f);continue}
    f.sp+=dt;if(f.sp>16){f.sp=0;const nb=lots.find(o=>o!==l&&o.state==='done'&&!fires.some(q=>q.lot===o.id)&&Math.hypot(o.x-l.x,o.z-l.z)<8&&!wardPolAt('stone',o.x,o.z));if(nb&&Math.random()<.35)startFire(nb)}
    if(f.burn>55){toast('fire',(l.name||'A building')+' burned down.',5000);burnDown(l);endFire(f)}}}
function burnDown(l){const homeless=[];for(const e of villagers()){const b=propById(e.v.home);if(b&&b.lot===l.id){homeless.push(e)}}
  for(const e of homeless){e.v.home=null;if(e.v.sleeping)wake(e)}
  burstCol(l.x+l.W/2,l.y+3,l.z+l.D/2,[.2,.18,.15],30,6);demolishLot(l);town.anaVer=-1;worldVer++;ovDirty=true}
/* ---- per tick ---- */
let trT=0;
function extraTick(dt){constructTick(dt);upgradeTick(dt);decayTraffic(dt);fireTick(dt);greenTick(dt);wildTick(dt);
  trT-=dt;if(trT<=0){trT=4;let over=0,tot=0;for(let i=0;i<SX*SZ;i++)if(roadG[i]){tot++;if(traffic[i]>trafficCap(i%SX,(i/SX)|0))over++}town.congest=tot?Math.round(over/tot*100):0;computePollution();if(wardDirty||town.statT>2.5)computeWards()}}
/* ---- ward persistence ---- */
function extSave(){const runs=[];let i=0;while(i<dist.length){const z=dist[i];if(!z){i++;continue}let j=i;while(j<dist.length&&dist[j]===z)j++;runs.push([i,j-i,z]);i=j}
  return{wards:wards.map(w=>({id:w.id,name:w.name,pol:w.pol})),dist:runs,fund:town.fund,trade:town.trade,crier:town.crier,threat:town.threat,bps:bpsSave(),law:lawSave(),net:netSave(),tut:tutSave(),horse:horseSave(),inside:insideSave(),rooms:roomDefsSave(),walk:walkSave(),earn:earnSave(),econ:econSave(),fam:famSave(),pov:povSave(),death:deathSave(),ground:groundSave(),life:lifeSave(),hall:hallSave(),pale:paleSave(),green:{refuse:town.refuse,pit:town.pit,fert:town.fert,trees:town.trees,codices:town.codices,works:town.works,worksF:town.worksF||0,grads:town.grads,tuition:town.tuition,masters:town.masters,team:town.team,tourneyDay:town.tourneyDay,tribe:tribe.agg}}}
function extLoad(d){wards.length=0;dist.fill(0);if(!d)return;for(const w of d.wards||[])wards.push({id:w.id,name:w.name,pol:w.pol||{}});for(const[s,n,z]of d.dist||[])dist.fill(z,s,s+n);
  town.fund=Object.assign({safety:1,water:1,health:1,faith:1},d.fund||{});town.trade=Object.assign({log:0,cobble:0,wheat:0},d.trade||{});town.crier=d.crier||[];town.threat=d.threat||0;wardDirty=true;const g=d.green||{};Object.assign(town,{refuse:g.refuse||0,pit:g.pit||0,fert:g.fert||0,trees:g.trees||[],codices:g.codices||[],works:g.works||0,worksF:g.worksF||0,grads:g.grads||{j:0,s:0},tuition:g.tuition===undefined?1:g.tuition,masters:g.masters||0,team:g.team||{name:'Hearthmoor Hawks',col:0},tourneyDay:g.tourneyDay||0});if(g.tribe!==undefined)tribe.agg=g.tribe;roomDefsLoad(d.rooms);bpsLoad(d.bps);lawLoad(d.law);netLoad(d.net);tutLoad(d.tut);horseLoad(d.horse);insideLoad(d.inside);walkLoad(d.walk);earnLoad(d.earn);econLoad(d.econ);famLoad(d.fam);povLoad(d.pov);deathLoad(d.death);groundLoad(d.ground);lifeLoad(d.life);hallLoad(d.hall);paleLoad(d.pale);zgDirty=true}
function extReset(){groundLoad(null);lifeLoad(null);hallLoad(null);paleLoad(null);insideLoad(null);walkLoad(null);earnLoad(null);econLoad(null);famLoad(null);povLoad(null);deathLoad(null);bps.length=0;lawReset();myHorse=null;rigs.length=0;P.riding=false;roadT.fill(0);netLoad(null);zgDirty=true;Object.assign(town,{refuse:0,pit:0,fert:0,trees:[],codices:[],works:0,worksF:0,grads:{j:0,s:0},tuition:1,masters:0,team:{name:'Hearthmoor Hawks',col:0},tourneyDay:0,stars:1,enrolled:0});wards.length=0;dist.fill(0);traffic.fill(0);for(const f of fires.slice())endFire(f);fires.length=0;Object.assign(town,{fund:{safety:1,water:1,health:1,faith:1},trade:{log:0,cobble:0,wheat:0},crier:[],lastTrade:0,lastTheft:0,lastSick:0,congest:0,threat:0});wardDirty=true}
/* ---- new daily ledger ---- */
function settleDay(){let inc=0,exp=0;const tm=[.6,1,1.5][town.tax];const V=villagers();
  for(const e of V){const bed=propById(e.v.home);const lvl=bed&&bed.lot?((lotOf(bed.lot)||{}).level||1):1;let t=(1+lvl*.5)*tm*(.5+e.v.mood/100*.7);if((e.v.edu||0)>=3)t*=1.3;else if((e.v.edu||0)>=2)t*=1.1;if(bed&&wardPolAt('relief',bed.cx,bed.cz))t=0;inc+=t}
  inc+=greenCampusDaily(V);inc+=lotIncome(tm);
  for(const e of V){const j=e.v.job;if(!j||(j.k!=='merchant'&&j.k!=='trader'))continue;const p=propById(j.pid);let t=3.5*(.6+town.mood/100*.6);if(p&&wardPolAt('charter',p.cx,p.cz))t*=1.3;if(polOn('fair'))t*=1.25;inc+=t}
  for(const p of props){let u=(p.t.upkeep||0)*(1+.5*((p.slv||1)-1));if(p.t.svc)u*=fundU(p.t.svc.t);exp+=u}
  for(const c of CITY_POL)if(polOn(c.k))exp+=c.up;
  computeWards();for(const w of wards){if(wardInfo[w.id]&&wardInfo[w.id].cells)for(const p of WARD_POL)if(w.pol[p.k])exp+=p.up}
  let roads=0;for(let i=0;i<roadG.length;i++)if(roadG[i])roads++;exp+=roads*.012;
  if(polOn('feast')){const n=polOn('reserve')?Math.floor(V.length*.8):V.length;for(let k=0;k<n;k++)eatFromStock()}
  inc=Math.round(inc);exp=Math.round(exp);town.lastInc=inc;town.lastExp=exp;town.tithes+=inc;if(!isCreative()){town.coin+=inc-exp}
  town.hist.push({d:dayCount,pop:V.length,coin:Math.round(town.coin),mood:Math.round(town.mood)});if(town.hist.length>30)town.hist.shift();
  if(V.length)toast('day','Day '+(dayCount-1)+' ledger: +'+inc+' tithes, -'+exp+' upkeep.',4000);
  dailyExtra()}
/* ===================== GREEN TOWN (pollution, refuse, greenbelts) AND THE COLLEGIUM (campus) ===================== */
/* ---- more ward and city policies ---- */
WARD_POL.push(
 {k:'smokeless',n:'Clean Burning',lvl:3,up:3,d:'Chimney hoods and dry fuel cut smoke from workshops here by 60 percent. Workers here produce 10 percent less.'},
 {k:'organic',n:'Organic Fields',lvl:2,up:2,d:'No muck runoff from fields here and a premium for good produce. Fields here yield 10 percent less.'},
 {k:'recycle',n:'Reuse Pledge',lvl:2,up:1,d:'Households here make 40 percent less rubbish and more compost. Mood dips a little.'});
CITY_POL.push(
 {k:'cleanair',n:'Clean Air Edict',lvl:3,up:4,d:'All smoke and ground pollution drops 30 percent. Workshops produce 10 percent less.'},
 {k:'drive',n:'Tree Planting Drive',lvl:2,up:4,d:'Saplings go in around the village every day. Cleaner air and calmer streets.'},
 {k:'patron',n:'Scholar Patronage',lvl:3,up:5,d:'The town pays for study. More places at the college and faster study, but no tuition coin.'});
/* ---- new buildings ---- */
const PCOL=(id,o)=>Object.assign(PROP_TYPES[id],o);
defP('smithy','Smithy','Work',2,2,3,{coin:140,upkeep:3,lvl:3,job:{k:'smith',n:2},poll:{a:4,n:3,r:16},desc:'Hammers and a hot forge. Smiths earn good coin but the smoke and noise carry.'},[
 bx(0,0,.1,1.9,.9,1.5,K.stone),bx(-.5,.9,.5,.8,.9,.6,K.stoneD),bx(-.5,1.1,.5,.5,.1,.3,K.flame,1),bx(.6,.9,.6,.5,2.3,.5,K.stoneD),bx(.55,0,-.6,.5,.6,.4,K.iron),bx(.55,.6,-.6,.7,.15,.3,K.iron),bx(0,2.1,-.55,1.9,.12,.1,K.woodD),bx(-.8,0,-.8,.1,2.1,.1,K.woodD),bx(.8,0,-.8,.1,2.1,.1,K.woodD)]);
defP('tannery','Tannery','Work',3,2,2,{coin:120,upkeep:2,lvl:3,job:{k:'tanner',n:2},poll:{g:4,a:1,n:1,r:14},desc:'Hides drying in rows. Earns coin, but the waste fouls the ground nearby.'},[
 bx(-.9,0,-.5,.1,1.7,.1,K.woodD),bx(.9,0,-.5,.1,1.7,.1,K.woodD),bx(0,1.6,-.5,1.9,.08,.08,K.woodD),bx(-.5,.6,-.5,.5,1,.04,K.straw),bx(.4,.7,-.5,.6,.9,.04,K.clay),
 bx(-.4,0,.5,1.1,.5,.9,K.woodD),bx(-.4,.5,.5,.95,.06,.75,K.green),bx(.9,0,.55,.8,.4,.8,K.wood),bx(.9,.4,.55,.65,.05,.65,K.dark)]);
defP('mill','Windmill','Work',3,3,5,{coin:160,upkeep:2,lvl:2,job:{k:'miller',n:1},poll:{n:1,r:8},desc:'Grinds wheat into flour and bread. Turns two wheat into one bread each day, no smoke at all.'},[
 bx(0,0,0,2,3,2,K.cream),bx(0,3,0,2.3,.6,2.3,K.woodD),bx(0,3.6,0,1.3,.5,1.3,K.woodD),bx(0,2.2,-1.1,.12,4,.08,K.wood),bx(0,2.2,-1.1,4,.12,.08,K.wood),bx(1,3.1,-1.15,1.6,.8,.04,K.white),bx(-1,1.2,-1.15,1.5,.04,.8,K.white),bx(0,0,-1.02,.7,1.4,.06,K.woodD)]);
defP('midden','Refuse Pit','Green',2,2,1,{coin:50,upkeep:1,lvl:2,svc:{t:'refuse',r:22},cap:70,poll:{g:2,r:10},desc:'A fenced pit for rubbish. Holds 70 loads. A full pit fouls the ground.'},[
 bx(0,0,0,1.9,.1,1.9,K.dark),bx(-.4,.1,-.3,.7,.35,.6,K.woodD),bx(.4,.1,.4,.6,.28,.5,K.stoneD),bx(0,.1,.1,.5,.2,.4,K.clay),bx(-.92,0,0,.08,.7,1.9,K.wood),bx(.92,0,0,.08,.7,1.9,K.wood),bx(0,0,-.92,1.9,.7,.08,K.wood),bx(0,0,.92,1.9,.7,.08,K.wood)]);
defP('compost','Compost Yard','Green',2,2,2,{coin:110,upkeep:3,lvl:3,svc:{t:'refuse',r:26},job:{k:'collector',n:1},desc:'Turns rubbish into rich compost for fields. Processes 25 loads a day and collects across a wide area.'},[
 bx(-.5,0,-.5,.8,.8,.8,K.wood),bx(-.5,.8,-.5,.7,.1,.7,K.dark),bx(.5,0,-.5,.8,.7,.8,K.woodD),bx(.5,.7,-.5,.7,.1,.7,K.green),bx(0,0,.55,1.8,.6,.8,K.wood),bx(0,.6,.55,1.6,.12,.6,K.dark),bx(.8,.7,.8,.08,1.3,.08,K.woodD),bx(.8,1.9,.8,.5,.3,.04,K.green)]);
defP('orchard','Orchard Grove','Green',2,2,2,{coin:45,upkeep:1,lvl:2,svc:{t:'green',r:13},cmf:2,desc:'Fruit trees. Freshens the air, lifts land value and mood nearby, and yields a few berries each day.'},[
 bx(-.5,0,-.5,.14,.9,.14,K.woodD),bx(-.5,.8,-.5,.95,.8,.95,K.green),bx(-.2,1.15,-.5,.12,.12,.12,K.red),bx(.5,0,-.5,.14,.8,.14,K.woodD),bx(.5,.7,-.5,.9,.8,.9,K.green),bx(.5,1.0,-.1,.12,.12,.12,K.red),
 bx(-.5,0,.5,.14,.85,.14,K.woodD),bx(-.5,.75,.5,.9,.8,.9,K.green),bx(-.5,.95,.9,.12,.12,.12,K.gold),bx(.5,0,.5,.14,.9,.14,K.woodD),bx(.5,.8,.5,.95,.8,.95,K.green),bx(.2,1.2,.5,.12,.12,.12,K.red)]);
/* campus (the Collegium) */
const CAMPUS_IDS=['chancellor','lecture','guildschool','library','refectory','tourney','cloister'];
defP('chancellor',"Chancellor's Hall",'Campus',2,2,4,{coin:200,upkeep:5,lvl:3,job:{k:'master',n:1},camp:1,desc:'Heart of the Collegium. Set tuition, hire masters and manage the school in the Campus tab. Other campus buildings need this first.'},[
 bx(0,0,0,1.9,2,1.9,K.stone),bx(0,2,0,2.2,.4,2.2,K.red),bx(0,2.4,0,1.5,.5,1.5,K.red),bx(0,2.9,0,.1,1,.1,K.woodD),bx(.3,3.3,0,.6,.35,.04,K.gold),bx(0,0,-.97,.7,1.3,.06,K.woodD),bx(-.6,.9,-.97,.3,.5,.04,K.blue,1),bx(.6,.9,-.97,.3,.5,.04,K.blue,1)]);
defP('lecture','Lecture Hall','Campus',3,2,3,{coin:160,upkeep:4,lvl:3,job:{k:'student',n:6},camp:1,svc:{t:'learn',r:12},desc:'Liberal arts. Up to six scholars study here and graduate after about five days.'},[
 bx(0,0,0,2.9,1.6,1.9,K.cream),bx(0,1.6,0,3.1,.4,2.1,K.woodD),bx(0,2,0,2.3,.4,1.5,K.woodD),bx(-.9,.6,-.97,.4,.7,.04,K.blue,1),bx(0,.6,-.97,.4,.7,.04,K.blue,1),bx(.9,.6,-.97,.4,.7,.04,K.blue,1),bx(0,0,-.97,.6,1.2,.06,K.woodD)]);
defP('guildschool','Guild School','Campus',3,2,2,{coin:140,upkeep:3,lvl:3,job:{k:'apprentice',n:4},camp:1,desc:'Trade school. Apprentices become journeymen after about three days and work 20 percent harder.'},[
 bx(0,0,0,2.9,1.3,1.9,K.wood),bx(0,1.3,0,3.1,.35,2.1,K.stoneD),bx(-.9,0,-.97,.7,1,.06,K.woodD),bx(.9,.5,-.97,.5,.5,.04,K.iron),bx(.9,.9,-.99,.1,.5,.04,K.gold,1),bx(.3,0,-1.1,.6,.5,.4,K.iron)]);
defP('library','Library','Campus',2,2,3,{coin:170,upkeep:4,lvl:3,job:{k:'archivist',n:1},camp:1,light:1,emit:6,desc:'Shelves of codices. Scholars here write academic works that raise the Collegium\'s reputation.'},[
 bx(0,0,0,1.9,2,1.9,K.stoneD),bx(0,2,0,2.1,.5,2.1,K.slate||K.stone),bx(0,0,-.97,.7,1.3,.06,K.woodD),bx(-.6,1.0,-.97,.4,.4,.04,K.gold,1),bx(.6,1.0,-.97,.4,.4,.04,K.gold,1),bx(0,2.5,0,1.2,.4,1.2,K.stoneD)]);
defP('refectory','Refectory','Campus',2,2,2,{coin:90,upkeep:2,lvl:3,camp:1,job:{k:'cook',n:1},svc:{t:'social',r:12},desc:'Long tables and warm bread for scholars. Lifts mood nearby.'},[
 bx(0,0,.1,1.9,.8,.5,K.wood),bx(0,.8,.1,1.9,.08,.6,K.woodD),bx(-.6,.9,.1,.3,.2,.3,K.clay),bx(0,.9,.1,.3,.15,.3,K.cream),bx(.6,.9,.1,.3,.2,.3,K.gold),bx(0,0,-.7,1.9,.4,.3,K.woodD),bx(0,0,.9,1.9,.4,.3,K.woodD)]);
defP('tourney','Tourney Field','Campus',4,3,2,{coin:150,upkeep:3,lvl:3,camp:1,job:{k:'athlete',n:3},cmf:0,block:false,desc:'Jousting and archery grounds for the varsity team. Match days bring crowds, coin and good cheer.'},[
 bx(0,0,0,3.9,.05,2.9,K.green),bx(0,.05,0,3.5,.03,.1,K.white),bx(0,.05,-1.3,3.8,.6,.3,K.wood),bx(0,.65,-1.3,3.9,.1,.4,K.woodD),bx(-1.9,.05,.9,.06,2,.06,K.woodD),bx(-1.7,1.6,.9,.4,.3,.04,K.red),bx(1.9,.05,.9,.06,2,.06,K.woodD),bx(1.7,1.6,.9,.4,.3,.04,K.blue)]);
defP('cloister','Cloister Garden','Campus',2,2,2,{coin:60,upkeep:1,lvl:3,camp:1,svc:{t:'green',r:10},cmf:4,block:false,desc:'A quiet garden. Adds beauty to the Collegium and calm to nearby homes.'},[
 bx(0,0,0,1.9,.15,1.9,K.stone),bx(0,.15,0,1.6,.08,1.6,K.green),bx(0,.15,0,.55,.55,.55,K.stoneD),bx(0,.7,0,.42,.05,.42,K.blue),bx(-.7,.2,-.7,.25,.4,.25,K.pink),bx(.7,.2,.7,.25,.35,.25,K.gold),bx(.7,.2,-.7,.25,.45,.25,K.red),bx(-.7,.2,.7,.25,.35,.25,K.white)]);
for(const id of['smithy','tannery','mill','midden','compost','orchard',...CAMPUS_IDS])PROP_TYPES[id].parts=PROP_TYPES[id].parts.map(q=>q.slice());
/* ---- state ---- */
Object.assign(town,{refuse:0,pit:0,fert:0,trees:[],codices:[],works:0,grads:{j:0,s:0},tuition:1,masters:0,team:{name:'Hearthmoor Hawks',col:0},tourneyDay:0,lastTourism:0,lastCampus:0,enrolled:0,stars:1});
const TEAM_COLS=[['Crimson','#c9554b'],['Azure','#4f8fd1'],['Verdant','#5fae62'],['Gold','#d8b04a'],['Violet','#9a73c9']];
const TUITION=[['Free',0],['Modest',3],['Dear',6]];
const PL_N=LV_N;const polA=new Float32Array(PL_N*PL_N),polG=new Float32Array(PL_N*PL_N),polN=new Float32Array(PL_N*PL_N);
const polAt=(arr,x,z)=>arr[clamp(x>>2,0,PL_N-1)+clamp(z>>2,0,PL_N-1)*PL_N];
function polSpread(arr,x,z,v,R){const cx=x>>2,cz=z>>2,r=Math.ceil(R/4);for(let dz=-r;dz<=r;dz++)for(let dx=-r;dx<=r;dx++){const gx=cx+dx,gz=cz+dz;if(gx<0||gz<0||gx>=PL_N||gz>=PL_N)continue;const d=Math.hypot(dx,dz)*4;if(d>R)continue;arr[gx+gz*PL_N]+=v*(1-d/R)}}
function polSink(arr,x,z,R,k){const cx=x>>2,cz=z>>2,r=Math.ceil(R/4);for(let dz=-r;dz<=r;dz++)for(let dx=-r;dx<=r;dx++){const gx=cx+dx,gz=cz+dz;if(gx<0||gz<0||gx>=PL_N||gz>=PL_N)continue;const d=Math.hypot(dx,dz)*4;if(d>R)continue;arr[gx+gz*PL_N]*=1-k*(1-d/R)}}
function computePollution(){polA.fill(0);polG.fill(0);polN.fill(0);const cm=polOn('cleanair')?.7:1;
  for(const p of props){const q=p.t.poll;if(!q)continue;const sm=wardPolAt('smokeless',p.cx,p.cz)?.4:1;
    if(q.a)polSpread(polA,p.cx,p.cz,q.a*sm*cm,q.r||14);if(q.g)polSpread(polG,p.cx,p.cz,q.g*cm,q.r||12);if(q.n)polSpread(polN,p.cx,p.cz,q.n,q.r||12);
    if(p.tid==='midden'&&town.pit>p.t.cap*props.filter(o=>o.tid==='midden').length)polSpread(polG,p.cx,p.cz,3,12)}
  let k=0;for(const i of farmCells){if(++k%5)continue;const[x,y,z]=idxXYZ(i);if(!wardPolAt('organic',x,z))polSpread(polG,x,z,.25,8)}
  for(let i=0;i<traffic.length;i++){if(traffic[i]>2.5){const x=i%SX,z=(i/SX)|0;polN[(x>>2)+(z>>2)*PL_N]+=traffic[i]*.03}}for(let i=0;i<roadT.length;i++){const t=roadT[i]&15;if(t&&RT[t].noise)polN[((i%SX)>>2)+(((i/SX)|0)>>2)*PL_N]+=RT[t].noise*.06}
  for(const f of fires)polSpread(polA,f.x,f.z,3,12);
  town.uncollected=town.uncollected||0;
  for(const p of props)if(p.t.svc&&p.t.svc.t==='green'){const s=[polA,polG,polN];for(const a of s)polSink(a,p.cx,p.cz,p.t.svc.r+3,.5)}
  for(const t of town.trees){polSink(polA,t[0],t[1],9,.14);polSink(polN,t[0],t[1],9,.1);polSink(polG,t[0],t[1],7,.06)}
  for(const a of[polA,polG,polN])for(let i=0;i<a.length;i++)a[i]=Math.min(12,a[i])}
const pollPenalty=(x,z)=>Math.min(25,polAt(polA,x,z)*1.5+polAt(polN,x,z)*1.0+polAt(polG,x,z)*1.2);
function sickPol(x,z){return 1+polAt(polA,x,z)*.06+polAt(polG,x,z)*.1}
/* ---- greenbelt trees ---- */
function plantTree(x,z){const g=groundY(x,z);if(g<SEA+1||world[IDX(x,g,z)]!==GRASS)return false;for(let y=g+1;y<=g+6;y++)if(world[IDX(x,y,z)]&&!B[world[IDX(x,y,z)]].bush)return false;
  if(zone[x+z*SX]&&zone[x+z*SX]!==5)return false;if(roadG[x+z*SX]||lotAt[x+z*SX]||pcell.has(IDX(x,g+1,z)))return false;
  for(const t of town.trees)if(Math.abs(t[0]-x)<3&&Math.abs(t[1]-z)<3)return false;
  const tr={x:x+.5,y:g,z:z+.5,h:4+((hash3(x,z,6,SEED)*3)|0),pine:false,seed:hash3(x,z,7,SEED),planted:true};treeCanopies.push(tr);writeTreeBlocks(tr);
  town.trees.push([x,z]);return true}
let greenT=0;
function greenTick(dt){greenT-=dt;if(greenT>0)return;greenT=polOn('drive')?3.5:7;
  // painted greenbelt zones slowly fill with trees
  const cand=[];for(let k=0;k<160;k++){const x=3+((Math.random()*(SX-6))|0),z=3+((Math.random()*(SZ-6))|0);if(zone[x+z*SX]===5)cand.push([x,z])}
  for(const[x,z]of cand){if(!isCreative()&&town.coin<3)break;if(plantTree(x,z)){if(!isCreative())town.coin-=2;break}}
  // the planting drive adds a sapling near the village
  if(polOn('drive')&&town.hall&&(isCreative()||town.coin>=6)){for(let k=0;k<12;k++){const a=Math.random()*6.28,r=8+Math.random()*30;const x=Math.floor(town.hall.cx+Math.cos(a)*r),z=Math.floor(town.hall.cz+Math.sin(a)*r);if(plantTree(x,z)){break}}}}
/* ---- refuse and compost ---- */
function refuseDaily(){const V=villagers();if(!V.length)return;let make=0,unc=0;
  const pits=props.filter(p=>p.tid==='midden'),yards=props.filter(p=>p.tid==='compost');
  for(const e of V){const bed=propById(e.v.home);const x=bed?bed.cx:e.x,z=bed?bed.cz:e.z;let r=.6*(wardPolAt('recycle',x,z)?.6:1);make+=r;if(!covered('refuse',x,z))unc+=r}
  for(const p of props){if(p.t.job&&p.t.job.k!=='collector'&&!p.t.camp&&p.t.poll)make+=.8}
  const collected=make-unc;town.pit+=collected;
  // compost yards process rubbish into fertilizer
  let proc=0;const collectors=V.filter(e=>e.v.job&&e.v.job.k==='collector').length;
  for(const y of yards){const can=collectors>0?25:8;const take=Math.min(can,town.pit);town.pit-=take;proc+=take}
  const rec=V.filter(e=>{const b=propById(e.v.home);return b&&wardPolAt('recycle',b.cx,b.cz)}).length;
  town.fert=Math.min(120,town.fert+proc*.5+rec*.4);
  const cap=pits.length*(pits[0]?pits[0].t.cap:0)+yards.length*30;town.pit=Math.max(0,town.pit);
  town.uncollected=Math.round(unc*10)/10;town.pitCap=cap;
  if(town.pit>cap){town.pit=cap*1.05}
  if(unc>3&&town.pop>=8)crier('Rubbish is piling up in the lanes.','');
  // fertilizer is spent on the fields
  if(farmCells.size)town.fert=Math.max(0,town.fert-Math.min(6,farmCells.size/6));
  // orchards yield berries
  for(const p of props)if(p.tid==='orchard')stockAdd('berries',2)}
/* ---- industry income, mills ---- */
function industryDaily(V){let inc=0;const rate={smith:7,tanner:5};
  for(const e of V){const j=e.v.job;if(!j)continue;if(rate[j.k])inc+=rate[j.k]*(.6+e.v.mood/100*.6)*workMult(e)}
  // Milling now prepares real meals while the worker is at the mill (jsDU).
  return inc}
/* organic fields premium and farm boost */
function farmBoost(){let m=1;if(town.fert>0)m*=1.2;let org=0,n=0;for(const i of farmCells){if(++n>60)break;const[x,y,z]=idxXYZ(i);if(wardPolAt('organic',x,z))org++}if(n)m*=1-.1*org/n;if(polOn('cleanair'))m*=1;return m}
function organicIncome(V){let org=0,n=0;for(const i of farmCells){if(++n>60)break;const[x,y,z]=idxXYZ(i);if(wardPolAt('organic',x,z))org++}const farmers=V.filter(e=>e.v.job&&e.v.job.k==='farm').length;return n?Math.round(3*farmers*org/n):0}
/* ===== campus ===== */
const campusOn=()=>props.some(p=>p.tid==='chancellor');
const campusCount=()=>new Set(props.filter(p=>p.t.camp).map(p=>p.tid)).size;
function reputation(){if(!campusOn())return{score:0,stars:0};const cl=props.filter(p=>p.tid==='cloister').length;const score=campusCount()*10+town.works*1.5+Math.min(4,cl)*4+(town.grads.j+town.grads.s*2)*1.5+town.masters*5;
  const stars=score>=150?5:score>=100?4:score>=60?3:score>=30?2:1;return{score:Math.round(score),stars}}
function enrollFactor(){let f=[1.1,.9,.6][town.tuition];if(polOn('patron'))f=1.4;f*=.75+.1*reputation().stars;return f}
function slotN(p){const n=p.t.job.n+((p.slv||1)-1);const k=p.t.job.k;if(k==='student'||k==='apprentice'){if(!campusOn())return 0;return Math.max(1,Math.round(n*enrollFactor()))}if(p.t.camp&&p.tid!=='chancellor'&&!campusOn())return 0;return n}
function eligible(e,k){const ag=e.v.age??30;if(ag<14||e.v.retired||e.v.workChoice70==='light'&&HEAVY_WORK70.has(k))return false;const edu=e.v.edu||0;if(k==='apprentice')return edu<2;if(k==='student')return edu>=1&&edu<3;return true}
function assignJobs(){const V=villagers();const slots=jobSlots();const order=s=>(s.k==='student'||s.k==='apprentice')?1:0;slots.sort((a,b)=>order(a)-order(b));const used=new Map();
  for(const e of V){const j=e.v.job;if(!j)continue;const sl=slots.find(s=>s.k===j.k&&s.pid===j.pid);if(sl&&(used.get(sl)||0)<sl.n&&eligible(e,sl.k)){used.set(sl,(used.get(sl)||0)+1)}else e.v.job=null}
  for(const e of V){if(e.v.job)continue;for(const sl of slots){if((used.get(sl)||0)<sl.n&&eligible(e,sl.k)){e.v.job={k:sl.k,pid:sl.pid};used.set(sl,(used.get(sl)||0)+1);break}}}
  let open=0;for(const sl of slots)if(order(sl)===0)open+=Math.max(0,sl.n-(used.get(sl)||0));town.jobsOpen=open;
  town.enrolled=V.filter(e=>e.v.job&&(e.v.job.k==='student'||e.v.job.k==='apprentice')).length;town.unemp=V.filter(e=>!e.v.job).length}
const CODEX_A=['On the Nature of','A Treatise on','Letters Concerning','The Herbal of','Rules for','A Chronicle of','Songs and Sayings of','The Mapping of'];
const CODEX_B=['Hearthmoor Soils','Good Mortar','the Long Winter','Rye and Barley','Honest Weights','the Pale','Bees and Orchards','Rivers and Wells','the Old Keep','Comfortable Roofs','Night Watches','Wood and Stone'];
function campusDaily(){if(!campusOn())return;const V=villagers();let tuition=0,newW=0;
  const st=reputation().stars;const rate=1+town.masters*.25+(polOn('patron')?.3:0)+(st-1)*.05;
  for(const e of V){const j=e.v.job;if(!j||(j.k!=='student'&&j.k!=='apprentice'))continue;const v=e.v;v.study=(v.study||0)+rate*(v.mood>=45?1:.5);
    if(j.k==='apprentice'&&v.study>=3){v.edu=2;v.study=0;v.job=null;town.grads.j++;crier(v.name+' finished their apprenticeship and is now a journeyman.','');toast('grad',v.name+' graduated from the Guild School.',3500)}
    else if(j.k==='student'&&v.study>=5){v.edu=3;v.study=0;v.job=null;town.grads.s++;crier(v.name+' has earned a scholar\'s hood.','');toast('grad',v.name+' graduated from the Lecture Hall as a scholar.',3500)}
    else{if(!polOn('patron'))tuition+=TUITION[town.tuition][1]}
    newW+=j.k==='student'?.22:.05}
  const arch=V.filter(e=>e.v.job&&e.v.job.k==='archivist').length;newW+=arch*.7*(1+town.masters*.2);
  town.worksF=(town.worksF||0)+newW;while(town.worksF>=1){town.worksF-=1;town.works++;const t=CODEX_A[(Math.random()*CODEX_A.length)|0]+' '+CODEX_B[(Math.random()*CODEX_B.length)|0];town.codices.push({d:dayCount,t});if(town.codices.length>40)town.codices.shift();toast('codex','New academic work: '+t+'.',4000);crier('The Library shelved a new codex: '+t+'.','')}
  // beauty and edu passive: scriptorium coverage makes villagers literate
  for(const e of V){if((e.v.edu||0)===0){const b=propById(e.v.home);if(b&&covered('learn',b.cx,b.cz)){e.v.lit=(e.v.lit||0)+1;if(e.v.lit>=3)e.v.edu=1}}}
  // tourism and tourney
  const rs=reputation().stars;let tour=Math.round((rs-1)*5+town.works*.4);
  const tp=props.find(p=>p.tid==='tourney');const ath=V.filter(e=>e.v.job&&e.v.job.k==='athlete').length;
  if(tp&&ath>0&&dayCount%4===0){town.tourneyDay=dayCount;tour+=18+rs*8;toast('tourney','Match day for '+town.team.name+'. The team supports campus tourism today.',5000);crier('Match day: '+town.team.name+' are playing at the tourney field.','')}
  const cost=town.masters*6;
  if(!isCreative()){town.coin+=tuition+tour-cost}town.lastTourism=tour;town.lastCampus=tuition-cost;
  town.stars=rs}
/* ===== daily hook (called from settleDay) ===== */
function greenCampusDaily(V){refuseDaily();campusDaily();const g=industryDaily(V)+organicIncome(V);return g}
/* ===== extra mood from pollution, refuse, campus ===== */
function extraMood2(e,bed,add){const hx=bed?bed.cx:e.x,hz=bed?bed.cz:e.z;const air=polAt(polA,hx,hz),gr=polAt(polG,hx,hz),nz=polAt(polN,hx,hz);
  if(air>3)add(-Math.min(8,Math.round(air*1.1)),'Smoky air from workshops');if(gr>3)add(-Math.min(6,Math.round(gr)),'Fouled ground nearby');if(nz>5)add(-Math.min(5,Math.round(nz*.6)),'Noisy surroundings');
  if(town.level>=2&&covered('green',hx,hz))add(3,'Green space nearby');
  if(town.pop>=8&&town.level>=2&&!covered('refuse',hx,hz))add(-3,'Rubbish piles up outside');
  if(wardPolAt('recycle',hx,hz))add(-1,'Sorting rubbish is a chore');
  if(wardPolAt('smokeless',hx,hz)||wardPolAt('organic',hx,hz))add(1,'Cleaner surroundings');
  for(const[n,t]of denseMood(e))add(n,t);for(const[n,t]of calMood(e))add(n,t);for(const[n,t]of realmMood())add(n,t);for(const[n,t]of horseMood(e))add(n,t);for(const[n,t]of civicMood(e))add(n,t);for(const[n,t]of roadMood(e))add(n,t);for(const[n,t]of rentMood(e))add(n,t);for(const[n,t]of fearMood(e))add(n,t);for(const[n,t]of careMood(e))add(n,t);for(const[n,t]of beggarMood(e))add(n,t);for(const[n,t]of orphanMood(e))add(n,t);for(const[n,t]of bodyMood(e))add(n,t);
  if(dayCount===town.tourneyDay)add(4,'Match day cheer');
  const edu=e.v.edu||0;if(edu>=3)add(2,'Proud scholar');
  if(e.v.job&&(e.v.job.k==='student'||e.v.job.k==='apprentice'))add(2,'Learning something new')}
/* ===================== THE FOREST: hand building, blueprints, traps, effigies ===================== */
const bps=[];let bpSeq=1,bpVer=0;
const BP_ITEM={log:'log',logx:'log',logz:'log',planks:'planks',stake:'stake',cobble:'cobble',thatch:'thatch'};
const BP_COL={log:[.62,.42,.24],logx:[.62,.42,.24],logz:[.62,.42,.24],planks:[.85,.66,.4],stake:[.5,.36,.22],cobble:[.6,.6,.6],thatch:[.9,.8,.4]};
function rotUV(u,v,W,D,r){if(!Number.isInteger(r))return FREE_BUILD.cell(u,v,W,D,r);switch(r&3){case 0:return[u,v];case 1:return[D-1-v,u];case 2:return[W-1-u,D-1-v];default:return[v,W-1-u]}}
const BP_DEF={};
function defBP(id,label,W,D,desc,gen,o){BP_DEF[id]=Object.assign({id,label,W,D,desc,gen,kind:'bp'},o||{})}
defBP('cabin','Log Cabin',5,5,'A snug one room cabin. Walls and roof are stacked log by log. It comes with a bed, hearth and door, and villagers can live in it.',()=>{const L=[];
  for(let u=1;u<4;u++)for(let v=1;v<4;v++)L.push([u,-1,v,'planks']);
  for(let y=0;y<2;y++)for(let u=0;u<5;u++)for(let v=0;v<5;v++){const edge=u===0||v===0||u===4||v===4;if(!edge)continue;if(v===4&&u===2)continue;const corner=(u===0||u===4)&&(v===0||v===4);L.push([u,y,v,corner?'log':(v===0||v===4)?'logx':'logz'])}
  for(let u=0;u<5;u++)for(let v=0;v<5;v++)L.push([u,2,v,'logx']);
  for(let u=1;u<4;u++)for(let v=1;v<4;v++)L.push([u,3,v,'logz']);return L},{mark:[2,2],h:5});
defBP('leanto','Lean-to Shelter',4,3,'A quick open shelter against the wind. Cheap, and a safe spot for a bedroll.',()=>{const L=[];
  for(let y=0;y<3;y++){L.push([0,y,0,'log'],[3,y,0,'log']);if(y<2)L.push([0,y,2,'log'],[3,y,2,'log'])}
  for(let y=0;y<3;y++)L.push([1,y,0,'logx'],[2,y,0,'logx']);
  for(let u=0;u<4;u++)L.push([u,3,0,'logx'],[u,3,1,'logx'],[u,2,2,'logx']);return L},{mark:[1,1],h:5});
defBP('tower','Lookout Tower',7,3,'A tall log platform with steps. Guards posted here watch 24 blocks around.',()=>{const L=[];
  for(const[u,v]of[[4,0],[6,0],[4,2],[6,2]])for(let y=0;y<4;y++)L.push([u,y,v,'log']);
  for(let k=0;k<4;k++)for(let y=0;y<=k;y++)L.push([k,y,1,'log']);
  for(let u=4;u<7;u++)for(let v=0;v<3;v++)L.push([u,4,v,'logz']);
  for(const[u,v]of[[4,0],[5,0],[6,0],[6,1],[4,2],[5,2],[6,2]])L.push([u,5,v,'log']);return L},{mark:[1,0],h:8});
defBP('palisade','Palisade Wall',7,1,'A row of sharpened stakes. Raiders must chew through it. Craft stakes from logs in your Bag.',()=>{const L=[];
  for(let y=0;y<3;y++)for(let u=0;u<7;u++)L.push([u,y,0,'stake']);return L},{mark:[3,-1],h:4});
/* small wild props (placed whole with their materials) */
defP('bonfire','Bonfire','Wild',2,2,2,{cost:{log:3,stick:4,cobble:4},emit:13,light:1,warm:1,desc:'A big fire. Keeps most dark things away and lights up the camp.'},[
 bx(-.8,0,-.8,.4,.3,.4,K.stone),bx(.8,0,-.8,.4,.3,.4,K.stoneD),bx(-.8,0,.8,.4,.3,.4,K.stoneD),bx(.8,0,.8,.4,.3,.4,K.stone),bx(0,0,-.9,.5,.3,.4,K.stone),bx(0,0,.9,.5,.3,.4,K.stoneD),bx(-.9,0,0,.4,.3,.5,K.stoneD),bx(.9,0,0,.4,.3,.5,K.stone),
 bx(-.3,.1,0,.18,1,.18,K.woodD),bx(.3,.1,0,.18,1,.18,K.wood),bx(0,.1,-.3,.18,1,.18,K.wood),bx(0,.1,.3,.18,1,.18,K.woodD),bx(0,.05,0,.7,.7,.7,K.flame,1),bx(0,.5,0,.4,.8,.4,K.gold,1)]);
defP('spiketrap','Spike Trap','Wild',1,1,1,{cost:{stick:8,rope:1},block:false,desc:'Sharp stakes hidden in leaves. Hurts anything that steps here. Wears out.'},[
 bx(0,0,0,.92,.08,.92,K.woodD),bx(-.28,.08,-.28,.07,.5,.07,K.wood),bx(.28,.08,-.28,.07,.5,.07,K.wood),bx(-.28,.08,.28,.07,.5,.07,K.wood),bx(.28,.08,.28,.07,.5,.07,K.wood),bx(0,.08,0,.07,.6,.07,K.wood),bx(0,.08,-.3,.5,.05,.05,K.straw)]);
defP('raincol','Rain Collector','Wild',1,1,2,{cost:{log:2,rope:2,fiber:4},desc:'Collects clean water slowly. Press USE to drink.'},[
 bx(0,0,0,.7,.8,.7,K.wood),bx(0,.14,0,.74,.07,.74,K.iron),bx(0,.8,0,.74,.05,.74,K.blue),bx(-.42,.8,-.42,.07,1.2,.07,K.woodD),bx(.42,.8,-.42,.07,1.2,.07,K.woodD),bx(-.42,.8,.42,.07,1.2,.07,K.woodD),bx(.42,.8,.42,.07,1.2,.07,K.woodD),bx(0,2,0,1.2,.05,1.2,K.cream)]);
defP('effigy','Hollow Effigy','Hidden',1,1,3,{block:false,desc:'A crude figure of sticks and bone. The hollow folk grow bolder near it. Hold MINE to tear it down.'},[
 bx(0,0,0,.1,2.4,.1,K.woodD),bx(0,1.5,0,1.2,.08,.08,K.woodD),bx(-.35,1.0,0,.08,.6,.08,K.woodD),bx(.35,1.0,0,.08,.6,.08,K.woodD),bx(0,2.3,0,.34,.34,.34,K.white),bx(0,2.38,-.17,.1,.1,.02,K.dark),bx(0,.05,0,.7,.1,.7,K.dark)]);
defP('bpmark','Blueprint Marker','Hidden',1,1,2,{block:false,desc:'Press USE to add materials from your bag. Hold MINE to cancel the blueprint.'},[
 bx(0,0,0,.1,1.8,.1,K.woodD),bx(.25,1.3,0,.5,.35,.04,K.gold),bx(0,1.8,0,.16,.12,.16,K.red)]);
defP('tower_svc','Lookout Platform','Hidden',1,1,1,{block:false,svc:{t:'safety',r:24},job:{k:'guard',n:1},desc:'Guards watch from here.'},[]);
for(const id of['bonfire','spiketrap','raincol','effigy','bpmark','tower_svc'])PROP_TYPES[id].parts=PROP_TYPES[id].parts.map(q=>q.slice());
for(const id of['bonfire','spiketrap','raincol'])PROP_TYPES[id].wild=true;
/* ---- blueprint geometry ---- */
const bpDims=(d,rot)=>Number.isInteger(rot)?((rot&1)?[d.D,d.W]:[d.W,d.D]):FREE_BUILD.dims(d.W,d.D,rot);
function bpBuildList(type,rot,x0,z0,base){if(!Number.isInteger(rot))return FREE_BUILD.blocks(type,rot,x0,z0,base);const d=BP_DEF[type];const L=d.gen();const[Wr,Dr]=bpDims(d,rot);const out=[];
  for(const[u,y,v,nm]of L){const[ru,rv]=rotUV(u,v,d.W,d.D,rot);let n=nm;if(rot&1){if(n==='logx')n='logz';else if(n==='logz')n='logx'}out.push([x0+ru,base+y,z0+rv,BID[n],BP_ITEM[nm]])}
  out.sort((a,b)=>a[1]-b[1]);return out}
function bpCost(type){const c={};for(const[,,,,it]of BP_DEF[type].gen().map(q=>[0,0,0,0,BP_ITEM[q[3]]]))if(it)c[it]=(c[it]||0)+1;/* v113 claudeA: skip free pieces */return c}
function bpWorld(bp,u,v){const d=BP_DEF[bp.type];const[ru,rv]=rotUV(u,v,d.W,d.D,bp.rot);return[bp.x0+ru,bp.z0+rv]}

function bpSite(type,rot,cx,cz){const d=BP_DEF[type];const[Wr,Dr]=bpDims(d,rot);const x0=cx-(Wr>>1),z0=cz-(Dr>>1);const gs=[];
  for(let z=z0;z<z0+Dr;z++)for(let x=x0;x<x0+Wr;x++){const g=groundY(x,z);/* v1.12.12: the low beach can be built on, at the tide's mercy (055j); only the sea itself is refused */if(g<SEA)return{ok:false,msg:'That is in the sea',x0,z0};if(lotAt[x+z*SX])return{ok:false,msg:'Part of a town lot',x0,z0};if(roadG[x+z*SX])return{ok:false,msg:'A road is here',x0,z0};gs.push(g);
    for(let k=0;k<d.h;k++)if(pcell.has(IDX(x,g+1+k,z)))return{ok:false,msg:'Something is in the way',x0,z0}}
  gs.sort((a,b)=>a-b);if(gs[gs.length-1]-gs[0]>(HH.hills1206?HH.hills1206.lotLimit(type):6))return{ok:false,msg:'The ground is too steep here',x0,z0};if(gs[gs.length>>1]+1+d.h>=SY-2)return{ok:false,msg:'Too tall for the sky here',x0,z0};
  return{ok:true,x0,z0,base:gs[gs.length>>1]+1}}
function bpFlatten(type,rot,x0,z0,base){const d=BP_DEF[type];const[Wr,Dr]=bpDims(d,rot);
  for(let z=z0;z<z0+Dr;z++)for(let x=x0;x<x0+Wr;x++){const g=groundY(x,z);
    for(let y=base+d.h+1;y>=base;y--){const b=world[IDX(x,y,z)];if(b&&NATURAL.has(b)&&b!==STONE&&b!==SAND&&b!==DIRT&&b!==GRASS&&b!==WATER)setBlock(x,y,z,AIR)}
    if(g>=base){for(let y=g;y>=base;y--){const b=world[IDX(x,y,z)];if(b===GRASS||b===DIRT||b===STONE||b===SAND)setBlock(x,y,z,AIR)}}
    for(let y=base-1;y>=base-3&&y>0;y--){const b=world[IDX(x,y,z)];if(!b||b===WATER||(NATURAL.has(b)&&b!==GRASS&&b!==DIRT&&b!==STONE&&b!==SAND))setBlock(x,y,z,y===base-1?GRASS:DIRT);else break}
    const t=world[IDX(x,base-1,z)];if(t===DIRT)setBlock(x,base-1,z,GRASS)}}
function placeBP(type,rot,cx,cz,opts){const s=bpSite(type,rot,cx,cz);if(!s.ok){toast('bpx',s.msg+'.',2500);return false}
  const d=BP_DEF[type];bpFlatten(type,rot,s.x0,s.z0,s.base);
  const bp=makeBP(type,rot,s.x0,s.z0,s.base,{auto:!!(opts&&opts.auto)});
  // marker prop in a free cell
  const[mu,mv]=d.mark;let placed=false;const[mx0,mz0]=bpWorld(bp,mu,mv);
  for(const[ox,oz]of[[0,0],[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){const mx=mx0+ox,mz=mz0+oz;const g=groundY(mx,mz);if(g<SEA)continue;
    if(bp.list.some(q=>q[0]===mx&&q[2]===mz&&q[1]>=g+1&&q[1]<=g+2))continue;
    if(canPlaceProp(PROP_TYPES.bpmark,mx,g+1,mz,0)===null){const p=addProp('bpmark',mx,g+1,mz,0,{bpid:bp.id});bp.mark=p.id;placed=true;break}}
  if(!placed){toast('bpx','No room for the marker. Try a clearer spot.',2500);return false}
  {const lot=lotForBP(bp);bp.lot=lot.id;const mp=propById(bp.mark);if(mp){mp.lot=lot.id;lot.props.push(mp.id)}}
  bps.push(bp);bpVer++;sfx.place();burstCol(cx+.5,s.base+1,cz+.5,[.7,.55,.3],10,3);G.bpl=1;checkGoals();
  const c=bpCost(type);toast('bp',d.label+(bp.auto?' plan placed. Town builders will start when materials are in the stockpile.':' blueprint placed. Bring '+Object.keys(c).map(k=>c[k]+' '+ITEMS[k].label).join(', ')+', then press USE on the marker flag.'),6500);return true}
const bpLeft=bp=>bp.done.reduce((n,v)=>n+(v?0:1),0);
function bpUse(bp){const d=BP_DEF[bp.type];let placed=0;const miss={};
  for(let i=0;i<bp.list.length;i++){if(bp.done[i])continue;const[x,y,z,b,it]=bp.list[i];
    if(b===AIR){const c0=get(x,y,z);if(c0&&c0!==WATER)setBlock(x,y,z,AIR);bp.done[i]=1;continue}
    if(placed>=24){miss[it]=(miss[it]||0)+1;continue}
    const cur=get(x,y,z);if(cur&&cur!==WATER&&!(NATURAL.has(cur)&&cur!==STONE)&&cur!==b){continue}
    if(B[b].solid&&overlapsPlayer(x,y,z)){continue}
    if(!isCreative()&&haveAny(it)<1){miss[it]=(miss[it]||0)+1;continue}
    if(!isCreative())takeItem(it,1);setBlock(x,y,z,b);bp.done[i]=1;placed++}
  bpVer++;
  if(placed){sfx.place();G.placed+=placed;const px=bp.x0+1,pz=bp.z0+1;burstCol(px,bp.base+2,pz,[.65,.5,.3],6,3)}
  const left=bpLeft(bp);
  if(left===0){bpFinish(bp);return}
  const m=Object.keys(miss).map(k=>miss[k]+' '+ITEMS[k].label).join(', ');
  toast('bp',d.label+': '+(bp.list.length-left)+' of '+bp.list.length+' placed.'+(m?' Still needs '+m+'.':''),4500)}
function bpFinish(bp){const i=bps.indexOf(bp);if(i>=0)bps.splice(i,1);const mk=propById(bp.mark);if(mk){mk.bpid=0;const l0=bp.lot?lotOf(bp.lot):null;if(l0)l0.props=l0.props.filter(x=>x!==mk.id);mk.lot=0;removeProp(mk,false)}
  planFinish(bp);bpVer++;sfx.chime();G.bpdone=1;checkGoals()}
function bpCancel(id){const i=bps.findIndex(b=>b.id===id);if(i>=0){bps.splice(i,1);bpVer++}}
function bpsSave(){return bps.map(b=>({id:b.id,type:b.type,rot:b.rot,x0:b.x0,z0:b.z0,base:b.base,done:b.done.join(''),mark:b.mark,lot:b.lot||0,auto:!!b.auto,upg:!!b.upg,up:b.up||null,acc:b.acc||{}}))}
function bpsLoad(a){bps.length=0;let mx=0;for(const s of a||[]){const b={id:s.id,type:s.type,rot:s.rot,x0:s.x0,z0:s.z0,base:s.base,mark:s.mark,lot:s.lot||0,auto:!!s.auto,upg:!!s.upg,up:s.up||null,acc:s.acc||{}};if(!BP_DEF[b.type])continue;b.list=b.up&&BP_DEF[b.up]?upgradeList(b.up,b.type,b.rot,b.x0,b.z0,b.base):bpBuildList(b.type,b.rot,b.x0,b.z0,b.base);b.done=b.list.map((_,i)=>s.done[i]==='1'?1:0);bps.push(b);mx=Math.max(mx,b.id)}bpSeq=mx+1;bpVer++;
  for(const p of props.slice())if(p.tid==='bpmark'&&!bps.some(b=>b.id===p.bpid)){p.bpid=0;removeProp(p,false)}
  for(const b of bps){const m=props.find(p=>p.tid==='bpmark'&&p.bpid===b.id);if(m)b.mark=m.id}}
/* ---- first person placement (Survival Guide) ---- */
const gp={on:false,kind:'',key:'',rot:0,ok:false,msg:'',cx:0,cz:0,y:0,x0:0,z0:0,base:0,blocks:null};
const GUIDE_ITEMS=['cabin','leanto','tower','palisade','bonfire','spiketrap','raincol'];
const guideDef=k=>BP_DEF[k]||Object.assign({kind:'prop'},PROP_TYPES[k]);
function costTxt(c){return Object.keys(c).map(k=>{const h=haveAny(k);return`<span style="color:${isCreative()||h>=c[k]?'var(--acc)':'#e9a08a'}">${c[k]} ${ITEMS[k].label}${isCreative()?'':' ('+h+')'}</span>`}).join(' · ')}

function gpEnd(){gp.on=false;gp.blocks=null;$('#gbar').classList.add('hidden')}
function updateGP(){if(!gp.on)return;const t=tgt;if(!t||t.none||t.prop){gp.ok=false;gp.msg='Aim at the ground';gp.blocks=null;gp.show=false;updGbar();return}
  let cx=t.x,cz=t.z;if(!t.ny){cx=t.x+t.nx;cz=t.z+t.nz}
  gp.show=true;
  if(gp.kind==='bp'){const align=HH.front1207?.prepare(gp.key,gp.rot,cx,cz);if(align){cx=align.cx;cz=align.cz;}gpAutoRot(cx,cz);const s=bpSite(gp.key,gp.rot,cx,cz);if(s.ok){const rm=planRoadMsg(gp.key,gp.rot,s.x0,s.z0);if(rm){s.ok=false;s.msg=rm}}gp.ok=s.ok;gp.msg=s.ok?'':s.msg;gp.x0=s.x0;gp.z0=s.z0;gp.base=s.base||groundY(cx,cz)+1;gp.blocks=bpBuildList(gp.key,gp.rot,s.x0,s.z0,gp.base)}
  else{const g=groundY(cx,cz);gp.cx=cx;gp.cz=cz;gp.y=g+1;const T2=PROP_TYPES[gp.key];const r=canPlaceProp(T2,cx,gp.y,cz,gp.rot)||propRoadMsg(T2,cx,cz,gp.rot);gp.ok=!r&&canSpend(T2.cost);gp.msg=r||(canSpend(T2.cost)?'':'Needs '+missingText(T2.cost))}
  updGbar()}
function updGbar(){const m=$('#gmsg');const d=guideDef(gp.key);m.textContent=d.label+(gp.ok?'':' - '+(gp.msg||''));m.className=gp.ok?'':'bad'}
function gpPlace(){if(!gp.on)return;if(!gp.ok){toast('gpn',gp.msg||'Cannot place here.',2000);return}
  if(gp.kind==='bp'){const c=gp.x0+((bpDims(BP_DEF[gp.key],gp.rot)[0])>>1),z=gp.z0+((bpDims(BP_DEF[gp.key],gp.rot)[1])>>1);if(placeBP(gp.key,gp.rot,c,z))gpEnd()}
  else{const T2=PROP_TYPES[gp.key];spend(T2.cost);addProp(gp.key,gp.cx,gp.y,gp.cz,gp.rot);sfx.place();G['w_'+gp.key]=1;checkGoals();gpEnd()}}
function initGuideUI(){const bar=document.createElement('div');bar.id='gbar';bar.className='hidden';bar.innerHTML='<span id="gmsg"></span><button id="gRot">Rotate</button><button id="gOk" class="go">Place</button><button id="gNo">Cancel</button>';$('#hud').appendChild(bar);
  for(const[id,fn]of[['#gRot',()=>{if(HH.front1207)HH.front1207.rotate();else gp.rot=(gp.rot+1)&3}],['#gOk',gpPlace],['#gNo',gpEnd]])$(id).addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();audioInit();fn()});
  addEventListener('keydown',e=>{if(!gp.on)return;if(e.code==='KeyR'){if(HH.front1207)HH.front1207.rotate();else gp.rot=(gp.rot+1)&3;}else if(e.code==='Enter')gpPlace();else if(e.code==='Escape')gpEnd()})}
/* ---- ghost drawing in first person ---- */
let bpBuf=null;
function cubeQ(a,x,y,z,c){const x1=x+1,y1=y+1,z1=z+1;const q=(ax,ay,az,bx,by,bz,cx2,cy,cz2,dx,dy,dz,k)=>{const r=c[0]*k,g=c[1]*k,b=c[2]*k,al=c[3];for(const p of[[ax,ay,az],[bx,by,bz],[cx2,cy,cz2],[ax,ay,az],[cx2,cy,cz2],[dx,dy,dz]])a.push(p[0],p[1],p[2],r,g,b,al)};
  q(x,y1,z,x1,y1,z,x1,y1,z1,x,y1,z1,1);q(x,y,z,x1,y,z,x1,y,z1,x,y,z1,.6);q(x,y,z,x1,y,z,x1,y1,z,x,y1,z,.85);q(x,y,z1,x1,y,z1,x1,y1,z1,x,y1,z1,.85);q(x,y,z,x,y,z1,x,y1,z1,x,y1,z,.75);q(x1,y,z,x1,y,z1,x1,y1,z1,x1,y1,z,.75)}
function drawBPOverlay(){const tvG=bmOn&&bm.tool==='build'&&bm.sub==='plans'&&bm.planSel&&bm.ghost;if(!gp.on&&!bps.length&&!tvG)return;const a=[];if(tvG)drawPlanGhost(a);
  if(gp.on&&gp.kind==='bp'&&gp.blocks&&gp.show){/* v113 claudeA: green blueprint frame, footprint grid */const gc=gp.ok?[.62,1,.5]:[1,.45,.36];let mnx=1e9,mnz=1e9,mxx=-1e9,mxz=-1e9,by=1e9;for(const[x,y,z,b]of gp.blocks){if(b===AIR)continue;const c=BP_COL[B[b].name]||[.7,.7,.7],l=.75+.25*(c[0]+c[1]+c[2])/3;cubeQ(a,x,y,z,[gc[0]*l,gc[1]*l,gc[2]*l,.24]);if(x<mnx)mnx=x;if(z<mnz)mnz=z;if(x>mxx)mxx=x;if(z>mxz)mxz=z;if(y<by)by=y}
    if(by<1e9){const yy=gp.base+.03;for(let x=mnx;x<=mxx;x++)for(let z=mnz;z<=mxz;z++){const al=((x+z)&1)?.2:.12;for(const p of[[x+.06,z+.06],[x+.94,z+.06],[x+.94,z+.94],[x+.06,z+.06],[x+.94,z+.94],[x+.06,z+.94]])a.push(p[0],yy,p[1],gc[0],gc[1],gc[2],al)}}}
  for(const bp of bps){if(Math.hypot(bp.x0-(bmOn?bm.fx:P.x),bp.z0-(bmOn?bm.fz:P.z))>(bmOn?70:48))continue;if(bp.lot&&houseSkinned(lotOf(bp.lot)))continue;for(let i=0;i<bp.list.length;i++){if(bp.done[i])continue;const q=bp.list[i];cubeQ(a,q[0],q[1],q[2],[.55,.8,1,.3])}}
  if(!a.length)return;if(!bpBuf)bpBuf=gl.createBuffer();
  gl.useProgram(progO.p);enableAttrs(progO.a.aPos,progO.a.aCol);gl.uniformMatrix4fv(progO.u.uVP,false,mVP);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.disable(gl.CULL_FACE);
  gl.bindBuffer(gl.ARRAY_BUFFER,bpBuf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.DYNAMIC_DRAW);gl.vertexAttribPointer(progO.a.aPos,3,gl.FLOAT,false,28,0);gl.vertexAttribPointer(progO.a.aCol,4,gl.FLOAT,false,28,12);gl.drawArrays(gl.TRIANGLES,0,a.length/7);
  gl.depthMask(true);gl.enable(gl.CULL_FACE)}
function drawGPProp(){if(!gp.on||gp.kind!=='prop'||!gp.show)return;drawGhostProp(PROP_TYPES[gp.key],gp.cx,gp.y,gp.cz,gp.rot,gp.ok)}
/* ---- wild props behaviour ---- */
function useWild(p){
  if(p.bpid){const bp=bps.find(b=>b.id===p.bpid);if(bp){const l=bp.lot?lotOf(bp.lot):null;if(l)openLotPanel(l,true);else bpUse(bp)}return true}
  if(p.tid==='raincol'){if((p.wl||0)<1){toast('rc','The collector is empty. It fills slowly.',2200);return true}if(P.thirst>=99.5&&!isCreative()){toast('d','You are not thirsty right now.',1500);return true}p.wl--;P.thirst=Math.min(100,P.thirst+30);sfx.drink();toast('drink','Clean rainwater',1200);return true}
  if(p.tid==='effigy'){toast('ef','Hold MINE to tear this down.',2200);return true}
  return false}

const wildT={gt:0,ef:0};
const GNAW=new Set([BID.stake,BID.logx,BID.logz,BID.planks]);

function wildDaily(){
  // effigies appear when the hollow folk grow bold
  const eff=props.filter(p=>p.tid==='effigy');tribe.agg=Math.min(1,tribe.agg+eff.length*.015);
  if(!hasEnemies()||!town.hall)return;
  if(tribe.agg>=.3&&eff.length<3&&Math.random()<.7){for(let k=0;k<30;k++){const a=Math.random()*6.28,r=26+Math.random()*10;const x=Math.floor(town.hall.cx+Math.cos(a)*r),z=Math.floor(town.hall.cz+Math.sin(a)*r);const g=groundY(x,z);if(g<SEA+2)continue;if(canPlaceProp(PROP_TYPES.effigy,x,g+1,z,0)===null){addProp('effigy',x,g+1,z,(Math.random()*4)|0);toast('effigy','Strange stick figures have appeared at the forest edge. They are watching.',6000);caption('[wood creaks] An effigy');break}}}}
/* huskBrain: stalk, probe, retreat, attack. Keeps the hollow folk unsettling instead of rushing in */
function huskBrain(e,dist,dx,dz,dt,playerLit,day){
  if(!e.sm){e.sm='watch';e.smT=9+Math.random()*12;e.orb=Math.random()<.5?1:-1;e.prov=0}
  e.smT-=dt;if(e.prov>0)e.prov-=dt;const def=e.def;
  /* v107 codex: dirty travellers are detectable farther away. */if(dist>=30*dpEffects107(P).smell){e.stT-=dt;if(e.stT<=0){e.stT=2+Math.random()*3;const a=Math.random()*6.28;e.wx=Math.cos(a);e.wz=Math.sin(a)}steer(e,e.x+e.wx,e.z+e.wz,def.speed*.4,dt);return false}
  const edgeLit=playerLit&&dist<13;
  if(edgeLit&&e.sm!=='retreat'){e.sm='retreat';e.smT=3}
  let kin=0;for(const o of ents)if(o!==e&&!o.dead&&o.type==='husk'&&o.sm==='attack'&&Math.hypot(o.x-e.x,o.z-e.z)<22)kin++;
  const nx=-dz/(dist||1),nz=dx/(dist||1);
  switch(e.sm){
   case'watch':{if(dist<12)steer(e,e.x-dx,e.z-dz,def.speed*.55,dt);else if(dist>18)steer(e,P.x,P.z,def.speed*.5,dt);else steer(e,e.x+nx*e.orb,e.z+nz*e.orb,def.speed*.38,dt);
     if(e.smT<=0){const bold=e.prov>0||tribe.agg>.6||P.hp<35||kin>0||e.raid;
       if(bold)e.sm='attack';else if(Math.random()<.4){e.sm='probe';e.smT=5}else{e.smT=8+Math.random()*12;e.orb=-e.orb}}
     if(dist<7.5&&!edgeLit)e.sm='attack';break}
   case'probe':{steer(e,P.x,P.z,def.speed*1.1,dt);if(dist<8||e.smT<=0){e.sm='retreat';e.smT=3+Math.random()*2}break}
   case'attack':{if(dist>1.6)steer(e,P.x,P.z,def.speed,dt);else{e.wind+=dt;if(e.wind>.8){e.wind=0;if(dist<2.2)damagePlayer(7,'Pale',e.x,e.z)}}
     if(e.hp<=3&&!e.raid){e.sm='retreat';e.smT=7}else if(dist>26&&e.prov<=0){e.sm='watch';e.smT=8}break}
   default:{steer(e,e.x-dx,e.z-dz,def.speed*1.05,dt);if(e.smT<=0){e.sm='watch';e.smT=8+Math.random()*10}}}
  return true}
const RELEASE83={version:119,point:9,label:'119.9 · Datas and Tracks',source:'v119.9-claudeA'};
