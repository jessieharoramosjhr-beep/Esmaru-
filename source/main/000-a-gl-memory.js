/* ===================== [GL MEMORY v1.16] BEGIN ===================== */
/* 28 Dec 2026. Jessie: "make sure that the performance on iPhone 13 and 14 and Chromebook ... is like really good ... you
   can't even move the camera without it like taking like 4 seconds". Work sheet 58, docs/PERFORMANCE.md.
   What: the page remembers what it last told the graphics chip, so asking for it back never leaves the page.
   Why: 42 modules save and restore the graphics state around what they draw (getParameter, isEnabled, getUniform), and at
   the birthday supper that was about 150 questions a frame. On an iPhone the graphics run in a process of their own, and
   each such question stops the game until that process has worked through everything sent before it.
   How: every setter is noted as it passes; the getters answer from the notes. A setter that would change nothing is
   dropped, which also saves the call. Whatever is not noted (limits, extensions, arrays of uniforms) still asks.
   Installed on the game's own context straight after it is made (000), before anything is drawn or compiled.
   GLMEM16.stats counts what was answered and dropped; ?glmem=0 in the address turns it off for a comparison. */
var GLMEM16 = { on: false, stats: { answered: 0, dropped: 0, asked: 0, made: 0 }, install: function (gl) {
  if (!gl || gl.__mem16 || /[?&]glmem=0/.test(location.search)) return gl;
  gl.__mem16 = true; GLMEM16.on = true;
  const N = GLMEM16.stats, G = gl, raw = n => gl[n].bind(gl);
  /* bindings */
  const units = gl.getParameter(G.MAX_COMBINED_TEXTURE_IMAGE_UNITS) || 32, t2 = new Array(units).fill(null), tc = new Array(units).fill(null);
  let unit = 0, ab = null, eb = null, fb = null, rb = null, prog = null;
  const o = {}; for (const n of ['getParameter', 'isEnabled', 'getUniform', 'getUniformLocation', 'activeTexture', 'bindTexture', 'bindBuffer', 'bindFramebuffer', 'bindRenderbuffer', 'useProgram',
    'enable', 'disable', 'depthMask', 'colorMask', 'depthFunc', 'blendFunc', 'blendFuncSeparate', 'blendEquation', 'blendEquationSeparate', 'blendColor', 'cullFace', 'frontFace', 'viewport', 'scissor', 'clearColor',
    'clearDepth', 'polygonOffset', 'lineWidth', 'deleteTexture', 'deleteBuffer', 'deleteFramebuffer', 'deleteRenderbuffer', 'isBuffer', 'linkProgram', 'uniform1f', 'uniform1i', 'uniform2f', 'uniform3f', 'uniform4f',
    'uniform1fv', 'uniform2fv', 'uniform3fv', 'uniform4fv', 'uniform1iv', 'uniform2i', 'uniform3i', 'uniform4i', 'uniform2iv', 'uniform3iv', 'uniform4iv', 'uniformMatrix2fv', 'uniformMatrix3fv', 'uniformMatrix4fv']) o[n] = raw(n);
  const FL = G.FLOAT;
  const T2 = G.TEXTURE_2D, TC = G.TEXTURE_CUBE_MAP, T0 = G.TEXTURE0, AB = G.ARRAY_BUFFER, EB = G.ELEMENT_ARRAY_BUFFER;
  gl.activeTexture = function (u) { const i = u - T0; if (i === unit) { N.dropped++; return; } if (i >= 0 && i < units) unit = i; o.activeTexture(u); };
  gl.bindTexture = function (t, x) { const a = t === T2 ? t2 : tc; if (x === undefined) x = null; if (a[unit] === x) { N.dropped++; return; } o.bindTexture(t, x); if (!x || !x.dead16) a[unit] = x; };
  gl.bindBuffer = function (t, b) { if (b === undefined) b = null; if (t === AB) { if (ab === b) { N.dropped++; return; } o.bindBuffer(t, b); if (!b || !b.dead16) ab = b; } else { if (eb === b) { N.dropped++; return; } o.bindBuffer(t, b); if (!b || !b.dead16) eb = b; } };
  gl.bindFramebuffer = function (t, f) { if (f === undefined) f = null; if (fb === f) { N.dropped++; return; } o.bindFramebuffer(t, f); if (!f || !f.dead16) fb = f; };
  gl.bindRenderbuffer = function (t, r) { if (r === undefined) r = null; if (rb === r) { N.dropped++; return; } o.bindRenderbuffer(t, r); if (!r || !r.dead16) rb = r; };
  gl.useProgram = function (p) { if (p === undefined) p = null; if (prog === p) { N.dropped++; return; } o.useProgram(p); prog = p; };
  /* a deleted object is unbound from the active context (WebGL 1 / OpenGL ES 2 rules) */
  gl.deleteTexture = function (x) { o.deleteTexture(x); if (x) { x.dead16 = true; for (let i = 0; i < units; i++) { if (t2[i] === x) t2[i] = null; if (tc[i] === x) tc[i] = null; } } };
  gl.deleteBuffer = function (x) { o.deleteBuffer(x); if (x) { x.dead16 = true; if (ab === x) ab = null; if (eb === x) eb = null; } };
  gl.deleteFramebuffer = function (x) { o.deleteFramebuffer(x); if (x) { x.dead16 = true; if (fb === x) fb = null; } };
  gl.deleteRenderbuffer = function (x) { o.deleteRenderbuffer(x); if (x) { x.dead16 = true; if (rb === x) rb = null; } };
  /* "is this still a buffer?": every piece of hanging cloth is asked twice, up to three times a picture (032, 049, 055zzz7c), 2.7 % of the supper's time on 28 Dec. Yes from the first time it was
     bound until it is deleted (WebGL 1); so a yes is noted on the buffer itself, and a no is asked again */
  gl.isBuffer = function (b) { if (!b || b.dead16) return false; if (b.real16) { N.answered++; return true; } N.asked++; return b.real16 = o.isBuffer(b); };
  /* how much has been made so far: while that number still grows, the picture is not all there yet (WARM16, 055zzzzzzz) */
  for (const n of ['createTexture', 'createBuffer', 'createFramebuffer']) { const f = raw(n); gl[n] = function () { N.made++; return f(); }; }
  /* switches */
  const caps = new Map(); for (const c of [G.BLEND, G.CULL_FACE, G.DEPTH_TEST, G.SCISSOR_TEST, G.STENCIL_TEST, G.POLYGON_OFFSET_FILL, G.DITHER, G.SAMPLE_ALPHA_TO_COVERAGE, G.SAMPLE_COVERAGE]) caps.set(c, o.isEnabled(c));
  gl.enable = function (c) { if (caps.get(c) === true) { N.dropped++; return; } o.enable(c); if (caps.has(c)) caps.set(c, true); };
  gl.disable = function (c) { if (caps.get(c) === false) { N.dropped++; return; } o.disable(c); if (caps.has(c)) caps.set(c, false); };
  gl.isEnabled = function (c) { const v = caps.get(c); if (v === undefined) { N.asked++; return o.isEnabled(c); } N.answered++; return v; };
  /* values */
  const P = k => o.getParameter(k), V = { dm: P(G.DEPTH_WRITEMASK), df: P(G.DEPTH_FUNC), cf: P(G.CULL_FACE_MODE), ff: P(G.FRONT_FACE), sr: P(G.BLEND_SRC_RGB), dr: P(G.BLEND_DST_RGB), sa: P(G.BLEND_SRC_ALPHA), da: P(G.BLEND_DST_ALPHA),
    er: P(G.BLEND_EQUATION_RGB), ea: P(G.BLEND_EQUATION_ALPHA), cd: P(G.DEPTH_CLEAR_VALUE), pf: P(G.POLYGON_OFFSET_FACTOR), pu: P(G.POLYGON_OFFSET_UNITS), lw: P(G.LINE_WIDTH) };
  const vp = Int32Array.from(P(G.VIEWPORT)), sc = Int32Array.from(P(G.SCISSOR_BOX)), cc = Float32Array.from(P(G.COLOR_CLEAR_VALUE)), bc = Float32Array.from(P(G.BLEND_COLOR)), cm = Array.from(P(G.COLOR_WRITEMASK));
  gl.depthMask = function (v) { v = !!v; if (V.dm === v) { N.dropped++; return; } o.depthMask(v); V.dm = v; };
  gl.depthFunc = function (v) { if (V.df === v) { N.dropped++; return; } o.depthFunc(v); V.df = v; };
  gl.cullFace = function (v) { if (V.cf === v) { N.dropped++; return; } o.cullFace(v); V.cf = v; };
  gl.frontFace = function (v) { if (V.ff === v) { N.dropped++; return; } o.frontFace(v); V.ff = v; };
  gl.lineWidth = function (v) { o.lineWidth(v); V.lw = v; };
  gl.clearDepth = function (v) { o.clearDepth(v); V.cd = v; };
  gl.polygonOffset = function (a, b) { if (V.pf === a && V.pu === b) { N.dropped++; return; } o.polygonOffset(a, b); V.pf = a; V.pu = b; };
  gl.blendFuncSeparate = function (a, b, c, d) { if (V.sr === a && V.dr === b && V.sa === c && V.da === d) { N.dropped++; return; } o.blendFuncSeparate(a, b, c, d); V.sr = a; V.dr = b; V.sa = c; V.da = d; };
  gl.blendFunc = function (a, b) { if (V.sr === a && V.dr === b && V.sa === a && V.da === b) { N.dropped++; return; } o.blendFunc(a, b); V.sr = V.sa = a; V.dr = V.da = b; };
  gl.blendEquationSeparate = function (a, b) { if (V.er === a && V.ea === b) { N.dropped++; return; } o.blendEquationSeparate(a, b); V.er = a; V.ea = b; };
  gl.blendEquation = function (a) { if (V.er === a && V.ea === a) { N.dropped++; return; } o.blendEquation(a); V.er = V.ea = a; };
  gl.blendColor = function (a, b, c, d) { o.blendColor(a, b, c, d); bc[0] = a; bc[1] = b; bc[2] = c; bc[3] = d; };
  gl.colorMask = function (a, b, c, d) { a = !!a; b = !!b; c = !!c; d = !!d; if (cm[0] === a && cm[1] === b && cm[2] === c && cm[3] === d) { N.dropped++; return; } o.colorMask(a, b, c, d); cm[0] = a; cm[1] = b; cm[2] = c; cm[3] = d; };
  gl.viewport = function (a, b, c, d) { if (vp[0] === a && vp[1] === b && vp[2] === c && vp[3] === d) { N.dropped++; return; } o.viewport(a, b, c, d); vp[0] = a; vp[1] = b; vp[2] = c; vp[3] = d; };
  gl.scissor = function (a, b, c, d) { if (sc[0] === a && sc[1] === b && sc[2] === c && sc[3] === d) { N.dropped++; return; } o.scissor(a, b, c, d); sc[0] = a; sc[1] = b; sc[2] = c; sc[3] = d; };
  gl.clearColor = function (a, b, c, d) { o.clearColor(a, b, c, d); cc[0] = a; cc[1] = b; cc[2] = c; cc[3] = d; };
  gl.getParameter = function (k) {
    N.answered++;
    switch (k) {
      case G.ACTIVE_TEXTURE: return T0 + unit; case G.TEXTURE_BINDING_2D: return t2[unit]; case G.TEXTURE_BINDING_CUBE_MAP: return tc[unit];
      case G.ARRAY_BUFFER_BINDING: return ab; case G.ELEMENT_ARRAY_BUFFER_BINDING: return eb; case G.FRAMEBUFFER_BINDING: return fb; case G.RENDERBUFFER_BINDING: return rb; case G.CURRENT_PROGRAM: return prog;
      case G.DEPTH_WRITEMASK: return V.dm; case G.DEPTH_FUNC: return V.df; case G.CULL_FACE_MODE: return V.cf; case G.FRONT_FACE: return V.ff;
      case G.BLEND_SRC_RGB: return V.sr; case G.BLEND_DST_RGB: return V.dr; case G.BLEND_SRC_ALPHA: return V.sa; case G.BLEND_DST_ALPHA: return V.da; case G.BLEND_EQUATION_RGB: return V.er; case G.BLEND_EQUATION_ALPHA: return V.ea;
      case G.DEPTH_CLEAR_VALUE: return V.cd; case G.POLYGON_OFFSET_FACTOR: return V.pf; case G.POLYGON_OFFSET_UNITS: return V.pu; case G.LINE_WIDTH: return V.lw;
      case G.VIEWPORT: return new Int32Array(vp); case G.SCISSOR_BOX: return new Int32Array(sc); case G.COLOR_CLEAR_VALUE: return new Float32Array(cc); case G.BLEND_COLOR: return new Float32Array(bc); case G.COLOR_WRITEMASK: return cm.slice();
    }
    N.answered--;
    /* limits never change: asked once */
    if (fixed.has(k)) { N.answered++; return fixed.get(k); }
    N.asked++; const v = o.getParameter(k); if (typeof v === 'number' || typeof v === 'string') fixed.set(k, v); return v;
  };
  const fixed = new Map();
  /* uniforms: each place in a program is one object, and it carries its last value (only while its own program is in use:
     a value sent to a place of another program is an error the chip ignores, so it is not noted). Places inside arrays, and values longer
     than four numbers that are not matrices, are left to the chip. */
  gl.linkProgram = function (p) { if (p) { if (p.loc16) for (const l of p.loc16.values()) if (l) { l.gone16 = true; l.prog16 = null; } p.loc16 = null; } N.made++; o.linkProgram(p); };
  gl.getUniformLocation = function (p, n) {
    if (!p) return o.getUniformLocation(p, n); let m = p.loc16; if (!m) m = p.loc16 = new Map(); const k = n.endsWith('[0]') ? n.slice(0, -3) : n;
    let l = m.get(k); if (l !== undefined) return l; l = o.getUniformLocation(p, n); if (l) { l.arr16 = n.indexOf('[') >= 0; l.n16 = 0; l.v16 = null; l.kind16 = ''; l.gone16 = false; l.prog16 = p; } m.set(k, l); return l;
  };
  /* two to four numbers and matrices of four by four: the same values again are not sent (28 Dec 2026). Kept as they were given, so .1 is .1 again */
  const vec = l => l.v16 || (l.v16 = new Float64Array(4));
  const one = f => function (l, a) { if (!l) return; if (l.arr16 || l.prog16 !== prog) return f(l, a); if (l.n16 === 1 && l.x16 === a) { N.dropped++; return; } f(l, a); l.n16 = 1; l.x16 = a; };
  gl.uniform1f = one(o.uniform1f); gl.uniform1i = one(o.uniform1i);
  gl.uniform2f = function (l, a, b) { if (!l) return; if (l.arr16 || l.prog16 !== prog) return o.uniform2f(l, a, b); const v = vec(l); if (l.n16 === 2 && v[0] === a && v[1] === b) { N.dropped++; return; } o.uniform2f(l, a, b); v[0] = a; v[1] = b; l.n16 = 2; };
  gl.uniform3f = function (l, a, b, c) { if (!l) return; if (l.arr16 || l.prog16 !== prog) return o.uniform3f(l, a, b, c); const v = vec(l); if (l.n16 === 3 && v[0] === a && v[1] === b && v[2] === c) { N.dropped++; return; } o.uniform3f(l, a, b, c); v[0] = a; v[1] = b; v[2] = c; l.n16 = 3; };
  gl.uniform4f = function (l, a, b, c, d) { if (!l) return; if (l.arr16 || l.prog16 !== prog) return o.uniform4f(l, a, b, c, d); const v = vec(l); if (l.n16 === 4 && v[0] === a && v[1] === b && v[2] === c && v[3] === d) { N.dropped++; return; } o.uniform4f(l, a, b, c, d); v[0] = a; v[1] = b; v[2] = c; v[3] = d; l.n16 = 4; };
  const many = (f, n) => function (l, x) { if (!l) return; if (l.prog16 !== prog || l.arr16 || !x || x.length !== n) { f(l, x); if (l.prog16 === prog) l.n16 = 0; return; }
    if (n === 1) { if (l.n16 === 1 && l.x16 === x[0]) { N.dropped++; return; } f(l, x); l.n16 = 1; l.x16 = x[0]; return; }
    const v = vec(l); if (l.n16 === n) { let i = 0; while (i < n && v[i] === x[i]) i++; if (i === n) { N.dropped++; return; } } f(l, x); for (let i = 0; i < n; i++) v[i] = x[i]; l.n16 = n; };
  gl.uniform1fv = many(o.uniform1fv, 1); gl.uniform2fv = many(o.uniform2fv, 2); gl.uniform3fv = many(o.uniform3fv, 3); gl.uniform4fv = many(o.uniform4fv, 4); gl.uniform1iv = many(o.uniform1iv, 1);
  for (const n of ['uniform2i', 'uniform3i', 'uniform4i', 'uniform2iv', 'uniform3iv', 'uniform4iv', 'uniformMatrix2fv', 'uniformMatrix3fv']) { const f = o[n]; gl[n] = function (l) { if (!l) return; if (l.prog16 === prog) l.n16 = 0; f.apply(null, arguments); }; }
  gl.uniformMatrix4fv = function (l, t, x) { if (!l) return; if (l.arr16 || l.prog16 !== prog || t || !x || x.length !== 16) { if (l.prog16 === prog) l.n16 = 0; return o.uniformMatrix4fv(l, t, x); }
    const v = l.m16 || (l.m16 = new Float64Array(16)); if (l.n16 === 16) { let i = 0; while (i < 16 && v[i] === x[i]) i++; if (i === 16) { N.dropped++; return; } } o.uniformMatrix4fv(l, t, x); for (let i = 0; i < 16; i++) v[i] = x[i]; l.n16 = 16; };
  gl.getUniform = function (p, l) {
    if (!l) return o.getUniform(p, l);
    /* the first question tells what kind of thing it is (a yes/no comes back as true or false) */
    if (l.gone16 || l.arr16 || !l.n16 || l.n16 === 16 || !l.kind16) { N.asked++; const v = o.getUniform(p, l); if (!l.gone16 && !l.arr16) { l.kind16 = typeof v; if (!l.n16 && v !== null) { if (typeof v !== 'object') { l.n16 = 1; l.x16 = +v; } else if (v instanceof Float32Array && v.length >= 2 && v.length <= 4 && l.kind16 === 'object') { l.v16 = Float64Array.from([v[0], v[1], v[2] || 0, v[3] || 0]); l.n16 = v.length; } } } return v; }
    N.answered++; if (l.n16 === 1) return l.kind16 === 'boolean' ? !!l.x16 : l.x16; return Float32Array.from(l.v16.subarray(0, l.n16));
  };
  /* where the points of a mesh lie: a place among the attributes keeps its buffer, kind and step until it is told another, whatever program is in use (28 Dec 2026). A buffer that is deleted leaves the places that read from it */
  const most = P(G.MAX_VERTEX_ATTRIBS) || 16, pb = new Array(most).fill(null), pn = new Float64Array(most * 5), on = new Int8Array(most).fill(-1), dv = new Int32Array(most).fill(0), ptr = raw('vertexAttribPointer'), en = raw('enableVertexAttribArray'), di = raw('disableVertexAttribArray');
  gl.vertexAttribPointer = function (i, n, t, z, s, f) { if (!(i >= 0 && i < most) || !ab) return ptr(i, n, t, z, s, f); const k = i * 5; z = z ? 1 : 0;
    const p = ab.small16; if (p !== null && p !== undefined && s !== p.from) GLMEM16.small.odd++; else if (p !== null && p !== undefined && t === FL) { const j = f >> 2; t = p.type[j]; z = p.one[j]; f = p.at[j]; s = p.to; }   /* packed small (GLMEM16.points): asked for as it was made, read as it lies there */
    if (pb[i] === ab && pn[k] === n && pn[k + 1] === t && pn[k + 2] === z && pn[k + 3] === s && pn[k + 4] === f) { N.dropped++; return; } ptr(i, n, t, !!z, s, f); pb[i] = ab; pn[k] = n; pn[k + 1] = t; pn[k + 2] = z; pn[k + 3] = s; pn[k + 4] = f; };
  { const data = raw('bufferData'); gl.bufferData = function (t, d, u) { if (t === AB && ab && ab.small16) ab.small16 = null; data(t, d, u); }; }   /* filled anew by somebody else: as it was given */
  gl.enableVertexAttribArray = function (i) { if (on[i] === 1) { N.dropped++; return; } en(i); if (i >= 0 && i < most) on[i] = 1; };
  gl.disableVertexAttribArray = function (i) { if (on[i] === 0) { N.dropped++; return; } di(i); if (i >= 0 && i < most) on[i] = 0; };
  { const del = gl.deleteBuffer; gl.deleteBuffer = function (x) { del(x); if (x) for (let i = 0; i < most; i++) if (pb[i] === x) pb[i] = null; }; }
  { const ext0 = raw('getExtension'), had = new Map(); gl.getExtension = function (n) { let x = had.get(n); if (x) return x; x = ext0(n); if (x) { had.set(n, x);
      if (typeof x.vertexAttribDivisorANGLE === 'function') { const d0 = x.vertexAttribDivisorANGLE.bind(x); x.vertexAttribDivisorANGLE = function (i, d) { if (i >= 0 && i < most) { if (dv[i] === d) { N.dropped++; return; } dv[i] = d; } d0(i, d); }; } } return x; }; }
  return gl;
} };
/* ---------- points packed small (1.14.88, work sheet 73) ----------
   31 Dec 2026. Jessie, on an iPhone 13: "When it kicks me out, it usually just takes me to the main title screen again." Safari closes a page that holds too much and opens it anew. Half of what the
   game held after ten minutes on the island were points: 443 MB, every number of them in four bytes, also a direction (-1 to 1) or a colour (0 to 1), which one byte can tell. And whoever sent a list made
   a copy of it first, thrown away a moment later: 300 MB of them in the first minute.
   GLMEM16.points(gl, lists, step, as, use): fills the buffer that is bound with `lists` (one list or several, laid one behind the other; plain or typed), `step` numbers a point, and without a copy: through one small
   shelf that is kept. `as` says what the numbers are, group by group: f3 = three numbers as they are (places), n3 = a direction, c3 = a colour or a light, u2 = 0 to 1 finely (where in a picture; 1/65535). A group that
   holds a number outside its range stays as it is, for that buffer: nothing is ever cut off. Whoever draws asks for the points as before (FLOAT, step * 4 bytes): vertexAttribPointer above knows how they lie.
   `?small=0`: everything as numbers of four bytes, for a comparison. */
