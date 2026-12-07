/* ===================== LANDSCAPING IN TOWN VIEW (Cities: Skylines style) ===================== */
/* Terrain: Shift (raise or lower), Soften, Slope, Level, with height contour lines over the land.
   Trees: plant one, paint a forest, or clear trees for logs. Water: fill a hollow to make a pond, or drain it.
   The terrain brushes reuse the earthworks rules from the Land tool, so costs and the Noble City unlock match. */
const LSC={tab:'terrain',tool:'shift',dir:1,hold:false,t:0,last:null,pine:false};
const landLocked=()=>!isCreative()&&town.level<5;
function withTarget(c,fn){const save=tgt,was=terrainEdit.on;tgt={x:c[0],z:c[1],y:groundY(c[0],c[1]),nx:0,ny:1,nz:0,none:false};terrainEdit.on=true;try{return fn()}finally{tgt=save;terrainEdit.on=was;terrainPanelSync()}}
function landStroke(c){if(!c)return;if(LSC.tab==='terrain'){if(landLocked()){toast('landlocked','Earthworks unlock at Noble City (40 villagers). Trees and ponds are open to everyone.',3000);return}
    terrainEdit.tool=LSC.tool;terrainEdit.dir=LSC.dir;const ok=withTarget(c,()=>terrainStroke());if(ok){ovDirty=true;town.anaVer=-1}return}
  if(LSC.tab==='trees'){if(LSC.tool==='one')plantOne(c[0],c[1],LSC.pine);else if(LSC.tool==='forest')forestBrush(c);else clearTrees(c);ovDirty=true;return}
  if(LSC.tab==='water'){if(LSC.tool==='fill')fillPond(c);else drainWater(c);ovDirty=true}}
/* ---------- trees ---------- */
function treeSpot(x,z){if(x<3||z<3||x>=SX-3||z>=SZ-3)return-1;const i=x+z*SX;if(roadG[i]||roadT[i]||lotAt[i])return-1;if(zone[i]&&zone[i]!==5&&zone[i]!==2)return-1;const g=groundY(x,z);if(g<SEA+1)return-1;const top=world[IDX(x,g,z)];if(top!==GRASS&&top!==DIRT)return-1;
  for(let y=g+1;y<=g+8;y++){const b=world[IDX(x,y,z)];if(b&&!B[b].bush)return-1}if(pcell.has(IDX(x,g+1,z)))return-1;for(const t of treeCanopies)if(Math.abs(t.x-.5-x)<2.5&&Math.abs(t.z-.5-z)<2.5)return-1;return g}
function plantOne(x,z,pine){const g=treeSpot(x,z);if(g<0)return false;if(!isCreative()){if(town.coin<2){toast('coin','Planting costs 2 coins a tree.',1800);return false}town.coin-=2}
  if(world[IDX(x,g,z)]===DIRT)setBlock(x,g,z,GRASS);const th=pine?6+((hash3(x,z,6,SEED)*4)|0):4+((hash3(x,z,6,SEED)*3)|0);const tr={x:x+.5,y:g,z:z+.5,h:th,pine:!!pine,seed:hash3(x,z,7,SEED),planted:true};treeCanopies.push(tr);writeTreeBlocks(tr);town.trees=town.trees||[];town.trees.push([x,z]);sfx.place();return true}
function forestBrush(c){const r=terrainEdit.radius+1;let n=0;for(let k=0;k<6;k++){const a=Math.random()*6.283,d=Math.sqrt(Math.random())*r;const x=Math.round(c[0]+Math.cos(a)*d),z=Math.round(c[1]+Math.sin(a)*d);if(plantOne(x,z,LSC.pine?Math.random()<.85:Math.random()<.25))n++}return n}
function clearTrees(c){const r=terrainEdit.radius+.5;let logs=0,n=0;
  for(let i=treeCanopies.length-1;i>=0;i--){const tr=treeCanopies[i];if(Math.hypot(tr.x-c[0]-.5,tr.z-c[1]-.5)>r)continue;const tx=Math.floor(tr.x),tz=Math.floor(tr.z);
    for(let y=Math.max(1,tr.y-1);y<=Math.min(SY-1,tr.y+tr.h+4);y++)for(let z=tz-3;z<=tz+3;z++)for(let x=tx-3;x<=tx+3;x++){if(!inB(x,y,z))continue;const b=get(x,y,z);if(b===LOG&&x===tx&&z===tz){logs++;setBlock(x,y,z,AIR)}else if(b===LEAVES||(b===LOG&&Math.abs(x-tx)+Math.abs(z-tz)<=1))setBlock(x,y,z,AIR)}
    treeCanopies.splice(i,1);n++;if(town.trees){const j=town.trees.findIndex(t=>t[0]===tx&&t[1]===tz);if(j>=0)town.trees.splice(j,1)}}
  if(logs)stockAdd('log',logs);if(n){sfx.brk(LOG);toast('logging','Felled '+n+' tree'+(n>1?'s':'')+'. '+logs+' logs went to the stockpile.',1800)}return n}
/* ---------- water ---------- */
function fillPond(c){const x0=c[0],z0=c[1];const g0=groundY(x0,z0);if(g0<0)return;let L=g0+1;
  // find the spill height: raise the level until the basin would leak, at most 4 blocks up
  let best=null;for(let lv=g0+2;lv<=g0+5;lv++){const cells=[],seen=new Set([x0+z0*SX]),q=[[x0,z0]];let leak=false;
    while(q.length){const[x,z]=q.pop();cells.push([x,z]);if(cells.length>260){leak=true;break}for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Z=z+dz,i=X+Z*SX;if(X<2||Z<2||X>=SX-2||Z>=SZ-2){leak=true;break}if(seen.has(i))continue;const g=groundY(X,Z);if(g<=lv-2){seen.add(i);q.push([X,Z])}}if(leak)break}
    if(leak)break;best={lv,cells}}
  if(!best){toast('pond','Water would run away here. Dig a hollow with the Lower brush first, then fill it.',3200);return}
  let n=0;for(const[x,z]of best.cells){const g=groundY(x,z);if(lotAt[x+z*SX]||roadG[x+z*SX])continue;for(let y=g+1;y<best.lv;y++){if(!get(x,y,z)){setBlock(x,y,z,WATER);n++}}}
  if(n){sfx.place();rescanSpecial&&rescanSpecial();computeLandValue();toast('pond','Filled a pond of '+best.cells.length+' tiles. Water raises land value nearby.',2500)}}
function drainWater(c){const r=terrainEdit.radius;let n=0;for(let z=c[1]-r;z<=c[1]+r;z++)for(let x=c[0]-r;x<=c[0]+r;x++){if(Math.hypot(x-c[0],z-c[1])>r||!inB(x,0,z))continue;for(let y=SEA+1;y<SY;y++)if(get(x,y,z)===WATER){setBlock(x,y,z,AIR);n++}}if(n){sfx.brk(DIRT);computeLandValue()}else toast('drain','Only ponds above the sea can be drained.',1800)}
/* ---------- pointer ---------- */
function landDown(c){if(!c)return;LSC.last=c;if(LSC.tab==='terrain'&&(LSC.tool==='slope'||LSC.tool==='level')){bm.op={land:true,once:true};return}landStroke(c);bm.op={land:true};LSC.t=.18}
function landMove(c){LSC.last=c}
function landUp(){const op=bm.op;bm.op=null;if(op&&op.once&&LSC.last)landStroke(LSC.last);LSC.last=null}
function landTick(dt){if(!(bmOn&&bm.tool==='land'&&bm.op&&bm.op.land&&!bm.op.once&&LSC.last))return;LSC.t-=dt;if(LSC.t>0)return;LSC.t=LSC.tab==='terrain'?.22:.12;if(LSC.tab==='trees'&&LSC.tool==='one')return;if(LSC.tab==='water'&&LSC.tool==='fill')return;landStroke(LSC.last)}
/* ---------- drawing: brush circle and contour lines ---------- */
function drawLandTool(a){if(!(bmOn&&bm.tool==='land'))return;const c=LSC.last||bm.hover;if(!c)return;const r=(LSC.tab==='trees'&&LSC.tool==='one')?.6:LSC.tab==='water'&&LSC.tool==='fill'?.9:terrainEdit.radius+.5;
  const y=surfAt(c[0]+.5,c[1]+.5)+.25;const col=LSC.tab==='terrain'?(LSC.dir>0||LSC.tool!=='shift'?[.35,.75,1,.55]:[1,.6,.35,.55]):LSC.tab==='trees'?(LSC.tool==='clear'?[1,.5,.4,.55]:[.45,.95,.45,.55]):[.3,.6,1,.6];
  ringQ(a,c[0]+.5,y,c[1]+.5,r,col,.12);discQ(a,c[0]+.5,y,c[1]+.5,.18,col);
  if(LSC.tab==='terrain'&&LSC.tool==='slope'&&terrainEdit.slopeStart){const s=terrainEdit.slopeStart;const ys=surfAt(s.x+.5,s.z+.5)+.25;ringQ(a,s.x+.5,ys,s.z+.5,.7,col,.12);
    const dx=c[0]-s.x,dz=c[1]-s.z,L=Math.hypot(dx,dz)||1;const nx=-dz/L*.08,nz=dx/L*.08;a.push(s.x+.5+nx,ys,s.z+.5+nz,...col,c[0]+.5+nx,y,c[1]+.5+nz,...col,c[0]+.5-nx,y,c[1]+.5-nz,...col,s.x+.5+nx,ys,s.z+.5+nz,...col,c[0]+.5-nx,y,c[1]+.5-nz,...col,s.x+.5-nx,ys,s.z+.5-nz,...col)}}
function drawContours(a){if(!(bmOn&&bm.tool==='land'))return;const line=(x0,y0,z0,x1,y1,z1,col)=>{const w=.05;const dx=x1-x0,dz=z1-z0,L=Math.hypot(dx,dz)||1;const nx=-dz/L*w,nz=dx/L*w;a.push(x0+nx,y0,z0+nz,...col,x1+nx,y1,z1+nz,...col,x1-nx,y1,z1-nz,...col,x0+nx,y0,z0+nz,...col,x1-nx,y1,z1-nz,...col,x0-nx,y0,z0-nz,...col)};
  for(let z=1;z<SZ-2;z++)for(let x=1;x<SX-2;x++){const h=terrainHeights[x+z*SX];if(h<SEA)continue;
    for(const[dx,dz]of[[1,0],[0,1]]){const h2=terrainHeights[x+dx+(z+dz)*SX];if(h2===h||h2<SEA)continue;const hi=Math.max(h,h2);const major=hi%4===0;const col=major?[1,1,1,.55]:[1,1,1,.28];
      if(dx){const y0=naturalCornerY(x+1,z,hi+1)+.05,y1=naturalCornerY(x+1,z+1,hi+1)+.05;line(x+1,y0,z,x+1,y1,z+1,col)}else{const y0=naturalCornerY(x,z+1,hi+1)+.05,y1=naturalCornerY(x+1,z+1,hi+1)+.05;line(x,y0,z+1,x+1,y1,z+1,col)}}}}
/* ---------- the palette ---------- */
const LAND_TOOLS={terrain:[['shift','Shift','li-shift'],['soften','Soften','li-soft'],['slope','Slope','li-slope'],['level','Level','li-level']],trees:[['one','Plant tree','li-tree'],['forest','Forest brush','li-forest'],['clear','Clear trees','li-axe']],water:[['fill','Fill pond','li-pond'],['drain','Drain','li-drain']]};
function renderLandOpts(row){const r=row();for(const[k,l]of[['terrain','Terrain'],['trees','Trees'],['water','Water']])r.appendChild(chip(l,LSC.tab===k,()=>{LSC.tab=k;LSC.tool=LAND_TOOLS[k][0][0];terrainEdit.slopeStart=null;landHint();renderOpts()}));
  for(const[k,l,ic]of LAND_TOOLS[LSC.tab])r.appendChild(chip(`<i class="licon ${ic}"></i>`+l,LSC.tool===k,()=>{LSC.tool=k;terrainEdit.slopeStart=null;if(k==='level')terrainEdit.targetHeight=null;landHint();renderOpts()}));
  const r2=row();
  if(LSC.tab==='terrain'&&LSC.tool==='shift'){r2.appendChild(chip('Raise',LSC.dir>0,()=>{LSC.dir=1;renderOpts()}));r2.appendChild(chip('Lower',LSC.dir<0,()=>{LSC.dir=-1;renderOpts()}))}
  if(LSC.tab==='trees'&&LSC.tool!=='clear'){r2.appendChild(chip('Oak',!LSC.pine,()=>{LSC.pine=false;renderOpts()}));r2.appendChild(chip('Pine',LSC.pine,()=>{LSC.pine=true;renderOpts()}))}
  if(!(LSC.tab==='trees'&&LSC.tool==='one')&&!(LSC.tab==='water'&&LSC.tool==='fill'))for(const[n,l]of[[2,'Small'],[3,'Medium'],[5,'Large']])r2.appendChild(chip(l,terrainEdit.radius===n,()=>{terrainEdit.radius=n;renderOpts()}));
  if(LSC.tab==='terrain'){for(const[n,l]of[[1,'Gentle'],[2,'Normal'],[4,'Strong']])r2.appendChild(chip(l,terrainEdit.strength===n,()=>{terrainEdit.strength=n;renderOpts()}));r2.appendChild(chip('Undo stroke',false,()=>{undoTerrain();ovDirty=true}))}}
function landHint(){const H={shift:'Drag over the land to '+(LSC.dir>0?'raise':'lower')+' it.',soften:'Drag to smooth bumps and cliffs.',slope:'Tap the top of the slope, then tap the bottom.',level:'Tap a spot to sample its height, then drag to flatten land to it.',one:'Press A to plant a tree. 2 coins each.',forest:'Hold A and steer to paint a forest. 2 coins a tree.',clear:'Hold A and steer to fell trees. The logs go to the stockpile.',fill:'Aim inside a hollow and press A to fill it with water.',drain:'Hold A and steer over a pond to drain it.'};
  setInfo((H[LSC.tool]||'')+(LSC.tab==='terrain'&&landLocked()?' Earthworks unlock at Noble City.':LSC.tab==='terrain'&&!isCreative()?' Each stroke costs coin, cobble and logs.':''),true)}

/* ===================== THE MEDIEVAL YEAR ===================== */
/* Built from how real medieval villages lived: the year began at Lady Day, work followed the Labours of the Months,
   harvest came in August with a tithe of one sheaf in ten, rents were due at Michaelmas, the hungry month was July,
   winter meant stored grain and firewood, and roughly a third of the year was holy days and feasts.
   A market needed a royal charter (a weekly market day and an annual fair), and the law was kept by neighbours:
   a witness raised the hue and cry and everyone had to join the chase. */
const YEAR=32;
const dayOfYear=()=>((Math.max(1,dayCount)-1)%YEAR);
const yearNo=()=>Math.floor((Math.max(1,dayCount)-1)/YEAR)+1;
const SEASONS=['Spring','Summer','Autumn','Winter'];
const seasonNow=()=>Math.floor(dayOfYear()/8);
const LABOURS=[[0,2,'March','Lady Day. The year begins. Plough the fallow field.'],[3,5,'April','Sow barley, oats, peas and beans.'],[6,7,'May','Harrow the fields and scare off the birds.'],
 [8,10,'June','Haymaking and sheep shearing.'],[11,13,'July','Weeding. The hungry month: last year\'s grain runs low.'],[14,17,'August','Harvest. Reap the wheat and rye, then barley and oats.'],
 [18,20,'September','Threshing and storing the grain. Rents are due at Michaelmas.'],[21,23,'October','Plough again and sow the winter wheat.'],[24,26,'November','Martinmas. Salt the pork and gather firewood.'],
 [27,29,'December','The Twelve Days of Christmas.'],[30,31,'January','Mend tools by the fire. Lambing begins.']];
const FEASTS={4:{n:'Easter',d:'The great spring feast. Church bells, eggs and a day of rest.'},7:{n:'Whitsun',d:'May games, dancing and church ales.'},10:{n:'Midsummer',d:'St John\'s Eve. Bonfires burn all night.'},
 14:{n:'Lammas',d:'Loaf mass. The first bread of the harvest is blessed.'},19:{n:'Michaelmas',d:'Rents and dues are paid. Roast goose for supper.'},23:{n:'All Hallows',d:'Candles for the dead and soul cakes for the children.'},
 27:{n:'Christmas',d:'The Twelve Days begin. Yule logs, feasting and no work.'},28:{n:'Christmastide',d:'Feasting and gifts.'},29:{n:'Twelfth Night',d:'The last night of Christmas. Wassail!'},30:{n:'Plough Monday',d:'Back to the fields. Ploughboys drag a decorated plough through the village.'}};
const REST_DAYS=new Set([4,7,10,14,19,23,27,28,29]);
const labourOf=d=>LABOURS.find(l=>d>=l[0]&&d<=l[1])||LABOURS[0];
const feastToday=()=>FEASTS[dayOfYear()]||null;
const holyDay=()=>REST_DAYS.has(dayOfYear());
const hasCharter=()=>town.level>=3;
const marketDay=()=>hasCharter()&&dayOfYear()%4===2&&!holyDay();
const fairDay=()=>town.level>=4&&town.connected&&(dayOfYear()===15||dayOfYear()===16);
const harvestTime=()=>{const d=dayOfYear();return d>=14&&d<=20};
const firewoodSeason=()=>{const d=dayOfYear();return d>=24||d<=1};
/* ---------- farming follows the seasons ---------- */
function growthMul(){const s=seasonNow();return[1,1.35,.8,0][s]}
function harvestMul(){let m=harvestTime()?1.5:1;if(polOn('rotation'))m*=1.25;return m}
const fallowCell=i=>{const[x,y,z]=idxXYZ(i);return((x>>2)+(z>>2)+yearNo())%3===0};
/* ---------- the calendar ticks ---------- */
const cal={lastDay:0,lastHr:-1,cold:false,hungry:false,charterSaid:false};
function calTick(dt){if(!running||!town.hall)return;
  if(cal.lastDay!==dayCount){const first=!cal.lastDay;cal.lastDay=dayCount;if(!first)calNewDay()}
  const hr=gameHour();if(cal.lastHr>=0){
    if(cal.lastHr<8&&hr>=8){if(marketDay())toast('market','Market day! Traders come in from the country. Shops earn more this afternoon.',4500);if(fairDay())toast('fair','The Lammas Fair is on! Visitors, minstrels and trade from far away.',5000)}
    const cb=polOn('curfew')?19:20;if(cal.lastHr<cb&&hr>=cb){sfx.chime();toast('curfew','The curfew bell rings. Fires are covered and folk head home.',3500)}}
  cal.lastHr=hr}
function calNewDay(){const d=dayOfYear();const f=FEASTS[d];const V=villagers();
  if(hasCharter()&&!cal.charterSaid&&!town.charter){town.charter=true;cal.charterSaid=true;crier('By royal charter, '+town.name+' may hold a market every fourth day and keep the tolls.');toast('charter','The Crown grants a market charter! Every fourth day is market day.',6000)}
  if(f){crier(f.n+'. '+f.d);toast('feast',f.n+': '+f.d+' See Neighbours and gatherings for the actual gathering.',5500)}
  if(d===0&&dayCount>1)toast('newyear','Lady Day. Year '+yearNo()+' begins.',4500);
  if(d===19&&!isCreative()){const r=Math.round(town.lastInc||0);if(r>0){town.coin+=r;toast('rent','Michaelmas: rents and dues are paid. +'+r+' coins.',4500)}}
  if(d===21)crier('Winter is coming. Each home will burn firewood from Martinmas. Stock up on logs and food.');
  cal.cold=false;if(firewoodSeason()&&!isCreative()){const homes=props.filter(p=>p.tid==='household'&&p.lot&&(lotOf(p.lot)||{}).state==='done').length;const need=Math.ceil(homes/2);
    if(need>0){if((town.stock.log||0)>=need){stockAdd('log',-need)}else{cal.cold=true;toast('cold','No firewood in the stockpile! Homes are cold tonight. Gather logs or build a Lumber Camp.',5000)}}}
  cal.hungry=d>=11&&d<=13&&foodCount()<V.length*4;
  if(cal.hungry)toast('hungry','The hungry month. Food is running low until the harvest.',4000);
  realmDaily();
  if(d===14)toast('harvest','Harvest time! Fields give half again as much grain for the next week.',4500)}
/* mood reasons from the calendar */
function calMood(e){const R=[];const f=feastToday();if(f&&REST_DAYS.has(dayOfYear()))R.push([dayOfYear()>=27&&dayOfYear()<=29?8:6,'Feast day: '+f.n]);
  if(cal.cold)R.push([-10,'Cold home. No firewood this winter']);if(cal.hungry)R.push([-3,'The hungry month']);
  if(marketDay())R.push([2,'Market day']);if(fairDay())R.push([5,'The fair is in town']);if(polOn('assize'))R.push([3,'Fair prices under the Assize']);if(polOn('curfew'))R.push([-1,'Early curfew']);
  return R}
function calIncomeMul(){let m=1;if(marketDay())m*=town.connected?1.7:1.5;if(fairDay())m*=2.5;if(polOn('assize'))m*=.9;return m}
/* ---------- the almanac ---------- */
function calTag(){const f=feastToday();if(f)return f.n;if(fairDay())return'Lammas Fair';if(marketDay())return'Market day';return SEASONS[seasonNow()]}
function almanacHTML(){tut.flags.almanac=true;const d=dayOfYear();const lab=labourOf(d);const V=villagers().length;const homes=props.filter(p=>p.tid==='household').length;
  const up=[];for(let k=1;k<=10;k++){const dd=(d+k)%YEAR;const f=FEASTS[dd];const md=hasCharter()&&dd%4===2&&!REST_DAYS.has(dd);const fr=town.level>=4&&(dd===15||dd===16);
    if(f||md||fr||dd===14||dd===24||dd===0)up.push(`<div class="note"><b>In ${k} day${k>1?'s':''}</b>: ${f?f.n+'. '+f.d:fr?'The Lammas Fair.':md?'Market day.':dd===14?'Harvest begins.':dd===24?'Firewood season starts (Martinmas).':'Lady Day, a new year.'}</div>`)}
  const toWinter=d<24?24-d:0;const wood=Math.ceil(homes/2)*8;
  const tips=[];if(toWinter&&toWinter<=10)tips.push(`Winter in ${toWinter} days. Each night of winter burns about ${Math.ceil(homes/2)} logs. Aim for ${wood} logs (you have ${town.stock.log||0}).`);
  if(d<14&&d>=8)tips.push(`The hungry month is near. Keep at least ${V*4} food in store (you have ${foodCount()}).`);
  if(!hasCharter())tips.push('Reach Village (12 villagers) and the Crown grants a market charter: a market day every fourth day.');
  return`<div class="stats"><div><b>${SEASONS[seasonNow()]}</b><span>year ${yearNo()}, day ${d+1} of ${YEAR}</span></div><div><b>${lab[2]}</b><span>the month's labour</span></div><div><b>${holyDay()?'Rest':'Work'}</b><span>${feastToday()?feastToday().n:'an ordinary day'}</span></div></div>
  <p>${lab[3]}</p>${tips.map(t=>`<div class="note">${t}</div>`).join('')}<h3>Coming up</h3>${up.join('')||'<p>Ordinary days ahead.</p>'}
  <p><button class="btn sm" data-tutr="1">Restart the Steward's Guide</button></p><h3>How the year works</h3><p class="small">Crops grow fastest in summer and rest in winter. Harvest week gives half again as much grain. From Martinmas every home burns firewood. Feast days stop work but lift spirits. With a market charter, every fourth day is market day.</p>`}
/* new edicts from medieval law and farming */
CITY_POL.push(
 {k:'rotation',n:'Three-field Rotation',lvl:1,up:0,d:'Rest a third of every field each year. Harvests give 25 percent more grain.'},
 {k:'assize',n:'Assize of Bread and Ale',lvl:2,up:1,d:'Fixed fair prices for bread and ale, checked by an ale-taster. Folk are happier, merchants earn a little less, and no haggling.'},
 {k:'curfew',n:'Curfew',lvl:2,up:0,d:'The bell rings an hour early and everyone goes home. Fewer thefts, slightly lower mood and tavern trade.'});

