/* =====================================================================================================================
   055zzzzo WAKES16 (HH.whoWakes16): who wakes up. Mateo and Lisuna, one life each, one island.
   What: when Mateo sleeps through a night, the clock starts to run and the game asks who wakes: X for Mateo, B for
   Lisuna. The night goes on behind the question. If nobody has answered by morning, morning waits. B gives the player a
   day of hers in the Valle, on her own act's engine (055zzzb, 055zzzc, 055zzzp): walk, hunt, gather, herd, grind with
   her mother. When she goes to bed the same night runs again, with the same question.
   The question is not asked until the player has lived as Mateo for a while: five days after the landing.
   Why: Jessie, 22 Dec 2026: "when the player goes to sleep at night and the times start to skip it all ask you who you
   want to play as when you wake up, X for Mateo, B for lisuna. But we have to play as Mateo but a while before you can
   start to switch back and forth."
   How the time adds up: a day belongs to whoever is awake in it. While she is awake Mateo's own simulation stands still;
   when she sleeps, the island's clock moves to her bedtime and the night then runs through the ordinary sleep (011), so
   the crew, the weather, hunger and danger all pass as they always do. [G] Mateo ate and worked that day: he is not
   starved by a day the player did not play, and he is told in one line what he did with it.
   One night can hold more than a morning: if a night of hers is due (HH.twoSteps16.due(), 055zzzzq) B wakes her in the
   dark for it, and it ends in Mateo's bed.
   Saves: CAMP70.wakes16 {story, live, nights, days}. live is {leg, story} while she is awake; a save made then opens on
   her. Old saves have no field: they are Mateo's, and the question starts once their fifth day has passed.
   Needs the landing's own route (HH.shore18), so the older starts without it never ask.
   Frame rules: one small DOM panel, built once and shown at night. Nothing runs per frame while nobody sleeps.
   ===================================================================================================================== */
