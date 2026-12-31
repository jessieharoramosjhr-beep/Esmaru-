// Exercise the same stage the controller drives. Use a silent media double to
// inspect every branch, including missing and interrupted takes.
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const HH={},P={},S={volume:1},H={},T={},G={},events=new Set(),channels=new Set();
const element=()=>({append(){},remove(){},querySelector:()=>({firstChild:{nextSibling:{}},lastChild:{}}),
  querySelectorAll:()=>[{},{}],closest:()=>({parentElement:{append(){}}})});
const document={createElement:element,hidden:false,addEventListener(_,fn){events.add(fn)},removeEventListener(_,fn){events.delete(fn)}};
class Audio{
  constructor(src){this.src=src;this.paused=true}
  play(){this.paused=false;return Promise.resolve()}
  pause(){this.paused=true}
}
const mix={
  add(audio,q){const v={audio,q};channels.add(v);return v},
  remove(v){channels.delete(v)}
};
const sandbox={document,HH,P,S,C117_POSE:{},camFovY(){},Audio};
for(const f of ['055zzzm-sisters-wood','055zzzn-wood-performance'])
  vm.runInNewContext(fs.readFileSync('source/main/'+f+'.js','utf8'),sandbox);
const {freedScript:lines,seconds}=HH.sistersWood;
const stage=HH.woodStage({el:element,island:{mix}},{version:'freed'},H,T,G,{},lines);
const takes=()=>[...channels].filter(v=>v.speech);
const files=new Set();
assert.equal(lines.length,65);
assert.equal(seconds.length,65);
stage.warm();
for(const [i,[id,speaker]] of lines.entries()){
  stage.cue(i);
  const [v]=takes();
  assert.equal(takes().length,1);
  const who=speaker==='Man'?'gil':speaker.toLowerCase();
  const src='audio/voice/'+who+'/'+who+'_paper_'+id.toLowerCase().replace('.','_')+'.mp3';
  assert.equal(v.audio.src,src);
  assert.equal(v.audio.paused,false);
  assert.equal(v.center,i===60);
  assert.equal(v.q,({Man:G,Lisuna:P,Tavi:T,Hesa:H})[speaker]);
  const path='game/audio/voice/'+who+'/';
  const row=fs.readFileSync(path+'CREDITS.md','utf8').split('\n').find(r=>r.includes('| '+id+' |'));
  assert.equal(Number(row.split('|')[3].trim().split(' ')[0]),seconds[i]);
  assert.ok(fs.statSync('game/'+src).size>1024);
  files.add(src);
}
assert.equal(files.size,65);
if(fs.existsSync('game/files.json')){
  const list=Object.keys(JSON.parse(fs.readFileSync('game/files.json')).files);
  assert.deepEqual(new Set(list.filter(k=>k.includes('_paper_s')&&k.endsWith('.mp3'))),files);
}
const last=takes()[0].audio;
document.hidden=true;events.forEach(f=>f());assert.ok(last.paused);
document.hidden=false;events.forEach(f=>f());assert.ok(!last.paused);
stage.cue(-1);assert.ok(last.paused);assert.equal(takes().length,0);
Audio.prototype.play=()=>Promise.reject(Error('missing'));
stage.cue(56);stage.cue(61);
S.volume=0;stage.cue(62);assert.equal(takes().length,0);
stage.close();assert.equal(events.size,0);assert.equal(channels.size,0);
console.log('PASS 65 recorded takes, timing, placement, thought, interruption, visibility, mute, unavailable audio and cleanup');

// An imported rehearsal must match the game even on a fresh Studio island.
const offer=JSON.parse(fs.readFileSync('docs/scripts/lisuna/day-02/the-sisters-free-on-paper/offer.scene.json','utf8'));
const source=fs.readFileSync('source/studio/01-shot.js','utf8'),M={};
vm.runInNewContext(source.slice(source.indexOf('  const PALE ='),source.indexOf('  const ALIAS = M.alias')),{M});
for(const [name,age] of [['Hesa',24],['Tavi',21]]){
  const role=M.roles[name];
  assert.equal(role[0],age);
  assert.equal(role[2].castId,'orig.two1125-'+name.toLowerCase());
}
assert.equal(offer.lines.length,6);
let time=0;
for(const [k,l] of offer.lines.entries()){
  const i=23+k,[cue,speaker,,caption]=lines[i],name=speaker.toLowerCase();
  assert.equal(offer.shot.people.find(a=>a.id===l.who).who,speaker);
  assert.equal(l.file,'audio/voice/'+name+'/'+name+'_paper_'+cue.toLowerCase().replace('.','_')+'.mp3');
  assert.equal(l.text,caption);
  assert.equal(l.d,seconds[i]);
  assert.equal(l.t,+time.toFixed(2));
  time+=seconds[i]+.32;
}
console.log('PASS Studio roles and six timed lines in the offer rehearsal');
