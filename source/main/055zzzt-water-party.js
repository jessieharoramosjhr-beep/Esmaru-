/* A boat for water. Open days §§2–3, OPEN-DAYS-SOURCES, the 8 and 12
   January journal entries. [G] Two men, a stretch of the real spring path
   and a single chance to reach their kit each morning. */
HH.waterParty16=(()=>{
  // Lisuna lets the knot slide through her fingers, listening over her shoulder.
  C117_POSE.kit16=(A,D,k,t)=>{
    C117_POSE.kneel(A,D);
    const u=clamp(k/.92,0,1),reach=u*u*(3-2*u),listen=clamp((k-1.1)/.65,0,1);
    A.T1[0]=-.24-.54*reach;A.T1[1]=-.1*reach;
    A.H1[0]=-.36+.56*listen;A.H1[1]=-.38*listen+.035*Math.sin(t*1.9);
    A.la=.4;A.lf=1.22;A.lz=.23;
    A.ra=.4+.16*reach;A.rf=1.18-.98*reach;A.rz=-.16;
  };
  C117_BUILD.kit16=d=>{
    const sail=[.62,.49,.32],rope=[.24,.14,.085];
    mbEll(d,[0,.11,0],[.27,.12,.14],sail,8);
    for(const x of [-.125,.125]){
      mbBox(d,x,.215,0,.022,.026,.14,rope);
      for(const z of [-.12,.12])mbBox(d,x,.11,z,.022,.17,.02,rope);
    }
    mbEll(d,[.125,.24,.018],[.04,.032,.052],rope,6);
  };
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
  const jug={hand:'r',m:'workJug19',off:[0,-.085,0],upright:true,grip:.36};
  const blade={m:'steel16',hand:'r',rot:[1.48,0,0]};
  function start(ctx,id,p,L,save){
    if(id==='night16'||!L.spring)return;
    const day=id==='hunt16'?3:2;
    const road=HH.shore18.state().route;
    let end=road.length-1;
    while(end>0&&dist(road[end],L.spring)>.8)end--;
    if(end<8)return;
    const from=Math.max(0,end-26),mark=road[end-4],length=end-from;
    const angleKit=c117Yaw(road[end-2].x-mark.x,road[end-2].z-mark.z);
    const kit={x:mark.x-.58*Math.sin(angleKit),z:mark.z-.58*Math.cos(angleKit)};
    const jar={x:kit.x-.43*Math.cos(angleKit),z:kit.z+.43*Math.sin(angleKit)};
    const log=p.water??={};
    const w=log[day]??={age:0,failures:0};
    const lead={},rear={};
    let risk=0,seen=false,check=0,ear=w.heard?7:0,walk=0,rest=false,lastStep=-1;
    function active(){return !w.done&&p.tod>=.10&&p.tod<.25}
    function point(a,n){
      const i=Math.min(end-1,Math.max(from,Math.floor(n))),q=road[i],r=road[i+1],u=n-i;
      a.x=q.x+(r.x-q.x)*u;a.z=q.z+(r.z-q.z)*u;a.y=q.y+(r.y-q.y)*u;
      a.yaw=c117Yaw(r.x-q.x,r.z-q.z);
    }
    function place(){
      const t=w.age%(length/1.26+42+length/1.24);
      rest=t>=length/1.26&&t<length/1.26+42;
      walk=rest?length:Math.min(length,t*1.26,length-(t-length/1.26-42)*1.24);
      point(lead,from+walk);point(rear,from+Math.max(0,walk-2));
      if(walk<2){point(rear,from);point(lead,from+2)}
      if(!rest&&t>length/1.26){lead.yaw+=Math.PI;rear.yaw+=Math.PI}
    }
    place();
    function detects(a){
      const d=dist(a,P);
      if(d>13||Math.abs(P.y-a.y)>3)return false;
      if(!lawLOS(a.x,a.y+1.36,a.z,P.x,P.y+(CB.crouch?.82:1.28),P.z)||lisunaTrunkBetween(P.x,P.z,a.x,a.z))return false;
      const dot=-(Math.sin(a.yaw)*(P.x-a.x)+Math.cos(a.yaw)*(P.z-a.z));
      return d<1.15||dot>d*.54&&d<(CB.crouch?5:12)||!CB.crouch&&d<6||P.sprint&&d<10;
    }
    function menu(opts,back){
      if(!active())return;
      opts.push(p.route==='water'?['Leave the water party',()=>{p.route='';back()}]:
        ['Shadow the men going for water',()=>{p.route='water';back()}]);
    }
    function advance(dt){
      if(active()){w.age+=dt;place()}
    }
    function tick(dt,leg,use){
      if(!active()){
        if(p.route==='water')p.route='';
        return;
      }
      advance(dt);
      const close=dist(P,rear),selected=p.route==='water';
      if(!selected&&close>10)return;
      if(!selected){
        leg.hint='They’re taking our water.   Y / E · Follow quietly';
        if(use){p.route='water';save();return 'tracking'}
        return;
      }
      leg.noPin=false;leg.target=rest?mark:rear;
      leg.goal='The water party';
      leg.hint=rest?'B · Stay low. Get behind the man with the jug.':'Stay behind them. Crouch and listen.';
      if(w.grace>0){
        w.grace-=dt;leg.hint='Stay low. Move behind them.';return;
      }
      check-=dt;
      if(check<=0){
        check=.12;seen=detects(lead)||detects(rear);
        if(close<12&&!rest&&Math.floor(walk)!==lastStep){lastStep=Math.floor(walk);ctx.island.mix.hit(rear,true)}
      }
      risk=clamp(risk+dt*(seen?1:-1.15),0,1.15);
      if(risk>=1.15){
        w.failures++;save();return 'caughtWater';
      }
      if(risk>.12){leg.hint='He heard me.   B · Get down and break sight';return}
      if(close<9&&CB.crouch&&Math.abs(P.y-rear.y)<3&&!w.heard){
        ear+=dt;
        leg.hint=ear<2?'Gil    “…agua… antes…”':'Battista    “…la cuerda… al alba.”';
        if(ear>=4){
          w.heard=true;p.intel.words=['agua','cuerda','al alba'];save();
        }
        return;
      }
      if(w.heard&&!p.intel.translated&&ear<7&&close<9){
        ear+=dt;leg.hint='Water. Rope. I’ll ask Mother about the last part.';return;
      }
      if(rest&&dist(P,mark)<2.1&&Math.abs(P.y-mark.y)<1.5&&CB.crouch){
        leg.hint='Y / E · Reach for the bundle';
        if(use){save();return 'bundle'}
      }
    }
    function draw(){
      if(!active()||dist(P,rear)>42)return;
      const a=c117Cast('Gil',lead.x,c117Gy(lead.x,lead.z),lead.z,lead.yaw,rest?'kneel':null);
      const b=c117Cast('Battista',rear.x,c117Gy(rear.x,rear.z),rear.z,rear.yaw,rest?'watch':null);
      a.held=blade;b.held=rest?null:jug;
      if(rest){
        c117Put('workJug19',c117TRS(jar.x,c117Gy(jar.x,jar.z)-.055,jar.z,angleKit));
        c117Put('kit16',c117TRS(kit.x,c117Gy(kit.x,kit.z),kit.z,angleKit));
        a.talk=w.age%4<2;b.talk=!a.talk;
      }else{
        a.spd=b.spd=1.26;a.anim=walk*4;b.anim=a.anim+.78;a.mvf=b.mvf=.82;
      }
    }
    function resolve(result,stage,view,back){
      const caught=result==='caughtWater';
      const q=caught?P:mark,angle=caught?c117Yaw(rear.x-P.x,rear.z-P.z):angleKit;
      const target={x:q.x-.53*Math.sin(angle),y:q.y+.56,z:q.z-.53*Math.cos(angle)};
      stage(h=>{
        draw();c117Cast('Lisuna',q.x,q.y,q.z,angle,caught?'kneel':'kit16',{k:h.beat});
        view(h,(caught?'waterSeen':'waterKit')+day,target,2.58,.94,angle+1.04,innerHeight<475?.51:.29);
      },p.tod);
      function finish(what){
        w.done=what;p.route='';
        if(what==='spill'){p.flags.waterSpoiled=true;ctx.island.mix.spill(mark)}
        else if(what==='biscuit'){HH.waterFood16?.stole(p);ctx.island.mix.hit(mark)}   // eaten on the way or taken home (055zzzzu)
        else if(what!=='skip'&&what!=='leave'){p.items.push(what);ctx.island.mix.hit(mark)}
        back();
      }
      if(caught){
        const options=[['Retry from here',()=>{w.grace=2.5;crouch111(true);back()}]];
        if(w.failures>=3)options.push(['Let them go',()=>finish('skip')]);
        return ctx.scene('Mission failed','Lisuna','One of them calls out. The other blocks my way home.','fear',options);
      }
      const opts=[];
      for(const [item,label] of [['knife','Take the small knife'],['cord','Pull out a length of cord'],['flint','Take the flint']]){
        if(!p.items.includes(item))opts.push([label,()=>finish(item)]);
      }
      if(HH.waterFood16&&!p.food16?.stole)opts.push(['Take a ship’s biscuit',()=>finish('biscuit')]);
      if(!p.flags.waterSpoiled)opts.push(['Tip dirt into their jug',()=>finish('spill')]);
      opts.push(['Leave it all',()=>finish('leave')]);
      ctx.scene('One hand free','Lisuna','I pinch the loose end of the knot. The jug rocks. I can reach one thing before he turns.','guard',opts);
    }
    // The whistle chase (055zzzw) takes the two men over, and a retry rewinds their walk.
    return {advance,tick,draw,resolve,menu,mark,rear,lead,active,get age(){return w.age},set age(v){w.age=v;place()}};
  }
  // [G] A loaded sling beside the trail. The stolen knife stays a tool.
  // Lisuna still makes her attack with the bone. Reset the sling on a retry.
  C117_BUILD.sling16=d=>{
    const cord=[.59,.41,.23],wood=[.27,.155,.084];
    mbCyl(d,[0,0,0],[0,1.24,0],.055,.042,6,wood,true);
    mbCyl(d,[0,1.16,0],[.39,1.2,0],.038,.029,6,wood,true);
    for(let i=0;i<3;i++)mbCyl(d,[0,1.1+i*.035,0],[0,1.13+i*.035,0],.061,.061,7,cord);
  };
  C117_BUILD.tie16=d=>mbCyl(d,[0,0,0],[0,.34,0],.012,.012,6,[.6,.45,.29]);
  function diversion(prep,point,angle,mix){
    const labels={knife:'Cut the jug loose',cord:'Pull down the jug',flint:'Throw flint at the jug'};
    const items=prep?.items?.filter(item=>Object.hasOwn(labels,item));
    if(!items?.length)return;
    const post=point({},4.3,1.04),jar=point({},4.3,.74);
    let elapsed=-1,used='',hit=false;
    function tick(dt,p,press){
      if(elapsed>=0){
        elapsed+=dt;
        if(!hit&&elapsed>=.42){hit=true;mix.hit(jar);mix.spill(jar)}
        return;
      }
      if(!press||!available(p))return;
      used=available(p);elapsed=0;
    }
    function available(p){
      if(elapsed>=0||Math.abs(p.y-jar.y)>1.6)return;
      const d=dist(p,jar);
      return items.find(k=>d<(k==='knife'?1.95:k==='cord'?3.6:5.5));
    }
    function draw(){
      const u=clamp(elapsed/.42,0,1),f=u*u;
      c117Put('sling16',c117TRS(post.x,post.y,post.z,angle+Math.PI));
      if(!used)c117Put('tie16',c117TRS(jar.x,post.y+.85,jar.z,angle));
      c117Put('workJug19',c117TRS(jar.x,(post.y+.49)*(1-f)+(jar.y+.13)*f,jar.z,angle,1.55*f));
    }
    function hint(p){
      const k=available(p);
      return k?'Y / E · '+labels[k]:elapsed>=0&&elapsed<.42?'Wait for the clay to hit.':
        active()?'He’s looking away. Move now.':'';
    }
    const active=()=>hit&&elapsed<4.4;
    return {draw,tick,active,hint,turn:()=>active()?Math.min(1,(elapsed-.42)*3,(4.4-elapsed)*2):0,
      get used(){return used},jar};
  }
  return {start,diversion};
})();
