/* ===================== [PHOTO LENS 16] BEGIN · owner claudeA · HH.photoLens16 =====================
   Where the picture is taken from, by asking for it in words.

   Jessie, 30 Dec 2026: "Make it so that in the photo dev tool you could also change it from first person to third person or custom view", and yes to camera spots that are kept and glide from one to the next.

   A camera of a shot or of a scene is either set by hand (view: 'set') or is one of these, worked out from where the people stand:
     first      through somebody's eyes (their own head is not drawn)          third      behind and above them, as in play
     shoulder   over the shoulder of `who`, on `to`                            face       close on `who`                          eyes     closer still
     two        both in the picture                                            wide       everybody and the place                 back     from behind, walking after them
     lead       in front of them, going backwards as they come                 low        from the ground up                      above    from over them          hands    on what their hands do
   who, to: people of the shot (the first two, if not said). side: 1 or -1, which side of the line between two people the camera stays on; all views keep to the same side, so nobody seems to change places
   (the 180 degree rule of filming [S: any film school's first lesson on continuity]). near: closer or further (1 as given). Fields of the camera itself (fov, blur, roll, focus) win over the view's.
   first, third, back and lead go along with the person; the others stay where they were when the view began, unless follow: true. */
HH.photoLens16 = (() => {
  'use strict';
  const S = HH.photo16, M = { err: null }; if (!S || !S.open) return M; const { sin, cos, min, max, hypot, atan2, PI, tan } = Math, RAD = PI / 180;
  M.VIEWS = { set: 'My own view', first: 'First person', third: 'Third person', shoulder: 'Over the shoulder', face: 'Close on the face', eyes: 'Closer: the eyes', two: 'Both in the picture', wide: 'Wide: people and place', back: 'Walking behind', lead: 'Walking ahead', low: 'From the ground', above: 'From above', hands: 'The hands' };
  M.goes = { first: 1, third: 1, back: 1, lead: 1 };
  const FOV = { first: 58, third: 46, shoulder: 30, face: 26, eyes: 17, two: 34, wide: 42, back: 40, lead: 36, low: 40, above: 40, hands: 26 }, BL = { first: 0, third: 2, shoulder: 14, face: 16, eyes: 14, two: 8, wide: 0, back: 6, lead: 9, low: 5, above: 3, hands: 14 };
  const OUT = { p: [0, 0, 0], at: [0, 0, 0], yaw: 0, pitch: 0, roll: 0, fov: 40, focus: 3, blur: 0, focusOn: null, shift: null }, A = [0, 0, 0], B = [0, 0, 0], FA = [0, 0], H = [0, 0, 0], ON = { who: 0, bone: 'head' };
  const pick = (w, i) => { if (w == null) return S.cast[i] || null; const k = S.who(w); return k >= 0 ? S.cast[k] : S.cast.find(q => q.p.who === w) || S.cast[i] || null; };
  /* the place between somebody's eyes, in the shot */
  function eye(o, a) { const w = a.W; if (w && w[15]) { H[0] = w[44] + w[36] * .1 - w[40] * .02; H[1] = w[45] + w[37] * .1 - w[41] * .02; H[2] = w[46] + w[38] * .1 - w[42] * .02; return S.toShot(o, H); } const p = a.p.p || [0, 0, 0]; o[0] = p[0]; o[2] = p[2]; o[1] = (p[1] == null ? S.ground(p[0], p[2]) : p[1]) + 1.42 * (a.p.size || 1); return o; }
  /* which way somebody's body faces, in the shot: at play a body turns before its place in the shot is written, so it is asked from the bones */
  function face(o, a) { const y = (a.p.yaw || 0) * RAD; o[0] = -sin(y); o[1] = -cos(y); return o; }
  function look(o, a) { const w = a.W; if (!w || !w[15]) { const f = face(FA, a); o[0] = f[0]; o[1] = 0; o[2] = f[1]; return o; } const x = -w[40], y = -w[41], z = -w[42], l = hypot(x, y, z) || 1; o[1] = y / l; o[0] = (S.o.c * x - S.o.s * z) / l; o[2] = (S.o.s * x + S.o.c * z) / l; return o; }
  const cp = [0, 0, 0], ca = [0, 0, 0], lk = [0, 0, 0];
  function work(c) {
    const v = c.view, a = pick(c.who, 0); if (!a) return null; let b = pick(c.to, c.who == null ? 1 : -1); if (!b) b = S.cast.find(q => q !== a) || null; if (b === a) b = null; const near = c.near || 1, side = c.side || 1; eye(A, a); face(FA, a); const f0 = FA[0], f1 = FA[1]; if (b) eye(B, b); else { B[0] = A[0] + f0 * 2; B[1] = A[1]; B[2] = A[2] + f1 * 2; } let dx = B[0] - A[0], dz = B[2] - A[2]; const D = hypot(dx, dz) || 1; dx /= D; dz /= D; const nx = -dz * side, nz = dx * side; ON.who = a.i; ON.bone = 'head'; let foc = ON;
    if (v === 'first') { look(lk, a); for (let i = 0; i < 3; i++) { cp[i] = A[i] + lk[i] * .06; ca[i] = A[i] + lk[i] * 4; } foc = b ? (ON.who = b.i, ON) : null; }
    else if (v === 'third') { const n = 2.5 * near; cp[0] = A[0] - f0 * n - f1 * .5 * side; cp[1] = A[1] + .28 * near; cp[2] = A[2] - f1 * n + f0 * .5 * side; ca[0] = A[0] + f0 * 3 - f1 * .3 * side; ca[1] = A[1] - .1; ca[2] = A[2] + f1 * 3 + f0 * .3 * side; }
    else if (v === 'shoulder') { cp[0] = A[0] - dx * .78 * near + nx * .54; cp[1] = A[1] + .05; cp[2] = A[2] - dz * .78 * near + nz * .54; for (let i = 0; i < 3; i++) ca[i] = B[i] - (i === 1 ? .07 : 0); if (b) ON.who = b.i; }
    else if (v === 'face' || v === 'eyes') { const n = (v === 'eyes' ? .62 : 1.15) * near; let x = b ? dx : f0, z = b ? dz : f1; x += nx * .42; z += nz * .42; const l = hypot(x, z); cp[0] = A[0] + x / l * n; cp[1] = A[1] - .02; cp[2] = A[2] + z / l * n; ca[0] = A[0]; ca[1] = A[1] - (v === 'eyes' ? .005 : .05); ca[2] = A[2]; }
    else if (v === 'two' || v === 'wide') { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, mx = 0, mz = 0, my = 0, n = 0; for (const q of v === 'wide' ? S.cast : b ? [a, b] : [a]) { if (q.p.off) continue; eye(lk, q); const t = lk[0] * dx + lk[2] * dz; x0 = min(x0, t); x1 = max(x1, t); mx += lk[0]; mz += lk[2]; y0 = min(y0, lk[1]); y1 = max(y1, lk[1]); n++; } mx /= n; mz /= n; my = (y0 + y1) / 2; const asp = cv.width / max(1, cv.height), fv = (c.fov || FOV[v]) * RAD, w = x1 - x0 + (v === 'wide' ? 3.4 : 1.15), n1 = max(w / (2 * tan(fv / 2) * asp), ((v === 'wide' ? 3.4 : 1.05) + y1 - y0) / (2 * tan(fv / 2))) * near; cp[0] = mx + nx * n1; cp[1] = my + (v === 'wide' ? .9 : -.08); cp[2] = mz + nz * n1; ca[0] = mx; ca[1] = my - (v === 'wide' ? .45 : .24); ca[2] = mz; foc = v === 'wide' ? null : ON; }
    else if (v === 'back') { const n = 3.1 * near; cp[0] = A[0] - f0 * n; cp[1] = A[1] + .05; cp[2] = A[2] - f1 * n; ca[0] = A[0] + f0; ca[1] = A[1] - .22; ca[2] = A[2] + f1; }
    else if (v === 'lead') { const n = 2.7 * near; cp[0] = A[0] + f0 * n - f1 * .5 * side; cp[1] = A[1] - .06; cp[2] = A[2] + f1 * n + f0 * .5 * side; ca[0] = A[0]; ca[1] = A[1] - .2; ca[2] = A[2]; }
    else if (v === 'low') { const n = 2.1 * near; cp[0] = A[0] + f0 * n + nx * .7; cp[2] = A[2] + f1 * n + nz * .7; cp[1] = S.ground(cp[0], cp[2]) + .22; ca[0] = A[0]; ca[1] = A[1] - .3; ca[2] = A[2]; }
    else if (v === 'above') { const n = 2.6 * near; cp[0] = A[0] - f0 * .9 + nx * .3; cp[1] = A[1] + n; cp[2] = A[2] - f1 * .9 + nz * .3; ca[0] = A[0] + f0 * .3; ca[1] = A[1] - .8; ca[2] = A[2] + f1 * .3; }
    else if (v === 'hands') { const w = a.W; if (w && w[15]) { for (let i = 0; i < 3; i++) H[i] = (w[19 * 16 + 12 + i] + w[21 * 16 + 12 + i]) / 2; S.toShot(ca, H); } else { ca[0] = A[0] + f0 * .3; ca[1] = A[1] - .55; ca[2] = A[2] + f1 * .3; } const n = .95 * near; cp[0] = ca[0] + f0 * n * .8 + nx * n * .5; cp[1] = ca[1] + .34 * near; cp[2] = ca[2] + f1 * n * .8 + nz * n * .5; ON.bone = side > 0 ? 'rHand' : 'lHand'; }
    else return null;
    /* never in the ground; and if a wall stands between, closer than it */
    if (v !== 'first') { const g = S.ground(cp[0], cp[2]) + .12; if (cp[1] < g) cp[1] = g; const n = 14; for (let i = 3; i <= n; i++) { const t = i / n, x = S.wx(ca[0] + (cp[0] - ca[0]) * t, ca[2] + (cp[2] - ca[2]) * t), z = S.wz(ca[0] + (cp[0] - ca[0]) * t, ca[2] + (cp[2] - ca[2]) * t), y = S.o.y + ca[1] + (cp[1] - ca[1]) * t, k = get(Math.floor(x), Math.floor(y), Math.floor(z)); if (k && B0(k) && y > c117Gy(x, z) + .1) { const u = (i - 1.3) / n; for (let q = 0; q < 3; q++) cp[q] = ca[q] + (cp[q] - ca[q]) * u; break; } } }
    return foc;
  }
  const B0 = k => { const b = typeof B_ !== 'undefined' ? B_[k] : null; return b ? !!b.solid : k !== WATER && k !== LEAVES; }, B_ = typeof globalThis === 'undefined' ? null : blocks(); function blocks() { try { return eval('B'); } catch (_) { return null; } }
  /* the camera c as it stands now. What does not go along keeps its place from the moment the view began (c is a plain object of the shot: the place is remembered beside it) */
  const KEPT = new WeakMap(); let frame = -1, last = null;
  M.see = function (c) { if (last === c && frame === S.frames && !M.fresh) return OUT; last = c; frame = S.frames; const goes = M.goes[c.view] || c.follow !== false && !S.playing || c.follow, k = goes ? null : KEPT.get(c); let foc = k ? k.foc : null; if (k) for (let i = 0; i < 3; i++) { cp[i] = k.p[i]; ca[i] = k.at[i]; } else { foc = work(c); if (!goes && S.cast.length && S.cast.every(a => a.p.off || a.W[15])) KEPT.set(c, { p: cp.slice(), at: ca.slice(), foc: foc && Object.assign({}, foc) }); }
    for (let i = 0; i < 3; i++) { OUT.p[i] = cp[i] + (c.move ? c.move[i] || 0 : 0); OUT.at[i] = ca[i] + (c.aim ? c.aim[i] || 0 : 0); } OUT.fov = c.fov || FOV[c.view] || 40; OUT.blur = c.blur ?? BL[c.view] ?? 0; OUT.f = c.f || 0; OUT.roll = c.roll || 0; OUT.focusOn = c.focusOn || (c.focus ? null : foc); OUT.focus = c.focus || hypot(ca[0] - cp[0], ca[1] - cp[1], ca[2] - cp[2]); OUT.shift = c.shift || null; return OUT; };
  M.forget = c => KEPT.delete(c); M.eye = eye; M.face = face;
  /* the same picture as a camera of one's own: what taking hold of the lens does */
  M.own = c => { const o = c.view && c.view !== 'set' ? M.see(c) : c, x = o.at ? o.at[0] - o.p[0] : 0, y = o.at ? o.at[1] - o.p[1] : 0, z = o.at ? o.at[2] - o.p[2] : 0, r = { p: o.p.map(v => +v.toFixed(4)), yaw: o.at ? +(atan2(-x, -z) / RAD).toFixed(3) : o.yaw || 0, pitch: o.at ? +(atan2(y, hypot(x, z)) / RAD).toFixed(3) : o.pitch || 0, roll: o.roll || 0, fov: o.fov, focus: +(S.focus()).toFixed(3), blur: o.blur || 0 }; if (c.focusOn && c.view === 'set') r.focusOn = c.focusOn; return r; };
  return M;
})();
/* ===================== [PHOTO LENS 16] END ===================== */
