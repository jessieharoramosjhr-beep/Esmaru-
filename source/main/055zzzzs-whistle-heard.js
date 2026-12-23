/* Whistles heard everywhere (HH.whistleHeard16). docs/WHISTLE-HEARD.md.
   What: Lisuna's whistle (055zzzw, hold D-pad right / H) used to reach only Ivo, Asha and the water party. Now anyone in
   range hears it:
   - Keilan in the open, in daylight and within 90 m, look up toward it: their heads turn to the sound (the gaze layer
     people already use, 010), and anyone walking stops for a few seconds. Her thought says so.
   - The watch on the ship: whistled on the cliff where she watches it, in daylight and in view of the deck, the man at
     the rail looks straight up at her (055zzzq's exposure jumps): she has to get low at once. Anywhere else within 400 m
     of the ship, he only turns toward the cliffs.
   - Mateo, on day three, while she creeps up on him (055zzzg's approach): he hears it, turns toward where it came from
     and listens, «¿Quién anda ahí?» ("Who's there?"). While he listens, she is caught much faster in the open and
     heard further off; in cover and still, he gives up after six seconds, «Nada. El viento.» ("Nothing. The wind.").
   Why: Jessie approved "whistles that matter everywhere: anyone in range hears her whistle, not just near the water
   party, and Mateo reacts to it on day three" (22 Dec, task Days 3).
   Research: [S] whistled speech stays intelligible past 1 km where a shout carries about 200 m (Meyer, as in 055zzzw).
   [S] People turn their heads toward a sudden sound; even newborns do it involuntarily (PMC4338612). [S] A sound
   straight ahead is placed to about 1 degree, worse to the side (Mills 1958, via PMC3677983). [G] the 90 m and 400 m,
   the stop and look times, Mateo's six seconds, his alert rates and his lines.
   Frame rules: the hearers sit in a fixed pool of 24 filled only when she whistles; the head turn reads a Map filled
   then; nothing is allocated per frame. Owner claude1. */
