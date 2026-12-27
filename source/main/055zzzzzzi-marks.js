/* =====================================================================================================================
   055zzzzzzi MARK16 (HH.mark16): blood stays on the thing it landed on, and people see it.
   What: every top and skirt of Lisuna's keeps its own blood. She takes a stained top off and its stains go on the peg with it; the clean one she puts on is clean.
   What she does puts it there: dressing a goat reddens her hands, her lap and the front of what she wears, and a man's blood lands where 055zzzzzh throws it.
   It comes out in water, best while it is fresh: at the spring or the sea she kneels and scrubs. Old blood leaves a brown shadow in cloth, less in leaves, which are slick.
   People ask. Whoever sees it stops, looks at it and says so, once for a stain. She can tell the truth, say something else, or say nothing, and they remember which:
   Oren counts his goats, Dara knows how blood lies when somebody was standing, so neither takes "goat" for an answer when it was not one.
   She can take the clothes off and leave them on their pegs. Then nobody on the path asks, and her mother may find them.
   Why: Jessie, 25 Dec 2026, on the question card about blood on her clothes: "People ask, and she can hide it (Recommended)": tell the truth, lie, wash it out in the spring or the sea, or
   change and leave them in the closet where somebody might find them. 26 Dec: "the caption should only be what they're saying": nobody tells what the picture shows.
   Research: docs/CLOTHING.md, "Blood on them". [S] fresh blood rinses out, dried blood binds to the fibre and leaves a mark. [G] how much is left on hide, leaf and rush; the hours; every number.
   How: one map of blood a person (055zzzzzg). The squares of it that each garment covers are read once from the garment's own points, the way the skin shader reads them. Changing cuts
   those squares out and puts the other garment's in. A stained garment on its peg shows its own map.
   Frame rules: the squares are read when she first has blood on her; nothing is made in a frame; the stain is added up twice a second; at most five maps for the pegs, and only for what is stained and hangs.
   Saves: marks16 { palm, hide, ... : [day, picture] , said, how }, optional.
   ===================================================================================================================== */
