/* =====================================================================================================================
   055zzzzq STEPS16 (HH.twoSteps16): Two Steps Out. The night the Moss family comes for the sisters. The player is Lisuna.
   Script, approved by Jessie on 22 Dec 2026: docs/scripts/lisuna/later/two-steps-out (cues H01 to H18 here; H19 to H22,
   the days after, in 055zzzzt).
   What: on the route where the player owns Hesa and Tavi, B on the "who wakes" question (055zzzzo) on the night the
   family tries wakes Lisuna in the dark. She lifts the bar and brings them along the shore at low water. Hesa's foot goes
   between two stones. Everything the player tries does something and none of it is enough. The sea rises. A lantern comes
   down the goat steps. Tavi will not leave. Lisuna can hit her and carry her home, or walk away. Then an old man with two
   bowls asks where the other one is.
   Rules of the script that the code must keep:
     - Hesa dies whatever the player does. Nothing here may suggest that another order or another second would save her.
     - The attempts have no bar filling, no near miss, no hope in the music. There is no score at all.
     - The choice is not a menu. One action is on a button. The other is walking.
     - Nobody's death is shown.
   Place: the goat cliffs, chosen once from the island's own ground (locate): a tidal shelf under cliffs, a way down to it
   from above, and the way home on the other side of the stone. Saved in CAMP70.goatCliffs16, so it is the same rock ever
   after. Sea: the real tide (055j) sped up for this one night, through tideSurf1125, so wading, drawing and sound agree.
   Research: tides and range [S] 055j; a foot caught between rocks and the sea about an hour away [S], Aberaeron report,
   search summary; waking dizzy and sick after a blow [S], NHS pages, search summary; waking inside a minute [G]. The
   scene's sea rises faster than a real one [G]. The song is the call from the sisters' own score (source/soundtrack/
   hearth-sisters.js), sung by a synthesised voice until it is recorded. Hesa's writing is reviewed by Jessie.
   Frame rules: one leg of the act's own walk (055zzzb) carries the whole night; positions live in fixed objects; the
   shore's stones, the store and the pole are meshes built once; two men and a lantern are drawn only when they can be seen.
   ===================================================================================================================== */
