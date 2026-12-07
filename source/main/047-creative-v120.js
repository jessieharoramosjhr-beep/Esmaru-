/* ===================== [CREATIVE v120] END ===================== */
/* 119.9-2 merge: Claude A's 119.9 Datas and Tracks with Codex's 119.9 Shared Ground music. */
try { Object.assign(RELEASE83, { version: 119, point: 9, label: '119.9-2 · Datas and Shared Ground', source: 'v119.9-2-merge' }); } catch (_) {}
/* 120.0: Creative Mode rebuilt ([CREATIVE v120]). */
try { Object.assign(RELEASE83, { version: 120, point: 0, label: '120.0 · The Creator', source: 'v120.0-creator' }); } catch (_) {}
/* ===================== [CREATIVE PLAY v120.1] BEGIN (owner lead) =====================
   Jessie, 30 Nov 2026: "build a settlement, spawn Keilan people and French people and see what happens over time", played as
   asked and fixed as found. Her calls: mixing shows inside one 18-year jump; the French and Keilan people get a name made of a
   French and a Keilan word (Foyeila: foyer + keila, both "hearth"); the Dark Path works in Sandbox too.
   What this block does (all Creative-only; every wrapper passes straight through otherwise):
   - buildings placed in Creative rise at once (bottom to top, a second or two) instead of waiting as blueprints for materials;
     this also makes Town growth build what it plans (it used to leave flags nobody built)
   - a person you spawn arrives: a warm flash, they turn to you, greet you in their first tongue, and a name card shows who they are
   - neighbours learn each other's tongues by living together; courting picks partners by weighted chance, not only the single best
     match, so mixed couples happen where law and prejudice allow; settlers come young; couples have children at a real rate
   - new peoples are named from a word of each parent people's tongue; French + Keilan is Foyeila
   - jumping years ends on a report: population by people, year by year, and what happened
   - the wheel shows what each tool does, and the stick picks by direction like a real wheel
   - the Dark Path in Sandbox: rule by conquest, take houses, hold hostages, set their stage and work, fear and the law on the Originals
   Debug: window.CMX120 (also .play). Save: d.cmx120 gains conquest, darkRule, years, mixedCouples. */
const CMP = { rise: [], cards: [], glow: [], years: null };
window.CMX120.play = CMP;
function cmpErr(w, err) { try { cmxErr('play:' + w, err); } catch (_) {} }

/* ---------- 1. buildings rise at once in Creative ---------- */
function cmpRise(bp) { if (!bp || CMP.rise.some(q => q.bp === bp)) return; const order = bp.list.map((q, i) => i).filter(i => !bp.done[i]).sort((a, b) => bp.list[a][1] - bp.list[b][1]); CMP.rise.push({ bp, order, k: 0, t0: performance.now() }); }
function cmpRiseTick() {
  for (const R of CMP.rise.slice()) { const bp = R.bp; if (!bps.includes(bp)) { CMP.rise.splice(CMP.rise.indexOf(R), 1); continue; }
    const W = (BP_DEF[bp.type] && bpDims(BP_DEF[bp.type], bp.rot)) || [9, 9];
    /* nobody gets built into a wall: step the player out of the footprint first */
    if (P.x > bp.x0 - .6 && P.x < bp.x0 + W[0] + .6 && P.z > bp.z0 - .6 && P.z < bp.z0 + W[1] + .6) { P.z = bp.z0 + W[1] + 2.2; P.x = clamp(P.x, bp.x0, bp.x0 + W[0]); P.y = groundY(Math.floor(P.x), Math.floor(P.z)) + 1.1; P.vx = P.vz = 0; }
    let n = 0; const per = Math.max(30, Math.ceil(R.order.length / 40));
    while (R.k < R.order.length && n < per) { const i = R.order[R.k++]; if (bp.done[i]) continue; const [x, y, z, b] = bp.list[i];
      if (b === AIR) { const c0 = get(x, y, z); if (c0 && c0 !== WATER) setBlock(x, y, z, AIR); bp.done[i] = 1; continue; }
      const cur = get(x, y, z); if (cur && cur !== WATER && cur !== b && !(NATURAL.has(cur) && cur !== STONE)) { bp.done[i] = 1; continue; } /* someone's wall is in the way: leave it */
      setBlock(x, y, z, b); bp.done[i] = 1; n++; }
    bpVer++; if (n && Math.random() < .35) { try { burstCol(bp.x0 + Math.random() * W[0], bp.base + 1 + Math.random() * 3, bp.z0 + Math.random() * W[1], [.75, .6, .4], 4, 2.5); } catch (_) {} }
    if (R.k >= R.order.length) { CMP.rise.splice(CMP.rise.indexOf(R), 1); for (let i = 0; i < bp.done.length; i++) bp.done[i] = 1; const label = (BP_DEF[bp.type] || {}).label || 'The building';
      try { bpFinish(bp); } catch (err) { cmpErr('finish', err); } try { assignHomes(); assignJobs(); } catch (_) {} if (!CMP.quietRise) toast('bp', label + ' stands.', 2400); } }
}
{ const old = placeBP; placeBP = function (type, rot, cx, cz, opts) { const n = bps.length; const r = old.apply(this, arguments); try { if (r && isCreative() && running && bps.length > n) cmpRise(bps[bps.length - 1]); } catch (err) { cmpErr('placeBP', err); } return r; }; }

/* the Build Book's words fit Creative: nothing to carry, it rises once placed */
{ const old = bbGo113; bbGo113 = function () { const r = old.apply(this, arguments); try { if (isCreative() && gp.on && gp.kind === 'bp') toast('gp', 'Aim at the ground. Rotate, then Place. In Creative it rises at once.', 2600); } catch (_) {} return r; }; }
{ const old = gpPlace; gpPlace = function () { const n = bps.length, key = gp.key, kind = gp.kind; const r = old.apply(this, arguments); try { if (isCreative() && kind === 'bp' && bps.length > n) toast('bp', ((BP_DEF[key] || {}).label || 'The building') + ' is going up.', 2400); } catch (_) {} return r; }; }
/* spawners catch up on the hours a skip passed over (they used to add one person per skip, whatever its length) */
cmxSpawnerTick = function () {
  const hk = dayCount * 24 + Math.floor(gameHour()); for (const p of props) { if (p.tid !== 'cmx_spawner') continue; const S = cmxSp(p); if (S.on && S.last < 0 && cmxSpAlive(S) < S.cap) { const e = cmxSpawn(S, p.cx, p.cz, { spawner: String(p.id), r: 4 }); if (e && e.v && e.v.dna) S.made.push(e.v.dna.uid); S.last = hk; } } /* a new spawner shows its first person straight away */
  if (hk === CMX.hourKey) return; const steps = CMX.hourKey < 0 ? 1 : Math.max(1, Math.min(48, hk - CMX.hourKey)); CMX.hourKey = hk;
  const was = CMP.bulk; if (steps > 1) CMP.bulk = true;
  try { for (const p of props) { if (p.tid !== 'cmx_spawner') continue; const S = cmxSp(p); if (!S.on) continue;
      for (let s = steps - 1; s >= 0; s--) { const h = hk - s; if (cmxSpAlive(S) >= S.cap) break; if (S.last >= 0 && h - S.last < S.every) continue; const e = cmxSpawn(S, p.cx, p.cz, { spawner: String(p.id), r: 4 }); if (e && e.v && e.v.dna) S.made.push(e.v.dna.uid); S.last = h; } } }
  finally { CMP.bulk = was; }
};

/* ---------- 2. a person arrives ---------- */
const CMP_HELLO = {
  keilan: ['Keila aulin aaruu.', 'Your hearth is lit, as it always is.'], castilian: ['Dios os guarde.', 'God keep you.'], french: ['Dieu vous gard.', 'God keep you.'],
  english: ['God give you good day.', ''], saro: ['Ndoli baa?', 'Are you at peace?'], talo: ['Àlóbe?', 'You came through the day?'], hiromb: ['Malon do?', 'Is the water calm?'],
  bigbaka: ['Gbaka, ndoli.', 'Shipmate, peace.'], foyeila: ['Foyer aulin.', 'The hearth is lit.'], nasi: ['Nasi van.', 'We share bread.'] };
function cmpHello(e) { const T = e.v.cmxT, raised = cmxRaisedOf(e); const k = raised === 'nasi' ? 'nasi' : T ? T.first : 'castilian'; const H = CMP_HELLO[k] || CMP_HELLO.castilian; return H[1] ? H[0] + ' (' + H[1] + ')' : H[0]; }
function cmpArrive(e) {
  if (!e || !e.v) return; try { e.yaw = Math.atan2(-(P.x - e.x), -(P.z - e.z)); e.vx = e.vz = 0; } catch (_) {}
  try { burstCol(e.x, e.y + .2, e.z, [1, .85, .5], 22, 3.2); burstCol(e.x, e.y + 1.2, e.z, [1, .95, .8], 10, 1.6); } catch (_) {}
  CMP.glow.push({ x: e.x, y: e.y + 1, z: e.z, t0: performance.now() });
  const raised = (CMX_G[cmxRaisedOf(e)] || {}).n || '', cls = e.v.cmx ? (CMX_CLASS[e.v.cmx.cls] || {}).n || '' : '';
  const el = document.createElement('div'); el.className = 'cmpCard'; el.innerHTML = '<b>' + cmxH(e.v.name) + '</b><span>' + cmxH(Math.floor(e.v.age ?? 20) + ' · ' + (sexOf(e) === 'f' ? 'woman' : 'man') + ' · raised ' + raised) + '</span><span>' + cmxH(cmxAncText(cmxAncOf(e))) + '</span>' + (cls ? '<span>' + cmxH(cls) + '</span>' : '');
  document.body.appendChild(el); CMP.cards.push({ e, el, t0: performance.now(), dur: 5.2 });
  setTimeout(() => { try { if (!e.dead) npcSay(e, cmpHello(e), 4200); } catch (_) {} }, 650);
}
/* line up a sample of the town in front of you, every people and age, each with a card: who lives here, at a glance */
function cmpLineup(n) {
  n = n || 12; let V = villagers().filter(e => !e.dead && e.v && !e.v.sleeping); const wid = wardIdAt(P.x, P.z); if (wid) { const W = V.filter(e => { const h = homeOf(e); return wardIdAt(h[0], h[1]) === wid || wardIdAt(e.x, e.z) === wid; }); if (W.length >= 3) V = W; } if (!V.length) return; /* in a ward: its own people */ const by = {}; for (const e of V) (by[cmxRaisedOf(e)] ||= []).push(e);
  const groups = Object.entries(by).sort((a, b) => b[1].length - a[1].length), pick = [];
  for (let round = 0; pick.length < n && round < 4; round++) for (const [, L] of groups) { if (pick.length >= n) break; const want = round % 2 ? (q => (q.v.age ?? 30) < 16) : (q => (q.v.age ?? 30) >= 16); const e = L.filter(q => !pick.includes(q)).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z)).find(want) || L.find(q => !pick.includes(q)); if (e) pick.push(e); }
  const f = lookDir(), L0 = Math.hypot(f[0], f[2]) || 1, fx = f[0] / L0, fz = f[2] / L0, base = Math.atan2(fz, fx), now = performance.now();
  for (const C of CMP.cards) C.el.remove(); CMP.cards.length = 0;
  const half = Math.ceil(pick.length / 2), sx = -fz, sz = fx; /* two rows across your view: the front row at 5 m, the back row at 7 m between them */
  pick.forEach((e, i) => { const row = i < half ? 0 : 1, j = row ? i - half : i, cnt = row ? pick.length - half : half, off = (j - (cnt - 1) / 2) * 1.35 + (row ? .67 : 0), r = row ? 7.2 : 5; const x = P.x + fx * r + sx * off, z = P.z + fz * r + sz * off; e.cmxRow = row;
    e.x = x; e.z = z; e.y = groundY(Math.floor(x), Math.floor(z)) + 1; e.vx = e.vz = 0; e.v.path = null; e.cmxPose = { until: now + 40000 };
    try { burstCol(e.x, e.y + .2, e.z, [1, .85, .5], 10, 2.4); } catch (_) {}
    const v = e.v, T = v.cmxT, tg = T ? Object.entries(T.know).filter(([, q]) => q >= 50).sort((a, b) => (b[0] === T.first) - (a[0] === T.first) || b[1] - a[1]).map(([t]) => CMX_TONGUE[t] || t).slice(0, 3).join(', ') : '';
    const el = document.createElement('div'); el.className = 'cmpCard'; el.innerHTML = '<b style="font-size:.7rem">' + cmxH(v.name.split(' ')[0]) + ', ' + Math.floor(v.age ?? 0) + '</b><span>' + cmxH((CMX_G[cmxRaisedOf(e)] || {}).n || '') + '</span>' + (Object.keys(cmxAncOf(e)).length > 1 ? '<span>' + cmxH(cmxAncText(cmxAncOf(e))) + '</span>' : '') + (tg ? '<span>' + cmxH(tg) + '</span>' : '');
    el.style.maxWidth = '6.6rem'; el.style.fontSize = '.56rem'; el.style.padding = '.15rem .3rem'; el.style.lineHeight = '1.15'; document.body.appendChild(el); CMP.cards.push({ e, el, t0: now, dur: 40 }); });
  cmxLog('census', 'You call a few of the town together: ' + pick.map(e => e.v.name.split(' ')[0]).join(', ') + '.');
}
try { villagerAI = (old => function (e, dt) { try { if (e.cmxPose) { if (performance.now() < e.cmxPose.until && isCreative()) { e.vx = e.vz = 0; e.yaw = Math.atan2(-(P.x - e.x), -(P.z - e.z)); e.v.act = 'Standing for the census'; return; } e.cmxPose = null; } } catch (_) {} return old.apply(this, arguments); })(villagerAI); } catch (err) { cmpErr('poseai', err); }
function cmpCardTick() {
  const now = performance.now();
  for (const C of CMP.cards.slice()) { const age = (now - C.t0) / 1000, dur = C.dur || 5.2; if (age > dur || C.e.dead || !ents.includes(C.e)) { C.el.remove(); CMP.cards.splice(CMP.cards.indexOf(C), 1); continue; }
    let s = null; try { s = toScreen(C.e.x, C.e.y + (C.dur > 6 ? (C.e.cmxRow ? 3.3 : 2.25) : 2.35), C.e.z); } catch (_) {} if (!s || inMenu) { C.el.style.opacity = 0; continue; }
    C.el.style.opacity = String(Math.min(1, age * 3, (dur - age) * 2)); C.el.style.transform = 'translate(' + Math.round(s[0]) + 'px,' + Math.round(Math.max(s[1], (C.el.offsetHeight || 40) + 4)) + 'px) translate(-50%,-100%)'; } /* never off the top of the screen */
  /* lineup cards never cover each other: each one that overlaps a card already placed moves up above it */
  const L = CMP.cards.filter(C => C.dur > 6 && C.el.style.opacity !== '0'); if (L.length > 1) { const R = []; L.sort((a, b) => (a.e.cmxRow || 0) - (b.e.cmxRow || 0));
    for (const C of L) { const m = /translate\((-?\d+)px,(-?\d+)px\)/.exec(C.el.style.transform); if (!m) continue; const w = C.el.offsetWidth, h = C.el.offsetHeight; let x = +m[1] - w / 2, y = +m[2] - h;
      for (let k = 0; k < 12; k++) { const hit = R.find(r => x < r.x + r.w + 2 && x + w + 2 > r.x && y < r.y + r.h + 2 && y + h + 2 > r.y); if (!hit) break; y = hit.y - h - 3; }
      R.push({ x, y, w, h }); C.el.style.transform = 'translate(' + Math.round(x + w / 2) + 'px,' + Math.round(y + h) + 'px) translate(-50%,-100%)'; } }
  CMP.glow = CMP.glow.filter(g => now - g.t0 < 1400);
}
HH.on('light116:lights', function (list) { try { if (CMP.glow.length && Array.isArray(list)) { const now = performance.now(); for (const g of CMP.glow) { const k = 1 - (now - g.t0) / 1400; list.unshift({ x: g.x, y: g.y, z: g.z, r: 7, c: [1, .78, .45], i: 5 * k, ph: 0 }); } } } catch (_) {} return list; }, { id: 'light116@creative1201arrive', owner: 'lead', order: 120100 });
{ const st = document.createElement('style'); st.textContent = '.cmpCard{position:fixed;left:0;top:0;z-index:40;pointer-events:none;background:#1d1712e6;border:1px solid #c9a24f;border-radius:10px;padding:.35rem .6rem;color:#f3e6c8;font:.72rem Georgia,serif;text-align:center;max-width:16rem;box-shadow:0 4px 18px #0008;opacity:0}.cmpCard b{display:block;font-size:.9rem;color:#fff3d6}.cmpCard span{display:block;opacity:.88;line-height:1.35}body:has(#screen:not(.hidden)) .cmpCard,body:has(#cmxWheel) .cmpCard,body:has(#cmpJump) .cmpCard{display:none!important}#screen .cmx120 .cmxb.on{background:#8a3a2a!important;color:#fff!important;border-color:#e0a070!important;box-shadow:inset 0 0 0 1px #e0a07088!important}'; document.head.appendChild(st); }
/* spawned one at a time, near you: they arrive. Ships, jumps and growth make people quietly. In third person the spawn point clears your own body */
{ const old = cmxSpawn; cmxSpawn = function () { const e = old.apply(this, arguments); try { if (e && e.v && !CMP.bulk && running && Math.hypot(e.x - P.x, e.z - P.z) < 30) cmpArrive(e); } catch (err) { cmpErr('arrive', err); } return e; }; }
{ const old = cmxAim; cmxAim = function (d) { let tp = false; try { tp = thirdPerson63(); } catch (_) {} return old.call(this, Math.max(d || 3, tp ? 5.2 : 3.2)); }; }
{ const old = cmxShip; cmxShip = function () { CMP.bulk = true; try { return old.apply(this, arguments); } finally { CMP.bulk = false; } }; }
{ const old = cmxGrowStep; cmxGrowStep = function () { CMP.bulk = true; CMP.quietRise = true; try { return old.apply(this, arguments); } finally { CMP.bulk = false; setTimeout(() => { CMP.quietRise = false; }, 3000); } }; }

