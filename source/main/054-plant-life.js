/* ===================== [PLANT LIFE] wind, seed spread, grazing =====================
   Species wind in the existing instanced plant shader, and a daily dispersal pass.
   Rules live in plant-life.js (PlantLifeRules) so they can be tested without WebGL.
   Native species are not replaced. Introduced plants only appear as offspring of plants already in the world.
   Saves: optional field plantLife11. Missing on old saves, which load unchanged. */
const PLR = typeof PlantLifeRules !== 'undefined' ? PlantLifeRules : null;
const PL = { ecoDay: 0, seq: 1, rec: [], hold: [], ready: false, loaded: false, btn: null, near: null, shader: false, loc: null, note: '', grid: null };
const PL_TREE = { islpine: 'islpine', laurel: 'laurel', heath: 'heath', dragon: 'dragon', dragonold: 'dragon', palm119: 'palm', sabina119: 'sabina' };
const PL_PLANT = { cardon: 'cardon', tabaiba: 'tabaiba', rush: 'rush', bracken: 'bracken', palm: 'palm', sabina: 'sabina', pine: 'islpine', laurel: 'laurel', heath: 'heath', dragon: 'dragon', tajinaste: 'tajinaste', fig: 'fig', olive: 'olive', vine: 'vine' };
const PL_CROP = { wheat: 'darnel', olive: 'olive', vine: 'vine', fig: 'fig' };
const PL_MESH = { islpine: ['pine82', 10], laurel: ['drag82laur', 7], heath: ['drag82heath', 4.4], dragon: ['drag82', 5.2], palm: ['drag82palm', 10.5], sabina: ['drag82sab', 3.6], cardon: ['card119', 2], tabaiba: ['tab119', .9], rush: ['rush119', 1.3], bracken: ['brack119', 1.1], tajinaste: ['taj9', 2.8], fig: ['fig9', 2.6], olive: ['olive119', 3], vine: ['vine119', 1.5], darnel: ['wheatc119', 1.2] };
function plStageOf(name) {
  const m = String(name || '').match(/S(\d)/);
  if (m) return +m[1];
  if (/dragold|snag11|fall11/.test(name)) return 4;
  return 3;
}
function plWindKey(name) {
  const n = String(name || '').replace(/[LM]$/, '');
  if (/^pineS/.test(n)) return 'islpine';
  if (/^palmS/.test(n)) return 'palm';
  if (/^dragS/.test(n)) return 'dragon';
  if (/^laurS/.test(n)) return 'laurel';
  if (/^heathS/.test(n)) return 'heath';
  if (/^sabS/.test(n)) return 'sabina';
  if (/^cardS/.test(n)) return 'cardon';
  if (/^tabS/.test(n)) return 'tabaiba';
  if (/^rushS/.test(n)) return 'rush';
  if (/^brackS/.test(n)) return 'bracken';
  if (/^tajS/.test(n)) return 'tajinaste';
  if (/^figS/.test(n)) return 'fig';
  if (/^olivS/.test(n)) return 'olive';
  if (/^vineS/.test(n)) return 'vine';
  if (/^wheaS/.test(n)) return 'cereal';
  if (/^caneS/.test(n)) return 'cane';
  if (/^snag11|^fall11/.test(n)) return 'cardon';
  if (/^dragold/.test(n) || /pdate/.test(n)) return 'dragonold';
  if (/^pine82/.test(n)) return 'islpine';
  if (/drag82palm/.test(n)) return 'palm';
  if (/drag82sab/.test(n)) return 'sabina';
  if (/drag82laur/.test(n)) return 'laurel';
  if (/drag82heath/.test(n)) return 'heath';
  if (/^drag82/.test(n)) return 'dragon';
  if (/^card119/.test(n)) return 'cardon';
  if (/^tab119/.test(n)) return 'tabaiba';
  if (/^rush/.test(n)) return 'rush';
  if (/^brack|^fern820/.test(n)) return 'bracken';
  if (/^orch/.test(n)) return 'orchil';
  if (/^olive/.test(n)) return 'olive';
  if (/^vine/.test(n)) return 'vine';
  if (/^wheat|^darnel/.test(n)) return 'cereal';
  if (/^cane/.test(n)) return 'cane';
  if (/^cabb/.test(n)) return 'cabbage';
  if (/^onion/.test(n)) return 'onion';
  if (/^fig/.test(n)) return 'fig';
  if (/^taj9/.test(n)) return 'tajinaste';
  if (/^alm/.test(n)) return 'almond';
  if (/^shrub82/.test(n)) return 'shrub';
  if (/^broom/.test(n)) return 'broom';
  if (/^tuft82|^flw82|^edge/.test(n)) return 'grass';
  if (/^eu3/.test(n)) return 'broadleaf';
  return null;
}
/* Birch and willow already use the whippy leaf mesh, spruce the stiff cone, broadleaf crowns one shared mesh. */
try { if (typeof IB !== 'undefined' && IB.sw) { IB.sw.leafW = 2.4; IB.sw.cone = .34; IB.sw.branch = .16; IB.sw.crown = .92; } } catch (_) {}
function plHex(h) { const n = parseInt(String(h || '#888').slice(1), 16) || 0x888888; const r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255, m = Math.max(r, g, b, .2); return [r / m, g / m, b / m]; }
{ const old = mkProg; mkProg = function (vs, fs) {
  if (PLR && typeof vs === 'string' && vs.indexOf('uLife11') >= 0) PL.shader = true;
  return old.call(this, vs, fs);
}; }
{ const old = ib82Mesh; ib82Mesh = function (name) {
  const m = old.apply(this, arguments);
  try {
    if (!PLR || !PL.shader || !F119.inFlush || !IB82.prog || !IB82.prog.p) return m;
    const p = IB82.prog.p;
    if (!PL.loc || PL.loc.p !== p) { PL.islSet = false; PL.loc = { p, a: gl.getUniformLocation(p, 'uLife11'), b: gl.getUniformLocation(p, 'uLifeB'), c: gl.getUniformLocation(p, 'uLifeC'), d: gl.getUniformLocation(p, 'uLifeD'), hn: gl.getUniformLocation(p, 'uHn11'), pal: gl.getUniformLocation(p, 'uPal9'), isl: gl.getUniformLocation(p, 'uIsl11') }; }
    const L = PL.loc; if (!L.a) return m;
    const key = plWindKey(name);
    const W = (key && PLR.WIND[key]) || { freq: 1, gust: 1.1, flutter: m.sway ? .02 : 0, exp: 2, amp: m.sway || 0, recoil: .15, phase: 0, leaf: .6, trans: .2, sheen: .1, pal: '#688050' };
    const wind = F119.wind || (typeof windNow === 'function' ? windNow() : .4);
    const q = (S.quality | 0);
    const stage = plStageOf(name);
    const bend = (PLR.BEND && PLR.BEND[stage]) || 1;
    const stiff = (PLR.STIFF && PLR.STIFF[stage]) || 1;
    let dry = 0; try { if (W.dry && treeSeason() === 1) dry = 1; } catch (_) {}
    const still = S.motion84 === false;
    const amp = still ? 0 : W.amp * wind * bend * (q <= 0 ? .7 : 1);
    const flutter = still ? 0 : W.flutter * bend * (q <= 0 ? .4 : 1) * (dry ? .35 : 1);
    const kind = (key && PLR.KIND && PLR.KIND[key]) || 0;
    gl.uniform4f(L.a, W.freq, W.gust, Math.min(5, W.exp * stiff), Math.max(.2, 1.15 - (W.exp || 2) * .12));
    if (L.b) gl.uniform4f(L.b, flutter, W.recoil || 0, W.leaf == null ? 1 : W.leaf, W.phase || 0);
    if (L.c) gl.uniform4f(L.c, amp, kind, q, stage / 4);
    if (L.hn) gl.uniform1f(L.hn, m.H || 1);
    const pal = plHex(W.pal);
    if (L.pal) gl.uniform3f(L.pal, pal[0], pal[1], pal[2]);
    const leanW = (({ islpine: .04, palm: .018, dragon: .012, dragonold: .008, laurel: .028, heath: .05, sabina: .035, cardon: .006, fig: .03, vine: .02 }[key]) || .022) * (stage >= 4 ? 1.5 : stage <= 1 ? 1.25 : 1);
    if (L.d) gl.uniform4f(L.d, still ? 0 : leanW, (W.trans || 0) * (q <= 0 ? .28 : 1), (W.sheen || 0) * (q <= 0 ? .3 : 1), q <= 0 ? .35 : 1);
    if (L.isl && !PL.islSet) { let ic = [SX * .5, SZ * .5, Math.max(SX, SZ) * .5]; try { if (typeof isl119 === 'function') { const I = isl119(); if (I) ic = [I.cx, I.cz, I.r]; } } catch (_) {} gl.uniform3f(L.isl, ic[0], ic[1], ic[2]); PL.islSet = true; }
  } catch (err) { PL.note = String(err && err.message || err); }
  return m;
}; }
PL.motes = [];
function plFall(dtIn) {
  const now = (typeof performance !== 'undefined' ? performance.now() : 0) / 1000;
  const dt = dtIn || Math.min(.05, Math.max(.012, now - (PL.fallT || now)));
  PL.fallT = now;
  if (!PL.motes) PL.motes = [];
  const q = (typeof S !== 'undefined' ? S.quality : 1) | 0;
  if (q < 1 || (typeof S !== 'undefined' && S.motion84 === false) || typeof P === 'undefined') { PL.motes.length = 0; return; }
  const wind = typeof windNow === 'function' ? windNow() : .4;
  const cap = q >= 2 ? 40 : 18;
  if (wind > .55 && PL.motes.length < cap && typeof treeCanopies !== 'undefined') {
    let host = null, bd = 26 * 26;
    for (const t of treeCanopies) {
      if (!t || t._fell) continue;
      const sp = t.isl119 || t.sp;
      if (sp !== 'islpine' && sp !== 'palm119' && sp !== 'heath') continue;
      const d = (t.x - P.x) ** 2 + (t.z - P.z) ** 2;
      if (d < bd) { bd = d; host = t; }
    }
    if (host && Math.random() < dt * (q >= 2 ? 10 : 5) * wind) {
      const pine = (host.isl119 || host.sp) === 'islpine';
      PL.motes.push({ x: host.x + (Math.random() - .5) * 3, y: host.y + (host.h || 6) * (.6 + Math.random() * .35), z: host.z + (Math.random() - .5) * 3, vy: -.4 - Math.random() * .8, a: Math.random() * 6, pine, life: 2.4 + Math.random() });
    }
  }
  for (let i = PL.motes.length - 1; i >= 0; i--) {
    const m = PL.motes[i];
    m.life -= dt; m.vy -= 1.6 * dt; m.y += m.vy * dt; m.x += wind * dt * .8; m.a += dt * 2;
    let gy = 0; try { gy = surfY(m.x, m.z); } catch (_) { gy = 0; }
    if (m.life <= 0 || (gy && m.y < gy + .05)) PL.motes.splice(i, 1);
  }
}
function plDrawFall() {
  if (!PL.motes || !PL.motes.length || typeof ibAdd !== 'function') return;
  for (const m of PL.motes) {
    const c = m.pine ? [.55, .42, .22] : [.72, .58, .28];
    try { ibAdd('cube', m.x, m.y, m.z, m.a, .018, .07, .01, c[0], c[1], c[2], 1, 0, 1, 0); } catch (_) {}
  }
}
function plSeason() { try { return treeSeason(); } catch (_) { return 0; } }
function plParents() {
  const out = [];
  if (typeof treeCanopies !== 'undefined') for (const t of treeCanopies) {
    if (!t || t._fell || t.felled) continue;
    let sp = t.isl119 || t.sp; try { if (!sp && typeof spOf === 'function') sp = spOf(t); } catch (_) {}
    const k = PL_TREE[sp]; if (!k) continue;
    out.push({ k, x: t.x, z: t.z });
  }
  let plan = []; try { plan = window.FLORA119 && window.FLORA119.plan ? window.FLORA119.plan() : (typeof floraPlan119 === 'function' ? floraPlan119() : []); } catch (_) {}
  for (const f of plan || []) { const k = PL_PLANT[f.kind]; if (k) out.push({ k, x: f.x, z: f.z }); }
  let crops = []; try { crops = (window.FLORA119 && window.FLORA119.crops && window.FLORA119.crops()) || []; } catch (_) {}
  for (const f of crops || []) { const k = PL_CROP[f.kind]; if (k) out.push({ k, x: f.x, z: f.z, field: f.kind === 'wheat' }); }
  const day = PL.ecoDay;
  for (const r of PL.rec) {
    const st = PLR.stage(r.k, day - r.day, plSeason());
    if (st.reproductive) out.push({ k: r.k, x: r.x, z: r.z });
  }
  return out;
}
function plCount(k) { let n = 0; for (const r of PL.rec) if (r.k === k) n++; return n; }
function plGrazers() {
  const out = [];
  let colony = []; try { if (typeof colonyAnchors119 === 'function') colony = colonyAnchors119() || []; } catch (_) {}
  const pen = (typeof V82 !== 'undefined' && V82.pen) ? V82.pen : null;
  if (typeof ents === 'undefined') return out;
  for (const e of ents) {
    if (!e || e.dead || e.hidden) continue;
    if (e.type === 'goat72') {
      const penned = !!(e.penHome82 && !e.herd81 && pen);
      out.push({ x: e.x, z: e.z, w: 1, kind: 'goat', penned, pen: penned ? pen : null });
    } else if (e.type === 'pig9' || e.type === 'boar72') out.push({ x: e.x, z: e.z, w: .45, kind: 'pig' });
    else if (e.type === 'rabbit' || e.type === 'hare72') {
      let near = false; for (const a of colony) if ((a[0] - e.x) ** 2 + (a[1] - e.z) ** 2 < 48 * 48) { near = true; break; }
      if (near) out.push({ x: e.x, z: e.z, w: .35, kind: 'rabbit' });
    }
  }
  return out;
}
function plPressure(x, z, grazers, radiusScale) {
  let p = 0;
  for (const g of grazers) {
    if (g.penned && g.pen && (x - g.pen.x) ** 2 + (z - g.pen.z) ** 2 > (g.pen.r + 1.2) ** 2) continue;
    const d = Math.hypot(x - g.x, z - g.z);
    const R = (g.kind === 'goat' ? 14 : g.kind === 'rabbit' ? 10 : 8) * (radiusScale || 1);
    if (d < R) p += g.w * (1 - d / R);
  }
  return p;
}
function plHeld(x, z) {
  for (const h of PL.hold) if (PL.ecoDay <= h.until && Math.hypot(h.x - x, h.z - z) < h.r) return true;
  return false;
}
function plSite(x, z) {
  const ix = x | 0, iz = z | 0;
  const bad = { water: true, blocked: true, alt: 0, wet: .5, ravine: false, coast: false, cliff: false, slope: 0, canopy: 0, disturbed: false, fieldEdge: false };
  if (typeof SX === 'undefined' || ix < 3 || iz < 3 || ix >= SX - 3 || iz >= SZ - 3) return bad;
  let g = -1; try { g = groundY(ix, iz); } catch (_) { return bad; }
  const water = !(g > SEA);
  let blocked = water;
  const i = ix + iz * SX;
  try { if (typeof roadG !== 'undefined' && roadG[i]) blocked = true; } catch (_) {}
  try { if (typeof roadFoot !== 'undefined' && roadFoot[i]) blocked = true; } catch (_) {}
  try { if (typeof lotAt !== 'undefined' && lotAt[i] > 0) blocked = true; } catch (_) {}
  if (plHeld(x, z)) blocked = true;
  try { if (typeof cityPlant1205 === 'function' && !cityPlant1205({ x, z, y: g + 1, s: .8, kind: 'tuft' })) blocked = true; } catch (_) {}
  let Z = { alt: 0, wet: .5, ravine: false, coast: false, cliff: false };
  try { Z = zone119(x, z) || Z; } catch (_) {}
  let slope = 0; try { slope = slope119(x, z) || 0; } catch (_) {}
  const canopy = plCanopy(x, z);
  let disturbed = false, fieldEdge = false;
  try {
    for (let dz = -4; dz <= 4 && !disturbed; dz++) for (let dx = -4; dx <= 4; dx++) {
      const j = (ix + dx) + (iz + dz) * SX;
      if ((typeof roadG !== 'undefined' && roadG[j]) || (typeof roadFoot !== 'undefined' && roadFoot[j])) disturbed = true;
    }
  } catch (_) {}
  try { const A = typeof colonyAnchors119 === 'function' ? colonyAnchors119() : []; if (A && A.some(a => (a[0] - x) ** 2 + (a[1] - z) ** 2 < 26 * 26)) disturbed = true; } catch (_) {}
  try {
    const crops = (window.FLORA119 && window.FLORA119.crops && window.FLORA119.crops()) || [];
    for (const f of crops) {
      const d2 = (f.x - x) ** 2 + (f.z - z) ** 2;
      if (f.kind === 'wheat' && d2 < 14 * 14 && d2 > 1.1) { fieldEdge = true; disturbed = true; }
      if (d2 < 1.2) blocked = true;
    }
  } catch (_) {}
  return { water, blocked, alt: Z.alt || 0, wet: Z.wet == null ? .5 : Z.wet, ravine: !!Z.ravine, coast: !!Z.coast, cliff: !!Z.cliff, slope, canopy, disturbed, fieldEdge };
}
function plTooClose(x, z, k) {
  const sp = PLR.SPECIES[k].spacing;
  const s2 = sp * sp;
  for (const r of PL.rec) if ((r.x - x) ** 2 + (r.z - z) ** 2 < s2) return true;
  if (typeof treeCanopies !== 'undefined' && sp > 3) for (const t of treeCanopies) if (t && !t._fell && (t.x - x) ** 2 + (t.z - z) ** 2 < (sp * .85) ** 2) return true;
  return false;
}
function plGrid() {
  if (PL.grid) return PL.grid;
  const g = PL.grid = new Map();
  if (typeof treeCanopies === 'undefined') return g;
  for (const t of treeCanopies) {
    if (!t || t._fell) continue;
    const k = ((t.x / 8) | 0) + ',' + ((t.z / 8) | 0);
    let a = g.get(k); if (!a) g.set(k, a = []); a.push(t.x, t.z);
  }
  return g;
}
function plCanopy(x, z) {
  const g = plGrid(); let n5 = 0, n12 = 0;
  const cx = (x / 8) | 0, cz = (z / 8) | 0;
  for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) {
    const a = g.get((cx + dx) + ',' + (cz + dz)); if (!a) continue;
    for (let i = 0; i < a.length; i += 2) {
      const d2 = (a[i] - x) ** 2 + (a[i + 1] - z) ** 2;
      if (d2 < 16) n5++; else if (d2 < 100) n12++;
    }
  }
  return n5 ? 2 : n12 ? 1 : 0;
}
function plStep(day) {
  if (!PLR) return;
  PL.grid = null;
  const season = plSeason(), rng = () => { PL.seq = (PL.seq * 1664525 + 1013904223) >>> 0; return PL.seq / 4294967296; };
  const grazers = plGrazers();
  /* goats and rabbits take seedlings that are already up */
  let ate = 0;
  for (let i = PL.rec.length - 1; i >= 0 && ate < 3; i--) {
    const r = PL.rec[i];
    const st = PLR.stage(r.k, day - r.day, season);
    if (st.name === 'gone' || PLR.lifeState(r.k, day - r.day).phase === 'gone') { PL.rec.splice(i, 1); continue; }
    const close = plPressure(r.x, r.z, grazers, .45);
    if (rng() < PLR.browseP(r.k, st.name, close)) {
      PL.rec.splice(i, 1); ate++;
      try { if (typeof P !== 'undefined' && Math.hypot(r.x - P.x, r.z - P.z) < 16) toast('plgoat', 'The goats have eaten a ' + PLR.SPECIES[r.k].name.toLowerCase() + ' seedling. Fence them, or the young trees will not last.', 3200); } catch (_) {}
    }
  }
  if (PL.rec.length >= PLR.MAX_TOTAL) return;
  const parents = plParents(); if (!parents.length) return;
  for (let n = 0; n < 5; n++) {
    if (PL.rec.length >= PLR.MAX_TOTAL) break;
    const parent = parents[(rng() * parents.length) | 0];
    const child = parent.k;
    const S = PLR.SPECIES[child]; if (!S) continue;
    if (plCount(child) >= S.cap) continue;
    if (!PLR.seasonOk(child, season, rng)) continue;
    const dist = PLR.castDist(child, rng), ang = rng() * 6.283185;
    const x = parent.x + Math.cos(ang) * dist, z = parent.z + Math.sin(ang) * dist;
    const site = plSite(x, z);
    if (!PLR.habitat(child, site)) continue;
    const fit = PLR.beltFit ? PLR.beltFit(child, site) : 1;
    if (rng() > PLR.establishP(child, plPressure(x, z, grazers, 1)) * fit) continue;
    if (plTooClose(x, z, child)) continue;
    let y = null; try { y = surfY(x, z); } catch (_) {}
    if (y == null) continue;
    PL.rec.push({ id: 'pl' + (PL.seq & 1048575).toString(36), k: child, x, z, day, seed: rng() });
  }
  if (PL.hold.length > 400) PL.hold.splice(0, PL.hold.length - 400);
}
function plCatch() {
  if (!running || !PLR) return;
  if (!PL.ready) { PL.ready = true; if (!PL.loaded) PL.ecoDay = dayCount; }
  let n = 0;
  while (PL.ecoDay < dayCount && n < 2) { PL.ecoDay++; plStep(PL.ecoDay); n++; }
}
function plHold(x, z, r, days) {
  PL.hold.push({ x, z, r, until: PL.ecoDay + days });
  for (let i = PL.rec.length - 1; i >= 0; i--) if (Math.hypot(PL.rec[i].x - x, PL.rec[i].z - z) < r) PL.rec.splice(i, 1);
}
function plDraw() {
  if (!PLR || !PL.rec.length || IN.on || CAS.on || typeof ibAdd !== 'function') return;
  const season = plSeason(), R = bmOn ? 90 : (S.dist === 0 ? 46 : S.dist === 1 ? 58 : 70), R2 = R * R;
  for (const r of PL.rec) {
    const dx = r.x - camEx, dz = r.z - camEz; if (dx * dx + dz * dz > R2) continue;
    const st0 = PLR.stage(r.k, PL.ecoDay - r.day, season); if (st0.scale < .05) continue;
    const live = PLR.lifeState(r.k, PL.ecoDay - r.day);
    if (live.phase === 'gone') continue;
    const sz = PLR.sizeOf(r.k, r.x + r.seed, r.z);
    const body = PLR.stature(r.k, live, sz);
    const meshName = PLR.formMesh(r.k, live);
    const M = meshName ? [meshName, body.meshH || 1] : PL_MESH[r.k]; if (!M) continue;
    let y = r.y; if (r._gy !== worldVer) { try { y = surfY(r.x, r.z); } catch (_) { y = null; } r.y = y; r._gy = worldVer; }
    if (y == null) continue;
    const scx = meshName ? body.sx : st0.scale, scy = meshName ? body.sy : st0.scale, scz = meshName ? body.sz : st0.scale;
    const mesh = meshName || (M[0] + ((r.seed * 3) | 0));
    const tint = r.k === 'darnel' ? [.72, .86, .4] : [1, 1, 1];
    try { ibAdd(mesh, r.x, y - .02, r.z, r.seed * 6.28, scx, scy, scz, tint[0], tint[1], tint[2], 1, 0, 1, 0); } catch (_) {}
  }
}
function plNearest() {
  if (!running || inMenu || paused || bmOn || !PL.rec.length || typeof P === 'undefined') return null;
  const fx = -Math.sin(P.yaw || 0), fz = -Math.cos(P.yaw || 0);
  let best = null, bd = 7;
  for (const r of PL.rec) {
    const dx = r.x - P.x, dz = r.z - P.z, d2 = dx * dx + dz * dz; if (d2 > 3.2) continue;
    const d = Math.sqrt(d2) || .01; if (d > .7 && (dx * fx + dz * fz) / d < .25) continue;
    if (d2 < bd) { bd = d2; best = r; }
  }
  return best;
}
function plClear(r) {
  r = r || PL.near; if (!r) return false;
  const i = PL.rec.indexOf(r); if (i < 0) return false;
  PL.rec.splice(i, 1);
  plHold(r.x, r.z, 3.2, 8 * PLR.YEAR);
  const name = PLR.SPECIES[r.k] ? PLR.SPECIES[r.k].name : 'plant';
  try { toast('plclear', 'You clear the ' + name.toLowerCase() + '. Nothing of that kind will take this patch for eight years.', 3600); sfx.place && sfx.place(); } catch (_) {}
  PL.near = null; plButton(); return true;
}
function plButton() {
  let b = PL.btn; if (!b) {
    b = PL.btn = document.createElement('button'); b.id = 'pl11'; b.hidden = true;
    b.onclick = e => { e.preventDefault(); plClear(); };
    document.body.appendChild(b);
    const st = document.createElement('style'); st.textContent = '#pl11{position:fixed;z-index:8;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom) + 198px);min-height:44px;padding:8px 16px;border:1px solid #c4b48a;border-radius:12px;background:#241c14cc;color:#f3ead4;font:700 14px system-ui}body.tv #pl11,body.inside #pl11{display:none!important}';
    document.head.appendChild(st);
  }
  const r = PL.near, g = window.FLORA119 && window.FLORA119.near && window.FLORA119.near();
  if (r && !g) { const t = 'Clear ' + (PLR.SPECIES[r.k] ? PLR.SPECIES[r.k].name.toLowerCase() : 'plant'); if (b.textContent !== t) b.textContent = t; b.hidden = false; }
  else b.hidden = true;
}
try { const old = doUse; doUse = function () { if (!bmOn && !IN.on && PL.near && !(window.FLORA119 && window.FLORA119.near && window.FLORA119.near()) && plClear()) return; return old.apply(this, arguments); }; } catch (_) {}
try { const old = treeFallStart; treeFallStart = function (tr) { try { if (tr) plHold(tr.x, tr.z, 5.5, 4 * (PLR ? PLR.YEAR : 32)); } catch (_) {} return old.apply(this, arguments); }; } catch (_) {}
try { const old = plantSaplingAtTarget; plantSaplingAtTarget = function () { const r = old.apply(this, arguments); try { if (r && typeof tgt !== 'undefined' && tgt && !tgt.none) { const x = tgt.x + .5, z = tgt.z + .5; PL.hold = PL.hold.filter(h => Math.hypot(h.x - x, h.z - z) > 2.2); for (let i = PL.rec.length - 1; i >= 0; i--) if (Math.hypot(PL.rec[i].x - x, PL.rec[i].z - z) < 1.6) PL.rec.splice(i, 1); } } catch (_) {} return r; }; } catch (_) {}
try { const old = scatterDraw82; scatterDraw82 = function () { const r = old.apply(this, arguments); try { plDraw(); plDrawFall(); } catch (e) { PL.note = String(e && e.message || e); } return r; }; } catch (_) {}
HH.on('tick:after', function (dt) { try { plCatch(); plFall(typeof dt === 'number' ? dt : 0); plKillSome(); PL.near = plNearest(); plButton(); } catch (e) { PL.note = String(errNote(e)); } }, { id: 'plantlife-tick', owner: 'lead', order: 211000 });
function errNote(e) { return String(e && e.message || e); }
HH.on('extSave:filter', function (d) { try { if (PLR && d) { if (PL.standMap) PL.stand = Array.from(PL.standMap.values()); d.plantLife11 = PLR.pack(PL); } } catch (_) {} return d; }, { id: 'plantlife-save', owner: 'lead', order: 211000 });
HH.on('extLoad:filter', function (r, d) { try { const q = PLR && d && PLR.unpack(d.plantLife11); if (q) { PL.ecoDay = q.ecoDay; PL.seq = q.seq || 1; PL.rec = q.rec; PL.hold = q.hold; PL.loaded = true; plStandLoad(q.stand); } } catch (_) {} return r; }, { id: 'plantlife-load', owner: 'lead', order: 211000 });
try { const old = extReset; extReset = function () { const r = old.apply(this, arguments); PL.ecoDay = 0; PL.seq = 1; PL.rec = []; PL.hold = []; PL.stand = []; PL.standMap = null; PL.killQ = []; PL.ready = false; PL.loaded = false; return r; }; } catch (_) {}
HH.on('startGame:before', function () { PL.ecoDay = 0; PL.seq = 1; PL.rec = []; PL.hold = []; PL.stand = []; PL.standMap = null; PL.killQ = []; PL.ready = false; PL.loaded = false; }, { id: 'plantlife-reset', owner: 'lead', order: 211000 });
PL.standMap = null;
function plXZ(x, z) { return (Math.round(x * 2) / 2) + ',' + (Math.round(z * 2) / 2); }
function plStandLoad(stand) {
  PL.standMap = new Map();
  if (!stand) return;
  for (const s of stand) PL.standMap.set(plXZ(s.x, s.z) + ':' + s.k, s);
}
function plRecord(k, x, z) {
  if (!PLR || !PLR.LIFE || !PLR.LIFE[k]) return null;
  if (!PL.standMap) PL.standMap = new Map();
  const id = plXZ(x, z) + ':' + k;
  let s = PL.standMap.get(id);
  if (!s) {
    const age0 = PLR.bornAge(k, x, z);
    const size = PLR.sizeOf(k, x, z);
    s = { k, x, z, born: 1 - Math.round(age0), h: size.h, g: size.g, c: size.c, lean: size.lean, flag: 0 };
    PL.standMap.set(id, s);
  }
  if (s.h == null) { const size = PLR.sizeOf(k, x, z); s.h = size.h; s.g = size.g; s.c = size.c; s.lean = size.lean; }
  return s;
}
function plNow() { try { return typeof dayCount === 'number' ? dayCount : PL.ecoDay; } catch (_) { return PL.ecoDay || 1; } }
function plLook(k, x, z) {
  const s = plRecord(k, x, z);
  if (!s) return null;
  const st = PLR.lifeState(k, plNow() - s.born);
  const size = { h: s.h, g: s.g, c: s.c, lean: s.lean };
  const body = PLR.stature(k, st, size);
  body.mesh = PLR.formMesh(k, st);
  body.rec = s;
  body.st = st;
  return body;
}
function plHouseClamp(x, z, body) {
  if (!body) return body;
  let lim = 1e9;
  const consider = (hx, hz, pad) => { const d = Math.hypot(x - hx, z - hz) - pad; if (d < lim) lim = d; };
  try { if (typeof lots !== 'undefined') for (const l of lots) { if (!l) continue; const W = l.rot & 1 ? l.D : l.W, D = l.rot & 1 ? l.W : l.D; const cx = l.x + (W || 4) / 2, cz = l.z + (D || 4) / 2; consider(cx, cz, Math.max(W || 4, D || 4) * .5 + .4); } } catch (_) {}
  try { for (const h of (typeof VALE63 !== 'undefined' && VALE63.structures) || []) { if (!h || h.removed) continue; consider(h.x + (h.W || 8) / 2, h.z + (h.D || 8) / 2, (h.W || 8) * .45); } } catch (_) {}
  if (lim < body.rad) { const k = Math.max(.42, lim / Math.max(body.rad, .05)); body.sx *= k; body.sz *= k; body.rad *= k; body.crown *= k; }
  else if (lim < body.crown) { const k = Math.max(.55, lim / Math.max(body.crown, .05)); body.sx *= k; body.sz *= k; body.crown *= k; }
  return body;
}
function plQueueClear(tr) {
  if (!tr || tr._cleared || tr._kill) return;
  tr._kill = 1;
  if (!PL.killQ) PL.killQ = [];
  if (PL.killQ.length < 80) PL.killQ.push(tr);
}
function plClearTree(tr) {
  if (!tr || tr._cleared) return;
  tr._cleared = 1;
  const x = Math.floor(tr.x), z = Math.floor(tr.z);
  try {
    for (let y = tr.y + 1; y <= Math.min(SY - 1, tr.y + (tr.h || 8) + 4); y++) {
      for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dz * dz > 6) continue;
        const b = get(x + dx, y, z + dz);
        if (b === LOG || b === LEAVES) setBlock(x + dx, y, z + dz, AIR);
      }
    }
  } catch (_) {}
}
function plKillSome() {
  if (!PL.killQ || !PL.killQ.length) return;
  const t = PL.killQ.pop();
  plClearTree(t);
}
function plDressTree(tr, sp) {
  if (!PLR || !tr) return '';
  let k = sp === 'palm119' ? 'palm' : sp === 'sabina119' ? 'sabina' : sp === 'dragonold' ? 'dragonold' : sp;
  if (!PLR.LIFE[k]) return '';
  let body = plLook(k, tr.x, tr.z);
  if (!body) return '';
  body = plHouseClamp(tr.x, tr.z, body);
  tr._vh = body.h;
  tr._rad = body.rad;
  tr._crown = body.crown;
  tr._phase = body.st.phase;
  tr._sy = body.sy;
  if (body.st.phase === 'gone') { plQueueClear(tr); PL.dress = null; tr._lk = 'gone'; return 'gone'; }
  if (body.st.phase === 'fallen' || body.st.phase === 'snag') plQueueClear(tr);
  const mesh = body.mesh;
  let sx = body.sx, sy = body.sy, sz = body.sz;
  if (body.st.phase === 'snag') { sy = body.h / 6; sx = sz = Math.max(.35, body.rad / .35); }
  if (body.st.phase === 'fallen') { sx = Math.max(.4, body.h / 5.5); sy = sz = Math.max(.25, body.rad / .3); }
  const tint = body.st.phase === 'live' ? (.94 + ((tr.seed || 0) * 7.13 % 1) * .12) : .72;
  PL.dress = { sp, mesh, sx, sy, sz, tint };
  tr._lk = mesh + ':' + sx.toFixed(2) + ':' + sy.toFixed(2) + ':' + sz.toFixed(2);
  return tr._lk;
}
function plFloraDress(f) {
  if (!PLR || !f) return null;
  const map = { cardon: 'cardon', tabaiba: 'tabaiba', rush: 'rush', bracken: 'bracken', palm: 'palm', sabina: 'sabina', tajinaste: 'tajinaste', fig: 'fig', olive: 'olive', vine: 'vine', wheat: 'cereal', cane: 'cane', pine: 'islpine', laurel: 'laurel', heath: 'heath', dragon: 'dragon' };
  const k = map[f.kind];
  if (!k || !PLR.LIFE[k]) return null;
  let body = plLook(k, f.x, f.z);
  if (!body || body.st.phase === 'gone') return { hide: true };
  body = plHouseClamp(f.x, f.z, body);
  if (body.st.phase !== 'live') return { hide: body.st.phase === 'gone', mesh: body.mesh, sx: body.h / 5, sy: body.h / 6, sz: body.h / 5 };
  return { mesh: body.mesh, sx: body.sx, sy: body.sy, sz: body.sz };
}
function plTrunkHit(x, y, z, hw) {
  if (typeof treeCanopies === 'undefined') return false;
  const reach = (hw || .3) + .15;
  for (const t of treeCanopies) {
    if (!t || !t._rad || t._phase === 'gone' || t._phase === 'fallen') continue;
    if (Math.abs(t.x - x) > t._rad + 2 || Math.abs(t.z - z) > t._rad + 2) continue;
    if (Math.hypot(t.x - x, t.z - z) < t._rad + reach && y < t.y + Math.max(1.2, (t._vh || 4) * .72) && y > t.y - 1.2) return true;   /* 16 Dec: and not from far below the tree (a body in a lava tube under it was stopped dead) */
  }
  return false;
}
try { const old = treeModel; treeModel = function (sp, h, seed, season) { const d = PL.dress; if (d && d.sp === sp && d.mesh) return [[d.mesh, 0, 0, 0, d.sx, d.sy, d.sz, d.tint, d.tint, d.tint, 1]]; return old.apply(this, arguments); }; } catch (_) {}
try { const old = bodyBlocked111; bodyBlocked111 = function (x, y, z, hw, h, smooth) { if (plTrunkHit(x, y + (h || 1) * .3, z, hw)) return true; return old.apply(this, arguments); }; } catch (_) {}
try { const old = cameraBlocked63; cameraBlocked63 = function (x, y, z) { if (plTrunkHit(x, y, z, .2)) return true; return old.apply(this, arguments); }; } catch (_) {}
try { const old = cameraFrame63; cameraFrame63 = function () { if (PL.view) { try { PAD.on = true; paused = false; } catch (_) {} } return old.apply(this, arguments); }; } catch (_) {}
try { const old = drawTreesI; drawTreesI = function () { PL._drawWrap = (PL._drawWrap || 0) + 1; return old.apply(this, arguments); }; } catch (_) {}
window.PLANTLIFE = {
  rules: PLR, state: () => ({ ecoDay: PL.ecoDay, plants: PL.rec.length, holds: PL.hold.length, shader: PL.shader, note: PL.note }),
  counts() { const k = {}; for (const r of PL.rec) k[r.k] = (k[r.k] || 0) + 1; return k; },
  grow(days) { const n = Math.max(0, Math.min(4000, days | 0)); for (let i = 0; i < n; i++) { PL.ecoDay++; plStep(PL.ecoDay); } PL.ready = true; return PL.rec.length; },
  list: () => PL.rec.map(r => ({ k: r.k, x: r.x, z: r.z, day: r.day })),
  clear: () => plClear(),
  hold: plHold,
  play() { try { PAD.on = true; paused = false; inMenu = false; tod = .45; timeFrozen = true; if (typeof CMX !== 'undefined') CMX.toured = true; if (typeof closePanel === 'function') closePanel(); const g = document.getElementById('gate72'); if (g) g.style.display = 'none'; } catch (_) {} },
  stand(x, z, yaw, pitch) { this.play(); let y = 1; try { y = groundY(Math.floor(x), Math.floor(z)) + 1.05; } catch (_) {} P.x = x; P.z = z; P.y = y; P.yaw = yaw || 0; P.pitch = pitch || 0; P.vx = P.vz = P.vy = 0; PL.view = true; try { S.camera63 = 'third'; } catch (_) {} },
  view(x, y, z, yaw, pitch, mode) { PL.view = true; try { this.play(); P.x = x; P.y = y; P.z = z; P.yaw = yaw; P.pitch = pitch || 0; P.vx = P.vz = P.vy = 0; S.camera63 = mode || 'first'; } catch (e) { PL.note = String(e && e.message || e); } },
  clearView() { PL.view = null; },
  /* A row of ages for the screenshot pass. Ages are written into the stand so the shapes are the real stages. */
  crowd() {
    let best = null, n = 0;
    for (const t of treeCanopies) {
      if (!t) continue;
      let c = 0;
      for (const o of treeCanopies) if (o && Math.abs(o.x - t.x) < 22 && Math.abs(o.z - t.z) < 22) c++;
      if (c > n) { n = c; best = t; }
    }
    return best ? { x: best.x, z: best.z, y: best.y, n } : null;
  },
  lineup(origin) {
    const rows = [['islpine', 'islpine'], ['palm', 'palm119'], ['dragon', 'dragon'], ['laurel', 'laurel'], ['heath', 'heath'], ['cardon', 'cardon']];
    let o = origin;
    if (!o) {
      const x0 = typeof spawn !== 'undefined' ? spawn.x : 128, z0 = typeof spawn !== 'undefined' ? spawn.z : 128;
      o = { x: x0 - 8, z: z0 + 10 };
      let found = false;
      for (let dz = -6; dz <= 24 && !found; dz += 4) for (let dx = -28; dx <= 8 && !found; dx += 4) {
        let y0 = null, ok = true;
        for (let i = 0; i < 5 && ok; i++) {
          let y = null; try { y = groundY((x0 + dx + i * 9) | 0, (z0 + dz) | 0); } catch (_) {}
          if (!(y > SEA + 2)) ok = false;
          else if (y0 == null) y0 = y;
          else if (Math.abs(y - y0) > 2.5) ok = false;
        }
        if (ok) { o = { x: x0 + dx, z: z0 + dz }; found = true; }
      }
    }
    if (!PL.standMap) PL.standMap = new Map();
    const placed = [];
    rows.forEach((pair, row) => {
      const k = pair[0], sp = pair[1], L = PLR.LIFE[k];
      for (let st = 0; st <= 4; st++) {
        const x = o.x + st * 9;
        const z = o.z + row * 12;
        let y = 0; try { y = groundY(Math.floor(x), Math.floor(z)); } catch (_) { y = 0; }
        const age = (L.at[st] || 0) + 4;
        PL.standMap.set(plXZ(x, z) + ':' + k, { k, x, z, born: plNow() - age, h: 1, g: 1, c: 1, lean: (st - 2) * .35, flag: 0 });
        const tr = { x, y, z, h: 3, pine: k === 'islpine', seed: .42 + st * .07, isl119: sp, sp };
        try { for (let yy = 1; yy <= 3; yy++) setBlock(Math.floor(x), y + yy, Math.floor(z), LOG); } catch (_) {}
        treeCanopies.push(tr);
        placed.push({ k, st, x, z, y });
      }
    });
    return placed;
  }
};
/* Stage meshes have to be registered in this same scope. def119 is not visible after the script closes. */
function pineYoung119(s, seed, lite, stage) {
  if (stage === 0) {
    for (let i = 0; i < (lite ? 7 : 16); i++) {
      const a = i * 2.39996 + seed;
      blade82(s, { p: [Math.cos(a) * .03, 0, Math.sin(a) * .03], d: nrm82([Math.cos(a) * .35, 1, Math.sin(a) * .35]), len: .26 + (i % 4) * .06, w: .012, droop: .62, seg: 2, c0: [.08, .18, .07], c1: [.32, .48, .2] });
    }
    return;
  }
  tube82(s, [{ p: [0, 0, 0], r: .07 }, { p: [0, 2.5, 0], r: .025 }], { seg: 6, col: (p) => mix82([.42, .26, .14], [.62, .4, .24], p[1] / 2.5) });
  for (let w = 0; w < 5; w++) {
    const y = .55 + w * .42, n = 5;
    for (let b = 0; b < n; b++) {
      const a = b / n * 6.2832 + w * .7;
      blade82(s, { p: [Math.cos(a) * .05, y, Math.sin(a) * .05], d: nrm82([Math.cos(a), .45 - w * .05, Math.sin(a)]), len: .7 - w * .08, w: .018, droop: .45, seg: 1, c0: [.07, .15, .06], c1: [.26, .4, .16] });
    }
  }
}
function dragonYoung119(s, seed, lite, stage) {
  const n = lite ? 8 : (stage === 0 ? 22 : 16);
  const y = stage === 0 ? .04 : 1.2;
  if (stage === 1) tube82(s, [{ p: [0, 0, 0], r: .14 }, { p: [0, 1.2, 0], r: .09 }], { seg: 7, col: () => [.58, .57, .52] });
  for (let i = 0; i < n; i++) {
    const a = i * 2.39996 + seed, el = stage === 0 ? (-.15 + (i % 6) * .22) : (.15 + (i % 4) * .28);
    leaf119(s, { p: [0, y, 0], d: nrm82([Math.cos(a) * Math.cos(el), Math.sin(el) + .15, Math.sin(a) * Math.cos(el)]), len: stage === 0 ? .62 : .7, w: .05, seg: 2, shape: 'sword', c0: [.18, .32, .28], c1: [.42, .56, .48], ink: [.05, .12, .1], inkK: .65 });
  }
}
function palmYoung119(s, seed, lite, stage) {
  const H = stage === 0 ? .05 : 2.15;
  if (stage === 1) tube82(s, [{ p: [0, 0, 0], r: .28 }, { p: [0, H, 0], r: .18 }], { seg: 8, col: (p, n) => { const a = Math.atan2(n[2], n[0]), e = Math.abs(Math.sin(a * 7 + p[1] * 5)); return e > .62 ? [.18, .13, .1] : [.58, .5, .4]; } });
  const NF = stage === 0 ? (lite ? 8 : 14) : (lite ? 10 : 20), L = stage === 0 ? 1.2 : 2.6;
  for (let f = 0; f < NF; f++) {
    const a = f * 2.39996 + seed, el = (stage === 0 ? .55 : .9) - f / NF * 1.5;
    const base = [Math.cos(a) * .12, H + .05, Math.sin(a) * .12];
    const tip = [base[0] + Math.cos(a) * Math.cos(el) * L, base[1] + Math.sin(el) * L * .45, base[2] + Math.sin(a) * Math.cos(el) * L];
    tube82(s, [{ p: base, r: .035 }, { p: tip, r: .008 }], { seg: 3, col: () => [.32, .48, .18] });
    for (let i = 0; i < (lite ? 2 : 5); i++) {
      const t = .25 + i * .14, p = [base[0] + (tip[0] - base[0]) * t, base[1] + (tip[1] - base[1]) * t, base[2] + (tip[2] - base[2]) * t];
      blade82(s, { p, d: nrm82([-Math.sin(a), .15, Math.cos(a)]), len: .4, w: .045, droop: .15, seg: 1, c0: [.1, .26, .1], c1: [.28, .48, .18] });
    }
  }
}
function sabYoung119(s, seed, lite, stage) {
  const h = stage === 0 ? .35 : 1.05;
  tube82(s, [{ p: [0, 0, 0], r: .1 }, { p: [h * .8, h, .05], r: .03 }], { seg: 5, col: () => [.42, .22, .14] });
  lump82(s, { x: h * .7, y: h * .85, z: 0, rx: .35 + stage * .25, ry: .14, rz: .28, seg: lite ? 5 : 7, ring: 3, rough: .4, seed, col: () => [.14, .26, .16] });
  if (stage === 1) lump82(s, { x: h * .2, y: h * .55, z: .2, rx: .22, ry: .1, rz: .18, seg: 5, ring: 3, seed: seed + 1, col: () => [.18, .3, .18] });
}
function snag11build(s, lite) {
  tube82(s, [{ p: [0, 0, 0], r: .4 }, { p: [0, 3.4, 0], r: .2 }, { p: [.15, 6, .05], r: .04 }], { seg: lite ? 5 : 8, col: (p, n) => { const a = Math.atan2(n[2], n[0]); return Math.abs(Math.sin(a * 6 + p[1] * 1.4)) > .72 ? [.1, .07, .05] : [.26, .2, .16]; } });
}
function fall11build(s, lite) {
  tube82(s, [{ p: [0, .28, 0], r: .34 }, { p: [3.2, .24, .08], r: .2 }, { p: [5.5, .18, .12], r: .08 }], { seg: lite ? 5 : 8, col: () => [.32, .24, .18] });
}
function rushStage119(s, lite, stage) {
  const k = [0.35, 0.6, 0.85, 1, 1.12][stage] || 1;
  const w = { V: s.V, v(x, y, z, nx, ny, nz, c) { s.v(x * k, y * k, z * k, nx, ny, nz, c); } };
  rush119(w, .4 + stage * .1, lite || stage < 2);
}
function wheaStage119(s, lite, stage) {
  const k = [0.25, 0.5, 0.85, 1, 0.45][stage] || 1;
  const w = { V: s.V, v(x, y, z, nx, ny, nz, c) { s.v(x * k, y * k, z * k, nx, ny, nz, stage >= 4 ? [c[0] * .7, c[1] * .65, c[2] * .5] : c); } };
  wheatc119(w, .35, lite || stage < 2);
}
function caneStage119(s, lite, stage) {
  const k = [0.3, 0.55, 0.8, 1, 1.15][stage] || 1;
  const w = { V: s.V, v(x, y, z, nx, ny, nz, c) { s.v(x * k, y * k, z * k, nx, ny, nz, c); } };
  cane119(w, .4, lite || stage < 2);
}
if (typeof def119 === 'function' && PLR && PLR.LIFE) {
  const reg = (name, build, meshH, metres, sway) => def119(name, (s, l) => build(s, l), { sway: sway == null ? .14 : sway, H: meshH, push: [0, 0, 1, .3], gloss: .16, near: Math.max(11, PLR.wu(metres) * .72) });
  const L = PLR.LIFE;
  for (let st = 0; st <= 4; st++) {
    reg('pineS' + st, (s, l) => pine119(s, .61, l, st), L.islpine.mesh[st], L.islpine.h[st], .2);
    reg('dragS' + st, (s, l) => dragon119(s, .48, false, l, st), L.dragon.mesh[st], L.dragon.h[st], .08);
    reg('palmS' + st, (s, l) => palm119(s, .5, l, st), L.palm.mesh[st], L.palm.h[st], .4);
    reg('laurS' + st, (s, l) => laurel119(s, .52, l, st), L.laurel.mesh[st], L.laurel.h[st], .14);
    reg('heathS' + st, (s, l) => heath119(s, .55, l, st), L.heath.mesh[st], L.heath.h[st], .2);
    reg('sabS' + st, (s, l) => sabina119(rot119(s, -2.356), .5, l, st), L.sabina.mesh[st], L.sabina.h[st], .05);
    reg('cardS' + st, (s, l) => cardon119(s, .5, l, st), L.cardon.mesh[st], L.cardon.h[st], .02);
    reg('tabS' + st, (s, l) => tabaiba119(s, .45, l, st), L.tabaiba.mesh[st], L.tabaiba.h[st], .05);
    reg('rushS' + st, (s, l) => rushStage119(s, l, st), L.rush.mesh[st], L.rush.h[st], .12);
    reg('brackS' + st, (s, l) => brack119(s, .4, false, l, false, st), L.bracken.mesh[st], L.bracken.h[st], .16);
    reg('tajS' + st, (s, l) => taj9(s, .7, l, st), L.tajinaste.mesh[st], L.tajinaste.h[st], .06);
    reg('figS' + st, (s, l) => fig9(s, .5, l, st), L.fig.mesh[st], L.fig.h[st], .12);
    reg('olivS' + st, (s, l) => olive119(s, .5, l, st), L.olive.mesh[st], L.olive.h[st], .1);
    reg('vineS' + st, (s, l) => vine119(s, .4, l, st), L.vine.mesh[st], L.vine.h[st], .08);
    reg('wheaS' + st, (s, l) => wheaStage119(s, l, st), L.cereal.mesh[st], L.cereal.h[st], .2);
    reg('caneS' + st, (s, l) => caneStage119(s, l, st), L.cane.mesh[st], L.cane.h[st], .2);
  }
  reg('snag11', (s, l) => snag11build(s, l), 6, 8, .02);
  reg('fall11', (s, l) => fall11build(s, l), 1.2, 6, 0);
  for (let st = 0; st <= 4; st++) for (const suf of ['', 'L', 'M']) { const M = IB82.M['sabS' + st + suf]; if (M) M.yaw = false; }
}
/* ===================== [PLANT LIFE] END ===================== */
