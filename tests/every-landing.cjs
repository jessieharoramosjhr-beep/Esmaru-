// Every island gives a landing, so every new Story starts as Lisuna (LANDING16, 055zzzzzz5; 052 HH.shore18).
// Jessie, 24 Dec 2026: "when I start the game, it starts as Mateo again ... we literally have the whole first 3 days as Lisuna".
// On one new island in eight the coastal start found no place for the canoe and the beds, and the player was left as Mateo.
// No browser: the real bundle raises the islands in plain Node through the game's own startGame (tests/node-island.cjs).
//   1. Islands that always worked keep the landing they had (place and steps to the water, taken from the build before this).
//   2. Islands where the start used to be given up: her night is called, seven dry beds, a canoe afloat, a way to the water.
//   3. Islands spoiled on purpose, one for each later step, down to one where choosing a landing throws. She wakes every time.
// About 100 s. Run from the repository root: node tests/every-landing.cjs   (MORE=40 adds forty random islands)
const assert=require('node:assert/strict'),t0=Date.now(),game=require('./node-island.cjs')({realTime:true});
const KEPT={905357006:[247.5,69.5,188],7:[169.5,21.5,326],11:[269.5,227.5,324],23:[223.5,35.5,324]};
const LOST=[20225272,60181694,86021439,98403030,159666813,266435528,365418534,449693259];
const look=`(()=>{const s=HH.shore18.state(),b=HH.canoe18.state().boat,w=props.find(p=>p.tid==='well'),e=s.route.at(-1),L=s.land;return {
  on:s.on,hers:!!s.lisuna?.pending,land:[L.x,L.z],steps:s.route.length,dry:L.y>SEA+1&&!waterAt(L.x,L.y,L.z),
  beds:props.filter(p=>p.campaignBed70).length,crew:Object.keys(s.crew).length,afloat:!!b&&HH.canoe18.floatable(b.x,b.z,b.yaw),oar:b?Math.hypot(b.x-L.x,b.z-L.z):null,
  gap:Math.max(0,...s.route.slice(1).map((q,i)=>Math.abs(q.x-s.route[i].x)+Math.abs(q.z-s.route[i].z))),water:w?Math.hypot(e.x-w.cx,e.z-w.cz):null,
  last:HH.landing16.last,errors:HH.shore18.errors.splice(0),words:HH.landing16.err}})()`;
function start(seed,before){const r=game.story(seed,before),s=game.json(look);assert.ok(r.running,'the world runs');assert.ok(r.night&&s.on&&s.hers,'Lisuna wakes on '+seed);assert.ok(s.steps>=2&&s.crew===7,'a road and a crew');return s}
function whole(s,seed){assert.equal(s.beds,7,seed+': seven beds');assert.ok(s.dry,seed+': dry footing');assert.ok(s.afloat&&s.oar<9,seed+': the canoe floats beside it');assert.ok(s.gap<=1&&s.water<5,seed+': an unbroken way to the water');assert.deepEqual(s.errors,[])}
for(const [seed,want] of Object.entries(KEPT)){const s=start(+seed);whole(s,seed);assert.deepEqual([...s.land,s.steps],want,'the landing of '+seed+' has not moved')}
console.log('PASS islands that worked keep their landing',Object.keys(KEPT).length,((Date.now()-t0)/1000|0)+' s');
let slow=0;for(const seed of LOST){const s=start(seed);whole(s,seed);assert.equal(s.last.step,'list');slow=Math.max(slow,s.last.ms)}
console.log('PASS islands that were given up have one now',LOST.length,'longest extra search',slow+' ms',((Date.now()-t0)/1000|0)+' s');
// `far` marks how many steps each cell is from the open sea
const far=`const wet=HH.shore18.oceanMap(),far=new Uint8Array(SX*SZ).fill(99),q=[];for(let i=0;i<wet.length;i++)if(wet[i]){far[i]=0;q.push(i)}for(let k=0;k<q.length;k++)if(far[q[k]]<16)for(const d of [1,-1,SX,-SX]){const j=q[k]+d;if(far[j]===99){far[j]=far[q[k]]+1;q.push(j)}}`;
const spoil={
  camp:['no bed fits where the old rule looks',`{const f=canPlaceProp;canPlaceProp=function(t,x){return t.id==='bed'&&(x&1)?'no':f.apply(this,arguments)};__undo=()=>canPlaceProp=f}`],
  coast:['every shore a bank six blocks high',`{${far}for(let i=0;i<far.length;i++)if(far[i]>0&&far[i]<=16){const x=i%SX,z=i/SX|0,g=groundY(x,z);if(g>=SEA&&g<SEA+6)grdSetCol(x,z,SEA+6,true)}}`],
  level:['no two rows of the island level',`{for(let z=2;z<SZ-2;z++)for(let x=2;x<SX-2;x++){const g=groundY(x,z);if(g>=SEA&&(g+z&1)&&world[IDX(x,g+1,z)]!==LOG){world[IDX(x,g,z)]=AIR;const t=world[IDX(x,g-1,z)];if(!t||t===WATER)world[IDX(x,g-1,z)]=DIRT;terrainHeights[x+z*SX]=g-1;recalcCol(x,z)}}}`],
  bare:['a ditch round the village nobody can cross',`{const w=props.find(p=>p.tid==='well');for(let z=2;z<SZ-2;z++)for(let x=2;x<SX-2;x++){const d=Math.hypot(x-w.cx,z-w.cz);if(d>52&&d<58)for(let y=6;y<SY-1;y++)world[IDX(x,y,z)]=AIR;if(d>50&&d<60)recalcCol(x,z)}}`],
};
for(const [step,[what,code]] of Object.entries(spoil)){
  const s=start(905357006,`window.__undo=null;${code}1`);game.ev('window.__undo&&__undo(),1');
  /* the worn path from Lisuna's rock (055zzzzzzzm) is laid after the spoiling and is level itself: an earlier step may find room beside it */
  assert.ok(s.last?.step===step||step==='level'&&['list','camp','coast'].includes(s.last?.step),what+': '+s.last?.step);assert.equal(s.beds,7);if(step!=='bare')assert.ok(s.afloat,step+': the canoe floats');console.log('PASS',what,'->',s.last.step,JSON.stringify({beds:s.beds,canoe:s.afloat,steps:s.steps,ms:s.last.ms}));
}
const s=start(905357006,`{const f=HH.canoe18.floatable;window.__undo=()=>HH.canoe18.floatable=f;HH.canoe18.floatable=()=>{throw new Error('spoiled on purpose')}}1`);game.ev('__undo(),1');
assert.match(s.errors[0]||'',/spoiled on purpose/);assert.equal(s.beds,7);console.log('PASS choosing a landing throws -> she wakes all the same',JSON.stringify({beds:s.beds,canoe:s.afloat,steps:s.steps}));
if(process.env.MORE){let x=20261225,odd={};for(let i=0;i<+process.env.MORE;i++){x=(Math.imul(x,1103515245)+12345)>>>0;const seed=(x>>>1)%1e9,s=start(seed);whole(s,seed);const k=s.last?s.last.step:'as before';odd[k]=(odd[k]||0)+1;game.ev('HH.landing16.last=null,1')}console.log('PASS random islands',JSON.stringify(odd))}
assert.deepEqual(game.errors.filter(e=>!/^$/.test(e)),[],'no errors in the console');console.log('PASS every island gives a landing',((Date.now()-t0)/1000|0)+' s');
