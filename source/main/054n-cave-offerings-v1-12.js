/* ===================== [CAVE OFFERINGS v1.12] =====================
   The time caves take people, and they give something back.
   Carry someone into a time cave (dead, or alive and bound) and, at the mouth facing in or anywhere inside, the carry
   menu offers "Give them to the cave". You heave them into the dark; the cave's hum swells, the white light flares
   once, and they are gone: not dead where anyone will find them, not buried, simply not in this time any more.
   A little after, the cave answers. Something is left on the stone where they went in, and things go your way:
   - coin, into your purse;
   - goods from the island's own stores of things (iron, rope, tonics, hides, oil, tools, food), into your pack;
   - influence: the people of the island find themselves deferring to you (standing with one of the island's groups),
     and your name travels (renown);
   - now and then, something that does not belong to this century at all (a blade of a grey metal no smith here could
     make).
   What it costs, so the cave is a bargain and not a mint:
   - each cave takes one person a day ("it has had its due");
   - the more people you have given lately, the less each one brings (a week's memory);
   - the living bring more than the dead; it will not take a child;
   - anyone who sees it happen sees a person thrown into a hole in a hill and never come out: they are terrified of
     you, they think less of you, and if the law is on the island they report a killing. The family keeps searching.
   While you carry someone, the cave shows you nothing: no vision fires until your hands are empty.
   Saved with the game: who went in, when, and which cave has eaten today. */
const OF112 = { act: null, log: [], fed: {}, err: '' };
function ofErr112(w, e) { OF112.err = w + ': ' + (e && e.message || e); try { logErr(OF112.err, 'offer112'); } catch (_) {} }
/* the cave you are in, or at the mouth of facing in */
function ofCave112() { if (typeof TC112 === 'undefined' || !TC112.caves) return null;
  for (const c of TC112.caves) { if (c.closed) continue; const r = tcRel112(c, P.x, P.z); if (Math.abs(P.y - c.g - 1) > 2.6) continue;
    if (r.t > -2.5 && r.t < (c.len || 8) + .5 && Math.abs(r.s) < 2.2) { if (r.t < 1.5) { const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw); if (fx * c.dx + fz * c.dz < .3) continue; } return c; } }
  return null; }
function ofCaveKey112(c) { return c.id != null ? 'c' + c.id : Math.round(c.mx) + ',' + Math.round(c.mz); }
/* who is in your arms, and whether the cave will take them */
function ofWho112() { const d = BODY63.carry; if (!d || BODY63.phase) return null; const e = d.living63 ? carryEntity63() : null, age = d.living63 ? (e && e.v ? e.v.age : d.bodyAge63) : d.bodyAge63; return { d, e, living: !!d.living63, age: Number.isFinite(age) ? age : 30 }; }
function ofCan112() { const w = ofWho112(); if (!w) return null; const c = ofCave112(); if (!c) return null; return { w, c, child: w.age < 18, fed: OF112.fed[ofCaveKey112(c)] === dayCount }; }
/* the carry menu gains the cave */
if (typeof st116CarryActs === 'function') { const old = st116CarryActs; st116CarryActs = function () { const o = old.apply(this, arguments) || []; try { const q = ofCan112(); if (q) {
        const name = q.w.d.victim || 'them';
        if (q.child) o.unshift({ n: 'The cave will not take a child', ic: '', fn: () => toast('offer112', 'Not a child. The dark at the back of the cave does not stir.', 3200) });
        else if (q.fed) o.unshift({ n: 'The cave has had its due today', ic: '', fn: () => toast('offer112', 'The cave is quiet. It has had its due today.', 3200) });
        else o.unshift({ n: 'Give ' + name + ' to the cave', ic: '', fn: () => ofGive112(q.c) }); } } catch (e) { ofErr112('acts', e); } return o; }; }
