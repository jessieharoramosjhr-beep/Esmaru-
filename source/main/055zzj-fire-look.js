/* ===================== [FIRE LOOK 16] BEGIN · lead · FIRE THAT LOOKS LIKE FIRE AGAIN =====================
   055zzj-fire-look.js, FL16 (window.FIRELOOK16). Owner: lead.
   Why: Jessie, with nine photos: "really animate the fuck out of the fire, very detailed and beautiful and intricate,
   it was good for a while but somewhere along the way it got boxy again". The references: a crown fire on a hillside at
   night, a brush fire in a wood by day, a palm in wind shedding thousands of sparks into red haze, a tree backlit by
   ground fire, a house burning out of its windows and roof, the rubble after (chimneys and stone walls standing, small
   fires in the debris), stunt burners walking with flames streaming off them, a runner from a burning frame. Then: "make
   sure to really get good animations for that black smoke, maybe use the fog animations as a starting base".
   What had gone boxy (found in code):
   - the v105 prop instancer drew every prop part as a cube, so hearths, bonfires, torches, the supper fire and the hall
     showed glowing orange boxes under the FIRE119 flames;
   - the crafted campfire was a full cube painted with flames; indoors there were no flames at all, only the boxes;
   - a burning house was one 2.2 m flame at the plot centre plus orange cubes thrown by burstCol;
   - the fire core allocated objects every frame (against Jessie's frame rules).
   What this does (it keeps FIRE119's physics: Heskestad flame height, puffing at 1.68/sqrt(D), buoyancy, wind lean):
   1. No boxes. Fire props keep their stones and logs, the flame cubes are not drawn while Living fire is on. The campfire
      block is no longer meshed as a cube: it is a ring of stones with two crossed logs on a coal bed. Interiors get real
      flames on their hearths.
   2. One pooled fire core: tongues, sparks and smoke live in typed arrays, no allocation per frame.
   3. Flames: domain-warped noise (the warp read from the fog's baked noise texture, so it is cheap), soot-dark edges near
      the tips, flamelets tearing off the top, a white-yellow core, a little blue at the base.
   4. Big fires are flame sheets: tall, wide tongues on many emitters. A burning house breathes out of its window and door
      openings and along the roof, catching from one point and spreading; the roof surges as it fails.
   5. People on fire: flames ride the body and trail behind as they move (they are born on the body and left in the air).
   6. Sparks: a stateless GPU spark field (hash-driven streaks, carried downwind, cooling from yellow to red) for big fires,
      thousands at no CPU cost; log pops stay on the CPU.
   7. Black smoke built on the fog (FOG119's baked noise: fbm, billows, wisps, and its lighting): every puff is a small
      rolling cloud volume with billow normals from the texture slope, dark troughs, thick Beer-Lambert cores and torn
      wispy edges, lit orange from below by the fire and grey from the sky on top. The column widens with height at the
      plume entrainment rate (radius about 0.12-0.15 x height, Morton, Taylor and Turner 1956) and bends over downwind.
   8. Haze: big fires near you tint the fog orange-red (the palm photo).
   Research: docs/FIRE.md (fire behaviour on the islands); Heskestad 1984 flame height; Morton, Taylor & Turner 1956,
   Proc. R. Soc. A 234:1-23 (turbulent plume entrainment) [S]. Debug: window.FIRELOOK16.stats(). */