/* ===================== A GENTLE START AND THE STEWARD'S GUIDE ===================== */
/* The first days are forgiving (slower hunger, no night monsters, a stocked storehouse) and a step by step guide
   always shows one clear next action, with a Show me button that makes the right button glow. */
if(S.gentle===undefined)S.gentle=true;
const gentleNow=()=>S.gentle!==false&&!isCreative()&&mode!=='calm'&&dayCount<=3;
const tut={on:false,step:0,start:null,flags:{},done:false};
const tutCount=k=>{let n=0;for(let i=0;i<zone.length;i++)if(zone[i]===k)n++;return n};
const TUT=[
 {t:'Look around',d:'Walk with the left stick and look around with the right stick.',hl:null,done:()=>tut.start&&Math.hypot(P.x-tut.start[0],P.z-tut.start[1])>6},
 {t:'Open your supply crate',d:'You rowed here with one crate of supplies. It sits in the clearing. Aim at it and press USE.',hl:'#bPlace',done:()=>G.crate},
 {t:'Gather wood',d:'Aim at a tree trunk and hold INTERACT. Logs go into your bag.',hl:'#bMine',done:()=>G.log>0},
 {t:'Plan a shelter',d:'Open the Guide from the Menu, choose Blueprints, open the Wild tab and choose the Lean-to Shelter. Aim at open ground and press A to place it.',hl:'#bBuild',done:()=>G.bpl},
 {t:'Build it',d:'Walk to the little flag on the blueprint and press USE. Your logs go in piece by piece. Keep chopping and adding until it is finished.',hl:'#bPlace',done:()=>G.bpdone},
 {t:'See your town',d:'Hold Menu to look down on your settlement from above. This is where you plan roads and zones.',hl:'#bTown',done:()=>G.tv},
 {t:'Lay a road',d:'Pick Roads with the D-pad and choose Dirt Lane with LB and RB. Press A where the road starts and again where it ends. B finishes the road.',hl:'tool:Roads',done:()=>net.segs.length>0},
 {t:'Zone some homes',d:'Pick Zones with the D-pad, then Homes (green). Hold A and paint the white grid next to your road.',hl:'tool:Zones',done:()=>tutCount(1)>=8},
 {t:'Zone some work',d:'Pick Workshops (yellow) and paint a little more grid. Newcomers will need jobs.',hl:'chip:Workshops',done:()=>tutCount(3)>=6},
 {t:'Let it grow',d:'Choose 3x at the top to speed up time. Builders take wood and stone from the stockpile, put up houses, and villagers move in.',hl:'speed:3',done:()=>town.pop>=2||lots.some(l=>l.state==='done'&&l.auto)},
 {t:'Check what is needed',d:'The coloured bars at the top show demand. Each colour matches a zone. Select them to read what the town wants.',hl:'.dems2',done:()=>tut.flags.demand},
 {t:'Give them water',d:'Pick Services with the D-pad and choose the Village Well. Aim the ghost near the houses and press A to place it.',hl:'tool:Services',done:()=>props.some(p=>p.tid==='well')},
 {t:'Join the realm',d:'Far away, a Ferry Road comes over the water to your island. It ends at a waystone marked by a gold ring in Town View. Build a road from your village to it. Then travellers and traders can reach you. Open Realm in the Town panel to see how.',hl:'tool:Roads',done:()=>town.connected},
 {t:'Plan for winter',d:'Open Town (the last tool at the bottom) and choose the Almanac. It shows feasts, market days and when winter comes.',hl:'tool:Town',done:()=>tut.flags.almanac}];
function tutEl(){let el=$('#tut');if(!el){el=document.createElement('div');el.id='tut';document.body.appendChild(el)}return el}
function tutHighlight(){document.querySelectorAll('.tut-hl').forEach(e=>e.classList.remove('tut-hl'));if(!tut.on||tut.done)return;const s=TUT[tut.step];if(!s||!s.hl)return;let el=null;
  if(s.hl.startsWith('tool:')){const n=s.hl.slice(5);el=[...document.querySelectorAll('#tvTools button')].find(b=>b.textContent.trim()===n)}
  else if(s.hl.startsWith('chip:')){const n=s.hl.slice(5);el=[...document.querySelectorAll('#tvOpts button')].find(b=>b.textContent.trim().startsWith(n))}
  else if(s.hl.startsWith('speed:')){el=document.querySelector('#tvSpeed [data-sp="'+s.hl.slice(6)+'"]')}
  else el=document.querySelector(s.hl);if(el&&el.getClientRects().length)el.classList.add('tut-hl')}
function renderTut(){const el=tutEl();const show=tut.on&&!tut.done&&running&&!inMenu;el.classList.toggle('hidden',!show);document.body.classList.toggle('tutting',show);if(!show)return;const s=TUT[tut.step];
  el.innerHTML=`<div class="th"><span>Steward's Guide · ${tut.step+1} of ${TUT.length}</span><button data-t="skip">Skip guide</button></div><b>${s.t}</b><p>${s.d}</p>${s.hl?'<button data-t="show" class="tshow">Show me</button>':''}`;
  el.onclick=e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();sfx.ui();if(b.dataset.t==='skip'){tut.done=true;tut.on=false;renderTut();tutHighlight();renderGoals();toast('tut','Guide closed. The goals list will keep you going. You can restart the guide from Settings.',4000)}else{tutHighlight();const h=document.querySelector('.tut-hl');if(h){h.classList.remove('tut-pop');void h.offsetWidth;h.classList.add('tut-pop')}else toast('tut',bmOn&&!s.hl.includes(':')&&!s.hl.startsWith('.')?'Press View to go back to first person for this step.':(!bmOn&&s.hl.includes(':')?'Hold Menu first to open Town View.':'Look for the glowing button.'),3000)}};
  el.addEventListener('pointerdown',e=>e.stopPropagation())}
let tutT=0;
function tutTick(dt){if(!tut.on||tut.done||!running)return;if(!tut.start)tut.start=[P.x,P.z];tutT-=dt;if(tutT>0)return;tutT=.5;
  const s=TUT[tut.step];if(s&&s.done()){sfx.chime();toast('tutok','Done: '+s.t+'.',2200);tut.step++;if(tut.step>=TUT.length){tut.done=true;tut.on=false;toast('tutdone','Well done! Your village is on its way. The goals list on the right shows bigger milestones.',6000);renderGoals()}}
  renderTut();tutHighlight()}
function tutWelcome(){if(document.pointerLockElement)document.exitPointerLock();inMenu=true;paused=true;setHud(false);
  showScreen(`<div class="panel"><h2>Welcome to Esmaru: Those Who Come Home</h2><p>You robbed two of the king’s wagons and murdered everyone who saw it. You land on Ash Vale with stolen gold, a dead man’s charter and seven shipmates. The charter calls the island abandoned. It isn’t.</p><p>Fourteen original residents still live here. Their sick family members, the Pale Ones, still come home at night. What, and who, will you consume to build a land of your own?</p>
  <h3>Two ways to play</h3><p><b>Walk the land</b> in first person: gather wood, build shelters, visit shops and talk to people.<br><b>Town View</b> from above: lay roads, zone land and watch the village grow, just like a city builder.<br><b>Step inside</b>: walk up to a shop or service and press Y to go in and talk to the people who work there.</p>
  <h3>Take it easy</h3><p>${S.gentle!==false?'The first three days are gentle: you get hungry slowly and nothing attacks at night. The storehouse already has wood, stone and food.':'Gentle start is off. Nights can be dangerous from the start.'} The Breathe button is always there if you need a calm moment.</p>
  <p>Your steward will guide you one step at a time.</p><button class="btn pri" data-a="go">Start with the guide</button><button class="btn" data-a="skip">I know what to do</button></div>`);
  scr.onclick=e=>{const b=e.target.closest('button');if(!b)return;sfx.ui();tut.on=b.dataset.a==='go';tut.done=!tut.on;tut.step=0;tut.start=[P.x,P.z];closePanel();renderTut();renderGoals()}}
function tutNewGame(){Object.assign(tut,{on:false,step:0,start:null,flags:{},done:false});if(isCreative())return;
  if(S.gentle!==false){const s=town.stock;s.log=(s.log||0)+40;s.cobble=(s.cobble||0)+25;s.bread=(s.bread||0)+15;s.wheat=(s.wheat||0)+10}
  setTimeout(tutWelcome,900)}
function tutSave(){return{on:tut.on,step:tut.step,done:tut.done,flags:tut.flags}}
function tutLoad(d){Object.assign(tut,{on:false,step:0,start:null,flags:{},done:true});if(d)Object.assign(tut,{on:!!d.on,step:d.step||0,done:!!d.done,flags:d.flags||{}})}
function tutRestart(){Object.assign(tut,{on:true,step:0,start:[P.x,P.z],flags:{},done:false});renderTut()}
{const _e=extraClick;extraClick=function(b,tab){if(b.dataset.tutr!==undefined){closePanel();tutRestart();return true}return _e(b,tab)}}

/* ===================== THE KING'S ROAD: A LINK TO THE WIDER REALM ===================== */
/* Like the highway at the start of Cities: Skylines. A royal road comes in from the edge of the map over a stone
   causeway and stops at a waystone on your island. The village starts remote. Build any road to the waystone and
   the realm opens up: newcomers walk in along the road, carters sell your surplus, merchants bring food when it
   runs short, and fairs can be held. */
RT[6]={id:6,n:"Ferry Road",w:3,blk:'cobble',mid:'stone_brick',curb:1,cap:34,cost:6,tier:99,lv:5,noise:.9,spd:1.35,hidden:true,d:'The royal road to the wider realm.'};
defP('waystone','Waystone','Hidden',1,1,3,{block:true,desc:'A carved milestone where the Ferry Road begins. Connect a road here to join the realm.'},[
 bx(0,0,0,.55,1.6,.45,K.stone),bx(0,1.6,0,.6,.18,.5,K.stoneD),bx(0,.9,-.24,.36,.36,.03,K.gold),bx(0,0,.5,.1,2.4,.1,K.woodD),bx(.45,2.05,.5,.9,.3,.06,K.wood),bx(-.4,1.65,.5,.8,.26,.06,K.wood),bx(0,2.45,.5,.18,.12,.18,K.red)]);
PROP_TYPES.waystone.parts=PROP_TYPES.waystone.parts.map(q=>q.slice());
const REALM=[{n:'Kingdom of Aldmere',k:'the capital',buys:'stone and timber'},{n:'Eastmarch',k:'a market town',buys:'grain'},{n:'Briarwick',k:'a forest village',buys:'bread'},{n:'Saltholm',k:'a fishing port',buys:'timber'}];
const realm={lastTrade:null,pedlarT:0};
function setupKingsRoad(){if(net.gate||!town.hall)return;const h=town.hall,hx=Math.floor(h.cx),hz=Math.floor(h.cz);let best=null;
  for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){let x=hx,z=hz,shore=null,steps=0;
    while(x>2&&z>2&&x<SX-3&&z<SZ-3){x+=dx;z+=dz;steps++;const g=groundY(x,z);if(g<=SEA||world[IDX(x,g+1,z)]===WATER){shore=[x-dx*3,z-dz*3];break}}
    if(!shore||steps<14)continue;const ex=dx>0?SX-1.5:dx<0?1.5:shore[0]+.5,ez=dz>0?SZ-1.5:dz<0?1.5:shore[1]+.5;const bridge=Math.hypot(ex-shore[0],ez-shore[1]);
    const score=bridge+Math.abs(steps-30)*.3;if(!best||score<best.score)best={score,dx,dz,shore,edge:[ex,ez],steps}}
  if(!best)return;const a=newNode(best.edge[0],best.edge[1]),b=newNode(best.shore[0]+.5,best.shore[1]+.5);
  const s={id:net.sid++,a:a.id,b:b.id,c:null,t:6,royal:true};net.segs.push(s);net.gate={edge:a.id,node:b.id,dx:best.dx,dz:best.dz,name:REALM[(Math.random()*REALM.length)|0].n};
  segCells(s,(x,z)=>{const g=groundY(x,z);for(let y=g+1;y<=g+9;y++){const q=world[IDX(x,y,z)];if(q===LOG||q===LEAVES||(q&&B[q].bush))setBlock(x,y,z,AIR)}});
  const wx=Math.floor(b.x+best.dz*2.5),wz=Math.floor(b.z-best.dx*2.5);const g=groundY(wx,wz);if(g>SEA&&canPlaceProp(PROP_TYPES.waystone,wx,g+1,wz,0)===null)addProp('waystone',wx,g+1,wz,0);
  net.ver++;rasterNet();markRoadChunks();town.connected=false}
/* is the waystone joined to the village by road? */
let connT=0;
function checkConnected(){if(!net.gate||!town.hall){town.connected=false;return}const adj=new Map();for(const s of net.segs){if(!adj.has(s.a))adj.set(s.a,[]);if(!adj.has(s.b))adj.set(s.b,[]);adj.get(s.a).push(s.b);adj.get(s.b).push(s.a)}
  const seen=new Set([net.gate.node]),q=[net.gate.node];let ok=false;const h=town.hall;
  while(q.length){const id=q.pop();const n=nodeById(id);if(n&&id!==net.gate.node&&id!==net.gate.edge&&Math.hypot(n.x-h.cx,n.z-h.cz)<22){ok=true;break}for(const o of adj.get(id)||[])if(!seen.has(o)){seen.add(o);q.push(o)}}
  if(ok&&!town.connected){sfx.chime();toast('realm','Your village is joined to the realm! Travellers and traders will come along the Ferry Road.',6000);crier('The road to '+net.gate.name+' is open. The village is no longer alone.');G.realm=1;checkGoals()}
  if(!ok&&town.connected)toast('realm','The road to the realm is cut. Trade and travellers have stopped.',4000);town.connected=ok}
/* newcomers walk in along the road */
function connectedSpawn(){if(!town.connected||!net.gate)return null;const h=town.hall;const cand=[];for(const s of net.segs){const[a,c,b]=segEnds(s);for(let k=0;k<=8;k++){const p=bez(a,c,b,k/8);const d=Math.hypot(p[0]-h.cx,p[1]-h.cz);if(d>18&&d<34)cand.push(p)}}
  if(!cand.length)return null;const p=cand[(Math.random()*cand.length)|0];const g=groundY(Math.floor(p[0]),Math.floor(p[1]));if(g<=SEA)return null;return p}
/* trade with the realm, once a day */
function realmDaily(){if(isCreative()||!town.hall)return;const V=villagers().length;const lines=[];let earned=0,spent=0;
  if(town.connected){const reserve={log:120,cobble:120,wheat:V*4,bread:V*4};const price={log:.35,cobble:.35,wheat:.6,bread:1};
    for(const k of['log','cobble','wheat','bread']){const sur=(town.stock[k]||0)-reserve[k];if(sur>=8){const n=Math.floor(sur*.25);const c=Math.round(n*price[k]);if(c>0){stockAdd(k,-n);earned+=c;lines.push(n+' '+ITEMS[k].label)}}}
    if(earned){town.coin+=earned;for(const l of lines)realmQueue.push({out:true,cargo:/Log/.test(l)?'log':/Cobble/.test(l)?'cobble':/Wheat/.test(l)?'grain':'bread'})}
    const food=foodCount();if(food<V*2&&V>0){const want=V*3-food;const cost=want*2;if(town.coin>=cost){town.coin-=cost;stockAdd('bread',want);spent=cost;realmQueue.push({out:false,cargo:'bread'});toast('import','Merchants from '+net.gate.name+' brought '+want+' bread for '+cost+' coins.',4000)}}
    if(earned)toast('export','Carters sold '+lines.join(', ')+' to '+net.gate.name+' for '+earned+' coins.',4000)}
  else if(dayCount%4===0&&V>0){const food=foodCount();if(food<V*2&&town.coin>=24){town.coin-=24;stockAdd('bread',8);spent=24;toast('pedlar','A pedlar found the village and sold 8 bread for 24 coins. A road to the realm would bring better prices.',4500)}}
  realm.lastTrade={d:dayCount,earned,spent,lines}}
