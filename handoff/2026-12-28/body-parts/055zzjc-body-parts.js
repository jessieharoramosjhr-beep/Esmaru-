/* BODYPARTS16: any part of a body from any finished model, and sliders on every part.
   What: ten parts (neck, shoulders and back, rib cage and chest, arms, belly, waist, hips, seat, thighs, calves). Each can be a person's own or be taken from
   any of the models with today's realism: Lisuna and Mateo too, with their thin, starved, strong and heavy bodies. Whatever was chosen, every part keeps three
   sliders of its own: how wide, how much fat, how much muscle; and the arms a length.
   Why: Jessie, 28 Dec 2026: "All body types should be on there including lisunas and Mateo's (all models that have the realism update) and in customization the
   different parts should also be interchangeable such as the hips and the rib cage, and shoulders , etc", "And the sliders to customize".
   How: characters/bodies/bodies.bin holds each model's body as flesh on the game's own coarse body: how far each of its points stands from the plain body of that
   sex once the model has been laid on that body's joints (tools/people/bodies, within 0.1 mm of the model for half its skin, 0.9 mm for nine tenths). How far out
   the shoulders and hip joints stand is kept apart, because those move the skeleton as well. So a part is flesh and width; how tall somebody is and how long the
   legs are stays with their own sliders. The parts are blended over the same soft masks as fat and muscle (BODYCOMP16, 055zzi), so none leaves a seam.
   A man who takes a part from a woman, or the other way round, takes the whole shape of it: the difference between the two plain bodies comes along.
   What they eat, carry and suffer still works on top: a part is where a body begins. Starving takes the flesh of a part with it.
   Who: adults. Under 18 no part is offered or drawn. The named people of the story keep their own bodies.
   Saves: optional fields only: bp { part: model }, bw [ten widths, .5 as it is], al (arm length, .5 as it is). An old save has none and is drawn as before.
   Cost: the file (500 KB) is fetched the first time somebody has a part or the tab is opened; the shape is made once per change of a body (it is kept with
   mhbShape). Nothing per frame. Owner claude1. */
