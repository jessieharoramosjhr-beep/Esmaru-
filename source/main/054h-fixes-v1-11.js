/* ===================== [FIXES v1.11] BEGIN ===================== */
/* Bug fixes from Jessie's play reports (she plays on a controller): sleeping, buildings and ruins.
   Test hook: tests set window.__HH_TEST before the page loads; only then is __fix111 exposed. */
const FIX111 = { err: '', held: [], heldT: 0, flushing: false };
function fixErr111(where, err) { FIX111.err = where + ': ' + String(err && err.message || err); }

/* ---------- 1. Sleep on a controller ----------
   The handheld controller layer ([HANDHELD ACCESS v120.2], on by default) drives every open panel itself and never reached the
   sleep panel's own buttons, so on a controller:
     - the highlight landed on the "8h" hour button (the first button styled as primary), and A only picked 8 hours again:
       Sleep and save could not be confirmed;
     - B went Back (to Pause, when the panel was opened from there), and a Menu tap opened the controller menu.
   Here, the sleep panel owns the controller while it is open: A sleeps (or waits), D-pad or stick left and right change the
   hours, LB and RB jump four hours, B goes back, Menu does nothing. While resting, B wakes you; nothing else ends the rest. */
const SLP111 = { prev: null, navT: 0, dir: 0, open: false };
function sleepPadText111() {
  const n = i => { try { return String(bn(i)).replace(/<[^>]*>/g, ''); } catch (_) { return ['A', 'B'][i] || ''; } };
  const tip = document.querySelector('#sleep65 .sleepPad65'); if (!tip) return;
  const run = SLEEP65.phase === 'running', wait = SLEEP65.kind === 'wait';
  const want = run ? n(1) + ' ' + (wait ? 'stop waiting' : 'wake up') : '← / → hours · LB / RB four hours · ' + n(0) + ' ' + (wait ? 'wait' : 'sleep') + ' · ' + n(1) + ' back';
  if (tip.textContent !== want) tip.textContent = want;
}
{ const old = padTick;
  padTick = function (dt) {
    try {
      const panel = document.getElementById('sleep65');
      /* a sleep choice whose panel another screen replaced is over: do not leave it half-open (it blocked keys and pad) */
      if (SLEEP65.phase === 'choose' && !panel) { SLEEP65.phase = ''; if (scr.oninput) scr.oninput = null; }
      if (!SLEEP65.phase || !panel) {
        if (SLP111.open) { SLP111.open = false; SLP111.prev = null; try { HH.handheld1202 && HH.handheld1202.settle(); } catch (_) {} }
        return old.apply(this, arguments);
      }
      const g = padGet(); if (!g) return old.apply(this, arguments);
      if (CONTROLLER71.capture) return old.apply(this, arguments);
      const B = g.buttons.map(b => !!(b && (b.pressed || b.value > .5)));
      /* buttons still down from the press that opened the panel do not count until let go */
      if (!SLP111.open || !SLP111.prev) { SLP111.open = true; SLP111.prev = B.slice(); SLP111.navT = 0; SLP111.dir = 0; }
      const prev = SLP111.prev, pr = i => B[i] && !prev[i]; SLP111.prev = B.slice(); PAD.prev = B.slice();
      inp.mx = inp.mz = 0; PAD.ownMove = false;
      const step = Math.max(.001, Math.min(.1, +dt || 1 / 60));
      if (SLEEP65.phase === 'choose') {
        const ax = dz(g.axes[0] || 0), dir = B[15] || ax > .55 ? 1 : B[14] || ax < -.55 ? -1 : 0;
        SLP111.navT -= step;
        if (dir && (dir !== SLP111.dir || SLP111.navT <= 0)) { sleepAdjust65(SLEEP65.hours + dir); SLP111.navT = dir !== SLP111.dir ? .3 : .12; }
        SLP111.dir = dir;
        if (pr(4)) sleepAdjust65(SLEEP65.hours - 4); else if (pr(5)) sleepAdjust65(SLEEP65.hours + 4);
        const start = panel.querySelector('[data-sleep65="start"]');
        if (start && PAD.focus !== start) padFocus(start);
        if (pr(0)) startSleep65();
        else if (pr(1)) closeSleep65();
      } else {
        const stop = panel.querySelector('[data-sleep65="stop"]');
        if (stop && PAD.focus !== stop) padFocus(stop);
        if (pr(1)) SLEEP65.stop = true;
      }
      sleepPadText111();
      try { padHints('menu'); } catch (_) {}
      return;
    } catch (err) { fixErr111('sleep pad', err); return old.apply(this, arguments); }
  };
}
/* the selected hour preset was styled as a primary button, which is what pulled the controller highlight off "Sleep and save" */
{ const old = sleepPreview65;
  sleepPreview65 = function () { const r = old.apply(this, arguments);
    try { scr.querySelectorAll('[data-sleep-hours65]').forEach(b => { const on = Number(b.dataset.sleepHours65) === SLEEP65.hours; b.classList.remove('pri'); b.classList.toggle('on111', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }); } catch (_) {}
    return r; };
}
{ const st = document.createElement('style'); st.textContent = '.sleepPresets65 .btn.on111{background:#c9a35b;color:#1d1710;border-color:#f2d9a0}'; document.head.appendChild(st); }

/* Story panels (panel70) that arrive while the sleep panel is open wait until you wake, then show in order. Before this, the
   heir's "The Crown is in power" panel (and other timed story panels) replaced the sleep panel before it could be confirmed. */
{ const old = panel70;
  panel70 = function () {
    if (SLEEP65.phase && !FIX111.flushing) {
      FIX111.held.push([this, [...arguments]]);
      if (!FIX111.heldT) { const flush = () => { FIX111.heldT = 0;
          if (SLEEP65.phase || inMenu || !running) { FIX111.heldT = setTimeout(flush, 600); return; }
          const a = FIX111.held.shift(); if (a) { FIX111.flushing = true; try { old.apply(a[0], a[1]); } catch (err) { fixErr111('held panel', err); } finally { FIX111.flushing = false; } }
          if (FIX111.held.length) FIX111.heldT = setTimeout(flush, 600); };
        FIX111.heldT = setTimeout(flush, 600); }
      return null;
    }
    return old.apply(this, arguments);
  };
}

/* ---------- 2. Stone works: dry-stone walls, terraces and small ruins laid as rubble, not cubes ----------
   Jessie: "make sure the ruins on the islands don't look blocky" (references: ruined rubble-stone houses with broken stepped tops,
   stones of every size, fallen stones at the foot, plants in the joints). The stone structures the island generates ([WORLD
   FEATURES v119]: paredes de piedra seca and bancales; the small ruins of scatterRuins) were whole 1 m cubes of cobble, and the
   smoothed ground around them dipped away: a black band at the foot of a wall and see-through holes beside terraces on a slope.
   Now:
   - each is drawn as coursed rubble: irregular stones of 0.25 to 0.6 m in courses that run across the cells, dark joints between,
     a capping of rounded stones on the walls, a flush top on the terraces, broken stepped tops on ruins, fallen stones at the foot
     and a few tufts in the joints. The cells stay where they were: you still climb, vault and mine them;
   - the wall's footing goes down to the lowest ground beside it, and the smoothed ground no longer averages a wall column in:
     a terrace's grass now meets the top of its wall and the field meets its foot, with no gap. */
const STW111 = { feats: [], mask: null, sig: '', err: '', stones: 0, built: 0, t: 0 };
function stwMats111() { return new Set([BID.cobble, BID.stone_brick, BID.mossy, BID.mossy_cobble].filter(v => v != null)); }
/* find them right after the land is made (new world or loaded save: both run generate before any edits or houses) */
function stwScan111() {
  const mats = stwMats111(), cand = new Map();
  for (let z = 1; z < SZ - 1; z++) for (let x = 1; x < SX - 1; x++) { const h = terrainHeights[x + z * SX]; for (let y = h + 1; y <= Math.min(SY - 1, h + 8); y++) { const i = IDX(x, y, z), b = world[i]; if (mats.has(b)) cand.set(i, b); } }
  const feats = [], done = new Set(), logs = (typeof PKW119 !== 'undefined' && PKW119.log) || [];
  for (const [i0] of cand) { if (done.has(i0)) continue; const cells = [], q = [i0]; done.add(i0);
    while (q.length) { const i = q.pop(); cells.push(i); const [x, y, z] = idxXYZ(i);
      for (let dy = -1; dy <= 1; dy++) for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) { const X = x + dx, Y = y + dy, Z = z + dz; if (!inB(X, Y, Z)) continue; const j = IDX(X, Y, Z); if (cand.has(j) && !done.has(j)) { done.add(j); q.push(j); } } }
    /* every group, even a lone fallen stone: a group left out would stay a raw cube */
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const i of cells) { const [x, , z] = idxXYZ(i); x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
    const lg = logs.find(L => (L[0] === 'wall' || L[0] === 'terrace') && L[1] >= x0 - 1 && L[1] <= x1 + 1 && L[2] >= z0 - 1 && L[2] <= z1 + 1);
    feats.push({ id: feats.length, kind: lg ? lg[0] : 'ruin', cells, blocks: cells.map(i => cand.get(i)), box: [x0, z0, x1, z1], seed: (cells[0] * 2654435761) >>> 0 }); }
  STW111.feats = feats; STW111.sig = ''; stwMask111();
}
function stwMask111() { const m = new Uint8Array(SX * SZ); for (const F of STW111.feats) for (const i of F.cells) { const [x, , z] = idxXYZ(i); m[x + z * SX] = 1; } STW111.mask = m; }
{ const old = generate; generate = function () { const r = old.apply(this, arguments); try { stwScan111(); } catch (err) { fixErr111('stone scan', err); STW111.feats = []; STW111.mask = null; } return r; }; }
/* the ground at a wall: corners average only the ground beside the wall, never the wall's own column */
{ const old = naturalCornerY;
  naturalCornerY = function (vx, vz, fb) {
    const M = STW111.mask; if (!M || vx < 1 || vz < 1 || vx >= SX - 1 || vz >= SZ - 1) return old.apply(this, arguments);
    const i0 = (vx - 1) + (vz - 1) * SX, i1 = vx + (vz - 1) * SX, i2 = (vx - 1) + vz * SX, i3 = vx + vz * SX, n = M[i0] + M[i1] + M[i2] + M[i3];
    if (!n) return old.apply(this, arguments);
    if (n === 4) return fb;
    let s = 0, k = 0; for (const i of [i0, i1, i2, i3]) if (!M[i]) { s += terrainHeights[i]; k++; }
    const y = s / k + 1; return y > fb + 1.2 ? fb + 1.2 : y < fb - 1.2 ? fb - 1.2 : y;
  };
}
/* ---- the rubble mesh ---- */
const STW_COL111 = [[.47, .40, .31], [.42, .41, .39], [.36, .33, .29], [.52, .46, .37], [.31, .29, .27], [.45, .37, .30]];
function stwMesh111(F) {
  const V = [], set = new Set(F.cells); let sd = F.seed || 1;
  const R = () => { sd = (Math.imul(sd, 1664525) + 1013904223) >>> 0; return sd / 4294967296; };
  const has = (x, y, z) => inB(x, y, z) && set.has(IDX(x, y, z));
  const open = (x, y, z) => { if (!inB(x, y, z)) return true; const i = IDX(x, y, z); if (set.has(i)) return false; const b = world[i]; return !b || b === WATER || !!(B[b] && B[b].trans); };
  const nrm = (a, b, c, want) => { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; if (want && nx * want[0] + ny * want[1] + nz * want[2] < 0) { nx = -nx; ny = -ny; nz = -nz; } return [nx, ny, nz]; };
  const tri = (a, b, c, col, want, e) => { const n = nrm(a, b, c, want); for (const p of [a, b, c]) V.push(p[0], p[1], p[2], n[0], n[1], n[2], col[0], col[1], col[2], e || 0); };
  const quad = (a, b, c, d, col, want, e) => { tri(a, b, c, col, want, e); tri(a, c, d, col, want, e); };
  const add = (p, v, k) => [p[0] + v[0] * k, p[1] + v[1] * k, p[2] + v[2] * k];
  const pick = shade => { const c = STW_COL111[Math.floor(R() * STW_COL111.length)], k = (.86 + R() * .26) * shade; const l = R() < .12 ? [.06, .07, .02] : [0, 0, 0]; return [Math.min(1, c[0] * k + l[0]), Math.min(1, c[1] * k + l[1]), Math.min(1, c[2] * k)]; };
  /* one stone: o = lower-left on the face plane, u along, v up, n out */
  const stone = (o, u, v, n, w, h, col, bat, sides) => { const g = .03, p = .02 + R() * .1 + (bat || 0), dp = .2, j = () => (R() - .5) * .07;
    const c = [[g + j(), g + j()], [w - g + j(), g + j()], [w - g + j(), h - g + j()], [g + j(), h - g + j()]].map(([a, b]) => add(add(add(o, u, a), v, b), n, p + (R() - .5) * .03));
    const bk = c.map(q => add(q, n, -(p + dp))), m = add(add(add(o, u, w / 2), v, h / 2), n, p + .03 + R() * .03);
    for (let k = 0; k < 4; k++) tri(c[k], c[(k + 1) % 4], m, col, n);
    /* only the top edge, where the light catches it: the other sides sit in the dark joints and cost a phone more than they show */
    quad(c[2], c[3], bk[3], bk[2], [col[0] * .9, col[1] * .9, col[2] * .9], v);
    /* at a corner or a broken end the side shows edge-on: close it, or the joints read as a saw-tooth */
    if (sides & 1) quad(c[3], c[0], bk[0], bk[3], [col[0] * .78, col[1] * .78, col[2] * .78], [-u[0], -u[1], -u[2]]);
    if (sides & 2) quad(c[1], c[2], bk[2], bk[1], [col[0] * .78, col[1] * .78, col[2] * .78], u);
    STW111.stones++; };
  /* a loose stone on the ground or on a wall top: a squat, jittered box */
  /* a loose or capping stone: a rounded boulder, eight sides, a shoulder ring and a flattened crown, never a point */
  const lump = (cx, cy, cz, r, col, flat) => { const hy = r * (flat ? .5 : .75), a0 = R() * 6.28, sx = .8 + R() * .45, sz = .8 + R() * .45, N = 8, ring = (k, y, sc) => { const out = []; for (let i = 0; i < N; i++) { const a = a0 + i / N * 6.283, j = .88 + R() * .24; out.push([cx + Math.cos(a) * r * sx * sc * j, cy + y, cz + Math.sin(a) * r * sz * sc * j]); } return out; };
    const b = ring(0, 0, .92), m = ring(1, hy * .55, 1), t = ring(2, hy * .92, .62), top = [cx + (R() - .5) * r * .2, cy + hy * 1.02, cz + (R() - .5) * r * .2], lt = [col[0] * 1.05, col[1] * 1.05, col[2] * 1.03];
    for (let i = 0; i < N; i++) { const k = (i + 1) % N, out = [Math.cos(a0 + (i + .5) / N * 6.283), 0, Math.sin(a0 + (i + .5) / N * 6.283)];
      quad(b[i], b[k], m[k], m[i], [col[0] * .85, col[1] * .85, col[2] * .85], out); quad(m[i], m[k], t[k], t[i], col, [out[0], .6, out[2]]); tri(t[i], t[k], top, lt, [0, 1, 0]); }
    STW111.stones++; };
  const tuft = (x, y, z, s) => { const c = R() < .5 ? [.36, .42, .18] : [.45, .44, .22]; for (let k = 0; k < 3; k++) { const a = R() * 6.28, dx = Math.cos(a) * .12 * s, dz = Math.sin(a) * .12 * s; tri([x - dz, y, z + dx], [x + dz, y, z - dx], [x + dx * 1.6 + (R() - .5) * .1, y + (.25 + R() * .2) * s, z + dz * 1.6], c, [dx, .2, dz], -1); } };
  const groundAt = (vx, vz, fb) => { try { return naturalCornerY(vx, vz, fb); } catch (_) { return fb; } };
  const ruin = F.kind === 'ruin', isT = F.kind === 'terrace', ph = R() * 6.28;
  /* the outline, so a wall never reads as a box: the free ends of a run step down (a lone pillar becomes a cairn) and the
     whole top wanders a little, by world position, so the two faces of a wall and its top all agree */
  const colTop = new Map(); for (const i of F.cells) { const [x, y, z] = idxXYZ(i), k = x + ',' + z; colTop.set(k, Math.max(colTop.get(k) ?? -1, y)); }
  const ends = new Map(), ch_ = (x, z) => colTop.has(x + ',' + z);
  for (const k of colTop.keys()) { const [x, z] = k.split(',').map(Number), xm = !ch_(x - 1, z), xp = !ch_(x + 1, z), zm = !ch_(x, z - 1), zp = !ch_(x, z + 1);
    ends.set(k, (xm && zm && zp ? 1 : 0) | (xp && zm && zp ? 2 : 0) | (zm && xm && xp ? 4 : 0) | (zp && xm && xp ? 8 : 0) | (xm && zm ? 16 : 0) | (xp && zm ? 32 : 0) | (xm && zp ? 64 : 0) | (xp && zp ? 128 : 0)); }
  const sm = t => t * t * (3 - 2 * t), tp = d => .45 * (1 - sm(Math.min(1, Math.max(0, d) / .6)));
  const drop = (cx, cz, lx, lz) => { const e = ends.get(cx + ',' + cz) || 0; let d = 0; if (e & 1) d += tp(lx); if (e & 2) d += tp(1 - lx); if (e & 4) d += tp(lz); if (e & 8) d += tp(1 - lz);
    /* outer corners round off */
    const cr = (px, pz) => .3 * (1 - sm(Math.min(1, Math.hypot(lx - px, lz - pz) / .75))); if (e & 16) d += cr(0, 0); if (e & 32) d += cr(1, 0); if (e & 64) d += cr(0, 1); if (e & 128) d += cr(1, 1);
    const wx = cx + lx, wz = cz + lz; return Math.min(.62, d) + (isT ? .025 : .08) * (.5 + .5 * Math.sin(wx * 2.1 + wz * 1.3 + ph) * Math.cos(wx * .9 - wz * 2.4 + ph * .7)); };
  const bulge = (wx, wz) => .045 * (1 + Math.sin(wx * 1.7 + wz * 1.1 + ph * 1.3));
  /* faces: gather every open side of every cell, by plane */
  const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]], planes = new Map();
  for (const i of F.cells) { const [x, y, z] = idxXYZ(i);
    for (let d = 0; d < 4; d++) { const [nx, nz] = DIRS[d]; if (!open(x + nx, y, z + nz)) continue;
      const pc = nx ? (nx > 0 ? x + 1 : x) : (nz > 0 ? z + 1 : z), a = nx ? z : x, key = d + ':' + pc; let P = planes.get(key); if (!P) planes.set(key, P = { d, pc, cols: new Map() });
      let C = P.cols.get(a); if (!C) P.cols.set(a, C = { lo: 1e9, hi: -1e9, foot: 1e9 }); C.lo = Math.min(C.lo, y); C.hi = Math.max(C.hi, y + 1);
      if (!has(x, y - 1, z)) { const e0 = nx ? [pc, z] : [x, pc], e1 = nx ? [pc, z + 1] : [x + 1, pc]; C.foot = Math.min(C.foot, Math.min(groundAt(e0[0], e0[1], y), groundAt(e1[0], e1[1], y), y) - .3); } } }
  /* broken tops for ruins: some columns lose their top course or two */
  const cut = new Map(); for (const i of F.cells) { const [x, y, z] = idxXYZ(i); if (has(x, y + 1, z)) continue; if (ruin && R() < .55) cut.set(x + ',' + z, .2 + R() * .45); else if (!ruin && F.kind !== 'terrace' && R() < .5) cut.set(x + ',' + z, .06 + R() * .14); }
  for (const P of planes.values()) { const [nx, nz] = DIRS[P.d], n = [nx, 0, nz], u = nx ? [0, 0, 1] : [1, 0, 0], v = [0, 1, 0];
    const as = [...P.cols.keys()].sort((a, b) => a - b); let lo = 1e9, hi = -1e9;
    for (const a of as) { const C = P.cols.get(a); if (C.foot < 1e9) C.lo = Math.min(C.lo, C.foot); const cx = nx ? (nx > 0 ? P.pc - 1 : P.pc) : a, cz = nx ? a : (nz > 0 ? P.pc - 1 : P.pc); C.top = C.hi - (cut.get(cx + ',' + cz) || 0); lo = Math.min(lo, C.lo); hi = Math.max(hi, C.top); }
    const at = (a, y) => nx ? [P.pc, y, a] : [a, y, P.pc];
    const topAt = q => { const a = Math.floor(q), C = P.cols.get(a); if (!C) return -1e9; const f = q - a, cx = nx ? (nx > 0 ? P.pc - 1 : P.pc) : a, cz = nx ? a : (nz > 0 ? P.pc - 1 : P.pc);
      return Math.max(C.lo + .2, C.top - drop(cx, cz, nx ? (nx > 0 ? 1 : 0) : f, nx ? f : (nz > 0 ? 1 : 0))); };
    /* dark joints behind the stones, following the ragged top */
    for (const a of as) { const C = P.cols.get(a); for (let s4 = 0; s4 < 4; s4++) { const q0 = a + s4 / 4, q1 = a + (s4 + 1) / 4;
      quad(at(q0, C.lo), at(q1, C.lo), at(q1, topAt(q1 - .001)), at(q0, topAt(q0 + .001)), [.15, .13, .11], n); } }
    /* courses that run across the cells */
    let y = lo, row = 0; while (y < hi - .05) { const ch = Math.min(hi - y, .2 + R() * .15), mid = y + ch / 2;
      let a = as[0] - (row % 2 ? .35 : 0) + (R() * .2);
      const inCol = q => { const C = P.cols.get(Math.floor(q)); return C && mid >= C.lo && mid <= topAt(q); };
      while (a < as[as.length - 1] + 1) { let w = .28 + R() * .32; const a0 = Math.max(a, Math.floor(a)); if (!inCol(a0 + .01)) { a = Math.floor(a0) + 1; continue; }
        let a1 = Math.min(a0 + w, as[as.length - 1] + 1); if (!inCol(a1 - .01)) a1 = Math.floor(a0) + 1;
        if (inCol(a1 + .01) && !inCol(a1 + .16)) a1 = Math.floor(a1) + 1; /* no sliver left before a gap */
        const top = Math.min(topAt(a0 + .01), topAt((a0 + a1) / 2), topAt(a1 - .01)), y1 = Math.min(y + ch, top), wp = at((a0 + a1) / 2, 0);
        const sides = (!inCol(a0 - .05) ? 1 : 0) | (!inCol(a1 + .05) ? 2 : 0);
        if (y1 - y > .06 && a1 - a0 > .08) stone(at(a0, y), u, v, n, a1 - a0, y1 - y, pick(mid < lo + .6 ? .82 : 1), .16 * Math.max(0, 1 - (mid - lo) / Math.max(.8, hi - lo)) + bulge(wp[0], wp[2]), sides);
        a = Math.max(a1, a0 + .05); }
      y += ch; row++; }
  }
  /* tops */
  for (const i of F.cells) { const [x, y, z] = idxXYZ(i); if (has(x, y + 1, z) || !open(x, y + 1, z)) continue; const t = y + 1 - (cut.get(x + ',' + z) || 0);
    const ht = (lx, lz) => t - drop(x, z, lx, lz) - .01, tc = pick(.66);
    for (let gi = 0; gi < 3; gi++) for (let gj = 0; gj < 3; gj++) { const a = gi / 3, b = (gi + 1) / 3, c = gj / 3, d = (gj + 1) / 3;
      quad([x + a, ht(a, c), z + c], [x + b, ht(b, c), z + c], [x + b, ht(b, d), z + d], [x + a, ht(a, d), z + d], tc, [0, 1, 0]); }
    if (isT) { for (let k = 0; k < 2; k++) for (let m = 0; m < 2; m++) { const c = pick(1.05), h0 = ht(k * .5 + .25, m * .5 + .25) + .01; stone([x + k * .5, h0, z + m * .5 + .5], [1, 0, 0], [0, 0, -1], [0, 1, 0], .5, .5, c); } }
    else { const nC = ruin ? 2 + Math.floor(R() * 3) : 4; for (let k = 0; k < nC; k++) { const lx = .15 + R() * .7, lz = .15 + R() * .7; lump(x + lx, ht(lx, lz) - .03, z + lz, .17 + R() * .15, pick(1), ruin); } }
    if (R() < (ruin ? .45 : .12)) tuft(x + .2 + R() * .6, t + .05, z + .2 + R() * .6, ruin ? 1.3 : .9); }
  /* fallen stones and tufts at the foot */
  for (const i of F.cells) { const [x, y, z] = idxXYZ(i); if (has(x, y - 1, z)) continue;
    for (const [nx, nz] of DIRS) { if (!open(x + nx, y, z + nz) || R() > (ruin ? .7 : F.kind === 'wall' ? .3 : .18)) continue;
      const px = x + .5 + nx * (.65 + R() * .5) + (nz ? R() - .5 : 0) * .8, pz = z + .5 + nz * (.65 + R() * .5) + (nx ? R() - .5 : 0) * .8, g = groundAt(Math.round(px), Math.round(pz), y);
      lump(px, g - .05, pz, .1 + R() * (ruin ? .2 : .12), pick(.95), true); if (R() < .4) tuft(px + .2, g, pz - .1, 1); } }
  return Float32Array.from(V);
}
/* the skins: one per stone work, hiding its cells; rebuilt only when a cell is mined or changed */
function stwSkins111() {
  const out = [], cs = new Set(); STW111.cellSet = cs; if (!STW111.feats.length || (typeof S !== 'undefined' && S.story === false)) return out;
  for (const F of STW111.feats) { let n = 0; const live = []; for (let k = 0; k < F.cells.length; k++) if (world[F.cells[k]] === F.blocks[k]) { live.push(F.cells[k]); n++; }
    if (n < 1) continue; const sig = 'stw111:' + F.id + ':' + n + ':' + (live.length ? live[live.length - 1] : 0);
    if (F.msig !== sig) { const G = { ...F, cells: live }; try { STW111.stones = 0; F.mesh = stwMesh111(G); F.msig = sig; F.live = live; STW111.built++; } catch (err) { fixErr111('stone mesh', err); continue; } }
    for (const c of F.live) cs.add(c);
    const [x0, z0, x1, z1] = F.box; out.push({ sig, lot: { id: 111000 + F.id, x: x0 - 2, z: z0 - 2, W: x1 - x0 + 5, D: z1 - z0 + 5, rot: 0, y: 0, state: 'done', stone111: F, islSig81: sig }, st: null, d: null, cells: F.live }); }
  return out;
}
{ const old = valeSkins63; valeSkins63 = function () { const r = old.apply(this, arguments); try { const mine = stwSkins111(); if (mine.length) return (r || []).concat(mine); } catch (err) { fixErr111('stone skins', err); } return r; }; }
/* the stones stay targetable: you can still mine, climb and use them (a hidden house cell reads as "house" to the aim) */
{ const old = heritageCell63; heritageCell63 = function (i) { return old.apply(this, arguments) || !!(STW111.cellSet && STW111.cellSet.has(i)); }; }
{ const old = hsMesh; hsMesh = function (lot) { if (lot && lot.stone111) return lot.stone111.mesh || new Float32Array(0); return old.apply(this, arguments); }; }

