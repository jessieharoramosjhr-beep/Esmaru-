/* BODYPARTS16: any part of a body from any of our finished models, and sliders on every part.
   What: ten parts (neck, shoulders and back, rib cage and chest, arms, belly, waist, hips, seat, thighs, calves). Each can be a person's own or be taken from
   any of the models with today's realism: Lisuna and Mateo too, with their thin, starved, strong and heavy bodies, thirty-six bodies in all. Whatever was
   chosen, every part keeps sliders of its own: how wide, how much fat, how much muscle; and the arms a length. The page Body of the character creator
   (PAGES16, 055zzz7i) shows it; people the game makes up get a mix of parts nobody else has.
   Why: Jessie, 28 Dec 2026: "All body types should be on there including lisunas and Mateo's (all models that have the realism update) and in customization the
   different parts should also be interchangeable such as the hips and the rib cage, and shoulders , etc", "And the sliders to customize".
   How: characters/bodies/bodies.bin holds each model's body as flesh on the game's own coarse body: how far each of its points stands from the plain body of that
   sex once the model has been laid on that body's joints (tools/creator/bodies, within 0.1 mm of the model for half its skin, 0.9 mm for nine tenths). The coarse
   body is only the frame the parts hang on: height, hunger, age, clothes and every movement already work on it. How far out the shoulders and hip joints stand is
   kept apart, because those move the skeleton as well. So a part is flesh and width; how tall somebody is and how long the legs are stays with their own sliders.
   The breasts are a part inside the rib cage (bp.bust): without a choice of their own they come with it. What counts as breast is what the shape line for a fuller one moves.
   The parts are blended over the same soft masks as fat and muscle (BODYCOMP16, 055zzi), so none leaves a seam.
   A man who takes a part from a woman, or the other way round, takes the whole shape of it: the difference between the two plain bodies comes along.
   What they eat, carry and suffer still works on top: a part is where a body begins. Starving takes the flesh of a part with it.
   Who: adults. Under 18 no part is offered or drawn. The named people of the story keep their own bodies. No name is in the files or in a save: b01 and on.
   Saves: optional fields only: bp { part: body }, bw [ten widths, .5 as it is], al (arm length, .5 as it is), bf (place and shape of the parts, BODYFORM16). An old save has none and is drawn as before.
   Cost: the file (600 KB) is fetched the first time somebody has a part or the page is opened; the shape is made once per change of a body (it is kept with
   mhbShape). The small pictures of the page are drawn a few a frame while it is open, and kept. Nothing per frame in play. Owner claude1. */