GLMEM16.small = { on: !/[?&]small=0/.test(location.search), saved: 0, sent: 0, kept: 0, odd: 0 };   /* odd: somebody asked for packed points with another step; tests/gl-memory.cjs wants none */
GLMEM16.points = (() => {
  const ROOM = 1 << 18, shelf = new ArrayBuffer(ROOM), F = new Float32Array(shelf), I8 = new Int8Array(shelf), U8 = new Uint8Array(shelf), U16 = new Uint16Array(shelf), books = new Map(), SM = GLMEM16.small;
  const read = as => { let g = books.get(as); if (!g) { let o = 0; g = as.split(' ').map(q => { const r = { k: q[0], n: +q.slice(1), o }; o += r.n; return r; }); books.set(as, g); } return g; };
  const lays = new Map();   /* as + which groups had to stay: how such a point lies */
  const lay = (G, as, stay) => { const key = as + '|' + stay; let L = lays.get(key); if (L) return L; let from = 0, to = 0; for (const g of G) from += g.n; const at = new Int32Array(from), type = new Int32Array(from), one = new Int8Array(from), kind = [];
    G.forEach((g, i) => { const k = stay >> i & 1 ? 'f' : g.k, w = k === 'f' ? 4 : k === 'u' ? 2 : 1; kind.push(k); for (let j = 0; j < g.n; j++) { at[g.o + j] = to + j * w; type[g.o + j] = k === 'f' ? 5126 : k === 'u' ? 5123 : k === 'n' ? 5120 : 5121; one[g.o + j] = k === 'f' ? 0 : 1; } to += Math.ceil(g.n * w / 4) * 4; });
    lays.set(key, L = { from: from * 4, to, at, type, one, kind }); return L; };
  return function (gl, lists, step, as, use) {
    const one = !Array.isArray(lists) || typeof lists[0] === 'number' || !lists.length, many = one ? 1 : lists.length, G = read(as), sm = SM.on && GLMEM16.on; let n = 0, stay = 0; for (let l = 0; l < many; l++) n += (one ? lists : lists[l]).length; n = n / step | 0;
    if (!sm) stay = 0x7fffffff; else for (let i = 0; i < G.length; i++) { const g = G[i]; if (g.k === 'f') continue; const lo = g.k === 'n' ? -1.0001 : -1e-6, hi = 1.0001, a = g.o, b = g.o + g.n; let ok = true;
      for (let l = 0; ok && l < many; l++) { const V = one ? lists : lists[l], m = V.length; for (let j = a; ok && j < b; j++) for (let p = j; p < m; p += step) { const v = V[p]; if (!(v >= lo && v <= hi)) { ok = false; break; } } } if (!ok) stay |= 1 << i; }
    const L = lay(G, as, stay), to = L.to, size = n * to, AB = gl.ARRAY_BUFFER, single = size <= ROOM; if (!single || !size) gl.bufferData(AB, size, use);
    const most = Math.floor(ROOM / to), W = to >> 2; let w = 0, sent = 0;
    const flush = () => { if (!w) return; if (single) gl.bufferData(AB, U8.subarray(0, w * to), use); else gl.bufferSubData(AB, sent, U8.subarray(0, w * to)); sent += w * to; w = 0; };
    for (let l = 0; l < many; l++) { const V = one ? lists : lists[l], m = V.length / step | 0;
      for (let s = 0; s < m;) { const e = Math.min(m, s + most - w), c = e - s;
        for (let i = 0; i < G.length; i++) { const g = G[i], k = L.kind[i], gn = g.n, o = g.o, at = L.at[o];
          for (let j = 0; j < gn; j++) { let p = s * step + o + j;
            if (k === 'f') { let q = w * W + (at >> 2) + j; for (let x = 0; x < c; x++, p += step, q += W) F[q] = V[p]; }
            else if (k === 'n') { let q = w * to + at + j; for (let x = 0; x < c; x++, p += step, q += to) { const v = V[p] * 127; I8[q] = v < 0 ? v - .5 : v + .5; } }
            else if (k === 'c') { let q = w * to + at + j; for (let x = 0; x < c; x++, p += step, q += to) { const v = V[p] * 255 + .5; U8[q] = v < 0 ? 0 : v > 255 ? 255 : v; } }
            else { const H = to >> 1; let q = w * H + (at >> 1) + j; for (let x = 0; x < c; x++, p += step, q += H) { const v = V[p] * 65535 + .5; U16[q] = v < 0 ? 0 : v > 65535 ? 65535 : v; } } } }
        s = e; w += c; if (w === most) flush(); } } flush();
    const b = gl.getParameter(gl.ARRAY_BUFFER_BINDING); if (b && sm && to !== step * 4) b.small16 = L; SM.sent += size; SM.saved += n * step * 4 - size; if (stay) SM.kept++; return n;
  };
})();
/* the order in which points make triangles, without a copy of it either */
GLMEM16.order = (() => {
  const ROOM = 1 << 16, U2 = new Uint16Array(ROOM), U4 = new Uint32Array(U2.buffer);
  return function (gl, I, wide, use) {
    const EB = gl.ELEMENT_ARRAY_BUFFER, S = wide ? U4 : U2, m = S.length, n = I.length, b = S.BYTES_PER_ELEMENT; if (I instanceof (wide ? Uint32Array : Uint16Array)) { gl.bufferData(EB, I, use); return; }
    if (n <= m) { for (let i = 0; i < n; i++) S[i] = I[i]; gl.bufferData(EB, S.subarray(0, n), use); return; }
    gl.bufferData(EB, n * b, use); for (let s = 0; s < n; s += m) { const c = Math.min(m, n - s); for (let i = 0; i < c; i++) S[i] = I[s + i]; gl.bufferSubData(EB, s * b, S.subarray(0, c)); }
  };
})();
/* ===================== [GL MEMORY v1.16] END ===================== */
