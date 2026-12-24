/* ==========================================================================================================================
   055zzzf · Lisuna's act, the cinema layer (HH.lisunaCinema). claude1, 18 Dec 2026.

   What it does
   - Decisions push in: when a scene in her act offers two or more choices, the held scene camera moves slowly in along
     its own line of sight (0.32 m over 7 s, eased), so the frame tightens while the player decides. One-choice scenes
     keep Codex's still frame.
   - Sound from inside Lisuna:
     - The bite ("The peg", told by Oren): the island drops away to a high ring, a heartbeat and her breath for about
       three seconds, then comes back.
     - The true name at the treeline: Dara's lips move for 4.6 s and the island falls silent except for low wind and
       Oswin's breathing. Canon says Lisuna does not hear the name, so the player does not either.
   - Reaction holds: when a line hurts the one who hears it, the camera cuts to them as the reader reaches the line and
     holds there (over the speaker's shoulder, 30° lens, the same side of the line as the two-shot):
     - Dara, after Lisuna says "He asked for you" (or shows her the cloth);
     - Lisuna, when Asha says she filled the jar from that side of the fold this morning;
     - Lisuna, when Ralena says "I will move her name".
   - Hands: offering the arm at the bite is a hold (A, Enter or a long press, 1.25 s), not a click. `prepHold`, `held` and
     `fill` serve 055zzzc's attack scene.
   - The rope walk rumbles the pad as the rope tightens (the game's own rumble, behind the Haptics setting).

   Why
   - Jessie, 18 Dec 2026: "figure out how to use that research to really connect to our story ... how do the capture the
     raw emotion of the story using cinematic elements and story telling".
   - Then: "Build as you play and research, do all at once" and "Test with controller".

   Research: docs/CINEMATIC-EMOTION.md, which covers:
   - Murch's rule of six (emotion first);
   - Saving Private Ryan's subjective sound;
   - Brothers' hands;
   - RDR2's performance-led camera;
   - God of War's unbroken take, used only for the hardest beats.

   Frame rules
   - The push and the hold reuse one camera object each; a hold's shot is searched once, when it starts.
   - Sounds are made once at the beat, on the existing AudioContext.
   - The rope walk's own step calls the rumble, which fires at most three times a second.
   - Nothing is allocated per frame.
   ========================================================================================================================== */