/* ---------- 3. living together: tongues, courting, children ---------- */
cmxMixDefault = (old => function () { return Object.assign(old.apply(this, arguments), { age: [18, 34] }); })(cmxMixDefault); /* settlers came young */
function cmpT(e) { if (!e.v.cmxT) { const r = cmxRaisedOf(e), t = (CMX_G[r] || CMX_G.castilian).tongue; e.v.cmxT = { first: t, know: { [t]: 100 } }; } return e.v.cmxT; }
/* every day each person picks up the tongues spoken around their home: children fast, adults slowly, partners teach each other */
function cmpContactDaily() {
  const V = villagers().filter(e => !e.dead && e.v); for (const e of V) cmpT(e);
  const grid = new Map(), key = (x, z) => Math.floor(x / 18) + ':' + Math.floor(z / 18); for (const o of V) { const k = key(o.x, o.z); (grid.get(k) || grid.set(k, []).get(k)).push(o); } /* neighbours by 18 m cells, so a big town stays cheap */
  for (const e of V) { const T = e.v.cmxT, age = e.v.age ?? 30, [hx, hz] = homeOf(e), L = cmxLawAt(hx, hz); const near = {}; let n = 0; const gx = Math.floor(e.x / 18), gz = Math.floor(e.z / 18);
    for (let ix = -1; ix <= 1; ix++) for (let iz = -1; iz <= 1; iz++) for (const o of grid.get((gx + ix) + ':' + (gz + iz)) || []) { if (o === e || Math.hypot(o.x - e.x, o.z - e.z) > 18) continue; const t = o.v.cmxT.first; near[t] = (near[t] || 0) + 1; n++; }
    const rate = age < 7 ? 6 : age < 14 ? 4 : age < 25 ? 1.5 : .9, holy = Object.values(CMX.faiths || {}).some(f => f.beliefs.includes('tongues') && e.v.cmx && e.v.cmx.faith === f.id) ? 1.5 : 1;
    for (const [t, k] of Object.entries(near)) { if (t === T.first || L.tongue[t] === 'banned' && !holy) continue; T.know[t] = Math.min(100, (T.know[t] || 0) + rate * holy * (.35 + k / Math.max(1, n))); }
    const pt = cmxPartnerOf(e); if (pt && pt.v.cmxT) { const t = pt.v.cmxT.first; if (t !== T.first) T.know[t] = Math.min(100, (T.know[t] || 0) + 2); } }
}
{ const old = cmxLawDaily; cmxLawDaily = function () { const r = old.apply(this, arguments); try { cmpContactDaily(); } catch (err) { cmpErr('contact', err); } return r; }; }
/* the odds a pair court: closeness, a shared tongue, law, casta, prejudice, class. People without a shared tongue still court, less, and learn */
cmxPairOdds = function (a, b) {
  const ga = cmxMain(a), gb = cmxMain(b), mixed = ga !== gb; let w = 1;
  const [ha, hb] = [homeOf(a), homeOf(b)], d = Math.hypot(ha[0] - hb[0], ha[1] - hb[1]); w *= d < 14 ? 1.6 : d < 30 ? 1 : d < 60 ? .45 : .1;
  try { if (wardIdAt(ha[0], ha[1]) && wardIdAt(ha[0], ha[1]) === wardIdAt(hb[0], hb[1])) w *= 1.3; } catch (_) {}
  try { if (a.v.job && b.v.job && a.v.job.k === b.v.job.k) w *= 1.3; } catch (_) {}
  w *= .5 + cmxTalk(a, b) * .6;
  if (mixed) { w *= .7; const L = cmxLawAt(ha[0], ha[1]); w *= L.wed === 'banned' ? 0 : L.wed === 'rewarded' ? 1.8 : 1;
    const settler = x => ['castilian', 'french', 'english'].includes(cmxMain(x)), nobleA = (a.v.cmx && a.v.cmx.cls === 'noble') || (b.v.cmx && b.v.cmx.cls === 'noble');
    if (settler(a) !== settler(b)) w *= L.casta === 'abolished' ? .9 : .7; if (nobleA) w *= .4;
    if ((ga === 'keilan' && settler(b)) || (gb === 'keilan' && settler(a))) w *= .8; }
  return w * Math.max(.25, 1 - Math.abs(cmxRank(a) - cmxRank(b)) * .22);
};
cmxCourtDaily = function () {
  const V = villagers().filter(e => !e.dead && e.v && (e.v.age ?? 30) >= 17 && (e.v.age ?? 30) <= 55 && !e.hidden);
  const single = V.filter(e => !cmxPartnerOf(e) && !e.v.spouse);
  const settled = e => !(e.v.castId112 && campaignOn70()) && dayCount - ((e.v.cmx && e.v.cmx.made) ?? (CMX.startDay ?? 1)) >= 4;
  for (const a of single) { if (cmxPartnerOf(a) || !settled(a) || Math.random() > .06) continue;
    const pool = []; let tot = 0;
    for (const b of single) { if (b === a || cmxPartnerOf(b) || !settled(b) || (sexOf(b) === sexOf(a) && Math.random() > .12)) continue; const w = cmxPairOdds(a, b); if (w < .05) continue; pool.push([b, w]); tot += w; }
    if (!pool.length) continue; let r = Math.random() * tot, best = pool[0][0]; for (const [b, w] of pool) { if ((r -= w) <= 0) { best = b; break; } }
    const held = cmxHeld(a) !== cmxHeld(best);
    if (held) { const h = cmxHeld(a) ? best : a, q = h === a ? best : a; let slavery = true; try { const C = CITY112.eng; slavery = !C || C.laws().slavery !== 'abolished'; } catch (_) {} const L = cmxLawAt(homeOf(q)[0], homeOf(q)[1]);
      if (!slavery || L.free || (CMX.sw && CMX.sw.coercion === false) || sexOf(h) === sexOf(q) || cmxLaw().slavery === 'abolished') continue;
      q.v.cmxHeldBy = h.v.dna.uid; h.v.cmxHolds = q.v.dna.uid; cmxLog('coercion', h.v.name + ' holds ' + q.v.name + '. What happens in that house is not courting, and nobody will call it anything.'); continue; }
    a.v.cmxPartner = best.v.dna.uid; best.v.cmxPartner = a.v.dna.uid; try { a.v.partner66 = uid68(best); best.v.partner66 = uid68(a); } catch (_) {}
    CMX.couples++; const mixed = cmxMain(a) !== cmxMain(best); if (mixed) CMX.mixedCouples = (CMX.mixedCouples || 0) + 1;
    const talk = cmxTalk(a, best);
    cmxLog(mixed ? 'mixcouple' : 'couple', mixed ? a.v.name + ' (' + (CMX_G[cmxMain(a)] || { n: '?' }).n + ') and ' + best.v.name + ' (' + (CMX_G[cmxMain(best)] || { n: '?' }).n + ') are courting' + (talk < .3 ? ', with more hands than words between them' : '') + ', and the town has opinions.' : a.v.name + ' and ' + best.v.name + ' are courting.'); }
  /* children: about one every two and a half years for a woman in a couple, from 17 to 43 */
  const yr = typeof yearsPerDay === 'number' ? yearsPerDay : .125;
  for (const f of V) { if (sexOf(f) !== 'f' || (f.v.age ?? 30) > 43 || f.v.pendingBirth64) continue; const m = cmxPartnerOf(f);
    if (m && sexOf(m) === 'm' && !m.dead) { if (Math.random() < yr * .4) { const k = cmxChild(f, m, { quiet: true }); if (k && cmxRaisedOf(f) !== cmxRaisedOf(m)) CMX.mixedBorn = (CMX.mixedBorn || 0) + 1; } continue; }
    if (f.v.cmxHeldBy) { const h = villagers().find(q => q.v.dna && q.v.dna.uid === f.v.cmxHeldBy && !q.dead); if (h && sexOf(h) === 'm' && cmxHeld(f) && Math.random() < yr * .5) cmxChild(f, h, { quiet: true, coerced: true }); } }
};

/* ---------- 4. new peoples, named from a word of each tongue ---------- */
CMX_G.foyeila = { n: 'Foyeila', kind: 'community', cu: 'keistila', tongue: 'foyeila', lean: -10, of: ['french', 'keilan'] };
CMX_TONGUE.foyeila = 'Foyeila'; CMX_ORDER.push('foyeila'); CMX_COL.foyeila = '#7fc0a0';
CMX_KNOWN_COMM.push([['keilan', 'french'], 'foyeila']);
const CMP_WORD = { keilan: 'keila', castilian: 'hogar', french: 'foyer', english: 'hearth', ndasaro: 'ndumo', talowe: 'lòkpe', hirombe: 'kalëm', bigbaka: 'gbaka', keistila: 'keistila', nasi: 'nasi', ladino: 'abla', meiskeila: 'meiskeila', foyeila: 'foyeila' };
/* the head of one word (up to its first consonant after a vowel) and the tail of the other (from its first vowel): foyer + keila = foy + eila */
function cmpBlend(a, b) { const V = /[aeiouyàáèéìíòóùúëï]/i; const wa = CMP_WORD[a] || (CMX_G[a] ? CMX_G[a].n.toLowerCase() : a), wb = CMP_WORD[b] || (CMX_G[b] ? CMX_G[b].n.toLowerCase() : b);
  let i = wa.search(V); if (i < 0) i = 0; while (i < wa.length && V.test(wa[i])) i++; const head = wa.slice(0, Math.min(wa.length, i + 1)); const j = wb.search(V); let tail = j < 0 ? wb : wb.slice(j);
  if (V.test(head[head.length - 1]) && V.test(tail[0])) tail = tail.slice(1); const w = (head + tail).replace(/(.)\1\1/g, '$1$1'); return w[0].toUpperCase() + w.slice(1); }
cmxCommName = function (a, b) { const ka = CMX_G[a] && CMX_G[a].kind === 'founding' ? 0 : 1, kb = CMX_G[b] && CMX_G[b].kind === 'founding' ? 0 : 1; return cmpBlend(ka <= kb ? a : b, ka <= kb ? b : a); };
/* children of two peoples who share a known name are raised in it once that people exists (or always, for the island's old blends) */
{ const old = cmxRaisedAuto; cmxRaisedAuto = function (t) { const r = old.apply(this, arguments); try { const s = new Set([t.p[0], t.p[1]].filter(Boolean)); if (s.size === 2 && s.has('french') && s.has('keilan') && Object.values(CMX.comm || {}).some(q => q.known === 'foyeila')) return 'foyeila'; } catch (_) {} return r; }; }

/* ---------- 5. jumping years ends on a report ---------- */
function cmpCount() { const V = villagers().filter(e => !e.dead && e.v), by = {}; for (const e of V) { const k = cmxRaisedOf(e); by[k] = (by[k] || 0) + 1; } return { n: V.length, by, mixed: V.filter(e => e.v.cmx && Object.keys(e.v.cmx.anc || {}).filter(k => e.v.cmx.anc[k] >= .1).length > 1).length, two: V.filter(e => e.v.cmxT && Object.values(e.v.cmxT.know).filter(v => v >= 50).length > 1).length }; }
/* jumping years: one year per step, so a long jump shows its progress instead of freezing the phone. The body you are in ages
   with everyone; if it dies of old age you come out of the jump as the blue light and must take a new body (Jessie, 30 Nov).
   Rates for an early colonial town: about one child every two and a half years for a married woman, one baby in five lost in
   the first year, adults dying a little each year and more with age: a town grows by a percent or two a year, not five */
function cmpDeathP(a) { return a < 1 ? .18 : a < 5 ? .03 : a < 45 ? .008 : a < 60 ? .02 : a < 70 ? .05 : a < 80 ? .12 : a < 90 ? .3 : .55; }
function cmpOldAgeP(a) { return a >= 95 ? 1 : a > 85 ? .25 : a > 75 ? .1 : a > 65 ? .035 : 0; }
cmxJumpYears = function (Y) {
  if (CMP.jumping) return; const ypd = typeof yearsPerDay === 'number' ? yearsPerDay : .125, perYear = Math.max(1, Math.round(1 / ypd));
  const J = CMP.jumping = { Y, y: 0, births: 0, deaths: 0, log0: CMX.log.length, c0: CMX.couples, m0: CMX.mixedCouples || 0, mb0: CMX.mixedBorn || 0, comm0: Object.keys(CMX.comm).length, day0: dayCount, rows: [Object.assign({ y: 0 }, cmpCount())], died: null };
  CMP.bulk = true; CMP.quietRise = true; inMenu = true; paused = true; try { hideScreen(); } catch (_) {} setHud(false);
  const ov = document.createElement('div'); ov.id = 'cmpJump'; ov.innerHTML = '<div><b>Years pass</b><span></span><i><em></em></i></div>'; document.body.appendChild(ov);
  const step = () => { try {
      if (J.y < Y) { const y = J.y;
        for (const e of villagers().slice()) { if (e.dead || !e.v) continue; e.v.age = (e.v.age ?? 20) + 1; const a = e.v.age;
          if (Math.random() < cmpDeathP(a)) { J.deaths++; cmxLog('death', e.v.name + ' died, aged ' + Math.floor(a) + '.'); try { e.dead = true; const i = ents.indexOf(e); if (i >= 0) ents.splice(i, 1); if (CEM63 && Array.isArray(CEM63.graves)) CEM63.graves.push({ name: e.v.name, day: dayCount, age: a }); } catch (_) {} } }
        const b0 = CMX.born; for (let k = 0; k < perYear; k++) { dayCount++; try { if (cmxSw().mixing) cmxCourtDaily(); cmxLawDaily(); } catch (err) { cmpErr('jumpday', err); } } try { cmxCommDaily(); cmxFaithDaily(); } catch (err) { cmpErr('jumpyear', err); } J.births += CMX.born - b0;
        for (const k of villagers()) if (k.v.cmx && k.v.cmx.born120 && (k.v.age ?? 0) < 1 && k.v.cmx.bornDay < dayCount - 2) k.v.age = Math.max(k.v.age ?? 0, (dayCount - k.v.cmx.bornDay) * ypd);
        const G = CMX.grow; if (G && G.on) for (let g = 0; g < [0, 1, 2, 4][G.speed || 2]; g++) { try { cmxGrowStep(false); } catch (_) {} }
        if (!CMX.spirit) { FAM.age = (FAM.age || 20) + 1; if (!J.died && !CMX.paleBody && Math.random() < cmpOldAgeP(FAM.age)) J.died = { age: Math.floor(FAM.age), year: y + 1, name: FAM.me || 'You' }; }
        J.y++; J.rows.push(Object.assign({ y: J.y }, cmpCount()));
        const sp = ov.querySelector('span'); if (sp) sp.textContent = 'Year ' + J.y + ' of ' + Y + ' · ' + J.rows[J.rows.length - 1].n + ' living'; const bar = ov.querySelector('em'); if (bar) bar.style.width = (J.y / Y * 100).toFixed(1) + '%';
        if (J.died && !CMX.spirit) { /* the body stops here; the years go on without it */ }
        setTimeout(step, 0); return; }
      /* done */
      ov.remove(); CMP.bulk = false; setTimeout(() => { CMP.quietRise = false; }, 4000); CMP.jumping = null;
      tod = .1; try { assignHomes(); assignJobs(); } catch (_) {}
      const living = villagers().filter(e => !e.dead).length; cmxLog('time', Y + ' year' + (Y > 1 ? 's' : '') + ' passed: ' + J.births + ' born, ' + J.deaths + ' died. ' + living + ' living.'); cmxHit('jump');
      CMP.years = { Y, day0: J.day0, rows: J.rows, births: J.births, deaths: J.deaths, couples: CMX.couples - J.c0, mixed: (CMX.mixedCouples || 0) - J.m0, mixedBorn: (CMX.mixedBorn || 0) - J.mb0, comm: Object.values(CMX.comm).slice(J.comm0), log: CMX.log.slice(J.log0), died: J.died };
      CMX.years = CMP.years;
      if (J.died && !CMX.spirit) { FAM.age = J.died.age; cmxLog('death', J.died.name + ' died of old age, aged ' + J.died.age + ', ' + J.died.year + (J.died.year > 1 ? ' years' : ' year') + ' into the jump.'); try { cmxSpirit(); } catch (err) { cmpErr('oldage', err); } }
      cmpYearsPanel(CMP.years);
    } catch (err) { cmpErr('jumpstep', err); try { ov.remove(); } catch (_) {} CMP.jumping = null; CMP.bulk = false; closePanel(); } };
  setTimeout(step, 30);
};
{ const st = document.createElement('style'); st.textContent = '#cmpJump{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle,#1d1712cc 0,#000e 75%);color:#f3e6c8;font:1rem Georgia,serif}#cmpJump div{text-align:center;width:min(80vw,420px)}#cmpJump b{display:block;font-size:1.2rem;color:#d9b45a;letter-spacing:.12em;text-transform:uppercase}#cmpJump span{display:block;margin:.5rem 0}#cmpJump i{display:block;height:8px;border:1px solid #c9a24f;border-radius:6px;overflow:hidden}#cmpJump em{display:block;height:100%;width:0;background:#c9a24f}'; document.head.appendChild(st); }
function cmpYearsPanel(R) {
  if (!R) return; const last = R.rows[R.rows.length - 1], first = R.rows[0];
  const keys = Object.keys(Object.assign({}, ...R.rows.map(r => r.by))).sort((a, b) => (last.by[b] || 0) - (last.by[a] || 0)).slice(0, 6);
  const major = R.log.filter(q => ['community', 'tongue', 'culture', 'goal', 'free'].includes(q.k) || (q.k === 'faith' && /devotion|preach/.test(q.t)));
  const minor = R.log.filter(q => ['mixcouple', 'coercion'].includes(q.k) || (q.k === 'birth' && /\d+% .* · \d+%/.test(q.t))); const room = Math.max(3, 12 - major.length), step = Math.max(1, minor.length / room);
  const pick = major.slice(0, 12).concat(Array.from({ length: Math.min(room, minor.length) }, (_, i) => minor[Math.floor(i * step)])).sort((a, b) => a.d - b.d); /* the big turns, and a few of the small ones spread across the years */
  const say = (n, w) => n + ' ' + (n === 1 ? w : w === 'child' ? 'children' : w + 's');
  cmxRender(R.Y + (R.Y > 1 ? ' years' : ' year') + ' on', () => '<p class="small"><b>' + first.n + ' → ' + last.n + ' living.</b> ' + say(R.births, 'birth') + ', ' + say(R.deaths, 'death') + ', ' + say(R.couples, 'couple') + ' formed (' + R.mixed + ' across peoples), ' + say(R.mixedBorn, 'child') + ' of two peoples. ' + last.mixed + ' people now have more than one people in them; ' + last.two + ' speak two tongues or more.</p>' +
    (R.died ? '<p class="small" style="color:#9cc4ff"><b>' + cmxH(R.died.name) + ' died of old age, aged ' + R.died.age + ', ' + R.died.year + ' years in.</b> You are a blue light now: drift to anyone and take their body (Interact).</p>' : '') + '<canvas id="cmpYears" width="720" height="260" style="width:100%;aspect-ratio:auto;height:auto;max-height:34vh"></canvas><p class="small">' + keys.map((k, i) => '<span style="color:' + cmxColOf(k, i) + '">●</span> ' + cmxH((CMX_G[k] || { n: k }).n) + ' ' + (first.by[k] || 0) + ' → ' + (last.by[k] || 0)).join(' · ') + ' · <span style="color:#fff">—</span> everyone · <span style="color:#e8d6ff">—</span> of more than one people</p>' +
    (R.comm.length ? '<h3>A new people</h3><p class="small">' + cmxH(R.comm.map(q => q.name + ' (children of ' + q.of.map(k => (CMX_G[k] || { n: k }).n).join(' and ') + ')').join(' · ')) + '</p>' : '') +
    '<h3>What happened</h3><div class="log">' + (pick.map(q => '<p><b>Day ' + q.d + '</b> · ' + cmxH(q.t) + '</p>').join('') || '<p>Quiet years: people lived, worked and buried their dead.</p>') + '</div>' +
    (R.mixed === 0 && Object.keys(first.by).length > 1 ? '<p class="small">No couples formed across peoples. Things that keep them apart: no shared tongue, homes far apart, casta, a ban on mixed marriage, nobles. Look in the Law book, or build their houses closer.</p>' : '') +
    (last.mixed && !R.comm.length ? '<p class="small">When four children of the same two peoples grow up (16) in one town, they become a people of their own. Jump again to see them come of age.</p>' : '') +
    '<div class="row">' + cx('Jump 5 more years', () => { closePanel(); cmxJumpYears(5); }) + cx('See them (line up a sample)', () => { closePanel(); cmpLineup(12); }) + cx('Census', () => cmxCensus(0)) + cx('Chronicle', () => cmxChronicle(0)) + cx('Back to play', () => closePanel()) + '</div>', () => closePanel());
  try { const cv = document.getElementById('cmpYears'), g = cv.getContext('2d'), W = cv.width, H = cv.height, pad = 30; g.fillStyle = '#1d1712'; g.fillRect(0, 0, W, H);
    const max = Math.max(4, ...R.rows.map(r => r.n)), X = i => pad + i / Math.max(1, R.rows.length - 1) * (W - pad * 1.5), Yp = v => H - pad - v / max * (H - pad * 1.6);
    g.strokeStyle = '#3a2e22'; g.lineWidth = 1; g.fillStyle = '#b8a888'; g.font = '13px Georgia'; for (let k = 0; k <= 4; k++) { const v = Math.round(max * k / 4), y = Yp(v); g.beginPath(); g.moveTo(pad, y); g.lineTo(W - pad / 2, y); g.stroke(); g.fillText(String(v), 4, y + 4); }
    g.fillText('year 0', pad, H - 8); g.fillText('year ' + R.Y, W - pad * 2.2, H - 8);
    const line = (f, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); R.rows.forEach((r, i) => { const y = Yp(f(r)); if (i) g.lineTo(X(i), y); else g.moveTo(X(i), y); }); g.stroke(); };
    keys.forEach((k, i) => line(r => r.by[k] || 0, cmxColOf(k, i), 2.5)); line(r => r.n, '#ffffff', 3); line(r => r.mixed, '#e8d6ff', 1.5);
  } catch (err) { cmpErr('chart', err); }
}

/* ---------- 6. the wheel: what each tool does, and the stick picks by direction ---------- */
const CMP_HUBD = { 'Build Book': 'Houses, workshops, spawners and shrines. In Creative they rise at once.', 'People & spawning': 'The mix the spawn item and the spawners make: peoples, family tree, class, age, the Pale.',
  'Law book': 'The island’s law and each ward’s: tongues, faith, slavery, casta, marriage, land.', Events: 'Call ships, a Pale raid or the sickness.', Time: 'Skip days or jump years, and see what changed.',
  'Possess someone': 'Step into anyone’s life.', 'Census & families': 'Who lives here: peoples, tongues, class, faith, family trees.', Maps: 'Where peoples, tongues, faiths, mood and danger are.',
  Chronicle: 'Everything that happened, in the town’s own words.', 'The Dark Path': 'Take houses, hold hostages, rule by fear.', 'Faith & culture': 'Found a faith or a culture and watch it spread.',
  'Town growth': 'Let the town build itself in your style.', 'Goals & switches': 'Dangers on or off, and goals to aim for.' };
{ const old = cmxWheel; cmxWheel = function () { const r = old.apply(this, arguments); try { const w = document.getElementById('cmxWheel'); if (!w) return r; const mid = w.querySelector('.mid'); const base = mid.innerHTML;
    const show = b => { const l = b && CMX_HUB[+b.dataset.i]; mid.innerHTML = l ? '<b style="font-style:normal;color:#fff3d6">' + cmxH(l[0]) + '</b><br><small>' + cmxH(CMP_HUBD[l[0]] || '') + '</small>' : base; };
    for (const b of w.querySelectorAll('button')) { b.addEventListener('pointerover', () => show(b)); b.addEventListener('focus', () => show(b)); }
    new MutationObserver(() => { const f = w.querySelector('button.padfocus'); if (f) show(f); }).observe(w, { subtree: true, attributes: true, attributeFilter: ['class'] });
    mid.style.width = '13rem'; const f = w.querySelector('button.padfocus'); if (f) show(f); } catch (err) { cmpErr('wheel', err); } return r; }; }
HH.on('padTick:before', function () { try { const w = document.getElementById('cmxWheel'); if (!w) return; const g = navigator.getGamepads && [...navigator.getGamepads()].find(Boolean); if (!g) return;
  const x = g.axes[0] || 0, y = g.axes[1] || 0; if (Math.hypot(x, y) < .6) return; const bs = [...w.querySelectorAll('button')], n = bs.length; let a = Math.atan2(y, x) + Math.PI / 2; if (a < 0) a += Math.PI * 2;
  const i = Math.round(a / (Math.PI * 2) * n) % n; if (!bs[i].classList.contains('padfocus')) { try { padFocus(bs[i]); } catch (_) { bs[i].focus(); } } } catch (_) {} }, { id: 'padTick@creative1201wheel', owner: 'lead', order: -119 });

