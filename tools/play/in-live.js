/* Runs one of tests/*.cjs inside the game live.cjs already has open, so a test under repair needs no new start (three minutes on a small machine).
   Send it with the test's name in front:
     (echo "const TEST='standing.cjs',ARGS=[];"; cat tools/play/in-live.js) | curl -s --data-binary @- http://localhost:7801
   The final word on a test is still its own run from a fresh start: what an earlier run left in the page stays there. */
const M = process.mainModule.require('module'), load = M._load, exit = process.exit, argv = process.argv, con = console.log, ROOT = process.env.ROOT || path.resolve(__dirname || '.', '../..');
await page.evaluate(() => { window.__free(); window.__blind(false); });   /* a held clock would keep the test waiting for ever */
let done; const end = new Promise(r => done = r), file = path.join(ROOT, 'tests', TEST); console.log = (...a) => { log(...a); fs.appendFileSync(path.join(require_tmp(), 'in-live.log'), a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' ') + '\n'); };
function require_tmp() { return process.env.TMPDIR || '/tmp'; }
fs.writeFileSync(path.join(require_tmp(), 'in-live.log'), ''); process.exit = c => { done(c); return new Promise(() => {}); }; process.argv = [argv[0], file, ...ARGS];
const still = { close: async () => {} }; M._load = function (r) { return /wild-arrivals/.test(r) ? Promise.resolve({ page, browser: still, server: still, errors }) : load.apply(this, arguments); };
const bad = e => { console.log('THROW ' + (e && e.stack || e)); done(1); }; process.once('unhandledRejection', bad);
try { delete M._cache[file]; process.mainModule.require(file); const c = await end; log('exit ' + c); } catch (e) { bad(e); } finally { M._load = load; process.exit = exit; process.argv = argv; console.log = con; process.removeListener('unhandledRejection', bad); }
