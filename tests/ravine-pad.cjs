// Exercise a fresh fight twice. Use the death checkpoint to get a new run-up.
const pad=require('./xbox-pad.cjs'),assert=require('node:assert/strict');
module.exports=async function ravine(page,ev,press,shot){
  const state=()=>ev('HH.firstEncounter.trace()');
  async function until(check,desc,ms=8000){
    const end=Date.now()+ms;
    do{
      const s=await state();
      if(s&&check(s))return s;
      await page.waitForTimeout(15);
    }while(Date.now()<end);
    throw Error(desc+' '+JSON.stringify(await state())+' '+JSON.stringify(await ev('[P.x,P.y,P.z,P.onGround,P.yaw,P.sprint,P.vx,P.vz]')));
  }
  const run=async sweep=>{
    await until(s=>s.phase==='paleFight'&&s.age>.92,'fight');
    await pad.axis(page,1,-1);
    await page.waitForFunction(()=>__fix111.ev('P.sprint&&P.onGround&&Math.hypot(P.vx,P.vz)>3.4&&Math.hypot(P.x-HH.firstEncounter.trace().enemy.x,P.z-HH.firstEncounter.trace().enemy.z)<3.1'),null,{timeout:3200});
    await press(sweep?pad.X:7);await pad.axis(page,1,0);
    const fall=await until(s=>s.pin?.ph==='fall','contact',2400);
    assert.equal(fall.pin.sweep,sweep);assert.ok(fall.energy<=68);
    await until(s=>s.pin?.ph==='mount','pin');
    console.log('PASS '+(sweep?'leg reap':'shoulder drive'));
  };
  await run(false);
  await press(7);await until(s=>s.pin?.pk>0,'wind up');await press(7);await press(7);
  await until(s=>s.groundHits===3,'three punches');
  await press(pad.B);
  const up=await until(s=>!s.pin,'back off');
  assert.equal(up.groundHits,3);assert.equal(up.foe,2);assert.ok(up.energy<42);
  console.log('PASS three punches, B back off and stamina drain');
  await until(s=>s.phase==='retry','retry',23000);await press(pad.A);
  await run(true);
  await press(pad.X);
  await until(s=>s.pin?.ph==='rise','rise into kick');await press(pad.X);
  await until(s=>s.kicks===2,'second kick');
  console.log('PASS fast kick pair');
  await until(s=>s.phase==='retry','retry',23000);await press(pad.A);
  await run(false);
  await shot('encounter-pin');
  await until(s=>!s.pin,'automatic escape');
  assert.equal((await state()).foe,5);
  console.log('PASS pin expires without an automatic strike');
  if(process.env.STRIKE==='1'){
    await until(s=>s.phase==='retry','armed retry',23000);await press(pad.A);
  }
};
