/* For tests and scripts that play the game in a browser: the last minute is kept while they play, and when something goes wrong it is written down as a file that can be opened again and looked at from every side
   (docs/STUDIO-GUIDE.md). So a bug that turns up once in ten runs needs to turn up only once.

     const moment = require('../tools/photo/keep-moment.cjs');
     await moment.start(page);                             once the game runs (not at the title: it gives the settings back as they were)
     ...
     if (failed) await moment.save(page, 'fell-through');  -> qa/photo/moments/fell-through.json (not for the repository)
     node tools/photo/moment.cjs qa/photo/moments/fell-through.json --sheet 12

   page is Playwright's; the game has to be started with window.__HH_TEST = 1, as every test here does. */
'use strict';
const fs = require('fs'), path = require('path'), ev = (page, s) => page.evaluate(s => window.__fix111.ev(s), s);
module.exports = {
  start: async page => { await ev(page, 'S.studio16=true;HH.studio16.load().then(()=>0)'); await page.waitForFunction(() => { try { return window.__fix111.ev('!!(HH.lastMinute16&&HH.tape16)'); } catch (_) { return false; } }, null, { timeout: 60000 }); },
  save: async (page, name, o) => { o = o || {}; const s = await page.evaluate(o => window.__fix111.ev('HH.lastMinute16.pack(' + o + ')').then(f => f && JSON.stringify(f)), JSON.stringify({ secs: o.secs || 60, words: o.words || name })); if (!s) return null; const f = o.file || path.join(__dirname, '../../qa/photo/moments', name.replace(/[^\w.-]+/g, '-') + '.json'); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); console.log('  the last minute is kept: node tools/photo/moment.cjs ' + path.relative(process.cwd(), f) + ' --sheet 12'); return f; }
};
