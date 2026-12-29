/* =====================================================================================================================
   055zzz7x MADEWEAR16: the sewn clothes of the settlers on anybody made in the creator, whatever their build.
   What: made-man (shirt, sayo, hose, belt, shoes) and made-woman (shift, saya, apron, shoes) are cut, draped and worn in once, on the middle of all made bodies (tools/wear/sets, WHO one-m and
   one-f). Here each point of that cloth goes with the six points of skin it lay on, onto this person's own skin: a stout man fills his sayo, a thin one's hangs, a tall woman's saya is as much longer as she is.
   What hangs free goes with the cloth round it and not with one leg. Then WEAR16 (055zzz7k) draws it like everybody's: weave, wear, wet, blood, wind.
   Why: Jessie, 24 Dec 2026: "Make sure clothing looks like it fits right now it looks like it's floating closely around their bodies instead of interacting with the skin the way real fabric would";
   27 Dec 2026: the creator opens only when body, skin and clothes look right too, and every newcomer is made with it.
   Dyes: read from the colours of the outfit they already have, as what a village had: undyed wool, walnut, madder, weld, woad, and woad under weld for green [S: docs/research/CASTILIAN-DRESS.md]; how strong [G].
   Not theirs: Keilan clothes (055zzz7d), cloaks, night clothes, and outfits of a trade or an order. Those, whoever stands past the range, and any failure, keep the old wardrobe taken in to them (055zzz7u).
   Frame rules: a person is dressed in slices between frames; pattern, relief picture and lists are there once for everybody; nothing is made while drawing. S.madewear16 === false turns it off.
   ===================================================================================================================== */