/* the carry menu opens for the living too while you stand in a cave (the island's own menu is for the dead only) */
if (typeof st116Use === 'function') { const old = st116Use; st116Use = function () { try { const q = ofCan112(); if (q && q.w.living) { const o = st116CarryActs(); o.push({ n: 'Set ' + (q.w.d.victim || 'them') + ' down', ic: '', fn: () => setBodyDown63(false) }); o.name = q.w.d.victim; openPie(o); return true; } } catch (e) { ofErr112('use', e); } return old.apply(this, arguments); }; }
if (typeof st116Label === 'function') { const old = st116Label; st116Label = function () { try { const q = ofCan112(); if (q && !q.child && !q.fed) return 'Give them to the cave'; } catch (_) {} return old.apply(this, arguments); }; }
if (typeof st116PhaseLabel === 'function') { const old = st116PhaseLabel; st116PhaseLabel = function () { return BODY63.phase === 'cave112' ? 'Into the dark…' : old.apply(this, arguments); }; }
/* no vision while your arms are full */
if (typeof tcStart112 === 'function') { const old = tcStart112; tcStart112 = function () { if (BODY63.carry || OF112.act) return false; return old.apply(this, arguments); }; }
function ofGive112(c) { const w = ofWho112(); if (!w || w.age < 18 || OF112.fed[ofCaveKey112(c)] === dayCount) return false; releaseHeldInput();
  OF112.act = { c, t: 0, w, name: w.d.victim || 'someone', x: P.x, z: P.z }; Object.assign(BODY63, { phase: 'cave112', t: 0, dur: 99, target: OF112.act });   /* a target marks the phase as owned, so the carry watchdog (52) leaves it be */ try { tcHum112(1, .1); } catch (_) {} return true; }
/* the heave: both arms up and forward, the body leaving them */
HH.on('poseBones:pose', function (A, D, dn, o) { if (!o || !o.player63 || BODY63.phase !== 'cave112' || !OF112.act) return; const k = Math.min(1, OF112.act.t / .8);
  A.la = A.ra = 1.25 + .55 * Math.sin(k * Math.PI * .5); A.lf = A.rf = .5 - .4 * k; A.T1[0] = -.1 - .3 * Math.sin(k * Math.PI); }, { id: 'claudeA-offer112-pose', owner: 'claudeA', order: 9120 });
