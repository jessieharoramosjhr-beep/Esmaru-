/* Her safe house, played on the virtual Xbox controller in Lisuna's own act (CLAUDE.md section 6).

   Jessie, 24 Dec 2026: "the camera will turn the players head in the direction of the Shepards pole, and a button that
   says pick up"; "she puts it back in the same spot when she's not using, she also sleeps in that house"; "make it her
   safe house basically lol"; "she takes it everywhere for protection".

   This plays the game the way she is really played: inside the island act (055zzzb). In the ordinary game the player is
   never Lisuna, and the first version of this test stood in the founder's shoes and passed while the feature did
   nothing in her act. That is what it is for now.

   PART=chase (default): the supper, Aulinai's wave, control comes back, her head turns to the pole by her door, the
     button says Pick up, Y sends her up to it, she takes it, Aulinai waited, and she carries it into the night.
   PART=day: an open day. The pole is with her; at its spot the button says Leave the pole and Y leans it back on the
     same spot, where it is drawn; Y takes it again; RT stabs with it; the walk's own Y gives way; a pole that broke
     under her is replaced on its spot once she has slept.
   Both parts end by checking that no module recorded an error and that the page threw nothing.

   Screenshots: qa/safe-house/.
   Run: ISLAND_SEED=905357006 node tests/her-safe-house.cjs
        ISLAND_SEED=905357006 PART=day node tests/her-safe-house.cjs */
