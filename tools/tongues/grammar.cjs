// Is a whole sentence right in Saro, Tálo, Hiromb, Bigbaka, Vaana Nasi or Tolvaana, and does it say what the English says?
// Jessie, 27 Dec 2026: "the original language has a word, grammar, and sentence checker, translate that for the different
// languages too, so that they all have one as well. That way, it's easier to create the languages as you go."
//
// The same four answers as the Keilan checker (tools/keilan/grammar.cjs):
//   RIGHT       breaks no rule
//   LOOK        allowed, but unusual, or it may not say what the English says; a person should look
//   WRONG       breaks a written rule
//   CAN'T TELL  a word is not in the dictionary and is not built from one
// [S] rules are written in the Language Brief (or CONTACT72 for Tolvaana) and can be WRONG. [G] rules are read off the brief's own
// sentences and are never more than LOOK. All of them are listed in docs/LANGUAGE-CHECKERS.md.
'use strict';
const T = require('./lib.cjs'), K = require('../keilan/check.cjs').grammar, KLEX = require('../keilan/lexicon.json').words;
const N = T.norm, ALL = ['saro', 'talo', 'hiromb', 'bigbaka', 'nasi', 'tolvaana'], END = '?!.,;:…';
const set = s => new Set(s.split(' ').filter(Boolean).map(N));

/* ---------- what kind of word each one is. The brief's 346 meanings share one list, so the kinds are given once, by place in it */
const KIND = i => i <= 6 ? ['pronoun'] : i <= 8 ? ['this'] : i <= 10 ? ['adverb'] : i <= 17 ? ['question'] : i === 18 ? ['and'] : i <= 22 ? ['join'] : i === 23 ? ['not'] : i <= 25 ? ['say'] : i <= 29 ? ['many'] : i <= 33 ? ['prep'] : i <= 36 || i === 48 || i === 49 ? ['prep', 'adverb'] : i <= 47 ? ['adverb']
  : i <= 82 ? ['person'] : i <= 144 || (i >= 161 && i <= 219) ? ['noun'] : i <= 160 ? ['animal'] : i <= 296 ? ['verb'] : i <= 332 ? ['adj'] : ['number'];
const GOES = new Set([222, 223, 224, 239, 240, 241, 243, 244, 267, 272, 273, 274, 275, 276, 277, 278]);   // done by somebody, never to something
const WHEN = new Set([42, 43, 44, 45, 46, 47, 137, 138, 139, 140, 141, 142, 143, 144]);
/* the brief's other words: only the ones that are not things */
const MORE = {
  saro: { verb: 'bula lambi woyi ndaasi ndoko fuuda nduuli siira wuruma dina tunge lowe mooru kiila ndeme', adj: 'lambi ndoli', say: 'mbari dé aa oo ee njaaka moolee', filler: 'pues', adverb: 'sende', many: 'dolaja', particle: 'taa duu nde baa ka', name: 'Ndaa Saroma Kemba', noun: 'ndiiru' },
  talo: { verb: 'tàmí sòkè mòsè lábì fèbí dàkúlé wàkpá dùkpí dúsì wá sùlé alì gbàsà', adj: 'kpàtú àwòsi', say: 'kpéyo gbà àà òò èè dúgbé kogbísa', many: 'fìfú', adverb: 'kéle_sá', particle: 'bè dè si lá ké bá', pronoun: 'kpè', person: 'àsòle àbòle', name: 'Lùnde Osàme Ekóro Fàyi' },
  hiromb: { verb: 'sëp wil tëm lor yum mës tam dah', adj: 'fal', say: 'ihelem malon ha oh aw mefel lengëp', filler: 'pues', many: 'pedom', adverb: 'hëmwol', particle: 'do', name: 'Hilu Ambaru', person: 'kaleb ngaleb bihoran', pronoun: 'di' },
  bigbaka: { verb: 'teeli gbesi kala hes kaba tunge lowe lok mes mose yum bunlambi lambi fuuda', adj: 'lambifal kador kapus otro', say: 'mbari ihelembari malondo malon ndoli aa oo ee dugbe moole basta', filler: 'pues bueno entonces ya nomás nomas nadie pa', particle: 'ta ja mà tum ka do en ok', person: 'gbaka amu mayoru tumnadie', prep: 'pe', many: 'mucho mas', adverb: 'todabia', name: 'Osaro Ekoro Fàyi Santu', noun: 'ndiiru' },
  nasi: { verb: 'molnoma lambi', adj: 'kithama', filler: 'pues bueno ya nomás entonces pero y', say: 'tum ai noka sanva basta ethu', particle: 'il on ta ma do tha ok ka ruu sa ve ki ra', pronoun: 'nasi nosotro', person: 'keilagbaka tavikooye amu', name: 'Kaisola Kastila', noun: 'ndiiru' },
  tolvaana: { verb: 'kome ve mira save vene va ava noma tole komova vente ai tavaho', adj: 'veno malo kante vekeno mereto live enveremo silvu keivu aano thusa amave', many: 'muso voko', say: 'si', not: 'no', prep: 'kon vara', adverb: 'tesa kosa teku', question: 'hen hai voi', pronoun: 'mi tu ta tale nasi nera vos', particle: 'il eta tha sen ka ruu ne', person: 'omove muhere inu atho kivo selen nunu tamaru kaimon rei kura vai amo senoro eskelavo kistano', name: 'Kastila Keilan' } };
const TOLV = { mi: 0, tu: 1, ta: 2, nasi: 3, nera: 4, vos: 5, tale: 6, va: 222, tole: 222, vene: 223, noma: 249, no: 23 };
const PERSON = [['i', 'me', 'my'], ['you', 'you', 'your'], ['he she it they', 'him her it them', 'his her its their'], ['we', 'us', 'our'], ['we', 'us', 'our'], ['you', 'you', 'your'], ['they', 'them', 'their']];

