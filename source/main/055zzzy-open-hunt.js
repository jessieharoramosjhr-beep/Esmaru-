/* Open days: Lisuna feeds her house, with stones (HH.openHunt16).
   What: on the second day the unmarked goats (guaniles) graze a steep slope away from the houses, and ember lizards bask
   on warm rocks near home. Hold LT to take up a stone and aim, RT to throw. A stone can drop a goat, or only lame it. A
   downed goat is stunned, not dead: she has to reach it and finish it with her flake before it gets up and limps off.
   She shoulders the kill, or dresses it where it fell (the meat and hide come with her, the guts stay), and carries it
   home to Ralena. What she brings is the household's supper, told on the third morning. A kill she leaves where it fell
   draws the guirres, and someone finds it. That is how she first learns her people see what she does: the third
   morning says who found it, and their view of her (warmth, trust, respect) moves, in the shape that
   docs/plans/ISLAND-PEOPLE.md sets out.
   Why: Jessie, 21 Dec: "make it so that she has to get food, and that's how they're gonna eat. But if she happens to
   kill an animal that she doesn't eat, or she just leaves it there, that's how it introduces that system."
   Research: docs/plans/OPEN-DAYS-SOURCES.md, "Hunting and the kill":
     [S] guanil: Canarian word of pre-Hispanic origin for wild or unmarked stock, above all goats (RAE, Diccionario
         histórico del español de Canarias). They were taken from the steepest crags in round-ups (apañadas).
     [S] The islanders also hunted lizards and sea birds for food, but lizards were eaten only now and then.
     [S] The chronicles praise how accurately the islanders threw stones; flint-hard stones were used to cut, bleed and
         skin (Abreu Galindo, after Espinosa).
     [S] The Egyptian vulture (guirre) came to the islands with the first settlers' goats, about 2,500 years ago, and
         lives off carcasses (Agudo et al. 2010, BMC Evol. Biol.). Wingspan about 1.6 m, white with black flight feathers.
     [S] A goat dresses out at about half its live weight (054g). Carrying a load costs about 7 MET (Compendium).
     [S] On Gran Canaria, butchering for others was low work (054g).
     [G] Everything else: the goats' flight distances, smelling her from upwind (WEB16 wind), the stun, the odds, the
         hours the guirres take, every line, and who finds a kill.
   Shown in:
     Gameplay: throw, wound, finish, carry or dress, deliver; the kill feeds the house and her body (055zzzx); waste and
       a wounded goat that gets away are found, and they move how her people see her.
     Animation: aim and throw, kneeling to finish and dress, arms up under a goat on her shoulders; the goats look up
       then bolt; the kill paddles and drops (054f); guirres circle, then come down to it.
     Dialogue: her thoughts, Ralena's Keilan when she brings a goat ("Keremi thunsiltha. Kehi, kivo.") and when one was
       left ("Keremi thunsilsen. Tolesaali molilsen. Hensi?"), all checked with tools/keilan/check.cjs.
     Sound: stones clacking on rock, the bleat of a hit goat, the band's alarm.
   Saves: prep16.hunt16 = {kills:[{kind,x,y,z,h,st,to?,rot16?}], told:{}} (st 'sold' with to 'dara' or 'castilian') and prep16.people16.op (both optional; old saves load).
   Frame rules: at most three goats and three lizards, with their state kept on the entity; one stone in flight, reused;
   scratch vectors reused; nothing allocated per frame; props are built once (C117_BUILD). Quarry beyond 90 m is left
   alone. Owner claudeA. */
