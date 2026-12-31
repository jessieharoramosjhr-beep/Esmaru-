// First Light uses the same world, rig, physics, camera, navigation and cinema queue as the canoe landing.
// The opening poll owns the clock until dawn, so the daytime simulation and its autosave never run as Lisuna.
// A scene lens must not stand in a tree or a tall plant. Trunks, crowns and plants are drawn meshes, wider than anything
// the terrain test sees: lisunaLensRoom measures how far a lens stands outside the nearest one (negative: inside it).
// Each kind is a trunk or stem (radius under the crown) and a crown (radius, and the band from where it starts to the
// top of the drawn height, PL_MESH 054 / TALL119 036). Trees are treeCanopies (041; tr.y is the ground block, tr.sp the
// species); plants are floraPlan119 (036). Probed on seed 905357006: the lamp lens stood 3.6 to 3.9 m from Canary pines
// and junipers at crown height, the lookout lens 2 m from a cardón. Used while choosing a shot, never per frame.
// [kind]: [crown radius, trunk radius, crown starts at this share of the height, drawn height]
const LENS_KIND16={islpine:[4.3,1.5,.3,10],pine:[4.3,1.5,.3,10],dragon:[3.3,1.2,.45,5.2],dragonold:[3.6,1.4,.45,6],
  palm:[3.7,.7,.65,11],palm119:[3.7,.7,.65,11],sabina:[3.4,.9,.12,4],sabina119:[3.4,.9,.12,4],laurel:[3.9,1,.3,7],
  heath:[2.6,.8,.25,4.4],cardon:[2.6,2.6,0,3.2],tabaiba:[1.3,1.3,0,1],tree:[3.6,1.4,.3,0],
  olive:[2.6,.5,.3,3.5],vine:[1.2,1.2,0,1.6],cane:[1,1,0,3.4],wheat:[.6,.6,0,1.3]};
