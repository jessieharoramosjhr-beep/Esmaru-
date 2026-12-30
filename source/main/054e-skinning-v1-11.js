/* ===================== [SKINNING v1.11] BEGIN (owner claudeA) =====================
   Skinning is a job you do in steps, not a single click. The rabbit follows the way it is done by hand in the field
   (Jessie's reference video): the feet come off at the first joint, then the tail; the skin on the back is pinched up and
   nicked across; two fingers go in and the skin is pulled both ways, the back half off the hind legs like trousers and the
   front half over the forelegs like a sweater; the head comes off with the front half; then the belly is opened and cleaned.
   A warm rabbit skins easily; a cold one is stiff and the skin tears more. A badly shot one tears more too. With no knife,
   the cutting steps are done with a sharp stone flake and go slower. Stopping keeps the progress on the carcass.
   Larger animals with a hide (deer, goats, pigs) are open-skinned and hung, after Jessie's second video. */
const SKIN111 = { err: null, pose: 'cut', last: 0 };
defI('rabskin111', 'Rabbit Skin', 'mat');
const SKINSTEPS111 = {
  rabbit: [
    { k: 'feet', n: 'Cutting the feet off at the first joint', d: 5, pose: 'cut', blade: 1 },
    { k: 'tail', n: 'Taking off the tail', d: 1.6, pose: 'cut', blade: 1 },
    { k: 'nick', n: 'Pinching up the back skin and nicking it across', d: 2.2, pose: 'pinch' },
    { k: 'pull', n: 'Pulling the skin both ways, off the legs', d: 4.5, pose: 'pull' },
    { k: 'head', n: 'Taking the head off with the skin', d: 2.6, pose: 'twist', blade: 1 },
    { k: 'gut', n: 'Opening the belly and cleaning it out', d: 5, pose: 'cut', blade: 1 }],
  /* goats, deer, pigs: open skinning as in Jessie's second video (a white goat): bled into a bowl, laid on its back with the
     legs up, the skin cut down the inside of each leg and along the belly, the lower legs taken off at the knees, the hide
     pushed off the sides with the fist (the purple-white membrane left on the meat), then hung by the hind legs and the hide
     pulled down off the back; last of all the gutting. The worker stands over it, legs apart, bent at the hips. */
  big: [
    { k: 'bleed', n: 'Bleeding it out into a bowl', d: 3, pose: 'stoop', fresh: 1 },
    { k: 'back', n: 'Rolling it onto its back, legs up, and propping it', d: 2.5, pose: 'stoop' },
    { k: 'legs', n: 'Cutting the skin down the inside of each leg', d: 8, pose: 'stoopcut', blade: 1 },
    { k: 'open', n: 'Opening the belly line from the chest to the tail', d: 6, pose: 'stoopcut', blade: 1 },
    { k: 'shanks', n: 'Taking the lower legs off at the knees', d: 5, pose: 'stoopcut', blade: 1 },
    { k: 'peel', n: 'Pushing the hide off the sides with your fist', d: 10, pose: 'fist' },
    { k: 'hang', n: 'Hanging it by the hind legs and pulling the hide down', d: 9, pose: 'hang' },
    { k: 'gut', n: 'Gutting it and cutting it into joints', d: 12, pose: 'hangcut', blade: 1 }]
};
function skinPlan111(e) {
  if (!e || !e.carcass72) return null;
  if (e.type === 'rabbit') return SKINSTEPS111.rabbit;
  let f = null; try { f = typeof fauna72 === 'function' ? fauna72(e) : null; } catch (_) { }
  if (e.type === 'deer' || (f && f.hide)) return SKINSTEPS111.big;
  return null;
}
function hasBlade111() { return (inv.dagger || 0) > 0; }
function skinAge111(e) { try { return Math.max(0, now71() - (e.carcass72.at || now71())); } catch (_) { return 0; } }
/* warm for about an hour; stiffening after that (rigor) */
function skinStiff111(e) { const h = skinAge111(e); return h < 1 ? 1 : h < 6 ? 1.5 : 1.3; }
function skinTearOdds111(e) { const q = e.carcass72.q || 2; return [0, .35, .12, .04][q] + (skinAge111(e) > 1 ? .18 : 0); }
function skinLeft111(e, plan) { const S = e.skin111; let s = 0; for (let i = S.i; i < plan.length; i++) s += plan[i].d * (i === S.i ? 1 - S.p : 1) * skinSlow111(e, plan[i]); return s; }
function skinSlow111(e, st) { return (st.blade && !hasBlade111() ? 1.8 : 1) * (st.k === 'pull' || st.k === 'peel' || st.k === 'hang' ? skinStiff111(e) : 1) * (st.k === 'hang' && e.skin111 && e.skin111.ground ? 1.4 : 1); }
function startSkin111(e) {
  const plan = skinPlan111(e); if (!plan) return false;
  const S = e.skin111 || (e.skin111 = { i: 0, p: 0, torn: 0 });
  /* lay the carcass on the ground in front of you, across your knees, and face it */
  const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw), x = P.x + fx * .72, z = P.z + fz * .72, y = surfaceY(x, z);
  if (y > SEA - 1 && Math.abs(y - P.y) < 1.2) { e.x = x; e.z = z; e.y = y; } else P.yaw = Math.atan2(-(e.x - P.x), -(e.z - P.z));
  e.yaw = P.yaw + Math.PI / 2; e.vx = e.vz = 0;
  if (typeof CARRY72 !== 'undefined' && CARRY72.e === e) CARRY72.e = null;
  if (S.i === 0 && S.p === 0 && plan[0].blade && !hasBlade111()) toast('skin111', 'No knife: you work with a sharp stone flake. It is slower.', 3200);
  startAct({ name: plan[S.i].n, icon: '&#9998;', dur: skinLeft111(e, plan), skin111: e, tick: dt => skinTick111(e, plan, dt) });
  return true;
}
function skinTick111(e, plan, dt) {
  const S = e.skin111, a = ACT.cur; if (!a) return;
  if (!e.carcass72 || e.dead && !e.carcass72 || ents.indexOf(e) < 0 || Math.hypot(e.x - P.x, e.z - P.z) > 2.8) { stopAct(false); return; }
  const st = plan[S.i]; SKIN111.pose = st.pose;
  if (st.fresh && skinAge111(e) > 1) S.p = 1; /* gone cold: it will not bleed out now */
  if (st.k === 'bleed' && Math.random() < dt * 6) burstCol(e.x, e.y + .08, e.z, [.45, .03, .03], 1, .15);
  if (st.k === 'hang' && !S.hang && !S.ground) hangSpot111(e, a);
  S.p += dt / (st.d * skinSlow111(e, st));
  /* little moments inside a step */
  if (st.k === 'feet') { const n = Math.min(4, Math.floor(S.p * 4 + .05)); if (n > (S.feet || 0)) { S.feet = n; burstCol(e.x, e.y + .06, e.z, [.5, .07, .06], 2, .4); } }
  if (st.k === 'pull' && !S.rolled && S.p > .55) { S.rolled = 1; if (Math.random() < skinTearOdds111(e)) { S.torn = 1; toast('skin111', 'The skin tears at the shoulder and comes away in pieces. Warm and clean-shot, it would have held.', 3600); } }
  if ((st.k === 'peel' || st.k === 'hang') && !S.rolled && S.p > .6) { S.rolled = 1; if (Math.random() < skinTearOdds111(e) * .7) { S.torn = 1; toast('skin111', 'The knife slips through the hide. It will fetch less.', 3200); } }
  if (st.k === 'gut' && Math.random() < dt * 1.2) burstCol(e.x, e.y + .05, e.z, [.42, .06, .06], 1, .3);
  if (S.p >= 1) {
    S.i++; S.p = 0; S.rolled = 0;
    if (S.i >= plan.length) { finishSkin111(e); stopAct(true); return; }
    a.name = plan[S.i].n; actUI();
  }
  a.dur = a.t + skinLeft111(e, plan);
}
/* hang it from a tree near by (a stout branch), or else finish on the ground, which is slower */
function hangSpot111(e, a) {
  const S = e.skin111; let best = null, bd = 6;
  try { for (const t of treeCanopies) { if (t._fell) continue; const d = Math.hypot(t.x - P.x, t.z - P.z); if (d < bd) { bd = d; best = t; } } } catch (_) { }
  if (!best) { S.ground = 1; a.name = 'Pulling the hide off the back, on the ground (no tree to hang it from)'; actUI(); return; }
  const dx = P.x - best.x, dz = P.z - best.z, l = Math.hypot(dx, dz) || 1, x = best.x + dx / l * .75, z = best.z + dz / l * .75;
  S.hang = { x, z, y: surfaceY(x, z) }; e.x = x; e.z = z; e.y = S.hang.y; P.yaw = Math.atan2(-(x - P.x), -(z - P.z)); e.yaw = P.yaw + Math.PI / 2;
}
function finishSkin111(e) {
  const S = e.skin111 || {}, rab = e.type === 'rabbit';
  if (S.torn && !rab && e.carcass72) e.carcass72.q = Math.max(1, (e.carcass72.q || 2) - 1);
  e.skinDone111 = true;
  try { skin72(e); } finally { e.skinDone111 = false; }
  if (rab && !isCreative()) { if (!S.torn) giveItem('rabskin111', 1); }
  if (rab) toast('skin72', S.torn ? 'Meat for the pot. The skin tore; it is no good for curing.' : 'Meat for the pot, and a whole rabbit skin to dry and cure.', 3400);
}
/* the old one-click skinning becomes the staged job; a finished job hands over through the old path */
{ const old = skin72; skin72 = function (e) {
  if (e && !e.skinDone111 && skinPlan111(e)) { try { return startSkin111(e); } catch (err) { SKIN111.err = String(err && err.message || err); } }
  return old.apply(this, arguments); }; }
