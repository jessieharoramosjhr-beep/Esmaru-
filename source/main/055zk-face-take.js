/* IMG_2523: 30 Hz face estimates retargeted to 56 expression shapes and fine eye/lip controls.
   These are visual estimates, not 52 individually measured anatomical muscles. */
const PALE_FACE_CAPTURE = (() => {
  const D=PALE_FACE_DATA, clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
  const api={on:true,style:'heightened',err:null,keys:D.keys,clips:Object.keys(D.clips)};
  function sample(name,time,loop=false) {
    const c=D.clips[name]; if(!c)return null;
    const t=loop?((time%c.duration)+c.duration)%c.duration:clamp(time,0,c.duration);
    const p=t*c.fps,i=Math.min(c.frames.length-1,Math.floor(p)),j=Math.min(c.frames.length-1,i+1),a=c.frames[i],b=c.frames[j],q={};
    D.keys.forEach((key,k)=>{q[key]=a[k]+(b[k]-a[k])*(p-i);});
    if(loop&&t>c.duration-.4){const f=(t-c.duration+.4)/.4;D.keys.forEach((key,k)=>{q[key]+=(c.frames[0][k]-q[key])*f;});}
    return q;
  }
  function performance(name,time,enhance,uid=0,loop=false) {
    const q=sample(name,time,loop);if(!q)return null;
    if(enhance) {
      // A slight lag in one corner and a lingering smile; the rest of the performance stays captured.
      const lag=sample(name,time-.12,loop),held=sample(name,time-.22,loop),side=uid%2?'Left':'Right';
      q['mouthSmile'+side]=Math.max(q['mouthSmile'+side]*.25+lag['mouthSmile'+side]*.75,held['mouthSmile'+side]*.92);
      q.mouthSmileLeft=clamp(q.mouthSmileLeft*1.06);q.mouthSmileRight=clamp(q.mouthSmileRight*1.06);
    }
    return q;
  }
  function map(q,detail) {
    const avg=(a,b)=>(q[a]+q[b])*.5, f={};
    f.jaw=clamp(q.jawOpen*1.65,0,.8);f.smile=avg('mouthSmileLeft','mouthSmileRight')*.8-avg('mouthFrownLeft','mouthFrownRight')*.6;
    f.wide=avg('eyeWideLeft','eyeWideRight');f.lid=0;f.squint=0;
    f.brow=0;f.browIn=q.browInnerUp*.45;
    f.browUpL=q.browOuterUpLeft;f.browUpR=q.browOuterUpRight;
    f.browDnL=q.browDownLeft;f.browDnR=q.browDownRight;f.outer=0;
    const relative=k=>clamp((q[k]-D.calibration[k])/(1-D.calibration[k]));
    f.eyeCloseL=relative('eyeBlinkLeft');f.eyeCloseR=relative('eyeBlinkRight');
    f.squintL=relative('eyeSquintLeft')*.55;f.squintR=relative('eyeSquintRight')*.55;
    f.grin=detail?0:Math.max(0,f.smile)*.45;f.cheekUp=detail?0:avg('cheekSquintLeft','cheekSquintRight');
    f.puff=detail?0:q.cheekPuff;f.suck=0;f.press=detail?0:avg('mouthPressLeft','mouthPressRight');
    f.lipUp=detail?0:avg('mouthUpperUpLeft','mouthUpperUpRight')*.7;
    f.lipDown=detail?0:avg('mouthLowerDownLeft','mouthLowerDownRight')*.65;
    f.pout=q.mouthFunnel*.45;f.lipsOut=(q.mouthRollUpper+q.mouthRollLower)*.15;
    f.part=clamp(f.jaw*.45*(1-q.mouthClose));f.chinUp=q.mouthShrugLower*.6;
    f.dimple=avg('mouthDimpleLeft','mouthDimpleRight')*.6;f.crease=Math.max(0,f.smile)*.35;
    f.snarlL=q.noseSneerLeft*.65;f.snarlR=q.noseSneerRight*.65;f.flare=0;f.droop=0;f.fear=0;f.scrunch=0;f.sneer=0;
    for(const [field,L,R] of [['smile','mouthSmileLeft','mouthSmileRight'],['frown','mouthFrownLeft','mouthFrownRight'],
      ['cheek','cheekSquintLeft','cheekSquintRight'],['press','mouthPressLeft','mouthPressRight'],
      ['lipDown','mouthLowerDownLeft','mouthLowerDownRight'],['lipUp','mouthUpperUpLeft','mouthUpperUpRight']]) {
      f[field+'L']=detail?q[L]:0;f[field+'R']=detail?q[R]:0;
    }
    f.puffL=f.puffR=detail?q.cheekPuff:0;f.suckL=f.suckR=0;
    f._capture2523=q;
    return f;
  }
  const liveFaces=new WeakMap();
  function apply(dn,o,now,forced) {
    if(!api.on||!o.paleCapture)return;
    const C=o.paleCapture,lab=forced?PALE_CAPTURE.lab:null;
    if(PALE_CAPTURE_DATA.clips[C.clip]?.feedingTake)return;
    const named=PALE_CAPTURE_DATA.clips[C.clip]?.faceTake;
    const name=named || (C.clip==='grin'||C.clip==='beckon'?'faceSmile':C.clip==='rakeLeft'||C.clip==='rakeRight'?'faceFade':'faceRecognition');
    const c=D.clips[name],time=named?(lab.time==null?now-lab.t0:lab.time):now+(Number(dn.uid)||0)*.13;
    const enhance=lab?!lab.reference:api.style==='heightened';
    const cue=o.pale?.act?.faceTime;
    const directed=!forced && enhance && !S.reduce && Number.isFinite(cue);
    const track=directed?'faceCloseup':name;
    const q=performance(track,directed?cue:time,enhance,Number(dn.uid)||0,!named&&!directed);if(!q)return;
    if(!forced){
      let s=liveFaces.get(dn);
      if(!s || now-s.last>.4 || now<s.last){s={track};liveFaces.set(dn,s);}
      if(s.track!==track){s.from=s.q;s.start=now;s.track=track;}
      if(s.from){
        const t=clamp((now-s.start)/.2),w=t*t*(3-2*t);
        for(const key of D.keys)q[key]=s.from[key]+(q[key]-s.from[key])*w;
        if(t>=1)s.from=null;
      }
      s.last=now;s.q=q;
    }
    const mapped=map(q,BFACE.n>=56),weight=C.weight;
    for(const [k,v] of Object.entries(mapped))if(typeof v==='number')o.face[k]=(o.face[k]||0)*(1-weight)+v*weight;
    o.face._capture2523=q;
    const cg=k=>q[k]-D.calibration[k];
    const gazeL=[clamp(cg('eyeLookInLeft')-cg('eyeLookOutLeft'),-1,1),clamp(cg('eyeLookUpLeft')-cg('eyeLookDownLeft'),-1,1)];
    const gazeR=[clamp(cg('eyeLookOutRight')-cg('eyeLookInRight'),-1,1),clamp(cg('eyeLookUpRight')-cg('eyeLookDownRight'),-1,1)];
    const target=forced?0:clamp(o.pale?.look||0,-.6,.6)*.5;
    o.face.lx=(gazeL[0]+gazeR[0])*.5+target;o.face.ly=(gazeL[1]+gazeR[1])*.5;
    o.face._captureGaze=[gazeL[0]+target,gazeL[1],gazeR[0]+target,gazeR[1]];
    o.faceCapture={q,name:track,enhance,weight,forced};
  }
  const uniforms=faceUniforms;
  faceUniforms=function(pr,dn,age,o) {
    const r=uniforms.apply(this,arguments),f=o?.face,q=f?._capture2523,u=pr?.u;
    if(!u)return r;
    // Set these on every draw, including ordinary humans, so captured gaze cannot leak between people.
    if(u.uFaceA)gl.uniform4f(u.uFaceA,q?f.eyeCloseL:0,q?f.eyeCloseR:0,q?q.jawForward:0,q?1:0);
    if(u.uFaceGaze)gl.uniform4fv(u.uFaceGaze,q?f._captureGaze:[0,0,0,0]);
    if(u.uFaceLips)gl.uniform4f(u.uFaceLips,q?q.mouthRight-q.mouthLeft:0,q?q.jawRight-q.jawLeft:0,q?q.mouthRollUpper:0,q?q.mouthRollLower:0);
    if(q) {
      const st=FST.get(dn.uid),sm=st?.c?.smile||0;
      // Avoid applying a bilateral procedural smile/brow/squint on top of the measured sides.
      if(u.uX0)gl.uniform4f(u.uX0,BFACE.n<40?(f.eyeCloseL+f.eyeCloseR)*.5:0,f.wide,f.jaw*.85,BFACE.n>=56?0:Math.max(0,sm)*.75);
      if(u.uX1)gl.uniform4f(u.uX1,BFACE.n>=56?0:Math.max(0,-sm)*.7,BFACE.n<24?(f.browUpL+f.browUpR)*.5:0,BFACE.n<40?(f.browDnL+f.browDnR)*.5:0,q.browInnerUp*.35);
      if(u.uX2)gl.uniform4f(u.uX2,q.mouthPucker*.7,(q.mouthStretchLeft+q.mouthStretchRight)*.25,0,BFACE.n<40?(f.squintL+f.squintR)*.5:0);
    }
    return r;
  };
  HH.on('poseBones:pose',(A,D,dn,o)=>{const C=o?.faceCapture;if(!C)return;const q=C.q,w=C.weight,k=C.forced?1:.3;
    if(C.forced&&PALE_CAPTURE_DATA.clips[o.paleCapture.clip]?.faceTake){A.T1.fill(0);A.P0[0]=D.legLen;A.P0[1]=A.P0[2]=A.P0[3]=0;A.legs=[0,-.06,0,-.06];}
    A.H1[0]+=(q.headPitch*k-A.H1[0])*w;A.H1[1]+=(q.headYaw*k+(C.forced?0:(o.pale?.look||0)*.65)-A.H1[1])*w;
    A.H1[2]+=(q.headRoll*k-A.H1[2])*w;
  },{id:'poseBones:pose@face2523',owner:'codex',order:1211});
  Object.assign(api,{sample,performance,map,apply});
  if(typeof window!=='undefined'&&(window.__HH_TEST||CHARLAB.on))window.__paleFace=api;
  return api;
})();
