/* ===================== [SEA v119] END ===================== */

/* ===== [FOG v119] BEGIN (claudeA) — the trade-wind cloud sea ("mar de nubes"), distance haze, valley mist and the light they make =====
   Jessie's photo (pinar above a north-side barranco): a flat-topped white sea of cloud held under the trade-wind inversion, filling the
   windward valleys, ridges and pines standing out of it, tongues pouring over the crest down the lee slopes, haze on the far hills.
   Real behaviour used: the NE trade wind piles moist air against the north and north-east slopes; an inversion caps it at roughly
   900-1500 m, so the top is flat and billowy; it spills over passes and evaporates as it falls on the lee side; it is commonest in
   summer, thickest at night and in the morning, thinning around midday; valleys hold their own low mist on still, cool mornings.
   What it does to the world:
   - far trees, houses, props and plants are dropped earlier behind the haze (draw distance x .72 Low, x .86 Balanced, x 1 High),
     and much more when you are standing inside the cloud;
   - per-pixel moving cloud shadows on the ground and the sea; the sun dims and the light turns flat and cool when a cloud shadow
     passes over you; inside the cloud everything whites out to a few metres; above the cloud sea the light is bright and clear;
   - the cloud itself: billows, wisps, self-shadowed undersides, silver edges toward the sun, warm tops at dawn and dusk, rays of
     light in the humid air under the deck. Detail scales with Quality. */
const FOG119 = { on: true, k: 1, inside: 0, camSh: 0, above: 0, fac: 1, dens: 1, mist: 0, tex: null, htex: null, hm: null, nz: null, hkey: '', hT: -99,
  prog: null, buf: null, t0: performance.now() / 1000, y0: 0, y1: 0, w: [0, 0], wd: [-.7071, .7071], err: null, st: { slices: 0, ms: 0 } };
/* mist: 0 (23 Dec 2026). The valley mist and the grey air under the cloud were flat sheets, and each one drew a hard level line across every trunk
   and cliff it crossed. They are worked out per pixel along the line of sight now: f9Mist below, put into every lit shader by litPatch */
const FOG119Q = [{ k: .72, tree: .62, shad: .85, band: 5, mist: 0 }, { k: .86, tree: .78, shad: .9, band: 8, mist: 0 }, { k: 1, tree: .92, shad: 1, band: 13, mist: 0 }];
function fog9Q() { return FOG119Q[Math.max(0, Math.min(2, S.quality ?? 1))]; }

/* ---------- textures: tileable noise (fbm, warp, cauliflower billows, fine wisps) and the island map (height, ravines, windward) ---------- */
function fog9NoiseData() {
  const N = 128, D = new Uint8Array(N * N * 4);
  const hash = (x, y, s) => { let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1442695041)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const vn = (x, y, P, s) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), m = a => ((a % P) + P) % P;
    const a = hash(m(xi), m(yi), s), b = hash(m(xi + 1), m(yi), s), c = hash(m(xi), m(yi + 1), s), d = hash(m(xi + 1), m(yi + 1), s); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
  const fbm = (x, y, P, s, o) => { let t = 0, a = .5, n = 0, f = 1; for (let i = 0; i < o; i++) { t += a * vn(x * f, y * f, P * f, s + i * 7); n += a; a *= .5; f *= 2; } return t / n; };
  const wor = (u, v, C, s) => { const ci = Math.floor(u * C), cj = Math.floor(v * C); let m = 9; for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const ii = ((ci + di) % C + C) % C, jj = ((cj + dj) % C + C) % C;
      const px = (ci + di + hash(ii, jj, s)) / C, py = (cj + dj + hash(ii, jj, s + 1)) / C, d = Math.hypot(u - px, v - py) * C; if (d < m) m = d; } return Math.max(0, 1 - m); };
  const ch = [[], [], [], []];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const u = i / N, v = j / N;
    ch[0].push(fbm(u * 4, v * 4, 4, 11, 4)); ch[1].push(fbm(u * 8, v * 8, 8, 23, 3));
    ch[2].push(Math.pow(wor(u, v, 6, 31), 1.4) * .6 + Math.pow(wor(u, v, 13, 41), 1.5) * .3 + fbm(u * 16, v * 16, 16, 51, 2) * .1); ch[3].push(fbm(u * 16, v * 16, 16, 61, 3)); }
  for (let c = 0; c < 4; c++) { let lo = 1, hi = 0; for (const x of ch[c]) { lo = Math.min(lo, x); hi = Math.max(hi, x); } for (let i = 0; i < N * N; i++) D[i * 4 + c] = Math.round((ch[c][i] - lo) / (hi - lo || 1) * 255); }
  return D;
}
function fog9S(c, u, v) { const D = FOG119.nz, N = 128; u = (u % 1 + 1) % 1 * N - .5; v = (v % 1 + 1) % 1 * N - .5; const x0 = Math.floor(u), y0 = Math.floor(v), fx = u - x0, fy = v - y0;
  const g = (x, y) => D[((((y % N) + N) % N) * N + (((x % N) + N) % N)) * 4 + c] / 255; const a = g(x0, y0), b = g(x0 + 1, y0), cc = g(x0, y0 + 1), d = g(x0 + 1, y0 + 1); return a + (b - a) * fx + (cc - a) * fy + (a - b - cc + d) * fx * fy; }
function fog9Map() {
  if (typeof relH119 === 'function') relH119(SX / 2, SZ / 2); const hmax = (typeof F119 !== 'undefined' && F119.hmax) || 15; FOG119.hmax = hmax;
  FOG119.y0 = SEA + hmax * .30; FOG119.y1 = SEA + hmax * .68; FOG119.hs = [SEA - 3, hmax + 6];
  const N = SX, srf = new Float32Array(SX * SZ); for (let i = 0; i < SX * SZ; i++) { const h = terrainHeights[i]; srf[i] = h > SEA && h < SY ? h + 1 : SEA + .88; }
  const blur = (A, r) => { const T = new Float32Array(A.length), O = new Float32Array(A.length); for (let z = 0; z < SZ; z++) { let s = 0, n = 0; for (let x = -r; x < SX + r; x++) { if (x + r < SX) { s += A[x + r + z * SX]; n++; } if (x - r - 1 >= 0) { s -= A[x - r - 1 + z * SX]; n--; } if (x >= 0 && x < SX) T[x + z * SX] = s / n; } }
    for (let x = 0; x < SX; x++) { let s = 0, n = 0; for (let z = -r; z < SZ + r; z++) { if (z + r < SZ) { s += T[x + (z + r) * SX]; n++; } if (z - r - 1 >= 0) { s -= T[x + (z - r - 1) * SX]; n--; } if (z >= 0 && z < SZ) O[x + z * SX] = s / n; } } return O; };
  const B5 = blur(srf, 5), B3 = blur(srf, 3), I = typeof isl119 === 'function' ? isl119() : { cx: SX / 2, cz: SZ / 2, r: SX / 2 }, NE = [.7071, -.7071];
  const D = new Uint8Array(SX * SZ * 4), hm = new Float32Array(SX * SZ * 4);
  for (let z = 0; z < SZ; z++) for (let x = 0; x < SX; x++) { const i = x + z * SX, land = terrainHeights[i] > SEA;
    const gx = (B3[Math.min(SX - 1, x + 2) + z * SX] - B3[Math.max(0, x - 2) + z * SX]), gz = (B3[x + Math.min(SZ - 1, z + 2) * SX] - B3[x + Math.max(0, z - 2) * SX]), gl2 = Math.hypot(gx, gz);
    const face = land && gl2 > .25 ? (-gx / gl2 * NE[0] - gz / gl2 * NE[1]) * Math.min(1, gl2) : 0, side = ((x - I.cx) * NE[0] + (z - I.cz) * NE[1]) / I.r;
    const wet = Math.max(0, Math.min(1, .5 + side * .42 + face * .25 + ((typeof vn82 === 'function' ? vn82(x * .03, 7.7, z * .03) : .5) - .5) * .25));
    const R = Math.max(0, Math.min(1, (srf[i] - FOG119.hs[0]) / FOG119.hs[1])), G = land ? Math.max(0, Math.min(1, (B5[i] - srf[i]) / 2.5)) : 0;
    hm.set([R, G, wet, land ? 1 : 0], i * 4); D.set([R * 255, G * 255, wet * 255, land ? 255 : 0].map(Math.round), i * 4); }
  FOG119.hm = hm; return D;
}
function fog9Tex() {
  if (!FOG119.tex) { FOG119.nz = fog9NoiseData(); const t = FOG119.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 128, 128, 0, gl.RGBA, gl.UNSIGNED_BYTE, FOG119.nz);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.generateMipmap(gl.TEXTURE_2D); }
  const now = performance.now() / 1000, key = SEED + ':' + SX + ':' + (typeof worldVer !== 'undefined' ? worldVer : 0);
  if (!FOG119.htex || (key !== FOG119.hkey && now - FOG119.hT > 20)) { FOG119.hkey = key; FOG119.hT = now; const D = fog9Map(); if (!FOG119.htex) FOG119.htex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, FOG119.htex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, SX, SZ, 0, gl.RGBA, gl.UNSIGNED_BYTE, D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); }
  gl.activeTexture(gl.TEXTURE13); gl.bindTexture(gl.TEXTURE_2D, FOG119.tex); gl.activeTexture(gl.TEXTURE14); gl.bindTexture(gl.TEXTURE_2D, FOG119.htex); gl.activeTexture(gl.TEXTURE0);
}

/* ---------- the shared cloud field (GLSL, also put into the ground shader for the cloud shadows) ---------- */
const FOG9GLSL = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
#define F9P highp
#else
#define F9P mediump
#endif
uniform sampler2D uF9N,uF9H;uniform F9P vec4 uF9B,uF9C,uF9W,uF9A;uniform F9P vec3 uF9S;
F9P vec4 f9H(F9P vec2 p){return texture2D(uF9H,(p+.5)/uF9C.xy);}
float f9Big;float f9Pres(F9P vec2 p,vec4 H){float big=texture2D(uF9N,p*.0045-uF9W.zw*.0027).r;f9Big=big;return smoothstep(.32,.72,H.b+(big-.5)*.55)*uF9B.z;}
float f9Shape(F9P vec2 p,out F9P vec2 q){q=p+(texture2D(uF9N,p*.011-uF9W.zw*.008).ga-.5)*7.;return texture2D(uF9N,q*.022-uF9W.zw*.02).b;}
float f9Sh(F9P vec3 P){if(uF9B.z<.01||uF9S.y<.05||P.y>uF9B.y)return 0.;F9P float ym=mix(uF9B.x,uF9B.y,.45);F9P vec2 c=P.xz+uF9S.xz/uF9S.y*max(ym-P.y,0.);
 vec4 H=f9H(c);float pr=f9Pres(c,H);if(pr<.01)return 0.;F9P vec2 q;float b=f9Shape(c,q);float g=uF9C.z+H.r*uF9C.w;
 float d=(pr*(.45+b*.95)-.2)*smoothstep(uF9B.y+.5,uF9B.y-1.2,g);return clamp(d*1.7,0.,1.)*smoothstep(.05,.25,uF9S.y);}
float f9Sun(float cs){return max(0.,1.-.72*cs-.55*uF9A.y)/max(.15,uF9A.x);}
`;
/* the mist between the eye and what it sees: thickest at the valley floor and gone about 15 m up (the sum along the line has a closed form),
   more where the ground is a hollow, and a thin grey air on the slopes the cloud lies over */
const FOG9MIST = `
vec3 f9Mist(vec3 c){if(uL116On<.5||uF9B.z<.02)return c;F9P vec3 v=vL116W-uL116Cam;F9P float D=length(v);if(D<3.)return c;
 F9P vec4 H=f9H(uL116Cam.xz+v.xz*.6);F9P float m0=uF9C.z+4.,a=max(vL116W.y-m0,0.)*.16,b=max(uL116Cam.y-m0,0.)*.16;F9P float I=abs(a-b)<.02?exp(-a):(exp(-min(a,b))-exp(-max(a,b)))/abs(a-b);
 F9P float t=D*(.02*uF9B.w*smoothstep(.08,.45,H.g)*I+.0016*uF9B.z*smoothstep(.3,.75,H.b)*H.a);/* the mist is lit like everything else: bright toward the sun, dull away from it, and dark where a hill, a wood or a house stands between it and the light (031, 25 Dec) */
 return mix(c,l116fog(uFogCol*.97)*mix(.66,1.04,l116far(uL116Cam+v*.5,0.)),min((1.-exp(-t))*smoothstep(3.,16.,D),.72));}
