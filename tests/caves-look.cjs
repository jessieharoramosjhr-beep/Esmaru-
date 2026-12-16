/* CAVEROCK16 (055zzs): the lava tubes drawn as rock, not blocks, close to Jessie's photos. Played on the virtual Xbox controller.
   - the rock shell is built round the carved space near the player, and the block faces looking into it are left out;
   - with a torch in hand the walls are lit warm and fall to black past the light; without one it is near black;
   - by day, the rock near a mouth takes a cold light from outside;
   - the player still stands on the floor and walks on the stick; no page errors.
   Screenshots: qa/caves-look/ (look at them against the photos: round tubes, flow lines, drips, ochre and rust, no block edges).
   Run: node tests/caves-look.cjs   (SEED=n for a fixed island) */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.env.PERSIST = process.env.PERSIST ?? '1'; process.env.MUTE = process.env.MUTE ?? '1'; process.argv[2] = 'First Light';
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process'), OUT = path.join(__dirname, '..', 'qa', 'caves-look'); fs.mkdirSync(OUT, { recursive: true });
const T = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 1500000);
/* mean brightness of the middle of a screenshot (0..255), read with Python's PIL */
const lum = f => { try { const r = spawnSync('python3', ['-I', '-c', 'import sys;from PIL import Image,ImageStat;im=Image.open(sys.argv[1]).convert("L");w,h=im.size;print(ImageStat.Stat(im.crop((w//5,h//6,w*4//5,h*5//6))).mean[0])', f], { encoding: 'utf8' }); return +r.stdout.trim(); } catch (_) { return NaN; } };
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const G = s => Promise.race([page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + e.message; } }, s), new Promise(r => setTimeout(() => r('EVAL TIMEOUT'), 120000))]);
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
  const shot = async n => { const f = path.join(OUT, n); await page.screenshot({ path: f, timeout: 120000 }).catch(e => console.log('   (screenshot skipped: ' + e.message.split('\n')[0] + ')')); return f; };
  const run = async () => { for (let i = 0; i < 25; i++) {
    const r = await G(`running&&!inMenu&&!paused&&!CINE84.on&&!CINE69.scene`); if (r === true && i > 2) return true;
    await page.evaluate(async () => { const b = [...document.querySelectorAll('button')].find(b => b.getClientRects().length && /Skip opening|^(Go on|Continue|Begin|Close|OK|Carry on|Later|Skip|Resume|Return to the island)/i.test(b.textContent.trim())); if (b) b.click(); else if (window.__padPress) await window.__padPress(1); });
    await page.waitForTimeout(2500); } return false; };
  const ticks = async n => { const t0 = Number(await G(`TC112.ticks||0`)); for (let i = 0; i < 60; i++) { await page.waitForTimeout(700); if (Number(await G(`TC112.ticks||0`)) - t0 >= n) return; } };
  /* stand at a spot in the cave, looking along a heading */
  const at = (x, y, z, yaw, pitch) => G(`(()=>{ Object.assign(P,{x:${x},y:${y},z:${z},vx:0,vy:0,vz:0,yaw:${yaw},pitch:${pitch}}); try{ setCamera63('first'); }catch(_){} return 1; })()`);
  try {
    await run();
    const R = JSON.parse(await G(`JSON.stringify(__caves16())`)); ok(R.on && R.chambers.length, 'a cave world (' + R.chambers.length + ' chambers, ' + R.carved + ' blocks carved)');
    /* night, and a torch in hand */
    const torch = await G(`(()=>{ const id='torch16'; if(!ITEMS[id]) return ''; inv[id]=(inv[id]||0)+3; hotbar[sel]=id; try{ TORCH16.light('fire'); }catch(_){} return TORCH16.isLit()?id:'unlit'; })()`);   /* TORCH16: an unlit torch gives no light, so light it */
    console.log('torch item', torch);
    const C = JSON.parse(await G(`JSON.stringify(CAVES16.chambers[0])`));
    /* look along the chamber toward the next chamber or the entrance tube */
    const tgt = JSON.parse(await G(`JSON.stringify((()=>{ const c=CAVES16.chambers[0], m=CAVES16.mouths.find(m=>m.chamber===0)||CAVES16.mouths[0], o=CAVES16.chambers[1]||m; return {x:o.x,z:o.z}; })())`));
    const yawTo = (fx, fz, tx, tz) => Math.atan2(-(tx - fx), -(tz - fz));
    await at(C.x + .5, C.f + 1.05, C.z + .5, yawTo(C.x, C.z, tgt.x, tgt.z), -.08);
    await ticks(25);
    const S0 = JSON.parse(await G(`JSON.stringify(__caverock16())`)); console.log('rock', JSON.stringify(S0));
    ok(S0.on && S0.built >= 1 && S0.tris > 1000 && !S0.err, 'the rock shell is built round the cave near the player (' + S0.built + ' chunks, ' + S0.tris + ' triangles, ' + S0.ms + ' ms the slowest)');
    ok(S0.dropped > 200, 'the block faces looking into the cave are not drawn (' + S0.dropped + ' faces)');
    ok(torch && S0.lights >= 1, 'the torch in hand lights the rock (' + torch + ', ' + S0.lights + ' lights)');
    const f1 = await shot('1-chamber-torch.png');
    /* the roof: drips and crust */
    await at(C.x + .5, C.f + 1.05, C.z + .5, yawTo(C.x, C.z, tgt.x, tgt.z) + 1.2, .75); await ticks(6); await shot('2-roof-torch.png');
    /* along a tube: from the chamber toward its mouth, the first open floor about ten blocks out */
    const tb = JSON.parse(await G(`JSON.stringify((()=>{ const c=CAVES16.chambers[0], m=CAVES16.mouths.find(m=>m.chamber===0)||CAVES16.mouths[0]; const L=Math.hypot(m.x-c.x,m.z-c.z)||1, ux=(m.x-c.x)/L, uz=(m.z-c.z)/L;
      for(let s=c.rx+5;s<L-3;s++){ const bx=Math.floor(c.x+ux*s), bz=Math.floor(c.z+uz*s); for(let r=0;r<4;r++) for(let dz=-r;dz<=r;dz++) for(let dx=-r;dx<=r;dx++){ const x=bx+dx, z=bz+dz; for(let y=4;y<terrainHeights[x+z*SX]-2;y++){ const i=IDX(x,y,z); if(CAVES16.open.has(i)&&CAVES16.open.has(IDX(x,y+1,z))&&world[IDX(x,y-1,z)]!==AIR&&world[i]===AIR) return {x:x+.5,y:y+.05,z:z+.5,ux,uz}; } } }
      return null; })())`));
    if (tb) { await at(tb.x, tb.y, tb.z, Math.atan2(-tb.ux, -tb.uz), -.05); await ticks(20); await shot('3-tube-torch.png'); } else console.log('   (no tube spot found)');
    /* without the torch: near black */
    await G(`(()=>{ hotbar[sel]=null; return 1; })()`); await at(C.x + .5, C.f + 1.05, C.z + .5, yawTo(C.x, C.z, tgt.x, tgt.z), -.08); await ticks(8);
    const f4 = await shot('4-chamber-no-light.png');
    const l1 = lum(f1), l4 = lum(f4); console.log('brightness', l1.toFixed(1), l4.toFixed(1));
    ok(l1 > l4 * 1.6 && l4 < 40, 'with a torch the rock is lit; without one it is near black (' + l1.toFixed(1) + ' against ' + l4.toFixed(1) + ')');
    /* by day near a mouth, looking out */
    const M = JSON.parse(await G(`JSON.stringify((()=>{ const m=CAVES16.mouths[0], c=CAVES16.chambers[m.chamber]; const L=Math.hypot(m.x-c.x,m.z-c.z)||1, ux=(m.x-c.x)/L, uz=(m.z-c.z)/L;
      for(let s=6;s<L;s++){ const x=Math.floor(m.x-ux*s), z=Math.floor(m.z-uz*s); for(let y=3;y<terrainHeights[x+z*SX]-1;y++){ const i=IDX(x,y,z); if(CAVES16.open.has(i)&&CAVES16.open.has(IDX(x,y+1,z))&&world[IDX(x,y-1,z)]!==AIR&&world[i]===AIR) return {x:x+.5,y:y+.05,z:z+.5,ux,uz}; } }
      return null; })())`));
    await G(`(()=>{ hotbar[sel]='torch16'; try{ TORCH16.light('fire'); }catch(_){} try{ tod=.5; }catch(_){} return 1; })()`);
    if (M) { await at(M.x, M.y, M.z, Math.atan2(-M.ux, -M.uz), .02); await ticks(20); await shot('5-toward-the-mouth-day.png'); }
    /* walking still works on the stick */
    await at(C.x + .5, C.f + 1.05, C.z + .5, yawTo(C.x, C.z, tgt.x, tgt.z), -.08); await ticks(4);
    const s1 = JSON.parse(await G(`JSON.stringify({x:P.x,y:P.y,z:P.z})`)); await page.evaluate(() => window.__padAxis(1, -1)); await ticks(30); await page.evaluate(() => window.__padAxis(1, 0)); await ticks(4);
    const s2 = JSON.parse(await G(`JSON.stringify({x:P.x,y:P.y,z:P.z})`)); const mv = Math.hypot(s2.x - s1.x, s2.z - s1.z);
    ok(mv > .8 && Math.abs(s2.y - s1.y) < 1.5, 'the stick still walks him on the cave floor (' + mv.toFixed(2) + ' blocks)');
    await shot('6-after-walking.png');
    const S1 = JSON.parse(await G(`JSON.stringify(__caverock16())`)); console.log('rock', JSON.stringify(S1));
    ok(!S1.err, 'no rock errors (' + (S1.err || 'none') + ')');
    ok(errors.length === 0, 'no page errors ' + errors.slice(0, 3).join(' | '));
  } catch (e) { ok(false, e.message.split('\n')[0]); }
  console.log(fails ? 'FAILED ' + fails : 'ALL PASS'); clearTimeout(T);
  await browser.close(); server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.log('ERR', e.message); process.exit(1); });