/* rabbit skins sell with the hides, cheaply */
{ const old = sellPelts72; sellPelts72 = function () { const n = inv.rabskin111 || 0; let r = false; if (n) { takeItem('rabskin111', n); law.purse += n; r = true; } const o = old.apply(this, arguments); if (n && !o) toast('butcher72', 'Rabbit skins sold for ' + n + ' coin' + (n > 1 ? 's' : '') + '.', 2600); return o || r; }; }
/* label the action by how far along it is */
HH.on('actionsFor:filter', o => { try { const e = tgtEnt; if (!e || !e.skin111 || !e.carcass72) return o; for (const a of o) if (a.n === 'Skin and butcher') a.n = 'Go on skinning'; } catch (_) { } return o; }, { id: 'lead-skin111-acts', owner: 'lead', order: 41 });

/* ---------- the player at work: kneeling over the carcass ---------- */
ACTpose('skin111', (A, w, t, D, o) => {
  const p = SKIN111.pose, s = Math.sin(t * 9), c = Math.sin(t * 2.6);
  if (p === 'stoop' || p === 'stoopcut' || p === 'fist') { /* standing over it, legs apart, bent at the hips (the goat video) */
    lLegs(A, [.32, -.45, .32, -.45], w); lwA(A.T1, 0, -1.05, w); lwA(A.H1, 0, .25, w);
    if (p === 'stoop') { lW(A, 'la', -.2, w); lW(A, 'lf', -.3, w); lW(A, 'ra', -.2, w); lW(A, 'rf', -.3, w); }
    else if (p === 'stoopcut') { lW(A, 'la', -.35, w); lW(A, 'lf', -.4, w); lW(A, 'lz', .15, w); lW(A, 'ra', -.3 + s * .12, w); lW(A, 'rf', -.5 - s * .18, w); }
    else { const k = Math.max(0, Math.sin(t * 3)); lW(A, 'la', -.3, w); lW(A, 'lf', -.5, w); lW(A, 'ra', -.2 - k * .3, w); lW(A, 'rf', -.3 + k * .25, w); lW(A, 'rz', -.25 - k * .2, w); } /* one hand holds the hide back, the fist pushes in */
    return;
  }
  if (p === 'hang' || p === 'hangcut') { /* upright at the hanging carcass: both hands high, pulling the hide down */
    lLegs(A, [.15, -.2, .15, -.2], w); lwA(A.T1, 0, -.12, w); lwA(A.H1, 0, -.05, w);
    if (p === 'hang') { const k = Math.max(0, Math.sin(t * 2.2)); lW(A, 'la', -1.7 + k * 1.0, w); lW(A, 'ra', -1.7 + k * 1.0, w); lW(A, 'lf', -.5, w); lW(A, 'rf', -.5, w); lwA(A.T1, 0, -.12 - k * .25, w); }
    else { lW(A, 'la', -1.2, w); lW(A, 'lf', -.4, w); lW(A, 'ra', -1.0 + s * .15, w); lW(A, 'rf', -.7 - s * .2, w); }
    return;
  }
  kneel81(A, w, D); lwA(A.T1, 0, -.68, w); lwA(A.H1, 0, .35, w); /* bent right over the carcass */
  if (p === 'cut') { /* the left hand holds the leg, the right saws at the joint */
    lW(A, 'la', -.4, w); lW(A, 'lf', -.5, w); lW(A, 'lz', .12, w);
    lW(A, 'ra', -.5 + s * .14, w); lW(A, 'rf', -.6 - s * .2, w); lW(A, 'rz', -.05, w);
  } else if (p === 'pinch') { /* both hands close together, lifting a fold of skin */
    lArms(A, o, w, [-.5 + Math.max(0, c) * .15, -.9, .02, .35]);
  } else if (p === 'pull') { /* fingers in, hands pulling apart, the whole back working */
    const k = Math.max(0, Math.sin(t * 2.4)); lW(A, 'la', -.4 - k * .3, w); lW(A, 'ra', -.4 - k * .3, w);
    lW(A, 'lf', -1.2 + k * .9, w); lW(A, 'rf', -1.2 + k * .9, w); lW(A, 'lz', .05 + k * .45, w); lW(A, 'rz', -.05 - k * .45, w);
    lwA(A.T1, 0, -.68 + k * .2, w); /* rocking back on each pull */
  } else if (p === 'twist') { /* one hand on the body, one twisting the head off */
    lW(A, 'la', -.45, w); lW(A, 'lf', -.6, w); lW(A, 'ra', -.55, w); lW(A, 'rf', -.9, w); lwO(o, '_ry', -.4 + Math.sin(t * 3.2) * .6, w);
  }
});
{ const old = cbWeapon; cbWeapon = function () { return ACT.cur?.skin111 ? null : old.apply(this, arguments); }; } /* tools and weapons are put down to skin */
{ const old = playerPose63; playerPose63 = function () { const o = old.apply(this, arguments); if (ACT.cur?.skin111 && !o.fight && !o.carry63) { o.work = true; o.act = { u: 'skin111', uw: 1, ut: ACT.cur.t, ud: 999, v: 0 }; } return o; }; }