function realmMood(){return town.connected?[[2,'News and goods from the Ferry Road']]:[]}
/* the realm panel */
function realmHTML(){const g=net.gate;if(!g)return'<p>The realm is far away.</p>';const n=nodeById(g.node);const h=town.hall;const dist=n&&h?Math.round(Math.hypot(n.x-h.cx,n.z-h.cz)):0;
  const lt=realm.lastTrade;
  return`<div class="stats"><div><b style="color:${town.connected?'var(--acc)':'var(--bad)'}">${town.connected?'Connected':'Remote'}</b><span>link to the realm</span></div><div><b>${g.name}</b><span>at the end of the Ferry Road</span></div><div><b>${dist}</b><span>tiles from the hall</span></div></div>
  ${town.connected?'<p>Your road reaches the Ferry Road. Newcomers walk in, carters sell your surplus every day, merchants bring bread when food runs short, and fairs can be held.</p>':`<p>Your village is remote. Build a road from the village to the waystone at the end of the Ferry Road (the gold ring in Town View). A Dirt Lane that far costs about <b>${Math.round(dist*1.2)} coins</b>.</p><p>Until then newcomers rarely find you, nothing is traded, and fairs cannot be held. Many villages were this remote, so take your time.</p>`}
  <h3>Neighbours</h3>${REALM.map(r=>`<div class="note"><b>${r.n}</b>, ${r.k}. Buys ${r.buys}.</div>`).join('')}
  ${lt&&(lt.earned||lt.spent)?`<h3>Yesterday's trade</h3><p>${lt.earned?'Sold '+lt.lines.join(', ')+' for '+lt.earned+' coins. ':''}${lt.spent?'Reserved '+lt.spent+' coins for incoming food; see shipment status below.':''}</p>`:''}
  <p><button class="btn pri" data-realm="show">Show me the Ferry Road</button></p>`}
function showKingsRoad(){const g=net.gate;if(!g)return;const n=nodeById(g.node);closePanel();if(!bmOn)enterTV();bm.fx=n.x;bm.fz=n.z;bm.dist=Math.max(bm.dist,34);toast('realm','The gold ring marks the waystone. Build a road from your village to it.',4500)}
{const _e=extraClick;extraClick=function(b,tab){if(b.dataset.realm==='show'){showKingsRoad();return true}return _e(b,tab)}}
/* the beacon over the waystone in Town View */
function drawRealmBeacon(a){if(!bmOn||!net.gate||town.connected)return;const n=nodeById(net.gate.node);if(!n)return;const y=surfAt(n.x,n.z)+.3;const t=performance.now()/1000;const pulse=S.reduce?0:Math.sin(t*2.5)*.4;
  ringQ(a,n.x,y,n.z,3.2+pulse,[1,.82,.3,.7],.28);ringQ(a,n.x,y+.02,n.z,1.6,[1,.82,.3,.5],.2);discQ(a,n.x,y+.03,n.z,.5,[1,.85,.35,.75])}
function realmTick(dt){if(!running||!town.hall)return;if(!net.gate)setupKingsRoad();connT-=dt;if(connT<=0){connT=2;checkConnected()}}

/* ===================== HORSES, CARTS AND TRAFFIC (Cities: Skylines style, medieval) ===================== */
/* Skylines simulates every trip: some citizens own cars, cargo trucks carry goods between industry, shops and the
   highway, vehicles route around congestion, and a traffic view shows flow. Here horses are the cars and ox carts and
   wagons are the trucks. Riders and carts are vehicles that travel the road network you built. */
const HORSE_COATS=[[.45,.28,.14],[.62,.36,.18],[.2,.15,.12],[.72,.7,.66],[.55,.42,.3]];
const MODEL_HORSE=[
 {p:[-.2,.9,-.55],s:[.14,.9,.14],c:[.3,.2,.12],sw:1,hc:1},{p:[.2,.9,-.55],s:[.14,.9,.14],c:[.3,.2,.12],sw:-1,hc:1},{p:[-.2,.9,.55],s:[.14,.9,.14],c:[.3,.2,.12],sw:-1,hc:1},{p:[.2,.9,.55],s:[.14,.9,.14],c:[.3,.2,.12],sw:1,hc:1},
 {p:[0,1.15,0],s:[.55,.55,1.35],c:[.45,.28,.14],hc:1},{p:[0,1.55,-.68],s:[.26,.6,.32],c:[.45,.28,.14],hc:1},{p:[0,1.86,-.9],s:[.24,.26,.56],c:[.45,.28,.14],hc:1},
 {p:[0,1.72,-.58],s:[.08,.5,.36],c:[.15,.1,.08]},{p:[-.08,2.04,-.74],s:[.05,.12,.05],c:[.2,.14,.1]},{p:[.08,2.04,-.74],s:[.05,.12,.05],c:[.2,.14,.1]},
 {p:[0,1.38,.68],s:[.1,.6,.12],c:[.15,.1,.08],fix:.35},{p:[-.09,1.9,-1.13],s:[.04,.04,.02],c:[.05,.05,.05]},{p:[.09,1.9,-1.13],s:[.04,.04,.02],c:[.05,.05,.05]}];
const MODEL_SADDLE=[{p:[0,1.47,0],s:[.6,.1,.55],c:[.42,.18,.12]},{p:[0,1.38,0],s:[.62,.2,.7],c:[.6,.15,.12]}];
const MODEL_RIDER=MODELS.villager.map((q,i)=>i<2?Object.assign({},q,{fix:-1.35}):q);
const MODEL_CART=[{p:[0,.78,1.55],s:[1.1,.14,1.4],c:[.5,.34,.2]},{p:[-.55,.95,1.55],s:[.06,.3,1.4],c:[.4,.27,.16]},{p:[.55,.95,1.55],s:[.06,.3,1.4],c:[.4,.27,.16]},{p:[0,.95,2.22],s:[1.1,.3,.06],c:[.4,.27,.16]},
 {p:[-.62,.38,1.15],s:[.08,.72,.72],c:[.3,.2,.12]},{p:[.62,.38,1.15],s:[.08,.72,.72],c:[.3,.2,.12]},{p:[-.62,.38,1.95],s:[.08,.72,.72],c:[.3,.2,.12]},{p:[.62,.38,1.95],s:[.08,.72,.72],c:[.3,.2,.12]},
 {p:[-.3,.95,.62],s:[.06,.06,1.1],c:[.4,.27,.16]},{p:[.3,.95,.62],s:[.06,.06,1.1],c:[.4,.27,.16]}];
const MODEL_CANOPY=[{p:[0,1.5,1.55],s:[1.1,.85,1.3],c:[.92,.88,.76]}];
const CARGO_COL={log:[.45,.3,.17],cobble:[.55,.55,.53],iron:[.4,.42,.46],grain:[.86,.74,.4],goods:[.6,.42,.3],bread:[.78,.58,.32]};
function drawParts(mdl,x,y,z,yaw,anim,mvf,o){o=o||{};setTRS(tC,x,y,z,yaw,1,1,1);
  for(const p of mdl){let rx=0,pivot=false;if(p.sw!==undefined||p.fix!==undefined||p.arm){pivot=true;rx=p.fix!==undefined?p.fix:(p.sw?Math.sin(anim)*.75*p.sw*mvf:0)}
    transM(tA,p.p[0],p.p[1]+(o.dy||0),p.p[2]+(o.dz||0));rotXm(tB,rx);mmul(tD,tA,tB);setTRS(tA,0,pivot?-p.s[1]/2:0,0,0,p.s[0],p.s[1],p.s[2]);mmul(tB,tD,tA);mmul(tA,tC,tB);
    let c=p.c;if(p.tint===1&&o.tint)c=o.tint;else if(p.tint===2&&o.hat)c=o.hat;else if(p.hc&&o.coat)c=p.s[1]>.8&&p.sw?[o.coat[0]*.7,o.coat[1]*.7,o.coat[2]*.7]:o.coat;else if(o.cargo&&p.cargo)c=o.cargo;
    gl.uniformMatrix4fv(progE.u.uModel,false,tA);gl.uniform4f(progE.u.uColor,c[0],c[1],c[2],1);gl.uniform1f(progE.u.uEmit,p.em?1:0);gl.drawArrays(gl.TRIANGLES,0,cubeV.length/6)}}
/* ---------- the road graph for vehicles ---------- */
function nearestNode(x,z,maxd){let best=null,bd=maxd||12;for(const n of net.nodes){if(net.gate&&n.id===net.gate.edge)continue;const d=Math.hypot(n.x-x,n.z-z);if(d<bd){bd=d;best=n}}return best}
function segLoadMul(s){const T=RT[s.t];const r=(s.load||0)/Math.max(1,T.cap/3);return 1+Math.max(0,r-.5)*1.6}
function routeNodes(aId,bId){if(aId===bId)return[];const adj=new Map();for(const s of net.segs){if(s.t===1)continue;for(const[u,v]of[[s.a,s.b],[s.b,s.a]]){if(!adj.has(u))adj.set(u,[]);adj.get(u).push([v,s])}}
  const dist=new Map([[aId,0]]),prev=new Map(),done=new Set();const H=new Heap();H.push(0,aId);
  while(H.size){const[d,u]=H.pop();if(done.has(u))continue;done.add(u);if(u===bId)break;for(const[v,s]of adj.get(u)||[]){const L=(s.len||(s.len=curveLen(...segEnds(s))))*segLoadMul(s)/RT[s.t].spd;const nd=d+L;if(nd<(dist.has(v)?dist.get(v):1e18)){dist.set(v,nd);prev.set(v,[u,s]);H.push(nd,v)}}}
  if(!prev.has(bId))return null;const out=[];let c=bId;while(c!==aId){const[u,s]=prev.get(c);out.push([u,c,s]);c=u}return out.reverse()}
function routePoints(steps){const pts=[];for(const[u,v,s]of steps){const[a,c,b]=segEnds(s);const fwd=s.a===u;const L=curveLen(a,c,b);const n=Math.max(2,Math.ceil(L/1.2));const w=RT[s.t].w;const off=w>=2?.45:0;
    for(let k=0;k<=n;k++){const t=fwd?k/n:1-k/n;const p=bez(a,c,b,t),d=bezD(a,c,b,t);const dl=Math.hypot(d[0],d[1])||1;const dir=fwd?1:-1;const nx=-d[1]/dl*dir,nz=d[0]/dl*dir;const x=p[0]+nx*off,z=p[1]+nz*off;
      let y=surfAt(x,z);if(world[IDX(clamp(Math.floor(x),0,SX-1),SEA,clamp(Math.floor(z),0,SZ-1))]===WATER)y=Math.max(y,SEA+1.35);pts.push([x,y+.06,z,s])}}return pts}
/* ---------- vehicles ---------- */
const rigs=[];let rigT=0;
function spawnRig(kind,fromN,toN,o){if(rigs.length>=46||!fromN||!toN||fromN===toN)return null;const steps=routeNodes(fromN.id,toN.id);if(!steps||!steps.length)return null;const pts=routePoints(steps);if(pts.length<3)return null;
  const r=Object.assign({kind,pts,i:0,f:0,x:pts[0][0],y:pts[0][1],z:pts[0][2],yaw:0,anim:Math.random()*6,coat:HORSE_COATS[(Math.random()*HORSE_COATS.length)|0],slow:1,from:fromN.id,to:toN.id},o||{});rigs.push(r);return r}
const RIG_SPEED={rider:5.4,cart:3.1,wagon:2.7,traveller:5,patrol:4.6};
const RIG_W={rider:1,traveller:1,patrol:1,cart:2,wagon:3};
function rigsTick(dt){for(let k=rigs.length-1;k>=0;k--){const r=rigs[k];if(r.wait>0){r.wait-=dt;continue}const cur=r.pts[Math.min(r.i,r.pts.length-1)];const seg=cur[3];
    const T=RT[seg.t];const cong=1/segLoadMul(seg);r.slow=cong;let sp=RIG_SPEED[r.kind]*T.spd*cong*(r.kind==='cart'&&r.cargo?.9:1);
    let left=sp*dt;while(left>0&&r.i<r.pts.length-1){const a=r.pts[r.i],b=r.pts[r.i+1];const L=Math.hypot(b[0]-a[0],b[2]-a[2])||.001;const rem=(1-r.f)*L;if(left<rem){r.f+=left/L;left=0}else{left-=rem;r.i++;r.f=0}}
    if(r.i>=r.pts.length-1){rigArrive(r);rigs.splice(k,1);continue}
    const a=r.pts[r.i],b=r.pts[r.i+1];r.x=a[0]+(b[0]-a[0])*r.f;r.y=a[1]+(b[1]-a[1])*r.f;r.z=a[2]+(b[2]-a[2])*r.f;const ty=Math.atan2(-(b[0]-a[0]),-(b[2]-a[2]));let d=ty-r.yaw;while(d>Math.PI)d-=6.2832;while(d<-Math.PI)d+=6.2832;r.yaw+=d*Math.min(1,8*dt);r.anim+=dt*sp*2.2}
  for(const s of net.segs)s.load=0;let fl=0,fw=0;for(const r of rigs){const s=r.pts[Math.min(r.i,r.pts.length-1)][3];const w=RIG_W[r.kind]||1;s.load=(s.load||0)+w;fl+=r.slow*w;fw+=w}
  town.flow=fw?Math.round(fl/fw*100):100;town.rigN=rigs.length}
function rigArrive(r){if(r.owner){const e=r.owner;const p=r.pts[r.pts.length-1];e.x=p[0];e.z=p[2];const g=groundY(Math.floor(p[0]),Math.floor(p[2]));e.y=(g>0?g+1:p[1])+.02;e.vy=0;e.hidden=false;if(e.v){e.v.riding=null;e.v.path=null;e.v.gk=null}return}
  if(r.kind==='traveller'&&!r.back){if(!isCreative()){town.coin+=1+((Math.random()*3)|0)}town.visitors=(town.visitors||0)+1;const back=spawnRig('traveller',nodeById(r.to),nodeById(r.from),{back:true,coat:r.coat,tint:r.tint,hat:r.hat});if(back)back.wait=12+Math.random()*20;return}
  if((r.kind==='cart')&&!r.back){const back=spawnRig('cart',nodeById(r.to),nodeById(r.from),{back:true,coat:r.coat});if(back)back.wait=3}
  if(r.kind==='wagon'&&r.import&&!r.back){const back=spawnRig('wagon',nodeById(r.to),nodeById(r.from),{back:true,coat:r.coat});if(back)back.wait=6}}
/* trips that create traffic: deliveries, restocking, exports, imports, travellers, the watch */
const realmQueue=[];
function rigTripsTick(dt){rigT-=dt;if(rigT>0||!town.hall||!net.segs.length)return;rigT=1;const hr=gameHour();const day=hr>=7&&hr<19;const hn=nearestNode(town.hall.cx,town.hall.cz,16);
  const lotNode=l=>nearestNode(l.x+l.W/2,l.z+l.D/2,10);
  if(day&&hn){for(const l of lots){if(l.state!=='done'||!l.lin)continue;l.tripT=(l.tripT??(Math.random()*30))-1;if(l.tripT>0)continue;
    if(l.lin==='timber'||l.lin==='stone'||l.lin==='forge'){const workers=villagers().filter(e=>e.v.job&&propById(e.v.job.pid)&&propById(e.v.job.pid).lot===l.id).length;if(!workers){l.tripT=20;continue}
      l.tripT=40/Math.min(3,workers)+Math.random()*15;const n=lotNode(l);if(n&&n!==hn)spawnRig('cart',n,hn,{cargo:l.lin==='timber'?'log':l.lin==='stone'?'cobble':'iron'})}
    else if(['general','bazaar','tavern','tailor','apothecary'].includes(l.lin)){l.tripT=55+Math.random()*30;const n=lotNode(l);if(n&&n!==hn)spawnRig('cart',hn,n,{cargo:l.lin==='tavern'?'grain':'goods'})}}}
  if(town.connected&&net.gate){const edge=nodeById(net.gate.edge);
    if(realmQueue.length&&hn&&Math.random()<.25){const q=realmQueue.shift();if(q.out)spawnRig('wagon',hn,edge,{cargo:q.cargo,canopy:true});else spawnRig('wagon',edge,hn,{cargo:q.cargo,canopy:true,import:true})}
    if(day&&Math.random()<travellerRate()){const dest=lots.filter(l=>l.state==='done'&&['tavern','general','bazaar','chapel'].includes(l.lin));const l=dest.length?dest[(Math.random()*dest.length)|0]:null;const n=l?lotNode(l):hn;if(n)spawnRig('traveller',edge,n,{tint:[Math.random()*.6+.2,Math.random()*.4+.2,Math.random()*.4+.2],hat:[.3,.25,.2]})}}
  if(!day&&hn&&lawmen().length&&Math.random()<.05){const ns=net.nodes.filter(n=>!net.gate||n.id!==net.gate.edge);const t=ns[(Math.random()*ns.length)|0];if(t)spawnRig('patrol',hn,t,{tint:[.25,.3,.45],hat:[.2,.2,.25]})}}
function travellerRate(){let lv=0,n=0;for(const l of lots)if(l.state==='done'){lv+=landAt(l.x,l.z);n++}const a=n?lv/n:30;let r=.02+a/2500;if(marketDay())r*=2;if(fairDay())r*=4;return r}
/* join or leave a road anywhere along it, not only at junctions */
function boardAt(x,z,maxd){let best=null;for(const s of net.segs){if(s.t===1)continue;const r=closestOnSeg(s,[x,z]);if(r.d<=(maxd||10)&&(!best||r.d<best.d))best={s,t:r.t,d:r.d}}return best}
function segPart(s,t0,t1){const[a,c,b]=segEnds(s);const L=curveLen(a,c,b)*Math.abs(t1-t0);const n=Math.max(1,Math.ceil(L/1.2));const off=RT[s.t].w>=2?.45:0;const out=[];const dir=t1>=t0?1:-1;
  for(let k=0;k<=n;k++){const t=t0+(t1-t0)*k/n;const p=bez(a,c,b,t),d=bezD(a,c,b,t);const dl=Math.hypot(d[0],d[1])||1;const nx=-d[1]/dl*dir,nz=d[0]/dl*dir;const x=p[0]+nx*off,z=p[1]+nz*off;let y=surfAt(x,z);if(world[IDX(clamp(Math.floor(x),0,SX-1),SEA,clamp(Math.floor(z),0,SZ-1))]===WATER)y=Math.max(y,SEA+1.35);out.push([x,y+.06,z,s])}return out}
function routeBetween(x0,z0,x1,z1){const A=boardAt(x0,z0,10),Bq=boardAt(x1,z1,12);if(!A||!Bq)return null;
  if(A.s===Bq.s){const pts=segPart(A.s,A.t,Bq.t);return pts.length>2?pts:null}
  let best=null;for(const[na,ta]of[[A.s.a,0],[A.s.b,1]])for(const[nb,tb]of[[Bq.s.a,0],[Bq.s.b,1]]){const steps=na===nb?[]:routeNodes(na,nb);if(steps===null)continue;
    const first=segPart(A.s,A.t,ta),mid=steps.length?routePoints(steps):[],last=segPart(Bq.s,tb,Bq.t);const pts=first.concat(mid,last);let L=0;for(let i=1;i<pts.length;i++)L+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][2]-pts[i-1][2]);if(!best||L<best.L)best={L,pts}}
  return best?best.pts:null}
/* villagers who own a horse ride for long trips */
function tryRide(e,gx,gz){const v=e.v;if(!v.horse||v.riding||!net.segs.length||rigs.length>=46)return false;if(Math.hypot(gx-e.x,gz-e.z)<14)return false;const pts=routeBetween(e.x,e.z,gx,gz);if(!pts||pts.length<4)return false;
  const r=Object.assign({kind:'rider',pts,i:0,f:0,x:pts[0][0],y:pts[0][1],z:pts[0][2],yaw:0,anim:Math.random()*6,slow:1},{owner:e,tint:v.tint,hat:v.hat,coat:v.coat||(v.coat=HORSE_COATS[(Math.random()*HORSE_COATS.length)|0])});rigs.push(r);v.riding=r;e.hidden=true;v.act='Riding to '+(v.cur==='work'?'work':v.cur==='social'?'town':'home');return true}
/* who owns horses: better-off households near a stable */
let ownT=0;
function horseOwnership(dt){ownT-=dt;if(ownT>0)return;ownT=5;const byLot=new Map();for(const e of villagers()){const b=propById(e.v.home);const l=b&&b.lot?lotOf(b.lot):null;if(!l){e.v.horse=false;continue}if(!byLot.has(l.id))byLot.set(l.id,[]);byLot.get(l.id).push(e)}
  for(const[id,res]of byLot){const l=lotOf(id);const d=l&&BP_DEF[l.plan];const ok=d&&!d.dens&&d.lvl>=1&&covered('stable',l.x+(l.W>>1),l.z+(l.D>>1));const n=ok?(d.lvl>=3?2:1):0;res.forEach((e,i)=>e.v.horse=i<n)}}
function horseMood(e){return e.v.horse?[[2,'Keeps a horse in the stable']]:[]}
/* ---------- drawing vehicles ---------- */
function drawRigs(){const far2=90*90;
  for(const r of rigs){if(r.wait>0)continue;const dx=r.x-camEx,dz=r.z-camEz;if(dx*dx+dz*dz>far2)continue;gl.uniform1f(progE.u.uSunF,sunFrac(Math.floor(r.x),Math.floor(r.y+1),Math.floor(r.z)));gl.uniform1f(progE.u.uBL,0);
    drawParts(MODEL_HORSE,r.x,r.y,r.z,r.yaw,r.anim,1,{coat:r.coat});
    if(r.kind==='cart'||r.kind==='wagon'){const parts=MODEL_CART.concat(r.cargo&&!r.back?[{p:[0,1.02,1.55],s:[.9,.32,1.1],c:CARGO_COL[r.cargo]||CARGO_COL.goods}]:[]).concat(r.kind==='wagon'?MODEL_CANOPY:[]);drawParts(parts,r.x,r.y,r.z,r.yaw,r.anim,1,{});
      drawParts(MODEL_RIDER,r.x,r.y-.1,r.z,r.yaw,0,0,{dy:.35,dz:.95,tint:[.4,.35,.28],hat:[.35,.3,.2]})}
    else{drawParts(MODEL_SADDLE,r.x,r.y,r.z,r.yaw,0,0,{});drawParts(MODEL_RIDER,r.x,r.y,r.z,r.yaw,0,0,{dy:.72,dz:.05,tint:r.tint,hat:r.hat})}}
  if(myHorse&&!(P.riding&&!bmOn)){const h=myHorse;gl.uniform1f(progE.u.uSunF,sunFrac(Math.floor(h.x),Math.floor(h.y+1),Math.floor(h.z)));drawParts(MODEL_HORSE,h.x,h.y,h.z,h.yaw,h.anim,h.mv||0,{coat:h.coat});drawParts(MODEL_SADDLE,h.x,h.y,h.z,h.yaw,0,0,{})}
  if(myHorse&&P.riding){const h=myHorse;gl.uniform1f(progE.u.uSunF,sunFrac(Math.floor(P.x),Math.floor(P.y+1),Math.floor(P.z)));drawParts(MODEL_HORSE,P.x,P.y,P.z,P.yaw,h.anim,h.mv||0,{coat:h.coat});drawParts(MODEL_SADDLE,P.x,P.y,P.z,P.yaw,0,0,{})}}
/* traffic view: roads coloured by load, like the Skylines traffic info view */
function drawTrafficRibbons(a){if(!(bmOn&&bm.view==='traffic'))return;for(const s of net.segs){const T=RT[s.t];const r=Math.min(1.4,(s.load||0)/Math.max(1,T.cap/3));const col=r<.5?[.35,.85,.4,.55]:r<.9?[.95,.8,.3,.6]:[.95,.35,.3,.65];const[A,C,Bp]=segEnds(s);ribbonQ(a,A,C,Bp,T.w+.2,col,.22)}}
/* ---------- the player's own horse ---------- */
const HORSE_BREEDS={cob:{n:'Cob',walk:6.2,gallop:9.2,price:35,lvl:1,d:'A sturdy little horse. Slow but tireless and easy to keep.'},palfrey:{n:'Palfrey',walk:7.2,gallop:11.2,price:70,lvl:2,d:'A smooth riding horse with an easy amble.'},courser:{n:'Courser',walk:7.6,gallop:12.6,price:130,lvl:4,d:'Fast and spirited. A hunter\'s horse.'},destrier:{n:'Destrier',walk:7.8,gallop:13.4,price:240,lvl:6,d:'A great warhorse, strong and brave. The pride of a lord.'}};
const HORSE_NAMES=['Bramble','Hazel','Thistle','Rowan','Barley','Juniper','Willow','Clover','Saffron','Pepper','Ember','Moss'];
let myHorse=null;
const riding=()=>!!(P.riding&&myHorse);
function horseSpeed(){return HORSE_BREEDS[myHorse.breed].walk*(1+myHorse.bond*.08)}
function horseGallop(){return myHorse.stam>3?HORSE_BREEDS[myHorse.breed].gallop*(1+myHorse.bond*.1):horseSpeed()}
function buyHorse(breed){const g=groundY(Math.floor(P.x+1.5),Math.floor(P.z+1.5));myHorse={breed,name:HORSE_NAMES[(Math.random()*HORSE_NAMES.length)|0],x:P.x+1.5,y:(g>0?g+1:P.y),z:P.z+1.5,yaw:P.yaw,coat:HORSE_COATS[(Math.random()*HORSE_COATS.length)|0],bond:0,stam:100,anim:0,mv:0};syncHorseBtn()}
function horseBtn(){if(!myHorse)return;if(P.riding){dismount();return}const d=Math.hypot(myHorse.x-P.x,myHorse.z-P.z);if(d<3.2){mount();return}myHorse.called=true;sfx.chime();toast('whistle','You whistle for '+myHorse.name+'.',2000)}
function mount(){if(!myHorse)return;P.riding=true;P.x=myHorse.x;P.z=myHorse.z;P.y=Math.max(P.y,myHorse.y);P.eye=2.45;P.h=2.5;myHorse.called=false;toast('mount','You climb onto '+myHorse.name+'. RUN to gallop.',2500);syncHorseBtn();G.ride=1}
function dismount(){if(!myHorse)return;P.riding=false;P.eye=1.62*HSC;P.h=1.78*HSC;myHorse.x=P.x;myHorse.z=P.z;myHorse.y=P.y;myHorse.yaw=P.yaw;const sx=Math.cos(P.yaw)*1.1,sz=-Math.sin(P.yaw)*1.1;if(!solidAt(Math.floor(P.x+sx),Math.floor(P.y+.5),Math.floor(P.z+sz)))P.x+=sx,P.z+=sz;syncHorseBtn()}
function horseTick(dt){if(!myHorse)return;const h=myHorse;
  if(P.riding){h.x=P.x;h.z=P.z;h.y=P.y;h.yaw=P.yaw;const mv=Math.hypot(P.vx,P.vz);h.mv=Math.min(1,mv/4);h.anim+=dt*mv*1.5;const gal=P.sprint&&mv>6;if(gal&&!isCreative())h.stam=Math.max(0,h.stam-14*(1-h.bond*.4)*dt);else h.stam=Math.min(100,h.stam+12*dt);if(mv>1)h.bond=Math.min(1,h.bond+dt*.0006);return}
  const d=Math.hypot(P.x-h.x,P.z-h.z);
  if(h.called){if(d>70){const a=P.yaw+Math.PI;const nx=P.x+Math.sin(a)*8,nz=P.z+Math.cos(a)*8;const g=groundY(Math.floor(nx),Math.floor(nz));if(g>SEA){h.x=nx;h.z=nz;h.y=g+1}}
    if(d>2.6){const sp=Math.min(9,d*1.2);const ux=(P.x-h.x)/d,uz=(P.z-h.z)/d;h.x+=ux*sp*dt;h.z+=uz*sp*dt;const g=groundY(Math.floor(h.x),Math.floor(h.z));if(g>0)h.y+=((g+1)-h.y)*Math.min(1,10*dt);h.yaw=Math.atan2(-ux,-uz);h.mv=1;h.anim+=dt*sp*1.6}else{h.called=false;h.mv=0}}
  else{h.mv=0;h.anim+=dt*.3;h.stam=Math.min(100,h.stam+10*dt)}}
function syncHorseBtn(){let b=$('#bHorse');if(!b){b=document.createElement('button');b.id='bHorse';b.className='hbtn round';b.textContent='HORSE';$('#hud').appendChild(b);b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();audioInit();horseBtn()})}
  b.classList.toggle('hidden',!myHorse);if(myHorse)b.textContent=P.riding?'DISMOUNT':(Math.hypot(myHorse.x-P.x,myHorse.z-P.z)<3.2?'MOUNT':'CALL '+myHorse.name.toUpperCase())}
let hbT=0;function horseUI(dt){hbT-=dt;if(hbT>0)return;hbT=.4;if(myHorse)syncHorseBtn()}
function horseSave(){return myHorse?Object.assign({},myHorse,{riding:!!P.riding}):null}
function horseLoad(d){myHorse=d?Object.assign({anim:0,mv:0,called:false},d):null;P.riding=false;P.eye=1.62*HSC;P.h=1.78*HSC;if(d&&d.riding){mount()}syncHorseBtn()}
/* ---------- stables: buy and care for horses ---------- */
defP('stablepost','Stable Post','Shop',2,1,2,{upkeep:1,lvl:2,svc:{t:'stable',r:34},job:{k:'groom',n:1},shop:'stable',desc:'A hitching rail, hay and a groom. Sells horses and keeps the town\'s horses fed.'},[
 bx(-.8,0,0,.12,1.1,.12,K.woodD),bx(.8,0,0,.12,1.1,.12,K.woodD),bx(0,1,0,1.8,.1,.1,K.wood),bx(.4,0,-.4,.6,.5,.5,K.straw),bx(-.5,0,-.4,.5,.4,.4,K.wood),bx(-.5,.4,-.4,.5,.05,.4,K.blue)]);
PROP_TYPES.stablepost.parts=PROP_TYPES.stablepost.parts.map(q=>q.slice());Object.assign(JOBNAME,{groom:'groom'});Object.assign(JOBACT,{groom:'Grooming the horses'});
defLin('stable',{name:'Stables',plot:[8,6],zone:4,fkey:'stall',cat:'shop'},[
 {n:'Paddock Stable',lv:0,tier:2,open:true,roof:'thatch',floor:'path',lvb:0,inc:2,cust:4,fin:[['stablepost',2,1,0,2],['hay',5,1,0,0],['hay',6,3,0,0],['barrel',1,3,0,0]],desc:'An open stable with a hitching rail and hay. Horses for sale, and nearby families can keep a horse.'},
 {n:'Livery Stable',lv:38,tier:3,wall:'planks',corner:'beam',roof:'shingle',floor:'path',lvb:1,inc:5,cust:8,needs:['water'],fin:[['stablepost',2,1,0,2],['hay',5,1,0,0],['barrel',1,3,0,0]],desc:'Stalls, a groom and a farrier. Travellers rent fresh horses here.'},
 {n:'Coaching Inn Stables',lv:52,tier:4,wall:'plaster',top:'plaster',corner:'beam',roof:'slate',floor:'cpath',lvb:2,inc:10,cust:12,needs:['water','safety'],fin:[['stablepost',2,1,0,2],['hay',5,1,0,0],['banner',6,3,0,0]],desc:'A busy coaching yard on the road. Messengers change horses here.'},
 {n:'Royal Mews',lv:68,tier:6,wall:'stone_brick',top:'stone_brick',corner:'stone_brick',roof:'slate',floor:'tfloor',win:'glass',lvb:4,inc:16,cust:16,needs:['water','safety','faith'],fin:[['stablepost',2,1,0,2],['banner',1,3,0,0],['banner',6,3,0,0]],desc:'The Crown\'s own stables. The finest horses in the realm.'}]);
SHOP_OF.stablepost='stable';SHOP_NAME.stable='Stables';
function openStable(p){if(document.pointerLockElement)document.exitPointerLock();inMenu=true;paused=true;setHud(false);const e=keeperOf(p);const L=p.lot?lotOf(p.lot):null;
  const rows=Object.entries(HORSE_BREEDS).map(([k,b])=>{const lk=!isCreative()&&town.level<b.lvl;const pr=isCreative()?0:Math.round(b.price*priceMul(e,p.id));
    return`<div class="recipe"><div><b>${b.n}</b><div class="need">${b.d} Gallop ${b.gallop}.</div></div><span>${lk?`<small>${TOWN_LEVELS[b.lvl-1].n}</small>`:`<button data-horse="${k}" data-price="${pr}">${myHorse&&myHorse.breed===k?'Owned':'Buy '+pr}</button>`}</span></div>`}).join('');
  showScreen(`<div class="panel wide"><div style="display:flex;justify-content:space-between;align-items:center"><h2>${(L&&L.name)||'Stables'}</h2><button class="btn sm" data-a="close">Leave</button></div>
  ${e?`<p><b>${e.v.name}</b>, the groom: "${greetLine(e)}"</p>`:'<p>The groom is out. You can still look at the horses.</p>'}
  <div class="stats"><div><b>${isCreative()?'free':law.purse}</b><span>your purse</span></div>${myHorse?`<div><b>${myHorse.name}</b><span>${HORSE_BREEDS[myHorse.breed].n} · bond ${Math.round(myHorse.bond*100)}%</span></div>`:''}</div>
  ${myHorse?'<p><button class="btn" data-a="brush">Brush and feed '+myHorse.name+' (2)</button><button class="btn" data-a="fetch">Have the groom bring '+myHorse.name+' here</button></p>':''}
  <h3>Horses for sale</h3>${rows}<p class="small">${myHorse?'Buying a new horse sends '+myHorse.name+' to graze in the Royal pastures.':'Your horse will wait outside. Press Y to mount; click the left stick to gallop.'}</p></div>`);
  scr.onclick=ev=>{const b=ev.target.closest('button');if(!b)return;sfx.ui();const d=b.dataset;if(d.a==='close'){closePanel();return}
    if(d.horse){if(myHorse&&myHorse.breed===d.horse)return;if(!pay(+d.price))return;town.coin+=isCreative()?0:Math.ceil(+d.price*.5);buyHorse(d.horse);closePanel();toast('horse','Meet '+myHorse.name+', your new '+HORSE_BREEDS[d.horse].n+'. Tap MOUNT to ride.',4500);G.horse=1;return}
    if(d.a==='brush'){if(!pay(2))return;myHorse.bond=Math.min(1,myHorse.bond+.06);myHorse.stam=100;openStable(p);return}
    if(d.a==='fetch'){myHorse.x=P.x+1.5;myHorse.z=P.z+1.5;const g=groundY(Math.floor(myHorse.x),Math.floor(myHorse.z));myHorse.y=g>0?g+1:P.y;syncHorseBtn();closePanel()}}}

/* ===================== CIVIC LIFE: AGE, SCHOOL, HEALTH, DEATH, RUBBISH, PARKS (Cities: Skylines 1 style) ===================== */
/* In Cities: Skylines a home's level reflects its residents' education, the land value and the services that reach it.
   Children go to elementary school, teens to high school and young adults to university. Garbage must be collected
   or it piles up, the dead must be carried to a cemetery, and parks raise land value and spirits.
   Here villagers age, go to school, visit healers and parks, and the town needs refuse carts and a churchyard. */
const EDU_NAMES=['Unlettered','Lettered','Learned','Scholar'];
const yearsPerDay=1/YEAR;   // one biological year per calendar year, across player, residents and away households
function lifeStage(e){const a=e.v.age??30;return a<13?'child':a<18?'youth':a<60?'adult':'elder'}
function lifeLabel(e){const a=Math.floor(e.v.age??30);const s={child:'Child',youth:'Youth',adult:'Adult',elder:'Elder'}[lifeStage(e)];return s+', '+a+' · '+EDU_NAMES[e.v.edu||0]}
defP('schoolhouse','Village School','Service',2,2,3,{coin:50,upkeep:2,lvl:2,svc:{t:'school',r:30},job:{k:'teacher',n:1},desc:'A schoolroom with a slate and benches. Children learn their letters here and become Lettered.'},[
 bx(0,0,0,1.9,1.4,1.9,K.wood),bx(0,1.4,0,2.1,.12,2.1,K.woodD),bx(0,1.52,0,1.6,.4,1.6,K.straw),bx(0,.6,-.96,.8,.5,.04,K.dark||[.15,.12,.1]),bx(-.6,0,-.96,.4,1.1,.06,K.woodD),bx(.6,1.95,0,.12,.5,.12,K.iron),bx(.6,2.45,0,.25,.2,.25,K.gold)]);
PROP_TYPES.schoolhouse.parts=PROP_TYPES.schoolhouse.parts.map(q=>q.slice());Object.assign(JOBNAME,{teacher:'teacher'});Object.assign(JOBACT,{teacher:'Teaching the children'});
defP('rubbish','Rubbish Heap','Hidden',1,1,1,{block:false,desc:'Rubbish nobody has collected. Place a Refuse Pit or Compost Yard nearby.'},[bx(-.15,0,0,.4,.35,.4,[.36,.3,.22]),bx(.2,0,.15,.35,.28,.35,[.3,.26,.2]),bx(0,.3,.05,.3,.2,.3,[.42,.36,.26])]);
PROP_TYPES.rubbish.parts=PROP_TYPES.rubbish.parts.map(q=>q.slice());
/* ---------- where things are ---------- */
function nearestSvc(t,x,z,maxd){let best=null,bd=maxd||60;for(const p of props){const s=p.t.svc;if(!s||s.t!==t||!svcLinked(p))continue;const d=Math.hypot(p.cx-x,p.cz-z);if(d<bd&&d<=(s.r||20)*1.6){bd=d;best=p}}return best}
const homeOf=e=>{const b=propById(e.v.home);return b?[b.cx,b.cz]:[e.x,e.z]};
/* ---------- what villagers want to do, by age and health ---------- */
function civicWant(e,want,hr){const v=e.v;const st=lifeStage(e);
  if(v.sick>0&&hr>=7&&hr<19&&want!=='sleep'){const[hx,hz]=homeOf(e);if(nearestSvc('health',hx,hz))return'healer'}
  if((v.age??30)>=6&&(st==='child'||st==='youth')&&(want==='work'||want==='idle')&&hr>=8&&hr<14&&!holyDay()){const[hx,hz]=homeOf(e);if((st==='child'&&nearestSvc('school',hx,hz))||(st==='youth'&&(v.edu||0)<2&&(nearestSvc('learn',hx,hz)||nearestSvc('school',hx,hz))))return'school';return'park'}
  if(st==='child'&&(want==='idle'||want==='social'||want==='work'))return'park';
  if(v.retired&&want==='work')return'social';
  return want}
function civicCase(e,dt,hr){const v=e.v;const[hx,hz]=homeOf(e);
  if(v.cur==='school'){const sch=lifeStage(e)==='child'?nearestSvc('school',hx,hz):(nearestSvc('learn',hx,hz)||nearestSvc('school',hx,hz));if(!sch){v.cur=null;return false}
    wander(e,dt,sch.cx,sch.cz+1.5,2.5,lifeStage(e)==='child'?'At school, learning letters':'Studying at the '+sch.t.label);if(Math.hypot(e.x-sch.cx,e.z-sch.cz)<4){v.schoolT=(v.schoolT||0)+dt}return true}
  if(v.cur==='healer'){const h=nearestSvc('health',hx,hz);if(!h){v.cur=null;return false}wander(e,dt,h.cx,h.cz+1.5,2,'Seeing the healer');if(Math.hypot(e.x-h.cx,e.z-h.cz)<4){v.healT=(v.healT||0)+dt;if(v.healT>25){v.sick=0;v.healT=0;v.cur=null;toast('cured',v.name+' was treated at the '+h.t.label+' and feels better.',2500)}}return true}
  if(v.cur==='park'){const pk=nearestSvc('green',e.x,e.z,40)||nearestSvc('social',e.x,e.z,40);if(!pk){wander(e,dt,hx,hz,6,lifeStage(e)==='child'?'Playing near home':'Taking the air');return true}
    wander(e,dt,pk.cx,pk.cz,4,lifeStage(e)==='child'?'Playing in the '+pk.t.label:'Relaxing in the '+pk.t.label);if(Math.hypot(e.x-pk.cx,e.z-pk.cz)<6)v.parkDay=dayCount;return true}
  return false}
/* shoppers and churchgoers step inside buildings with a door, then come back out */
function visitInside(e,dt){const v=e.v;if(v.inT>0){v.inT-=dt;if(v.inT<=0){e.hidden=false;v.inside=false;if(v.inDoor){e.x=v.inDoor[0];e.z=v.inDoor[1];e.y=v.inDoor[2]}v.inDoor=null}return true}return false}
function maybeGoInside(e){const v=e.v;if(v.cur!=='social'||Math.random()>.01)return;for(const l of lots){if(l.state!=='done'||!['general','bazaar','tavern','tailor','apothecary','chapel','stable'].includes(l.lin))continue;const hd=homeDoor({lot:l.id,cx:l.x,cz:l.z,y:l.y+1});if(!hd)continue;if(Math.hypot(hd.x+.5-e.x,hd.z+.5-e.z)<3){v.inDoor=[hd.x+.5,hd.z+.5,hd.y+.02];v.inT=15+Math.random()*25;e.hidden=true;v.inside=true;l.visits=(l.visits||0)+1;return}}}
/* ---------- the yearly round of life: ageing, school, births, deaths ---------- */
let civT=0,civDay=0;
function civicTick(dt){if(!running||!town.hall)return;for(const e of villagers()){if(e.v.age===undefined)e.v.age=18+Math.random()*27}
  civT-=dt;if(civT>0)return;civT=2;
  if(civDay!==dayCount){const first=!civDay;civDay=dayCount;if(!first)civicDaily()}
  rubbishTick()}
function civicDaily(){const V=villagers();
  for(const e of V){const v=e.v;v.age=(v.age??30)+yearsPerDay;
    if((v.age??30)>=6&&v.schoolT>20){v.schoolDays=(v.schoolDays||0)+1;v.schoolT=0;const st=lifeStage(e);
      if(st==='child'&&(v.edu||0)<1&&v.schoolDays>=3){v.edu=1;v.schoolDays=0;crier(v.name+' has learned to read and write.')}
      else if(st==='youth'&&(v.edu||0)<2&&v.schoolDays>=4){v.edu=Math.max(v.edu||0,1);if(v.schoolDays>=6){v.edu=2;v.schoolDays=0;crier(v.name+' finished at the Scriptorium and is now Learned.')}}}
    v.schoolT=0;
    if(v.retired&&v.job)v.job=null;}
  // death: old age, made worse by sickness without a healer
  for(const e of V){const v=e.v,[hx,hz]=homeOf(e);const p=oldAgeRisk70(v.age,v.sick>0,covered('health',hx,hz));if(Math.random()<p){v.deathCause69=v.sick>0?'illness in old age':'old age';villagerDies(e)}}
  // Resident relationships, shared homes and pregnancies use one family chain.
  townFamilyDaily66();
  for(const l of lots)if(l.grief&&dayCount-l.grief>4)l.grief=0}
function villagerDies(e){const v=e.v;const b=propById(v.home);const lot=b&&b.lot?lotOf(b.lot):null;const[hx,hz]=homeOf(e);e.dead=true;
  const yard=nearestSvc('deathcare',hx,hz);
  if(yard){crier(naturalDeathNotice69(e)+' Their body is awaiting collection for the churchyard.');const a=nearestNode(yard.cx,yard.cz,14),bn=nearestNode(hx,hz,14);if(a&&bn&&a!==bn)spawnRig('cart',a,bn,{cargo:'goods',hearse:true,coat:[.12,.1,.1]});if(lot)lot.mourn=dayCount}
  else{crier(naturalDeathNotice69(e)+' There is no churchyard nearby; their body needs a burial.');toast('grief',v.name+' died and there is no churchyard nearby. The family grieves. Place a Churchyard from Services.',5000);if(lot)lot.grief=dayCount}}
/* ---------- rubbish: every home makes some; refuse carts collect it ---------- */
let rubT=0;
function rubbishTick(){rubT-=2;if(rubT>0)return;rubT=20;const hr=gameHour();
  for(const l of lots){if(l.state!=='done')continue;const d=BP_DEF[l.plan];if(!d)continue;const res=d.beds?residentsOf(l).length:(d.cust?2:1);if(!res)continue;
    const make=res*(d.lvl<=0?1.3:d.lvl<=1?1:.75)*(polOn('recycle')?.7:1);l.trash=(l.trash||0)+make;
    const cx=l.x+(l.W>>1),cz=l.z+(l.D>>1);
    if(covered('refuse',cx,cz)&&l.trash>6&&hr>=6&&hr<18){const pit=nearestSvc('refuse',cx,cz,80);const a=pit&&nearestNode(pit.cx,pit.cz,14),bn=nearestNode(cx,cz,12);
      if(a&&bn&&a!==bn&&!rigs.some(r=>r.refuseLot===l.id))spawnRig('cart',a,bn,{cargo:'goods',refuse:true,refuseLot:l.id,coat:[.5,.42,.3]});else if(a&&bn&&a===bn){l.trash=0;syncRubbish(l)}}
    syncRubbish(l)}}
function syncRubbish(l){const want=l.trash>40?2:l.trash>20?1:0;const have=props.filter(p=>p.tid==='rubbish'&&p.lot===l.id);
  if(have.length>want){for(const p of have.slice(want))removeProp(p,false)}
  else if(have.length<want){const hd=homeDoor({lot:l.id,cx:l.x,cz:l.z,y:l.y+1});if(!hd)return;for(const[dx,dz]of[[1,0],[-1,0],[2,0],[-2,0]]){if(props.filter(p=>p.tid==='rubbish'&&p.lot===l.id).length>=want)break;const x=hd.x+dx,z=hd.z+dz;const g=groundY(x,z);if(g<0||roadG[x+z*SX])continue;if(canPlaceProp(PROP_TYPES.rubbish,x,g+1,z,0)===null)addProp('rubbish',x,g+1,z,0,{lot:l.id})}}}
/* refuse carts empty the heap when they arrive */
{const _ra=rigArrive;rigArrive=function(r){if(r.refuse&&!r.back){const l=lotOf(r.refuseLot);if(l){l.trash=0;syncRubbish(l)}}return _ra(r)}}
/* ---------- mood and land value effects ---------- */
function civicMood(e){const R=[];const b=propById(e.v.home);const l=b&&b.lot?lotOf(b.lot):null;const st=lifeStage(e);
  if(l){if(l.trash>40)R.push([-8,'Rubbish heaped by the door']);else if(l.trash>20)R.push([-4,'Rubbish piling up. No refuse cart comes']);
    if(l.grief)R.push([-12,'Grieving. There was no proper burial']);else if(l.mourn&&dayCount-l.mourn<=2)R.push([-3,'In mourning'])}
  if(e.v.parkDay===dayCount)R.push([3,st==='child'?'Played in the park':'A walk in the park']);
  if(st==='child'){const[hx,hz]=homeOf(e);if(!nearestSvc('school',hx,hz))R.push([-3,'No school for the children'])}
  if(e.v.retired)R.push([2,'Enjoying retirement']);
  return R}
function civicLV(x,z){let v=0;for(const l of lots){if(!l.trash||l.trash<20)continue;const d=Math.hypot(l.x-x,l.z-z);if(d<10)v-=(l.trash>40?10:5)*(1-d/10)}for(const l of lots){if(!l.grief)continue;if(Math.hypot(l.x-x,l.z-z)<12)v-=6}return v}
/* ---------- levelling up needs schooling, CS1 style ---------- */
function eduNeed(nd){if(!nd||!nd.lin)return 0;const L=nd.lvl;if(nd.cat==='home'||nd.cat==='dense'){if(nd.lin==='estate')return 1+L*.45;return Math.max(0,(L-1)*.55)}if(nd.cat==='office')return .6+L*.5;if(nd.cat==='shop')return Math.max(0,(L-1)*.45);if(nd.cat==='work')return Math.max(0,(L-2)*.45);return 0}
function lotEdu(l){const d=BP_DEF[l.plan];let ppl=[];if(d&&d.beds)ppl=residentsOf(l).filter(e=>lifeStage(e)!=='child');else ppl=villagers().filter(e=>{const j=e.v.job&&propById(e.v.job.pid);return j&&j.lot===l.id});if(!ppl.length)return null;return ppl.reduce((a,e)=>a+(e.v.edu||0),0)/ppl.length}
function civicNeeds(lot,nd){const out=[];const need=eduNeed(nd);if(need>0){const ed=lotEdu(lot);const d=BP_DEF[nd.id];out.push({ok:ed!==null&&ed>=need,t:(d&&d.beds?'Schooled residents':'Educated workers')+' (average '+(ed===null?'none':ed.toFixed(1))+' of '+need.toFixed(1)+')'})}
  if((lot.trash||0)>20)out.push({ok:false,t:'Clean streets: the rubbish must be collected'});if(lot.grief)out.push({ok:false,t:'The family needs time to grieve'});return out}
/* ---------- advice ---------- */
function civicAdvice(){const N=[];const V=villagers();const kids=V.filter(e=>lifeStage(e)==='child');if(kids.length&&!props.some(p=>p.t.svc&&p.t.svc.t==='school'))N.push(kids.length+' children have no school. Place a Village School in Services.');
  const dirty=lots.filter(l=>(l.trash||0)>20).length;if(dirty)N.push(dirty+' buildings have rubbish piling up. Place a Refuse Pit or Compost Yard.');
  if(lots.some(l=>l.grief))N.push('A family grieves without a burial. Place a Churchyard.');
  const sick=V.filter(e=>e.v.sick>0).length;if(sick>=2&&!props.some(p=>p.t.svc&&p.t.svc.t==='health'))N.push(sick+' villagers are sick and there is no healer.');return N}
{const _a=advisorExtra;advisorExtra=function(){return civicAdvice().concat(_a())}}


const ROAD_CATS=new Set(['Service','Work','Campus','Green']);const isRoadCell=(x,z)=>x>=0&&z>=0&&x<SX&&z<SZ&&roadG[x+z*SX]>0&&roadG[x+z*SX]!==3;function propNeedsRoad(t,lot){return!lot&&t&&ROAD_CATS.has(t.cat)&&t.id!=='hall'&&t.cat!=='Hidden'}
function cellsTouchRoad(cells){for(const[x,z]of cells)for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]])if(isRoadCell(x+dx,z+dz))return true;return false}
function cellsOnRoad(cells){return cells.some(([x,z])=>roadG[x+z*SX]>0)}
function planNeedsRoad(d){return d&&d.cat!=='wild'&&d.cat!=='custom'&&d.cat!=='isl'/* v113 claudeA */}
function planFrontOut(d,rot,x0,z0){const out=[];for(let u=1;u<d.W-1;u++){const[ru,rv]=rotUV(u,d.D,d.W,d.D,rot);out.push([x0+ru,z0+rv])}return out}
function planFrontOK(d,rot,x0,z0){return planFrontOut(d,rot,x0,z0).some(([x,z])=>isRoadCell(x,z))}

function snapPlanGhost(){if(!(bmOn&&bm.tool==='build'&&bm.sub==='plans'&&bm.ghost&&bm.planSel))return;const d=BP_DEF[bm.planSel];if(!planNeedsRoad(d))return;const r0=bm.propRot&3;const[w0,h0]=bpDims(d,r0);const ox=bm.ghost[0]+(w0>>1),oz=bm.ghost[1]+(h0>>1);let best=null;for(let r=0;r<4;r++){const[w,h]=bpDims(d,r);for(let dz=-4;dz<=4;dz++)for(let dx=-4;dx<=4;dx++){const cx=ox+dx,cz=oz+dz;const x0=cx-(w>>1),z0=cz-(h>>1);if(!planFrontOK(d,r,x0,z0))continue;const s=bpSite(bm.planSel,r,cx,cz);if(!s.ok)continue;const dd=dx*dx+dz*dz+(r===r0?0:.5);if(!best||dd<best.dd)best={dd,x0,z0,r}}}
if(best){bm.propRot=best.r;bm.ghost=[best.x0,best.z0]}}
function snapGhost(){snapPropGhost();snapPlanGhost()}
function gpAutoRot(cx,cz){const d=BP_DEF[gp.key];if(!planNeedsRoad(d))return;const ok=r=>{const[w,h]=bpDims(d,r);return planFrontOK(d,r,cx-(w>>1),cz-(h>>1))&&bpSite(gp.key,r,cx,cz).ok};if(ok(gp.rot))return;for(let r=0;r<4;r++)if(ok(r)){gp.rot=r;return}}
function propRoadMsg(t,x,z,rot){const cells=propCells(t,x,z,rot);if(cellsOnRoad(cells))return'Cannot build on a road';if(!propNeedsRoad(t,0))return null;if(!cellsTouchRoad(cells))return'Must touch a road or footpath';return null}
function planRoadMsg(type,rot,x0,z0){const d=BP_DEF[type];if(!planNeedsRoad(d))return null;if(!planFrontOK(d,rot,x0,z0))return'The front door must face a road or footpath';return null}
function propOnCells(cells){for(const i of cells){const x=i%SX,z=(i/SX)|0;const g=groundY(x,z);for(let y=g+1;y<=g+2;y++){const p=pcell.get(IDX(x,y,z));if(p&&p.t.block!==false&&p.t.cat!=='Hidden'&&!p.t.wild&&p.t.cat!=='Wild')return true}}return false}
let linkT=0;function roadLinkTick(dt){if(!running)return;linkT-=dt;if(linkT>0)return;linkT=3;let lost=0;for(const p of props){if(!propNeedsRoad(p.t,p.lot))continue;const was=!!p.noRoad;p.noRoad=!cellsTouchRoad(propCells(p.t,p.x,p.z,p.rot));if(p.noRoad&&!was&&p.t.svc)lost++}
for(const l of lots){if(l.state!=='done'){l.noRoad=false;continue}const d=BP_DEF[l.plan];if(d&&(d.cat==='wild'||d.cat==='custom')){l.noRoad=false;continue}l.noRoad=!cellsTouchRoad(lotCells(l))}
if(lost)toast('noroad',lost+' service'+(lost>1?'s have':' has')+' lost road access and stopped working. Reconnect with a road or footpath.',4500)}
function roadMood(e){const b=propById(e.v.home);const l=b&&b.lot?lotOf(b.lot):null;return l&&l.noRoad?[[-6,'No road to the house']]:[]}
function roadNeeds(lot){return lot.noRoad?[{ok:false,t:'Road access: the front must touch a road or footpath'}]:[]}
function svcLinked(p){if(p.noRoad)return false;if(p.lot){const l=lotOf(p.lot);if(l&&l.noRoad)return false}return true}
function roadAdvice(){const n=props.filter(p=>p.noRoad&&p.t.svc).length+lots.filter(l=>l.noRoad).length;return n?[n+' building'+(n>1?'s have':' has')+' no road access. Look for the red rings in Town View.']:[]}
{const _a=advisorExtra;advisorExtra=function(){return roadAdvice().concat(_a())}}
function drawNoRoad(a){if(!bmOn)return;const pulse=S.reduce?0:Math.sin(performance.now()/300)*.15;for(const p of props)if(p.noRoad){const y=groundY(Math.floor(p.cx),Math.floor(p.cz))+1.2;ringQ(a,p.cx,y,p.cz,1.4+pulse,[1,.3,.25,.75],.18)}
for(const l of lots)if(l.noRoad){const c=lw(l,l.W>>1,l.D>>1);if(!c)continue;const y=l.y+1.2;ringQ(a,c[0]+.5,y,c[1]+.5,Math.max(l.W,l.D)*.6+pulse,[1,.3,.25,.6],.18)}}

/* ===================== STEPPING INSIDE: Nintendo style interiors for every service ===================== */
/* Press Enter (or the Enter button) beside a service and the game cuts to a cosy room with a fixed camera.
   Walk with the joystick, walk up to people and tap Talk. Staff are the real villagers who hold that job.
   If nobody holds the job, or a hiring crisis has emptied the post, the room shows a Help Wanted notice. */
/* ---------- new jobs so every service has someone inside ---------- */
Object.assign(JOBNAME,{waterbearer:'water bearer',hermit:'hermit',alewife:'alewife',sexton:'sexton',raker:'raker',gardener:'gardener',teacher:'schoolteacher',groom:'groom',clerk:'clerk'});
Object.assign(JOBACT,{waterbearer:'Drawing water',hermit:'Keeping the shrine',alewife:'Brewing ale',sexton:'Tending the graves',raker:'Raking the midden',gardener:'Pruning the trees'});
for(const[id,k]of[['well','waterbearer'],['shrine','hermit'],['keg','alewife'],['graveyard','sexton'],['midden','raker'],['orchard','gardener'],['cloister','gardener']])if(PROP_TYPES[id]&&!PROP_TYPES[id].job){PROP_TYPES[id].job={k,n:1};PROP_TYPES[id].selfServe=true}
/* ---------- staffing, hiring crises and service levels ---------- */
const jobsName=k=>{const n=JOBNAME[k]||k;return /wife$/.test(n)?n.slice(0,-4)+'wives':/man$/.test(n)?n.slice(0,-3)+'men':n+'s'};
const NIGHT_ROLES=new Set(['healer','guard','constable','tapster','alewife','warden']);
function staffOf(p){return villagers().filter(e=>e.v.job&&e.v.job.pid===p.id)}
function crisisOn(p){const c=town.crisis;return !!(c&&c.until>dayCount&&p.t.job&&c.k===p.t.job.k)}
function svcWorks(p){if(!p.t.job)return true;if(p.coverDay===dayCount)return true;if(crisisOn(p))return !!p.t.selfServe;if(staffOf(p).length)return true;if(dayCount-(p.bornDay||0)<1)return true;return !!p.t.selfServe}
function svcMul(p){const lv=1+.2*((p.slv||1)-1);if(!p.t.job||p.coverDay===dayCount)return lv;const staffed=staffOf(p).length>0&&!crisisOn(p);return lv*(staffed||dayCount-(p.bornDay||0)<1?1:.6)}
{const _ap=addProp;addProp=function(...a){const p=_ap(...a);if(p&&p.bornDay===undefined)p.bornDay=dayCount;return p}}
const LVL_NAMES={well:['Village Well','Well House','Conduit House'],clinic:["Healers House",'Infirmary','Hospital of Saint Giles'],herbalist:['Herbalist Hut','Herb Garden House','Apothecary Hall'],watch:['Watch Post','Watch House','Guardhall'],
  school:['Scriptorium','Copy House','Great Scriptorium'],schoolhouse:['Village School','Grammar School','Cathedral School'],shrine:['Wayside Shrine','Hermitage','Holy Well Chapel'],graveyard:['Churchyard','Walled Churchyard','Charnel Yard'],
  keg:['Tavern Keg','Alehouse','Brewhouse'],market:['Market Stall','Market Row','Market Cross'],bucket:['Bucket Post','Fire Watch','Fire Brigade House'],midden:['Refuse Pit','Dung Yard','Rakers Yard'],compost:['Compost Yard','Muck Yard','Gong Farm'],
  orchard:['Orchard Grove','Walled Orchard','Pleasure Garden'],trade:['Trade Post','Trading House','Staple Hall']};
function svcName(p){const L=LVL_NAMES[p.tid];return L?L[Math.min(2,(p.slv||1)-1)]:p.t.label}
function upgradeCost(p){return Math.round(((p.t.coin||30)+40)*(p.slv||1)*1.4)}
function crisisDaily(){if(!town.hall)return;const c=town.crisis;if(c&&c.until<=dayCount){town.crisis=null;toast('crisis','The '+jobsName(c.k)+' are back at work. '+c.label+' is open again.',4000);crier('The '+jobsName(c.k)+' are back at work.')}
  if(town.crisis||isCreative()||gentleNow()||town.level<2)return;if(!town.nextCrisis)town.nextCrisis=dayCount+6;if(dayCount<town.nextCrisis)return;
  const C=props.filter(p=>p.t.svc&&p.t.job&&staffOf(p).length);if(!C.length){town.nextCrisis=dayCount+3;return}
  const p=C[(Math.random()*C.length)|0];const k=p.t.job.k;const m=Math.floor(((dayCount-1)%YEAR)/YEAR*12);const harvest=m>=6&&m<=8;
  const WHY={healer:'The healer has gone to nurse a fever in the next valley.',guard:'The watch have downed their spears over unpaid wages.',constable:'The constables have walked out over unpaid wages.',teacher:'The schoolteacher has sailed to the mainland to sit an examination.',scribe:'The scribes have gone to copy a charter for a lord across the water.',
    merchant:'The stallholders have shut up shop to follow a travelling fair.',shopkeeper:'The shopkeepers have shut up shop to follow a travelling fair.',tapster:'The tapsters have quit after a brawl.',alewife:'The alewife has gone to her sister\'s wedding.',sexton:'The sexton will not dig while fever is about.',
    waterbearer:'The water bearer has hurt her back.',hermit:'The hermit has gone on pilgrimage.',warden:'The fire wardens have gone to fight a heath fire inland.',raker:'The rakers refuse the work for the pay.',gardener:'The gardener has gone to graft trees for a manor.',trader:'The trader is stuck on the mainland by storms.',groom:'The groom has gone to a horse fair.'};
  const why=harvest?'Harvest call: every spare hand is in the fields, and the '+jobsName(k)+' went with them.':(WHY[k]||'The '+jobsName(k)+' have left for better pay elsewhere.');
  town.crisis={k,svc:p.t.svc.t,label:svcName(p),until:dayCount+2+((Math.random()*2)|0),why,bounty:20+town.level*12};town.nextCrisis=dayCount+11+((Math.random()*8)|0);
  toast('crisis','Hiring crisis! '+why+' Pay a hiring bounty at the Help Wanted notice inside, or wait it out.',6500);crier('Hiring crisis: '+why);town.anaVer=-1;rebuildSvcCache()}
function endCrisis(paid){const c=town.crisis;if(!c)return;town.crisis=null;if(paid){town.coin-=c.bounty;crier('A hiring bounty brought new '+jobsName(c.k)+'.')}rebuildSvcCache();town.anaVer=-1}
let inDay=0;function insideDaily(){if(inDay===dayCount)return;inDay=dayCount;crisisDaily()}
/* ---------- what can be entered ---------- */
const LOT_KIND={general:'shop',bazaar:'shop',tavern:'tavern',tailor:'tailor',apothecary:'apothecary',chapel:'chapel',stable:'stable',guild:'office',timber:'workshop',stone:'workshop',forge:'workshop'};
const PROP_KIND={well:'well',market:'stall',shrine:'shrine',keg:'alehouse',watch:'watch',clinic:'clinic',herbalist:'herbalist',graveyard:'churchyard',bucket:'firepost',school:'scriptorium',schoolhouse:'school',trade:'tradepost',midden:'midden',compost:'midden',orchard:'garden',cloister:'garden',
  lecture:'campus',guildschool:'campus',library:'library',refectory:'tavern',tourney:'yard',smithy:'workshop',tannery:'workshop',mill:'workshop'};
function enterTarget(p){if(!p)return null;if(p.lot){const l=lotOf(p.lot);if(l&&l.state==='done'&&(LOT_KIND[l.lin]||l.player))return{lot:l};return null}return PROP_KIND[p.tid]&&p.tid!=='graveyard'?{p}:null}
/* ---------- room layouts: [prop, x, z, rot, min level] ---------- */
const LAY={
  well:{yard:1,W:9,D:7,furn:[['well',3.5,2],['barrel',1,1],['barrel',7,1],['planter',1,5],['planter',7,5],['raincol',7,3,0,2],['banner',1,3,0,3]],spots:[[6.2,3.2]],act:'well'},
  stall:{yard:1,W:9,D:7,furn:[['market',3.5,1.6],['barrel',1,1],['hay',7,1],['market',6.5,4,0,2],['market',1,4,0,3],['banner',8,5,0,2]],spots:[[4.5,1.1],[7.5,3.6],[2,3.6]]},
  shrine:{yard:1,W:9,D:8,furn:[['shrine',4,1],['planter',2,1],['planter',6,1],['stool',2,4],['stool',3.5,4],['stool',5,4],['stool',6.5,4],['torch',1,1,0,2],['torch',7.5,1,0,2],['banner',4,0.2,0,3]],spots:[[5.5,1.6]],act:'pray'},
  alehouse:{W:9,D:7,floor:[.42,.3,.2],furn:[['keg',2,1],['keg',3,1],['keg',4,1,0,2],['table',2,4],['stool',1.5,5],['stool',3.5,5],['table',6,4],['stool',5.5,5],['stool',7.5,5],['hearth',7.5,1],['torch',6,1,0,2]],spots:[[3,2.2]],act:'ale'},
  watch:{W:9,D:7,wall:[.5,.5,.52],furn:[['watch',1.5,1],['chest',4,1],['table',5.5,1],['stool',6,2.3],['banner',8,1],['torch',3,1],['chest',1,5,0,2],['banner',4,0.2,0,3]],spots:[[3,2.4],[6.5,2.6],[2,3.6]]},
  clinic:{W:10,D:8,wall:[.86,.82,.72],floor:[.7,.62,.5],furn:[['bed',0.7,1],['bed',0.7,4],['bed',8.3,1],['bed',8.3,4,0,2],['bed',2.2,1,0,2],['bed',6.8,1,0,3],['shelf',4,0.6],['shelf',5,0.6],['hearth',9,6.2],['planter',1,6.5],['herbalist',4,2.4,0,3]],spots:[[4.5,2],[6.5,3.5],[3,3.5]],act:'heal',beds:1},
  herbalist:{W:9,D:7,furn:[['herbalist',3.5,1],['shelf',1,0.6],['shelf',2,0.6],['planter',7,1],['planter',7,2],['barrel',1,5],['bed',7.6,4,0,2],['shelf',6,0.6,0,3]],spots:[[6,2],[4.5,3.6]],act:'heal'},
  churchyard:{yard:1,W:12,D:9,furn:[['shrine',5.5,0.6],['planter',1,0.6],['planter',10,0.6],['torch',4,0.6,0,2],['torch',7,0.6,0,2],['banner',5.5,0.1,0,3]],spots:[[7.5,2]],graves:1},
  firepost:{yard:1,W:9,D:7,furn:[['bucket',3.5,1.5],['barrel',1,1],['barrel',2,1],['barrel',6,1],['raincol',7.5,1],['bucket',5,1.5,0,2],['barrel',1,5,0,3]],spots:[[4.5,2.8],[6.5,3.2]]},
  scriptorium:{W:9,D:7,wall:[.8,.74,.62],furn:[['school',3.5,1],['shelf',1,0.6],['shelf',7.5,0.6],['table',1.2,3.5],['stool',1.7,4.6],['table',5.8,3.5],['stool',6.3,4.6],['table',3.5,5,0,2],['torch',8,3],['shelf',2,0.6,0,3]],spots:[[4.5,2.2],[2.2,3]],act:'lesson'},
  school:{W:10,D:8,wall:[.78,.72,.6],furn:[['table',4,1],['shelf',1,0.6],['shelf',8.5,0.6],['stool',2,3.5],['stool',3.5,3.5],['stool',5,3.5],['stool',6.5,3.5],['stool',2,5],['stool',3.5,5],['stool',5,5,0,2],['stool',6.5,5,0,2],['noticeboard',8,1],['shelf',2,0.6,0,3]],spots:[[5,0.8]],kidSeats:[[2.5,3.5],[4,3.5],[5.5,3.5],[7,3.5],[2.5,5],[4,5],[5.5,5],[7,5]],act:'lesson'},
  tradepost:{W:10,D:7,furn:[['trade',3.5,1],['chest',1,1],['chest',1,2],['barrel',8,1],['barrel',8.5,2.2],['banner',7,0.4],['hay',1,5,0,2],['chest',8,5,0,3]],spots:[[7,2.6]]},
  midden:{yard:1,W:9,D:7,furn:[['midden',3.5,1.4],['hay',1,1],['barrel',7,1],['compost',6,4,0,2]],spots:[[6,2.4]]},
  garden:{yard:1,W:10,D:8,furn:[['orchard',1.5,1],['orchard',6.5,1],['planter',4,1],['planter',5,1],['stool',3,5],['stool',6,5],['orchard',4,3.5,0,2],['planter',1,6,0,3],['planter',8,6,0,3]],spots:[[5,3]],act:'fruit'},
  campus:{W:11,D:8,wall:[.78,.72,.62],furn:[['shelf',1,0.6],['shelf',2,0.6],['shelf',8,0.6],['shelf',9,0.6],['table',4.5,1.2],['table',2,4],['table',7,4],['stool',2.5,5.2],['stool',7.5,5.2],['banner',5,0.2]],spots:[[5.5,2.4],[3,3],[8,3]],act:'lesson'},
  library:{W:10,D:8,wall:[.6,.45,.3],furn:[['shelf',1,0.6],['shelf',2,0.6],['shelf',3,0.6],['shelf',6,0.6],['shelf',7,0.6],['shelf',8,0.6],['table',4,3],['stool',4.5,4.2],['torch',9,3],['rug',4,5]],spots:[[5,2]],act:'lesson'},
  yard:{yard:1,W:12,D:9,furn:[['banner',1,0.4],['banner',10,0.4],['hay',1,7],['stool',4,6],['stool',6,6],['stool',8,6]],spots:[[6,3],[4,3.5],[8,3.5]]},
  workshop:{W:10,D:7,floor:[.45,.38,.3],furn:[['barrel',1,1],['hay',8.5,1],['barrel',1,5],['chest',8.5,5]],spots:[[5,3],[3,3.4],[7,3.4]]},
  shop:{W:10,D:7,furn:[['genstore',4,1.2],['shelf',1,0.6],['shelf',2,0.6],['shelf',7,0.6],['shelf',8,0.6],['barrel',1,4],['barrel',8.5,4],['rug',4,4.2],['genstore',7,3,0,2],['banner',4.5,0.2,0,3]],spots:[[5,0.75],[8,2.6]],act:'trade'},
  tavern:{W:11,D:8,floor:[.42,.3,.2],furn:[['taverncounter',4,1.2],['hearth',9.5,0.8],['table',1.5,4],['chair',1,5.2],['chair',3,5.2],['table',6.5,4],['chair',6,5.2],['chair',8,5.2],['stool',4,2.6],['stool',6,2.6],['torch',1,1],['banner',8,0.2,0,2]],spots:[[5.5,0.75]],act:'ale'},
  tailor:{W:9,D:7,wall:[.82,.7,.68],furn:[['tailorbench',3.5,1.2],['rug',3.5,3.6],['banner',1,0.4],['banner',7.5,0.4],['shelf',1,2],['chest',7.5,2]],spots:[[4.5,0.75]],act:'trade'},
  apothecary:{W:9,D:7,furn:[['herbalist',3.5,1],['shelf',1,0.6],['shelf',2,0.6],['shelf',6.5,0.6],['bed',7.6,3.8],['planter',1,5]],spots:[[6,2],[2.5,3]],act:'heal'},
  chapel:{W:10,D:9,wall:[.72,.72,.74],floor:[.6,.58,.56],furn:[['altar',4.5,1],['banner',2.5,0.3],['banner',6.5,0.3],['torch',1,1],['torch',8.5,1],['stool',2,4],['stool',3.5,4],['stool',5.5,4],['stool',7,4],['stool',2,5.6],['stool',3.5,5.6],['stool',5.5,5.6],['stool',7,5.6]],spots:[[5,0.6]],act:'pray'},
  stable:{yard:1,W:12,D:9,furn:[['stablepost',2,1],['hay',1,4],['hay',2,4],['hay',10,1],['barrel',10,2.2]],spots:[[3,2.4]],horses:[[6.5,2.2],[9,4],[6,6]],act:'trade'},
  office:{W:10,D:7,wall:[.74,.7,.66],furn:[['ledger',1.5,1.2],['ledger',6.5,1.2],['shelf',4.5,0.6],['shelf',5.5,0.6],['chest',1,5],['banner',8.5,4.6]],spots:[[2.5,0.75],[7.5,0.75]]}};
/* scene builder */
function sceneOf(T){const lot=T.lot||null,p0=T.p||null;let kind=lot?(lot.player?'home':LOT_KIND[lot.lin]):PROP_KIND[p0.tid];const L=LAY[kind]||LAY.workshop;
  const ps=lot?props.filter(q=>q.lot===lot.id):[p0];const main=ps.find(q=>q.t.svc)||ps.find(q=>q.t.job)||ps[0];
  const lvl=lot?((BP_DEF[lot.plan]&&BP_DEF[lot.plan].lvl)||0)+1:(p0.slv||1);
  const sc={kind,lot,p:main,props:ps,W:L.W,D:L.D,yard:!!L.yard,floor:L.floor||(L.yard?[.36,.55,.26]:[.62,.47,.3]),wall:L.wall||[.66,.52,.36],lvl,furn:[],npcs:[],notes:[],graves:[],horses:[],L};
  sc.title=lot?lot.name:svcName(p0);
  for(const f of L.furn){if((f[4]||1)>lvl)continue;if(!PROP_TYPES[f[0]])continue;sc.furn.push({t:PROP_TYPES[f[0]],x:f[1],z:f[2],rot:f[3]||0})}
  if(kind==='workshop'&&main&&!sc.furn.some(f=>f.t===main.t)){sc.furn.push({t:main.t,x:(L.W-main.t.w)/2,z:1.2,rot:0})}
  if(kind==='campus'&&main&&main.t.w<=3)sc.furn.push({t:main.t,x:(L.W-main.t.w)/2,z:1.4,rot:0,hide:main.t.h>2.4});
  if(kind==='yard'&&main)sc.furn.push({t:main.t,x:(L.W-main.t.w)/2,z:3,rot:0});
  sc.furn=sc.furn.filter(f=>!f.hide);
  const hr=gameHour(),night=hr<6||hr>=21;sc.night=night;
  /* staff: the real villagers who hold these jobs */
  const staff=[];for(const q of ps)if(q.t.job)for(const e of staffOf(q))staff.push([e,q]);
  const cr=ps.find(q=>crisisOn(q));sc.crisis=cr?town.crisis:null;
  let si=0;for(const[e,q]of staff){if(cr&&crisisOn(q))continue;if(night&&!NIGHT_ROLES.has(q.t.job.k))continue;const sp=L.spots[si]||[1.5+si*1.4,3];si++;
    sc.npcs.push({e,name:e.v.name,role:q.t.job.k,staff:true,prop:q,x:sp[0],z:sp[1],yaw:0,kid:(e.v.age??30)<13,a:Math.random()*6})}
  const jobsHere=ps.filter(q=>q.t.job).reduce((a,q)=>a+slotN(q),0);
  if(cr)sc.notes.push({x:L.W-1.6,z:L.D-1.6,kind:'crisis'});else if(!sc.npcs.some(n=>n.staff)&&jobsHere&&!night)sc.notes.push({x:L.W-1.6,z:L.D-1.6,kind:'wanted'});else if(night&&!sc.npcs.some(n=>n.staff))sc.notes.push({x:L.W-1.6,z:L.D-1.6,kind:'closed'});
  /* visitors: people who are inside this building right now, or here for the service */
  const cx=main?main.cx:lot.x+lot.W/2,cz=main?main.cz:lot.z+lot.D/2;const vis=[];
  for(const e of villagers()){if(staff.some(s=>s[0]===e))continue;const v=e.v;let here=false;
    if(lot&&e.hidden&&v.inDoor&&Math.hypot(v.inDoor[0]-cx,v.inDoor[1]-cz)<8)here=true;
    else if(Math.hypot(e.x-cx,e.z-cz)<5.5&&!e.hidden&&(v.cur==='school'||v.cur==='healer'||v.cur==='social'||v.cur==='park'))here=true;
    if(here)vis.push(e);if(vis.length>=5)break}
  const seats=L.kidSeats||[];let vi=0,ki=0;
  for(const e of vis){const kid=(e.v.age??30)<13;let sp;
    if(kid&&ki<seats.length)sp=seats[ki++];else if(L.beds&&e.v.sick>0){const b=sc.furn.filter(f=>f.t.id==='bed')[vi%3];sp=b?[b.x+(b.x<L.W/2?1.4:-.4),b.z+1]:[3,4]}else{sp=[1.6+((vi*2.3)%(L.W-3)),L.D-2.3-(vi%2)*1.1]}
    vi++;sc.npcs.push({e,name:e.v.name,role:'visitor',staff:false,x:sp[0],z:sp[1],yaw:Math.PI,kid,a:Math.random()*6})}
  if(L.graves){const G=(town.graves||[]).slice(-24);G.forEach((g,i)=>sc.graves.push({g,x:1.5+(i%8)*1.2,z:3+Math.floor(i/8)*1.6}))}
  if(L.horses){const n=Math.min(L.horses.length,1+lvl);for(let i=0;i<n;i++)sc.horses.push({x:L.horses[i][0],z:L.horses[i][1],yaw:i*1.3,coat:[[.42,.3,.2],[.25,.2,.15],[.75,.7,.6]][i%3]})}
  if(kind==='home'){sc.title='Your house: '+lot.name;sc.acts=homeActs(sc)}
  return sc}
/* ---------- state ---------- */
const IN={on:false,entering65:false,sc:null,px:0,pz:0,yaw:Math.PI,anim:0,near:null,dlg:null,fromTV:false,back:null,t:0,ex:0};
function enterInterior(T,fromTV){if(!T||IN.on||IN.entering65||(!T.lot&&!T.p))return;/* v102 lead fix: a target with neither a lot nor a prop used to throw in sceneOf (SYSTEMS-AUDIT bugs) */const transition65=IN.transition65=(IN.transition65||0)+1;const sc=sceneOf(T);/* v106.1 codex: intentional cursor release belongs to the room transition, not Pause. */IN.entering65=true;if(document.pointerLockElement)document.exitPointerLock();
  IN.fromTV=!!(fromTV||bmOn);if(bmOn)exitTV();IN.back={x:P.x,y:P.y,z:P.z,yaw:P.yaw};
  const f=$('#fade');f.style.transition='opacity .22s';f.style.opacity='1';sfx.ui&&sfx.ui();
  setTimeout(()=>{if(IN.transition65!==transition65)return;IN.entering65=false;IN.leaving65=false;IN.sc=sc;IN.on=true;IN.px=sc.W/2;IN.pz=sc.D-.7;IN.yaw=0;IN.near=null;IN.t=0;IN.ex=IN.px;document.body.classList.add('inside');inMenu=false;paused=false;setHud(true);inUI(true);
    f.style.opacity='0';setTimeout(()=>f.style.transition='',300);
    const n=sc.npcs.filter(q=>q.staff).length;toast('inside',sc.title+(sc.crisis?'. The post is empty: '+sc.crisis.why:n?'. '+n+' at work today.':''),3200);G.inside=1},230)}
function exitInterior(){if(!IN.on||IN.leaving65)return;IN.leaving65=true;const transition65=IN.transition65=(IN.transition65||0)+1;closeDlg();const f=$('#fade');f.style.transition='opacity .22s';f.style.opacity='1';
  setTimeout(()=>{if(IN.transition65!==transition65)return;IN.leaving65=false;IN.on=false;IN.sc=null;document.body.classList.remove('inside');inUI(false);if(IN.back){P.x=IN.back.x;P.y=IN.back.y;P.z=IN.back.z;P.yaw=IN.back.yaw}P.vx=P.vz=0;
    if(IN.fromTV)enterTV();f.style.opacity='0';setTimeout(()=>f.style.transition='',300)},230)}
/* ---------- UI: header, Talk button, dialogue box ---------- */
function inUI(on){let u=$('#inUI');if(!u){u=document.createElement('div');u.id='inUI';u.innerHTML=`<div id="inTop"><b id="inTitle"></b><span id="inSub"></span><button class="hbtn" id="inLeave">Leave</button></div><button id="inA" class="hidden"><i>A</i><span>Talk</span></button><div id="dlg" class="hidden"><em id="dlgName"></em><p id="dlgText"></p><i id="dlgMore">&#9660;</i><div id="dlgCh"></div></div>`;document.body.appendChild(u);
    const tap=(el,fn)=>{el.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();audioInit&&audioInit();fn()})};
    tap($('#inLeave'),()=>exitInterior());tap($('#inA'),()=>inAct());tap($('#dlg'),()=>dlgTap())}
  u.classList.toggle('hidden',!on);if(on)inHeader()}
