// Keilan sentence check: does a whole sentence follow the briefs' grammar, and does it say what the English says?
// Used by check.cjs. Asked for by Jessie, 22 Dec 2026: "Update the checker to know if a sentence is right as well."
//
// Every rule has a source: [S] is written in KEILAN72 (011) or the Language Brief ("Keilan, grown"); [G] is read off the
// sentences those sources give, and is reported as "look", never as "wrong". docs/KEILAN-CHECKER.md lists them all.
//
// It gives one of four answers:
//   RIGHT       no rule is broken
//   LOOK        allowed, but unusual, or it may not say what the English says; a person should look
//   WRONG       breaks a written rule
//   CAN'T TELL  a word is unknown, so the sentence cannot be read
// It reads grammar and matches meanings word by word. It does not understand a joke, a mood or an idiom.
'use strict';

const ENDS = [['evidence', ['tha', 'sen', 'ka', 'ruu', 'ne']], ['case', ['n', 'sa', 'ki', 've', 'ra']], ['plural', ['li']], ['tense', ['il', 'on']]];
const HOW = {tha: 'I saw it myself', sen: 'I was told', ka: 'I worked it out', ruu: 'by custom, or from the dead'};
const CASE = {n: "'s", sa: 'at/in', ki: 'to', ve: 'from', ra: 'with/by'};
const ME = {ne: 'I', si: 'you', ta: 'he/she', nasi: 'we (with you)', nera: 'we (not you)', sile: 'you (several)', tale: 'they'};
const BOTH = new Set('vaana kitha remus roma tohu kaimo rarel thosus nutehula vumonsel vumon hulavaana kaimotha'.split(' '));   // a thing as well as a doing
const PREP = {hutha: '-ki', mokis: '-ve', thonku: '-sa'};
const isV = c => 'aeiou'.includes(c);