/* ---------- how each tongue works */
const R = {
  saro: { before: 'taa', near: 'nde duu', neg: 'nde', past: 'taa', future: 'bula', ask: 'baa', asks: 'every question ends in it', of: 'ka', sov: 'wrong', adj: 'wrong', be: 'yee' },
  talo: { before: 'dè bè lá', near: 'kpò', neg: 'kpò', past: 'dè si', future: 'bè', ask: 'ké', asks: '', after: 'si', sov: 'wrong', adj: 'look' },
  hiromb: { before: '', near: 'sem', neg: 'sem', past: '', future: '', ask: 'do', asks: 'every question ends in it', sov: 'wrong', adj: 'look' },
  bigbaka: { before: 'ja mà', near: 'ta tum', neg: 'tum nadie nunka tumnadie', past: 'ja', future: 'mà', ask: 'do', asks: 'a question with no question word ends in it', of: 'ka', know: 'en ok', sov: 'wrong', adj: 'look' },
  nasi: { before: '', near: '', neg: 'ma tum', past: 'il', future: 'on', ask: 'do', asks: 'every question ends in it', know: 'tha ok ka ruu', sov: 'look', adj: 'look' },
  tolvaana: { before: 'eta', near: 'il', neg: 'no', past: 'il', future: 'va', ask: 'ne', asks: 'a question with no question word ends in it', know: 'tha sen ka ruu', sov: 'wrong', adj: 'look' } };
for (const t of ALL) for (const k of ['before', 'near', 'neg', 'past', 'future', 'know', 'after']) R[t][k] = set(R[t][k] || '');

/* ---------- the dictionary, ready to look things up in */
const LEX = {}, LONG = {}, NM = {}, BARE = {};
const plain = s => N(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/([aeiou])\1/g, '$1').replace(/-/g, '');
for (const t of ALL) {
  const S = LEX[t] = new Map(), more = {}; for (const k in MORE[t]) for (const w of MORE[t][k].split(' ')) (more[N(w.replace('_', ' '))] = more[N(w.replace('_', ' '))] || []).push(k);
  const put = (w, gloss, kinds, idx, from) => { const k = N(w).replace(/[?!.]/g, '').trim(); if (!k) return; const o = S.get(k); if (o) { for (const x of kinds) o.kinds.add(x); if (!o.gloss.some(g => g.g === gloss)) o.gloss.push({ g: gloss, i: idx }); return; } S.set(k, { root: k, gloss: [{ g: gloss, i: idx }], kinds: new Set(kinds), from }); };
  if (t !== 'tolvaana') T.L.words[t].forEach((w, i) => put(w, T.L.gloss[i], KIND(i), i, 'brief'));
  for (const w of T.words(t)) for (const one of w.word.split(/ \/ |, /)) { const k = N(one).replace(/[?!.]/g, '').trim(), had = S.get(k), m = more[k];
    if (had && had.from === 'brief' && !m && w.from !== 'grown') continue;
    put(one, w.gloss, m || (had ? [] : /^to /.test(w.gloss) ? ['verb'] : /^(thirsty|tired|slow|late|new)\b/.test(w.gloss) ? ['adj'] : /^deer/.test(w.gloss) ? ['animal'] : /^(the people|the Pale|player|friend|sailor|older|younger|father’s|neighbour|one who|trader|buyer|friar)/.test(w.gloss) ? ['person'] : ['noun']), t === 'tolvaana' ? TOLV[k] : undefined, w.from); }
  for (const k in more) if (!S.has(k)) put(k, k, more[k]);
  if (t === 'talo') S.get('kpè').gloss.unshift({ g: 'I (this small one)', i: 0 });
  NM[t] = new Set(['Jessie', 'Mateo', 'Lisuna', 'Gil', 'Yusuf', 'Ndambi', 'Bilaad', 'Bigbaka', 'Keilan', 'Kastila', 'Vaana', 'Esmaru', 'Sakuna'].map(N));
  const tribe = { saro: 'ndasaro', talo: 'talowe', hiromb: 'hirombe' }[t]; if (tribe) { const X = T.NAMES[tribe]; for (const s of 'fm') for (const n of Object.keys(X[s])) NM[t].add(N(n)); for (const c of X.clans) N(c).split('-').forEach(p => NM[t].add(p)); }
  if (t === 'bigbaka') { const dig = o => { for (const k in o) { if (typeof o[k] === 'string' && /^[A-ZÀ-Ý]/.test(k)) NM[t].add(N(k)); else if (o[k] && typeof o[k] === 'object') dig(o[k]); if (typeof o[k] === 'string' && /^[A-ZÀ-Ý]\S+$/.test(o[k])) NM[t].add(N(o[k])); } }; dig(T.BIGN); NM[t].add('gbakaya'); }
  ({ saro: ['jandor', 'lamba', 'ndasaro'], talo: ['àsu', 'tálowe'], hiromb: ['pelu', 'hirombe'], bigbaka: [], nasi: ['lambi'], tolvaana: [] })[t].forEach(n => NM[t].add(N(n)));
  LONG[t] = [...S.keys()].filter(k => k.includes(' ')).sort((a, b) => b.length - a.length);
  BARE[t] = new Map(); for (const k of S.keys()) { const p = plain(k); if (!BARE[t].has(p)) BARE[t].set(p, []); BARE[t].get(p).push(k); }
}

/* ---------- words taken apart: root plus endings */
const SARO = { yo: 'several', ndo: 'keeper of', ma: 'she or he of', li: 'small', be: 'rich in', ya: 'the quality of', ke: 'like', ye: 'son of', ru: 'lord of' };
const CLASS = { a: 'people', bi: 'people, several', ka: 'made and sacred things', tu: 'made and sacred things, several', ma: 'liquids', i: 'small living things', si: 'small living things, several', e: 'plants', de: 'plants, several', fu: 'places', hu: 'places, several', di: 'time, speech and ideas', ho: 'parts of the body', ko: 'parts of the body, several', nga: 'big animals', ngu: 'big animals, several' };
const PRE = Object.keys(CLASS).sort((a, b) => b.length - a.length), MANY = { a: 'bi', ka: 'tu', i: 'si', e: 'de', fu: 'hu', ho: 'ko', nga: 'ngu' }, ONE = Object.fromEntries(Object.entries(MANY).map(([a, b]) => [b, a]));
const KNOW = { ën: 'I saw it', ok: 'I heard it', um: 'the ancestors say so' };
const thing = e => ['noun', 'person', 'animal'].some(k => e.kinds.has(k)), classOf = w => PRE.find(p => w.startsWith(p) && w.length > p.length + 1) || 'a';
const mk = (raw, e, x) => ({ raw, root: e.root, gloss: e.gloss, kinds: new Set(e.kinds), ends: [], from: e.from, ...x });
const name = (raw, k) => ({ raw, root: k, gloss: [{ g: raw }], kinds: new Set(['name']), ends: [], cls: 'a' });

