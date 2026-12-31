/* Real browser regression for the sisters' story, persisted state and rendered score.
   CHROMIUM_PATH=/usr/bin/chromium node tests/sisters-story.cjs */
'use strict';
const assert = require('assert/strict'), http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const pad = require('./xbox-pad.cjs');  /* story choices are made on a virtual Xbox controller */
const mode = process.argv[2] || 'First Light';
const root = path.resolve(__dirname, '../game');
const types = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4' };
const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost'), file = path.resolve(root, '.' + (url.pathname === '/' ? '/index.html' : decodeURIComponent(url.pathname)));
  if (!file.startsWith(root + path.sep)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, data) => { if (err) { res.writeHead(404); return res.end(); }
    res.setHeader('Content-Type', types[path.extname(file)] || 'application/octet-stream'); res.end(data); });
});
(async () => {
  await new Promise(r => server.listen(0, r));
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required'] });
  try {
    const page = await browser.newPage({ serviceWorkers: 'block', viewport: { width: 1280, height: 800 } }), errors = [];
    await pad.install(page.context());
    await page.addInitScript(() => { window.__HH_TEST = 1; window.__seed = 12345; localStorage.setItem('hh_ws','256'); localStorage.setItem('hh_new_ws','256'); localStorage.setItem('hh_wy','48'); localStorage.setItem('hh_new_wy','48'); localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:false,quality:0})); });
    // Optional sampled rendering on software-only CI. Keep all pad polls,
    // simulation, scene DOM, saves and score checks active.
    if(process.env.FULL==='0')await page.addInitScript(()=>{
      const timer=setInterval(()=>{if(!window.__fix111)return;
        clearInterval(timer);
        __fix111.ev('const renderSisters=render;let countSisters=0;render=function(){if((countSisters++%120)===0)renderSisters()}');
      },10);
    });
    page.on('pageerror', e => errors.push(e.message));
    await page.goto('http://localhost:' + server.address().port + '/index.html?qa', {timeout:120000});
    await page.waitForFunction(() => window.__fix111 && !document.getElementById('boot110'), null, {timeout:120000});
    const G = code => page.evaluate(s => __fix111.ev(s), code);
    const choose = async id => {
      // Press the controller button the scene shows beside the answer (Y top, X left, RB right, A bottom),
      // held only until the game takes it: the world runs while no scene is open, and the sisters wander.
      const padTo = sel => page.evaluate(async sel => { const el=document.querySelector(sel); const pos=el&&el.dataset.pos; if(!pos) return false; const i={top:3,left:2,right:5,bottom:0}[pos]; let hit=false; const L=()=>{hit=true;}; el.addEventListener('click',L); window.__padDown(i,true); for(let f=0;f<60&&!hit;f++) await new Promise(r=>requestAnimationFrame(r)); window.__padDown(i,false); el.removeEventListener('click',L); await new Promise(r=>requestAnimationFrame(r)); return hit; }, sel);
      const b=page.locator('[data-choice69="'+id+'"]');
      for(let i=0;i<5&&await b.count()&&!await b.isVisible();i++){
        const more=page.locator('#scene69 [data-more78]');if(!await more.isVisible())break;assert.equal(await padTo('#scene69 [data-more78]'),true,'controller could not reach more');await page.waitForTimeout(150);
      }
      await b.waitFor({state:'visible'});assert.equal(await padTo('[data-choice69="'+id+'"]'),true,'controller could not reach choice '+id);
    };
    // Start through the real menu; subsequent fixture placement avoids walking the entire island in a regression test.
    // The Story replaced the two title buttons. Skip only Lisuna's opening
    // here so Álvaro's letters and the ongoing simulator own this regression.
    if(mode==='The Dark Path')await G("startCampaign70('darkPath')");
    else {
      assert.equal(await pad.choose(page,'The Story','#screen'),true,'controller could not start The Story');
      await page.waitForSelector('#secondKnock',{timeout:150000});
      await pad.asMateo(page);
      await page.waitForSelector('#screen [data-own16]');
      assert.ok(await pad.choose(page,'^No','#screen'),'choose the letters of freedom');
    }
    await page.waitForFunction(() => __fix111.ev('running && HH.two1125.find().length === 2'), null, {timeout:120000});
    await G(`(() => { if (typeof CINE84 !== 'undefined') CINE84.on = false; endStoryScene69(false); closePanel(); paused = false; inMenu = false; })()`);
    const setup = await G(`(() => { const a=HH.two1125.find(); for(let i=0;i<a.length;i++){const e=a[i];e.x=P.x+1+i;e.y=P.y;e.z=P.z;e.hidden=false;e.v.sleeping=false;e.v.foe=null;addFriend(e,20);} P.hp=100; COMBAT66.active=false; return a.map(e=>({name:e.v.name,held:HH.two1125.isHeld(e)})); })()`);
    assert.deepEqual(setup.map(x=>x.held),mode === 'The Dark Path' ? [true,true] : [false,false]);
    console.log('PASS '+mode+' spawns both sisters with the correct freedom status');
    if(mode === 'The Dark Path') {
      // Jessie, 22 Dec 2026: Gil is the one who marries Hesa. Mateo is never offered the marriage bargain.
      for(let i=0;i<2;i++) {
        await G(`(() => { tgtEnt=HH.two1125.find()[${i}]; actionsFor().find(a=>a.n==='Talk to '+tgtEnt.v.name).fn(); })()`);
        await page.waitForSelector('.sceneLine69');
        assert(!/Marry me/.test(await page.evaluate(()=>document.body.innerText)),'the marriage bargain is still offered');
        await G('endStoryScene69(false)');
      }
      console.log('PASS Dark Path: no marriage bargain');
      for(let i=0;i<2;i++) {
        await G(`(() => { tgtEnt=HH.two1125.find()[${i}]; actionsFor().find(a=>a.n==='Talk to '+tgtEnt.v.name).fn(); })()`);
        await choose('free'); await choose('end');
      }
      assert(await G('HH.two1125.find().every(e=>!HH.two1125.isHeld(e))'));
      console.log('PASS Dark Path: original letter-of-freedom choices unlock the new arcs');
    }
    const entity = id => `HH.two1125.find().find(e=>society72().enslaved[e.v.dna.uid].two1125==='${id}')`;
    const h = entity('hesa'), t = entity('tavi');
    const actions = await G(`(() => { tgtEnt=${h}; return actionsFor().map(x=>x.n); })()`);
    assert(actions.includes('Words Kept · read the book with Hesa'));
    // Jessie, 22 Dec 2026: marriage for love is cut. However fond a free sister is, no road offers it.
    const courting = await G(`(() => { const out=[],d=dayCount,a=FAM.age; dayCount=30; FAM.age=Math.max(25,a||0); for(const e of HH.two1125.find()){ const n=e.v.name,rom=FAM.rom[n],court=FAM.court; addFriend(e,60); FAM.rom[n]=90; FAM.court=n; tgtEnt=e;
      out.push(canRomance(e), romanceSceneEligible69(e), dateAvailable76(e), ...actionsFor().concat(famActs(e)).map(x=>x&&x.n||'').filter(n=>/marry|^Flirt|court|^Propose/i.test(n))); FAM.rom[n]=rom||0; FAM.court=court; } dayCount=d; FAM.age=a;
      const other=villagers().find(e=>!HH.two1125.isSister(e)&&(e.v.age??30)>=18&&!e.v.kin&&!e.v.partner66&&!e.v.court66); return {out,other:other?canRomance(other):null}; })()`);
    assert(courting.out.every(x=>!x), 'a sister can still be courted: '+JSON.stringify(courting.out));
    if(!(await G('FAM.partner'))) assert.equal(courting.other,true,'ordinary courting still works for everyone else');
    console.log('PASS neither sister can be courted or married for love');
    await G(`HH.sistersStory.personal(${h})`);
    await choose('listen');
    assert.match(await page.locator('.sceneLine69').innerText(), /remember|listening|Good/);
    await choose('end');
    await G(`HH.sistersStory.witness(${h})`); await choose('alter');
    assert(await G('HH.sistersStory.state().altered'));
    await choose('end');
    await G(`HH.sistersStory.witness(${h})`); await choose('correct'); await choose('end');
    await G(`HH.sistersStory.witness(${h})`);
    assert.equal(await page.locator('[data-choice69="faithful"]').count(),0);
    await choose('end');
    for (let i=0;i<3;i++) {
      await G(`dayCount++; HH.sistersStory.witness(${h})`); await choose('faithful'); await choose('end');
      assert.equal(await G('HH.sistersStory.state().witness'),i+1);
      await G(`HH.sistersStory.witness(${h})`); assert.equal(await page.locator('[data-choice69="faithful"]').count(),0); await choose('end');
    }
    console.log('PASS Hesa: distorted testimony, correction, daily limit and three faithful entries');
    for (const id of ['hesa','tavi']) { await G(`HH.sistersStory.half(${entity(id)})`); await choose('keep'); await choose('end'); }
    await G(`CAMP70.two1125.kinDone=''; HH.sistersStory.together(${t})`);
    assert.equal(await page.locator('[data-choice69="listen"]').count(),0); await choose('end');
    await G(`CAMP70.two1125.kinDone='freehome'; ${h}.x=P.x+30; HH.sistersStory.together(${t})`);
    assert.equal(await page.locator('[data-choice69="listen"]').count(),0); await choose('end');
    await G(`${h}.x=P.x+1; HH.sistersStory.together(${t})`);
    await choose('listen'); assert(await G('HH.sistersStory.state().song')); await choose('end');
    const before = await G(`({h:friendOf(${h}),t:friendOf(${t}),social:P.social})`);
    await G(`HH.sistersStory.together(${t})`); await choose('listen'); await choose('end');
    const again = await G(`({h:friendOf(${h}),t:friendOf(${t}),social:P.social})`);
    /* social drifts a few hundredths with game time while the scene plays; a repeated reward would add 8 */
    assert.deepEqual({h:again.h,t:again.t},{h:before.h,t:before.t}); assert(Math.abs(again.social-before.social)<1, `social moved ${before.social} -> ${again.social}`);
    console.log('PASS Tavi: two parts, reunion and proximity gates; no repeat friendship/social rewards');
    await G(`HH.sistersStory.personal(${t})`); await page.waitForTimeout(600);
    await page.waitForFunction(() => HearthSoundtrack.status.recorded?.playing, null, {timeout:30000});
    const music = await page.evaluate(() => HearthSoundtrack.status);
    assert.equal(music.scene,'sistersTavi'); assert(music.enabled); assert.equal(music.recorded.track,'two-voices-sistersTavi'); assert(music.recorded.decodedBytes>0 && music.recorded.decodedBytes<50000000);
    await choose('later');
    await G(`storyJournal69()`); assert.equal(await page.locator('[data-sisters-story]').count(),1);
    assert.equal(await page.evaluate(async()=>{const el=document.querySelector('[data-sisters-story]');const t=(el.getAttribute('aria-label')||el.textContent).replace(/\s+/g,' ').trim().replace(/[.*+?^${}()|[\]\\]/g,'\\$&');return window.__padChoose('^'+t+'$');}),true); assert.match(await page.locator('#screen').innerText(), /3\/3|3 \/ 3/);
    await G('closePanel()');
    const saved = await G('JSON.stringify(extSave().campaign70.two1125.story)');
    await G(`(() => { const d=JSON.parse(JSON.stringify(extSave())); CAMP70.two1125.story=null; extLoad(d); })()`);
    assert.equal(await G('JSON.stringify(HH.sistersStory.state())'),saved);
    console.log('PASS story journal, live character music and extSave/extLoad round trip');
    // Mixed freedom and captivity must not reveal either half or let a duet play.
    await G(`(() => { const e=${t}; society72().enslaved[e.v.dna.uid].status='held'; HH.sistersStory.half(${h}); })()`);
    assert.equal(await page.locator('[data-choice69="keep"]').count(),0); await choose('end');
    await G(`HH.sistersStory.together(${t})`); assert.equal(await page.locator('[data-choice69="listen"]').count(),0); await choose('end');
    await page.evaluate(()=>HearthSoundtrack.setCue('keeping',10,{owner:'generic-story-test',interruptible:true}));
    await G(`HH.sistersStory.personal(${t})`); await page.waitForTimeout(800);
    assert.equal(await page.evaluate(()=>HearthSoundtrack.status.scene),'sistersWithheld');
    await choose('later');
    // After extLoad, crew can be on duty, reporting an incident or asleep.
    // Arrange an off-duty speaker here, as for the sisters at the start.
    const about=async name=>{
      const result=await G(`(()=>{
        const e=campaignPerson70(${JSON.stringify(name)});
        if(!e)return {missing:true};
        Object.assign(e,{x:P.x+2,y:P.y,z:P.z,hidden:false,flee:0,cop:null,ko72:null,brawl:null,_hhFight:null});
        Object.assign(e.v,{sleeping:false,foe:null,report:null});
        if(!safeSceneActor69(e))return {near:nearStoryActor69(e),hp:e.hp,danger:crossingDanger69(P.x,P.z),name:e.v.name};
        HH.sistersStory.about(e);
        return {id:CINE69.scene?.id};
      })()`);
      assert.equal(result.id,'sisters-about',name+' conversation '+JSON.stringify(result));
    };
    for(const name of ['Battista','Fray Tomás','Inés']) {
      await about(name);
      assert.match(await page.locator('.sceneLine69').innerText(), /interpreter|letters|stop talking/); await choose('end');
    }
    console.log('PASS held/mixed-freedom gates, captivity score and crew reactions');
    await G(`(() => { for(const e of HH.two1125.find())society72().enslaved[e.v.dna.uid].status='freed'; society72().enslaved[${t}.v.dna.uid].wed1125='bargain'; HH.sistersStory.personal(${t}); })()`);
    assert.match(await page.locator('.sceneLine69').innerText(), /settled a price/); await choose('later');
    await G(`society72().enslaved[${t}.v.dna.uid].wed1125='love'; HH.sistersStory.personal(${t})`);
    assert.match(await page.locator('.sceneLine69').innerText(), /without knocking/);
    await G('S.music=false'); await page.waitForTimeout(500);
    assert.equal(await page.evaluate(()=>HearthSoundtrack.status.enabled),false);
    await G('S.music=true'); await page.waitForTimeout(500);
    assert.equal(await page.evaluate(()=>HearthSoundtrack.status.scene),'sistersTavi');
    await choose('later'); await page.waitForTimeout(600);
    assert(!/^sisters/.test(await page.evaluate(()=>HearthSoundtrack.status.scene)));
    console.log('PASS chosen/bargain marriage dialogue, music mute and scene exit');
    for(const name of ['Soren Moss','Tobin Moss']) {
      await G('CAMP70.two1125.ready=dayCount');
      await about(name);
      assert.match(await page.locator('.sceneLine69').innerText(), /carries.*words/);
      assert.match(await page.locator('.sceneLine69').innerText(), /mother argued/); await choose('end');
    }
    console.log('PASS Moss family reactions carried by a nearby sister');
    // They refuse a walk or an invitation when asleep, ill or after dark. The game runs on while the test talks, so each step
    // that needs a willing sister sets those conditions first, and says what had changed.
    const willing = async () => { const was=await G(`(() => { const o=[]; for(const e of [${h},${t}]){ if(e.v.sleeping)o.push(e.v.name+' asleep'); if(e.v.sick>0)o.push(e.v.name+' ill'); e.v.sleeping=false;e.v.sick=0;e.v.foe=null; } if(gameHour()<6||gameHour()>=19)o.push('hour '+gameHour().toFixed(1)); tod=.5; return o; })()`); if(was.length)console.log('  reset before the next step: '+was.join(', ')); };
    // Each sister sets her own terms; the company pays actual coins and brings actual food.
    await G(`dayCount=8;tod=.5;CAMP70.two1125.ready=dayCount;HH.sistersHome.plan(${h})`); await choose('agree'); await choose('end');
    await G(`HH.sistersHome.plan(${t})`); await choose('new'); await choose('end');
    assert.deepEqual(await G('HH.sistersHome.state().plans'),{hesa:'wages',tavi:'neighbours'});
    await willing();await G(`law.purse=1;HH.sistersHome.hire(${h})`); await choose('pay'); await choose('end');
    assert.equal(await G('law.purse'),1);
    await willing();await G(`law.purse=10;HH.sistersHome.hire(${h})`); await choose('pay');
    assert.equal(await G('law.purse'),8);assert.equal(await G(`HH.bondageLife.state(${h}).coins`),2);
    await willing();await G(`delete HH.sistersHome.state().following.hesa;HH.sistersHome.hire(${h})`);
    assert.equal(await page.locator('[data-choice69="pay"]').count(),0);await choose('end');
    await willing();await G(`HH.sistersHome.invite(${t})`);await choose('walk');
    assert.deepEqual(await G('HH.sistersHome.state().following'),{hesa:'hearth',tavi:'hearth'});
    await G(`(() => { const e=${h};e.x=P.x+6;e.z=P.z;paused=false;inMenu=false;pathBudget=5;HH.sistersHome.follow(e,.05); })()`);
    assert(await G(`Math.hypot(${h}.x-P.x,${h}.z-P.z)>4`),'following must walk, not teleport');
    await G(`${h}.x=P.x+1;${t}.x=P.x+2; inv.bread=1;town.stock.bread=3;HH.sistersHome.supper(${t})`);
    await choose('bread');assert.equal(await G("haveAny('bread')"),0);
    await choose('terms');await choose('end');assert(await G('HH.sistersHome.state().done'));
    await G(`HH.sistersHome.rehearse(${t})`);await choose('rush');await choose('end');
    assert.equal(await G('HH.sistersHome.state().practice'),0);
    await G(`HH.sistersHome.rehearse(${t})`);for(let i=0;i<3;i++)await choose('listen');await choose('end');
    assert.equal(await G('HH.sistersHome.state().practice'),1);
    await G(`HH.sistersHome.rehearse(${t})`);assert.equal(await page.locator('[data-choice69="listen"]').count(),0);await choose('end');
    await G(`inv.bread=2;town.stock.bread=0;HH.bondageLife.account(${t})`);await choose('food');await choose('end');
    assert.equal(await G(`HH.bondageLife.state(${t}).food`),2);assert.equal(await G("haveAny('bread')"),0);
    await G(`HH.bondageLife.account(${t})`);await choose('rest');await choose('end');assert(await G(`HH.bondageLife.state(${t}).restUntil>dayCount+tod`));
    const homeSaved=await G('JSON.stringify(extSave().campaign70.two1125.home127)');
    await G(`(() => { const d=JSON.parse(JSON.stringify(extSave()));CAMP70.two1125.home127=null;extLoad(d); })()`);
    assert.equal(await G('JSON.stringify(HH.sistersHome.state())'),homeSaved);
    console.log('PASS individual plans, real wages and food, no double payments, walking, supper, rehearsal, privacy and save continuity');
    await G(`(() => { const e=spawnMob('villager',P.x+2,P.y,P.z);initVillager(e);e.v.dna=randomDNA('m');e.v.name='Person Test127';e.v.age=30;e.v.sleeping=false;cmxIdentity(e,'ndasaro',{ndasaro:1},'enslaved',{castilian:50,saro:100});HH.testUid127=e.v.dna.uid; })()`);
    const captive="villagers().find(e=>e.v.dna?.uid===HH.testUid127)";
    await G(`law.purse=5;HH.bondageLife.account(${captive})`);await choose('coins');await choose('end');
    assert.equal(await G('law.purse'),3);assert.equal(await G(`HH.bondageLife.state(${captive}).coins`),2);
    await G(`HH.bondageLife.account(${captive})`);await choose('rest');await choose('end');
    assert(['home','idle'].includes(await G(`civicWant(${captive},'work',12)`)));
    await G(`freeCore72(${captive},false)`);assert.equal(await G(`cmxHeld(${captive})`),false);
    assert.equal(await G(`HH.bondageLife.state(${captive}).coins`),2);
    await G(`HH.bondageLife.account(${captive})`);await choose('copy');await choose('end');
    assert(await G(`HH.bondageLife.state(${captive}).copies`));
    await G(`HH.bondageLife.account(${captive})`);assert.equal(await page.locator('[data-choice69="copy"]').count(),0);await choose('end');
    await G(`HH.bondageLife.memory(${h})`);await choose('space');await choose('end');
    await G(`HH.bondageLife.ordinary(${t})`);await choose('respect');await choose('end');
    assert(await G(`HH.bondageLife.state(${t}).boundary`));
    console.log('PASS mainland captive accounts, real payments, rest from work, consistent freed status, persistent earnings and duplicate freedom copies');
    // Render the actual instruments, not just their note metadata.
    const rendered = await page.evaluate(async () => {
      const out=[];
      for(const id of Object.keys(HearthSistersMusic.titles)) {
        const ctx=new OfflineAudioContext(1,44100*6,44100), engine=HearthScore.create(ctx,ctx.destination,{owner:'audio2'});
        const bus=engine.createBus(id,0,.01); engine.output.gain.value=1; engine.scheduleBar(id,/sistersDuet|sistersHome/.test(id)?11:0,.02,bus);
        const buffer=await ctx.startRendering(), data=buffer.getChannelData(0);
        let sum=0,peak=0; for(const v of data){sum+=v*v;peak=Math.max(peak,Math.abs(v));}
        out.push({id,rms:Math.sqrt(sum/data.length),peak}); engine.dispose();
      }
      const structural=[];
      for(const id of Object.keys(HearthSistersMusic.titles))for(let bar=0;bar<HearthSistersMusic.bars;bar++){
        const notes=HearthScore.compose(id,bar);
        for(const n of notes)if(!Number.isFinite(n.volume)||!Number.isFinite(n.midi)||n.beat<0||n.beat>=HearthScore.scenes[id].beats||n.length<=0||n.beat+n.length>HearthScore.scenes[id].beats||n.gateBeats>n.length)structural.push(id+':'+bar);
      }
      const base={running:true,dialogue:true,sistersScene:'sistersHome'};
      return {out, structural, danger:HearthScore.select({...base,danger:true}),dead:HearthScore.select({...base,dead:true}),
        normalDanger:HearthScore.select({...base,sistersScene:null,danger:true}), normalDead:HearthScore.select({...base,sistersScene:null,dead:true}),
        call:HearthScore.compose('sistersHesa',0).map(x=>x.role), answer:HearthScore.compose('sistersTavi',0).map(x=>x.role),
        duet:HearthScore.compose('sistersHome',9).map(x=>x.role), held:HearthScore.compose('sistersWithheld',0).map(x=>x.role)};
    });
    assert.deepEqual(rendered.structural,[]);
    assert(rendered.out.every(x=>x.rms>0.00001&&x.peak<1));
    assert.equal(rendered.danger,rendered.normalDanger); assert.equal(rendered.dead,rendered.normalDead);
    assert(rendered.call.includes('hesa-call')&&!rendered.call.includes('tavi-answer'));
    assert(rendered.answer.includes('tavi-answer')&&!rendered.answer.includes('hesa-call'));
    assert(rendered.duet.includes('hesa-call')&&rendered.duet.includes('tavi-answer'));
    assert(!rendered.held.includes('tavi-answer'));
    assert.deepEqual(errors,[]);
    console.log('PASS all seven themes render nonzero, unclipped audio; individual/duet motifs and danger priority',rendered.out);
    await page.goto('http://localhost:' + server.address().port + '/soundtrack/listen.html?collection=sisters');
    assert.equal(await page.locator('#culture').inputValue(),'sisters');
    assert.equal(await page.locator('[data-scene]').count(),7);
    await page.locator('[data-scene="sistersHome"]').click(); await page.waitForTimeout(700);
    assert.equal(await page.evaluate(()=>scene),'sistersHome');
    assert.match(await page.locator('#performance').getAttribute('src'), /sistersHome.m4a$/);
    assert(await page.evaluate(()=>!audio.paused && audio.duration>100));
    await page.locator('#stop').click(); await page.waitForTimeout(500);
    assert(await page.evaluate(()=>audio.paused));
    if(process.env.SHOTS){fs.mkdirSync(process.env.SHOTS,{recursive:true}); await page.screenshot({path:path.join(process.env.SHOTS,'sisters-music.png'),fullPage:true});}
    console.log('PASS listening collection: seven playable themes and Stop control');
    fs.writeFileSync(path.resolve(__dirname,'../validation/sisters-story.json'),JSON.stringify({mode,checks:['testimony','correction','daily limits','song prerequisites','repeat limits','journal','save/load','captivity','crew reactions','live score','rendered themes','danger priority','personal plans','paid walks','family supper','rehearsal','personal accounts','privacy','freedom copies','48-bar score'],rendered:rendered.out},null,2)+'\n');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