/* ---------- 7. the Dark Path in Sandbox: rule by conquest ---------- */
function cmpSandboxDark() { try { return isCreative() && !city112(); } catch (_) { return isCreative(); } }
cmxDarkWorld = (old => function () { if (isCreative() && CMX.conquest) return true; return old.apply(this, arguments); })(cmxDarkWorld);
function cmpHouseC(i) { const h = VALE63.structures[i]; if (!h) return null; return { h, x: h.x + (h.W || 9) / 2, z: h.z + (h.D || 9) / 2, y: h.y || groundY(Math.floor(h.x + 4), Math.floor(h.z + 4)) + 1, r: Math.max(h.W || 9, h.D || 9) * .5 }; }
function cmpMyHouse() { const L = CMX.houses || []; return L.length ? L[L.length - 1] : -1; }
{ const old = cmxTakeHouse; cmxTakeHouse = function (i) { if (!cmpSandboxDark()) return old.apply(this, arguments); if (i < 0 || !VALE63.structures[i]) return; if ((CMX.houses || []).includes(i)) { toast('cmx', 'That house is already yours.', 2200); return; }
    if (!CMX.conquest) { CMX.conquest = true; cmxLog('dark', 'You stop asking. From today the vale is ruled by whoever holds it.'); }
    const r = old.apply(this, arguments); try { for (const e of structureResidents70(VALE63.structures[i])) if (!(cmxHostRec(e) || {}).held) e.v.cmxOut = i; } catch (_) {} return r; }; }
function cmpHold(e, H) { const c = cmpHouseC(H.house != null ? H.house : cmpMyHouse()); if (!c) return; e.hold63 = { left: 1e9, incident: null, custody: true }; e.x = c.x + (Math.random() - .5) * 1.6; e.z = c.z + (Math.random() - .5) * 1.6; e.y = c.y + .02; e.vx = e.vz = 0; }
{ const old = cmxHostage; cmxHostage = function (e) { if (!cmpSandboxDark()) return old.apply(this, arguments); if (!e || !e.v) return false; if (cmpMyHouse() < 0) cmxTakeHouse(cmxNearHouse());
    const k = st116Key(e); if (!k) return false; const H = ST114.host[k] = Object.assign(ST114.host[k] || {}, { held: true, free: false, day: dayCount, stage: 'held', talks: 0, cruelty: 0, house: cmpMyHouse() });
    cmpHold(e, H); (e.v.cmx ||= {}).cls = 'hostage'; e.v.cmxOut = null; cmxMood(e, -20); for (const o of villagers()) if (o !== e && !o.dead && cmxRaisedOf(o) === cmxRaisedOf(e) && Math.hypot(o.x - e.x, o.z - e.z) < 30) cmxMood(o, -4);
    cmxLog('dark', e.v.name + ' is held in your house.'); toast('cmx', e.v.name + ' is held in your house.', 3000); return true; }; }
/* held people stay in the house, tied, unless they work for it or are loyal; let go, they leave; evicted families keep off the house */
function cmpDarkTick() {
  if (!cmpSandboxDark() || !CMX.conquest) return;
  for (const e of villagers()) { if (e.dead) continue; const H = cmxHostRec(e);
    if (H && H.held && !H.free) { const c = cmpHouseC(H.house != null ? H.house : cmpMyHouse()); if (!c) continue; const works = H.job || H.loyal120;
      if (!works) { if (!e.hold63) cmpHold(e, H); else if (Math.hypot(e.x - c.x, e.z - c.z) > c.r + 1) cmpHold(e, H); }
      else { if (e.hold63 && e.hold63.custody) e.hold63 = null; if (Math.hypot(e.x - c.x, e.z - c.z) > c.r + (H.loyal120 ? 14 : 2)) { e.vx = (c.x - e.x) * .6; e.vz = (c.z - e.z) * .6; } } continue; }
    if (H && H.free && e.hold63 && e.hold63.custody) { e.hold63 = null; try { cbFlee(e, 10, 'released'); } catch (_) {} if (e.v.cmx && e.v.cmx.cls === 'hostage') e.v.cmx.cls = 'commoner'; }
    if (e.v.cmxOut != null) { const c = cmpHouseC(e.v.cmxOut); if (c && Math.hypot(e.x - c.x, e.z - c.z) < c.r + 2) { const a = Math.atan2(e.z - c.z, e.x - c.x); e.vx = Math.cos(a) * 2; e.vz = Math.sin(a) * 2; } } }
}
function cmpDarkDaily() {
  if (!cmpSandboxDark() || !CMX.conquest) return; const rule = CMX.darkRule || 'criminal';
  for (const e of villagers()) { if (e.dead || !e.v) continue; const kei = ['keilan', 'nasi', 'meiskeila'].includes(cmxRaisedOf(e)); const H = cmxHostRec(e);
    if (kei) cmxMood(e, rule === 'criminal' ? -1.5 : rule === 'pardoned' ? .5 : -.4); if (e.v.cmxOut != null) cmxMood(e, -1);
    if (H && H.held && !H.free) { cmxMood(e, H.job && (H.kind || 0) > (H.cruelty || 0) ? -.2 : -1.2); if (H.stage === 'held' && (H.kind || 0) >= 6 && Math.random() < .08) { H.stage = 'won'; cmxLog('dark', e.v.name + ' has stopped looking at the door.'); } } }
  if ((town.fear || 0) > 0) town.fear = Math.max(0, town.fear - .5);
}
{ const old = cmxCrossOver; cmxCrossOver = function () { if (!cmpSandboxDark()) return old.apply(this, arguments); CMX.conquest = !CMX.conquest;
    cmxLog('dark', CMX.conquest ? 'You stop asking. From today the vale is ruled by whoever holds it.' : 'You set the conquest down. Whatever you took stays taken.'); toast('cmx', CMX.conquest ? 'Rule by conquest: on.' : 'Rule by conquest: off.', 2400); cmxDarkPanel(); }; }
{ const old = cmxDarkPanel; cmxDarkPanel = function () { const r = old.apply(this, arguments); try { if (!cmpSandboxDark()) return r; const box = document.querySelector('#screen .cmx120'); if (!box) return r;
    const row = document.createElement('div'); row.innerHTML = '<p class="small">' + (CMX.conquest ? 'This Sandbox is ruled by conquest. The Keilan feel the law on the Originals every day; held people stay in your house unless they work for it.' : 'Sandbox: no story runs here, so the Dark Path is a way to rule, not a story. Turn on rule by conquest, or just take a house.') + '</p>';
    const first = box.firstElementChild; if (first && first.tagName === 'P' && /First Light/.test(first.textContent)) { first.replaceWith(row.firstElementChild); const b = box.querySelector('[data-cx]'); if (b) b.textContent = CMX.conquest ? 'Rule by conquest: on' : 'Rule by conquest: off'; }
    else box.prepend(row.firstElementChild); } catch (err) { cmpErr('darkpanel', err); } return r; }; }

/* ---------- the frame and the day ---------- */
HH.on('tick:after', function () { try { if (!cmxOn()) return; cmpRiseTick(); cmpCardTick(); cmpDarkTick(); if (CMP.day !== dayCount) { CMP.day = dayCount; cmpDarkDaily(); } } catch (err) { cmpErr('tick', err); } }, { id: 'tick@creative1201', owner: 'lead', order: 120100 });
HH.on('extSave:filter', function (d) { try { if (d && d.cmx120) Object.assign(d.cmx120, { conquest: !!CMX.conquest, darkRule: CMX.darkRule || null, years: CMX.years ? Object.assign({}, CMX.years, { log: CMX.years.log.slice(-40) }) : null, mixedCouples: CMX.mixedCouples || 0, mixedBorn: CMX.mixedBorn || 0 }); } catch (err) { cmpErr('save', err); } return d; }, { id: 'extSave@creative1201', owner: 'lead', order: 120100 });
HH.on('extLoad:after', function (d) { try { const S = d && d.cmx120; CMX.conquest = !!(S && S.conquest); CMX.darkRule = (S && S.darkRule) || null; CMX.years = (S && S.years) || null; CMP.years = CMX.years; CMX.mixedCouples = (S && S.mixedCouples) || 0; CMX.mixedBorn = (S && S.mixedBorn) || 0; CMP.rise.length = 0; } catch (err) { cmpErr('load', err); } }, { id: 'extLoad@creative1201', owner: 'lead', order: 120100 });
{ const old = resetTown; resetTown = function () { const r = old.apply(this, arguments); try { Object.assign(CMX, { conquest: false, darkRule: null, years: null, mixedCouples: 0, mixedBorn: 0 }); CMP.years = null; CMP.rise.length = 0; for (const C of CMP.cards) C.el.remove(); CMP.cards.length = 0; } catch (_) {} return r; }; }
/* the Time panel can show the last report again */
{ const old = cmxTimePanel; cmxTimePanel = function () { const r = old.apply(this, arguments); try { if (!CMP.years) return r; const box = document.querySelector('#screen .cmx120'); if (box && !box.querySelector('.cmpLast')) { const d = document.createElement('div'); d.className = 'row cmpLast'; d.innerHTML = '<button class="btn cmxb">The last ' + CMP.years.Y + '-year report</button>'; d.firstChild.onclick = ev => { ev.stopPropagation(); cmpYearsPanel(CMP.years); }; box.appendChild(d); } } catch (_) {} return r; }; }
/* ===================== [CREATIVE PLAY v120.1] END ===================== */
/* ===================== [CREATIVE CULTURE v120.1] BEGIN (owner lead) =====================
   Jessie, 30 Nov 2026: official tongue(s) and an official culture for the island and for each ward. Her calls: keep Forced beside
   the gentler Official; changing tongues must be easy, and changing them while other groups live there is how mixed dialects are
   born; settlers who refuse are few, shaped by mood, and found their own town nearby; an official culture rules dress, names,
   buildings and holy days; how culture and faith change in mixed groups, and under colonial rule, comes from research:
   - Berry's acculturation strategies (integration, assimilation, separation, marginalisation). Integration carries the least
     stress and marginalisation the most; strategies differ between public and private life
   - Smolicz's core values: each people defends some parts of its culture above others (for some the tongue, for others the faith
     or the land); pressing on a core value meets resistance, other things change easily
   - the three-generation language shift (Fishman, Veltman, Alba): newcomers learn what they can, their children are bilingual,
     their grandchildren speak the official tongue with fragments of the old one, unless the old tongue is a core value
   - new dialects: when a group shifts to a tongue as second-language speakers, their own tongue leaves its mark and a new variety
     forms (substrate influence, as in Mozambican Portuguese; Kerswill on new varieties after influx or shift)
   - in mixed-faith homes, children most often follow the mother's faith (Pew Research Center, 2016)
   - under colonial rule (the Canaries, New Spain): outward conversion with the old faith kept at home (nepantla, "in the middle");
     guided syncretism, as when the Guanche Chaxiraxi became the Virgin of Candelaria, a devotion the settlers then took up as
     their own; the Guanche tongue died within generations but its words live on in Canarian Spanish and in place names;
     Ortiz's transculturation: every side changes, the rulers too
   Debug: window.CMX120.culture. Save: d.cmx120.culture. */
const CUL = { leave: [], dia: {}, barkT: 0, keptWords: {} };
window.CMX120.culture = CUL;
function culErr(w, err) { try { cmxErr('culture:' + w, err); } catch (_) {} }

/* ---------- each people: core values (Smolicz), faith, dress, building style, a word to fill speech with ---------- */
const CUL_P = {
  keilan: { core: ['tongue', 'land'], faith: 'keilan', dress: 'island', style: 'keilan', fill: 'tamaru' },
  castilian: { core: ['faith'], faith: 'church', dress: 'euro', style: 'castilian', fill: 'pues' },
  french: { core: ['tongue'], faith: 'church', dress: 'euro', style: 'french', fill: 'mon ami' },
  english: { core: ['tongue'], faith: 'church', dress: 'euro', style: 'english', fill: 'friend' },
  ndasaro: { core: ['names', 'faith'], faith: 'ndasaro', dress: 'euro', style: 'keilan', fill: 'ndoli' },
  talowe: { core: ['faith'], faith: 'talowe', dress: 'euro', style: 'keilan', fill: 'gbà' },
  hirombe: { core: ['land', 'faith'], faith: 'hirombe', dress: 'euro', style: 'keilan', fill: 'malon' },
  bigbaka: { core: ['tongue'], faith: 'bigbaka', dress: 'euro', style: 'keilan', fill: 'gbaka' },
  keistila: { core: ['faith'], faith: 'ash', dress: 'euro', style: 'castilian', fill: 'pues' },
  nasi: { core: ['tongue'], faith: 'kaisola', dress: 'island', style: 'keilan', fill: 'nasi' },
  ladino: { core: ['faith'], faith: 'shore', dress: 'euro', style: 'castilian', fill: 'pues' },
  meiskeila: { core: ['tongue'], faith: 'meis', dress: 'island', style: 'keilan', fill: 'nasi' },
  foyeila: { core: ['tongue'], faith: 'aulin', dress: 'island', style: 'french', fill: 'kaimon' } };
/* each people's faith, from the mainland peoples brief as the game keeps it (FAITH118): the founding peoples' gods, the Catholic saint
   each god hides behind under forced baptism, and the devotions the mixed peoples found (Ma Osaro, Our Lady of the Shore, Ma Kaisola,
   Our Lady of the Ash, Meis Inu). Foyeila's Inu Aulin is new (Creative), made the same way */
Object.assign(CMX_FAITH0, { church: 'The Church', keilan: 'The Keilan way (Inu Keila, Halu)', ndasaro: 'Ndaa and the Mbeeli', talowe: 'Fàyi and the Tálowe gods', hirombe: 'Ambaru, Hilu and the grandparents', bigbaka: 'Ma Osaro', shore: 'Our Lady of the Shore (Ma Orilla)', kaisola: 'Ma Kaisola, the light on the water', ash: 'Our Lady of the Ash (Inu Keila)', meis: 'Meis Inu, Mother of Three Hearths', aulin: 'Inu Aulin, Our Lady of the Kept Light', own: 'Their own gods' });
const CUL_F118 = { church: 'kastila', keilan: 'keilan', ndasaro: 'ndasaro', talowe: 'talowe', hirombe: 'hirombe', bigbaka: 'bigbaka', shore: 'ladino', kaisola: 'nasi', ash: 'keistila', meis: 'meiskeila' };
/* the devotions a faith's keepers accept as their own: the friar blesses Our Lady of the Shore, of the Ash, Meis Inu as Marys */
const CUL_COMPAT = { church: ['ash', 'shore', 'meis', 'aulin'], keilan: ['ash', 'kaisola', 'aulin', 'meis'], bigbaka: ['shore', 'kaisola', 'meis'], ndasaro: ['bigbaka', 'shore'], talowe: ['bigbaka', 'shore'], hirombe: ['bigbaka', 'shore'], ash: ['church', 'keilan'], shore: ['church', 'bigbaka'], meis: ['church', 'keilan', 'bigbaka'], aulin: ['church', 'keilan'], kaisola: ['keilan', 'bigbaka'] };
/* what two faiths living together in one town grow into: the canon devotions first */
const CUL_SYNK = { 'church+keilan': 'ash', 'bigbaka+church': 'shore', 'church+ndasaro': 'shore', 'church+talowe': 'shore', 'church+hirombe': 'shore', 'church+kaisola': 'meis', 'bigbaka+keilan': 'kaisola', 'keilan+ndasaro': 'kaisola', 'keilan+talowe': 'kaisola', 'hirombe+keilan': 'kaisola', 'ndasaro+talowe': 'bigbaka', 'hirombe+ndasaro': 'bigbaka', 'hirombe+talowe': 'bigbaka', 'ash+bigbaka': 'meis', 'ash+kaisola': 'meis' };
function culCompat(mine, off) { if (!off || mine === off) return true; if ((CUL_COMPAT[off] || []).includes(mine)) return true; const F = CMX.faiths && CMX.faiths[mine]; return !!(F && F.roots && F.roots.includes(off)); }
function culMask(f) { try { const G = FAITH118[CUL_F118[f]]; const m = G && G.mask && G.mask.length ? cmxPick(G.mask) : null; return m ? 'lights a candle to ' + m[1].split(',')[0] + ' and means ' + m[0].split(',')[0] : null; } catch (_) { return null; } }
/* a person's faith: their own if set, else their people's (it used to be "their own gods" for every mainland people) */
cmxFaithOf = function (e) { if (e.v.cmx && e.v.cmx.faith && e.v.cmx.faith !== 'own') return e.v.cmx.faith; return culP(cmxRaisedOf(e)).faith; };
function culP(k) { if (CUL_P[k]) return CUL_P[k]; const G = CMX_G[k]; if (G && G.of && G.of.length) { const a = culP(G.of[0]); return Object.assign({}, a, { core: ['tongue'] }); } const C = CMX.cultures && CMX.cultures[k]; if (C) return Object.assign({}, culP(C.dress || 'keilan'), { core: ['tongue'] }); return CUL_P.castilian; }
const CUL_TONGUE_OF = k => (CMX_G[k] || CMX_G.castilian).tongue;

/* ---------- Official as a tongue law beside Forced; several tongues can be official at once ---------- */
CMX_TLAW.official = 'Official';
function culOfficial(x, z) { const L = cmxLawAt(x, z); return Object.entries(L.tongue || {}).filter(([, s]) => s === 'official' || s === 'forced').map(([t]) => t); }
function culCulture(x, z) { const L = cmxLawAt(x, z); return L.culture && L.culture !== 'none' ? L.culture : null; }
/* the official faith can be set apart from the culture (a Bigbaka island can be Catholic); unset, it is the culture's own */
function culFaithOff(x, z) { const L = cmxLawAt(x, z); if (L.ofaith && L.ofaith !== 'none') return L.ofaith; const C = culCulture(x, z); return C ? culP(C).faith : null; }
function culSetFaith(f, wid) { const target = wid ? ((CMX.wardLaw ||= {})[wid] ||= {}) : cmxLaw(); if (f === 'inherit' && wid) delete target.ofaith; else target.ofaith = f; cmxLog('law', 'Law for ' + culScopeName(wid) + ': ' + (f === 'none' || f === 'inherit' ? 'no official faith.' : 'the official faith is ' + cmxFaithName(f) + '. Its holy days are kept in public; other faiths go indoors.')); if (f !== 'none' && f !== 'inherit') culQueueLeave(wid, 'faith', f); }
function culScopeName(wid) { return wid ? ((wardById(wid) || {}).name || 'the ward') : 'the island'; }
function culIn(wid) { return wid ? 'In ' + culScopeName(wid) : 'Across the island'; }
function culTongues() { return Object.keys(CMX_TONGUE); }
/* changing an official tongue or culture is one tap; the refusals are rolled the day after, so a quick change back costs nothing */
function culToggleOfficial(t, wid) { const target = wid ? ((CMX.wardLaw ||= {})[wid] ||= {}) : cmxLaw(); target.tongue = target.tongue || {}; const on = target.tongue[t] === 'official';
  if (on) { if (wid) delete target.tongue[t]; else target.tongue[t] = 'allowed'; } else target.tongue[t] = 'official';
  cmxLog('law', 'Law for ' + culScopeName(wid) + ': ' + (CMX_TONGUE[t] || t) + (on ? ' is no longer official.' : ' is official now. Everyone there must learn it.')); if (!on) culQueueLeave(wid, 'tongue', t); try { cmxLawToGame('tongue'); } catch (_) {} }
function culSetCulture(k, wid) { const target = wid ? ((CMX.wardLaw ||= {})[wid] ||= {}) : cmxLaw(); if (k === 'inherit' && wid) delete target.culture; else target.culture = k;
  cmxLog('law', 'Law for ' + culScopeName(wid) + ': ' + (k === 'none' || k === 'inherit' ? 'no official culture.' : 'the official culture is ' + ((CMX_G[k] || {}).n || k) + ': its dress in public, its names for the newborn, its buildings, its holy days.')); if (k !== 'none' && k !== 'inherit') culQueueLeave(wid, 'culture', k); }
function culQueueLeave(wid, kind, what) { CUL.leave = CUL.leave.filter(q => q.wid !== (wid || 0) || q.kind !== kind); CUL.leave.push({ wid: wid || 0, kind, what, day: dayCount }); }

