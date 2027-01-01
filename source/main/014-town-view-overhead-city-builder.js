/* ===================== TOWN VIEW (overhead city builder) ===================== */
const bm={fx:SX/2,fz:SZ/2,fy:30,yaw:.7,pitch:-.95,dist:28,clipY:999,tool:'look',sub:null,level:30,wallH:3,cut:0,view:'off',mat:{wall:'plaster',floor:'wfloor',roof:'shingle'},roofStyle:'gable',autoDoor:true,autoWin:true,propSel:null,propRot:0,ghost:null,hover:null,pointers:new Map(),op:null,prev:null,hold:{rot:0,zoom:0},info:'',sel:null,wide:false,roadWidth:1,roadShape:'straight',zoneDepth:4,gest:null};
let simScale=1,ovDirty=true;
const undoStack=[],redoStack=[];let tx=null;
const BM_FOV=54*Math.PI/180;
function bmCam(){const cp=Math.cos(bm.pitch),sp=Math.sin(bm.pitch);const f=[-Math.sin(bm.yaw)*cp,sp,-Math.cos(bm.yaw)*cp];return{ex:bm.fx-f[0]*bm.dist,ey:bm.fy-f[1]*bm.dist,ez:bm.fz-f[2]*bm.dist,yaw:bm.yaw,pitch:bm.pitch,f}}
const _vm=new Float32Array(16);
function bmRay(px,py){if(S.parallel62)return parallelRay62(px,py);const c=bmCam();const W=innerWidth,H=innerHeight,asp=W/H;const vb=viewM(_vm,c.ex,c.ey,c.ez,c.yaw,c.pitch);const t=Math.tan(BM_FOV/2);const nx=(px/W)*2-1,ny=1-(py/H)*2;
  let d=[vb.f[0]+vb.r[0]*nx*t*asp+vb.u[0]*ny*t,vb.f[1]+vb.r[1]*nx*t*asp+vb.u[1]*ny*t,vb.f[2]+vb.r[2]*nx*t*asp+vb.u[2]*ny*t];const l=Math.hypot(...d);d=d.map(v=>v/l);return[[c.ex,c.ey,c.ez],d]}
function pickCell(px,py,mode){const[o,d]=bmRay(px,py);
  if(mode==='plane'){const y=bm.level+1;if(d[1]>=-.01)return null;const t=(y-o[1])/d[1];return[Math.floor(o[0]+d[0]*t),Math.floor(o[2]+d[2]*t)]}
  const h=raycast(o[0],o[1],o[2],d[0],d[1],d[2],300);if(!h||h.none)return null;return[h.x,h.z,h.y]}
/* ---- transactions / undo ---- */
function txBegin(){tx={blocks:[],wards:[],zones:[],roads:[],added:[],removed:[],coin:0,mats:{}}}
function txSet(x,y,z,b){const old=get(x,y,z);if(old===b)return false;tx.blocks.push([x,y,z,old]);setBlock(x,y,z,b);return true}
function txEnd(label){if(!tx)return;const t=tx;tx=null;if(t.blocks.length||t.added.length||t.removed.length||t.zones.length||t.roads.length||t.wards.length||t.net){undoStack.push(t);if(undoStack.length>40)undoStack.shift();redoStack.length=0;updateUndoBtn()}}
function undo(){const t=undoStack.pop();if(!t){toast('undo','Nothing to undo.',1500);return}
  for(const p of t.added){const q=props.find(r=>r.id===p.id);if(q)removeProp(q,false)}
  for(let i=t.blocks.length-1;i>=0;i--){const[x,y,z,o]=t.blocks[i];setBlock(x,y,z,o)}
  for(const r of t.removed)addProp(r.tid,r.x,r.y,r.z,r.rot,{lot:r.lot});
  for(const[i,o]of t.zones)zone[i]=o;for(const[i,o]of t.wards)dist[i]=o;wardDirty=true;for(const[i,o]of t.roads)roadG[i]=o;if(t.net)netRestore(t.net);zgDirty=true;
  if(!isCreative()){town.coin+=t.coin;for(const k in t.mats)stockAdd(k,t.mats[k])}
  ovDirty=true;worldVer++;sfx.ui();updateUndoBtn();toast('undo','Undone.',1200)}
function updateUndoBtn(){const b=document.getElementById('tvUndo');if(b)b.classList.toggle('dim',!undoStack.length)}
/* ---- cost helpers for block plans ---- */
function planCost(plan){const c={};for(const[,,,b]of plan){if(b===AIR)continue;const k=B[b].name;c[k]=(c[k]||0)+1}return c}
function costText(c){const a=[];for(const k in c)a.push(c[k]+' '+ITEMS[k].label);return a.join(', ')||'nothing'}
function applyPlan(plan,label){if(!plan.length){toast('plan','Nothing to build there.',1800);return false}
  const c=planCost(plan);if(!canSpend(c)){toast('mats','Not enough materials. Missing: '+missingText(c),4500);return false}
  txBegin();spend(c);for(const k in c)tx.mats[k]=(tx.mats[k]||0)+c[k]*(isCreative()||S.buildCost==='free'?0:1);
  let n=0;for(const[x,y,z,b]of plan)if(txSet(x,y,z,b))n++;txEnd(label);if(n){sfx.place();G.built=1;G.placed+=n;checkGoals();return true}return false}
const placeable=(old,floor)=>old===AIR||old===LEAVES||old===BID.bush||(floor&&(old===GRASS||old===DIRT||old===SAND||old===BID.path||old===BID.cpath||old===BID.farm0||old===BID.wfloor||old===BID.tfloor||old===BID.planks));
function rectCells(a,b){const x0=Math.min(a[0],b[0]),x1=Math.max(a[0],b[0]),z0=Math.min(a[1],b[1]),z1=Math.max(a[1],b[1]);const c=[];for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++)c.push([x,z]);return{x0,x1,z0,z1,c}}
function lineCells(a,b){let[x0,z0]=a,[x1,z1]=b;if(Math.abs(x1-x0)>=Math.abs(z1-z0))z1=z0;else x1=x0;const c=[];const n=Math.max(Math.abs(x1-x0),Math.abs(z1-z0));for(let i=0;i<=n;i++)c.push([x0+Math.sign(x1-x0)*i,z0+Math.sign(z1-z0)*i]);return c}
function freeLine(a,b){const c=[];let x=a[0],z=a[1];const dx=b[0]-x,dz=b[1]-z;const n=Math.max(Math.abs(dx),Math.abs(dz));for(let i=0;i<=n;i++){c.push([Math.round(a[0]+dx*i/(n||1)),Math.round(a[1]+dz*i/(n||1))])}return c}
function roadLine(a,b,shape='straight'){if(shape==='straight')return freeLine(a,b);const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);if(len<2)return freeLine(a,b);const sign=shape==='curve-right'?-1:1,off=Math.min(10,len*.22)*sign,cx=(a[0]+b[0])*.5-(dz/len)*off,cz=(a[1]+b[1])*.5+(dx/len)*off,n=Math.max(2,Math.ceil(len*1.35)),out=[],seen=new Set();for(let i=0;i<=n;i++){const t=i/n,q=1-t,x=Math.round(q*q*a[0]+2*q*t*cx+t*t*b[0]),z=Math.round(q*q*a[1]+2*q*t*cz+t*t*b[1]),k=x+z*SX;if(!seen.has(k)){seen.add(k);out.push([x,z])}}return out}
const matId=k=>BID[bm.mat[k]];
function planWall(cells){const plan=[];const m=matId('wall');let blocked=0;for(const[x,z]of cells)for(let y=1;y<=bm.wallH;y++){const old=get(x,bm.level+y,z);if(old===m)continue;if(!placeable(old,false)){blocked++;continue}plan.push([x,bm.level+y,z,m])}return{plan,blocked}}
function planFloor(rc){const plan=[];const m=matId('floor');const L=bm.level;for(const[x,z]of rc){const old=get(x,L,z);if(old===m)continue;if(!placeable(old,true)&&!(NATURAL.has(old)&&old!==WATER&&old!==LOG)){continue}plan.push([x,L,z,m]);
    for(let y=L-1;y>=Math.max(1,L-6);y--){const o=get(x,y,z);if(o&&o!==WATER&&o!==LEAVES)break;plan.push([x,y,z,DIRT])}}return plan}
function planRoom(r){const plan=[];let blocked=0;if(r.x1-r.x0<2||r.z1-r.z0<2)return{plan,blocked,tooSmall:true};
  const inner=[];for(let z=r.z0+1;z<r.z1;z++)for(let x=r.x0+1;x<r.x1;x++)inner.push([x,z]);
  const fl=planFloor(inner);const ring=[];for(const[x,z]of r.c)if(x===r.x0||x===r.x1||z===r.z0||z===r.z1)ring.push([x,z]);
  // door on the side that faces the camera
  const cam=bmCam();const side=Math.abs(cam.ex-(r.x0+r.x1)/2)>Math.abs(cam.ez-(r.z0+r.z1)/2)?(cam.ex>(r.x0+r.x1)/2?'x1':'x0'):(cam.ez>(r.z0+r.z1)/2?'z1':'z0');
  let door=null;if(bm.autoDoor){door=side==='x1'?[r.x1,(r.z0+r.z1)>>1]:side==='x0'?[r.x0,(r.z0+r.z1)>>1]:side==='z1'?[(r.x0+r.x1)>>1,r.z1]:[(r.x0+r.x1)>>1,r.z0]}
  const w=planWall(ring);blocked=w.blocked;const wm=matId('wall');
  const set=new Map();for(const p of w.plan)set.set(p[0]+','+p[1]+','+p[2],p);
  const out=[...fl];for(const p of w.plan){const[x,y,z]=p;const corner=(x===r.x0||x===r.x1)&&(z===r.z0||z===r.z1);
    if(door&&x===door[0]&&z===door[1]&&y<=bm.level+2)continue;
    if(bm.autoWin&&!corner&&y===bm.level+2&&bm.wallH>=3){const along=(x===r.x0||x===r.x1)?z-r.z0:x-r.x0;const len=(x===r.x0||x===r.x1)?r.z1-r.z0:r.x1-r.x0;if(along%3===2&&len>=4&&!(door&&Math.abs(x-door[0])+Math.abs(z-door[1])<2)){out.push([x,y,z,BID.window]);continue}}
    out.push(corner?[x,y,z,BID.beam]:p)}
  return{plan:out,blocked,door}}
function planRoof(r){const plan=[];const y0=bm.level+bm.wallH+1;const w=r.x1-r.x0+1,d=r.z1-r.z0+1;const m=matId('roof');const alongX=w>=d;const style=bm.roofStyle;
  const put=(x,y,z)=>{if(y>=SY-1)return;const o=get(x,y,z);if(o===m)return;if(o===AIR||o===LEAVES||o===BID.bush)plan.push([x,y,z,m])};
  if(style==='flat'){for(let z=r.z0-1;z<=r.z1+1;z++)for(let x=r.x0-1;x<=r.x1+1;x++)put(x,y0,z)}
  else if(style==='hip'){for(let k=0;;k++){const x0=r.x0-1+k,x1=r.x1+1-k,z0=r.z0-1+k,z1=r.z1+1-k;if(x0>x1||z0>z1)break;for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++)if(k===0||x===x0||x===x1||z===z0||z===z1)put(x,y0+k,z)}}
  else{for(let k=0;;k++){let a0,a1;if(alongX){a0=r.z0-1+k;a1=r.z1+1-k}else{a0=r.x0-1+k;a1=r.x1+1-k}if(a0>a1)break;
      const b0=alongX?r.x0-1:r.z0-1,b1=alongX?r.x1+1:r.z1+1;for(let a=a0;a<=a1;a++)for(let b=b0;b<=b1;b++){if(k===0||a===a0||a===a1||b===b0||b===b1)alongX?put(b,y0+k,a):put(a,y0+k,b)}}}
  return plan}
function planDemo(r){const plan=[];const L=bm.level;for(const[x,z]of r.c){for(let y=L+1;y<=Math.min(SY-2,L+16);y++){const o=get(x,y,z);if(o&&!NATURAL.has(o))plan.push([x,y,z,AIR])}
    const f=get(x,L,z);if(f===BID.wfloor||f===BID.tfloor)plan.push([x,L,z,GRASS])}return plan}
/* ---- actions for each build tool on commit ---- */
function connectPlayerHomeToRoad(r,door){
  // Find a short, clear ground route from a player-built home's doorway to the
  // existing road network. This keeps first-person homes and Town View connected.
  if(!door)return 0;
  const [dx,dz]=door, dirs=[[1,0],[-1,0],[0,1],[0,-1]];
  const starts=dirs.map(([x,z])=>[dx+x,dz+z]).filter(([x,z])=>x>=2&&z>=2&&x<SX-2&&z<SZ-2&&!r.c.some(c=>c[0]===x&&c[1]===z));
  const q=[],prev=new Map();
  for(const [x,z] of starts){const i=x+z*SX;if(roadG[i])return 0;if(!buildableCell(x,z))continue;const b=world[IDX(x,groundY(x,z)+1,z)];if(b&&B[b].solid&&!b.bush)continue;prev.set(i,-1);q.push([x,z,0])}
  let end=-1;
  for(let h=0;h<q.length;h++){
    const [x,z,d]=q[h],i=x+z*SX;
    if(roadG[i]){end=i;break} if(d>=10)continue;
    for(const [ox,oz] of dirs){const nx=x+ox,nz=z+oz,ni=nx+nz*SX;if(nx<2||nz<2||nx>=SX-2||nz>=SZ-2||prev.has(ni)||lotAt[ni]>0)continue;
      if(roadG[ni]){prev.set(ni,i);end=ni;break}
      if(!buildableCell(nx,nz))continue;const g=groundY(nx,nz),b=world[IDX(nx,g+1,nz)],b2=world[IDX(nx,g+2,nz)];if((b&&B[b].solid&&!b.bush)||(b2&&B[b2].solid&&!b2.bush))continue;
      prev.set(ni,i);q.push([nx,nz,d+1])}
    if(end>=0)break;
  }
  if(end<0)return 0;
  const path=[];let at=end;while(at>=0){path.push([at%SX,Math.floor(at/SX)]);at=prev.get(at)}path.reverse();let made=0,cost=0;
  for(let j=0;j<path.length-1;j++){const [x,z]=path[j],i=x+z*SX;if(roadG[i])continue;const g=groundY(x,z);if(g<0)continue;cost+=1;made++}
  if(!isCreative()&&town.coin<cost){toast('home-road','Home is built, but you need '+cost+' coins to connect its doorway to a road.',3200);return 0}
  for(let j=0;j<path.length-1;j++){const [x,z]=path[j],i=x+z*SX;if(roadG[i])continue;const g=groundY(x,z);if(g<0)continue;if(world[IDX(x,g+1,z)]===BID.bush)setBlock(x,g+1,z,AIR);setBlock(x,g,z,BID.path);roadG[i]=1;zone[i]=0}
  if(!isCreative())town.coin-=cost;if(made){ovDirty=true;G.road=1;checkGoals()}return made;
}
function autoZoneResidence(r,door){
  // Player-built rooms and nearby available land participate in the same residential
  // zoning system as Town View. The footprint is zoned first, with a small buffer of
  // adjacent buildable cells so the town can grow around a hand-built home organically.
  // Never overwrite roads, occupied lots, water, or obstructed terrain.
  const changes=[];const candidates=new Set();
  for(const[x,z]of r.c){
    for(let dz=-2;dz<=2;dz++)for(let dx=-2;dx<=2;dx++){
      const nx=x+dx,nz=z+dz;if(nx<3||nz<3||nx>=SX-3||nz>=SZ-3)continue;
      if(Math.abs(dx)+Math.abs(dz)>3)continue;
      candidates.add(nx+nz*SX);
    }
  }
  for(const i of candidates){const x=i%SX,z=(i/SX)|0;
    if(roadG[i]||lotAt[i]>0||!buildableCell(x,z))continue;
    if(zone[i]!==1)changes.push([i,zone[i]]);
  }
  if(changes.length){txBegin();for(const[i,old]of changes){tx.zones.push([i,old]);zone[i]=1}txEnd('residential zoning')}
  const connected=connectPlayerHomeToRoad(r,door);
  ovDirty=true;G.zone=1;checkGoals();
  toast('homezone',connected?'Home built: nearby buildable land is zoned green and a path now connects it to the road network.':'Home built: nearby buildable land is automatically zoned green for housing.',3500);
}
function commitBuild(op){const sub=bm.sub;const a=op.start,b=op.cur;if(!a||!b)return;
  if(sub==='wall'){const r=planWall(lineCells(a,b));if(r.blocked)toast('blk','Part of the line is blocked by terrain or trees.',2500);applyPlan(r.plan,'wall')}
  else if(sub==='floor'){applyPlan(planFloor(rectCells(a,b).c),'floor')}
  else if(sub==='room'){const r=rectCells(a,b);const p=planRoom(r);if(p.tooSmall){toast('small','Rooms need at least 3 by 3 blocks.',2500);return}
    if(p.blocked)toast('blk','Part of the room is blocked by terrain or trees.',2500);
    if(applyPlan(p.plan,'room')){autoZoneResidence(r,p.door);if(p.door){const[dx,dz]=p.door;const alongX=!(dx===r.x0||dx===r.x1);txBegin();const t=PROP_TYPES.door;
      for(const y of[1,2])txSet(dx,bm.level+y,dz,AIR);if(canPlaceProp(t,dx,bm.level+1,dz,alongX?0:1,true)===null){if(canSpend(t.cost)){spend(t.cost);tx.added.push(addProp('door',dx,bm.level+1,dz,alongX?0:1,{}))}}txEnd()}}}
  else if(sub==='roof'){applyPlan(planRoof(rectCells(a,b)),'roof')}
  else if(sub==='demo'){bmDemolish(rectCells(a,b))}
  else if(sub==='ground'){bmFlatten(rectCells(a,b))}}
function bmDemolish(r){txBegin();let n=0;
  for(const l of lots.slice()){let hit=false;for(const[x,z]of lotCells(l))if(x>=r.x0&&x<=r.x1&&z>=r.z0&&z<=r.z1){hit=true;break}
    if(hit){const rect=lotCells(l);let x0=1e9,x1=-1,z0=1e9,z1=-1;for(const[x,z]of rect){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}
      for(const p of props.filter(p=>p.lot===l.id))removeProp(p,false);
      for(let z=z0-1;z<=z1+1;z++)for(let x=x0-1;x<=x1+1;x++){for(let y=l.y+1;y<=Math.min(SY-2,l.y+16);y++){const o=world[IDX(x,y,z)];if(o&&!NATURAL.has(o))setBlock(x,y,z,AIR)}const f=world[IDX(x,l.y,z)];if(f===BID.wfloor||f===BID.tfloor||f===BID.path||f===BID.cpath)setBlock(x,l.y,z,GRASS);if(rect.some(c=>c[0]===x&&c[1]===z))lotAt[x+z*SX]=0}
      lots.splice(lots.indexOf(l),1);n+=10;toast('demo','The whole building was removed.',2500)}}
  for(const p of props.slice()){if(p.fixed||p.t.fixed)continue;if(p.x>=r.x0&&p.x<=r.x1&&p.z>=r.z0&&p.z<=r.z1){tx.removed.push({tid:p.tid,x:p.x,y:p.y,z:p.z,rot:p.rot,lot:p.lot});removeProp(p,true);n++}}
  for(const[x,y,z,b]of planDemo(r))if(txSet(x,y,z,b))n++;
  txEnd();ovDirty=true;if(n)sfx.brk(BID.planks);else toast('demo','Nothing to remove there.',1800)}
function bmFlatten(r){txBegin();let n=0;const L=bm.level;for(const[x,z]of r.c){if(x<2||z<2||x>=SX-2||z>=SZ-2)continue;
    for(let y=L+1;y<=Math.min(SY-2,L+14);y++){const o=get(x,y,z);if(o&&(NATURAL.has(o)||GROUNDB.has(o))&&o!==WATER){if(txSet(x,y,z,AIR))n++}}
    for(let y=Math.max(1,L-8);y<L;y++){const o=get(x,y,z);if(!o||o===WATER){if(txSet(x,y,z,DIRT))n++}}
    const o=get(x,L,z);if(o!==GRASS&&o!==BID.path&&o!==BID.cpath&&(!o||GROUNDB.has(o)||o===WATER)){if(txSet(x,L,z,GRASS))n++}}
  txEnd();if(n)sfx.place();ovDirty=true}
function bmDoor(c){const[x,z]=c;const L=bm.level;const o=get(x,L+1,z);if(!o||NATURAL.has(o)||!B[o].solid){toast('d','Aim at a wall you built and press A to put a door in it.',2500);return}
  const t=PROP_TYPES.door;if(!canSpend(t.cost)){toast('mats','Needs '+missingText(t.cost),3000);return}
  const alongX=(get(x-1,L+1,z)&&get(x+1,L+1,z))?true:(get(x,L+1,z-1)&&get(x,L+1,z+1))?false:true;
  txBegin();for(const y of[1,2])txSet(x,L+y,z,AIR);txSet(x,L,z,get(x,L,z)||BID.wfloor);
  if(canPlaceProp(t,x,L+1,z,alongX?0:1,true)===null){spend(t.cost);tx.added.push(addProp('door',x,L+1,z,alongX?0:1,{}))}txEnd();sfx.place();G.built=1;checkGoals()}
function bmWindow(c){const[x,z]=c;const L=bm.level;const o=get(x,L+2,z);if(!o||NATURAL.has(o)||!B[o].solid){toast('d','Aim at a wall you built and press A to put a window in it.',2500);return}
  const k={window:1};if(!canSpend(k)){toast('mats','Needs 1 Lattice Window. Craft some at a workbench from glass and sticks.',3500);return}
  txBegin();spend(k);txSet(x,L+2,z,BID.window);txEnd();sfx.place()}
/* ---- props placement (services + furniture) ---- */
function ghostOK(){const g=bm.ghost,t=bm.propSel&&PROP_TYPES[bm.propSel];if(!g||!t)return{ok:false,msg:''};
  const y=bm.tool==='svc'?groundY(g[0],g[1])+1:bm.level+1;const err=canPlaceProp(t,g[0],y,g[1],bm.propRot);
  if(err)return{ok:false,msg:err,y};if(bm.tool==='svc'){const rm=propRoadMsg(t,g[0],g[1],bm.propRot);if(rm)return{ok:false,msg:rm,y}}
  if(!isCreative()&&bm.tool==='svc'&&town.level<t.lvl)return{ok:false,msg:'Unlocks at '+TOWN_LEVELS[t.lvl-1].n,y};
  if(!isCreative()&&t.coin&&town.coin<t.coin)return{ok:false,msg:'Needs '+t.coin+' coins',y};
  if(!canSpend(t.cost))return{ok:false,msg:'Needs '+missingText(t.cost),y};return{ok:true,y}}
