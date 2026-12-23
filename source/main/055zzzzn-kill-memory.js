/* Kill memories: every kill comes back to her (HH.killMemory16, 22 Dec).
   What: every kill Lisuna makes stays with her, the animals too. The game keeps what happened: where she stood and where
   she looked, where they were and when they fell, ten times a second, for the six seconds before and the second and a
   half after. The next time she sleeps, it comes back as a dream played on the cinema cast, not as a video:
     - innocent at first (UNRAVEL16 stages 0 to 1): through her own eyes, broken into pieces, the worst second three times
       with the lens pushing in, one sound loud (their cry, the bleat, the stone) and the rest muffled, the colour drained,
       the edges dark; she wakes with a whimper and a thought;
     - Humen (2): shorter, the lens drifts back over her shoulder, the worst second twice;
     - Silvu (3): from outside and above, the way a guirre sees it, once, no sound on waking;
     - Olsamel and Loska (4 to 5): from outside, plain colour and sound, nothing flinches; it still comes, every night.
   Night by night it twists: the first night it is the event as it was; after that the pieces come out of order; from the
   third night the dead turn to look at her in the worst second. By day, a day or more later at the place, a flash of it
   (the edges, the colour, the one sound, her thought). A dream costs part of the night's rest: focus.
   Why: Jessie, 22 Dec: "if she kills people, that she'll have like flashbacks of exactly how it went down ... like a
   screen recording of the gameplay that she sees during her dreams"; on the call: every kill, the animals too, from the
   start, it twists over time, and "she does not stop dreaming about it". Then "Send all of this off to be built now."
   The five pieces she took and the reasoning are in docs/KILL-MEMORY.md.
   Research (docs/KILL-MEMORY.md): [S] about half of posttraumatic nightmares replay the event, and those carry the most
   distress (Wittmann, Schredl & Kramer 2007, as cited by Freese et al. 2018); [S] veterans who killed report more
   intrusive nightmares (MacNair, perpetration-induced traumatic stress); [S] memories seen from outside are felt as less
   emotional, and a later shift to the outside view went with worse PTSD (McIsaac & Eich 2004; Psychological Science
   2009); [S] the worst moments return as sensory fragments (Ehlers & Clark 2000; Holmes, Grey & Young 2005), the same
   look as Ralena's memory (055zzzl). [G] The frame rate and windows, the stage bands, the costs, the poses, every line.
   Hooks: kills come from the hunt's own record (055zzzy) and from combat:kill with her as the attacker; the stage from
   UNRAVEL16 (055zzzzc); the nights from the open days' "Sleep until morning" (055zzzp) and the third morning (055zzzc).
   Save: optional story.mem16 {list, nights, next, leg}; an old save without it has no memories.
   Cost: one ring of her pose and six rings of the living things near her (typed arrays written ten times a second, chosen
   every half second, nothing allocated); a memory is copied out once, when it is made, and at most 24 keep their frames.
   The dream draws two cast figures and one CSS filter (not on phones). */
