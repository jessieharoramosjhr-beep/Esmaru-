/* SICK16 — sickness in the web: real diseases with their routes, seasons and weather, immunity per disease, and spread
   through the contacts people really have (household, work, carers, shared water, lice in shared clothes, rats in stores,
   the unburied dead). The old `v.sick` stays the total severity so every older system keeps working; the fictional Pale
   infection (SURV63, med71) is separate and untouched.
   Research (docs/CANARY-YEAR.md, "Sickness"):
   - gut infections peak in summer, respiratory in autumn and winter [S: Climate of the Past 2024];
   - flux (dysentery, typhoid): dirty water, flies, latrines above the supply [S: Sternberg; Anzac Cove];
   - camp fever (typhus): lice; famine, cold, crowding and war [S];
   - plague: rats and fleas, arrives by port, spreads at mild temperatures and 60-80% humidity, dry heat stops it [S];
     the islands were struck 1523-1532 and relied on isolation [S: ULPGC];
   - the drowsy sickness (modorra): ~5,000 dead on Tenerife 1494-95, cause unresolved; Humboldt blamed unburied bodies [S];
   - immunity guards one disease only; epidemic deaths fall with time since contact; disruption (hunger, enslavement,
     displacement) drives deaths as much as immunity [S: virgin soil literature].
   So the Keilan, who already lost many to the first waves, carry resistance to what was brought before (chest fever, the
   drowsy sickness), while something new by ship still hits them hard; an enslaved Keilan, crowded and underfed, is in grave
   danger; a free, fed one mostly recovers [G from S].
   Shown: coughing, holding the belly, fever sweats, lying down at home (pose layers), lines from the sick and their carers,
   causes of death on the record and the headstone; healers and clean water help; burial and cats cut the routes. */
