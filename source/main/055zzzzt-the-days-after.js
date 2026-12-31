/* =====================================================================================================================
   055zzzzt (HH.stepsAfter16): the days after Two Steps Out. Cues H19 to H22 of the script Jessie approved on
   22 Dec 2026 (docs/scripts/lisuna/later/two-steps-out); the night itself is 055zzzzq.
   What: one record, CAMP70.twoSteps16, holds what Lisuna did and said that night, and everything after reads it.
     - Tavi, if she was carried home: a headache for days, eyes shut in the shade, words gone. What she says to Lisuna
       depends on whether Lisuna tried to free Hesa and on what she told the family. She forgives her, much later, sideways.
     - Hesa, and Tavi if she was left: their bodies are where they died. They go through every stage, the birds and the
       animals come, and in the end there are bones, a headcloth, one shoe. The game never points at them.
     - The family, if they know: the next low water in daylight, five of them, poles and a rope. Lisuna can go with them.
     - Soren, if he was told the store was empty: two bowls at the last trees every evening. He can be told late.
     - Nothing on the rocks is offered: she can sit there, bury them alone in the dark, or never go. If nobody says
       anything, Ivo sees the guirres and reads the ground.
   Why: Jessie, 22 Dec: "you could see them rotting on the island after for days until eventually the animals eat them";
   "anyone who dies in a mission and isn't picked up will be left to rot" (ROT16, mission16); "make sure that your choice
   reflect in all outcomes"; she forgives her "but not anytime soon".
   Research: decay stages, vultures within a day, scattering [S] 055zzf and docs/CANARY-YEAR.md; two low waters a day [S]
   055j; days of headache, sickness, dislike of light and lost words after a blow to the head [S] NHS, search summary;
   five people and poles to free a foot in daylight, five days before Ivo finds them, forty days before the tune, the
   crabs and the number of birds [G]. Lines marked "mine" in docs/plans/TWO-STEPS-OUT-BUILD.md are waiting for Jessie.
   Mateo's side: Gil's bed is empty in the morning. Arkaitz answers one question, if he is asked. The camp's dog.
   Saves: everything is in CAMP70.twoSteps16, optional; old saves have none. The bodies are put back from it on load.
   Frame rules: nothing runs unless the record exists; the day's bookkeeping runs every two seconds; birds and crabs are
   stateless (their places come from the clock) and drawn only within sight; the bodies are drawn only within 65 m.
   ===================================================================================================================== */
