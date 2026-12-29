/* The autosave (055d, 055zp): one per world, separate from the 15 hand-made save points and never counted among them.
   It overwrites itself every few minutes of play, on "Save and go to title" and before going back to an earlier
   moment; a hand save still makes a save point. Every picture is a real frame, not a black square, and the worlds
   screen shows a picture for the world. Played on the virtual Xbox controller.
   node tests/autosave.cjs   (a new First Light game) */
'use strict';
process.env.START_ONLY = '1';
if (!process.argv[2]) process.argv[2] = 'First Light';
const path = require('path'), fs = require('fs');
const pad = require('./xbox-pad.cjs');
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const fails = [], check = (ok, msg) => { console.log((ok ? 'PASS ' : 'FAIL ') + msg); if (!ok) fails.push(msg); };
  const G = src => page.evaluate(s => window.__fix111.ev(s), src);
  const shots = process.env.SHOTS || path.join(__dirname, '..', 'qa', 'autosave');
  fs.mkdirSync(shots, { recursive: true });
  /* how much of a stored picture is lit (0 = a black or empty square) */
  const lit = key => page.evaluate(async k => { const src = localStorage.getItem(k); if (!src) return -1; const im = new Image(); im.src = src; await im.decode();
    const c = document.createElement('canvas'); c.width = 64; c.height = 36; const g = c.getContext('2d'); g.drawImage(im, 0, 0, 64, 36); const d = g.getImageData(0, 0, 64, 36).data;
    let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] + d[i + 1] + d[i + 2] > 30) n++; return n / (64 * 36); }, key);
  const state = async () => JSON.parse(await G(`JSON.stringify({ total: HH.points1122.total(), mine: HH.points1122.list(curSlot).length, auto: HH.points1122.autoOf(curSlot),
    autos: Object.keys(JSON.parse(localStorage.getItem('hh_autos') || '{}')).length, slot: curSlot, running, paused, inMenu })`));
  const settle = async () => { for (let k = 0; k < 4; k++) { if (!(await G('inMenu || paused'))) break; await pad.press(page, pad.B); await page.waitForTimeout(300); } };
  try {
    await page.waitForTimeout(4000); await settle();
    const s0 = await state();
    console.log('start', JSON.stringify(s0));
    check(s0.running && !s0.auto, 'a new world starts with no autosave yet');

    /* 1. the timed autosave: five rounds of "a few minutes later" through the game's own quiet save */
    await page.evaluate(() => { const real = Date.now.bind(Date); let off = 0; window.__skip = s => { off += s * 1000; }; Date.now = () => real() + off; });
    const stamps = []; let extra = 0;
    for (let k = 0; k < 5; k++) { await settle(); await page.evaluate(() => window.__skip(200)); await page.waitForTimeout(400);
      const drawn = await G('(window.__r16||(window.__r16=render,window.__drawn16=0,render=function(){window.__drawn16++;return window.__r16.apply(this,arguments)}),window.__n16=window.__drawn16,saveGame(false),window.__drawn16-window.__n16)');   /* in one go: the game draws between two calls */
      if (drawn) extra++; const s = await state(); stamps.push(s.auto && s.auto.t); }
    check(!extra, 'the autosave draws no picture of its own while you play (' + extra + ' of 5 did)');
    /* its picture is copied from the next one drawn, and kept a moment later */
    const p0 = await G('window.__drawn16'); for (let i = 0; i < 240 && !(await state()).auto?.shot; i++) await page.waitForTimeout(250); const pics = await G('window.__drawn16') - p0;   /* it is there after about ten pictures, however long this computer takes for them */
    const s1 = await state();
    check(!!s1.auto && s1.auto.why === 'timer', 'a few minutes of play write the world\'s autosave');
    check(new Set(stamps).size === 5 && s1.autos === 1, 'five autosaves overwrite one entry (' + s1.autos + ' autosave entries, ' + new Set(stamps).size + ' distinct times)');
    check(s1.total === s0.total, 'the autosave takes none of the 15 save points (' + s1.total + ' used)');
    const autoLit = await lit('hh_shot_' + s1.slot + '_auto');
    check(s1.auto && s1.auto.shot && autoLit > .2, 'the autosave has a real picture (' + (autoLit * 100).toFixed(0) + '% lit), ' + pics + ' pictures later');

    /* 2. a hand save from the pause hub (Start, then Save game) still makes a save point with a picture */
    await pad.press(page, pad.MENU); await page.waitForTimeout(600);
    check(await pad.choose(page, '^Save game'), 'the pause hub offers Save game');
    for (let k = 0; k < 30 && await G('HH.manualSavePending()'); k++) await page.waitForTimeout(300);
    const s2 = await state();
    check(s2.total === s0.total + 1 && s2.mine === 1, 'a hand save makes one save point (' + s2.total + ' used)');
    const pt = s2.mine ? JSON.parse(await G('JSON.stringify(HH.points1122.list(curSlot)[0])')) : null;
    const ptLit = pt ? await lit('hh_shot_' + s2.slot + '_' + pt.id) : -1;
    check(pt && pt.shot && ptLit > .2, 'the save point has a real picture (' + (ptLit * 100).toFixed(0) + '% lit)');
    await settle();

    /* 3. Save and go to title: the world and its autosave, no new save point */
    await page.evaluate(() => window.__skip(30)); const before = (await state()).auto.t;
    await pad.press(page, pad.MENU); await page.waitForTimeout(600);
    await pad.choose(page, 'Game menu'); await page.waitForTimeout(600);
    check(await pad.choose(page, 'Save and go to title'), 'the pause menu offers Save and go to title');
    for (let k = 0; k < 40 && await G('running'); k++) await page.waitForTimeout(300);
    const s3 = await state();
    check(!s3.running, 'it reaches the title');
    check(s3.total === s2.total, 'quitting makes no save point (' + s3.total + ' used, was ' + s2.total + ')');
    check(s3.auto && s3.auto.why === 'quit' && s3.auto.t > before && s3.autos === 1, 'quitting overwrites the autosave');
    const quitLit = await lit('hh_shot_' + s3.slot + '_auto');
    check(quitLit > .2, 'the quitting autosave has a real picture (' + (quitLit * 100).toFixed(0) + '% lit)');

    /* 4. the worlds screen shows the world's picture */
    await G('openWorlds()'); await page.waitForTimeout(500);
    const row = JSON.parse(await G(`JSON.stringify((() => { const b = scr.querySelector('[data-play="' + curSlot + '"]'), r = b && b.closest('.wslot'); const im = r && r.querySelector('img.pts1122');
      const pb = r && [...r.querySelectorAll('button')].find(x => /Save points/.test(x.textContent)); return { img: !!(im && im.src.length > 1000), btn: pb ? pb.textContent : '' }; })())`));
    check(row.img, 'the worlds screen shows the world\'s picture');
    check(/autosave/.test(row.btn), 'the worlds screen counts the autosave apart (' + row.btn + ')');
    await page.screenshot({ path: path.join(shots, '01-worlds.png') });

    /* 5. play on, then go back to the hand save: where he was goes into the autosave, not a new save point */
    check(await pad.choose(page, '^Play'), 'Play on the worlds screen, on the pad');
    for (let k = 0; k < 60 && !(await G('running && !inMenu')); k++) await page.waitForTimeout(500);
    await page.waitForTimeout(2500); await settle();
    await page.evaluate(() => window.__skip(30));
    await G('HH.points1122.panel(curSlot, () => closePanel())'); await page.waitForTimeout(500);
    const rows = await G(`[...scr.querySelectorAll('.pt1122')].map(r => r.textContent.replace(/\\s+/g, ' ').slice(0, 90)).join(' | ')`);
    console.log('rows:', rows);
    check(/^\s*.*autosave/i.test(rows.split(' | ')[0] || ''), 'the save points list puts the autosave first');
    await page.screenshot({ path: path.join(shots, '02-save-points.png') });
    const tq = (await state()).auto.t;
    await G(`HH.points1122.goBack(curSlot, HH.points1122.list(curSlot)[0].id)`);
    for (let k = 0; k < 60 && !(await G('running && !inMenu')); k++) await page.waitForTimeout(500);
    await page.waitForTimeout(2000); await settle();
    const s5 = await state();
    check(s5.total === s3.total, 'going back makes no save point (' + s5.total + ' used)');
    check(s5.auto && s5.auto.why === 'before' && s5.auto.t > tq && s5.autos === 1, 'going back keeps where he was in the autosave');
    await page.screenshot({ path: path.join(shots, '03-after-going-back.png') });
  } catch (e) { check(false, 'test ran: ' + (e && e.stack || e)); }
  check(errors.length === 0, 'no page errors' + (errors.length ? ': ' + errors.slice(0, 3).join(' / ') : ''));
  console.log(fails.length ? fails.length + ' FAILED' : 'ALL PASS');
  await browser.close(); server.close(); process.exit(fails.length ? 1 : 0);
});