HH.killMemory16=(()=>{
  const M={on:true,made:0,dreams:0,flashes:0,ticks:0,cost:0,err:'',play:null,last:null,woke:'',flash:'',src:'',srcAt:-1e9};
  const HZ=10,N=96,PRE=60,POST=15,SL=6,KEEP=24,EYE=1.4;
  const HER=new Float32Array(N*6),SLOT=[];   // her: x y z yaw pitch speed; theirs: x y z yaw down
  for(let i=0;i<SL;i++)SLOT.push({e:null,from:0,r:new Float32Array(N*5)});
  const pend=[];let head=0,acc=0,refreshIn=0,flashIn=0,huntR=null,huntSeen=0;
  const story=()=>HH.lisunaDays?.live?.()?.story||null;
  const alive=()=>document.body.classList.contains('lisuna16');
  const r2=v=>Math.round(v*100)/100;
  const phone=()=>(typeof iosGpu131!=='undefined'&&iosGpu131)||(typeof isPhoneViewport104==='function'&&isPhoneViewport104());
  function store(sto){const s=sto.mem16??={list:[],nights:0,next:1};s.list??=[];s.nights??=0;s.next??=1;return s}
  function stage(){try{return HH.unravel16?.trace?.()?.stage??0}catch(_){return 0}}
  // [G] four bands: innocent (0 to 1), Humen, Silvu, the hearth unkept and after.
  const bandOf=s=>s<=1?0:s===2?1:s===3?2:3;

  // ---------- the recorder ----------
  const down=e=>e.state==='dead'||e.dead||e.down72||e.mode16==='stun'?1:0;
  function cand(e){
    if(!e||e===P||e.removed||e.hidden)return false;
    if(e.v)return !e.dead&&e.state!=='dead';
    return !!e.def&&!e.kill16&&e.state!=='dead';
  }
  function held(e){for(let i=0;i<pend.length;i++)if(pend[i].e===e)return true;return false}
  function slotted(e){for(let i=0;i<SL;i++)if(SLOT[i].e===e)return true;return false}
  // Every half second: keep what is still near; give free slots to the nearest living things, the ones in front first.
  function refresh(){
    for(let i=0;i<SL;i++){
      const s=SLOT[i],e=s.e;if(!e||held(e))continue;
      // A stunned goat is state 'dead' to the hunt (055zzzy) but still alive: keep watching it until it is finished.
      if(e.removed||e.state==='dead'&&!e.v&&e.mode16!=='stun'||Math.abs(e.x-P.x)>22||Math.abs(e.z-P.z)>22)s.e=null;
    }
    const fx=-Math.sin(P.yaw||0),fz=-Math.cos(P.yaw||0);
    for(let i=0;i<SL;i++){
      if(SLOT[i].e)continue;
      let best=null,bs=1e9;
      for(let n=0;n<ents.length;n++){
        const e=ents[n];if(!cand(e)||slotted(e))continue;
        const dx=e.x-P.x,dz=e.z-P.z,d2=dx*dx+dz*dz;if(d2>256)continue;
        const d=Math.sqrt(d2)||1,sc=d2*(1+(1-(dx*fx+dz*fz)/d)*1.5);
        if(sc<bs){bs=sc;best=e}
      }
      if(!best)break;
      SLOT[i].e=best;SLOT[i].from=head;
    }
  }
  function step(){
    const i=head%N,j=i*6;
    HER[j]=P.x;HER[j+1]=P.y;HER[j+2]=P.z;HER[j+3]=P.yaw||0;HER[j+4]=P.pitch||0;HER[j+5]=Math.hypot(P.vx||0,P.vz||0);
    for(let n=0;n<SL;n++){
      const s=SLOT[n],e=s.e;if(!e)continue;const k=i*5;
      s.r[k]=e.x;s.r[k+1]=e.y;s.r[k+2]=e.z;s.r[k+3]=e.yaw||0;s.r[k+4]=down(e);
    }
    head++;
    if(--refreshIn<=0){refreshIn=5;refresh()}
    for(let q=pend.length-1;q>=0;q--)if(head-pend[q].at>POST){const w=pend[q];pend.splice(q,1);finish(w)}
  }
  // A kill: hold its slot open until the second and a half after has been recorded.
  function take(e,kind,o={}){
    if(!M.on||!alive()||!e||held(e))return null;
    let s=null;for(let i=0;i<SL;i++)if(SLOT[i].e===e){s=SLOT[i];break}
    if(!s){
      // Not watched before: the free slot, else the one farthest from her. It has no past, so the dream has it stand
      // where it was until the kill.
      let far=-1;for(let i=0;i<SL;i++){const q=SLOT[i];if(held(q.e))continue;const d=q.e?Math.hypot(q.e.x-P.x,q.e.z-P.z):1e9;if(d>far){far=d;s=q}}
      if(!s)return null;
      s.e=e;s.from=head;
    }
    const sto=story(),w={e,s,kind,at:head,who:o.who||'',sex:o.sex||'',how:o.how||'',tod:sto?.prep16?.tod??.3,x:e.x,y:e.y,z:e.z,stage:stage()};
    // A scripted scene that runs outside the open days does not tick the recorder: keep it as it stands, at once.
    if(performance.now()-M.srcAt>1000){s.e=null;still(w);return w}
    pend.push(w);return w;
  }
  function finish(w){
    const sto=story();w.s.e=null;if(!sto)return;
    const st=store(sto),a=Math.max(0,w.at-PRE,head-N),b=Math.min(head-1,w.at+POST),F=b-a+1;if(F<2)return;
    const her=new Array(F*6),them=new Array(F*5),seen=Math.min(Math.max(w.s.from,a),b);
    for(let f=a;f<=b;f++){
      const j=f-a,i=f%N,src=(f<seen?seen:f)%N;
      for(let c=0;c<6;c++)her[j*6+c]=r2(HER[i*6+c]);
      for(let c=0;c<5;c++)them[j*5+c]=r2(w.s.r[src*5+c]);
      if(f<seen)them[j*5+4]=0;
    }
    const m={id:st.next++,kind:w.kind,who:w.who,sex:w.sex,how:w.how,x:r2(w.x),y:r2(w.y),z:r2(w.z),tod:Math.round(w.tod*1e4)/1e4,
      F,K:w.at-a,her,them,n:0,night:st.nights,stage:w.stage,fl:-1};
    st.list.push(m);trim(st);M.made++;M.last=m.id;
    HH.autosave16?.soon('memory');
  }
  // Without a run-up: her where she is now, them where they fell, 2 s before and 1 s after.
  function still(w){
    const sto=story();if(!sto)return;
    const st=store(sto),F=30,K=20,her=new Array(F*6),them=new Array(F*5);
    for(let f=0;f<F;f++){
      her[f*6]=r2(P.x);her[f*6+1]=r2(P.y);her[f*6+2]=r2(P.z);her[f*6+3]=r2(P.yaw||0);her[f*6+4]=r2(P.pitch||0);her[f*6+5]=0;
      them[f*5]=r2(w.x);them[f*5+1]=r2(w.y);them[f*5+2]=r2(w.z);them[f*5+3]=r2(w.e.yaw||0);them[f*5+4]=f>=K?1:0;
    }
    st.list.push({id:st.next++,kind:w.kind,who:w.who,sex:w.sex,how:w.how,x:r2(w.x),y:r2(w.y),z:r2(w.z),tod:Math.round(w.tod*1e4)/1e4,
      F,K,her,them,n:0,night:st.nights,stage:w.stage,fl:-1,still:1});
    trim(st);M.made++;HH.autosave16?.soon('memory');
  }
  // [G] At most 24 memories keep their frames; past that the oldest animal (else the oldest) keeps only where it was.
  function trim(st){
    let n=0;for(const m of st.list)if(m.F)n++;
    while(n>KEEP){
      const m=st.list.find(q=>q.F&&q.kind!=='person')||st.list.find(q=>q.F);
      m.F=0;m.her=m.them=null;cache.delete(m);n--;
    }
  }
  // A kill on the hunt's record (055zzzy): the entity is still on its list; kills from before a reload are not new.
  function hunt(sto){
    const R=sto.prep16?.hunt16;if(!R?.kills)return;
    if(huntR!==R){huntR=R;huntSeen=R.kills.length;return}
    if(R.kills.length===huntSeen)return;
    const live=HH.openHunt16?.debug?.().live;
    for(let i=huntSeen;i<R.kills.length;i++){
      const k=R.kills[i];if(k.st!=='dead'||k.kind==='meat')continue;
      take(live?.[i]||{x:k.x,y:k.y,z:k.z,yaw:0,state:'dead'},k.kind,{how:k.kind==='lizard'?'stone':'flake'});
    }
    huntSeen=R.kills.length;
  }
  function kindOf(d){const t=String(d.type||'');return /goat/.test(t)?(d.kind16==='kid'?'kid':'goat'):/lizard/.test(t)?'lizard':t.replace(/72$/,'')||'animal'}
  HH.on('combat:kill',function(ev){
    try{
      if(!ev||!alive()||ev.attacker!==hookId102(P))return;
      const d=byPid112(ev.defender);if(!d||d===P||d.kill16)return;   // the hunt's kills come through its own record
      if(d.v)take(d,'person',{who:d.v.name||'',sex:typeof sexOf==='function'?sexOf(d):'m',how:'fight'});
      else if(d.def)take(d,kindOf(d),{how:'fight'});
    }catch(err){M.err=String(err&&err.message||err)}
  },{id:'claudeA/killmem16:kill',owner:'claudeA',order:9172});
  // Her days run on the island's own loop, not the game's tick: the open days (055zzzp) call this every frame. The game's
  // tick:after drives it too, for anywhere else; whichever is running claims it, so it never counts a frame twice.
  function tick(dt,src){
    const now=performance.now();if(src!==M.src&&now-M.srcAt<250)return;M.src=src;M.srcAt=now;
    try{
      if(M.play){if(!alive()||now-M.play.began>90000)stop();return}
      if(!M.on||!alive())return;
      acc+=Math.min(dt||0,.25);if(acc<1/HZ)return;acc-=1/HZ;if(acc>.2)acc=0;
      const sto=story();if(sto)hunt(sto);
      step();M.ticks++;
      if(sto&&--flashIn<=0){flashIn=5;flashCheck(sto)}
    }catch(err){M.err=String(err&&err.message||err)}
  }
  HH.on('tick:after',dt=>tick(dt,'game'),{id:'claudeA/killmem16:tick',owner:'claudeA',order:9172});

  // ---------- the look: dark edges, drained colour, the world muffled, one sound ----------
  let vig=null,LP=null;const bufs={},loading={};
  function edges(v,ms){
    if(!vig){
      vig=document.createElement('section');vig.id='mem16edge';
      vig.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:6;opacity:0;background:radial-gradient(ellipse at 50% 50%,transparent 34%,rgba(4,4,6,.72) 70%,#020203 100%)';
      const css=document.createElement('style');css.id='mem16css';
      css.textContent='body.mem16on #lisunaNight article{opacity:0;transition:opacity .35s}body.mem16on #mem16edge{z-index:6}';
      document.head.appendChild(css);
    }
    // Her act runs in a modal dialog (055zzz4 #secondKnock), the top layer: the edges must be inside it to be seen.
    const host=document.getElementById('secondKnock')||document.body;
    if(vig.parentNode!==host)host.appendChild(vig);
    vig.style.transition=ms?'opacity '+ms+'ms ease':'none';vig.style.opacity=String(v);
  }
  const SAT=['','saturate(0.25)','saturate(0.2)','saturate(0.12)'];
  function drain(q,keep){
    const cvs=typeof cv!=='undefined'?cv:document.getElementById('gl');
    if(!keep)CUR.want=q;
    if(!cvs||S.grade117===false||phone())return;
    const f=q>=1?'':q===.25?SAT[1]:q===.2?SAT[2]:q===.12?SAT[3]:'saturate('+q+')';
    if(cvs.style.filter!==f)cvs.style.filter=f;
  }
  // Everything through the game's master bus is muffled; the one sound goes past it, loud.
  function muffle(on){
    if(typeof AC==='undefined'||!AC||typeof master==='undefined'||!master||typeof AC.createBiquadFilter!=='function')return;
    try{
      if(on&&!LP){LP=AC.createBiquadFilter();LP.type='lowpass';LP.frequency.value=620;LP.Q.value=.4;master.disconnect();master.connect(LP);LP.connect(AC.destination)}
      else if(!on&&LP){master.disconnect();LP.disconnect();LP=null;master.connect(AC.destination)}
    }catch(_){}
  }
  // The world comes back slowly (the hum at the hearth, 055zzzzv BITENIGHT16): the low-pass opens over sec, then
  // comes out of the chain.
  function lift(sec){
    if(!LP)return;
    try{LP.frequency.cancelScheduledValues(AC.currentTime);LP.frequency.setTargetAtTime(18000,AC.currentTime,Math.max(.05,sec/4))}catch(_){}
    setTimeout(()=>{if(LP)muffle(false)},sec*1000);
  }
  const CRY={goat:'audio/fauna/goat-bleat.mp3',kid:'audio/fauna/goat-bleat.mp3',lizard:'audio/sfx/stone-impact.mp3',
    m:'audio/voice/eat16/eat_m_scream_01.mp3',f:'audio/voice/eat16/eat_f_scream_01.mp3',wake:'audio/voice/lisuna/lisuna_hurt_severe_01.mp3'};
  const cryOf=m=>CRY[m.kind]||(m.kind==='person'?CRY[m.sex==='f'?'f':'m']:CRY.lizard);
  function load(url){
    if(bufs[url]||loading[url]||typeof AC==='undefined'||!AC||typeof fetch!=='function')return;
    loading[url]=1;
    fetch(url).then(r=>r.arrayBuffer()).then(b=>AC.decodeAudioData(b)).then(b=>{bufs[url]=b}).catch(()=>{loading[url]=0});
  }
  // [G] A person's cry is the first 1.8 s of the eaten-alive screams (wordless there, so it fits a Castilian too).
  function sound(url,vol,past){
    try{
      const b=bufs[url];if(!b||!S.volume||AC.state==='closed')return false;
      const src=AC.createBufferSource(),g=AC.createGain();src.buffer=b;g.gain.value=S.volume*.7*vol;
      src.connect(g);g.connect(past&&LP?AC.destination:master);
      const cut=/eat16/.test(url)?1.8:b.duration;src.start(0,0,cut);
      if(cut<b.duration)g.gain.setTargetAtTime(0,AC.currentTime+cut-.35,.12);
      M.sounds=(M.sounds||0)+1;return true;
    }catch(_){return false}
  }

  // ---------- what she says ----------
  const first=m=>(m.who||'').split(' ')[0];
  const WAKE={
    goat:['I woke up with my hands shut tight. The goat again, under my knee. It kicked, the way it did.',
      'The goat again. I didn’t wake until it stopped kicking.',
      'I watched a girl kneel on a goat, from up high, the way a guirre would. I knew it was me. I didn’t wake.',
      'The goat again. I know how it ends.'],
    kid:['I woke up with my hands shut tight. The little one again. It was so light on my knee.',
      'The little one again. I didn’t wake until it was still.',
      'I watched a girl kneel on a kid, from up high, the way a guirre would. I knew it was me. I didn’t wake.',
      'The little one again. I know how it ends.'],
    lizard:['I woke up. The stone, and the lizard on the warm rock. It didn’t even run.',
      'The lizard again. The stone. I didn’t wake.',
      'I saw myself throw it, from above. A girl, a stone and a lizard.',
      'The lizard again. It’s only a lizard.'],
    person:['I woke up and I couldn’t breathe. {N} again. {S} was looking at me the whole time.',
      '{N} again. I didn’t wake until it was over.',
      'I watched it from above, like a guirre. The girl doing it was me.',
      '{N} again. I know how it ends.']
  };
  const FLASH={goat:'Here. I held it down here.',kid:'Here. The little one.',lizard:'That rock.',person:'{N} fell here.'};
  function fill(t,m){
    const n=first(m),s=m.sex==='f'?'She':'He';
    return t.replace(/\{N\}/g,n||(m.sex==='f'?'The woman':'The man')).replace(/\{S\}/g,s);
  }
  function wakeLine(m,band){
    const list=WAKE[m.kind]||WAKE[m.kind==='person'?'person':'goat'];let t=fill(list[band],m);
    if(m.n>=2&&band<2)t+=' This time '+(m.kind==='person'?(m.sex==='f'?'she':'he'):'it')+' turned and looked at me.';
    return t;
  }

  // ---------- by day: the place ----------
  function flashCheck(sto){
    const st=sto.mem16;if(!st?.list?.length)return;
    for(const m of st.list){
      if(m.fl===st.nights||st.nights<=m.night)continue;
      const dx=P.x-m.x,dz=P.z-m.z;if(dx*dx+dz*dz>20||Math.abs(P.y-m.y)>3)continue;
      m.fl=st.nights;flash(m);break;
    }
  }
  function flash(m){
    const band=bandOf(stage()),url=cryOf(m);load(url);
    edges(.92,0);drain(band>=3?1:.2);
    setTimeout(()=>{edges(0,650);drain(1);CUR.want=undefined},350);
    sound(url,band>=3?.5:.85,false);
    if(typeof rumble==='function'&&S.haptics!==false)rumble(.55,.2,180);
    const line=band>=2?'This is where it happened.':fill(FLASH[m.kind]||FLASH.goat,m);
    try{HH.openHunt16?.say?.(line,4.5)}catch(_){}
    M.flashes++;M.flash=line;
  }

  // ---------- the dream ----------
  const H={x:0,y:0,z:0,yaw:0,pitch:0,sp:0},V={x:0,y:0,z:0,yaw:0,down:0},LOOK={x:0,y:0,z:0},OUT={x:0,y:0,z:0},AT={x:0,y:0,z:0};
  const lerpA=(a,b,u)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*u;
  function sample(m,D,f){
    const F=m.F,f0=Math.max(0,Math.min(F-1,Math.floor(f))),f1=Math.min(F-1,f0+1),u=Math.max(0,Math.min(1,f-f0));
    const h=D.h,t=D.t,a=f0*6,b=f1*6,c=f0*5,d=f1*5;
    H.x=h[a]+(h[b]-h[a])*u;H.y=h[a+1]+(h[b+1]-h[a+1])*u;H.z=h[a+2]+(h[b+2]-h[a+2])*u;
    H.yaw=lerpA(h[a+3],h[b+3],u);H.pitch=h[a+4]+(h[b+4]-h[a+4])*u;H.sp=h[a+5];
    V.x=t[c]+(t[d]-t[c])*u;V.y=t[c+1]+(t[d+1]-t[c+1])*u;V.z=t[c+2]+(t[d+2]-t[c+2])*u;V.yaw=lerpA(t[c+3],t[d+3],u);V.down=u<.5?t[c+4]:t[d+4];
  }
  // A memory with no frames left (past the 24 kept) is rebuilt: she stands 1.4 m off, looking at it lying there.
  const cache=new WeakMap();
  function frames(m){
    let D=cache.get(m);if(D)return D;
    if(!m.F||!m.her||!m.them){
      const F=30,K=20,h=new Float32Array(F*6),t=new Float32Array(F*5),yaw=c117Yaw(-1,0);
      for(let f=0;f<F;f++){h[f*6]=m.x+1.4;h[f*6+1]=m.y;h[f*6+2]=m.z;h[f*6+3]=yaw;h[f*6+4]=-.35;t[f*5]=m.x;t[f*5+1]=m.y;t[f*5+2]=m.z;t[f*5+4]=f>=K?1:0}
      D={h,t,F,K};
    }else{
      D={h:Float32Array.from(m.her),t:Float32Array.from(m.them),F:m.F,K:m.K};
      // Which way it faced: its motion where it moved (an animal's own yaw may not follow the cast's), else the last.
      const t=D.t;let last=null;
      for(let f=1;f<D.F;f++){const dx=t[f*5]-t[f*5-5],dz=t[f*5+2]-t[f*5-3];if(dx*dx+dz*dz>.0009)last=c117Yaw(dx,dz);if(last!=null&&m.kind!=='person')t[f*5+3]=last}
      if(last!=null&&m.kind!=='person'){let f0=-1;for(let f=1;f<D.F&&f0<0;f++){const dx=t[f*5]-t[f*5-5],dz=t[f*5+2]-t[f*5-3];if(dx*dx+dz*dz>.0009)f0=f}for(let f=0;f<f0;f++)t[f*5+3]=t[f0*5+3]}
    }
    cache.set(m,D);return D;
  }
  // [G] The pieces: the run up to it, cut out of order from the second night; then the worst second again, pushed in.
  function plan(m,D,band){
    const K=D.K,F=D.F,segs=[],lead=band===0?40:band===1?30:25,s0=Math.max(0,K-lead),e0=Math.min(F-1,K+8);
    if(m.n>=1&&band<3&&K-s0>=9){
      const a=s0,b=Math.round(s0+(K-s0)/3),c=Math.round(s0+2*(K-s0)/3);
      const order=(m.id+m.n)%2?[[c,K-2],[a,b],[b,c]]:[[b,c],[c,K-2],[a,b]];
      for(const [x,y] of order)segs.push({a:x,b:y,push:0,hot:0});
      segs.push({a:Math.max(0,K-6),b:e0,push:0,hot:1});
    }else segs.push({a:s0,b:e0,push:0,hot:1});
    const reps=[3,2,1,1][band];
    for(let r=0;r<reps;r++)segs.push({a:Math.max(0,K-6),b:Math.min(F-1,K+4),push:r+1,hot:1});
    return segs;
  }
  const CUR={m:null,D:null,f:0,seg:null,band:0,w:0,view:'',tod:.3,dna:null,want:undefined,HID:[]};
  function draw(h){
    const m=CUR.m,D=CUR.D;
    // Awake (or anything that halts the island after the dream): her, kneeling where she slept, as the plans menu shows her.
    if(!m){const a=P.yaw;c117Cast('Lisuna',P.x,P.y,P.z,a,'kneel');LOOK.x=P.x;LOOK.y=P.y+.95;LOOK.z=P.z;
      h.camera(P.x-Math.sin(a+.75)*1.75,P.y+1.22,P.z-Math.cos(a+.75)*1.75,LOOK);return CUR.tod}
    for(let i=0;i<CUR.HID.length;i++)C117.hid.push(CUR.HID[i]);
    sample(m,D,CUR.f);
    // An animal's own height can sit under the terrain surface: stand everything on the ground it was on.
    const g=c117Gy(V.x,V.z);if(V.y<g)V.y=g;
    if(CUR.want!==undefined)drain(CUR.want,true);   // anything that resets the canvas filter is overruled while she dreams
    const hot=CUR.seg?.hot&&CUR.f>=D.K-6,turn=hot&&m.n>=2&&CUR.band<3,t=c117Now();
    // them
    const vy=turn?c117Yaw(H.x-V.x,H.z-V.z):V.yaw;
    if(m.kind==='person')c117Cast(m.who||(m.sex==='f'?'Woman':'Man'),V.x,V.y,V.z,vy,V.down?'lie':'stand',CUR.dna?{dna:CUR.dna}:undefined);
    else if(m.kind==='lizard')c117Put('lizard16',c117TRS(V.x,V.y+(V.down?.04:0),V.z,vy,0,V.down?2.6:0,1));
    else{
      const c=m.id%3,s=m.kind==='kid'?.62:1,sy=Math.sin(vy),cy=Math.cos(vy);
      if(V.down){
        // On its side: rolled about its length, then moved back so the body lies on the spot (the roll swings it ~0.57 m).
        const rl=1.45,sr=Math.sin(rl),cr=Math.cos(rl),o=.57*s,bx=V.x+o*cy,bz=V.z-o*sy,by=V.y+.1*s;
        c117Put('goatBody16_'+c,c117TRS(bx,by,bz,vy,0,rl,s));
        const lx=-.68*s*sr,ly=.68*s*cr,lz=-.33*s;   // the neck, carried round by the roll
        c117Put('goatHead16_'+c,c117TRS(bx+cy*lx+sy*lz,by+ly,bz-sy*lx+cy*lz,vy,turn?.35:0,rl,s));
      }else{
        c117Put('goatBody16_'+c,c117TRS(V.x,V.y,V.z,vy,0,0,s));
        c117Put('goatHead16_'+c,c117TRS(V.x-.33*s*sy,V.y+.68*s,V.z-.33*s*cy,vy,turn?.15:-.9+Math.sin(t*5)*.04,0,s));
      }
    }
    // the lens
    const cp=Math.cos(H.pitch),fx=-Math.sin(H.yaw)*cp,fy=Math.sin(H.pitch),fz=-Math.cos(H.yaw)*cp,eye=H.y+EYE;
    const push=CUR.seg?.push||0,shake=(CUR.band===0?.014:.007)*(push?1.6:1);
    let view='eyes';
    if(CUR.band>=2){
      view='outside';
      h.camera(OUT.x,OUT.y,OUT.z,AT);
    }else{
      const w=CUR.band===1?CUR.w:0;if(w>.15)view='shoulder';
      // Through her eyes; in the worst second the lens is pulled onto them (the hotspot), closer each time.
      // Her own look, pulled onto them as the kill comes (the hotspot), and held on them in the repeats.
      let lx=H.x+fx*6,ly=eye+fy*6,lz=H.z+fz*6;
      const k=push?.9:Math.max(0,Math.min(1,(CUR.f-(D.K-15))/12))*.75;
      if(k>0){lx+=(V.x-lx)*k;ly+=(V.y+.3-ly)*k;lz+=(V.z-lz)*k}
      const fh=Math.hypot(fx,fz)||1,bx=fx/fh,bz=fz/fh;
      const ex=H.x+bx*(.32*push-1.5*w)+bz*.35*w+Math.sin(t*17)*shake,ey=eye+.32*w+Math.sin(t*13.3)*shake,ez=H.z+bz*(.32*push-1.5*w)-bx*.35*w+Math.cos(t*15.1)*shake;
      LOOK.x=lx;LOOK.y=ly;LOOK.z=lz;h.camera(ex,ey,ez,LOOK);
    }
    // her, seen from outside or over her shoulder
    if(view!=='eyes'){
      const near=Math.abs(CUR.f-D.K)<8,pose=near?(m.kind==='goat'||m.kind==='kid'?'kneel':'reach'):H.sp>.8?'step':'stand';
      c117Cast('Lisuna',H.x,H.y,H.z,H.yaw,pose);
    }
    CUR.view=view;
    return m.tod;
  }
  function stop(){
    muffle(false);drain(1);CUR.want=undefined;if(vig)edges(0,0);document.body.classList.remove('mem16on');
    CUR.m=null;M.play=null;
  }
  // Sleep: play one memory if she has any, then wake. Returns false when there is nothing to dream.
  function night(ctx,p,back){
    try{
      const sto=ctx?.story,st=sto&&sto.mem16;
      if(!M.on||!st?.list?.length||M.play||!ctx.island?.setStage||!ctx.onFrame)return false;
      st.nights++;st.leg=sto.prep16?.leg||'';
      // [G] The oldest she has not dreamt yet; else people before animals, the fewest nights first, the latest last.
      let m=null;
      for(const q of st.list)if(!q.n){m=q;break}
      if(!m)m=st.list.slice().sort((a,b)=>(b.kind==='person')-(a.kind==='person')||a.n-b.n||b.id-a.id)[0];
      play(ctx,p,m,back);
      return true;
    }catch(err){M.err=String(err&&err.message||err);stop();return false}
  }
  // The third morning (055zzzc): the night before had no "Sleep until morning", so the dream comes before the step.
  function morning(ctx,then){
    const st=ctx?.story?.mem16;if(!st?.list?.length||st.third||st.leg==='night16'||M.play)return false;
    st.third=1;return night(ctx,ctx.story.prep16,then);
  }
  function play(ctx,p,m,back){
    const D=frames(m),band=bandOf(stage()),segs=plan(m,D,band);
    load(cryOf(m));load(CRY.wake);
    CUR.m=m;CUR.D=D;CUR.band=band;CUR.tod=sto16(ctx)?.prep16?.tod??m.tod;CUR.f=segs[0].a;CUR.seg=segs[0];CUR.w=0;CUR.dna=null;
    // Bystanders and her own kill lying there are hidden; the dream draws them itself.
    CUR.HID.length=0;for(const e of ents)if(e&&e!==P&&Math.abs(e.x-m.x)<7&&Math.abs(e.z-m.z)<7)CUR.HID.push(e);
    if(m.kind==='person'){const e=ents.find(q=>q.v&&q.v.name===m.who);if(e)try{CUR.dna=dnaOf(e)}catch(_){}
      if(!CUR.dna)try{CUR.dna=randomDNA(m.sex==='f'?'f':'m')}catch(_){}}
    // From outside: off to one side of the line between them and up, the way a guirre sees it (Silvu higher).
    sample(m,D,D.K);
    const mx=(H.x+V.x)/2,mz=(H.z+V.z)/2,dx=V.x-H.x,dz=V.z-H.z,dl=Math.hypot(dx,dz)||1,sx=-dz/dl,sz=dx/dl,up=band===2?3.4:2.4;
    OUT.x=mx+sx*3.8-dx/dl*1.2;OUT.z=mz+sz*3.8-dz/dl*1.2;OUT.y=Math.max((H.y+V.y)/2+up,c117Gy(OUT.x,OUT.z)+1.8);
    AT.x=mx;AT.y=(H.y+V.y)/2+.45;AT.z=mz;
    M.play={id:m.id,band,n:m.n,seg:0,segs:segs.length,began:performance.now(),sounded:0,view:''};
    document.body.classList.add('mem16on');
    ctx.island.setStage(draw,m.tod);
    ctx.scene('Asleep','Lisuna','','fear',[]);
    edges(1,0);setTimeout(()=>edges([.55,.5,.4,.25][band],500),60);
    drain([.25,.2,.12,1][band]);muffle(band<3);
    let si=0,t=0,crossed=false,end=-1;
    const begin=i=>{
      CUR.seg=segs[i];CUR.f=segs[i].a;crossed=false;M.play.seg=i;
      edges(1,0);setTimeout(()=>edges([.55,.5,.4,.25][band],180),110);   // a hard cut between the pieces
    };
    const total=segs.reduce((s,q)=>s+(q.b-q.a)/HZ,0);
    ctx.onFrame(dt=>{
      dt=Math.min(dt||0,.1);t+=dt;
      if(end>=0){if((end+=dt)>.55){stop();wake(ctx,p,m,band,back)}return}
      CUR.f+=dt*HZ*(CUR.seg.push?.7:1);   // the worst second comes slower each time
      CUR.w=Math.min(1,t/Math.max(1,total));
      if(!crossed&&CUR.f>=D.K){crossed=true;if(sound(cryOf(m),1,true))M.play.sounded++}
      M.play.view=CUR.view;M.play.f=+CUR.f.toFixed(1);
      if(CUR.f>=CUR.seg.b){if(++si<segs.length)begin(si);else{end=0;edges(1,450)}}
    });
  }
  const sto16=ctx=>ctx?.story||null;
  function wake(ctx,p,m,band,back){
    m.n++;M.dreams++;
    const cost=[25,15,8,8][band];if(p)p.focus=Math.max(0,(p.focus??100)-cost);M.cost=cost;
    if(band===0)sound(CRY.wake,.55,false);
    M.woke=wakeLine(m,band);
    HH.autosave16?.soon('dream');
    ctx.scene('Awake','Lisuna',M.woke,'grief',[['Get up.',back]]);
  }
  // The lizard, for the dream (the hunt's own is the 072 mob): about 35 cm nose to tail, dark, low on its legs.
  C117_BUILD.lizard16=d=>{
    const k=[.2,.17,.14],b=[.32,.2,.12];
    mbEll(d,[0,.035,0],[.035,.024,.085],k,6);mbEll(d,[0,.04,-.105],[.024,.019,.034],k,5);mbEll(d,[0,.026,-.03],[.026,.012,.04],b,5);
    mbCyl(d,[0,.03,.07],[0,.012,.24],.02,.003,4,k);
    for(const [x,z] of [[-.04,-.05],[.04,-.05],[-.04,.05],[.04,.05]])mbCyl(d,[x*.6,.03,z],[x*1.3,0,z+(z<0?-.015:.015)],.008,.006,3,k);
  };
  return {
    M,night,morning,take,stop,bandOf,tick:dt=>tick(dt,'days'),debug:{plan,wakeLine,frames,trim,store,flashCheck},
    // The dream look, for the other dreams of her act (055zzzzv, the bite): one look, not a second one.
    look:{edges,drain,muffle,lift,sound,load,CRY,stage,phone,muffled:()=>!!LP},
    trace:()=>{const sto=story(),st=sto?.mem16;return {made:M.made,dreams:M.dreams,flashes:M.flashes,ticks:M.ticks,cost:M.cost,err:M.err,
      woke:M.woke,flash:M.flash,sounds:M.sounds||0,play:M.play&&{...M.play},pend:pend.length,slots:SLOT.filter(s=>s.e).length,
      list:st?st.list.map(m=>({id:m.id,kind:m.kind,who:m.who,F:m.F,K:m.K,n:m.n,night:m.night,stage:m.stage,fl:m.fl})):[],nights:st?.nights??0,leg:st?.leg??'',
      her:[r2(H.x),r2(H.y),r2(H.z),r2(H.yaw),r2(H.pitch)],them:[r2(V.x),r2(V.y),r2(V.z),r2(V.yaw),V.down],cam:typeof camEx!=='undefined'?[r2(camEx),r2(camEy),r2(camEz)]:null,
      edge:vig?+vig.style.opacity:-1,filter:(typeof cv!=='undefined'&&cv?.style?.filter)||'',phone:!!phone(),grade:S.grade117!==false,queued:C117.q?.length??0}}
  };
})();
