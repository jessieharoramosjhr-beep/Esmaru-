#!/usr/bin/env node
// Checks sentences in Saro, Tálo or Hiromb word by word against the dictionary and the brief's rules.
//   node tools/tongues/check.cjs                          check the brief's own sentences, sentences.txt and grown.txt
//   node tools/tongues/check.cjs saro "Ndoli baa?" ...    check text given on the command line
//   node tools/tongues/check.cjs --script what-name       check every such line of tools/scripts/missions/what-name.py
// A word passes when it is in the dictionary, is a name, or is built from a dictionary word with that tongue's own endings.
// The sound rules are the brief's too. It does not judge grammar beyond the endings, or tone of voice. Exit code 1 on a fault.
'use strict';
const T = require('./lib.cjs'), fs = require('fs'), path = require('path');
const LEX = {}; const nm = {};
for (const t of T.GROW) {
  const S = LEX[t] = new Map(), put = (k, g) => { k = T.norm(k); if (k && !S.has(k)) S.set(k, g); };
  for (const w of T.words(t)) { put(w.word.replace(/[?.!]/g, ''), w.gloss); }
  for (const w of T.words(t)) for (const p of w.word.split(/\s+/)) put(p.replace(/[?.!,]/g, ''), w.gloss);
  const N = T.NAMES[{ saro: 'ndasaro', talo: 'talowe', hiromb: 'hirombe' }[t]]; nm[t] = new Set();
  for (const s of 'fm') for (const n of Object.keys(N[s])) nm[t].add(T.norm(n)); for (const c of N.clans) c.split('-').forEach(p => nm[t].add(T.norm(p)));
  for (const n of ['Jessie', 'Mateo', 'Yusuf', 'Ndambi', 'Bilaad']) nm[t].add(T.norm(n));
}
/* place names and a few whole forms the brief itself uses inside its sentences */
nm.talo.add(T.norm('Àsu')); ['jandor', 'lamba'].forEach(n => nm.saro.add(n)); nm.hiromb.add('pelu');

const SAROEND = { yo: 'plural', ndo: 'keeper of', ma: 'she or he of', li: 'small', be: 'rich in', ya: 'the quality of', ke: 'like', ye: 'son of', ru: 'lord of', e: 'the praise call', 'ndé': 'who always does' };
const PREF = ['a', 'bi', 'ka', 'tu', 'ma', 'i', 'si', 'e', 'de', 'fu', 'hu', 'di', 'ho', 'ko', 'nga', 'ngu'];
function hiro(k, S) {
  if (S.has(k)) return S.get(k);
  const stem = x => { if (S.has(x)) return S.get(x); if (S.has('-' + x)) return S.get('-' + x); /* the brief writes kador, “strong”, with the o of its own noun: -dar */ if (x === 'dor') return S.get('-dar'); /* a noun whose prefix changes: katon, tuton */ for (const p of PREF) if (S.has(p + x) && x.length > 2) return S.get(p + x); return null; };
  const verb = x => { let y = x, end = []; for (const [e, g] of [['ën', 'I saw it'], ['ok', 'I heard it'], ['um', 'the ancestors say so']]) if (y.endsWith(e) && y.length > e.length + 1) { const q = y.slice(0, -e.length); const r = tense(q); if (r) return r + ' + ' + g; } return tense(y); };
  const tense = y => { let r = stem(y); if (r) return r; for (const [e, g] of [['et', 'did'], ['ar', 'will']]) if (y.endsWith(e)) { r = stem(y.slice(0, -2)); if (r) return r + ' + ' + g; } return null; };
  let r = verb(k); if (r) return r;
  for (const p of PREF) if (k.startsWith(p)) { r = verb(k.slice(p.length)); if (r) return p + '- + ' + r; }
  return null;
}
function word(t, w) {
  const S = LEX[t]; let k = T.norm(w); if (S.has(k)) return S.get(k); if (nm[t].has(k)) return 'a name';
  if (k.includes('-')) { const ps = k.split('-').map(p => p && (word(t, p) || (t === 'saro' && SAROEND[p]) || (t === 'hiromb' && PREF.includes(p) && p))); if (ps.every(Boolean)) return ps.join(' + '); }
  if (t === 'saro') { for (const e in SAROEND) if (k.endsWith(e)) { const b = word(t, k.slice(0, -e.length)); if (b && k.length > e.length + 1) return b + ' + ' + SAROEND[e]; } if (k.startsWith('nda')) { const b = S.get(k.slice(3)); if (b) return 'people of ' + b; } }
  if (t === 'talo') { if (k.endsWith('we')) { const b = word(t, k.slice(0, -2)); if (b) return b + ' + people'; } if (/^[àò]/.test(k)) { const b = S.get(k.slice(1)); if (b) return b + (k[0] === 'à' ? ', a thing made by it' : ', the person who does it'); } }
  if (t === 'hiromb') return hiro(k, S);
  return null;
}
/* the sounds each tongue has, and how its syllables are put together */
const SOUND = {
  saro: /^(?:(?:mb|nd|ng|nj|ny|[bdfgjklmnrstwy])?(?:aa|ee|ii|oo|uu|[aeiou])é?)+n?$/,
  talo: /^(?:(?:gb|kp|[bdfgklmnpstwy])?[aeiouàèìòùáéíóú](?:n(?=[dt]))?)+$/,
  hiromb: /^(?:(?:ng|[bdfhklmnprstwy])?[aeiouë](?:ng(?![aeiouë])|[mnlrkptsbwy](?![aeiouë]))?)+$/ };
