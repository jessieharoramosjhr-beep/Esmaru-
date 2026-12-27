/* one running game, driven by scripts sent to a local port. PORT, MODE (title button), ROOT (repo) */
const ROOT = process.env.ROOT || require('path').resolve(__dirname, '../..'), PORT = +process.env.PORT || 7801, path = require('path'), fs = require('fs');
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.env.MUTE = '1'; process.env.SEED = process.env.SEED || '7'; process.argv[2] = process.env.MODE || 'First Light';
process.env.PRE_INIT = process.env.PRE_INIT || path.join(ROOT, 'tests', 'step-clock.js');
const T0 = Date.now();
require(path.join(ROOT, 'tests', 'wild-arrivals.cjs')).then(async ({ page, browser, server, errors }) => {
  const AF = Object.getPrototypeOf(async function () {}).constructor;
  const G = s => page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + (e.stack || e.message).slice(0, 400); } }, s);
  const J = async s => { const r = await G('JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } };
  const step = (n, code, hz) => page.evaluate(([n, c, h]) => window.__step(n, h || 60, c), [n, code, hz]);
  const axis = (a, v) => page.evaluate(([a, v]) => window.__padAxis(a, v), [a, v]);
  const down = (b, on) => page.evaluate(([b, o]) => window.__padDown(b, o), [b, on]);
  const store = {};
  require('http').createServer((q, r) => { let b = ''; q.on('data', d => b += d); q.on('end', async () => { const out = []; const log = (...a) => out.push(a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' ')); const t = Date.now();
    try { const v = await new AF('page', 'G', 'J', 'step', 'axis', 'down', 'log', 'store', 'errors', 'fs', 'path', b)(page, G, J, step, axis, down, log, store, errors, fs, path); if (v !== undefined) log(v); } catch (e) { log('THROW ' + (e.stack || e.message).slice(0, 900)); }
    out.push('(' + ((Date.now() - t) / 1000).toFixed(1) + ' s, page errors ' + errors.length + ')'); r.end(out.join('\n') + '\n'); }); }).listen(PORT, () => console.log('READY on ' + PORT + ' after ' + ((Date.now() - T0) / 1000 | 0) + ' s'));
  process.on('SIGTERM', async () => { await browser.close().catch(() => {}); process.exit(0); });
}).catch(e => { console.log('FAILED ' + e.stack); process.exit(1); });