const MADEWEAR16 = (() => {
  const api = { on: true, err: null, fitted: 0, ms: 0 };
  if (typeof WEAR16 === 'undefined' || typeof MADEDRAW16 === 'undefined' || typeof MADECLOTHES16 === 'undefined') return api;
  const TOP = { m: { tunic: 1, shirt: 1, vest: 1, cotehardie: 1, surcoat: 1 }, f: { dress: 1, chemise: 1, gown: 1, kirtle: 1 } }, SET = { m: 'made-man', f: 'made-woman' }, NOT = { sleep: 1, bath: 1, armour: 1 };
  const keilan = (dn, age) => { try { return typeof GARB16 !== 'undefined' && GARB16.usable() && !!(GARB16.lookOf && GARB16.lookOf(dn, age)); } catch (_) { return false; } };
  /* ---------- who wears which ---------- */
  api.setOf = (dn, age, ok) => {
    if (!api.on || !dn || !dn.face16 || (age ?? 30) < 1 || typeof S !== 'undefined' && S.madewear16 === false || NOT[ok]) return null; const r = MADEDRAW16.people.get(dn.uid); if (!r || !r.pos || !r.G) return null;
    const o = dn.out && (dn.out[ok] || dn.out.everyday); if (!o || o.cloak || o.armor || o.armour) return null; const x = TOP.m[o.top] ? 'm' : TOP.f[o.top] ? 'f' : null; if (!x || (x === 'm') !== ((dn.frame ?? .5) >= .5)) return null; return keilan(dn, age) ? null : SET[x];
  };
  /* ---------- dyes: the sixteen colours of the old wardrobe as a village dyer could have made them (light that comes back, linear) ---------- */
  const WOOL = [[.33, .28, .20], [.24, .185, .12], [.098, .058, .030], [.150, .068, .038], [.150, .054, .040], [.235, .170, .078], [.056, .070, .092], [.118, .134, .150], [.056, .069, .042], [.125, .132, .088], [.026, .021, .018], [.120, .108, .096], [.074, .044, .052], [.205, .118, .088], [.35, .30, .22], [.145, .082, .044]];
  const hash = (u, k) => { let h = (u | 0) * 2654435761 + k * 40503 | 0; h ^= h >>> 15; h = Math.imul(h, 0x85EBCA6B); return ((h ^ h >>> 13) >>> 0) / 4294967296; };
  const dyeOf = (i, u, k, dark) => { const c = WOOL[(i | 0) & 15], v = (.84 + hash(u, k) * .34) * dark; return [c[0] * v, c[1] * v * (.95 + hash(u, k + 7) * .1), c[2] * v]; };
  const worn = c => [c[0] * .62 + .085, c[1] * .62 + .066, c[2] * .62 + .042];      /* where the dye is rubbed out the fleece shows */
  /* how they stand (055zzz7z): fine cloth faded and mended by the island, country wool, or rough cloth worn through */
  const standing = dn => { try { return typeof WHOCAME17 !== 'undefined' && WHOCAME17.CLOTH ? WHOCAME17.standing(dn) : 'plain'; } catch (_) { return 'plain'; } };
  function tint(e, dn, ok) {
    const stand = standing(dn), L = typeof WHOCAME17 !== 'undefined' && WHOCAME17.CLOTH && WHOCAME17.CLOTH[stand], o = dn.out[ok] || dn.out.everyday, key = (o.topC | 0) * 64 + (o.botC | 0) + (o.apron ? 4096 : 0) + { rough: 8192, plain: 0, fine: 16384 }[stand]; if (e.tint16 === key) return; e.tint16 = key; const u = dn.uid | 0, top = dyeOf(o.topC, u, 1, 1), low = dyeOf(o.botC, u, 2, .55);
    e.J.materials.forEach((q, i) => { let c = null; if (L && e.mD && /fulled|twill|linen|fustian|leatherworn/.test(q.kind)) { e.mD[i * 4] = (q.wear ?? 1) * L.wear; e.mD[i * 4 + 1] = L.mend * (q.kind === 'twill' ? .7 : 1) * (/leather/.test(q.kind) ? 0 : 1); } if (q.kind === 'fulled') c = top; else if (q.kind === 'twill') c = low; else if (q.kind === 'linen') { const v = .82 + hash(u, 11 + i) * .4; c = q.dye.map(x => x * v); } if (!c) return; if (L) { const f = L.fade, y = c[0] * .3 + c[1] * .5 + c[2] * .2, g = [y * 1.12 + .02, y * .98 + .016, y * .82 + .010]; c = c.map((x, k) => x * f + g[k] * (1 - f)); } const w = q.kind === 'linen' ? c.map(x => x * .7 + .06) : worn(c); for (let k = 0; k < 3; k++) { e.mA[i * 4 + k] = c[k]; e.mB[i * 4 + k] = w[k]; } });
  }
  /* ---------- the pattern, once for everybody ---------- */
  const PAT = new Map(), ROOT = 'characters/wear/', get = async (u, k) => { const r = await fetch(u); if (!r.ok) throw Error(u + ' ' + r.status); return r[k](); };
  function pattern(set, I) {
    let p = PAT.get(set); if (!p) { const v = '?v=' + (I.v || 0); PAT.set(set, p = (async () => { const [J, ab] = await Promise.all([get(ROOT + set + '.json' + v, 'json'), get(ROOT + set + '.bin' + v, 'arrayBuffer')]); const Q = prepare(J, ab); await layers(Q); return Q; })()); p.catch(() => PAT.delete(set)); } return p;
  }
  function prepare(J, ab) {
    const n = J.n, at = J.blocks.points[0], P = new Float32Array(n * 3), dv = new DataView(ab), b0 = J.blocks.bind[0], idx = new Uint16Array(n * 6), w = new Float32Array(n * 6), off = new Float32Array(n * 3), gap = new Float32Array(n), free = new Float32Array(n);
    for (let i = 0; i < n; i++) { for (let c = 0; c < 3; c++) { P[i * 3 + c] = dv.getFloat32(at + i * J.stride + c * 4, true); off[i * 3 + c] = dv.getInt16(b0 + i * 26 + 20 + c * 2, true) / 40000; } for (let k = 0; k < 6; k++) { idx[i * 6 + k] = dv.getUint16(b0 + i * 26 + k * 2, true); w[i * 6 + k] = dv.getUint8(b0 + i * 26 + 12 + k) / 255; } gap[i] = dv.getUint8(b0 + i * 26 + 18) / 5000; free[i] = dv.getUint8(b0 + i * 26 + 19) / 255; }
    /* the saya ends a hand above the ground: standing with her knees a little bent her skirt sinks four or five centimetres, and at the pattern's own length it stood on the shoes (29 Dec 2026) */
    { const U = new Uint8Array(ab), gown = J.parts.map(p => /^(saya|apron)$/.test(p.name)); for (let i = 0; i < n; i++) { const y = P[i * 3 + 1]; if (y < .6 && gown[U[at + i * J.stride + 38]]) { const u = (.6 - y) / .5 * .05; P[i * 3 + 1] += u; off[i * 3 + 1] += u; } } }
    /* points at one place are one: a seam stays shut. Their neighbours, over the triangles */
    const M = new Map(), one = new Uint16Array(n); for (let i = 0; i < n; i++) { const k = Math.round(P[i * 3] * 2e4) + ',' + Math.round(P[i * 3 + 1] * 2e4) + ',' + Math.round(P[i * 3 + 2] * 2e4); let q = M.get(k); if (q === undefined) M.set(k, q = i); one[i] = q; }
    const T = new Uint16Array(ab, J.blocks.near[0], Math.floor(J.blocks.near[1] / 6) * 3), pairs = new Set(); for (let t = 0; t < T.length; t += 3) for (let c = 0; c < 3; c++) { const a = one[T[t + c]], b = one[T[t + (c + 1) % 3]]; if (a !== b) { pairs.add(a * 65536 + b); pairs.add(b * 65536 + a); } }
    /* a skirt and the apron on it are two nets, but they swing as one: what hangs is tied to the nearest cloth of the other layer too */
    { const h = .02, H = new Map(), key = (a, b, c) => a * 4e6 + b * 2e3 + c, cell = v => Math.floor(v / h) + 500; for (let i = 0; i < n; i++) if (one[i] === i) { const k = key(cell(P[i * 3]), cell(P[i * 3 + 1]), cell(P[i * 3 + 2])), l = H.get(k); if (l) l.push(i); else H.set(k, [i]); }
      const mark = new Int32Array(n).fill(-1), near = []; for (const p of pairs) (near[Math.floor(p / 65536)] ||= []).push(p % 65536); for (let i = 0; i < n; i++) { if (one[i] !== i || !(free[i] > 0)) continue; mark[i] = i; for (const j of near[i] || []) { mark[j] = i; for (const q of near[j] || []) mark[q] = i; } let b = -1, bd = h * h; const x = cell(P[i * 3]), y = cell(P[i * 3 + 1]), z = cell(P[i * 3 + 2]); for (let a = x - 1; a <= x + 1; a++) for (let c = y - 1; c <= y + 1; c++) for (let e = z - 1; e <= z + 1; e++) { const l = H.get(key(a, c, e)); if (l) for (const q of l) { if (mark[q] === i) continue; const d = (P[q * 3] - P[i * 3]) ** 2 + (P[q * 3 + 1] - P[i * 3 + 1]) ** 2 + (P[q * 3 + 2] - P[i * 3 + 2]) ** 2; if (d < bd) { bd = d; b = q; } } } if (b >= 0) { pairs.add(i * 65536 + b); pairs.add(b * 65536 + i); } } }
    const ptr = new Uint32Array(n + 1), l = [...pairs]; for (const p of l) ptr[Math.floor(p / 65536) + 1]++; for (let i = 0; i < n; i++) ptr[i + 1] += ptr[i]; const nb = new Uint16Array(l.length), fill = ptr.slice(); for (const p of l) nb[fill[Math.floor(p / 65536)]++] = p % 65536;
    const loose = []; for (let i = 0; i < n; i++) if (one[i] === i && free[i] > 0 && ptr[i + 1] > ptr[i]) loose.push(i); const Q = { J, ab, n, P, idx, w, off, gap, free, one, T, ptr, nb, loose: Uint16Array.from(loose), N0: new Float32Array(n * 3) }; normals(Q, P, Q.N0); return Q;
  }
  function normals(Q, P, N) {
    N.fill(0); const T = Q.T, O = Q.one; for (let t = 0; t < T.length; t += 3) { const a = O[T[t]] * 3, b = O[T[t + 1]] * 3, c = O[T[t + 2]] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; N[a] += x; N[a + 1] += y; N[a + 2] += z; N[b] += x; N[b + 1] += y; N[b + 2] += z; N[c] += x; N[c + 1] += y; N[c + 2] += z; }
    for (let i = 0; i < Q.n; i++) { const o = i * 3, l = Math.sqrt(N[o] * N[o] + N[o + 1] * N[o + 1] + N[o + 2] * N[o + 2]) || 1; N[o] /= l; N[o + 1] /= l; N[o + 2] /= l; } for (let i = 0; i < Q.n; i++) { const o = O[i] * 3; if (O[i] !== i) for (let c = 0; c < 3; c++) N[i * 3 + c] = N[o + c]; }
  }
  const pause = () => new Promise(r => setTimeout(r, 0));
  /* which linen lies under which wool: for each point of an inner garment the place of the outer one straight above it (the shirt under the sayo, the shift under the saya, the saya under the apron).
     On a body with broader shoulders or a deeper chest than the pattern's, two layers stretch over it a little differently, and white slivers of linen came through the wool: carry() lays them under again */
  async function layers(Q) {
    const { J, ab, n, P, one, T, N0 } = Q, U = new Uint8Array(ab), at = J.blocks.points[0] + 38, part = i => U[at + i * J.stride], shoes = J.parts.findIndex(p => p.name === 'shoes'), G = new Map(), h = .03, key = (a, b, c) => a * 4e6 + b * 2e3 + c, cell = v => Math.floor(v / h) + 500; let t0 = performance.now();
    for (let t = 0; t < T.length; t += 3) { const a = one[T[t]], b = one[T[t + 1]], c = one[T[t + 2]], p = part(T[t]); if (p === shoes || a === b || b === c || a === c) continue; const k = key(...[0, 1, 2].map(q => cell((P[a * 3 + q] + P[b * 3 + q] + P[c * 3 + q]) / 3))), l = G.get(k); if (l) l.push(t); else G.set(k, [t]); }
    /* sign 1: every point of an inner garment and the outer cloth above it. sign -1: every point of an outer garment and the inner cloth below it. A turned-in edge faces the skin: only cloth that faces the
       same way counts, or the linen is laid on the wrong side of the facing. A little past a triangle's edge still counts, so that the rim of a neckline is held too */
    const find = async sign => {
      const I = [], O = [], B = [], D = [];
      for (let i = 0; i < n; i++) {
        const p = part(i); if (one[i] !== i || p === shoes) continue; if (!(i & 63) && performance.now() - t0 > 5) { await pause(); t0 = performance.now(); } const px = P[i * 3], py = P[i * 3 + 1], pz = P[i * 3 + 2], x = cell(px), y = cell(py), z = cell(pz); let best = .03, hit = -1, hu = 0, hv = 0, hd = 0;
        for (let a = x - 1; a <= x + 1; a++) for (let b = y - 1; b <= y + 1; b++) for (let c = z - 1; c <= z + 1; c++) { const l = G.get(key(a, b, c)); if (l) for (const t of l) { if ((part(T[t]) - p) * sign <= 0) continue;
          const A = one[T[t]] * 3, E = one[T[t + 1]] * 3, F = one[T[t + 2]] * 3, ux = P[E] - P[A], uy = P[E + 1] - P[A + 1], uz = P[E + 2] - P[A + 2], vx = P[F] - P[A], vy = P[F + 1] - P[A + 1], vz = P[F + 2] - P[A + 2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const m = nx * nx + ny * ny + nz * nz; if (m < 1e-14) continue; const L = Math.sqrt(m); if (nx * N0[i * 3] + ny * N0[i * 3 + 1] + nz * N0[i * 3 + 2] < .35 * L) continue;
          const wx = px - P[A], wy = py - P[A + 1], wz = pz - P[A + 2], d = (wx * nx + wy * ny + wz * nz) / L; if (d * sign > .004 || Math.abs(d) > best) continue;
          const u = ((wy * vz - wz * vy) * nx + (wz * vx - wx * vz) * ny + (wx * vy - wy * vx) * nz) / m, v = ((uy * wz - uz * wy) * nx + (uz * wx - ux * wz) * ny + (ux * wy - uy * wx) * nz) / m; if (u < -.12 || v < -.12 || u + v > 1.12) continue; best = Math.abs(d); hit = t; hu = u; hv = v; hd = d; } }
        if (hit >= 0) { I.push(i); O.push(one[T[hit]], one[T[hit + 1]], one[T[hit + 2]]); B.push(hu, hv); D.push(Math.max(.0014, Math.min(.004, -hd * sign * .6))); }
      }
      return { i: Uint16Array.from(I), o: Uint16Array.from(O), b: Float32Array.from(B), d: Float32Array.from(D), sign };
    };
    Q.under = await find(1); Q.over = await find(-1);
    /* linen that lies wholly under wool, four rows of points away from any edge (a standing collar slides out from under it on another neck), is not drawn at all: what is not there cannot come through (29 Dec 2026, a white tooth on a child's shoulder) */
    let deep = new Uint8Array(n); for (const i of Q.under.i) if (Q.free[i] < .5) deep[i] = 1; for (let p = 0; p < 4; p++) { const m = deep.slice(); for (let i = 0; i < n; i++) if (deep[i]) for (let k = Q.ptr[i]; k < Q.ptr[i + 1]; k++) if (!deep[Q.nb[k]]) { m[i] = 0; break; } deep = m; }
    const dead = []; for (let t = 0; t < T.length; t += 3) { const a = one[T[t]], b = one[T[t + 1]], c = one[T[t + 2]]; if (deep[a] && deep[b] && deep[c]) dead.push(t); } Q.dead = Uint32Array.from(dead);
  }
  /* The same for the skin. The list that came with a set leaves out what was surely covered on the body it was sewn for; on a child, or with an arm swinging, more came through (a brown spot beside the sleeve). So once
     for each set: which skin has cloth right over it, two rows of points away from every opening. Cloth that hangs free does not count: legs are there when a skirt lifts */
  async function cover(Q, X, N, S, SN) {
    const o = MADEDRAW16.shared(), n0 = o.J.nh || 13471, n1 = o.mouth0, src = o.src, T = Q.T, one = Q.one, h = .04, G = new Map(), key = (a, b, c) => a * 4e6 + b * 2e3 + c, cell = v => Math.floor(v / h) + 500, on = new Uint8Array(o.n); let t0 = performance.now(), busy = 0;
    for (let t = 0; t < T.length; t += 3) { const a = one[T[t]], b = one[T[t + 1]], c = one[T[t + 2]]; if (a === b || b === c || a === c || Math.min(Q.free[a], Q.free[b], Q.free[c]) > .5) continue; const k = key(...[0, 1, 2].map(q => cell((X[a * 3 + q] + X[b * 3 + q] + X[c * 3 + q]) / 3))), l = G.get(k); if (l) l.push(t); else G.set(k, [t]); }
    for (let i = n0; i < n1; i++) {
      if (src[i] !== i) continue; if (!(i & 63) && performance.now() - t0 > 5) { busy += performance.now() - t0; await pause(); t0 = performance.now(); } const px = S[i * 3], py = S[i * 3 + 1], pz = S[i * 3 + 2], dx = SN[i * 3] / 127, dy = SN[i * 3 + 1] / 127, dz = SN[i * 3 + 2] / 127, x = cell(px + dx * .012), y = cell(py + dy * .012), z = cell(pz + dz * .012);
      look: for (let a = x - 1; a <= x + 1; a++) for (let b = y - 1; b <= y + 1; b++) for (let c = z - 1; c <= z + 1; c++) { const l = G.get(key(a, b, c)); if (l) for (const t of l) {
        const A = one[T[t]] * 3, E = one[T[t + 1]] * 3, F = one[T[t + 2]] * 3; if (dx * N[A] + dy * N[A + 1] + dz * N[A + 2] < .2) continue; const ux = X[E] - X[A], uy = X[E + 1] - X[A + 1], uz = X[E + 2] - X[A + 2], vx = X[F] - X[A], vy = X[F + 1] - X[A + 1], vz = X[F + 2] - X[A + 2], hx = dy * vz - dz * vy, hy = dz * vx - dx * vz, hz = dx * vy - dy * vx, de = ux * hx + uy * hy + uz * hz; if (Math.abs(de) < 1e-12) continue;
        const f = 1 / de, sx = px - X[A], sy = py - X[A + 1], sz = pz - X[A + 2], u = f * (sx * hx + sy * hy + sz * hz); if (u < -.02 || u > 1.02) continue; const qx = sy * uz - sz * uy, qy = sz * ux - sx * uz, qz = sx * uy - sy * ux, v = f * (dx * qx + dy * qy + dz * qz); if (v < -.02 || u + v > 1.02) continue; const d = f * (vx * qx + vy * qy + vz * qz); if (d > -.004 && d < .045) { on[i] = 1; break look; } } }
    }
    /* toes and soles are in the shoe, whatever foot it is: a child's stood out of the leather by a centimetre */
    { const U = new Uint8Array(Q.ab), at = Q.J.blocks.points[0] + 38, sh = Q.J.parts.findIndex(p => p.name === 'shoes'); let top = 0; if (sh >= 0) for (let i = 0; i < Q.n; i++) if (U[at + i * Q.J.stride] === sh && X[i * 3 + 1] > top) top = X[i * 3 + 1]; for (let i = n0; i < n1; i++) if (src[i] === i && S[i * 3 + 1] < top * .5) on[i] = 1; }
    const I = o.idx, nb = Array.from({ length: n1 - n0 }, () => null); for (let t = o.J.head; t < o.J.all; t += 3) for (let k = 0; k < 3; k++) { const a = src[I[t + k]], b = src[I[t + (k + 1) % 3]]; if (a < n0 || a >= n1 || b < n0 || b >= n1 || a === b) continue; (nb[a - n0] ||= new Set()).add(b); (nb[b - n0] ||= new Set()).add(a); }
    const share = (m, i) => { let k = 0; for (const j of nb[i - n0]) k += m[j] ? 1 : 0; return k / nb[i - n0].size; };
    for (let p = 0; p < 2; p++) { const m = on.slice(); for (let i = n0; i < n1; i++) if (nb[i - n0] && !m[i] && share(m, i) > .7) on[i] = 1; }      /* a point that already stood through the cloth lies among covered ones */
    const in1 = on.slice(); for (let i = n0; i < n1; i++) if (on[i] && (!nb[i - n0] || share(on, i) < 1)) in1[i] = 0; const in2 = in1.slice(); for (let i = n0; i < n1; i++) if (in1[i] && share(in1, i) < 1) in2[i] = 0;
    const out = new Uint8Array(o.n); for (let i = n0; i < n1; i++) { const s = src[i]; if (s >= n0) out[i] = in2[s] ? 255 : in1[s] ? 20 : 0; } api.coverMs = +(busy + performance.now() - t0).toFixed(1); return out;
  }
  /* one side laid clear of the other: the linen under the wool, then the wool over what linen is left. How many were crossed */
  function part2(Q, X, W, most) {
    const { i: I, o: O, b: B, d: D, sign } = W; let moved = 0;
    for (let k = 0; k < I.length; k++) { const A = O[k * 3] * 3, E = O[k * 3 + 1] * 3, F = O[k * 3 + 2] * 3, u = B[k * 2], v = B[k * 2 + 1], i = I[k] * 3, ux = X[E] - X[A], uy = X[E + 1] - X[A + 1], uz = X[E + 2] - X[A + 2], vx = X[F] - X[A], vy = X[F + 1] - X[A + 1], vz = X[F + 2] - X[A + 2], nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, L = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      const d = ((X[i] - X[A] - ux * u - vx * v) * nx + (X[i + 1] - X[A + 1] - uy * u - vy * v) * ny + (X[i + 2] - X[A + 2] - uz * u - vz * v) * nz) / L * sign, g = Math.min(most, d + D[k]) * sign; if (g * sign <= 0) continue; X[i] -= nx / L * g; X[i + 1] -= ny / L * g; X[i + 2] -= nz / L * g; if (d > 0) moved++; }
    return moved;
  }
  /* laid under the wool, the linen may not end up in the skin: along a neckline that shows as teeth */
  function skinOut(Q, X, S, SN) {
    const { n, one, gap, free, idx } = Q; let moved = 0; for (let i = 0; i < n; i++) { if (one[i] !== i || gap[i] > .045 || free[i] > .5) continue; let far = -9, fx = 0, fy = 0, fz = 0;
      for (let k = 0; k < 6; k++) { const j = idx[i * 6 + k] * 3, x = SN[j] / 127, y = SN[j + 1] / 127, z = SN[j + 2] / 127, d = (X[i * 3] - S[j]) * x + (X[i * 3 + 1] - S[j + 1]) * y + (X[i * 3 + 2] - S[j + 2]) * z; if (d > far) { far = d; fx = x; fy = y; fz = z; } }
      const u = Math.min(gap[i], .003) - far; if (u <= 0) continue; const g = Math.min(u, .02); X[i * 3] += fx * g; X[i * 3 + 1] += fy * g; X[i * 3 + 2] += fz * g; moved++; } return moved;
  }
  function tuck(Q, X, S, SN) {
    const one = Q.one, m = []; for (let r = 0; r < 3; r++) m.push(part2(Q, X, Q.under, .02), skinOut(Q, X, S, SN), part2(Q, X, Q.over, .02));
    for (let i = 0; i < Q.n; i++) if (one[i] !== i) for (let c = 0; c < 3; c++) X[i * 3 + c] = X[one[i] * 3 + c]; api.tucked = [m, Q.under.i.length, Q.over.i.length];
  }
  /* one point pulled much further than the cloth round it is a tooth, not a fold (a notch in a standing collar, 29 Dec 2026): it goes with its neighbours, middle one of them all */
  const MID = new Float32Array(32);
  function calm(Q, X, far, z) {
    const { n, P, one, ptr, nb } = Q, f2 = far * far; let moved = 0; for (let i = 0; i < n; i++) { const a = ptr[i], m = Math.min(32, ptr[i + 1] - a); if (one[i] !== i || m < 3) continue; const o = i * 3, h = m >> 1; let d = 0; for (let c = 0; c < 3; c++) { for (let k = 0; k < m; k++) { const q = nb[a + k] * 3 + c; MID[k] = X[q] - P[q] * z; } const s = MID.subarray(0, m).sort(), v = m & 1 ? s[h] : (s[h] + s[h - 1]) / 2; AIM[c] = v + P[o + c] * z; d += (X[o + c] - AIM[c]) ** 2; } if (d <= f2) continue; const g = 1 - far * .5 / Math.sqrt(d); for (let c = 0; c < 3; c++) X[o + c] += (AIM[c] - X[o + c]) * g; moved++; }
    for (let i = 0; i < n; i++) if (one[i] !== i) for (let c = 0; c < 3; c++) X[i * 3 + c] = X[one[i] * 3 + c]; return moved;
  }
  const AIM = new Float32Array(3);
  /* onto this person's skin. S, SN: the skin's places and normals (127). small: a child's clothes are cut smaller, so folds and what stands off the body shrink with the child (29 Dec 2026) */
  async function carry(Q, S, SN, small = 1) {
    const { n, P, idx, w, off, gap, free, one, ptr, nb, loose } = Q, D = new Float32Array(n * 3), X = new Float32Array(n * 3), t0 = performance.now(); let busy = 0, t = t0; const rest = async () => { busy += performance.now() - t; await pause(); t = performance.now(); };
    for (let i = 0; i < n; i++) { const q = one[i]; if (q !== i) continue; for (let c = 0; c < 3; c++) { let s = off[i * 3 + c] * small; for (let k = 0; k < 6; k++) s += w[i * 6 + k] * S[idx[i * 6 + k] * 3 + c]; D[i * 3 + c] = s - P[i * 3 + c]; } }
    await rest();
    /* a shorter person's skirt is a shorter skirt: first everything as much smaller as the waist sits lower, then what is left over. Without that the skirt hung down from her waist at its full length, lay on the ground
       and the shoes came through it (29 Dec 2026). A country woman's saya ends just above the ankle (docs/research/CASTILIAN-DRESS.md, [S]) */
    let hi = 0, lo = 0; for (let i = 0; i < n; i++) if (one[i] === i && free[i] < .1 && P[i * 3 + 1] > .85 && P[i * 3 + 1] < 1.1) { hi += P[i * 3 + 1] + D[i * 3 + 1]; lo += P[i * 3 + 1]; } const big = lo > 0 ? Math.max(.3, Math.min(1.3, hi / lo)) - 1 : 0; api.big = big + 1;
    for (let i = 0; i < n * 3; i++) D[i] -= P[i] * big;
    /* what hangs goes with the cloth round it: back and forth over the list, so it settles in few rounds */
    for (let r = 0; r < 14; r++) { const m = loose.length; for (let j = 0; j < m; j++) { const i = loose[r & 1 ? m - 1 - j : j], a = ptr[i], b = ptr[i + 1], f = free[i] * .9; let x = 0, y = 0, z = 0; for (let k = a; k < b; k++) { const o = nb[k] * 3; x += D[o]; y += D[o + 1]; z += D[o + 2]; } const g = 1 / (b - a), o = i * 3; D[o] += (x * g - D[o]) * f; D[o + 1] += (y * g - D[o + 1]) * f; D[o + 2] += (z * g - D[o + 2]) * f; } if (r % 5 === 4) await rest(); }
    for (let i = 0; i < n; i++) { const q = one[i] * 3; for (let c = 0; c < 3; c++) X[i * 3 + c] = P[i * 3 + c] * (1 + big) + D[q + c]; }
    /* never nearer to the skin than it lay, where it lay close: a round belly has a rounder skin between two of its points */
    const up = new Float32Array(S.length / 3); for (let i = 0; i < n; i++) { if (one[i] !== i || gap[i] > .045 || free[i] > .5) continue; const j = idx[i * 6] * 3, x = SN[j] / 127, y = SN[j + 1] / 127, z = SN[j + 2] / 127, d = (X[i * 3] - S[j]) * x + (X[i * 3 + 1] - S[j + 1]) * y + (X[i * 3 + 2] - S[j + 2]) * z, u = Math.min(Math.min(gap[i], .012) - d, .02); if (u > 0) for (let k = 0; k < 6; k++) { const q = idx[i * 6 + k]; if (u > up[q]) up[q] = u; } }
    /* all that lies over one place goes out together, so that the linen never comes through the wool */
    for (let i = 0; i < n; i++) { const o = one[i] * 6; let x = 0, y = 0, z = 0; for (let k = 0; k < 6; k++) { const q = idx[o + k], u = up[q] * w[o + k] / 127; x += SN[q * 3] * u; y += SN[q * 3 + 1] * u; z += SN[q * 3 + 2] * u; } X[i * 3] += x; X[i * 3 + 1] += y; X[i * 3 + 2] += z; }
    await rest(); if (Q.under) { const a = calm(Q, X, .006, big + 1); tuck(Q, X, S, SN); api.calmed = [a, calm(Q, X, .004, big + 1), calm(Q, X, .004, big + 1)]; } const N = new Float32Array(n * 3); normals(Q, X, N); busy += performance.now() - t; api.ms = +busy.toFixed(1); return { X, N };
  }
  /* what WEAR16 asks for when it dresses one of ours: the four things it otherwise reads from files */
  api.source = async (e, I) => {
    const uid = e.dn16.uid, r = MADEDRAW16.people.get(uid), o = MADEDRAW16.shared(); if (!r || !r.pos || !o) throw Error('not made yet'); const Q = await pattern(e.set, I), G = r.G, S = r.pos.slice(), SN = r.nor.slice(), c = await carry(Q, S, SN, r.age < 16 && G.D ? Math.min(1, G.D.H / 1.68) : 1);
    const J = Q.J, ab = Q.ab.slice(0), at = J.blocks.points[0], dv = new DataView(ab), m = o.n, sk = new ArrayBuffer(m * 48), F = new Float32Array(sk), B = new Int8Array(sk), U = new Uint8Array(sk);
    for (let i = 0; i < Q.n; i++) { const p = at + i * J.stride; for (let k = 0; k < 3; k++) { dv.setFloat32(p + k * 4, c.X[i * 3 + k], true); dv.setInt8(p + 12 + k, Math.max(-127, Math.min(127, Math.round(dv.getInt8(p + 12 + k) + (c.N[i * 3 + k] - Q.N0[i * 3 + k]) * 127)))); } }
    for (let i = 0; i < m; i++) { for (let k = 0; k < 3; k++) { F[i * 12 + k] = S[i * 3 + k]; B[i * 48 + 12 + k] = SN[i * 3 + k]; } let b = 0; const w = i * 32; for (let k = 1; k < 4; k++) if (o.fix[w + 8 + k] > o.fix[w + 8 + b]) b = k; U[i * 48 + 20] = o.fix[w + 4 + b]; }
    if (Q.dead) { const L = new Uint16Array(ab, J.blocks.near[0], J.blocks.near[1] / 2); for (const t of Q.dead) L[t + 1] = L[t + 2] = L[t]; }
    if (!Q.cover) Q.cover = await cover(Q, c.X, c.N, S, SN); { const H = new Uint8Array(ab, J.blocks.hide[0], J.blocks.hide[1]), C = Q.cover; for (let i = 0; i < m; i++) if (C[i] > H[i]) H[i] = C[i]; }
    e.G16 = G; api.fitted++; return { J: { ...J, made: 1 }, ab, sk, JB: { origins: G.O.slice(0, 26).map(q => Array.from(q)), blocks: { skin: [0, m * 48] }, joints: true } };
  };
  /* the skin under it, for 055zzz7u: which triangles stay, and what is drawn in */
  api.under = e => {
    if (e.under16) return e.under16; const o = MADEDRAW16.shared(), r = MADEDRAW16.people.get(e.dn16.uid), H = e.hide, V = gl.ELEMENT_ARRAY_BUFFER, J = o.J; if (!H || !r) return null;
    const cut = (I, split) => { const out = new Uint16Array(I.length); let n = 0, head = 0; for (let t = 0; t < I.length; t += 3) { if (t === split) head = n; const p = I[t], q = I[t + 1], s = I[t + 2]; if (H[p] === 255 && H[q] === 255 && H[s] === 255) continue; out[n++] = p; out[n++] = q; out[n++] = s; } return { I: out.subarray(0, n), head, n }; };
    const near = cut(o.idx, J.head), far = cut(o.far, J.farHead), at = [], by = [], buf = d => { const was = gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING), b = gl.createBuffer(); gl.bindBuffer(V, b); gl.bufferData(V, d, gl.STATIC_DRAW); gl.bindBuffer(V, was); e.gpu.push(b); return b; };
    for (let i = 0; i < o.n; i++) if (H[i]) { const k = (H[i] === 255 ? 60 : H[i]) * 1e-4 / 127; at.push(i); for (let c = 0; c < 3; c++) by.push(-r.nor[i * 3 + c] * k); }
    return e.under16 = { ib: buf(near.I), fb: buf(far.I), head: near.head, n: near.n, farHead: far.head, far: far.n, push: { at: Uint32Array.from(at), by: Float32Array.from(by) } };
  };
  /* what somebody made has on just now: the entry of 055zzz7k, 'wait' while it is being fitted, or null (the old wardrobe) */
  api.state = (dn, age, ok) => { const e = WEAR16.dressOf && WEAR16.dressOf(dn); if (e && e.dn16) { tint(e, dn, ok); return e; } if (!WEAR16.usable()) return null; const s = api.setOf(dn, age, ok); if (!s) return null; const q = WEAR16.sets.get(s + '@made:' + dn.uid); return q && q.state === 2 ? 'wait' : null; };
  /* grown, thinner or stouter since: fitted anew beside the old one, which stays on until then */
  api.stale = e => { const r = e.dn16 && MADEDRAW16.people.get(e.dn16.uid); return !!(r && r.G && e.G16 && r.G !== e.G16 && r.pos); };
  api.tint = tint; api.pattern = pattern; if (typeof window !== 'undefined') window.MADEWEAR16 = api; return api;
})();
