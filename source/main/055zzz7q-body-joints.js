/* The joints between his bones (BODYJOINT16). Jessie, 26 Dec: "Fix his body model (s) to fit that photo realism".
   What it does: his skin hangs on 26 bones and, since this, on joints more that exist for the skin alone.
     Elbow, hip and knee have one each, turned half way from one bone to the next. Bending in two small steps costs the
   flesh hardly any thickness, where one big step pinches it flat like a hose.
     Each shoulder has a handful (mateo.json, `girdle`). A shoulder is not a hinge: the collar bone lifts, the blade turns
   outwards round the ribs, the muscle on top bunches short and stays on the shoulder while the arm goes up past it, and
   the armpit opens between the breast muscle in front and the broad muscle of the back behind. All that was worked out
   once, outside the game, on a soft body with his bones in it, for some forty ways of holding the arm (tools/people/
   shoulder); from it come these joints, and what of each point of his skin hangs on which. In the game the arm's
   turn is compared with those forty, and each joint goes where the nearest of them, blended, want it. With the arms
   hanging they all stand still.
     A shirt or coat that is sewn to the same joints (055zzz7k, `girdle` in its json) rises with the arm as the skin does:
   cloth() works them out for it, and rises() notes that under this garment the skin moves as if it were bare. Under older
   clothes, which hang on the 26 bones alone and do not rise, the shoulders follow the cloth instead (a second table,
   `under`), or his skin would come out at the neck.
     Four joints a point cannot press skin together: with the arm right up it stood in hard ledges on the shoulder, like a doll's. So his bare skin also has four shapes of its own, a small move for each point before
   the joints take it along (`shape`, tools/people/shoulder/shape.py). How much of each there is for the way the arm is held is worked out here with the joints and left in `mend`, four for his left and four for his
   right; the shader adds them. None with the arms hanging, and none under clothes, which have only the joints.
   How: the game's skin shader takes 56 matrices (055zzz7a). Slots 26 to 55 hold fingers of the sculpted hands, which his
   body never uses, so write() puts the joints there just before the upload and back() returns what was there. No pose,
   no weapon and no first-person view reads them: the bones are exactly where they were.
   Somebody whose shoulders have not been worked out has two joints a side, blade and shoulder; clothes sewn to those get them
   the same way (plain(e), Halen Reed's tunic, 29 Dec 2026).
   Nothing is made anew while playing: a few tables are used again and again. Both shoulders take about 20 000
   multiplications for a drawing of him, 17 millionths of a second on the machine that built it.
   Research: docs/research/BODY-ANATOMY.md (how arm, blade and collar bone share the lift; what is seen of it on the
   skin; how skinning loses thickness and the joints that cure it, Mohr & Gleicher 2003; joints and weights found from
   examples, Le & Deng 2012). Owner claude1. */