function inHeader(){const sc=IN.sc;if(!sc)return;$('#inTitle').textContent=sc.title;const st=''.repeat(Math.min(3,sc.lvl))+(sc.lot?'':''.repeat(Math.max(0,3-sc.lvl)));
  const staffN=sc.npcs.filter(n=>n.staff).length;if(sc.kind==='home'){$('#inSub').innerHTML=' · safe house';return}$('#inSub').innerHTML=' '+st+' · '+(sc.crisis?'<span class="bad">Hiring crisis</span>':sc.night&&!staffN?'Closed for the night':staffN+' staff')}
let DLG=null;
function say(name,lines,choices,done){DLG={name,lines:Array.isArray(lines)?lines:[lines],i:0,ch:0,choices:choices||null,done,shown:0,full:false};$('#dlg').classList.remove('hidden');$('#inA').classList.add('hidden');dlgShow()}
function dlgShow(){const d=DLG;$('#dlgName').textContent=d.name||'';d.shown=0;d.full=!!S.reduce;$('#dlgCh').innerHTML='';$('#dlgText').textContent=d.full?d.lines[d.i]:'';$('#dlgMore').style.visibility='hidden';if(d.full)dlgEnd()}
function dlgEnd(){const d=DLG;d.full=true;$('#dlgText').textContent=d.lines[d.i];const last=d.i>=d.lines.length-1;$('#dlgMore').style.visibility=last&&d.choices?'hidden':'visible';
  if(last&&d.choices){const box=$('#dlgCh');box.innerHTML='';d.choices.forEach((c,k)=>{const b=document.createElement('button');b.className='dch';b.innerHTML=c.t;b.addEventListener('pointerdown',ev=>{ev.preventDefault();ev.stopPropagation();sfx.ui&&sfx.ui();const fn=c.fn;closeDlg();if(fn)fn()});box.appendChild(b)})}}
