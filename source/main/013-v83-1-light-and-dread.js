/* ===================== v83.1 · LIGHT AND DREAD =====================
   Owner direction (5 November 2026): days are pretty, nights are haunted, and both get worse the
   further colonization goes. Day stays beautiful but feels increasingly "off"; only night is
   haunted. The old dragon tree is the most frightening place on the island because so many people
   died protecting it.

   One mood state drives everything, recomputed from real saved records (never a separate meter):
   - LOOK831.n      night, 0 by day to 1 at full dark (from the existing sky clock).
   - LOOK831.k      colonization, 0 to 1 (see colonization831 below for every source).
   - LOOK831.dread  the existing horror director's phase (DIRECTOR69), 0 quiet to 1 incursion.
   - LOOK831.grim   1 when Settings > Look is "Grim always" (the v34 overcast look, kept as an option).

   Where it lands:
   1. post() in every world shader (build/2_patch.py, v83.1 section) reads uLk = (n, k, grim, dread):
      vivid warm days, saturation and a jaundiced cast drained by colonization, moonlit blue in the
      shadows at night souring to sick green, bright fire keeping its colour, filmic tone curve.
   2. skyState: a deeper blue day and stronger golden hour; a yellow grey haze over colonized days;
      a dark blue night with a readable moon floor that darkens and turns green as k rises.
   3. setFogU: fog closes in at night (nearer and thicker with colonization and dread). Town View,
      interiors and water keep their own fog.
   4. Sun direction for the generic entity shader (progE) and the island instanced pass (IB82),
      so stones, trees and props have a lit side and a shaded side instead of flat colour.
   5. Trees at night (IB82 pines and dragon trees): a slow twitch now and then, and trees seen out of
      the corner of the eye lean toward you, straightening as you turn to look. Scaled by n and k.
   6. The old dragon tree: one red cloth strip for each person who died protecting it (a fixed
      backstory count, LOOK831.PAST_DEAD (40, many across generations), plus every islander who dies in this campaign). At night
      the strips move when there is no wind and the tree leans and twitches harder than the rest.
   7. Screen pass (jsC0): a vignette that deepens at night, with colonization and with dread, plus a
      CSS vignette for Performance quality where the screen pass is off.
   Performance: a handful of shader instructions, one uniform per program, at most ~90 extra
   instances near the sacred tree. Nothing new is drawn far away. No protected module is touched. */
const LOOK831 = { n: 0, k: 0, kRaw: 0, dread: 0, grim: 0, force: null, parts: {}, t: 0, sun: [0, 1, 0, 0], camF: [0, 0, -1], PAST_DEAD: 40, tips: null, strips: 0 };
if (S.look831 === undefined) S.look831 = 'living';
function lookLiving831() { return S.look831 !== 'grim'; }
function lookSyncSetting831() { S.grim = !lookLiving831(); document.body.classList.toggle('grim', !!S.grim); document.body.classList.toggle('look831', lookLiving831()); }
lookSyncSetting831();

/* ---------- colonization from actual records ----------
   Each part is capped so no single act decides the island's whole mood. Campaign only; the sandbox
   uses the size of the European town alone. A test or review can pin the value with LOOK831.force. */
function colonization831() {
  const P831 = {};
  if (typeof campaignOn70 === 'function' && campaignOn70()) {
    const isl = islanders72(), L = (CAMP70.look831 ||= { peak: 0 });
    L.peak = Math.max(L.peak || 0, isl.length);
    /* islanders gone: dead, sold, taken, driven out (relative to the most there have been) */
    P831.lost = L.peak ? Math.min(.3, (1 - isl.length / L.peak) * .45) : 0;
    /* people held in bondage now, and everyone ever sold to the slaver */
    const soc = society72(); const held = soc ? Object.values(soc.enslaved || {}).filter(r => !r.redeemed && !r.sold72).length : 0;
    P831.bondage = Math.min(.25, held * .06 + (sold72()?.length || 0) * .07);
    /* harm done to islanders on record (the regard ledger's negative deeds) */
    const R = regard72(); const harm = R ? R.deeds.reduce((s, d) => s + (d.delta < 0 ? -d.delta : 0), 0) : 0;
    P831.harm = Math.min(.15, harm / 500);
    /* the forest and the old tree */
    const F = (typeof land80 === 'function' && land80()?.felled) || {};
    P831.forest = Math.min(.1, ((F.free || 0) + (F.leave || 0)) * .002 + (F.taken || 0) * .006 + (F.kesmun || 0) * .02) + (ISL81.cut ? .12 : 0);
    /* the colony's footprint: newcomers outnumbering islanders, and European buildings */
    const all = villagers(), settlers = all.filter(e => !e.v.native63).length, share = all.length ? settlers / all.length : 0;
    L.share0 ??= share; P831.colony = Math.min(.15, Math.max(0, share - L.share0) * .5);
    P831.built = Math.min(.1, lots.filter(l => l.state === 'done').length * .006);
  } else {
    P831.built = Math.min(.6, (typeof lots !== 'undefined' ? lots.filter(l => l.state === 'done').length : 0) * .015);
  }
  LOOK831.parts = P831;
  return Math.max(0, Math.min(1, Object.values(P831).reduce((a, b) => a + b, 0)));
}
/* islanders who have died in this campaign (named records in the churchyard register, buried or not) */
function islandDead831() {
  if (typeof CEM63 === 'undefined') return 0;
  const seen = new Set(); for (const q of CEM63.people) if (q.native) seen.add(q.n); for (const q of Object.values(CEM63.pending || {})) if (q.native) seen.add(q.n);
  return seen.size;
}
const DREAD831 = { quiet: 0, recovery: .1, unease: .35, warning: .7, incursion: 1 };
function lookTick831() {
  const now = performance.now(), dt = Math.min(.25, (now - (LOOK831.last || now)) / 1000); LOOK831.last = now;
  if (now - LOOK831.t > 2000) { LOOK831.t = now; try { LOOK831.kRaw = colonization831(); LOOK831.strips = LOOK831.PAST_DEAD + islandDead831(); } catch (e) { LOOK831.kRaw = LOOK831.kRaw || 0; } }
  const want = LOOK831.force != null ? LOOK831.force : LOOK831.kRaw;
  LOOK831.k = LOOK831.force != null ? want : LOOK831.k + (want - LOOK831.k) * Math.min(1, dt * .5);
  const day = skyDay(); let n = 1 - smooth(.05, .62, day); if (IN.on) n *= .55; LOOK831.n = n;
  const ph = typeof DIRECTOR69 !== 'undefined' ? DREAD831[DIRECTOR69.phase] || 0 : 0;
  LOOK831.dread += ((ph * n) - LOOK831.dread) * Math.min(1, dt * 1.5);
  LOOK831.grim = lookLiving831() ? 0 : 1; if (S.grim !== !lookLiving831()) lookSyncSetting831();
  /* sun by day, a weak cold moon by night */
  const sd = sunDir(), up = Math.max(0, Math.min(1, (Math.sin(phaseOf(tod) * 6.2832) + .05) * 3)), wet = typeof WX !== 'undefined' ? Math.max(WX.r || 0, (WX.fog || 0) * .7) : 0;
  if (up > .02) LOOK831.sun = [sd[0], sd[1], sd[2], up * (1 - wet * .6) * (LOOK831.grim ? .55 : 1)];
  else { const md = [-Math.cos(phaseOf(tod) * 6.2832), .55, -.3], l = Math.hypot(...md); LOOK831.sun = [md[0] / l, md[1] / l, md[2] / l, .32 * (1 - LOOK831.k * .5)]; }
  if (IN.on) LOOK831.sun[3] = 0;
  LOOK831.camF = [-mView[2], -mView[6], -mView[10]];
  lookVignette831(); lookUiTick831(); if ((LOOK831.nc = (LOOK831.nc || 0) + 1) % 30 === 0) nightCheck831();
}
/* ---------- sky ---------- */
{
  const old = skyState;
  skyState = function () {
    const k = old.apply(this, arguments);
    if (!lookLiving831() || IN.on) return k;
    const d = k.day, n = 1 - d, K = LOOK831.k, w = k.warm, D = LOOK831.dread;
    const lum = c => c[0] * .3 + c[1] * .59 + c[2] * .11, mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)], sat = (c, s) => { const l = lum(c); return [l + (c[0] - l) * s, l + (c[1] - l) * s, l + (c[2] - l) * s]; };
    /* day: deeper blue overhead, warm golden hour at the horizon */
    let top = sat(k.top, 1 + .22 * d), hor = k.hor;
    hor = [clamp(hor[0] + w * .2 * d, 0, 1), clamp(hor[1] + w * .06 * d, 0, 1), clamp(hor[2] - w * .1 * d, 0, 1)];
    top = [top[0] + w * .05, top[1] + w * .02, top[2] - w * .02];
    /* colonized days: a yellow grey haze, the blue drained out of the sky */
    const hz = K * d; hor = mix(hor, [.74 * lum(hor) / .8, .71 * lum(hor) / .8, .58 * lum(hor) / .8], hz * .5); top = mix(top, sat(top, .45), hz * .6);
    /* night: dark blue, souring to green with colonization, darker with dread */
    const nt = n * n; hor = mix(hor, [.06, .085, .15], nt * .7); hor = mix(hor, [.05, .08, .06], nt * K * .7); top = mix(top, [.014, .022, .06], nt * .6);
    hor = hor.map(c => c * (1 - nt * (.12 * K + .3 * D))); top = top.map(c => c * (1 - nt * (.3 * K + .3 * D)));
    let sc = mix(k.sc, [1, .72, .46], w * .45 * d); sc = mix(sc, [1, .93, .72], hz * .5); sc = mix(sc, [.5, .64, 1], nt * .6); sc = mix(sc, [.52, .74, .6], nt * K * .7);
    const lvl = d > .5 ? k.lvl : lerp(Math.max(k.lvl, .34 * (1 - .3 * K) * (1 - .3 * D)), k.lvl, d * 2);
    return Object.assign(k, { top, hor, sc, lvl });
  };
}
/* ---------- fog and per-program uniforms ---------- */
{
  const old = setFogU;
  setFogU = function (p, near, far, col) {
    if (lookLiving831() && near > 1 && !IN.on && !bmOn) {
      const n = LOOK831.n, K = LOOK831.k, D = LOOK831.dread;
      near *= 1 - .3 * K * (1 - n);
      if (n > .01) { const nf = lerp(46, 24, Math.min(1, K * .8 + D * .5)), nn = lerp(9, 3, Math.min(1, K * .7 + D * .6)); far = lerp(far, Math.min(far, nf), n); near = lerp(near, Math.min(near, nn), n); }
    }
    old(p, near, far, col);
    if (p.u.uLk) gl.uniform4f(p.u.uLk, LOOK831.n, LOOK831.k, LOOK831.grim, LOOK831.dread);
    /* only where uSun is a vec4: later shaders (crabs, the car, streets, the river cave) declare their own vec3 sun
       direction and set it themselves; a vec4 write there was a GL error every frame (fix, 16 Dec) */
    if (p.u.uSun) { if (p._sun4 === undefined) { p._sun4 = false; try { const n = gl.getProgramParameter(p.p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p.p, i); if (a && a.name === 'uSun') { p._sun4 = a.type === gl.FLOAT_VEC4; break; } } } catch (_) {} }
      if (p._sun4) { const s = LOOK831.sun; gl.uniform4f(p.u.uSun, s[0], s[1], s[2], s[3]); } }
    /* uLkF = camera forward (named so it never collides with progT's uCamF, the camera position used for water) */
    if (p.u.uLkF) { const f = LOOK831.camF; gl.uniform3f(p.u.uLkF, f[0], f[1], f[2]); }
  };
}
/* how strongly a batch of island trees misbehaves tonight (0 by day) */
function treeHaunt831(name) {
  if (!lookLiving831() || IN.on || bmOn) return 0;
  const n = LOOK831.n, K = LOOK831.k, D = LOOK831.dread; if (n < .05) return 0;
  if (name === 'dragold82') return n * Math.min(1, .55 + .45 * K + .3 * D);
  if (/^(pine82|drag82)/.test(name)) return n * Math.min(1, .15 + .85 * K + .4 * D);
  if (name === 'crown') return n * Math.min(1, .15 + .85 * K + .4 * D); /* older deciduous trees (js9p) */
  return 0;
}
/* ---------- the old tree's red strips ---------- */
/* Generations of strips (owner, 5 November: many died protecting the tree over the years, for different
   reasons, during the sickness the Castilians brought and in fighting them, and at other times). The past
   strips are aged by generation: the oldest are bleached to a gray pink, short and tattered, high in the
   crown; the sickness years are faded rust; the fighting years are a darker red. Every islander who dies in
   this campaign gets a vivid strip tied low, on the branches a person can reach. The strips do not show
   why each person died; that is told by people, not cloth. */
function stripLook831(i) {
  const P = LOOK831.PAST_DEAD, r = hash81(i * 17 + 3, 11, 831), r2 = hash81(i * 29 + 5, 13, 831);
  if (i >= P) return { r, r2, low: true, L: .85 + r2 * .3, w: .09 + r * .03, c: [.68, .045, .04] };
  const age = 1 - i / P; /* 1 = oldest */
  if (age > .66) return { r, r2, L: .22 + r2 * .3, w: .045 + r * .03, c: [.6 - r * .06, .44 - r * .04, .42 - r * .04] };
  if (age > .33) return { r, r2, L: .4 + r2 * .4, w: .06 + r * .03, c: [.47, .14 + r * .04, .1] };
  return { r, r2, L: .55 + r2 * .45, w: .07 + r * .04, c: [.5, .065, .05] };
}
function stripsDraw831() {
  if (ISL81.cut) return; const t = treeCanopies.find(t => t.sacred81); if (!t) return;
  if (!LOOK831.tips) ib82Mesh('dragold82'); if (!LOOK831.tips || !LOOK831.tips.length) return;
  const dx = t.x - camEx, dz = t.z - camEz; if (dx * dx + dz * dz > 70 * 70) return;
  const T = LOOK831.tips, sc = 1.45, N = Math.min(110, LOOK831.strips || LOOK831.PAST_DEAD);
  const low = LOOK831.tipsLow ||= T.slice().sort((a, b) => a[1] - b[1]).slice(0, Math.max(4, Math.ceil(T.length / 3)));
  const high = LOOK831.tipsHigh ||= T.slice().sort((a, b) => b[1] - a[1]).slice(0, Math.max(4, Math.ceil(T.length / 2)));
  const I0 = typeof DRAGON_TREE !== 'undefined' && DRAGON_TREE.inst, I = I0 && performance.now() - I0.at < 2000 && Math.abs(I0.x - t.x) < 1 && Math.abs(I0.z - t.z) < 1 ? I0 : null;
  for (let i = 0; i < N; i++) {
    const S = stripLook831(i), pool = S.low ? low : i < LOOK831.PAST_DEAD * .34 ? high : T, tip = pool[Math.floor(S.r * 997) % pool.length];
    /* hang a little inward and below the leaf rosette, along the branch */
    const fx = tip[0] * (.82 + S.r2 * .1), fy = tip[1] - .25 - S.r * .35, fz = tip[2] * (.82 + S.r * .1);
    /* 15 Dec 2026: on the tree as drawn (DRAGON_TREE.inst: its scale per axis and turn), not an assumed 1.45 */
    if (I) { const qx = fx * I.sx, qz = fz * I.sz, c = Math.cos(I.yaw), s = Math.sin(I.yaw);
      ib82Add('strip831', I.x + c * qx + s * qz, I.y + fy * I.sy - S.L, I.z - s * qx + c * qz, S.r * 6.28, S.w, S.L, .02, S.c[0], S.c[1], S.c[2], 1, 0); continue; }
    ib82Add('strip831', t.x + fx * sc, t.y + fy * sc - S.L, t.z + fz * sc, S.r * 6.28, S.w, S.L, .02, S.c[0], S.c[1], S.c[2], 1, 0);
  }
}
/* A cloth strip, tied at the top (y = 1) and ragged at the bottom (y = 0). Two sided; the pass disables culling. */
ib82Def('strip831', s => {
  const W = .5, seg = 4, col = t => [1 - t * .12, 1, 1];
  for (let i = 0; i < seg; i++) {
    const y0 = i / seg, y1 = (i + 1) / seg, tw0 = Math.sin(y0 * 2.2) * .18, tw1 = Math.sin(y1 * 2.2) * .18, w0 = W * (i ? 1 : .8), w1 = W;
    const a = [-w0 * Math.cos(tw0), y0, w0 * Math.sin(tw0)], b = [w0 * Math.cos(tw0), y0, -w0 * Math.sin(tw0)], c = [w1 * Math.cos(tw1), y1, -w1 * Math.sin(tw1)], d = [-w1 * Math.cos(tw1), y1, w1 * Math.sin(tw1)];
    const nz = [Math.sin(tw0), 0, Math.cos(tw0)];
    for (const v of [a, b, c, a, c, d]) s.v(v[0], v[1], v[2], nz[0], nz[1], nz[2], col(v[1]));
  }
}, { sway: 0, H: 1, yaw: true });
/* strips stir in the wind by day; at night they move when there is no wind at all */
function stripFlutter831(wind) { if (!lookLiving831()) return .25 * (wind || .4); const n = LOOK831.n; return lerp(.3 * (wind || .4), .7 + .5 * LOOK831.k + .4 * LOOK831.dread, n); }
/* ---------- the story in the light at night ----------
   Light only shows what is actually there.
   - An island home's firelight leaks under and around its door while its household is alive on the
     island and awake, shows a low ember glow when they are all asleep, and goes dark when the whole
     household is gone: a family taken, sold or dead leaves a dark house among lit ones. The Shuttered and Empty houses have no hearth.
   - Eye shine: real threats placed by the horror director (husks, wanderers, bursters, Pale Ones) catch
     the light when they face you from the dark. Nothing is shown that is not standing there. */
