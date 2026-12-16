/* Dugout hull exclusion, damage/flooding/rebuilding, and useful fallen timber.
   Baked plant geometry supplies the same support profile that is drawn. */
(function(){
 const C=HH.canoe18,M=window.EsmaruCanoeMotion;if(!C||!M)return;
 const cost={log:8,rope:2},fixCost={log:1,rope:1};let floodMesh=null;
 const enough=c=>isCreative()||Object.entries(c).every(([k,n])=>have(k)>=n),pay=c=>{if(!isCreative())for(const[k,n]of Object.entries(c))takeItem(k,n);};
 C.damage=(amount)=>{const b=C.model();if(!b)return false;const ok=M.damage(b,amount);if(ok&&b.hp<35)toast('canoeLeak','The hull is leaking. Bail it out (Y), and patch it on the bank before it fills.',4500);return ok;};
 C.status=()=>{const b=C.model();return !b?'No canoe':b.status==='sunk'?'Canoe sunk':b.status==='sinking'?'Canoe sinking':Math.round(b.hp)+'% hull'+(b.flood>0?' · '+Math.round(b.flood*100)+'% flooded':'');};
 C.founder=()=>{const b=C.model();if(!C.occupied())return;HH.fishing18?.cancel();closePanel();C.release();P.inWater=true;P.onGround=false;P.headWater=waterAt(P.x,P.y+P.eye,P.z);P.vx=b.vx;P.vz=b.vz;toast('canoeLost','The canoe is going under. Swim to shore; a replacement is in the Build Book.',6000);saveGame(false);};
 function launch(){let found=null;for(let r=4;r<=11&&!found;r++)for(let k=0;k<20&&!found;k++){const a=P.yaw+k*Math.PI/10,x=P.x+Math.sin(a)*r,z=P.z+Math.cos(a)*r;for(const yaw of [P.yaw,P.yaw+Math.PI/2,a])if(C.floatable(x,z,yaw)){found={x,z,yaw,land:{x:P.x,y:P.y,z:P.z}};break;}}return found;}
 function build(){const b=C.model();if(b&&b.status!=='sunk'){toast('canoeBuild','Your canoe is still afloat. Repair it before making a replacement.',4000);return false;}const at=launch();if(!at){toast('canoeBuild','Stand beside a clear stretch of water long enough for the hull.',4500);return false;}if(!enough(cost)){toast('canoeBuild','A dugout needs 8 logs and 2 rope.',3500);return false;}if(ACT.cur||C.occupied())return false;const from={x:P.x,z:P.z};closePanel();startAct({name:'Hollowing and fitting a canoe',dur:18,work:'carpenter',tick(){if(Math.hypot(P.x-from.x,P.z-from.z)>1.3||!C.floatable(at.x,at.z,at.yaw)||!enough(cost))stopAct(false);},end(){if(C.model()&&C.model().status!=='sunk'||!enough(cost)||!C.floatable(at.x,at.z,at.yaw))return;pay(cost);C.install(at);saveGame(false);toast('canoeBuilt','The new canoe is afloat. Approach it to board.',4000);}});return true;}
 /* Jessie, 15 Dec: "I don't know what patch and bail does, it doesn't work". It was one button, only from the bank, that
    cost 2 logs and a rope even on a sound hull and changed nothing you could see; out on the water a leaking canoe
    could not be saved at all. Now they are two things, as they are on a real boat (docs/CANOE.md):
    - Bail: scoop the water out by hand, aboard or beside it, free. A bowl or gourd bails faster. Below about 20% hull it
      comes in faster than hands can throw it out: then only the shore saves you.
    - Patch the hull: drive tow (a rope picked apart) into the cracks and seal it with pine pitch boiled from a log's
      resinous heartwood (the Canary tea; how 15th-century calafates did it, with pez and estopa). Offered only when the
      hull is hurt. On the bank it makes the hull sound; afloat it is a stopgap that stops the leak (to 45%). */
 const bailer=()=>['bowl','gourd'].some(k=>{try{return have(k)>0;}catch(_){return false;}});
 C.bailRate=()=>bailer()?.12:.05;
 C.leakRate=()=>{const b=C.model();return b&&b.status==='afloat'&&b.hp<35?.015+(1-b.hp/35)*.065:0;};
 function bail(){const b=C.model();if(!b||b.status!=='afloat'||!(b.flood>0)||ACT.cur||!(C.occupied()||C.near()))return false;const aboard=C.occupied(),from={x:P.x,z:P.z},rate=C.bailRate();closePanel();
  if(C.leakRate()>=rate)toast('canoeBail','It comes in faster than you can throw it out. Make for the shore.',4200);
  startAct({name:bailer()?'Bailing with the bowl':'Bailing with your hands',dur:Math.max(2,Math.min(30,b.flood/Math.max(.01,rate-C.leakRate())+.5)),tick(dt){if(b!==C.model()||b.status!=='afloat'||(!aboard&&(Math.hypot(P.x-from.x,P.z-from.z)>1.3||!C.near()))||(aboard&&!C.occupied())){stopAct(false);return;}
   b.flood=Math.max(0,b.flood-rate*(dt||0));if(b.flood<=0)stopAct(true);},end(){if(b===C.model())toast('canoeBail',b.flood<=0?'The canoe is dry.':'You throw out what you can.',2600);}});return true;}
 function repair(){const b=C.model();if(!b||b.status!=='afloat'||!(C.near()||C.occupied())||ACT.cur)return false;if(b.hp>=100){toast('canoeRepair','The hull is sound. There is nothing to patch.',3000);return false;}if(!enough(fixCost)){toast('canoeRepair','Patching needs 1 log (for pitch) and 1 rope (for tow).',3500);return false;}const aboard=C.occupied(),from={x:P.x,z:P.z};closePanel();startAct({name:aboard?'Stopping the leak with tow and pitch':'Tipping it out and caulking the hull',dur:aboard?6:9,tick(){if(b!==C.model()||b.status!=='afloat'||!enough(fixCost)||(!aboard&&(Math.hypot(P.x-from.x,P.z-from.z)>1.3||!C.near()))||(aboard&&!C.occupied()))stopAct(false);},end(){if(b!==C.model()||b.status!=='afloat'||!enough(fixCost))return;pay(fixCost);b.hp=aboard?Math.max(b.hp,45):100;if(!aboard)b.flood=0;/* on the bank it is hauled up and tipped out to reach the seams */toast('canoeRepair',aboard?'The leak is stopped for now. Patch it properly on the bank.':'Tipped out, caulked with tow and pitch: the hull is sound and dry again.',3200);saveGame(false);}});return true;}
 C.bail=bail;C.repair=repair;
 const work=()=>{const b=C.model();if(!b||b.status!=='afloat')return '';return (b.flood>0?cx('Bail out the water · '+Math.round(b.flood*100)+'% · '+(bailer()?'with a bowl':'by hand'),bail):'')+(b.hp<100?cx('Patch the hull · '+Math.round(b.hp)+'% · 1 log, 1 rope'+(C.occupied()?' (stopgap)':''),repair):'');};
 /* Jessie, 15 Dec: "I can get in, but I can't get the stuff out". Y beside the canoe opens this panel, so the landing's cargo
    and camp (First Light and the Dark Path) must be reachable from it, as they were from the original canoe panel (052). */
 // Lead with the work at hand. A leaking hull still gets the warning first.
 function canoePanel(){
  const boat=C.model(), afloat=boat?.status==='afloat', aboard=C.occupied();
  const shore=afloat&&!aboard&&HH.shore18?.active()?HH.shore18:null;
  const st=shore?.state(), cargo=st&&!st.unloaded?st.cargo:null;
  let text='A sound hull stays dry. Below 35% hull it takes water, then sinks. Hard impacts and weapon blows damage the wood.';
  if(cargo&&boat.hp>=35&&!boat.flood){
   text=cargo.bread&&cargo.log?'Bread first, then timber. If you step away, the crew keeps what you’ve landed.':
    cargo.log?'The bread is ashore. One last load of timber for the windbreak.':'Bring the last of the supplies ashore.';
  }
  let html='<p>'+C.status()+'. '+text+'</p>';
  if(!afloat)html+=cx('Build a replacement',()=>{closePanel();bbOpen113('work');BB113.sel='t:canoe';bbOpen113('work');});
  else{
   if(cargo)html+=cx('Unload the canoe supplies'+(cargo.log&&!cargo.bread?' · timber left':''),shore.unload);
   html+=aboard?work()+cx('Step onto a nearby bank',C.leave):cx('Board the canoe',C.board)+work();
   html+=cx('Fishing gear and methods',()=>HH.fishing18?.panel());
   if(!aboard&&STORY1.readyRoad())html+=cx('Remember the ford',STORY1.remember);
   if(shore)html+=cx('The shore camp and supplies',shore.board);
  }
  return html+cx('Open the Build Book',()=>{closePanel();bbOpen113('work');});
 }
 C.details=()=>cmxRender('The canoe',canoePanel,closePanel);
 const sections=bbSections113;bbSections113=function(tab){const r=sections.apply(this,arguments);if(tab==='work')r.push({title:'Boats',items:[{key:'t:canoe',tool:{k:'canoe',n:'Dugout canoe',d:'Hollow and fit a new canoe beside clear water. Replaces a sunk hull. Needs 8 logs and 2 rope.'}}]});return r;};
 const costs=bbCostOf113;bbCostOf113=function(it){return it?.key==='t:canoe'?cost:costs.apply(this,arguments);};
 const detail=bbDetail113;bbDetail113=function(it){if(it?.key!=='t:canoe')return detail.apply(this,arguments);return '<div class="bbDet"><h2>Dugout canoe</h2><p>'+it.tool.d+'</p><p>Fallen trunks can be cut for timber. Only completed work consumes materials.</p><div class="bbCs">'+bbCostRow113(cost)+'</div><button class="bbGo" data-bbgo="1">Build beside the water</button></div>';};
 const go=bbGo113;bbGo113=function(it){if(it?.key==='t:canoe')return build();return go.apply(this,arguments);};
 HH.on('tick:after',dt=>{if(!running||paused||inMenu||bmOn||IN.on)return;const b=C.model();if(!b||C.occupied())return;M.step(b,dt,{throttle:0,steer:0},{surface:C.surface,canFloat:C.floatable,bed:(x,z)=>groundY(Math.floor(x),Math.floor(z))+1});},{id:'canoeTimber:unoccupied',owner:'codex',order:190000});
 const resolve=cbResolve;cbResolve=function(sw){const b=C.model();if(b?.status==='afloat'&&!C.occupied()&&!cbTarget(sw.reach)){const d=lookDir(),cs=Math.cos(b.yaw),sn=Math.sin(b.yaw);for(let t=.1;t<=sw.reach;t+=.1){const dx=P.x+d[0]*t-b.x,dz=P.z+d[2]*t-b.z,x=dx*cs-dz*sn,z=dx*sn+dz*cs,y=P.y+P.eye+d[1]*t-b.y;if(Math.abs(z)<3.65&&Math.abs(x)<.68&&y>-.3&&y<.35){C.damage(sw.w?(sw.heavy?28:16):2);return;}}}return resolve.apply(this,arguments);};
 C.waterBegin=pr=>{const b=C.model(),on=!!b&&b.status==='afloat'||!!b&&b.status==='sinking'&&b.y>C.surface(b.x,b.z,b.time)-.45;gl.uniform1f(pr.u.uCanoeDry,on?1:0);if(on)gl.uniform4f(pr.u.uCanoeHull,b.x,b.z,Math.cos(b.yaw),Math.sin(b.yaw));};
 C.waterEnd=(pr,draw)=>{gl.uniform1f(pr.u.uCanoeDry,0);const b=C.model();if(!b||b.status!=='afloat'||b.flood<=.002)return;const V=[],I=[],uv=tileUV(T.water),cs=Math.cos(b.yaw),sn=Math.sin(b.yaw),y=b.y-.24+b.flood*.24-(typeof tideOff1125==='function'?tideOff1125():0);for(let j=0;j<=28;j++){const u=.04+.92*j/28,z=3.7-7.4*u,w=Math.max(.0,.68*Math.pow(Math.sin(Math.PI*u),.48)-.072);for(const side of [-1,1]){const x=side*w;V.push(b.x+x*cs+z*sn,y,b.z-x*sn+z*cs,(uv[0]+uv[2])/2,(uv[1]+uv[3])/2,1,0,1);}if(j){const a=(j-1)*2;I.push(a,a+2,a+1,a+1,a+2,a+3);}}floodMesh=upload(floodMesh,V,I);const cull=gl.isEnabled(gl.CULL_FACE);gl.disable(gl.CULL_FACE);draw(floodMesh);if(cull)gl.enable(gl.CULL_FACE);};
 Object.assign(C,{build,repair,launch,cost});
})();
const FALLEN_TIMBER=(()=>{
 const api={err:null,grid:new Map(),logs:[],key:'',actor:null};
 const records=()=>CAMP70.fallenTimber1||=( {} ),id=t=>Math.round(t.x*100)+':'+Math.round(t.z*100),bucket=(x,z)=>Math.floor(x/8)+','+Math.floor(z/8);
 function geometry(t,d){const sx=d.sx,sy=d.sy,sz=d.sz;return{id:id(t),tree:t,length:5.5*sx,nodes:[[t.x,t.y+.28*sy,t.z,.34*sy,.34*sz],[t.x+3.2*sx,t.y+.24*sy,t.z+.08*sz,.2*sy,.2*sz],[t.x+5.5*sx,t.y+.18*sy,t.z+.12*sz,.08*sy,.08*sz]]};}
 function invalidate(){api.key='';}
 function ensure(){if(IN.on||TC112.vis?.era==='now')return;const key=SEED+':'+worldVer+':'+dayCount+':'+PL.ecoDay+':'+treeCanopies.length;if(api.key===key||api.key&&performance.now()<(api.until||0))return;api.until=performance.now()+500;api.key=key;api.grid.clear();api.logs=[];
  for(const tr of treeCanopies){if(records()[id(tr)]?.cut)continue;const sp=spOf(tr),k=sp==='palm119'?'palm':sp==='sabina119'?'sabina':sp,body=plLook(k,tr.x,tr.z);if(body?.st.phase!=='fallen')continue;const d=plHouseClamp(tr.x,tr.z,body),g=geometry(tr,{sx:Math.max(.4,d.h/5.5),sy:Math.max(.25,d.rad/.3),sz:Math.max(.25,d.rad/.3)});api.logs.push(g);for(let x=Math.floor((g.nodes[0][0]-1)/8);x<=Math.floor((g.nodes[2][0]+1)/8);x++)for(let z=Math.floor((tr.z-2)/8);z<=Math.floor((tr.z+2)/8);z++){const k=x+','+z;(api.grid.get(k)||api.grid.set(k,[]).get(k)).push(g);}}
  if(window.__HH_TEST&&api.fixtures)for(const g of api.fixtures){api.logs.push(g);for(let x=Math.floor((g.nodes[0][0]-1)/8);x<=Math.floor((g.nodes[2][0]+1)/8);x++)for(let z=Math.floor((g.nodes[0][2]-2)/8);z<=Math.floor((g.nodes[2][2]+2)/8);z++){const k=x+','+z;(api.grid.get(k)||api.grid.set(k,[]).get(k)).push(g);}}
 }
 function sample(g,x,z,hw=0){for(let i=0;i<2;i++){const a=g.nodes[i],b=g.nodes[i+1],u=(x-a[0])/(b[0]-a[0]);if(u<0||u>1)continue;const cy=a[1]+(b[1]-a[1])*u,cz=a[2]+(b[2]-a[2])*u,ry=a[3]+(b[3]-a[3])*u,rz=a[4]+(b[4]-a[4])*u,off=Math.max(0,Math.abs(z-cz)-Math.min(.12,hw*.35));if(off>rz)return null;return{top:cy+ry*Math.sqrt(Math.max(0,1-off*off/(rz*rz))),bottom:cy-ry,g,x,z:cz};}return null;}
 function at(x,z,hw=0){ensure();if(IN.on||TC112.vis?.era==='now')return null;let best=null;for(const g of api.grid.get(bucket(x,z))||[]){if(records()[g.id]?.cut)continue;const q=sample(g,x,z,hw);if(q&&(!best||q.top>best.top))best=q;}return best;}
 function nearest(){ensure();let best=null,dist=2.8;for(const g of api.logs){if(records()[g.id]?.cut)continue;const x=Math.max(g.nodes[0][0],Math.min(g.nodes[2][0],P.x)),q=sample(g,x,P.z,3);const u=(x-g.nodes[0][0])/g.length,z=g.nodes[0][2]+(g.nodes[2][2]-g.nodes[0][2])*u,y=g.nodes[0][1]+(g.nodes[2][1]-g.nodes[0][1])*u,d=Math.hypot(P.x-x,P.z-z);if(d<dist&&Math.abs(P.y-y)<2){dist=d;best={g,x,z,y:q?.top??y+.15};}}return best;}
 const dress=plDressTree;plDressTree=function(tr){const r=dress.apply(this,arguments);if(records()[id(tr)]?.cut){tr._phase='gone';PL.dress=null;return'gone';}return r;};
 const support=terrainSupport111;terrainSupport111=function(x,z,hw){const base=support.apply(this,arguments),q=at(x,z,hw);if(!q||api.actor&&api.actor.y<q.top-.65)return base;return base===null?q.top:Math.max(base,q.top);};HH.traversal.support=terrainSupport111;
 const blocked=bodyBlocked111;bodyBlocked111=function(x,y,z,hw,h,smooth){const q=at(x,z,hw);if(q&&y+h>q.bottom+.04&&y<q.top-.14)return true;return blocked.apply(this,arguments);};
 const move=moveBody;moveBody=function(e,dx,dy,dz,hw,h){const prev=api.actor;api.actor=e;try{const q=at(e.x+dx,e.z+dz,hw);if(q&&e.onGround&&dy<=0&&q.top-e.y>0&&q.top-e.y<.62&&!blocked(e.x+dx,q.top+.002,e.z+dz,hw,h,true))e.y=q.top+.001;const oldWater=e.inWater,here=at(e.x,e.z,hw);if(here&&Math.abs(e.y-here.top)<.15)e.inWater=false;const r=move.apply(this,arguments);if(oldWater&&!e.onGround)e.inWater=oldWater;return r;}finally{api.actor=prev;}};
 const water=waterAt;waterAt=function(x,y,z){if(P.onGround&&Math.abs(x-P.x)<.35&&Math.abs(z-P.z)<.35){const q=at(P.x,P.z,.25);if(q&&Math.abs(P.y-q.top)<.16&&y>=q.top-.1)return false;}return water.apply(this,arguments);};
 function cut(n=nearest()){if(!n||ACT.cur||records()[n.g.id]?.cut)return false;const tool=held();if(tool?.tool?.type!=='axe'&&cbWeapon()?.tool?.type!=='axe'){toast('fallenAxe','Use an axe to cut the fallen trunk into timber.',3500);return false;}const start={x:P.x,z:P.z},hp=P.hp;startAct({name:'Cutting fallen timber',dur:7,work:'wood',tick(){if(P.hp<hp||Math.hypot(P.x-start.x,P.z-start.z)>1||records()[n.g.id]?.cut)stopAct(false);},end(){if(records()[n.g.id]?.cut)return;records()[n.g.id]={cut:true};const count=Math.max(2,Math.min(8,Math.ceil(n.g.length/2)));giveItem('log',count);invalidate();saveGame(false);toast('fallenCut',count+' logs collected. The trunk no longer supports a crossing.',4000);}});return true;}
 const seat=sit129FindSeat;sit129FindSeat=function(){const n=ACT.cur?.fallenRest;if(n)return{kind:'fallen log',top:n.y-P.y,back:false,x:n.x,z:n.z,yaw:P.yaw};return seat.apply(this,arguments);};
 function rest(n){if(ACT.cur)return false;startAct({name:'Resting on fallen timber',dur:60,sit:true,fallenRest:n,fill:{energy:.35,stam:2},tick(){if(Math.hypot(P.x-n.x,P.z-n.z)>2.8)stopAct(false);}});return true;}
 HH.on('actionsFor:filter',a=>{if(!Array.isArray(a)||IN.on||bmOn||HH.canoe18.occupied())return a;const n=nearest();if(n){a.push({n:'Cut fallen trunk into timber · removes this crossing',fn:()=>cut(n)});a.push({n:'Rest on the fallen log',fn:()=>rest(n)});}return a;},{id:'fallenTimber:actions',owner:'codex',order:220003});
 HH.on('extSave:filter',d=>{d.fallenTimber1=copy69(records());return d;},{id:'fallenTimber:save',owner:'codex',order:220003});HH.on('extLoad:after',d=>{CAMP70.fallenTimber1=d?.fallenTimber1||{};invalidate();},{id:'fallenTimber:load',owner:'codex',order:220003});HH.on('extReset:after',()=>{CAMP70.fallenTimber1={};invalidate();},{id:'fallenTimber:reset',owner:'codex',order:220003});
 Object.assign(api,{geometry,at,nearest,sample,cut,rest,invalidate,ensure});return api;
})();
/* 15 Dec 2026, playtest: beside the canoe its tip (hull and "Y Canoe") sat on the quest guide pill at the bottom centre and
   both were unreadable. While the guide shows, the tip stands just above it. */
/* It stands above whatever else is stacked there (the quest guide, the action prompt such as "Bleed dragon's blood"),
   measured a few times a second only while it shows. */
setInterval(()=>{try{const h=document.getElementById('canoe18hud');if(!h||h.style.display==='none')return;let top=innerHeight;
  for(const id of ['qg837','pr70','ctx']){const e=document.getElementById(id);if(!e)continue;const r=e.getBoundingClientRect();if(!r.width||!r.height||r.top<innerHeight*.55||r.right<innerWidth*.3||r.left>innerWidth*.7)continue;const cs=getComputedStyle(e);if(cs.visibility==='hidden'||+cs.opacity===0)continue;top=Math.min(top,r.top);}
  const b=top<innerHeight?Math.round(innerHeight-top+8)+'px':'';if(h.style.getPropertyValue('bottom')!==b||h.style.getPropertyPriority('bottom')!==(b?'important':'')){if(b)h.style.setProperty('bottom',b,'important');else h.style.setProperty('bottom','max(12px, env(safe-area-inset-bottom))');}}catch(_){}},250);
