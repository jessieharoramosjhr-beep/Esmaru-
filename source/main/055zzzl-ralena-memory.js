// Ralena's private recollection. No campaign entities are spawned, killed or aged.
// Cue offsets in seconds, measured from the head of each unmodified recording.
// English captions are performance translations, not new Keilan dictionary entries.
//
// Level up, 22 Dec (docs/plans/RALENA-FLASHBACK.md, "It comes back broken" and "Sound"; Jessie: "keep leveling up the
// Ralena flashback scene"). It returns the way a trauma memory does, not like a film:
// - [S] Intrusive trauma memories are mostly brief sensory fragments, felt as happening now (Ehlers & Clark 2000,
//   Behaviour Research and Therapy 38:319-345), and they repeat the moments of peak distress, the "hotspots"
//   (Holmes, Grey & Young 2005, J Behav Ther Exp Psychiatry 36:3-17, doi 10.1016/j.jbtep.2004.11.002).
// - [G] So the blade, her hotspot, cuts back in once while she fights (half a second, louder than it was), and the
//   present cuts in once: her daughter's face across the supper fire, seen from Ralena's seat (055zzzk draws it),
//   right after she lets go, or late in the struggle if she never does. Each cut darkens the edges and thickens the fog.
// - Sound: bare feet on shingle with each stride, a heartbeat you can hear as well as feel, one blade sound, the surf
//   falling away when the Pale come, and the supper fire bleeding in under the surf on the way in and out.
// Cost: one fixed overlay (opacity changes only), the fog distance, and short buffer sounds on events. Nothing per frame.
//
// Level 3, 22 Dec (Jessie: "use cinematic techniques to really show the trauma ... when she's fighting back the player
// has to tap A and have the controller vibrate"; "I like all these ideas, do all of them").
// - [S] Under extreme threat people report tunnel vision, muffled or lost sound ("auditory exclusion") and time slowing
//   (Artwohl 2002, "Perceptual and memory distortion during officer-involved shootings", FBI Law Enforcement Bulletin
//   71(10):18-24: tunnel vision 82%, diminished sound 84%, slow motion 62%). Film borrows the same three:
//   [S] the muffled world and ringing ears after the blast in Saving Private Ryan (sound designer Gary Rydstrom), the
//   dolly zoom (Vertigo, Jaws) for a world stretching away, and handheld camera for panic.
// - Built from those, cheaply: a handheld shake that kicks on each heartbeat; a dolly zoom in the run, driven by how
//   hard you push, so Avela slides away the harder she runs; edges that close in with her effort and pulse with her
//   heart; her sister's and brother-in-law's voices muffled while she fights, coming back clear when she stops; the
//   blade hotspot in slow motion.
// - Movement (Jessie, 22 Dec: sliding, a run that sticks then jumps, bodies that barely move): feet follow the ground,
//   the run moves with the stick in slow motion, and the struggle is staged from Jessie's reference board.
// - No ringing ears (Jessie, 22 Dec: keep it true to the time). That film ring follows gunfire and blasts; there is no
//   blast on this strand. The muffling stays: it is what the stress studies report.
// - Sound sources, all CC0 (game/audio/sfx/CREDITS.md): sand and pebble steps, steps in the wash, a recorded heartbeat
//   (Heartbeat #1, DenisChardonnet, BigSoundBank), goatskin creak in their grip (Leather, Vendarro, Freesound),
//   punches for her fists. They wear hide (the tamarco, docs/LISUNA.md section 2), so the grip is leather, not cloth.
// - The struggle is A taps: every tap is a blow against their arms, a heavy rumble in the hands, and an effort in her
//   voice when the last one has finished. Keyboard: tap W. Touch: tap.
// - The choice is plain (Jessie: "you pick a button on whether or not you want to save him, or let him go. Either way,
//   you can't."). From 29 s, when they have hold of her, two buttons: tap A, Save him; B, Let him go. B lets go at once.
//   Never pressing B means she never let go: 'fought'. He dies either way. story.ralena16 keeps it for later scenes.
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
  const running16=t=>t>=11.65&&t<69;   // the run and the struggle: her body at full effort
  const steel={m:'steel16',hand:'r',rot:[1.48,0,0]};
  const recoil=[.25,-.55,.36,-.49],knees=[.43,-2.07,1.32,-1.79],pulls=[1.4,-.42,1.36,-.38],kick=new Float32Array(4);
  const amber=[1,.63,.34],sky=[.53,.71,1];
  // Only one recollection is on stage. Pose callbacks run after the cast is submitted.
  const gesture={force:0,rest:0,tap:0,heave:0,row:0};
  function cradle(A,k){
    A.ra+=(.28-A.ra)*k;A.rf+=(1.64-A.rf)*k;A.rz+=(-.93-A.rz)*k;
    A.T1[0]-=.09*k;A.H1[0]-=.21*k;
  }
  // Legs between a braced stance and the walk cycle (rig97Write's own walk legs: thigh = +-sw, shin = kl/kr), then a
  // sag. w is the weight of the brace (0 = the walk cycle carries the legs); s the weight of the sag.
  const legBuf=new Float32Array(4);
  function blendLegs(A,a0,a1,a2,a3,w,s0,s1,s2,s3,s){
    const k=A.skirtLong??1,sw=A.sw||0;
    const w0=sw*k,w1=(A.kl??0)*k,w2=-sw*k,w3=(A.kr??0)*k;
    legBuf[0]=w0+(a0-w0)*w;legBuf[1]=w1+(a1-w1)*w;legBuf[2]=w2+(a2-w2)*w;legBuf[3]=w3+(a3-w3)*w;
    if(s>0){legBuf[0]+=(s0-legBuf[0])*s;legBuf[1]+=(s1-legBuf[1])*s;legBuf[2]+=(s2-legBuf[2])*s;legBuf[3]+=(s3-legBuf[3])*s}
    A.legs=legBuf;
  }
  // Ralena's body (22 Dec, Jessie: "improve animations for Ralena too"). Layered on top of whatever she is doing
  // (witnessing, running, held) by two poseBones hooks keyed to her memory body (uid 991700), so her run keeps the walk
  // system's hips and shoulders. Research: docs/plans/RALENA-FLASHBACK.md, "Her body".
  // - Freeze: shown a horror, people go still: body sway drops and the heart slows (Azevedo et al. 2005, Psychophysiology;
  //   Roelofs et al. 2010, Psychological Science; Roelofs 2017, Phil Trans R Soc B) [S]. Between "Avela?" and "No. No..."
  //   she holds her breath and nothing moves.
  // - Startle at the blade: the startle pattern (Landis & Hunt 1939) starts within 0.1 s; the head moves at about
  //   60-120 ms, the shoulders 100-120 ms, the arms 125-195 ms, the legs 145-395 ms [S]. Each part flinches on its delay.
  // - Breath: a gasp before each line and the air spent through it; between lines fast shallow panic breaths [G].
  //   Running, one breath to each stride pair, the 2:1 coupling runners fall into (Bramble & Carrier 1983, Science) [S].
  // - Tremor: physiological tremor sits at about 8-12 Hz and adrenaline makes it bigger, visible (Wikipedia, Physiologic
  //   tremor; Am Fam Physician 2003;68:1545) [S]. Her hands shake after the blade, and again once she has let go.
  // - Sobbing: "a rapid series of convulsive inspiratory efforts ... followed by one long expiration" (Yeo, Manual of
  //   Physiology) [S]. After she lets go and on her last line.
  // - No snaps: the witnessing pose fades into the run, and the run's swinging arms into the struggle.
  // Nothing allocates per frame.
  const BODY16={uid:991700,t:0,at:-1e9,stride:0,prelude:false,err:null,applied:0};
  const SAID=[.2,2.15,4.92,6.94,8.33,13.02,14.54,16.59,19.15,21.24,30.64,34.15,35.64,38.17,40.68,42.85,44.82,69.2,72.38,74.6,77.99,79.19],SOB=80.61,STARTLE=3.8;
  const snapB=new Float32Array(15);
  function snapA(A){
    snapB[0]=A.la;snapB[1]=A.lf;snapB[2]=A.lz;snapB[3]=A.ra;snapB[4]=A.rf;snapB[5]=A.rz;
    for(let i=0;i<3;i++){snapB[6+i]=A.T1[i];snapB[9+i]=A.H1[i];snapB[12+i]=A.P0[i]}
  }
  function towardSnap(A,w){   // w = 1: all the way back to the body before the pose
    if(!(w>0))return;
    A.la+=(snapB[0]-A.la)*w;A.lf+=(snapB[1]-A.lf)*w;A.lz+=(snapB[2]-A.lz)*w;A.ra+=(snapB[3]-A.ra)*w;A.rf+=(snapB[4]-A.rf)*w;A.rz+=(snapB[5]-A.rz)*w;
    for(let i=0;i<3;i++){A.T1[i]+=(snapB[6+i]-A.T1[i])*w;A.H1[i]+=(snapB[9+i]-A.H1[i])*w;A.P0[i]+=(snapB[12+i]-A.P0[i])*w}
  }
  const env=(x,a,d)=>x<0?0:x<a?x/a:Math.exp(-(x-a)/d);
  // How full her lungs are, 0 to 1, from her lines: a gasp in the 0.38 s before each, let out through it.
  function lungs(t){
    let b=0;
    for(let i=0;i<SAID.length;i++){const c=SAID[i],u=t-c;
      if(u>-.38&&u<=0)b=Math.max(b,smooth((u+.38)/.38));else if(u>0&&u<6)b=Math.max(b,Math.exp(-u/1.1));}
    return b;
  }
  function ralenaBody(A,D,t){
    const fear=ramp(t,.4,1.2),freeze=ramp(t,.5,.9)*(1-ramp(t,1.95,2.25)),running=t>=11.65&&t<25.4;
    // No snaps: the witnessing pose fades into the run; the run's arms fade into the struggle.
    if(t>=11.65&&t<12.3){const w=smooth((t-11.65)/.65);snapA(A);C117_POSE.witness16(A,D,11.64);towardSnap(A,w)}
    else if(t>=24.4&&t<25.5)towardSnap(A,1-smooth((t-24.4)/1.1));
    // Startle at the blade, each part on its own delay.
    const eH=env(t-STARTLE-.09,.07,.3),eS=env(t-STARTLE-.11,.07,.3),eA=env(t-STARTLE-.16,.08,.35),eL=env(t-STARTLE-.25,.1,.4);
    A.H1[0]-=.26*eH;A.T1[0]-=.12*eS;A.la+=.18*eA;A.ra+=.12*eA;A.lf+=.5*eA;A.rf+=.3*eA;A.lz+=.12*eA;A.rz-=.12*eA;A.P0[0]-=.04*eL;
    // Breath: held in the freeze, a gasp before each line; panting between; locked to her stride while she runs.
    let b=lungs(t);
    if(running)b=Math.max(b*.8,.5+.5*Math.sin(BODY16.stride));
    else b=Math.max(b,fear*(1-freeze)*.45*(.5+.5*Math.sin(t*3.5)));
    if(freeze>0)b+=(.75-b)*freeze;
    const sobW=Math.max(.85*gesture.rest,ramp(t,80.3,80.8))*(1-ramp(t,83,85));
    b*=1-sobW;
    A.T1[0]+=.055*(b-.5);A.H1[0]+=.035*(b-.5);A.P0[0]+=.007*(b-.5);
    // Sobbing: four catches of breath, then one long breath out, every 2.3 s.
    if(sobW>0){
      const u=(t-SOB+23)%2.3,ex=smooth(clamp((u-.62)/1.3,0,1))*(1-smooth(clamp((u-2.05)/.25,0,1)));
      const si=env(u,.05,.09)+env(u-.16,.05,.09)+env(u-.32,.05,.09)+env(u-.48,.05,.09);
      A.T1[0]+=sobW*(.05*si-.07*ex);A.H1[0]+=sobW*(.06*si-.08*ex);A.P0[0]+=sobW*(.009*si-.012*ex);A.la+=sobW*.03*si;A.ra+=sobW*.03*si;
    }
    // Tremor in her hands: after the blade, and again once she has let go.
    const amp=.016*ramp(t,4.2,6)*(t<11.65?1:0)+.013*Math.max(gesture.rest,ramp(t,69.5,72));
    if(amp>0){A.lf+=amp*sin(t*58.4);A.rf+=amp*sin(t*67.2+1);A.la+=amp*.5*sin(t*54+2);A.ra+=amp*.5*sin(t*71+.5);A.H1[2]+=amp*.25*sin(t*62.2)}
    // Her reaching arm shakes with the strain while they hold her back (Jessie, 22 Dec): sustained effort and fear
    // both enlarge physiological tremor (Am Fam Physician 2003) [S]. The rig has no finger joints, so the hand and
    // forearm shake together, less while she heaves against them.
    const reach=ramp(t,26.3,29.7)*(1-gesture.rest)*(1-ramp(t,69,73));
    if(reach>0){const s=.024*reach*(1-.5*gesture.heave);A.lf+=s*sin(t*59.1);A.la+=s*.6*sin(t*63.7+.7);A.lz+=s*.4*sin(t*55.3+1.9)}
    BODY16.applied++;
  }
  // Mouths from the recordings (Jessie, 22 Dec: "add those"). The area of the mouth opening follows the loudness
  // envelope of the voice, both at 2-7 Hz, and the mouth starts to move 100-300 ms before the voice is heard
  // (Chandrasekaran et al. 2009, PLoS Comput Biol 5:e1000436, PMC2700967) [S]. So each decoded line is measured once
  // into a 60-a-second loudness track; the speaker's jaw reads it 0.1 s ahead [G]. The face eases its jaw toward the
  // target at 7 a second (010 faceUniforms), which would flatten a syllable to about a third, so the target carries
  // the envelope's slope over 7 as well: the eased jaw then lands on the envelope itself.
  const MOUTH_LEAD=.1,FACE_EASE=7;
  function voiceEnvelope(buf){
    if(!buf||typeof buf.getChannelData!=='function'||!(buf.length>0))return null;
    const x=buf.getChannelData(0),hop=Math.max(1,Math.round((buf.sampleRate||44100)/60)),n=Math.ceil(x.length/hop),e=new Float32Array(n);
    for(let i=0;i<n;i++){let sum=0;const a=i*hop,b=Math.min(x.length,a+hop);for(let j=a;j<b;j++)sum+=x[j]*x[j];e[i]=b>a?Math.sqrt(sum/(b-a)):0}
    const ref=Float32Array.from(e).sort()[Math.floor((n-1)*.95)]||1,out=new Float32Array(n);
    // In decibels below her loud parts: 30 dB down is closed, so a whisper still moves the mouth and a scream opens it
    // widest (louder speech opens the jaw further, but nowhere near in proportion to the sound pressure: Schulman 1989,
    // JASA 85:295) [S]; the 30 dB range is [G].
    for(let i=0;i<n;i++){const v=e[i]/ref;out[i]=v<=.0316?0:Math.min(1,1+20*Math.log10(v)/30)}
    for(let i=1;i<n-1;i++)e[i]=(out[i-1]+2*out[i]+out[i+1])*.25;   // 50 ms smoothing, in place of the raw track
    e[0]=out[0];e[n-1]=out[n-1];return e;
  }
  // The jaw target at u seconds into a line, or -1 with no track (the old wobble stays as the fallback).
  function voiceJaw(env,u){
    if(!env)return -1;
    const f=(u+MOUTH_LEAD)*60;if(!(f>=0)||f>=env.length-1)return 0;
    const i=f|0,a=f-i,v=env[i]+(env[i+1]-env[i])*a,j=Math.min(env.length-2,i+1),w=env[j]+(env[j+1]-env[j])*a,slope=(w-v)*60;
    return clamp(v+slope/FACE_EASE,-1,1.6);
  }
  if(HH.on){
    const mine=dn=>dn&&dn.uid===BODY16.uid&&!BODY16.prelude&&(typeof performance==='undefined'||performance.now()-BODY16.at<500);
    HH.on('poseBones:pose',function(A,D,dn){if(mine(dn))snapA(A)},{id:'claudeA-ralena16-snap',owner:'claudeA',order:8990});
    HH.on('poseBones:pose',function(A,D,dn){if(!mine(dn))return;try{ralenaBody(A,D,BODY16.t)}catch(e){BODY16.err=String(e&&e.message||e)}},{id:'claudeA-ralena16-body',owner:'claudeA',order:9100});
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
    // One man at two oars. He sits with his back to where he is going, so he faces the strand he is leaving. Hands away and
    // back bent at the catch, legs and back pull it through, arms last; then slowly forward again. gesture.row: the stroke.
    oars16(A,D){
      const q=.5+.5*cos(gesture.row),late=q*q*(3-2*q);   // 1 at the catch, 0 at the finish; the arms bend at the end of the pull
      A.P0[0]=.12;A.P0[1]=0;A.legs=pulls;
      A.T1[0]=.26-.66*q;A.H1[0]=.02+.3*q;
      A.la=A.ra=.5+.72*q;A.lf=A.rf=1.62-1.48*late;A.lz=-.06;A.rz=.06;
    },
    // The struggle, staged from Jessie's reference board (22 Dec, nine frames): she lunges at him, one arm straining
    // out toward his body, fingers spread; her sister's husband has her round the ribs from behind, his head beside
    // hers; her sister hauls her other arm back with both hands; both of them sit back into it, knees bent, feet dug
    // in. Each heave of theirs straightens her and drags her a step; each blow of hers throws her forward again. When
    // she lets go she sags back into their arms, knees gone, one hand to her belly. (Jessie, 22 Dec: "it looks so
    // unnatural"; "they're not really moving that much".) Legs: braced, and stumbling back on the walk cycle (stepped
    // by the ground covered, see put) while a heave drags them.
    // Rig signs: lz > 0 brings the left arm in across the body, rz < 0 the right; the opposite spreads them.
    wrench16(A,D,t){
      const k=ramp(t,26.3,29.7),end=1-ramp(t,69,73),rest=gesture.rest*k,live=k*(1-gesture.rest)*end;
      const effort=k*gesture.force*end,p=t*6.73+sin(t*2.8),heave=gesture.heave*live;
      const left=Math.max(0,sin(p))*effort,right=Math.max(0,-sin(p))*effort,shake=sin(t*23)*live;
      const lean=(.58+.2*effort)*live-.3*heave;
      A.P0[0]=D.legLen-.1*live-.06*heave-.15*rest+.05*effort*sin(2*p);
      A.T1[0]=-.05-lean+.24*rest;
      A.T1[1]=.18*live+.1*effort*sin(p*.5);
      A.T1[2]=.14*effort*sin(p*.61)+.035*sin(t*9.7)*live;
      A.H1[0]=.1+.72*lean-.34*rest-.26*ramp(t,69,81)*(1-gesture.rest)+.07*effort*cos(p);
      A.H1[1]=-.12*live+.2*rest;A.H1[2]=.08*effort*sin(p*.7)+.16*rest;
      A.la=(1.95-.4*gesture.heave+.1*left+.03*shake)*live+.3*(1-k);   // stays aimed at him as they straighten her
      A.lf=.12+.35*heave+.25*(1-k);A.lz=.1;
      A.ra=-.34*live+.2*(1-k);A.rf=.28+.2*heave;A.rz=.3;
      A.la+=(.22-A.la)*gesture.rest;A.lf+=(.35-A.lf)*gesture.rest;   // the reaching arm falls
      cradle(A,gesture.rest);
      blendLegs(A,.62+.25*left,-.5+.2*left,-.28+.3*right,-.3-.35*right,live*(1-.85*gesture.heave),0,0,0,0,0);
      if(rest>0){legBuf[1]-=.38*rest*end;legBuf[3]-=.38*rest*end;legBuf[0]+=.12*rest*end;legBuf[2]+=.12*rest*end}   // knees gone
    },
    // Her sister, at her right, both hands round her right forearm, pulling it back; she sits back into each heave.
    pullArm16(A,D,t){
      const h=gesture.heave,j=gesture.force*sin(t*6.73);
      A.P0[0]=D.legLen-.06-.1*h;A.T1[0]=-.12+.38*h;A.T1[1]=-.12+.06*j;A.T1[2]=.06*j;
      A.la=.72-.12*h+.23*gesture.tap;A.lf=.62-.25*h;A.lz=-.1;A.ra=.82-.14*h;A.rf=.74-.28*h;A.rz=-.18;
      A.H1[1]=-.32+.1*sin(t*1.9);A.H1[0]=.12+.04*sin(t*5.1);A.H1[2]=-.06;
      blendLegs(A,.38,-.5,-.38,-.18,1-.85*h,0,0,0,0,0);
    },
    // Her sister's husband, behind her, arms locked round her ribs, his head at her shoulder; weight back on each heave.
    hug16(A,D,t){
      const h=gesture.heave,j=gesture.force*sin(t*6.73+1);
      A.P0[0]=D.legLen-.1-.08*h;A.T1[0]=-.32+.3*h;A.T1[2]=-.05*j;
      A.la=.86;A.lf=.95;A.lz=.5;A.ra=.86;A.rf=.95;A.rz=-.5;
      A.H1[1]=.32;A.H1[0]=-.15+.05*h;A.H1[2]=.06*sin(t*1.3);
      blendLegs(A,.18,-.5,-.45,-.22,1-.85*h,0,0,0,0,0);
    },
    hunger16(A,D,t){
      C117_POSE.kneel(A,D);A.T1[0]=-.82-.21*sin(t*3);A.H1[0]=-.44;
      A.la=1.04;A.ra=.98;A.rf=.5+.31*cos(t*4);A.lf=.68;
    }
  });

  // Sample the ocean flood fill used for canoe landings. The father stands on
  // dry sand just inside the tide line. Never stage on an inland pond.
  const night={tod:.745,grade:'none',rain:0,fog:.96,noWorld:true,sunF:.07,amb:.22,
    lens16:1,marine16:{near:2.1,far:24,color:[.165,.235,.33],veil:.5}};   // veil: how much of the night's mist, so that the man at the oars can be seen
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
        // She must see him when he is down, too (24 Dec): a bank between them hid him in every wide shot. The line from her
        // eyes to a man lying on the sand has to pass the ground by the height of the grass.
        {const ey=c117Gy(rx,rz)+1.5;let clear=9;
          for(let d=1.5;d<11;d+=.75)clear=Math.min(clear,ey+(base+.3-ey)*(1-d/12.5)-c117Gy(X+u*d,Z+v*d));
          if(clear<.5)cost+=(.5-clear)*70}
        if(cost<best){site={x:X+u*6.1,z:Z+v*6.1,u,v,a,base,cost};best=cost}
      }
    }
    }
    if(site)return site;
    const sea=island.site.sea,u=-sea[0],v=-sea[1];
    return {x:land.x+u*6.1,z:land.z+v*6.1,u,v,a:Math.atan2(u,v),base:land.y};
  }
  // Footfalls in step-gravel.mp3 (onsets measured from the file), one per stride.
  // Step onsets in the CC0 recordings (game/audio/sfx/CREDITS.md), measured at 18 dB under the peak, less 20 ms.
  const STEPS=[.44,.88,1.33,1.8],WASH=[.42,.87,1.33,1.79],BLOWS=[.01,.57,1.13,1.69],HIDE=[0,.46,.92,1.38,1.84,2.3];
  const BLADE_AGAIN=38.9;            // just after "He's right there! Right there!" (take 04 at 7.66 s)
  const FLASH=.7,PRESENT=.55,EDGE=[0,.3,.48,.6];
  const extras=['08-ralena-hum','09-ralena-gasp','10-ralena-run-breath','11-ralena-struggle','12-ralena-give-in','13-avela-laugh','ralena_supper_whisper','ralena_supper_whisper_soft'];
  // Natural breaks in take 11. The voice never starts midway through an effort.
  const pushes=[.12,1.26,2.10,3.19,4.21,6.43,7.03];
  function create(island){
    const voices=[],mouths=[],mouthFace={},people=[],crowd=villagers(),pale=[],town=c117Dna('Mira Vale');
    let set,clock=0,index=-1,local=0,started=false,finished=false,closed=false,source,anchor,startedAt,spoken=0,caption='',shot='',error='';
    let prelude=6,drive=0,stride=0,force=0,stillFor=0,released=-1,pushed=false,nextBeat=0,beats=0,
        efforts=0,breathing=false,whisper='',played=0,skipped=false;
    // The broken memory: flash is '' | 'blade' | 'present'; level counts the cuts so far (edges and fog).
    let drainV=1,hearing=20000,insects=null,flash='',level=0,lastStep=0,heard=0,bus=null,fireNode=null,fireGain=null,heart=null,vig=null,vigV=-1,vigCut=false;
    // Level 3: taps against their arms, the heartbeat kick, the dolly zoom, the muffled world.
    let runDist=0,runV=0,runLook=0;   // metres she has covered on the strand, her speed, the gait the rig is shown
    let energy=0,taps=0,idle=0,effortUntil=0,aWas=false,bWas=false,tapLatch=false,letLatch=false,beatAt=-9,dolly=0,lp=null,muffle=20000,edgeBase=0;
    const layers=[],fx=[],active=new Set();
    // Sand and pebbles under her feet (the strand), his steps in the wash as he walks off, her blows on their arms.
    // A recorded heartbeat (the synthetic one is the fallback), and goatskin creaking in their grip: they wear hide.
    const FX=['sfx/step-sand','sfx/blade','amb/fire','sfx/heart',null,'sfx/step-water','sfx/fist-variants','sfx/leather-grab'];
    function emit(buf,gain,offset,length,rate,out){
      if(document.hidden||!S.volume||!buf||AC.state!=='running')return;
      const node=AC.createBufferSource(),vol=AC.createGain();
      vol.gain.value=gain;node.buffer=buf;if(rate)node.playbackRate.value=rate;node.connect(vol);vol.dry16=true;vol.connect(out===true?master:out||bus||master);   // true: past the voice bus
      node.onended=()=>{active.delete(node);node.disconnect();vol.disconnect()};
      active.add(node);
      if(length)node.start(0,offset,length);else node.start(0,offset);
      return node;
    }
    function sound(i,gain=1,offset=0,length=0){
      const node=emit(layers[i],gain,offset,length);
      if(node)played|=1<<i;
      return node;
    }
    // fx bits in `heard`: 1 step, 2 blade, 4 fire, 8 heart, 32 his steps in the wash, 64 her blows, 128 hide in their grip.
    function effect(i,gain,offset=0,length=0,rate=0){
      const node=emit(i===3?fx[3]||heart:fx[i],gain,offset,length,rate,true);
      if(node)heard|=1<<i;
      return node;
    }
    function stopLayers(){for(const node of active)node.stop();active.clear();breathing=false;fireNode=null}
    function duck(v){if(bus&&Math.abs(bus.gain.value-v)>.01)bus.gain.setTargetAtTime(v,AC.currentTime,.025)}
    // Auditory exclusion: the voices on the bus lose their top end. Written only when the target changes.
    function hear(hz){hearing=hz;if(lp&&hz!==muffle){muffle=hz;lp.frequency.setTargetAtTime(hz,AC.currentTime,hz<20000?.08:.25)}}

    // A low two-beat pulse with an upper partial, so phone speakers carry it too. Built once.
    function heartBuffer(){
      const rate=AC.sampleRate,n=Math.round(rate*.46),b=AC.createBuffer(1,n,rate),d=b.getChannelData(0);
      for(const [at,f,a] of [[0,54,1],[.17,46,.72]]){
        const s0=Math.round(at*rate);
        for(let j=0;j<n-s0;j++){const t=j/rate,e=a*Math.exp(-t*24)*(1-Math.exp(-t*380));d[s0+j]+=e*(Math.sin(2*PI*f*t)+.38*Math.sin(2*PI*f*2.1*t))}
      }
      return b;
    }
    function prime(){
      if(!S.volume||closed||layers.length)return;
      audioInit();if(!AC||typeof AC.createGain!=='function')return;
      layers.length=extras.length;
      try{
        bus=AC.createGain();fireGain=AC.createGain();fireGain.gain.value=0;fireGain.dry16=bus.dry16=true;fireGain.connect(master);
        if(typeof AC.createBiquadFilter==='function'){lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=20000;lp.Q.value=.5;bus.connect(lp);lp.dry16=true;lp.connect(master)}
        else bus.connect(master);
        if(typeof AC.createBuffer==='function')heart=heartBuffer();
      }catch(e){bus=fireGain=lp=null;error=e.message}
      for(const [i,name] of extras.entries()){
        fetch('audio/voice/ralena-ptsd/'+name+'.mp3').then(r=>{
          if(!r.ok)throw Error(name+' HTTP '+r.status);
          return r.arrayBuffer();
        }).then(a=>AC.decodeAudioData(a)).then(buf=>{if(!closed)layers[i]=buf}).catch(e=>{error=e.message});
      }
      for(const [i,name] of FX.entries()){
        if(!name)continue;
        fetch('audio/'+name+'.mp3').then(r=>{
          if(!r.ok)throw Error(name+' HTTP '+r.status);
          return r.arrayBuffer();
        }).then(a=>AC.decodeAudioData(a)).then(buf=>{if(!closed)fx[i]=buf}).catch(e=>{error=e.message});
      }
    }
    // The supper fire under the surf: on the way in, in the present flash, and on the way back.
    function fireLevel(v){
      if(!fireGain)return;
      if(v>.004&&!fireNode&&fx[2]&&!document.hidden&&AC.state==='running'){fireNode=emit(fx[2],1,0,0,0,fireGain);if(fireNode){fireNode.loop=true;heard|=4}}
      if(Math.abs(fireGain.gain.value-v)>.004)fireGain.gain.value=v;
    }
    // One fixed overlay: the edges darken with each cut. Not a div: body.lisuna16>div is hidden (055zzz6).
    function edges(v,instant){
      if(!vig){
        vig=document.createElement('section');vig.id='ralena16edge';
        vig.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:5;opacity:0;'+
          'background:radial-gradient(ellipse at 50% 46%,rgba(0,0,0,0) 38%,rgba(4,6,10,.94) 100%)';
        document.body.appendChild(vig);
      }
      if(v===vigV&&instant===vigCut)return;vigV=v;vigCut=instant;
      vig.style.transition=instant?'none':'opacity .22s ease';vig.style.opacity=String(v);
    }
    // The colour drains as she sags into them (Jessie, 22 Dec). One CSS filter on the game canvas, the same one the
    // cinema grades use (031 c117Grade), written only when the step changes; off with grades (S.grade117 === false).
    // Phones skip the full-screen filter (Jessie's frame rules); everywhere the sea fog itself greys, which costs nothing.
    const FOG_BASE=night.marine16.color.slice(),FOG_GREY=[.2,.205,.215];
    const phone16=(typeof iosGpu131!=='undefined'&&iosGpu131)||(typeof isPhoneViewport104==='function'&&isPhoneViewport104());
    function drain(v){
      const q=Math.round(clamp(v,0,1)*20)/20;if(q===drainV)return;drainV=q;
      const g=clamp((1-q)/.62,0,1)*.85,c=night.marine16.color;
      for(let i=0;i<3;i++)c[i]=FOG_BASE[i]+(FOG_GREY[i]-FOG_BASE[i])*g;
      const cvs=typeof cv!=='undefined'?cv:typeof document.getElementById==='function'?document.getElementById('gl'):null;
      if(cvs&&S.grade117!==false&&!phone16)cvs.style.filter=q>=1?'':'saturate('+q+')';
    }
    function dropEdges(){if(vig){vig.remove();vig=null;vigV=-1}drain(1)}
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
      const tapped=tapLatch,letGo=letLatch;tapLatch=letLatch=false;
      if(old<3.86&&t>=3.86)effect(1,.42);     // one sound for the blade
      if(old<4.15&&t>=4.15)sound(1,.68);
      // His steps in the wash as he walks away, fading. Unhurried.
      if(t>=5.9&&t<12.6){
        const n=Math.floor((t-5.9)/.62);
        if(Math.floor((old-5.9)/.62)<n||old<5.9)effect(5,.2*(1-(t-5.9)/7.2),WASH[n%4],.32,.94);
      }
      // His oars, over water that has gone quiet: the creak of the straps as he leans on them, the blades going in. Fainter
      // with every pull. [G] the straps; the sound is hide and wading water, both recorded.
      if(skiff.on&&t>skiff.go&&t<38&&!flash){
        const n=Math.floor((t-skiff.go)*2.17/(2*PI)),was=Math.floor((old-skiff.go)*2.17/(2*PI));
        if(n>was){const v=Math.pow(1-(t-skiff.go)/(38-skiff.go),1.4);effect(7,.2*v,HIDE[n%6],.42,.62);effect(5,.15*v,WASH[n%4],.3,.78)}
      }
      const running=t>=11.65&&t<24.4,resist=t>=25&&t<69&&released<0;
      // The struggle is A taps: each one a blow against their arms, felt in the hands.
      if(resist&&tapped){
        energy=Math.min(1.25,energy+.34);taps++;idle=0;pulse(g,.62,150);
        effect(7,.2+.2*Math.min(1,energy),HIDE[taps%6],.4,.9+.05*(taps*3%4));         // their grip on her goatskin
        effect(6,.07+.1*Math.min(1,energy),BLOWS[taps%4],.36,.82+.06*(taps*5%4));   // her fists on their arms
        if(t>=effortUntil){
          const i=efforts++%6,len=pushes[i+1]-pushes[i];
          sound(3,.32+.4*Math.min(1,energy),pushes[i],len);effortUntil=t+len*.8;
        }
      }
      energy*=Math.exp(-dt*1.6);
      const k=running?drive:resist?Math.min(1,energy):0;
      force+=(k-force)*(1-Math.exp(-dt*7));
      // She moves when you push (Jessie, 22 Dec: it "gets stuck. And then it like glitches"). She used to run on the
      // spot and then jump 9 m in 2.5 s. Now the stick carries her down the strand: 1.3 m/s at first, tiring to about
      // 0.5 m/s as she nears him (soft sand, eight months gone, and in a nightmare the gap never closes), but she never
      // stops while you push. Her body runs in slow motion, 2.6 times slower than real, like the blade (Artwohl 2002,
      // time slowing [S]): the rig is shown a run of 2.6 times her speed and the gait phase follows the ground at that
      // gait's stride, so no foot slides. As she tires the run sinks into stumbling steps. From 22.9 s her sister is
      // coming; she stumbles on by herself until the grab at 25.4 s, wherever she has got to.
      if(t>=11.65&&t<25.4){
        // She never passes her mark (9.28 m, where her sister reaches her, clear of the Pale round him): with full push
        // she gets there as the run ends, at about 0.25 m/s; without it she covers about 2 m.
        const room=Math.max(0,1-runDist/9.6);
        let v=running?1.3*force*Math.sqrt(room):0;
        if(t>=22.9)v=Math.max(v,.9*room*(1-ramp(t,24.6,25.4)));
        runV=v;runLook=2.6*v;
        const ds=Math.min(v*dt,9.28-runDist);runDist+=ds;
        stride+=ds*(typeof gait99StrideK==='function'?gait99StrideK(runLook):2.6);
      }else runV=runLook=0;
      if(running){
        // Bare feet on shingle: a footfall each half cycle of the stride.
        const foot=Math.floor(stride/PI);
        if(foot>lastStep){lastStep=foot;if(force>.15)effect(0,.2+.36*force,STEPS[foot%4],.3,.9+.05*(foot*7%5))}
        if(force>.21&&!breathing){
          breathing=sound(2,.48);if(breathing)breathing.loop=true;
        }
      }
      if(breathing&&(!running||force<.15)){breathing.stop();breathing=false}
      if((running||resist)&&t>=nextBeat){
        nextBeat=t+.74-.27*force;beats++;beatAt=t;pulse(g,.09+.27*force,72);effect(3,.2+.42*force);
      }
      // The choice, from 29 s: B lets him go. Taps and silence both keep her holding on.
      if(resist){
        idle=tapped?0:idle+dt;stillFor=idle;
        if(t>=29&&letGo){released=t;sound(4,.66);pulse(g,.2,58)}
      }
      // The harder she runs, the further the strand stretches (the rush shot's dolly zoom).
      if(t>=18.62&&t<22.9)dolly=Math.min(1,dolly+dt*force*.42);
      if(released>=0&&old<released+.37&&t>=released+.37)pulse(g,.2,58);
    }
    const make=(who,dna,age)=>{
      const a={who,dna,age,x:0,y:0,z:0,yaw:0,anim:0,mvf:0,spd:0,k:0,seed:people.length*.71,ph16:0,d16:-9,v16:0};
      people.push(a);return a;
    };
    const islandWear=(dna,age,married=true)=>Object.assign(dna,{islandBorn115:true,hhOriginalWear:true,hhOriginalMarried:married,
      hhOriginalRole:'walker',hhOriginalAge:age,mix118:0,out:originalWearPlainOutfits()});
    const younger=32;
    const ralena=make('Ralena',islandWear({...town.dna,hair:{...town.dna.hair,col:0},uid:991700},younger),younger);
    // Always the same three people in the same clothes: what somebody generic wears is drawn from their number (032 isw117Generic), and a new number every time dressed them anew in
    // every game. These are the numbers of the pictures Jessie has seen (tests/raid-look.cjs, 29 Dec 2026): his pale strap and dark rush skirt, her woven shawl, her husband's brown strap.
    const NUMBER={father:92027,sister:92025,brother:92028};
    const kin=(id,sex)=>castDNA112('memory.'+id,sex,{skinRGB:town.dna.skinRGB,uid:NUMBER[id]});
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
    // The second sound to come back to her: the night's insects in the scrub behind the strand.
    const cicada=new Audio('audio/amb/night-insects.mp3');cicada.loop=true;cicada.preload='auto';
    const scrub={x:0,y:SEA+1,z:0};insects=island.mix.add(cicada,scrub,30,.18);if(insects)insects.vol=0;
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
        voices[i]=buf;mouths[i]=voiceEnvelope(buf);ready++;peak=Math.max(peak,voices.filter(Boolean).length);
        if(i===index&&!source&&local<buf.duration)play();
      }catch(e){error=e.message}
      finally{pending.delete(i)}
    }
    /* Her people, made behind the dark the supper opens with, and asked for once more while the table still talks, should any have been let go: until 28 Dec 2026 a phone made all nine of them again in every picture of
       the raid (055zzzo, docs/PERFORMANCE.md). First whoever is seen first */
    const near=()=>!closed;
    function meet(){const A=HH.phoneFaces16;if(!A||!A.ahead)return;A.ahead([father,raider,sister,brother,...pale].map(p=>({dna:p.dna,age:p.age,when:near})).concat({dna:ralena.dna,age:ralena.age,measures:true,when:near},{dna:raider.dna,age:raider.age,detail:A.FAR,when:near}));/* he rows away, farther than his model is drawn: his plain body has to be there by then, or it was made in the middle of the memory (25 ms, 29 Dec) */dress();job=setTimeout(scout,2500)}   // and the strand it happens on is looked for in the first seconds: whoever skipped the supper waited for all of it in one picture (86 ms, 29 Dec)
    /* and what they wear is cut in the first minutes of the supper, a thousandth or two a picture: until it is, the clothes they had before show, and a body nobody needs is made to wear them */
    function dress(){if(typeof WEAR16!=='undefined'&&WEAR16.usable()){const w=WEAR16.setOf(raider.dna,raider.age,'everyday');if(w)WEAR16.take(w.set,w.slug,0)}/* his sewn clothes are fetched beforehand too */const G=typeof GARB16!=='undefined'?GARB16:null;if(G&&G.early){for(const p of [father,raider,sister,brother])G.early(p.dna,p.age,PEOPLEHAIR16.fileOf(p.dna,p.age));G.early(ralena.dna,ralena.age,PEOPLEHAIR16.fileOf(ralena.dna,ralena.age))}}
    function warm(){scout();prime();load(0);load(1);meet()}
    function silence(){if(source){source.stop();source.disconnect();source=null}}
    function play(){
      silence();
      if(document.hidden||!S.volume||!voices[index]||!master||AC.state!=='running')return;
      source=AC.createBufferSource();source.buffer=voices[index];source.dry16=true;source.connect(bus||master);
      startedAt=AC.currentTime;anchor=local;source.start(0,local);spoken|=1<<index;
    }
    function visibility(){
      if(!started||closed)return;
      if(document.hidden){silence();stopLayers();water.pause();cicada.pause()}
      else if(!finished){play();water.play().catch(()=>{});cicada.play().catch(()=>{})}
    }
    document.addEventListener('visibilitychange',visibility);
    function begin(){
      // Test harnesses may jump from preparation directly to the first shot.
      while(!set){const q=search.next();if(q.done)set=q.value}
      berth();
      started=true;night.marine16.far=24;prime();load(0);load(1);sound(0,.72);
      foam.x=set.x-set.u*9;foam.z=set.z-set.v*9;
      water.play().catch(()=>{});cicada.play().catch(()=>{});
    }
    function step(dt,g,press=false,tap=false,release=false){
      if(finished||document.hidden)return;
      drive=press?1:clamp((-(g?.axes?.[1]||0)-.18)/.82,0,1);
      const aNow=!!(g?.buttons?.[0]?.pressed||g?.buttons?.[0]?.value>.5);
      // Latched until a step that moves the clock: the voice clock can stand still for a step, and one press of B
      // must never be lost on it.
      if(tap||aNow&&!aWas)tapLatch=true;aWas=aNow;
      const bNow=!!(g?.buttons?.[1]?.pressed||g?.buttons?.[1]?.value>.5);
      if(release||bNow&&!bWas)letLatch=true;bWas=bNow;
      if(prelude>0){
        if(!(played&1)&&layers[0]&&prelude>4)sound(0,.72,6-prelude);
        fireLevel(.3*(1-ramp(6-prelude,0,3.2)));   // the supper fire still under the sea, fading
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
        if(++index>=clips.length){finished=true;stopLayers();water.pause();cicada.pause();dropEdges();duck(1);flash='';return}
        load(index+1);play();
      }
      perform(lastClock,g);
      // The broken memory: the hotspot returns, then the present, each leaving the edges darker.
      const t=clock,presentAt=released>=0&&released<61?released+2.75:64.9;
      const was=flash;
      flash=t>=BLADE_AGAIN&&t<BLADE_AGAIN+FLASH?'blade':t>=presentAt&&t<presentAt+PRESENT?'present':'';
      level=(t>=BLADE_AGAIN+FLASH)+(t>=presentAt+PRESENT)+(t>=69.1);
      if(flash!==was){
        if(flash==='blade'){effect(1,.62);duck(.22)}
        else if(flash==='present')duck(.3);
        else duck(1);
      }
      // Tunnel vision: the edges close in with her effort and pulse with her heart.
      edgeBase=EDGE[level];
      const tunnel=flash?0:(running16(t)?.2*force:0)+.1*Math.exp(-(t-beatAt)*6)*(t<69?1:0);
      edges(flash==='blade'?.78:flash==='present'?0:Math.round(Math.min(.86,edgeBase+tunnel)*25)/25,!!(flash||was));
      // Auditory exclusion: while she fights, her sister's and brother-in-law's pleas go dull; they come back clear
      // when she stops. The blade cut takes the top off everything.
      // Surfacing (Jessie, 22 Dec): once she lets go (or at the last look, if she never does) the world comes back one
      // sound at a time, the way people describe hearing return after the peak of a threat: the surf, then the
      // insects, then the voices clearing. On the fought route the voices stay clear for her own last lines.
      const back=released>=0?released:67.5,clearing=released>=0?ramp(t,back+4.4,back+6.4):1;
      hear(flash==='blade'?700:(index===4||index===5)&&released<0&&force>.35?1100:
        released>=0&&clearing<1?Math.round(900*Math.pow(20000/900,clearing)/100)*100:20000);
      night.marine16.far=24-2.2*Math.min(level,2);
      // When the Pale come everything goes quiet: the surf falls away until the last look.
      const quiet=.82*ramp(t,20.5,24.5)*(1-ramp(t,back+.4,back+2.4));
      surf.vol=Math.max(0,(.09+.1*ramp(t,10,24))*(1-quiet)-.13*ramp(t,73,82))*(flash?0:1);
      fireLevel(flash==='present'?.5:.3*ramp(t,74,81.6));
      if(insects){insects.vol=Math.max(0,.13*ramp(t,back+2.4,back+4.4)-.13*ramp(t,73,82))*(flash?0:1);scrub.x=ralena.x;scrub.y=ralena.y+1;scrub.z=ralena.z}
      // The colour goes out of the world as she gives in to their arms, or as the last look takes him.
      drain(flash==='present'?1:1-.62*Math.max(released>=0?ramp(t-released,.54,2.05):0,ramp(t,69,78)));
      const lines=clips[index][3];caption='';
      for(const cue of lines)if(local>=cue[0])caption=cue[1];
    }
    const target={x:0,y:0,z:0};
    function point(p,r,f,h=0){
      p.x=set.x+set.v*r-set.u*f;p.z=set.z-set.u*r-set.v*f;p.y=c117Gy(p.x,p.z)+h;
    }
    // Feet follow the ground (Jessie, 22 Dec: "they're sliding"). The walk cycle used to run on the clock whatever the
    // body did. Now each person's gait phase advances by the distance they actually moved, at the rig's own stride for
    // that speed, backwards when they move backwards. A cut (a jump of over 1.2 m) does not count as a step.
    function tugged(t){
      if(t<30)return 0;if(t>=69)return 1;
      const q=(t-30)/1.6,tug=Math.min(1,(q-Math.floor(q))/.55);
      return Math.min(1,(Math.floor(q)+smooth(tug))/24.4);
    }
    function put(p,r,f,a,pose){
      const ox=p.x,oz=p.z;
      point(p,r,f);p.yaw=set.a+a;p.pose=pose;p.k=clock;
      const dx=p.x-ox,dz=p.z-oz,d=Math.hypot(dx,dz),dt=clock-p.d16;
      if(dt>0&&dt<.3&&d<1.2){
        p.v16+=(d/dt-p.v16)*Math.min(1,dt*9);
        p.ph16+=(dx*sin(p.yaw)+dz*cos(p.yaw)>0?-1:1)*d*(typeof gait99StrideK==='function'?gait99StrideK(p.v16):2.6);
      }else if(!(dt>=0&&dt<.3))p.v16=0;
      if(dt)p.d16=clock;
      p.spd=p.v16;p.mvf=Math.min(1,p.v16/1.2);p.anim=p.ph16+p.seed;p.talk=!!caption&&(index===2||index===5?p===sister:index===4?p===brother:p===ralena);
      C117.cast.push(p);
    }
    // The boat he came in (Jessie, 24 Dec: "You should be able to see the man who killed avela rowing away as the pale ones
    // come"). It lies afloat off the strand from the start, bow along the shore. He wades out to it, shoves it off, and
    // rows across her sight and out to sea while the Pale close on Avela; at her last look his lamp is a speck far out on the water. A ship's small boat [S]: the batel took
    // people to and from a beach the ship could not reach. [G] one man at two oars; the lantern at his feet; his pace.
    const skiff={on:false,r:0,f:0,wr:0,wf:0,w:0,s:0,at:1e9,go:1e9,x:0,z:0,yaw:0,M:null},SK=.72,OUT=73.2,seat=[0,0,0],berthed={r:0,f:0};
    // Along the strand past Avela, bending out to sea; straight on from 14 m.
    function lane(s){const q=Math.min(s,14),o=s-q;berthed.r=skiff.r-14*(1-Math.exp(-q/14))-.368*o;berthed.f=skiff.f+.2*q+.024*q*q+.872*o;return berthed}
    function berth(){
      skiff.on=false;if(typeof W117!=='function'||typeof c117Pt!=='function')return;
      const w=skiff.w=W117(),deep=(r,f)=>w-c117Gy(set.x+set.v*r-set.u*f,set.z-set.u*r-set.v*f);
      const trees=[];for(const tr of treeCanopies)if(!tr.felled&&hypot(tr.x-set.x,tr.z-set.z)<44)trees.push(tr);   // the lane never leaves that circle; asking the whole island's trees 2,000 times took 21 ms in the picture the memory begins with
      let best=30,R=0,F=0;
      for(let r=5;r<=8.5;r+=.5)for(let f=7;f<=15;f+=.5){
        if(!(deep(r,f)>=.45))continue;
        let c=abs(f-11)+.7*abs(r-6.5);skiff.r=r;skiff.f=f+.7;
        for(let s=0;s<=18&&c<best;s++){
          const q=lane(s);if(!(deep(q.r,q.f)>.5))c+=8;
          const x=set.x+set.v*q.r-set.u*q.f,z=set.z-set.u*q.r-set.v*q.f;
          for(const tr of trees)if(abs(tr.x-x)<2&&abs(tr.z-z)<2)c+=9;
        }
        if(c<best){best=c;R=r;F=f+.7;skiff.on=true}
        break;   // the first water deep enough on this line
      }
      skiff.r=R;skiff.f=F;skiff.wr=R+1.6;skiff.wf=F-.85;skiff.at=5.85+hypot(skiff.wr-.09,skiff.wf-6.37)/1.15;skiff.go=skiff.at+1.9;
    }
    function boat(t){
      if(!skiff.on||t>=OUT)return false;
      const row=Math.max(0,t-skiff.go),shove=ramp(t,skiff.at+.2,skiff.at+1.7);
      gesture.row=row*2.17;                                     // about 21 strokes a minute
      // It runs on between strokes: fastest as the blades come out.
      skiff.s=.9*shove+.95*(row-1.1*(1-Math.exp(-row/1.1)))-.095*(sin(gesture.row+.9)-sin(.9))*Math.min(1,row);
      const q=lane(skiff.s),r=q.r,f=q.f,n=lane(skiff.s+.3),dr=n.r-r,df=n.f-f;
      skiff.x=set.x+set.v*r-set.u*f;skiff.z=set.z-set.u*r-set.v*f;
      skiff.yaw=c117Yaw(set.v*dr-set.u*df,-set.u*dr-set.v*df);
      const M=skiff.M=c117TRS(skiff.x,skiff.w+.02+sin(t*1.3)*.03,skiff.z,skiff.yaw,sin(t*.9)*.015+.02*sin(gesture.row),sin(t*1.1)*.03,SK);
      c117Put('longboat',M);const H=C117.LB;
      if(H)for(const side of [-1,1]){
        const p=H.pt(.36,1,side),live=row>0&&t<OUT,reach=cos(gesture.row),in_=sin(gesture.row);
        const swing=live?.62*reach:1.2,dip=live?(in_>0?.27:-.03):-.03;
        c117Put('oar',mM(mM(M,mT(p[0],p[1]+.12,p[2])),mM(mM(mRy(side>0?swing:PI-swing),mRz(-dip)),mT(-.72,0,0))));
      }
      if(H){
        const l=c117Pt(M,[0,H.sheer(.1)-.06,H.pt(.1,1,1)[2]]);   // on the stern bench, before him: it lights him, and it is what she sees last
        c117Put('lantern',c117TRS(l[0],l[1],l[2],skiff.yaw,0,0,.62));
        // the flame, and the damp air lit round it
        c117Put('glow',c117TRS(l[0],l[1]+.13,l[2],0,0,0,.42),SKIFF_FLAME);c117Put('glow',c117TRS(l[0],l[1]+.13,l[2],0,0,0,1.3),SKIFF_HALO);c117Put('glow',c117TRS(l[0],l[1]+.13,l[2],0,0,0,3.4),SKIFF_AIR);
        c117Light(l[0],l[1]+.42,l[2],3.6,amber,1.5,true);
      }
      return !!H;
    }
    const eye={},still={dead:true,lid:1};
    // Their faces too (the reference: all three faces are the scene). The captured performance, sampled into a pooled
    // object per person (no allocation per frame); the jaw is left to the voice while they speak.
    const holdFace=[{},{}];
    function plead(p,slot,key,time,weight){
      const C=typeof CAPF!=='undefined'&&typeof CAPK!=='undefined'&&typeof BFACE!=='undefined'&&BFACE.cap&&CAPF[key];
      if(!C||C.f.length<2){p.face=null;return}
      const n=C.f.length,per=(n-1)/C.fps,ph=(time+slot*7.3)%(2*per),x=(ph<per?ph:2*per-ph)*C.fps;
      const i=Math.min(n-2,Math.floor(x)),u=x-i,a=C.f[i],b=C.f[i+1],out=holdFace[slot];
      for(let j=0;j<CAPK.length;j++){
        const key=CAPK[j];
        if(p.talk&&(key==='jaw'||key==='part'||key==='press'||key==='lipsOut'))delete out[key];
        else out[key]=(a[j]+(b[j]-a[j])*u)*weight;
      }
      p.face=out;
    }
    // One night, start to end (Jessie, 22 Dec: the warm opening was afternoon light, then it "randomly goes night").
    // The warmth comes from the lamp she carried down to the canoe (aulin, a clay oil lamp: KEILAN72 objects), not from
    // the sun. She sets it on the sand and it keeps burning there through everything that follows. Built once.
    const evening={...night,amb:.26,lens16:.86,marine16:{near:2.6,far:27,color:night.marine16.color,veil:.5}};
    const hull={},lamp={},LAMP_FLAME={add:true,tint:[1,.6,.28],a:.5},SKIFF_FLAME={add:true,tint:[1,.66,.32],a:.95},SKIFF_HALO={add:true,tint:[1,.52,.2],a:.16},SKIFF_AIR={add:true,tint:[1,.5,.2],a:.05};
    // The canoe and the lamp stay where they were left for the whole memory (they used to vanish after the opening).
    // Both sit clear of every path: his walk off (+r), the Pale closing on him (landward of 6.1 m), the family behind her.
    function drawShore(){
      point(hull,-1.9,7.2);
      c117Put('canoe18',c117TRS(hull.x,hull.y-.12,hull.z,set.a+PI/2));
      point(lamp,-1,5.7);
      c117Put('bowl16',c117TRS(lamp.x,lamp.y,lamp.z,0,0,0,.55));
      c117Put('glow',c117TRS(lamp.x,lamp.y+.09,lamp.z,0,0,0,.14),LAMP_FLAME);
      c117Light(lamp.x,lamp.y+.35,lamp.z,3.4,amber,1.2,true);
    }
    function frame(h){
      const t=clock;
      BODY16.t=t;BODY16.stride=stride;BODY16.prelude=prelude>0;BODY16.at=typeof performance!=='undefined'?performance.now():0;
      for(const e of crowd)C117.hid.push(e);
      if(prelude>0){
        const u=6-prelude;
        put(ralena,-.68,5,-1.44,'expecting16');put(father,.62,5.08,1.51,'laugh16');
        ralena.k=father.k=u;
        HH.encounterTakes.face(father,'happy',u,.86,0);
        HH.encounterTakes.face(ralena,'happy',u,.55,0);
        drawShore();
        lens('canoe',-.97,2.42+(S.reduce?0:.36*ramp(u,0,6)),1.29,.02,5,1.13);
        c117Light(eye.x,eye.y+.48,eye.z,4,amber,.62,false);
        return evening;
      }
      drawShore();
      if(flash==='blade'){
        // The hotspot, again: the steel, the arm, his hand going to his throat. Nobody else is there.
        // In slow motion: about 0.4 s of the cut stretched over the 0.7 s flash.
        const k=3.95+.3*clamp((t-BLADE_AGAIN)/FLASH,0,1);
        put(ralena,0,-6.35,0,'witness16');put(father,0,6.1,PI+.18,'loss16');father.k=k;father.face=null;
        put(raider,.09,6.37,PI+.18,'seize16');raider.k=k;raider.held=steel;raider.look=null;raider.airborne=false;
        lens('blade',.98,4.95,1.38,0,6.1,1.42);   // closer than the first time: the hands at his throat
        c117Light(raider.x+set.v*1.6,raider.y+1.7,raider.z-set.u*1.6,2.5,sky,.69,false);
        c117Light(father.x-set.u*1.96,father.y+2.4,father.z-set.v*1.96,4.5,sky,1.58,false);
        night.lens16=.56;
        return night;
      }
      const since=released<0?-1:t-released;
      gesture.rest=ramp(since,.54,2.05);
      gesture.tap=since>=0&&since<.74?sin(since*PI/.37)**2:0;
      gesture.force=force;
      // They haul her back in tugs, about one every 1.6 s: a heave and a stumble, then a pause as she fights. (It used
      // to be one smooth glide, which read as sliding.)
      // Once she lets go there is nothing to fight: they back away steadily with her held between them.
      const q=Math.max(0,t-30)/1.6,tug=Math.min(1,(q-Math.floor(q))/.55),reach=ramp(t,25.2,29);
      let haul=tugged(t);
      if(released>=0&&t<69){const from=Math.max(30,released),h0=tugged(from);haul=t<from?haul:h0+(1-h0)*smooth((t-from)/(69-from))}
      gesture.heave=t>=30&&t<69&&released<0?sin(PI*tug):0;
      const f=-6.35+runDist-haul*(runDist+.45)+.28*force*reach*(1-ramp(t,69,72))-.22*gesture.rest;
      put(ralena,0,f,0,t<11.65?'witness16':t<24.4?null:'wrench16');
      if(t>=11.65&&t<25.4){
        ralena.anim=ralena.ph16=stride;ralena.spd=runLook;ralena.mvf=Math.min(1,runLook/1.8);
      }
      // Not the player's body: chase16 would hand her the player's own crouch and jump (055x reads P and the pad).
      ralena.chase16=false;
      // The sand slips under her feet. Running changes the stride but never closes the gap.
      put(father,0,6.1,PI+.18,'loss16');
      HH.encounterTakes.face(ralena,t<58?'scared':'sad',t,t>4?.96:.6,0);
      if(ralena.face&&ralena.talk)ralena.face.jaw=(t>4.9&&t<73?.86:.35)*(.66+.34*sin(t*16));
      father.face=t>=7?still:null;
      // After the blade he walks off, unhurried, wades out to his boat and rows away (Jessie, 24 Dec). The steel stays in his
      // hand until he needs both. On a strand with no water deep enough beside it he walks on until the haze takes him, as he
      // did before (22 Dec: he used to vanish mid-shot at 12.8 s).
      {
        const u=Math.max(0,t-5.35),d=u<1?.5*u*u:u-.5;   // eases off from standing, then a steady 1.15 m/s
        const afloat=boat(t),q=afloat?lane(skiff.s):null;
        // To the stern of his boat, and then with it.
        const r=!afloat?.09+1.15*d:t<skiff.at?.09+(d*1.15)/hypot(skiff.wr-.09,skiff.wf-6.37)*(skiff.wr-.09):skiff.wr+q.r-skiff.r;
        const fw=!afloat?Math.min(9.3,6.37+.3*d):t<skiff.at?6.37+(d*1.15)/hypot(skiff.wr-.09,skiff.wf-6.37)*(skiff.wf-6.37):skiff.wf+q.f-skiff.f;
        if(afloat&&t>=skiff.at+1.7){                      // aboard: on the middle thwart, facing the stern
          const H=C117.LB;seat[1]=H.sheer(.5)-.17;seat[2]=H.pt(.5,1,1)[2];const at=c117Pt(skiff.M,seat);
          put(raider,r,fw,0,'oars16');raider.x=at[0];raider.y=at[1];raider.z=at[2];raider.yaw=skiff.yaw+PI;raider.airborne=true;raider.held=null;
          // He watches her: his head turns toward the strand as the boat swings.
          let a=c117Yaw(father.x-at[0],father.z-at[2])-raider.yaw;a=Math.atan2(sin(a),cos(a));raider.look=clamp(a,-.8,.8);
        }else if(afloat){
          const to=Math.atan2(skiff.wr-.09,skiff.wf-6.37);   // the way he walks; then round to put his weight on the stern
          put(raider,r,fw,PI+.18+(to-PI-.18)*ramp(t,5.2,6.36)+(-1.35-to)*ramp(t,skiff.at-.5,skiff.at+.2),t<5.76?'seize16':t>=skiff.at?'shove16':null);
          raider.look=null;raider.airborne=false;if(t>=skiff.at)raider.k=ramp(t,skiff.at+.2,skiff.at+1.7);
          raider.held=t<skiff.at?steel:null;
        }else if(!skiff.on&&r<34){
          put(raider,r,fw,PI+.18-1.49*ramp(t,5.2,6.36),t<5.76?'seize16':null);
          raider.held=steel;
        }
      }
      if(t>=19.5){
        // Her sister's husband comes up behind her, her sister at her right (the reference board).
        const gap=1-reach,follow=f-gap*2.8;
        put(brother,.03+gap*.9,follow-.36,-.06,t<28.1?null:'hug16');
        put(sister,.43+gap*1.5,follow-.08,.95*reach,t<28.1?null:'pullArm16');
        plead(sister,0,t<58?'scared':'sad',t,.9);plead(brother,1,'scared',t,.7);
      }
      if(t>=19.7)for(let i=0;i<pale.length;i++){
        const p=pale[i],angle=i*1.27,r=.66*cos(angle),d=.65*sin(angle),u=clamp((t-20-i*1.31)/6.7,0,1);
        // Enter along the strand, parallel to the surf.
        const x=(i%2?1:-1)*(6.3+i*.59)*(1-u)+r,z=6.1+d-(1-u)*(.49+i*.62);
        p.pale.ph=t*9+i;p.pale.act.t=t+i;
        put(p,x,z,c117Yaw(-x,6.1-z),u>=1?'hunger16':null);
        if(u>=1)p.k=t+i*1.6;
      }
      // Whoever is speaking opens their mouth with their own recorded voice (Ralena, her sister, her sister's husband).
      for(const p of people){
        if(p.face===mouthFace&&!p.talk)p.face=null;
        if(!p.talk||!voices[index])continue;
        const v=voiceJaw(mouths[index],local);if(v<0)continue;
        if(!p.face){mouthFace.jaw=0;p.face=mouthFace}
        p.face.jaw=v*(p===ralena?(t>4.9&&t<73?.86:.42):.6);
      }
      function lens(name,x,z,height,r,d,y){
        if(name==='rush')z-=.81-1.0*smooth(dolly);   // dolly in on her shoulder while the lens widens (below)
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
        // Handheld: a breathing drift, harder with her effort, kicked down on each heartbeat. The target moves less
        // than the eye, so it reads as a hand holding the camera, not the world shaking.
        if(!S.reduce&&name!=='canoe'){
          const a=.005+(running16(t)?.03*force:0)+(flash==='blade'?.016:0)+(t>=3.74&&t<4.9?.024*Math.exp(-(t-3.74)*4.5):0),kick=-.03*Math.exp(-(t-beatAt)*14)*(t<69?1:0);
          const ox=a*(sin(t*11.3)+.5*sin(t*23.7)),oy=a*.7*sin(t*13.9+1)+kick,oz=a*.6*sin(t*9.1+2);
          eye.x+=ox;eye.y+=oy;eye.z+=oz;target.x+=.55*ox;target.y+=.55*oy;target.z+=.55*oz;
        }
        h.camera(eye.x,eye.y,eye.z,target);
      }
      // Match her lifted hand at supper to the hand she raises here.
      const guide=S.reduce?0:1;
      if(since>=0&&since<2.7)lens('safe',-1.19,f+1.67,1.32,-.13,f,1.05);
      else if(t<1.15)lens('witness',.18,-6.02,1.38,0,6.1,.93);
      // Her face while she freezes, the camera creeping in on it until the blade (Jessie, 22 Dec).
      else if(t<2.65)lens('freeze',.16,f+1.3-.5*guide*smooth((t-1.15)/1.5),1.4,0,f,1.38);
      else if(t<5.4)lens('blade',1.13-.21*guide*ramp(t,2.65,5.4),4.95,1.38,0,6.1,1.2);
      else if(t<9.5)lens('shock',-.25,f+.98-.25*guide*ramp(t,5.4,9.5),1.36,0,f,1.36);
      // Low on the sand beside him, her lamp beyond (24 Dec): his heart is still going, and the black sand cannot take it fast enough.
      else if(t<11.55)lens('sand',1.24-.12*guide*ramp(t,9.5,11.55),5.2,.5,-.05,5.52,.02);
      else if(t<13.3)lens('fall',-.52,f-.81,1.34,0,6.1,.44);
      else if(t<18.62)lens('run',1.65-.36*guide*force,f+1.02,1.16,0,f,1.07);
      else if(t<22.9)lens('rush',-.57,f-1.39,1.83+.028*guide*force*sin(stride*2),0,6.1,.44);
      else if(t<25.4)lens('warning',-1.64,f-1.54,1.31,-1.54,f-2.8,1.16);
      // Over Avela, past the first of the Pale: the man who did it, pulling away with his lamp and looking back (24 Dec).
      // Her sister's "They'll kill you" lies over it.
      else if(skiff.on&&t>=26.9&&t<29.4){
        const q=lane(skiff.s),r=q.r,z=q.f,b=guide*ramp(t,26.9,29.4);
        const k=3/(z-3.1);point(target,r*.8,z,0);   // the line to the boat passes a hand's breadth clear of the Pale at his side
        lens('oars',(1.2-k*r)/(1-k)-.14*b,3.1+.1*b,.86,r*.8,z,skiff.w+.42-target.y);
      }
      else if(t<31)lens('catch',1.66,f+1.19,1.42,0,f-.19,1.04);
      // Over her shoulder, her hand straining toward his body and the Pale standing over it (reference frame 7).
      else if(t<37)lens('reach',-.64,f-.28,1.52,-.05,6.1,.5);
      else if(t<45.9)lens('struggle',-2.84,f-.54,.74,0,f,.71);
      else if(t<55.85)lens('pull',1.38,f+1.34,1.33,.26,f,1.09);
      // Close on the three faces, hers in front, theirs at her shoulders (reference frames 6 and 9).
      else if(t<63.4)lens('hold',-.52,f+.98,1.36,.06,f+.18,1.3);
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
      // The rush: subject size held (distance × lens constant) while the strand behind him stretches away.
      night.lens16=shot==='oars'?.56:t<2.65?.46:shot==='rush'?.45+.38*smooth(dolly):t>=69.1&&t<73.2?.68:1;
      return night;
    }
    // Jessie, 20 Dec: a long hold of Y skips the memory. It ends as if the last take had played,
    // so the supper picks up at Ralena's refusal exactly as it does after the full memory.
    function skip(){if(!started||finished)return;skipped=true;finished=true;index=clips.length;stopLayers();silence();water.pause();cicada.pause();caption='';flash='';dropEdges();duck(1)}
    function close(){closed=true;stopLayers();layers.length=0;fx.length=0;clearTimeout(job);water.pause();cicada.pause();silence();dropEdges();document.removeEventListener('visibilitychange',visibility);voices.length=0}
    return {warm,meet,begin,step,frame,close,skip,whisperAtTable,
      // NIGHT16 (055zzzzz1) scores the memory on its own clock: read every frame, so plain values, no trace object.
      get clock(){return clock},get force(){return force},get released(){return released},get finished(){return finished},get closed(){return closed},get flashing(){return flash},
      get result(){return skipped?'skipped':released<0?'fought':'yielded'},
      get prompt(){return clock>=11.65&&clock<24.4?'Run to Avela':clock>=25&&clock<69&&released<0?(clock>=29?'Save him':'Fight them'):''},
      // The two-button choice is open: Save him (taps) or Let him go (B).
      get choosing(){return started&&!finished&&clock>=29&&clock<69&&released<0},
      get tapping(){return started&&!finished&&clock>=25&&clock<69&&released<0},
      get text(){return caption},get name(){return clips[index]?.[2]},
      get active(){return started&&!finished},get started(){return started},
      // 055zzzk draws the supper from Ralena's seat while this is true (the present cutting in).
      get present(){return started&&!finished&&flash==='present'},
      get skiff(){return skiff},
      trace(){return {drain:drainV,muffle,hearing,insects:insects?insects.vol:-1,surfVol:surf?surf.vol:-1,runDist,runV,runLook,index,local,clock,shot,spoken,set,ready,peak,error,prelude,force,stride,efforts,released,beats,whisper,played,skipped,
        flash,level,heard,far:night.marine16.far,edge:vig?+vig.style.opacity:-1,edgeBase,steps:lastStep,taps,energy,dolly,muffle,
        lens:night.lens16}}};
  }
  return {create,clips,gesture,body:{state:BODY16,apply:ralenaBody,snap:snapA,lungs},mouth:{envelope:voiceEnvelope,jaw:voiceJaw,lead:MOUTH_LEAD,ease:FACE_EASE}};   // gesture: read by the struggle poses; the pose lab sets it to pose them
})();