const BODYJOINT16 = (() => {
  const N = 10, AT = 26, ALL = 30, keep = new Float32Array(ALL * 16), I9 = [1, 0, 0, 0, 1, 0, 0, 0, 1], T = new Float64Array(12), q = new Float64Array(4), a3 = new Float64Array(3), b3 = new Float64Array(3), R = new Float64Array(9);
  const api = { on: true, write, back, cloth, raised, rises: hide => { sewn.add(hide); over.delete(hide); }, mend: new Float32Array(8), n: 0 }; let held = null; const SEWN = new Float32Array(52 * 16), rows = new Float32Array(2 * 10 * 12);
  /* where the point c goes with the bone whose matrix starts at o */
  const go = (B, o, O, k, c, i, out) => { const x = c[i] - O[k], y = c[i + 1] - O[k + 1], z = c[i + 2] - O[k + 2]; for (let r = 0; r < 3; r++) out[r] = B[o + r] * x + B[o + 4 + r] * y + B[o + 8 + r] * z + B[o + 12 + r]; };
  const ease = (a, b, x) => { x = x <= a ? 0 : x >= b ? 1 : (x - a) / (b - a); return x * x * (3 - 2 * x); };
  /* does what he wears lie over his shoulders? hide: what it leaves out of his skin, a number a point (255: all of it). Looked up once for each garment. 0 no, 1 yes, 2 yes and it is sewn to the same joints */
  const over = new WeakMap(), sewn = new WeakSet();
  function covered(e, hide) {
    if (!hide) return 0; let c = over.get(hide); if (c !== undefined) return c; const u = new Uint8Array(e.skin); let n = 0, h = 0;
    for (let i = 0, p = 20; i < e.n; i++, p += 48) { let w = 0; for (let k = 0; k < 4; k++) { const j = u[p + k]; if (j >= AT && j < AT + 4 || j >= AT + N) w += u[p + 4 + k]; } if (w > 80) { n++; if (hide[i] === 255) h++; } }
    c = n > 0 && h > n * .5 ? sewn.has(hide) ? 2 : 1 : 0; over.set(hide, c); return c;
  }
  /* the turn from bone p to bone c (where their matrices start) as p sees it, into R, rows first. p is undone, not only turned back: the game draws people at .85 of their size and may squeeze them sideways. V: any place, seen from p's joint */
  const U = new Float64Array(9), V = new Float64Array(3);
  function undo(B, p) {
    const a0 = B[p], a1 = B[p + 1], a2 = B[p + 2], b0 = B[p + 4], b1 = B[p + 5], b2 = B[p + 6], c0 = B[p + 8], c1 = B[p + 9], c2 = B[p + 10], n0 = b1 * c2 - b2 * c1, n1 = b2 * c0 - b0 * c2, n2 = b0 * c1 - b1 * c0, d = 1 / (a0 * n0 + a1 * n1 + a2 * n2 || 1);
    U[0] = n0 * d; U[1] = n1 * d; U[2] = n2 * d; U[3] = (c1 * a2 - c2 * a1) * d; U[4] = (c2 * a0 - c0 * a2) * d; U[5] = (c0 * a1 - c1 * a0) * d; U[6] = (a1 * b2 - a2 * b1) * d; U[7] = (a2 * b0 - a0 * b2) * d; U[8] = (a0 * b1 - a1 * b0) * d;
  }
  function turn(B, p, c) { undo(B, p); for (let k = 0; k < 3; k++) { const x = B[c + k * 4], y = B[c + k * 4 + 1], z = B[c + k * 4 + 2]; for (let r = 0; r < 3; r++) R[r * 3 + k] = U[r * 3] * x + U[r * 3 + 1] * y + U[r * 3 + 2] * z; } }
  /* the shoulders. g: at (the ways of holding the arm, 9 numbers each), free and under (for each joint 12 numbers and 12 for every way, whole numbers of `unit`), f (how much of the arm's own turn a joint has from the start), slot [left, right].
     Everything is laid down for his left side; the right one is the same in a mirror */
  let near = null;
  function shoulders(e, g, B, still, to, mend) {
    if (!g.t) { const k = g.unit || 1, big = l => Float32Array.from(l, v => v * k); g.t = { at: Float32Array.from(g.at), free: big(g.free), under: big(g.under || g.free), shape: g.shape ? Float32Array.from(g.shape.c, v => v * g.shape.unit) : null }; }
    const O = e.O, C = e.Ox, n = g.at.length / 9, at = g.t.at, tab = still ? g.t.under : g.t.free, soft = g.soft * g.soft; if (!near || near.length < n) near = new Float64Array(n);
    for (let s = 0; s < 2; s++) {
      const m = s ? -1 : 1, c = (s ? 5 : 3) * 16, a = s ? 15 : 9; turn(B, 16, c); if (s) { R[1] = -R[1]; R[2] = -R[2]; R[3] = -R[3]; R[6] = -R[6]; }
      for (let i = 0, q = 0; i < n; i++, q += 9) { let tr = 0; for (let k = 0; k < 9; k++) tr += R[k] * at[q + k]; near[i] = Math.sqrt(Math.max(0, 3 - tr) + soft); }
      if (mend && g.t.shape) for (let k = 0, q = g.t.shape; k < 4; k++) { let v = q[k]; for (let i = 0; i < n; i++) v += near[i] * q[4 + i * 4 + k]; mend[s * 4 + k] = v; }
      /* where the arm's joint stands now, seen from the chest: it moves a centimetre with the collar bone */
      const dx = B[c + 12] - B[28], dy = B[c + 13] - B[29], dz = B[c + 14] - B[30], ox = O[a] * m, oy = O[a + 1], oz = O[a + 2]; for (let r = 0; r < 3; r++) V[r] = U[r * 3] * dx + U[r * 3 + 1] * dy + U[r * 3 + 2] * dz + O[3 + r]; V[0] *= m;
      for (let j = 0, q = 0; j < g.f.length; j++) {
        for (let k = 0; k < 12; k++) T[k] = tab[q++]; for (let i = 0; i < n; i++) { const w = near[i]; for (let k = 0; k < 12; k++) T[k] += w * tab[q++]; }
        const f = g.f[j], h = 1 - f, slot = g.slot[s][j], o = slot * 16; for (let r = 0; r < 3; r++) { const u = R[r * 3], v = R[r * 3 + 1], w = R[r * 3 + 2]; T[r * 4] += u * f + I9[r * 3] * h; T[r * 4 + 1] += v * f + I9[r * 3 + 1] * h; T[r * 4 + 2] += w * f + I9[r * 3 + 2] * h; T[r * 4 + 3] += (V[r] - u * ox - v * oy - w * oz) * f; }
        if (s) { T[1] = -T[1]; T[2] = -T[2]; T[3] = -T[3]; T[4] = -T[4]; T[8] = -T[8]; }
        if (slot < 36) { const i = (slot - AT) * 3; for (let r = 0; r < 3; r++) T[r * 4 + 3] += T[r * 4] * C[i] + T[r * 4 + 1] * C[i + 1] + T[r * 4 + 2] * C[i + 2]; }   /* places from 36 on are measured from the ground, not from a joint (055zzz7a, org) */
        for (let r = 0; r < 3; r++) T[r * 4 + 3] -= O[3 + r];
        for (let k = 0; k < 4; k++) { const u = T[k], v = T[4 + k], w = T[8 + k]; for (let r = 0; r < 3; r++) to[o + k * 4 + r] = B[16 + r] * u + B[20 + r] * v + B[24 + r] * w; to[o + k * 4 + 3] = k > 2 ? 1 : 0; }
        for (let r = 0; r < 3; r++) to[o + 12 + r] += B[28 + r];
      }
    }
  }
  /* is a bare arm up, more than 60 degrees from the chest? Then his shoulders are drawn from the full list a little further off (055zzz7l): the short one has too few points to go over the crease of a lifted shoulder and tore open there */
  function raised(e, hide) {
    if (!api.on || !e.J.girdle || !e.Ox || covered(e, hide)) return false; const B = HU.bones, l = Math.hypot(B[20], B[21], B[22]);
    for (let o = 48; o < 81; o += 32) if (B[20] * B[o + 4] + B[21] * B[o + 5] + B[22] * B[o + 6] < .5 * l * Math.hypot(B[o + 4], B[o + 5], B[o + 6])) return true; return false;
  }
  function write(e, hide) {
    const J = e && e.J && e.J.joints; if (!api.on || !J || !e.Ox) api.mend.fill(0); if (!api.on || !J || !e.Ox || held) return; const B = HU.bones, O = e.O, C = e.Ox; for (let i = 0; i < ALL * 16; i++) keep[i] = B[AT * 16 + i]; held = B; api.n++; const how = covered(e, hide), still = how === 1, G = e.J.girdle; if (how || !G || !G.shape) api.mend.fill(0); if (G) shoulders(e, G, B, still, B, how ? null : api.mend);
    for (let i = G ? 4 : 0; i < N; i++) {
      const j = J[i], p = j[0] * 16, c = j[1] * 16, f = j[2], o = (AT + i) * 16;
      turn(B, p, c);   /* as an axis and an angle: */
      const t = R[0] + R[4] + R[8];
      if (t > 0) { const s = Math.sqrt(t + 1) * 2; q[3] = s / 4; q[0] = (R[7] - R[5]) / s; q[1] = (R[2] - R[6]) / s; q[2] = (R[3] - R[1]) / s; }
      else if (R[0] > R[4] && R[0] > R[8]) { const s = Math.sqrt(1 + R[0] - R[4] - R[8]) * 2; q[3] = (R[7] - R[5]) / s; q[0] = s / 4; q[1] = (R[1] + R[3]) / s; q[2] = (R[2] + R[6]) / s; }
      else if (R[4] > R[8]) { const s = Math.sqrt(1 + R[4] - R[0] - R[8]) * 2; q[3] = (R[2] - R[6]) / s; q[0] = (R[1] + R[3]) / s; q[1] = s / 4; q[2] = (R[5] + R[7]) / s; }
      else { const s = Math.sqrt(1 + R[8] - R[0] - R[4]) * 2; q[3] = (R[3] - R[1]) / s; q[0] = (R[2] + R[6]) / s; q[1] = (R[5] + R[7]) / s; q[2] = s / 4; }
      const g = q[3] < 0 ? -1 : 1, l = Math.sqrt(q[0] * q[0] + q[1] * q[1] + q[2] * q[2]), th = 2 * Math.atan2(l, q[3] * g), h = l > 1e-9 ? g / l : 0, x = q[0] * h, y = q[1] * h, z = q[2] * h;
      const cs = Math.cos(th * f), sn = Math.sin(th * f), m = 1 - cs;
      R[0] = cs + x * x * m; R[1] = x * y * m - z * sn; R[2] = x * z * m + y * sn; R[3] = y * x * m + z * sn; R[4] = cs + y * y * m; R[5] = y * z * m - x * sn; R[6] = z * x * m - y * sn; R[7] = z * y * m + x * sn; R[8] = cs + z * z * m;
      if (j[6] && !still) { const u = j[6] * ease(.5, 2.4, Math.abs(x) * th), cu = Math.cos(u), su = Math.sin(u); for (let k = 0; k < 3; k++) { const v = R[k], w = R[3 + k]; R[k] = cu * v - su * w; R[3 + k] = su * v + cu * w; } }   /* the blade's roll, for an arm lifted to the front */
      for (let k = 0; k < 3; k++) { const u = R[k], v = R[3 + k], w = R[6 + k]; for (let r = 0; r < 3; r++) B[o + k * 4 + r] = B[p + r] * u + B[p + 4 + r] * v + B[p + 8 + r] * w; B[o + k * 4 + 3] = 0; }
      go(B, p, O, j[0] * 3, C, i * 3, a3); go(B, c, O, j[1] * 3, C, i * 3, b3);
      const up = !still && (j[3] || j[4]) ? ease(.5, 2.4, th) : 0, sx = j[3] * up, sy = j[4] * up, sz = (j[5] || 0) * up;
      for (let r = 0; r < 3; r++) B[o + 12 + r] = a3[r] * (1 - f) + b3[r] * f + B[p + r] * sx + B[p + 4 + r] * sy + B[p + 8 + r] * sz;
      B[o + 15] = 1;
    }
  }
  /* the same for a body whose shoulders have not been worked out (no `girdle`): two joints a side, blade and shoulder, as write() lays them under the skin. The other sixteen stay unused. Without this Halen's tunic
     stayed on his chest while the skin of his shoulders rose with the arms, and came out through the back of it */
  function plain(e) {
    if (!api.on || !e.Ox || held) return null; const B = HU.bones, C = e.Ox; write(e, null); rows.fill(0);
    for (let i = 0, k = 0; i < 4; i++) { const o = (AT + i) * 16, c = i * 3; for (let r = 0; r < 3; r++) { const u = B[o + r], v = B[o + 4 + r], w = B[o + 8 + r]; rows[k++] = u; rows[k++] = v; rows[k++] = w; rows[k++] = B[o + 12 + r] - u * C[c] - v * C[c + 1] - w * C[c + 2]; } }
    back(); return rows;
  }
  /* the joints of both shoulders for clothes that are sewn to them: three rows each, left and right in turn, already moved back from their places at rest. An arm that is folded away
     (before his own eyes only one is there, 055zzz7t) has none */
  function cloth(e) {
    const g = e && e.J && e.J.girdle; if (!g && e && e.J && e.J.joints) return plain(e); if (!api.on || !g || !e.Ox || g.slot[0].length !== 10) return null; const B = HU.bones, C = e.Ox; shoulders(e, g, B, false, SEWN);
    for (let i = 0, k = 0; i < 20; i++) {
      const s = g.slot[i & 1][i >> 1], o = s * 16, c = (s - AT) * 3, a = i & 1 ? 80 : 48; if (!B[a] && !B[a + 1] && !B[a + 2]) { rows.fill(0, k, k += 12); continue; }
      const x = s < 36 ? C[c] : 0, y = s < 36 ? C[c + 1] : 0, z = s < 36 ? C[c + 2] : 0; for (let r = 0; r < 3; r++) { const u = SEWN[o + r], v = SEWN[o + 4 + r], w = SEWN[o + 8 + r]; rows[k++] = u; rows[k++] = v; rows[k++] = w; rows[k++] = SEWN[o + 12 + r] - u * x - v * y - w * z; }
    }
    return rows;
  }
  function back() { if (!held) return; for (let i = 0; i < ALL * 16; i++) held[AT * 16 + i] = keep[i]; held = null; }
  return api;
})();
try { window.BODYJOINT16 = BODYJOINT16; } catch (_) {}