/* ---- 3. Castilian houses wore a second roof ----
   Jessie's screenshots: a Casa terrera with a big brown pitched roof cutting through its limed walls and tiled roof, the Casa de la
   cofradía with a low brown roof across its stone ground floor, a stone house with its gable offset under a slab roof and window
   frames with nothing in them but wall and a dark slit. All one cause. Two old passes draw a plain gable roof and chimney (the frame,
   physics file) and a plinth with window frames at the old voxel windows (buildHouseTrim) over every finished home that is not a
   storybook house, unless specialHouse1205 says it brings its own mesh. The Castilian houses (cs3) turn the storybook skin off for
   themselves and draw their own walls, windows and roof, but were never added to that list, so they got both. The slit was the
   Castilian shutter showing through the old frame. */
{ const old = specialHouse1205; specialHouse1205 = function (l) { try { if (l && S.story !== false && CS3_RE.test(l.plan || '')) return true; /* with the drawn houses off, the old roof goes back on */ } catch (_) {} return old.apply(this, arguments); }; }
/* ---- 4. Paths that join smoothly ----
   Jessie: "add it so that the paths can connect more smoothly". The road mesh drew every piece as its own ribbon. Two pieces of the
   same width meeting nearly in line were mitred; everything else was not: a bend sharper than about 70 degrees, or a footpath meeting
   a wider road end to end, left a wedge of grass on the outside and a doubled, flickering overlap on the inside; three or more pieces
   got one flat patch at the height of the highest, with straight chamfered corners. Here the same builder, with the joins redone:
   - a bend: both pieces stop short and a rounded elbow joins them, so the outside of the turn sweeps round;
   - a width change: the narrow path flares into the wide one along curved edges;
   - a junction: the corners between neighbouring paths are curved fillets, as feet and carts wear them, and the patch is long enough
     that sharp forks do not overlap;
   - every joint follows the ground: each edge takes the height of the path it belongs to, the middle the average, so on a slope
     there is no step where a path meets the patch.
   Ribbons, verges, curbs, retaining faces and the extras (bridges, tunnels, mud) are as before. */
