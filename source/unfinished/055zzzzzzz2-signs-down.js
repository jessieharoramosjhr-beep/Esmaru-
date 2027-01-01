/* ===================== [SIGNS DOWN 16] BEGIN · owner claudeA · HH.signs16 =====================
   Jessie, 28 Dec 2026: "Make it so that the eagle eye can help you find her dead body in the mission", then "So not necessarily in the mission, but like in gameplay, and then the mission would
   start once you find the body." And from 25 Dec: "Signs, no marker". So this is Lisuna's ordinary free time: nothing tells you to go, and everything here can be missed.
     the birds   gulls going round and round over one place on the shore, seen from the slope and from the houses. They don't cry. When she sees who it is they go up, and don't go far.
     the prints  one line of bare feet, from the houses past the rock with the cord to where she lies. None come back up. On bare sand they can be seen by anybody who looks down.
     the Eye     (hers, 055zzzz: L3 + R3, V) opened anywhere: the birds stand out however far off they are; near the line, every print of it shows, on grass and rock too, white like all her own
                 people's, with a slow brightening that runs the way the feet went; the cord on the rock; and, from as far as she sees, the shape of somebody lying on the sand.
     found       the moment she sees her for herself, the Eye shuts and THE LAST LINE begins (055zzzzzze). Nothing starts before that.
   Cause and effect: story.strandTrail once she has known the feet for whose they are ("Aulinai's feet."). The way is a real one: the easiest walk over this island's own ground, round its trees and rocks.
   Research: docs/plans/STALKING-EYE-SOURCES.md (tracking is learned; a bare print shows heel, ball and toes), docs/FOLLOWING-HER.md. [G] that a line of prints lasts two days above the tide.
   Uses: STALK EYE 16 (`more`), LAST THINGS 16 (the pressed sand), HER KNOT 16, the gull of the days after. Performance: the way is searched once, in slices of 1500 cells a step; prints and
   birds live in typed arrays; five birds and one buffer of prints while she lies there, and nothing at all otherwise. Saves: story.strandTrail, optional. */