// Wild plants (floraPlan119) and the cultivated plots (cropPlan119: vines, olives, cane, wheat). One shared list, rebuilt
// when either plan changes.
const LENS_PLANTS16={key:'',list:[],none:[]};   // none: a plan with nothing in it comes as a new empty list every time (045), and the shared list was then made anew at each question
function lisunaPlants(){
  try{
    let f=typeof floraPlan90==='function'?floraPlan90()||[]:[],c=typeof cropPlan119==='function'?cropPlan119()||[]:[];if(!f.length)f=LENS_PLANTS16.none;if(!c.length)c=LENS_PLANTS16.none;
    if(LENS_PLANTS16.key!==f.length+':'+c.length||LENS_PLANTS16.f!==f||LENS_PLANTS16.c!==c){LENS_PLANTS16.key=f.length+':'+c.length;LENS_PLANTS16.f=f;LENS_PLANTS16.c=c;LENS_PLANTS16.list=f.concat(c)}
    return LENS_PLANTS16.list;
  }catch(_){return []}
}
function lensRoomOf(x,y,z,k,fx,fy,fz,h,s,room){
  const d=Math.hypot(fx-x,fz-z);if(d-k[0]*s>=room)return room;
  const H=Math.max(h,k[3]*s);if(y<fy-.3||y>fy+H+1)return room;
  return Math.min(room,d-(y>fy+k[2]*H?k[0]*s:k[1]*s));
}
// What grows near a place: every tree and plant within 12 m of anywhere in its square of 8 m, gathered once and kept while nothing is planted or felled out of the list.
// A shot asks for room hundreds of times, and each asking went through the whole island: a tenth of a second at the end of the birthday supper (work sheet 58, 28 Dec 2026).
const LENS_NEAR16={t:null,n:-1,last:null,p:null,cells:new Map()};
function lisunaNear16(x,z){
  const N=LENS_NEAR16,T=treeCanopies,p=lisunaPlants(),last=T[T.length-1];
  if(N.t!==T||N.n!==T.length||N.last!==last||N.p!==p){N.t=T;N.n=T.length;N.last=last;N.p=p;N.cells.clear()}
  const i=Math.floor(x/8),j=Math.floor(z/8),key=i*4096+j;let c=N.cells.get(key);
  if(!c){const X=i*8+4,Z=j*8+4,near=q=>Math.abs(q.x-X)<=16.1&&Math.abs(q.z-Z)<=16.1;if(N.cells.size>96)N.cells.clear();N.cells.set(key,c={trees:T.filter(near),plants:p.filter(near)})}
  return c;
}
function lisunaLensRoom(x,y,z){
  let room=8;const near=lisunaNear16(x,z);
  for(const tr of near.trees){
    if(tr.felled||Math.abs(tr.x-x)>7||Math.abs(tr.z-z)>7)continue;
    room=lensRoomOf(x,y,z,LENS_KIND16[tr.sp]||LENS_KIND16[tr.pine?'pine':'tree'],tr.x,tr.y+1,tr.z,(tr.h||5)+2,1,room);
  }
  for(const f of near.plants){
    const k=LENS_KIND16[f.kind];if(!k||Math.abs(f.x-x)>7||Math.abs(f.z-z)>7)continue;
    room=lensRoomOf(x,y,z,k,f.x,f.y,f.z,0,Math.max(.7,f.s||1),room);
  }
  return room;
}
function lisunaLensInTree(x,y,z){return lisunaLensRoom(x,y,z)<0}
// Nothing that grows stands between a lens and what it looks at: not in the lens, and not across the first two thirds of the line (they may well kneel beside a bush).
function lisunaSight16(x,y,z,tx,ty,tz){for(let u=0;u<.7;u+=.22)if(lisunaLensRoom(x+(tx-x)*u,y+(ty-y)*u,z+(tz-z)*u)<(u?0:.15))return false;return true}
// The homecoming light stands on a waist-low pile of flat basalt: broad at the foot, four stones, the top one level. .61 m to the lamp.
if(typeof C117_BUILD!=='undefined')C117_BUILD.lampStones16=d=>{
  const R=(a,b)=>hash3(a,b,61,16),G=[[0,.02,.30,.10,.36],[.03,.155,.27,.075,.44],[-.02,.29,.235,.085,.34],[.015,.43,.215,.075,.40],[-.01,.575,.20,.065,.33]];
  G.forEach(([ox,y,r,h,tone],n)=>{const c=[tone*.52,tone*.5,tone*.49];
    mbGrid(d,14,7,(u,v)=>{const a=u*Math.PI*2,t=v*Math.PI,w=1+.17*Math.sin(a*2+n*1.9)+.10*Math.sin(a*3+n*4.1)+.05*Math.sin(a*7+n),k=Math.pow(Math.sin(t),.42);
      return [ox+Math.cos(a)*r*w*k,y+h*Math.sign(Math.cos(t))*Math.pow(Math.abs(Math.cos(t)),.55)*(1+.12*Math.sin(a*2+n*3)*(n<4?1:.2)),Math.sin(a)*r*w*k*(.86+.1*R(n,3))]},
      (u,v)=>{const j=.86+.28*hash3(Math.floor(u*14),Math.floor(v*7),n+5,16),up=.92+.12*Math.cos(v*Math.PI);return [c[0]*j*up,c[1]*j*up,c[2]*j*up]})});
};
// Crowns, trunks and stems between the lens and an actor's head, in 3D with the same shapes (along the first 85% of the
// line, so a plant beside the actor counts only if it stands in front of them).
function lisunaGrowthBetween(x0,y0,z0,x1,y1,z1){
  for(let u=.17;u<=.86;u+=.17)if(lisunaLensRoom(x0+(x1-x0)*u,y0+(y1-y0)*u,z0+(z1-z0)*u)<-.2)return true;
  return false;
}
// A trunk near the ground line between the lens and an actor, whatever its height: the 3D samples above can pass over
// or under a drawn trunk's flare (on seed 905357006 they passed a lamp lens that saw only bark and rock).
function lisunaTrunkBetween(x0,z0,x1,z1){
  for(const tr of lisunaNear16(x0,z0).trees){
    if(tr.felled||Math.abs(tr.x-x0)>12||Math.abs(tr.z-z0)>12)continue;
    for(let u=0;u<=.85;u+=.17){const px=x0+(x1-x0)*u,pz=z0+(z1-z0)*u;if(Math.abs(tr.x-px)<1.1&&Math.abs(tr.z-pz)<1.1)return true}
  }
  return false;
}
// Shared island listener. Camera-right comes from viewM, including cinematic cuts.
// One reusable graph per recording. Behind the listener, high frequencies roll off.
function islandPan16(out,dx,dy,dz,rx,rz,range){
  const d=Math.hypot(dx,dy,dz),inv=1/Math.max(1,d);
  const behind=Math.max(0,(dz*rx-dx*rz)*inv);
  out.pan=clamp((dx*rx+dz*rz)*inv,-1,1)*.91;
  out.level=(1-.22*behind)/(1+(d/range)**1.65);
  out.hz=1100+15000*(1-.65*behind)/(1+d*.11);
  return out;
}
function islandMix16(){
  const sources=[],out={},tap={},center={pan:0,hz:20000,level:1};let quiet=0,acc=0;
  function add(audio,q,range,vol){
    const v={audio,q,range,vol};sources.push(v);audio.volume=0;
    if(typeof AC!=='undefined'&&AC&&master&&AC.createStereoPanner&&AC.createMediaElementSource){
      try{
        const gain=AC.createGain(),lp=AC.createBiquadFilter(),pan=AC.createStereoPanner();
        gain.gain.value=0;lp.type='lowpass';
        const src=AC.createMediaElementSource(audio);
        src.connect(lp);lp.connect(pan);pan.connect(gain);gain.outside16=!/fire/.test(audio.src||'');gain.connect(master);
        Object.assign(v,{gain,lp,pan,src});audio.volume=1;
      }catch(_){/* Native media volume if Web Audio is unavailable. */}
    }
    return v;
  }
  function place(o,q,r){return islandPan16(o,q.x-camEx,(q.y??camEy)-camEy,q.z-camEz,mView[0],mView[8],r)}
  function tick(dt,dialogue){
    quiet=Math.max(0,quiet-dt);acc+=dt;if(acc<.05)return;
    const elapsed=acc;acc=0;
    for(const v of sources){
      const m=v.center?center:place(out,v.q,v.range);
      const goal=v.vol*m.level*(quiet>0?.16:dialogue?.36:1);
      if(v.gain){
        const now=AC.currentTime;
        v.pan.pan.setTargetAtTime(m.pan,now,.06);v.lp.frequency.setTargetAtTime(m.hz,now,.09);
        v.gain.gain.setTargetAtTime(goal,now,v.speech?.012:goal<v.gain.gain.value?.05:.28);
      }else v.audio.volume+=((S.volume??1)*goal-v.audio.volume)*Math.min(1,elapsed*6);
    }
  }
  function hit(q,reply=false){
    const m=place(tap,q,reply?21:8);quiet=.85;
    fxO({f:reply?142:225,f2:reply?65:83,d:reply?.32:.13,v:.26,g:m.level,p:m.pan,type:'triangle'});
    fxN({f:Math.min(m.hz,reply?680:1250),d:.07,v:.18,g:m.level,p:m.pan});
  }
  function close(){
    for(const v of sources){v.audio.pause();if(v.src){v.src.disconnect();v.pan.disconnect();v.lp.disconnect();v.gain.disconnect()}}
    sources.length=0;
  }
  function spill(q){
    const m=place(tap,q,5);quiet=.4;
    fxN({f:2800,f2:650,d:.38,v:.12,g:m.level,p:m.pan});
    fxO({f:365,f2:238,d:.21,v:.06,g:m.level,p:m.pan});
  }
  // On an iPhone a loop that was asked for with no finger on the glass stays silent: the next touch lets it go.
  function wake(){for(const v of sources)if(v.audio.loop&&v.audio.paused&&!v.audio.ended)v.audio.play().catch(()=>{})}
  function remove(v){const i=sources.indexOf(v);if(i<0)return;sources.splice(i,1);if(v.src){v.src.disconnect();v.pan.disconnect();v.lp.disconnect();v.gain.disconnect()}}
  return {add,remove,tick,hit,spill,close,wake,get quiet(){return quiet>0}};
}
HH.islandNight=(()=>{
  const EYE4=[0,0,0,0];
  let live=null;
  // The cliff watch: Ivo's right hand starts up to signal, and Lisuna, facing him, catches it by the wrist and brings it down.
  // k 0-.45 his hand rises, .28-.6 hers goes out, .6-.95 she has it and both come down. The angles were solved on the drawn
  // rigs, 0.78 m apart, so her palm lands on his hand (tests/cliff-watch.cjs).
  const step16=(k,a,b)=>{const u=Math.max(0,Math.min(1,(k-a)/(b-a)));return u*u*(3-2*u)},to16=(v,a,b,p,q)=>{v+=(a-v)*p;return v+(b-v)*q};
  C117_POSE.handUp16=(A,D,k)=>{C117_POSE.kneel(A,D);const p=step16(k,0,.45),q=step16(k,.6,.95);A.ra=to16(A.ra,1.84,1.11,p,q);A.rf=to16(A.rf,1.03,.91,p,q);A.rz=to16(A.rz,-.19,-.16,p,q);A.H1[0]+=.05*p-.16*q};
  C117_POSE.catch16=(A,D,k)=>{C117_POSE.kneel(A,D);const p=step16(k,.28,.6),q=step16(k,.6,.95);A.la=to16(A.la,2.2,1.71,p,q);A.lf=to16(A.lf,.4,.49,p,q);A.lz=to16(A.lz,-.18,-.11,p,q);A.T1[0]=to16(A.T1[0],-.24,-.29,p,q);A.T1[1]=to16(A.T1[1],-.35,-.2,p,q);A.H1[1]+=.3*p-.12*q;A.H1[0]+=.1*p};
  try{HANDMOTION16.table.handUp16={l:'limp',r:'open',w:null,clip:'',amp:0,shake:0,at:.62,b:{l:'limp',r:'half',w:null,clip:'',amp:0,shake:0}};
    HANDMOTION16.table.catch16={l:'open',r:'limp',w:null,clip:'',amp:0,shake:0,at:.6,b:{l:'grip',r:'limp',w:null,clip:'',amp:0,shake:0}}}catch(_){}
  C117_POSE.signal16=(A,D)=>{C117_POSE.sit(A,D);A.ra=1.35;A.rz=.82;A.H1[1]=.54};
  // The first flick is quick. She leaves the hand hanging a beat too long
  // before answering with the second one, then turns into the run.
  const ease16=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
  C117_POSE.greeting16=(a,d,t)=>{
    const up=ease16((t-2.6)/.79)*(1-ease16((t-5.8)/1.1));
    const flick=Math.sin(Math.PI*clamp((t-3.33)/.39,0,1))+Math.sin(Math.PI*clamp((t-5.18)/.52,0,1));
    /* the hand comes up beside her head, clear of her face: this is the first time it is seen */
    a.ra=.12+1.2*up;a.rf=.2+up*(1.5+flick*.3);a.rz=up*(.5-.2*flick);
    /* the other arm hangs beside her (left to the idle it swung in through the skirt), and she keeps her face to Lisuna while she beckons */
    a.la=.10;a.lf=.24;a.lz=-.05;a.T1[0]=-.09;a.H1[1]*=1-.85*up;a.H1[2]=-.07-.18*ease16((t-4)/1.5);
  };
  const view=drawViewModel;
  drawViewModel=function(){if(!live)return view.apply(this,arguments)};
  const shot=c117Shot,cam=cinematicFrame69;
  c117Shot=function(){return live?.shot||shot.apply(this,arguments)};
  cinematicFrame69=function(){return live?.camera||cam.apply(this,arguments)};
  const target=stepTarget837;
  stepTarget837=function(){return live?.marker||target.apply(this,arguments)};
  const yaw=(a,b)=>c117Yaw(b.x-a.x,b.z-a.z);
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
  // findPath allows drops of three blocks but only one block up. Keep the familiar
  // ravine if it works both ways, otherwise solve from this side of the drop.
  function walkableLeg(cells){
    for(let i=1;i<cells.length;i++){
      const a=cells[i-1],b=cells[i],rise=b.y-a.y;
      if(rise<=1.01&&rise>=-3.01&&dist(a,b)<=1.01)continue;
      const first=cells[0],last=cells.at(-1),x=last.x|0,y=last.y|0,z=last.z|0;
      const goal=IDX(x,y,z);
      const path=findPath(first.x|0,first.y|0,first.z|0,id=>id===goal,x,y,z,30000);
      if(!path?.length)return cells; // Keep the destination and manual recovery on isolated terrain.
      return [first,...path.map(id=>({x:id%SX+.5,z:Math.floor(id/SX)%SZ+.5,y:Math.floor(id/(SX*SZ))+.02}))];
    }
    return cells;
  }
  // 007's fireflies are small flat cubes: right for a walk, squares on the lens in a held close picture. While one is on
  // screen they go up out of sight.
  let still16=false;
  { const old=drawAmbient;drawAmbient=function(){
    const F=live&&still16&&WX.fly;if(F)for(let o=0;o<F.length;o+=4){F[o]=camEx;F[o+1]=600;F[o+2]=camEz}
    return old.apply(this,arguments);
  } }
  // Where she stands when Lisuna sees her from the supper: a real opening on the forest side of the village, six to thirteen metres off, and her way from there to the strand.
  // 28 Dec (tests/first-sight.cjs): the opening was chosen without asking where the strand lies. On some islands it lay behind Lisuna, and Aulinai ran back over the supper and straight through her;
  // and from the opening on she took the shortest way, not the one round the cliffs. Now it lies towards her way, that way is firstStrand's, and if it would still come back past the seat she stands on the way itself.
  // In steps (29 Dec 2026): all of it in the picture she runs out in took 46 ms, so it is worked out a little in every picture while the table still talks (ahead16 below).
  function meeting16(seat,beach,points){const g=meetingSteps16(seat,beach,points);for(;;){const q=g.next();if(q.done)return q.value}}
  function* meetingSteps16(seat,beach,points){
    const F=HH.firstStrand,e=F.edges(),flat=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),cells=p=>p?.map(i=>({x:i%SX+.5,z:Math.floor(i/SX)%SZ+.5,y:Math.floor(i/(SX*SZ))+.02}));
    const link=to=>{const x=to.x|0,y=to.y|0,z=to.z|0;return cells(findPath(seat.x|0,seat.y|0,seat.z|0,i=>i===IDX(x,y,z),x,y,z,30000))};
    /* which way that is: where the way from the houses leaves the supper behind */let k0=points.length-1;while(k0>0&&flat(points[k0],seat)>12)k0--;
    const m=points[Math.min(k0+1,points.length-1)],ml=flat(m,seat)||1,ux=(m.x-seat.x)/ml,uz=(m.z-seat.z)/ml;
    const lens=(x,z,sx,sz)=>({x:x-sx*1.32+sz*.21,z:z-sz*1.32-sx*.21});
    let best=-Infinity,spot=null,close=null;
    for(let k=0;k<32;k++){
      const a=Math.PI*2*k/32,sx=Math.sin(a),sz=Math.cos(a);yield;
      for(let r=13;r>=6;r-=3){
        const x=Math.floor(seat.x+sx*r),z=Math.floor(seat.z+sz*r),y=groundY(x,z)+1;
        if(y<=SEA+1||Math.abs(y-seat.y)>3||!standOK(x,y,z)||!lawLOS(seat.x,seat.y+1.25,seat.z,x+.5,y+1.17,z+.5))continue;
        const {x:u,z:v}=lens(x+.5,z+.5,sx,sz);
        if(cameraBlocked63(u,y+1.15,v)||lisunaTrunkBetween(seat.x,seat.z,x+.5,z+.5))continue;
        let canopy=9;
        for(const tr of treeCanopies)if(!tr.felled)canopy=Math.min(canopy,Math.hypot(x+.5-tr.x,z+.5-tr.z));
        let house=30;
        for(const h of VALE63.structures)if(!h.removed)house=Math.min(house,Math.hypot(x-h.x-MID81,z-h.z-MID81));
        const score=r-4*Math.max(0,10-house)-Math.abs(3-canopy)*1.2-6*(1-sx*ux-sz*uz)
          -Math.max(0,-sz)*5+(lisunaLensRoom(u,y+1.15,v)<0?-6:0);
        if(score<best||lisunaGrowthBetween(seat.x,seat.y+1.25,seat.z,x+.5,y+1.17,z+.5))continue;
        spot={x:x+.5,y:y+.02,z:z+.5};best=score;close={x:u,y:y+1.18,z:v};
      }
    }
    yield;let first=spot&&link(spot);yield;let second=first&&cells(yield* F.waySteps(spot,beach,e)),how='opening';yield;
    if(!first?.length||!second?.length||second.some(q=>flat(q,seat)<Math.min(5,flat(spot,seat)*.6))){
      how='way';let n=0,home=cells(yield* F.waySteps(seat,beach,e));if(!home?.length)home=points;
      for(let i=Math.min(16,home.length-2);i>4&&!n;i--){const q=home[i],d=flat(q,seat);if(d>=6&&d<=13&&lawLOS(seat.x,seat.y+1.25,seat.z,q.x,q.y+1.15,q.z)&&!lisunaTrunkBetween(seat.x,seat.z,q.x,q.z))n=i+1}
      n=n||Math.min(10,home.length-1);first=home.slice(0,n);second=home.slice(n);spot=first.at(-1);
      const d=flat(spot,seat)||1,q=lens(spot.x,spot.z,(spot.x-seat.x)/d,(spot.z-seat.z)/d);close=first[Math.max(0,first.length-3)];
      close=cameraBlocked63(q.x,spot.y+1.13,q.z)?{x:close.x,y:spot.y+1.23,z:close.z}:{x:q.x,y:spot.y+1.16,z:q.z};
    }
    return {first,second,spot,close,how};
  }
  function begin(root,knock){
    const shore=HH.shore18.state(),site=shore.aulinai||shore.land;
    const girl=LISUNA_HOME.entity(),mother=LISUNA_HOME.mother();
    const origin=mother||girl||shore.route.at(-1);
    const path=HH.firstStrand.way(origin,site);   // round the cliffs (055zzza)
    const points=path?.length>18?path.map(i=>({x:i%SX+.5,z:Math.floor(i/SX)%SZ+.5,y:Math.floor(i/(SX*SZ))+.02})):shore.route.slice().reverse();
    // Keep the pursuit on the driest continuous approach. The last stretch is the stealth section.
    let cut=points.length,best=-Infinity;
    for(let j=points.length;j>=Math.min(24,points.length)&&j>points.length-58;j--){
      let score=j*.12;
      for(let i=Math.max(0,j-34);i<j;i++)score+=points[i].y>SEA+1.5?1:-3;
      if(score>best){cut=j;best=score}
    }
    let route=points.slice(Math.max(0,cut-34),cut),end=route.length-1;
    // Backtrack the same ravine, then follow the approach to the actual canoe.
    const homeward=walkableLeg(points.slice().reverse());
    const fork=Math.floor(homeward.length*.53);
    const lookout=HH.shore18.lookoutIndex();
    const ridge=shore.route.slice(Math.max(0,lookout)).reverse();
    let stuck=0,furthest=0,recoveryHeld=false,trail=null,stop='',chapter='',lamp=true;
    const STEP_TURNS=[0,.75,-.75,1.57,-1.57],STEP={x:0,y:0,z:0,ax:0,az:0};
    const save={crouch:CB.crouch,player:{...P},dna:FAM.dna,age:FAM.age,camera:S.camera63,nav:NAV69.target,cinema:S.cinema117};
    const dna=site.dna||randomDNA('f',{skin:.12});
    Object.assign(dna,{storyWear16:'Aulinai',islandBorn115:true,hhOriginalAge:19,fat:.01,fit:.06,hair:{style:'bob',col:0},skinRGB:[.72,.668,.604]});   /* she came back Pale (docs/LISUNA.md; Jessie, 24 Dec: "make sure aulinai has pale skin"): a quarter her own brown, the rest chalk, as turnedDNA (011) has it */
    const runner={...route[Math.min(5,end)],i:Math.min(6,end),anim:0,mvf:0,v:0,wait:false,done:false,gaveUp:false};
    const marker={title:'Follow Aulinai',person:0,auto837:true};
    HH.phoneFaces16?.ahead?.([{dna,age:19,detail:.48,when:()=>!runner.done},{dna,age:19,measures:true,when:()=>!runner.done}]);   /* made behind the dark; a tenth of a second each when she stepped out of the trees (docs/PERFORMANCE.md) */
    const act={camera:null,marker:null,shot:{dur:1,act117:stage}};
    let speech=0,mood='',mode='home',title='',speaker='',time=0,beat=0,progress=0,last=performance.now(),lost=false;
    let observer=null,reveal=null,table=null;
    const moon16=[.57,.71,1];
    let gaze=0,oar16=0,custom=null,todFix=null,predawn=false;
    const canoe=HH.canoe18.state().boat;
    let lastVis=false,seen={...runner},blind=0,control=null,drag=null,look=0,tilt=0,seaTime=0;
    const held=new Set(),crew=CREW112.map(n=>campaignPerson70(n)).filter(Boolean);
    const start=points[0],beach=points.at(-1);
    const surf=new Audio('audio/amb/surf-shingle.mp3');
    const mix=islandMix16(),seaBed=mix.add(surf,beach,18,.55);
    surf.loop=true;
    const sound=()=>{surf.play().catch(()=>{})};
    const sea=site.sea||[Math.sin(save.player.yaw)*-1,Math.cos(save.player.yaw)*-1];
    const angle=c117Yaw(...sea);
    HH.sistersWood?.cancel();HH.lisunaVoice?.stop();
    document.body.classList.add('lisuna16');live=act;S.cinema117=true;S.camera63='first';setHud(false);
    root.style.background='transparent';
    const wrap=root.querySelector('#lisunaNight');
    function place(q){
      furthest=progress;stuck=0;lastStep=-1;fallSpeed=0;landed=-10;
      Object.assign(P,{x:q.x,y:q.y,z:q.z,flying:false,vx:0,vy:0,vz:0,onGround:true,inWater:false,headWater:false,pitch:-.19});
    }
    function camera(x,y,z,q){
      act.camera={x,y,z,yaw:c117Yaw(q.x-x,q.z-z),pitch:Math.atan2(q.y-y,Math.hypot(q.x-x,q.z-z))};
    }
    // The halt two-shot (the lamp, Asha, Ivo at the lookout) stands to one side of the pair. The side is chosen once per
    // halt, since nobody moves: the lens must be in open air above its own ground and out of any tree or tall plant, see
    // both of them over the terrain. Of ten sides (the old fixed one first) at the usual distance, nearer and further, the
    // one with no trunk on the ground line to either actor and the most room from crowns and stems (up to 1.5 m, so the
    // usual side and distance win ties), less 3 m for anything grown in the 3D line of sight. The old fixed side put the lens inside rock at the lamp on seed 905357006.
    const HALT={x:NaN,z:NaN,px:NaN,pz:NaN,sx:0,sz:0,k:1,room:0},HALT_K=[1,.75,1.35],HALT_TURNS=[0,Math.PI,.45,-.45,Math.PI+.45,Math.PI-.45,.9,-.9,Math.PI+.9,Math.PI-.9];
    // The highest ground 0.9 m round a lens. A lens just above its own ground can still sit against a rising slope and see
    // only the drawn surface (seed 905357006, the lamp: 0.6 m over its ground, 0.21 m over the slope beside it).
    function ringGround(x,z){let g=-1e9;for(let i=0;i<8;i++){const a=i*Math.PI/4;g=Math.max(g,c117Gy(x+Math.sin(a)*.9,z+Math.cos(a)*.9))}return g}
    // Where the homecoming light really stands: the open, level place nearest to the end of that path with the water before
    // it. The path can end a step from a pine; there the lamp stood against the bark, lit nothing and nobody could see it.
    const LAMP16={qx:1e9,qz:0,x:0,y:0,z:0,ux:0,uz:1,s:1};
    function lampAt16(q){
      if(LAMP16.qx===q.x&&LAMP16.qz===q.z)return LAMP16;
      const L=LAMP16;L.qx=q.x;L.qz=q.z;const y0=c117Gy(q.x,q.z);let best=-99;
      const trunks=(x,z)=>{let r=4;for(const t of treeCanopies)if(!t.felled)r=Math.min(r,Math.hypot(t.x-x,t.z-z)-.6);for(const f of lisunaPlants())if(LENS_KIND16[f.kind])r=Math.min(r,Math.hypot(f.x-x,f.z-z)-.8);return r};
      for(let r=0;r<=8;r+=1)for(let i=0;i<(r?14:1);i++){
        const a=i*.4488,x=q.x+Math.sin(a)*r,z=q.z+Math.cos(a)*r,y=c117Gy(x,z);if(Math.abs(y-y0)>1.6||y<SEA+1.2||cameraBlocked63(x,y+.6,z))continue;
        const ux=beach.x+sea[0]*40-x,uz=beach.z+sea[1]*40-z,m=Math.hypot(ux,uz)||1,fx=ux/m,fz=uz/m;let step=0,shut=0;
        for(const [f,k] of [[-.56,0],[-1.2,0],[.8,0],[1.5,.7],[1.5,-.7],[0,.8],[0,-.8]]){const X=x+fx*f-fz*k,Z=z+fz*f+fx*k;step=Math.max(step,Math.abs(c117Gy(X,Z)-y));if(cameraBlocked63(X,y+.8,Z))shut++}
        if(step>.5&&r)continue;
        const free=Math.min(2.6,trunks(x,z),trunks(x+fx*1.6,z+fz*1.6)),view=lawLOS(x,y+1.2,z,x+fx*9,y+.9,z+fz*9)?.7:0,w=free*1.2-shut*.8-step*1.4-r*.16+view;
        if(w>best){best=w;L.x=x;L.y=y;L.z=z;L.ux=fx;L.uz=fz;L.s=trunks(x+fx*1.5-fz*.9,z+fz*1.5+fx*.9)>=trunks(x+fx*1.5+fz*.9,z+fz*1.5-fx*.9)?1:-1}
      }
      if(best<-98){L.x=q.x;L.y=y0;L.z=q.z;L.ux=sea[0];L.uz=sea[1]}
      return L;
    }
    function haltSide(x,y,z,mx,mz,ly,ux,uz,side=1.9,px=P.x,py=P.y,pz=P.z){
      if(Math.abs(HALT.x-x)<.01&&Math.abs(HALT.z-z)<.01&&Math.abs(HALT.px-px)<.3&&Math.abs(HALT.pz-pz)<.3)return;
      HALT.x=x;HALT.z=z;HALT.px=px;HALT.pz=pz;HALT.sx=ux;HALT.sz=uz;HALT.k=1;HALT.room=-99;
      for(const k of HALT_K)for(const t of HALT_TURNS){
        const c=Math.cos(t),s=Math.sin(t),sx=ux*c-uz*s,sz=ux*s+uz*c,lx=mx+sx*side*k,lz=mz+sz*side*k;
        if(cameraBlocked63(lx,ly,lz)||ly-c117Gy(lx,lz)<.5||ly-ringGround(lx,lz)<.45)continue;
        if(!lawLOS(lx,ly,lz,x,y+1.1,z)||!lawLOS(lx,ly,lz,px,py+1.1,pz))continue;
        if(lisunaTrunkBetween(lx,lz,x,z)||lisunaTrunkBetween(lx,lz,px,pz))continue;
        // The most room from any crown or stem wins; a crown, trunk or stems in the line of sight cost it 3 m.
        const room=Math.min(1.5,lisunaLensRoom(lx,ly,lz))-(lisunaGrowthBetween(lx,ly,lz,x,y+1.1,z)||lisunaGrowthBetween(lx,ly,lz,px,py+1.1,pz)?3:0);
        if(room>HALT.room+.05){HALT.room=room;HALT.sx=sx;HALT.sz=sz;HALT.k=k}
      }
    }
    // Home: mother and daughter kneel facing each other on the path to the door. A round house (012) has its door on the +z
    // side with stones lining the first 1.8 m, so they sit just past those, in the middle, the open door and the hearth behind
    // them, and the lens stands out along the path, between the stones. The side the lens stands on is found once: open air, clear sight of both faces, the most room; +z wins ties. Neighbours standing close by are left out of
    // the picture (it's the middle of the night, and nobody else is meant to hear this).
    const HOME16={for:null,x:0,y:0,z:0,sx:0,sz:1,d:2.6,room:-99,near:[]};
    function homeSide(q){
      const H=HOME16;if(H.for===q)return H;
      let x=q.x,z=q.z,y=c117Gy(x,z),door=false;
      for(const h of VALE63.structures||[]){
        if(!h.style82||h.removed)continue;
        const cx=h.x+MID81+.5,cz=h.z+MID81+.5+RL82;
        if(Math.abs(q.x-cx)>2.5||q.z<cz||q.z>cz+5)continue;
        for(const d of [2.6,3,3.4]){
          const g=c117Gy(cx,cz+d);
          if(Math.abs(g-y)<1.2&&Math.abs(c117Gy(cx-.6,cz+d)-g)<.2&&Math.abs(c117Gy(cx+.6,cz+d)-g)<.2){x=cx;z=cz+d;y=g;door=true;break}
        }
        break;
      }
      H.for=q;H.x=x;H.y=y;H.z=z;H.sx=0;H.sz=1;H.d=door?2.2:2.6;H.room=-99;H.near.length=0;
      for(const e of ents)if(e?.v&&!e.dead&&!e.hidden&&Math.abs(e.x-x)<6&&Math.abs(e.z-z)<6)H.near.push(e);
      for(const d of [2.6,2.2,3])for(let i=0;i<(door?3:16);i++){   // on the path: straight out, or a little to either side
        const t=(i&1?-1:1)*((i+1)>>1)*Math.PI/8,sx=Math.sin(t),sz=Math.cos(t),lx=x+sx*d,ly=y+1.32,lz=z+sz*d;
        if(cameraBlocked63(lx,ly,lz)||ly-c117Gy(lx,lz)<.5||ly-ringGround(lx,lz)<.3)continue;
        let bad=0,room=Math.min(1.2,lisunaLensRoom(lx,ly,lz))-Math.abs(t)*(door?.4:.05);
        for(const k of [-.58,.58]){
          const ax=x+sz*k,az=z-sx*k,ay=c117Gy(ax,az);
          if(!lawLOS(lx,ly,lz,ax,ay+.95,az)||cameraBlocked63(ax,ay+.8,az))bad++;
          room-=Math.abs(ay-y)*3+(lisunaGrowthBetween(lx,ly,lz,ax,ay+.95,az)?3:0);
        }
        if(bad)room-=6*bad;
        if(room>H.room+.02){H.room=room;H.sx=sx;H.sz=sz;H.d=d}
      }
      return H;
    }
    // The same posed actor owns the view and the held object. Keep the
    // horizon independent of head-bone rotation and use the gait for sway.
    const lens={x:0,y:0,z:0,yaw:0,pitch:0};
    let lastFloor=0,lastStep=-1,fallSpeed=0,landed=-10;
    function eyes(a,x,y,z,yaw,pitch,speed,low){
      const step=Math.min(1,speed/3.65),phase=P.bob||0;
      const motion=S.reduce?0:1,dt=Math.min(.1,Math.max(0,time-lastStep));
      if(lastStep<0||Math.abs(y-lastFloor)>1.25||!P.onGround||!motion)lastFloor=y;
      else lastFloor+=(y-lastFloor)*(1-Math.exp(-dt*16));
      if(!P.onGround)fallSpeed=Math.max(fallSpeed,-P.vy);
      else if(fallSpeed>0){if(fallSpeed>3)landed=time;fallSpeed=0}
      lastStep=time;
      const land=clamp((time-landed)/.43,0,1),sway=motion*step*.016*Math.sin(phase);
      const lift=motion*(.004*Math.sin(time*2.7)+.013*step*Math.sin(phase*2)-.068*Math.sin(Math.PI*land)*(1-land));
      // Looking down tips the head: the eyes go forward and a little down with it. Without that she looked into her own collar.
      const nod=clamp((-pitch-.6)/.75,0,1),tip=nod*nod*(3-2*nod),reach=.095+.11*low+.12*tip*(1-low);
      lens.x=x-Math.sin(yaw)*reach+Math.cos(yaw)*sway;
      lens.z=z-Math.cos(yaw)*reach-Math.sin(yaw)*sway;
      lens.y=lastFloor+(a?.who==='player'?1.39:1.27)-.38*low+lift-.045*tip*(1-low);
      lens.yaw=yaw;lens.pitch=pitch;
      HH.firstBody16?.apply(lens,a);   // her breath, sway and head rush through her eyes (055zzzzr)
      if(a)a.eyes16=true;
      act.camera=lens;
    }
    // The mouth follows the recorded voice when the page is spoken (055zzzzy), and the old talking flag when it isn't.
    let act16='';
    const LEVEL16={x:NaN,z:NaN,d:0,w:1,c:1,s:0,n:false},REACH16=.78,LIP16={Lisuna:{jaw:0},Ivo:{jaw:0},Gil:{jaw:0},Ralena:{jaw:0},Asha:{jaw:0},Oren:{jaw:0},Oswin:{jaw:0},Dara:{jaw:0}};
    function says16(who,flag){
      const V=HH.supperVoice16?.pages,s=V?V.speaker():null;
      if(s===null)return {talk:flag};
      const face=LIP16[who];if(!face)return {talk:s===who};
      const j=s===who?V.lips():-1;face.jaw=Math.max(0,j);return {talk:s===who&&j<0,face};
    }
    function stage(){
      const r=stageScene(),A=HH.acted16;if(!A)return r;
      // Where a look or a hand can go besides the people: the lamp, the sea, the houses, the door behind them, the cliff.
      if(A.row){
        const q=route[end]||P;if(stop==='lamp'){const l=lampAt16(q);A.mark('lamp',l.x,l.y+.76,l.z,.075)}
        A.mark('sea',beach.x+sea[0]*40,SEA+1,beach.z+sea[1]*40);A.mark('home',start.x,c117Gy(start.x,start.z)+1.2,start.z);
        if(mode==='home'){const H=homeSide(start);A.mark('door',H.x-H.sx*3,H.y+1.1,H.z-H.sz*3)}
        const c=route.length&&stop==='weaver'?beach:P;A.mark('cliff',c.x,c117Gy(c.x,c.z)+4,c.z);
      }
      A.apply(C117.cast,act,observer);
      // Her head is left out of the picture for her own eyes only. A lens further from her than she is long sees all of her, whoever put it there.
      const q=act.camera;if(q)for(let i=0;i<C117.cast.length;i++){const c=C117.cast[i];if(c.eyes16&&Math.hypot(q.x-c.x,q.z-c.z)>1.6)c.eyes16=false}
      return r;
    }   // what they do in it, laid over the scene (055zzzzzzl)
    function stageScene(){
      for(const e of crew)C117.hid.push(e);
      if(girl)C117.hid.push(girl);
      still16=mode==='home'||mode==='halt';
      // Later days (055zzzc) stage their own scenes in the same world, with the same camera rules.
      if(custom&&mode==='halt'){
        const hour=custom(helpers);
        if(observer&&act.camera){act.camera.yaw+=observer.pan;act.camera.pitch+=observer.pitch}
        if(hour&&typeof hour==='object')return hour;
        return {tod:typeof hour==='number'?hour:todFix??.3,grade:'none',amb:typeof hour==='number'?1.24:undefined};
      }
      if(mode==='chase'&&table&&dist(P,table.seat)<26){
        table.background(helpers);
        if(reveal)for(const e of table.bystanders)C117.hid.push(e);
      }
      if(mode==='halt'&&title==='The first oar'&&canoe){
        // Keep the cliff in both shots. Cut from Lisuna to the very same tied canoe Mateo inherits.
        const q=route[end],x=q.x,z=q.z,y=c117Gy(x,z),a=yaw(q,canoe);
        const dx=Math.sin(a),dz=Math.cos(a);
        // Spoken (055zzzzy): Lisuna's thoughts, then "Don Álvaro?" from below; the picture goes down a moment into his call.
        const V=HH.supperVoice16?.pages,gil=V?V.at('gil_watch_01'):null,own=V?V.at('lisuna_watch_thought_04'):null;
        const oarPage=/Don Álvaro/.test(HH.acted16?.page??'Don Álvaro'),shore16=oarPage&&(gil===null?beat>=3.4:gil>=.32),drop16=own===null?0:ease16((own-3.3)/1.1);
        if(shore16&&V)V.near();
        c117Cast('Lisuna',x,y,z,a,'kneel',{...says16('Lisuna',beat<speech),look:.09*Math.sin(beat)*(1-drop16),tilt:.06*(1-drop16)});
        const p=shore.land;
        // Mateo hears his name and turns to Gil.
        if(!HH.firstOar16?.find(shore.land)){   // no open water to lie in off this landing: they have stepped ashore already
          c117Cast('player',p.x,p.y,p.z,yaw(p,q),'watch',{hat:true,look:gil===null?0:-.62*ease16((gil-.75)/.55)});
          c117Cast('Gil',p.x+dz*.98,p.y,p.z-dx*.98,c117Yaw(-dz,dx),'watch',says16('Gil',beat>1.2&&beat<2.7));
        }
        // A slow push while she listens and the hope goes out of her face.
        const near16=gil===null||S.reduce?1:1-.13*ease16(beat/9);
        // The oar itself, once she has heard it, and the men it belongs to (055zzzzzzu).
        if(beat<oar16)oar16=0;   // a new page begins its time again
        if(oarPage&&!oar16&&(shore16||(own===null?beat>=2.6:own>=2.9)))oar16=Math.max(beat,.01);
        const calls16=V&&gil!==null?(gil<0?null:gil):beat>=4.4?beat-4.4:null;
        if(oar16&&HH.firstOar16?.draw(shore.land,beat-oar16,calls16,camera,says16,S.reduce));
        else if(!shore16)camera(x-(dx*1.65-dz*.74)*near16,y+1.04,z-(dz*1.65+dx*.74)*near16,{x,y:y+.83,z});
        else camera(p.x+dx*2.5+dz*1.45,p.y+1.48,p.z+dz*2.5-dx*1.45,{x:p.x,y:p.y+1.05,z:p.z});
      }else if(mode==='halt'&&stop==='lamp'){
        // She kneels behind the light with the water before her; the lens has the lamp between it and her face.
        const l=lampAt16(route[end]),x=l.x-l.ux*.56,z=l.z-l.uz*.56,a=c117Yaw(l.ux,l.uz),push=S.reduce?0:.16*Math.min(1,beat/8);
        if(lamp)light(route[end]);
        c117Cast('Lisuna',x,c117Gy(x,z),z,a,'kneel',{...says16('Lisuna',speaker==='Lisuna'&&beat<speech),look:-.1});
        const f=1.12-push,k=.74*l.s;let cx=l.x+l.ux*f-l.uz*k,cz=l.z+l.uz*f+l.ux*k,cy=Math.max(l.y+.92,c117Gy(cx,cz)+.5);
        camera(cx,cy,cz,{x:x+l.ux*.2,y:l.y+.72,z:z+l.uz*.2});
      }else if(mode==='halt'){
        const q=route[end],x=q.x,z=q.z,y=c117Gy(x,z),a=yaw(P,q);
        const dx=Math.sin(a),dz=Math.cos(a);
        const who=stop==='weaver'?'Asha Wren':stop==='ridge'?'Ivo Reed':null;
        // "His hand starts up again. I catch it." She is near enough to reach him.
        const V=HH.supperVoice16?.pages,grab=act16==='catch16'?V&&V.at('lisuna_watch_thought_01'):undefined;
        const hand=grab===undefined?0:grab===null?Math.max(0,beat-1.4)/1.7:Math.max(0,grab)/2.9,k16=Math.min(1,hand);
        let lx=P.x,ly16=P.y,lz=P.z,la16=a;
        if(stop==='ridge'){const d=dist(P,q),w=Math.min(1,REACH16/Math.max(.01,d));lx=x+(P.x-x)*w;lz=z+(P.z-z)*w;ly16=w<1?c117Gy(lx,lz):P.y}
        // On the slope below Asha she steps up level with her, so both faces are in the picture (found once per page); within arm's reach when something passes from hand to hand (27 Dec: the cord stopped .75 m short).
        if(stop==='weaver'){
          const d=Math.max(.01,dist(P,q));
          if(LEVEL16.x!==x||LEVEL16.z!==z||Math.abs(LEVEL16.d-d)>.3||LEVEL16.n!==!!(HH.acted16&&HH.acted16.row)){
            LEVEL16.x=x;LEVEL16.z=z;LEVEL16.d=d;LEVEL16.n=!!(HH.acted16&&HH.acted16.row);let best=1e9;
            const near=LEVEL16.n,hx=(P.x-x)/d,hz=(P.z-z)/d;LEVEL16.c=1;LEVEL16.s=0;
            // with something to hand over she comes round to where the ground is level with Asha's (27 Dec: she stood .9 m above her and the lens looked down on both)
            for(let k=0;k<(near?15:1);k++){const t=(k&1?-1:1)*Math.ceil(k/2)*.38,c=Math.cos(t),v=Math.sin(t),ux=hx*c-hz*v,uz=hx*v+hz*c;
              for(let r=Math.min(d,1.9);r>=(near?.82:.95);r-=.12){const X=x+ux*r,Z=z+uz*r,drop=Math.abs(c117Gy(X,Z)-y),cost=Math.max(0,drop-(near?.08:.3))*4+(near?Math.abs(r-.92)*.5+Math.abs(t)*.12+(lisunaLensRoom(X,y+1,Z)<.25||cameraBlocked63(X,y+1.1,Z)?9:0):(1.9-r)*.2);if(cost<best){best=cost;LEVEL16.w=r;LEVEL16.c=ux;LEVEL16.s=uz}}}
          }
          lx=x+LEVEL16.c*LEVEL16.w;lz=z+LEVEL16.s*LEVEL16.w;ly16=c117Gy(lx,lz);la16=c117Yaw(x-lx,z-lz);
        }
        if(who)c117Cast(who,x,y,z,la16+Math.PI,stop==='ridge'?k16>0?'handUp16':'kneel':'watch',{...says16(who.split(' ')[0],speaker!=='Lisuna'&&beat<speech),look:.14*(1-k16),k:k16});
        c117Cast('Lisuna',lx,ly16,lz,la16,stop==='ridge'?k16>0?'catch16':'kneel':'watch',{...says16('Lisuna',speaker==='Lisuna'&&beat<speech),look:-.1*(1-k16),k:k16});
        const side=1.9-(S.reduce?0:.22*Math.min(1,beat/5)),h=stop==='weaver'?1.05:.64;
        const moved=stop==='weaver'&&LEVEL16.n,px=moved?lx:P.x,py=moved?ly16:P.y,pz=moved?lz:P.z,pd=Math.hypot(px-x,pz-z)||1;   // from the side of where she stands now
        const mx=(x+px)*.5,mz=(z+pz)*.5,ly=Math.max(y,py)+h+.45;
        haltSide(x,y,z,mx,mz,ly,moved?(z-pz)/pd:dz,moved?(px-x)/pd:-dx,1.9,px,py,pz);
        if(stop==='weaver'&&HH.acted16&&HH.acted16.flame&&HH.acted16.flame())HH.acted16.lit(mx,y+1,mz,4.6,[1,.49,.19],1.0);   // Asha's own clay lamp
        // Look a little under them: the words cover the bottom third of the picture.
        camera(mx+HALT.sx*side*HALT.k,ly,mz+HALT.sz*side*HALT.k,{x:mx,y:(y+py)*.5+h-.18,z:mz});
      }else if(mode==='home'){
        const H=homeSide(start),x=H.x,y=H.y,z=H.z,rx=H.sz,rz=-H.sx;
        for(let i=0;i<H.near.length;i++)C117.hid.push(H.near[i]);
        c117Cast('Lisuna',x-rx*.58,c117Gy(x-rx*.58,z-rz*.58),z-rz*.58,c117Yaw(rx,rz),'kneel',{...says16('Lisuna',speaker==='Lisuna'&&beat<speech),look:.12});
        c117Cast('Mira Vale',x+rx*.58,c117Gy(x+rx*.58,z+rz*.58),z+rz*.58,c117Yaw(-rx,-rz),title==='Two knocks'?'watch':mood==='grief'?'grieve':'kneel',says16('Ralena',(speaker==='Mother'||speaker==='Ralena')&&beat<speech));
        c117Light(x+H.sx*.44,y+1.0,z+H.sz*.44,lamp?4.2:2.4,[1,.51,.21],lamp?1.15:.62,true);   // at the height of a lamp held up between them: on the ground it burned the mat white and left both faces dark
        // The words cover the bottom third, so the lens looks a little under their faces and they sit above the text.
        const push=S.reduce?0:.16*Math.min(1,beat/7);
        camera(x+H.sx*(H.d-push)+rx*.18,y+1.32,z+H.sz*(H.d-push)+rz*.18,{x,y:y+.72,z});
      }else if(mode==='chase'||mode==='friend'){
        if(mode==='chase'){
          const first=C117.cast.length;
          const speed=Math.hypot(P.vx,P.vz);
          if(trail?.actor)trail.actor(helpers,speed);
          else c117Cast('Lisuna',P.x,P.y,P.z,P.yaw,trail?.held?'jar16':null,{chase16:true,spd:speed,anim:P.bob*1.8,
            mvf:Math.min(1,speed/2.4),held:trail?.held,k:Math.min(1,speed/4)});
          const a=C117.cast[first];
          eyes(a,P.x,P.y,P.z,P.yaw,P.pitch,speed,stanceWeight16(!!CB.crouch,performance.now()/1000));
          if(a?.pinEye16){
            lens.y-=a.pinLow16*.49;
            lens.pitch+=(-.91-lens.pitch)*a.pinEye16;
            // Down on the ground the lens comes back over where she is (inside her collision), so a rock or a log at
            // eye height can't take it inside (055zzzzz, the crawl).
            if(a.pinBack16){lens.x+=Math.sin(lens.yaw)*a.pinBack16;lens.z+=Math.cos(lens.yaw)*a.pinBack16}
          }
        }
        if(trail){
          const q=route[end];
          trail.cast?.(helpers,route,end,progress);
          if(stop==='lamp'&&lamp&&dist(P,q)<30)light(q);
          if(stop==='ridge'||stop==='weaver'){
            const who=stop==='ridge'?'Ivo Reed':'Asha Wren';
            if(dist(P,q)<28)c117Cast(who,q.x,c117Gy(q.x,q.z),q.z,yaw(q,P),stop==='ridge'?'kneel':'watch');
          }
        }else if(!lost)C117.cast.push({who:'Aulinai',dna,age:19,x:runner.x,y:c117Gy(runner.x,runner.z),z:runner.z,
          yaw:runner.yaw,anim:runner.anim,mvf:runner.mvf,pose:mode==='friend'?'grieve':reveal?'greeting16':null,k:reveal?.t||0,pale:{uid:dna.uid,k:['tilt']}});
        if(reveal){
          const t=reveal.t,q=reveal.close;
          // The moon, high and to one side. It used to hang at the lens like a flash and her pale skin lost all its shape.
          {const dx=runner.x-q.x,dz=runner.z-q.z,m=Math.hypot(dx,dz)||1,fx=dx/m,fz=dz/m;
            c117Light(runner.x-fx*.9+fz*1.3,c117Gy(runner.x,runner.z)+2.3,runner.z-fz*.9-fx*1.3,4.6,moon16,.85,false)}
          if(t>=2.15&&t<5.98){
            const push=S.reduce?0:ease16((t-2.15)/3.83)*.13;
            camera(q.x+(runner.x-q.x)*push,q.y,q.z+(runner.z-q.z)*push,reveal.face);
          }else if(t<2.15){
            // Up from the ground (055zzzk: she sat cross-legged), continuing the player's last look: back a little, forward over her feet, then up,
            // and the weight goes from one foot to the other as they come apart (SUPPERMAT16.eye).
            const u=S.reduce?1:ease16(t/1.9),up16=1.27-(table.eye?.up??.735),G16=typeof SUPPERMAT16!=='undefined'&&SUPPERMAT16.eye&&!S.reduce?SUPPERMAT16.eye(EYE4,'cross',Math.min(1,t/2.1)):null,h16=G16?G16[0]:u;
            lens.x+=table.look.lean*.08*(1-u);lens.z-=.09*(1-u);lens.yaw+=reveal.turn*(1-u);
            lens.y-=up16*(1-h16);
            if(G16){lens.x+=Math.cos(lens.yaw)*G16[1]-Math.sin(lens.yaw)*G16[2];lens.z-=Math.sin(lens.yaw)*G16[1]+Math.cos(lens.yaw)*G16[2]}
            lens.pitch+=(reveal.pitch-lens.pitch)*(1-u)+(G16?G16[3]*.38:0);
          }
        }
        if(mode==='chase'&&!reveal&&act.camera===lens)HH.shots16?.stage(act,trail,trail?stop:'woods',route,end,progress,lost?null:runner);else HH.shots16?.rest();
        if(mode==='friend'){
          // Sit at her height. Keep both faces in the same plane, with a
          // clear sight line past the trees from the same side of the pair.
          const a=yaw(P,runner),x=runner.x,z=runner.z,y=c117Gy(x,z),py=c117Gy(P.x,P.z);
          const mx=(x+P.x)*.5,mz=(z+P.z)*.5,ly=Math.max(y,py)+1.14;
          const side=Math.max(1.65,dist(P,runner)*.94);
          haltSide(x,y,z,mx,mz,ly,Math.cos(a),-Math.sin(a),side);
          c117Cast('Lisuna',P.x,py,P.z,a,'kneel',{talk:speaker==='Lisuna'&&beat<speech,look:-.14});
          const push=S.reduce?1:1-.055*Math.min(1,beat/4);
          camera(mx+HALT.sx*side*HALT.k*push,ly,mz+HALT.sz*side*HALT.k*push,{x:mx,y:(py+y)*.5+.87,z:mz});
        }
      }else{
        const [dx,dz]=sea,t=seaTime;
        const offshore=30-Math.min(5,t*.35);
        c117ShipAt(site.x+dx*offshore,site.z+dz*offshore,angle+1.34,t,true,{lamps:true});
        const range=17-Math.min(10,t*.8),heading=angle+Math.PI;
        const M=c117BoatAt(site.x+dx*range,site.z+dz*range,heading,t,range>7);
        const h=C117.LB;
        if(h)for(const [name,u] of [['Samuel',.36],['Diego',.62],['Gil',.16],['player',.86]]){
          const p=c117Pt(M,[0,h.sheer(u)-.49,h.pt(u,1,1)[2]]),row=u===.36||u===.62;
          c117Cast(name,...p,row?angle:heading,row?'row':name==='player'&&gaze>4&&gaze<6?'signal16':'sit',{hat:name==='player',look:name==='player'?(gaze>=2&&gaze<4?0:.6):0});
        }
        const x=site.x+.5,z=site.z+.5,y=c117Gy(x,z);
        c117Cast('Lisuna',x,y,z,angle,CB.crouch?'kneel':'watch',{look});
        eyes(C117.cast.at(-1),x,y,z,angle+look,-.12+tilt,0,+CB.crouch);
      }
      // The game clock is hour = phaseOf(tod)*24+6 (001): 0 is 06:00, 0.6 is 18:00, night runs 0.6 to 1. Supper 17:24, the
      // coast 16:54, the lamp walks 20:24; from "Before dawn" home 04:45, Asha 05:05, Ivo, the lookout and the first oar 05:30.
      return {lane16:trail?.lane16,deck16:trail?.deck16,lens16:trail?.lens16,amb:trail?.actor||reveal?1.04:undefined,tod:trail?.tod??(chapter?(stop==='ridge'?.983:stop==='weaver'?.976:.68):mode==='home'?(predawn?.958:.57):.65),grade:'none'};
    }
    function light(p){
      const q=stop==='lamp'?lampAt16(p):p,floor=c117Gy(q.x,q.z),h=floor+.61;
      c117Put('lampStones16',c117TRS(q.x,floor-.05,q.z,.6,0,0,1));   // flat stones piled up for it; it was a sawn stool, and its top burned orange in the dark
      aulin16(q.x,h,q.z,0,1.1);   // a clay cup of fat (055zzzzz8); it was an iron and glass lantern
      c117Light(q.x,h+.24,q.z,5,[1,.46,.16],mode==='halt'?1.35:1,true);
    }
    const helpers={get lens(){return lens},home:homeSide,camera,light,yaw,dist,get beat(){return beat},talk:who=>speaker===who&&beat<speech,says:who=>says16(who,speaker===who&&beat<speech),get P(){return P}};
    // The scene that comes next, built while the picture is black (055zzzzzzzq): go() runs with its stage, her place in it and her eyes, and
    // then everything is put back. The scene that is over isn't drawn in that picture. HERE16: one object, used again.
    const HERE16={};let unseen=false;
    function behind(fn,t,seat,face,v,go){
      const m=mode,c=custom,d=todFix,o=observer,l=act.camera,f=furthest,k=stuck;Object.assign(HERE16,P);
      try{place(seat);P.yaw=yaw(P,face);mode='halt';custom=fn;todFix=t;observer=v;unseen=true;return go()}
      finally{mode=m;custom=c;todFix=d;observer=o;act.camera=l;furthest=f;stuck=k;Object.assign(P,HERE16)}
    }
    function draw(){
      if(unseen){unseen=false;return}
      // Pace only the expensive paint. Read buttons and advance every cue on every poll.
      if(document.hidden||window.EsmaruPerf131&&!window.EsmaruPerf131.acceptFrame(performance.now()))return;
      HU.builds=0;buildBudget();render();
    }
    function scene(name,voice,duration,expression,does=''){
      speech=duration;mood=expression;act16=does;
      title=name;speaker=voice;beat=0;
      if(name==='Before dawn'){mode='home';predawn=true}
      if(['The gully','Loose stones','The last tree','A stone rolls','The ship','The way home'].includes(name))mode='coast';
      if(mode==='home')place(start);
      if(mode==='coast')place(beach);
    }
    function delta(){
      const now=performance.now(),dt=Math.min(.12,(now-last)/1000);last=now;time+=dt;beat+=dt;
      if(mode==='coast')seaTime+=dt;
      seaBed.vol=(mode==='home'?0:mode==='coast'?.62:.49)*(1-.28*lee119(beach.x,beach.z));
      if(ahead&&!ahead.found&&mode!=='chase')aheadStep();
      mix.tick(dt,mode!=='chase'&&(beat<speech||!!HH.supperVoice16?.pages.speaker()));
      return dt;
    }
    function guide(q){
      if(trail?.wood||trail?.quiet){if(act.marker||!document.getElementById('obj837')?.classList.contains('hidden'))clearGuide();return}
      if(trail?.target)q=trail.target;
      marker.x=q.x;marker.y=q.y;marker.z=q.z;
      marker.title=trail?trail.goal:lost?'Last sight of Aulinai':'Follow Aulinai';
      NAV69.target=act.marker=trail?.noPin?null:marker;
      objectiveTick837();const el=document.getElementById('obj837');
      el.classList.remove('hidden');el.querySelector('small').textContent=chapter||'THE SECOND KNOCK';
      el.querySelector('b').textContent=trail?trail.goal:lost?'Find the coast':'Follow Aulinai';
      el.querySelector('p').textContent=stuck>2.5?'Path blocked · Y / E to step around':HH.gait16?.hint(trail,lost)||(trail?trail.hint:lost?'She slipped away. Listen for the surf.':'Run after her. Keep her in sight.');
    }
    function clearGuide(){
      NAV69.target=act.marker=null;guideTick837();document.getElementById('obj837')?.classList.add('hidden');
    }
    function keysDown(e){held.add(e.code)}
    function keysUp(e){held.delete(e.code)}
    function release(e){if(e?.pointerId!=null&&drag&&e.pointerId!==drag.id)return lift(e);held.clear();drag=null;second=null;if(HH.gait16)HH.gait16.touch=false}
    // The first finger walks and turns. A second one held down makes her run; tapped, it crouches her and stands her up (055zzzzzzzj).
    let second=null;
    function lift(e){if(!second||e.pointerId!==second.id)return;const tap=performance.now()-second.t<240;second=null;if(HH.gait16){HH.gait16.touch=false;if(tap&&!trail?.noJump)crouch111(!CB.crouch)}}
    function pointer(e){if(e.target.closest('button'))return;const f16=HH.footing16?.finger(e.clientY);if(f16===true)return;if(drag&&HH.gait16?.cfg.on&&e.pointerId!==drag.id){second={id:e.pointerId,t:f16?0:performance.now()};root.setPointerCapture(e.pointerId);HH.gait16.touch=true;return}drag={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0};root.setPointerCapture(e.pointerId)}
    function move(e){if(drag&&(drag.id==null||e.pointerId===drag.id)){drag.dx=e.clientX-drag.x;drag.dy=e.clientY-drag.y}}
    function controls(on){
      const method=on?'addEventListener':'removeEventListener';
      window[method]('keyup',keysUp,true);window[method]('blur',release);
      root[method]('pointerdown',pointer);root[method]('pointermove',move);root[method]('lostpointercapture',release);root[method]('touchend',mix.wake,{passive:true});
      HH.walkHome16?.thumb(on&&trail?.thumb?root:null);
      HH.footing16?.reset();if(on)HH.gait16?.start();wrap.hidden=on;root.style.touchAction=on?'none':'auto';release();
    }
    // What the end of the supper needs, made ready while the table still talks (the supper calls it when Ralena is back from the memory): where Aulinai stands and her way,
    // two thousandths of a second a picture, and her body, which the ten people of the memory have thrown out of the phone's list by then (108 ms in the picture she appears in).
    let ahead=null;
    function ahead16(seat){
      ahead={seat,steps:meetingSteps16(seat,beach,points),found:null};
      HH.phoneFaces16?.ahead?.([{dna,age:19,detail:.48,when:()=>!runner.done},{dna,age:19,measures:true,when:()=>!runner.done}]);
    }
    function aheadStep(){for(const end=performance.now()+2;!ahead.found&&performance.now()<end;){const q=ahead.steps.next();if(q.done)ahead.found=q.value}}
    function reveal16(supper){
      const seat=supper.seat,{first,second,spot,close}=ahead?.found&&ahead.seat===seat?ahead.found:meeting16(seat,beach,points);ahead=null;
      route=[seat,...first,...second];end=route.length-1;
      Object.assign(runner,spot,{i:first.length+1,anim:0,mvf:0,v:0,wait:false,done:false,gaveUp:false});
      Object.assign(seen,runner);
      place(seat);P.y=seat.y+.0001;P.yaw=yaw(P,runner);
      const face={x:runner.x,y:c117Gy(runner.x,runner.z)+1.16,z:runner.z};
      P.pitch=Math.atan2(face.y-P.y-1.27,dist(P,runner));
      const turn=supper.look.pan-P.yaw;
      reveal={t:0,face,close,turn:Math.atan2(Math.sin(turn),Math.cos(turn)),pitch:supper.look.pitch+(supper.eye?.pitch??-.2)};
      table=supper;table.bystanders=villagers();
    }
    // A walk begins: the page before it is over, and its people, hands and picture are let go (055zzzzzzl). Its lens stayed at the
    // supper table while she ran into the dark, and the game could not be played (Jessie's recording, 28 Dec).
    function onFoot(){HH.acted16?.close()}
    function chase(done,supper){
      custom=null;observer=null;
      onFoot();document.body.classList.add('pursuit16');mode='chase';sound();control=done;controls(true);if(!supper)knock();
      FAM.dna=girl?dnaOf(girl):castDNA112('orig.lisuna','f');FAM.age=18;
      S.camera63='first';act.camera=null;place(route[0]);P.yaw=yaw(P,runner);
      if(supper)reveal16(supper);
      runner.yaw=yaw(runner,P);last=performance.now();
    }
    let outbound;
    function road(){
      if(outbound)return outbound;
      // Reverse the same forest bend the expedition walks inland.
      if(ridge.length>230){
        const via=ridge[Math.floor(ridge.length*.5)],reverse=via16(start,via,ridge.at(-1));
        if(reverse)return outbound=reverse;
      }
      const dest=ridge[0],x=dest.x|0,y=dest.y|0,z=dest.z|0;
      const ids=findPath(start.x|0,start.y|0,start.z|0,nearGoal(x,z,y,2),x,y,z,30000);
      const link=ids?.map(i=>({x:i%SX+.5,z:Math.floor(i/SX)%SZ+.5,y:Math.floor(i/(SX*SZ))+.02}))||[];
      return outbound=walkableLeg([start,...link,...ridge]);
    }
    // from (23 Dec, 055zzzzz): where she already stands (the crawl ends at the trees, part way up the path home). The leg
    // starts at the nearest point of its path, within 6 m, and she starts from where she is instead of the leg's start.
    // From a place off the path home (the far side of a cove, the top of a rock) onto it, at the nearest point past the
    // trees (from.i, counted from the shore), so she isn't sent back across the beach. null: she is on it, or can't get there.
    const HOMEQ={x:0,y:0,z:0};
    function homeLink(from,path){
      let k=-1,b=Infinity;const first=Math.min(from.i||0,path.length-3);
      for(let i=Math.max(0,first);i<path.length;i++){const d=dist(from,path[i])+.6*Math.abs(from.y-path[i].y);if(d<b){b=d;k=i}}
      if(k<0||b<2.5||path.length-k<3)return null;
      const x=Math.floor(from.x),z=Math.floor(from.z),y=groundY(x,z)+1,q=path[k];
      if(Math.abs(y-from.y)>1.6)return null;
      HOMEQ.x=q.x|0;HOMEQ.y=q.y|0;HOMEQ.z=q.z|0;
      const cells=findPath(x,y,z,i=>i===IDX(HOMEQ.x,HOMEQ.y,HOMEQ.z),HOMEQ.x,HOMEQ.y,HOMEQ.z,30000);
      if(!cells?.length)return null;
      return [{x:from.x,y:from.y,z:from.z},...cells.map(i=>({x:i%SX+.5,z:Math.floor(i/SX)%SZ+.5,y:Math.floor(i/(SX*SZ))+.02})),...path.slice(k+1)];
    }
    // Whether she could walk home from here (the crawl asks before it lets her go).
    function canWalkHome(p,i){
      const path=homeward.slice(0,fork+1).length<3?homeward:homeward.slice(0,fork+1);
      for(let k=Math.max(0,i||0);k<path.length;k++)if(dist(p,path[k])<2.5&&Math.abs(p.y-path[k].y)<1.6)return true;
      HOMEP.x=p.x;HOMEP.y=p.y;HOMEP.z=p.z;HOMEP.i=i||0;
      return !!homeLink(HOMEP,path);
    }
    const HOMEP={x:0,y:0,z:0,i:0};
    function travel(id,goal,hint,done,from){
      const toward=id==='weaver'||id==='ridge';
      const path=toward?road():homeward;
      const split=toward?Math.min(24,Math.floor(path.length*.52)):fork;
      route=id==='lamp'||id==='weaver'?path.slice(0,split+1):path.slice(split);
      if(route.length<3)route=path;
      let near=-1;
      // From where she stands (the crawl's trees, 055zzzzz): the route from its point nearest her. Up to 25 m off it she
      // stays where she is and the marker leads her onto it; the old 6 m limit put her back at the route's start, on the
      // beach, where the walk home had been re-planned around a drop (seed 905357006, 23 Dec).
      if(from){let b=25;for(let i=0;i<route.length;i++){const d=dist(from,route[i]);if(d<b){b=d;near=i}}
        // A long way off it (she swam or climbed away from the landing, 24 Dec): a path from where she is to the route.
        const link=homeLink(from,route);
        if(link)route=link;else if(near>0&&route.length-near>=3)route=route.slice(near);else if(near<0)from=null}
      end=route.length-1;progress=0;stop=id;custom=null;
      chapter=toward?'THE CLIFF WATCH':'A LIGHT TO COME HOME TO';
      trail={goal,hint,done,exposure:0};
      onFoot();document.body.classList.add('pursuit16');mode='chase';sound();controls(true);
      FAM.dna=girl?dnaOf(girl):castDNA112('orig.lisuna','f');FAM.age=18;
      place(from||route[0]);P.yaw=yaw(P,route[Math.min(2,end)]);last=performance.now();
      guide(route[Math.min(5,end)]);
    }
    // A leg to any place on the island (055zzzc): from where Lisuna stands, solved by the same pathfinder.
    // free: no exposure, the marker only says where the next objective starts.
    // tick(dt) may end the leg early with a result; cast(helpers) draws companions every frame;
    // quiet: no words and no marker, only the way (HH.walkHome16).
    // hold() keeps the leg open at the destination (a companion who has not caught up).
    // Keep authored bends on the island. A single shortest path would
    // bypass the headland. Only accept a bend the player can enter and leave.
    function via16(from,via,dest){
      const solve=(a,b)=>{
        const x=b.x|0,y=b.y|0,z=b.z|0;
        return findPath(a.x|0,a.y|0,a.z|0,i=>i===IDX(x,y,z),x,y,z,30000);
      };
      const a=solve(from,via),b=a?.length&&solve(via,dest);
      if(!b?.length)return null;
      const cells=a.concat(b),path=[from];
      for(const i of cells)path.push({x:i%SX+.5,z:Math.floor(i/SX)%SZ+.5,y:Math.floor(i/(SX*SZ))+.02});
      return path;
    }
    function travelTo(id,dest,o,done){
      const from=o.from||{x:P.x,y:P.y,z:P.z},x=dest.x|0,y=dest.y|0,z=dest.z|0;
      // route: a leg that has already found its own way (055zzzzp keeps to the tidal shelf).
      const ids=!o.route&&findPath(from.x|0,from.y|0,from.z|0,nearGoal(x,z,y,2),x,y,z,30000);
      const link=ids?ids.map(i=>({x:i%SX+.5,z:Math.floor(i/SX)%SZ+.5,y:Math.floor(i/(SX*SZ))+.02})):[];
      route=o.route||o.via&&via16(from,o.via,dest)||walkableLeg([{x:from.x,y:from.y,z:from.z},...link,{x:dest.x,y:dest.y,z:dest.z}]);
      end=route.length-1;progress=0;stop=id;custom=null;
      chapter=o.chapter||'';
      trail={actor:o.actor,pace:o.pace,goal:o.goal,hint:o.hint,done,exposure:0,free:!!o.free,tod:o.tod,held:o.held,tick:o.tick,cast:o.cast,hold:o.hold,reach:o.reach||1.95,pass:o.pass||0,near:99,noJump:!!o.noJump,quiet:!!o.quiet,thumb:!!o.thumb};
      onFoot();document.body.classList.add('pursuit16');mode='chase';sound();controls(true);
      if(!o.founder){FAM.dna=girl?dnaOf(girl):castDNA112('orig.lisuna','f');FAM.age=18}
      if(o.from)place(from);else{furthest=0;stuck=0}
      P.yaw=yaw(P,route[Math.min(2,end)]);last=performance.now();
      trail.noPin=o.noPin;guide(trail.free?route[end]:route[Math.min(5,end)]);
    }
    function checkpoint(state){
      // Persist the founder's spawn and inventory, never the temporary actor.
      const pos={...P},low=CB.crouch;
      const dna=FAM.dna,age=FAM.age;
      try{FAM.dna=save.dna;FAM.age=save.age;Object.assign(P,save.player);CB.crouch=save.crouch;HH.shore18.nightSave(state)}
      finally{FAM.dna=dna;FAM.age=age;Object.assign(P,pos);CB.crouch=low}
    }
    function restore(){
      table=null;reveal=null;
      FAM.dna=save.dna;FAM.age=save.age;
      document.body.classList.remove("pursuit16");controls(false);clearGuide();S.camera63='first';
      inp.mx=inp.mz=0;inp.jump=false;P.sprint=false;
    }
    // She turns to find Lisuna while she waits, eased so she never snaps round.
    function lookBack(dt){
      const turn=yaw(runner,P)-runner.yaw;
      runner.yaw+=Math.atan2(Math.sin(turn),Math.cos(turn))*Math.min(1,dt*4);
    }
    // Waiting out of sight: she comes back along her own path until Lisuna can see her.
    // The way goes from block to block, square by square. A person runs the slant: each step is drawn towards the ones before and after it (one point, used again).
    const EASED={x:0,y:0,z:0};
    function eased16(i){const q=route[i],a=route[i-1]||q,b=route[i+1]||q;EASED.x=(a.x+2*q.x+b.x)/4;EASED.y=q.y;EASED.z=(a.z+2*q.z+b.z)/4;return EASED}
    function comeBack(dt,visible){
      if(visible||runner.i<2||dist(P,runner)<(runner.done?3.1:6.5)){   // on the way she comes back to six steps off, not to Lisuna's side: from there she had no room left to run (28 Dec)
        runner.mvf=0;lookBack(dt);return}
      const goal=route[runner.i-1],d=dist(runner,goal),k=Math.min(1,dt*2.6/Math.max(.001,d));
      runner.yaw=yaw(runner,goal);runner.anim+=dt*7;runner.mvf=1;
      runner.x+=(goal.x-runner.x)*k;runner.y+=(goal.y-runner.y)*k;runner.z+=(goal.z-runner.z)*k;
      if(k===1)runner.i--;
    }
    function follow(g,b){
      const real=delta(),dt=real*(HH.oneEye16?.her(real)||1)*(HH.footing16?.slow(real)||1),thumb=HH.walkHome16?.stick,ax=thumb?.el?thumb.axes(g?.axes,drag):g?.axes||[],finger=thumb?.el?null:drag;   // finger: with a stick on the glass (055zzzzzzzo) the other thumb only looks
      HH.footing16?.read(b,held,real);
      if(HH.footing16?.dead){   // she fell and did not get up (055zzzzzzzk): only the picture goes on, until one press takes her back
        inp.mx=inp.mz=0;inp.jump=false;P.sprint=false;const back=HH.footing16.page(b,held,real);
        if(back){const w=back.yaw??P.yaw;let bd=1e9;for(let i=0;i<=end;i++){const d=dist(back,route[i]);if(d<bd){bd=d;progress=i}}place(back);P.yaw=w;guide(trail?.free?route[end]:route[Math.min(progress+5,end)])}
        draw();return;
      }   // while her Eye is open the world goes slower and her own looking about does not (055zzzzzzzg)
      if(reveal){
        if(!document.hidden)reveal.t+=dt;
        // The last shot already uses eyes(). Release on the same transform.
        if(reveal.t<7.45){draw();return}
        reveal=null;guide(runner);
      }
      const right=dz(ax[2]||0)+(finger?clamp(finger.dx/100,-1,1):0)+Number(held.has('ArrowRight'))-Number(held.has('ArrowLeft')),forward=held.has('KeyW')||held.has('ArrowUp')||b[12]||finger;
      inp.mx=dz(ax[0]||0)+(held.has('KeyD')?1:0)-(held.has('KeyA')?1:0);
      inp.mz=forward?1:-dz(ax[1]||0)-(held.has('KeyS')?1:0);
      // In a film shot (055zzzzzz4) she goes where the stick points in the picture; null: her own eyes, as always.
      const shot16=trail?.run16?null:HH.shots16?.steer(ax,held,b,finger,dt,trail,stop);
      if(shot16){inp.mx=0;inp.mz=shot16.k}
      if(trail)trail.finger16=finger?1:0;   // a finger on the glass without the stick (a controller is on): it walks her, and a scene that waits for a push has to know (055zzzzzzzq)
      const lead=trail?.lead;if(lead){inp.mx=0;inp.mz=lead.k}   // lead: a few steps she takes by herself (055zzzzzzzq), on the same legs and ground as the player's
      const gait=HH.gait16?.cfg.on&&!trail?.run16;   // a walk, a run that is asked for, a crouch: 055zzzzzzzj
      if(CB.crouch&&!gait){const k=lowStick16(inp.mx,inp.mz);inp.mx*=k;inp.mz*=k}P.sprint=!gait&&!CB.crouch&&inp.mz>(trail?.run16?.16:.72);
      if(gait)HH.gait16.read(trail,b,held,dt);
      if(trail?.run16&&inp.mz>.16){const a=trail.steer16==null?0:trail.steer16-P.yaw;inp.mz=Math.cos(a);inp.mx=-Math.sin(a);CB.crouch=false}   /* run16: to Aulinai (055zzzzzze) */
      if(lead)P.yaw=lead.yaw;else if(shot16){P.yaw=shot16.yaw;P.pitch=shot16.pitch}
      else{P.yaw-=right*real*2.5;P.pitch=clamp(P.pitch-(dz(ax[3]||0)+(finger?clamp(finger.dy/120,-1,1):0))*real*1.8,-1.38,1.14)}
      // The route drives the compass and actors only. Never steer the player
      // back to a cell centre, even at slow walking or crouching speeds.
      const ahead=Math.min(end,progress+3);
      let best=Infinity,cell=progress;
      for(let i=Math.max(0,progress-2);i<=ahead;i++){
        const q=route[i],d=dist(P,q)+.65*Math.max(0,Math.abs(q.y-P.y)-1);
        // A lookout can be a dead end. The return leg can share the exact
        // same cell as the approach. Break ties forward so the compass and
        // story cues can leave the bend without moving the player.
        if(d<=best){best=d;cell=i}
      }
      progress=cell;
      furthest=Math.max(furthest,progress);
      // Distance travelled, not progress along a particular route. Walking
      // across a bend or away from it must not trigger a recovery prompt.
      if(inp.mz<=.3||trail?.freeze||trail?.busy||Math.hypot(P.x-STEP.ax,P.z-STEP.az)>.6){
        STEP.ax=P.x;STEP.az=P.z;stuck=0;
      }else stuck+=dt;
      inp.jump=!trail?.noJump&&(!!b[0]||held.has('Space'));   // noJump: lying in the sand (055zzzzz)
      // A gentle stick walks the long road. A full throw still runs.
      if(!gait&&(stop==='weaver'||stop==='ridge')&&!P.sprint&&!CB.crouch){
        inp.mz*=.59;inp.mx*=.59;
      }
      if(trail?.pace<1){inp.mx*=trail.pace;inp.mz*=trail.pace;P.sprint=false}
      if(trail?.freeze){P.vx=P.vz=0;P.sprint=false;inp.jump=false}
      else for(let left=trail?.run16?dt*1.55:dt;left>0;left-=1/60)gait?HH.gait16.step(Math.min(left,1/60)):updatePlayer(Math.min(left,1/60));
      // Doors: her chapter has its own loop, so nobody pushed them for her and a shut one was a wall. The same push and swing as in the rest of the game (027, 040).
      if(!trail?.freeze)try{doorAssist107(dt)}catch(_){}
      try{door119Tick(Math.min(dt,.1))}catch(_){}
      // If forward movement cannot clear a procedural obstruction, offer a local step
      // past it. Never advance the objective, skip a cutscene, or snap the player unasked.
      const recover=!trail?.wood&&(b[3]||held.has('KeyE'));
      if(stuck>2.5&&recover&&!recoveryHeld&&(trail?.free||progress===end||dist(P,route[progress])>2)){
        // Off the route, one short step where she faces: ahead, the diagonals, then the sides. Never over water or a drop.
        for(const turn of STEP_TURNS){
          const a=P.yaw+turn,r=Math.abs(turn)>1?1.2:1.6,x=Math.floor(P.x-Math.sin(a)*r),z=Math.floor(P.z-Math.cos(a)*r);
          const y=groundY(x,z)+1;
          if(Math.abs(y-P.y)<=1.05&&standOK(x,y,z)&&!waterAt(x+.5,y,z+.5)&&!coll(x+.5,y+.05,z+.5,P.hw,P.h)){
            STEP.x=x+.5;STEP.y=y+.02;STEP.z=z+.5;place(STEP);stuck=0;break;
          }
        }
      }else if(stuck>2.5&&recover&&!recoveryHeld){
        for(let j=Math.min(furthest+4,end);j>progress;j--){
          const q=route[j];
          if(dist(P,q)<5&&!coll(q.x,q.y+.05,q.z,P.hw,P.h)){
            progress=j;place(q);break;
          }
        }
      }
      recoveryHeld=recover;
      if(trail){
        const early=trail.tick?.(dt,P,trail,route,progress,b,held,ax);
        if(early!==undefined){const leg=trail;trail=null;restore();mode='halt';leg.done(early);return}
        const d=dist(P,route[end]),danger=stop==='ridge'&&d<14;
        if(danger){
          const loud=!CB.crouch||Math.hypot(P.vx,P.vz)>2.7;
          trail.exposure=clamp(trail.exposure+dt*(loud?1:-.55),0,1.45);
          trail.hint=loud?'Ivo signals down · B / C crouch · ease the stick':'Stay below the skyline · approach Ivo quietly';
        }
        guide(trail.free?route[end]:route[Math.min(progress+5,end)]);draw();guideTick837();
        trail.near=Math.min(trail.near,d);   // pass: she has come this near and is walking on past it: that is there, too
        if(trail.exposure>=1.45||((d<(trail.reach||1.95)||trail.near<trail.pass&&d>trail.near+.4)&&Math.abs(P.y-route[end].y)<2.2&&!trail.hold?.())){
          const leg=trail;trail=null;restore();mode='halt';leg.done(leg.exposure>=1.45);
        }
        return;
      }
      const visible=dist(P,runner)<15&&lawLOS(P.x,P.y+1.45,P.z,runner.x,runner.y+1.18,runner.z);
      lastVis=visible;
      // While she waits for Lisuna, losing sight of her counts half as fast.
      // 22 Dec fix: losing her takes time. Before, 17 m lost her at once, and her own drift past
      // the 13 m stop could carry her there while Lisuna was following (lost in 0.2 s out of sight).
      // Now in view and near (or Lisuna coming toward her) keeps her. Out of sight she stops and steps
      // back into view (below). Left waiting in view with Lisuna not coming, after ~6 s she gives up and
      // runs on; she is lost only once she is out of sight, so she never vanishes in front of Lisuna.
      const gap16=dist(P,runner),closing16=(P.vx*(runner.x-P.x)+P.vz*(runner.z-P.z))/Math.max(.1,gap16)>1.2;
      if(!lost&&visible)Object.assign(seen,runner);
      if(runner.gaveUp&&visible&&gap16<10)runner.gaveUp=false;
      if(!lost&&visible&&(gap16<13||closing16)&&!runner.gaveUp)blind=0;else blind+=dt*(runner.wait?gap16<7?0:.5:1);   // waiting this near she is not lost, even behind a trunk
      if(!lost&&!runner.done&&blind>3&&visible)runner.gaveUp=true;
      if(!lost&&((blind>3&&!visible)||gap16>26)&&!HH.shots16?.shows(runner))lost=true;   // never while a film shot still shows her (055zzzzzz4)
      const limit=Math.max(6,end-6);
      if(runner.i>limit)runner.done=true;
      if(!lost&&!runner.done){
        // Rubber band (Jessie, 21 Dec): Lisuna can never catch Aulinai on the way.
        // She keeps about 9 m ahead: close in and she pulls away faster than
        // Lisuna can run, fall back and she slows, then stops and looks back for her.
        const gap=dist(P,runner);
        // She stops past 13 m and only moves on once Lisuna is inside 10 m, so she never flickers at the edge.
        let want=runner.gaveUp?6.2:gap>(runner.wait?10:13)?0:clamp(4.6+(9-gap)*.7,2.4,8.2);
        // Hidden by a bend or a trunk, she stops and looks back for Lisuna; comeBack steps her into view.
        if(!runner.gaveUp&&!visible&&blind>.6)want=0;
        // Lisuna runs close to 9 m/s now, faster than the 8.2 above, so she used to gain on her until 3.5 m and got within 2 (28 Dec, tests/aulinai-ravine.cjs).
        // From 8 m Aulinai runs as fast as she does, and faster the nearer she comes: enough in hand for a corner Lisuna cuts. Also where a trunk hides them from each other for a moment.
        const v16=Math.hypot(P.vx,P.vz);if(gap<8&&v16>1)want=Math.max(want,v16+(7-gap)*.9);
        if(gap<3.5)want=Math.max(want,v16+1.5);
        // When she chooses to stop she stops within about a metre, not drifting on away from Lisuna.
        runner.v+=(want-runner.v)*Math.min(1,dt*(want>runner.v?6:want===0?7:2.2));
        runner.mvf=runner.v>.3?1:0;
        if(runner.mvf){
          runner.anim+=dt*12*Math.min(1.6,runner.v/4.6);
          // The whole way of this picture, over as many steps as it covers. It was one step a picture at most, so with few pictures a second (a slow phone) she could not get away from Lisuna.
          for(let left=dt*runner.v;left>1e-4&&runner.i<=limit;){
            const goal=eased16(runner.i),d=dist(runner,goal),k=Math.min(1,left/Math.max(.001,d));
            if(d>.02)runner.yaw=yaw(runner,goal);
            runner.x+=(goal.x-runner.x)*k;runner.y+=(goal.y-runner.y)*k;runner.z+=(goal.z-runner.z)*k;
            if(k<1)break;left-=d;runner.i++;
          }
        }else comeBack(dt,visible);
        runner.wait=want===0;
      }else if(!lost){
        // At the end of her path she has chosen to stop: she waits for Lisuna, and comes back into view if she must.
        // If Lisuna stops short (a ledge, a step), after 2.5 s she walks the last steps to her.
        runner.idle=Math.hypot(P.vx,P.vz)<.6||stuck>1?(runner.idle||0)+dt:0;
        runner.v=0;runner.wait=true;runner.mvf=0;comeBack(dt,visible&&runner.idle<2.5);
      }else{runner.mvf=0;runner.v=0;runner.wait=false}
      if(lost&&dist(P,seen)<3)seen.reached=true;
      if(lost&&seen.reached){guide(seen);NAV69.target=act.marker=null}
      else guide(lost?seen:visible?runner:route[Math.min(progress+3,end)]);
      draw();guideTick837();
      if((lost&&dist(P,beach)<5)||(!lost&&runner.done&&dist(P,runner)<3.1)){
        restore();mode=lost?'coast':'friend';runner.yaw=yaw(runner,P);
        const cb=control;control=null;cb(lost);
      }
    }
    function close(){
      HH.sistersWood?.cancel();HH.lisunaVoice?.stop();
      document.body.classList.remove("lisuna16");mix.close();restore();live=null;CB.crouch=save.crouch;Object.assign(P,save.player);S.camera63=save.camera;S.cinema117=save.cinema;
      NAV69.target=save.nav;setHud(true);root.style.background='black';
    }
    // Feet stay planted while the live exchange owns the camera. Drag and right stick
    // pan inside each shot. Cuts preserve the player's offset, then settle if released.
    function observeScene(v){
      observer=v;controls(!!v);wrap.hidden=false;
    }
    function observeInput(g,dt){
      const v=observer;
      const x=dz(g?.axes[2]||0)+(held.has('ArrowRight')?1:0)-(held.has('ArrowLeft')?1:0)+(drag?drag.dx/100:0);
      const y=dz(g?.axes[3]||0)+(held.has('ArrowDown')?1:0)-(held.has('ArrowUp')?1:0)+(drag?drag.dy/100:0);
      const lean=dz(g?.axes[0]||0)+(held.has('KeyD')?1:0)-(held.has('KeyA')?1:0);
      if(!v.headOnly)v.lean+=(clamp(lean||v.touchLean||0,-1,1)-v.lean)*Math.min(1,dt*7);
      v.idle=x||y?0:v.idle+dt;
      const settle=!v.seated&&v.idle>1.4&&!S.reduce?Math.exp(-dt*1.6):1;
      v.pan=clamp((v.pan-x*dt*1.5)*settle,v.seated?-2.35:-.98,v.seated?2.35:.98);
      v.pitch=clamp((v.pitch-y*dt)*settle,v.seated?-1.1:-.42,v.seated?.96:.54);
    }
    function watch(){
      gaze=look=tilt=0;controls(true);wrap.hidden=false;
    }
    function lookAround(g,dt,t){
      gaze=t;
      look=clamp(look-dt*(dz(g?.axes[2]||0)+(drag?drag.dx/100:0)+(held.has('ArrowRight')?1:0)-(held.has('ArrowLeft')?1:0)),-.65,.65);
      tilt=clamp(tilt-dt*(dz(g?.axes[3]||0)+(drag?drag.dy/100:0)),-.28,.52);
    }
    if(window.__HH_TEST)act.trace=()=>({blind,vis:lastVis,length:route.length,tod:trail?.tod,reveal:reveal?.t,runner:[runner.x,runner.y,runner.z],lead:{v:runner.v,i:runner.i,limit:Math.max(6,end-6),gap:dist(P,runner),lost,done:!!runner.done,wait:!!runner.wait},observer:observer&&{...observer},seed:SEED,stop,progress,furthest,stuck,near:route.slice(progress,progress+4),
      halt:{k:HALT.k,room:+HALT.room.toFixed(2),side:[+HALT.sx.toFixed(2),+HALT.sz.toFixed(2)],camera:act.camera&&[+act.camera.x.toFixed(1),+act.camera.y.toFixed(1),+act.camera.z.toFixed(1)]}});
    // One spoken line of a page: whose mouth moves, and for how long.
    function speak(who,sec){speaker=who;speech=beat+sec}
    return act.api={speak,mix,founder:save.dna,ravine:points,homeward,observeScene,observeInput,scene,chase,follow,close,watch,travel,travelTo,canWalkHome,checkpoint,
      // The pause menu's Skip checkpoint (055zzzzx, STORY16): the walk she is on ends the way an unseen arrival does, at
      // its end, so the leg's own arrival code runs and its scene and choices stay the player's. STORY16 offers it only
      // on the legs where arrival is the leg's ending (a free stretch ends in its own meeting); never the chase.
      get leg(){return trail?{id:stop,free:!!trail.free,goal:trail.goal||''}:null},
      skipLeg(){if(!trail||mode==='halt')return false;const q=route[end],b=route[end-1];
        if(q)place(q);
        // Asha and Ivo stand on the last point: she stops in front of them, as she does when she walks there.
        if(q&&b&&(stop==='weaver'||stop==='ridge')){const d=dist(b,q)||1,x=q.x+(b.x-q.x)/d*1.6,z=q.z+(b.z-q.z)/d*1.6;P.x=x;P.z=z;P.y=c117Gy(x,z)+.05;P.yaw=yaw(P,q)}
        const leg=trail;trail=null;restore();mode='halt';leg.done(false);return true},
      behind,setStage(fn,t,halt=false){custom=fn;todFix=t??null;if(halt)mode='halt'},
      place(q,face){place(q);if(face)P.yaw=yaw(P,face)},ahead:ahead16,
      get site(){return {start,beach,ridge:ridge.at(-1),land:shore.land,aulinai:site===shore.aulinai?site:null,sea}},setLamp(on){lamp=on},key:keysDown,observing:()=>Math.abs(look)<.28&&Math.abs(tilt)<.23,look:lookAround,releaseLook:()=>controls(false),resetSea(){seaTime=gaze=0;CB.crouch=false},paint(){delta();draw()},get mode(){return mode}};
  }
  // The walk she is on, and the pause menu's skip, from outside the act too (tests and other modules).
  return {begin,meeting:meeting16,meetingSteps:meetingSteps16,trace:()=>live?.trace?.(),get active(){return !!live},get marker(){return live?.marker},
    get leg(){return live?.api?.leg||null},skipLeg:()=>!!live?.api&&live.api.skipLeg()};
})();
