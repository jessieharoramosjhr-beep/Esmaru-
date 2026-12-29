/* The wind and short hair (055zzz6za, reach). Hair that nothing simulates is pushed by the wind, and a crop two millimetres long was pushed as far as a plait: on the lee side
   of the head that is under the skin, a smooth bald patch that wandered with the wind. Every head of hair in the game, in a gale of 6 m/s: none that is shorter than a hand is pushed further than a quarter of its own length, and long
   hair moves as it always did. No browser. */
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'), src = fs.readFileSync(path.join(root, 'source/main/055zzz6za-strand-hair.js'), 'utf8');
const m = src.match(/ {2}function reach\(e\) \{.*\n/); if (!m) { console.log('FAIL no reach() in 055zzz6za'); process.exit(1); }
if (!/\.005 \* reach\(e\)/.test(src)) { console.log('FAIL the wind is not scaled by reach()'); process.exit(1); }
const reach = Function(m[0] + 'return reach;')(), dirs = ['hair', 'lisuna'].map(d => path.join(root, 'game/characters', d)), fails = []; let short = 0, long = 0, most = 0;
for (const d of dirs) for (const f of fs.readdirSync(d)) {
  if (!f.endsWith('.json') || /-beard-/.test(f)) continue; let J; try { J = JSON.parse(fs.readFileSync(path.join(d, f), 'utf8')); } catch (_) { continue; } if (!J.nearRuns || !J.guides) continue;
  const e = { J }, r = reach(e), mm = .005 * r * 6 * 1000, g = J.guides, n = g.N * 3; let l = 0; for (let i = 0; i + n <= g.rest.length; i += n) { let s = 0; for (let k = i + 3; k < i + n; k += 3) s += Math.hypot(g.rest[k] - g.rest[k - 3], g.rest[k + 1] - g.rest[k - 2], g.rest[k + 2] - g.rest[k - 1]); l = Math.max(l, s); }
  if (reach(e) !== r) fails.push(f + ': not the same the second time');
  if (l < .12 && mm > l * 260) fails.push(`${f}: ${Math.round(l * 1000)} mm long, pushed ${mm.toFixed(1)} mm`); if (l < .01) { short++; most = Math.max(most, mm); } else if (l >= .12) { long++; if (r !== 1) fails.push(`${f}: ${Math.round(l * 1000)} mm long and held back to ${r.toFixed(2)}`); }
}
if (short < 3 || long < 3) fails.push(`only ${short} crops and ${long} long heads found`); if (reach({ J: {} }) !== 1) fails.push('hair without guides changed');
for (const f of fails) console.log('FAIL', f); if (!fails.length) console.log(`PASS ${short} crops move at most ${most.toFixed(1)} mm in a gale, ${long} long heads as before\nALL PASS`); process.exit(fails.length ? 1 : 0);