const RJ111 = { err: '', patches: 0, mitres: 0, fallback: 0 };
function retaining111(V) { let faces = 0; for (const l of lots) { if (l.state !== 'done' || !BP_DEF[l.plan]) continue; const [w, d] = bpDims(BP_DEF[l.plan], bpRotOfLot(l)), top = l.y + 1;
    for (const [X, Z, dx, dz, nx, nz, N] of [[l.x, l.z, 1, 0, 0, -1, w], [l.x + w, l.z, 0, 1, 1, 0, d], [l.x + w, l.z + d, -1, 0, 0, 1, w], [l.x, l.z + d, 0, -1, -1, 0, d]]) for (let k = 0; k < N; k++) {
      const a = [X + dx * k + nx * .025, Z + dz * k + nz * .025], b = [a[0] + dx, a[1] + dz], mx = (a[0] + b[0]) / 2 + nx * .3, mz = (a[1] + b[1]) / 2 + nz * .3, i = Math.floor(mx) + Math.floor(mz) * SX; if (roadFoot[i] || roadG[i]) continue;
      const raw = surfRaw(mx, mz), lo = Math.max(top - 10, Math.min(top, raw)), hi = Math.min(top + 3, Math.max(top, raw)); if (hi - lo < .35) continue;
      pushQuad(V, [a[0], lo, a[1]], [b[0], lo, b[1]], [b[0], hi, b[1]], [a[0], hi, a[1]], tileRect('stone_brick'), LS); faces++; } }
  return faces; }
