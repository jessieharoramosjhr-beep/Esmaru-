/* Open days §3.5: bring Oren's goats down off the slope, into a pen under a rock face (HH.roundUp16).
   What: in daylight on the second day, Plans offers "Help Oren bring the goats down". Oren waits at a pen against a rock
   face (the fold is out: Oswin is tied in it, and the goats will not go near him). Four goats graze the slope below.
   Lisuna walks round behind them and pushes them in; Oren stands at the side of the gap as the wing. Running inside
   their flight zone makes them bolt in different directions; a goat that runs too far is left on the cliff. Kind or
   sharp words at the end set prep16.family.oren, and the third morning and Oren's memory say so.
   Why: docs/plans/LISUNA-OPEN-DAYS.md §3.5 and docs/LISUNA-OPEN-HANDOFF.md "Remaining design work".
   Research (docs/plans/OPEN-DAYS-SOURCES.md, docs/LISUNA-DAYS.md §3):
     [S] corrals and cave pens for pre-Hispanic goats; gambuesa and the apañada round-up.
     [S] Grandin: an animal moves away when a handler enters its flight zone and forward when the handler is behind the
         point of balance; pressing too hard makes it bolt. MLA goat factsheet: goats can react explosively when pushed
         too fast, and a separated goat tries to rejoin the mob.
     [G] four goats, the zone sizes, speeds, the 38 m "lost" line, the pen of stacked stone, every line of dialogue.
   Frame rules: four goats, no allocation in the step (state lives on the entity, scratch points are reused), the walls
   are one mesh built once, and the goats are removed when the round-up ends. Nothing here is saved but the result. */