const FL16 = (() => {
  const NT = 2000, NSP = 700, NSM = 600, MAXS = 72, TS = 16, SPS = 12, SMS = 14, GSN = 1800;
  const CAP = { t: [700, 1300, 2000], sp: [220, 420, 700], sm: [240, 420, 600], gs: [360, 1000, 1800] };
  const TP = new Float32Array(NT * TS), SP = new Float32Array(NSP * SPS), SM = new Float32Array(NSM * SMS);
  const SL = new Array(MAXS).fill(null), FREE = []; for (let i = MAXS - 1; i >= 0; i--) FREE.push(i);
  const st = { tongues: 0, sparks: 0, smoke: 0, sims: 0, boxesHidden: 0, campfires: 0, houseEm: 0, gpuSparks: 0, haze: 0, indoor: 0, ms: 0, frames: 0 };
  const O = { nt: 0, nsp: 0, nsm: 0, lt: 0, gT: 0, frame: 0, pu: null, haze: 0, mute: false, prog: null, gprog: null, gbuf: null, cf: new Set(), cfScan: false,
    house: new Map(), IS: new Map(), src: [], srcV: [], nsrc: 0, inSrc: [], inN: 0, providers: [], idc: new Map(), err: null, wx: 0, wz: 0 };
  const q = () => Math.max(0, Math.min(2, S.quality ?? 1));
  const R = Math.random;
  /* ---------- sources: a pooled list, rebuilt four times a second ---------- */
  function srcObj(i) { let o = O.src[i]; if (!o) o = O.src[i] = { id: '', x: 0, y: 0, z: 0, s: .5, kind: 'fire', Q: 0, g: 1, bx: 0, bz: 0, e: null }; return o; }
  function add(id, x, y, z, s, kind, Qv, g, bx, bz, e) { if (O.nsrc >= 160) return; const o = srcObj(O.nsrc++); o.id = id; o.x = x; o.y = y; o.z = z; o.s = s; o.kind = kind; o.Q = Qv || 0; o.g = g == null ? 1 : g; o.bx = bx || 0; o.bz = bz || 0; o.e = e || null; o.wood = null; }
  function cid(pre, n) { let s = O.idc.get(n); if (s === undefined) { s = pre + n; O.idc.set(n, s); } return s; } /* ids repeat; no string per frame */
  const FL_T = new WeakMap();
  function flamePart(t, tid) { /* the top flame part of a fire prop, or null; cached per type object */
    let v = FL_T.get(t); if (v !== undefined) return v; v = null;
    if (t && t.parts && (FIRE_IDS84.has(tid) || t.warm || tid === 'kitfire67')) for (const s of t.parts) { if (!s[7]) continue; const c = s[6]; if (!c || c[0] < .8 || c[2] > .5) continue; if (!v || s[1] + s[4] / 2 > v[1] + v[4] / 2) v = s; }
    FL_T.set(t, v); return v;
  }
  function isFlame(t, s) { if (!s[7]) return false; const c = s[6]; return !!(c && c[0] >= .8 && c[2] <= .5) && !!flamePart(t, t.id || ''); }
  function scanCF() { O.cfScan = true; const cf = BID.campfire; if (!cf) return; for (let i = 0; i < world.length; i++) if (world[i] === cf) O.cf.add(i); }
  /* a burning house: openings and roof, caught from one point and spreading */
  const FLAM = new Set(['planks', 'thatch', 'beam', 'logx', 'logz', 'log', 'wfloor', 'tfloor', 'crate', 'bed', 'workbench', 'leaves'].map(n => BID[n]).filter(Boolean));
  function houseEm(f) {
    let H = O.house.get(f.id); if (H) return H; H = { em: [] }; O.house.set(f.id, H);
    const l = lotOf(f.lot); if (!l) return H; const x0 = l.x, z0 = l.z, x1 = l.x + l.W - 1, z1 = l.z + l.D - 1, y0 = l.y; const em = H.em;
    for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) { const edge = x === x0 || x === x1 || z === z0 || z === z1; if (!edge) continue;
      for (let y = y0 + 1; y <= y0 + 6; y++) { const b = get(x, y, z), up = get(x, y + 1, z), dn = get(x, y - 1, z); if ((b === 0 || b === BID.glass) && up && dn && up !== BID.glass) {
        const nx = x === x0 ? -1 : x === x1 ? 1 : 0, nz = nx ? 0 : z === z0 ? -1 : 1; if (em.length < 10 && !em.some(e => Math.abs(e.x - x - .5) < 1.6 && Math.abs(e.z - z - .5) < 1.6 && Math.abs(e.y - y) < 2)) em.push({ x: x + .5 + nx * .55, y, z: z + .5 + nz * .55, bx: nx, bz: nz, D: .9, Q: 1200, roof: 0 }); } } }
    for (let x = x0 + 1; x <= x1; x += 2) for (let z = z0 + 1; z <= z1; z += 2) { for (let y = y0 + 16; y > y0; y--) { const b = get(x, y, z); if (!b) continue; if (FLAM.has(b) && em.length < 22) em.push({ x: x + .5, y: y + 1, z: z + .5, bx: 0, bz: 0, D: 1.5, Q: 1900, roof: 1 }); break; } }
    if (em.length < 4) { const cx = l.x + l.W / 2, cz = l.z + l.D / 2; for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283; em.push({ x: cx + Math.cos(a) * l.W * .38, y: y0 + 3, z: cz + Math.sin(a) * l.D * .38, bx: 0, bz: 0, D: 1.4, Q: 1600, roof: 1 }); } }
    const s0 = em[(f.id * 7) % em.length]; em.sort((a, b) => Math.hypot(a.x - s0.x, a.z - s0.z, a.y - s0.y) - Math.hypot(b.x - s0.x, b.z - s0.z, b.y - s0.y));
    em.forEach((e, k) => { e.t0 = 1.5 + k * (34 / em.length); e.id = 'h' + f.id + ':' + k; }); return H;
  }
  function gather() {
    O.nsrc = 0; const cx = camEx, cz = camEz, R2 = 62 * 62;
    for (const p of props) { const t = p.t; if (!t || !(t.emit > 0) || !t.parts) continue; const fq = flamePart(t, p.tid); if (!fq) continue; const dx = p.cx - cx, dz = p.cz - cz; if (dx * dx + dz * dz > R2) continue;
      const r = (p.rot || 0) * Math.PI / 2, cs = Math.cos(r), sn = Math.sin(r); if (!p._fid16) p._fid16 = 'p' + p.id;
      const wd = HH.hearth16?.wood?.(p); if (wd) { const z16 = HH.hearth16.size(p); add(p._fid16, p.cx, p.y + .09, p.cz, .95 * z16, 'wood', z16 < 1 ? 48 : 0); if (O.nsrc) O.src[O.nsrc - 1].wood = wd; continue; }   /* it burns from its coals and along its logs, not at the tips of them (055zzzzzzzzh) */
      if (HH.rooms16?.ash?.(p)) { add(p._fid16, p.cx, p.y + .10, p.cz, .34, 'fire'); continue; }   /* a hearth in a whole Keilan room burns in its own ash (055zzzzzzh) */
      if (p.tid === 'torch' && HH.made16?.on) { add(p._fid16, p.cx + .015 * cs + .01 * sn, p.y + 1.55 + (p._my16 || 0), p.cz - .015 * sn + .01 * cs, .22, 'torch', 12); continue; }   /* round the whole upper half of its head of pitch and splinters (055zzzzzzzzf), not a wick on top of it */
      add(p._fid16, p.cx + fq[0] * cs + fq[2] * sn, p.y + fq[1], p.cz - fq[0] * sn + fq[2] * cs, Math.max(.22, Math.max(fq[3], fq[5])), p.tid === 'torch' ? 'torch' : 'fire'); }
    const cf = BID.campfire; if (cf) { if (!O.cfScan) scanCF(); for (const [k, L] of lights) { if (typeof k !== 'number' || world[k] !== cf) continue; const dx = L.x + .5 - cx, dz = L.z + .5 - cz; if (dx * dx + dz * dz > R2) continue; const cw = HH.hearth16?.camp?.(k, L.x, L.y, L.z); add(cid('b', k), L.x + .5, L.y + .08, L.z + .5, cw ? .46 : .55, cw ? 'wood' : 'fire', cw ? 34 : 0); if (cw && O.nsrc) O.src[O.nsrc - 1].wood = cw; } }
    for (const f of fires) { const dx = f.x - cx, dz = f.z - cz; if (dx * dx + dz * dz > 170 * 170) continue; const H = houseEm(f), b = f.burn || 0, out = 1 - Math.min(1, f.out || 0);
      for (const e of H.em) { let g = Math.max(0, Math.min(1, (b - e.t0) / 6)) * out; if (!g) continue; if (e.roof && b > 40) g *= 1.3; if (!e.roof && b > 50) g *= Math.max(.2, 1 - (b - 50) / 8); add(e.id, e.x, e.y, e.z, e.D, 'sheet', e.Q, g, e.bx, e.bz); } }
    for (const id of O.house.keys()) if (!fires.some(f => f.id === id)) O.house.delete(id);
    /* people on fire (FIRE16 sets e.burn16 / P.burn16 in seconds of burning left; the look follows them every frame) */
    if (P.burn16 > 0 && !bmOn) add('burnP', P.x, P.y, P.z, .45, 'body', 70, Math.min(1, P.burn16 / 2), 0, 0, P);
    for (const e of ents) { if (!(e.burn16 > 0) || e.dead && !(e.burn16 > 0)) continue; const dx = e.x - cx, dz = e.z - cz; if (dx * dx + dz * dz > R2) continue; if (!e._bid16) e._bid16 = 'burn' + (e.id ?? e.v?.name ?? Math.random());
      add(e._bid16, e.x, e.y, e.z, .45, 'body', 70, Math.min(1, e.burn16 / 2), 0, 0, e); }
    for (const fn of O.providers) { try { fn(add, cx, cz); } catch (e) { O.err = String(e && e.message); } }
    for (const e of FX119.extra) add(e.id, e.x, e.y, e.z, e.s, e.kind, e.Q, e.g, 0, 0);
    const V = O.srcV; V.length = 0; for (let i = 0; i < O.nsrc; i++) V.push(O.src[i]); VX84.fires = V;
  }
  /* ---------- sims ---------- */
  function spec(F) { const k = F.kind; let D, Qv;
    if (k === 'torch') { D = F.Q ? .15 : .1; Qv = F.Q || 5; } else if (k === 'big') { D = 2.2; Qv = 1500; } else if (k === 'sheet') { D = F.s; Qv = F.Q || 900; } else if (k === 'patch') { D = F.s || .6; Qv = F.Q || 45; } else if (k === 'body') { D = .45; Qv = 70; } else if (k === 'wood') { D = F.s; Qv = F.Q || 60 + 130 * F.s; } else { D = Math.min(.85, Math.max(.32, F.s * 1.15)); Qv = 30 + 140 * (D - .3); }
    return { D, Q: Qv, L: Math.max(k === 'torch' ? .22 : .3, .235 * Math.pow(Qv, .4) - 1.02 * D), f: 1.68 / Math.sqrt(D) }; }
  function sim(F, map) {
    let s = map.get(F.id); if (s) return s; if (!FREE.length) return null; const sp = spec(F);
    s = { id: F.id, slot: FREE.pop(), x: F.x, y: F.y, z: F.z, kind: F.kind, D: sp.D, Q: sp.Q, L: sp.L, f: sp.f, torch: F.kind === 'torch', big: F.kind === 'big' || F.kind === 'sheet', body: F.kind === 'body', patch: F.kind === 'patch',
      ph: R() * 6.28, acc: 0, sacc: 0, macc: 0, pop: 1 + R() * 3, heat: 1, cx: 0, cz: 0, puff: .5, pinch: 0, seen: 1, live: 0, g: 1, gs: 0, dx: 0, dz: 0, bx: 0, bz: 0, Lr: sp.L, e: null, d2: 0 };
    SL[s.slot] = s; map.set(F.id, s); return s;
  }
  function kill(map, id) { const s = map.get(id); if (!s) return; map.delete(id); SL[s.slot] = null; FREE.push(s.slot); const sl = s.slot;
    for (let i = O.nt - 1; i >= 0; i--) if (TP[i * TS + 12] === sl) rmT(i); for (let i = O.nsp - 1; i >= 0; i--) if (SP[i * SPS + 10] === sl) rmP(i); for (let i = O.nsm - 1; i >= 0; i--) if (SM[i * SMS + 10] === sl) SM[i * SMS + 10] = -1; }
  function rmT(i) { O.nt--; if (i !== O.nt) TP.copyWithin(i * TS, O.nt * TS, O.nt * TS + TS); }
  function rmP(i) { O.nsp--; if (i !== O.nsp) SP.copyWithin(i * SPS, O.nsp * SPS, O.nsp * SPS + SPS); }
  function rmM(i) { O.nsm--; if (i !== O.nsm) SM.copyWithin(i * SMS, O.nsm * SMS, O.nsm * SMS + SMS); }
  function smoke(s, x, y, z, vx, vy, vz, life, s0, type) { if (O.nsm >= CAP.sm[q()]) return; const o = O.nsm++ * SMS;
    SM[o] = x; SM[o + 1] = y; SM[o + 2] = z; SM[o + 3] = vx; SM[o + 4] = vy; SM[o + 5] = vz; SM[o + 6] = 0; SM[o + 7] = life; SM[o + 8] = s0; SM[o + 9] = R() * 50; SM[o + 10] = s.slot; SM[o + 11] = s.y; SM[o + 12] = type; SM[o + 13] = (R() - .5) * .5; }
  function spark(s, burst) { if (O.nsp >= CAP.sp[q()]) return; const o = O.nsp++ * SPS, a = R() * 6.2832, l = burst ? 1.4 + R() * 2.2 : .3 + R() * .5;
    SP[o] = s.x + (R() - .5) * s.D * .5; SP[o + 1] = s.y + s.Lr * .2 + (s.body ? .6 + R() * .8 : 0); SP[o + 2] = s.z + (R() - .5) * s.D * .5; SP[o + 3] = Math.cos(a) * l; SP[o + 4] = (burst ? 2.2 : 1.6) + R() * (s.big ? 4 : 2.2); SP[o + 5] = Math.sin(a) * l;
    SP[o + 6] = 0; SP[o + 7] = .9 + R() * 1.6; SP[o + 8] = .85 + R() * .15; SP[o + 9] = R() * 50; SP[o + 10] = s.slot; SP[o + 11] = 1; }
  function tongue(s) { if (O.nt >= CAP.t[q()]) return; const o = O.nt++ * TS; let x, y = s.y, z;
    if (s.body) { const e = s.e, a = R() * 6.2832, r = Math.sqrt(R()) * .2, dose = e && e.burnDose16 || 0;
      if (e && (e.flat16 || dose >= 7.2)) { /* down or dead: the flames lie along the body, low */ const yw = e === P ? P.yaw : e.yaw || 0, al = e.flat16 ? -.2 + R() * 1.5 : (R() - .5) * 1.1;
        x = s.x - Math.sin(yw) * al + Math.cos(a) * r * .9; z = s.z - Math.cos(yw) * al + Math.sin(a) * r * .9; y = s.y + .05 + R() * (dose >= 8.3 || e.flat16 ? .25 : .6); }
      else { /* it takes at the hip or the back and climbs over the body in the first seconds */ const cov = e && e.burnT16 != null ? Math.min(1, .2 + e.burnT16 / 2.5) : 1, yw = e === P ? P.yaw : e && e.yaw || 0, sd = (e && e.burnSide16 || 1) * .14 * (1 - cov);
        x = s.x + Math.cos(a) * r + Math.cos(yw) * sd; z = s.z + Math.sin(a) * r - Math.sin(yw) * sd; y = s.y + .95 + (Math.pow(R(), .8) * 1.45 - .85) * cov; } }
    else if (s.wood && R() < .62) { /* out of the wood that is burning: anywhere on the charred half of a log, from its under side */ const W = s.wood, k = (R() * (W.length / 6) | 0) * 6, t = R(); x = W[k] + (W[k + 3] - W[k]) * t + (R() - .5) * .05; y = W[k + 1] + (W[k + 4] - W[k + 1]) * t - .02; z = W[k + 2] + (W[k + 5] - W[k + 2]) * t + (R() - .5) * .05; }
    else if (s.bx || s.bz) { const u = (R() - .5) * s.D; x = s.x - s.bz * u + s.bx * .1; z = s.z + s.bx * u + s.bz * .1; y = s.y + R() * .5; }
    else { const a = R() * 6.2832, head = s.torch && s.D > .12, r = head ? .035 + R() * .06 : Math.sqrt(R()) * s.D * (s.torch ? .3 : s.big ? .45 : .38); x = s.x + Math.cos(a) * r; z = s.z + Math.sin(a) * r; if (head) y = s.y - .09 + R() * .2; }
    /* somebody running: born all along the way they came since the last step, not all where they are now (at a slow frame rate nothing trailed) */ if (s.body && Math.abs(s.dx) + Math.abs(s.dz) < 2.5) { const u = R(); x -= (s.dx || 0) * u; z -= (s.dz || 0) * u; }
    const life = s.body ? .28 + R() * .3 : (.38 + R() * .32) * Math.sqrt(s.Lr / .6) * (s.big ? 1.15 : 1), v0 = (s.body ? .9 : s.Lr / life) * (.45 + R() * .25);
    TP[o] = x; TP[o + 1] = y; TP[o + 2] = z; TP[o + 3] = 0; TP[o + 4] = v0; TP[o + 5] = 0; TP[o + 6] = 0; TP[o + 7] = life;
    TP[o + 8] = s.body ? .12 + R() * .12 : s.D * (s.torch ? .75 : s.big ? .3 + R() * .3 : .2 + R() * .2); TP[o + 9] = s.body ? .3 + R() * .4 : s.Lr * (.38 + R() * .34);
    TP[o + 10] = .82 + R() * .18; TP[o + 11] = R() * 50; TP[o + 12] = s.slot; }
  /* ---------- one step for a set of sources ---------- */
  function step(map, srcs, n, dt, indoor) {
    const fr = ++O.frame, qq = [.55, .8, 1][q()], rain = indoor ? 0 : Math.min(1, WX.r || 0); let wd = [-.83, -.55]; try { if (window.WEB16 && WEB16.W) { const a = WEB16.W.dirFrom; wd = [-Math.sin(a), Math.cos(a)]; } } catch (_) {}
    const w = indoor ? 0 : windNow(), wx = w * .5 * wd[0], wz = w * .5 * wd[1]; O.wx = wx; O.wz = wz; const pu = O.pu; let near = 0, haze = 0;
    for (let i = 0; i < n; i++) { const F = srcs[i], dx = F.x - camEx, dz = F.z - camEz, d2 = dx * dx + dz * dz, big = F.kind === 'big' || F.kind === 'sheet';
      if (d2 > (big ? 170 * 170 : 62 * 62)) continue; const s = sim(F, map); if (!s) continue; if (d2 < 144) near++;
      if (F.e && s.body) { const y = F.e === P ? P.y : F.e.y; s.dx = F.e.x - s.x; s.dz = F.e.z - s.z; F.x = F.e.x; F.y = y; F.z = F.e.z; } else { s.dx = F.x - s.x; s.dz = F.z - s.z; }
      if (s.dx * s.dx + s.dz * s.dz > 4) { s.dx = 0; s.dz = 0; } s.x = F.x; s.y = F.y; s.z = F.z; s.bx = F.bx; s.bz = F.bz; s.e = F.e; s.wood = F.wood || null; s.live = fr; s.seen = 1; s.d2 = d2;
      s.g += (F.g - s.g) * Math.min(1, dt * 1.5); if (big) haze += s.g * Math.max(0, 1 - Math.sqrt(d2) / 150) * (F.kind === 'big' ? 1 : .3); }
    for (const [id, s] of map) if (s.live !== fr) kill(map, id);
    O.haze += (Math.min(.7, haze * .35) - O.haze) * Math.min(1, dt * .8); st.haze = +O.haze.toFixed(2);
    const T = performance.now() / 1000;
    /* per sim: puffing, spawn */
    for (const s of map.values()) { const far = s.d2 > (s.big ? 45 * 45 : 30 * 30), vfar = s.big && s.d2 > 95 * 95; s.Lr = s.L * (1 - .42 * rain) * (.35 + .65 * Math.min(1, s.g));
      s.ph += 6.2832 * s.f * dt; s.puff = .5 + .5 * Math.sin(s.ph); s.pinch = Math.max(0, Math.sin(s.ph - 1.2)); s.far = far;
      s.ax = 0; s.az = 0; if (pu && !indoor) for (let k = 0; k < 4; k++) { const px = pu[k * 2], pz = pu[k * 2 + 1]; if (px > 9e4) continue; const dx = s.x - px, dz = s.z - pz, d = Math.hypot(dx, dz); if (d < 2.4 && d > .05) { const f = (2.4 - d) / 2.4; s.ax += dx / d * f * 1.6; s.az += dz / d * f * 1.6; } }
      if (!vfar) { const base = s.torch ? 11 : s.body ? 26 : s.kind === 'big' ? 40 : s.big ? 18 + 16 * s.D : s.patch ? 8 + 6 * s.D : s.wood ? 34 + s.D * 26 : 15 + s.D * 10;
        s.acc += base * (.55 + .9 * s.puff) * qq * (far ? (s.big ? .4 : .5) : 1) * (1 - .35 * rain) * Math.min(1.3, s.g) * dt; while (s.acc >= 1) { s.acc--; tongue(s); } } else s.acc = 0;
      if (!far) { s.sacc += (s.kind === 'big' ? 10 : s.big ? 3 : s.torch ? 1.2 : s.body ? 4 : 3.5 + s.D * 4) * qq * dt * (1 - .6 * rain) * s.g; s.pop -= dt; let burst = 0;
        if (s.pop <= 0 && !s.torch && !s.body) { s.pop = 1.5 + R() * (s.big ? 1.5 : 5); burst = s.big ? 12 : 7 + Math.floor(R() * 7); emit84('hh:firepop', { x: s.x, y: s.y, z: s.z, n: burst }); }
        while (s.sacc >= 1) { s.sacc--; spark(s, false); } for (let i = 0; i < burst; i++) spark(s, true); }
      const dark = s.big || s.body; s.macc += (s.kind === 'big' ? 5 : s.big ? 1.6 + s.D : s.body ? 2.2 : s.torch ? .9 : s.patch ? 1.1 : s.wood ? .8 : 1.6) * (1 + rain * 2.5) * dt * qq * Math.min(1, s.g + .2);
      while (s.macc >= 1) { s.macc--; const steam = rain > .2 && R() < rain * .7; smoke(s, s.x + (R() - .5) * s.D * .5, s.y + s.Lr * .85 + (s.body ? 1.2 : 0), s.z + (R() - .5) * s.D * .5, 0, s.big ? 1.8 + R() * .8 : .7, 0,
        s.big ? 9 + R() * 6 : s.body ? 4 + R() * 2 : 3.4 + R() * 2, s.big ? s.D * .55 + .35 : s.D * .4 + .1, steam ? 5 : dark ? 6 : 2); } }
    /* tongues */
    const buoy = 2.3, turb = 1.7, calm = 1 - .97 * Math.min(1, HH.deep16 && HH.deep16.k || 0); let hsum = 0;   /* no wind deep in a cave */
    /* a burning person moving through the air: their speed, smoothed, so the flames stream back in the relative wind */
    for (const s of map.values()) { s.hs = 0; s.hx = 0; s.hz = 0; if (s.body && dt > 0) { const k = Math.min(1, dt * 6), mx = Math.max(-6, Math.min(6, s.dx / dt)), mz = Math.max(-6, Math.min(6, s.dz / dt)); s.vx16 = (s.vx16 || 0) + (mx - (s.vx16 || 0)) * k; s.vz16 = (s.vz16 || 0) + (mz - (s.vz16 || 0)) * k; } }
    for (let i = O.nt - 1; i >= 0; i--) { const o = i * TS, s = SL[TP[o + 12]]; if (!s) { rmT(i); continue; } TP[o + 6] += dt; const k = TP[o + 6] / TP[o + 7];
      if (k >= 1) { if (R() < (s.torch ? .25 : s.body ? .3 : s.wood ? .10 : .5) * (1 + rain) && !s.big) smoke(s, TP[o], TP[o + 1] + TP[o + 9], TP[o + 2], TP[o + 3] * .4, .6, TP[o + 5] * .4, 2.6 + R() * 2.4, s.D * .35 + .08, s.body ? 6 : 2); rmT(i); continue; }
      const temp = Math.max(0, 1 - Math.pow(k, 1.3)), bb = s.big ? 3.2 : buoy, tt = s.big ? 2.6 : turb, sd = TP[o + 11]; TP[o + 4] += bb * temp * dt;
      const nx = Math.sin(T * 3.1 + sd * 1.7) + Math.sin(T * 5.3 + sd * .7) * .5, nz = Math.cos(T * 2.7 + sd * 2.3) + Math.cos(T * 4.9 + sd) * .5, out = (1 - k) * 1.3;
      const mv = s.body ? Math.min(1, ((s.vx16 || 0) ** 2 + (s.vz16 || 0) ** 2) / 1.2) : 0, pz = s.body ? .3 * (1 - mv) : 1;
      TP[o + 3] += (nx * tt * k + (s.x - TP[o]) * 6 * s.pinch * pz + O.wx * 2.2 * (s.held16 ? calm : 1) + s.ax + s.bx * out - (s.vx16 || 0) * 2.4 * mv * (.3 + k)) * dt; TP[o + 5] += (nz * tt * k + (s.z - TP[o + 2]) * 6 * s.pinch * pz + O.wz * 2.2 * (s.held16 ? calm : 1) + s.az + s.bz * out - (s.vz16 || 0) * 2.4 * mv * (.3 + k)) * dt;
      TP[o + 3] *= 1 - 1.8 * dt; TP[o + 5] *= 1 - 1.8 * dt; TP[o] += TP[o + 3] * dt; TP[o + 1] += TP[o + 4] * dt * .35; TP[o + 2] += TP[o + 5] * dt;
      if (s.body) { const at = (1 - k) * (1 - k) * (.85 - .45 * mv); TP[o] += s.dx * at; TP[o + 2] += s.dz * at; }
      /* held in a hand: it burns where the wood is, and only its end trails behind */ if (s.held16) { const at = 1 - .45 * k * k; TP[o] += s.hx16 * at; TP[o + 1] += s.hy16 * at; TP[o + 2] += s.hz16 * at; }
      TP[o + 15] = TP[o + 10] * temp; TP[o + 13] = TP[o + 8] * (1 - .55 * k) * (.85 + .3 * s.pinch); TP[o + 14] = TP[o + 9] * (1 + 1.1 * k);
      const h = TP[o + 15] * TP[o + 14]; s.hs += h; s.hx += (TP[o] - s.x) * TP[o + 15]; s.hz += (TP[o + 2] - s.z) * TP[o + 15]; hsum += h; }
    for (const s of map.values()) { const n2 = Math.max(.001, s.Lr * (s.kind === 'big' ? 9 : s.big ? 4 : s.torch ? 2.2 : s.wood ? 13 : 4.5)); s.heat = s.heat * .8 + .2 * s.hs / n2; s.cx = s.hx / Math.max(.001, s.hs) * s.Lr; s.cz = s.hz / Math.max(.001, s.hs) * s.Lr; }
    /* sparks */
    for (let i = O.nsp - 1; i >= 0; i--) { const o = i * SPS, s = SL[SP[o + 10]]; SP[o + 6] += dt; const k = SP[o + 6] / SP[o + 7]; if (k >= 1 || !s) { rmP(i); continue; }
      const temp = 1 - k, sd = SP[o + 9]; SP[o + 4] += (3.2 * temp * temp - 9.81 * k * .55) * dt; SP[o + 3] += (O.wx * 3 + Math.sin(T * 7 + sd) * 1.2) * dt; SP[o + 5] += (O.wz * 3 + Math.cos(T * 6 + sd) * 1.2) * dt;
      const dr = 1 - 1.6 * dt; SP[o + 3] *= dr; SP[o + 4] *= dr; SP[o + 5] *= dr; SP[o] += SP[o + 3] * dt; SP[o + 1] += SP[o + 4] * dt; SP[o + 2] += SP[o + 5] * dt; SP[o + 11] = SP[o + 8] * temp;
      if (SP[o + 1] < s.y - .3) rmP(i); }
    /* smoke: a bent-over plume that widens with height (entrainment), puffs that roll as they rise */
    for (let i = O.nsm - 1; i >= 0; i--) { const o = i * SMS; SM[o + 6] += dt; const k = SM[o + 6] / SM[o + 7]; if (k >= 1) { rmM(i); continue; }
      const type = SM[o + 12], big = SM[o + 8] > .7, hgt = Math.max(0, SM[o + 1] - SM[o + 11]), sd = SM[o + 9];
      SM[o + 4] = Math.max(type === 6 ? .35 : .25, SM[o + 4] + ((type === 6 ? .45 : .3) - k * (big ? .5 : .55)) * dt);
      const ws = .8 + hgt * (big ? .12 : .35); SM[o + 3] += (O.wx * ws - SM[o + 3]) * dt * .7 + Math.sin(T * .8 + sd) * .18 * dt; SM[o + 5] += (O.wz * ws - SM[o + 5]) * dt * .7 + Math.cos(T * .7 + sd) * .18 * dt;
      SM[o] += SM[o + 3] * dt; SM[o + 1] += SM[o + 4] * dt; SM[o + 2] += SM[o + 5] * dt; }
    st.tongues = O.nt; st.sparks = O.nsp; st.smoke = O.nsm; st.sims = map.size; FX119.st.tongues = O.nt; FX119.st.sparks = O.nsp; FX119.st.smoke = O.nsm; FX119.st.sims = map.size;
    return near;
  }
  /* ---------- gather instances: [x y z w | axis xyz h | T fade seed kind] ---------- */
  function build(map) {
    const HSM = map === FX119.sims && typeof SMK831 !== 'undefined' ? SMK831.p : null, nh = HSM ? HSM.length : 0;   /* the smoke of the homes' own hearths, out at the top of the roof (013, 027): it was boxes */
    const need = (O.nt + O.nsp + O.nsm + nh + map.size * 2 + 8) * 12; if (!FX119.q || FX119.q.length < need) FX119.q = new Float32Array(Math.max(need, (NT + NSP + NSM + 240 + MAXS * 2 + 8) * 12));
    const d = FX119.q; let o = 0; const push = (x, y, z, w, ax, ay, az, h, Tv, f, seed, kind) => { d[o] = x; d[o + 1] = y; d[o + 2] = z; d[o + 3] = w; d[o + 4] = ax; d[o + 5] = ay; d[o + 6] = az; d[o + 7] = h; d[o + 8] = Tv; d[o + 9] = f; d[o + 10] = seed; d[o + 11] = kind; o += 12; };
    for (let i = 0; i < O.nsm; i++) { const m = i * SMS, k = SM[m + 6] / SM[m + 7], type = SM[m + 12], hgt = Math.max(0, SM[m + 1] - SM[m + 11]), s0 = SM[m + 8];
      const sz = s0 * (1 + k * (type === 6 ? 1.6 : 3.2)) + hgt * (type === 6 ? .13 : .05), warm = Math.max(0, 1 - hgt / (type === 6 ? 5 : 1.8));
      const op = Math.min(1, k * (type === 6 ? 5 : 2.5)) * Math.pow(1 - k, type === 6 ? 1.1 : 1) * (type === 6 ? .95 : type === 5 ? .55 : .5);
      push(SM[m], SM[m + 1], SM[m + 2], sz, SM[m + 9] * 1.3 + SM[m + 6] * SM[m + 13], 1, k, sz * 2, warm, op, SM[m + 9], type); }
    for (let i = 0; i < nh; i++) { const p = HSM[i], k = p.a / 6, sz = p.s * (.75 + p.a * .16); push(p.x, p.y, p.z, sz, p.s * 40 + p.a * .12, 1, k, sz * 2, 0, .46 * Math.min(1, p.a * 1.6) * (1 - k) * Math.min(1, .55 + p.s * .3), p.s * 97 % 50, 2); }
    let gk = .8; try { gk = O.gk ?? .24 - .19 * Math.min(1, skyState().lvl || 1); } catch (_) {}   /* by day nobody sees a halo round a fire */
    /* the torch in her own hand comes last, by itself: it is drawn with the hand (hand(), 055t), after the water and the glass of the world, which would lie over it, and the wood stands in front of it */
    const T16 = map === FX119.sims && O.own ? map.get('brand16') : null, mine = T16 ? T16.slot : -1;
    for (const s of map.values()) { if (!s.seen || s === T16) continue; const g = (s.kind === 'big' ? 4.2 : s.big ? 1.4 + s.D * 1.4 : s.torch ? .9 : s.body ? 1.3 : 1.6 + s.D) * (.85 + .25 * s.puff) * Math.min(1, .3 + s.g);
      push(s.x + s.cx * .3, s.y + s.Lr * .35 + (s.body ? .7 : 0), s.z + s.cz * .3, g, 0, 1, 0, g * 2, 1, Math.min(1.2, .55 + s.heat * .5) * Math.min(1, s.g + .2) * gk, 0, 3);
      if (!s.torch && !s.body && !s.wood && !(s.bx || s.bz) && s.y < 400 && !HH.rooms16?.bed?.(s.id)) push(s.x, s.y + .02, s.z, s.D * (s.big ? .5 : .62), 0, 1, 0, 0, 1, Math.min(1, s.g + .3), (s.x * 7.1 + s.z * 3.3) % 50, 4); }
    const tongue = i => { const t = i * TS, vx = TP[t + 3] * .6, vy = TP[t + 4], vz = TP[t + 5] * .6, l = Math.hypot(vx, vy, vz) || 1, k = TP[t + 6] / TP[t + 7];
      push(TP[t], TP[t + 1], TP[t + 2], TP[t + 13], vx / l, vy / l, vz / l, TP[t + 14], TP[t + 15], Math.min(1, k * 8) * (1 - Math.pow(k, 3)), TP[t + 11], 0); };
    for (let i = 0; i < O.nt; i++) if (TP[i * TS + 12] !== mine) tongue(i);
    for (let i = 0; i < O.nsp; i++) { const p = i * SPS, nx = SP[p] - camEx, ny = SP[p + 1] - camEy, nz = SP[p + 2] - camEz, d2 = nx * nx + ny * ny + nz * nz; if (d2 < .9) continue; /* one right at the lens is a bright bar across the picture */ const v = Math.hypot(SP[p + 3], SP[p + 4], SP[p + 5]) || 1; const sw = Math.max(.0017 + SP[p + 11] * .0018, Math.sqrt(d2) * .0009); push(SP[p], SP[p + 1], SP[p + 2], sw, SP[p + 3] / v, SP[p + 4] / v, SP[p + 5] / v, sw + v * .010, /* a glowing crumb a few millimetres across, never under a pixel, drawn out by as much as it flies while a shutter is open (1/50 s). Across a room the centimetre ones read as gold bars */ SP[p + 11], 1, SP[p + 9], 1); }
    O.nh = 0; if (T16) { const o0 = o; for (let i = 0; i < O.nt; i++) if (TP[i * TS + 12] === mine) tongue(i); O.nh = (o - o0) / 12; }
    FX119.n = o / 12; return FX119.n;
  }
  /* ---------- shaders ---------- */
  function noiseTex() { if (!FOG119.tex) { FOG119.nz = fog9NoiseData(); const t = FOG119.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 128, 128, 0, gl.RGBA, gl.UNSIGNED_BYTE, FOG119.nz);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.generateMipmap(gl.TEXTURE_2D); } return FOG119.tex; }
  function prog() {
    if (O.prog) return O.prog;
    const vs = `attribute vec2 aQ;attribute vec4 iP;attribute vec4 iD;attribute vec4 iC;uniform mat4 uVP;uniform vec3 uCam;varying vec2 vUV;varying vec4 vC;varying float vD;varying float vA;
void main(){vec3 up=normalize(iD.xyz+vec3(0.,.0001,0.));float w=iP.w,h=iD.w,k=iC.w;vec3 P;vec2 uv=aQ;vA=0.;
if(k>3.5&&k<4.5){float a=iC.z*1.7;vec3 R=vec3(cos(a),0.,sin(a)),F=vec3(-sin(a),0.,cos(a));P=iP.xyz+R*aQ.x*w+F*(aQ.y*2.-1.)*w;uv=vec2(aQ.x,aQ.y*2.-1.);}
else if(k>1.5&&k!=3.){vec3 V=normalize(uCam-iP.xyz);vec3 R=cross(vec3(0.,1.,0.),V);float lr=length(R);R=lr<.001?vec3(1.,0.,0.):R/lr;vec3 U=normalize(cross(V,R));
 float c=cos(iD.x),s=sin(iD.x);vec2 c2=vec2(aQ.x,(aQ.y-.5)*2.);vec2 r2=vec2(c*c2.x-s*c2.y,s*c2.x+c*c2.y);P=iP.xyz+(R*r2.x+U*r2.y)*w;uv=vec2(aQ.x,aQ.y-.5);vA=iD.z;}
else{vec3 V=normalize(uCam-iP.xyz);if(k>1.5){up=vec3(0.,1.,0.);}vec3 R=cross(up,V);float lr=length(R);R=lr<.001?vec3(1.,0.,0.):R/lr;if(k>1.5){up=normalize(cross(V,R));}
float yo=(k>.5)?aQ.y-.5:aQ.y;P=iP.xyz+R*aQ.x*w+up*yo*h;/* the glow is in the eye, not in the air: drawn before the fire, or the ground cuts it off in a straight line */if(k>1.5){float l3=length(uCam-iP.xyz),b3=min(w*.75,l3*.55);P=iP.xyz+(P-iP.xyz)*(1.-b3/l3)+V*b3;}uv=vec2(aQ.x,yo);}
vUV=uv;vC=iC;vD=length(uCam-P);gl_Position=uVP*vec4(P,1.);}`;
    const fs = `precision mediump float;uniform float uTime,uInk,uSky,uFl,uFa;uniform sampler2D uN;varying vec2 vUV;varying vec4 vC;varying float vD;varying float vA;
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.55+vn(p*2.07+3.1)*.3+vn(p*4.3+7.7)*.15;}
vec3 ramp(float t){t=clamp(t,0.,1.);vec3 c=mix(vec3(.22,.02,.0),vec3(.85,.16,.02),smoothstep(0.,.32,t));c=mix(c,vec3(1.,.5,.07),smoothstep(.28,.58,t));c=mix(c,vec3(1.,.82,.32),smoothstep(.52,.8,t));return mix(c,vec3(1.,.97,.86),smoothstep(.8,1.,t));}
void main(){float k=vC.w,fd=1.-smoothstep(70.,170.,vD);vec2 uv=vUV;vec4 o=vec4(0.);
if(k<.5){
 /* a flame is a thin sheet of glowing soot, and one looks through it. What a sheet hides is what it sends out (a): one is orange, several behind one another go towards the light of the soot itself (B), which is as
    bright as a sunlit meadow by day and far brighter than anything else at night (docs/FIRE.md, "What a flame looks like") */
 float y=uv.y,sd=vC.z,yy=clamp(y,0.,1.);vec2 q=vec2(uv.x*1.3+sd*13.,y*1.9-uTime*2.7-sd*7.);float wv=texture2D(uN,q*.09+vec2(sd*.31,0.)).r;
 float n=fbm(q+vec2((wv-.5)*1.5,(wv-.5)*.5)),n2=vn(vec2(uv.x*4.5+sd*3.,y*5.-uTime*6.3)),n3=vn(vec2(uv.x*9.+sd*5.+n*2.,y*3.2-uTime*4.6));
 float x=uv.x+(n-.5)*1.15*yy+(n2-.5)*.38*yy,w=mix(.62,.07,pow(yy,.72))*(.72+.28*smoothstep(0.,.16,yy));
 float d=clamp(1.-abs(x)/max(w,.02),0.,1.);d=d*d*(3.-2.*d);
 float fil=1.-abs(2.*n3-1.);fil=.42+.9*fil*fil;                            /* threads of soot drawn upwards */
 float gone=smoothstep(.30,.95,yy+(n-.5)*.85);                               /* torn off at the top, never cut */
 float I=d*fil*(1.-gone)*smoothstep(0.,.10,y)*smoothstep(1.,.86,y);
 float tip=smoothstep(.12,.9,yy+(.5-vC.x)*.5);
 I*=vC.y*(.35+.65*vC.x);float a=1.-exp(-I*uFa);
 vec3 B=mix(vec3(1.36,.74,.25),vec3(1.12,.36,.055),tip)*uFl;B+=vec3(.0,.16,.14)*uFl*smoothstep(.55,1.,I)*(1.-tip);
 float blue=smoothstep(.16,.02,y)*d*(1.-uSky*.75);
 o=vec4(B*a+vec3(.05,.10,.26)*blue*vC.y*.35,a);}
else if(k<1.5){float y=uv.y,m=(1.-smoothstep(.15,1.,abs(uv.x)))*smoothstep(-.5,-.1,y)*smoothstep(.5,.25,y);o=vec4(ramp(vC.x*1.05)*m*(.4+1.6*(y+.5))*1.8,0.);}
else if(k<2.5||k>4.5){
 /* smoke on the fog's noise: billows, wisps, slope lighting, firelight from below, Beer-Lambert thickness */
 vec2 p=vec2(uv.x,uv.y*2.);float r=length(p),sd=vC.z,ag=vA;bool dark=k>5.5,steam=k>4.5&&k<5.5;
 vec2 qn=p*.3+vec2(sd*.37,sd*.61);float w1=texture2D(uN,qn*.6+vec2(0.,-ag*.22)).r;vec2 qw=qn+(w1-.5)*.36+vec2(0.,-ag*.38);
 float b=texture2D(uN,qw).b,b2=texture2D(uN,qw*2.1+.3).b,wsp=texture2D(uN,qw*3.3+.7).a;float sh=b*.6+b2*.3+w1*.1;
 float dens=smoothstep(1.,.12,r+(.55-sh)*.95)*(.42+sh*.95);dens=max(dens-(1.-wsp)*.24*smoothstep(.3,1.,r),0.);
 float bx=texture2D(uN,qw+vec2(.014,0.)).b,by=texture2D(uN,qw+vec2(0.,.014)).b;vec3 nrm=normalize(vec3((b-bx)*7.+p.x*.7,(b-by)*7.+p.y*.7,1.));
 float top=clamp(nrm.y*.6+.5,0.,1.),under=clamp(-nrm.y*.7+.35,0.,1.),ao=mix(.5,1.,smoothstep(.2,.8,sh));
 vec3 base=dark?vec3(.052,.043,.038):steam?vec3(.86,.87,.89):vec3(.42,.41,.4);vec3 skyc=vec3(.55,.58,.64)*(.22+.78*uSky);
 vec3 col=base*(.5+.5*ao)+base*skyc*top*(dark?1.3:.9)+(dark?vec3(.1,.09,.085)*top*uSky:vec3(0.));
 float wm=vC.x*vC.x;col+=vec3(1.,.36,.08)*wm*under*(dark?1.15:.8)*(.6+.4*sh)+vec3(1.,.42,.12)*vC.x*.16;
 float a=(1.-exp(-dens*(dark?3.2:steam?1.4:1.6)))*vC.y;o=vec4(col*a,a);}
else if(k<3.5){vec2 p=vec2(uv.x,uv.y*2.);float r=length(p);float m=exp(-r*r*3.2)*vC.y;o=vec4(vec3(1.,.48,.14)*m*.42,0.);}
else{float r=length(uv);vec2 g=uv*4.2+vC.z;vec2 i=floor(g),f=fract(g);float md=8.,md2=8.;vec2 id=vec2(0.);
for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 b=vec2(float(x),float(y));vec2 c=b+vec2(h1(i+b),h1(i+b+9.1))-f;float d=dot(c,c);if(d<md){md2=md;md=d;id=i+b;}else if(d<md2)md2=d;}
float crack=1.-smoothstep(.0,.12,sqrt(md2)-sqrt(md));float pul=.6+.4*sin(uTime*(1.1+h1(id)*1.7)+h1(id)*6.28);float m=1.-smoothstep(.72,1.,r+(vn(uv*3.)-.5)*.3);
float hot=crack*pul+.18*pul*(1.-r);vec3 col=ramp(.3+.45*hot);float dark=m*(1.-crack)*.62;o=vec4(col*hot*m*1.3*(1.-dark)*vC.y+vec3(.03,.02,.02)*dark,dark);}
gl_FragColor=o*fd;}`;
    const p = mkProg(vs, fs); O.prog = p;
    if (!FX119.qb) { FX119.qb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, FX119.qb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, 0, 1, 0, 1, 1, -1, 0, 1, 1, -1, 1]), gl.STATIC_DRAW); }
    if (!FX119.buf) FX119.buf = gl.createBuffer(); return p;
  }
  /* the GPU spark field: stateless streaks carried downwind from up to eight big fires */
  function gprog() {
    if (O.gprog) return O.gprog;
    const vs = `attribute vec2 aQ;attribute float aI;uniform mat4 uVP;uniform vec3 uCam,uWind;uniform float uTime,uN;uniform vec4 uF[8],uG[8];varying float vT;varying float vX;varying float vD;
float hh(float n){return fract(sin(n*12.9898+78.233)*43758.5453);}
vec3 path(vec3 p0,float s,float h,float sd,float L){float rise=(1.6+2.6*h)*(1.-exp(-s*1.1))*(1.+L*.35)-.12*s*s;
 return p0+vec3(0.,rise,0.)+uWind*s*(1.1+h*1.9)+vec3(sin(s*3.1+sd*20.),0.,cos(s*2.7+sd*17.))*.38*s;}
void main(){float fi=mod(aI,uN);vec4 F=uF[0],G=uG[0];for(int j=1;j<8;j++){if(float(j)==fi){F=uF[j];G=uG[j];}}
 float h1=hh(aI),h2=hh(aI+.37),h3=hh(aI+.71),h4=hh(aI+1.13);vT=0.;vX=0.;vD=0.;
 if(h4>F.w||uN<.5){gl_Position=vec4(2.,2.,2.,1.);return;}
 float life=1.7+h1*2.6,t=fract(uTime/life+h2),s=t*life,a=h3*6.2832,r=sqrt(h1)*G.x*.55;
 vec3 p0=F.xyz+vec3(cos(a)*r,G.y*(.1+.45*h2),sin(a)*r);vec3 P=path(p0,s,h3,h1,G.y),P2=path(p0,max(0.,s-.09),h3,h1,G.y);
 vec3 dir=P-P2;float len=max(length(dir),.02);vec3 up=dir/len;vec3 V=normalize(uCam-P);vec3 R=cross(up,V);float lr=length(R);R=lr<.001?vec3(1.,0.,0.):R/lr;
 float wd=.011+.013*h3;vec3 Q=mix(P2,P,aQ.y)+R*aQ.x*wd;vT=(1.-t)*smoothstep(0.,.05,t)*(.65+.35*sin(uTime*(9.+h4*13.)+h1*40.));vX=aQ.x;vD=length(uCam-Q);gl_Position=uVP*vec4(Q,1.);}`;
    const fs = `precision mediump float;varying float vT;varying float vX;varying float vD;void main(){if(vT<=0.)discard;vec3 c=mix(vec3(.85,.16,.02),vec3(1.,.78,.34),vT*vT);float a=(1.-abs(vX))*vT*1.7*(1.-smoothstep(60.,150.,vD));gl_FragColor=vec4(c*a,0.);}`;
    const p = mkProg(vs, fs); O.gprog = p; const idx = new Float32Array(GSN); for (let i = 0; i < GSN; i++) idx[i] = i; O.gbuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, O.gbuf); gl.bufferData(gl.ARRAY_BUFFER, idx, gl.STATIC_DRAW); return p;
  }
  const GF = new Float32Array(32), GG = new Float32Array(32), BIG = [];
  /* only the flame in her hand */
  const NONE = new Map(); function hand(vp) { if (!O.nh || !O.own) return; O.only = 1; try { draw(vp, NONE); } finally { O.only = 0; } }
  function draw(vp, map) {
    if (!IB.ext) return; const ext = IB.ext, now = performance.now() / 1000, own = map === FX119.sims || O.only ? O.nh || 0 : 0, count = O.only ? own : FX119.n - own, off = O.only ? (FX119.n - own) * 48 : 0;
    if (count > 0) { const pr = prog(); if (!pr || !pr.p) return; const A = pr.a; gl.useProgram(pr.p); enableAttrs(A.aQ, A.iP, A.iD, A.iC);
      gl.uniformMatrix4fv(pr.u.uVP, false, vp); gl.uniform3f(pr.u.uCam, camEx, camEy, camEz); gl.uniform1f(pr.u.uTime, now % 600);
      if (pr.u.uInk) gl.uniform1f(pr.u.uInk, S.drawn84 === 'off' || S.drawn84 === false ? 0 : 1); if (pr.u.uSky) { const sk = skyState(); gl.uniform1f(pr.u.uSky, Math.min(1, sk.lvl || 1)); } if (pr.u.uFl) { const sk = Math.min(1, skyState().lvl || 1); gl.uniform1f(pr.u.uFl, O.fl ? O.fl[0] : .98 + .06 * sk); gl.uniform1f(pr.u.uFa, O.fl ? O.fl[1] : 1.05); }
      gl.activeTexture(gl.TEXTURE13); gl.bindTexture(gl.TEXTURE_2D, noiseTex()); gl.activeTexture(gl.TEXTURE0); if (pr.u.uN) gl.uniform1i(pr.u.uN, 13);
      gl.bindBuffer(gl.ARRAY_BUFFER, FX119.qb); gl.vertexAttribPointer(A.aQ, 2, gl.FLOAT, false, 8, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, FX119.buf); gl.bufferData(gl.ARRAY_BUFFER, FX119.q.subarray(0, FX119.n * 12), gl.STREAM_DRAW);
      gl.vertexAttribPointer(A.iP, 4, gl.FLOAT, false, 48, off); gl.vertexAttribPointer(A.iD, 4, gl.FLOAT, false, 48, 16 + off); gl.vertexAttribPointer(A.iC, 4, gl.FLOAT, false, 48, 32 + off);
      ext.vertexAttribDivisorANGLE(A.iP, 1); ext.vertexAttribDivisorANGLE(A.iD, 1); ext.vertexAttribDivisorANGLE(A.iC, 1);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.disable(gl.CULL_FACE);
      ext.drawArraysInstancedANGLE(gl.TRIANGLES, 0, 6, count);
      ext.vertexAttribDivisorANGLE(A.iP, 0); ext.vertexAttribDivisorANGLE(A.iD, 0); ext.vertexAttribDivisorANGLE(A.iC, 0); }
    /* sparks on the wind from the nearest big fires */
    BIG.length = 0; for (const s of map.values()) if (s.big && s.d2 < 140 * 140 && s.g > .15) BIG.push(s); BIG.sort((a, b) => a.d2 - b.d2); const nF = Math.min(8, BIG.length);
    st.gpuSparks = 0; if (nF) { const gp = gprog(); if (gp && gp.p) { for (let j = 0; j < 8; j++) { const s = BIG[Math.min(j, nF - 1)]; GF[j * 4] = s.x; GF[j * 4 + 1] = s.y; GF[j * 4 + 2] = s.z; GF[j * 4 + 3] = Math.min(1, s.g) * (s.kind === 'big' ? 1 : .55) * (1 - Math.min(1, WX.r || 0) * .6); GG[j * 4] = s.D; GG[j * 4 + 1] = s.Lr; }
      const n = CAP.gs[q()]; st.gpuSparks = n; const A = gp.a; gl.useProgram(gp.p); enableAttrs(A.aQ, A.aI); gl.uniformMatrix4fv(gp.u.uVP, false, vp); gl.uniform3f(gp.u.uCam, camEx, camEy, camEz);
      gl.uniform3f(gp.u.uWind, O.wx * 1.6, 0, O.wz * 1.6); gl.uniform1f(gp.u.uTime, now % 600); gl.uniform1f(gp.u.uN, nF); gl.uniform4fv(gp.u['uF[0]'] || gp.u.uF, GF); gl.uniform4fv(gp.u['uG[0]'] || gp.u.uG, GG);
      gl.bindBuffer(gl.ARRAY_BUFFER, FX119.qb); gl.vertexAttribPointer(A.aQ, 2, gl.FLOAT, false, 8, 0); gl.bindBuffer(gl.ARRAY_BUFFER, O.gbuf); gl.vertexAttribPointer(A.aI, 1, gl.FLOAT, false, 4, 0); ext.vertexAttribDivisorANGLE(A.aI, 1);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.disable(gl.CULL_FACE); ext.drawArraysInstancedANGLE(gl.TRIANGLES, 0, 6, n); ext.vertexAttribDivisorANGLE(A.aI, 0); } }
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(true); gl.enable(gl.CULL_FACE);
    try { restoreProgE(); } catch (_) {}
  }
  /* ---------- the frame ---------- */
  function clearAll() { for (const id of [...FX119.sims.keys()]) kill(FX119.sims, id); O.nt = 0; O.nsp = 0; O.nsm = 0; FX119.n = 0; O.haze = 0; }
  const abs2 = s => s.hx16 * s.hx16 + s.hy16 * s.hy16 + s.hz16 * s.hz16;
  function follow(map) { for (const s of map.values()) { const e = s.e; if (!e || !s.body) continue; const y = e === P ? P.y : e.y; s.dx += e.x - s.x; s.dz += e.z - s.z; s.x = e.x; s.y = y; s.z = e.z; } }
  function tick() {
    const t0 = performance.now(), now = t0 / 1000, dt = Math.max(0, Math.min(.05, now - (O.lt || now))); O.lt = now;   /* never less than nought: a flame of less than no age has no heat, for good, and its light turns black whatever it reaches (28 Dec) */
    if (IN.on) return; if (O.IS.size) for (const id of [...O.IS.keys()]) kill(O.IS, id);
    if (S.flames84 === false || CAS.on || !running) { if (FX119.sims.size || O.nt || O.nsm) clearAll(); return; }
    O.gT -= dt; if (O.gT <= 0) { O.gT = .25; gather(); try { O.pu = pushers89(); } catch (_) { O.pu = null; } }
    /* the torch goes where her hand goes, every picture: asked four times a second it hung in the air behind her */
    for (let i = 0; i < O.nsrc; i++) { const F = O.srcV[i]; if (F.id !== 'brand16') continue; const at = TORCH16.isLit() && HH.tools16?.torchAt ? HH.tools16.torchAt() : null, s = FX119.sims.get('brand16'); if (at) { if (s) { s.hx16 = at[0] - s.x; s.hy16 = at[1] - s.y; s.hz16 = at[2] - s.z; s.held16 = abs2(s) < 1.5 ? 1 : 0; } F.x = at[0]; F.y = at[1]; F.z = at[2]; } else if (s) s.held16 = 0; break; }
    const near = step(FX119.sims, O.srcV, O.nsrc, dt, false); build(FX119.sims);
    let he = 0; for (const H of O.house.values()) he += H.em.length; st.houseEm = he;
    if (now - (VX84.fireEvT || 0) > 1) { VX84.fireEvT = now; emit84('hh:fire', { near, count: O.nsrc }); }
    st.frames++; st.ms = st.ms * .95 + (performance.now() - t0) * .05;
  }
  return { O, st, TP, SM, SP, add, gather, step, build, draw, hand, tick, clearAll, flamePart, isFlame, houseEm, sim, kill, noiseTex, CAP };
})();