/* gone: out of the world, off the books (no grave, no case solved), into the record */
function ofTaken112(A) { const d = A.w.d, e = A.w.living ? carryEntity63() : null; BODY63.carry = null; BODY63.phase = ''; BODY63.t = 0; BODY63.target = null; document.body.classList.remove('carrying63');
  if (e) { try { e.v.gone112 = { day: dayCount, how: 'cave' }; } catch (_) {} try { removeEnt72(e); } catch (_) { e.hidden = true; } }
  try { delete CEM63.pending[d.victim]; CEM63.dirty = true; } catch (_) {}
  try { town.graves = (town.graves || []).filter(g => g.n !== d.victim); } catch (_) {}
  try { ST116.rec.gone[d.victim] = { how: 'cave', day: dayCount, byPlayer: true, murdered: true, living: A.w.living }; } catch (_) {}
  /* who saw it */
  let W = []; if (!A.inside) try { W = st116Seen(P.x, P.z, e) || []; } catch (_) { try { W = lawSeers(P.x, P.z, e) || []; } catch (_) {} }
  if (W.length) { try { npcSay(W[0], A.w.living ? 'You threw them in alive! Where did they go?' : 'What did you just throw into that cave?', 3800); } catch (_) {}
    for (const o of W) { try { bumpFeel(o, 'fear', 30, 'saw someone given to the cave'); law.rel[o.v.name] = (law.rel[o.v.name] || 0) - 5; } catch (_) {}
      try { if (typeof lawOn === 'function' && lawOn()) lawWitness(o, 'murder', P.x, P.z); } catch (_) {} } }
  OF112.log.push({ n: A.name, day: dayCount, living: A.w.living, seen: W.length, cave: ofCaveKey112(A.c) }); if (OF112.log.length > 60) OF112.log.shift();
  OF112.fed[ofCaveKey112(A.c)] = dayCount;
  try { HH.run('timecave:offering', { victim: A.name, living: A.w.living, seen: W.length }); } catch (_) {}
  setTimeout(() => { try { ofGift112(A); } catch (err) { ofErr112('gift', err); } }, 3800 + Math.random() * 1800);
}
/* what comes back */
const OF_GOODS112 = [['iron_ingot', 2, 6], ['iron_raw', 3, 8], ['coal', 4, 10], ['rope', 2, 5], ['tonic', 1, 3], ['vigor_tonic', 1, 2], ['pelt3_72', 1, 2], ['oil72', 2, 4], ['arrow', 8, 20], ['ale', 2, 4], ['bread', 3, 6], ['cooked_meat', 2, 5], ['fish72', 2, 5], ['bow', 1, 1], ['dagger', 1, 1]];
const OF_GROUPS112 = { settlers: 'the settlers', originals: 'the island’s own people', crown: 'the Crown’s men' };
function ofGift112(A) { const recent = OF112.log.filter(q => dayCount - q.day <= 7).length - 1, m = (A.w.living ? 1.6 : 1) / (1 + .6 * Math.max(0, recent)), R = Math.random, got = [];
  /* coin */
  const coin = Math.max(3, Math.round((22 + R() * 58) * m)); law.purse = (law.purse || 0) + coin; got.push(coin + ' coins');
  /* goods: two or three kinds the island knows */
  const pool = OF_GOODS112.filter(g => ITEMS[g[0]]); for (let k = 0, n = 2 + (R() < .45 * m ? 1 : 0); k < n && pool.length; k++) { const i = Math.floor(R() * pool.length), [id, a, b] = pool.splice(i, 1)[0], q = Math.max(1, Math.round((a + R() * (b - a)) * Math.min(1.5, m)));
    try { giveItem(id, q, true); got.push((q > 1 ? q + ' × ' : '') + (ITEMS[id].label || id).toLowerCase()); } catch (_) {} }
  /* something not of this century */
  let rare = ''; if (R() < .12 * m && ITEMS.dagger) { try { giveItem('dagger', 1, true); rare = ' Among it, a blade of a grey metal no smith on the island could make.'; } catch (_) {} }
  try { refreshHotbar(); } catch (_) {}
  /* influence */
  let infl = ''; try { const gs = Object.keys(OF_GROUPS112).filter(g => COLONY && COLONY.standing && g in COLONY.standing), g = gs.length ? gs.reduce((a, b) => (standing(a) <= standing(b) ? a : b)) : null;
    if (g) { const n = Math.round((3 + R() * 5) * m * 10) / 10; addStanding(g, n, 'the cave'); infl = ' Word goes round, and ' + OF_GROUPS112[g] + ' find themselves deferring to you.'; }
    const rn = Math.round((2 + R() * 3) * m * 10) / 10; if (typeof addRenown === 'function') addRenown(rn); } catch (_) {}
  try { tcHum112(1, .14); setTimeout(() => { try { tcHum112(0); } catch (_) {} }, 2600); } catch (_) {}
  const near = Math.hypot(P.x - A.x, P.z - A.z) < 30;
  toast('offer112', (near ? 'The air in the cave goes cold. Where ' + A.name + ' went in, something has been left on the stone: ' : 'Far off, the cave answers for ' + A.name + ': ') + got.join(', ') + '.' + rare + infl, 9000);
  OF112.last = { day: dayCount, coin, got, m: Math.round(m * 100) / 100 };
}
HH.on('tick:after', function (dt) { const A = OF112.act; if (!A || !running || inMenu || paused) return;
  try { dt = Math.min(.1, +dt || .016); A.t += dt; P.vx = P.vz = 0; BODY63.t = Math.min(A.t, BODY63.dur - .01);
    if (!BODY63.carry) { OF112.act = null; if (BODY63.phase === 'cave112') { BODY63.phase = ''; BODY63.target = null; } return; }
    if (BODY63.phase !== 'cave112') { BODY63.phase = 'cave112'; BODY63.target = A; }   /* the carry watchdog (52) clears phases it does not know; the heave holds its own, as the water throw does */
    if (A.t > .75 && !A.flash) { A.flash = true; try { tcOverlay112(.55); } catch (_) {} try { if (typeof bcSnd112 === 'function') bcSnd112('koFall', null, { cooldown: 0, level: .5 }); } catch (_) {} }
    if (A.flash) try { tcOverlay112(Math.max(0, .55 - (A.t - .75) * 1.4)); } catch (_) {}
    if (A.t >= 1.1) { OF112.act = null; try { tcOverlay112(0); } catch (_) {} ofTaken112(A); } } catch (e) { ofErr112('tick', e); OF112.act = null; if (BODY63.phase === 'cave112') { BODY63.phase = ''; BODY63.target = null; } } },
  { id: 'claudeA-offer112-tick', owner: 'claudeA', order: 9120 });
HH.on('extSave:filter', function (d) { try { if (d) d.claudeA112of = { log: OF112.log.slice(-60), fed: Object.assign({}, OF112.fed) }; } catch (_) {} return d; }, { id: 'claudeA-offer112-save', owner: 'claudeA', order: 9120 });
HH.on('extLoad:after', function (d) { try { const o = d && d.claudeA112of; OF112.log = o && Array.isArray(o.log) ? o.log : []; OF112.fed = o && o.fed ? o.fed : {}; OF112.act = null; } catch (_) {} }, { id: 'claudeA-offer112-load', owner: 'claudeA', order: 9120 });
try { if (window.__HH_TEST || /[?&]qa\b/.test(location.search)) window.__of112 = { st: () => ({ err: OF112.err, log: OF112.log.length, last: OF112.last || null, act: !!OF112.act }), ev: s => eval(s) }; } catch (_) {}
/* [CAVE OFFERINGS v1.12] END */