/* the quick block at the top of every law page: official tongues and the official culture, one tap each */
{ const old = cmxLawPanel; cmxLawPanel = function (wid) { const r = old.apply(this, arguments); try { const box = document.querySelector('#screen .cmx120'); if (!box) return r; const L = wid ? (CMX.wardLaw || {})[wid] || {} : cmxLaw(), base = cmxLaw();
    const d = document.createElement('div'); const chip = (label, on, fn) => { const b = document.createElement('button'); b.className = 'btn cmxb' + (on ? ' on' : ''); b.innerHTML = label; b.onclick = ev => { ev.stopPropagation(); try { fn(); } catch (err) { culErr('chip', err); } cmxLawPanel(wid); }; return b; };
    const h = (t, p) => { const e = document.createElement('h3'); e.textContent = t; d.appendChild(e); if (p) { const q = document.createElement('p'); q.className = 'small'; q.textContent = p; d.appendChild(q); } };
    h('Official tongues', 'Tap to make a tongue official here (several at once is fine). People learn it; most end up speaking both; a few refuse and go found their own town. Change it while other groups live here and new dialects are born.');
    let row = document.createElement('div'); row.className = 'row'; for (const t of culTongues()) { const st = (L.tongue || {})[t] || (wid ? null : null); row.appendChild(chip(cmxH(CMX_TONGUE[t] || t), st === 'official', () => culToggleOfficial(t, wid))); } d.appendChild(row);
    if (wid) { const inh = Object.entries(base.tongue || {}).filter(([, s]) => s === 'official').map(([t]) => CMX_TONGUE[t] || t); if (inh.length) { const q = document.createElement('p'); q.className = 'small'; q.textContent = 'Official on the whole island too: ' + inh.join(', ') + '.'; d.appendChild(q); } }
    h('Official culture', 'Its dress in public, its names for children born here, its buildings when the town grows, its faith’s holy days kept in public (other faiths in private).');
    row = document.createElement('div'); row.className = 'row'; const cur = L.culture || (wid ? 'inherit' : 'none');
    if (wid) row.appendChild(chip('Island’s', cur === 'inherit', () => culSetCulture('inherit', wid))); row.appendChild(chip('None', cur === 'none', () => culSetCulture('none', wid)));
    for (const k of cmxGroupKeys()) if (!/^c_/.test(k) || CMX_G[k]) row.appendChild(chip(cmxH((CMX_G[k] || { n: k }).n), cur === k, () => culSetCulture(k, wid)));
    d.appendChild(row);
    h(wid ? 'Official faith' : 'Official faith', 'Set apart from the culture if you like. Its holy days are kept in public; other faiths are kept at home, and under it some people convert outwardly and keep the old faith indoors.');
    row = document.createElement('div'); row.className = 'row'; const cf = L.ofaith || (wid ? 'inherit' : 'none');
    if (wid) row.appendChild(chip('Island’s', cf === 'inherit', () => culSetFaith('inherit', wid))); row.appendChild(chip('From the culture', cf === 'none', () => culSetFaith('none', wid)));
    for (const f of ['church', 'keilan', 'ndasaro', 'talowe', 'hirombe', 'bigbaka', 'shore', 'kaisola', 'ash', 'meis', 'aulin'].concat(Object.keys(CMX.faiths || {}))) row.appendChild(chip(cmxH(cmxFaithName(f)), cf === f, () => culSetFaith(f, wid)));
    d.appendChild(row); box.prepend(d); culTop(); } catch (err) { culErr('lawpanel', err); } return r; }; }

/* ---------- people in a ward with official tongues: learning, stress, and how they fit in (Berry) ---------- */
function culGen(e) { return (e.v.cmx && e.v.cmx.gen) || 1; }
function culRaised(e) { return cmxRaisedOf(e); }
function culHeritageTongue(e) { const T = e.v.cmxT; return T ? (T.home || CUL_TONGUE_OF(culRaised(e))) : CUL_TONGUE_OF(culRaised(e)); }
function culKnows(e, t) { const T = e.v.cmxT; if (!T) return 0; let k = T.know[t] || 0; for (const [d, D] of Object.entries(CMX.dialects || {})) if (D.t === t && T.know[d]) k = Math.max(k, T.know[d] * .9); return k; }
function culDaily() {
  const V = villagers().filter(e => !e.dead && e.v); const acc = { integration: 0, assimilation: 0, separation: 0, marginal: 0 };
  for (const e of V) { const T = cmpT(e), age = e.v.age ?? 30, [hx, hz] = homeOf(e), O = culOfficial(hx, hz), C = culCulture(hx, hz), me = culRaised(e), P0 = culP(me), core = P0.core;
    if (!T.home) T.home = T.first;
    /* learning the official tongues: schools, market, the clerk's desk and the pulpit all use them */
    let fit = !O.length || O.some(t => t === T.first || culKnows(e, t) >= 50);
    for (const t of O) { if (t === T.first) continue; const rate = (age < 7 ? 6 : age < 14 ? 5 : age < 25 ? 1.8 : 1.1) * (core.includes('tongue') && t !== CUL_TONGUE_OF(me) ? .75 : 1); T.know[t] = Math.min(100, (T.know[t] || 0) + rate * (1 - (T.know[t] || 0) / 130)); }
    if (O.length && !fit) cmxMood(e, core.includes('tongue') ? -.8 : -.4); if (O.includes(T.first)) cmxMood(e, .2);
    /* the official culture: dress, holy days; a people whose core it touches feels it most */
    if (C && C !== me) { const CP = culP(C); if (CP.dress !== P0.dress) cmxMood(e, core.includes('dress') ? -.6 : -.15); }
    { const OF = culFaithOff(hx, hz), myF = cmxFaithOf(e); if (OF && !culCompat(myF, OF)) { e.v.cmx = e.v.cmx || {}; e.v.cmx.private = true; cmxMood(e, core.includes('faith') ? -.5 : -.1); } else if (e.v.cmx) e.v.cmx.private = false; }
    /* Berry: keeping one's own (tongue or faith) and taking up the official (tongue) */
    const keep = (T.know[culHeritageTongue(e)] || 0) >= 50 || cmxFaithOf(e) === P0.faith || C === me || !!(e.v.cmx && e.v.cmx.brother), take = !O.length || O.some(t => culKnows(e, t) >= 50 || t === T.first);
    const s = keep && take ? 'integration' : !keep && take ? 'assimilation' : keep ? 'separation' : 'marginal'; (e.v.cmx ||= {}).acc = s; acc[s]++;
    cmxMood(e, s === 'integration' ? .25 : s === 'marginal' ? -.7 : s === 'separation' && O.length ? -.2 : 0);
    /* dress follows the official culture in public; without one, people dress as they were raised */
    try { culDress(e); } catch (err) { culErr('dress', err); } }
  CUL.acc = acc;
  culLeaveDaily(V); culDialectDaily(V); culBrotherDaily(V); culNormDaily(V); culFaithDaily(V); culRitualDaily(V); culTongueDeath(V);
}

/* ---------- the few who refuse: they leave and found a town of their own nearby ---------- */
function culLeaveDaily(V) {
  const due = CUL.leave.filter(q => dayCount > q.day); CUL.leave = CUL.leave.filter(q => dayCount <= q.day);
  const goers = new Set();
  const roll = (e, q) => { const T = e.v.cmxT, me = culRaised(e), core = culP(me).core, [hx, hz] = homeOf(e); if ((e.v.age ?? 30) < 18 || cmxHeld(e) || e.v.castId112 && campaignOn70()) return;
    if (q.wid && wardIdAt(hx, hz) !== q.wid) return;
    let p = .12, hit = false;
    if (q.kind === 'tongue') { if (T.first === q.what || culKnows(e, q.what) >= 60) return; hit = core.includes('tongue'); p *= Math.max(.2, 1 - culKnows(e, q.what) / 60); if ((cmxLawAt(hx, hz).tongue || {})[T.first] === 'banned') p *= 2; }
    else if (q.kind === 'faith') { if (cmxFaithOf(e) === q.what) return; hit = core.includes('faith'); p *= hit ? 1 : .35; }
    else { if (me === q.what || (CMX_G[q.what] && (CMX_G[q.what].of || []).includes(me))) return; const CP = culP(q.what), MP = culP(me); hit = (core.includes('dress') && CP.dress !== MP.dress) || core.includes('names'); p *= .8; }
    const m = e.v.mood ?? 60; p *= m < 40 ? 1.6 : m > 70 ? .6 : 1; if (hit) p *= 1.5; if (e.v.cmx && e.v.cmx.cls === 'noble') p *= 1.5; if (Math.random() < p) goers.add(e); };
  for (const q of due) for (const e of V) roll(e, q);
  /* and, now and then, someone who has stood apart for a long time and is unhappy */
  for (const e of V) if (e.v.cmx && e.v.cmx.acc === 'separation' && (e.v.mood ?? 60) < 35 && Math.random() < .004) goers.add(e);
  if (!goers.size) return;
  /* families go together: a partner of the same people, and the children */
  for (const e of [...goers]) { const pt = cmxPartnerOf(e); if (pt && (culRaised(pt) === culRaised(e) || Math.random() < .5)) goers.add(pt); for (const k of villagers()) if (!k.dead && (k.v.age ?? 30) < 16 && (k.v.parents66 || []).some(p => p && Number(p.id) === Number(id71(e)))) goers.add(k); }
  const by = {}; for (const e of goers) (by[culRaised(e)] ||= []).push(e);
  for (const [k, L] of Object.entries(by)) { if (L.length < 2) { const e = L[0]; cmxLog('leave', e.v.name + ' will not live under that law, packs, and goes to kin in another village.'); const i = ents.indexOf(e); if (i >= 0) ents.splice(i, 1); continue; } culFoundTown(k, L); }
}
const CUL_HOUSES = { keilan: ['isl_round'], french: ['french1', 'french2', 'french3'], english: ['english1', 'english2'], castilian: ['castile1', 'castile2', 'castile3'] };
const CUL_KEI_A = ['Ulun', 'Kosu', 'Olme', 'Taaren', 'Tesen', 'Tolmi', 'Ela', 'Vena'], CUL_KEI_B = ['tamo', 'keila', 'samel', 'aulin'];
function culKeiPlace() { return cmxPick(CUL_KEI_A) + cmxPick(CUL_KEI_B); }
function culTownName(k, nearKeilan) {
  const kp = nearKeilan ? culKeiPlace() : null; /* Guanche names outlived the Guanche tongue: settlers kept the island's own place names */
  const P = { french: () => cmxPick(['Saint-Jehan', 'Sainte-Colette', 'Saint-Thibaut', 'Neuville', 'Bourg-Neuf']) + (kp ? (/^[AEIOUÀ-Ü]/i.test(kp) ? '-d’' : '-de-') + kp : ''), castilian: () => cmxPick(['San Pedro', 'Santa Inés', 'San Juan', 'Villanueva']) + (kp ? ' de ' + kp : ''), english: () => (kp ? kp + ' ' : '') + cmxPick(['Newbury', 'Holtham', 'Fletcher’s End', 'Wrightstead']),
    keilan: () => culKeiPlace(), nasi: () => culKeiPlace(), ndasaro: () => cmxPick(['Ndumo', 'Lambi', 'Ngiri']) + ' Saro', talowe: () => 'Àsu ' + cmxPick(['Lòkpe', 'Kùlo', 'Wòsi']), hirombe: () => cmxPick(['Kalëm', 'Malo', 'Fal']) + ' Pelu' };
  return (P[k] || P[CUL_P[k] ? culP(k).style : 'castilian'] || P.castilian)();
}
function culFoundTown(k, L) {
  const P0 = culP(k), style = P0.style, types = CUL_HOUSES[style] || CUL_HOUSES.keilan;
  const cx0 = L.reduce((a, e) => a + e.x, 0) / L.length, cz0 = L.reduce((a, e) => a + e.z, 0) / L.length;
  let spot = null;
  for (let tries = 0; tries < 160 && !spot; tries++) { const a = Math.random() * 6.283, d = 50 + Math.random() * 60, x = Math.round(clamp(cx0 + Math.cos(a) * d, 12, SX - 12)), z = Math.round(clamp(cz0 + Math.sin(a) * d, 12, SZ - 12));
    if (lots.some(l => Math.hypot(l.x - x, l.z - z) < 26) || bps.some(b => Math.hypot(b.x0 - x, b.z0 - z) < 26)) continue; if (cmxLaw().land === 'respected' && k !== 'keilan' && cmxNearKeilanHearth(x, z)) continue;
    for (let r = 0; r < 4; r++) { let s = null; try { s = bpSite(types[0], r, x, z); } catch (_) {} if (s && s.ok) { spot = [x, z, r]; break; } } }
  const name = culTownName(k, spot && villagers().some(e => !e.dead && ['keilan', 'nasi'].includes(culRaised(e)) && Math.hypot(e.x - spot[0], e.z - spot[1]) < 70));
  if (!spot) { for (const e of L) { const i = ents.indexOf(e); if (i >= 0) ents.splice(i, 1); } cmxLog('leave', L.length + ' ' + ((CMX_G[k] || {}).n || k) + ' people will not live under the new law. There is no open land near, so they take ship.'); return; }
  const n = clamp(Math.ceil(L.length / 3), 1, 4); CMP.quietRise = true; let made = 0;
  for (let i = 0; i < n; i++) { const id = cmxPick(types); for (let t = 0; t < 40; t++) { const a = Math.random() * 6.283, d = i ? 9 + Math.random() * 8 : 0, x = Math.round(spot[0] + Math.cos(a) * d), z = Math.round(spot[1] + Math.sin(a) * d), r = Math.floor(Math.random() * 4); let s = null; try { s = bpSite(id, r, x, z); } catch (_) {} if (!s || !s.ok) continue; try { if (placeBP(id, r, x, z, { quiet: true })) { made++; break; } } catch (err) { culErr('found', err); } } }
  setTimeout(() => { CMP.quietRise = false; }, 4000);
  for (const e of L) { const a = Math.random() * 6.283, d = 2 + Math.random() * 5; e.x = spot[0] + Math.cos(a) * d; e.z = spot[1] + Math.sin(a) * d; e.y = groundY(Math.floor(e.x), Math.floor(e.z)) + 1; e.v.home = null; e.v.path = null; (e.v.cmx ||= {}).town = name; if (e.v.cmx.acc === 'separation') cmxMood(e, 8); }
  let w = null; try { w = newWard(); } catch (_) {} if (w) { w.name = name; const cells = []; for (let dx = -16; dx <= 16; dx++) for (let dz = -16; dz <= 16; dz++) if (dx * dx + dz * dz <= 256) cells.push([spot[0] + dx, spot[1] + dz]); try { paintWard(cells, w.id); } catch (_) {}
    const WL = ((CMX.wardLaw ||= {})[w.id] = { tongue: { [CUL_TONGUE_OF(k)]: 'official' }, culture: k }); void WL; }
  (CMX.towns ||= []).push({ name, people: k, day: dayCount, x: spot[0], z: spot[1], n: L.length, ward: w ? w.id : null });
  cmxLog('town', L.length + ' ' + ((CMX_G[k] || {}).n || k) + ' people will not live under the new law. They take what they can carry ' + (made ? 'and put up ' + made + (made > 1 ? ' houses' : ' house') : 'and camp') + ' on open ground: ' + name + '. Their tongue is the law there.');
  toast('cmx', 'A new town: ' + name + ' (' + L.length + ' ' + ((CMX_G[k] || {}).n || k) + ').', 4200); try { assignHomes(); } catch (_) {}
}

/* ---------- dialects: a tongue learned by a whole group comes out their own way ---------- */
function culDialectDaily(V) {
  const groups = {};
  for (const e of V) { if ((e.v.age ?? 30) < 14) continue; const T = e.v.cmxT, [hx, hz] = homeOf(e), O = culOfficial(hx, hz), wid = wardIdAt(hx, hz) || 0; for (const t of O) { if (T.first === t || (CMX.dialects && CMX.dialects[T.first] && CMX.dialects[T.first].t === t)) continue; if ((T.know[t] || 0) >= 40) { const k = t + '|' + T.first + '|' + wid; (groups[k] ||= []).push(e); } } }
  for (const [k, L] of Object.entries(groups)) { const D = CUL.dia[k] = CUL.dia[k] || { days: 0 }; if (L.length < 4) { D.days = Math.max(0, D.days - 1); continue; } D.days++;
    const [t, u, wid] = k.split('|'); const id = 'd_' + t + '_' + u + '_' + wid; if (D.days < 32 || (CMX.dialects && CMX.dialects[id])) continue;
    const place = +wid ? (wardById(+wid) || { name: 'the town' }).name : 'the vale', twin = Object.values(CMX.dialects || {}).some(D => D.t === t && D.ward === +wid), name = (twin ? 'the ' + (CMX_TONGUE[u] || u) + ' ' : '') + (CMX_TONGUE[t] || t) + ' of ' + place; /* a second dialect of one tongue in one place is named for the tongue that shaped it */
    (CMX.dialects ||= {})[id] = { t, u, ward: +wid, day: dayCount, name }; CMX_TONGUE[id] = name;
    for (const e of L) e.v.cmxT.know[id] = Math.max(e.v.cmxT.know[id] || 0, e.v.cmxT.know[t]);
    cmxLog('dialect', 'In ' + place + ', the ' + (CMX_TONGUE[u] || u) + '-speakers speak ' + (CMX_TONGUE[t] || t) + ' their own way now: ' + (CMX_TONGUE[u] || u) + ' words and ' + (CMX_TONGUE[u] || u) + ' sounds in it. People call it the ' + name + '.');
    toast('cmx', 'A new dialect: the ' + name + '.', 4200); }
}
/* people understand a dialect almost as well as its tongue, and a little through the tongue that shaped it */
{ const old = cmxTalk; cmxTalk = function (a, b) { const ex = e => { const T = e.v.cmxT; if (!T) return null; const k = Object.assign({}, T.know); for (const [d, D] of Object.entries(CMX.dialects || {})) if (k[d]) { k[D.t] = Math.max(k[D.t] || 0, k[d] * .85); k[D.u] = Math.max(k[D.u] || 0, k[d] * .35); } return k; };
    try { const ka = ex(a), kb = ex(b); if (ka && kb) { let best = 0; for (const t in ka) if (kb[t]) best = Math.max(best, Math.min(ka[t], kb[t])); return best / 100; } } catch (_) {} return old.apply(this, arguments); }; }
/* dialect speakers, heard as you pass: the official tongue with the old one showing through */
function culBark() {
  if (performance.now() < CUL.barkT || inMenu) return; CUL.barkT = performance.now() + 26000 + Math.random() * 20000;
  const ds = villagers().filter(e => !e.dead && e.v.cmxT && Math.hypot(e.x - P.x, e.z - P.z) < 16 && Object.keys(e.v.cmxT.know).some(k => CMX.dialects && CMX.dialects[k] && e.v.cmxT.know[k] >= 40)); if (!ds.length) return;
  const e = cmxPick(ds), d = Object.keys(e.v.cmxT.know).find(k => CMX.dialects && CMX.dialects[k] && e.v.cmxT.know[k] >= 40), D = CMX.dialects[d];
  const H = CMP_HELLO[D.t] || CMP_HELLO.castilian, uP = Object.entries(CUL_P).find(([k]) => CUL_TONGUE_OF(k) === D.u), fill = uP ? uP[1].fill : '';
  npcSay(e, H[0].replace(/[.?!]$/, '') + (fill ? ', ' + fill : '') + (H[0].match(/[?!]$/) || ['.'])[0] + ' (' + D.name + ')', 3800);
}

/* ---------- faith in mixed and ruled towns: outward conversion, syncretism, the mother's faith ---------- */
function culFaithDaily(V) {
  const byWard = {};
  for (const e of V) { const [hx, hz] = homeOf(e), off = culFaithOff(hx, hz); if (!off) continue; const mine = cmxFaithOf(e); if (culCompat(mine, off)) continue; /* a devotion the official faith accepts is not a second faith */
    /* outward conversion under an official faith: the public faith changes, the old one is kept at home (nepantla) */
    const core = culP(culRaised(e)).core.includes('faith'); e.v.cmx = e.v.cmx || {};
    if (!e.v.cmx.outward && Math.random() < (core ? .004 : .012)) { e.v.cmx.outward = off; const mk = off === 'church' ? culMask(mine) : null; cmxLog('faith', e.v.name + ' goes to ' + (off === 'church' ? 'Mass' : 'the holy days of ' + cmxFaithName(off)) + ' now' + (mk ? ', ' + mk : '') + ', and keeps ' + cmxFaithName(mine) + ' at home.'); }
    if (e.v.cmx.outward) { const wid = wardIdAt(hx, hz) || 0; const k = [off, mine].sort().join('+'); ((byWard[wid] ||= {})[k] ||= []).push(e); } }
  /* enough people living in the middle for a year, and the two faiths grow into one devotion (Chaxiraxi into Candelaria) */
  for (const [wid, M] of Object.entries(byWard)) for (const [k, L] of Object.entries(M)) { const key = 'syn|' + wid + '|' + k; const D = CUL.dia[key] = CUL.dia[key] || { days: 0 }; if (L.length < 5) continue; D.days += Object.values(CMX.brother || {}).some(B => B.ward === +wid) ? 2 : 1; /* the brotherhoods are where the new devotions take shape */
    if (D.days < 32 || (CMX.synFaith || {})[k]) continue; const [a, b] = k.split('+');
    let id = CUL_SYNK[k], find = ''; if (id) { try { const G = FAITH118[CUL_F118[id]]; find = (G && G.find) || ''; } catch (_) {} }
    else { const f = cmxNewFaith({ name: cmxFaithName(a).replace(/ \(.*\)/, '') + ' and ' + cmxFaithName(b).replace(/ \(.*\)/, ''), beliefs: ['feast'], roots: [a, b], mark: '☾', col: '#d8c38a', holy: 7, syn: true }); id = f.id; }
    (CMX.synFaith ||= {})[k] = id;
    for (const e of L) { e.v.cmx.faith0 = cmxFaithOf(e); e.v.cmx.faith = id; e.v.cmx.outward = null; }
    cmxLog('faith', culIn(+wid) + ', ' + cmxFaithName(a) + ' and ' + cmxFaithName(b) + ' have grown into one devotion: ' + cmxFaithName(id) + '. ' + (find || 'The friar calls it a local custom and lets it be.')); toast('cmx', 'A devotion is born: ' + cmxFaithName(id) + '.', 4200); }
  /* and the rulers take it up too: the island's own devotion becomes everyone's (Ortiz: every side changes) */
  for (const [pair, id] of Object.entries(CMX.synFaith || {})) { const roots = pair.split('+'); for (const e of V) { const f0 = cmxFaithOf(e); if (!roots.includes(f0) || f0 === id || Math.random() > .002) continue; if (f0 === 'church' && (CUL_COMPAT.church || []).includes(id)) { if (!(e.v.cmx && e.v.cmx.devotion)) { (e.v.cmx ||= {}).devotion = id; } continue; } /* a Catholic who takes up Our Lady of the Ash is still a Catholic: it is a devotion, not a new faith */ { e.v.cmx = e.v.cmx || {}; e.v.cmx.faith0 = cmxFaithOf(e); e.v.cmx.faith = id; } } }
}