HH.stepsAfter16=(()=>{
  const {sin,cos,atan2,sign,PI,min,max,abs,hypot,floor}=Math,unit=x=>clamp(x,0,1);
  const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z),yaw=(a,b)=>c117Yaw(b.x-a.x,b.z-a.z);
  const STATS={err:'',drawn:0,birds:0};
  const IVO=5,LATE=9,HUM=20,FORGIVE=40;   // days. [G]
  const fail=err=>{STATS.err=String(err&&err.stack||err).slice(0,500)};
  const rec=()=>{try{return CAMP70.twoSteps16||null}catch(_){return null}};
  const site=()=>{const s=CAMP70.goatCliffs16;return s&&!s.none?s:null};
  const person=n=>{try{return villagers().find(e=>e.v?.name===n&&!e.dead)||null}catch(_){return null}};
  const hourOf=t=>(phaseOf(t)*24+6)%24,todOf=h=>{const f=(((h-6)/24)%1+1)%1;return f<.5?f*1.2:.6+(f-.5)*.8};
  const days=T=>dayCount-T.day;
  let run=null;   // Lisuna's open day while it is being walked
  // ---------- the night is over: what it leaves ----------
  function settle(story){
    const R=story?.steps16,s=site();if(!R||!s||rec())return;
    const by=HH.twoSteps16.sisters(),two=HH.two1125,tried=R.used.length>1||R.used.includes('pole'),D=dayCount,carried=!!R.carriedTavi;
    const T=CAMP70.twoSteps16={v:1,day:D,said:R.said||'silence',tried,hands:R.handsTorn||0,pole:!!R.poleLeft,name:!!R.heardName,far:!!R.askedHowFar,pleas:R.pleas||0,
      falls:R.falls||0,putDown:R.putDown||0,turnedBack:!!R.turnedBack,carried,known:0,how:'',fetch:0,believes:false,keeps:false,supper:0,ivo:0,
      tv:0,bed:'house',bowls:0,sat:0,rest:0,seen:{},bodies:[],buried:'',names:{hesa:by.hesa?.v.name||'Hesa',tavi:by.tavi?.v.name||'Tavi'},
      hid:{c:R.cold||0,f:R.falls||0,r:0,o:-1}};   // hid: script §14, for the makers. Never shown, never hinted at.
    if(T.said==='lie'){if(!carried)T.believes=true;else if(tried)T.keeps=true;else T.supper=1}
    else{T.known=D;T.how=T.said==='truth'?'truth':carried?'tavi':'silence';T.fetch=D+1;if(!carried&&T.said==='silence')T.ivo=D+1}
    // The two of them, where they died.
    const S={x:s.stone[0],z:s.stone[2]},E={x:s.exit[0],z:s.exit[2]},l=max(.1,dist(S,E)),u={x:(E.x-S.x)/l,z:(E.z-S.z)/l},a=yaw(S,E);
    if(by.hesa)lay(T,'hesa',by.hesa,S.x,S.z,a,carried?'the sea':'Arkaitz',4);
    if(by.tavi&&!carried)lay(T,'tavi',by.tavi,S.x+u.x*1.25-u.z*.35,S.z+u.z*1.25+u.x*.35,a+PI*.62,'Gil',3);
    if(by.tavi&&carried){
      two.release(by.tavi);const k=two.person('Soren Moss')||two.person('Tobin Moss');two.goHome(by.tavi,k);
      const r=two.rec(by.tavi);if(r)r.steps16=1;by.tavi.v.job=null;
      if(k){const h=propById(k.v.home),q=h&&freeSpot(h.cx,h.cz,2,7);if(q){by.tavi.x=q.x;by.tavi.y=q.y;by.tavi.z=q.z;by.tavi.v.path=null}}
    }
    const t=two.live();t.rescueAt=0;t.kinDone=t.kinDone||'taken';for(const k of ['ready','heard','kin'])t[k]=t[k]||D;   // she knows where she is, and so do they
    
    try{scapegoat72('The islanders took the steward’s two women in the night.',4)}catch(_){}
    try{campaignEvent70('steps16','The bar was off the store door in the morning and there was nobody inside. '+T.names.hesa+' and '+T.names.tavi+' are gone.')}catch(_){}
    bind();if(carried)places();   // worked out now, while the screen is dark (about half a second)
    // Mateo wakes. What he can see, and nothing else.
    setTimeout(()=>{try{if(running&&!HH.islandNight.active)toast('steps16','Gil’s bed is empty. His boots are by the fire, wet to the ankle.',7000)}catch(_){}},3500);
  }
  // Out of the living without a notice or a crier: nobody in the camp knows.
  function lay(T,key,e,x,z,a,by,eat){
    let dna=null;try{dna=JSON.parse(JSON.stringify(dnaOf(e)))}catch(_){}
    const y=c117Gy(x,z)-(key==='hesa'?.36:.02);
    T.bodies.push({key,name:e.v.name,age:e.v.age??(key==='hesa'?24:21),dna,x:+x.toFixed(2),y:+y.toFixed(2),z:+z.toFixed(2),a:+a.toFixed(2),by,eat,st:'lies'});
    const r=HH.two1125.rec(e);if(r){r.status='dead';r.died=dayCount}
    town.deadNames=(town.deadNames||[]).concat([e.v.name]).slice(-200);
    try{for(const b of props)if(b.campaignBed70===uid68(e))delete b.campaignBed70}catch(_){}
    e.dead=true;e.hidden=true;e._physical63=true;removeEnt72(e);
  }
  function freeSpot(x,z,r0,r1,ok){
    for(let r=r0;r<=r1;r+=.7)for(let i=0;i<14;i++){
      const a=i*PI/7+r,qx=floor(x+sin(a)*r),qz=floor(z+cos(a)*r);if(qx<4||qz<4||qx>=SX-4||qz>=SZ-4)continue;
      const y=groundY(qx,qz)+1;if(y<=SEA+2||!standOK(qx,y,qz)||abs(c117Gy(qx+.5,qz+.5)-y)>.55)continue;
      const q={x:qx+.5,y:y+.02,z:qz+.5};if(!ok||ok(q))return q;
    }
    return null;
  }
  // Open ground: she can be walked up to and seen, not a gap between two walls.
  function open(q,need=6){
    for(const s of VALE63.structures||[])if(s&&!s.removed&&s.W&&q.x>s.x-1.1&&q.x<s.x+s.W+1.1&&q.z>s.z-1.1&&q.z<s.z+s.D+1.1)return false;
    const g=c117Gy(q.x,q.z);for(let i=0;i<4;i++)if(abs(c117Gy(q.x+sin(i*PI/2)*.8,q.z+cos(i*PI/2)*.8)-g)>.24)return false;   // level enough to sit on
    let n=0;for(let i=0;i<8;i++){const x=q.x+sin(i*PI/4)*2.7,z=q.z+cos(i*PI/4)*2.7;if(abs(c117Gy(x,z)-q.y)<1.3&&!cameraBlocked63(x,q.y+1.2,z)&&lawLOS(q.x,q.y+1.1,q.z,x,q.y+1.25,z)&&!lisunaLensInTree(x,q.y+1.2,z))n++}
    return n>=need;
  }
  // ---------- the bodies: the record is the truth, the prop is what the world acts on (ROT16, carrying, the wolves) ----------
  const prop=b=>props.find(p=>p.tid==='body'&&p.own16===b.key);
  function bind(){
    const T=rec();if(!T)return;
    for(const b of T.bodies){
      if(b.st!=='lies')continue;let p=prop(b);
      if(!p){
        if(BODY63.carry?.victim===b.name||BODY63.phase&&BODY63.target?.victim===b.name){b.st='moved';b.by16=dayCount;continue}
        const o=props.find(q=>q.tid==='body'&&q.victim===b.name);
        if(o&&!o.own16&&hypot(o.cx-b.x,o.cz-b.z)>2.6){b.st='moved';continue}
        p=o||addProp('body',floor(b.x),SEA,floor(b.z),0,{victim:b.name,dayDied:T.day,bornDay:T.day,found:true,murdered:false,byPlayer:false});
        if(!p)continue;
      }
      Object.assign(p,{own16:b.key,bodyAge63:b.age,bodyDNA63:b.dna,dayDied:T.day,found:true,mission16:T.day,claim16:'none',eat16:b.eat});
      p.add16=max(p.add16||0,b.add||0);p.dry16=max(p.dry16||0,b.dry||0);if(b.eaten)p.eaten72=true;if(b.at!=null&&p.at16==null)p.at16=b.at;
      p.cx=b.x;p.cz=b.z;p.y=b.y;
    }
  }
  function keep(){for(const b of rec().bodies){if(b.st!=='lies')continue;const p=prop(b);if(p){b.add=+(p.add16||0).toFixed(2);b.dry=+(p.dry16||0).toFixed(3);b.eaten=!!p.eaten72;b.at=p.at16}}}
  const lying=T=>T.bodies.filter(b=>b.st==='lies');
  const stage=b=>{const p=prop(b);return p?ROT16.stageOf(p):'fresh'};
  HH.on('dead16:sea',p=>{try{const b=rec()?.bodies.find(b=>b.key===p.own16);if(b)b.st='sea'}catch(_){}},{id:'after16/sea',owner:'claude1'});
  function lift(T,b,by){const p=prop(b);b.st=by;if(p)try{ROT16.keilanTake(p)}catch(err){fail(err);removeProp(p,false)}}
  // ---------- what happens whether anyone is looking or not ----------
  function lowWater(day){
    const k=dayCount,t=tod;let best=12,s=9;
    try{dayCount=day;for(let h=7.5;h<=17.5;h+=.25){tod=todOf(h);const v=TIDE1125.mean+tideAmp1125()*cos(2*PI*(tideDays1125()*24-4)/TIDE1125.period);if(v<s){s=v;best=h}}}finally{dayCount=k;tod=t}
    return best;
  }
  function fetched(T,by){
    for(const b of lying(T))lift(T,b,by);
    T.fetch=0;T.buried=by;T.buriedDay=dayCount;T.believes=T.keeps=false;
  }
  // Off the island's own clock. mine: Lisuna is awake, and this is her hour.
  function daily(mine){
    const T=rec();if(!T)return;bind();keep();
    const h=mine??gameHour(),n=days(T),far=mine==null?!site()||hypot(P.x-site().stone[0],P.z-site().stone[2])>60:true;
    if(T.supper&&n>=3){T.supper=0;T.known=dayCount;T.how='supper';T.away=1;T.fetch=dayCount+1;T.bed='last'}
    if(T.fetch&&far&&(dayCount>T.fetch||mine==null&&dayCount===T.fetch&&h>=lowWater(dayCount)+1.5)){T.missed=1;fetched(T,'family')}
    const L=lying(T);
    if((T.believes||T.keeps)&&L.length&&far&&(n>=LATE||n>=IVO&&L.every(b=>prop(b)?.eaten72))){
      T.ivo=T.known=dayCount;T.how='ground';fetched(T,'family');T.believes=T.keeps=false}
    if((T.believes||T.keeps)&&h>=20&&T.bowlDay!==dayCount){T.bowlDay=dayCount;T.bowls++}
    // After two days somebody in the house has put her in their own clothes (034: dress follows the hearth). [G]
    if(T.carried&&!T.dressed&&n>=2){const e=taviEnt(),d=e&&dnaOf(e);if(d){T.dressed=dayCount;d.idn118=e.v.idn118={lean:-45,born:'keilan',crown:null,day:dayCount};d.islandBorn115=true;d.mix118=0;d._v=(d._v||0)+1}}
    // Script §14. Nobody is told, ever.
    if(T.carried&&T.hid.o<0&&n>=7)T.hid.o=T.hid.c/90+T.hid.f*.55-T.hid.r*.22<1?1:0;
  }
  let dt2=0;
  HH.on('tick:after',dt=>{
    if(!running||!rec()||HH.islandNight.active||(dt2+=dt)<2)return;dt2=0;
    try{daily();camp()}catch(err){fail(err)}
  },{id:'after16/day',owner:'claude1',order:180320});
  { const old=finishStart;finishStart=function(){const r=old.apply(this,arguments);run=null;dogs=null;queueMicrotask(()=>{try{bind()}catch(err){fail(err)}});return r} }
  // ---------- Tavi in the island's own day: the shade, and later her work ----------
  const taviEnt=()=>{const T=rec();return T?.carried?person('Tavi')||person(T.names.tavi):null};
  function places(){
    const T=rec(),ok=q=>open(q)&&(!T.hm||hypot(q.x-T.hm[0],q.z-T.hm[1])>7.5);if(!T)return null;if(T.at)return T.at;
    const k=HH.two1125.person('Soren Moss')||HH.two1125.person('Tobin Moss'),h=k&&propById(k.v.home);if(!h)return null;
    const door={x:h.cx,z:h.cz};let tree=null,bd=22;
    for(const t of treeCanopies){if(t.felled)continue;const d=dist(t,door);if(d<bd&&d>2.4){const q=freeSpot(t.x,t.z,1.1,2,ok);if(q){bd=d;tree={q,t}}}}
    const q=tree?.q||freeSpot(door.x,door.z,2.6,13,ok)||freeSpot(door.x,door.z,2.6,10);if(!q)return null;
    const at={house:[q.x,q.y,q.z,+yaw(tree?tree.t:door,q).toFixed(2)],door:[door.x,door.z]};
    // The last house: the one farthest from Soren's that people still live in.
    let far=null,fd=0;for(const s of VALE63.structures||[]){if(!s||s.removed||!s.W)continue;const x=s.x+s.W/2,z=s.z+s.D/2,d=hypot(x-door.x,z-door.z);if(d>fd&&d<90){const f=freeSpot(x,z,3.6,8,ok);if(f){fd=d;far={f,x,z}}}}
    at.last=far?[far.f.x,far.f.y,far.f.z,+yaw({x:far.x,z:far.z},far.f).toFixed(2)]:at.house;
    return T.at=at;
  }
  const seat=T=>{const a=places();if(!a)return null;const s=a[T.bed]||a.house;return {x:s[0],y:s[1],z:s[2],a:s[3]}};
  TASK81.shade16={prop:null,pose:'sit',act:'Sitting in the shade with her eyes shut'};ROUTINE81.shade16=[['work','sit',40]];
  TASK81.stick16={prop:null,pose:'sit',act:'Scraping a stick clean'};ROUTINE81.stick16=[['work','sit',40]];
  const resting=(e,h)=>{const T=rec();return !!(T?.carried&&h>=7&&h<18.5&&e===taviEnt())};
  { const old=islWorkSpot81;islWorkSpot81=function(e){
    if(rec()?.carried&&!HH.islandNight.active&&resting(e,gameHour())){const s=seat(rec());if(s)return {task:days(rec())<7?'shade16':'stick16',x:s.x,z:s.z,y:floor(s.y),fx:s.x-sin(s.a),fz:s.z-cos(s.a),prop:null}}
    return old.apply(this,arguments)} }
  HH.on('civicWant:filter',(want,e,base,hr)=>rec()?.carried&&!['fight','sleep'].includes(want)&&resting(e,hr)?rec().fled===dayCount?'home':'isl81':want,{id:'civicWant@after16',owner:'claude1',order:200310});
  // Mateo gets nothing from her. She doesn't interpret for him and she doesn't teach him words.
  { const old=HH.two1125.lengua;HH.two1125.lengua=function(b){return b&&HH.two1125.rec(b)?.steps16?false:old.apply(this,arguments)} }
  // ---------- poses ----------
  // C117's own sit is a seat's height off the ground. Nobody out here has a seat.
  // The fitted gowns cover the lap with knees low, as in bowls16.
  const gownSit=[1.5,-2.3,1.42,-2.24];
  const floorSit=(A,D)=>{A.P0[0]=D.legLen*.23;A.P0[1]=0;A.legs=D.gownRoom16!=null?gownSit:[2.12,-2.26,2.0,-2.12];A.T1[0]=-.16;A.la=A.ra=.86;A.lf=A.rf=.72;A.lz=-.12;A.rz=.12};
  Object.assign(C117_POSE,{
    ground16(A,D,k,t){floorSit(A,D);A.T1[0]=-.2+.012*sin(t*1.1);A.H1[0]=.04},
    bowls16(A,D,k,t){floorSit(A,D);A.legs=[1.5,-2.3,1.42,-2.24];A.T1[0]=-.12;A.la=.5;A.ra=.56;A.lf=.8;A.rf=.74;A.lz=-.02;A.rz=.02;A.H1[0]=.06+.02*sin(t*.7)},
    slump16(A,D,k,t){floorSit(A,D);A.T1[0]=-.42+.02*sin(t*1.4);A.H1[0]=-.34;A.la=.8;A.ra=.9;A.lf=1.0;A.rf=1.1;A.lz=-.3;A.rz=.3},
    eat16(A,D,k,t){floorSit(A,D);A.legs=[1.5,-2.3,1.42,-2.24];A.T1[0]=-.14+.02*sin(t*.9);A.la=.55;A.lf=1.35;A.lz=-.2;A.ra=.6+.3*max(0,sin(t*.8));A.rf=1.2+.5*max(0,sin(t*.8));A.rz=.16;A.H1[0]=-.08},
    // Held by the foot, folded over the stone that has her.
    deadHeld16(A,D,k,t){A.P0[0]=D.legLen*.94;A.P0[1]=-.2;A.P0[3]=.03*sin(t*.5)*k;A.legs=[.42,-.62,.1,-.3];A.T1[0]=-.98;A.T1[1]=.16;A.T1[2]=.12;A.H1[0]=-.62;A.H1[1]=.34;A.la=1.35;A.ra=1.18;A.lf=.16;A.rf=.3;A.lz=.1;A.rz=-.18},
    deadHeap16(A,D){A.P0[0]=.24;A.P0[1]=-1.42;A.legs=[.5,-1.15,.16,-.5];A.T1[0]=-.2;A.T1[1]=.3;A.T1[2]=.1;A.H1[0]=-.1;A.H1[1]=.7;A.la=1.5;A.ra=.3;A.lf=.5;A.rf=.2;A.lz=.3;A.rz=-.5},
    // On her face with one arm out toward the stone.
    deadReach16(A,D){A.P0[0]=.19;A.P0[1]=-1.5;A.legs=[.08,-.2,-.06,-.34];A.T1[0]=.04;A.T1[1]=-.14;A.H1[0]=.05;A.H1[1]=-.8;A.la=2.7;A.lf=.2;A.lz=.1;A.ra=.5;A.rf=.7;A.rz=-.4},
    shade16(A,D,k,t){floorSit(A,D);A.legs=[1.86,-2.0,1.42,-.86];A.T1[0]=.2+.012*sin(t*1.2);A.H1[0]=-.02;A.H1[1]=.24;A.la=.34;A.ra=.3;A.lf=.5;A.rf=.62;A.lz=.06;A.rz=-.08},
    brow16(A,D,k,t){floorSit(A,D);A.T1[0]=-.34;A.H1[0]=-.34;A.la=1.3;A.lf=2.0;A.lz=-.26;A.ra=.9;A.rf=.9;A.rz=.2},
    work16(A,D,k,t){floorSit(A,D);A.legs=[1.5,-2.3,1.42,-2.24];const s=sin(t*4.6);A.T1[0]=-.24;A.la=.62;A.lf=1.1;A.lz=-.3;A.ra=.7+.14*s;A.rf=1.05-.24*s;A.rz=.3;A.H1[0]=-.2},
    cover16(A,D,k,t){A.la=1.02;A.lf=2.25;A.lz=-.42;A.ra=.1;A.rf=.3;A.H1[0]=-.06;A.H1[1]=-.25;A.T1[1]=-.1},
    read16(A,D,k,t){C117_POSE.kneel(A,D);A.T1[0]=-.42;A.H1[0]=-.34;A.ra=1.05+.05*sin(t*.9);A.rf=.24;A.la=.7;A.lf=1.3;A.lz=-.2},
    grave16(A,D,k,t){C117_POSE.kneel(A,D);const s=sin(t*3.6);A.T1[0]=-.62-.05*s;A.H1[0]=-.16;A.la=1.02+.2*s;A.ra=1.02-.2*s;A.lf=.5-.3*s;A.rf=.5+.3*s;A.lz=.14;A.rz=-.14},
    haul16(A,D,k,t){A.legs=[.5,-.5,-.34,-.3];A.P0[0]=D.legLen*.94;A.T1[0]=.12+.05*sin(t*1.5);A.la=A.ra=1.12+.06*sin(t*1.5);A.lf=.4;A.rf=.62;A.lz=-.2;A.rz=.18}
  });
  // ---------- meshes, built once ----------
  const bird=(d,o,open)=>{   // body along z, head at −z
    mbEll(d,[0,0,0],[.075,.07,.2],o.body,6,.08,11);mbEll(d,[0,.045,-.2],[.045,.045,.055],o.head,6,.05,12);mbCyl(d,[0,.035,-.24],[0,.02,-.33],.014,.004,5,o.beak);mbEll(d,[0,.01,.24],[.06,.015,.1],o.tail,5,.05,13);
    if(open)for(const s of [-1,1]){mbEll(d,[s*.27,.02,0],[.23,.016,.095],o.wing,6,.05,14+s);mbEll(d,[s*.54,.015,.03],[.12,.012,.07],o.tip,5,.05,16+s)}
    else{for(const s of [-1,1])mbEll(d,[s*.062,.025,.05],[.03,.055,.2],o.wing,6,.05,18+s);for(const s of [-1,1])mbCyl(d,[s*.03,-.05,0],[s*.03,-.17,0],.008,.006,4,o.leg)}
  };
  const GULL={body:[.93,.93,.91],head:[.95,.95,.94],beak:[.86,.66,.16],tail:[.94,.94,.93],wing:[.6,.63,.66],tip:[.1,.1,.11],leg:[.82,.62,.2]},RAVEN={body:[.05,.05,.06],head:[.05,.05,.06],beak:[.08,.08,.08],tail:[.05,.05,.06],wing:[.06,.06,.075],tip:[.045,.045,.05],leg:[.07,.07,.07]};
  C117_BUILD.gull16=d=>bird(d,GULL,true);C117_BUILD.gullSit16=d=>bird(d,GULL,false);C117_BUILD.raven16=d=>bird(d,RAVEN,true);C117_BUILD.ravenSit16=d=>bird(d,RAVEN,false);
  C117_BUILD.crab16=d=>{mbEll(d,[0,.03,0],[.055,.022,.04],[.42,.13,.07],6,.15,3);for(const s of [-1,1]){mbEll(d,[s*.06,.035,-.045],[.022,.014,.024],[.5,.17,.08],5);for(let i=0;i<3;i++)mbCyl(d,[s*.045,.03,-.01+i*.022],[s*.1,.0,-.02+i*.03],.006,.003,3,[.36,.12,.07])}};
  C117_BUILD.shoe16=d=>{mbEll(d,[0,.03,0],[.042,.035,.115],[.27,.18,.11],6,.1,4);mbEll(d,[0,.055,.05],[.034,.03,.05],[.12,.08,.05],5)};
  C117_BUILD.scarf16=d=>{for(let i=0;i<5;i++)mbEll(d,[(c117H(i,1,2)-.5)*.3,.02+i*.006,(c117H(i,2,2)-.5)*.26],[.13,.014,.09],[.5,.46,.39],6,.3,i+60)};
  // A cloak over somebody lying down, head at -z; and one metre of rope along -z.
  C117_BUILD.shroud16=d=>{for(const [x,y,z,a,b,c,i] of [[0,.13,-.72,.15,.14,.15,1],[0,.13,-.34,.27,.15,.34,2],[.01,.14,.06,.26,.15,.3,3],[-.02,.11,.42,.2,.12,.36,4],[.02,.12,.74,.14,.13,.13,5],[0,.04,0,.36,.05,.86,6]])mbEll(d,[x,y,z],[a,b,c],[.27+.02*(i%2),.215,.155],9,.13,i+40)};
  C117_BUILD.rope16=d=>{mbCyl(d,[0,0,0],[0,0,-1],.014,.014,5,[.44,.36,.24]);for(let i=0;i<9;i++)mbEll(d,[.004*(i%2?1:-1),.004,-.05-i*.11],[.017,.016,.03],[.37,.3,.19],4,.1,i+50)};
  C117_BUILD.cairn16=d=>{for(let i=0;i<34;i++){const r=c117H(i,1,9),a=c117H(i,2,9)*6.283,k=i/34,s=.13+c117H(i,3,9)*.09,v=.1+c117H(i,4,9)*.07;mbEll(d,[sin(a)*r*(.42-.2*k),.05+k*.3,cos(a)*r*(.86-.4*k)],[s,s*.62,s*.9],[v,v*.96,v*.95],5,.2,i+90)}};
  // ---------- the ledge as it is, in either life ----------
  let near16=0,taken=false;   // taken: they are being carried up in the scene that is on
  // hour: whose clock; who: whose eyes. In Lisuna's act this runs inside her cast, otherwise after the island is drawn.
  function ledge(T,hour,dt){
    const s=site();if(!s)return;const S={x:s.stone[0],z:s.stone[2]},d=hypot(S.x-camEx,S.z-camEz);if(d>95)return;
    const t=performance.now()/1000,E={x:s.exit[0],z:s.exit[2]},l=max(.1,dist(S,E)),u={x:(E.x-S.x)/l,z:(E.z-S.z)/l},y=c117Gy(S.x,S.z)-.02,a=yaw(S,E),L=lying(T),sea=tideSurf1125();
    STATS.drawn++;
    if(d<48){
      c117Put('trap16',c117TRS(S.x,y,S.z,a,0,0,1));c117Put('bigStone16',c117TRS(S.x+u.z*.36,y-.05,S.z-u.x*.36,a+.05,-.02,.05,1));
      if(T.pole)c117Put('halfPole16',c117TRS(S.x+u.z*.86-u.x*.12,y+.34,S.z-u.x*.86-u.z*.12,a+PI/2,.88,0,1));
    }
    if(T.grave)for(let i=0;i<T.grave.n;i++)c117Put('cairn16',c117TRS(T.grave.x+cos(T.grave.a)*i*1.5,c117Gy(T.grave.x+cos(T.grave.a)*i*1.5,T.grave.z-sin(T.grave.a)*i*1.5),T.grave.z-sin(T.grave.a)*i*1.5,T.grave.a,0,0,1));
    if(!L.length)return;
    const st=L.map(stage),worst=max(...st.map(x=>['fresh','bloat','active','advanced','remains','leather'].indexOf(x))),n=days(T),light=hour>6.6&&hour<18.6,b=L[L.length-1],h0=L[0];
    if(d<48&&worst>=3){const q=L.find((x,i)=>['advanced','remains','leather'].includes(st[i]));   // what is left of her clothes
      c117Put('scarf16',c117TRS(q.x+.8,c117Gy(q.x+.8,q.z+.3)+.01,q.z+.3,1.1,0,0,1));c117Put('shoe16',c117TRS(q.x-.5,c117Gy(q.x-.5,q.z+.9)+.01,q.z+.9,2.2,0,.3,1))}
    // They lift when somebody comes, and come back when he goes.
    const by=min(dist(P,b),dist(P,h0));near16+=((by<9?1:0)-near16)*min(1,(dt||.016)*(by<9?1.6:.35));
    let k=0;
    if(light&&worst<5){
      const wet=sea>y+.55,up=max(near16,wet?1:0);
      const flock=(open,shut,num,r0,seed,at,scale)=>{for(let i=0;i<num;i++){k++;
        const ph=i*2.399+seed,sit=unit(1-up*1.4),fly=1-sit;
        const gx=at.x+sin(ph)*(r0+.3*i),gz=at.z+cos(ph)*(r0+.3*i),gy=max(c117Gy(gx,gz),sea)+.17*scale;
        const w=t*(.34+.05*i)+ph,R=5+i*1.7,fx=at.x+sin(w)*R,fz=at.z+cos(w)*R,fy=y+4.5+i*1.1+sin(t*.6+ph)*.7;
        const x=gx+(fx-gx)*fly,z=gz+(fz-gz)*fly,yy=gy+(fy-gy)*fly;
        if(fly<.08){const peck=sin(t*(1.7+i*.2)+ph)>.45;c117Put(shut,c117TRS(x,yy,z,c117Yaw(at.x-x,at.z-z)+sin(t*.5+ph)*.35,peck?-.62:0,0,scale))}
        else c117Put(open,c117TRS(x,yy,z,w-PI/2+PI,0,.28+.16*sin(t*7+ph)*(1-.6*fly),scale))}};
      if(n<=2)flock('gull16','gullSit16',n?3:4,1.5,.4,b,1.15);
      if(n>=1&&worst<4)flock('raven16','ravenSit16',n>=2?3:2,1.1,2.1,h0,1);
      if(n>=1&&hour>8&&hour<17.5){   // the guirres: over it first, then on it
        const down=n>=2&&worst<4&&up<.25;
        for(let i=0;i<(n>=2?3:2);i++){k++;
          if(down&&i<2){const at=i&&L.length>1?h0:b,ph=i*2.3+.6,x=at.x+sin(ph)*.95,z=at.z+cos(ph)*.95;c117Put('guirreSit16',c117TRS(x,c117Gy(x,z)+.34,z,c117Yaw(x-at.x,z-at.z),sin(t*2.1+i)>.5?.5:0))}
          else{const w=t*.3+i*2.1,r=9+i*3.5;c117Put('guirre16',c117TRS(S.x+sin(w)*r,y+19+i*4+sin(t*.4+i)*1.5,S.z+cos(w)*r,w+PI/2,0,.36))}}
      }
    }
    if(d<26&&sea<y+.25&&worst<5)for(let i=0;i<6;i++){k++;   // crabs, at low water
      const at=L[i%L.length],ph=i*1.7,w=sin(t*.23+ph)*.5+sin(t*.9+ph)*.06,r=.42+.16*(i%3)+near16*1.1,x=at.x+sin(ph+w)*r,z=at.z+cos(ph+w)*r;c117Put('crab16',c117TRS(x,c117Gy(x,z)+.01,z,ph+w,0,0,1))}
    STATS.birds=k;
  }
  let lastT=0;const LQ=[],LIDS={dead:true,lid:1},LOOK16={pose117:'',k117:0,noGround118:true,corpse63:true,face:LIDS};   // reused every frame
  HH.on('drawAmbient:after',L=>{
    const T=rec();if(!T||!running||HH.islandNight.active||IN.on||bmOn)return;
    const keepQ=C117.q;LQ.length=0;C117.q=LQ;
    try{const t=performance.now(),dt=min(.1,(t-lastT)/1000);lastT=t;ledge(T,gameHour(),dt);dogDraw();if(C117.q.length)c117Draw(L)}catch(err){fail(err)}finally{C117.q=keepQ}
  },{id:'after16/ledge',owner:'claude1',order:180325});
  HH.on('drawProps:filter',r=>{
    const T=rec();if(!T||!HU.frame||S.people===false)return r;
    for(const b of T.bodies){
      if(taken||b.st!=='lies'||!b.dna||(b.x-camEx)**2+(b.z-camEz)**2>65*65)continue;
      const st=stage(b),up=b.key==='hesa'&&!['advanced','remains','leather'].includes(st),res=HU.res,pick=huPick(b.dna,b.age,'everyday',null,2);if(!pick)continue;
      const wash=tideSurf1125()>b.y+.7?1:0,pose=b.key==='tavi'?'deadReach16':up?'deadHeld16':'deadHeap16';
      try{HU.res=max(1,pick);drawHumanMesh(b.dna,b.age,'everyday',null,b.x,up||b.key==='tavi'?b.y:b.y+.32,b.z,b.a,0,0,performance.now()/1000,(LOOK16.pose117=pose,LOOK16.k117=wash,LOOK16),rideL(1))}
      catch(err){fail(err)}finally{HU.res=res;restoreProgE()}
    }
    return r;
  },{id:'after16/bodies',owner:'claude1',order:11664});
  // ---------- Mateo's camp ----------
  let dogs=null;
  function camp(){
    const T=rec(),B=person('Battista'),n=days(T);
    if(dogs){const a=dogs.a;dogs.t+=2;
      if(!dogs.done&&(a.dead||a.gone||dogs.t>40)){T.dog=0;return void(dogs=null)}   // it lost its way: another time
      if(dogs.done&&hypot(dogs.x-P.x,dogs.z-P.z)>70)return void(dogs=null);
      if(!dogs.done&&B&&hypot(a.x-B.x,a.z-B.z)<2){dogs.done=1;dogs.x=a.x;dogs.z=a.z;npcSay(B,'¡Quita, chucho!',3200);a.st='avoid';a.t=5;a.yaw=c117Yaw(a.x-B.x,a.z-B.z)}
      else if(!dogs.done&&B){a.st='eat';a.tx=B.x;a.tz=B.z;a.arrived=false;a.t=9}
      return}
    // Once, when the animals have been at them: the camp's dog comes in with something, and Battista doesn't look at it.
    if(T.carried||T.dog||n<3||!B||!T.bodies.some(b=>b.eaten&&b.st==='lies'))return;
    const h=gameHour();if(h<7.5||h>18||dist(P,B)>20||B.hidden||B.v.sleeping)return;
    const a=STRAY107.list.filter(q=>q.K?.species==='dog'&&!q.dead&&!q.gone).sort((q,w)=>dist(q,B)-dist(w,B))[0];
    if(!a||dist(a,B)>40||dist(a,B)<4||!clearWalk(a,B))return;
    T.dog=dayCount;dogs={a,t:0,done:0,x:0,z:0};a.st='eat';a.tx=B.x;a.tz=B.z;a.arrived=false;a.t=9;
  }
  // A stray walks straight at what it wants and turns aside when it's stopped: only send it where the way is open.
  function clearWalk(a,b){
    const d=dist(a,b),ux=(b.x-a.x)/d,uz=(b.z-a.z)/d;let y=a.y;
    for(let r=.4;r<d-1.2;r+=.4){const x=a.x+ux*r,z=a.z+uz*r,g=strayStand107(x,z,y);if(g==null||abs(g-y)>.4*WALK111.slope||bodyBlocked111(x,g+.001,z,.13,.4,terrainPoint111(x,z)!==null))return false;y=g}
    return true;
  }
  function dogDraw(){if(!dogs)return;const a=dogs.a,q=dogs.done?{x:dogs.x,z:dogs.z}:{x:a.x-sin(a.yaw)*.36,z:a.z-cos(a.yaw)*.36};if(hypot(q.x-camEx,q.z-camEz)>40)return;
    c117Put('shoe16',dogs.done?c117TRS(q.x,c117Gy(q.x,q.z)+.01,q.z,1.3,0,.4,1):c117TRS(q.x,a.y+.27,q.z,a.yaw+PI/2,0,0,1))}
  // Mateo at Soren's fence. Whatever the camp used to say to her, it doesn't say now. She goes in.
  HH.on('actionsFor:filter',list=>{
    try{
      const T=rec(),e=tgtEnt;if(!T?.carried||!Array.isArray(list)||!e?.v||e.dead||!HH.two1125.rec(e)?.steps16)return list;
      const o=Object.assign([],{name:list.name});
      if(T.fled!==dayCount&&gameHour()>=7&&gameHour()<18.5)o.push({n:'Speak to her',story105:true,story:true,fn:()=>{T.fled=dayCount;e.v.path=null;toast('steps16','She knows the voice before she sees who it is. She gets up and goes in.',6000)}});
      return o;
    }catch(err){fail(err);return list}
  },{id:'after16/tavi',owner:'claude1',order:999100});
  // One question for Arkaitz, if Mateo ever asks it.
  HH.on('actionsFor:filter',list=>{
    try{
      const T=rec(),e=tgtEnt;if(!T||!Array.isArray(list)||!e?.v||e.dead)return list;
      if(e.v.name==='Arkaitz'&&T.carried&&nearStoryActor69(e))list.push({n:'Ask Arkaitz about the night they went',story105:true,story:true,fn:()=>{T.light=dayCount;
        const say='Le dejé la luz.\n\n“I left her the light.”';if(safeSceneActor69(e))storyResponse69(e,say);else npcSay(e,'Le dejé la luz.',4200)}});
    }catch(err){fail(err)}
    return list;
  },{id:'after16/ask',owner:'claude1',order:1190});
  // A blade leaves a mark that can be read, by anyone who looks.
  { const old=ROT16.describe;ROT16.describe=function(p){const b=rec()?.bodies.find(b=>b.key===p?.own16);if(!b||b.by==='the sea')return old.apply(this,arguments);
    const st=ROT16.stageOf(p);toast('rot16',st==='remains'?'Bones and a headcloth. There’s a nick in one of the ribs.':'A blade did this. One cut.',4600)} }
  // ---------- Lisuna's day ----------
  const NUM=['No days','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve'];
  function start(ctx,p,L,id,dry,reachable){
    const T=rec();run=null;if(!T||id!=='later16')return null;
    daily(hourOf(p.tod));
    const s=site(),S={x:s.stone[0],y:c117Gy(s.stone[0],s.stone[2]),z:s.stone[2]},E={x:s.exit[0],y:s.exit[1]+.02,z:s.exit[2]};
    const trees=HH.twoSteps16.lastTrees(L,dry),home=L.start,seatQ=(()=>{if(!T.carried)return null;T.hm=[+home.x.toFixed(1),+home.z.toFixed(1)];const q=seat(T);if(q&&hypot(q.x-home.x,q.z-home.z)<=7.5){T.at=null;return seat(T)}return q})();   // never on top of the millstone
    const F=p.after16??={};   // this day only
    const low=T.fetch===dayCount?lowWater(dayCount):0,hour=()=>hourOf(p.tod);
    let line='',lineT=0,hum=null,talkK='';
    const say=(who,t,s=6)=>{line=(who?who+' · ':'')+t;lineT=s};
    const steps=(()=>{   // where people stop on the goat steps and look down
      if(T.steps)return T.steps;try{const w=HH.twoSteps16.lookout({...S},[E]);const q=w[min(2,w.length-1)];T.steps={x:q.x,y:q.y,z:q.z}}catch(err){fail(err);T.steps={x:E.x,y:E.y,z:E.z}}return T.steps})();
    const soren=h=>(T.believes||T.keeps)&&!T.told&&(h>=17.4&&h<21)&&!!person('Soren Moss');
    const down=h=>low&&T.fetch===dayCount&&h>=low-1&&h<low+1.6;
    const ivoSits=()=>T.buried==='family'&&!T.ivoSaid&&T.missed&&!T.ivo&&dayCount<=T.buriedDay+3;
    const family=k=>['Soren Moss','Tobin Moss','Ivo Reed','Oren Clay','Toma Fen','Kellan Fen','Mira Vale'].filter(n=>person(n)).slice(0,k);
    function spend(n){const h=hour(),a=h<6?h+24:h,b=min(a+n,28.9);p.tod=todOf(b%24);p.hours=(p.hours||0)+b-a;HH.openBody16?.pass(p,b-a,false)}
    // ---------- per frame ----------
    function tick(dt,leg,b,held,use){
      const h=hour();if(lineT>0)lineT-=dt;let hint='';
      if(!F.day){F.day=1;if(low)say('','They’re going down to the rocks at low water. '+sleepTimeText65(low-6)+'.',9)}
      if(T.ivo&&!T.ivoSaid&&T.ivo<=dayCount)return 'after:ivo';   // he is at her door when she comes out
      if(p.route==='supper16'){p.route='';if(T.supper)return 'after:supper'}
      if(p.route==='rocks16'){leg.noPin=false;leg.target=S;leg.goal=down(h)?'They’re on the rocks':'Low water   ·   '+sleepTimeText65(low-6);leg.hint='The goat cliffs     ↓ / P · Plans';if(!low||h>low+1.6)p.route=''}
      // the family, the poles and the rope
      if(down(h)&&dist(P,S)<10&&P.y<S.y+4)return 'after:fetch';
      if(low&&T.fetch===dayCount&&h>=low+1.6){T.missed=1;fetched(T,'family')}
      // the ledge
      const L2=lying(T),q=L2.length&&min(...L2.map(b=>dist(P,b)))<3.4&&abs(P.y-S.y)<3;
      if(q&&!down(h)){
        const dark=h>=20||h<4.5,x=!!b[2]||held.has('KeyX');
        hint=(dark?'X · Dig     ':'')+'Y / E · Sit down';
        if(dark&&x&&!F.x){F.x=true;return 'after:bury'}F.x=x;
        if(use)return 'after:sit';
      }else F.x=true;
      // the steps: other people have begun to notice
      const st=L2.length?max(...L2.map(b=>['fresh','bloat','active','advanced'].indexOf(stage(b)))):-1;
      if(st>=1&&!F.smell&&dist(P,steps)<13&&h>7&&h<18.5){F.smell=1;say('Nessa','“What’s died down there?”',5)}
      else if(st>=1&&!F.wind&&dist(P,S)<34){F.wind=1;say('','The wind comes up off the rocks. I breathe through my sleeve.',6)}
      // Soren and the bowls
      if(soren(h)&&dist(P,trees)<2.9){hint='Y / E · Sit with Soren';if(use)return 'after:soren'}
      // Tavi
      if(seatQ&&h>=6.8&&h<18.6){
        const d=dist(P,seatQ);
        if(facing()){if(d<4.6)return 'after:front';if(d<16&&!F.all){F.all=1;say('','Everyone is outside Soren’s house. They stop talking.',6)}}
        if(d<2.8&&!(T.known&&!T.tried&&T.tv)){hint='Y / E · Sit with Tavi';if(use)return 'after:tavi'}
        else if(d<4&&T.known&&!T.tried&&T.tv&&!F.in){F.in=1;say('','She hears whose feet they are. She gets up and goes in.',6)}
        tune(dt,d,h);
      }else hum?.stop();
      if(ivoSits()&&dist(P,ivoQ())<4.2){T.ivoSaid=dayCount;say('Ivo','“It took five of us. In daylight. With the water out.”',8)}
      if(hint||lineT>0)leg.hint=hint||line;
      return hint?'':undefined;
    }
    const ivoQ=()=>T.ivoAt||(T.ivoAt=(q=>({x:q.x,y:q.y,z:q.z}))(freeSpot(home.x,home.z,4,11,open)||freeSpot(home.x,home.z,5,11)||home));
    // She hums it while she works. For a long time she stops when Lisuna comes in.
    function tune(dt,d,h){
      const V=HH.twoSteps16.voice,n=days(T);if(n<HUM||!V||d>18){hum?.stop();return}
      hum||=(()=>{const box=V.box();let next=0,t=0,on=true;return {tick(dt,vol){if(!box)return;t+=dt;box.g.gain.setTargetAtTime((S16().volume??1)*vol,AC.currentTime,.25);
          if(t>next){for(const [b,k,m,l] of V.CALL)V.note(box,m,(b*3+k)*V.BEAT*1.15+.02,l*V.BEAT*1.15,.34,false);next=t+12*V.BEAT*1.15+3.2}},
        stop(){if(on&&box){on=false;box.g.gain.setTargetAtTime(0,AC.currentTime,.08);setTimeout(()=>box.close(),900)}hum=null}}})();
      const stops=n<FORGIVE&&d<6.5;hum.tick(dt,stops?0:.32*unit(1.15-d/18));
      if(stops)F.stopped=1;
      if(n>=FORGIVE&&d<2.6&&!T.forgave){T.forgave=dayCount;T.hummed=1}
    }
    const S16=()=>S0;
    // Places for the others: an arc on the same ground as c, never up on a wall. Worked out once for each place.
    const ARCS=new Map(),face=(H,n)=>H?.talk?.(n.split(' ')[0]);
    function arc(key,c,n,a0,da,r){
      let A=ARCS.get(key);if(A)return A;A=[];const y=c117Gy(c.x,c.z);
      for(let i=0;i<n;i++){let best=null;
        for(const k of [1,1.25,.8,1.5])for(const o of [0,.25,-.25,.5,-.5]){const a=a0+i*da+o,x=c.x+sin(a)*r*k,z=c.z+cos(a)*r*k,h=abs(c117Gy(x,z)-y);if(h>.6||A.some(p=>hypot(p.x-x,p.z-z)<.8))continue;const v=abs(k-1)+abs(o)+h;if(!best||v<best.v)best={x,z,v}}
        if(best)A.push(best)}
      ARCS.set(key,A);return A;
    }
    const kin=family(5);
    function around(H,key,c,n,a0,da,r,pose){const A=arc(key,c,n,a0,da,r);for(let i=0;i<kin.length&&i<A.length;i++){const q=A[i];c117Cast(kin[i],q.x,c117Gy(q.x,q.z),q.z,yaw(q,c),pose,{talk:face(H,kin[i])})}}
    // The day Tavi says it in front of everyone: they are out there before Lisuna gets there.
    const facing=()=>T.known&&!T.tried&&!T.tv&&seatQ,toHome=()=>atan2(home.x-seatQ.x,home.z-seatQ.z);
    const crowd=H=>around(H,'door',seatQ,4,toHome()+PI-1.05,.7,1.9,'watch');
    // ---------- drawn in her act ----------
    let was=0;
    function draw(){
      const h=hour(),now=performance.now()/1000,dt=min(.1,now-was);was=now;
      try{ledge(T,h,dt)}catch(err){fail(err)}
      if(seatQ&&h>=6.8&&h<18.6&&dist(P,seatQ)<70){const n=days(T),e=taviEnt(),work=n>=7,near=dist(P,seatQ)<4;if(facing())crowd();
        if(e)c117CastEnt(e,seatQ.x,c117Gy(seatQ.x,seatQ.z),seatQ.z,seatQ.a,work?'work16':near&&(now*.05%1)>.6?'brow16':'shade16',{face:work?undefined:{lid:1}})}
      else if(T.carried){const e=taviEnt();if(e)C117.hid.push(e)}
      if(soren(h)&&dist(P,trees)<70)bowlsAt(T.believes?2:1);
      if(down(h)&&dist(P,S)<80)party();
      if(ivoSits()&&dist(P,ivoQ())<60){const q=ivoQ();c117Cast('Ivo Reed',q.x,c117Gy(q.x,q.z),q.z,yaw(q,home),'work16',{held:T.pole?{hand:'l',m:'halfPole16',rot:[1.2,0,0]}:undefined})}
      const L2=lying(T);
      if(L2.length&&dist(P,steps)<60&&h>7&&h<18.5&&['bloat','active'].includes(stage(L2[0]))&&!down(h)){
        const a=yaw(steps,S);c117Cast('Nessa Clay',steps.x,c117Gy(steps.x,steps.z),steps.z,a,'cover16');c117Cast('Amara Vale',steps.x+cos(a)*.9,c117Gy(steps.x+cos(a)*.9,steps.z-sin(a)*.9),steps.z-sin(a)*.9,a+.5,'watch')}
    }
    function bowlsAt(n,talk){
      const q=trees,a=yaw(q,home)+PI,y=c117Gy(q.x,q.z),ax=cos(a),az=-sin(a);
      c117Cast('Soren Moss',q.x,y,q.z,a,'bowls16',{talk,look:.08*sin(performance.now()/2600)});
      for(let i=0;i<n;i++){const o=n>1?(i?.2:-.2):0,bx=q.x-sin(a)*.62+ax*o,bz=q.z-cos(a)*.62+az*o,by=c117Gy(bx,bz);c117Put('barley16',c117TRS(bx,by,bz,0,0,0,1));c117Put('cloth16',c117TRS(bx,by,bz,.4,0,0,1),{tint:[.5,.46,.4]})}
    }
    // Five of them round the stone.
    const WORK=[['Tobin Moss','lever16',.95,-.5,{hand:'r',m:'pole16',rot:[.6,0,.2]}],['Oren Clay','lever16',.4,-1.15,{hand:'r',m:'pole16',rot:[.6,0,.2]}],['Toma Fen','haul16',2.3,.25,0],['Ivo Reed','dig16',-.5,.75,0],['Soren Moss','kneel',-.75,-.35,0]];
    function party(H){
      const l=max(.1,dist(S,E)),u={x:(E.x-S.x)/l,z:(E.z-S.z)/l},t=performance.now()/1000;
      WORK.forEach(([n,pose,f,s,hold],i)=>{
        const x=S.x+u.x*f+u.z*s,z=S.z+u.z*f-u.x*s;
        c117Cast(person(n)?n:family(7)[i]||n,x,c117Gy(x,z),z,yaw({x,z},S),pose,{k:.55+.4*sin(t*1.3+i),held:hold||undefined,talk:H?.talk?.(n.split(' ')[0])})});
    }
    // ---------- scenes ----------
    function play(r,stage,view,back){
      const what=r.slice(6),h0=hour(),here={x:P.x,y:P.y,z:P.z},scene=(t,w,x,m,c)=>ctx.scene(t,w,x,m,c),Li=(H,a,pose,o)=>c117Cast('Lisuna',P.x,P.y,P.z,a,pose||'watch',{talk:H.talk('Lisuna'),...o});
      const go=(n=0)=>()=>{if(n)spend(n);talkK='';back()};
      // A lens that can see every head in the scene over the ground, across the line between them, clear of trees and of the
      // dialogue panel. Worked out once for each shot; view() has the last word.
      const aims=new Map(),head=(o,h=.95)=>({x:o.x,y:c117Gy(o.x,o.z)+h,z:o.z});
      function lens(H,key,heads,d,hgt=.3,drop=.42,face){   // face: the way they are looking, if the lens should be in front of them
        let q=aims.get(key);
        if(!q){
          const n=heads.length,t={x:0,y:0,z:0};for(const e of heads){t.x+=e.x/n;t.y+=e.y/n;t.z+=e.z/n}
          const line=yaw(heads[0],heads[n-1]);let best=null;
          for(const r of [d,d*1.35,d*.8])for(let i=0;i<24;i++){
            const a=i*PI/12,x=t.x+sin(a)*r,z=t.z+cos(a)*r,g=c117Gy(x,z),y=max(t.y+hgt,g+.95);if(y-t.y>1.7||y-g>2.5||cameraBlocked63(x,y,z)||lisunaLensInTree(x,y,z))continue;
            let ok=true;for(const e of heads)if(!lawLOS(x,y,z,e.x,e.y,e.z))ok=false;else for(let k=1;k<8&&ok;k++){const u=k/8;if(c117Gy(x+(e.x-x)*u,z+(e.z-z)*u)+.12>y+(e.y-y)*u)ok=false}
            if(!ok)continue;const v=abs(sin(a-line))*1.4-abs(r-d)*.5-(y-t.y-hgt)+(face==null?0:cos(a-face)*.9);if(!best||v>best.v)best={v,a,r,h:y-t.y}}
          aims.set(key,q=best?{t,...best}:{t,a:line+PI/2,r:d,h:hgt});
        }
        view(H,key,q.t,q.r,q.h,q.a,drop);
      }
      try{({tavi,front,supper,soren:bowls,sit,bury,fetch,ivo})[what]()}catch(err){fail(err);taken=false;back()}   // never leave her standing in an empty frame
      function tavi(){
        const q=seatQ,n=days(T),work=n>=7,where=work?'Working':'In the shade';let eyes=false,best=null;
        for(let i=0;i<9;i++){const b=q.a+PI/2+(i%2?1:-1)*((i+1)>>1)*.32,x=q.x+sin(b)*1.25,z=q.z+cos(b)*1.25,v=abs(c117Gy(x,z)-c117Gy(q.x,q.z))+i*.03;if(!best||v<best.v)best={x,z,v}}   // beside her, on the same ground
        ctx.island.place({x:best.x,y:c117Gy(best.x,best.z)+.02,z:best.z},{x:best.x-sin(q.a),z:best.z-cos(q.a)});
        stage(H=>{const e=taviEnt();if(e)c117CastEnt(e,q.x,c117Gy(q.x,q.z),q.z,q.a,work?'work16':'shade16',{talk:H.talk('Tavi'),look:eyes?.4*sign(sin(yaw(q,P)-q.a)):0,face:eyes||work?undefined:{lid:1}});
          Li(H,q.a,'ground16',{look:.3*sign(sin(yaw(P,q)-q.a))});lens(H,'tavi16',[head(q),head(P)],2.7,.2,.42,q.a+PI)},p.tod);
        const quiet=t=>{T.rest+=F.rest?0:1;if(!F.rest)T.hid.r++;F.rest=1;scene(where,'Tavi',t,'grief',[['Stay',go(1)],['Leave her be',go()]])};
        const open=T.known||T.tv,first=T.known&&T.tried&&!T.tv||T.keeps&&n>=2&&!T.tv;
        if(first&&T.known){T.tv=1;T.tvDay=dayCount;eyes=true;return scene(where,'Tavi',work?'She’s scraping a stick clean. She stops, and looks at my hands, not at me.\n\n“I saw your hands.”\n\nThen she goes back to the stick.':'She has her back against the trunk and her eyes shut. The bowl next to her is full.\n\nShe opens them to look at my hands, not at me.\n\n“I saw your hands.”\n\nThen she shuts them again.','grief',[['Sit with her',go(1)],['Leave her be',go()]])}
        if(first){T.tv=1;T.tvDay=dayCount;eyes=true;return scene(where,'Tavi','There’s nobody else near. She waits until she’s sure of it.\n\n“I remember. I’ve told nobody. I’m keeping it.”\n\nShe doesn’t say what for.','grief',[['Say nothing',go()]])}
        if(open&&T.tried&&T.tv===1&&dayCount>=T.tvDay+2){T.tv=2;return scene(where,'Tavi','“She asked you to. I know she asked you.” She stops for a word and finds it. “I heard her. I had my eyes shut, I wasn’t deaf.”','grief',[['Stay',go(1)],['Leave her be',go()]])}
        if(n>=FORGIVE&&T.hummed){return quiet('She’s scraping a stick clean and humming. She knows I’m here.\n\nShe doesn’t stop.')}
        if(work)return quiet('She works. I work next to her. She doesn’t tell me to go.');
        quiet(['She doesn’t open her eyes. The light hurts her.','She’s been sick again. Somebody has put clean sand down.','She asks me for the… She opens and shuts her hand. She can’t find the word. It’s water. She wanted water.','She doesn’t open her eyes.','She holds her head as if it were full to the top.'][n%5]);
      }
      // In front of everyone: she stops in front of Tavi, and the family is behind Tavi.
      function front(){
        T.tv=1;T.tvDay=dayCount;const q=seatQ,L1=arc('here',q,1,toHome(),0,2.5)[0]||here;
        ctx.island.place({x:L1.x,y:c117Gy(L1.x,L1.z)+.02,z:L1.z},q);const a=atan2(L1.x-q.x,L1.z-q.z);
        stage(H=>{const e=taviEnt();if(e)c117CastEnt(e,q.x,c117Gy(q.x,q.z),q.z,yaw(q,L1),'watch',{talk:H.talk('Tavi')});crowd(H);Li(H,yaw(L1,q));
          lens(H,'front16',[head(q,1.4),head(L1,1.4)],3.1,.15,.42,a)},p.tod);
        const out=()=>{T.bed='last';T.at=T.at||places();back()};
        scene('Soren’s door','Tavi','Everyone is there. She gets up when she hears my feet. She has to hold the tree.\n\n“You decided she was dead before she was.”','grief',[['…',()=>scene('Soren’s door','Lisuna','Nobody tells her to sit down. Nobody looks at me.\n\nBy the evening she has carried her blanket to the last house. She wouldn’t let anyone take the other end of it.','grief',[['Go',out]])]]);
      }
      function supper(){
        const c=HH.birthday16.clearing(home);island16(c);
        stage(H=>{around(H,'fire',c,5,-1.35,.8,1.55,'eat16');const e=taviEnt(),x=c.x-1.3,z=c.z-.7;if(e)c117CastEnt(e,x,c117Gy(x,z),z,yaw({x,z},c),'shade16',{talk:H.talk('Tavi'),face:talkK==='tavi'?undefined:{lid:1}});
          c117Cast('Lisuna',c.x+.2,c117Gy(c.x+.2,c.z-1.6),c.z-1.6,yaw({x:c.x+.2,z:c.z-1.6},c),'eat16',{talk:H.talk('Lisuna')});
          for(let i=0;i<4;i++){const a=i*1.5+.4,x=c.x+sin(a)*.62,z=c.z+cos(a)*.62;c117Put('barley16',c117TRS(x,c117Gy(x,z),z,0,0,0,1))}
          c117Light(c.x,c.y+1,c.z,6,[1,.58,.3],1,true);lens(H,'supper16'+talkK,talkK?[head({x:c.x-1.3,z:c.z-.7}),head({x:c.x+.2,z:c.z-1.6})]:[head({x:c.x-1.3,z:c.z-.7}),head(c,.8),head({x:c.x+.2,z:c.z-1.6})],talkK?2.2:3.5,talkK?.2:.6,.42,talkK?yaw({x:c.x-.55,z:c.z-1.15},c)+PI:undefined)},todOf(20));
        const done=k=>{T.supper=0;T.known=dayCount;T.how=k;T.fetch=dayCount+1;T.bed='last';T.tv=1;T.tvDay=dayCount;spend(max(0,20.5-h0));back()};
        scene('Supper','Soren','“Tell it again,” Soren says. “From the stones.”\n\nTavi has her eyes shut. She hasn’t eaten.','fear',[
          ['“She slipped. The water took her. We looked.”',()=>{talkK='tavi';
            scene('Supper','Tavi','Tavi lets me get to the end of it.\n\n“Her foot was in the stones. She was talking. She told her how many steps they had left.” She looks for the word and nobody helps her. “She was alive. We walked away and she was alive.”','grief',[['…',()=>scene('Supper','Soren','Soren puts his bowl down on the ground very carefully, as if it were the thing that could break.\n\n“Which stones?”','grief',[['Tell him',()=>done('supper')]])]])}],
          ['“She didn’t slip.”',()=>{talkK='tavi';scene('Supper','Lisuna','“Her foot was caught. She told me to take Tavi. I hit Tavi, and I took her.”\n\nTavi opens her eyes.\n\n“You decided she was dead before she was.”','grief',[['…',()=>done('late')]])}]
        ]);
      }
      function island16(c){ctx.island.place({x:c.x+.2,y:c117Gy(c.x+.2,c.z-1.6)+.02,z:c.z-1.6},c)}
      function bowls(){
        const q=trees,a=yaw(q,home)+PI,n=T.believes?2:1,sx=q.x+cos(a)*1.0,sz=q.z-sin(a)*1.0;ctx.island.place({x:sx,y:c117Gy(sx,sz)+.02,z:sz},{x:sx-sin(a),z:sz-cos(a)});
        stage(H=>{bowlsAt(n,H.talk('Soren'));Li(H,a,'ground16');c117Light(q.x,q.y+1.4,q.z,5,[1,.62,.34],.5,true);
          lens(H,'late16'+talkK,[head(q),head(P)],talkK?2.4:2.9,.3)},p.tod);
        T.satWith=dayCount;
        const k=max(0,T.bowls),t=!T.sorenSaid&&n>1?'He moves over so there’s room.\n\n“They’re slow. Hesa counts the steps.”':n>1?['Two bowls. He’s put a stone on each cloth, for the wind.','He turns one of the bowls so the chipped side is away from the path.','He counts the people who come out of the trees. It’s only Oren, with the goats.'][k%3]:'One bowl, with a cloth on it. He moves over so there’s room.';
        T.sorenSaid=1;
        scene('The last trees','Soren',t,'grief',[['Stay until it’s dark',go(1)],[n>1?'“They were there. I left them on the rocks.”':'“I know where she is.”',tell],['Go home',go()]]);
        function tell(){
          talkK='b';const d=days(T)+1,w=NUM[d]||String(d);
          scene('The last trees','Soren','“How many days?”','grief',[['“'+w+'.”',()=>scene('The last trees','Soren','He doesn’t raise his voice. He takes the cloth off '+(n>1?'one of the bowls':'the bowl')+' and looks into it.\n\n“Who has been eating the barley?”','grief',[['I don’t know.',()=>{
            T.told=T.known=dayCount;T.how='late';T.lateDays=d;T.believes=T.keeps=false;if(lying(T).length)T.fetch=dayCount+1;else T.fetch=0;spend(1);back()}]])]]);
        }
      }
      function sit(){
        const L2=lying(T),b=L2[0];T.sat++;
        stage(H=>{Li(H,yaw(P,b),'ground16',{look:.2});lens(H,'rock16'+T.sat,[head(P),head(b,.5)],3,.5,.42)},p.tod);
        scene('The rocks','Lisuna',tideSurf1125()>SEA+.7?'I sit until the water is up to my feet.':'I sit down where the rock is dry. The water’s a long way out.','grief',[['Stay',go(1)],['Go back up',go()]]);
      }
      // Alone, in the dark, until morning.
      function bury(){
        const L2=lying(T),q=graveSpot(),n=L2.length;if(!q)return back();
        const side=i=>({x:q.x+i*1.5,z:q.z}),at={x:q.x+.1,z:q.z+1.15},w=q.sand?'There’s sand':'There’s a level place';
        ctx.island.place({x:at.x,y:c117Gy(at.x,at.z)+.02,z:at.z},q);taken=true;
        stage(H=>{Li(H,yaw(at,q),'grave16');for(let i=0;i<n;i++){const o={x:q.x-1.7-i*.85,z:q.z+.2};c117Put('shroud16',c117TRS(o.x,c117Gy(o.x,o.z),o.z,.12+i*.2,0,0,1),{tint:[.5,.5,.54]})}
          c117Light(q.x+2,c117Gy(q.x,q.z)+3.4,q.z+2,9,[.5,.62,.95],.5);lens(H,'grave16',[head(at,.7),head({x:q.x-1.7,z:q.z+.2},.3)],3.2,.7)},p.tod);
        scene('Above the tide','Lisuna',w+(n>1?' under the cliff, above the line of the weed. I carry them up one at a time. ':' under the cliff, above the line of the weed. I carry her up. ')+(L2.some(b=>b.key==='hesa')?'Her foot comes out of the stones now.':'')+'\n\nI dig with a flat stone and then with my hands.','grief',[['Dig',()=>{
          for(const b of L2){const pr=prop(b);b.st='lisuna';if(pr){try{remember63({n:b.name,d:T.day,buried:true,cave16:true,place:'the ground above the goat cliffs',home:'Laid in the ground above the goat cliffs, under stones.'});delete CEM63.pending[b.name]}catch(_){}removeProp(pr,false)}}
          T.grave={x:q.x,z:q.z,a:q.a,n};T.buried='lisuna';T.buriedDay=dayCount;taken=false;p.tod=todOf(5.4);
          const by={x:side(n-1).x+1.25,z:q.z+.35},mid={x:q.x+(n-1)*.75,z:q.z};ctx.island.place({x:by.x,y:c117Gy(by.x,by.z)+.02,z:by.z},mid);
          stage(H=>{ledge(T,5.4,.016);Li(H,yaw(by,mid),'ground16');lens(H,'grave16b',[head(by,.8),head(q,.4)],3.3,.7)},todOf(6.05));
          scene('Above the tide','Lisuna',(n>1?'Two of them, side by side.':'One, by herself.')+' I put the last stone on when I can already see my hands.','grief',[['Go home',()=>{ctx.story.wakes16='sleep';ctx.finish()}]]);
        }]]);
      }
      function graveSpot(){
        for(const sand of [true,false])for(const c of [E,S])for(let r=0;r<14;r+=1)for(let i=0;i<12;i++){const a=i*PI/6,x=floor(c.x+sin(a)*r)+.5,z=floor(c.z+cos(a)*r)+.5,y=groundY(floor(x),floor(z))+1;
          if(y<SEA+2||y>SEA+5||!standOK(floor(x),y,floor(z))||!standOK(floor(x)+1,groundY(floor(x)+1,floor(z))+1,floor(z)))continue;
          if(sand&&(get(floor(x),y-1,floor(z))!==SAND||get(floor(x)+1,y-1,floor(z))!==SAND)||abs(c117Gy(x+1.4,z)-c117Gy(x,z))>.5)continue;return {x,y:y+.02,z,a:0,sand}}
        return null;
      }
      function fetch(){
        const L2=lying(T),l=max(.1,dist(S,E)),u={x:(E.x-S.x)/l,z:(E.z-S.z)/l},q={x:S.x+u.x*3-u.z*1.2,z:S.z+u.z*3+u.x*1.2};let part=0;p.route='';
        ctx.island.place({x:q.x,y:c117Gy(q.x,q.z)+.02,z:q.z},S);
        // Where the rock is dry: the highest level place an arm's reach up from the stone.
        let D=null;for(let r=1.8;r<4.4;r+=.4)for(let i=-3;i<4;i++){const a=yaw(S,E)+i*.35,x=S.x-sin(a)*r,z=S.z-cos(a)*r,g=c117Gy(x,z),rough=max(abs(c117Gy(x+.7,z)-g),abs(c117Gy(x-.7,z)-g),abs(c117Gy(x,z+.7)-g),abs(c117Gy(x,z-.7)-g)),v=min(g-tideSurf1125(),.5)*2-rough*3-r*.1;if(!D||v>D.v)D={x,z,v,a}}
        const two=L2.length>1,blade=L2.some(b=>b.by!=='the sea'),lay2=i=>({x:D.x+cos(D.a)*(i-(two?.5:0))*.8,z:D.z-sin(D.a)*(i-(two?.5:0))*.8});
        const cord=(a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,d=hypot(dx,dz);c117Put('rope16',c117TRS(a.x,a.y,a.z,c117Yaw(dx,dz),atan2(dy,d),0,[1,1,hypot(d,dy)]))};
        const hand=(o,to)=>{const a=yaw(o,to);return {x:o.x-sin(a)*.44,y:c117Gy(o.x,o.z)+.98,z:o.z-cos(a)*.44}};
        stage(H=>{ledge(T,hour(),.016);
          if(!part){party(H);const t={x:S.x+u.x*2.3+u.z*.25,z:S.z+u.z*2.3-u.x*.25},h=hand(t,S);cord({x:S.x,y:c117Gy(S.x,S.z)+.44,z:S.z},h);cord(h,hand(P,S));Li(H,yaw(P,S),'rope16');view(H,'five16',{x:S.x+u.x*.6,y:S.y+.95,z:S.z+u.z*.6},4.2,.9,yaw(S,E)+1.9,.15);return}
          for(let i=0;i<L2.length;i++){const o=lay2(i);c117Put('shroud16',c117TRS(o.x,c117Gy(o.x,o.z),o.z,D.a+.1*i,0,0,1))}
          // Soren by their heads, Ivo where the ground can be read, the rest standing back with their hands empty.
          const spot=(a,r)=>({x:D.x-sin(D.a+a)*r,z:D.z-cos(D.a+a)*r}),C=(n,o,ps,o2)=>c117Cast(n,o.x,c117Gy(o.x,o.z),o.z,yaw(o,D),ps,{talk:H.talk(n.split(' ')[0]),...o2});
          C('Soren Moss',spot(.35,1.3),'kneel');C('Ivo Reed',spot(-1.5,1.75),part===2?'read16':'watch',part===3&&T.pole?{held:{hand:'l',m:'halfPole16',rot:[1.2,0,0]},look:.3}:undefined);
          C('Tobin Moss',spot(2.5,2.1),'watch');C('Oren Clay',spot(-2.6,2.2),'watch');C('Toma Fen',spot(3.4,2.5),'watch');
          Li(H,yaw(P,D),'watch');view(H,'five16b'+(part>1),part>1?{...spot(-1.2,1.1),y:c117Gy(D.x,D.z)+.8}:{x:D.x,y:c117Gy(D.x,D.z)+.55,z:D.z},part>1?2.7:3.5,part>1?.3:.8,D.a+(part>1?-2.3:2.2),.15)},p.tod);
        const end=()=>{taken=false;T.went=dayCount;fetched(T,'family');spend(2);T.ivoSaid=dayCount;back()};
        const said=()=>{part=3;scene('Low water','Ivo',(T.pole?'Ivo is looking at the broken pole.':T.hands?'Ivo looks at the stone. Then he looks at my hands.':'Ivo looks at the stone. Then he looks at my hands, which have nothing wrong with them.')+'\n\n“It took five of us. In daylight. With the water out.”\n\nHe doesn’t say it to me.','grief',[['Go home with them',end]])};
        const read=()=>{part=2;scene('Low water','Ivo','He’s on one knee where the rock is dry.\n\n“A blade did this. Two men in boots came down, and went back up.”','grief',[['…',said]])};
        scene('Low water','Lisuna','Five of them round the big stone, with poles and a rope. Nobody talks. Tobin counts with his chin and they all lean at once.\n\nThey give me the end of the rope.','grief',[['Pull',()=>{part=1;taken=true;
          const w={x:D.x-sin(D.a+1.5)*2.1,z:D.z-cos(D.a+1.5)*2.1};ctx.island.place({x:w.x,y:c117Gy(w.x,w.z)+.02,z:w.z},D);
          scene('Low water','Soren',(two?'They bring them out onto the dry rock, one and then the other.':'They bring her out onto the dry rock.')+' Soren puts his cloak over '+(two?'both of them. It isn’t wide enough.':'her and tucks it in, all the way round.'),'grief',[['…',blade?read:said]])}]]);
      }
      function ivo(){
        const q=ivoQ(),c=HH.birthday16.clearing(home);T.ivoSaid=dayCount;ctx.island.place({x:q.x+1.5,y:c117Gy(q.x+1.5,q.z)+.02,z:q.z},q);
        stage(H=>{c117Cast('Ivo Reed',q.x,c117Gy(q.x,q.z),q.z,yaw(q,P),'read16',{talk:H.talk('Ivo'),held:T.carried&&T.pole?{hand:'l',m:'halfPole16',rot:[1.2,0,0]}:undefined});Li(H,yaw(P,q));
          lens(H,'ivo16',[head(q,.9),head(P,1.35)],2.8,.25,.35)},p.tod);
        if(T.carried)return scene('At the door','Ivo','He’s squatting where I have to step over him.\n\n“Her foot was in the stones.'+(T.pole?' Somebody broke a pole.':T.hands?' Somebody dug round it with their hands.':'')+'”\n\nHe looks up.\n\n“You said she fell.”','grief',[['Say nothing',go()]]);
        scene('At the door','Ivo','He’s squatting where I have to step over him, drawing in the dust with a stick.\n\n“A blade did this. Two men in boots came down, and went back up.”','grief',[['…',()=>
          scene('At the door','Ivo','“And before them, one barefoot woman went away by herself. Walking. Not running.”\n\nHe isn’t looking at the dust any more. He’s looking at my foot. He’s known it since I was four.','grief',[['Say nothing',go()]])]]);
      }
    }
    function menu(choices,back){
      if(low&&T.fetch===dayCount&&hour()<low+1.2)choices.push(['Go down to the rocks with them',()=>{p.route='rocks16';back()}]);
    }
    // At home, before she lies down.
    function evening(go){if(!T.supper||!taviEnt())return false;p.route='supper16';go();return true}
    function stop(){taken=false;hum?.stop();if(run===api)run=null}
    const api={tick,draw,menu,play,evening,stop,p,get line(){return line},state:()=>({low,steps,seat:seatQ,trees:{x:trees.x,z:trees.z},ivo:ivoQ(),S,E,hour:hour()})};
    return run=api;
  }
  const S0=S;
  // Her day keeps its own tide: the sea on the hour she is living, not on the founder's.
  { const old=tideSurf1125;tideSurf1125=function(){if(!run||!HH.islandNight.active||!Number.isFinite(run.p.tod))return old.apply(this,arguments);const k=tod;tod=run.p.tod;try{return old.apply(this,arguments)}finally{tod=k}} }
  function mateoLine(){const T=rec();if(!T)return '';const n=days(T);return n<=2?'His own bed. Gil isn’t talking this morning.':''}
  return {settle,mateoLine,start,daily,bind,lowWater,places,STATS,record:rec,prep:()=>run?.p||null,state:()=>run?.state()||null};
})();
/* ===================== END 055zzzzt ===================== */
