// Sample the production arm transforms in chest space using the supplied rigs.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
function block(prefix,start,end){
  const dir='source/main/',s=fs.readFileSync(dir+fs.readdirSync(dir).find(n=>n.startsWith(prefix)),'utf8');
  const a=s.indexOf(start),b=s.indexOf(end,a+1);
  assert.ok(a>=0&&b>a,start);return s.slice(a,b);
}
const api=vm.runInNewContext([
  block('006-story','const HM={','const HPAR='),
  block('023-visuals','function rig97Parents','function rig97Order'),
  block('039-sea','const AN119 =','/* ---------- who plays what'),
  block('040-anim',"an119Def('lift'",'/* the body on the shoulder'),
  block('011-phase','function carryPose63','\n'),
  'const thirdPerson63=()=>true,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));',
  block('024-rig','const WALK124_KNEE','function walk124Weight'),
  block('055x-jump','function jc124S','function jc124Turn'),
  'const QA102=false,RIG97={par:rig97Parents()},rig97Origins=d=>d.joints;',
  block('023-visuals','function armSpace16','let thighL, shinL'),
  'return [la,ra,lf,rf]}',
  '({shoulderStep16,clips:AN119.clips,stanceWeight16,stanceStart16,stanceBlend16,an119Apply,carryPose63,rig97Write,hMul,jc124Crouch,runDrive16,lowStick16,parents:RIG97.par})'
].join('\n'));
for(const id of ['lisuna','don-alvaro']){
  const model=require('../game/characters/'+id+'/model.json');
  const D={...model.dims,joints:model.origins,lisunaMesh:id==='lisuna',mbS:1};
  const L=Array.from({length:26},()=>new Float32Array(16));
  const W=L.map(()=>new Float32Array(16));
  W[1][0]=W[1][5]=W[1][10]=W[1][15]=1;
  for(const fps of [30,60,120]){
    api.stanceStart16(true,fps);
    let height=D.legLen;
    for(let i=0;i<=fps;i++){
      const now=fps+i/fps;
      if(i===fps/2)api.stanceStart16(false,now);
      const w=api.stanceWeight16(i<fps/2,now);
      const a={m:0,ph:0,t:0,la:0,ra:0,lf:.1,rf:.1,lz:0,rz:0,P0:[D.legLen,0,0,0],T1:[0,0,0],H1:[0,0,0]};
      api.stanceBlend16(a,D,0,w,{});
      assert.ok(a.legs[1]<=0&&a.legs[3]<=0);
      assert.ok(Math.abs(a.P0[0]-height)*fps<3.6,'hip snap '+[id,i,fps,height,a.P0[0],D.legLen]);
      if(i===fps/2)assert.ok(a.P0[0]<D.legLen*.8);
      height=a.P0[0];
    }
    assert.equal(height,D.legLen);
    api.stanceStart16(true,fps+2);
    const mid=api.stanceWeight16(true,fps+2.12);
    api.stanceStart16(false,fps+2.12);
    assert.ok(Math.abs(mid-.5)<1e-6&&api.stanceWeight16(false,fps+2.12)===mid);
  }
  if(id==='lisuna'){
    for(const speed of [0,1.5,3.4,5.6]){
      let front=-Infinity,back=Infinity;
      for(let frame=0;frame<64;frame++){
        const ph=frame*Math.PI/32;
        const a={t:frame/30,ph,sw:0,m:speed?1:0,la:0,ra:0,lf:.28,rf:.28,lz:-1.57,rz:1.57,
          P0:[D.legLen,0,0,0],T1:[0,0,0],H1:[0,0,0]};
        if(speed===3.4)api.jc124Crouch(a,D,1,ph,a.t,speed);
        if(speed>4)api.runDrive16(a,speed);
        api.rig97Write(null,L,D,{}, {spd:speed},a);
        for(const j of [16,3,4,18,19,17,5,6,20,21])api.hMul(W[j],W[api.parents[j]],L[j]);
        for(const [shoulder,elbow] of [[3,4],[5,6]]){
          assert.ok(W[shoulder][13]-W[elbow][13]>.11,'upper arm held horizontal');
          assert.ok(Math.abs(W[shoulder][12]-W[elbow][12])<.09,'splayed arm');
        }
        front=Math.max(front,W[4][14]);back=Math.min(back,W[4][14]);
      }
      assert.ok(front-back>(speed?.09:.005),'elbow frozen '+speed);
    }
  }
  let min=Infinity;
  for(const clip of ['guard','jab','cross','uppercut','body','hook','haymaker','cover','slip','kick','hithead','hitside','hitgut','stomp','dazed','lift','setDown','shoulderCarry','lowLift','lowLower']){
    let nearest=100,rear=100,wrist=100,elbow=100,bend=100;
    for(const mirror of [true,false])for(let i=0;i<=100;i++){
      const k=i/100,carry=clip==='lowLift'||clip==='lowLower',high=clip==='lift'||clip==='setDown'||clip==='shoulderCarry';
      const o=carry||high?{spd:5.5,player63:high,carry63:{phase:clip==="lowLower"||clip==="setDown"?'lower':clip==='shoulderCarry'?null:'lift',t:k,dur:1}}:{fight:{st:clip==='guard'?'guard':'punch'},_an119:true};
      const a={m:1,ph:k*2*Math.PI,sw:0,t:k,la:0,ra:0,lf:0,rf:0,lz:0,rz:0,P0:[D.legLen,0,0,0],T1:[0,0,0],H1:[0,0,0]};
      if(carry||high)api.carryPose63(o,a,D);if(!carry)api.an119Apply(a,o,clip,k*api.clips[clip].end,1,{},D,mirror);
      if(clip==='shoulderCarry')api.shoulderStep16(a,o);
      if(high&&(i===0||i===100))assert.ok(Math.abs(a.P0[0]-D.legLen)<.03,clip+" hip jump");
      const angles=api.rig97Write(null,L,D,{},o,a);
      bend=Math.min(bend,angles[2],angles[3]);
      for(const j of [16,3,4,18,19,17,5,6,20,21])api.hMul(W[j],W[api.parents[j]],L[j]);
      for(const side of [-1,1]){
        const e=W[side<0?4:6],h=W[side<0?19:21];
        rear=Math.min(rear,-e[14]);
        elbow=Math.min(elbow,side*e[12]);wrist=Math.min(wrist,side*h[12]);
        for(let n=0;n<=10;n++){
          const x=e[12]+(h[12]-e[12])*n/10,z=e[14]+(h[14]-e[14])*n/10;
          nearest=Math.min(nearest,Math.hypot(x,z));
        }
      }
    }
    // A punch can cross the centre in front of the body. Test the forearm segment against
    // a conservative chest cylinder rather than requiring the hand to stay on one side.
    assert.ok(nearest>.195,id+' '+clip+' forearm radius '+nearest);
    assert.ok(elbow>.09&&rear>-.06,id+' '+clip+' elbow folded back');
    assert.ok(bend>=.045,id+' '+clip+' hyperextension');
    if(clip==='guard'||clip==='lowLift'||clip==='lowLower')assert.ok(wrist>.12,id+' '+clip+' hands crossed');

  }
  console.log('PASS',id,'fight and carry clearance, crouch timing and reversal');
  for(const speed of [0,1.1,2.2,3.43,4.4,6.4])for(let frame=0;frame<=120;frame++){
    const ph=frame*Math.PI/60;
    const a={m:Math.min(1,speed),sw:0,ph,t:frame/60,la:-.7,ra:.32,lf:-.2,rf:.2,lz:.1,rz:-.1,
      P0:[D.legLen,0,0,0],T1:[0,0,0],H1:[0,0,0]};
    if(speed<4)api.jc124Crouch(a,D,a.m,ph,a.t,speed);else api.runDrive16(a,speed);
    const angles=api.rig97Write(null,L,D,{}, {spd:speed},a);
    assert.ok(angles[0]>=-.52&&angles[1]>=-.52&&angles[2]>=.09&&angles[3]>=.09);
    for(const j of [16,3,4,18,19,17,5,6,20,21])api.hMul(W[j],W[api.parents[j]],L[j]);
    for(const j of [4,19,6,21]){
      const lateral=W[j][12]*(j===4||j===19?-1:1);
      min=Math.min(min,lateral);
      assert.ok(lateral>D.shX-.006,id+' joint '+j+' folded across chest at '+frame);
    }
  }
  console.log('PASS',id,'minimum elbow/wrist lateral distance',min.toFixed(3),'m');
}
assert.ok(Math.abs(4.4*api.lowStick16(0,1)**2-3.432)<.001);
assert.ok(api.lowStick16(.5,0)*.5<api.lowStick16(1,0));