function placeGhost(){if(bm.tool==='road'&&RD.pend){bulldoze(RD.pend);RD.pend=null;refreshConfirm();return}if(bm.tool==='build'&&bm.sub==='plans'){planPlace();return}const t=PROP_TYPES[bm.propSel];const r=ghostOK();if(!r.ok){toast('gh',r.msg||'Pick a spot first.',2500);return}
  const g=bm.ghost;txBegin();spend(t.cost);if(!isCreative()&&t.coin)town.coin-=t.coin,tx.coin+=t.coin;for(const k in t.cost)tx.mats[k]=(tx.mats[k]||0)+(isCreative()||S.buildCost==='free'?0:t.cost[k]);
  const p=addProp(t.id,g[0],r.y,g[1],bm.propRot,{});tx.added.push(p);txEnd();sfx.place();G.built=1;if(t.svc)G.svc=1;if(t.job)G.post=1;if(t.id==='bed'){G.bed=1}checkGoals();ovDirty=true;if(t.svc)computeLandValue();town.anaVer=-1;
  if(t.cat==='Home'||t.cat==='Decor')G.furn=(G.furn||0)+1}
/* ---- pointer handling ---- */
let _lastCell=null;

function cellFor(px,py){return pickCell(px,py,(bm.tool==='build'&&bm.sub!=='plans'&&!(bm.sub==='furn'&&S.freeBuild62&&S.groundProps62))?'plane':'terrain')}
function bmDown(e){const lk=document.getElementById('look');try{lk.setPointerCapture(e.pointerId)}catch(_){}
  bm.pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,btn:e.button,t:performance.now(),mv:0,type:e.pointerType});audioInit();e.preventDefault();
  if(bm.pointers.size===2){bm.op=null;bm.prev=null;const p=[...bm.pointers.values()];bm.gest={d:Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y),a:Math.atan2(p[1].y-p[0].y,p[1].x-p[0].x),mx:(p[0].x+p[1].x)/2,my:(p[0].y+p[1].y)/2};return}
  if(bm.pointers.size>2)return;
  const mouseCam=e.pointerType==='mouse'&&(e.button===1||e.button===2);
  if(mouseCam||bm.tool==='look'||bm.tool==='view'||bm.tool==='budget'||bm.tool==='town'){bm.op={cam:true,btn:e.button};return}
  const c=cellFor(e.clientX,e.clientY);bm.hover=c;
  if(bm.tool==='land'&&c){landDown(c);return}if(bm.tool==='road'&&c){roadDown(c);return}if(bm.tool==='zone'&&bm.zoneMode!=='rect'&&c){bm.op={zp:true};zonePaintAt(c,true);ovDirty=true;return}
  if(bm.tool==='svc'||(bm.tool==='build'&&(bm.sub==='furn'||bm.sub==='plans'))){if(c){bm.ghost=[c[0],c[1]];snapGhost();refreshConfirm()}bm.op={ghost:true};return}
  if(!c){bm.op={cam:true};return}
  if(bm.tool==='build'&&(bm.sub==='door'||bm.sub==='window')){bm.op={tap:true,start:c,cur:c};return}
  bm.op={start:c,cur:c,cells:[c]};updatePreview()}
function bmMove(e){const p=bm.pointers.get(e.pointerId);if(!p){if(e.pointerType==='mouse'){const c=cellFor(e.clientX,e.clientY);bm.hover=c;if(bm.tool==='road'&&c&&RD.a){RD.cur=c;roadInfo()}if(c&&(bm.tool==='svc'||(bm.tool==='build'&&(bm.sub==='furn'||bm.sub==='plans')))&&(bm.propSel||bm.planSel)){bm.ghost=[c[0],c[1]];snapGhost();if(bm.sub==='plans')refreshConfirm()}}return}
  const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;p.mv+=Math.abs(dx)+Math.abs(dy);
  if(bm.pointers.size>=2&&bm.gest){const q=[...bm.pointers.values()];const d=Math.hypot(q[0].x-q[1].x,q[0].y-q[1].y),a=Math.atan2(q[1].y-q[0].y,q[1].x-q[0].x),mx=(q[0].x+q[1].x)/2,my=(q[0].y+q[1].y)/2;
    bm.dist=clamp(bm.dist*bm.gest.d/Math.max(20,d),8,bmMaxD());let da=a-bm.gest.a;while(da>Math.PI)da-=6.283;while(da<-Math.PI)da+=6.283;bm.yaw-=da;panBy(mx-bm.gest.mx,my-bm.gest.my);bm.gest={d,a,mx,my};return}
  const op=bm.op;if(!op)return;
  if(op.cam){if(e.pointerType==='mouse'&&op.btn===2){bm.yaw-=dx*.006;bm.pitch=clamp(bm.pitch-dy*.004,-1.45,-.35)}else panBy(dx,dy);return}
  if(op.ghost){const c=cellFor(e.clientX,e.clientY);if(c){bm.ghost=[c[0],c[1]];snapGhost();refreshConfirm()}return}
  const c=cellFor(e.clientX,e.clientY);if(!c)return;bm.hover=c;
  if(op.land){landMove(c);return}if(op.rd||op.doz){roadMove(c);return}if(op.zp){zonePaintAt(c,false);ovDirty=true;return}
  if(op.tap){op.cur=c;return}
  if(bm.tool==='road'){op.cells=roadLine(op.start,c,bm.roadShape||'straight')}
  op.cur=c;updatePreview()}
function bmUp(e){const p=bm.pointers.get(e.pointerId);bm.pointers.delete(e.pointerId);if(bm.pointers.size<2)bm.gest=null;
  const op=bm.op;if(!p||!op||bm.pointers.size>0&&!op.cam){return}
  bm.op=null;
  if(op.cam){if(p.mv<10&&performance.now()-p.t<350){bmTap(e.clientX,e.clientY)}return}
  if(op.ghost)return;
  if(op.land){bm.op=op;landUp();return}if(op.rd||op.doz){bm.op=op;roadUp();return}if(op.zp){if(tx)txEnd();ovDirty=true;return}
  if(op.tap){if(p.mv<14){if(bm.sub==='door')bmDoor(op.start);else bmWindow(op.start)}bm.prev=null;return}
  bm.prev=null;commitTool(op)}
function commitTool(op){
  if(bm.tool==='road'){const kind=bm.sub==='cobble'?2:1;let cells=expandRoadCells(op.cells,bm.roadWidth||1)
    if(bm.sub==='erase'){txBegin();const olds=cells.map(([x,z])=>[x+z*SX,roadG[x+z*SX]]);const n=eraseRoad(cells);for(const o of olds)tx.roads.push(o);txEnd();if(n)sfx.brk(BID.dirt)}
    else{const olds=cells.map(([x,z])=>[x+z*SX,roadG[x+z*SX]]);const g=cells.map(([x,z])=>[x,z,groundY(x,z),world[IDX(x,Math.max(0,groundY(x,z)),z)]]);
      txBegin();const c0=town.coin;const n=paintRoad(cells,kind);if(n){for(const[x,z,y,b]of g)if(b!==world[IDX(x,Math.max(0,y),z)])tx.blocks.push([x,y,z,b]);for(const o of olds)tx.roads.push(o);tx.coin=c0-town.coin;sfx.place()}txEnd()}}
  else if(bm.tool==='ward'){const r=rectCells(op.start,op.cur);if(r.c.length>1600){toast('big','That area is too large. Try a smaller rectangle.',2500);return}const id=+bm.sub;if(id===0){toast('nw','Make a ward first with + New ward.',2500);return}
    const olds=r.c.map(([x,z])=>[x+z*SX,dist[x+z*SX]]);txBegin();const n=paintWard(r.c,id<0?0:id);for(const o of olds)tx.wards.push(o);txEnd();if(n)sfx.place()}
  else if(bm.tool==='zone'){const r=rectCells(op.start,op.cur);if(r.c.length>900){toast('big','That area is too large. Try a smaller rectangle.',2500);return}const olds=r.c.map(([x,z])=>[x+z*SX,zone[x+z*SX]]);const kind=+bm.sub;
    txBegin();const n=paintZone(r.c,kind);if(kind===2)for(const[x,z]of r.c){}for(const o of olds)tx.zones.push(o);txEnd();if(n)sfx.place();else toast('zn','Nothing could be zoned there (water, road or building).',2500)}
  else if(bm.tool==='build')commitBuild(op)}
function bmTap(px,py){
  // tap on villager or prop in look mode
  const[o,d]=bmRay(px,py);let best=null,bt=1e9;
  for(const e of ents){if(e.dead||e.type!=='villager'||e.hidden)continue;const hw=.9,hh=2.2;const mn=[e.x-hw,e.y,e.z-hw],mx=[e.x+hw,e.y+hh,e.z+hw];let t0=0,t1=1e9;
    for(let a=0;a<3;a++){if(Math.abs(d[a])<1e-6){if(o[a]<mn[a]||o[a]>mx[a]){t0=1e9;break}}else{let a0=(mn[a]-o[a])/d[a],a1=(mx[a]-o[a])/d[a];if(a0>a1){const q=a0;a0=a1;a1=q}t0=Math.max(t0,a0);t1=Math.min(t1,a1);if(t0>t1){t0=1e9;break}}}
    if(t0<bt){bt=t0;best=e}}
  if(best){openVillager(best);return}
  {const c=pickCell(px,py,'terrain');const pr=propAtTap(c);if(pr&&bm.tool!=='build'){openProp(pr);return}
   if(c&&bm.tool==='look'){const lo=lotAt[c[0]+c[1]*SX];const L=lo?lotOf(lo):null;if(L&&(L.plan||L.bpid)){openLotPanel(L);return}}}
  if(bm.tool==='look'){const c=pickCell(px,py,'terrain');if(c){const pr=pcell.get(IDX(c[0],c[1],c[2]))||propAtCell(c[0],c[2]+1,c[1]);const lot=lotAt[c[0]+c[1]*SX]?lotOf(lotAt[c[0]+c[1]*SX]):null;
      if(lot){toast('lot',lot.name+(lot.state==='site'?' (under construction)':'')+'. Use Build > Demolish to clear it.',3500)}else toast('c','Ground level here: '+groundY(c[0],c[1])+'. Land value '+Math.round(landAt(c[0],c[1])),2500)}}}
function bmWheel(e){bm.dist=clamp(bm.dist*(e.deltaY>0?1.12:.89),8,bmMaxD())}
function panBy(dx,dy){const k=bm.dist*.0021;const s=Math.sin(bm.yaw),c=Math.cos(bm.yaw);bm.fx-=(c*dx+s*dy)*k;bm.fz-=(-s*dx+c*dy)*k;clampFocus()}
function clampFocus(){bm.fx=clamp(bm.fx,4,SX-4);bm.fz=clamp(bm.fz,4,SZ-4)}
function updateBM(dt){
  const[kx,kz]=kbMove();let ix=inp.mx+kx,iz=inp.mz+kz;const sp=bm.dist*.9*dt;const s=Math.sin(bm.yaw),c=Math.cos(bm.yaw);
  bm.fx+=(-s*iz+c*ix)*sp;bm.fz+=(-c*iz-s*ix)*sp;
  if(keys.KeyQ)bm.yaw+=1.4*dt;if(keys.KeyE)bm.yaw-=1.4*dt;
  bm.yaw+=bm.hold.rot*1.3*dt;bm.dist=clamp(bm.dist*(1+bm.hold.zoom*1.2*dt),8,bmMaxD());clampFocus();
  const g=groundY(Math.floor(bm.fx),Math.floor(bm.fz));bm.fy+=((g<0?bm.fy:g+1)-bm.fy)*Math.min(1,6*dt);
  bm.clipY=bm.tool==='build'||bm.cut?(bm.cut===0?999:bm.cut===1?bm.level+bm.wallH+1.5:bm.level+1.5):999;
  if(bm.tool==='build'&&bm.cut===0)bm.clipY=999;
  // time rules
  simScale=bm.speed;if(bm.tool==='build'&&S.buildPause&&bm.speed>0)simScale=0}
/* ---- overlays (zones, previews, info views) ---- */
const progO=mkProg(`attribute vec3 aPos;attribute vec4 aCol;uniform mat4 uVP;varying vec4 vC;void main(){vC=aCol;gl_Position=uVP*vec4(aPos,1.);}`,`precision mediump float;varying vec4 vC;void main(){gl_FragColor=vC;}`);
const ovBuf=gl.createBuffer(),ovDyn=gl.createBuffer();let ovN=0;
function quad(a,x,y,z,c,s){s=s||1;const x1=x+s,z1=z+s;a.push(x,y,z,c[0],c[1],c[2],c[3],x1,y,z,c[0],c[1],c[2],c[3],x1,y,z1,c[0],c[1],c[2],c[3],x,y,z,c[0],c[1],c[2],c[3],x1,y,z1,c[0],c[1],c[2],c[3],x,y,z1,c[0],c[1],c[2],c[3])}
const VIEWCOL={refuse:[.7,.6,.4,.42],green:[.45,.9,.4,.42],health:[.5,.9,.6,.42],fire:[.98,.55,.25,.42],learn:[.6,.7,1,.42],trade:[.9,.85,.5,.42],land:null,water:[.35,.6,1,.42],market:[.98,.8,.3,.42],faith:[.75,.55,.95,.42],safety:[.95,.4,.35,.42],social:[.95,.6,.3,.42]};
function buildStaticOv(){const a=[];drawZoneGrid(a);drawContours(a);
  if(bm.tool==='ward')for(let z=0;z<SZ;z++)for(let x=0;x<SX;x++){const id=dist[x+z*SX];if(!id)continue;const g=groundY(x,z);if(g<0)continue;quad(a,x,g+1.04,z,WARD_COL[id].slice(0,3).concat(.38))}
  for(let z=0;z<SZ;z++)for(let x=0;x<SX;x++){const zi=zone[x+z*SX];if(!zi||zi===2||ZC.own[x+z*SX]>=0)continue;const g=groundY(x,z);if(g<0)continue;quad(a,x+.06,g+1.03,z+.06,ZCOL[zi],.88)}
  for(const l of lots)if(l.state==='site')for(const[x,z]of lotCells(l))quad(a,x,l.y+1.05,z,[1,.9,.4,.35]);
  if(bm.view!=='off'){rebuildSvcCache();
    for(let z=0;z<SZ;z+=2)for(let x=0;x<SX;x+=2){const g=groundY(x,z);if(g<SEA+1)continue;let c=null;
      if(bm.view==='land'){const v=landAt(x,z)/100;c=[1-v*.8,.3+v*.6,.25,.4]}
      else if(bm.view==='pollution'){const a1=polAt(polA,x,z),g1=polAt(polG,x,z),n1=polAt(polN,x,z);const m=Math.max(a1,g1,n1);if(m>.6){const f=Math.min(1,m/8);c=a1>=g1&&a1>=n1?[.5+f*.3,.5,.5,.2+f*.4]:g1>=n1?[.55,.35+f*.1,.15,.2+f*.4]:[.7,.4+f*.2,.9,.2+f*.35]}}
      else if(bm.view==='wards'){const id=dist[x+z*SX];if(id)c=WARD_COL[id].slice(0,3).concat(.42)}
      else if(bm.view==='traffic'){let t=0;for(let dz=0;dz<2;dz++)for(let dx=0;dx<2;dx++)t=Math.max(t,traffic[x+dx+(z+dz)*SX]);if(t>.5){const f=Math.min(1,t/trafficCap(x,z));c=[.4+f*.6,.9-f*.6,.3,.5]}}
      else if(bm.view==='happy'){let m=happyAt(x,z);if(m<0)m=happyAt(x+1,z);if(m<0)m=happyAt(x,z+1);if(m<0)m=happyAt(x+1,z+1);if(m>=0){const f=Math.max(0,Math.min(1,m/100));c=[1-f*.85,.25+f*.65,.2,.55]}}
      else if(bm.view==='crime'){const h=crimeAt(x+1,z+1);if(h>.08){const f=Math.min(1,h/3);c=[.55+f*.45,.35-f*.3,.3-f*.2,.25+f*.45]}}
      else if(bm.view==='foul'){const f=foulAt(x+1,z+1);if(f>.9){const k=Math.min(1,f/6);c=[.42+k*.3,.38+k*.1,.1,.22+k*.45]}}
      else if(bm.view==='level'){c=null}
      else if(covered(bm.view,x+1,z+1))c=VIEWCOL[bm.view];
      if(c)ovQuad(a,x,z,c)}}
  ovN=a.length/7;gl.bindBuffer(gl.ARRAY_BUFFER,ovBuf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.DYNAMIC_DRAW);ovDirty=false}
function updatePreview(){const op=bm.op;if(!op||!op.start){bm.prev=null;return}let cells=[],col=[1,1,1,.38],info='';
  const t=bm.tool;
  if(t==='road'){bm.prev=null;return;cells=op.cells.slice(-400).map(([x,z])=>[x,groundY(x,z)+1.06,z]);col=bm.sub==='erase'?[.95,.35,.3,.45]:bm.sub==='cobble'?[.85,.85,.8,.5]:[.8,.6,.35,.5];
    const n=expandRoadCells(op.cells,bm.roadWidth||1).length;info=bm.sub==='erase'?'Bulldoze '+n+' tiles':(bm.sub==='cobble'?'Cobblestone ':'Dirt ')+(bm.roadWidth===1?'local street':bm.roadWidth===2?'collector road':'main road')+(bm.roadShape!=='straight'?' · curved':'')+': about '+(isCreative()?0:n*(bm.sub==='cobble'?3:1))+' coins'}
  else if(t==='ward'){const r=rectCells(op.start,op.cur);cells=r.c.slice(0,1600).map(([x,z])=>[x,groundY(x,z)+1.06,z]);const id=+bm.sub;col=id>0?WARD_COL[id].slice(0,3).concat(.55):[.9,.3,.3,.4];const w=wardById(id);info=(w?w.name:'Erase ward')+': '+(r.x1-r.x0+1)+' x '+(r.z1-r.z0+1)}
  else if(t==='zone'){const r=rectCells(op.start,op.cur);cells=r.c.slice(0,900).map(([x,z])=>[x,groundY(x,z)+1.06,z]);col=bm.sub==='0'?[.9,.3,.3,.4]:ZCOL[+bm.sub].slice(0,3).concat(.55);info=ZNAME[+bm.sub]+': '+(r.x1-r.x0+1)+' x '+(r.z1-r.z0+1)}
  else if(t==='build'){const L=bm.level,y=L+1.06;const sub=bm.sub;
    if(sub==='wall'){const r=planWall(lineCells(op.start,op.cur));cells=lineCells(op.start,op.cur).map(([x,z])=>[x,y,z]);col=[.5,.8,1,.5];info='Wall '+cells.length+' long, '+bm.wallH+' high. Needs '+costText(planCost(r.plan))}
    else if(sub==='floor'){const rc=rectCells(op.start,op.cur);cells=rc.c.slice(0,900).map(([x,z])=>[x,y,z]);col=[.6,1,.6,.45];info='Floor '+(rc.x1-rc.x0+1)+' x '+(rc.z1-rc.z0+1)+'. Needs '+costText(planCost(planFloor(rc.c)))}
    else if(sub==='room'){const rc=rectCells(op.start,op.cur);cells=rc.c.slice(0,900).map(([x,z])=>[x,y,z]);col=[.5,.8,1,.45];const p=planRoom(rc);info=p.tooSmall?'Make the room at least 3 by 3':'Room '+(rc.x1-rc.x0+1)+' x '+(rc.z1-rc.z0+1)+'. Needs '+costText(planCost(p.plan))}
    else if(sub==='roof'){const rc=rectCells(op.start,op.cur);cells=rc.c.slice(0,900).map(([x,z])=>[x,L+bm.wallH+1.06,z]);col=[1,.7,.4,.5];info='Roof over '+(rc.x1-rc.x0+1)+' x '+(rc.z1-rc.z0+1)+'. Needs '+costText(planCost(planRoof(rc)))}
    else if(sub==='demo'||sub==='ground'){const rc=rectCells(op.start,op.cur);cells=rc.c.slice(0,900).map(([x,z])=>[x,y,z]);col=sub==='demo'?[.95,.35,.3,.5]:[.7,.6,.4,.5];info=sub==='demo'?'Remove everything built in this area':'Level the ground to height '+bm.level}}
  bm.prev={cells,col};bm.info=info;setInfo(info,true)}
function drawOverlays(){gl.disable(gl.CULL_FACE);gl.useProgram(progO.p);enableAttrs(progO.a.aPos,progO.a.aCol);gl.uniformMatrix4fv(progO.u.uVP,false,mVP);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
  if(ovDirty)buildStaticOv();
  if(ovN){gl.bindBuffer(gl.ARRAY_BUFFER,ovBuf);gl.vertexAttribPointer(progO.a.aPos,3,gl.FLOAT,false,28,0);gl.vertexAttribPointer(progO.a.aCol,4,gl.FLOAT,false,28,12);gl.drawArrays(gl.TRIANGLES,0,ovN)}
  const a=[];
  if(bm.prev)for(const[x,y,z]of bm.prev.cells)quad(a,x,y,z,bm.prev.col);
  if(bm.hover&&!bm.op&&bm.tool!=='look'&&!(bm.tool==='svc')&&bm.tool!=='view'){const[x,z]=bm.hover;quad(a,x,(bm.tool==='build'?bm.level+1.06:groundY(x,z)+1.06),z,[1,1,1,.3])}
  // service radius for ghost
  drawCoverage(a);
  drawRoadTool(a);drawLandTool(a);drawRealmBeacon(a);drawTrafficRibbons(a);drawNoRoad(a);
  // selected villager ring
  if(bm.sel&&!bm.sel.dead){const e=bm.sel;quad(a,e.x-.6,e.y+.07,e.z-.6,[1,.9,.3,.7],1.2)}
  if(a.length){gl.bindBuffer(gl.ARRAY_BUFFER,ovDyn);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.DYNAMIC_DRAW);gl.vertexAttribPointer(progO.a.aPos,3,gl.FLOAT,false,28,0);gl.vertexAttribPointer(progO.a.aCol,4,gl.FLOAT,false,28,12);gl.drawArrays(gl.TRIANGLES,0,a.length/7)}
  gl.depthMask(true)}
function drawGhostsAndMoods(){
  if(bm.ghost&&bm.propSel&&(bm.tool==='svc'||(bm.tool==='build'&&bm.sub==='furn'))){const t=PROP_TYPES[bm.propSel];const r=ghostOK();const y=r.y!==undefined?r.y:(bm.tool==='svc'?groundY(bm.ghost[0],bm.ghost[1])+1:bm.level+1);drawGhostProp(t,bm.ghost[0],y,bm.ghost[1],bm.propRot,r.ok)}
  // mood pips over villagers
  gl.uniform1f(progE.u.uEmit,1);for(const e of ents){if(e.type!=='villager'||e.dead||e.hidden)continue;const m=e.v.mood/100;const col=m>=.7?[.4,.9,.45]:m>=.45?[.95,.8,.35]:[.95,.4,.35];setTRS(tA,e.x,e.y+2.35,e.z,0,.26,.26,.26);gl.uniformMatrix4fv(progE.u.uModel,false,tA);gl.uniform4f(progE.u.uColor,col[0],col[1],col[2],1);gl.drawArrays(gl.TRIANGLES,0,cubeV.length/6)}}
