/* See docs/ENCOUNTER-MOTION.md. Use the captured finger joints on the
   existing rig. Image-space tool paths are not world-space arm motion. */
HH.encounterTakes=(()=>{
  const slots=Array.from({length:3},()=>({hands:[null,new Float32Array(20)],wrists:[.16,.16]}));
  function grip(o,source,u,slot){
    const c=PALE_FEED_DATA.hands[source],x=clamp(u,0,1)*(c.frames.length-1);
    const i=Math.floor(x),a=c.frames[i],b=c.frames[Math.min(i+1,c.frames.length-1)];
    const out=slots[slot],f=out.hands[1],k=x-i;
    for(let j=0;j<20;j++)f[j]=a[3+j]+(b[3+j]-a[3+j])*k;
    const roll=a[2]+(b[2]-a[2])*k;
    out.wrists[1]=.16+clamp(roll,-.65,.65)*.24;
    o.paleCaptureHands=out.hands;o.paleCaptureWrists=out.wrists;o.paleCaptureWeight=.88;
  }
  // IMG_2533, 3.30..4.00, 100 ms spacing. Hand-keyed from the
  // wrist's screen height. The two obscured samples hold the apex.
  const wristY=[111,90,83,92,159,218,204,197];
  function stroke(k){
    const x=clamp(k*5,0,7),i=Math.min(Math.floor(x),6);
    return (wristY[i]+(wristY[i+1]-wristY[i])*(x-i)-83)/135;
  }
  // Mirror the recorded reach to the weapon arm. Keep the contact
  // position from the paired animation. Only use the *change* in bend
  // and trunk angle, since the performer was starting from a squat.
  const body=PALE_FEED_DATA.clips.prepareBody;
  function accent(A,k,w){
    if(!w)return;
    const x=clamp((k-1)*36,0,36),i=Math.floor(x),a=body.frames[i],b=body.frames[i+1];
    const delta=j=>a[j]+(b[j]-a[j])*(x-i)-body.frames[0][j];
    const lift=k<1?1-stroke(k):0;
    A.ra+=w*(lift*.23+delta(6)*.36);
    A.rf+=w*(lift*.14+delta(7)*.44);
    A.rz-=w*(lift*.08+clamp(delta(8),-.3,.3)*.25);
    const mass=w*(typeof S!=='undefined'&&S.reduce?.45:1);
    A.T1[0]+=mass*(delta(0)*.32-.075*stroke(k));
    A.T1[1]-=mass*delta(1)*.45;
    A.H1[0]-=mass*.095*stroke(k-.12);
  }
  HH.on('poseBones:pose',(A,D,dn,o)=>{
    if(!o)return;
    if(o.grip16)grip(o,o.grip16.source,o.grip16.u,o.grip16.slot);
    else if(o.player63&&CB.ex?.ol119&&!o.viewmodel63&&!o.armsOnly63){
      const t=CB.ex.t,h=OL119_STAB.hits,d=OL119_STAB.dur;
      grip(o,CB.ex.ol119.back||CB.ex.ol119.down?'2532':'2531',t/d,2);
      // Run each accent about the game's existing hit marker, with
      // zero influence at the midpoint between two consecutive blows.
      for(let j=0;j<h.length;j++){
        const mid=h[j]*d,start=j?(h[j-1]*d+mid)/2:.16,end=j+1<h.length?(mid+h[j+1]*d)/2:1.34;
        if(t<start||t>end)continue;
        const k=1+(t-mid)/(t<mid?mid-start:end-mid);
        accent(A,k,clamp(Math.min(k,2-k)*2.5,0,1));break;
      }
    }
  },{id:'encounter16/tool-hand',owner:'codex',order:99200});
  // Retain only the entry, contact and withdrawal of one thrust. Both
  // performers hit the same mark. Never play the rest of the execution.
  function stab(A,D,k,victim,reverse){
    const clip=victim?(reverse?'stabbedBack':'stabbedFront'):(reverse?'stab':'stabFront');
    const mark=victim?.5:.465;
    const reach=k<.4?.16+.18*k/.4:.34+(mark-.34)*stroke(k);
    // Check the momentum at the mark, then let the elbow fold.
    const time=k<=1?reach:mark+(.6-mark)*(.8*(k-1)+1.28*(1-stroke(k)));
    const weight=clamp(Math.min(k*4,(2-k)*2.8),0,1);
    an119Apply(A,null,clip,time,weight,null,D,false,'upper');
    if(!victim)accent(A,k,weight);
  }
  function face(c,role,time,weight,bruise){
    if(!BFACE.cap)return;
    const f=capSample(role,0,time,0);if(!f)return;
    for(let i=0;i<CAPK.length;i++){
      const key=CAPK[i];
      if(c.talk&&(key==='jaw'||key==='part'||key==='press'||key==='lipsOut'))delete f[key];
      else f[key]*=weight;
    }
    if(bruise)f.encounter16=bruise;
    c.face=f;
  }
  return {grip,stab,face};
})();