const BODYPARTS16 = (() => {
  const R = BODYCOMP16.R, NR = R.length, ROOT = 'characters/bodies/', clamp = (v, a, b) => v < a ? a : v > b ? b : v, sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const WORD = { neck: 'Neck', shoulders: 'Shoulders and back', arms: 'Arms', chest: 'Rib cage', bust: 'Breasts or chest', belly: 'Belly', waist: 'Waist', hips: 'Hips', buttocks: 'Seat', thighs: 'Thighs', calves: 'Calves' };
  const ORDER = ['neck', 'shoulders', 'chest', 'arms', 'waist', 'belly', 'hips', 'buttocks', 'thighs', 'calves'];
  /* every body there is: its number, woman or man, whose people, and - thin, + heavy, * strong for the second bodies of somebody. ONLY EVER ADD AT THE END: the numbers are in saves */
  const ALL = '01fk 02fk- 03fk+ 04mc 05mc- 06mc* 07mc+ 08fk 09fk 10fk 11fk 12fk 13fk 14fk 15fc 16mk 17mk 18mk 19mk 20mk 21mk 22mc 23mc 24mc 25mc 26mc 27mc 28mc 29fb 30fb 31fb 32fb 33mg 34mg 35mg 36mg'.split(' ').map(q => ({ id: 'b' + q.slice(0, 2), sex: q[2], people: { k: 'keilan', c: 'castilian', b: 'boats', g: 'granada' }[q[3]], state: { '-': 'thin', '+': 'heavy', '*': 'strong' }[q[4]] || '' }));
  /* the same people in the list of faces (tools/creator/kit.py): a parent of the cast gives their own body on */
  const OF_FACE = { g11: 'b01', g13: 'b04', g07: 'b09', g21: 'b10', g09: 'b11', g01: 'b12', g03: 'b13', g05: 'b14', g22: 'b15', g20: 'b16', g28: 'b17', g06: 'b18', g02: 'b19', g04: 'b20', g08: 'b21', g14: 'b22', g23: 'b23', g24: 'b24', g25: 'b25', g26: 'b26', g27: 'b27', g29: 'b28', g30: 'b29', g31: 'b30', g32: 'b31', g33: 'b32', g34: 'b33', g35: 'b34', g36: 'b35', g37: 'b36' };
  const api = { R, WORD, ORDER, ALL, OF_FACE, ready: false, error: null, list: [], made: 0 };
  let ID = null, WAY = null, FL = null, NF = 0, at = null, ask = null, PM = null;
  const sexOf = d => (d.frame ?? .5) < .5 ? 'f' : 'm';
  const adult = age => (age ?? 30) >= 18;
  /* what a person asks of this module; false for almost everybody */
  const wants = d => !!d && !!(d.bp || d.bw || d.al != null || d.bf);
  api.wants = wants;
  api.need = () => ask || (ask = (async () => {
    try {
      const J = await (await fetch(ROOT + 'bodies.json')).json(), B = await (await fetch(ROOT + 'bodies.bin')).arrayBuffer();
      mhbInit(); if (J.of !== MB.n) throw new Error('made for another body'); const n = J.n; NF = J.flesh; let o = 0;
      ID = new Uint16Array(B, o, n); o += n * 2; const q = new Int16Array(B, o, n * 2); o += n * 4; WAY = [new Float32Array(n), new Float32Array(n)];
      for (let k = 0; k < 2; k++) for (let i = 0; i < n; i++) WAY[k][i] = q[k * n + i] / 32767 * J.way;
      FL = J.bodies.map((b, k) => new Int16Array(B, o + k * NF * 6, NF * 3)); at = new Map(J.bodies.map((b, k) => [b.id, k])); api.all = J.bodies; api.list = J.bodies.filter(b => !b.id.startsWith('to-'));
      api.ready = true; api.error = null; redo();
    } catch (e) { api.error = String(e && e.message || e); ask = null; console.warn('body parts', e); }
    return api.ready;
  })());
  /* whoever was drawn before the file came is drawn again */
  function redo() { try { MBC.clear(); MBD.clear(); HU.cache.forEach(m => { try { disposeHumanMesh66(m); } catch (_) {} }); HU.cache.clear(); } catch (_) {} }

  /* the parts' own masks: as those of fat and muscle, but a rib cage goes all the way round. The back between waist and shoulder blades is counted with the shoulders there */
  function masks() {
    if (PM) return PM; const Mk = BODYCOMP16.masks(); if (!Mk) return null; const n = MB.n, J = MHB.J, hy = J.hpL[1], h = J.shL[1] - hy; PM = new Float32Array(Mk);
    for (let i = 0; i < n; i++) { const t = 1 - sm(.80, .94, (MB.pos[i * 3 + 1] - hy) / h), v = Mk[i * NR + 1] * t; if (MB.gc[i] > 1) continue; PM[i * NR + 1] -= v; PM[i * NR + 3] += v; }
    /* the round of the shoulder goes with the shoulders, not with the arm; and what lies under the navel with the belly, not with the waist */
    const ua = MHB.J.shL[1] - MHB.J.elL[1]; for (let i = 0; i < n; i++) { const o = i * NR, y = MB.pos[i * 3 + 1]; if (MB.gc[i] === 4) { const v = Mk[o + 2] * (1 - sm(.10, .52, (J.shL[1] - y) / ua)); PM[o + 2] -= v; PM[o + 1] += v; } else if (MB.gc[i] <= 1) { const v = PM[o + 5] * sm(-.1, .4, MB.pos[i * 3 + 2]) * (1 - sm(.5, 1.0, Math.abs(MB.pos[i * 3]))) * (1 - sm(.12, .3, (y - hy) / h)); PM[o + 5] -= v; PM[o + 4] += v; } }
    return PM;
  }
  let BM = null;      /* how much a point is breast, 0 to 1; a man's chest muscle lies there too */
  function bust() { if (BM) return BM; const M = masks(), T = MB.T['breast/maxcup-averagefirmness']; if (!M) return null; BM = new Float32Array(MB.n); if (!T) return BM; let top = 0; for (let j = 0; j < T.i.length; j++) top = Math.max(top, Math.hypot(T.o[j * 3], T.o[j * 3 + 1], T.o[j * 3 + 2])); for (let j = 0; j < T.i.length; j++) BM[T.i[j]] = sm(.06, .42, Math.hypot(T.o[j * 3], T.o[j * 3 + 1], T.o[j * 3 + 2]) / top); return BM; }
  const w4 = new Float32Array(NR), CX = new Float64Array(8 * 256 * 3), CG = { n: 0, a: null };
  /* the middle of a limb, or of the trunk, at each height: what a part is widened about */
  const limb = g => g === 4 || g === 5 || g === 6 ? 1 : g === 7 || g === 8 || g === 9 ? 2 : g === 2 ? 3 : 0;
  function middles(P) {
    const n = MB.n; if (!CG.a) CG.a = new Int32Array(n); CX.fill(0);
    for (let i = 0; i < n; i++) { const L = limb(MB.gc[i]), k = ((L * 2 + (L === 1 || L === 2 ? (P[i * 3] < 0 ? 1 : 0) : 0)) << 8) | clamp(Math.round(P[i * 3 + 1] * 5) + 128, 0, 255); CG.a[i] = k; CX[k * 3] += P[i * 3]; CX[k * 3 + 1] += P[i * 3 + 2]; CX[k * 3 + 2]++; }
  }
  /* called by BODYCOMP16 while a body is being made: P its points, J its joints */
  function shape(dn, age, Rs) {
    if (!wants(dn) || !adult(age)) return; if (!api.ready) { api.need(); if (!FL && dn.bp) return; }
    const M = masks(); if (!M) return; const P = Rs.P, J = Rs.J, n = MB.n, sex = sexOf(dn), gm = clamp(dn.frame ?? .5, 0, 1), left = 1 - .75 * clamp(dn.starve1 || 0, 0, 1);
    const y0 = Rs.y0 = new Float32Array(n); for (let i = 0; i < n; i++) y0[i] = P[i * 3 + 1];      /* where the neck begins is told from this, not from a shoulder that was put higher */
    let sh = 0, hp = 0;
    if (dn.bp && FL) {
      const by = new Map(); const put = (k, r, w) => { let a = by.get(k); if (!a) by.set(k, a = new Float32Array(NR + 1)); a[r] += w; const b = api.all[k]; if (r === 1) sh += b.sh * w; if (r === 6) hp += b.hp * w; };
      const Bm = bust();
      for (let r = 0; r <= NR; r++) { const k = at.get(r < NR ? dn.bp[R[r]] : dn.bp.bust || dn.bp.chest); if (k == null) continue; const b = api.all[k]; put(k, r, 1); const far = b.sex === 'm' ? 1 - gm : gm; if (b.sex !== sex && far > .02) put(at.get('to-' + sex), r, far); }
      for (const [k, a] of by) { const F = FL[k], s = api.all[k].s, bare = api.all[k].id.startsWith('to-') ? 1 : left;
        for (let j = 0; j < NF; j++) { const i = ID[j]; let w = 0; for (let r = 0; r < NR; r++) w += M[i * NR + r] * a[r]; if (Bm[i]) w += M[i * NR + 3] * Bm[i] * (a[NR] - a[3]); if (w < 1e-3) continue; w *= s * bare; P[i * 3] += F[j * 3] * w; P[i * 3 + 1] += F[j * 3 + 1] * w; P[i * 3 + 2] += F[j * 3 + 2] * w; } }
    }
    const bw = Array.isArray(dn.bw) && dn.bw.length === NR ? dn.bw : null;
    if (bw) {
      sh += (bw[1] - .5) * .60; hp += (bw[6] - .5) * .34; let any = 0; for (let r = 0; r < NR; r++) { w4[r] = (bw[r] - .5) * [.5, .16, .5, .36, .30, .44, .30, .30, .76, .70][r]; any += Math.abs(w4[r]); }
      if (any > .001) { middles(P); for (let i = 0; i < n; i++) { let w = 0; for (let r = 0; r < NR; r++) w += M[i * NR + r] * w4[r]; const g = MB.gc[i]; if (g === 6 || g === 9 || Math.abs(w) < 1e-4) continue; const k = CG.a[i] * 3, c = CX[k + 2]; if (c < 3) continue;
        const L = limb(g), t = MB.lt[i] / 1e4; if (g === 5 || g === 8) w *= 1 - sm(.7, .98, t); const x0 = L ? CX[k] / c : 0, z0 = CX[k + 1] / c; P[i * 3] = x0 + (P[i * 3] - x0) * (1 + w); P[i * 3 + 2] = z0 + (P[i * 3 + 2] - z0) * (1 + w * (L ? 1 : .55)); } }
    }
    if (FL || WAY) { if (Math.abs(sh) + Math.abs(hp) > 1e-3) for (let j = 0; j < ID.length; j++) { const i = ID[j], x = MB.pos[i * 3]; P[i * 3] += (x < 0 ? -1 : 1) * (Math.abs(WAY[0][j]) * sh + Math.abs(WAY[1][j]) * hp) * (Math.abs(x) < .15 ? Math.abs(x) / .15 : 1); }
      for (const s of ['L', 'R']) { const g = J['sh' + s][0] < 0 ? -1 : 1; for (const k of ['sh', 'el', 'wr']) if (J[k + s]) J[k + s][0] += g * sh; for (const k of ['hp', 'kn', 'an']) if (J[k + s]) J[k + s][0] += g * hp; } }
    if (dn.al != null && Math.abs(dn.al - .5) > .004) { const f = (dn.al - .5) * .16; for (let i = 0; i < n; i++) { const g = MB.gc[i]; if (g < 4 || g > 6) continue; const L = MB.pos[i * 3] > 0 === J.shL[0] > 0 ? 'L' : 'R', y0 = J['sh' + L][1], y1 = J['wr' + L][1]; P[i * 3 + 1] += (Math.max(P[i * 3 + 1], y1) - y0) * f * sm(.3, -.6, P[i * 3 + 1] - y0); }
      for (const s of ['L', 'R']) for (const k of ['el', 'wr']) if (J[k + s]) J[k + s][1] += (J[k + s][1] - J['sh' + s][1]) * f; }
    if (typeof BODYFORM16 !== 'undefined') BODYFORM16.apply(dn, age, Rs, M, bust());      /* where each part sits and what shape it has (055zzjd) */
    api.made++;
  }
  BODYCOMP16.parts = shape;

  /* where each part can be taken hold of: a point of the body itself, found once on the plain body, so the hand stays on the hip whatever is done to it. Metres, standing on the ground, looking towards -z;
     side 1 is the one on the right of the picture. false for what has no one place (arms move with the pose, a height is no part) */
  let PT = null; const PQ = { d: null, v: -1, u: null, a: 0, P: null };
  function points() {
    const M = masks(), B = bust(), P = MB.pos, n = MB.n; if (!M) return null; PT = {}; const rr = k => R.indexOf(k), mid = r => { let y = 0, w = 0; for (let i = 0; i < n; i++) { const q = M[i * NR + r]; if (q > .4 * top(r) && limb(MB.gc[i]) !== 1) { y += P[i * 3 + 1] * q; w += q; } } return y / (w || 1); };
    const find = (k, r, score, ok) => { const y0 = r == null ? 0 : mid(r); let b = -1, bs = -1e9; for (let i = 0; i < n; i++) { if (ok ? !ok(i) : M[i * NR + r] < .55 * top(r) || limb(MB.gc[i]) === 1) continue; const s = score(P[i * 3], P[i * 3 + 1] - y0, P[i * 3 + 2]); if (s > bs) { bs = s; b = i; } } if (b >= 0) PT[k] = b; };
    const across = (x, y) => x - Math.abs(y) * .9; find('neck', rr('neck'), across); find('shoulders', rr('shoulders'), (x, y) => x + y * .5, i => M[i * NR + 1] > .5 * top(1)); find('chest', rr('chest'), across); find('waist', rr('waist'), across); find('hips', rr('hips'), across); find('thighs', rr('thighs'), (x, y) => x - Math.abs(y) * 2.5); find('calves', rr('calves'), (x, y) => x - Math.abs(y - .6) * 2.5);
    find('belly', rr('belly'), (x, y, z) => z - Math.abs(x) * .4 - Math.abs(y) * .5); find('buttocks', rr('buttocks'), (x, y, z) => -z - Math.abs(x - .75) * .4); find('bust', null, (x, y, z) => x > 0 ? z : -1e6, i => B[i] > .8); return PT;
  }
  api.spot = (d, age, part, out, side) => {
    if (!mhbInit() || !(PT || points()) || PT[part] == null) return false; if (PQ.d !== d || PQ.v !== d._v || PQ.u !== d.uid) { const Q = mhbShape(d, age), D = bodyDims(d, age); if (!Q || !D) return false; PQ.d = d; PQ.v = d._v; PQ.u = d.uid; PQ.P = Q; PQ.a = D.H / (Q.J.head[1] + 1.515 - Q.foot); }   /* as 011 does: the head is a net of its own */
    const P = PQ.P.P, i = PT[part] * 3, s = PQ.a * HSC, w = s * .93; out[0] = -Math.abs(P[i]) * w * (side < 0 ? -1 : 1); out[1] = (P[i + 1] - PQ.P.foot) * s; out[2] = -P[i + 2] * w; return true;      /* the size the world draws people at (006, 009) */
  };

  /* ---------- to set and to read ---------- */
  api.take = (d, part, id) => { if (part === 'all') { if (!id) delete d.bp; else { d.bp = {}; for (const r of R) d.bp[r] = id; } } else { const b = Object.assign({}, d.bp || {}); if (id) b[part] = id; else if (part === 'bust' && b.chest) b.bust = 'own'; else delete b[part]; if (Object.keys(b).length) d.bp = b; else delete d.bp; } if (d.bp) api.need(); };
  api.from = (d, part) => { if (part === 'bust') { const v = d.bp && (d.bp.bust || d.bp.chest) || ''; return v === 'own' ? '' : v; } if (part !== 'all') return d.bp && d.bp[part] || ''; const v = R.map(r => d.bp && d.bp[r] || ''); return v.every(x => x === v[0]) ? v[0] : 'mixed'; };
  const ten = (d, key, r) => { const a = d[key]; return Array.isArray(a) && a.length === NR ? a[r] : .5; };
  const setTen = (d, key, r, v) => { const a = Array.isArray(d[key]) && d[key].length === NR ? d[key].slice() : R.map(() => .5); a[r] = +v.toFixed(3); if (a.every(x => Math.abs(x - .5) < .003)) delete d[key]; else d[key] = a; };
  api.slider = (d, part, what, v) => { const r = R.indexOf(part), key = { width: 'bw', fat: 'rf', muscle: 'rm' }[what]; if (r < 0 || !key) return .5; if (v !== undefined) setTen(d, key, r, v); return ten(d, key, r); };
  api.plain = d => { delete d.bp; delete d.bw; delete d.al; delete d.rf; delete d.rm; delete d.bf; };
  /* somebody's whole body as it is on them: what was chosen for the parts, and the weight, start from there */
  api.whole = (d, id) => { api.plain(d); api.take(d, 'all', id); if (id) { d.fat = d.baseFat = .35; d.fit = d.baseFit = .4; d.chest = d.hips = d.shoulders = .5; for (const k of ['starve1', 'bm16', '_s16', 'fatMap', 'musMap']) delete d[k]; d.fatMap = R.map(() => 1); d.musMap = R.map(() => 1); } };
  /* a mix nobody has yet: each part from somebody of the same sex, of their own people more often than not; the two sides of a joint from one person more often than not, as in a family */
  api.shuffle = (d, rnd = Math.random, people, sex) => { const L = ALL.filter(b => b.sex === (sex || sexOf(d)) && !b.state), own = L.filter(b => b.people === people), pick = l => l[Math.min(l.length - 1, (rnd() * l.length) | 0)]; const b = {}; let last = null; for (const r of ORDER) { if (!last || rnd() < .55) last = pick(own.length > 2 && rnd() < .85 ? own : L); b[r] = last.id; } d.bp = b; if (typeof BODYFORM16 !== 'undefined') { const f = BODYFORM16.some((sex || sexOf(d)) === 'f', rnd); if (f) d.bf = f; else delete d.bf; } return d; };
  /* a child of two people: a good half of the parts from the parent of the same sex, a few from the other one, the rest from people of the island; shown once they are eighteen.
     A parent of the cast gives what is on their own model. How wide each part was made goes on halfway. Nothing when neither parent has a shape of their own */
  const bodyFrom = p => { if (!p) return null; if (p.bp) return p.bp; let g = p.giver; try { if (!g && typeof HEIRFACE16 !== 'undefined' && HEIRFACE16.giverOf) g = HEIRFACE16.giverOf(p); } catch (_) {} const id = g && OF_FACE[g]; return id ? Object.fromEntries(R.map(r => [r, id])) : null; };
  api.child = (d, mo, fo, sex, rnd = Math.random) => { const same = bodyFrom(sex === 'f' ? mo : fo), other = bodyFrom(sex === 'f' ? fo : mo); if (!same && !other) return d; const mix = api.shuffle({ frame: sex === 'f' ? 0 : 1 }, rnd, 'keilan').bp, b = {}; for (const r of ORDER) { const q = rnd(); b[r] = q < .55 && same && same[r] || q > .85 && other && other[r] || mix[r]; } d.bp = b;
    const wa = mo && mo.bw, wb = fo && fo.bw; if (wa || wb) d.bw = R.map((_, i) => +(.5 + ((wa && wa[i] || .5) + (wb && wb[i] || .5) - 1) * .4).toFixed(3)); if (typeof BODYFORM16 !== 'undefined') { const f = BODYFORM16.child(sex === 'f' ? mo : fo, sex === 'f' ? fo : mo, sex === 'f', rnd); if (f) d.bf = f; } return d; };

  /* ---------- the choices of one part, in order of size, with an outline of each ---------- */
  const FROM_SIDE = { chest: 1, bust: 1, belly: 1, buttocks: 1 }, SPAN = { all: 16.6, neck: 5, shoulders: 6.6, chest: 6.4, bust: 5, arms: 8.2, waist: 6.2, belly: 6.2, hips: 6.6, buttocks: 6.8, thighs: 8.2, calves: 7.4 };
  /* how strongly the middle of each part is marked: hips and seat share theirs with their neighbours and never reach the full mark */
  let TOP = null; const top = r => { if (!TOP) { const M = masks(); TOP = new Float32Array(NR); for (let i = 0; i < MB.n; i++) if (MB.gc[i] < 10) for (let q = 0; q < NR; q++) TOP[q] = Math.max(TOP[q], M[i * NR + q]); } return TOP[r]; };
  let own1 = 0; const plainOf = {}, sizes = new Map(), pics = new Map(), jobs = []; let busy = 0;
  const copy = Rs => { const J = {}; for (const k in Rs.J) J[k] = Array.from(Rs.J[k]); return { P: Float32Array.from(Rs.P), J, foot: Rs.foot }; };
  /* somebody's whole body on the plain one of their sex: for the pictures and the measures only */
  function bodyOf(id) {
    const b = ALL.find(q => q.id === id); if (!b || !api.ready || !mhbInit()) return null; let B0 = plainOf[b.sex];
    if (!B0) { const one = R.map(() => 1); B0 = plainOf[b.sex] = copy(mhbShape({ uid: b.sex === 'f' ? -98761 : -98762, _v: 1, frame: b.sex === 'f' ? .04 : .96, height: .5, fat: .35, fit: .4, baseFat: .35, baseFit: .4, shoulders: .5, chest: .5, hips: .5, legs: .5, fatMap: one, musMap: one }, 30)); }
    const Rs = copy(B0), bp = {}; for (const r of R) bp[r] = id; shape({ frame: b.sex === 'f' ? 0 : 1, bp }, 30, Rs); return Rs;
  }
  /* how big each part of a body is: across from the front, or deep from the side for what is seen from there; one side only for arms and legs */
  function sizeOf(id) {
    let s = sizes.get(id); if (s) return s; const Rs = bodyOf(id); if (!Rs) return null; const M = masks(), P = Rs.P, n = MB.n; s = { all: 0 }; sizes.set(id, s);
    for (let r = 0; r < NR; r++) { const k = R[r], c = FROM_SIDE[k] ? 2 : 0, one = k === 'arms' || k === 'thighs' || k === 'calves'; let lo = 1e9, hi = -1e9, a = 0, m = 0; if (one) { let z0 = 1e9, z1 = -1e9; const by = new Map(); for (let i = 0; i < n; i++) if (M[i * NR + r] > .7 * top(r) && P[i * 3] > 0) { const y = Math.round(P[i * 3 + 1] * 4); let q = by.get(y); if (!q) by.set(y, q = [1e9, -1e9, 1e9, -1e9]); q[0] = Math.min(q[0], P[i * 3]); q[1] = Math.max(q[1], P[i * 3]); q[2] = Math.min(q[2], P[i * 3 + 2]); q[3] = Math.max(q[3], P[i * 3 + 2]); } for (const q of by.values()) if (q[1] - q[0] > .2) { a += q[1] - q[0] + q[3] - q[2]; m++; } s[k] = m ? a / m : 0; }
      else { for (let i = 0; i < n; i++) if (M[i * NR + r] > .6 * top(r) && limb(MB.gc[i]) !== 1) { const v = P[i * 3 + c]; if (v < lo) lo = v; if (v > hi) hi = v; } s[k] = hi - lo; } s.all += s[k] / 10; }
    { const B = bust(); let hi = -1e9, z = 0, w = 0; for (let i = 0; i < n; i++) { if (B[i] > .85 && P[i * 3 + 2] > hi) hi = P[i * 3 + 2]; const q = M[i * NR + 3] * (1 - B[i]); if (q > .5 && P[i * 3 + 2] > .2) { z += P[i * 3 + 2] * q; w += q; } } s.bust = hi - z / (w || 1); }      /* how far it stands out from the ribs round it */
    return s;
  }
  /* across, at the middle of the neck */
  const sizeOf0 = (Rs, r) => { let lo = 1e9, hi = -1e9; const M = masks(); for (let i = 0; i < MB.n; i++) if (M[i * NR + r] > .8 * top(r)) { lo = Math.min(lo, Rs.P[i * 3]); hi = Math.max(hi, Rs.P[i * 3]); } return hi - lo; };
  const WORDS = { neck: ['slim', 'fairly slim', 'middling', 'fairly thick', 'thick'], shoulders: ['narrow', 'fairly narrow', 'middling', 'fairly broad', 'broad'], chest: ['flat', 'fairly flat', 'middling', 'fairly deep', 'deep'], bust: ['small', 'fairly small', 'middling', 'fairly full', 'full'], arms: ['thin', 'fairly thin', 'middling', 'fairly full', 'full'], waist: ['narrow', 'fairly narrow', 'middling', 'fairly wide', 'wide'], belly: ['flat', 'fairly flat', 'middling', 'fairly round', 'round'], hips: ['narrow', 'fairly narrow', 'middling', 'fairly wide', 'wide'], buttocks: ['flat', 'fairly flat', 'middling', 'fairly round', 'round'], thighs: ['thin', 'fairly thin', 'middling', 'fairly full', 'full'], calves: ['thin', 'fairly thin', 'middling', 'fairly full', 'full'], all: ['slightest', 'slight', 'middling', 'solid', 'heaviest'] };
  /* [{ id, word, n }], smallest first, those of the same sex before the others; part: one of R, or all */
  api.row = (d, part) => { if (!api.ready) return []; const s = sexOf(d), out = []; for (const x of [s, s === 'f' ? 'm' : 'f']) { const L = ALL.filter(b => b.sex === x).map(b => ({ id: b.id, sex: x, z: (sizeOf(b.id) || {})[part] || 0 })).sort((a, b) => a.z - b.z); L.forEach((q, i) => { q.word = WORDS[part][Math.min(4, Math.floor(i / L.length * 5))]; q.n = out.length + 1; out.push(q); }); } return out; };
  /* an outline: the body in shadow, the part in the light, fading out where it goes over into the next. No skin, no face, nothing modelled: a shape to compare and nothing else */
  const PW = 112, PH = 140, SS = 2, zb = new Float32Array(PW * PH * SS * SS), lit = new Float32Array(PW * PH * SS * SS), on = new Uint8Array(PW * PH * SS * SS), DIM = [84, 70, 57], LIT = [222, 200, 166];
  function draw(c, id, part, Rs0) {
    const Rs = Rs0 || bodyOf(id), g = c.getContext('2d'), M = masks(); if (!Rs || !M) return; const P = Rs.P, side = !!FROM_SIDE[part], bu = part === 'bust' ? bust() : null, r = bu ? 3 : R.indexOf(part), n = MB.n, [r0, rn] = MB.R.b0, W = PW * SS, H = PH * SS, k = H / SPAN[part], hi = r < 0 || bu ? 1 : top(r), mk = bu ? i => bu[i] : i => M[i * NR + r]; let cy = 0, w = 0;
    if (r < 0) cy = Rs.foot + 7.7; else { for (let i = 0; i < n; i++) { const q = mk(i); if (q > .5 * hi && limb(MB.gc[i]) !== 1 || q > .5 * hi && part === 'arms') { cy += P[i * 3 + 1] * q; w += q; } } cy /= w || 1; }
    zb.fill(-1e9); on.fill(0); const X = side ? i => W * .5 + (P[i * 3 + 2] - .1) * k : i => W * .5 - P[i * 3] * k, Y = i => H * .5 - (P[i * 3 + 1] - cy) * k, Z = side ? i => -P[i * 3] : i => P[i * 3 + 2];
    for (let t = r0; t < r0 + rn; t += 3) {
      const a = MB.idx[t], b = MB.idx[t + 1], e = MB.idx[t + 2]; const arm = side && (limb(MB.gc[a]) === 1 || limb(MB.gc[b]) === 1 || limb(MB.gc[e]) === 1); if (arm && Math.min(P[a * 3 + 1], P[b * 3 + 1], P[e * 3 + 1]) < Rs.J.shL[1] - 1.5) continue; const ax = X(a), ay = Y(a), bx = X(b), by = Y(b), ex = X(e), ey = Y(e), D = (bx - ax) * (ey - ay) - (by - ay) * (ex - ax); if (Math.abs(D) < 1e-6) continue;
      const x0 = Math.max(0, Math.floor(Math.min(ax, bx, ex))), x1 = Math.min(W - 1, Math.ceil(Math.max(ax, bx, ex))), y0 = Math.max(0, Math.floor(Math.min(ay, by, ey))), y1 = Math.min(H - 1, Math.ceil(Math.max(ay, by, ey))), za = arm ? -1e6 : Z(a), z1 = arm ? -1e6 : Z(b), ze = arm ? -1e6 : Z(e), ma = r < 0 ? 1 : mk(a) / hi, mb = r < 0 ? 1 : mk(b) / hi, me = r < 0 ? 1 : mk(e) / hi;
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const u = ((bx - x) * (ey - y) - (by - y) * (ex - x)) / D, v = ((ex - x) * (ay - y) - (ey - y) * (ax - x)) / D, s = 1 - u - v; if (u < -.001 || v < -.001 || s < -.001) continue; const z = u * za + v * z1 + s * ze, q = y * W + x; const l = arm ? 0 : u * ma + v * mb + s * me; if (!on[q]) { on[q] = 1; lit[q] = l; zb[q] = z; } else if (side) lit[q] = Math.max(lit[q], l); else if (z > zb[q]) { zb[q] = z; lit[q] = l; } }
    }
    const I = g.createImageData(PW, PH); for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) { let a = 0, m = 0; for (let v = 0; v < SS; v++) for (let u = 0; u < SS; u++) { const q = (y * SS + v) * W + x * SS + u; if (on[q]) { a++; m += lit[q]; } } if (!a) continue; const f = sm(.28, .72, m / a), o = (y * PW + x) * 4; for (let c = 0; c < 3; c++) I.data[o + c] = DIM[c] + (LIT[c] - DIM[c]) * f; I.data[o + 3] = 255 * a / (SS * SS); }
    g.putImageData(I, 0, 0); if (part === 'neck') { const s = PH / SPAN[part], w = (sizeOf0(Rs, r)) / 2 * s, y1 = PH * .5 - (Rs.J.head[1] + .62 - cy) * s, yn = PH * .5 + .25 * s, G = g.createLinearGradient(0, yn - .5 * s, 0, yn + .35 * s); g.globalCompositeOperation = 'destination-over'; G.addColorStop(0, 'rgb(' + LIT + ')'); G.addColorStop(1, 'rgb(' + DIM + ')'); g.fillStyle = 'rgb(' + LIT + ')'; g.beginPath(); g.moveTo(PW / 2 - w, yn); g.quadraticCurveTo(PW / 2 - w * .86, (yn + y1) / 2, PW / 2 - w * .9, y1); g.lineTo(PW / 2 + w * .9, y1); g.quadraticCurveTo(PW / 2 + w * .86, (yn + y1) / 2, PW / 2 + w, yn); g.fill(); g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgb(' + DIM + ')'; g.beginPath(); g.ellipse(PW * .5, y1, .60 * s, .86 * s, 0, 0, 7); g.fill(); }
    if (r < 0) { const s = PH / SPAN[part]; g.fillStyle = 'rgb(' + LIT + ')'; g.beginPath(); g.ellipse(PW * .5, PH * .5 - (Rs.J.head[1] + .62 - cy) * s, .60 * s, .86 * s, 0, 0, 7); g.fill(); }
  }
  /* id '': their own shape, as it was before any part was taken: made anew each time the page is */
  api.picture = (id, part, d) => { if (!id) { const c = document.createElement('canvas'); c.width = 112; c.height = 140; const q = JSON.parse(JSON.stringify(d || {})); if (q.bp) { if (part === 'all') delete q.bp; else if (part === 'bust') q.bp.bust = 'own'; else { if (part === 'chest' && !q.bp.bust) q.bp.bust = q.bp.chest; delete q.bp[part]; } } q.uid = -98763; q._v = ++own1; try { draw(c, '', part, mhbShape(q, 30)); } catch (e) { api.error = String(e && e.message || e); } return c; } const key = id + part; let c = pics.get(key); if (!c) { c = document.createElement('canvas'); c.width = 112; c.height = 140; pics.set(key, c); jobs.push([c, id, part]); if (!busy) { busy = 1; const step = () => { const t = performance.now(); while (jobs.length && performance.now() - t < 5) draw(...jobs.shift()); if (jobs.length) requestAnimationFrame(step); else busy = 0; }; requestAnimationFrame(step); } } return c; };
  return api;
})();
try { window.BODYPARTS16 = BODYPARTS16; } catch (_) {}
