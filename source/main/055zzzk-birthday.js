// The eighteenth supper. Staged at the Reed House on the campaign island.
// Dialogue follows the room clock. Looking at someone never freezes the room.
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
    ['Slide me a piece under the table. I’ll drop the whole thing.','Your mother and I used to do this to your grandmother.'],
    ['Try the bit underneath. That’s where the honey goes.','Keep your elbow there. I’m hiding the last piece from Ivo.']
  ];
  const standLegs=new Float32Array(4),cup={m:'cup',hand:'r',off:[0,-.035,0]};
  const seatLegs=[1.5,-1.5,1.45,-1.42],flame=[1,.43,.13],warm=[1,.54,.26];
  // The present cutting into Ralena's memory: the supper's own light, a long lens on her daughter's face. Built once.
  const NOW16={tod:.6,grade:'none',amb:1.24,lens16:.42};
  const ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
  C117_POSE.supper16=(a,d,k,t)=>{
    const rise=clamp(-k,0,1),item=clamp(k,0,1);
    a.P0[0]=.47+(d.legLen-.47)*rise;
    a.legs=seatLegs;
    if(rise>0){for(let j=0;j<4;j++)standLegs[j]=seatLegs[j]*(1-rise);a.legs=standLegs}
    a.T1[0]=-.09-.25*Math.sin(rise*Math.PI)-.11*Math.sin(item*Math.PI)+.015*Math.sin(t*2);
    a.H1[0]=-.09*item+.037*Math.sin(t*1.7);
    a.la=.66-.57*rise;a.lf=1.03-.84*rise;a.lz=-.22;
    a.ra=.84-.72*rise+.19*item;a.rf=.58+item*1.48-.39*rise;a.rz=.23-.18*item;
  };
  // Ralena at the table (22 Dec, Jessie: "improve animations for Ralena too"), the same body truths as her memory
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
    a.ra+=(.28-a.ra)*k;a.rf+=(1.64-a.rf)*k;a.rz+=(-.93-a.rz)*k;a.T1[0]-=.06*k;a.H1[0]-=.12*k;
  };
  C117_BUILD.table16=d=>{
    const light=[.43,.252,.125],dark=[.22,.104,.056],edge=[.62,.395,.17];
    for(let i=0;i<7;i++){
      const z=(i-3)*.14;
      mbBox(d,0,.572,z,1.71+.025*Math.sin(i*4),.062,.137,i%2?light:[.38,.21,.106],0,0,0,i+2);
      for(let j=0;j<4;j++)mbBox(d,.23*Math.sin(i+j*7),.604,z-.052+j*.031,.68+.19*Math.cos(j+i),.002,.003,dark,.009*Math.sin(i*j));
    }
    for(const x of [-.68,.68])for(const z of [-.35,.35]){
      mbCyl(d,[x*1.07,-.08,z*1.09],[x,.56,z],.055,.043,8,dark,true);
      for(let i=0;i<3;i++)mbCyl(d,[x,.46+i*.016,z],[x,.473+i*.016,z],.053,.053,9,edge,true);
    }
    for(let i=-8;i<=8;i++)mbBox(d,i*.034,.61,0,.033,.009,.947,i%4?[.55,.369,.213]:[.47,.16,.071]);
    for(let k=-4;k<=4;k++)mbBox(d,0,.615,k*.105,.58,.002,.013,dark);
  };
  C117_BUILD.cake16=d=>{
    mbEll(d,[0,.019,0],[.087,.024,.061],[.62,.34,.13],8);
    mbEll(d,[0,.029,0],[.073,.021,.054],[.85,.574,.27],8);
    for(let i=0;i<7;i++)mbEll(d,[.055*Math.sin(i*4),.047,.031*Math.cos(i*7)],[.009,.003,.006],[.33,.16,.058],4);
  };
  C117_BUILD.place16=d=>{
    mbCyl(d,[0,0,0],[0,.028,0],.117,.155,24,[.33,.15,.085],true);
    mbCyl(d,[0,.028,0],[0,.033,0],.155,.152,24,[.75,.46,.21],true);
    mbCyl(d,[0,.033,0],[0,.035,0],.138,.138,24,[.41,.19,.114],true);
  };
  const bite={m:'cake16',hand:'r',off:[0,-.02,0]};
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
  function start(island,wrap,story,done){
    const centre=clearing(island.site.start),{x,y,z}=centre;
    const memory=HH.ralenaMemory.create(island);
    // The shot owns translation. Keep its look offset separate from Lisuna's seat.
    const gaze={pan:0,pitch:0,idle:0,lean:0,headOnly:true};
    const guest=[
      {who:'Mira Vale',x:0,z:-.94,leave:Infinity},
      {who:'Asha Wren',x:-1.17,z:-.12,leave:186},
      {who:'Ivo Reed',x:1.2,z:.03,leave:119},
      {who:'Dara Wren',x:.89,z:-.88,leave:145}
    ];
    const v={pan:0,pitch:0,lean:0,idle:0,touchLean:0,seated:true};
    const fire={x:x-1.57,y:y+.31,z:z-.99},seat={x,y,z:z+1.04};
    const visits=[0,0,0,0],sounds=[];
    for(const file of ['fire','night-insects']){
      const audio=new Audio('audio/amb/'+file+'.mp3');audio.loop=true;
      sounds.push(island.mix.add(audio,fire,6,file==='fire'?.31:.105));audio.play().catch(()=>{});
    }
    let time=0,cue=0,until=0,saidAt=0,who=-1,focus=-1,lastAction=-9,taken=0,finished=false,reply=false,pending=false,answer=-1;
    let asked=false,silent=false;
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
    // Jessie, 20 Dec: hold Y for ten seconds to skip the supper to Ralena's memory, and again to skip the
    // memory. A tap of Y still talks or eats. Keyboard: hold E, Space or Enter. Touch: hold the corner chip.
    const SKIP=10,hint=ui.querySelector('b');
    let held=0,needUp=false,keyHold=false,touchHold=false,hintText='',hintP=-1;
    let pushing=false,finger=false,tapQueued=false,letQueued=false,whispered=false,choice='',choiceAt=0,queued='',whisperAt=-1,noticed=0;
    let voice16=null;   // the recorded voices (055zzzzy), set below once the table is laid
    const options=['kind','sharp','silent'];
    for(let i=0;i<3;i++)answers.children[i].onclick=()=>{queued=options[i]};
    button.onpointerdown=e=>{if(memory.active){finger=true;tapQueued=true;button.setPointerCapture(e.pointerId);e.stopPropagation()}};
    button.onpointerup=button.onpointercancel=button.onlostpointercapture=()=>{finger=false};
    choose.children[0].onpointerdown=e=>{if(memory.active){tapQueued=true;e.stopPropagation()}};
    choose.children[1].onpointerdown=e=>{if(memory.active){letQueued=true;e.stopPropagation()}};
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
    island.place(seat,centre);island.observeScene(v);
    const gz={want:0,ly:0},lisP={x:0,z:0},G16=[null,null,null,null],G16P=[{x:0,z:0},{x:0,z:0},{x:0,z:0},{x:0,z:0}];
    // the head follows the eyes at about 8 a second; walking guests keep their old drift
    function eyeLook(i,px,pz,a,speaking,off,dtE){
      if(off>0)return Math.sin(time*.62+i)*.25;
      lisP.x=x;lisP.z=seat.z;
      for(let j=0;j<4;j++){const q=guest[j];G16[j]=time-q.leave<0?(G16P[j].x=x+q.x,G16P[j].z=z+q.z,G16P[j]):null}
      gaze16(gz,i,time,a,px,pz,speaking,time-saidAt,until-time,G16,lisP,fire);
      EYE16.want[i]=gz.want;EYE16.look[i]+=(gz.want-EYE16.look[i])*Math.min(1,dtE*8);
      return EYE16.look[i];
    }
    function say(id,line,duration){
      // The caption holds for the recorded take when there is one (055zzzzy).
      const take=voice16?voice16.say(id,line,duration,time):0;
      who=id;until=time+Math.max(duration,take||0);saidAt=time;by.textContent=names[id];words.textContent=line;
    }
    function stage(h,background=false){
      if(memory.active&&!memory.present)return memory.frame(h);
      // Ralena's memory breaks (055zzzl): half a second of the present cuts in, the table seen from her seat,
      // her daughter's face across the fire. Lisuna learns nothing; only the player sees whose eyes these are.
      const present=memory.active;
      const flicker=S.reduce?1:1+.05*Math.sin(time*9)+.035*Math.sin(time*23);
      c117Put('table16',c117TRS(x,y,z,0));
      c117Put('fireBig',c117TRS(fire.x,y,fire.z,time*.18,0,0,.33*flicker),{add:true,tint:flame,a:.74});
      c117Light(fire.x,fire.y,fire.z,6,warm,1.85*flicker,true);
      aulin16(x-.46,y+.61,z-.09,.3,1,flicker,flame);   // a clay cup of fat (055zzzzz8); it was an iron and glass lantern
      c117Light(x-.46,y+1.01,z-.09,3.5,warm,1.18*flicker,true);
      // heads ease on the supper's own clock; blinks stay on the face's clock (performance.now, as 010 does)
      const nowS=performance.now()/1000,dtE=Math.min(.1,Math.max(0,time-EYE16.lastT)),speaking=time<until?who:-1;EYE16.last=nowS;EYE16.lastT=time;EYE16.frames++;
      if(speaking<0&&EYE16.turnEnd<0)EYE16.turnEnd=nowS;else if(speaking>=0)EYE16.turnEnd=-1;
      for(let i=0;i<guest.length;i++){
        const p=guest[i],off=time-p.leave,walk=clamp((off-1.2)/5,0,1);
        const px=x+p.x,pz=z+p.z,a=c117Yaw(x-px,seat.z-pz);
        c117Put('stool',c117TRS(px,y,pz,a,0,0,.9));
        if(off>6.2||present&&i===0)continue;
        const away=i===1?-1:1,dx=away*walk*3.5,dz=-walk*4;
        const angry=i===0&&time>=refusal[0];
        const remembering=i===0&&asked&&!angry;
        const talking=who===i&&time<until,drink=!remembering&&!angry&&!talking&&off<0?Math.max(0,Math.sin(Math.min(Math.PI,((time+i*5.3)%17)*1.18))):0;
        const c=c117Cast(p.who,px+dx,walk?c117Gy(px+dx,pz+dz):y,pz+dz,a+(c117Yaw(away*3.5,-4)-a)*ease(off-.52),walk?null:'supper16',
          {talk:talking,k:off>0?-ease(off/1.2):drink,look:eyeLook(i,px,pz,a,speaking,off,dtE),spd:walk?1.1:0,anim:time*7,mvf:walk?.64:0});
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
          c117Put('cup',c117TRS(x-.205,y+.628,z-.28,.18));
        }else if(off<0)c.held=cup;
        // Their mouth follows their own recorded voice (055zzzzy, HH.ralenaMemory.mouth).
        if(voice16&&off<0){
          const j=voice16.jaw(i),g=EYE16.eyes[i];
          if(j>=0){if(!c.face)c.face=g;c.face.jaw=j}else if(g.jaw)g.jaw=0;
        }
      }
      for(let i=0;i<4;i++){
        const px=x+(i===1?-.67:i===2?.67:0),pz=z+(i===0?-.29:i===3?.31:0);
        c117Put('place16',c117TRS(px,y+.62,pz,0));
        if(i!==3)c117Put('cake16',c117TRS(px,y+.656,pz,i));
      }
      // Her place stays set after the guests leave.
      c117Put('bowl16',c117TRS(x+.53,y+.611,z-.29,0,0,0,.88));
      for(let j=taken;j<3;j++)c117Put('cake16',c117TRS(x+(j-1)*.066,y+.661+(2-j)*.024,z+.31,j,0,0,.76));
      const u=time-lastAction,lift=u<1.85?ease(u/.8)*(1-ease((u-1.12)/.73)):0;
      if(background)return;
      const lisuna=c117Cast('Lisuna',x,y,seat.z,0,'supper16',{eyes16:!present,k:lift,held:u<1.02?bite:null,look:present?.03:undefined});
      if(present){
        HH.encounterTakes.face(lisuna,'sad',time,.5,0);
        const g0=guest[0];
        h.camera(x+g0.x,y+1.1,z+g0.z+.14,{x,y:y+1.02,z:seat.z});
        NOW16.tod=.572+.078*ease(time/240);
        return NOW16;
      }
      const ey=y+1.068+(S.reduce?0:.004*Math.sin(time*2.3))-.038*lift;
      const pan=finished?v.pan:0,pitch=(finished?v.pitch:0)-.069;
      h.camera(x+v.lean*.08,ey,seat.z-.09,{x:x+v.lean*.08-Math.sin(pan),y:ey+Math.tan(pitch),z:seat.z-.09-Math.cos(pan)});
      return .572+.078*ease(time/240);
    }
    island.setStage(stage,.572,true);
    function available(i){
      if(i<0||asked)return false;
      if(i===4)return taken<3&&time-lastAction>=1.85;
      return time<188&&(!guest[i]||time<guest[i].leave)&&(!reply||answer!==i);
    }
    function backAtTable(){
      story.ralena16=memory.result;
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
        say(speaker,text,line===question?silenceAt-question[0]:Math.min(6.6,2.2+text.length*.051));
      }
      if(time>=233.15)replyToMother(b,prev);
      // Watching her while she says it (the gesture, not the words) is kept: Lisuna thinks of it the next afternoon (the free interval, about 15:00).
      if(whisperAt>=0&&!story.belly16){
        const w=time-whisperAt;
        if(w>=.4&&w<=3.2&&Math.abs(v.pan)<.32)noticed+=dt;
        if(noticed>=.8)story.belly16=true;
      }
      let best=.965;focus=-1;
      const pitch=v.pitch-.069,cp=Math.cos(pitch),fx=-Math.sin(v.pan)*cp,fz=-Math.cos(v.pan)*cp,fy=Math.sin(pitch);
      for(let i=0;i<6;i++){
        const food=i===4,empty=i===5,p=guest[i];
        if(food&&taken===3||p&&time>=p.leave)continue;
        const dx=(food?0:empty?.53:p.x)-v.lean*.08,dz=(food?.31:empty?-.29:p.z)-.95,dy=food?-.36:empty?-.35:-.04;
        const dot=(dx*fx+dy*fy+dz*fz)/Math.hypot(dx,dy,dz);
        if(dot>best){focus=i;best=dot}
      }
      const act=pending||b[0]&&!prev[0]||b[3]&&!prev[3]||b[7]&&!prev[7];pending=false;
      if(act&&available(picked)){
        if(S.haptics!==false&&g)rumble(.065,.14,52);
        if(picked===4){
          taken++;lastAction=time;story.birthdayBites=taken;
          noiseHit(.08,.085,820,'bandpass');
        }else{
          reply=true;answer=picked;
          if(picked===5){say(4,story.emptyBowl?'It’s gone cold.':'I put it where she likes it. She can see the path from here.',4.1);story.emptyBowl=true}
          else {say(picked,replies[picked][visits[picked]++%2],4.7);story.birthdayTalk=(story.birthdayTalk||0)|(1<<picked)}
        }
      }
      const can=available(focus);
      let label='';
      if(can)label=focus===4?'Y  ·  Eat':focus===5?'Y  ·  Look at the empty bowl':'Y  ·  Talk to '+names[focus];
      else if(reply&&answer===focus)label=answer===5?'Aulinai’s bowl':'Listening to '+names[answer];
      else if(time<188)label=focus===4?'Eating':'Look around · Right stick or drag';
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
      taken=story.birthdayBites||0;
      time=251;asked=true;choice=story.supperReply16||'silent';
      finishMeal();
    }
    voice16=HH.supperVoice16?.begin({get memory(){return memory.active},get memoryStarted(){return memory.started},guest,look:v})||null;
    return {step,resumeEdge,seat,look:v,get quiet(){return silent},get remembering(){return memory.active},background(h){stage(h,true)},key(e){
        if(['Enter','Space','KeyE'].includes(e.code))keyHold=true;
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
      trace(){return {time,focus,taken,choice,answering:!answers.hidden,ralena:story.ralena16,belly:!!story.belly16,whisperAt,cue,who,asked,silent,held,skipped:!!story.birthdaySkipped,pan:v.pan,pitch:v.pitch,finished,gaze:{...gaze},memory:memory.trace(),inside:memory.active,until,voice:voice16?voice16.trace():null}}};
  }
  return {start,script,clearing,body:{state:SUP16,apply:supperBody},eyes:{state:EYE16,gaze:gaze16,blink:blink16}};
})();
