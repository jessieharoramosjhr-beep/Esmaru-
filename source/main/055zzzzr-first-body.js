/* Lisuna's body in first person (FIRSTBODY16). docs/FIRST-BODY.md.
   What: the view through her eyes carries what her body is going through, as her rig already does in third person
   (055zzzzi AFTER16: breath after running; 055zzzx OPEN_BODY: the slump when empty or weak):
   - Breath: blown after running, the view rises and falls with each breath and nods a little, locked to AFTER16's breath
     (one breath to two strides while running, slowing as she recovers). Rested, nothing: the spine keeps the head still.
   - Tired sway: after hard running, standing still, the view drifts slowly side to side and fore and aft while she gets
     her breath back. Weak from hunger, the same work tires her sooner, so she sways more for the same run.
   - Head rush: empty or weak, getting up from a crouch or setting off after standing a while, the view dips and wobbles
     for a second and a half ("The ground tilts when I stand up too fast", 055zzzx). At most once in 25 s.
   - Shaking legs: weak, climbing, a fine shake in the step ("My legs shake on the slope", 055zzzx).
   - Her breathing, heard: while she is blown, one recorded breath plays with each breath of the view (the out-breath as
     the view sinks), louder the harder she is blown, running or standing. It holds off while her recorded catch of
     breath (AFTER16's combat_recover) plays. audio/sfx/breath_blown.mp3: OwlStorm, "Female Breathing Heavily (2)",
     freesound 151215, CC0; five breaths, one at a time, never the same twice running.
   Hunger on its own does not make her sway while she stands rested: in healthy young adults lower blood glucose did not
   increase quiet-standing sway (NIOSH 2020). It shows as the head rush and the shaking legs, and in how fast she tires.
   Why: Jessie approved "her body in first person (sway and breath when tired or hungry)" (22 Dec, the first three days,
   task Days 2). docs/LISUNA-OPEN-HANDOFF.md: "the slump is not visible in first person (no camera sway or breath yet)".
   Research: [S] Paillard 2012 (Neurosci Biobehav Rev 36:162): hard whole-body exercise increases postural sway.
   [S] Frontiers in Physiology 2019 (10.3389/fphys.2019.00441): the spine and pelvis keep the head aligned through a
   breath. [S] NIOSH 2020 (stacks.cdc.gov/view/cdc/223671): lower glucose, less quiet-standing sway in young adults.
   [S] Hypoglycaemia symptoms include dizziness and a staggering gait (review, PMC2864190). [G] every amplitude below.
   How: step() keeps the body state on the game's logic (the open days' tick, 055zzzp, every frame; and from apply when
   other legs draw her view). 055zzzb's eyes() builds her first-person lens each frame and calls apply(lens, actor) last,
   which only adds the offsets step() worked out. Only for Lisuna in her island act. A few multiplies a frame, no
   allocation (one buffer source per breath heard, about once a second); the motion is off with Reduce Motion (S.reduce),
   the breathing is not. */
