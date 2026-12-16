/* ===================== [TREAD16] Desire lines: paths that wear in where people keep walking · lead =====================
   Jessie, 16 Dec: "If villagers walk a path consistently, it will naturally appear on its own without player having to
   set it". The Game Bible already expects it: by the heir's time "eighteen years of feet have worn them into the world
   ... as dirt paths".
   How it works (research in docs/WORN-PATHS.md, "Desire lines"):
   - Every 1 m ground cell keeps a tread count (Uint16). Each walker that steps into a new cell adds to it: villagers,
     crew, settlers, the Keilan and the player add 2, goats and other herd beasts 1. Cells under laid roads, in water,
     in lots and off natural ground are not counted.
   - The count is the trampling a cell has had. Grass thins first, then the ground is trampled brown, then it is bare
     earth [S: Cole 1995 found loss grows with passes and differs by plant form; Leopold Institute: bare mineral soil
     needs very high trampling]. The thresholds in passes are a game choice inside those findings [G].
   - It is drawn into the same wear map as the laid paths (055zzv WORN16), so a desire line is the same earth as
     Jessie's path, narrower and softer-edged. Bare cells are cleared of the roadside tufts too.
   - Once a game day the tread decays: faster where the field is green and wet (WEB16 F.green), slower on dry ground in
     the dry season [S: recovery and resistance differ by plant and site, Cole 1995; G: rates]. An abandoned line greens
     over in about a season of the 32-day year.
   - It reinforces itself: findPath (002) gives worn cells a discount short of a laid path's, so people drift onto an
     existing line and wear it further, as real desire lines form [G].
   - Saved sparse (tread16: base64 of cell index and count pairs); old saves load with none.
   - It shows: a notebook line the first time a line wears in; footsteps on bare tread sound of dirt and gravel (mud
     when it rains) instead of grass.
   - A desire line is not a laid road: it does not satisfy the Build Book's "needs a path" connection.
   Frame rules: typed arrays only, an active-cell list, one sample pass every 0.2 s over people near the player's region,
   the wear map rebuilt at most every 30 s and only when a stage changed. Nothing allocated per frame. */
