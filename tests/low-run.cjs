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
  block('024-rig','const WALK124_KNEE','function walk124Weight'),
  block('055x-jump','function jc124S','function jc124Turn'),
  'const QA102=false,RIG97={par:rig97Parents()},rig97Origins=d=>d.joints;',
  block('023-visuals','function armSpace16','let thighL, shinL'),
  'return [la,ra,lf,rf]}',
  '({stanceWeight16,stanceStart16,stanceBlend16,rig97Write,hMul,jc124Crouch,runDrive16,lowStick16,parents:RIG97.par})'
].join('\n'));
for(const id of ['lisuna','don-alvaro']){
  const model=require('../game/characters/'+id+'/model.json');
  const D={...model.dims,joints:model.origins};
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
  let min=Infinity;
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
