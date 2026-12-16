/* "Ask the player before the play through starts if they own slaves" (Jessie, 16 Dec 2026), on the virtual Xbox controller.
   The Story's button asks first; the harness answers "Yes" with the pad (SISTERS=held), and the two sisters come ashore
   held under their imposed names. The default answer ("No") is what every other Story test takes.
   Run: node tests/sisters-ask.cjs */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.env.SISTERS = 'held'; process.argv[2] = 'First Light';
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'qa', 'sisters-ask'); fs.mkdirSync(OUT, { recursive: true });
const TO = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 900000);
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const G = s => Promise.race([page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + e.message; } }, s), new Promise(r => setTimeout(() => r('EVAL TIMEOUT'), 120000))]);
  const J = async s => { const r = await G('JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } };
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
  await page.waitForTimeout(3000);
  const r = await J(`(()=>{const s=society72();const two=Object.values(s.enslaved||{}).filter(q=>q.two1125);return{asked:SISTERS16.asked,last:SISTERS16.last,own:CAMP70.ownSlaves16||null,two:two.map(q=>({key:q.two1125,status:q.status,imposed:q.imposed})),names:Object.keys(CAMP70.cast||{}).filter(k=>/^two1125:/.test(k)).map(k=>{const e=ents.find(e=>uid68(e)===CAMP70.cast[k]);return e&&e.v&&e.v.name})}})()`);
  console.log('    sisters', JSON.stringify(r));
  ok(r && r.asked >= 1, 'the Story asked before it started');
  ok(r && r.last === 'held' && r.own === 'held', 'the pad answered "Yes" and the story took it');
  ok(r && r.two.length === 2 && r.two.every(q => q.status === 'held'), 'both sisters come ashore held');
  ok(r && r.names && r.names.includes('Juana') && r.names.includes('Ana'), 'under the names on the bill of sale (' + (r && r.names) + ')');
  await page.screenshot({ path: path.join(OUT, '1-ashore.png') });
  const pe = errors.filter(e => !/favicon|404|net::/i.test(e)); ok(pe.length === 0, 'no page errors' + (pe.length ? ': ' + pe.slice(0, 3).join(' | ') : ''));
  console.log(fails ? 'FAIL' : 'ALL PASS'); clearTimeout(TO); await browser.close(); server && server.close && server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.log('ERR', e && e.stack || e); process.exit(1); });
