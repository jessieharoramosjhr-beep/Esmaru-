// Offline render through the same Web Audio filters, stereo panner and gain as the island.
const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright');
const code=fs.readFileSync('source/main/055zzzb-island-night.js','utf8');
const mixer=code.slice(code.indexOf('function islandPan16'),code.indexOf('HH.islandNight='));
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium'});
 try{
  const page=await browser.newPage();
  const result=await page.evaluate(async source=>{
    const create=new Function('AC','master','mView','camEx','camEy','camEz','clamp',source+';return islandMix16()');
    async function render(x,z,yaw,dialogue=false){
      const ac=new OfflineAudioContext(2,44100,44100),src=ac.createOscillator();src.frequency.value=330;
      ac.createMediaElementSource=()=>src;
      const view=new Float32Array(16);view[0]=Math.cos(yaw);view[8]=-Math.sin(yaw);
      const bus=create(ac,ac.destination,view,0,0,0,(v,a,b)=>Math.max(a,Math.min(b,v)));
      const v=bus.add({pause(){}},{x,z},10,.6);bus.tick(.1,dialogue);
      src.start();const b=await ac.startRendering();
      const rms=i=>Math.sqrt(b.getChannelData(i).subarray(22050).reduce((s,k)=>s+k*k,0)/22050);
      const levels=[rms(0),rms(1),v.lp.frequency.value];bus.close();return levels;
    }
    return Promise.all([render(4,0,0),render(4,0,Math.PI),render(40,0,0),render(4,0,0,true),render(0,-6,0),render(0,6,0)]);
  },mixer);
  const [right,left,far,speech,front,rear]=result;
  assert.ok(right[1]>5*right[0]&&left[0]>5*left[1]);
  assert.ok(far[1]<right[1]*.2&&far[2]<right[2]);
  assert.ok(speech[1]<right[1]*.45&&speech[1]>0);
  assert.ok(front[2]>rear[2]&&front[0]>rear[0]);
  console.log('PASS stereo reversal, range, high frequency loss and dialogue ducking',result.map(row=>row.map(v=>v.toFixed(3))));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
