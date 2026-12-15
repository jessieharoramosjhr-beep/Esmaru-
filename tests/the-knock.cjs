/* The knock at night (055zzh, KNOCK16), on the virtual Xbox controller. Three nights:
   1. A winter front: a soaked newcomer knocks. The lamp shows breath and shivering. The player keeps the bar down; the cold
      does the rest, and at dawn the body is at the door, the village remembers.
   2. A Pale One speaks with the voice of the one who died at the door. Asking brings back their name; the lamp shows no
      breath and a face that turns from the light. Keeping the bar down holds it; opening lets it in.
   3. A family member chased by wolves: the lamp shows blood and something circling; opening saves them.
   Every choice is made with the pad (D-pad to the button, A). Shots go to qa/the-knock.
   Run: node tests/the-knock.cjs */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.argv[2] = 'First Light';
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'qa', 'the-knock'); fs.mkdirSync(OUT, { recursive: true });
const T = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 1500000);
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const G = s => Promise.race([page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + e.message; } }, s), new Promise(r => setTimeout(() => r('EVAL TIMEOUT'), 120000))]);
  const J = async s => { const r = await G('JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } };
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
  const clear = async () => { for (let i = 0; i < 8; i++) { const open = await page.evaluate(async () => { const b = [...document.querySelectorAll('button')].find(b => b.getClientRects().length && /^(Return to the island|Resume|Close|Go on|Continue|Carry on|Later|OK|Skip opening|Skip)/i.test(b.textContent.trim())); if (!b) return false; if (!(await window.__padChoose('^' + b.textContent.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))) b.click(); return true; }).catch(() => false); if (!open) return; await page.waitForTimeout(900); } };
  const run = () => J(`running&&!inMenu&&!paused&&!CINE84.on&&!CINE69.scene`);
  for (let i = 0; i < 25; i++) { if (await run() === true && i > 2) break; await clear(); await page.evaluate(() => window.__padPress(0, 120)).catch(() => {}); await page.waitForTimeout(3000); }
  await clear();
  ok(await J(`typeof KNOCK16==='object'`), 'the knock is loaded');
  const choose = async (re) => { const r = await page.evaluate(async p => !!(await window.__padChoose(p)), re).catch(() => false); await page.waitForTimeout(900); return r; };
  const panel = () => J(`(document.getElementById('screen')||{}).innerText||''`);
  await G(`(S.knock16=false,S.mortal16=false,1)`); /* tests drive the knocks themselves */
  const door = await J(`(()=>{const x=Math.floor(P.x-Math.sin(P.yaw)*2.5),z=Math.floor(P.z-Math.cos(P.yaw)*2.5);return{x:x+.5,y:groundY(x,z)+1,z:z+.5,name:'the camp door'}})()`);
  const ppl = await J(`ents.filter(e=>e.type==='villager'&&!e.dead&&e.v&&!e.v.native63&&(e.v.age??30)>=16&&(e.v.age??30)<55).slice(0,3).map(e=>e.v.name)`);
  console.log('    people', JSON.stringify(ppl), 'door', JSON.stringify(door));
  const E = n => `ents.find(e=>e.v&&e.v.name===${JSON.stringify(n)})`;

  /* night 1: a soaked newcomer in a winter front */
  await G(`(()=>{const y=Math.floor((dayCount-1)/32)*32;dayCount=y+27;tod=.95;WEB16.setRegime('front',true);WEB16.W.front=.85;const e=${E(ppl[0])};e.v.kh16=null;e.v.m16=null;const b=MORTAL16.body(e);b.core=33.4;b.wet=.95;b.stage='cold';KNOCK16.knock('real',{door:${JSON.stringify(door)},e,why:'cold'});return 1})()`);
  await page.waitForTimeout(1200);
  ok(/A knock at/.test(await panel()), 'three knocks, and the door panel opens');
  await choose('^Look through the shutter'); await page.waitForTimeout(600);
  const look1 = await panel(); console.log('    look', JSON.stringify(look1.slice(0, 400)));
  ok(/breath/i.test(look1) && /shaking|soaked/i.test(look1), 'the lamp shows breath in the cold and a soaked, shaking person');
  await page.screenshot({ path: path.join(OUT, '1-a-soaked-stranger.png') });
  await choose('^Keep the bar down');
  await J(`(()=>{const e=${E(ppl[0])},K=KNOCK16.current;for(let i=0;i<48&&!e.dead&&!e._m16dying;i++){KNOCK16.hold(K);MORTAL16.step(e,.25)}return 1})()`);
  await page.waitForTimeout(2500); /* within 40 m the dead fall first (a second of animation), then lie */
  const n1 = await J(`(()=>{const e=${E(ppl[0])},K=KNOCK16.current;tod=.27;KNOCK16.dawn(K);const p=props.find(p=>p.tid==='body'&&p.victim===e.v.name);const a=MORTAL16.weatherAt(e.x,e.z);return{core:+e.v.m16.core.toFixed(1),stage:e.v.m16.stage,wet:+e.v.m16.wet.toFixed(2),t:+a.t.toFixed(1),wind:+a.wind.toFixed(2),rain:+a.rain.toFixed(2),reg:WEB16.W.reg,inside:!!e.v.inside,sleeping:!!e.v.sleeping,hidden:!!e.hidden,fire:+MORTAL16.fireHeat(e.x,e.z).toFixed(1),result:K.result,dead:!!e.dead,atDoor:!!(p&&Math.hypot(p.cx-K.door.x,p.cz-K.door.z)<4),deadAtDoor:KNOCK16.STATS.deadAtDoor}})()`);
  console.log('    night 1', JSON.stringify(n1));
  ok(n1.dead && n1.atDoor && n1.result === 'dead at the door', 'kept outside in the front, they die, and the body is at the door at dawn');
  await clear();

  /* night 2: a Pale One in the voice of the one who died at the door */
  await G(`(()=>{tod=.96;const pale={x:0,z:0,y:0,type:'husk',pale:true,v:null,dead:false};KNOCK16.knock('pale',{door:${JSON.stringify(door)},e:pale,lost:${JSON.stringify(ppl[0])}});return 1})()`);
  await page.waitForTimeout(1200);
  await choose('^Ask who they are'); await page.waitForTimeout(600);
  const ask2 = await panel(); console.log('    ask', JSON.stringify(ask2.slice(0, 400)));
  ok(new RegExp(ppl[0]).test(ask2), 'asked who it is, it answers with the dead one’s name');
  await choose('^Look through the shutter'); await page.waitForTimeout(600);
  const look2 = await panel();
  ok(/does not show|turns away/i.test(look2), 'the lamp shows no breath and a face that turns from the light');
  await page.screenshot({ path: path.join(OUT, '2-a-voice-you-know.png') });
  await choose('^Keep the bar down');
  ok(await J(`KNOCK16.current.result==='held'`), 'the bar holds it out');
  await clear();
  const open2 = await J(`(()=>{const pale={x:0,z:0,y:0,type:'husk',pale:true,v:null,dead:false};KNOCK16.knock('pale',{door:${JSON.stringify(door)},e:pale,lost:'',silent:true});KNOCK16.choose('open');return{result:KNOCK16.current.result,hostile:!!pale.hostile}})()`);
  ok(open2.result === 'breach' && open2.hostile, 'opening to a Pale One lets the danger in');
  await clear();

  /* night 3: chased by wolves */
  await G(`(()=>{tod=.97;const e=${E(ppl[1])};e.v.m16=null;MORTAL16.body(e);KNOCK16.knock('real',{door:${JSON.stringify(door)},e,why:'wolves'});return 1})()`);
  await page.waitForTimeout(1200);
  await choose('^Look through the shutter'); await page.waitForTimeout(600);
  const look3 = await panel();
  ok(/circles|blood/i.test(look3), 'the lamp shows blood and something circling in the dark');
  await choose('^Open the door');
  const n3 = await J(`(()=>{const e=${E(ppl[1])};return{result:KNOCK16.current.result,inside:!!e.v.inside,alive:!e.dead,opened:KNOCK16.STATS.opened}})()`);
  console.log('    night 3', JSON.stringify(n3));
  ok(n3.result === 'sheltered' && n3.inside && n3.alive, 'opening the door shelters them');
  await page.screenshot({ path: path.join(OUT, '3-let-in.png') });
  await clear();
  const st = await J(`({err:KNOCK16.STATS.err||null,stats:KNOCK16.STATS})`); console.log('    stats', JSON.stringify(st.stats));
  ok(!st.err && !errors.length, 'no page errors ' + (st.err || '') + errors.slice(0, 3).join(' | '));
  console.log(fails ? 'FAIL' : 'ALL PASS');
  clearTimeout(T); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.log('ERR', e.message); process.exit(1); });
