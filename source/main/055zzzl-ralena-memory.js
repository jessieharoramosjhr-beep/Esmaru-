// Ralena's private recollection. No campaign entities are spawned, killed or aged.
// Cue offsets in seconds, measured from the head of each unmodified recording.
// English captions are performance translations, not new Keilan dictionary entries.
HH.ralenaMemory=(()=>{
  const clips=[
    ['01-ralena-witnessing',12.51,'Ralena',[[.2,'Avela?'],[2.15,'No. No…'],[4.92,'Avela!'],[6.94,'No!'],[8.33,'Avela! Avela!']]],
    ['02-ralena-running',10.37,'Ralena',[[.51,'Avela!'],[2.03,'Run! Run!'],[4.08,'Don’t die. Don’t die!'],[6.64,'Please… please!'],[8.73,'Avela!']]],
    ['03-sister-warning',7.63,'Her sister',[[.08,'Ralena! The Pale!'],[2.44,'Ralena, come back! Come back!'],[4.87,'They’ll kill you. Please, Ralena!']]],
    ['04-ralena-restrained',16.35,'Ralena',[[.13,'Let me go!'],[3.64,'No!'],[5.13,'Let me go!'],[7.66,'He’s right there! Right there!'],[10.17,'Please! Please!'],[12.34,'I can still reach him!'],[14.31,'Let me go!']]],
    ['05-sisters-husband-pulling-away',10.45,'Her sister’s husband',[[.1,'[straining]'],[2.09,'Ralena! No!'],[4.64,'We have to go! Now!'],[7.68,'The Pale! We have to go!']]],
    ['06-sister-holding-on',11.81,'Her sister',[[.62,'Ralena, please.'],[3,'I’ve got you.'],[5.3,'No, no…'],[6.95,'Run, Ralena.'],[9.45,'Please. Come with me.']]],
    ['07-ralena-final-glimpse',12.93,'Ralena',[[.08,'Avela… Avela!'],[3.26,'Please. Don’t die.'],[5.48,'No, no, no, no…'],[8.87,'Avela…'],[10.07,'Please.'],[11.49,'[sobbing]']]]
  ];
  const {sin,cos,PI,hypot,abs}=Math;
  const smooth=u=>{u=clamp(u,0,1);return u*u*(3-2*u)};
  const ramp=(v,l,h)=>smooth((v-l)/(h-l));
  const steel={m:'steel16',hand:'r',rot:[1.48,0,0]};
  const recoil=[.25,-.55,.36,-.49],knees=[.43,-2.07,1.32,-1.79],kick=new Float32Array(4);
  const amber=[1,.63,.34],sky=[.53,.71,1];
  // Only one recollection is on stage. Pose callbacks run after the cast is submitted.
  const gesture={force:0,rest:0,tap:0};
  function cradle(A,k){
    A.ra+=(.28-A.ra)*k;A.rf+=(1.64-A.rf)*k;A.rz+=(-.93-A.rz)*k;
    A.T1[0]-=.09*k;A.H1[0]-=.21*k;
  }
  Object.assign(C117_POSE,{
    expecting16(A,D,t){
      A.ra=.1;A.rf=.3;A.rz=.2;A.la=.15;A.lf=.42;A.lz=-.14;
      A.H1[1]=.12*sin(t);cradle(A,.72+.28*ramp(t,2,5));
    },
    laugh16(A,D,t){
      const breath=sin(t*14)*ramp(t,1,2)*(1-ramp(t,4,5));
      A.T1[0]=-.07+.04*breath;A.H1[0]=.08+.09*breath;
      A.la=.36;A.lf=.94;A.lz=.12;A.ra=.21;A.rf=.42;A.rz=.14;
    },
    witness16(A,D,t){
      const k=ramp(t,3,5.6),j=ramp(t,9,12);
      A.T1[0]=-.03-.21*k+.055*sin(4*t)*k;A.H1[0]=.08-.17*j;
      A.ra=.14+.83*k;A.rf=.3+1.94*k-.82*j;A.rz=.11-.27*k;
      A.la=.22+.98*j;A.lf=.38+.3*k;A.lz=-.25;
    },
    seize16(A,D,t){
      const slice=ramp(t,3.72,4.27),out=ramp(t,4.25,5.34);
      A.la=1.39-.92*out;A.lf=1.52-1.19*out;A.lz=.35;
      A.ra=1.59-.92*out;A.rf=1.72-.92*slice;A.rz=-.91+slice*1.59;
      A.T1[1]=-.49+.97*slice;A.T1[0]=-.17;A.H1[0]=-.21;A.legs=recoil;
    },
    loss16(A,D,t){
      const j=ramp(t,3.84,4.18),k=ramp(t,4.49,5.95),fall=ramp(t,6,7.96);
      A.P0[0]=D.legLen*(1-k)+.36*k-.22*fall;A.P0[1]=-1.53*fall;
      A.H1[0]=.22*j-.52*k+.3*fall;A.T1[0]=-.31*k*(1-fall);
      A.la=.31+.57*j-.49*fall;A.lf=.24+1.89*j-1.73*fall;A.lz=.14;
      A.ra=.21+.37*j-.52*fall;A.rf=.54-.42*fall;A.rz=.14+.37*fall;
      if(k>.3)A.legs=knees;
      if(fall>.98)C117_POSE.lie(A,D);
    },
    wrench16(A,D,t){
      // The reach, leg extension and recoil come in separate waves of effort.
      const k=ramp(t,26.3,29.7),effort=k*gesture.force*(1-ramp(t,69,73)),p=t*6.73+sin(t*2.8);
      const left=Math.max(0,sin(p))*effort,right=Math.max(0,-sin(p))*effort;
      A.P0[0]=D.legLen-.17*k+.061*effort*sin(2*p);A.T1[0]=-.36+.21*k+.16*effort*sin(p);
      A.T1[2]=effort*.18*sin(p*.61);A.H1[0]=.16-.26*ramp(t,69,81)+.09*effort*cos(p);
      A.la=1.24+.27*left;A.lf=.48+.47*right;A.lz=-.36;
      A.ra=1.35+.45*right-.51*ramp(t,65,81);A.rf=.41+.39*left;A.rz=.27;
      A.la*=1-.75*gesture.rest;A.lf+=.45*gesture.rest;
      cradle(A,gesture.rest);
      kick[0]=.39+1.03*left;kick[1]=-.85+.55*left;kick[2]=.55+.92*right;kick[3]=-1.05+.82*right;A.legs=kick;
    },
    holdLeft16(A,D,t){
      A.T1[0]=-.21;A.ra=.88+.23*gesture.tap;A.rf=.89-.32*gesture.tap;A.rz=-.32;A.la=.75;A.lf=.8;A.lz=.49;A.H1[1]=-.45;
    },
    holdRight16(A,D,t){
      A.T1[0]=-.26;A.la=.89;A.lf=.94;A.lz=.39;A.ra=.73;A.rf=.79;A.rz=-.47;A.H1[1]=.48;
    },
    hunger16(A,D,t){
      C117_POSE.kneel(A,D);A.T1[0]=-.82-.21*sin(t*3);A.H1[0]=-.44;
      A.la=1.04;A.ra=.98;A.rf=.5+.31*cos(t*4);A.lf=.68;
    }
  });

  // Sample the ocean flood fill used for canoe landings. The father stands on
  // dry sand just inside the tide line. Never stage on an inland pond.
  const night={tod:.745,grade:'none',rain:0,fog:.96,noWorld:true,sunF:.07,amb:.22,
    lens16:1,marine16:{near:2.1,far:24,color:[.165,.235,.33]}};
  function* survey(island){
    const wet=HH.shore18.oceanMap(),land=island.site.land;
    let best=Infinity,site=null;
    for(let z=9;z<SZ-9;z+=2){
      yield;
      for(let x=9;x<SX-9;x+=2){
      const base=groundY(x,z)+1;
      if(base<SEA+2||base>SEA+4||!standOK(x,base,z))continue;
      for(let i=0;i<16;i++){
        const a=i*PI/8,u=sin(a),v=cos(a);
        const ocean=(d,r=0)=>{
          const px=Math.round(x-u*d+v*r),pz=Math.round(z-v*d-u*r);
          return px>0&&px<SX-1&&pz>0&&pz<SZ-1&&wet[px+pz*SX];
        };
        if(!ocean(5)||!ocean(8)||!ocean(12))continue;
        const X=x+.5,Z=z+.5,rx=X+12.5*u,rz=Z+12.5*v;
        if(rx<4||rz<4||rx>SX-5||rz>SZ-5)continue;
        let cost=(base-SEA-2)*4+(ocean(3)?0:4)+.017*hypot(X-land.x,Z-land.z);
        // An estuary can touch the ocean but read as an inland stream on camera.
        // Reward continuous open water and a clear background behind his head.
        for(let d=6;d<=24;d+=6)for(let r=-9;r<=9;r+=3)if(!ocean(d,r))cost+=3.5;
        if(cost>=best)continue;
        for(const tr of treeCanopies){
          if(tr.felled||abs(tr.x-X)>19||abs(tr.z-Z)>19)continue;
          const side=abs((tr.x-X)*v-(tr.z-Z)*u),along=(tr.x-X)*u+(tr.z-Z)*v;
          if(along>-6&&along<15&&side<2.35)cost+=90;
          if(along>-3&&along<3&&side<4)cost+=32;
        }
        for(let d=0;d<=14&&cost<best;d++){
          const cx=X+u*d,cz=Z+v*d,y=c117Gy(cx,cz);
          cost+=abs(y-base)*.33;
          for(let r=-1;r<=1;r++){
            const l=cx+v*r,k=cz-u*r,h=c117Gy(l,k);
            if(!isFinite(h)||h<=SEA+1.01||!standOK(l|0,Math.round(h),k|0))cost+=24;
            cost+=abs(h-y)*4;
          }
        }
        if(cost>=best||!Number.isFinite(cost))continue;
        if(!lawLOS(rx,c117Gy(rx,rz)+1.28,rz,X,base+1.2,Z)||lisunaTrunkBetween(rx,rz,X,Z))cost+=120;
        if(lisunaLensRoom(X,base+1.3,Z)<.54)cost+=42;
        if(lisunaGrowthBetween(rx,c117Gy(rx,rz)+1.28,rz,X,base+1.2,Z))cost+=16;
        if(cost<best){site={x:X+u*6.1,z:Z+v*6.1,u,v,a,base,cost};best=cost}
      }
    }
    }
    if(site)return site;
    const sea=island.site.sea,u=-sea[0],v=-sea[1];
    return {x:land.x+u*6.1,z:land.z+v*6.1,u,v,a:Math.atan2(u,v),base:land.y};
  }
  const extras=['08-ralena-hum','09-ralena-gasp','10-ralena-run-breath','11-ralena-struggle','12-ralena-give-in','13-avela-laugh','ralena_supper_whisper','ralena_supper_whisper_soft'];
  // Natural breaks in take 11. The voice never starts midway through an effort.
  const pushes=[.12,1.26,2.10,3.19,4.21,6.43,7.03];
  function create(island){
    const voices=[],people=[],crowd=villagers(),pale=[],town=c117Dna('Mira Vale');
    let set,clock=0,index=-1,local=0,started=false,finished=false,closed=false,source,anchor,startedAt,spoken=0,caption='',shot='',error='';
    let prelude=6,drive=0,stride=0,force=0,stillFor=0,released=-1,pushed=false,nextBeat=0,beats=0,
        efforts=0,breathing=false,whisper='',played=0,skipped=false;
    const layers=[],active=new Set();
    function sound(i,gain=1,offset=0,length=0){
      if(document.hidden||!S.volume||!layers[i]||AC.state!=='running')return;
      const node=AC.createBufferSource(),vol=AC.createGain();
      vol.gain.value=gain;node.buffer=layers[i];node.connect(vol);vol.connect(master);
      node.onended=()=>{active.delete(node);node.disconnect();vol.disconnect()};
      active.add(node);played|=1<<i;
      if(length)node.start(0,offset,length);else node.start(0,offset);
      return node;
    }
    function stopLayers(){for(const node of active)node.stop();active.clear();breathing=false}
    function prime(){
      if(!S.volume||closed||layers.length)return;
      audioInit();if(!AC||typeof AC.createGain!=='function')return;
      layers.length=extras.length;
      for(const [i,name] of extras.entries()){
        fetch('audio/voice/ralena-ptsd/'+name+'.mp3').then(r=>{
          if(!r.ok)throw Error(name+' HTTP '+r.status);
          return r.arrayBuffer();
        }).then(a=>AC.decodeAudioData(a)).then(buf=>{if(!closed)layers[i]=buf}).catch(e=>{error=e.message});
      }
    }
    function whisperAtTable(){
      const hard=released<0&&!skipped;
      whisper=hard?'bitter':'guilty';sound(hard?6:7);
    }
    function pulse(g,strong,ms){
      if(g&&S.haptics!==false&&typeof rumble==='function')rumble(strong,.11,ms);
    }
    function perform(old,g){
      const t=clock,dt=Math.max(0,t-old);
      if(!dt)return;
      if(old<4.15&&t>=4.15)sound(1,.68);
      const running=t>=11.65&&t<24.4,resist=t>=25&&t<69&&released<0;
      const k=running||resist?drive:0;
      force+=(k-force)*(1-Math.exp(-dt*7));
      if(running){
        stride+=dt*force*13.7;
        if(force>.21&&!breathing){
          breathing=sound(2,.48);if(breathing)breathing.loop=true;
        }
      }
      if(breathing&&(!running||force<.15)){breathing.stop();breathing=false}
      if((running||resist)&&t>=nextBeat){
        nextBeat=t+.74-.27*force;beats++;pulse(g,.09+.27*force,72);
      }
      if(resist){
        if(k>.22){
          stillFor=0;
          if(!pushed){
            const i=efforts++%6;
            sound(3,.28+.46*k,pushes[i],pushes[i+1]-pushes[i]);
            pulse(g,.36*k,115);
          }
        }else if(t>=29){
          stillFor+=dt;
          if(stillFor>=1.65){released=t;sound(4,.66);pulse(g,.2,58)}
        }
        pushed=k>.22;
      }
      if(released>=0&&old<released+.37&&t>=released+.37)pulse(g,.2,58);
    }
    const make=(who,dna,age)=>{
      const a={who,dna,age,x:0,y:0,z:0,yaw:0,anim:0,mvf:0,spd:0,k:0,seed:people.length*.71};
      people.push(a);return a;
    };
    const islandWear=(dna,age,married=true)=>Object.assign(dna,{islandBorn115:true,hhOriginalWear:true,hhOriginalMarried:married,
      hhOriginalRole:'walker',hhOriginalAge:age,mix118:0,out:originalWearPlainOutfits()});
    const younger=32;
    const ralena=make('Ralena',islandWear({...town.dna,hair:{...town.dna.hair,col:0},uid:991700},younger),younger);
    const kin=(id,sex)=>castDNA112('memory.'+id,sex,{skinRGB:town.dna.skinRGB});
    const father=make('Husband',kin('father','m'),27),raider=make('Raider',castDNA112('memory.raider','m'),34);
    const sister=make('Sister',kin('sister','f'),25),brother=make('Brother in law',kin('brother','m'),28);
    for(const p of [father,sister,brother])islandWear(p.dna,p.age);
    // Use the Castilian plate without touching any present-day settler's clothes.
    const rng=Math.random;
    try{
      Math.random=seeded112('memory.raider.dress');
      raider.dna.out=culEuroOut(raider.dna,['castilian'],false,'memory.raider');
    }finally{Math.random=rng}
    for(let i=0;i<5;i++){
      const uid=991711+i,dna=turnedDNA({dna:kin('pale'+i,i%2?'f':'m'),uid,paint:[.54,.15,.11]});
      Object.assign(dna,{skinRGB:[.69,.65,.59],fat:.01,fit:.1});
      const p=make('Pale '+i,islandWear(dna,23+i*5,false),23+i*5);
      p.pale={uid,ph:0,k:[],act:{phase:'rush',t:0,k:0}};pale.push(p);
    }
    const water=new Audio('audio/amb/surf-shingle.mp3');water.loop=true;water.preload='auto';
    const foam={x:0,y:SEA+1,z:0},surf=island.mix.add(water,foam,26,.24);
    const search=survey(island),pending=new Set();
    let ready=0,peak=0,job;
    function scout(){
      if(set||closed)return;
      const end=performance.now()+2;
      do{
        const q=search.next();
        if(q.done){set=q.value;return}
      }while(performance.now()<end);
      job=setTimeout(scout,17);
    }
    async function load(i){
      if(closed||!S.volume||i>=clips.length||voices[i]||pending.has(i))return;
      pending.add(i);
      try{
        audioInit();if(!AC)return;
        const r=await fetch('audio/voice/ralena-ptsd/'+clips[i][0]+'.mp3');
        if(!r.ok)throw Error('HTTP '+r.status);
        const buf=await AC.decodeAudioData(await r.arrayBuffer());
        if(closed||i<index)return;
        voices[i]=buf;ready++;peak=Math.max(peak,voices.filter(Boolean).length);
        if(i===index&&!source&&local<buf.duration)play();
      }catch(e){error=e.message}
      finally{pending.delete(i)}
    }
    function warm(){scout();prime();load(0);load(1)}
    function silence(){if(source){source.stop();source.disconnect();source=null}}
    function play(){
      silence();
      if(document.hidden||!S.volume||!voices[index]||!master||AC.state!=='running')return;
      source=AC.createBufferSource();source.buffer=voices[index];source.connect(master);
      startedAt=AC.currentTime;anchor=local;source.start(0,local);spoken|=1<<index;
    }
    function visibility(){
      if(!started||closed)return;
      if(document.hidden){silence();stopLayers();water.pause()}
      else if(!finished){play();water.play().catch(()=>{})}
    }
    document.addEventListener('visibilitychange',visibility);
    function begin(){
      // Test harnesses may jump from preparation directly to the first shot.
      while(!set){const q=search.next();if(q.done)set=q.value}
      started=true;prime();load(0);load(1);sound(0,.72);
      foam.x=set.x-set.u*9;foam.z=set.z-set.v*9;
      water.play().catch(()=>{});
    }
    function step(dt,g,press=false){
      if(finished||document.hidden)return;
      drive=press?1:clamp((-(g?.axes?.[1]||0)-.18)/.82,0,1);
      if(prelude>0){
        if(!(played&1)&&layers[0]&&prelude>4)sound(0,.72,6-prelude);
        prelude=Math.max(0,prelude-dt);
        if(!(played&32)&&prelude<=4.7&&prelude>2)sound(5,.8,4.7-prelude);
        if(prelude>0)return;
        index=0;play();return;
      }
      const lastClock=clock;
      // Bluetooth handoffs and audio interruptions can suspend a visible
      // scene. Keep the captions moving and rejoin the take at this offset.
      if(source&&AC.state!=='running')silence();
      if(!source&&voices[index]&&S.volume&&AC.state==='running'&&local<voices[index].duration)play();
      const next=source&&AC.state==='running'?anchor+AC.currentTime-startedAt:local+dt;
      clock+=Math.max(0,next-local);local=next;
      if(local>=clips[index][1]){
        clock-=local-clips[index][1];local=0;silence();
        voices[index]=null;
        if(++index>=clips.length){finished=true;stopLayers();water.pause();return}
        load(index+1);play();
      }
      perform(lastClock,g);
      surf.vol=.09+.1*ramp(clock,10,24)-.13*ramp(clock,73,82);
      const lines=clips[index][3];caption='';
      for(const cue of lines)if(local>=cue[0])caption=cue[1];
    }
    const target={x:0,y:0,z:0};
    function point(p,r,f,h=0){
      p.x=set.x+set.v*r-set.u*f;p.z=set.z-set.u*r-set.v*f;p.y=c117Gy(p.x,p.z)+h;
    }
    function put(p,r,f,a,pose,speed=0){
      point(p,r,f);p.yaw=set.a+a;p.pose=pose;p.k=clock;p.mvf=Math.min(1,speed/1.8);
      p.spd=speed;p.anim=clock*(speed>2?12:6)+p.seed;p.talk=!!caption&&(index===2||index===5?p===sister:index===4?p===brother:p===ralena);
      C117.cast.push(p);
    }
    const eye={},still={dead:true,lid:1};
    const morning={...night,tod:.55,sunF:.6,amb:.44,lens16:.86,marine16:{near:4,far:30,color:[.72,.53,.39]}};
    const hull={};
    function frame(h){
      const t=clock;
      for(const e of crowd)C117.hid.push(e);
      if(prelude>0){
        const u=6-prelude;
        put(ralena,-.68,5,-1.44,'expecting16');put(father,.62,5.08,1.51,'laugh16');
        ralena.k=father.k=u;
        HH.encounterTakes.face(father,'happy',u,.86,0);
        HH.encounterTakes.face(ralena,'happy',u,.55,0);
        point(hull,0,6.5);
        c117Put('canoe18',c117TRS(hull.x,hull.y-.12,hull.z,set.a+PI/2));
        lens('canoe',-.97,2.42+(S.reduce?0:.36*ramp(u,0,6)),1.29,.02,5,1.13);
        c117Light(eye.x,eye.y+.48,eye.z,4,amber,1.16,false);
        return morning;
      }
      const since=released<0?-1:t-released;
      gesture.rest=ramp(since,.54,2.05);
      gesture.tap=since>=0&&since<.74?sin(since*PI/.37)**2:0;
      gesture.force=force;
      const run=ramp(t,22.9,25.4),haul=ramp(t,30,69),reach=ramp(t,25.2,29);
      const f=-6.35+run*9.28-haul*9.73+.28*force*reach*(1-ramp(t,69,72))-.22*gesture.rest;
      put(ralena,0,f,0,t<11.65?'witness16':t<24.4?null:'wrench16',t>=11.65&&t<24.4?4.22*force:0);
      if(t>=11.65&&t<24.4){ralena.anim=stride;ralena.chase16=force>.35}else ralena.chase16=false;
      // The sand slips under her feet. Running changes the stride but never closes the gap.
      put(father,0,6.1,PI+.18,'loss16');
      HH.encounterTakes.face(ralena,t<58?'scared':'sad',t,t>4?.96:.6,0);
      if(ralena.face&&ralena.talk)ralena.face.jaw=(t>4.9&&t<73?.86:.35)*(.66+.34*sin(t*16));
      father.face=t>=7?still:null;
      if(t<12.8){
        const out=ramp(t,5.35,12.8);
        put(raider,.09+out*6,6.37+out*2,PI+.18-1.49*ramp(t,5.2,6.36),t<5.76?'seize16':null,out?3:0);
        raider.held=steel;
      }
      if(t>=19.5){
        const gap=1-reach,follow=f-.19-gap*2.8;
        put(sister,-.33-gap*1.7,follow,-.79,t<28.1?null:'holdLeft16',gap?3.2:.82);
        put(brother,.34+gap*1.23,follow-.08,.79,t<28.1?null:'holdRight16',gap?3.4:.93);
      }
      if(t>=19.7)for(let i=0;i<pale.length;i++){
        const p=pale[i],angle=i*1.27,r=.66*cos(angle),d=.65*sin(angle),u=clamp((t-20-i*1.31)/6.7,0,1);
        // Enter along the strand, parallel to the surf.
        const x=(i%2?1:-1)*(6.3+i*.59)*(1-u)+r,z=6.1+d-(1-u)*(.49+i*.62);
        p.pale.ph=t*9+i;p.pale.act.t=t+i;
        put(p,x,z,c117Yaw(-x,6.1-z),u>=1?'hunger16':null,u<1?3.8:0);
        if(u>=1)p.k=t+i*1.6;
      }
      function lens(name,x,z,height,r,d,y){
        shot=name;point(eye,x,z,height);point(target,r,d,y);
        if(name==='rush'||name==='fall'){
          // Sight a line just over the crest, keeping her shoulder in frame.
          const dx=target.x-eye.x,dz=target.z-eye.z;
          let floor=eye.y;
          for(let j=1;j<16;j++){
            const u=j/16;
            const ground=c117Gy(eye.x+u*dx,eye.z+u*dz);
            floor=Math.max(floor,(ground+.14-u*target.y)/(1-u));
          }
          eye.y=Math.min(eye.y+1.6,floor);
        }
        h.camera(eye.x,eye.y,eye.z,target);
      }
      // Match her lifted hand at supper to the hand she raises here.
      const guide=S.reduce?0:1;
      if(since>=0&&since<2.7)lens('safe',-1.19,f+1.67,1.32,-.13,f,1.05);
      else if(t<2.65)lens('witness',.18,-6.02,1.38,0,6.1,.93);
      else if(t<5.4)lens('blade',1.13-.21*guide*ramp(t,2.65,5.4),4.95,1.38,0,6.1,1.2);
      else if(t<9.5)lens('shock',-.25,f+.98-.25*guide*ramp(t,5.4,9.5),1.36,0,f,1.36);
      else if(t<13.3)lens('fall',-.52,f-.81,1.34,0,6.1,.44);
      else if(t<18.62)lens('run',1.65-.36*guide*force,f+1.02,1.16,0,f,1.07);
      else if(t<22.9)lens('rush',-.57,f-1.39,1.83+.028*guide*force*sin(stride*2),0,6.1,.44);
      else if(t<25.4)lens('warning',-1.64,f-1.54,1.31,-1.54,f-2.8,1.16);
      else if(t<31)lens('catch',1.66,f+1.19,1.42,0,f-.19,1.04);
      else if(t<37)lens('reach',-.91,f+.98,1.26,0,f,1.13);
      else if(t<45.9)lens('struggle',-2.84,f-.54,.74,0,f,.71);
      else if(t<55.85)lens('pull',1.38,f+1.34,1.33,.26,f,1.09);
      else if(t<63.4)lens('hold',-1.1,f+.95,1.2,-.25,f-.1,1.12);
      else if(t<69.1)lens('retreat',2.24,f-1.54,1.38,0,f,.84);
      else if(t<73.2)lens('last look',.2,f+.19,1.42,.05,6.1,.56);
      else lens('return',.19,f+1.15-.36*guide*ramp(t,73.2,81.9),1.18,0,f,1.13);
      // A rim on his seaward shoulder. Only the family's side of the strand gets a key.
      c117Light(father.x-set.u*1.96,father.y+2.4,father.z-set.v*1.96,4.5,sky,1.58,false);
      c117Light(ralena.x-set.u*1.19,ralena.y+2.24,ralena.z-set.v*1.19,4.2,sky,1.05,false);
      if(t>=2.65&&t<5.4)c117Light(raider.x+set.v*1.6,raider.y+1.7,raider.z-set.u*1.6,2.5,sky,.69,false);
      if(t>=5.4)c117Light(eye.x,eye.y+.6,eye.z,3.6,amber,.26,false);
      // Narrow only the distant recognition shots, then go back to the player's
      // normal field of view. The look offset survives cuts.
      night.lens16=t<2.65?.46:shot==='rush'?.72:t>=69.1&&t<73.2?.68:1;
      return night;
    }
    // Jessie, 20 Dec: a long hold of Y skips the memory. It ends as if the last take had played,
    // so the supper picks up at Ralena's refusal exactly as it does after the full memory.
    function skip(){if(!started||finished)return;skipped=true;finished=true;index=clips.length;stopLayers();silence();water.pause();caption=''}
    function close(){closed=true;stopLayers();layers.length=0;clearTimeout(job);water.pause();silence();document.removeEventListener('visibilitychange',visibility);voices.length=0}
    return {warm,begin,step,frame,close,skip,whisperAtTable,
      get result(){return skipped?'skipped':released<0?'fought':'yielded'},
      get prompt(){return clock>=11.65&&clock<24.4?'Run to Avela':clock>=25&&clock<69&&released<0?'Struggle · release to let go':''},
      get text(){return caption},get name(){return clips[index]?.[2]},
      get active(){return started&&!finished},get started(){return started},
      trace(){return {index,local,clock,shot,spoken,set,ready,peak,error,prelude,force,stride,efforts,released,beats,whisper,played,skipped}}};
  }
  return {create,clips};
})();
