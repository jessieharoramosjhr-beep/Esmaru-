/* Every module of the game hangs its door on the one object HH, and a second module with the same name takes the first one's
   away without a word. That happened on 29 Dec 2026: the fall's landing was called HH.landing16 like the ship's, and on an island
   where the ship's landing place is hard to find a new Story could not begin. No browser, half a second.
     node tests/one-name.cjs */
const fs = require('fs'), path = require('path'), dir = path.join(__dirname, '..', 'source', 'main'), at = new Map();
/* The second one here wraps or carries on the first one on purpose, or the two were looked at and nobody asks the first. */
const MEANT = { settle16: '055zzzzzzze wraps 010', manualSave: '055zzs wraps 055zp', quitSave: '055zzs wraps 055zp',
  ground16: '055b hangs up its own first, and nobody asks it from outside', words16: '055zzzzzu the same' };
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.js')).sort()) {
  const s = fs.readFileSync(path.join(dir, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[\s;{}])\/\/.*$/gm, '$1');
  for (const m of s.matchAll(/(?<![\w.$])HH\.(\w+)\s*=(?![=>])/g)) { if (!at.has(m[1])) at.set(m[1], new Set()); at.get(m[1]).add(f); }
}
let bad = 0; for (const [n, f] of at) if (f.size > 1 && !MEANT[n]) { bad++; console.log(`FAIL HH.${n} is made by ${[...f].join(' and by ')}`); }
console.log(bad ? bad + ' FAILED' : `ALL PASS (${at.size} names)`); process.exit(bad ? 1 : 0);
