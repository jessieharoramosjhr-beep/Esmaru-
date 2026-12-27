/* =====================================================================================================================
   055zzzzx STORY16: Settings → Story replays Lisuna's missions, and her act gets a pause with Restart checkpoint and,
   after repeated fails, Skip checkpoint (HH.story16).
   Jessie, 23 Dec: "I also want for the chapter to be playable at anytime again if you go to the settings then to story,
   it'll have the chapters and missions, it'll be a way for player to replay the missions for fun (it won't give them
   new stats if they already surpassed that part of the game) but also to test the missions easier as we get farther
   along." And: "in mission I want there to be an option to restart checkpoint or skip checkpoint if you've failed
   multiple times, you just press the pause menu as well and it should also show but only during missions should those
   specific buttons shows in the pause menu."
   Research: docs/STORY-REPLAY.md. RDR2's Progress → Story (chapters, then missions; a replay never changes the save);
   GTA V's Replay Mission (a restore point brings you back) and its skip once a part has failed three times.
   What:
   - Settings gets a Story button (title, the founder's pause, her act's pause): her chapters and missions in story
     order, named by the game's own goals.
   - A replay runs in a hidden seventh slot (slotKey(7)) on a new island, staged at the mission's checkpoint the way
     the tests stage it (HH.firstNight.stage). The player's slots, hh_last and save points are never written. Leaving
     wipes the seventh slot and goes back to the player's world (or the title).
   - Her act had no pause: Start and Escape did nothing. Now they open one (a small button too on touch screens):
     Resume, Restart checkpoint (in a mission), Skip checkpoint (after 3 tries at that checkpoint, on the walks whose
     arrival is their own ending), Settings, Save and go to title (in a replay: Leave the replay). The act is frozen
     while it is open: its poll is not called, the audio context is suspended and the <audio> elements her act
     started (the score, the island's beds) are paused until Resume.
   - A replay ends at the next mission's checkpoint or the act's end: Mission complete, Play it again / Leave.
   - Jessie, 23 Dec: missions are "Locked until you've played" them. A mission opens in the list once her own story has
     reached it (its checkpoint, or the supper when the act starts); a replay opens nothing. A locked one shows no name
     (no spoilers, as RDR2 and GTA V list only what you have played). Stories played before the lock: read once from
     the player's own slots (each slot's leg; a finished act opens them all).
   - Jessie, 23 Dec: "yes all story missions". The first encounter's walks after the fight are listed (its own resumes),
     and Mateo's chapter, A Place at the Fire (052 HH.chapter19): his steps run in the open world, driven by its state,
     so each replays from a copy of the player's own world, kept (gzipped, in its own IndexedDB database) at the first
     save of their slot in that step. The copy loads into the seventh slot and the game continues it; Mission complete
     once his chapter moves past the step; his pause there swaps the saves for Start the mission again and Leave.
   Hooks: lisunaOpening.poll (made an accessor so the act's poll is wrapped), HH.firstNight.play, HH.islandNight.begin
   (scene, close), HH.shore18.nightSave, settingsScreen, writeSave, saveGame (a save by hand is refused in a replay), firstEmpty (answers 7 only while a replay starts:
   startCampaign70 and 005's startGame gate after 009's resize reload both ask it), 055zzzb's skipLeg, and openPause
   (his pause in a replay). Reads HH.chapter19.stage() at each save of the player's own slot.
   Save: localStorage hh_story16 {slot:{leg,n}} (small), hh_story16_played {missionId:1}, hh_story16_snaps {missionId:time};
   slotKey(n)+'_cp16' and slotKey(7)+'_start16' (IndexedDB through store.js); his kept steps in IndexedDB esmaru-story16
   (store snap, read only when one starts: store.js would load hh_save* copies into memory at every boot). sessionStorage story16 {go|run, from:{slot,last}}. No field is added to the world save.
   Frame rules: one array read per act frame (PAD.prev[9], filled by the act's own poll). Nothing else runs per frame
   unless the pause is open, and then the act is frozen. During one of his replays, a 1 s timer reads his step.
   ===================================================================================================================== */