module.exports = function grammar(lex, add, names) {
  const word = w => w === 'tha' ? {gloss: 'the ending -tha itself', kind: 'noun'} : add.words[w] ? {gloss: add.words[w].gloss, kind: add.words[w].kind || 'noun'} : lex.words[w];
  const trueNames = new Map(Object.entries(lex.names).map(([esen, who]) => [esen.toLowerCase(), who]));

  const isNumber = w => !w || lex.grammar.numerals.some(n => w.startsWith(n) && isNumber(w.slice(n.length)));   // base five: ilmilma + tavi

  // All the ways a word can be root + endings, best first. "Huliltha" is call + past + I saw it, not sky + I saw it.
  function parses(raw) {
    const w = raw.toLowerCase(), out = [];
    const go = (s, stage, ends) => {
      const r = word(s);
      if (r) out.push({raw, root: s, gloss: r.gloss, kind: r.kind, ...ends});
      else if (names.has(s)) out.push({raw, root: s, gloss: s[0].toUpperCase() + s.slice(1), kind: 'name', ...ends});
      for (let k = stage; k < ENDS.length; k++) for (const e of ENDS[k][1]) {
        if (!s.endsWith(e) || s.length - e.length < 2) continue;
        const stem = s.slice(0, -e.length), more = {...ends, [ENDS[k][0]]: e};
        go(stem, k + 1, more);
        if (isV(e[0])) for (const v of 'aeiou') go(stem + v, k + 1, more);
      }
    };
    go(w, 0, {});
    if (!out.length && isNumber(w)) out.push({raw, root: w, gloss: 'number: ' + w, kind: 'number'});
    // Future + question would double the n (molon + ne). The canon mends it two ways: molonene, vastone. [S: both are in the game]
    for (const end of ['onene', 'one']) if (w.endsWith(end)) for (const v of ['', ...'aeiou']) { const st = w.slice(0, -end.length) + v; if ((word(st) || {}).kind === 'verb') out.push({raw, root: st, gloss: word(st).gloss, kind: 'verb', tense: 'on', evidence: 'ne'}); }
    const score = p => {
      const verb = p.kind === 'verb', n = ['evidence', 'case', 'plural', 'tense'].filter(k => p[k]).length;
      let s = -n;
      if (p.evidence || p.tense) s += verb ? 3 : -2;
      if (p.case) s += verb ? -2 : 1;
      if (p.plural) s += ['person', 'animal', 'pronoun'].includes(p.kind) ? 1 : -1;
      return s + (n ? 0 : 2.5);
    };
    return out.sort((a, b) => score(b) - score(a));
  }
  const parse = raw => parses(raw)[0] || null;

  const clean = g => String(g).split(/[;,(:]/)[0].replace(/^(to|a|an|the) /, '').trim();
  function literal(t) {
    if (ME[t.root] && !t.case) return ME[t.root];
    let g = ME[t.root] || clean(t.gloss);
    if (t.tense === 'il') g += ' (past)'; if (t.tense === 'on') g = 'will ' + g;
    if (t.plural) g += ' (several)';
    if (t.case === 'n') g = ({ne: 'my', si: 'your', ta: 'his/her', nasi: 'our (yours too)', nera: 'our (not yours)', sile: 'your (several)', tale: 'their'})[t.root] || g + "'s";
    else if (t.case) g = CASE[t.case] + ' ' + g;
    if (t.evidence && t.evidence !== 'ne') g += ' [' + HOW[t.evidence] + ']'; if (t.evidence === 'ne') g += ' [?]';
    return g;
  }

  function clauses(sentence) {
    const out = [];
    for (const piece of sentence.split(/[,;:]+/)) {
      const toks = (piece.match(/[A-Za-z]+/g) || []);
      let cur = [];
      for (const t of toks) { cur.push(t); if (t.toLowerCase() === 'kei' || cur.length > 1 && ['ethonluu', 'sailautho'].includes(t.toLowerCase())) { out.push(cur); cur = []; } }   // "X kei" closes the if-part [S]; "X ethonluu", before X [G: the opening film]
      if (cur.length) out.push(cur);
    }
    return out;
  }
  const TIME = new Set(['tekaavi', 'titoi', 'rimankul', 'teku', 'tekuve', 'humeisa', 'ethonluu', 'sailautho', 'ilu', 'osi', 'le', 'ena', 'mana', 'veiso', 'nerethu', 'kauthes', 'leve']);

  function sentence(text) {
    const s = text.trim(), wrong = [], look = [], ask = /\?/.test(s), shout = /!/.test(s);
    const cut = /…\s*$/.test(s);
    const read = [], subjects = [], order = [];   // order: only a question when there is no English to settle it
    let unknown = [], anyVerb = false, neg = false, tense = null, question = false, fact = false;
    const cl = clauses(s);
    cl.forEach((raw, ci) => {
      const ask = /\?/.test(s) && ci === cl.length - 1;   // "She looked back: are you walking?" asks only at the end
      const T = raw.map(r => parse(r) || {raw: r, unknown: true});
      unknown.push(...T.filter(t => t.unknown).map(t => t.raw));
      if (T.some(t => t.unknown)) return;
      const kei = T.length > 1 && ['kei', 'ethonluu', 'sailautho'].includes(T[T.length - 1].root), body = kei ? T.slice(0, -1) : T.slice();
      // A name or kin word at either edge, set off by a comma, is someone being spoken to.
      const verbish = t => t.kind === 'verb' || t.evidence || t.tense;
      const done = body.map((t, i) => t.evidence || (t.tense && t.kind === 'verb') ? i : -1).filter(i => i >= 0)
        // A verb with a tense and no more, standing before a noun, describes it: thusan nuvil taloli, people who came back hungry. [G]
        .filter(i => body[i].evidence || i === body.length - 1 || body[i + 1].kind === 'verb');
      const bare = body.map((t, i) => t.kind === 'verb' && !t.evidence && !t.tense && !t.case ? i : -1).filter(i => i >= 0);
      const last = body.length - 1, qword = body.some(t => t.kind === 'question');
      if (done.length || bare.length) anyVerb = true;
      const ma = body.findIndex(t => t.root === 'ma'); if (ma >= 0 || body.some(t => t.root === 'eto' || t.root === 'mana')) neg = true;

      // 1. The finished verb comes last: Subject Object Verb. [S]
      if (done.length) {
        const v = done[done.length - 1], after = body.slice(v + 1);
        if (after.length) {
          const soft = after.every(t => ['adverb', 'name', 'person'].includes(t.kind) || TIME.has(t.root));
          (soft ? look : wrong).push(`the verb comes last, but "${after.map(t => t.raw).join(' ')}" comes after "${body[v].raw}"`);
        }
        // 2. One finished verb to a clause. [S: root + tense + evidence is the verb; every statement has one]
        if (done.length > 1) {
          const joined = body.slice(done[0] + 1, done[done.length - 1]).some(t => t.root === 'le' || t.root === 'osi' || t.root === 'momau');
          if (!joined) wrong.push(`two finished verbs in one clause (${done.map(i => '"' + body[i].raw + '"').join(' and ')}); split them with a comma or a full stop`);
        }
        const V = body[v];
        // 3. Every statement says how the speaker knows. A tense with nothing after it is a curse, or cut off. [S]
        if (V.tense && !V.evidence && !kei && !qword) {
          if (V.tense === 'on') look.push(`"${V.raw}" is future with no ending for how you know it: that is a curse`);
          else if (cut) look.push(`"${V.raw}" is cut off before the ending for how you know it`);
          else wrong.push(`"${V.raw}" does not say how the speaker knows it (-tha, -sen, -ka or -ruu)`);
        }
        // 4. Questions put -ne where that ending goes, and only questions do. [S]
        if (V.evidence === 'ne') question = true; else if (V.evidence) fact = true;
        if (V.evidence === 'ne' && !ask) wrong.push(`"${V.raw}" ends in -ne, which asks a question, but there is no question mark`);
        if (V.evidence && V.evidence !== 'ne' && ask) wrong.push(`the question ends its verb with -${V.evidence} ("${V.raw}"); a question puts -ne there instead`);
        // 5. Only your own plans are things you have already seen. Someone else's future is worked out (-ka), told or carried. [S: "Your own plans take -tha"]
        const pron = body.slice(0, v).find(t => t.kind === 'pronoun' && !t.case);
        const doer = body.slice(0, v).find(t => ['pronoun', 'person', 'animal', 'noun', 'name'].includes(t.kind) && !t.case && !TIME.has(t.root));
        if (V.tense === 'on' && V.evidence === 'tha' && doer && !['ne', 'nera', 'nasi'].includes(doer.root))
          wrong.push(`"${V.raw}" says you have already seen the future of "${doer.raw}"; -tha on a plan is only for your own (use -ka)`);
        if (V.tense) tense = V.tense;
        if (V.kind !== 'verb') look.push(`"${V.root}" (${clean(V.gloss)}) is not listed as a verb, but it is used as one`);
      } else if (bare.length) {
        const v = bare[bare.length - 1], after = body.slice(v + 1).filter(t => t.root !== 'kei'), first = body.find(t => !TIME.has(t.root) || t.kind === 'pronoun');
        const doer = first && first.kind === 'pronoun' && !first.case ? first : null;
        // 6. A command is the bare root. "I", "he" and "they" cannot be commanded, so a bare root there is a statement with no evidence. [S]
        if (ask) wrong.push(`the question has a verb ("${body[v].raw}") without -ne`);
        else if (!kei && doer && ['ne', 'ta', 'tale', 'nera'].includes(doer.root) && !(cl.length > 1 && ci < cl.length - 1) && !body.some(t => t.root === 'muvi') && body.indexOf(doer) === body.lastIndexOf(doer) && !(body[body.indexOf(doer) + 1] || {}).case)
          wrong.push(`"${body[v].raw}" does not say how the speaker knows it; a bare verb is a command, and "${doer.raw}" cannot be commanded`);
        if (after.length && !after.every(t => t.root === 'le' || t.kind === 'verb')) {
          const soft = shout || after.every(t => ['adverb', 'name', 'person', 'question'].includes(t.kind));
          (soft ? look : wrong).push(`the verb comes last, but "${after.map(t => t.raw).join(' ')}" comes after "${body[v].raw}"`);
        }
      } else if (ask && !qword && body.length > 1) look.push('a question with no verb; the briefs ask with -ne');

      // 7. "ma" sits right before what it denies. [S: ma + root; "Kastila thaal ma tensitha"]
      if (ma >= 0) {
        const nx = body[ma + 1];
        if (!nx && (body[ma - 1] || {}).root !== 'tha') wrong.push('"ma" (not) has nothing after it to deny; it goes right before the verb');
        else if (nx && (done.length || bare.length) && !verbish(nx) && nx.kind !== 'adjective' && nx.kind !== 'verb') wrong.push(`"ma" (not) goes right before the verb, not before "${nx.raw}"`);
      }
      // 8. -li is for people and animals; things take a number or nothing. [S]
      for (const t of body) if (t.plural && !['person', 'animal', 'pronoun', 'name'].includes(t.kind)) wrong.push(`"${t.raw}": -li is only for people and animals; things take a number or nothing`);
      // 9. Endings, not prepositions. [S]
      body.forEach((t, i) => {
        if (PREP[t.root]) wrong.push(`"${t.raw}" is used like a preposition; Keilan uses the ending ${PREP[t.root]}`);
        if (t.root === 'muvi' && i && body[i - 1].root !== 'ne') look.push(`"${body[i - 1].raw} muvi": "with" is usually the ending -ra ("muvi" is for "ne", because "nera" already means we)`);
        // 10. A pronoun that owns something takes -n and stands before it. [S: nen inu, my mother]
        if (t.case === 'n' && t.kind === 'pronoun') {
          const nx = body[i + 1];
          if (nx && (nx.kind === 'verb' && nx.root !== 'aa' && !nx.case && !BOTH.has(nx.root) && !word(nx.root + 'x')) && nx.root !== 'ma') look.push(`"${t.raw}" owns something, but no thing follows it`);
        }
        if (t.case && t.kind === 'verb' && !BOTH.has(t.root)) look.push(`"${t.raw}" puts a noun ending on the verb "${t.root}"`);
      });
      // 11. Who does it comes before what it is done to. A bare thing before a bare pronoun reads as the doer. [S: SOV; "Vena si nomiltha", the sea gave you back]
      const vi = done.length ? done[done.length - 1] : bare.length ? bare[bare.length - 1] : -1;
      const core = body.slice(0, vi < 0 ? body.length : vi);
      const heads = core.filter((t, i) => !t.case && ['noun', 'person', 'animal', 'name', 'pronoun'].includes(t.kind) || (!t.case && (t.root === 'te' || t.root === 'ko') && (!core[i + 1] || core[i + 1].kind === 'pronoun' || core[i + 1].root === 'ma' || i === core.length - 1)));
      const muvi = core.findIndex(t => t.root === 'muvi');
      const real = heads.filter(t => !(muvi > 0 && core[muvi - 1] === t) && !TIME.has(t.root));
      const transitive = vi >= 0 && body[vi].root !== 'aa';
      if (transitive && real.length >= 2) {
        const d = real[0], o = real.slice(1).find(t => t.kind === 'pronoun');
        subjects.push({t: d, obj: real[1], ci});
        if (o && d.kind !== 'pronoun' && !['person', 'animal', 'name'].includes(d.kind))
          order.push(`"${d.raw}" stands before "${o.raw}", so it reads as: the ${clean(d.gloss)} does it to ${({ne: 'me', si: 'you', ta: 'him/her', nera: 'us', nasi: 'us', sile: 'you', tale: 'them'})[o.root]}. If "${o.raw}" is the one doing it, "${o.raw}" goes first`);
      } else if (real.length) subjects.push({t: real[0], obj: null, ci});
      // 11b. The doer comes before how, why, where and when. [G: "Si voi aane?", where are you?]
      const qi = core.findIndex(t => ['voi', 'hensi', 'kaivo', 'kaun'].includes(t.root)), pi = core.findIndex(t => t.kind === 'pronoun' && !t.case);
      if (vi >= 0 && qi >= 0 && pi > qi) look.push(`"${core[qi].raw}" stands before "${core[pi].raw}"; the brief puts the doer first ("Si voi aane?")`);
      // 12. Time words and tense agree. [G]
      const V = vi >= 0 ? body[vi] : null;
      if (V && body.some(t => t.root === 'titoi') && V.tense !== 'il') wrong.push('"titoi" (yesterday) needs a past verb (-il-)');
      if (V && body.some(t => t.root === 'rimankul') && V.tense !== 'on' && done.length) look.push('"rimankul" (tomorrow) usually takes a future verb (-on-)');
      for (const t of body) if (trueNames.has(t.root)) look.push(`"${t.raw}" is a true name (${trueNames.get(t.root)}): only for family, or someone who has earned it`);
      read.push(T.map(literal).join(' | '));
    });
    const verdict = unknown.length ? "CAN'T TELL" : wrong.length ? 'WRONG' : look.length ? 'LOOK' : 'RIGHT';
    return {sentence: s, verdict, wrong, look, order, unknown, reads: read.join('  /  '), facts: {ask, question, neg, tense, fact, anyVerb, subjects}, tokens: cl.flat().map(parse)};
  }
  // ------------------------------------------------------------------ does it say what the English says?
  // English words are cut to a stem and matched to each root's meaning. SAME adds everyday words for a meaning. [G]
  const SAME = {ta: 'he she him her they it', aa: 'be is are was am there', nuve: 'come home return', aiko: 'come', tole: 'go walk leave left get pass', ela: 'water', keila: 'hearth fire', keivu: 'warm hot',
    vasta: 'keep guard hold lit', tensi: 'know read', lenu: 'say speak tell told', vanu: 'word speech', vaana: 'speech speak language tongue', silo: 'hear heard understand', theke: 'see saw look watch', noku: 'make made do did',
    noma: 'give gave pay paid put pass lay', kuthe: 'take took leave here', molo: 'eat ate try', kesa: 'cut', henta: 'die dead', humeisa: 'tonight night', tekaavi: 'today morning', mavi: 'bread', ensu: 'empty gone', nesis: 'big',
    huva: 'sleep asleep lie', tulme: 'shut close enough stop', kaala: 'open undo', thasva: 'want try', remus: 'help', hene: 'hide', huno: 'wear dress', veel: 'cloth dress wash sail', veste: 'stranger guest foreigner', olsu: 'much many a lot',
    selen: 'sibling sister brother', inu: 'mother mama her', nunu: 'grandparent grandmother grandfather', thethel: 'near close nearly', tihun: 'far apart', kehi: 'good well flat', nehus: 'bad awful', nala: 'hold', temi: 'stay remain hold',
    kosa: 'there', tesa: 'here', te: 'this here there', ko: 'that those it', huthin: 'only', nerethu: 'always', eto: 'never', kauthes: 'again', tami: 'rope cord', thutas: 'lose lost', hula: 'call', tavu: 'wait', aulin: 'lamp',
    kaimon: 'partner love spouse', kivo: 'child girl boy', losinthu: 'dream picture', sanu: 'place where', sela: 'side end one', lenkee: 'glad happy', silvu: 'cold', lakus: 'red', ranol: 'run take', tolmi: 'path road bend way', ulme: 'forget drop',
    veiso: 'because', hen: 'what which', hensi: 'why', kaivo: 'how what', voi: 'where', hai: 'who whose', kaun: 'when', kosu: 'tree branch', hivasu: 'sad', orili: 'remember', kastila: 'castilian them', nuvetan: 'pale', osi: 'but', tutho: 'under underneath low keep',
    muvi: 'with', ilu: 'then', teku: 'now', aan: 'one', tavi: 'two both twice quick', meis: 'three', kathu: 'four', ma: 'not', ena: 'yes course', mana: 'no', eval: 'walk step', esen: 'name', vika: 'born birthday', laka: 'tooth teeth', raho: 'honey bee', keske: 'head', ainul: 'eye see',
    lotun: 'back', thihal: 'angry', rosi: 'peace safe', nute: 'hand wrist', lumi: 'foot feet', kehel: 'skin bare', thauto: 'hair', sisun: 'face', kumo: 'bowl', atho: 'father', roma: 'bind tie knot', selvis: 'wash', kosvu: 'break apart', lakesu: 'count', tithul: 'sit', thoike: 'have got', volse: 'burn crisp',
    lahe: 'woman girl', soro: 'shore strand beach', mauhas: 'canoe boat', venatamo: 'ship boat', talo: 'person someone whoever', thota: 'stand stop', rosnun: 'bring move'};
  const IRR = {went: 'go', gone: 'go', came: 'come', saw: 'see', seen: 'see', heard: 'hear', knew: 'know', gave: 'give', took: 'take', made: 'make', ate: 'eat', kept: 'keep', told: 'tell', said: 'say', left: 'leave', lost: 'lose', held: 'hold', feet: 'foot', teeth: 'tooth', people: 'person', children: 'child', died: 'die', cut: 'cut', ran: 'run', slept: 'sleep', wrote: 'write', brought: 'bring', found: 'find', thought: 'think', tied: 'tie', got: 'get', did: 'do', done: 'do', known: 'know', men: 'man', women: 'woman', dying: 'die', lying: 'lie', hiding: 'hide', had: 'have', has: 'have', bones: 'bone', drank: 'drink', drunk: 'drink', stuck: 'stuck'};
  const SMALL = new Set(('a an the of to in on at by for from into up out off so as and or if is are was were am be been being do does did done have has had will would shall should can could may might must it its this that these those there here '
    + 'i me my mine you your yours he him his she her hers we us our ours they them their theirs not no yes just all well oh now then too very still get got go let ow around like').split(' '));
  const stem = w => { w = IRR[w] || w; if (w.length > 4) w = w.replace(/(ies)$/, 'y').replace(/(ing|ed|es|s)$/, ''); return w.replace(/e$/, '').replace(/(.)\1$/, '$1'); };
  const english = en => en.toLowerCase().replace(/[’']/g, "'").replace(/won't/g, 'will not').replace(/can't|cannot/g, 'can not').replace(/gonna/g, 'going to').replace(/n't/g, ' not').replace(/'ll/g, ' will').replace(/'re/g, ' are').replace(/'m\b/g, ' am').replace(/'ve/g, ' have').replace(/'d\b/g, ' would').replace(/'s\b/g, ' is');

  function meaning(results, en) {
    en = en.replace(/\([^)]*\)/g, ' ');
    // "I saw it." after a line only spells out the -tha in English; it is not part of what is said.
    en = en.replace(/([.;:!?]) *I (saw|see|have seen|heard|know|worked|can tell|can read|was there)\b[^.!?;]*[.!?;]?/gi, '$1');
    const e = english(en), words = e.match(/[a-z]+/g) || [], stems = new Set(words.map(stem)), look = [];
    const toks = results.flatMap(r => r.tokens).filter(Boolean), verbs = toks.filter(t => t.evidence || t.tense);
    const custom = verbs.some(t => t.evidence === 'ruu'), notes = [], bad = [];   // -ruu covers what always was and always will be
    const askE = /\?/.test(en), askK = results.some(r => r.facts.ask);
    if (askE !== askK) look.push(askE ? 'the English asks a question and the Keilan does not' : 'the Keilan asks a question and the English does not');
    const negE = /\b(not|never|no|nobody|nothing|none)\b/.test(e), negK = results.some(r => r.facts.neg);
    if (negE !== negK) look.push(negE ? 'the English says no, not or never; the Keilan does not' : 'the Keilan says no, not or never; the English does not');
    const futE = /\b(will|going to|shall)\b/.test(e), futK = verbs.some(t => t.tense === 'on'), pastK = verbs.some(t => t.tense === 'il');
    if (futE && !futK && verbs.length && !custom) look.push('the English is about the future (-on-) and the Keilan is not');
    if (/\b(yesterday|did|was|were)\b/.test(e) && !pastK && verbs.length && !custom) look.push('the English is in the past (-il-) and the Keilan is not');
    const PAST = 'went came saw heard knew gave took made ate kept told said left lost held died ran slept wrote brought found forgot drank tied'.split(' ');
    if (futK && !futE && words.some(w => PAST.includes(w))) look.push('the Keilan is about the future and the English is in the past');
    if (!pastK && !futK && verbs.length && !custom && words.some(w => PAST.includes(w))) look.push('the English is in the past (-il-) and the Keilan is not');
    if (pastK && !/\b(was|were|did|had|would|have|has|been|used)\b/.test(e) && !words.some(w => IRR[w] || /ed$/.test(w) || ['cut', 'put', 'hid', 'built', 'broke', 'began', 'felt', 'sang', 'ate', 'born', 'gone', 'forgot', 'forgotten', 'planted'].includes(w))) look.push('the Keilan is in the past and the English does not look past');
    // Who does it: "You left that knot in" against "that knot, you, kept".
    const who = {i: ['ne'], you: ['si', 'sile'], he: ['ta'], she: ['ta'], it: ['ta', 'te', 'ko'], we: ['nera', 'nasi'], they: ['tale', 'ta']};
    // English doers: the pronoun that opens each clause. Keilan doers: the first bare noun or pronoun (Subject Object Verb).
    const doers = [...e.matchAll(/(?:^|[.?!,;:…]|\b(?:and|but|then|so|when|what|why|how|where|who|before|because)\b) *(?:(?:and|but|then|so|well|oh|now|if|yes|no|only) )*(?:(?:do|did|does|are|is|was|were|will|have|has|had|can) )?(?:not )?(i|you|he|she|we|they)\b/g)].map(m => m[1]);
    const mine = new Set(doers.flatMap(x => who[x])), subs = results.flatMap(r => r.facts.subjects);
    const object = {ne: 'me', si: 'you', ta: 'him her it them', nera: 'us', nasi: 'us', sile: 'you', tale: 'them'};
    for (const x of subs) {
      const thing = !['pronoun', 'person', 'animal', 'name'].includes(x.t.kind);
      if (x.obj && thing && x.obj.kind === 'pronoun' && mine.has(x.obj.root))
        bad.push(`it says something else: the doer comes first, so "${x.t.raw}" (${clean(x.t.gloss)}) does it to "${x.obj.raw}" (${literal(x.obj)}). In the English "${doers.find(d => who[d].includes(x.obj.root))}" does it, so "${x.obj.raw}" goes first`);
      else if (doers.length && x.t.kind === 'pronoun' && !mine.has(x.t.root) && !(object[x.t.root] || '').split(' ').some(o => words.includes(o)) && !(x.t.root === 'nera' && /\bof us\b/.test(e)))
        look.push(`the Keilan is about "${x.t.raw}" (${literal(x.t)}); the English is about "${[...new Set(doers)].join('", "')}"`);
    }
    const own = {my: 'ne', your: 'si sile', our: 'nera nasi', their: 'tale ta', his: 'ta'};
    for (const o in own) if (new RegExp('\\b' + o + '\\b').test(e) && !toks.some(t => t.case === 'n' && own[o].split(' ').includes(t.root))) {
      const other = toks.find(t => t.case === 'n' && t.kind === 'pronoun');
      if (other) look.push(`the English says "${o}"; the Keilan says "${other.raw}" (${literal(other)})`);
      else notes.push(`"${o}" is left out in the Keilan (the canon does this too, when it is clear whose)`);
    }
    // Ideas on one side only.
    const hits = t => { const set = new Set(((SAME[t.root] || '') + ' ' + String(t.gloss).toLowerCase().replace(/[^a-z ]/g, ' ')).split(/\s+/).filter(Boolean).map(stem)); return set; };
    const used = new Set(), extra = [];
    for (const t of toks) { const h = hits(t); let ok = false; for (const x of stems) if (h.has(x)) { used.add(x); ok = true; } if (!ok && !['pronoun', 'particle', 'name'].includes(t.kind) && !['aa', 'ilu', 'ko', 'te'].includes(t.root)) extra.push(clean(t.gloss)); if (t.kind === 'name') used.add(stem(t.root)); }
    const missing = words.filter((w, i) => !SMALL.has(w) && !used.has(stem(w)) && words.indexOf(w) === i);
    const content = words.filter(w => !SMALL.has(w));
    if (content.length > 1 && missing.length === new Set(content).size && toks.some(t => t.kind !== 'pronoun')) look.push('nothing in the Keilan matches the words of the English; read the word-for-word line');
    return {bad, look, notes, missing, extra: [...new Set(extra)]};
  }

  // One spoken line, which may hold several sentences, with its English if there is one.
  function line(k, en) {
    const parts = k.split(/(?<=[.?!…])\s+/).filter(x => /[A-Za-z]/.test(x)).map(sentence);
    const m = en && !parts.some(p => p.unknown.length) ? meaning(parts, en) : null;
    const rank = ['RIGHT', 'LOOK', 'WRONG', "CAN'T TELL"];
    if (!m) for (const p of parts) if (p.order.length) { p.look.push(...p.order); if (p.verdict === 'RIGHT') p.verdict = 'LOOK'; }
    let v = parts.reduce((a, p) => Math.max(a, rank.indexOf(p.verdict)), 0);
    if (m && m.look.length) v = Math.max(v, 1);
    if (m && m.bad.length) v = Math.max(v, 2);
    return {keilan: k, english: en || null, verdict: rank[v], parts, meaning: m};
  }
  return {parse, parses, sentence, line, literal, clean, SAME, IRR, SMALL, stem, english};   // the English side is shared with tools/tongues/grammar.cjs
};
