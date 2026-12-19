const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=name=>fs.readFileSync('source/main/'+name+'.js','utf8');
function part(src,a,b){
  const i=src.indexOf(a),j=src.indexOf(b,i+1);
  assert.ok(i!==-1&&j>i,a);return src.slice(i,j);
}
let pose;
const ctx={HH:{on:(name,fn,options)=>{assert.ok(options.owner);pose=fn}},clamp:(x,a,b)=>Math.max(a,Math.min(x,b)),BFACE:{cap:true},CB:{},OL119_STAB:{dur:1.55,hits:[.30,.47,.64]}};
vm.createContext(ctx);
const brawl=read('039-sea-v119'),cine=read('040-anim-v119');
vm.runInContext([read('055zh-pale-performance-data'),read('055zhc-feeding-take-data'),
  part(brawl,'const AN119 =','/* ---------- the clips'),
  part(cine,"an119Def('stab',",'/* ---------- 4. the lasso'),
  part(read('055w-face-capture'),'const CAPF =','/* which captured face'),
  read('055zzzi-encounter-takes')].join('\n'),ctx);
const A=()=>({ra:0,la:0,rz:0,lz:0,rf:0,lf:0,T1:[0,0,0],H1:[0,0,0],P0:[1,0,0,0]});
const takes=ctx.HH.encounterTakes;
for(const reverse of [false,true]){
  const q=A(),victim=A();
  takes.stab(q,{},1,false,reverse);takes.stab(victim,{},1,true,reverse);
  assert.ok(q.ra>.6);assert.ok(Math.abs(victim.T1[0])>.14);
  assert.ok([...q.T1,...victim.T1,...q.H1,...victim.H1].every(Number.isFinite));
  const grip={player63:true};ctx.CB.ex={ol119:{back:reverse},t:.55};
  pose(q,{},null,grip);assert.equal(grip.paleCaptureHands[1].length,20);
  assert.ok(grip.paleCaptureHands[1].every(Number.isFinite));
  const sample=Array.from(grip.paleCaptureHands[1]);ctx.CB.ex.t=.78;
  pose(q,{},null,grip);assert.notDeepEqual(Array.from(grip.paleCaptureHands[1]),sample);
}
// The wrist stops briefly, the arm extends once and the head follows.
// Perturb a measured elbow sample to confirm that playback uses the take.
const at=k=>{const q=A();takes.stab(q,{},k,false,true);return q};
const apex=at(.4),contact=at(1),rebound=at(1.5);
assert.ok(contact.ra>apex.ra+.7&&contact.ra>rebound.ra);
assert.deepEqual(at(0),A());assert.deepEqual(at(2),A());
const body=vm.runInContext('PALE_FEED_DATA.clips.prepareBody',ctx);
assert.equal(body.source,'IMG_2533');
body.frames[18][7]+=.25;
assert.ok(at(1.5).rf>rebound.rf+.1);
body.frames[18][7]-=.25;
for(const name of ['sad','mad','scared']){
  const c={talk:true};takes.face(c,name,.7,.65,1);
  assert.equal(c.face.encounter16,1);assert.equal(c.face.jaw,undefined);
  assert.ok(Object.values(c.face).every(Number.isFinite));
}
const frames=vm.runInContext("['watch','stalk','rakeLeft','rakeRight'].map(k=>PALE_CAPTURE_DATA.clips[k].frames)",ctx);
for(const list of frames)assert.ok(list.length>=24&&list.every(row=>row.every(Number.isFinite)));
console.log('PASS paired jab and reaction, two captured grips, speech-safe expressions and Pale samples');