HH.roundUp16=(()=>{
  const N=4,FLIGHT=4.6,BOLT=8,PEN=1.9,LOST=38,LIMIT=210;
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
  // The herd lives outside setup: the open day is rebuilt after every scene, the goats are not.
  let herd=null;
  const C={x:0,y:0,z:0},W={x:0,y:0,z:0},TRY=[0,.6,-.6,1.2,-1.2,1.9,-1.9];
  // The pen: a half ring of stacked stone against the rock, open towards the slope. Built once.
  C117_BUILD.pen16=d=>{
    let s=31;
    for(let i=0;i<15;i++){
      const a=-1.95+i*.28;if(Math.abs(a)<.4)continue;
      const x=Math.sin(a)*1.75,z=Math.cos(a)*1.75;
      for(let k=0;k<2;k++){
        const g=.25+.09*((s=(s*73+11)%97)/97);
        mbEll(d,[x,.15+k*.26,z],[.22,.14,.18],[g,g*.93,g*.86],7,.07,s+k);
      }
    }
  };
  // The pen and the thorns are laid in real stone and real twigs by 055zzzzzzq; these stand in only if that is switched off.
  C117_BUILD.gate16=C117_BUILD.thorn16=d=>{
    for(let i=0;i<5;i++)mbCyl(d,[-.6+i*.3,0,0],[-.5+i*.24,.62+.1*(i%2),.12],.025,.008,4,[.28,.22,.15]);
    mbCyl(d,[-.7,.3,0],[.7,.34,.04],.03,.02,4,[.3,.24,.16]);
  };
  C117_POSE.herd16=(A,D,k,t)=>{const s=Math.sin(t*1.4)*.08;A.la=.8+s;A.ra=.8-s;A.lf=A.rf=.22;A.lz=.85;A.rz=-.85;A.T1[0]=.08};
  // Ground under a step, with no allocation: the top of the column, or NaN where a goat cannot stand.
  function top(x,z,from){
    const fx=Math.floor(x),fz=Math.floor(z);
    if(fx<4||fz<4||fx>=SX-4||fz>=SZ-4)return NaN;
    const y=groundY(fx,fz)+1;
    if(y<=SEA+2||!standOK(fx,y,fz)||waterAt(fx+.5,y,fz+.5)||Math.abs(y-from)>1.2)return NaN;
    return y;
  }
  const stand=(x,z)=>top(x,z,groundY(Math.floor(x),Math.floor(z))+1);
  // A pen site: dry ground with a rock face rising behind it and a slope of grazing in front, away from the fold, the
  // houses' doors and the unmarked strand, reachable from home.
  function find(L,dry,reachable){
    const list=[];
    for(let r=18;r<=56;r+=3)for(let i=0;i<24;i++){
      const a0=i*Math.PI/12+r*.37,q=dry(L.start.x+Math.sin(a0)*r,L.start.z+Math.cos(a0)*r);
      if(!q||L.fold&&dist(q,L.fold)<24||L.aulinai&&dist(q,L.aulinai)<32||L.spring&&dist(q,L.spring)<10)continue;
      for(let j=0;j<8;j++){
        const a=j*Math.PI/4,bx=Math.sin(a),bz=Math.cos(a);
        const rise=groundY(Math.floor(q.x+bx*1.6),Math.floor(q.z+bz*1.6))+1-Math.floor(q.y);
        if(rise<2)continue;
        // The slope in front: a walkable line out to 13 m and room either side of it.
        let y=Math.floor(q.y),ok=true;
        for(let k=2;k<=13&&ok;k++){const h=top(q.x-bx*k,q.z-bz*k,y);if(h!==h)ok=false;else y=h}
        for(const s of [-3,3]){if(!ok)break;const h=stand(q.x-bx*10+bz*s,q.z-bz*10-bx*s);if(h!==h||Math.abs(h-y)>3)ok=false}
        if(!ok)continue;
        list.push({x:q.x,y:q.y,z:q.z,a:a+Math.PI,s:(q.y-L.start.y)*.8+Math.min(rise,5)-Math.abs(r-30)*.15});
      }
    }
    list.sort((a,b)=>b.s-a.s);
    for(let i=0;i<Math.min(10,list.length);i++)if(reachable(L.start,list[i]))return list[i];
    return null;
  }
  function clear(){
    if(!herd)return;
    for(const e of herd.goats){e.dead=true;const i=ents.indexOf(e);if(i>=0)ents.splice(i,1)}
    try{herd.mix?.remove(herd.voice)}catch(_){}
    herd=null;
  }
  function spawn(ctx,p,q){
    clear();
    const ox=Math.sin(q.a),oz=Math.cos(q.a),goats=[];
    for(const [k,s] of [[9,-2.5],[11,1.5],[13,-.5],[10.5,3.2]]){
      let x=q.x+ox*k+oz*s,z=q.z+oz*k-ox*s,y=stand(x,z);
      for(let n=0;n<4&&y!==y;n++){x-=ox;z-=oz;y=stand(x,z)}
      if(y!==y)continue;
      const e=spawnMob('goat72',x,y+.02,z);if(!e)continue;
      Object.assign(e,{lisuna16:1,q72:1,onGround:true,coat82:1+goats.length%4,h16:0,panic16:0,px16:0,pz16:0,lost16:0});
      goats.push(e);
    }
    const audio=new Audio('audio/fauna/goat-bleat.mp3'),at={x:q.x,y:q.y+.5,z:q.z};
    let voice=null;try{voice=ctx.island.mix?.add(audio,at,14,.8)}catch(_){}
    herd={p,q,goats,t:0,penned:0,lost:0,scatter:0,audio,at,voice,mix:ctx.island.mix,last:'',hint:'',
      wing:{x:q.x+ox*2.3+oz*1.9,y:q.y,z:q.z+oz*2.3-ox*1.9}};
    herd.wing.y=c117Gy(herd.wing.x,herd.wing.z);
  }
  function bleat(e){
    if(!herd)return;herd.at.x=e.x;herd.at.y=e.y+.6;herd.at.z=e.z;
    try{herd.audio.currentTime=0;herd.audio.play()?.catch?.(()=>{})}catch(_){}
    if(typeof GOAT16!=='undefined')GOAT16.cry(e);
  }
  function move(e,wx,wz,speed,dt){
    const l=Math.hypot(wx,wz);
    if(!(l>1e-4)||speed<=0){e.vx=e.vz=0;return}
    wx/=l;wz/=l;
    const step=speed*dt,base=Math.floor(e.y+.1);
    for(let i=0;i<TRY.length;i++){
      const c=Math.cos(TRY[i]),s=Math.sin(TRY[i]),dx=wx*c-wz*s,dz=wx*s+wz*c;
      const y=top(e.x+dx*Math.max(step,.35),e.z+dz*Math.max(step,.35),base);
      if(y!==y)continue;
      e.x+=dx*step;e.z+=dz*step;e.y+=(c117Gy(e.x,e.z)+.02-e.y)*Math.min(1,dt*10);
      e.vx=dx*speed;e.vz=dz*speed;faceTo(e,dx,dz,6,dt);e.anim=(e.anim||0)+speed*dt*4.2;
      return;
    }
    e.vx=e.vz=0;
  }
  // One step of the herd: flight from Lisuna, regrouping, Oren as the wing, the pen's pull near the gap.
  function step(dt){
    const H=herd,q=H.q,O=H.wing,sp=Math.hypot(P.vx||0,P.vz||0),running=(P.sprint&&sp>2.2)||sp>4.8;
    let cx=0,cz=0,n=0;
    for(const e of H.goats)if(!e.h16){cx+=e.x;cz+=e.z;n++}
    if(n){cx/=n;cz/=n}
    for(const e of H.goats){
      if(e.h16===1){
        // In the pen: settle at its own place along the back wall.
        const k=e.slot16%4,u=k&1?.72:-.72,v=k<2?-.62:.42,ox=Math.sin(q.a),oz=Math.cos(q.a);
        const sx=q.x+oz*u+ox*v,sz=q.z-ox*u+oz*v,l=Math.hypot(sx-e.x,sz-e.z);
        if(l>.15)move(e,sx-e.x,sz-e.z,.8,dt);else e.vx=e.vz=0;
        continue;
      }
      if(e.h16===2){
        // Gone up the cliff: out of sight in a few seconds.
        if((e.lost16-=dt)>0)move(e,e.px16,e.pz16,3,dt);else{e.vx=e.vz=0;e.hidden=true}
        continue;
      }
      const dx=e.x-P.x,dz=e.z-P.z,d=Math.hypot(dx,dz)||1e-3;
      let wx=0,wz=0,speed=0;
      if(e.panic16>0){e.panic16-=dt;wx=e.px16;wz=e.pz16;speed=3.3}
      else if(running&&d<BOLT){
        const a=Math.atan2(dx,dz)+(Math.random()-.5)*2.4;
        e.px16=Math.sin(a);e.pz16=Math.cos(a);e.panic16=1.4+Math.random();wx=e.px16;wz=e.pz16;speed=3.3;
        H.scatter++;bleat(e);
      }else{
        const ccx=cx-e.x,ccz=cz-e.z,cl=Math.hypot(ccx,ccz);
        if(d<FLIGHT){
          const press=(FLIGHT-d)/FLIGHT;wx=dx/d;wz=dz/d;
          if(cl>1.5){wx+=ccx/cl*.35;wz+=ccz/cl*.35}
          const tx=q.x-e.x,tz=q.z-e.z,tl=Math.hypot(tx,tz)||1;
          if((wx*tx+wz*tz)/tl>-.2){wx+=tx/tl*.45;wz+=tz/tl*.45}
          speed=.9+press*1.9;
        }else if(cl>3.2){wx=ccx;wz=ccz;speed=.7}
      }
      if(speed>0){
        const ox=e.x-O.x,oz=e.z-O.z,ol=Math.hypot(ox,oz)||1e-3;
        if(ol<3.4){wx+=ox/ol*1.1*(3.4-ol)/3.4;wz+=oz/ol*1.1*(3.4-ol)/3.4}
        // Near the pen it walks for the gap, not through the stones.
        const ax=e.x-q.x,az=e.z-q.z,al=Math.hypot(ax,az)||1e-3,inGap=(ax*Math.sin(q.a)+az*Math.cos(q.a))/al>.9;
        const gx=inGap?q.x:q.x+Math.sin(q.a)*2.5,gz=inGap?q.z:q.z+Math.cos(q.a)*2.5,tx=gx-e.x,tz=gz-e.z,tl=Math.hypot(tx,tz)||1e-3;
        if(al<5&&e.panic16<=0){wx+=tx/tl*.8;wz+=tz/tl*.8}
      }
      move(e,wx,wz,speed,dt);
      const pl=Math.hypot(e.x-q.x,e.z-q.z);
      if(pl<PEN&&(e.x-q.x)*Math.sin(q.a)+(e.z-q.z)*Math.cos(q.a)>-.6){e.h16=1;e.slot16=H.penned++;e.panic16=0;bleat(e)}
      else if(pl>LOST){e.h16=2;e.lost16=3;H.lost++;const l=Math.hypot(e.x-q.x,e.z-q.z)||1;e.px16=(e.x-q.x)/l;e.pz16=(e.z-q.z)/l}
    }
    C.x=n?cx:q.x;C.z=n?cz:q.z;C.y=n?H.goats[0].y:q.y;
    n=0;for(const e of H.goats)if(!e.h16)n++;
    return n;
  }
  function setup(ctx,p,L,id,reachable,dry){
    if(id==='hunt16'||id==='night16'||p.flags.herded){clear();return}
    if(herd&&herd.p!==p)clear();
    const open=()=>p.tod<.6;
    function menu(choices,back){
      if(!open()||!dry)return;
      if(p.goats16===undefined)p.goats16=find(L,dry,reachable);
      if(!p.goats16)return;
      const on=p.route==='goats';
      choices.push([on?'Leave Oren with the goats':'Help Oren bring the goats down',()=>{if(on)clear();p.route=on?'':'goats';back()}]);
    }
    function tick(dt,leg,use){
      if(p.route!=='goats'){if(herd)clear();return}
      const q=p.goats16;
      if(!q){p.route='';return}
      leg.noPin=false;leg.goal='Help Oren bring the goats down';
      if(!herd){
        if(!open()){p.route='';return}
        const near=dist(P,q)<3.4&&Math.abs(P.y-q.y)<2;
        leg.target=q;leg.hint=near?'Y / E · Talk to Oren':'Oren is at the rock above the slope     ↓ / P · Plans';
        if(near&&use)return 'oren';
        return;
      }
      herd.t+=dt;
      const free=step(dt);
      leg.target=free?C:q;
      const text=free?'Goats in the pen '+herd.penned+' / '+herd.goats.length+'    Walk behind them. Running splits them.':'';
      if(text!==herd.last){herd.last=text;herd.hint=text+'     ↓ / P · Plans'}
      leg.hint=herd.hint;
      if(!free||herd.t>LIMIT||!open())return 'herded';
    }
    function draw(){
      const q=p.goats16;
      if(!q||p.route!=='goats'||dist(P,q)>48)return;
      c117Put('pen16',c117TRS(q.x,c117Gy(q.x,q.z),q.z,q.a));
      if(herd){const O=herd.wing;c117Cast('Oren Clay',O.x,O.y,O.z,c117Yaw(C.x-O.x,C.z-O.z),'herd16');return}
      const x=q.x+Math.sin(q.a)*.8,z=q.z+Math.cos(q.a)*.8;
      c117Cast('Oren Clay',x,c117Gy(x,z),z,q.a+Math.PI,'watch');
    }
    return {menu,tick,draw,get herd(){return herd},trace:()=>herd&&{t:herd.t,penned:herd.penned,lost:herd.lost,scatter:herd.scatter,
      goats:herd.goats.map(e=>[+e.x.toFixed(2),+e.z.toFixed(2),e.h16]),pen:[herd.q.x,herd.q.z],wing:[herd.wing.x,herd.wing.z]}};
  }
  // Oren at the rock: why the goats come down, and why not to the fold.
  function talk(ctx,goats,stage,view,done){
    const p=ctx.story.prep16,q=p.goats16,ox=Math.sin(q.a),oz=Math.cos(q.a),y=c117Gy(q.x,q.z);
    const lx=q.x+ox*2.2,lz=q.z+oz*2.2,ly=c117Gy(lx,lz);
    stage(h=>{
      c117Put('pen16',c117TRS(q.x,y,q.z,q.a));
      c117Cast('Oren Clay',q.x+ox*.8,y,q.z+oz*.8,q.a+Math.PI,'watch',{talk:h.talk('Oren')});
      c117Cast('Lisuna',lx,ly,lz,q.a,'watch',{talk:h.talk('Lisuna')});
      view(h,'oren16',{x:(q.x+lx)/2,y:(y+ly)/2+1.3,z:(q.z+lz)/2},3.8,.3,q.a+Math.PI/2,.12);
    },p.tod);
    ctx.scene('The high goats','Oren','Keremili, tamoki tole.\nGoats, go home.\n\nHe doesn’t look towards the fold. “They won’t go in there now. They can smell him.” He lifts his chin at the slope. “From the water, the men can see them. I want them under the rock before noon.\n\nGo round above them and walk them down to me. Walk. If you run, they split, and I lose the day finding them.”','guard',[
      ['“I’ll go round behind them.”',()=>{spawn(ctx,p,q);done()}]
    ]);
  }
  // The gap closes. What Oren says depends on how many came in. Then Lisuna's words, kind or sharp.
  function finish(ctx,goats,stage,view,done){
    const p=ctx.story.prep16,q=p.goats16,H=herd,n=H?H.penned:0,all=H?H.goats.length:N,scatter=H?H.scatter:0;
    const ox=Math.sin(q.a),oz=Math.cos(q.a),y=c117Gy(q.x,q.z),lx=q.x+ox*3,lz=q.z+oz*3,ly=c117Gy(lx,lz);
    let speaker='Oren';
    stage(h=>{
      c117Put('pen16',c117TRS(q.x,y,q.z,q.a));
      c117Put('gate16',c117TRS(q.x+ox*1.9,c117Gy(q.x+ox*1.9,q.z+oz*1.9),q.z+oz*1.9,q.a));
      c117Cast('Oren Clay',q.x+ox*2.3+oz*.7,y,q.z+oz*2.3-ox*.7,q.a-.4,'watch',{talk:speaker==='Oren'});
      c117Cast('Lisuna',lx,ly,lz,q.a,'watch',{talk:speaker==='Lisuna'});
      view(h,'goats16',{x:q.x+ox*1.6,y:y+1,z:q.z+oz*1.6},4.2,.9,q.a+Math.PI/2,.2);
    },p.tod);
    const count=n===all?'He drags the thorn branch across the gap. “All of them.” He counts them again anyway, a hand on each back.':
      n>=2?'He drags the thorn branch across the gap. “'+(n===3?'Three':'Two')+'. The others know the cliff better than the ship does.”':
      'Oren looks at the empty slope for a long time. “Then the ship eats well.” He isn’t angry. That is worse.';
    const ran=scatter>=2?'\n\n“You ran at them.” He says it the way Mother says my name.':'';
    const late=n<all&&!(p.tod<.6)?'\n\nThe light is going. He won’t go up for the rest now.':'';
    const milk=HH.openBody16?.offer('oren',p,n>0)||'';
    p.flags.goats=n;
    function reply(kind){
      speaker='Oren';
      p.flags.herded=true;p.family.oren=kind?1:-1;p.route='';p.focus=Math.min(100,(p.focus??100)+(n?7:2));
      try{const e=campaignPerson70('Oren Clay');if(e)remember68(e,'goats16',kind?'Lisuna helped me bring the goats down under the rock.':'Lisuna brought the goats down with me. Then she threw Oswin at me.',p.family.oren)}catch(_){}
      clear();
      ctx.scene('The high goats','Oren',kind?'“I’m not alone. Not today.” He pulls a burr out of my hair and flicks it at the goats.':
        '“I know.” He doesn’t say anything else. He sits down with his back to the thorns, facing the fold.','grief',[
        ['Leave him with the goats',done]
      ]);
    }
    ctx.scene('The high goats','Oren',count+milk+ran+late,n?'warm':'grief',[
      ['“You shouldn’t have to do this alone.”',()=>reply(true)],
      ['“You let me think it was her on the path.”',()=>reply(false)]
    ]);
  }
  // Oren's goats are driven here and nowhere else, even if the world's own step reaches them.
  if(typeof updateEnt==='function'){const old=updateEnt;updateEnt=function(e){if(e&&e.lisuna16)return;return old.apply(this,arguments)}}
  return {setup,talk,finish,clear,trace:()=>herd};
})();
