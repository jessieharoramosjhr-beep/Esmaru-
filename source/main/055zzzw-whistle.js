/* Open days §3.4: Lisuna's whistle across the valleys, and the men who hear it (HH.whistle16).
   What: while she walks freely, hold D-pad right (keyboard H) to whistle (Jessie's recording, 21 Dec). Ivo at the
   ridge and Asha at her house answer from where they are, in daylight, and a whistle while the water party is ashore
   warns them (prep16.warned16). If Gil and Battista are close enough to place the sound, they come looking. Seen, she
   is chased: she can break their line of sight, drop down a step they will not take, outrun them once they tire, or
   turn and fight. The fight is real (guard, step, strike, kick, stamina); they are armed, bigger and stronger, and a
   man she knocks down gets up again. Grabbed or killed is "Mission failed", retried from the moment she was heard.
   Why: docs/plans/LISUNA-OPEN-DAYS.md §3.4 (Jessie, 21 Dec: not an automatic fail; she can fight and lose on strength).
   Research (docs/plans/OPEN-DAYS-SOURCES.md):
     [S] Silbo gomero linked to the first inhabitants and other islands (Canary government wiki); early Norman
         chroniclers recorded the islanders' whistling (ULPGC); whistled speech stays intelligible past 1 km where a
         shout carries about 200 m (Meyer, in Knowable Magazine).
     [G] the hearing distances (45 m to place her, 90 m to look up), the family's 160 m, the men's speeds, the
         climbing rule, every number in the fight and every line.
   Her pole (24 Dec, POLE16.act, 055zzzzzn): with the shepherd's pole in her hands she can open the fight from further off,
   RT stabs past their reach and X swings the shaft at both of them, and while she holds the point on a man he does not
   walk onto it. He waits for his moment and comes in behind it. [G] The point does not kill Gil or Battista here: it
   stops in the quilting of their coats, as it did for a man in a padded doublet. Without the pole it is hands and feet, as
   before, and now you see her throw them.
   Frame rules: two men, scratch objects reused, no allocation in the step; sounds made once per island session. */