const soundOK = (t, w) => w.split(/[\s]+/).every(p => { p = T.norm(p).replace(/^-|[?.!,]/g, ''); return !p || p === 'ń' || p === 'ka' || SOUND[t].test(t === 'saro' ? p.replace(/é/g, 'e') : p); });

function check(t, text) {
  const bad = [], read = [];
  for (const raw of text.replace(/[“”"—:;!?.,…()]/g, ' ').split(/\s+/)) { if (!raw) continue; const g = word(t, raw); read.push(raw + ' = ' + (g || '???').split(';')[0]); if (!g) bad.push(raw); }
  return { bad, read };
}
module.exports = { check, word, soundOK };
if (require.main !== module) return;

const A = process.argv.slice(2); let faults = 0, n = 0;
const say = (t, s, en, loud) => { n++; const r = check(t, s); if (r.bad.length) { faults++; console.log('NOT IN THE DICTIONARY  ' + T.NAME[t] + ': ' + s + '  →  ' + r.bad.join(', ')); } else if (loud) console.log('ok  ' + T.NAME[t] + ': ' + s + (en ? '  (' + en + ')' : '') + '\n      ' + r.read.join(' · ')); };
if (A[0] === '--script') {
  const src = fs.readFileSync(path.join(__dirname, '..', 'scripts', 'missions', A[1] + '.py'), 'utf8');
  for (const l of src.split('\n')) { const m = l.match(/lang=(Saro|Tálo|Hiromb)/), c = l.split(' | '); if (m && c.length > 6) say(Object.keys(T.NAME).find(k => T.NAME[k] === m[1]), c[2].replace(/[{}]/g, ''), c[3], true); }
} else if (A.length) { if (!LEX[A[0]]) throw Error('first word: saro, talo or hiromb'); A.slice(1).forEach(s => say(A[0], s, '', true)); }
else {
  for (const t of T.GROW) { const S = T.L.say[t]; for (const k of ['phrase', 'proverb', 'insult', 'curse']) for (const [s] of S[k]) say(t, s); for (const k of ['song', 'prayer']) for (const [s] of S[k][1]) say(t, s); }
  const b = faults, m = n; for (const s of T.sentences) say(s.tongue, s.say, s.en, A.length);
  /* a new word must have the tongue's sounds and must not already mean something else */
  const old = {}; for (const t of T.GROW) old[t] = new Map(T.words(t).filter(w => w.from !== 'grown').map(w => [T.norm(w.word), w]));
  for (const g of T.grown) { if (!soundOK(g.tongue, g.word)) { faults++; console.log('BREAKS THE SOUND RULES  ' + T.NAME[g.tongue] + ': ' + g.word); } const o = old[g.tongue].get(T.norm(g.word)); if (o) { faults++; console.log('ALREADY A WORD  ' + T.NAME[g.tongue] + ': ' + g.word + ' is “' + o.gloss + '”'); } }
  for (const t of T.GROW) { const seen = new Map(); for (const g of T.grown) if (g.tongue === t) { const k = T.norm(g.word); if (seen.has(k)) { faults++; console.log('MADE TWICE  ' + g.word + ': ' + seen.get(k) + ' and ' + g.gloss); } seen.set(k, g.gloss); } }
  console.log(m + ' sentences from the brief, ' + b + ' not read; ' + (n - m) + ' new sentences; ' + T.grown.length + ' new words; ' + faults + ' faults');
}
process.exit(faults ? 1 : 0);
