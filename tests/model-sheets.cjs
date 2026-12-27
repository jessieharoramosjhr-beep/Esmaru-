// Capture the actual runtime assets using the same test harness as the pose and lighting checks.
const M=require('./mateo-model.cjs');
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
const dir=process.env.OUT||'qa/model-sheets/frames';fs.mkdirSync(dir,{recursive:true});
(async()=>{
  await new Promise(r=>M.server.listen(0,'127.0.0.1',r));
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:M.ARGS});
  try{
    const {page,ev,errors}=await M.open(browser,'/index.html?charlab&lisuna',{width:460,height:640},M.LAB);
    await M.manualLab(page);
    await ev(`CHARLAB.alvaroReference=true;
      const read=LEADSKIN16.read;
      LEADSKIN16.read=function(...args){
        return Object.assign(read.apply(this,args),{lid:0,jaw:0,gx:0,gy:0,smile:.03,brow:0,browIn:0,pucker:0});
      };
      const draw=drawHumanMesh;
      drawHumanMesh=function(...args){
        if(args[12]?.lab)args[11]={...args[11],dirt:0};
        return draw.apply(this,args);
      };0`);
    for(const who of ['lisuna','mateo']){
      if(who==='mateo'){
        await ev(M.ME);
        await ev("window.__o={dirt:0};CHARLAB.people[0].dn.wear16='mateo-linen';WEAR16.take('mateo-linen','mateo',0);0");
        await page.waitForFunction(()=>__fix111.ev("WEAR16.sets.get('mateo-linen@mateo')?.state===1"),null,{timeout:120000});
      }
      await ev("CHARLAB.people[0].yaw=0;CHARLAB.capture();0");
      await page.waitForTimeout(1200);
      await ev("CHARLAB.capture();0");
      await page.waitForFunction(()=>__fix111.ev("[...STRAND16.sets.values()].every(s=>s.state!==0)"),null,{timeout:90000});
      const counter=who==='lisuna'?'LISUNA_BODY.draws':'MATEO16.draws';
      for(const [name,view,yaw] of [['front','full',0],['profile','full',1.571],['back','full',3.142],['turn','full',.68],['face','head',0],['side','head',1.571],['angle','head',.68],['detail','upper',.28]]){
        const [w,h]=view==='full'?[770,1700]:[1120,1120];
        const before=await ev(counter);
        await ev(`CHARLAB.set({state:'idle-neutral',view:'${view}',subject:0,hud:false});CHARLAB.people[0].yaw=${yaw};
          cv.width=330;cv.height=480;0`);
        for(let i=0;i<6;i++)await ev('CHARLAB.capture();0');
        const data=await ev(`cv.width=${w};cv.height=${h};CHARLAB.capture()`);
        assert((await ev(counter))>before,who+' model must draw');
        if(who==='mateo')assert.equal(await ev('WEAR16.last'),'mateo-linen@mateo');
        fs.writeFileSync(dir+'/'+who+'-'+name+'.png',Buffer.from(data.split(',')[1],'base64'));
        console.log(who,name,data.length);
      }
    }
    assert.equal(await ev("LISUNA_BODY.error"),null);
    assert.deepEqual(errors,[]);assert.deepEqual(await ev(M.ERR),[]);
    console.log('PASS both model sheets');
  }finally{await browser.close();M.server.close()}
  M.done();
})().catch(e=>{console.error(e);process.exit(1)});
