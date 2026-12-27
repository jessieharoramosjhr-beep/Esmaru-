/* =====================================================================================================================
   055zzz6zc BEARDLOOK16: a beard that grows, hair by hair, and the skin it grows out of.
   What: draws a man's beard at whatever length it has today, from the first dark grain to a long wild one, and in three kept shapes
   (boxed, a tuft with a moustache, a point). How long and which shape is the business of BEARD16 (the days, the razor); without it he
   keeps the goatee he steps ashore with (055zzz7l). The hairs are drawn by STRAND16 (055zzz6za), so a beard takes the same light, wet and dirt as the hair, and blood besides.
   Why: Jessie, 25 Dec 2026: "And make different beard lengths for gameplay", then three concept pictures for the shapes.
   How: a file (game/characters/hair/<name>-beard-<kind>, tools/hair/styles/young-beard.py) holds the hairs themselves, each as long as it
   gets in that stage: a few points along it, how open it lies, what carries it. Here every hair is cut to today's length and the mesh made
   of that, once whenever the beard is a hundredth longer, never while it is drawn; so it does not swell or jump, it grows. The cheeks stop
   at a finger's breadth, the chin goes on.
   Every root goes with the skin it stands in: 42 places of the face are moved each frame by jaw, smile and lips, and each hair hangs on the
   two of them that move most like its own root. A longer beard lags behind the head, hangs down when the head tips, blows in the wind and
   lies on the chest instead of going through it.
   The skin: one small picture for everybody (characters/people/beard-roots.jpg) says how close the beard stands at each point; LEADSKIN16
   draws the shade and the roots of it (its uBrd uniforms; all zero for everyone else, and then it costs nothing).
   Frame rules: one stage is loaded at a time, the one before it freed when the next is there; nothing allocated per frame; past 9 m a third
   of the tufts, broader (a long lens counts as near: STRAND16 goes by how fine the picture is there); past 40 m none.
   ===================================================================================================================== */