/* ===================== TOWN VIEW UI ===================== */
const tvEl=$('#tv');
tvEl.innerHTML=`<div id="tvTop"><button class="hbtn" id="tvWalk">Walk</button><div id="tvSpeed"><button data-sp="0">Pause</button><button data-sp="1" class="on">1x</button><button data-sp="3">3x</button></div><div id="tvChips"></div><button class="hbtn" id="tvMenu">Menu</button></div>
<div id="tvCam"><button id="cL" aria-label="rotate left">&#8634;</button><button id="cR" aria-label="rotate right">&#8635;</button><button id="cI" aria-label="zoom in">+</button><button id="cO" aria-label="zoom out">&minus;</button><button id="tvUndo" class="dim">Undo</button></div>
<div id="tvBottom"><div id="tvInfo"></div><div id="tvConfirm" class="hidden"><span id="tvCmsg"></span><button id="tvRot">Rotate</button><button id="tvPlace" class="go">Place</button><button id="tvCancel">Cancel</button></div><div id="tvOpts"></div><div id="tvTools"></div></div>`;
const TOOLS=[['look','Look'],['road','Roads'],['zone','Zones'],['land','Landscape'],['ward','Wards'],['svc','Services'],['build','Build'],['view','Views'],['budget','Budget'],['town','Town']];
const prevent=(el,fn)=>{el.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();audioInit();fn(e)})};
function mk(tag,cls,html,fn){const el=document.createElement(tag);if(cls)el.className=cls;if(html!==undefined)el.innerHTML=html;if(fn)prevent(el,fn);return el}
let infoT=0;function setInfo(t,keep){const el=$('#tvInfo');el.textContent=t||'';el.style.display=t?'block':'none';clearTimeout(infoT);if(t&&!keep&&!bm.op)infoT=setTimeout(()=>{if(!bm.op)el.style.display='none'},6000)}
const TOOLHINT={get land(){return 'Shape the land, plant forests and dig ponds. Contour lines show the height of the ground. LB and RB change the tool.'},
get ward(){return 'Pick a ward with LB and RB, then hold '+bn(0)+' and steer to paint it. Open Policies to set its rules. Aim at a service building and press '+bn(0)+' to assign it to a ward.'},
get look(){return 'Left stick moves the view, right stick turns it, LT and RT zoom. Aim at a villager and press '+bn(0)+' to see how they feel.'},
get road(){return 'Aim where the road starts and press '+bn(0)+', then press '+bn(0)+' again at each bend. '+bn(1)+' finishes the road. D-pad up or down switches to upgrading. A white zoning grid appears beside every road.'},
get zone(){return 'Hold '+bn(0)+' and steer to paint zones onto the white grid beside your roads. Greens are homes, blues are markets and offices, yellow is workshops. D-pad up or down changes the brush size.'},
get svc(){return 'Pick a service or workplace with LB and RB, aim the ghost with the left stick and press '+bn(0)+' to place it. D-pad up or down turns it. Healers Houses provide healthcare; Churchyards provide deathcare.'},
get build(){return 'Build your own house. Finished rooms become residential zones and try to connect to the town road network. LB and RB pick a part; D-pad up or down changes the floor. Time is paused while you build.'},
get view(){return 'LB and RB pick an overlay to see land value or service coverage.'}};
function renderTools(){const t=$('#tvTools');t.innerHTML='';for(const[id,n]of TOOLS){t.appendChild(tapBtn(mk('button','tool'+(bm.tool===id?' on':''),n),()=>{bm.optsHidden=false;selectTool(id)}))}}
function selectTool(id){sfx.ui();bm.op=null;bm.prev=null;bm.ghost=null;bm.propSel=null;refreshConfirm();
  if(id==='budget'){openTown('budget');return}if(id==='town'){openTown('overview');return}
  bm.tool=id;roadReset();ovDirty=true;bm.sub=id==='land'?'land':id==='road'?'road':id==='zone'?'1':id==='ward'?(wards[0]?String(wards[0].id):'0'):id==='build'?'wall':id==='view'?bm.view:null;if(id==='view')bm.sub=bm.view;
  renderTools();renderOpts();setInfo(TOOLHINT[id]||'');ovDirty=true}
function chip(label,on,fn,cls){const b=mk('button','chip2'+(on?' on':'')+(cls?' '+cls:''),label);tapBtn(b,fn);return b}
function renderOpts(){const o=$('#tvOpts');o.innerHTML='';const t=bm.tool;setTimeout(syncOptsTog,0);
  const row=()=>{const r=mk('div','orow');o.appendChild(r);return r};
  if(t==='look'){return}
  if(t==='road'){renderRoadOpts(row)}
  else if(t==='land'){renderLandOpts(row)}else if(t==='zone'){renderZoneOpts(row)}
  else if(t==='ward'){const r=row();for(const w of wards)r.appendChild(chip('<i class="dot" style="background:rgb('+WARD_COL[w.id].slice(0,3).map(v=>v*255|0)+')"></i>'+w.name,bm.sub===String(w.id),()=>{bm.sub=String(w.id);renderOpts()}));
    if(wards.length<8)r.appendChild(chip('+ New ward',false,()=>{const w=newWard();if(w){bm.sub=String(w.id);crier('A new ward was drawn: '+w.name+'.')}renderOpts()}));r.appendChild(chip('Erase',bm.sub==='-1',()=>{bm.sub='-1';renderOpts()}));r.appendChild(chip('Policies',false,()=>{wardOpen=bm.sub>0?+bm.sub:0;openTown('wards')}))}
  else if(t==='view'){const r=row();for(const[k,l]of[['off','Off'],['land','Land value'],['wards','Wards'],['traffic','Traffic'],['water','Water'],['market','Market'],['faith','Shrine'],['safety','Safety'],['social','Tavern'],['health','Healer'],['fire','Fire'],['learn','Scribe'],['trade','Trade'],['pollution','Pollution'],['refuse','Refuse'],['green','Green']])r.appendChild(chip(l,bm.view===k,()=>{bm.view=k;bm.sub=k;ovDirty=true;renderOpts()}))}
  else if(t==='svc'){const r=row();for(const p of PROP_LIST){if(!(p.cat==='Service'||p.cat==='Work'||p.cat==='Campus'||p.cat==='Green'))continue;const locked=!isCreative()&&S.freeBuild62===false&&town.level<p.lvl;
      r.appendChild(chip(p.label+' <small>'+(locked?TOWN_LEVELS[p.lvl-1].n:(p.coin+'c'))+'</small>',bm.propSel===p.id,()=>{if(locked){toast('lock',p.label+' unlocks at '+TOWN_LEVELS[p.lvl-1].n+' ('+TOWN_LEVELS[p.lvl-1].pop+' villagers).',3000);return}bm.propSel=p.id;bm.propRot=0;bm.ghost=bm.hover||[Math.floor(bm.fx),Math.floor(bm.fz)];setInfo(p.desc||'');renderOpts();refreshConfirm()},locked?'dim':''))}}
  else if(t==='build'){
    const r1=row();for(const[k,l]of[['plans','Plans'],['wall','Wall'],['room','Room'],['floor','Floor'],['roof','Roof'],['door','Door'],['window','Window'],['furn','Furnish'],['ground','Flatten'],['demo','Demolish']])r1.appendChild(chip(l,bm.sub===k,()=>{bm.sub=k;bm.propSel=k==='furn'?(bm.propSel||'bed'):null;bm.ghost=null;bm.prev=null;refreshConfirm();setInfo(BHINT[k]);renderOpts()}));r1.appendChild(chip('Landscape',false,()=>selectTool('land')));if(bm.sub==='plans'){r1.remove();renderPlanOpts(row);return}
    const r2=row();
    r2.appendChild(chip('Level '+bm.level+' &#9660;',false,()=>{bm.level=Math.max(1,bm.level-1);renderOpts()}));r2.appendChild(chip('&#9650;',false,()=>{bm.level=Math.min(SY-8,bm.level+1);renderOpts()}));
    r2.appendChild(chip('Next floor',false,()=>{bm.level=Math.min(SY-8,bm.level+bm.wallH+1);renderOpts()}));r2.appendChild(chip('Match ground',false,()=>{bm.level=Math.max(1,groundY(Math.floor(bm.fx),Math.floor(bm.fz)));renderOpts()}));
    r2.appendChild(chip('Walls '+bm.wallH+' high &minus;',false,()=>{bm.wallH=Math.max(2,bm.wallH-1);renderOpts()}));r2.appendChild(chip('+',false,()=>{bm.wallH=Math.min(6,bm.wallH+1);renderOpts()}));
    const r3=r2;
    r3.appendChild(chip('Wall: '+ITEMS[bm.mat.wall].label,false,()=>openMats('wall')));r3.appendChild(chip('Floor: '+ITEMS[bm.mat.floor].label,false,()=>openMats('floor')));r3.appendChild(chip('Roof: '+ITEMS[bm.mat.roof].label,false,()=>openMats('roof')));
    if(bm.sub==='roof')for(const s of['gable','hip','flat'])r3.appendChild(chip(s[0].toUpperCase()+s.slice(1),bm.roofStyle===s,()=>{bm.roofStyle=s;renderOpts()}));
    if(bm.sub==='room'){r3.appendChild(chip('Auto door',bm.autoDoor,()=>{bm.autoDoor=!bm.autoDoor;renderOpts()}));r3.appendChild(chip('Auto windows',bm.autoWin,()=>{bm.autoWin=!bm.autoWin;renderOpts()}))}
    for(const[k,l]of[[0,'Walls up'],[1,'Cutaway'],[2,'Walls down']])r3.appendChild(chip(l,bm.cut===k,()=>{bm.cut=k;renderOpts()}));
    if(bm.sub==='furn'){furnRows(row)}}
}
const BHINT={plans:'Pick a plan, move the ghost, then tap Place. Town builders take materials from the stockpile, or build it yourself from the marker flag.',wall:'Hold A and steer in a straight line to raise a wall.',room:'Hold A and steer to draw a room with walls, floor, door and windows.',floor:'Hold A and steer to lay a floor.',roof:'Hold A and steer over the outside of your walls to add a roof.',door:'Aim at a wall and press A to cut a doorway.',window:'Aim at a wall and press A to add a window.',furn:'Choose furniture with LB and RB, aim the ghost, then press A to place it. A bed in a closed room with a door becomes a home.',ground:'Hold A and steer to level the ground to the current level.',demo:'Hold A and steer over what you want to remove. Auto-built houses are removed whole.'};
function refreshConfirm(){const _pb=$('#tvPlace');if(_pb)_pb.textContent=(bmOn&&bm.tool==='road'&&RD.pend)?'Bulldoze':'Place';if(bmOn&&bm.tool==='road'&&RD.pend){const c=$('#tvConfirm');c.classList.remove('hidden');$('#tvCmsg').textContent='Bulldoze '+(RD.pend.segs.length+RD.pend.legacy.length)+(RD.pend.segs.length+RD.pend.legacy.length>1?' road pieces?':' road piece?');$('#tvCmsg').className='bad';return}if(bmOn&&bm.tool==='build'&&bm.sub==='plans'){planConfirm();return}const c=$('#tvConfirm');const show=bm.ghost&&bm.propSel&&(bm.tool==='svc'||(bm.tool==='build'&&bm.sub==='furn'));c.classList.toggle('hidden',!show);if(!show)return;
  const t=PROP_TYPES[bm.propSel];const r=ghostOK();$('#tvCmsg').textContent=t.label+(r.ok?'':' - '+r.msg);$('#tvCmsg').className=r.ok?'':'bad'}
function openMats(cat){const lists={wall:['plaster','stone_brick','planks','cobble','brick','beam','thatch','cl_white','cl_red','cl_blue','cl_green','cl_yellow','cl_black'],floor:['wfloor','tfloor','planks','cobble','path','cpath','stone_brick','cl_red','cl_blue','cl_green'],roof:['shingle','slate','thatch','planks','brick','cobble']};
  inMenu=true;paused=true;setHud(false);
  showScreen(`<div class="panel wide"><h2>Choose ${cat} material</h2><p>Costs come from your bag and the town stockpile. ${isCreative()||S.buildCost==='free'?'Building is free right now.':''}</p><div class="grid">${lists[cat].map(k=>`<button class="cell" data-m="${k}" title="${ITEMS[k].label}" style="${bm.mat[cat]===k?'border-color:var(--acc2)':''}"><img class="ico" src="${iconURL(k)}"><b>${isCreative()?'':haveAny(k)}</b></button>`).join('')}</div><p>Selected: <b>${ITEMS[bm.mat[cat]].label}</b></p><button class="btn pri" data-a="done">Done</button></div>`);
  scr.onclick=e=>{const b=e.target.closest('button');if(!b)return;sfx.ui();if(b.dataset.m){bm.mat[cat]=b.dataset.m;openMats(cat)}else if(b.dataset.a==='done'){closePanel();renderOpts()}}}
function closePanel(){hideScreen();inMenu=false;paused=false;setHud(true);if(bmOn){renderTools();renderOpts()}else{refreshHotbar();renderGoals()}}
/* ---- chips, demand bars ---- */

function updateTownChip(){const cap=town.beds;const d=town.demand;const hr=gameHour(),hh=Math.floor(hr),mm=Math.floor((hr-hh)*60);
  const fn=foodCount();const html=`${demandHTML()}
  <span class="ch">Day ${dayCount} ${String(hh).padStart(2,'0')}:${String(mm).padStart(2,'0')}</span><span class="ch">Pop ${town.pop}/${cap}</span><span class="ch ${town.mood<45?'bad':''}">Mood ${town.mood}</span><span class="ch ${town.coin<60&&!isCreative()?'bad':''}">${isCreative()?'Coins free':town.coin+' coins'}</span>${town.rigN?`<span class="ch ${town.flow<60?'bad':''}">Traffic ${town.flow}%</span>`:''}<span class="ch">Wood ${town.stock.log||0}</span><span class="ch">Stone ${town.stock.cobble||0}</span><span class="ch ${fn<town.pop&&town.pop?'bad':''}">Food ${fn}</span>`;
  const c=$('#tvChips');if(c)c.innerHTML=html;const tc=$('#tchip');if(tc)tc.textContent=`${TOWN_LEVELS[town.level-1].n} · ${town.pop} villagers · mood ${town.mood} · ${isCreative()?'free':town.coin+' coins'}${lawChip()}`}
/* ---- town panel ---- */
function openTown(tab){if(!running)return;if(document.pointerLockElement)document.exitPointerLock();inMenu=true;paused=true;setHud(false);tab=tab||'overview';computeLandValue();assignHomes();assignJobs();town.notes=advisor();
  const V=villagers();const tabs=[['overview','Overview'],['people','People'],['wards','Wards'],...(town.level>=3||campusOn()?[['campus','Campus']]:[]),['almanac','Almanac'],['realm','Realm'],['stock','Stockpile'],['budget','Budget'],['services','Services'],['crier','Crier']];
  let body='';
  if(tab==='almanac'){body=almanacHTML()}else if(tab==='realm'){body=realmHTML()}else if(tab==='overview'){const nx=TOWN_LEVELS[town.level];const pr=nx?Math.min(100,town.pop/nx.pop*100):100;
    body=`<div class="stats"><div><b>${town.pop}</b><span>villagers</span></div><div><b>${town.beds}</b><span>beds in homes</span></div><div><b>${town.mood}</b><span>average mood</span></div><div><b>${town.jobsOpen}</b><span>open jobs</span></div><div><b>${town.unemp}</b><span>without work</span></div><div><b>${lots.filter(l=>l.state==='done').length}</b><span>buildings grown</span></div><div><b>${town.reputation??50}</b><span>renown</span></div><div><b>${town.honor??0}</b><span>settler standing</span></div><div><b>${town.bounty??0}</b><span>bounty</span></div></div>
    ${nx?`<p>Next milestone: <b>${nx.n}</b> at ${nx.pop} villagers</p><div class="bar"><u style="width:${pr}%"></u></div>`:'<p>You have reached the highest town level.</p>'}
    <h3>What the town needs</h3>${town.notes.length?town.notes.map(n=>'<div class="note">'+n+'</div>').join(''):'<div class="note ok">Everything is running smoothly.</div>'}
    ${envHTML()}
    <h3>History</h3><canvas id="tchart" width="520" height="130"></canvas><p class="small"><span style="color:#8fd9a8">&#9632;</span> villagers &nbsp; <span style="color:#f2c879">&#9632;</span> coins &nbsp; <span style="color:#e9786a">&#9632;</span> mood. One point per day.</p>`}
  else if(tab==='people'){body=V.length?V.map((e,i)=>`<button class="person" data-v="${i}"><b>${e.v.name}</b><span>${e.v.job?JOBNAME[e.v.job.k]:'no job'}</span><span class="mp ${e.v.mood>=70?'g':e.v.mood>=45?'y':'r'}">${e.v.mood}</span><small>${e.v.act}</small></button>`).join(''):'<p>No villagers yet. Build a closed house with a bed and a door, or zone Homes beside a road.</p>'}
  else if(tab==='wards')body=wardsHTML();else if(tab==='crier')body=crierHTML();else if(tab==='campus')body=campusHTML();
  else if(tab==='stock'){const keys=[...new Set([...Object.keys(town.stock),...Object.keys(inv).filter(k=>ITEMS[k].kind!=='tool')])];
    body=`<p>The stockpile belongs to the whole village. Villagers add to it and eat from it. You can give materials or take what you need.</p>`+(keys.length?keys.map(k=>`<div class="recipe"><img class="ico" src="${iconURL(k)}"><div><b>${ITEMS[k].label}</b><div class="need">Stockpile ${town.stock[k]||0} · Bag ${inv[k]||0}</div></div><span><button data-take="${k}">Take</button> <button data-give="${k}">Give</button></span></div>`).join(''):'<p>Nothing stored yet.</p>')+`<button class="btn" data-a="giveall">Give all my materials</button>`}
  else if(tab==='services')body=servicesHTML();
  else if(typeof budgetHTML==='function')body=budgetHTML();
  else{const inc=town.lastInc,exp=town.lastExp;let up={};for(const p of props)if(p.t.upkeep)up[p.t.label]=(up[p.t.label]||0)+p.t.upkeep;
    body=`<div class="stats"><div><b>${isCreative()?'free':Math.round(town.coin)}</b><span>coins</span></div><div><b>+${inc}</b><span>tithes yesterday</span></div><div><b>-${exp}</b><span>upkeep yesterday</span></div></div>
    <h3>Tithes</h3><p>Villagers pay coins each day. Higher tithes bring more coins but lower mood.</p>${['Low','Normal','High'].map((l,i)=>`<button class="btn sm${town.tax===i?' pri':''}" data-tax="${i}">${l}</button>`).join('')}
    <h3>Edicts</h3><div class="row"><label>Night Watch<small>Safer nights across the village. Costs 4 coins a day.</small></label><button class="tog${town.edicts.watch?' on':''}" data-ed="watch"></button></div><div class="row"><label>Harvest Feast<small>Raises mood. Everyone eats an extra meal a day.</small></label><button class="tog${town.edicts.feast?' on':''}" data-ed="feast"></button></div>
    <h3>Upkeep</h3>${Object.keys(up).length?Object.keys(up).map(k=>'<div class="note">'+k+': '+up[k]+' coins a day</div>').join(''):'<p>No services yet.</p>'}`}
  showScreen(`<div class="panel wide"><div style="display:flex;justify-content:space-between;align-items:center"><h2>${town.name} · ${TOWN_LEVELS[town.level-1].n}</h2><button class="btn sm" data-a="close">Close</button></div><div class="tabs">${tabs.map(([k,l])=>`<button data-tab="${k}" class="${tab===k?'on':''}">${l}</button>`).join('')}</div>${body}</div>`);
  if(tab==='overview')drawChart();
  scr.onclick=e=>{const b=e.target.closest('button');if(!b)return;audioInit();sfx.ui();if(extraClick(b,tab))return;
    if(b.dataset.tab)openTown(b.dataset.tab);else if(b.dataset.a==='close')closePanel();
    else if(b.dataset.v!==undefined)openVillager(V[+b.dataset.v],tab);
    else if(b.dataset.take){const k=b.dataset.take;const n=Math.min(town.stock[k]||0,10);if(n){stockAdd(k,-n);giveItem(k,n,true)}openTown('stock')}
    else if(b.dataset.give){const k=b.dataset.give;const n=Math.min(inv[k]||0,10);if(n){takeItem(k,n);stockAdd(k,n)}openTown('stock')}
    else if(b.dataset.a==='giveall'){for(const k of Object.keys(inv)){if(ITEMS[k].kind==='tool')continue;const n=inv[k];takeItem(k,n);stockAdd(k,n)}openTown('stock')}
    else if(b.dataset.tax!==undefined){town.tax=+b.dataset.tax;openTown('budget')}
    else if(b.dataset.ed){town.edicts[b.dataset.ed]=!town.edicts[b.dataset.ed];openTown('budget')}}}
function drawChart(){const c=$('#tchart');if(!c)return;const g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);const h=town.hist;g.strokeStyle='rgba(255,255,255,.15)';g.lineWidth=1;for(let i=1;i<4;i++){g.beginPath();g.moveTo(0,i*c.height/4);g.lineTo(c.width,i*c.height/4);g.stroke()}
  if(h.length<2){g.fillStyle='#a9bdb0';g.font='14px system-ui';g.fillText('The chart fills in as days pass.',14,c.height/2);return}
  const line=(key,col,max)=>{g.strokeStyle=col;g.lineWidth=2.5;g.beginPath();h.forEach((p,i)=>{const x=i/(h.length-1)*(c.width-10)+5,y=c.height-6-(Math.max(0,p[key])/max)*(c.height-14);i?g.lineTo(x,y):g.moveTo(x,y)});g.stroke()};
  line('pop','#8fd9a8',Math.max(4,...h.map(p=>p.pop)));line('coin','#f2c879',Math.max(100,...h.map(p=>p.coin)));line('mood','#e9786a',100)}
function openVillagerInfo(e,back){if(!e||e.dead)return;if(document.pointerLockElement)document.exitPointerLock();inMenu=true;paused=true;setHud(false);moodOf(e);const v=e.v;const bed=propById(v.home);
  showScreen(`<div class="panel"><h2>${v.name}</h2><p>${lifeLabel(e)} · ${v.job?'Works as a '+JOBNAME[v.job.k]:lifeStage(e)==='child'?'Too young to work':v.retired?'Retired':'Looking for work'} · ${bed?'Has a home':'No home yet'}</p><div class="bar"><u style="width:${v.mood}%;background:${v.mood>=70?'var(--acc)':v.mood>=45?'var(--acc2)':'var(--bad)'}"></u></div><p><b>Mood ${v.mood}</b> · ${v.act}</p><h3>Why they feel this way</h3>${v.reasons.length?v.reasons.map(([n,t])=>`<div class="note ${n>=0?'ok':''}">${n>0?'+':''}${n} ${t}</div>`).join(''):'<p>Nothing special.</p>'}
  <button class="btn" data-a="show">Show me in Town View</button><button class="btn pri" data-a="close">Close</button></div>`);
  scr.onclick=ev=>{const b=ev.target.closest('button');if(!b)return;sfx.ui();if(b.dataset.a==='show'){closePanel();if(!bmOn)enterTV();bm.fx=e.x;bm.fz=e.z;bm.sel=e}else if(b.dataset.a==='close'){if(back)openTown(back);else closePanel()}}}
