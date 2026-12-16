// Optional second act of tests/story.cjs. Run with CHOICE=light WATCH=1 RESUME_CARGO=1.
// Stage day 30 and a turned friend in the same fresh, disposable controller world.
module.exports=async ({G,J,ok,shot,page,choose})=>{
  const site=await J(`(()=>{
    dayCount=30; setCamera63('first'); CAVE_WATCH.update();
    const c=CAVE_WATCH.site(); if(!c)return {sites:TC112.caves.map(q=>[q.sea,q.closed,q.len])};
    TC112.cool=performance.now()+600000;
    Object.assign(P,{x:c.mx+c.dx*2,z:c.mz+c.dz*2,y:c.g+1.02,yaw:Math.atan2(-c.dx,-c.dz),pitch:-.08,vx:0,vy:0,vz:0});
    CAVE_WATCH.update();
    return {count:Number(!!phLive('watchDeep'))+Number(!!phLive('watchInlet')),shelf:CAVE_WATCH.atShelf(),allowed:!!CAVE_WATCH.canRest(),g:c.g,err:G119.err};
  })()`);
  ok(site.count===2 && site.shelf && !site.allowed && !site.err,'two Pale residents, no free human lodging, ground shader linked '+JSON.stringify(site));
  if(!site.count)return;
  await shot('6-cave-watch');
  const mesh=await J(`(()=>{const p=SC112.parts.find(p=>p.c===CAVE_WATCH.site());return {count:p?.propN-p?.baseN,err:TC112.err}})()`);
  ok(mesh.count===564&&!mesh.err,'both sleeping places share the cave mesh '+JSON.stringify(mesh));
  const trial=await J(`(()=>{
    const e=campaignPerson70('Gil'),q=med71().people[id71(e)];
    law.rel[e.v.name]=35;
    q.course={stage:'symptoms',elapsed:96,lastAt:now71(),careUntil:0};
    if(!turnPerson71(e,q))return 'turn failed';
    Object.assign(e,{x:P.x+.65,y:P.y,z:P.z,prov:0,hitT:0,stunT:0,knT:0});
    inv.cookedflesh1195=4;
    const give=()=>{if(!phFeedFlesh(e,'cookedflesh1195'))return false;for(let i=0;i<52;i++)PALE_FEEDING.step(.1);return true};
    phFeedFlesh(e,'cookedflesh1195'); e.y+=5; PALE_FEEDING.step(.1);e.y=P.y;
    const refund=inv.cookedflesh1195===4 && !q.watchMeals;
    give();give();const once=q.watchMeals?.days;dayCount++;give();dayCount++;give();
    const accepted=!!CAVE_WATCH.canRest(), days=q.watchMeals?.days;
    const saved=JSON.stringify(extSave()).includes('watchMeals');
    dayCount+=3; const expired=!CAVE_WATCH.keeper();dayCount-=3;
    e.x=P.x+7; // clear the interaction prompt after the final meal
    return {refund,once,accepted,days,saved,expired,err:PALE_FEEDING.err,actor:q.watchTie};
  })()`);
  ok(trial.refund&&trial.once===1&&trial.days===3&&trial.saved&&trial.expired&&trial.accepted&&!trial.err,'care, interrupted portion, saved bond, expiry '+JSON.stringify(trial));
  await page.evaluate(()=>window.__padPress(3,150));
  await page.waitForTimeout(900);
  if(!await J(`document.getElementById('screen').innerText.includes('Take the watch')`))await choose('^Sit with the cave watch');
  ok(await J(`document.getElementById('screen').innerText.includes('Take the watch')`)===true,'Y reaches the watch without opening a debug menu');
  await shot('7-rest');
  ok(await choose('^Take the watch'),'choose the earned rest with the controller');
  ok(await J('ACT.cur?.name==="Resting with the cave watch"')===true,'resting on the cave shelf');
};