`;
/* every lit shader (ground, sea, trees, plants, houses, people, animals): the cloud is an occluder of the sun, exactly like a cast shadow.
   v116 gives each lit program its world position (vL116W) and its sun visibility (sh116); the cloud multiplies sh116, and the shade
   under it turns the fill light cool. Programs linked later get it as v116 links them; the ones already linked are relinked once. */
FOG119.litPatch = function (fs) {
  if (typeof fs !== 'string' || fs.indexOf('uF9N') >= 0 || fs.indexOf('L116S=sh116;') < 0) return fs;
  const mm = /void\s+main\s*\(\s*\)\s*\{/.exec(fs); if (!mm) return fs;
  const ph = 'vec3 post(vec3 c,float dist){', pe = 'return mix(c,fc,f*f*(3.-2.*f));}', mist = fs.indexOf(ph) >= 0 && fs.indexOf(pe) >= 0 && fs.indexOf('uL116Cam') >= 0;
  let f = fs.slice(0, mm.index) + FOG9GLSL + (mist ? FOG9MIST : '') + '\n' + fs.slice(mm.index);
  if (mist) f = f.replace(ph, '\n#define F9MIST 1\nvec3 f9Mist(vec3 c);\n' + ph).replace(pe, 'c=mix(c,fc,f*f*(3.-2.*f));return dist<.01?c:f9Mist(c);}');
  f = f.replace('L116S=sh116;', 'float cl9=f9Sh(vL116W)*uF9A.z;sh116*=1.-cl9;L116S=sh116;');
  f = f.replace('*(.72+.28*sh116);', '*(.72+.28*sh116)*mix(vec3(1.),vec3(.88,.95,1.1),cl9);');
  if (f.indexOf('uFoliage64') >= 0 && /varying\s+float[^;]*\bvD\b/.test(f)) { const m2 = /void\s+main\s*\(\s*\)\s*\{/.exec(f);
    f = f.slice(0, m2.index + m2[0].length) + 'if(uF9A.w>0.&&vD>uF9A.w*.84){float h9=fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9898,78.233)))*43758.5453);if(h9<(vD-uF9A.w*.84)/(uF9A.w*.16))discard;}' + f.slice(m2.index + m2[0].length); }
  return f;
};
FOG119.patchT = function (fs) { return FOG119.litPatch(fs); };
function fog9Relink(pr) {
  if (!pr || !pr.p) return false; const sh = gl.getAttachedShaders(pr.p); if (!sh || sh.length < 2) return false; let vs = null, fs = null;
  for (const x of sh) { const src = gl.getShaderSource(x); if (gl.getShaderParameter(x, gl.SHADER_TYPE) === gl.VERTEX_SHADER) vs = src; else fs = src; }
  const nf = FOG119.litPatch(fs); if (nf === fs) return false; let np;
  try { np = (typeof L116 !== 'undefined' && L116.mk0 ? L116.mk0 : mkProg)(vs, nf); } catch (e) { FOG119.err = 'relink: ' + String(e && e.message || e).slice(0, 200); return false; }
  const old = pr.p, n = gl.getProgramParameter(old, gl.ACTIVE_UNIFORMS), keep = []; gl.useProgram(old);
  for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(old, i); if (a.size > 1) continue; const loc = gl.getUniformLocation(old, a.name); if (loc) keep.push([a, gl.getUniform(old, loc)]); }
  gl.useProgram(np.p);
  for (const [a, val] of keep) { const loc = np.u[a.name]; if (!loc || val == null) continue; const T = a.type;
    try { if (T === gl.FLOAT) gl.uniform1f(loc, val); else if (T === gl.FLOAT_VEC2) gl.uniform2fv(loc, val); else if (T === gl.FLOAT_VEC3) gl.uniform3fv(loc, val); else if (T === gl.FLOAT_VEC4) gl.uniform4fv(loc, val);
      else if (T === gl.INT || T === gl.SAMPLER_2D || T === gl.BOOL) gl.uniform1i(loc, +val); else if (T === gl.FLOAT_MAT4) gl.uniformMatrix4fv(loc, false, val); else if (T === gl.FLOAT_MAT3) gl.uniformMatrix3fv(loc, false, val); } catch (_) {} }
  for (const k of Object.keys(pr)) { if (k === 'p' || k === 'u' || k === 'a') continue; if (typeof WebGLUniformLocation !== 'undefined' && pr[k] instanceof WebGLUniformLocation) pr[k] = gl.getUniformLocation(np.p, k); }
  pr.p = np.p; pr.u = np.u; pr.a = np.a; gl.deleteProgram(old); return true;
}
FOG119.seen = new WeakSet();
function fog9LitAll() { /* relink any lit program that missed the patch (once each), then feed every one the cloud uniforms */
  const list = (typeof L116 !== 'undefined' && L116.progs) ? L116.progs.slice() : []; if (progT && list.indexOf(progT) < 0) list.push(progT);
  for (const pr of list) { if (!pr || !pr.p) continue; if (!FOG119.seen.has(pr.p)) { FOG119.seen.add(pr.p); if (pr !== progT && !(pr.u && pr.u.uF9B)) { if (fog9Relink(pr)) FOG119.seen.add(pr.p); } }
    if (pr.u && pr.u.uF9B) { gl.useProgram(pr.p); fog9Uniforms(pr); } }
}
if (typeof l116Patch === 'function') { const _l116Patch = l116Patch; l116Patch = function (vs, fs) { const r = _l116Patch(vs, fs); if (r && r.fs) r.fs = FOG119.litPatch(r.fs); return r; }; }
function fog9Uniforms(pr) { const u = pr.u, F = FOG119; if (!u.uF9B) return false; const sd = sunDir();
  gl.uniform1i(u.uF9N, 13); gl.uniform1i(u.uF9H, 14); gl.uniform4f(u.uF9B, F.y0, F.y1, F.on ? F.dens : 0, F.mist); gl.uniform4f(u.uF9C, SX, SZ, F.hs[0], F.hs[1]);
  gl.uniform4f(u.uF9W, F.wd[0], F.wd[1], F.w[0], F.w[1]); gl.uniform4f(u.uF9A, F.fac, F.inside, F.on ? .86 : 0, F.on && !bmOn ? (F.treeD || 0) : 0); gl.uniform3f(u.uF9S, sd[0], sd[1], sd[2]); return true; }

/* ---------- how much cloud there is: season, hour, weather ---------- */
function fog9Amount() {
  const sd = sunDir(), s = Math.sin(phaseOf(tod) * 6.28318), season = Math.floor(((Math.max(1, dayCount) - 1) % 32) / 8);
  let d = [.9, 1, .78, .62][season] * (1 - .24 * Math.max(0, (s - .45) / .55)) + (WX.fog || 0) * .45 + (WX.r || 0) * .25;
  const morn = s > -.15 && s < .5 && Math.cos(phaseOf(tod) * 6.28318) > -.2 ? 1 : .3;
  FOG119.dens = Math.max(0, Math.min(1.25, d)); FOG119.mist = Math.max(0, Math.min(1, morn * [.75, .45, .85, 1][season] + (WX.fog || 0) * .5)) * (sd[1] < .1 ? .7 : 1);
}
/* the same field on the CPU (coarser): is the camera in the cloud, or in its shadow? */
function fog9At(x, z) { const F = FOG119, hm = F.hm; if (!hm) return null; const ix = Math.max(0, Math.min(SX - 1, Math.floor(x))), iz = Math.max(0, Math.min(SZ - 1, Math.floor(z))), i = (ix + iz * SX) * 4;
  const big = fog9S(0, x * .0045 - F.w[0] * .0027, z * .0045 - F.w[1] * .0027); const t = Math.max(0, Math.min(1, (hm[i + 2] + (big - .5) * .55 - .32) / .4)); const pr = t * t * (3 - 2 * t) * F.dens;
  const wx = fog9S(1, x * .011 - F.w[0] * .008, z * .011 - F.w[1] * .008), wz = fog9S(3, x * .011 - F.w[0] * .008, z * .011 - F.w[1] * .008);
  const qx = x + (wx - .5) * 7, qz = z + (wz - .5) * 7, b = fog9S(2, qx * .022 - F.w[0] * .02, qz * .022 - F.w[1] * .02); return { pr, b, big, g: F.hs[0] + hm[i] * F.hs[1] }; }
function fog9Camera(dt) {
  const F = FOG119; if (!F.hm || !F.on) { F.inside = F.camSh = F.above = 0; F.fac = 1; return; }
  for (const k of ['inside', 'camSh', 'above']) if (!Number.isFinite(F[k])) F[k] = 0;
  const x = camEx, y = camEy, z = camEz; if (!Number.isFinite(x + y + z)) { F.fac = 1; return; } const c = fog9At(x, z); let ins = 0;
  if (c && !bmOn) { const top = F.y1 - (1 - c.b * .9) * 1.9 - (1 - c.pr) * 1.5 - (1 - (c.big ?? .5)) * 1.1, bot = F.y0 + c.b * .45; const prof = Math.max(0, Math.min(1, (y - bot) / .9)) * Math.max(0, Math.min(1, (top - y) / .8)); ins = Math.max(0, Math.min(1, (c.pr * prof * (.5 + c.b * .95) - .2) * 2.4)); }
  const sd = sunDir(); let sh = 0; if (sd[1] > .05 && y < F.y1) { const ym = F.y0 + (F.y1 - F.y0) * .45, t = Math.max(0, ym - y) / sd[1], q = fog9At(x + sd[0] * t, z + sd[2] * t); if (q) sh = Math.max(0, Math.min(1, (q.pr * (.45 + q.b * .95) - .2) * 1.7 * (q.g < F.y1 - 1.2 ? 1 : .3))) * Math.min(1, (sd[1] - .05) * 5); }
  const a = 1 - Math.exp(-dt * 1.6); F.inside += (ins - F.inside) * a; F.camSh += (sh - F.camSh) * (1 - Math.exp(-dt * 1.1)); F.above += ((y > F.y1 + .5 && c && c.pr > .3 ? 1 : 0) - F.above) * a;
  const lit = typeof L116 !== 'undefined' && L116.active && typeof l116Enabled === 'function' && l116Enabled(); F.lit = lit;
  F.fac = Math.max(.15, 1 - (lit ? 0 : .72 * F.camSh * (1 - F.inside)) - .55 * F.inside);
}

/* ---------- the cloud pass: horizontal slices through the cloud band and the air below it, back to front ---------- */
function fog9Prog() {
  if (FOG119.prog) return FOG119.prog;
  FOG119.prog = mkProg(`attribute vec2 aQ;uniform mat4 uVP;uniform highp vec3 uCam;uniform float uSY,uR;varying highp vec3 vW;void main(){vW=vec3(uCam.x+aQ.x*uR,uSY,uCam.z+aQ.y*uR);gl_Position=uVP*vec4(vW,1.);}`,
`precision highp float;varying vec3 vW;uniform vec3 uCam,uSunC,uAmbC,uFogC;uniform float uMode,uStep,uQ,uFogN,uFogF,uR,uBm;
${FOG9GLSL}
void main(){
 vec2 p=vW.xz;vec4 H=f9H(p);float g=uF9C.z+H.r*uF9C.w;float d=vW.y-g;if(d<0.)discard;
 vec3 V=vW-uCam;float dist=length(V);V/=dist;float pr=f9Pres(p,H);float dens=0.,hgt=.5,lk=1.,b3=.5;
 if(uMode<.5){
  if(pr<.015)discard;vec2 q;float b1=f9Shape(p,q);
  float b2=texture2D(uF9N,q*.061-uF9W.zw*.05+b1*.25).r;b3=uQ>1.5?texture2D(uF9N,q*.17-uF9W.zw*.11+b2*.2).a:.5;
  float sh=b1*.55+b2*.3+b3*.15;float top=uF9B.y-(1.-sh)*1.9-(1.-pr)*1.5-(1.-f9Big)*1.1,bot=uF9B.x+sh*.45,y=vW.y;
  hgt=clamp((y-bot)/max(.6,top-bot),0.,1.);float prof=smoothstep(bot,bot+.9,y)*(1.-smoothstep(top-.8,top,y));
  dens=max(pr*prof*(.5+sh*.95)-.2,0.)*1.7;dens=max(dens-(1.-b2)*.2*(1.-prof*.5)-(1.-b3)*.08,0.);
  /* tongues over the crest: hugging the ground just past the ridge, streaming downwind and thinning as they fall */
  vec2 wf=vec2(dot(p,uF9W.xy),dot(p,vec2(-uF9W.y,uF9W.x)));float stv=texture2D(uF9N,vec2(wf.x*.016-length(uF9W.zw)*.03,wf.y*.085)).g;
  float lee=smoothstep(.62,.42,H.b)*smoothstep(.22,.4,H.b)*smoothstep(uF9B.x-1.8,uF9B.x+.4,g)*smoothstep(1.5,.15,d);
  dens=max(dens,clamp((stv*1.35-.38)*lee*uF9B.z*1.6,0.,.85));
  float nl=.75;if(uQ>.5){vec2 qs=q+uF9S.xz/max(uF9S.y,.15)*max(top-y,0.)*.8;float bs=texture2D(uF9N,qs*.022-uF9W.zw*.02).b;lk=1.-clamp((bs-b1)*1.8+(1.-hgt)*.4,0.,.75);
   /* the billow surface: its slope toward or away from the sun, and dark troughs between the heads */
   float bx=texture2D(uF9N,(q+vec2(.9,0.))*.022-uF9W.zw*.02).b,bz=texture2D(uF9N,(q+vec2(0.,.9))*.022-uF9W.zw*.02).b;
   vec3 n=normalize(vec3(-(bx-b1)*2.4,1.,-(bz-b1)*2.4));nl=clamp(dot(n,normalize(uF9S+vec3(0.,.25,0.)))*1.15,0.,1.);}else lk=.6+.4*hgt;
  float ao=mix(.58,1.,smoothstep(.15,.75,sh*.7+hgt*.3));lk*=mix(1.,nl*.85+.25,hgt*hgt)*ao;
 }else{
  float mn=texture2D(uF9N,p*.031-uF9W.zw*.012).r,mn2=texture2D(uF9N,p*.09-uF9W.zw*.02).a;
  float mist=uF9B.w*smoothstep(.1,.45,H.g)*smoothstep(1.4,.15,d)*(mn*.75+mn2*.35)*.6;
  float air=.11*smoothstep(.25,.7,H.b)*uF9B.z*smoothstep(uF9B.x+1.,uF9B.x-3.5,vW.y)*smoothstep(0.,1.5,d);
  dens=mist+air*(.55+mn*.9);if(dens<.004)discard;lk=1.-f9Sh(vW)*.9;hgt=.45;
 }
 dens*=smoothstep(0.,1.3,d)*mix(1.,.35,uBm);
 float mu=dot(V,uF9S);float ph=.72+.5*pow(max(mu,0.),5.)+.9*pow(max(mu,0.),40.);float edge=1.-smoothstep(0.,.5,dens);
 vec3 sun=uSunC*lk;vec3 amb=uAmbC*(.6+.32*hgt);vec3 c;
 if(uMode<.5)c=amb*mix(vec3(.66,.73,.86),vec3(.98),lk)*.82+sun*lk*(.3+.42*hgt)*(.85+.3*b3)*(1.+edge*(ph-.72)*1.8);else c=amb*.8+sun*ph*lk*.9;
 float f=clamp((dist-uFogN)/(uFogF*2.6-uFogN),0.,1.)*.86;c=mix(c,uFogC,f);
 float pl=min(uStep/max(abs(V.y),.06),12.);float a=1.-exp(-dens*pl*(uMode<.5?.62:.5));a*=mix(smoothstep(.04,.22,abs(V.y)),1.,smoothstep(12.,45.,dist))*smoothstep(.35,2.6,dist)*(1.-smoothstep(uR*.82,uR,length(vW.xz-uCam.xz)));
 /* seen from under it, a scrap of this cloud shows as the few sheets it is made of, one stripe over the other: scraps are left out there, the closed sea of cloud stays (31 Dec 2026) */
 /* and it is the cloud of the heights: seen from the shore it lies against the slopes; over low ground and over the sea only a closed sea of it hangs overhead, else a few white brush strokes stood in the sky, in a storm too (1 Jan 2027) */
 if(uMode<.5&&uCam.y<uF9B.x)a*=max(smoothstep(.16,.46,pr)*(1.-smoothstep(9.,20.,d)),smoothstep(.72,.92,pr));
 if(a<.003)discard;gl_FragColor=vec4(c,a);}`);
  FOG119.buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, FOG119.buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1]), gl.STATIC_DRAW); return FOG119.prog;
}
function fog9Draw() {
  const F = FOG119; if (!F.on || F.noSlices || !F.hm || IN.on || (typeof CAS !== 'undefined' && CAS.on) || P.headWater || F.dens < .02) return; const t0 = performance.now();
  const pr = fog9Prog(), u = pr.u, Q = fog9Q(), q = Math.max(0, Math.min(2, S.quality ?? 1)), sk = skyState(), sd = sunDir();
  gl.useProgram(pr.p); enableAttrs(pr.a.aQ); gl.bindBuffer(gl.ARRAY_BUFFER, F.buf); gl.vertexAttribPointer(pr.a.aQ, 2, gl.FLOAT, false, 0, 0); fog9Uniforms(pr);
  const day = Math.max(0, Math.min(1, (sd[1] - .02) * 5)), moon = (1 - day) * .16; const sunC = sk.sc.map(v => v * (day * 1.05 + moon) * (.75 + .25 * sk.lvl));
  const ambC = [0, 1, 2].map(i => (sk.hor[i] * .55 + sk.top[i] * .25 + .2 * sk.lvl) * (.35 + .65 * sk.lvl));
  const far = bmOn ? 300 : (FARS[S.dist] || 66), R = bmOn ? 300 : Math.min(285, Math.max(150, far * 3.6));
  gl.uniformMatrix4fv(u.uVP, false, mVP); gl.uniform3f(u.uCam, camEx, camEy, camEz); gl.uniform3fv(u.uSunC, sunC); gl.uniform3fv(u.uAmbC, ambC); gl.uniform3fv(u.uFogC, sk.hor);
  gl.uniform1f(u.uFogN, far * .42 * (1 - .24 * Math.min(1, F.dens))); gl.uniform1f(u.uFogF, far); gl.uniform1f(u.uQ, q); gl.uniform1f(u.uR, R); gl.uniform1f(u.uBm, bmOn ? 1 : 0);
  const L = [], b0 = F.y0 - 1.6, b1 = F.y1 + .4; for (let i = 0; i < Q.band; i++) L.push([b0 + (b1 - b0) * (i + .5) / Q.band, 0, (b1 - b0) / Q.band]);
  if (Q.mist && F.mist + F.dens > .05) { const m0 = SEA + .35, m1 = b0 - .1; for (let i = 0; i < Q.mist; i++) L.push([m0 + (m1 - m0) * (i + .5) / Q.mist, 1, (m1 - m0) / Q.mist]); }
  L.sort((a, b) => Math.abs(b[0] - camEy) - Math.abs(a[0] - camEy));
  const wasB = gl.isEnabled(gl.BLEND), wasC = gl.isEnabled(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.CULL_FACE); gl.depthMask(false); gl.enable(gl.DEPTH_TEST);
  for (const [y, mode, sp] of L) { gl.uniform1f(u.uSY, y); gl.uniform1f(u.uMode, mode); gl.uniform1f(u.uStep, sp); gl.drawArrays(gl.TRIANGLES, 0, 6); }
  gl.depthMask(true); if (wasC) gl.enable(gl.CULL_FACE); if (!wasB) gl.disable(gl.BLEND); F.st.slices = L.length; F.st.ms = performance.now() - t0;
}

/* ---------- wiring: draw distance, fog distances, the light, the pass ---------- */
{ const _render = render; render = function () {
    const F = FOG119; if (!F.on || IN.on || (typeof CAS !== 'undefined' && CAS.on) || typeof FARS === 'undefined') { F.inside = 0; F.fac = 1; F.camSh = 0; return _render.apply(this, arguments); }
    const now = performance.now() / 1000, dt = Math.min(.25, Math.max(0, now - (F.lt || now))); F.lt = now; const t = now - F.t0;
    let saved = null, mine = false;
    try { fog9Tex(); fog9Amount(); const sp = .45 + Math.max(0, (typeof windNow === 'function' ? windNow() : .5) - .3) * .5; F.w = [F.wd[0] * t * sp, F.wd[1] * t * sp]; fog9Camera(dt);
      const k = fog9Q().k * (1 - .7 * F.inside); F.k = Math.max(.3, k);
      if (!bmOn && F.k < .999) { saved = FARS.slice(); for (let i = 0; i < FARS.length; i++) FARS[i] = Math.round(saved[i] * F.k); }
      F.treeK = bmOn ? 1 : Math.max(.3, fog9Q().tree * (1 - .6 * F.inside)); F.treeD = ((FARS[S.dist] || 66) * F.treeK) + 8;
      /* the water's mirror picture (031) is drawn from inside this drawing: only the outer one shortens the reach of the sun's shadows and puts it back. Both did, and in every picture near water it stayed a tenth shorter: after a minute nobody and no tree near you had a shadow (28 Dec) */
      if (!bmOn && !F.shR0 && typeof L116 !== 'undefined' && L116.R) { F.shR0 = L116.R; mine = true; L116.R = L116.R * fog9Q().shad * (1 - .45 * Math.max(F.inside, F.lit ? F.camSh * .8 : 0)); }
      fog9LitAll();
    } catch (e) { F.err = String(e && e.message || e); }
    try { return _render.apply(this, arguments); } finally { if (saved) for (let i = 0; i < FARS.length; i++) FARS[i] = saved[i]; if (mine) { L116.R = F.shR0; F.shR0 = 0; } }
  }; }
{ const _setFogU = setFogU; setFogU = function (p, near, far, col) {
    const F = FOG119; if (!F.on || IN.on || P.headWater || far < 30) return _setFogU(p, near, far, col);
    let n = near * (1 - .24 * Math.min(1, F.dens)), f = far; const ins = bmOn ? 0 : F.inside; n += (.35 - n) * ins; f += (7.5 - f) * ins; return _setFogU(p, n, f, col); }; }
{ const _skyState = skyState; skyState = function () {
    const sk = _skyState.apply(this, arguments), F = FOG119; if (!F.on || IN.on || bmOn) return sk;
    const ins = F.inside, sh = F.camSh * (1 - ins), day = sk.day ?? 1, m = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
    const grey = [.78, .81, .85].map(v => v * (.25 + .75 * sk.lvl));
    sk.hor = m(sk.hor, [.84, .88, .93].map(v => v * (.3 + .7 * sk.lvl)), .1 * day * Math.min(1, F.dens));           /* haze: the horizon pales, as in the photo */
    sk.sc = sk.sc.map(v => v * F.fac); sk.sc = m(sk.sc, [sk.sc[0] * .92, sk.sc[1] * .97, sk.sc[2] * 1.06], sh);   /* cloud shadow: dimmer, cooler sun */
    if (F.above > .01) sk.sc = sk.sc.map(v => v * (1 + .07 * F.above));                         /* above the cloud sea: bright, clear light */
    if (ins > .01) { sk.top = m(sk.top, grey, ins * .9); sk.hor = m(sk.hor, grey.map(v => v * 1.04), ins * .95); sk.warm = (sk.warm || 0) * (1 - ins); }
    return sk; }; }
if (typeof l116State === 'function') { const _l116State = l116State; l116State = function () {
    const st = _l116State.apply(this, arguments), F = FOG119; if (!F.on || IN.on || !st) return st;
    const ins = bmOn ? 0 : F.inside, ab = bmOn ? 0 : F.above, sh = F.camSh * (1 - ins), day = Math.max(0, Math.min(1, st.s * 4 + .2)), M = l116Mix;
    st.G = M(st.G, [.86, .88, .93].map(v => v * (.35 + .65 * day)), ab * .55 * day);                 /* above the cloud sea: its white floor lights faces and leaf undersides */
    st.F = M(st.F, [.66, .69, .75].map(v => v * (.45 + .55 * day)), sh * .45 * day + ins * .7);      /* under the deck: grey, flat, overcast fill */
    st.C = st.C.map(v => v * (1 - .8 * ins)); st.F = st.F.map(v => v * (1 + .5 * ins)); st.G = M(st.G, st.F, ins * .6);   /* inside: the sun is scattered to everywhere */
    st.fogS = (st.fogS || [0, 0, 0]).map(v => v * (1 - .6 * ins)); return st; }; }
if (typeof drawTreesI === 'function') { const _dt = drawTreesI; drawTreesI = function (far, ...r) { const F = FOG119; return _dt.call(this, F.on && !bmOn && F.treeK ? far * F.treeK : far, ...r); }; }
{ const _bp = drawBPOverlay; drawBPOverlay = function () { try { fog9Draw(); } catch (e) { FOG119.err = String(e && e.message || e); } return _bp.apply(this, arguments); }; }
window.FOG119 = FOG119;
window.FOG_119 = { state: () => ({ on: FOG119.on, k: FOG119.k, inside: +FOG119.inside.toFixed(3), camSh: +FOG119.camSh.toFixed(3), above: +FOG119.above.toFixed(2), dens: +FOG119.dens.toFixed(2), mist: +FOG119.mist.toFixed(2), y0: FOG119.y0, y1: FOG119.y1, slices: FOG119.st.slices, ms: +FOG119.st.ms.toFixed(2), err: FOG119.err }),
  toggle: v => { FOG119.on = v !== false; }, at: (x, z) => fog9At(x, z) };
/* ===== [FOG v119] END ===== */


/* ===================== [BRAWL v119] BEGIN · lead (Claude, solo) · fights and movement that look and feel like GTA 6 and RDR2 =====================
   Jessie, 27 Nov 2026, with three GTA 6 clips: "make the combat look and feel exactly like this ... the display should be clear except
   for the two bars ... use it to make character movements too ... even the way the camera follows". Tackle: "I just ran into them and hit
   the punch button". Knockouts: "they're not dead, they're knocked out, they usually won't die unless I beat them non stop or use a weapon".
   Used to make Esmaru: Those Who Come Home's own systems better, not copied: medieval colours, the game's own fighters, rules and law.

   What this block does (all of it hooks around other owners' code; no other block is edited):
   1  FOLLOW CAMERA  third person: shoulder offset, a pivot that trails the body, recentres behind you as you travel, pulls in at walls.
                     The body turns to face where it runs (it no longer strafes with the camera), banks into turns.
   2  FIGHT CAMERA   behind and above you, both fighters (and anyone else in the fight) in frame, lazy orbit, a jolt on every landed blow.
   3  FIGHT DISPLAY  in a real fight the screen is clear except two bars top left: health (heart, its core as the ring) and stamina
                     (bolt). A small dot marks who you are locked on to. Being grabbed shows one line telling you how to break free.
                     Low health tints and darkens the screen at any time. Settings: Fight display (Clean or Full), Follow camera.
   4  TACKLE         sprint into someone and press Punch: you dive into them, both go down, you land on top. Punch to hit them on the
                     ground, B or the stick to get up. Tier 3+ fighters can sidestep a tackle; you stumble.
   5  GROUND BLOWS   Punch or Kick near someone already down: you stomp or kneel and punch. Fists knock people out; only a beating
                     kept up on someone already down kills them (or a weapon). Children are never tackled or beaten.
   6  NATURAL BODIES fighters bounce on their feet in guard, shift weight, put their hips and shoulders into punches, step in to throw
                     and back out after, stumble back from hard blows, and wait their turn around you instead of all swinging at once.
   No save data except settings (S.fightHud119, S.followCam119, S.br119mig). */
const BR119 = { fight: false, hold: 0, disp: false, bodyYaw: null, turn: 0, lastYaw: null, idle: 9, piv: null, camT: 0, fc: null, shake: 0, lastCam: null, exitT: 0,
  tk: null, gnd: null, ghost: 100, ghostT: 0, els: null, tok: null, tokT: 0, told: false, hurtT: 0, hurtS: 1, stickMag: 0, step: null, dot: { x: -99, y: -99 } };
// Keep the previous preference for when the third-person animation pass ships.
if(S.camera63==='third')S.previousView16='third';
S.camera63='first';
S.br119mig=1;
const pinLens16={x:0,y:0,z:0,yaw:0,pitch:0};
function br119Ang(a) { while (a > Math.PI) a -= 6.283185307; while (a < -Math.PI) a += 6.283185307; return a; }
function br119Now() { try { return cbNow(); } catch (_) { return performance.now() / 1000; } }
function br119Adult(e) { return !!(e && e.v && Number.isFinite(e.v.age) ? e.v.age >= 18 : e && e.type === 'wanderer'); }

/* ---------- 0. is a fight on ---------- */
function br119Fighting() {
  try { if (!running || bmOn || IN.on || CAS.on) return false;
    if (BR119.tk) return true;
    if (typeof realFight837 === 'function' && realFight837()) return true;
    const L = CB.lock; if (L && fightActive75(L) && (cbHostile(L) || L.brawl)) return true;
    if (CB.grap && CB.grap.e && fightActive75(CB.grap.e)) return true;
  } catch (_) {}
  return false;
}
function br119Foes(r) { const out = []; try { for (const e of ents) { if (!e || e.dead || e.hidden || e._dyT !== undefined) continue; if (Math.hypot(e.x - P.x, e.z - P.z) > (r || 7)) continue;
  if ((e.brawl && !(e.brawl.ko > 0)) || (cbHostile(e) && (e.type === 'husk' || e.type === 'wanderer')) || e === CB.lock || e === CB.engaged) out.push(e); } } catch (_) {} return out; }

/* ---------- 1. follow camera ---------- */
function br119CamOK() { try { return S.followCam119 !== false && thirdPerson63() && !P.flying && !(typeof lisScene78 === 'function' && lisScene78()) && !CINE69.scene && !(typeof CONV78 !== 'undefined' && CONV78.e) && !document.body.classList.contains('lis78') && !(typeof SW119 !== 'undefined' && SW119.swim); } catch (_) { return false; } }
/* who decides where the body faces: a fight, a swing, work and carrying keep it on the camera's line; otherwise it faces where it moves */
function br119BodyTarget() {
  const sp = Math.hypot(P.vx || 0, P.vz || 0), T = BR119.tk;
  if (T && T.e) return { yaw: Math.atan2(-(T.e.x - P.x), -(T.e.z - P.z)), rate: T.ph === 'lunge' ? 18 : 9 };
  let lockE = null; try { lockE = CB.lock && fightActive75(CB.lock) ? CB.lock : (CB.swing && CB.swing.tgt111) || (BR119.gnd && BR119.gnd.e) || null; } catch (_) {}
  if (lockE && Math.hypot(lockE.x - P.x, lockE.z - P.z) < 6) return { yaw: Math.atan2(-(lockE.x - P.x), -(lockE.z - P.z)), rate: 12 };
  let align = false; try { align = !!(P.riding || CB.swing || CB.block || CB.aim || CB.grap || CB.choke || CB.dodge || inp.mine || (typeof actionMineBurst !== 'undefined' && actionMineBurst > 0) || BODY63.carry || BODY63.phase || (typeof carriedLogs78 === 'function' && carriedLogs78() > 0) || CB.recent > 0 && CB.lock || P.inWater); } catch (_) {}
  if (align || !br119CamOK()) return { yaw: P.yaw, rate: 16 };
  if (sp > .35) return { yaw: Math.atan2(-P.vx, -P.vz), rate: sp > 5 ? 7.5 : 10 };
  return null;
}
function br119BodyTick(dt) {
  if (BR119.bodyYaw == null) BR119.bodyYaw = P.yaw;
  const t = br119BodyTarget(), prev = BR119.bodyYaw;
  if (t) { const d = br119Ang(t.yaw - BR119.bodyYaw); BR119.bodyYaw = br119Ang(BR119.bodyYaw + d * Math.min(1, t.rate * dt)); }
  const w = br119Ang(BR119.bodyYaw - prev) / Math.max(.001, dt); BR119.turn += (Math.max(-4, Math.min(4, w)) - BR119.turn) * Math.min(1, dt * 8);
}
/* the follow camera passes through shrubs and broom like GTA's does through foliage; only scattered rocks stop it
   (playthrough 119.2: backing into a bush put the camera in your head) */
function br119Rock(x, y, z, r) { try { if (typeof SC82 === 'undefined' || !SC82.grid.size) return false; const gx = Math.floor(x) >> 3, gz = Math.floor(z) >> 3, k = PLANT106.rock;
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const g = SC82.grid.get((gx + a) * 4096 + (gz + b)); if (!g) continue;
    for (const it of g.items) { if (it.k !== 'rock' || it.ok === false) continue; const rad = k[0] * it.s + r, top = (it.y != null ? it.y : it.gy + 1) + k[1] * it.sy + r;
      if (y < top && y > it.gy - .5 && Math.hypot(x - it.x, z - it.z) < rad) return true; } } } catch (_) {} return false; }

/* frame cost (119.2, iPhone 13 and Chromebook check): cameraBlocked104 scanned all ~1100 tree trunks on every call (about 70 µs
   when nothing was hit), and the follow, fight and reel cameras call it many times a frame. Same test, trunks bucketed in 8 m cells. */
const CB119G = { arr: null, n: -1, t: 0, g: new Map() };
function cb119Trees() { const now = performance.now(); if (CB119G.arr === treeCanopies && CB119G.n === treeCanopies.length && now - CB119G.t < 2000) return CB119G.g;
  CB119G.arr = treeCanopies; CB119G.n = treeCanopies.length; CB119G.t = now; const g = CB119G.g; g.clear();
  for (const t of treeCanopies) { if (!t) continue; const k = (Math.floor(t.x) >> 3) * 4096 + (Math.floor(t.z) >> 3); let a = g.get(k); if (!a) g.set(k, a = []); a.push(t); } return g; }
{ const old = cameraBlocked104; cameraBlocked104 = function (x, y, z, r) {
  if (typeof treeCanopies === 'undefined' || !Array.isArray(treeCanopies)) return old.apply(this, arguments);
  r = r == null ? CAM104.radius : r;
  try {
    if (x < r || z < r || x > SX - r || z > SZ - r || y < r) return true;
    if (typeof coll === 'function' && coll(x, y - r, z, r, r * 2)) return true;
    if (typeof cameraBlocked63 === 'function' && cameraBlocked63(x, y, z)) return true;
    if (typeof crownBlocked78 === 'function' && crownBlocked78(x, y, z)) return true;
    if (typeof camSolid106 === 'function' && camSolid106(x, y, z, r)) return true;
    const g = cb119Trees(), gx = Math.floor(x) >> 3, gz = Math.floor(z) >> 3;
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const L = g.get((gx + a) * 4096 + (gz + b)); if (!L) continue;
      for (const t of L) { const h = Math.hypot(x - t.x, z - t.z); if (h >= .38 + r) continue; const top = t.y + ((typeof treeTall === 'function' ? treeTall(t) : t.h) || t.h || 4); if (y < top + .2 && y > t.y - .1) return true; } }
  } catch (_) {}
  return false; }; }
function br119Follow() {
  const now = performance.now() / 1000, dt = Math.min(.05, Math.max(.001, BR119.camT ? now - BR119.camT : .016)); BR119.camT = now;
  CAMERA63.active = true;
  /* look input: any change of yaw this frame that the camera did not make itself */
  if (BR119.lastYaw != null && Math.abs(br119Ang(P.yaw - BR119.lastYaw)) > 1e-4) BR119.idle = 0; else BR119.idle += dt;
  const sp = Math.hypot(P.vx || 0, P.vz || 0), ride = !!P.riding;
  /* recentre behind the way you travel, gently, once you leave the right stick alone (GTA and RDR2 do this) */
  if (S.autoCam119 !== false && BR119.idle > 1.1 && sp > 1.3 && !CB.lock && !CB.aim && BR119.bodyYaw != null) {
    const want = ride ? P.yaw : BR119.bodyYaw, d = br119Ang(want - P.yaw);
    if (Math.abs(d) < 1.25) { const k = 1 - Math.exp(-dt * Math.min(1.6, .25 + sp * .16)); P.yaw = br119Ang(P.yaw + d * k); P.pitch += (-.14 - P.pitch) * (1 - Math.exp(-dt * .9)); }
  }
  BR119.lastYaw = P.yaw;
  /* the pivot trails the body a little, so starts, stops and steps read; height follows more softly than position */
  const feet = camEy - (P.eye || 1.62), tx = P.x, ty = feet, tz = P.z;
  let pv = BR119.piv; if (!pv || Math.hypot(pv[0] - tx, pv[2] - tz) > 3 || Math.abs(pv[1] - ty) > 3 || S.reduce) pv = BR119.piv = [tx, ty, tz];
  else { const kh = 1 - Math.exp(-dt * 11), kv = 1 - Math.exp(-dt * 7); pv[0] += (tx - pv[0]) * kh; pv[1] += (ty - pv[1]) * kv; pv[2] += (tz - pv[2]) * kh; }
  const want = ride ? 4.5 : (P.sprint && sp > 5 ? 3.35 : CB.crouch ? 2.55 : 3.0), D = CAMERA63.want119 = (CAMERA63.want119 || want) + (want - (CAMERA63.want119 || want)) * (1 - Math.exp(-dt * 2.2));
  const H = (P.eye || 1.62) * (ride ? 1.25 : .93), side = ride ? .2 : .36;
  const d = lookDir(), rx = Math.cos(P.yaw), rz = -Math.sin(P.yaw);
  const head = [P.x, feet + (P.eye || 1.62), P.z];
  let piv = [pv[0], pv[1] + H, pv[2]];
  /* the shoulder offset itself must not poke through a wall beside you */
  /* frame cost (119.2): cameraBlocked104 is about 70 µs a call, and this ran it six times every frame; test the full offset once and search only when it is blocked */
  let off = side; if (cameraBlocked104(piv[0] + rx * side, piv[1], piv[2] + rz * side, .2)) { for (let t = .06; t <= side; t += .06) { const x = piv[0] + rx * t, z = piv[2] + rz * t; if (cameraBlocked104(x, piv[1], z, .2)) { off = Math.max(0, t - .12); break; } } }
  piv = [piv[0] + rx * off, piv[1], piv[2] + rz * off];
  /* a thin pole, post or sign between you and the camera (under 0.3 m through) no longer pulls the camera into the back of your head
     (playthrough 119.2: a signpost behind held it at 0.7 m); a wall still does */
  /* standing in a gap of a turf house's wall (a doorway, or the breach of a ruin like the Empty House) the drawn mound is all
     around you, so the mound test alone would hold the camera in your head (playthrough 119.2); there only real blocks count,
     and the mound's inside faces are not drawn, so you see yourself through it */
  const inMound = (() => { try { return dome106(head[0], head[1] - .1, head[2], 0) && !cameraBlocked63(head[0], head[1], head[2]); } catch (_) { return false; } })();
  const march = (p0, lift) => { let first = null; for (let t = .2; t <= D + 1e-6; t += .12) { const x = p0[0] - d[0] * t, y = p0[1] - d[1] * t + lift * t / D, z = p0[2] - d[2] * t;
      if (cameraBlocked63(x, y, z) || br119Rock(x, y, z, .16) || (!inMound && dome106(x, y, z, .16))) { if (first == null) first = t; if (t - first >= .3) return Math.max(.25, first - .3); } else first = null; }
    return first != null ? Math.max(.25, first - .3) : D; };
  let allowed = march(piv, 0), craneY = 0;
  /* boxed in behind: crane up over the shoulder before diving into the back of the head (what GTA does at a wall) */
  if (allowed < 1.2) { for (const up of [.55, 1.0]) { const a2 = march(piv, up); if (a2 > allowed + .4) { allowed = a2; craneY = up; break; } } }
  BR119.crane = (BR119.crane || 0) + (craneY - (BR119.crane || 0)) * Math.min(1, dt * 6);
  /* pulling in is instant, easing back out is not */
  const dd = CAMERA63.dist119 == null || allowed < CAMERA63.dist119 || S.reduce ? allowed : CAMERA63.dist119 + (allowed - CAMERA63.dist119) * (1 - Math.exp(-dt * 5));
  CAMERA63.dist119 = dd; CAMERA63.allowed = allowed; CAMERA63.dist = dd;
  let cx = piv[0] - d[0] * dd, cy = piv[1] - d[1] * dd + BR119.crane * dd / D, cz = piv[2] - d[2] * dd;
  /* leaving a fight: glide from where the fight camera was */
  if (BR119.exitT > 0 && BR119.lastCam) { const k = Math.min(1, BR119.exitT / .45), e = k * k * (3 - 2 * k); BR119.exitT = Math.max(0, BR119.exitT - dt); cx += (BR119.lastCam[0] - cx) * e; cy += (BR119.lastCam[1] - cy) * e; cz += (BR119.lastCam[2] - cz) * e; }
  if (cameraBlocked104(cx, cy, cz, .26)) { const p = cameraClearOrbit104(cx, cy, cz, head[0], head[1], head[2], .26); cx = p.x; cy = p.y; cz = p.z; }
  camEx = cx; camEy = cy; camEz = cz; CAM104.mode = 'follow'; CAM104.x = cx; CAM104.y = cy; CAM104.z = cz;
}
{ const old = cameraFrame63; cameraFrame63 = function () { try { if (br119CamOK()) { br119Follow(); return; } } catch (err) { try { logErr(err && err.message, 'br119cam'); } catch (_) {} } BR119.piv = null; return old.apply(this, arguments); }; }
/* the body faces where it moves: drawn with its own yaw, the camera keeps P.yaw */
{ const old = drawViewModel; drawViewModel = function () { if (!(br119CamOK() || BR119.fc && BR119.fc.on) || BR119.bodyYaw == null) return old.apply(this, arguments); const y = P.yaw; P.yaw = BR119.bodyYaw; /* [WALK v119] (claudeA) turns the body inside this call; hand it the same yaw so the two agree */ try { if (typeof WKC119 !== 'undefined') WKC119.yawB = BR119.bodyYaw; } catch (_) {} try { return old.apply(this, arguments); } finally { P.yaw = y; } }; }
{ const old = playerPose63; playerPose63 = function () { const o = old.apply(this, arguments); try { o.turn = BR119.turn * .55; br119PlayerPose(o); } catch (_) {} return o; }; }

/* ---------- 2. fight camera ---------- */
function br119FightFrame() {
  if(BR119.tk && !bmOn && !IN.on && !CINE69.scene && !CINE84.on && !inMenu && !thirdPerson63()){
    const t=BR119.tk, u=t.ph==='fall'?clamp(t.t/GROUND16.fall,0,1):t.ph==='rise'?1-clamp(t.t/GROUND16.rise,0,1):t.ph==='mount'?1:0;
    const k=u*u*(3-2*u),eye=pinLens16;
    eye.x=P.x;eye.y=P.y+(P.eye||1.5)-.53*k;eye.z=P.z;
    eye.yaw=P.yaw;eye.pitch=P.pitch+(-.84-P.pitch)*k;
    return eye;
  }
  let e = null; try { e = BR119.tk && BR119.tk.e ? BR119.tk.e : FIGHT106.on && FIGHT106.e ? FIGHT106.e : CB.lock && fightActive75(CB.lock) ? CB.lock : CB.engaged; } catch (_) {}
  const ok = !!(e && running && !bmOn && !IN.on && !CAS.on && !CINE84.on && !CINE69.scene && !inMenu && S.camera63 === 'third' && S.fightCam106 !== false && (BR119.tk || FIGHT106.on || realFight837()) && (BR119.tk || fightActive75(e)));
  if (!ok) { if (BR119.fc && BR119.fc.on) { BR119.exitT = .45; const f = BR119.fc; P.yaw = f.yaw; P.pitch = Math.max(-.5, Math.min(.2, f.pitch * .6)); BR119.lastYaw = P.yaw; BR119.idle = 0; } if (BR119.fc) { BR119.fc.on = false; BR119.fc.side = null; BR119.fc.ang = null; } return null; }
  const now = performance.now() / 1000, F = BR119.fc || (BR119.fc = { on: false, t: 0 }), first = !F.on, dt = Math.min(.05, first ? .016 : Math.max(.001, now - F.t)); F.t = now;
  const fy = camEy - (P.eye || 1.62), A = [P.x, fy + 1.15, P.z];
  /* everyone in the fight counts for the framing, the one you face most */
  let mx = e.x * 2, mz = e.z * 2, my = (e.y + 1.1) * 2, n = 2, spread = Math.hypot(e.x - P.x, e.z - P.z);
  for (const o of br119Foes(6.5)) { if (o === e) continue; mx += o.x; mz += o.z; my += o.y + 1.1; n++; spread = Math.max(spread, Math.hypot(o.x - P.x, o.z - P.z)); }
  mx /= n; mz /= n; my /= n;
  const dx = mx - P.x, dz = mz - P.z, sep = Math.max(.8, Math.hypot(dx, dz));
  const T=BR119.tk;
  const low=T ? T.ph==='fall'?Math.min(1,T.t/GROUND16.fall):T.ph==='mount'?1:T.ph==='rise'?Math.max(0,1-T.t/GROUND16.rise):0 : BR119.gnd?.6:0;
  const L = [P.x + dx * .42, (A[1] + my) / 2 - .05 - low*.64, P.z + dz * .42];
  /* behind you, a quarter turn off the line so you and them both read; the side flips only when the view is blocked */
  const axis = Math.atan2(dx, dz) + Math.PI;
  if (F.side == null) { const cur = Math.atan2(camEx - P.x, camEz - P.z); F.side = br119Ang(cur - axis) >= 0 ? 1 : -1; F.ang = first ? cur : axis + F.side * .5; }
  const dist = 2.45 + Math.min(4, spread) * .42, lift = .9 + Math.min(4, spread) * .22 + low*.86;
  const hB = [e.x, e.y + 1.45-low*1.05, e.z], hA = [P.x, fy + 1.5-low*.6, P.z];
  const good = c => !cameraBlocked104(c[0], c[1], c[2], .3) && los105(c, hB) && los105(c, hA) && !blocker106(c, hB, e, false);
  const at = (a, k, up) => [L[0] + Math.sin(a) * dist * k, L[1] + lift * (k * .85 + .15) + (up || 0), L[2] + Math.cos(a) * dist * k];
  let want = axis + F.side * .5, pick = null;
  /* frame cost (119.2): each candidate test runs two line-of-sight walks; the search ran every frame (2 to 3 ms on a desktop in a
     fight, several times that on a phone). It now runs about eight times a second; between runs the last pick follows the fighters. */
  const srch = first || !F.pk || now - (F.pkT || 0) > .12;
  if (srch) {
  for (const k of [1, .82, .66]) { for (const o of [0, .3, -.3, .6, -.6]) { for (const sd of [F.side, -F.side]) { const a = axis + sd * .5 + o * sd, c = at(a, k); if (good(c)) { pick = { a, k, sd }; break; } } if (pick) break; } if (pick) break; }
  /* crowded or walled in: closer and higher, then let a bystander stand in the shot rather than lose the fight camera */
  if (!pick) for (const k of [.55, .42]) { for (const sd of [F.side, -F.side]) { const a = axis + sd * .5, c = at(a, k, 1); if (good(c)) { pick = { a, k, sd, up: 1 }; break; } } if (pick) break; }
  if (!pick) { const loose = c => !cameraBlocked104(c[0], c[1], c[2], .3) && los105(c, hB) && los105(c, hA); for (const k of [1, .7, .5]) { for (const sd of [F.side, -F.side]) { const a = axis + sd * .5, c = at(a, k, k < 1 ? .8 : 0); if (loose(c)) { pick = { a, k, sd, up: k < 1 ? .8 : 0, loose: true }; break; } } if (pick) break; } }
    if (pick) { pick.o = pick.a - axis; F.pk = pick; F.pkT = now; } else F.pk = null;
  } else pick = Object.assign({}, F.pk, { a: axis + F.pk.o });
  if (!pick) { if (F.on) { BR119.exitT = .3; } F.on = false; F.side = null; return null; }
  F.side = pick.sd; want = pick.a;
  /* a lazy orbit: the camera never whips round when people circle */
  F.ang = F.ang == null ? want : br119Ang(F.ang + br119Ang(want - F.ang) * (1 - Math.exp(-dt * (first ? 30 : 2.4))));
  const ok2 = pick.loose ? (c => !cameraBlocked104(c[0], c[1], c[2], .3) && los105(c, hB)) : good;
  const c = at(F.ang, pick.k, pick.up); if (srch && !ok2(c)) { F.ang = want; }
  const C = at(F.ang, pick.k, pick.up);
  if (first || S.reduce) { F.x = first && BR119.lastCam ? BR119.lastCam[0] : C[0]; F.y = first && BR119.lastCam ? BR119.lastCam[1] : C[1]; F.z = first && BR119.lastCam ? BR119.lastCam[2] : C[2]; F.l = first ? [camEx - Math.sin(P.yaw) * 4, camEy + Math.sin(P.pitch) * 4, camEz - Math.cos(P.yaw) * 4] : L.slice(); if (S.reduce) { F.x = C[0]; F.y = C[1]; F.z = C[2]; F.l = L.slice(); } }
  const kp = 1 - Math.exp(-dt * 5.5), kl = 1 - Math.exp(-dt * 8);
  const nx = F.x + (C[0] - F.x) * kp, ny = F.y + (C[1] - F.y) * kp, nz = F.z + (C[2] - F.z) * kp;
  if (!srch || ok2([nx, ny, nz]) || !ok2([F.x, F.y, F.z])) { F.x = nx; F.y = ny; F.z = nz; } else { F.x = C[0]; F.y = C[1]; F.z = C[2]; }
  for (let i = 0; i < 3; i++) F.l[i] += (L[i] - F.l[i]) * kl;
  F.on = true; CAMERA63.active = true; CAMERA63.dist = Math.max(1, Math.hypot(F.x - P.x, F.z - P.z));
  const vx = F.l[0] - F.x, vy = F.l[1] - F.y, vz = F.l[2] - F.z;
  /* impacts: the game's own camera kicks plus a decaying shake */
  BR119.shake = Math.max(0, BR119.shake - dt * 1.8); const s = BR119.shake * (S.reduce ? .35 : 1), tt = now * 37;
  const yaw = Math.atan2(-vx, -vz) + (VB.ky || 0) * .6 + Math.sin(tt) * .02 * s, pitch = Math.atan2(vy, Math.hypot(vx, vz)) + (VB.kp || 0) * .6 + Math.cos(tt * 1.3) * .016 * s;
  F.yaw = yaw; F.pitch = pitch;
  /* the old fight camera's state stays meaningful for code that reads it */
  FIGHT_CAM106.on = true; FIGHT_CAM106.x = F.x; FIGHT_CAM106.y = F.y; FIGHT_CAM106.z = F.z; FIGHT_CAM106.l = F.l;
  return { x: F.x + Math.sin(tt * .7) * .03 * s, y: F.y + Math.sin(tt * 1.1) * .025 * s, z: F.z, yaw, pitch, kind: 'fight119' };
}
{ const old = fightFrame106; fightFrame106 = function () { try { if (S.followCam119 !== false) { const r = br119FightFrame(); if (r || !(BR119.fc && BR119.fc.on)) { if (!r) { FIGHT_CAM106.on = false; } return r; } } } catch (err) { try { logErr(err && err.message, 'br119fight'); } catch (_) {} } return old.apply(this, arguments); }; }
/* the body is drawn whenever the fight camera films it, even for a first-person player (only reachable with the third person setting) */

/* ---------- 3. fight display ---------- */
(function () {
  const st = document.createElement('style'); st.id = 'br119css';
  const keep = ['gl', 'look', 'fade', 'hhFade', 'hhVig', 'hhHurt', 'vign', 'fade105', 'grade117', 'grade117v', 'focFx', 'screen', 'cas', 'cine84', 'gate72', 'dlg', 'pie', 'padGuide', 'stw', 'mg', 'capture64', 'captureBlack64', 'cbWheel', 'padWheel', 'br119Bars', 'br119Dot', 'br119Tip', 'br119Low', 'dot119', 'hud119', 'mm111', 'lawHud', 'lawMarks', 'bubbles', 'caption', 'cm117', 'cm117b', 'cm117bars', 'cm117grain'];
  st.textContent = 'body.br119>*:not(' + keep.map(k => '#' + k).join('):not(') + '):not(script):not(style){visibility:hidden!important}'
    + 'body.br119 #hud #flash,body.br119 #hud #under{visibility:visible!important}'
    + '#br119Bars{position:fixed;left:max(14px,calc(env(safe-area-inset-left) + 10px));top:max(10px,env(safe-area-inset-top));z-index:31;pointer-events:none;opacity:0;transition:opacity .35s;display:flex;flex-direction:column;gap:5px}'
    + 'body.br119 #br119Bars{opacity:1}'
    + '#br119Bars .r{display:flex;align-items:center;gap:6px}#br119Bars i{width:19px;height:19px;display:block;filter:drop-shadow(0 1px 1.5px #000c)}#br119Bars svg{width:19px;height:19px;display:block}'
    + '#br119Bars b{position:relative;display:block;width:clamp(104px,15vw,168px);height:6px;border-radius:3px;overflow:hidden;box-shadow:0 0 0 1px #0007,0 1px 3px #000a}'
    + '#br119Bars u{position:absolute;left:0;top:0;bottom:0;text-decoration:none;border-radius:3px;transition:width .12s linear}'
    + '#br119Bars .h b{background:#3a1c1ccc}#br119Bars .h .f{background:linear-gradient(180deg,#d98b8d,#b65b62)}#br119Bars .h .g{background:#efd9c2;opacity:.85}'
    + '#br119Bars .s b{background:#1d3532cc}#br119Bars .s .f{background:linear-gradient(180deg,#9fd0bf,#6aa894)}'
    + '#br119Bars .s.out .f{animation:br119Out .5s steps(2) infinite}@keyframes br119Out{50%{opacity:.35}}'
    + '#br119Bars .h.low .f{animation:br119Pulse 1s ease-in-out infinite}@keyframes br119Pulse{50%{filter:brightness(1.45)}}'
    + '#br119Dot{position:fixed;left:0;top:0;width:7px;height:7px;margin:-4px 0 0 -4px;border-radius:50%;background:#f4ecdc;box-shadow:0 0 0 1.5px #1a120cdd,0 0 6px #000a;z-index:31;pointer-events:none;opacity:0;transition:opacity .2s}'
    + 'body.br119 #br119Dot.on{opacity:.95}'
    + '#br119Tip{position:fixed;left:50%;bottom:16%;transform:translateX(-50%);z-index:31;pointer-events:none;font:600 15px/1.2 "Iowan Old Style",Palatino,Georgia,serif;color:#f4ead6;text-shadow:0 1px 3px #000,0 0 10px #000c;opacity:0;transition:opacity .2s;white-space:nowrap}'
    + '#br119Tip.on{opacity:1}#br119Tip kbd{font:700 13px/1 system-ui,sans-serif;display:inline-block;min-width:20px;padding:3px 5px;margin:0 3px;border-radius:50%;background:#f4ead6;color:#1b1410;text-align:center}'
    + '#br119Low{position:fixed;inset:0;z-index:7;pointer-events:none;opacity:0;background:radial-gradient(ellipse 75% 70% at 50% 50%,#0000 38%,#3a0406aa 82%,#1a0102ee 100%),linear-gradient(#5a0a0c22,#5a0a0c22);transition:opacity .6s}'
    + '#br119Low.beat{animation:br119Beat 1.05s ease-in-out infinite}@keyframes br119Beat{0%,100%{filter:none}12%{filter:brightness(1.35)}24%{filter:none}36%{filter:brightness(1.2)}}';
  document.head.appendChild(st);
  const bars = document.createElement('div'); bars.id = 'br119Bars'; bars.setAttribute('aria-hidden', 'true');
  const ring = '<circle cx="10" cy="10" r="8.6" fill="#140e0acc" stroke="#f1e6d033" stroke-width="1.3"/><circle class="c" cx="10" cy="10" r="8.6" fill="none" stroke-width="1.5" stroke-linecap="round" transform="rotate(-90 10 10)" stroke-dasharray="54 54"/>';
  bars.innerHTML = '<div class="r h"><i><svg viewBox="0 0 20 20">' + ring.replace('class="c"', 'class="c" stroke="#e7a0a0"') + '<path d="M10 14.6 5.9 10.7a2.45 2.45 0 0 1 4.1-2.6 2.45 2.45 0 0 1 4.1 2.6z" fill="#f2e4cf"/></svg></i><b><u class="g"></u><u class="f"></u></b></div>'
    + '<div class="r s"><i><svg viewBox="0 0 20 20">' + ring.replace('class="c"', 'class="c" stroke="#a9dccb"') + '<path d="M10.9 4.6 6.6 10.8h2.9l-.7 4.6 4.6-6.4h-3z" fill="#f2e4cf"/></svg></i><b><u class="f"></u></b></div>';
  const dot = document.createElement('div'); dot.id = 'br119Dot';
  const tip = document.createElement('div'); tip.id = 'br119Tip';
  const low = document.createElement('div'); low.id = 'br119Low';
  document.body.append(bars, dot, tip, low);
  BR119.els = { bars, dot, tip, low, hf: bars.querySelector('.h .f'), hg: bars.querySelector('.h .g'), sf: bars.querySelector('.s .f'), h: bars.querySelector('.h'), s: bars.querySelector('.s'), hc: bars.querySelector('.h .c'), sc: bars.querySelector('.s .c'), last: {} };
})();
function br119Hold() { try { if (!running || inMenu || paused || bmOn || IN.on || CAS.on) return true; if (typeof padRoot === 'function' && padRoot()) return true; if (CINE69.scene || CINE84.on) return true; if (typeof MAP113 !== 'undefined' && MAP113.open) return true; if (FIGHT106.on && !FIGHT106.learned) return true; if (CB.wheel) return true; } catch (_) {} return false; }
function br119Set(el, k, v) { const L = BR119.els.last; if (L[k] === v) return; L[k] = v; el.style.width = v; }
function br119Display(dt) {
  const E = BR119.els; if (!E) return;
  const want = (br119Fighting() || BR119.hold > 0) && S.fightHud119 !== 'full' && !br119Hold();
  if (want !== BR119.disp) { BR119.disp = want; document.body.classList.toggle('br119', want); }
  /* the low-health screen works everywhere, fight or not */
  const hp = Math.max(0, P.hp || 0), lowA = running && !inMenu ? Math.max(0, Math.min(1, (42 - hp) / 34)) : 0;
  const lo = lowA.toFixed(2); if (E.last.low !== lo) { E.last.low = lo; E.low.style.opacity = lo; E.low.classList.toggle('beat', lowA > .55 && !S.reduce); }
  if (!want) { E.dot.classList.remove('on'); E.tip.classList.remove('on'); return; }
  /* health with a trail that drains after a blow, stamina, and their cores as the rings */
  if (hp < BR119.ghost) { BR119.ghostT += dt; if (BR119.ghostT > .55) BR119.ghost = Math.max(hp, BR119.ghost - 38 * dt); } else { BR119.ghost = hp; BR119.ghostT = 0; }
  br119Set(E.hf, 'hf', hp.toFixed(0) + '%'); br119Set(E.hg, 'hg', BR119.ghost.toFixed(0) + '%'); br119Set(E.sf, 'sf', Math.max(0, P.stam || 0).toFixed(0) + '%');
  let ch = 100, cs = 100; try { ch = CORE.h; cs = CORE.s; } catch (_) {}
  const hc = (54 * Math.max(0, Math.min(100, ch)) / 100).toFixed(1), sc = (54 * Math.max(0, Math.min(100, cs)) / 100).toFixed(1);
  if (E.last.hc !== hc) { E.last.hc = hc; E.hc.setAttribute('stroke-dasharray', hc + ' 54'); } if (E.last.sc !== sc) { E.last.sc = sc; E.sc.setAttribute('stroke-dasharray', sc + ' 54'); }
  E.h.classList.toggle('low', hp < 25); E.s.classList.toggle('out', (P.stam || 0) < 6 && !isCreative());
  /* the lock dot */
  let L = null; try { L = CB.lock && fightActive75(CB.lock) && !(CB.lock.knT > 0) && !BR119.tk ? CB.lock : null; } catch (_) {}
  let shown = false;
  if (L) { const x = L.x, y = L.y + (L.type === 'husk' ? 1.3 : 1.28), z = L.z, m = mVP, cw = m[3] * x + m[7] * y + m[11] * z + m[15];
    if (cw > .1) { const sx = (m[0] * x + m[4] * y + m[8] * z + m[12]) / cw, sy = (m[1] * x + m[5] * y + m[9] * z + m[13]) / cw;
      if (Math.abs(sx) < 1.05 && Math.abs(sy) < 1.05) { const px = (sx + 1) / 2 * innerWidth, py = (1 - sy) / 2 * innerHeight; const D = BR119.dot;
        if (Math.hypot(px - D.x, py - D.y) > .5) { D.x = px; D.y = py; E.dot.style.transform = 'translate(' + px.toFixed(1) + 'px,' + py.toFixed(1) + 'px)'; } shown = true; } } }
  E.dot.classList.toggle('on', shown);
  /* one line when you must act: held by someone, or pinning someone on the ground */
  let tip = ''; try { if (CB.grap && CB.grap.type === 'held') tip = 'Tap <kbd>' + (PAD.on ? bn(1) : 'B') + '</kbd> fast to break free'; else if (BR119.tk && BR119.tk.ph === 'mount' && !BR119.tk.wantUp) tip = PAD.on ? 'RT · Punch &nbsp; X · Rise and kick &nbsp; B · Back off' : 'Click · Punch &nbsp; Space · Back off'; } catch (_) {}
  if (E.last.tip !== tip) { E.last.tip = tip; if (tip) E.tip.innerHTML = tip; E.tip.classList.toggle('on', !!tip); }
}

/* ---------- 4. the tackle and 5. blows on the ground ---------- */
// Shared with the ravine fight. Times in seconds, hit points on the animation clock.
const GROUND16 = { fall:.56, rise:.72, punch:.55, kick:.69, chain:.38, quickKick:.49, pin:1.65, drain:22, tackle:32, hand:10, foot:14 };
// One bit per new press, oldest first. Even a full stamina bar pays for at
// most ten punches. A held button never enters twice. Drop on disengagement.
class StrikeTaps16 {
  constructor(){this.clear()}
  clear(){this.bits=this.n=this.cost=0}
  add(foot,energy){
    const cost=foot?GROUND16.foot:GROUND16.hand;
    if(this.n>=10||energy<this.cost+cost)return;
    if(foot)this.bits|=1<<this.n;
    this.n++;this.cost+=cost;
  }
  take(){
    if(!this.n)return 0;
    const foot=this.bits&1;
    this.bits>>>=1;this.n--;this.cost-=foot?GROUND16.foot:GROUND16.hand;
    return foot?2:7;
  }
}
function br119PinCost(e) { return e.type==='husk' ? GROUND16.tackle : 16; }
function br119Contact(e,r) {
  return !!e && !e.hidden && !e.dead && e._dyT===undefined && Math.abs(e.y-P.y)<.85 &&
    Math.hypot(e.x-P.x,e.z-P.z)<=r && cbClear111(e);
}
function br119TackleTarget() {
  if (BR119.gnd || CB.swing || CB.dodge || cbWeapon() || CB.grap || CB.td || P.riding || P.inWater || !P.onGround) return null;
  const sp = Math.hypot(P.vx || 0, P.vz || 0); if (sp < 4.7 && !(P.sprint && sp > 3.4)) return null;
  if (!isCreative() && (P.stam || 0) < 14) return null;
  let best = null, bs = 1e9;
  for (const e of ents) { if (!e || e.dead || e.hidden || e._dyT !== undefined || !(e.type === 'villager' || e.type === 'wanderer' || e.type === 'husk')) continue;
    if (e.type==='husk' ? (e.carry || e.snatch || e.watch || e.creep || !cbHostile(e)) : !br119Adult(e)) continue;
    if (br119Downed(e) || !isCreative() && P.stam<br119PinCost(e) || e.ko72 || e.carried63 || e.hold63 || e.v && e.v.sleeping) continue; if (e.brawl && e.brawl.ko > 0) continue;
    const d = Math.hypot(e.x - P.x, e.z - P.z); if (d > 3.4 || d < .3) continue; const f = (-Math.sin(BR119.bodyYaw ?? P.yaw) * (e.x - P.x) - Math.cos(BR119.bodyYaw ?? P.yaw) * (e.z - P.z)) / d; if (f < .62) continue;
    if (Math.abs(e.y-P.y)>.8 || !cbClear111(e)) continue; const s = d * (1.7 - f); if (s < bs) { bs = s; best = e; } }
  return best;
}
function br119TryTackle(kick) {
  if (BR119.tk) return false; const e = br119TackleTarget(); if (!e) return false;
  const d = Math.hypot(e.x - P.x, e.z - P.z) || 1;
  BR119.tk = { e, taps:new StrikeTaps16(), sweep:!!kick, ph: 'lunge', t: 0, ux: (e.x - P.x) / d, uz: (e.z - P.z) / d, hits: 0, pk: -1, side: 1, cool: 0 };
  if (!isCreative()) P.stam = Math.max(0, P.stam - br119PinCost(e));
  try { CBS.swish(true); CBS.grunt(); } catch (_) {}
  CB.recent = 4; CB.lock = CB.lock || e;
  try { fireCombatStartIfNew(P, e, false); } catch (_) {}
  return true;
}
function br119Evades(e) { try { const T = COMBAT_TUNING.tiers[cbTier104(e)]; if (!T.dodge || !e.brawl || e.brawl.st === 'wind' || e.brawl.st === 'stagger' || e.stunT > 0) return false; const B = e._hh31Brawl; if (B && B.stam < COMBAT_TUNING.evadeCost) return false; return Math.random() < (cbTier104(e) >= 4 ? .4 : .25); } catch (_) { return false; } }
function br119Impact(T) {
  const e = T.e;
  if (br119Evades(e)) { const s = Math.random() < .5 ? -1 : 1; e.vx = (e.vx || 0) - T.uz * s * 4.2; e.vz = (e.vz || 0) + T.ux * s * 4.2; try { if (e._hh31Brawl) { e._hh31Brawl.stam -= COMBAT_TUNING.evadeCost; e._hh31Brawl.phase = 'evade'; e._hh31Brawl.t = .3; e._hh31Brawl.side = s; } combatEv106('dodge', e, P, { side: s }); } catch (_) {}
    T.ph = 'stumble'; T.t = 0; BR119.shake = Math.max(BR119.shake, .25); try { SFX.whoosh(false, false); } catch (_) {} return; }
  /* a fist fight starts (or the existing one goes on) the same way a punch starts it: the law and their friends see a brawl */
  if (e.type === 'villager') { if (!e.brawl) cbBrawl(e, 'player'); if (!e.brawl) { BR119.tk = null; return; } if (!e.brawl.hit) { e.brawl.hit = 1; try { punch(e); } catch (_) {} }
    const dmg = 22 + (skill('strength') || 0) * 2; e.brawl.hp -= dmg; e.brawl.st = 'stagger'; e.brawl.t = 2.8; e.brawl.wind = 0; e.hitKind = 'heavy';
    try { fireCombatHit102(P, e, { zone: 'body', damage: dmg, weapon: 'fists', item: 'tackle', heavy: true, blocked: false, parried: false, lethal: false, move: 'tackle' }); } catch (_) {}
  } else { e.hp = (e.hp ?? e.def?.hp ?? 20) - 3; if(e.hp<=0){killEnt(e);T.ph="rise";T.t=0;return} e.hostile = true; e.angry = 30; }
  const down = e.type==='husk' ? 1.55 : 3.2;
  e.knT = Math.max(e.knT || 0, down); e.knD = Math.max(e.knD || 0, down); e.stunT = Math.max(e.stunT || 0, down); e.wind = 0; const drive=T.sweep?1.55:3.2, turn=T.sweep?1.4:0;
  e.vx=(e.vx||0)+T.ux*drive-T.uz*turn;e.vz=(e.vz||0)+T.uz*drive+T.ux*turn;
  try { cbReact(e, [T.ux, T.uz], 1.4, T.sweep?'gut':'chest', {}); } catch (_) {}
  VB.hs = Math.max(VB.hs || 0, .085); BR119.shake = Math.max(BR119.shake, .9); try { cbKick(.02, .05); } catch (_) {}
  try { CBS.blunt(); CBS.grunt(); } catch (_) {} try { if (PAD.on) rumble(.85, .6, 240); buzz(30); } catch (_) {}
  addXP('martial', 2); addXP('strength', 1); T.ph = 'fall'; T.t = 0;
  if (e.brawl && e.brawl.hp <= 0) { try { cbKO(e); } catch (_) {} }
}
function br119Beat(e, dmg) {
  /* hitting someone already down: it hurts them and keeps them down; kept up, it kills them. A pause lets the count fall again */
  const now = br119Now(), b = e._beat119 || (e._beat119 = { v: 0, t: now, said: 0 }); b.v = Math.max(0, b.v - (now - b.t) * 5) + dmg; b.t = now;
  const lim = combatDiff104() === 'hard' ? 62 : combatDiff104() === 'gentle' ? 86 : 72;
  if (e.brawl && e.brawl.ko > 0) e.brawl.ko = Math.min(e.brawl.ko + 5, 45); if (e.ko72) e.ko72.until = Math.max(e.ko72.until || 0, now71() + 30); e.knT = Math.max(e.knT || 0, .5);
  if (b.v > lim * .6 && !b.said && e.type === 'villager') { b.said = 1; try { npcSay(e, pick(['Stop... please...', 'Enough... I am done...', 'Mercy... God, mercy...', 'No more...']), 2400); } catch (_) {} }
  if (b.v >= lim) { e._beat119 = null; e.hitKind = 'heavy';
    if (e.type === 'villager') { e.hp = 0; try { if (e.brawl) e.brawl = null; murder(e); } catch (_) {} } else { e.hp = 0; try { killEnt(e); } catch (_) {} }
    /* they were already lying there: no standing up to fall again */
    if (e._dyT !== undefined) e._dyT = Math.min(e._dyT, .05);
    try { fireCombatEvent('kill', hookCombatPayload102('kill', P, e, { lethal: true, beaten: true })); } catch (_) {}
  }
}
function br119Downed(e) { return !!(e && !e.dead && e._dyT === undefined && !e.hidden && (e.brawl && e.brawl.ko > 0 || e.ko72 || e.knT > .3 || e.down72)); }
function br119GroundTarget() { let best = null, bs = 1e9; for (const e of ents) { if (!br119Downed(e) || FIGHT106.on && FIGHT106.e === e || !(e.type === 'villager' || e.type === 'wanderer' || e.type === 'husk') || !br119Adult(e) && e.type === 'villager' || e.carried63 || e.hold63) continue;
  const d = Math.hypot(e.x - P.x, e.z - P.z); if (d > 1.9 || !br119Contact(e,1.9)) continue; const f = (-Math.sin(P.yaw) * (e.x - P.x) - Math.cos(P.yaw) * (e.z - P.z)) / (d || 1); if (f < .3 && d > .9) continue; if (d < bs) { bs = d; best = e; } } return best; }
function br119Press(T,kick){
  if(!T||T.wantUp&&!T.kick)return;
  T.taps.add(kick,isCreative()?Infinity:P.stam);
}
function br119TryGround(kick,quick=false,taps=null) {
  if (BR119.gnd || BR119.tk || cbWeapon() || CB.swing || CB.dodge) return false;
  /* a standing fighter in reach takes the blow first */
  try { const t = cbTarget(1.9); if (t && !br119Downed(t) && fightActive75(t)) return false; } catch (_) {}
  const e = br119GroundTarget(); if (!e) return false;
  const cost=kick ? GROUND16.foot : GROUND16.hand;
  if(!isCreative() && P.stam<cost)return false;
  BR119.gnd = { e, taps:taps||new StrikeTaps16(), quick, t:0, kick:!!kick, hit:false,
    dur:kick ? (quick?GROUND16.quickKick:GROUND16.kick) : (quick?GROUND16.chain:GROUND16.punch) };
  if (!isCreative()) P.stam -= cost;
  try { CBS.swish(false); } catch (_) {} CB.recent = 3; return true;
}
function br119GroundTick(dt) {
  const G = BR119.gnd; if (!G) return; G.t += dt*(G.taps.n?1.24:1); const e = G.e;
  if (!e || e.dead && e._dyT === undefined) { BR119.gnd = null; return; }
  const d = Math.hypot(e.x - P.x, e.z - P.z); if (d > 1.05 && G.t < .25) { const u = Math.min(1, (d - 1) / d) * dt * 3.2; try { moveBody(P, (e.x - P.x) * u, 0, (e.z - P.z) * u, P.hw, P.h); } catch (_) {} }
  if (!G.hit && G.t >= G.dur * (G.kick?.55:.58)) { G.hit = true;
    if(!br119Contact(e,1.65)||!br119Downed(e))return; const dmg = (G.kick ? 15 : 12) + (skill('strength') || 0) * 1.2;
    try { cbReact(e, [e.x - P.x, e.z - P.z], .9, G.kick ? 'gut' : 'head', {}); } catch (_) {} e.hurt = .3;
    try { G.kick ? CBS.blunt() : CBS.punch(); if (PAD.on) rumble(.5, .35, 110); } catch (_) {} VB.hs = Math.max(VB.hs || 0, .04); BR119.shake = Math.max(BR119.shake, .35);
    try { burstCol(e.x, e.y + .3, e.z, [.6, .1, .08], 2, 1.4); } catch (_) {}
    br119Beat(e, dmg); addXP('martial', 1); }
  if (G.t >= G.dur || G.hit && G.taps.n && G.t>=G.dur*.76) {
    BR119.gnd=null;
    if(G.taps.n && br119Contact(e,1.65) && br119GroundTarget()===e)br119TryGround(G.taps.take()===2,true,G.taps);
  }
}
function br119MountPunch() { const T = BR119.tk; if (!T || T.ph !== 'mount' || T.t < .28 || T.pk >= 0 || T.wantUp || !br119Contact(T.e,1.45)) return;
  if(!isCreative()){if(P.stam<GROUND16.hand)return;P.stam-=GROUND16.hand}
  T.period=T.hits?GROUND16.chain:GROUND16.punch;T.pk = 0; T.side = -T.side; T.landed = false; try { CBS.swish(false); } catch (_) {} }
function br119TackleTick(dt) {
  const T = BR119.tk; if (!T) return; T.t += dt; const e = T.e;
  if (T.ph!=='rise' && (!e || e.hidden || e.dead || e._dyT!==undefined || T.ph==='mount'&&!br119Contact(e,1.6))) { if (T.ph === 'mount' || T.ph === 'fall') { T.ph = 'rise'; T.t = 0; T.e = e && !e.hidden ? e : null; } else { BR119.tk = null; return; } }
  const mv = (dx, dz) => { try { moveBody(P, dx, 0, dz, P.hw, P.h); } catch (_) { P.x += dx; P.z += dz; } };
  if (T.ph === 'lunge') {
    const dx = e.x - P.x, dz = e.z - P.z, d = Math.hypot(dx, dz) || .01; T.ux += (dx / d - T.ux) * Math.min(1, dt * 5); T.uz += (dz / d - T.uz) * Math.min(1, dt * 5); const l = Math.hypot(T.ux, T.uz) || 1; T.ux /= l; T.uz /= l;
    const sp = 7.6 * Math.min(1, .55 + T.t / .12); mv(T.ux * sp * dt, T.uz * sp * dt);
    if (d < 1.0 && br119Contact(e,1.08)) br119Impact(T); else if (T.t > .48) { T.ph = 'stumble'; T.t = 0; }
  } else if (T.ph === 'fall') {
    const u = Math.min(1, T.t / GROUND16.fall), d = Math.hypot(e.x - P.x, e.z - P.z); if (d > .62) mv(T.ux * (1 - u) * 4.2 * dt, T.uz * (1 - u) * 4.2 * dt);
    e.knT = Math.max(e.knT || 0, 1); e.stunT = Math.max(e.stunT || 0, 1);
    if (T.t >= GROUND16.fall) { T.ph = 'mount'; T.t = 0; CBS.blunt(); HH.closeCombat.pulse(.68,.2,112); }
  } else if (T.ph === 'mount') {
    /* stay over them; they stay down while you are on top */
    if (e) { const ox = e.x - T.ux * .28, oz = e.z - T.uz * .28, k = Math.min(1, dt * 6); mv((ox - P.x) * k, (oz - P.z) * k); if (!e.dead) { e.knT = Math.max(e.knT || 0, .9); e.stunT = Math.max(e.stunT || 0, .9); e.wind = 0; if (e.brawl && e.brawl.st !== 'ko') { e.brawl.st = 'stagger'; e.brawl.t = Math.max(e.brawl.t || 0, .9); } } }
    if(e.type==='husk' && !isCreative())P.stam=Math.max(0,P.stam-GROUND16.drain*dt);
    if (T.pk >= 0) { T.pk += dt*(T.taps.n?1.28:1)/T.period; if (!T.landed && T.pk >= .58 && e && !e.dead) { T.landed = true; T.hits++;
        const dmg = 11 + (skill('strength') || 0) * 1.3; try { cbReact(e, [T.ux, T.uz], 1.0, 'head', { chin: true }); CBS.punch(); if (PAD.on) rumble(.55, .4, 120); buzz(14); } catch (_) {}
        VB.hs = Math.max(VB.hs || 0, .045); BR119.shake = Math.max(BR119.shake, .45); e.hurt = .3; try { burstCol(e.x, e.y + .35, e.z, [.65, .1, .08], 2, 1.4); } catch (_) {}
        if (e.brawl && !(e.brawl.ko > 0)) { e.brawl.hp -= dmg; try { fireCombatHit102(P, e, { zone: 'head', damage: dmg, weapon: 'fists', item: 'fist', heavy: false, blocked: false, parried: false, lethal: false, move: 'ground' }); } catch (_) {} if (e.brawl.hp <= 0) { try { cbKO(e); } catch (_) {} } }
        else if (br119Downed(e) || e.brawl) br119Beat(e, dmg); else { e.hp = (e.hp ?? e.def.hp ?? 20) - 1.6; if (e.hp <= 0) { try { killEnt(e); } catch (_) {} } }
        addXP('martial', 1); }
      if (T.pk >= 1 || T.landed && T.taps.n && T.pk>=.76) T.pk = -1; }
    if(!T.wantUp && T.pk<0 && T.taps.n && T.t>=.28){
      if(T.taps.take()===2)T.wantUp=T.kick=true;
      else br119MountPunch();
    }
    /* the stick gets you up, but only a fresh push: you were holding it forward when you dived */
    if (BR119.stickMag < .3) T.free = true;
    const out = (e.type==='husk' ? T.t>=GROUND16.pin || !isCreative()&&P.stam<=0 : T.t>3.4) || T.free && BR119.stickMag > .7 && T.t > .45 || T.wantUp;
    if (out) { T.ph = 'rise'; T.t = 0;
      if(T.kick){ e.knT=Math.max(e.knT||0,1.65);e.stunT=Math.max(e.stunT||0,1.65) }
    }
  } else if (T.ph === 'rise') { if (T.t >= GROUND16.rise) { BR119.tk = null;
    if(T.kick && br119Contact(e,1.5) && br119GroundTarget()===e)br119TryGround(true,false,T.taps);
    if (e && e.brawl && !(e.brawl.ko > 0)) { e.knT = Math.max(e.knT || 0, .9); } } }
  else if (T.ph === 'stumble') { const u = Math.min(1, T.t / .7); mv(T.ux * (1 - u) * 3.4 * dt, T.uz * (1 - u) * 3.4 * dt); if (T.t >= .7) BR119.tk = null; }
}
/* the press itself: X (punch) or A (kick) goes to the tackle, the pin or the ground before harvesting, a peaceful-person prompt or a miss */
HH.on('padTick:gate', function () { try { if (!PAD.on || !running || inMenu || bmOn || IN.on || typeof padMode !== 'function' || padMode() !== 'walk') return true;
  const gp = typeof padGet === 'function' ? padGet() : null; if (!gp || !PAD.prev) return true; /* logical buttons (055zzz1 body controls): 2 strike (RT), 0 kick (X), 5 strong */
  const down = i => !!(gp.buttons[i] && (gp.buttons[i].pressed || gp.buttons[i].value > .5)), edge = i => down(i) && !PAD.prev[i];
  const take = i => { PAD.prev = PAD.prev.slice(); PAD.prev[i] = true; };
  const pinned=BR119.tk||BR119.gnd;
  if(pinned){
    if(down(1)){pinned.taps.clear();pinned.wantUp=true;pinned.kick=BR119.tk?false:pinned.kick}
    if(edge(2)){br119Press(pinned,false);take(2)}
    if(edge(0)){br119Press(pinned,true);take(0)}
    return true;
  }
  if (down(5)) return true; /* RB held: a strong blow is the game's own */
  if ((edge(2)||edge(0)) && br119TryTackle(edge(0))) { take(edge(2)?2:0); return true; }
  if ((edge(2) || edge(0)) && br119TryGround(edge(0))) { take(edge(2) ? 2 : 0); return true; }
} catch (_) {} return true; }, { id: 'padTick:gate@brawl119', owner: 'lead', order: -118 });
/* input: while you tackle or pin someone the stick is yours to read, not to walk with */
HH.on('padTick:after', function () { try { const T = BR119.tk; if (!T) { BR119.stickMag = 0; return; } BR119.stickMag = Math.hypot(inp.mx || 0, inp.mz || 0); inp.mx = inp.mz = 0; P.sprint = false;
  const gp = PAD.on && navigator.getGamepads ? navigator.getGamepads()[PAD.idx] : null; if (gp && T.ph === 'mount') { const b = !!(gp.buttons[1] && gp.buttons[1].pressed); if (b && !T.b1) { T.wantUp = true; T.kick=false; T.taps.clear(); } T.b1 = b; } } catch (_) {} }, { id: 'padTick@brawl119', owner: 'lead', order: 119 });
addEventListener('keydown', ev => { try { if (BR119.tk && BR119.tk.ph === 'mount' && (ev.code === 'Escape' || ev.code === 'KeyQ' || ev.code === 'Space')) BR119.tk.wantUp = true; } catch (_) {} });
{ const old = body106Recovering; body106Recovering = function (e) { if (e === P && BR119.tk) return true; return old.apply(this, arguments); }; }
{ const old = melee111; melee111 = function (kick, strong, fight) {
  try { if (BR119.tk||BR119.gnd) {br119Press(BR119.tk||BR119.gnd,kick);return true;} if (!strong && br119TryTackle(kick)) return true; if (!strong && br119TryGround(kick)) return true; } catch (err) { try { logErr(err && err.message, 'br119melee'); } catch (_) {} }
  return old.apply(this, arguments); }; }

/* ---------- 6. natural fighters ---------- */
/* the player steps into a punch: a fist that would fall short closes the gap, like GTA's and RDR2's melee pull */
function br119StepIn(dt) {
  const s = CB.swing; if (!s || s.kick && s.heavy) { BR119.step = null; return; }
  if (BR119.step && BR119.step.s === s) { const st = BR119.step; if (s.t < s.wind + .05 && st.left > 0) { const m = Math.min(st.left, st.v * dt); st.left -= m; try { moveBody(P, st.ux * m, 0, st.uz * m, P.hw, P.h); } catch (_) {} } return; }
  const e = s.tgt111 || (CB.lock && fightActive75(CB.lock) ? CB.lock : null); BR119.step = { s, left: 0, v: 0, ux: 0, uz: 0 }; if (!e) return;
  const dx = e.x - P.x, dz = e.z - P.z, d = Math.hypot(dx, dz); const reach = (s.reach || 1.6) - .3; if (d <= reach || d > reach + 1.3) return;
  BR119.step = { s, left: Math.min(1.1, d - reach), v: Math.min(1.1, d - reach) / Math.max(.12, s.wind * .8), ux: dx / d, uz: dz / d };
}
/* turns: around you, one or two swing while the rest circle and wait (the GTA crowd) */
function br119Tokens(dt) {
  const F = br119Foes(6.5).filter(e => e.type === 'villager' && e.brawl); BR119.nF = F.length; if (F.length < 2) { BR119.tok = F[0] || null; return; }
  BR119.tokT -= dt; const cur = BR119.tok;
  const busy = e => !!(e && (e.brawl.st === 'wind' || e._hh31Brawl && (e._hh31Brawl.phase === 'wind' || e._hh31Brawl.phase === 'recover')));
  if (!cur || !F.includes(cur) || BR119.tokT <= 0 && !busy(cur)) { const now = br119Now(); F.sort((a, b) => (a._wait119 || now) - (b._wait119 || now)); const nx = F.find(e => e !== cur) || F[0]; if (cur) cur._wait119 = now; BR119.tok = nx; BR119.tokT = 2.6 + Math.random() * 2.2; }
}
function br119Waits(e) { return !!(BR119.tok && e !== BR119.tok && e.brawl && !(e.brawl.ko > 0) && (BR119.nF || 0) >= 2 && !(e === CB.lock && Math.hypot(e.x - P.x, e.z - P.z) < 1.6 && Math.random() < .002)); }
HH.on('cbAI:before', function (e) { try { if (!br119Waits(e)) return; if (e.brawl) e.brawl.cd = Math.max(e.brawl.cd || 0, .5); const B = e._hh31Brawl; if (B && B.phase === 'read') B.cd = Math.max(B.cd || 0, .5); } catch (_) {} }, { id: 'cbAI:before@brawl119', owner: 'lead', order: 119 });
HH.on('cbAI:filter', function (r, e, dt) {
  try { if (!r || !e || e.dead || e.type !== 'villager' || !e.brawl || e.brawl.ko > 0 || e.stunT > 0 || e.knT > 0 || e.flee) return r;
    const dx = P.x - e.x, dz = P.z - e.z, d = Math.hypot(dx, dz) || .01, b = e.brawl, B = e._hh31Brawl, now = br119Now();
    const winding = b.st === 'wind' || B && B.phase === 'wind', wind = B && B.phase === 'wind' ? B.t / Math.max(.2, (COMBAT_TUNING.atk[B.attackKind === 'kick' ? 'kick' : (B.att || 'strike')] || { wind: .55 }).wind) : b.wind / .55;
    /* after their blow the fist comes back to the guard (the old recovery flung both arms wide) */
    if (B && B.phase === 'recover' && e._hhCombatPose && e._hhCombatPose.st === 'stumble') { e._hhCombatPose = { st: 'punch', k: Math.min(1.6, 1 + B.t / .36 * .6), side: B.side || 1, dir: e.cad || 1, att: B.att }; e._hhCombatPoseUntil = now + .2; }
    /* step into the blow they are throwing: the last half of the wind-up carries them forward */
    if (winding && wind > .4 && d > 1.15 && d < 2.6) { e.dirx = dx / d; e.dirz = dz / d; e.wantSp = 2.3; e._faceP = true; e._back119 = 0; return r; }
    if (!winding && e._was119) e._back119 = now + .32; e._was119 = winding;
    /* and back out of range after it */
    if (e._back119 > now && d < 1.9) { e.dirx = -dx / d; e.dirz = -dz / d; e.wantSp = 1.5; e._faceP = true; return r; }
    /* staggered: real stumbling steps back */
    if (b.st === 'stagger' && (b.t || 0) > .15) { const k = Math.min(1, (b.t || 0) / .6); e.dirx = -dx / d; e.dirz = -dz / d; e.wantSp = 1.1 + 1.2 * k; e._faceP = true; return r; }
    /* waiting their turn: a ring around you, circling, closing when the gap opens */
    if (br119Waits(e)) { const ring = 2.75 + ((e.rnd || .5) * .7), sd = e._sd119 || (e._sd119 = Math.random() < .5 ? -1 : 1); if (Math.random() < dt * .25) e._sd119 = -sd;
      const rad = Math.max(-1, Math.min(1, (d - ring) * 1.2)), ax = -dz / d * sd * .8 + dx / d * rad, az = dx / d * sd * .8 + dz / d * rad, l = Math.hypot(ax, az) || 1;
      e.dirx = ax / l; e.dirz = az / l; e.wantSp = Math.abs(d - ring) > .8 ? 2.2 : 1.05; e._faceP = true; return r; }
  } catch (_) {}
  return r;
}, { id: 'cbAI:filter@brawl119', owner: 'lead', order: 119 });
/* the player reacts when hit (third person): head snaps, the body gives */
HH.on('combat:hit', function (p) { try { const me = hookId102(P); if (p.defender === me && !p.blocked && !p.dodged) { BR119.hurtT = .38; BR119.hurtS = Math.random() < .5 ? -1 : 1; BR119.shake = Math.max(BR119.shake, p.heavy ? .7 : .45); }
  else if (p.attacker === me && !p.blocked && p.zone !== 'guard') BR119.shake = Math.max(BR119.shake, p.heavy ? .55 : .3); } catch (_) {} }, { id: 'combat:hit@brawl119', owner: 'lead', order: 119 });

/* poses: the tackle and the ground set for the player; weight and rhythm for every fighter */
function br119PlayerPose(o) {
  const T = BR119.tk, G = BR119.gnd;
  try { const R = RAG119.player; if (R && R.rel > 0) { o.fight = { st: 'getup', k: .55 + .45 * (1 - R.rel / (R.relT || .7)), front: false }; o.carry63 = null; return; } } catch (_) {}
  if (T) { o.fight = null; o.carry63 = null; o.br119 = { ph: T.ph, t: T.t, pk: T.pk, side: T.side };
    if (T.ph === 'lunge') o.fight = { st: 'punch', k: .3, side: 1, dir: 1, straight: true };
    else if (T.ph === 'fall') o.fight = { st: 'kneel', k: Math.min(1, T.t / GROUND16.fall) * .45 + .05 };
    else if (T.ph === 'mount') o.fight = { st: 'kneel', k: 1 };
    else if (T.ph === 'rise') o.fight = { st: 'getup', k: .66 + .34 * Math.min(1, T.t / GROUND16.rise), front: false };
    else if (T.ph === 'stumble') o.fight = { st: 'stagger', side: 1, k: Math.min(1, T.t / .7) };
    return; }
  if (G) { const u = Math.min(1, G.t / G.dur); o.br119 = { ph: G.kick ? 'stomp' : 'gpunch', u };
    o.fight = G.kick ? { st: 'kick', k: u < .52 ? u / .52 * .99 : .99 * Math.max(0, 1 - (u - .52) / .48), side: 1, dir: 2, heavy: false } : { st: 'kneel', k: Math.min(1, u * 3) * .55 + .05 }; return; }
  if (BR119.hurtT > 0 && o.fight) o.br119 = { ph: 'hurt', u: BR119.hurtT / .38, s: BR119.hurtS };
}
/* QA only: a forced pose on one person (pose preview tool, QA-tools/pose-preview-v119.cjs) */
HH.on('poseBones:pose', function (A, D, dn, o) { try { const F = BR119.force; if (!F || !dn || dn.uid !== F.uid) return;
  if (F.clip && typeof an119Apply === 'function') an119Apply(A, o, F.clip, F.t, F.w ?? 1, dn, D, !!F.mir);
  if (F.A) for (const k in F.A) { const v = F.A[k]; if (Array.isArray(v) && Array.isArray(A[k])) { for (let i = 0; i < v.length; i++) if (v[i] != null) A[k][i] = v[i]; } else if (Array.isArray(v)) A[k] = v.slice(); else A[k] = v; }
  if (F.o) Object.assign(o, F.o); } catch (_) {} }, { id: 'poseBones:pose@brawl119-force', owner: 'lead', order: 130 });
HH.on('poseBones:pose', function (A, D, dn, o) { try {
  if (!o || BR119.noPose || o._an119) return; const F = o.fight, red = S.reduce ? .4 : 1, t = A.t || br119Now(), R = o.br119;
  if (R && o.player63) {
    if (R.ph === 'lunge') { A.P0[1] -= .32; A.T1[0] -= .62; A.H1[0] += .32; A.la = 1.35; A.ra = 1.25; A.lf = .9; A.rf = 1.0; A.lz = .28; A.rz = -.3; A.legs = [.95, -.55, -.55, -.85]; A.P0[0] -= .1; }
    else if (R.ph === 'fall' || R.ph === 'mount') { const k = R.ph === 'fall' ? Math.min(1, R.t / GROUND16.fall) : 1; A.T1[0] -= .42 * k; A.H1[0] -= .25 * k; A.legs = [.35 * k + .2 * (1 - k), -1.6 * k, .35 * k, -1.62 * k];
      /* both fists work: one pins, one hits; pk is the blow's progress */
      const pk = R.pk, sd = R.side || 1; let up = 0, dn2 = 0;
      if (pk >= 0) { up = pk < .45 ? pk / .45 : pk < .58 ? 1 - (pk - .45) / .13 : 0; dn2 = pk < .45 ? 0 : pk < .6 ? (pk - .45) / .15 : 1 - (pk - .6) / .4; }
      const hitA = .55 + 1.75 * up - .25 * dn2, hitF = .3 + 1.5 * up, pinA = .75, pinF = .55;
      if (sd > 0) { A.ra = hitA; A.rf = hitF; A.rz = -.18; A.la = pinA; A.lf = pinF; A.lz = .2; } else { A.la = hitA; A.lf = hitF; A.lz = .18; A.ra = pinA; A.rf = pinF; A.rz = -.2; }
      A.T1[1] += sd * (.25 * up - .35 * dn2); A.T1[0] -= .15 * dn2; }
    else if (R.ph === 'gpunch') { const u = R.u, dn2 = u < .5 ? 0 : u < .62 ? (u - .5) / .12 : Math.max(0, 1 - (u - .62) / .38), up = u < .5 ? u / .5 : 0; A.T1[0] -= .45; A.H1[0] -= .3; A.ra = .6 + 1.6 * up - .2 * dn2; A.rf = .3 + 1.4 * up; A.T1[1] -= .3 * dn2; A.la = .8; A.lf = .8; }
    else if (R.ph === 'stomp') { const u = R.u, k = u < .52 ? u / .52 : Math.max(0, 1 - (u - .52) / .48); if (A.legs) { A.legs[2] = .95 * k - .2 * Math.max(0, k - .7) * 3; A.legs[3] = -1.25 * k + .9 * Math.max(0, k - .6); } A.T1[0] -= .12 * k; A.H1[0] -= .35 * k; A.la = Math.max(A.la, .5); A.ra = Math.max(A.ra, .4); A.lz = .35; A.rz = -.35; }
    else if (R.ph === 'hurt') { const k = Math.sin(Math.min(1, 1 - R.u) * Math.PI) * red; A.H1[0] += .38 * k; A.H1[1] += .3 * R.s * k; A.T1[0] += .18 * k; A.T1[1] += .2 * R.s * k; A.la -= .25 * k; A.ra -= .25 * k; }
    return; }
  if (!F) return; const st = F.st;
  /* guard rhythm: weight on the balls of the feet, a light bounce, the weight shifting side to side */
  const ready = st === 'guard' || st === 'block' || st === 'feint' || (st === 'punch' || st === 'sword') && !(F.k > 0);
  const ph = t * 6.2 * (1 + ((+dn.uid || 3) % 5) * .04) + (+dn.uid || 0);
  if (ready && !(A.m > .55)) { const bob = (.5 + .5 * Math.sin(ph * 2)) * red, sway = Math.sin(ph) * red;
    const pl = o.player63 ? .45 : 1; /* the player's guard pose already sits low */
    A.P0[0] -= (.018 + .022 * bob) * pl; A.P0[3] += .035 * sway; A.T1[2] -= .03 * sway; A.T1[0] -= .03 * pl; A.H1[2] += .02 * sway; A.P0[2] += .05 * Math.sin(ph * .5) * red;
    if (A.legs) { A.legs[0] += (.05 + .04 * bob) * pl; A.legs[1] -= (.1 + .07 * bob) * pl; A.legs[3] -= (.08 + .05 * bob) * pl; } else { A.kL = (A.kL || 0) + (.08 + .05 * bob) * pl; A.kR = (A.kR || 0) + (.08 + .05 * bob) * pl; } }
  /* the body behind the fist: hips turn, the shoulder drives through, weight drops onto the front foot */
  if ((st === 'punch' || st === 'swing') && F.k > 0) { const k = F.k, wind = Math.min(1, k / .7), hit = k < .7 ? 0 : Math.max(0, 1 - Math.abs(k - .82) / .3), sd = F.side || 1, heavy = F.heavy || F.att === 'heavy' ? 1.35 : 1;
    A.P0[2] += (-.18 * wind + .42 * hit) * sd * heavy * red; A.T1[1] += (-.22 * wind + .5 * hit) * sd * heavy * red; A.T1[0] -= (.05 * wind + .2 * hit) * heavy * red; A.P0[0] -= .045 * (wind + hit) * red; A.H1[1] -= (.2 * hit) * sd * red;
    if (A.legs) { A.legs[0] += .25 * hit; A.legs[1] -= .25 * hit; A.legs[3] -= .15 * hit; } }
  if (st === 'kick' && F.k > 0 && !(R && o.player63)) { const k = F.k; A.T1[0] += .14 * Math.sin(Math.min(1, k) * Math.PI) * red; A.la = Math.max(A.la, .6 * k); A.lz += .3 * k; }
} catch (_) {} }, { id: 'poseBones:pose@brawl119', owner: 'lead', order: 119 });

/* ---------- ticks ---------- */
HH.on('combatTick:after', function (dt) { try { if (typeof dt !== 'number') dt = .016; dt = Math.min(.05, Math.max(0, dt));
  if (running && !bmOn) br119BodyTick(dt); if (br119Fighting()) BR119.hold = 2.2; else BR119.hold = Math.max(0, BR119.hold - dt); br119TackleTick(dt); br119GroundTick(dt); br119StepIn(dt); br119Tokens(dt); if (BR119.hurtT > 0) BR119.hurtT = Math.max(0, BR119.hurtT - dt);
  if (BR119.told && running && !inMenu && !CINE84.on) { BR119.told = false; toast('br119cam', 'Third person camera is on · ' + (PAD.on ? (typeof bnP === 'function' ? bnP(6) + ' + ' + bnP(17) : 'LT + touchpad') : 'V') + ' switches view', 4200); }
} catch (err) { try { logErr(err && err.message, 'br119tick'); } catch (_) {} } }, { id: 'combatTick@brawl119', owner: 'lead', order: 119 });
HH.on('render:after', function () { try { const now = performance.now() / 1000, dt = Math.min(.1, Math.max(.001, now - (BR119.dt0 || now - .016))); BR119.dt0 = now; if (!bmOn && running) BR119.lastCam = [camEx, camEy, camEz]; br119Display(dt); } catch (err) { try { logErr(err && err.message, 'br119hud'); } catch (_) {} } }, { id: 'render:after@brawl119', owner: 'lead', order: 119 });

/* ---------- settings ---------- */
HH.on('settingsScreen:after', function () { try { const p = document.querySelector('#screen .panel'); if (!p || p.querySelector('#br119Hud')) return; const anchor = (p.querySelector('#clean118Sel') || p.querySelector('h3') || p).closest('.row') || p.querySelector('h3') || p;
  const mk = (id, label, help, opts, val, set) => { const row = document.createElement('div'); row.className = 'row'; row.innerHTML = '<label>' + label + '<small>' + help + '</small></label><select id="' + id + '">' + opts.map(o => '<option value="' + o[0] + '">' + o[1] + '</option>').join('') + '</select>'; anchor.insertAdjacentElement('afterend', row); const s = row.querySelector('select'); s.value = val; s.addEventListener('change', ev => { ev.stopPropagation(); set(s.value); try { saveSettings(); } catch (_) {} }); };
  mk('br119Cam', 'Follow camera', 'Third person: the camera trails you over the shoulder and swings back behind you as you travel. Fights get their own camera.', [['on', 'Modern'], ['auto', 'Modern, no auto turn'], ['off', 'Classic']], S.followCam119 === false ? 'off' : S.autoCam119 === false ? 'auto' : 'on', v => { S.followCam119 = v !== 'off'; S.autoCam119 = v === 'on'; });
  mk('br119Hud', 'Fight display', 'Clean: in a fight only your health and stamina bars show. Full: every prompt and marker stays.', [['clean', 'Clean'], ['full', 'Full']], S.fightHud119 === 'full' ? 'full' : 'clean', v => { S.fightHud119 = v; });
} catch (_) {} }, { id: 'settingsScreen@brawl119', owner: 'lead', order: 120, stage: 'settingsScreen#menu94' });
/* release label: 119.0 (shared release fields; this build's PWA files are bumped to match) */
/* the release label is set by modules/lead/release1191.py (119.1 merges this block into claudeA's 119.0 Shore and Cloud) */
window.HH_BRAWL119 = { state: () => ({ fight: br119Fighting(), disp: BR119.disp, tk: BR119.tk && { ph: BR119.tk.ph, t: BR119.tk.t, hits: BR119.tk.hits }, gnd: !!BR119.gnd, bodyYaw: BR119.bodyYaw, camYaw: P.yaw, fc: !!(BR119.fc && BR119.fc.on), tok: BR119.tok && BR119.tok.v && BR119.tok.v.name }) };
/* ===================== [BRAWL v119] END ===================== */
/* ===================== [ANIM v119] BEGIN · lead (Claude, solo) · hand-made fight animations from Jessie's GTA 6 clips =====================
   Jessie, 27 Nov 2026: "hand make the animations to match those of the clip ... study that from head to toe". Every clip below names the
   moments in docs/ANIM-STUDY-v119.md it was taken from. Choices she made: match the clips (wild, lunging street brawl at GTA speed),
   fights only (walks untouched).
   How it works: a clip is a set of keyframes of the rig's own joint angles (the numbers poseBones hands rig97Write). The driver picks a
   clip from what each fighter is doing (the player's swing, an NPC brain's phase, a blow just taken) and blends it over the pose in
   the poseBones:pose hook. Angles (A104, measured on a dummy facing forward, see the handoff): la/ra + swings the arm forward, lf/rf +
   bends the elbow forward, lz + lifts the LEFT arm out (rz - lifts the right arm out), _ly/_ry swing a raised arm around the body
   (+ swings the right arm forward/across, the left arm outward), T1 [+ lean back, + turn left, + lean left], H1 the same for the head,
   P0 [height, pitch, yaw, roll] the same for the hips, legs [thighL, shinL, thighR, shinR]: thigh + lifts the leg forward, shin - bends
   the knee. Clip fields: y (hip drop, metres), pp py pr, tp ty tr, hp hy hr, la lf lz ly, ra rf rz ry, L (legs). */
const AN119 = { clips: {}, ui: new Map(), noPlant: 0, k: 1, who: new WeakMap() };
function an119Ease(e, u) { return e === 'lin' ? u : e === 'out' ? 1 - (1 - u) * (1 - u) * (1 - u) : e === 'in' ? u * u * u : u * u * (3 - 2 * u); }

function an119Def(name, keys, opt) {
  /* fill every field forward and backward so each key holds the whole pose; keys: [t, fields, ease] */
  const ks = keys.map(k => ({ t: k[0], f: Object.assign({}, k[1]), e: k[2] || 'io' })).sort((a, b) => a.t - b.t);
  // These brawl keys were authored as positive left abduction. The rig's left arm is at -X.
  // Convert once before filling sparse keys or mirroring. Other clip libraries use rig space already.
  if(['guard','cross','jab','hook','haymaker','uppercut','body','kick','slip','hithead','hitside','stomp','dazed'].includes(name)){
    for(const {f} of ks){
      if(f.lz!==undefined)f.lz=-f.lz;
      if(f.rz!==undefined)f.rz=-f.rz;
    }
  }
  const used = new Set(); for (const k of ks) for (const f in k.f) used.add(f);
  for (const f of used) { let last; for (const k of ks) { if (k.f[f] === undefined) { if (last !== undefined) k.f[f] = last; } else last = k.f[f]; } let next; for (let i = ks.length - 1; i >= 0; i--) { if (ks[i].f[f] === undefined) ks[i].f[f] = next; else next = ks[i].f[f]; } }
  AN119.clips[name] = Object.assign({ name, ks, used: [...used], end: ks[ks.length - 1].t }, opt || {});
}
function an119Sample(c, t) {
  const ks = c.ks; if (t <= ks[0].t) return ks[0].f; if (t >= ks[ks.length - 1].t) return ks[ks.length - 1].f;
  let i = 1; while (i < ks.length && ks[i].t < t) i++; const a = ks[i - 1], b = ks[i], u = an119Ease(b.e, (t - a.t) / Math.max(1e-4, b.t - a.t)), out = {};
  for (const f of c.used) { const x = a.f[f], y = b.f[f]; if (Array.isArray(x)) out[f] = x.map((v, j) => v + (y[j] - v) * u); else out[f] = x + (y - x) * u; }
  return out;
}
/* a left-handed version of a right-handed clip */
function an119Mirror(f) {
  const o = Object.assign({}, f); const sw = (a, b, s) => { const x = f[a], y = f[b]; o[a] = y === undefined ? undefined : s * y; o[b] = x === undefined ? undefined : s * x; };
  sw('la', 'ra', 1); sw('lf', 'rf', 1); sw('lz', 'rz', -1); sw('ly', 'ry', -1);
  for (const k of ['py', 'pr', 'ty', 'tr', 'hy', 'hr']) if (f[k] !== undefined) o[k] = -f[k];
  if (f.L) o.L = [f.L[2], f.L[3], f.L[0], f.L[1]];
  return o;
}
/* write a sampled pose into the rig angles with weight w; parts: 'all' or 'upper' (keeps the legs and hips the body already has) */
function an119Did(A) { const d = A._an119w; A._an119w = 0; return !!d; }
function an119Write(A, o, D, f, w, parts) {
  if (!(w > 0)) return; A._an119w = 1; const K = (D && D.H ? D.H / 1.75 : 1), up = parts === 'upper', mix = (cur, v) => cur + (v - cur) * w;
  if (!up) { if (f.y !== undefined) A.P0[0] += f.y * K * w; if (f.pp !== undefined) A.P0[1] = mix(A.P0[1], f.pp); if (f.py !== undefined) A.P0[2] = mix(A.P0[2], f.py); if (f.pr !== undefined) A.P0[3] = mix(A.P0[3], f.pr);
    if (f.L) { const L = A.legs || [0, 0, 0, 0]; A.legs = [mix(L[0], f.L[0]), mix(L[1], f.L[1]), mix(L[2], f.L[2]), mix(L[3], f.L[3])]; A.kL = (A.kL || 0) * (1 - w); A.kR = (A.kR || 0) * (1 - w); } }
  if (f.tp !== undefined) A.T1[0] = mix(A.T1[0], f.tp); if (f.ty !== undefined) A.T1[1] = mix(A.T1[1], f.ty); if (f.tr !== undefined) A.T1[2] = mix(A.T1[2], f.tr);
  if (f.hp !== undefined) A.H1[0] = mix(A.H1[0], f.hp); if (f.hy !== undefined) A.H1[1] = mix(A.H1[1], f.hy); if (f.hr !== undefined) A.H1[2] = mix(A.H1[2], f.hr);
  for (const k of ['la', 'lf', 'lz', 'ra', 'rf', 'rz']) if (f[k] !== undefined) A[k] = mix(A[k], f[k]);
  if (o) { if (f.ly !== undefined) o._ly = mix(o._ly || 0, f.ly); if (f.ry !== undefined) o._ry = mix(o._ry || 0, f.ry); }
}
function an119Apply(A, o, name, t, w, dn, D, mirror, parts) { const c = AN119.clips[name]; if (!c) return; let f = an119Sample(c, t); if (mirror) f = an119Mirror(f); an119Write(A, o, D, f, w, parts || c.parts); }

/* ---------- the clips ---------- */
/* GUARD (A 8.8-11.2, B 16-20, C 82.8-85.2): wide and low, chest forward, fists loose in front of the chest, elbows out, lead fist further out */
const GD119 = { y: -.07, pp: -.06, py: -.2, pr: 0, tp: -.24, ty: -.1, tr: 0, hp: -.04, hy: .28, hr: 0, la: .95, lf: 1.65, lz: .155, ly: -.30, ra: .7, rf: 1.95, rz: -.165, ry: .32, L: [.42, -.6, -.2, -.5] };
an119Def('guard', [[0, GD119]]);
/* CROSS (A 7.5-7.75, A 8.0-8.5, B 22.3-22.4): load the rear hip, then a long lunge: big front step, rear leg locked straight, arm fully out
   at head height, the other fist pulled back to the chest, the torso turned through 45 degrees and leaning in */
an119Def('cross', [[0, GD119],
  [.35, { y: -.1, py: -.34, ty: -.32, tp: -.2, hy: .42, ra: .42, rf: 2.2, rz: -.26, la: .95, lf: 1.7, L: [.45, -.66, -.26, -.58] }],
  [.7, { ra: .95, rf: 1.25, ty: -.08, py: -.12, tp: -.3 }],
  [.85, { y: -.14, py: .32, ty: .52, tp: -.44, hp: .12, hy: -.32, ra: 1.6, rf: .05, rz: .1, ry: .12, la: .42, lf: 2.25, lz: .34, L: [.8, -.74, -.62, -.04] }, 'out'],
  [1.05, { ra: 1.52, rf: .2, ty: .46, tp: -.4 }],
  [1.45, GD119]]);
/* JAB: the lead hand snaps straight out and back, a short step, the right shoulder turns away */
an119Def('jab', [[0, GD119],
  [.5, { la: .75, lf: 1.95, ty: -.04 }],
  [.85, { la: 1.6, lf: .05, lz: .1, ly: -.08, ty: -.38, py: -.32, tp: -.32, hy: .5, ra: .6, rf: 2.1, y: -.09, L: [.58, -.62, -.28, -.42] }, 'out'],
  [1.2, GD119]]);
/* HOOK (A 1.4-1.6): step in, the right arm cocked back and out at shoulder height, elbow near 90 degrees; it swings round flat at head
   height as the body turns through, the head drops with it, the arm finishes across the body */
an119Def('hook', [[0, GD119],
  [.4, { y: -.1, ra: .5, rz: -1.16, rf: 1.45, ry: -.20, ty: -.5, py: -.34, tp: -.14, hy: .46, la: .8, lf: 1.7, L: [.48, -.66, -.16, -.56] }],
  [.7, { ry: -.2, ty: -.22 }],
  [.85, { y: -.13, ra: .55, rz: -1.25, ry: .78, rf: 1.5, ty: .56, py: .36, tp: -.44, hp: -.16, hy: -.14, la: .42, lf: 2.1, lz: .4, L: [.58, -.72, -.32, -.62] }, 'out'],
  [1.05, { ra: .62, rz: -1.0, ry: 1.25, rf: 1.75, ty: .8, py: .45, tp: -.56, hp: -.26, hy: -.24 }],
  [1.45, GD119]]);
/* HAYMAKER, the heavy blow (A 0.6-1.07): weight onto the front foot, the arm cocked way back by the head, chest opened, then an overhand
   arc with the whole body turning 60-90 degrees, the head dropping, follow-through folded forward across the body */
an119Def('haymaker', [[0, GD119],
  [.45, { y: -.08, ra: 1.25, rz: -1.15, ry: -.30, rf: 1.95, ty: -.72, py: -.46, tp: .06, hp: .14, hy: .6, la: 1.15, lf: 1.15, lz: .5, L: [.36, -.52, -.26, -.46] }],
  [.7, { ry: -.22, ty: -.6 }],
  [.85, { y: -.16, ra: 1.5, rz: -.9, ry: .6, rf: .85, ty: .72, py: .46, tp: -.56, hp: -.3, hy: -.2, la: .5, lf: 2.0, lz: .62, L: [.72, -.82, -.46, -.34] }, 'out'],
  [1.1, { y: -.18, ra: .9, rz: -.55, ry: 1.14, rf: 1.6, ty: 1.0, py: .56, tp: -.72, hp: -.36, hy: -.3 }],
  [1.45, GD119]]);
/* UPPERCUT: dip on the knees with the fist low, then drive up through the legs */
an119Def('uppercut', [[0, GD119],
  [.45, { y: -.17, ra: .15, rf: 2.0, rz: -.25, tp: -.32, ty: -.32, L: [.62, -.92, -.32, -.82] }],
  [.85, { y: -.03, ra: 1.85, rf: 1.55, rz: -.05, ty: .42, py: .26, tp: .04, hp: .2, L: [.36, -.4, -.2, -.26] }, 'out'],
  [1.45, GD119]]);
/* BODY SHOT (A 9.9-10.3): drop very low, front knee deep, rear knee near the ground, torso bent forward, head off the centre line */
an119Def('body', [[0, GD119],
  [.45, { y: -.2, tp: -.46, ra: .5, rf: 2.0, hy: .2, L: [.7, -1.05, -.3, -.95] }],
  [.85, { y: -.27, tp: -.62, ra: 1.25, rf: .35, ty: .46, py: .3, hp: .25, hr: .18, L: [.88, -1.28, -.36, -1.08] }, 'out'],
  [1.45, GD119]]);
/* FRONT KICK (B 20.8-21.0, B 21.2-21.3): the knee rises high, the shin snaps out into the midsection, arms fling out wide, torso leans back.
   Driven by the rising and falling kick k (0 to .99 and back) */
an119Def('kick', [[0, GD119],
  [.45, { y: -.02, L: [.15, -.28, 1.75, -1.95], tp: .2, pp: .1, la: .5, lf: .5, lz: 1.1, ra: .4, rf: .5, rz: -1.1, hp: -.25, hy: .1, py: -.05 }],
  [.99, { L: [.12, -.2, 1.5, -.12], tp: .38, pp: .2, lz: 1.2, rz: -1.2, la: .45, ra: .3, hp: -.35 }, 'out']]);
/* STOMP (A 2.3-2.9, A 13.7-14.2): knee very high, arms fly up and out (the far one above the head), a lean back; then the whole body drops
   onto the foot, both knees bent; step off */
an119Def('stomp', [[0, { y: -.02, tp: -.15, hp: -.4, la: .2, ra: .2, lz: .15, rz: -.15, lf: .3, rf: .3, L: [.05, -.15, .1, -.2] }],
  [.4, { L: [.15, -.3, 1.8, -1.7], tp: .18, hp: -.5, ra: 2.4, rf: .6, rz: -.55, la: .9, lf: .5, lz: 1.15, y: -.02 }],
  [.55, { L: [.3, -.5, .6, -.55], tp: -.42, hp: -.55, ra: .7, rf: .3, rz: -.5, la: .45, lf: .3, lz: .6, y: -.12 }, 'in'],
  [.78, { L: [.35, -.6, .35, -.5], tp: -.3, y: -.1, ra: .3, la: .3 }],
  [1, { L: [.05, -.15, .05, -.15], tp: -.15, ra: .2, la: .2, lz: .15, rz: -.15, y: -.02 }]]);
/* KNEELING BLOW on someone down: rises, cocks the fist to the ear, drops the body onto it (upper body only; the kneel stays) */
an119Def('gpunch', [[0, { tp: -.45, hp: -.35, ra: .9, rf: 1.0, rz: -.2, la: .8, lf: .5, lz: .1, ty: 0 }],
  [.45, { ra: 2.45, rf: 2.05, rz: -.42, tp: -.12, ty: -.36, hp: -.2 }],
  [.58, { ra: .72, rf: .12, rz: -.15, tp: -.86, ty: .36, hp: -.46 }, 'in'],
  [1, { tp: -.45, hp: -.35, ra: .9, rf: 1.0, rz: -.2, ty: 0 }]], { parts: 'upper' });
/* MOUNTED PUNCHES (C 46.9-49.3): one hand pins the chest, the other cocks up to the ear with the elbow above the head, the torso rises and
   twists back, then the whole upper body drops onto the blow. Driven by the blow's progress (0 to 1); idle between blows at 0 */
an119Def('mount', [[0, { tp: -.42, hp: -.36, ra: 1.25, rf: 1.55, rz: -.32, ry: 0, la: .78, lf: .28, lz: -.06, ty: .05 }],
  [.45, { ra: 2.55, rf: 2.1, rz: -.45, tp: -.05, ty: -.4, hp: -.15 }],
  [.58, { ra: .68, rf: .1, rz: -.12, tp: -.9, ty: .4, hp: -.5 }, 'in'],
  [1, { tp: -.42, hp: -.36, ra: 1.25, rf: 1.55, rz: -.32, ty: .05 }]], { parts: 'upper' });
/* Low entry with the trailing leg reaping across the opponent's shins. The
   supporting leg bends first, then the hip turns under the catching arm. */
an119Def('reap16',[[0,GD119],[.12,{tp:-.55,py:-.36,y:-.21,la:1.1,ra:.55,lf:.48,rf:.88,L:[.91,-1.33,-.25,-.18]}],
  [.28,{tp:-.69,ty:.56,py:.64,hp:.24,la:1.47,ra:1.26,lf:1.32,rf:.58,y:-.35,L:[.86,-1.58,1.12,-.38]}]]);
an119Def('turnfall16',[[0,{tp:-.69,ty:.56,tr:-.31,hp:.24,la:1.47,ra:1.26,lf:1.32,rf:.58}],
  [.6,{tp:-1.05,ty:-.24,tr:.21,la:.77,ra:1.34,lf:.36,rf:.15}],[1,{tp:-.42,ty:0,tr:0,hp:-.36,ra:1.25,rf:1.55,la:.78,lf:.28}]],{parts:'upper'});
an119Def('hook16',[[0,{tp:-.42,ty:.05,ra:1.25,rf:1.55,rz:.2,la:.78,lf:.28,hp:-.36}],
  [.36,{tp:-.22,ty:-.66,ra:1.55,rf:1.89,rz:1.13}],[.58,{tp:-.82,ty:.56,ra:.76,rf:.67,rz:.04},'in'],
  [1,{tp:-.42,ty:.05,ra:1.25,rf:1.55,rz:.2}]],{parts:'upper'});
an119Def('instep16',[[0,{tp:-.19,ty:.08,y:-.06,hp:-.47,ra:.45,la:.45,L:[.2,-.36,.3,-.5]}],
  [.31,{ty:-.48,ra:1,la:.16,L:[.32,-.51,.24,-1.45]}],
  [.55,{tp:-.27,ty:.56,y:-.14,ra:-.36,la:1.17,L:[.44,-.73,.91,-.13]},'in'],
  [1,{tp:-.18,ty:0,y:-.04,ra:.45,la:.45,L:[.2,-.36,.3,-.5]}]]);
/* TACKLE DRIVE (C 45.3-46.0, C 53.5-53.9): the last strides drop the hips and bend the body to 45 degrees, then the shoulder drives
   into the waist, both arms wrap it, the head tucks aside, the rear leg straight and pushing (seconds) */
an119Def('tackle', [[0, { tp: -.32, la: .5, ra: .5, lf: 1.3, rf: 1.3, hp: .1 }],
  [.14, { y: -.18, tp: -.75, pp: -.25, hp: .45, la: 1.1, ra: 1.1, lf: 1.2, rf: 1.2, L: [.75, -1.0, -.35, -.6] }],
  [.3, { y: -.22, tp: -1.05, pp: -.4, hp: .7, hy: .35, la: 1.45, ra: 1.4, lf: 1.35, rf: 1.3, lz: -.25, rz: .25, L: [.85, -.95, -.75, -.12] }, 'out']]);
/* going down with them and pushing up onto the knee (C 46.0-46.9): upper body only, the kneel seats the hips */
an119Def('tacklefall', [[0, { tp: -1.0, hp: .5, la: 1.4, ra: 1.4, lf: 1.2, rf: 1.2, lz: -.2, rz: .2 }],
  [.6, { tp: -.95, hp: .2, la: 1.15, ra: 1.15, lf: .35, rf: .35, lz: .1, rz: -.1 }],
  [1, { tp: -.42, hp: -.36, ra: 1.25, rf: 1.55, rz: -.32, la: .78, lf: .28, lz: -.06 }]], { parts: 'upper' });
/* COVER (block): both forearms up in front of the face, chin tucked behind them */
an119Def('cover', [[0, { y: -.08, tp: -.34, hp: -.3, la: 1.28, lf: 2.45, lz: -.1, ra: 1.28, rf: 2.45, rz: .1, ty: -.05, py: -.15, L: [.42, -.62, -.2, -.52] }]]);
/* SLIP (A 9.9-10.3, the duck): drop low and off the line to one side, then back up (k 0 to 1; mirror for the other side) */
an119Def('slip', [[0, GD119],
  [.4, { y: -.22, tp: -.5, tr: .35, pr: .1, hp: -.2, hy: -.32, ty: -.15, L: [.7, -1.05, -.26, -.9] }, 'out'],
  [1, GD119]]);
/* BEING HIT (A 0.6-1.3, A 7.2-7.4, B 22.5-22.9): the head snaps away first, then the chest arches back, arms fling out, then a hunch
   with a hand to the face as they stumble (seconds). Sign s = which way the hook came from. */
an119Def('hithead', [[0, {}], [.07, { hp: .62, tp: .4, la: .7, lf: .6, lz: .9, ra: .7, rf: .6, rz: -.9, hy: .1 }, 'out'],
  [.24, { hp: .08, tp: -.34, la: .95, lf: 1.6, lz: .3, ra: 1.55, rf: 2.3, rz: -.1, hy: 0, y: -.08 }],
  [.52, { hp: 0, tp: -.2, la: .9, lf: 1.6, ra: .7, rf: 1.9, rz: -.3, lz: .3, y: -.06 }]]);
an119Def('hitside', [[0, {}], [.07, { hy: .68, hr: .36, ty: .46, tr: .22, hp: .1, la: .5, lz: .95, ra: .5, rz: -.95, lf: .4, rf: .4 }, 'out'],
  [.26, { hy: .24, hr: .1, ty: .18, tr: .06, tp: -.3, la: .8, lf: 1.5, ra: .8, rf: 1.5, lz: .3, rz: -.3, y: -.06 }],
  [.52, { hy: 0, hr: 0, ty: 0, tr: 0, tp: -.22, la: .9, lf: 1.6, ra: .7, rf: 1.9, lz: .3, rz: -.3, y: -.05 }]]);
an119Def('hitgut', [[0, {}], [.08, { tp: -.78, hp: -.36, la: .85, lf: 2.0, lz: -.15, ra: .85, rf: 2.0, rz: .15, y: -.13, L: [.36, -.56, .26, -.52] }, 'out'],
  [.45, { tp: -.5, hp: -.2, y: -.1 }], [.62, { tp: -.3, hp: -.05, y: -.06 }]]);
/* DAZED (B 22.6-23.0): bent at the waist, head hanging, arms dangling, choppy steps back (upper body only, the stagger brain walks them) */
an119Def('dazed', [[0, { tp: -.85, hp: -.55, la: .15, lf: .25, lz: .15, ra: .1, rf: .3, rz: -.12, ty: .1 }]], { parts: 'upper' });

/* ---------- who plays what ---------- */
function an119Hit(e, opt) { try { const now = br119Now(); const o = e === P ? (BR119.hit119 = {}) : (e._hit119 = {}); Object.assign(o, { t: now }, opt); } catch (_) {} }
{ const old = fireCombatHit102; fireCombatHit102 = function (att, def, opt) { const r = old.apply(this, arguments);
  try { if (def && opt && !opt.blocked && !opt.parried && !opt.dodged && (def === P || def.type)) { const z = opt.zone || 'body', heavy = !!opt.heavy, gut = z === 'gut' || z === 'body' && Math.random() < .45 && !heavy;
      const dx = (def.x ?? P.x) - (att && att.x != null ? att.x : P.x), dz = (def.z ?? P.z) - (att && att.z != null ? att.z : P.z), l = Math.hypot(dx, dz) || 1;
      an119Hit(def, { kind: gut ? 'hitgut' : (opt.move === 'hook' || opt.item === 'hook' || Math.random() < .5) && !heavy ? 'hitside' : 'hithead', s: Math.random() < .5 ? -1 : 1, heavy, dx: dx / l, dz: dz / l, zone: z }); } } catch (_) {}
  return r; }; }
/* the player's own swing: which blow it is */
function an119PlayerBlow(s) { if (!s) return null; if (s.heavy || s.kind === 'heavy') return 'haymaker'; if (s.dir === 0) return 'uppercut'; if (s.dir === 2) return 'body'; if (s.straight) return s.side < 0 ? 'jab' : 'cross'; return 'hook'; }
function an119NpcBlow(F, e) { const att = F.att || ''; if (att === 'heavy') return 'haymaker'; if (att === 'jab') return 'jab'; if (F.dir === 0) return 'uppercut'; if (F.dir === 2) return 'body';
  if (F.straight) return 'cross'; const seed = ((e && (e.rnd || .5)) * 7 + Math.floor((e && e._an119n) || 0)) % 2; return seed < 1 ? 'hook' : 'cross'; }
/* guard rhythm on top of the guard clip: bounce on bent knees about twice a second, weight foot to foot, shoulders rolling */
function an119Bounce(A, D, t, uid, w) { const K = D && D.H ? D.H / 1.75 : 1, red = S.reduce ? .35 : 1, ph = t * 6.3 * (1 + (((+uid) || 3) % 5) * .035) + ((+uid) || 0), b = (.5 + .5 * Math.sin(ph * 2)) * red * w, s = Math.sin(ph) * red * w;
  A.P0[0] -= .028 * b * K; A.P0[3] += .035 * s; A.T1[2] -= .03 * s; A.T1[1] += .04 * s; A.H1[2] += .02 * s; if (A.legs) { A.legs[1] -= .07 * b; A.legs[3] -= .07 * b; A.legs[0] += .035 * b; A.legs[2] += .03 * b; } A.la += .05 * s; A.ra -= .05 * s; }
function an119React(A, o, D, H, now, upper) { if (!H) return false; const t = now - H.t, c = AN119.clips[H.kind]; if (!c || t < 0 || t > c.end) return false;
  const w = Math.min(1, t / .03) * (t > c.end - .18 ? Math.max(0, (c.end - t) / .18) : 1) * (H.heavy ? 1 : .85); let f = an119Sample(c, t); if (H.s < 0) f = an119Mirror(f);
  an119Write(A, o, D, f, w, upper ? 'upper' : c.parts); return true; }
/* NPC: the opts that lifeOpts fills belong to one person: tag them so the pose hook knows who it is.
   The opts are copied three times on their way to the pose (nat95, nat96, manner98) and a WeakMap doesn't know a copy: from the start nobody but the player had
   a fight animation. who119 travels with the copy; only the fight reads it (27 Dec 2026) */
{ const old = lifeOpts; lifeOpts = function (e, o) { const r = old.apply(this, arguments); try { if (o && e && typeof o === 'object') { AN119.who.set(o, e); o.who119 = e; } } catch (_) {} return r; }; }
function an119Drive(A, D, dn, o) {
  const F = o.fight, now = br119Now(), t = A.t || now;
  if (o.player63 && !o.viewmodel63 && !o.armsOnly63) {
    if (RAG119.player && RAG119.player.on) return; const T = BR119.tk, G = BR119.gnd;
    if (T) { if (T.ph === 'lunge') { an119Apply(A, o, T.sweep?'reap16':'tackle', T.t, 1, dn, D); return; }
      if (T.ph === 'fall') { an119Apply(A, o, T.sweep?'turnfall16':'tacklefall', Math.min(1, T.t / GROUND16.fall) * .6, 1, dn, D); return; }
      if (T.ph === 'mount') { an119Apply(A, o, T.t < .28 ? (T.sweep?'turnfall16':'tacklefall') : T.side>0?'hook16':'mount', T.t < .28 ? .6 + T.t / .28 * .4 : Math.max(0, T.pk), 1, dn, D, T.side < 0); return; }
      return; }
    if (G) { const u = Math.min(1, G.t / G.dur); if (G.kick) an119Apply(A, o, G.quick?'instep16':'stomp', u, 1, dn, D); else an119Apply(A, o, G.quick?'hook16':'gpunch', u, 1, dn, D); return; }
    if (!F) return; const st = F.st, k = F.k || 0;
    const react = () => an119React(A, o, D, BR119.hit119, now, false);
    if (st === 'punch' && k > 0) { const n = an119PlayerBlow(CB.swing); const mir = n === 'jab' ? false : (F.side < 0 && n !== 'jab'); an119Apply(A, o, n === 'jab' ? 'jab' : n, k, 1, dn, D, mir); return; }
    if (st === 'kick') { an119Apply(A, o, 'kick', k, 1, dn, D); return; }
    if (st === 'block') { an119Apply(A, o, 'cover', 0, 1, dn, D); return; }
    if (st === 'dodge') { an119Apply(A, o, 'slip', k, 1, dn, D, (F.side || 1) < 0); return; }
    if (st === 'punch' && !(k > 0)) { const mv = Math.min(1, (o.spd || 0) / 2.5); an119Apply(A, o, 'guard', 0, 1, dn, D, false, mv > .25 ? 'upper' : 'all'); if (mv <= .25) an119Bounce(A, D, t, dn && dn.uid, 1 - mv * 3); react(); return; }
    return;
  }
  const e = o.who119 || AN119.who.get(o); if (!e || !F || e.type !== 'villager' || o.corpse63) return;
  const st = F.st, k = F.k || 0, H = e._hit119;
  if (st === 'punch' || st === 'feint') { if (!(k > 0) && st === 'punch') { an119Apply(A, o, 'guard', 0, 1, dn, D); an119Bounce(A, D, t, dn && dn.uid, 1); an119React(A, o, D, H, now, false); return; }
    if (k < .02) e._an119n = (e._an119n || 0) + 1; const n = an119NpcBlow(F, e); an119Apply(A, o, n, st === 'feint' ? Math.min(k, .99) * .55 : k, 1, dn, D, n !== 'jab' && (F.side || 1) < 0); return; }
  if (st === 'guard' || st === 'wounded' && F.guard) { const mv = Math.min(1, (o.spd || Math.hypot(e.vx || 0, e.vz || 0)) / 2.2); an119Apply(A, o, 'guard', 0, 1, dn, D, false, mv > .25 ? 'upper' : 'all'); if (mv <= .25) an119Bounce(A, D, t, dn && dn.uid, 1 - mv * 3); an119React(A, o, D, H, now, mv > .25); return; }
  if (st === 'kick') { an119Apply(A, o, 'kick', Math.min(.99, k), 1, dn, D); return; }
  if (st === 'block') { an119Apply(A, o, 'cover', 0, 1, dn, D); return; }
  if (st === 'dodge' || st === 'evade') { an119Apply(A, o, 'slip', Math.min(1, k), 1, dn, D, (F.side || 1) < 0); return; }
  if (st === 'stagger') { const u = H && H.t ? Math.max(0, Math.min(1, (now - H.t - .12) / .4)) : 1; an119Apply(A, o, 'dazed', 0, .62 * u * u * (3 - 2 * u), dn, D); an119React(A, o, D, H, now, true); return; }   /* the hunch lies under the blow and is there when it has passed: it used to fall back to a lean the other way in between */
  if (st === 'hit') { an119React(A, o, D, H, now, true); return; }
}
HH.on('poseBones:pose', function (A, D, dn, o) { try { if (!o || BR119.noPose || BR119.force && dn && dn.uid === BR119.force.uid) return;
  const ok = an119Drive(A, D, dn, o) !== false && an119Did(A); if (ok) o._an119 = true;
  /* a raised foot must not be pulled back to the ground by the standing knee solver */
  if (A.legs) { AN119.noPlant = (A.legs[0] > .9 ? 1 : 0) | (A.legs[2] > .9 ? 2 : 0); } } catch (err) { try { logErr(err && err.message, 'an119'); } catch (_) {} } }, { id: 'poseBones:pose@anim119', owner: 'lead', order: 118 });
{ const old = rig97PlantLeg; rig97PlantLeg = function (thighI, shinI, footI, L, D, planted, baseY, shinRx0) { if (AN119.noPlant && (thighI === 7 && AN119.noPlant & 1 || thighI === 9 && AN119.noPlant & 2)) return shinRx0; return old.apply(this, arguments); }; }
