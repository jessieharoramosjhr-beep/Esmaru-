// The Sisters | performance on the live island, see docs/THE-SISTERS.md.
// Sister bodies belong to the saved cast. Poses are rig layers over the shared walk.
HH.woodStage=(()=>{
  const brace=[.32,-.69,.42,-.87],grip={source:'2531',slot:0,u:0};
  const cup={m:'cup',hand:'r',off:[-.038,-.075,-.008],s:.62,upright:true,grip:.045}/* inside her fingers, the way up it holds water (it sat on her wrist like a cuff) */,blade={m:'steel16',hand:'r',rot:[1.48,0,0]};
  const unit=x=>clamp(x,0,1),ease=x=>unit(x)**2*(3-2*unit(x));
  const angle=x=>Math.atan2(Math.sin(x),Math.cos(x));
  Object.assign(C117_POSE,{
    sickWood(a,d,k,t){
      a.P0[0]=d.legLen*.90;a.legs=brace;
      a.T1[0]=-.34-.32*k+.04*Math.sin(t*5);a.H1[0]=-.24-.21*k;a.H1[1]=.32;
      a.la=-.52;a.lz=-.34;a.lf=.24;a.ra=.44;a.rf=1.65;a.rz=.16;
    },
    drinkWood(a,d,k,t){
      a.P0[0]=d.legLen*.90;a.legs=brace;a.H1[0]=.14*k;a.T1[0]=-.07;
      a.ra=.59+.27*k;a.rf=1.1+.91*k;a.rz=.08+.025*Math.sin(t*10);a.lf=.44;
    },
    crownWood(a,d,k,t){
      a.T1[0]=.04*k;a.H1[0]=.33*k;a.H1[1]=.16;
      a.ra=.27+1.86*k;a.rf=.54-.24*k;a.rz=.18+Math.sin(t*2)*.12*k;
      a.la=.16;a.lf=.76;a.lz=-.18;
    },
    stumbleWood(a,d,k){
      a.P0[0]=d.legLen*(1-.07*k);a.legs=brace;a.T1[0]=-.07-.15*k;a.H1[0]=.12;
      a.la=.23+.47*k;a.lf=1.1;a.lz=-.21;a.ra=.18;a.rf=.62;a.rz=.32;
    },
    reachWood(a,d,k){
      a.ra=.2+.89*k;a.rf=.68+.11*k;a.rz=.14;a.T1[0]=-.22*k;
      a.la=-.13;a.lz=-.26;a.lf=.24;
    },
    fendWood(a,d,k){
      a.ra=.55+k*1.23;a.rf=.92-.68*k;a.rz=.87-k*.79;
      a.T1[1]=.48-.8*k;a.T1[0]=-.26*k;a.la=.14;a.lz=-.49;a.lf=.49;
    },
    muteWood(a,d,k,t){
      a.T1[0]=-.12+.025*Math.sin(t*4);a.H1[0]=-.31+.21*k;
      a.la=.17;a.lf=1.26;a.lz=-.09;a.ra=.25;a.rf=.97;a.rz=.12;
    },
    sleeveWood(a,d,k,t){
      a.H1[0]=-.14;a.la=.21+.86*k;a.lz=-.39+.02*Math.sin(t*13);a.lf=.64;
      a.ra=.14;a.rf=.82;a.rz=.13;
    }
  });
  // Scope the lens to the authored views. Never edit the player's FOV.
  let lensWeight=0,fov=0;
  const base=camFovY;
  camFovY=function(asp){
    const live=base.apply(this,arguments);
    return live+((fov+(asp<1?14:0))*Math.PI/180-live)*lensWeight;
  };
  function mix(island){
    const effects=new Map(),tracks=new Map();
    let wanted='',length=0,level=0,current='',paused=false;
    function effect(key,q,volume=.45,range=9){
      if(!S.volume||document.hidden)return;
      let v=effects.get(key);
      if(!v){
        v=island.mix.add(new Audio('audio/sfx/'+key+'.mp3'),q,range,volume);
        effects.set(key,v);
      }
      v.q=q;v.vol=volume;v.range=range;
      v.audio.currentTime=0;v.audio.play().catch(()=>{});
    }
    function music(key='',seconds=0,volume=.23){
      wanted=key;length=seconds;level=volume;
    }
    function mute(){
      for(const v of effects.values())v.audio.pause();
      for(const a of tracks.values())a.pause();
    }
    function visibility(){
      paused=document.hidden;
      if(paused)mute();
      else if(current&&S.music)tracks.get(current).play().catch(()=>{});
    }
    document.addEventListener('visibilitychange',visibility);
    function tick(dt,speech){
      if(paused)return;
      if(length>0&&(length-=dt)<=0)wanted='';
      const next=S.music&&S.volume?wanted:'';
      if(current){
        const a=tracks.get(current);
        const target=current===next?level*S.volume*(speech?.47:1):0;
        a.volume+=clamp(target-a.volume,-dt*.92,dt*.55);
        if(!target&&a.volume<.002){a.pause();current=''}
      }
      if(!current&&next){
        let a=tracks.get(next);
        if(!a){
          a=new Audio('audio/music/'+(next==='danger'?'polished2/score-danger':'sisters/sisters'+next)+'.m4a');
          tracks.set(next,a);
        }
        current=next;a.volume=0;a.currentTime=0;a.play().catch(()=>{});
      }
    }
    function close(){
      document.removeEventListener('visibilitychange',visibility);mute();
      for(const v of effects.values())island.mix.remove(v);
    }
    return {effect,music,tick,close,get score(){return current}};
  }
  // Keep just the current take and its successor. On a branch replace the
  // prediction before playing. The clock keeps running if a file is unavailable.
  function voices(island,script,H,T,G){
    let live=null,next=null,closed=false,resume=false;
    const actors={Hesa:H,Tavi:T,Man:G,Lisuna:P},samples=new Uint8Array(512);
    function load(i){
      if(!script[i])return null;
      const [cue,speaker]=script[i],who=speaker==='Man'?'gil':speaker.toLowerCase();
      const audio=new Audio('audio/voice/'+who+'/'+who+'_paper_'+cue.toLowerCase().replace('.','_')+'.mp3');
      audio.preload='auto';
      return {audio,i,q:actors[speaker]};
    }
    function dispose(take){
      take.audio.pause();
      take.meter?.disconnect();
      island.mix.remove(take.channel);
    }
    function stop(){
      resume=false;
      if(!live)return;
      const take=live,gain=take.channel.gain?.gain;
      live=null;
      if(!closed&&gain&&!take.audio.paused&&!take.audio.ended){
        take.channel.vol=0;
        gain.setTargetAtTime(0,AC.currentTime,.012);
        setTimeout(()=>dispose(take),65);
      }else dispose(take);
    }
    function visibility(){
      if(!live)return;
      if(document.hidden){resume=!live.audio.paused;live.audio.pause()}
      else if(resume){resume=false;live.audio.play().catch(()=>{})}
    }
    document.addEventListener('visibilitychange',visibility);
    function warm(){if(!next&&S.volume&&!closed)next=load(0)}
    function play(i){
      stop();
      if(closed||i<0||!S.volume)return;
      live=next?.i===i?next:load(i);
      next=null;
      const v=live.channel=island.mix.add(live.audio,live.q,i===29?32:15,1);
      v.speech=true;
      v.center=i===60;
      if(v.src&&AC.createAnalyser){
        live.meter=AC.createAnalyser();live.meter.fftSize=samples.length;
        v.src.connect(live.meter);
      }
      live.audio.play().catch(()=>{});
      next=load(i+1);
    }
    function speaking(){
      if(!live?.meter||live.audio.error||live.audio.paused&&!live.audio.ended)return true;
      if(live.audio.ended)return false;
      live.meter.getByteTimeDomainData(samples);
      let sum=0;
      for(let j=0;j<samples.length;j++)sum+=(samples[j]-128)**2;
      return sum>samples.length*3;
    }
    function close(){
      closed=true;stop();next=null;
      document.removeEventListener('visibilitychange',visibility);
    }
    return {warm,play,close,speaking,get time(){return live?.audio.currentTime}};
  }
  function stage(ctx,w,H,T,G,R,script){
    const free=w.version==='freed';
    // Reuse the existing camera solves, remap only the matching beats.
    const angles={6:6,7:7,10:10,12:12,15:15,18:7,19:10,21:7,22:17,23:18,24:17,28:18,61:40};
    const voice=free?voices(ctx.island,script,H,T,G):null;
    const sound=mix(ctx.island),ui=document.createElement('div');
    const root=ctx.el('nav').closest('#lisunaNight').parentElement;
    ui.id='wood16';
    ui.innerHTML='<style>#wood16{position:absolute;inset:0;pointer-events:none;color:#fff3df;text-shadow:0 1px 4px #000;font:clamp(15px,2.1vw,22px)/1.32 Georgia,serif}#wood16 output{display:block;text-align:center;position:absolute;bottom:7%;left:6%;right:6%;padding:9px 5%;background:linear-gradient(90deg,transparent,#100e0de6 16%,#100e0de6 84%,transparent)}#wood16 small{display:block;color:#ffda9d;font:600 10px/1.65 system-ui;text-transform:uppercase;letter-spacing:.16em}#wood16 span{display:block;color:#eddfc8;font-size:.85em}#wood16 nav{position:absolute;right:3%;top:8%;display:flex;gap:6px}#wood16 button{background:#19140fda;color:#fff0ce;border:1px solid #ffe5ad78;font:600 14px system-ui;padding:9px;touch-action:none;pointer-events:auto}#wood16 [hidden]{display:none}</style><output aria-live="polite" hidden><small></small><div></div><span></span></output><nav><button hidden></button><button hidden>Crouch</button></nav>';
    root.append(ui);
    const sub=ui.querySelector('output'),name=sub.firstChild,words=name.nextSibling,gloss=sub.lastChild;
    const [button,low]=ui.querySelectorAll('button');
    let action=null,shot=null,cut=false,pan=0,tilt=0;
    let warmed=false;
    function warm(){
      if(warmed)return;
      warmed=true;voice?.warm();
      // Wait for the clearing to be near before asking for the cast.
      // Keep the saved people and release the meshes through the usual cache.
      if(typeof PEOPLE16==='undefined'||!PEOPLE16.on||S.people16===false)return;
      for(const who of ['hesa','tavi']){
        PEOPLE16.get(who);
        if(STRAND16.on())STRAND16.set(who);
        WEAR16.take(who+'-day',who,15);
      }
    }
    const api={warm,get voice(){return voice?.time},touchY:false,touchRT:false,get shot(){return shot?.id},get score(){return sound.score}};
    button.onpointerdown=e=>{
      e.stopPropagation();button.setPointerCapture(e.pointerId);
      if(action?.includes('RT'))api.touchRT=true;else api.touchY=true;
    };
    button.onlostpointercapture=()=>{api.touchRT=false};
    low.onpointerdown=e=>{e.stopPropagation();crouch111(!CB.crouch)};
    function prompt(text){
      if(text===action)return;
      action=text;button.textContent=text||'';button.hidden=!text;
    }
    function clue(text){
      name.textContent='Lisuna';words.textContent=text;gloss.textContent='';sub.hidden=false;
    }
    function cue(i){
      shot=null;cut=false;lensWeight=0;sub.hidden=true;
      if(i>=0)warm();
      voice?.play(i);
      const row=script[i];
      if(row){
        name.textContent=free&&i===60?'Lisuna':row[1]+(row[2]?' · Castilian':' · Keilan');
        const spoken=row[2]||row[5];
        words.textContent=spoken||row[3];gloss.textContent=S.captions===false?'':spoken?row[3]:'';
        sub.hidden=false;
      }
      if(i===1)sound.effect('water-hand',H,.51,14);
      if(i===7)sound.music('Hesa',17.8);
      if(i===12)sound.music('Tavi',6.4,.19);
      if(free){
        if(i===23)sound.effect('swish',H,.22);
        if(i===21||i===29||i===54||i===56)sound.music();
        if(i===61)sound.music('danger',10,.26);
        return;
      }
      if(i===0)HH.lisunaVoice?.warm(["hurt_minor"]);
      if(i===18)sound.effect('swish',H,.35);
      if(i===26||i===36||i===37)sound.music();
      if(i===40)sound.music('danger',10,.26);
      if(i===42)sound.effect('swish',G,.22);
    }
    function tick(dt,i,t,len,phase){
      low.hidden=!navigator.maxTouchPoints||phase==='CONFRONT';
      if(i>=0){
        const a=(free?script[i][1]==='Man':i===26||script[i][1]==='Crewman')?G:script[i][1]==='Lisuna'?P:script[i][1]==='Hesa'?H:T;
        sub.hidden=Math.hypot(a.x-P.x,a.z-P.z)>(i===(free?29:26)?33:24)||
          t>len-(free?(i===21?3:i===31?1.9:i===28?.8:i===50?2:.27):(i===32?2.25:i===28?1.9:.27));
      }
      sound.tick(dt,!sub.hidden);
    }
    // Hold an axis, use the active lens as the entry and exit, and cache the
    // spatial solve. Moving away cancels the shot without steering Lisuna.
    function solve(i){
      const grab=i===18,reverse=i===10||i===25,wide=i===6||i===12||grab;
      const q=reverse?P:i===17?T:i===40?G:H;
      const yaw=q===G?c117Yaw(P.x-G.x,P.z-G.z):c117Yaw(P.x-H.x,P.z-H.z);
      const pair=free&&grab;
      const mx=pair?(H.x+P.x)*.5:wide?(H.x+T.x+P.x)/3:q.x,mz=pair?(H.z+P.z)*.5:wide?(H.z+T.z+P.z)/3:q.z;
      const height=pair?(H.y+P.y)*.5+.81:q.y+(wide?(i===12?1.76:1.02):q===T?1.20:free&&q===H?1.10:1.35);
      // Test the sightline to her face separately from the framing point
      // below it. A fern at chest height need not cancel the close-up.
      const sight=free&&!wide&&q===H?q.y+1.35:height;
      const ranges=pair?[2.38,2.18,1.95]:q===G?[1.38,1.75,2.1]:q===T?[1.8,2.35,3.1]:[wide?(grab?2.38:3.45):1.54];
      const axis=pair?Math.PI/2:reverse?Math.PI-.64:wide?1.23:q===T?.12:.46;
      const turns=pair?[0,Math.PI,.28,-.28,2.86,3.42,.54,-.54,2.6,3.68]:[0,.28,-.28,.54,-.42,.82,-.76,1.18,-1.14];
      for(const range of ranges)for(const turn of turns){
        const a=yaw+axis+turn,x=mx-Math.sin(a)*range,z=mz-Math.cos(a)*range,y=pair?Math.max(H.y,P.y)+1.14:q.y+(grab?1.29:1.47);
        // A close actor can be inside a plant's visual envelope. Check
        // the near corridor and the voxel line all the way to her face.
        const f=q===T?.55:pair?.74:1;
        if(c117Gy(x,z)>y-.4||lisunaLensRoom(x,y,z)<.15||lisunaTrunkBetween(x,z,x+(mx-x)*.84,z+(mz-z)*.84)
            ||!lawLOS(x,y,z,mx,sight,mz)||lisunaGrowthBetween(x,y,z,x+(mx-x)*f,y+(sight-y)*f,z+(mz-z)*f))continue;
        if(!reverse&&!wide&&Math.hypot(x-P.x,z-P.z)<.52)continue;
        if(q===G){
          const occludes=a=>{
            const u=unit(((a.x-mx)*(x-mx)+(a.z-mz)*(z-mz))/(range*range));
            return Math.hypot(mx+(x-mx)*u-a.x,mz+(z-mz)*u-a.z)<.46;
          };
          if(occludes(H)||occludes(T)||occludes(R))continue;
        }
        if(q===T){
          const k=unit(((H.x-mx)*(x-mx)+(H.z-mz)*(z-mz))/(range*range));
          if(Math.hypot(mx+(x-mx)*k-H.x,mz+(z-mz)*k-H.z)<.4)continue;
        }
        return {id:i,x,y,z,yaw:c117Yaw(mx-x,mz-z),pitch:Math.atan2(height-y,range),px:P.x,pz:P.z};
      }
    }
    function direct(h,player,i,t,len){
      lensWeight=0;
      if(S.reduce||CB.crouch||!player||!player.eyes16||(i!==40&&Math.hypot(H.x-P.x,H.z-P.z)>4.4))return;
      if(i!==6&&i!==7&&i!==10&&i!==12&&i!==15&&i!==17&&i!==18&&i!==25&&i!==40)return;
      if(!cut){cut=true;shot=solve(i);pan=P.yaw;tilt=P.pitch}
      if(!shot){
        // If the slope leaves no safe side angle, follow Hesa from
        // Lisuna's eyes. Preserve her controls and the normal field of view.
        if(i===18||free&&(i===7||i===15)){
          const l=h.lens,d=Math.hypot(H.x-l.x,H.z-l.z);
          const aim=Math.atan2(H.y+(free&&i===18?.95:1.10)-l.y,d);
          l.pitch+=(aim-tilt)*ease(Math.min(t,len-t)/.35);
        }
        return;
      }
      if(Math.hypot(P.x-shot.px,P.z-shot.pz)>.5)return;
      const a=shot,l=h.lens,u=ease(Math.min(t,len-t)/.35);
      const x=l.x+(a.x-l.x)*u,y=l.y+(a.y-l.y)*u,z=l.z+(a.z-l.z)*u;
      if(u<1&&(coll(x,y,z,.09,.11)||lisunaLensRoom(x,y,z)<0))return;
      l.x=x;l.y=y;l.z=z;l.yaw+=angle(a.yaw-l.yaw+clamp(angle(P.yaw-pan),-.37,.37))*u;
      l.pitch+=(a.pitch-l.pitch+clamp(P.pitch-tilt,-.23,.23))*u;
      fov=i===6||i===12?44:i===18?(free?43:41):31;lensWeight=u;
      if(Math.hypot(x-P.x,z-P.z)>.55)player.eyes16=false;
    }
    function draw(h,phase,i,age,t,len,grab,attack){
      let player;
      for(const a of C117.cast)if(a.who==='Lisuna'){player=a;break}
      direct(h,player,free?angles[i]:i,t,len);
      const talking=free&&!voice.speaking()?null:script[i]?.[1],rise=phase==='HAND_TAKEN'||phase==='WARNING'||phase==='NAMES'||phase==='GRAB_REACTION'||w.crewArrived;
      const sick=phase==='DORMANT'||phase==='AMBIENT',walking=phase==='FLEE'||phase==='ESCORT'||phase==='FOLLOWING'||phase==='CONFRONT'||phase==='DISCOVERED'||phase==='SPOTTED';
      const sway=Math.sin(unit(t/Math.max(.01,len))*Math.PI);
      H.pose=H.mvf?null:grab&&!free?'stumbleWood':w.crewArrived&&(!free||i>=50)?'muteWood':i>=12&&i<=15?'crownWood':'watch';
      H.k=grab&&!free?Math.sin(unit(age/2.2)*Math.PI):i===32?sway:i===12?ease(t):i===13||i===14?1:i===15?1-ease(t):0;
      T.pose=free&&!walking&&phase!=='NAMES'&&!w.crewArrived&&i>=18?'sickWood':walking?'sleeveWood':grab?'fendWood':rise?'sleeveWood':sick?'sickWood':'drinkWood';
      T.k=walking||rise?grab?ease((age-1.14)/.33)*ease((1.76-age)/.28):1:sick?(i===3?sway:.2):i===17?0:.72+.18*sway;
      H.held=sick?cup:null;T.held=!sick&&!rise&&!walking?cup:null;
      if(free&&i>=18){
        T.held=null;
        // Tavi feels the letter through the seam. In front of Gil she
        // checks the same gesture before giving the hiding place away.
        if(i===18||i===39){
          const k=i===18?ease((t-.65)/.8)*ease((len-t)/.55):.48*ease(t/.52)*ease((1.32-t)/.52);
          const s=Math.sin(T.yaw),c=Math.cos(T.yaw);
          HH.reach16.hand(T.dna,1,T.x+.16*c-.22*s,T.y+.53,T.z-.16*s-.22*c,k);
          HH.reach16.fingers(T.dna,1,'half','open',k);
        }
      }
      if(player){
        player.talk=!(free&&i===60)&&talking==='Lisuna'&&!sub.hidden;
        if(phase==='CONFRONT'&&i===(free?64:42)){
          player.pose=attack?'fendWood':'reachWood';
          player.k=attack?sway:.34;
        }
        if(free&&grab){
          // One shared target. Hesa opens her hand first, then Lisuna.
          const release=i===28?ease((t-len+1.4)/.5):0;
          const offer=ease(age/.42)*(1-(i===28?ease((t-len+1)/.65):0));
          const take=ease((age-.3)/.85)*(1-release);
          const x=(P.x+H.x)*.5,y=(P.y+H.y)*.5+1.02,z=(P.z+H.z)*.5;
          const reach=HH.reach16;
          reach.hand(player.dna,1,x,y,z,offer);
          reach.hand(H.dna,0,x,y+.032,z,take);
          reach.fingers(player.dna,1,'open','clasp',take);
          reach.fingers(H.dna,0,'open','clasp',take);
        }else if(grab){grip.u=unit(age/1.55);player.grip16=grip;player.pose=age<1.48?'reachWood':'stagger16';player.k=age<1.48?ease(age/.4):ease((2.19-age)/.7)}
      }
      H.talk=talking==='Hesa'&&!sub.hidden;T.talk=talking==='Tavi'&&!sub.hidden;
      // Captured fear tightens Hesa's expression before she goes quiet.
      // Leave jaw and lips to the speaking rig on voiced beats.
      HH.encounterTakes.face(H,rise?'scared':i===5?'mad':'sad',age,rise?.86:.43,0);
      HH.encounterTakes.face(T,(!free&&grab)||i===17?'mad':sick?'sad':'scared',age+.79,sick?.72:.63,0);
      if(player&&!player.eyes16)HH.encounterTakes.face(player,i===25?'sad':'mad',age,.38,0);
      C117.hid.push(H.e,T.e);C117.cast.push(H,T);
      if(phase==='HAND_TAKEN'||phase==='WARNING'||phase==='NAMES'||phase==='GRAB_REACTION'||w.crewArrived){
        G.talk=!sub.hidden&&(talking==='Crewman'||talking==='Man');
        G.pose=G.mvf?null:phase==='CONFRONT'?'reachWood':'watch';G.k=i===(free?64:42)?ease(t/.68):attack?.55:.18;
        G.held=phase==='CONFRONT'?blade:null;
        if(free&&(phase==='DISCOVERED'||phase==='FLEE'))return;
        c117Cast('Gil',G.x,G.y,G.z,G.yaw,G.pose,G);
        c117Cast('Diego',R.x,R.y,R.z,R.yaw,R.mvf?null:'watch',R);
      }
    }
    function close(){voice?.close();sound.close();HH.lisunaVoice?.stop();ui.remove();lensWeight=0}
    return Object.assign(api,{draw,close,cue,tick,prompt,clue,
      foot:a=>sound.effect('step-leaves',a,.28,10),
      warn(){sound.music();sound.effect('step-grass-run',G,.67,21);clue('[ A man calls from the trail. ]')},
      smack(){sound.effect('fist-light',T,.38);HH.lisunaVoice?.cue('hurt_minor',true)},blade:()=>sound.effect('blade',G,.38),
      follow:()=>sound.music('Withheld',32,.11),answer:()=>sound.music('Tavi',4.1,.17)});
  }
  return stage;
})();