/* the rabbit on the ground, step by step: RABBIT16 (055zzzzzzzzz) draws it from e.skin111 */
/* the bowl under the neck while it bleeds, and the hide on the ground once it is off */
{ const old = drawProps; drawProps = function () {
  try { const a = ACT.cur, e = a && a.skin111; if (e && e.skin111 && e.type !== 'rabbit' && SKIN111.bowl) { const S = e.skin111, sf = sunFrac(Math.floor(e.x), Math.floor(e.y + 1), Math.floor(e.z)), fx = Math.sin(e.yaw || 0), fz = Math.cos(e.yaw || 0);
    if (S.i <= SKIN111.bowl(e)) { const bx = e.x - fx * .55, bz = e.z - fz * .55, by = surfaceY(bx, bz); ibAdd('ell81', bx, by + .06, bz, 0, .14, .08, .14, .62, .16, .14, 1, 0, sf, 0); ibAdd('ell81', bx, by + .12, bz, 0, .11, .012, .11, .3, .03, .03, 1, 0, sf, 0); } }
  } catch (err) { SKIN111.err = String(err && err.message || err); }
  return old.apply(this, arguments); }; }

/* test hook: lay a rabbit carcass in front of the camera at a given step; or start skinning the nearest carcass */
window.__skin111 = {
  err: () => SKIN111.err,
  lay: (i, p, d, side) => { for (const q of ents.slice()) if (q.skin111 && q.test111) removeEnt72(q); const e = window.__wild111.closeup('rabbit', 'down', d ?? .7, side || 0, {}); const r = ents.find(q => q.type === 'rabbit' && q.hold111 && !q.dead) || e; if (!r || typeof r !== 'object') return null; if (!r.carcass72) { r.hp = 0; makeCarcass72(r, null); } r.skin111 = { i: i || 0, p: p || 0, torn: 0, feet: 0 }; SKIN111.laid = r; return true; },
  start: () => { const L = SKIN111.laid; if (L && ents.indexOf(L) >= 0 && L.carcass72) { delete L.hold111; return startSkin111(L); } const e = ents.filter(q => q.carcass72 && skinPlan111(q)).sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0]; if (!e) return null; return startSkin111(e); },
  state: () => { const a = ACT.cur; return a && a.skin111 ? { name: a.name, t: +a.t.toFixed(2), dur: +a.dur.toFixed(2), i: a.skin111.skin111.i, p: +a.skin111.skin111.p.toFixed(2), torn: a.skin111.skin111.torn } : null; },
  steps: () => SKINSTEPS111.rabbit.map(s => s.k), stop: () => stopAct(false), nearTree: () => { let best = null, bd = 1e9; for (const t of treeCanopies) { if (t._fell) continue; const d = Math.hypot(t.x - P.x, t.z - P.z); if (d < bd && d > 3) { bd = d; best = t; } } if (!best) return null; const dx = P.x - best.x, dz = P.z - best.z, l = Math.hypot(dx, dz) || 1; P.x = best.x + dx / l * 2.1; P.z = best.z + dz / l * 2.1; P.y = surfaceY(P.x, P.z) + .05; P.yaw = Math.atan2(dx / l, dz / l); return [best.x, best.z, +bd.toFixed(1)]; },
  layBig: (type, i, p, d) => { for (const q of ents.slice()) if (q.skin111 && q.test111) removeEnt72(q); window.__wild111.closeup(type || 'goat72', 'down', d ?? .7, 0, {}); const r = ents.find(q => q.test111 && !q.dead && q.type === (type || 'goat72')); if (!r) return null; if (!r.carcass72) { r.hp = 0; makeCarcass72(r, null); } if (isKid111(r)) { r.young111 = false; if (r.sz111 < .62) r.sz111 = 1; }   /* a grown one: a kid is skinned in fewer steps */ r.carcass72.at = now71(); r.skin111 = { i: i || 0, p: p || 0, torn: 0 }; delete r.hold111; SKIN111.laid = r; return true; },
  hangHere: () => { const L = SKIN111.laid; if (!L || !L.skin111) return null; hangSpot111(L, { name: '' }); return L.skin111.hang || 'ground'; }
};
/* ===================== [SKINNING v1.11] END ===================== */