function dlgTap(){const d=DLG;if(!d)return;if(!d.full){dlgEnd();return}if(d.i<d.lines.length-1){d.i++;dlgShow();return}if(d.choices)return;const fn=d.done;closeDlg();if(fn)fn()}
function closeDlg(){DLG=null;const b=$('#dlg');if(b)b.classList.add('hidden');const c=$('#dlgCh');if(c)c.innerHTML=''}
function dlgTick(dt){const d=DLG;if(!d||d.full)return;d.shown+=dt*55;const s=d.lines[d.i];const n=Math.min(s.length,Math.floor(d.shown));$('#dlgText').textContent=s.slice(0,n);if(n>=s.length)dlgEnd()}
/* ---------- movement, collisions and the nearest person ---------- */
function inBlocked(x,z){const sc=IN.sc,r=.3;if(x<r+.15||x>sc.W-r-.15)return true;if(z<r+.2)return true;if(z>sc.D-.2&&Math.abs(x-sc.W/2)>.9)return true;
  for(const f of sc.furn){if(f.t.id==='rug'||f.t.block===false)continue;const[w,d]=propRotDims(f.t,f.rot);if(x>f.x-r&&x<f.x+w+r&&z>f.z-r&&z<f.z+d+r)return true}
  for(const n of sc.npcs)if(Math.hypot(n.x-x,n.z-z)<.55)return true;
  for(const h of sc.horses)if(Math.hypot(h.x-x,h.z-z)<.9)return true;return false}
