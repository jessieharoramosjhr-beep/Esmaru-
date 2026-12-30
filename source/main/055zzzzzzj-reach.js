/* ===================== [REACH 16] BEGIN · owner claudeA · HH.reach16 =====================
   Jessie, 26 Dec 2026, about a scene that had to be read to be understood: "You should be able to see it from what they're doing, and then the caption should only be
   what they're saying." For that a hand has to be able to take hold of something, and stay on it while both people move.

   What it does: anybody in an acted scene (c117Cast) can be given a place in the world for either palm. The arm is worked out from the shoulder every time the body is drawn, so the
   hand stays on the cheek, the arm, the stone, while the back under it bends, sobs or is pulled away. Fingers can be closed or opened a hand at a time.
     hand(dna, side, x, y, z, k, o)   side 0 left, 1 right; k 0..1 how far it has got there; o: { roll, out, wrist } the forearm turned over, the elbow out, the wrist bent back
     fingers(dna, side, from, to, u)  two named hands of 055v (fist, open, half, limp, clasp ...) and how far between them
     watch(dna) / of(dna)             the last drawn bones of that body: 26 matrices, for taking hold of it
     clear()                          before each picture of a scene; a body nobody asks anything of costs nothing
   How: the same two-bone answer LIFT16 uses for your own arms (HH.lift16.limb), then three small corrections against where the palm really came out, because the collar bones and the
   twist of the forearm move it a little. [S] docs/HANDS.md for how far wrists and elbows turn.
   Performance: only people who are holding something; four more poses each; nothing allocated after the first time. */
