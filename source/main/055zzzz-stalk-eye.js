/* Lisuna's stalking eye (HH.stalkEye16): Eagle Eye for her island act.
   What: L3 + R3 (V) anywhere in her open days opens the eye for a few seconds. The world goes muted; prints show on the
   ground, red for enemies (the Castilians, the Pale, any stranger), white for her people and anyone neutral, and white
   for animals (the guaniles, Oren's herd, the lizards) until her killing turns wanton: kills left where they fell, a
   lame goat lost, kills past what her hearth can eat blend them toward red; it fades over two days if she only kills what they eat. Anything she can actually see (in range, on screen, not behind ground or a trunk) is
   outlined in the same colours. It costs her focus (p.focus, the same 0-100 the cliff watch spends); each use without a
   rest costs a tenth more; standing still rests it and sleep fills it (055zzzp). Practice levels it: spotting things
   and finding what she followed lengthen how far and how long she sees.
   Why: Jessie, 21 Dec: "for stalking or eagle eye I want her to be able to see the footprints of animals or enemies in
   red, family or neutral npcs in white, and if she sees them they'll also be outlined in those colors". Her fuel was to
   be a stimulant berry "if it works; if it doesn't, don't use it": it doesn't (docs/plans/STALKING-EYE-SOURCES.md).
   Jessie, voice call 21 Dec: "most animals should be outlined in white for now", her connection with nature; killing
   them "like crazy" changes it. Her own people turn red if she kills them: later chapters, not built (nothing to read).
   Research: docs/plans/STALKING-EYE-SOURCES.md
     [S] vigilance falls with lost sleep and recovers with sleep and short rests; the berry candidate (Ephedra fragilis)
         has no measured stimulant in its fruit and no recorded island use, so it is not used.
     [S] tracking is learned by practice and from experienced trackers (the elder lessons are a later step).
     [G] costs, durations, ranges, the 10% chain, the rest rate, the colours' exact values.
   Shown in: gameplay (who is where, which way they went), look (muted world, vignette, prints, outlines), her thoughts
   when it opens and when she is too tired; sound: a low breath in when it opens.
   Frame rules: prints live in one Float32Array ring; tracked people in a fixed slot table; one projection scratch; the
   overlay is one 2D canvas above #gl (the muted filter would wash out colour drawn in WebGL), drawn right after render()
   and cleared only while the eye is open or was open last frame; the stage's cast is read after render() too; line-of-sight is checked four times a second per target, not every frame.
   Saves: prep16.eye16 = {xp, lvl, chain, wild} (optional; wild marks the thought as said). Owner claudeA. */