/* ---- wiring ---- */
initTVMobile();prevent($('#tvWalk'),()=>exitTV());prevent($('#tvMenu'),()=>openPause());
for(const b of $('#tvSpeed').querySelectorAll('button'))prevent(b,()=>{bm.speed=+b.dataset.sp;for(const x of $('#tvSpeed').querySelectorAll('button'))x.classList.toggle('on',x===b);sfx.ui()});
const holdBtn=(id,key,val)=>{const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();bm.hold[key]=val;b.setPointerCapture(e.pointerId)});const u=()=>{bm.hold[key]=0};b.addEventListener('pointerup',u);b.addEventListener('pointercancel',u)};
holdBtn('#cL','rot',-1);holdBtn('#cR','rot',1);holdBtn('#cI','zoom',-1);holdBtn('#cO','zoom',1);
prevent($('#tvUndo'),()=>undo());
prevent($('#tvRot'),()=>{bm.propRot=(bm.propRot+1)&3;refreshConfirm()});prevent($('#tvPlace'),()=>placeGhost());prevent($('#tvCancel'),()=>{bm.ghost=null;bm.propSel=null;RD.pend=null;refreshConfirm();renderOpts()});
function enterTV(){if(!running||bmOn)return;if(terrainEdit.on)terrainMode(false);if(document.pointerLockElement)document.exitPointerLock();bmOn=true;bm.fx=P.x;bm.fz=P.z;bm.fy=P.y;bm.level=Math.max(1,groundY(Math.floor(P.x),Math.floor(P.z)));bm.tool='look';bm.sub=null;bm.cut=0;bm.speed=1;bm.sel=null;
  for(const x of $('#tvSpeed').querySelectorAll('button'))x.classList.toggle('on',x.dataset.sp==='1');
  document.body.classList.add('tv');setHud(true);renderTools();renderOpts();setInfo(TOOLHINT.look);ovDirty=true;updateTownChip();G.tv=1;checkGoals();
  if(!G.tvSeen){G.tvSeen=1;toast('tv','Town View: lay roads, paint zones and place services. Buildings grow by themselves when the town needs them.',7000)}}
function exitTV(){if(!bmOn)return;bmOn=false;bm.op=null;bm.prev=null;bm.ghost=null;bm.pointers.clear();bm.hold.rot=bm.hold.zoom=0;simScale=1;document.body.classList.remove('tv');setHud(true);refreshHotbar();renderGoals();sfx.ui()}
function toggleTV(){bmOn?exitTV():enterTV()}
/* ===================== WARDS UI, POLICIES, BUDGET, CRIER, PROP CARDS ===================== */
const lockedTxt=l=>!isCreative()&&town.level<l?TOWN_LEVELS[l-1].n:'';
function budgetHTML(){const inc=town.lastInc,exp=town.lastExp;let up={};for(const p of props)if(p.t.upkeep)up[p.t.label]=(up[p.t.label]||0)+p.t.upkeep;
  let h=`<div class="stats"><div><b>${isCreative()?'free':Math.round(town.coin)}</b><span>coins</span></div><div><b>+${inc}</b><span>tithes yesterday</span></div><div><b>-${exp}</b><span>upkeep yesterday</span></div>${town.lastTrade?`<div><b>${town.lastTrade>0?'+':''}${town.lastTrade}</b><span>trade</span></div>`:''}${town.lastTheft?`<div><b>-${town.lastTheft}</b><span>stolen</span></div>`:''}</div>
  <h3>Tithes</h3><p>Villagers pay coins each day. Higher tithes bring more coins but lower mood.</p>${['Low','Normal','High'].map((l,i)=>`<button class="btn sm${town.tax===i?' pri':''}" data-tax="${i}">${l}</button>`).join('')}
  <h3>Service funding</h3><p>Lean saves coin and shrinks coverage a little. Generous costs more and reaches further.</p>`;
  for(const g in FUND_NAMES)h+=`<div class="row"><label>${FUND_NAMES[g]}</label><span>${FUND_LV.map((l,i)=>`<button class="btn sm${town.fund[g]===i?' pri':''}" data-fund="${g}:${i}">${l}</button>`).join('')}</span></div>`;
  h+=`<h3>Village edicts</h3>`;
  for(const c of CITY_POL){const lk=lockedTxt(c.lvl);h+=`<div class="row"><label>${c.n}<small>${c.d}${c.up?' Costs '+c.up+' coins a day.':''}${lk?' Unlocks at '+lk+'.':''}</small></label><button class="tog${town.edicts[c.k]?' on':''}${lk?' dis':''}" data-pol="${c.k}"></button></div>`}
  const hasTP=props.some(p=>p.tid==='trade');
  h+=`<h3>Trade</h3>`+(hasTP?`<p>Traders buy what you have too much of and sell what you lack. Needs a trader working at the Trade Post.</p>`+['log','cobble','wheat'].map(g=>`<div class="row"><label>${ITEMS[g].label}<small>Stock ${town.stock[g]||0}</small></label><span>${['Off','Sell extra','Buy if low'].map((l,i)=>`<button class="btn sm${town.trade[g]===i?' pri':''}" data-trade="${g}:${i}">${l}</button>`).join('')}</span></div>`).join(''):'<p>Build a Trade Post (Services) to buy and sell goods with travelers.</p>');
  h+=`<h3>Upkeep</h3>${Object.keys(up).length?Object.keys(up).map(k=>'<div class="note">'+k+': '+up[k]+' coins a day</div>').join(''):'<p>No services yet.</p>'}`;return h}
let wardOpen=0;
function wardsHTML(){computeWards();let h='';
  if(wardOpen&&!wardById(wardOpen))wardOpen=0;
  if(!wardOpen){h+=`<p>Wards work like Skylines districts. Paint an area, then give it its own policies and assign services to it.</p>`;
    h+=wards.length?wards.map(w=>{const i=wardInfo[w.id]||{};const n=Object.keys(w.pol).filter(k=>w.pol[k]).length;return`<button class="person" data-wopen="${w.id}"><b><i class="dot" style="background:rgb(${WARD_COL[w.id].map(v=>v*255|0)})"></i>${w.name}</b><span>${i.pop||0} people</span><span class="mp ${i.mood>=70?'g':i.mood>=45?'y':'r'}">${i.pop?i.mood:'-'}</span><small>${i.cells||0} tiles · ${n} policies</small></button>`}).join(''):'<p>No wards yet.</p>';
    h+=wards.length<8?`<button class="btn pri" data-wnew="1">New ward</button>`:'';return h}
  const w=wardById(wardOpen),i=wardInfo[w.id]||{};
  h+=`<button class="btn sm" data-wback="1">All wards</button><div class="row"><label>Name</label><input class="wname" id="wname" maxlength="18" value="${w.name.replace(/"/g,'')}"></div>
  <div class="stats"><div><b>${i.pop||0}</b><span>people</span></div><div><b>${i.pop?i.mood:'-'}</b><span>mood</span></div><div><b>${i.homes||0}</b><span>closed homes</span></div><div><b>${i.sick||0}</b><span>sick</span></div><div><b>${i.unc||0}</b><span>homes unguarded</span></div><div><b>${i.land||0}</b><span>land value</span></div></div>
  <button class="btn sm pri" data-wpaint="${w.id}">Paint this ward</button> <button class="btn sm" data-wdel="${w.id}">Delete ward</button><h3>Ward policies</h3>`;
  for(const p of WARD_POL){const lk=lockedTxt(p.lvl);h+=`<div class="row"><label>${p.n}<small>${p.d}${p.up?' Costs '+p.up+' coins a day.':''}${lk?' Unlocks at '+lk+'.':''}</small></label><button class="tog${w.pol[p.k]?' on':''}${lk?' dis':''}" data-wpol="${w.id}:${p.k}"></button></div>`}
  const sv=props.filter(p=>p.ward===w.id);h+=`<h3>Services for this ward</h3>`+(sv.length?sv.map(p=>`<div class="note">${p.t.label}</div>`).join(''):'<p>None assigned. Select a service in Town View with A and choose this ward.</p>');return h}
function crierHTML(){const c=town.crier.slice().reverse();return`<p>News and gossip from around ${town.name}.</p>`+(c.length?c.map(x=>`<div class="note"><small>Day ${x.d}</small> ${x.w?'<b>'+x.w+':</b> ':''}${x.t}</div>`).join(''):'<p>All quiet so far.</p>')}
function extraClick(b,tab){const d=b.dataset;
  if(d.fund){const[g,l]=d.fund.split(':');town.fund[g]=+l;openTown('budget');return true}
  if(d.pol){const c=CITY_POL.find(x=>x.k===d.pol);const lk=lockedTxt(c.lvl);if(lk){toast('lk',c.n+' unlocks at '+lk+'.',2500);return true}town.edicts[d.pol]=!town.edicts[d.pol];if(town.edicts[d.pol])crier('Edict: '+c.n+' is now in force.');openTown('budget');return true}
  if(d.trade){const[g,m]=d.trade.split(':');town.trade[g]=+m;openTown('budget');return true}
  if(d.wnew){const w=newWard();if(w){wardOpen=w.id;crier('A new ward was drawn: '+w.name+'.')}openTown('wards');return true}
  if(d.wopen){wardOpen=+d.wopen;openTown('wards');return true}
  if(d.wback){wardOpen=0;openTown('wards');return true}
  if(d.wpol){const[id,k]=d.wpol.split(':');const w=wardById(+id),p=WARD_POL.find(x=>x.k===k);const lk=lockedTxt(p.lvl);if(lk){toast('lk',p.n+' unlocks at '+lk+'.',2500);return true}w.pol[k]=!w.pol[k];if(w.pol[k])crier(p.n+' now applies in '+w.name+'.');town.anaVer=-1;worldVer++;townDirty();openTown('wards');return true}
  if(d.wpaint){const id=+d.wpaint;closePanel();if(!bmOn)enterTV();selectTool('ward');bm.sub=String(id);renderOpts();return true}
  if(d.wdel){const id=+d.wdel;const i=wards.findIndex(w=>w.id===id);if(i>=0){wards.splice(i,1);for(let k=0;k<dist.length;k++)if(dist[k]===id)dist[k]=0;for(const p of props)if(p.ward===id)p.ward=0}wardOpen=0;wardDirty=true;ovDirty=true;openTown('wards');return true}
  return false}
/* rename: input events on the panel */
document.addEventListener('input',e=>{if(e.target&&e.target.id==='wname'){const w=wardById(wardOpen);if(w)w.name=e.target.value.slice(0,18)||w.name;wardDirty=true}});
/* ---- prop card (tap a building in Town View) ---- */
function openProp(p){if(!p)return;if(p.tid==='hall'){openTown();return}if(document.pointerLockElement)document.exitPointerLock();inMenu=true;paused=true;setHud(false);
  const t=p.t,svc=!!t.svc,w=p.ward?wardById(p.ward):null;const lot=p.lot?lotOf(p.lot):null;
  showScreen(`<div class="panel"><h2>${t.label}</h2><p>${t.desc||''}</p>${t.upkeep?`<p>Upkeep: ${t.upkeep} coins a day.</p>`:''}${svc?`<div class="row"><label>Serves<small>Services can cover the whole village or just one ward.</small></label><button class="btn sm pri" data-pw="1">${w?w.name:'Whole village'}</button></div>`:''}
  ${svcStatus(p)}${enterTarget(p)?'<button class="btn pri" data-a="enter">Step inside</button>':''}${lot?'<p class="small">Part of a grown building. Use Build > Demolish to clear the whole lot.</p>':'<button class="btn" data-prm="1">Remove (get half back)</button>'}<button class="btn pri" data-a="close">Close</button></div>`);
  scr.onclick=ev=>{const b=ev.target.closest('button');if(!b)return;sfx.ui();
    if(b.dataset.pw){const ids=[0,...wards.map(x=>x.id)];const i=ids.indexOf(p.ward||0);p.ward=ids[(i+1)%ids.length];townDirty();openProp(p)}
    else if(b.dataset.prm){removeProp(p,true);town.anaVer=-1;closePanel()}else if(b.dataset.a==='enter'){closePanel();enterInterior(enterTarget(p),true)}else if(b.dataset.a==='close')closePanel()}}
function propAtTap(c){if(!c)return null;let best=null,bd=1e9;for(const p of props){const W=p.W,D=p.D;if(c[0]>=p.x-.6&&c[0]<=p.x+W+.6&&c[1]>=p.z-.6&&c[1]<=p.z+D+.6){const d=Math.abs(c[0]+.5-p.cx)+Math.abs(c[1]+.5-p.cz);if(d<bd){bd=d;best=p}}}return best}
/* ---- world label overlay for wards ---- */
const wlEl=document.createElement('div');wlEl.id='wardLabels';$('#tv').appendChild(wlEl);let wlT=0,trV=0;
function toScreen(x,y,z){const m=mVP;const w=m[3]*x+m[7]*y+m[11]*z+m[15];if(w<=.1)return null;const cx=(m[0]*x+m[4]*y+m[8]*z+m[12])/w,cy=(m[1]*x+m[5]*y+m[9]*z+m[13])/w;if(Math.abs(cx)>1.1||Math.abs(cy)>1.1)return null;return[(cx*.5+.5)*innerWidth,(.5-cy*.5)*innerHeight]}
function updateWardLabels(dt){if(!bmOn){if(wlEl.innerHTML)wlEl.innerHTML='';return}
  wlT-=dt;if(wlT>0)return;wlT=.12;if(bm.view==='traffic'&&(trV-=.12)<=0){trV=1.5;ovDirty=true}if(wardDirty)computeWards();let h='';
  for(const w of wards){const i=wardInfo[w.id];if(!i||!i.cells)continue;const g=groundY(Math.round(i.cx),Math.round(i.cz));const s=toScreen(i.cx,g+3,i.cz);if(!s)continue;const c=WARD_COL[w.id].map(v=>v*255|0);
    h+=`<div class="wl" style="left:${s[0]|0}px;top:${s[1]|0}px;border-color:rgb(${c})">${w.name}${i.pop?' · '+i.pop:''}</div>`}
  wlEl.innerHTML=h}
/* ---- environment + campus panels ---- */
function envHTML(){const V=villagers();if(!V.length&&!town.trees.length)return'';let a=0,g=0,n=0,k=0;for(const e of V){const b=propById(e.v.home);const x=b?b.cx:e.x,z=b?b.cz:e.z;a+=polAt(polA,x,z);g+=polAt(polG,x,z);n+=polAt(polN,x,z);k++}
  if(k){a/=k;g/=k;n/=k}const lab=v=>v<1.2?'Clean':v<3?'Light':v<6?'Heavy':'Foul';const cls=v=>v<3?'':'bad';
  const cap=town.pitCap||0;
  return`<h3>Air, ground and quiet</h3><div class="stats"><div><b class="${cls(a)}">${lab(a)}</b><span>smoke in the air</span></div><div><b class="${cls(g)}">${lab(g)}</b><span>ground fouling</span></div><div><b class="${cls(n*.6)}">${lab(n*.6)}</b><span>noise</span></div><div><b>${town.trees.length}</b><span>planted trees</span></div><div><b>${Math.round(town.pit)}${cap?'/'+Math.round(cap):''}</b><span>rubbish stored</span></div><div><b>${Math.round(town.fert)}</b><span>compost</span></div></div>`}
function campusHTML(){const on=campusOn();
  if(!on){return`<p>The Collegium is your town's school: scholars, apprentices, codices and a tourney team. Build a <b>Chancellor's Hall</b> first (Town View, Services, then the Campus buildings). Then add a Lecture Hall, Guild School, Library, Refectory, Tourney Field and Cloister Garden.</p>`+CAMPUS_IDS.map(id=>{const t=PROP_TYPES[id];return`<div class="note"><b>${t.label}</b> · ${t.coin} coins<br><small>${t.desc}</small></div>`}).join('')}
  const rp=reputation(),V=villagers();const app=V.filter(e=>e.v.job&&e.v.job.k==='apprentice').length,stu=V.filter(e=>e.v.job&&e.v.job.k==='student').length;
  const stars=''.repeat(rp.stars)+''.repeat(5-rp.stars);const have=new Set(props.map(p=>p.tid));
  let h=`<div class="stats"><div><b style="color:#f2c879">${stars}</b><span>reputation (${rp.score} points)</span></div><div><b>${stu}</b><span>scholars studying</span></div><div><b>${app}</b><span>apprentices</span></div><div><b>${town.grads.j}</b><span>journeymen graduated</span></div><div><b>${town.grads.s}</b><span>scholars graduated</span></div><div><b>${town.works}</b><span>academic works</span></div></div>
  <p class="small">Yesterday: ${town.lastTourism?'+'+town.lastTourism+' from visitors, ':''}${town.lastCampus>=0?'+':''}${town.lastCampus} net from tuition and staff.</p>
  <h3>Tuition</h3><p>${polOn('patron')?'Scholar Patronage is in force: study is free and places are plentiful.':'Higher tuition earns coin but fewer villagers can afford a place.'}</p>${TUITION.map(([l,c],i)=>`<button class="btn sm${town.tuition===i?' pri':''}" data-tui="${i}">${l}${c?' ('+c+' a day)':''}</button>`).join('')}
  <h3>Masters</h3><p>Hired masters speed up study and raise reputation. Each costs 6 coins a day.</p><button class="btn sm" data-mast="-1">Fewer</button> <b>${town.masters} hired</b> <button class="btn sm" data-mast="1">Hire one</button>
  <h3>Varsity team</h3><div class="row"><label>Team name</label><input class="wname" id="tname" maxlength="22" value="${town.team.name.replace(/"/g,'')}"></div><p>${TEAM_COLS.map(([l,c],i)=>`<button class="btn sm${town.team.col===i?' pri':''}" data-tcol="${i}" style="border-color:${c}">${l}</button>`).join(' ')}</p><p class="small">With a Tourney Field and athletes, a match is played every fourth day.</p>
  <h3>Facilities</h3>${CAMPUS_IDS.map(id=>`<div class="note ${have.has(id)?'ok':''}">${have.has(id)?'Built':'Missing'}: ${PROP_TYPES[id].label}</div>`).join('')}
  <h3>Library shelves</h3>${town.codices.length?town.codices.slice().reverse().slice(0,12).map(c=>`<div class="note"><small>Day ${c.d}</small> ${c.t}</div>`).join(''):'<p>No codices yet. Staff the Library and enrol scholars.</p>'}`;return h}
{const _ec=extraClick;extraClick=function(b,tab){const d=b.dataset;
  if(d.tui!==undefined){town.tuition=+d.tui;townDirty();openTown('campus');return true}
  if(d.mast){town.masters=clamp(town.masters+(+d.mast),0,3);openTown('campus');return true}
  if(d.tcol!==undefined){town.team.col=+d.tcol;openTown('campus');return true}
  return _ec(b,tab)}}
document.addEventListener('input',e=>{if(e.target&&e.target.id==='tname'){town.team.name=e.target.value.slice(0,22)||'Hearthmoor Hawks'}});


/* ===================== STARTUP ===================== */
$('#bPause').addEventListener('pointerdown',e=>{e.preventDefault();audioInit();openPause()});$('#bBag').addEventListener('pointerdown',e=>{e.preventDefault();audioInit();openBag()});$('#bCalm').addEventListener('pointerdown',e=>{e.preventDefault();audioInit();openPause();quietRoom()});
$('#bBuild').addEventListener('pointerdown',e=>{e.preventDefault();audioInit();openGuide()});$('#bTerrain').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();audioInit();terrainMode(!terrainEdit.on)});$('#terrainDone').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();terrainMode(false)});$('#terrainDir').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();terrainEdit.dir*=-1;terrainPanelSync()});$('#terrainSample').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();terrainEdit.sample=true;toast('landsample','Aim at the height you want to sample, then press USE.',2000)});$('#terrainUndo').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();undoTerrain()});$('#terrainRadius').addEventListener('input',e=>{terrainEdit.radius=+e.target.value;terrainPanelSync()});$('#terrainStrength').addEventListener('input',e=>{terrainEdit.strength=+e.target.value;terrainPanelSync()});document.querySelectorAll('[data-terrain-tool]').forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();terrainEdit.tool=b.dataset.terrainTool;terrainPanelSync()}));$('#bTown').addEventListener('pointerdown',e=>{e.preventDefault();audioInit();enterTV()});initGuideUI();$('#tchip').addEventListener('pointerdown',e=>{e.preventDefault();openTown()});
applySettings();resize();titleScreen();requestAnimationFrame(frame);