/* ---------- take over the FIRE119 core (same state object, same settings switch, same debug API) ---------- */
tickFire119 = function () { try { FL16.tick(); } catch (e) { FX119.err = String(e && e.message); } };
draw119 = function () { if (FX119.n || FX119.sims.size) FL16.draw(mVP, FX119.sims); };
vx84FireSources = function () { FL16.gather(); return FL16.O.srcV; };

/* ---------- 1. no flame boxes: fire props keep stones and logs; the campfire block is a ring of stones and logs ---------- */
IB.meshes.rock16 = () => ({ buf: crownBuf, n: crownV.length / 6 });
{ const cf = BID.campfire; if (cf && B[cf]) Object.assign(B[cf], { solid: false, trans: true, opq: false }); }
HH.on('drawProps:gate', function () {
  if (!IB.ext || !PF.L) return; const fl = S.flames84 !== false;
  const far = (FARS[S.dist] || 66) + 6; const fx = bmOn ? bm.fx : camEx, fz = bmOn ? bm.fz : camEz; const lim = bmOn ? Math.max(60, bm.dist * 1.6) : far; const L2 = lim * lim; let hid = 0;
  for (const p of props) { const dx = p.cx - fx, dz = p.cz - fz, d2 = dx * dx + dz * dz; if (d2 > L2) continue; if (bmOn && bm.clipY < 900 && p.y > bm.clipY) continue; if (!frusSphere(p.cx, p.y + 1, p.cz, Math.max(p.W || 1, p.D || 1) + 2)) continue;
    if (p._lv !== worldVer) { p._lv = worldVer; p._sun = sunFrac(Math.floor(p.cx), p.y + 1, Math.floor(p.cz)); p._bl = blight[IDX(clamp(Math.floor(p.cx), 0, SX - 1), clamp(p.y, 0, SY - 1), clamp(Math.floor(p.cz), 0, SZ - 1))] / 10; }
    const a = p.visualYaw1 ?? p.rot * Math.PI / 2, c = Math.cos(a), s = Math.sin(a); const fire = fl && FL16.flamePart(p.t, p.tid) && (p.cx - camEx) ** 2 + (p.cz - camEz) ** 2 < 61 * 61;
    const made = HH.made16 && HH.made16.on && HH.made16.take(p);   /* 055zzzzzzzzf builds it out of real pieces: only what glows is left for here */
    for (const qp of p.t.parts) { if (made && (!qp[7] || HH.made16.dark[p.tid])) continue; if (fire && qp[7]) { const col = qp[6]; if (col && col[0] >= .8 && col[2] <= .5) { hid++; continue; } } const lx = qp[0], lz = qp[2], col = qp[6];
      if (made) { ibAdd('made16glow', p.cx + c * lx + s * lz, p.y + qp[1] + (p._my16 || 0), p.cz - s * lx + c * lz, a, qp[3] * .82, qp[4] * .86, qp[5] * .82, col[0] * .86, col[1] * .62, col[2] * .34, 1, 1, p._sun, p._bl); continue; }
      ibAdd('cube', p.cx + c * lx + s * lz, p.y + qp[1], p.cz - s * lx + c * lz, a, qp[3], qp[4], qp[5], col[0], col[1], col[2], 1, qp[7] ? 1 : 0, p._sun, p._bl); } }
  /* campfire blocks: eight stones round a coal bed and two crossed logs; burnt black when the fire is out */
  const cfb = BID.campfire; let ncf = 0; if (cfb) { if (!FL16.O.cfScan) { FL16.O.cfScan = true; for (let i = 0; i < world.length; i++) if (world[i] === cfb) FL16.O.cf.add(i); }
    for (const i of FL16.O.cf) { if (world[i] !== cfb) continue; const y = (i / (SX * SZ)) | 0, r = i - y * SX * SZ, z = (r / SX) | 0, x = r - z * SX; const dx = x + .5 - fx, dz = z + .5 - fz; if (dx * dx + dz * dz > L2 || !frusSphere(x + .5, y + .3, z + .5, 1.2)) continue;
      ncf++; if (HH.hearth16?.camp) continue;   /* laid by 055zzzzzzzzh, out of real pieces */ const lit = lights.has(i), sun = sunFrac(x, y + 1, z), bl = blight[i] / 10;
      for (let k = 0; k < 8; k++) { const an = k / 8 * 6.2832 + (x * 3 + z) % 1, h = hash3(x * 8 + k, z, y, 91), rr = .38 + h * .06; ibAdd('rock16', x + .5 + Math.cos(an) * rr, y + .07, z + .5 + Math.sin(an) * rr, an, .11 + h * .05, .08 + h * .04, .1 + h * .05, .38 + h * .1, .36 + h * .09, .33 + h * .08, 1, 0, sun, bl); }
      const lc = lit ? [.2, .12, .07] : [.09, .08, .07]; ibAdd('cube', x + .5, y + .07, z + .5, .62, .74, .1, .11, lc[0], lc[1], lc[2], 1, 0, sun, bl); ibAdd('cube', x + .5, y + .12, z + .5, 2.2, .7, .1, .1, lc[0] * 1.1, lc[1] * 1.1, lc[2] * 1.1, 1, 0, sun, bl);
      if (!lit || !fl) ibAdd('cube', x + .5, y + .015, z + .5, 0, .5, .03, .5, lit ? 1 : .3, lit ? .45 : .29, lit ? .12 : .27, 1, lit ? 1 : 0, sun, bl); } }
  FL16.st.boxesHidden = hid; FL16.st.campfires = ncf; ibFlush(PF.L); return false;
}, { id: 'lead-firelook16-props', owner: 'lead', order: -1, stage: 'drawProps#instances105' });
/* the night bloom (009) took 16 single taps on two fixed rings, so every spark, ember and lamp grew a ring of copies of
   itself. Rotating and spreading the taps per pixel (interleaved gradient noise) melts the copies into one soft halo, at
   the same cost; the film grain already there hides the little noise left. */
{ const OLD = 'for(int i=0;i<8;i++){float an=float(i)*.785;vec2 o=vec2(cos(an),sin(an))*uPx*9.;',
    NEW = 'float ign16=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));for(int i=0;i<8;i++){float an=(float(i)+ign16)*.785;vec2 o=vec2(cos(an),sin(an))*uPx*(4.+9.*fract(ign16*7.13+float(i)*.618));';
  const mk = mkProg; mkProg = function (vs, fs) { if (typeof fs === 'string' && fs.indexOf(OLD) >= 0) { fs = fs.replace(OLD, NEW); FL16.st.bloom16 = 1; } return mk.call(this, vs, fs); };
}
/* the chunk mesher leaves campfire cells empty so the ground shows under the ring */
/* a bad index in the dirty set (some older writer) handed buildChunkNow an undefined chunk, which threw: skip it, keep the first stack */
{ const b0 = buildChunkNow; buildChunkNow = function (c) { if (!c) { FL16.st.badChunk = (FL16.st.badChunk | 0) + 1; if (!FL16.st.badAt) FL16.st.badAt = String(new Error().stack).slice(0, 600); return; } return b0.apply(this, arguments); }; }
{ const old = meshChunk; meshChunk = function (c) { const cf = BID.campfire, cells = FL16.O.cf; if (!cf || !cells.size) return old.apply(this, arguments);
    const x0 = c.cx * CH - 1, z0 = c.cz * CH - 1, x1 = x0 + CH + 1, z1 = z0 + CH + 1, saved = []; for (const i of cells) { if (world[i] !== cf) continue; const y = (i / (SX * SZ)) | 0, r = i - y * SX * SZ, z = (r / SX) | 0, x = r - z * SX; if (x < x0 || x > x1 || z < z0 || z > z1) continue; saved.push(i); world[i] = 0; }
    try { return old.apply(this, arguments); } finally { for (const i of saved) world[i] = cf; } }; }
{ const old = setBlock; setBlock = function (x, y, z, b) { const i = inB(x, y, z) ? IDX(x, y, z) : -1, was = i >= 0 ? world[i] : 0, r = old.apply(this, arguments); const cf = BID.campfire;
    if (r && cf && i >= 0) { if (b === cf) FL16.O.cf.add(i); else if (was === cf) FL16.O.cf.delete(i); } return r; }; }