/* ---------- when a tongue is gone from a place, some of its words stay ---------- */
function culTongueDeath(V) {
  const first = {}; for (const e of V) { const t = e.v.cmxT.first; first[t] = (first[t] || 0) + 1; }
  for (const t of ['keilan', 'saro', 'talo', 'hiromb', 'bigbaka', 'french', 'english']) { const had = CUL.keptWords[t]; const alive = first[t] || 0, knows = V.filter(e => (e.v.cmxT.know[t] || 0) >= 50).length;
    if (!had && alive === 0 && knows <= 2 && CUL.seen && CUL.seen[t] >= 3 && !(CMX.ritual || {})[t]) { CUL.keptWords[t] = dayCount; const words = t === 'keilan' ? 'keila, tamo, aulin, ulun, mavi' : t === 'saro' ? 'ndoli, faayi, nyiri' : t === 'talo' ? 'àlóbe, kùlo' : t === 'hiromb' ? 'malon, kalëm' : t === 'bigbaka' ? 'gbaka, kasol' : t === 'french' ? 'bon, foyer, mon ami' : 'well, friend';
      cmxLog('tongue', 'Nobody here grows up speaking ' + (CMX_TONGUE[t] || t) + ' any more. Its words stay in the mouths of those who replaced it: ' + words + '. And in the names of places.'); }
    CUL.seen = CUL.seen || {}; CUL.seen[t] = Math.max(CUL.seen[t] || 0, alive); }
}

/* ---------- births: generation, the tongue they grow up in, their name, the mother's faith ---------- */
{ const old = cmxChild; cmxChild = function (a, b, o) { const kid = old.apply(this, arguments); try { if (!kid || !kid.v || !kid.v.cmx) return kid;
    const mom = cmxSexOf(a) === 'f' ? a : b, dad = mom === a ? b : a; const momE = mom === 'player' ? null : mom, dadE = dad === 'player' ? null : dad;
    const gen = Math.max(momE ? culGen(momE) : 1, dadE ? culGen(dadE) : 1) + 1; kid.v.cmx.gen = gen;
    const [hx, hz] = homeOf(kid), O = culOfficial(hx, hz), C = culCulture(hx, hz), T = cmpT(kid), wid = wardIdAt(hx, hz) || 0;
    const famT = momE && momE.v.cmxT ? momE.v.cmxT.first : T.first; T.home = famT; /* the mother's tongue is the home tongue */
    if (dadE && dadE.v.cmxT) T.know[dadE.v.cmxT.first] = Math.max(T.know[dadE.v.cmxT.first] || 0, 70);
    { const nd = Object.entries(CMX.dialects || {}).find(([, D]) => D.norm && D.ward === wid && O.includes(D.t) && famT === D.t); if (nd) { T.first = nd[0]; T.know[nd[0]] = 100; T.know[famT] = Math.max(T.know[famT] || 0, 85); } }
    if (O.length && !O.includes(famT)) { const t = O[0], d = Object.entries(CMX.dialects || {}).find(([, D]) => D.t === t && (D.u === famT || D.u === (CMX.dialects[famT] || {}).u) && (D.ward === wid || !D.ward)), keepCore = culP(culRaised(kid)).core.includes('tongue') && (cmxLawAt(hx, hz).tongue || {})[t] !== 'forced';
      if (d) { T.first = d[0]; T.know[d[0]] = 100; T.know[t] = Math.max(T.know[t] || 0, 85); T.know[famT] = gen >= 3 ? 35 : 80; }
      else if (gen >= 3 && !keepCore) { T.first = t; T.know[t] = 100; T.know[famT] = 30; } /* the grandchildren: the official tongue, with fragments of the old one */
      else { T.know[t] = Math.max(T.know[t] || 0, gen >= 3 ? 75 : 60); } }
    /* names: the official culture names the newborn; the family name stays */
    if (C && C !== culRaised(kid)) { const given = cmxName(C, sexOf(kid), 'off' + kid.v.dna.uid).split(' ')[0], parts = kid.v.name.split(' '); kid.v.cmx.ownName = kid.v.name; kid.v.name = given + (parts.length > 1 ? ' ' + parts.slice(1).join(' ') : ''); }
    /* faith: in mixed homes, mostly the mother's (and a devotion born here, if the family keeps it) */
    const fm = momE ? cmxFaithOf(momE) : null, fd = dadE ? cmxFaithOf(dadE) : null; if (fm || fd) { const f = fm && fd && fm !== fd ? (Math.random() < .65 ? fm : fd) : (fm || fd); const syn = fm && fd && fm !== fd && (CMX.synFaith || {})[[fm, fd].sort().join('+')]; kid.v.cmx.faith = syn && Math.random() < .5 ? syn : f; }
  } catch (err) { culErr('birth', err); } return kid; }; }
/* spawned and arrived people are the first generation; the Keilan dress as the island does */
{ const old = cmxIdentity; cmxIdentity = function (e, raised) { const r = old.apply(this, arguments); try { e.v.cmx.gen = e.v.cmx.gen || 1; const T = e.v.cmxT; if (T && !T.home) T.home = T.first; culDress(e); } catch (_) {} return r; }; }

/* ---------- clothes: every people dresses its own way; a person of several peoples wears something of each ----------
   Jessie, 30 Nov: "each group has their own distinct clothing style; mixed groups should be wearing a little bit of everything
   from each culture they belong to". The clothes already exist: the Originals' island wear ([ISLANDWEAR v117], dn.islandBorn115),
   each mainland people's cloth and the Bigbaka, Ladino, Vaana Nasi and Meiskeila dresses ([ISLANDWEAR v118], dn.main118), and the
   Keistila mixed dress (dn.mix118). Creative's people never switched them on, so everyone wore the same random tunic. Now each
   person's ancestry picks the dress (official culture overrides it in public); the European peoples, who had no dress of their own,
   get period dress from the existing garments: Castilian dark wool, the sayo and the white toca; French blues and greens, the
   cotehardie and the chaperon; English russet and green, the hood and the straw hat, aprons. Mixed Europeans take garments from each side. */
/* Jessie's wardrobe plates, "Esmaru: Those Who Come Home 1449 Wardrobe" (30 Nov 2026): six working-day presets for the European settlers,
   with their sRGB base colours. Castile: the muleteer (tawny belted wool tunic over a dark jubón, dark calzas, soft red-brown cap,
   low shoes) and the market seller (madder saya, white linen toca, narrow girdle). Normandy: the orchard worker (blue-grey cotte,
   brown hood with its shoulder cape, grey hose) and the cider seller (green gown, unbleached apron, kerchief). England: the wharf
   labourer (grey short gown, dark doublet, red hose, wool cap) and the market trader (blue kirtle, short pale apron, kerchief).
   The plate colours join the game's dye list (graded like the others); each slot keeps the plate most of the time and varies within
   the same people's palette otherwise ("occupation, season and household means as variation controls"). */
function culDye(hex, name) { const c = [1, 3, 5].map(k => parseInt(hex.slice(k, k + 2), 16) / 255), warm = [.45, .38, .28], l = c[0] * .3 + c[1] * .59 + c[2] * .11; const v = c.map((x, j) => { const y = (l + (x - l) * .85) * .97; return +(y + (warm[j] - y) * .06).toFixed(3); });
  const at = DYE_NAMES.indexOf(name); if (at >= 0) return at; DYES.push(v); DYE_NAMES.push(name); return DYES.length - 1; }
const WD = { tawny: culDye('#966935', 'Tawny'), saya: culDye('#934638', 'Saya madder'), capR: culDye('#87513A', 'Cap russet'), calzas: culDye('#494442', 'Calzas grey'), toca: culDye('#E7DFD2', 'Toca linen'),
  cotte: culDye('#526575', 'Cotte blue'), gownG: culDye('#686849', 'Orchard green'), hoodB: culDye('#483A32', 'Hood brown'), apronU: culDye('#C6B9A3', 'Unbleached linen'), hoseG: culDye('#67635A', 'Hose grey'),
  gownE: culDye('#827A6E', 'Wharf grey'), kirtle: culDye('#374F6D', 'Kirtle blue'), hoseR: culDye('#873F37', 'Hose red'), doublet: culDye('#463E3B', 'Doublet brown'), apronP: culDye('#DFD6C5', 'Pale linen') };
const CUL_EURO = {
  castilian: { m: { top: ['tunic'], topC: [WD.tawny, WD.tawny, WD.capR, 2], bottom: ['hose'], botC: [WD.calzas, WD.calzas, 15], head: ['cap', 'cap', 'none'], headC: [WD.capR, WD.capR, WD.tawny], accC: [15, 2], cloak: .12, belt: 1, shoeC: [2, 15] },
    f: { top: ['gown', 'gown', 'kirtle'], topC: [WD.saya, WD.saya, WD.capR, 10], bottom: ['skirt'], botC: [WD.saya, WD.calzas], head: ['veil'], headC: [WD.toca], accC: [15, 2], cloak: .08, belt: 1, shoeC: [2, 15] } },
  french: { m: { top: ['tunic'], topC: [WD.cotte, WD.cotte, WD.hoseG, 6], bottom: ['hose'], botC: [WD.hoseG, WD.hoseG, WD.hoodB], head: ['hood', 'hood', 'chaperon'], headC: [WD.hoodB, WD.hoodB, WD.cotte], accC: [WD.hoodB, 15], cloak: .08, belt: 1, shoeC: [WD.hoodB, 2] },
    f: { top: ['gown', 'gown', 'dress'], topC: [WD.gownG, WD.gownG, WD.cotte, 9], bottom: ['skirt'], botC: [WD.gownG], head: ['coif', 'coif'], headC: [WD.apronU, WD.toca], accC: [WD.apronU], apron: .85, cloak: .06, shoeC: [WD.hoodB, 2] } },
  english: { m: { top: ['tunic', 'tunic', 'vest'], topC: [WD.gownE, WD.gownE, WD.doublet, 1], bottom: ['hose'], botC: [WD.hoseR, WD.hoseR, WD.doublet], head: ['cap', 'cap', 'straw'], headC: [WD.kirtle, WD.doublet, 5], accC: [WD.doublet, 15], cloak: .1, belt: 1, shoeC: [WD.doublet, 2], sleeves: 'short' },
    f: { top: ['kirtle', 'kirtle', 'dress'], topC: [WD.kirtle, WD.kirtle, WD.gownE, 3], bottom: ['skirt'], botC: [WD.kirtle], head: ['coif'], headC: [WD.apronP, WD.toca], accC: [WD.apronP], apron: .8, cloak: .06, shoeC: [WD.doublet, 2] } } };
function culEuroOut(dn, nats, fem, seed) {
  const r = cmxR(seed), pk = a => a[Math.floor(r() * a.length) % a.length], side = () => CUL_EURO[pk(nats)][fem ? 'f' : 'm'];
  const out = randomOutfits(fem), ev = out.everyday; const A = side(), B = side(), C = side(); /* each slot from one side: a little of each */
  ev.top = pk(A.top); ev.topC = pk(A.topC); ev.bottom = pk(B.bottom); ev.botC = pk(B.botC); ev.head = pk(C.head); ev.headC = pk(C.headC); ev.cloak = r() < A.cloak; ev.apron = r() < (B.apron || 0); ev.sleeves = 'long';
  ev.accC = pk((ev.apron ? B : A).accC || [2]); ev.belt = !!(A.belt || ev.apron); ev.shoes = 'shoes'; ev.shoeC = pk(A.shoeC || [2]); /* low leather shoes, a belt or girdle, the apron in linen */
  for (const k of ['work', 'feast', 'cold']) if (out[k]) Object.assign(out[k], { top: ev.top, topC: k === 'feast' ? ev.topC : out[k].topC ?? ev.topC, bottom: ev.bottom, botC: ev.botC, head: k === 'work' && ev.head === 'veil' ? 'coif' : ev.head, headC: ev.headC });
  if (out.work) out.work.topC = ev.topC; return out;
}
/* the peoples someone belongs to, by blood (a tenth or more) and by how they were raised; communities count as their parent peoples */
function culShares(anc) { const sh = {}; const add = (k, w, d) => { const G = CMX_G[k]; if (!G || d > 3) return; if (G.kind === 'founding') { sh[k] = (sh[k] || 0) + w; return; } const of = G.of || []; for (const q of of) add(q, w / of.length, d + 1); };
  for (const [k, w] of Object.entries(anc || {})) add(k, w, 0); return sh; }
function culFam(k) { return k === 'keilan' ? 'isl' : CUL_EURO[k] ? 'eu' : isw118Three(k) ? 'ma' : null; }
function culSides(e) { const sh = culShares(cmxAncOf(e)), out = new Set(Object.keys(sh).filter(k => sh[k] >= .1)); e.v.cmxShares = sh;
  /* how they were raised adds that culture's families, where blood has not already given one of the same kind */
  const fams = new Set([...out].map(culFam)); for (const k of Object.keys(culShares({ [cmxRaisedOf(e)]: 1 }))) if (!fams.has(culFam(k))) out.add(k); return out; }
function culDress(e) {
  const dn = e.v && e.v.dna; if (!dn) return; if (e.v.castId112 && campaignOn70()) return; /* the story's own cast dress as written */
  let sides = culSides(e); const [hx, hz] = homeOf(e), C = culCulture(hx, hz); if (C && !sides.has(C)) { const cs = culSides({ v: { cmx: { anc: { [C]: 1 }, raised: C } } }); sides = cs.size ? cs : sides; } /* in public, the official culture's dress */
  const eu = [...sides].filter(k => CUL_EURO[k]), ma = [...sides].filter(k => isw118Three(k)), isl = sides.has('keilan');
  const shr = e.v.cmxShares || {}, origin = ma.length ? ma.slice().sort((a, b) => (shr[b] || 0) - (shr[a] || 0))[0] : 'ndasaro', fem = (dn.frame ?? .5) < .5;
  let st = null, mix = 0, island = false;
  if (isl && eu.length && ma.length) st = 'meiskeila'; else if (isl && ma.length) st = 'forest'; else if (eu.length && ma.length) st = 'ladino'; else if (isl && eu.length) mix = 1; else if (ma.length) st = cmxHeld(e) ? 'bigbaka' : (ma.length > 1 ? 'ladino' : 'homeland'); else if (isl) island = true;
  /* the mainland peoples and their communities keep the brief's own states (homeland, ladino, the held, Vaana Nasi's forest dress,
     Meiskeila); the island-wear hook that sets them runs with combat, which Creative's peaceful towns rarely start, so it is read here */
  let mk = null; if (e.v.p118 && typeof isw118MainState === 'function') { try { const M = isw118MainState(e); if (M) { mk = [M.st, M.origin, M.rank, M.home, M.mourn, M.fest, M.holy, M.field].join('|'); st = M.st; } } catch (_) {} }
  const sig = [st, origin, mix, island, eu.sort().join('+'), mk].join('|'); e.v.cmxDress = sig; if (dn.cmxDressSig === sig) return; dn.cmxDressSig = sig;
  if (eu.length && !st && !island) dn.out = culEuroOut(dn, eu, fem, 'dress' + dn.uid);
  dn.islandBorn115 = island; dn.mix118 = mk && st === 'mixmain' ? 1 : mix; if (mk) dn.main118 = mk; else if (st) dn.main118 = [st, origin, '', 0, 0, 0, 0, 0].join('|'); else delete dn.main118;
  dn._v = (dn._v || 0) + 1;
}
/* the game's own dress rules (the Crown's bands, the mainland states) keep running for everyone else; Creative's people dress by the above */
{ const old = idn118Dress; idn118Dress = function (e) { if (isCreative() && e && e.v && e.v.cmxDress) return; return old.apply(this, arguments); }; }

/* ---------- the town grows in the official culture's style where one is set ---------- */
{ const old = cmxGrowStep; cmxGrowStep = function () { const C = (cmxLaw().culture && cmxLaw().culture !== 'none') ? cmxLaw().culture : null; if (!C) return old.apply(this, arguments); const keep = CMX.placed; const st = culP(C).style; const id = { keilan: 'isl_round', french: 'french1', english: 'english1', castilian: 'castile1' }[st] || 'castile1'; CMX.placed = { [id]: 1 }; try { return old.apply(this, arguments); } finally { CMX.placed = keep; } }; }
/* a building placed by growth inside a ward with its own culture is swapped for one of that culture before it rises */
{ const old = placeBP; placeBP = function (type, rot, cx, cz, opts) { try { if (isCreative() && opts && opts.quiet && CMP.bulk) { const wid = wardIdAt(cx, cz), C = wid && CMX.wardLaw && CMX.wardLaw[wid] && CMX.wardLaw[wid].culture; if (C && C !== 'inherit' && C !== 'none') { const L = CUL_HOUSES[culP(C).style]; const d0 = BP_DEF[type]; if (L && d0 && ['home', 'isl'].includes(d0.cat) && !L.includes(type)) { const t2 = cmxPick(L); for (let r = 0; r < 4; r++) { let s = null; try { s = bpSite(t2, r, cx, cz); } catch (_) {} if (s && s.ok) { type = t2; rot = r; break; } } } } } } catch (_) {} return old.call(this, type, rot, cx, cz, opts); }; }

/* ---------- the census and a person's page show all this ---------- */
const CUL_ACC = { integration: 'Both ways (integrated)', assimilation: 'Took up the official (assimilated)', separation: 'Kept apart (separated)', marginal: 'Between worlds (marginalised)' };
{ const old = cmxCensus; cmxCensus = function () { const r = old.apply(this, arguments); try { const box = document.querySelector('#screen .cmx120'); if (!box) return r; const V = villagers().filter(e => !e.dead); const c = {}; for (const e of V) { const s = e.v.cmx && e.v.cmx.acc; if (s) c[s] = (c[s] || 0) + 1; }
    const two = V.filter(e => e.v.cmxT && Object.values(e.v.cmxT.know).filter(n => n >= 50).length > 1).length; const d = document.createElement('div');
    d.innerHTML = '<h3>How people live with the law</h3><p class="small">' + (Object.keys(c).length ? Object.entries(c).sort((a, b) => b[1] - a[1]).map(([k, n]) => n + ' ' + CUL_ACC[k]).join(' · ') : 'No official tongue yet.') + '. ' + two + ' speak two tongues or more.</p>' +
      (Object.keys(CMX.dialects || {}).length ? '<h3>Dialects born here</h3><p class="small">' + Object.values(CMX.dialects).map(D => cmxH(D.name) + ' (' + cmxH(CMX_TONGUE[D.t] || D.t) + ' with ' + cmxH(CMX_TONGUE[D.u] || D.u) + ' in it, day ' + D.day + ')').join(' · ') + '</p>' : '') +
      (Object.keys(CMX.brother || {}).length ? '<h3>Brotherhoods</h3><p class="small">' + Object.values(CMX.brother).map(B => cmxH(B.name) + ' (' + culScopeName(B.ward) + ', day ' + B.day + ', ' + V.filter(e => e.v.cmx && e.v.cmx.brother && e.v.cmx.brother.startsWith(B.people + '|')).length + ' members)').join(' · ') + '</p>' : '') + (Object.keys(CMX.ritual || {}).length ? '<h3>Tongues kept in song</h3><p class="small">' + Object.keys(CMX.ritual).map(t => cmxH(CMX_TONGUE[t] || t)).join(' · ') + '</p>' : '') +
      ((CMX.towns || []).length ? '<h3>Towns founded by those who left</h3><p class="small">' + CMX.towns.map(t => cmxH(t.name) + ' (' + t.n + ' ' + cmxH((CMX_G[t.people] || { n: t.people }).n) + ', day ' + t.day + ')').join(' · ') + '</p>' : '');
    const lb = document.createElement('div'); lb.className = 'row'; lb.innerHTML = '<button class="btn cmxb">Line up a sample here</button>'; lb.firstChild.onclick = ev => { ev.stopPropagation(); closePanel(); cmpLineup(12); }; d.prepend(lb);
    const h = box.querySelector('h3'); if (h) h.before(d); else box.appendChild(d); culTop(); } catch (err) { culErr('census', err); } return r; }; }
{ const old = cmxPersonPanel; cmxPersonPanel = function (e) { const r = old.apply(this, arguments); try { const box = document.querySelector('#screen .cmx120'); if (!box || !e.v.cmx) return r; const v = e.v, p = document.createElement('p'); p.className = 'small';
    p.innerHTML = '<b>Generation:</b> ' + (culGen(e) === 1 ? 'came here' : culGen(e) === 2 ? 'born here, to newcomers' : 'grandchild of newcomers or more') + (v.cmx.acc ? ' · <b>Lives with the law:</b> ' + cmxH(CUL_ACC[v.cmx.acc]) : '') + (v.cmx.outward ? ' · <b>In public:</b> ' + cmxH(cmxFaithName(v.cmx.outward)) + ', <b>at home:</b> ' + cmxH(cmxFaithName(cmxFaithOf(e))) : v.cmx.private ? ' · keeps their faith in private' : '') + (v.cmx.devotion ? ' · devoted to ' + cmxH(cmxFaithName(v.cmx.devotion)) : '') + (v.cmx.ownName ? ' · <b>Named by the official culture; family call them:</b> ' + cmxH(v.cmx.ownName) : '') + (v.cmx.town ? ' · founded ' + cmxH(v.cmx.town) : '');
    const ps = box.querySelectorAll('p.small'); (ps[2] || ps[ps.length - 1] || box).after(p); culTop(); } catch (err) { culErr('person', err); } return r; }; }

