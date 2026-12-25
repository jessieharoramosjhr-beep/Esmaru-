/* First encounter v11 • docs/FIRST-ENCOUNTER.md
   One director in Lisuna's act. travelTo owns physics and the camera on foot.
   Between walks the same rig97 actors are posed by the existing cinema queue.
   The earlier landing never inherits the future player's body or weapons. */
HH.firstEncounter=(()=>{
  const legs=new Set(['ambush','paleFight','flight','homeward','escape']);
  const {sin,cos,PI,min,max,abs,hypot}=Math;
  const unit=x=>clamp(x,0,1),smooth=x=>unit(x)**2*(3-2*unit(x)),mix=(a,b,k)=>a+(b-a)*unit(k);
  const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z);
  // The actors and lens share the same clearing. The terrain ray misses
  // the broad cardón mesh. Keep the saved plants intact outside the shot.
  const showPlant=cityPlant1205;
  cityPlant1205=function(f){
    const lane=C117.stage?.lane16;
    if(lane&&(f.kind==='cardon'||f.kind==='tabaiba'||f.kind==='bracken')){
      const x=f.x-lane.x,z=f.z-lane.z,n=x*lane.u+z*lane.v;
      const r=(f.kind==='cardon'?1.7:1.1)*(f.s||1);
      if(n>-r&&n<8+r&&abs(x*lane.v-z*lane.u)<r+.65)return false;
    }
    return showPlant(f);
  };
  const names={L:'Lisuna',R:'Ralena',M:'Mateo',I:''};
  const lines=[
    ["L", "Hensi… ¿por qué tú venir aquí? ¿Qué queréis?\nWhy… why you come here? What do you want?"],
    ["M", "¿Y a ti qué te importa?\nWouldn’t you like to know?"],
    ["L", "¡Elve! ¡Los otros! ¿Dónde están?\nAnswer me! The others! Where are they?"],
    ["M", "Estúpida perra salvaje.\nStupid savage bitch."],
    ["L", "Nehus… Tú decir a los tuyos. Venir más. Mana… yo no dejar.\nVile… You’ll tell your people. More will come. No… I won’t let you."],
    ["M", "¿Ah, sí? ¿Y cómo piensas impedírmelo?\nOh, really? And how do you intend to stop me?"],
    ["L", "Yo matar a ti.\nI kill you."],
    ["L", "Nuvetan…\nThe Pale…"],
    ["M", "Hija de puta…\nYou fucking bitch…"],
    ["M", "¡Maldita seas!\nDamn you!"],
    ["M", "¿Qué demonios eres tú?\nWhat the hell are you?"],
    ["I", "Run! Don’t look back."],
    ["I", "The stories were true. I saw it in his eyes. He looked at me as though I were nothing."],
    ["I", "How many more will come? What will they do when they find our homes?"],
    ["I", "I should have killed him."],
    ["I", "I had the knife. I didn’t run. I went back. I gave him to the Pale."],
    ["I", "Mother cannot see me like this."],
    ["L", "Inu… Mother…"],
    ["I", "He would have done worse to us. I know he would."],
    ["I", "I stood there. I wanted the Pale to take him."],
    ["I", "I want to go home."],
    ["I", "What am I going to tell her? She’ll ask where I was. She’ll see my face."],
    ["I", "I should have gone home. I should have listened."],
    ["I", "But someone had to do something."],
    ["R", "Where have you been? I’ve been looking for you all night!"],
    ["R", "Lisuna?"],
    ["R", "Who did this to you?"],
    ["L", "Mother, I—"],
    ["R", "WHO DID THIS TO YOU?!"],
    ["L", "One of the men from the ships."],
    ["R", "Where did you get that?"],
    ["L", "It was his."],
    ["R", "You went after him?!"],
    ["L", "He was alone! I thought I could find out why they were here!"],
    ["R", "And you thought that made you safe?!"],
    ["L", "I had a weapon! I was protecting us!"],
    ["R", "Protecting us?! LOOK AT YOURSELF!"],
    ["R", "You think I carried you, raised you, fed you, just so you could throw your life away in the forest?"],
    ["L", "You told me what those men do!"],
    ["R", "I told you so you would stay away from them!"],
    ["R", "What did he do to you?"],
    ["L", "He threw me down. He stepped on my face."],
    ["R", "Where is he?"],
    ["L", "I don’t know."],
    ["R", "Where did you leave him?"],
    ["L", "One of the Pale came out of the trees. I pushed him toward it and ran."],
    ["R", "You left him there?"],
    ["L", "He would have told the others! They would have come looking for us!"],
    ["R", "And what do you think they’ll do if they find him dead?!"],
    ["L", "I was trying to protect you!"],
    ["R", "YOU ARE MY DAUGHTER! YOU ARE NOT SUPPOSED TO DIE PROTECTING ME!"],
    ["L", "You don’t understand."],
    ["R", "When they took your father, I was close enough to—"],
    ["R", "Sit down."],
    ["R", "Hold still."],
    ["L", "I can do it myself."],
    ["R", "I said hold still."],
    ["L", "I didn’t know he was going to hurt me like that."],
    ["R", "That’s why I told you to stay away from them."],
    ["R", "You are not leaving this house."],
    ["L", "Mother—"],
    ["R", "Not another word."],
    ["R", "You’re going to show me where this happened. But not until I’ve spoken to the others."],
    ["R", "Stay here. Do you understand me?"],
    ["L", "Yes."],
    ["I", "I thought she would understand."],
    ["I", "I’m not going to let this bitch tell me what to do. If they knew what to do, we wouldn’t be here. They tell us to listen to our elders. They tell us they know better. And look where that’s gotten us. I’m not sitting here waiting for something worse to happen."],
    ["I", "She thinks keeping me inside will make everything go away. What happens when those men come here? Are we all supposed to hide in our houses?"],
    ["I", "I just need to be somewhere quiet."],
    ["I", "At least nobody tells me what to do here."],
    ["L", "Aulinai…"],
    ["R", "You were out there all night. Where was I supposed to look for you?"],
    ["L", "Close enough to what?"]
  ];
  // Chapter thoughts, in order of delivery. The mouth stays at rest.
  const thoughtsKeilan={
    11:'Ranol! Lotunki ma theke.',
    15:'Ne ivuus naliltha. Ne ma nusmiltha. Ne lotunki toliltha. Ne ta nuvetanki nomiltha.',
    19:'Ne kosa thotiltha. Ne nuvetan ta kuthe thasviltha.',
    20:'Ne tamoki tole thasvatha.'
  };
  const reactions={throw:'combat_grabbed',shock:'hurt_severe',punch:'combat_desperate',decide:'fearful',gasp:'combat_recover',water:'hurt_minor'};
  const belt={m:'steel16',belt:true,off:[.23,.08,-.1],rot:[PI-.32,0,.1]};
  const bone={m:'point16',hand:'r',rot:[1.35,0,0]},knife={m:'steel16',hand:'r',rot:[1.48,0,0]},rag={m:'band16',hand:'r'};
  const light=[1,.65,.38],moon=[.52,.72,1];
  C117_BUILD.point16=d=>{
    const ivory=[.95,.81,.6];
    mbCyl(d,[0,-.09,0],[0,.13,0],.019,.014,7,ivory,true);
    mbCyl(d,[0,.13,0],[0,.24,0],.014,.001,7,ivory,true);
    mbEll(d,[0,-.09,0],[.03,.028,.018],ivory,6);
  };
  C117_BUILD.steel16=d=>{
    mbCyl(d,[0,-.08,0],[0,.06,0],.018,.018,7,[.32,.13,.06],true);
    mbBox(d,0,.06,0,.096,.014,.022,[.8,.51,.17]);
    mbCyl(d,[0,.062,0],[0,.3,0],.026,.001,4,[.74,.8,.85],true);
  };
  // Board poses. k is a normalized action phase, separate from breathing and speech.
  const hook=[1.56,-1.94,1.34,-1.76],brace=[.61,-1.02,.34,-.78],boot=[.25,-.32,1.34,-1.2];
  const flightSample={vy:0,hv:5,ta:0,leadL:true};
  Object.assign(C117_POSE,{
    mount16(A,D,k,t){
      if(k<1){
        flightSample.ta=k*.48;flightSample.vy=6-12*k;
        jc124Air(A,D,flightSample,true);
        const seat=smooth((k-.5)*2);
        for(let j=0;j<4;j++)A.legs[j]=mix(A.legs[j],hook[j],seat);
      }else A.legs=hook;
      A.T1[0]=-.52+.34*k;A.H1[0]=.21;A.H1[1]=.22;
      A.la=1.12;A.lf=.15+.56*k;A.lz=-.19;A.ra=1.06;A.rf=.32+k*.51;A.rz=.17;
    },
    stagger16(A,D,k,t){
      A.legs=brace;A.P0[0]=D.legLen*.89;A.T1[0]=-.22-k*.54;A.H1[0]=.23;
      A.la=.48+k;A.ra=.61+k;A.lz=-.6;A.rz=.52;A.lf=A.rf=.35;
    },
    castOff16(A,D,k){
      A.P0[0]=mix(D.legLen,.18,k);A.P0[1]=-1.52*k;
      A.la=1.7*(1-k);A.ra=1.34-k;A.lz=-.81;A.rz=.64;A.lf=A.rf=.25;
    },
    stamp16(A,D,k){A.legs=k<.53?boot:brace;A.T1[0]=-.18-.25*k;A.H1[0]=-.39;A.ra=-.32;A.la=.52},
    sitUp16(A,D,k){C117_POSE.sit(A,D);A.P0[0]=.22;A.T1[0]=.42-k*.75;A.H1[0]=.28;A.la=-.53;A.ra=.37+k*1.27;A.rf=1.3-k},
    double16(A,D,k,t){A.T1[0]=-.73+.05*sin(t*6);A.H1[0]=-.31;A.la=A.ra=.38;A.rf=A.lf=1.56;A.lz=-.49;A.rz=.49},
    shove16(A,D,k){A.la=.8+k*.75;A.lf=1.4-k*1.34;A.T1[0]=-.21-.3*k;A.ra=-.6;A.legs=brace;A.P0[0]=D.legLen*.88},
    guard16(A,D,k,t){A.T1[0]=-.18+.04*sin(t*6);A.la=.92;A.lf=1.48;A.ra=.52+k;A.rf=1.76-1.62*k;A.T1[1]=.42*k},
    overreach16(A){A.T1[0]=-.34;A.T1[1]=.48;A.ra=.26;A.rf=.31;A.la=.46;A.lf=.81},
    evade16(A,D,k){A.T1[2]=k*.48;A.P0[0]=D.legLen*.8;A.legs=brace;A.la=.84;A.lf=1.3},
    limp16(A,D,k,t){A.T1[0]-=.17+.04*sin(t*4);A.H1[0]-=.18;A.ra=.4;A.rf=.92;A.la+=k;A.lf+=1.85*k},
    grief16(A,D,k,t){
      C117_POSE.sit(A,D);A.P0[0]=.23;A.legs=hook;A.H1[0]=-.2-k*.48;
      A.T1[0]=-.26-.29*k+sin(t*11)*.047*k;A.ra=.62;A.rf=1.44+.81*k+.05*sin(t*18);A.rz=.34;
      A.la=.76;A.lf=1.93*k;A.lz=-.36;
    },
    tend16(A,D,k,t){if(k<0)C117_POSE.kneel(A,D);A.T1[0]=-.16;A.la=1.38;A.ra=1.42+.07*sin(t*4);A.lf=.43;A.rf=.58;A.lz=-.12;A.rz=.13},
    quiet16(A,D,k,t){
      C117_POSE.sit(A,D);A.P0[0]=.25;A.T1[0]=-.11+.017*sin(t*2);A.H1[0]=-.15;
      A.ra=.36+.32*min(0,k);A.rf=.43+.32*min(0,k);A.rz=.31;
      A.la=.39;A.lf=.54-.36*max(0,k);A.lz=-.5;
    },
    recoil16(A,D,k,t){A.H1[1]=-.56*k;A.H1[0]=-.26;A.T1[0]=-.12+.025*sin(t*6);A.ra=.35;A.rf=.68}
  });
  // Test the entire foot, including the high edge of a sloping triangle.
  function footing(x,z,hw){return terrainSupport111(x,z,hw)??c117Gy(x,z)}
  // The runner crosses the actual ravine. A coastal gap is chosen once
  // using the position of the same ship seen earlier, never a sky overlay.
  function forest16(island,centre,hide,home){
    const site=island.site,q=site.aulinai||site.land,sea=site.sea;
    const ship={x:q.x+sea[0]*25,z:q.z+sea[1]*25,y:SEA+6,yaw:c117Yaw(sea[0],sea[1])+1.34};
    let gap=null,best=Infinity;
    for(const p of island.ravine){
      const d=dist(p,centre),range=dist(p,ship);
      if(d<5||range>74||range<24||p.y<SEA+1.44||waterAt(p.x,p.y,p.z))continue;
      if(!lawLOS(p.x,p.y+1.24,p.z,ship.x,ship.y,ship.z))continue;
      const cost=Math.abs(range-37)+d*.26+(lisunaTrunkBetween(p.x,p.z,ship.x,ship.z)?12:0);
      if(cost<best){best=cost;gap=p}
    }
    const sounds=[],bank={x:centre.x,y:centre.y,z:centre.z},listener={x:P.x,y:P.y,z:P.z};
    const bed=(name,point,range,vol)=>{
      const audio=new Audio('audio/amb/'+name+'.mp3');audio.loop=true;
      const mix=island.mix.add(audio,point,range,vol);sounds.push(mix);
      audio.play().catch(()=>{});return mix;
    };
    const wind=bed('leaves',listener,6,.11);
    bed('night-frog',bank,13,.36);
    bed('night-insects',hide,47,.31);
    bed('fire',home,24,.32);
    let crossing=-1,glimpse=-1,last=-1,brush=0,tree=null,flushed=false,progress=0;
    const ember=[1,.45,.16],sky=[.49,.65,1];
    function tick(dt,path,i,leg){
      if(crossing<0){
        let floor=Infinity,near=Infinity;
        for(let n=0;n<path.length;n++){
          const p=path[n],d=dist(p,ship);
          if(d<near){near=d;glimpse=n}
        }
        crossing=Math.floor((glimpse+path.length)*.5);
        for(let n=glimpse+5;n<path.length-6;n++){
          const p=path[n],rel=(n-glimpse)/(path.length-glimpse);
          const value=p.y+Math.abs(rel-.5)*12;
          if(value<floor){floor=value;crossing=n}
        }
        Object.assign(bank,path[crossing]);
        let d=15;
        for(const tr of treeCanopies)if(!tr.felled&&dist(tr,bank)<d){tree=tr;d=dist(tr,bank)}
      }
      const speed=hypot(P.vx,P.vz);
      listener.x=P.x;listener.y=P.y+.96;listener.z=P.z;
      wind.vol=.055+.036*min(5,speed);
      brush=max(0,brush-dt*1.8);progress=i;
      if(i!==last){
        last=i;
        if(speed>1.5&&!brush&&lisunaLensRoom(P.x,P.y+1,P.z)<.42){brush=1;noiseHit(.11,.068,3200,'bandpass')}
        if(!flushed&&tree&&i>=crossing-6&&speed>1){
          if(S.motion84!==false)flushTree90(tree,5,false);
          flushed=true;noiseHit(.22,.092,1540,'bandpass');
        }
        leg.goal=i<glimpse-3?'Reach the gap in the trees':i<crossing+3?'Cross the ravine':'Find shelter above the fires';
        leg.hint=abs(i-glimpse)<7?'Right stick · Look back to the ship':i<crossing?'Keep running · Follow the water':'Stay in the trees';
      }
    }
    function cast(t){
      if(dist(P,ship)<100)c117ShipAt(ship.x,ship.z,ship.yaw,t,true,{lamps:true});
      if(abs(progress-crossing)<15)c117Light(bank.x,bank.y+4,bank.z,10,sky,.94,false);
      if(dist(P,home)<78){
        c117Put('fireBig',c117TRS(home.x,home.y+.04,home.z,t*.4,0,0,.48+.035*sin(9*t)),{add:true,tint:ember,a:.82});
        c117Light(home.x,home.y+.63,home.z,10,ember,2.25,true);
      }
    }
    return {gap,cast,tick,get brush(){return sin(PI*brush)},stop(){for(const s of sounds)s.audio.pause()}};
  }
  // Search outward from the real ravine. Require an open line for the two bodies, the run-up and the observer.
  function locate(island,L,dry,reachable){
    const path=island.ravine;
    let centre,angle=0,best=-Infinity;
    // 24 Dec: the line must also have room beside it. On some islands (seed 847347741) it ran along a strip a stride wide on a
    // steep bank: she slid off it on her way to the fight, and nothing she pressed reached him. First the usual search with
    // level ground 1.1 m to each side, then a finer one, and only if there is no such place the old one, line alone.
    const level=(p,u,v)=>{
      for(let n=-5;n<=8;n++){
        const x=p.x+u*n,z=p.z+v*n,y=footing(x,z,.24);
        for(const s of [-.6,.6,-1.1,1.1]){
          const q=dry(x+v*s,z-u*s);
          if(!q||abs(footing(x+v*s,z-u*s,.24)-y)>(abs(s)<1?.62:1.01))return false;
        }
      }
      return true;
    };
    for(const [every,turns,sides] of [[3,12,true],[1,24,true],[3,12,false]]){
    if(centre)break;
    for(let i=path.length-1;i>=0;i-=every){
      const p=path[i];if(dist(p,L.start)<12||dist(p,island.site.beach)>76)continue;
      for(let j=0;j<turns;j++){
        const a=j*PI*2/turns,u=sin(a),v=cos(a);
        let score=-.07*dist(p,island.site.beach),ok=true;
        for(let n=-5;n<=9;n++){
          const x=p.x+u*n,z=p.z+v*n,q=dry(x,z);
          if(!q||abs(q.y-p.y)>(n>=-4&&n<=2?1.01:2.01)||coll(x,q.y+.05,z,P.hw,P.h)){ok=false;break}
          if(n>=-4&&n<=2)score-=abs(q.y-p.y)*8;
        }
        if(ok)for(let n=-4.6;n<1;n+=.25){
          const x=p.x+u*n,z=p.z+v*n,y=footing(x,z,.24);
          if(abs(y-p.y)>.8||bodyBlocked111(x,y+.03,z,.24,1.55,true)){ok=false;break}
        }
        if(!ok||lisunaTrunkBetween(p.x+u*8,p.z+v*8,p.x-4*u,p.z-4*v))continue;
        if(lisunaLensRoom(p.x+v*2.8,p.y+1.5,p.z-u*2.8)>0)score+=3;
        if(score<=best||sides&&!level(p,u,v))continue;
        best=score;centre=p;angle=a;
      }
    }
    }
    if(!centre){centre=path[Math.floor(path.length*.58)]||L.edge;angle=c117Yaw(centre.x-L.start.x,centre.z-L.start.z)}
    const point=n=>dry(centre.x+sin(angle)*n,centre.z+cos(angle)*n);
    const approach=point(8)||L.start;
    let refuge=null,hide=null;
    for(const tree of treeCanopies){
      if(tree.felled||dist(tree,L.start)<20||dist(tree,L.start)>63||dist(tree,centre)<14)continue;
      const q=dry(tree.x+2,tree.z+1);if(!q||!reachable(L.start,q)||!reachable(q,L.start))continue;
      if(!hide&&dist(q,L.start)<34&&reachable(centre,q))hide=q;
      else if(hide&&dist(q,hide)>16){refuge=q;break}
    }
    return {centre:{x:centre.x,y:centre.y,z:centre.z},angle,approach,hide:hide||L.edge,refuge:refuge||L.spring};
  }
  let live=null,lead=null;
  function play(ctx,env,resume){
    const {story,island,el}=ctx,{L,at,view,dry,reachable,hidden}=env;
    lead=island.founder;
    const voice=HH.lisunaVoice;
    voice?.warm(['combat_struggle','combat_grabbed','hurt_severe','combat_desperate','fearful','combat_recover','hurt_minor']);
    const state=story.encounter??={places:story.prep16?.places||story.wood?.refugePlan||locate(island,L,dry,reachable),bone:'Lisuna',knife:'Mateo',injury:0};
    const {centre,angle,approach,hide,refuge}=state.places,home=L.start;
    const u=sin(angle),v=cos(angle);
    const stranger=turnedDNA({dna:castDNA112('encounter.wanderer','m'),uid:991613,paint:[.62,.16,.1]});
    Object.assign(stranger,{islandBorn115:true,hhOriginalAge:34,fat:.01,fit:.08,skinRGB:[.74,.72,.68]});
    // The captured upper body owns the attack. Contact is .12 s into the strike
    // phase of IMG_2512, the same retiming used by the island's hostile husks.
    const motion={phase:'watch16',attack:'rakeLeft',t:0,k:0};
    const paleLook={uid:stranger.uid,k:[],ph:0,look:0,act:motion};
    function performPale(){
      motion.t=clock;paleLook.ph=clock*8;
      motion.faceTime=index===7||index===8?age-watchStart:undefined;
      if(pin||stabHit&&thrust>=1)motion.phase='reaction';
      else if(phase!=='paleFight'||age<2)motion.phase='watch16';
      else if(foe<=0||stun>0)motion.phase='reaction';
      else if(wind>.12){motion.phase='wind';motion.k=unit(1-(wind-.12)/.64)}
      else if(wind>0||rest>.7){motion.phase='strike';motion.k=unit(wind>0?(.12-wind)/.24:.5+(.82-rest)/.24)}
      else if(rest>0){motion.phase='recover';motion.k=unit(1-rest/.7)}
      else motion.phase='stalk';
    }
    const wrap=el('article').parentElement,ui=document.createElement('section');
    ui.id='encounter16';
    ui.innerHTML='<style>body.pursuit16 #qg837,body.pursuit16 #mark837{display:none!important}body.pursuit16 #obj837.quiet1199 p{display:block!important}#encounter16{position:absolute;inset:0;pointer-events:none;color:#fff3dc;font:clamp(15px,2.2vw,22px)/1.36 Georgia,serif;text-shadow:0 1px 5px #000}#encounter16 output{position:absolute;bottom:7%;width:100%;box-sizing:border-box;padding:10px 13%;background:linear-gradient(90deg,transparent,#080809c9 22%,#080809c9 78%,transparent);white-space:pre-line;text-align:center}#encounter16 output:empty{display:none}#encounter16 small{display:block;font:600 11px system-ui;letter-spacing:.16em;text-transform:uppercase;color:#efc285;margin-bottom:3px}#encounter16 aside{position:absolute;top:9%;width:100%;text-align:center;font:600 15px system-ui}#encounter16 nav{position:absolute;right:3%;bottom:3%;display:flex;gap:5px;pointer-events:auto}#encounter16 button{background:#15191cca;border:1px solid #ebd5ac99;color:inherit;padding:9px;border-radius:6px;touch-action:none}</style><output aria-live="polite"></output><aside></aside><nav></nav>';
    wrap.parentElement.append(ui);el('article').style.display='none';
    const sub=ui.querySelector('output'),hint=ui.querySelector('aside'),touch=ui.querySelector('nav');
    const down=new Set(),pressed=new Set(),map={Space:0,KeyB:1,KeyX:2,KeyE:3,KeyQ:4,KeyR:5,KeyF:7,ShiftLeft:6,Enter:0,KeyH:15};
    let buttons=[],phase='',age=0,index=-1,elapsed=0,duration=0,playing=null,advance=null,stage=null;
    let watchStart=0;
    let alert=0,armed=false,leap=0,breath=0,inner='',clock=0;
    const held=i=>buttons[i]||down.has(i);
    const keyup=e=>down.delete(map[e.code]),reset=()=>{down.clear();pressed.clear()};
    window.addEventListener('keyup',keyup,true);window.addEventListener('blur',reset);
    function controls(list){
      touch.replaceChildren();
      if(!navigator.maxTouchPoints)return;
      for(const [label,id] of list){
        const b=document.createElement('button');b.textContent=label;touch.append(b);
        b.onpointerdown=e=>{e.stopPropagation();b.setPointerCapture(e.pointerId);if(id===1&&phase!=='paleFight')crouch111(!CB.crouch);else{down.add(id);pressed.add(id)}};
        b.onlostpointercapture=()=>down.delete(id);
      }
    }
    function thought(id,base){
      const k=thoughtsKeilan[id];
      if(k)voice?.stop();
      caption('',lines[id][1],k);
      return k?Math.max(base,1.65+.061*lines[id][1].length+.028*k.length):base;
    }
    function caption(who,text,keilan){
      sub.replaceChildren();if(!text)return;
      if(who){const name=document.createElement('small');name.textContent=who;sub.append(name)}
      if(keilan){
        const original=document.createElement('i');original.textContent=keilan;
        original.style.cssText='display:block;color:#f1cc8c;font-size:.94em;margin-bottom:.3em';
        sub.append(original);
      }
      const span=document.createElement(who||keilan?'span':'i');span.textContent=text;sub.append(span);
    }
    function enter(id){
      phase=id;age=0;index=-1;elapsed=0;armed=false;playing=null;advance=null;stage=null;alert=0;
      hint.textContent='';caption();reset();controls([]);crouch111(false);
    }
    function checkpoint(id){state.leg=id;ctx.checkpoint(id)}
    function tick(dt){
      if(!stage)return;
      age+=dt;elapsed+=dt;clock+=dt;
      if(phase==='alone'||phase==='flight'||phase==='breath'||phase==='homeward')breathe(dt);
      if(playing&&(elapsed>=duration||typeof index==='number'&&elapsed>.45&&pressed.has(0)))nextBeat();
      else if(advance)advance(dt);
      pressed.clear();
    }
    function breathe(dt){
      breath-=dt;if(breath>0)return;
      const sob=phase==='alone'&&index>=17&&index<=20;
      breath=sob?.54+abs(sin(clock*2))*.72:phase==='flight'?.83:1.45;
      noiseHit(sob?.29:.41,.045,sob?820:560,'bandpass');
    }
    function direct(fn){
      stage=fn;island.setStage(h=>{
        for(let j=0;j<hidden.length;j++)C117.hid.push(hidden[j]);
        return stage(h);
      },.6,true);
    }
    function reel(id,beats,fn,done){
      enter(id);direct(fn);playing={beats,i:0,done};nextBeat();
    }
    function nextBeat(){
      if(playing.i>=playing.beats.length){const cb=playing.done;playing=null;cb();return}
      const item=playing.beats[playing.i++];elapsed=0;
      if(typeof item==='number'){
        index=item;if(index===7)watchStart=age;const [who,text]=lines[index];
        duration=1.35+text.length*.054;
        if(who==='I')duration=thought(index,duration);else caption(names[who],text);
        island.scene('First encounter',names[who],who==='I'?0:duration-.55,'guard');
      }else{
        index=item[0];duration=item[1];caption();item[2]?.();
        if(reactions[index])voice?.cue(reactions[index],index==='shock');
      }
    }
    function seq(a,b){return Array.from({length:b-a+1},(_,i)=>a+i)}
    function input(b,prev){buttons=b;for(let i=0;i<b.length;i++)if(b[i]&&!prev[i])pressed.add(i)}
    function key(e){
      const k=map[e.code];if(k==null)return false;
      if(!e.repeat)pressed.add(k);down.add(k);return k!==0||phase!=='flight'&&phase!=='homeward'&&phase!=='escape';
    }
    ctx.direct({input,key,tick,locked:()=>phase==='paleFight'||!!stage});
    live=()=>({phase,index,age,elapsed,alert,armed,diversion:lure?.used,distracted:lure?.active(),hp,foe,enemy,state,guard,swings,dodges,wind,opening,counters,blocks,recovery,evade,hitAt,thrust,stabHit,energy,exposed,attack:motion.attack,pin,groundHits,tackles,kicks});
    const target={x:0,y:0,z:0},spot={x:0,y:0,z:0};
    function along(q,n,side=0){
      q.x=centre.x+u*n+v*side;q.z=centre.z+v*n-u*side;q.y=c117Gy(q.x,q.z);return q;
    }
    const drop=along({},.78,.42),enemy=along({},-4.6),startFight=along({},-.67);
    const hurt={encounter16:0},grips=[{slot:0},{slot:1}];
    function actor(who,q,a,pose,k=0,held=null,speed=0,rise=0){
      const c=c117Cast(who,q.x,q.y+rise,q.z,a,pose);
      c.k=k;c.airborne=rise>0;c.held=who==='player'&&held===knife?belt:held;c.talk=index>=0&&names[lines[index][0]]===(who==='player'?'Mateo':who==='Mira Vale'?'Ralena':who)&&elapsed<duration-.55;
      if(who==='player'){c.dna=island.founder;c.age=23}
      if(who==='Lisuna'&&state.injury){hurt.encounter16=state.injury;c.face=hurt}
      if(held===knife&&who!=='player'||held===bone){
        const grip=grips[who==='player'?1:0];
        grip.source=held===knife||reverse&&thrust>0?'2532':'2531';
        grip.u=who==='player'&&thrust>0?thrust*.5:.5-.46*cos(clock*1.32);
        c.grip16=grip;
      }
      if(who==='Lisuna'&&stage){
        const mood=phase==='alone'||phase==='refuge'?'sad':phase==='home'||index>=7?'scared':'mad';
        HH.encounterTakes.face(c,mood,age,.64,state.injury);
      }
      if(who==='Mira Vale'&&phase==='home'){
        const breaks=index==='still'||index==='withhold'||index===72||index===71;
        HH.encounterTakes.face(c,breaks?'sad':index>=54?'scared':'mad',age,breaks?.84:.61,0);
      }
      if(who==='Wanderer'){performPale();c.dna=stranger;c.age=34;c.pale=paleLook}
      // An authored shot supplies its own turn. The ordinary standing turn otherwise
      // trails a cut by a second and leaves the listener looking out of frame.
      if(stage&&c.dna){
        const look=nat95State(c.dna.uid);
        look.headYaw=look.bodyYaw=a;look.bodyW=0;
      }
      if(speed){c.anim=clock*10;c.mvf=min(1,speed/2.4);c.spd=speed}
      return c;
    }
    function ground(item,q){c117Put(item.m,c117TRS(q.x,q.y+.045,q.z,angle+.64,1.57,0,1))}
    function drawBone(){if(state.bone==='dirt')ground(bone,drop)}
    function lamp(q,day=false){c117Light(q.x+.8,q.y+1.9,q.z+.8,5,day?light:moon,day?.53:.88,false)}
    function frame(h,q,y,d,dir,name){
      target.x=q.x;target.y=q.y+y;target.z=q.z;view(h,name,target,d,.27,dir,name==='empty'?.49:name==='throat'?.19:.16);
    }
    const launch=along({},1.45),lane={x:centre.x,z:centre.z,u,v};
    let tries=0,lure;
    function approachLeg(retry=false){
      enter('ambush');armed=false;leap=0;
      if(!retry)checkpoint(phase);
      const knowledge=story.prep16?.intel;
      // A clear lane was surveyed in locate(). Knowing the berth lets her
      // join his trail halfway along it. Do not move the retry point.
      let from=retry?launch:approach;
      if(!retry&&knowledge?.mateoBerth){
        const shortcut=dry(centre.x+4.2*u,centre.z+4.2*v);
        if(shortcut&&Math.abs(shortcut.y-centre.y)<.85)from=shortcut;
      }
      lure=retry?null:HH.waterParty16?.diversion(story.prep16,along,angle,island.mix);
      // Her whistle still works here, and he hears it (055zzzzs).
      const ear=HH.whistleHeard16?.ear(island.mix);
      const sick=!!story.prep16?.flags?.waterSpoiled;
      const moves=[['Low',1],['Jump',0],['Strike',7]];
      if(lure)moves.push(['Jug',3]);
      controls(moves);
      ctx.travel(phase,centre,{from,chapter:'DAY THREE · LISUNA',goal:'Approach the Castilian unseen',hint:'B / C · Crouch behind him',tod:.59,hold:()=>true,
        actor(h,speed){
          const a=actor('Lisuna',P,P.yaw,null,0,bone);a.chase16=true;a.spd=speed;a.anim=P.bob*1.8;a.mvf=min(1,speed/2.4);
        },
        cast(){
          lure?.draw();
          actor('player',centre,angle-(lure?.turn()||0)*1.36+(ear?.offset(angle)||0),'watch',0,knife);lamp(centre);
        },
        tick(dt,p,leg){
          age+=dt;clock+=dt;
          const d=dist(p,centre),back=(p.x-centre.x)*u+(p.z-centre.z)*v;
          const seen=d<7&&lawLOS(centre.x,centre.y+1.53,centre.z,p.x,p.y+P.eye,p.z);
          const loud=!CB.crouch||hypot(p.vx,p.vz)>2.75;
          const cover=!seen||lisunaTrunkBetween(p.x,p.z,centre.x,centre.z);
          leg.lane16=lane;
          lure?.tick(dt,p,!leap&&back>1&&pressed.has(3));
          const opening=lure?.active()&&back>.45;
          const change=knowledge?.watchChange&&age%12<4.5&&back>.45;
          const slow=sick&&age%10<3.5&&back>.45;
          const heard=ear?ear.tick(dt,p,held(15),d,cover,centre,angle):0;
          if(!leap)alert=clamp(alert+heard+dt*((!cover&&back<d*.27)||d<.5?4:loud&&d<6&&!change&&!opening&&!slow?1.22:ear?.listening?0:-1),0,1);
          armed=back>.45&&d<2.65&&CB.crouch&&abs(p.y-centre.y)<1.4&&!cover;
          if(armed&&pressed.has(0))leap=.84;
          if(leap>0){
            leap-=dt;
            if(pressed.has(7)||held(7)){pressed.clear();return 'jump'}
            if(leap<=0)return 'miss';
          }
          pressed.clear();
          const action=!armed&&!leap&&alert<.12&&back>1&&lure?.hint(p);
          if(action)leg.hint=action;
          else if(slow&&!armed&&!leap&&alert<.12)leg.hint='They’ve gone back for clean water. I can move.';
          else if(age<5&&!armed&&!leap&&alert<.12&&story.prep16?.flags?.traces?.includes('notches')){
            leg.hint='She used to let me win. I want to go home and tell her I knew.';
          }else leg.hint=leap>0?'RT / F · Strike now':armed?'A / Space · Jump, then RT / F · Strike':alert>.18?'He can hear you · Get low':change?'The watch is changing. Close the gap, then crouch.':cover?'Concealed · Stay behind him':'B / C · Crouch and ease forward behind him';
          if(ear?.line&&!leap)leg.hint=ear.line;
          if(alert>=1)return 'seen';
        }
      },result=>{
        if(result==='jump')grapple();
        else fail(result==='seen'?'He saw you.':'The moment passed.',()=>approachLeg(result!=='seen'),grapple);
      });
      // At four paces the pathfinder can return a single lateral step.
      // Establish the subject on entry only. The right stick owns every frame after it.
      if(retry||from!==approach)crouch111(true);
      P.yaw=c117Yaw(centre.x-P.x,centre.z-P.z);
      P.pitch=Math.atan2(centre.y+1.02-P.y-(CB.crouch?.89:1.27),Math.max(.2,dist(P,centre)));
    }
    function fail(text,retry,skip){
      voice?.stop();enter('retry');tries++;direct(h=>{
        if(state.knife==='Mateo'){actor('player',centre,angle+PI,'watch',0,knife);frame(h,centre,1.25,2.4,angle+.7,'caught')}
        else if(state.leg==='paleFight'){actor('player',P,P.yaw,'lie');actor('Wanderer',enemy,angle+PI,'watch');frame(h,P,.7,3,angle+1.2,'lostFight')}
        else {actor('Mira Vale',home,0,'watch');frame(h,home,1.3,2,2,'caughtHome')}
        return state.leg==='escape'?.15:.61;
      });
      caption('First encounter',text);hint.textContent='A / Enter · Retry'+(tries>=3?'      Y / E · Skip':'');
      controls(tries>=3?[['Retry',0],['Skip',3]]:[['Retry',0]]);
      advance=()=>{if(pressed.has(0))retry();else if(tries>=3&&pressed.has(3))skip()};
    }
    let takeoff=1.5;
    function grapple(){
      takeoff=clamp(dist(P,centre),1.18,2.6);
      at(centre);enter('grapple');direct(confront);voice?.cue('combat_struggle');
      controls([['Grip',3]]);CBS.swish(false);
      advance=()=>{
        if(age<.35)return;
        hint.textContent='Y / E · Grip';
        if(pressed.has(3)){tries=0;challenge()}
        else if(age>1.88)fail('He slipped free.',()=>approachLeg(true),challenge);
      };
    }
    function challenge(){
      reel('confrontation',[0,1,2,['throw',.8,()=>{CBS.swish(true);state.bone='dirt'}],
        ['stamp',.63,()=>noiseHit(.17,.23,240)],['shock',1,()=>{state.injury=1;noiseHit(.22,.26,135)}],3,4,5,6,
        ['punch',.42,()=>noiseHit(.14,.28,185)],['steal',1.12],['snap',1.44,()=>{state.knife='Lisuna';noiseHit(.1,.23,1800)}],
        7,8,['decide',1.65],['push',.67,()=>{state.chosePush=true}],9,10,['turn',1.65]],confront,()=>fight(false));
    }
    function confront(h){
      const k=smooth(elapsed/duration),side=angle+PI/2;
      let m=0,l=.27,up=.19,mp='stagger16',lp='mount16',ma=angle,la=angle,lk=1,mk=0,run=0;
      const first=phase==='grapple'||index>=0&&index<=2;
      const fallen=index==='stamp'||index==='shock'||index>=3&&index<=6;
      const away=index===9||index===10||index==='turn';
      if(phase==='grapple'){
        lk=smooth(age/.48);l=mix(takeoff,.27,lk);up=.19*lk+.48*sin(PI*lk);
      }else if(index==='throw'){
        mk=k;lp='castOff16';lk=k;l=mix(.27,-1.3,k);up=.19*(1-k)+.48*sin(PI*k);la=angle+PI*k;
      }else if(fallen){
        l=-1.3;la=angle+PI;up=0;lp=index==='stamp'||index==='shock'?'lie':'sitUp16';lk=0;
        mp=index==='stamp'?'stamp16':'watch';mk=k;
      }else if(!first){
        up=0;l=-.67;la=angle+PI;lp='sitUp16';mp='double16';
        if(index==='punch'){l=mix(-1.3,-.67,k);lk=k}
        else if(index==='steal'){lp='feed16';lk=k;l=mix(-.67,-.46,k)}
        else{
          l=.57;la=angle;lp='watch';
          // Pass around his open side with the stolen knife. Look at the gap to safety,
          // then deliberately turn back and put the empty hand against his shoulder.
          if(index==='snap'){l=mix(-.46,.57,k);la=angle+PI*(1-k);run=1.22}
          if(index==='decide'){l=mix(.57,.96,sin(k*PI));la=angle+sin(k*PI)*2.18;run=.42}
          if(index==='push'){lp='shove16';lk=k;m=-.67*k;mp='stagger16'}
          if(away){m=-.67;l=1.2+elapsed*3.9;la=angle+PI;run=4;lp=null;mp=index===9?'double16':'watch'}
          actor('Wanderer',along(spot,index==='snap'?mix(-6,-4.6,k):-4.6),angle+PI,null);
        }
      }
      const mateo=actor('player',along(spot,m),ma,mp,mk,state.knife==='Mateo'?knife:null);
      if(index===9){mateo.tilt=-.49;mateo.look=.3}
      if(index!==10&&index!=='turn'&&l<13){
        const offset=first?.11:index==='snap'?.6*sin(k*PI):0;
        const girl=actor('Lisuna',along(spot,l,offset),la,lp,lk,state.bone==='Lisuna'?bone:state.knife==='Lisuna'?knife:null,run,up);
        if(index==='decide')girl.look=-.72*sin(k*PI);
      }
      if(index==='throw'){
        const flying=along(spot,mix(.04,.78,k),mix(.15,.42,k));
        c117Put(bone.m,c117TRS(flying.x,flying.y+.045+1.34*(1-k)+.21*sin(PI*k),flying.z,angle+.64,mix(-2.9,1.57,k),0,1));
      }else drawBone();
      lamp(centre);
      if(phase==='grapple'&&age<.72){
        const dolly=smooth(age/.72),yaw=angle+PI*.5*dolly;
        const r=mix(3.45+takeoff,3.32,dolly);
        target.x=centre.x+u*mix(takeoff,.62,dolly);target.y=centre.y+1.15;target.z=centre.z+v*mix(takeoff,.62,dolly);
        h.camera(centre.x+sin(yaw)*r,centre.y+mix(2.35,1.39,dolly),centre.z+cos(yaw)*r,target);
      }else if(index==='turn'){
        const a=angle+PI*.5*(1-k),r=2.5+.95*k;
        target.x=startFight.x;target.y=startFight.y+1.23;target.z=startFight.z;
        h.camera(target.x+sin(a)*r,target.y+.36+1.09*k,target.z+cos(a)*r,target);
      }else if(index==='decide')frame(h,along(spot,.46),1.31,1.84,side+.49,'choice');
      else if(index===7||index===8){
        // Her eyeline leads to the stranger. Keep the tilt and both wrists in frame
        // even when a nearby trunk rules out the three-shot.
        frame(h,enemy,1.24,2.06,angle+.41,'watching');
      }else if(index==='snap'||away)frame(h,along(spot,-1.84),1.1,3.95,side-.4,'three');
      else if(first&&phase!=='grapple')frame(h,centre,1.37,1.24,side+.24,'throat');
      else frame(h,along(spot,first?.62:-.49),first?1.12:.85,first?3.32:2.84,side,'wide'+(first?1:0));
      return .59;
    }
    const close=HH.closeCombat;
    let opening=0,counters=0,blocks=0,guardTime=0,hitAt=0,heavy=false,counter=false,stun=0,exposed=0;
    let energy=100,hp,foe,guard,swings,dodges,charge,recovery,swing,wind,rest,evade,axis,acc,flinch,pick,won;
    // The director uses the same rig clips, contact fractions and costs as 039.
    // This pair lives on the saved ravine line, outside the founder's live combat state.
    const g=GROUND16,standing=new StrikeTaps16();
    let thrust=0,stabHit=false,reverse=false,windLength=.1;
    let pin=null,groundHits=0,kicks=0,tackles=0,kicking=0;
    function pinPhase(ph){pin.ph=ph;pin.t=0}
    function pinStart(d,a,sweep){
      if(!P.sprint||!P.onGround||hypot(P.vx,P.vz)<3.4||state.bone==='Mateo'||energy<g.tackle||
         d>3.4||d<.48||cos(P.yaw-a)<.66||abs(enemy.y-P.y)>.8||!cbClear111(enemy))return false;
      energy-=g.tackle;P.yaw=a;guard=false;opening=0;
      pin={ph:'lunge',t:0,a,sweep,pk:-1,side:1,period:0,taps:new StrikeTaps16(),recoil:0,count:0,free:false,leave:false};
      CBS.swish(true);CBS.grunt();return true;
    }
    function shift(q,x,z){
      const y=footing(x,z,P.hw);
      if(abs(y-q.y)>.48||bodyBlocked111(x,y+.06,z,P.hw,P.h,true))return false;
      q.x=x;q.z=z;q.y=y;return true;
    }
    function release(){
      pin=null;rest=.44;stun=0;wind=0;recovery=.18;
    }
    function pinHit(kick){
      pin.recoil=1;groundHits++;if(kick)kicks++;
      foe=max(0,foe-1);kick?CBS.blunt():CBS.punch();
      close.pulse(kick?.61:.4,kick?.27:.47,kick?104:78);
    }
    function pinTick(dt){
      const T=pin;T.t+=dt;T.recoil=max(0,T.recoil-dt*4.2);P.yaw=T.a;
      const dx=-sin(T.a),dz=-cos(T.a),d=dist(P,enemy),stick=hypot(inp.mx,inp.mz);
      if(stick<.3)T.free=true;
      if(pressed.has(1)||T.free&&stick>.72&&T.ph==='mount'){T.leave=true;T.taps.clear();T.foot=false}
      else if(!T.leave){
        if(pressed.has(7))T.taps.add(false,energy);
        if(pressed.has(2))T.taps.add(true,energy);
      }
      if(T.ph==='lunge'){
        const run=min(max(0,d-.53),dt*7.65);
        shift(P,P.x+dx*run,P.z+dz*run);
        if(T.t>=.16&&dist(P,enemy)<.78&&cbClear111(enemy)){
          pinPhase('fall');wind=0;tackles++;CBS.grunt();close.pulse(.38,.24,76);
        }else if(T.t>.48){release();exposed=recovery=.56}
        return;
      }
      if(T.ph==='fall'){
        const k=unit(T.t/g.fall),carry=dt*2.18*(1-k),turn=T.sweep?carry*.67:0;
        shift(enemy,enemy.x+dx*carry-dz*turn,enemy.z+dz*carry+dx*turn);
        shift(P,enemy.x-dx*(.53-.24*k)+dz*(T.sweep?.19:0)*k,enemy.z-dz*(.53-.24*k)-dx*(T.sweep?.19:0)*k);
        if(T.t>=g.fall){
          if(dist(P,enemy)>1.35||!cbClear111(enemy)){release();return}
          pinPhase('mount');CBS.blunt();noiseHit(.2,.28,132);close.pulse(.74,.31,125);
          foe=max(0,foe-1);T.recoil=1;
        }
        return;
      }
      if(T.ph==='mount'){
        energy=max(0,energy-g.drain*dt);
        if(T.pk>=0){
          const old=T.pk;T.pk+=dt*(T.taps.n?1.28:1)/T.period;
          if(old<.58&&T.pk>=.58&&foe>0)pinHit(false);
          if(T.pk>=1||T.taps.n&&T.pk>=.76)T.pk=-1;
        }
        if(T.leave||!foe||T.t>=g.pin||energy<=0){T.taps.clear();pinPhase('rise');return}
        if(T.t>=.28&&T.pk<0&&T.taps.n){
          if(T.taps.take()===2){T.foot=energy>=g.foot;pinPhase('rise')}
          else if(energy>=g.hand){
            energy-=g.hand;T.pk=0;T.period=T.count++?g.chain:g.punch;T.side*=-1;CBS.swish(false);
          }
        }
        return;
      }
      if(T.ph==='rise'){
        if(d<.76)shift(P,P.x-dx*dt*.74,P.z-dz*dt*.74);
        if(T.t<g.rise)return;
        if(T.foot&&foe){energy-=g.foot;T.period=g.kick;T.quick=false;T.hit=false;pinPhase('kick');CBS.swish(true)}
        else pinPhase('stand');
        return;
      }
      if(T.ph==='kick'||T.ph==='punch'){
        if(T.taps.n)T.t+=dt*.24;
        const foot=T.ph==='kick',k=T.t/T.period;
        if(!T.hit&&k>=(foot?.55:.58)){
          T.hit=true;
          if(foe&&d<1.55&&cbClear111(enemy))pinHit(foot);
        }
        if(k>=1||T.taps.n&&k>=.76){
          const action=T.taps.take(),next=action===2,cost=next?g.foot:g.hand;
          if(action&&foe&&energy>=cost){
            energy-=cost;T.period=next?g.quickKick:g.chain;T.quick=true;T.hit=false;
            T.side*=-1;pinPhase(next?'kick':'punch');CBS.swish(false);
          }else pinPhase('stand');
        }
      }else if(T.t>.52)release();
    }
    function pinDraw(h){
      const T=pin,t=T.t,ph=T.ph;
      const fall=ph==='lunge'?0:ph==='fall'?smooth(t/g.fall):ph==='stand'&&foe?smooth(1-t/.52):1;
      const low=ph==='rise'?1-smooth(t/g.rise):ph==='kick'||ph==='stand'?0:fall;
      const self=actor('player',P,T.a,'pin16',0);
      self.pinLow16=low;self.pinEye16=fall;
      actor('Wanderer',enemy,T.a+PI+(T.sweep?.82:0)*fall,'down16',fall);

    }
    C117_POSE.pin16=(A,D)=>{
      const T=pin;if(!T)return;
      const ph=T.ph,t=T.t;
      if(ph==='lunge'){an119Apply(A,null,T.sweep?'reap16':'tackle',t,1,null,D);return}
      if(ph==='kick'){an119Apply(A,null,T.quick?'instep16':'stomp',t/T.period,1,null,D);return}
      if(ph==='stand'){an119Apply(A,null,'guard',0,1,null,D);return}
      const kneel=ph==='fall'?smooth(t/g.fall):ph==='rise'?1-smooth(t/g.rise):1;
      C117_POSE.kneel(A,D);A.P0[0]=D.legLen*(1-.49*kneel);
      for(let j=0;j<4;j++)A.legs[j]*=kneel;
      if(ph==='fall'||ph==='mount'&&t<.28)an119Apply(A,null,T.sweep?'turnfall16':'tacklefall',ph==='fall'?.6*kneel:.6+.4*t/.28,1,null,D);
      else if(ph==='rise'){A.T1[0]=-.62*kneel;A.la=1.2*kneel;A.ra=.9*kneel;A.rf=1.2*kneel;A.H1[0]=-.3}
      else an119Apply(A,null,T.side>0?'hook16':'mount',ph==='punch'?t/T.period:max(0,T.pk),1,null,D,T.side<0);
    };
    C117_POSE.down16=(A,D,k)=>{
      const T=pin;if(!T)return;
      A.P0[0]=mix(D.legLen,.18,k);A.P0[1]=1.5*k;
      A.T1[0]=-.26*(1-k)-.23*T.recoil;A.T1[2]=T.side*T.recoil*.23;
      A.H1[1]=T.side*T.recoil*.62;A.H1[0]=-.33*k;
      A.legs=brace;A.la=.93;A.ra=.88;A.lz=-.42;A.rz=.56;A.lf=.44+k;A.rf=.31+.95*k;
    };
    C117_POSE.thrust16=(A,D,k)=>HH.encounterTakes.stab(A,D,k,false,reverse);
    C117_POSE.stabbed16=(A,D,k)=>HH.encounterTakes.stab(A,D,k,true,reverse);
    C117_POSE.fist16=(A,D,k)=>an119Apply(A,null,heavy?'haymaker':counter?'hook':swings%2?'jab':'cross',k,1,null,D);
    function fight(retry){
      voice?.stop();enter('paleFight');thrust=0;stabHit=false;pin=null;standing.clear();groundHits=kicks=tackles=kicking=0;state.knife='Lisuna';state.bone='dirt';state.injury=1;
      opening=counters=blocks=guardTime=hitAt=stun=0;exposed=0;counter=heavy=false;energy=100;hp=4;foe=6;motion.attack='rakeRight';guard=false;swings=dodges=0;charge=-1;recovery=swing=wind=evade=acc=flinch=pick=won=0;rest=2;
      along(enemy,-4.6);if(!retry)checkpoint(phase);
      controls([['Step',4],['Guard',6],['Strike',7],['Kick',2],['Back off',1],['Bone',3]]);
      ctx.travel(phase,enemy,{chapter:'Mateo · First encounter',goal:'Survive the Pale One',hint:'Y / E · Take the bone or fight barehanded',
        from:startFight,free:true,founder:true,tod:.59,hold:()=>true,
        actor(h,speed){
          if(pin){pinDraw(h);return}
          if(kicking>0){
            const c=actor('player',P,P.yaw,null,0,state.bone==='Mateo'?bone:null);
            c.fight={st:'kick',u:unit(1-kicking/.55),w:.55,side:swings%2?1:-1};return;
          }
          if(thrust>0){actor('player',P,P.yaw,'thrust16',thrust,bone);return}
          if(!pick&&!flinch&&!evade&&!exposed&&state.bone==='dirt'&&(hitAt>0||swing>0)){
            const windup=heavy?.27:counter?.066:.1;
            const k=hitAt>0?.85*unit(1-hitAt/windup):.85+.55*unit(1-swing/.38);
            actor('player',P,P.yaw,'fist16',k);return;
          }
          const pose=pick>0?'kneel':evade>0?'evade16':flinch>0?'stagger16':exposed>0?'overreach16':swing>0||guard||hitAt>0?'guard16':null;
          actor('player',P,P.yaw,pose,evade>0?axis:hitAt>0?-.38*unit(hitAt/.28):sin(PI*unit(swing/.38)),state.bone==='Mateo'?bone:null,speed);
        },
        cast(){
          if(!pin&&stabHit&&thrust>=1&&foe>0)actor('Wanderer',enemy,c117Yaw(P.x-enemy.x,P.z-enemy.z),'stabbed16',thrust);
          else if(!pin)actor('Wanderer',enemy,c117Yaw(P.x-enemy.x,P.z-enemy.z),foe<=0?'lie':stun>0?'stagger16':null,stun>0?unit(stun/.41):unit(1-wind/.66),null,foe>0&&rest<=0&&!wind?1:0);
          drawBone();lamp(P);
        },
        tick(dt,p,leg){
          age+=dt;clock+=dt;acc+=dt;
          while(acc>=1/30){acc-=1/30;combat(1/30);pressed.clear()}
          leg.freeze=!!pin;
          leg.goal='Mateo  '+hp+'/4   ·   Pale One  '+foe+'/6   ·   Stamina '+Math.floor(energy);
          leg.hint=pin?(pin.ph==='mount'||pin.ph==='fall'?'RT · Punch    X · Rise and kick    B · Back off':pin.ph==='kick'||pin.ph==='punch'?'RT / X · Follow up    B · Back off':'Recover your footing'):exposed>0?'Open · Step out for 26 stamina':foe<=0&&state.bone==='dirt'?'Y / E · Keep the fallen bone':foe<=0?'Catch your breath':opening>0?'RT / F · Counter now':wind>0?(wind<.25?'Step now · LB / RB':'LT / Shift · Guard     LB RB / Q R · Dodge'):
            state.bone==='dirt'&&dist(P,enemy)>1.7?'Run + RT · Tackle    Run + X · Reap    Y · Bone':'LT · Guard    RT · Strike    X · Kick';
          if(hp<=0)return 'dead';
          if(won>(state.bone==='dirt'?2:.9))return 'alive';
        }
      },r=>{if(r==='dead')fail('Mateo fell.',()=>fight(true),flight);else flight()});
      P.yaw=angle;
    }
    function combat(dt){
      if(hp<=0)return;
      if(pin){pinTick(dt);return}
      kicking=max(0,kicking-dt);
      if(thrust>=1){thrust+=dt/.31;if(thrust>=2){thrust=0;stabHit=false}}
      if(pressed.has(3)&&state.bone==='dirt'&&dist(P,drop)<2.3){pick=.34;state.bone='Mateo';noiseHit(.11,.1,740)}
      pick=max(0,pick-dt);
      if(foe<=0){won+=dt;return}
      const d=dist(P,enemy),a=c117Yaw(enemy.x-P.x,enemy.z-P.z);
      opening=max(0,opening-dt);stun=max(0,stun-dt);
      guard=held(6)&&recovery<=0&&charge<0;
      guardTime=guard?guardTime+dt:0;
      if(guard||held(7)||opening>0)P.yaw=a;
      recovery=max(0,recovery-dt);evade=max(0,evade-dt);swing=max(0,swing-dt);flinch=max(0,flinch-dt);
      exposed=max(0,exposed-dt);
      if(!recovery&&!guard)energy=min(100,energy+dt*13);
      const cost=exposed>0?close.escapeCost:14;
      if((recovery<=0||exposed>0)&&evade<=0&&charge<0&&energy>=cost&&(pressed.has(4)||pressed.has(5))){
        energy-=cost;
        axis=held(4)&&held(5)?0:pressed.has(4)?-1:1;
        evade=.34;recovery=max(.59,exposed);exposed=0;dodges++;guard=false;CBS.swish(false);
      }
      if(evade>0){
        const x=P.x+(axis?cos(a)*axis:sin(a))*dt*2.45,z=P.z+(axis?-sin(a)*axis:cos(a))*dt*2.45;
        if(!coll(x,P.y+.05,z,P.hw,P.h)&&abs(c117Gy(x,z)-P.y)<.55){P.x=x;P.z=z}
      }
      if((pressed.has(7)||pressed.has(2))&&!opening&&recovery<=0&&charge<0&&!pick&&pinStart(d,a,pressed.has(2)))return;
      // A light strike can yield its recovery to the next deliberate tap.
      if(guard||evade||flinch||pressed.has(1)||state.bone==='Mateo'||d>2.12||!cbClear111(enemy))standing.clear();
      else if(!heavy&&!counter&&recovery>0&&(hitAt>0||swing>0||kicking>0)){
        if(pressed.has(7))standing.add(false,energy);
        if(pressed.has(2))standing.add(true,energy);
        if(standing.n&&!hitAt&&recovery<.17){recovery=0;kicking=0}
      }
      const tap=standing.n&&!recovery&&charge<0?standing.take():0;
      if((tap?tap===2:pressed.has(2))&&recovery<=0&&charge<0&&energy>=g.foot){
        energy-=g.foot;guard=heavy=counter=false;kicking=recovery=.55;hitAt=.3;swings++;CBS.swish(true);
      }
      if((tap?tap===7:pressed.has(7))&&recovery<=0&&charge<0&&(opening>0||state.bone==='Mateo'||energy>=g.hand)){
        charge=0;counter=opening>0;opening=0;guard=false;
      }
      if(charge>=0){
        charge+=dt;
        if(tap||counter||!held(7)||charge>=.3){
          heavy=!counter&&charge>=.25;
          if(!counter&&state.bone==='dirt'){
            energy-=g.hand;
          }
          hitAt=windLength=counter?.066:heavy?.27:.1;
          if(state.bone==='Mateo'){thrust=.001;reverse=heavy;stabHit=false}
          recovery=counter?.38:heavy?.84:.46;charge=-1;swings++;CBS.swish(heavy);
        }
      }
      if(hitAt>0){
        hitAt=max(0,hitAt-dt);
        if(thrust>0){
          thrust=1-hitAt/windLength;
          // Drive off the rear foot. Bound travel per tick and recheck
          // the actual separation after terrain and collision resolution.
          if(d>.82&&d<2.12&&cos(P.yaw-a)>.78&&P.onGround&&cbClear111(enemy)){
            const step=min(d-.82,dt*(heavy?2.42:4.55));
            shift(P,P.x-sin(a)*step,P.z-cos(a)*step);
          }
        }
        if(!hitAt){
          swing=.38;
          const armed=state.bone==='Mateo'&&!kicking;
          if(dist(P,enemy)<(kicking?1.94:armed?1.18:counter?2.12:1.61)&&abs(P.y-enemy.y)<1.3&&cos(P.yaw-a)>.4&&lawLOS(P.x,P.y+1,P.z,enemy.x,enemy.y+1,enemy.z)){
            stabHit=armed;foe=max(0,foe-1-Number(armed)-Number(heavy||counter));
            noiseHit(.13,.22,heavy||counter?170:390);close.pulse(heavy||counter?.64:.28,.3,105);
            if(kicking){kicks++;stun=.29;rest=.32;wind=0;CBS.blunt()}
            if(counter)counters++;
            if(heavy||counter){wind=0;rest=.42;stun=.4;exposed=0}
            if(!foe)return;
          }else if(heavy){recovery+=.23;exposed=recovery;close.pulse(.45,.12,115)}
        }
      }
      if(rest>0){rest-=dt;return}
      if(wind>0){
        wind=max(0,wind-dt);
        if(!wind){
          const clear=abs(P.y-enemy.y)<1.38&&lawLOS(P.x,P.y+1,P.z,enemy.x,enemy.y+1,enemy.z);
          if(d<1.86&&clear){
            if(evade>0||guard){
              if(guard)blocks++;
              if(close.timing(.34-evade,!!axis,cos(P.yaw-a)>.25,clear)||guard&&guardTime<=cbPerfectWin105()){
                opening=close.windowSec;recovery=evade=0;stun=.39;close.cue();
              }else if(guard){noiseHit(.12,.14,285);close.pulse(.32,.32,96)}
              else CBS.swish(false);
            }else{hp--;flinch=.32;noiseHit(.19,.27,190);close.pulse(.78,.35,155)}
          }else CBS.swish(false);
          rest=.82;
        }
      }else if(d<1.36){
        motion.attack=motion.attack==='rakeLeft'?'rakeRight':'rakeLeft';wind=.76;
      }
      else{
        for(let side=0;side<5;side++){
          const heading=a+(side%2?1:-1)*Math.ceil(side/2)*.72;
          const x=enemy.x+sin(heading)*dt*1.65,z=enemy.z+cos(heading)*dt*1.65,y=footing(x,z,.22);
          if(abs(y-enemy.y)>=1.1||bodyBlocked111(x,y+.04,z,.22,1.5,true))continue;
          enemy.x=x;enemy.y=y;enemy.z=z;break;
        }
      }
    }
    function flight(){
      tries=0;state.knife='Lisuna';state.injury=1;state.survived=true;
      if(state.bone==='dirt')state.drop={...drop};
      checkpoint('flight');
      at(centre,hide);
      reel('breath',[['gasp',1.45]],h=>{
        actor('Lisuna',centre,P.yaw,'limp16',.74,knife);
        frame(h,centre,1.26,1.68,P.yaw+PI-.64,'gasp');lamp(centre);return .66+.071*smooth(elapsed/duration);
      },()=>journey('flight'));
    }
    function journey(id){
      enter(id);
      const running=id==='flight',back=id==='homeward',sneak=id==='escape';
      const from=running?centre:back?hide:home,to=running?hide:back?home:refuge;
      const forest=running?forest16(island,centre,hide,home):null;
      const thoughts=running?seq(11,16):back?seq(21,23):[67,68];
      const title=running?'Find somewhere safe':back?'Return to Ralena':'Leave the village unseen';
      const tip=running?'Follow the trees · Keep running':back?'Follow the path home':'B / C · Stay low past Ralena';
      let next=0,until=0,linger=0,clear=false;
      const witness={...home},other={...home};let posted=false;
      if(sneak)controls([['Low',1]]);
      ctx.travel(id,to,{from,chapter:'Lisuna · First encounter',goal:title,hint:tip,via:forest?.gap,pace:back?.67:running?.87:1,tod:running?.731:.135,
        hold:()=>next<thoughts.length||!!inner,
        actor(h,speed){
          const wipe=inner===14||inner===16||back&&dist(P,to)<5;
          const c=actor('Lisuna',P,P.yaw,sneak?null:'limp16',wipe?sin(PI*unit((age-linger)/1.6)):(forest?.brush||0)*.62,sneak?null:knife);
          c.chase16=true;c.spd=speed;c.anim=P.bob*1.8;c.mvf=min(1,speed/2.4);

        },
        cast(h){
          forest?.cast(clock);
          if(running&&dist(P,centre)<17)drawBone();
          if(sneak&&posted&&dist(P,witness)<24){
            actor('Mira Vale',witness,h.yaw(witness,other),'watch').talk=sin(age*2)>.1;
            actor('Ivo Reed',other,h.yaw(other,witness),'watch');
          }
        },
        tick(dt,p,leg,path,i){
          age+=dt;clock+=dt;pressed.clear();
          forest?.tick(dt,path,i,leg);
          if(!sneak)breathe(dt);
          const progress=i/max(1,path.length-1);
          if(!posted&&sneak){
            const q=path[min(5,path.length-1)];
            Object.assign(witness,dry(q.x+1,q.z)||q);Object.assign(other,dry(q.x+2,q.z)||path[min(6,path.length-1)]);posted=true;
          }
          if(sneak&&!clear){
            const exposed=dist(P,witness)<7&&!CB.crouch&&lawLOS(witness.x,witness.y+1.4,witness.z,P.x,P.y+1.28,P.z);
            alert=clamp(alert+dt*(exposed?.84:-1),0,1);
            leg.hint=exposed?'She is turning · B / C to crouch':tip;
            if(alert>=1)return 'caught';
            if(i>11&&dist(P,witness)>7){clear=true;leg.goal='Reach your quiet place';leg.hint='Follow the concealed path'}
          }
          if(inner&&age>=until){caption();inner='';until=age+(back?2.4:1.1)}
          if(!inner&&next<thoughts.length&&age>=until&&(progress>=next/thoughts.length||dist(P,to)<2)){
            inner=thoughts[next++];linger=age;const text=lines[inner][1];
            until=age+thought(inner,1.2+.048*text.length);
          }
          if(dist(P,to)<2&&inner)leg.hint='Take a breath';
        }
      },r=>{
        inner='';
        if(r==='caught')return fail('Ralena saw you leave.',()=>journey(id),refugeBeat);
        forest?.stop();
        if(running)alone();else if(back)mother();else refugeBeat();
      });
    }
    function alone(){
      at(hide);
      const beside={x:hide.x+.52,y:c117Gy(hide.x+.52,hide.z),z:hide.z};
      reel('alone',[['listen',2],['set',1.6],17,18,19,20,['quiet',4],['dawn',7],['rise',2]],h=>{
        const dawn=index==='dawn',rise=index==='rise',k=smooth(elapsed/duration);
        const placed=index!=='listen'&&(!rise||k<.48);
        if(placed)ground(knife,beside);
        const a=actor('Lisuna',hide,0,rise&&k>.59?'limp16':index==='listen'?'kneel':'grief16',
          dawn?1-k:rise?0:index==='set'?k:index==='listen'?0:.91,placed?null:knife);
        a.look=index==='listen'?sin(age*3)*.67:dawn?-.36:.21;
        if(index==='quiet'||dawn){
          const r=index==='quiet'?mix(1.96,4,k):mix(4,5.2,k);
          target.x=hide.x;target.y=hide.y+.72;target.z=hide.z;
          h.camera(hide.x+r*.62,hide.y+1+r*.27,hide.z-r*.78,target);
        }else frame(h,hide,rise?1.16:.77,rise?3:1.96,PI-.66,rise?'up':'hide');
        lamp(hide,rise);return dawn?(.74+.38*k)%1:rise?.12:.74;
      },()=>{checkpoint('homeward');journey('homeward')});
    }
    function mother(){
      at(home);const daughter={...home,x:home.x-.39},mother={...home,x:home.x+.39},beside={...home,x:home.x-.48,z:home.z+.38};
      reel('home',[...seq(24,39),['silence',2.25],...seq(40,52),['still',2.6],72,['withhold',1.84],71,53,['water',2.3,()=>noiseHit(.21,.032,1320)],...seq(54,64),['exit',2.6],65,66,['conceal',1.86]],h=>{
        const k=smooth(elapsed/duration),n=typeof index==='number'?index:({silence:39,still:52,withhold:52,water:54,exit:65,conceal:67})[index];
        const seated=n>=54&&n<=65,tend=n>=54&&n<=62,close=n>=26&&n<=29;
        const outside=n>=65&&n<=67,depart=index==='exit'?k:outside?1:0;
        mother.x=home.x+.39+(n===24?2:n===25?2*(1-k):depart*5);
        const turn=index==='silence'?sin(k*PI)*2.68:depart*PI;
        const a=actor('Lisuna',daughter,-PI/2,seated?'grief16':'recoil16',n===28||n===29||n===51||n===57?.9:.23,n<=53||n>67||n===66?knife:null);
        if(n===57)a.tilt=-.19;
        if(seated)ground(knife,beside);
        if(!outside||index==='exit'){
          const ralena=actor('Mira Vale',mother,PI/2+turn,tend||close?'tend16':n===36||n===50?'reach':'watch',tend?-1:1,tend?rag:null,n===25||index==='exit'?2:0);
          if(index==='still'||index===72||index==='withhold'){
            ralena.look=index==='still'?.52*k:.52;ralena.tilt=index==='withhold'?-.35*k:-.12;
          }
        }
        if(tend){c117Put('bowl16',c117TRS(home.x+.27,home.y,home.z+.35,0,0,0,1));}
        const listen=index==='still'||index===72||index==='withhold'||n===29||n===41||n===45||n===51||n===57;
        const hurt=n===71||n===28||n===36||n===50||n===52||outside;
        const focus=listen?mother:hurt?daughter:home;
        frame(h,focus,seated?.81:listen||hurt?1.36:1.16,n<=25?3.9:listen||hurt?1.48:2.35,listen?-.69:hurt?.69:0,
          n<=25?'rush':seated?listen?'treatR':hurt?'treatL':'cloth':listen?'hearR':hurt?'hearL':'home');
        lamp(home,true);return .14;
      },()=>{
        state.injury=.42;state.treated=true;state.knife='concealed';
        const m=LISUNA_HOME.mother();
        if(m)remember68(m,'firstEncounter','I washed the blood from her face. She brought his knife home.',0);
        checkpoint('escape');journey('escape');
      });
    }
    function refugeBeat(){
      voice?.stop();
      at(refuge);state.knife='Lisuna';state.refuge=true;
      const sea=island.site.sea,a=c117Yaw(sea[0],sea[1]);
      const putDown={x:refuge.x-.4*cos(a),y:0,z:refuge.z+.4*sin(a)};
      putDown.y=c117Gy(putDown.x,putDown.z);
      const stone={x:refuge.x+.4*cos(a),y:refuge.y+.13,z:refuge.z-.4*sin(a)};
      reel('refuge',[['sit',1.48],69,['lay',1.16],['look',2.3,()=>{state.knife='beside'}],
        ['tap',.36,()=>{island.mix.hit(stone);state.signal=1}],['listen',3.6],70,['rest',5.3]],h=>{
        const inHand=index==='sit'||index===69||index==='lay'&&elapsed<.78;
        const look=index==='look'?smooth(elapsed/duration):inHand?0:1;
        const girl=actor('Lisuna',refuge,a,'quiet16',index==='tap'?1:index==='lay'?-smooth(elapsed/duration):0,inHand?knife:null);
        girl.look=look*.84;girl.tilt=.06;
        if(!inHand)ground(knife,putDown);
        c117Put('bowl16',c117TRS(stone.x,stone.y-.13,stone.z,0,0,0,1));
        // Hold the empty half of the frame through the missing second tap.
        spot.x=refuge.x+.46*cos(a);spot.y=refuge.y;spot.z=refuge.z-.46*sin(a);
        frame(h,spot,.76,index==='rest'?3.7:1.98,index==='rest'?a+.32:a+2.76,index==='rest'?'view':'empty');
        return .17;
      },()=>{
        enter('end');state.leg='complete';state.complete=true;
        delete C117_POSE.thrust16;delete C117_POSE.stabbed16;delete C117_POSE.fist16;delete C117_POSE.pin16;delete C117_POSE.down16;ctx.direct(null);live=lead=null;ui.remove();
        window.removeEventListener('keyup',keyup,true);window.removeEventListener('blur',reset);
        ctx.finish();
      });
    }
    if(resume==='paleFight')fight(true);
    else if(resume==='flight')flight();
    else if(resume==='escape'||resume==='homeward')journey(resume);
    else approachLeg();
  }
  return {play,locate,founder:()=>lead,owns:id=>legs.has(id),trace:()=>live?.()};
})();
