/* =====================================================================================================================
   055zzzzv BITENIGHT16 (HH.biteNight16): the second night, after the bite at the peg.
   What (Jessie's approved item 7, 22 Dec: "Night: a broken-sleep dream after the bite, and Ralena humming at the
   hearth"):
     - The night after Oswin bites (Lisuna's arm, or Asha's while Lisuna had her by the cloak), Lisuna's sleep breaks.
       The bite comes back as a dream, in the dream look her kill memories already have (055zzzzn KILLMEM16): the edges
       close in, the colour drains, the world is muffled and one sound gets past it. It comes in pieces with hard cuts:
       Oswin over Asha at the gap in the wall, Asha's jar in the thorns, his head turning to her, then the worst second
       (the teeth closing) again, slower each time. Through her eyes; over her shoulder for the worst second so the arm
       reads; from outside when she is further gone (bands 2-3, KILLMEM16's rule).
     - She wakes in the dark. At home, Ralena (villager "Mira Vale") is at the hearth with her back to her, feeding the
       embers and humming (game/audio/voice/ralena-ptsd/14-ralena-hearth-hum.mp3 and -b, Jessie's takes of her at 50). The sound and the colour of the world come
       back with the hum, and Lisuna sleeps again: the broken night costs focus 12. Away from home nobody is awake and
       there is no fire: she sits up until first light and it costs focus 25 (KILLMEM16's own scale, by band).
     - One dream a night: that night the bite comes instead of a kill. KILLMEM16 dreams the kill on a later night.
   Why: [S] about a third of trauma survivors report nightmares in the first 24 hours after the event, and many
     posttraumatic nightmares replay the event closely; [S] a mother's voice alone lowered a stressed daughter's
     cortisol as much as being held. Sources, inferences and gaps: docs/BITE-NIGHT.md.
   Hooks: wraps HH.killMemory16.night (Plans, "Sleep until morning", 055zzzp) and .morning (the step at first light,
     055zzzc quiet()); the dream look is HH.killMemory16.look; the fold's places and Oswin come from
     HH.lisunaDays.live(); the scene titles Asleep and Awake keep the score silent (055zzzzj).
   Save (optional; old saves load): story.bite16 = {who, home, cost}, written when she wakes.
   Frame rules: nothing new per frame in the dream (scratch objects, matrices made once); the hum and the fire are two
     buffers decoded once; nothing runs outside her act.
   ===================================================================================================================== */