function roads111() {
  const R = HH.routes1208.state, V = [], G = new Map(), nodes = new Map(net.nodes.map(n => [n.id, { n, inc: [], y: -Infinity }]));
  for (const s of net.segs) { const T = RT[s.t]; if (!T || T.wall) continue; const S = segSamples(s); if (!S || !S.length) continue; let len = 0; for (let k = 1; k < S.length; k++) len += Math.hypot(S[k].p[0] - S[k - 1].p[0], S[k].p[1] - S[k - 1].p[1]);
    G.set(s.id, { s, T, S, len });
    for (const [id, q, sign] of [[s.a, S[0], 1], [s.b, S[S.length - 1], -1]]) { const n = nodes.get(id); if (!n) continue; const d = bezD(...segEnds(s), sign === 1 ? 0 : 1), L = Math.hypot(d[0], d[1]) || 1;
      n.inc.push({ s, T, q, len, start: sign === 1, dx: d[0] / L * sign, dz: d[1] / L * sign, ang: Math.atan2(d[1] * sign, d[0] * sign) }); n.y = Math.max(n.y, q.y); } }
  /* the old mitre, kept where it already worked: two pieces of one width turning by less than about 70 degrees */
  function mitre(n) { if (n.inc.length !== 2 || n.inc[0].T.w !== n.inc[1].T.w) return null; const [a, b] = n.inc, dot = a.dx * b.dx + a.dz * b.dz; if (dot > -.3) return null;
    const na = [-a.dz, a.dx], nb = [b.dz, -b.dx], sum = [na[0] + nb[0], na[1] + nb[1]], L = Math.hypot(...sum) || 1, N = sum.map(v => v / L), k = Math.min(1.65, 1 / Math.max(.61, Math.abs(N[0] * na[0] + N[1] * na[1]))); return { a: a.s.id, x: N[0] * k, z: N[1] * k }; }
  /* how far each piece stops short of a joint, so neighbours' edges meet before they cross */
  for (const n of nodes.values()) { n.inc.sort((a, b) => a.ang - b.ang); n.mitre = mitre(n); n.patch = n.inc.length >= 3 || (n.inc.length === 2 && !n.mitre); if (!n.patch) continue;
    const hwMax = Math.max(...n.inc.map(i => i.T.w)) / 2; let r = hwMax + .16;
    for (let k = 0; k < n.inc.length; k++) { const a = n.inc[k], b = n.inc[(k + 1) % n.inc.length]; let phi = b.ang - a.ang; if (k === n.inc.length - 1) phi += Math.PI * 2; if (phi <= 0) phi += Math.PI * 2;
      if (phi < Math.PI - .05) r = Math.max(r, (a.T.w + b.T.w) / 4 / Math.tan(phi / 2) + .12); }
    r = Math.min(r, hwMax + 3.2); for (const a of n.inc) a.r = Math.min(r, a.len * .45); }
  const point = (q, o, dy = 0) => [q.p[0] + q.nx * o, q.y + dy, q.p[1] + q.nz * o];
  function trim(list, len) { if (!len) return list; let run = 0; for (let k = 1; k < list.length; k++) { const d = Math.hypot(list[k].p[0] - list[k - 1].p[0], list[k].p[1] - list[k - 1].p[1]);
      if (run + d >= len) { const t = (len - run) / (d || 1), a = list[k - 1], b = list[k], q = { ...a, p: a.p.map((v, i) => v + (b.p[i] - v) * t), y: a.y + (b.y - a.y) * t, nx: a.nx + (b.nx - a.nx) * t, nz: a.nz + (b.nz - a.nz) * t };
        const nl = Math.hypot(q.nx, q.nz) || 1; q.nx /= nl; q.nz /= nl; return [q, ...list.slice(k)]; } run += d; } return [list[list.length - 1]]; }
  let topFaces = 0, worn16 = 0;
  for (const { s, T, S: raw } of G.values()) { let S = raw.map(q => ({ ...q, p: q.p.slice() })); const A = nodes.get(s.a), B = nodes.get(s.b);
    for (const [n, start] of [[A, true], [B, false]]) { const J = n && n.mitre; if (J) { const q = start ? S[0] : S[S.length - 1], sign = J.a === s.id ? (start ? 1 : -1) : (start ? -1 : 1); q.nx = J.x * sign; q.nz = J.z * sign; RJ111.mitres++; } }
    const armA = A && A.patch ? A.inc.find(i => i.s === s && i.start) : null, armB = B && B.patch ? B.inc.find(i => i.s === s && !i.start) : null;
    S = trim(S, armA ? armA.r : 0); S = trim(S.reverse(), armB ? armB.r : 0).reverse(); if (armA) armA.e = S[0]; if (armB) armB.e = S[S.length - 1];
    const half = T.w / 2;
    for (let k = 1; k < S.length; k++) { const a = S[k - 1], b = S[k]; if (Math.hypot(a.p[0] - b.p[0], a.p[1] - b.p[1]) < .001) continue;
      /* WORN16 (055zzv, Jessie 16 Dec): a footpath or dirt lane on natural ground is worn into the terrain itself, not laid as tiles */
      if (HH.worn16 && HH.worn16.paints(T, (a.p[0] + b.p[0]) / 2, (a.p[1] + b.p[1]) / 2)) { worn16++; continue; }
      for (let col = 0; col < T.w; col++) { const uv = tileRect(T.mid && col === Math.floor(T.w / 2) ? T.mid : T.median && col === 2 ? 'path' : T.blk); pushQuad(V, point(a, -half + col), point(a, -half + col + 1), point(b, -half + col + 1), point(b, -half + col), uv, LT); topFaces++; }
      for (const side of [-1, 1]) { const e = side * half, inside = e - side * .16; if (T.curb) { pushQuad(V, point(a, e, .075), point(a, inside, .075), point(b, inside, .075), point(b, e, .075), tileRect('stone_brick'), LC); pushQuad(V, point(a, inside), point(a, inside, .075), point(b, inside, .075), point(b, inside), tileRect('stone_brick'), LS); }
        const vg = T.verge || .13; pushQuad(V, point(a, e), point(a, e + side * vg, -.035), point(b, e + side * vg, -.035), point(b, e), tileRect('path'), LS); } } }
  /* the joints: an outline round the node, fanned from its middle */
  const qb = (a, c, b, t) => { const u = 1 - t; return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]; };
  let joins = 0;
  for (const n of nodes.values()) { if (!n.patch) continue; const arms = n.inc.filter(a => a.e); if (arms.length < 2) continue; if (HH.worn16 && arms.every(a => HH.worn16.paints(a.T, n.n.x, n.n.z))) continue; const C = [n.n.x, n.n.z];
    for (const a of arms) { const sg = a.start ? 1 : -1, lx = a.e.nx * sg, lz = a.e.nz * sg, hw = a.T.w / 2; a.lp = [lx, lz]; a.o = [lz, -lx]; a.L = [a.e.p[0] + lx * hw, a.e.p[1] + lz * hw]; a.Rt = [a.e.p[0] - lx * hw, a.e.p[1] - lz * hw]; a.hw = hw; }
    const out = []; /* [x, z, y, edge?] edge: the outline here is a free edge (gets a verge), not the end of a path */
    for (let k = 0; k < arms.length; k++) { const a = arms[k], b = arms[(k + 1) % arms.length]; let phi = b.ang - a.ang; if (k === arms.length - 1) phi += Math.PI * 2; if (phi <= 0) phi += Math.PI * 2;
      out.push([a.Rt[0], a.Rt[1], a.e.y, 0], [a.L[0], a.L[1], a.e.y, 1]);
      const ya = a.e.y, yb = b.e.y, pts = [];
      if (phi < Math.PI - .6) { /* a fillet: from a's edge to b's along a curve through where their edges would meet */
        const den = a.o[0] * b.o[1] - a.o[1] * b.o[0]; let X = null; if (Math.abs(den) > 1e-4) { const wx = b.Rt[0] - a.L[0], wz = b.Rt[1] - a.L[1], sA = (wx * b.o[1] - wz * b.o[0]) / den; if (sA < .05) X = [a.L[0] + a.o[0] * sA, a.L[1] + a.o[1] * sA]; }
        const ctl = X || [(a.L[0] + b.Rt[0]) / 2, (a.L[1] + b.Rt[1]) / 2], m = Math.max(2, Math.ceil(Math.hypot(a.L[0] - b.Rt[0], a.L[1] - b.Rt[1]) * 3));
        for (let i = 1; i < m; i++) { const t = i / m, p = qb(a.L, ctl, b.Rt, t); pts.push([p[0], p[1], ya + (yb - ya) * t, 1]); } RJ111.fillets = (RJ111.fillets || 0) + 1; }
      else if (phi - Math.PI < 1.2) { /* nearly in line (a width change, the open side of a junction, a gentle bend): an S-curve from a's edge to b's */
        const c1 = [a.L[0] - a.o[0] * a.r, a.L[1] - a.o[1] * a.r], c2 = [b.Rt[0] - b.o[0] * b.r, b.Rt[1] - b.o[1] * b.r], m = Math.max(3, Math.ceil((a.r + b.r) * 2.5));
        for (let i = 1; i < m; i++) { const t = i / m, u = 1 - t, e = t * t * (3 - 2 * t); pts.push([u * u * u * a.L[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * b.Rt[0], u * u * u * a.L[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * b.Rt[1], ya + (yb - ya) * e, 1]); } }
      else { /* the outside of a sharp bend: back along a's edge, round the node, out along b's */
        const A0 = [C[0] + a.lp[0] * a.hw, C[1] + a.lp[1] * a.hw], sweep = phi - Math.PI, m = Math.max(1, Math.ceil(sweep / .26)), a0 = Math.atan2(a.lp[1], a.lp[0]);
        pts.push([A0[0], A0[1], ya + (yb - ya) * .1, 1]);
        for (let i = 1; i < m; i++) { const t = i / m, ang = a0 + sweep * t, rr = a.hw + (b.hw - a.hw) * t; pts.push([C[0] + Math.cos(ang) * rr, C[1] + Math.sin(ang) * rr, ya + (yb - ya) * (.1 + .8 * t), 1]); }
        pts.push([C[0] - b.lp[0] * b.hw, C[1] - b.lp[1] * b.hw, ya + (yb - ya) * .9, 1]); }
      out.push(...pts); }
    const cy = arms.reduce((t, a) => t + a.e.y, 0) / arms.length, T = arms.reduce((x, a) => (a.T.w > x.T.w ? a : x)).T, uv = tileRect(T.blk), lift = .004;
    for (let k = 0; k < out.length; k++) { const p = out[k], q = out[(k + 1) % out.length]; if (Math.hypot(p[0] - q[0], p[1] - q[1]) < .001) continue;
      pushQuad(V, [C[0], cy + lift, C[1]], [p[0], p[2] + lift, p[1]], [q[0], q[2] + lift, q[1]], [q[0], q[2] + lift, q[1]], uv, LT); topFaces++;
      if (p[3] && q[3]) { const ex = q[0] - p[0], ez = q[1] - p[1], el = Math.hypot(ex, ez) || 1, ox = ez / el, oz = -ex / el, vg = T.verge || .13;
        if (T.curb && arms.every(a => a.T.curb)) { pushQuad(V, [p[0], p[2] + .075, p[1]], [p[0] - ox * .16, p[2] + .075, p[1] - oz * .16], [q[0] - ox * .16, q[2] + .075, q[1] - oz * .16], [q[0], q[2] + .075, q[1]], tileRect('stone_brick'), LC);
          pushQuad(V, [p[0] - ox * .16, p[2], p[1] - oz * .16], [p[0] - ox * .16, p[2] + .075, p[1] - oz * .16], [q[0] - ox * .16, q[2] + .075, q[1] - oz * .16], [q[0] - ox * .16, q[2], q[1] - oz * .16], tileRect('stone_brick'), LS); }
        pushQuad(V, [p[0], p[2], p[1]], [p[0] + ox * vg, p[2] - .035, p[1] + oz * vg], [q[0] + ox * vg, q[2] - .035, q[1] + oz * vg], [q[0], q[2], q[1]], tileRect('path'), LS); } }
    joins++; }
  RJ111.patches = joins;
  const retainingFaces = retaining111(V); roadExtras(V);
  if (!roadMesh) roadMesh = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, roadMesh); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW);
  roadMeshN = V.length / 8; roadMeshVer = net.ver; roadMeshWV = worldVer;
  R.roadStats = { vertices: roadMeshN, topFaces, joins, roundCaps: 0, stripes: 0, retainingFaces, smooth111: true, finite: V.every(Number.isFinite), worn16 };
}
try { const old = HH.routes1208.roads; HH.routes1208.roads = function () { try { return roads111(); } catch (err) { fixErr111('roads', err); RJ111.fallback++; return old.apply(this, arguments); } }; } catch (err) { fixErr111('roads hook', err); }
/* A walked route that starts at the end of a path (Y · Extend Footpath, or a Build Book walk begun there) left it aimed at the next
   point of the walk, several metres on, whatever way the old path ran: a kink at every extension. The same where a route was finished
   on another path's end. Now the first piece leaves along the old path's own direction and bends round to the walk, and the last arrives
   along the path it joins; each is split at a point that keeps the curve smooth into the next piece. A turn of more than 75 degrees is
   left as walked (the player meant a corner) and gets the rounded elbow above. */