HH.on('startGame:before', function () { FL16.O.cf.clear(); FL16.O.cfScan = false; FL16.clearAll(); FL16.O.house.clear(); }, { id: 'lead-firelook16-reset', owner: 'lead', order: 1191 });
/* the house fire threw orange cubes (burstCol); the flames and the spark field replace them */
{ const ob = burstCol; burstCol = function () { if (FL16.O.mute) return; return ob.apply(this, arguments); };
  const ot = fireTick; fireTick = function () { FL16.O.mute = S.flames84 !== false; try { return ot.apply(this, arguments); } finally { FL16.O.mute = false; } }; }

/* ---------- 2. indoors: hearths burn in rooms too ---------- */
const PROPID16 = t => { for (const k in PROP_TYPES) if (PROP_TYPES[k] === t) return (t.id = k); return ''; };
{ const IS = FL16.O.IS; const ISRC = [];
  const oldP = inProp; inProp = function (t, x, z, rot) {
    const fq = S.flames84 !== false && FL16.flamePart(t, t.id || PROPID16(t)); if (!fq) return oldP.apply(this, arguments);
    const [W, D] = propRotDims(t, rot); const cx = x + W / 2, cz = z + D / 2, a = rot * Math.PI / 2, c = Math.cos(a), s = Math.sin(a);
    for (const qp of t.parts) { const col = qp[6]; if (qp[7] && col && col[0] >= .8 && col[2] <= .5) continue; setTRS(tA, cx + c * qp[0] + s * qp[2], qp[1], cz - s * qp[0] + c * qp[2], a, qp[3], qp[4], qp[5]); gl.uniformMatrix4fv(progE.u.uModel, false, tA); gl.uniform4f(progE.u.uColor, col[0], col[1], col[2], 1); gl.uniform1f(progE.u.uEmit, qp[7]); gl.drawArrays(gl.TRIANGLES, 0, cubeV.length / 6); }
    const k = FL16.O.inN; if (k < 8) { let o = ISRC[k]; if (!o) o = ISRC[k] = { id: '', x: 0, y: 0, z: 0, s: .5, kind: 'fire', Q: 0, g: 1, bx: 0, bz: 0, e: null }; o.id = 'in' + k; o.x = cx + c * fq[0] + s * fq[2]; o.y = fq[1]; o.z = cz - s * fq[0] + c * fq[2]; o.s = Math.max(.22, Math.max(fq[3], fq[5])); o.kind = t.id === 'torch' ? 'torch' : 'fire'; FL16.O.inN++; }
  };
  const oldR = renderInterior; renderInterior = function () { FL16.O.inN = 0; const r = oldR.apply(this, arguments);
    try { if (S.flames84 !== false && FL16.O.inN) { if (FX119.sims.size) FL16.clearAll(); const now = performance.now() / 1000, dt = Math.min(.05, now - (FL16.O.ilt || now)); FL16.O.ilt = now; FL16.O.pu = null;
        FL16.step(IS, ISRC, FL16.O.inN, dt, true); FL16.build(IS); FL16.draw(mIn, IS); FL16.st.indoor = IS.size; } else if (IS.size) { for (const id of [...IS.keys()]) FL16.kill(IS, id); } } catch (e) { FX119.err = String(e && e.message); }
    return r; };
  HH.on('startGame:before', function () { for (const id of [...IS.keys()]) FL16.kill(IS, id); }, { id: 'lead-firelook16-inreset', owner: 'lead', order: 1192 }); }