HH.twoSteps16=(()=>{
  const LEGS=new Set(['bar16','stone16','choice16','carry16','left16','home16']);
  const {sin,cos,PI,min,max,abs,hypot,floor}=Math,unit=x=>clamp(x,0,1),ease=x=>{x=unit(x);return x*x*(3-2*x)};
  const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z),yaw=(a,b)=>c117Yaw(b.x-a.x,b.z-a.z);
  const SUNK=.34;   // how far down between the stones her foot is
  const STATS={located:0,ms:0,err:'',beat:'',lines:0};
  let live=null;
  // ---------- who and when ----------
  const two=()=>{try{return HH.two1125}catch(_){return null}};
  function sisters(){
    const A=two()?.find?.()||[],by={};
    for(const e of A)if(e&&!e.dead){const w=two().women.find(w=>e.v?.name===w.own||e.v?.name===w.imposed);if(w)by[w.key]=e}
    return by;
  }
  function held(){const s=sisters();return !!(s.hesa&&s.tavi&&two().isHeld(s.hesa)&&two().isHeld(s.tavi))}
  // The family's own clock (055l): two nights after their kinsman heard "They are mine". If that talk never happened, the
  // Valle has still seen where they sleep: the third night after Lisuna can be played. [G]
  function due(){
    try{
      if(!HH.stepsAfter16)return false;   // the days after (055zzzzt) must be there to receive it
      if(CAMP70.twoSteps16||!held())return false;
      const t=two().state(),open=CAMP70.wakes16?.open;
      if(!open||!(t.rescueAt?dayCount>=t.rescueAt:dayCount>=open+3))return false;
      return !!locate();
    }catch(err){STATS.err=String(err&&err.message||err);return false}
  }
  // ---------- the goat cliffs ----------
  const cell=i=>({x:i%SX+.5,z:floor(i/SX)%SZ+.5,y:floor(i/(SX*SZ))+.02});
  const deep={has:i=>groundY(i%SX,i/SX|0)<SEA-1};   // never off the shelf: past it she would be swimming
  function path(a,b,n=26000,no=deep){const ids=findPath(a.x|0,a.y|0,a.z|0,nearGoal(b.x|0,b.z|0,b.y|0,1),b.x|0,b.y|0,b.z|0,n,0,no);return ids?.length?ids.map(cell):null}
  // Out along the water. Over the hill only if there is no way round.
  function shoreWay(T,S,n){const top=max(SEA+2,floor(T.y));return path(T,S,n,{has:i=>{const g=groundY(i%SX,i/SX|0);return g<SEA-1||g>top}})||path(T,S,n)}
  const foot=(x,z)=>{x=floor(x);z=floor(z);if(x<4||z<4||x>=SX-4||z>=SZ-4)return null;const y=groundY(x,z)+1;return standOK(x,y,z)?{x:x+.5,y:y+.02,z:z+.5}:null};
  function shelfs(loose){
    const s=HH.shore18.state(),L=s.land,out=[];
    for(let z=max(8,floor(L.z)-88);z<min(SZ-8,L.z+88);z+=2)for(let x=max(8,floor(L.x)-88);x<min(SX-8,L.x+88);x+=2){
      if(groundY(x,z)!==SEA-1||!standOK(x,SEA,z)||!TIDE1125.tidal(x+.5,z+.5))continue;
      const d=hypot(x-L.x,z-L.z);if(d<18||d>88)continue;
      let shelf=0,wall=0,deep=0;
      for(let i=-12;i<=12;i+=2)for(let j=-12;j<=12;j+=2){const h=groundY(x+i,z+j),r=hypot(i,j);if(r<5&&h>=SEA-2&&h<=SEA)shelf++;if(h>=SEA+5)wall++;if(h<=SEA-2)deep++}
      if(shelf<9||(!loose&&(wall<14||deep<10)))continue;
      out.push({x:x+.5,y:SEA+.02,z:z+.5,s:shelf*.5+min(wall,60)*.18+min(deep,50)*.12-abs(d-48)*.05});
    }
    return out.sort((a,b)=>b.s-a.s);
  }
  // Level, dry ground for the store: five paces each way, or a little less.
  function flat(q,pass){let bad=0;for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){const g=groundY(floor(q.x)+i,floor(q.z)+j)+1.02;if(g<SEA+.9||abs(g-q.y)>.6)bad++}return bad<=[0,4,25][pass]}
  // The search is a few dozen path finds. It is done one at a time while the player lives their days (survey), long before
  // the night needs it; locate() finishes whatever is left.
  let search=null;
  function locate(){
    if(CAMP70.goatCliffs16)return CAMP70.goatCliffs16.none?null:CAMP70.goatCliffs16;
    search||=searching();while(!search.next().done);search=null;
    return CAMP70.goatCliffs16.none?null:CAMP70.goatCliffs16;
  }
  function* searching(){
    const t0=performance.now(),land=HH.shore18.state(),V=land.route.at(-1),starts=[];
    // The company's store stands just off the landing. Failing that ground, anywhere low within reach of the shelf.
    for(const pass of [0,1,2])for(const r of [9,14,20])for(let i=0;i<8&&starts.length<3;i++){const q=foot(land.land.x+sin(i*PI/4)*r,land.land.z+cos(i*PI/4)*r);if(q&&q.y>=SEA+1&&q.y<SEA+9&&flat(q,pass)&&starts.every(s=>dist(s,q)>9))starts.push(q)}
    let best=null,score=-Infinity;
    for(const loose of [false,true]){
      const picks=[];
      for(const c of shelfs(loose)){if(picks.some(p=>dist(p,c)<8))continue;picks.push(c);if(picks.length>=12)break}
      for(const S of picks){
        yield;const B=path(S,V,34000);if(!B||B.length<34)continue;
        // The way home: off the rock, then as far as the first turn inland.
        let e=min(B.length-1,64);for(let i=26;i<e;i++)if(B[i].y>SEA+3.5&&dist(B[i],S)>24){e=i;break}
        for(const T of starts){
          if(dist(T,S)<24||dist(T,B[e])<9)continue;
          yield;const A=shoreWay(T,S,20000);if(!A||A.length<30||A.length>150)continue;
          let over=0,shore=0,top=0;
          for(let i=0;i<A.length;i++){top=max(top,A[i].y);if(A[i].y<=SEA+1.1)shore++;if(i<A.length-3)for(let j=3;j<=e;j+=2)if(dist(A[i],B[j])<1.6){over++;break}}
          if(top>SEA+14||!loose&&shore<14)continue;
          const v=S.s+min(shore,64)*.34-over*1.3-max(0,A.length-96)*.12;
          if(v>score){score=v;best={v:1,stone:[S.x,SEA,S.z],start:[T.x,T.y,T.z],exit:[B[e].x,B[e].y,B[e].z],home:B.length,walk:A.length,shore,over}}
        }
      }
      if(best&&best.shore>=14)break;
    }
    STATS.ms=performance.now()-t0;STATS.located++;
    CAMP70.goatCliffs16=best||{none:1};
  }
  let surveyT=0;
  HH.on('tick:after',dt=>{
    if(!running||paused||inMenu||CAMP70?.goatCliffs16||(surveyT+=dt)<.7)return;surveyT=0;
    try{if(!CAMP70?.wakes16?.open||CAMP70.twoSteps16||HH.islandNight.active||!HH.shore18.state()?.route?.length)return;search||=searching();if(search.next().done)search=null}
    catch(err){STATS.err=String(err&&err.message||err);CAMP70.goatCliffs16={none:1}}
  },{id:'steps16/survey',owner:'claude1',order:180310});
  // Where the lantern first shows: a high place in sight of the stone, whose own way down can be seen from the stone for as
  // much of it as the island allows. She watches it come.
  function lookout(S,A){
    let best=null,score=-Infinity,tried=0;
    const eye=S.y+1.5,list=[],see=q=>lawLOS(S.x,eye,S.z,q.x,q.y+1.3,q.z);
    for(let r=13;r<=43;r+=5)for(let i=0;i<20;i++){
      const q=foot(S.x+sin(i*PI/10)*r,S.z+cos(i*PI/10)*r);
      if(q&&q.y>=SEA+4&&see(q))list.push({q,s:min(q.y-SEA,14)-abs(r-27)*.2});
    }
    list.sort((a,b)=>b.s-a.s);
    const used=[];
    for(const {q,s} of list){
      if(used.some(p=>dist(p,q)<7))continue;if(tried++>8)break;used.push(q);
      const w=path(q,S,12000);if(!w||w.length<16||w.length>90)continue;
      let seen=0,early=0;for(let i=0;i<w.length;i+=2)if(see(w[i])){seen++;if(i<w.length*.45)early++}
      const v=s+seen/w.length*34+early/w.length*44+min(w.length,40)*.1;
      if(v>score){score=v;best=[q,...w]}
    }
    return best||A;
  }
  // Nothing glows on this shore but the lantern. 007's sixteen fireflies are sent up out of sight while the night runs.
  { const old=drawAmbient;drawAmbient=function(){
    const F=live&&WX.fly;if(F)for(let o=0;o<64;o+=4){F[o]=camEx;F[o+1]=600;F[o+2]=camEz}
    return old.apply(this,arguments);
  } }
  // ---------- poses (poseBones:pose, 031). By hand until Jessie's clips arrive. ----------
  Object.assign(C117_POSE,{
    caught16(A,D,k,t){A.legs=[.2,-.34,-.1,-.12];A.P0[0]=D.legLen*.975;A.T1[0]=-.05-.05*sin(t*1.1);A.T1[2]=.05*sin(t*.8);A.la=.22;A.ra=.3;A.lf=.62;A.rf=.7;A.lz=.16;A.rz=-.16;A.H1[0]=-.1},
    palm16(A,D,k){C117_POSE.watch(A,D,k,0);A.ra=1.42*k;A.rf=.18;A.rz=-.06;A.H1[1]=-.3*k},
    hideFace16(A,D,k,t){C117_POSE.caught16(A,D,k,t);const e=ease(k);A.la=.22+.78*e;A.ra=.3+.7*e;A.lf=.62+.2*e;A.rf=.7+.12*e;A.lz=.16-.36*e;A.rz=-.16+.36*e;A.H1[0]=-.1-.12*e},
    held16(A,D,k,t){A.legs=[.2,-.4,-.1,-.3];A.T1[0]=.02;A.H1[0]=.18;A.la=A.ra=.5;A.lf=A.rf=1.25;A.lz=-.2;A.rz=.2},
    ears16(A,D,k){const e=ease(k);A.la=.1+1.32*e;A.ra=.1+1.32*e;A.lf=.3+.65*e;A.rf=.3+.65*e;A.lz=.04-.2*e;A.rz=-.04+.2*e},
    laughOut16(A,D,k,t){A.la=A.ra=.86;A.lf=A.rf=2.2;A.lz=-.3;A.rz=.3;A.T1[0]=-.22+.05*sin(t*15)*k;A.H1[0]=-.24+.04*sin(t*15)*k},
    armIn16(A,D,k,t){C117_POSE.kneel(A,D);A.P0[0]=D.legLen*.5;A.T1[0]=-1.02+.05*sin(t*2.3);A.T1[1]=.32;A.ra=1.5;A.rf=.12+.12*sin(t*2.3);A.rz=-.08;A.la=.72;A.lf=.6;A.lz=.3;A.H1[1]=.78;A.H1[0]=.2},
    hugHer16(A,D,k,t){A.P0[0]=D.legLen*.9;A.legs=[.42,-.7,.08,-.5];A.T1[0]=-.34;A.la=A.ra=1.05;A.lf=A.rf=1.02;A.lz=-.42;A.rz=.42;A.H1[0]=-.16;A.H1[1]=.62;A.T1[2]=.03*sin(t*5)},
    drop16(A,D,k,t){const e=ease(k);A.P0[0]=D.legLen*(.9-.42*e);A.legs=[.42+.5*e,-.7-1.3*e,.08+1.1*e,-.5-1.1*e];A.T1[0]=-.34-.5*e;A.T1[2]=.22*e;A.la=1.05-.8*e;A.ra=1.05-.9*e;A.lf=A.rf=1.02-.7*e;A.lz=-.42+.4*e;A.rz=.42-.4*e;A.H1[0]=-.16-.5*e;A.H1[1]=.62-.3*e},
    lift16(A,D,k,t){C117_POSE.caught16(A,D,k,t);const e=ease(k);A.T1[0]=-.42*e;A.la=.22+.95*e;A.ra=.3+.9*e;A.lf=.62-.2*e;A.rf=.7-.3*e;A.lz=-.12*e;A.rz=.12*e},
    sing16(A,D,k,t){C117_POSE.caught16(A,D,k,t);const b=.5+.5*sin(t*1.35);A.T1[0]=.06+.05*b;A.H1[0]=.24+.06*b;A.la=.3;A.ra=.34;A.lf=.8;A.rf=.86},
    // Tavi on her back: her arms hang down over Lisuna's shoulders until she wakes (k), and then she fights
    // Over the shoulders, the way one woman alone carries another: Tavi's arms round Lisuna's neck, Lisuna holding both wrists in front,
    // Tavi's head down beside the right shoulder. The arm angles were solved so the hands meet the wrists. k: 0 out cold, .35 stirring, .9 awake.
    back16(A,D,k,t){const w=k<.2?0:k*k;A.P0[0]=D.legLen*.95;A.legs=[.3+w*.5*sin(t*5.1),-.55-w*.35*(1+sin(t*5.1+.6)),.18+w*.5*sin(t*5.1+2.6),-.4-w*.35*(1+sin(t*5.1+3.2))];A.T1[0]=-.3+w*.07*sin(t*4.3);A.T1[2]=-.3+w*.06*sin(t*3.1);
      A.H1[0]=-.34+.26*ease((k-.25)/.4)+w*.12*sin(t*6.3);A.H1[1]=.35+w*.25*sin(t*4.7);A.la=1.39+.012*sin(t*2.6)+w*.05*sin(t*7.1);A.ra=1.52+.012*sin(t*2.6+.7)+w*.05*sin(t*6.3+1);A.lf=w*.08*(1+sin(t*5.7));A.rf=.01+w*.08*(1+sin(t*5.2+2));A.lz=0;A.rz=-.03},
    backOff16(A,D,k,t){const s=sin(t*3.1),c=sin(t*1.7);A.P0[0]=D.legLen*(.93+.02*abs(s));A.legs=[.12+.42*s,-.3-.34*max(0,s),.12-.42*s,-.3-.34*max(0,-s)];A.T1[0]=-.4+.06*c;A.T1[1]=.1*s;A.la=.75+.25*c;A.ra=.6-.3*s;A.lf=.5;A.rf=.62+.2*c;A.lz=-.42;A.rz=.5;A.H1[0]=.24}, // on her feet again, dazed, wading back to her sister
    passBowl16(A,D,k,t){C117_POSE.bowls16(A,D,k,t);const e=ease(k);A.T1[0]=-.12-.14*e;A.T1[1]=-.3*e;A.ra=.56+.42*e;A.rf=.74-.36*e;A.rz=.02+.2*e;A.H1[0]=.06},
    straighten16(A,D,k,t){C117_POSE.bowls16(A,D,k,t);const e=ease(k);A.T1[0]=-.12-.34*e;A.la=.5+.42*e+.03*sin(t*1.7)*e;A.ra=.56+.36*e-.03*sin(t*1.7)*e;A.lf=.8-.42*e;A.rf=.74-.36*e},
    lap16(A,D,k,t){C117_POSE.bowls16(A,D,k,t);A.T1[0]=-.22+.015*sin(t*1.3);A.la=.46;A.ra=.46;A.lf=1.2;A.rf=1.2;A.lz=-.02;A.rz=.02;A.H1[0]=-.34},
    // Lisuna's own hands, seen from her eyes. k is how far the effort has gone.
    barUp16(A,D,k,t){A.la=A.ra=.86+.62*k;A.lf=A.rf=.5-.2*k;A.lz=-.02;A.rz=.02;A.T1[0]=-.1-.08*k+.01*sin(t*22)*k},
    pull16(A,D,k,t){const s=sin(t*8)*.03*k;A.T1[0]=-.52+.18*k;A.la=A.ra=.9+s;A.lf=A.rf=.42+.3*k;A.lz=.22;A.rz=-.22},
    pack16(A,D,k,t){const s=sin(t*5.2);A.T1[0]=-.56;A.la=.88+.09*s;A.ra=.88-.09*s;A.lf=.46-.12*s;A.rf=.46+.12*s;A.lz=.26;A.rz=-.26},
    dig16(A,D,k,t){const s=sin(t*7.4);A.T1[0]=-.6;A.la=.9+.18*s;A.ra=.9-.18*s;A.lf=.34-.26*s;A.rf=.34+.26*s;A.lz=.2;A.rz=-.2},
    lever16(A,D,k,t){A.T1[0]=-.3-.24*k;A.la=1.18-.46*k+.012*sin(t*24)*k;A.ra=1.0-.42*k+.012*sin(t*25)*k;A.lf=.62;A.rf=.86;A.lz=-.18;A.rz=.06},
    heave16(A,D,k,t){A.T1[0]=-.62+.22*k;A.la=A.ra=.88-.1*k+.012*sin(t*23)*k;A.lf=A.rf=.44;A.lz=.1;A.rz=-.1},
    strike16(A,D,k,t){const up=ease(k/.42),dn=ease((k-.46)/.16);A.ra=.5+1.5*up-1.02*dn;A.rf=1.5-.5*up-.62*dn;A.rz=.1+.16*dn;A.la=.5;A.lf=1.1;A.T1[1]=.24*up-.42*dn;A.T1[0]=-.06-.2*dn},
    tote16(A,D,k,t){A.la=1.14+.012*sin(t*2.6);A.ra=.98+.012*sin(t*2.6+.7);A.lf=1.56;A.rf=1.77;A.lz=.25;A.rz=-.62;A.T1[0]-=.2}   // a wrist in each hand
  });
  // Tavi's knees go round her sister's friend, not through her, and while she is out her hands hang from the wrist.
  const LIMP=[-.78,-.66];
  HH.on('poseBones:pose',(A,D,dn,o)=>{const q=o?.pose117;if(q==='tote16'){o._ly=-.26;o._ry=-.47;o.hand104='grip'}else if(q==='back16'){o._ly=.13;o._ry=.53;o.splay=.42;if((o.k117||0)<.3)o.paleCaptureWrists=LIMP;else o.hand104=(o.k117>.6)?'fist':'claw'}},{id:'steps16-carried',owner:'claudeA',order:9001});
  // ---------- meshes, built once ----------
  const basalt=(k,s)=>{const v=(c117H(k,s,3)-.5)*.05;return [.15+v,.145+v,.155+v]},wood=[.33,.24,.15],wet=[.2,.16,.12];
  C117_BUILD.storeWall16=d=>{   // the front of the company's store: planks off the ship, a doorway, a low roof
    for(let i=0;i<14;i++){const x=-2.05+i*.316;if(abs(x)<.52)continue;const h=2.25+c117H(i,2,1)*.07;mbBox(d,x,h/2-.5,0,.3,h+1,.07,wood.map(c=>c*(.86+c117H(i,1,1)*.28)),0,0,(c117H(i,3,1)-.5)*.02,i)}
    mbBox(d,0,2.12,.0,1.2,.3,.08,wood);mbBox(d,0,2.34,-.9,4.6,.09,2.4,[.27,.22,.15],0,-.1,0,3);
    for(const s of [-1,1]){mbBox(d,s*2.1,.7,-1,.09,3.2,2.1,wood);mbBox(d,s*.56,1,.05,.1,2.1,.12,[.25,.18,.11])}
    mbBox(d,0,.7,-2.05,4.3,3.2,.08,[.2,.15,.1]);
  };
  C117_BUILD.storeDoor16=d=>{for(let i=0;i<4;i++)mbBox(d,.13+i*.255,1,0,.245,1.98,.055,[wood[0]-.05,wood[1]-.04,wood[2]-.03],0,0,0,i+20);for(const y of [.42,1.55])mbBox(d,.51,y,.045,1,.11,.04,[.24,.17,.1])};
  C117_BUILD.storeBar16=d=>{mbBox(d,0,0,0,1.62,.13,.1,[.4,.31,.2]);for(const s of [-1,1])mbBox(d,s*.8,0,0,.05,.145,.115,[.3,.22,.14])};
  C117_BUILD.trap16=d=>{   // the ledge's loose stones round the gap that has her foot
    mbEll(d,[-.42,.1,.06],[.34,.33,.48],basalt(1,1),6,.16,31);mbEll(d,[.02,-.02,-.5],[.44,.26,.28],basalt(2,1),6,.2,17);
    for(let i=0;i<9;i++){const a=i*.7+.4,r=.62+c117H(i,5,5)*.55;mbEll(d,[sin(a)*r,-.02,cos(a)*r],[.11+c117H(i,2,8)*.1,.1,.12+c117H(i,3,8)*.08],basalt(i,7),5,.2,i+40)}
  };
  C117_BUILD.bigStone16=d=>{mbEll(d,[0,.16,0],[.42,.4,.55],[.13,.125,.14],7,.15,77);mbEll(d,[.05,.42,.1],[.28,.18,.34],[.17,.165,.175],6,.18,78);mbEll(d,[-.02,.02,-.42],[.3,.2,.2],[.12,.13,.115],5,.2,79)};
  C117_BUILD.pole16=d=>{mbCyl(d,[0,-.9,0],[0,1.15,0],.026,.02,7,[.46,.34,.2],true)};
  C117_BUILD.halfPole16=d=>{mbCyl(d,[0,-.7,0],[0,.28,0],.026,.023,7,[.4,.3,.18],true);for(let i=0;i<4;i++)mbCyl(d,[(i-1.5)*.011,.26,0],[(i-1.5)*.016,.36+.05*(i%2),0],.009,.002,4,[.66,.52,.33])};
  C117_BUILD.weed16=d=>{for(let i=0;i<7;i++){const a=i*.9,r=.12+c117H(i,1,4)*.34;mbEll(d,[sin(a)*r,.012,cos(a)*r],[.2+c117H(i,2,4)*.12,.02,.13],[.08,.12+c117H(i,3,4)*.05,.05],5,.3,i)}};
  C117_BUILD.barley16=d=>{   // toasted barley, the way the village eats it (bowl16 is the feeding bowl from the fold: it has blood in it)
    mbCyl(d,[0,0,0],[0,.082,0],.06,.122,14,[.5,.25,.12],true);mbCyl(d,[0,.072,0],[0,.088,0],.125,.125,14,[.62,.36,.19],true);
    mbCyl(d,[0,.088,0],[0,.09,0],.108,.108,14,[.62,.5,.31],true);mbEll(d,[.012,.09,-.008],[.078,.026,.07],[.7,.58,.37],7,.16,4);
  };
  C117_BUILD.shoes16=d=>{for(const s of [-1,1]){mbEll(d,[s*.055,-.1,.02],[.042,.045,.115],[.31,.21,.13],5);mbCyl(d,[s*.05,-.06,0],[0,.1,-.03],.006,.006,4,[.45,.37,.26])}};
  C117_BUILD.cloth16=d=>{mbEll(d,[0,.092,0],[.14,.036,.14],[.74,.68,.56],7,.12,9);mbCyl(d,[0,.03,0],[0,.092,0],.15,.137,12,[.7,.63,.5])};
  // ---------- the sea of this night ----------
  { const old=tideSurf1125;tideSurf1125=function(){return live?.sea!=null?live.sea:old.apply(this,arguments)} }
  // ---------- one voice, or two ----------
  // [bar, beat, midi, beats], from the score's own call and answer. "Two steps out" is the first two bars.
  const CALL=[[0,0,62,.45],[0,.5,64,.45],[0,1,62,.85],[0,2,65,.9],[1,0,64,.45],[1,.5,62,1.3],[2,0,62,.45],[2,.5,64,.45],[2,1,67,.85],[2,2,65,.9],[3,0,64,.8],[3,1,62,1.7]];
  const ANSWER=[[0,0,65,.45],[0,.5,67,.45],[0,1,65,.85],[0,2,64,.9],[1,0,64,.45],[1,.5,62,1.3],[2,0,67,.45],[2,.5,69,.45],[2,1,67,.85],[2,2,64,.9],[3,0,64,.8],[3,1,62,1.7]];
  const BEAT=.62,out16={};
  function voiceBox(){
    if(typeof AC==='undefined'||!AC||!master)return null;
    const g=AC.createGain(),lp=AC.createBiquadFilter(),pan=AC.createStereoPanner?AC.createStereoPanner():null;
    g.gain.value=0;lp.type='lowpass';lp.frequency.value=3000;lp.connect(g);if(pan){g.connect(pan);pan.connect(master)}else g.connect(master);
    return {g,lp,pan,close(){try{g.disconnect();lp.disconnect();pan?.disconnect()}catch(_){}}};
  }
  // open: she sings it with her mouth open, as loud as she can. Otherwise it is a hum.
  function note(box,midi,at,dur,vol,open){
    const f=440*2**((midi-69)/12),t=AC.currentTime+at,o=AC.createOscillator(),o2=AC.createOscillator(),v=AC.createOscillator(),vg=AC.createGain(),g=AC.createGain();
    o.type='sawtooth';o2.type='triangle';o.frequency.setValueAtTime(f*.972,t);o.frequency.exponentialRampToValueAtTime(f,t+.09);o2.frequency.setValueAtTime(f,t);
    v.frequency.value=5.1;vg.gain.setValueAtTime(0,t);vg.gain.linearRampToValueAtTime(f*.011,t+min(.5,dur*.7));v.connect(vg);vg.connect(o.frequency);vg.connect(o2.frequency);
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.07);g.gain.setValueAtTime(vol*.86,t+dur*.72);g.gain.exponentialRampToValueAtTime(.0001,t+dur+.09);
    const F=open?[[720,5,1],[1180,7,.62],[2750,9,.2]]:[[290,3,1],[1050,8,.11]];
    for(const [hz,q,a] of F){const b=AC.createBiquadFilter(),bg=AC.createGain();b.type='bandpass';b.frequency.value=hz;b.Q.value=q;bg.gain.value=a;o.connect(b);o2.connect(b);b.connect(bg);bg.connect(g)}
    g.connect(box.lp);for(const n of [o,o2,v]){n.start(t);n.stop(t+dur+.15)}
    if(open&&typeof noiseBuffer!=='undefined'&&noiseBuffer){const s=AC.createBufferSource(),b=AC.createBiquadFilter(),ng=AC.createGain();s.buffer=noiseBuffer;b.type='bandpass';b.frequency.value=2300;b.Q.value=.8;ng.gain.setValueAtTime(vol*.05,t);ng.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(b);b.connect(ng);ng.connect(box.lp);s.start(t);s.stop(t+dur)}
  }
  // ---------- the night ----------
  const N={
    H01:['Lisuna','It’s me. From the tree.'],
    H02a:['Tavi','¿Quién más viene?\nWho else is coming?'],H02b:['Hesa','She asks who else.'],H02c:['Lisuna','Just me. We go by the stones. The water’s out.'],
    H02d:['Tavi','I go first. She goes where I put my foot. Nobody touches her. If you have to touch her, you say so.'],
    H04:['Tavi','Ésa. Ésa no. Ésa.\nThat one. Not that one. That one.'],
    H05a:['Hesa','It was here. The ship.'],H05b:['Hesa','You wouldn’t let go of the goat.'],H05c:['Tavi','It was my goat.'],
    H06ask:['Lisuna','How far is it?'],H06a:['Hesa','Four hundred steps. Then the path. I counted it the other way.'],
    H06b:['Tavi','Him. The master. That isn’t his name. I heard the other one call him. On the ship.'],
    H07a:['Hesa','Wait.'],H07b:['Hesa','My foot is in.'],H07c:['Tavi','No pasa nada. No pasa nada. No pasa nada.\nIt’s nothing. It’s nothing. It’s nothing.'],
    H08:['Hesa','It was at my ankle when you said the water’s out. It’s here now.'],
    pull:['Hesa','That did nothing. Please don’t do it again.'],pack:['Hesa','That did something. It isn’t enough.'],dig:['Hesa','You took out nine. There are nine.'],
    pole:['Hesa','That was the best one.'],heave:['Hesa','Stop now. It’s going the wrong way.'],help:['Tavi','¡Ayúdame!\nHelp me!'],
    H10a:['Tavi','Cuando vengan hablo yo. Digo que he sido yo. Que te he obligado.\nWhen they come, I’ll talk. I’ll say it was me. That I made you.'],H10b:['Hesa','No.'],
    H10c:['Tavi','Siempre digo que he sido yo.\nI always say it was me.'],
    H10d:['Hesa','I know. The oil. The plate. The letter. You said you broke it and they hit you, and you were seven.'],
    H10e:['Hesa','You told them I was slow, so they wouldn’t sell me away from you. You talked for me in every house. You put your hands on my ears.'],
    H10f:['Hesa','I am the older one. I let you, because I didn’t know how to stop you. Now I know how.'],
    H11a:['Hesa','I am not going to let you keep protecting me.'],H11b:['Tavi','I’m not going.'],H11c:['Hesa','No. You won’t.'],
    H12a:['Hesa','She won’t go. You’ll have to make her. She’ll hate you. Take her anyway.'],H12b:['Hesa','They’re on the sixth step. There are thirty.'],
    ask1:['Lisuna','Tavi. Tavi, come on.'],ask2:['Lisuna','Please.'],ask3:['Lisuna','They’re coming.'],
    song1:['Hesa','Two steps out. One step home.',1],song2:['Hesa','Two steps out.',1],
    H15a:['Tavi','Bájame.\nPut me down.'],H15b:['Tavi','Bájame. Bájame, que está cantando.\nPut me down. Put me down, she’s singing.'],
    H16a:['Gil','Anda, que hace frío. Suéltala.\nCome on, it’s cold. Let go of her.'],H16b:['Tavi','No.'],
    H16c:['Arkaitz','Ésta no sale de ahí, Gil. Está cogida.\nThis one’s not coming out of there, Gil. She’s caught.'],H16d:['Gil','Ya lo veo.\nSo I see.'],
    H16e:['Gil','La pequeña sabe una cosa que no tiene que saber.\nThe little one knows something she shouldn’t.'],H16f:['Arkaitz','Something short, in his own language.',1]
  };
  const TRY={pull:{name:'Pull her free',T:2.5,pose:'pull16'},pack:{name:'Pack wet weed round her ankle',T:2.7,pose:'pack16'},dig:{name:'Dig out the small stones',T:3.3,pose:'dig16'},
    pole:{name:'Lever the big stone with my pole',T:3.5,pose:'lever16'},heave:{name:'Wait for the swell and heave',T:3.8,pose:'heave16'}};
  const fresh=()=>({v:1,heardName:false,askedHowFar:false,used:[],effort:0,near:0,handsTorn:0,poleLeft:false,talked:false,pleas:0,carriedTavi:false,falls:0,cold:0,putDown:0,left:false,turnedBack:false,said:'',sea:null,fails:0});

  // The last trees before the houses, where Soren waits: level, and no boulder, bush or trunk where anyone sits or stands
  // (012's ground cover is drawn, not built, so `dry` doesn't know about it). Kept, so every evening is the same place.
  // Nobody bumps into a fern, so plant106 leaves them out. But a person sitting in one is hidden by it.
  function ferny(q,r){
    if(typeof SC82==='undefined')return false;const a=floor(q.x)>>3,b=floor(q.z)>>3;
    for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const g=SC82.grid.get((a+i)*4096+b+j);if(g)for(const it of g.items)if(it.k==='fern'&&it.ok!==false&&hypot(it.x-q.x,it.z-q.z)<r+.6*it.s)return true}
    return false;
  }
  const clear=(q,r,trunk=.8)=>{try{if(ferny(q,r*.6)||plant106(q.x,c117Gy(q.x,q.z)+.3,q.z,r))return false}catch(_){}for(const t of treeCanopies)if(!t.felled&&hypot(t.x-q.x,t.z-q.z)<trunk+r)return false;return true};
  const LAST={key:'',q:null};
  function lastTrees(L,dry){
    const e=L.edge||L.gate,key=e.x+','+e.z+','+L.start.x;if(LAST.key===key&&LAST.q)return LAST.q;
    let best=null;
    for(let r=0;r<=9&&!best;r+=1)for(let i=0;i<(r?12:1);i++){
      const b=i*PI/6,c=dry(e.x+sin(b)*r,e.z+cos(b)*r);if(!c)continue;
      const a=yaw(c,L.start)+PI,out={x:c.x-sin(a)*1.9,z:c.z-cos(a)*1.9},by={x:c.x+cos(a),z:c.z-sin(a)},y=c117Gy(c.x,c.z);
      if(abs(c117Gy(out.x,out.z)-y)>.45||abs(c117Gy(by.x,by.z)-y)>.35||!dry(out.x,out.z)||!clear(c,.6)||!clear(out,.75)||!clear(by,.5)||!clear({x:(c.x+out.x)/2,z:(c.z+out.z)/2},.6))continue;
      if(lisunaLensRoom(out.x,y+1.4,out.z)<.7||lisunaGrowthBetween(out.x,y+1.4,out.z,c.x,y+.7,c.z)||lisunaGrowthBetween(out.x,y+1.2,out.z,by.x,y+.7,by.z))continue;   // nothing hanging between her eyes and him
      best=c;break}
    LAST.key=key;return LAST.q=best||e;
  }

  function play(ctx,env,resume){
    const {story,island,el}=ctx,{L,at,stage,view,dry}=env,site=locate();
    const R=story.steps16||(story.steps16=fresh());
    if(!site){story.steps16=null;return ctx.finish()}
    const S={x:site.stone[0],y:c117Gy(site.stone[0],site.stone[2])-.02,z:site.stone[2]},T={x:site.start[0],y:site.start[1]+.02,z:site.start[2]},E={x:site.exit[0],y:site.exit[1]+.02,z:site.exit[2]};
    const inbound=[T,...(shoreWay(T,S,30000)||[S])],homeward=[S,...(path(S,E)||[E])],whole=[...inbound,...homeward.slice(1)],way=lookout(S,inbound);
    // u: along the shore toward home. The player works on the seaward side, Tavi on the landward side.
    const w0=homeward[min(5,homeward.length-1)],ul=max(.1,dist(w0,S)),u={x:(w0.x-S.x)/ul,z:(w0.z-S.z)/ul};
    const by=sisters(),HN=by.hesa?.v.name||'Juana',TN=by.tavi?.v.name||'Ana';
    // ---------- the panel: the lines, one prompt, and buttons on a touch screen ----------
    const wrap=el('article').parentElement,ui=document.createElement('section');ui.id='steps16';
    ui.innerHTML='<style>#steps16{position:absolute;inset:0;pointer-events:none;color:#fff3dc;font:clamp(16px,2.6vh,23px)/1.38 Georgia,serif;text-shadow:0 1px 5px #000;touch-action:none;user-select:none;-webkit-user-select:none}#steps16 output{position:absolute;bottom:max(6%,env(safe-area-inset-bottom));width:100%;box-sizing:border-box;padding:10px 14%;background:linear-gradient(90deg,transparent,#080809b8 22%,#080809b8 78%,transparent);text-align:center}#steps16 output:empty{display:none}#steps16 small{display:block;font:600 11px system-ui;letter-spacing:.16em;text-transform:uppercase;color:#efc285;margin-bottom:3px}#steps16 .es{display:block;color:#f1cc8c}#steps16 .en{display:block;font-size:.88em;color:#e9e0cf}#steps16 .low{font-style:italic}#steps16 aside{position:absolute;right:4%;top:38%;text-align:right;font:600 15px/1.7 system-ui}#steps16 aside b{display:inline-grid;place-items:center;min-width:1.7em;height:1.7em;padding:0 .35em;box-sizing:border-box;border-radius:1em;background:#0b0d10b8;border:1px solid #ebd5ac99;margin-right:.45em}#steps16 aside i{display:block;font:italic 14px Georgia,serif;opacity:.8}#steps16 nav{position:absolute;right:3%;bottom:24%;display:flex;flex-direction:column;gap:8px;pointer-events:auto}#steps16 nav button{background:#15191cca;border:1px solid #ebd5ac99;color:inherit;min-width:96px;min-height:48px;border-radius:8px;touch-action:none;font:600 14px system-ui}#steps16 .veil{position:absolute;inset:0;background:#020405;opacity:0;transition:opacity .5s}body.steps16on #qg837,body.steps16on #mark837{display:none!important}</style><div class="veil"></div><output aria-live="polite"></output><aside></aside><nav></nav>';
    wrap.parentElement.append(ui);el('article').style.display='none';document.body.classList.add('steps16on');
    const sub=ui.querySelector('output'),hint=ui.querySelector('aside'),nav=ui.querySelector('nav'),veil=ui.querySelector('.veil');
    const tap=new Set(),downT=new Set();
    let navKey='',hintKey='';
    function prompt(rows,small=''){
      const key=rows.map(r=>r.join()).join('|')+small;if(key===hintKey)return;hintKey=key;hint.replaceChildren();
      for(const [k,label] of rows){const d=document.createElement('div'),b=document.createElement('b');b.textContent=k;d.append(b,label);hint.append(d)}
      if(small){const i=document.createElement('i');i.textContent=small;hint.append(i)}
      if(!navigator.maxTouchPoints||navKey===key)return;navKey=key;nav.replaceChildren();
      for(const [k,label] of rows){const id=/^X/.test(k)?2:/^Y/.test(k)?3:/^LB/.test(k)?4:0;if(!id)continue;
        const b=document.createElement('button');b.textContent=label;b.onpointerdown=e=>{e.stopPropagation();b.setPointerCapture(e.pointerId);downT.add(id);tap.add(id)};b.onlostpointercapture=()=>downT.delete(id);nav.append(b)}
    }
    function caption(line){
      sub.replaceChildren();if(!line)return;const [who,text,low]=line,name=document.createElement('small');name.textContent=who;sub.append(name);
      const parts=text.split('\n');
      if(parts.length>1){const a=document.createElement('span'),b=document.createElement('span');a.className='es';b.className='en';a.textContent=parts[0];b.textContent=parts[1];sub.append(a,b)}
      else{const a=document.createElement('span');if(low)a.className='low';a.textContent=text;sub.append(a)}
    }
    // ---------- sound ----------
    const point=(q,y=0)=>({x:q.x,y:q.y+y,z:q.z}),here={x:P.x,y:P.y,z:P.z},stoneQ=point(S,.4),lamp={x:way[0].x,y:way[0].y+1,z:way[0].z};
    const shots={};
    function once(name,q,range,vol,rate=1){
      try{let s=shots[name];if(!s){const a=new Audio('audio/sfx/'+name+'.mp3');s=shots[name]=island.mix.add(a,point(q),range,vol)}
        s.q.x=q.x;s.q.y=q.y;s.q.z=q.z;s.vol=vol;s.audio.playbackRate=rate;s.audio.currentTime=0;s.audio.play().catch(()=>{})}catch(_){}
    }
    const feel=(a,b,ms)=>{try{if(S0.haptics!==false&&PAD.on)rumble(a,b,ms)}catch(_){}};
    const S0=settings16();
    const solo=voiceBox(),duo=voiceBox();
    let song=null;   // {at, next, phrase, half, tavi, open, stop}
    function sing(o){song=o?{t:0,next:0,n:0,...o}:null}
    function songTick(dt){
      if(solo){const m=islandPan16(out16,stoneQ.x-camEx,stoneQ.y-camEy,stoneQ.z-camEz,mView[0],mView[8],song?.open?46:20),now=AC.currentTime,v=(S0.volume??1)*(song?song.vol:0)*m.level;
        for(const b of [solo,duo]){b.g.gain.setTargetAtTime(b===duo&&!song?.tavi?0:v,now,.12);b.lp.frequency.setTargetAtTime(min(m.hz,song?.open?6500:2600),now,.1);b.pan?.pan.setTargetAtTime(m.pan,now,.08)}}
      if(!song)return;song.t+=dt;
      if(song.t<song.next)return;
      const last=song.stop,bars=last?2:4;
      if(solo){for(const [b,k,m,l] of CALL)if(b<bars)note(solo,m,(b*3+k)*BEAT+.02,l*BEAT,.5,song.open);
        if(song.tavi)for(const [b,k,m,l] of ANSWER)if(b<bars)note(duo,m,(b*3+k)*BEAT+.05,l*BEAT,.4,false)}
      song.n++;song.next=song.t+bars*3*BEAT+(song.open?1.15:.5);
      song.on?.(song.n,last);
      if(last){const f=song.end;setTimeout(()=>f?.(),bars*3*BEAT*1000);song.next=Infinity}
    }
    // ---------- state ----------
    let beat='',age=0,clock=0,queue=[],line=null,lineT=0,talking='',btn=[],was=[],leg0=null,route=[],si=0,cueAt=0,fx=0;
    let work='',workK=0,workHeld=0,shake=0,pick=0,strikeK=-1,dropK=0,liftK=0,faceK=0,tilt=0,settle=0,poleOut=false,slip=0,slipT=0,weedT=0,stillT=0,lampSteps=0,lampAt=0,lampStop=0,men=false,over=false,waking=0,ground=null,crawl=0,quiet=0,looked=0,leaving=false,dark=1,caughtAt=0,door=0,barK=0,helped=false;
    const h={i:0,x:S.x,y:S.y,z:S.z,yaw:0,anim:0,mvf:0,pose:null,k:0},tv={i:0,x:S.x,y:S.y,z:S.z,yaw:0,anim:0,mvf:0,pose:null,k:0},tmp={x:0,y:0,z:0},mid={get x(){return (h.x*1.3+tv.x)/2.3},get y(){return h.y},get z(){return (h.z*1.3+tv.z)/2.3}};
    const N0={sea:R.sea??SEA+.16};live={sea:N0.sea,state:()=>({beat,age,clock,line:line&&line[1],queue:queue.length,sea:live.sea-SEA,work,workK,used:R.used.slice(),steps:lampSteps,lamp:[lamp.x,lamp.y,lamp.z],song:song&&{n:song.n,stop:!!song.stop},hesa:[h.x,h.y,h.z,h.pose],tavi:[tv.x,tv.y,tv.z,tv.pose,tv.i],si,R:{pleas:R.pleas,turnedBack:!!R.turnedBack,putDown:R.putDown,falls:R.falls,fails:R.fails},P:[P.x,P.y,P.z],aim:aim(),part,route:route.length,over,leaving,waking,ground:!!ground,walk:inbound.length,home:homeward.length,way:way.length,talked:R.talked,open:asked>=8,still:stillT,prompt:!!hint.childElementCount,S:[S.x,S.z]}),fast:n=>{fx=n},R};
    const sea=v=>{live.sea=R.sea=v};
    const aim=()=>{const back=beat==='choice16'||beat==='carry16'||beat==='left16';let b=back?si:0,d=1e9;for(let k=b,e=back?route.length:min(route.length,si+1);k<e;k++){const q=hypot(route[k].x-P.x,route[k].z-P.z);if(q<d){d=q;b=k}}const q=route[min(route.length-1,b+2)];return q?[q.x,q.z,b]:null};
    // ---------- lines ----------
    function say(...ids){for(const id of ids)queue.push(typeof id==='string'?N[id]:id)}
    function first(...ids){queue.unshift(...ids.map(id=>typeof id==='string'?N[id]:id))}
    function lines(dt){
      if(line){lineT-=dt;if(lineT>0)return;line=null;talking='';caption();cueAt=clock+.22;return}
      if(!queue.length||clock<cueAt)return;
      const q=queue.shift();
      if(typeof q==='number'){cueAt=clock+q;return}
      if(typeof q==='function'){q();return}
      line=q;const words=q[1].split('\n');lineT=1.15+.052*(words.length>1?max(words[0].length,words[1].length)*1.15:q[1].length);talking=q[2]?'':q[0];caption(q);STATS.lines++;
    }
    const calm=()=>!line&&!queue.length;
    // ---------- walking the sisters along the path ----------
    const gone=i=>unit((i-si)/max(1,route.length-1-si));   // how far home from the stone; the way in is on the same route
    function along(o,i){i=clamp(i,0,route.length-1);const a=floor(i),b=min(route.length-1,a+1),k=i-a;o.x=route[a].x+(route[b].x-route[a].x)*k;o.z=route[a].z+(route[b].z-route[a].z)*k;o.y=c117Gy(o.x,o.z)}
    function step(a,goal,speed,dt){
      const from=a.i,d=goal-a.i,m=clamp(d,-speed*dt,speed*dt);
      if(abs(m)>1e-4){a.i+=m;const x=a.x,z=a.z;along(a,a.i);const g=hypot(a.x-x,a.z-z);if(g>1e-4){const t=c117Yaw(a.x-x,a.z-z)-a.yaw;a.yaw+=Math.atan2(sin(t),cos(t))*min(1,dt*7);a.anim+=g*5.2;a.mvf=min(1,a.mvf+dt*4)}}
      else a.mvf=max(0,a.mvf-dt*4);
      return a.i-from;
    }
    function turnTo(a,q,dt){const t=yaw(a,q)-a.yaw;a.yaw+=Math.atan2(sin(t),cos(t))*min(1,dt*5)}
    function put(a,x,z,face){a.x=x;a.z=z;a.y=c117Gy(x,z);a.mvf=0;if(face)a.yaw=yaw(a,face)}
    // ---------- the lantern: thirty steps from the top of the cliff to the stone ----------
    function lampTo(dt){
      const f=clamp(lampSteps/30,0,1)*(way.length-1),a=floor(f),b=min(way.length-1,a+1),k=f-a,g=min(1,dt*3);
      const x=way[a].x+(way[b].x-way[a].x)*k,z=way[a].z+(way[b].z-way[a].z)*k,y=way[a].y+(way[b].y-way[a].y)*k;
      lamp.x+=(x-lamp.x)*g;lamp.z+=(z-lamp.z)*g;lamp.y+=(y+1.05-lamp.y)*g;
    }
    // ---------- drawing ----------
    const MOON=[.5,.66,1],WARM=[1,.5,.16],FLAME=[1,.86,.6],lens={x:0,y:0,z:0};
    // On the way they walk close, and the player can walk into them. Nobody is drawn inside her eyes: nearer than an arm's
    // length, a walker is drawn to her own side of the path instead, a little more the closer she is.
    const near={x:0,y:0,z:0},ARM=.95;
    function room(a,side){
      const x=(a.x-P.x)/ARM,z=(a.z-P.z)/ARM,d=hypot(x,z);if(d>=1)return a;
      const w=(1-d)*1.4*side,vx=x+cos(P.yaw)*w,vz=z-sin(P.yaw)*w,r=ARM*(.85+.15*d)/max(hypot(vx,vz),.01);
      near.x=P.x+vx*r;near.z=P.z+vz*r;near.y=c117Gy(near.x,near.z);return near;
    }
    function cast(who,a,name){const q=beat==='bar16'?room(a,name==='Tavi'?1:-1):a,c=c117Cast(who,q.x,q.y,q.z,a.yaw,a.pose,{k:a.k,talk:talking===name,anim:a.anim,mvf:a.pose?0:a.mvf,spd:a.pose?0:a.mvf*1.7});return c}
    function draw(H){
      const t=clock;
      c117Light(P.x+1.1,P.y+3.2,P.z+.8,8,MOON,.74,false);
      if(beat==='bar16'){
        const bx=T.x-(route[4]?.x-T.x||0),bz=T.z-(route[4]?.z-T.z||0),a=c117Yaw(bx-T.x,bz-T.z),gx=T.x-sin(a)*1.75,gz=T.z-cos(a)*1.75,gy=T.y-.02;
        if(dist(P,T)<42){
          c117Put('storeWall16',c117TRS(gx,gy,gz,a,0,0,1));
          const o=ease(door)*1.75,hx=gx-cos(a)*.51,hz=gz+sin(a)*.51;
          c117Put('storeDoor16',c117TRS(hx,gy,hz,a-o,0,0,1));
          if(barK<1)c117Put('storeBar16',c117TRS(gx+sin(a)*.12,gy+1.02+.5*ease(barK),gz+cos(a)*.12,a,0,.09*sin(barK*PI),1));
          else c117Put('storeBar16',c117TRS(gx+cos(a)*1.3+sin(a)*.4,gy+.07,gz-sin(a)*1.3+cos(a)*.4,a+.7,0,0,1));
        }
      }
      // Weed on the rock: dark, flat, and it does not hold.
      if(live.sea<SEA+.62){const px=floor(P.x),pz=floor(P.z);let n=0;for(let i=-9;i<=9&&n<34;i++)for(let j=-9;j<=9&&n<34;j++)if(weed(px+i,pz+j)){n++;const y=c117Gy(px+i+.5,pz+j+.5);c117Put('weed16',c117TRS(px+i+.5,y+.015,pz+j+.5,(px+i)*1.7+pz+j,0,0,1.25))}}
      if(dist(P,S)<34){
        c117Put('trap16',c117TRS(S.x,S.y,S.z,yaw(S,w0),0,0,1));
        const sx=S.x+u.z*.36,sz=S.z-u.x*.36;
        c117Put('bigStone16',c117TRS(sx,S.y+.05*tilt-settle*.07,sz,yaw(S,w0)+.05*settle,-.02,.2*tilt+.02*settle,1));
        if(R.poleLeft)c117Put('halfPole16',c117TRS(S.x+u.z*.86-u.x*.12,S.y+.34,S.z-u.x*.86-u.z*.12,yaw(S,w0)+PI/2,.88,0,1));
      }
      if(!men||!over){
        if(!(men&&dist(P,S)>7)){cast(HN,h,'Hesa');}
        if(!R.carriedTavi&&!(men&&dist(P,S)>7)){const c=cast(TN,tv,'Tavi');if(beat==='bar16')c.held={hand:'l',m:'shoes16'}}
      }
      if(R.carriedTavi&&!ground&&beat==='carry16'){
        const b=.08,s=.08;tv.x=P.x+sin(P.yaw)*b+cos(P.yaw)*s;tv.z=P.z+cos(P.yaw)*b-sin(P.yaw)*s;
        c117Cast(TN,tv.x,P.y+.14+(slipT>0?-.3*sin(PI*unit(slipT/1.7)):0),tv.z,P.yaw,'back16',{airborne:true,k:waking===2?.9:waking===1?.35:0,talk:talking==='Tavi'});
      }else if(ground)c117Cast(TN,ground.x,max(c117Gy(ground.x,ground.z),live.sea-1.02),ground.z,ground.yaw,'backOff16',{talk:talking==='Tavi'});
      // The lantern is small and far, and it is the only warm thing there is.
      if(lampSteps>=0){
        const d=hypot(lamp.x-camEx,lamp.z-camEz),s=clamp(d*.075,.9,3.4);
        c117Put('glow',c117TRS(lamp.x,lamp.y+.1,lamp.z,t*.2,0,0,s),{add:true,tint:WARM,a:.8+.1*sin(t*9)});c117Put('glowS',c117TRS(lamp.x,lamp.y+.1,lamp.z,0,0,0,s*1.7),{add:true,tint:FLAME,a:1});c117Put('glowL',c117TRS(lamp.x,lamp.y+.1,lamp.z,0,0,0,s*.62),{add:true,tint:WARM,a:(.3+.05*sin(t*7))*unit((d-16)/16)});
        c117Light(lamp.x,lamp.y+.4,lamp.z,9,WARM,1.5,true);
        if(d<46&&!over){
          c117Put('lantern',c117TRS(lamp.x,lamp.y-.12,lamp.z,0,0,0,.72));
          const f=clamp(lampSteps/30,0,1)*(way.length-1),q=way[min(way.length-1,floor(f)+1)],a=yaw(way[max(0,floor(f)-1)],q),mv=lampStop>0||lampSteps>=30||lampSteps<=0?0:.7;
          c117Cast('Arkaitz',lamp.x+sin(a)*.3-cos(a)*.34,lamp.y-1.05,lamp.z+cos(a)*.3+sin(a)*.34,a,mv?null:'watch',{anim:t*6,mvf:mv,spd:mv*1.4});
          const g=way[max(0,floor(f)-2)];if(lampSteps>0)c117Cast('Gil',g.x,c117Gy(g.x,g.z),g.z,yaw(g,q),mv?null:'watch',{anim:t*6+1.5,mvf:mv,spd:mv*1.4});
        }
      }
    }
    // What her own hands do, on the same posed body that owns the lens (055zzzb).
    function self(H,speed){
      let pose=null,k=min(1,speed/4),held=null,low=0;
      if(beat==='bar16'&&barK>0&&barK<1){pose='barUp16';k=barK}
      else if(strikeK>=0){pose='strike16';k=strikeK}
      else if(work){pose=TRY[work].pose;k=workK;low=ease(min(1,workHeld*2.2))*(work==='pole'?.55:.8);if(work==='pole')held={hand:'r',m:'pole16',rot:[.6,0,.2]}}
      else if(beat==='carry16'&&!ground)pose='tote16';
      else if(!R.poleLeft&&(beat==='bar16'||beat==='stone16'||beat==='choice16')&&barK>=1)held={hand:'r',m:'pole16',rot:[.2,0,0]};
      const c=c117Cast('Lisuna',P.x,P.y,P.z,P.yaw,pose,{chase16:true,spd:speed,anim:P.bob*1.8,mvf:min(1,speed/2.4),k,held,talk:talking==='Lisuna'});
      if(low){c.pinLow16=low;c.pinEye16=low*.72}
      if(slipT>0){const e=sin(PI*unit(slipT/1.7));c.pinLow16=1.9*e;c.pinEye16=.35*e}
      return c;
    }
    function weed(x,z){const y=groundY(x,z);if(y<SEA-2||y>SEA)return false;return c117H(x*3+1,z*7+2,11)<.24&&hypot(x+.5-S.x,z+.5-S.z)>2.2}
    // ---------- one step of the night ----------
    function press(i){return btn[i]&&!was[i]||tap.has(i)}
    const down=i=>btn[i]||downT.has(i);
    function tick(dt,p,leg,rt,i,b,heldKeys){
      const key={2:'KeyX',3:'KeyE',4:'KeyQ',5:'KeyR'};
      if(route!==rt){route=rt;begin()}
      leg0=leg;for(let n=0;n<16;n++){was[n]=btn[n];btn[n]=!!b[n]||!!(key[n]&&heldKeys.has(key[n]))}
      let left=dt;if(fx)left=dt*fx;
      age+=left;clock+=left;here.x=P.x;here.y=P.y+1;here.z=P.z;
      leg.freeze=false;lines(left);songTick(dt);
      const r=BEATS[beat]?.(left,leg,i);
      lampTo(left);tap.clear();
      const swell=.035*sin(clock*1.25)+.018*sin(clock*2.9);live.sea=(R.sea??live.sea)+swell*min(1,(R.sea-SEA)*2);
      if(CB.crouch&&live.sea>SEA+.5)crouch111(false);
      return r;
    }
    const rise=(dt,rate,cap)=>{if(R.sea<SEA+cap)sea(min(SEA+cap,R.sea+rate*dt))};
    function begin(){
      si=0;let d=1e9;for(let k=0;k<route.length;k++){const q=dist(route[k],S)+abs(route[k].y-S.y)*.2;if(q<d){d=q;si=k}}
      if(beat==='bar16'){
        const a=c117Yaw(T.x-(route[4]?.x??T.x+1),T.z-(route[4]?.z??T.z));P.yaw=a;P.pitch=-.12;
        put(tv,T.x-sin(a)*2.6-cos(a)*.3,T.z-cos(a)*2.6+sin(a)*.3,T);put(h,T.x-sin(a)*3+cos(a)*.35,T.z-cos(a)*3-sin(a)*.35,T);tv.y=h.y=T.y-.02;
        shoreI=route.findIndex((q,k)=>k>3&&q.y<=SEA+1.1);if(shoreI<0)shoreI=floor(si*.4);
        gate=si;
      }
    }
    let shoreI=0,gate=0,part='',partT=0,asked=0,openT=0;
    const go=s=>{part=s;partT=0};
    const BEATS={
      // H01 to H06
      bar16(dt,leg,i){
        partT+=dt;leg.noPin=true;
        rise(dt,.0012,.32);
        if(!part){
          leg.freeze=true;leg.goal='The store';leg.hint='The bar is on the outside.';prompt([['X','hold   Lift the bar']]);
          if(down(2)){if(!barK)once('wood-tap',here,5,.4,.7);barK=min(.999,barK+dt/2.6);feel(.05+.1*barK,.04,60)}else barK=max(0,barK-dt*.8);
          if(barK>=.999){barK=1;door=.001;prompt([]);once('hammer',here,6,.3,.55);feel(.4,.3,160);go('open')}
          return;
        }
        if(part==='open'){
          leg.freeze=partT<1.2;door=min(1,door+dt*.8);leg.hint='';
          if(partT>1.1&&!asked){asked=1;say('H01',.3,'H02a','H02b','H02c','H02d')}
          if(partT>2&&calm()){go('out');leg.goal='Take them home by the shore';leg.hint='Down to the stones. Go easy where it’s green.';along(tmp,2.2)}
          turnTo(h,P,dt);turnTo(tv,P,dt);return;
        }
        if(part==='out'){   // Tavi through the door first, then Hesa, onto the path
          const A=[tv,h],G=[2.6,1.2];
          let ready=true;
          for(let n=0;n<2;n++){const a=A[n];if(a.on)continue;along(tmp,G[n]);const d=dist(a,tmp);if(n&&!tv.on&&dist(tv,h)<.9){ready=false;continue}
            if(d<.25){a.on=1;a.i=G[n];continue}
            ready=false;const m=min(d,dt*1.7);a.x+=(tmp.x-a.x)*m/d;a.z+=(tmp.z-a.z)*m/d;a.y=c117Gy(a.x,a.z);turnTo(a,tmp,dt);a.anim+=m*5.2;a.mvf=min(1,a.mvf+dt*4)}
          if(ready)go('walk');return;
        }
        // The walk. They keep a little ahead of her, and wait if she falls behind.
        const span=si-shoreI,g1=shoreI+floor(span*.3),g2=shoreI+floor(span*.62);
        if(part==='walk'){
          gate=g1;
          if(!asked||asked===1){if(tv.i>5&&dist(tv,h)<3){asked=2;partT=0;once('dog',{x:T.x+u.x*18,y:T.y,z:T.z+u.z*18},26,.42)}}
          if(asked===2){const k=unit(min(partT*3,(2.6-partT)*2.5));tv.k=k;tv.pose=k>.02?'ears16':null;if(partT>2.7){asked=3;tv.pose=null}}
          if(asked===3&&h.i>=shoreI-1){asked=4;say('H04')}
          if(h.i>=g1-.6&&calm()&&asked===4)go('ship');
        }else if(part==='ship'){   // H05: her palm on the rock
          gate=g1;h.pose='palm16';h.k=ease(partT/1.1);
          if(partT>.9&&asked===4){asked=5;say('H05a',.5,'H05b',()=>{tv.pose='laughOut16';tv.k=1;once2laugh();},1.15,'H05c',.5)}
          turnTo(tv,h,dt);
          if(asked===5&&partT>2&&calm()){tv.pose=null;h.pose=null;go('best')}
        }else if(part==='best'){   // H06: the player may ask one thing, or nothing
          gate=g2;
          if(!R.askedHowFar&&partT>1.2&&partT<9&&dist(P,h)<6&&calm()){prompt([['X','Ask how far']]);if(press(2)){R.askedHowFar=true;prompt([]);say('H06ask',.4,'H06a')}}else prompt([]);
          if(h.i>=g2-.6&&(partT>9||R.askedHowFar)&&calm()){prompt([]);go('name');say('H06b');R.heardName=true}
        }else if(part==='name'){
          gate=calm()&&partT>1?si:g2;
          if(gate===si&&asked!==9){asked=9;sing({open:false,vol:.16})}
          if(h.i>=si-.08){return caught()}
        }
        const lead=max(i,shoreI>0?0:0),far=i<h.i-7;
        if(part==='walk'||part==='best'||part==='name'){
          // They lead. If she gets in front of them they hurry past her, and she gives way.
          const v=far?0:i>h.i-1?3.5:2.05;easy(leg,part==='name'?.66:i>h.i-1.4?.36:.78);
          step(tv,min(max(lead+4.2,h.i+1.5),gate===si?si+2.4:gate+1.5),asked===2?0:v*1.12,dt);
          step(h,min(lead+2.6,tv.i-1.15,gate),asked===2?0:v,dt);
        }else{h.mvf=max(0,h.mvf-dt*4);tv.mvf=max(0,tv.mvf-dt*4);leg.pace=.6}
        lampSteps=i>shoreI-2?0:-1;
        slips(dt,leg);
        leg.hint=far?'They’ve stopped. Hesa is waiting for you.':weedT>.25?'Weed. Ease the stick.':part==='name'&&gate===si?'Hesa has started to hum.':'';
        leg.goal='Take them home by the shore';
      },
      // H07 to H09
      stone16(dt,leg){
        working(dt,leg);
        const t=age;
        rise(dt,.0058,.72);
        h.pose=h.pose==='caught16'||!h.pose?'caught16':h.pose;turnTo(h,t<6?P:tv,dt);
        if(t>1.1&&!asked){asked=1;say('H07a',.7,'H07b',.2,()=>{tv.run=1},1.6,'H07c')}
        kneelTavi(dt);
        if(asked===1&&t>9&&calm()){asked=2;say(.8,'H08')}
        const near=dist(P,S)<3.1;
        if(near&&!work&&t>10)R.near+=dt;
        if(!helped&&!R.used.length&&t>30&&calm()&&near){helped=true;say('help')}
        if(lampSteps<5.9&&t>40)lampSteps=min(5.9,lampSteps+dt*.16);
        if(leave(dt,leg))return;
        const done=R.used.length;
        if(asked===2&&calm()&&!work&&(done>=5||done>=3&&t>52||t>88)){R.talked=true;enter('choice16')}
      },
      // H10 to H13
      choice16(dt,leg){
        leg.goal='Her foot is caught';leg.hint='';kneelTavi(dt);
        rise(dt,asked>=8?.009:.0042,asked>=8?.96:.84);
        lampSteps=max(lampSteps,asked>=6?6:4);
        if(!asked){asked=1;say('H10a',.5,'H10b','H10c',.6,'H10d',()=>{tv.pose='held16';tv.up=1},1.1,'H10e',.5,'H10f',.7,'H11a',()=>{asked=3},2.6,'H11b',.3,'H11c',.4,()=>{asked=5},.6,'H12a',.4,()=>{asked=6},'H12b',.7,()=>{asked=8;R.open=1;ctx.checkpoint('choice16')})}
        if(tv.up){put16(tv,dt);turnTo(tv,h,dt)}
        if(strikeK<0&&dist(P,S)<4)gaze(dt,asked===6||asked===7?lamp:asked<8||openT<3?(talking==='Tavi'&&!tv.up?tv:mid):null,asked===6||asked===7?.2:1.42);
        if(asked>=3&&asked<5){faceK=min(1,faceK+dt*.8);h.pose='hideFace16';h.k=faceK;turnTo(h,tv,dt)}
        else if(asked>=5){faceK=max(0,faceK-dt);h.pose=faceK?'hideFace16':'caught16';h.k=faceK;turnTo(h,asked===6?lamp:P,dt);if(tv.pose!=='drop16')tv.pose='hugHer16'}
        else{h.pose='caught16';turnTo(h,tv.up?tv:P,dt)}
        if(asked>=8){
          openT+=dt;
          if(strikeK>=0)return blow(dt,leg);
          lampSteps+=dt*.44;
          const d=dist(P,tv),can=d<1.75&&!work;
          if(can){
            prompt([['X',R.pleas===1?'Pull her arm':R.pleas?'Say it again':'Talk to her'],['Y','hold   Hit her']]);
            if(press(2)&&calm()){R.pleas++;lampSteps+=4;say('ask'+min(3,R.pleas));feel(.08,.1,80)}
            if(down(3)){looked+=dt;if(looked>.55){strikeK=0;looked=0;prompt([]);queue.length=0}}else looked=max(0,looked-dt*2);
          }
          if(lampSteps>=30){prompt([]);return 'taken'}
        }
        if(leave(dt,leg))return;
      },
      // H14, H15
      carry16(dt,leg,i){
        easy(leg,.64);leg.goal='Get her off the rock';rise(dt,.004,1);
        if(!song&&!over&&age>2.2)sing({open:true,vol:.62,on(n,last){if(n<3||last)first(last?'song2':'song1')},end(){quiet=.001;men=true}});
        h.pose=men?h.pose:'sing16';h.k=1;turnTo(h,lamp,dt);
        // On the steps the lantern stops. It swings toward the singing. It goes the other way.
        if(lampStop===0&&age>5){lampStop=3.4;lampSteps=min(lampSteps,20)}
        if(lampStop>0){lampStop-=dt;if(lampStop<=0)lampStop=-1}
        else if(lampStop<0&&!men)lampSteps=min(30,lampSteps+dt*(gone(i)>.55?1.05:.4));
        if(song&&!song.stop&&lampSteps>=29.4&&song.n>=3)song.stop=true;
        const d=dist(P,S);
        if(!ground)R.cold+=dt*(live.sea>SEA+.45&&d<40?1:0);
        if(waking===0&&(d>13||age>19)&&calm()){waking=1;say('H15a')}
        if(waking===1&&age>26&&calm()){waking=2;say(1.2,'H15b')}
        if(quiet){quiet+=dt;if(quiet>7&&waking<3){waking=3;feel(.05,.05,120)}}
        if(waking===2&&!ground&&!quiet){shake=max(0,shake-dt);if(!shake){shake=.8+.7*c117H(floor(clock*3),1,2);P.yaw+=(c117H(floor(clock*7),5,1)-.5)*.1;feel(.12,.2,70)}}
        // Put her down, and she tries to go back.
        if(ground){
          leg.pace=1;
          const g=ground,back=dist(g,S);
          if(back>1.6){g.yaw=yaw(g,S);g.x-=sin(g.yaw)*dt*.46;g.z-=cos(g.yaw)*dt*.46}
          R.cold+=dt;
          if(lampSteps>=30&&dist(P,S)<16){prompt([]);return 'taken'}
          const near=dist(P,g)<2;
          prompt(near?[['X','Pick her up']]:[]);
          if(near&&press(2)){ground=null;prompt([]);feel(.2,.2,140)}
          else if(dist(P,g)>15){R.carriedTavi=false;R.left=true;put(tv,S.x+u.x*.7,S.z+u.z*.7,S);tv.pose='hugHer16';ground=null;prompt([]);sing(null);enter('left16');return}
        }else{
          prompt(waking===2&&!quiet?[['Y','Put her down']]:[]);
          if(waking===2&&!quiet&&press(3)){R.putDown++;ground={x:P.x-sin(P.yaw)*.9,z:P.z-cos(P.yaw)*.9,yaw:0};ground.yaw=yaw(ground,S)}
        }
        slips(dt,leg);
        // Standing in the open too long undoes what Hesa is doing.
        stillT=hypot(P.vx,P.vz)<.25&&hypot(inp.mx,inp.mz)<.1&&!ground&&d<26&&!men?stillT+dt:max(0,stillT-dt*2);
        if(stillT>16)return 'seen';
        if(lampSteps>=30&&d<12)return 'slow';
        leg.hint=weedT>.25?'Weed. Ease the stick.':stillT>8?'Someone on the rock will be seen.':lampSteps>23&&d<12?'The light is nearly at the rock. Keep going.':'';
      },
      // H16
      left16(dt,leg,i){
        leg.goal='Go home';leg.hint='';rise(dt,.004,1);
        h.pose='caught16';tv.pose='hugHer16';
        if(!asked){asked=1;sing({open:false,vol:.3,tavi:true})}
        if(!men){
          lampSteps=min(30,lampSteps+dt*(.5+.5*gone(i)));
          if(dist(P,S)<4.2&&lampSteps<27){R.turnedBack=true;R.left=false;sing(null);prompt([]);const k=lampSteps;enter('choice16',true);lampSteps=k;asked=8;tv.up=1;return}
          if(lampSteps>=30){men=true;partT=0;say(1,'H16a',.4,'H16b',.7,'H16c','H16d',2.4,'H16e',2.2,()=>{if(song)song.tavi=false},5,'H16f',()=>{sing(null)},4,()=>{over=true})}
        }else if(dist(P,S)<15&&!over)return 'taken';
        slips(dt,leg);
      }
    };
    function once2laugh(){once('goat',{x:tv.x,y:tv.y+1.4,z:tv.z},.01,0);try{fxN({f:1900,f2:900,d:.12,v:.1,t:'bandpass'});for(let n=0;n<4;n++)fxO({f:520-n*38,f2:430-n*34,d:.09,v:.085,dl:.05+n*.13,type:'triangle'})}catch(_){}}
    function caught(){
      put(h,S.x,S.z,P);h.y=S.y-SUNK;h.pose='caught16';along(tv,si+2.3);tv.pose=null;
      sing(null);once('stone-impact',stoneQ,16,.75,.55);try{fxO({f:74,f2:41,d:.7,v:.34,type:'sine'})}catch(_){}
      feel(.55,.2,260);R.sea=max(R.sea,SEA+.3);enter('stone16');
    }
    // Tavi runs back, gets down, and puts her arm in to the shoulder.
    function kneelTavi(dt){
      if(tv.up)return;
      const q=side(.68),x=q.x,z=q.z,d=hypot(x-tv.x,z-tv.z);
      if(!tv.run&&asked<2&&beat==='stone16'){turnTo(tv,h,dt);return}
      if(d>.08){const m=min(d,dt*3.4);tv.x+=(x-tv.x)*m/d;tv.z+=(z-tv.z)*m/d;tv.y=c117Gy(tv.x,tv.z);tv.anim+=m*5.2;tv.mvf=1;tv.pose=null;turnTo(tv,h,dt)}
      else{tv.mvf=0;turnTo(tv,h,dt);tv.pose=live.sea>SEA+.86?'hugHer16':'armIn16'}
    }
    // Tavi works from Lisuna's left or right, never between her and Hesa: the player has to see both faces.
    let sideA=null;const spot={x:0,z:0};
    function side(r){
      if(sideA==null){const p=c117Yaw(P.x-S.x,P.z-S.z);let best=-9;for(const o of [1.25,-1.25]){const a=p+o,g=groundY(floor(S.x-sin(a)*.9),floor(S.z-cos(a)*.9))+1,v=-abs(g-SEA)*2-sin(a)*u.x*.4-cos(a)*u.z*.4;if(v>best){best=v;sideA=a}}}
      spot.x=S.x-sin(sideA)*r;spot.z=S.z-cos(sideA)*r;return spot;
    }
    function put16(a,dt=1){const q=side(.46),k=min(1,dt*5);a.x+=(q.x-a.x)*k;a.z+=(q.z-a.z)*k;a.y=c117Gy(a.x,a.z)}
    // Her eyes go where a person's would, until the player looks somewhere else.
    let gy=NaN,gp=NaN,gazeOff=0;
    function gaze(dt,q,hgt,force=1){
      if(gy===gy&&(abs(P.yaw-gy)>.0004||abs(P.pitch-gp)>.0004))gazeOff=2.2;
      gazeOff=max(0,gazeOff-dt);
      if(q&&!gazeOff&&hypot(P.vx,P.vz)<.4){
        const dx=q.x-P.x,dz=q.z-P.z,a=c117Yaw(dx,dz),t=Math.atan2(sin(a-P.yaw),cos(a-P.yaw)),pt=clamp(Math.atan2(q.y+hgt-(P.y+1.27),hypot(dx,dz)),-.7,.6);
        const k=min(1,dt*1.7*force);P.yaw+=t*k;P.pitch+=(pt-P.pitch)*k;
      }
      gy=P.yaw;gp=P.pitch;
    }
    // ---------- what Lisuna tries ----------
    function options(){const o=[];for(const k of ['pull','pack','dig','pole','heave'])if(!R.used.includes(k)&&(k!=='heave'||R.used.length>=2)&&(k!=='pole'||R.used.length>=1))o.push(k);return o}
    function working(dt,leg){
      tilt=max(0,tilt-dt*1.6);settle=min(R.used.includes('heave')?1:0,settle+dt);
      const near=dist(P,S)<2.15,o=options();leg.goal='Her foot is caught';leg.hint='';
      const open=age>9.5&&asked>=1;
      if(age<8.5&&near)gaze(dt,h,1.42);
      if(!near||!open||!o.length){if(work){work='';workK=workHeld=0}prompt([]);return}
      if(!work&&(press(4)||press(5)))pick+=press(5)?1:-1;
      const id=work||o[(pick%o.length+o.length)%o.length],W=TRY[id];
      prompt([['X','hold   '+W.name],...(o.length>1&&!work?[['LB','Something else']]:[])]);
      if(down(2)){
        if(!work){work=id;workK=workHeld=0;strain(id,true)}
        workHeld+=dt;R.effort+=dt;leg.freeze=true;P.yaw+=Math.atan2(sin(eyesTo()-P.yaw),cos(eyesTo()-P.yaw))*min(1,dt*3);
        const before=workK;workK=min(1,workK+dt/W.T);
        if(floor(before*5)!==floor(workK*5))strain(id,false);
        if(id==='pole'||id==='heave')tilt=ease(workK)*(id==='pole'?1:.62);
        if(workK>=1)finish(id);
      }else if(work){workHeld=max(0,workHeld-dt*3);workK=max(0,workK-dt);if(!workHeld)work=''}
    }
    function eyesTo(){return c117Yaw(S.x-P.x,S.z-P.z)}
    function strain(id,start){
      feel(id==='pole'?.18:.1,id==='pole'?.3:.16,70);
      once(id==='dig'?'step-gravel':id==='pole'?'wood-tap':'water-hand',stoneQ,7,.34,.8+.3*c117H(floor(clock*9),3,3));
      if(start&&(id==='pull'||id==='heave'))try{HH.lisunaVoice?.cue('combat_struggle')}catch(_){}
    }
    function finish(id){
      R.used.push(id);work='';workK=workHeld=0;looked=0;
      if(id==='pull'){feel(.3,.4,160)}
      if(id==='dig'){R.handsTorn++;once('step-gravel',stoneQ,9,.6,.6)}
      if(id==='pole'){R.poleLeft=true;R.handsTorn++;tilt=0;once('wood-break',stoneQ,18,.95,.9);once('stone-impact',stoneQ,14,.6,.6);feel(.8,.5,240)}
      if(id==='heave'){R.handsTorn++;settle=0;once('stone-impact',stoneQ,16,.7,.5);feel(.5,.3,220)}
      // Hesa is always right, and always says so at once.
      first(.35,id);
    }
    // The other choice is walking.
    function leave(dt,leg){
      const d=dist(P,S);
      if(d>6&&beat==='choice16'&&asked>=8)prompt([]);
      if(d<(beat==='stone16'?13:10.5))return false;
      if(beat==='stone16'&&!helped){helped=true;first('help');return false}
      if(d<14&&beat==='stone16')return false;
      R.left=true;queue.length=0;line=null;caption();talking='';prompt([]);
      const k=max(lampSteps,beat==='stone16'?4:6);enter('left16');lampSteps=k;return true;
    }
    // One short blow, badly done. No sound but the sea.
    function blow(dt,leg){
      leg.freeze=true;strikeK+=dt/(strikeK<.5?.95:.55);
      const a=c117Yaw(tv.x-P.x,tv.z-P.z);P.yaw+=Math.atan2(sin(a-P.yaw),cos(a-P.yaw))*min(1,dt*6);P.pitch+=((strikeK<1?-.16:-.04)-P.pitch)*min(1,dt*4);
      if(strikeK>=.6&&tv.pose!=='drop16'){tv.pose='drop16';tv.k=0;feel(.35,.1,90)}
      if(tv.pose==='drop16')tv.k=min(1,tv.k+dt*1.5);
      if(strikeK>1){strikeK=1;liftK=min(1.6,liftK+dt*.55);h.pose='lift16';h.k=min(1,liftK);turnTo(h,tv,dt);
        if(liftK>1.1)veil.style.opacity=unit((liftK-1.1)*2.5);
        if(liftK>=1.6){R.carriedTavi=true;R.left=false;strikeK=-1;enter('carry16')}}
      return;
    }
    // Half a stick is half the pace. The walk's own curve squares it, which at these speeds is standing still.
    function easy(leg,base){const raw=min(1,hypot(inp.mx,inp.mz)/(leg.pace||1));leg.pace=min(.99,base/Math.sqrt(max(raw,.3)))}
    function slips(dt,leg){
      if(slipT>0){slipT-=dt;leg.freeze=true;return}
      const v=hypot(P.vx,P.vz),fast=v>(beat==='carry16'?.8:1.22);   // a full throw of the stick, at the speed each walk allows
      const on=weed(floor(P.x),floor(P.z))&&P.y<SEA+1.2;
      weedT=on&&fast?weedT+dt:max(0,weedT-dt*.7);
      if(weedT>.25&&weedT-dt<=.25)feel(.12,.22,90);
      if(weedT>(beat==='carry16'?1.25:.8)){
        weedT=0;slipT=1.7;P.vx=P.vz=0;once(live.sea>SEA+.4?'splash-entry':'step-water',here,8,.8);feel(.6,.4,260);
        if(beat==='carry16'&&!ground){R.falls++;R.cold+=12}
      }
    }
    // ---------- beats ----------
    function enter(id,keep){
      const water=R.sea;beat=id;age=0;asked=0;STATS.beat=id;prompt([]);work='';looked=0;
      if(!keep){part='';partT=0;helped=false;faceK=0;liftK=0}
      if(id==='carry16'){waking=0;quiet=0;men=over=false;lampStop=0;stillT=0;ground=null;veil.style.opacity=1;setTimeout(()=>{veil.style.opacity=0},420);const q=foot(S.x+u.x*1.5,S.z+u.z*1.5)||homeward[1];island.place({x:q.x,y:max(q.y,SEA+.02),z:q.z});P.yaw=c117Yaw(u.x,u.z);P.pitch=-.06}
      if(id==='left16'){men=over=false}
      R.sea=water;ctx.checkpoint(id);
    }
    // Resume at the start of the beat that was playing.
    function set(id){
      beat=id;STATS.beat=id;age=0;asked=0;barK=id==='bar16'?0:1;
      if(R.sea==null)R.sea=SEA+.16;
      if(id==='bar16'){lampSteps=-1;return}
      put(h,S.x,S.z,w0);h.y=S.y-SUNK;h.pose='caught16';
      put(tv,S.x+u.x*2.3,S.z+u.z*2.3,S);
      if(id==='stone16'){R.sea=clamp(R.sea,SEA+.3,SEA+.42);R.used.length=0;R.poleLeft=false;lampSteps=0}
      if(id==='choice16'){R.sea=clamp(R.sea,SEA+.7,SEA+.86);lampSteps=R.open?6:4;tv.run=1;if(R.open){asked=8;tv.up=1;put16(tv);tv.yaw=yaw(tv,S);tv.pose='hugHer16'}}
      if(id==='carry16'){R.carriedTavi=true;R.sea=clamp(R.sea,SEA+.84,SEA+.95);lampSteps=16}
      if(id==='left16'){R.left=true;R.sea=clamp(R.sea,SEA+.5,SEA+.95);lampSteps=8;put16(tv);tv.yaw=yaw(tv,S)}
      lamp.x=way[0].x;lamp.y=way[0].y+1;lamp.z=way[0].z;for(let k=0;k<20;k++)lampTo(.3);
    }
    function close(){
      sing(null);solo?.close();duo?.close();for(const k in shots)try{shots[k].audio.pause()}catch(_){}
      ui.remove();document.body.classList.remove('steps16on');el('article').style.display='';live=null;
    }
    function fail(text,again){
      R.fails++;close();
      ctx.scene('Mission failed','Lisuna',text,'fear',[['Go back',()=>play(ctx,env,again)]]);
    }
    function walk(id){
      set(id);
      const q=id==='bar16'?T:id==='left16'?homeward.find(p=>dist(p,S)>10.5)||homeward[1]:foot(S.x+u.x*1.5,S.z+u.z*1.5)||homeward[1];
      if(resume!==id||id==='bar16'&&!R.started){R.started=1;ctx.checkpoint(id)}
      ctx.travel('steps16',E,{from:{x:q.x,y:max(q.y,SEA+.02),z:q.z},route:id==='bar16'?whole:homeward,chapter:'LISUNA · THE GOAT CLIFFS',goal:'',hint:'',tod:.862,noPin:true,free:true,reach:2.6,climb:.35,
        actor:self,cast:draw,tick,hold:()=>beat==='bar16'||beat==='stone16'||beat==='choice16'||beat==='carry16'&&(!!ground||waking<3)||beat==='left16'&&!over
      },r=>{
        if(r==='taken')return R.carriedTavi?fail('I put her down. They were on the rock before I could lift her again.','carry16'):fail(R.left?'I went back down. They were already on the rock.':'I stood there too long. They were on the rock before I moved.','choice16');
        if(r==='seen')return fail('I stopped in the open. The lantern turned round.','carry16');
        if(r==='slow')return fail('I was still on the rock when the light came down onto it.','carry16');
        home();
      });
      if(id!=='bar16'){P.yaw=id==='left16'||id==='carry16'?c117Yaw(u.x,u.z):c117Yaw(S.x-P.x,S.z-P.z);P.pitch=-.3}
    }
    // ---------- H17, H18: two bowls. Through her own eyes, as the script has it (C09): he looks at her, then behind her, and
    // the shot holds for as long as he goes on looking behind her ----------
    function home(){
      close();R.leg='home16';ctx.checkpoint('home16');
      const q=lastTrees(L,dry),a=yaw(q,L.start)+PI,sa=sin(a),ca=cos(a),f={x:q.x-sa*2.15,z:q.z-ca*2.15};f.y=c117Gy(f.x,f.z)+.02;   // she comes up from the shore, and the shore is what he looks at
      at(f,q);
      const sy=c117Gy(q.x,q.z),tx=q.x+ca*.98-sa*.12,tz=q.z-sa*.98-ca*.12,ty=c117Gy(tx,tz),aim={x:0,y:0,z:0};
      let down=false,said=0,had=true;
      const G={yaw:0,tilt:0,last:0},turn=(y,l,dt)=>{const e=1-Math.exp(-dt*3.4);G.yaw+=(y-G.yaw)*e;G.tilt+=(l-G.tilt)*e};
      stage(H=>{
        const t=performance.now()/1000,dt=min(.1,max(0,t-G.last)),b=H.beat;G.last=t;had=R.carriedTavi;
        const took=down&&b>2.7,sway=S.reduce?0:1,e=down?ease(min(1,b/1.4)):0;
        // where he looks
        if(!said){if(b<1.5)turn(0,.3,dt);else if(had&&b<3)turn(.13,.34,dt);else turn(had?-.44:.36,.1,dt)}   // at her; at who is on her back; then behind her, and he stays there
        else if(down)had?turn(took?-.1:-.72,took?-.22:.04,dt):turn(.02,-.3,dt);
        else if(R.said==='silence')had?turn(.13,.34,dt):turn(0,b<3.4?.32:-.24,dt);
        else turn(R.said==='lie'&&had&&b>1.8?.13:0,.32,dt);
        const soren=c117Cast('Soren Moss',q.x,sy,q.z,a,down?(had?(took?'bowls16':'passBowl16'):'straighten16'):'bowls16',{k:e,talk:H.talk('Soren'),look:G.yaw,tilt:G.tilt,held:down&&had&&!took?{hand:'r',m:'barley16',off:[0,-.085,0],upright:true}:undefined});
        if(said||b>3)HH.encounterTakes.face(soren,'sad',b,down?.7:.45,0);
        for(let n=0;n<2;n++){
          if(down&&had&&(took||n===0))continue;
          const bx=q.x-sa*.54+ca*(n?.17:-.17),bz=q.z-ca*.54-sa*(n?.17:-.17),by=c117Gy(bx,bz);
          c117Put('barley16',c117TRS(bx,by,bz,0,0,0,1));c117Put('cloth16',c117TRS(bx,by,bz,.4+n*.3,0,0,1),{tint:[.74,.68,.58]});
        }
        const me=c117Cast('Lisuna',P.x,P.y,P.z,a+PI,down?'kneel':had?'tote16':'watch',{talk:H.talk('Lisuna')});me.eyes16=true;
        if(had&&!down)c117Cast(TN,P.x+sin(a+PI)*.08+cos(a+PI)*.08,P.y+.14,P.z+cos(a+PI)*.08-sin(a+PI)*.08,a+PI,'back16',{airborne:true,k:.2,talk:H.talk('Tavi')});
        else if(had){const c=c117Cast(TN,tx,ty,tz,a+(took?.28:.06),took?'lap16':'slump16',{talk:H.talk('Tavi'),look:took?.1:-.62,held:took?[{hand:'l',m:'barley16',off:[0,-.085,0],upright:true},{hand:'r',m:'barley16',off:[0,-.085,0],upright:true}]:undefined});HH.encounterTakes.face(c,'sad',b,.8,0)}
        // before light: the sky on their faces, and a little of the houses' fire behind him
        c117Light(q.x-sa*1.5-ca*1.1,sy+1.8,q.z-ca*1.5+sa*1.1,5,[.66,.74,1],1.25,false);
        c117Light(q.x+sa*.5-ca*1.3,sy+1.15,q.z+ca*.5+sa*1.3,2.6,[1,.6,.32],.55,false);
        const side=e*.46*(had?1:0);
        aim.x=q.x-sa*.12+ca*side;aim.y=sy+.24+.08*e;aim.z=q.z-ca*.12-sa*side;
        H.camera(P.x+sa*.1+ca*(.014*sin(t*.8)*sway),P.y+1.39-(had?.4:.5)*e+.008*sin(t*2.1)*sway,P.z+ca*.1-sa*(.014*sin(t*.8)*sway),aim);
      },.968,true);
      const S1=(title,who,text,mood,opts)=>ctx.scene(title,who,text,mood,opts);
      const end=()=>{story.wakes16='mission';ctx.finish()};
      if(R.carriedTavi)S1('Two bowls','Soren','He’s sitting on the ground at the last trees. Two bowls, with cloths on them to keep them warm. He looks at me, and at who’s on my back. Then he looks behind me.\n\n“Where is the other one?”','grief',ways());
      else S1('Two bowls','Soren','He’s sitting on the ground at the last trees. Two bowls, with cloths on them to keep them warm. He looks at me. Then he looks behind me.\n\n“They’re slow. Hesa counts the steps.”\n\nHe goes on looking.','grief',ways());
      function ways(){return [['Tell him what happened',truth],['Lie to him',lie],['Say nothing',silent]]}
      function truth(){R.said='truth';said=1;
        S1('Two bowls','Lisuna',R.carriedTavi?'“Her foot was caught. She told me to take Tavi. I hit Tavi, and I took her.”':'“Her foot was caught. Tavi wouldn’t leave her. I left them there.”','grief',[['Wait',after]])}
      function lie(){R.said='lie';said=1;
        S1('Two bowls','Lisuna',R.carriedTavi?'“She fell. We couldn’t find her.”\n\nTavi is on my back. I can feel her breathing. She’s listening.':'“They weren’t there. The store was empty.”','grief',[['Wait',after]])}
      function silent(){R.said='silence';said=1;
        if(R.carriedTavi)S1('Two bowls','Tavi','“Her foot was in the stones. She told her to hit me. She hit me.” She has to stop to find the words. “She was singing. Then she wasn’t.”','grief',[['Wait',after]]);
        else S1('Two bowls','Soren','I can’t make my mouth do it. He looks at my face for a while, and then he stops looking behind me.\n\nHe doesn’t ask twice.','grief',[['Wait',after]])}
      function after(){
        down=true;
        if(R.carriedTavi)S1('Two bowls','Tavi','He holds one out to her. She won’t take it.\n\nThen she takes both.','grief',[['Go in',end]]);
        else S1('Two bowls','Soren',R.said==='lie'?'He nods. He puts the cloths straight.\n\n“Then I’ll come down tomorrow.”':'He puts the cloths straight. He doesn’t get up.','grief',[['Go in',end]]);
      }
    }
    if(resume==='home16')home();else walk(LEGS.has(resume)?resume:'bar16');
  }
  function settings16(){return S}
  // The sisters are not stock villagers. The passers-by's small talk gave Hesa "Your goat was in my cabbages!" on landing
  // day (pad run, 23 Dec), and newborns and heirs could be given either name.
  if(typeof convStart==='function'){const old=convStart;convStart=function(a,b){for(const e of [a,b])if(HH.two1125?.rec?.(e)?.two1125)return;return old.apply(this,arguments)}}
  if(typeof ST115_ISLAND_NAMES!=='undefined')for(const [n,o] of [['Tavi','Taya'],['Hesa','Ilen']]){const i=ST115_ISLAND_NAMES.indexOf(n);if(i>=0)ST115_ISLAND_NAMES[i]=o}
  return {owns:leg=>LEGS.has(leg),first:'bar16',due,play,locate,sisters,held,fresh,lookout,lastTrees,clear,
    waits:()=>{try{return held()&&!CAMP70.twoSteps16&&HH.whoWakes16.possible()}catch(_){return false}},   // the family's try is this night, not 055l's
    voice:{box:voiceBox,note,CALL,BEAT},stats:()=>({...STATS}),state:()=>live?.state?.()||null,fast:n=>live?.fast?.(n),
    after(story){HH.stepsAfter16?.settle(story)},mateoLine(){return HH.stepsAfter16?.mateoLine?.()||''},LINES:N,TRY};
})();
