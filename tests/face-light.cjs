// Controlled light and expression comparisons. The character lab normally uses only a fixed key light.
// Run CHROMIUM_PATH=/usr/bin/chromium node tests/face-light.cjs. Each row is one model.
const M = require('./mateo-model.cjs');
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const cast = require('../game/story/cast.json').people;

(async () => {
  await new Promise(resolve => M.server.listen(0, '127.0.0.1', resolve));
  const browser = await chromium.launch({channel:'chromium', executablePath:process.env.CHROMIUM_PATH, args:M.ARGS});
  const {page, errors, ev} = await M.open(browser, '/index.html?charlab&lisuna', {width:320,height:360}, M.LAB);await M.manualLab(page);
  await page.waitForFunction(() => window.LISUNA_BODY?.lab && window.MATEO16?.entry?.O56, null, {timeout:300000});
  await page.evaluate(() => cancelAnimationFrame(CHARLAB.raf));
  await ev(M.ME);
  // Hold the same pose across the light changes. Set the same shader inputs as the island's
  // light list, without depending on a particular weather roll, fire position or blink.
  await ev(`(()=>{
    const draw=drawHumanMesh, read=LEADSKIN16.read;
    window.__pose={}; window.__lit=0; window.__lightCount=0;
    LEADSKIN16.read=function(...args){return Object.assign(read.apply(this,args),__pose)};
    drawHumanMesh=function(...args){
      const L=args[12];
      if(L?.lab){
        const night=__lit>0;
        if(night) args[12]={...L,sc:[.48,.60,.86],lvl:.44,amb:.16,bl:.015};
        for(const {p,u} of L116.progs){
          if(!u.uL116On)continue;
          gl.useProgram(p);gl.uniform1f(u.uL116On,night?1:0);
          if(!night)continue;
          gl.uniform3f(u.uL116D,.5,.68,-.54);
          gl.uniform3f(u.uL116C,.45,.52,.74);
          gl.uniform3f(u.uL116F,.54,.63,.90);gl.uniform3f(u.uL116G,.33,.32,.37);
          if(u.uL116E)gl.uniform4f(u.uL116E,1.3,0,0,0);
          const pos=u['uL116PL[0]']||u.uL116PL,col=u['uL116PC[0]']||u.uL116PC;
          if(pos&&col){
            gl.uniform4f(pos,args[4]+.6,args[5]+1.24,args[6]-.85,__lit===2?3:0);
            gl.uniform4f(col,1,.44,.18,1);__lightCount++;
          }
        }
      }
      return draw.apply(this,args);
    }; return 1;
  })()`);
  const frames=[];
  for(const id of ['pc.founder','orig.lisuna','crew.gil','orig.mira-vale','orig.asha-wren','orig.toma-fen']){
    const c=cast.find(c=>c.id===id);
    const slug=id.split('.')[1];
    if(id!=='pc.founder'){
      await page.evaluate(person=>{window.__person=person},c||{id,age:18,dna:{sex:'f'}});
      await ev(`(()=>{
        const {id,dna,name,age}=__person,p=CHARLAB.people[0],d=castDNA112(id,dna.sex);
        Object.assign(d,dna,{castId:id,uid:92100+${frames.length},_v:12});
        p.dn=d;p.age=age||30;Object.assign(p.e.v,{dna:d,name,age:p.age,castId112:id,native63:id.startsWith('orig.')});
        return 1;
      })()`);
      if(id!=='orig.lisuna')await ev(`Promise.all([PEOPLE16.get('${slug}').wait,STRAND16.set('${slug}').wait]).then(()=>1)`);
    }
    const before=await ev('MATEO16.draws+PEOPLE16.draws');
    for(const [light,expression,pose] of [[0,'rest',{}],[1,'moon',{}],[2,'fire',{}],[2,'speech',{jaw:.85}],[0,'smile',{smile:.95}]]){
      await ev(`window.__lit=${light};window.__pose=${JSON.stringify({lid:0,smile:0,jaw:0,...pose})};0`);
      const pic=await page.evaluate(()=>{
        CHARLAB.set({view:'head',state:'idle-neutral',subject:0,hud:false});
        CHARLAB.people[0].yaw=.12;
        CHARLAB.capture();return CHARLAB.capture();
      });
      frames.push([pic,slug+' '+expression]);
    }
    const last=await ev('PEOPLE16.last');
    if(id!=='orig.lisuna')M.ok((await ev('MATEO16.draws+PEOPLE16.draws'))>before&&(id==='pc.founder'||last===slug),id+' model drawn');
    const pics=frames.slice(-5).map(row=>row[0]);
    assert.equal(new Set(pics).size,5);
    console.log(id, 'captured');
  }
  await M.sheet(page,frames,5,'face-light.jpg');
  M.ok(await ev('__lightCount>0'),'point lights reached the shaders');
  M.ok(!(await ev(M.ERR)).length&&!errors.length,'no rendering or page errors '+errors.join());
  await browser.close();M.server.close();M.done();
})().catch(e=>{console.error(e);process.exit(1)});
