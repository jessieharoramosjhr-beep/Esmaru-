/* Browser audio regression: actual MP3 decoding, cue routing, finite voices, mute, missing files and menu integration.
   CHROMIUM_PATH=/usr/bin/chromium node tests/audio.cjs */
'use strict';
const assert = require('assert/strict'), fs = require('fs'), path = require('path'), http = require('http');
const { chromium } = require('playwright');
const pad = require('./xbox-pad.cjs');
const root = path.resolve(__dirname, '../game');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'audio/sfx/MANIFEST.json')));
const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname === '/audio-test') { res.setHeader('Content-Type', 'text/html'); return res.end('<script src="/sfx-catalog.js"></script><script src="/sfx-bank.js"></script><script src="/soundtrack/hearth-soundscape.js"></script>'); }
  const file = path.resolve(root, '.' + decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname));
  if (!file.startsWith(root + path.sep)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, data) => { if (err) { res.writeHead(404); return res.end(); }
    res.setHeader('Content-Type', ({'.js':'text/javascript','.html':'text/html','.mp3':'audio/mpeg','.json':'application/json','.m4a':'audio/mp4'})[path.extname(file)] || 'application/octet-stream'); res.end(data); });
});
(async () => {
  await new Promise(r => server.listen(0, r));
  for (const [id,a] of Object.entries(manifest.assets)) {
    const source=manifest.sources[a.source]; assert(source?.evidence && source.research_note && source.author && source.source_url && source.license_url, 'Research/credit missing: '+id);
    assert.equal(require('crypto').createHash('sha256').update(fs.readFileSync(path.join(root,a.file))).digest('hex'),a.sha256);
    /* a sound that is played whole (the quern, her breath) has no slices */
    assert((a.slices||[]).every(([offset,duration])=>offset>=0 && duration>0 && offset+duration<=a.duration));
  }
  const base = 'http://127.0.0.1:' + server.address().port;
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required'] });
  try {
    const page = await browser.newPage({serviceWorkers:'block'}); const errors = []; await pad.install(page.context());
    // The title's optional animated demo starts a separate world. Disable it to keep this audio fixture deterministic.
    await page.addInitScript(() => { try { const settings=JSON.parse(localStorage.getItem('hh_settings') || '{}'); settings.menuWorld94=false; localStorage.setItem('hh_settings',JSON.stringify(settings)); } catch (_) {} });
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(base + '/audio-test');
    // Render only wind through the real outdoor bus, after the initial loop fade.
    const wind = await page.evaluate(async () => {
      window.HH_AMB_FILES = ['wind','windTrees'];
      async function render(windStrength,localSpeed,forest=false,outGain=1) {
        const ctx = new OfflineAudioContext(2, 32000*3, 32000);
        const engine = HearthSoundscape.create(ctx,ctx.destination);
        const slot = forest ? 'windTrees' : 'wind';
        engine.update({enabled:true,nature:true,bed:false,inside:false,worldGain:1,windPan:.35,
          windStrength,localSpeed,forest,outGain,daylight:1,hour:12,rain:0});
        for(let i=0;i<100&&engine.status.amb[slot]?.state==='loading';i++)
          await new Promise(r=>setTimeout(r,20));
        engine.update({});
        if(!engine.status.amb[slot]?.playing) throw Error('No playback for '+slot);
        const b = await ctx.startRendering();
        const rms = channel => Math.sqrt(b.getChannelData(channel).subarray(64000)
          .reduce((sum,v)=>sum+v*v,0)/32000);
        engine.dispose();
        return [rms(0),rms(1)];
      }
      return {calm:await render(.18,0), gust:await render(.8,3),
        trees:await render(.8,3,true), shut:await render(.8,3,false,.11)};
    });
    assert(wind.gust[1]>wind.calm[1]*4 && wind.gust[1]>wind.gust[0] && wind.trees[1]>.0001);
    assert(wind.shut[1]<wind.gust[1]*.2 && wind.shut[1]>0);
    console.log('PASS dry gust, pan, canopy, closed door RMS',wind);
    await page.reload(); // Clear the wind-only bank before testing the full mix.
    const decoded = await page.evaluate(async () => {
      const ctx = new AudioContext(), bank = HearthSfxBank.shared(ctx); await ctx.resume();
      const bad = [];
      for (const key of Object.keys(HearthSfxCatalog.cues)) { await bank.prime([key]); if (!bank.pick(key)) bad.push(key); }
      await bank.prime(['stepGravel']);
      const nonrepeat = new Set(Array.from({length: 12}, () => bank.pick('stepGravel').offset));
      const engine = HearthSoundscape.create(ctx, ctx.destination); engine.update({enabled:true, bed:false, inside:true, nature:false});
      const played = [];
      for (const key of ['stepGrass','stepStone','stepWood','stepSand','stepMud','stepLeaves','stepWater','stepHoof','swimStroke','swimEnter','swimDuck','swimBubble','hitFist','hitBlade','hitAxe','hitKnife','hitJar','parry','breakWood','hitStone']) {
        await bank.prime([key]);
        if (engine.play(key, {gain:.1}, {cooldown:0})) played.push([key, engine.status.history.at(-1)?.recording]);
        await new Promise(r => setTimeout(r, 30));
      }
      await bank.prime(['cat']);
      const mutedNature = engine.play('cat', {}, {cooldown:0});
      engine.update({nature:true, natureLevel:.5}); const unmutedNature = engine.play('cat', {gain:.1}, {cooldown:0});
      engine.update({enabled:false}); const stopped = engine.play('hitFist');
      engine.update({enabled:true, story:false}); const storyOff = engine.play('hitFist');
      await new Promise(r => setTimeout(r, 5000)); engine.update({enabled:false});
      const voices = engine.status.voices, status = bank.status;
      engine.update({enabled:true, nature:true, inside:false, water:1, sea:false, shore:false, worldGain:1, daylight:.5, hour:12, forest:false, rain:0, zone:null});
      await new Promise(r=>setTimeout(r,1000)); engine.update({});
      const stream=engine.status.amb.stream;
      engine.dispose();
      // A failed optional sample must fail silently, never schedule delayed playback.
      const broken = HearthSfxBank.create(ctx, {assets:{bad:{file:'/missing.mp3',slices:[[0,.2]]}},cues:{bad:['bad']}});
      await broken.prime(['bad']); const missing = broken.pick('bad'), missingState = broken.status.assets.bad; broken.dispose();
      await ctx.close(); return {bad, variation:nonrepeat.size, played, mutedNature, unmutedNature, stopped, storyOff, voices, status, missing, missingState, stream};
    });
    assert.deepEqual(decoded.bad, []); assert(decoded.variation > 1);
    assert.equal(decoded.played.length, 20); assert(decoded.played.every(([,recording]) => recording));
    assert.equal(decoded.mutedNature, false); assert.equal(decoded.unmutedNature, true); assert.equal(decoded.stopped, false); assert.equal(decoded.storyOff, false);
    assert.equal(decoded.stream.state,'ready'); assert(decoded.stream.playing);
    assert.equal(decoded.voices, 0); assert(decoded.status.bytes <= 12*1024*1024); assert.equal(decoded.missing,null); assert.equal(decoded.missingState,'missing');
    console.log('PASS all ' + Object.keys(manifest.assets).length + ' local MP3s decode; cues use recordings, variants, category mute, stop, finite voices, 12 MiB bound, missing-file fallback');
    // Render actual sample output. Quiet/strong gain ratio must survive the engine's routing and limiter.
    const levels = await page.evaluate(async () => {
      async function render(level) {
        const ctx = new OfflineAudioContext(1, 32000, 32000), bank = HearthSfxBank.shared(ctx); await bank.prime(['stepWood']);
        const engine = HearthSoundscape.create(ctx, ctx.destination); engine.update({enabled:true, nature:false, bed:false, worldGain:0, inside:true});
        const random=Math.random; Math.random=()=>.25;
        try { engine.play('stepWood', {gain:1}, {level,cooldown:0}); } finally { Math.random=random; }
        const out = await ctx.startRendering();
        const samples = out.getChannelData(0), energy = Math.sqrt(samples.reduce((sum,v)=>sum+v*v,0)/samples.length); engine.dispose(); return energy;
      }
      return [await render(.2),await render(.8)];
    });
    assert(levels[0]>0 && levels[1]>levels[0]*2.5); console.log('PASS rendered quiet and loud footsteps produce distinct nonzero output');
    await page.goto(base + '/index.html?qa', {timeout:120000});
    await page.waitForFunction(() => !document.getElementById('boot110') && window.AudioQA112, null, {timeout:120000});
    // Audio starts without a pointer gesture (autoplay flag); title/paused UI must still work.
    await page.evaluate(async () => { const q=AudioQA112; q.menu('uiSelect'); await HearthSfxBank.shared(HearthSoundtrack.engines.context).prime(['uiFocus','uiSelect']); });
    const ui = await page.evaluate(async () => {
      const q=AudioQA112, before=EsmaruAudio.status.ui.length;
      q.menu('uiFocus'); await new Promise(r => setTimeout(r,110));
      const button=document.createElement('button'); button.textContent='Audio test'; document.body.appendChild(button);
      button.onclick=()=>q.menu('uiSelect'); button.click(); // global capture + local handler must sound once
      const entries=EsmaruAudio.status.ui.slice(before); button.remove();
      const beforeMute=EsmaruAudio.status.ui.length, volume=q.settings.volume; q.settings.volume=0;
      await new Promise(r => setTimeout(r,110)); q.menu('uiSelect'); q.settings.volume=volume;
      const result={entries, muteCount:EsmaruAudio.status.ui.length-beforeMute, state:q.state()};
      return result;
    });
    assert.deepEqual(ui.entries.map(x=>x.kind),['uiFocus','uiSelect']); assert.equal(ui.muteCount,0); assert.equal(ui.state.running,false);
    /* Controller on the menu: two D-pad moves focus two buttons, A selects once (test buttons stand in for the title list). */
    await page.evaluate(() => {
      const sc=document.getElementById('screen'); window.__audioKeep=[...sc.childNodes]; sc.classList.remove('hidden');
      const box=document.createElement('div'); box.id='audio-ui-test';
      for (const name of ['one','two']) { const b=document.createElement('button'); b.className='btn'; b.textContent=name; b.id='audio-'+name; b.style='width:100px;height:50px'; b.onclick=()=>AudioQA112.menu('uiSelect'); box.appendChild(b); }
      sc.replaceChildren(box); window.__padLive=true;
    });
    await page.waitForTimeout(400);
    const uiBefore=await page.evaluate(()=>EsmaruAudio.status.ui.at(-1)?.time ?? -1);
    const at=()=>page.evaluate(()=>document.querySelector('.padfocus')?.id||'none');
    const steps=[await at()];
    for (const d of [pad.DOWN,pad.DOWN,pad.UP]) { await pad.press(page,d,120); await page.waitForTimeout(450); steps.push(await at()); }
    await pad.press(page,pad.A,120); await page.waitForTimeout(200);
    const nav=await page.evaluate(t=>EsmaruAudio.status.ui.filter(e=>e.time>t),uiBefore);
    console.log('controller ui sounds', steps.join('>'), nav.map(e=>e.kind).join(','));
    for (let i=1;i<steps.length;i++) assert.notEqual(steps[i],steps[i-1],'D-pad moved focus');
    assert.deepEqual(nav.map(e=>e.kind),['uiFocus','uiFocus','uiFocus','uiSelect']);
    await page.evaluate(()=>{ document.getElementById('screen').replaceChildren(...window.__audioKeep); });

    await page.waitForTimeout(120);
    const removedClick = await page.evaluate(() => {
      const b=document.createElement('button'); b.textContent='Remove on capture'; document.body.appendChild(b);
      const before=EsmaruAudio.status.ui.at(-1)?.time ?? -1;
      const remove=e=>{if(e.target===b)b.remove();}; window.addEventListener('click',remove,{capture:true,once:true}); b.click();
      return EsmaruAudio.status.ui.filter(e=>e.time>before).map(e=>e.kind);
    });
    assert.deepEqual(removedClick,['uiSelect']);

    console.log('PASS controller D-pad focus and A select feedback without duplicate click sounds');
    const species = await page.evaluate(() => {
      const q=AudioQA112,p=q.player, at={x:p.x,y:p.y,z:p.z,hp:10};
      return {cat:EsmaruAudio.animal({...at,K:{species:'cat'}}),dead:EsmaruAudio.animal({...at,type:'pig9',dead:true}),hen:EsmaruAudio.animal({...at,type:'hen9'}),quiet:EsmaruAudio.animal({...at,type:'centipede72'}),water:EsmaruAudio.material(p.x,p.y,p.z,true),rat:EsmaruAudio.animal({...at,type:'rat72',graze72:1}),rabbit:EsmaruAudio.animal({...at,type:'rabbit',vx:1})};
    });
    assert.deepEqual(species,{cat:'cat',dead:null,hen:'hen',quiet:null,water:'stepWater',rat:'ratFeed',rabbit:'rabbitMove'});
    assert.deepEqual(errors,[]); console.log('PASS paused/title menu selection, hover cue, click deduplication, mute and species/state routing');
    // A separate deterministic 256-cell world avoids title-demo state and keeps the action fixture reproducible.
    // New games are sized by hh_new_ws/hh_new_wy (1.13); set them too, or New Creative resizes, reloads, and this script resets the size in a loop.
    const livePage=await browser.newPage({serviceWorkers:'block'}); livePage.on('pageerror',e=>errors.push(e.message)); await pad.install(livePage.context());
    await livePage.addInitScript(()=>{localStorage.setItem('hh_ws','256');localStorage.setItem('hh_new_ws','256');localStorage.setItem('hh_wy','48');localStorage.setItem('hh_new_wy','48');localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:false,quality:0}));window.__seed=12345;});
    await livePage.goto(base + '/index.html?qa', {timeout:120000});
    await livePage.waitForFunction(() => window.AudioQA112 && document.querySelector('#screen [data-a="new-creative"]'), null, {timeout:120000});
    // The animated menu's hover description changes its layout; activate the actual button without coordinate timing.
    // Start the Creative game on the controller: D-pad to the button, then A.
    const creative = await livePage.evaluate(()=>{const b=document.querySelector('#screen [data-a="new-creative"]');return (b.getAttribute('aria-label')||b.textContent).replace(/\s+/g,' ').trim();});
    assert.equal(await pad.choose(livePage, '^'+pad.escape(creative), '#screen'), true, 'controller could not start the Creative game');
    await livePage.waitForFunction(()=>window.AudioQA112 && AudioQA112.state().running && !AudioQA112.state().paused && !AudioQA112.state().inMenu, null, {timeout:120000});
    await livePage.waitForTimeout(1500);
    const live = await livePage.evaluate(async () => {
      const q=AudioQA112, bank=HearthSfxBank.shared(HearthSoundtrack.engines.context);
      await bank.prime(['stepWood','stepStone','stepSand','stepWater','swimStroke','swimEnter','swimBubble','hitAxe','hitBlade','hitStone']);
      const p=q.player, saved={x:p.x,y:p.y,z:p.z,vx:p.vx,vy:p.vy,vz:p.vz,flying:p.flying,inWater:p.inWater,sprint:p.sprint};
      p.flying=false;p.inWater=false;p.sprint=false;p.vx=2;p.vz=0;p.vy=0;p.y=Math.floor(p.y)+3.02;
      const x=Math.floor(p.x),y=Math.floor(p.y-.08),z=Math.floor(p.z), before=q.get(x,y,z), result=[];
      q.swim.swim=false;q.swim.wade=false;
      // Right after a new game starts the engine can drop a cue before its first state sync (seen intermittently in old and new builds alike); retry once after a short wait.
      const stepOnce=async()=>{const n=HearthIslandAudio.status.history.length;q.step();if(HearthIslandAudio.status.history.length===n){const at={x:p.x,y:p.y,z:p.z};await new Promise(r=>setTimeout(r,300));Object.assign(p,at,{vx:2,vy:0,vz:0,flying:false,inWater:false});q.swim.swim=false;q.swim.wade=false;q.step();}};
      for(const b of [q.blocks.planks,q.blocks.stone,q.blocks.sand]) { q.setBlock(x,y,z,b); await stepOnce(); result.push(HearthIslandAudio.status.history.at(-1)); }
      q.swim.wade=true; q.step(); result.push(HearthIslandAudio.status.history.at(-1)); q.swim.wade=false;
      for(const k of ['stroke','enter','bubble']) { q.swimSfx(k); result.push(HearthIslandAudio.status.history.at(-1)); }
      HH.run('combat:hit',{item:'axe',entity:p,heavy:true,damage:15}); result.push(HearthIslandAudio.status.history.at(-1));
      HH.run('combat:hit',{item:'stone',entity:p,damage:5}); result.push(HearthIslandAudio.status.history.at(-1));
      q.setBlock(x,y,z,before); Object.assign(p,saved);
      return { events:result.map(e=>({kind:e.kind,recording:e.recording})) };
    });
    assert.deepEqual(live.events.map(e=>e.kind),['stepWood','stepStone','stepSand','stepWater','swimStroke','swimEnter','swimBubble','hitBlade','hitStone']);
    assert(live.events.every(e=>e.recording)); assert(live.events[7].recording.includes('fist-heavy'));
    assert.deepEqual(errors,[]); console.log('PASS actual game footstep/swimming wrappers and combat events preserve terrain, material and axe identity');

    await livePage.close();
    await page.close();
    // The real service worker must install all new files and serve one when network is unavailable.
    const context = await browser.newContext(); const offline = await context.newPage();
    await offline.goto(base + '/index.html', {timeout:120000});
    /* the offline copy keeps everything in one store, by path and fingerprint; the worker says when it is complete (game/sw.js, docs/IPHONE.md) */
    const cache = await offline.evaluate(async () => { await navigator.serviceWorker.ready;
      if(!navigator.serviceWorker.controller) await new Promise(resolve=>navigator.serviceWorker.addEventListener('controllerchange',resolve,{once:true}));
      const ask=()=>new Promise(r=>{const c=new MessageChannel(),on=e=>{if(e.data&&e.data.offline16){navigator.serviceWorker.removeEventListener('message',on);r(e.data.offline16)}};navigator.serviceWorker.addEventListener('message',on);navigator.serviceWorker.controller.postMessage({offline16:1,build:/hh_build=(esmaru-[\w.-]+)/.exec(document.querySelector('link[rel=manifest]').href)[1],fill:4000});setTimeout(()=>r(null),9000)});
      for(let i=0;i<30;i++){const s=await ask();if(s&&s.now&&s.have>=s.need)break;await new Promise(r=>setTimeout(r,1000))}
      const name=(await caches.keys()).find(k=>k==='esmaru-files'); const c=await caches.open(name);
      return {name, files:(await c.keys()).map(r=>new URL(r.url).pathname)}; });
    const expected=Object.values(manifest.assets).map(a=>'/'+a.file);
    const gone=expected.filter(file=>!cache.files.includes(file)); assert(!gone.length,'not kept for playing offline: '+gone.join(' '));
    await context.setOffline(true);
    const fetched=await offline.evaluate(async () => { const r=await fetch('./audio/sfx/water-hand.mp3'); return {ok:r.ok,size:(await r.arrayBuffer()).byteLength}; });
    assert(fetched.ok && fetched.size>1000); await context.close();
    console.log('PASS service worker precaches all new sounds; swimming sample is available offline');
    const result={version:manifest.version,assets:Object.keys(manifest.assets).length,slices:Object.values(manifest.assets).reduce((n,a)=>n+(a.slices||[]).length,0),bytes:manifest.total_bytes,decodedBytes:decoded.status.bytes,renderedLevels:levels,checks:['decode','recorded routing','variation','mute','voice cleanup','missing assets','menu deduplication','species routing','offline']};
    fs.writeFileSync(path.resolve(__dirname,'../validation/sfx.json'),JSON.stringify(result,null,2)+'\n');
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;}).finally(()=>server.close());