/* maps zoom to where people live (a town of 150 used to be a dozen dots on the whole island), name the wards and towns, and keep the key beside the map */
cmxMapPanel = function (layer, whole) {
  const V = ents.filter(e => !e.dead && (e.type === 'villager' && e.v || ['wanderer', 'husk', 'burster'].includes(e.type)));
  cmxRender('Maps', () => '<div class="row">' + [['culture', 'Peoples'], ['tongue', 'First tongues'], ['faith', 'Faiths'], ['acc', 'Living with the law'], ['mood', 'Mood & unrest'], ['danger', 'Danger']].map(([k, n]) => cx(n, () => cmxMapPanel(k, whole), layer === k)).join('') + cx(whole ? 'Whole island' : 'Where people live', () => cmxMapPanel(layer, !whole), true) + '</div><div style="display:flex;gap:.6rem;align-items:flex-start"><canvas id="cmxMapCv" width="520" height="520" style="width:min(calc(100vh - 175px),58vw);margin:0;flex:none"></canvas><p class="small" id="cmxMapKey" style="flex:1;margin:0"></p></div>', cmxBack);
  try { const cv = document.getElementById('cmxMapCv'), g = cv.getContext('2d'), W = 520;
    let x0 = 0, z0 = 0, sz = Math.max(SX, SZ); const ppl = V.filter(e => e.type === 'villager');
    if (!whole && ppl.length) { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const e of ppl) { a = Math.min(a, e.x); b = Math.min(b, e.z); c = Math.max(c, e.x); d = Math.max(d, e.z); } const m = 14; sz = Math.max(40, c - a + m * 2, d - b + m * 2); x0 = clamp((a + c) / 2 - sz / 2, 0, Math.max(0, SX - sz)); z0 = clamp((b + d) / 2 - sz / 2, 0, Math.max(0, SZ - sz)); }
    const k = W / sz, X = x => (x - x0) * k, Z = z => (z - z0) * k;
    try { const T = map8Terrain(); g.drawImage(T, x0 / SX * T.width, z0 / SZ * T.height, sz / SX * T.width, sz / SZ * T.height, 0, 0, W, W); } catch (_) { g.fillStyle = '#2a2418'; g.fillRect(0, 0, W, W); } g.fillStyle = '#0007'; g.fillRect(0, 0, W, W);
    /* wards and the towns people founded */
    try { const acc = {}; for (let z = Math.floor(z0); z < Math.min(SZ, z0 + sz); z += 3) for (let x = Math.floor(x0); x < Math.min(SX, x0 + sz); x += 3) { const id = dist[x + z * SX]; if (!id) continue; const q = acc[id] ||= { x: 0, z: 0, n: 0 }; q.x += x; q.z += z; q.n++; g.fillStyle = '#c9a24f22'; g.fillRect(X(x), Z(z), 3 * k, 3 * k); }
      g.font = 'bold 15px Georgia'; g.textAlign = 'center'; for (const [id, q] of Object.entries(acc)) { const w = wardById(+id); if (!w || q.n < 4) continue; g.fillStyle = '#000a'; g.fillText(w.name, X(q.x / q.n) + 1, Z(q.z / q.n) + 1); g.fillStyle = '#f3e6c8'; g.fillText(w.name, X(q.x / q.n), Z(q.z / q.n)); } } catch (_) {}
    const key = {}, keys = []; const val = e => layer === 'culture' ? cmxRaisedOf(e) : layer === 'tongue' ? (e.v.cmxT ? e.v.cmxT.first : 'castilian') : layer === 'faith' ? cmxFaithOf(e) : layer === 'acc' ? (e.v.cmx && e.v.cmx.acc) || 'none' : null;
    const ACOL = { integration: '#60c060', assimilation: '#6f8fd0', separation: '#e0a030', marginal: '#e04030', none: '#888' };
    for (const e of V) { let col = null; const j = ((e.v && e.v.dna && e.v.dna.uid) || 7) % 97, jx = (j % 9 - 4) * .45, jz = (Math.floor(j / 9) % 9 - 4) * .45;
      if (e.type === 'villager') { if (layer === 'mood') { const m = e.v.mood ?? 60; col = m < 30 ? '#e04030' : m < 50 ? '#e0a030' : '#60c060'; } else if (layer === 'danger') col = e.v.hybrid120 ? '#d0d0ff' : cmxHeld(e) ? '#e0a030' : null; else if (layer === 'acc') { const q = val(e); if (!(q in key)) { key[q] = keys.length; keys.push(q); } col = ACOL[q]; } else { const q = val(e); if (!(q in key)) { key[q] = keys.length; keys.push(q); } col = cmxColOf(q, key[q]); } }
      else if (layer === 'danger') col = '#ffffff';
      if (col) { g.fillStyle = col; g.beginPath(); g.arc(X(e.x + jx), Z(e.z + jz), Math.max(2.6, Math.min(5, k * .9)), 0, 6.283); g.fill(); } }
    g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(X(P.x), Z(P.z), 7, 0, 6.283); g.stroke();
    const cnt = q => ppl.filter(e => val(e) === q).length;
    const K = document.getElementById('cmxMapKey'); if (K) K.innerHTML = (layer === 'mood' ? 'Green content · amber unhappy · red miserable (riots when a ward stays red, if Unrest is on).' : layer === 'danger' ? 'White: Pale Ones · pale blue: hybrids · amber: people held.' : keys.map((q, i) => '<span style="color:' + (layer === 'acc' ? ACOL[q] : cmxColOf(q, i)) + '">●</span> ' + cmxH(layer === 'tongue' ? (CMX_TONGUE[q] || q) : layer === 'faith' ? cmxFaithName(q) : layer === 'acc' ? ((CUL_ACC[q] || 'no tongue law')) : (CMX_G[q] || { n: q }).n) + ' ' + cnt(q)).join('<br>')) + '<br>○ you · ' + ppl.length + ' people' + (whole ? '' : ' (zoomed to where they live)');
  } catch (err) { culErr('map', err); }
};
/* every Creative panel opens at its top (the pad focus used to scroll the first button into view and hide the summary) */
function culTop() { const box = document.querySelector('#screen .cmx120'); if (!box) return; const f = () => { try { const b = box.querySelector('.cmxb'); if (b && typeof padFocus === 'function' && PAD.on) padFocus(b); } catch (_) {} box.scrollTop = 0; }; f(); setTimeout(f, 0); setTimeout(f, 80); }
{ const old = cmxPanel; cmxPanel = function () { const r = old.apply(this, arguments); try { culTop(); } catch (_) {} return r; }; }

/* ---------- one people's tongue, another's culture, a third's faith (Jessie: "an island that speaks Keilan, Bigbaka culture,
   Catholic"). From what really happened in such places:
   - brotherhoods: under an official Church, peoples of another culture organised as Catholic brotherhoods under a saint
     (cofradías; in Cuba the cabildos de nación, from 1568), and inside them kept their own culture, songs and gods; the Church
     oversaw them, neighbours complained about the drums, and it was within them that the new syncretic religions took shape.
     Seville had a brotherhood for its Black residents, Our Lady of the Angels, from about 1393, the island's own era
   - a borrowed tongue becomes everyone's: Paraguay speaks Guaraní across its peoples, Catholic since the Jesuit missions, with
     the mixed register Jopara; the Garifuna, of African descent, speak the Arawakan tongue of the island people they joined,
     keep an African-rooted culture and are mostly Catholic with their own ancestor rites (the dugu); German rulers spread
     Swahili, a coastal people's tongue, inland as the language of schools and offices
   - a tongue nobody speaks at home can live on in songs and prayers: Lucumí, from Yoruba, is the ritual language of Santería
   ---------- */
const CUL_SAINT = { keilan: 'Our Lady of the Ash', keistila: 'Our Lady of the Ash', nasi: 'Our Lady of the Angels', meiskeila: 'Meis Inu', bigbaka: 'Our Lady of the Angels', ndasaro: 'Our Lady of the Angels', talowe: 'Our Lady of the Angels', hirombe: 'Our Lady of the Angels', ladino: 'Our Lady of the Angels', french: 'Saint Louis', english: 'Saint George', foyeila: 'Saint Louis' };
function culBrotherDaily(V) {
  const groups = {};
  for (const e of V) { if ((e.v.age ?? 30) < 16) continue; const [hx, hz] = homeOf(e); if (culFaithOff(hx, hz) !== 'church') continue; const me = culRaised(e), P0 = culP(me), C = culCulture(hx, hz); if (P0.faith === 'church' || C === me) continue; /* settlers of the Church need no brotherhood; every other people under it does */ const wid = wardIdAt(hx, hz) || 0; (groups[me + '|' + wid] ||= []).push(e); }
  for (const [key, L] of Object.entries(groups)) { const B = (CMX.brother ||= {})[key]; const [me, wid] = key.split('|');
    if (!B) { if (L.length < 6) continue; const nm = 'the Brotherhood of ' + (CUL_SAINT[me] || 'Our Lady of the Angels') + ' of the ' + ((CMX_G[me] || { n: me }).n) + ' nation' + (+wid ? ' in ' + culScopeName(+wid) : ''); CMX.brother[key] = { name: nm, people: me, ward: +wid, day: dayCount };
      cmxLog('culture', culIn(+wid) + ', the ' + ((CMX_G[me] || { n: me }).n) + ' found ' + nm + '. The friar blesses it and sits in on its meetings. What they sing after he leaves is their own business.'); toast('cmx', 'A brotherhood: ' + nm + '.', 4200); }
    for (const e of L) { e.v.cmx.brother = key; if (!e.v.cmx.outward && cmxFaithOf(e) !== 'church') e.v.cmx.outward = 'church'; }
    if (dayCount % 14 === 0 && CMX.brother[key]) { for (const e of L) cmxMood(e, 2); if (Math.random() < .25) cmxLog('feast', CMX.brother[key].name[0].toUpperCase() + CMX.brother[key].name.slice(1) + ' dances through ' + (+wid ? culScopeName(+wid) : 'the streets') + ' behind its saint, with drums. A neighbour complains to the alcalde about the noise.'); } }
}
/* a borrowed tongue becomes the town's own: when those who learned it far outnumber those born to it, their way of speaking it is
   how every child speaks it, the tongue's own people's children too */
function culNormDaily(V) {
  for (const [id, D] of Object.entries(CMX.dialects || {})) { if (D.norm) continue; let l1 = 0, l2 = 0; for (const e of V) { const [hx, hz] = homeOf(e); if ((wardIdAt(hx, hz) || 0) !== D.ward) continue; const T = e.v.cmxT; if (T.first === D.t) l1++; else if (T.first === id || (T.know[id] || 0) >= 40) l2++; }
    if (l2 >= 6 && l2 >= l1 * 2) { D.norm = dayCount; cmxLog('dialect', 'The ' + D.name.replace(/^the /, '') + ' is simply how ' + culScopeName(D.ward) + ' talks now, ' + (CMX_TONGUE[D.t] || D.t) + ' children included. The old ' + (CMX_TONGUE[D.t] || D.t) + ' speakers say the young speak it wrong; the young say it is theirs.'); } }
}
/* the tongue of a culture can outlive daily use as the tongue of its songs and prayers */
function culRitualDaily(V) {
  const first = {}; for (const e of V) first[e.v.cmxT.first] = 1;
  for (const [k, P0] of Object.entries(CUL_P)) { const t = CUL_TONGUE_OF(k); if (first[t] || (CMX.ritual || {})[t] || !(CUL.seen && CUL.seen[t] >= 3)) continue;
    const kept = Object.values(CMX.brother || {}).some(B => CUL_TONGUE_OF(B.people) === t) || cmxLaw().culture === k || Object.values(CMX.wardLaw || {}).some(w => w.culture === k);
    if (!kept) continue; (CMX.ritual ||= {})[t] = dayCount; cmxLog('tongue', 'Nobody grows up speaking ' + (CMX_TONGUE[t] || t) + ' at home any more, but it is still sung: the ' + ((CMX_G[k] || { n: k }).n) + ' songs, the prayers at a grave, the words of a feast. Children learn them by heart without knowing every word.'); }
  for (const t of Object.keys(CMX.ritual || {})) for (const e of V) { const r = culRaised(e); if (CUL_TONGUE_OF(r) === t || (e.v.cmx && e.v.cmx.brother && CUL_TONGUE_OF(e.v.cmx.brother.split('|')[0]) === t)) e.v.cmxT.know[t] = Math.max(e.v.cmxT.know[t] || 0, 25); }
}

/* ---------- the map: fitted to where people live, wards and towns named, the key beside it ---------- */
cmxMapPanel = function (layer, whole) {
  layer = layer || 'culture'; CUL.mapWhole = whole != null ? whole : !!CUL.mapWhole;
  cmxRender('Maps', () => '<div class="row">' + [['culture', 'Peoples'], ['tongue', 'First tongues'], ['faith', 'Faiths'], ['mood', 'Mood'], ['acc', 'Living with the law'], ['danger', 'Danger']].map(([k, n]) => cx(n, () => cmxMapPanel(k), layer === k)).join('') + cx(CUL.mapWhole ? 'Whole island' : 'Where people live', () => cmxMapPanel(layer, !CUL.mapWhole), CUL.mapWhole) + '</div><div style="display:flex;gap:.6rem;align-items:flex-start"><canvas id="cmxMapCv" width="640" height="640" style="width:min(calc(100vh - 150px),60vw);margin:0;flex:none"></canvas><p class="small" id="cmxMapKey" style="margin:0;flex:1;line-height:1.6"></p></div>', cmxBack);
  try { const cv = document.getElementById('cmxMapCv'), g = cv.getContext('2d'), W = cv.width; const V = villagers().filter(e => !e.dead && e.v);
    let x0 = 0, z0 = 0, size = Math.max(SX, SZ);
    if (!CUL.mapWhole && V.length) { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const e of V) { a = Math.min(a, e.x); b = Math.min(b, e.z); c = Math.max(c, e.x); d = Math.max(d, e.z); } size = Math.max(48, c - a, d - b) + 24; x0 = clamp((a + c) / 2 - size / 2, 0, Math.max(0, SX - size)); z0 = clamp((b + d) / 2 - size / 2, 0, Math.max(0, SZ - size)); }
    const k = W / size, X = x => (x - x0) * k, Z = z => (z - z0) * k;
    try { const T = map8Terrain(); g.drawImage(T, x0 / SX * T.width, z0 / SZ * T.height, size / SX * T.width, size / SZ * T.height, 0, 0, W, W); } catch (_) { g.fillStyle = '#2a2418'; g.fillRect(0, 0, W, W); }
    g.fillStyle = '#0005'; g.fillRect(0, 0, W, W);
    /* wards and the towns people founded, named where they are */
    const wc = {}; for (let z = Math.floor(z0); z < Math.min(SZ, z0 + size); z += 3) for (let x = Math.floor(x0); x < Math.min(SX, x0 + size); x += 3) { const id = dist[x + z * SX]; if (id) { const q = wc[id] ||= [0, 0, 0]; q[0] += x; q[1] += z; q[2]++; } }
    g.font = 'bold ' + Math.round(W / 34) + 'px Georgia'; g.textAlign = 'center'; for (const [id, q] of Object.entries(wc)) { const w = wardById(+id); if (!w || q[2] < 4) continue; const x = X(q[0] / q[2]), z = Z(q[1] / q[2]); g.fillStyle = '#000a'; g.fillText(w.name, x + 1.5, z - 14 + 1.5); g.fillStyle = '#f3e6c8'; g.fillText(w.name, x, z - 14); }
    const key = {}, keys = []; const val = e => layer === 'culture' ? cmxRaisedOf(e) : layer === 'tongue' ? (e.v.cmxT ? e.v.cmxT.first : 'castilian') : layer === 'faith' ? cmxFaithOf(e) : layer === 'acc' ? ((e.v.cmx && e.v.cmx.acc) || 'none') : null;
    const r = Math.max(3, Math.min(7, k * 1.1));
    for (const e of ents) { if (e.dead) continue; let col = null;
      if (e.type === 'villager' && e.v) { if (layer === 'mood') { const m = e.v.mood ?? 60; col = m < 30 ? '#e04030' : m < 50 ? '#e0a030' : '#60c060'; } else if (layer === 'danger') col = e.v.hybrid120 ? '#d0d0ff' : cmxHeld(e) ? '#e0a030' : null; else { const v = val(e); if (!(v in key)) { key[v] = keys.length; keys.push(v); } col = layer === 'acc' ? ({ integration: '#60c060', assimilation: '#6f8fd0', separation: '#e0a030', marginal: '#e04030', none: '#999' })[v] : cmxColOf(v, key[v]); } }
      else if (layer === 'danger' && ['wanderer', 'husk', 'burster'].includes(e.type)) col = '#ffffff';
      if (!col) continue; const u = (e.v && e.v.dna && e.v.dna.uid) || 1, jx = ((u * 9301) % 7 - 3) * r * .35, jz = ((u * 4919) % 7 - 3) * r * .35; /* people at one door are spread a little, so a crowd reads as a crowd */
      g.fillStyle = col; g.beginPath(); g.arc(X(e.x) + jx, Z(e.z) + jz, r, 0, 6.283); g.fill(); }
    g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.beginPath(); g.arc(X(P.x), Z(P.z), r + 4, 0, 6.283); g.stroke();
    const cnt = {}; for (const e of V) { const v = val(e); if (v != null) cnt[v] = (cnt[v] || 0) + 1; }
    const K = document.getElementById('cmxMapKey'); if (K) K.innerHTML = layer === 'mood' ? 'Green: content<br>Amber: unhappy<br>Red: miserable (a ward that stays red riots, if Unrest is on)' : layer === 'danger' ? 'White: Pale Ones<br>Pale blue: hybrids<br>Amber: people held' : keys.map((v, i) => '<span style="color:' + (layer === 'acc' ? ({ integration: '#60c060', assimilation: '#6f8fd0', separation: '#e0a030', marginal: '#e04030', none: '#999' })[v] : cmxColOf(v, i)) + '">●</span> ' + cmxH(layer === 'tongue' ? (CMX_TONGUE[v] || v) : layer === 'faith' ? cmxFaithName(v) : layer === 'acc' ? (CUL_ACC[v] || 'No tongue law') : (CMX_G[v] || { n: v }).n) + ' · ' + (cnt[v] || 0)).join('<br>') + '<br>○ you';
  } catch (err) { culErr('map', err); }
};

/* ---------- hooks: the day, the frame, the jump, save and load ---------- */
{ const old = cmxLawDaily; cmxLawDaily = function () { const r = old.apply(this, arguments); try { culDaily(); } catch (err) { culErr('daily', err); } return r; }; }
HH.on('tick:after', function () { try { if (cmxOn()) culBark(); } catch (_) {} }, { id: 'tick@creative1201culture', owner: 'lead', order: 120110 });
HH.on('extSave:filter', function (d) { try { if (d && d.cmx120) d.cmx120.culture = { dialects: CMX.dialects || null, towns: CMX.towns || null, synFaith: CMX.synFaith || null, brother: CMX.brother || null, ritual: CMX.ritual || null, leave: CUL.leave, dia: CUL.dia, kept: CUL.keptWords, seen: CUL.seen || {} }; } catch (err) { culErr('save', err); } return d; }, { id: 'extSave@creative1201culture', owner: 'lead', order: 120110 });
HH.on('extLoad:after', function (d) { try { const S = d && d.cmx120 && d.cmx120.culture; CMX.dialects = (S && S.dialects) || null; CMX.towns = (S && S.towns) || null; CMX.synFaith = (S && S.synFaith) || null; CMX.brother = (S && S.brother) || null; CMX.ritual = (S && S.ritual) || null; CUL.leave = (S && S.leave) || []; CUL.dia = (S && S.dia) || {}; CUL.keptWords = (S && S.kept) || {}; CUL.seen = (S && S.seen) || {};
  for (const [id, D] of Object.entries(CMX.dialects || {})) CMX_TONGUE[id] = D.name; } catch (err) { culErr('load', err); } }, { id: 'extLoad@creative1201culture', owner: 'lead', order: 120110 });
{ const old = resetTown; resetTown = function () { const r = old.apply(this, arguments); try { Object.assign(CMX, { dialects: null, towns: null, synFaith: null, brother: null, ritual: null }); Object.assign(CUL, { leave: [], dia: {}, keptWords: {}, seen: {} }); for (const k of Object.keys(CMX_TONGUE)) if (/^d_/.test(k)) delete CMX_TONGUE[k]; } catch (_) {} return r; }; }
/* the jump report lists dialects, devotions, towns and lost tongues too */
{ const old = cmpYearsPanel; cmpYearsPanel = function (R) { if (R && R.log) { R.log = R.log.map(q => ['dialect', 'town', 'leave'].includes(q.k) || (q.k === 'faith' && /devotion|grown into/.test(q.t)) ? Object.assign({}, q, { k: q.k === 'faith' ? 'culture' : 'community' }) : q); } return old.apply(this, arguments); }; }
/* ===================== [CREATIVE CULTURE v120.1] END ===================== */
/* ===================== [CREATIVE RULE v120.1] BEGIN (owner lead) =====================
   Jessie, 30 Nov 2026: who rules the island is the player's choice in Creative: the Crown of Castile (canon), an independent
   island, the Keilan hearths, France or England. A crown is pressure, not a lock: it sets the island's dominant tongue, culture and
   faith and sends tithe collectors, inspectors and friars; going against it angers it, and an angry crown sends soldiers. Rule
   can be changed in the law book any time, and it changes in play too: the island rises for its freedom, the hearths take the
   vale back, another crown lands. The dominant tongue pulls everyone gently by prestige (work, trade, the courts), law or no law.
   Debug: window.CMX120.rule. Save: d.cmx120.rule. */
