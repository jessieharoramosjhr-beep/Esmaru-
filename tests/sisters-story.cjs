/* Real browser regression for the sisters' story, persisted state and rendered score.
   CHROMIUM_PATH=/usr/bin/chromium node tests/sisters-story.cjs */
'use strict';
const assert = require('assert/strict'), http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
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
    await page.addInitScript(() => { window.__HH_TEST = 1; window.__seed = 12345; localStorage.setItem('hh_ws','256'); localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:false,quality:0})); });
    page.on('pageerror', e => errors.push(e.message));
    await page.goto('http://localhost:' + server.address().port + '/index.html?qa', {timeout:120000});
    await page.waitForFunction(() => window.__fix111 && !document.getElementById('boot110'), null, {timeout:120000});
    const G = code => page.evaluate(s => __fix111.ev(s), code);
    const choose = async id => { const b = page.locator('[data-choice69="' + id + '"]'); await b.waitFor({state:'visible'}); await b.click({force:true}); };
    // Start through the real menu; subsequent fixture placement avoids walking the entire island in a regression test.
    await page.evaluate(mode => [...document.querySelectorAll('#screen button')].find(b => b.textContent.includes(mode)).click(),mode);
    await page.waitForFunction(() => __fix111.ev('running && HH.two1125.find().length === 2'), null, {timeout:120000});
    await G(`(() => { if (typeof CINE84 !== 'undefined') CINE84.on = false; endStoryScene69(false); closePanel(); paused = false; inMenu = false; })()`);
    const setup = await G(`(() => { const a=HH.two1125.find(); for(let i=0;i<a.length;i++){const e=a[i];e.x=P.x+1+i;e.y=P.y;e.z=P.z;e.hidden=false;e.v.sleeping=false;e.v.foe=null;addFriend(e,20);} P.hp=100; COMBAT66.active=false; return a.map(e=>({name:e.v.name,held:HH.two1125.isHeld(e)})); })()`);
    assert.deepEqual(setup.map(x=>x.held),mode === 'The Dark Path' ? [true,true] : [false,false]);
    console.log('PASS '+mode+' spawns both sisters with the correct freedom status');
    if(mode === 'The Dark Path') {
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
    assert.deepEqual(await G(`({h:friendOf(${h}),t:friendOf(${t}),social:P.social})`),before);
    console.log('PASS Tavi: two parts, reunion and proximity gates; no repeat friendship/social rewards');
    await G(`HH.sistersStory.personal(${t})`); await page.waitForTimeout(600);
    const music = await page.evaluate(() => HearthSoundtrack.status);
    assert.equal(music.scene,'sistersTavi'); assert(music.enabled); assert.equal(music.recorded.playing,false);
    await choose('later');
    await G(`storyJournal69()`); assert.equal(await page.locator('[data-sisters-story]').count(),1);
    await page.locator('[data-sisters-story]').click(); assert.match(await page.locator('#screen').innerText(), /3\/3|3 \/ 3/);
    await G('closePanel()');
    const saved = await G('JSON.stringify(extSave().campaign70.two1125.story)');
    await G(`(() => { const d=JSON.parse(JSON.stringify(extSave())); CAMP70.two1125.story=null; extLoad(d); })()`);
    assert.equal(await G('JSON.stringify(HH.sistersStory.state())'),saved);
    console.log('PASS story journal, live character music and extSave/extLoad round trip');
    // Mixed freedom and captivity must not reveal either half or let a duet play.
    await G(`(() => { const e=${t}; society72().enslaved[e.v.dna.uid].status='held'; HH.sistersStory.half(${h}); })()`);
    assert.equal(await page.locator('[data-choice69="keep"]').count(),0); await choose('end');
    await G(`HH.sistersStory.together(${t})`); assert.equal(await page.locator('[data-choice69="listen"]').count(),0); await choose('end');
    await G(`HH.sistersStory.personal(${t})`); await page.waitForTimeout(500);
    assert.equal(await page.evaluate(()=>HearthSoundtrack.status.scene),'sistersWithheld');
    await choose('later');
    for(const name of ['Battista','Fray Tomás','Inés']) {
      await G(`(() => { const e=campaignPerson70(${JSON.stringify(name)}); e.x=P.x+2;e.y=P.y;e.z=P.z;e.v.sleeping=false;e.hidden=false;HH.sistersStory.about(e); })()`);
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
      await G(`(() => { CAMP70.two1125.ready=dayCount; const e=campaignPerson70(${JSON.stringify(name)});e.x=P.x+2;e.y=P.y;e.z=P.z;e.hidden=false;e.v.sleeping=false;HH.sistersStory.about(e); })()`);
      assert.match(await page.locator('.sceneLine69').innerText(), /carries.*words/);
      assert.match(await page.locator('.sceneLine69').innerText(), /mother argued/); await choose('end');
    }
    console.log('PASS Moss family reactions carried by a nearby sister');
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
      const base={running:true,dialogue:true,sistersScene:'sistersHome'};
      return {out, danger:HearthScore.select({...base,danger:true}),dead:HearthScore.select({...base,dead:true}),
        normalDanger:HearthScore.select({...base,sistersScene:null,danger:true}), normalDead:HearthScore.select({...base,sistersScene:null,dead:true}),
        call:HearthScore.compose('sistersHesa',0).map(x=>x.role), answer:HearthScore.compose('sistersTavi',0).map(x=>x.role),
        duet:HearthScore.compose('sistersHome',9).map(x=>x.role), held:HearthScore.compose('sistersWithheld',0).map(x=>x.role)};
    });
    assert(rendered.out.every(x=>x.rms>0.00001&&x.peak<1));
    assert.equal(rendered.danger,rendered.normalDanger); assert.equal(rendered.dead,rendered.normalDead);
    assert(rendered.call.includes('hesa-call')&&!rendered.call.includes('tavi-answer'));
    assert(rendered.answer.includes('tavi-answer')&&!rendered.answer.includes('hesa-call'));
    assert(rendered.duet.includes('hesa-call')&&rendered.duet.includes('tavi-answer'));
    assert(!rendered.held.includes('tavi-answer'));
    assert.deepEqual(errors,[]);
    console.log('PASS all five themes render nonzero, unclipped audio; individual/duet motifs and danger priority',rendered.out);
    await page.goto('http://localhost:' + server.address().port + '/soundtrack/listen.html?collection=sisters');
    assert.equal(await page.locator('#culture').inputValue(),'sisters');
    assert.equal(await page.locator('[data-scene]').count(),5);
    await page.locator('[data-scene="sistersHome"]').click(); await page.waitForTimeout(700);
    assert.equal(await page.evaluate(()=>engine.status.scene),'sistersHome');
    assert(await page.evaluate(()=>engine.status.enabled));
    await page.locator('#stop').click(); await page.waitForTimeout(500);
    assert.equal(await page.evaluate(()=>engine.status.enabled),false);
    if(process.env.SHOTS){fs.mkdirSync(process.env.SHOTS,{recursive:true}); await page.screenshot({path:path.join(process.env.SHOTS,'sisters-music.png'),fullPage:true});}
    console.log('PASS listening collection: five playable themes and Stop control');
    fs.writeFileSync(path.resolve(__dirname,'../validation/sisters-story.json'),JSON.stringify({mode,checks:['testimony','correction','daily limits','song prerequisites','repeat limits','journal','save/load','captivity','crew reactions','live score','rendered themes','danger priority'],rendered:rendered.out},null,2)+'\n');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