const MARK16 = (() => {
  'use strict';
  const C = CLOTHES16, K = CLOSET16, B = HH.blood16, N = 256, CELLS = N * N;
  /* which pieces a garment is, and where its points are: 1 = the new things, 0 = the old outfit. keep: how much of an old stain water leaves in it [G] */
  const G = {
    palm: { slot: 'top', id: 'palm', parts: [['palm', 1]], keep: .10, peg: ['palm'] }, hide: { slot: 'top', id: 'hide', parts: [['hide', 1]], keep: .22, peg: ['hide'] }, oldtop: { slot: 'top', id: 'old', parts: [['oldtop', 0], ['oldflap', 0]], keep: .34, peg: ['oldtop'] },
    short: { slot: 'skirt', id: 'short', parts: [['skirt', 1], ['sash', 1]], keep: .16, peg: ['short'] }, oldskirt: { slot: 'skirt', id: 'old', parts: [['oldskirt', 0], ['oldsash', 0]], keep: .34, peg: ['oldskirt'] } }, NAMES = Object.keys(G);
  const M = { on: true, err: null, ready: false, soil: { all: 0, top: 0, skirt: 0, arms: 0 }, how: null, said: {}, kept: {}, found: 0, open: null, made: 0, G }, err = (x, w) => { M.err = w + ': ' + String(x && x.stack || x).slice(0, 260); };
  /* who she is: in a scene of hers the player is somebody else for a while and she is one of the people in it, so she is remembered from her own hours */
  let HER = null; const dna = () => { try { const d = playerDNA(); if (d && d.castId === 'orig.lisuna') HER = d; } catch (_) {} return HER; }, me = () => { const d = dna(); return d ? d.uid : null; }, hers = () => !!dna() && document.body.classList.contains('lisuna16');
  const worn = slot => slot === 'top' ? C.st.top === 'old' ? 'oldtop' : C.st.top : C.st.skirt === 'old' ? 'oldskirt' : 'short', rec = () => { const u = me(); return u == null ? null : B.by.get(u) || null; };

  /* ---------- 1. the squares of the map each garment covers ---------- */
  let asked = false;
  function load() {
    if (asked || !C.ready) return; asked = true; const root = (typeof LISUNA_BODY !== 'undefined' && LISUNA_BODY.root) || 'characters/lisuna/', get = u => fetch(root + u).then(r => { if (!r.ok) throw Error(u + ' ' + r.status); return r; });
    get('wear.json').then(r => r.json()).then(J => Promise.all([J, get('wear.bin?' + J.pic).then(r => r.arrayBuffer()), get('clothes.bin').then(r => r.arrayBuffer())])).then(([J, bin, was]) => {
      const I = new Uint16Array(bin, J.points * 32), F = new Float32Array(bin, 0, J.points * 8), U = new Uint8Array(bin, 0, J.points * 32), old = { F: new Float32Array(was), U: new Uint8Array(was) }, O = LISUNA_BODY.origins;
      const kOf = 1 / ((bodyDims(dna(), 18).H || 1.6) / 1.75), REG = B.REG, lo = new Float32Array(6 * 128), hi = new Float32Array(6 * 128), at = [0, 0, 0];
      /* the same sum the skin shader does (055zzzzzg, wqSet and bmUV): which part, how far round, how far down */
      const cell = (x, y, z, b) => { let p, a, c; if (b < 2 || b > 10 && b < 15 || b === 16 || b === 17) { p = 0; a = O[0]; c = O[14]; } else if (b < 7 || b > 17 && b < 22 || b > 25) { p = x < 0 ? 2 : 3; a = O[x < 0 ? 3 : 5]; c = O[x < 0 ? 19 : 21]; } else { p = x < 0 ? 4 : 5; a = O[x < 0 ? 7 : 9]; c = O[x < 0 ? 22 : 24]; }
        const d = a[1] - c[1], t = Math.abs(d) < .01 ? 0 : Math.min(1, Math.max(0, (a[1] - y) / d)), qx = x - (a[0] + (c[0] - a[0]) * t), qz = z - (a[2] + (c[2] - a[2]) * t), R = REG[p]; at[0] = p; at[1] = Math.min(R.w - 1, Math.max(0, Math.floor((Math.atan2(qx, -qz) / (2 * Math.PI) + .5) * R.w))); at[2] = Math.min(R.h - 1, Math.max(0, (R.t - (y - a[1]) * kOf) / R.r * R.h)); };
      for (const n of NAMES) { const g = G[n]; lo.fill(1e9); hi.fill(-1e9);
        for (const [q, mine] of g.parts) { const [from, count] = (mine ? J.parts : J.oldparts)[q], first = mine ? from : from + J.indices, src = mine ? { F, U } : old; for (let k = 0; k < count; k++) { const i = I[first + k], b = src.U[i * 32 + 24]; cell(src.F[i * 8], src.F[i * 8 + 1], src.F[i * 8 + 2], b); const c = at[0] * 128 + at[1]; if (at[2] < lo[c]) lo[c] = at[2]; if (at[2] > hi[c]) hi[c] = at[2]; } }
        /* round each part, from its top edge to its hem; a narrow gap between two points is not a gap in the cloth */
        const L = []; for (let p = 0; p < 6; p++) { const R = REG[p]; for (let c = 0; c < R.w; c++) { let a = lo[p * 128 + c], z = hi[p * 128 + c]; for (let k = 1; a > z && k < 4; k++) { const l = p * 128 + (c + R.w - k) % R.w, r = p * 128 + (c + k) % R.w; if (lo[l] <= hi[l]) { a = lo[l]; z = hi[l]; } else if (lo[r] <= hi[r]) { a = lo[r]; z = hi[r]; } } if (a > z) continue; for (let y = Math.floor(a); y <= Math.ceil(z) && y < R.h; y++) L.push((R.y + y) * N + R.x + c); } }
        g.cells = Uint16Array.from(L); }
      M.ready = true; sum();
    }).catch(x => { asked = false; err(x, 'points'); });
  }

  /* ---------- 2. taking it off and putting it on ---------- */
  const now = () => HH.wounds16.now();
  /* out of the map, into the garment: dry blood, drops, and the day it happened */
  function lift(n) {
    const g = G[n], r = rec(); if (!g.cells || !r) return; B.settle(r); const px = r.px, L = g.cells; let any = 0; for (let i = 0; i < L.length; i++) { const j = L[i] * 4; if (px[j] > 5 || px[j + 2] > 8) { any = 1; break; } }
    if (!any) { delete M.kept[n]; return; } const k = M.kept[n] || (M.kept[n] = { v: new Uint8Array(L.length * 2), day: 0, tex: null }); let newest = 0; for (let i = 0; i < L.length; i++) { const j = L[i] * 4; k.v[i * 2] = px[j]; k.v[i * 2 + 1] = px[j + 2]; if (px[j] > 5 && px[j + 3] > newest) newest = px[j + 3]; px[j] = px[j + 1] = px[j + 2] = 0; }
    k.day = r.base + newest / 40; k.how = M.how; k.dirty = true; r.d0 = 0; r.d1 = N - 1;
  }
  function wear(n) {
    const g = G[n], k = M.kept[n]; if (!g.cells) return; let r = rec(); if (!k && !r) return; if (!r) { const D = bodyDims(dna(), 18); r = B.rec(me(), D, true); if (!r) return; r.base = k.day; }
    B.settle(r); const px = r.px, L = g.cells, st = k ? Math.min(255, Math.max(0, Math.round((k.day - r.base) * 40))) : 0; for (let i = 0; i < L.length; i++) { const j = L[i] * 4; px[j] = k ? k.v[i * 2] : 0; px[j + 1] = 0; px[j + 2] = k ? k.v[i * 2 + 1] : 0; px[j + 3] = st; } r.d0 = 0; r.d1 = N - 1; if (k) { if (k.how) M.how = k.how; if (k.tex) gl.deleteTexture(k.tex); delete M.kept[n]; }
  }
  { const w0 = C.wear; C.wear = function (top, skirt) {
    const a = worn('top'), b = worn('skirt'); if (M.on && M.ready && hers()) { try { const c = top && C.TOPS[top] ? top === 'old' ? 'oldtop' : top : a, d = skirt && C.SKIRTS[skirt] ? skirt === 'old' ? 'oldskirt' : 'short' : b; if (c !== a) lift(a); if (d !== b) lift(b); const r = w0.apply(this, arguments); if (c !== a) wear(c); if (d !== b) wear(d); M.made++; sum(); return r; } catch (x) { err(x, 'change'); } } return w0.apply(this, arguments); }; }

  /* ---------- 3. how much shows ---------- */
  function amount(px, L, step) { let s = 0, n = 0; for (let i = 0; i < L.length; i += step) { const j = L[i] * 4, v = Math.max(px[j], px[j + 1], px[j + 2] * .8); if (v > 12) s += Math.min(1, v / 80); n++; } return n ? s / n : 0; }   /* cloth begins to show at a twentieth and is dark at a third (055zzzzzg) */
  function arms(r) { let s = 0, n = 0; for (let ri = 2; ri < 4; ri++) { const R = B.REG[ri]; for (let y = R.h >> 1; y < R.h; y += 3) for (let c = 0; c < R.w; c += 3) { const j = ((R.y + y) * N + R.x + c) * 4, v = Math.max(r.px[j], r.px[j + 1], r.px[j + 2] * .5); if (v > 9) s += Math.min(1, v / 26); n++; } } return s / n; }   /* skin holds far less, and shows it sooner */
  function sum() {
    const q = M.soil, r = rec(); if (!r || !M.ready) { q.all = q.top = q.skirt = q.arms = 0; return q; } q.top = amount(r.px, G[worn('top')].cells, 3); q.skirt = amount(r.px, G[worn('skirt')].cells, 3); q.arms = arms(r); q.all = q.top + q.skirt + q.arms * .7; return q;
  }
  const SEEN = .035;   /* [G] about a hand's breadth of it on one garment */

  /* ---------- 4. what puts it there ---------- */
  const PI = Math.PI;
  /* a goat opened on the ground between her knees: both hands and wrists, the lap, a wiped palm on the hip, drops up the front */
  function goat(k = 1) {
    const u = me(); if (u == null || !hers()) return false; const D = bodyDims(dna(), 18), r = B.rec(u, D, true); if (!r) return false; load(); const R = r.K, Q = Math.random;
    for (const p of [3, 5]) { B.smear(r, p, -.50 * R, 0, .10 * R, PI, .50 * k, true); B.smear(r, p, -.36 * R, p === 3 ? .5 : -.5, .09 * R, .9, .22 * k, true); for (let i = 0; i < 7; i++) B.speck(r, p, (-.16 - .3 * Q()) * R, (Q() - .5) * 3, 1 + 5 * Q()); }
    /* the lap she had it against, the hip she wipes a palm on, a forearm drawn across under the ribs, what soaked in where she held it to her, and drops */
    B.smear(r, 0, .02 * R, .22, .13 * R, .60, .85 * k, true); B.smear(r, 0, .05 * R, 1.25, .08 * R, .32, .85 * k, true); B.smear(r, 0, .375 * R, -.12, .045 * R, .66, .75 * k, true); B.smear(r, 0, .43 * R, .32, .06 * R, .24, .7 * k, false);
    for (const p of [7, 9]) B.smear(r, p, -.07 * R, p === 7 ? .25 : -.25, .10 * R, .60, .8 * k, true);
    for (let i = 0; i < 7; i++) B.pour(r, 0, (.06 - .14 * Q()) * R, (Q() - .4) * .9, 110 + 150 * Q(), 2.6); for (let i = 0; i < 4; i++) B.pour(r, 0, (.36 + .09 * Q()) * R, (Q() - .4) * .7, 50 + 80 * Q(), 1.7);
    for (let i = 0; i < 44; i++) B.speck(r, 0, (-.12 + .68 * Math.pow(Q(), 1.4)) * R, (Q() - .5) * 1.6, 1 + 8 * Q() * Q()); for (const p of [7, 9]) for (let i = 0; i < 5; i++) B.speck(r, p, (-.05 - .3 * Q()) * R, (Q() - .5) * 1.6, 1 + 6 * Q());
    came('goat'); return true;
  }
  /* one carried home over the shoulders: what still runs out of it goes down her back, over one shoulder and the arm that holds its legs. Heavier the bigger it is [G] */
  function shoulders(k = 1) {
    const u = me(); if (u == null || !hers()) return false; const D = bodyDims(dna(), 18), r = B.rec(u, D, true); if (!r) return false; load(); const R = r.K, Q = Math.random;
    B.smear(r, 0, .47 * R, 2.35, .06 * R, .62, .62 * k, true); B.smear(r, 0, .41 * R, 1.75, .05 * R, .34, .45 * k, true); B.smear(r, 5, -.06 * R, .4, .07 * R, 1.2, .45 * k, true); B.smear(r, 5, -.46 * R, 0, .07 * R, PI, .26 * k, true);
    for (let i = 0; i < 5; i++) B.pour(r, 0, (.40 + .06 * Q()) * R, 2.0 + .9 * Q(), (90 + 130 * Q()) * k, 2.3); for (let i = 0; i < 16; i++) B.speck(r, 0, (.05 + .4 * Q()) * R, 1.7 + 1.4 * Q(), 1 + 6 * Q() * Q());
    came('goat'); return true;
  }
  /* what it was, for whoever asks: the worst of it is what she has to answer for */
  const HEAVY = { own: 1, goat: 2, man: 3 };
  function came(kind, who) { const a = M.how; if (!a || HEAVY[kind] >= HEAVY[a.k] || now() - a.day > .5) M.how = { k: kind, who: who || '', day: now(), n: (a ? a.n : 0) + 1 }; M.said = {}; M.found = 0; }
  HH.on('combat:kill', function (ev) { try { if (!M.on || !hers() || !document.body.classList.contains('lisuna16')) return; const t = ev && (ev.target || ev.victim); if (t && t.v) came('man', t.v.name); } catch (x) { err(x, 'kill'); } }, { id: 'claudeA/mark16:kill', owner: 'claudeA', order: 9152 });

  /* ---------- 5. water ---------- */
  /* fresh: nearly all of it. After some hours it has bound to the thread and stays as a shadow, less in what is slick. The plan is what there was and what there will be; every stroke goes a part of the way */
  function scrubPlan(all) {
    const r = rec(); if (!r || !M.ready) return null; B.settle(r); const px = r.px, was = px.slice(), to = new Uint8Array(px.length), old = Math.min(1, Math.max(0, (now() - r.base - .12) / .5)); to.set(px);
    for (let i = 0; i < CELLS; i++) to[i * 4] = to[i * 4 + 1] = to[i * 4 + 2] = 0; if (!all) for (const g of [G[worn('top')], G[worn('skirt')]]) { const k = .04 + (g.keep - .04) * old, L = g.cells; for (let i = 0; i < L.length; i++) { const j = L[i] * 4; to[j] = was[j] * k | 0; to[j + 2] = was[j + 2] * k * .5 | 0; } }
    return { was, to };
  }
  function scrub(plan, u) { const r = rec(); if (!r || !plan) return; const px = r.px, a = plan.was, b = plan.to, k = u * (2 - u); for (let i = 0; i < px.length; i++) if ((i & 3) !== 3) px[i] = a[i] + (b[i] - a[i]) * k | 0; r.d0 = 0; r.d1 = N - 1; r.wet = 1; }
  function washed() { sum(); if (M.soil.all < SEEN) { M.said = {}; M.how = null; } return M.soil.all; }
  function wash(all) { const was = M.soil.all, p = scrubPlan(all); if (!p) return 0; scrub(p, 1); washed(); return was - M.soil.all; }
  /* everything of hers, by somebody who knows how (Nessa) */
  function allClean() { wash(true); for (const n of NAMES) { const k = M.kept[n]; if (k && k.tex) gl.deleteTexture(k.tex); delete M.kept[n]; } M.how = null; M.said = {}; sum(); }

  /* ---------- 6. on their pegs ---------- */
  function paint(n) {   /* a map of its own, made when it is first hung up stained */
    const k = M.kept[n]; if (!k) return null; if (k.tex && !k.dirty) return k; const px = new Uint8Array(CELLS * 4), L = G[n].cells; for (let i = 0; i < L.length; i++) { const j = L[i] * 4; px[j] = k.v[i * 2]; px[j + 2] = k.v[i * 2 + 1]; }
    if (!k.tex) k.tex = gl.createTexture(); B.fill(k.tex, px); k.dirty = false; return k;
  }
  { const h0 = C.hang; C.hang = function (pr, what) {
    let b = false; if (M.on && M.ready) for (const n of NAMES) if (G[n].peg[0] === what && M.kept[n]) { try { const k = paint(n), D = bodyDims(dna(), 18); B.hang(pr, k.tex, D, (now() - k.day) * 40); b = true; } catch (x) { err(x, 'peg'); } } if (!b && pr.u.uBm) gl.uniform4f(pr.u.uBm, 0, 1, 0, 0);
    try { return h0.apply(this, arguments); } finally { if (b) B.unhang(pr); } }; }

  /* what each square is made of, for the way blood runs and soaks (055zzzzzg): her own things, where the body's own list only knows skin. 1 woven, 2 hide, 4 leaf and rush */
  const MADE = { palm: 4, hide: 2, oldtop: 1, short: 4, oldskirt: 4 };
  M.mats = (u, mf) => { if (!M.ready || u !== me() || !hers()) return; for (const n of [worn('skirt'), worn('top')]) { const L = G[n].cells, c = MADE[n]; for (let i = 0; i < L.length; i++) mf[L[i]] = c; } };
  Object.assign(M, { who: dna, load, lift, wear, sum, goat, shoulders, came, wash, allClean, scrubPlan, scrub, washed, paint, worn, SEEN, now, HEAVY });
  try {
    HH.on('extSave:filter', d => { try { if (!d) return d; const o = {}; let any = 0; for (const n of NAMES) { const k = M.kept[n]; if (!k) continue; const px = new Uint8Array(CELLS * 4), L = G[n].cells; for (let i = 0; i < L.length; i++) { px[L[i] * 4] = k.v[i * 2]; px[L[i] * 4 + 2] = k.v[i * 2 + 1]; } const s = B.pack({ px, q: null }); if (s) { o[n] = [+k.day.toFixed(3), s, k.how || null]; any = 1; } } if (M.how) { o.how = M.how; any = 1; } if (Object.keys(M.said).length) o.said = M.said; if (M.found) o.found = M.found; if (any) d.marks16 = o; else delete d.marks16; } catch (x) { err(x, 'save'); } return d; }, { id: 'extSave@mark16', owner: 'claudeA', order: 99568 });
    const clean = () => { HER = null; for (const n of NAMES) if (M.kept[n] && M.kept[n].tex) gl.deleteTexture(M.kept[n].tex); M.kept = {}; M.how = null; M.said = {}; M.found = 0; M.wait = null; };
    HH.on('extLoad:after', d => { try { clean(); const o = d && d.marks16; if (!o || typeof o !== 'object') return; M.wait = o; if (o.how && HEAVY[o.how.k]) M.how = { k: o.how.k, who: String(o.how.who || ''), day: +o.how.day || 0, n: +o.how.n || 1 }; if (o.said && typeof o.said === 'object') M.said = o.said; M.found = o.found ? 1 : 0; load(); if (M.ready) unpack(); } catch (x) { err(x, 'load'); } }, { id: 'extLoad@mark16', owner: 'claudeA', order: 99569 });
    HH.on('startGame:before', clean, { id: 'startGame@mark16', owner: 'claudeA', order: 99570 });
  } catch (x) { err(x, 'hooks'); }
  function unpack() { const o = M.wait; M.wait = null; if (!o) return; for (const n of NAMES) { const q = o[n]; if (!Array.isArray(q) || typeof q[1] !== 'string') continue; const t = { px: new Uint8Array(CELLS * 4) }; B.unpack(t, q[1], 0); const L = G[n].cells, v = new Uint8Array(L.length * 2); for (let i = 0; i < L.length; i++) { v[i * 2] = t.px[L[i] * 4]; v[i * 2 + 1] = t.px[L[i] * 4 + 2]; } M.kept[n] = { v, day: +q[0] || 0, how: q[2] || null, tex: null, dirty: true }; } }
  M.unpack = unpack;
  /* twice a second, in her own hours */
  let acc = 0; M.tick = dt => { if (!M.on || !hers()) return; if ((acc += dt) < .5) return; acc = 0; try { if (rec()) load(); if (M.ready && M.wait) unpack(); sum(); if (!rec() && !Object.keys(M.kept).length) M.how = null; } catch (x) { err(x, 'tick'); } };
  if (typeof window !== 'undefined') window.MARK16 = M; HH.mark16 = M; return M;
})();
