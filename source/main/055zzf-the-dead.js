/* ROT16 — the dead stay. Every death leaves a body where it happened; it decays day by day, and it is tied straight into
   the churchyard: found, reported, fetched by the gravedigger, a grave dug, lowered, the register and the headstone.
   Why: in the conquest-era Canaries many died far from kin; the unclaimed lay where they fell. Jessie's design: you should
   walk past settlers rotting in the woods, as in RDR2, and see each stage as the days pass, and burial should be work.
   Research (docs/CANARY-YEAR.md, "The dead"):
   - forensic stages: fresh, bloat, active decay, advanced decay, dry remains/skeleton [S];
   - heat sets the pace (accumulated degree days); a hot summer body can be bones in about 9 days [S]; in sun and dry air a
     body mummifies instead [S];
   - vultures find a body within about a day, strip it fast and scatter the bones [S];
   - unburied dead were blamed for the 1494-95 epidemic on Tenerife (Humboldt) [S];
   - the Guanche buried their own: caves for some, sand graves for most [S].
   Game time [G]: one game day stands for one day of decay (not ~11 real days), so each stage lasts at least a game day in
   summer and the player can watch it change: summer coast ~7 game days to bones, winter heights most of a year.
   Shown: decay tints and swells the body on the GPU (uRot16 in the human shader), a stain on the ground, flies and their
   buzz; passers-by react and name the dead (or can't); the gravedigger digs a real grave (limited per day) before lowering.
   Unclaimed bodies (no kin, no community, no one paying) stay where they lie until someone pays or carries them.
   THE MISSION DEAD (Jessie, 22 Dec 2026: "anyone who dies in a mission and isn't picked up will be left to rot"). A body
   made while a mission is on carries mission16: no kin, parish, gravedigger or Keilan party comes for it by itself. It
   goes through every stage, the animals open it by the third day (vultures find a body within about a day [S]; the third
   day is [G]), and it ends when someone carries it, buries it or pays for it, or, below the high-water line, when the sea
   has had the bones for three days. A body that has been picked up once is an ordinary body again. */