const box831 = (s, col) => { const f = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  for (const n of f) { const u = n[0] ? [0, 1, 0] : [1, 0, 0], w = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]];
    const c = (a, b) => [n[0] * .5 + u[0] * a * .5 + w[0] * b * .5, .5 + n[1] * .5 + u[1] * a * .5 + w[1] * b * .5, n[2] * .5 + u[2] * a * .5 + w[2] * b * .5];
    const q = [c(-1, -1), c(1, -1), c(1, 1), c(-1, 1)]; for (const i of [0, 1, 2, 0, 2, 3]) s.v(q[i][0], q[i][1], q[i][2], n[0], n[1], n[2], col); } };
ib82Def('glow831', s => box831(s, [1, 1, 1]), { sway: 0, H: 1 });
const HOMELIGHT831 = { t: 0, list: [] };
function homeLights831() {
  const now = performance.now(); if (now - HOMELIGHT831.t < 1500) return HOMELIGHT831.list; HOMELIGHT831.t = now;
  const out = []; const V = villagers();
  for (const h of VALE63.structures || []) {
    if (!h || !h.style81 || h.removed || /Shuttered|Empty/.test(h.name || '')) continue;
    /* the household that keeps this hearth (v81 order: Willa, Lina, Sela, Asha); anyone else standing inside also counts */
    const idx = VALE63.structures.indexOf(h), names = new Set((typeof HOMES81 !== 'undefined' && HOMES81[idx]) || []);
    const inside = V.filter(e => !e.dead && !e.v.captive && (names.has(e.v.name) || e.x >= h.x - .5 && e.x <= h.x + h.W + .5 && e.z >= h.z - .5 && e.z <= h.z + h.D + .5));
    const awake = inside.filter(e => !e.v.sleeping).length;
    const door = props.find(p => p.tid === 'door' && p.x >= h.x && p.x < h.x + h.W && p.z >= h.z && p.z < h.z + h.D);
    out.push({ h, door, lit: awake ? 1 : inside.length ? .28 : 0 });
  }
  return HOMELIGHT831.list = out;
}
function storyLightsDraw831() {
  if (!lookLiving831() || IN.on) return; const n = LOOK831.n; if (n < .25) return;
  const flick = t => .82 + .1 * Math.sin(t * 7.3) + .08 * Math.sin(t * 13.1 + 1.7), T = performance.now() / 1000;
  for (const L of homeLights831()) {
    if (!L.lit) continue; const h = L.h, cx = h.x + h.W / 2, cz = h.z + h.D / 2; if ((cx - camEx) ** 2 + (cz - camEz) ** 2 > 90 * 90) continue;
    const k = L.lit * n * flick(T + h.x) * 1.35, warm = [1 * k, .5 * k, .2 * k];
    if (L.door) { const d = L.door, rot = (d.rot || 0) * Math.PI / 2, ux = Math.cos(rot), uz = -Math.sin(rot), x = d.cx ?? d.x + .5, z = d.cz ?? d.z + .5, y = d.y;
      /* light leaking under the door and down its edges */
      ib82Add('glow831', x, y + .02, z, rot, .82, .05, .14, ...warm, 0, 3);
      ib82Add('glow831', x + ux * .44, y + .05, z + uz * .44, rot, .04, 1.78, .12, ...warm.map(c => c * .8), 0, 3);
      ib82Add('glow831', x - ux * .44, y + .05, z - uz * .44, rot, .04, 1.78, .12, ...warm.map(c => c * .8), 0, 3); }
  }
  /* eye shine */
  if (n > .45) for (const e of ents) {
    if (e.dead || !FOE_TYPES69.has(e.type)) continue; const dx = e.x - camEx, dz = e.z - camEz, d2 = dx * dx + dz * dz; if (d2 < 36 || d2 > 48 * 48) continue;
    const d = Math.sqrt(d2), fx = -Math.sin(e.yaw || 0), fz = -Math.cos(e.yaw || 0); if (-(fx * dx + fz * dz) / d < .35) continue;
    const blink = Math.sin(T * .9 + e.x) > -.94 ? 1 : 0; if (!blink) continue;
    const hy = e.y + ((e.def && e.def.h) || 1.75) * .93, sx = -fz * .055, sz = fx * .055, a = Math.min(1, (d - 6) / 6) * n, c = [.55 * a, 1 * a, .5 * a];
    ib82Add('glow831', e.x + fx * .1 + sx, hy, e.z + fz * .1 + sz, 0, .035, .022, .035, ...c, 0, 2.2);
    ib82Add('glow831', e.x + fx * .1 - sx, hy, e.z + fz * .1 - sz, 0, .035, .022, .035, ...c, 0, 2.2);
  }
}
/* ---------- smoke and light pools at island homes (v83.2) ----------
   Smoke rises from the smoke hole of every home whose household is alive on the island: a steady column
   while they are awake, thin wisps while they sleep, nothing once they are gone (same rule as the door
   light). At night a soft warm pool of firelight lies on the ground in front of a lit door. Drawn in the
   ambient instanced pass (js9p), which blends; the chimney smoke for colony houses (jsC1) is separate. */
const SMK831 = { p: [], t: 0 };
function islandHearthFx831() {
  if (IN.on || bmOn) { SMK831.p.length = 0; return; } const smoke = !S.reduce; if (!smoke) SMK831.p.length = 0; /* smoke follows Reduce motion, like the colony chimneys */
  const now = performance.now() / 1000, dt = Math.min(.25, now - (SMK831.t || now)); SMK831.t = now; const wind = windNow(), n = LOOK831.n, T = now;
  for (const L of homeLights831()) {
    if (!L.lit) continue; const h = L.h, cx = h.x + h.W / 2, cz = h.z + h.D / 2; if (Math.abs(cx - camEx) > 70 || Math.abs(cz - camEz) > 70) continue;
    L.acc = (L.acc || 0) + (smoke ? dt * (L.lit >= 1 ? 2.6 : .7) : 0);
    while (L.acc >= 1) { L.acc--; L.top ??= h.y + 5.05; /* top of the earth dome (jsFT islMesh81: grass cap at g + 4.32 + .72) */ SMK831.p.push({ x: cx + (Math.random() - .5) * .5, y: L.top, z: cz + (Math.random() - .5) * .5, a: 0, s: .4 + Math.random() * .2 }); }
    if (n > .3 && L.door && lookLiving831()) { const d = L.door, rot = (d.rot || 0) * Math.PI / 2, fx = Math.sin(rot), fz = Math.cos(rot), x = (d.cx ?? d.x + .5) + fx * 1.1, z = (d.cz ?? d.z + .5) + fz * 1.1;
      const k = L.lit * Math.min(1, (n - .3) * 2) * (.85 + .15 * Math.sin(T * 7.3 + h.x)), gy = Math.max(surfY(x, z) ?? -1, groundY(Math.floor(x), Math.floor(z)) + 1); /* v83.4: the threshold is not natural ground, so surfY is null there */
      ibAdd('ell81', x, gy + .03, z, rot, 1.7, .01, 1.3, 1, .6, .28, .5 * k, 1, 0, 0);
      ibAdd('ell81', x - fx * .35, gy + .035, z - fz * .35, rot, .9, .01, .7, 1, .7, .36, .62 * k, 1, 0, 0); }
  }
  if (SMK831.p.length > 160) SMK831.p.splice(0, SMK831.p.length - 160);
  const K = LOOK831.k;
  for (let i = SMK831.p.length - 1; i >= 0; i--) { const p = SMK831.p[i]; p.a += dt; p.y += dt * (.7 + .2 * p.a); p.x += dt * (wind * .9 + .12); p.z += dt * wind * .3; p.s += dt * .3; if (p.a > 6) { SMK831.p.splice(i, 1); continue; }
    const al = .42 * (1 - p.a / 6) * Math.min(1, p.a * 3), g = .44 + p.a * .03 - K * .06; ibAdd('cube', p.x, p.y, p.z, p.a * .6, p.s, p.s * .8, p.s, g, g * .99, g * .97, al, 0, 1, 0); }
}
/* ---------- first-night brightness note (v83.2) ----------
   The first time full night falls in a campaign, a one-time note (non-blocking, so nothing pauses) says how
   the night should look and where to change brightness. Never during a conversation, Town View, an
   interior or an active threat. */
function nightCheck831() {
  if (S.nightCheck831 || !running || inMenu || paused || IN.on || bmOn || !lookLiving831() || !campaignOn70()) return;
  if (LOOK831.n < .92 || (typeof DIRECTOR69 !== 'undefined' && /warning|incursion/.test(DIRECTOR69.phase))) return;
  if (document.querySelector('#scene69:not(.hidden)')) return;
  S.nightCheck831 = true; saveSettings();
  toast('night831', 'Night has fallen. You should just make out the trees, homes and path while the dark still looks black. If you cannot, raise Brightness in Settings.', 11000);
}
/* ---------- vignette for Performance quality (no screen pass) ---------- */
function lookVignette831() {
  const v = document.getElementById('vign'); if (!v) return;
  const on = lookLiving831() && running && !(typeof POST !== 'undefined' && POST.active);
  if (!on) { v.style.opacity = ''; return; }
  v.style.opacity = String(Math.min(1, .25 + LOOK831.n * .5 + LOOK831.k * .15 + LOOK831.dread * .3));
}
{ const st = document.createElement('style'); st.textContent = 'body.look831 #vign{display:block;background:radial-gradient(ellipse 95% 85% at 50% 50%,transparent 55%,rgba(8,8,12,.42) 86%,rgba(3,3,6,.7) 100%);transition:opacity .6s}'; document.head.appendChild(st); }
/* ---------- conversation and notebook styling (owner concept sheets, 5 November) ----------
   Gold on dark glass by day, ember red at night. Type uses Iowan Old Style / Palatino, which ship with
   iOS, so it works offline with no font download. Layout, choices, buttons and controller glyphs are
   unchanged: this only restyles the existing cinematic host (jsFN) and notebook panels (panel70). */