HH.story16=(()=>{
  const REPLAY=7,IX='hh_story16',SS='story16';
  const api={err:null};
  const note=e=>{api.err=String(e&&e.message||e)};
  const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  // ---------- the missions: her act in story order, each staged at its checkpoint as the tests stage it ----------
  // Stories: tests/lisuna-cinema-play.cjs (base, kept, told), tests/first-encounter.cjs (the secret night), the night's
  // own defaults (055zzz6 play()). Chapter names are the act's own labels; mission names are its goal text.
  const B0={bread:false,told:false,knocked:false,noise:0,warning:''};
  const N1={...B0,knocked:true,noise:1,warning:'silent'};
  const DAY={told:false,bread:false,knocked:true,noise:1,warning:'silent',lamp:'dark',trust:false,cord:'wrist',post:'guard',listen:'heard',sawCloth:true};
  const KEPT={...DAY,foldKnock:true,fold:'kept'},TOLD={...DAY,foldKnock:false,fold:'told',account:'seen'};
  const MEET={told:false,bread:false,knocked:false,noise:1,warning:'silent',lamp:'dark',trust:false,cord:'wrist',post:'guard'};
  const CHAPTERS=[
    ['The Second Knock',[['supper','The birthday supper'],['supperReply16','Follow Aulinai',B0],['crawl16','Crawl to the trees',B0]]],
    ['A Light to Come Home To',[['lamp','Reach the homecoming light',N1],['home','Go home to Ralena',{...N1,lamp:'dark'}]]],
    ['The Cliff Watch',[['weaver','Find Asha on the spring path',{...N1,lamp:'dark',trust:false}],
      ['ridge','Reach Ivo below the skyline',{...N1,lamp:'dark',trust:false,cord:'wrist'}]]],
    ['The Second Morning',[['search','Follow the bare prints',DAY],['dara','Find Dara at the Potter’s House',{...DAY,foldKnock:false,fold:'told'}]]],
    ['The Second Day',[['spring','Meet Asha at the spring',{...KEPT,prep16:{leg:'spring',tod:.10}}],['dusk','Meet Dara at the fold',TOLD]]],
    ['The Second Evening',[['escort','Walk Asha home the long way',{...KEPT,waterLeft:100},['longway']],['rescue','Get to Asha',KEPT]]],
    ['The Second Night',[['night16','Go home to Mother',{...KEPT,asha:'safe',prep16:{leg:'night16',tod:.68}}]]],
    ['The Third Morning',[['treeline','Lead Oswin to the treeline',TOLD]]],
    ['The Third Day',[['hunt16','Follow the Castilian',{...KEPT,prep16:{leg:'hunt16',tod:.23}}],
      ['ambush','Approach the Castilian unseen',MEET],['paleFight','Survive the Pale One',MEET],
      ['flight','Find somewhere safe',MEET]]],
    // The first encounter's own walks after the fight (055zzzg resumes each: flight(), journey()). Its defaults stand in
    // for the fight's outcome: she has the knife, the bone stayed where it was, one wound.
    ['The Third Night',[['homeward','Return to Ralena',MEET],['escape','Leave the village unseen',MEET]]]
  ];
  // Mateo's chapter after her act, A Place at the Fire (052 HH.chapter19, codex): its steps in order, named by its own
  // goals. Each replays from a copy of the player's own world, kept when their story reached that step (below).
  const STEPS=['lookout','cargo','camp','water','words','ask','repair','agreement','build','inspect','arrival','meal','watch','night','report','neighbours'];
  const STEP_NAMES={lookout:'Check the tracks above the canoe',cargo:'Bring the supplies ashore',camp:'Make a dry beginning',
    water:'Find drinking water',words:'Find a way to understand',ask:'Ask whose ground this is',repair:'Mend a home before promising another',
    agreement:'Agree what building will change',build:'Build the promised home',inspect:'Walk the entrance and water route',
    arrival:'Let the household arrive',meal:'Put food behind the promise',watch:'Decide whose doors stay lit',
    night:'Keep the first household through the night',report:'Hear what the first night changed'};
  CHAPTERS.push(['A Place at the Fire',STEPS.filter(k=>STEP_NAMES[k]).map(k=>['m19_'+k,STEP_NAMES[k]]),'Mateo']);
  // Two Steps Out (055zzzzq, the other session's): her night at the goat cliffs, on the route where the family holds the
  // sisters. It begins from the who-wakes question (055zzzzo), so it is kept the same way as his steps.
  CHAPTERS.push(['The Goat Cliffs',[['steps16','Two Steps Out']],'Lisuna']);
  const MISSIONS=[];
  // A chapter with a third entry (who) is replayed from a kept copy; the first ones are staged on a new island.
  for(const [chapter,list,who] of CHAPTERS)for(const [id,name,story,also] of list)
    MISSIONS.push(who?{id,name,chapter,who,kept:true,step:id.startsWith('m19_')?id.slice(4):null,leg:undefined,story:null,also:[]}   // leg undefined: byLeg never finds it
      :{id,name,chapter,who:'Lisuna',leg:id==='supper'?null:id,story:story||null,also:also||[]});
  const byId=id=>MISSIONS.find(m=>m.id===id)||null;
  const byLeg=leg=>MISSIONS.find(m=>m.leg===(leg||null)||m.also.includes(leg))||null;
  // A skip ends the walk where it would end, so the leg's own arrival code runs. Only legs whose arrival is their ending:
  // 055zzz6 depart() (lamp, home, weaver, ridge: done(exposed=false)), the crawl from the landing (055zzzzz: done(false) is
  // reaching the trees), 055zzzc's walks, and its free stretches, whose
  // done(false) is their own meeting (spring, the fold at dusk, home at night, the Castilian).
  const SKIP=new Set(['crawl16','lamp','home','weaver','ridge','search','dara','spring','dusk','escort','longway','rescue','night16','treeline','hunt16']);
  const TRIES=3;
  // ---------- storage ----------
  const ls={get(k){try{return localStorage.getItem(k)}catch(_){return null}},set(k,v){try{localStorage.setItem(k,v);return true}catch(e){note(e);return false}},
    del(k){try{localStorage.removeItem(k)}catch(_){}}};
  const index=()=>{try{return JSON.parse(ls.get(IX)||'{}')||{}}catch(_){return{}}};
  const setIndex=a=>ls.set(IX,JSON.stringify(a));
  const state=()=>{try{return JSON.parse(sessionStorage.getItem(SS)||'null')}catch(_){return null}};
  const setState=s=>{try{s?sessionStorage.setItem(SS,JSON.stringify(s)):sessionStorage.removeItem(SS)}catch(_){}};
  const cpKey=n=>slotKey(n)+'_cp16',startKey=()=>slotKey(REPLAY)+'_start16';
  // ---------- played: a mission opens in the list once her own story has reached it ----------
  const PL='hh_story16_played';
  let seen=null;
  function playedAll(){
    if(seen)return seen;
    try{const a=JSON.parse(ls.get(PL)||'null');if(a&&typeof a==='object'&&!Array.isArray(a))return seen=a}catch(_){}
    return seen=earlier();
  }
  // Stories played before the lock: each of the player's own slots, read once. A slot in her act opens every mission
  // up to its leg (in list order, so a branch it never took may open too); a slot whose act is over opens them all.
  function earlier(){
    const a={},LIS=MISSIONS.filter(x=>x.who==='Lisuna'),upTo=leg=>{const m=byLeg(leg);if(!m)return;for(const x of LIS){a[x.id]=1;if(x===m)break}};
    try{
      for(let n=1;n<=SLOTS;n++){
        const s=ls.get(slotKey(n));if(!s||s.indexOf('"lisuna"')<0)continue;
        let d=null;try{d=JSON.parse(s)}catch(_){continue}
        const L=d&&d.shore18&&d.shore18.lisuna;
        if(!L||typeof L!=='object')continue;
        if(L.pending)upTo(L.leg||null);else for(const x of LIS)a[x.id]=1;
      }
      const ix=index();for(const k in ix)if(+k!==REPLAY&&ix[k])upTo(ix[k].leg||null);
    }catch(e){note(e)}
    ls.set(PL,JSON.stringify(a));
    return a;
  }
  const played=id=>!!(id&&playedAll()[id]);
  function mark(id){
    if(!id||played(id))return;
    const a=playedAll();a[id]=1;ls.set(PL,JSON.stringify(a));
  }
  const replay=()=>curSlot===REPLAY;
  const onTitle=()=>!running||(typeof demo94IsSandbox==='function'&&demo94IsSandbox());
  function restoreLast(from){const v=from?.last;if(v==null||v==='')ls.del('hh_last');else ls.set('hh_last',String(v))}
  // While a page is about to reload, nothing may write a slot: a hide or pagehide save would undo a restart or a wipe.
  let hold=false,busy=false;
  { const w=writeSave;writeSave=function(){
      if(hold)return true;
      const r=w.apply(this,arguments);
      if(curSlot===REPLAY)restoreLast(state()?.from);   // writeSave sets hh_last to the slot: never leave it at 7
      else try{keep(arguments[0])}catch(e){note(e)}
      return r;
  }; }
  // A new Story takes the first empty slot, twice when the island is resized: in startCampaign70, and again after the
  // reload (005's startGame gate, which 009 calls without "chosen"). While a replay starts, that slot is the seventh.
  let launching=false;
  const starting=()=>launching||(curSlot===REPLAY&&!!state()?.run&&!slotUsed(REPLAY));
  { const fe=firstEmpty;firstEmpty=function(){return starting()?REPLAY:fe.apply(this,arguments)}; }
  // A save by hand in a replay (the shortcuts hub's Save game, 048) would make a saved moment for slot 7 (055zp): it
  // counts toward the 15 moments every slot shares and could ask to replace one of the player's own. The world's own
  // saves (saveGame(false)) still keep the replay's slot, so a reload goes on where it was.
  { const sg=saveGame;saveGame=function(msg){if(msg&&replay()){try{toast('story16','Nothing is saved in a replay. Your own story is as you left it.',3800)}catch(_){}return false}return sg.apply(this,arguments)}; }
  function wipe(){
    const pre=slotKey(REPLAY),shot='hh_shot_'+REPLAY+'_',keys=[];
    try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&(k===pre||k.startsWith(pre+'_')||k.startsWith(shot)))keys.push(k)}}catch(_){}
    for(const k of keys)ls.del(k);
    try{metaSet(REPLAY,null)}catch(_){}
    for(const K of ['hh_points','hh_autos']){
      try{const a=JSON.parse(ls.get(K)||'null');if(a&&Object.hasOwn(a,REPLAY)){delete a[REPLAY];ls.set(K,JSON.stringify(a))}}catch(_){}
    }
    const ix=index();if(ix[REPLAY]){delete ix[REPLAY];setIndex(ix)}
  }
  // ---------- kept missions: a copy of the player's world when their own story reaches the start ----------
  // His chapter runs in the open world, driven by its state (052 stage()), so a step cannot be staged on a new island the
  // way her legs are. Instead the first save of the player's own slot in a new step (the world saves every 25 s, 007
  // bgSave, and at the chapter's own beats) is kept, gzipped, in its own IndexedDB database. It is read only when that
  // mission starts: store.js loads every hh_save* key into memory at boot, and fifteen copies of a world would weigh on a
  // phone. A later story reaching the step again replaces its copy; a reload in the middle of a step does not (the last
  // step seen in each slot is kept in hh_story16_seen). Two Steps Out is kept at the save 055zzzzo makes as her night
  // begins, which opens on her at its first leg.
  const SN='hh_story16_snaps',SEEN='hh_story16_seen',SDB='esmaru-story16',SOS='snap';
  const snaps=()=>{try{const a=JSON.parse(ls.get(SN)||'{}');return a&&typeof a==='object'?a:{}}catch(_){return{}}};
  const gz=typeof CompressionStream==='function'&&typeof DecompressionStream==='function';
  let sdb=null,keeping=0;
  function snapDb(){
    return sdb||(sdb=new Promise((res,rej)=>{
      const r=indexedDB.open(SDB,1);
      r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains(SOS))r.result.createObjectStore(SOS,{keyPath:'id'})};
      r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);r.onblocked=()=>rej(new Error('story16 snapshots blocked'));
    }).catch(e=>{sdb=null;throw e}));
  }
  async function snapPut(id,json){
    const rec={id,t:Date.now(),n:json.length};
    if(gz)rec.z=await new Response(new Blob([json]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer();else rec.s=json;
    const db=await snapDb(),t=db.transaction(SOS,'readwrite');t.objectStore(SOS).put(rec);
    await new Promise((res,rej)=>{t.oncomplete=res;t.onerror=t.onabort=()=>rej(t.error)});
  }
  async function snapGet(id){
    const db=await snapDb(),t=db.transaction(SOS,'readonly');
    const r=await new Promise((res,rej)=>{const q=t.objectStore(SOS).get(id);q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)});
    if(!r)return null;if(typeof r.s==='string')return r.s;
    return r.z?await new Response(new Blob([r.z]).stream().pipeThrough(new DecompressionStream('gzip'))).text():null;
  }
  // The last step (and night leg) seen in each slot's saves: a new one is a fresh start, the same one is the middle.
  function seenStep(k,v){
    let a={};try{a=JSON.parse(ls.get(SEEN)||'{}')||{}}catch(_){}
    const n=String(curSlot),o=a[n]||(a[n]={}),was=o[k];
    if(was!==v){o[k]=v;ls.set(SEEN,JSON.stringify(a))}
    return was;
  }
  function keep(json){
    if(typeof json!=='string'||replay())return;
    try{
      const L=CAMP70.wakes16?.live,leg=L&&L.leg||'',first=HH.twoSteps16?.first;
      if(first){const was=seenStep('night',leg);if(leg===first)keepOne(byId('steps16'),json,was!==leg)}
    }catch(e){note(e)}
    if(act)return;                                  // her act (first or later days): his chapter stands still
    let s='idle';
    try{const L=HH.shore18?.state?.()?.lisuna;if(L&&L.pending)return;s=HH.chapter19?.stage?.()||'idle'}catch(_){return}
    const m=byId('m19_'+s);
    const was=seenStep('m19',s);
    if(m)keepOne(m,json,was!==s);
  }
  function keepOne(m,json,fresh){
    if(!m)return;
    if(!fresh&&snaps()[m.id]){if(!played(m.id))mark(m.id);return}   // later saves in the same step keep its start
    keeping++;
    snapPut(m.id,json).then(()=>{const a=snaps();a[m.id]=Date.now();ls.set(SN,JSON.stringify(a));mark(m.id)},note).finally(()=>keeping--);
  }
  // ---------- checkpoints: a copy of the save made at the start of each leg ----------
  let act=null,isl=null,cur={leg:null,done:false};
  function capture(leg){
    const n=curSlot,d=ls.get(slotKey(n));if(!d)return false;
    if(!ls.set(cpKey(n),d))return false;
    const ix=index();ix[n]={leg:leg||null,n:0};setIndex(ix);return true;
  }
  function drop(n){ls.del(cpKey(n));const ix=index();if(ix[n]){delete ix[n];setIndex(ix)}}
  // The act starts at its checkpoint (or the supper). Keep the copy already made for this leg: it is the leg's start,
  // and the slot may hold a later save from her open days.
  function arrive(leg){
    const n=curSlot,e=index()[n];
    if(!(e&&e.leg===(leg||null)&&ls.get(cpKey(n))))capture(leg);
    if(n===REPLAY&&!ls.get(startKey())){const d=ls.get(slotKey(n));if(d)ls.set(startKey(),d)}
  }
  function checkpointed(leg){
    leg=leg||null;
    if(leg===cur.leg)return;                                  // a retry, or her open days saving the same leg
    if(replay()){const m=byId(state()?.run);if(m&&leg!==m.leg&&!m.also.includes(leg)){cur.done=true;return}}
    cur.leg=leg;capture(leg);
    if(!replay())mark(byLeg(leg)?.id);
  }
  const tries=()=>{const e=index()[curSlot];return e&&e.leg===(cur.leg||null)?e.n||0:0};
  function tried(){
    if(!act||act.later)return;
    const ix=index(),n=curSlot;
    const e=ix[n]&&ix[n].leg===(cur.leg||null)?ix[n]:(ix[n]={leg:cur.leg||null,n:0});
    e.n=(e.n||0)+1;setIndex(ix);
  }
  const canRestart=()=>!!act&&!act.later&&!cur.done&&index()[curSlot]?.leg===(cur.leg||null)&&!!ls.get(cpKey(curSlot));
  const canSkip=()=>{if(!act||act.later||cur.done||tries()<TRIES)return false;const L=isl?.leg;return !!L&&L.id===cur.leg&&SKIP.has(L.id)};
  { const ns=HH.shore18?.nightSave;
    if(ns)HH.shore18.nightSave=function(state){
      if(hold)return true;
      const r=ns.apply(this,arguments);
      try{if(r!==false&&act&&!act.later)checkpointed(state?.leg)}catch(e){note(e)}
      return r;
    }; }
  // ---------- her act: where it starts, its island, its end ----------
  { const play0=HH.firstNight.play;
    HH.firstNight.play=function(root,next){
      let later=false,leg=null;
      try{later=!!HH.whoWakes16?.saved?.();if(!later)leg=HH.shore18?.state?.()?.lisuna?.leg||null}catch(e){note(e)}
      act={root,later};cur={leg,done:false};last9=true;   // a Start still held from the menu does not open the pause
      if(!later)try{arrive(leg);if(!replay())mark(byLeg(leg)?.id)}catch(e){note(e)}
      const chapter=play0.call(this,root,outcome=>{
        if(!later&&replay()){cur.done=true;return}       // a replay ends here: no film, no landing
        if(!later)drop(curSlot);                         // her act is over in this world
        return next(outcome);
      });
      try{if(matchMedia('(pointer:coarse)').matches)corner()}catch(_){}
      return chapter;
    }; }
  { const b0=HH.islandNight.begin;
    HH.islandNight.begin=function(){
      const o=b0.apply(this,arguments);isl=o;
      try{
        const sc=o.scene;o.scene=function(title){try{if(title==='Mission failed')tried()}catch(e){note(e)}return sc.apply(this,arguments)};
        const cl=o.close;o.close=function(){if(isl===o)isl=null;btn?.remove();btn=null;return cl.apply(this,arguments)};
      }catch(e){note(e)}
      return o;
    }; }
  // ---------- the pause: her act's poll, wrapped ----------
  let inner=null,last9=false,open=null,panel=null,btn=null,home=null,suspended=false;
  const nav={t:0,held:0,last:0};
  Object.defineProperty(lisunaOpening,'poll',{configurable:true,
    get(){return inner?outer:null},
    set(fn){inner=typeof fn==='function'?fn:null;if(!inner)gone()}});
  const canPause=()=>!!act&&!open&&!!HH.islandNight?.active&&!!document.getElementById('secondKnock');
  function outer(inputOnly){
    if(open){if(!inputOnly)menuTick();return}
    if(cur.done&&act&&!act.later&&replay()){complete();return}
    const r=inner(inputOnly);
    const s=!!(PAD.prev&&PAD.prev[9]);
    if(s&&!last9&&canPause())pause();
    last9=s;
    return r;
  }
  function gone(){
    if(open==='screen')putBack();
    if(PAD.focus&&panel?.contains(PAD.focus))padFocus(null);
    held.length=0;media.length=0;   // her act is over: what it played stays as it left it
    open=null;freeze(false);act=null;isl=null;cur={leg:null,done:false};
    panel?.remove();panel=null;btn?.remove();btn=null;
  }
  // Her act's own <audio> elements: the score (055zzz6) plays straight to the speakers and the island's beds
  // (islandMix16) run on through a suspended context, so the pause stops each one her act started and plays them again
  // on Resume. One started while the pause is open waits for Resume. Tracked only during her act; play() calls only.
  const media=[],held=[];
  { const play0=HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play=function(){
      if(act&&this instanceof HTMLAudioElement){
        if(open){if(!held.includes(this))held.push(this);return Promise.resolve()}
        if(!media.includes(this)){
          if(media.length>=48)for(let i=media.length-1;i>=0;i--)if(media[i].paused||media[i].ended)media.splice(i,1);
          media.push(this);
        }
      }
      return play0.apply(this,arguments);
    }; }
  function freeze(on){
    try{
      if(on){
        if(typeof AC!=='undefined'&&AC&&AC.state==='running'){AC.suspend();suspended=true}
        for(const a of media)if(!a.paused&&!a.ended&&!held.includes(a)){a.pause();held.push(a)}
      }else{
        if(suspended){suspended=false;AC?.resume?.()}
        for(const a of held.splice(0))a.play().catch(()=>{});
      }
    }catch(e){note(e)}
  }
  function css(){
    if(document.getElementById('story16css'))return;
    const s=document.createElement('style');s.id='story16css';
    s.textContent=`#pause16{position:absolute;inset:0;z-index:60;display:grid;place-items:center;background:#05070acc;pointer-events:auto;color:#f4e6cc;font:15px/1.4 Georgia,serif}
#pause16[hidden]{display:none}
#pause16 .card{width:min(460px,88vw);max-height:88vh;overflow:auto;box-sizing:border-box;padding:16px 20px;background:linear-gradient(0deg,#090b0dfc,#101419f2);border:1px solid #ad927657;border-radius:4px}
#pause16 header{font:600 12px/1.6 system-ui;letter-spacing:.14em;text-transform:uppercase;color:#deb886}
#pause16 h2{font:normal 23px/1.15 Georgia,serif;margin:.3em 0 .1em}
#pause16 .card>small{display:block;font:12px system-ui;color:#cebea9;margin-bottom:10px}
#pause16 p{margin:6px 0 10px}
#pause16 nav{display:flex;flex-direction:column;gap:6px}
#pause16 button{display:block;text-align:left;width:100%;padding:8px 12px;border:1px solid #ad927657;border-radius:3px;background:#211e1c;color:inherit;font:inherit;cursor:pointer}
#pause16 button small{display:block;font:12px system-ui;color:#cebea9;margin-top:2px}
#pause16 button.padfocus,#pause16 button:focus-visible{background:#47372b;border-color:#e4c397;box-shadow:inset 3px 0 #ffdda5;outline:none}
#pause16 footer{font:12px system-ui;color:#cebea9;margin-top:10px}
#pause16btn{position:absolute;z-index:55;top:max(8px,env(safe-area-inset-top));right:max(8px,env(safe-area-inset-right));width:42px;height:42px;border-radius:21px;border:1px solid #ad927680;background:#0d1012b8;color:#f4e6cc;font:15px system-ui;pointer-events:auto}
#pause16btn[hidden]{display:none}`;
    document.head.appendChild(s);
  }
  function corner(){
    if(btn||!act)return;css();
    btn=document.createElement('button');btn.id='pause16btn';btn.type='button';btn.setAttribute('aria-label','Pause');btn.textContent='❚❚';
    btn.onclick=e=>{e.stopPropagation();if(canPause())pause()};
    act.root.appendChild(btn);
  }
  function show(kind,html){
    css();
    if(!panel){panel=document.createElement('section');panel.id='pause16';panel.setAttribute('role','dialog')}
    act.root.appendChild(panel);
    panel.hidden=false;panel.className=kind;panel.innerHTML=html;
    panel.setAttribute('aria-label',kind==='done16'?'Mission complete':'Paused');
    panel.onclick=e=>{const b=e.target.closest('[data-p]');if(!b)return;e.stopPropagation();action(b.dataset.p)};
    if(btn)btn.hidden=true;
    first(panel);
  }
  // The first thing to choose on a panel: its main button, else the first that is not Back (Back sits top right, and the
  // D-pad's nearest-in-line rule goes down its column from there, past Story).
  const first=root=>{const F=focusables(root);padFocus(F.find(x=>x.classList.contains('pri'))||F.find(x=>!x.matches('[data-a=back]'))||F[0]||null)};
  function mission(){
    const m=!act?.later&&byLeg(cur.leg);
    return m||{name:isl?.leg?.goal||'Lisuna',chapter:''};
  }
  function pause(){
    if(!act||open)return;
    freeze(true);
    const m=mission(),n=tries(),rp=replay(),from=state()?.from;
    const times=n===1?'once':n+' times';
    show('pause16',`<div class="card"><header>${rp?'Paused · Replay':'Paused'}</header><h2>${esc(m.name)}</h2>${m.chapter?`<small>${esc(m.chapter)} · Lisuna</small>`:''}
<nav><button data-p="resume" class="pri">Resume</button>
${canRestart()?`<button data-p="restart">Restart checkpoint<small>Back to the last checkpoint${n?' · tried '+times:''}</small></button>`:''}
${canSkip()?`<button data-p="skip">Skip checkpoint<small>You have tried this ${times}. Go on from where this part ends.</small></button>`:''}
<button data-p="settings">Settings</button>
${rp?`<button data-p="leave">Leave the replay<small>${from?.slot?'Back to your own game':'Back to the title'}</small></button>`
    :`<button data-p="quit">Save and go to title<small>Continue picks up at the last checkpoint</small></button>`}</nav>
<footer>↑ ↓ Choose　 A / Enter Select　 B / Esc Resume</footer></div>`);
    open='pause';
  }
  function complete(){
    if(open)return;
    freeze(true);
    const st=state(),m=byId(st?.run)||mission();
    show('done16',`<div class="card"><header>Replay · Lisuna</header><h2>Mission complete</h2><small>${esc(m.name)}${m.chapter?' · '+esc(m.chapter):''}</small>
<p>Your own story is as you left it.</p>
<nav><button data-p="again" class="pri">Play it again</button>
<button data-p="leave">Leave the replay<small>${st?.from?.slot?'Back to your own game':'Back to the title'}</small></button></nav></div>`);
    open='done';
  }
  function wait(text){
    if(!act){try{inMenu=true;showScreen('<div class="panel"><h2>'+esc(text)+'</h2></div>',onTitle())}catch(_){}return}
    if(open==='screen'){hideScreen();putBack()}
    show('wait16',`<div class="card"><h2>${esc(text)}</h2></div>`);open='wait';
  }
  function resume(){
    if(open==='screen'){hideScreen();putBack()}
    if(PAD.focus&&panel?.contains(PAD.focus))padFocus(null);
    open=null;if(panel){panel.hidden=true;panel.innerHTML=''}
    if(btn)btn.hidden=false;
    freeze(false);nav.last=0;
  }
  function action(k){
    if(open==='wait')return;
    if(k==='resume')return resume();
    if(k==='restart')return restart();
    if(k==='skip')return skip();
    if(k==='settings')return settings();
    if(k==='quit')return quit();
    if(k==='leave')return leave();
    if(k==='again')return again();
  }
  // keys: the saves the next page needs. store.js writes a world to IndexedDB in the background (gzip first); a reload
  // before it lands leaves only its marker, and the slot reads as empty. A day-12 world took longer than the old 4 s on
  // the test machine, so Two Steps Out's replay came back to the title (27 Dec). Wait for those keys to land.
  async function reloadInto(n,keys){
    try{if(n)sessionStorage.setItem('hh_auto',JSON.stringify({cont:true,mode:null,slot:n}))}catch(_){}
    const S=window.EsmaruStore;
    try{if(keys&&S?.flushStrict)await S.flushStrict(keys,30000);else await S?.flush?.(4000)}catch(e){note(e);try{await S?.flush?.(8000)}catch(_){}}
    location.reload();
  }
  async function restart(){
    const n=curSlot,cp=ls.get(cpKey(n));if(!cp)return;
    tried();hold=true;wait('Back to the checkpoint…');
    if(!ls.set(slotKey(n),cp)){hold=false;return resume()}
    await reloadInto(n,[slotKey(n)]);
  }
  function skip(){
    if(!canSkip())return;
    resume();
    try{isl.skipLeg()}catch(e){note(e)}
  }
  async function quit(){
    wait('Saving…');
    try{HH.autosave16?.now?.('quit')}catch(e){note(e)}
    hold=true;await reloadInto(null);
  }
  async function leave(){
    const st=state();wait('Leaving the replay…');hold=true;
    setState(null);wipe();restoreLast(st?.from);
    await reloadInto(st?.from?.slot||null);
  }
  async function again(){
    const st=state(),m=byId(st?.run),s=ls.get(startKey());
    wait('Starting the mission again…');hold=true;
    if(!m||!s){setState(m?{go:m.id,from:st?.from}:null);wipe();restoreLast(st?.from);return reloadInto(null)}
    ls.set(slotKey(REPLAY),s);ls.set(cpKey(REPLAY),s);
    const ix=index();ix[REPLAY]={leg:m.leg??null,n:0};setIndex(ix);
    await reloadInto(REPLAY,[slotKey(REPLAY),cpKey(REPLAY)]);
  }
  // Settings inside her act: the one Settings screen, lifted into her act's dialog (the top layer) and back.
  function settings(){
    if(!act||!scr)return;
    home={parent:scr.parentNode,next:scr.nextSibling};
    act.root.appendChild(scr);
    open='screen';if(panel)panel.hidden=true;
    settingsScreen(function back(){
      hideScreen();putBack();open='pause';
      if(panel){panel.hidden=false;padFocus(panel.querySelector('[data-p=settings]'))}
    });
  }
  function putBack(){
    if(!home||!scr)return;
    try{home.parent.insertBefore(scr,home.next&&home.next.parentNode===home.parent?home.next:null)}catch(_){document.body.appendChild(scr)}
    home=null;
  }
  const inAct=()=>!!act&&!!scr&&act.root.contains(scr);
  function menuRoot(){
    if(open==='screen')return scr&&!scr.classList.contains('hidden')?scr:null;
    return panel&&panel.isConnected&&!panel.hidden?panel:null;
  }
  function back(root){
    if(open==='pause')return resume();
    if(open==='screen')return padBack(root);
  }
  // The pad while the pause is open: the act is frozen, so this is the only reader. PAD.prev stays current, so a held
  // button is not a fresh press when the act comes back.
  function menuTick(){
    // Sound players call audioInit() (and a tap wakes the context, 055zzzB) from timers and taps: keep it held.
    try{if(suspended&&AC&&AC.state==='running')AC.suspend()}catch(_){}
    const now=performance.now(),dt=Math.min(.1,(now-(nav.last||now))/1000);nav.last=now;
    const g=padGet(),B=g?g.buttons.map(b=>b.pressed||b.value>.5):[],A=g?g.axes:[],P=PAD.prev||[];
    PAD.prev=B;
    const pr=i=>B[i]&&!P[i];
    last9=!!B[9];
    const root=menuRoot();if(!root)return;
    if(pr(9)&&open==='pause')return resume();
    if(pr(1))return back(root);
    let nx=0,ny=0;const lx=A[0]||0,ly=A[1]||0;
    if(B[12]||ly<-.55)ny=-1;else if(B[13]||ly>.55)ny=1;
    if(B[14]||lx<-.55)nx=-1;else if(B[15]||lx>.55)nx=1;
    nav.t-=dt;
    const f=PAD.focus&&PAD.focus.isConnected&&root.contains(PAD.focus)?PAD.focus:null;
    if(f&&f.type==='range'&&nx){
      if(nav.t<=0){const st=+f.step||1;f.value=Math.max(+f.min,Math.min(+f.max,+f.value+nx*st));f.dispatchEvent(new Event('input',{bubbles:true}));nav.t=.06}
    }else if((nx||ny)&&nav.t<=0){if(f)padNav(root,nx,ny);else first(root);nav.t=nav.held?.13:.32;nav.held=1}
    else if(!nx&&!ny){nav.held=0;nav.t=0}
    if(pr(0)){if(f)tapEl(f);else first(root)}
  }
  // Keyboard: registered before her act's own listener (window, capture), so Escape reaches the pause first.
  addEventListener('keydown',e=>{
    if(!act)return;
    if(open){
      e.stopImmediatePropagation();
      const root=menuRoot();if(!root)return;
      const k=e.key,f=PAD.focus&&root.contains(PAD.focus)?PAD.focus:null;
      if(k==='Escape'){e.preventDefault();if(!e.repeat)back(root)}
      else if(k==='ArrowUp'||k==='ArrowDown'||k==='ArrowLeft'||k==='ArrowRight'){
        if(f&&f.type==='range'&&(k==='ArrowLeft'||k==='ArrowRight'))return;
        e.preventDefault();
        if(!f)first(root);else padNav(root,k==='ArrowLeft'?-1:k==='ArrowRight'?1:0,k==='ArrowUp'?-1:k==='ArrowDown'?1:0);
      }else if((k==='Enter'||k===' ')&&f&&f.tagName==='BUTTON'){e.preventDefault();if(!e.repeat)tapEl(f)}
      return;
    }
    if(e.key==='Escape'&&!e.repeat&&canPause()){e.stopImmediatePropagation();e.preventDefault();pause()}
  },true);
  // ---------- Settings → Story ----------
  { const old=settingsScreen;settingsScreen=function(back){
      const r=old.apply(this,arguments);
      try{
        const p=scr.querySelector('.panel');
        if(p&&!p.querySelector('#story16set')){
          const b=document.createElement('button');b.className='btn';b.id='story16set';
          b.innerHTML='Story<small>Chapters and missions · play any of them again</small>';
          b.onclick=e=>{e.stopPropagation();try{sfx.ui()}catch(_){}storyScreen(()=>settingsScreen(back))};
          const head=p.querySelector('h2')?.parentElement;
          if(head&&head.parentElement===p)head.after(b);else p.insertBefore(b,p.firstChild);
        }
        if(inAct()){
          scr.querySelector('#worldMode1205')?.remove();   // no world-mode change in the middle of her act
          padFocus(scr.querySelector('#story16set'));   // her act has no menu reader of its own: start the pad on Story (Done, the main button, is at the foot)
        }
      }catch(e){note(e)}
      return r;
  }; }
  function storyScreen(back){
    const run=replay()?state()?.run:null;
    let h='<div class="panel wide story16"><div style="display:flex;justify-content:space-between;align-items:center"><h2>Story</h2><button class="btn sm" data-a="back">Back</button></div>'+
      '<p class="sub">Lisuna’s and Mateo’s chapters and missions. A mission opens here once you have played it in your own story. A replay runs on its own island (Mateo’s on a copy of your world from when you reached it): your story and your saves stay exactly as they are.</p>';
    for(const [title,list,who] of CHAPTERS){
      h+='<h3>'+esc(title)+(who&&who!=='Lisuna'?' <small style="font-weight:normal;opacity:.75">· '+esc(who)+'</small>':'')+'</h3>';
      for(const [id,name] of list)h+=played(id)||run===id
        ?'<button class="btn" data-m16="'+id+'">'+esc(name)+(run===id?'<small>Replaying now</small>':'')+'</button>'
        :'<button class="btn" disabled data-lock16="'+id+'" style="color:#8f877c;background:transparent;border-style:dashed;cursor:default">Locked<small>Play it in your own story first</small></button>';
    }
    showScreen(h+'</div>',onTitle());
    scr.oninput=null;
    scr.onclick=e=>{
      if(e.target.closest('[data-a=back]')){try{sfx.ui()}catch(_){}back();return}
      const b=e.target.closest('[data-m16]');
      if(b){try{sfx.ui()}catch(_){}ask(byId(b.dataset.m16),()=>storyScreen(back))}
    };
    padFocus(scr.querySelector('[data-m16]')||scr.querySelector('[data-a=back]'));
  }
  function ask(m,back){
    if(!m||!(played(m.id)||(replay()&&state()?.run===m.id)))return back();
    const saved=!onTitle()&&!replay();
    const where=m.kept?'The mission starts from a copy of your world, kept when your own story reached it.':'The mission starts on an island made for the replay.';
    showScreen(`<div class="panel story16"><h2>${esc(m.name)}</h2><p class="sub">${esc(m.chapter)} · ${esc(m.who)}</p>
<p>${where} Nothing you do there reaches your own story.${saved?' Your game is saved first.':''}</p>
<button class="btn pri" data-a="play16">Play the mission</button><button class="btn" data-a="back">Back</button></div>`,onTitle());
    scr.oninput=null;
    scr.onclick=e=>{
      if(e.target.closest('[data-a=back]')){try{sfx.ui()}catch(_){}back();return}
      if(e.target.closest('[data-a=play16]')){try{sfx.ui()}catch(_){}go(m)}
    };
    padFocus(scr.querySelector('[data-a=play16]'));
  }
  // Start: on the title at once; from a world or her act, save, then reload to the title and start there.
  async function go(m){
    if(busy)return;busy=true;
    const st=state(),title=onTitle()&&!act;
    const from=replay()&&st?.from?st.from:{slot:title?null:curSlot,last:ls.get('hh_last')};
    if(m.kept)return fromCopy(m,from,title);
    setState({go:m.id,from});
    if(title)return launch();
    try{if(!replay()){if(act)HH.autosave16?.now?.('story');else saveGame(false)}}catch(e){note(e)}
    if(act)wait('Starting the mission…');else try{showScreen('<div class="panel"><h2>Starting the mission…</h2></div>')}catch(_){}
    hold=true;
    if(replay())wipe();
    await reloadInto(null);
  }
  // Mateo's step: its kept copy becomes the seventh slot, and the game continues it as it continues any save.
  async function fromCopy(m,from,title){
    let snap=null;try{snap=await snapGet(m.id)}catch(e){note(e)}
    if(!snap){
      busy=false;
      try{toast('story16','This mission’s start is not kept on this device. Reach it again in your own story to play it here.',5200)}catch(_){}
      return false;
    }
    try{if(!title&&!replay()){if(act)HH.autosave16?.now?.('story');else saveGame(false)}}catch(e){note(e)}
    if(act)wait('Starting the mission…');else try{inMenu=true;showScreen('<div class="panel"><h2>Starting the mission…</h2></div>',title)}catch(_){}
    // The title's world is a sandbox that drops every write but the settings (023, 025 demo94IsSandbox): end it first,
    // or the copy is thrown away without a word and the reload lands back on the title.
    if(title)try{if(typeof demo94MarkRealStart==='function')demo94MarkRealStart()}catch(e){note(e)}
    hold=true;wipe();
    setState({run:m.id,from});
    const put=(k,v)=>ls.set(k,v)&&ls.get(k)===v;
    if(!put(slotKey(REPLAY),snap)||!put(startKey(),snap)){try{toast('story16','This mission could not be started on this device.',4200)}catch(_){}setState(null);wipe();hold=false;busy=false;return false}
    const ix=index();ix[REPLAY]={leg:null,n:0};setIndex(ix);
    await reloadInto(REPLAY,[slotKey(REPLAY),startKey()]);
    return true;
  }
  // A kept mission is over once his chapter has moved past the step, or her night has its record (055zzzzq after() at
  // the end of her act): Mission complete, in the game's own screen (the world frozen).
  let done19=false;
  function over(m){
    if(m.step){let s='idle';try{s=HH.chapter19?.stage?.()||'idle'}catch(_){return false}return STEPS.indexOf(s)>STEPS.indexOf(m.step)}
    if(m.id==='steps16')return !act&&!HH.whoWakes16?.awake&&!!CAMP70.twoSteps16;
    return false;
  }
  function watch19(){
    const m=byId(state()?.run);if(!m||!m.kept)return;
    setInterval(()=>{
      if(done19||!running||curSlot!==REPLAY||inMenu||act)return;
      if(over(m))complete19(m);
    },1000);
  }
  function complete19(m){
    done19=true;
    try{if(document.pointerLockElement)document.exitPointerLock()}catch(_){}
    inMenu=true;try{setHud(false)}catch(_){}   // inMenu without paused: the world stands still and Start does not open the pause over it
    const from=state()?.from;
    showScreen(`<div class="panel story16 done19"><p class="sub">Replay · ${esc(m.who)}</p><h2>Mission complete</h2><p class="sub">${esc(m.name)} · ${esc(m.chapter)}</p>
<p>Your own story is as you left it.</p><button class="btn pri" data-a="again19">Play it again</button>
<button class="btn" data-a="leave19">Leave the replay<small>${from?.slot?'Back to your own game':'Back to the title'}</small></button></div>`);
    scr.oninput=null;
    scr.onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;try{sfx.ui()}catch(_){}
      if(b.dataset.a==='again19')again();else if(b.dataset.a==='leave19')leave()};
    padFocus(scr.querySelector('[data-a=again19]'));
  }
  // His pause in a replay: Leave the replay and Start the mission again stand where the saves were.
  { const op=openPause;openPause=function(){
      const r=op.apply(this,arguments);
      try{
        const m=replay()&&byId(state()?.run);
        if(m&&m.kept&&!scr.classList.contains('hidden')&&scr.querySelector('[data-a=resume]')){
          const from=state()?.from;
          scr.querySelector('[data-a=save]')?.remove();
          const t=scr.querySelector('[data-a=title]'),b=document.createElement('div');
          b.innerHTML=`<button class="btn" data-a="again19">Start the mission again<small>${esc(m.name)}</small></button>`+
            `<button class="btn" data-a="leave19">Leave the replay<small>${from?.slot?'Back to your own game':'Back to the title'}</small></button>`;
          // Marked as laid out, so the pause's two-page layout (036, pauseLayout1187, run again after a tick) leaves them
          // with Resume instead of moving them to "More".
          for(const x of b.children)x.dataset.p1187='1';
          if(t)t.replaceWith(...b.children);else (scr.querySelector('.p1187prim')||scr.querySelector('.panel'))?.append(...b.children);
          // Its sort (at 0 and 160 ms) puts buttons it does not know first: put them back under Resume and Settings.
          const down=()=>{const pr=scr.querySelector('.p1187prim');if(pr)for(const a of ['again19','leave19']){const x=pr.querySelector('[data-a='+a+']');if(x)pr.append(x)}};
          setTimeout(down,40);setTimeout(down,220);
          const oc=scr.onclick;
          scr.onclick=function(e){
            const x=e.target.closest('[data-a=again19],[data-a=leave19]');
            if(!x)return oc&&oc.apply(this,arguments);
            try{sfx.ui()}catch(_){}
            if(x.dataset.a==='again19')again();else leave();
          };
        }
      }catch(e){note(e)}
      return r;
  }; }
  function launch(){
    const st=state(),m=byId(st?.go);
    if(!m){setState(null);busy=false;return false}
    wipe();
    setState({run:m.id,from:st.from});
    HH.firstNight.stage(m.leg?{pending:true,leg:m.leg,story:JSON.parse(JSON.stringify(m.story))}:{pending:true});
    // The sisters' question belongs to a new Story of her own; a replay answers it as her last Story did.
    try{const S16=window.SISTERS16,a=S16?.last||'freed';if(S16)S16.pending=a;sessionStorage.setItem('sisters16',a)}catch(_){}
    let ok=false;launching=true;
    try{ok=startCampaign70('firstLight')!==false}catch(e){note(e)}
    finally{launching=false;restoreLast(st.from)}
    if(!ok){setState(null);HH.firstNight.stage(null);busy=false}
    return ok;
  }
  function whenTitle(fn){
    const t0=performance.now();
    const id=setInterval(()=>{
      if(performance.now()-t0>180000){clearInterval(id);setState(null);busy=false;return}
      if(document.getElementById('boot110')||!document.getElementById('newCampaign70'))return;
      clearInterval(id);setTimeout(fn,300);
    },250);
  }
  // ---------- boot ----------
  (function boot(){
    const st=state();let auto=null;
    try{auto=JSON.parse(sessionStorage.getItem('hh_auto')||'null')}catch(_){}
    if(st?.go){busy=true;whenTitle(launch);return}
    if(auto&&auto.slot===REPLAY){watch19();return}     // a replay carries on after a reload: restart, island resize, lost graphics
    if(st)setState(null);
    const ready=window.EsmaruStore?.ready;
    (ready&&typeof ready.then==='function'?ready:Promise.resolve()).then(wipe,wipe);
  })();
  Object.assign(api,{chapters:CHAPTERS,missions:MISSIONS,steps:STEPS,skippable:SKIP,tries:TRIES,played,mark,kept:()=>Object.keys(snaps()),
    get open(){return open},get replay(){return replay()},get leg(){return cur.leg}});
  if(window.__HH_TEST)Object.assign(api,{
    trace:()=>({open,leg:cur.leg,done:cur.done,tries:tries(),replay:replay(),slot:curSlot,cp:!!ls.get(cpKey(curSlot)),
      start:!!ls.get(startKey()),restart:canRestart(),skip:canSkip(),walk:isl?.leg?.id||null,state:state(),later:!!act?.later,
      sounds:media.length,playing:media.filter(a=>!a.paused).length,held:held.length,played:Object.keys(playedAll()),
      keeping,done19,kept:snaps(),seen:(()=>{try{return JSON.parse(ls.get(SEEN)||'{}')}catch(_){return{}}})()}),
    fail:tried});
  return api;
})();