HH.stalkEye16=(()=>{
  const LV=[{xp:0,range:30,dur:14},{xp:40,range:38,dur:17},{xp:110,range:46,dur:20}];   // real seconds; the world goes at half speed meanwhile (055zzzzzzzg)
  const COST=12,N=480,F=7;                          // prints: x y z t kind yaw side
  const PR=new Float32Array(N*F);let head=0,count=0;
  const KEI=new Set(['Willa Reed','Ivo Reed','Toma Fen','Nessa Clay','Lina Fen','Amara Vale','Soren Moss','Dara Wren','Oren Clay',
    'Mira Vale','Tobin Moss','Asha Wren','Kellan Fen','Bram Vale','Linnet']);
  // People on stage: read from C117.cast, the list of bodies the cinema drew last frame, counted per drawn frame (rf) so a slow paint is not "gone" (every caller pushes to it,
  // some without going through c117Cast), into a fixed table, reused.
  const SLOTS=[];for(let i=0;i<24;i++)SLOTS.push({name:'',x:0,y:0,z:0,yaw:0,seen:-1e9,lx:NaN,lz:NaN,side:0,vis:false,visT:0,red:false});
  let rf=0,on=false,t=0,openT=0,clock=0,canvas=null,ctx2=null,vig=null,cur=null,dpr=1,wasOn=false;
  const SC=new Float32Array(3),SD=new Float32Array(3),N16={prints:0,caps:0,miss:0,casts:0,kept:0,last:'',ents:[0,0,0]};
  function proj(x,y,z,o){
    const m=mVP,w=m[3]*x+m[7]*y+m[11]*z+m[15];if(w<=.1)return false;
    o[0]=((m[0]*x+m[4]*y+m[8]*z+m[12])/w*.5+.5)*innerWidth*dpr;o[1]=(.5-(m[1]*x+m[5]*y+m[9]*z+m[13])/w*.5)*innerHeight*dpr;o[2]=w;
    return true;
  }
  function people(){
    const list=typeof C117!=='undefined'&&C117.cast;if(!list)return;rf++;
    for(let i=0;i<list.length;i++){
      const a=list[i],who=a.who;N16.casts++;
      if(!who||who==='Lisuna'||who==='player'||a.hidden||!(a.x===a.x))continue;
      N16.kept++;N16.last=who;
      let s=null,free=null;
      for(const q of SLOTS){if(q.name===who){s=q;break}if(!free&&q.seen<rf-120)free=q}
      if(!s&&free){s=free;s.name=who;s.lx=s.lz=NaN;s.vis=false;s.visT=0;s.red=!KEI.has(who)&&!a.kin16||!!HH.unravel16?.kinRed()}   // [G] her people turn red once she kills one of them (all at once: open question for Jessie)
      if(s){s.x=a.x;s.y=a.y;s.z=a.z;s.yaw=a.yaw||0;s.lie=!!a.corpse16;s.seen=rf}
    }
  }
  function print(x,y,z,kind,yaw,side){
    const o=head*F;PR[o]=x;PR[o+1]=y;PR[o+2]=z;PR[o+3]=clock;PR[o+4]=kind;PR[o+5]=yaw;PR[o+6]=side;
    head=(head+1)%N;if(count<N)count++;
  }
  // Animals leave prints from where they walked; people from the cast table. Every 0.4 s, if moved 0.7 m.
  let recT=0;
  function record(dt){
    clock+=dt;
    if((recT+=dt)<.4)return;recT=0;
    for(const s of SLOTS){
      if(s.seen<rf-30||!s.name)continue;
      if(s.lx!==s.lx||Math.hypot(s.x-s.lx,s.z-s.lz)>.7){
        if(s.lx===s.lx){const yaw=Math.atan2(-(s.x-s.lx),-(s.z-s.lz));print(s.x,c117Gy(s.x,s.z),s.z,s.red?0:1,yaw,s.side=1-s.side)}
        s.lx=s.x;s.lz=s.z;
      }
    }
    for(const e of ents){
      if(!e.lisuna16||e.dead||e.down72||e.hidden||e.kill16)continue;
      if(Math.hypot(e.x-P.x,e.z-P.z)>70)continue;
      if(e.plx16===undefined||Math.hypot(e.x-e.plx16,e.z-e.plz16)>.55){
        if(e.plx16!==undefined){const yaw=Math.atan2(-(e.x-e.plx16),-(e.z-e.plz16));print(e.x,c117Gy(e.x,e.z),e.z,2,yaw,e.pside16=1-(e.pside16||0))}
        e.plx16=e.x;e.plz16=e.z;
      }
    }
  }
  // Can she see it: on the ground's line and past the trunks (055zzzb's test).
  function sees(x,y,z){
    const ex=P.x,ey=P.y+1.6,ez=P.z;
    for(let u=.15;u<.95;u+=.16){const px=ex+(x-ex)*u,pz=ez+(z-ez)*u,py=ey+(y-ey)*u;if(c117Gy(px,pz)>py+.15)return false}
    try{if(typeof lisunaTrunkBetween==='function'&&lisunaTrunkBetween(ex,ez,x,z))return false}catch(_){}
    return true;
  }
  function ensure(){
    if(canvas)return;
    const st=document.createElement('style');
    st.textContent='body.stalk16 #gl{filter:saturate(.22) brightness(.78) contrast(1.12)}'+
      '#stalk16{position:fixed;inset:0;width:100%;height:100%;z-index:3;pointer-events:none}'+
      '#stalk16v{position:fixed;inset:0;z-index:2;pointer-events:none;opacity:0;transition:opacity .4s;background:radial-gradient(ellipse at center,#0000 45%,#0a0806c0 100%)}'+
      'body.stalk16 #stalk16v{opacity:1}@media (prefers-reduced-motion:reduce){#stalk16v{transition:none}}';
    document.head.appendChild(st);
    canvas=document.createElement('canvas');canvas.id='stalk16';document.body.appendChild(canvas);
    vig=document.createElement('div');vig.id='stalk16v';document.body.appendChild(vig);
    ctx2=canvas.getContext('2d');
  }
  function size(){
    dpr=Math.min(devicePixelRatio||1,1.5);
    const w=Math.round(innerWidth*dpr),h=Math.round(innerHeight*dpr);
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  }
  const RED='rgba(255,52,40,',WHITE='rgba(244,238,226,';
  // Animals: white (her tie to the living island), blending to red as her killing turns wanton. Eleven steps, built once.
  const TINT=[];for(let i=0;i<=10;i++){const u=i/10;TINT.push('rgba('+Math.round(244+(255-244)*u)+','+Math.round(238+(52-238)*u)+','+Math.round(226+(40-226)*u)+',')}
  let wild=0,wildT=0,beast=TINT[0],curP=null;
  // A hollow glowing capsule between two ground points' projections (an outline that reads at any distance).
  function capsule(ax,ay,az,bx,by,bz,r,col){
    if(!proj(ax,ay,az,SC)||!proj(bx,by,bz,SD)){N16.miss++;return}
    N16.caps++;
    const px=r*innerHeight*dpr/Math.max(.5,(SC[2]+SD[2])*.5)*1.1;
    const c=ctx2;c.lineCap='round';
    c.globalCompositeOperation='source-over';
    c.strokeStyle=col+'.22)';c.lineWidth=px*2+10*dpr;c.beginPath();c.moveTo(SC[0],SC[1]);c.lineTo(SD[0],SD[1]);c.stroke();
    c.strokeStyle=col+'.95)';c.lineWidth=px*2+4*dpr;c.stroke();
    c.globalCompositeOperation='destination-out';c.strokeStyle='#000';c.lineWidth=px*2;c.stroke();
    c.globalCompositeOperation='source-over';
  }
  // Somebody lying on the ground: head, trunk, two legs and an arm flung out, one outline round all of them.
  // Along the body (hips to head), across it, the same for the other end, half the thickness.
  const LIE=[.70,0,.74,0,.10,.44,0,-.02,0,.155,-.02,.07,-.82,.17,.075,-.02,-.07,-.80,-.10,.075,.42,.14,.52,.60,.05,.40,-.15,-.08,-.24,.05];
  function lying(s,col){
    const X=Math.sin(s.yaw),Z=Math.cos(s.yaw),c=ctx2,y=s.y+.14;c.lineCap='round';
    for(let pass=0;pass<3;pass++){
      c.globalCompositeOperation=pass<2?'source-over':'destination-out';c.strokeStyle=pass===0?col+'.10)':pass===1?col+'.95)':'#000';
      for(let i=0;i<LIE.length;i+=5){
        const a=LIE[i],b=LIE[i+1],e=LIE[i+2],f=LIE[i+3];
        if(!proj(s.x+X*a-Z*b,y,s.z+Z*a+X*b,SC)||!proj(s.x+X*e-Z*f,y,s.z+Z*e+X*f,SD))continue;
        const w=Math.max(1.2*dpr,LIE[i+4]*innerHeight*dpr/Math.max(.5,(SC[2]+SD[2])*.5)*1.1)*2;
        c.lineWidth=w+(pass===0?9*dpr:pass===1?3*dpr:0);c.beginPath();c.moveTo(SC[0],SC[1]);c.lineTo(SD[0]+.01,SD[1]);c.stroke();
      }
    }
    c.globalCompositeOperation='source-over';N16.caps++;
  }
  // Right after each render: the cast list and mVP are the ones of the picture just drawn, so the outlines sit on the
  // bodies with no frame of lag. (The open day's tick runs inside the stage, before this frame's cast is pushed.)
  {const r0=render;render=function(){const r=r0.apply(this,arguments);if(cur){try{people();if(on||wasOn)draw()}catch(_){}}return r}}
  function draw(){
    if(!canvas)return;
    if(on&&!document.body.classList.contains('lisuna16')){on=false;document.body.classList.remove('stalk16')}
    if(!on){if(wasOn){ctx2.clearRect(0,0,canvas.width,canvas.height);wasOn=false}return}
    wasOn=true;size();
    const c=ctx2,L=LV[cur?.lvl||0],R=L.range;
    c.clearRect(0,0,canvas.width,canvas.height);
    // Prints: two feet, staggered, fading over 90 s.
    for(let i=0;i<count;i++){
      const o=i*F,age=clock-PR[o+3];if(age>90)continue;
      const x=PR[o],y=PR[o+1],z=PR[o+2];
      if(Math.abs(x-P.x)>R||Math.abs(z-P.z)>R)continue;
      const yaw=PR[o+5],side=PR[o+6]?1:-1,kind=PR[o+4],s=kind===2?.06:.08;
      const fx=x+Math.cos(yaw)*.09*side,fz=z-Math.sin(yaw)*.09*side;
      if(!proj(fx,y+.03,fz,SC)||!proj(fx-Math.sin(yaw)*s*1.6,y+.03,fz-Math.cos(yaw)*s*1.6,SD))continue;
      const a=Math.max(.15,1-age/90),dx=SD[0]-SC[0],dy=SD[1]-SC[1],len=Math.hypot(dx,dy);
      if(len<.6)continue;
      c.fillStyle=(kind===1?WHITE:kind===2?beast:RED)+(a*.85).toFixed(2)+')';
      c.beginPath();c.ellipse(SC[0],SC[1],len,Math.max(1.2,len*.5),Math.atan2(dy,dx),0,6.2832);c.fill();N16.prints++;
    }
    // Outlines on what she can see.
    for(const s of SLOTS){
      if(s.seen<rf-3||!s.name)continue;
      const d=Math.hypot(s.x-P.x,s.z-P.z);if(d>R)continue;
      if((s.visT-=1/60)<=0){s.visT=.25;s.vis=sees(s.x,s.y+(s.lie?.32:1.2),s.z)}
      if(s.vis){if(s.lie)lying(s,s.red?RED:WHITE);else capsule(s.x,s.y+.35,s.z,s.x,s.y+1.45,s.z,.3,s.red?RED:WHITE);seen(s.name,d)}   // somebody lying dead is outlined lying
    }
    for(const e of ents){
      if(!e.lisuna16||e.dead||e.hidden||e.kill16)continue;N16.ents[0]++;
      const d=Math.hypot(e.x-P.x,e.z-P.z);if(d>R)continue;N16.ents[1]++;
      if((e.visT16=(e.visT16||0)-1/60)<=0){e.visT16=.25;e.vis16=sees(e.x,e.y+.4,e.z)}
      if(!e.vis16)continue;N16.ents[2]++;
      const lz=e.type==='lizard72',L2=(lz?.22:.36)*(e.sz111||1),h=(lz?.06:.42)*(e.sz111||1),fx=-Math.sin(e.yaw||0),fz=-Math.cos(e.yaw||0);
      capsule(e.x-fx*L2,e.y+h,e.z-fz*L2,e.x+fx*L2,e.y+h,e.z+fz*L2,(lz?.07:.26)*(e.sz111||1),beast);
      seen(e,d);
    }
    // What other modules know about the ground (the signs down to the beach, 055zzzzzzz2): drawn with the same hand.
    if(MORE.length){const w=performance.now()/1000;TOOL.c=c;TOOL.R=R;TOOL.dpr=dpr;TOOL.dt=Math.min(.2,w-(TOOL.at||w));TOOL.at=w;TOOL.open=openT;for(const f of MORE)f(TOOL)}
  }
  const MORE=[],TOOL={c:null,R:0,dpr:1,dt:0,at:0,open:0,proj,capsule,sees,SC,SD,WHITE,RED};
  // Practice: the first sight of each thing in an opening earns a little.
  const spotted=new Set();
  function seen(k,d){if(spotted.has(k)||!cur)return;spotted.add(k);gain(d>20?3:2)}
  function gain(n){
    const E=cur;if(!E)return;E.xp+=n;
    while(E.lvl<LV.length-1&&E.xp>=LV[E.lvl+1].xp){E.lvl++;cur.say='My eyes are learning the ground. I see further now.'}
  }
  function breath(){
    try{
      if(typeof AC==='undefined'||!AC||S.sfx===false)return;
      const n=AC.createBufferSource(),b=AC.createBuffer(1,AC.sampleRate*.9|0,AC.sampleRate),d=b.getChannelData(0);
      for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.sin(Math.PI*i/d.length)*.5;
      const f=AC.createBiquadFilter(),g=AC.createGain();f.type='bandpass';f.frequency.value=700;f.Q.value=.7;g.gain.value=.12;
      n.buffer=b;n.connect(f);f.connect(g);g.connect(typeof master!=='undefined'&&master||AC.destination);n.start();
    }catch(_){}
  }
  // How wanton her killing has been, 0..1: one rule with the unravelling (055zzzzc HH.unravel16.wild): kills left, lost,
  // sold, or past what her hearth can eat (Jessie, 21 Dec), each fading over two days.
  const wanton=p=>HH.unravel16?.wild(p)||0;
  function tint(p){wild=wanton(p);beast=TINT[Math.round(wild*10)]}
  // One open day.
  function start(p){
    const E=p.eye16??={xp:0,lvl:0,chain:0};E.xp??=0;E.lvl??=0;E.chain??=0;
    cur=E;curP=p;ensure();
    let prev=false,still=0,line='',lineT=0;
    function close(){on=false;document.body.classList.remove('stalk16')}
    function tick(dt,leg,b,held,busy){
      record(dt);
      if(lineT>0)lineT-=dt;
      if(on&&(wildT-=dt)<=0){wildT=1;tint(p)}
      const press=(!!b[10]&&!!b[11])||held.has('KeyV'),edge=press&&!prev;prev=press;
      // Rest: standing still brings focus back slowly, and an hour of it resets the chain.
      const sp=Math.hypot(P.vx||0,P.vz||0),min=dt*24/(S.dayLen||45);
      if(sp<.2&&!on){still+=min;if(still>3){p.focus=Math.min(100,(p.focus??100)+min*10/60);if(still>60){E.chain=0}}}else still=0;
      if(p.flags?.rested){E.chain=0;p.flags.rested=false}
      if(on){
        const real=dt/(HH.oneEye16?.herSlow||1);t-=real;openT+=real;if(t<=0||busy)close();
      }else if(edge&&!busy&&p.route!=='watch'){
        const cost=Math.round(COST*(1+.1*E.chain));
        if((p.focus??100)<cost){line='My eyes won’t hold anything. I need to rest, or sleep.';lineT=4}
        else{
          p.focus=(p.focus??100)-cost;E.chain++;on=true;t=LV[E.lvl].dur;openT=0;spotted.clear();
          document.body.classList.add('stalk16');if(HH.eyeSound16)HH.eyeSound16.breath('her');else breath();N16.prints=N16.caps=N16.miss=N16.casts=N16.kept=0;N16.ents=[0,0,0];
          tint(p);wildT=1;
          line=wild>=.5&&!E.wild?'The goats burn in my eyes now, like the strangers do. I didn’t use to see them like this.':
            E.lvl?'I slow my breath. The ground tells me who walked on it.':'I slow my breath, the way Oren does before he looks for a lost goat. Everything that moves leaves a mark.';lineT=wild>=.5&&!E.wild?6:4;
          if(wild>=.5)E.wild=1;else if(wild<.2)E.wild=0;
        }
      }
      if(E.say){line=E.say;lineT=5;E.say=''}
    }
    // After the day's other work has written the hint: her thought, unless Y has something to do.
    function after(leg){if(lineT>0&&!(typeof leg.hint==='string'&&leg.hint.startsWith('Y / E')))leg.hint=line}
    return {tick,after,close,get open(){return on},trace:()=>({on,t:+t.toFixed(2),focus:Math.round(p.focus??100),xp:E.xp,lvl:E.lvl,chain:E.chain,prints:count,wild:+wanton(p).toFixed(2),beast,
      slots:SLOTS.filter(s=>s.name&&s.seen>rf-90).map(s=>[s.name,s.red?'red':'white',s.vis])})};
  }
  // Why each animal in range is or isn't seen (tests and the dev console).
  function why(){const R=LV[cur?.lvl||0].range,out=[];
    for(const e of ents){if(!e.lisuna16||e.dead||e.hidden||e.kill16)continue;const d=Math.hypot(e.x-P.x,e.z-P.z);if(d>R)continue;
      const ex=P.x,ey=P.y+1.6,ez=P.z,y=e.y+.4;let worst=-9;
      for(let u=.15;u<.95;u+=.16){const px=ex+(e.x-ex)*u,pz=ez+(e.z-ez)*u,py=ey+(y-ey)*u;worst=Math.max(worst,c117Gy(px,pz)-py)}
      let trunk=false;try{trunk=!!lisunaTrunkBetween(ex,ez,e.x,e.z)}catch(_){}
      out.push({k:e.kind16||e.type,d:+d.toFixed(1),dy:+(e.y-c117Gy(e.x,e.z)).toFixed(2),ground:+worst.toFixed(2),trunk})}
    return out}
  return {start,why,more:MORE,who:SLOTS,frame:()=>rf,get open(){return on},shut:()=>{on=false;try{document.body.classList.remove('stalk16')}catch(_){}},think:s=>{if(cur)cur.say=s},stop:()=>{on=false;cur=null;curP=null;try{document.body.classList.remove('stalk16')}catch(_){}},trace:()=>cur&&{xp:cur.xp,lvl:cur.lvl,chain:cur.chain,on,prints:count,wild:+(curP?wanton(curP):0).toFixed(2),beast,drawn:{...N16},
    canvas:canvas&&[canvas.width,canvas.height,getComputedStyle(canvas).zIndex],
    slots:SLOTS.filter(s=>s.name&&s.seen>rf-90).map(s=>[s.name,s.red?'red':'white',s.vis,+Math.hypot(s.x-P.x,s.z-P.z).toFixed(1)])}};
})();
