// Day three, the approach (055zzzg): Lisuna whistles and Mateo hears it (055zzzzs WHISTLE16 heard). Played on the
// virtual Xbox pad from first-encounter.cjs with WHISTLE=1.
//   Far off (over 12 m) and still: he turns toward the sound and listens («¿Quién anda ahí?»), then gives up («Nada. El viento.»).
//   Close and standing in his sight: he sees her ("He saw you.").
const assert=require('node:assert/strict'),pad=require('./xbox-pad.cjs');
module.exports=async function whistle(page,ev,press,shot){
  const T=()=>ev('HH.firstEncounter.trace()'),W=()=>ev('HH.whistleHeard16.trace()');
  const phase=async id=>{for(let i=0;i<260;i++){if((await T())?.phase===id)return;await page.waitForTimeout(110)}throw Error('Expected '+id+' '+JSON.stringify(await T()))};
  const blow=()=>pad.press(page,15,650);
  await phase('ambush');
  const c=await ev('HH.firstEncounter.trace().state.places.centre');
  // Standing still, 14 to 18 m from him (setup only: the pad does the rest).
  console.log('placed',await ev(`(()=>{const c=${JSON.stringify(c)};let best=null;
    // Prefer a spot from which she can see him (he only spots her inside 12 m), so the shot shows him turn.
    for(const sight of [true,false]){for(let k=0;k<24&&!best;k++){const a=k*Math.PI/12;for(const r of [15,16,14,17,18]){const x=c.x+Math.sin(a)*r,z=c.z+Math.cos(a)*r,y=c117Gy(x,z);
      if(Math.abs(y-c.y)<2.5&&!coll(x,y+.05,z,P.hw,P.h)&&!waterAt(x,y,z)&&(!sight||lawLOS(x,y+1.5,z,c.x,c.y+1.2,c.z))){best={x,y,z,sight};break}}}if(best)break}
    if(best){P.x=best.x;P.y=best.y;P.z=best.z;P.vx=P.vz=0;P.yaw=c117Yaw(c.x-P.x,c.z-P.z);P.pitch=Math.atan2(c.y+1.1-P.y-1.5,Math.hypot(c.x-P.x,c.z-P.z))}
    return [+Math.hypot(P.x-c.x,P.z-c.z).toFixed(1),CB.crouch,best&&best.sight]})()`));
  await page.waitForTimeout(1500);
  const a0=(await T()).alert;
  await blow();await page.waitForTimeout(250);
  let w=await W(),t=await T();console.log('whistled far',JSON.stringify(w.ear),'alert',a0,'->',t.alert,'mateo',w.mateo);
  assert.equal(w.mateo,1,'the whistle sounded in the approach');
  assert.ok(w.ear.listening,'he is listening');assert.match(w.ear.line,/Quién anda ahí/);
  assert.ok(t.alert>a0,'the whistle put him on alert');
  await page.waitForTimeout(900);
  w=await W();console.log('turned',w.ear.turned);
  assert.ok(Math.abs(w.ear.turned)>.3,'he turns toward where it came from');
  await page.waitForTimeout(5600);
  w=await W();t=await T();console.log('after',JSON.stringify(w.ear),t.phase,t.alert);
  assert.equal(t.phase,'ambush','far off and still, he does not find her');
  assert.ok(!w.ear.listening);assert.match(w.ear.line,/Nada\. El viento/);
  // Close, standing, in his sight: whistle and he has her.
  console.log('close',await ev(`(()=>{const c=${JSON.stringify(c)};
    for(let k=0;k<24;k++){const a=k*Math.PI/12;for(const r of [8,7,9,6]){const x=c.x+Math.sin(a)*r,z=c.z+Math.cos(a)*r,y=c117Gy(x,z);
      if(Math.abs(y-c.y)<1.2&&!coll(x,y+.05,z,P.hw,P.h)&&!waterAt(x,y,z)&&lawLOS(c.x,c.y+1.53,c.z,x,y+1.45,z)&&!lisunaTrunkBetween(x,z,c.x,c.z)){
        P.x=x;P.y=y;P.z=z;P.vx=P.vz=0;P.yaw=c117Yaw(c.x-x,c.z-z);return [r,k,CB.crouch]}}}return null})()`));
  await page.waitForTimeout(4200);   // the 4 s rest between whistles
  await blow();await page.waitForTimeout(160);
  await shot('encounter-whistle-seen');   // close and standing in his sight: "He saw you."
  console.log('close whistle',JSON.stringify((await W()).ear));
  await phase('retry');
  console.log('PASS Mateo hears her whistle: far off and still he turns and listens, then gives up; close in his sight he sees her');
};
