// Run from the repository root: node tests/eaten-alive.cjs
// EAT16 (055zzzzm): the Pale cure is a bearer eaten alive, and only someone tied up can be eaten (Jessie, 22 Dec: "Make it
// so that you have to tie them up and then you could eat them"). Checks: the Y list offers it only for a tied adult; the
// choice refuses anyone untied; the act runs close, bite, thrash, still, dark; feedLiving71 is called at the dark and the
// body is not left; B before they go still stops it and they live; the witnesses remember; no allocation is checked by eye.
const fs = require('node:fs'), assert = require('node:assert/strict'), vm = require('node:vm');
const hooks = {}, toasts = [], said = [], fed = [], removed = [], crimes = [], mem = [], deeds = [];
const P = { x: 0, z: 0, y: 10, eye: 1.6, yaw: 0, pitch: 0, hp: 100, vx: 0, vz: 0 };
const mk = (name, extra) => Object.assign({ type: 'villager', x: 1.2, z: 0, y: 10, hp: 30, v: { name, age: 30, dna: { uid: name.length } } }, extra);
const tiedOne = mk('Ivo Reed', { hold63: { left: 90 } }), loose = mk('Toma Fen', { x: -1, v: { name: 'Toma Fen', age: 30, captive: true, dna: { uid: 7 } } });
const witness = mk('Ana', { x: 5 });
let panelButtons = null;
const w = {
  P, ents: [P, tiedOne, loose, witness], props: [], tgtEnt: null, bmOn: false, IN: { on: false }, FAM: { age: 30 },
  held: () => ({ id: 'axe_1' }), running: true, paused: false, inMenu: false, CB: { grap: null }, PAD: { on: true }, BODYPAD16: { raw: new Array(18).fill(false) },
  document: { getElementById: () => null, createElement: () => ({ style: {}, innerHTML: '', querySelector: () => ({ style: {}, textContent: '' }) }), body: { appendChild() {}, classList: { add(c) { w.__cls = c; }, remove() { w.__cls = ''; } } }, head: { appendChild() {} }, querySelector: () => ({ style: {} }) }, matchMedia: () => ({ matches: false }), performance: { now: () => 0 }, setTimeout: f => f(),
  HH: { on: (n, f, o) => { (hooks[n] = hooks[n] || []).push([f, o]); } },
  med71: () => ({ people: { 1: { alive: true, course: { stage: 'incubating' } } } }), id71: () => 1, bearers71: () => [], identity71: e => ({ name: e.v.name }),
  feedingChoice71: (v, corpse) => 'corpse:' + !!corpse,
  panel70: (t, b, btns) => { panelButtons = btns; return true; }, closePanel() {}, htmlText67: t => t,
  feedLiving71: (eater, victim) => { fed.push(victim.v.name); victim.dead = true; victim.hp = 0; victim.hold63 = null; /* as villagerDies: the ropes go with them (pad run, 22 Dec) */ w.props.push({ tid: 'body', victim: victim.v.name, cx: victim.x, cz: victim.z }); return { id: 9 }; },
  removeProp: p => { removed.push(p.victim); w.props.splice(w.props.indexOf(p), 1); },
  witnessesAt: () => [witness], crime: (k) => crimes.push(k), remember68: (e, k) => mem.push([e.v.name, k]), bumpFeel() {},
  playerDNA: () => ({ uid: 0 }), npcSay: (e, t) => said.push(t), toast: (k, t) => toasts.push(t), CBS: { grunt() {} }, rumble() {}, burstCol() {}, bn: () => 'B',
  COMP16: { BASE: {}, deed: k => deeds.push(k) }, Math, String, Number, Object, Array
};
w.window = w;
// The recorded scream (audio/voice/eat16): a stub mix that notes what plays and what is cut off.
const fetched = [], played = [], cut = [];
w.fetch = url => { fetched.push(url); return Promise.resolve({ ok: true, arrayBuffer: () => Promise.resolve(new ArrayBuffer(8)) }); };
w.AC = { decodeAudioData: () => Promise.resolve({ duration: 1.96 }), createGain: () => ({ gain: { value: 1 }, connect() {}, disconnect() {} }),
  createBufferSource: () => ({ connect() {}, disconnect() {}, start() { played.push(this.buffer); }, stop() { cut.push(1); } }) };
