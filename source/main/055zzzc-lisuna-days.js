/* =====================================================================================================================
   055zzzc LISUNA_DAYS (HH.lisunaDays): Lisuna's act goes on after the first oar, for two more days, in the same world.
   What:
     - Day two, first light: she looks for Aulinai's prints. They lead uphill to Oren Clay's goat fold. Inside, Oren is
       feeding Oswin Reed, his partner, Dara's brother, the ferryman the ledger says came back empty, turned. A cloth on
       Oren's forearm is wet through. The barefoot walker Ivo heard on the cliff path last night was Oswin, not Aulinai.
     - She keeps the secret (and promises to walk Asha the long way at dusk, because Asha's water path runs under the
       fold), or she tells Dara, and must tell it with the right ending: only what she saw.
     - A free interval: the day is hers. She walks where she likes, with no steering, and starts the next objective at
       its marker. If she goes back to the first strand she can find Aulinai (no marker, no hint; the only way to know).
     - After the optional Sisters encounter, walk Asha home on Day 2 the long way (stay with her: she carries a full
       jar; leave her and she takes the short way under the fold, and someone is bitten, Asha or Lisuna), or lead Oswin
       on a rope to the treeline at dawn on Day 3 with Oren and Dara (hurry and he balks; three failures offer Oren's pace).
     - Day three, Ralena answers what happened. Lisuna goes after Mateo before the story rewinds to his landing.
     - Later, in Mateo's time, once the island's clock has passed those days, Oren, Asha and Dara remember it in Keilan
       (KEILAN72 phrases, remember68, event71), and Aulinai's body carries Lisuna's cape if she covered her face.
       Told: Dara named Oswin at the treeline, so his voice at the Potter's House and the Reed House (033, S118) falls
       quiet (Jessie, 18 Dec). Kept: the peg comes out some nights and the voice still comes. Whoever Oswin bit under
       the fold carries the infection from that night (PALEBITE16, 055zzzd).
   Why: docs/LISUNA-HANDOFF.md, first unfinished story task and checkpoints 2 to 4 (Jessie's constraints there).
   Research: docs/LISUNA-DAYS.md (the fold: dry-stone corrals and cave pens [S]; Pale canon from the Game Bible 119.5 and
   story/cast.json [S]; everything else marked [G] and flagged for Jessie).
   Clock: the game's hour is phaseOf(tod)*24+6 (001), so tod 0 is 06:00 and 0.6 is 18:00. First light 06:40 (0.035),
   the fold 07:15, Dara 08:00, the free afternoon 15:00 to 16:30, dusk at the spring 18:10 (0.608), Asha home 19:15,
   before first light 05:35 (0.985), the treeline at 06:05 (0.004), Ralena by the fire 21:35 (0.72).
   Frame rules: companions follow a typed-array breadcrumb ring (no per-frame arrays); the scene props are four tiny
   meshes built once; all of it runs only while the opening owns the clock.
   ===================================================================================================================== */
