// The eighteenth supper. Staged at the Reed House on the campaign island.
// Dialogue follows the room clock. Looking at someone never freezes the room.
// They eat on the ground, cross-legged round a rush mat (Jessie, 25 Dec 2026: "take the table out and make them eat on the
// ground sitting cross cross"): bodies, hands, food and hearth are SUPPERMAT16's (055zzzzzw), who does what is here. Sources
// and gaps: docs/SUPPER-ON-THE-GROUND.md. "Lisuna. Open your hand." is played with the hands (the same day: "create
// animations for the open your hand part"): see "The two ends" below.
HH.birthday16=(()=>{
  const names=['Ralena','Asha','Ivo','Dara','Lisuna'];
  const question=[215,4,'What did my father look like, Mama?'];
  const silenceAt=219.25,memoryAt=223.82;
  const refusal=[224,0,'Enough, Lisuna. I’m not speaking about this.'];
  const script=[
    [1,2,'Ralena. Count the pieces.'],
    [5,0,'Ivo, let the girl eat.'],
    [9,2,'I cut eight. I turn my back to sit down…'],
    [14,4,'You ought to sit down faster.'],
    [19,3,'Lisuna. Open your hand.'],
    [23,4,'Which one?'],
    [27,1,'Oh, she’s got both ends!'],
    [32,0,'It’s her birthday. I gave them to her.'],
    [38,2,'Well, now I know where she gets it.'],
    [46,1,'Give me your wrist. No, the other one.'],
    [51,4,'My cord! I thought I’d lost it.'],
    [56,1,'It was in the wash. Nearly came apart in my hands.'],
    [62,4,'You left that awful knot in.'],
    [67,1,'I tried to undo it. You should’ve seen your face.'],
    [73,4,'Aulinai tied it with her teeth. I was holding her up a tree.'],
    [80,3,'Was that the night you two got stuck up there?'],
    [85,4,'We weren’t stuck. I was waving to Aulinai.'],
    [91,3,'Two little waves. I thought you wanted help.'],
    [96,4,'One means help. Two quick ones mean it’s safe to come out.'],
    [103,2,'Speaking of which. Is your mother looking?'],
    [108,0,'Put it back, Ivo.'],
    [113,2,'You can see through the back of that head.'],
    [124,3,'Pass the bowls along, love.'],
    [130,1,'Leave that one.'],
    [136,3,'I was only going to warm it for her.'],
    [148,1,'There were tracks by the spring this morning. Bare feet.'],
    [155,4,'How far apart?'],
    [159,1,'Little steps. Close together.'],
    [165,4,'She used to take that whole bend in three.'],
    [173,0,'Go on home, Asha. I’ll keep the fire in.'],
    [180,1,'Happy birthday. Hide that other piece before Ivo gets back.'],
    [190,0,'There. You do that just like him.'],
    [195,4,'Like who?'],
    [199,0,'Your father. You smile on one side first.'],
    [207,4,'I try to picture him, but I always get your face.'],
    question,
    refusal,
    [230,0,'He left us.']
  ];
  const questionIndex=script.indexOf(question);
  const replies=[
    ['Here. The crisp edge. Keep it low or Ivo’ll see.','You’ve got crumbs in your hair. How did you manage that?'],
    ['I did the red thread twice this time. That ought to hold.','Give it here. It’ll lie flat if you twist it under.'],
    ['Slide me a piece, down low. I’ll drop the whole thing.','Your mother and I used to do this to your grandmother.'],
    ['Try the bit underneath. That’s where the honey goes.','Keep your elbow there. I’m hiding the last piece from Ivo.']
  ];
  const flame=[1,.43,.13],warm=[1,.54,.26],mat16=()=>typeof SUPPERMAT16==='undefined'?null:SUPPERMAT16;
  // The present cutting into Ralena's memory: the supper's own light, a long lens on her daughter's face. Built once.
  const NOW16={tod:.6,grade:'none',amb:1.24,lens16:.42};
  const ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
  // k below 0: getting up (-1 standing). The breath and the small drift of the head are the pose's; hands are put where they go below.
  // Two ways up (SUPPERMAT16.ways): over her own crossed feet, or by a hand and one knee.
  const getUp16=way=>(a,d,k,t)=>{
    const rise=clamp(-k,0,1),s=1-rise,s2=s*s,M=mat16(),c=M?M.pose(a,d,rise,way):null,v=(n)=>c?c[M.ci[n]]:0;
    a.T1[0]=-.24*s2+v('chest')+.015*Math.sin(t*2);a.T1[1]=v('cturn');a.T1[2]=v('croll');
    a.H1[0]=.08*s2+v('nod')+.037*Math.sin(t*1.7);a.H1[1]=v('look');
    a.la=.62*s2+.09*rise;a.lf=.42*s2+.19*rise;a.lz=-.34*s2-.1*rise;
    a.ra=.62*s2+.12*rise;a.rf=.62*s2+.19*rise;a.rz=.34*s2+.1*rise;
  };
  C117_POSE.supper16=getUp16('cross');C117_POSE.supperKneel16=getUp16('kneel');
  // Ralena at supper (22 Dec, Jessie: "improve animations for Ralena too"), the same body truths as her memory
  // (055zzzl "Her body"; docs/plans/RALENA-FLASHBACK.md). When Lisuna's question lands she freezes: breath held, the
  // table pose's slow breathing and head drift stopped (reduced sway, Azevedo et al. 2005; Roelofs 2017) [S]. Back from
  // the memory, her breath comes fast and her hands shake (physiological tremor, 8-12 Hz, made visible by adrenaline) [S]
  // for about ten seconds while she masters it, harder if she fought in the memory [G]. A hook keyed to her table body.
  const SUP16={dna:null,at:-1e9,time:0,silent:false,fought:false};
  function supperBody(A,tt){
    const time=SUP16.time,f=SUP16.silent?1:clamp((time-silenceAt+.3)/.3,0,1)*(time<memoryAt?1:0);
    if(f>0){A.T1[0]+=(.02-.015*Math.sin(tt*2))*f;A.H1[0]-=.037*Math.sin(tt*1.7)*f}
    const a=(SUP16.fought?1:.75)*ease((time-refusal[0])/.4)*(1-ease((time-232)/8));
    if(a>0){
      A.T1[0]+=.04*a*Math.sin(time*3.6);A.H1[0]+=.02*a*Math.sin(time*3.6-.4);
      const m=.012*a;A.lf+=m*Math.sin(tt*58.4);A.rf+=m*Math.sin(tt*67.2+1);A.la+=m*.5*Math.sin(tt*54+2);A.ra+=m*.5*Math.sin(tt*71+.5);
    }
  }
  if(HH.on)HH.on('poseBones:pose',function(A,D,dn){
    if(!dn||dn!==SUP16.dna||!(performance.now()-SUP16.at<500))return;
    try{supperBody(A,A.t||0)}catch(_){}
  },{id:'claudeA-ralena16-supper',owner:'claudeA',order:9100});
  // Eyes at the table (22 Dec, Jessie: "add those"). Who looks at whom, and when they blink:
  // - Listeners look at the speaker most of the time, about 75% against the speaker's 40% (Argyle 1975; across studies
  //   listeners 30-80%, speakers 20-65%) [S]. Listeners hold long looks broken by short glances away (Kendon 1967) [S].
  // - Speakers look away as a line starts and back at the listener as it ends: over 70% of utterances in Kendon's
  //   corpus (Kendon 1967) [S].
  // - The eyes lead and the head follows a moment later [G, ordinary eye-head coordination].
  // - Blinks: about 17 a minute at rest and 26 in conversation (Bentivoglio et al. 1997, Mov Disord 12:1028) [S];
  //   speaking itself raises the rate further (Brych et al. 2021, PLoS ONE, PMC8500445) [S]; listeners' blinks gather
  //   near the end of the speaker's turn (Hömke, Holler & Levinson 2018, PLoS ONE) [S, from the abstract].
  //   [G] Ralena does not blink while she is frozen at Lisuna's question.
  const EYE16={look:new Float32Array(4),want:new Float32Array(4),frames:0,lastT:0,next:new Float64Array(4),open:new Uint8Array(4),n:new Uint32Array(4),eyes:[{},{},{},{}],last:0,turnEnd:-9,err:null};
  const hash16=(a,b)=>{const v=Math.sin(a*12.9898+b*78.233)*43758.5453;return v-Math.floor(v)};
  const wrapA=a=>Math.atan2(Math.sin(a),Math.cos(a));
  // Where guest i looks (head yaw relative to the body, and the eyes on top), speaker: who is talking (0-3 guests,
  // 4 Lisuna, -1 nobody), u: seconds into that line, left: seconds of it still to go.
  function gaze16(out,i,time,yaw,px,pz,speaker,u,left,G,lis,fireP){
    let tx=lis.x,tz=lis.z,ly=0;
    const glance=((time*.27+i*.31)%1)<.22;   // about a fifth of the time somewhere else for a moment
    if(speaker===i){
      if(u<.6)tx=fireP.x,tz=fireP.z,ly=-.25;              // looks away as the line starts
      else if(left>.8&&((time*.21+i*.4)%1)<.55){const j=(i+1+(Math.floor(time*.21+i*.4)%2))%4;if(G[j])tx=G[j].x,tz=G[j].z}
    }else if(speaker>=0&&speaker<4&&G[speaker]&&!glance)tx=G[speaker].x,tz=G[speaker].z;
    else if(speaker<0&&glance)tx=fireP.x,tz=fireP.z,ly=-.2;
    else if(glance&&speaker>=0)ly=-.45;                    // down at the bowl
    out.want=Math.max(-.85,Math.min(.85,wrapA(c117Yaw(tx-px,tz-pz)-yaw)));out.ly=ly;return out;
  }
  // Pull the face's own blink clock (010 faceUniforms, FST) onto the conversational rate.
  function blink16(i,dna,now,speaking,frozen){
    if(typeof FST==='undefined'||!dna)return;
    const S2=FST.get(dna.uid);if(!S2)return;
    if(frozen){S2.nb=now+1;EYE16.next[i]=now+.4;return}
    if(S2.bt>=0){if(!EYE16.open[i]){EYE16.open[i]=1;const mean=speaking?2:2.4;EYE16.next[i]=now+mean*(.35+1.3*hash16(EYE16.n[i]++,i))}}
    else{EYE16.open[i]=0;if(EYE16.next[i]<now-5)EYE16.next[i]=now+hash16(i,now|0)*2;S2.nb=EYE16.next[i]}
  }
  // Back at the table, as she whispers "Veiso si.", her hand goes to her stomach for a beat (k: how far).
  // The player has just seen why (055zzzl); Lisuna only sees the gesture. Same reach as the memory's cradle.
  C117_POSE.supperBelly16=(a,d,k,t)=>{
    C117_POSE.supper16(a,d,0,t);
    a.T1[0]-=.06*k;a.H1[0]-=.12*k;
  };
  // ---------- The ring on the ground, and what their hands do ----------
  // Hips in metres from the middle of the mat: Ralena, Asha, Ivo, Dara; then Lisuna; then the place kept for Aulinai.
  const RING=[[0,-.96],[-1,-.1],[1.04,.06],[.84,-.76]],HERS=1.04,KEPT=[.78,.78];
  const DISH=[-.06,.52],BOWL=[.14,.56],yawTo=(x,z)=>Math.atan2(-x,-z);   // each one's dish and bowl: to their right, ahead
  const out=(o,x,z,yaw,right,ahead)=>{o.x=x-Math.sin(yaw)*ahead+Math.cos(yaw)*right;o.z=z-Math.cos(yaw)*ahead-Math.sin(yaw)*right;return o};
  // Places for a hand (SUPPERMAT16.place), made once: metres from the person, x to the right, y up, z behind.
  let H16=null;
  function places(M){
    if(H16)return H16;const P=M.place;
    return H16={
      knee:P({kn:1,ko:[-.01,.05,.095],el:[.6,-.7,.35],pn:[0,-1,0],b:.18,shape:'limp'}),
      thigh:P({kn:1,ko:[-.13,.05,.15],el:[.7,-.5,.4],pn:[-.25,-1,0],b:.1,shape:'limp'}),
      lap:P({at:[.055,.215,-.215],el:[.8,-.45,.35],pn:[-.35,.75,.1],b:.05,shape:'cup'}),
      hang:P({kn:1,ko:[-.10,.07,.01],el:[.55,-.75,.35],pn:[-.9,-.4,.1],b:.35,shape:'limp'}),
      ground:P({at:[.40,.055,.12],el:[.4,.1,1],pn:[0,-1,0],b:-.85,shape:'flat'}),
      dish:P({at:[-.01,.125,-.43],el:[.75,-.55,.35],pn:[-.45,-.9,0],b:.25,shape:'pinch'}),
      bowl:P({at:[.205,.085,-.475],el:[.8,-.5,.35],pn:[-1,0,-.1],b:.12,shape:'cup'}),
      sip:P({m:1,mo:[.075,-.045,-.075],el:[.75,-.65,-.1],pn:[-.95,0,.35],b:.1,shape:'cup'}),
      bite:P({m:1,mo:[.055,-.075,-.075],el:[.55,-.85,-.05],pn:[-.6,.2,.8],b:.35,shape:'pinch'}),
      // the two ends (docs/SUPPER-ON-THE-GROUND.md, "Open your hand")
      hidden:P({at:[.105,.235,-.235],el:[.8,-.5,.35],pn:[-.3,-.95,0],b:.12,shape:'fist'}),
      shown:P({at:[.12,.555,-.445],el:[.55,-.85,.1],pn:[0,-1,0],b:-.05,shape:'fist'}),
      asked:P({at:[.10,.585,-.52],el:[.45,-.9,.1],pn:[-.1,1,.1],b:-.10,shape:'open'}),
      laugh:P({m:1,mo:[.085,-.125,-.045],el:[.85,-.5,-.05],pn:[-.35,.1,.95],b:.38,shape:'half'}),
      heart:P({at:[-.03,.44,-.20],el:[.7,-.65,.1],pn:[0,.05,1],b:.12,shape:'flat'}),
      give:P({at:[.08,.33,-.50],el:[.45,-.9,.1],pn:[-.25,.95,0],b:-.1,shape:'half'}),
      thrown:P({at:[.33,.52,-.27],el:[.55,-.85,.2],pn:[.15,.95,-.1],b:-.35,shape:'spread'}),
      count:P({at:[.05,.44,-.50],el:[.5,-.85,.1],pn:[-.35,-.9,0],b:.05,shape:'point'}),
      // getting up: a hand flat on the ground, on the knee that is up, over on the other knee, and wiped down the front
      press:P({at:[.35,.062,.15],el:[.35,.05,1],pn:[0,-1,0],b:-.95,shape:'flat'}),
      kneeUp:P({kn:1,ko:[-.01,.055,.045],el:[.7,-.35,.5],pn:[0,-1,-.1],b:.12,shape:'half'}),
      kneeOver:P({kn:1,ot:1,ko:[.045,.075,.07],el:[.75,-.45,.35],pn:[-.1,-1,0],b:.10,shape:'half'}),
      wipe:P({at:[.15,.83,-.135],el:[.8,-.35,.45],pn:[-.25,0,1],b:.1,shape:'flat'}),
      cheek:P({m:1,mo:[.075,-.07,-.05],el:[.45,-.9,-.05],pn:[-.8,.05,.55],b:.15,shape:'limp'}),
      belly:P({at:[-.005,.27,-.185],el:[.75,-.6,.2],pn:[0,.1,1],b:.05,shape:'flat'})
    };
  }
  // How each one sits when their hands have nothing to do, left then right [G]: Ralena keeps hers in her lap, Asha's rest on her knees,
  // Ivo lets his hang over his shins, Dara leans on one arm.
  const IDLE=[['lap','lap'],['knee','thigh'],['hang','hang'],['ground','thigh'],['thigh','knee']],LEAN=[0,-.03,-.13,.07];
  const lick=(e,a,b,c,d)=>ease((e-a)/b)*(1-ease((e-c)/d));   // up over b from a, down over d from c
  // A laugh shakes the trunk and shoulders about five times a second (Niewiadomski et al. 2014: pulses of 4 to 6 Hz) [S], on a slower rocking [G].
  const laugh=t=>.011*Math.sin(t*31.4)+.022*Math.sin(t*6.2);
  function clearing(origin){
    let best=Infinity,spot=origin;
    for(let j=-7;j<=8;j++)for(let i=-8;i<=8;i++){
      const x=(origin.x|0)+i,z=(origin.z|0)+j,y=groundY(x,z)+1;
      if(!standOK(x,y,z)||y<SEA+2||Math.abs(y-origin.y)>3)continue;
      let cost=Math.hypot(i,j)+Math.abs(y-origin.y)*2;
      if(cost>=best)continue;
      for(let v=-2;v<=2;v++)for(let u=-2;u<=2;u++){
        if(!standOK(x+u,y,z+v)||Math.abs(c117Gy(x+u+.5,z+v+.5)-y)>.28)cost+=20;
      }
      if(cost<best){best=cost;spot={x:x+.5,y,z:z+.5}}
    }
    return spot;
  }
  // way: she is still walking up to the fire (HH.walkHome16): everything is laid and everybody sits there, and sit() begins the supper.
  function start(island,wrap,story,done,way){
    const centre=clearing(island.site.start),{x,y,z}=centre;
    const memory=HH.ralenaMemory.create(island);memory.meet();
    // The shot owns translation. Keep its look offset separate from Lisuna's seat.
    const gaze={pan:0,pitch:0,idle:0,lean:0,headOnly:true};
    const guest=[
      {who:'Mira Vale',leave:Infinity},{who:'Asha Wren',leave:186},{who:'Ivo Reed',leave:119},{who:'Dara Wren',leave:145}
    ];
    // Where each one sits, which way (between the middle and Lisuna), where their dish and bowl stand, and what they do with them.
    guest.forEach((q,i)=>{q.x=RING[i][0];q.z=RING[i][1];q.yaw=yawTo(-q.x,.45-q.z);q.y=c117Gy(x+q.x,z+q.z);q.dish=out({},q.x,q.z,q.yaw,...DISH);q.bowl=out({},q.x,q.z,q.yaw,...BOWL);q.did={t0:-99,sip:true,n:0,gap:7+i*2.3,bites:0,held:null}});
    const my={y:c117Gy(x,z+HERS),dish:{x:0,z:HERS-.55},keptYaw:yawTo(-KEPT[0],-KEPT[1])},kept=out({},KEPT[0],KEPT[1],my.keptYaw,0,.52);
    // Her cake: the slice on her dish, and the two crisp ends, one in each hand until she is asked. drawn: 0 there, 1 bitten, 2 gone.
    const cake={slice:0,ends:[0,0]},EAT={t0:-99,what:-1,palm:false,now:false},opened=[NaN,NaN],said=new Float64Array(script.length).fill(NaN);
    const LINE={ask:4,which:5,both:6,gave:7,ivo:8,count:0,cut:2};
    const eyeUp=.735,basePitch=-.2;let handLook=0;
    const v={pan:0,pitch:0,lean:0,idle:0,touchLean:0,seated:true};
    const fire={x:x-1.57,y:y+.34,z:z-.99},seat={x,y,z:z+HERS};
    const visits=[0,0,0,0],sounds=[];
    for(const file of ['fire','night-insects']){
      const audio=new Audio('audio/amb/'+file+'.mp3');audio.loop=true;
      sounds.push(island.mix.add(audio,fire,6,file==='fire'?.31:.105));audio.play().catch(()=>{});
    }
    let time=0,cue=0,until=0,saidAt=0,who=-1,focus=-1,taken=0,finished=false,reply=false,pending=false,answer=-1;
    let asked=false,silent=false,queuedHand=-1;
    const ui=document.createElement('aside');
    ui.id='table16';
    ui.innerHTML=`<style>
      #table16{position:absolute;inset:0;pointer-events:none;color:#fff7e5;text-shadow:0 2px 5px #000,0 0 8px #000}
      #table16 i{position:absolute;left:50%;top:50%;width:4px;height:4px;background:#fff9;border-radius:50%}
      #table16 output{position:absolute;bottom:max(13%,60px);left:10%;width:80%;text-align:center;font:clamp(16px,2.4vw,24px)/1.3 Georgia}
      #table16 small{display:block;font:600 11px system-ui;letter-spacing:.17em;text-transform:uppercase;color:#f3c590;margin-bottom:.5em}
      #table16 button{position:absolute;bottom:max(12px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);background:#150e09bb;border:1px solid #c9b19370;color:inherit;font:14px Georgia;white-space:nowrap;padding:9px 17px;border-radius:5px;pointer-events:auto}
      #table16 button:disabled{background:transparent;border-color:transparent}
      #table16 b{position:absolute;top:max(12px,env(safe-area-inset-top));right:max(14px,env(safe-area-inset-right));font:600 12px system-ui;letter-spacing:.06em;padding:8px 12px;border-radius:5px;background:#150e0999;border:1px solid #c9b19355;pointer-events:auto;touch-action:none;user-select:none;-webkit-user-select:none;opacity:.55;overflow:hidden}
      #table16 b::after{content:'';position:absolute;left:0;bottom:0;height:3px;width:var(--p,0%);background:#f3c590}
      #table16 b.on{opacity:1}
      #table16 #choose16{position:absolute;bottom:max(12px,env(safe-area-inset-bottom));left:4%;width:92%;text-align:center}
      #table16 #choose16 button{position:static;transform:none;margin:2px 6px;min-width:9em}
      #table16 #reply16{position:absolute;bottom:max(12px,env(safe-area-inset-bottom));left:4%;width:92%;text-align:center}
      #table16 #reply16 button{position:static;transform:none;margin:2px;white-space:normal}
      #table16.answering output{bottom:max(26%,110px)}
      #table16 button{touch-action:none}
      @media(max-width:670px){#table16 #reply16 button{font-size:12px;padding:7px}}
    </style><i></i><output><small></small><span></span></output><button></button><b></b>`;
    wrap.parentElement.append(ui);
    const answers=document.createElement('div');
    answers.id='reply16';answers.hidden=true;
    answers.innerHTML='<button>Y · Ena, inu. (Yes, Mama.)</button><button>→ · You never tell me anything.</button><button>B · Say nothing</button>';
    ui.append(answers);
    // The choice in Ralena's memory: two buttons, as plain as the reply at the table.
    const choose=document.createElement('div');
    choose.id='choose16';choose.hidden=true;
    choose.innerHTML='<button></button><button></button>';
    ui.append(choose);
    const button=ui.querySelector('button'),by=ui.querySelector('small'),words=ui.querySelector('span');
    // Jessie, 20 Dec: hold Y to skip the supper to Ralena's memory, and again to skip the memory. It was ten seconds;
    // 28 Dec: "that just feels like too long. Make it like 4 or 5 seconds". A tap of Y still talks or eats. Keyboard: hold E, Space or Enter. Touch: hold the corner chip.
    const SKIP=4,hint=ui.querySelector('b');
    let held=0,needUp=false,keyHold=false,touchHold=false,hintText='',hintP=-1;
    let pushing=false,finger=false,tapQueued=false,letQueued=false,whispered=false,choice='',choiceAt=0,queued='',whisperAt=-1,noticed=0;
    let voice16=null;   // the recorded voices (055zzzzy), set below once the table is laid
    const options=['kind','sharp','silent'];
    for(let i=0;i<3;i++)answers.children[i].onclick=()=>{queued=options[i]};
    button.onpointerdown=e=>{if(memory.active){finger=true;tapQueued=true;button.setPointerCapture(e.pointerId);e.stopPropagation()}};
    button.onpointerup=button.onpointercancel=button.onlostpointercapture=()=>{finger=false};
    choose.children[0].onpointerdown=e=>{if(memory.active)tapQueued=true;else queuedHand=0;e.stopPropagation()};
    choose.children[1].onpointerdown=e=>{if(memory.active)letQueued=true;else queuedHand=1;e.stopPropagation()};
    const reset=()=>{pushing=finger=touchHold=keyHold=false};
    addEventListener('blur',reset);

    const keyUp=e=>{if(e.code==='KeyW')pushing=false;if(['Enter','Space','KeyE'].includes(e.code))keyHold=false};
    addEventListener('keyup',keyUp);
    hint.onpointerdown=e=>{touchHold=true;e.preventDefault()};
    hint.onpointerup=hint.onpointercancel=hint.onpointerleave=()=>{touchHold=false};
    function unhook(){removeEventListener('blur',reset);removeEventListener('keyup',keyUp)}
    function showHint(text,p){
      if(hint.hidden!==!text)hint.hidden=!text;
      if(text!==hintText){hintText=text;hint.textContent=text}
      const q=Math.round(p*100);
      if(q!==hintP){hintP=q;hint.style.setProperty('--p',q+'%');hint.classList.toggle('on',q>0)}
    }
    function toMemory(){
      // The same cut as the scripted one at memoryAt; the question counts as asked.
      asked=true;silent=true;cue=questionIndex+1;time=memoryAt;who=-1;reply=false;story.birthdaySkipped=true;
      memory.warm();island.observeScene(gaze);wrap.style.pointerEvents='none';
      for(const s of sounds)s.audio.pause();
      ui.querySelector('i').hidden=true;button.hidden=true;
      words.textContent=by.textContent='';memory.begin();
    }
    function skipInput(b,dt,g){
      const down=!!(b&&b[3])||keyHold||touchHold;
      if(!down)needUp=false;
      held=down&&!needUp?held+dt:0;
      const where=memory.active?'Skip memory':!memory.started?'Skip supper':'';
      showHint(where&&((g||!navigator.maxTouchPoints?'Hold Y · ':'Hold · ')+where),where?Math.min(1,held/SKIP):0);
      if(where&&held>=SKIP){
        held=0;needUp=true;
        if(memory.active){memory.skip();backAtTable()}else toMemory();
        return true;
      }
      return false;
    }
    const article=wrap.querySelector('article');article.style.display='none';
    wrap.style.pointerEvents='none';button.onclick=()=>{if(!memory.active)pending=true};
    ui.hidden=!!way;if(!way){island.place(seat,centre);island.observeScene(v)}
    const gz={want:0,ly:0},lisP={x:0,z:0},G16=[null,null,null,null],G16P=[{x:0,z:0},{x:0,z:0},{x:0,z:0},{x:0,z:0}];
    // the head follows the eyes at about 8 a second; walking guests keep their old drift
    function eyeLook(i,px,pz,a,speaking,off,dtE){
      if(off>0)return Math.sin(time*.62+i)*.25*ease(off/.8)+EYE16.look[i]*(1-ease(off/.8));
      lisP.x=x;lisP.z=seat.z;
      for(let j=0;j<4;j++){const q=guest[j];G16[j]=time-q.leave<0?(G16P[j].x=x+q.x,G16P[j].z=z+q.z,G16P[j]):null}
      gaze16(gz,i,time,a,px,pz,speaking,time-saidAt,until-time,G16,lisP,fire);
      // Ralena's eyes stay on what her hands do; Asha sees it too, and looks at the fire
      if(i===0&&TWO.u>.3&&TWO.u<9.9){gz.want=Math.max(-.6,Math.min(.6,TWO.u<6.2?.0:-.35));gz.ly=-.6}
      else if(i===1&&TWO.u>3.7&&TWO.u<8){const see=TWO.u<5.2,q=guest[0];gz.want=Math.max(-.95,Math.min(.95,wrapA(c117Yaw((see?x+q.x*.62:fire.x)-px,(see?z+q.z*.62:fire.z)-pz)-a)));gz.ly=see?-.4:-.3}
      EYE16.want[i]=gz.want;EYE16.look[i]+=(gz.want-EYE16.look[i])*Math.min(1,dtE*8);
      return EYE16.look[i];
    }
    function say(id,line,duration){
      // The caption holds for the recorded take when there is one (055zzzzy).
      const take=voice16?voice16.say(id,line,duration,time):0;
      who=id;until=time+Math.max(duration,take||0);saidAt=time;by.textContent=names[id];words.textContent=line;
    }
    // ---------- The mat and what stands on it (SUPPERMAT16, made once, drawn in one call) ----------
    let laid=false;
    const lie=(px,pz,yaw,up,s)=>{const M=mat16();return c117TRS(x+px,M.on_(x+px,z+pz)+up,z+pz,yaw,0,0,s)};
    function lay(M){
      laid=true;if(!M.make)return;const K=M.KIND,W=q=>({x:x+q.x,z:z+q.z}),dishes=[],seats=[];
      guest.forEach((q,i)=>{dishes.push({...W(q.dish),r:.115,seed:1.3+i*2.1,a:i%2?'clay2':'clay'});seats.push({...W(q),yaw:q.yaw,seed:2.7+i*3.3,a:['goat','pale','goatD','goat'][i],b:['goatD','goat','char','pale'][i],show:[.36,.5,.3,.42][i],turn:[.1,-.16,.12,-.08][i]})});
      dishes.push({...W(my.dish),r:.13,seed:11.2},{...W(kept),r:.082,h:.062,seed:12.8,a:'clay2',fill:{kind:K.gofio,a:'gofio',b:'gofio',at:.66,w:.9,dome:.012,wob:.05,gloss:.2}},
        {x:x+.15,z:z-.1,r:.122,h:.112,seed:14.1,b:'black',fill:{kind:K.milk,a:'milk',b:'milk',at:.76,gloss:1}},{x:x-.17,z:z-.13,r:.142,seed:15.9,a:'clay2'},{x:x-.26,z:z+.29,r:.092,seed:17.4});
      seats.push({x:x,z:seat.z,yaw:0,seed:21.4,a:'pale',b:'goat',show:.34,turn:.05},{...W({x:KEPT[0],z:KEPT[1]}),yaw:my.keptYaw,seed:25.1,a:'goat',b:'pale',show:.46,turn:-.06,len:.9,empty:true});
      const lumps=[];
      for(let k=0;k<4;k++){const t=k*1.62+.4;lumps.push({x:x-.17+(k<3?Math.cos(t)*.058:.004),z:z-.13+(k<3?Math.sin(t)*.058:.0),y:k<3?.040:.082,r:.036,sy:.72,sz:1.12,kind:K.gofio,a:'gofio',b:'gofio',seed:31+k*2.7,rough:.34,fine:1})}
      for(let k=0;k<7;k++){const t=k*2.4,r=.018*Math.sqrt(k)*1.35;lumps.push({x:x-.26+Math.cos(t)*r,z:z+.29+Math.sin(t)*r,y:.026+(k%3)*.004,r:.0165,sy:.66,sz:.9,kind:K.fig,a:'fig',b:'figD',seed:44+k*1.9,rough:.4})}
      lumps.push({x:x+.21,z:z+.17,y:.026,r:.062,sy:.36,kind:K.cheese,a:'cheese',b:'rind',seed:61,rough:.10,fine:1});
      M.make([x,y,z].join(),{x,y,z,gy:c117Gy,dishes,seats,lumps,
        leaves:[{x:x+.21,z:z+.17,yaw:.7,w:.085,l:.26,seed:71},{x:x-.21,z:z+.55,yaw:1.9,w:.07,l:.22,seed:73,up:.004},{x:x-.205,z:z+.565,yaw:2.5,w:.066,l:.2,seed:75,up:.024,over:.024}],
        lamp:{x:x-.02,z:z+.12},hearth:{x:fire.x,z:fire.z,r:.25,n:10}});
      if(!M.on_)return;
      for(const q of guest){q.cupM=lie(q.bowl.x,q.bowl.z,0,0);q.sliceM=lie(q.dish.x,q.dish.z,q.yaw+.5,.018)}
      my.sliceM=lie(my.dish.x-.004,my.dish.z-.048,.3,.018);my.endM=[lie(-.052,my.dish.z+.036,2.2,.018,.68),lie(.05,my.dish.z+.03,-.7,.018,.68)];my.cupM=lie(.2,HERS-.53,0,0);my.eighthM=lie(-.21,HERS-.49,.9,.004);
      my.eat=[0,1,2].map(k=>{const q=k===2?{x:0,z:-.6}:{x:k?.05:-.052,z:k?-.52:-.514};return M.place({at:[q.x+.035,.125,q.z+.10],el:[.75,-.6,.35],pn:[-.4,-.9,0],b:.3,shape:'pinch'})});
      my.drop=M.place({at:[.085,.135,-.455],el:[.8,-.5,.3],pn:[-.75,-.55,0],b:.2,shape:'half'});
    }
    // ---------- The two ends: "Lisuna. Open your hand." "Which one?" "Oh, she's got both ends!" ----------
    // Everything hangs on when each line was really said, so a talk that runs over never leaves the hands behind.
    const since=i=>said[i]===said[i]?time-said[i]:-99,firstOpen=()=>opened[0]===opened[0]?opened[1]===opened[1]?Math.min(opened[0],opened[1]):opened[0]:opened[1];
    const downAt=()=>time>150?-1e9:said[LINE.ivo]===said[LINE.ivo]?Math.max(said[LINE.ivo]+3,EAT.palm?EAT.t0+3.7:0):1e9;
    const choosing=()=>since(LINE.which)>.15&&opened[0]!==opened[0]&&opened[1]!==opened[1];
    const palms=()=>opened[0]===opened[0]&&opened[1]===opened[1]&&time>Math.max(opened[0],opened[1])+.7&&!EAT.palm&&taken<3&&time<downAt()-.4;
    function open16(h){opened[h]=time;noiseHit(.05,.022,2600,'highpass');if(S.haptics!==false&&typeof PAD!=='undefined')rumble(.03,.08,40)}
    function endsTick(b,prev){
      if(choosing()){
        const l=queuedHand===0||b[6]&&!prev[6]||b[4]&&!prev[4],r=queuedHand===1||b[7]&&!prev[7]||b[5]&&!prev[5];queuedHand=-1;
        if(l||r||since(LINE.which)>3.1||since(LINE.both)>=0)open16(l?0:1);
      }
      if(since(LINE.both)>.35)for(let h=0;h<2;h++)if(opened[h]!==opened[h])open16(h);
      const u=time-EAT.t0;
      if(EAT.what>=0){
        const n=u>=2.85?2:u>=1.5?1:0,k=EAT.what,was=k===2?cake.slice:cake.ends[k];
        if(n>was){if(k===2)cake.slice=n;else cake.ends[k]=n;noiseHit(.07,.05,n===1?1500:1150,'bandpass')}
        if(u>4)EAT.what=-1;
      }
    }
    const IN={r:{m:'end16',hand:'r',off:[-.034,-.066,-.004],rot:[1.25,0,1.5708],s:.68},l:{m:'end16',hand:'l',off:[.034,-.066,-.004],rot:[1.25,0,-1.5708],s:.68},bit:{m:'endbit16',hand:'r',off:[-.026,-.108,-.022],rot:[0,1.2,1.5708],s:.68},
      whole:{m:'end16',hand:'r',off:[-.026,-.108,-.022],rot:[0,1.2,1.5708],s:.68},slice:{m:'slice16',hand:'r',off:[-.022,-.120,-.012],rot:[0,1.2,1.5708]},bitten:{m:'bitten16',hand:'r',off:[-.022,-.120,-.012],rot:[0,1.2,1.5708]},cup:{m:'cup16',hand:'r',off:[-.050,-.070,-.018],upright:true,grip:.030}};
    const inHand=[],her={lean:0};
    // Lisuna's own two hands, in her lap, held out, opened, at her dish, at her mouth.
    function herHands(M,P,c){
      const q=M.hands(c.dna),d=downAt(),up=ease((since(LINE.ask)-1.2)/1.4),u=EAT.what>=0?time-EAT.t0:99;inHand.length=0;her.lean=0;
      for(let h=0;h<2;h++){
        const H=h?q.r:q.l,o=opened[h]===opened[h]?ease((time-opened[h])/.62):0,t=time-d-(h?0:.4),gone=ease(t/.8),back=ease((t-1)/.95);
        if(back<1){
          M.into(H,1,P.hidden);M.into(H,up,P.shown);
          // "Which one?": one fist lifts, then the other
          if(up>0&&!o){const w=since(LINE.which);if(w>0&&w<2.6)H.at[1]+=.05*Math.max(0,Math.sin(w*4.6+(h?Math.PI:0)))*(1-ease((w-2)/.6))}
          // the hand turns over and the fingers let go
          if(o>0&&gone<1){const g=Math.PI*Math.min(1,o*1.15);H.pn[0]=-H.s*Math.sin(g);H.pn[1]=-Math.cos(g);H.pn[2]=0;H.b=-.05-.17*o;H.at[1]-=.035*o;H.at[0]+=H.s*.012*o;H.shape=o>.55?'open':o>.24?'half':'fist'}
          if(gone>0){M.into(H,gone,my.drop);if(gone>.8)H.shape='half'}
          if(o>.2&&t<.72&&cake.ends[h]<1&&!(EAT.now&&EAT.what===h&&u>1))inHand.push(h?IN.r:IN.l);
        }
        M.into(H,back,P[IDLE[4][h]]);
      }
      if(u<4){
        const k=EAT.what,A=lick(u,0,.62,3.05,.8),m=lick(u,.8,.68,2.95,.6)*(1-.3*lick(u,1.75,.3,2.2,.35));
        if(!EAT.now)M.into(q.r,A,my.eat[k]);else if(u>2.9)M.into(q.r,ease((u-2.9)/.6),P[IDLE[4][1]]);
        M.into(q.r,m,P.bite);her.lean=EAT.now?0:-.30*A*(1-m);
        if(u>(EAT.now?1:.62)&&u<2.85)inHand.push(k===2?(u<1.5?IN.slice:IN.bitten):u<1.5?IN.whole:IN.bit);
      }
      if(M.palm)for(let h=0;h<2;h++){const H=h?q.r:q.l,near16=H.kn<.4&&H.m<.4;M.palm(h,x+H.at[0],near16?my.y+H.at[1]+.01:-99,seat.z+H.at[2]-.07)}   // her hands stand in the lamp's light
      q.lean=her.lean;c.held=inHand;
    }
    // The next scripted line of guest i starts within s seconds.
    const soon=(i,s)=>{for(let k=cue;k<script.length&&script[k][0]<time+s;k++)if(script[k][1]===i)return true;return false};
    function guestHands(M,P,i,p,c,talking,off,rise){
      const q=M.hands(c.dna),D=p.did,e=time-D.t0,g=EYE16.eyes[i];
      M.into(q.l,1,P[IDLE[i][0]]);M.into(q.r,1,P[IDLE[i][1]]);q.lean=LEAN[i];c.held=undefined;D.held=null;
      const beat=since(LINE.ask)>=-.1&&since(LINE.ivo)<3.5&&time<60;
      if(off<0&&e>D.gap&&!talking&&!beat&&time>3&&!(i===0&&time>200)&&!soon(i,5.2)&&off<-6&&!(i===0&&(soon(2,6)&&since(LINE.ivo)<0||TWO.u>-1&&TWO.u<11))){D.t0=time;D.sip=D.n%2===0||D.bites>1;D.n++;D.gap=11+7*hash16(D.n,i);D.mark=false}
      else if(e<4.7){
        const A=lick(e,0,.85,3.75,.85),m=lick(e,1.05,.9,2.75,.9);
        M.into(q.r,A,D.sip?P.bowl:P.dish);M.into(q.r,m,D.sip?P.sip:P.bite);q.lean-=.38*A*(1-m);q.nod+=D.sip?.17*lick(e,1.95,.4,2.6,.4):-.04*m;
        if(e>.9&&e<3.74){D.held=D.sip?IN.cup:D.bites||e>2.15?IN.bitten:IN.slice;c.held=D.held}
        if(!D.sip&&e>2.15&&!D.mark){D.mark=true;D.bites++}
      }
      let smile=0;
      if(i===2){
        // "Count the pieces": his finger goes over them. "I turn my back to sit down": palms up. "Well, now I know": both hands thrown up, a shake of the head
        const a=since(LINE.count),w=lick(a,0,.45,2.5,.6);
        if(w>0){M.into(q.r,w,P.count);q.r.at[0]+=(.13-.1*Math.min(2.5,a))*w;q.r.at[1]+=.028*w*Math.abs(Math.sin(a*4.4));q.lean-=.12*w}
        M.into(q.r,lick(since(LINE.cut),.2,.5,2.7,.8),P.give);M.into(q.l,lick(since(LINE.cut),1.5,.5,3,.8),P.give);
        const t=since(LINE.ivo),v=lick(t,.05,.36,2.1,.5);M.into(q.l,v,P.thrown);M.into(q.r,v,P.thrown);q.lean+=.10*v;q.turn+=.10*Math.sin(t*6.4)*lick(t,.8,.3,2.6,.5);smile=.55*lick(t,1.2,.5,5,1.2);
      }else if(i===3){
        // Dara leans in and holds out her palm for it until something is in the open hand
        const a=since(LINE.ask),f=firstOpen(),w=lick(a,.1,.7,f===f?f-said[LINE.ask]+.9:60,.8);
        M.into(q.r,w,P.asked);q.lean-=.36*w;q.nod+=.10*w;
        if(w>.9){const c2=Math.max(0,Math.sin((a-1.1)*5))*(1-ease((a-2.9)/.6));q.r.at[1]+=.03*c2;if(c2>.45)q.r.shape='half'}   // give: the fingers call for it
        const t=since(LINE.both);smile=.7*lick(t,.4,.4,5,1.4);q.lean+=.8*laugh(t)*lick(t,.7,.3,2.2,.9);
      }else if(i===1){
        // Asha sees the other one first. Her hand goes to her mouth and she shakes with it
        const t=since(LINE.both),w=lick(t,.9,.42,4,.9);M.into(q.r,w,P.laugh);q.lean-=.10*w;q.lean+=1.3*laugh(t)*lick(t,.2,.3,3,1.2);q.nod+=.10*w;smile=.95*lick(t,.1,.35,6,1.5);
      }else{
        // Ralena owns up: a hand on her own breast, then it opens toward her daughter
        const t=since(LINE.gave);M.into(q.r,lick(t,.1,.7,1.7,.7),P.heart);M.into(q.r,lick(t,1.9,.65,3.7,.9),P.give);q.tilt=.10*lick(t,.4,.8,4,1.2);smile=Math.max(.5*lick(t,.2,.8,5.5,1.5),.35*lick(since(LINE.both),.6,.6,3.5,1));
        if(asked){
          M.into(q.r,c.pose==='supperBelly16'?0:Math.max(0,c.k||0)/.72,P.cheek);if(c.pose==='supperBelly16')M.into(q.r,c.k,P.belly);
          const n=.0065*(SUP16.fought?1:.75)*ease((time-refusal[0])/.4)*(1-ease((time-232)/8)),t2=performance.now()/1000;
          if(n>0)for(const H of [q.l,q.r]){H.at[0]+=n*Math.sin(t2*58.4+H.s);H.at[1]+=n*Math.sin(t2*67.2);H.mo[0]+=n*Math.sin(t2*58.4);H.mo[1]+=n*Math.sin(t2*67.2)}
        }
      }
      if(off<0){if(smile>.01){if(!c.face)c.face=g;if(c.face===g)g.smile=smile}else if(g.smile)g.smile=0}
      if(i===0&&off<0)twoHands(M,q);
      if(rise>0)riseHands(M,P,i,q,rise);
    }
    // What the hands do on the way up. Ivo, full of cake, puts his right hand on the ground, then both on the knee that is up, and wipes them on his
    // hide when he stands. Asha pushes off the ground with one hand and smooths her skirt. Dara gives his own knees one push and is up.
    function riseHands(M,P,i,q,u){
      const off=M.off(OFF,WAYS[i],u),grip=(h,w,p)=>{if(w<=0)return;M.into(h,w,p);if(p===P.press){h.at[0]-=off[0]*w;h.at[2]+=off[1]*w}};
      const start=ease(u/.07);q.lean*=1-start;q.turn*=1-start;q.nod*=1-start;
      if(i===2){
        grip(q.r,ease(u/.10),P.press);M.into(q.l,ease((u-.10)/.14),P.kneeUp);
        M.into(q.r,ease((u-.33)/.11),P.kneeOver);
        const free=ease((u-.70)/.13);q.l.w*=1-free;q.r.w*=1-free;
        const wipe=ease((u-.80)/.07)*(1-ease((u-.95)/.05));if(wipe>0)for(const h of [q.l,q.r]){M.into(h,wipe,P.wipe);h.at[1]-=.10*Math.sin(clamp((u-.84)/.12,0,1)*Math.PI*3)*wipe}
      }else{
        const push=ease(u/.12),lift=ease((u-(i===1?.36:.40))/.13);
        M.into(q.l,push,P.kneeUp);grip(q.r,push,i===1?P.press:P.kneeUp);
        q.l.w*=1-lift;q.r.w*=1-lift;
        if(i===1){const wipe=ease((u-.80)/.08)*(1-ease((u-.94)/.06));if(wipe>0){M.into(q.r,wipe,P.wipe);q.r.at[1]-=.13*ease((u-.84)/.10)*wipe}}
      }
    }
    /* ---------- Two small cups (work sheet 72; docs/scripts/lisuna/day-01/a-place-at-supper/, section 1) ----------
       Jessie, 28 Dec 2026: "Yes sure", to the twins being at the table in one look and no words. While Ivo is laughing at himself, Ralena sets out two small cups
       that match, as her hands have done for years, and pours the milk. Then she sees them. She tips the milk back and puts the pair behind her. Asha has seen it, and
       looks at the fire. Nothing is said, no caption, no music; nobody else notices, and the player may not either. The same night Lisuna hears "They took my brother and sister."
       The things move by the tables below, and the hands go with the things. A row: seconds after Ivo's line begins, metres to her right, up, ahead, how far tipped (to her left). */
    const TWO={u:-99,
      jug:[[1.60,.36,0,.30,0],[1.84,.24,.20,.42,.05],[2.12,-.065,.110,.50,.10],[2.42,-.070,.068,.50,1.10],[2.98,-.070,.066,.50,1.30],[3.16,-.110,.092,.50,.45],[3.42,-.160,.068,.50,1.12],[3.98,-.160,.066,.50,1.34],[4.28,-.070,.110,.49,.16],[5.35,-.050,.105,.48,.06],[5.66,.22,.20,.42,.03],[5.95,.36,0,.30,0]],
      a:[[.62,-.36,0,-.11,0],[.88,-.34,.20,.20,0],[1.16,-.235,0,.50,0],[6.36,-.235,0,.50,0],[6.66,.06,.24,.45,0],[6.90,.285,.205,.305,-1.0],[7.26,.296,.215,.30,-2.05],[7.48,.29,.20,.24,-1.1],[7.72,.37,.14,.04,-.3],[7.98,.33,0,-.13,0]],
      b:[[.62,-.36,.013,-.11,0],[.88,-.34,.213,.20,0],[1.16,-.235,.013,.50,0],[1.34,-.235,.018,.50,0],[1.52,-.280,.070,.50,0],[1.76,-.325,0,.50,0],[8.42,-.325,0,.50,0],[8.74,.04,.24,.45,0],[8.98,.285,.205,.305,-1.0],[9.34,.296,.215,.30,-2.05],[9.54,.29,.20,.24,-1.1],[9.78,.37,.14,.04,-.3],[10.04,.33,.013,-.13,0]],
      A:[0,0,0,0],B:[0,0,0,0],J:[0,0,0,0],M:Array.from({length:6},()=>{const m=new Float32Array(16);m[15]=1;return m}),l:null,r:null,m:0};
    const along=(K,u,o)=>{let i=0;while(i<K.length-1&&u>=K[i+1][0])i++;const p=K[i],q=K[Math.min(K.length-1,i+1)],w=q===p?0:ease((u-p[0])/(q[0]-p[0]));for(let k=0;k<4;k++)o[k]=p[k+1]+(q[k+1]-p[k+1])*w;return o};
    // Where a thing is drawn: her own right, up and ahead turned into the island's, tipped about its foot. sy: how long (only the milk that runs)
    function thing(name,m,o,s,sy){
      const q=guest[0],sn=Math.sin(q.yaw),cs=Math.cos(q.yaw),c=Math.cos(o[3]),n=Math.sin(o[3]),X=x+q.x-sn*o[2]+cs*o[0],Z=z+q.z-cs*o[2]-sn*o[0];
      m[0]=cs*c*s;m[1]=n*s;m[2]=-sn*c*s;m[4]=-cs*n*sy;m[5]=c*sy;m[6]=sn*n*sy;m[8]=sn*s;m[9]=0;m[10]=cs*s;m[12]=X;m[13]=TWO.y+o[1];m[14]=Z;mat16().put(name,m);
    }
    const near16=(p,o,h,right,up)=>{const c=Math.cos(o[3]),n=Math.sin(o[3]);p.at[0]=h*(o[0]+h*right*c-up*n);p.at[1]=o[1]+h*right*n+up*c;p.at[2]=-(o[2]-.065);p.pn[0]=-c;p.pn[1]=-h*n;p.pn[2]=-.1};   // the wrist beside a thing, on the right (h 1) or the left (h -1) of it
    function twoHands(M,q){
      const u=TWO.u,T=TWO;if(u<0||u>10.9)return;if(!T.r){T.l=M.place({el:[.8,-.5,.35],b:.12,shape:'cup'});T.r=M.place({el:[.8,-.45,.35],b:.12,shape:'cup'})}
      if(u<2.3){near16(T.l,u<1.25?T.A:T.B,-1,.058,.034);M.into(q.l,lick(u,.08,.5,1.80,.5),T.l)}
      if(u<6.1){near16(T.r,T.J,1,.074,.080);M.into(q.r,lick(u,1.02,.55,5.97,.3),T.r)}
      else{near16(T.r,u<8.02?T.A:T.B,1,.058,.034);M.into(q.r,u<8.02?lick(u,6.02,.32,8.0,.34):lick(u,8.06,.34,10.06,.6),T.r)}
      // she works bent a little over them; then, for a second, nothing in her moves
      const w=lick(u,.5,.8,8.9,1.1);q.lean-=.36*w;q.nod-=.10*w;q.turn+=.05*lick(u,7.2,.5,7.9,.5)+.05*lick(u,9.3,.5,10.1,.5);
    }
    // The cups lie behind her before, and behind her after
    function twoThings(M){
      if(!M.has||!M.has('kid16'))return;const T=TWO,u=T.u=since(LINE.ivo);if(T.y===undefined)T.y=M.on_?M.on_(x+guest[0].x*.65,z+guest[0].z*.65):y;
      along(T.a,u,T.A);along(T.b,u,T.B);along(T.jug,u,T.J);thing('kid16',T.M[0],T.A,1,1);thing('kid16',T.M[1],T.B,1,1);thing('jug16',T.M[2],T.J,1,1);if(u<2||u>9.6)return;
      const fa=ease((u-2.52)/.5)*(1-ease((u-6.92)/.28)),fb=ease((u-3.52)/.5)*(1-ease((u-9.0)/.28));
      if(fa>.02){const o=T.S=T.S||[0,0,0,0],h=.010+.021*fa;o[0]=T.A[0]-h*Math.sin(T.A[3]);o[1]=T.A[1]+h*Math.cos(T.A[3]);o[2]=T.A[2];o[3]=T.A[3]*.35;const s=.70+.28*fa;thing('kidmilk16',T.M[3],o,s,1)}
      if(fb>.02){const o=T.S=T.S||[0,0,0,0],h=.010+.021*fb;o[0]=T.B[0]-h*Math.sin(T.B[3]);o[1]=T.B[1]+h*Math.cos(T.B[3]);o[2]=T.B[2];o[3]=T.B[3]*.35;const s=.70+.28*fb;thing('kidmilk16',T.M[4],o,s,1)}
      // the milk that runs: out of the jug's lip into a cup, or out of a cup into the jug
      const p1=u>2.44&&u<2.98,p2=u>3.44&&u<3.99,back=u>6.98&&u<7.24||u>9.06&&u<9.32;
      if(p1||p2||back){const o=T.R=T.R||[0,0,0,0],J=T.J,c=back?u<8?T.A:T.B:null,top=back?c[1]+.042*Math.cos(c[3]):J[1]+.172*Math.cos(J[3])+.060*Math.sin(-J[3]),bot=back?.126:.014;
        o[0]=back?.36:p1?T.A[0]:T.B[0];o[1]=bot;o[2]=back?.30:.50;o[3]=0;thing('pour16',T.M[5],o,1,Math.max(.02,top-bot))}
      const m=u<1.16?0:u<1.76?1:u<2.46?2:u<3.46?3:u<5.93?4:u<7?5:u<7.98?6:u<9.08?7:u<10.04?8:9;
      if(m!==T.m){T.m=m;if(m===3||m===4||m===6||m===8)noiseHit(m<5?.5:.24,.016,1150,'bandpass');else if(m)noiseHit(.035,.030,m===5?1300:2100,'bandpass')}   // milk, and clay set down
    }
    // Which way each one goes when they leave: clear of the fire and of whoever still sits. The first step is slow, as anyone's is.
    const GO=[[0,0],[-4.4,-.3],[4.4,-2.3],[3.1,-4.2]],WAYS=['cross','cross','kneel','cross'],UPS=[2.5,2.75,3.4,2.35],OFF=[0,0],PACE=[1,1.02,.92,1.18];
    const gone=(i,t)=>t<=0?0:t<.7?PACE[i]*t*t/1.4:PACE[i]*(t-.35);
    function stage(h,background=false){
      if(memory.active&&!memory.present)return memory.frame(h);
      // Ralena's memory breaks (055zzzl): half a second of the present cuts in, supper seen from her seat,
      // her daughter's face across the food. Lisuna learns nothing; only the player sees whose eyes these are.
      const present=memory.active,M=mat16(),P=M&&M.place?places(M):null;
      if(P&&!laid)lay(M);
      const flicker=S.reduce?1:1+.05*Math.sin(time*9)+.035*Math.sin(time*23);
      if(P){M.show();if(!present)twoThings(M)}
      c117Put('fireBig',c117TRS(fire.x,c117Gy(fire.x,fire.z)+.05,fire.z,time*.18,0,0,.33*flicker),{add:true,tint:flame,a:.74});
      c117Light(fire.x,fire.y,fire.z,6,warm,1.85*flicker,true);
      const lx=x-.02,lz=z+.12,ly=P&&M.on_?M.on_(lx,lz):y;
      aulin16(lx,ly,lz,.3,1,flicker,flame);   // a clay cup of fat (055zzzzz8), on the mat between them
      c117Light(lx,ly+.26,lz,3.4,warm,1.15*flicker,true);
      // heads ease on the supper's own clock; blinks stay on the face's clock (performance.now, as 010 does)
      const nowS=performance.now()/1000,dtE=Math.min(.1,Math.max(0,time-EYE16.lastT)),speaking=time<until?who:-1;EYE16.last=nowS;EYE16.lastT=time;EYE16.frames++;
      if(speaking<0&&EYE16.turnEnd<0)EYE16.turnEnd=nowS;else if(speaking>=0)EYE16.turnEnd=-1;
      for(let i=0;i<guest.length;i++){
        const p=guest[i],off=time-p.leave,UP=UPS[i],far=Math.hypot(GO[i][0],GO[i][1])||1,went=gone(i,off-UP),walk=clamp(went/far,0,1);
        if(P&&M.put&&p.cupM&&!(p.did.held===IN.cup&&off<0))M.put('cup16',p.cupM);
        if(P&&M.put&&p.sliceM&&!(p.did.held&&p.did.held!==IN.cup&&off<0))M.put(p.did.bites?'bitten16':'slice16',p.sliceM);
        if(walk>=1||present&&i===0){if(P&&M.body)M.body(i,0,0,0,0,0,-1);continue}
        // getting up, the feet stay where they are set down and the hips come over them
        const rise=off>0?clamp(off/UP,0,1):0,a=p.yaw,sn=Math.sin(a),cs=Math.cos(a);let px=x+p.x,pz=z+p.z;
        if(rise>0&&P){M.off(OFF,WAYS[i],rise);px+=cs*OFF[0]-sn*OFF[1];pz-=sn*OFF[0]+cs*OFF[1]}
        const dx=walk*GO[i][0],dz=walk*GO[i][1];
        const tall=rise&&P?clamp((M.chan(WAYS[i],'hip',rise)-.14)/.86,0,1):0;
        if(P&&M.body)M.body(i,px+dx,p.y,pz+dz,a,tall,1-tall);   // what they keep the lamp, the fire and the sky off
        const angry=i===0&&time>=refusal[0];
        const remembering=i===0&&asked&&!angry;
        const talking=who===i&&time<until;
        const c=c117Cast(p.who,px+dx,walk?c117Gy(px+dx,pz+dz):p.y,pz+dz,a+wrapA(c117Yaw(GO[i][0],GO[i][1])-a)*ease((off-UP+.25)/.95),walk?null:WAYS[i]==='kneel'?'supperKneel16':'supper16',
          {talk:talking,k:off>0?-rise:0,look:eyeLook(i,px,pz,a,speaking,off,dtE),spd:walk?PACE[i]:0,anim:1.2+went*6.6,mvf:walk?.64*ease((off-UP)/.55):0});
        if(!walk&&off<0)try{
          // the eyes get there first; listeners blink as a turn ends
          const g=EYE16.eyes[i];g.lx=Math.max(-1,Math.min(1,(gz.want-EYE16.look[i])/.55));g.ly=gz.ly;if(!c.face)c.face=g;
          const frozen=i===0&&silent&&!memory.started;
          if(EYE16.turnEnd>0&&nowS-EYE16.turnEnd<.05&&hash16(i,saidAt)<.5)EYE16.next[i]=Math.min(EYE16.next[i],nowS+.1+.2*hash16(saidAt,i));
          blink16(i,c.dna,nowS,talking,frozen);
        }catch(e){EYE16.err=String(e&&e.message||e)}
        if(i===0){SUP16.dna=c.dna;SUP16.at=performance.now();SUP16.time=time;SUP16.silent=silent&&!memory.started;SUP16.fought=story.ralena16==='fought'}
        if(angry||remembering){
          // She starts to show Lisuna, then stops. Match the raised hand
          // across the cut and lower it on the first words back at supper.
          if(remembering){
            const u=time-silenceAt;
            c.k=.72*ease(u/1.6);c.look=.04+.29*ease((u-.65)/1.8);
            c.tilt=-.14*ease((u-1.1)/1.65);
          }
          if(angry){
            const fall=ease((time-refusal[0])/.68);
            c.k=.72*(1-fall);c.look=.33*(1-fall)-.48*ease((time-228)/2);
            c.tilt=-.14*(1-fall)-.17*ease((time-229)/2);
          }
          if(angry&&story.ralena16==='yielded'){
            c.look+=.42*ease((time-229)/2);c.tilt-=.13;
          }
          if(angry&&time>=229)HH.encounterTakes.face(c,story.ralena16==='fought'?'mad':'sad',time-229,.63,0);
          if(angry&&whisperAt>=0){
            const w=time-whisperAt,b=ease(w/.6)*(1-ease((w-2.6)/.7));
            if(b>0){c.pose='supperBelly16';c.k=b}
          }
        }
        // Their mouth follows their own recorded voice (055zzzzy, HH.ralenaMemory.mouth).
        if(voice16&&off<0){
          const j=voice16.jaw(i),g=EYE16.eyes[i];
          if(j>=0){if(!c.face)c.face=g;c.face.jaw=j}else if(g.jaw)g.jaw=0;
        }
        if(P&&!walk)try{guestHands(M,P,i,p,c,talking,off,rise)}catch(e){EYE16.err=String(e&&e.stack||e).slice(0,300)}
      }
      // Her own cake, and the piece hidden by her elbow. The kept place stays set after the guests leave.
      if(P&&my.sliceM){
        M.put('cup16',my.cupM);M.put('slice16',my.eighthM);const u=EAT.what>=0?time-EAT.t0:99,busy=k=>EAT.what===k&&u>.62;
        if(!cake.slice&&!busy(2))M.put('slice16',my.sliceM);
        for(let k=0;k<2;k++)if(!cake.ends[k]&&!busy(k)&&time-downAt()-(k?0:.4)>=.72)M.put('end16',my.endM[k]);
      }
      if(P&&M.body)M.body(4,x,my.y,seat.z,0,0,background?-1:1);
      if(background)return;
      const lisuna=c117Cast('Lisuna',x,my.y,seat.z,0,'supper16',{eyes16:!present,k:0,look:present?.03:undefined});
      if(P)try{herHands(M,P,lisuna)}catch(e){EYE16.err=String(e&&e.stack||e).slice(0,300)}
      if(present){
        HH.encounterTakes.face(lisuna,'sad',time,.5,0);
        const g0=guest[0];
        h.camera(x+g0.x,g0.y+.80,z+g0.z+.16,{x,y:my.y+.70,z:seat.z});
        NOW16.tod=.572+.078*ease(time/240);
        return NOW16;
      }
      // Her eyes, sitting: they go with her when she leans to her dish.
      const ey=my.y+eyeUp+(S.reduce?0:.004*Math.sin(time*2.3))-.5*(1-Math.cos(her.lean)),ez=seat.z-.09+.5*Math.sin(her.lean);
      const pan=finished?v.pan:0,pitch=(finished?v.pitch:0)+base();
      h.camera(x+v.lean*.08,ey,ez,{x:x+v.lean*.08-Math.sin(pan),y:ey+Math.tan(pitch),z:ez-Math.cos(pan)});
      return .572+.078*ease(time/240);
    }
    // She looks a little lower while her own hands are the thing to see.
    const base=()=>basePitch-.11*handLook;
    if(!way)island.setStage(stage,.572,true);
    if(way?.doors)for(const s of sounds){s.kept=s.vol;s.vol=0}   // nobody sits at this fire yet: they are all indoors (055zzzzzzzq)
    function sit(){for(const s of sounds)if(s.kept!=null)s.vol=s.kept;ui.hidden=false;island.place(seat,centre);island.observeScene(v);island.setStage(stage,.572,true)}
    function available(i){
      if(i<0||asked)return false;
      if(i===4)return taken<3&&time-EAT.t0>=3.6&&(palms()||time-downAt()>1.4);
      if(since(LINE.ask)>=0&&since(LINE.both)<1.5&&time<60)return false;   // everyone is looking at her hands
      return time<188&&(!guest[i]||time<guest[i].leave)&&(!reply||answer!==i);
    }
    function backAtTable(){
      story.ralena16=memory.result;island.ahead?.(seat);
      island.observeScene(v);silent=false;reset();button.hidden=true;choose.hidden=true;
      words.textContent=by.textContent='';pending=false;who=-1;
      for(const s of sounds)s.audio.play().catch(()=>{});
    }
    function replyToMother(b,prev){
      if(!whispered){
        whispered=true;whisperAt=time;memory.whisperAtTable();
        say(0,'Veiso si.    Because of you.',3.25);
      }
      if(time<236.5)return;
      if(!choice){
        answers.hidden=false;ui.classList.add('answering');
        const pressed=i=>b[i]&&!prev[i];
        choice=queued||(pressed(15)?'sharp':pressed(3)||pressed(0)?'kind':pressed(1)||time>=246?'silent':'');
        if(!choice)return;
        choiceAt=time;story.supperReply16=choice;
        answers.hidden=true;ui.classList.remove('answering');
        if(choice==='sharp')say(4,'You never tell me anything.',3.7);
        if(choice==='kind')say(4,'Ena, inu.    Yes, Mama.',2.9);
      }
    }
    function step(g,b,prev,dt){
      if(finished)return;
      if(voice16)voice16.tick(time);
      if(skipInput(b,dt,g))return;
      const lookDt=Math.min(.18,dt);
      if(memory.active){
        // The run is the stick (or W, or a held finger); the struggle is taps on A (or W, or the button).
        island.observeInput(g,lookDt);memory.step(dt,g,pushing||finger,tapQueued,letQueued);tapQueued=letQueued=false;
        const prompt=memory.prompt,choosing=memory.choosing;
        button.disabled=false;button.hidden=!prompt||choosing;
        if(choose.hidden!==!choosing)choose.hidden=!choosing;
        if(choosing){
          const save=(g?'Tap A · ':navigator.maxTouchPoints?'Tap · ':'Tap W · ')+'Save him',go=(g?'B · ':navigator.maxTouchPoints?'':'S · ')+'Let him go';
          if(choose.children[0].textContent!==save)choose.children[0].textContent=save;
          if(choose.children[1].textContent!==go)choose.children[1].textContent=go;
        }else if(prompt){
          const label=memory.tapping?(g?'Tap A · ':navigator.maxTouchPoints?'Tap · ':'Tap W · ')+prompt:
            g?'↑ Left stick · '+prompt:navigator.maxTouchPoints?'Hold · '+prompt:'W · '+prompt;
          if(button.textContent!==label)button.textContent=label;
        }
        if(memory.active){
          if(words.textContent!==memory.text)words.textContent=memory.text;
          const speaker=memory.text?memory.name:'';
          if(by.textContent!==speaker)by.textContent=speaker;
          return;
        }
        backAtTable();
        return;
      }
      if(time<145&&time+dt>=145)memory.warm();
      // The room holds while Ralena breathes, back from the memory (055zzzzy).
      if(!voice16||!voice16.hold(dt))time+=dt;
      // Never jump straight from a late frame to the coast. The question
      // must play, then leave a separate silent beat before the memory.
      if(!asked&&time>=question[0]){
        time=question[0];cue=questionIndex;
      }else if(asked&&!memory.started&&!silent&&time>=silenceAt){
        time=silenceAt;silent=true;
      }else if(silent&&!memory.started&&time>=memoryAt){
        time=memoryAt;
        island.observeScene(gaze);wrap.style.pointerEvents='none';
        for(const s of sounds)s.audio.pause();
        ui.querySelector('i').hidden=true;button.hidden=true;
        words.textContent=by.textContent='';memory.begin();return;
      }
      // Complete the prompt that was visible on press, even if the player
      // moves the right stick off the face in the same controller sample.
      const picked=button.disabled?-1:focus;
      island.observeInput(g,lookDt);
      if(time>=until&&who!==-1){words.textContent='';by.textContent='';who=-1;reply=false}
      // A line waits for the one before it to be said (a recorded take can run past its cue).
      if(cue<script.length&&time>=script[cue][0]&&!reply&&(who===-1||cue===questionIndex)){
        const line=script[cue++],[,speaker,text]=line;
        if(line===question){
          asked=true;ui.querySelector('i').hidden=true;
        }
        if(line===refusal)island.mix.hit(centre);
        said[cue-1]=time;
        say(speaker,text,line===question?silenceAt-question[0]:Math.min(6.6,2.2+text.length*.051));
      }
      endsTick(b,prev);
      handLook+=((since(LINE.ask)>.9&&time<downAt()+.7&&time<70?1:0)-handLook)*Math.min(1,dt*2.4);
      if(time>=233.15)replyToMother(b,prev);
      // Watching her while she says it (the gesture, not the words) is kept: Lisuna thinks of it the next afternoon (the free interval, about 15:00).
      if(whisperAt>=0&&!story.belly16){
        const w=time-whisperAt;
        if(w>=.4&&w<=3.2&&Math.abs(v.pan)<.32)noticed+=dt;
        if(noticed>=.8)story.belly16=true;
      }
      let best=.965;focus=-1;
      const pitch=v.pitch+base(),cp=Math.cos(pitch),fx=-Math.sin(v.pan)*cp,fz=-Math.cos(v.pan)*cp,fy=Math.sin(pitch),low=.03-eyeUp;
      for(let i=0;i<6;i++){
        const food=i===4,empty=i===5,p=guest[i];
        if(food&&(taken===3||since(LINE.ask)>=0&&time<downAt()+1)||p&&time>=p.leave)continue;
        const dx=(food?my.dish.x:empty?kept.x:p.x)-v.lean*.08,dz=(food?my.dish.z:empty?kept.z:p.z)-HERS+.09,dy=food||empty?low:0;
        const dot=(dx*fx+dy*fy+dz*fz)/Math.hypot(dx,dy,dz);
        if(dot>best){focus=i;best=dot}
      }
      if(palms()&&(focus<0||!available(focus)))focus=4;   // it is in her open hand
      const which=choosing();
      if(choose.hidden!==!which)choose.hidden=!which;
      if(which){
        const l=(g?'LT · ':navigator.maxTouchPoints?'':'Q · ')+'Left hand',r=(g?'RT · ':navigator.maxTouchPoints?'':'E · ')+'Right hand';
        if(choose.children[0].textContent!==l)choose.children[0].textContent=l;
        if(choose.children[1].textContent!==r)choose.children[1].textContent=r;
      }
      const act=!which&&(pending||b[0]&&!prev[0]||b[3]&&!prev[3]||b[7]&&!prev[7]);pending=false;
      if(act&&available(picked)){
        if(S.haptics!==false&&g)rumble(.065,.14,52);
        if(picked===4){
          const palm=palms();
          EAT.palm=palm||EAT.palm;EAT.now=palm;EAT.what=palm?1:!cake.slice?2:!cake.ends[1]?1:0;EAT.t0=time-(palm?.55:0);
          taken++;story.birthdayBites=taken;
        }else{
          reply=true;answer=picked;
          if(picked===5){say(4,story.emptyBowl?'It’s gone cold.':'I put it where she likes it. She can see the path from here.',4.1);story.emptyBowl=true}
          else {say(picked,replies[picked][visits[picked]++%2],4.7);story.birthdayTalk=(story.birthdayTalk||0)|(1<<picked)}
        }
      }
      const can=available(focus);
      let label='';
      if(can)label=focus===4?palms()?'Y  ·  Eat one':'Y  ·  Eat':focus===5?'Y  ·  Look at the bowl nobody has touched':'Y  ·  Talk to '+names[focus];
      else if(reply&&answer===focus)label=answer===5?'Aulinai’s bowl':'Listening to '+names[answer];
      else if(time<188)label=focus===4?'Eating':'Look around · Right stick or drag';
      if(which)label='';
      button.hidden=!label;
      if(button.textContent!==label)button.textContent=label;
      button.disabled=!can;
      if(choice&&time-choiceAt>=4.5&&!reply)finishMeal();
    }
    function finishMeal(){
        memory.close();if(voice16)voice16.finish();
        finished=true;unhook();ui.remove();article.style.display='';
        island.observeScene(null);wrap.style.pointerEvents='';
        by.textContent=words.textContent='';done();
    }
    function resumeEdge(){
      taken=story.birthdayBites||0;cake.slice=taken>0?2:0;cake.ends[1]=taken>1?2:0;cake.ends[0]=taken>2?2:0;
      time=251;asked=true;choice=story.supperReply16||'silent';
      finishMeal();
    }
    voice16=HH.supperVoice16?.begin({get memory(){return memory.active},get memoryStarted(){return memory.started},guest,look:v})||null;
    return {step,resumeEdge,sit,behind:go=>island.behind(stage,.572,seat,centre,v,go),seat,look:v,eye:{up:eyeUp,pitch:basePitch},get quiet(){return silent},get remembering(){return memory.active},get time(){return time},background(h){stage(h,true)},key(e){
        if(['Enter','Space','KeyE'].includes(e.code))keyHold=true;
        if(!memory.active&&!e.repeat&&choosing()&&(e.code==='KeyQ'||e.code==='KeyE')){queuedHand=e.code==='KeyE'?1:0;return true}
        if(e.code==='KeyW'&&memory.active){if(!e.repeat)tapQueued=true;pushing=true;return true}
        if(e.code==='KeyS'&&memory.active){if(!e.repeat)letQueued=true;return true}
        if(!answers.hidden&&!e.repeat){
          if(e.code==='ArrowRight'||e.code==='KeyR')queued='sharp';
          else if(e.code==='Escape'||e.code==='KeyB')queued='silent';
          else if(['KeyE','Enter','Space'].includes(e.code))queued='kind';
          if(queued)return true;
        }
        if(!e.repeat&&['Enter','Space','KeyE'].includes(e.code)){pending=true;return true}return false},
      close(){unhook();memory.close();ui.remove();for(const sound of sounds)sound.audio.pause();if(voice16)voice16.stop()},
      trace(){return {time,focus,taken,choice,answering:!answers.hidden,ralena:story.ralena16,belly:!!story.belly16,whisperAt,cue,who,asked,silent,held,skipped:!!story.birthdaySkipped,pan:v.pan,pitch:v.pitch,base:base(),hands:{choosing:choosing(),opened:[...opened],palms:palms(),down:time-downAt()>1.4,ends:[...cake.ends],slice:cake.slice,eating:EAT.what,since:time-EAT.t0,meals:guest.map(q=>q.did.n)},finished,gaze:{...gaze},memory:memory.trace(),inside:memory.active,until,voice:voice16?voice16.trace():null}}};
  }
  return {start,script,clearing,body:{state:SUP16,apply:supperBody},eyes:{state:EYE16,gaze:gaze16,blink:blink16}};
})();
