// Run from the repository root: node tests/pale-bite.cjs
// Drives PALEBITE16 (055zzzd) in a stubbed world: Jessie's 18 Dec rules for the Pale infection. Turning is a death; about 95%
// die at the end of a course; dying infected of anything marks the rise; the player gets the canon choice; the one cure is
// a bearer eaten whole and alive (Jessie, 22 Dec), which closes the bite's course; old saves load.
const fs = require('node:fs'), assert = require('node:assert/strict'), vm = require('node:vm');
const code = fs.readFileSync('source/main/055zzzd-the-bite.js', 'utf8');
const OWNERS = ['claudeA', 'claudeB', 'sol', 'bea', 'codex', 'mantecas', 'claude1', 'claude2', 'lead'];
function world() {
  const calls = [], hooks = [], said = [], toasts = [], memories = [];
  const P = { x: 0, y: 20, z: 0 };
  const d = { people: {}, cures: {}, consumed: {}, knowledge: {} };
  let clock = 100, roll = .5;
  const person = (id, extra) => (d.people[id] = Object.assign({ id, alive: true, role: 'susceptible', identity: { name: 'P' + id, age: 30, native63: false }, course: null }, extra));
  const ent = (id, name, x, z, v) => ({ x, y: 20, z, v: Object.assign({ name, dna: { uid: id }, native63: false }, v || {}) });
  const ctx = {
    P, d, calls, said, toasts, memories, hooks, ents: [], props: [], dayCount: 5, running: true, inMenu: false, paused: false,
    IN: { on: false }, bmOn: false, S: { captions: true }, FAM: { partner: '' }, law: { rel: {} }, SURV63: { infection: 40, stage: 1 },
    KEILAN72: { phrases: [] }, Math, Object, String, Number, JSON, Map, Set, Array,
    performance: { now: () => 1e6 },
    HH: { on: (e, f, o) => hooks.push([e, f, o]) },
    med71: () => d, now71: () => clock, random71: () => roll, setClock: t => { clock = t; }, setRoll: r => { roll = r; },
    id71: e => e === P ? 1 : e.v.dna.uid, identity71: e => e === P ? { age: 30 } : { age: e.v.age ?? 30 },
    entity71: id => id === 1 ? P : ctx.ents.find(e => !e.dead && e.v.dna.uid === id) || null,
    record71: e => d.people[ctx.id71(e)] || person(ctx.id71(e)),
    event71: (k, o) => (calls.push(['event', k]), Object.assign({ id: calls.length, kind: k }, o)), visibleWitnesses71: () => [],
    villagerDies: e => { calls.push(['dies', e.v.name, e.v.deathCause69]); ctx.deathRecord71(e, e.v.deathCause69); e.dead = true; },
    npcSay: (e, t) => said.push([e.v.name, t]), islanderSay72: (e, id) => (said.push([e.v.name, id]), true), toast: (k, t) => toasts.push(t),
    remember68: (e, k, t) => memories.push([e === P ? 'P' : e.v.name, k, t]), tone() {}, setTimeout() {},
    villagers: () => ctx.ents.filter(e => e.v), household72: e => e.v.house || 0, uid68: e => e.v.dna.uid,
    friendOf: e => ctx.law.rel[e.v.name] || 0, fact71: (k, s, kind) => d.knowledge[k]?.[s]?.[kind] || null,
    bearers71: id => Object.values(d.cures).filter(c => c.person === Number(id) && c.status === 'living'),
    addStandings: (o, why) => calls.push(['standing', why]), scapegoat72: t => calls.push(['scapegoat', t]),
    isPalePlayer71: () => false, sick71: id => !!(d.people[id]?.alive && d.people[id].course), st114Story: () => false,
    // The functions PALEBITE16 wraps, as med71 defines them (reduced to what the wrappers rely on).
    turnPerson71(e, q) { calls.push(['turn', e === P ? 'P' : e.v.name]); if (e === P) { ctx.death63(true); return true; } q.role = 'pale'; return true; },
    deathRecord71(e, cause) { const q = d.people[ctx.id71(e)]; if (!q || !q.alive) return false; q.alive = false; q.deathCause = cause; return true; },
    absentDeath71(id, cause) { const q = d.people[id]; if (!q?.alive) return false; q.alive = false; q.deathCause = cause; return true; },
    riseRecord72(q) { q.alive = true; q.role = 'pale'; q.course = { stage: 'pale', source: 'Rose after dying as a hybrid' }; },
    courseTimes72: q => q && q.id === 1 ? { incubation: 2, symptoms: 6 } : { incubation: 24, symptoms: 72 },
    courseTick71() { for (const q of Object.values(d.people)) if (q.alive && q.course && q.course.stage === 'symptoms' && q.course.end) { const e = ctx.entity71(q.id); if (e) ctx.turnPerson71(e, q); } },
    death63: turned => calls.push(['death63', turned]),
    // med71's live feeding, reduced: the one eaten dies; if they carried the cure and the eater was ill, the eater becomes
    // the bearer (immune, course closed).
    feedLiving71(eater, victim) {
      const A = d.people[ctx.id71(eater)], B = d.people[ctx.id71(victim)]; if (!A?.alive || !B?.alive) return false;
      const lines = ctx.bearers71(B.id);
      if (lines.length && A.course) { for (const c of lines) c.status = 'transferred'; d.cures['n' + A.id] = { person: A.id, status: 'living' }; A.role = 'immune'; A.course = null; }
      B.alive = false; calls.push(['eaten', B.id]); return { id: calls.length, kind: 'feeding' };
    },
    person, ent
  };
  ctx.globalThis = ctx; ctx.window = ctx;
  vm.runInNewContext(code, ctx);
  for (const [, , o] of hooks) assert.ok(OWNERS.includes(o.owner), 'HH.on owner ' + o.owner);
  ctx.hook = (name, id) => hooks.find(([e, , o]) => e === name && (!id || o.id === id))[1];
  return ctx;
}
// 1. The end of a course, nineteen in twenty: an NPC dies of it (a real death) and the record is marked to rise.
{
  const w = world(), e = w.ent(7, 'Ana', 1, 1); w.ents.push(w.ent(8, 'Bo', 2, 1, { house: 0 }), e);
  const q = w.person(7, { course: { stage: 'symptoms', route: 'bite', end: true } });
  w.setRoll(.4); w.courseTick71();
  assert.deepEqual(w.calls.find(c => c[0] === 'dies'), ['dies', 'Ana', 'a Pale bite'], 'she dies of the bite');
  assert.ok(!w.calls.some(c => c[0] === 'turn'), 'no switch into a Pale on the spot');
  assert.equal(q.alive, false); assert.ok(q.rise72 && q.rise72.infected16 && !q.rise72.absent, 'marked to wake Pale from the body');
  assert.ok(w.said.some(([n]) => n === 'Bo'), 'the household reacts');
  assert.ok(w.memories.some(([n, k]) => n === 'Bo' && k === 'bite16-died'));
  // rise72 wakes her later; the record says why.
  w.riseRecord72(q); assert.equal(q.course.source, 'Died infected and woke Pale'); assert.equal(q.mindBase72, 2);
  assert.ok(w.calls.some(c => c[0] === 'scapegoat'), 'a settler coming back is blamed on the island');
}
// 2. One in twenty lives: clear of it, the fever case gone, a line.
{
  const w = world(), e = w.ent(7, 'Ana', 1, 1, { s16: { k: 'wound', pale16: 1, sev: .8 }, sick: 3 }); w.ents.push(e);
  const q = w.person(7, { course: { stage: 'symptoms', route: 'cough', end: true } });
  w.setRoll(.97); w.courseTick71();
  assert.equal(q.alive, true); assert.equal(q.course, null); assert.equal(q.cleared16.how, 'survived');
  assert.equal(e.v.s16, null); assert.equal(e.v.sick, 0); assert.ok(!w.calls.some(c => c[0] === 'dies'));
}
// 3. A deliberate turning outside a course (a story fixture) and a child keep med71's own behaviour.
{
  const w = world(), e = w.ent(7, 'Ana', 1, 1); w.ents.push(e); const q = w.person(7, { course: { stage: 'symptoms' } });
  assert.equal(w.turnPerson71(e, q), true); assert.equal(q.role, 'pale');
  const kid = w.ent(9, 'Kit', 1, 1, { age: 8 }); w.ents.push(kid); const k = w.person(9, { course: { stage: 'symptoms', end: true } });
  w.setRoll(.1); w.courseTick71(); assert.ok(w.calls.some(c => c[0] === 'turn' && c[1] === 'Kit'), 'a child goes to the latent course as before');
}
// 4. The player: dies of it with the canon choice, or lives; dying of anything while infected is also the choice.
{
  const w = world(); const me = w.person(1, { course: { stage: 'symptoms', route: 'bite', end: true } });
  w.setRoll(.2); w.courseTick71(); assert.deepEqual(w.calls.filter(c => c[0] === 'death63'), [['death63', true]]);
  const w2 = world(); const me2 = w2.person(1, { course: { stage: 'symptoms', route: 'bite', end: true } });
  w2.setRoll(.99); w2.courseTick71(); assert.equal(me2.course, null); assert.equal(w2.SURV63.infection, 0);
  const w3 = world(); w3.person(1, { course: { stage: 'incubating', route: 'bite' } });
  w3.death63(false); assert.deepEqual(w3.calls.filter(c => c[0] === 'death63'), [['death63', true]], 'a fall while infected is still the choice');
  const w4 = world(); w4.person(1, {}); w4.death63(false); assert.deepEqual(w4.calls.filter(c => c[0] === 'death63'), [['death63', false]]);
}
// 5. Dying of something else while infected (a carrier too) marks the rise; away from home as well.
{
  const w = world(), e = w.ent(7, 'Ana', 1, 1); w.ents.push(e); const q = w.person(7, { role: 'carrier', course: { stage: 'carrier' } });
  w.deathRecord71(e, 'violence'); assert.ok(q.rise72.infected16);
  const w2 = world(); const q2 = w2.person(3, { course: { stage: 'incubating' } }); w2.absentDeath71(3, 'the sea'); assert.equal(q2.rise72.absent, true);
  const w3 = world(), e3 = w3.ent(7, 'Ana', 1, 1); const q3 = w3.person(7, {}); w3.deathRecord71(e3, 'death'); assert.equal(q3.rise72, undefined, 'the uninfected stay dead');
}
// 6. The player's bite runs over days (the story campaign keeps its own rule).
{
  const w = world(); const me = w.person(1, { course: { stage: 'incubating', route: 'bite' } });
  assert.deepEqual({ ...w.courseTimes72(me) }, { incubation: 12, symptoms: 60 });
  w.st114Story = () => true; assert.deepEqual(w.courseTimes72(me), { incubation: 2, symptoms: 6 });
}
// 7. A scripted bite: once, a course on the bite route, never on the immune.
{
  const w = world(), e = w.ent(7, 'Asha Wren', 1, 1); w.ents.push(e);
  assert.equal(w.PALEBITE16.bite(e, 'Oswin Reed', 'the path under the fold'), true);
  assert.equal(w.d.people[7].course.route, 'bite'); assert.equal(w.d.people[7].bite16.by, 'Oswin Reed');
  assert.equal(w.PALEBITE16.bite(e, 'Oswin Reed'), false, 'once');
  const i = w.ent(8, 'Imm', 1, 1); w.ents.push(i); w.person(8, { role: 'immune' }); assert.equal(w.PALEBITE16.bite(i), false);
}
// 8. The fever shows (SICK16's wound case, held open), nursing slows it, the lines come once per stage.
{
  const w = world(), e = w.ent(7, 'Lisuna', 1, 1); w.ents.push(e, w.ent(8, 'Mira', 2, 1, { native63: true }));
  const q = w.person(7, { course: { stage: 'symptoms', route: 'bite', careUntil: 0 } });
  const scan = w.hook('tick:after', 'bite16/scan'); scan(2.1);
  assert.equal(e.v.s16.k, 'wound'); assert.equal(e.v.s16.pale16, 1); assert.equal(e.v.s16.len, 99);
  assert.ok(w.said.some(([n, t]) => n === 'Lisuna' && /goat|mother/.test(t)), 'Lisuna hides hers');
  assert.ok(w.said.some(([n, id]) => n === 'Mira' && id === 'bite16Blood'), 'an islander says it in Keilan');
  const n = w.said.length; scan(2.1); assert.equal(w.said.length, n, 'once per stage');
  e.v.cared16 = w.dayCount; scan(2.1); assert.equal(q.course.careUntil, 108, 'nursing buys eight hours');
}
// 9. The cure: a bearer, eaten whole and alive (med71's feedLiving71). It closes the bite's course; eating someone who does
// not carry the cure does not; there is no blood, no bowl, no asking. While bitten, the act leads the Y list.
{
  const w = world(), b = w.ent(20, 'Tesu', .5, 0, { native63: true }), o = w.ent(21, 'Ivo', .5, .5); w.ents.push(b, o);
  w.person(20, {}); w.d.cures.c1 = { key: 'c1', person: 20, status: 'living' }; w.person(21, {});
  const me = w.person(1, { course: { stage: 'symptoms', route: 'bite' }, dose: 2, turnPending: true });
  assert.ok(w.feedLiving71(w.P, o)); assert.ok(me.course, 'eating someone who does not carry it cures nothing');
  assert.ok(w.feedLiving71(w.P, b)); assert.equal(me.course, null); assert.equal(me.cleared16.how, 'eaten'); assert.equal(me.cleared16.from, 20);
  assert.equal(me.dose, 0); assert.ok(!me.turnPending); assert.equal(w.SURV63.infection, 0); assert.equal(w.PALEBITE16.cured, 1);
  assert.ok(w.toasts.some(t => /fever has gone/.test(t)));
  assert.equal(w.d.people[20].alive, false, 'the bearer dies of it');
  for (const k of ['ask', 'take', 'cure', 'bowl']) assert.equal(w.PALEBITE16[k], undefined, 'no blood cure: ' + k);
  // An eater who was not ill: nothing of the bite's to close.
  const w2 = world(), b2 = w2.ent(20, 'Tesu', .5, 0); w2.ents.push(b2); w2.person(20, {}); w2.d.cures.c1 = { person: 20, status: 'living' };
  const me2 = w2.person(1, {}); w2.feedLiving71(w2.P, b2); assert.equal(me2.cleared16, undefined); assert.equal(w2.PALEBITE16.cured, 0);
  // The Y list: bitten, "Consider feeding on" leads; not bitten, the list is left alone; nothing about blood.
  const w3 = world(); w3.person(1, { course: { stage: 'incubating', route: 'bite' } });
  const list = [{ n: 'Talk' }, { n: 'Trade' }, { n: 'Consider feeding on Tesu' }];
  const out = w3.hook('actionsFor:filter')(list.slice()); assert.equal(out[0].n, 'Consider feeding on Tesu');
  assert.ok(!out.some(x => /blood|Drink|Ask .* for/.test(x.n)));
  const w4 = world(); w4.person(1, {}); assert.equal(w4.hook('actionsFor:filter')(list.slice())[0].n, 'Talk');
  // Cured this way, the player carries the cure now (a bearer is immune): a new bite does not take. The fold reminder
  // stays one-shot for villagers.
  assert.equal(w.PALEBITE16.bite(w.P, 'second'), false, 'the new bearer is immune');
  const a = w.ent(7, 'Asha Wren', 1, 1); w.ents.push(a); assert.ok(w.PALEBITE16.bite(a, 'Oswin')); assert.ok(!w.PALEBITE16.bite(a, 'Oswin'));
}
// 10. Saves: nothing extra is written; an older save that carried a bowl of blood loads and the bowl is ignored.
{
  const w = world();
  assert.ok(!w.hooks.some(([e, , o]) => e === 'extSave:filter' && o.id === 'bite16/save'), 'nothing written');
  assert.ok(!w.hooks.some(([e, , o]) => e === 'extLoad:after' && o.id === 'bite16/load'), 'an old bowl is simply not read');
}
// 11. Keilan lines are registered with glosses and known suffixes.
{
  const w = world(); const ids = w.KEILAN72.phrases.map(p => p.id);
  for (const id of ['bite16Blood', 'bite16Home']) assert.ok(ids.includes(id));
  for (const id of ['bite16Give', 'bite16Refuse']) assert.ok(!ids.includes(id), 'no lines about giving blood');
  for (const p of w.KEILAN72.phrases) for (const x of p.words) for (const s of x.sfx) assert.ok(['li', 'n', 'sa', 'ki', 've', 'ra', 'il', 'on', 'tha', 'sen', 'ka', 'ruu', 'ne'].includes(s), s);
  assert.equal(w.PALEBITE16.err, null, 'no errors caught inside PALEBITE16');
}
// 12. The set bearer (Jessie, 22 Dec: "one set cure for the story and then two random ones"): Lina Fen always.
{
  const setup = () => {
    const w = world(), d = w.d; let n = 0;
    w.addBearer71 = (id, source) => { const k = 'c' + (++n); d.cures[k] = { key: k, person: Number(id), status: 'living', source }; return d.cures[k]; };
    const mk = (id, name) => { const e = w.ent(id, name, id, id, { native63: true }); w.ents.push(e); return e; };
    return { w, d, lina: mk(30, 'Lina Fen'), ivo: mk(31, 'Ivo Reed'), toma: mk(32, 'Toma Fen'), soren: mk(33, 'Soren Moss') };
  };
  const src = d => Object.values(d.cures).map(c => c.person + ':' + c.source).sort().join(' ');
  // The landfall draw picked two others: Lina is added as the third, once.
  let { w, d } = setup(); w.addBearer71(31, 'initial'); w.addBearer71(32, 'initial');
  w.PALEBITE16.setBearer(d); w.PALEBITE16.setBearer(d);
  assert.equal(d.setBearer16, 30); assert.equal(src(d), '30:story 31:initial 32:initial', 'Lina plus the two drawn, once');
  // The draw picked Lina herself: hers becomes the set one, and one more is drawn from the others, so two are random.
  ({ w, d } = setup()); w.addBearer71(30, 'initial'); w.addBearer71(31, 'initial'); w.PALEBITE16.setBearer(d);
  const c = Object.values(d.cures); assert.equal(c.length, 3); assert.equal(c.filter(x => x.source === 'initial').length, 2, 'two random');
  assert.equal(c.filter(x => x.person === 30).length, 1); assert.equal(c.find(x => x.person === 30).source, 'story');
  // Lina already dead (an older save): nobody is set, nothing breaks.
  ({ w, d } = setup()); const l = w.ents.find(e => e.v.name === 'Lina Fen'); l.dead = true; w.PALEBITE16.setBearer(d);
  assert.equal(d.setBearer16, null); assert.equal(Object.keys(d.cures).length, 0);
  // Not in the world yet: tried again later.
  ({ w, d } = setup()); w.ents.splice(w.ents.findIndex(e => e.v.name === 'Lina Fen'), 1); w.PALEBITE16.setBearer(d); assert.equal(d.setBearer16, undefined);
  assert.equal(w.PALEBITE16.err, null);
}
console.log('PASS the Pale infection: death not a switch, 95 in 100, rising, the player choice, the fever, the cure is a bearer eaten whole and alive, Lina Fen carries it in the story, saves');