HH.lisunaDays=(()=>{
  const LEGS=new Set(['search','dara','spring','dusk','escort','longway','rescue','treeline','night16','hunt16','later16']);
  // Poses on the shared rig through the cinema pose layer (poseBones:pose, 031). Hand-built until Jessie's clips arrive.
  C117_POSE.feed16=(A,D,k,t)=>{C117_POSE.kneel(A,D);A.ra=.95;A.rf=.35;A.rz=.08;A.la=.55;A.lf=1.5;A.lz=-.25;A.T1[0]=-.3;A.H1[0]=-.32+Math.sin(t*.9)*.03};
  C117_POSE.offer16=(A,D,k,t)=>{
    C117_POSE.feed16(A,D,k,t);
    A.ra=.62+.4*k;A.rf=1.22-.82*k;A.T1[0]=-.12-.19*k;
    A.H1[1]=-.32*(1-k);A.H1[0]=-.19+.085*Math.sin(t*1.7);
  };
  C117_POSE.wall16=(A,D,k,t)=>{
    C117_POSE.watch(A,D,k,t);
    A.T1[2]=-.24*k;A.T1[0]=-.16;A.ra=.51;A.rf=.98;A.rz=.22;A.H1[1]=.35*k;
  };
  C117_POSE.gnaw16=(A,D,k,t)=>{C117_POSE.sit(A,D);A.la=A.ra=1.05;A.lf=A.rf=2.05;A.lz=-.2;A.rz=.2;A.T1[0]=-.42;A.H1[0]=-.3+Math.sin(t*9)*.035;A.H1[1]=Math.sin(t*1.7)*.08};
  C117_POSE.receive16=(A,D,k,t)=>{
    C117_POSE.sit(A,D);
    A.la=.46+.35*k;A.ra=.53+.29*k;A.lf=1.45-.48*k;A.rf=1.23-.4*k;
    A.lz=-.14;A.rz=.16;A.T1[0]=-.08-.2*k;A.H1[0]=-.25+.12*k+.025*Math.sin(t*3);
  };
  // Down on the ground against the wall, where the rope has pulled him: knees half up, feet flat, hands lying where they fell.
  C117_POSE.pulled16=(A,D,k,t)=>{const u=clamp(k,0,1),e=u*u*(3-2*u);A.P0[0]=D.legLen*(.62-.45*e);A.P0[1]=.16*(1-e)+.10*e;A.legs=[1.1+.98*e,-1.25-.22*e,.95+1.0*e,-1.2-.16*e];A.la=.9-1.02*e;A.ra=.8-.88*e;A.lf=.5-.1*e;A.rf=.45;A.lz=.16;A.rz=-.18;A.T1[0]=-.12*(1-e)+.12*e;A.H1[0]=.10+.10*Math.sin(e*3.14);A.H1[1]=Math.sin(t*.6)*.3*e};
  C117_POSE.tied16=(A,D,k,t)=>{C117_POSE.sit(A,D);A.la=A.ra=-.32;A.lf=A.rf=.45;A.lz=.1;A.rz=-.1;A.T1[0]=.08;A.H1[0]=.12;A.H1[1]=Math.sin(t*.6)*.35};
  C117_POSE.bite16=(A,D,k,t)=>{A.P0[0]=D.legLen*.7;A.legs=[.9,-1.4,.1,-.5];A.T1[0]=-.7;A.la=A.ra=1.2;A.lf=A.rf=.9;A.lz=-.15;A.rz=.15;A.H1[0]=.25+Math.sin(t*11)*.05};
  C117_POSE.ferry16=(A,D,k,t)=>{
    C117_POSE.watch(A,D,k,t);
    A.T1[0]=-.15;A.ra=.95+.23*k;A.rf=1.1-.6*k;A.rz=.22;A.H1[1]=-.18;
  };
  C117_POSE.hear16=(A,D,k,t)=>{
    C117_POSE.bite16(A,D);
    A.T1[0]+=.55*k;A.H1[0]=.17+.06*Math.sin(t*3);
    A.H1[1]=-.74*k;A.T1[1]=-.38*k;A.ra-=.64*k;A.la-=.51*k;
  };
  C117_POSE.drawBack16=(A,D,k,t)=>{
    C117_POSE.kneel(A,D);
    A.T1[0]=.15-.18*k;A.H1[1]=.31*k;A.H1[0]=.12;
    A.la=.7;A.lf=1.5;A.lz=.21;A.ra=.8-.55*k;A.rf=1.38;A.rz=-.21;
  };
  C117_POSE.clutch16=(A,D,k,t)=>{C117_POSE.kneel(A,D);A.la=.9;A.lf=1.9;A.lz=-.55;A.ra=.55;A.rf=.5;A.T1[0]=-.45;A.H1[0]=-.2+Math.sin(t*5)*.02};
  // Keep the right elbow under the load and leave the captured steps intact.
  C117_POSE.jar16=(A,D,k,t)=>{
    A.T1[2]+=.065;A.T1[1]*=.55;
    A.ra=.38+.045*Math.sin(t*4)*k;A.rf=1.28;A.rz=.27;
    A.la=.29+.04*Math.sin(t*4+.9)*k;A.lf=1.37;A.lz=-.09;
  };
  C117_POSE.share16=(A,D,k,t)=>{
    C117_POSE.jar16(A,D,0,t);
    A.ra+=.42*k;A.rf-=.31*k;A.rz=.1;
    A.T1[0]=-.12*k;A.H1[0]=-.21+.19*k;
  };
  C117_POSE.rope16=(A,D,k,t)=>{
    A.T1[0]+=.21*k;A.ra=.63+.27*k;A.rf=1.02-.72*k;A.rz=.13;
    A.H1[0]=-.12-.15*k;A.la=.24-.21*k;A.lf=.68;
  };
  C117_POSE.lamp16=(A,D)=>{A.ra=.55;A.rf=1.05;A.rz=.18};
  // Changes nothing: lets look117 turn a walking companion's head toward whoever she is talking to (055zzze).
  C117_POSE.heed16=()=>{};
  // [S] Art brief, Pale behaviour: "copy a work motion with empty hands (washing a bowl, tying a knot ...)". [G] Oswin was the
  // ferryman: at the trees his empty hands tie the ferry knot Dara still ties on her post, two passes, then a pull.
  C117_POSE.knot16=(A,D,k,t)=>{
    const c=(t*.62)%1,tie=c<.72,ph=c/.72*Math.PI*4,pull=tie?0:Math.sin((c-.72)/.28*Math.PI);
    A.la=.95+(tie?Math.sin(ph)*.13:0);A.ra=.95+(tie?Math.sin(ph+Math.PI)*.13:0);
    A.lf=A.rf=1.85-pull*.6;A.lz=-.22-pull*.25;A.rz=.22+pull*.25;
    A.T1[0]=(A.T1[0]||0)+.08;A.H1[0]=.38;A.H1[1]=Math.sin(t*.4)*.06;
  };
  // Reading the ash. The reach settles, then she hears the answer uphill.
  C117_POSE.trace16=(A,D,k,t)=>{
    C117_POSE.kneel(A,D);
    const reach=Math.sin(Math.PI*Math.min(1,k/2.4)),listen=Math.min(1,Math.max(0,k-1.65));
    A.T1[0]=-.36-.41*reach+.18*listen;A.H1[0]=-.32+.48*listen;
    A.H1[1]=-.44*listen;A.la=.48;A.lf=1.05;A.lz=.19;
    A.ra=.39+.21*reach;A.rf=1.12-.93*reach;A.rz=-.18;
    A.T1[1]=-.1*reach+.13*listen;
  };
  // A bare foot pressed into a thin spill of ash: one mesh per foot, baked once. Only the nearby dry section of the trail is drawn.
  // Until 27 Dec it was ten ovals and a cream sliver. Now one skin of ash that dips: heel, the outer edge, the ball, five toes; the
  // pressed ash is packed and darker, pushed up a little round the foot, and the spill thins out into the ground [G]. She walks on the
  // outside edge of her feet (Ivo says so), so that side goes deepest.
  function sole(d,side){
    if(!HH.sheet16)return;
    const oval=(x,z,cx,cz,rx,rz)=>{const u=(x-cx)/rx,v=(z-cz)/rz,l=Math.hypot(u,v);return (l-1)*Math.min(rx,rz)},   // near enough a distance, in metres
      join=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25},
      TOE=[[-.036,-.122,.0135,.017],[-.013,-.131,.0095,.012],[.006,-.127,.0088,.011],[.022,-.118,.0082,.010],[.036,-.106,.0078,.009]];
    const foot=(x,z)=>{let a=join(oval(x,z,.004,.086,.029,.037),oval(x,z,.020,.022,.020,.060),.030);a=join(a,oval(x,z,-.004,-.052,.044,.036),.034);for(const t of TOE)a=Math.min(a,oval(x,z,...t));return a},
      n=(x,z,k)=>vn82(x*k+31,2.7,z*k+7),ss=(a,b,v)=>{v=Math.max(0,Math.min(1,(v-a)/(b-a)));return v*v*(3-2*v)};
    const at=(u,v)=>{const a=(u-.5)*2,b=(v-.5)*2,w=Math.atan2(b,a),r=1+.34*(vn82(Math.cos(w)*1.7+9,4.4,Math.sin(w)*1.7+3)-.5)+.14*(vn82(Math.cos(w)*6+2,8.1,Math.sin(w)*6)-.5);
      return[-a*Math.sqrt(1-b*b/2)*.135*r,b*Math.sqrt(1-a*a/2)*.225*r-.018,Math.max(Math.abs(a),Math.abs(b))]};
    const pt=(u,v)=>{const [x,z,e]=at(u,v),q=foot(x*side,z),down=ss(.002,-.011,q),deep=.0085+.004*ss(-.02,.035,x*side)+.002*ss(.05,.09,z);
      return[x,.011-deep*down+.0032*Math.exp(-Math.pow((q-.006)/.006,2))+(n(x,z,95)-.5)*.0028*(1-.6*down)+(n(x,z,24)-.5)*.005-.036*Math.pow(e,5),z]};
    const tone=(u,v)=>{const [x,z,e]=at(u,v),q=foot(x*side,z),down=ss(.003,-.007,q),wall=Math.exp(-Math.pow((q+.003)/.0045,2)),g=.80+.30*n(x,z,150)+.22*(n(x,z,38)-.5),coal=ss(.70,.80,n(x+5,z,210))*(1-down*.5),
      out=ss(.42,.86,e+.55*(n(x,z,60)-.5)),A=[.205,.182,.163],B=[.088,.073,.063],D=[.070,.058,.050];
      return[0,1,2].map(i=>{let c=A[i]+(B[i]-A[i])*down;c*=g*(1-.34*wall);c+=(.045-c)*coal*.8;return c+(D[i]*g-c)*out})};
    HH.sheet16(d,60,92,pt,tone);
  }
  C117_BUILD.ashLeft16=d=>sole(d,-1);
  C117_BUILD.ashRight16=d=>sole(d,1);
  // The fold wall, built once as one mesh.
  // [S] Dry stone is laid without mortar or any binder ("albarrada" or "pared seca"); small stones and flakes ("ripio")
  //     are wedged between the stones to steady them; how wide a wall is depends on its use (Acosta Trujillo, El arte de la
  //     piedra seca en Canarias, UPV). The biggest stones go at the bottom, with smaller ones as wedges (Consumer.es).
  //     The upper courses rise while the back is filled with rubble (Gremi de Margers, same search).
  // [S] A gambuesa wall is a double dry-stone wall about a metre high (Bethencourt Alfonso, via RAE "gambuesa").
  // [G] As built here:
  //     - two faces of flat basalt in four courses, lower and thinner as they rise;
  //     - joints broken from course to course, with a wedge in some joints;
  //     - an occasional red scoria stone;
  //     - a cope of through-stones across the top, closing the rubble fill;
  //     - the gap's ends finished with long stones laid through the wall.
  //     The ring keeps the old radius (2.3 m) and height (about a metre), so the staging and the lens rules still hold.
  // Docs: docs/LISUNA-DAYS.md section 3, docs/CINEMATIC-EMOTION.md.
  C117_BUILD.stoneRing16=d=>{
    const R=2.3,A0=.36,A1=Math.PI*2-.36,H=c117H;
    // [bottom, top, stone length, wall thickness]. The bottom course runs 0.9 m into the ground for slopes.
    const COURSE=[[-.9,.27,.62,.62],[.27,.5,.54,.58],[.5,.7,.47,.53],[.7,.86,.41,.49]];
    const col=(k,s)=>{const r=H(k,s,5),v=(H(s,k,7)-.5)*.07;const b=r<.1?[.37,.25,.19]:r<.32?[.31,.29,.27]:[.235,.215,.2];return [b[0]+v,b[1]+v,b[2]+v*.8]};
    for(let c=0;c<COURSE.length;c++){
      const [y0,y1,len,T]=COURSE[c];
      for(const side of [1,-1]){
        const r=R+side*(T/2-.13),arc=(A1-A0)*r;let s=c%2?-len*.5:0,n=0;
        while(s<arc){
          const l=len*(.72+H(c,n,side+3)*.56),a=Math.max(0,s),b=Math.min(arc,s+l);s+=l;n++;
          if(b-a<.14)continue;
          const am=A0+(a+b)/2/r,seed=c*997+n*31+(side>0?0:500),jut=(H(seed,1,2)-.5)*.035*side,h=(y1-y0)-.018;
          mbBox(d,Math.sin(am)*(r+jut),(y0+y1)/2,Math.cos(am)*(r+jut),(b-a)-.026,h,.26,col(seed,c),am,(H(seed,2,2)-.5)*.05,(H(seed,3,2)-.5)*.07,seed);
          if(c>0&&b<arc-.1&&H(seed,4,2)<.38){
            const aj=A0+b/r,rj=r+side*.12;
            mbBox(d,Math.sin(aj)*rj,y0+h*(.3+H(seed,5,2)*.45),Math.cos(aj)*rj,.07,.055,.1,col(seed+1,9),aj+.5,0,.35,seed+7);
          }
        }
      }
    }
    // The cope: through-stones laid across the top of the wall.
    {let s=0,n=0;const arc=(A1-A0)*R;while(s<arc-.12){const w=.3+H(n,8,1)*.12,am=A0+(s+w/2)/R,seed=4000+n;s+=w+.012;n++;
      mbBox(d,Math.sin(am)*R,.92+H(seed,1,1)*.025,Math.cos(am)*R,.55+H(seed,2,1)*.06,.11+H(seed,3,1)*.03,w,col(seed,4),am-Math.PI/2,(H(seed,4,1)-.5)*.06,(H(seed,5,1)-.5)*.05,seed)}}
    // The ends of the gap: long stones laid through the wall, one per course, so the opening does not show the rubble fill.
    for(const [a,k] of [[A0+.07,1],[A1-.07,-1]])for(let c=0;c<COURSE.length;c++){
      const [y0,y1,,T]=COURSE[c],seed=5000+c*7+(k>0?0:3);
      mbBox(d,Math.sin(a)*R,(y0+y1)/2,Math.cos(a)*R,T+.04,(y1-y0)-.016,.3,col(seed,c),a-Math.PI/2,0,(H(seed,1,1)-.5)*.05,seed);
    }
  };
  // post16, the tethering post, and the stone by it: 055zzzzzzq.
  C117_BUILD.band16=d=>{
    // Strips of worn cloth wound round the wrist, each turn over the edge of the last, a little uneven; the blood has come
    // up through the middle of it, dark and brown at its edges, and the end is tucked under. Drawn as a surface 40 round.
    const lay=(u,v)=>{const t=(v*5.2+u)%1;return .0012+.0034*Math.min(1,t*5)*(1-.35*t)};
    const at=(u,v)=>{const a=u*6.28319,rr=.0365+.0055*v+lay(u,v)+.0012*vn82(u*9,3.1,v*14);return[Math.sin(a)*rr*1.12,-.015+.125*v,Math.cos(a)*rr*.94]};
    const col=(u,v)=>{const a=u*6.28319,t=(v*5.2+u)%1,e=t<.10?.62:1,w=(.86+.22*vn82(u*46,1.3,v*60))*e,
      s=Math.max(0,Math.min(1,1.35-Math.hypot((((a-3.1+9.4248)%6.28319)-3.14159)*.62,(v-.50)*2.7)*1.35+.9*(vn82(u*7,8.2,v*7)-.5))),q=s*s*(3-2*s),rim=q>.12&&q<.55?.82:1;
      return[(.255*(1-q)+.110*q)*w*rim,(.205*(1-q)+.022*q)*w*rim,(.145*(1-q)+.016*q)*w*rim]};   // unwashed wool, not bleached linen: it was the brightest thing at dawn
    mbGrid(d,40,26,at,col);
    for(let i=0;i<2;i++){const z=-.030-.008*i,x=.012-.02*i;mbCyl(d,[x,.030+.02*i,z],[x+.010,.004+.018*i,z-.014],.0050,.0022,5,[.34,.28,.20],true)}
  };
  // bowl16, the clay bowl Oren feeds him from: 055zzzzzzq, with the fold's wall.
  // A plant's gather prompt ("Dig bracken root") is world UI; it has no place over Lisuna's scenes.
  if(typeof findGather119==='function'){const g=findGather119;findGather119=function(){if(HH.islandNight?.active)return null;return g.apply(this,arguments)}}
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),yaw=(a,b)=>c117Yaw(b.x-a.x,b.z-a.z);
  const pt=i=>({x:i%SX+.5,z:Math.floor(i/SX)%SZ+.5,y:Math.floor(i/(SX*SZ))+.02});
  function dry(x,z){
    x=Math.floor(x);z=Math.floor(z);if(x<4||z<4||x>=SX-4||z>=SZ-4)return null;
    const y=groundY(x,z)+1;if(y<=SEA+2||!standOK(x,y,z)||waterAt(x+.5,y,z+.5))return null;
    return {x:x+.5,y:y+.02,z:z+.5};
  }
  function reachable(a,b){
    const ids=findPath(a.x|0,a.y|0,a.z|0,nearGoal(b.x|0,b.z|0,b.y|0,2),b.x|0,b.y|0,b.z|0,20000);
    return !!ids?.length;
  }
  // A clear view for a scene: no voxel at the lens, no trunk at or in front of it, line of sight to the subject.
  // Searched once per scene and cached; the shot then holds still, like the reshot supper (119.2).
  const views=new Map();let ring=null,flora=[],houses=[],hidden=[],live=null;
  const SIDES16=[1,-1];
  const BAND_HELD={hand:'l',m:'band16'},FEED_HELD=[BAND_HELD,{hand:'r',m:'bowl16',off:[0,-.093,0],upright:true}],JAR_HELD={hand:'r',m:'workJug19',off:[0,-.085,0],upright:true,grip:.36};
  // Scratch points, reused every frame: the subject, the look point, and up to two actors the lens must also see.
  const T={x:0,y:0,z:0},LOOK={x:0,y:0,z:0},SEEN=[{x:0,y:0,z:0},{x:0,y:0,z:0}];
  const at3=(o,x,y,z)=>{o.x=x;o.y=y;o.z=z;return o};
  // Shrubs are drawn meshes, not terrain voxels: keep them off the lens and out of the near part of the shot. A house is
  // a round house with a turf berm (rebuildHouse81: berm radius BERMR81 about its centre) and a thatch roof over it, far
  // wider than its floor plan: the lens stays outside the berm, and the near part of the shot clears the wall.
  function propsInWay(x,z,t){
    for(const h of houses)if(Math.hypot(x-h.x,z-h.z)<h.r)return true;
    for(let u=0;u<=.7;u+=.14){
      const px=x+(t.x-x)*u,pz=z+(t.z-z)*u;
      for(const f of flora)if(Math.abs(f.x-px)<1.1&&Math.abs(f.z-pz)<1.1)return true;
      if(u)for(const h of houses)if(Math.hypot(px-h.x,pz-h.z)<h.r-1.4)return true;
    }
    return false;
  }
  // A lens in somebody's house looks out through the door leaf at nothing (found 26 Dec: she sat on the step outside and the
  // picture was an empty room). It may stand indoors only when what it looks at is in the same house.
  function house(x,z){const L=typeof VALE63!=='undefined'&&VALE63.structures||[];for(const h of L){if(!h||h.removed||!(h.style82||h.style81))continue;const u=Math.floor(x)-h.x,v=Math.floor(z)-h.z;if(u>=0&&v>=0&&u<=N81&&v<=N81&&inside82(u,v))return h}return null}
  function clearView(x,y,z,t,seen,props){
    const in16=house(x,z);if(in16&&in16!==house(t.x,t.z))return false;
    if(HH.stones16&&(HH.stones16.at(x,y,z,.22)||HH.stones16.between(x,y,z,t.x,t.y,t.z)))return false;   // the village's drawn stones (055zzzzzzs)
    if(cameraBlocked63(x,y,z)||!lawLOS(x,y,z,t.x,t.y,t.z)||(props&&propsInWay(x,z,t)))return false;
    for(let i=0;i<seen;i++)if(!lawLOS(x,y,z,SEEN[i].x,SEEN[i].y,SEEN[i].z))return false;
    // The stone wall is a drawn mesh, not terrain: a lens near it must look over it (wall top about 0.95 m).
    if(ring&&Math.hypot(x-ring.x,z-ring.z)<4.2&&y<c117Gy(ring.x,ring.z)+1.75)return false;
    // The cast are drawn bodies as well: at the first strand the lens stood in Lisuna's woven outfit and the frame was all
    // weave. Keep it more than a body's reach off everyone on stage, and keep them off the near half of the line of sight.
    if(typeof C117!=='undefined'&&C117.cast)for(const c of C117.cast){
      if(Math.abs(c.x-x)<1.6&&Math.abs(c.z-z)<1.6&&Math.hypot(c.x-x,c.z-z)<1.6)return false;
      for(let u=.15;u<=.5;u+=.175){const px=x+(t.x-x)*u,pz=z+(t.z-z)*u;if(Math.abs(c.x-px)<.45&&Math.abs(c.z-pz)<.45)return false}
    }
    // Out of crowns and stems (055zzzb), except in the last pass, which keeps only terrain and the wall.
    if(props&&typeof lisunaLensInTree==='function'&&lisunaLensInTree(x,y,z))return false;
    for(const tr of treeCanopies){
      if(tr.felled||Math.abs(tr.x-x)>12||Math.abs(tr.z-z)>12)continue;
      for(let u=0;u<=.85;u+=.17){const px=x+(t.x-x)*u,pz=z+(t.z-z)*u;if(Math.abs(tr.x-px)<.9&&Math.abs(tr.z-pz)<.9)return false}
    }
    return true;
  }
  // On a coast a voxel sight line may clear the ridge but a smoothed
  // triangle still hides the person on the ground. Test both at body height.
  function shoreSight(x,y,z){
    for(const q of SEEN){
      for(let k=1;k<=11;k++){
        const u=k/12;
        if(c117Gy(x+(q.x-x)*u,z+(q.z-z)*u)+.09>y+(q.y-y)*u)return false;
      }
      if(cameraBlocked63(x,y,z))return false;
    }
    return true;
  }
  // drop: aim that far below the subject, so bodies ride in the upper part of the frame, clear of the dialogue panel.
  // seen: how many of SEEN (filled by the caller) the lens must also have a line of sight to.
  function view(h,key,t,d,hgt,prefer,drop=0,seen=0){
    let v=views.get(key);
    if(!v){
      // Three passes, each less strict: every actor in sight and no shrubs near the lens; then the subject alone; then
      // shrubs allowed. Eye height over the subject, the lens 0.8 to 2.6 m above its own ground: no looking down a slope.
      for(let pass=0;pass<3&&!v;pass++)for(let k=0;k<18&&!v;k++){
        const a=prefer+(k%2?1:-1)*Math.ceil(k/2)*.42,r=d*(k>12?1.3:k>8?.75:1),x=t.x+Math.sin(a)*r,z=t.z+Math.cos(a)*r,y=t.y+hgt+(key==='strand'?pass*.53:0),g=c117Gy(x,z);
        // At the strand the bottom drops away under the lens. Judge height against
        // the water surface and subjects, not the floor several metres below.
        const shore=key==='strand';
        if(shore&&(g>t.y-.5||Math.abs(Math.cos(a-prefer))<.64||y<SEA+1||!shoreSight(x,y,z)))continue;
        if(y-g>.8&&(shore||y-g<2.6)&&clearView(x,y,z,t,pass?0:seen,pass<2))v={x,y,z};
      }
      // For existing saves on very steep cliffs look down the shoreline,
      // never from a lens pressed into the uphill side of the ridge.
      if(!v&&key==='strand'){
        let lowest=Infinity;
        for(let j=0;j<16;j++){
          const a=prefer+j*Math.PI/8,x=t.x+Math.sin(a)*d,z=t.z+Math.cos(a)*d,y=t.y+3.45;
          const floor=c117Gy(x,z);
          if(Math.abs(Math.cos(a-prefer))>.52&&floor<lowest&&y>floor+.8&&shoreSight(x,y,z)){
            lowest=floor;v={x,y,z};
          }
        }
      }
      // Nothing passed: the best of what is left, going round once more. Out of any house and out of the rock comes first, then
      // seeing whom it is about, then the side that was asked for. (The step at first light ended in a neighbour's room.)
      if(!v){
        let best=-1e9;
        for(let k=0;k<18;k++)for(let j=0;j<3;j++){
          const o=(k%2?1:-1)*Math.ceil(k/2)*.35,r=d*(1-.27*j),x=t.x+Math.sin(prefer+o)*r,z=t.z+Math.cos(prefer+o)*r,g=c117Gy(x,z),y=Math.max(t.y+hgt,g+.9),in16=house(x,z);
          let c=-Math.abs(o)*.5-j*.35-Math.max(0,y-t.y-hgt)*.6;
          if(in16&&in16!==house(t.x,t.z))c-=9;if(cameraBlocked63(x,y,z))c-=9;if(!lawLOS(x,y,z,t.x,t.y,t.z))c-=5;
          if(HH.stones16){if(HH.stones16.at(x,y,z,.22))c-=7;if(HH.stones16.between(x,y,z,t.x,t.y,t.z))c-=4}
          for(let i=0;i<seen;i++)if(!lawLOS(x,y,z,SEEN[i].x,SEEN[i].y,SEEN[i].z))c-=1.4;
          if(typeof lisunaLensInTree==='function'&&lisunaLensInTree(x,y,z))c-=2;
          if(C117.cast)for(const w of C117.cast)if(Math.hypot(w.x-x,w.z-z)<1.1)c-=3;
          if(c>best){best=c;v={x,y,z}}
        }
      }
      views.set(key,v);
    }
    h.camera(v.x,v.y,v.z,drop?at3(LOOK,t.x,t.y-drop,t.z):t);
  }
  function doorOf(name){
    try{
      const e=campaignPerson70(name),u=e&&uid68(e),h=(CAMP70.homes||[]).find(h=>h.residents?.includes(u));
      const d=h?.door&&dry(h.door.x,h.door.z+.5);if(d)return d;
      if(e)return dry(e.x,e.z);
    }catch(_){}
    return null;
  }
  // Places, from the generated terrain alone, so a reload finds the same ones.
  function places(site){
    const start=site.start,homes=(CAMP70.homes||[]).map(h=>h.door).filter(Boolean);
    const walls=(CAMP70.homes||[]).map(h=>({x:h.x+(h.W||0)/2,z:h.z+(h.D||0)/2}));
    const shore=HH.shore18.state();let spring=shore.route?.at(-1)||start;
    const near=(q,r)=>homes.some(d=>Math.hypot(d.x-q.x,d.z-q.z)<r);
    const trees=q=>{let n=0;for(const t of treeCanopies){if(!t.felled&&Math.abs(t.x-q.x)<11&&Math.abs(t.z-q.z)<11&&++n>=5)break}return n};
    const list=[],plants=typeof floraPlan90==='function'?floraPlan90()||[]:[];
    // Level ground for a ring of dry stone: the wall and a stride beyond it within a block of the centre (no built wall or
    // terrace step hugging it, so the fold can be seen into). No tree or plant inside.
    const level=q=>{for(const r of [2.4,3.6])for(let i=0;i<8;i++){const a=i*Math.PI/4;if(Math.abs(groundY(Math.floor(q.x+Math.sin(a)*r),Math.floor(q.z+Math.cos(a)*r))+1-Math.floor(q.y))>1)return false}return true};
    const bare=q=>!plants.some(f=>f.kind!=='rush'&&Math.abs(f.x-q.x)<3.4&&Math.abs(f.z-q.z)<3.4);
    flora=plants.filter(f=>f.kind!=='rush');houses=(typeof VALE63!=='undefined'&&VALE63.structures||[]).filter(h=>!h.removed&&h.W&&h.D)
      .map(h=>({x:h.x+h.W/2,z:h.z+h.D/2,r:h.style81?BERMR81+1:Math.max(h.W,h.D)/2+1.2}));
    // The last route cell may sit on the well housing. Meet on the last
    // clear piece of path leading to the water, keeping the well in the scene.
    const well=spring;
    for(let i=(shore.route?.length||0)-1;i>=0;i--){
      const q=shore.route[i];if(dist(q,well)>7)break;
      if(Math.abs(q.y-c117Gy(q.x,q.z))>.5||propsInWay(q.x,q.z,q))continue;
      if(typeof lisunaLensRoom==='function'&&lisunaLensRoom(q.x,q.y+.8,q.z)<.7)continue;
      spring=q;break;
    }
    for(let r=16;r<=40;r+=3)for(let i=0;i<20;i++){
      const a=i*Math.PI/10+r*.31,q=dry(start.x+Math.sin(a)*r,start.z+Math.cos(a)*r);
      if(!q||near(q,10)||walls.some(c=>dist(c,q)<12)||dist(q,spring)<7||treeCanopies.some(t=>!t.felled&&Math.abs(t.x-q.x)<4.2&&Math.abs(t.z-q.z)<4.2)||!level(q)||!bare(q))continue;
      q.s=(q.y-start.y)*1.4+trees(q)*1.2+Math.min(14,dist(q,site.beach))*.2-Math.abs(r-24)*.12;list.push(q);
    }
    list.sort((a,b)=>b.s-a.s);
    let fold=null;
    for(const q of list.slice(0,8))if(reachable(start,q)){fold=q;break}
    fold||=dry(start.x+6,start.z+6)||{...start};
    const face=yaw(fold,start),gate=dry(fold.x+Math.sin(face)*3,fold.z+Math.cos(face)*3)||{...fold};
    const post={x:fold.x-Math.sin(face)*1.3,z:fold.z-Math.cos(face)*1.3};
    // The treeline: a standing tree well away from every door, a little uphill of the fold if it can be. The group stops
    // 3 m short of the trunk, on ground level enough for four people (every point 2 m round within a block).
    const flat=q=>{for(let i=0;i<8;i++){const a=i*Math.PI/4;if(Math.abs(groundY(Math.floor(q.x+Math.sin(a)*2),Math.floor(q.z+Math.cos(a)*2))+1-Math.floor(q.y))>1)return false}return true};
    let edge=null,best=Infinity;
    for(const t of treeCanopies){
      if(t.felled)continue;const q={x:t.x,z:t.z},l=dist(q,fold);
      if(near(q,24)||l<14||l>60)continue;
      const s=l-(groundY(t.x|0,t.z|0)-fold.y);
      if(s<best){const d=dry(t.x+(fold.x-t.x)/l*3,t.z+(fold.z-t.z)/l*3);if(d&&flat(d)&&reachable(fold,d)){best=s;edge=d}}
    }
    edge||=dry(fold.x-Math.sin(face)*22,fold.z-Math.cos(face)*22)||{...fold};
    const asha=doorOf('Asha Wren')||{...start},dara=doorOf('Dara Wren')||{...start};
    // The long way home from the spring keeps the fold behind the shoulder of the hill.
    const mid={x:(spring.x+asha.x)/2,z:(spring.z+asha.z)/2},off=Math.atan2(mid.x-fold.x,mid.z-fold.z);
    let wide=null;
    for(const r of [14,11,8,5])if((wide=dry(mid.x+Math.sin(off)*r,mid.z+Math.cos(off)*r))&&reachable(spring,wide))break;
    return {start,fold,gate,post,face,edge,spring,asha,dara,wide:wide||{...mid,y:spring.y},aulinai:site.aulinai};
  }
  // A companion walks Lisuna's own footsteps: a fixed ring of 96 points, written only when she has moved 40 cm.
  function walker(){
    // Store the cumulative distance with each mark. Each walker has a
    // cursor. A slow companion follows corners instead of aiming through a
    // hut at the newest point behind Lisuna. No point objects in the tick.
    const ring=new Float64Array(96*3);let head=0,length=0;
    return {
      reset(q){head=0;length=0;this.push(q)},
      push(q){
        const j=((head+95)%96)*3;
        if(head){
          const advance=Math.hypot(q.x-ring[j],q.z-ring[j+1]);
          if(advance<.4)return;
          length+=advance;
        }
        const k=(head++%96)*3;
        ring[k]=q.x;ring[k+1]=q.z;ring[k+2]=length;
      },
      step(c,P,gap,speed,dt){
        const limit=length-gap;
        let i=Math.max(head-96,c.cursor||0),left=speed*dt;
        const before=left;
        while(i<head&&left>0){
          const j=(i%96)*3;
          const dx=ring[j]-c.x,dz=ring[j+1]-c.z,d=Math.hypot(dx,dz);
          if(d<.01){i++;continue}
          // Interpolate the final gap even after a long recovery step. If
          // the player stops there, Asha still has to reach the arrival radius.
          const used=Math.min(d,left,d+limit-ring[j+2]);
          if(used<.0001)break;
          c.x+=dx*used/d;c.z+=dz*used/d;left-=used;
          const turn=c117Yaw(dx,dz)-c.yaw;
          c.yaw+=Math.atan2(Math.sin(turn),Math.cos(turn))*Math.min(1,dt*9);
          if(used>=d)i++;
        }
        c.cursor=i;
        const moved=before-left;
        if(moved>0){
          c.y=c117Gy(c.x,c.z);
          c.anim+=moved*5.2;c.mvf=Math.min(1,c.mvf+dt*3);
        }else c.mvf=Math.max(0,c.mvf-dt*3);
      }
    };
  }
  function play(ctx,resume){
    const {story,island,scene,knock}=ctx;
    const L=places(island.site);ring=L.fold;
    // [S] Reference Art Brief: the Pale have "chalk pale skin, ribs showing, bands of red ochre and soot hand prints, dirt up
    // the shins, rags of the clothes they wore when they turned. Unsettlingly human". [G] So Oswin is drawn with the game's own
    // turned look (turnedDNA in 011), built from his living cast DNA, as a Pale in the world would be. Before this he wore
    // a villager's clothes and read as an ordinary man (qa/lisuna/days-attack.png).
    const oswin=(()=>{const d=castDNA112('pale.oswin-reed','m');if(typeof turnedDNA!=='function')return d;
      try{const t=turnedDNA({dna:d,uid:d.uid,paint:[.62,.16,.1]});t._v=(Number(d._v)||1)+500;if(t.out?.everyday)t.out.everyday.cloak=false;return t}catch(_){return d}})();
    // [S] reference art brief: chalk pale skin, ribs showing, rags of whatever they wore when they turned.
    oswin.uid??=9160;Object.assign(oswin,{fat:.01,fit:.08,skinRGB:[.74,.72,.68]});
    const trail=walker(),pal={x:0,y:0,z:0,yaw:0,anim:0,mvf:0},pal2={x:0,y:0,z:0,yaw:0,anim:0,mvf:0},pal3={x:0,y:0,z:0,yaw:0,anim:0,mvf:0};
    // What the talk on the way (055zzze) reads: the places, the companions and the rope.
    live={story,L,pal,pal2,pal3,tension:0,oswin};   // oswin: the bite dream draws him (055zzzzv)
    const pale=(x,y,z,a,pose,o)=>{C117.cast.push(Object.assign({who:'Oswin Reed',dna:oswin,age:47,x,y,z,yaw:a,pose,k:0,pale:{uid:oswin.uid,k:['tilt']}},o||{}))};
    const gy=q=>c117Gy(q.x,q.z);
    let failures=0,callAge=0;
    // The fold is heard before it is seen: the game's own goat recordings, by distance, stopped with the act.
    const goats=new Audio('audio/amb/goats.mp3'),bleat=new Audio('audio/fauna/goat-bleat.mp3');
    island.mix?.add(goats,L.fold,10,.39);island.mix?.add(bleat,L.gate,9,.76);
    goats.loop=true;goats.play?.()?.catch?.(()=>{});
    const hush=setInterval(()=>{if(!HH.islandNight.active){goats.pause();clearInterval(hush)}},1000);
    // The fold is drawn whenever Lisuna is within sight of it, not only in its scenes.
    function walls(){
      const F=L.fold,p=L.post,d=dist(P,F);
      if(d>45)return false;
      c117Put('stoneRing16',c117TRS(F.x,gy(F),F.z,L.face,0,0,1));
      c117Put('post16',c117TRS(p.x,gy(p),p.z,L.face,0,0,1));
      return true;
    }
    // An actor with yaw θ faces (-sin θ, -cos θ) (c117Yaw). (sin face, cos face) runs from the post through the fold's
    // centre to the gate: yaw face looks at the post, face+π looks out toward the gate.
    function inside(h,phase){
      const p=L.post,py=gy(p),u=Math.sin(L.face),v=Math.cos(L.face);
      // Oswin sits with his back to the post; Oren kneels an arm's length in front of him, facing him.
      pale(p.x+u*.3,py,p.z+v*.3,L.face+Math.PI,phase==='feed'?'gnaw16':'tied16',{...h?.says('Oswin')});
      c117Cast('Oren Clay',p.x+u*1.15,py,p.z+v*1.15,L.face,phase==='peg'?'kneel':'feed16',{...h?.says('Oren'),held:phase==='feed'?FEED_HELD:BAND_HELD});
    }
    function fold(h,phase){
      walls();
      const p=L.post,py=gy(p),u=Math.sin(L.face),v=Math.cos(L.face);
      if(phase==='attack'||phase==='call'){
        // The peg is out. He is on the path below the wall, over Asha, facing her; she faces him. Once Oren has the rope
        // he is behind Oswin, pulling him back toward the wall.
        const a=L.gate,ay=gy(a),back=L.face;
        const clear=story.asha==='clear',calling=phase==='call';
        const turn=calling?clamp((callAge-.42)/.83,0,1):0;
        const pull=clear?Math.min(1,h.beat*1.6):0;
        // The attack moves (22 Dec, Jessie's idea 4): while nobody has stopped him, Oswin worries at Asha's arm, lunging
        // and pulling back, and she is dragged with him. Once Oren has the rope round his chest, it yanks him back toward
        // the wall over about a second, and he goes down against it.
        const free=!story.asha&&!calling,lunge=free?Math.sin(h.beat*3.3)*.5+Math.sin(h.beat*7.1)*.18:0;
        const yank=story.asha&&!clear?clamp(h.beat/1.15,0,1):story.asha?1:0,ye=yank*yank*(3-2*yank);
        const sx=a.x+u*(.6-.44*pull+.09*lunge-.62*ye),sz=a.z+v*(.6-.44*pull+.09*lunge-.62*ye);
        c117Cast('Asha Wren',a.x+u*(1.6+.06*lunge)+v*pull*.43,ay,a.z+v*(1.6+.06*lunge)-u*pull*.43,back,
          clear||calling?'drawBack16':story.asha==='lisuna'?'kneel':'clutch16',{k:calling?turn:pull,...h.says('Asha')});
        pale(sx,ay,sz,back+Math.PI-turn*1.5,calling?'hear16':story.asha&&!clear&&ye<.35?'bite16':story.asha?'pulled16':'bite16',{k:story.asha&&!calling?(clear?clamp(h.beat/1.1,0,1):clamp((ye-.35)/.6,0,1)):turn});
        if(story.asha){
          // Oren behind him on the rope: leaning back to haul, then holding it.
          const ox=sx-u*.75,oz=sz-v*.75;
          c117Cast('Oren Clay',ox,c117Gy(ox,oz),oz,back+Math.PI,'rope16',{k:clear?.4:1-.45*ye,...h.says('Oren'),held:BAND_HELD});
          span(ox+u*.25,ay+1.02,oz+v*.25,sx,ay+(ye>=.9?.62:1.18),sz);
        }
        c117Put('workJug19',c117TRS(a.x+Math.sin(back+.6)*2.2,ay,a.z+Math.cos(back+.6)*2.2,1.4,1.57,0,1));
        c117Cast('Lisuna',P.x,P.y,P.z,c117Yaw(a.x+u*1.6-P.x,a.z+v*1.6-P.z),story.asha==='lisuna'?'clutch16':calling?'ferry16':clear?'reach':'watch',{k:calling?turn:pull,...h.says('Lisuna')});
        at3(SEEN[0],a.x+u*1.6,ay+.65,a.z+v*1.6);at3(SEEN[1],a.x+u*.6,ay+.95,a.z+v*.6);
        // Two shots: the wide decision (lower and closer than before, 19 Dec it read as small figures in the brush), and
        // once Oren has him, a close low shot on the three of them at the wall.
        if(story.asha&&!clear)view(h,'attack-close',at3(T,a.x+u*.7,ay+.75,a.z+v*.7),2,.45,back-1.24+.55,.05,2);
        else view(h,'attack',at3(T,a.x+u,ay+.85,a.z+v),2.3,1.05,back-1.24,.3,2);
        // Oren's lamp: he set it on the wall to climb over with the rope. A small kept flame at the wall top by the gap
        // lights their faces from below and the side, warm against the last of the sky.
        if(story.asha){
          const wx=a.x-u*.55+v*.75,wz=a.z-v*.55-u*.75,wy=gy(a)+1.12;
          c117Put('glow',c117TRS(wx,wy,wz,0,0,0,.13),{add:true,tint:[1,.62,.3],a:.55});c117Light(wx,wy+.1,wz,5,[1,.55,.25],1.15,true);
        }
        // 19:15, last light (CINEMATIC-EMOTION.md §4). Played 19 Dec: the frame was near black and the three of them lost
        // in the brush. The sun is just down: a low warm light from the side, off the camera's line, picks out their faces
        // and outlines the way the last of the sky does, without making it day. One light, no shadow.
        { const lb=back-1.24+.8; c117Light(a.x+u+Math.sin(lb)*2.4,ay+1.3,a.z+v+Math.cos(lb)*2.4,6,[1,.67,.44],1.24,false); }
        return;
      }
      if(phase==='dawn'){
        // Oswin still at the post; Oren stands beside him, the rope on his wrist, looking out at the gate.
        pale(p.x+u*.3,py,p.z+v*.3,L.face+Math.PI,'tied16');
        c117Cast('Oren Clay',p.x+u*.6+v*.8,py,p.z+v*.6-u*.8,L.face+Math.PI,'watch',{...h.says('Oren'),held:BAND_HELD});
        c117Cast('Dara Wren',L.gate.x+Math.cos(L.face)*1.2,gy(L.gate),L.gate.z-Math.sin(L.face)*1.2,yaw(L.gate,p),'watch',{...h.says('Dara')});
      }else inside(h,phase);
      c117Cast('Lisuna',P.x,P.y,P.z,yaw(P,p),phase==='peg'?'kneel':'watch',{...h.says('Lisuna'),look:-.08});
      // A wide two-shot from the side: Lisuna at the gap and the pair at the post, 4.3 m apart, often on a slope.
      const qx=p.x+u*.7,qz=p.z+v*.7,mx=(P.x+qx)/2,mz=(P.z+qz)/2;
      // The lens must see the pair at the post and Lisuna's head, not only the point between them.
      at3(SEEN[0],qx,py+.6,qz);at3(SEEN[1],P.x,P.y+1.4,P.z);
      view(h,'fold-'+phase,at3(T,mx,(py+P.y)/2+.8,mz),5.2,1.15,L.face+Math.PI/2,.6,2);
    }
    // A frozen villager standing in someone else's scene is hidden for that scene only (the day is paused around her).
    let placed=false;
    function bystanders(q){
      hidden.length=0;
      for(const e of ents)if(e?.v&&!e.dead&&!e.hidden&&Math.abs(e.x-q.x)<4.5&&Math.abs(e.z-q.z)<4.5)hidden.push(e);
    }
    function at(q,face){island.place(q,face);views.clear();bystanders(q);placed=true}
    function stage(fn,t,halt){
      if(!placed){views.clear();bystanders(P)}
      placed=false;
      island.setStage(h=>{for(let i=0;i<hidden.length;i++)C117.hid.push(hidden[i]);fn(h);return t},t,halt);
    }
    // ---------- day two ----------
    function morning(){
      stage(h=>{
        const a=yaw(P,island.site.land);
        c117Cast('Lisuna',P.x,P.y,P.z,a,'kneel',{...h.says('Lisuna'),look:.1});
        view(h,'morning',at3(T,P.x+Math.sin(a)*2,P.y+.7,P.z+Math.cos(a)*2),3.6,.75,a+Math.PI-.35);
      },.035);
      const dark=story.lamp==='dark'?'I put the lamp out last night. If she came home, she found the house dark.':'The lamp burned all night. Mother kept it. Nobody came to it.';
      scene('First light','Lisuna','The boat is drawn up under the cliff. The men sleep in a row beside it like fish on a rack.\n\n'+dark+'\n\nIvo heard bare feet on the path. She always walked on the outside edge of her feet.','grief',[
        ['Look for her prints in the ash.',()=>search(false)]
      ]);
    }
    function print(q,a,side){
      const x=q.x+side*.09*Math.cos(a),z=q.z-side*.09*Math.sin(a);
      c117Put(side<0?'ashLeft16':'ashRight16',c117TRS(x,c117Gy(x,z)+.014,z,a,0,0,1.08));
    }
    function search(resume){
      if(!resume)ctx.checkpoint('search');
      let still=0,mark=null,face=0;
      const tip='Pause by a print to study it. Crouch for a closer look.';
      ctx.travel('search',L.gate,{from:resume?island.site.ridge:null,chapter:'THE SECOND MORNING',goal:'Follow the bare prints',hint:tip,tod:.05,reach:2.2,
        cast(h,path,end,i){
          if(walls()&&dist(P,L.fold)<26)inside(null,'feed');
          if(!path)return;
          for(let j=Math.max(0,i-2);j<Math.min(end,i+9);j++){
            const q=path[j];
            if(q.y>SEA+1&&dist(P,q)<9)print(q,yaw(q,path[j+1]),j%2?1:-1);
          }
        },
        tick(dt,p,leg,path,i){
          if(story.track){leg.hint=story.track==='call'?'That last knock came from the fold.':'Someone heavier. Keep following the tracks.';return}
          const q=path[i];
          if((i===0&&!CB.crouch)||inp.mz>.2||q.y<=SEA+1||dist(p,q)>1.4||Math.abs(p.y-q.y)>1||!p.onGround||Math.hypot(p.vx,p.vz)>.28){
            still=0;leg.hint=q.y<=SEA+1?'No prints in the water. Pick them up on dry ground.':tip;return;
          }
          still+=dt*(CB.crouch?2:1);
          leg.hint='Reading the ash · '+Math.min(100,Math.floor(still*60))+'%';
          if(still>=1.67){mark=q;face=path[i+1]?yaw(q,path[i+1]):p.yaw;return 'track'}
        }},r=>r==='track'?inspect(mark,face,false):prints());
    }
    function inspect(q,a,gate){
      // A walkable cell can still be inside a drawn trunk. Test both feet,
      // the reach and the camera once here. Never change the player's world position.
      let x=P.x,z=P.z,best=-Infinity,lens=null;
      const room=typeof lisunaLensRoom==='function'?lisunaLensRoom:()=>8;
      const center=q,heading=a;
      // Search once, on entry. Keep her on the same patch of path, including on
      // a slope where the voxel and the drawn surface can differ by half a metre.
      for(let i=0;i<25&&best<1.12;i++){
        const r=i===0?0:i<=8?1:i<=16?2:3,ang=i*.785398;
        const mark=dry(center.x+r*Math.sin(ang),center.z+r*Math.cos(ang));
        if(!mark||Math.abs(mark.y-P.y)>1.5)continue;
        const my=c117Gy(mark.x,mark.z),base=room(mark.x,my+.25,mark.z);
        if(base<0||propsInWay(mark.x,mark.z,mark))continue;
        for(let j=0;j<8;j++){
          const turn=heading+j*.785398,s=Math.sin(turn),c=Math.cos(turn);
          const px=mark.x+.65*s,pz=mark.z+.65*c,py=c117Gy(px,pz);
          if(Math.abs(py-my)>.29||cameraBlocked63(px,py+.55,pz))continue;
          const feet=Math.min(base,room(px,py+.85,pz));
          if(feet<=0||feet-.13*r<=best)continue;
          at3(SEEN[0],px,py+.85,pz);at3(SEEN[1],mark.x,my+.07,mark.z);
          at3(T,mark.x+s*.29,my+.4,mark.z+c*.29);
          for(const side of [1,-1]){
            const lx=T.x+side*1.55*c+.3*s,lz=T.z-side*1.55*s+.3*c,ly=my+1.63;
            if(ly-c117Gy(lx,lz)<1||!clearView(lx,ly,lz,T,2,true))continue;
            const score=Math.min(feet,room(lx,ly,lz),2)-.13*r-.04*j;
            if(score<=best||typeof lisunaGrowthBetween==='function'&&lisunaGrowthBetween(lx,ly,lz,px,py+.85,pz))continue;
            best=score;q=mark;x=px;z=pz;a=turn;lens={x:lx,y:ly,z:lz};
          }
        }
      }
      const y=c117Gy(x,z),ground=c117Gy(q.x,q.z);
      at3(SEEN[0],x,y+.85,z);at3(SEEN[1],q.x,ground+.07,q.z);
      // Lisuna's hands (055zzzzh, HANDS16): first she clears the blown ash off the heel with her thumb, stroke by stroke.
      const H=typeof HANDS16!=='undefined'&&HANDS16.on?HANDS16:null;let brushing=!!H;
      stage(h=>{
        print(q,a,1);if(HH.acted16){const w=.09,hx=q.x+w*Math.cos(a),hz=q.z-w*Math.sin(a);HH.acted16.mark('heel',hx+Math.sin(a)*.10,ground+.03,hz+Math.cos(a)*.10);HH.acted16.mark('past heel',hx+Math.sin(a)*.17,ground+.03,hz+Math.cos(a)*.17)}
        if(brushing){
          const e=H.name==='ash'?H.k:0,cx=q.x+.09*Math.cos(a),cz=q.z-.09*Math.sin(a);
          if(e<.97)c117Put('ashCover16',c117TRS(cx,c117Gy(cx,cz)+.02,cz,a,0,0,1.08*(1-.8*e)));
        }
        c117Cast('Lisuna',x,y,z,a,brushing?'brush16':'trace16',{k:h.beat,...h.says('Lisuna')});
        view(h,'heel',at3(T,q.x+Math.sin(a)*.29,ground+.4,q.z+Math.cos(a)*.29),1.6,1.15,a+1.37,.26,2);
      },.058);
      if(lens)views.set('heel',lens);
      const memory=story.offered?'Last night she gave me the bigger piece. She used to put her heel over mine just as carefully.':
        story.lost?'I ran until I tasted blood. I still lost her. When we were little I could find her with my eyes shut.':
        'She used to walk in my prints so Mother would think I’d gone out alone. I used to take the blame.';
      const read=()=>{brushing=false;
      scene('One set of feet','Lisuna',memory+'\n\nHer heel always fitted inside mine. This one goes a thumb past it.','grief',[
        ['Tap our signal on a stone.',()=>{story.track='call';knock();
          scene('One set of feet','Lisuna','Two taps. I wait for two back.\n\nOne hollow knock comes down the hill. Then a man humming. I know that tune. We used to sing it waiting for the ferry.','guard',[
            ['Follow the sound.',()=>gate?prints():search(false)]
          ]);
          setTimeout(()=>{if(HH.islandNight.active&&story.track==='call'&&!story.fold)island.mix?.hit(L.post,true)},1150);
        }],
        ['Leave the print untouched.',()=>{story.track='heel';gate?prints():search(false)}]
      ]);
      };
      if(!H)return read();
      scene('One set of feet','Lisuna','Ash has blown into the heel. I clear it with my thumb.','grief',[]);
      H.begin(ctx,{name:'ash',kind:'rub',need:6,stroke:'brush',end:'brush',hint:'Right stick side to side · brush the ash off the heel    (or hold A)'},read);
    }
    function prints(){
      HH.supperVoice16?.pages.warm('bowl');
      at(L.gate,L.post);stage(h=>fold(h,'feed'),.065);
      const read=story.track==='call'?'There it is again. The ferry song. Whoever answered me is inside the wall.':story.track==='heel'?'The same long heel, pressed deep into the ash at Oren’s gate.':'The prints end at Oren’s fold. Long toes. The weight on the outside edge, but heavier than hers.';
      scene('Where the goats sleep','Lisuna',read+'\n\nInside the wall someone is eating. Someone else is humming to him, the way you hum to a child with a fever.','fear',[
        ['Look over the wall.',()=>bowl(false)],
        ['Knock twice on the gatepost.',()=>{knock();bowl(true)}],
        ...(!story.track?[['Study the heel in the ash.',()=>inspect(L.gate,L.face,true)]]:[])
      ]);
    }
    function bowl(knocked){
      // Her hands shake for a while after this (055zzzzi, AFTER16).
      if(typeof AFTER16!=='undefined')AFTER16.fright(.55,'fold');
      story.foldKnock=knocked;
      const v={known:knocked};
      // Keep both actors on the same side of the axis. Hands, then the person
      // receiving the bowl, then back to the girl at the gap in the stones.
      stage(h=>{
        walls();
        const p=L.post,a=L.face,u=Math.sin(a),w=Math.cos(a),y=gy(p);
        const hand=v.shot==='hands',listening=v.shot==='girl';
        const lift=clamp(h.beat/1.45,0,1);
        const k=hand?lift:v.shot==='oswin'?1:0;
        pale(p.x+u*.3,y,p.z+w*.3,a+Math.PI,hand||v.shot==='oswin'?'receive16':'gnaw16',
          {k,...h.says('Oswin'),look:v.shot==='oswin'?.25*lift:.04,tilt:v.shot==='oswin'?.15*lift:0});
        c117Cast('Oren Clay',p.x+u*1.38,y,p.z+w*1.38,a,'offer16',
          {...h.says('Oren'),k,held:FEED_HELD,look:v.known&&!hand?.6:.04});
        c117Cast('Lisuna',P.x+.22*v.lean*w,P.y,P.z-.22*v.lean*u,yaw(P,p),v.low?'kneel':'wall16',
          {...h.says('Lisuna'),k:v.lean,look:v.pan*.54,tilt:v.pitch*.48});
        if(listening){
          view(h,'at-wall',at3(T,P.x,P.y+1.13,P.z),2.35,.5,a+2.4,.29);
        }else{
          const along=hand?.86:v.shot==='oren'?1.19:.52;
          view(h,'fold-'+v.shot,at3(T,p.x+u*along,y+(hand?.68:.9),p.z+w*along),hand?1.65:2.42,hand?1.13:1.08,a+(hand?1.55:v.shot==='oren'?2.06:1.1),hand?.16:.21);
        }
      },.065);
      ctx.perform([
        ['Oren',knocked?'“Lisuna. Shut the gate behind you. Slowly.”':'“Easy. Here. Hold it with both hands.”',4.2,'oren'],
        ['Oswin','“Your hand’s shaking. Give it here. I can still tie it.”',4.8,'hands'],
        ['Lisuna','Oswin Reed. I was nine when Dara let me put the first stone on his grave.',5.7,'girl'],
        ['Oren','“I kept your place in the boat. Nobody sits there.”',4.6,'oren'],
        ['Oswin','“Oren. Did you keep it dry?”',3.8,'oswin'],
        ['Lisuna',story.offered?'He pushes the bigger piece back to Oren. I have to look away.':'He wipes the rim with his thumb before he hands it back.',4.8,'girl']
      ],v,reason=>{
        story.listen=reason;story.sawCloth=!!v.seen;
        stage(h=>fold(h,'feed'),.065);
        if(reason==='away')return scene('Outside the wall','Lisuna','I step back. A stone slides. Oren stops humming. I know the man at the post. I don’t know how long he’s been here.','guard',[
          ['Go straight to Dara. Tell her only what you saw.',()=>{story.fold='told';daraLeg(false)}],
          ['Turn back and call Oren by name.',()=>{story.listen='called';walker1()}]
        ]);
        walker1();
      });
    }
    function walker1(){
      const start=story.listen==='spotted'?'“I can see you, Lisuna. How many people did you bring?”\n\n':
        story.listen==='called'?'“Keep your voice down. He can hear you.”\n\n':'';
      const reply=story.track==='call'?'“You tapped twice on the path. He answered you. Two on the gunwale, one back. He used to hold the ferry for a late passenger.”\n\n':'';
      scene('The bowl','Oren',start+reply+'“The peg came out of the post after moonrise. I found him above the landing, below Ivo, sitting where you’d been. I think he was following you.”\n\nIt wasn’t her on the path. It was never her.','grief',[
        ['Keep his secret. Help Oren drive the peg.',()=>{story.fold='kept';peg()}],
        ['“Dara has to know. He’s her brother.”',()=>{story.fold='told';tell()}]
      ]);
    }
    function peg(){
      stage(h=>fold(h,'peg'),.075);
      knock(L.post);setTimeout(()=>{if(HH.islandNight.active)knock(L.post)},900);
      scene('The peg','Oren','We drive it with a stone, the two of us. Wood on wood. He flinches at every blow and then he hums it back to us.\n\n“Asha takes the water down past this wall at dusk. Walk her home the long way. A few days. Don’t tell her why.”\n\n“Tami romatha.” The rope holds. He says it like a prayer.','guard',[
        ['Promise him.',()=>free('spring')]
      ]);
    }
    function tell(){
      scene('The bowl','Oren','He looks at me for a long time.\n\n“Then you tell her. Not your mother. Not Willa. You. And you tell it the way Dara wants things told: only what you saw.”','grief',[
        ['Go to the Potter’s House.',()=>daraLeg(false)]
      ]);
    }
    function daraLeg(resume){
      HH.supperVoice16?.pages.warm('knot');   // Dara's takes are fetched on the walk to her door
      if(!resume)ctx.checkpoint('dara');
      ctx.travel('dara',L.dara,{from:resume?L.gate:null,chapter:'THE SECOND MORNING',goal:'Find Dara at the Potter’s House',hint:'She will be at the door with the ferry knots. She always is, at this hour.',tod:.1,reach:2.4},()=>{
        // Dara comes out onto her doorstep and Lisuna stands in front of her, on the line out from the door: round houses
        // stand close and their berms leave little room beside a door (seed 905357006: a 2.3 m gap), so the side-on lens
        // needs the yard in front of it. If that ground is not dry and level, Lisuna stays where she walked up and Dara
        // comes a step toward her. They face each other; the lens is side-on and must see both.
        let home=null,hd=9;
        for(const q of houses){const d=Math.hypot(q.x-L.dara.x,q.z-L.dara.z);if(d<hd&&d>1){hd=d;home=q}}
        let front=home&&dry(L.dara.x+(L.dara.x-home.x)/hd*1.8,L.dara.z+(L.dara.z-home.z)/hd*1.8);
        if(front&&Math.abs(front.y-L.dara.y)>1.1)front=null;
        at(front||{x:P.x,y:P.y,z:P.z},L.dara);
        const k=front?1.3/Math.max(1.3,dist(P,L.dara)):Math.min(1.1,dist(P,L.dara))/Math.max(.01,dist(P,L.dara));
        const dara={x:P.x+(L.dara.x-P.x)*k,z:P.z+(L.dara.z-P.z)*k};
        stage(h=>{
          const d=dara,dy=gy(d),a=yaw(P,d);
          c117Cast('Dara Wren',d.x,dy,d.z,a+Math.PI,'watch',{...h.says('Dara')});
          c117Cast('Lisuna',P.x,P.y,P.z,a,'watch',{...h.says('Lisuna')});
          at3(SEEN[0],d.x,dy+1.5,d.z);at3(SEEN[1],P.x,P.y+1.5,P.z);
          view(h,'dara',at3(T,(d.x+P.x)/2,(dy+P.y)/2+1.1,(d.z+P.z)/2),3.2,.4,a+Math.PI/2,.3,2);
        },.11);
        scene('The ferry knot','Dara','“Lisuna. You have the face people bring to this door when the count is wrong.”\n\nShe holds up the knot she is tying. “Say it the way you saw it. Only what you saw.”','guard',[
          [story.sawCloth?'Tell it with -tha. The post, the bowl, Oren’s arm.':'Tell it with -tha. Oswin at the post. Oren beside him.',()=>account('seen')],
          ['“He asked for you.”',()=>account('kind')]
        ]);
      });
    }
    function account(how){
      story.account=how;
      scene('The ferry knot','Dara',how==='seen'?(story.sawCloth?'I show her how the cloth was tied. She reaches for her own wrist.':'“I saw him at the post. Oren was with him. That’s all I can swear to.”')+'\n\nShe finishes the knot. Pulls it tight with her teeth.\n\n“At first light I’ll say his name. Bring a lamp.”':'She doesn’t look up.\n\n“Did you see him say it, or do you want him to have said it?”\n\nThen, quieter: “It doesn’t matter. At first light I’ll say his name. Bring a lamp.”','grief',[
        ['Leave her with the knots.',()=>free('dusk')]
      ]);
    }
    // ---------- the free interval ----------
    function free(id,resume,leavingBeach=false){
      const kept=id==='spring',hunt=id==='hunt16',night=id==='night16',later=id==='later16';
      const site=L.aulinai;
      const home16=()=>({ctx,stage,view,at3,SEEN,T,knock,id,site,sea:site?.sea||island.site?.sea||[0,1],free,L,dry,reachable});
      const prep=HH.openDays16?.prepare(story,id,resume);
      if(site&&HH.goingHome16?.owns(story))return HH.goingHome16.resume(home16());   // on the way home with her when the game was closed (055zzzzzzz4)
      if(hunt&&!prep.places)prep.places=story.wood?.refugePlan||HH.firstEncounter.locate(island,L,dry,reachable);
      const dest=hunt?prep.places.approach:night||later?L.start:kept?L.spring:L.gate;
      const from=prep?.pos;
      const open=HH.openDays16?.start(ctx,id,resume,L,dest,dry,reachable);
      const makeWood=()=>HH.sistersWood?.start(ctx,id,L,dry,reachable);
      if(HH.noVoice16)HH.noVoice16.here=home16;
      const last={story,site:later?null:site,lies:site,home:L.start,sea:site?.sea||island.site?.sea||[0,1],id};   // finding Aulinai on the black beach (055zzzzzze)
      let wood=!open||open.sisters()?makeWood()||undefined:null;
      if(!resume)ctx.checkpoint(id);
      ctx.travel(id,dest,{from:resume?(wood?.from||from||(hunt||night||later?L.start:kept?L.gate:L.dara)):null,free:true,
        chapter:later?'LISUNA · YOUR TIME':hunt?'THE THIRD DAY · YOUR TIME':night?'THE SECOND NIGHT':'THE SECOND DAY · YOUR TIME',
        goal:later?'The day is mine':kept?'Meet Asha at the spring':hunt?'Follow the Castilian':night?'Go home to Mother':'Meet Dara at the fold',
        hint:wood?.hint||'The day is yours. Walk where you like.',tod:prep?.tod??(kept?.46:.52),reach:2.4,noPin:open&&!open.ready(),
        hold:()=>!!open||wood?.busy(),cast(h){HH.lastLine16?.cast(h,last);if(walls()&&!kept&&!night&&!hunt&&!later&&dist(P,L.fold)<26)inside(null,'tied');wood?.draw(h);if(!wood?.busy()){open?.watch?.draw();open?.village?.draw();open?.valley?.draw();if(!open?.whistle?.busy())open?.party?.draw();open?.whistle?.draw();open?.pool?.draw();open?.goats?.draw();open?.quarry?.draw();open?.after?.draw();open?.closet?.draw()}},
        tick(dt,P,leg,route,i,b,held){
          // Only the first Get up arms this walk. Reloading or coming back for the cape cannot replay it.
          if(leavingBeach)leavingBeach=HH.openAir16.walk(last,dt,wood?.busy());
          if(!wood?.busy()){const r=HH.lastLine16?.tick(dt,leg,b,held,last);if(r)return r;if(HH.lastLine16?.hold)return}
          if(open){
            const result=open.tick(dt,leg,b,held,wood?.busy());
            if(result)return result;
            open.whistle?.after(leg);
            if(!open.whistle?.busy())open.body?.after(leg);
            open.eye?.after(leg);
            if(open.sisters()&&wood===null&&!story.wood?.terminalReason)wood=makeWood()||undefined;
            if(!open.sisters()&&wood&&!wood.busy()){wood.close(false);wood=null}
          }
          if(!wood?.busy()&&!open?.whistle?.busy()&&HH.noVoice16?.home?.(story,id,L))return 'milk16';
          if(wood?.tick(dt,leg,b,held))return 'woodFail';
          if(wood?.busy())return;
          // No marker and no hint: only a player who goes back to the black sand finds her.
          if(!site||story.strand||later||HH.lastLine16?.on)return;
          if(Math.hypot(P.x-site.x-.5,P.z-site.z-.5)<4.2&&lawLOS(P.x,P.y+1.4,P.z,site.x+.5,site.y+.3,site.z+.5))return 'strand';
        }
      },r=>{
        if(leavingBeach)HH.openAir16.walk(last,0,true);
        open?.watch?.stop();open?.after?.stop();open?.closet?.stop();
        wood?.close(!r||r==='begin');
        if(r==='caughtWater'||r==='bundle')return open.party.resolve(r,stage,view,()=>{open.save();free(id,true)});
        if(r==='bark16'||r==='door16'){
          const perform=r==='bark16'?open.valley.bark:open.valley.door;
          return perform(stage,view,()=>{open.save();free(id,true)});
        }
        if(r==='translate'){
          const q=HH.birthday16.clearing(L.start);
          stage(h=>{
            c117Cast('Lisuna',q.x-.58,q.y,q.z,-Math.PI/2,'watch');
            c117Cast('Mira Vale',q.x+.58,q.y,q.z,Math.PI/2,'watch',{...h.says('Ralena')});
            view(h,'words16',{x:q.x,y:q.y+1.35,z:q.z},2.7,.18,.31,.15);
          },prep.tod);
          return scene('Al alba','Ralena','“At first light.” She makes me say it again, softer. “I want to know why you were close enough to hear it.”','guard',[
            ['I was listening for Father’s name.',()=>{prep.intel.translated=true;open.save();free(id,true)}]
          ]);
        }
        if(typeof r==='string'&&r.startsWith('after:'))return open.after.play(r,stage,view,()=>{open.save();free(id,true)});   // 055zzzzt
        if(r==='pool')return HH.tidePools16.play(ctx,open.pool,stage,view,()=>{open.save();free(id,true)});
        if(r==='whistleFail')return HH.whistle16.resolve(ctx,stage,view,()=>{open.save();free(id,true)});
        if(r==='oren')return HH.roundUp16.talk(ctx,open.goats,stage,view,()=>{open.save();free(id,true)});
        if(r==='herded')return HH.roundUp16.finish(ctx,open.goats,stage,view,()=>{open.save();free(id,true)});
        if(r==='closet:asha')return HH.closet16.braids(ctx,stage,view,()=>{open.save();free(id,true)});
        if(r==='closet'||r==='closet:lesson'||r==='closet:knows')return HH.closet16.play(ctx,stage,view,r==='closet:knows'?'knows':r==='closet:lesson',()=>{open.save();free(id,true)});   // 055zzzzzzg
        if(typeof r==='string'&&r.startsWith('cape:'))return HH.capeBack16.play(r,{ctx,stage,view,at3,SEEN,T,knock,id,site,sea:last.sea,free},()=>{open.save();free(id,true)});   // her father's cape is gone: three ways to be warm again (055zzzzzzr)
        if(typeof r==='string'&&r.startsWith('mark:'))return HH.mark16.play(r,ctx,stage,()=>{open.save();free(id,true)});   // blood on what she wears (055zzzzzzi, 055zzzzzzp)
        if(r==='mill')return HH.mothersStone16.play(ctx,HH.birthday16.clearing(L.start),stage,view,()=>{open.save();free(id,true)});
        if(r==='seen'){
          const again=skip=>{
            if(skip){prep.flags.skipWatch=true;prep.route=''}
            prep.flags.seen=false;
            crouch111(true);open.save();free(id,true);
          };
          const choices=[['Retry from the skyline',()=>again(false)]];
          if(prep.flags.watchFails>=3)choices.push(['Leave the watch',()=>again(true)]);
          stage(h=>{
            c117Cast('Lisuna',P.x,P.y,P.z,P.yaw,'kneel');
            view(h,'seen16',{x:P.x,y:P.y+.95,z:P.z},2.1,.36,P.yaw);
          },prep.tod);
          return scene('Mission failed','Lisuna','The man at the rail stops walking. His arm comes up. A second man turns to look straight at me.','fear',choices);
        }
        if(r==='late')return ctx.finish();
        if(r==='plans'||r==='wait'){
          const back=()=>{open.save();free(id,true)};
          if(r==='wait'){open.wait();return back()}
          stage(h=>{
            const a=P.yaw;
            c117Cast('Lisuna',P.x,P.y,P.z,a,'kneel');
            h.camera(P.x-Math.sin(a+.75)*1.75,P.y+1.22,P.z-Math.cos(a+.75)*1.75,{x:P.x,y:P.y+.95,z:P.z});
          },prep.tod);
          return open.menu(back);
        }
        if(r==='woodFail'){
          const w=story.wood;
          const choices=[['Retry from the warning',()=>{wood.retry();free(id,true)}]];
          if(w.failures>=3)choices.push(['Let them go',()=>{wood.skip();free(id,true)}]);
          return scene('Mission failed','Lisuna',w.defeat==='death'?'I lunged a second time. He had his blade out.':'He caught my wrist. The other man took my feet.','grief',choices);
        }
        if(r==='last16')return HH.lastLine16.play(home16());
        if(r==='home16:back')return HH.goingHome16.back(home16());   // too low on the beach: the sea took the top stones (055zzzzzzz4)
        if(r==='milk16')return HH.noVoice16.milk(home16(),()=>{open?.save();if(night)ending(true);else free(id,true)});   // home that evening with no voice left (055zzzzzzzg)
        if(r==='strand')return strand(id);
        if(hunt)return encounter();
        if(night)return ending(true);
        if(kept)spring();else dawn();
      });
    }
    function strand(id){
      const s=L.aulinai;
      // Preserve the discovery point and the seed's routes. A berth may be a
      // single ledge, so stage the pair on the nearest usable patch of shore.
      let bx=s.x+.5,bz=s.z+.5,by=c117Gy(bx,bz),best=Infinity;
      const near={x:P.x,y:P.y,z:P.z};
      for(let i=-8;i<=8;i++)for(let j=-8;j<=8;j++){
        const x=s.x+.5+i,z=s.z+.5+j,y=c117Gy(x,z),r=Math.hypot(i,j);
        if(typeof natCol==='function'&&(!natCol(s.x+i,s.z+j)||Math.abs(y-terrainHeights[s.x+i+(s.z+j)*SX]-1)>.85))continue;
        if(r>8||y>SEA+10||y<SEA+.6||waterAt(x,y+.1,z)||!standOK(s.x+i,groundY(s.x+i,s.z+j)+1,s.z+j))continue;
        let slope=0;
        for(let k=0;k<8;k++){
          const a=k*Math.PI/4;
          slope=Math.max(slope,Math.abs(c117Gy(x+Math.sin(a)*.92,z+Math.cos(a)*.92)-y));
        }
        const cost=r+Math.abs(y-SEA-1.55)*.75+slope*18;
        if(cost>=best)continue;
        for(let k=0;k<16;k++){
          const a=k*Math.PI/8,u=x+Math.sin(a)*1.85,v=z+Math.cos(a)*1.85,h=c117Gy(u,v);
          const score=cost+Math.abs(h-y)*5+Math.hypot(u-P.x,v-P.z)*.42;
          if(typeof natCol==='function'&&!natCol(Math.floor(u),Math.floor(v)))continue;
          if(score>=best||h<SEA+.55||waterAt(u,h+.1,v)||!lawLOS(u,h+1.1,v,x,y+.28,z))continue;
          if(!standOK(Math.floor(u),groundY(Math.floor(u),Math.floor(v))+1,Math.floor(v)))continue;
          near.x=u;near.y=h+.04;near.z=v;best=score;bx=x;by=y;bz=z;
        }
      }
      at(near,{x:bx,z:bz});
      stage(h=>{
        const x=bx,z=bz,y=by,a=c117Yaw(x-P.x,z-P.z);
        if(s.dna&&!s.dna.storyWear16)Object.assign(s.dna,{storyWear16:'Aulinai',islandBorn115:true,hhOriginalAge:19});
        C117.cast.push({who:'Aulinai',dna:s.dna,age:19,x,y,z,yaw:a+1.2,pose:C117_POSE.lastLie16?'lastLie16':'lie',k:0,pale:{uid:s.dna?.uid??19,k:['tilt']}});
        c117Cast('Lisuna',P.x,P.y,P.z,a,story.strand==='sat'||story.strandKnock?'kneel':'grieve',{...h.says('Lisuna')});
        // Far enough back to hold both of them, however far from her Lisuna stopped.
        at3(SEEN[0],P.x,P.y+1.15,P.z);at3(SEEN[1],x,y+.25,z);
        view(h,'strand',at3(T,(x+P.x)/2,(y+P.y)/2+.66,(z+P.z)/2),
          Math.max(3.2,Math.hypot(x-P.x,z-P.z)*.62+2.1),1.42,a+Math.PI/2,.86,2);
      },id==='spring'?.46:.52);
      const worn=!!(typeof CLOTHES16!=='undefined'&&CLOTHES16.st?.cape),cape=[worn?'Cover her face with your cape.':'Cover her face with palm leaves.',()=>{story.strand='cape';story.strandWith=worn?'cape':'leaves';if(worn)HH.closet16?.lose?.();strandAfter(id)}],   // Father’s cape, if she has it on (055zzzzzzg); if not, what grows there
        sit=['Sit with her until the tide turns.',()=>{story.strand='sat';strandAfter(id)}];
      // The signal the player learned on the first night ("Tap twice on the bark") is offered once more, and nothing
      // answers it: the control that meant the friendship gets no reply (docs/CINEMATIC-EMOTION.md §3.8).
      const tap=['Tap twice on the stone beside her.',()=>{
        story.strandKnock=true;knock({x:bx,y:by,z:bz});
        scene('The first strand','Lisuna','Two taps on the stone, the way we always did. I wait for the answer.\n\nA wave smooths the boot prints away. Nothing answers. Nothing is going to.','grief',[cape,sit]);
      }];
      scene('The first strand','Lisuna','Boot prints. More than I can count, all round her, and the drag of the boat.\n\nTwo knots of my cord are still on her wrist. One has almost worked loose. She came down to the sand because I was on it.','grief',[['Turn her other hand over.',braid]]);
      // Her own braid, from her feet to her back. Jessie, 25 Dec 2026: "yes to her wearing the braid"; "She cut her hair in the woods and alunai found it".
      function braid(){
        story.strandBraid=true;
        scene('The first strand','Lisuna',(story.lost?'There’s something wound round her arm, five times over.':'In the ravine I took it for rope.')+' It’s hair.\n\nIt’s mine. I cut it in the woods, and left it where it fell. She found it. She’s tied the end off with a good knot.','grief',[
          ...(story.knocked||story.foldKnock?[tap]:[]),cape,sit
        ]);
      }
    }
    function strandAfter(id){
      scene('The first strand','Lisuna',story.strand==='cape'?'I can’t carry her. I can’t even say who did this, not in any language Mother taught me.\n\n'+(story.strandWith==='leaves'?'Palm leaves, the widest I could pull down. I put a stone on each corner, and the wind still wants them.':'The cape is the one she always said made me look like a goat.'):'The water comes up to her heels and goes back. I stay until it stops coming.\n\nI tell her about the boat. I tell her I didn’t follow it.','grief',[
        ['Get up.',()=>free(id,false)]
      ]);
    }
    // ---------- day two, kept: the long way ----------
    function spring(){
      at(L.spring,L.wide);
      stage(h=>{
        // Asha beside the spring, a step from Lisuna; they face each other, side-on to the lens.
        const q=L.spring,a=yaw(q,L.wide),ax=q.x+Math.sin(a+1.6)*1.1,az=q.z+Math.cos(a+1.6)*1.1,ay=gy(q),toAsha=c117Yaw(ax-P.x,az-P.z);
        c117Cast('Asha Wren',ax,ay,az,toAsha+Math.PI,'carry',{...h.says('Asha'),held:JAR_HELD});
        c117Cast('Lisuna',P.x,P.y,P.z,toAsha,'watch',{...h.says('Lisuna')});
        at3(SEEN[0],ax,ay+1.5,az);at3(SEEN[1],P.x,P.y+1.5,P.z);
        view(h,'spring',at3(T,(ax+P.x)/2,(ay+P.y)/2+1,(az+P.z)/2),3,.45,toAsha+Math.PI/2,.3,2);
      },.608);
      scene('The long way','Asha','“How long have you been waiting here? Dara says you’re courting me. I told her you’re too serious to court anyone.”\n\nShe lifts the jar onto her hip. It’s full to the lip.','warm',[
        ['Walk her home the long way.',()=>escort('escort',false)],
        ['Take the jar. “You can ask me on the way.”',()=>{
          story.waterLeft=100;
          escort('escort',false);
        }]
      ]);
    }
    function escort(id,resume){
      if(!resume)ctx.checkpoint(id);
      const first=id==='escort',dest=first?L.wide:L.asha,start=resume?(first?L.spring:L.wide):null;
      if(first||resume){const a=start||L.spring;Object.assign(pal,{x:a.x+.8,y:gy(a),z:a.z,yaw:0,anim:0,mvf:0,cursor:0});trail.reset(start||P);}
      const carrying=story.waterLeft!=null;
      let away=0,said=0,warning=false;
      const lines=carrying?
        ['“You always did that for her.”','“She’d give you the empty jar and race you up the hill.”','“I used to hear you both before I saw you.”']:
        ['“Why are we going round by the stones?”','“My arms are going to fall off, Lisuna.”','“If this is about the Castilians, they’re on the beach. Not up here.”'];
      ctx.travel(id,dest,{from:start,chapter:'THE SECOND EVENING',goal:'Walk Asha home the long way',
        hint:carrying?'Keep the jar steady. Ease the stick and stay with Asha.':'She carries a full jar. Stay with her.',
        held:carrying?JAR_HELD:null,tod:first?.615:.63,reach:2.6,
        cast(h){
          walls();
          // Level with Lisuna when she keeps Asha's pace: offset to the side that is clear, eased in and out.
          const s=pal.side||0,c=Math.cos(pal.yaw),n=-Math.sin(pal.yaw),x=pal.x+c*.78*s*(pal.lat||0),z=pal.z+n*.78*s*(pal.lat||0);
          const f=HH.lisunaTalk?.face('Asha Wren',pal);
          c117Cast('Asha Wren',x,c117Gy(x,z),z,pal.yaw,carrying?(f?.look!=null?'heed16':null):'jar16',
          {anim:pal.anim,mvf:pal.mvf,spd:pal.mvf*(carrying?2.15:1.5),held:carrying?null:JAR_HELD,k:pal.mvf*.4,talk:f?.talk,look:f?.look})},
        hold:()=>dist(P,pal)>3.2,
        tick(dt,P,leg){
          // RDR2 lets you hold a button to match a companion's pace; here keeping her pace by hand brings her beside you.
          const pace=carrying?2.15:1.5,sp=Math.hypot(P.vx,P.vz),d0=dist(P,pal);
          pal.side=clamp((pal.side||0)+dt*(d0<3.2&&sp<=pace*1.2+.1?1.2:-2),0,1);
          if((pal.sideT=(pal.sideT||0)-dt)<=0){
            // Which side is clear of walls and trunks, checked four times a second, never per frame.
            pal.sideT=.25;const c=Math.cos(pal.yaw),n=-Math.sin(pal.yaw);pal.lat=0;
            for(const k of SIDES16){const x=pal.x+c*.78*k,z=pal.z+n*.78*k,y=c117Gy(x,z);if(Math.abs(y-pal.y)<.5&&!coll(x,y+.05,z,.22,1.5)){pal.lat=k;break}}
          }
          trail.push(P);trail.step(pal,P,1.4-1.05*pal.side*(pal.lat?1:0),pace,dt);
          const d=dist(P,pal);away=d>9?away+dt:Math.max(0,away-dt);
          const voiced=HH.lisunaTalk?.voiced(id);
          const rush=carrying&&Math.hypot(P.vx,P.vz)>2.65;
          if(rush&&story.waterLeft>0){
            const before=story.waterLeft;
            story.waterLeft=Math.max(0,before-dt*8);
            if(Math.ceil(before/25)!==Math.ceil(story.waterLeft/25))island.mix?.spill(P);
            leg.hint=story.waterLeft>0?'Water spilling · ease the stick · '+Math.ceil(story.waterLeft)+'% left':voiced?'The jar is empty.':'“That was our water for tomorrow.”';
            warning=true;
          }else if(d<=6){
            if(warning){
              leg.hint=carrying?(story.waterLeft>0?'Jar steady. Stay beside Asha.':'The jar is empty. Walk her home.'):voiced?'Walk beside her. Keep her pace.':'“There you are. Wait for me at the turn.”';
              warning=false;
            }
            said+=dt;
            if(!voiced&&said>5.5&&(story.pathLine||0)<lines.length){
              const i=story.pathLine||0;leg.hint=lines[i];story.pathLine=i+1;said=0;
            }
          }
          if(d>6){warning=true;leg.hint=voiced?'Asha is falling behind · Turn back toward her':'“Lisuna, wait for me!” · Turn back toward Asha'}
          if(d>9)leg.hint=voiced?'She is turning for the short way · Go back to her':'“I’m taking the short way!” · Go back to her';
          if(away>4)return 'left';
        }
      },r=>{
        if(r==='left'){story.asha='left';return shortWay()}
        if(first)return escort('longway',false);
        story.asha='safe';home();
      });
    }
    function home(){
      const carrying=story.waterLeft!=null;
      // Cut on the handoff. Asha has taken back the jar at her own door.
      const q=L.asha;
      let door=null,hd=9;
      for(const house of houses){
        const d=dist(house,q);
        if(d>1&&d<hd){door=house;hd=d}
      }
      const out=door?yaw(door,q):yaw(q,L.fold);
      const yard=dry(q.x-Math.sin(out)*1.55,q.z-Math.cos(out)*1.55);
      at(yard&&dist(yard,q)>.9&&Math.abs(yard.y-q.y)<1.1?yard:q,q);
      const ax=P.x===q.x&&P.z===q.z?q.x-Math.sin(out)*1.25:q.x;
      const az=P.x===q.x&&P.z===q.z?q.z-Math.cos(out)*1.25:q.z;
      const ay=c117Gy(ax,az),toAsha=c117Yaw(ax-P.x,az-P.z);
      const mx=(ax+P.x)/2,mz=(az+P.z)/2,light=[1,.61,.32];
      // Lisuna's hands (055zzzzh, HANDS16): she lowers the jar to the stones by Asha's door herself, and Asha lifts it;
      // if it came home three-quarters full she can drink the first mouthful. Where the jar is: 'held' (Lisuna's, being
      // set down), 'asha' (Asha lifts it and offers it), 'drink' (at Lisuna's mouth), 'back' (Asha's again).
      const H=carrying&&typeof HANDS16!=='undefined'&&HANDS16.on?HANDS16:null;
      let jar=H?'held':'asha';
      const jd=Math.hypot(ax-P.x,az-P.z)||1,jx=P.x+(ax-P.x)/jd*.62,jz=P.z+(az-P.z)/jd*.62;
      stage(h=>{
        if(jar==='held'||jar==='drink'||jar==='back'){
          const e=jar==='back'?1:H.name===(jar==='held'?'jar':'drink')?H.k:0;
          c117Cast('Asha Wren',ax,ay,az,toAsha+Math.PI,jar==='back'?'jar16':'watch',{...h.says('Asha'),held:jar==='back'?JAR_HELD:null,look:jar==='held'?.3*e:0});
          c117Cast('Lisuna',P.x,P.y,P.z,toAsha,jar==='held'?'setDown16':jar==='drink'?'drink16':'watch',{k:e,...h.says('Lisuna'),held:jar==='drink'||jar==='held'&&e<.98?JAR_HELD:null});
          if(jar==='held'&&e>=.98)c117Put('workJug19',c117TRS(jx,c117Gy(jx,jz),jz,toAsha));
        }else{
        // After Lisuna set it down, Asha first lifts it off the stones (the same lowering, run backwards).
        const pick=H?clamp(1-h.beat/1.1,0,1):0,offer=clamp((h.beat-(H?1.3:.48))/1.38,0,1);
        c117Cast('Asha Wren',ax,ay,az,toAsha+Math.PI,!carrying?'watch':pick>0?'setDown16':'share16',
          {...h.says('Asha'),held:carrying?JAR_HELD:null,k:pick>0?pick:offer,look:carrying?0:.38*offer});
        c117Cast('Lisuna',P.x,P.y,P.z,toAsha,'watch',{...h.says('Lisuna'),tilt:carrying?-.16*offer:0});
        }
        if(!carrying)c117Put('workJug19',c117TRS(ax+.4*Math.cos(out),ay,az-.4*Math.sin(out),0));
        c117Light(mx,ay+1.42,mz,3.6,light,.85,true);
        at3(SEEN[0],ax,ay+1.5,az);at3(SEEN[1],P.x,P.y+1.5,P.z);
        view(h,'home',at3(T,mx,(ay+P.y)/2+1.19,mz),2.45,.35,toAsha+Math.PI/2,.21,2);
      },.64);
      const kept=story.waterLeft>=75;
      const gift=kept?'“When Aulinai carried it, she always drank the first mouthful and blamed the hill.”\n\nAsha holds the jar out to me. “Go on. I won’t tell.”':'She weighs the jar in her hand. “We’ll have to come back in the morning. You’re coming with me.”\n\nI nod. I can’t tell her why I’m afraid to let her go alone.';
      const coda=HH.lisunaTalk?.coda('home',story)||'';
      const give=()=>{jar='asha';
      scene('The long way','Asha',(carrying?gift:'She sets the jar down at her door and looks back up the hill, at the goat fold, for a long moment.\n\n“You walked me round that wall like it was a grave. I’m not going to ask tonight.” She picks the jar up again. “Tomorrow you’re going to tell me.”')+coda,'guard',[
        ...(H&&kept?[['Drink the first mouthful.',()=>{
          jar='drink';scene('The long way','Lisuna','I take it from her with both hands.','warm',[]);
          H.begin(ctx,{name:'drink',kind:'hold',T:1.5,end:'sip',hint:'Hold A · lift the jar and drink'},()=>{
            story.mouthful16=true;jar='back';
            scene('The long way','Asha','Cold. It tastes of the jar.\n\nAsha takes it back and doesn’t drink. “Now blame the hill.”','warm',[['Go home to Mother.',ending]]);
          });
        }]]:[]),
        ['Go home to Mother.',ending]
      ]);
      };
      if(!H)return give();
      scene('The long way','Lisuna','Her door. The jar has pulled at my arm all the way round the hill.','guard',[]);
      H.begin(ctx,{name:'jar',kind:'hold',T:1.3,end:'thunk',hint:'Hold A · set the jar down by her door'},give);
    }
    function shortWay(){
      stage(h=>{const a=yaw(P,L.fold);c117Cast('Lisuna',P.x,P.y,P.z,a,'watch',{});view(h,'short',at3(T,P.x+Math.sin(a)*1.5,P.y+1.2,P.z+Math.cos(a)*1.5),2.6,.4,a+Math.PI)},.635);
      scene('The short way','Lisuna','Behind me, a long way behind: “I’m not walking round the whole hill for your nerves.”\n\nShe’s taken the path under the fold. The goats are screaming.','fear',[
        ['Run.',()=>rescue(false)]
      ]);
    }
    function rescue(resume){
      if(!resume)ctx.checkpoint('rescue');
      ctx.travel('rescue',L.gate,{from:resume?L.spring:null,chapter:'THE SECOND EVENING',goal:'Get to Asha',hint:'The path under the goat fold. Run.',tod:.638,reach:2.6,cast:walls},()=>attack());
    }
    function attack(){
      HH.lisunaVoice?.warm(['scream_agony','scream_terror','soft']);
      // Stay to one side of the gate so she is visible when Oswin turns.
      const a=L.face;
      at({x:L.gate.x+Math.cos(a)*1.18,y:gy(L.gate),z:L.gate.z-Math.sin(a)*1.18},L.fold);story.asha=null;
      bleat.play?.()?.catch?.(()=>{});
      stage(h=>fold(h,'attack'),.642);
      // Offering the arm is held, not picked: A (or Enter, or a long press) for 1.25 s while he has her. Let go and it
      // stops. He does not wait: after 16 s with nothing done, he has Asha's arm (docs/CINEMATIC-EMOTION.md §3.8).
      const cin=HH.lisunaCinema,ARM='Put your arm between them.';
      let holdT=-1,panic=0,warned=false;
      scene('The peg','Lisuna','The peg is in the grass. Oswin is on her. '+(story.waterLeft!=null?'I drop the jar. It cracks on the stones.':'The jar has rolled down into the thorns.')+'\n\nAsha isn’t screaming. She’s saying his name, his house name, over and over, the way you’d wake someone.','fear',[
        ['Pull Asha clear.',()=>bitten('asha')],
        [ARM,()=>{if(!cin?.held)return bitten('lisuna');if(holdT<0)holdT=0}],
        ...(story.track==='call'?[['Risk the ferry call. Pull her away when he turns.',ferry]]:[])
      ]);
      if(!cin?.prepHold?.(ARM))return;
      ctx.onFrame(dt=>{
        if(fought)return;
        panic+=dt;
        if(holdT>=0){
          if(cin.held()){holdT+=dt;cin.fill(holdT/1.25);if(holdT>=1.25){story.armHeld=+panic.toFixed(1);return bitten('lisuna')}}
          else{holdT=-1;cin.fill(0)}
        }
        if(panic>=8&&!warned){warned=true;const f=ctx.el('footer');if(f)f.textContent='He won’t let go of her. Hold A to put your arm between them.'}
        if(panic>=16){story.armLate=true;return bitten('asha')}
      });
    }
    // The player bets on Oswin still remembering his work. One attempt, no reload of the scene.
    function ferry(){
      unwarn();
      callAge=0;knock();stage(h=>fold(h,'call'),.642);
      scene('One back','Lisuna','Two for the ferry. Wait for him to turn. If I move too soon he’ll take my arm.','guard',[
        ['Pull Asha clear.',()=>{
          if(callAge<1.25)return bitten('lisuna');
          if(callAge>=3.8)return bitten('asha');
          story.asha='clear';HH.lisunaVoice?.cue('soft');if(typeof AFTER16!=='undefined')AFTER16.fright(.85,'clear');
          stage(h=>fold(h,'attack'),.642);
          scene('One back','Asha','“You knew what he’d answer.”\n\nShe checks my hands for blood before she lets go. Then she steps away from me.\n\n“You knew he was here when you let me walk that way.”','grief',[
            ['“Yes. I did.”',ending]
          ]);
        }]
      ]);
      const prompt=ctx.el('p');if(HH.acted16)ctx.el('footer').textContent='Wait until he turns to you.';
      ctx.onFrame(dt=>{
        callAge+=dt;
        if(callAge>=3.8)return bitten('asha');
        if(callAge>=1.25&&callAge-dt<1.25){
          island.mix?.hit(L.post,true);if(HH.acted16)ctx.el('footer').textContent='He has turned. Pull her clear now!';else prompt.textContent='One back. He’s looking at me. Pull her clear now!';
        }
      });
    }
    /* what the button does in the fight is no longer said once the fight is over */
    let fought=false;   // the clock of the fight stops with it: it went on under the next pages, wrote its hint there and could bite twice
    function unwarn(){fought=true;const f=ctx.el('footer');if(f&&/^He won’t let go/.test(f.textContent))f.textContent='↑ ↓ Choose    A / Enter Act'}
    function bitten(who){
      unwarn();
      stage(h=>fold(h,'attack'),.642);
      story.asha=who;
      if(typeof AFTER16!=='undefined'){AFTER16.fright(1,'attack');if(who==='lisuna')AFTER16.bitten()}
      HH.lisunaVoice?.cue(who==='lisuna'?'scream_agony':'scream_terror',true);
      scene('The peg','Oren',(who==='asha'?'I drag her back by her cloak. Not fast enough. His teeth close on her forearm and let go.\n\n':'I put my arm in his mouth. It doesn’t hurt yet. Then it does.\n\n')+'Oren comes over the wall with the rope. He gets it round Oswin’s chest and pulls him back against the post, talking, talking, in the voice for the goats.\n\n“Tami romatha. Tami romatha.” It isn’t true any more.','grief',[
        [who==='asha'?'Bind Asha’s arm. Take her to Lina.':'Hide your arm. Take Asha home.',ending]
      ]);
    }
    // ---------- day three, told: the treeline ----------
    function dawn(){
      // Lisuna's hands (055zzzzh, HANDS16): Oren can't knot the rope with one hand, so Lisuna ties it on his good wrist
      // with the ferry knot, two passes and a pull, at the gap in the wall. Without HANDS16 the scene is as it was.
      const H=typeof HANDS16!=='undefined'&&HANDS16.on?HANDS16:null;
      let tying=H?'tie':null;
      at(L.gate,L.post);stage(h=>tying?knot(h,tying,H):fold(h,'dawn'),.985);
      if(!H)return scene('Before first light','Dara','Dara is already at the wall. She hasn’t slept. Oren has the rope around Oswin’s waist and the end around his own good wrist.\n\n“Walk in front with the lamp,” Dara says. “He follows a light. They all do.”','grief',[
        ['Take the lamp. Lead them to the trees.',()=>treeline(false)]
      ]);
      scene('Before first light','Dara','Dara is already at the wall. She hasn’t slept. Oren has the rope round Oswin’s waist. He holds out the other end and his good wrist. He can’t knot it with one hand.','grief',[]);
      H.begin(ctx,{name:'cord',kind:'turn',stroke:'rasp',end:'creak',hint:'Left stick round twice · the two passes of the ferry knot    (or hold A)',pull:'Pull the left stick back · draw the knot tight    (or press A)'},()=>{
        story.knot16=true;tying='tied';
        scene('Before first light','Dara','Oren tests it against his wrist and nods.\n\n“Walk in front with the lamp,” Dara says. “He follows a light. They all do.”','grief',[
          ['Take the lamp. Lead them to the trees.',()=>treeline(false)]
        ]);
      });
    }
    // The knot, a step outside the gap: Oswin tied at the post, the rope running from his waist out through the gap to
    // the knot between them; Lisuna and Oren side-on to the wall, facing each other; Dara's lamp beside them. The lens
    // stands outside looking back at the fold, a little round toward Oren so Lisuna's face and hands are seen.
    function knot(h,tying,H){
      walls();
      const p=L.post,py=gy(p),u=Math.sin(L.face),v=Math.cos(L.face);
      pale(p.x+u*.3,py,p.z+v*.3,L.face+Math.PI,'tied16');
      let ox=L.gate.x-p.x,oz=L.gate.z-p.z;const ol=Math.hypot(ox,oz)||1;ox/=ol;oz/=ol;
      const sx=-oz,sz=ox,cx=L.gate.x+ox*1.05,cz=L.gate.z+oz*1.05;
      const lx=cx+sx*.31,lz=cz+sz*.31,rx=cx-sx*.31,rz=cz-sz*.31,ly=c117Gy(lx,lz),ry=c117Gy(rx,rz);
      const tied=tying==='tied'||H.name==='cord'&&H.k>=1;
      c117Cast('Oren Clay',rx,ry,rz,c117Yaw(sx,sz),tied?'watch':'wrist16',{...h.says('Oren'),held:BAND_HELD});
      c117Cast('Lisuna',lx,ly,lz,c117Yaw(-sx,-sz),tying==='tie'?'tie16':'watch',{k:H.name==='cord'?H.k:1,...h.says('Lisuna')});
      const ky=(ly+ry)/2+(tied?.82:1.02);
      span(p.x+u*.3,py+.55,p.z+v*.3,cx,ky,cz);
      const dxx=cx+sx*1.25-ox*.2,dzz=cz+sz*1.25-oz*.2,dy=c117Gy(dxx,dzz);
      c117Cast('Dara Wren',dxx,dy,dzz,c117Yaw(cx-dxx,cz-dzz),'lamp16',{...h.says('Dara')});
      HH.acted16.lit(dxx,dy+1.05,dzz,5,[1,.55,.25],1.25);   // from the lamp in her hand
      at3(SEEN[0],lx,ly+1.4,lz);at3(SEEN[1],rx,ry+1.4,rz);
      view(h,'knot',at3(T,cx,ky-.05,cz),2.5,.3,Math.atan2(ox-sx*.45,oz-sz*.45),.12,2);
    }
    // A hand and a belt, joined by two lengths of the existing canoe cord.
    // Raise the middle as Oswin falls behind. No simulated chain.
    function span(x,y,z,a,b,c){
      const dx=a-x,dy=b-y,dz=c-z,len=Math.hypot(dx,dy,dz);
      if(len>.01)c117Put('canoeLine18',c117TRS(x,y,z,Math.atan2(dx,dz),Math.acos(clamp(dy/len,-1,1)),0,[1.8,len,1.8]));
    }
    function tether(k){
      const a=pal2.yaw,s=Math.sin(a),c=Math.cos(a);
      const x=pal2.x+.21*c-.41*s,z=pal2.z-.21*s-.41*c,y=pal2.y+1.12-.1*k;
      const ox=pal.x+.14*Math.sin(pal.yaw),oz=pal.z+.14*Math.cos(pal.yaw),oy=pal.y+.93;
      const mx=(x+ox)*.5,mz=(z+oz)*.5,my=(y+oy)*.5-.19*(1-k);
      span(x,y,z,mx,my,mz);span(mx,my,mz,ox,oy,oz);
    }
    function treeline(resume){
      if(!resume)ctx.checkpoint('treeline');
      let tension=0;
      const from=L.gate,u=Math.sin(L.face),v=Math.cos(L.face);
      const lineUp=(person,back,side)=>{
        const x=from.x-u*back+v*side,z=from.z-v*back-u*side;
        Object.assign(person,{x,y:c117Gy(x,z),z,yaw:L.face+Math.PI,anim:0,mvf:0,cursor:0});
      };
      lineUp(pal,.8,0);lineUp(pal2,1.76,.2);lineUp(pal3,1.92,-.72);trail.reset(from);
      ctx.travel('treeline',L.edge,{from,chapter:'THE THIRD MORNING',goal:'Lead Oswin to the treeline',hint:'Walk. He pulls when you hurry.',tod:.99,reach:2.4,
        cast(h){
          walls();
          const T16=HH.lisunaTalk,fo=T16?.face('Oswin Reed',pal);
          pale(pal.x,pal.y,pal.z,pal.yaw,null,{anim:pal.anim,mvf:pal.mvf,spd:pal.mvf,talk:fo?.talk});
          const strain=Math.min(1,tension/1.15),fr=T16?.face('Oren Clay',pal2);
          // Oren talks to Oswin, not to Lisuna: his head goes to the man on the rope in front of him.
          c117Cast('Oren Clay',pal2.x,pal2.y,pal2.z,pal2.yaw,'rope16',{k:strain,anim:pal2.anim,mvf:pal2.mvf,spd:pal2.mvf,held:BAND_HELD,talk:fr?.talk});
          tether(strain);
          const fd=T16?.face('Dara Wren',pal3);
          c117Cast('Dara Wren',pal3.x,pal3.y,pal3.z,pal3.yaw,fd?.look!=null?'heed16':null,{anim:pal3.anim,mvf:pal3.mvf,spd:pal3.mvf,talk:fd?.talk,look:fd?.look});
          // The lamp she carries: a small kept light at her hand, cheap (one glow, one light).
          const lx=P.x+Math.sin(P.yaw+.5)*.32,lz=P.z+Math.cos(P.yaw+.5)*.32;
          c117Put('glow',c117TRS(lx,P.y+.95,lz,0,0,0,.4),{add:true,tint:K117.glass,a:.6});c117Light(lx,P.y+1,lz,4,[1,.5,.2],.9,true);
        },
        tick(dt,P,leg){
          trail.push(P);trail.step(pal,P,1.5,2.4,dt);trail.step(pal2,P,2.7,2.4,dt);trail.step(pal3,P,4.1,2.4,dt);
          const fast=Math.hypot(P.vx,P.vz)>2.1;
          tension=Math.max(0,Math.min(1.6,tension+dt*(fast?.9:-.5)));live.tension=tension;HH.lisunaCinema?.rope?.(tension,dt);
          leg.hint=tension>.8?'The rope goes tight. Oren digs his heels in · slow down':tension>0?'Easy. He is looking at the lamp.':'Walk. He pulls when you hurry.';
          if(tension>=1.6)return 'balked';
        }
      },r=>{
        if(r==='balked'){
          failures++;
          return scene('Mission failed','The treeline','Oswin sits down in the path and won’t move. When Oren pulls, he pulls back, and Oren goes down on the stones with the rope round his wrist. Dara gets them both up. Nobody speaks.','fear',[
            ['Retry from the fold.',()=>treeline(false)],
            ...(failures>=3?[['Let Oren set the pace.',()=>{story.pace='oren';edge()}]]:[])
          ]);
        }
        edge();
      });
    }
    function edge(){
      at(L.edge,L.fold);
      let bowl=null;
      stage(h=>{
        // Yaw a faces the trees, (fx,fz). Oswin is a step ahead of the lamp, walking in with his back to them; Dara beside
        // him with the rope she has just taken off; Oren down on the near side; the lens off the near side, a little behind.
        const q=L.edge,qy=gy(q),a=yaw(L.fold,q),fx=-Math.sin(a),fz=-Math.cos(a),sx=Math.cos(a),sz=-Math.sin(a);
        const ox=q.x+fx*1.5,oz=q.z+fz*1.5;
        // Once he has walked into the trees (story.treeline is set by the choice after it), he is gone from the shot; he
        // was left kneeling at the edge while the text said he had walked in.
        if(!story.treeline)pale(ox,qy,oz,a,'knot16');
        c117Cast('Dara Wren',q.x+fx*.7-sx*.9,qy,q.z+fz*.7-sz*.9,c117Yaw(ox-q.x-fx*.7+sx*.9,oz-q.z-fz*.7+sz*.9),'watch',{...h.says('Dara')});
        c117Cast('Oren Clay',q.x+sx*1.1,qy,q.z+sz*1.1,a,story.treeline==='home'?'watch':'grieve',{...h.says('Oren'),held:BAND_HELD});
        if(bowl){
          // Lisuna's hands (055zzzzh): she kneels and sets Oren's bowl on a root, a little way into the light.
          const e=bowl==='hand'&&HANDS16.name==='bowl'?HANDS16.k:1;
          c117Cast('Lisuna',P.x,c117Gy(P.x,P.z),P.z,a,'setBowl16',{k:e,...h.says('Lisuna'),held:e<.97?FEED_HELD[1]:null});
          if(e>=.97){const bx=P.x+fx*.62,bz=P.z+fz*.62,by=c117Gy(bx,bz);c117Put('root16',c117TRS(bx,by,bz,a+.4,0,0,1));c117Put('bowl16',c117TRS(bx,by+.19,bz,a,0,0,1))}
        }else c117Cast('Lisuna',P.x,c117Gy(P.x,P.z),P.z,a,'lamp16',{...h.says('Lisuna')});
        HH.acted16.lit(P.x+fx*.36,c117Gy(P.x,P.z)+1,P.z+fz*.36,5,[1,.5,.2],.95);
        at3(SEEN[0],ox,qy+1.4,oz);at3(SEEN[1],P.x,P.y+1.4,P.z);
        view(h,'edge',at3(T,q.x+fx*.75,qy+1.1,q.z+fz*.75),3.6,.45,a+Math.PI/2-.5,.3,2);
      },.004);
      scene('The treeline','Dara','Dara takes the rope off him herself. She stands close enough to smell. She says his true name. I’m not meant to hear it, so I don’t.\n\nHe stops humming. He looks at the lamp, then at Oren, then he walks into the trees as if someone called him for supper.','grief',[
        ['Leave the bowl at the trees.',()=>{
          story.treeline='bowl';
          if(typeof HANDS16==='undefined'||!HANDS16.on)return after();
          bowl='hand';scene('The treeline','Lisuna','Oren’s bowl is still in my hands.','grief',[]);
          HANDS16.begin(ctx,{name:'bowl',kind:'hold',T:1.4,end:'knock',hint:'Hold A · kneel and set the bowl on the root'},()=>{bowl='root';after()});
        }],
        ['Take Oren home.',()=>{story.treeline='home';after()}]
      ]);
    }
    function after(){
      scene('The treeline','Oren',story.treeline==='bowl'?'I set Oren’s bowl on a root where the light comes through. Oren watches me do it and doesn’t say anything.\n\n“Nuvetan olvunsa toliltha.” He went to the woods. I saw it. He says it to the trees, not to me.':'I take his good arm. He lets me. Halfway down he stops and unties the cloth and looks at what’s under it, as if it belongs to somebody else.\n\n“You told it right,” he says. “I hate that you told it right.”','grief',[
        ['Go home to Mother.',ending]
      ]);
    }
    // ---------- the end of her act ----------
    // A quiet beat before Ralena speaks (055zzzzk, 22 Dec, Jessie's idea 6): Lisuna on the step at first light, Oren's
    // goats in the thorn below the wall, nothing said and no music; then what she keeps from Ralena. Once per act.
    let still=false;
    function quiet(then){
      if(HH.killMemory16?.morning(ctx,()=>quiet(then)))return;   // a kill dreamt first, if the night had no sleep (055zzzzn)
      const Q=HH.lisunaMorning;still=true;
      const s=L.start,b=island.site.beach||s;let ox=b.x-s.x,oz=b.z-s.z;const ol=Math.hypot(ox,oz)||1;ox/=ol;oz/=ol;
      const goats=Q.place(s,ox,oz,dry),q=goats.q;ox=goats.ox;oz=goats.oz;const f=c117Yaw(ox,oz),sx=-oz,sz=ox;
      at(q,null);
      stage(h=>{
        const y=gy(q);
        c117Put('step16',c117TRS(q.x,y,q.z,f,0,0,1));
        c117Cast('Lisuna',q.x,y,q.z,f,'stepSit16',{...h.says('Lisuna')});
        Q.draw(goats,h.beat);
        // First the place: her on the stone, a goat in the thorn at the edge of it. When it calls, the lens is on her face (055zzzzzzn).
        at3(SEEN[0],q.x,y+1.05,q.z);at3(SEEN[1],q.x+ox*.3,y+.55,q.z+oz*.3);
        // Near enough to read it, and high enough to see over the stones of the yard to her knees (26 Dec: she was hidden to the chin).
        view(h,'still',at3(T,q.x+ox*.3-sx*.15,y+.90,q.z+oz*.3-sz*.15),3.1,.55,Math.atan2(ox+sx*.42,oz+sz*.42),.12,1);
      },{tod:goats.tod,grade:'none',amb:.42});   // the light of that hour, and not the strong fill the darker pages have: she and the goats glowed in the shade
      scene('Morning','Lisuna',Q.text(story),'grief',[]);
      let t=0,bleat=false;
      ctx.onFrame(dt=>{
        t+=dt;if(!bleat&&t>2.6){bleat=true;Q.bleat()}
        if(t<8)return;
        Q.shown++;const card=Q.kept(story);
        const go=()=>{Q.clear();then()};
        if(card)scene('What I didn’t tell Mother','Lisuna',card,'grief',[['Go in.',go]]);
        else scene('Morning','Lisuna',Q.text(story),'grief',[['Go in.',go]]);
      });
    }
    function ending(home=false){
      if(home!==true&&story.fold==='kept'&&HH.openDays16)return free('night16');
      if(!still&&HH.lisunaMorning?.on)return quiet(()=>ending(true));
      at(L.start,null);
      stage(h=>{
        // On the path to the open door, as in the night (055zzzb homeSide).
        const H=h.home(L.start),x=H.x,y=H.y,z=H.z,rx=H.sz,rz=-H.sx;
        for(let i=0;i<H.near.length;i++)C117.hid.push(H.near[i]);
        c117Cast('Lisuna',x-rx*.58,c117Gy(x-rx*.58,z-rz*.58),z-rz*.58,c117Yaw(rx,rz),'kneel',{...h.says('Lisuna'),look:.12});
        c117Cast('Mira Vale',x+rx*.58,c117Gy(x+rx*.58,z+rz*.58),z+rz*.58,c117Yaw(-rx,-rz),'kneel',{...h.says('Ralena')});
        h.camera(x+H.sx*H.d+rx*.18,y+1.32,z+H.sz*H.d+rz*.18,{x,y:y+.72,z});
      },.055);
      const fold=story.fold==='told'?(story.account==='seen'?'“Dara came to me after. She said you told it with the right endings. She didn’t say anything else. From Dara that is a great deal.”':'“Dara says you told her he asked for her. Did he?”'):
        story.asha==='clear'?'“Asha came here shaking. Asked if I’d known too.” Mother waits for me to answer. “I had to ask her what she meant.”':
        story.asha==='safe'?'“Asha came by. She asked me why my daughter walks her home like a guard. I told her you were eighteen and strange.”':
        story.asha==='asha'?'“Lina has Asha’s arm in the sameli smoke. Asha won’t say who did it. Lina says she looks at you when she doesn’t say it.”':
        '“Hold out your arm.”\n\nI don’t.\n\n“Don’t lie to the keeper of names, Lisuna. I can smell the cloth.”';
      const feet=story.track?(story.strand?'\n\nI tell her how we used to walk in one set of footprints. “I know,” she says. “You came home with four dirty feet.”':'\n\n“I used to know you’d both been out,” she says. “One set of prints. Four dirty feet.”'):'';
      const lost=story.strand&&(story.strandHeard==='ralena'||story.grave16)?'\n\nAulinai’s name isn’t with the missing any more. She moved it before I was awake. Neither of us says anything about it.':   // she was there, or the whole village was (055zzzzzzz4)
        story.strand?'\n\nI tell her about the two knots on Aulinai’s wrist'+(story.strandBraid?', and what was on the other one':'')+'. She closes her eyes. “Then she isn’t missing. I will move her name.”':'\n\nShe doesn’t ask about Aulinai. She sets the bread out anyway. Two pieces.';
      const told=story.asha==='safe'?HH.lisunaTalk?.coda('ending',story)||'':'';
      // Lisuna keeps the women's names to herself. No information travels
      // to Ralena or Álvaro from a route the player did not witness.
      const wood=story.wood;
      const names=!wood?.heardNames?'':wood.grabAttempted?
        '\n\nI rub the back of my head. I can still feel Hesa’s sleeve stretching in my fist.':
        '\n\nI draw two circles in the crumbs. Hesa. Tavi. I sweep them into my palm before Mother can ask.';
      const mill=story.prep16?.family?.ralena;
      const edge=mill===1?'Mother turns my piece round so the crisp edge is on my left. We both laugh. Then she sees my face.\n\n':
        mill===-1?'There’s flour in the creases of her wrist. I reach to brush it off. She pulls her hand away.\n\n':'';
      const words=story.prep16?.intel;
      const translation=words?.words?.includes('al alba')?'“Agua. Cuerda.” Water. Rope. I know those. “Al alba?” Mother stops chewing. “At first light. Where did you hear that?”\n\n':'';
      if(translation)words.translated=true;
      const vigil=story.prep16?.family?.amara?'“Amara brought the lamp back. She said you kept your eyes shut.” Mother touches the soot on my cheek.\n\n':'';
      const shells=story.prep16?.family?.ivo;
      const thread=shells===1?'Ivo has tied the little shell to my basket. There’s a second loop beside it, empty.\n\n':
        shells===-1?'Ivo is still on the ridge. Mother says he wouldn’t let anyone take his watch.\n\n':'';
      const warned=story.prep16?.warned16,heard=story.prep16?.flags?.heard16;
      const whistled=(warned?.ivo?'Ivo whistled back from the ridge yesterday, low and twice. This morning he asks which way I’m going before I’ve stood up.\n\n':'')+
        (warned?.asha?'Asha is at our door before the fire is lit. “I heard you from the spring. Don’t do that near them again.” She holds my wrist too hard.\n\n':'')+
        (heard?'Mother doesn’t ask about the whistle. She checks the bar on the door twice.\n\n':'');
      const herd=story.prep16?.family?.oren;
      const milk=herd===1?'There’s a gourd of goat’s milk on our step, still warm. Oren’s knot is on the stopper.\n\n':
        herd===-1?'I can hear Oren’s goats under the rock. He walked past our door before it was light and didn’t stop.\n\n':'';
      const supper=HH.openHunt16?.supper(story.prep16)||'';
      const bread=HH.openBody16?.offer('breakfast',story.prep16)||'';
      const marks=story.prep16?.flags?.traces;
      const cuts=marks?.includes('notches')?'\n\nI run a nail down the leg of my stool. Two little cuts, side by side.':'';
      // Two nights on, Ralena still carries her choice on the strand (055zzzl, story.ralena16). She never says what it was.
      const strand=story.ralena16==='fought'?'“Stay off the shore after dark.” Mother says it to the fire, not to me. “Whoever calls your name.”\n\n':
        story.ralena16==='yielded'?'“You kicked so hard, before you were born,” Mother says, out of nowhere. “I never told you that.” She doesn’t say why she’s telling me now.\n\n':'';
      scene('The third morning','Ralena',strand+supper+bread+edge+thread+milk+whistled+translation+vigil+fold+told+lost+feet+names+cuts,'grief',[
        [HH.openDays16?'Step outside':'Follow the Castilian from the first landing',()=>{remember();if(HH.openDays16)free('hunt16');else encounter()}]
      ]);
    }
    // The people who were there remember it in their own records (remember68) and the island's (event71).
    function remember(){
      // remember68 keeps one memory per person, kind and day, so each note carries its own kind (a second 'lisunaDays'
      // note for Oren or Asha on the same day was silently dropped).
      let n=0;const note=(name,text)=>{try{const e=campaignPerson70(name);if(e)remember68(e,'lisunaDays'+(n++?n:''),text,0)}catch(_){}};
      if(story.fold==='kept')note('Oren Clay',story.asha==='clear'?'Oswin answered the ferry call. I heard him.':'Lisuna found Oswin at the fold and kept it. She helped me drive the peg.');
      if(story.listen==='spotted')note('Oren Clay','I caught Lisuna leaning over the stones to watch us.');
      if(story.listen==='called')note('Oren Clay','Lisuna called out to me before I had finished feeding him.');
      if(story.fold==='told'){note('Oren Clay',story.listen==='away'?'Lisuna went to Dara without asking me.':'Lisuna told Dara about Oswin.');note('Dara Wren',story.account==='seen'?'Lisuna told me about my brother with the right endings.':'Lisuna said my brother asked for me. Nobody saw that.')}
      if(story.asha==='clear')note('Asha Wren','Lisuna called the ferry. She saved my arm. She knew he was there all along.');
      if(story.asha==='safe'&&story.waterLeft!=null)note('Asha Wren',story.waterLeft>=75?'We shared the first drink on my doorstep.':'Tomorrow Lisuna owes me another trip to the spring.');
      if(story.asha==='safe')note('Asha Wren','Lisuna walked me home round the goat fold and would not say why.');
      if(story.asha==='asha')note('Asha Wren','Oswin bit me on the path under the fold. Lisuna knew he was there.');
      if(story.asha==='lisuna')note('Asha Wren','Lisuna put her arm between Oswin and me.');
      HH.openHunt16?.remember(story.prep16,note);
      try{event71('lisunaDays',{fold:story.fold,asha:story.asha||null,treeline:story.treeline||null,strand:story.strand||null})}catch(_){}
    }
    // ---------- resume from a checkpoint ----------
    function encounter(leg){
      goats.pause();
      HH.firstEncounter.play(ctx,{L,at,view,dry,reachable,hidden},leg);
    }
    if(resume&&HH.firstEncounter?.owns(resume))return encounter(resume);
    if(!resume)return morning();
    if(HH.twoSteps16?.owns(resume)){goats.pause();return HH.twoSteps16.play(ctx,{L,at,stage,view,dry,reachable,hidden,trail},resume)}
    ({later16:()=>free('later16',true),night16:()=>free('night16',true),hunt16:()=>free('hunt16',true),search:()=>search(true),dara:()=>daraLeg(true),spring:()=>free('spring',true),dusk:()=>free('dusk',true),
      escort:()=>escort('escort',true),longway:()=>escort('longway',true),rescue:()=>rescue(true),treeline:()=>treeline(true)})[resume]();
  }
  // ---------- later, in Mateo's time: the island remembers ----------
  // Only once his clock has passed the days she lived (her act ran ahead of his landing by up to three days).
  const W=(f,lemma,sfx)=>({f,lemma,sfx:sfx||[]});
  const LINES=[
    {id:'orenKept',k:'Tami romatha. Si ma tole.',gloss:'rope bind-witnessed. you not go',en:'The rope holds. I saw it. Do not go there.',use:'Oren Clay, after Lisuna kept the fold (Jessie to check)',
      words:[W('Tami','tami'),W('romatha','roma',['tha']),W('Si','si'),W('ma','ma'),W('tole','tole')]},
    {id:'orenTold',k:'Nuvetan olvunsa toliltha.',gloss:'the-Pale forest-at go-past-witnessed',en:'The Pale one went to the woods. I saw it.',use:'Oren Clay, after the treeline (Jessie to check)',
      words:[W('Nuvetan','nuvetan'),W('olvunsa','olvun',['sa']),W('toliltha','tole',['il','tha'])]},
    {id:'ashaLong',k:'Lisuna tano tolmira evaliltha.',gloss:'Lisuna long path-by walk-past-witnessed',en:'Lisuna walked the long way. I saw it.',use:'Asha Wren, walked home safe (Jessie to check)',
      words:[W('Lisuna','Lisuna'),W('tano','tano'),W('tolmira','tolmi',['ra']),W('evaliltha','eval',['il','tha'])]},
    {id:'ashaBlood',k:'Nen nute vosa aatha.',gloss:'my hand blood be-witnessed',en:'There is blood on my hand. I saw it.',use:'Asha Wren, bitten under the fold (Jessie to check)',
      words:[W('Nen','ne',['n']),W('nute','nute'),W('vosa','vosa'),W('aatha','aa',['tha'])]},
    {id:'daraTrue',k:'Lisuna aano leniltha.',gloss:'Lisuna true say-past-witnessed',en:'Lisuna told it true. I heard it myself.',use:'Dara Wren, after the right endings (Jessie to check)',
      words:[W('Lisuna','Lisuna'),W('aano','aano'),W('leniltha','lenu',['il','tha'])]}
  ];
  try{for(const p of LINES)if(!KEILAN72.phrases.some(q=>q.id===p.id))KEILAN72.phrases.push(p)}catch(_){}
  const spoken={};let acc=0,cache=null,cacheDay=-1,cacheAge=0;
  function speaker(){
    // The shore state is a copy; read it once a day or every half minute, never every tick.
    if(cacheDay===dayCount&&(cacheAge+=1)<30)return cache;
    cacheDay=dayCount;cacheAge=0;
    return cache=lines();
  }
  function lines(){
    if(!HH.shore18.active())return null;
    const s=HH.shore18.state(),r=s.lisuna;
    if(!r||!r.fold||r.pending||dayCount<s.firstArrival+2)return null;
    HH.valley16?.remember(r);
    if(r.fold==='told')quietOswin();
    if(r.asha==='asha'||r.asha==='lisuna')biteFromFold(r.asha==='asha'?'Asha Wren':'Lisuna');
    if(r.fold==='kept'){
      if(r.asha==='clear')return []; // The peg failed but nobody bled.
      if(r.asha==='asha'||r.asha==='lisuna')return [['Asha Wren','ashaBlood']];
      return r.asha==='safe'?[['Oren Clay','orenKept'],['Asha Wren','ashaLong']]:[['Oren Clay','orenKept']];
    }
    return [['Oren Clay','orenTold'],...(r.account==='seen'?[['Dara Wren','daraTrue']]:[])];
  }
  // The voices at the door (033, S118, Jessie's rules of 25 Nov 2026): Oswin calls at the Potter's House for Dara and at
  // the Reed House for Oren, and nothing quiets a voice but someone who loved him facing him and saying the true name.
  // Told: Dara did that at the treeline, close enough to smell, and he walked into the trees, so once Mateo's clock has
  // passed that morning both doors fall quiet, as if she had named him at the bar. Kept: Oren pegs him at the fold and
  // the peg comes out after moonrise some nights (Oren says so at the bowl), so the voice still comes to both doors.
  function quietOswin(){
    try{
      if(typeof S118==='undefined'||!S118.voice)return;
      for(const [id,home] of [['kin:oswin',1],['kin:oswin2',2]]){
        const rec=S118.voice[id]||(S118.voice[id]={nights:[],quiet:null,who:'Oswin',home});
        // quiet is read as a truth value, so day 0 is stored as 1.
        if(!rec.quiet){rec.quiet=Math.max(1,dayCount|0);rec.by='orig.dara-wren';rec.where='treeline'}
      }
    }catch(_){}
  }
  // The bite under the fold infects (Jessie, 18 Dec): once Mateo's clock reaches that night, the one who took it carries
  // the infection (PALEBITE16, 055zzzd). Nineteen in twenty die of it unless a bearer gives them blood. Lisuna hides hers.
  function biteFromFold(name){
    try{if(typeof PALEBITE16==='undefined')return;const e=campaignPerson70(name);if(e&&!e.dead)PALEBITE16.bite(e,'Oswin Reed','the path under the fold')}catch(_){}
  }
  HH.on('tick:after',dt=>{
    if(!running||inMenu||paused||(acc+=dt)<1)return;acc=0;
    let list;try{list=speaker()}catch(_){return}
    if(!list)return;
    for(const [name,id] of list){
      if(spoken[id]===dayCount)continue;
      const e=campaignPerson70(name);
      if(!e||e.dead||e.hidden||Math.hypot(e.x-P.x,e.z-P.z)>6)continue;
      if(islanderSay72(e,id)){spoken[id]=dayCount;try{event71('lisunaDaysSpoke',{line:id,x:e.x,z:e.z})}catch(_){}}
      return;
    }
  },{id:'lisuna-days/remember',owner:'claudeA',order:180297});
  // Aulinai's body keeps the cape Lisuna laid over her face.
  const check=HH.firstStrand.check;
  HH.firstStrand.check=function(shore){
    const before=!!shore?.aulinai?.found,r=check.apply(this,arguments);
    if(!before&&shore?.aulinai?.found&&shore.lisuna?.strand==='cape'&&shore.lisuna.strandWith!=='none')toast('firstStrand2',shore.lisuna.strandWith==='leaves'?'Someone has laid palm leaves over her face, with a stone on every corner.':'Someone has laid a goatskin cape over her face. It has been weighted at the corners with stones.',7000);
    return r;
  };
  HH.on('extLoad:after',()=>{cacheDay=-1},{id:'lisuna-days/load',owner:'claudeA',order:180298});
  // For tests: the cached scene cameras and the house circles the lens keeps out of.
  return {play,owns:leg=>LEGS.has(leg)||!!HH.firstEncounter?.owns(leg)||!!HH.twoSteps16?.owns(leg),lines:LINES,live:()=>live,debug:()=>({views:[...views],houses})};
})();