const fs = require('node:fs'), path = require('node:path'), http = require('node:http'), assert = require('node:assert/strict');
const { chromium } = require('playwright'), pad = require('./xbox-pad.cjs');
const root = path.resolve('game'), OUT = 'qa/safe-house', PART = process.env.PART || 'chase';
fs.mkdirSync(OUT, { recursive: true });
const server = http.createServer((req, res) => {
  const f = path.resolve(root, '.' + decodeURIComponent(new URL(req.url, 'http://localhost').pathname));
  if (!f.startsWith(root + path.sep)) { res.writeHead(403); return res.end(); }
  fs.readFile(f, (e, b) => {
    if (e) { res.writeHead(404); return res.end(); }
    const mime = { '.js': 'text/javascript', '.mp4': 'video/mp4', '.m4a': 'audio/mp4', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json' };
    res.setHeader('Content-Type', mime[path.extname(f)] || 'application/octet-stream'); res.end(b);
  });
});
const kill = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 900000);
(async () => {
  await new Promise(ok => server.listen(0, '127.0.0.1', ok));
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
  let failed = false;
  try {
    const ctx = await browser.newContext({ viewport: { width: 1040, height: 620 }, serviceWorkers: 'block' });
    await pad.install(ctx);
    if (process.env.ISLAND_SEED) await ctx.addInitScript(v => { window.__seed = v; }, Number(process.env.ISLAND_SEED));
    await ctx.addInitScript(() => {
      window.__HH_TEST = 1;
      localStorage.setItem('hh_settings', JSON.stringify({ menuWorld94: true, dist: 0, quality: 1, reduce: true }));
      const id = setInterval(() => { if (window.__fix111) { clearInterval(id); __fix111.ev('const originalRender=render;window.__origRender=render;render=function(){if(window.__paint){window.__paint=false;originalRender()}}'); } }, 10);
    });
    const page = await ctx.newPage(), errors = [];
    page.on('pageerror', e => { console.log('PAGEERROR', e.stack || e.message); errors.push(e.message); });
    page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push(m.text()); });
    const ev = s => page.evaluate(x => __fix111.ev(x), s);
    const J = async s => JSON.parse(await ev('JSON.stringify(' + s + ')'));
    const press = (b, ms) => pad.press(page, b, ms);
    const paint = async () => { await page.evaluate(() => { window.__paint = true; }); await page.waitForFunction(() => !window.__paint, null, { timeout: 120000 }); };
    const shot = async n => { await paint(); await page.screenshot({ path: path.join(OUT, n + '.png'), timeout: 120000 }); };
    const safe = () => J('SAFE16.state()');

    await page.goto('http://127.0.0.1:' + server.address().port + '/index.html?qa');
    await page.waitForFunction(() => !document.querySelector('#boot110') && document.querySelector('#newCampaign70')?.innerText.includes('The Story'), null, { timeout: 240000 });
    assert.ok(await pad.choose(page, 'The Story', '#screen'));
    await page.waitForSelector('#secondKnock');
    await press(pad.A, 95);                                         /* skip the film; her night plays either way */
    await page.waitForSelector('#screen [data-own16]', { timeout: 200000 });

    /* An open day is staged. The chase is played from the supper, because the wave is what turns her head. */
    if (PART === 'day') {
      const story = { told: false, bread: false, knocked: true, noise: 1, warning: 'silent', lamp: 'dark', trust: false,
        cord: 'wrist', post: 'guard', listen: 'heard', sawCloth: true, foldKnock: true, fold: 'kept',
        prep16: { leg: 'spring', tod: .30, focus: 100 } };
      await ev('HH.firstNight.stage(' + JSON.stringify({ pending: true, leg: 'spring', story }) + ')');
    }
    assert.ok(await pad.choose(page, '^No', '#screen'));
    await page.waitForSelector('#lisunaNight', { state: 'attached', timeout: 200000 });

    if (PART === 'chase') {
      /* ---------- the supper, the wave, and the pole by her door ---------- */
      await page.waitForSelector('#table16', { timeout: 200000 });
      for (let i = 0; i < 26; i++) {                                /* the dinner clock, the way PART=wave moves it */
        await ev('HH.birthday16.advanceTo(239)');
        if (+(await ev('HH.birthday16.trace()?.time') || 0) >= 239) break;
        await press(pad.Y); await page.waitForTimeout(900);
      }
      await page.waitForSelector('#lisunaNight nav button', { timeout: 120000 });
      for (let i = 0; i < 4 && await page.locator('#lisunaNight nav button').count(); i++) { await press(pad.A); await page.waitForTimeout(800); }
      await page.waitForFunction(() => ['turn', 'offer'].includes(__fix111.ev('SAFE16.beat')), null, { timeout: 120000 });

      const spot = await safe();
      console.log('the spot', spot);
      assert.ok(spot.spots >= 1 && spot.x !== null, 'her house gave the pole a spot');
      assert.equal(spot.pole, 1, 'it starts on that spot, not in her hands');
      assert.ok(spot.turns >= 1, 'the wave turned her head to it');

      await page.waitForFunction(() => __fix111.ev('SAFE16.beat') === 'offer', null, { timeout: 30000 });
      const look = await J('({facing:SAFE16.facing(),away:SAFE16.away(),shown:SAFE16.shown,hold:SAFE16.hold,lead:HH.islandNight.trace().lead})');
      console.log('looking at it', look);
      assert.ok(look.facing > .72, 'she is facing the pole when the button comes up: ' + look.facing.toFixed(2));
      assert.match(look.shown, /Pick up the pole/);
      assert.equal(look.hold, 2, 'Aulinai stands and watches while the offer is up');
      assert.equal(look.lead.lost, false, 'and she cannot be lost in the meantime');
      await shot('1-head-turned');

      /* Y: she goes up to it herself, takes it, and turns back to Aulinai. */
      await press(pad.Y, 160);
      await page.waitForFunction(() => __fix111.ev('SAFE16.state().took') > 0, null, { timeout: 90000 });
      const got = await safe();
      console.log('took it', got);
      assert.equal(got.pole, 0, 'the pole is in her hands');
      assert.equal(got.with, true);
      assert.ok(got.runs >= 1, 'she ran up to it herself');
      assert.ok(Math.hypot(got.x - got.stand[0], got.z - got.stand[2]) < 1.4, 'and she is standing at its spot');
      assert.equal(await ev('POLE16.act.ready'), true, 'POLE16 has it drawn for her');
      await shot('2-pole-in-hand');

      await page.waitForFunction(() => __fix111.ev('SAFE16.beat') === '', null, { timeout: 30000 });
      const after = await J('({lead:HH.islandNight.trace().lead,shown:SAFE16.shown})');
      console.log('back to Aulinai', after);
      assert.equal(after.lead.lost, false, 'Aulinai waited for her');
      assert.equal(after.shown, '', 'the button is gone once she has it');

      /* She walks on with it, and it is drawn in her hands every frame of the chase. */
      await pad.axis(page, 1, -1); await page.waitForTimeout(1600); await pad.axis(page, 1, 0);
      const before = +(await ev('POLE16.act.S.n'));
      await shot('3-carried-on-the-chase');                         /* the test paints on demand: one frame, then count */
      const moved = await J('({has:POLE16.act.S.has,n:POLE16.act.S.n,err:POLE16.act.S.err,lost:HH.islandNight.trace().lead.lost})');
      console.log('walking with it', moved, 'drawn before this frame', before);
      assert.equal(moved.has, true, 'she still has it on the move');
      assert.ok(moved.n > before, 'it is drawn in her hands on the frame that was painted');
      assert.ok(!moved.err, 'and nothing threw while she carried it');
      console.log('PASS the wave turns her head, Y sends her up for the pole, and she carries it into the night');
    } else {
      /* ---------- an open day: carry it, leave it, take it, stab, sleep ---------- */
      await page.waitForFunction(() => __fix111.ev("HH.islandNight.trace()?.stop==='spring'"), null, { timeout: 200000 });
      /* The walk itself has to begin before the pole is decided: that is where she either has it or leans it back. */
      await page.waitForFunction(() => __fix111.ev("SAFE16.REC.leg==='spring'"), null, { timeout: 120000 });
      await page.waitForTimeout(600);
      const start = await safe();
      console.log('the open day starts', start);
      assert.ok(start.x !== null, 'the spot was found for her house');
      assert.equal(start.with, true, 'away from home she has it with her: she takes it everywhere');
      assert.equal(await ev('POLE16.act.ready'), true);

      /* RT is her stab wherever she is. */
      await press(7, 140);
      await page.waitForTimeout(100);
      const jab = await J('({kind:POLE16.act.S.kind,landed:POLE16.act.S.landed,err:POLE16.act.S.err})');
      console.log('RT', jab);
      assert.ok(!jab.err, 'the stab threw nothing');
      await shot('day-1-stab');

      /* At its spot: Leave the pole, and it goes back exactly there and is drawn leaning. */
      await ev('(()=>{const R=SAFE16.REC,S=SAFE16.STAND;P.x=S.x;P.y=S.y+.02;P.z=S.z;P.vx=P.vz=0;CB.crouch=false;P.yaw=Math.atan2(P.x-R.x,P.z-R.z);P.pitch=-.1;return [SAFE16.away(),SAFE16.facing()]})()');
      await page.waitForFunction(() => /Leave the pole/.test(__fix111.ev('SAFE16.shown') || ''), null, { timeout: 40000 }).catch(async e => {
        console.log('no Leave button:', await J('({away:SAFE16.away(),facing:SAFE16.facing(),shown:SAFE16.shown,beat:SAFE16.beat,crouch:CB.crouch})'));
        throw e;
      });
      const was = await J('({x:SAFE16.REC.x,z:SAFE16.REC.z})');
      await press(pad.Y, 160);
      await page.waitForFunction(() => __fix111.ev('SAFE16.REC.pole') === 1, null, { timeout: 20000 });
      const put = await safe();
      console.log('left it', put);
      assert.ok(Math.abs(put.x - was.x) < 1e-9 && Math.abs(put.z - was.z) < 1e-9, 'in the same spot, not wherever she stood');
      assert.equal(await ev('POLE16.act.ready'), false, 'and it is out of her hands');
      const drawn = await J('(()=>{const n=C117.q.length;SAFE16.draw();return C117.q.slice(n).map(q=>q.m)})()');
      assert.ok(drawn.includes('pole16'), 'the resting pole is drawn on its spot ' + JSON.stringify(drawn));
      await shot('day-2-leaning-on-its-spot');

      /* Standing there empty handed it offers itself again, on Y, and the walk's own Y gives way. */
      await page.waitForFunction(() => /Pick up the pole/.test(__fix111.ev('SAFE16.shown') || ''), null, { timeout: 20000 });
      const hint = await J('({hint:HH.islandNight.trace().hint||"",shown:SAFE16.shown})');
      console.log('one prompt at a time', hint);
      assert.ok(!/\bY( \/ E)? \u00b7/.test(hint.hint), 'the leg gave up its own Y while the pole asks for it: ' + JSON.stringify(hint));
      await press(pad.Y, 160);
      await page.waitForFunction(() => __fix111.ev('SAFE16.REC.pole') === 0, null, { timeout: 20000 });
      console.log('took it again', await safe());

      /* A pole that broke under her is gone until she has slept, and then there is another on the spot. */
      await ev('SAFE16.broke()');
      assert.equal((await safe()).pole, 2, 'a broken pole is neither on the wall nor in her hands');
      assert.equal(await ev('POLE16.act.ready'), false);
      await ev('SAFE16.slept(true)');
      const morning = await safe();
      console.log('after sleeping at home', morning);
      assert.equal(morning.pole, 1, 'Ivo cuts them: by morning there is another on the spot');
      await shot('day-3-back-for-the-morning');
      console.log('PASS the open day: she carries it, leans it back on the same spot, takes it again, stabs with it, and a broken one is replaced by morning');
    }

    const err = await J('[SAFE16.ST.err,POLE16.ST.err,POLE16.act.S.err,BONE16.ST.err,DOSE16.ST.err]');
    console.log('module errors', err);
    assert.ok(err.every(e => !e), 'no module recorded an error ' + JSON.stringify(err));
    assert.deepEqual(errors, []);
    console.log('PASS no page errors');
  } catch (e) { failed = true; console.log('FAIL', e.stack); }
  await browser.close(); server.close(); clearTimeout(kill);
  process.exit(failed ? 1 : 0);
})();