function lookUiTick831() { const on = lookLiving831() && LOOK831.n > .55; if (on !== LOOK831.uiNight) { LOOK831.uiNight = on; document.body.classList.toggle('night831', on); } }
{ const st = document.createElement('style'); st.textContent = `
:root{--ac831:#e2b866;--ac831d:#e2b86655;--ac831g:#f4d99866;--ink831:#f4ede0;--glass831:linear-gradient(180deg,#1d160ee6,#120d08e0);--serif831:'Iowan Old Style','Palatino Linotype',Palatino,'Book Antiqua',Georgia,serif}
body.night831{--ac831:#d8563a;--ac831d:#d8563a66;--ac831g:#ff6a4455;--glass831:linear-gradient(180deg,#170c0ae6,#0c0706e3)}
#scene69.lis78{text-shadow:0 1px 3px #000,0 0 12px #000d}
#scene69.lis78 .who78{display:flex;align-items:center;gap:10px;font:600 12px/1.2 var(--serif831);letter-spacing:.24em;color:var(--ac831)}
#scene69.lis78 .who78:before,#scene69.lis78 .who78:after{content:'';width:clamp(26px,7vw,70px);height:1px;background:linear-gradient(90deg,transparent,var(--ac831))}
#scene69.lis78 .who78:after{transform:scaleX(-1)}
#scene69.lis78 .said78{font:italic 400 14px/1.3 var(--serif831);color:#efe6d2b8}
#scene69.lis78 .sceneLine69{font:400 clamp(17px,2.6vw,23px)/1.32 var(--serif831);color:var(--ink831)}
#scene69.lis78 .sceneChoices69 button{padding:5px 14px 5px 6px!important;background:var(--glass831)!important;border:1px solid var(--ac831d)!important;border-radius:22px!important;box-shadow:0 2px 10px #0009,inset 0 1px 0 #ffffff0d!important;font:400 15px/1.25 var(--serif831)!important;text-shadow:none;transition:border-color .2s,box-shadow .2s}
#scene69.lis78 [data-pos=left]{padding:5px 6px 5px 14px!important}
#scene69.lis78 .g78{min-width:24px;width:auto;height:24px;padding:0 5px;border-radius:12px;border:1.5px solid #f1ebdfc8;background:#0008;font:600 12px/1 var(--serif831)}
#scene69.lis78 .sub78{bottom:calc(7vh + 146px)}
#scene69.lis78 .sceneChoices69{height:96px}
#scene69.lis78 [data-pos=top]{top:-4px}
#scene69.lis78 [data-pos=bottom]{bottom:-6px}
#scene69.lis78 [data-pos=left]{right:calc(50% + 30px)}#scene69.lis78 [data-pos=right]{left:calc(50% + 30px)}
#scene69.lis78 #sceneExit69 .g78{margin-right:6px}
#scene69.lis78 button.hi78,#scene69.lis78 button.padfocus{border-color:var(--ac831)!important;box-shadow:0 0 0 1px var(--ac831d),0 0 18px var(--ac831g),0 2px 10px #0009!important}
#scene69.lis78 button.hi78 .t78,#scene69.lis78 button.padfocus .t78,#scene69.lis78 button:hover .t78{color:var(--ink831)}
#scene69.lis78 button.hi78 .g78,#scene69.lis78 button.padfocus .g78{background:var(--ac831);border-color:var(--ac831);color:#140d08}
#scene69.lis78 .ring78{width:40px;height:40px;margin:-20px 0 0 -20px;border:1.5px solid var(--ac831);background:radial-gradient(circle,#0000 38%,var(--ac831d) 40%,#0000 43%),conic-gradient(from 0deg,var(--ac831) 0 2deg,#0000 2deg 45deg,var(--ac831) 45deg 47deg,#0000 47deg 90deg,var(--ac831) 90deg 92deg,#0000 92deg 135deg,var(--ac831) 135deg 137deg,#0000 137deg 180deg,var(--ac831) 180deg 182deg,#0000 182deg 225deg,var(--ac831) 225deg 227deg,#0000 227deg 270deg,var(--ac831) 270deg 272deg,#0000 272deg 315deg,var(--ac831) 315deg 317deg,#0000 317deg),radial-gradient(circle,#201509 0,#0d0905 70%);box-shadow:0 0 0 4px #0007,0 0 0 5px var(--ac831d),0 0 14px var(--ac831g)}
#scene69.lis78 .sceneChoices69:after{content:'';position:absolute;left:50%;bottom:-38px;width:min(420px,60vw);height:1px;transform:translateX(-50%);background:linear-gradient(90deg,transparent,var(--ac831),transparent)}
#scene69.lis78 #sceneExit69{border:1px solid #f1ebdf66!important;border-radius:16px;padding:4px 12px!important;font:400 13px/1 var(--serif831)!important;background:#0007!important}
#mark78{font:italic 400 15px/1.3 var(--serif831);color:var(--ac831)}
body .chapter70{position:relative;background:var(--glass831)!important;border:1px solid var(--ac831d)!important;border-radius:10px!important;box-shadow:0 0 0 4px #0006,0 0 0 5px #00000040,0 18px 50px #000b,inset 0 0 0 1px #ffffff08!important;font-family:var(--serif831)}
body .chapter70:before,body .chapter70:after{content:'';position:absolute;width:28px;height:28px;border:2px solid var(--ac831);pointer-events:none;opacity:.85}
body .chapter70:before{top:5px;left:5px;border-right:0;border-bottom:0;border-top-left-radius:6px}
body .chapter70:after{right:5px;bottom:5px;border-left:0;border-top:0;border-bottom-right-radius:6px}
body .chapter70 h2{font:500 clamp(19px,2.6vw,25px)/1.25 var(--serif831);color:#f4ede0;display:flex;align-items:center;gap:10px}
body .chapter70 h2:before{content:'';flex:0 0 auto;width:10px;height:10px;transform:rotate(45deg);border:1.5px solid var(--ac831);box-shadow:inset 0 0 0 2px #0008,inset 0 0 0 5px var(--ac831)}
body .chapter70 p{font-family:var(--serif831);color:#e9e0cf}
body .chapter70 .note{background:#00000040!important;border:1px solid var(--ac831d)!important;border-left:3px solid var(--ac831)!important;border-radius:8px!important}
body .chapter70 .note b{font-family:var(--serif831);color:#f4ede0}
body .chapter70 .btn{position:relative;font-family:var(--serif831)!important;background:#00000052!important;border:1px solid var(--ac831d)!important;border-radius:8px!important;padding-right:30px!important}
body .chapter70 .btn:after{content:'\\203A';position:absolute;right:12px;top:50%;transform:translateY(-50%);font-size:22px;color:var(--ac831)}
body .chapter70 .btn.padfocus,body .chapter70 .btn:hover,body .chapter70 .btn:focus-visible{border-color:var(--ac831)!important;box-shadow:0 0 14px var(--ac831g)!important}
body .chapter70 .how70 b{color:var(--ac831)}
`; document.head.appendChild(st); }
/* terrain earth for cut steps (shader seam in 2_patch, v83.1 geometry): tell the terrain shader where the two tiles live */
{ gl.useProgram(progT.p); const d = tileRect('dirt'), g = tileRect('grass_side'), lD = gl.getUniformLocation(progT.p, 'uDT'), lG = gl.getUniformLocation(progT.p, 'uGS');
  if (lD && lG) { gl.uniform4f(lD, d[0], d[1], d[2] - d[0], d[3] - d[1]); gl.uniform4f(lG, g[0], g[1], g[2] - g[0], g[3] - g[1]); } }
/* ---------- conversation soft focus (v83.3) ----------
   During cinematic conversations the screen pass keeps the speaker sharp and lets everything more than a
   few metres behind them fall away into blur, the way a long lens does, so the low-detail world recedes
   and the face carries the scene. Focus is the real distance from the camera to the speaker's head.
   Samples nearer than the speaker never bleed into the blur. Balanced and High only (the screen pass). */
const DOF831 = { a: 0, f: 2, t: 0 };
function dofState831(lvl) {
  const now = performance.now(), dt = Math.min(.1, (now - (DOF831.t || now)) / 1000); DOF831.t = now;
  const q = typeof CINE69 !== 'undefined' && CINE69.scene, act = q && q.actor;
  const on = !!(act && !IN.on && !bmOn && !CAS.on && typeof lisScene78 === 'function' && lisScene78());
  DOF831.a += ((on ? (lvl >= 2 ? 1 : .75) : 0) - DOF831.a) * Math.min(1, dt * 4);
  if (on) DOF831.f = Math.hypot(act.x - camEx, (act.y + 1.55) - camEy, act.z - camEz);
  return DOF831.a > .01 ? [DOF831.f, 3.2, DOF831.a] : null;
}
/* ---------- island shadows (v83.3) ----------
   The sun shadow map (jsB4) was stamped only from trees (small round crowns), colony lots and tall props,
   and only the ground read it. Now:
   - Casters: island homes (earth dome and cap), large rocks and shrubs from the island scatter, the wide
     umbrella crowns of dragon trees and the old tree's real crown (about 6.5 m across at 10 to 17 m).
   - Receivers: the ground as before, plus rocks, plants and props in the island pass (trees cast but do not
     receive, or they would darken inside their own shadow), and people: each person is shaded by the map
     under their feet through post() (uShd), so walking under a tree puts you in its shade. People are drawn
     by protected modules; nothing in them changes, the shade arrives through the shared grade.
   Same strength curve as the ground (shBind). Off with Settings > Sun shadows or Performance detail. */
function shadowK831() {
  if (S.shadows === false || IN.on || !SHD.tex || SHD.night || (typeof PQ !== 'undefined' && !PQ.sh)) return 0;
  const sd = sunDir(); return Math.min(1, Math.max(0, (sd[1] - .08) * 4)) * (lookLiving831() ? .68 : .46); /* matches shBind */
}
function shExtra831(B, N, sd, near) {
  for (const h of VALE63.structures || []) {
    if (!h || !h.style81 || h.removed) continue; const cx = h.x + MID81 + .5, cz = h.z + MID81 + .5; if (!near(cx, cz)) continue;
    if (h.broken81 === 2) { shCast(B, N, cx, cz, WALLR81, WALLR81, 0, 2.4, sd, 150); continue; }
    shCast(B, N, cx, cz, BERMR81 - .4, BERMR81 - .4, 0, 3.6, sd, 175); shCast(B, N, cx, cz, WALLR81 - .6, WALLR81 - .6, 3.6, 5, sd, 165);
  }
  for (const it of SC82.items) {
    if (!it.ok || !near(it.x, it.z)) continue;
    if (it.k === 'rock' && it.s > .7) shCast(B, N, it.x, it.z, it.s * .55, it.s * .5, 0, it.sy * .8, sd, 115);
    else if ((it.k === 'shrub' || it.k === 'broom') && it.s > 1.05) shCast(B, N, it.x, it.z, it.s * .42, it.s * .42, 0, it.s * .8, sd, 85);
  }
}
/* shade under one point, from the unblurred map (3 by 3 average so it eases at shadow edges) */
function shadeAt831(x, z) {
  const K = shadowK831(); if (!K || !SHD.buf) return 0; const R = SHD.R, N = SX * R, cx = Math.floor(x * R), cz = Math.floor(z * R); let s = 0, n = 0;
  for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) { const X = cx + dx, Z = cz + dz; if (X < 0 || Z < 0 || X >= N || Z >= N) continue; s += SHD.buf[X + Z * N]; n++; }
  return n ? s / n / 255 * K * .8 : 0;
}
{ const old = bodyLightU; bodyLightU = function (pr, x, z, L) { const r = old.apply(this, arguments); if (pr.u.uShd) { const inside = L && (L.vp === mIn || L.vp === mCAS); gl.uniform1f(pr.u.uShd, inside || IN.on ? 0 : shadeAt831(x, z)); } return r; }; }
/* ---------- nearest chunks rebuild first (v83.3) ----------
   The chunk rebuild queue worked in arbitrary order. After a load, the island homes' hidden berm and
   roof earth stayed drawn as plain square blocks around the round homes until their chunks happened to be
   rebuilt, which on a slow device could take a long time. The queue now always rebuilds the chunk nearest
   the camera (or the Town View focus) first; the per-frame budget (buildBudget) is unchanged. */
{ const old = processDirty; processDirty = function (budget) {
  if (dirtyChunks.size <= 1) return old.apply(this, arguments);
  const fx = (bmOn ? bm.fx : camEx) / CH, fz = (bmOn ? bm.fz : camEz) / CH; let n = 0;
  while (n < budget && dirtyChunks.size) { let best = -1, bd = 1e18; for (const i of dirtyChunks) { const c = chunks[i]; if (!c) { dirtyChunks.delete(i); continue; } const dx = c.cx + .5 - fx, dz = c.cz + .5 - fz, d = dx * dx + dz * dz; if (d < bd) { bd = d; best = i; } }
    if (best < 0) break; buildChunkNow(chunks[best]); dirtyChunks.delete(best); n++; }
  return n; }; }
/* ---------- hooks ---------- */
{  render=HH.host("render",render,"render#52");
HH.on("render:before",function(){ try { lookTick831(); } catch (e) { logErr?.(e && e.message, 'look831'); } },{id:"render@v101:18577",owner:"lead",order:-18577,stage:"render#52",direct:null}); }
{ const old = scatterDraw82; scatterDraw82 = function () { const r = old.apply(this, arguments); try { stripsDraw831(); storyLightsDraw831(); } catch (e) { logErr?.(e && e.message, 'strips831'); } return r; }; }
{  HH.on("drawAmbient:before",function(){ try { islandHearthFx831(); } catch (e) { logErr?.(e && e.message, 'hearthfx831'); } },{id:"drawAmbient@v101:18579",owner:"lead",order:-18579,stage:"drawAmbient#8",direct:null}); }
{ const old = applySettings; applySettings = function () { const r = old.apply(this, arguments); lookSyncSetting831(); return r; }; }
/* test and review hook: what the mood is and why */
function lookReport831() { return { setting: S.look831, n: +LOOK831.n.toFixed(3), k: +LOOK831.k.toFixed(3), kRaw: +LOOK831.kRaw.toFixed(3), dread: +LOOK831.dread.toFixed(3), parts: LOOK831.parts, strips: LOOK831.strips, tips: LOOK831.tips ? LOOK831.tips.length : 0, sun: LOOK831.sun.map(v => +v.toFixed(3)) }; }

/* ---------- fixes found during the v83.1 pass (not lighting) ----------
   First Light opened with two sandbox toasts that contradict the campaign: "You rowed across from the
   mainland to escape the king. Open your supply crate..." and "Valle de la Ceniza was their village before the
   sickness. Gather wood and stone to make it yours." (or, on Continue, "The old homes remember the people
   who lived here"). In First Light fifteen people still live in Valle de la Ceniza and you arrived on a Castilian
   ship with a stolen charter. The sandbox keeps both toasts. */
/* Also at First Light landfall the city builder announced "Milestone: Village! New buildings are available"
   and "1 of your services moved into proper buildings" before the player had built anything: the islanders'
   own homes and fire counted as the player's town. The level and its unlocks still happen; only those two
   messages wait until the player has finished a building of their own. */
const camp831 = () => campaignOn70() || campaignIntent70;
{ const old = toast; toast = function (key) {
  if ((key === 'hello' || key === 'vale63') && camp831()) return;
  if ((key === 'lvl' || key === 'hall') && camp831() && !lots.some(l => l.state === 'done')) return;
  return old.apply(this, arguments); }; }
/* review hook: terrain heights and natural flags around a point (look reviews and tests only) */
function terrainProbe831(x0, z0, w, h) { const rows = []; for (let z = z0; z < z0 + h; z++) { let r = ''; for (let x = x0; x < x0 + w; x++) { const i = x + z * SX, t = terrainHeights[i], b = world[IDX(x, t, z)]; r += (natCol(x, z) ? '' : '*') + t + (lotAt[i] > 0 ? 'L' : '') + ' '; } rows.push(z + ': ' + r); } return rows; }
function blocksAbove831(x0, z0, w, h) { const out = {}; for (let z = z0; z < z0 + h; z++) for (let x = x0; x < x0 + w; x++) { const t = terrainHeights[x + z * SX]; for (let y = t + 1; y < t + 12; y++) { const b = get(x, y, z); if (b) { const k = b + (VALE_ART63.cells.has(IDX(x, y, z)) ? 'h' : ''); (out[k] ||= []).push([x, y, z]); } } } return out; }
function islHideReport831() { let want = 0, have = 0; for (const h of VALE63.structures || []) { if (!h?.style81 || h.removed) continue; for (const i of islHideCells81(h)) { want++; if (skinCells && skinCells.has(i)) have++; } } return { want, have, skins: skinCells ? skinCells.size : -1, dirty: dirtyChunks.size }; }
function rayProbe831(dyaw, pitch) { const yaw = P.yaw + dyaw, cp = Math.cos(pitch), d = [-Math.sin(yaw) * cp, Math.sin(pitch), -Math.cos(yaw) * cp]; const r = raycast(camEx, camEy, camEz, d[0], d[1], d[2], 80); if (!r) return null; const i = IDX(r.x, r.y, r.z); return { x: r.x, y: r.y, z: r.z, b: r.b, name: Object.keys(BID).find(k => BID[k] === get(r.x, r.y, r.z)), skin: !!(skinCells && skinCells.has(i)), th: terrainHeights[r.x + r.z * SX], nat: natCol(r.x, r.z), t: +r.t.toFixed(1), house: !!r.house }; }


