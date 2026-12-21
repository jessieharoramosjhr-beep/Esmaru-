/* A boat for water. Open days §§2–3, OPEN-DAYS-SOURCES, the 8 and 12
   January journal entries. [G] Two men, a stretch of the real spring path
   and a single chance to reach their kit each morning. */
HH.waterParty16=(()=>{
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
        c117Put('workJug19',c117TRS(mark.x,c117Gy(mark.x,mark.z),mark.z,0));
        c117Put('band16',c117TRS(mark.x+.23,c117Gy(mark.x+.23,mark.z),mark.z,1.25,1.5,0,1.5));
        a.talk=w.age%4<2;b.talk=!a.talk;
      }else{
        a.spd=b.spd=1.26;a.anim=walk*4;b.anim=a.anim+.78;a.mvf=b.mvf=.82;
      }
    }
    function resolve(result,stage,view,back){
      const caught=result==='caughtWater';
      const target={x:P.x,y:P.y+.75,z:P.z},angle=c117Yaw(rear.x-P.x,rear.z-P.z);
      stage(h=>{
        draw();c117Cast('Lisuna',P.x,P.y,P.z,angle,caught?'kneel':'reach',{k:Math.min(1,h.beat)});
        view(h,'waterKit',target,2.38,.77,angle+1.44,.21);
      },p.tod);
      function finish(what){
        w.done=what;p.route='';
        if(what==='spill'){p.flags.waterSpoiled=true;ctx.island.mix.spill(mark)}
        else if(what!=='skip'&&what!=='leave'){p.items.push(what);ctx.island.mix.hit(mark)}
        back();
      }
      if(caught){
        const options=[['Retry from here',()=>{w.grace=2.5;crouch111(true);back()}]];
        if(w.failures>=3)options.push(['Let them go',()=>finish('skip')]);
        return ctx.scene('Mission failed','Lisuna','Gil sees me in the water before he turns around.','fear',options);
      }
      const opts=[];
      for(const [item,label] of [['knife','Take the small knife'],['cord','Pull out a length of cord'],['flint','Take the flint']]){
        if(!p.items.includes(item))opts.push([label,()=>finish(item)]);
      }
      if(!p.flags.waterSpoiled)opts.push(['Tip dirt into their jug',()=>finish('spill')]);
      opts.push(['Leave it all',()=>finish('leave')]);
      ctx.scene('One hand free','Lisuna','I pinch the loose end of the knot. The jug rocks. I can reach one thing before he turns.','guard',opts);
    }
    return {advance,tick,draw,resolve,menu,mark,rear};
  }
  return {start};
})();