function handTool63(w,b,L){gl.useProgram(progE.p);enableAttrs(progE.a.aPos,progE.a.aNor);gl.bindBuffer(gl.ARRAY_BUFFER,cubeBuf);gl.vertexAttribPointer(progE.a.aPos,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(progE.a.aNor,3,gl.FLOAT,false,24,12);gl.uniformMatrix4fv(progE.u.uVP,false,L.vp);gl.uniform3f(progE.u.uCam,camEx,camEy,camEz);gl.uniform3fv(progE.u.uSkyCol,L.sc);gl.uniform1f(progE.u.uSkyLevel,L.lvl);gl.uniform1f(progE.u.uAmb,L.amb);gl.uniform1f(progE.u.uSunF,1);gl.uniform1f(progE.u.uBL,0);setFogU(progE,L.fogNear,L.fogFar,L.fogCol);const vb={r:[b[0],b[1],b[2]],u:[-b[4],-b[5],-b[6]],f:[-b[8],-b[9],-b[10]],origin:[b[12],b[13],b[14]]},G={p:[0,0,0],R:[[1,0,0],[0,1,0],[0,0,1]]},ty=w.tool.type,tier=w.tool.tier,metal=tier===1?[.55,.4,.24]:tier===2?[.55,.56,.58]:[.82,.86,.9],wood=[.4,.27,.14],dark=[.2,.16,.12];if(ty==='bow'){const a=[0,.04,0],up=[0,.38,-.07],dn=[0,-.32,-.07];vmSeg(a,up,.02,wood,vb);vmSeg(a,dn,.02,wood,vb);vmSeg(up,dn,.004,[.85,.8,.68],vb);return}
  if(ty==='sword'){vmBox(G,0,-.02,0,.035,.16,.035,dark,vb);vmBox(G,0,-.12,0,.05,.045,.05,metal,vb);vmBox(G,0,.07,0,.22,.035,.045,metal,vb);vmBox(G,0,.46,0,.05,.74,.014,metal,vb);vmBox(G,0,.84,0,.03,.05,.012,metal,vb)}
  else if(ty==='axe'){vmBox(G,0,.22,0,.04,.7,.04,wood,vb);vmBox(G,0,.53,0,.05,.09,.06,dark,vb);vmBox(G,.075,.53,0,.11,.1,.024,metal,vb);vmBox(G,.14,.5,0,.035,.17,.022,metal,vb);vmBox(G,.115,.44,0,.04,.06,.022,metal,vb);vmBox(G,-.035,.53,0,.035,.05,.04,metal,vb);vmBox(G,.16,.5,0,.008,.17,.026,[.92,.94,.96],vb)}
  else if(ty==='dagger'){vmBox(G,0,-.03,0,.03,.11,.03,dark,vb);vmBox(G,0,-.09,0,.04,.025,.04,metal,vb);vmBox(G,0,.035,0,.1,.022,.03,metal,vb);vmBox(G,0,.15,0,.034,.2,.008,metal,vb);vmBox(G,0,.27,0,.02,.05,.007,metal,vb);vmBox(G,.012,.15,0,.006,.2,.009,[.92,.94,.96],vb);
    }
  else if(ty==='mace'){vmBox(G,0,.18,0,.036,.56,.036,wood,vb);vmBox(G,0,.5,0,.12,.14,.12,metal,vb);vmBox(G,0,.5,0,.17,.04,.04,metal,vb);vmBox(G,0,.5,0,.04,.04,.17,metal,vb)}
  else if(ty==='pick'){vmBox(G,0,.2,0,.036,.6,.036,wood,vb);vmBox(G,0,.5,0,.36,.05,.04,metal,vb)}}
/* ===================== [VISUALS v84] BEGIN · DRAWN LOOK, LIGHT, FIRE, MOTION AND CINEMATICS =====================
   Visuals agent, 6 November 2026. Self-contained: this block only wraps existing functions (the same
   { const old = f; f = function(){...} } idiom used everywhere above) and never edits an earlier line.
   Everything is named with the suffix 84 / prefix vx84 / CINE84 / CAM84 so it cannot collide.

   1. The drawn look (screen pass after the v43 film pass; Balanced and High only):
      ink outlines from depth and colour edges, a line "boil" stepped at 8 frames a second, paper grain,
      and on High a painted (Kuwahara) brush filter. Settings > Drawn look: Off, Ink, Ink and paint.
   2. Light: sun shafts and glare through trees and houses (strongest at golden hour, soured by colonization),
      faint moon shafts at night, and visible forked lightning on the existing storm flash.
   3. Ravine fog: height fog that pools in low ground at dusk and dawn and rises with dread, colonization and
      mist (the brief: "fog that comes up the ravines at dusk").
   4. Living fire: hand-drawn flame tongues stepped at 12 frames a second and rising embers on every hearth,
      torch, bonfire, supper fire, campfire block and burning building.
   5. Drawn motion: animals and people (not your own body) hold poses on twos (12 a second) while the camera
      stays smooth. Animals breathe, flick tails and ears in bursts, bob in their gait and turn toward you.
   6. Wind: gusts roll across grass, shrubs and crowns as visible waves (patches the instanced shader source).
   7. UI motion: menus, toasts, choices, prompts and buttons ease in and press like objects.
   8. Cinematic camera API for the story agent, plus a first-landfall establishing shot and a
      "Watch the island" film in the pause menu.

   ---- for the other agents ----
   Story:  window.VX84.play(name, shots, opts) → true if it started.
           shots: [{ keys:[{p:[x,y,z] | fn(u) , l:[x,y,z] | entity | fn(u)}...], dur, fov:40 | [from,to],
                    ease:'inout'|'linear'|'in'|'out', cut:'cut'|'fade'|'blend', caption:'...', dof:true|0..1,
                    shake:0..1, tag:'any label' }]
           builders: VX84.CAM.dolly(from,to,look,dur,o) · orbit(c,r,h,a0,a1,dur,o) · crane(c,r,a,h0,h1,dur,o)
           opts: { title, subtitle, titleAt, skippable:true, fadeIn:true, fadeOut:true, onEnd(reason), force }
           VX84.moments.landfall = false turns off the opening reels (CIN-01 and CIN-02).
   Sound:  window events  'hh:cinematic'  detail {phase:'start'|'shot'|'end', name, index, tag, reason}
                          'hh:lightning'  detail {power, delayMs}   (thunder already plays in the base game)
                          'hh:fire'       detail {near, count}      (fires within 12 m, once a second)
   Nothing here changes saves, the story, prices, combat or audio. */
const VX84 = { prog: null, bprog: null, tex: null, tw: 0, th: 0, fail: 0, off: false, lt: 0, bolt: null, lastFlash: 0, bbuf: null,
  fires: [], fireT: 0, emb: [], emAcc: {}, fogBase: null, hp: null, moments: { landfall: true }, lfDone: false, lfT: 0, fireEvT: 0 };
/* 1.13: the drawn look is off by default and switched off once for everyone (the light, grass and plants carry the look now; it also
   cost a full-screen pass a frame). Settings > Drawn look still turns it back on, softened. */
if (!S.real113) { S.real113 = true; S.drawn84 = 'off'; try { saveSettings(); } catch (_) {} }
for (const [k, v] of [['drawn84', 'off'], ['shafts84', true], ['fog84', true], ['flames84', true], ['motion84', true], ['cine84', true]]) if (S[k] === undefined) S[k] = v;
const ease84 = (k, u) => { u = u < 0 ? 0 : u > 1 ? 1 : u; return k === 'linear' ? u : k === 'in' ? u * u : k === 'out' ? 1 - (1 - u) * (1 - u) : u * u * (3 - 2 * u); };
const mix384 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
function inv484(m, o) {
  const a00 = m[0], a01 = m[1], a02 = m[2], a03 = m[3], a10 = m[4], a11 = m[5], a12 = m[6], a13 = m[7], a20 = m[8], a21 = m[9], a22 = m[10], a23 = m[11], a30 = m[12], a31 = m[13], a32 = m[14], a33 = m[15];
  const b00 = a00 * a11 - a01 * a10, b01 = a00 * a12 - a02 * a10, b02 = a00 * a13 - a03 * a10, b03 = a01 * a12 - a02 * a11, b04 = a01 * a13 - a03 * a11, b05 = a02 * a13 - a03 * a12,
    b06 = a20 * a31 - a21 * a30, b07 = a20 * a32 - a22 * a30, b08 = a20 * a33 - a23 * a30, b09 = a21 * a32 - a22 * a31, b10 = a21 * a33 - a23 * a31, b11 = a22 * a33 - a23 * a32;
  let det = b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06; if (!det) return null; det = 1 / det;
  o[0] = (a11 * b11 - a12 * b10 + a13 * b09) * det; o[1] = (a02 * b10 - a01 * b11 - a03 * b09) * det; o[2] = (a31 * b05 - a32 * b04 + a33 * b03) * det; o[3] = (a22 * b04 - a21 * b05 - a23 * b03) * det;
  o[4] = (a12 * b08 - a10 * b11 - a13 * b07) * det; o[5] = (a00 * b11 - a02 * b08 + a03 * b07) * det; o[6] = (a32 * b02 - a30 * b05 - a33 * b01) * det; o[7] = (a20 * b05 - a22 * b02 + a23 * b01) * det;
  o[8] = (a10 * b10 - a11 * b08 + a13 * b06) * det; o[9] = (a01 * b08 - a00 * b10 - a03 * b06) * det; o[10] = (a30 * b04 - a31 * b02 + a33 * b00) * det; o[11] = (a21 * b02 - a20 * b04 - a23 * b00) * det;
  o[12] = (a11 * b07 - a10 * b09 - a12 * b06) * det; o[13] = (a00 * b09 - a01 * b07 + a02 * b06) * det; o[14] = (a31 * b01 - a30 * b03 - a32 * b00) * det; o[15] = (a20 * b03 - a21 * b01 + a22 * b00) * det; return o;
}
const MINV84 = new Float32Array(16);
function proj84(M, d) { const x = d[0], y = d[1], z = d[2]; const cx = M[0] * x + M[4] * y + M[8] * z + M[12], cy = M[1] * x + M[5] * y + M[9] * z + M[13], cw = M[3] * x + M[7] * y + M[11] * z + M[15]; return cw > .01 ? [cx / cw, cy / cw] : null; }
function emit84(name, detail) { try { window.dispatchEvent(new CustomEvent(name, { detail })); } catch (_) {} }

/* ---------- 1 to 3: the screen pass (drawn look, shafts, fog) ---------- */
function vx84Prog() {
  if (VX84.prog) return VX84.prog;
  VX84.prog = mkProg(`attribute vec2 aQ;varying vec2 vU;void main(){vU=aQ*.5+.5;gl_Position=vec4(aQ,0.,1.);}`,
`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D uF,uC,uD;uniform vec2 uPx,uNF,uSun;uniform float uI,uAsp,uN,uFlat,uGlare,uInk,uPaint,uTm,uBoil;uniform vec2 uWF;uniform vec3 uCol,uFogC,uCam;uniform vec4 uFog;uniform mat4 uInv;uniform float uSea;uniform vec4 uGl[3],uGc[3];varying vec2 vU;
float LD(vec2 u){float z=texture2D(uD,u).r*2.-1.;return 2.*uNF.x*uNF.y/(uNF.y+uNF.x-z*(uNF.y-uNF.x));}
float sky(vec2 u){if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)return 0.;return step(.99995,texture2D(uD,u).r);}
float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}
float h21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 u=vU;vec3 c=texture2D(uF,u).rgb;float z0=texture2D(uD,u).r;float d=LD(u);
if(uPaint>0.){vec3 m0=vec3(0.),m1=vec3(0.),m2=vec3(0.),m3=vec3(0.),s0=vec3(0.),s1=vec3(0.),s2=vec3(0.),s3=vec3(0.);vec2 r=uPx*uPaint;
 for(int j=0;j<3;j++)for(int i=0;i<3;i++){vec2 o=vec2(float(i),float(j))*r;vec3 a=texture2D(uF,u+vec2(-o.x,-o.y)).rgb,b=texture2D(uF,u+vec2(o.x,-o.y)).rgb,e=texture2D(uF,u+vec2(-o.x,o.y)).rgb,f=texture2D(uF,u+o).rgb;m0+=a;s0+=a*a;m1+=b;s1+=b*b;m2+=e;s2+=e*e;m3+=f;s3+=f*f;}
 m0/=9.;m1/=9.;m2/=9.;m3/=9.;float v0=lum(abs(s0/9.-m0*m0)),v1=lum(abs(s1/9.-m1*m1)),v2=lum(abs(s2/9.-m2*m2)),v3=lum(abs(s3/9.-m3*m3));
 vec3 k=m0;float v=v0;if(v1<v){v=v1;k=m1;}if(v2<v){v=v2;k=m2;}if(v3<v){v=v3;k=m3;}c=mix(c,k,.3*(1.-smoothstep(uWF.x,uWF.y,d)));}
if(uInk>0.&&z0<.99999){vec2 bo=(vec2(h21(vec2(uBoil,1.3)),h21(vec2(uBoil,7.1)))-.5)*uPx*.35;float w=.95+.55*smoothstep(25.,2.,d);vec2 px=uPx*w;
 float dl=LD(u+bo+vec2(px.x,0.)),dr=LD(u+bo-vec2(px.x,0.)),du=LD(u+bo+vec2(0.,px.y)),dd=LD(u+bo-vec2(0.,px.y));
 float de=max(max(abs(dl-d),abs(dr-d)),max(abs(du-d),abs(dd-d)))/max(d,.2);float e=smoothstep(.06,.17,de)*(.55+.45*smoothstep(.0,.6,de*d));
 float cl=abs(lum(texture2D(uF,u+bo+vec2(px.x,0.)).rgb)-lum(texture2D(uF,u+bo-vec2(px.x,0.)).rgb))+abs(lum(texture2D(uF,u+bo+vec2(0.,px.y)).rgb)-lum(texture2D(uF,u+bo-vec2(0.,px.y)).rgb));
 e=max(e,smoothstep(.3,.5,cl)*.15*smoothstep(14.,4.,d));e*=uInk*(1.-smoothstep(min(28.,uWF.x),uWF.y*.85,d))*(.82+.18*vn(u/uPx*.35+uBoil));
 c=mix(c,c*vec3(.34,.29,.25),e*.6);}
if(uInk>0.){float g=vn(u/uPx*.42)*.6+vn(u/uPx*.11+3.7)*.4;float fib=vn(vec2(u.x/uPx.x*.9,u.y/uPx.y*.06));c*=.98+.035*g+.01*fib;}
float fa=0.;vec3 fg=vec3(0.);if(uFog.x>0.){vec4 w=uInv*vec4(u*2.-1.,z0*2.-1.,1.);vec3 p=w.xyz/w.w;float isk=step(.99995,z0),el=1.;
 /* The sea leaves no depth, so the mist used to be measured to the sea floor: at night the bed's own hills stood out as pale shapes through black water, and the
    last of the sea, where no floor is drawn, was a hard black band. Now it stops where the line of sight meets the water. Mist does not end at the horizon either:
    it thins into the lowest sky, so the two meet softly (claudeA, 24 Dec 2026). */
 if(uCam.y>uSea+.05&&p.y<uSea){p=mix(uCam,p,(uCam.y-uSea)/(uCam.y-p.y));isk=0.;}
 float dist=length(p-uCam);if(isk>.5){el=exp(-max(0.,(p.y-uCam.y)/dist)*16.);p.y=min(p.y,uSea);isk=0.;}
 float h=clamp((uFog.y+uFog.z-p.y)/uFog.z,0.,1.7);float hc=clamp((uFog.y+uFog.z-uCam.y)/uFog.z,0.,1.7);
 /* it lies in the hollow it is measured in (the village, 13 m over the sea). Lower down, where the slope is open to the sea, the breeze thins it: every evening the whole shore was drowned in it (1 Jan 2027) */
 h*=mix(.16,1.,smoothstep(-9.,-1.,p.y-uFog.y));hc*=mix(.16,1.,smoothstep(-9.,-1.,uCam.y-uFog.y));
 float dn=max(h,hc*.6);
 dn*=.7+.6*mix(.5,vn(p.xz*.09+vec2(uTm*.035,-uTm*.02)),exp(-dist*.016));
 /* from above you look through the layer and not along it. It was reckoned over the whole way down to the sea: at sundown, from any hill, shore and water lay under an orange soup (1 Jan 2027). pl: how much of the way runs in it */
 float tp=uFog.y+uFog.z,pl=1.;if(uCam.y>tp)pl=mix(1.,clamp(min(tp-p.y,uFog.z*1.2)/max(uCam.y-p.y,.1),0.,1.),smoothstep(0.,7.,uCam.y-tp));
 float dk=1.-exp(-min(dist,140.)*uFog.w*pl);fa=clamp(uFog.x*dn*dk,0.,.9)*el*(1.-isk);
 /* mist round a fire is lit by it: brightest beside the flame, thinning away with distance, and nothing behind a wall (the light gathered along a line of sight past a lamp has a closed form; 055zzzzzy keeps the list) */
 if(uGc[0].a+uGc[1].a+uGc[2].a>0.){vec3 v=(p-uCam)/max(dist,.01);for(int i=0;i<3;i++)if(uGc[i].a>0.){vec3 q=uGl[i].xyz;float b=dot(q,v),r=sqrt(max(dot(q,q)-b*b,0.)+.4),e=max(0.,1.-r/uGl[i].w),g=.06*e*e*(atan((dist-b)/r)+atan(b/r))/r;fg+=uGc[i].rgb*uGc[i].a*g/(1.+g);}}}
c=mix(c,uFogC+fg,fa);
if(uI>0.){vec2 dl2=uSun-u;vec2 da=dl2*vec2(uAsp,1.);float L=length(da);
 float vis=(sky(uSun)+sky(uSun+vec2(.012,0.))+sky(uSun-vec2(.012,0.))+sky(uSun+vec2(0.,.012))+sky(uSun-vec2(0.,.012)))*.2;
 float g=uGlare*vis*(exp(-L*18.)*.26+exp(-L*3.2)*.045+exp(-abs(da.y)*140.)*exp(-abs(da.x)*4.5)*.1);
 vec2 ce=vec2(.5);for(int k=0;k<3;k++){float f=k==0?-.45:k==1?-.95:.4;float rad=k==0?.045:k==1?.1:.028;vec2 gp=ce+(uSun-ce)*f;float r=length((u-gp)*vec2(uAsp,1.));g+=uGlare*vis*.045*smoothstep(rad,rad*.5,r);}
 vec3 add=uCol*g;
 if(L<1.5){vec2 st=dl2/uN;vec2 p=u+st*(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-1.);/* each pixel starts a little further along: fine grain, where equal steps drew blocks in the sky (25 Dec) */float wt=1.;vec3 acc=vec3(0.);float tw=0.;
  for(int i=0;i<32;i++){if(float(i)>=uN)break;p+=st;float m=sky(p);vec2 q=(p-uSun)*vec2(uAsp,1.);float nr=exp(-dot(q,q)*12.);vec3 s=texture2D(uC,clamp(p,0.,1.)).rgb;acc+=mix(s,vec3(1.),uFlat)*m*nr*wt;tw+=wt;wt*=.965;}
  add+=acc/max(tw,1.)*uCol*uI*exp(-L*1.1)*2.4*(1.-fa*.6)*(1.-.88*exp(-d*(.03+.25*fa)));}/* a shaft is lit air: little of it in front of what stands close, more in mist (25 Dec) */
 c+=add*(1.-.82*clamp(c,0.,1.));} /* light over light: what is bright already takes little more, so the sky round the sun keeps its colour (25 Dec) */
gl_FragColor=vec4(clamp(c,0.,1.),1.);}`);
  return VX84.prog;
}
function vx84Highp() { if (VX84.hp === null) { try { const f = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT); VX84.hp = !!(f && f.precision > 0); } catch (_) { VX84.hp = false; } } return VX84.hp; }
function vx84Light(sk) {
  const a = phaseOf(tod) * 6.28318, l = Math.hypot(Math.cos(a), Math.sin(a), .3), sd = [Math.cos(a) / l, Math.sin(a) / l, .3 / l];
  const L = typeof LOOK831 !== 'undefined' ? LOOK831 : { n: 0, k: 0, grim: 0, dread: 0 };
  const sunUp = smooth(-.05, .1, sd[1]), wx = (1 - WX.r * .85) * (1 - WX.s * .7);
  let Is = sunUp * (.26 + .66 * sk.warm) * wx * (1 - WX.fog * .5), colS = mix384([1, .95, .82], [1, .68, .38], sk.warm);
  colS = mix384(colS, [1, .9, .58], L.k * .5); if (L.grim) Is *= .45;
  const md = [-sd[0], -sd[1], -sd[2]], Im = smooth(-.05, .12, md[1]) * .2 * wx * (1 - smooth(.0, .15, sd[1]));
  const colM = mix384([.55, .68, 1], [.62, .86, .58], L.k * .7);
  const pick = (dir, I, col, flat) => { const p = proj84(mVPs, [dir[0] * 100, dir[1] * 100, dir[2] * 100]); if (!p || I < .004) return null; const on = 1 - smooth(1.05, 1.9, Math.max(Math.abs(p[0]), Math.abs(p[1]))); return on > .01 ? { uv: [p[0] * .5 + .5, p[1] * .5 + .5], I: I * on, col, flat, glare: flat < 1 ? on * sunUp : 0 } : null; };
  const s = pick(sd, Is, colS, .3), m = pick(md, Im, colM, 1);
  const best = s && (!m || s.I >= m.I) ? s : m;
  /* fog: dusk and dawn always a little, thicker with mist, night, dread and the colony */
  const dd = Math.exp(-Math.pow(sd[1] / .2, 2)), nightK = 1 - smooth(-.05, .15, sd[1]);
  const se = typeof seasonNow === 'function' ? seasonNow() : 0, coldDawn = se === 3 && Math.cos(a) > 0 ? dd * .55 : 0;
  let amt = Math.max(dd * .7, nightK * .3, WX.fog * .85, coldDawn) * (.75 + .35 * L.k + .5 * L.dread);
  const rise = clamp(dd * .45 + L.dread * .7 + L.k * .35 + WX.fog * .6 + nightK * .15, 0, 1);
  return { sd, best, fog: { amt, rise } };
}
function vx84FogBase() {
  let y = null; try { const c = typeof valeCentre82 === 'function' ? valeCentre82() : null; if (c) y = groundY(Math.floor(c.x), Math.floor(c.z)) + 1; } catch (_) {}
  if (y === null) y = (town && town.hall ? groundY(Math.floor(town.hall.cx), Math.floor(town.hall.cz)) + 1 : groundY(Math.floor(P.x), Math.floor(P.z)) + 1);
  VX84.fogBase = VX84.fogBase === null ? y : VX84.fogBase + (y - VX84.fogBase) * .02; return VX84.fogBase;
}
function vx84Overlay(lvl) {
  if (VX84.off || IN.on || CAS.on || !POST.ct || (!bmOn && P.headWater)) return;
  const ink = S.drawn84 === 'ink' || S.drawn84 === 'paint', paint = S.drawn84 === 'paint' && lvl >= 2 && !bmOn;
  const sk = skyState(), Lt = vx84Light(sk), b = S.shafts84 !== false ? Lt.best : null;
  let fogA = S.fog84 !== false && vx84Highp() ? Lt.fog.amt * (bmOn ? .45 : 1) : 0;
  { const m = typeof C117 !== 'undefined' && C117.depth && C117.stage && C117.stage.marine16; if (m && m.veil != null) fogA *= m.veil; } /* a directed shot can thin the mist (claudeA) */
  const bolt = VX84.bolt && S.shafts84 !== false;
  if (!ink && !b && fogA < .004 && !bolt) return;
  const w = cv.width, h = cv.height, pr = vx84Prog();
  if (!VX84.tex) { VX84.tex = gl.createTexture(); }
  gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, VX84.tex);
  if (VX84.tw !== w || VX84.th !== h) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, w, h, 0, gl.RGB, gl.UNSIGNED_BYTE, null); for (const [p, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, p, v); VX84.tw = w; VX84.th = h; }
  gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, w, h);
  gl.viewport(0, 0, w, h); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE);
  gl.useProgram(pr.p); enableAttrs(pr.a.aQ); gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf); gl.vertexAttribPointer(pr.a.aQ, 2, gl.FLOAT, false, 0, 0);
  gl.uniform1i(pr.u.uF, 7); gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, POST.ct); gl.uniform1i(pr.u.uC, 4); gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, POST.dt); gl.uniform1i(pr.u.uD, 5);
  gl.uniform2f(pr.u.uPx, 1 / w, 1 / h); gl.uniform2f(pr.u.uNF, POST.n, POST.f); gl.uniform1f(pr.u.uAsp, w / h);
  const now = performance.now() / 1000; gl.uniform1f(pr.u.uTm, now % 600); gl.uniform1f(pr.u.uBoil, Math.floor(now * (S.reduce ? 3 : 8)) % 97);
  { const L = PF && PF.L; gl.uniform2f(pr.u.uWF, L ? L.fogNear : 28, L ? L.fogFar : 80); }
  gl.uniform1f(pr.u.uInk, ink && !CAS.on ? (bmOn ? .55 : 1) : 0); gl.uniform1f(pr.u.uPaint, paint ? 1.1 : 0);
  if (b) { gl.uniform2f(pr.u.uSun, b.uv[0], b.uv[1]); gl.uniform1f(pr.u.uI, b.I * (bmOn ? .5 : 1)); gl.uniform3f(pr.u.uCol, b.col[0], b.col[1], b.col[2]); gl.uniform1f(pr.u.uFlat, b.flat); gl.uniform1f(pr.u.uGlare, b.glare * .9); gl.uniform1f(pr.u.uN, lvl >= 2 ? 28 : 16); }
  else gl.uniform1f(pr.u.uI, 0);
  if (fogA > .004 && inv484(mVP, MINV84)) {
    const base = vx84FogBase(), r = Lt.fog.rise, thick = 1.6 + 3.2 * r, top = base - 1.2 + 3.4 * r;
    const fc0 = (PF && PF.L && PF.L.fogCol) || sk.hor, nk = 1 - smooth(-.05, .15, Lt.sd[1]), fc = mix384(fc0, [.05 + fc0[0] * .3, .06 + fc0[1] * .3, .08 + fc0[2] * .3], nk * .8); gl.uniform3f(pr.u.uFogC, Math.min(1, fc[0] * 1.08 + .035 * (1 - nk)), Math.min(1, fc[1] * 1.08 + .04 * (1 - nk)), Math.min(1, fc[2] * 1.08 + .05 * (1 - nk)));
    gl.uniform4f(pr.u.uFog, Math.min(1.2, fogA), top - thick, thick, .035); gl.uniformMatrix4fv(pr.u.uInv, false, MINV84); gl.uniform3f(pr.u.uCam, camEx, camEy, camEz); gl.uniform1f(pr.u.uSea, typeof tideSurf1125 === 'function' ? tideSurf1125() : SEA + .88); if (window.TLIGHT16 && TLIGHT16.mist) TLIGHT16.mist(pr.u);
  } else gl.uniform4f(pr.u.uFog, 0, 0, 1, 0);
  gl.drawArrays(gl.TRIANGLES, 0, 6);
  if (bolt) vx84BoltDraw(w, h);
  gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, null); gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, null); gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, null); gl.activeTexture(gl.TEXTURE0);
  gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE);
}