/* ---------- 3. haze: big fires tint the fog orange-red near them ---------- */
{ const FC = [0, 0, 0]; const old = setFogU; setFogU = function (p, near, far, col) { const h = FL16.O.haze; if (h > .01 && !IN.on && col) { const sk = .35 + .65 * Math.min(1, (typeof skyState === 'function' ? 1 : 1));
    FC[0] = col[0] + (.62 * sk - col[0]) * h; FC[1] = col[1] + (.24 * sk - col[1]) * h; FC[2] = col[2] + (.09 * sk - col[2]) * h; return old.call(this, p, near * (1 - .45 * h), far * (1 - .3 * h), FC); } return old.apply(this, arguments); }; }

window.FIRELOOK16 = { stats: () => Object.assign({}, FL16.st, { srcs: FL16.O.nsrc, err: FX119.err || FL16.O.err || null }), FL16,
  provider(fn) { FL16.O.providers.push(fn); },
  /* QA: a burning house at the nearest finished lot, a flame sheet, a burning walker */
  house() { const l = lots.filter(l => l.state === 'done').sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0]; if (!l) return null; startFire(l); const f = fires.find(f => f.lot === l.id); if (f) f.burn = 20; return l.id; },
  sheet(d, D, Qv) { const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw), x = P.x + fx * (d || 6), z = P.z + fz * (d || 6), y = (surfY(x, z) ?? P.y); FX119.extra.push({ id: 'qa16-' + FX119.extra.length, x, y: y + .05, z, s: D || 1.4, kind: 'sheet', Q: Qv || 1600, g: 1 }); return FX119.extra.length; } };
/* ===================== [FIRE LOOK 16] END ===================== */