HH.whistleHeard16=(()=>{
  const HEAR=90,SHIP=400,LOOK=3.6,STOP=2.8,POOL=24;
  const M={whistles:0,heard:0,stopped:0,ship:'',mateo:0,turned:0,ear:null,last:null,err:''};
  // The pool: entity, its gaze uid, until when it looks, until when it stands still.
  const pool=[];for(let i=0;i<POOL;i++)pool.push({e:null,uid:-1,look:0,stop:0});
  const byUid=new Map();
  const at={x:0,y:0,z:0};
  let used=0;
  const now=()=>performance.now()/1000;
  function skip(e,girl){
    return !e||e.type!=='villager'||!e.v||e.dead||e===girl||!e.v.native63||e.carried63||e.hold63||e.hidden||e.v.sleeping||e.v.inside;
  }
  // Called by 055zzzw the moment she whistles. Returns a few words for her thought, or ''.
  function heard(p,daylight){
    M.whistles++;
    at.x=P.x;at.y=P.y+1.5;at.z=P.z;
    byUid.clear();used=0;
    let walkers=0,heads=0;
    try{
      if(daylight&&typeof ents!=='undefined'){
        const girl=typeof LISUNA_HOME!=='undefined'&&LISUNA_HOME.entity?.(),t=now();
        for(let i=0;i<ents.length&&used<POOL;i++){
          const e=ents[i];if(skip(e,girl))continue;
          const dx=e.x-P.x,dz=e.z-P.z;if(dx*dx+dz*dz>HEAR*HEAR)continue;
          let uid=-1;try{uid=dnaOf(e).uid}catch(_){}
          const h=pool[used++];h.e=e;h.uid=uid;
          // [G] The nearer they are, the sooner they look up (the sound takes a quarter second to reach 90 m).
          h.look=t+Math.hypot(dx,dz)/340+LOOK;
          // Only someone walking stops; anyone at work keeps their body to the work and only looks up.
          h.stop=!e.working81&&!e.v.pose68&&Math.hypot(e.vx||0,e.vz||0)>.3?t+STOP:0;
          if(h.stop)walkers++;
          if(uid!=null&&uid!==-1)byUid.set(uid,h);
          heads++;
        }
      }
      M.heard=heads;M.stopped=walkers;
      // The ship: within 400 m, the watch turns toward the shore.
      M.ship=HH.shipWatch16?.hear?.(at,daylight)||'';
    }catch(err){M.err=String(err&&err.stack||err).slice(0,300)}
    M.last={heard:heads,stopped:walkers,ship:M.ship};
    if(M.ship==='looked')return ' On the ship, the man at the rail looks straight up here.';
    if(heads>=2)return walkers?' Down by the houses, people stop and look up.':' Down by the houses, heads come up.';
    if(M.ship==='turned')return ' Out on the ship, someone turns toward the cliffs.';
    return '';
  }
  // 055zzzzp steps the villagers in her act: one who heard stands still while the sound holds them, turned toward it.
  function holds(e){
    if(!used)return false;
    const t=now();
    for(let i=0;i<used;i++){
      const h=pool[i];if(h.e!==e)continue;
      if(h.stop<=t)return false;
      const want=c117Yaw(at.x-e.x,at.z-e.z);let d=want-(e.yaw||0);
      while(d>Math.PI)d-=6.2832;while(d<-Math.PI)d+=6.2832;
      e.yaw=(e.yaw||0)+d*.12;e.vx=e.vz=0;
      return true;
    }
    return false;
  }
  // Their heads turn to the sound, over the gaze people already use for her (010, "people react to you").
  HH.on('drawHumanMesh:before',function(dn,age,ok,eff,x,y,z,yaw,anim,mvf,t,opts){
    if(!used||!opts||opts.fight||!dn||dn.uid==null)return;
    const h=byUid.get(dn.uid);if(!h)return;
    const s=now(),left=h.look-s;if(left<=0)return;
    let a=Math.atan2(-(at.x-x),-(at.z-z))-yaw;
    while(a>Math.PI)a-=6.2832;while(a<-Math.PI)a+=6.2832;
    const k=Math.min(1,(LOOK-left)/.35,left/.5);
    opts.gaze=Math.max(-1.05,Math.min(1.05,a))*Math.max(0,k);
  },{id:'drawHumanMesh@whistleHeard16',owner:'claude1',order:-9400,stage:'drawHumanMesh#19',direct:null});
  // Mateo on day three (055zzzg's approach). One per approach; tick returns the alert to add this frame.
  function ear(mix){
    let hold=0,cool=0,listen=0,line='',lineT=0,turn=0,face=0,look=0,open=false;
    const me={x:0,y:0,z:0};
    function tick(dt,p,down,d,cover,centre,angle){
      cool=Math.max(0,cool-dt);
      hold=down?hold+dt:0;
      let add=0;
      if(down&&hold-dt<.3&&hold>=.3&&!cool){
        cool=4;me.x=p.x;me.y=p.y;me.z=p.z;
        try{HH.whistle16?.blow?.(mix,p.x,p.y+1.5,p.z)}catch(_){}
        M.whistles++;M.mateo++;
        face=c117Yaw(p.x-centre.x,p.z-centre.z);
        // [S] a whistle carries far past this lane: he hears it wherever she is. Close and in the open, he has her.
        listen=6;line='Mateo    «¿Quién anda ahí?»';lineT=2.6;
        add+=d<30?.2+.3*(1-d/30):.1;
      }
      if(listen>0){
        listen-=dt;turn=Math.min(1,turn+dt*3);
        // He looks where the sound came from: in his sight within 12 m he sees her; moving within 10 m he hears her.
        if((look-=dt)<=0){look=.15;open=d<12&&lawLOS(centre.x,centre.y+1.53,centre.z,p.x,p.y+(CB.crouch?.9:1.45),p.z)&&
          !(typeof lisunaTrunkBetween==='function'&&lisunaTrunkBetween(p.x,p.z,centre.x,centre.z))}
        if(open)add+=dt*1.6;
        else if((!CB.crouch||Math.hypot(p.vx,p.vz)>1.2)&&d<10)add+=dt*1.1;
        if(listen<=0){line='Mateo    «Nada. El viento.»';lineT=2.2}
      }else turn=Math.max(0,turn-dt*1.5);
      if(lineT>0)lineT-=dt;
      M.turned=offset(angle||0);
      return add;
    }
    // How far his body turns from the lane toward the sound (radians, added to his facing).
    function offset(angle){
      if(turn<=0)return 0;
      let d=face-angle;while(d>Math.PI)d-=6.2832;while(d<-Math.PI)d+=6.2832;
      return d*turn*turn*(3-2*turn);
    }
    return M.ear={tick,offset,get line(){return lineT>0?line:''},get listening(){return listen>0}};
  }
  function trace(){return {whistles:M.whistles,heard:M.heard,stopped:M.stopped,ship:M.ship,mateo:M.mateo,last:M.last,err:M.err,
    ear:M.ear&&{listening:M.ear.listening,line:M.ear.line,turned:+M.turned.toFixed(2)},
    looking:pool.slice(0,used).filter(h=>h.look>now()).map(h=>h.e?.v?.name)}}
  return {heard,holds,ear,trace,M};
})();
