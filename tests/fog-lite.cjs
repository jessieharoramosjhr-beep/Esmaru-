/* The cloud sea's cheaper pass (055zzl, FOGLITE16), measured against the original (FOG119), on the virtual Xbox controller.
   The same views are drawn with the original pass and with the lite pass:
   - from above the cloud sea in the morning, inside the band, and from the shore looking up at it;
   - the cost of the pass (timed with gl.finish around it, so the drawing itself is counted);
   - how far the pictures differ (mean and 99th-percentile pixel difference);
   - no page errors. Side-by-side shots in qa/fog-lite. Walk a little on the stick with it on.
   Run: node tests/fog-lite.cjs */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.argv[2] = 'First Light';
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'qa', 'fog-lite'); fs.mkdirSync(OUT, { recursive: true });
const T = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 1200000);
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const G = s => Promise.race([page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + e.message; } }, s), new Promise(r => setTimeout(() => r('EVAL TIMEOUT'), 120000))]);
  const J = async s => { const r = await G('JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } };
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
  const clear = async () => { for (let i = 0; i < 8; i++) { const open = await page.evaluate(async () => { const b = [...document.querySelectorAll('button')].find(b => b.getClientRects().length && /^(Return to the island|Resume|Close|Go on|Continue|Carry on|Later|OK|Skip opening|Skip|Lower your tools)/i.test(b.textContent.trim())); if (!b) return false; if (!(await window.__padChoose('^' + b.textContent.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))) b.click(); return true; }).catch(() => false); if (!open) return; await page.waitForTimeout(400); } };
  const run = () => J(`running&&!inMenu&&!paused&&!CINE84.on&&!CINE69.scene`);
  for (let i = 0; i < 25; i++) { if (await run() === true && i > 2) break; await clear(); await page.evaluate(() => window.__padPress(0, 120)).catch(() => {}); await page.waitForTimeout(3000); }
  await clear();
  /* scenes (a Keilan objecting to new walls, a talk) and menus pause the world: answer or close them until it runs */
  const live = async () => { for (let k = 0; k < 6; k++) { if (await J(`running&&!inMenu&&!paused&&!(typeof CINE84!=='undefined'&&CINE84.on)&&!(typeof CINE69!=='undefined'&&CINE69.scene)`) === true) return true; await clear(); await page.evaluate(() => window.__padPress(1, 150)).catch(() => {}); await page.waitForTimeout(400); await page.evaluate(() => window.__padPress(8, 150)).catch(() => {}); await page.waitForTimeout(700); } console.log('    (the world would not run)'); return false; };
  ok(await J(`typeof FOGLITE16==='object'&&typeof fog9Draw==='function'`), 'the fog lite pass is loaded');
  /* a dense morning cloud sea, frozen in place: the hour, weather and wind are held for both passes */
  await G(`(S.quality=2,S.smooth16=false,dayCount=Math.floor((dayCount-1)/32)*32+11,WEB16.setRegime('trades',true),WX.r=0,1)`);
  const hold = `(()=>{tod=.12;FOG119.dens=1.1;FOG119.mist=.8;return 1})()`;
  await G(`(window.__fw=[FOG119.w[0],FOG119.w[1]],window.__fogHold=setInterval(()=>{tod=.12;FOG119.dens=1.1;FOG119.mist=.8;FOG119.w[0]=__fw[0];FOG119.w[1]=__fw[1]},4),1)`);
  const views = await J(`(()=>{const F=FOG119,hm=F.hm;let best=null,bh=-1;for(let z=20;z<SZ-20;z+=6)for(let x=20;x<SX-20;x+=6){const i=(x+z*SX)*4;if(hm[i+2]>bh){bh=hm[i+2];best={x,z}}}return{y0:F.y0,y1:F.y1,c:best,sea:SEA}})()`);
  console.log('    views', JSON.stringify(views));
  const V = [
    { name: 'above', set: `P.x=${views.c.x}+40;P.z=${views.c.z}+30;P.y=${views.y1}+9;P.flying=true;P.yaw=Math.atan2(40,30);P.pitch=-.32` },
    { name: 'inside', set: `P.x=${views.c.x}+6;P.z=${views.c.z}+4;P.y=${(views.y0 + views.y1) / 2};P.flying=true;P.yaw=.8;P.pitch=0` },
    { name: 'below', set: `P.x=${views.c.x}+50;P.z=${views.c.z}+40;P.y=Math.max(SEA+2,groundY(Math.floor(P.x),Math.floor(P.z))+1);P.flying=true;P.yaw=Math.atan2(50,40);P.pitch=.25` },
  ];
  /* pictures are compared, and the sheet is built, on a canvas in the page (no image library needed) */
  const inPage = (fn, arg) => page.evaluate(fn, arg);
  const diff = (a, b) => inPage(async ([a, b]) => {
    const im = async f => { const r = await fetch('data:image/png;base64,' + f); return createImageBitmap(await r.blob()); };
    const A = await im(a), B = await im(b), w = A.width, h = A.height, c = new OffscreenCanvas(w, h), g = c.getContext('2d');
    g.drawImage(A, 0, 0); const da = g.getImageData(0, 0, w, h).data; g.drawImage(B, 0, 0); const db = g.getImageData(0, 0, w, h).data;
    const hist = new Uint32Array(256); let s = 0, n = 0; for (let i = 0; i < da.length; i += 4) { const v = (Math.abs(da[i] - db[i]) + Math.abs(da[i + 1] - db[i + 1]) + Math.abs(da[i + 2] - db[i + 2])) / 3; s += v; n++; hist[Math.round(v)]++; }
    let acc = 0, p99 = 0; for (let k = 0; k < 256; k++) { acc += hist[k]; if (acc >= n * .99) { p99 = k; break; } }
    return { mean: +(s / n).toFixed(2), p99 };
  }, [fs.readFileSync(a).toString('base64'), fs.readFileSync(b).toString('base64')]);
  const sheet = (files, out) => inPage(async fl => {
    const ims = await Promise.all(fl.map(async f => createImageBitmap(await (await fetch('data:image/png;base64,' + f)).blob())));
    const w = ims[0].width >> 1, h = ims[0].height >> 1, c = new OffscreenCanvas(w * 2, h * Math.ceil(ims.length / 2)), g = c.getContext('2d');
    ims.forEach((im, i) => g.drawImage(im, (i % 2) * w, Math.floor(i / 2) * h, w, h)); g.font = '16px sans-serif'; g.fillStyle = '#fff';
    ims.forEach((im, i) => g.fillText(i % 2 ? 'lite' : 'original', (i % 2) * w + 8, Math.floor(i / 2) * h + 20));
    const blob = await c.convertToBlob({ type: 'image/png' }); const buf = new Uint8Array(await blob.arrayBuffer()); let bin = ''; for (let i = 0; i < buf.length; i += 32768) bin += String.fromCharCode.apply(null, buf.subarray(i, i + 32768)); return btoa(bin);
  }, files.map(f => fs.readFileSync(f).toString('base64'))).then(b64 => fs.writeFileSync(out, Buffer.from(b64, 'base64')));
  const cost = async on => { await G(`(S.foglite16=${on},FOGLITE16.ST.measure=true,FOGLITE16.reset(),1)`); await page.waitForTimeout(3500); const s = await J(`FOGLITE16.state()`); await G(`(FOGLITE16.ST.measure=false,1)`); return s; };
  let saved = 0, n = 0;
  for (const v of V) {
    await live(); await G(`(()=>{${v.set};P.vx=P.vy=P.vz=0;return 1})()`); await G(hold);
    const a = await cost(false); const fa = path.join(OUT, v.name + '-original.png'); await page.screenshot({ path: fa });
    /* the same pass twice: what moves anyway (people, plants, sky clouds) sets the noise floor */
    await page.waitForTimeout(1200); const fa2 = path.join(OUT, v.name + '-original-again.png'); await page.screenshot({ path: fa2 }); const noise = await diff(fa, fa2);
    const b = await cost(true); const fb = path.join(OUT, v.name + '-lite.png'); await page.screenshot({ path: fb });
    const d = await diff(fa, fb); d.noise = noise.mean;
    console.log('    ' + v.name, 'original', a.gpuMs, 'ms,', 'lite', b.gpuMs, 'ms,', b.slices, 'slices (' + b.band + '+' + b.mist + '),', 'diff', JSON.stringify(d));
    if (a.gpuMs > .05) { saved += 1 - b.gpuMs / a.gpuMs; n++; }
    ok(d.mean < d.noise + 4, v.name + ': the picture holds: the lite pass differs about as much as the original does from itself (' + JSON.stringify(d) + ')');
    try { fs.unlinkSync(fa2); } catch (_) {}
  }
  const avg = n ? saved / n : 0;
  ok(n > 0 && avg > .25, 'the cloud pass costs less (' + Math.round(avg * 100) + '% less on average)');
  try { await sheet(V.flatMap(v => [path.join(OUT, v.name + '-original.png'), path.join(OUT, v.name + '-lite.png')]), path.join(OUT, 'sheet-original-vs-lite.png')); } catch (e) { console.log('    sheet', e.message); }
  /* walk on the stick with it on */
  await G(`(clearInterval(window.__fogHold),S.foglite16=true,P.flying=false,1)`);
  await page.evaluate(() => window.__padAxis(1, -1)).catch(() => {}); await page.waitForTimeout(3000); await page.evaluate(() => window.__padAxis(1, 0)).catch(() => {});
  const s = await J(`FOGLITE16.state()`); console.log('    after', JSON.stringify(s));
  ok(!s.err && s.on, 'the lite pass ran without falling back ' + (s.err || ''));
  ok(!errors.length, 'no page errors ' + errors.slice(0, 3).join(' | '));
  console.log(fails ? 'FAIL' : 'ALL PASS');
  clearTimeout(T); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.log('ERR', e.message); process.exit(1); });