const SICK16 = (() => {
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const season = () => Math.floor(((dayCount - 1) % 32 + 32) % 32 / 8); /* 0 spring 1 summer 2 autumn 3 winter */
  /* disease: name, death cause, days ill, base fatality, season weight [sp, su, au, wi] */
  const D = {
    flux: { name: 'the bloody flux', cause: 'the flux', days: [3, 6], cfr: .08, se: [.6, 1.6, 1, .4] },
    chest: { name: 'chest fever', cause: 'chest fever', days: [4, 8], cfr: .07, se: [.7, .3, 1.3, 1.6] },
    camp: { name: 'camp fever', cause: 'camp fever', days: [8, 14], cfr: .15, se: [.8, .6, 1, 1.4] },
    plague: { name: 'the plague', cause: 'the plague', days: [3, 6], cfr: .45, se: [1.3, .25, .9, 1.2] },
    drowsy: { name: 'the drowsy sickness', cause: 'the drowsy sickness', days: [4, 10], cfr: .3, se: [.6, .3, 1.4, 1.5] },
    wound: { name: 'wound rot', cause: 'a festering wound', days: [3, 7], cfr: .18, se: [1, 1.2, 1, .9] }
  };
  const KEYS = Object.keys(D);
  /* immunity at the start: what each people had already met [G from S] */
  function imm(e) {
    const v = e.v; if (v.imm16) return v.imm16; const o = {}; const age = v.age ?? 30;
    if (v.native63) { o.chest = .55; o.drowsy = .5; o.flux = .35; o.camp = .15; o.plague = 0; } /* survivors of the first waves and their children */
    else if (age < 3 || v.born16) { for (const k of KEYS) o[k] = 0; } /* island-born babies: nothing yet */
    else { o.chest = .45; o.flux = .3; o.camp = .25; o.plague = .05; o.drowsy = .1; }
    o.wound = 0; return (v.imm16 = o);
  }
  const STATS = { cases: {}, deaths: {}, recovered: {}, spread: 0, last: [], plagueShip: 0 };
  const state = { ship: null }; /* a ship that broke quarantine: { day, kind } */
  /* HUNGER16's stage of starving (v.starve16): famine opens the door to infection, and in the great famines fever, typhus
     and the flux killed more than hunger itself [S: O Grada, EH.net; Powderly 2019 PMC6735970] */
  const wasted = v => v.starve16 === 'dying' ? 2.5 : v.starve16 === 'starving' ? 2 : v.starve16 === 'wasting' ? 1.5 : 0;
  /* ---------- risk by route, for one person on one day ---------- */
  function water(e) { try { if (typeof WEB16 !== 'undefined' && WEB16.F.built) return WEB16.F.water[WEB16.ci(e.x, e.z)]; } catch (_) {} return .4; }
  function temp(e) { try { if (typeof WEB16 !== 'undefined' && WEB16.F.built) return WEB16.tempAt(WEB16.ci(e.x, e.z), 14); } catch (_) {} return 18; }
  function homeXZ(e) { try { const b = propById(e.v.home); if (b) return [b.cx, b.cz]; } catch (_) {} return [e.x, e.z]; }
  function crowd(e) { try { const b = propById(e.v.home); return b && b.room ? b.room.beds || 1 : 1; } catch (_) { return 1; } }
  function unburiedNear(x, z) { let n = 0; for (const p of props) if (p.tid === 'body' && !p.living63 && (p.add16 || 0) < 165 && Math.abs(p.cx - x) < 40 && Math.abs(p.cz - z) < 40) n++; return n; }
  function risk(e, k) {
    const v = e.v, se = season(), I = imm(e)[k] || 0, [hx, hz] = homeXZ(e), hungry = (v.unfed72 || 0) >= 2 || v.fed === false || !!wasted(v), captive = !!v.captive;
    const body = v.m16, cold = body && (body.core < 36 || body.wet > .6);
    let p = 0;
    if (k === 'flux') { let foul = 0; try { foul = foulAt(hx, hz) } catch (_) {} const low = water(e) < .15 ? 1.6 : 1; p = .004 * (1 + foul * 1.5) * low * (covered && covered('water', hx, hz) ? .5 : 1.4); }
    else if (k === 'chest') p = .004 * (crowd(e) > 2 ? 1.6 : 1) * (cold ? 2.2 : 1);
    else if (k === 'camp') p = (hungry || captive ? .006 : .0006) * (crowd(e) > 2 || captive ? 2 : 1) * (cold ? 1.4 : 1);
    else if (k === 'plague') { if (!state.ship || state.ship.kind !== 'plague') return 0; const t = temp(e); const ok = t > 10 && t < 26 && water(e) > .25 ? 1 : .1; p = .02 * ok * (STATS.cats ? .6 : 1); }
    else if (k === 'drowsy') { const n = unburiedNear(hx, hz); p = n ? .0035 * Math.min(4, n) : 0; if (state.ship && state.ship.kind === 'drowsy') p += .01; }
    else if (k === 'wound') p = (v.hurt16 || 0) > 0 ? .08 * (v.hurt16) : 0;
    p *= D[k].se[se] * (1 - I) * Math.max(hungry ? 1.4 : 1, wasted(v)) * (captive ? 1.6 : 1);
    return p;
  }
  /* ---------- falling ill, the course, the end ---------- */
  function infect(e, k, from) {
    const v = e.v; if (v.s16 || e.dead) return false; const d = D[k];
    v.s16 = { k, day: dayCount, len: d.days[0] + Math.floor(Math.random() * (d.days[1] - d.days[0] + 1)), sev: .2 };
    v.sick = Math.max(v.sick || 0, 2); STATS.cases[k] = (STATS.cases[k] || 0) + 1; if (from) STATS.spread++;
    if (Math.hypot(e.x - P.x, e.z - P.z) < 30) try { npcSay(e, LINES.start[k][(Math.random() * LINES.start[k].length) | 0], 3000) } catch (_) {}
    return true;
  }
  function fatality(e, k) {
    const v = e.v, age = v.age ?? 30; let f = D[k].cfr * (1 - (imm(e)[k] || 0) * .7);
    if (age < 5 || age > 60) f *= 1.8; f *= Math.max((v.unfed72 || 0) >= 2 ? 1.6 : 1, wasted(v) * 1.2); if (v.captive) f *= 1.8;
    const [hx, hz] = homeXZ(e); try { if (covered('health', hx, hz)) f *= .55; } catch (_) {}
    if (v.cared16 === dayCount || v.cared16 === dayCount - 1) f *= .7; /* someone nursed them: water, warmth, clean bedding */
    return clamp(f, 0, .9);
  }
  function course(e) {
    const v = e.v, s = v.s16; if (!s) return; const d = dayCount - s.day;
    s.sev = clamp(d < s.len * .6 ? s.sev + .25 : s.sev - .2, .1, 1); v.sick = Math.max(v.sick || 0, 1 + s.sev * 2);
    if (d < s.len) return;
    if (Math.random() < fatality(e, s.k)) { die(e, s.k); return; }
    const I = imm(e); I[s.k] = s.k === 'chest' ? Math.max(I[s.k], .6) : s.k === 'wound' ? 0 : .95; /* one disease only */
    STATS.recovered[s.k] = (STATS.recovered[s.k] || 0) + 1; v.s16 = null; v.sick = 0; v.hurt16 = 0;
    if (Math.hypot(e.x - P.x, e.z - P.z) < 30) try { npcSay(e, 'I’m through it. I’m still weak as water.', 3000) } catch (_) {}
  }
  function die(e, k) {
    const v = e.v; v.deathCause69 = D[k].cause; v.s16 = null; STATS.deaths[k] = (STATS.deaths[k] || 0) + 1; STATS.last.push({ n: v.name, k, day: dayCount }); if (STATS.last.length > 30) STATS.last.shift();
    try { socLog72('sickness', v.name + ' died of ' + D[k].name + '.') } catch (_) {}
    try { villagerDies(e) } catch (err) { console.warn('sick16', err) }
  }
  /* ---------- spread between people: household, carers, the same water, lice, rats ---------- */
  const ROUTE = { flux: { house: .12, water: .05 }, chest: { house: .2, near: .03 }, camp: { house: .15, near: .02 }, plague: { house: .3, near: .06 }, drowsy: { house: .05 }, wound: {} };
  function spread(V) {
    for (const s of V) {
      const k = s.v.s16 && s.v.s16.k; if (!k || k === 'wound') continue; const R = ROUTE[k], hs = (() => { try { return household72(s) } catch (_) { return null } })(), sev = s.v.s16.sev;
      for (const o of V) {
        if (o === s || o.v.s16 || o.dead) continue; let p = 0;
        if (R.house && hs && household72(o) === hs) p += R.house;
        if (R.near && Math.hypot(o.x - s.x, o.z - s.z) < 4) p += R.near;
        if (R.water && Math.hypot(o.x - s.x, o.z - s.z) < 24 && water(o) < .2) p += R.water;
        if (o.v.job && o.v.job.k === 'healer' && Math.hypot(o.x - s.x, o.z - s.z) < 30) p += .04; /* carers are at risk */
        if (p > 0 && Math.random() < p * sev * (1 - (imm(o)[k] || 0)) * (k === 'camp' && dpWash(o) ? .3 : 1)) infect(o, k, s);
      }
    }
  }
  function dpWash(e) { try { return typeof dpEffects107 === 'function' && dpEffects107(e).sickness < 1; } catch (_) { return false; } }
  /* ---------- the day ---------- */
  let lastDay = -1;
  function daily() {
    if (lastDay === dayCount) return; lastDay = dayCount; const V = villagers().filter(e => !e.dead && e.v);
    if (state.ship && dayCount - state.ship.day > 14) state.ship = null;
    if (state.ship && state.ship.kind === 'plague' && (season() === 1 && (typeof WEB16 === 'undefined' || WEB16.W.reg === 'calima' || Math.random() < .3))) { state.ship = null; try { crier('The summer heat has broken the plague.') } catch (_) {} }
    for (const e of V) if (e.v.s16) course(e);
    for (const e of V) { if (e.v.s16 || e.dead) continue; for (const k of KEYS) { const p = risk(e, k); if (p > 0 && Math.random() < p) { infect(e, k); break; } } }
    spread(V);
  }
  /* the old daily sickness roll now names the disease by season and route */
  const dx0 = dailyExtra;
  dailyExtra = function () {
    const r = dx0.apply(this, arguments);
    try {
      for (const e of villagers()) { if (e.dead || !e.v || !(e.v.sick > 0) || e.v.s16) continue;
        let best = 'chest', bp = -1; for (const k of ['flux', 'chest', 'camp']) { const p = D[k].se[season()] * (1 - (imm(e)[k] || 0)) * (k === 'flux' ? 1 + (water(e) < .15 ? .6 : 0) : 1); if (p > bp) { bp = p; best = k; } }
        e.v.s16 = { k: best, day: dayCount, len: D[best].days[0], sev: .3 }; STATS.cases[best] = (STATS.cases[best] || 0) + 1; }
      daily();
    } catch (err) { if (!STATS.err) { STATS.err = String(err && err.stack || err); console.warn('sick16', err); } }
    return r;
  };
  /* an injured person's wound can fester (falls, bites, fights): set by MORTAL16 and combat later */
  /* ---------- a ship that broke quarantine ---------- */
  function ship(kind) { state.ship = { day: dayCount, kind: kind || 'plague' }; STATS.plagueShip++;
    try { crier(kind === 'drowsy' ? 'A ship has come in without its days of quarantine. Its sailors sleep and sleep.' : 'A ship has landed without quarantine. There are rats in its grain, and sick men aboard.') } catch (_) {}
    const V = villagers().filter(e => !e.dead); const first = V.sort((a, b) => Math.hypot(a.x - (isl119().cx), a.z - isl119().cz) - Math.hypot(b.x - isl119().cx, b.z - isl119().cz))[0]; if (first) infect(first, kind || 'plague'); }
  /* ---------- lines ---------- */
  const LINES = {
    start: {
      flux: ['My gut’s on fire. Again.', 'I’ve been to the bushes six times since dawn.', 'It was the water. It tasted wrong.'],
      chest: ['It’s in my chest. Every breath rattles.', 'I can’t stop coughing.', 'Cold to the bone and burning at once.'],
      camp: ['They’re biting, under the shirt. And my head…', 'A rash, and this fever won’t break.'],
      plague: ['There’s a swelling under my arm.', 'Don’t come near me. Please.'],
      drowsy: ['So tired… I could sleep for a week…', 'Let me lie down. Just a moment.'],
      wound: ['The cut’s gone hot and red.', 'It stinks. The wound stinks.']
    },
    carer: ['Drink this. Small sips.', 'Keep the cloth on your brow.', 'I’ll sit with them tonight.'],
    rumour: ['It came off that ship. Mark me.', 'Keep the strangers out of the village.']
  };
  /* ---------- the body shows it (pose layers) and they keep to bed ---------- */
  const byUid = new Map(); let idxT = 0;
  function index() { const t = performance.now(); if (t - idxT < 700) return; idxT = t; byUid.clear(); for (const e of ents) if (e.v && e.v.s16 && e.v.dna && !e.dead) byUid.set(e.v.dna.uid, e.v.s16); }
  HH.on('poseBones:pose', function (A, D_, dn, o) {
    if (!dn || o && (o.fight || o.player63 || o.corpse63)) return; index(); const s = byUid.get(dn.uid); if (!s) return;
    const t = performance.now() / 1000, u = (+dn.uid || 3) % 11, sev = s.sev;
    A.T1[0] -= .1 * sev; A.H1[0] -= .12 * sev; /* bowed and heavy */
    if (s.k === 'chest' || s.k === 'plague' || s.k === 'camp') { const c = (t * .45 + u * .13) % 1, k = c < .12 ? Math.sin(c / .12 * Math.PI) : 0; A.T1[0] -= k * .35 * sev; A.H1[0] -= k * .25; const near = c > .93 || c < .15; if (near && !(HH.stand16 && HH.stand16.hold(A, D_, dn, o, 'mouth', Math.max(k, .35), .40))) { A.ra += (1.6 - A.ra) * k; A.rf += (2.2 - A.rf) * k; } }
    if (s.k === 'flux') { if (!(HH.stand16 && HH.stand16.hold(A, D_, dn, o, 'bellyL', .5 + .4 * sev, .8))) { A.la += (.55 - A.la) * .6 * sev; A.lf += (1.7 - A.lf) * .6 * sev; } A.T1[0] -= .1 * sev; }
    if (s.k === 'drowsy') { A.H1[0] -= .3 * sev + Math.max(0, Math.sin(t * .6 + u)) ** 8 * .4; A.H1[2] += Math.sin(t * .3 + u) * .1; }
  }, { id: 'lead/sick16:pose', owner: 'lead', order: 99441 });
  const cw0 = civicWant;
  civicWant = function (e, want, hr) { want = cw0.apply(this, arguments); const s = e && e.v && e.v.s16; if (s && s.sev > .45 && want !== 'fight' && want !== 'sleep') return 'home'; return want; };
  /* ---------- the player: nurse them ---------- */
  HH.on('actionsFor:filter', function (a) {
    try { if (typeof bmOn !== 'undefined' && bmOn || IN.on) return a; let best = null, bd = 2.6; for (const e of ents) { if (e.dead || !e.v || !e.v.s16) continue; const d = Math.hypot(e.x - P.x, e.z - P.z); if (d < bd) { bd = d; best = e; } }
      if (best && best.v.cared16 !== dayCount) a.push({ n: 'Nurse ' + best.v.name + ' (' + D[best.v.s16.k].name + ')', ic: '', fn: () => { best.v.cared16 = dayCount; try { if (typeof COMP16 !== 'undefined') COMP16.deed('nurse', 'You nursed ' + best.v.name + ' through the ' + D[best.v.s16.k].name + '.', { why: 'you nursed the sick', skip: best }); } catch (_) {} try { npcSay(best, 'Thank you… stay a while.', 2600) } catch (_) {} if (Math.random() < .12 * (1 - (imm({ v: P })[best.v.s16.k] || .3))) toast('sick16', 'You feel a heat behind your eyes. You may have caught it.', 3200); } });
    } catch (_) {} return a;
  }, { id: 'lead/sick16:acts', owner: 'lead', order: 99442 });
  /* save: per-person fields ride on e.v (s16, imm16); the ship rides here */
  HH.on('extSave:filter', function (d) { d.sick16 = { ship: state.ship, lastDay }; return d; }, { id: 'lead/sick16:save', owner: 'lead', order: 99443 });
  HH.on('extLoad:after', function (d) { const o = d && d.sick16; state.ship = o && o.ship || null; lastDay = o && o.lastDay != null ? o.lastDay : -1; }, { id: 'lead/sick16:load', owner: 'lead', order: 99444 });
  return { D, KEYS, imm, risk, infect, course, fatality, spread, daily, ship, STATS, state, LINES, season, unburiedNear };
})();

window.SICK16 = SICK16; /* for the debug harness and tests */
