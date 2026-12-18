// Deterministic Web Audio node doubles. Also run lisuna-audio.cjs for rendered samples.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const wild=fs.readFileSync('source/main/054-wild-arrivals-v1-11.js','utf8');
const island=fs.readFileSync('source/main/055zzzb-island-night.js','utf8');
const param=()=>({value:0,setTargetAtTime(v){this.value=v}});
const node=()=>({connect(){},disconnect(){},start(){},gain:param(),pan:param(),frequency:param(),playbackRate:param()});
const c={AC:{currentTime:1,state:'running',createBufferSource:node,createStereoPanner:node,createBiquadFilter:node,createGain:node},
  P:{y:0,yaw:0},S:{volume:1},HH:{on(){}},IN:{},CINE69:{},CINE84:{},master:{},running:true,inMenu:false,camEx:0,camEz:0,camEy:.65,
  mView:[1,0,0,0,0,0,0,0,0],lawLOS:()=>true,clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),dist111:(e,x,z)=>Math.hypot(e.x-x,e.z-z)};
vm.runInNewContext(island.slice(island.indexOf('function islandPan16'),island.indexOf('function islandMix16'))+
  wild.slice(wild.indexOf('const VOICE111 ='),wild.indexOf('/* who calls'))+';this.bus=VOICE111;',c);
for(const n of c.bus.files)c.bus.buf[n]={};
const goat={x:8,y:0,z:0};
assert.ok(c.voice111(goat,'goat-bleat'));
const a=c.bus.slots[0],near=a.g.gain.value,hz=a.lp.frequency.value;
assert.ok(a.pan.pan.value>.85);
assert.equal(c.voice111(goat,'goat-kid'),false);
assert.equal(c.voice111({...goat},'goat-bleat'),false);
const tick=()=>{c.AC.currentTime+=.1;c.updateCalls111()};
c.mView[0]=-1;tick();assert.ok(a.pan.pan.value<-.85);
goat.x=-8;tick();assert.ok(a.pan.pan.value>.85);
c.lawLOS=()=>false;tick();assert.ok(a.g.gain.value<near*.5&&a.lp.frequency.value<hz);
c.CINE69.scene=true;tick();assert.ok(a.g.gain.value<near*.17);
goat.x=35;tick();assert.equal(a.g.gain.value,0);
for(const sound of ['cat-meow','pig-grunt','rabbit-thump'])assert.ok(c.voice111({x:1,z:2},sound));
assert.equal(c.bus.voices,4);assert.equal(c.voice111({x:1,z:1},'cattle-low'),false);
a.src.onended();a.src.onended();assert.equal(c.bus.voices,3);
c.AC.createStereoPanner=null;
assert.ok(c.voice111({x:2,z:3},'cattle-low'));assert.equal(c.bus.voices,4);
for(const voice of c.bus.slots)voice.src.onended();
assert.equal(c.bus.voices,0);
console.log('PASS camera turn, moving source, cover, dialogue, duplicate prevention, four calls, cleanup and mono');