function interiorTick(dt){const sc=IN.sc;if(!sc)return;IN.t+=dt;insideDaily();dlgTick(dt);
  let[kx,kz]=kbMove();let ix=inp.mx+kx,iz=inp.mz+kz;const mag=Math.hypot(ix,iz);if(mag>1){ix/=mag;iz/=mag}
  const moving=mag>.08&&!DLG;if(moving){const sp=(P.sprint?4:2.8)*dt;const nx=IN.px+ix*sp,nz=IN.pz-iz*sp;if(!inBlocked(nx,IN.pz))IN.px=nx;if(!inBlocked(IN.px,nz))IN.pz=nz;
    const ty=Math.atan2(-ix,iz);let d=ty-IN.yaw;while(d>Math.PI)d-=6.2832;while(d<-Math.PI)d+=6.2832;IN.yaw+=d*Math.min(1,12*dt);IN.anim+=dt*5.4}
  IN.mv=moving?1:0;if(IN.pz>sc.D+.05){exitInterior();return}
  /* nearest thing to talk to */
  let best=null,bd=1.9;const look=(o,x,z)=>{const d=Math.hypot(x-IN.px,z-IN.pz);if(d<bd){bd=d;best=o}};
  for(const n of sc.npcs)look({npc:n},n.x,n.z);for(const n of sc.notes)look({note:n},n.x+.5,n.z+.3);for(const g of sc.graves)look({grave:g},g.x,g.z);for(const a of sc.acts||[])look({act:a},a.x,a.z);
  if(sc.L.act&&!best){const m=sc.furn.find(f=>f.t===sc.p?.t)||sc.furn[0];if(m){const[w,d]=propRotDims(m.t,m.rot);look({use:m},m.x+w/2,m.z+d/2+.4)}}
  for(const h of sc.horses)look({horse:h},h.x,h.z);
  IN.near=best;const a=$('#inA');if(a){const lbl=best?(best.act?best.act.label:best.npc?'Talk to '+best.npc.name:best.note?'Read the notice':best.grave?'Read the stone':best.horse?'Pat the horse':ACT_LABEL[sc.L.act]||'Use'):'';a.classList.toggle('hidden',!best||!!DLG);a.querySelector('span').textContent=lbl}
  for(const n of sc.npcs){n.a+=dt;const d=Math.hypot(n.x-IN.px,n.z-IN.pz);const want=d<3.2||(DLG&&DLG.npc===n)?Math.atan2(-(IN.px-n.x),-(IN.pz-n.z)):(n.staff?0:Math.PI);let dd=want-n.yaw;while(dd>Math.PI)dd-=6.2832;while(dd<-Math.PI)dd+=6.2832;n.yaw+=dd*Math.min(1,4*dt)}
  if(P.social!==undefined)P.social=Math.min(100,P.social+(sc.npcs.length?.15:0)*dt)}
const ACT_LABEL={well:'Draw water',pray:'Kneel and pray',ale:'Pour a cup',heal:'Rest a while',lesson:'Read a book',fruit:'Pick fruit',trade:'Look at the goods'};
/* ---------- talking ---------- */
const pickOne=a=>a[(Math.random()*a.length)|0];
function inAct(){const b=IN.near;if(!b||DLG)return;sfx.ui&&sfx.ui();
  if(b.act)return b.act.fn();
  if(b.npc)return talkTo(b.npc);
  if(b.note)return readNote(b.note);
  if(b.grave)return say('Headstone',['Here lies '+b.grave.g.n+', aged '+b.grave.g.age+'.',b.grave.g.job?'They were the village '+b.grave.g.job+'.':'Rest well, friend.']);
  if(b.horse)return say('',['The horse nuzzles your hand and snorts happily.']);
  if(b.use)return selfServe()}
function cost(n,fn){n=svcPrice(n);if(isCreative()){fn();return}if(law.purse<n){say('',["You don't have "+n+' coins in your purse.']);return}law.purse-=n;town.coin+=n;ledger('spent',n);fn()}
function selfServe(){const k=IN.sc.L.act;
  if(k==='well'){P.thirst=100;law.dirt=0;if(P.hyg!==undefined)P.hyg=100;sfx.drink&&sfx.drink();say('',['You draw a cold bucket, drink deep and splash your face. Refreshed and clean.'])}
  else if(k==='pray'){P.blessDay=dayCount;if(P.fun!==undefined)P.fun=Math.min(100,P.fun+15);say('',['You kneel for a quiet moment. You feel calmer.'])}
  else if(k==='ale')cost(2,()=>{if(P.fun!==undefined)P.fun=Math.min(100,P.fun+20);P.thirst=Math.min(100,P.thirst+15);say('',['You pour yourself a cup and leave two coins on the barrel. Not bad at all.'])});
  else if(k==='heal'){P.hp=Math.min(100,P.hp+15);say('',['You sit on a clean cot for a while. You feel a little better.'])}
  else if(k==='lesson'){addXP('scholarship',5);if(P.fun!==undefined)P.fun=Math.min(100,P.fun+8);say('',[pickOne(TIPS)])}
  else if(k==='fruit')fruitOnce();
  else if(k==='trade'){const q=IN.sc.props.find(q=>shopKind(q));if(q)openShop(q);else say('',['Nobody is here to sell to you.'])}}
function fruitOnce(){if(town.fruitDay===dayCount){say('',['The low branches are bare. Come back tomorrow.']);return}town.fruitDay=dayCount;giveItem('berries',3,true);say('',['You pick a handful of fruit. Three berries go in your bag.'])}
const TIPS=['A book on farming: fields rest one year in three. Leave fallow land alone and it comes back richer.','A ledger of the town: houses grow when they have water, a market and happy families nearby.','A herbal: a healer near crowded homes keeps fevers from spreading.','A chronicle: towns joined to the Ferry Road get traders and new settlers far faster.','A book of law: if you are caught stealing, pay the fine quickly and your standing recovers.','A bestiary: the Pale of the deep woods fear fire. Torches and walls keep them out.','A ledger: they say the miller buys goods without asking where they came from.'];
function readNote(n){const c=town.crisis,sc=IN.sc;
  const job=(sc.props.find(q=>q.t.job&&slotN(q)>0&&(!c||n.kind!=='crisis'||q.t.job.k===c.k))||{t:{}}).t.job;
  const cover=(mul)=>{const k=job&&job.k;if(!k||!JOBS[k])return null;const key='w'+(sc.lot?sc.lot.id:sc.p.id)+':'+k;return{t:'Work the shift yourself ('+(mul>1.9?'double':'extra')+' pay)',fn:()=>{const hc=hireCheck(k,key);if(!hc.ok){say('Help Wanted',[hc.why]);return}playMini(k,{title:sc.title,key,mul},(fraction)=>{if(fraction>=.35){for(const q of sc.props)if(q.t.job&&q.t.job.k===k)q.coverDay=dayCount;rebuildSvcCache();town.anaVer=-1;IN.sc=sceneOf(sc.lot?{lot:sc.lot}:{p:sc.p});inHeader();say('',['You covered the post. The '+sc.title+' works for the rest of today.'])}else say('',['You helped, but the post still needs a full shift. The hiring notice remains.'])})}}};
  if(n.kind==='crisis'&&c){const can=isCreative()||town.coin>=c.bounty;say('Help Wanted',['HELP WANTED. '+c.why,'The post is empty until day '+c.until+'. A hiring bounty from the town chest would bring new hands today.'],[{t:'Pay the bounty ('+c.bounty+' coins)'+(can?'':' (not enough)'),fn:()=>{if(!can){say('',['The town chest is short.']);return}endCrisis(!isCreative());IN.sc=sceneOf(sc.lot?{lot:sc.lot}:{p:sc.p});inHeader();say('',['Word goes round fast. New '+jobsName(c.k)+' turn up within the hour.'])}},{t:'Wait it out',fn:null}].concat(cover(2)?[cover(2)]:[]));return}
  if(n.kind==='closed'){say('Sign',['Closed for the night. Open again at first light.']);return}
  const free=town.unemp||0;say('Help Wanted',['HELP WANTED. Nobody holds this post. Self-service places offer reduced reach; staffed services need a worker or a covered shift.',free?free+' villager'+(free>1?'s are':' is')+' out of work. They should take the post soon.':'Every grown villager already has work. Build more homes so new families can move in.'],cover(1.5)?[cover(1.5),{t:'Leave it',fn:null}]:null)}
function roleLines(n){const sc=IN.sc,e=n.e,v=e.v,k=n.role,svcT=sc.p&&sc.p.t.svc?sc.p.t.svc.t:null;const near=svcT?lots.filter(l=>l.state==='done'&&coverAt(svcT,l)).length:0;
  const sick=villagers().filter(x=>x.v.sick>0);
  const L={healer:[sick.length?sick.length+' folk are sick in town: '+sick.slice(0,3).map(x=>x.v.name).join(', ')+'. I see them here when they come.':'Nobody is sick today, thank the saints.'],
    waterbearer:['The water is sweet this year. '+near+' households draw from this well.'],hermit:['Sit, stranger. The island is loud. Here it is quiet.'],
    guard:[town.bounty>0?'You have a price on your head, you know. '+Math.round(town.bounty)+' coins.':'All quiet. We keep watch for the Pale at dusk.'],constable:[town.bounty>0?'There is a bounty on you. Pay it here and we forget it.':'The peace is kept. Mostly.'],
    teacher:['We have '+villagers().filter(x=>(x.v.age??30)<13).length+' children in the village. Letters first, then sums.'],scribe:['Ink, quill and patience. We copy every charter the town makes.'],
    sexton:[(town.graves||[]).length?(town.graves.length)+' souls rest here.':'An empty yard, and long may it stay so.'],raker:['If the rubbish piles up, the houses stop growing. Keep us busy.'],gardener:['Apples next autumn if the frost is kind.'],
    tapster:[pickOne(rumours()||['Quiet night.'])],alewife:[pickOne(rumours()||['Quiet night.'])],merchant:['Fresh goods, fair prices.'],shopkeeper:['Come in, come in. Have a look around.'],tailor:['A good cloak changes how people see you.'],
    trader:[town.connected?'The Ferry Road brings ships every week now.':'Without the Ferry Road, we see one pedlar a fortnight.'],groom:['Every horse here is fed and shod.'],clerk:['The accounts: '+town.coin+' coins in the chest.'],warden:['Watch your hearths. One spark and a thatch roof goes up.'],priest:['Peace be with you. Come and sit a while.']};
  return L[k]||[v.act?v.act+'.':'Good day.']}
function talkTo(n){const sc=IN.sc,e=n.e,v=e.v;addXP('charisma',2);if(P.social!==undefined)P.social=Math.min(100,P.social+12);law.rel[v.name]=(law.rel[v.name]||0)+.5;
  const title=(n.staff?v.name+' · '+JOBNAME[n.role]:v.name)+' · '+relLevel(e)+(romLevel(e)?' · '+romLevel(e):'');const hi=n.staff?roleLines(n):[greetLine(e)];const ch=[];
  if(n.staff){const k=n.role;
    if(JOBS[k]){const key='w'+(sc.lot?sc.lot.id:sc.p.id)+':'+k;const j=JOBS[k];ch.push({t:'Ask for work ('+rankOf(k)+', '+SKILLS[j.sk][0]+' '+skill(j.sk)+')',fn:()=>{const hc=hireCheck(k,key);if(!hc.ok){say(title,[hc.why]);return}
      say(title,[pickOne(['We could use another pair of hands.','Good timing, we are run off our feet.','Grab an apron.'])+' You would work as a '+rankOf(k).toLowerCase()+' '+JOBNAME[k]+'.'],[{t:'Start the shift',fn:()=>playMini(k,{title:sc.title,key},(fr,pay)=>say(title,[fr>.6?'Fine work. Come back tomorrow.':'Thanks for the help. You will get quicker.']))},{t:'Not now',fn:null}])}})}
    if(k==='miller')ch.push({t:'Any quiet business?',fn:()=>openFence(v.name+' the miller')});
    if((k==='tapster'||k==='alewife')&&!props.some(q=>q.tid==='mill')&&sc.night)ch.push({t:'Know anyone who buys quiet goods?',fn:()=>openFence(v.name)});
    if(k==='healer')ch.push({t:'Treat my wounds ('+svcPrice(3)+' coins)',fn:()=>{if(P.hp>=96&&!P.wound11&&!isCreative()){say(title,['You look hale to me. Off you go.']);return}cost(3,()=>{P.hp=100;P.wound11=null;/* Esmaru 1.1: and the bleeding stops */say(title,['A poultice, a bandage and a bitter drink. There. Good as new.'])})}});
    if(k==='waterbearer')ch.push({t:'A drink and a wash',fn:()=>{P.thirst=100;law.dirt=0;if(P.hyg!==undefined)P.hyg=100;say(title,['Here. Fresh from the bottom of the well.'])}});
    if(k==='hermit'||k==='priest')ch.push({t:'Ask for a blessing',fn:()=>{P.blessDay=dayCount;if(P.fun!==undefined)P.fun=Math.min(100,P.fun+10);say(title,['May your hearth stay warm and your roof stay dry.'])}});
    if(k==='teacher'||k==='scribe'||k==='archivist'||k==='master')ch.push({t:'Teach me something',fn:()=>{addXP('scholarship',4);say(title,[pickOne(TIPS)])}},{t:'How are the children learning?',fn:()=>{const V=villagers();const c=[0,0,0,0];for(const x of V)c[Math.min(3,x.v.edu||0)]++;say(title,['Unlettered '+c[0]+', Lettered '+c[1]+', Learned '+c[2]+', Scholars '+c[3]+'.'])}});
    if((k==='guard'||k==='constable')&&town.bounty>0)ch.push({t:'Pay my bounty ('+Math.ceil(town.bounty)+' coins)',fn:()=>cost(Math.ceil(town.bounty),()=>{town.bounty=0;law.hue=0;say(title,['Paid in full. Keep your hands to yourself now.'])})});
    if(k==='tapster'||k==='alewife')ch.push({t:'A cup of ale ('+svcPrice(2)+' coins)',fn:()=>cost(2,()=>{if(P.fun!==undefined)P.fun=Math.min(100,P.fun+20);P.thirst=Math.min(100,P.thirst+15);say(title,['Here you go. Mind the foam.'])})},{t:'Heard any rumours?',fn:()=>say(title,(rumours()||[]).slice(0,2).concat(['That is all I know.']))});
    if(k==='sexton'&&JOBS.sexton){const key='w'+(sc.lot?sc.lot.id:sc.p.id)+':sexton';const go=(g,extra)=>{const hc=hireCheck('sexton',key);if(!hc.ok&&!(extra&&extra.burial&&!/young|price|thief/.test(hc.why))){say(title,[hc.why]);return}playMini('sexton',Object.assign({title:sc.title,key,g},extra||{}),(fr)=>say(title,[fr>.6?'Fine work. The dead rest easy.':'It will do. Thank you.']))};
      const B=town.burials||[];if(B.length)ch.push({t:'Dig a grave for '+B[0]+' (burial pay)',fn:()=>go('dig',{burial:1})});
      ch.push({t:'Dig a grave',fn:()=>go('dig')},{t:'Lay a neighbour to rest',fn:()=>go('lower')},{t:'Tend the graves',fn:()=>go('whack',{thing:'weeds'})})}
    if(k==='sexton')ch.push({t:'Who lies here?',fn:()=>{const G=(town.graves||[]).slice(-5);say(title,G.length?G.map(g=>g.n+', aged '+g.age+'.'):['Nobody yet.'])}});
    if(k==='gardener')ch.push({t:'May I pick some fruit?',fn:()=>fruitOnce()});
    if(k==='raker'||k==='collector')ch.push({t:'How clean is the town?',fn:()=>{const r=props.filter(p=>p.tid==='rubbish').length;say(title,[r?r+' heaps of rubbish wait by doors. Homes with rubbish stop growing.':'Clean as a chapel floor.'])}});
    const shop=sc.props.find(q=>q.id===(e.v.job&&e.v.job.pid)&&shopKind(q))||(['merchant','shopkeeper','tailor','groom','trader'].includes(k)?sc.props.find(q=>shopKind(q)):null);
    if(shop)ch.push({t:"Let's trade",fn:()=>openShop(shop)});
    if(sc.p&&sc.p===sc.props[0]&&sc.npcs.find(q=>q.staff)===n){
      if(!sc.lot&&LVL_NAMES[sc.p.tid]&&(sc.p.slv||1)<3){const c=upgradeCost(sc.p),nx=LVL_NAMES[sc.p.tid][sc.p.slv||1];ch.push({t:'Expand into '+(/^[AEIOU]/.test(nx)?'an ':'a ')+nx+' ('+c+' coins)',fn:()=>levelUp(sc.p,c,nx,title)})}
      if(sc.lot){const nd=lotNeeds(sc.lot);if(nd&&!nd.max)ch.push({t:'Could this place grow?',fn:()=>{const miss=nd.list.filter(q=>!q.ok).slice(0,3).map(q=>q.t);say(title,miss.length?['To become a '+nd.next.label+' we would need:'].concat(miss):['Everything is in place. The builders will come soon.'])}})}}}
  else{for(const a of famActs(e).filter(a=>!/^Flirt/.test(a.n)))ch.push({t:a.n,fn:a.fn});ch.push({t:'How are you?',fn:()=>{const m=moodOf(e);const R=(v.reasons||[]).slice().sort((a,b)=>Math.abs(b[0])-Math.abs(a[0])).slice(0,2);say(v.name,[(v.mood>65?'Happy, truly.':v.mood>45?'Fair enough.':'Not good, to be honest.')].concat(R.map(r=>r[1]+'.')))}},
    {t:'Pay a compliment',fn:()=>{law.rel[v.name]=(law.rel[v.name]||0)+2;v.mood=Math.min(100,(v.mood||50)+2);if(P.social!==undefined)P.social=Math.min(100,P.social+6);say(v.name,[pickOne(['Oh! Thank you kindly.','You are too kind.','Ha! Flattery works on me.'])])}})}
  ch.push({t:'Socialize...',fn:()=>openSocial(e)});
  ch.push({t:'Goodbye',fn:null});
  DLG=null;say(title,hi,ch);DLG.npc=n}
function levelUp(p,c,nx,title){if(!isCreative()&&town.coin<c){say(title,['The town chest only holds '+town.coin+' coins. We need '+c+'.']);return}if(!isCreative())town.coin-=c;p.slv=(p.slv||1)+1;rebuildSvcCache();town.anaVer=-1;assignJobs();
  crier('The '+p.t.label+' was expanded into a '+nx+'.');const sc=sceneOf({p});IN.sc=sc;inHeader();say(title,['Wonderful! Builders worked through the night. Welcome to the '+nx+'.','It reaches further now and has room for one more worker.'])}
