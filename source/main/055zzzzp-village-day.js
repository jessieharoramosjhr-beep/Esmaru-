/* The village lives through Lisuna's open days (VILLAGE16). docs/VILLAGE-DAY.md.
   What: while Lisuna has her free time (055zzzp, the open days), the Keilan villagers near her run their own day: the
   same villager brain as the main game (002 villagerAI and the services in 011: water, meals, work, talk, home, sleep),
   on her day's clock, not the founder's. Before this the act paused the whole village around her (055zzzc:
   "the day is paused around her"): 17 people stood in rows at their doors and none moved (probe, seed 905357006).
   On the second day (the spring and dusk legs) the places her thoughts already name (055zzze) are true when she gets there:
   - Mother (Ralena, villager Mira Vale) kneels at a rotary quern by the house, the stone turning and heard, until the
     grinding is done together ("Grind grain with Mother", 055zzzr, p.flags.ground). "She grinds when she can't sleep."
   - Oren (Oren Clay) keeps watch at the fold wall, where Oswin is (LISUNA-DAYS.md §1), not out with the herd.
   - Dara (Dara Wren) is at her door. Kept route: her ferry knot is on her door post and she works a cord. Told route: the
     post is bare ("Dara hasn't tied a new knot today") and she stands looking up at the fold.
   - Asha (Asha Wren) grinds at her own door (her isl81 task, moved to the door).
   - The spring is heard (the game's small-stream recording).
   - Fewer people are out: a third of the rest stay home (LISUNA-OPEN-DAYS §4, day two "tense").
   Why: Jessie approved "wake up the free afternoon: everyone in the village stands frozen" and "places speak as she
   passes: her mother grinding, Oren's wall, the spring, Dara's knot, Asha's door" (22 Dec, ideas 1 and 3);
   LISUNA-OPEN-DAYS §4 "A village that changes" is the approved design. [S] docs/LISUNA.md §2: rotary querns of volcanic
   stone were the household mill on pre-European Gran Canaria. Sounds: game/audio/sfx/CREDITS.md (quern, stream).
   How: her act owns the frame (lisunaOpening.poll), so the main tick never runs. The open days' tick calls tick() each
   frame; it swaps the global clock to her hours for the step and calls updateEnt, which 055zzc already turns into a
   fixed step (1/30 s near, slower far or off screen) blended between steps in render(). Only villagers within 70 m
   are stepped (culling); the Lisuna twin, the crew and the sisters (their own story) are left alone. The anchors are
   isl81 work spots (011): islWorkSpot81 answers with the story's spot while she is in her act, so the walk, the pose,
   the breaks and the act text are the village's own. Nothing here is saved or left in the world: the querns and the
   post are drawn only in her act (C117 queue), and every rule is off when her act is not stepping the village. */
