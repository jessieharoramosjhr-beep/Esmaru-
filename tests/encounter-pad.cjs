// Shared by the full campaign run and the standalone pending-leg fixture.
const assert=require('node:assert/strict'),pad=require('./xbox-pad.cjs');
module.exports=async function encounter(page,ev,press,shot){
    const trace=()=>ev('HH.firstEncounter.trace()');
    const phase=async id=>{for(let i=0;i<210;i++){
      if((await trace())?.phase===id)return;await page.waitForTimeout(110)
    }throw Error('Expected '+id+' '+JSON.stringify(await trace()))};
    const forward=v=>pad.axis(page,1,-v);
    console.log('start',await trace(),await ev('[P.x,P.y,P.z,playerDNA().castId]'));
    await phase('ambush');
    const until=async (fn,label,ms=14000)=>{
      const stop=Date.now()+ms;
      while(Date.now()<stop){const s=await trace();if(fn(s))return s;await page.waitForTimeout(23)}
      throw Error(label+JSON.stringify(await trace()));
    };
    await forward(1);await phase('retry');await forward(0);await press(pad.A);await phase('ambush');
    await press(pad.B);await forward(.6);
    for(let i=0;i<130;i++){if((await trace()).armed)break;await page.waitForTimeout(100)}
    await forward(0);
    console.log('approach',await trace(),await ev('[P.x,P.y,P.z,CB.crouch,HH.islandNight.trace()]'));
    assert.ok((await trace()).armed);
    await shot('encounter-approach');
    async function leap(){
      await press(pad.A);await press(7);await phase('grapple');
    }
    await leap();await phase('retry');
    await press(pad.A);await phase('ambush');
    await until(s=>s.armed,'leap checkpoint did not re-arm');
    await leap();
    await page.waitForTimeout(520);await press(pad.Y);await phase('confrontation');
    await shot('encounter-grip');
    const advance=async id=>{
      const seen=new Set();
      for(let i=0;i<300;i++){const s=await trace();if(!s||s.phase!==id)return;
        if(!seen.has(s.index)){
          seen.add(s.index);
          if(s.index===7){await shot('encounter-watch');if(process.env.SHOTS==='1')assert.ok(await ev('PALE_CAPTURE.applied>0&&!PALE_CAPTURE.err'),'captured watch');}
          if(s.index==='still')await shot('encounter-ralena');
          if(s.index===19)await shot('encounter-night');
          if(s.index===70){
            assert.equal(s.state.signal,1);assert.equal(s.state.knife,'beside');
            await shot('encounter-refuge');
          }
        }
        if(s.elapsed>.46&&typeof s.index==='number')await press(pad.A);else await page.waitForTimeout(180)}
      throw Error('Stuck at '+id)
    };
    await advance('confrontation');await phase('paleFight');
    console.log('fight',await trace(),await ev('playerDNA().castId'));
    assert.equal(await ev('playerDNA().castId'),'pc.founder');
    // Let the first blow meet a held guard. Take the next on the last lateral step.
    // Swing at empty air during the watch, pay extra to step out of recovery.
    await pad.press(page,7,405);
    await until(s=>s.exposed>0,'miss recovery');
    await press(pad.RB);
    assert.ok((await trace()).energy<=74);
    await page.evaluate(()=>__padDown(6,true));
    await until(s=>s.blocks===1,'LT did not guard');await page.evaluate(()=>__padDown(6,false));
    assert.equal((await trace()).hp,4);
    await until(s=>s.wind>.06&&s.wind<.165,'no step window');
    await press(pad.LB);await until(s=>s.opening>0,'step failed');
    await press(7);await until(s=>s.counters===1,'manual RT counter failed');
    assert.equal((await trace()).foe,4);
    assert.ok(await page.evaluate(()=>!window.__pulses||__pulses.some(p=>p.duration===82&&p.weakMagnitude>.7)),'counter pulse');
    await until(s=>!s.recovery,'step recovery');await press(pad.RB);
    assert.equal((await trace()).dodges,3);
    await until(s=>!s.recovery,'step recovery');
    await page.evaluate(()=>__padDown(6,true));await page.waitForTimeout(350);await page.evaluate(()=>__padDown(6,false));
    await press(7);await until(s=>s.foe<4,'bare fist did not connect');
    console.log('PASS detection, missed grip, LT guard, both shoulders, manual counter, bare fist');
    await phase('retry');await press(pad.A);await phase('paleFight');
    assert.equal((await trace()).hp,4);
    assert.equal((await trace()).state.bone,'dirt');
    await press(pad.Y);assert.equal((await trace()).state.bone,'Mateo');
    await shot('encounter-fight');
    await until(s=>s.wind>0,'approach after pickup');
    await pad.press(page,7,405);
    await until(s=>s.foe===3&&s.stabHit&&s.thrust>=1,'single bone contact');
    await shot('encounter-stab');
    for(let i=0;i<24&&(await trace()).phase==='paleFight';i++)await pad.press(page,7,410);
    console.log('after fight',await trace());
    await phase('flight');assert.equal(await ev('playerDNA().castId'),'orig.lisuna');
    const walk=async(id,goal)=>{
      await phase(id);
      if(id==='escape'){
        await phase('retry');await press(pad.A);await phase(id);await press(pad.B);
      }
      await forward(id==='escape'?.68:1);
      for(let i=0;i<380;i++){
        const t=await trace();if(t.phase!==id)break;
        if(i%30===0)console.log(id,i,await ev('[P.x,P.y,P.z,HH.islandNight.trace().progress,HH.islandNight.trace().stuck]'));
        if(await ev('HH.islandNight.trace().stuck>2.6'))await press(pad.Y);
        await page.waitForTimeout(310);
      }
      await forward(0);await phase(goal);
    };
    assert.equal((await trace()).state.chosePush,true);
    await walk('flight','alone');await advance('alone');
    await walk('homeward','home');await advance('home');
    assert.ok((await trace()).state.treated);
    await walk('escape','refuge');await advance('refuge');
    assert.equal(await trace(),undefined);
    assert.equal(await ev('playerDNA().castId'),'pc.founder');
};