w.master = {}; w.sexOf = e => e.v.sex || 'm';
vm.runInNewContext(fs.readFileSync('source/main/055zzzzm-eaten-alive.js', 'utf8') + ';this.EAT16 = EAT16;', w);
const E = w.EAT16, filter = hooks['actionsFor:filter'][0][0], tick = hooks['tick:filter'][0][0];
for (const [, o] of Object.values(hooks).flat()) assert.equal(o.owner, 'claudeA');
assert.equal(w.COMP16.BASE.eatalive, -30);
// The Y list: med71's offer (held or captive) is removed; it is offered only for the tied one.
let a = filter([{ n: 'Consider feeding on Toma Fen', fn() {} }, { n: 'Look' }]);
assert.equal(a.map(x => x.n).join('|'), 'Look|Consider feeding on Ivo Reed');
tiedOne.hold63 = null; a = filter([{ n: 'Consider feeding on Toma Fen' }]); assert.equal(a.length, 0, 'nobody tied, nothing offered'); tiedOne.hold63 = { left: 90 };
// The choice: untied is refused; the remains keep med71's own panel.
assert.equal(w.feedingChoice71(loose), false); assert.match(toasts.pop(), /tied up first/);
assert.equal(w.feedingChoice71({}, true), 'corpse:true');
assert.ok(w.feedingChoice71(tiedOne)); assert.equal(panelButtons.map(b => b[1]).join('|'), 'Go through with it|Leave them');
// B before they go still: they live, bitten and tied, and remember.
panelButtons[0][2](); assert.equal(E.ST.on, true); assert.equal(E.ST.ph, 'close');
const run = (secs, onEach) => { for (let t = 0; t < secs; t += .05) { tick(null, .05); if (onEach) onEach(); } };
run(2.5); assert.equal(E.ST.ph, 'thrash'); assert.ok(crimes.includes('assault'), 'the bite is heard');
assert.ok(Math.hypot(P.x - tiedOne.x, P.z - tiedOne.z) < .7, 'the eater closes in');
w.BODYPAD16.raw[1] = true; tick(null, .05); w.BODYPAD16.raw[1] = false;
assert.equal(E.ST.on, false); assert.equal(fed.length, 0); assert.ok(!tiedOne.dead && tiedOne.hold63 && tiedOne.hp < 30);
assert.ok(mem.some(([n, k]) => n === 'Ivo Reed' && /bitten/.test(k))); assert.equal(E.ST.stopped, 1);
// Through to the end: eaten, no body, witnesses remember, the companions judge it.
w.feedingChoice71(tiedOne); panelButtons[0][2](); const seen = new Set(); let handsFree = true, cls = true;
let chatter = 0;
run(12.5, () => { seen.add(E.ST.ph); if (E.ST.on && E.ST.t > .1) { if (w.held() !== null) handsFree = false; if (w.__cls !== 'eat16on') cls = false;
  if (E.ST.t > 3 && !chatter) { const n = said.length; w.npcSay(witness, 'Your goat was in my cabbages!'); chatter = said.length - n + 1; } } });