const RUL_W = {
  castile: { n: 'The Crown of Castile', short: 'Castile', tongue: 'castilian', culture: 'castilian', faith: 'church', crown: true, ship: { castilian: 100 }, seat: 'Seville' },
  free: { n: 'An independent island', short: 'Free', tongue: null, culture: null, faith: null, crown: false },
  hearths: { n: 'The Keilan hearths', short: 'The hearths', tongue: 'keilan', culture: 'keilan', faith: 'keilan', crown: false },
  france: { n: 'The Crown of France', short: 'France', tongue: 'french', culture: 'french', faith: 'church', crown: true, ship: { french: 100 }, seat: 'Rouen' },
  england: { n: 'The Crown of England', short: 'England', tongue: 'english', culture: 'english', faith: 'church', crown: true, ship: { english: 100 }, seat: 'Bristol' } };
function rulR() { return CMX.rule || (CMX.rule = { who: 'castile', anger: 0, grief: 0, since: dayCount, last: {} }); }
function rulW() { return RUL_W[rulR().who] || RUL_W.castile; }
window.CMX120.rule = () => CMX.rule;
function rulErr(w, err) { try { cmxErr('rule:' + w, err); } catch (_) {} }
/* the island's dominant tongue: the ruler's, or for a free island whatever the island law made official first */
function rulTongue() { const W = rulW(); if (W.tongue) return W.tongue; const o = Object.entries(cmxLaw().tongue || {}).find(([, s]) => s === 'official' || s === 'forced'); return o ? o[0] : null; }
function rulSet(who, why) {
  const R = rulR(), old = R.who, W = RUL_W[who]; if (!W) return; R.who = who; R.since = dayCount; R.anger = 0; R.grief = Math.max(0, (R.grief || 0) * .3);
  const L = cmxLaw(); L.tongue = L.tongue || {};
  for (const k of Object.keys(L.tongue)) if (L.tongue[k] === 'official') L.tongue[k] = 'allowed';
  if (W.tongue) L.tongue[W.tongue] = 'official'; if (W.culture) L.culture = W.culture; L.ofaith = W.faith || 'none';
  if (who === 'hearths') L.land = 'respected';
  cmxLog('rule', (why ? why + ' ' : '') + (who === 'free' ? 'The island answers to no crown now. Its law is its own.' : W.n + ' rules the island now' + (W.tongue ? ': ' + (CMX_TONGUE[W.tongue] || W.tongue) + ' at court and in the market, ' + ((CMX_G[W.culture] || {}).n || '') + ' ways in public' : '') + '.'));
  toast('cmx', (who === 'free' ? 'An independent island.' : W.n + ' rules the island.'), 3600);
  if (W.tongue) try { culQueueLeave(0, 'tongue', W.tongue); } catch (_) {} if (old !== who) try { cmxLawToGame('tongue'); } catch (_) {}
}

/* ---------- the crown's wishes, and its patience ---------- */
function rulDefiance() { const W = rulW(), L = cmxLaw(), out = []; if (!W.crown) return out;
  const offs = Object.entries(L.tongue || {}).filter(([, s]) => s === 'official' || s === 'forced').map(([t]) => t); /* a plain island with no tongue law does not defy anyone */
  if (W.tongue && offs.length && !offs.includes(W.tongue)) out.push(['tongue', 'the island made ' + offs.map(t => CMX_TONGUE[t] || t).join(' and ') + ' its tongue, not ' + (CMX_TONGUE[W.tongue] || W.tongue)]);
  if (W.culture && L.culture && L.culture !== 'none' && L.culture !== W.culture) out.push(['culture', 'the island does not keep ' + ((CMX_G[W.culture] || {}).n || '') + ' ways']);
  if (L.slavery === 'abolished') out.push(['slavery', 'slavery abolished without leave']); if (L.casta === 'abolished') out.push(['casta', 'the casta books closed']);
  if (L.newFaith === 'protected' && Object.keys(CMX.faiths || {}).length) out.push(['faith', 'new faiths protected']); if (W.faith && L.ofaith && L.ofaith !== 'none' && L.ofaith !== W.faith) out.push(['ofaith', cmxFaithName(L.ofaith) + ' made the island’s faith']);
  if (Object.values(CMX.wardLaw || {}).some(w => w.free)) out.push(['free', 'a free ward']);
  if ((cmxLaw().tongue || {})[W.tongue] === 'banned') out.push(['ban', 'the crown’s own tongue banned']); return out; }
function rulMood() { const R = rulR(), a = R.anger || 0; return a < 20 ? 'calm' : a < 45 ? 'watchful' : a < 70 ? 'angry' : 'at war with the island'; }
function rulDaily() {
  const R = rulR(), W = rulW(), V = villagers().filter(e => !e.dead && e.v); if (!V.length) return;
  /* prestige: the dominant tongue gets you work, trade and a hearing at court, so everyone picks some up */
  const dom = rulTongue(); if (dom) for (const e of V) { const T = e.v.cmxT; if (!T || T.first === dom) continue; const age = e.v.age ?? 30, [hx, hz] = homeOf(e); const own = culOfficial(hx, hz).length && !culOfficial(hx, hz).includes(dom) ? .5 : 1; T.know[dom] = Math.min(100, (T.know[dom] || 0) + (age < 14 ? 1.5 : .4) * own * (1 - (T.know[dom] || 0) / 140)); }
  if (W.crown) {
    const D = rulDefiance(); R.anger = clamp((R.anger || 0) + (D.length ? D.length * .35 : -.25), 0, 100);
    /* the tithe, every month: a tenth of the food store goes to the crown */
    if (dayCount - (R.last.tithe ?? -99) >= 32) { R.last.tithe = dayCount; let took = 0; for (const k of ['bread', 'wheat', 'fish', 'stew', 'cooked_meat']) { const n = Math.floor((town.stock[k] || 0) * .1); if (n > 0) { town.stock[k] -= n; took += n; } }
      for (const e of V) cmxMood(e, -1); R.grief = (R.grief || 0) + 3; cmxLog('crown', 'The tithe collector for ' + W.n + ' takes ' + (took ? took + ' measures of food' : 'what little there is') + ' for ' + W.seat + '.'); }
    /* an inspector when the crown is uneasy */
    if (R.anger >= 25 && dayCount - (R.last.insp ?? -99) >= 48) { R.last.insp = dayCount; cmxLog('crown', 'An inspector from ' + W.seat + ' walks the town with a clerk. He writes down: ' + (D.map(d => d[1]).join('; ') || 'nothing much') + '.'); R.grief += 2; }
    if (Object.keys(CMX.faiths || {}).length && dayCount - (R.last.friar ?? -99) >= 64) { R.last.friar = dayCount; cmxLog('crown', 'A friar arrives from ' + W.seat + ' to ask about the new devotions.'); }
    /* soldiers: the crown takes its law back */
    if (R.anger >= 70 && dayCount - (R.last.troops ?? -99) >= (R.anger >= 90 ? 16 : 40)) { R.last.troops = dayCount; rulTroops('enforce'); }
    /* grievances under a crown: tithes, forced tongues, forced baptism, the casta books, slavery */
    const L = cmxLaw(); R.grief += (Object.values(L.tongue || {}).includes('forced') ? .3 : 0) + (L.faith === 'forced' ? .3 : 0) + (L.casta === 'kept' ? .1 : 0) + (L.slavery === 'allowed' && V.some(cmxHeld) ? .2 : 0) - .15;
  } else R.grief = Math.max(0, (R.grief || 0) - .3);
  R.grief = clamp(R.grief || 0, 0, 200);
  rulTurns(V);
}
function rulTroops(kind) { const R = rulR(), W = rulW(); if (!W.crown) return; const [x, z] = cmxLanding(); CMP.bulk = true; let n = 0;
  try { const M = Object.assign(cmxMixDefault(), { shares: W.ship, cls: 'noble', age: [20, 40], tree: null, sex: 'm' }); for (let i = 0; i < [0, 3, 6, 12][CMX.dial || 2]; i++) { const e = cmxSpawn(M, x, z, { r: 5 }); if (e && e.v) { e.v.cmx.soldier = W.short; e.v.job = e.v.job || null; n++; } } } finally { CMP.bulk = false; }
  if (kind === 'enforce') { const L = cmxLaw(); if (W.tongue) L.tongue[W.tongue] = 'official'; if (W.culture) L.culture = W.culture; if (L.slavery === 'abolished') { L.slavery = 'allowed'; try { cmxLawToGame('slavery', 'allowed'); } catch (_) {} } R.anger = 35;
    cmxLog('crown', n + ' soldiers of ' + W.n + ' come ashore. The crier reads the old law again in the square: ' + (CMX_TONGUE[W.tongue] || '') + ' and ' + ((CMX_G[W.culture] || {}).n || '') + ' ways. Nobody cheers.'); toast('cmx', 'Soldiers of ' + W.short + ' land and restore the crown’s law.', 4200); }
  return n; }

/* ---------- rule changes in play ---------- */
function rulTurns(V) {
  const R = rulR(), W = rulW(); const adults = V.filter(e => (e.v.age ?? 30) >= 16), unhappy = adults.filter(e => (e.v.mood ?? 60) < 40).length;
  /* a revolt for freedom: grievances piled up and enough people unhappy */
  if (W.crown && R.grief >= 100 && adults.length >= 20 && unhappy / adults.length > .3 && !R.revolt) { R.revolt = { day: dayCount }; cmxLog('rule', 'The island rises against ' + W.n + '. The tithe barn burns; the clerk is put on a boat.'); toast('cmx', 'The island rises against ' + W.short + '!', 4200); }
  if (R.revolt && dayCount - R.revolt.day >= 8) { const troops = rulTroops('war') || 1, p = clamp(unhappy / (unhappy + troops * 4), .1, .9); R.revolt = null; R.grief = 40;
    if (Math.random() < p) rulSet('free', 'The soldiers of ' + W.short + ' are beaten back to their boats.'); else { R.anger = 60; cmxLog('rule', 'The rising is broken. ' + W.n + ' hangs no one this time, and writes every name down.'); for (const e of V) cmxMood(e, -6); } }
  /* the hearths take the vale back: the Keilan are most of the island and have had enough */
  if (R.who !== 'hearths' && dayCount % 8 === 0) { const kei = V.filter(e => ['keilan', 'nasi', 'meiskeila'].includes(cmxRaisedOf(e))); const km = kei.length ? kei.reduce((a, e) => a + (e.v.mood ?? 60), 0) / kei.length : 99;
    if (kei.length >= 12 && kei.length / V.length > .5 && km < 38 && Math.random() < .15) rulSet('hearths', 'The hearths meet at the old tree and decide the vale is theirs again. The keepers walk the boundaries and nobody stops them.'); }
  /* another crown lands, where the island is free or its crown is weak and far */
  if ((R.who === 'free' || (W.crown && R.anger < 10)) && cmxSw().crowns && Math.random() < .004) { const pick = cmxPick(Object.keys(RUL_W).filter(k => RUL_W[k].crown && k !== R.who)); rulClaim(pick); }
}
function rulClaim(who) { const W = RUL_W[who]; if (!W) return; rulSet(who, 'Ships of ' + W.n + ' anchor off the point; a herald reads a claim to the island on the beach.'); rulR().anger = 20; rulTroops('war'); }

/* ---------- the law book: who rules, at the top of the island page; the island's official tongues and culture are its dominant ones ---------- */
{ const old = cmxLawPanel; cmxLawPanel = function (wid) { const r = old.apply(this, arguments); try { if (wid) return r; const box = document.querySelector('#screen .cmx120'); if (!box) return r; const R = rulR(), W = rulW();
    for (const h of box.querySelectorAll('h3')) { if (h.textContent === 'Official tongues') h.textContent = 'Dominant tongue(s) of the island'; if (h.textContent === 'Official culture') h.textContent = 'Dominant culture of the island'; if (h.textContent === 'Official faith') h.textContent = 'Dominant faith of the island'; }
    const d = document.createElement('div'); d.innerHTML = '<h3>Who rules the island</h3><p class="small">' + cmxH(W.n) + (W.crown ? '. The crown is ' + rulMood() + (rulDefiance().length ? ' (' + rulDefiance().map(x => x[1]).join('; ') + ')' : '') + '. It sends a tithe collector every month and soldiers when it loses patience.' : R.who === 'hearths' ? '. Hearth land is theirs by use; settlers live as guests.' : '. No crown: the island’s law is yours alone.') + (R.revolt ? ' <b>The island is in revolt.</b>' : '') + '</p>';
    const row = document.createElement('div'); row.className = 'row'; for (const [k, X] of Object.entries(RUL_W)) { const b = document.createElement('button'); b.className = 'btn cmxb' + (R.who === k ? ' on' : ''); b.textContent = X.short; b.onclick = ev => { ev.stopPropagation(); if (R.who !== k) rulSet(k); cmxLawPanel(null); }; row.appendChild(b); } d.appendChild(row);
    box.prepend(d); culTop(); } catch (err) { rulErr('panel', err); } return r; }; }
/* events: a crown claims the island; switches: other crowns may come */
CMX_SW.crowns = ['Other crowns', 'Where the island is free, or its crown far and careless, another crown may land and claim it.'];
{ const old = cmxEventsPanel; cmxEventsPanel = function () { const r = old.apply(this, arguments); try { const box = document.querySelector('#screen .cmx120'); if (!box) return r; const d = document.createElement('div'); d.innerHTML = '<h3>Rule</h3>'; const row = document.createElement('div'); row.className = 'row';
    const add = (label, fn) => { const b = document.createElement('button'); b.className = 'btn cmxb'; b.textContent = label; b.onclick = ev => { ev.stopPropagation(); closePanel(); fn(); }; row.appendChild(b); };
    for (const k of ['castile', 'france', 'england']) if (rulR().who !== k) add(RUL_W[k].short + ' lands and claims the island', () => rulClaim(k));
    if (rulW().crown) { add('The island rises', () => { const R = rulR(); R.grief = Math.max(R.grief || 0, 100); R.revolt = { day: dayCount }; cmxLog('rule', 'The island rises against ' + rulW().n + '.'); toast('cmx', 'The island rises!', 3000); }); add('The crown sends soldiers', () => rulTroops('enforce')); }
    d.appendChild(row); box.appendChild(d); } catch (err) { rulErr('events', err); } return r; }; }
/* the census says who rules */
{ const old = cmxCensus; cmxCensus = function () { const r = old.apply(this, arguments); try { const box = document.querySelector('#screen .cmx120'); const p = box && box.querySelector('p.small'); if (p) p.insertAdjacentHTML('afterbegin', '<b>' + cmxH(rulW().n) + '.</b> '); } catch (_) {} return r; }; }
/* the hearths' rule: settlers are guests, and feel it until they speak Keilan */
function rulHearthDaily() { if (rulR().who !== 'hearths') return; for (const e of villagers()) { if (e.dead || !e.v) continue; const r = cmxRaisedOf(e); if (['castilian', 'french', 'english'].includes(r) && !((e.v.cmxT && e.v.cmxT.know.keilan) >= 50)) cmxMood(e, -.2); if (['keilan', 'nasi', 'meiskeila'].includes(r)) cmxMood(e, .3); } }

{ const old = cmxLawDaily; cmxLawDaily = function () { const r = old.apply(this, arguments); try { rulDaily(); rulHearthDaily(); } catch (err) { rulErr('daily', err); } return r; }; }
HH.on('extSave:filter', function (d) { try { if (d && d.cmx120) d.cmx120.rule = CMX.rule || null; } catch (_) {} return d; }, { id: 'extSave@creative1201rule', owner: 'lead', order: 120120 });
HH.on('extLoad:after', function (d) { try { CMX.rule = (d && d.cmx120 && d.cmx120.rule) || null; } catch (_) {} }, { id: 'extLoad@creative1201rule', owner: 'lead', order: 120120 });
{ const old = resetTown; resetTown = function () { const r = old.apply(this, arguments); try { CMX.rule = null; } catch (_) {} return r; }; }
/* the jump report lists changes of rule and the crown's visits that mattered */
{ const old = cmpYearsPanel; cmpYearsPanel = function (R) { if (R && R.log) R.log = R.log.map(q => q.k === 'rule' || (q.k === 'crown' && /soldiers/.test(q.t)) ? Object.assign({}, q, { k: 'community' }) : q); return old.apply(this, arguments); }; }
CMP_HUBD['Law book'] = 'Who rules the island, its dominant tongue and culture, and each ward’s own law.';
/* ===================== [CREATIVE RULE v120.1] END ===================== */
/* ===================== [CREATIVE WARDROBE v120.1] BEGIN (owner lead) =====================
   Jessie, 30 Nov 2026: "add as much detail to the clothing as you can, make each individual clothing item so they can be taken on
   and off". Every European settler now owns their garments as separate pieces, in dressing order, after her 1449 wardrobe plates:
   body linen (camisa, chemise, smock), the fitted layer (jubón, doublet), legwear (calzas, hose, stockings), the outer garment
   (tunic, cotte, short gown, saya, gown, kirtle), headwear (cap, hood, toca, kerchief), belt or girdle, apron, shoes, and a cloak
   where they have one. What shows is worked out from what is still on: take the tunic off and the doublet shows, then the linen,
   then skin; a woman's long gown covers her stockings. The island and mainland dress ([ISLANDWEAR v117/118]) comes apart the same
   way, piece by piece (the tamarco, the shawl, the over-skirt, beads, the head-wrap). Interact with anyone in Creative for Clothes;
   your own are on the Creator's wheel. Saved on the person's DNA (dn.wear120, dn.iswOff120). */
const WR_NAMES = {
  castilian: { m: [['linen', 'Camisa and bragas', 'linen', WD.toca], ['fit', 'Jubón', 'fulled wool', WD.doublet], ['legs', 'Calzas', 'wool twill', WD.calzas], ['outer', 'Belted tunic', 'fulled wool', WD.tawny, 'tunic'], ['head', 'Soft cap', 'fulled wool', WD.capR, 'cap'], ['belt', 'Leather belt', 'leather', 15], ['shoes', 'Low shoes', 'leather', 2]],
    f: [['linen', 'Camisa', 'linen', WD.toca], ['legs', 'Wool stockings', 'wool twill', WD.calzas], ['outer', 'Saya', 'fulled wool', WD.saya, 'gown'], ['head', 'Toca', 'linen', WD.toca, 'veil'], ['belt', 'Narrow girdle', 'leather', 15], ['shoes', 'Low shoes', 'leather', 2]] },
  french: { m: [['linen', 'Chemise and braies', 'linen', WD.apronU], ['fit', 'Doublet', 'fulled wool', WD.doublet], ['legs', 'Hose', 'wool twill', WD.hoseG], ['outer', 'Cotte', 'fulled wool', WD.cotte, 'tunic'], ['head', 'Hood', 'fulled wool', WD.hoodB, 'hood'], ['belt', 'Belt', 'leather', WD.hoodB], ['shoes', 'Low shoes', 'leather', WD.hoodB]],
    f: [['linen', 'Chemise', 'linen', WD.apronU], ['legs', 'Wool stockings', 'wool twill', WD.hoseG], ['outer', 'Wool gown', 'fulled wool', WD.gownG, 'gown'], ['apron', 'Linen apron', 'unbleached linen', WD.apronU], ['head', 'Kerchief', 'linen', WD.apronU, 'coif'], ['shoes', 'Low shoes', 'leather', WD.hoodB]] },
  english: { m: [['linen', 'Shirt and braies', 'linen', WD.apronP], ['fit', 'Doublet', 'fulled wool', WD.doublet], ['legs', 'Hose', 'wool twill', WD.hoseR], ['outer', 'Short gown', 'fulled wool', WD.gownE, 'tunic'], ['head', 'Wool cap', 'fulled wool', WD.kirtle, 'cap'], ['belt', 'Belt', 'leather', WD.doublet], ['shoes', 'Low shoes', 'leather', WD.doublet]],
    f: [['linen', 'Smock', 'linen', WD.apronP], ['legs', 'Gartered stockings', 'wool twill', WD.doublet], ['outer', 'Blue kirtle', 'fulled wool', WD.kirtle, 'kirtle'], ['apron', 'Short apron', 'linen', WD.apronP], ['head', 'Kerchief', 'linen', WD.apronP, 'coif'], ['shoes', 'Low shoes', 'leather', WD.doublet]] } };
const WR_ORDER = ['linen', 'legs', 'fit', 'outer', 'belt', 'apron', 'head', 'shoes', 'cloak'];
/* a wardrobe from the outfit someone already wears (the player, the cast, anyone the plates don't cover) */
function wrFromOut(dn) { const o = (dn.out && dn.out.everyday) || {}, fem = (dn.frame ?? .5) < .5, I = [];
  I.push({ s: 'linen', n: fem ? 'Chemise' : 'Shirt and drawers', m: 'linen', c: 0, on: true });
  if (o.bottom && o.bottom !== 'none' && o.bottom !== 'skirt') I.push({ s: 'legs', n: o.bottom === 'hose' ? 'Hose' : 'Trousers', m: 'wool', c: o.botC ?? 1, on: true, t: o.bottom });
  if (o.top && !['bare', 'shirt', 'chemise'].includes(o.top)) I.push({ s: 'outer', n: ({ tunic: 'Tunic', vest: 'Vest', dress: 'Dress', gown: 'Gown', robe: 'Robe', kirtle: 'Kirtle', cotehardie: 'Cotehardie', surcoat: 'Surcoat' })[o.top] || 'Outer garment', m: 'wool', c: o.topC ?? 1, on: true, t: o.top });
  if (o.head && o.head !== 'none') I.push({ s: 'head', n: ({ coif: 'Coif', cap: 'Cap', hood: 'Hood', veil: 'Veil', straw: 'Straw hat', chaperon: 'Chaperon', wreath: 'Wreath', circlet: 'Circlet', kettle: 'Kettle helm', crown: 'Crown' })[o.head] || 'Headwear', m: o.head === 'straw' ? 'straw' : 'cloth', c: o.headC ?? 14, on: true, t: o.head });
  if (o.belt) I.push({ s: 'belt', n: 'Belt', m: 'leather', c: o.accC ?? 2, on: true }); if (o.apron) I.push({ s: 'apron', n: 'Apron', m: 'linen', c: o.accC ?? 14, on: true });
  if (o.cloak) I.push({ s: 'cloak', n: 'Cloak', m: 'wool', c: o.accC ?? 2, on: true }); if (o.shoes && o.shoes !== 'bare') I.push({ s: 'shoes', n: o.shoes === 'boots' ? 'Boots' : 'Shoes', m: 'leather', c: o.shoeC ?? 2, on: true, t: o.shoes });
  return I; }
