#!/usr/bin/env node
// The word, grammar and sentence checker for every language in Esmaru. Guide: docs/LANGUAGE-CHECKERS.md
//   node tools/tongues/check.cjs saro "Mi taa teeli ngiri. | I saw water."   one sentence, with its English after a bar
//   node tools/tongues/check.cjs saro --file lines.txt                      a file of them, one to a line
//   node tools/tongues/check.cjs --script the-names-on-the-list             every such line of a script in tools/scripts/missions
//   node tools/tongues/check.cjs --word "friend"                            the word for an idea in every language, or that it is missing
//   node tools/tongues/check.cjs --game                                     what people already say in the game in each tongue
//   node tools/tongues/check.cjs                                            everything: the brief, sentences.txt, grown.txt
//   … --short    only what needs a look        … --save    keep new forms (root + endings) for the dictionary
//   node tools/tongues/check.cjs --approve saro wuusulende …                 Jessie has said yes to these words (or: --approve all)
// Languages: saro talo hiromb bigbaka nasi tolvaana, and keilan, which is handed to its own checker (tools/keilan).
// Answers: RIGHT, LOOK, WRONG or CAN'T TELL, with a word-for-word reading and the reason. Exit code 1 on WRONG, CAN'T TELL or a bad new word.
'use strict';
const T = require('./lib.cjs'), G = require('./grammar.cjs'), fs = require('fs'), path = require('path');
const TONGUES = [...G.ALL, 'keilan'];

/* the sounds each tongue has, and how its syllables are put together: for words made since the brief [S] */
const SOUND = {
  saro: /^(?:(?:mb|nd|ng|nj|ny|[bdfgjklmnrstwy])?(?:aa|ee|ii|oo|uu|[aeiou])é?)+n?$/,
  talo: /^(?:(?:gb|kp|[bdfgklmnpstwy])?[aeiouàèìòùáéíóú](?:n(?=[dt]))?)+$/,
  hiromb: /^(?:(?:ng|[bdfhklmnprstwy])?[aeiouë](?:ng(?![aeiouë])|[mnlrkptsbwy](?![aeiouë]))?)+$/ };
const soundOK = (t, w) => !SOUND[t] || w.split(/\s+/).every(p => { p = T.norm(p).replace(/^-|[?.!,]/g, ''); return !p || p === 'ń' || p === 'ka' || SOUND[t].test(t === 'saro' ? p.replace(/é/g, 'e') : p); });

const used = new Map();
function show(r, short) {
  if (short && r.verdict === 'RIGHT') return; const P = r.parts;
  console.log('\n[' + r.verdict + '] ' + T.NAME[r.tongue] + ': ' + r.say + (r.english ? '   =   ' + r.english : ''));
  console.log('  word for word: ' + P.map(p => p.reads || '(' + p.unknown.join(', ') + '?)').join('  //  '));
  for (const p of P) { for (const x of p.unknown) console.log('  not in the dictionary: “' + x + '”'); for (const x of p.hints) console.log('  maybe: ' + x); for (const x of p.wrong) console.log('  WRONG: ' + x); for (const x of p.look) console.log('  look: ' + x); for (const x of p.notes || []) console.log('  note: ' + x); }
  const m = r.meaning; if (!m) return; for (const x of m.bad) console.log('  WRONG: ' + x); for (const x of m.look) console.log('  look: ' + x); for (const x of m.notes) console.log('  note: ' + x);
  if (m.missing.length) { console.log('  only in the English: ' + m.missing.join(', ')); for (const w of m.missing) { const f = G.find(w)[r.tongue]; if (f && f.length && f.length < 4) console.log('     ' + w + ': ' + f.map(x => x.word).join(', ')); } }
  if (m.extra.length) console.log('  only in the ' + T.NAME[r.tongue] + ': ' + m.extra.join(', '));
}
function check(t, text, en) { const r = G.line(t, text, en || null); if (t !== 'keilan') for (const p of r.parts) for (const x of p.tokens) if (x.ends && x.ends.length && x.root !== T.norm(x.raw) && !x.kinds.has('name')) { const k = t + '|' + T.norm(x.raw); if (!used.has(k)) used.set(k, { t, w: T.norm(x.raw), gloss: [G.short(x.gloss[0].g), ...x.ends].join(' + '), seen: r.say, ok: r.verdict === 'RIGHT' || r.verdict === 'LOOK' }); } return r; }
function save() { const F = T.forms, had = new Set(TONGUES.flatMap(t => (F[t] || []).map(f => t + '|' + f.word))), now = []; for (const u of used.values()) if (u.ok && !had.has(u.t + '|' + u.w)) { (F[u.t] = F[u.t] || []).push({ word: u.w, gloss: u.gloss, seen: u.seen }); now.push(u.w); }
  for (const t in F) F[t].sort((a, b) => a.word.localeCompare(b.word)); fs.writeFileSync(path.join(__dirname, 'forms.json'), JSON.stringify(F, null, 1) + '\n'); console.log('\nsaved for the dictionary: ' + (now.length ? now.join(', ') : 'nothing new')); }