HH.reach16 = (() => {
  const PALM = .07, by = new Map(), R = { err: null, miss: 0, solved: 0 }; let cur = null, full = false, inside = false, busy = 0;
  const make = () => ({ on: false, eye: false, w: null, k: [0, 0], p: [new Float64Array(3), new Float64Array(3)], e: [new Float64Array(3), new Float64Array(3)], roll: [0, 0], out: [0, 0], wrist: [.1, .1], A: new Float64Array(6), rl: [0, 0], wr: [0, 0], f: [null, null], fk: [new Array(20).fill(0), new Array(20).fill(0)], fs: [null, null], miss: [0, 0] });
  const get = d => { const id = +d.uid; let q = by.get(id); if (!q) by.set(id, q = make()); return q; }, PLAIN = {};
  function hand(d, s, x, y, z, k, o) { if (!d || !(k > 0)) return; const q = get(d), t = q.p[s]; o = o || PLAIN; t[0] = x; t[1] = y; t[2] = z; q.k[s] = k > 1 ? 1 : k; q.miss[s] = 9; /* metres, until it is solved */ q.roll[s] = o.roll || 0; q.out[s] = o.out || 0; q.wrist[s] = o.wrist ?? .1; if (!q.on) { q.on = true; busy++; } }
  function fingers(d, s, from, to, u) { if (!d) return; const F = BHANDS.poses, a = F[from], b = F[to], q = get(d), o = q.fk[s]; if (!a || !b) return; for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) o[i * 4 + j] = a[i][j] + (b[i][j] - a[i][j]) * u; q.f[s] = o; if (!q.on) { q.on = true; busy++; } }
  function watch(d) { const q = get(d); if (!q.w) q.w = new Float32Array(26 * 16); if (!q.on) { q.on = true; busy++; } return q; }
  const of = d => { const q = d && by.get(+d.uid); return q && q.w && q.w[15] ? q.w : null; };
  function clear() { HH.lastThings16?.clear(); if (!busy) return; for (const q of by.values()) { q.on = false; q.k[0] = q.k[1] = 0; q.f[0] = q.f[1] = null; } busy = 0; }
  HH.on('poseBones:pose', function (A, D, dn, o) {
    const q = cur; if (!q || !o || o.pose117 === undefined) return; const a = q.A;
    if (q.f[0] || q.f[1]) { q.fs[0] = q.f[0]; q.fs[1] = q.f[1]; o.paleCaptureHands = q.fs; o.paleCaptureWeight = 1; }
    if (!(q.k[0] > 0 || q.k[1] > 0)) return; for (let s = 0; s < 2; s++) { const k = q.k[s] > 0 ? full ? 1 : q.k[s] : 0, n = 1 - k; q.rl[s] = q.roll[s] * k; q.wr[s] = .16 * n + q.wrist[s] * k; if (!k) continue;
      if (s) { A.ra = A.ra * n + a[3] * k; A.rf = A.rf * n + a[4] * k; A.rz = A.rz * n + a[5] * k; o._ry = (o._ry || 0) * n + q.out[1] * k; } else { A.la = A.la * n + a[0] * k; A.lf = A.lf * n + a[1] * k; A.lz = A.lz * n + a[2] * k; o._ly = (o._ly || 0) * n - q.out[0] * k; } }
    o.roll16 = q.rl; o.paleCaptureWrists = q.wr;
  }, { id: 'poseBones:pose@reach16', owner: 'claudeA', order: 9500 });
  const J = new Float64Array(3);
  { const was = poseBones; poseBones = function (b, D, dn, an, mv, t, o) {
    /* everybody a scene draws has the field pose117; on her own feet (055zzzc) it is null, and until 28 Dec she was left out here: her hand never moved */ if (!busy || inside || !o || o.pose117 === undefined || !dn) return was.apply(this, arguments); const q = by.get(+dn.uid); if (!q || !q.on) return was.apply(this, arguments);
    let r; inside = true; cur = q; R.last = !(q.k[0] > 0 || q.k[1] > 0); /* the pose that stays: 055zzzzzzzy lays its changes on that one only */ try {
      if (q.k[0] > 0 || q.k[1] > 0) {
        /* first with the arms wherever the pose has them: the shoulders come out of this */ const k0 = q.k[0], k1 = q.k[1]; q.e[0].fill(0); q.e[1].fill(0); full = true; q.A.fill(0); q.A[1] = q.A[4] = .3; r = was.apply(this, arguments);
        for (let it = 0; it < 3; it++) {
          for (let s = 0; s < 2; s++) { if (!q.k[s]) continue; const m = HM.w[s ? 17 : 16], S0 = HM.w[s ? 5 : 3], e = q.e[s], p = q.p[s], X = p[0] + e[0] - S0[12], Y = p[1] + e[1] - S0[13], Z = p[2] + e[2] - S0[14], c = i => (m[i] * X + m[i + 1] * Y + m[i + 2] * Z) / (m[i] * m[i] + m[i + 1] * m[i + 1] + m[i + 2] * m[i + 2] || 1);
            HH.lift16.limb(J, D, s, c(0), c(4), c(8), s ? q.out[1] : -q.out[0]); const i = s * 3; q.A[i] = J[0]; q.A[i + 1] = J[1]; q.A[i + 2] = J[2]; }
          R.last = it === 2; r = was.apply(this, arguments);
          for (let s = 0; s < 2; s++) { if (!q.k[s]) continue; const h = HM.w[s ? 21 : 19], e = q.e[s], p = q.p[s], X = p[0] - h[12] + h[4] * PALM, Y = p[1] - h[13] + h[5] * PALM, Z = p[2] - h[14] + h[6] * PALM; q.miss[s] = Math.hypot(X, Y, Z); if (it < 2) { e[0] += X < -.1 ? -.1 : X > .1 ? .1 : X; e[1] += Y < -.1 ? -.1 : Y > .1 ? .1 : Y; e[2] += Z < -.1 ? -.1 : Z > .1 ? .1 : Z; } }
        }
        full = false; if (k0 > 0 && k0 < 1 || k1 > 0 && k1 < 1) r = was.apply(this, arguments); R.solved++; R.miss = Math.max(k0 === 1 ? q.miss[0] : 0, k1 === 1 ? q.miss[1] : 0);
      } else r = was.apply(this, arguments);
      if (q.w) for (let i = 0; i < 26; i++) { const m = HM.w[i]; if (m) q.w.set(m, i * 16); }
    } catch (e) { R.err = String(e && e.stack || e).slice(0, 300); r = was.apply(this, arguments); } finally { inside = false; full = false; cur = null; } return r; }; }
  R.solving = () => inside && !!cur && (cur.k[0] > 0 || cur.k[1] > 0);   /* this body is posed several times in one frame to bring its palms to what they hold: nothing may smooth or sway it between passes (055zzzzzz1) */
  R.each = () => [...by].filter(([, q]) => q.on).map(([id, q]) => [id, q.k.map(k => +k.toFixed(2)), q.miss.map(m => +m.toFixed(3))]);   /* for the tests: everybody who holds something, and how far off each palm is */
return Object.assign(R, { hand, fingers, watch, of, clear, get });
})();
/* ===================== [REACH 16] END ===================== */
