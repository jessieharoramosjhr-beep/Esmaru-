/* Cliff watch. Open days §3.1 and the caravel at 055zzzg's ravine.
   The same boat and deck as the landing. The watch is an observation,
   never a marker on the unmarked strand. */
HH.shipWatch16=(()=>{
  const steel={m:'steel16',hand:'r',rot:[1.48,0,0]},options={lamps:true};
  const near=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
  function start(ctx,p,save,dry,reachable){
    const site=ctx.island.site,q=site.aulinai||site.land,sea=site.sea;
    const ship={x:q.x+sea[0]*25,z:q.z+sea[1]*25,y:SEA+6,yaw:c117Yaw(sea[0],sea[1])+1.34};
    const boat={x:q.x+sea[0]*8,z:q.z+sea[1]*8};
    // While Aulinai lies on that beach, found or not (055zzzzzze), the men are far out: whoever comes down
    // to her finds the sand and the sea, no ship thirty paces off. The ship only ever moves when it cannot be seen to.
    // That is: at the start of the day, behind her, too far off, or with a house, a rock or the hill between.
    let range=25,begun=0;
    const hidden=(x,z)=>{const y=P.y+1.55;return !lawLOS(P.x,y,P.z,x,ship.y+2,z)&&!lawLOS(P.x,y,P.z,x,ship.y+9,z)};
    function berth(){
      begun++;const far=HH.lastLine16?.there?.()&&p.route!=='watch'&&near(P,p.watch)>26,want=far?92:25;if(want===range)return;
      const gone=r=>{const x=q.x+sea[0]*r-P.x,z=q.z+sea[1]*r-P.z,d=Math.hypot(x,z);return d>105||far&&begun<40||(-(Math.sin(P.yaw)*x+Math.cos(P.yaw)*z)/d<.2||hidden(P.x+x,P.z+z))};
      if(!gone(range)||!gone(want))return;
      range=want;ship.x=q.x+sea[0]*range;ship.z=q.z+sea[1]*range;boat.x=q.x+sea[0]*(range-17);boat.z=q.z+sea[1]*(range-17);
    }
    const intel=p.intel;
    const founder={hat:true,dna:ctx.island.founder,age:23};
    // The walking actor temporarily owns the player's slot. Focus spent
    // by Lisuna must not drain the founder when his timeline resumes.
    function openEye(){
      if(typeof CORE==='undefined')return eagleEye();
      const before=CORE.f;
      try{
        CORE.f=p.focus??100;
        eagleEye();
        p.focus=CORE.f;
      }finally{CORE.f=before}
    }
    const clear=a=>lawLOS(a.x,a.y+.93,a.z,ship.x,ship.y,ship.z);
    if(!p.watch){
      let best=site.ridge;
      if(!clear(best)){
        // Resolve once on this seed, using cells on the walkable ridge.
        let score=Infinity;
        for(let i=-12;i<=12;i+=2)for(let j=-12;j<=12;j+=2){
          const a=dry(best.x+i,best.z+j);
          if(!a||a.y<SEA+2||near(a,q)<7)continue;
          const s=near(a,best)-.3*a.y;
          if(s<score&&clear(a)&&reachable(best,a)){score=s;p.watch=a}
        }
      }
      p.watch??={x:best.x,y:best.y,z:best.z};
    }
    // On low detail the shore fog ends 44 m from the eye, often in front
    // of the anchorage. Only extend the view for the staged deck and crew.
    const scope={near:0,far:0};
    let age=0,check=0,visible=false,chord=false,focus=0,exposure=0,notice='',until=0,eye=false;
    const completed=()=>intel.men&&intel.boats&&intel.weapons&&intel.watchChange&&intel.mateoBerth;
    function stop(){
      if(eye){CB.eagle=0;document.body.classList.remove('eagle');eye=false}
    }
    function see(key,n,text){
      intel[key]=n;notice=text;until=age+2.7;focus=0;
      if(completed())p.route='';
      save();
    }
    function tick(dt,leg,b,held){
      age+=dt;leg.deck16=null;leg.lens16=1;
      const selecting=p.route==='watch';
      const d=near(P,p.watch),on=d<6&&Math.abs(P.y-p.watch.y)<3;
      if(eye){CB.eagle-=dt/(HH.oneEye16?.herSlow||1);if(CB.eagle<=0)stop()}
      if(d<14){
        const range=near(P,ship);
        scope.near=Math.max(23,range*.77);scope.far=Math.max(55,range+35);
        leg.deck16=scope;
      }
      if(selecting){
        leg.target=p.watch;leg.noPin=false;leg.goal='Watch the ship from the cliff';
        leg.hint='B · Get low before the skyline     ↓ · Plans';
      }
      const press=b[10]&&b[11]||held.has('KeyV');
      if(!on||p.flags.skipWatch){chord=press;exposure=focus=0;return}
      if(press&&!chord){if(eye)stop();else{openEye();eye=CB.eagle>0}}
      chord=press;
      check-=dt;
      if(check<=0){check=.15;visible=clear(P)}
      const daylight=p.tod<.6;
      const facing=-(Math.sin(P.yaw)*(ship.x-P.x)+Math.cos(P.yaw)*(ship.z-P.z))/Math.max(.1,near(P,ship));
      if(eye&&visible&&facing>.94)leg.lens16=.63;
      const looking=visible&&facing>.94&&Math.abs(P.pitch-Math.atan2(ship.y-P.y-1,near(P,ship)))<.46;
      if(!selecting&&!eye&&exposure===0)return;
      if(completed()&&eye&&age>=until){leg.hint='I know how to get close.   ↓ / P · Plans';return}
      const loud=!CB.crouch||Math.hypot(P.vx,P.vz)>2.7;
      exposure=clamp(exposure+dt*(daylight&&visible&&loud?1:-.85),0,1.45);
      if(exposure>=1.45){
        stop();p.flags.watchFails=(p.flags.watchFails||0)+1;
        p.flags.seen=true;save();return 'seen';
      }
      if(exposure>.08){leg.hint='He’s looking up here.   B · Crouch';return}
      if(!eye){leg.hint=p.focus<15?'I need to rest.   ↓ / P · Plans':'B · Stay low     L3 + R3 / V · Eagle Eye';return}
      if(!looking){
        focus=0;
        leg.hint=!visible?'Move along the edge until the hull clears the rocks':
          Math.cos(P.yaw)*(ship.x-P.x)-Math.sin(P.yaw)*(ship.z-P.z)>0?'Look right toward the ship':'Look left toward the ship';
        return;
      }
      if(age<until){leg.hint=notice;return}
      focus+=dt;
      leg.hint=daylight?'Hold them in sight…':'Watch the lamps…';
      if(focus<.85)return;
      if(daylight&&!intel.boats)see('boats',1,'One boat. They have to come back for it.');
      else if(daylight&&!intel.men)see('men',2,'Two men on deck. One walks. One waits.');
      else if(daylight&&!intel.weapons)see('weapons',1,'The one who waits has a knife in his right hand.');
      else if(!intel.watchChange)see('watchChange',true,'They turn their backs together when the watch changes.');
      else if(!daylight&&!intel.mateoBerth)see('mateoBerth',true,'His hat against the stern light. That’s where he sleeps.');
      else leg.hint=daylight?'I’ll see where he sleeps when they light the lamps.':'The rest will have to wait for daylight.';
    }
    function draw(){
      berth();if(near(P,ship)>105&&near(P,p.watch)>10)return;
      const night=p.tod>=.6;
      options.lamps=night;
      const M=c117ShipAt(ship.x,ship.z,ship.yaw,age,true,options),r=C117.R;
      if(range<30)c117BoatAt(boat.x,boat.z,ship.yaw-1.34,age,false);   // far out, the boat is the one LAST16 rows
      if(!r)return;
      const step=Math.sin(age*.8),z=r.H.pt(.72,1,1)[2],y=r.H.sheer(.72)-.32;
      const a=c117Pt(M,[-.76,y,z+1.04*step]),b=c117Pt(M,[.78,y,z+.46]);
      c117Cast('Diego',a[0],a[1],a[2],ship.yaw+(Math.cos(age*.8)>0?Math.PI:0),null,{spd:.84,anim:age*6,mvf:.48});
      c117Cast('Samuel',b[0],b[1],b[2],ship.yaw,'watch',{held:steel});
      if(night){
        const aft=c117Pt(M,[0,r.ys+r.hc,r.zc0]);
        c117Cast('player',aft[0],aft[1],aft[2],ship.yaw,'sit',founder);
      }
    }
    // Her whistle (055zzzzs): on the cliff in view of the deck by day, the man at the rail looks straight up; within
    // 400 m elsewhere he only turns toward the shore. [S] a whistle carries past 1 km (055zzzw).
    function hear(q,daylight){
      if(!daylight||near(q,ship)>400)return '';
      const d=near(P,p.watch),on=d<6&&Math.abs(P.y-p.watch.y)<3;
      if(on&&!p.flags.skipWatch&&clear(P)){exposure=Math.max(exposure,.95);return 'looked'}
      return 'turned';
    }
    return live={tick,draw,stop,ship,hear};
  }
  let live=null;
  return {start,hear:(q,daylight)=>live?.hear(q,daylight)||''};
})();