/* the separate meanings in an English gloss: “fever”, “lips”, “landing place” and “harbour” */
const senses = g => g.toLowerCase().replace(/\([^)]*\)/g, '').split(/[;,]/).map(x => x.trim().replace(/^(to|a|an|the) /, '')).filter(Boolean);
/* new words: the tongue’s own sounds, one meaning each, no two alike, and never a second word for what the tongue can already say */
function newWords() {
  const out = [];
  for (const t of T.GROW) { const old = new Map(T.words(t).filter(w => !['grown', 'approved'].includes(w.from)).map(w => [T.norm(w.word), w])), seen = new Map(), means = new Map([...old.values()].flatMap(w => senses(w.gloss).map(x => [x, w.word])));
    for (const g of T.grown) { if (g.tongue !== t) continue; for (const x of senses(g.gloss)) if (means.has(x)) out.push(T.NAME[t] + ' ' + g.word + ': “' + x + '” is already ' + means.get(x)); const k = T.norm(g.word), o = old.get(k); if (!soundOK(t, g.word)) out.push(T.NAME[t] + ' ' + g.word + ' breaks the sound rules'); if (o) out.push(T.NAME[t] + ' ' + g.word + ' is already “' + o.gloss + '”'); if (seen.has(k)) out.push(T.NAME[t] + ' ' + g.word + ' was made twice: ' + seen.get(k) + ' and ' + g.gloss); seen.set(k, g.gloss); } }
  return out;
}
/* every line of a script that is in one of the tongues, with its English */
function script(name) {
  const src = fs.readFileSync(path.join(__dirname, '..', 'scripts', 'missions', name + '.py'), 'utf8'), out = [], by = n => Object.keys(T.NAME).find(k => T.NAME[k] === n);
  for (const l of src.split('\n')) { const c = l.split(' | '); if (c.length < 7) continue; const m = l.match(/lang=(Saro|Tálo|Hiromb|Bigbaka|Vaana Nasi|Tolvaana)/); if (m) out.push([by(m[1]), c[2].replace(/[{}]/g, ''), c[3].replace(/\*/g, '')]); else for (const q of c[2].matchAll(/\{(Saro|Tálo|Hiromb|Bigbaka|Vaana Nasi|Tolvaana):([^}]+)\}/g)) out.push([by(q[1]), q[2], null]); if (/\S/.test(c[2]) && !/lang=/.test(l)) out.push(['keilan', c[2], c[3]]); }
  return out;
}
module.exports = { check, soundOK, script, newWords, senses };
if (require.main !== module) return;

let A = process.argv.slice(2); const flag = f => { const n = A.includes(f); A = A.filter(a => a !== f); return n; }, keep = flag('--save'), short = flag('--short');
if (A[0] === '--word') { const f = G.find(A.slice(1).join(' ')); for (const t in f) console.log(T.NAME[t].padEnd(11) + (f[t].length ? f[t].map(w => w.word + ' (' + w.gloss + (w.made ? '; ' + w.made : '') + ')').slice(0, 6).join(' · ') : '— no word yet')); process.exit(0); }
if (A[0] === '--approve') { const P = T.approved, all = A[1] === 'all', t = A[1], want = A.slice(2).map(T.norm); if (!all && !T.GROW.includes(t)) throw Error('--approve saro|talo|hiromb word …, or --approve all'); let n = 0;
  for (const g of T.grown) if (all || (g.tongue === t && want.includes(T.norm(g.word)))) { const L = P[g.tongue] = P[g.tongue] || []; if (!L.includes(T.norm(g.word))) { L.push(T.norm(g.word)); n++; } } fs.writeFileSync(path.join(__dirname, 'approved.json'), JSON.stringify(P, null, 1) + '\n'); console.log(n + ' words approved. Now: node tools/tongues/build.cjs --pdf'); process.exit(0); }
let lines = [], bad = [], everything = false;
if (A[0] === '--script') lines = script(A[1]);
else if (A[0] === '--game') lines = T.said.map(s => [s.tongue, s.say, s.en]);
else if (A.length) { const t = A[0]; if (!TONGUES.includes(t)) throw Error('first the language: ' + TONGUES.join(', ')); lines = (A[1] === '--file' ? fs.readFileSync(A[2], 'utf8').split('\n') : A.slice(1)).filter(x => x.trim()).map(x => { const [a, b] = x.split(/\s*\|\s*/); return [t, a.trim(), b || null]; }); }
else { everything = true; for (const t of G.ALL) { const S = T.L.say[t]; if (S) for (const k of ['phrase', 'proverb', 'insult', 'curse', 'song', 'prayer']) for (const [a, b] of k === 'song' || k === 'prayer' ? S[k][1] : S[k]) lines.push([t, a, b]); } for (const p of T.CONTACT.creole.phrases) lines.push(['tolvaana', p.k, p.en]); for (const s of T.sentences) lines.push([s.tongue, s.say, s.en]); bad = newWords(); }
const R = lines.map(l => check(...l)).filter(r => !(everything && G.KNOWN.has(r.say))), n = {}; R.forEach(r => { n[r.verdict] = (n[r.verdict] || 0) + 1; show(r, short || everything); }); bad.forEach(b => console.log('NEW WORD: ' + b));
console.log('\n' + R.length + ' lines: ' + Object.entries(n).map(([k, v]) => k + ' ' + v).join(', ') + (everything ? '; ' + T.grown.length + ' new words, ' + bad.length + ' faults' : '')); if (keep) save();
process.exit(bad.length || n.WRONG || n["CAN'T TELL"] ? 1 : 0);