function hiromb(raw, k) {
  const S = LEX.hiromb, out = [], e0 = S.get(k); if (e0 && !k.startsWith('-')) out.push(mk(raw, e0, thing(e0) ? { cls: classOf(k) } : {}));
  const stems = x => { const r = []; if (S.has('-' + x)) r.push(S.get('-' + x)); if (x === 'dor') r.push(S.get('-dar')); if (x === 'lon') r.push({ root: '-lon', gloss: [{ g: 'calm', i: 211 }], kinds: new Set(['adj']) }); return r; };
  const verb = (x, pre) => { let y = x, ev = null; const tries = [[y, null]]; for (const q in KNOW) if (y.endsWith(q) && y.length > q.length + 1) tries.push([y.slice(0, -q.length), q]);
    for (const [y1, e1] of tries) for (const tn of ['', 'et', 'ar']) { if (tn && !y1.endsWith(tn)) continue; const r = S.get(tn ? y1.slice(0, -2) : y1); if (r && r.kinds.has('verb') && (pre || tn || e1)) out.push(mk(raw, r, { pre, tense: tn, know: e1, isVerb: true, kinds: new Set(['verb']), ends: [tn === 'et' ? 'did' : tn === 'ar' ? 'will' : '', e1 ? KNOW[e1] : ''].filter(Boolean) })); } };
  verb(k, '');
  /* a describing word that does a verb's work says when, and how you know it, the same way: dilapën, it is good, I see it [G] */
  const state = (x, pre) => { for (const q of ['', ...Object.keys(KNOW)]) if (x.endsWith(q)) { const y = q ? x.slice(0, -q.length) : x; for (const tn of ['', 'et', 'ar']) if ((q || tn) && y.endsWith(tn)) for (const r of stems(tn ? y.slice(0, -2) : y)) out.push(mk(raw, r, { pre, isAdj: true, tense: tn, know: q || null, ends: [tn === 'et' ? 'did' : tn === 'ar' ? 'will' : '', q ? KNOW[q] : ''].filter(Boolean) })); } };
  for (const p of PRE) if (k.startsWith(p) && k.length > p.length) { const x = k.slice(p.length); verb(x, p); state(x, p); for (const r of stems(x)) out.push(mk(raw, r, { pre: p, isAdj: true })); 
    if (ONE[p]) for (const s of [S.get(ONE[p] + x)]) if (s && thing(s) && !e0) out.push(mk(raw, s, { cls: p, ends: ['several'], many: true })); }
  if (!out.length) for (const r of stems(k)) out.push(mk(raw, r, { pre: '', isAdj: true }));
  return out;
}
/* every way a word can be read, best first */
function parses(t, raw) {
  const S = LEX[t], k = N(raw), out = []; if (t === 'hiromb' && !(k.slice(1).includes('-') && !S.has(k))) out.push(...hiromb(raw, k)); else if (S.has(k)) out.push(mk(raw, S.get(k)));
  if (NM[t].has(k) && (!out.length || /^[A-ZÀ-Ý]/.test(raw))) out.unshift(name(raw, k)); if (out.length) return out;
  const one = x => parses(t, x)[0];
  if (t === 'saro') {
    if (/-?ndé$/.test(k)) { const b = one(k.replace(/-?ndé$/, '')); if (b) return [{ ...b, raw, praise: true, ends: ['who always does'] }]; }
    if (/-e$/.test(k)) { const b = one(k.slice(0, -2)); if (b) return [{ ...b, raw, call: true, ends: ['!'] }]; }
    for (const e in SARO) if (k.endsWith(e) && k.length > e.length + 2) { const b = one(k.slice(0, -e.length).replace(/-$/, '')); if (b) return [{ ...b, raw, kinds: new Set(e === 'ndo' || e === 'ma' ? ['person'] : e === 'yo' || e === 'li' ? b.kinds : ['noun']), many: e === 'yo', ends: [SARO[e]] }]; }
    if (k.startsWith('nda')) { const b = one(k.slice(3).replace(/^-/, '')); if (b) return [{ ...b, raw, kinds: new Set(['person']), ends: ['people of'] }]; } }
  if (t === 'talo') {
    if (k.endsWith('we')) { const b = one(k.slice(0, -2)); if (b) return [{ ...b, raw, kinds: new Set(['person']), many: true, ends: ['people'] }]; }
    if (k.endsWith('yí')) { const b = one(k.slice(0, -2)); if (b) return [{ ...b, raw, kinds: new Set(['noun']), ends: ['own'] }]; }
    if (/^[àò]/.test(k)) { const b = S.get(k.slice(1)); if (b) return [mk(raw, b, { kinds: new Set([k[0] === 'à' ? 'noun' : 'person']), ends: [k[0] === 'à' ? 'a thing made by it' : 'the person who does it'] })]; } }
  if (t === 'bigbaka') { if (k.startsWith('bi') && k.length > 4) { const b = one(k.slice(2).replace(/^-/, '')); if (b) return [{ ...b, raw, many: true, ends: ['several'] }]; } if (/-e$/.test(k)) { const b = one(k.slice(0, -2)); if (b) return [{ ...b, raw, call: true, ends: ['!'] }]; } if (k === 'ma') return [name(raw, k)]; }
  if (t === 'nasi') {
    if (k.endsWith('li') && k.length > 4) { const b = one(k.slice(0, -2)); if (b) return [{ ...b, raw, many: true, ends: ['several'] }]; }
    const q = K.parse(raw); if (q && KLEX[q.root]) return [{ raw, root: q.root, gloss: [{ g: q.gloss, i: T.L.words.keilan.indexOf(q.root) }], kinds: new Set([q.kind === 'adjective' ? 'adj' : q.kind]), ends: [], keilan: q.case || q.tense || q.evidence || '' }];
    if (S.has(k) === false && LEX.bigbaka.has(k)) return [mk(raw, LEX.bigbaka.get(k))]; }
  if (k.includes('-')) { const ps = raw.normalize('NFC').replace(/[‑]/g, '-').split('-').filter(Boolean).map(p => parses(t, p)[0] || (t === 'hiromb' && CLASS[p] ? name(p, p) : null)); if (ps.length && ps.every(Boolean)) return [{ ...ps[ps.length - 1], raw, kinds: ps.some(p => p.kinds.has('name')) ? new Set(['name']) : ps[0].kinds, cls: 'a' }]; }
  return out;
}
/* a word that is not there: is it one with its tones or its long vowels missing? */
const near = (t, w) => (BARE[t].get(plain(w)) || []).slice(0, 4).map(k => k + ' (' + short(LEX[t].get(k).gloss[0].g) + ')');
const short = g => String(g).split(/[;(:]/)[0].replace(/^(to|a|an|the) /, '').trim();
const can = (x, ...ks) => !!x && ks.some(k => x.kinds.has(k)), only = (x, ...ks) => !!x && [...x.kinds].every(k => ks.includes(k));
const idx = x => (x.gloss.find(g => g.i !== undefined) || {}).i, says = (x, S) => x.gloss.some(g => S.has(g.i));
const NOUN = ['noun', 'person', 'animal'];

function split(t, piece) {
  const w = piece.match(/[\p{L}\p{M}’'-]+/gu) || [], out = [];
  for (let i = 0; i < w.length; i++) { const l = LONG[t].find(k => { const n = k.split(' ').length; return n <= w.length - i && N(w.slice(i, i + n).join(' ')) === k && !(k === 'sem dirol' && LONG[t].includes(N(w.slice(i + 1, i + 3).join(' ')))); }); if (l) { const n = l.split(' ').length; out.push(w.slice(i, i + n).join(' ')); i += n - 1; } else if (!/^[-’']+$/.test(w[i])) out.push(w[i]); }
  return out;
}
const word4 = x => short(x.gloss[0].g) + (x.ends.length ? ' [' + x.ends.join(', ') + ']' : '');

function sentence(t, text) {
  const r = R[t], s = text.trim(), wrong = [], look = [], unknown = [], read = [], hints = [], notes = [], ask = /\?/.test(s), shout = /!/.test(s), subj = [], own = [];
  let neg = false, past = false, future = false; const all = [], pieces = s.split(/[,;:—]+/).filter(x => /\p{L}/u.test(x));
  pieces.forEach((piece, pi) => {
    const last = pi === pieces.length - 1, words = split(t, piece);
    const X = words.map(w => { const p = parses(t, w); if (!p.length) { unknown.push(w); const n = near(t, w); if (n.length) hints.push('“' + w + '” is close to ' + n.join(', ')); if (t === 'bigbaka' && /yo$/.test(w) && parses(t, w.slice(0, -2)).length) hints.push('“' + w + '”: the plural is bi- in front, bi' + w.slice(0, -2)); } return p; });
    if (X.some(p => !p.length)) return;
    /* a word with more than one reading takes the one that fits its place */
    const C = X.map((p, i) => { if (p.length === 1) return p[0]; const b = i ? X[i - 1] : null, head = X.slice(0, i).map(q => q.find(y => y.cls)).filter(Boolean)[0];
      if (t === 'hiromb') { const noun = p.find(y => y.cls), v = p.find(y => y.isVerb && head && y.pre === head.cls), a = p.find(y => y.isAdj && head && y.pre === head.cls); if (a && b && b.some(y => y.cls || y.isAdj)) return a; if (v && (v.tense || v.know || !noun)) return v; if (noun) return noun; if (b && b.some(y => can(y, 'pronoun') && !y.cls)) return p.find(y => y.isVerb && !y.pre) || p[0]; }
      return p[0]; });
    all.push(...C); read.push(C.map(word4).join(' | '));
    const at = i => C[i], key = i => C[i] && N(C[i].raw), rel = C.some((x, i) => i && x.gloss.some(g => g.i === 8) && !can(x, 'verb') && i < C.length - 1), lone = C.length === 1;
    const isTam = x => x && (r.before.has(N(x.raw)) || r.near.has(N(x.raw)) || r.future.has(N(x.raw)));
    const pastTam = i => { let j = i + 1; while (at(j) && (isTam(at(j)) || (can(at(j), 'adverb') && !can(at(j), 'verb', 'noun', 'adj')))) j++; return at(j); };
    C.forEach((x, i) => {
      const w = N(x.raw), nx = at(i + 1), pv = at(i - 1);
      if (r.neg.has(w) || says(x, new Set([47])) || (t === 'saro' && w === 'ndee')) neg = true;
      if (r.past.has(w) && (w !== 'si' || i)) past = true; if (r.future.has(w) && nx && (t !== 'tolvaana' || can(nx, 'verb'))) future = true; if (r.future.has(w) && t === 'nasi') future = true;
      if (x.tense === 'et') past = true; if (x.tense === 'ar') future = true;
      /* 1. the little words that say when stand before the verb [S] */
      if (r.before.has(w) || (r.near.has(w) && !nx)) { const n = pastTam(i); if (!n) { if (r.neg.has(w) && can(pv, ...NOUN)) look.push(`“${pv.raw} ${x.raw}”: “not” after a thing, with no verb. It is said for “no ${short(pv.gloss[0].g)}”, but the brief gives no sentence like it`); else if (!(t === 'nasi')) wrong.push(`“${x.raw}” (${short(x.gloss[0].g)}) has nothing after it; it goes right before the verb`); } else if (!can(n, 'verb', 'adj') && !(r.near.has(w))) wrong.push(`“${x.raw}” (${short(x.gloss[0].g)}) goes right before the verb, not before “${n.raw}” (${short(n.gloss[0].g)})`); }
      if (r.near.has(w) && nx && can(nx, 'pronoun') && w !== 'duu') wrong.push(`“${x.raw}” goes right before the verb, not before “${nx.raw}”`);
      /* 2. who owns it [S] */
      if (r.of && only(x, ...NOUN) && can(nx, 'pronoun') && !can(nx, 'verb')) (i && at(i + 2) && only(at(i + 2), 'verb') ? look : wrong).push(`“${x.raw} ${nx.raw}”: the owner needs ${r.of}, “${x.raw} ${r.of} ${nx.raw}”`);
      if (r.of && t === 'saro' && only(x, ...NOUN) && !x.call && only(nx, ...NOUN) && !says(nx, WHEN) && !says(x, WHEN) && !(i && can(at(i - 1), 'verb'))) wrong.push(`“${x.raw} ${nx.raw}”: two things side by side. An owner needs ${r.of} (“${x.raw} ${r.of} ${nx.raw}”), and a verb stands between the doer and the thing`);
      if (can(x, 'pronoun') && idx(x) <= 6) { const o = r.of ? N(pv ? pv.raw : '') === r.of : pv && !can(pv, 'verb') && can(pv, ...NOUN); if (o) own.push(idx(x)); else if (!pv || can(pv, 'join', 'and', 'say', 'filler', 'adverb', 'question')) subj.push({ x, i: idx(x) }); }
      /* 3. describing words and numbers follow the noun ([S] in Saro) */
      if (only(x, 'adj', 'number', 'many') && !x.isVerb && only(nx, ...NOUN) && !says(nx, WHEN) && !(pv && can(pv, ...NOUN, 'pronoun', 'name', 'many', 'number'))) (r.adj === 'wrong' ? wrong : look).push(`“${x.raw}” describes “${nx.raw}”, so it comes after it: “${nx.raw} ${x.raw}”`);
      if (can(x, 'number') && !can(x, 'verb', 'particle') && pv && pv.many && t !== 'hiromb') look.push(`“${pv.raw} ${x.raw}”: after a number the brief leaves the plural off`);
    });
    /* 4. the doer, the verb, the thing [S]. Only sure when a pronoun opens the clause */
    if (!rel) { let i = 0; while (at(i) && can(at(i), 'join', 'and', 'say', 'filler', 'question', 'adverb') && !can(at(i), 'verb', ...NOUN)) i++;
      if (can(at(i), 'pronoun') && idx(at(i)) <= 6) { let j = i + 1; while (isTam(at(j))) j++; const o = at(j); let k = j + 1; while (at(k) && (can(at(k), 'adj', 'number', 'this', 'many') || at(k).isAdj) && !can(at(k), 'verb')) k++; if (isTam(at(k))) k++;
        const v = at(k), rest = C.slice(k + 1).some(x => can(x, ...NOUN, 'pronoun') && !can(x, 'adverb'));
        if (o && (only(o, ...NOUN) || (can(o, 'pronoun') && !can(o, 'particle'))) && !o.isVerb && !says(o, WHEN) && v && (v.isVerb || only(v, 'verb')) && !v.pre && !rest) (r.sov === 'wrong' ? wrong : look).push(`the thing stands before the verb. It goes doer, verb, thing: “${at(i).raw} ${v.raw} ${o.raw}”` + (t === 'nasi' ? ' (old speakers and set phrases still use the Keilan order)' : '')); }
      const f = at(0), g = at(1); if (f && only(f, 'verb') && says(f, GOES) && g && can(g, 'pronoun') && idx(g) <= 6 && !(t === 'nasi')) wrong.push(`the doer comes first: “${g.raw} ${f.raw}”`); }
    /* 5. questions [S] */
    if (r.ask) { const q = C.map((x, i) => N(x.raw) === N(r.ask) || N(x.raw).endsWith(' ' + N(r.ask)) ? i : -1).filter(i => i >= 0), qword = C.some(x => can(x, 'question')), end = C.length - 1 - [...C].reverse().findIndex(x => !can(x, 'filler'));
      const two = t === 'bigbaka' && q.some(i => can(at(i - 1), ...NOUN));
      if (q.length && !ask && !two) wrong.push(`“${r.ask}” asks a question, but there is no question mark`);
      if (q.length && ask && !can(C[q[q.length - 1]], 'question') && q[q.length - 1] !== end) wrong.push(`“${r.ask}” ends the question; here “${C.slice(q[q.length - 1] + 1).map(x => x.raw).join(' ')}” comes after it`);
      if (ask && last && !q.length && r.asks) { if (lone && can(C[0], 'say', 'question')) ; else if (lone) look.push(`a one-word question; in full it ends in “${r.ask}”`); else if (!(qword && (t === 'saro' || /no question word/.test(r.asks)))) wrong.push(`the question has no “${r.ask}” at the end`); } }
    /* 6. how do you know: a last word in the creoles [S] */
    if (r.know.size) C.forEach((x, i) => { const w = N(x.raw); if (!r.know.has(w)) return; const after = C.slice(i + 1).filter(y => !can(y, 'filler', 'say')), fine = !after.length || (t === 'nasi' && w === 'tha' && N(after[0].raw) === 'ma');
      if (fine) { if (ask && !(t === 'nasi' && w === 'ka')) look.push(`a question that also says how you know it (“${x.raw}”)`); return; }
      if (t === 'nasi' && w === 'ka') wrong.push(`“${x.raw}” is not “of” in Vaana Nasi. The owner just follows: “${[at(i - 1), after[0]].filter(Boolean).map(y => y.raw).join(' ')}”`); else wrong.push(`“${x.raw}” says how you know, and it comes at the very end`); });
    if (['saro', 'hiromb'].includes(t)) for (const x of C) if (only(x, 'filler')) look.push(`“${x.raw}” is a Castilian filler word. The brief gives it to the creoles, not to ${T.NAME[t]}`);
    /* what only one tongue has */
    OWN[t] && OWN[t]({ C, at, key, wrong, look, notes, ask, shout, rel, last, first: pi === 0, lone, text: s, r });
  });
  const verdict = unknown.length ? "CAN'T TELL" : wrong.length ? 'WRONG' : look.length ? 'LOOK' : 'RIGHT';
  return { sentence: s, verdict, wrong: [...new Set(wrong)], look: [...new Set(look)], unknown, hints, notes, reads: read.join('  /  '), facts: { ask, neg, past, future, subj, own }, tokens: all };
}

/* ---------- the rules only one tongue has */
const OWN = {
  saro({ C, at, wrong, look }) {
    C.forEach((x, i) => { const w = N(x.raw), nx = at(i + 1), pv = at(i - 1);
      if (w === 'yee' && nx && can(nx, 'adj') && !can(nx, ...NOUN)) wrong.push(`“yee ${nx.raw}”: a describing word needs no “is”, “${pv ? pv.raw + ' ' : ''}${nx.raw}”`);
      if (x.praise && C.some(y => ['taa', 'bula'].includes(N(y.raw)))) wrong.push(`“${x.raw}”: the praise ending -ndé takes the place of taa and bula`);
      if (w === 'wuro taa' && C.some(y => can(y, 'verb')) && !C.some(y => N(y.raw) === 'taa')) look.push('“wuro taa” (yesterday) usually has taa before the verb');
      if (w === 'wuro bula' && C.some(y => only(y, 'verb')) && !C.some(y => N(y.raw) === 'bula')) look.push('“wuro bula” (tomorrow) usually has bula before the verb'); });
    if (C.length === 2 && can(C[0], 'pronoun') && only(C[1], ...NOUN)) wrong.push(`“X is a Y” needs yee: “${C[0].raw} yee ${C[1].raw}”`);
  },
  talo({ C, at, wrong, look }) {
    C.forEach((x, i) => { const w = N(x.raw), nx = at(i + 1);
      if (w === 'si') { if (!C.slice(0, i).some(y => can(y, 'verb', 'adj'))) wrong.push('“si” (already) comes after the verb'); if (C.some(y => N(y.raw) === 'dè')) look.push('“dè” (did) and “si” (already) in one sentence; one of them is enough'); }
      if (w === 'kpó' && nx) wrong.push(`“kpó” with a high tone is “no!”. “Not” is low: “kpò ${nx.raw}”`);
      if (w === 'kpe' && nx && can(nx, 'verb')) look.push('“kpe” is a cowrie. “I”, humbly, is kpè'); });
  },
  hiromb({ C, at, wrong, look, notes, ask, shout, rel }) {
    const give = (p, x) => p + (x.root === '-dar' ? (p === 'ka' ? 'dor' : 'dar') : x.root.replace(/^-/, ''));
    C.forEach((x, i) => { 
      /* 7. what describes a noun wears the noun’s first syllable [S] */
      if (x.isAdj) { const h = [...C.slice(0, i)].reverse().find(y => y.cls && !y.isVerb && !can(y, 'pronoun')), direct = h && C.slice(C.indexOf(h) + 1, i).every(y => y.isAdj || can(y, 'pronoun', 'adverb') || (can(y, 'not')));
        if (direct && x.pre !== h.cls) { const owner = C.slice(0, C.indexOf(h)).reverse().find(y => y.cls && !y.isVerb); if (!(owner && owner.cls === x.pre)) wrong.push(`“${h.raw}” is a ${h.cls}- word (${CLASS[h.cls]}), so what describes it takes ${h.cls}-: “${h.raw} ${give(h.cls, x)}”`); }
        /* with no thing in the sentence there is no syllable it must wear: Ni fal, I am free [S]; Lap, good; Pëm sasë, walk slowly [G] */ } });
    /* 8. and so does the verb, unless “I”, “you” and the rest do it [S] */
    if (!rel) { const v = C.findIndex(x => x.isVerb || only(x, 'verb')); if (v >= 0) { const V = at(v), before = C.slice(0, v).filter(y => !can(y, 'adverb', 'join', 'and', 'say', 'filler')), S = before.find(y => (y.cls && !y.isVerb && !can(y, 'verb')) || can(y, 'pronoun')), sem = before.some(y => can(y, 'not')), third = S && (S.cls || idx(S) === 2 || idx(S) === 6), you = S && !S.cls && (idx(S) === 1 || idx(S) === 5), prep = before.length && (can(before[0], 'prep') || can(at(v - 1), 'prep')),
        body = S && /^(ho|ko)$/.test(S.cls || '') && C[C.indexOf(S) + 1] && idx(C[C.indexOf(S) + 1]) === 0, bless = V.gloss.some(g => /^(to )?bless\b/.test(g.g));   // your own body needs no ending [S]; a blessing is a wish [G]
      if (S && !prep) {
        if (S.cls && V.pre !== S.cls) { const m = `“${S.raw}” is a ${S.cls}- word, so its verb starts with ${S.cls}-: “${S.cls}${N(V.raw).slice((V.pre || '').length)}”`; (sem && !V.pre ? look : wrong).push(m); }
        if (!S.cls && V.pre) wrong.push(`after “${S.raw}” the verb takes no first syllable: “${N(V.raw).slice(V.pre.length)}”`);
        /* 9. how do you know it [S] */
        const iff = C.some(y => can(y, 'join') && idx(y) === 21);
        if ((third || you) && !V.know && !ask && !iff && !body) { const m = `“${V.raw}” does not say how you know it: -ën (I saw it), -ok (I heard it) or -um (the ancestors say so)`; (you || shout || bless || V.tense === 'ar' ? look : wrong).push(V.tense === 'ar' ? m + '. Without one, a future is a curse' : m); }
        if (S && !S.cls && idx(S) === 0 && V.know && says(V, new Set([245, 246, 247, 248]))) look.push(`“${V.raw}”: your own wants and feelings need no ending for how you know them`); }
      if (V.know === 'um') notes.push('“-um” (the ancestors say so) is only for elders and the masked spirits. Anyone younger who uses it gives offence'); } }
  },
  bigbaka({ C, at, wrong }) { C.forEach((x, i) => { if (x.pre || (x.ends.includes('several') && N(x.raw).endsWith('yo'))) wrong.push(`“${x.raw}”: the plural is bi- in front`); }); },
  nasi({ C, at, wrong, look }) {
    const HERE = { sa: 'at, in', ve: 'from', ki: 'to', ra: 'with' };
    C.forEach((x, i) => { const w = N(x.raw), pv = at(i - 1), nx = at(i + 1);
      if (HERE[w] && (!pv || only(pv, 'verb', 'particle', 'filler', 'join', 'not') || (can(pv, 'pronoun') && nx && only(nx, ...NOUN) && i === 1))) wrong.push(`“${x.raw}” (${HERE[w]}) comes after the thing: “${nx ? nx.raw + ' ' : '… '}${x.raw}”`);
      if (w === 'ma' && nx && can(nx, 'verb') && (!pv || can(pv, 'pronoun', 'particle'))) wrong.push(`“ma” (not) comes after what it denies: “${nx.raw} ma”`);
      if (w === 'ma' && !pv && !nx) wrong.push('“ma” (not) comes after what it denies; “no!” by itself is tum');
      if (w === 'tum' && nx && can(nx, 'verb')) look.push(`“tum” is a strong “no!”. “Not” is ma, after the word: “${nx.raw} ma”`);
      if ((w === 'il' || w === 'on') && !(can(pv, 'verb', 'adj', 'noun') || can(nx, 'verb', 'adj') || (pv && N(pv.raw) === 'ma'))) wrong.push(`“${x.raw}” (${w === 'il' ? 'did' : 'will'}) stands next to the verb, before it or after it`);
      if (w === 'nera') wrong.push('Vaana Nasi has lost “nera”. “We” is nasi, and always has the listener in it; to leave them out you must borrow nosotro');
      if (w === 'nosotro') look.push('“nosotro” leaves the listener out, and it is rude');
      if (x.many && !can(x, 'person', 'animal') && w.endsWith('li')) wrong.push(`“${x.raw}”: li is only for people and animals`);
      if (x.keilan) look.push(`“${x.raw}” wears a Keilan ending; in Vaana Nasi the endings are words of their own (keila sa, tamo ki)`); });
  },
  tolvaana({ C, at, wrong }) { C.forEach((x, i) => { const w = N(x.raw), nx = at(i + 1); if (w === 'il' && !can(nx, 'verb', 'adj') && !(nx && N(nx.raw) === 'no')) wrong.push(`“il” (did) goes right before the verb${nx ? `, not before “${nx.raw}”` : ''}`); if (w === 'no' && !nx && i && !can(at(i - 1), 'say')) wrong.push('“no” (not) goes right before the verb'); }); } };

/* ---------- Tálo’s levels of respect hold for the whole line, not one sentence [S] */
function respect(text, parts) {
  const wrong = [], look = [], w = parts.flatMap(p => p.tokens.map(x => N(x.raw))), has = x => w.includes(N(x));
  const called = text.split(/[.?!…]/).some(s => s.split(/[,:]/).length > 1 && /(^|\s)bá(\s|$)/.test(N(s.split(/[,:]/)[0]).trim()));
  if (called && has('ń')) wrong.push('you called them Bá, so you are “kpè” (this small one), not “ń”');
  if (called && has('wà')) wrong.push('you called them Bá, so they are “wàwe”, not “wà”');
  if (!called && has('kpè') && has('wà')) wrong.push('“kpè” is what you call yourself to somebody above you, and they are “wàwe”, not “wà”');
  if (new RegExp('(^|[.?!] *)(bá )?' + N('Àsúnlé') + ' *,').test(N(text))) wrong.push('nobody speaks to the king. Speak to his àsòle: “Àsòle, kàlá Àsúnlé: …”');
  const m = N(text).match(/^(máyo|bàdo|àlòbá|àbàlé)\s*,/); if (m) look.push(`to an elder, Bá goes before the word: “Bá ${m[1][0].toUpperCase() + m[1].slice(1)}”`);
  return { wrong, look };
}

/* ---------- does it say what the English says? The English side is the Keilan checker’s own */
const PAST = 'went came saw heard knew gave took made ate kept told said left lost held died ran slept wrote brought found forgot drank tied sold did was were had'.split(' ');
const ALSO = { 248: 'want will would like', 222: 'go going walk leave', 249: 'give gave gift put', 262: 'make made', 231: 'speak talk say said', 188: 'house home household', 115: 'sea osame', 209: 'law', 250: 'take carry seize', 237: 'eat eaten', 138: 'night dark', 135: 'water', 211: 'peace calm well come came through day', 230: 'forget forgotten', 119: 'island', 33: 'in on at', 253: 'steal stolen', 38: 'again back' };
function meaning(t, parts, en) {
  en = en.replace(/\([^)]*\)/g, ' ').replace(/[“”"]/g, '').replace(/ The old ones knew it\.?/g, '').replace(/([.;:!?,]) *I (saw|see|have seen|heard|know|worked|was told)\b( it| that)?( out)?(?=[.!?;,]|$)/gi, '$1').replace(/, (they|the ancestors|the dead|so they) say\b/gi, '');
  const e = K.english(en), words = e.match(/[a-z]+/g) || [], stems = new Set(words.map(K.stem)), look = [], bad = [], notes = [], toks = parts.flatMap(p => p.tokens), F = parts.map(p => p.facts), any = k => F.some(f => f[k]);
  const hasVerb = toks.some(x => can(x, 'verb') || x.isVerb), me = T.NAME[t];
  const askE = /\?/.test(en), askK = any('ask'); if (askE !== askK) look.push(askE ? `the English asks a question and the ${me} does not` : `the ${me} asks a question and the English does not`);
  const negE = /\b(not|never|no|nobody|nothing|none|cannot|without)\b/.test(e), negK = any('neg'); if (negE !== negK) look.push(negE ? `the English says no, not or never; the ${me} does not` : `the ${me} says no, not or never; the English does not`);
  const futE = /\b(will|going to|shall|may)\b/.test(e), futK = any('future'), pastK = any('past'), done = e.replace(/\b(be|is|are) (\w+)/g, '$1'), PASTS = (done.match(/[a-z]+/g) || []).some(w => PAST.includes(w)), pastE = PASTS || /\b(have|has|already|forgotten|been)\b/.test(e);
  if (futE && !futK && hasVerb && !toks.some(x => says(x, new Set([248]))) && !/\bmay\b/.test(e)) look.push(`the English is about the future and the ${me} is not`);
  if (pastE && !pastK && !futK && hasVerb && PASTS && !toks.some(x => says(x, new Set([211])))) look.push(`the English is in the past and the ${me} is not`);
  if (pastK && !pastE && !words.some(w => K.IRR[w] || /ed$/.test(w))) look.push(`the ${me} is in the past and the English does not look past`);
  if (futK && !futE && !/\b(want|would|may|go|let)\b/.test(e)) look.push(`the ${me} is about the future (or says “want”) and the English is not`);
  const doers = [...e.matchAll(/(?:^|[.?!,;:…]|\b(?:and|but|then|so|when|what|why|how|where|who|before|because|if|now)\b) *(?:(?:and|but|then|so|well|oh|now|if|yes|no|only) )*(?:(?:do|did|does|are|is|was|were|will|have|has|had|can|may) )?(?:not )?(i|you|he|she|it|we|they)\b/g)].map(m => m[1]), mine = new Set(doers);
  for (const s of F.flatMap(f => f.subj)) { const p = PERSON[s.i]; if (doers.length && !p[0].split(' ').some(w => mine.has(w)) && !p[1].split(' ').some(w => words.includes(w))) bad.push(`it says something else: the doer is “${s.x.raw}” (${p[0].split(' ').join('/')}); in the English it is “${[...mine].join('”, “')}”`); }
  const poss = { my: [0], your: [1, 5], our: [3, 4], their: [6, 2], his: [2], her: [2] }, owns = F.flatMap(f => f.own);
  for (const o in poss) if (o !== 'her' && new RegExp('\\b' + o + '\\b').test(e) && !owns.some(i => poss[o].includes(i))) { if (owns.length) look.push(`the English says “${o}”; the ${me} says “${PERSON[owns[0]][2]}”`); else notes.push(`“${o}” is left out in the ${me}`); }
  const used = new Set(), extra = [];
  for (const x of toks) { const h = new Set(x.gloss.flatMap(g => ((g.i !== undefined ? (K.SAME[T.L.words.keilan[g.i]] || '') + ' ' + (ALSO[g.i] || '') : '') + ' ' + g.g.toLowerCase().replace(/[^a-z ]/g, ' ')).split(/\s+/)).filter(Boolean).map(K.stem)); let ok = false; for (const w of stems) if (h.has(w)) { used.add(w); ok = true; }
    for (const w of N(x.raw).split(/[\s-]+/)) if (stems.has(K.stem(plain(w))) || words.includes(w)) { used.add(K.stem(words.includes(w) ? w : plain(w))); ok = true; } if (can(x, 'name')) ok = true; if (!ok && !can(x, 'pronoun', 'particle', 'filler', 'prep', 'join', 'and', 'say', 'not', 'this', 'question') && idx(x) !== 220) extra.push(short(x.gloss[0].g)); }
  const missing = [...new Set(words.filter(w => !K.SMALL.has(w) && !used.has(K.stem(w))))], content = new Set(words.filter(w => !K.SMALL.has(w)));
  if (content.size > 1 && missing.length === content.size && toks.some(x => !can(x, 'pronoun'))) look.push(`nothing in the ${me} matches the words of the English; read the word-for-word line`);
  return { bad, look, notes, missing, extra: [...new Set(extra)] };
}

const RANK = ['RIGHT', 'LOOK', 'WRONG', "CAN'T TELL"];
/* one line, which may hold several sentences, with its English if there is one */
function line(t, text, en) {
  text = text.normalize('NFC').replace(/[‑]/g, '-').replace(/[“”"]/g, '');
  if (t === 'keilan') { const r = K.line(text, en); return { ...r, tongue: t, say: r.keilan, parts: r.parts.map(p => ({ ...p, hints: [] })) }; }
  const parts = text.split(/(?<=[.?!…])\s+/).filter(x => /\p{L}/u.test(x)).map(s => sentence(t, s));
  if (t === 'talo' && parts.length) { const q = respect(text, parts); parts[0].wrong.push(...q.wrong); parts[0].look.push(...q.look); if (parts[0].verdict !== "CAN'T TELL") parts[0].verdict = parts[0].wrong.length ? 'WRONG' : parts[0].look.length ? 'LOOK' : 'RIGHT'; }
  const m = en && !parts.some(p => p.unknown.length) ? meaning(t, parts, en) : null;
  let v = parts.reduce((a, p) => Math.max(a, RANK.indexOf(p.verdict)), 0); if (m && m.look.length) v = Math.max(v, 1); if (m && m.bad.length) v = Math.max(v, 2);
  return { tongue: t, say: text, english: en || null, verdict: RANK[v], parts, meaning: m };
}
/* the word for an idea, in every tongue */
function find(idea) {
  const q = new RegExp('(^|[^\\p{L}])' + idea.toLowerCase().replace(/^(to|a|an|the) /, '').replace(/[^\p{L} ’']/gu, '') + '([^\\p{L}]|$)', 'iu'), out = {};
  for (const t of ['saro', 'talo', 'hiromb', 'keilan', 'bigbaka', 'nasi', 'tolvaana']) out[t] = T.words(t).filter(w => q.test(w.gloss)).map(w => ({ word: w.word, gloss: w.gloss, made: w.made, from: w.from }));
  return out;
}
/* the brief breaks its own rule in two places: a taunt about -um, and a line cut short to be sung */
const KNOWN = new Set(['Ham ranum?', 'ipel irak ten kambor,']);
module.exports = { KNOWN, line, sentence, parses, find, near, short, ALL, CLASS };