function endTangent111(p) { const n = nodeNear(p, .08); if (!n) return null; const segs = net.segs.filter(s => (s.a === n.id || s.b === n.id) && RT[s.t] && !RT[s.t].wall); if (segs.length !== 1) return null;
  const s = segs[0], d = bezD(...segEnds(s), s.a === n.id ? 0 : 1), L = Math.hypot(d[0], d[1]) || 1; return s.a === n.id ? [-d[0] / L, -d[1] / L] : [d[0] / L, d[1] / L]; }
function smoothEnds111(out, type) { if (!Array.isArray(out) || !out.length) return out; const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], cosTo = (t, v) => (t[0] * v[0] + t[1] * v[1]) / (Math.hypot(v[0], v[1]) || 1);
  /* an eased piece must pass the same check the finish runs, or the whole route is refused ("Road segment too short") */
  const ok = q => { if (Math.hypot(q[2][0] - q[0][0], q[2][1] - q[0][1]) < 3.2) return false; try { return !roadCheck(q[0], q[1], q[2], type || 1).rule; } catch (_) { return true; } };
  /* try the split; if a half is too short or too sharp, bend the one piece; if that fails too, keep what was walked */
  const ease = (i, split, single) => { const a = split(), b = single(); if (a.every(ok)) { res.splice(i, 1, ...a); RJ111.eased = (RJ111.eased || 0) + 1; } else if (ok(b)) { res.splice(i, 1, b); RJ111.eased = (RJ111.eased || 0) + 1; } };
  let res = out.map(q => q.slice());
  { const [A, C, B] = res[0], t = endTangent111(A), Cq = C || mid(A, B), L = Math.hypot(B[0] - A[0], B[1] - A[1]);
    if (t && L >= 3 && cosTo(t, [Cq[0] - A[0], Cq[1] - A[1]]) > .26) { const d = Math.hypot(Cq[0] - A[0], Cq[1] - A[1]), k = Math.min(4, .5 * d), c0 = [A[0] + t[0] * k, A[1] + t[1] * k], M = mid(c0, Cq), k1 = Math.min(L * .5, d), c1 = [A[0] + t[0] * k1, A[1] + t[1] * k1];
      ease(0, () => [[A, c0, M], [M, Cq, B]], () => [A, c1, B]); } }
  { const i = res.length - 1, [A, C, B] = res[i], t = endTangent111(B), Cq = C || mid(A, B), L = Math.hypot(B[0] - A[0], B[1] - A[1]);
    if (t && L >= 3 && cosTo([-t[0], -t[1]], [B[0] - Cq[0], B[1] - Cq[1]]) > .26) { const d = Math.hypot(B[0] - Cq[0], B[1] - Cq[1]), k = Math.min(4, .5 * d), c1 = [B[0] + t[0] * k, B[1] + t[1] * k], M = mid(Cq, c1), k1 = Math.min(L * .5, d), c2 = [B[0] + t[0] * k1, B[1] + t[1] * k1];
      ease(i, () => [[A, Cq, M], [M, c1, B]], () => [A, c2, B]); } }
  return res; }
{ const old = bbRoadPieces113; bbRoadPieces113 = function (w) { const out = old.apply(this, arguments); try { return smoothEnds111(out, w && w.type); } catch (err) { fixErr111('route ends', err); return out; } }; }
try { if (typeof window !== 'undefined' && window.__HH_TEST) window.__fix111 = { ev: s => eval(s), get err() { return FIX111.err; }, stone: () => ({ feats: STW111.feats.map(F => ({ kind: F.kind, n: F.cells.length, box: F.box, verts: F.mesh ? F.mesh.length / 10 : 0 })), built: STW111.built, err: FIX111.err }) }; } catch (_) {}
/* ===================== [FIXES v1.11] END ===================== */