/* ---------- 2b: lightning you can see ---------- */
function vx84BoltProg() {
  if (VX84.bprog) return VX84.bprog;
  VX84.bprog = mkProg(`attribute vec3 aP;varying float vA;void main(){vA=aP.z;gl_Position=vec4(aP.xy,0.,1.);}`,
    `precision mediump float;uniform sampler2D uD;uniform vec2 uPx;uniform vec3 uCol;varying float vA;void main(){if(texture2D(uD,gl_FragCoord.xy*uPx).r<.99995)discard;gl_FragColor=vec4(uCol*vA,1.);}`);
  VX84.bbuf = gl.createBuffer(); return VX84.bprog;
}
function vx84Strike(power) {
  power = power || 1; const f = [-mVr[2], -mVr[6], -mVr[10]], yaw = Math.atan2(-f[0], -f[2]);
  const dir = (az, el) => [-Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)];
  const line = (az, el0, el1, n, wob) => { const pts = []; for (let i = 0; i < n; i++) { const t = i / (n - 1); az += (Math.random() - .5) * wob; pts.push(dir(az, el0 + (el1 - el0) * t + (Math.random() - .5) * .01)); } return pts; };
  const az0 = yaw + (Math.random() - .5) * 1.0, main = line(az0, .38 + Math.random() * .22, -.07, 18, .05), lines = [{ pts: main, w: 1 }];
  for (let k = 0; k < 2 + (Math.random() < .5); k++) { const i = 3 + Math.floor(Math.random() * 9), p = main[i], az = Math.atan2(-p[0], -p[2]), el = Math.asin(p[1]); lines.push({ pts: [p, ...line(az + (Math.random() < .5 ? -.02 : .02), el, el - .06 - Math.random() * .1, 6, .07)], w: .5 }); }
  VX84.bolt = { t: 0, life: .6, power, lines }; emit84('hh:lightning', { power, delayMs: 300 + (1 - power) * 2600 });
}
function vx84BoltDraw(w, h) {
  const B = VX84.bolt, t = B.t, env = (t < .05 ? 1 : t < .09 ? .2 : t < .15 ? .95 : Math.exp(-(t - .15) * 8)) * Math.min(1, B.power + .25);
  if (env < .01) return; const pr = vx84BoltProg(), V = [], sc = h / 720;
  const quad = (a, b, wa, wb, aa, ab) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx * w, dy * h) || 1, nx = -dy * h / l, ny = dx * w / l; const pa = [nx * wa / w * 2, ny * wa / h * 2], pb = [nx * wb / w * 2, ny * wb / h * 2];
    V.push(a[0], a[1], aa, a[0] + pa[0], a[1] + pa[1], 0, b[0], b[1], ab, b[0], b[1], ab, a[0] + pa[0], a[1] + pa[1], 0, b[0] + pb[0], b[1] + pb[1], 0);
    V.push(a[0], a[1], aa, a[0] - pa[0], a[1] - pa[1], 0, b[0], b[1], ab, b[0], b[1], ab, a[0] - pa[0], a[1] - pa[1], 0, b[0] - pb[0], b[1] - pb[1], 0); };
  for (const L of B.lines) { const S2 = L.pts.map(p => proj84(mVPs, [p[0] * 100, p[1] * 100, p[2] * 100])); for (let i = 0; i + 1 < S2.length; i++) { const a = S2[i], b = S2[i + 1]; if (!a || !b) continue; const k = env * L.w; quad(a, b, 9 * sc * L.w, 9 * sc * L.w, .22 * k, .22 * k); quad(a, b, 1.6 * sc, 1.6 * sc, k, k); } }
  if (!V.length) return; gl.useProgram(pr.p); gl.bindBuffer(gl.ARRAY_BUFFER, VX84.bbuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.DYNAMIC_DRAW); enableAttrs(pr.a.aP); gl.vertexAttribPointer(pr.a.aP, 3, gl.FLOAT, false, 0, 0);
  gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, POST.dt); gl.uniform1i(pr.u.uD, 5); gl.uniform2f(pr.u.uPx, 1 / w, 1 / h); gl.uniform3f(pr.u.uCol, .86, .88, 1);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.drawArrays(gl.TRIANGLES, 0, V.length / 3); gl.disable(gl.BLEND);
}
function vx84AfterRender(dt) {
  if (WX.flash > VX84.lastFlash + .25 && !IN.on && !CAS.on) { try { vx84Strike(WX.flash); } catch (_) {} }
  VX84.lastFlash = WX.flash; if (VX84.bolt) { VX84.bolt.t += dt; if (VX84.bolt.t > VX84.bolt.life) VX84.bolt = null; }
}

/* ---------- 4: living fire ---------- */
const FIRE_IDS84 = new Set(['hearth', 'torch', 'bonfire', 'fire70', 'hall']);
function vx84FireSources() {
  const out = [], R2 = 46 * 46;
  for (const p of props) { const t = p.t; if (!t || !(t.emit > 0) || !t.parts || !(FIRE_IDS84.has(p.tid) || t.warm)) continue; const dx = p.cx - camEx, dz = p.cz - camEz; if (dx * dx + dz * dz > R2) continue;
    let q = null; for (const s of t.parts) { if (!s[7]) continue; const c = s[6]; if (!c || c[0] < .8 || c[2] > .5) continue; if (!q || s[1] + s[4] / 2 > q[1] + q[4] / 2) q = s; } if (!q) continue;
    const r = (p.rot || 0) * Math.PI / 2, cs = Math.cos(r), sn = Math.sin(r); out.push({ id: 'p' + p.id, x: p.cx + q[0] * cs + q[2] * sn, y: p.y + q[1], z: p.cz - q[0] * sn + q[2] * cs, s: Math.max(.22, Math.max(q[3], q[5])), kind: p.tid === 'torch' ? 'torch' : 'fire' }); }
  const cf = BID.campfire; if (cf) for (const [k, L] of lights) { if (typeof k !== 'number' || world[k] !== cf) continue; const dx = L.x + .5 - camEx, dz = L.z + .5 - camEz; if (dx * dx + dz * dz > R2) continue; out.push({ id: 'b' + k, x: L.x + .5, y: L.y + .45, z: L.z + .5, s: .55, kind: 'fire' }); }
  for (const f of fires) { const dx = f.x - camEx, dz = f.z - camEz; if (dx * dx + dz * dz > 70 * 70) continue; out.push({ id: 'f' + f.id, x: f.x, y: f.y + .5, z: f.z, s: 2.4, kind: 'big' }); }
  return out;
}
function vx84FireDraw() { tickFire119(); } /* v119 claudeA: flames, sparks, smoke and coals are simulated and drawn by [FIRE v119] */

/* ---------- 5: drawn motion (people and animals hold poses on twos) ---------- */
const DRAWN84 = { fps: 12 };
function drawnOn84() { return S.motion84 !== false; }
/* Poses are held on twos only while the drawn look is on. It has been off by default since 1.13, and without the ink a held pose reads as a stutter. */
function heldPoses84() { return S.drawn84 === 'ink' || S.drawn84 === 'paint'; }
{ /* HH-TODO: Original called 2 times or captured for deferred use (v101:19858). */ const old = drawHumanMesh; drawHumanMesh = function (dn, age, ok, eff, x, y, z, yaw, anim, mvf, t, opts) {
  if (drawnOn84() && heldPoses84() && typeof t === 'number' && !(opts && (opts.player63 || opts.cas))) { const k = DRAWN84.fps, off = ((Number(dn && dn.uid) || 0) % 7) / (k * 7); const a = Array.prototype.slice.call(arguments); a[10] = Math.floor((t + off) * k) / k - off; if (typeof anim === 'number') a[8] = Math.floor(anim * 8) / 8; return old.apply(this, a); }
  return old.apply(this, arguments); }; }
{ const old = drawQuad72; drawQuad72 = function (B, M, coat, dk, e, step, walk, down, t) {
  if (!e || down || !drawnOn84()) return old.apply(this, arguments);
  const k = DRAWN84.fps, seed = e.seed72 || 0, hold = heldPoses84(), tq = hold ? Math.floor((t + seed) * k) / k : t + seed, sq = hold ? Math.floor((step || 0) * 10) / 10 : step || 0;
  /* breathing, gait bob and pitch, idle weight shift */
  const br = 1 + Math.sin(tq * 1.9 + seed) * .018 * (1 - walk), bob = Math.abs(Math.sin(sq * 6.2832)) * .045 * walk, pitch = Math.sin(sq * 12.566) * .035 * walk, roll = Math.sin(tq * .45 + seed) * .025 * (1 - walk);
  /* notice the player: an idle animal within 9 m turns its body toward you, and back when you leave */
  const dx = P.x - e.x, dz = P.z - e.z, dd = Math.hypot(dx, dz); let want = 0;
  if (dd < 9 && walk < .15 && !(e.graze72 > 0)) { want = Math.atan2(-dx, -dz) - (e.yaw || 0); while (want > Math.PI) want -= 6.2832; while (want < -Math.PI) want += 6.2832; want = clamp(want, -.65, .65); }
  e._look84 = (e._look84 || 0) + (want - (e._look84 || 0)) * .06;
  /* tail and ear flicks in bursts: time skips forward a quick turn every few seconds */
  const cyc = 3.2 + (seed % 2.1), ph = (tq % cyc) / cyc, flick = ph < .1 ? (ph / .1) * 3.9 : 3.9;
  const B2 = mM(B, mT(0, bob, 0), mRy(e._look84), mRx(pitch), mRz(roll), [br, 0, 0, 0, 0, br, 0, 0, 0, 0, br, 0, 0, 0, 0, 1]);
  return old.call(this, B2, M, coat, dk, e, sq, walk, down, tq + flick + Math.floor(tq / cyc) * 3.9);
}; }

/* ---------- 6: wind gusts roll across plants and crowns ---------- */
{ const old = mkProg; mkProg = function (vs, fs) {
  if (typeof vs === 'string' && vs.indexOf('float sw=(sin(uTime*1.15+iA.x*.37+iA.z*.23)') >= 0 && S.motion84 !== false) {
    vs = vs.replace('float sw=(sin(uTime*1.15+iA.x*.37+iA.z*.23)+.35*sin(uTime*2.3+iA.z*.5))*(aPos.y+1.)*.5*uSway;wp.x+=sw*.13;wp.z+=sw*.08;',
      'float g1=sin(dot(iA.xz,vec2(.19,.12))-uTime*1.6);float gu=smoothstep(-.1,1.,g1)*(.65+.35*sin(uTime*.31+iA.x*.04));float sw=(sin(uTime*1.15+iA.x*.37+iA.z*.23)*.65+.3*sin(uTime*2.3+iA.z*.5)+gu*1.25)*(aPos.y+1.)*.5*uSway;float fl=sin(uTime*7.3+aPos.x*9.+aPos.z*7.+iA.z)*.035*uSway*(aPos.y+1.)*(.4+gu);wp.x+=sw*.13+fl;wp.z+=sw*.08+fl*.6;');
  }
  return old.call(this, vs, fs); }; }

/* ---------- 7: UI motion ---------- */
{ const st = document.createElement('style'); st.id = 'ui84'; st.textContent = `
body:not(.reduce) .btn,body:not(.reduce) .hbtn{transition:transform .12s cubic-bezier(.3,1.6,.5,1),background-color .15s,border-color .15s}
body:not(.reduce) .btn:active,body:not(.reduce) .hbtn:active{transform:scale(.955) translateY(1px)}
body:not(.reduce) #screen .panel:not(.lis78)>*{animation:ui84rise .42s cubic-bezier(.2,.8,.25,1) both}
body:not(.reduce) #screen .panel:not(.lis78)>*:nth-child(2){animation-delay:.03s}body:not(.reduce) #screen .panel:not(.lis78)>*:nth-child(3){animation-delay:.06s}body:not(.reduce) #screen .panel:not(.lis78)>*:nth-child(4){animation-delay:.09s}body:not(.reduce) #screen .panel:not(.lis78)>*:nth-child(5){animation-delay:.12s}body:not(.reduce) #screen .panel:not(.lis78)>*:nth-child(n+6){animation-delay:.15s}
@keyframes ui84rise{from{opacity:0;transform:translateY(7px)}to{opacity:1;transform:none}}
body:not(.reduce) #toast>*{animation:ui84toast .5s cubic-bezier(.2,.9,.25,1.15) both}
@keyframes ui84toast{0%{opacity:0;transform:translateY(-10px) scale(.96)}60%{opacity:1}100%{transform:none}}
body:not(.reduce) #scene69 .sceneLine69{animation:ui84ink .7s ease-out both}
@keyframes ui84ink{from{opacity:0;filter:blur(3px);letter-spacing:.04em}to{opacity:1;filter:none}}
@keyframes ui84choice{from{opacity:0;filter:blur(1px)}to{opacity:1;filter:none}}
body:not(.reduce) #scene69 button{animation:ui84choice .45s cubic-bezier(.2,.8,.25,1) both}
body:not(.reduce) #scene69 button:nth-of-type(2){animation-delay:.07s}body:not(.reduce) #scene69 button:nth-of-type(3){animation-delay:.14s}body:not(.reduce) #scene69 button:nth-of-type(4){animation-delay:.21s}
body:not(.reduce) #hotbar .slot.sel,body:not(.reduce) #hotbar .on{animation:ui84pop .28s cubic-bezier(.3,1.7,.5,1)}
@keyframes ui84pop{from{transform:scale(.86)}to{transform:none}}
body:not(.reduce) .st u{transition:width .45s cubic-bezier(.3,1.3,.5,1)}
body:not(.reduce) .tog{transition:background-color .2s}body:not(.reduce) .tog::after{transition:transform .22s cubic-bezier(.3,1.6,.5,1)!important}
` ; document.head.appendChild(st); }

/* ---------- 8: the cinematic camera ---------- */
const CINE84 = { on: false, name: '', shots: [], i: 0, st: 0, opts: {}, blend: null, cur: null, saved: null, grace: 0, fadeA: 0, prev: [], el: null };
const CAM84 = {
  keys: (keys, dur, o) => Object.assign({ keys, dur }, o || {}),
  dolly: (from, to, look, dur, o) => Object.assign({ keys: [{ p: from, l: look }, { p: to, l: look }], dur }, o || {}),
  orbit: (c, r, h, a0, a1, dur, o) => { const ks = []; for (let i = 0; i <= 6; i++) { const a = a0 + (a1 - a0) * i / 6; ks.push({ p: [c[0] + Math.sin(a) * r, c[1] + h, c[2] + Math.cos(a) * r], l: (o && o.look) || c }); } return Object.assign({ keys: ks, dur }, o || {}); },
  crane: (c, r, a, h0, h1, dur, o) => Object.assign({ keys: [{ p: [c[0] + Math.sin(a) * r, c[1] + h0, c[2] + Math.cos(a) * r], l: c }, { p: [c[0] + Math.sin(a) * r * .8, c[1] + h1, c[2] + Math.cos(a) * r * .8], l: c }], dur }, o || {}),
};
function pt84(v, u) { if (typeof v === 'function') return v(u); if (Array.isArray(v)) return v; if (v && typeof v.x === 'number') return [v.x, (v.y || 0) + (v.v ? 1.5 : .5), v.z]; return [P.x, P.y + 1.5, P.z]; }
function cr84(Ps, u) { const n = Ps.length; if (n === 1) return Ps[0]; const f = u * (n - 1), i = Math.min(n - 2, Math.floor(f)), t = f - i, p0 = Ps[Math.max(0, i - 1)], p1 = Ps[i], p2 = Ps[i + 1], p3 = Ps[Math.min(n - 1, i + 2)], o = [0, 0, 0];
  for (let k = 0; k < 3; k++) o[k] = .5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t * t * t); return o; }
