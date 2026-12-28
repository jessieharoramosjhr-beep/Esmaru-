/* The black hands (Jessie, 24 Dec 2026). A phone short of memory can hand the game a hand picture that decoded to nothing: all black, and no error. The hand's
   shader reads it as "darken". Here every hand picture arrives black at first: the hands must keep their own colour, and take the real picture when it comes.
   Pictures: qa/hand-map/. Run: node tests/hand-map.cjs */
process.env.QS = process.env.QS || '?pressed=0';   /* since 1.14.29 a chip that can reads the pressed twin, which nothing has to unpack: this is about the devices that still get the JPG */
process.env.START_ONLY = '1'; process.env.PAD = '1'; process.env.MUTE = '1'; process.env.SEED = process.env.SEED || '905357006'; process.argv[2] = 'First Light';
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'qa', 'hand-map'); fs.mkdirSync(OUT, { recursive: true });
const PRE = path.join(require('os').tmpdir(), 'hand-map-pre-' + process.pid + '.js');
fs.writeFileSync(PRE, fs.readFileSync(path.join(__dirname, 'step-clock.js'), 'utf8') + `
;(()=>{window.__black=true;window.__asked=0;const d=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');Object.defineProperty(HTMLImageElement.prototype,'src',{get:d.get,set(v){if(/characters\\/hands\\//.test(v)){window.__asked++;if(window.__black){const c=document.createElement('canvas');c.width=c.height=1024;const g=c.getContext('2d');g.fillRect(0,0,1024,1024);v=c.toDataURL()}}d.set.call(this,v)}})})();`);
process.env.PRE_INIT = PRE; const T = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, +process.env.MAX_MS || 900000);
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const G = s => page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + (e.stack || e.message).slice(0, 300); } }, s), J = async s => { const r = await G('JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } };
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
  for (let i = 0; i < 40; i++) { if (await J('running&&!inMenu&&!paused&&!CINE84.on&&!CINE69.scene') === true && i > 1) break; await page.evaluate(() => window.__padPress(0, 120)).catch(() => {}); await page.waitForTimeout(2500); }
  await page.addStyleTag({ content: 'body > *:not(canvas) , body > *:not(canvas) *{visibility:hidden!important}' });
  await page.evaluate(() => { window.__hold(); window.__blind(true); });
  /* fists up at noon, through his own eyes, nobody near */
  await G(`(()=>{const e=ents.filter(e=>e.type==='villager'&&!e.dead&&e.v&&e.v.age>20&&e.v.age<55&&!e.cop)[0];S.camera63='first';tod=.42;P.pitch=-.1;e.x=P.x-Math.sin(P.yaw)*1.6;e.z=P.z-Math.cos(P.yaw)*1.6;e.y=P.y;cbAI=function(){return true};CB.holster=true;cbBrawl(e,'player');if(e.brawl)e.brawl.hp=e.brawl.hpMax=9999;CB.lock=e;window.__foe=e;return 1})()`);
  const draw = () => page.evaluate(() => { window.__blind(false); window.__step(2, 60); window.__blind(true); }), step = n => page.evaluate(n => window.__step(n, 60), n);
  await step(50); await draw(); await page.waitForTimeout(2500); await draw();
  const state = () => J(`Object.fromEntries(Object.entries(BHANDS.mapState()).map(([k,m])=>[k,{tex:!!m.tex,blank:m.blank||0,on:m.on}]))`);
  /* the skin itself: the middle brightness of the pixels between the two fists' own places that differ from a picture without hands */
  const skin = async name => { await draw(); const b = await page.screenshot({ type: 'png' }); fs.writeFileSync(path.join(OUT, name + '.jpg'), await page.screenshot({ type: 'jpeg', quality: 84 }));
    return page.evaluate(async u => { const im = new Image(); im.src = u; await im.decode(); const c = document.createElement('canvas'), w = c.width = im.width, h = c.height = im.height, g = c.getContext('2d'); g.drawImage(im, 0, 0); const o = [];
      for (const [x0, x1] of [[.30, .39], [.61, .70]]) { const d = g.getImageData(w * x0 | 0, h * .58 | 0, w * (x1 - x0) | 0, h * .12 | 0).data; for (let i = 0; i < d.length; i += 4) o.push(d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11); } o.sort((a, b) => a - b); return +o[o.length >> 1].toFixed(1); }, 'data:image/png;base64,' + b.toString('base64')); };
  const s0 = await state(), asked0 = await page.evaluate(() => window.__asked); console.log('    with black pictures:', JSON.stringify(s0), 'asked', asked0);
  ok(Object.values(s0).length > 0 && Object.values(s0).some(m => m.blank > 0), 'the black picture was met and seen for what it is'); ok(Object.values(s0).every(m => !m.tex), 'it is not put on the hands');
  const kept = await skin('black-picture');
  await page.evaluate(() => { window.__black = false; }); for (let i = 0; i < 45; i++) { await page.waitForTimeout(1500); await draw(); if (Object.values(await state()).some(m => m.tex)) break; }
  const s1 = await state(); ok(Object.values(s1).some(m => m.tex), 'the real picture is asked for again and taken: ' + JSON.stringify(s1)); const real = await skin('real-picture');
  /* what it looked like before: the black picture on the hands */
  await G(`(()=>{const t=gl.createTexture(),o=gl.getParameter(gl.TEXTURE_BINDING_2D);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,2,2,0,gl.RGB,gl.UNSIGNED_BYTE,new Uint8Array(16));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.bindTexture(gl.TEXTURE_2D,o);for(const m of Object.values(BHANDS.mapState())){m.on=1;m.tex=t}return 1})()`);
  const before = await skin('as-it-was'); console.log(`    brightness of the hands: real picture ${real}, black picture now ${kept}, black picture as it was ${before}`);
  ok(kept > real * .75, 'the hands keep their colour without a picture'); ok(!errors.length, 'no page errors ' + errors.join(' | '));
  console.log(fails ? fails + ' FAILED' : 'hand-map: all passed'); clearTimeout(T); fs.unlinkSync(PRE); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.log('FAIL', e.stack || e); process.exit(1); });
