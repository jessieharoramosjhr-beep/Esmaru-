/* One sea (055zzzzzz6, HH.oneSea16) on the virtual Xbox controller: a swimmer floats on the sea that is drawn, whatever the tide.
   Mateo treads water and then swims with the left stick at high, middle and low water; the body, the rings and the splashes have to
   lie at the drawn height each time. The same place with the fix off shows what was wrong. Pictures: qa/one-sea/.
   Run: node tests/one-sea.cjs */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.env.MUTE = process.env.MUTE || '1'; process.env.SEED = process.env.SEED || '905357006'; process.argv[2] = 'First Light';
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'qa', 'one-sea'); fs.mkdirSync(OUT, { recursive: true });
process.env.PRE_INIT = path.join(__dirname, 'step-clock.js');
const T = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, +process.env.MAX_MS || 900000);
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const G = s => page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + (e.stack || e.message).slice(0, 300); } }, s);
  const J = async s => { const r = await G('JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } };
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
  const live = () => J(`running&&!inMenu&&!paused&&!CINE84.on&&!CINE69.scene`);
  for (let i = 0; i < 40; i++) { if (await live() === true && i > 1) break; await page.evaluate(() => window.__padPress(0, 120)).catch(() => {}); await page.waitForTimeout(2500); }
  ok(await live() === true, 'the game is running');
  await page.addStyleTag({ content: 'body > *:not(canvas) , body > *:not(canvas) *{visibility:hidden!important}' });
  const step = (n, code) => page.evaluate(([n, c]) => window.__step(n, 60, c), [n, code]), axis = (a, v) => page.evaluate(([a, v]) => window.__padAxis(a, v), [a, v]);
  await page.evaluate(() => { window.__hold(); window.__blind(true); });
  /* open, deep sea near the shore; the tide held where the test wants it */
  const at = await J(`(()=>{window.__tide=null;const o=tideSurf1125;tideSurf1125=function(){return window.__tide!=null?window.__tide:o.apply(this,arguments)};const cf=cinematicFrame69;cinematicFrame69=function(){return window.__cam?window.__cam:cf.apply(this,arguments)};
    for(let r=6;r<160;r+=4)for(let q=0;q<16;q++){const x=P.x+Math.cos(q*.39)*r,z=P.z+Math.sin(q*.39)*r;let k=1;for(const[a,b]of[[0,0],[3,0],[-3,0],[0,-7],[0,3]]){const X=x+a,Z=z+b;if(X<8||Z<8||X>SX-8||Z>SZ-8){k=0;break}const s=sw119Surface(X,SEA+.5,Z);if(s==null||s>SEA+1.6||s-sw119Bed(X,Z,SEA+.88)<3||coll(X,SEA,Z,.5,1.6)){k=0;break}}if(k){S.camera63='third';window.__at=[x,z];return[x,z]}}return null})()`);
  ok(at && at.length === 2, 'deep water near the shore ' + JSON.stringify(at));
  const body = [], shots = [];
  for (const [name, h, on] of [['high water', 1.30, true], ['middle water', .74, true], ['low water', .18, true], ['low water, before', .18, false]]) {
    await G(`window.__tide=SEA+${h};HH.oneSea16.on=${on};P.x=window.__at[0];P.z=window.__at[1];P.y=SEA+${h}-1.4;P.vx=P.vy=P.vz=0;P.yaw=0;P.pitch=0;P.stam=100;SW119.rings.length=SW119.drops.length=0;tod=.42;1`); await axis(1, 0); await step(180);
    const a = await J(`({swim:SW119.swim,head:!!P.headWater,eye:P.y+P.eye-tideSurf1125(),level:P.y+P.eye-tideSurf1125()+sw119Swell(P.x,P.z,SW119.t,true),x:P.x,z:P.z})`); await axis(1, -1); await step(150);
    const b = await J(`({swim:SW119.swim,eye:P.y+P.eye-tideSurf1125(),d:Math.hypot(P.x-${a.x},P.z-${a.z}),ring:(()=>{const s=HH.strokes16;if(!s?.on)return SW119.rings.length?Math.max(...SW119.rings.map(r=>Math.abs(r.y-tideSurf1125()))):null;let n=0;for(let i=2;i<s.sources.length;i+=4)if(s.sources[i]<2.4)n++;return n?Math.abs(SW119.surf-tideSurf1125()):null})()})`);   /* since the strokes (055zzzzzz7) the rings are places where the water was moved, drawn at SW119.surf */
    await G(`window.__cam={x:P.x+2.5,y:tideSurf1125()+.45,z:P.z-.9,yaw:Math.PI/2+.25,pitch:-.12};1`); await page.evaluate(() => { window.__blind(false); window.__fix111.ev('DR.level=0'); window.__step(2, 60); window.__blind(true); }); shots.push([name, (await page.screenshot({ type: 'jpeg', quality: 84 })).toString('base64')]); await G('window.__cam=null;1'); await axis(1, 0);
    console.log('    ' + name, JSON.stringify({ a, b })); body.push([name, on, a, b]);
    if (on) { ok(a.swim && b.swim, name + ': he swims'); ok(a.eye > .06 && a.eye < .42 && !a.head, name + ': treading, his eyes are ' + (a.eye * 100).toFixed(0) + ' cm over the sea that is drawn'); ok(b.d > 1.6, name + ': the left stick takes him ' + b.d.toFixed(1) + ' m in two and a half seconds'); ok(b.ring != null && b.ring < .05, name + ': the rings lie on the water (' + (b.ring == null ? 'there are none' : (b.ring * 100).toFixed(1) + ' cm off') + ')'); }
    else ok(a.eye > .7 && b.ring > .5, 'without the fix he hung ' + (a.eye * 100).toFixed(0) + ' cm over it at low water');
  }
  const e = body.filter(b => b[1]).map(b => b[2].level);   /* the swell taken out */
  ok(Math.max(...e) - Math.min(...e) < .06, 'but for the swell he floats equally deep at every tide (' + ((Math.max(...e) - Math.min(...e)) * 100).toFixed(1) + ' cm between them)');
  await G('HH.oneSea16.on=true;window.__tide=null;1'); ok(await J('HH.oneSea16.err') === null, 'no errors inside');
  const found = errors.slice(); for (const [n, b] of shots) fs.writeFileSync(path.join(OUT, n.replace(/[^a-z]+/g, '-') + '.jpg'), Buffer.from(b, 'base64'));
  ok(!found.length, 'no page errors ' + found.slice(0, 3).join(' | ')); console.log(fails ? fails + ' failed' : 'all passed'); clearTimeout(T); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.error(e); process.exit(1); });