function shotAt84(s, u) {
  const e = ease84(s.ease || 'inout', u), p = cr84(s.keys.map(k => pt84(k.p, e)), e), l = cr84(s.keys.map(k => pt84(k.l || s.look, e)), e);
  let fov = Array.isArray(s.fov) ? s.fov[0] + (s.fov[1] - s.fov[0]) * e : (s.fov || 40);
  if (s.shake && !S.reduce) { const n = performance.now() / 1000; p[0] += Math.sin(n * .9) * .03 * s.shake; p[1] += Math.sin(n * 1.3 + 1) * .02 * s.shake; p[2] += Math.cos(n * .7) * .03 * s.shake; }
  const vx = l[0] - p[0], vy = l[1] - p[1], vz = l[2] - p[2]; return { x: p[0], y: p[1], z: p[2], yaw: Math.atan2(-vx, -vz), pitch: Math.atan2(vy, Math.hypot(vx, vz)), fov, look: l, e };
}
function clear84(s) {
  for (let i = 0; i <= 12; i++) { const f = shotAt84(s, i / 12); if (cameraBlocked63(f.x, f.y, f.z)) return false; if (typeof crownBlocked78 === 'function' && crownBlocked78(f.x, f.y, f.z)) return false; const sy = surfY(f.x, f.z); if (sy !== null && f.y < sy + .3) return false; }
  return true;
}
function cine84Ok() { return running && !P.dead && !SURV63.pending && !COMBAT66.active && !realFight837() && !bmOn && !IN.on && !CAS.on && !(typeof CINE69 !== 'undefined' && CINE69.scene) && !(typeof TVC78 !== 'undefined' && TVC78.on) && !(typeof SLEEP65 !== 'undefined' && SLEEP65.phase === 'running'); }
function cine84Emit(phase, extra) { const event=Object.assign({phase,name:CINE84.name,index:CINE84.i,tag:CINE84.shots[CINE84.i]?.tag||null},extra||{}); emit84('hh:cinematic',event); /* v105 codex: shared HUD and authored cinematic events. */ HH.run('cinematic:'+phase,event); }
/* v105 codex: every cinematic HUD target lives in this list; Claude A can extend it. */
const CINEMATIC_HUD105=["#look", "#hud", "#touch", "#topbtns", "#stats", "#clock", "#tchip", "#mood", "#needs", "#goals", "#toast", "#hotbar", "#cross", "#padHints", "#chev837", "#compass837", "#mark78", "#mark837", "#obj837", "#qg837", "#hhHub72", "#min72Toggle", "#lawHud", "#lawMarks", "#honorbar", "#purposeHud66", "#infection63", "#roadLabels", "#wardLabels", "#emotes", "#eagleMarks", "#focMarks", "#aimRet", "#cbPrompt", "#cbMsg", "#actq", "#gbar", "#wbBar", "#plantTip", "#street64", "#findWay63", "#padRet", "#pr70", "#ctx", "#bubbles", "#tut", "#diag77o", "#rl", "#bEnter", "#subs", /* v108 claudeA */ "#lawAct", "#hyg108"];
function cine84Dom() {
  if (CINE84.el) return CINE84.el;
  const st = document.createElement('style'); st.textContent = `
  #cine84{position:fixed;inset:0;z-index:57;pointer-events:none;display:none}
  body.cine84 #cine84,body.cine84out #cine84{display:block}
  #cine84 .bar{position:absolute;left:0;right:0;height:0;background:linear-gradient(#0a0806,#0a0806cc);transition:height .8s cubic-bezier(.2,.75,.2,1)}
  #cine84 .bar.t{top:0;background:linear-gradient(#0a0806f2,#0a080600)}#cine84 .bar.b{bottom:0;background:linear-gradient(#0a080600,#0a0806f2)}body.cine84 #cine84 .bar{height:6vh}
  #cine84 .fade{position:absolute;inset:0;background:#000;opacity:0}
  #cine84 .ttl{position:absolute;left:0;right:0;bottom:calc(6vh + 10vh);text-align:center;color:#f3ead8;font:400 clamp(26px,4.6vw,56px)/1.1 "Iowan Old Style","Palatino Linotype",Palatino,Georgia,serif;letter-spacing:.2em;text-transform:uppercase;opacity:0;transform:translateY(6px);transition:opacity 1.4s,transform 2.4s cubic-bezier(.2,.8,.2,1),letter-spacing 3s;text-shadow:0 2px 22px rgba(0,0,0,.65)}
  #cine84 .ttl small{display:block;font-size:.34em;letter-spacing:.32em;margin-top:.7em;opacity:.82}
  #cine84 .ttl.on{opacity:1;transform:none;letter-spacing:.26em}
  #cine84 .cap{position:absolute;left:8vw;right:8vw;bottom:calc(6vh + 2.6vh);text-align:center;color:#f1ebdf;font:italic 400 clamp(14px,2vw,21px)/1.35 "Iowan Old Style",Palatino,Georgia,serif;opacity:0;transition:opacity .7s;text-shadow:0 1px 8px #000}
  #cine84 .cap.on{opacity:1}
  #cine84 .hint{position:absolute;right:max(16px,env(safe-area-inset-right));top:calc(6vh + 10px);font:italic 12px/1.2 Georgia,serif;color:#f1ebdf99;opacity:0;transition:opacity .8s}
  #cine84 .hint.on{opacity:1}
  ${CINEMATIC_HUD105.map(id=>'body.cine84 '+id).join(',')}{visibility:hidden!important}`;
  document.head.appendChild(st);
  const el = document.createElement('div'); el.id = 'cine84'; el.innerHTML = '<div class="bar t"></div><div class="bar b"></div><div class="ttl"></div><div class="cap"></div><div class="hint">Press any button to skip</div><div class="fade"></div><button type="button" class="skip106" aria-label="Skip cinematic">Skip opening</button>'; document.body.appendChild(el);
  /* A deliberate click on Skip is not the carried controller press that the opening grace protects against. */
  el.querySelector('.skip106').onclick=()=>{if(CINE84.on&&CINE84.opts.skippable!==false)cine84Stop('skipped')};
  CINE84.el = { root: el, fade: el.querySelector('.fade'), ttl: el.querySelector('.ttl'), cap: el.querySelector('.cap'), hint: el.querySelector('.hint') }; return CINE84.el;
}
function cine84Play(name, shots, opts) {
  opts = opts || {}; if (CINE84.on) cine84Stop('replaced'); if (!cine84Ok()) return false;
  const ok = (shots || []).filter(s => s && s.keys && s.keys.length && s.dur > 0 && (opts.force || s.force || clear84(s)));
  if (!ok.length && opts.next) { const more = opts.next() || []; for (const s of more) if (clear84(s)) ok.push(s); }
  if (!ok.length) return false;
  const D = cine84Dom(); D.root.style.removeProperty('display'); D.fade.style.transition = ''; D.ttl.className = 'ttl'; D.cap.className = 'cap'; D.ttl.innerHTML = opts.title ? htmlText67(opts.title) + (opts.subtitle ? '<small>' + htmlText67(opts.subtitle) + '</small>' : '') : '';
  Object.assign(CINE84, { on: true, name: name || 'cinematic', shots: ok, i: 0, st: 0, t: 0, opts, blend: null, cur: null, saved: { yaw: P.yaw, pitch: P.pitch }, grace: .6, fadeA: opts.fadeIn === false ? 0 : 1, prev: [] });
  /* Release look capture only after marking the intentional cinematic transition. */
  if (document.pointerLockElement) document.exitPointerLock();
  document.body.classList.remove('cine84out'); document.body.classList.add('cine84'); D.hint.classList.toggle('on', opts.skippable !== false);
  const skip=D.root.querySelector('.skip106');skip.hidden=opts.skippable===false;skip.textContent=/^cin-0[12]-/.test(name)?'Skip opening':'Skip scene';
  cine84Emit('start'); cine84Emit('shot'); return true;
}
function cine84Stop(reason) {
  if (!CINE84.on) return; const o = CINE84.opts || {}; CINE84.on = false; CINE84.cur = null;
  if (CINE84.saved && !o.keepView) { P.yaw = CINE84.saved.yaw; P.pitch = CINE84.saved.pitch; }
  const D = CINE84.el; document.body.classList.remove('cine84');
  if (D) { D.ttl.classList.remove('on'); D.cap.classList.remove('on'); D.hint.classList.remove('on');
    if (reason !== 'done' || o.fadeOut !== false) { document.body.classList.add('cine84out'); D.fade.style.transition = 'none'; D.fade.style.opacity = String(Math.max(CINE84.fadeA, reason === 'done' ? 1 : .85)); requestAnimationFrame(() => { D.fade.style.transition = 'opacity .7s ease-out'; D.fade.style.opacity = '0'; }); setTimeout(() => { if (!CINE84.on) document.body.classList.remove('cine84out'); }, 760); }
    else D.fade.style.opacity = '0'; }
  cine84Emit('end', { reason }); try { o.onEnd && o.onEnd(reason); } catch (e) { logErr?.(e && e.message, 'cine84end'); }
}
function cine84Clock(dt) {
  if (!CINE84.on) return; if (!cine84Ok()) { cine84Stop('interrupted'); return; } if (inMenu || paused) return;
  CINE84.st += dt; CINE84.t += dt; CINE84.grace -= dt; const o = CINE84.opts, D = CINE84.el;
  let s = CINE84.shots[CINE84.i];
  if (CINE84.st >= s.dur) {
    let n = CINE84.shots[CINE84.i + 1];
    if (!n && o.next) { for (const x of (o.next() || [])) if (clear84(x)) CINE84.shots.push(x); n = CINE84.shots[CINE84.i + 1]; }
    if (!n) { cine84Stop('done'); return; }
    CINE84.blend = n.cut === 'blend' && CINE84.cur ? { from: CINE84.cur, dur: n.blendDur || 1.2 } : null;
    CINE84.i++; CINE84.st = 0; s = n; cine84Emit('shot');
  }
  const nx = CINE84.shots[CINE84.i + 1], left = s.dur - CINE84.st; let fa = 0;
  if (CINE84.i === 0 && o.fadeIn !== false) fa = Math.max(fa, 1 - CINE84.st / 1.1); else if (s.cut === 'fade') fa = Math.max(fa, 1 - CINE84.st / .45);
  if (nx && nx.cut === 'fade') fa = Math.max(fa, 1 - left / .45);
  if (!nx && !o.next && o.fadeOut !== false) fa = Math.max(fa, 1 - left / .6);
  CINE84.fadeA = clamp(fa, 0, 1);
  if (D) { const ta = o.titleAt ?? 1.4, td = o.titleDur ?? 4.2; D.ttl.classList.toggle('on', !!o.title && CINE84.t > ta && CINE84.t < ta + td);
    if (s.caption && D.cap.dataset.s !== s.caption) { D.cap.textContent = s.caption; D.cap.dataset.s = s.caption; } D.cap.classList.toggle('on', !!s.caption && CINE84.st > .4 && left > .4);
    if (CINE84.t > 3.5) D.hint.classList.remove('on'); }
}
function cine84Frame() {
  const s = CINE84.shots[CINE84.i]; if (!s) return null; let f = shotAt84(s, CINE84.st / s.dur); f.shot = s;
  if (CINE84.blend) { const k = ease84('inout', CINE84.st / CINE84.blend.dur), b = CINE84.blend.from; if (k >= 1) CINE84.blend = null; else f = Object.assign({}, f, { x: b.x + (f.x - b.x) * k, y: b.y + (f.y - b.y) * k, z: b.z + (f.z - b.z) * k, yaw: lerpAng78(b.yaw, f.yaw, k), pitch: b.pitch + (f.pitch - b.pitch) * k, fov: b.fov + (f.fov - b.fov) * k }); }
  return clear105(f); /* v105 claudeA: never film through a wall */
}
/* hooks: camera, lens, focus, the player's body, input */
{ const old = cinematicFrame69; cinematicFrame69 = function () { if (CINE84.on && CINE84.cur && !bmOn && !IN.on) return CINE84.cur; return old.apply(this, arguments); }; }
{ const old = camFovY; camFovY = function (asp) { if (!(CINE84.on && CINE84.cur)) return old.apply(this, arguments); const c = CINE84.cur; let f = asp < 1 ? c.fov + 13 : c.fov; if (c.shot && c.shot.toGame) f = f + (old.apply(this, arguments) * 180 / Math.PI - f) * c.e; return f * Math.PI / 180; }; }
{ const old = dofState831; dofState831 = function (lvl) { const r = old.apply(this, arguments); const c = CINE84.cur; if (!(CINE84.on && c && c.shot && c.shot.dof)) return r; return [Math.hypot(c.look[0] - c.x, c.look[1] - c.y, c.look[2] - c.z), c.shot.dofRange || 4, typeof c.shot.dof === 'number' ? c.shot.dof : .85]; }; }
{ /* HH-TODO: Original called 2 times or captured for deferred use (v101:19995). */ const old = drawViewModel; drawViewModel = function (vb, sk, amb, fogNear, fogFar, fogCol) {
  if (!(CINE84.on && CINE84.cur)) return old.apply(this, arguments);
  const c = CINE84.cur, eye = feetVis() + (P.eye || 1.6), dist = Math.hypot(c.x - P.x, c.y - eye, c.z - P.z); if (dist < .7) return old.apply(this, arguments);
  const d = playerDNA(), res = HU.res; HU.res = Math.max(1.3, HU.res);
  const L = { vp: mVP, sc: sk.sc, lvl: sk.lvl, amb, sunF: 1, bl: 0, fogNear, fogFar, fogCol, a: clamp((dist - .7) / .9, 0, 1) };
  try { const o = typeof playerPose63 === 'function' ? playerPose63() : { player63: true, spd: 0, look: 0 }; drawHumanMesh(d, FAM.age, 'everyday', null, P.x, P.y, P.z, CINE84.saved ? CINE84.saved.yaw : P.yaw, 0, 0, cbNow(), o, L); }
  catch (err) { logErr(err && err.message, 'cine84body'); } finally { HU.res = res; try { restoreProgE(); } catch (_) {} } }; }
{ /* HH-TODO: Original call is conditional, scoped, or shares locals across before/after (v101:20002). */ const old = tick; tick = function (dt) {
  if (CINE84.on) { inp.mx = inp.mz = inp.kx = inp.kz = 0; inp.jump = inp.mine = inp.use = inp.useEdge = inp.down = false; }
  const r = old.apply(this, arguments);
  if (CINE84.on && CINE84.saved) { P.yaw = CINE84.saved.yaw; P.pitch = CINE84.saved.pitch; }
  try { landfall84(dt); } catch (e) { logErr?.(e && e.message, 'landfall84'); }
  return r; }; }
{ /* HH-TODO: Original call is conditional, scoped, or shares locals across before/after (v101:20008). */ const old = padTick; padTick = function (dt) {
  if (!CINE84.on) return old.apply(this, arguments);
  const g = padGet(); if (!g) return; const B = g.buttons.map(b => !!(b && (b.pressed || b.value > .5))), any = B.some((b, i) => b && !CINE84.prev[i]); CINE84.prev = B;
  if (any && CINE84.grace <= 0 && CINE84.opts.skippable !== false) { cine84Stop('skipped'); PAD.prev = B; } }; }
addEventListener('keydown', e => { if (!CINE84.on || e.key === 'F8' || HH.photo16?.on) return; e.preventDefault(); e.stopImmediatePropagation(); if (CINE84.grace <= 0 && CINE84.opts.skippable !== false) cine84Stop('skipped'); }, true);
addEventListener('pointerdown', e => { if (!CINE84.on || e.target.closest?.('#screen,#scene69,#cine84 .skip106,#studio16b,#pd')) return; if (CINE84.grace <= 0 && CINE84.opts.skippable !== false) cine84Stop('skipped'); }, true);
/* the first landfall: once per world, after the notebook closes and you can move */
function landfall84(dt) {
  if (VX84.lfDone || S.cine84 === false) return; VX84.lfT += dt; if (VX84.lfT < 2.5) return;
  if (!(typeof campaignOn70 === 'function' && campaignOn70()) || dayCount > 1 || !cine84Ok() || inMenu || paused) return;
  const key = 'hh84-landfall-' + curSlot + '-' + SEED; VX84.lfDone = true;
  try { if (localStorage.getItem(key)) return; localStorage.setItem(key, '1'); } catch (_) {}
  if (VX84.moments.landfall !== false) cine84Landfall();
}
{  HH.on("startGame:before",function(){ VX84.lfDone = false; VX84.lfT = 0; if (CINE84.on) cine84Stop('newgame'); },{id:"startGame@v101:20022",owner:"lead",order:-20022,stage:"startGame#37",direct:null}); }
/* "Watch the island": shots made from what is around you until any button */
function tour84() {
  const c = (typeof valeCentre82 === 'function' && valeCentre82()) || { x: P.x, z: P.z }, gy = groundY(Math.floor(c.x), Math.floor(c.z)) + 1, out = [], day = skyDay(), R = Math.random;
  const a = phaseOf(tod) * 6.28318, sunAz = Math.atan2(-Math.cos(a), -.3);
  const kinds = ['aerial', 'home', 'person', 'tree', 'fire']; if (day > .25) kinds.push('sun', 'sun');
  for (let n = 0; n < 2; n++) {
    const k = kinds[Math.floor(R() * kinds.length)];
    if (k === 'aerial') { const a0 = R() * 6.28; out.push(CAM84.orbit([c.x, gy, c.z], 24 + R() * 8, 12 + R() * 6, a0, a0 + .55, 9, { fov: 42, ease: 'linear', cut: 'fade', tag: 'aerial' })); }
    else if (k === 'sun') { const x = c.x + (R() - .5) * 30, z = c.z + (R() - .5) * 30, y = groundY(Math.floor(x), Math.floor(z)) + 2.2, fx = -Math.sin(sunAz), fz = -Math.cos(sunAz); out.push(CAM84.dolly([x, y, z], [x + fx * 3, y + .3, z + fz * 3], [x + fx * 40, y + 6, z + fz * 40], 8, { fov: 50, cut: 'fade', tag: 'sun' })); }
    else if (k === 'home') { const H = (VALE63.structures || []).filter(h => h && !h.removed); if (!H.length) continue; const h = H[Math.floor(R() * H.length)], hx = h.x + 4.5, hz = h.z + 4.5, a0 = R() * 6.28, hy = h.y + 1; out.push({ keys: [{ p: [hx + Math.sin(a0) * 11, hy + 1.8, hz + Math.cos(a0) * 11], l: [hx, hy + 1.6, hz] }, { p: [hx + Math.sin(a0 + .6) * 10, hy + 2.3, hz + Math.cos(a0 + .6) * 10], l: [hx, hy + 2, hz] }], dur: 8, fov: 38, cut: 'fade', tag: 'home' }); }
    else if (k === 'person') { const V = villagers().filter(e => !e.dead && !e.hidden && Math.hypot(e.x - P.x, e.z - P.z) < 45); if (!V.length) continue; const e = V[Math.floor(R() * V.length)], a0 = R() * 6.28; out.push({ keys: [{ p: u => [e.x + Math.sin(a0 + u * .5) * 3.4, e.y + 1.7, e.z + Math.cos(a0 + u * .5) * 3.4], l: e }, { p: u => [e.x + Math.sin(a0 + u * .5) * 3, e.y + 1.6, e.z + Math.cos(a0 + u * .5) * 3], l: e }], dur: 7, fov: 30, dof: .8, cut: 'fade', shake: .6, tag: 'person' }); }
    else if (k === 'tree') { const t = treeCanopies.find(t => t.sacred81); if (!t) continue; const a0 = R() * 6.28; out.push(CAM84.orbit([t.x, t.y, t.z], 10, 2, a0, a0 + .7, 9, { look: [t.x, t.y + 4.5, t.z], fov: 40, cut: 'fade', tag: 'old-tree' })); }
    else if (k === 'fire') { const F = VX84.fires.filter(f => f.kind !== 'torch')[0]; if (!F) continue; const a0 = R() * 6.28; out.push(CAM84.dolly([F.x + Math.sin(a0) * 4.5, F.y + 1, F.z + Math.cos(a0) * 4.5], [F.x + Math.sin(a0) * 2.8, F.y + .7, F.z + Math.cos(a0) * 2.8], [F.x, F.y + .5, F.z], 8, { fov: 34, dof: .7, cut: 'fade', tag: 'fire' })); }
  }
  return out;
}
function cine84Tour() { return cine84Play('island-film', [], { next: tour84, fadeIn: true }); }
{  HH.on("openPause:filter",function(r){ try { const p = scr.querySelector('.panel'); if (p && !p.querySelector('#watch84') && running && !bmOn && !IN.on && S.cine84 !== false) { const b = document.createElement('button'); b.className = 'btn'; b.id = 'watch84'; b.textContent = 'Watch the island'; b.onclick = e => { e.stopPropagation(); resumeGame(); setTimeout(cine84Tour, 90); }; p.appendChild(b); } } catch (_) {} return r; },{id:"openPause@v101:20051",owner:"lead",order:20051,stage:"openPause#44",direct:null}); }

/* ---------- render, ambient and post hooks ---------- */
{ /* HH-TODO: Original call is conditional, scoped, or shares locals across before/after (v101:20054). */ const old = render; render = function () {
  const now = performance.now(), dt = Math.min(.1, (now - (VX84.lt || now)) / 1000); VX84.lt = now;
  try { cine84Clock(dt); CINE84.cur = CINE84.on ? cine84Frame() : null; if (CINE84.on && CINE84.el) CINE84.el.fade.style.opacity = String(CINE84.fadeA); } catch (e) { logErr?.(e && e.message, 'cine84'); cine84Stop('error'); }
  const r = old.apply(this, arguments); try { vx84AfterRender(dt); } catch (_) {} return r; }; }
{  HH.on("drawAmbient:before",function(){ try { vx84FireDraw(); } catch (e) { logErr?.(e && e.message, 'fire84'); } },{id:"drawAmbient@v101:20058",owner:"lead",order:-20058,stage:"drawAmbient#8",direct:null}); }
{ const old = postDraw; postDraw = function (lvl) { const r = old.apply(this, arguments); try { vx84Overlay(lvl); } catch (e) { if (++VX84.fail > 3) VX84.off = true; logErr?.(e && e.message, 'vx84post'); try { gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.activeTexture(gl.TEXTURE0); } catch (_) {} } return r; }; }
/* Settings: six rows under Film look */
{ const old = settingsScreen; settingsScreen = function () { const r = old.apply(this, arguments);
  try { const film = [...scr.querySelectorAll('.row')].find(x => /Film look/.test(x.textContent)); if (film && !scr.querySelector('[data-s=drawn84]')) {
    const T = (l, sm, k) => `<div class="row"><label>${l}<small>${sm}</small></label><button class="tog${S[k] !== false ? ' on' : ''}" data-t="${k}" aria-label="toggle"></button></div>`;
    const sel = `<select data-s="drawn84">${[['paint', 'Ink and paint'], ['ink', 'Ink'], ['off', 'Off']].map(([v, l]) => `<option value="${v}"${S.drawn84 === v ? ' selected' : ''}>${l}</option>`).join('')}</select>`;
    film.insertAdjacentHTML('afterend', `<div class="row"><label>Drawn look<small>Ink outlines, paper grain and, on High detail, a painted brush. Balanced and High detail only</small></label>${sel}</div>`
      + T('Sun shafts', 'Light through the trees at golden hour, moonbeams at night, lightning you can see', 'shafts84')
      + T('Ravine fog', 'Fog pools in low ground at dusk and dawn and rises as dread and the colony grow', 'fog84')
      + T('Living fire', 'Flickering flames and rising embers on hearths, torches and fires', 'flames84')
      + T('Drawn motion', 'Animals breathe, flick and watch you, and plants move. With the drawn look on, people and animals also move on twos like hand drawn animation', 'motion84')
      + T('Cinematic moments', 'The opening reels the first time you land, and Watch the island in the pause menu', 'cine84')); } } catch (_) {}
  return r; }; }
window.VX84 = { play: cine84Play, stop: cine84Stop, CAM: CAM84, tour: cine84Tour, landfall: cine84Landfall, strike: p => vx84Strike(p), moments: VX84.moments, get on() { return CINE84.on; }, get fires() { return VX84.fires.map(f => ({ x: +f.x.toFixed(1), y: +f.y.toFixed(1), z: +f.z.toFixed(1), kind: f.kind, s: f.s })); }, get embers() { return VX84.emb.length; }, report: () => ({ drawn: S.drawn84, shafts: S.shafts84, fog: S.fog84, flames: S.flames84, motion: S.motion84, cine: S.cine84, fires: VX84.fires.length, embers: VX84.emb.length, film: CINE84.on ? CINE84.name : null, off: VX84.off, fails: VX84.fail, lfT: +VX84.lfT.toFixed(1), lfDone: VX84.lfDone, day: dayCount, camp: typeof campaignOn70 === "function" && campaignOn70(), ok: cine84Ok(), menu: inMenu, paused }) };
/* ===================== [VISUALS v84] END ===================== */
/* ===================== [STORY v85] BEGIN · bible spine, finite cure, crown attention, soundtrack hooks =====================
   Additive story layer (7 November 2026). Wraps existing functions; does not edit the [VISUALS v84]
   block, the HEARTH SCORE ADAPTER, hearth-score.js or hearth-soundscape.js. Music and island audio
   are driven through HearthSoundtrack.setCue / clearCue and HearthIslandAudio.play.
   ===================== */
const STORY85 = { version: 1, ready: false };
const STORY85_ACTS = ['landfall', 'count', 'hunger', 'cure', 'ship', 'table'];
const STORY85_MATES = ['Fray Tomás', 'Gil', 'Battista', 'Inés', 'Arkaitz', 'Samuel', 'Diego'];
const STORY85_CUE = {
  landfall: ['arrival', 20],
  count: ['tension', 16],
  hunger: ['night', 16],
  cure: ['tension', 18],
  ship: ['arrival', 18],
  table: ['hearth', 22],
  rumor: ['tension', 10],
  scout: ['tension', 12],
  party: ['danger', 16],
  expedition: ['danger', 22],
  raid: ['danger', 0],
  supper: ['hearth', 14],
  bloom: ['tension', 14],
  storm: ['tension', 10],
  sleep: ['night', 10],
  morning: ['recovery', 12],
  grief: ['grief', 16],
  hope: ['hope', 16],
  repair: ['hope', 10],
  hunters: ['danger', 18],
  gold: ['tension', 8],
  trade: ['day', 8]
};

function story85Data() {
  if (!STORY85.data) {
    STORY85.data = {
      act: 'landfall',
      flags: {},
      scenes: {},
      notoriety: 0,
      heatToday: 0,
      lastDay: 0,
      lastReason: '',
      tier: 'none',
      hunters: { arrived: false, party: false, expedition: false, lastRoll: 0 },
      markedGold: 120,
      lastPurse: null,
      informant: '',
      slavery: { law: 'unwritten', bought: 0, freed: 0 },
      cureKnown: false,
      lastBark: {},
      lastWx: '',
      lastPop: 0,
      lastLevel: 0
    };
  }
  return STORY85.data;
}

function story85Cue(kind, seconds) {
  const pair = STORY85_CUE[kind];
  const scene = pair ? pair[0] : kind;
  const dur = seconds !== undefined ? seconds : (pair ? pair[1] : 12);
  try {
    if (window.HearthSoundtrack && typeof HearthSoundtrack.setCue === 'function') {
      if (dur === 0) HearthSoundtrack.setCue(scene);
      else HearthSoundtrack.setCue(scene, dur);
    }
  } catch (e) {}
}

function story85ClearCue() {
  try { if (window.HearthSoundtrack && HearthSoundtrack.clearCue) HearthSoundtrack.clearCue(); } catch (e) {}
}

function story85Fx(kind, pos) {
  try {
    if (window.HearthIslandAudio && typeof HearthIslandAudio.play === 'function') {
      HearthIslandAudio.play(kind, pos || (typeof P !== 'undefined' ? P : null));
    }
  } catch (e) {}
}

function story85Say(text, hold) {
  if (!text) return;
  try { if (typeof caption === 'function') caption(text); } catch (e) {}
  try { if (typeof toast === 'function') toast('spine85', text, hold || 5200); } catch (e) {}
}

function story85Note(amount, reason) {
  const d = story85Data();
  const before = d.notoriety;
  d.notoriety = Math.max(0, Math.min(100, d.notoriety + amount));
  if (amount > 0) d.heatToday = (d.heatToday || 0) + amount;
  d.lastReason = reason || d.lastReason;
  if (Math.abs(d.notoriety - before) >= 0.4) story85Tier(false);
}

function story85Tier(silent) {
  const d = story85Data();
  const n = d.notoriety;
  const tier = n >= 80 ? 'expedition' : n >= 55 ? 'party' : n >= 35 ? 'scout' : n >= 15 ? 'rumor' : 'none';
  if (tier === d.tier) return tier;
  const prev = d.tier;
  d.tier = tier;
  if (silent || STORY85_ACTS.indexOf(tier) >= 0) return tier;
  const lines = {
    rumor: 'A sailor asked after a stolen name and royal coin. The Crown has ears in every harbor.',
    scout: 'Someone has been asking questions in the Castilian tongue. A scout, or a friend who writes letters.',
    party: 'A hunting party from the Crown is on the water. They are not here to settle.',
    expedition: 'Sails enough for a major expedition. The king has found the island that holds his gold.'
  };
  if (lines[tier] && ['none', 'rumor', 'scout', 'party', 'expedition'].indexOf(tier) > ['none', 'rumor', 'scout', 'party', 'expedition'].indexOf(prev)) {
    story85Say(lines[tier], 7000);
    story85Cue(tier);
    if (tier === 'party' || tier === 'expedition') story85Fx('return');
  }
  return tier;
}