/* ---------- graves are remembered ---------- */
{villagerDies=HH.host("villagerDies",villagerDies,"villagerDies#1");
HH.on("villagerDies:before",function(e){const v=e.v;const[hx,hz]=homeOf(e);const y=nearestSvc('deathcare',hx,hz);if(y){town.graves=town.graves||[];town.burials=(town.burials||[]).concat([v.name]).slice(-6);town.graves.push({n:v.name,age:Math.floor(v.age||40),job:v.job?JOBNAME[v.job.k]:null,d:dayCount});if(town.graves.length>60)town.graves.shift()}},{id:"villagerDies@v101:4207",owner:"sol",order:-4207,stage:"villagerDies#1",direct:1})}
function insideSave(){return{burials:town.burials||[],graves:town.graves||[],crisis:town.crisis||null,next:town.nextCrisis||0,fruit:town.fruitDay||0}}
function insideLoad(d){d=d||{};town.burials=d.burials||[];town.graves=d.graves||[];town.crisis=d.crisis||null;town.nextCrisis=d.next||0;town.fruitDay=d.fruit||0}
/* ---------- drawing the room ---------- */
const mIn=new Float32Array(16),mInV=new Float32Array(16),mInP=new Float32Array(16);
function inBox(x,y,z,w,h,d,c,em,a){setTRS(tA,x,y,z,0,w,h,d);gl.uniformMatrix4fv(progE.u.uModel,false,tA);gl.uniform4f(progE.u.uColor,c[0],c[1],c[2],a===undefined?1:a);gl.uniform1f(progE.u.uEmit,em?1:0);gl.drawArrays(gl.TRIANGLES,0,cubeV.length/6)}
function inProp(t,x,z,rot){const[W,D]=propRotDims(t,rot);const cx=x+W/2,cz=z+D/2;const a=rot*Math.PI/2,c=Math.cos(a),s=Math.sin(a);
  for(const q of t.parts){setTRS(tA,cx+c*q[0]+s*q[2],q[1],cz-s*q[0]+c*q[2],a,q[3],q[4],q[5]);gl.uniformMatrix4fv(progE.u.uModel,false,tA);const col=q[6];gl.uniform4f(progE.u.uColor,col[0],col[1],col[2],1);gl.uniform1f(progE.u.uEmit,q[7]);gl.drawArrays(gl.TRIANGLES,0,cubeV.length/6)}}
function renderInterior(){const sc=IN.sc;const W=cv.width,H=cv.height;gl.viewport(0,0,W,H);const sk=skyState();
  const day=sk.day!==undefined?sk.day:skyDay();const yard=sc.yard;
  const bg=yard?[sk.hor[0],sk.hor[1],sk.hor[2]]:[.07,.05,.04];gl.clearColor(bg[0],bg[1],bg[2],1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.disable(gl.BLEND);gl.depthMask(true);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.CULL_FACE);
  const asp=W/H;if(!homeCamera65(sc,asp)){const big=Math.max(sc.W,sc.D*(asp<1?1.5:1));IN.ex+=(IN.px-IN.ex)*.08;const tx=sc.W/2+(IN.ex-sc.W/2)*(asp<1?.8:.45),tz=sc.D*.48+(IN.pz-sc.D/2)*.25;
    const hgt=4.2+big*.62,dist=4.4+big*.62,pitch=-Math.atan2(hgt-.6,dist);camEx=tx;camEy=hgt;camEz=tz+dist;
    persp(mInP,(asp<1?62:46)*Math.PI/180,asp,.3,120);viewM(mInV,camEx,camEy,camEz,0,pitch);mmul(mIn,mInP,mInV)}
  gl.useProgram(progE.p);enableAttrs(progE.a.aPos,progE.a.aNor);gl.bindBuffer(gl.ARRAY_BUFFER,cubeBuf);gl.vertexAttribPointer(progE.a.aPos,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(progE.a.aNor,3,gl.FLOAT,false,24,12);
  gl.uniformMatrix4fv(progE.u.uVP,false,mIn);gl.uniform3f(progE.u.uCam,camEx,camEy,camEz);gl.uniform3fv(progE.u.uSkyCol,sk.sc);gl.uniform1f(progE.u.uSkyLevel,sk.lvl);gl.uniform1f(progE.u.uAmb,yard?.2+S.bright*.3:.34+S.bright*.3);setFogU(progE,200,400,bg);
  gl.uniform1f(progE.u.uSunF,yard?1:.35);gl.uniform1f(progE.u.uBL,yard?.25*(1-day):.85);
  /* floor */
  const fl=sc.floor;if(sc.kind==='home'){
    inBox(sc.W/2,-.14,sc.D/2,sc.W,.24,sc.D,[.24,.17,.11]);
    for(let x=0;x<sc.W;x+=.45)for(let z=0;z<sc.D;){const len=Math.min(sc.D-z,2.1+hash3(Math.round(x*10),Math.round(z*10),12,7)*1.3),n=.83+hash3(Math.round(x*10),Math.round(z*10),19,7)*.17;
      inBox(x+Math.min(.45,sc.W-x)/2,-.025,z+len/2,Math.min(.442,sc.W-x),.04,Math.max(.02,len-.012),[fl[0]*n,fl[1]*n,fl[2]*n]);z+=len}
  }else for(let z=0;z<sc.D;z++)for(let x=0;x<sc.W;x++){const k=((x+z)&1)?.92:1;const n=yard?.9+hash3(x,z,3,7)*.2:k;inBox(x+.5,-.1,z+.5,1,.2,1,[fl[0]*n,fl[1]*n,fl[2]*n])}
  inBox(sc.W/2,-.11,sc.D+.6,1.6,.2,1.2,yard?[.45,.4,.3]:[.5,.42,.3]);
  if(yard){/* fence and greenery around the yard */
    const wd=[.42,.3,.18];for(let x=0;x<=sc.W;x+=1.5){inBox(x,.45,0,.12,.9,.12,wd)}inBox(sc.W/2,.7,0,sc.W,.08,.06,wd);inBox(sc.W/2,.35,0,sc.W,.08,.06,wd);
    for(const sx of[0,sc.W]){for(let z=0;z<=sc.D;z+=1.5)inBox(sx,.45,z,.12,.9,.12,wd);inBox(sx,.7,sc.D/2,.06,.08,sc.D,wd);inBox(sx,.35,sc.D/2,.06,.08,sc.D,wd)}
    for(let i=0;i<6;i++){const x=-1.5+i*(sc.W+3)/5,z=-2.2-(i%2);inBox(x,1.4,z,.3,2.8,.3,[.32,.22,.12]);inBox(x,3.2,z,2.2,1.8,2.2,[.2,.42,.18])}
    inBox(sc.W/2,-.12,-6,sc.W+30,.1,12,[.3,.5,.22])}
  else{const wl=sc.wall,tr=[.36,.25,.15],H2=3.4;
    inBox(sc.W/2,H2/2,-.15,sc.W+.6,H2,.3,wl);inBox(-.15,H2/2,sc.D/2,.3,H2,sc.D+.3,[wl[0]*.86,wl[1]*.86,wl[2]*.86]);inBox(sc.W+.15,H2/2,sc.D/2,.3,H2,sc.D+.3,[wl[0]*.86,wl[1]*.86,wl[2]*.86]);
    for(let x=0;x<=sc.W;x+=sc.W/Math.max(2,Math.round(sc.W/3)))inBox(x,H2/2,-.02,.22,H2,.1,tr);inBox(sc.W/2,H2-.15,-.02,sc.W,.2,.12,tr);inBox(sc.W/2,.15,-.02,sc.W,.3,.12,tr);
    const win=day>.35?[1,.93,.7]:[.18,.24,.4];for(const wx of[sc.W*.25,sc.W*.75]){inBox(wx,1.9,-.01,1.1,.9,.08,win,1);inBox(wx,1.9,0,.08,.9,.1,tr);inBox(wx,1.9,0,1.1,.08,.1,tr)}
    for(const sx of[-.02,sc.W+.02])for(let z=0;z<=sc.D;z+=sc.D/2)inBox(sx,H2/2,z,.1,H2,.22,tr);
    inBox(sc.W/4-.45,.2,sc.D+.02,sc.W/2-.9,.4,.3,wl);inBox(sc.W*.75+.45,.2,sc.D+.02,sc.W/2-.9,.4,.3,wl)}
  if(sc.kind==='home')homeShell65(sc);
  /* furniture */
  for(const f of sc.furn)inProp(f.t,f.x,f.z,f.rot);
  for(const g of sc.graves){inBox(g.x,.45,g.z,.55,.9,.16,[.55,.55,.53]);inBox(g.x,.03,g.z+.55,.5,.06,.9,[.3,.24,.16])}
  for(const n of sc.notes){inBox(n.x+.5,.9,n.z,.08,1.8,.08,[.3,.2,.12]);inBox(n.x+.5,1.5,n.z,.8,.6,.06,n.kind==='closed'?[.4,.3,.2]:[.92,.86,.62],n.kind!=='closed');if(n.kind!=='closed')inBox(n.x+.5,1.62,n.z+.04,.5,.08,.02,[.7,.15,.1])}
  /* people */
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
  const shadow=(x,z,r)=>{inBox(x,.02,z,r,.02,r,[0,0,0],1,.25)};
  for(const h of sc.horses){shadow(h.x,h.z,1.4);drawHorse({x:h.x,y:0,z:h.z,yaw:h.yaw,coat:h.coat,spd:0,ph:IN.t*.1,graze:.1})}
  for(const n of sc.npcs){shadow(n.x,n.z,.7);const s=n.kid?.66:1;const bob=S.reduce?0:Math.sin(n.a*2)*.015;
    const talking=DLG&&DLG.npc===n||lisScene78()&&CINE69.scene?.actor===n.e;humanAt(n.e,n.x,bob,n.z,n.yaw,IN.t*5,0,1,servicePose66(n,talking))}
  if((sc.kind!=='home'||HOME65.drawPlayer)&&!lisScene78()){shadow(IN.px,IN.pz,.7);humanAt(null,IN.px,0,IN.pz,IN.yaw,IN.anim,IN.mv,1,{});}
  /* a little marker over whoever you can talk to */
  const nb=IN.near;if(nb&&!DLG&&sc.kind!=='home'){const o=nb.npc||nb.note||nb.grave||nb.horse||nb.act;const x=nb.npc?o.x:nb.note?o.x+.5:nb.use?(nb.use.x+propRotDims(nb.use.t,nb.use.rot)[0]/2):o?o.x:IN.px,z=nb.npc?o.z:nb.note?o.z:nb.use?nb.use.z+.5:o?o.z:IN.pz;
    const y=(nb.npc?(o.kid?1.55:2.25):1.9)+(S.reduce?0:Math.sin(IN.t*4)*.06);inBox(x,y,z,.22,.22,.22,[1,.85,.3],1,.95);inBox(x,y-.2,z,.1,.12,.1,[1,.85,.3],1,.95)}
  gl.disable(gl.BLEND);gl.enable(gl.CULL_FACE);$('#under').style.display='none'}

const OUTFIT_COL={tunic:[.5,.42,.3],cloak:[.25,.42,.25],gambeson:[.55,.5,.38],doublet:[.62,.18,.15],noble:[.35,.2,.5]};
function playerTint(){return OUTFIT_COL[law.outfit]||[.3,.42,.62]}
/* ---------- the Enter button in walk mode ---------- */
let enT=0,enTarget=null;
function nearEnterable(){let best=null,bd=1e9;for(const p of props){const T=enterTarget(p);if(!T)continue;const r=Math.max(p.W,p.D)/2+2.4;const d=Math.hypot(p.cx-P.x,p.cz-P.z);if(d<r&&d<bd){bd=d;best=T}}
  for(const l of lots){if(l.state!=='done'||!(LOT_KIND[l.lin]||l.player))continue;const d=Math.hypot(l.x+l.W/2-P.x,l.z+l.D/2-P.z);if(d<Math.max(l.W,l.D)/2+2.2&&d<bd){bd=d;best={lot:l}}}return best}
function enterUI(dt){if(!running)return;enT-=dt;if(enT>0)return;enT=.3;let b=$('#bEnter');
  if(!b){b=document.createElement('button');b.id='bEnter';b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(enTarget)enterInterior(enTarget)});document.body.appendChild(b)}
  enTarget=(!bmOn&&!IN.on&&!inMenu&&!gp.on)?nearEnterable():null;b.classList.toggle('hidden',!enTarget);if(enTarget)b.innerHTML='&#8682; Enter <small>'+(enTarget.lot?enTarget.lot.name:svcName(enTarget.p))+'</small>'}
addEventListener('keydown',e=>{if(!running)return;
  if(typeof MG!=='undefined'&&MG.on)return;
  if(IN.on&&!inMenu){if(['KeyE','Enter','Space','NumpadEnter'].includes(e.code)){e.preventDefault();e.stopImmediatePropagation();if(DLG)dlgTap();else inAct()}else if(e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();if(DLG)closeDlg();else exitInterior()}else if(e.code==='Digit1'||e.code==='Digit2'||e.code==='Digit3'||e.code==='Digit4'){const b=document.querySelectorAll('#dlgCh .dch')[+e.code.slice(-1)-1];if(b)b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))}return}
  if((e.code==='Enter'||e.code==='NumpadEnter')&&!inMenu&&!bmOn&&!gp.on&&enTarget){e.preventDefault();enterInterior(enTarget)}},true);
function svcStatus(p){if(!p.t.job&&!p.t.svc)return'';const st=staffOf(p).length,n=p.t.job?slotN(p):0;const lv=p.slv||1;return`<p>${svcName(p)} · level ${lv} of 3${n?' · staff '+st+' of '+n:''}${crisisOn(p)?' · <b style="color:#ff9b85">hiring crisis</b>':''}${p.noRoad?' · <b style="color:#ff9b85">no road</b>':''}</p>`}

/* ===================== WALK MODE: The Sims 4 meets The Forest ===================== */
/* Sims 4 side: every person and object has a pie menu of things to do, actions take a little time and show in an
   action queue at the top, and you have needs (Energy, Hygiene, Social, Fun) with a mood gem that sums them up.
   The Forest side: floating prompts tell you what USE will do, building starts as a ghost blueprint that you fill
   with logs piece by piece, and you can sledgehammer what you built. You still walk with the joystick. */
/* ---------- needs ---------- */
function needsReset(){P.energy=100;P.social=80;P.fun=80}
needsReset();
const NEED_DEF=[['energy','Energy',''],['hyg','Hygiene',''],['social','Social',''],['fun','Fun','']];
function syncHyg(){P.hyg=Math.max(0,100-(law.dirt||0))}
function needsTick(dt){if(!running||bmOn||IN.on)return;syncHyg();if(isCreative()){P.energy=P.social=P.fun=100;return}
  const km=mode==='calm'?.4:gentleNow()?.5:1;const act=ACT.cur;
  P.energy=Math.max(0,P.energy-(100/1500)*km*dt*(P.sprint?1.6:1));
  P.social=Math.max(0,P.social-(100/1300)*km*dt);P.fun=Math.max(0,P.fun-(100/1400)*km*dt);
  if(act&&act.fill)for(const k in act.fill){if(k==='hyg'){law.dirt=Math.max(0,(law.dirt||0)-act.fill[k]*dt)}else P[k]=Math.min(100,(P[k]||0)+act.fill[k]*dt)}
  if(villagers().some(e=>!e.hidden&&Math.hypot(e.x-P.x,e.z-P.z)<4))P.social=Math.min(100,P.social+.25*dt);
  /* The Forest style vitality: tired, dirty or lonely lowers how far your stamina can fill */
  const low=Math.min(P.energy,P.hyg+20,P.social+30,P.fun+30);const cap=low<15?55:low<30?75:100;if(P.stam>cap)P.stam=cap;
  needsHUD()}
function moodScore(){syncHyg();const a=[P.hunger,P.thirst,P.energy,P.hyg,P.social,P.fun,P.hp];return a.reduce((s,v)=>s+(v||0),0)/a.length}
function moodlets(){const M=[];const add=(v,t)=>M.push([v,t]);
  if(P.energy<25)add(-2,'Tired: rest in a chair or sleep in a bed');else if(P.energy>85)add(1,'Well rested');
  if(P.hyg<35)add(-2,'Grubby: wash at a well or in the water');else if(P.hyg>90)add(1,'Fresh and clean');
  if(P.social<30)add(-1,'Lonely: chat with someone');else if(P.social>80)add(1,'Good company');
  if(P.fun<30)add(-1,'Bored: dance by a fire, skip stones or have an ale');else if(P.fun>80)add(1,'Having fun');
  if(P.hunger<30)add(-2,'Hungry');if(P.thirst<30)add(-2,'Thirsty');if(P.blessDay===dayCount)add(2,'Blessed today');return M}
let nT=0;function needsHUD(){nT-=.016;if(nT>0)return;nT=.25;let h=$('#needs');
  if(!h){h=document.createElement('div');h.id='needs';h.innerHTML=`<button id="plumb" aria-label="Needs and mood"><i></i></button>`+NEED_DEF.map(([k,l,ic])=>`<span class="nring" data-k="${k}" title="${l}"><b>${ic}</b></span>`).join('');$('#hud').appendChild(h);
    h.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();audioInit&&audioInit();openNeeds()})}
  h.classList.toggle('hidden',isCreative());const m=moodScore();const col=m>66?'#5fd26a':m>40?'#e4c94a':'#e2614f';h.querySelector('#plumb i').style.background=col;
  for(const[k]of NEED_DEF){const v=Math.round(P[k]||0);const el=h.querySelector(`[data-k="${k}"]`);el.style.setProperty('--v',v);el.classList.toggle('low',v<30)}}
function openNeeds(){if(document.pointerLockElement)document.exitPointerLock();inMenu=true;paused=true;setHud(false);syncHyg();
  const bar=(l,v)=>`<div class="nbar"><span>${l}</span><i><u style="width:${Math.round(v)}%;background:${v>60?'#5fd26a':v>30?'#e4c94a':'#e2614f'}"></u></i></div>`;
  const ML=moodlets();showScreen(`<div class="panel"><h2>Needs, mood and skills</h2>${bar('Hunger',P.hunger)}${bar('Thirst',P.thirst)}${bar('Energy',P.energy)}${bar('Hygiene',P.hyg)}${bar('Social',P.social)}${bar('Fun',P.fun)}
    <h3>Moodlets</h3>${ML.length?ML.map(([v,t])=>`<div class="note ${v>0?'ok':''}">${v>0?'&#9650;':'&#9660;'} ${t}</div>`).join(''):'<p>Feeling fine.</p>'}<p class="small">Needs drain slowly and never hurt you. Low needs only shorten your stamina bar, like The Forest.</p>${skillsHTML()}${famHTML()}<button class="btn pri" data-a="close">Close</button></div>`);
  scr.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.kid){const k=myKids().find(q=>q.v.name===b.dataset.kid);closePanel();if(k)confirmSwitch(k);return}closePanel()}}
/* v65 restores energy in proportion to the actual hours slept (jsDH). */
/* ---------- timed actions with an action queue (Sims) ---------- */
const ACT={cur:null};
function startAct(a){ACT.cur=Object.assign({t:0},a);if(a.sit){P.sitY=P.y;P.eyeS=P.eye}actUI();if(a.start)a.start()}
function stopAct(done){const a=ACT.cur;if(!a)return;ACT.cur=null;if(a.sit&&P.eyeS){P.eye=P.riding?2.45:1.62*HSC}if(done&&a.end)a.end();actUI()}
function actTick(dt){const a=ACT.cur;if(!a)return;const[kx,kz]=kbMove();if(Math.hypot(inp.mx+kx,inp.mz+kz)>.25||inMenu&&!a.menuOK){stopAct(false);return}
  a.t+=dt;if(a.sit){P.eye=Math.max(1.05,P.eye-dt*2);if(a.at){P.x+=(a.at[0]-P.x)*Math.min(1,dt*6);P.z+=(a.at[1]-P.z)*Math.min(1,dt*6)}}
  if(a.tick)a.tick(dt);const u=$('#actq u');if(u)u.style.width=(a.dur?Math.min(100,a.t/a.dur*100):100)+'%';if(a.dur&&a.t>=a.dur)stopAct(true)}
function actUI(){let q=$('#actq');if(!q){q=document.createElement('div');q.id='actq';q.innerHTML='<b></b><span></span><i><u></u></i><button aria-label="Cancel">&#10005;</button>';$('#hud').appendChild(q);q.querySelector('button').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();stopAct(false)})}
  const a=ACT.cur;q.classList.toggle('hidden',!a);if(a){q.querySelector('b').innerHTML=a.icon||'&#9679;';q.querySelector('span').textContent=a.name+(a.dur?'':' (move to stop)')}}
/* ---------- what you can do with things (pie menu options) ---------- */
function foodInBag(){let best=null;for(const id in inv){const it=ITEMS[id];if(it&&it.kind==='food'&&inv[id]>0&&(!best||it.food.hunger>best.food.hunger))best=it}return best}
function actionsFor(){const o=[];const ent=tgtEnt,t=tgt;
  if(ent&&ent.type==='villager'&&!ent.dead){const e=ent,v=e.v;o.name=v.name;o.icon='';
    for(const w of witnessActs(e))o.push(w);for(const f of famActs(e))o.push(f);
    o.push({n:'Chat',ic:'',fn:()=>{standingGift(e);if(law.greet[v.name]!==dayCount){law.greet[v.name]=dayCount;addStanding(groupOf(e),.4,'a greeting',{witnesses:[e]})}faceTo(e,P.x-e.x,P.z-e.z,20,1);npcSay(e,greetLine(e),3000);startAct({name:'Chatting with '+v.name,icon:'',dur:4,fill:{social:4},end:()=>{law.rel[v.name]=(law.rel[v.name]||0)+.6;addXP('charisma',3)}})}});
    o.push({n:'Talk',ic:'',fn:()=>openTalk(e)});
    o.push({n:'Compliment',ic:'',fn:()=>{law.rel[v.name]=(law.rel[v.name]||0)+2;v.mood=Math.min(100,(v.mood||50)+2);P.social=Math.min(100,P.social+6);addXP('charisma',2);npcSay(e,pickOne(['Oh! Thank you kindly.','You are too kind.','Ha! Flattery works on me.']),2600)}});
    o.push({n:'Tell a joke',ic:'',fn:()=>{const a=attitude(e);const ok=a>35||Math.random()<.5;P.fun=Math.min(100,P.fun+(ok?10:3));addXP('charisma',ok?3:1);P.social=Math.min(100,P.social+6);npcSay(e,ok?pickOne(['Ha! That one is going round the tavern tonight.','Hah! Oh, that is terrible. I love it.']):'...I don\'t get it.',2800)}});
    o.push({n:'Town news',ic:'',fn:()=>npcSay(e,pickOne(rumours()||['Nothing much to tell.']),5000)});
    o.push(errandFor(e)?{n:'Deliver '+law.errand.n+' '+ITEMS[law.errand.id].label,ic:'',fn:()=>finishErrand(e)}:{n:'Any errands?',ic:'',fn:()=>offerErrand(e)});
    if((v.mood||50)<50||v.bg==='beggar')o.push({n:'Give a coin',ic:'',fn:()=>giveCoin(e)});
    if(!isCreative())o.push({n:'Pickpocket',ic:'',fn:()=>pickpocket(e)});
    if(mode!=='calm')o.push(weapon()?{n:'Attack',ic:'',fn:()=>strike(e)}:{n:'Punch',ic:'',fn:()=>punch(e)});
    return o}
  if(t&&t.prop){const p=t.prop,tid=p.tid;if(['door','bpmark','chest','spiketrap','raincol'].includes(tid)){o.name=p.t.label;o.icon='';o.push({n:tid==='door'?'Open or close':'Use',ic:'',fn:()=>useProp(p)});return o}o.name=p.lot&&lotOf(p.lot)&&tid!=='housedoor'?lotOf(p.lot).name:p.t.label;o.icon='';const T=enterTarget(p);
    if(T)o.push({n:'Enter',ic:'&#8682;',fn:()=>enterInterior(T)});
    if(shopKind(p))o.push({n:'Trade',ic:'',fn:()=>openShop(p)});
    if(tid==='bed'){o.push({n:'Sleep and save',ic:'',fn:()=>sleepNow({bed:p})},{n:'Nap',ic:'',fn:()=>{if(openSleep65('bed',{bed:p}))sleepAdjust65(1)}})}
    if(tid==='chair'||tid==='stool'||tid==='hay')o.push({n:'Sit',ic:'',fn:()=>startAct({name:'Sitting',icon:'',sit:true,fill:{energy:1.2,fun:.3}})});
    if(tid==='table')o.push({n:'Eat a meal',ic:'',fn:()=>{const f=foodInBag();if(!f){toast('meal','You have no food in your bag.',2000);return}startAct({name:'Eating '+f.label,icon:'',dur:4,sit:true,end:()=>{eat(f);P.social=Math.min(100,P.social+(villagers().some(e=>Math.hypot(e.x-P.x,e.z-P.z)<4)?8:0))}})}});
    if(tid==='hearth'||tid==='bonfire'||tid==='torch'){o.push({n:'Warm up',ic:'',fn:()=>startAct({name:'Warming up',icon:'',dur:6,fill:{energy:1,fun:1.5}})});
      if(tid==='bonfire')o.push({n:'Dance',ic:'',fn:()=>startAct({name:'Dancing by the fire',icon:'',dur:6,fill:{fun:4,social:1},tick:()=>{P.yaw+=.05}})})}
    if(tid==='well'){o.push({n:'Drink',ic:'',fn:()=>{P.thirst=100;sfx.drink&&sfx.drink();toast('drink','Cold, clean water.',1500)}},{n:'Wash',ic:'',fn:()=>startAct({name:'Washing',icon:'',dur:3,fill:{hyg:20},end:()=>{/* v107 claudeB: partial */hyg107Wash(P,'well');toast('wash',HYG107.WAYS.well.line,2200)}})})}
    if(tid==='housedoor'){const l=p.lot?lotOf(p.lot):null;o.push({n:'Knock',ic:'',fn:()=>{const R=l?residentsOf(l):[];const home=R.find(e=>e.hidden||e.v.sleeping);if(home)npcSay(home,pickOne(['Who is it? Oh, it\'s you. Good day!','Just a moment... ah, hello neighbour.']),3000);else toast('knock','Nobody answers. They must be out.',2200)}},{n:'About this house',ic:'&#8505;',fn:()=>l&&openLotPanel(l,true)});if(l&&l.owner!=='player'&&!isCreative())o.push({n:'Break in',ic:'',fn:()=>breakIn(p)})}
    if(tid==='noticeboard')o.push({n:'Read',ic:'',fn:()=>toast('notice',(town.crier||[]).slice(-2).map(c=>c.t).join(' · ')||'Nothing posted.',5000)});
    if(tid==='hall')o.push({n:'Town ledger',ic:'',fn:()=>openTown()},{n:'Rest here',ic:'',fn:()=>startAct({name:'Resting by the hearthstone',icon:'',sit:true,fill:{energy:1}})});
    if(!o.length||['bonfire','hearth'].includes(tid))o.push({n:tid==='door'?'Open or close':'Use',ic:'',fn:()=>useProp(p)});
    o.push({n:'Look',ic:'',fn:()=>toast('look',(p.t.desc||p.t.label),3500)});return o}
  if(t&&t.wc&&(t.none||t.wc.t<t.t)){o.name='Water';o.icon='';
    o.push({n:'Drink',ic:'',fn:()=>drink()},{n:'Wash',ic:'',fn:()=>startAct({name:'Washing in the water',icon:'',dur:5,fill:{hyg:35},end:()=>{/* v107 claudeB: full but cold and seen */hyg107Wash(P,'water');toast('wash',HYG107.WAYS.water.line,2600)}})},{n:'Skip stones',ic:'&#8776;',fn:()=>startAct({name:'Skipping stones',icon:'&#8776;',dur:4,fill:{fun:3}})});return o}
  return o}