const ROT16 = (() => {
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  /* stage thresholds in degree days (game days x mean C above 4) */
  const STAGE = [[0, 'fresh'], [14, 'bloat'], [42, 'active'], [95, 'advanced'], [165, 'remains']];
  const NAMES = { fresh: 'freshly dead', bloat: 'bloated', active: 'rotting', advanced: 'far gone', remains: 'bones and rags', leather: 'dried to leather' };
  const stageOf = p => { const a = p.add16 || 0; let s = 'fresh'; for (const [t, n] of STAGE) if (a >= t) s = n; return p.dry16 > .55 && a >= 42 ? 'leather' : s; };
  /* the look, from degree days: (green mottle, dark, dry 0..1 leather then 1..2 bone, swell -1..1) */
  const look = new Map(); /* body uid -> Float32Array(4) */
  function lookOf(p) {
    const a = p.add16 || 0, d = p.dry16 || 0, L = new Float32Array(4);
    L[0] = clamp(a / 14, 0, 1) * .35 + clamp((a - 14) / 28, 0, 1) * .65 - clamp((a - 95) / 70, 0, 1) * .6;
    L[1] = clamp((a - 30) / 50, 0, 1) * (1 - d * .6) - clamp((a - 130) / 60, 0, 1) * .5;
    L[2] = clamp((a - 70) / 80, 0, 1) * (.4 + d) + clamp((a - 165) / 60, 0, 1) * (d > .55 ? 0 : 1);
    L[3] = clamp((a - 8) / 14, 0, 1) * (1 - clamp((a - 42) / 20, 0, 1)) - clamp((a - 50) / 60, 0, 1) * .8 - d * .3;
    /* FIRE16: someone killed by fire is charred dark, the skin shrunk tight and split brown, never bloated [S: forensic texts] */
    if (p.burned16) { L[0] = 0; L[1] = Math.max(L[1], .95); L[2] = Math.max(L[2], .35); L[3] = Math.min(L[3], -.35); }
    return L;
  }
  const uidOf = p => p.bodyDNA63 && p.bodyDNA63.uid;
  /* ---------- decay, each real second, for every body on the land ---------- */
  const ghs = () => (S.dayLen || 10) * 60 / 24;
  function tempAt(x, z) { try { if (typeof WEB16 !== 'undefined' && WEB16.F.built) return WEB16.tempAt(WEB16.ci(x, z)); } catch (_) {} return 18; }
  /* how fast the air dries a body: the moist trades on the windward side rot it; the dry lee, and above all the calima,
     cure it [G from S: the trades bring moist air and cloud to the north slopes, the lee is dry; calima is hot dry air] */
  function dryAt(x, z) { try { if (typeof WEB16 !== 'undefined' && WEB16.F.built) { const i = WEB16.ci(x, z), F = WEB16.F, r = WEB16.W.reg, lee = WEB16.sideOf(i) < -.2;
    const air = r === 'calima' ? 1.4 : r === 'front' ? .1 : r === 'still' ? .5 : lee ? .85 : .45;
    return air + (1 - F.water[i]) * .3 + Math.max(0, tempAt(x, z) - 26) * .04; } } catch (_) {} return .5; }
  const STATS = { bodies: 0, stages: {}, reacts: 0, keilan: 0, dug: 0, paid: 0, reported: 0, mission: 0, sea: 0 };
  /* a mission is on: Lisuna's act, a scene that has to be finished, or whatever sets HH.mission16.on */
  const inMission = () => { try { return !!(HH.mission16 && HH.mission16.on || HH.islandNight && HH.islandNight.active || CINE69.scene && CINE69.scene.mission); } catch (_) { return false; } };
  { const old = addProp; addProp = function (id) { const p = old.apply(this, arguments);
      if (id === 'body' && p && p.mission16 === undefined && !BODY63.carry && !p.campaignStory16 && inMission()) { p.mission16 = dayCount || 1; p.claim16 = 'none'; STATS.mission++; } return p; }; }
  /* the island's clock in hours. Days the player slept through, or lived as Lisuna, still pass over the dead. */
  const clock = () => { try { return (dayCount || 0) * 24 + phaseOf(tod) * 24; } catch (_) { return 0; } };
  function passed(p, dh) { const now = clock(), gap = now - (p.at16 ?? now); p.at16 = now; return gap > dh + .5 && gap < 2400 ? gap : dh; }
  function decay(p, dh) {
    const t = tempAt(p.cx, p.cz), sun = (() => { try { return typeof sunFrac === 'function' ? sunFrac(Math.floor(p.cx), p.y + .5, Math.floor(p.cz)) : 1 } catch (_) { return 1 } })();
    let r = Math.max(0, t - 4) / 24 * dh; /* degree days */
    if (p.eaten72) r *= 2.2; /* scavengers open the body and speed it on */
    if (p.burned16) r *= .5; /* heat-fixed tissue decays slowly [G] */
    p.add16 = (p.add16 || 0) + r;
    /* strong sun, dry ground and dry wind cure the skin before the rot takes it */
    const dryRate = (dryAt(p.cx, p.cz) * (.4 + sun * .6) - .55) * .03 * dh; if ((p.add16 || 0) < 95) p.dry16 = clamp((p.dry16 || 0) + dryRate, 0, 1);
    if (!p.dayDied) p.dayDied = dayCount;
    const u = uidOf(p); if (u) look.set(u, lookOf(p));
  }
  /* ---------- claims: who will bury this person ---------- */
  function claimFor(e) {
    const v = e.v || {};
    if (v.captive) return 'none'; /* the enslaved: their owners may not bury them at all [G] */
    let kin = false; try { kin = householdOf(e).some(o => o !== e && !o.dead && (o.v.age ?? 30) >= 14); } catch (_) {}
    if (v.native63) return ents.some(o => o !== e && !o.dead && o.v && o.v.native63 && !o.v.captive) ? 'keilan' : 'none';
    return kin ? 'kin' : 'parish';
  }
  /* ---------- no more instant burials: a body that lies is not yet in the register ---------- */
  const da0 = deathAftermath;
  deathAftermath = function (e, o) {
    const r = da0.apply(this, arguments); const n = e && e.v && e.v.name; if (!n) return r;
    const p = props.find(p => p.tid === 'body' && p.victim === n); if (!p) return r;
    p.claim16 = p.claim16 || claimFor(e); p.add16 = p.add16 || 0; p.place16 = typeof dirTo === 'function' ? dirTo(p.cx, p.cz) : '';
    try {
      const g = CEM63.people.find(q => q.n === n && q.buried); if (g) { CEM63.people = CEM63.people.filter(q => q !== g); g.buried = false; CEM63.pending[n] = CEM63.pending[n] || g; CEM63.dirty = true; }
      if (town.graves) { for (let i = town.graves.length - 1; i >= 0; i--) if (town.graves[i].n === n && town.graves[i].d === dayCount) { town.lying16 = (town.lying16 || []).concat([town.graves[i]]).slice(-60); town.graves.splice(i, 1); break; } }
      if (town.burials) town.burials = town.burials.filter(x => x !== n);
    } catch (_) {}
    return r;
  };
  /* a burial puts back the churchyard entry the old code wrote at death */
  const bm0 = burialMemory63;
  burialMemory63 = function (p) { restoreGrave(p && p.victim); return bm0.apply(this, arguments); };
  const ff0 = finishFuneral68;
  finishFuneral68 = function (e, q) { const n = q && q.body && q.body.victim; const r = ff0.apply(this, arguments); if (r) { restoreGrave(n); STATS.dug++; } return r; };
  function restoreGrave(n) { if (!n || !town.lying16) return; const i = town.lying16.findIndex(g => g.n === n); if (i < 0) return; town.graves = town.graves || []; town.graves.push(Object.assign({}, town.lying16[i], { d: dayCount })); town.lying16.splice(i, 1); }
  /* ---------- the gravedigger takes only the claimed: kin, the parish when the purse can pay, or what you paid for ---------- */
  const PAUPER = 3;
  const bt0 = bodyTick;
  bodyTick = function (dt) {
    const fake = []; try {
      for (const p of props) { if (p.tid !== 'body' || !p.found || p.funeral68) continue; if (!claimed(p)) { const k = '-16' + p.id; FUNERAL68.tasks[k] = { name: p.victim }; fake.push(k); } }
      return bt0.apply(this, arguments);
    } finally { for (const k of fake) delete FUNERAL68.tasks[k]; }
  };
  function claimed(p) {
    if (p.mission16 && !p.paid16) return false; /* the mission dead wait for someone who chooses to */
    if (p.paid16 || p.claim16 === 'kin' || !p.claim16) return true;
    if (p.claim16 === 'parish') { if ((town.coin || 0) >= PAUPER && !p.parishAsked16) { town.coin -= PAUPER; p.paid16 = 'parish'; STATS.paid++; return true; } return false; }
    return false; /* keilan (their own take them), none */
  }
  /* ---------- the Keilan take their own to Himal, above the sea (055zzzzzz). They used the caves once; the Pale are in the caves now (Jessie, 25 Dec) ---------- */
  function keilanTake(p) {
    try { remember63(Object.assign({}, CEM63.pending[p.victim] || { n: p.victim, d: p.dayDied || dayCount }, { buried: true, native: true, place: 'Himal, above the sea', home: 'Carried by the Keilan to Himal, and laid under stone.' })); } catch (_) {}
    delete CEM63.pending[p.victim]; removeProp(p, false); STATS.keilan++; caveT = 0; CEM63.dirty = true;
    try { crier('The Keilan came for ' + p.victim + ' and carried them to Himal, to the stones above the sea.') } catch (_) {}
    try { socLog72('burial', 'The Keilan carried ' + p.victim + ' to Himal.') } catch (_) {}
  }
  /* a Keilan laid in a burial cave is in the register, but gets no headstone in the churchyard */
  let caveT = 0, caveN = 0;
  const sc0 = syncCemetery63;
  syncCemetery63 = function () {
    const t = performance.now(); if (t - caveT > 5000) { caveT = t; caveN = 0; for (const g of CEM63.people) if (g.cave16) caveN++; }
    if (!caveN) return sc0.apply(this, arguments);
    const C = CEM63.people.filter(g => g.cave16 && g.buried); for (const g of C) g.buried = false;
    try { return sc0.apply(this, arguments); } finally { for (const g of C) g.buried = true; }
  };
  /* ---------- the gravedigger digs before lowering; a few graves a day ---------- */
  const DIGS_PER_DAY = 4, digging = new Map();
  function soil(e) { try { if (typeof WEB16 !== 'undefined' && WEB16.F.built) { const i = WEB16.ci(e.x, e.z); return 1 + WEB16.F.alt[i] * 1.5 + (WEB16.F.water[i] < .1 ? .4 : 0); } } catch (_) {} return 1; }
  const fc0 = funeralCase68;
  funeralCase68 = function (e, dt) {
    const q = FUNERAL68.tasks[uid68(e)];
    if (q && q.phase === 'bury' && !q.dug16) {
      town.dug16 = town.dug16 && town.dug16.d === dayCount ? town.dug16 : { d: dayCount, n: 0 };
      e.dirx = e.dirz = e.wantSp = 0;
      if (town.dug16.n >= DIGS_PER_DAY) { e.v.act = 'No more graves today. ' + q.name + ' waits in the dead-house.'; q.wait16 = (q.wait16 || 0) + dt; return true; }
      const need = 6 * soil(e); q.dig16 = (q.dig16 || 0) + dt; e.v.act = q.dig16 < need * .85 ? 'Digging a grave for ' + q.name : 'Squaring the grave for ' + q.name; digging.set(e.v.dna && e.v.dna.uid, performance.now());
      if (q.dig16 >= need) { q.dug16 = 1; town.dug16.n++; digging.delete(e.v.dna && e.v.dna.uid); }
      return true;
    }
    return fc0.apply(this, arguments);
  };
  /* the dig on the rig: both hands on the spade, drive, lever and throw (until mocap arrives) */
  HH.on('poseBones:pose', function (A, D, dn, o) {
    if (!digging.size || !dn || o && (o.fight || o.player63)) return; const t0 = digging.get(dn.uid); if (!t0) return; if (performance.now() - t0 > 600) { digging.delete(dn.uid); return; }
    const t = performance.now() / 1000, c = (t * .8) % 1, drive = c < .35 ? c / .35 : 1, throw_ = c > .6 ? Math.sin((c - .6) / .4 * Math.PI) : 0;
    A.T1[0] -= .35 + .25 * drive - .3 * throw_; A.H1[0] -= .25; A.la = .9 - .5 * drive + .6 * throw_; A.ra = 1.0 - .6 * drive + .7 * throw_; A.lf = A.rf = .7 + .4 * drive; A.lz = -.25; A.rz = .1;
    A.P0[0] -= .06 * drive; A.T1[1] += .25 * throw_;
  }, { id: 'lead/rot16:dig', owner: 'lead', order: 99431 });
  /* ---------- people react as they pass, and report what they find ---------- */
  const seen = new Map(); /* person uid + body id -> day */
  const REACT = {
    know: ['That’s {n}… nobody came for them.', 'God rest you, {n}.', '{n}. I spoke to them only last week.'],
    unsure: ['Who was that? I can’t tell any more.', 'The {thing}… that might be {n}.'],
    none: ['Who is it? There’s nothing left to know them by.', 'Cover your mouth. Keep walking.'],
    kin: ['No. No, no — {n}!', '{n}… we looked everywhere for you.']
  };
  function react(e, p) {
    const k = (e.v.dna && e.v.dna.uid) + ':' + p.id; if (seen.get(k) === dayCount) return; seen.set(k, dayCount);
    const st = stageOf(p), kin = (e.v.lossName63 === p.victim) || (() => { try { return householdOf(e).some(o => o.v.name === p.victim) } catch (_) { return false } })();
    const pool = kin ? REACT.kin : st === 'fresh' || st === 'bloat' ? REACT.know : st === 'active' ? REACT.unsure : REACT.none;
    const line = pool[(Math.random() * pool.length) | 0].replace(/\{n\}/g, p.victim).replace('{thing}', ['sash', 'cloak', 'shoes', 'cross'][p.id % 4]);
    try { if (Math.hypot(e.x - P.x, e.z - P.z) < 24) npcSay(e, line, 3200); } catch (_) {}
    if (!p.found) { try { bodyFound(p) } catch (_) {} }
    if (kin && typeof remember68 === 'function') try { remember68(e, 'lostfound16', 'Found ' + p.victim + ' lying ' + (p.place16 || 'out on the land') + ', ' + NAMES[st] + '.') } catch (_) {}
    STATS.reacts++;
  }
  /* ---------- the mission dead: opened by the animals out of sight, and at the end the sea's ---------- */
  function missionDead(p) {
    const far = Math.hypot(p.cx - P.x, p.cz - P.z) > 26, days = dayCount - (p.dayDied || dayCount);
    if (!p.eaten72 && far && days >= (p.eat16 || 3)) p.eaten72 = true;
    if (stageOf(p) !== 'remains') { p.bones16 = 0; return false; }
    if (!p.bones16) p.bones16 = dayCount;
    let tidal = false; try { tidal = p.y <= SEA + 1 && TIDE1125.tidal(p.cx, p.cz); } catch (_) {}
    if (!tidal || !far || dayCount - p.bones16 < 3) return false;
    STATS.sea++; try { HH.run('dead16:sea', p); } catch (_) {} removeProp(p, false); return true;
  }
  /* ---------- the pass, once a real second ---------- */
  let acc = 0;
  function pass(dt) {
    acc += dt; if (acc < 1) return; const dh = acc / ghs(); acc = 0; let n = 0;
    for (let k = props.length - 1; k >= 0; k--) {
      const p = props[k]; if (p.tid !== 'body' || p.living63) continue; n++;
      decay(p, passed(p, dh));
      if (p.mission16 && missionDead(p)) continue;
      const st = stageOf(p); if (st !== p.stage16) { p.stage16 = st; STATS.stages[st] = (STATS.stages[st] || 0) + 1; }
      if (p.claim16 === 'keilan' && (dayCount - (p.dayDied || dayCount)) >= 1 && !p.funeral68) { keilanTake(p); continue; }
      /* passers-by within a few steps notice it (the stronger the smell, the farther) */
      const r = st === 'fresh' ? 4 : st === 'remains' || st === 'leather' ? 3 : 8;
      for (let j = 0; j < ents.length; j++) { const e = ents[j]; if (e.dead || e.type !== 'villager' || !e.v || e.hidden || e.v.sleeping) continue; if (Math.abs(e.x - p.cx) > r || Math.abs(e.z - p.cz) > r) continue; react(e, p); }
    }
    STATS.bodies = n;
  }
  HH.on('tick:filter', function (r, dt) { if (!running || typeof bmOn !== 'undefined' && bmOn || S.rot16 === false) return r; try { pass(dt || 0) } catch (err) { if (!STATS.err) { STATS.err = String(err && err.stack || err); console.warn('rot16', err) } } return r }, { id: 'lead/rot16:tick', owner: 'lead', order: 99430 });
  /* ---------- the look: the shader uniform per drawn body; zero for everyone else ---------- */
  const Z = new Float32Array(4);
  HH.on('drawHumanMesh:before', function (dn, age, ok, eff, x, y, z, yaw, anim, mvf, t, opts) {
    try { const pr = huProg(); if (!pr.u.uRot16) return; const L = opts && opts.corpse63 && dn ? look.get(dn.uid) || Z : Z; if (L === Z && !pr._rot16) return; gl.useProgram(pr.p); gl.uniform4fv(pr.u.uRot16, L); pr._rot16 = L !== Z; } catch (_) {}
  }, { id: 'lead/rot16:look', owner: 'lead', order: 99432 });
  /* a stain under the body, and flies over it while there is flesh (stateless: positions from time) */
  HH.on('drawProps:filter', function (r) {
    try {
      if (HH.bodies16 && BODY16.on) return r; /* 055zzzzzb draws the ground and the flies now */
      if (!(IB.ext && PF.L) || S.people === false) return r; const t = performance.now() / 1000; let any = false;
      for (const p of props) {
        if (p.tid !== 'body' || p.living63 || (p.cx - camEx) ** 2 + (p.cz - camEz) ** 2 > 900) continue; const a = p.add16 || 0; if (a < 6) continue; any = true;
        const s = clamp((a - 20) / 60, 0, 1), y = p.y + .015; if (s > 0) ibAdd('box', p.cx, y, p.cz, (p.rot || 0) * Math.PI / 2, 1.5, .02, .8, .1 + .05 * (1 - s), .085, .06, 1, 0, .8, 0);
        const flies = a > 8 && a < 120 && (WX.r || 0) < .3 ? (a < 70 ? 7 : 4) : 0;
        for (let f = 0; f < flies; f++) { const ph = f * 1.7 + p.id, rr = .25 + .25 * Math.sin(t * .7 + ph); ibAdd('box', p.cx + Math.cos(t * (2.1 + f * .37) + ph) * rr, p.y + .35 + .25 * Math.sin(t * 3.3 + ph * 2), p.cz + Math.sin(t * (1.8 + f * .41) + ph) * rr, 0, .025, .018, .025, .04, .04, .035, 1, 0, .5, 0); }
      }
      if (any) ibFlush(PF.L);
    } catch (_) {} return r;
  }, { id: 'lead/rot16:stain', owner: 'lead', order: 99433 });
  /* the buzz up close */
  let buzzT = 0;
  HH.on('tick:filter', function (r, dt) {
    if (!running || typeof AC === 'undefined' || !AC) return r; buzzT -= dt; if (buzzT > 0) return r; buzzT = .9 + Math.random() * .8;
    try { for (const p of props) { if (p.tid !== 'body' || p.living63) continue; const a = p.add16 || 0; if (a < 8 || a > 120) continue; const d = Math.hypot(p.cx - P.x, p.cz - P.z); if (d < 7) { noiseHit(.35 + Math.random() * .4, .018 * (1 - d / 7), 180 + Math.random() * 90, 'bandpass'); break; } } } catch (_) {}
    return r;
  }, { id: 'lead/rot16:buzz', owner: 'lead', order: 99434 });
  /* ---------- the player: tell the gravedigger, pay for a pauper's grave, look closer ---------- */
  function nearestBody() { let best = null, bd = 2.8; for (const p of props) { if (p.tid !== 'body' || p.living63) continue; const d = Math.hypot(p.cx - P.x, p.cz - P.z); if (d < bd) { bd = d; best = p; } } return best; }
  function describe(p) {
    const st = stageOf(p), days = dayCount - (p.dayDied || dayCount), who = st === 'fresh' || st === 'bloat' ? p.victim : st === 'active' ? 'Probably ' + p.victim + ', by the ' + ['sash', 'cloak', 'shoes', 'cross'][p.id % 4] : 'Someone. There is no face left to know';
    toast('rot16', who + '. ' + NAMES[st][0].toUpperCase() + NAMES[st].slice(1) + (days > 0 ? ', ' + days + ' day' + (days > 1 ? 's' : '') + ' dead.' : ', dead today.'), 4200);
  }
  HH.on('actionsFor:filter', function (a) {
    try {
      if (typeof bmOn !== 'undefined' && bmOn || IN.on || BODY63.carry) return a; const p = nearestBody(); if (!p) return a;
      a.push({ n: 'Look at the body', ic: '', fn: () => describe(p) });
      if (!p.found || !p.reported16) a.push({ n: 'Tell the gravedigger about ' + (stageOf(p) === 'remains' ? 'these remains' : p.victim), ic: '', fn: () => { p.reported16 = dayCount; STATS.reported++; if (!p.found) bodyFound(p); toast('rot16', 'The gravedigger will come for them' + (claimed(p) ? '.' : ', if someone pays for the grave.'), 3000); } });
      if ((p.claim16 === 'parish' || p.claim16 === 'none') && !p.paid16) a.push({ n: 'Pay for a grave (' + PAUPER + ' coins)', ic: '', fn: () => { if (pay(PAUPER, 'grave')) { p.paid16 = 'player'; STATS.paid++; if (!p.found) bodyFound(p); toast('rot16', 'You paid for ' + p.victim + '’s grave.', 2600); try { if (typeof deed72 === 'function') deed72('grave16', 3, 'You paid to bury ' + p.victim + '.'); } catch (_) {} } } });
    } catch (_) {} return a;
  }, { id: 'lead/rot16:acts', owner: 'lead', order: 99435 });
  /* save: 005 rebuilds every body from its place and name alone, so what these systems know about each one rides here and is
     laid back on it: how far gone, dried, eaten, whose claim, paid for, a mission's dead. Older saves have none of it and
     the bodies start again from fresh, as they did. The dig count rides on town. */
  const KEPT = ['add16', 'dry16', 'at16', 'claim16', 'paid16', 'parishAsked16', 'reported16', 'place16', 'eaten72', 'eat16', 'bones16', 'mission16', 'by16'];
  HH.on('extSave:filter', d => {
    try { const L = []; for (const p of props) if (p.tid === 'body' && !p.living63) { const o = {}; for (const k of KEPT) if (p[k] !== undefined) o[k] = typeof p[k] === 'number' ? +p[k].toFixed(3) : p[k]; L.push([p.victim, p.x, p.z, o]); } d.rot16 = L; } catch (_) {}
    return d;
  }, { id: 'lead/rot16:save', owner: 'lead', order: 180340 });
  HH.on('extLoad:filter', (r, d) => {
    try { for (const [n, x, z, o] of d && d.rot16 || []) { const p = props.find(p => p.tid === 'body' && p.victim === n && p.x === x && p.z === z); if (p) for (const k of KEPT) if (o[k] !== undefined) p[k] = o[k]; } } catch (_) {}
    return r;
  }, { id: 'lead/rot16:load', owner: 'lead', order: 180340 });
  return { STATS, stageOf, lookOf, look, decay, claimFor, claimed, keilanTake, NAMES, pass, describe, inMission };
})();

window.ROT16 = ROT16; /* for the debug harness and tests */