const BODYPARTS16 = (() => {
  const R = BODYCOMP16.R, NR = R.length, ROOT = 'characters/bodies/', clamp = (v, a, b) => v < a ? a : v > b ? b : v, sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const WORD = { neck: 'Neck', shoulders: 'Shoulders and back', arms: 'Arms', chest: 'Rib cage and chest', belly: 'Belly', waist: 'Waist', hips: 'Hips', buttocks: 'Seat', thighs: 'Thighs', calves: 'Calves' };
  const ORDER = ['neck', 'shoulders', 'chest', 'arms', 'waist', 'belly', 'hips', 'buttocks', 'thighs', 'calves'];
  const api = { R, WORD, ORDER, ready: false, error: null, list: [], made: 0 };
  let ID = null, WAY = null, FL = null, NF = 0, at = null, ask = null, PM = null;
  const sexOf = d => (d.frame ?? .5) < .5 ? 'f' : 'm';
  const adult = age => (age ?? 30) >= 18;
  /* what a person asks of this module; false for almost everybody */
  const wants = d => !!d && !!(d.bp || d.bw || d.al != null);
  api.wants = wants;
  api.need = () => ask || (ask = (async () => {
    try {
      const J = await (await fetch(ROOT + 'bodies.json')).json(), B = await (await fetch(ROOT + 'bodies.bin')).arrayBuffer();
      if (J.of !== MB.n) throw new Error('made for another body'); const n = J.n; NF = J.flesh; let o = 0;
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
    return PM;
  }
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
      const by = new Map(); const put = (k, r, w) => { let a = by.get(k); if (!a) by.set(k, a = new Float32Array(NR)); a[r] += w; const b = api.all[k]; if (r === 1) sh += b.sh * w; if (r === 6) hp += b.hp * w; };
      for (let r = 0; r < NR; r++) { const k = at.get(dn.bp[R[r]]); if (k == null) continue; const b = api.all[k]; put(k, r, 1); const far = b.sex === 'm' ? 1 - gm : gm; if (b.sex !== sex && far > .02) put(at.get('to-' + sex), r, far); }
      for (const [k, a] of by) { const F = FL[k], s = api.all[k].s, bare = api.all[k].id.startsWith('to-') ? 1 : left;
        for (let j = 0; j < NF; j++) { const i = ID[j]; let w = 0; for (let r = 0; r < NR; r++) w += M[i * NR + r] * a[r]; if (w < 1e-3) continue; w *= s * bare; P[i * 3] += F[j * 3] * w; P[i * 3 + 1] += F[j * 3 + 1] * w; P[i * 3 + 2] += F[j * 3 + 2] * w; } }
    }
    const bw = Array.isArray(dn.bw) && dn.bw.length === NR ? dn.bw : null;
    if (bw) {
      sh += (bw[1] - .5) * .60; hp += (bw[6] - .5) * .34; let any = 0; for (let r = 0; r < NR; r++) { w4[r] = (bw[r] - .5) * [.5, .16, .5, .36, .30, .40, .30, .30, .44, .44][r]; any += Math.abs(w4[r]); }
      if (any > .001) { middles(P); for (let i = 0; i < n; i++) { let w = 0; for (let r = 0; r < NR; r++) w += M[i * NR + r] * w4[r]; const g = MB.gc[i]; if (g === 6 || g === 9 || Math.abs(w) < 1e-4) continue; const k = CG.a[i] * 3, c = CX[k + 2]; if (c < 3) continue;
        const L = limb(g), t = MB.lt[i] / 1e4; if (g === 5 || g === 8) w *= 1 - sm(.7, .98, t); const x0 = L ? CX[k] / c : 0, z0 = CX[k + 1] / c; P[i * 3] = x0 + (P[i * 3] - x0) * (1 + w); P[i * 3 + 2] = z0 + (P[i * 3 + 2] - z0) * (1 + w * (L ? 1 : .55)); } }
    }
    if (FL || WAY) { if (Math.abs(sh) + Math.abs(hp) > 1e-3) for (let j = 0; j < ID.length; j++) { const i = ID[j], x = MB.pos[i * 3]; P[i * 3] += (x < 0 ? -1 : 1) * (Math.abs(WAY[0][j]) * sh + Math.abs(WAY[1][j]) * hp) * (Math.abs(x) < .15 ? Math.abs(x) / .15 : 1); }
      for (const s of ['L', 'R']) { const g = J['sh' + s][0] < 0 ? -1 : 1; for (const k of ['sh', 'el', 'wr']) if (J[k + s]) J[k + s][0] += g * sh; for (const k of ['hp', 'kn', 'an']) if (J[k + s]) J[k + s][0] += g * hp; } }
    if (dn.al != null && Math.abs(dn.al - .5) > .004) { const f = (dn.al - .5) * .16; for (let i = 0; i < n; i++) { const g = MB.gc[i]; if (g < 4 || g > 6) continue; const L = MB.pos[i * 3] > 0 === J.shL[0] > 0 ? 'L' : 'R', y0 = J['sh' + L][1], y1 = J['wr' + L][1]; P[i * 3 + 1] += (Math.max(P[i * 3 + 1], y1) - y0) * f * sm(.3, -.6, P[i * 3 + 1] - y0); }
      for (const s of ['L', 'R']) for (const k of ['el', 'wr']) if (J[k + s]) J[k + s][1] += (J[k + s][1] - J['sh' + s][1]) * f; }
    api.made++;
  }
  BODYCOMP16.parts = shape;

  /* ---------- to set and to read ---------- */
  api.take = (d, part, id) => { if (part === 'all') { if (!id) delete d.bp; else { d.bp = {}; for (const r of R) d.bp[r] = id; } } else { const b = Object.assign({}, d.bp || {}); if (id) b[part] = id; else delete b[part]; if (Object.keys(b).length) d.bp = b; else delete d.bp; } if (d.bp) api.need(); };
  api.from = (d, part) => { if (part !== 'all') return d.bp && d.bp[part] || ''; const v = R.map(r => d.bp && d.bp[r] || ''); return v.every(x => x === v[0]) ? v[0] : 'mixed'; };
  const ten = (d, key, r) => { const a = d[key]; return Array.isArray(a) && a.length === NR ? a[r] : .5; };
  const setTen = (d, key, r, v) => { const a = Array.isArray(d[key]) && d[key].length === NR ? d[key].slice() : R.map(() => .5); a[r] = +v.toFixed(3); if (a.every(x => Math.abs(x - .5) < .003)) delete d[key]; else d[key] = a; };
  api.slider = (d, part, what, v) => { const r = R.indexOf(part), key = { width: 'bw', fat: 'rf', muscle: 'rm' }[what]; if (r < 0 || !key) return .5; if (v !== undefined) setTen(d, key, r, v); return ten(d, key, r); };
  /* a mix nobody has yet: each part from somebody of the same sex; the two sides of a joint from one person more often than not, as in a family */
  api.shuffle = (d, rnd = Math.random) => { const L = api.list.filter(b => b.sex === sexOf(d) && !/-(starved|heavy|thin)$/.test(b.id)); if (!L.length) return; const b = {}; let last = null; for (const r of ORDER) { if (!last || rnd() < .55) last = L[(rnd() * L.length) | 0]; b[r] = last.id; } d.bp = b; };
  api.plain = d => { delete d.bp; delete d.bw; delete d.al; delete d.rf; delete d.rm; };
  /* somebody's whole body as it is on them: what was chosen for the parts, and the weight, start from there */
  api.whole = (d, id) => { api.plain(d); api.take(d, 'all', id); if (id) { d.fat = d.baseFat = .35; d.fit = d.baseFit = .4; d.chest = d.hips = d.shoulders = .5; for (const k of ['starve1', 'bm16', '_s16', 'fatMap', 'musMap']) delete d[k]; d.fatMap = R.map(() => 1); d.musMap = R.map(() => 1); } };
  /* the choices for this person: their own, then the models of the same sex, then the others */
  api.choices = d => { const s = sexOf(d), L = api.list; return [['', 'Their own'], ...L.filter(b => b.sex === s).map(b => [b.id, b.word]), ...L.filter(b => b.sex !== s).map(b => [b.id, b.word])]; };

  /* ---------- the live customization ---------- */
  const U = { part: 'chest' }; api.ui = U;
  const _rows = casRows; casRows = function (tab) {
    let Rw = _rows.apply(this, arguments); if (tab !== 'body') return Rw;
    try {
      const d = CAS.draft, age = CAS.holder && CAS.holder.age ? CAS.holder.age() : 30; if (!adult(age) || CAS.opts.limited || d.castId || d.asFounder16) return Rw; if (!api.ready && !api.error) api.need().then(ok => { if (ok && CAS.on && CBT.tab === 'body') casPanel(); });
      Rw = Rw.filter(r => !/: (fat|muscle)$/.test(r.l) && r.l !== 'Even out the regions');      /* Creative had these for every place, in one long list: they are the sliders of each part now */
      const own = f => { const r = rC('', [], null, null); return Object.assign(r, f, { bp16: 1 }); }, L = api.choices(d);
      const here = Rw.findIndex(r => r.k === 'height'); const all = own({ l: 'Whole body from', o: [...L, ...(api.from(d, 'all') === 'mixed' ? [['mixed', 'Several people']] : [])], get: () => api.from(d, 'all'), set: v => { if (v !== 'mixed') api.whole(d, v); }, reg: 'body' });
      if (here >= 0) Rw.splice(here, 0, all); else Rw.push(all);
      Rw.push(rV('Arm length', () => d.al ?? .5, v => { if (Math.abs(v - .5) < .004) delete d.al; else d.al = +v.toFixed(3); }, 'body'));
      const p = U.part, w = WORD[p]; Rw.push(own({ l: 'Part of the body', o: ORDER.map(k => [k, WORD[k]]), get: () => U.part, set: v => { U.part = v; }, reg: 'body', nd: 0, look: 1 }));
      Rw.push(own({ l: w + ' from', o: L, get: () => api.from(d, p), set: v => api.take(d, p, v), reg: 'body' }));
      for (const [k, t] of [['width', 'width'], ['fat', 'fat'], ['muscle', 'muscle']]) Rw.push(rV(w + ': ' + t, () => api.slider(d, p, k), v => { api.slider(d, p, k, v); if (k === 'width') api.need(); }, 'body'));
      Rw.push(rB('Mix the parts at random', () => api.shuffle(d), 'body'), rB('Put every part back', () => api.plain(d), 'body'));
    } catch (e) { console.warn('body parts rows', e); }
    return Rw;
  };
  return api;
})();
try { window.BODYPARTS16 = BODYPARTS16; } catch (_) {}
