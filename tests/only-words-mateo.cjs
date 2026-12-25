/* Only words on the picture (WORDS16, 055zzzzzu), Mateo's side, on the virtual Xbox controller: a talk with someone in the street, his own "Mission failed"
   page (052), a talk indoors and the choice on the way in. Text only: no box, no bar, no border; the options in the bottom right corner; the stick and the
   D-pad walk up and down through them. Pictures in qa/only-words. Run from the repository root: node tests/only-words-mateo.cjs */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.argv[2] = 'First Light';
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'qa', 'only-words'); fs.mkdirSync(OUT, { recursive: true });
const T = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 600000);
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const G = s => page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + e.message; } }, s), J = async s => { const r = await G('JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } };
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; }, wait = ms => page.waitForTimeout(ms);
  /* this machine draws about a frame a second: in a talk, hold the button until the game has seen it, and let go until it has seen that too */
  const press = async i => { if (await J('!!CINE69.scene') !== true) { await page.evaluate(i => window.__padPress(i, 120), i); return wait(250); }
    const seen = on => page.waitForFunction(([i, on]) => { const v = window.__fix111.ev('!CINE69.scene||!!(' + (i === 13 ? 'WORDS16.down' : 'CONV78.prev&&CONV78.prev[' + i + ']') + ')'); return on ? v : !v || window.__fix111.ev('!CINE69.scene'); }, [i, on], { timeout: 20000, polling: 30 }).catch(() => {});
    await page.evaluate(i => window.__padDown(i, true), i); await seen(true); await page.evaluate(i => window.__padDown(i, false), i); await seen(false); await wait(150); };
  const shot = async n => { await wait(500); await page.screenshot({ path: path.join(OUT, n + '.jpg'), type: 'jpeg', quality: 84, timeout: 120000 }); };
  const run = () => J('running&&!inMenu&&!paused&&!CINE84.on&&!CINE69.scene');
  for (let i = 0; i < 25; i++) { if (await run() === true && i > 2) break; await page.evaluate(() => window.__padChoose('^(Go on|Continue|Begin|Close|OK|Carry on|Later|Skip|Resume)')).catch(() => {}); await press(0); await wait(400); }
  /* the text of an element, as parts of the screen, and anything on it that is not text */
  const look = (words, opts) => page.evaluate(([words, opts]) => {
    const w = innerWidth, h = innerHeight, vis = e => e.getClientRects().length && e.textContent.trim(), r = e => { const g = document.createRange(); g.selectNodeContents(e); const b = g.getBoundingClientRect(); return { t: e.textContent.trim().slice(0, 60), x0: b.left / w, x1: b.right / w, y0: b.top / h, y1: b.bottom / h }; };
    const box = []; for (const e of document.querySelectorAll(words + ',' + opts)) { if (!vis(e)) continue; const c = getComputedStyle(e); if (!/^(transparent|rgba\(.*, 0\))$/.test(c.backgroundColor)) box.push(e.className + ' background ' + c.backgroundColor); if (parseFloat(c.borderTopWidth) || parseFloat(c.borderBottomWidth)) box.push(e.className + ' border'); if (c.boxShadow !== 'none') box.push(e.className + ' shadow'); }
    return { box, w: [...document.querySelectorAll(words)].filter(vis).map(r), o: [...document.querySelectorAll(opts)].filter(vis).map(e => ({ ...r(e), on: /padfocus|hi78/.test(e.className), op: +getComputedStyle(e).opacity, x1: e.getBoundingClientRect().right / w })) };
  }, [words, opts]);
  const over = (a, b) => Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) > .004 && Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) > .004;
  const corner = (q, m) => {
    console.log('    ', JSON.stringify(q)); ok(!q.box.length, m + ': only text, no box, bar or border ' + q.box.slice(0, 3).join(' | '));
    ok(q.o.length && q.o.every(o => o.x1 > .93) && Math.max(...q.o.map(o => o.y1)) > .74, m + ': the options are in the bottom right corner');
    ok([...q.w, ...q.o].every(r => r.x0 > -.002 && r.x1 < 1.002 && r.y0 > -.002 && r.y1 < 1.002), m + ': everything is on the screen');
    ok(!q.o.some(o => q.w.some(w => over(o, w))) && !q.o.some((o, i) => q.o.some((e, j) => j > i && over(o, e))), m + ': nothing lies over anything else');
  };
  ok(await J('WORDS16.on&&!WORDS16.err'), 'the module is loaded ' + JSON.stringify(await J('WORDS16.err')));

  /* ---------- a talk in the street ---------- */
  const who = await J(`(()=>{const e=villagers().filter(e=>!e.dead&&!e.hidden&&!e.v.sleeping&&(e.v.age??30)>=18&&!e.v.captive).sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z))[0];if(!e)return null;const a=e.yaw;P.x=e.x-Math.sin(a)*1.7;P.z=e.z-Math.cos(a)*1.7;P.y=surfaceY(P.x,P.z)+.02;window.__e16=e;return {n:e.v.name,ok:openConv78(e)}})()`); console.log('     talking to', JSON.stringify(who));
  const TALK = ['#scene69 .who78,#scene69 .said78,#scene69 .sceneLine69', '#scene69 .sceneChoices69 button'];
  if (ok(who && await J('!!CINE69.scene') === true, 'the talk opens') || await J('!!CINE69.scene') === true) {
    await wait(1200); await shot('m1-talk'); let q = await look(...TALK); corner(q, 'talk'); const n = q.o.length;
    const lit = async () => (await look(...TALK)).o.findIndex(o => o.on);
    await press(13); const a = await lit(); await press(13); const b = await lit(); await press(12); const c = await lit(); ok(a === 0 && b === 1 % n && c === 0, 'D-pad down, down, up lights 1, 2, 1: ' + [a, b, c].map(i => i + 1).join(', '));
    await page.evaluate(() => window.__padAxis(1, 1)); for (let i = 0; i < 60 && await lit() < 1; i++) await wait(100); const d = await lit(); await page.evaluate(() => window.__padAxis(1, 0)); await wait(300); ok(d > 0 || n < 2, 'and so does the stick: ' + (d + 1)); await shot('m2-talk-second');
    const said = await J('CONV78.reply+"|"+CONV78.layer'); await press(0); await wait(1500); ok(await J('!CINE69.scene') === true || await J('CONV78.reply+"|"+CONV78.layer') !== said, 'A picks the one that is lit'); await shot('m3-answer');
    if (await J('!!CINE69.scene') === true) { q = await look(...TALK); if (q.o.length) corner(q, 'answer');
      for (const [w, h, n] of [[844, 390, 'phone-lying'], [390, 844, 'phone-upright']]) { await page.setViewportSize({ width: w, height: h }); await wait(1800); await shot('m3-' + n); q = await look(...TALK); if (q.o.length) corner(q, 'talk ' + n); }
      await page.setViewportSize({ width: 1280, height: 720 }); await wait(800); } await G('endStoryScene69();1');
  }
  /* ---------- a list inside a talk: "Questions…" (041) ---------- */
  await G(`(()=>{const e=window.__e16,o=[['Who is Gil?','“He came on the second ship.”'],['Talk about life in this town','“Quieter than it was.”'],['Ask about making clothes','“Goat hide, mostly.”'],['Where is the spring?','“Up past the laurels.”']].map(([n,s])=>({n,ic:'',fn:()=>{window.__q=n;npcSay(e,s,3000);return s}}));o.name='Questions for '+e.v.name;o.icon='';window.__ok=openConv78(e);window.__list=o;CONV78.scene=CINE69.scene;runEntry78({key:'q',id:null,cat:'Talk',n:'Questions…',fn:()=>openPie(o)});return 1})()`);
  await wait(1500); await shot('m8-questions');
  { let q = await look(...TALK); corner(q, 'questions'); ok(await page.evaluate(() => { const p = document.querySelector('#pie'); return !p || p.classList.contains('hidden') || !p.getClientRects().length; }), 'no card comes up over the talk'); ok(q.o.some(o => /Who is Gil/.test(o.t)) && q.o.some(o => /More|Else/i.test(o.t)), 'the questions are the answers of the talk: ' + q.o.map(o => o.t).join(' / '));
    await press(13); await press(13); await press(0); await wait(1500); const got = await page.evaluate(() => window.__q); q = await look(...TALK); ok(got === 'Talk about life in this town', 'down, down, A asks the second: ' + got); ok(q.w.some(w => /Quieter/.test(w.t)), 'and the answer is the next line: ' + q.w.map(w => w.t).join(' | ')); await shot('m9-the-answer'); }
  await G('endStoryScene69();1'); await wait(500);
  /* ---------- what you can do with a thing ---------- */
  await G(`(()=>{const o=[['Take a branch'],['Look at the bark'],['Leave it']].map(([n])=>({n,ic:'',fn:()=>{window.__did=n}}));o.name='Dragon tree';o.icon='';openPie(o);return 1})()`); await wait(900); await shot('m10-actions');
  { const q = await look('#pie .pkh105 b,#pie .pc', '#pie .pb'); corner(q, 'actions'); await press(13); await wait(200); await press(0); await wait(500); ok(/bark|branch|Leave/.test(await page.evaluate(() => window.__did || '')), 'the pad picks one: ' + await page.evaluate(() => window.__did)); }
  await G('closePanel();1'); await wait(400);
  /* ---------- a short panel in the world: the canoe he came in ---------- */
  await G('HH.canoe18.details();1'); await wait(900); await shot('m11-canoe');
  { const q = await look('#screen .panel h2,#screen .panel p', '#screen .panel .btn'); corner(q, 'the canoe'); console.log('     ', q.o.map(o => o.t).join(' / ')); const at = async () => (await look('#screen .panel h2', '#screen .panel .btn')).o.findIndex(o => o.on);
    const a = await at(); await press(13); await wait(250); const b = await at(); await press(12); await wait(250); const c = await at(); ok(b > a && c === a, 'the D-pad goes down and up through them: ' + [a, b, c].map(i => i + 1).join(', '));
    await page.setViewportSize({ width: 844, height: 390 }); await wait(1200); corner(await look('#screen .panel h2,#screen .panel p', '#screen .panel .btn'), 'the canoe phone-lying'); await shot('m11-phone-lying'); await page.setViewportSize({ width: 1280, height: 720 }); await wait(600); }
  await G('closePanel();1');
  /* ---------- standing beside it: the words of 052's canoe bar, and what is in front of him ---------- */
  { const at = await J(`(()=>{const b=HH.canoe18.model&&HH.canoe18.model()||HH.shore18.state().boat;for(let r=2;r<7;r+=.5)for(let i=0;i<24;i++){const x=b.x+Math.cos(i*.262)*r,z=b.z+Math.sin(i*.262)*r,y=surfaceY(x,z);if(y>SEA+.1&&standOK(Math.floor(x),Math.round(y),Math.floor(z))){P.x=x;P.z=z;P.y=y+.02;P.yaw=Math.atan2(-(b.x-x),-(b.z-z));return [x,z].map(v=>+v.toFixed(1))}}return null})()`); console.log('     beside the canoe', JSON.stringify(at));
    const BAR = ['#canoe18hud .status', '#canoe18hud .btn']; for (let i = 0; i < 40 && !(await look(...BAR)).o.length; i++) await wait(250); await wait(900); const q = await look(...BAR); corner(q, 'beside the canoe');
    ok(await page.evaluate(() => { const c = getComputedStyle(document.querySelector('#canoe18hud')); return /, 0\)$|transparent/.test(c.backgroundColor) && !parseFloat(c.borderTopWidth); }), 'and nothing is behind the words');
    ok(await page.evaluate(() => { const a = document.querySelector('#canoe18hud').getBoundingClientRect(); return ['pr70', 'ctx', 'padHints', 'map', 'mini'].every(id => { const e = document.getElementById(id); if (!e || !e.getClientRects().length || getComputedStyle(e).visibility === 'hidden') return true; const b = e.getBoundingClientRect(); return b.right <= a.left + 1 || b.left >= a.right - 1 || b.bottom <= a.top + 1 || b.top >= a.bottom - 1; }); }), 'and they stand clear of the prompt below them'); await shot('m12-beside-the-canoe'); }
  /* ---------- his own failed page ---------- */
  await wait(500); await G(`playStoryScene69({id:'cargo18-retry',mission:true,title:'Mission failed · The landing',line:'The cargo is still aboard. Finish the remaining load before leaving the shore.',choices:[{id:'retry',text:'Retry from the last load',run:()=>{window.__got='retry';CINE69.scene&&(CINE69.scene.mission=false);endStoryScene69()}},{id:'skip',text:'Skip unloading · let the crew finish',run:()=>{window.__got='skip';CINE69.scene&&(CINE69.scene.mission=false);endStoryScene69()}}]});1`);
  await wait(2500); await shot('m4-mission-failed');
  { const q = await look(...TALK); corner(q, 'his failed page'); const t = q.w.find(w => w.t === 'Mission failed'); ok(t && Math.abs((t.x0 + t.x1) / 2 - .5) < .02 && Math.abs((t.y0 + t.y1) / 2 - .5) < .14, '“Mission failed” stands in the middle of the screen');
    await press(13); await press(13); await press(0); await wait(500); ok(await page.evaluate(() => window.__got) === 'skip', 'down, down, A picks the second: ' + await page.evaluate(() => window.__got)); }
  await G('CINE69.scene&&(CINE69.scene.mission=false);endStoryScene69();closePanel();1');
  /* ---------- a talk indoors ---------- */
  await G(`inUI(true);say('Marin Ash',['The nets are dry, but there is a hole in the big one you could walk a goat through. Will you help me mend it before the tide?'],[{t:'I’ll fetch the twine.',fn:()=>{window.__got='twine'}},{t:'Not today.',fn:()=>{window.__got='no'}}]);1`);
  await wait(3500); await shot('m5-indoors');
  { const q = await look('#dlg #dlgName,#dlg #dlgText', '#dlg .dch'); corner(q, 'indoors'); await press(13); await wait(300); await shot('m6-indoors-lit'); const l = (await look('#dlg #dlgText', '#dlg .dch')).o; console.log('     lit:', JSON.stringify(l.map(o => [o.t, o.on]))); ok(l.some(o => o.on), 'the D-pad lights an answer'); await press(0); await wait(400); ok(!!await page.evaluate(() => /twine|no/.test(window.__got)), 'A picks it: ' + await page.evaluate(() => window.__got)); }
  await G('closeDlg();inUI(false);1');
  /* ---------- the choice on the way in ---------- */
  await G(`dpi111Choice(c=>{window.__got='in:'+(c&&c.choiceId)});1`); await wait(900); await shot('m7-the-way-in');
  { const q = await look('#dp111choice h2', '#dp111choice .btn'); if (q.o.length) { corner(q, 'the way in'); ok(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--key16')) === '"A"', 'the lit one still says A'); await press(13); await press(0); await wait(500); ok(/^in:/.test(await page.evaluate(() => window.__got)), 'A picks one: ' + await page.evaluate(() => window.__got)); } else console.log('     no choice on this way in'); }
  const log = await J("typeof ERRLOG==='undefined'?[]:ERRLOG.map(e=>e.m+' @ '+e.w)"); for (const e of log) console.log('    problem log: ' + e); ok(!log.length && !await J('WORDS16.err'), 'nothing in the problem log');
  ok(!errors.length, 'no page errors ' + errors.slice(0, 3).join(' | '));
  clearTimeout(T); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.error(e); process.exit(1); });
