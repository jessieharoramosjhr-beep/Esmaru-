// Exercise both voice routes with a controllable Web Audio clock.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const hooks={},labels=[],requests=[],sources=[];
let time=100,hide;
const actor={id:'Lisuna',hp:100,def:{hp:100},x:2,z:2,v:{}};
const ctx={
  HH:{islandNight:{active:true},on:(name,fn)=>hooks[name]=fn},
  performance:{now:()=>time*1000},S:{volume:.7,captions:true},
  audioInit(){},master:{},AC:{
    decodeAudioData:async()=>({duration:1}),
    createGain:()=>({gain:{},connect(){},disconnect(){}}),
    createBufferSource(){
      const s={connect(){},disconnect(){},start(){sources.push(this)},stop(){this.stopped=true}};
      return s;
    }
  },
  async fetch(url){requests.push(url);return {ok:true,arrayBuffer:async()=>new ArrayBuffer(1)}},
  document:{hidden:false,body:{append:e=>labels.push(e)},createElement:()=>({style:{},setAttribute(){}}),addEventListener:(n,f)=>hide=f},
  running:true,paused:false,inMenu:false,CINE84:{},CINE69:{},CB:{},P:{x:0,z:0},ents:[actor],
  campaignOn70:()=>true,LISUNA_HOME:{entity:()=>actor},cbClear111:()=>true,hookId102:e=>e.id
};
vm.runInNewContext(fs.readFileSync('source/main/055zzzj-lisuna-voice.js','utf8'),ctx);
const api=ctx.HH.lisunaVoice,flush=()=>new Promise(ok=>setImmediate(ok));
(async()=>{
  // lisuna_whistle_01.mp3 shares the folder but belongs to the whistle (055zzzw), not to her voiced lines.
  const names=fs.readdirSync('game/audio/voice/lisuna').filter(n=>n.endsWith('.mp3')&&n!=='lisuna_whistle_01.mp3').sort();
  // Later scenes keep their takes in the same folder (the supper, the ravine, the crawl), so each file must be a line here or be credited.
  const mine=Object.keys(api.lines).map(k=>'lisuna_'+k+'_01.mp3'),credits=fs.readFileSync('game/audio/voice/lisuna/CREDITS.md','utf8');
  assert.equal(mine.length,30);
  assert.deepEqual(mine.filter(n=>!names.includes(n)),[],'every line has its recording');
  assert.deepEqual(names.filter(n=>!mine.includes(n)&&!credits.includes(n)&&!credits.includes(n.replace('.mp3',''))),[],'every other take is credited');
  assert.equal(api.cue('missing'),false);
  api.cue('combat_grabbed');api.stop();await flush();
  assert.equal(api.played,0,'late decode must not cross a cut');
  api.cue('combat_grabbed');await flush();
  assert.equal(requests.length,1);assert.equal(api.played,1);
  assert.equal(labels[0].textContent,'Lisuna · [Gasps in alarm]');
  assert.equal(api.cue('hurt_minor'),false);
  api.cue('hurt_severe',true);await flush();
  assert.ok(sources[0].stopped);
  sources[0].onended();assert.equal(labels[0].hidden,false);
  ctx.document.hidden=true;hide();assert.equal(labels[0].hidden,true);
  ctx.document.hidden=false;ctx.S.volume=0;
  assert.equal(api.cue('fearful'),false);
  ctx.S.volume=.65;time+=10;
  const hit=defender=>hooks['combat:hit']({defender,damage:4,item:'knife'});
  hit('Lisuna');await flush();assert.equal(api.played,2,'no world reaction during the playable fight');
  ctx.HH.islandNight.active=false;
  hit('Mateo');actor.x=25;hit('Lisuna');await flush();
  assert.equal(api.played,2);
  actor.x=2;hit('Lisuna');await flush();
  assert.equal(api.last,'hurt_stab');
  assert.equal(labels[0].textContent,'Lisuna · [Cries out in pain]');
  time+=3;actor.brawl=true;ctx.S.captions=false;
  hooks['tick:after'](.6);await flush();
  assert.equal(api.last,'combat_angry');assert.equal(labels[0].hidden,true);
  actor.dead=true;hooks['tick:after'](.6);assert.ok(sources.at(-1).stopped);
  assert.equal(api.error,null);
  console.log('PASS 30 Lisuna takes, chapter and resident routing, caption and playback limits');
})().catch(e=>{console.error(e);process.exitCode=1});
