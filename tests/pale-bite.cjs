// Run from the repository root: node tests/pale-bite.cjs
// Drives PALEBITE16 (055zzzd) in a stubbed world: Jessie's 18 Dec rules for the Pale infection. Turning is a death; about 95%
// die at the end of a course; dying infected of anything marks the rise; the player gets the canon choice; a bearer's blood
// is given to someone close, refused otherwise, or taken from a fresh body; the bowl spoils; old saves load.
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
// 9. The cure: asked of someone close, refused otherwise (once a day), taken from a fresh body, used, spoiled.
{
  const w = world(), b = w.ent(20, 'Tesu', .5, 0, { native63: true }), sick = w.ent(7, 'Asha Wren', 1, 1); w.ents.push(b, sick);
  w.person(20, { role: 'immune' }); w.d.cures.c1 = { key: 'c1', person: 20, status: 'living' };
  w.person(7, { course: { stage: 'symptoms', route: 'bite' } }); w.person(1, {});
  const acts = w.hook('actionsFor:filter');
  assert.ok(!acts([]).some(a => /Ask Tesu/.test(a.n)), 'not offered until you know they are a bearer');
  w.d.knowledge[1] = { 20: { bearer: { id: 1 } } };
  const ask = acts([]).find(a => /Ask Tesu/.test(a.n)); assert.ok(ask);
  assert.equal(ask.fn(), 'refused'); assert.equal(w.law.rel.Tesu, -5); assert.ok(w.said.some(([, id]) => id === 'bite16Refuse'));
  assert.equal(w.PALEBITE16.ask(b), 'asked', 'one answer a day');
  w.dayCount++; w.law.rel.Tesu = 60; assert.equal(w.PALEBITE16.ask(b), 'given'); assert.ok(w.said.some(([, id]) => id === 'bite16Give'));
  const give = acts([]).find(a => /Give Asha Wren/.test(a.n)); assert.ok(give, 'give it to the bitten');
  assert.equal(give.fn(), true); assert.equal(w.d.people[7].course, null); assert.equal(w.d.people[7].cleared16.how, 'blood');
  assert.equal(w.PALEBITE16.bowl, null);
  // Killed for it: a bearer's body gives blood for three hours, once.
  const body = { tid: 'body', cx: .2, cz: .2, victim: 'Tesu', bodySource63: 20 }; w.props.push(body);
  w.d.cures.c1.status = 'lost'; w.d.cures.c1.ended = 99;
  w.person(1, { course: { stage: 'incubating', route: 'bite' } });
  const take = acts([]).find(a => /Take Tesu/.test(a.n)); assert.ok(take); assert.equal(take.fn(), true);
  assert.ok(!acts([]).some(a => /Take Tesu/.test(a.n)), 'once');
  const drink = acts([]).find(a => /Drink/.test(a.n)); assert.ok(drink);
  // The bowl keeps six hours.
  w.setClock(107); w.hook('tick:after', 'bite16/scan')(2.1); assert.equal(w.PALEBITE16.bowl, null); assert.ok(w.toasts.some(t => /no good/.test(t)));
  const w2 = world(); w2.person(20, {}); w2.d.cures.c1 = { person: 20, status: 'lost', ended: 90 }; w2.person(1, { course: { stage: 'symptoms' } });
  w2.props.push({ tid: 'body', cx: 0, cz: 0, bodySource63: 20 }); assert.ok(!w2.hook('actionsFor:filter')([]).some(a => /Take/.test(a.n)), 'too late after three hours');
}
// A completed course can be followed by another real infection. Keep the
// fold event a one-time exposure even after the patient recovers.
{
  const w=world(), q=w.person(1,{dose:2,turnPending:true}), api=w.PALEBITE16;
  assert.ok(api.bite(w.P,'first'));
  api.bowl={from:9,how:'given',at:100};
  assert.ok(api.cure(w.P));assert.equal(q.dose,0);assert.ok(!q.turnPending);
  assert.ok(api.bite(w.P,'second'));assert.ok(!api.bite(w.P,'third'));
  const body={tid:'body',cx:1,cz:0,bodySource63:20,victim:'Tesu'};
  w.props.push(body);
  for(const key of ['a','b'])w.d.cures[key]={person:20,status:'lost',ended:100};
  const menu=w.hook('actionsFor:filter'), take=menu([]).find(a=>/^Take /.test(a.n));
  body.cx=5;assert.equal(take.fn(),false);
  body.cx=1;assert.ok(take.fn());assert.ok(menu([]).find(a=>/^Drink/.test(a.n)).fn());
  assert.equal(q.cleared16.from,20);assert.ok(!api.take(body));
  assert.ok(api.bite(w.P,'third'));
  api.bowl={at:90,from:12,how:'given'};assert.equal(api.cure(w.P),false);
  assert.ok(q.course);
  const a=w.ent(7,'Asha Wren',1,1);w.ents.push(a);assert.ok(api.bite(a,'Oswin'));
  api.bowl={at:100,from:12,how:'given'};assert.ok(api.cure(a));assert.ok(!api.bite(a,'Oswin'));
}
// 10. Save and load: the bowl rides along; an old save without it loads clean.
{
  const w = world(); w.PALEBITE16.bowl = { from: 20, at: 101, how: 'taken' };
  const saved = w.hook('extSave:filter')({}); assert.deepEqual({ ...saved.bite16.bowl }, { from: 20, at: 101, how: 'taken' });
  w.PALEBITE16.bowl = null; w.hook('extLoad:after')(JSON.parse(JSON.stringify(saved))); assert.equal(w.PALEBITE16.bowl.from, 20);
  w.hook('extLoad:after')({}); assert.equal(w.PALEBITE16.bowl, null);
  assert.equal(w.hook('extSave:filter')({}).bite16, undefined, 'nothing written when there is no bowl');
}
// 11. Keilan lines are registered with glosses and known suffixes.
{
  const w = world(); const ids = w.KEILAN72.phrases.map(p => p.id);
  for (const id of ['bite16Blood', 'bite16Give', 'bite16Refuse', 'bite16Home']) assert.ok(ids.includes(id));
  for (const p of w.KEILAN72.phrases) for (const x of p.words) for (const s of x.sfx) assert.ok(['li', 'n', 'sa', 'ki', 've', 'ra', 'il', 'on', 'tha', 'sen', 'ka', 'ruu', 'ne'].includes(s), s);
  assert.equal(w.PALEBITE16.err, null, 'no errors caught inside PALEBITE16');
}
console.log('PASS the Pale infection: death not a switch, 95 in 100, rising, the player choice, the fever, the blood, saves');