HH.whistle16=(()=>{
  const PLACE=45,LOOK=90,FAMILY=160,HOLD=.3,COOL=4;
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
  let chase=null,snd=null;
  const ME={x:0,y:0,z:0},TRY=[0,.5,-.5,1,-1,1.6,-1.6],LEVELS=[0,1,-1,-2,-3];
  const blade={m:'steel16',hand:'r',rot:[1.48,0,0]};
  C117_POSE.blow16=(A,D,k)=>an119Apply(A,null,'cross',.15+.85*k,1,null,D);
  C117_POSE.lunge16=(A,D,k)=>{A.T1[0]=-.5*k;A.la=A.ra=.4+1*k;A.lf=A.rf=.3;A.lz=.2;A.rz=-.2;A.P0[0]=D.legLen*(1-.12*k)};
  function sounds(mix){
    if(snd&&snd.mix===mix)return snd;
    const make=(q,range,vol,rate)=>{const a=new Audio('audio/voice/lisuna/lisuna_whistle_01.mp3');a.preservesPitch=false;a.playbackRate=rate;
      let v=null;try{v=mix?.add(a,q,range,vol)}catch(_){}return {a,q,v}};
    snd={mix,me:make(ME,30,1,1),ivo:make({x:0,y:0,z:0},90,.85,.91),asha:make({x:0,y:0,z:0},90,.85,1.08)};
    return snd;
  }
  function play(s){try{s.a.currentTime=0;s.a.play()?.catch?.(()=>{})}catch(_){}}
  // Ground for a pursuer: up one block at most, down three, as the game's own path search allows (a deeper drop is
  // somewhere Lisuna can go and they will not).
  function ground(x,z,from){
    const fx=Math.floor(x),fz=Math.floor(z);
    if(fx<2||fz<2||fx>=SX-2||fz>=SZ-2)return NaN;
    // The standing level nearest their feet, not the top of the column: under a roof or a canopy that is the roof.
    for(const dy of LEVELS){const y=from+dy;if(standOK(fx,y,fz)&&!waterAt(fx+.5,y,fz+.5))return y}
    return NaN;
  }
  function stride(m,tx,tz,speed,dt){
    let wx=tx-m.x,wz=tz-m.z;const l=Math.hypot(wx,wz);
    if(l<.05||speed<=0){m.v=0;return}
    wx/=l;wz/=l;const step=Math.min(l,speed*dt),base=Math.floor(m.y+.1);
    for(let i=0;i<TRY.length;i++){
      const c=Math.cos(TRY[i]),s=Math.sin(TRY[i]),dx=wx*c-wz*s,dz=wx*s+wz*c;
      const y=ground(m.x+dx*.45,m.z+dz*.45,base);
      if(y!==y)continue;
      // Climbing costs them; Lisuna knows the steps.
      const climb=y>base?.55:1;
      m.x+=dx*step*climb;m.z+=dz*step*climb;
      const at=ground(m.x,m.z,base);m.y+=((at===at?at:y)+.02-m.y)*Math.min(1,dt*9);
      m.yaw=c117Yaw(dx,dz);m.v=speed*climb;m.anim+=step*climb*2.6;
      return;
    }
    m.v=0;
  }
  // Follow the game's path search (findPath, 002) to a target, re-planned at most every 0.8 s; straight line if none.
  function go(m,tx,ty,tz,speed,dt){
    m.plan-=dt;
    if(m.plan<=0||!m.path){
      m.plan=.8;
      if(!m.path||Math.hypot(tx-m.tx,tz-m.tz)>1.5||m.pi>=m.path.length){
        m.tx=tx;m.tz=tz;m.pi=0;
        try{m.path=findPath(Math.floor(m.x),Math.floor(m.y+.1),Math.floor(m.z),nearGoal(tx,tz,Math.floor(ty),1),Math.floor(tx),Math.floor(ty),Math.floor(tz),3000)}catch(_){m.path=null}
      }
    }
    const path=m.path;
    if(path&&m.pi<path.length){
      const id=path[m.pi],wx=id%SX+.5,wz=Math.floor(id/SX)%SZ+.5;
      if(Math.hypot(wx-m.x,wz-m.z)<.45){m.pi++;return go(m,tx,ty,tz,speed,0)}
      stride(m,wx,wz,speed,dt);
    }else stride(m,tx,tz,speed,dt);
    m.still=m.v>.1?0:m.still+dt;
  }
  function sees(m){
    const d=dist(m,P);
    if(d>26||Math.abs(P.y-m.y)>5)return false;
    if(!lawLOS(m.x,m.y+1.4,m.z,P.x,P.y+(CB.crouch?.82:1.28),P.z)||lisunaTrunkBetween(P.x,P.z,m.x,m.z))return false;
    if(d<3)return true;
    const dot=-(Math.sin(m.yaw)*(P.x-m.x)+Math.cos(m.yaw)*(P.z-m.z))/d;
    return chase.phase==='chase'?d<(CB.crouch?12:26):dot>.2&&d<(CB.crouch?8:20);
  }
  function man(name,q){return {name,x:q.x,y:c117Gy(q.x,q.z),z:q.z,yaw:q.yaw||0,v:0,anim:0,path:null,pi:0,plan:0,tx:0,tz:0,still:0,hp:name==='Gil'?9:11,stun:0,wind:0,cool:1.2+(name==='Gil'?0:1),down:0}}
  function begin(p,party,snap){
    // A hungry body tires sooner; it does not hit softer (open days body, 055zzzx).
    const wind=HH.openBody16?.fight(p)||{top:100,rate:1};
    chase={p,party,snap,phase:'search',t:0,react:.9,lost:0,look:0,fight:false,seenX:snap.x,seenZ:snap.z,check:0,seen:false,
      hp:p.focus!=null&&p.focus<35?3:4,max:p.focus!=null&&p.focus<35?3:4,stam:wind.top,top:wind.top,rate:wind.rate,evade:0,ax:0,kind:'',blow:null,note:'',noteT:0,coat:0,guard:false,
      men:[man('Gil',party.lead),man('Battista',party.rear)],result:'',hint:'',landed:0,taken:0,prev:[]};
  }
  function start(ctx,id,p,L,party,save){
    if(chase&&chase.p!==p)chase=null;
    let hold=0,cool=0,reply=[],line='',lineT=0;
    const ridge=ctx.island.site?.ridge,family=[['ivo','Ivo',ridge,'Ivo answers from the ridge. Two short, one long. He knows it’s me.'],
      ['asha','Asha',L.asha,'Asha answers from near her door. High and quick, the way she always does.']];
    function say(text,t=3.4){line=text;lineT=t}
    function whistle(){
      const s=sounds(ctx.island.mix);ME.x=P.x;ME.y=P.y+1.5;ME.z=P.z;play(s.me);cool=COOL;
      p.flags.whistles=(p.flags.whistles||0)+1;
      const ashore=party?.active?.();
      // Anyone in range hears it too: Keilan in the open look up, the ship's watch turns (055zzzzs).
      const others=HH.whistleHeard16?.heard(p,id!=='night16'&&p.tod<.6)||'';
      say((ashore?'Two long, one short. Too loud. Too close to the water.':'Two long, one short. It goes all the way down the valley.')+others,others?4.6:3.4);
      if(id!=='night16'&&p.tod<.6)for(const [key,,at] of family){
        if(!at||dist(P,at)>FAMILY)continue;
        reply.push({key,at,t:1.6+dist(P,at)/340+Math.random()*.6,warn:!!ashore});
      }
      if(!ashore||chase)return;
      const near=Math.min(dist(P,party.lead),dist(P,party.rear));
      if(near<=PLACE){
        // The moment she was heard. A retry starts here.
        const snap={x:P.x,y:P.y,z:P.z,yaw:P.yaw,tod:p.tod,age:party.age,crouch:CB.crouch,fuel:p.body16?.fuel};
        save();begin(p,party,snap);
        chase.hint='Gil    «¿Qué fue eso? Allí arriba.»';
      }else if(near<=LOOK)say('Down at the spring, Battista stops and looks up the slope. Then back at the jug.');
    }
    function tick(dt,leg,b,held){
      cool=Math.max(0,cool-dt);
      for(let i=reply.length-1;i>=0;i--){
        const r=reply[i];if((r.t-=dt)>0)continue;
        const s=sounds(ctx.island.mix)[r.key];s.q.x=r.at.x;s.q.y=r.at.y+1.5;s.q.z=r.at.z;play(s);
        if(r.warn){p.warned16??={};p.warned16[r.key]=true}
        if(!chase)say(family.find(f=>f[0]===r.key)[3]);
        reply.splice(i,1);
      }
      const on=!!b[15]||held.has('KeyH');
      hold=on?hold+dt:0;
      if(on&&hold-dt<HOLD&&hold>=HOLD&&!cool&&!chase?.fight)whistle();
      if(chase&&chase.p===p)return run(dt,leg,b,held);
      if(lineT>0)lineT-=dt;
    }
    // The thought after a whistle, over whatever the open day put in the hint.
    function after(leg){if(lineT>0&&!busy())leg.hint=line}
    function busy(){return !!(chase&&chase.p===p)}
    function draw(){
      if(!busy())return;
      for(const m of chase.men){
        if(dist(P,m)>60)continue;
        const pose=m.down>0?'lie':m.stun>0?'stagger16':m.wind>0?(m.name==='Gil'?'blow16':'lunge16'):chase.fight?'guard16':null;
        const k=m.stun>0?Math.min(1,m.stun/.5):m.wind>0?1-m.wind/(m.name==='Gil'?.5:.55):1;
        const a=c117Cast(m.name,m.x,m.y,m.z,m.yaw,pose,{k});
        if(a){a.held=m.name==='Gil'?blade:null;if(!pose&&m.v>.2){a.spd=m.v;a.anim=m.anim;a.mvf=Math.min(1,m.v/2)}}
      }
    }
    return {tick,after,draw,busy,fighting:()=>!!(chase&&chase.p===p&&chase.fight),get trace(){return chase&&{phase:chase.phase,fight:chase.fight,hp:chase.hp,stam:Math.round(chase.stam),
      men:chase.men.map(m=>({n:m.name,d:+dist(m,P).toFixed(1),hp:m.hp,down:m.down>0})),result:chase.result,landed:chase.landed,taken:chase.taken}},
      whistles:()=>p.flags.whistles||0};
  }
  // The chase and the fight. Returns 'whistleFail' when she is grabbed or killed.
  function struck(B){const C=chase;if(!C)return;HH.pole16.act.find(B,C.men,landed)}
  /* The same walking for anyone who comes at her on this island: the cave fight (055zzzzzs) uses it too, so there is one
     model for how a body crosses broken ground, not two. */
  HH.whistleMove16={ground,stride,go};
  function landed(m,d){
    const C=chase,B=C.blow;if(!B)return;
    m.hp-=B.dmg;m.stun=B.stun;m.wind=0;m.rush=0;m.cool=Math.max(m.cool,.8);C.landed++;
    if(B.push){const l=d||1;stride(m,m.x+(m.x-P.x)/l,m.z+(m.z-P.z)/l,B.push,.25)}
    try{(B.push?CBS.blunt:CBS.punch)()}catch(_){}
    HH.closeCombat?.pulse?.(.3,.5,70);
    if(C.kind==='jab'&&!C.coat){C.coat=1;C.note='The point goes into the quilting of his coat and stops there.';C.noteT=3}
    if(m.hp<=0){m.down=5;m.hp=0}
    if(C.landed===1)HH.lisunaVoice?.cue('combat_desperate',true);
  }
  // Whether her point is on him: braced, facing him, and he is not already on his way in.
  function kept(m,d){return chase.guard&&!m.rush&&d>1.3&&-(Math.sin(P.yaw)*(m.x-P.x)+Math.cos(P.yaw)*(m.z-P.z))/Math.max(d,.01)>.72}
  function run(dt,leg,b,held){
    const C=chase,p=C.p,pr=C.prev,W=HH.pole16?.act,pole=!!W?.ready;
    const press=(i,k)=>(!!b[i]||held.has(k))&&!pr[i];
    const strike=press(7,'KeyF'),kick=press(2,'KeyX'),stepL=press(4,'KeyQ'),stepR=press(5,'KeyR');
    C.guard=!!b[6]||held.has('ShiftLeft');
    for(let i=0;i<16;i++)pr[i]=!!b[i]||(i===7&&held.has('KeyF'))||(i===2&&held.has('KeyX'))||(i===4&&held.has('KeyQ'))||(i===5&&held.has('KeyR'));
    C.t+=dt;leg.noPin=true;leg.target=null;
    if(C.react>0){C.react-=dt;leg.goal='They heard me';leg.hint=C.hint;return}
    const [g,bt]=C.men;
    // Who sees her.
    if((C.check-=dt)<=0){C.check=.12;C.seen=sees(g)||sees(bt)}
    if(C.seen){C.phase='chase';C.lost=0;C.look=0;C.seenX=P.x;C.seenZ=P.z}
    else if(C.phase==='chase')C.lost+=dt;
    const near=Math.min(g.down>0?99:dist(P,g),bt.down>0?99:dist(P,bt));
    if(!C.fight&&near<(pole?3.8:2.8)&&(strike||kick||C.guard))C.fight=true;
    if(C.fight&&near>(pole?5.4:4.5)){C.fight=false;C.phase='chase'}
    W?.guard(C.fight||pole&&C.guard,C.guard);
    C.stam=Math.min(C.top,C.stam+dt*(C.guard?2:12)*C.rate);
    C.evade=Math.max(0,C.evade-dt);
    if((stepL||stepR)&&C.stam>=14&&!C.evade){C.stam-=14;C.evade=.34;C.ax=stepL?-1:1;CBS.swish(false)}
    if(C.evade>0){
      const x=P.x+Math.cos(P.yaw)*C.ax*dt*2.45,z=P.z-Math.sin(P.yaw)*C.ax*dt*2.45;
      if(!coll(x,P.y+.05,z,P.hw,P.h)&&Math.abs(c117Gy(x,z)-P.y)<.55){P.x=x;P.z=z}
    }
    // Her blow (055zzzzzn has what each is worth): the pole's point and shaft, or her fists and feet.
    if(C.fight&&(strike||kick)&&W&&!W.busy){
      const kind=pole?kick?'sweep':'jab':kick?'kick':'strike',B=W.BLOWS[kind];
      if(C.stam>=B.stam&&W.swing(kind,struck)){C.stam-=B.stam;C.kind=kind;C.blow=B}
    }
    // The men.
    for(const m of C.men){
      if(m.down>0){m.down-=dt;if(m.down<=0){m.hp=3;m.stun=.6}m.v=0;continue}
      if(m.stun>0){m.stun-=dt;m.v=0;continue}
      const d=dist(m,P);
      if(C.fight&&d<3.2){
        m.yaw=c117Yaw(P.x-m.x,P.z-m.z);
        m.rush=Math.max(0,(m.rush||0)-dt);
        const off=pole&&kept(m,d)?2.75:1.5;
        if(d>off&&!m.wind)go(m,P.x,P.y,P.z,m.rush?3.6:1.6,dt);
        else if(off>2&&d<2.45&&!m.wind)stride(m,m.x*2-P.x,m.z*2-P.z,1.3,dt),m.yaw=c117Yaw(P.x-m.x,P.z-m.z);   // off the point, still facing her
        else m.v=0;
        if(m.wind>0){
          m.wind-=dt;
          if(m.wind<=0)hit(m,d);
        }else if((m.cool-=dt)<=0&&d<2.1){m.wind=m.name==='Gil'?.5:.55;m.cool=m.name==='Gil'?1.5+Math.random()*.7:2.6+Math.random()*.8;m.rush=0}
        else if(pole&&m.cool<=0&&!m.rush)m.rush=.7;   // he picks his moment and comes in behind the point
        continue;
      }
      if(C.phase==='search'){
        // Up to where the sound came from; once there, or stuck, they stand and look round.
        if(dist(m,C.snap)>2.6&&m.still<1.5)go(m,C.snap.x+(m===g?.8:-.8),C.snap.y,C.snap.z,2.4,dt);
        else{m.v=0;m.yaw+=dt*1.1*(m===g?1:-1);if(m===g)C.look+=dt}
        continue;
      }
      if(C.phase==='chase'){
        const tired=C.t>24?3.2:4.1;
        if(C.lost<5)go(m,C.seenX+(m===g?.6:-.6),P.y,C.seenZ,C.seen?tired:2.6,dt);
        else{m.v=0;m.yaw+=dt*.9*(m===g?1:-1)}
        // Running, back turned, in reach: a hand on her arm.
        if(d<1.1&&!C.fight){C.result='grabbed';break}
      }
    }
    if(C.result==='grabbed')return fail(leg);
    if(C.hp<=0){C.result='killed';return fail(leg)}
    if(C.phase==='chase'&&C.lost>=5)C.look+=dt;
    const far=Math.min(dist(P,g),dist(P,bt));
    if(!C.fight&&((C.look>=7)||(!C.seen&&far>34&&C.lost>2))){
      C.result='escaped';p.flags.heard16=(p.flags.heard16||0)+1;chase=null;
      HH.lisunaVoice?.cue('combat_recover',true);
      leg.hint='Their voices go back down to the water. My hands won’t stop shaking.';leg.goal='';
      return;
    }
    leg.goal=C.fight?'Lisuna  '+C.hp+'/'+C.max+'   ·   Stamina '+Math.floor(C.stam):C.seen?'They’ve seen me':'They’re looking for me';
    if(C.noteT>0)C.noteT-=dt;
    leg.hint=C.noteT>0?C.note:C.fight?(pole?'LT · Guard    LB / RB · Step    RT · Stab    X · Swing the pole    Run to break away':'LT · Guard    LB / RB · Step    RT · Strike    X · Kick    Run to break away'):
      C.phase==='search'?'Stay low. Get out of their sight.':C.seen?'Run. Break their line of sight, or drop where they can’t follow.':
      'They’ve lost me. Stay hidden.';
  }
  function hit(m,d){
    const C=chase;
    if(C.evade>0||d>(m.name==='Gil'?2.2:1.9)){
      if(m.name==='Battista'){m.stun=.6;HH.lisunaVoice?.cue('mock_tooslow',true)}
      return;
    }
    const pole=!!HH.pole16?.act.ready;
    // The shaft between them: he gets a hand on that and not on her, while she has the strength to hold it.
    if(m.name==='Battista'&&pole&&C.guard&&C.stam>=24){C.stam-=24;m.stun=.7;HH.pole16.act.parry();try{CBS.blunt()}catch(_){};HH.closeCombat?.pulse?.(.35,.4,90);return}
    if(m.name==='Battista'){C.result='grabbed';HH.lisunaVoice?.cue('combat_grabbed',true);return}
    // Gil has a knife. A guard on the forearm holds while she has the strength for it; on the shaft it costs her less.
    if(C.guard&&C.stam>=(pole?18:28)){C.stam-=pole?18:28;HH.pole16?.act.parry();try{CBS.blunt()}catch(_){};HH.closeCombat?.pulse?.(.35,.4,90);return}
    C.hp-=C.guard?1:2;C.taken++;try{CBS.slash()}catch(_){}
    HH.closeCombat?.pulse?.(.8,.9,160);
    HH.lisunaVoice?.cue(C.hp<=1?'hurt_severe':'hurt_stab',true);
  }
  function fail(leg){
    const C=chase;C.fight=false;
    leg.goal='';return 'whistleFail';
  }
  // Mission failed: retry from the moment she was heard (the snapshot), or, after three, go back before the whistle.
  function resolve(ctx,stage,view,back){
    const C=chase,p=C.p,party=C.party,snap=C.snap,grabbed=C.result==='grabbed';
    p.flags.whistleFails=(p.flags.whistleFails||0)+1;
    const at={x:P.x,y:P.y,z:P.z},m=C.men[grabbed?1:0];
    stage(h=>{
      c117Cast('Lisuna',at.x,at.y,at.z,c117Yaw(m.x-at.x,m.z-at.z),grabbed?'kneel':'lie');
      for(const q of C.men)c117Cast(q.name,q.x,q.y,q.z,c117Yaw(at.x-q.x,at.z-q.z),'watch',{held:q.name==='Gil'?blade:null});
      view(h,'whistleFail',{x:at.x,y:at.y+.7,z:at.z},3,.9,P.yaw+1.1,.3);
    },p.tod);
    function restore(again){
      P.x=snap.x;P.y=snap.y;P.z=snap.z;P.yaw=snap.yaw;P.vx=P.vy=P.vz=0;p.tod=snap.tod;party.age=snap.age;if(snap.fuel!=null&&p.body16)p.body16.fuel=snap.fuel;
      crouch111(!!snap.crouch);
      if(again){begin(p,party,snap);chase.react=1.4;chase.hint='Gil    «¿Qué fue eso? Allí arriba.»'}else chase=null;
      back();
    }
    const opts=[['Retry from when they heard me',()=>restore(true)]];
    if(p.flags.whistleFails>=3)opts.push(['Go back to before I whistled',()=>restore(false)]);
    ctx.scene('Mission failed','Lisuna',grabbed?'Battista’s hand closes round my arm. I can’t pull it loose. Gil is calling down to the boat, out of breath.':
      'I don’t see the knife. My legs go, and then the ground. Battista is shouting at him to stop.','fear',opts);
  }
  // Her whistle anywhere else in her act (055zzzzs: Mateo on day three), on the same island mix.
  function blow(mix,x,y,z){const s=sounds(mix);ME.x=x;ME.y=y;ME.z=z;play(s.me)}
  return {start,resolve,blow,get chase(){return chase}};
})();