function story85RollStart() {
  const d = story85Data();
  if (d.flags.rolled) return;
  d.flags.rolled = true;
  const mates = (typeof villagers === 'function' ? villagers() : []).filter(e => e && e.v && STORY85_MATES.indexOf(e.v.name) >= 0).map(e => e.v.name);
  const pool = mates.length ? mates : STORY85_MATES.slice();
  d.informant = pool[Math.floor(Math.random() * pool.length)];
  try {
    if (typeof law !== 'undefined' && law && typeof law.purse === 'number') {
      d.markedGold = Math.min(120, Math.max(40, Math.round(law.purse * 0.55)));
      d.lastPurse = law.purse;
    }
  } catch (e) {}
  try {
    if (typeof ensureMedical71 === 'function' && !((typeof med71 === 'function') && med71())) {
      const was = typeof CAMP70 !== 'undefined' && CAMP70.on;
      if (typeof VALE63 !== 'undefined' && VALE63.made && typeof CAMP70 !== 'undefined') {
        CAMP70.on = true;
        try { ensureMedical71(); } catch (err) {}
        CAMP70.on = was;
      }
    }
  } catch (e) {}
}

function story85ComputeAct() {
  const d = story85Data();
  if (d.flags.tableReady || d.flags.shipMet) return 'table';
  if (d.flags.shipSighted || (typeof dayCount === 'number' && dayCount >= 360)) return 'ship';
  if (d.cureKnown || (typeof dayCount === 'number' && dayCount >= 130)) return 'cure';
  const day = typeof dayCount === 'number' ? dayCount : 1;
  const season = ((day - 1) % 360) + 1;
  if (d.flags.bloom || d.flags.raidSeen || d.flags.hungry || (season >= 20 && season < 130) || day >= 90) return 'hunger';
  let stage = '';
  try { if (typeof campaignStage70 === 'function') stage = campaignStage70() || ''; } catch (e) {}
  if (d.flags.missing || day >= 8 || ['count', 'investigation', 'chronicle', 'morning', 'complete'].indexOf(stage) >= 0) return 'count';
  return 'landfall';
}

function story85AdvanceAct() {
  const d = story85Data();
  const next = story85ComputeAct();
  const oi = STORY85_ACTS.indexOf(d.act);
  const ni = STORY85_ACTS.indexOf(next);
  if (ni > oi) {
    d.act = next;
    const lines = {
      count: 'The count no longer matches the town you can see. Someone is missing, or hidden.',
      hunger: 'Winter stores and spring bloom decide who eats, and who comes home hungry.',
      cure: 'Samuel is close to a cruel answer: the thing that stops the sickness is a person.',
      ship: 'A year of letters and sails comes due. Decide what you will tell the people arriving.',
      table: 'Set the places that remain. The empty chairs have names.'
    };
    if (lines[next]) story85Say(lines[next], 6800);
    story85Cue(next);
    if (next === 'table') story85Fx('supper');
    if (next === 'cure') story85MaybeSamuel(true);
  }
}

function story85WatchGold() {
  const d = story85Data();
  let purse = null;
  try { if (typeof law !== 'undefined' && law && typeof law.purse === 'number') purse = law.purse; } catch (e) {}
  if (purse == null) return;
  if (d.lastPurse == null) { d.lastPurse = purse; return; }
  if (purse < d.lastPurse) {
    const spent = d.lastPurse - purse;
    const marked = Math.min(d.markedGold, spent);
    if (marked > 0) {
      d.markedGold -= marked;
      story85Note(Math.min(8, 0.8 + marked / 18), 'marked-gold');
      story85Cue('gold');
    }
  }
  d.lastPurse = purse;
}

function story85MaybeHunters() {
  const d = story85Data();
  const day = typeof dayCount === 'number' ? dayCount : 1;
  if (d.hunters.lastRoll === day) return;
  d.hunters.lastRoll = day;
  if (d.tier === 'scout' && Math.random() < 0.18) {
    story85Say('A stranger in a good coat counted the landing posts and asked who signs the letters.', 6000);
    story85Cue('scout');
    story85Fx('whisper');
  }
  const chance = d.tier === 'party' ? 0.14 : d.tier === 'expedition' ? 0.24 : 0;
  if (!chance) return;
  if (d.tier === 'party' && d.hunters.party) return;
  if (d.tier === 'expedition' && d.hunters.expedition) return;
  if (Math.random() > chance) return;
  if (d.tier === 'party') d.hunters.party = true;
  if (d.tier === 'expedition') d.hunters.expedition = true;
  d.hunters.arrived = true;
  story85HunterScene(d.tier);
}

function story85HunterScene(tier) {
  const d = story85Data();
  const size = tier === 'expedition' ? 8 + Math.floor(d.notoriety / 20) : 3 + Math.floor(d.notoriety / 25);
  story85Cue('hunters');
  story85Fx('breach');
  const line = tier === 'expedition'
    ? 'They have come in force. The warrant names a dead nobleman, and a face that spent his gold.'
    : 'A hunting party comes ashore with a warrant and a drawing that is almost you.';
  story85Say(line, 7500);
  try {
    if (typeof playStoryScene69 === 'function') {
      playStoryScene69({
        id: 'spine85-hunters-' + tier,
        actor: null,
        title: tier === 'expedition' ? 'The King’s expedition' : 'The King’s hunting party',
        line: line + ' There are ' + size + ' of them. They can be bargained with if you hand over the island, or whatever living cure remains.',
        choices: [
          { id: 'hear', text: '“I will hear the warrant.”', run: function () { story85Cue('tension', 10); if (typeof endStoryScene69 === 'function') endStoryScene69(); } },
          { id: 'lie', text: '“You have the wrong island. This place was vacant.”', run: function () { story85Note(6, 'lie-to-hunters'); story85Cue('tension', 12); if (typeof endStoryScene69 === 'function') endStoryScene69(); } },
          { id: 'bargain', text: '“There is a bargain to be made.”', run: function () { d.flags.hunterBargain = true; story85Cue('night', 12); if (typeof endStoryScene69 === 'function') endStoryScene69(); } },
          { id: 'refuse', text: '“You will not take anyone from this shore.”', run: function () { d.flags.hunterRefused = true; story85Cue('danger', 14); if (typeof endStoryScene69 === 'function') endStoryScene69(); } }
        ]
      });
    }
  } catch (e) {}
}

function story85MaybeSamuel(force) {
  const d = story85Data();
  if (d.scenes.samuel && !force) return;
  if (d.scenes.samuel) return;
  const day = typeof dayCount === 'number' ? dayCount : 1;
  if (!force && day < 12 && !d.flags.bloom) return;
  let samuel = null;
  try { samuel = (typeof villagers === 'function' ? villagers() : []).find(e => e && e.v && e.v.name === 'Samuel'); } catch (e) {}
  d.scenes.samuel = true;
  d.cureKnown = true;
  story85Cue('cure');
  const line = 'Everything I can make slows it. Lina’s smoke slows it. The thing that stops it is a person. Two of them, I think. Eating them is the work. After that the gift moves into the one who was sick. It does not grow. If those two die unused, it can end here.';
  story85Say('Samuel has worked something out.', 5000);
  try {
    if (typeof playStoryScene69 === 'function') {
      playStoryScene69({
        id: 'spine85-samuel',
        actor: samuel || null,
        title: 'Samuel · A person, not a bottle',
        line: line,
        choices: [
          { id: 'protect', text: '“We protect them. No one eats anyone.”', run: function () { d.flags.protectCures = true; story85Cue('hope', 10); if (typeof endStoryScene69 === 'function') endStoryScene69(); } },
          { id: 'name', text: '“Name them.”', run: function () { story85Say('He covers the page. “Not until I am sure, and not where the woods can hear.”', 6000); story85Cue('tension', 10); if (typeof endStoryScene69 === 'function') endStoryScene69(); } },
          { id: 'private', text: '“If I turn, I will need one. Keep this between us.”', run: function () { d.flags.wantCure = true; story85Cue('night', 10); if (typeof endStoryScene69 === 'function') endStoryScene69(); } },
          { id: 'cargo', text: '“Then they are the most valuable cargo on this island.”', run: function () { d.flags.cureAsCargo = true; story85Note(4, 'cure-talk'); story85Cue('tension', 12); if (typeof endStoryScene69 === 'function') endStoryScene69(); } }
        ]
      });
    }
  } catch (e) {}
}

function story85OnNewDay() {
  const d = story85Data();
  if (!d.heatToday) story85Note(-0.65, 'lie-low');
  d.heatToday = 0;
  if (d.informant && d.tier !== 'none') story85Note(d.heatToday > 0 ? 0 : 0.35, 'informant');
  if (d.informant && d.notoriety >= 15) story85Note(0.55, 'informant');
  story85MaybeHunters();
  story85MaybeSamuel(false);
  try {
    const pop = typeof villagers === 'function' ? villagers().filter(e => e && !e.dead).length : 0;
    if (d.lastPop && pop - d.lastPop >= 4) {
      story85Note(2 + Math.min(6, pop - d.lastPop), 'rapid-growth');
      story85Cue('trade');
    }
    d.lastPop = pop;
  } catch (e) {}
}

function story85Poll() {
  if (!STORY85.ready || typeof running === 'undefined' || !running) return;
  story85RollStart();
  const d = story85Data();
  const day = typeof dayCount === 'number' ? dayCount : 1;
  if (d.lastDay !== day) {
    if (d.lastDay) story85OnNewDay();
    d.lastDay = day;
  }
  story85WatchGold();
  story85AdvanceAct();
  try {
    const wx = (typeof WX !== 'undefined' && WX && WX.kind) ? WX.kind : '';
    if (wx && wx !== d.lastWx) {
      d.lastWx = wx;
      if (wx === 'storm' || (WX.r && WX.r > 0.55)) story85Cue('storm');
    }
  } catch (e) {}
  try { if (typeof links85Tick === 'function') links85Tick(); } catch (e) {}
}

function story85BarkFor(e) {
  if (!e || !e.v) return null;
  const d = story85Data();
  const name = e.v.name || '';
  const day = typeof dayCount === 'number' ? dayCount : 1;
  if (d.lastBark[name] === day) return null;
  const barks = {
    'Willa Reed': ['Read that word again if you still carry it. Abandoned.', 'She knows this floor.', 'The blue on the shutter is mine.'],
    'Amara Vale': ['Bring something useful to the table.', 'We will remember who actually came.', 'Leave the extra place. You do not have to like why.'],
    'Kellan Fen': ['The count and the room should agree. They do not.', 'Twelve beds. They asked for thirteen bowls.'],
    'Mira Vale': ['A name written down can protect somebody. It can also tell the wrong man where to find them.', 'Clerk names are for paper. The others are not prizes.'],
    'Lina Fen': ['I can slow it. I cannot promise you what Samuel is hunting.', 'Cloth. Smoke. Sleep apart. Loneliness is a treatment.'],
    'Sela Reed': ['Some stones mark the fed, not the buried.', 'A hem that clears the ground is not decoration.'],
    'Soren Moss': ['I know the inland paths. I know which ones I will not show you.'],
    'Nessa Clay': ['I hear a great deal. That is not the same as telling you.'],
    'Toma Fen': ['If a bowl comes back from the woods with my father’s glaze, say so.'],
    'Ivo Reed': ['I knew people by their footsteps. I am less sure now.'],
    'Dara Wren': ['They wrote abandoned after they threw my brother in the water.'],
    'Oren Clay': ['The ledger says the ferry never returned. I was told to write that.'],
    'Tobin Moss': ['There is no loft. Tell the pacing.'],
    'Asha Wren': ['Do not teach them the last line.', 'If the woods sing back, stop.'],
    'Bram Vale': ['I tried to leave. The path brought me back to my own well.'],
    'Fray Tomás': ['A short sentence travels farther than a room full of names.', 'Let me set that down before we forget the kind version.'],
    'Gil': ['You still owe me.', 'Coin with a king’s face spends. It also talks.', 'Walk past. We are not friends here.', 'Nobody asked about Castile today. Keep it that way.', 'Willa looked at your purse longer than at your face.'],
    'Battista': ['Ships return for profit.', 'There is always a way off an island if you are carrying the right thing.'],
    'Inés': ['I did not come here to be a guest.', 'Land in a name I can keep.'],
    'Arkaitz': ['Pay me, I keep the wall.'],
    'Samuel': ['I was a child when we fled Toledo after the riots of 1449.', 'I can tend a wound. That is not the same as promising a cure.'],
    'Diego': ['If you hear a man speaking Castilian in the trees, you come and get me.']
  };
  let pool = barks[name];
  if (!pool) {
    if (d.tier === 'rumor' || d.tier === 'scout') pool = ['Is it true they ask after a stolen charter in the ports?', 'The Crown has ears in every harbor.'];
    else if (d.tier === 'party' || d.tier === 'expedition') pool = ['They will come with a drawing and a name that is not yours.', 'Hide the marked coin if you still have any.'];
    else return null;
  }
  if (d.informant && name === d.informant && d.notoriety >= 20 && Math.random() < 0.35) {
    pool = ['People write home. That is all I am saying.', 'A letter can travel faster than a ship you trust.'];
  }
  const line = pool[Math.floor(Math.random() * pool.length)];
  d.lastBark[name] = day;
  return line;
}

function story85HideLeave() {
  try {
    const b = document.getElementById('sceneExit69');
    if (b) b.style.display = 'none';
  } catch (e) {}
}

function story85InjectLaw() {
  const box = document.querySelector('#screen .panel');
  if (!box || box.querySelector('[data-spine85-law]')) return;
  const d = story85Data();
  const row = document.createElement('div');
  row.className = 'note';
  row.setAttribute('data-spine85-law', '1');
  row.innerHTML = '<b>The law of this island</b><p>Slavery is a law you set. The boat still comes. What happens on shore is yours.</p>';
  ['outlawed', 'regulated', 'open'].forEach(function (law) {
    const b = document.createElement('button');
    b.className = 'btn sm' + (d.slavery.law === law ? ' pri' : '');
    b.textContent = law[0].toUpperCase() + law.slice(1) + (d.slavery.law === law ? ' · current' : '');
    b.onclick = function () {
      d.slavery.law = law;
      story85Say('The law is spoken: slavery is ' + law + ' on this island.', 5500);
      story85Cue('tension', 8);
      story85Fx('chronicle');
    };
    row.appendChild(b);
  });
  box.insertBefore(row, box.firstChild);
}

{ 
  tick=HH.host("tick",tick,"tick#53");
HH.on("tick:filter",function(r){
    try { story85Poll(); } catch (e) {}
    return r;
  },{id:"tick@v101:20465",owner:"bea",order:20465,stage:"tick#53",direct:null});
}

{ 
  HH.on("startGame:before",function(newMode,cont){
    STORY85.ready = true;
    STORY85.data = null;
    story85Data();
    if (!cont) story85Cue('landfall', 24);
    },{id:"startGame@v101:20473",owner:"bea",order:-20473,stage:"startGame#37",direct:null});
}

{ const old = campaignEvent70;
  campaignEvent70 = function (kind, text, who, detail) {
    const r = old.apply(this, arguments);
    try {
      const musical = {
        supper: 'supper', supper78: 'supper', repair: 'repair', morning: 'morning',
        chapterComplete: 'hope', breach: 'raid', return: 'raid', tapping: 'count',
        kinLost: 'grief', chronicleChoice: 'tension'
      };
      if (musical[kind]) story85Cue(musical[kind]);
      if (kind === 'supper' || kind === 'supper78') story85Fx('supper');
      if (kind === 'chapterComplete') { story85Data().flags.firstLight = true; story85Cue('hope'); }
      if (kind === 'breach' || kind === 'kinLost') story85Data().flags.raidSeen = true;
    } catch (e) {}
    return r;
  };
}

{ const old = buyPerson72;
  buyPerson72 = function (id, paidBy, intent) {
    const d = story85Data();
    intent = intent || 'keep';
    if (d.slavery.law === 'outlawed' && intent !== 'free') {
      intent = 'free';
      story85Say('The law forbids keeping them. They step ashore free. The slaver is still paid.', 6000);
    }
    const r = old.call(this, id, paidBy, intent);
    if (r) {
      if (intent === 'free') { d.slavery.freed++; story85Note(3.5, 'buy-free'); }
      else { d.slavery.bought++; story85Note(12, 'buy-slave'); }
      story85Cue('tension', 10);
      try { story85Fx('parcel', typeof landing72 === 'function' ? landing72() : null); } catch (e) {}
    }
    return r;
  };
}

{ const old = spawnNewcomer;
  spawnNewcomer = function () {
    const r = old.apply(this, arguments);
    if (r) {
      story85Note(3.2, 'settler-arrival');
      story85Cue('trade');
      story85Data().flags.shipSighted = story85Data().flags.shipSighted || (typeof dayCount === 'number' && dayCount >= 360);
    }
    return r;
  };
}

{ const old = slaverDaily72;
  slaverDaily72 = function () {
    const before = (typeof society72 === 'function' && society72()) ? society72().slaver && society72().slaver.here : false;
    const r = old.apply(this, arguments);
    try {
      const S = society72();
      if (S && S.slaver && S.slaver.here && S.slaver.here === dayCount && !before) {
        story85Note(4.5, 'slaver-ship');
        story85Cue('tension', 10);
        story85Fx('return');
        story85Say('A slaver’s boat is at the landing. What you do here becomes a letter home.', 6000);
      }
    } catch (e) {}
    return r;
  };
}

{ const old = slaverPanel72;
  slaverPanel72 = function () {
    const r = old.apply(this, arguments);
    setTimeout(story85InjectLaw, 0);
    return r;
  };
}

{ const old = checkMilestones;
  checkMilestones = function () {
    const before = (typeof town !== 'undefined' && town) ? town.level : 0;
    const r = old.apply(this, arguments);
    try {
      if (town && town.level > before) {
        story85Note(2 + (town.level - before) * 2, 'town-level');
        story85Cue('trade');
        story85Data().lastLevel = town.level;
      }
    } catch (e) {}
    return r;
  };
}

{ const old = orderShipment67;
  orderShipment67 = function () {
    const r = old.apply(this, arguments);
    if (r) { story85Note(1.6, 'visible-trade'); story85Cue('trade'); }
    return r;
  };
}

{ const old = feedLiving71;
  feedLiving71 = function (eater, victim) {
    const r = old.apply(this, arguments);
    if (r) {
      story85Cue('grief');
      story85Fx('loss');
      story85Say('The act is kept out of sight. What it made of the living is not.', 6500);
      try {
        if (typeof bearers71 === 'function' && victim && typeof id71 === 'function' && !bearers71(id71(victim)).length) {
          /* gift moved or was lost; medical71 already applied the finite rule */
        }
      } catch (e) {}
    }
    return r;
  };
}

{ const old = beginPalePlayer71;
  beginPalePlayer71 = function () {
    const r = old.apply(this, arguments);
    if (r) { story85Cue('grief', 20); story85Say('Your hands lose their warmth. The voice at the treeline is your own.', 6500); }
    return r;
  };
}

{ const old = paleRaidNight;
  paleRaidNight = function () {
    const r = old.apply(this, arguments);
    return r;
  };
}

{ const old = bloom71;
  bloom71 = function () {
    const r = old.apply(this, arguments);
    const d = story85Data();
    if (r && !d.flags.bloom) {
      d.flags.bloom = true;
      story85Cue('bloom');
      story85Say('Bloom season. Cloth over the mouth. The air itself is a kind of hunger.', 6000);
    }
    return r;
  };
}

{ const old = openSleep65;
  openSleep65 = function () {
    story85Cue('sleep');
    return old.apply(this, arguments);
  };
}

{ const old = startSleep65;
  startSleep65 = function () {
    story85Cue('sleep');
    story85Say('The town will keep living. A dark door does not wait for you to wake.', 4500);
    return old.apply(this, arguments);
  };
}

{ const old = finishSleep65;
  finishSleep65 = function () {
    const r = old.apply(this, arguments);
    story85Cue('morning');
    story85Fx('morning');
    return r;
  };
}

{ const old = playStoryScene69;
  playStoryScene69 = function (q) {
    const r = old.apply(this, arguments);
    try {
      if (q && q.id && String(q.id).indexOf('spine85') === 0) setTimeout(story85HideLeave, 0);
      if (q && q.id && /chronicle/i.test(q.id)) story85Cue('tension', 12);
      if (q && q.id && /supper|table|hearth/i.test(q.id || '')) story85Cue('supper');
    } catch (e) {}
    return r;
  };
}

{ const old = talkTo;
  talkTo = function (e) {
    try {
      const line = story85BarkFor(e);
      if (line) {
        story85Say('“' + line + '”', 4200);
        const sad = /abandon|woods|brother|cure|warrant|king/i.test(line);
        story85Cue(sad ? 'night' : 'hearth', 8);
      }
    } catch (err) {}
    return old.apply(this, arguments);
  };
}

{ const old = setStoryMood69;
  setStoryMood69 = function (mood) {
    if (mood === 'hopeful') mood = 'choices';
    return old.call(this, mood);
  };
}

{ const old = storyPreferences69;
  storyPreferences69 = function () {
    const r = old.apply(this, arguments);
    try {
      document.querySelectorAll('[data-story-mood69="hopeful"],#storyMoodChoices69 button').forEach(function (b) {
        if ((b.dataset && b.dataset.storyMood69 === 'hopeful') || /A hopeful life/i.test(b.textContent || '')) b.remove();
      });
    } catch (e) {}
    return r;
  };
}

{ 
  HH.on("extSave:filter",function(data){
    try { data.story85 = JSON.parse(JSON.stringify(story85Data())); } catch (e) {}
    return data;
  },{id:"extSave@v101:20694",owner:"bea",order:20694,stage:"extSave#24",direct:null});
}
{ 
  HH.on("extLoad:filter",function(r,data){
    try {
      if (data && data.story85) STORY85.data = Object.assign(story85Data(), data.story85);
      if (STORY85.data && STORY85.data.act === undefined) STORY85.data.act = 'landfall';
    } catch (e) {}
    STORY85.ready = true;
    return r;
  },{id:"extLoad@v101:20701",owner:"bea",order:20701,stage:"extLoad#51",direct:null});
}
{ const old = extReset;
  extReset = function () {
    const r = old.apply(this, arguments);
    STORY85.data = null;
    return r;
  };
}

window.addEventListener('hh:cinematic', function (ev) {
  const d = (ev && ev.detail) || {};
  if (d.name === 'landfall' && d.phase === 'start') {
    story85Cue('landfall', 0);
    story85Say('The charter calls the island abandoned. It isn’t.', 7000);
  }
  if (d.name === 'landfall' && d.phase === 'end') {
    story85ClearCue();
    story85Cue('arrival', 16);
    story85Say('Fifteen people still live in the place the paper emptied.', 6000);
  }
  if (d.phase === 'end' && d.name !== 'landfall') story85ClearCue();
});

setTimeout(function () {
  try {
    if (window.HG) {
      window.HG.STORY85 = STORY85;
      window.HG.story85Data = story85Data;
      window.HG.story85Cue = story85Cue;
    }
  } catch (e) {}
}, 0);