const BEARDLOOK16 = (() => {
  const api = { ready: true, err: null, kind: null, mm: 0, points: 0, builds: 0, loads: 0, freed: 0, ms: 0 }, ROOT = 'characters/hair/', WIRE = .0004, G = 42;
  const cl = (v, a, b) => v < a ? a : v > b ? b : v, step = (a, b, x) => { x = cl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  /* which file for which length, and from how short a shape can be kept at all (below that it is only a beard growing) */
  const STAGES = [['stubble', 1.2, 6], ['short', 6, 18], ['full', 18, 45], ['long', 45, 1e9]], KEPT = { boxed: 9, tuft: 8, point: 34 };
  api.kindOf = (mm, shape, parts) => { if (!(mm >= 1.2)) return null; if (parts && parts[2] < 4.5 && mm >= 4 && mm <= 16) return 'goatee';   /* short cheeks, a longer lip or chin: hairs grown for that, thicker there */
    if (KEPT[shape] && mm >= KEPT[shape]) return shape; for (const s of STAGES) if (mm < s[2]) return s[0]; return 'long'; };

  /* ---------- a file: the hairs, then the mesh of them at one length ---------- */
  function load(name, kind) {
    const e = { name: name + '-beard-' + kind, kind, state: 0, J: null, near: null, far: null, model: null, beard: null, at: -1, part: new Float32Array(3) }; api.loads++;
    e.wait = Promise.all([fetch(ROOT + e.name + '.json').then(r => { if (!r.ok) throw Error(r.status); return r.json(); }), fetch(ROOT + e.name + '.bin').then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); })]).then(([J, b]) => {
      if (e.state < 0) return e; const L = J.look, [nc, rc] = J.cards, [nw, rw] = J.wires, S0 = {}; let at = 0;
      for (const [k, n, r] of [['cards', nc, rc], ['wires', nw, rw]]) { S0[k] = { n, r, wide: J[k][2], p: new Uint16Array(b, at, n * r * 3) }; at += n * r * 6; }
      for (const k of ['cards', 'wires']) { const q = S0[k], cut = (T, m) => { const a = new T(b, at, q.n * m); at += q.n * m; return a; }; q.oc = cut(Uint8Array, q.r); q.nn = cut(Int8Array, 3); q.lock = cut(Int8Array, 1); q.w = cut(Uint8Array, 1); q.code = cut(Uint8Array, 1); q.stop = cut(Uint8Array, 1); q.roll = cut(Int8Array, 1); q.ga = cut(Uint8Array, 1); q.gb = cut(Uint8Array, 1); q.gm = cut(Uint8Array, 1); }
      e.hairs = S0; e.lo = J.box[0]; e.sz = J.box[1].map((v, i) => v - J.box[0][i]); e.O = J.origin; J.wire = WIRE; e.J = J; e.col = { root: L.root, tip: L.tip, grey: L.grey || 0, white: L.white || [.34, .33, .31], sheen: L.sheen || null, a: L.root, b: L.tip, cord: L.cord };
      const f3 = (a, k, x, y, z) => { const o = new Float32Array(G * 3); a.forEach((v, i) => { if (x >= 0) o[i * 3] = v[x]; if (y >= 0) o[i * 3 + 1] = v[y]; if (z >= 0) o[i * 3 + 2] = v[z]; }); return o; };
      e.pic = STRAND16.picture('beard');   /* until that picture is there STRAND16 draws nothing of it */
      e.beard = { jaw: f3(J.face.jaw, 0, -1, 0, 1), smile: f3(J.face.smile, 0, 0, 1, 2), pucker: f3(J.face.pucker, 0, 0, -1, 1), sway: new Float32Array(3), tremble: 0, blood: 0, dense: 18 };
      const far = Math.ceil(nc / 3), quad = (I, o, v, rows) => { for (let j = 0; j < rows - 1; j++) { I[o++] = v + j * 2; I[o++] = v + j * 2 + 2; I[o++] = v + j * 2 + 1; I[o++] = v + j * 2 + 1; I[o++] = v + j * 2 + 2; I[o++] = v + j * 2 + 3; } return o; };
      const mesh = (cards, wires) => { const n = cards * rc * 2 + wires * rw * 2, I = new Uint16Array(cards * (rc - 1) * 6 + wires * (rw - 1) * 6); let o = 0, v = 0; const runs = [0]; for (let i = 0; i < cards; i++) { o = quad(I, o, v, rc); v += rc * 2; if ((i + 1) % Math.ceil(cards / 4) === 0) runs.push(o); } for (let i = 0; i < wires; i++) { o = quad(I, o, v, rw); v += rw * 2; } if (runs[runs.length - 1] < o) runs.push(o);
        const g = { n, ni: o, runs, vb: gl.createBuffer(), ib: gl.createBuffer(), cards, wires, V: new ArrayBuffer(n * 24) }, old = gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, old); return g; };
      e.near = mesh(nc, nw); e.far = mesh(far, 0); e.state = 1; return e;
    }).catch(x => { e.state = -1; api.err = e.name + ': ' + (x && x.message || x); return e; });
    return e;
  }
  function free(e) { if (!e) return; for (const k of ['near', 'far']) if (e[k]) { gl.deleteBuffer(e[k].vb); gl.deleteBuffer(e[k].ib); } e.near = e.far = e.hairs = null; e.state = -2; api.freed++; }
  const PX = new Float64Array(3 * 12), WD = t => 1 - .22 * t * t;   /* a tuft: some eight hairs side by side, a little closer at their ends */
  /* every hair cut to today's length. A hair that stops growing at some length (stop) nears it slowly */
  /* and each part of the beard to its own: MM is moustache, chin, cheeks (jaw and throat too). Under half a millimetre there is no hair, only its root in the skin */
  const MM = new Float32Array(3), FLESH = new Float32Array(3);
  /* a fat man's cheeks and throat fill out, a starved one's fall in, and the hairs stand where the skin has gone (ALVARO_BODY.soft, 055zzp; Mateo only). A new number: his shape has changed */
  const flesh = e => e.name.startsWith('mateo-') && typeof ALVARO_BODY !== 'undefined' && ALVARO_BODY.soft ? ALVARO_BODY.built : 0;
  function build(e, mm, parts) {
    const fat = e.flesh = flesh(e);
    const most = e.J.mm[1]; for (let i = 0; i < 3; i++) { const v = parts ? cl(parts[i], 0, most) : cl(mm, e.J.mm[0] * .8, most); MM[i] = v < .5 ? 0 : v; e.part[i] = parts ? parts[i] : mm; }
    const t0 = performance.now(), old = gl.getParameter(gl.ARRAY_BUFFER_BINDING);
    for (const [g, third] of [[e.near, 1], [e.far, 3]]) {
      const v16 = new Uint16Array(g.V), u8 = new Uint8Array(g.V), i8 = new Int8Array(g.V); let v = 0;
      for (const kind of ['cards', 'wires']) {
        const q = e.hairs[kind], count = g[kind], R = q.r, card = kind === 'cards', sx = e.sz[0] / 65535, sy = e.sz[1] / 65535, sz = e.sz[2] / 65535;
        for (let c = 0; c < count; c++) {
          const i = third === 1 ? c : Math.min(q.n - 1, c * third + 1), T = q.stop[i], m = MM[Math.min(2, q.code[i] >> 6)], s = T ? m / Math.sqrt(1 + m * m / (T * T)) / (most / Math.sqrt(1 + most * most / (T * T))) : m / most, code = q.code[i], P = q.p, b = i * R * 3;
          for (let j = 0; j < R; j++) { const f = s * j, k = Math.min(R - 2, Math.floor(f)), w = f - k, o = b + k * 3; PX[j * 3] = (P[o] + (P[o + 3] - P[o]) * w) * sx; PX[j * 3 + 1] = (P[o + 1] + (P[o + 4] - P[o + 1]) * w) * sy; PX[j * 3 + 2] = (P[o + 2] + (P[o + 5] - P[o + 2]) * w) * sz; }
          if (fat) { FLESH[0] = FLESH[1] = FLESH[2] = 0; ALVARO_BODY.soft(e.lo[0] + PX[0], e.lo[1] + PX[1], e.lo[2] + PX[2], FLESH, 0); for (let j = 0; j < R; j++) for (let k = 0; k < 3; k++) PX[j * 3 + k] += FLESH[k]; }
          const nx = q.nn[i * 3], ny = q.nn[i * 3 + 1], nz = q.nn[i * 3 + 2], a = q.roll[i] / 127 * 1.5, ca = Math.cos(a), sa = Math.sin(a), wide = q.w[i] / 255 * q.wide * (card ? (third > 1 ? 1.75 : .72 + .28 * s) : 1);
          const part = card && third === 1 ? cl(q.w[i] / 255 * 1.3, .2, 1) : 1, from = (1 - part) * (q.lock[i] + 127) / 254;   /* a narrow tuft is a part of the picture, not the whole of it squeezed: fewer hairs, each as thick as any */
          for (let j = 0; j < R; j++) {
            const h = Math.max(0, j - 1) * 3, l = Math.min(R - 1, j + 1) * 3, p = j * 3, t = j / (R - 1); let tx = PX[l] - PX[h], ty = PX[l + 1] - PX[h + 1], tz = PX[l + 2] - PX[h + 2]; const lt = 1 / (Math.hypot(tx, ty, tz) || 1); tx *= lt; ty *= lt; tz *= lt;
            const d = nx * tx + ny * ty + nz * tz; let ax = nx - tx * d, ay = ny - ty * d, az = nz - tz * d; const la = 1 / (Math.hypot(ax, ay, az) || 1); ax *= la; ay *= la; az *= la; const bx = ty * az - tz * ay, by = tz * ax - tx * az, bz = tx * ay - ty * ax;
            const Bx = bx * ca - ax * sa, By = by * ca - ay * sa, Bz = bz * ca - az * sa, w = card ? wide * WD(t) * .5 : 0, f = s * j, k = Math.min(R - 2, Math.floor(f)), oc = q.oc[i * R + k] + (q.oc[i * R + k + 1] - q.oc[i * R + k]) * (f - k), open = Math.min(255, oc + (255 - oc) * (1 - s) * .45);
            for (let e2 = 0; e2 < 2; e2++, v++) {
              const u = e2 * 2 - 1, o2 = v * 12, o1 = v * 24, x = PX[p] + Bx * w * u, y = PX[p + 1] + By * w * u, z = PX[p + 2] + Bz * w * u; v16[o2] = cl(x / sx, 0, 65535); v16[o2 + 1] = cl(y / sy, 0, 65535); v16[o2 + 2] = cl(z / sz, 0, 65535);
              u8[o1 + 6] = open; u8[o1 + 7] = card ? 0 : Math.max(1, Math.round(wide * (1 - .75 * Math.pow(t, 2.2)) / WIRE * 255)); i8[o1 + 8] = tx * 127; i8[o1 + 9] = ty * 127; i8[o1 + 10] = tz * 127; i8[o1 + 11] = q.lock[i];
              i8[o1 + 12] = ax * 127; i8[o1 + 13] = ay * 127; i8[o1 + 14] = az * 127; i8[o1 + 15] = (t * 2 - 1) * 127; const side = code & 16 ? -u : u; v16[o2 + 8] = card ? ((code & 7) + .02 + .96 * (from + part * (side * .5 + .5))) / 8 * 65535 : e2 * 65535; v16[o2 + 9] = card ? ((code >> 3 & 1) + .015 + .965 * t) / 8 * 65535 : t / 4 * 65535;
              u8[o1 + 20] = q.ga[i]; u8[o1 + 21] = q.gb[i]; u8[o1 + 22] = q.gm[i]; u8[o1 + 23] = code & 32 ? 170 : 0;
            }
          }
        }
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, g.vb); gl.bufferData(gl.ARRAY_BUFFER, g.V, gl.STATIC_DRAW);
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, old); e.at = mm; api.builds++; api.ms = +(performance.now() - t0).toFixed(1); api.points = e.near.n; return e;
  }

  /* ---------- who wears what today ---------- */
  const worn = new Map(), HERE = new Float64Array(3);
  /* the beard to draw for this person, or null: shaved, or its first file is not here yet. What was worn stays until the next one is there */
  /* parts: the lengths of moustache, chin and cheeks where they differ, or null; mm is then the longest of them */
  api.wear = function (name, mm, shape, parts) {
    let w = worn.get(name); const kind = api.kindOf(mm, shape, parts); if (!w) { if (!kind) { api.kind = null; api.mm = 0; return null; } worn.set(name, w = { now: null, next: null, chin: null, st: null }); }
    if (!kind) { if (w.now || w.next) { free(w.now); if (w.next) { w.next.state === 1 ? free(w.next) : w.next.state = -2; } w.now = w.next = null; } api.kind = null; api.mm = 0; return null; }
    if (w.next && w.next.kind !== kind) { if (w.next.state === 1) free(w.next); else if (w.next.state === 0) w.next.state = -2; w.next = null; }
    if (!(w.now && w.now.kind === kind) && !w.next) w.next = load(name, kind);
    if (w.next && w.next.state === 1) { const old = w.now; w.now = w.next; w.next = null; build(w.now, mm, parts); free(old); }
    const e = w.now; if (!e || e.state !== 1) return null; if (e.kind === kind && (Math.abs(mm - e.at) > .012 * e.J.mm[1] || moved(e, mm, parts) || e.flesh !== flesh(e))) build(e, mm, parts); api.kind = e.kind; api.mm = e.at; e.w = w; return e;
  };
  function moved(e, mm, parts) { const d = .012 * e.J.mm[1]; for (let i = 0; i < 3; i++) if (Math.abs((parts ? parts[i] : mm) - e.part[i]) > d) return true; return false; }
  api.drop = function (name) { const w = worn.get(name); if (w) { free(w.now); if (w.next && w.next.state === 1) free(w.next); else if (w.next) w.next.state = -2; worn.delete(name); } };
  api.worn = worn;

  /* ---------- movement ---------- */
  /* the face: where jaw, smile and lips have taken the 42 places (LEADSKIN16.morph has the same shares) */
  api.move = function (b, f, hd, out) {
    const j = f ? cl(f.jaw, 0, 1) * .62 : 0, s = f ? cl(f.smile, -.5, 1) * .75 : 0, p = f ? cl(f.pucker, 0, 1) : 0, J = b.jaw, S0 = b.smile, Q = b.pucker;
    for (let i = 0; i < G * 3; i += 3) { const x = J[i] * j + S0[i] * s + Q[i] * p, y = J[i + 1] * j + S0[i + 1] * s + Q[i + 1] * p, z = J[i + 2] * j + S0[i + 2] * s + Q[i + 2] * p; out[i] = hd[0] * x + hd[4] * y + hd[8] * z; out[i + 1] = hd[1] * x + hd[5] * y + hd[9] * z; out[i + 2] = hd[2] * x + hd[6] * y + hd[10] * z; }
  };
  /* the beard as a whole: it lags behind the head, hangs down, goes with the wind, and stays outside the chest. Its tips move by this much; nearer the skin less */
  api.sway = function (e, B, hd, O, now, air) {
    const w = e.w, J = e.J, c = J.chin, mm = Math.min(e.at, J.mm[1]), len = mm * .001 * (e.kind === 'boxed' ? .8 : 1), out = e.beard.sway; if (!w || !c || len < .008) { out[0] = out[1] = out[2] = 0; e.beard.tremble = len * .03; return; }
    const st = w.st || (w.st = new Float64Array(7)), x = hd[0] * c[0] + hd[4] * c[1] + hd[8] * c[2] + hd[12], y = hd[1] * c[0] + hd[5] * c[1] + hd[9] * c[2] + hd[13], z = hd[2] * c[0] + hd[6] * c[1] + hd[10] * c[2] + hd[14]; let dt = now - st[6];
    if (!(dt > 0 && dt < .25) || Math.abs(x - st[0]) + Math.abs(y - st[1]) + Math.abs(z - st[2]) > .8) { st[0] = x; st[1] = y; st[2] = z; st[3] = st[4] = st[5] = 0; st[6] = now; w.v = w.v || new Float64Array(3); w.v.fill(0); w.q = w.q || new Float64Array(3); w.q.fill(0); dt = 0; }
    if (dt > 0) { const q = w.q, v = w.v, n = Math.ceil(dt * 90), h = dt / n, lim = len * .42; HERE[0] = x; HERE[1] = y; HERE[2] = z; for (let k = 0; k < 3; k++) { const vel = (HERE[k] - st[k]) / dt, acc = cl((vel - st[k + 3]) / Math.max(dt, .012), -40, 40); for (let i = 0; i < n; i++) { v[k] += (-190 * q[k] - 10 * v[k] - acc) * h; q[k] += v[k] * h; } q[k] = cl(q[k], -lim, lim); st[k] = HERE[k]; st[k + 3] = vel; } st[6] = now; }
    const hang = len * .55 * step(.012, .05, len), q = w.q; let ox = q[0] + hd[4] * hang + cl(air[0], -6, 6) * len * .05, oy = q[1] - hang + hd[5] * hang, oz = q[2] + hd[6] * hang + cl(air[2], -6, 6) * len * .05;
    const r = J.rest; if (r && O) { const i = r[0] * 16, a = r[1] - O[r[0]][0], b = r[2] - O[r[0]][1], d = r[3] - O[r[0]][2], cx = B[i] * a + B[i + 4] * b + B[i + 8] * d + B[i + 12], cy = B[i + 1] * a + B[i + 5] * b + B[i + 9] * d + B[i + 13], cz = B[i + 2] * a + B[i + 6] * b + B[i + 10] * d + B[i + 14], t = J.tip;
      const px = hd[0] * t[0] + hd[4] * t[1] + hd[8] * t[2], py = hd[1] * t[0] + hd[5] * t[1] + hd[9] * t[2], pz = hd[2] * t[0] + hd[6] * t[1] + hd[10] * t[2], f = mm / J.mm[1], ex = x + px * f + ox - cx, ey = y + py * f + oy - cy, ez = z + pz * f + oz - cz, l = Math.hypot(ex, ey, ez), over = r[4] + .010 - l; if (over > 0 && l > .02) { const k = Math.min(over, .06) / l; ox += ex * k; oy += ey * k; oz += ez * k; } }
    out[0] = ox; out[1] = oy; out[2] = oz; e.beard.tremble = Math.min(.0012, len * .03);
  };

  /* ---------- the skin under it ---------- */
  let roots = null; const A = new Float32Array(4), B4 = new Float32Array(4), INK = [.062, .044, .035];
  api.picture = function () {
    if (roots) return roots; roots = { t: null }; const im = new Image(); im.onload = () => {
      const unit = gl.getParameter(gl.ACTIVE_TEXTURE); gl.activeTexture(gl.TEXTURE0); const old = gl.getParameter(gl.TEXTURE_BINDING_2D), t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.bindTexture(gl.TEXTURE_2D, old); gl.activeTexture(unit); roots.t = t; };
    im.onerror = () => { api.err = 'beard-roots.jpg'; }; im.src = 'characters/people/beard-roots.jpg'; return roots;
  };
  /* set for the one person who is about to be drawn, and taken back after (off). Returns whether the picture's slot was taken */
  const SH = new Float32Array(3), RT = new Float32Array(3);
  api.skin = function (u, mm, shape, unit, parts) {
    const p = api.picture(); if (!u.uBrdA || !p.t || !(mm > .15)) return false; const kind = api.kindOf(mm, shape, parts), kept = kind === 'boxed' || kind === 'tuft' || kind === 'point';
    A[0] = kind === 'boxed' || kind === 'tuft' ? 0 : 1; A[1] = kind === 'boxed' ? 1 : 0; A[2] = kind === 'tuft' ? 1 : 0; A[3] = kind === 'point' ? .5 : 0;
    /* the shade between the roots, how dark the roots are, how long the hairs painted at them (a hair's own millimetres, up to what fits), how close together */
    B4[0] = kept ? api.shade.kept : api.shade.at(mm); B4[1] = step(.1, 1.2, mm) * (1 - .35 * step(6, 16, mm)); B4[2] = cl(mm * .30, .12, .62); B4[3] = 1;
    for (let i = 0; i < 3; i++) { const v = parts ? parts[i] : mm, all = kept ? api.shade.kept : api.shade.at(mm); SH[i] = parts ? Math.min(2, (kind === 'goatee' && i < 2 && v > 3 ? .70 : api.shade.at(v)) / Math.max(.01, all)) : 1; RT[i] = parts ? step(.05, 1.2, v) : 1; }
    gl.uniform3fv(u.uBrdS, SH); gl.uniform3fv(u.uBrdR, RT); gl.uniform4fv(u.uBrdA, A); gl.uniform4fv(u.uBrdB, B4); gl.uniform3fv(u.uBrdC, INK); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, p.t); gl.uniform1i(u.uBrdT, unit); gl.activeTexture(gl.TEXTURE0); return true;
  };
  api.shade = { kept: .62, at: mm => .10 * step(.1, 1.2, mm) + .24 * step(1, 6, mm) + .22 * step(5, 16, mm) + .12 * step(16, 40, mm) }; api.ink = INK;
  const ZERO = new Float32Array(4); api.off = u => { if (u.uBrdB) gl.uniform4fv(u.uBrdB, ZERO); };
  if (typeof window !== 'undefined') window.BEARDLOOK16 = api; return api;
})();