HH.biteNight16=(()=>{
  const B={on:true,dreams:0,woke:'',cost:0,home:-1,who:'',piece:'',view:'',seg:-1,segs:0,band:-1,screams:0,hums:0,
    lifted:0,phase:'',err:''};
  // Ralena at 50 humming at the hearth: Jessie's two takes (23 Dec), one after the other. Her young hum from the memory
  // (08, about 32), three times over, stays as the fallback if they cannot load. The takes are about 4 dB louder than 08.
  const HUM='audio/voice/ralena-ptsd/08-ralena-hum.mp3',FIRE='audio/amb/fire.mp3';
  const HUMS=['audio/voice/ralena-ptsd/14-ralena-hearth-hum.mp3','audio/voice/ralena-ptsd/14-ralena-hearth-hum-b.mp3'];
  // The sound she made at the bite (055zzzc bitten(): scream_agony for her arm, scream_terror for Asha's), past the muffle.
  const SCREAM={lisuna:'audio/voice/lisuna/lisuna_scream_agony_01.mp3',asha:'audio/voice/lisuna/lisuna_scream_terror_01.mp3'};
  const NIGHT=.8667,DUSK=.642,EYE=1.39,HOME=12,HUM_GAP=1.4;   // NIGHT: 02:00 on the act's clock (phaseOf, 001)
  const DRAIN=[.25,.2,.12,1],EDGE=[.55,.5,.4,.25],HOME_COST=[12,8,4,4],AWAY_COST=[25,15,8,8];
  const EMBER=[1,.36,.11],EMBERS={add:true,tint:EMBER,a:.6},K1={k:1},K7={k:.7};
  const WOKE={
    lisuna:'I wake with my arm held tight against my chest. The cloth is wet through.',
    asha:'I wake with my hand shut on nothing. I had her cloak. I had it.'
  };
  const HEARTH='\n\nMother is at the hearth with her back to me, feeding the embers one stick at a time. She is humming '+
    'the song from when I was small, the one with no words. She doesn’t turn round. She doesn’t stop.';
  const ALONE='\n\nThere is no fire here and nobody awake. I stay kneeling in the dark with my arms held in until the sky '+
    'goes grey.';
  const look=()=>HH.killMemory16?.look||null;
  // Oswin straightening off Asha to look at her (on the shared rig, like 055zzzc's poses): bite16, rising with k.
  C117_POSE.face16=(A,D,k,t)=>{C117_POSE.bite16(A,D,k,t);A.T1[0]+=.5*k;A.H1[0]=.25-.32*k+.03*Math.sin(t*9)};
  const ease=x=>x*x*(3-2*x);
  // Scratch: her spot, him, Asha, the jar, the worst second's two places, the lens.
  const H={x:0,y:0,z:0},O={x:0,y:0,z:0},A={x:0,y:0,z:0},J={x:0,y:0,z:0},Q={x:0,y:0,z:0},A2={x:0,y:0,z:0},
    T={x:0,y:0,z:0},EYEP={x:0,y:0,z:0},LOOK={x:0,y:0,z:0},OUT={x:0,y:0,z:0},R={x:0,y:0,z:0,yaw:0},E={x:0,y:0,z:0};
  let cur=null;

  // ---------- sound: the hum and the fire, faded together when she lies down ----------
  const bufs={},loading={};
  function load(url){
    if(bufs[url]||loading[url]||typeof AC==='undefined'||!AC||typeof fetch!=='function')return;
    loading[url]=1;
    fetch(url).then(r=>r.arrayBuffer()).then(b=>AC.decodeAudioData(b)).then(b=>{bufs[url]=b}).catch(()=>{loading[url]=0});
  }
  function voice(url,vol,times,gap,loop){
    try{
      const b=bufs[url];if(!b||!S.volume||typeof AC==='undefined'||!AC||AC.state==='closed'||typeof master==='undefined'||!master)return null;
      const g=AC.createGain();g.gain.value=S.volume*vol;g.connect(master);
      const out={g,srcs:[]},t0=AC.currentTime+.05;
      for(let i=0;i<times;i++){const s=AC.createBufferSource();s.buffer=b;s.loop=!!loop;s.connect(g);s.start(t0+i*(b.duration+gap));out.srcs.push(s)}
      return out;
    }catch(_){return null}
  }
  // Her hum: the takes in turn, with a breath between them.
  function hum(vol,gap){
    try{
      const list=HUMS.map(u=>bufs[u]).filter(Boolean);
      if(!list.length)return voice(HUM,vol,3,gap);
      if(!S.volume||typeof AC==='undefined'||!AC||AC.state==='closed'||typeof master==='undefined'||!master)return null;
      const g=AC.createGain();g.gain.value=S.volume*vol*.62;g.connect(master);
      const out={g,srcs:[],takes:list.length};let t=AC.currentTime+.05;
      for(const b of list){const s=AC.createBufferSource();s.buffer=b;s.connect(g);s.start(t);out.srcs.push(s);t+=b.duration+gap}
      return out;
    }catch(_){return null}
  }
  function fade(o,sec){
    if(!o)return;
    try{o.g.gain.setTargetAtTime(0,AC.currentTime,Math.max(.05,sec/3))}catch(_){}
    setTimeout(()=>{for(const s of o.srcs)try{s.stop()}catch(_){}try{o.g.disconnect()}catch(_){}},sec*1000+250);
  }

  // ---------- when ----------
  const bitten=sto=>sto?.asha==='lisuna'||sto?.asha==='asha';
  // The second night only: Plans in the free night (night16), or the night before the step at first light.
  function due(ctx,path){
    if(!B.on||cur)return false;
    const sto=ctx?.story;if(!bitten(sto)||sto.bite16)return false;
    if(path==='plans'&&sto.prep16?.leg!=='night16')return false;
    if(!ctx.island?.setStage||!ctx.onFrame||!ctx.scene||!look())return false;
    const lv=HH.lisunaDays?.live?.();return !!(lv?.L?.gate&&lv.L.start&&lv.L.fold&&lv.L.post&&lv.oswin);
  }

  // ---------- the dream ----------
  function begin(ctx,p,back,path){
    const sto=ctx.story,lv=HH.lisunaDays.live(),L=lv.L,K=look(),M16=HH.killMemory16;
    const who=sto.asha,band=Math.max(0,Math.min(3,M16.bandOf?M16.bandOf(K.stage()):0));
    const home=path==='home'||Math.hypot(P.x-L.start.x,P.z-L.start.z)<HOME;
    // The gap in the fold's wall at dusk, as the scene had it (055zzzc attack() and fold(h,'attack')): Asha 1.6 m out
    // past the gate, Oswin 0.6 m out and facing her, Lisuna 1.18 m to the side of the gate.
    const f=L.face,u=Math.sin(f),v=Math.cos(f),g=L.gate,gy=c117Gy(g.x,g.z),sx=Math.cos(f),sz=-Math.sin(f);
    H.x=g.x+sx*1.18;H.z=g.z+sz*1.18;H.y=c117Gy(H.x,H.z);
    O.x=g.x+u*.6;O.z=g.z+v*.6;O.y=gy;
    A.x=g.x+u*1.6;A.z=g.z+v*1.6;A.y=gy;
    J.x=g.x+Math.sin(f+.6)*2.2;J.z=g.z+Math.cos(f+.6)*2.2;J.y=c117Gy(J.x,J.z);
    // The worst second. Her arm: she is between them, facing him, Asha down behind her. Asha's arm: Asha a step nearer
    // him with her arm out, Lisuna at her shoulder with a hand in her cloak.
    if(who==='lisuna'){Q.x=O.x+u*.82;Q.z=O.z+v*.82;A2.x=O.x+u*1.75+sx*.3;A2.z=O.z+v*1.75+sz*.3;T.x=O.x+u*.42;T.z=O.z+v*.42}
    else{A2.x=O.x+u*.95;A2.z=O.z+v*.95;Q.x=A2.x+sx*.48+u*.32;Q.z=A2.z+sz*.48+v*.32;T.x=O.x+u*.45;T.z=O.z+v*.45}
    Q.y=c117Gy(Q.x,Q.z);A2.y=gy;T.y=gy+1.0;
    // From outside (bands 2-3): off to her side of the line and up, the way KILLMEM16 frames it.
    const mx=(H.x+A.x)/2,mz=(H.z+A.z)/2;
    OUT.x=mx+sx*3.6-u*1.1;OUT.z=mz+sz*3.6-v*1.1;OUT.y=Math.max(gy+(band===2?3.4:2.4),c117Gy(OUT.x,OUT.z)+1.8);
    const F=L.fold,pq=L.post;
    const ms={ring:c117TRS(F.x,c117Gy(F.x,F.z),F.z,f,0,0,1),post:c117TRS(pq.x,c117Gy(pq.x,pq.z),pq.z,f,0,0,1),jar:c117TRS(J.x,J.y,J.z,1.4,1.57,0,1)};
    const osw={who:'Oswin Reed',dna:lv.oswin,age:47,x:O.x,y:O.y,z:O.z,yaw:f+Math.PI,pose:'bite16',k:0,pale:{uid:lv.oswin.uid,k:['tilt']}};
    // Anyone standing at the fold tonight is not in the dream; it draws its own three.
    const hid=[];for(const e of ents)if(e&&e!==P&&Math.abs(e.x-g.x)<9&&Math.abs(e.z-g.z)<9)hid.push(e);
    const reps=[3,2,1,1][band],segs=[{id:'gap',len:2.4,push:0},{id:'jar',len:1,push:0},{id:'turn',len:1.7,push:0}];
    for(let r=0;r<reps;r++)segs.push({id:'worst',len:1.25*(1+r*.35),push:r+1});   // longer each time: slower
    // His yaw toward her, by the short way round, for the turn.
    const y0=f+Math.PI,yawH=c117Yaw(H.x-O.x,H.z-O.z),dy=((yawH-y0)%(2*Math.PI)+3*Math.PI)%(2*Math.PI)-Math.PI;
    cur={ctx,p,back,path,sto,L,who,band,home,f,u,v,sx,sz,ms,osw,hid,segs,dy,si:0,t:0,end:-1,phase:'dream',screamed:false,
      hid2:[],fireM:null,hum:null,fire:null,humT:0,left:false};
    K.load(SCREAM[who]);K.load(K.CRY.wake);load(HUM);for(const u of HUMS)load(u);load(FIRE);
    document.body.classList.add('mem16on');
    ctx.island.setStage(draw,DUSK);
    ctx.scene('Asleep','Lisuna','','fear',[]);
    K.edges(1,0);setTimeout(()=>{if(cur?.phase==='dream')K.edges(EDGE[band],500)},60);
    K.drain(DRAIN[band],true);K.muffle(band<3);
    Object.assign(B,{who,band,home:home?1:0,segs:segs.length,seg:0,piece:'gap',phase:'dream',screams:0,lifted:0,view:'',err:''});
    ctx.onFrame(frame);
    return true;
  }
  function cut(c){
    if(S.reduce)return;   // Reduce Motion: no flash to black between the pieces
    const K=look();K.edges(1,0);setTimeout(()=>{if(cur===c&&c.phase==='dream')K.edges(EDGE[c.band],180)},110);
  }
  function frame(dt){
    const c=cur;if(!c||c.phase!=='dream')return;
    dt=Math.min(dt||0,.1);
    if(c.end>=0){if((c.end+=dt)>.55)wake(c);return}
    const s=c.segs[c.si];c.t+=dt;
    if(s.id==='worst'&&!c.screamed){c.screamed=true;if(look().sound(SCREAM[c.who],1,true))B.screams++}
    if(c.t>=s.len){
      if(++c.si<c.segs.length){c.t=0;B.seg=c.si;B.piece=c.segs[c.si].id;cut(c)}
      else{c.end=0;look().edges(1,450)}
    }
  }
  function draw(h){
    const c=cur;if(!c)return NIGHT;
    try{return c.phase==='wake'?(c.home?hearth(h,c):alone(h,c)):dream(h,c)}
    catch(err){B.err=String(err&&err.message||err);return c.phase==='wake'?NIGHT:DUSK}
  }
  function dream(h,c){
    const K=look(),s=c.segs[c.si],k=Math.min(1,c.t/s.len),t=c117Now(),u=c.u,v=c.v,f=c.f,o=c.osw;
    for(let i=0;i<c.hid.length;i++)C117.hid.push(c.hid[i]);
    K.drain(DRAIN[c.band],true);   // anything that resets the canvas filter is overruled while she dreams
    c117Put('stoneRing16',c.ms.ring);c117Put('post16',c.ms.post);c117Put('workJug19',c.ms.jar);
    const outside=c.band>=2;let view=outside?'outside':'eyes';
    if(s.id!=='worst'){
      // Worrying at Asha's arm (the scene's own lunge), then turning to her.
      const lunge=s.id==='turn'?0:Math.sin(t*3.3)*.5+Math.sin(t*7.1)*.18,turn=s.id==='turn'?ease(k):0;
      o.x=O.x+u*.09*lunge;o.z=O.z+v*.09*lunge;o.y=O.y;o.yaw=f+Math.PI+c.dy*turn;o.pose=s.id==='turn'?'face16':'bite16';o.k=turn;
      C117.cast.push(o);
      c117Cast('Asha Wren',A.x+u*.06*lunge,A.y,A.z+v*.06*lunge,f,'clutch16');
      if(outside)c117Cast('Lisuna',H.x,H.y,H.z,c117Yaw(A.x-H.x,A.z-H.z),'watch');
      const ey=H.y+EYE;
      if(s.id==='gap'){
        // Running in: a few steps toward them.
        const mx=(O.x+A.x)/2,mz=(O.z+A.z)/2,dx=mx-H.x,dz=mz-H.z,dl=Math.hypot(dx,dz)||1,run=.3*k;
        EYEP.x=H.x+dx/dl*run;EYEP.y=ey;EYEP.z=H.z+dz/dl*run;LOOK.x=mx;LOOK.y=O.y+.75;LOOK.z=mz;
      }else if(s.id==='jar'){EYEP.x=H.x;EYEP.y=ey;EYEP.z=H.z;LOOK.x=J.x;LOOK.y=J.y+.12;LOOK.z=J.z}
      else{
        // His face, and her look pulled onto it.
        const fy=O.y+1.02,pk=.42*ease(k);
        EYEP.x=H.x+(O.x-H.x)*pk;EYEP.y=ey+(fy-ey)*pk*.5;EYEP.z=H.z+(O.z-H.z)*pk;LOOK.x=O.x;LOOK.y=fy;LOOK.z=O.z;
      }
    }else{
      // The worst second: the last lunge onto the arm, then held, worrying at it.
      const bite=ease(Math.min(1,k/.4)),jit=S.reduce?0:Math.sin(t*11)*.015;
      o.x=O.x-u*(.18*(1-bite)-jit);o.z=O.z-v*(.18*(1-bite)-jit);o.y=O.y;o.yaw=f+Math.PI;o.pose='bite16';o.k=0;
      C117.cast.push(o);
      if(c.who==='lisuna'){
        c117Cast('Lisuna',Q.x,Q.y,Q.z,f,'reach',K1);
        c117Cast('Asha Wren',A2.x,A2.y,A2.z,f,'kneel');
      }else{
        c117Cast('Asha Wren',A2.x,A2.y,A2.z,f,'reach',K1);
        c117Cast('Lisuna',Q.x,Q.y,Q.z,c117Yaw(T.x-Q.x,T.z-Q.z),'reach',K7);
      }
      // Over her shoulder, nearer each time.
      let dx=Q.x-T.x,dz=Q.z-T.z;const dl=Math.hypot(dx,dz)||1;dx/=dl;dz/=dl;
      const push=Math.min(.45,.13*s.push);
      // Behind and to her right (her reaching arm is the right one), low enough to see under her hair.
      const cx=Q.x+dx*.3+dz*.72,cz=Q.z+dz*.3-dx*.72,cy=Q.y+1.35;
      EYEP.x=cx+(T.x-cx)*push;EYEP.y=cy+(T.y-cy)*push;EYEP.z=cz+(T.z-cz)*push;
      LOOK.x=T.x;LOOK.y=T.y;LOOK.z=T.z;
      if(!outside)view='shoulder';
    }
    if(outside){
      LOOK.x=s.id==='worst'?T.x:(H.x+A.x)/2;LOOK.y=(s.id==='worst'?T.y:A.y+.6);LOOK.z=s.id==='worst'?T.z:(H.z+A.z)/2;
      h.camera(OUT.x,OUT.y,OUT.z,LOOK);
    }else{
      const sh=S.reduce?0:(c.band===0?.014:.007)*(s.push?1.6:1);
      h.camera(EYEP.x+Math.sin(t*17)*sh,EYEP.y+Math.sin(t*13.3)*sh,EYEP.z+Math.cos(t*15.1)*sh,LOOK);
    }
    B.view=view;
    return DUSK;
  }

  // ---------- awake ----------
  function wake(c){
    const K=look(),sto=c.sto;c.phase='wake';B.phase='wake';
    const cost=(c.home?HOME_COST:AWAY_COST)[c.band];
    if(c.p)c.p.focus=Math.max(0,(c.p.focus??100)-cost);
    sto.bite16={who:c.who,home:c.home?1:0,cost};
    B.cost=cost;B.dreams++;
    if(c.band===0)K.sound(K.CRY.wake,.55,false);
    if(c.home){
      // Home is the family's hearth from the birthday supper (055zzzk): the same flat clearing by the house (checked
      // open for two metres round, so a low lens is safe) and the fire where the supper's fire was. Lisuna lies where
      // she sat; the lens is her eyes from the mat. Ralena kneels between her and the embers, facing them: her back to
      // Lisuna, lit round the edges. (A lens at the door stone sat among the wall stones.)
      const cl=HH.birthday16?.clearing?.(c.ctx.island.site?.start||c.L.start)||c.L.start;
      E.x=cl.x-1.57;E.z=cl.z-.99;E.y=c117Gy(E.x,E.z);
      EYEP.x=cl.x+.05;EYEP.z=cl.z+1.04;EYEP.y=c117Gy(EYEP.x,EYEP.z)+.38;
      let dx=EYEP.x-E.x,dz=EYEP.z-E.z;const dl=Math.hypot(dx,dz)||1;dx/=dl;dz/=dl;
      R.x=E.x+dx*.55;R.z=E.z+dz*.55;R.y=c117Gy(R.x,R.z);R.yaw=c117Yaw(E.x-R.x,E.z-R.z);
      LOOK.x=R.x;LOOK.y=R.y+.62;LOOK.z=R.z;
      c.fireM=c117TRS(E.x,E.y,E.z,0,0,0,.15);
      /* since the houses have real rooms (055zzzzzzh) she wakes in her own bed: the lens is her eyes from the mat, her mother between her and the hearth */
      const h=HH.rooms16&&HH.closet16?.place?.().h,ps=h?roomProps82(h):[],fire=ps.find(p=>p.tid==='hearth');c.room=null;
      if(fire){let bed=null,m=-9;for(const p of ps){if(p.tid!=='bed')continue;const d=Math.hypot(p.cx-fire.cx,p.cz-fire.cz),dr=Math.hypot(p.cx-h.x-MID81-.5,p.cz-h.z-MID81-.5-RL82),v=Math.min(dr,3)*.4-Math.abs(d-2.1);if(v>m){m=v;bed=p}}
        if(bed){const y=h.y+1,l=Math.hypot(bed.cx-fire.cx,bed.cz-fire.cz)||1,ux=(bed.cx-fire.cx)/l,uz=(bed.cz-fire.cz)/l;c.room=h;E.x=fire.cx;E.z=fire.cz;E.y=y;EYEP.x=bed.cx+ux*.12-uz*.28;EYEP.z=bed.cz+uz*.12+ux*.28;EYEP.y=y+.62;R.x=E.x+ux*.74;R.z=E.z+uz*.74;R.y=y;R.yaw=c117Yaw(-ux,-uz);LOOK.x=R.x-uz*.05;LOOK.y=y+.66;LOOK.z=R.z+ux*.05}}
      for(const e of ents)if(e&&e!==P&&Math.abs(e.x-cl.x)<7&&Math.abs(e.z-cl.z)<7)c.hid2.push(e);
    }
    /* in her own room the night sky gives next to nothing: with a scene's usual fill (1.24) her mother's back was blue beside the fire */
    c.ctx.island.setStage(draw,c.room?{tod:NIGHT,grade:'none',amb:.18,sunF:.05,still16:true}:NIGHT);
    document.body.classList.remove('mem16on');
    B.woke=WOKE[c.who]+(c.home?HEARTH:ALONE);
    c.ctx.scene('Awake','Lisuna',B.woke,'grief',[[c.home?'Lie down again.':'Wait for first light.',()=>settle(c)]]);
    if(c.home){
      K.edges(.5,0);
      // A breath of the muffled dark, then the hum, and the world comes back with it.
      c.humT=setTimeout(()=>{
        if(cur!==c||c.left)return;
        c.hum=hum(.62,HUM_GAP);B.takes=c.hum?.takes||0;c.fire=voice(FIRE,.2,1,0,true);if(c.hum)B.hums++;
        K.lift(2.2);B.lifted=1;soften();K.edges(.18,2400);
      },1200);
    }else{K.muffle(false);K.drain(1,true);K.edges(.42,600)}
    HH.autosave16?.soon('dream');
  }
  // The drained colour comes back over two seconds rather than at a cut.
  function soften(){
    const K=look(),cvs=typeof cv!=='undefined'?cv:document.getElementById('gl');
    if(cvs&&!K.phone()){cvs.style.transition='filter 2.2s ease';setTimeout(()=>{if(cvs.style.transition.startsWith('filter 2.2s'))cvs.style.transition=''},2600)}
    K.drain(1,true);
  }
  function hearth(h,c){
    for(let i=0;i<c.hid2.length;i++)C117.hid.push(c.hid2[i]);
    if(!c.room)c117Put('fireBig',c.fireM,EMBERS);else HH.rooms16.mine=performance.now();
    c117Light(E.x,E.y+.42,E.z,4.6,EMBER,c.room?.8:1.05,true);
    c117Cast('Mira Vale',R.x,R.y,R.z,R.yaw,'feed16');
    h.camera(EYEP.x,EYEP.y,EYEP.z,LOOK);
    B.view='hearth';
    return NIGHT;
  }
  function alone(h,c){
    // Where she slept, sitting up, holding the arm if it was hers; framed as KILLMEM16 frames her awake.
    const a=P.yaw;c117Cast('Lisuna',P.x,P.y,P.z,a,'clutch16');
    LOOK.x=P.x;LOOK.y=P.y+.85;LOOK.z=P.z;
    h.camera(P.x-Math.sin(a+.75)*1.75,P.y+1.22,P.z-Math.cos(a+.75)*1.75,LOOK);
    B.view='alone';
    return NIGHT;
  }
  function settle(c){
    if(c.left)return;c.left=true;
    const K=look();clearTimeout(c.humT);
    K.edges(1,c.home?1100:500);fade(c.hum,1.2);fade(c.fire,1.2);
    setTimeout(()=>{K.muffle(false);K.drain(1,true);K.edges(0,0);if(cur===c){cur=null;B.phase=''}c.back()},c.home?1250:550);
  }
  // If her act closes mid-dream, nothing of the dream is left on the main game (the muffle is on the master bus).
  function cleanup(){
    const c=cur,K=look();cur=null;B.phase='';
    if(c){clearTimeout(c.humT);fade(c.hum,.3);fade(c.fire,.3)}
    try{K?.muffle(false);K?.drain(1,true);K?.edges(0,0)}catch(_){}
    document.body.classList.remove('mem16on');
  }
  HH.on('tick:after',()=>{if(cur&&!HH.islandNight?.active)cleanup()},{id:'claude1/bitenight16:cleanup',owner:'claude1',order:9174});

  // ---------- into the two ways her act sleeps ----------
  function hook(){
    const K=HH.killMemory16;if(!K||K.bite16)return false;K.bite16=true;
    const night=K.night,morning=K.morning;
    K.night=function(ctx,p,back){
      try{if(due(ctx,'plans'))return begin(ctx,p,back,'plans')}catch(err){B.err=String(err&&err.message||err);cleanup()}
      return night.apply(this,arguments);
    };
    K.morning=function(ctx,then){
      try{
        if(due(ctx,'home'))return begin(ctx,ctx.story.prep16,then,'home');
        if(bitten(ctx?.story)&&ctx.story.bite16)return false;   // that night's dream was the bite: one a night
      }catch(err){B.err=String(err&&err.message||err);cleanup()}
      return morning.apply(this,arguments);
    };
    return true;
  }
  hook();
  return {B,due,hook,cleanup,trace:()=>({...B,playing:!!cur,phase:cur?.phase||'',si:cur?cur.si:-1,t:cur?+cur.t.toFixed(2):0,
    muffled:!!look()?.muffled?.(),edge:+(document.getElementById('mem16edge')?.style.opacity??-1),
    filter:(typeof cv!=='undefined'&&cv?.style?.filter)||''})};
})();