HH.openHunt16=(()=>{
  const V=21,G=9.8;                     // [G] a strong overarm throw of a fist-sized stone, m/s; gravity.
  const ALERT=20,FLEE=12,SMELL=45;      // [G] metres: a goat looks up, a goat bolts, a goat smells her from downwind.
  const STUN=22;                        // [G] seconds a stunned goat lies before it gets up lame.
  const LEFT=40;                        // [G] metres: walk this far from a kill and it is left.
  const HOME=3;                         // metres from the door.
  const KG={goat:30,kid:12,lizard:.5};  // [G] live weight; meat is about half (054g [S]).
  const SUPPER={goat:900,kid:650,meat:900,lizard:220,none:120}; // kcal for Lisuna's share [G].
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
  // [hint, what she gets, her thought] for each buyer. [G] Dara ties the ferry knots, so cord; the Castilians have steel.
  const TRADE={
    dara:['Y / E · Trade it to Dara for cord','cord','Dara takes it at the door and gives me a coil of her good cord. She doesn’t ask why it isn’t going to Mother.'],
    castilian:['Y / E · Trade it to the Castilians','knife','The one with the beard weighs it with his eyes and gives me a small knife for it. He laughs at something. I don’t look back at the landing.']};
  const clock=p=>{const h=(phaseOf(p.tod)*24+6)%24;return (p.leg==='hunt16'?3:2)*24+(p.leg==='night16'&&h<12?h+24:h)};
  const daylight=p=>{const h=(phaseOf(p.tod)*24+6)%24;return h>6.8&&h<19.2};
  function rec(p){const r=p.hunt16??={kills:[],told:{}};r.kills??=[];r.told??={};return r}
  // One small slice of docs/plans/ISLAND-PEOPLE.md: [warmth, trust, respect] per person, a third to their house.
  const HOUSE={oren:'reed',ralena:'reed',tobin:'reed',willa:'hearth',ivo:'hearth',toma:'hearth',nessa:'hearth'};
  function view(p,who,w,t,r,spread=true){
    const o=(p.people16??={}).op??={};
    const add=(k,f)=>{const v=o[k]??=[0,0,0];v[0]+=w*f;v[1]+=t*f;v[2]+=r*f};
    add(who,1);
    if(spread)for(const k in HOUSE)if(k!==who&&HOUSE[k]===HOUSE[who])add(k,1/3);
  }

  // ---------- props, built once ----------
  C117_BUILD.stone16=d=>mbEll(d,[0,0,0],[.045,.035,.04],[.32,.3,.28],6,.15,3);
  C117_BUILD.mark16=d=>{for(let i=0;i<10;i++){const a=i*Math.PI/5;mbEll(d,[Math.sin(a)*.42,.03,Math.cos(a)*.42],[.06,.012,.035],[.92,.88,.76],4,0,i)}};
  C117_BUILD.offal16=d=>{
    mbEll(d,[0,.06,0],[.22,.07,.16],[.36,.07,.06],7,.25,5);mbEll(d,[.12,.05,.1],[.1,.05,.08],[.55,.42,.36],6,.2,6);
    mbEll(d,[-.14,.04,-.06],[.09,.04,.11],[.28,.05,.05],6,.2,7);
  };
  C117_BUILD.bundle16=d=>{mbEll(d,[0,0,0],[.2,.24,.13],[.42,.3,.2],8,.18,9);mbCyl(d,[-.2,.05,.08],[.2,.07,.08],.012,.012,4,[.25,.18,.11])};
  // The guirre: white, black flight feathers, a yellow face; wings out (soaring) or folded (on the ground).
  function guirre(d,open){
    const W=[.93,.9,.84],B=[.08,.07,.07],Y=[.92,.72,.2];
    mbEll(d,[0,0,0],[.12,.11,.3],W,7,.1,11);mbEll(d,[0,.05,-.3],[.06,.06,.08],Y,6,.05,12);mbEll(d,[0,.02,.36],[.1,.025,.14],W,5,.05,13);
    if(open)for(const s of [-1,1]){mbEll(d,[s*.38,.01,0],[.32,.025,.17],W,6,.05,14+s);mbEll(d,[s*.76,0,.04],[.17,.02,.14],B,6,.05,16+s)}
    else{for(const s of [-1,1])mbEll(d,[s*.1,.03,.08],[.05,.08,.28],B,6,.05,18+s);mbCyl(d,[0,-.1,0],[0,-.34,0],.03,.02,4,[.75,.68,.6])}
  }
  C117_BUILD.guirre16=d=>guirre(d,true);
  C117_BUILD.guirreSit16=d=>guirre(d,false);
  // Her rig: the aim and throw, the kneel, and a goat across her shoulders. Only while her island act runs.
  const POSE={k:'',t:0};
  HH.on('poseBones:pose',function(A,D,dn,o){
    if(!POSE.k||!dn||dn.castId!=='orig.lisuna'||o&&(o.fight||o.corpse63||o.carry63))return;
    if(!document.body.classList.contains('lisuna16')){POSE.k='';return}
    const k=POSE.k;
    if(k==='aim'){A.ra=2.35;A.rf=1.45;A.rz=.35;A.la=1.05;A.lf=.15;A.lz=-.05;A.T1[0]=.05}
    else if(k==='throw'){const u=Math.min(1,POSE.t/.32);A.ra=2.35-1.9*u;A.rf=1.45-1.25*u;A.rz=.35-.3*u;A.la=1.05-.7*u;A.lf=.3;A.T1[0]=.05-.32*u;A.H1[0]=-.12*u}
    else if(k==='kneel'){A.P0[0]=D.legLen*.55;A.legs=[.35,-2.3,1.55,-1.6];A.T1[0]=-.45;A.H1[0]=-.4;A.ra=1.0+.12*Math.sin(POSE.t*7);A.rf=.9;A.la=.85;A.lf=.7;A.lz=-.1;A.rz=.1}
    else if(k==='shoulder'){A.la=A.ra=2.25;A.lf=A.rf=1.75;A.lz=-.25;A.rz=.25;A.T1[0]=-.12;A.H1[0]=-.06}
    else if(k==='hand'){A.ra=.18;A.rf=.25;A.rz=.06}
  },{id:'claudeA/openHunt16:pose',owner:'claudeA',order:9160});

  // ---------- the animals: kept outside start, because the open day is rebuilt after every scene ----------
  let band=null,lizards=null,keyP=null,mix0=null,cur=null;
  const sounds={};
  if(HH.openBody16){HH.openBody16.MET.carry??=7;HH.openBody16.MET.dress??=4}
  const live=[];                        // the kill entities, by index into rec(p).kills
  function drop(e){if(!e)return;e.dead=true;const i=ents.indexOf(e);if(i>=0)ents.splice(i,1)}
  function clearAll(){
    if(band)for(const e of band.goats)if(!e.kill16)drop(e);
    if(lizards)for(const e of lizards)if(!e.kill16)drop(e);
    for(let i=0;i<live.length;i++){drop(live[i]);live[i]=null}
    band=lizards=null;
  }
  // Ground a goat can stand on from `from`, or NaN. Goats climb what she cannot.
  function top(x,z,from,climb){
    const fx=Math.floor(x),fz=Math.floor(z);
    if(fx<4||fz<4||fx>=SX-4||fz>=SZ-4)return NaN;
    const y=groundY(fx,fz)+1;
    if(y<=SEA+2||!standOK(fx,y,fz)||waterAt(fx+.5,y,fz+.5)||Math.abs(y-from)>climb)return NaN;
    return y;
  }
  const TRY=[0,.6,-.6,1.2,-1.2,1.9,-1.9,2.6,-2.6];
  function move(e,wx,wz,speed,dt,climb){
    const l=Math.hypot(wx,wz);
    if(!(l>1e-4)||speed<=0){e.vx=e.vz=0;return false}
    wx/=l;wz/=l;
    const step=speed*dt,base=Math.floor(e.y+.1);
    for(let i=0;i<TRY.length;i++){
      const c=Math.cos(TRY[i]),s=Math.sin(TRY[i]),dx=wx*c-wz*s,dz=wx*s+wz*c;
      const y=top(e.x+dx*Math.max(step,.35),e.z+dz*Math.max(step,.35),base,climb);
      if(y!==y)continue;
      e.x+=dx*step;e.z+=dz*step;e.y+=(c117Gy(e.x,e.z)+.02-e.y)*Math.min(1,dt*10);
      e.vx=dx*speed;e.vz=dz*speed;faceTo(e,dx,dz,6,dt);e.anim=(e.anim||0)+speed*dt*4.2;
      return true;
    }
    e.vx=e.vz=0;return false;
  }
  // The goats' slope: steep, broken ground far from the houses, the fold, the spring and Oren's pen, that she can reach.
  function findSlope(L,dry,reachable,p){
    const list=[];
    for(let r=60;r<=120;r+=8)for(let i=0;i<20;i++){
      const a=i*Math.PI/10+r*.21,q=dry(L.start.x+Math.sin(a)*r,L.start.z+Math.cos(a)*r);
      if(!q)continue;
      if(L.fold&&dist(q,L.fold)<35||L.spring&&dist(q,L.spring)<25||p.goats16&&dist(q,p.goats16)<35||L.aulinai&&dist(q,L.aulinai)<30)continue;
      let lo=1e9,hi=-1e9,ok=0;
      for(let j=0;j<8;j++){const b=j*Math.PI/4,y=groundY(Math.floor(q.x+Math.sin(b)*4),Math.floor(q.z+Math.cos(b)*4));if(y>SEA+2){ok++;lo=Math.min(lo,y);hi=Math.max(hi,y)}}
      if(ok<7)continue;
      // Guaniles keep to open crags, not the woods: count the trees round it.
      let trees=0;for(const tr of treeCanopies)if(!tr.felled&&Math.abs(tr.x-q.x)<14&&Math.abs(tr.z-q.z)<14)trees++;
      if(trees>3)continue;
      const s=Math.min(hi-lo,7)+(q.y-L.start.y)*.25-Math.abs(r-85)*.04-trees*1.5;
      list.push({x:q.x,y:q.y,z:q.z,s});
    }
    list.sort((a,b)=>b.s-a.s);
    for(let i=0;i<Math.min(8,list.length);i++)if(reachable(L.start,list[i])){const q=list[i];return {x:q.x,y:q.y,z:q.z}}
    return null;
  }
  function findRocks(L,dry){
    const out=[];
    for(let r=14;r<=46&&out.length<3;r+=4)for(let i=0;i<12&&out.length<3;i++){
      const a=i*Math.PI/6+r*.5,q=dry(L.start.x+Math.sin(a)*r,L.start.z+Math.cos(a)*r);
      if(!q||out.some(o=>dist(o,q)<9)||L.spring&&dist(q,L.spring)<6)continue;
      // A rock that stands up out of the ground: higher than what is round it.
      let n=0;for(let j=0;j<4;j++){const b=j*Math.PI/2;if(groundY(Math.floor(q.x+Math.sin(b)*1.5),Math.floor(q.z+Math.cos(b)*1.5))<Math.floor(q.y)-1)n++}
      if(n>=2)out.push(q);
    }
    return out;
  }
  function spawnBand(site){
    const goats=[];
    for(const [dx,dz,kind] of [[0,0,'goat'],[2.2,1.4,'kid'],[-1.8,2.4,'goat']]){
      const x=site.x+dx,z=site.z+dz,y=c117Gy(x,z);
      const e=spawnMob('goat72',x,y+.02,z);if(!e)continue;
      Object.assign(e,{lisuna16:1,guanil16:1,kind16:kind,coat82:goats.length===2?2:0,sz111:kind==='kid'?.62:1,onGround:true,
        hp16:kind==='kid'?1:2,mode16:'graze',t16:Math.random()*4,lame16:0,stun16:0,hx16:dx,hz16:dz,kill16:0});
      goats.push(e);
    }
    return {site,goats,scares:0,gone:false,look:0};
  }
  function spawnLizards(rocks){
    const out=[];
    for(const q of rocks){
      const e=spawnMob('lizard72',q.x,c117Gy(q.x,q.z)+.02,q.z);if(!e)continue;
      Object.assign(e,{lisuna16:1,kind16:'lizard',sz111:.55,onGround:true,hp16:1,mode16:'bask',hid16:0,rock16:q,kill16:0});
      out.push(e);
    }
    return out;
  }
  // A kill on the ground, drawn by the carcass code (054f: the fall, the paddling, the ragdoll, the guirres' share).
  function corpse(k){
    const e=spawnMob(k.kind==='lizard'?'lizard72':'goat72',k.x,k.y,k.z);if(!e)return null;
    Object.assign(e,{lisuna16:1,kind16:k.kind,sz111:k.kind==='kid'?.62:k.kind==='lizard'?.55:1,coat82:0,state:'dead',down72:true,hp:1,
      carcass72:{q:2,at:0,was:1},kill16:1,k16:k});   // k16: its record, so its rot (055zzzzb) survives a reload
    return e;
  }

  // ---------- one open day ----------
  function start(ctx,p,L,id,dry,reachable,save16){
    const keep=why=>HH.autosave16?.soon(why);   // a kill, a delivery, a sale: saved 1.5 s later (055zzzze)
    const R=rec(p),day2=id==='spring'||id==='dusk';
    if(keyP!==p){clearAll();live.length=0;keyP=p}
    if(!day2&&band){for(const e of band.goats)if(!e.kill16)drop(e);band=null}
    if(!day2&&lizards){for(const e of lizards)if(!e.kill16)drop(e);lizards=null}
    // Kills from before a reload come back where they lay.
    for(let i=0;i<R.kills.length;i++){
      const k=R.kills[i];
      if(!live[i]&&k.kind!=='meat'&&(k.st==='dead'||k.st==='down'||k.st==='carried'))live[i]=corpse(k);
    }
    if(day2&&!R.site&&dry)R.site=findSlope(L,dry,reachable,p)||null;
    if(day2&&!R.rocks&&dry)R.rocks=findRocks(L,dry);
    const S16={x:0,y:0,z:0,ox:0,oy:0,oz:0,vx:0,vy:0,vz:0,on:false,t:0,tg:null,near:9,end:''};          // the one stone
    const AIM={on:false,e:null,cool:0};
    const mix=ctx.island?.mix;
    if(mix!==mix0){mix0=mix;for(const k in sounds)delete sounds[k]}
    // Still carrying from before the scene that rebuilt the day.
    let carry=R.kills.findIndex(k=>k.st==='carried'),meat=carry>=0&&R.kills[carry].kind==='meat',line='',lineT=0,holdY=0,prevRT=false,dressing=-1,dressT=0,paced=false,finishT=0;
    function sound(name,src,at,range,vol){
      let s=sounds[name];
      if(!s){s=sounds[name]={a:new Audio(src),q:{x:0,y:0,z:0},v:null};try{s.v=mix?.add(s.a,s.q,range,vol)}catch(_){}}
      s.q.x=at.x;s.q.y=at.y;s.q.z=at.z;
      try{s.a.currentTime=0;s.a.play()?.catch?.(()=>{})}catch(_){}
    }
    function think(t,s=5){line=t;lineT=s}
    function kill(e,how){
      // e becomes a kill on record; its entity stays as the corpse.
      const k={kind:e.kind16,x:+e.x.toFixed(2),y:+e.y.toFixed(2),z:+e.z.toFixed(2),h:+clock(p).toFixed(2),st:how};
      R.kills.push(k);const i=R.kills.length-1;live[i]=e;e.kill16=1;e.k16=k;keep('kill');
      if(how==='dead')Object.assign(e,{state:'dead',down72:true,hp:1,carcass72:{q:2,at:0,was:1},vx:0,vz:0});
      return i;
    }
    function scare(x,z,r){
      if(!band)return;
      for(const e of band.goats){
        if(e.kill16||e.dead||e.mode16==='stun')continue;
        if(Math.hypot(e.x-x,e.z-z)<r){bolt(e);}
      }
    }
    function bolt(e){
      if(e.mode16==='flee')return;
      const dx=e.x-P.x,dz=e.z-P.z,l=Math.hypot(dx,dz)||1,a=Math.atan2(dx/l,dz/l)+(Math.random()-.5)*.9;
      e.mode16='flee';e.t16=3.5+Math.random()*1.5;e.px16=Math.sin(a);e.pz16=Math.cos(a);
      if(!band.look){band.look=1;band.scares++;sound('bleat','audio/fauna/goat-bleat.mp3',e,30,.9)}
    }
    // Where a stone leaves her hand, aimed at e (with a lead for its speed) or straight ahead.
    function launch(e){
      const hx=P.x-Math.sin(P.yaw)*.25,hz=P.z-Math.cos(P.yaw)*.25,hy=P.y+1.62;
      let yaw=P.yaw,pitch=.18,d=18;
      if(e){
        const ty=e.y+(e.kind16==='lizard'?.06:.42);
        let tx=e.x,tz=e.z;
        const d0=Math.hypot(tx-hx,tz-hz),tf=d0/(V*.95);
        tx+=(e.vx||0)*tf;tz+=(e.vz||0)*tf;
        d=Math.hypot(tx-hx,tz-hz);yaw=Math.atan2(-(tx-hx),-(tz-hz));
        const y=ty-hy,v2=V*V,disc=v2*v2-G*(G*d*d+2*y*v2);
        pitch=disc>=0?Math.atan((v2-Math.sqrt(disc))/(G*d)):Math.PI/4;
      }
      // How true the throw is: her focus, her hunger, a moving target, moving herself, how far.
      const stage=HH.openBody16?.stage(p)||'',f=(p.focus??100)/100;
      const sp=e?Math.hypot(e.vx||0,e.vz||0):0,me=Math.hypot(P.vx||0,P.vz||0);
      const sig=.008+.018*(1-f)+(stage==='weak'?.02:stage==='empty'?.01:0)+.01*Math.min(1,sp/4)+(me>.5?.012:0)+.0006*d;
      const n=()=>(Math.random()+Math.random()+Math.random()-1.5)*1.41;
      const sg=Math.max(.004,sig+(HH.unravel16?.aim?.()||0));   // shaking after a kill, or colder and steadier (055zzzzc)
      yaw+=n()*sg;pitch+=n()*sg*.8;
      S16.x=hx;S16.y=hy;S16.z=hz;S16.vx=-Math.sin(yaw)*Math.cos(pitch)*V;S16.vz=-Math.cos(yaw)*Math.cos(pitch)*V;S16.vy=Math.sin(pitch)*V;
      S16.on=true;S16.t=0;S16.tg=e||null;S16.near=9;S16.end='';S16.tdy=e?e.y-c117Gy(e.x,e.z):0;S16.pitch=pitch;
      P.stam=Math.max(0,(P.stam??100)-8);
      HH.openBody16?.spend(p,HH.openBody16.MET.fight,.05);
    }
    function hit(e){
      sound('clack','audio/sfx/stone-impact.mp3',e,24,.8);
      if(e.kind16==='lizard'){kill(e,'dead');think('The stone takes it on the rock. It doesn’t run.',4);return}
      e.hp16--;
      sound('bleat','audio/fauna/goat-bleat.mp3',e,34,1);
      if(e.hp16<=0||Math.random()<.3){
        e.mode16='stun';e.t16=STUN;e.vx=e.vz=0;Object.assign(e,{down72:true,state:'dead'});
        scare(e.x,e.z,40);
        think(e.kind16==='kid'?'The kid goes down. The others are already gone up the rocks.':'It goes down on its side. It isn’t dead. I have to get to it.',5);
      }else{
        e.lame16=1;bolt(e);e.t16=6;
        think('It stumbles and keeps going, on three legs.',4);
      }
    }
    // Her pole reaches them too, if she can get that close (055zzzzzn, 24 Dec): the point goes in and it is dead, not stunned.
    function jab(B){
      const A=HH.pole16?.act;if(!A||carry>=0||finishT>0||dressing>=0)return;
      const on=e=>{
        if(e.kill16||e.hid16)return;
        try{CBS.slash()}catch(_){}
        if(e.kind16==='lizard'){kill(e,'dead');think('The point pins it to the rock.',4);return}
        kill(e,'dead');sound('bleat','audio/fauna/goat-bleat.mp3',e,34,1);scare(e.x,e.z,40);
        think(e.kind16==='kid'?'The kid drops off the point. The others are already gone up the rocks.':'In behind the shoulder, the way Ivo showed me. It takes two steps and lies down.',5);
      };
      if(band&&A.find(B,band.goats,on))return;
      if(lizards)A.find(B,lizards,on);
    }
    function swept(cx,cy,cz){
      const ax=S16.ox,ay=S16.oy,az=S16.oz,dx=S16.x-ax,dy=S16.y-ay,dz=S16.z-az,l2=dx*dx+dy*dy+dz*dz;
      let u=l2>0?((cx-ax)*dx+(cy-ay)*dy+(cz-az)*dz)/l2:0;u=u<0?0:u>1?1:u;
      return Math.hypot(ax+dx*u-cx,ay+dy*u-cy,az+dz*u-cz);
    }
    function stoneStep(dt){
      if(!S16.on)return;
      for(let s=0;s<3;s++){
        const h=dt/3;
        S16.ox=S16.x;S16.oy=S16.y;S16.oz=S16.z;
        S16.vy-=G*h;S16.x+=S16.vx*h;S16.y+=S16.vy*h;S16.z+=S16.vz*h;S16.t+=h;
        // Swept: the whole step's path against each body, so a fast stone can't pass between two samples.
        if(band)for(const e of band.goats){
          if(e.kill16||e.dead||e.hidden)continue;
          const r=e.kind16==='kid'?.24:.32,d=swept(e.x,e.y+(e.kind16==='kid'?.3:.42),e.z);
          if(e===S16.tg&&d<S16.near)S16.near=d;
          if(d<r){S16.on=false;S16.end='hit';hit(e);return}
        }
        // A lizard (Gallotia, a hand and a half long with the tail) lies flat: its body is about 12 cm across with the stone.
        if(lizards)for(const e of lizards){
          if(e.kill16||e.hid16)continue;
          const d=swept(e.x,e.y+.06,e.z);if(e===S16.tg&&d<S16.near)S16.near=d;
          if(d<.12){S16.on=false;S16.end='hit';hit(e);return}
        }
        const gy=c117Gy(S16.x,S16.z);
        // A trunk, a crown or a cardón in the way stops it (the same drawn shapes the lens test uses, 055zzzb).
        const tree=s===2&&typeof lisunaLensRoom==='function'&&lisunaLensRoom(S16.x,S16.y,S16.z)<-.05;
        if(S16.y<gy+.03||S16.t>4||tree){
          S16.on=false;S16.end=tree?'tree':S16.t>4?'far':'ground';
          if(S16.t<=4){sound('clack','audio/sfx/stone-impact.mp3',S16,28,.7);scare(S16.x,S16.z,14);
            if(lizards)for(const e of lizards)if(!e.kill16&&Math.hypot(e.x-S16.x,e.z-S16.z)<4)e.mode16='hide'}
          return;
        }
      }
    }
    // ---------- the band ----------
    function bandStep(dt){
      const B=band;if(!B)return;
      const crouch=typeof CB!=='undefined'&&CB.crouch,sp=Math.hypot(P.vx||0,P.vz||0),loud=P.sprint&&sp>2.2;
      let wind=0;
      try{const W=WEB16.W;if(W.spd>.15){const dx=-Math.sin(W.dirFrom),dz=Math.cos(W.dirFrom);wind=dx;B.wx=dx;B.wz=dz}}catch(_){}
      B.look=Math.max(0,B.look-dt);
      let away=0,left=0;
      for(const e of B.goats){
        if(e.kill16||e.dead)continue;
        left++;
        const dx=e.x-P.x,dz=e.z-P.z,d=Math.hypot(dx,dz)||1e-3;
        if(d>90){e.vx=e.vz=0;continue}
        if(e.mode16==='stun'){
          if((e.t16-=dt)<=0){e.mode16='flee';e.lame16=1;e.t16=8;e.down72=false;e.state='wander';think('It gets up. It’s going.',3)}
          continue;
        }
        // Lame, alone and out of her reach: it goes up into the rocks to die.
        if(B.gone&&e.lame16&&d>40){kill(e,'lost');live[R.kills.length-1]=null;drop(e);think('The lame one is up where I can’t follow. It will die up there.',6);continue}
        // Downwind of her, a goat has her scent long before it sees her.
        const smell=wind&&d<SMELL&&(dx*B.wx+dz*B.wz)/d>.75;
        const alert=(crouch?ALERT*.5:ALERT)*(loud?1.6:1),flee=(crouch?FLEE*.5:FLEE)*(loud?1.5:1);
        if(e.mode16!=='flee'&&(d<flee||smell)){bolt(e);if(smell&&!R.told.wind){R.told.wind=1;think('They have my scent. The wind is behind me.',4)}}
        if(e.mode16==='flee'){
          e.t16-=dt;
          const speed=(e.lame16?2.1:e.kind16==='kid'?4.2:5)*(e.t16>0?1:.4);
          // Away and up: goats go for the rocks.
          if(!move(e,e.px16,e.pz16,speed,dt,1.9)){const a=Math.atan2(e.px16,e.pz16)+(Math.random()<.5?1.2:-1.2);e.px16=Math.sin(a);e.pz16=Math.cos(a)}
          if(e.t16<=-3){e.mode16='graze';e.hx16=e.x-B.site.x;e.hz16=e.z-B.site.z}
          if(Math.hypot(e.x-B.site.x,e.z-B.site.z)>70)away++;
        }else if(d<alert){
          e.mode16='look';e.vx=e.vz=0;faceTo(e,-dx,-dz,3,dt);
        }else{
          e.mode16='graze';
          if((e.t16-=dt)<=0){e.t16=3+Math.random()*5;e.gx16=Math.random()-.5;e.gz16=Math.random()-.5}
          const hx=B.site.x+e.hx16-e.x,hz=B.site.z+e.hz16-e.z;
          if(Math.hypot(hx,hz)>6)move(e,hx,hz,.7,dt,1.9);else if(e.t16>2)move(e,e.gx16,e.gz16,.35,dt,1.9);else e.vx=e.vz=0;
        }
      }
      // Three times frightened, or run far off: the band is up the cliff for the day. A lamed goat goes with them, to die there.
      if(!B.gone&&(B.scares>=3||away>0&&away>=left)){
        B.gone=true;
        for(const e of B.goats){
          if(e.kill16||e.dead||e.mode16==='stun')continue;
          if(e.lame16){kill(e,'lost');live[R.kills.length-1]=null;think('The lame one went with them, up where I can’t follow. It will die up there.',6)}
          drop(e);
        }
        if(lineT<=0)think('They’re gone up the cliff. They won’t come down again today.',4);
      }
    }
    function lizardStep(dt){
      if(!lizards)return;
      const h=(phaseOf(p.tod)*24+6)%24,warm=h>9.5&&h<17.5;
      for(const e of lizards){
        if(e.kill16)continue;
        const d=dist(P,e),crouch=typeof CB!=='undefined'&&CB.crouch;
        if(!warm||e.mode16==='hide'||d<(crouch?2.2:5)){e.mode16='hide';e.hid16=(e.hid16||0)+dt}
        if(e.mode16==='hide'){e.hidden=e.hid16>.6;if(warm&&d>14&&e.hid16>20){e.mode16='bask';e.hid16=0;e.hidden=false}}
      }
    }
    // ---------- carrying and the kill ----------
    function carried(){return carry>=0?live[carry]:null}
    function place(e,dt){
      const k=R.kills[carry],sw=Math.sin(performance.now()/1000*7.5)*.03*Math.min(1,Math.hypot(P.vx||0,P.vz||0)/2);
      if(k.kind==='lizard'){
        e.x=P.x-Math.sin(P.yaw)*.1-Math.cos(P.yaw)*.32;e.z=P.z-Math.cos(P.yaw)*.1+Math.sin(P.yaw)*.32;e.y=P.y+.62+sw;e.yaw=P.yaw;
      }else{e.x=P.x+Math.sin(P.yaw)*.06;e.z=P.z+Math.cos(P.yaw)*.06;e.y=P.y+(k.kind==='kid'?1.22:1.12)+sw;e.yaw=P.yaw+Math.PI/2}
      e.hold111=1;e.vx=e.vz=0;
    }
    function nearestKill(r){
      let best=-1,bd=r;
      for(let i=0;i<R.kills.length;i++){
        const k=R.kills[i],e=live[i]||(k.kind==='meat'?k:null);
        if(!e||!(k.st==='dead'||k.st==='down'))continue;
        const d=dist(P,e);if(d<bd&&Math.abs(P.y-e.y)<2){bd=d;best=i}
      }
      return best;
    }
    function nearestStunned(){
      if(!band)return null;
      for(const e of band.goats)if(e.mode16==='stun'&&!e.kill16&&!e.dead&&dist(P,e)<2.2)return e;
      return null;
    }
    // ---------- selling a kill (Jessie, 21 Dec: "Both") ----------
    // A kill can go to another hearth (Dara's, the Potter's House) or to the Castilians on the beach, for a tool she can
    // use in the attempt (the cord, the knife; 055zzzt). Either way it goes around Mother and Willa, who cut a kill for
    // the house, and it counts against her whoever buys it (UNRAVEL16, 055zzzzc): the island is not hers to sell.
    // Their landing (site.land), not the black sand (site.beach), where the second strand is found (055zzzc).
    const site=ctx.island?.site,shore=site&&(site.land||site.beach);
    function trader(k){
      if(k.kind==='lizard'||!daylight(p))return '';
      const no=k.refused16;
      if(L.dara&&no!=='dara'&&dist(P,L.dara)<HOME+1&&Math.abs(P.y-L.dara.y)<2)return 'dara';
      if(shore&&no!=='castilian'&&dist(P,shore)<9)return 'castilian';
      return '';
    }
    // r: {n bundles, pay 'coin'|'goods', item, coin}. Selling part of a kill keeps the rest on her shoulders.
    function sell(who,r){
      const i=carry,k=R.kills[i],e=live[i],all=HH.trade16?.PORTIONS[k.kind]||1;
      k.to=who;k.soldN=Math.min(all,(k.soldN||0)+r.n);
      if(k.soldN>=all){k.st='sold';drop(e);live[i]=null;carry=-1;meat=false;POSE.k=''}
      if(r.item&&!p.items.includes(r.item))p.items.push(r.item);
      if(r.coin)p.coin16=(p.coin16||0)+r.coin;
      if(who==='dara')view(p,'dara',.3,0,0,false);
      sound('coin','audio/sfx/metal.mp3',P,12,.5);
      const T=TRADE[who],part=k.st!=='sold'?' I still have the rest on my shoulders.':'';
      think((r.pay==='coin'?'He counts the coins into my palm, each with their king on it. He doesn’t look at me while he does it.':T[2])+part,8);
      HH.unravel16?.sold(i,who);keep('sold');
    }
    function dealt(who,r){
      if(r.act==='refused'){R.kills[carry].refused16=who;keep('refused');think('He waves me off and turns his back. I stand there with the goat on my shoulders like a fool.',7);return}
      if(r.act==='deal')sell(who,r);
    }
    // Home: Mother and Willa cut it. Asking for supplies is the hunter's right in their own system (horaa, a debt).
    function hearthDone(r){
      if(r.act!=='give'&&r.act!=='ask')return;
      deliver();
      if(r.act==='ask'){
        p.horaa16=(p.horaa16||0)+1;
        const it=['flint','cord'].find(x=>!p.items.includes(x));
        if(it)p.items.push(it);
        think(it?'“Take the '+it+'.” Mother puts it in my hand without looking. “Bring the next one home too.”':'Mother looks at the empty shelf. “There is nothing to spare, kivo. Next time.”',7);
      }
    }
    function deliver(){
      const k=R.kills[carry],e=live[carry];
      k.st='home';drop(e);live[carry]=null;carry=-1;keep('home');
      const who=meat||k.kind!=='lizard';
      if(who){view(p,'ralena',.5,0,1);view(p,'oren',0,0,1,false);for(const n of ['willa','ivo','toma','nessa'])view(p,n,.3,0,0,false)}
      else view(p,'tobin',.4,0,.2,false);
      think(k.kind==='lizard'?'Mother turns the tesumal over in her hand. “Your brother will want the tail.”':
        (meat?'Mother unrolls the hide on the flat stone and looks at the meat for a long time. ':'Mother takes it by the horns and finds the mark of the stone. ')+
        '“Keremi thunsiltha. Kehi, kivo.” A goat, killed. I see it. Good, child.',7);
      meat=false;
    }
    // Passing her own left kill as it rots (055zzzzb): one thought per stage, once.
    const ROTSAY={bloat:'The goat I left is swelling in the sun. Its legs stand out stiff.',active:'The flies found it before anyone did. I can smell it from here.',
      advanced:'There is hardly any goat left. Just the shape of one, gone black.',remains:'Bones and hide where I left it. I did that.',leather:'Dried to leather where I left it. Even the guirres are done with it.'};
    const ROTSAYL={bloat:'The tesumal I left has gone soft and swollen on its stone.',active:'Ants all over the tesumal I left.',advanced:'The tesumal is a dark smear on the stone now.',
      remains:'Little bones on the stone. That was a tesumal.',leather:'The tesumal dried flat on its stone, like a leaf.'};
    function rotCheck(){
      const A=HH.animalRot16;if(!A)return;
      for(let i=0;i<R.kills.length;i++){
        const k=R.kills[i],e=live[i];if(!e||k.st!=='dead'||!R.told['left'+i]||dist(P,e)>14)continue;
        const st=A.stageOf(e);if(st==='fresh'||R.told['rot'+i+st])continue;
        R.told['rot'+i+st]=1;think((k.kind==='lizard'?ROTSAYL:ROTSAY)[st]||'',6);return;
      }
    }
    function leftCheck(){
      rotCheck();
      for(let i=0;i<R.kills.length;i++){
        const k=R.kills[i],e=live[i]||(k.kind==='meat'?k:null);
        if(!e||k.st!=='dead'||i===carry||R.told['left'+i])continue;
        if(dist(P,e)>LEFT){
          R.told['left'+i]=1;
          const first=!R.told.left;R.told.left=1;
          think((k.kind==='lizard'?'I leave the tesumal on its stone.':k.meat?'I leave the meat on the hide.':'I leave the goat where it fell.')+
            (first?' Someone will find it. On this island, someone always finds it.':' The guirres will have it.'),7);
        }
      }
    }
    // ---------- per frame ----------
    function tick(dt,leg,b,held,use,yDown,busy){
      if(lineT>0)lineT-=dt;
      POSE.t+=dt;
      if(busy){AIM.on=false;POSE.k=carry>=0?(R.kills[carry].kind==='lizard'?'hand':'shoulder'):'';return false}
      const lt=!!b[6]||held.has('KeyG'),rt=!!b[7]||held.has('KeyF'),rtPress=rt&&!prevRT;prevRT=rt;
      if(day2){
        if(!band&&R.site&&dist(P,R.site)<85&&!R.bandGone)band=spawnBand(R.site);
        if(band&&band.gone)R.bandGone=1;
        if(!lizards&&R.rocks?.length)lizards=spawnLizards(R.rocks);
      }
      route(leg);
      let consumed=false;
      // Finishing a stunned goat.
      if(finishT>0){
        finishT-=dt;POSE.k='kneel';P.vx=P.vz=0;
        if(finishT<=0){finishT=0;POSE.k=''}
        leg.hint='…';return true;
      }
      // Dressing it where it fell: hold Y.
      if(dressing>=0){
        const e=live[dressing];
        if(!yDown||!e||dist(P,e)>2.6){dressing=-1;dressT=0;POSE.k=''}
        else{
          dressT+=dt;POSE.k='kneel';P.vx=P.vz=0;leg.hint='Dressing it… '+Math.min(100,Math.round(dressT/3*100))+'%';
          if(dressT>=3){
            const k=R.kills[dressing];
            k.st='dressed';k.meat=1;drop(e);live[dressing]=null;
            // The guts stay. The meat and hide come with her.
            R.kills.push({kind:'meat',x:k.x,y:k.y,z:k.z,h:+clock(p).toFixed(2),st:'carried',from:dressing,meat:1});
            carry=R.kills.length-1;live[carry]=null;meat=true;
            p.tod=(p.tod+30/1440)%1;HH.openBody16?.spend(p,HH.openBody16.MET.dress,30);
            think('I open it with the flake the way Oren showed me and leave what we can’t eat for the guirres. The meat goes in the hide.',6);
            dressing=-1;dressT=0;POSE.k='';
          }
          return true;
        }
      }
      stoneStep(dt);
      bandStep(dt);
      lizardStep(dt);
      // Carrying.
      const c=carried();
      if(carry>=0&&HH.trade16?.open){P.vx=P.vz=0;leg.hint='';HH.trade16.input(dt,b,held);return true}
      if(carry>=0){
        const k=R.kills[carry];
        if(c)place(c,dt);
        POSE.k=k.kind==='lizard'?'hand':meat?'':'shoulder';
        leg.pace=k.kind==='goat'?.7:k.kind==='kid'?.85:k.kind==='meat'?.88:1;paced=true;
        const home=L.start&&dist(P,L.start)<HOME&&Math.abs(P.y-L.start.y)<2,buyer=home?'':trader(k);
        leg.hint=home?'Y / E · Give it to Mother':buyer?TRADE[buyer][0]:(k.kind==='meat'?'Carrying the meat':k.kind==='lizard'?'Carrying the tesumal':'Carrying the '+(k.kind==='kid'?'kid':'goat'))+'     Y / E · Put it down';
        // A thought never hides what Y would do at the door.
        if(lineT>0&&!home&&!buyer)leg.hint=line;
        const T16=HH.trade16;
        if(use){
          consumed=true;
          // The trade and sharing screens (055zzzzd); without them, the old one-press give and trade.
          if(home)T16&&k.kind!=='lizard'?T16.show('hearth',k,hearthDone):deliver();
          else if(buyer)T16?T16.show(buyer,k,r=>dealt(buyer,r)):sell(buyer,{n:99,pay:'goods',item:TRADE[buyer][1],coin:0});
          else{
            k.st='dead';k.x=+P.x.toFixed(2);k.z=+P.z.toFixed(2);k.y=+(c117Gy(P.x,P.z)+.02).toFixed(2);
            if(c){c.hold111=0;c.x=k.x;c.y=k.y;c.z=k.z}
            carry=-1;meat=false;POSE.k='';
          }
        }
        return consumed;
      }
      if(paced){leg.pace=undefined;paced=false}
      // A stunned goat: finish it.
      const st=nearestStunned();
      if(st){
        leg.hint='Y / E · Finish it';
        if(use){
          kill(st,'dead');finishT=1.3;POSE.k='kneel';POSE.t=0;
          think('I put my knee on its neck and cut, the way Oren does it. It’s quick.',5);
        }
        return use;
      }
      // A kill at her feet.
      const ki=nearestKill(2.4);
      if(ki>=0&&!AIM.on){
        const k=R.kills[ki];
        leg.hint=k.kind==='goat'?'Y / E · Lift it onto my shoulders     Hold Y · Dress it here':'Y / E · Pick it up'+(k.kind==='kid'?'     Hold Y · Dress it here':'');
        if(yDown){holdY+=Math.min(dt,.05);if(holdY>.45&&k.kind!=='lizard'&&k.kind!=='meat'){dressing=ki;dressT=0;holdY=0;return true}}
        else{
          if(holdY>0&&(holdY<=.45||k.kind==='lizard'||k.kind==='meat')){carry=ki;k.st='carried';meat=k.kind==='meat';POSE.k='';holdY=0;return true}
          holdY=0;
        }
        return yDown||use;
      }
      holdY=0;
      // Aim and throw.
      AIM.cool=Math.max(0,AIM.cool-dt);
      AIM.on=lt;
      if(lt){
        P.sprint=false;leg.pace=.55;paced=true;
        POSE.k=AIM.cool>0?'throw':'aim';
        let best=null,ba=.25;
        const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw);
        const pick=e=>{if(!e||e.kill16||e.dead||e.hidden)return;const dx=e.x-P.x,dz=e.z-P.z,d=Math.hypot(dx,dz);if(d>32||d<1)return;
          const a=Math.acos(Math.max(-1,Math.min(1,(dx*fx+dz*fz)/d)));if(a<ba){ba=a;best=e}};
        if(band)for(const e of band.goats)pick(e);
        if(lizards)for(const e of lizards)pick(e);
        AIM.e=best;
        leg.hint=best?(best.kind16==='lizard'?'A tesumal on the rock':best.kind16==='kid'?'The kid':'A guanil')+'     RT / F · Throw':'RT / F · Throw';
        if(rtPress&&!AIM.cool&&!S16.on){launch(best);AIM.cool=.6;POSE.k='throw';POSE.t=0}
      }else{
        AIM.e=null;
        if(POSE.k==='aim'||POSE.k==='throw'&&POSE.t>.4)POSE.k='';
      }
      leftCheck();
      if(lineT>0&&!(carry>=0&&/^Y \/ E/.test(leg.hint||'')))leg.hint=line;   // never over what Y would do with a kill in her arms
      return false;
    }
    // ---------- drawing (inside the open day's cast hook) ----------
    function draw(){
      try{HH.animalRot16?.c117Marks()}catch(_){}
      if(shore&&daylight(p)&&dist(P,shore)<45){                // the Castilian who buys at their landing (055zzzzd)
        const gy=c117Gy(shore.x,shore.z);try{c117Cast('Diego',shore.x,gy,shore.z,c117Yaw(P.x-shore.x,P.z-shore.z),'watch',{talk:!!HH.trade16?.open})}catch(_){}
      }   // the stain and flies on carcasses rotting near her (055zzzzb)
      if(S16.on)c117Put('stone16',c117TRS(S16.x,S16.y,S16.z,S16.t*9));
      if(AIM.on&&AIM.e)c117Put('mark16',c117TRS(AIM.e.x,c117Gy(AIM.e.x,AIM.e.z)+.03,AIM.e.z,performance.now()/900));
      if(carry>=0&&meat)c117Put('bundle16',c117TRS(P.x+Math.sin(P.yaw)*.22,P.y+1.15,P.z+Math.cos(P.yaw)*.22,P.yaw));
      const now=clock(p),T=performance.now()/1000;
      for(let i=0;i<R.kills.length;i++){
        const k=R.kills[i];
        if(k.st==='dressed'&&Math.hypot(P.x-k.x,P.z-k.z)<60)c117Put('offal16',c117TRS(k.x,c117Gy(k.x,k.z),k.z,i));
        if(k.kind==='meat'&&k.st==='dead'&&Math.hypot(P.x-k.x,P.z-k.z)<60)c117Put('bundle16',c117TRS(k.x,c117Gy(k.x,k.z)+.12,k.z,i,Math.PI/2));
        if(k.st!=='dead'&&k.st!=='dressed')continue;
        const age=now-k.h,e=live[i];
        if(age<1||k.kind==='lizard'&&k.st==='dead'&&age<2)continue;
        // The guirres: circling after an hour in daylight, down on it after two and a half.
        if(Math.hypot(P.x-k.x,P.z-k.z)>140)continue;
        const n=k.st==='dressed'?1:k.kind==='lizard'?1:2,gy=c117Gy(k.x,k.z);
        if(age<2.5||!daylight(p)&&age<10){
          if(!daylight(p))continue;
          for(let j=0;j<n;j++){const a=T*.35+j*2.6+i,r=9+j*3;c117Put('guirre16',c117TRS(k.x+Math.sin(a)*r,gy+22+j*4+Math.sin(T*.5+j)*1.5,k.z+Math.cos(a)*r,a+Math.PI/2,0,.38))}
        }else{
          for(let j=0;j<n;j++){const a=j*2.3+i,r=.9+.3*j;c117Put('guirreSit16',c117TRS(k.x+Math.sin(a)*r,gy+.34,k.z+Math.cos(a)*r,a+Math.PI+Math.sin(T*1.3+j)*.4,Math.sin(T*2.1+j)>.6?.5:0))}
          if(e&&k.st==='dead')e.eaten111=Math.min(.7,(age-2.5)/8);
        }
      }
    }
    function menu(choices,back){
      if(!day2||!R.site||R.bandGone||p.tod>.62)return;
      const on=p.route==='hunt';
      choices.push([on?'Leave the wild goats':'Go up after the wild goats',()=>{p.route=on?'':'hunt';back()}]);
    }
    function route(leg){
      if(p.route!=='hunt')return;
      if(!R.site||R.bandGone||carry>=0){p.route='';return}
      leg.noPin=false;leg.target=R.site;leg.goal='The guaniles on the high slope';
      if(dist(P,R.site)<30)p.route='';
    }
    return cur={tick,draw,menu,kill,think,jab,get busy(){return AIM.on||carry>=0||finishT>0||dressing>=0||!!HH.trade16?.open},get carrying(){return carry>=0},get speaking(){return lineT>0},get aiming(){return AIM.on},
      trace:()=>({site:R.site,coin:p.coin16||0,shore:shore?{x:shore.x,z:shore.z}:null,items:p.items.slice(),rocks:R.rocks?.length||0,kills:R.kills.map(k=>k.kind+':'+k.st),carry,meat,stone:S16.on,shot:{near:+S16.near.toFixed(2),end:S16.end,to:S16.tg?.kind16||'',tdy:+(S16.tdy||0).toFixed(2),pitch:+(S16.pitch||0).toFixed(3),at:[+S16.x.toFixed(2),+S16.y.toFixed(2),+S16.z.toFixed(2)],tg:S16.tg?[+S16.tg.x.toFixed(2),+S16.tg.y.toFixed(2),+S16.tg.z.toFixed(2)]:null},aimAt:AIM.e?.kind16||'',
        band:band&&{gone:band.gone,scares:band.scares,goats:band.goats.map(e=>[e.kind16,e.mode16,+dist(P,e).toFixed(1),e.hp16])},
        lizards:lizards&&lizards.map(e=>[e.mode16,!!e.hidden,+dist(P,e).toFixed(1),!!e.kill16]),op:p.people16?.op||null,pose:POSE.k})};
  }

  // ---------- the third morning: what the house ate, and what was found ----------
  function supper(p){
    if(!p)return '';
    const R=rec(p);if(R.told.supper)return R.told.supper;
    // What she is still carrying when she comes in for the night is home with her.
    const home=R.kills.filter(k=>k.st==='home'||k.st==='carried'),kinds=new Set(home.map(k=>k.kind));
    const goat=kinds.has('goat')||kinds.has('meat'),kid=kinds.has('kid'),liz=kinds.has('lizard');
    let text='',kcal=SUPPER.none;
    if(goat||kid){
      kcal=goat?SUPPER.goat:SUPPER.kid;
      text=(kinds.has('meat')?'Last night Mother cut the meat on the flat stone and pegged the hide out by the door. ':'Last night Mother skinned the '+(goat?'goat':'kid')+' on the flat stone by the door. ')+
        'She sent a leg to Willa’s hearth before she let anyone eat. Oren cracked a bone for the marrow and looked at me like I was someone new.\n\n“Lauve.” Full. Tobin said it twice, to make me laugh.\n\n';
    }else if(liz){
      kcal=SUPPER.lizard;
      text='We roasted the tesumal on the embers. It isn’t much meat. Tobin had the tail, and he made a show of it.\n\n';
    }else text='Supper was gofio and water and nothing in it. Mother made mine thicker than hers and thought I didn’t see.\n\n';
    const B=HH.openBody16;
    if(B){B.MEALS.supper16=kcal;B.meal(p,'supper16')}
    // What was left, and who found it.
    const left=R.kills.filter(k=>k.st==='dead'),lost=R.kills.filter(k=>k.st==='lost');
    const goats=left.filter(k=>k.kind!=='lizard').length,lizards=left.length-goats;
    if(goats){
      view(p,'oren',0,-.5,-1.5);if(goats>1)view(p,'ralena',-1,0,0,false);
      text+='“Oren came past before it was light.” Mother doesn’t look up from the bread. “Keremi thunsilsen. Tolesaali molilsen. Hensi?” A goat killed, he says. The guirres ate. Why?\n\n'+
        'She waits. “He asked me if my daughter throws stones at things she doesn’t want.”\n\n';
    }
    if(lizards){view(p,'tobin',0,0,-.5,false);text+='“Tesumal thunsilsen.” Tobin found a tesumal dead on a stone by the path, its head broken. He put it under the stone. He didn’t say anything to me about it, which is worse.\n\n'}
    if(lost.length){view(p,'oren',0,0,-.5,false);text+='Oren saw tolesaali over the high rocks this morning. More than one. He didn’t say why that made him look at me.\n\n'}
    R.told.supper=text;
    return text;
  }
  // Into the island's memory, for Mateo's time (remember68 per person, event71 for the record).
  function remember(p,note){
    if(!p?.hunt16)return;
    const K=p.hunt16.kills,home=K.filter(k=>k.st==='home').length,left=K.filter(k=>k.st==='dead'&&k.kind!=='lizard').length;
    if(home)note('Mira Vale','Lisuna fed the house the second night. She carried it home herself.');
    if(left)note('Oren Clay','Lisuna stoned a goat on the high slope and left it to the guirres.');
    try{event71('hunt16',{kills:K.length,home,left,lost:K.filter(k=>k.st==='lost').length})}catch(_){}
  }
  // QA: the current day's trace, and its animals (tests/lisuna-cinema-play.cjs PART=stones).
  return {start,supper,remember,busy:()=>!!cur?.busy,jab:B=>cur?.jab(B),view,KG,SUPPER,clock,trace:()=>cur?.trace(),say:(t,s)=>cur?.think?.(t,s),debug:()=>({band,lizards,live,kill:(e,how)=>cur?.kill?.(e,how)})};
})();
