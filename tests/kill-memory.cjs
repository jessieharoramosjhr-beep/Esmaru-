// Kill memories (055zzzzn, KILLMEM16), the logic without a browser: a kill near her is recorded from the ring (frames
// before and after, the victim standing until it falls); the dream's pieces by stage band and night (in order the
// first night, out of order after, the repeats falling away as she goes cold); the wake lines and the twist from the
// third night; at most 24 memories keep their frames; the day flash once per place per night; old saves load.
// Run from the repository root: node tests/kill-memory.cjs
const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm');
const src=fs.readFileSync('source/main/'+fs.readdirSync('source/main').find(f=>f.startsWith('055zzzzn-')),'utf8');
const hooks={},said=[],story={prep16:{tod:.31,leg:'spring'}};
const cls=new Set(['lisuna16']);
const w={HH:{on:(n,f)=>{hooks[n]=f},lisunaDays:{live:()=>({story})},unravel16:{trace:()=>({stage:w.stage})},openHunt16:{say:t=>said.push(t)}},
  stage:0,P:{x:0,y:10,z:0,yaw:0,pitch:0,vx:0,vz:0},ents:[],S:{volume:0},C117_BUILD:{},C117:{hid:[],q:[]},
  document:{body:{appendChild(){},classList:{contains:c=>cls.has(c),add(){},remove(){}}},getElementById:()=>null,createElement:()=>({style:{}}),head:{appendChild(){}}},
  c117Yaw:(dx,dz)=>Math.atan2(-dx,-dz),c117Gy:()=>10,hookId102:()=>'me',byPid112:id=>w.ents.find(e=>e.id===id),sexOf:e=>e.v.sex,
  performance:{now:()=>w.now},now:0,setTimeout:()=>0,Math,Float32Array,WeakMap,Array,String,Number,Object,JSON,console};
vm.runInNewContext(src,w);
const K=w.HH.killMemory16,D=K.debug;
assert.ok(hooks['combat:kill']&&hooks['tick:after'],'hooks registered');
// 1. A goat walks toward her for 8 s while she watches; then she kills it (combat:kill, her as attacker).
const goat={id:'g1',type:'goat72',def:{},x:0,y:10,z:-12,yaw:0,state:'idle'};w.ents.push(goat);
const tick=n=>{for(let i=0;i<n;i++){w.now+=100;K.tick(.1)}};
for(let i=0;i<80;i++){goat.z+=.1;tick(1)}
hooks['combat:kill']({attacker:'me',defender:'g1'});goat.state='dead';
assert.equal(K.trace().pend,1,'held open for the after');
tick(20);
let t=K.trace();assert.equal(t.made,1);assert.equal(t.list.length,1);
const m=story.mem16.list[0];console.log('memory',m.kind,m.F,m.K);
assert.equal(m.kind,'goat');assert.equal(m.F,76);assert.equal(m.K,60,'six seconds before');
assert.equal(m.them[0*5+4],0,'standing before');assert.equal(m.them[m.K*5+4],1,'down at the kill');
assert.ok(m.them[0*5+2]<m.them[(m.K-1)*5+2],'it walked toward her');
const Dm=D.frames(m);assert.ok(Math.abs(Dm.t[10*5+3]-w.c117Yaw(0,.1))<1e-6,'faces the way it walked');
// 2. The pieces.
const seg=(band,n)=>{m.n=n;return D.plan(m,Dm,band)};
let p=seg(0,0);assert.equal(p.length,4);assert.equal(JSON.stringify(p.map(q=>q.push)),'[0,1,2,3]','the run, then the worst second three times');
assert.equal(p[0].a,m.K-40);
p=seg(0,1);assert.equal(p.length,7,'three pieces, the moment, three repeats');assert.ok(p.slice(0,3).some((q,i,a)=>i&&q.a<a[i-1].a),'out of order');
p=seg(1,1);assert.equal(p.filter(q=>q.push).length,2,'Humen: twice');
p=seg(2,1);assert.equal(p.filter(q=>q.push).length,1,'Silvu: once');
p=seg(3,4);assert.equal(p.length,2,'the hearth unkept: in order, once, and still there');
// 3. What she says on waking.
m.n=0;assert.match(D.wakeLine(m,0),/^I woke up with my hands shut tight/);
m.n=2;assert.match(D.wakeLine(m,0),/This time it turned and looked at me\.$/);
assert.doesNotMatch(D.wakeLine(m,2),/turned/,'no flinch from outside');
assert.match(D.wakeLine({kind:'person',who:'Asha Wren',sex:'f',n:2},0),/^I woke up and I couldn’t breathe\. Asha again\. She was looking.*This time she turned/);
assert.equal(D.wakeLine({kind:'person',who:'',sex:'m',n:0},3),'The man again. I know how it ends.');
// 4. The day flash: not before a night has passed; then once per night at the place.
D.flashCheck(story);assert.equal(K.trace().flashes,0,'not the same day');
story.mem16.nights=1;w.P.x=m.x+1;w.P.z=m.z;D.flashCheck(story);D.flashCheck(story);
t=K.trace();assert.equal(t.flashes,1);assert.equal(said.at(-1),'Here. I held it down here.');
w.stage=3;story.mem16.nights=2;D.flashCheck(story);assert.equal(said.at(-1),'This is where it happened.','colder later');
// 5. At most 24 keep their frames; a person keeps hers longer than an animal.
const st=D.store(story);st.list.push({id:90,kind:'person',F:5,her:[],them:[]});
for(let i=0;i<30;i++)st.list.push({id:100+i,kind:'lizard',F:5,her:[],them:[]});
D.trim(st);assert.equal(st.list.filter(q=>q.F).length,24);assert.equal(st.list.find(q=>q.id===90).F,5,'the person keeps hers');
const old=st.list.find(q=>!q.F);const R=D.frames(old);assert.equal(R.F,30,'a memory past the cap is rebuilt where it was');
// 6. A kill in a scripted scene, with the recorder idle: kept at once, without a run-up.
w.now+=5000;const man={id:'p1',v:{name:'Diego Ruiz',sex:'m'},x:3,y:10,z:3,yaw:0};w.ents.push(man);
hooks['combat:kill']({attacker:'me',defender:'p1'});
const sm=story.mem16.list.at(-1);assert.equal(sm.kind,'person');assert.equal(sm.who,'Diego Ruiz');assert.equal(sm.still,1);assert.equal(sm.F,30);
assert.equal(K.trace().pend,0,'nothing left waiting');
// 7. An old save: no mem16 at all.
const bare={prep16:{}};D.flashCheck(bare);assert.equal(K.night({story:bare,island:{setStage(){}},onFrame(){}},bare.prep16,()=>{}),false,'nothing to dream');
assert.equal(K.trace().err,'');
console.log('PASS kill memories: recorded with before and after, pieces by stage and night, wake lines and the twist, the day flash, the cap, old saves');
