/* Lisuna lives in the Valle (055zzz8 LISUNA_HOME, drawn by 055zzz7 LISUNA_BODY), played on the virtual Xbox controller.
   Start The Story; she is seeded with the Originals as Mira Vale's daughter (18, a woman, her own body), sleeps under the
   Reed House roof, is not drawn twice while the shore actor watches the path, is drawn at home once it has gone, answers
   Y as a person, saves, and an old save without her gains her once. Shots: qa/lisuna-life/. Run: node tests/lisuna-life.cjs */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.argv[2] = 'First Light';
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'qa', 'lisuna-life'); fs.mkdirSync(OUT, { recursive: true });
const T = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 1500000);
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const G = s => Promise.race([page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + e.message; } }, s), new Promise(r => setTimeout(() => r('EVAL TIMEOUT'), 25000))]);
  const J = async s => { const r = await G('JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } };
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
  const shot = n => page.screenshot({ path: path.join(OUT, n + '.png'), timeout: 120000 }).catch(e => console.log('   (screenshot skipped: ' + e.message.split('\n')[0] + ')'));
  const clear = async () => { for (let i = 0; i < 8; i++) { const open = await page.evaluate(async () => { const b = [...document.querySelectorAll('button')].find(b => b.getClientRects().length && /^(Return to the island|Resume|Close|Go on|Continue|Carry on|Later|OK|Skip opening|Skip)/i.test(b.textContent.trim())); if (!b) return false; b.click(); return true; }).catch(() => false); if (!open) break; await page.waitForTimeout(700); } };
  const free = () => J(`running&&!inMenu&&!paused&&!CINE84.on&&!CINE69.scene`);
  for (let i = 0; i < 25; i++) { if (await free() === true && i > 2) break; await clear(); await page.evaluate(() => window.__padPress(0, 120)).catch(() => {}); await page.waitForTimeout(3000); }
  await clear();
  const me = `(LISUNA_HOME.entity())`;
  let s = await J(`(()=>{const e=${me},m=LISUNA_HOME.mother();return e&&{name:e.v.name,age:e.v.age,sex:e.v.sex,native:e.v.native63,cast:dnaOf(e).castId,home:e.v.home,mhome:m&&m.v.home,mother:!!m,orig:ORIGINAL68.people.some(q=>q.original==='Lisuna'),natives:VALE63.natives.length,body:LISUNA_BODY.ready,err:LISUNA_BODY.error}})()`);
  console.log('   ', JSON.stringify(s));
  ok(s && s.name === 'Lisuna' && s.age === 18 && s.sex === 'f' && s.native, 'a new story seeds Lisuna with the Originals: 18, a woman');
  ok(s && s.cast === 'orig.lisuna' && s.body && !s.err, 'she carries her own body (castId orig.lisuna, model loaded)');
  ok(s && s.mother && s.orig, "Mira Vale, her mother, is in the Valle and Lisuna is one of the Originals the island remembers");
  await page.waitForTimeout(4000);
  s = await J(`(()=>{const e=${me},m=LISUNA_HOME.mother();return {home:e.v.home,mhome:m&&m.v.home}})()`);
  ok(s.home != null && s.home === s.mhome, 'she sleeps under the Reed House roof with her mother ' + JSON.stringify(s));
  /* the shore actor and the resident are never both drawn */
  s = await J(`(()=>{const a=HH.lisuna.state();return {actor:!!a,gone:!!(a&&a.gone),early:HH.shore18.early(),hidden:LISUNA_HOME.hidden()}})()`);
  ok(s.hidden === !!(s.actor && !s.gone && s.early), 'the resident hides only while the shore actor is on the path ' + JSON.stringify(s));
  /* the shore cameo ends the real way: walk up to her on the path; she runs and is gone */
  await G(`(()=>{const a=HH.lisuna.state();if(!a||a.gone)return 0;const x=a.x+2,z=a.z+2;Object.assign(P,{x,z,y:groundY(Math.floor(x),Math.floor(z))+1,vx:0,vy:0,vz:0});return 1})()`);
  for (let i = 0; i < 60; i++) { const g = await J(`(()=>{const a=HH.lisuna.state();return !a||a.gone?'gone':JSON.stringify({run:a.run,t:+a.time.toFixed(2),d:+Math.hypot(a.x-P.x,a.z-P.z).toFixed(1),seen:+(a.seen||0).toFixed(2),menu:inMenu,paused})})()`); if (g === 'gone') break; if (i % 5 === 0) console.log('    shore actor', g); await page.waitForTimeout(2000); }
  s = await J(`(()=>{const a=HH.lisuna.state();return {gone:!!(a&&a.gone),hidden:LISUNA_HOME.hidden()}})()`);
  ok(s.gone && !s.hidden, 'walking up to her on the path, she runs; then the resident is no longer hidden ' + JSON.stringify(s));
  for (let i = 0; i < 40; i++) { const h = await J(`(()=>{const e=${me};return {hidden:!!e.hidden,x:+e.x.toFixed(1),z:+e.z.toFixed(1),st:e.state||e.v.task||e.v.job||null,tod:+tod.toFixed(3)}})()`); if (i % 5 === 0) console.log('    her', JSON.stringify(h)); if (!h.hidden) break; await page.waitForTimeout(2000); }
  /* go to her at home: stand close, on the side away from the others, facing her */
  await G(`(()=>{const e=${me};const h=homeOf(e),c=h&&(h.door||h),hx=c?(c.x??c[0]):NaN,hz=c?(c.z??c[2]):NaN;let dx=isFinite(hx)?e.x-hx:1,dz=isFinite(hz)?e.z-hz:1;const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;const x=e.x+dx*1.8,z=e.z+dz*1.8;Object.assign(P,{x,z,y:Math.max(e.y,groundY(Math.floor(x),Math.floor(z))+1),vx:0,vy:0,vz:0});P.yaw=Math.atan2(-(e.x-x),-(e.z-z));P.pitch=-.12;return 1})()`);
  await page.waitForTimeout(2500);
  console.log('    near her', JSON.stringify(await J(`(()=>{const e=${me};return {P:[+P.x.toFixed(1),+P.y.toFixed(1),+P.z.toFixed(1)],her:[+e.x.toFixed(1),+e.y.toFixed(1),+e.z.toFixed(1)],d:+Math.hypot(e.x-P.x,e.z-P.z).toFixed(2),vis:entVisible(e),hidden:!!e.hidden,draws:LISUNA_BODY.draws,calls:LISUNA_BODY.calls||0,err:LISUNA_BODY.lastErr||null,humanDraw:LISUNA_HOME.drawCalls||0,errlog:(typeof ERRLOG!=='undefined'?ERRLOG.slice(-3).map(x=>x.m+' @'+x.w):[])}})()`)));
  const d0 = await J('LISUNA_BODY.draws');
  await page.waitForTimeout(6000);
  const d1 = await J('LISUNA_BODY.draws');
  ok(d1 > d0, 'drawn at home through the native human path (' + d0 + ' -> ' + d1 + ')');
  await shot('1-at-home');
  s = await J(`(()=>{const e=${me};const q=person68(e);return {said:LISUNA_VOICE.said.slice(),mem:(q&&q.memories||[]).map(m=>m.kind),bubble:(e.v.say||e.say||null)}})()`);
  console.log('   ', JSON.stringify(s));
  ok(s.said.includes('lisunaAsk'), 'coming near her, she asks in Keilan whether he is Castilian and what he knows');
  ok(s.mem.includes('lisuna:lisunaAsk'), 'she remembers it (remember68)');
  /* Y on the pad: she is a person you can approach */
  await G(`(()=>{const e=${me};P.yaw=Math.atan2(-(e.x-P.x),-(e.z-P.z));return 1})()`);
  await page.evaluate(() => window.__padPress(3, 150)); await page.waitForTimeout(2000);
  const panel = await J(`(document.getElementById('screen')||{}).innerText||''`);
  console.log('    Y panel:', String(panel).replace(/\s+/g, ' ').slice(0, 160));
  await shot('2-y');
  ok(/Lisuna/i.test(panel), 'Y near her opens her name');
  await clear();
  /* save, then an old save without her gains her once */
  s = await J(`(()=>{const d=extSave();return {flag:d.lisunaHome16}})()`);
  ok(s.flag === 'home', 'the save records her as at home');
  s = await J(`(()=>{const e=${me};const d=extSave();delete d.lisunaHome16;ents.splice(ents.indexOf(e),1);VALE63.natives=VALE63.natives.filter(n=>n!=='Lisuna');const before=!!LISUNA_HOME.entity();extLoad(d);return {before,after:!!LISUNA_HOME.entity(),count:villagers().filter(v=>v.v.name==='Lisuna').length}})()`);
  ok(s.after && s.count === 1, 'an old save without her gains her once ' + JSON.stringify(s));
  ok(errors.length === 0, 'no page errors ' + JSON.stringify(errors.slice(0, 3)));
  console.log(fails ? 'LISUNA-LIFE ' + fails + ' FAIL' : 'LISUNA-LIFE ALL PASS');
  clearTimeout(T); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.error(e); process.exit(1); });