HH.village16=(()=>{
  // REACH: the kneeling grinder's distance from the quern's centre, so the i_quern hands (011) meet the stone.
  const FAR=70,DRAW=45,LATE=18.5,REACH=.5;
  const M={ticks:0,stepped:0,err:'',near:0,home:0,anchors:0,last:0,drawn:0};
  const homes=new Set();
  let run=null,stepping=false,late=false,snd=null;
  // Two quiet tasks for the isl81 routine (011 TASK81/ROUTINE81): watching, then a stretch of the neck.
  if(typeof TASK81!=='undefined'){
    TASK81.watch16={prop:null,pose:'look',act:'Keeping watch at the fold wall'};
    TASK81.wait16={prop:null,pose:'look',act:'Watching the fold. No knot today'};
    ROUTINE81.watch16=[['work','look',10],['work','neck',3.5]];
    ROUTINE81.wait16=[['work','look',12],['work','neck',3]];
  }
  // [G] Her clock's hour, as gameHour() reads it (001 phaseOf, 002 gameHour).
  const hourOf=t=>(phaseOf(t)*24+6)%24;
  const todOf=h=>{const f=(((h-6)/24)%1+1)%1;return f<.5?f*1.2:.6+(f-.5)*.8};
  const near=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
  const gy=q=>c117Gy(q.x,q.z);
  function skip(e,girl){
    return !e||e.type!=='villager'||!e.v||e.dead||e===girl||!e.v.native63||e.carried63||e.hold63;
  }
  function nameHash(s){let h=7;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return h}
  function houseNear(q){
    let best=null,bd=1e9;
    for(const h of (typeof VALE63!=='undefined'&&VALE63.structures)||[]){
      if(!h||h.removed||!h.W||!h.D)continue;
      const x=h.x+h.W/2,z=h.z+h.D/2,d=Math.hypot(x-q.x,z-q.z);
      if(d>1&&d<bd){bd=d;best={x,z,d}}
    }
    return best;
  }
  // A spot a little out from a door, on the same level, and the unit direction out of the house.
  // clear: at least this far from the house's centre, past the earth bank round a round house (011 BERMR81), so a thing
  // drawn at ground height is not buried in the bank.
  function doorFront(q,out,clear=0){
    const h=houseNear(q);if(!h)return {x:q.x,z:q.z,y:gy(q),ux:0,uz:1};
    const ux=(q.x-h.x)/h.d,uz=(q.z-h.z)/h.d;
    out=Math.max(out,clear-h.d);
    const x=q.x+ux*out,z=q.z+uz*out,y=c117Gy(x,z);
    if(Math.abs(y-gy(q))>1.1)return {x:q.x,z:q.z,y:gy(q),ux,uz};
    return {x,z,y,ux,uz};
  }
  // Open ground for a thing drawn at ground height: past every house's earth bank (round houses, 011 BERMR81) or walls,
  // nothing overhead (the voxel top is the terrain top) and level with the ref.
  function open(x,z,ref){
    const g=c117Gy(x,z);
    if(Math.abs(g-ref)>.45||Math.abs(groundY(Math.floor(x),Math.floor(z))+1-g)>.6)return false;
    if(!standOK(Math.floor(x),Math.floor(g+.5),Math.floor(z)))return false;
    const bank=(typeof BERMR81!=='undefined'?BERMR81:5.35)+.9;
    for(const h of (typeof VALE63!=='undefined'&&VALE63.structures)||[]){
      if(!h||h.removed||!h.W||!h.D)continue;
      if(h.style81){if(Math.hypot(x-(h.x+h.W/2),z-(h.z+h.D/2))<bank)return false}
      else if(x>h.x-.8&&x<h.x+h.W+.8&&z>h.z-.8&&z<h.z+h.D+.8)return false;
    }
    return true;
  }
  // A quern by a door: the nearest open place 1.6 to 3.4 m out, on the door's side of the house, with room for the
  // grinder kneeling on the door side of it. Returns null if the ground round the door has none.
  function quernBy(q){
    const h=houseNear(q),ref=gy(q),ux=h?(q.x-h.x)/h.d:0,uz=h?(q.z-h.z)/h.d:1;
    for(const r of [1.6,2.2,2.8,3.4])for(let i=0;i<16;i++){
      const a=Math.atan2(ux,uz)+(i%2?-1:1)*Math.ceil(i/2)*Math.PI/8;
      const x=q.x+Math.sin(a)*r,z=q.z+Math.cos(a)*r;
      if(!open(x,z,ref))continue;
      const d=Math.hypot(x-q.x,z-q.z),kx=x-(x-q.x)/d*REACH,kz=z-(z-q.z)/d*REACH;
      if(!open(kx,kz,ref)||!lawLOS(q.x,ref+1.2,q.z,x,c117Gy(x,z)+.4,z))continue;
      return {x,z,kx,kz};
    }
    return null;
  }
  function spot(task,x,z,fx,fz){return {task,x,z,y:Math.floor(c117Gy(x,z)+.01),fx,fz,prop:null,story16:true}}
  // The story's places, worked out once per leg: who is where, the querns and Dara's post.
  function stage(){
    const {L,kept}=run,o={people:{},querns:[],post:null};
    if(!L?.start)return o;
    if(L.start&&HH.birthday16?.clearing){
      const q=HH.birthday16.clearing(L.start)||L.start,to=L.spring||L.fold||{x:q.x+1,z:q.z},d=Math.max(.01,near(q,to));
      const ux=(to.x-q.x)/d,uz=(to.z-q.z)/d;
      o.mother={x:q.x,z:q.z,a:Math.atan2(ux,uz)};
      o.people['Mira Vale']=spot('quern',q.x-ux*REACH,q.z-uz*REACH,q.x,q.z);
      o.querns.push({who:'Mira Vale',x:q.x,z:q.z,a:o.mother.a,key:'mother'});
    }
    if(L.fold){
      const F=L.fold,to=L.start||L.spring,d=Math.max(.01,near(F,to)),ux=(to.x-F.x)/d,uz=(to.z-F.z)/d;
      o.people['Oren Clay']=spot('watch16',F.x+ux*3.05,F.z+uz*3.05,F.x,F.z);
    }
    if(L.dara){
      const f=doorFront(L.dara,1.5);
      o.post={x:f.x-f.uz*.85,z:f.z+f.ux*.85,a:Math.atan2(f.ux,f.uz),knot:kept};
      o.people['Dara Wren']=kept?spot('net',f.x,f.z,f.x+f.ux*2,f.z+f.uz*2):spot('wait16',f.x,f.z,L.fold?.x??f.x,L.fold?.z??f.z+1);
    }
    if(L.asha){
      const k=quernBy(L.asha);
      if(k){
        o.people['Asha Wren']=spot('quern',k.kx,k.kz,k.x,k.z);
        o.querns.push({who:'Asha Wren',x:k.x,z:k.z,a:Math.atan2(k.x-k.kx,k.z-k.kz),key:'asha'});
      }
    }
    return o;
  }
  // The second day (the spring and dusk legs) has the anchors; the hours are the village's working day and, for these
  // four, a little past it, until the light goes.
  function anchorOf(e){
    if(!run||!stepping||!e?.v)return null;
    const p=run.p;if(!run.day2)return null;
    const s=run.stage.people[e.v.name];if(!s)return null;
    if(e.v.name==='Mira Vale'&&(p.flags?.ground||HH.closet16?.leading?.()))return null;   // or she is in the house, by the pegs (055zzzzzzg)
    const h=hourOf(p.tod);if(h<8||h>=LATE)return null;
    return s;
  }
  if(typeof islWorkSpot81==='function'){
    const old=islWorkSpot81;
    islWorkSpot81=function(e){return anchorOf(e)||old.apply(this,arguments)};
  }
  // The isl81 routine ends at 17:00 (011 civicCase). For the four, the hour it reads is held just short of that until
  // the light goes, by stepping them on a clock at 16:57.
  if(typeof civicCase==='function'){
    const old=civicCase;
    civicCase=function(e){
      if(!late||e?.v?.cur!=='isl81'||!anchorOf(e))return old.apply(this,arguments);
      const keep=tod;tod=todOf(16.95);
      try{return old.apply(this,arguments)}finally{tod=keep}
    };
  }
  HH.on('civicWant:filter',(want,e,base,hr)=>{
    if(!stepping||!run||!e?.v?.native63||e.dead||['fight','sleep','eat'].includes(want))return want;
    if(anchorOf(e))return 'isl81';
    // Day two is tense: a third of the others keep to the house (§4). Daylight only; the evening is the village's own.
    if(run.day2&&hr>=8&&hr<17&&nameHash(e.v.name)%3===0&&e.v.home!=null){homes.add(e.v.name);M.home=homes.size;return 'home'}
    return want;
  },{id:'civicWant@village16',owner:'claude1',order:200300});
  function sounds(ctx){
    const island=ctx.island,mix=island?.mix;
    if(!mix)return null;
    if(snd&&snd.island===island)return snd;
    const loop=(src,q,range,vol)=>{const a=new Audio(src);a.loop=true;const v=mix.add(a,q,range,vol);v.vol=vol;a.play?.()?.catch?.(()=>{});return {a,v,q,base:vol}};
    const L=run.L,o={island,quern:{},spring:L?.spring?loop('audio/sfx/stream.mp3',{x:L.spring.x,y:L.spring.y,z:L.spring.z},8,.42):null};
    for(const q of run.stage.querns){
      const at={x:q.x,y:c117Gy(q.x,q.z)+.2,z:q.z};
      o.quern[q.who]=loop('audio/sfx/quern.mp3',at,9,.62);o.quern[q.who].v.vol=0;
    }
    // A quern is only heard while its grinder is seen working: when her walk is paused for a scene the step stops, and
    // with it the stone.
    const hush=setInterval(()=>{if(performance.now()-M.last>600)for(const s of Object.values(o.quern))s.v.vol=0;
      if(!HH.islandNight?.active){for(const s of [o.spring,...Object.values(o.quern)])s?.a.pause();clearInterval(hush);if(snd===o)snd=null}},1000);
    return snd=o;
  }
  function start(ctx,p,L,id){
    // The spring leg is the kept route (Asha at the spring at 18:10); the dusk leg is the told one (Dara at 05:35), 055zzzp.
    run={ctx,p,L,id,kept:id==='spring',day2:id==='spring'||id==='dusk',stage:null};
    run.stage=stage();M.anchors=Object.keys(run.stage.people).length;
    try{sounds(ctx)}catch(err){M.err=String(err&&err.stack||err).slice(0,400)}
    return {draw,stop};
  }
  function stop(){run=null}
  function working(name){
    const e=ents.find(x=>x&&x.v&&x.v.name===name&&!x.dead);
    return e&&e.working81&&e.v.pose68==='i_quern'&&near(e,run.stage.people[name]||e)<1.2?e:null;
  }
  // Drawn in her act only (055zzzc cast): the querns, the top stone turning while it is worked; Dara's post.
  function draw(){
    if(!run?.stage)return;
    M.drawn++;
    const S=run.stage,t=performance.now()/1000,day2=run.day2;
    for(const q of S.querns){
      if(!day2||near(P,q)>DRAW)continue;
      const w=anchorOf2(q.who)?working(q.who):null;
      const y=c117Gy(q.x,q.z);
      c117Put('quern16',c117TRS(q.x,y,q.z,q.a,0,0,1));
      c117Put('mill16',c117TRS(q.x,y+.101,q.z,q.a+(w?t*2.4:0),0,0,1));
    }
    const d=S.post;
    if(d&&day2&&near(P,d)<DRAW)c117Put(d.knot?'doorknot16':'doorpost16',c117TRS(d.x,c117Gy(d.x,d.z),d.z,d.a,0,0,1));
  }
  // The anchor test without the stepping flag, for the draw (which runs in render, outside the step).
  function anchorOf2(name){
    const p=run.p,h=hourOf(p.tod);
    if(name==='Mira Vale'&&(p.flags?.ground||HH.closet16?.leading?.()))return false;
    return h>=8&&h<LATE;
  }
  // Dara's door post: a driftwood post by the door; on the kept route her ferry knot on it, two passes and a pull
  // (the canon knot, Oswin's knot16 in 055zzzc), the tail hanging.
  if(typeof C117_BUILD!=='undefined'){
    const post=d=>{mbCyl(d,[0,0,0],[0,1.05,0],.07,.055,7,[.43,.35,.27],true);mbEll(d,[0,1.06,0],[.06,.03,.055],[.47,.39,.3],5,.2)};
    C117_BUILD.doorpost16=post;
    C117_BUILD.doorknot16=d=>{
      post(d);
      const c=[.71,.6,.42];
      mbCyl(d,[0,.86,0],[0,.9,0],.083,.083,9,c);mbCyl(d,[0,.92,0],[0,.96,0],.081,.081,9,c);
      mbEll(d,[0,.91,.085],[.038,.05,.03],[.66,.55,.38],5,.25);
      mbCyl(d,[0,.89,.1],[.02,.62,.13],.012,.01,5,c);mbCyl(d,[0,.89,.1],[-.03,.68,.11],.011,.009,5,c);
    };
  }
  function tick(dt,p){
    if(!(dt>0)||!p||!Number.isFinite(p.tod))return;
    M.ticks++;M.last=performance.now();
    if(run&&run.p!==p)run.p=p;
    const keep=tod;tod=p.tod;
    late=hourOf(p.tod)>=17;
    stepping=true;
    try{
      const girl=typeof LISUNA_HOME!=='undefined'&&LISUNA_HOME.entity?.();
      // The routes: three new ones a frame, the budget townTick (002) refills every frame in the main game. Her act never
      // runs townTick, so before this only the first three routes of the whole act were ever found.
      if(typeof pathBudget!=='undefined')pathBudget=3;
      if(typeof indexTraffic11410==='function')indexTraffic11410(ents);
      let n=0;
      for(let i=0;i<ents.length;i++){
        const e=ents[i];if(skip(e,girl))continue;
        const dx=e.x-P.x,dz=e.z-P.z;if(dx*dx+dz*dz>FAR*FAR)continue;
        if(HH.whistleHeard16?.holds(e))continue;   // stopped by her whistle, looking toward it (055zzzzs)
        updateEnt(e,dt);n++;
      }
      M.near=n;M.stepped+=n;
      // Each quern is heard while its grinder turns it.
      if(snd&&run?.day2)for(const q of run.stage.querns){const s=snd.quern[q.who];if(s)s.v.vol=anchorOf2(q.who)&&working(q.who)?s.base:0}
    }catch(err){M.err=String(err&&err.stack||err).slice(0,400)}
    finally{tod=keep;stepping=false;late=false}
  }
  function trace(){
    const o=[];
    for(const e of ents)if(e&&e.type==='villager'&&e.v&&e.v.native63&&!e.dead)
      o.push([e.v.name,+e.x.toFixed(1),+e.z.toFixed(1),e.v.cur||'',e.v.act||'',!!e.hidden,!!e.v.inside,e.v.pose68||'',!!e.working81,
        e.v.rt81?.task||'',+(Math.hypot(e.vx||0,e.vz||0)).toFixed(2)]);
    const S=run?.stage;
    return {ticks:M.ticks,drawn:M.drawn,stepped:M.stepped,near:M.near,err:M.err,home:M.home,anchors:M.anchors,leg:run?.id||'',kept:run?.kept,
      hour:run?+hourOf(run.p.tod).toFixed(2):null,
      stage:S?{people:Object.fromEntries(Object.entries(S.people).map(([k,s])=>[k,[s.task,+s.x.toFixed(1),+s.z.toFixed(1)]])),
        querns:S.querns.map(q=>[q.who,+q.x.toFixed(1),+q.z.toFixed(1)]),post:S.post&&[+S.post.x.toFixed(1),+S.post.z.toFixed(1),S.post.knot]}:null,
      sound:snd?{spring:!!snd.spring,quern:Object.fromEntries(Object.entries(snd.quern).map(([k,s])=>[k,+s.v.vol.toFixed(2)]))}:null,
      people:o};
  }
  return {M,tick,start,trace};
})();