HH.lisunaCinema=(()=>{
  const api={pushes:0,heard:[],holds:0,rumbles:0,cuts:[],err:null,/* read by the shot director, 055zzzzzc */get holding(){return holding()},get hold(){return sc&&sc.hold||null},get ducked(){return duckUntil>0&&performance.now()<duckUntil+1200}};
  const PUSH=.32,PUSH_T=7;
  const OUT={x:0,y:0,z:0,yaw:0,pitch:0,fov:undefined};
  let sc=null,wrapEl=null,rumbleT=0,duckUntil=0;
  // ---------- scenes ----------
  function onScene(title,voice,duration,mood){
    wrapEl=document.getElementById('lisunaNight');
    const me=sc={title,voice,mood,t0:performance.now(),decide:null};
    // 055zzz6 builds the choices right after this call: count them once it has.
    queueMicrotask(()=>{
      if(sc!==me||!wrapEl)return;
      const nav=wrapEl.querySelector('nav');me.decide=!!nav&&nav.children.length>1;if(me.decide)api.pushes++;
      me.hold=holdFor(title,wrapEl.querySelector('p')?.textContent||'');
    });
    if(title==='The peg'&&voice==='Oren')inner('bite');
    if(title==='The treeline'&&voice==='Dara'){inner('name');return Math.max(duration||0,4.6)}
    return duration;
  }
  const begin=HH.islandNight.begin;
  HH.islandNight.begin=function(){
    const isl=begin.apply(this,arguments);
    try{
      const scene=isl.scene;
      isl.scene=function(name,voice,duration,mood,does){
        try{duration=onScene(name,voice,duration,mood)}catch(e){api.err=e.message}
        return scene.call(this,name,voice,duration,mood,does);
      };
      // 055zzz6 lowers its score when the mix is quiet; inside Lisuna's head the score goes down too.
      const mix=isl.mix,q=Object.getOwnPropertyDescriptor(mix,'quiet');
      if(q?.get&&q.configurable)Object.defineProperty(mix,'quiet',{get(){return api.ducked||q.get.call(mix)},configurable:true});
      const close=isl.close;
      isl.close=function(){sc=null;wrapEl=null;restore(0);return close.apply(this,arguments)};
    }catch(e){api.err=e.message}
    return isl;
  };
  // ---------- reaction holds ----------
  // Murch: emotion first. When a line hurts the listener, hold on the listener, not the speaker
  // (docs/CINEMATIC-EMOTION.md §3.1). `on` is who we hold on, `by` whose shoulder frames them; `start` cuts as the scene
  // opens (the line was the choice just made), otherwise the cut comes as the reader reaches the line.
  const HOLDS=[
    {title:'The ferry knot',re:/Did you see him say it|reaches for her own wrist/,on:'Dara Wren',by:'Lisuna',start:true},
    {title:'The long way',re:/I filled this jar from that side/,on:'Lisuna',by:'Asha Wren'},
    {title:'The third morning',re:/I will move her name/,on:'Lisuna',by:'Mira Vale'}
  ];
  const READ=16;   // characters a second: a steady reading pace, so the cut lands on the line, not before it
  const HOLD={x:0,y:0,z:0,yaw:0,pitch:0,fov:30},HB={x:0,y:0,z:0,yaw:0,pitch:0,fov:30};
  function holdFor(title,text){
    for(const r of HOLDS){
      if(r.title!==title)continue;
      const m=text.search(r.re);if(m<0)continue;
      return {rule:r,at:r.start?.45:Math.max(.8,Math.min(9,m/READ)),shot:null,tries:0};
    }
    return null;
  }
  function eye(a){
    let H=1.62;
    try{H=bodyDims(a.dna,a.age).H*(typeof HSC==='number'?HSC:1)}catch(_){}
    return a.y+H*(a.pose==='kneel'?.6:.93);
  }
  function castOf(who){const c=typeof C117!=='undefined'&&C117.cast;if(c)for(let i=0;i<c.length;i++)if(c[i].who===who)return c[i];return null}
  // Searched once: over the speaker's shoulder onto the listener, then a clean single of the listener, each on the same
  // side of the line as the two-shot (the 180-degree rule), at two distances. Nothing found keeps the two-shot.
  function holdShot(hd,base){
    const L=castOf(hd.rule.on),Sp=castOf(hd.rule.by);
    if(!L||!Sp)return false;
    const fx=L.x-Sp.x,fz=L.z-Sp.z,d=Math.hypot(fx,fz);if(d<.4)return true;
    const ux=fx/d,uz=fz/d,el=eye(L),es=eye(Sp);
    // Which side of the line from speaker to listener the scene's own camera stands on.
    const side=((base.x-Sp.x)*uz-(base.z-Sp.z)*ux)>=0?1:-1,rx=uz*side,rz=-ux*side;
    const near=Math.max(0,1.6-d);
    const tries=[
      [Sp.x-ux*(.62+near*1.3)+rx*(.5+near*.2),es+.02+near*.15,Sp.z-uz*(.62+near*1.3)+rz*(.5+near*.2),26+near*12,.3-near*.12],
      [Sp.x-ux*(.9+near*1.3)+rx*(.62+near*.2),es+.06+near*.15,Sp.z-uz*(.9+near*1.3)+rz*(.62+near*.2),28+near*12,.28-near*.12],
      [L.x-ux*Math.max(1.3,Math.min(1.9,d*.85))+rx*.34,el-.02,L.z-uz*Math.max(1.3,Math.min(1.9,d*.85))+rz*.34,27,.16]
    ];
    for(const [x,y,z,fov,lift] of tries){
      const tx=L.x,ty=el-lift,tz=L.z;
      if(y-c117Gy(x,z)<.5)continue;
      let ok=lawLOS(x,y,z,tx,el,tz);
      for(let t=.12;ok&&t<=1;t+=.11)if(cameraBlocked63(tx+(x-tx)*t,ty+(y-ty)*t,tz+(z-tz)*t))ok=false;
      if(!ok)continue;
      const vx=tx-x,vy=ty-y,vz=tz-z;
      HOLD.x=x;HOLD.y=y;HOLD.z=z;HOLD.yaw=Math.atan2(-vx,-vz);HOLD.pitch=Math.atan2(vy,Math.hypot(vx,vz));HOLD.fov=fov;
      hd.shot=HOLD;api.cuts.push(sc.title+' → '+hd.rule.on);if(api.cuts.length>12)api.cuts.shift();
      return true;
    }
    return true;
  }
  function holding(){
    const hd=sc?.hold;
    return !!(hd&&hd.shot&&wrapEl&&!wrapEl.hidden&&(performance.now()-sc.t0)/1000>=hd.at);
  }
  const fovOld=camFovY;
  camFovY=function(asp){
    if(holding()&&HH.islandNight.active)return (asp<1?HOLD.fov+12:HOLD.fov)*Math.PI/180;
    return fovOld.apply(this,arguments);
  };
  // ---------- the push ----------
  const cam=cinematicFrame69;
  cinematicFrame69=function(){
    const c=cam.apply(this,arguments);
    if(!c||!sc||!wrapEl||wrapEl.hidden||!HH.islandNight.active)return c;
    const hd=sc.hold;
    if(hd&&(performance.now()-sc.t0)/1000>=hd.at){
      // The cast is staged earlier in this same frame; try for a few frames if it is not there yet.
      if(!hd.shot&&hd.tries<45){hd.tries++;try{if(holdShot(hd,c))hd.tries=99}catch(e){api.err=e.message;hd.tries=99}}
      if(hd.shot){
        HB.x=HOLD.x;HB.y=HOLD.y;HB.z=HOLD.z;HB.yaw=HOLD.yaw;HB.pitch=HOLD.pitch;HB.fov=HOLD.fov;
        // A held camera still breathes a little, unless Reduce motion is on.
        if(!S.reduce){const n=performance.now()/1000;HB.x+=Math.sin(n*.9)*.01;HB.y+=Math.sin(n*1.3+1)*.007;HB.z+=Math.cos(n*.7)*.009}
        return HB;
      }
    }
    if(!sc.decide)return c;
    const d=pushNow(),cp=Math.cos(c.pitch);
    OUT.x=c.x-Math.sin(c.yaw)*cp*d;OUT.y=c.y+Math.sin(c.pitch)*d;OUT.z=c.z-Math.cos(c.yaw)*cp*d;
    OUT.yaw=c.yaw;OUT.pitch=c.pitch;OUT.fov=c.fov;
    return OUT;
  };
  function pushNow(){if(!sc||!sc.decide)return 0;const t=Math.min(1,(performance.now()-sc.t0)/1000/PUSH_T);return PUSH*t*t*(3-2*t)}
  // ---------- sound from inside ----------
  let innerG=null;
  function out(){
    if(typeof AC==='undefined'||!AC)return null;
    if(!innerG){innerG=AC.createGain();innerG.connect(AC.destination)}
    innerG.gain.value=Math.max(0,(S.volume??1)*.7);
    return innerG;
  }
  function tone(f,f2,v,d,dl,vib){
    const g0=out();if(!g0)return;
    const t=AC.currentTime+(dl||0),o=AC.createOscillator(),g=AC.createGain();
    o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);
    if(vib){const l=AC.createOscillator(),lg=AC.createGain();l.frequency.value=vib;lg.gain.value=f*.004;l.connect(lg);lg.connect(o.frequency);l.start(t);l.stop(t+d+.05)}
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+Math.min(.25,d*.2));g.gain.exponentialRampToValueAtTime(.0001,t+d);
    o.connect(g);g.connect(g0);o.start(t);o.stop(t+d+.05);
  }
  function hush(type,f,q,v,a,d,dl){
    const g0=out();if(!g0||typeof noiseBuffer==='undefined'||!noiseBuffer)return;
    const t=AC.currentTime+(dl||0),s=AC.createBufferSource(),fl=AC.createBiquadFilter(),g=AC.createGain();
    s.buffer=noiseBuffer;s.loop=true;fl.type=type;fl.frequency.value=f;fl.Q.value=q;
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+d);
    s.connect(fl);fl.connect(g);g.connect(g0);s.start(t);s.stop(t+d+.05);
  }
  function duck(level,hold,back){
    duckUntil=performance.now()+hold*1000;
    if(typeof AC!=='undefined'&&AC&&typeof master!=='undefined'&&master){
      const now=AC.currentTime,v=(S.volume??1)*.7;
      master.gain.cancelScheduledValues(now);master.gain.setTargetAtTime(v*level,now,.05);
      master.gain.setTargetAtTime(v,now+hold,back/3);
    }
  }
  function restore(){
    duckUntil=0;
    if(typeof AC!=='undefined'&&AC&&typeof master!=='undefined'&&master){const now=AC.currentTime;master.gain.cancelScheduledValues(now);master.gain.setTargetAtTime((S.volume??1)*.7,now,.1)}
  }
  function inner(kind){
    api.heard.push(kind);
    try{
      if(kind==='bite'){
        // A shell-shock ring, her heart, and her breath; the goats come back first, muffled, then everything.
        duck(.08,2.8,1.2);
        tone(3900,3650,.03,3.2,0,5);
        for(let i=0;i<4;i++){tone(62,40,.42,.17,.15+i*.72);tone(56,38,.3,.15,.45+i*.72)}
        hush('bandpass',720,1.3,.09,.32,1.1,.5);hush('bandpass',640,1.3,.07,.4,1.2,1.9);
      }else if(kind==='name'){
        // Everything falls away while Dara says it: low wind and his breathing, nothing else.
        duck(.04,4.6,2.2);
        hush('lowpass',380,.6,.05,1.2,5.4,0);
        hush('bandpass',520,1.1,.06,.6,1.5,.4);hush('bandpass',480,1.1,.05,.7,1.6,2.4);
      }
    }catch(e){api.err=e.message}
  }
  // ---------- hold to commit ----------
  const keys={Enter:false,Space:false};
  let pointerHeld=false,holdBtn=null;
  addEventListener('keydown',e=>{if(e.code in keys)keys[e.code]=true},true);
  addEventListener('keyup',e=>{if(e.code in keys)keys[e.code]=false},true);
  addEventListener('blur',()=>{keys.Enter=keys.Space=false;pointerHeld=false});
  function prepHold(label){
    holdBtn=null;
    const nav=document.querySelector('#lisunaNight nav');if(!nav)return null;
    for(const b of nav.children)if(b.textContent.startsWith(label)){holdBtn=b;break}
    if(!holdBtn)return null;
    const b=holdBtn,own=b.onclick;let skip=false;
    b.classList.add('hold16');b.dataset.hint='Hold A';b.style.setProperty('--hold','0');
    // A long press on the screen: start on the press, ignore the click that follows the release.
    b.onclick=e=>{if(skip){skip=false;e.stopPropagation();return}own?.(e)};
    b.addEventListener('pointerdown',e=>{pointerHeld=true;skip=true;own?.({stopPropagation(){}})});
    for(const t of ['pointerup','pointercancel','pointerleave'])b.addEventListener(t,()=>{pointerHeld=false});
    api.holds++;
    return b;
  }
  function held(){
    let a=false;
    try{const g=typeof padGet==='function'?padGet():null;a=!!g?.buttons?.[0]?.pressed}catch(_){}
    return a||keys.Enter||keys.Space||pointerHeld;
  }
  let lastFill=-1;
  function fill(k){
    if(!holdBtn)return;k=Math.max(0,Math.min(1,k));
    if(Math.abs(k-lastFill)<.02&&k!==0&&k!==1)return;lastFill=k;
    holdBtn.style.setProperty('--hold',k.toFixed(2));
  }
  // ---------- the rope in the hands ----------
  // Called from the rope walk's own step (055zzzc) with the rope's tension: past 0.55 the pad rumbles, at most three
  // times a second, harder as it tightens. The game's rumble respects the Haptics setting's pad check; this one too.
  function rope(t,dt){
    rumbleT-=dt||0;
    if(t<=.55||rumbleT>0||S.haptics===false||typeof PAD==='undefined'||!PAD.on||typeof rumble!=='function')return;
    rumbleT=.34;api.rumbles++;try{rumble(Math.min(1,(t-.4)*.9),Math.min(1,t*.8),130)}catch(_){}
  }
  const css=document.createElement('style');
  css.textContent='#lisunaNight button.hold16{background-image:linear-gradient(90deg,#8a5a3c calc(var(--hold,0)*100%),transparent 0)}'+
    '#lisunaNight button.hold16::after{content:"  · " attr(data-hint);font:600 11px system-ui;letter-spacing:.12em;text-transform:uppercase;color:#deb886}';
  document.head.appendChild(css);
  Object.assign(api,{inner,prepHold,held,fill,restore,rope,
    debug:()=>({scene:sc&&{title:sc.title,voice:sc.voice,decide:sc.decide,hold:sc.hold&&{on:sc.hold.rule.on,at:+sc.hold.at.toFixed(2),shot:!!sc.hold.shot,fov:sc.hold.shot?HOLD.fov:null,holding:holding()}},cuts:api.cuts.slice(),push:+pushNow().toFixed(3),pushes:api.pushes,inner:api.heard.slice(),holds:api.holds,rumbles:api.rumbles,ducked:api.ducked,err:api.err})});
  return api;
})();