HH.signs16 = (() => {
  const L = HH.lastLine16, E = HH.stalkEye16, T16 = HH.lastThings16; if (!L || !L.tick || !E || !E.more) return null;
  const G = { on: true, err: null, n: 0, id: 0, up: 0, len: 0, ms: 0, shown: 0, birds: 0, stage: '' }, BIRDS = 5, FAR = 190, MAX = 420, TAU = 6.28318, cl = (v, a, b) => v < a ? a : v > b ? b : v;
  const PR = new Float32Array(MAX * 5), BD = new Float32Array(BIRDS * 5), bad = (e, w) => { G.err = w + ' ' + String(e && e.stack || e).slice(0, 300); };

  /* ---------- the way she went: the easiest walk between two places, found once ---------- */
  let F = null;   /* the search that is running */
  function field(B, home) {
    const x0 = Math.max(2, Math.floor(Math.min(B.x, home.x) - 26)), z0 = Math.max(2, Math.floor(Math.min(B.z, home.z) - 26)), x1 = Math.min(SX - 3, Math.ceil(Math.max(B.x, home.x) + 26)), z1 = Math.min(SZ - 3, Math.ceil(Math.max(B.z, home.z) + 26)), W = x1 - x0 + 1, H = z1 - z0 + 1, n = W * H;
    const f = { x0, z0, W, H, h: new Float32Array(n), add: new Float32Array(n), d: new Float32Array(n), from: new Int32Array(n), hc: new Float32Array(n * 3), hi: new Int32Array(n * 3), hn: 0, legs: [], row: 0, stage: 'ground' };
    f.near = (x, z, r, c) => { for (let j = Math.floor(z - r); j <= Math.ceil(z + r); j++) for (let i = Math.floor(x - r); i <= Math.ceil(x + r); i++) { const a = i - x0, b = j - z0; if (a >= 0 && b >= 0 && a < W && b < H && Math.hypot(i + .5 - x, j + .5 - z) < r + .35) f.add[a + b * W] = Math.max(f.add[a + b * W], c); } };
    for (const t of treeCanopies) if (!t.felled && !t._fell) f.near(t.x, t.z, .9, 14); for (const p of props) if (p.t) f.near(p.cx, p.cz, .8, 14); return f;
  }
  const cell = (f, x, z) => cl(Math.floor(x) - f.x0, 0, f.W - 1) + cl(Math.floor(z) - f.z0, 0, f.H - 1) * f.W;
  function push(f, c, i) { if (f.hn >= f.hi.length) return; let k = f.hn++; const C = f.hc, I = f.hi; while (k > 0) { const p = (k - 1) >> 1; if (C[p] <= c) break; C[k] = C[p]; I[k] = I[p]; k = p; } C[k] = c; I[k] = i; }
  function pop(f) { const C = f.hc, I = f.hi, r = I[0]; f.pc = C[0]; const n = --f.hn; if (n > 0) { const c = C[n], i = I[n]; let k = 0; for (;;) { let q = k * 2 + 1; if (q >= n) break; if (q + 1 < n && C[q + 1] < C[q]) q++; if (C[q] >= c) break; C[k] = C[q]; I[k] = I[q]; k = q; } C[k] = c; I[k] = i; } return r; }
  function root(f, x, z, goal) { f.d.fill(1e9); f.from.fill(-1); f.hn = 0; const i = cell(f, x, z); f.d[i] = 0; push(f, 0, i); f.goal = goal; f.stage = 'search'; }
  /* n cells at a time. true when the goal has been reached or there is nowhere left to go */
  function search(f, n) {
    const { W, H, h, d, from, add } = f; while (n-- > 0) {
      if (!f.hn) return true; const i = pop(f); if (f.pc > d[i] + 1e-4) continue; if (i === f.goal) return true; const a = i % W, b = (i / W) | 0;
      for (let q = -1; q < 2; q++) for (let p = -1; p < 2; p++) { if (!p && !q) continue; const x = a + p, z = b + q; if (x < 0 || z < 0 || x >= W || z >= H) continue; const j = x + z * W, l = p && q ? 1.414 : 1, dh = Math.abs(h[j] - h[i]); if (h[j] < SEA + .35 || dh > .8 * l) continue; const c = d[i] + l * (1 + dh * dh * 5) + add[j]; if (c < d[j]) { d[j] = c; from[j] = i; push(f, c, j); } }
    } return false;
  }
  /* from the goal back to the root: the way somebody walks to it */
  function walk(f, out) { if (f.d[f.goal] > 1e8) return false; for (let i = f.goal, k = 0; i >= 0 && k < 4000; i = f.from[i], k++) out.push([f.x0 + i % f.W + .5, f.z0 + ((i / f.W) | 0) + .5]); return true; }
  function find(q) {
    const B = L.lies(q.site), t0 = performance.now(); if (G.id !== B.k) { G.id = B.k; G.n = 0; F = field(B, q.home); F.B = { x: B.x, z: B.z }; F.home = { x: q.home.x, z: q.home.z }; G.stage = 'looking'; return; }
    const f = F, K = HH.herKnot16; if (!f) return; if (K && K.on && K.place && !K.done) { K.place(q, 4); if (!K.done) return; }
    if (f.stage === 'ground') { for (let r = 0; r < 24 && f.row < f.H; r++, f.row++) for (let a = 0; a < f.W; a++) f.h[a + f.row * f.W] = c117Gy(f.x0 + a + .5, f.z0 + f.row + .5); if (f.row >= f.H) { f.K = K && K.ok ? { x: K.x + Math.cos(K.yaw) * -.9, z: K.z + Math.sin(K.yaw) * .9 } : null; const g = f.K || f.home; root(f, f.B.x, f.B.z, cell(f, g.x, g.z)); } }
    else if (f.stage === 'search' && search(f, 1500)) { const P2 = []; if (walk(f, P2)) f.legs.unshift(P2); if (f.K && f.legs.length === 1 && !f.second) { f.second = true; root(f, f.K.x, f.K.z, cell(f, f.home.x, f.home.z)); } else { lay(f); F = null; } }
    G.ms = Math.max(G.ms, performance.now() - t0);
  }
  /* bare feet, one step after another: smoothed, a little uneven, a pace of 62 cm; shorter where it is steep */
  function lay(f) {
    let p = []; for (const l of f.legs) for (const c of l) p.push(c); if (p.length < 6) { G.stage = 'no way'; return; } const e = p[p.length - 1]; e[0] = f.B.x; e[1] = f.B.z;
    for (let r = 0; r < 5; r++) for (let i = 1, a = p[0]; i < p.length - 1; i++) { const b = p[i], c = p[i + 1], x = (a[0] + b[0] * 2 + c[0]) / 4, z = (a[1] + b[1] * 2 + c[1]) / 4; a = [b[0], b[1]]; b[0] = x; b[1] = z; }
    let run = 0, next = .3, side = 1, n = 0; G.len = 0; const all = []; for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 1e-4) continue; const yaw = Math.atan2(b[0] - a[0], b[1] - a[1]); while (next <= run + l) { const u = (next - run) / l, k = all.length, x = a[0] + (b[0] - a[0]) * u, z = a[1] + (b[1] - a[1]) * u; side = -side; const o = side * (.075 + .03 * c117H(k, 3, 7)); all.push([x + Math.cos(yaw) * o, z - Math.sin(yaw) * o, yaw + side * .09 + (c117H(k, 5, 7) - .5) * .16, side]); next += .62 + (c117H(k, 9, 7) - .5) * .1; } run += l; }
    /* they begin a little way from the houses, where nobody else's feet are, and stop where the men's begin */
    const keep = all.filter(q => Math.hypot(q[0] - f.home.x, q[1] - f.home.z) > 13 && Math.hypot(q[0] - f.B.x, q[1] - f.B.z) > 2.3), from = Math.max(0, keep.length - MAX); for (let i = from; i < keep.length; i++) { const q = keep[i], o = n * 5; PR[o] = q[0]; PR[o + 1] = c117Gy(q[0], q[1]); PR[o + 2] = q[1]; PR[o + 3] = q[2]; PR[o + 4] = q[3]; n++; } G.n = n; G.len = run; G.stage = 'laid'; if (T16 && T16.feet) T16.feet(G.id, PR, n);
  }

  /* ---------- drawn: birds and pressed sand ---------- */
  let last = 0; function world(q) {
    const B = L.spot, t = performance.now() * .001, dt = Math.min(.1, t - last); last = t; G.birds = 0; if (!B) return; const live = L.live, light = typeof gameHour !== 'function' || q.id !== 'later16'; G.up += ((live ? 1 : 0) - G.up) * (1 - Math.exp(-dt * (live ? 1.5 : .3)));
    const d = Math.hypot(P.x - B.x, P.z - B.z); if (T16 && T16.feetOn && G.n && d < 60) T16.feetOn(G.id); if (!light || d > FAR) return;
    for (let i = 0; i < BIRDS; i++) {
      const ph = i * 2.399, r0 = 7.5 + 1.2 * i, w = t * 7 / r0 + ph /* as fast as a gull must be to stay up, docs/research/GULLS.md */, r = r0 * (1 + .6 * G.up), x = B.x + Math.sin(w) * r + 1.5 * Math.sin(t * .11 + ph), z = B.z + Math.cos(w) * r + 1.5 * Math.cos(t * .13 + ph), y = B.y + 8.5 + 1.7 * i + Math.sin(t * .5 + ph) * 1.1 + 7 * G.up, o = i * 5, glide = .5 + .5 * Math.sin(t * .37 + ph * 2);
      BD[o] = x; BD[o + 1] = y; BD[o + 2] = z; BD[o + 3] = w; G.birds++; c117Put('gull16', c117TRS(x, y, z, w - Math.PI / 2 + Math.PI, 0, .34 + (.05 + .20 * G.up + .13 * (1 - glide)) * Math.sin(t * (6.2 + .3 * i) + ph), 1.3));
    }
  }

  /* ---------- in the Eye ---------- */
  let seeT = 0, open = 0, bodyOn = false; const VIS = new Uint8Array(BIRDS + 1);
  E.more.push(X => {
    const q = G.q; G.shown = 0; if (!G.on || !q || !q.site || q.story.strand || L.live) return; const c = X.c, R = X.R, t = performance.now() * .001; open = X.open; if ((seeT -= X.dt) <= 0) { seeT = .25; for (let i = 0; i < G.birds; i++) VIS[i] = X.sees(BD[i * 5], BD[i * 5 + 1], BD[i * 5 + 2]) ? 1 : 0; const K = HH.herKnot16; VIS[BIRDS] = K && K.ok && !q.story.strandKnot && Math.hypot(K.x - P.x, K.z - P.z) < R && X.sees(K.x, K.top + .1, K.z) ? 1 : 0; }
    /* the birds: two wings, the way a gull is seen from a long way off, tilting and beating as it does. Never smaller than the eye can hold */
    for (let i = 0; i < G.birds; i++) if (VIS[i] && X.proj(BD[i * 5], BD[i * 5 + 1], BD[i * 5 + 2], X.SC)) { const w = BD[i * 5 + 3] + P.yaw, px = X.dpr, e = Math.max(6.5 * px, innerHeight * px * .95 / X.SC[2]), sx = e * (.45 + .55 * Math.abs(Math.cos(w))), up = e * (.30 + .16 * Math.sin(t * 5 + i * 2)), tl = Math.sin(w) * e * .3, x = X.SC[0], y = X.SC[1]; c.lineCap = 'round'; for (let j = 0; j < 2; j++) { c.strokeStyle = X.WHITE + (j ? '.92)' : '.20)'); c.lineWidth = (j ? 1.5 : 6) * px; c.beginPath(); c.moveTo(x - sx, y - up * .35 + tl); c.quadraticCurveTo(x - sx * .5, y - up * 1.5 + tl * .5, x, y); c.quadraticCurveTo(x + sx * .5, y - up * 1.5 - tl * .5, x + sx, y - up * .35 - tl); c.stroke(); } }
    if (VIS[BIRDS]) { const K = HH.herKnot16; X.capsule(K.x - .10, K.top + .03, K.z, K.x + .10, K.top + .03, K.z, .12, X.WHITE); }
    /* the feet: heel, ball and, near enough, the toes. What brightens runs the way she walked */
    let close = 0; for (let i = 0; i < G.n; i++) { const o = i * 5, x = PR[o], y = PR[o + 1] + .03, z = PR[o + 2], dx = x - P.x, dz = z - P.z; if (dx > R || dx < -R || dz > R || dz < -R) continue; const d = Math.hypot(dx, dz); if (d > R) continue; const s = Math.sin(PR[o + 3]), k = Math.cos(PR[o + 3]); if (!X.proj(x - s * .10, y, z - k * .10, X.SC) || !X.proj(x + s * .12, y, z + k * .12, X.SD)) continue;
      const hx = X.SC[0], hy = X.SC[1], tx = X.SD[0], ty = X.SD[1], ax = tx - hx, ay = ty - hy, len = Math.hypot(ax, ay); if (len < .5) continue; if (d < 13) close++; G.shown++; const wave = S.reduce ? .3 : Math.max(0, Math.sin(i * .30 - t * 2.6)), al = cl(1 - .62 * d / R, .3, 1) * (.62 + .38 * wave), an = Math.atan2(ay, ax), wd = Math.max(1.3, len * .22), px = X.dpr;
      c.fillStyle = X.WHITE + (al * .22).toFixed(2) + ')'; c.beginPath(); c.ellipse(hx + ax * .5, hy + ay * .5, len * .72 + 3 * px, wd + 4 * px, an, 0, TAU); c.fill(); c.fillStyle = X.WHITE + (al * .8).toFixed(2) + ')';
      c.beginPath(); c.ellipse(hx + ax * .10, hy + ay * .10, Math.max(1.2, len * .24), wd * .72, an, 0, TAU); c.ellipse(hx + ax * .62, hy + ay * .62, Math.max(1.4, len * .30), wd, an, 0, TAU); c.fill();
      if (len > 9) { const nx = -ay / len, ny = ax / len, sd = PR[o + 4]; for (let j = 0; j < 5; j++) { const v = (j - 2) / 2 * sd, u = 1.08 - .035 * j * j * .5, r = len * (j ? .052 : .078); c.beginPath(); c.arc(hx + ax * u + nx * v * wd * .82, hy + ay * u + ny * v * wd * .82, r, 0, TAU); c.fill(); } } }
    if (close > 5 && open > 1.8 && !q.story.strandTrail) { q.story.strandTrail = true; E.think('Aulinai’s feet.'); }
  });

  { const was = L.cast; L.cast = function (h, q) { const r = was.apply(this, arguments); try { if (G.on && q.site && !q.story.strand && L.on) world(q); } catch (e) { bad(e, 'world'); G.on = false; } return r; }; }
  { const was = L.tick; L.tick = function (dt, leg, b, held, q) { const r = was.apply(this, arguments); G.q = q; try { if (G.on && q.site && !q.story.strand && L.on) { if (F || G.id !== q.site.x * 4096 + q.site.z) find(q); if (L.live && E.open) E.shut(); } } catch (e) { bad(e, 'tick'); F = null; G.on = false; } return r; }; }
  return Object.assign(G, { PR, BD });
})();
/* ===================== [SIGNS DOWN 16] END ===================== */
