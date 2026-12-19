// Shared by the fight checkpoint and the full run, using real pad presses.
const assert=require('node:assert/strict'),pad=require('./xbox-pad.cjs');
module.exports=async function strike(page,ev,press,shot){
    const trace=()=>ev('HH.firstEncounter.trace()');
    async function until(test,label){
      for(let i=0;i<450;i++){
        const s=await trace();if(s&&test(s))return;
        await page.waitForTimeout(24);
      }
      throw Error(label+' '+JSON.stringify(await trace()));
    }
    await until(s=>s.phase==='paleFight','fight ready');
    await press(pad.Y);assert.equal((await trace()).state.bone,'Mateo');
    await shot('encounter-fight');
    await until(s=>s.wind>0,'approach after pickup');
    await pad.press(page,7,405);
    await until(s=>s.foe===3&&s.stabHit&&s.thrust>=1,'single bone contact');
    const gap=await ev('Math.hypot(P.x-HH.firstEncounter.trace().enemy.x,P.z-HH.firstEncounter.trace().enemy.z)');
    console.log('contact separation',gap);
    assert.ok(gap>.65&&gap<1.04,'step must close without overlap');
    await shot('encounter-stab');
    for(let i=0;i<24&&(await trace()).phase==='paleFight';i++)await pad.press(page,7,410);
    console.log('after fight',await trace());
    await until(s=>s.phase==='flight','return to Lisuna');assert.equal(await ev('playerDNA().castId'),'orig.lisuna');
};