(function () {
  'use strict';
  const NC = SX * SZ, MAXA = 24000;
  const A = { on: true, tread: new Uint16Array(NC), act: new Int32Array(MAXA), inAct: new Uint8Array(NC), n: 0,
    stage: new Uint8Array(NC), bare: 0, worn: 0, steps: 0, rebuilds: 0, lastDay: -1, decays: 0, ms: 0, noted: false, err: null,
    /* thresholds in tread units (2 per person pass): grass thins at 25 passes, trampled at 75, bare earth at 200 */
    T0: 50, T1: 150, T2: 400, CAP: 2000 };
  let dirty = false, lastBuild = 0, sampleT = 0;
  const countable = i => {
    if (roadT[i] || roadG[i] || lotAt[i] || (window.__roadFoot16 && window.__roadFoot16[i])) return false; const x = i % SX, z = (i / SX) | 0;
    if (typeof natCol === 'function' && !natCol(x, z)) return false;
    const h = terrainHeights[i]; if (!(h >= 0) || get(x, h + 1, z) === WATER) return false; return true;
  };
  const stageOf = v => v >= A.T2 ? 3 : v >= A.T1 ? 2 : v >= A.T0 ? 1 : 0;
  function add(i, w) {
    let v = A.tread[i] + w; if (v > A.CAP) v = A.CAP; A.tread[i] = v;
    if (!A.inAct[i]) { if (A.n >= MAXA) return; A.inAct[i] = 1; A.act[A.n++] = i; }
    const s = stageOf(v); if (s !== A.stage[i]) { A.stage[i] = s; dirty = true; }
  }
  /* footfalls: each walker remembers the last cell it was counted in (e._tc16), so a step into a new cell is one pass */
  function step(e, w) {
    if (!e || e.dead || e.hidden || e.carried63 || e.fly72 || e.inWater) return;
    const x = Math.floor(e.x), z = Math.floor(e.z); if (x < 1 || z < 1 || x >= SX - 1 || z >= SZ - 1) return; const i = x + z * SX;
    if (e._tc16 === i) return; e._tc16 = i; if (!(Math.hypot(e.vx || 0, e.vz || 0) > .25)) return;
    if (!countable(i)) return; add(i, w); A.steps++;
  }
  const herd = { goat72: 1, sheep: 1, goat: 1, pig: 1, cow: 1 };
  function sample() {
    if (!P.flying && !P.riding && !(typeof IN !== 'undefined' && IN.on)) step(P, 2);
    for (let k = 0; k < ents.length; k++) { const e = ents[k]; if (!e || e.dead) continue;
      if (e.v || e.type === 'villager' || e.type === 'wanderer') step(e, 2); else if (herd[e.type]) step(e, 1); }
  }
  /* once a game day: decay by the field's greenness and water (WEB16), in one pass over the active list */
  function decay() {
    const W = typeof WEB16 !== 'undefined' && WEB16.F && WEB16.F.green ? WEB16 : null; let w = 0;
    for (let k = 0; k < A.n; k++) { const i = A.act[k]; let v = A.tread[i];
      let g = .4; if (W) { try { const c = W.ci(i % SX + .5, ((i / SX) | 0) + .5); g = Math.min(1, W.F.green[c] * .8 + Math.min(1, W.F.water[c]) * .2); } catch (_) {} }
      const r = .07 + .2 * g; v = Math.floor(v * (1 - r)); if (v < 3) v = 0; A.tread[i] = v;
      const s = stageOf(v); if (s !== A.stage[i]) { A.stage[i] = s; dirty = true; }
      if (v > 0) A.act[w++] = i; else A.inAct[i] = 0; }
    A.n = w; A.decays++;
  }
  /* into the WORN16 wear map: each worn cell is a soft disc of earth, stronger with each stage; uneven where few strayed */
  const hash = i => { let h = (i * 2654435761) >>> 0; h ^= h >>> 15; return (h & 1023) / 1023; };
  function extra(put) {
    A.bare = 0; A.worn = 0;
    for (let k = 0; k < A.n; k++) { const i = A.act[k], s = A.stage[i]; if (!s) continue; A.worn++; if (s === 3) A.bare++;
      if (!countable(i)) continue; const x = i % SX + .5, z = ((i / SX) | 0) + .5, v = A.tread[i];
      const core = s === 3 ? Math.min(255, 200 + (v - A.T2) / 8) : s === 2 ? 168 : 120, rr = (s === 3 ? .78 : s === 2 ? .66 : .55) * (.85 + .3 * hash(i));
      stamp(put, x, z, core, rr);
      /* a line of cells that touch only at their corners (a desire line that curves) left a pinch between each pair, a
         chain of beads: also wear the ground midway to each worn neighbour, at the lesser of the two */
      const cx = i % SX, cz = (i / SX) | 0;
      for (let n = 0; n < 4; n++) { const nx = cx + NB[n * 2], nz = cz + NB[n * 2 + 1]; if (nx < 0 || nz < 0 || nx >= SX || nz >= SZ) continue; const j = nx + nz * SX, t = A.stage[j]; if (!t) continue;
        const c2 = Math.min(core, t === 3 ? 200 : t === 2 ? 168 : 120), r2 = Math.min(rr, t === 3 ? .78 : t === 2 ? .66 : .55); stamp(put, x + NB[n * 2] * .5, z + NB[n * 2 + 1] * .5, c2, r2); } }
  }
  const NB = [1, 0, 0, 1, 1, 1, -1, 1];
  function stamp(put, x, z, core, rr) { for (let dz = -1; dz <= 1; dz += .5) for (let dx = -1; dx <= 1; dx += .5) { const d = Math.hypot(dx, dz) / rr; if (d > 1.6) continue; put(x + dx, z + dz, Math.round(core * Math.max(0, 1 - d / 1.6)), false); } }
  /* bare and trampled cells clear the roadside tufts like a laid path (055zzv clearVerges) */
  function extraMask(M, N, R) {
    let any = false;
    for (let k = 0; k < A.n; k++) { const i = A.act[k]; if (A.stage[i] < 2) continue; const x = i % SX, z = (i / SX) | 0;
      for (let dz = -1; dz <= 2; dz++) for (let dx = -1; dx <= 2; dx++) { const X = (x + dx * .5) * R, Z = (z + dz * .5) * R; if (X >= 0 && Z >= 0 && X < N && Z < N) { M[Math.floor(X) + Math.floor(Z) * N] = 1; any = true; } } }
    return any;
  }
  function rebuild(force) {
    const W = typeof WORN16 !== 'undefined' ? WORN16 : null; if (!W) return; const now = performance.now();
    if (!force && (!dirty || now - lastBuild < 30000)) return; dirty = false; lastBuild = now; A.rebuilds++;
    W.rebuild(); if (typeof EDGE116 !== 'undefined') EDGE116.ver = -1;
    let b = 0, w = 0; for (let k = 0; k < A.n; k++) { const s = A.stage[A.act[k]]; if (s) w++; if (s === 3) b++; } A.bare = b; A.worn = w;
    if (!A.noted && A.bare >= 6) { A.noted = true; try { if (typeof act110Note === 'function') act110Note('journal.tread16.worn', {}); } catch (_) {} }
  }
  function hookWorn() { if (typeof WORN16 === 'undefined') return false; WORN16.extra = extra; WORN16.extraMask = extraMask; return true; }
  hookWorn();
  try { const t = { 'journal.tread16.worn': 'A path has worn in where people keep walking. No one laid it; their feet did.' };
    if (typeof TALK_LABELS105 !== 'undefined') Object.assign(TALK_LABELS105, t); if (typeof TALK_LABELS110 !== 'undefined') Object.assign(TALK_LABELS110, t); } catch (_) {}
  HH.on('tick:filter', function (r, dt) {
    if (!running || !A.on) return r;
    try {
      const t0 = performance.now(); sampleT += dt || 0;
      if (sampleT >= .2) { sampleT = 0; if (!paused && !inMenu) sample(); }
      const d = typeof dayCount === 'number' ? dayCount : 0; if (A.lastDay < 0) A.lastDay = d; else if (d !== A.lastDay) { A.lastDay = d; decay(); }
      rebuild(false); A.ms = +(performance.now() - t0).toFixed(3);
    } catch (err) { A.err = String(err && err.message || err); }
    return r;
  }, { id: 'lead/tread16:tick', owner: 'lead', order: 99660 });
  /* the route search: worn ground is cheaper to walk, short of a laid path (002 findPath reads this) */
  A.cost = i => { const s = A.stage[i]; return s === 3 ? .68 : s === 2 ? .8 : s === 1 ? .92 : 1; };
  /* footsteps on bare tread sound of earth, not grass */
  if (typeof materialSound112 === 'function') { const old = materialSound112; materialSound112 = function (x, y, z, wet) {
    const k = old.apply(this, arguments);
    try { if ((k === 'stepGrass' || k === 'stepLeaves') && A.stage[Math.floor(x) + Math.floor(z) * SX] >= 2) return WX.r > .35 ? 'stepMud' : 'stepGravel'; } catch (_) {}
    return k; }; }
  /* save sparse: pairs of cell index and count, as base64 of a Uint32Array */
  const b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
  HH.on('extSave:filter', function (d) { try { if (!A.n) return d; const a = new Uint32Array(A.n * 2); let w = 0;
      for (let k = 0; k < A.n; k++) { const i = A.act[k]; if (!A.tread[i]) continue; a[w++] = i; a[w++] = A.tread[i]; }
      d.tread16 = { v: 1, sx: SX, n: w / 2, d: b64(new Uint8Array(a.buffer, 0, w * 4)), noted: A.noted ? 1 : 0 }; } catch (_) {} return d; }, { id: 'lead/tread16:save', owner: 'lead', order: 99661 });
  HH.on('extLoad:after', function (d) { try { clear(); const q = d && d.tread16; if (!q || q.sx !== SX || !q.d) return; const s = atob(q.d), u8 = new Uint8Array(s.length);
      for (let i = 0; i < s.length; i++) u8[i] = s.charCodeAt(i); const a = new Uint32Array(u8.buffer, 0, Math.floor(u8.length / 4));
      for (let k = 0; k + 1 < a.length; k += 2) { const i = a[k]; if (i < NC) { A.tread[i] = 0; add(i, Math.min(A.CAP, a[k + 1])); } }
      A.noted = !!q.noted; dirty = true; lastBuild = 0; } catch (err) { A.err = String(err && err.message || err); } }, { id: 'lead/tread16:load', owner: 'lead', order: 99662 });
  function clear() { for (let k = 0; k < A.n; k++) { const i = A.act[k]; A.tread[i] = 0; A.inAct[i] = 0; A.stage[i] = 0; } A.n = 0; A.noted = false; dirty = true; }
  A.sample = sample; A.clear = clear; A.add = add; A.decay = decay; A.rebuild = rebuild; A.countable = countable; A.stageOf = stageOf; A.hookWorn = hookWorn;
  A.state = () => ({ on: A.on, active: A.n, worn: A.worn, bare: A.bare, steps: A.steps, rebuilds: A.rebuilds, decays: A.decays, ms: A.ms, noted: A.noted, err: A.err });
  window.TREAD16 = A; HH.tread16 = A;
})();
/* ===================== [TREAD16] END ===================== */