const LIFE834={st:new Map(),feel:new Map(),SIGN:1};const POSE834={rest:{la:.04,lf:.26,ra:.02,rf:.2,lz:.08,rz:-.08},clasp:{la:.12,lf:.8,ra:.12,rf:.8,lz:.5,rz:-.5}};/* v105 claudeB: clasped hands meet in front even on wide hips (the old clasp left forearms floating apart) */const MOODPOSE834={anger:[['rest',1]],hurt:[['clasp',2],['rest',1]],fear:[['clasp',2],['rest',1]],grief:[['clasp',3],['rest',1]],ill:[['rest',2],['clasp',1]],friend:[['rest',1]],work:[['rest',1]],ordinary:[['rest',5],['clasp',1]]};const POST834={anger:{tf:-.04,hd:.05,away:0,roll:0},hurt:{tf:.1,hd:.24,away:.22,roll:.05},fear:{tf:.08,hd:.1,away:.12,roll:0},grief:{tf:.14,hd:.3,away:.15,roll:.06},ill:{tf:.1,hd:.15,away:.05,roll:.03},friend:{tf:0,hd:0,away:0,roll:.06},work:{tf:.03,hd:.05,away:0,roll:0},ordinary:{tf:0,hd:.02,away:0,roll:.02}};function rnd834(u,k){return hash81(u*13+7,k,834);}
function lifeTag834(e){if(!e||!e.v)return'ordinary';const now=performance.now(),c=LIFE834.feel.get(e);if(c&&now-c.t<1200)return c.tag;let tag='ordinary';try{if(typeof dialogueFacts83==='function'&&CINE69.scene?.actor===e){const f=dialogueFacts83(e);tag=f.lastCruel?(hasT(e,'hotheaded')||hasT(e,'grumpy')?'anger':'hurt'):f.tag;}
else{const f=feel(e);tag=f.fear>=55?'fear':f.anger>=15?'anger':f.hurt>=25?'hurt':e.v.grief&&dayCount-e.v.grief<4?'grief':e.v.sick>0?'ill':(typeof friendOf==='function'&&friendOf(e)>=10)?'friend':'ordinary';}}catch(_){}
if(!POST834[tag])tag='ordinary';LIFE834.feel.set(e,{t:now,tag});if(LIFE834.feel.size>300)LIFE834.feel.delete(LIFE834.feel.keys().next().value);return tag;}
const ease834=x=>x<=0?0:x>=1?1:x*x*(3-2*x);function wob834(t,u,k,f){const a=rnd834(u,k)*6.28,b=rnd834(u,k+1)*6.28,c=rnd834(u,k+2)*6.28;return(Math.sin(t*f+a)*.5+Math.sin(t*f*1.618+b)*.3+Math.sin(t*f*2.71+c)*.2);}
function pickPose834(tag,u,n){const L=MOODPOSE834[tag]||MOODPOSE834.ordinary;let tot=0;for(const x of L)tot+=x[1];let r=rnd834(u,100+n)*tot;for(const x of L){r-=x[1];if(r<=0)return x[0];}return L[0][0];}
function bodyLife834(A,dn,o,t){/* Shared timers must not inherit the outdoor per-UID clock offset. */t=performance.now()/1000;const u=(+dn.uid||7)%100003,id=Math.max(0,1-(A.m||0)*2.5);if(id<=.01)return;const tag=o.face?.life834||'ordinary',listen=!!o.face?.listen834,red=S.reduce?.5:1;let st=LIFE834.st.get(u);if(!st){st={pose:'rest',from:null,t0:0,dur:1,next:t+2+rnd834(u,1)*6,n:0,tag,shift:0,shiftT:t+3,shiftTo:0,nodT:t+3};LIFE834.st.set(u,st);if(LIFE834.st.size>400)LIFE834.st.delete(LIFE834.st.keys().next().value);}
if(t>st.next||tag!==st.tag){const cur=st.from?mixPose834(st.from,POSE834[st.pose],ease834((t-st.t0)/st.dur)):POSE834[st.pose];st.from=cur;st.pose=pickPose834(tag,u,++st.n);st.t0=t;st.dur=.9+rnd834(u,st.n)*.7;st.tag=tag;const quick=tag==='anger'||tag==='fear';st.next=t+(quick?5:8)+rnd834(u,st.n+50)*(quick?6:12);}
const P=st.from?mixPose834(st.from,POSE834[st.pose],ease834((t-st.t0)/st.dur)):POSE834[st.pose];const talking=!!o.talk;const g=id*red,w=(k,base)=>A[k]+(base-A[k])*id;A.la=w('la',P.la);A.lf=w('lf',P.lf);A.lz=w('lz',P.lz);A.ra=w('ra',P.ra);A.rf=w('rf',P.rf);A.rz=w('rz',P.rz);const Q=POST834[tag]||POST834.ordinary,sp=-LIFE834.SIGN;A.T1[0]+=sp*Q.tf*id;A.H1[0]+=sp*Q.hd*id;A.H1[1]+=Q.away*(rnd834(u,3)<.5?-1:1)*id;A.H1[2]+=Q.roll*(rnd834(u,4)<.5?-1:1)*id;const br=tag==='fear'?3.4:tag==='anger'?2.6:tag==='grief'?1.1:1.6,bA=tag==='grief'?.03:.02;A.T1[0]+=sp*Math.sin(t*br+u)*bA*g;A.lz+=Math.sin(t*br+u)*.012*g;A.rz-=Math.sin(t*br+u)*.012*g;if(t>st.shiftT){st.shiftFrom=st.shift;st.shiftTo=(rnd834(u,200+st.n)-.5)*.09;st.shiftT0=t;st.shiftT=t+4+rnd834(u,210+st.n)*7;}
if(st.shiftT0!==undefined)st.shift=st.shiftFrom+(st.shiftTo-st.shiftFrom)*ease834((t-st.shiftT0)/1.2);A.P0[3]+=st.shift*g;A.T1[2]-=st.shift*.6*g;A.H1[2]+=st.shift*.3*g;A.H1[0]+=wob834(t,u,10,.37)*.035*g;A.H1[1]+=wob834(t,u,20,.23)*.07*g;A.T1[1]+=wob834(t,u,30,.19)*.025*g;A.la+=wob834(t,u,40,.3)*.03*g;A.ra+=wob834(t,u,50,.27)*.03*g;A.lf+=wob834(t,u,60,.41)*.04*g;A.rf+=wob834(t,u,70,.43)*.04*g;if(tag==='fear')A.H1[1]+=Math.sin(t*1.3+u)*Math.max(0,Math.sin(t*.7+u))*.25*g;if(talking){const big=tag==='anger'?1.4:tag==='hurt'||tag==='grief'?.45:tag==='fear'?.6:1;const beat=Math.pow(Math.max(0,Math.sin(t*3.9+u)),3),beat2=Math.pow(Math.max(0,Math.sin(t*2.7+u*1.7+1)),3);A.ra=A.ra+(.2+beat*.3*big-A.ra)*id;A.rf=A.rf+(.55+beat*.4*big-A.rf)*id;A.rz=A.rz+(-.12-beat*.08*big-A.rz)*id;if(st.pose!=='clasp'){A.la+=beat2*.18*big*id;A.lf+=beat2*.3*big*id;}
A.H1[0]+=sp*-beat*.06*big*id;A.T1[0]+=sp*-.03*big*id;}else if(listen){if(t>st.nodT){st.nodT0=t;st.nodT=t+2.6+rnd834(u,300+Math.floor(t))*4;}
if(st.nodT0!==undefined){const q=(t-st.nodT0)/.9;if(q<1)A.H1[0]+=sp*-Math.sin(q*Math.PI*2)*.09*(tag==='anger'?.3:1)*id;}
A.H1[2]+=(tag==='anger'?0:.07)*id;A.T1[0]+=sp*-.03*id;}}
function mixPose834(a,b,k){const o={};for(const key in b)o[key]=a[key]+(b[key]-a[key])*k;return o;}
{const old=faceOf;faceOf=function(e,o){const f=old.apply(this,arguments);if(!f||f.dead||f.lid>=1||!e?.v)return f;const fighting=o&&o.fight;const tag=lifeTag834(e),listen=CINE69.scene?.actor===e;f.life834=tag;f.listen834=listen&&!(e._talkT>performance.now());if(!fighting&&!e.flee){const E={anger:{browIn:-.8,smile:-.4,lid:.12},hurt:{browIn:.65,smile:-.35,lid:.2},fear:{wide:.6,brow:.5,browIn:.45},grief:{browIn:.9,smile:-.5,lid:.32},ill:{lid:.35,smile:-.15,browIn:.2},friend:{smile:.3,brow:.1}}[tag];if(E)for(const k in E){if(k==='browIn')f.browIn=E[k]<0?Math.min(f.browIn||0,E[k]):Math.max(f.browIn||0,E[k]);else if(k==='smile')f.smile=E[k]<0?Math.min(f.smile??0,E[k]):Math.max(f.smile??0,E[k]);else f[k]=Math.max(f[k]||0,E[k]);}}
if(f.lx!==undefined){const now=performance.now()/1000,g=e._gz834||={look:true,until:now+1+Math.random()*2,ax:0,ay:0};if(now>g.until){g.look=!g.look;const r=Math.random();if(listen){const hold=tag==='anger'?[4,7]:tag==='hurt'||tag==='grief'||hasT(e,'shy')?[1,2]:[2.4,4.8],away=tag==='anger'?[.3,.6]:tag==='hurt'||tag==='grief'?[1.2,2.6]:[.5,1.3];const R=g.look?hold:away;g.until=now+R[0]+r*(R[1]-R[0]);}
else g.until=now+(g.look?1.2+r*1.8:2.5+r*5);g.ax=(Math.random()<.5?-1:1)*(.5+Math.random()*.5);g.ay=tag==='hurt'||tag==='grief'||tag==='ill'?-.7:-.35+Math.random()*.45;}
if(!g.look){f.lx=g.ax;f.ly=g.ay;}}
return f;};}
const SPEAK835={rate:.062};function speakNow835(e,text){if(!e||!text)return;try{if(say112Hold(e,text))return}catch(_){}/* v112 mantecas (G-7) */const t=String(text).replace(/[“”"]/g,'');e._speak835={text:t,t0:performance.now()/1000+.25,dur:Math.max(.8,t.length*SPEAK835.rate)};}
function mouthAt835(sp,now){const k=(now-sp.t0)/sp.dur;if(k<0||k>1)return null;const i=Math.floor(k*sp.text.length),ch=(sp.text[i]||' ').toLowerCase(),nx=(sp.text[i+1]||' ').toLowerCase(),f=(k*sp.text.length)%1;const open=c=>/[aeo]/.test(c)?.56:/[iuwy]/.test(c)?.3:/[mbp]/.test(c)?0:/[fv]/.test(c)?.06:/[\s.,;:!?]/.test(c)?0:.18;const jaw=open(ch)+(open(nx)-open(ch))*f*f;let w=0;for(let j=i;j>=0&&/[a-z]/i.test(sp.text[j]);j--)w++;let we=0;for(let j=i;j<sp.text.length&&/[a-z]/i.test(sp.text[j]);j++)we++;const longWord=w+we>7?.25:0,end=sp.text.slice(Math.max(0,i-6),i+2),q=/[?!]/.test(end)?.35:0;return{jaw,brow:longWord*Math.sin(Math.PI*Math.min(1,w/4))+q};}
{const old=dialogueScene83;dialogueScene83=function(e,reply,said){const r=old.apply(this,arguments);try{const line=reply||$('#scene69 .sceneLine69')?.textContent;speakNow835(e,line);}catch(_){}return r;};}
{const old=dialogueChoose83;dialogueChoose83=function(e,option){try{if(e&&option)e._react835={mode:option.mode,t0:performance.now()/1000};}catch(_){}return old.apply(this,arguments);};}
{const old=faceOf;faceOf=function(e,o){const f=old.apply(this,arguments);if(!f||f.dead||f.lid>=1||!e)return f;const now=performance.now()/1000,sp=e._speak835;if(sp){const m=mouthAt835(sp,now);if(m){f.jaw=m.jaw;delete f.talk;f.brow=Math.max(f.brow||0,m.brow);f.speak835=true;}else if(now>sp.t0+sp.dur+1)e._speak835=null;}
const R=e._react835;if(R){const a=now-R.t0;if(a>4)e._react835=null;else{f.react835={mode:R.mode,a};if(R.mode==='cruel'&&a<1.6){const k=Math.sin(Math.PI*Math.min(1,a/1.6));f.wide=Math.max(f.wide||0,.7*k);f.browIn=Math.max(f.browIn||0,.6*k);f.jaw=Math.max(f.jaw||0,.18*k);}
else if((R.mode==='respect'||R.mode==='apology')&&a<2.5)f.smile=Math.max(f.smile??0,.25*Math.sin(Math.PI*Math.min(1,a/2.5)));else if(R.mode==='challenge'&&a<2.5)f.browIn=Math.min(f.browIn||0,-.5);}}
return f;};}
{const old=bodyLife834;bodyLife834=function(A,dn,o,t){const F=o.face||{};if(F.speak835&&!o.talk)o=Object.assign({},o,{talk:true});old.call(this,A,dn,o,t);const R=F.react835;if(!R)return;const a=R.a,id=Math.max(0,1-(A.m||0)*2.5),sp=-LIFE834.SIGN;if(R.mode==='cruel'){const k=a<.18?a/.18:Math.max(0,1-(a-.18)/1.2);A.H1[0]+=sp*-.28*k*id;A.T1[0]+=sp*-.12*k*id;A.P0[0]-=.025*k*id;A.la+=.25*k*id;A.ra+=.25*k*id;}
else if(R.mode==='respect'||R.mode==='apology'){const q=a/1.1;if(q<1)A.H1[0]+=sp*Math.sin(q*Math.PI*2)*.1*id;}
else if(R.mode==='challenge'){const k=Math.min(1,a/.5)*Math.max(0,1-(a-2.5)/1.5);A.H1[0]+=sp*-.1*k*id;A.T1[0]+=sp*-.05*k*id;}};}


const ENV834={t:0};const PASTURE834=[['hare72',3,2],['dove72',3,3],['goat72',2,3],['boar72',1,2],['reedhen72',1,2]];function pastureTick834(dt){ENV834.t-=dt;if(ENV834.t>0)return;ENV834.t=4;if(!running||bmOn||IN.on||!VALE63.made||typeof valeCentre82!=='function')return;const hr=gameHour();if(hr<6.5||hr>19)return;const c=valeCentre82();if(!c||Math.hypot(P.x-c.x,P.z-c.z)>90)return;const near=ents.filter(e=>!e.dead&&FAUNA72[e.type]&&Math.hypot(e.x-c.x,e.z-c.z)<75);if(near.length>=8)return;let tot=0;for(const p of PASTURE834)tot+=p[1];let r=Math.random()*tot,pick=PASTURE834[0];for(const p of PASTURE834){r-=p[1];if(r<=0){pick=p;break;}}
const[type,,gmax]=pick;if(near.filter(e=>e.type===type&&!e.penHome82).length>=gmax)return;for(let k=0;k<6;k++){const a=Math.random()*6.283,d=18+Math.random()*22,x=P.x+Math.cos(a)*d,z=P.z+Math.sin(a)*d,dc=Math.hypot(x-c.x,z-c.z);if(dc<25||dc>70||x<3||z<3||x>SX-3||z>SZ-3||!outOfView(x,z))continue;const y=surfaceY(x,z);if(!(y>SEA+1))continue;if(type==='reedhen72'&&Math.random()<.5)continue;const n=type==='dove72'?2:type==='goat72'?1+(Math.random()<.5?1:0):1;for(let i=0;i<n;i++){const xx=x+(Math.random()-.5)*2.5,zz=z+(Math.random()-.5)*2.5,yy=surfaceY(xx,zz);if(yy>SEA){const e=spawnMob(type,xx,yy+.02,zz);if(e)e.pasture834=true;}}
return;}}
{HH.on("tick:filter",function(r,dt){try{pastureTick834(dt);}catch(e){logErr?.(e&&e.message,'pasture834');}return r;},{id:"tick@v101:18643",owner:"lead",order:18643,stage:"tick#25",direct:null});}
ib82Def('spiral834',s=>{lump82(s,{x:0,y:.55,z:0,rx:.34,ry:.62,rz:.16,seg:12,ring:8,rough:.1,seed:8.34,col:(q,n)=>{let c=mix82([.3,.29,.27],[.42,.4,.36],vn82(q[0]*6,q[1]*6,q[2]*6)*.7+Math.max(0,n[1])*.3);if(vn82(q[0]*9+3,q[1]*9,q[2]*9)>.68)c=mix82(c,[.62,.6,.38],.45);if(n[2]>.35){const x=q[0]/.34,y=(q[1]-.62)/.5,r=Math.hypot(x,y),th=Math.atan2(y,x),u=(r*3.2-th/6.2832+10)%1;if(r<.85&&(u<.16||u>.9))c=scl82(c,.45);}
if(q[1]<.12)c=mix82(c,[.22,.24,.14],.5);return c;}});},{yaw:false});function spiralDraw834(){const t=treeCanopies.find(t=>t.sacred81);if(!t)return;const dx=t.x-camEx,dz=t.z-camEz;if(dx*dx+dz*dz>60*60)return;const c=valeCentre82();let ax=t.x-(c?c.x:t.x-1),az=t.z-(c?c.z:t.z);const l=Math.hypot(ax,az)||1;ax/=l;az/=l;const x=t.x+ax*6.2-az*2.2,z=t.z+az*6.2+ax*2.2,y=(surfY(x,z)??groundY(Math.floor(x),Math.floor(z))+1)-.05;ib82Add('spiral834',x,y,z,Math.atan2(-(t.x-x),-(t.z-z))+Math.PI,1,1,1,1,1,1,1,0);}
{const old=scatterDraw82;scatterDraw82=function(){const r=old.apply(this,arguments);try{spiralDraw834();}catch(e){logErr?.(e&&e.message,'spiral834');}return r;};}
{const old=setFogU;setFogU=function(p){const r=old.apply(this,arguments);if(p.u.uLush)gl.uniform1f(p.u.uLush,lookLiving831()?1:0);return r;};}
ib82Def('cairn835',s=>{let y=0;for(let i=0;i<4;i++){const r=.2-i*.035,h=.07+hash81(i,3,835)*.03;lump82(s,{x:(hash81(i,1,835)-.5)*.04,y:y+h,z:(hash81(i,2,835)-.5)*.04,rx:r,ry:h,rz:r*.85,seg:9,ring:4,rough:.15,flat:.3,seed:i*1.7,col:(q,n)=>mix82([.33,.32,.3],[.5,.48,.44],vn82(q[0]*9,q[1]*9+i,q[2]*9)*.6+Math.max(0,n[1])*.3)});y+=h*2-.02;}},{yaw:true});ib82Def('basket835',s=>{lump82(s,{x:0,y:.2,z:0,rx:.26,ry:.2,rz:.26,seg:14,ring:6,rough:.02,seed:3,col:(q,n)=>{const w=(Math.sin(Math.atan2(q[2],q[0])*22)*Math.sin(q[1]*60))>0?1:.78;return scl82([.62,.48,.28],w*(.85+.15*Math.max(0,n[1])));}});for(let i=0;i<9;i++){const a=i*2.4;lump82(s,{x:Math.cos(a)*.12*(i%3)/2,y:.38,z:Math.sin(a)*.12*(i%3)/2,rx:.07,ry:.05,rz:.07,seg:6,ring:3,seed:i,col:()=>i%2?[.88,.8,.5]:[.78,.64,.36]});}},{yaw:true});ib82Def('bowl835',s=>{lump82(s,{x:0,y:.06,z:0,rx:.22,ry:.08,rz:.22,seg:14,ring:5,seed:5,col:()=>[.5,.3,.18]});for(let i=0;i<6;i++){const a=i*1.05,r=i?.1:0;lump82(s,{x:Math.cos(a)*r,y:.15+(i?0:.05),z:Math.sin(a)*r,rx:.055,ry:.055,rz:.055,seg:8,ring:5,seed:i,col:(q,n)=>scl82(i%3?[.92,.45,.12]:[.82,.2,.12],.8+.25*Math.max(0,n[1]))});}},{yaw:true});ib82Def('sheaf835',s=>{for(let i=0;i<24;i++){const a=i*2.39996,r=.03+(i%4)*.015,d=nrm82([Math.cos(a)*.12,1,Math.sin(a)*.12]);blade82(s,{p:[Math.cos(a)*r,0,Math.sin(a)*r],d,len:.62+hash81(i,4,835)*.1,w:.012,seg:2,c0:[.62,.5,.26],c1:[.86,.74,.42]});}lump82(s,{x:0,y:.28,z:0,rx:.07,ry:.03,rz:.07,seg:8,ring:3,col:()=>[.45,.3,.16]});},{sway:.03,H:.7});ib82Def('lav835',s=>{for(let i=0;i<9;i++){const a=i*2.39996+.3,r=.04+.03*(i%3),base=[Math.cos(a)*r,0,Math.sin(a)*r],h=.42+hash81(i,9,835)*.2,d=nrm82([Math.cos(a)*.18,1,Math.sin(a)*.18]);blade82(s,{p:base,d,len:h,w:.01,seg:2,c0:[.28,.38,.22],c1:[.36,.46,.3]});lump82(s,{x:base[0]+d[0]*h,y:d[1]*h+.06,z:base[2]+d[2]*h,rx:.025,ry:.09,rz:.025,seg:6,ring:4,col:(q,n)=>mix82([.42,.34,.66],[.6,.5,.82],Math.max(0,n[1])*.5+.3)});}
for(let i=0;i<6;i++){const a=i*1.1;blade82(s,{p:[0,0,0],d:nrm82([Math.cos(a),.9,Math.sin(a)]),len:.2,w:.015,seg:2,c0:[.3,.4,.28],c1:[.48,.56,.44]});}},{sway:.1,H:.55});function valeDetail835(){const fx=camEx,fz=camEz,c=valeCentre82();const t=treeCanopies.find(t=>t.sacred81);if(t&&!ISL81.cut&&(t.x-fx)**2+(t.z-fz)**2<55*55&&c){let ax=c.x-t.x,az=c.z-t.z;const l=Math.hypot(ax,az)||1;ax/=l;az/=l;const sx=-az,sz=ax;const at=(f,s2)=>{const x=t.x+ax*f+sx*s2,z=t.z+az*f+sz*s2;return[x,(surfY(x,z)??groundY(Math.floor(x),Math.floor(z))+1)-.02,z];};const put=(m,f,s2,k=1)=>{const p=at(f,s2);ib82Add(m,p[0],p[1],p[2],hash81(Math.floor(f*10),Math.floor(s2*10),835)*6.28,k,k,k,1,1,1,1,0);};put('cairn835',3.1,-1.2);put('cairn835',3.4,-.7,.8);put('basket835',3.2,.5);put('bowl835',3.5,1.05);put('sheaf835',3.0,1.55);put('cairn835',3.3,2.1,.7);}
for(const h of VALE63.structures||[]){if(!h?.style81||h.removed||h.broken81===2)continue;const cx=h.x+MID81+.5,cz=h.z+MID81+.5;if((cx-fx)**2+(cz-fz)**2>45*45)continue;const g=h.y,idx=VALE63.structures.indexOf(h);for(let i=0;i<7;i++){const a=hash81(idx,i,836)*6.2832,r=BERMR81+.6+hash81(i,idx,837)*.6,x=cx+Math.sin(a)*r,z=cz+Math.cos(a)*r;if(Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))<.55)continue;const y=(surfY(x,z)??groundY(Math.floor(x),Math.floor(z))+1)-.02;ib82Add('lav835',x,y,z,a,1,1,1,1,1,1,1,0);}
if(h.broken81)continue;for(let i=0;i<16;i++){const a=hash81(idx,i,838)*6.2832,rr=Math.sqrt(hash81(i,idx,839))*(WALLR81-.9),x=cx+Math.sin(a)*rr,z=cz+Math.cos(a)*rr,y=g+4.32+.72*Math.sqrt(Math.max(0,1-(rr/(WALLR81-.4))**2))-.03;ib82Add('flw82'+(i%3),x,y,z,a,1,1,1,1,1,1,1,0);}}}
{const old=scatterDraw82;scatterDraw82=function(){const r=old.apply(this,arguments);try{valeDetail835();}catch(e){logErr?.(e&&e.message,'vale835');}return r;};}


const HOP837={slid:0,hops:0,gaveUp:0};function person837(e){return!!(e&&(e.type==='villager'||e.type==='reeve'||e.v));}
function hop837(e){if(!person837(e)){return;} /* codex: terrain support owns slopes; animal routing belongs to Claude B. */
const hw=(e.def&&e.def.w)||.3,fy=Math.floor(e.y+.02);let dx=e.dirx||0,dz=e.dirz||0;const L=Math.hypot(dx,dz)||1;dx/=L;dz/=L;const ax=Math.floor(e.x+dx*(hw+.25)),az=Math.floor(e.z+dz*(hw+.25));const step=ax>=0&&az>=0&&ax<SX&&az<SZ&&terrainHeights[ax+az*SX]===fy&&solidAt(ax,fy,az)&&!solidAt(ax,fy+1,az)&&!solidAt(ax,fy+2,az)&&!solidAt(Math.floor(e.x),fy+2,Math.floor(e.z));if(step){e.vy=8*launchScale1145;HOP837.hops++;e.stuck837=0;return;}
if((e.stuck837||0)>70&&solidAt(ax,fy,az)&&!solidAt(ax,fy+1,az)&&!solidAt(ax,fy+2,az)){e.vy=8*launchScale1145;e.stuck837=0;HOP837.hops++;return;}
if(!e.side837)e.side837=(hash81(e.v?.uid||e.id||1,7,837)<.5)?1:-1;const sx=-dz*e.side837,sz=dx*e.side837,x0=e.x,z0=e.z;moveBody(e,sx*.06,0,sz*.06,hw,(e.def&&e.def.h)||1.8);if(Math.abs(e.x-x0)+Math.abs(e.z-z0)<.01)e.side837=-e.side837;HOP837.slid++;const now=performance.now();if(now-(e.stuckT837||0)>800)e.stuck837=0;e.stuckT837=now;e.stuck837=(e.stuck837||0)+1;if(e.stuck837>150){e.stuck837=0;HOP837.gaveUp++;if(e.v){e.v.path=null;e.v.gk=null;}
e.dirx=e.dirz=0;e.vx=e.vz=0;}}
{const old=promptTick;promptTick=function(dt){const r=old.apply(this,arguments);try{const el=$('#ctx');if(el&&PAD.on&&!el.classList.contains('hidden')){const o=actionsFor();if(!o.length||o.every(a=>a.ambient))el.classList.add('hidden');}}catch(_){}
return r;};}
const STEPB837=new Set([BID.grass,BID.dirt,BID.sand,BID.cpath,GRASS,DIRT].filter(Boolean));{const old=stepCellOK;stepCellOK=function(x,z,fy){if(old.apply(this,arguments))return true;if(x<0||z<0||x>=SX||z>=SZ)return false;const i=x+z*SX;if(terrainHeights[i]!==fy||roadT[i])return false;if(skinCells&&skinCells.has(IDX(x,fy,z)))return false;return STEPB837.has(get(x,fy,z));};}
try{window.__hop837=HOP837;}catch(_){}
const BEDROLL837=Object.assign({},PROP_TYPES.bed,{label:'Bedroll',desc:'A settler’s bedroll on the open ground by the landing.',parts:[bx(0,0,-.12,.84,.06,1.52,C(126,94,64)),bx(0,.06,-.36,.8,.05,1.0,C(104,80,58)),bx(0,.06,.1,.8,.03,.06,C(88,66,46)),bx(0,0,.74,.9,.27,.36,C(146,110,76)),bx(0,.2,.74,.84,.08,.3,C(160,124,88)),bx(-.27,0,.74,.05,.29,.4,C(66,48,30)),bx(.27,0,.74,.05,.29,.4,C(66,48,30))]});function outdoors837(p){for(let y=p.y+1;y<=p.y+6&&y<SY;y++){const b=get(Math.floor(p.cx),y,Math.floor(p.cz));if(b&&B[b]&&B[b].solid)return false;}return true;}
let rollT837=0;function rollBeds837(force){if(!force){rollT837-=1;if(rollT837>0)return;rollT837=120;}
if(typeof campaignOn70!=='function'||!campaignOn70())return;let n=0;for(const p of props){if(p.tid!=='bed'||p.t===BEDROLL837)continue;if((typeof islStructure81==='function'&&islStructure81(p))||!outdoors837(p))continue;p.t=BEDROLL837;n++;}
if(n)worldVer++;}
{const old=campaignLayBeds70;campaignLayBeds70=function(){const r=old.apply(this,arguments);try{rollBeds837(true);}catch(_){}return r;};}
{HH.on("extLoad:filter",function(r){try{rollBeds837(true);}catch(_){}return r;},{id:"extLoad@v101:18670",owner:"lead",order:18670,stage:"extLoad#51",direct:null});}
{HH.on("tick:filter",function(r,dt){try{rollBeds837(false);}catch(_){}return r;},{id:"tick@v101:18671",owner:"lead",order:18671,stage:"tick#25",direct:null});}

/* v83.7 · Taking things, being seen, and who comes for you (owner, 6 November).

   Owner: "store items should be able to be stolen (and have different mechanics depending if you were seen or
   not), you should essentially be able to steal personal items, store items. Also white guards killed me which
   doesn't make sense, the 15 originals should be the ones fighting, make sure to create weapons that fit their
   cultural story." And the action list from her mockup, chosen 6 November: hold LT on an object, then A/B/Y.

   Built on the existing systems, nothing replaced:
   - actionsFor (js7r), the v70 prompt stack (jsEW) and promptRun70 'a72:i' rows (jsFC);
   - crime(), lawSeers(), lawWitness(), lawDispatch(), copEnlist(), copAI(), lawDrawWeapon() and the stolen-goods
     ledger (markStolen, stolenN, recogChance, confiscate) from js7h, js7s and jsA1;
   - shop shelves through the existing pocketGoods(); Gil's real timber stack through CAMP70.gil.wood;
   - the island households (HOMES81) and their real work props (jsFT), feelings (bumpFeel) and friendship.

   1. The object action list. Looking at an object with two or more things to do lists them all (X runs the
      first). Hold LT and the face buttons pick them: X, A, B, Y in order. Jump and dodge never change unless LT is
      held on an object, so nobody steals by accident.
   2. Stealing. Shop goods, Gil's landing timber and island household goods (storage jars, pots, hides, rush,
      nets, carved staffs) can be stolen. The label says before you act whether anyone can see you now.
      - Seen: the existing crime path runs (witness, honor, the chase).
      - Unseen: nothing happens at once. The goods are still marked stolen. The owner notices the loss the next
        time they are at that place and awake; they grow angry, and if you are standing there they ask you.
        Shopkeepers count their shelves and watch you more closely (recognition of their goods rises).
   3. Who comes for you on the island. Until the colony has built a watch house, there is no watch: nobody runs
      "to the watch" and no guards are spawned.
      - An original who sees a theft or an attack runs to the old tree to raise the hearths.
      - The defenders are the original residents themselves (adults 16 to 64 who are awake and well; elders and
        children never), with island weapons: fire-hardened lances, heavy wooden clubs and throwing stones. A close
        friend of yours refuses to hunt you.
      - A settler who sees you steal from a settler confronts you themselves; there is nobody to fetch.
      - If the defenders take you, they take back what you stole and send you away; there is no island jail.
      Once the colony builds a watch house, the existing colonial watch takes over as before. That is the colony
      arriving, and it should feel like it.
   Weapon names stay in English until coined through story/lang/keilan.py (see STORY-BIBLE-ADDENDUM-v831). */
const THEFT837 = { unseen: [], seenT: 0, seenCache: null, seenFor: null, shopWatch: {} };

/* ---------- 1. the island's law, before the colony has a watch ---------- */
function colonyWatch837() { return props.some(p => p.tid === 'watch' || p.tid === 'constable'); }
function islandLaw837() { try { return typeof campaignOn70 === 'function' && campaignOn70() && !colonyWatch837(); } catch (_) { return false; } }
function original837(e) { return !!(e && e.v && e.v.native63 && !e.dead); }
function gathering837() {
  const t = (typeof treeCanopies !== 'undefined' ? treeCanopies : []).find(t => t && t.sacred81);
  if (t) return { x: t.x + 2.5, z: t.z + 2.5, y: groundY(Math.floor(t.x + 2.5), Math.floor(t.z + 2.5)) + 1, id: 'tree837' };
  const H = (VALE63.structures || []).filter(h => h && h.style81 && !h.removed);
  if (H.length) { const x = H.reduce((s, h) => s + h.x + h.W / 2, 0) / H.length, z = H.reduce((s, h) => s + h.z + h.D / 2, 0) / H.length; return { x, z, y: groundY(Math.floor(x), Math.floor(z)) + 1, id: 'vale837' }; }
  return null;
}
/* island weapons, drawn from the hand like the watch's sword and crossbow (jsA1 LW_PARTS units) */
const ISLW837 = {
  lance: { role: 'sword', label: 'a fire-hardened lance', parts: [[0, 0, .55, .042, .042, 2.0, [.47, .35, .21]], [0, 0, 1.62, .03, .03, .22, [.14, .1, .07]], [0, 0, 1.45, .05, .05, .06, [.3, .2, .12]]] },
  club: { role: 'sword', label: 'a heavy wooden club', parts: [[0, 0, .12, .05, .05, .42, [.42, .3, .18]], [0, 0, .52, .1, .1, .44, [.35, .24, .14]], [.05, 0, .6, .04, .04, .05, [.5, .48, .44]], [-.05, .02, .45, .04, .04, .05, [.5, .48, .44]]] },
  stones: { role: 'xbow', label: 'throwing stones', parts: [[0, 0, .05, .1, .09, .1, [.5, .48, .43]], [-.04, -.07, .02, .1, .05, .14, [.36, .27, .17]]] }
};
/* each original keeps one weapon, chosen from their name so it never changes between fights; people under 24
   mostly throw stones */
function weapon837(e) { let h = 0; for (const c of e.v?.name || '') h = (h * 31 + c.charCodeAt(0)) >>> 0; const age = e.v?.age ?? 30, r = (h % 100) / 100;
  if (age < 24) return r < .7 ? 'stones' : 'lance'; return r < .5 ? 'lance' : r < .8 ? 'club' : 'stones'; }
function defender837(e, at) {
  if (!original837(e) || e.cop || e.hidden || e.v.sleeping || e.ko72 || e.hold63 || e.carried63 || e.brawl || e._dyT !== undefined || (e.hp ?? 1) <= 0) return false;
  const age = e.v.age ?? 30; if (age < 16 || age > 64) return false;
  if (e.v.sick > 0) return false;
  try { if (typeof friendOf === 'function' && friendOf(e) >= 40) return false; } catch (_) {}
  return Math.hypot(e.x - at.x, e.z - at.z) < 140;
}
{ const old = lawPost; lawPost = function (from) { if (islandLaw837() && from && original837(from)) { const g = gathering837(); if (g) return g; } return old.apply(this, arguments); }; }
{ const old = lawWitness; lawWitness = function (w, kind, x, z) {
  if (islandLaw837() && w && w.v && !original837(w)) {
    /* a settler with no watch to fetch: they deal with it themselves */
    const age = w.v.age ?? 30;
    if (age >= 16 && age < 60 && (kind === 'theft' || kind === 'pickpocket' || kind === 'assault') && !(hasT(w, 'shy') && Math.random() < .5)) {
      npcSay(w, pick(['Thief! Put that back!', 'That is mine. Hand it over!', 'I saw you. Give it here.']), 3000); cbBrawl(w, 'them');
    } else { npcSay(w, pick(['Thief!', 'Someone stop them!']), 2600); cbFlee(w, 8, 'fight'); }
    try { bumpFeel(w, 'anger', 25, 'theft'); } catch (_) {}
    return;
  }
  return old.apply(this, arguments);
}; }
{ const old = lawDispatch; lawDispatch = function (sev, post, at) {
  if (!islandLaw837()) return old.apply(this, arguments);
  const cur = lawCops(), want = Math.min(LAW.doa ? 6 : 4, [1, 2, 2, 3, 4][clamp(sev | 0, 0, 4)]);
  let need = want - cur.length; if (need <= 0) return;
  const C = villagers().filter(e => defender837(e, at)).sort((a, b) => Math.hypot(a.x - at.x, a.z - at.z) - Math.hypot(b.x - at.x, b.z - at.z));
  let n = 0;
  for (const e of C) { if (need <= 0) break; const k = weapon837(e); copEnlist(e, ISLW837[k].role); e.isl837 = k; e.cop.goal = { x: at.x, z: at.z }; e.cop.isl837 = true; need--; n++;
    npcSay(e, pick(['Tole! Tole!', 'Not here. Not again.', 'Leave the hearths alone!', 'Put it back.']), 2600); }
  if (!n) toast('hearths837', 'Nobody comes. The hearths will remember this.', 3200);
  else toast('hearths837', n === 1 ? 'An islander takes up ' + ISLW837[weapon837(C[0])].label + '.' : n + ' islanders take up lances, clubs and stones.', 3600);
}; }
/* draw the island weapon in place of the watch's (lawDrawWeapon looks parts up by e.lawArm) */
{ const old = lawDrawWeapon; lawDrawWeapon = function (e) {
  const W = e && e.isl837 && ISLW837[e.isl837]; if (!W) return old.apply(this, arguments);
  const k = e.lawArm, keep = LW_PARTS[k]; LW_PARTS[k] = W.parts; try { return old.apply(this, arguments); } finally { LW_PARTS[k] = keep; }
}; }
/* throwing stones instead of crossbow bolts */
const STONES837 = [];
{ const old = copShoot; copShoot = function (e) {
  if (!e || e.isl837 !== 'stones') return old.apply(this, arguments);
  const d = Math.hypot(P.x - e.x, P.z - e.z), sx = e.x - Math.sin(e.yaw) * .3, sy = e.y + 1.7, sz = e.z - Math.cos(e.yaw) * .3, spd = 19;
  let dx = P.x - sx, dz = P.z - sz; const L = Math.hypot(dx, dz) || 1; dx /= L; dz /= L;
  const tf = d / spd, vy = (P.y + 1.3 - sy) / tf + 4.9 * tf, spread = .03 + d * .004;
  STONES837.push({ x: sx, y: sy, z: sz, vx: (dx + (Math.random() - .5) * spread) * spd, vy, vz: (dz + (Math.random() - .5) * spread) * spd, life: 3, by: e, stuck: false });
}; }
function stonesTick837(dt) {
  for (const b of STONES837) { b.life -= dt; if (b.stuck) continue;
    b.vy -= 9.8 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
    if (Math.hypot(b.x - P.x, b.z - P.z) < .45 && b.y > P.y && b.y < P.y + 1.85) { b.life = 0;
      if (CB.dodge && CB.dodge.t < .34) { cbMsg('Dodged', 'good'); continue; }
      if (CB.block && CB.breakT <= 0 && cbFacing(b.by) > .3) { cbMsg('Blocked the stone', 'good'); continue; }
      damagePlayer(b.y > P.y + 1.5 ? 16 : 11, 'Thrown stone', b.x - b.vx * .05, b.z - b.vz * .05); if (PAD.on) rumble(.5, .3, 120); continue; }
    if (solidAt(Math.floor(b.x), Math.floor(b.y), Math.floor(b.z))) { b.stuck = true; b.life = 4; try { SFX.thunk(b.x, b.y, b.z); } catch (_) {} } }
  for (let i = STONES837.length - 1; i >= 0; i--) if (STONES837[i].life <= 0) STONES837.splice(i, 1);
}
{  HH.on("drawProps:before",function(){ try { for (const b of STONES837) ibAdd('cube', b.x, b.y, b.z, 0, .09, .08, .09, .5, .48, .43, 1, 0, 1, 0); } catch (_) {} },{id:"drawProps@v101:18785",owner:"lead",order:-18785,stage:"drawProps#30",direct:null}); }
{ const old = lawFrame; lawFrame = function (dt) { const r = old.apply(this, arguments); try { if (running && !inMenu && !paused) stonesTick837(dt); } catch (_) {} return r; }; }
/* the hearths do not jail anyone: they take back what was stolen and send you off */
{ const old = goToJail; goToJail = function (p) {
  if (!islandLaw837()) return old.apply(this, arguments);
  const k = confiscate(); lawClear(true); town.bounty = 0;
  for (const e of villagers()) if (original837(e) && Math.hypot(e.x - P.x, e.z - P.z) < 30) { try { bumpFeel(e, 'anger', 20, 'theft'); addFriend(e, -6); } catch (_) {} }
  const f = $('#fade'); if (f) { f.style.transition = 'opacity .8s'; f.style.opacity = 1; setTimeout(() => { f.style.opacity = 0; }, 1400); }
  setTimeout(() => toast('hearths837', (k ? 'The islanders took back what you stole and' : 'The islanders') + ' walked you out of the vale. They will remember your face.', 6000), 900);
  return true;
}; }
/* words: on the island there is no watch, no bounty poster and no thief-taker */
{ const old = toast; toast = function (key, text, ms) {
  if (typeof text === 'string' && islandLaw837() && /^(witness|crime|bo|bounty|surr)$/.test(key)) text = text.replace(/running to the watch/g, 'running to raise the hearths').replace(/the watch/gi, 'the hearths').replace(/the law/g, 'the hearths');
  return old.call(this, key, text, ms);
}; }
{ const old = lawHud; lawHud = function () {
  const r = old.apply(this, arguments);
  if (!islandLaw837()) return r;
  const h = $('#lawHud'); if (!h || !h.classList.contains('on')) return r;
  const b = h.querySelector('b'), s = h.querySelector('span'), sm = h.querySelector('small');
  if (!b || !s) return r;
  const t = b.textContent;
  if (t === 'WITNESS') s.textContent = s.textContent.replace('running to the watch', 'running to raise the hearths');
  else if (/WANTED|THIEF-TAKERS|CRIME REPORTED|INVESTIGATING|SEARCHING/.test(t)) {
    const n = lawCops().filter(e => e.cop && e.cop.isl837 && e.cop.st !== 'dead').length;
    b.textContent = /SEARCHING/.test(t) ? 'THE HEARTHS ARE LOOKING' : 'THE HEARTHS ARE ROUSED';
    s.textContent = n ? n + ' defender' + (n > 1 ? 's' : '') + ' coming' : 'Nobody has come yet';
    if (sm && /surrender/i.test(sm.textContent)) sm.textContent = PAD.on ? 'Holster (' + bn(4) + '), hold ' + bn(6) + ', press ' + bn(3) + ' to give yourself up' : 'Put your weapon away and give yourself up, or run';
  }
  return r;
}; }

/* ---------- 2. stealing ---------- */
/* what each kind of household place holds, by the real island work props (jsFT) */
const STEAL837 = {
  jars81: { id: 'wheat', n: 3, what: 'toasted barley from the storage jars' },
  pots81: { id: 'water72', n: 2, what: 'a water jar' },
  hide81: { id: 'pelt2_72', n: 1, what: 'a scraped goatskin' },
  rush81: { id: 'fiber', n: 3, what: 'a bundle of rush' },
  net81: { id: 'rope', n: 2, what: 'rush cord from the net' },
  carve81: { id: 'stick', n: 2, what: 'a carved staff' },
  quern81: { id: 'bread', n: 2, what: 'a handful of gofio' },
  bed: { id: 'bread', n: 2, what: 'a ration from a settler’s pack' }
};
function homeOf837(p) {
  const H = (VALE63.structures || []); let best = -1, bd = 14;
  for (let i = 0; i < H.length && i < HOMES81.length; i++) { const h = H[i]; if (!h || !h.style81 || h.removed) continue; const d = Math.hypot(p.cx - (h.x + h.W / 2), p.cz - (h.z + h.D / 2)); if (d < bd) { bd = d; best = i; } }
  return best;
}
function owner837(p) {
  if (p.tid === 'timber70') return typeof campaignPerson70 === 'function' ? campaignPerson70('Gil') : null;
  if (p.tid === 'bed') return p.campaignBed70 && typeof actor69 === 'function' ? actor69(p.campaignBed70) : null;
  if (STEAL837[p.tid]) { const i = homeOf837(p); if (i < 0) return null; const names = HOMES81[i]; const all = villagers().filter(e => names.includes(e.v.name) && !e.dead); return all.find(e => !e.hidden && !e.v.sleeping) || all[0] || null; }
  if (typeof keeperOf === 'function') { try { return keeperOf(p) || null; } catch (_) { return null; } }
  return null;
}
function stealable837(p) {
  if (!p || isCreative() || (typeof mode !== 'undefined' && mode === 'calm')) return null;
  if (p.tid === 'timber70') return (typeof CAMP70 !== 'undefined' && CAMP70.gil && CAMP70.gil.wood > 0) ? 'timber' : null;
  if (p.tid === 'bed') return p.campaignBed70 && typeof BEDROLL837 !== 'undefined' && p.t === BEDROLL837 ? 'house' : null;
  if (STEAL837[p.tid]) return 'house';
  try { if (typeof shopKind === 'function' && shopKind(p)) return 'shop'; } catch (_) {}
  return null;
}
/* who could see you take it, right now (the same test crime() uses), cached briefly for the prompt */
function seenBy837(p) {
  const now = performance.now();
  if (THEFT837.seenFor === p && now - THEFT837.seenT < 350) return THEFT837.seenCache;
  let W = []; try { W = lawSeers(p.cx, p.cz, null).filter(e => e.v || e.cop); } catch (_) {}
  THEFT837.seenFor = p; THEFT837.seenT = now; THEFT837.seenCache = W; return W;
}
const WARN837 = '<svg class="warn837" viewBox="0 0 20 18" aria-hidden="true"><path d="M10 1 L19 17 L1 17 Z" fill="currentColor"/><rect x="9" y="6" width="2" height="6" fill="#1a1410"/><rect x="9" y="13.5" width="2" height="2" fill="#1a1410"/></svg>';
function stealLabel837(p) { const n = seenBy837(p).length; return n ? 'Steal <em class="risk837">(risky · ' + (n === 1 ? 'someone can see you' : n + ' can see you') + ')</em>' + WARN837 : 'Steal <em class="safe837">(nobody is looking)</em>'; }
function steal837(p) {
  const kind = stealable837(p); if (!kind) return;
  const owner = owner837(p), seen = seenBy837(p).length > 0;
  THEFT837.seenFor = null;
  if (kind === 'shop') {
    if (!seen) { const key = 's' + (p.lot || p.id); THEFT837.shopWatch[key] = (THEFT837.shopWatch[key] || 0) + 1; THEFT837.unseen.push({ pid: p.id, owner: owner?.v?.name || null, what: 'goods from the shelf', day: dayCount, shop: true }); }
    pocketGoods(p); return;
  }
  let id, what;
  if (kind === 'timber') { CAMP70.gil.wood = Math.max(0, CAMP70.gil.wood - 1); try { setTimberStack70(); } catch (_) {} id = 'log'; what = 'a log from Gil’s stack'; }
  else { const S = STEAL837[p.tid]; p.stock837 = p.stock837 ?? S.n; if (p.stock837 <= 0) { toast('steal', 'There is nothing left here to take.', 2000); return; } p.stock837--; id = S.id; what = S.what; }
  if (!ITEMS[id]) id = 'stick';
  giveItem(id, 1, true); markStolen(id, 1, 'p' + p.id, owner?.v?.name || 'someone');
  try { sfx.pick && sfx.pick(); } catch (_) {}
  if (seen) { toast('steal', 'You took ' + what + '.', 2200); crime('theft', p.cx, p.cz, owner && Math.hypot(owner.x - P.x, owner.z - P.z) < 12 && !owner.v.sleeping && !owner.hidden ? owner : null); }
  else { toast('steal', 'You took ' + what + '. Nobody saw.', 2600); THEFT837.unseen.push({ pid: p.id, owner: owner?.v?.name || null, what, day: dayCount }); }
}
/* the owner notices later, at that place, awake */
let theftT837 = 0;
function theftTick837(dt) {
  theftT837 -= dt; if (theftT837 > 0) return; theftT837 = 1.5;
  const L = THEFT837.unseen; if (!L.length) return;
  for (let i = L.length - 1; i >= 0; i--) {
    const r = L[i]; if (dayCount - r.day > 3) { L.splice(i, 1); continue; }
    const p = props.find(q => q.id === r.pid); if (!p || !r.owner) { L.splice(i, 1); continue; }
    const e = villagers().find(v => v.v.name === r.owner && !v.dead && !v.hidden && !v.v.sleeping); if (!e) continue;
    if (Math.hypot(e.x - p.cx, e.z - p.cz) > 5) continue;
    L.splice(i, 1);
    try { bumpFeel(e, 'anger', 18, 'theft'); } catch (_) {}
    const here = Math.hypot(P.x - e.x, P.z - e.z) < 9;
    const line = r.shop ? pick(['My shelf is short. Someone has light fingers.', 'Things are going missing from my stall.'])
      : original837(e) ? pick(['Someone has been in our stores.', 'This was full this morning.', 'Who has been at the hearth’s things?'])
      : p.tid === 'timber70' ? pick(['Some of my wood is gone.', 'Who has been at my stack?']) : pick(['Someone has been in my pack.', 'My things have been gone through.']);
    npcSay(e, here ? line + ' Was it you?' : line, 4200);
    if (here) { try { faceTo(e, P.x - e.x, P.z - e.z, 20, 1); addFriend(e, -3); } catch (_) {} }
  }
}
/* shopkeepers who have lost stock watch harder: their goods are recognised more often */
{ const old = recogChance; recogChance = function (id, shopKey) { const c = old.apply(this, arguments); const w = THEFT837.shopWatch[shopKey] || 0; return Math.min(1, c + w * .08); }; }
{  HH.on("actionsFor:filter",function(o){
  try {
    if (tgtEnt || !tgt || !tgt.prop) return o;
    const p = tgt.prop; if (!stealable837(p) || o.some(a => a.steal837)) return o;
    /* owner mockups: Use, Examine, then Steal last */
    const look = o.findIndex(a => a.n === 'Look'); if (look >= 0) o[look].n = 'Examine';
    o.push({ n: stealLabel837(p), ic: '', steal837: true, risky: seenBy837(p).length > 0, fn: () => steal837(p) });
  } catch (_) {}
  return o;
},{id:"actionsFor@v101:18898",owner:"lead",order:18898,stage:"actionsFor#40",direct:null}); }

/* ---------- 3. the object action list, and LT + face buttons ---------- */
const OBJKEYS837 = [3, 0, 1, 2]; /* lead 119.2: the first action is Y with or without LT, so a fourth action no longer shows a second Y (playthrough: Wait at the table and Look were both Y) */
function objActs837() {
  if (typeof OBJ837 !== 'undefined' && OBJ837.on && OBJ837.p && tgt && tgt.prop !== OBJ837.p) return [];
  if (tgtEnt || !tgt || !tgt.prop) return [];
  let o = []; try { o = actionsFor(); } catch (_) { return []; }
  return o.map((a, i) => ({ a, i })).filter(x => !x.a.ambient);
}
/* LT on an object: decided at the moment LT goes down, while the crosshair is on that object. Holding LT
   then keeps the object (it does not lock onto a passer-by), unless a real fight is on. */
const OBJ837 = { on: false, p: null };
function realFight837() { const L = CB.lock; return !!((CB.engaged && fightActive75(CB.engaged)) || (L && fightActive75(L) && (cbHostile(L) || L.brawl))); }
function objFocus837(held) {
  if (!held || !OBJ837.on || inMenu || !running || bmOn || IN.on || P.dead) return false;
  if (typeof gate72Reason === 'function' && gate72Reason()) return false;
  if (typeof cbBow === 'function' && cbBow()) return false;
  if (realFight837()) return false;
  return objActs837().length >= 2;
}
{ const old = padWalkRD; padWalkRD = function (B, pr, rl, ...rest) {
  let use = pr; const held = !!B[6];
  try {
    if (!held) { OBJ837.on = false; OBJ837.p = null; }
    else if (!PAD.l2Was && !OBJ837.on && !realFight837() && !(CB.lock && CB.lock.v && typeof socialFocus76 === 'function' && socialFocus76(CB.lock, false, true)) && objActs837().length >= 2) { OBJ837.on = true; OBJ837.p = tgt && tgt.prop; }
    if (objFocus837(held)) {
      const L = objActs837();
      for (let k = 0; k < OBJKEYS837.length; k++) { const x = L[k]; if (x && !(OBJKEYS837[k]===2&&cbWeapon()&&cbFind(2.8,.55)) && pr(OBJKEYS837[k])) { try { sfx.ui && sfx.ui(); } catch (_) {} promptRun70('a72:' + x.i); break; } }
      use = i => i===2&&cbWeapon()&&cbFind(2.8,.55)?pr(i):OBJKEYS837.includes(i) ? false : pr(i);
    }
  } catch (_) {}
  const r = old.call(this, B, use, rl, ...rest);
  try { if (OBJ837.on && held && CB.lock && !realFight837()) { CB.lock = null; } document.body.classList.toggle('objf837', !!(OBJ837.on && held)); } catch (_) {}
  return r;
}; }
{ const old = promptContext70; promptContext70 = function () {
  const c = old.apply(this, arguments);
  try {
    if (!c || !c.plain || !PAD.on) return c;
    const L = objActs837(); if (L.length < 2) return c;
    const focus = objFocus837(!!PAD.l2Was);
    const rows = L.slice(0, 4).map((x, k) => [k === 0 && !focus ? 3 : OBJKEYS837[k], x.a.n, 'a72:' + x.i, (x.a.risky ? 'danger ' : '') + (k > 0 && !focus ? 'dim837' : '')]);
    if (!focus) rows.push([6, 'Hold to choose', null, 'hint837']);
    if (L.length > 4) rows.push([15, (L.length - 4) + ' more', 'use']);
    return Object.assign({}, c, { rows, obj837: true });
  } catch (_) { return c; }
}; }
{ const st = document.createElement('style'); st.textContent = `
#pr70 .row.dim837{opacity:.62}
#pr70 .row.hint837 .t{font-size:.78em;opacity:.8}
#pr70 .row .risk837{font-style:normal;color:#ff7a62}
#pr70 .row .safe837{font-style:normal;color:#b9d6a2;font-size:.85em}
#pr70 .row .warn837{width:1.05em;height:.95em;margin-left:.45em;vertical-align:-.1em;color:#ff5a3c}
#pr70 .row.danger{border-color:#e0483a}
body.objf837 #bFocus{display:none!important}
`; document.head.appendChild(st); }

/* ---------- save and load ---------- */
{ const save = extSave, load = extLoad, reset = extReset;
  HH.on("extSave:filter",function(d){ try { d.theft837 = { v: 1, unseen: THEFT837.unseen.slice(-40), shopWatch: THEFT837.shopWatch, stock: props.filter(p => p.stock837 !== undefined).map(p => [p.id, p.stock837]) }; } catch (_) {} return d; },{id:"extSave@v101:18968",owner:"lead",order:18968,stage:"extSave#24",direct:null});
  HH.on("extLoad:filter",function(r,d){ THEFT837.unseen = []; THEFT837.shopWatch = {}; try { const t = d && d.theft837; if (t) { THEFT837.unseen = Array.isArray(t.unseen) ? t.unseen : []; THEFT837.shopWatch = t.shopWatch || {}; for (const [id, n] of t.stock || []) { const p = props.find(q => q.id === id); if (p) p.stock837 = n; } } } catch (_) {} return r; },{id:"extLoad@v101:18969",owner:"lead",order:18969,stage:"extLoad#51",direct:null});
  extReset = function () { reset.apply(this, arguments); THEFT837.unseen = []; THEFT837.shopWatch = {}; STONES837.length = 0; };
}
{  HH.on("combatTick:filter",function(r,dt){ try { if (running && !inMenu && !paused) theftTick837(dt || .016); } catch (err) { logErr && logErr(err && err.message, 'theft837'); } return r; },{id:"combatTick@v101:18972",owner:"lead",order:18972,stage:"combatTick#9",direct:null}); }
/* the remaining watch words on the island: the centre banner and the defender's name tag */
{ const old = cbMsg; cbMsg = function (t, k) { if (typeof t === 'string' && /^WANTED/.test(t) && islandLaw837()) t = 'THE HEARTHS ARE ROUSED'; return old.call(this, t, k); }; }
{ const old = lawActBar; lawActBar = function () { const r = old.apply(this, arguments); try { if (islandLaw837()) { const w = $('#lawAct .who'); if (w && w.textContent.endsWith(' · the watch')) w.textContent = w.textContent.replace(' · the watch', ' · defending the hearths'); } } catch (_) {} return r; }; }
{ const st = document.createElement('style'); st.textContent = 'body.obj837 #subs{bottom:calc(env(safe-area-inset-bottom) + 96px)!important;max-width:46vw!important}'; document.head.appendChild(st); }
/* v83.7 · the action list as a clean column (owner screenshot, 6 November: the round pie menu piled its buttons on
   the object's name and on the floating hint). Same openPie, same buttons, same controller focus and choosing;
   only the layout changes: the name sits under the crosshair, the actions stack at the right where the prompt
   stack lives, Steal last. With more than seven actions the existing grid is kept. */
{ const old = openPie; openPie = function (o) {
  const r = old.apply(this, arguments);
  try { const pm = $('#pie'); if (pm && !pm.classList.contains('grid')) { pm.classList.add('list837'); pm.querySelectorAll('.pb').forEach(b => b.removeAttribute('style')); const f = pm.querySelector('.pb'); if (f && PAD.on && typeof padFocus === 'function') padFocus(f); } } catch (_) {}
  return r;
}; }
{ const st = document.createElement('style'); st.textContent = `
#pie.list837{display:flex;flex-direction:column;align-items:flex-end;justify-content:flex-end;gap:10px;padding:0 max(24px,env(safe-area-inset-right)) calc(env(safe-area-inset-bottom) + 92px) 0;box-sizing:border-box;background:rgba(0,0,0,.12)}
#pie.list837 .pc{position:fixed;left:50%;top:calc(50% + 26px);transform:translateX(-50%);width:auto;height:auto;padding:0;border:0;border-radius:0;background:none;display:block;font:700 16px/1.2 system-ui,sans-serif;color:#fff;text-shadow:0 1px 4px #000,0 0 2px #000;white-space:nowrap}
#pie.list837 .pc b{display:none}
#pie.list837 .pb{position:static;transform:none!important;min-width:min(15rem,36vw);justify-content:flex-start;padding:.6rem 1.3rem;border-radius:999px;border:3px solid #5a3d1f;background:#fbf4e2;color:#2c1f0e;font:800 1.02rem/1.2 system-ui,sans-serif;box-shadow:0 3px 10px #0007}
#pie.list837 .pb.padfocus{border-color:#f3c95c;box-shadow:0 0 0 3px #f3c95c,0 0 18px #f3c95caa}
#pie.list837 .pb em{font-style:italic;font-weight:700;margin-left:.4em}
#pie.list837 .pb .safe837{color:#3c5f28}
#pie.list837 .pb .risk837{color:#b3261e}
#pie.list837 .pb .warn837{width:1em;height:.9em;margin-left:.5em;color:#c7321f}
body:has(#pie.list837:not(.hidden)) #ctx,body:has(#pie.list837:not(.hidden)) #pr70,body:has(#pie.list837:not(.hidden)) #qg837{display:none!important}
`; document.head.appendChild(st); }

/* v83.7 · Quest guide (owner concept sheet, 6 November: a compass strip across the top with the lead's
   diamond and its distance, a gold diamond over the place itself, gold chevrons on the ground leading there, and
   a "Quest guide" panel at the bottom).

   Built on the existing story navigation: NAV69.target (jsEN), set by followCampaign70 (jsEV), the journal and the
   step guide below. While this guide shows, the older text bar (#storyNav69) is hidden; stop following from the
   journal as before. Distances are in feet, as on the owner's sheet. */
const GUIDE837 = { t: 0, el: null };
function guideTarget837() {
  const rope=ropeGuideTarget112();if(rope)return rope;const q = typeof NAV69 !== 'undefined' && NAV69.target; if (!q) return null;
  const person = q.person && typeof actor69 === 'function' ? actor69(q.person) : null;
  if (q.person && !person) return null;
  const t = person || q; if (!isFinite(t.x) || !isFinite(t.z)) return null;
  const y = isFinite(t.y) ? t.y : groundY(Math.floor(t.x), Math.floor(t.z)) + 1;
  return { x: t.x, y, z: t.z, title: q.title || '', person: !!person };
}
function guideShow837() {
  return running && !inMenu && !bmOn && !IN.on && !P.dead && !(typeof SURV63 !== 'undefined' && SURV63.pending) && !(typeof CINE69 !== 'undefined' && CINE69.scene) && !(typeof COMBAT66 !== 'undefined' && COMBAT66.active);
}
function guideEls837() {
  if (GUIDE837.el) return GUIDE837.el;
  const c = document.createElement('div'); c.id = 'compass837'; c.className = 'hidden';
  c.innerHTML = '<div class="strip"></div><div class="tick"></div><div class="dist"></div>';
  const qg = document.createElement('div'); qg.id = 'qg837'; qg.className = 'hidden'; qg.innerHTML = '<i class="d837"></i><span><small>Quest guide</small><b></b></span>';
  const m = document.createElement('div'); m.id = 'mark837'; m.className = 'hidden'; m.innerHTML = '<i></i>';
  const g = document.createElement('div'); g.id = 'chev837';
  for (let i = 0; i < 6; i++) { const k = document.createElement('i'); g.appendChild(k); }
  document.body.append(c, m, g, qg);
  return GUIDE837.el = { c, m, g, qg };
}
const CARD837 = [['N', 0], ['NE', 45], ['E', 90], ['SE', 135], ['S', 180], ['SW', 225], ['W', 270], ['NW', 315]];
function wrap837(a) { a = (a + 540) % 360 - 180; return a; }
function guideTick837() {
  const E = guideEls837(), q = guideTarget837(), show = !!q && guideShow837();
  const showC = show && (!document.body.classList.contains('lawOn')||!!ropeGuideTarget112()); E.c.classList.toggle('hidden', !showC); E.qg.classList.toggle('hidden', !showC); document.body.classList.toggle('cmp837', showC); if (!show) { E.m.classList.add('hidden'); for (const k of E.g.children) k.style.display = 'none'; return; }
  /* compass: 0 = north (toward -z), 90 = east (+x), as compass72 and dirTo */
  const head = (-P.yaw * 180 / Math.PI + 360) % 360, span = 100, W = E.c.clientWidth || 360;
  const px = a => (wrap837(a - head) / span * .5 + .5) * W;
  let h = '';
  for (const [n, a] of CARD837) { const r = wrap837(a - head); if (Math.abs(r) > span) continue; h += '<b style="left:' + px(a).toFixed(1) + 'px" class="' + (n.length > 1 ? 'm' : '') + '">' + n + '</b>'; }
  const bear = (Math.atan2(q.x - P.x, -(q.z - P.z)) * 180 / Math.PI + 360) % 360, rel = wrap837(bear - head);
  const clampRel = Math.max(-span, Math.min(span, rel));
  h += '<i class="d' + (Math.abs(rel) > span ? ' edge' : '') + '" style="left:' + px(head + clampRel).toFixed(1) + 'px"></i>';
  E.c.querySelector('.strip').innerHTML = h;
  const m = Math.hypot(q.x - P.x, q.z - P.z), ft = Math.max(1, Math.round(m * 3.281));
  E.c.querySelector('.dist').textContent = m < 2.5 ? 'here' : ft + ' ft';
  E.c.querySelector('.dist').style.left = px(head + clampRel).toFixed(1) + 'px';
  const line = m < 2.5 ? q.title + ' · here' : ft + ' feet · ' + q.title; const qb = E.qg.querySelector('b'); if (qb.textContent !== line) qb.textContent = line;
  /* the diamond over the place */
  const top = q.person ? q.y + 2.35 : q.y + 1.9, s = typeof toScreen === 'function' ? toScreen(q.x, top, q.z) : null;
  if (s && m > 1.6) { E.m.classList.remove('hidden'); E.m.style.transform = 'translate(' + s[0].toFixed(1) + 'px,' + s[1].toFixed(1) + 'px) scale(' + Math.max(.55, Math.min(1.15, 9 / Math.max(4, m))).toFixed(2) + ')'; }
  else E.m.classList.add('hidden');
  /* chevrons on the ground, from your feet toward the lead */
  const K = E.g.children, ux = (q.x - P.x) / (m || 1), uz = (q.z - P.z) / (m || 1), phase = S.reduce ? 0 : (performance.now() / 1000 * .8) % 1;
  for (let i = 0; i < K.length; i++) {
    const k = K[i], d = 1.9 + (i + phase) * 1.35;
    if (m < 3.2 || d > m - 1.4) { k.style.display = 'none'; continue; }
    const x = P.x + ux * d, z = P.z + uz * d, sy = (typeof surfY === 'function' && surfY(x, z)) || groundY(Math.floor(x), Math.floor(z)) + 1;
    const a = toScreen(x, sy + .04, z), b = toScreen(x + ux * .5, sy + .04, z + uz * .5);
    if (!a || !b || a[1] < innerHeight * .4 || Math.abs(rel) > 100) { k.style.display = 'none'; continue; } /* 119.8: ground chevrons never float in the sky or point behind you */
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI + 135, sc = Math.max(.35, Math.min(1.4, 3.2 / d));
    const fade = Math.min(1, (d - 1.9) / 1.2) * Math.min(1, (m - 1.4 - d) / 2);
    k.style.display = 'block'; k.style.opacity = Math.max(0, fade).toFixed(2);
    k.style.transform = 'translate(' + a[0].toFixed(1) + 'px,' + a[1].toFixed(1) + 'px) rotate(' + ang.toFixed(1) + 'deg) scale(' + sc.toFixed(2) + ')';
  }
}
{  HH.on("tick:filter",function(r,dt){ try { guideTick837(); } catch (err) { logErr && logErr(err && err.message, 'guide837'); } return r; },{id:"tick@v101:19065",owner:"lead",order:19065,stage:"tick#25",direct:null}); }
{ const st = document.createElement('style'); st.textContent = `
#compass837{position:fixed;z-index:6;top:calc(env(safe-area-inset-top,0px) + 8px);left:50%;transform:translateX(-50%);width:min(34vw,440px);height:46px;pointer-events:none;font:600 15px/1 Georgia,'Times New Roman',serif;color:#f1e3bf;text-shadow:0 1px 3px #000}
#compass837.hidden,#mark837.hidden{display:none}
#compass837 .strip{position:absolute;left:0;right:0;top:0;height:26px;border-bottom:1.5px solid #d9b45a;background:linear-gradient(90deg,transparent,#0c0a0899 15%,#0c0a0899 85%,transparent)}
#compass837 .strip b{position:absolute;top:6px;transform:translateX(-50%);letter-spacing:.06em}
#compass837 .strip b.m{font-size:12px;opacity:.85;top:8px}
#compass837 .strip i.d{position:absolute;top:2px;width:15px;height:15px;margin-left:-7.5px;transform:rotate(45deg);border:2.5px solid #f3c95c;background:#2a1f10;box-shadow:0 0 8px #f3c95caa}
#compass837 .strip i.d.edge{opacity:.6}
#compass837 .dist{position:absolute;top:28px;transform:translateX(-50%);font-size:16px;color:#f3c95c;white-space:nowrap}
#compass837 .tick{position:absolute;left:50%;top:22px;width:1.5px;height:6px;background:#d9b45a}
#mark837{position:fixed;z-index:4;left:0;top:0;pointer-events:none;margin:-17px 0 0 -17px}
#mark837 i{display:block;width:26px;height:26px;transform:rotate(45deg);border:3px solid #f6cf62;background:radial-gradient(circle,#fff3c4 0 18%,#c99a35 19% 34%,#2a1f10 35%);box-shadow:0 0 14px #f6cf62cc}
#chev837{position:fixed;inset:0;z-index:3;pointer-events:none}
#chev837 i{position:absolute;left:0;top:0;display:none;width:44px;height:44px;margin:-22px 0 0 -22px;border-left:9px solid #f6cf62;border-top:9px solid #f6cf62;box-sizing:border-box;transform-origin:50% 50%;filter:drop-shadow(0 0 6px #f6cf62aa)}
#qg837{position:fixed;z-index:5;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 14px);display:flex;align-items:center;gap:14px;max-width:min(38vw,440px);padding:7px 18px 8px 16px;border:1.5px solid #c9a24f;border-radius:16px;background:linear-gradient(180deg,#1d1710f2,#120e0af2);box-shadow:0 4px 18px #000a;pointer-events:none;color:#f3ead2}
#qg837.hidden{display:none}
#qg837 .d837{flex:none;width:20px;height:20px;transform:rotate(45deg);border:3px solid #f3c95c;background:radial-gradient(circle,#f3c95c 0 22%,transparent 23%)}
#qg837 span{display:flex;flex-direction:column;min-width:0}
#qg837 small{font:600 10.5px/1.3 system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#d9b45a;border-bottom:1px solid #d9b45a55;padding-bottom:3px;margin-bottom:3px}
#qg837 b{font:400 16px/1.25 Georgia,'Times New Roman',serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
body.cmp837 #storyNav69{display:none!important}
body.night831 #compass837 .strip{border-color:#c4553a}
body.cmp837 #toast{max-width:min(300px,31vw)!important}
`; document.head.appendChild(st); }
/* ---------- a story that is always clear (owner, 6 November: "make sure the story is very guided so people
   don't feel lost") ----------
   1. The objective card: the current First Light step and the one concrete thing to do next, always on screen
      while you play (top left, the owner's notebook look). It uses the campaign's own live wording (nextStep70),
      so it is never out of date with the notebook.
   2. The guide follows the step, not just the chapter: before the first night it points at Gil (or Diego) until
      you carry three logs, then at Willa's door; it points at the tally, the parcel, Fray, and the lit homes as
      each becomes the next thing. A lead you chose yourself from the journal or notebook always wins until you
      reach it. */
function stepTarget837() {
  if (typeof campaignOn70 !== 'function' || !campaignOn70() || CAMP70.complete) return null;
  /* v108 claudeA: the Dark Path marks the house to take, then yours */ { const d = darkTarget108(); if (d !== undefined) return d; }
  const s = campaignStage70(), r = CAMP70.repair, q = CAMP70.supper, c = CAMP70.case;
  const at = (p, title) => p ? { x: p.cx ?? p.x, y: p.y, z: p.cz ?? p.z, title, person: p.v ? uid68(p) : 0 } : null;
  if (s === 'door') {
    if (r.held || (inv.log || 0) >= 3) return at(campaignHome70(0)?.door, /* v105 bea: button words */ beaLabel105('guide.door'));
    const gil = campaignPerson70('Gil'), diego = campaignPerson70('Diego');
    if (gil && CAMP70.gil.wood > 0 && law.purse >= 3) return at(gil, /* v105 bea: button words */ beaLabel105('guide.gil'));
    if (diego) return at(diego, /* v105 bea: button words */ beaLabel105('guide.diego'));
    return at(campaignHome70(0)?.door, 'Willa’s door');
  }
  if (s === 'fight') { /* v106 sol: the marker sits on Ivo in the lane */ const ivo = ivo106(); return ivo ? at(ivo, talkLabel105('guide.ivo')) : null; }
  if (s === 'supper') return at(q, 'The first supper');
  if (s === 'count') return at(CAMP70.desk, 'The provision tally');
  if (s === 'investigation') { if (c?.clues?.parcel && c.cache) return at(c.cache, 'The tied parcel'); return at(CAMP70.desk, 'The provision chest · ask who was near'); }
  if (s === 'chronicle') { const fray = campaignPerson70('Fray Tomás'); return fray && !CAMP70.chronicle ? at(fray, 'Fray Tomás · the account') : at(CAMP70.desk, 'Fray’s account on the chest'); }
  if (s === 'morning') { const h = (CAMP70.homes || []).find(h => h.lit && !h.ruined) || campaignHome70(0); return at(h?.door, 'Keep the lights through the night'); }
  return null;
}
let stepT837 = 0;
function storyGuide837(dt) {
  stepT837 -= dt; if (stepT837 > 0) return; stepT837 = 1;
  const want = stepTarget837(); if (!want) return;
  const cur = NAV69.target;
  if (cur && cur.chosen71 && !cur.auto837 && Math.hypot(P.x - cur.x, P.z - cur.z) > 3) return;
  if (!cur || cur.title !== want.title || !cur.auto837) NAV69.target = Object.assign(want, { auto837: true });
}
function objectiveTick837() {
  let el = $('#obj837');
  if (!el) { el = document.createElement('div'); el.id = 'obj837'; el.className = 'hidden'; el.innerHTML = '<small></small><b></b><p></p>'; document.body.appendChild(el); }
  const on = typeof campaignOn70 === 'function' && campaignOn70() && !CAMP70.complete && guideShow837() && !document.body.classList.contains('lawOn');
  el.classList.toggle('hidden', !on); document.body.classList.toggle('obj837', on); if (!on) return;
  /* v108 claudeA: on the Dark Path the card shows its own list ([DARK v108]) */ if (darkObjective108(el)) return; el.classList.remove('dark108');
  const s = campaignStage70();
  const titles = /* v105 bea: chapter titles, one copy */ new Proxy({}, { get: (o, k) => beaLabel105('chapter.' + String(k)) });
  const key = s + '|' + nextStep70(s);
  if (el.dataset.k === key) return; el.dataset.k = key;
  el.querySelector('small').textContent = 'First Light · Valle de la Ceniza';
  el.querySelector('b').textContent = titles[s] || '';
  el.querySelector('p').textContent = nextStep70(s);
}
{  HH.on("tick:filter",function(r,dt){ try { storyGuide837(dt || .016); objectiveTick837(); } catch (err) { logErr && logErr(err && err.message, 'story837'); } return r; },{id:"tick@v101:19138",owner:"lead",order:19138,stage:"tick#25",direct:null}); }
{ const st = document.createElement('style'); st.textContent = `
#obj837{position:fixed;z-index:6;left:max(12px,env(safe-area-inset-left));top:calc(max(10px,env(safe-area-inset-top)) + 4px);width:min(300px,34vw);box-sizing:border-box;padding:9px 12px 10px;border:1.5px solid #c9a24f;border-radius:12px;background:linear-gradient(180deg,#1d1710ee,#120e0aee);color:#efe4c8;font-family:Georgia,'Times New Roman',serif;pointer-events:none;box-shadow:0 4px 16px #0009}
#obj837.hidden{display:none}
#obj837 small{display:block;font:600 10px/1.3 system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#d9b45a}
#obj837 b{display:block;font-weight:400;font-size:15px;line-height:1.25;margin:3px 0 4px;color:#fff3d6}
#obj837 p{margin:0;font-size:12.5px;line-height:1.35;color:#e2d5b6;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
body.obj837 #toast{top:calc(max(10px,env(safe-area-inset-top)) + 132px)!important}
`; document.head.appendChild(st); }
/* test and review hooks (the game's code lives in one script scope; tests reach it through these) */
try { window.HH837 = { follow(name) { const e = villagers().find(v => v.v.name === name); if (!e) return false; NAV69.target = { x: e.x, y: e.y, z: e.z, title: name, person: uid68(e) }; return true; }, followAt(x, z, title) { NAV69.target = { x, z, y: groundY(Math.floor(x), Math.floor(z)) + 1, title }; return true; },
  get hop() { return typeof HOP837 !== 'undefined' ? HOP837 : null; }, get theft() { return THEFT837; }, islandLaw: () => islandLaw837(), steal: p => steal837(p), stealable: p => stealable837(p), objActs: () => objActs837().map(x => x.a.n), ptick: () => { promptTick70(); return [...document.querySelectorAll('#pr70 .row')].map(r => r.textContent); }, ctx: () => { const c = promptContext70(); return c && c.rows.map(r => r[0] + ':' + String(r[1]).replace(/<[^>]+>/g, '') + ':' + (r[3] || '')); }, focus: () => ({ l2: !!PAD.l2Was, f: objFocus837(!!PAD.l2Was), gate: typeof gate72Reason === 'function' ? gate72Reason() : null, menu: inMenu, eng: !!CB.engaged, bow: typeof cbBow === 'function' && cbBow() }), dispatch: sev => { lawWanted(false); lawDispatch(sev || 2, lawPost(P), { x: P.x, z: P.z }); return lawCops().length; }, defenders: () => lawCops().filter(e => e.isl837).map(e => [e.v.name, e.isl837]) }; } catch (_) {}