HH.firstBody16=(()=>{
  const M={on:true,breathY:0,breathP:0,swayX:0,swayZ:0,rushY:0,rushP:0,rush:0,rushes:0,shake:0,stage:'',exert:0,steps:0,applied:0,
    maxBreath:0,maxSway:0,maxShake:0,heard:0,sound:'',err:''};
  // The five breaths in breath_blown.mp3: start and length in seconds (out-breath first, then the in-breath).
  const BREATHS=[[.08,.82],[.9,.83],[1.73,.79],[2.52,.85],[3.37,.88]];
  let buf=null,loading=false,out=null,lastPhase=0,lastBreath=-1,caught=false,holdTill=0;
  let last=0,t=0,still=0,setOff=0,wasLow=false,rushAt=-1e9,rushT=0,lastY=null,climb=0;
  // [G] Weak work tires her sooner (055zzzx: her stamina ceiling falls to 65 when weak): the same run reads as more.
  const WEIGHT={'':1,hungry:1,empty:1.25,weak:1.6};
  function stage(){
    try{const p=HH.lisunaDays?.live?.()?.story?.prep16;return p?.body16&&HH.openBody16?.stage?.(p)||''}catch(_){return ''}
  }
  function her(){
    try{return document.body.classList.contains('lisuna16')&&typeof playerDNA==='function'&&playerDNA().castId==='orig.lisuna'}catch(_){return false}
  }
  function clear(){M.breathY=M.breathP=M.swayX=M.swayZ=M.rushY=M.rushP=M.shake=0}
  function step(){
    const now=performance.now();
    if(now-last<4)return;
    const dt=Math.min(.1,(now-last)/1000);last=now;
    if(!M.on||!her()){clear();lastY=null;return}
    try{
      t+=dt;M.steps++;
      const A=typeof AFTER16!=='undefined'?AFTER16:null;
      try{A?.update?.()}catch(_){}
      const st=stage(),w=(WEIGHT[st]||1)*(HH.waterFood16?.weight?.()||1);M.stage=st;   // thirst weighs on her too (055zzzzu)
      const exert=Math.min(1,(A?.exert||0)*w),e2=exert*exert;M.exert=exert;
      const speed=Math.hypot(P.vx||0,P.vz||0),moving=speed>.6;
      // Setting off after standing more than 4 s opens a short window for the head rush.
      if(moving){if(still>4)setOff=.8;still=0}else still+=dt;
      if(setOff>0)setOff-=dt;
      // Breath: up to about a centimetre and a small nod when fully blown, on AFTER16's breath phase.
      const b=A?Math.sin(A.breath):0;
      M.breathY=.011*e2*b;M.breathP=.007*e2*b;
      // Sway while she stands and gets her breath back: two slow incommensurate rates (about 0.3 and 0.2 Hz).
      const sw=Math.min(1,still/1.2)*exert*(st==='weak'?1.35:1);
      M.swayX=sw*.016*Math.sin(t*1.9+.7*Math.sin(t*.41));M.swayZ=sw*.009*Math.sin(t*1.27+1.3);
      // Head rush: empty or weak, up from a crouch, or setting off at a run after standing a while.
      const lowNow=!!(typeof CB!=='undefined'&&CB.crouch),faint=st==='empty'||st==='weak';
      if(faint&&rushT<=0&&now-rushAt>25000&&(wasLow&&!lowNow||setOff>0&&speed>1.6)){rushAt=now;rushT=1.5;setOff=0;M.rushes++}
      wasLow=lowNow;
      if(rushT>0){
        rushT-=dt;
        const env=Math.sin(Math.PI*Math.max(0,rushT)/1.5)*(st==='weak'?1.3:1);
        M.rushY=-.045*env;M.rushP=-.035*env;M.swayX+=.014*env*Math.sin(t*8.2);
      }else M.rushY=M.rushP=0;
      M.rush=rushT>0?1:0;
      // Shaking legs: weak and climbing, a fine shake in the step.
      const dy=lastY===null?0:P.y-lastY;lastY=P.y;
      climb=Math.max(0,climb*Math.exp(-dt/.6)+(moving&&dy>0&&dy<.5?dy*8:0));
      M.shake=st==='weak'?Math.min(1,climb)*.004*Math.sin(t*41)*Math.sin(t*7.3):0;
      hear(A,exert,now);
      if(Math.abs(M.breathY)>M.maxBreath)M.maxBreath=Math.abs(M.breathY);
      if(Math.abs(M.swayX)>M.maxSway)M.maxSway=Math.abs(M.swayX);
      if(Math.abs(M.shake)>M.maxShake)M.maxShake=Math.abs(M.shake);
    }catch(err){M.err=String(err&&err.stack||err).slice(0,300);clear()}
  }
  // Her breathing, heard: a breath each time AFTER16's breath turns to the out-breath (its phase passes pi).
  function hear(A,exert,now){
    if(!A)return;
    const ph=A.breath,turned=lastPhase<Math.PI&&ph>=Math.PI;lastPhase=ph;
    // Her recorded catch of breath (about 4 s) speaks for itself: hold the breaths while it plays.
    if(A.caught&&!caught)holdTill=now+4500;
    caught=!!A.caught;
    if(exert<.22||document.hidden||typeof S!=='undefined'&&(!S.volume||S.sfx===false))return;
    if(!buf){load();return}
    if(!turned||now<holdTill||typeof AC==='undefined'||!AC||typeof master==='undefined'||!master)return;
    try{
      if(!out){out=AC.createGain();out.connect(master)}
      let k=Math.floor(Math.random()*BREATHS.length);if(k===lastBreath)k=(k+1)%BREATHS.length;lastBreath=k;
      const src=AC.createBufferSource();src.buffer=buf;src.connect(out);
      out.gain.value=.5*Math.min(1,(exert-.2)/.7);
      src.onended=()=>src.disconnect();
      src.start(0,BREATHS[k][0],BREATHS[k][1]);
      M.heard++;
    }catch(err){M.sound=String(err.message||err)}
  }
  function load(){
    if(loading)return;loading=true;
    try{audioInit()}catch(_){}
    if(typeof AC==='undefined'||!AC||typeof fetch!=='function'){loading=false;return}
    fetch('audio/sfx/breath_blown.mp3').then(r=>{if(!r.ok)throw Error(String(r.status));return r.arrayBuffer()})
      .then(b=>AC.decodeAudioData(b)).then(b=>{buf=b;M.sound='ok'}).catch(e=>{M.sound=String(e.message||e)}).finally(()=>{if(!buf)setTimeout(()=>loading=false,10000)});
  }
  // Last in 055zzzb's eyes(): add the body to her first-person lens. x is to her right, z ahead of her.
  function apply(lens,a){
    if(!M.on||!lens||a?.who!=='Lisuna')return;
    step();
    HH.waterFood16?.lens(lens);   // kneeling to drink or dig (055zzzzu): a deliberate move, kept under Reduce Motion
    if(typeof S!=='undefined'&&S.reduce)return;
    const c=Math.cos(lens.yaw),s=Math.sin(lens.yaw),x=M.swayX,z=M.swayZ;
    lens.x+=c*x-s*z;lens.z+=-s*x-c*z;
    lens.y+=M.breathY+M.rushY+M.shake;
    lens.pitch+=M.breathP+M.rushP;
    M.applied++;
  }
  function trace(){return {on:M.on,stage:M.stage,exert:+M.exert.toFixed(3),breathY:+M.breathY.toFixed(4),swayX:+M.swayX.toFixed(4),
    maxBreath:+M.maxBreath.toFixed(4),maxSway:+M.maxSway.toFixed(4),maxShake:+M.maxShake.toFixed(4),rush:M.rush,rushes:M.rushes,shake:+M.shake.toFixed(4),heard:M.heard,sound:M.sound,steps:M.steps,applied:M.applied,err:M.err}}
  function reset(){M.maxBreath=M.maxSway=M.maxShake=0}
  return {M,step,apply,trace,reset};
})();