/* USE: one option runs at once, more open the pie menu (Sims). Holding food or a tool still works as before. */
function walkUse(){if(bmOn||IN.on)return false;const h=held();const o=actionsFor();if(!o.length)return false;
  if(h&&(h.kind==='food')&&!(tgt&&tgt.prop)&&!tgtEnt)return false;
  if(o.length===1){o[0].fn();return true}openPie(o);return true}
function openPie(o){if(o)catLabels105(o);if(o&&o.length>4&&!o.paged105)return openPie(piePage105(o,0));if(document.pointerLockElement)document.exitPointerLock();inMenu=true;let pm=$('#pie');if(!pm){pm=document.createElement('div');pm.id='pie';document.body.appendChild(pm)}
  /* v104.1: the interaction menu is one centred card (title, ornament, a column of wide pill buttons with an icon each),
     for any number of actions. Two columns only on short landscape screens with many actions. See [UI v104.1] for the look. */
  const n=o.length;pm.className='card105'+(n>5?' many105':'');
  pm.innerHTML=`<div class="pk105"><div class="pkh105"><span class="pko105" aria-hidden="true"></span><b>${o.name||''}</b><span class="pko105" aria-hidden="true"></span></div><div class="pkr105" aria-hidden="true"></div><div class="pkl105">`+o.map((a,i)=>`<button class="pb" data-i="${i}"><span class="pki105" aria-hidden="true">${pieIcon105(a)}</span><span class="pkt105">${a.n}</span></button>`).join('')+'</div><div class="pkr105" aria-hidden="true"></div></div>';
  pm.classList.remove('hidden');pm.onpointerdown=e=>{e.preventDefault();e.stopPropagation();const b=e.target.closest('.pb');pm.classList.add('hidden');inMenu=false;if(b){sfx.ui&&sfx.ui();o[+b.dataset.i].fn()}}}
/* ---------- floating prompt (The Forest) ---------- */
let pT=0;function promptTick(dt){pT-=dt;if(pT>0)return;pT=.12;let el=$('#ctx');if(!el){el=document.createElement('div');el.id='ctx';$('#hud').appendChild(el)}
  if(bmOn||IN.on||inMenu||gp.on||WB.tool||ACT.cur||(typeof fightNow111==='function'&&fightNow111())){el.classList.add('hidden');return}
  let txt='';const o=actionsFor(),use=bn(3);
  if(o.length)txt=`<b>${o.icon||''}</b> ${o.name}<small>${o.length>1?use+' · '+o.length+' things to do':use+' · '+o[0].n}</small>`;
  else if(tgt&&!tgt.none&&!tgt.prop&&B[tgt.b]?.use)txt=`<b></b> ${B[tgt.b].label||'Use'}<small>${use} · ${tgt.b===BID.crate?'Open':'Use'}</small>`;
  else if(tgt&&!tgt.none&&!tgt.prop&&B[tgt.b]&&typeof canHarvestInWalk==='function'&&canHarvestInWalk(tgt.b))txt=`<b></b> ${B[tgt.b].label||'Gather'}<small>Hold INTERACT to gather</small>`;
  else{const bp=nearBP();if(bp)txt=`<b></b> ${BP_DEF[bp.type].label} blueprint<small>USE the flag to add logs from your bag</small>`}
  el.innerHTML=txt;el.classList.toggle('hidden',!txt)}
function nearBP(){let best=null,bd=4;for(const bp of bps){if(bp.auto)continue;const f=planFoot(bp);const d=Math.hypot(f.x0+f.w/2-P.x,f.z0+f.h/2-P.z)-Math.max(f.w,f.h)/2;if(d<bd){bd=d;best=bp}}return best}
/* ---------- building in walk mode: Sims 4 tools that make Forest blueprints ---------- */
const WB={tool:null,a:null,b:null,wall:'logx',roof:'thatch',mat:'plaster',open:false};
const ROOM_WALLS=[['logx','Logs'],['planks','Planks'],['plaster','Plaster'],['stone_brick','Stone']];
const ROOM_ROOFS=[['thatch','Thatch'],['shingle','Shingle'],['slate','Slate']];
const PAINTS=[['planks','Planks'],['plaster','Plaster'],['stone_brick','Stone'],['brick','Brick'],['cobble','Cobble']];
const CUSTOM_ROOMS=new Set();
function roomDef(W,D,wall,roof){const id='room_'+W+'x'+D+'_'+wall+'_'+roof;if(BP_DEF[id])return id;if(!BID[wall]||!BID[roof])return null;
  defPlan(id,'Custom Room '+W+' x '+D,'custom',W,D,'A room you drew yourself. Bring materials to the flag, or let the town builders raise it.',boxGen({W,D,F:1,wall,corner:wall==='logx'?'log':'beam',roof,floor:'planks',roofK:9}),{beds:0,tier:1,fin:[['door',W>>1,D-1,0,0]],h:STOREY+(W>>1)+1});
  BP_DEF[id].cat='custom';CUSTOM_ROOMS.add(id);return id}
function roomDefsSave(){return[...CUSTOM_ROOMS]}
function roomDefsLoad(a){for(const id of a||[]){const m=/^room_(\d+)x(\d+)_([a-z_]+)_([a-z]+)$/.exec(id);if(m)roomDef(+m[1],+m[2],m[3],m[4])}}
function openWalkBuild(){if(!running||bmOn)return;if(document.pointerLockElement)document.exitPointerLock();inMenu=true;paused=true;setHud(false);
  const card=(k,ic,t,d)=>`<button class="wbcard" data-k="${k}"><i>${ic}</i><b>${t}</b><small>${d}</small></button>`;
  showScreen(`<div class="panel wide"><div style="display:flex;justify-content:space-between;align-items:center"><h2>Build</h2><button class="btn sm" data-k="close">Close</button></div>
    <p class="small">Sims style tools that lay down Forest style blueprints. A blueprint is a see-through ghost. Walk to its flag and press USE to add logs from your bag, or let the town builders raise it.</p>
    <div class="wbgrid">${card('room','&#9633;','Room','Hold A and steer to draw a room. Walls, door and roof are added for you.')}${card('book','','Blueprints','The survival book: shelters, cabins, palisades and homes.')}${card('furn','','Furnish','Beds, tables, chairs, hearths and decor.')}${card('door','','Door','Cut a door into a wall you built.')}${card('window','&#9638;','Window','Swap a wall piece for a window.')}${card('paint','','Paint','Change a whole wall to a new material.')}${card('sledge','','Sledgehammer','Knock down something you built and get half back.')}</div>
    <p class="small">The land tools (raise, lower, smooth, slope) now live in Town View under Landscape.</p></div>`);
  scr.onclick=e=>{const b=e.target.closest('button');if(!b)return;sfx.ui&&sfx.ui();const k=b.dataset.k;if(k==='close'){closePanel();return}
    if(k==='book'){closePanel();window._oldGuide&&window._oldGuide();return}
    if(k==='furn'){openFurnish();return}
    closePanel();wbStart(k)}}
function openFurnish(){const L=PROP_LIST.filter(t=>t.cat==='Home'||t.cat==='Decor');
  showScreen(`<div class="panel wide"><div style="display:flex;justify-content:space-between;align-items:center"><h2>Furnish</h2><button class="btn sm" data-k="back">Back</button></div><div class="wbgrid">${L.map(t=>`<button class="wbcard" data-f="${t.id}"><i>&#9632;</i><b>${t.label}</b><small>${isCreative()?'Free':costText(t.cost||{})||'Free'}</small></button>`).join('')}</div></div>`);
  scr.onclick=e=>{const b=e.target.closest('button');if(!b)return;sfx.ui&&sfx.ui();if(b.dataset.k==='back'){openWalkBuild();return}const id=b.dataset.f;if(!id)return;closePanel();gp.on=true;gp.key=id;gp.kind='prop';gp.rot=0;gp.blocks=null;$('#gbar').classList.remove('hidden');toast('gp','Aim at the floor. Rotate, then Place.',3000)}}
function wbStart(k){WB.tool=k;WB.a=null;WB.b=null;wbBar();toast('wb',{room:'Aim at the ground and press USE to set the first corner.',door:'Aim at a wall you built and press USE.',window:'Aim at a wall you built and press USE.',paint:'Pick a material, aim at a wall and press USE.',sledge:'Aim at something you built and press USE.'}[k],3200)}
function wbEnd(){WB.tool=null;WB.a=null;WB.b=null;wbBar()}
function wbBar(){let b=$('#wbBar');if(!b){b=document.createElement('div');b.id='wbBar';document.body.appendChild(b);b.addEventListener('pointerdown',e=>{const c=e.target.closest('button');if(!c)return;e.preventDefault();e.stopPropagation();sfx.ui&&sfx.ui();const a=c.dataset;
    if(a.x){wbEnd();return}if(a.m){WB.mat=a.m;wbBar();return}if(a.w){WB.wall=a.w;wbBar();return}if(a.r){WB.roof=a.r;wbBar();return}if(a.go){wbUse();return}})}
  if(!WB.tool||bmOn){b.classList.add('hidden');return}b.classList.remove('hidden');const T={room:'Room',door:'Door',window:'Window',paint:'Paint',sledge:'Sledgehammer'}[WB.tool];
  let chips='';if(WB.tool==='paint')chips=PAINTS.map(([k,l])=>`<button class="wbc${WB.mat===k?' on':''}" data-m="${k}">${l}</button>`).join('');
  if(WB.tool==='room')chips=ROOM_WALLS.map(([k,l])=>`<button class="wbc${WB.wall===k?' on':''}" data-w="${k}">${l}</button>`).join('')+ROOM_ROOFS.map(([k,l])=>`<button class="wbc${WB.roof===k?' on':''}" data-r="${k}">${l}</button>`).join('');
  const hint=WB.tool==='room'?(WB.a?'Aim at the far corner and press USE. '+roomSizeText():'Aim at the ground and press USE for the first corner.'):WB.tool==='paint'?'Aim at a wall and press USE.':'Aim and press USE.';
  b.innerHTML=`<b>${T}</b><span>${hint}</span><div class="wbchips">${chips}</div><button class="wbc pri" data-go="1">USE</button><button class="wbc" data-x="1">Done</button>`}
function aimCell(){const t=tgt;if(!t||t.none)return null;if(t.prop)return[Math.floor(t.prop.cx),Math.floor(t.prop.cz)];if(t.ny===1)return[t.x,t.z];return[t.x+t.nx,t.z+t.nz]}
function roomRect(){if(!WB.a)return null;const c=WB.b||aimCell();if(!c)return null;let x0=Math.min(WB.a[0],c[0]),x1=Math.max(WB.a[0],c[0]),z0=Math.min(WB.a[1],c[1]),z1=Math.max(WB.a[1],c[1]);
  x1=Math.max(x1,x0+2);z1=Math.max(z1,z0+2);x1=Math.min(x1,x0+11);z1=Math.min(z1,z0+11);return{x0,z0,sx:x1-x0+1,sz:z1-z0+1}}
function roomSizeText(){const r=roomRect();return r?r.sx+' x '+r.sz:''}
function roomPlan(){const r=roomRect();if(!r)return null;const cx=r.x0+r.sx/2,cz=r.z0+r.sz/2;const dx=P.x-cx,dz=P.z-cz;
  const rot=Math.abs(dz)>=Math.abs(dx)?(dz>0?0:2):(dx<0?1:3);const W=rot&1?r.sz:r.sx,D=rot&1?r.sx:r.sz;const id=roomDef(W,D,WB.wall,WB.roof);if(!id)return null;
  const[w,h]=bpDims(BP_DEF[id],rot);const ccx=r.x0+(w>>1),ccz=r.z0+(h>>1);const s=bpSite(id,rot,ccx,ccz);return{id,rot,ccx,ccz,s,r}}
function wbUse(){const k=WB.tool;if(!k)return;const t=tgt;
  if(k==='room'){const c=aimCell();if(!c){toast('wb','Aim at the ground.',1500);return}if(!WB.a){WB.a=c;wbBar();sfx.place&&sfx.place();return}
    WB.b=c;const pl=roomPlan();if(!pl){WB.b=null;return}if(!pl.s.ok){toast('wb',pl.s.msg+'.',2200);WB.b=null;return}roomConfirm(pl);return}
  if(!t||t.none){toast('wb','Aim at something first.',1500);return}
  if(k==='sledge'){if(t.prop){const p=t.prop;if(p.lot){toast('wb','That belongs to a town building. Demolish it from Town View.',2600);return}if(p.tid==='hall'){toast('wb','The hearthstone is the heart of the town. It stays.',2400);return}removeProp(p,true);sfx.brk&&sfx.brk(BID.planks);town.anaVer=-1;return}
    const b=t.b;if(NATURAL.has(b)||lotAt[t.x+t.z*SX]){toast('wb',NATURAL.has(b)?'Use INTERACT to gather natural things.':'That belongs to a town building. Demolish it from Town View.',2400);return}
    setBlock(t.x,t.y,t.z,AIR);const it=itemOfBlock(b);if(it&&!isCreative()&&Math.random()<.5)giveItem(it,1,true);sfx.brk&&sfx.brk(b);return}
  if(t.prop){toast('wb','Aim at a wall, not furniture.',1600);return}const b=t.b;if(NATURAL.has(b)||!B[b].solid){toast('wb','Aim at a wall you built.',1600);return}
  if(lotAt[t.x+t.z*SX]&&!isCreative()){const l=lotOf(lotAt[t.x+t.z*SX]);if(l&&!l.player){toast('wb','That house belongs to a family. Make it your home first.',2600);return}}
  if(k==='window'){if(!payFor('planks',1))return;setBlock(t.x,t.y,t.z,BID.window);sfx.place&&sfx.place();worldVer++;return}
  if(k==='door'){let y=t.y;while(y>1&&get(t.x,y-1,t.z)===b)y--;if(get(t.x,y+1,t.z)!==b){toast('wb','The wall needs to be two blocks high here.',2000);return}if(!payFor('planks',2))return;
    setBlock(t.x,y,t.z,AIR);setBlock(t.x,y+1,t.z,AIR);const alongX=get(t.x+1,y,t.z)===b||get(t.x-1,y,t.z)===b;addProp('door',t.x,y,t.z,alongX?0:1);sfx.place&&sfx.place();worldVer++;town.anaVer=-1;return}
  if(k==='paint'){const nb=BID[WB.mat];if(!nb||nb===b){toast('wb','That wall is already '+WB.mat.replace('_',' ')+'.',1600);return}const it=BP_ITEM[WB.mat]||itemOfBlock(nb)||WB.mat;
    const ax=t.nx?'x':t.nz?'z':'y';const seen=new Set(),Q=[[t.x,t.y,t.z]],cells=[];while(Q.length&&cells.length<160){const[x,y,z]=Q.pop();const key=x+','+y+','+z;if(seen.has(key))continue;seen.add(key);if(get(x,y,z)!==b)continue;cells.push([x,y,z]);
      for(const[dx,dy,dz]of[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]){if((ax==='x'&&dx)||(ax==='z'&&dz)||(ax==='y'&&dy))continue;Q.push([x+dx,y+dy,z+dz])}}
    let n=0;for(const[x,y,z]of cells){if(!isCreative()){if((inv[it]||0)>0)takeItem(it,1);else if((town.stock[it]||0)>0)stockAdd(it,-1);else break}setBlock(x,y,z,nb);n++}
    if(n<cells.length)toast('wb','Painted '+n+' of '+cells.length+'. You ran out of '+(ITEMS[it]?ITEMS[it].label:it)+'.',2600);else toast('wb','Painted '+n+' pieces.',1400);sfx.place&&sfx.place();worldVer++;return}}
function payFor(id,n){if(isCreative())return true;if((inv[id]||0)>=n){takeItem(id,n);return true}if((town.stock[id]||0)>=n){stockAdd(id,-n);return true}toast('wb','Needs '+n+' '+(ITEMS[id]?ITEMS[id].label:id)+'.',2000);return false}
let _ib=null;function itemOfBlock(b){if(!_ib){_ib={};for(const k in ITEMS){const it=ITEMS[k];if(it.kind==='block'&&_ib[it.block]===undefined)_ib[it.block]=k}_ib[BID.logx]='log';_ib[BID.logz]='log'}return _ib[b]||null}
function roomConfirm(pl){if(document.pointerLockElement)document.exitPointerLock();inMenu=true;paused=true;setHud(false);const d=BP_DEF[pl.id];const c=bpPlanCost(pl.id,1),ca=bpPlanCost(pl.id,EFF_AUTO);
  showScreen(`<div class="panel"><h2>${d.label}</h2><p>${ROOM_WALLS.find(q=>q[0]===WB.wall)[1]} walls, ${ROOM_ROOFS.find(q=>q[0]===WB.roof)[1].toLowerCase()} roof, a door facing you and a plank floor.</p>
    <p><b>Build it yourself</b> (The Forest): a ghost blueprint appears. Walk to the flag and press USE to add ${isCreative()?'pieces':costText(c)}.</p><p><b>Town builders</b>: jobless villagers raise it from the stockpile for about ${isCreative()?'nothing':costText(ca)}.</p>
    <button class="btn pri" data-a="hand">Lay the blueprint</button><button class="btn" data-a="auto">Let the town builders do it</button><button class="btn" data-a="cancel">Cancel</button></div>`);
  scr.onclick=e=>{const b=e.target.closest('button');if(!b)return;sfx.ui&&sfx.ui();const a=b.dataset.a;closePanel();if(a==='cancel'){WB.b=null;wbBar();return}
    if(placeBP(pl.id,pl.rot,pl.ccx,pl.ccz,{auto:a==='auto'})){G.bpl=1;toast('wb','Blueprint laid. '+(a==='auto'?'Builders will come by day.':'Bring logs to the flag.'),3000);WB.a=null;WB.b=null;wbBar()}}}
/* ghosts for the walk build tools */
function drawWalkGhost(){if(bmOn||IN.on||!WB.tool)return;gl.useProgram(progE.p);enableAttrs(progE.a.aPos,progE.a.aNor);gl.bindBuffer(gl.ARRAY_BUFFER,cubeBuf);gl.vertexAttribPointer(progE.a.aPos,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(progE.a.aNor,3,gl.FLOAT,false,24,12);
  gl.uniformMatrix4fv(progE.u.uVP,false,mVP);gl.uniform1f(progE.u.uEmit,1);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.disable(gl.CULL_FACE);
  const box=(x,y,z,w,h,d,c)=>{setTRS(tA,x,y,z,0,w,h,d);gl.uniformMatrix4fv(progE.u.uModel,false,tA);gl.uniform4f(progE.u.uColor,c[0],c[1],c[2],c[3]);gl.drawArrays(gl.TRIANGLES,0,cubeV.length/6)};
  if(WB.tool==='room'){const c=aimCell();if(!WB.a){if(c){const y=groundY(c[0],c[1])+1;box(c[0]+.5,y+.05,c[1]+.5,1,.1,1,[.6,.9,1,.5])}}else{const pl=roomPlan();if(pl){const r=pl.r,ok=pl.s.ok,col=ok?[.55,.95,.6,.32]:[.95,.4,.35,.32];const y=(pl.s.base||groundY(r.x0,r.z0)+1);
      box(r.x0+r.sx/2,y+1.5,r.z0+.5,r.sx,3,.12,col);box(r.x0+r.sx/2,y+1.5,r.z0+r.sz-.5,r.sx,3,.12,col);box(r.x0+.5,y+1.5,r.z0+r.sz/2,.12,3,r.sz,col);box(r.x0+r.sx-.5,y+1.5,r.z0+r.sz/2,.12,3,r.sz,col);box(r.x0+r.sx/2,y+.03,r.z0+r.sz/2,r.sx,.06,r.sz,[col[0],col[1],col[2],.18])}}}
  else{const t=tgt;if(t&&!t.none){const c=WB.tool==='sledge'?[1,.35,.3,.35]:[.6,.85,1,.35];if(t.prop){const p=t.prop;box(p.cx,p.y+p.t.h/2,p.cz,p.W+.1,p.t.h+.1,p.D+.1,c)}else box(t.x+.5,t.y+.5,t.z+.5,1.04,1.04,1.04,c)}}
  gl.depthMask(true);gl.enable(gl.CULL_FACE)}
function walkSave(){return{e:Math.round(P.energy),s:Math.round(P.social),f:Math.round(P.fun)}}
function walkLoad(d){needsReset();if(d){P.energy=d.e??100;P.social=d.s??80;P.fun=d.f??80}}
function walkTick(dt){needsTick(dt);actTick(dt);promptTick(dt);if(WB.tool&&(bmOn||IN.on))wbEnd();else if(WB.tool&&WB.a&&!WB.b){const n=performance.now();if(!WB._t||n-WB._t>200){WB._t=n;wbBar()}}}

{const _og=openGuide;window._oldGuide=_og;openGuide=function(){openWalkBuild()}}
{const _d=drawBPOverlay;drawBPOverlay=function(){_d();drawWalkGhost()}}