HH.whoWakes16=(()=>{
  const AFTER=5;   // days since the landing. [G] "a while": first contact, the first refusals and the first bad night fit inside it.
  const STATS={asked:0,mateo:0,lisuna:0,held:0,err:''};
  let live=false,ask=null,box=null,prev=null;
  const rec=()=>CAMP70.wakes16||(CAMP70.wakes16={story:null,live:null,nights:0,days:0,mission:0});
  const shore=()=>{try{return HH.shore18.state()}catch(_){return null}};
  const her=()=>{try{const e=LISUNA_HOME.entity();return e&&!e.dead?e:null}catch(_){return null}};
  const night=()=>{try{return !!HH.twoSteps16?.due()}catch(_){return false}};
  // Can she be played at all on this island?
  function possible(){
    try{
      if(!campaignOn70()||isCreative()||!her())return false;
      const s=shore();return !!(s?.on&&s.land&&s.route?.length>18&&!s.lisuna?.pending);
    }catch(_){return false}
  }
  function open(){
    if(!possible())return false;
    if(rec().open)return true;
    const s=shore();
    if(dayCount<(s.firstArrival||1)+AFTER)return false;
    rec().open=dayCount;return true;
  }
  // A sleep is a night's sleep if two hours of it fall between nine in the evening and five in the morning.
  function throughNight(){
    if(SLEEP65.context?.wakes16)return true;
    const a=SLEEP65.start+6,b=a+SLEEP65.target.clock-SLEEP65.start;let dark=0;
    for(let d=Math.floor(a/24)-1;d<=Math.floor(b/24);d++)dark+=Math.max(0,Math.min(b,d*24+29)-Math.max(a,d*24+21));
    return dark>=Math.min(2,b-a-.01);
  }
  // Her day starts at first light: a sleep that would end in the dark goes on until 06:20.
  function toDawn(){
    const h=((sleepClock65()+6)%24+24)%24;
    if(h>=6||h<0)return false;
    const more=6.34-h,t=sleepTarget65(more);
    SLEEP65.hours+=more;SLEEP65.target=t;SLEEP65.total=SLEEP65.elapsed+t.seconds;
    return true;
  }
  // ---------- the question ----------
  function lines(){
    const m=(()=>{try{return HH.twoSteps16?.mateoLine?.()}catch(_){return ''}})()||'His own bed. Gil’s already up and talking.';
    const l=night()?'It’s still dark. Someone is at her door.':'The reed house. Mother has the fire going.';
    return [m,l];
  }
  function build(){
    if(box)return box;
    const st=document.createElement('style');
    st.textContent=`
    #wakes16{position:fixed;inset:0;z-index:2147483000;display:grid;grid-template-rows:auto 1fr auto;background:radial-gradient(ellipse at 50% 120%,#1d2c38,#05080c 72%);color:#f2e6cf;font-family:Georgia,serif;touch-action:none;user-select:none;-webkit-user-select:none;opacity:0;transition:opacity .7s;padding:max(18px,env(safe-area-inset-top)) max(18px,env(safe-area-inset-right)) max(18px,env(safe-area-inset-bottom)) max(18px,env(safe-area-inset-left));box-sizing:border-box}
    #wakes16.on{opacity:1}#wakes16[hidden]{display:none}
    #wakes16 header{text-align:center;padding-top:3vh}
    #wakes16 header time{font:300 clamp(34px,7vh,64px)/1 Georgia,serif;letter-spacing:.06em;color:#e9d3a4}
    #wakes16 header p{margin:.7em 0 0;font-size:clamp(17px,2.8vh,24px);font-style:italic;color:#c9bfa8}
    #wakes16 main{display:grid;grid-template-columns:1fr 1px 1fr;align-items:center;max-width:1100px;width:100%;margin:auto}
    #wakes16 main>i{height:62%;background:linear-gradient(transparent,#b99b6388,transparent)}
    #wakes16 button{all:unset;cursor:pointer;box-sizing:border-box;padding:3vh 4vw;text-align:center;border-radius:14px;min-height:44px}
    #wakes16 button:focus-visible{outline:2px solid #e4c397}
    #wakes16 button b{display:block;font:normal clamp(30px,6.4vh,56px)/1.1 Georgia,serif;margin:.35em 0 .3em}
    #wakes16 button span{display:block;color:#cbbfa6;font-size:clamp(14px,2.3vh,19px);line-height:1.4;max-width:21em;margin:auto}
    #wakes16 button em{display:inline-grid;place-items:center;width:46px;height:46px;border-radius:50%;font:700 22px system-ui;color:#fff;border:2px solid}
    #wakes16 .m em{background:#1f4f86;border-color:#5fa0e2}#wakes16 .l em{background:#7c2420;border-color:#e0675c}
    #wakes16 .no{opacity:.22;transition:opacity .6s}
    #wakes16 footer{text-align:center;font:13px system-ui;color:#a99f8b}`;
    document.head.appendChild(st);
    box=document.createElement('div');box.id='wakes16';box.hidden=true;
    box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label','Who wakes up?');
    box.innerHTML='<header><time></time><p>Who wakes up?</p></header><main><button class="m" type="button"><em>X</em><b>Mateo</b><span></span></button><i></i><button class="l" type="button"><em>B</em><b>Lisuna</b><span></span></button></main><footer></footer>';
    box.querySelector('.m').onclick=()=>pick('mateo');box.querySelector('.l').onclick=()=>pick('lisuna');
    document.body.appendChild(box);
    return box;
  }
  function show(){
    build();STATS.asked++;ask.shown=true;ask.at=performance.now();
    const [m,l]=lines();
    box.querySelector('.m span').textContent=m;box.querySelector('.l span').textContent=l;
    for(const b of box.querySelectorAll('button'))b.classList.remove('no');
    box.querySelector('footer').textContent='X or B to choose. The night goes on.';
    box.hidden=false;prev=null;requestAnimationFrame(()=>box.classList.add('on'));
  }
  function hide(){if(!box||box.hidden)return;box.classList.remove('on');box.hidden=true}
  function pick(who){
    // The press that started the sleep must not answer the question.
    if(!ask?.shown||ask.who||performance.now()-ask.at<350)return;
    ask.who=who;STATS[who]++;
    box.querySelector(who==='mateo'?'.l':'.m').classList.add('no');
    box.querySelector('footer').textContent='';
    try{sfx.click?.()}catch(_){}
    try{if(S.haptics!==false&&PAD.on)rumble(.1,.3,90)}catch(_){}
  }
  addEventListener('keydown',e=>{
    if(!ask?.shown||ask.who||e.ctrlKey||e.metaKey||e.altKey)return;
    const who=e.code==='KeyX'?'mateo':e.code==='KeyB'?'lisuna':'';
    if(!who)return;
    e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)pick(who);
  },true);
  { const old=padTick;padTick=function(dt){
    if(!ask?.shown||SLEEP65.phase!=='running')return old.apply(this,arguments);
    const g=padGet();if(!g)return old.apply(this,arguments);
    const B=g.buttons.map(b=>!!(b&&(b.pressed||b.value>.5)));
    if(!prev)prev=B;
    if(B[2]&&!prev[2])pick('mateo');else if(B[1]&&!prev[1])pick('lisuna');
    prev=B;PAD.prev=B.slice();inp.mx=inp.mz=0;
  } }
  // ---------- the night the question belongs to ----------
  { const old=startSleep65;startSleep65=function(){
    const r=old.apply(this,arguments);
    ask=null;
    try{if(r&&SLEEP65.phase==='running'&&SLEEP65.kind!=='wait'&&open()&&throughNight())ask={shown:false,who:'',t:performance.now(),at:0}}
    catch(err){STATS.err=String(err&&err.message||err)}
    return r;
  } }
  { const old=sleepFrame65;sleepFrame65=function(){
    const r=old.apply(this,arguments);
    if(ask&&SLEEP65.phase==='running'){
      if(!ask.shown&&performance.now()-ask.t>1100)show();
      if(ask.shown){const t=box.querySelector('time'),s=sleepTimeText65(sleepClock65());if(t.textContent!==s)t.textContent=s}
    }
    return r;
  } }
  { const old=finishSleep65;finishSleep65=function(reason,preserve){
    if(!ask||SLEEP65.phase!=='running')return old.apply(this,arguments);
    // Morning waits for the answer. A danger, or getting up early, does not: that is always Mateo.
    if(!reason&&!preserve&&!ask.who){if(!ask.shown)show();if(!ask.held){ask.held=true;STATS.held++}return}
    const who=!reason&&!preserve?ask.who:'mateo';ask=null;
    if(who==='lisuna'&&!night()&&toDawn()){ask={shown:true,who,t:0,at:performance.now()};return}
    const leg=who==='lisuna'?stage():'';
    const r=old.apply(this,arguments);
    hide();
    if(leg)enter();else back();
    return r;
  } }
  // ---------- her day ----------
  const copy=o=>o?JSON.parse(JSON.stringify(o)):null;
  // Ready the record before the sleep's own save, so a closed game opens again on her.
  function stage(){
    const W=rec(),story=W.story||copy(shore()?.lisuna)||{},n=night();
    delete story.pending;delete story.wakes16;delete story.hair16;   // what her hair is, is told by the island's record (055zzz7f): yesterday's copy of it would undo what has happened since
    const keep=story.prep16||{};
    story.prep16={family:keep.family||{},intel:keep.intel||{},items:[],focus:100,flags:{}};
    W.nights++;if(n)W.mission=dayCount;else W.days++;
    W.live={leg:n?HH.twoSteps16.first:'later16',story};
    return W.live.leg;
  }
  function enter(){
    if(live)return false;
    live=true;try{closePanel()}catch(_){}
    lisunaOpening(leave,true,null,true);
    return true;
  }
  function leave(story){
    const W=rec(),next=story?.wakes16||'',p=story?.prep16;
    live=false;W.live=null;try{HH.hairLen16?.leave()}catch(_){}
    if(story){delete story.wakes16;delete story.hair16;W.story=copy(story)}
    paused=inMenu=false;
    if(next==='sleep')return bed(p);
    try{HH.twoSteps16?.after?.(story)}catch(err){STATS.err=String(err&&err.message||err)}
    saveGame(false);
  }
  // She goes to bed: move the island to her hour, then let the night run as any night does.
  function bed(p){
    const W=rec();
    if(p&&Number.isFinite(p.tod)){tod=Math.max(tod,p.tod)}
    P.hunger=Math.max(P.hunger||0,62);P.thirst=Math.max(P.thirst||0,66);P.energy=Math.min(P.energy??100,38);
    W.away=dayCount;
    const h=(24.5-phaseOf(tod)*24);
    SLEEP65.phase='';
    if(openSleep65('bed',{wakes16:true})){SLEEP65.hours=h;if(startSleep65())return}
    closePanel();saveGame(false);
  }
  { const old=sleepContextValid65;sleepContextValid65=function(){return SLEEP65.context?.wakes16?true:old.apply(this,arguments)} }
  // What he did with a day the player spent as her. One line, once, on the morning he is himself again.
  const DAY=['You split pine with Gil until dark yesterday. Your hands still smell of it.','You wrote letters as Don Álvaro all of yesterday. His name comes easier than your own now.',
    'You hauled stone with Samuel yesterday and hardly spoke.','You walked the boundary with Arkaitz yesterday. He counted the steps out loud.','You mended the roof yesterday. Nobody asked where you’d learned to.'];
  function back(){
    const W=rec();if(!W.away)return;
    const line=DAY[W.away%DAY.length];W.away=0;
    setTimeout(()=>{try{if(running)toast('wakes16',line,6500)}catch(_){}},6400);
  }
  // ---------- saves ----------
  // The act's checkpoint (island.checkpoint, 055zzzb) comes through HH.shore18.nightSave: hers goes here while she is awake.
  function keep(state){if(!live)return false;rec().live=copy(state);return true}
  function saved(){if(!live)return null;const L=rec().live;return L?{pending:true,leg:L.leg,story:copy(L.story)}:null}
  { const old=finishStart;finishStart=function(loaded){
    live=false;ask=null;hide();
    const r=old.apply(this,arguments);
    if(loaded&&CAMP70.wakes16?.live){
      const gen=startGeneration105;
      queueMicrotask(()=>{if(gen===startGeneration105&&running&&campaignOn70()&&CAMP70.wakes16?.live){if(possible())enter();else CAMP70.wakes16.live=null}});
    }
    return r;
  } }
  return {open,possible,keep,saved,enter,stage,pick,AFTER,get awake(){return live},get asking(){return !!ask?.shown&&!ask.who},stats:()=>({...STATS}),state:()=>copy(CAMP70.wakes16)};
})();
