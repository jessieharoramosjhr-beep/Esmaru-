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
   Hooks: lisunaOpening.poll (made an accessor so the act's poll is wrapped), HH.firstNight.play, HH.islandNight.begin
   (scene, close), HH.shore18.nightSave, settingsScreen, writeSave, firstEmpty (answers 7 only while a replay starts:
   startCampaign70 and 005's startGame gate after 009's resize reload both ask it), and 055zzzb's skipLeg.
   Save: localStorage hh_story16 {slot:{leg,n}} (small), hh_story16_played {missionId:1}; slotKey(n)+'_cp16' and slotKey(7)+'_start16' (IndexedDB through
   store.js). sessionStorage story16 {go|run, from:{slot,last}}. No field is added to the world save.
   Frame rules: one array read per act frame (PAD.prev[9], filled by the act's own poll). Nothing else runs per frame
   unless the pause is open, and then the act is frozen.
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
    ['The Second Knock',[['doors16','Walk home',{doors16:{}}],['supper','The birthday supper'],['supperReply16','Follow Aulinai',B0],['crawl16','Crawl to the trees',B0]]],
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
  // Her walk past the four doors (055zzzzzzzq) comes before the supper and has no leg of its own in the save: story.doors16 is there and not done.
  const legOf=L=>L?.leg||(L?.story?.doors16&&!L.story.doors16.done&&HH.doorsWalk16?.ready(L.story)?'doors16':null);
  const MISSIONS=[];
  for(const [chapter,list] of CHAPTERS)for(const [id,name,story,also] of list)
    MISSIONS.push({id,name,chapter,leg:id==='supper'?null:id,story:story||null,also:also||[]});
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
    const a={},upTo=leg=>{const m=byLeg(leg);if(!m)return;for(const x of MISSIONS){a[x.id]=1;if(x===m)break}};
    try{
      for(let n=1;n<=SLOTS;n++){
        const s=ls.get(slotKey(n));if(!s||s.indexOf('"lisuna"')<0)continue;
        let d=null;try{d=JSON.parse(s)}catch(_){continue}
        const L=d&&d.shore18&&d.shore18.lisuna;
        if(!L||typeof L!=='object')continue;
        if(L.pending)upTo(L.leg||null);else for(const x of MISSIONS)a[x.id]=1;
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
      return r;
  }; }
  // A new Story takes the first empty slot, twice when the island is resized: in startCampaign70, and again after the
  // reload (005's startGame gate, which 009 calls without "chosen"). While a replay starts, that slot is the seventh.
  let launching=false;
  const starting=()=>launching||(curSlot===REPLAY&&!!state()?.run&&!slotUsed(REPLAY));
  { const fe=firstEmpty;firstEmpty=function(){return starting()?REPLAY:fe.apply(this,arguments)}; }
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
      try{if(r!==false&&act&&!act.later)checkpointed(legOf(state))}catch(e){note(e)}
      return r;
    }; }
  // ---------- her act: where it starts, its island, its end ----------
  { const play0=HH.firstNight.play;
    HH.firstNight.play=function(root,next){
      let later=false,leg=null;
      try{later=!!HH.whoWakes16?.saved?.();if(!later)leg=legOf(HH.shore18?.state?.()?.lisuna)}catch(e){note(e)}
      act={root,later};cur={leg,done:false};last9=true;   // a Start still held from the menu does not open the pause
      if(!later)try{arrive(leg);if(!replay())mark(byLeg(leg)?.id)}catch(e){note(e)}
      const chapter=play0.call(this,root,outcome=>{
        if(!later&&replay()){cur.done=true;return}       // a replay ends here: no film, no landing
        if(!later)drop(curSlot);                         // her act is over in this world
        return next(outcome);
      });
      try{if(matchMedia('(pointer:coarse)').matches)corner()}catch(_){}
      if(act)act.chapter=chapter;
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
    if(open==='studio'){if(!inputOnly)HH.photo16?.tick();return}
    if(open){if(!inputOnly)menuTick();return}
    if(cur.done&&act&&!act.later&&replay()){complete();return}
    const r=inner(inputOnly);
    const s=!!(PAD.prev&&PAD.prev[9]);
    if(s&&!last9&&canPause())pause();
    last9=s;
    return r;
  }
  // The makers' studio (docs/PHOTO-MODE.md) opened inside her act, from the pause or straight from play. The act stands still as it
  // does in the pause, and the studio draws the pictures; shut again, it goes on, or the pause is there again.
  let before=null;
  function studio(on){
    if(on){
      if(open==='studio')return true;
      if(!act||open&&open!=='pause'||!open&&!canPause())return false;
      before=open;if(!open)freeze(true);
      if(PAD.focus&&panel?.contains(PAD.focus))padFocus(null);
      if(panel)panel.hidden=true;if(btn)btn.hidden=true;
      open='studio';return true;
    }
    if(open!=='studio')return false;
    open=before;before=null;nav.last=0;
    if(open==='pause'&&panel){panel.hidden=false;first(panel)}
    else{open=null;if(btn)btn.hidden=false;freeze(false)}
    return true;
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
        act?.chapter?.rest?.();   // the supper counts seconds, not pictures: without this a minute of pause was a minute of supper nobody saw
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
${HH.studio16?.photo?'<button data-p="photo">Photo mode<small>Stop the moment and take a picture of it</small></button>':''}
${HH.studio16?.allowed?.()?'<button data-p="studio">Studio<small>Pictures and videos of this moment, and of the last minutes</small></button>':''}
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
    if(!act)return;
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
    if(k==='studio')return HH.studio16.open();
    if(k==='photo')return HH.studio16.photo();
    if(k==='quit')return quit();
    if(k==='leave')return leave();
    if(k==='again')return again();
  }
  async function reloadInto(n){
    try{if(n)sessionStorage.setItem('hh_auto',JSON.stringify({cont:true,mode:null,slot:n}))}catch(_){}
    try{await window.EsmaruStore?.flush?.(4000)}catch(_){}
    location.reload();
  }
  async function restart(){
    const n=curSlot,cp=ls.get(cpKey(n));if(!cp)return;
    tried();hold=true;wait('Back to the checkpoint…');
    if(!ls.set(slotKey(n),cp)){hold=false;return resume()}
    await reloadInto(n);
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
    const ix=index();ix[REPLAY]={leg:m.leg,n:0};setIndex(ix);
    await reloadInto(REPLAY);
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
    if(open==='studio')return;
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
      '<p class="sub">Lisuna’s chapters and missions. A mission opens here once you have played it in your own story. A replay runs on its own island: your story and your saves stay exactly as they are.</p>';
    for(const [title,list] of CHAPTERS){
      h+='<h3>'+esc(title)+'</h3>';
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
    showScreen(`<div class="panel story16"><h2>${esc(m.name)}</h2><p class="sub">${esc(m.chapter)} · Lisuna</p>
<p>The mission starts on an island made for the replay. Nothing you do there reaches your own story.${saved?' Your game is saved first.':''}</p>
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
    setState({go:m.id,from});
    if(title)return launch();
    try{if(!replay()){if(act)HH.autosave16?.now?.('story');else saveGame(false)}}catch(e){note(e)}
    if(act)wait('Starting the mission…');else try{showScreen('<div class="panel"><h2>Starting the mission…</h2></div>')}catch(_){}
    hold=true;
    if(replay())wipe();
    await reloadInto(null);
  }
  function launch(){
    const st=state(),m=byId(st?.go);
    if(!m){setState(null);busy=false;return false}
    wipe();
    setState({run:m.id,from:st.from});
    HH.firstNight.stage(m.leg?{pending:true,leg:m.id==='doors16'?null:m.leg,story:JSON.parse(JSON.stringify(m.story))}:{pending:true});
    // The sisters' question belongs to a new Story of her own; a replay answers it as her last Story did.
    try{const S16=window.SISTERS16,a=S16?.last||'freed';if(S16)S16.pending=a;sessionStorage.setItem('sisters16',a)}catch(_){}
    let ok=false;launching=true;
    try{ok=startCampaign70('firstLight')!==false}catch(e){note(e)}
    finally{launching=false;restoreLast(st.from)}
    if(!ok){setState(null);HH.firstNight.stage(null)}
    busy=false;   // it has begun: from here another one can be chosen (until 30 Dec 2026 the button did nothing in a replay)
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
    if(auto&&auto.slot===REPLAY)return;     // a replay carries on after a reload: restart, island resize, lost graphics
    if(st)setState(null);
    const ready=window.EsmaruStore?.ready;
    (ready&&typeof ready.then==='function'?ready:Promise.resolve()).then(wipe,wipe);
  })();
  Object.assign(api,{chapters:CHAPTERS,missions:MISSIONS,skippable:SKIP,tries:TRIES,played,mark,studio,go});
  // read anew every time (Object.assign would have copied what they were at the start of the game: until 29 Dec 2026 open was always null)
  Object.defineProperties(api,{open:{get:()=>open,enumerable:true},replay:{get:()=>replay(),enumerable:true},leg:{get:()=>cur.leg,enumerable:true}});
  if(window.__HH_TEST)Object.assign(api,{
    trace:()=>({open,leg:cur.leg,done:cur.done,tries:tries(),replay:replay(),slot:curSlot,cp:!!ls.get(cpKey(curSlot)),
      start:!!ls.get(startKey()),restart:canRestart(),skip:canSkip(),walk:isl?.leg?.id||null,state:state(),later:!!act?.later,
      sounds:media.length,playing:media.filter(a=>!a.paused).length,held:held.length,played:Object.keys(playedAll())}),
    fail:tried,go});
  return api;
})();