assert.equal(chatter, 1, 'a passer-by\'s chatter is not captioned over the act');
assert.ok(handsFree, 'both hands on them: nothing is in hand while it plays');
assert.ok(cls, 'the usual hints, quest card and minimap step aside while it plays');
assert.equal(w.held().id, 'axe_1', 'the tool is back in hand after'); assert.equal(w.__cls, '', 'and the screen is back');
for (const ph of ['close', 'bite', 'thrash', 'still', 'dark', 'after']) assert.ok(seen.has(ph), 'phase ' + ph);
assert.deepEqual(fed, ['Ivo Reed']); assert.deepEqual(removed, ['Ivo Reed'], 'eaten whole: no body left');
assert.ok(crimes.includes('murder')); assert.ok(mem.some(([n, k]) => n === 'Ana' && k === 'eat16'));
assert.deepEqual(deeds, ['eatalive']); assert.equal(E.ST.on, false); assert.equal(E.ST.eaten, 1);
assert.ok(toasts.some(t => /fever is still in you/.test(t)), 'still infected after: the honest line');
assert.equal(E.ST.end, 'They carried nothing', 'the bar ends honestly when they were no bearer');
assert.ok(said.length >= 3, 'they plead and scream'); assert.equal(E.ST.err, null);
assert.ok(fetched.includes('audio/voice/eat16/eat_m_scream_01.mp3'), 'the man\'s scream is fetched when the act starts');
// Once loaded, the man screams at the bite, and B cuts the scream off with the act.
(async () => {
  for (let i = 0; i < 5; i++) await new Promise(r => setImmediate(r));
  const man = mk('Oswin Reed', { hold63: { left: 90 } }); w.ents.push(man); P.hp = 100;
  w.feedingChoice71(man); panelButtons[0][2](); const n = played.length; run(1);
  assert.equal(E.ST.ph, 'bite'); assert.equal(played.length, n + 1, 'the recorded scream plays at the bite');
  assert.equal(E.state().scream, 'eat_m_scream_01'); assert.equal(E.state().audioErr, null);
  w.BODYPAD16.raw[1] = true; tick(null, .05); w.BODYPAD16.raw[1] = false; assert.equal(cut.length, 1, 'B cuts the scream off');
  // A Castilian woman: Jessie's woman's scream is in Keilan ("Ne remus!"), so she has the written captions only.
  const ines = mk('Inés', { hold63: { left: 90 }, v: { name: 'Inés', age: 30, sex: 'f', dna: { uid: 8 } } }); w.ents.push(ines);
  w.feedingChoice71(ines); panelButtons[0][2](); const m = played.length;
  assert.ok(!fetched.some(u => /eat_f_/.test(u)), 'no Keilan scream is fetched for a Castilian woman'); run(1);
  assert.equal(played.length, m, 'no man\'s scream from a woman, and no Keilan one from a Castilian');
  assert.ok(said.includes('¡Socorro! ¡Que alguien me ayude!'), 'she has the written scream line'); w.BODYPAD16.raw[1] = true; tick(null, .05); w.BODYPAD16.raw[1] = false;
  // A Keilan woman: hers loads as the act starts and plays at the bite; the captions follow what she says on the take;
  // the voice weakens with her and is gone once she is still.
  w.AC.decodeAudioData = () => Promise.resolve({ duration: 7.63 });
  const asha = mk('Asha Wren', { hold63: { left: 90 }, v: { name: 'Asha Wren', age: 30, sex: 'f', native63: true, dna: { uid: 9 } } }); w.ents.push(asha);
  w.feedingChoice71(asha); panelButtons[0][2]();
  assert.ok(fetched.includes('audio/voice/eat16/eat_f_scream_01.mp3'), 'her scream is fetched when the act starts');
  for (let i = 0; i < 5; i++) await new Promise(r => setImmediate(r));
  const f0 = played.length, s0 = said.length, cut0 = cut.length; run(1);
  assert.equal(played.length, f0 + 1, 'a Keilan woman screams at the bite'); assert.equal(E.state().scream, 'eat_f_scream_01');
  assert.ok(said.slice(s0).includes('AAAAAH!') && !said.slice(s0).includes('NUVETAN! NUVETAN!'), 'the caption is the take\'s, not the written line');
  // the struggle lasts as long as her 7.6 s take (stubbed here at 7.63 s), so her words and last scream are heard
  assert.ok(Math.abs(E.ST.x - (E.ST.ts + 7.63 - 5)) < .01, 'the struggle lasts as long as her take (' + E.ST.x + ')');
  run(3.2); assert.ok(said.slice(s0).includes('NE REMUS!'), '"Ne remus!" is captioned when she says it');
  run(1.6); assert.equal(E.ST.ph, 'thrash', 'still fighting the ropes at 6 s: the take is not cut off');
  assert.ok(said.slice(s0).includes('AAAHHH!'), 'her shriek is captioned');
  const mid = E.state().vol; assert.ok(mid > .25 && mid < .5, 'her voice weakens a little with the struggle (' + mid + ')');
  run(5 + E.ST.x + 1 - E.ST.t); assert.equal(E.ST.ph, 'still'); assert.equal(E.state().vol, 0); assert.equal(cut.length, cut0 + 1, 'her voice is gone once she is still');
  assert.ok(!said.slice(s0).includes('…nunuli… keilasa aiko…'), 'no written fading line over her own voice');
  w.BODYPAD16.raw[1] = true; tick(null, .05); w.BODYPAD16.raw[1] = false;
  // A Keilan man, on his turn for the long take: "Remus!" then "Temes talo, remus!", captioned as he says them.
  w.AC.decodeAudioData = () => Promise.resolve({ duration: 15.15 });
  const oren = mk('Oren Clay', { hold63: { left: 90 }, v: { name: 'Oren Clay', age: 32, native63: true, dna: { uid: 11 } } }); w.ents.push(oren);
  E.ST.screams = 1; w.feedingChoice71(oren); panelButtons[0][2]();
  assert.ok(fetched.includes('audio/voice/eat16/eat_m_scream_02.mp3'), 'the Keilan man\'s take is fetched');
  for (let i = 0; i < 5; i++) await new Promise(r => setImmediate(r));
  const s1 = said.length; run(1); assert.equal(E.state().scream, 'eat_m_scream_02');
  run(5.2); assert.ok(said.slice(s1).includes('REMUS!'), '"Remus!" is captioned');
  run(2); assert.ok(said.slice(s1).includes('TEMES TALO, REMUS!'), '"Temes talo, remus!" is captioned');
  run(5); assert.equal(E.ST.ph, 'thrash', 'he still fights at 13 s: the struggle runs to the end of his take');
  assert.ok(E.ST.x <= 12, 'never more than 12 s longer'); w.BODYPAD16.raw[1] = true; tick(null, .05); w.BODYPAD16.raw[1] = false;
  console.log('PASS tied up, then eaten alive: only the tied are offered, the act plays through, B stops it, no body is left, the recorded screams play (his; the Keilan takes for a Keilan man or woman, as long as the take, captioned as said)');
})().catch(e => { console.error(e); process.exit(1); });
