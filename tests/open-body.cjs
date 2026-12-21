// Lisuna's body through the open days (055zzzx): work costs food, the family's food comes from the work, a long fast takes
// her wind (stamina ceiling and refill, focus), not her strength, and the third morning remembers a hungry day.
// Run: node tests/open-body.cjs
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const hooks=[];
const env={Math,Infinity,Object,S:{dayLen:45},P:{x:0,y:10,z:0,vx:0,vz:0,sprint:false,stam:100,inWater:false},AC:null,
  document:{hidden:false,body:{classList:{contains:()=>true}}},
  HH:{on:(name,f,o)=>{assert.ok(['claudeA','claudeB','sol','bea','codex','mantecas','claude1','claude2','lead'].includes(o.owner));hooks.push([name,f])}}};
vm.runInNewContext(fs.readFileSync('source/main/055zzzx-open-body.js','utf8'),env);
const B=env.HH.openBody16,P=env.P;
assert.equal(hooks[0][0],'poseBones:pose');

// A real minute of play is 32 game minutes on a 45-minute day.
function play(p,day,sec,set){const leg={};for(let t=0;t<sec;t+=1/30){set?.(t);day.tick(1/30,leg,set?.busy||'');day.after(leg)}return leg}

// 1. An old save has no body: Day 2 starts after the supper, before breakfast.
const p={flags:{},family:{},focus:80};
const day=B.start(p);
assert.equal(p.body16.fuel,400);assert.equal(B.stage(p),'');

// 2. Standing costs little; walking more; running much more; climbing adds its own work.
const cost=(f)=>{const q={flags:{},focus:80},d=B.start(q);play(q,d,60,f);return 400-q.body16.fuel};
const stand=cost(()=>{P.vx=P.vz=0;P.sprint=false}),walk=cost(()=>{P.vx=2.3;P.sprint=false});
const run=cost(()=>{P.vx=6;P.sprint=true});
let y=10;const climb=cost(()=>{P.vx=2.3;P.sprint=false;P.y=(y+=.02)});
console.log('kcal a real minute: stand',stand.toFixed(1),'walk',walk.toFixed(1),'run',run.toFixed(1),'walk uphill',climb.toFixed(1));
assert.ok(stand<walk&&walk<run&&walk<climb,'harder work costs more');
assert.ok(Math.abs(walk-3.5*50*32/60)<1,'walking is 3.5 METs on the game clock');
P.y=10;P.vx=0;

// 3. A whole Day 2 (about 20 real minutes) doing nothing but walking leaves her hungry, then empty, then weak; each stage says so once.
const q={flags:{},focus:80},d2=B.start(q);const said=[];let last='';
const legW={};
for(let t=0;t<20*60;t+=1/30){P.vx=2.3;P.sprint=false;d2.tick(1/30,legW,'');legW.hint='walk';d2.after(legW);if(legW.hint!=='walk'&&legW.hint!==last){said.push(legW.hint);last=legW.hint}}
console.log('after 20 real minutes walking:',Math.round(q.body16.fuel),'kcal,',B.stage(q),'| focus',q.focus.toFixed(1));
console.log(said.join('\n'));
assert.equal(B.stage(q),'weak');
assert.equal(said.length,3,'one thought for each stage');
assert.ok(said[1].includes('Mother has barley'),'empty says where food is');
assert.ok(q.focus<80,'an empty body loses focus');

// 4. Weak: the stamina ceiling falls and the refill slows (endurance), and the fight starts with less wind.
P.stam=100;play(q,d2,1/30);assert.ok(P.stam<=65.01,'stamina ceiling at 65');
P.stam=20;const before=P.stam;
const legS={};d2.tick(1/30,legS,'');P.stam+=24/30;d2.tick(1/30,legS,'');
assert.ok(P.stam-before<24/30*.7,'the refill is slower');
const w=B.fight(q);assert.equal(w.top,65);assert.equal(w.rate,.6);
assert.deepEqual({...B.fight({flags:{}})},{top:100,rate:1});

// 5. Food from the work: once each a day.
const f0=q.body16.fuel;assert.equal(B.meal(q,'mill'),450);assert.equal(B.meal(q,'mill'),0);
assert.equal(Math.round(q.body16.fuel-f0),450);
const r={flags:{},focus:80};B.start(r);r.body16.fuel=-700;
const ralena=B.offer('ralena',r);assert.ok(ralena.startsWith('Si thusantha, kivo.'),'Mother sees it, in Keilan');
assert.ok(B.offer('ivo',r).includes('Si molilne?'));
const oren=B.offer('oren',r,true);assert.ok(oren.includes('Roluu ithe'));assert.equal(Math.round(r.body16.fuel),-425,'Oren’s milk');
assert.equal(B.offer('oren',{flags:{}},false),'','no goats, no milk');
const fed={flags:{}};B.start(fed);assert.equal(B.offer('ralena',fed),'','a fed daughter hears the usual line');
assert.ok(B.offer('oren',fed,true).includes('pass it back and forth'));

// 6. The third morning: a hungry Day 2 is remembered at the bread, and she eats Mother's piece too.
const h={flags:{}};B.start(h);h.body16.fuel=-400;
const text=B.offer('breakfast',h);assert.ok(text.includes('pushes hers across'),text);
assert.equal(B.stage(h),"hungry","bread lifts her out of empty; a hungry Day 2 still shows on Day 3");assert.equal(B.offer('breakfast',h),'','bread once');
const g={flags:{}};B.start(g);g.body16.fuel=300;assert.equal(B.offer('breakfast',g),'');

// 7. Waiting and sleep cost the resting rate.
const s={flags:{}};B.start(s);B.pass(s,8,true);assert.equal(Math.round(400-s.body16.fuel),380);

// 8. The slump: on Lisuna only, only while empty or weak.
const A={T1:[0,0,0],H1:[0,0,0],la:1,ra:1,lz:0,rz:0};B.start(q);
hooks[0][1](A,null,{castId:'orig.lisuna'},{});assert.ok(A.T1[0]<0&&A.la<1,'weak: shoulders forward, arms heavy');
const A2={T1:[0,0,0],H1:[0,0,0],la:1,ra:1,lz:0,rz:0};hooks[0][1](A2,null,{castId:'orig.mateo'},{});assert.equal(A2.T1[0],0);
const A3={T1:[0,0,0],H1:[0,0,0],la:1,ra:1,lz:0,rz:0};hooks[0][1](A3,null,{castId:'orig.lisuna'},{fight:true});assert.equal(A3.T1[0],0);
console.log('PASS open-body');