/* a settler's own pieces, from the plates, varied a little per person within their people's palette (and from each side if mixed) */
function wrFromPlate(dn, nats, seed) { const r = cmxR(seed), fem = (dn.frame ?? .5) < .5, pk = a => a[Math.floor(r() * a.length) % a.length];
  const bySlot = {}; for (const nat of nats) for (const [s, n, m, c, t] of WR_NAMES[nat][fem ? 'f' : 'm']) (bySlot[s] ||= []).push({ s, n, m, c, t, nat });
  const I = []; for (const s of WR_ORDER) { const L = bySlot[s]; if (!L) continue; const it = Object.assign({}, pk(L), { on: true });
    if (s === 'outer' || s === 'head') { const pal = CUL_EURO[it.nat][fem ? 'f' : 'm']; if (r() < .3) it.c = pk(s === 'outer' ? pal.topC : pal.headC); } I.push(it); }
  if (r() < .12) I.push({ s: 'cloak', n: 'Wool cloak', m: 'fulled wool', c: pk([WD.hoodB, WD.calzas, 10]), on: true });
  return I; }
/* what shows, from what is on */
function wrCompose(dn) {
  const I = dn.wear120; if (!I) return null; const fem = (dn.frame ?? .5) < .5, on = s => I.find(x => x.s === s && x.on); const base = (dn.out && dn.out.everyday) || randomOutfits(fem).everyday;
  for (const x of I) if (x.s === 'linen') x.on = true; /* the body linen stays on: nobody is drawn bare under it */
  const o = Object.assign({}, base), outer = on('outer'), fit = on('fit'), lin = on('linen'), legs = on('legs'), head = on('head'), belt = on('belt'), apron = on('apron'), shoes = on('shoes'), cloak = on('cloak');
  if (outer) { o.top = outer.t || (fem ? 'gown' : 'tunic'); o.topC = outer.c; o.sleeves = 'long'; } else if (fit) { o.top = 'vest'; o.topC = fit.c; o.sleeves = 'long'; } else if (lin) { o.top = fem ? 'chemise' : 'shirt'; o.topC = lin.c; o.sleeves = 'long'; } else { o.top = 'bare'; o.sleeves = 'short'; }
  const long = ['dress', 'gown', 'robe', 'chemise', 'kirtle'].includes(o.top);
  o.bottom = fem ? (long ? 'skirt' : legs ? 'hose' : 'none') : (legs ? (legs.t || 'hose') : 'none'); o.botC = fem && long ? o.topC : legs ? legs.c : o.botC;
  o.head = head ? (head.t || 'coif') : 'none'; if (head) o.headC = head.c;
  o.belt = !!belt; o.apron = !!apron; o.cloak = !!cloak; o.accC = apron ? apron.c : fit && !outer ? (lin ? lin.c : o.accC) : belt ? belt.c : cloak ? cloak.c : o.accC;
  o.shoes = shoes ? (shoes.t || 'shoes') : 'bare'; if (shoes) o.shoeC = shoes.c;
  if (S.cloth117 !== false && !dn.islandBorn115 && !dn.main118 && !dn.mix118) { /* the hanging parts are cloth now: the body keeps the fitted top (a tunic opens at the throat on the jubón), legwear, headwear */
    if (outer) { o.top = fem ? 'shirt' : 'vest'; o.topC = outer.c; o.accC = fit ? fit.c : lin ? lin.c : o.accC; }
    o.bottom = legs ? (legs.t || 'hose') : fem ? 'hose' : 'none'; o.botC = legs ? legs.c : (outer ? outer.c : o.botC); if (fem && !legs) o.botC = outer ? outer.c : lin ? lin.c : o.botC;
    o.apron = false; o.cloak = false; o.belt = !!belt || !!apron; if (belt) o.accC = outer && fit ? fit.c : belt.c; }
  return o;
}
function wrApply(dn) { const o = wrCompose(dn); if (!o) return; dn.out = dn.out || {}; dn.out.everyday = o; for (const k of ['work', 'feast', 'cold']) dn.out[k] = Object.assign({}, o, k === 'work' && !o.apron && o.top !== 'bare' ? {} : {}); dn.out.sleep = Object.assign({}, o, { head: 'none', shoes: 'bare', apron: false, cloak: false, belt: false }); dn._v = (dn._v || 0) + 1; }
/* Creative dresses its European settlers from their own wardrobe now */
culEuroOut = function (dn, nats, fem, seed) { if (!dn.wear120 || dn.wear120Nat !== nats.slice().sort().join('+')) { dn.wear120 = wrFromPlate(dn, nats, seed); dn.wear120Nat = nats.slice().sort().join('+'); } const o = wrCompose(dn); const out = randomOutfits(fem); for (const k of Object.keys(out)) out[k] = Object.assign({}, o); out.sleep = Object.assign({}, o, { head: 'none', shoes: 'bare', apron: false, cloak: false, belt: false }); return out; };

/* the island and mainland dress comes apart piece by piece too */
const WR_ISW = { top: 'Top (wrap, band or shift)', chest: 'Chest cloth', skirt: 'Skirt', net: 'Fringed net', over: 'Over-skirt or wrapper', cape: 'Cape (tamarco or fur)', shawl: 'Shawl', belt: 'Belt', beads: 'Beads', headwrap: 'Head-wrap', loin: 'Loincloth', pouch: 'Pouch' };
{ const old = isw117LookOf; isw117LookOf = function (dn) { const R = old.apply(this, arguments); try { const off = dn && dn.iswOff120; if (!R || !off || !Object.keys(off).length) return R; const L = Object.assign({}, R.L); const fx = wrIswFixed(dn, arguments[1]); for (const k of Object.keys(off)) if (off[k] && !fx.includes(k)) { if (k === 'top') L.top = 'bare'; else delete L[k]; } return Object.assign({}, R, { L, key: R.key + ':off' + Object.keys(off).filter(k => off[k]).sort().join(',') }); } catch (_) { return R; } }; }
function wrIswFixed(dn, age) { const fem = (dn.frame ?? .5) < .5, kid = (age ?? 30) < 13; return ['skirt', 'loin'].concat(fem || kid ? ['top', 'chest'] : []); } /* what covers the body stays on */
function wrIswParts(dn, age) { try { const R = isw117LookOf(Object.assign({}, dn, { iswOff120: null }), age); if (!R) return []; const fx = wrIswFixed(dn, age); return Object.keys(WR_ISW).filter(k => R.L[k] && !(k === 'top' && R.L.top === 'bare') && !fx.includes(k)); } catch (_) { return []; } }


/* ---------- the settlers' cloth hangs and swings like the island's: real cloth physics for their garments ----------
   [ISLANDWEAR v117]'s cloth (particles, pins, wind, body collision) already has a wool material. Each settler's outer garment now
   hangs from the belt as cloth (a tunic, cotte or short gown to the knee; a saya, gown or kirtle to the ankle, widening with its gores),
   the apron is its own panel tied at the waist and left free at the sides (as the plates ask), a cloak swings from the shoulders, and
   belt ends and a purse hang at the girdle. The fitted layers (linen, jubón or doublet, hose, sleeves, headwear) stay on the body. */
const WR_TAU = 6.283185;
isw117MakePiece = (old => function (kind, spec, P, opt) { if (kind !== 'apron') return old.apply(this, arguments);
  const K = P.K, O = P.O, TAU = WR_TAU, zc = P.core.cmz; const pc = { kind: 'over', spec, closed: false, C: 0, R: 0, pinB: 0, margin: .022 * K, layer: opt.layer || 2, mat: spec.mat || 'wool' };
  const hang = (prof, y0, y1, th, extra) => { let m = 0; for (let k = 0; k <= 8; k++) { const y = y1 + (y0 - y1) * k / 8; m = Math.max(m, isw117RadDir(prof, y, th)); } return m + extra; };
  const C = opt.C || 9, R = opt.R || 8, w = spec.w || .95; pc.C = C; pc.R = R; const yTop = O[0][1] + .07 * K, yHem0 = isw117LenY(spec.len, P); let rest = new Float32Array(C * R * 3);
  for (let a = 0; a < C; a++) { const th = Math.PI - w / 2 + w * a / (C - 1); /* the front of the body is th = pi */
    for (let r = 0; r < R; r++) { const f = r / (R - 1), y = yTop + (yHem0 - .01 * K * Math.cos((a / (C - 1) - .5) * 3) - yTop) * f, pleat = (a % 2 ? 1 : -1) * .004 * K * f;
      const rad = hang(P.core, yTop, y, th, pc.margin + .012 * K) + .02 * K * f * f + pleat, o = (a * R + r) * 3; rest[o] = Math.sin(th) * rad; rest[o + 1] = y; rest[o + 2] = zc + Math.cos(th) * rad; } }
  if (!rest) return null;
  const N = pc.C * pc.R; pc.N = N; pc.restM = rest;
  /* pinned top row in the pin bone's space */
  const Ob = O[pc.pinB]; pc.pinL = new Float32Array(pc.C * 3); pc.pinIdx = new Int32Array(pc.C);
  for (let a = 0; a < pc.C; a++) { const i = a * pc.R; pc.pinIdx[a] = i; pc.pinL[a * 3] = rest[i * 3] - Ob[0]; pc.pinL[a * 3 + 1] = rest[i * 3 + 1] - Ob[1]; pc.pinL[a * 3 + 2] = rest[i * 3 + 2] - Ob[2]; }
  pc.inv = new Float32Array(N).fill(1); for (let a = 0; a < pc.C; a++) pc.inv[a * pc.R] = 0;
  /* constraints: structure (along and across), shear, and bend (every second particle) */
  const I = [], Rr = [], Kk = [], id = (a, r) => (((a % pc.C) + pc.C) % pc.C) * pc.R + r, d3 = (i, j) => Math.hypot(rest[i * 3] - rest[j * 3], rest[i * 3 + 1] - rest[j * 3 + 1], rest[i * 3 + 2] - rest[j * 3 + 2]);
  const add = (i, j, k) => { I.push(i, j); Rr.push(d3(i, j)); Kk.push(k); };
  const stiff = pc.mat === 'hide' ? 1 : pc.mat === 'fur' ? .95 : pc.mat === 'hair' ? .9 : pc.mat === 'brocade' ? .93 : pc.mat === 'bark' ? .95 : pc.mat === 'wool' ? .9 : .85, bend = pc.mat === 'hide' ? .45 : pc.mat === 'fur' ? .35 : pc.mat === 'hair' ? .2 : pc.mat === 'brocade' ? .3 : pc.mat === 'bark' ? .35 : pc.mat === 'wool' ? .28 : .18;
  const amax = pc.closed ? pc.C : pc.C - 1;
  for (let a = 0; a < pc.C; a++) for (let r = 0; r < pc.R; r++) {
    if (r + 1 < pc.R) add(id(a, r), id(a, r + 1), 1);
    if (a < amax) { add(id(a, r), id(a + 1, r), stiff * (pc.kind === 'hair' ? .6 : 1));
      if (r + 1 < pc.R) { add(id(a, r), id(a + 1, r + 1), stiff * .6); add(id(a + 1, r), id(a, r + 1), stiff * .6); } }
    if (r + 2 < pc.R) add(id(a, r), id(a, r + 2), bend);
    if (a + 1 < amax && pc.C > 4) add(id(a, r), id(a + 2, r), bend * (pc.mat === 'hide' ? .3 : .12)); }
  pc.cI = new Int32Array(I); pc.cR = new Float32Array(Rr); pc.cK = new Float32Array(Kk);
  /* tethers: a particle never ends up further from its pin than the cloth between them allows */
  pc.teth = new Float32Array(N); for (let a = 0; a < pc.C; a++) { let s = 0; for (let r = 1; r < pc.R; r++) { s += d3(id(a, r - 1), id(a, r)); pc.teth[id(a, r)] = s * 1.035; } }
  /* mass and air: thin rush and palm catch the wind most, fur and hide least */
  pc.drag = { rush: 1.15, palm: 1.25, plait: .95, hide: .5, fur: .35, hair: 1.0, brocade: .72, net: 1.05, strip: .9, band: .95, bark: .6, wool: .7 }[pc.mat] || 1; pc.damp = { hide: .975, fur: .97, hair: .965, brocade: .978, bark: .976, wool: .978 }[pc.mat] || .982;
  pc.p = new Float32Array(N * 3); pc.q = new Float32Array(N * 3); pc.sideK = new Int16Array(N).fill(-1); pc.sideA = new Float32Array(N); pc.sideT = new Uint8Array(N); pc.nrm = new Float32Array(N * 3); pc.ao = new Float32Array(N).fill(1); pc.hit = new Float32Array(N);
  pc.Cv = pc.C + (pc.closed ? 1 : 0); pc.vb = null; pc.ib = null; pc.vd = new Float32Array(pc.Cv * pc.R * 13);
  pc.flip = 1; pc.fresh = true; return pc;
})(isw117MakePiece);
function wrRGB(c, k) { const v = DYES[c] || DYES[1]; return v.map(x => +(x * (k || 1)).toFixed(3)); }
/* the cloth look for a settler, from what they have on */
function wrIswLook(dn, age) {
  const I = dn.wear120; if (!I || dn.islandBorn115 || dn.main118 || dn.mix118 || S.cloth117 === false) return null; const on = s => I.find(x => x.s === s && x.on), fem = (dn.frame ?? .5) < .5, kid = (age ?? 30) < 13;
  const outer = on('outer'), apron = on('apron'), belt = on('belt'), cloak = on('cloak'), L = { settler120: 1 };
  const shade = c => ({ c0: wrRGB(c, 1), c1: wrRGB(c, .86), c2: wrRGB(c, .72), c3: wrRGB(c, .94) });
  if (outer) { const long = ['gown', 'kirtle', 'dress', 'robe'].includes(outer.t) || fem; L.skirt = Object.assign({ len: long ? (kid ? 'calf' : 'ankle') : 'knee', mat: 'wool', tier: 0, fringe: 0, tatter: 0, flare: long ? .085 : .05 }, shade(outer.c)); }
  if (apron) L.apron120 = Object.assign({ len: dn.wear120Nat && dn.wear120Nat.includes('english') && !dn.wear120Nat.includes('french') ? 'thigh' : 'knee', mat: 'wool', w: .95, fringe: 0, tatter: 0 }, shade(apron.c));
  if (belt && !apron) { L.belt = wrRGB(belt.c, 1); L.beltMat = 'hide'; L.beltC1 = wrRGB(belt.c, .8); L.beltC2 = wrRGB(belt.c, .6); L.pouch = !kid && (fem || (Number(dn.uid) % 3 === 0)); }
  if (cloak) L.cape = Object.assign({ kind: 'cloak', mat: 'wool', len: 'knee', open: 1.7, fringe: 0, tatter: 0, pat: 'none', seams: 0 }, shade(cloak.c));
  return Object.keys(L).length > 1 ? L : null; }
{ const old = isw117LookOf; isw117LookOf = function (dn, age) { const R = old.apply(this, arguments); if (R) return R; try { const L = wrIswLook(dn, age); if (!L) return null; const a = Number(age ?? 30), kid = a < 13, fem = (dn.frame ?? .5) < .5;
    return { L, name: null, kid, fem, age: a, key: 'w' + dn.uid + ':' + (dn.wear120 || []).map(x => x.s[0] + (x.on ? 1 : 0) + x.c).join('') + (kid ? ':k' : '') }; } catch (_) { return null; } }; }
{ const old = isw117State; isw117State = function (dn, look, P, actor) { const st = old.apply(this, arguments); try { if (st && look && look.L && look.L.apron120 && !st.apron120) { st.apron120 = true; const pc = isw117MakePiece('apron', look.L.apron120, P, { C: 9, R: look.kid ? 6 : 8, layer: 2 }); if (pc) st.pieces.push(pc); } } catch (_) {} return st; }; }

/* the island-wear hook strips the body to bare skin under any cloth look (the island tops are painted on); a settler keeps their
   fitted clothes on the body under the hanging cloth, so it is told this body is already dressed */
HH.on('buildHuman:before', function (dn, age) { try { if (!dn || dn._isw117Out || !dn.wear120) return; const L = wrIswLook(dn, age); if (L) dn._isw117Out = dn.out; } catch (_) {} }, { id: 'buildHuman@creative1201settler', owner: 'lead', order: -900001 });

/* and the painted surface garments: a settler's body keeps the game's own fitted clothes (the island surfaces would paint skin) */
HH.on('mbGarments:filter', function (G, dn) { try { if (dn) dn._wrG = G; } catch (_) {} return G; }, { id: 'mbGarments@creative1201keep', owner: 'lead', order: -1000, stage: 'mbGarments#islandwear117' });
isw117Surface = (old => function (dn, out, kid, look) { if (look && look.L && look.L.settler120 && dn && dn._wrG) return dn._wrG; return old.apply(this, arguments); })(isw117Surface);

/* ---------- the Clothes panel: every piece, its cloth and colour, on or off ---------- */
function wrPanel(who, back) {
  const isP = who === 'player' || who === P, dn = isP ? playerDNA() : dnaOf(who), name = isP ? (FAM.me || 'You') : who.v.name, age = isP ? (FAM.age || 25) : who.v.age;
  if (!dn) return; if (!dn.wear120 && !(dn.islandBorn115 || dn.main118 || dn.mix118)) { dn.wear120 = wrFromOut(dn); }
  const again = () => wrPanel(who, back);
  cmxRender('Clothes: ' + name, () => { let h = '<p class="small">Each piece comes off and goes back on by itself. What shows is whatever is still on, in dressing order: linen against the skin, then the fitted layer and legwear, then the outer garment, then headwear, belt, apron and shoes.</p>';
    if (dn.wear120) { h += '<h3>Garments</h3>' + WR_ORDER.flatMap(s => dn.wear120.filter(x => x.s === s)).map(it => '<div class="row"><span class="lab" style="min-width:12rem"><span style="color:rgb(' + (DYES[it.c] || [.8, .8, .8]).map(v => Math.round(v * 255)).join(',') + ')">■</span> ' + cmxH(it.n) + ' <small style="opacity:.7">' + cmxH(it.m || '') + (DYE_NAMES[it.c] ? ', ' + cmxH(DYE_NAMES[it.c].toLowerCase()) : '') + '</small></span>' + (it.s === 'linen' ? '<span class="small">stays on</span>' : cx(it.on ? 'On' : 'Off', () => { it.on = !it.on; wrApply(dn); again(); }, it.on)) + '</div>').join('');
      h += '<div class="row">' + cx('Down to the linen', () => { for (const it of dn.wear120) it.on = it.s === 'linen'; wrApply(dn); again(); }) + cx('Dress again', () => { for (const it of dn.wear120) it.on = true; wrApply(dn); again(); }) + '</div>'; }
    const parts = wrIswParts(dn, age); if (parts.length) { const off = dn.iswOff120 || {}; h += '<h3>Island and mainland pieces</h3>' + parts.map(k => '<div class="row"><span class="lab" style="min-width:12rem">' + cmxH(WR_ISW[k]) + '</span>' + cx(off[k] ? 'Off' : 'On', () => { const O = dn.iswOff120 ||= {}; O[k] = !O[k]; dn._v = (dn._v || 0) + 1; again(); }, !off[k]) + '</div>').join('') +
      '<div class="row">' + cx('Take them all off', () => { dn.iswOff120 = Object.fromEntries(parts.map(k => [k, true])); dn._v = (dn._v || 0) + 1; again(); }) + cx('Put them all on', () => { dn.iswOff120 = {}; dn._v = (dn._v || 0) + 1; again(); }) + '</div>'; }
    if (!dn.wear120 && !parts.length) h += '<p class="small">Nothing separate to take off.</p>';
    return h; }, back || cmxBack);
}
HH.on('actionsFor:filter', function (a) { try { if (!isCreative() || CMX.spirit || !Array.isArray(a) || !tgtEnt || tgtEnt.type !== 'villager' || tgtEnt.dead || !tgtEnt.v) return a; const e = tgtEnt; a.push({ n: 'Clothes', ic: '', fn: () => wrPanel(e, closePanel) }); } catch (_) {} return a; }, { id: 'actionsFor@creative1201wardrobe', owner: 'lead', order: 120130 });
CMX_HUB.push(['Your clothes', () => wrPanel('player')]); CMP_HUBD['Your clothes'] = 'Every piece you wear, on or off.';
/* the person page links to their clothes */
{ const old = cmxPersonPanel; cmxPersonPanel = function (e, back) { const r = old.apply(this, arguments); try { const box = document.querySelector('#screen .cmx120'); if (!box) return r; const d = document.createElement('div'); d.className = 'row'; d.innerHTML = '<button class="btn cmxb">Clothes</button>'; d.firstChild.onclick = ev => { ev.stopPropagation(); wrPanel(e, () => cmxPersonPanel(e, back)); }; box.appendChild(d); } catch (_) {} return r; }; }
