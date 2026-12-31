/* ===================== [SHORE 16] BEGIN · owner claudeA · HH.shore16 =====================
   Where the sea meets the land: waves that come in, stand up, break and run up the sand, and the black sand they leave wet.

   Jessie, 31 Dec 2026, about her rock and the south-west shore: "I really want you to level up the realism in that area", and on the pale sand, its corduroy ripples, the brown blotches and the hard
   glassy edge without waves: "Okay, yeah, fix that." It is the same on every beach of the island. Research and gaps: docs/SHORE.md

   What was wrong: the light's height map (031) keeps the ground in steps of 31 cm, the height of the whole world in one byte. On a flat beach the sea's edge jumped from step to step and drew rings
   round itself, nothing knew how far the water's edge was, and so no wave could come in along it.

   What it does
     the map    beside the light's height map, in the same picture: the ground from 2.6 m under to 2.5 m over the sea in steps of 2 cm, how far it is to the water's edge at low and at high water, and how
                open the place lies to the sea. Made with the island; when somebody digs at the shore, only round there.
     the waves  every few seconds one comes in from 20 m out, slower and steeper as it gets shallow, breaks where the water is as deep as the wave is high, and runs up the sand as far as its strength
                carries it. Its height and its rhythm are those of the swell of the weather (WEB16). Bays and river mouths lie quieter. All of it is worked out in the two shaders that draw
                the ground (038) and the sea (055zzzzz2), from one clock, so the foam in the water and the film on the sand are one wave.
     the beach  sand comes down to the water in one slope instead of quarter-metre steps (naturalCornerY, so it is drawn and stood on alike).
     the body   within 27 m of the camera the sea by the shore is a net of half-metre squares whose corners the graphics card lifts by the same words (SHORE16_VERT): a wave has a back and a front.
   Frame rules: the net is made once (11,881 corners; 4,225 on a phone, 25 m) and drawn only where a shore is within reach; nothing is made or sent per picture but eight numbers. The map is one more half of a
   picture that is there anyway. Test: tests/shore-surf.cjs */
HH.shore16 = (() => {
  const M = { on: true, err: null, ms: 0, full: 0, part: 0, clock: 0, h: 0, up: 0, period: 7, at: 0, hold: null };
  const LOW = SEA - 2.6, SPAN = 5.1, L0 = SEA + .18, L1 = SEA + 1.30, S0 = 26, SW = 40; /* the numbers of the map; the shader has the same (words) */
  let N = 0, H = null, D = null, near = null, far = null, open = null, openKey = '';
  const cl = (v, a, b) => v < a ? a : v > b ? b : v;
  /* metres to the line where the ground has the height L: inland above nought, out at sea below it. The first ring from the slope between two corners, the rest passed on from corner to corner */
  function lineOf(F, L, x0, z0, x1, z1) {
    for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) { const i = x + z * N, a = H[i] - L; let gx = 0, gz = 0;
      for (let k = 0; k < 4; k++) { const X = x + (k === 0 ? 1 : k === 1 ? -1 : 0), Z = z + (k === 2 ? 1 : k === 3 ? -1 : 0); if (X < 0 || Z < 0 || X >= N || Z >= N) continue; const b = H[X + Z * N] - L; if (a > 0 !== b > 0) { const t = Math.abs(b - a) / Math.max(.004, Math.abs(a)); if (k < 2) gx = Math.max(gx, t); else gz = Math.max(gz, t); } }
      F[i] = gx || gz ? 1 / Math.sqrt(gx * gx + gz * gz) : 99; }
    const Q = 1.4142, go = (i, x, z, X, Z, w) => { if (X < x0 || Z < z0 || X > x1 || Z > z1) return; const v = F[X + Z * N] + w; if (v < F[i]) F[i] = v; };
    for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) { const i = x + z * N; go(i, x, z, x - 1, z, 1); go(i, x, z, x, z - 1, 1); go(i, x, z, x - 1, z - 1, Q); go(i, x, z, x + 1, z - 1, Q); }
    for (let z = z1; z >= z0; z--) for (let x = x1; x >= x0; x--) { const i = x + z * N; go(i, x, z, x + 1, z, 1); go(i, x, z, x, z + 1, 1); go(i, x, z, x + 1, z + 1, Q); go(i, x, z, x - 1, z + 1, Q); }
  }
  /* how much open sea a place looks at, 0 to 1: sixteen ways, 60 m each. A river or a harbour has little. Once for an island */
  function opens() {
    const C = 4, n = Math.ceil(N / C), W = new Uint8Array(n * n), O = new Float32Array(n * n);
    for (let z = 0; z < n; z++) for (let x = 0; x < n; x++) W[x + z * n] = H[Math.min(N - 1, x * C + 2) + Math.min(N - 1, z * C + 2) * N] < SEA + .3 ? 1 : 0;
    for (let z = 0; z < n; z++) for (let x = 0; x < n; x++) { let s = 0, own = W[x + z * n]; for (let k = 0; k < 16; k++) { const a = k * .3927, dx = Math.cos(a), dz = Math.sin(a); let q = 0, dry = own ? 0 : 1; for (let r = 1; r <= 15; r++) { const X = Math.round(x + dx * r), Z = Math.round(z + dz * r), w = X < 0 || Z < 0 || X >= n || Z >= n ? 1 : W[X + Z * n]; if (!w && (!dry || r > 2)) break; if (w) { dry = 0; q = r; } } s = s + (q > 12 ? 1 : q * q / 220); } O[x + z * n] = cl(s / 5.2, 0, 1); }
    open = (x, z) => { const u = cl((x - 2) / C, 0, n - 1.001), v = cl((z - 2) / C, 0, n - 1.001), a = Math.floor(u), b = Math.floor(v), p = u - a, q = v - b, i = a + b * n; return (O[i] * (1 - p) + O[i + 1] * p) * (1 - q) + (O[i + n] * (1 - p) + O[i + n + 1] * p) * q; };
  }
  function put(x0, z0, x1, z1) { for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) { const i = x + z * N, o = i * 4, up = H[i] > SEA + .74 ? 1 : -1; D[o] = Math.round(cl((H[i] - LOW) / SPAN, 0, 1) * 255); D[o + 1] = Math.round(cl(((H[i] > L0 ? near[i] : -near[i]) + S0) / SW, 0, 1) * 255); D[o + 2] = Math.round(cl(((H[i] > L1 ? far[i] : -far[i]) + S0) / SW, 0, 1) * 255); const a = up > 0 ? near[i] : far[i]; D[o + 3] = a < 40 ? Math.round(open(x, z) * 255) : 0; } }
  /* called by 031 whenever the light's height map is made: h are the heights of the corners, w to a row. True: the shore's half has to be sent again */
  M.lay = (h, n, w) => {
    const t0 = performance.now(), key = SEED + ':' + n; let x0 = n, z0 = n, x1 = -1, z1 = -1;
    if (N !== n) { N = n; H = new Float32Array(n * n).fill(-99); D = new Uint8Array(n * n * 4); near = new Float32Array(n * n); far = new Float32Array(n * n); openKey = ''; }
    for (let z = 0; z < n; z++) for (let x = 0, i = z * n, j = z * w; x < n; x++, i++, j++) { const a = H[i], b = h[j]; if (Math.abs(a - b) < .01) continue; H[i] = b; if (a > SEA + 3 && b > SEA + 3 || a < SEA - 3 && b < SEA - 3 && a > -90) continue; if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; }
    if (x1 < 0) return false;
    if (openKey !== key) { openKey = key; opens(); x0 = z0 = 0; x1 = z1 = n - 1; }
    const all = x1 - x0 > 90 || z1 - z0 > 90, m = 28; if (all) { x0 = z0 = 0; x1 = z1 = n - 1; M.full++; } else M.part++;
    const X0 = Math.max(0, x0 - 2 * m), Z0 = Math.max(0, z0 - 2 * m), X1 = Math.min(n - 1, x1 + 2 * m), Z1 = Math.min(n - 1, z1 + 2 * m);
    lineOf(near, L0, X0, Z0, X1, Z1); lineOf(far, L1, X0, Z0, X1, Z1); put(Math.max(0, x0 - m), Math.max(0, z0 - m), Math.min(n - 1, x1 + m), Math.min(n - 1, z1 + m)); M.ms = +(performance.now() - t0).toFixed(1); return true; };
  M.data = () => D;
  /* metres from this tide's edge: out at sea above nought, up the beach below it */
  const tideK = () => cl((tideSurf1125() - L0) / (L1 - L0), 0, 1);
  M.out = (x, z) => { if (!D) return 99; const u = cl(x, 0, N - 1.001), v = cl(z, 0, N - 1.001), a = Math.floor(u), b = Math.floor(v), p = u - a, q = v - b, i = a + b * N, k = tideK(), f = j => { const s = H[j] > L0 ? near[j] : -near[j], t = H[j] > L1 ? far[j] : -far[j]; return -(s + (t - s) * k); }; return (f(i) * (1 - p) + f(i + 1) * p) * (1 - q) + (f(i + N) * (1 - p) + f(i + N + 1) * p) * q; };
  M.open = (x, z) => open ? open(x, z) : 0;
  /* the lie of a beach. The ground's corners are the mean of four columns, so a beach came down to the water in quarters of a metre, with a crease along each, and the sea's edge ran in corners like a stair.
     On sand, and on the bed before it, a corner now takes the mean of sixty-four columns, the near ones most. It is the ground itself (naturalCornerY): what is drawn is what is stood on. Worked out once for an
     island, from the ground as it was made; where somebody digs or builds, the four columns are others than they were, and the old rule holds there */
  const B = { y: null, h: null, gen: -1, of: 0 }, KW = [1, 7, 21, 35, 35, 21, 7, 1]; let gen = 0, busy = 0; M.beach = B; M.smooth = true;
  { const was = generate; generate = function () { busy++; try { return was.apply(this, arguments); } finally { busy--; gen++; } }; }
  function beaches() {
    const n = SX, T = terrainHeights; B.gen = gen; B.of = n; if (!B.y || B.y.length !== n * n) { B.y = new Float32Array(n * n); B.h = new Int16Array(n * n); } B.y.fill(-1); B.h.set(T); let k = 0; const R = HH.herShore16 && HH.herShore16.at; /* round her rock the sand stays as low as it was: the sea stands before it, and nobody steps onto it from there (tests/her-rock.cjs) */
    const low = i => T[i] >= SEA - 4 && T[i] <= SEA + 4, soft = (x, z, i) => { const h = T[i]; if (!low(i) || roadT[i] || lotAt[i] > 0) return false; const b = world[IDX(x, h, z)]; return b === SAND || h < SEA && NATB.has(b); };
    for (let z = 4; z < n - 4; z++) for (let x = 4; x < n - 4; x++) { const i = x + z * n; if (!low(i) && !low(i - 1) && !low(i - n) && !low(i - n - 1)) continue;
      /* at the foot of a cliff the corner belongs to the sand: the mean of its sandy columns, and not halfway up the rock (31 Dec 2026) */
      let sn = 0, st = 0, wall = 1e9; for (let c = 0; c < 4; c++) { const j = i - (c & 1) - (c >> 1) * n; if (soft(x - (c & 1), z - (c >> 1), j)) { sn++; st += T[j]; } else wall = Math.min(wall, natCol(x - (c & 1), z - (c >> 1)) && !roadT[j] && !(lotAt[j] > 0) ? T[j] : -9); } if (!sn || sn < 4 && wall < st / sn + 3) continue;
      let m = 0, w = 0; for (let b = 0; b < 8; b++) for (let a = 0; a < 8; a++) { const j = i + a - 4 + (b - 4) * n; if (!low(j)) continue; const q = KW[a] * KW[b]; m += T[j] * q; w += q; } const four = st / sn; const near = R ? cl((Math.hypot(x - R.x, z - R.z) - 2.5) / 3, 0, 1) : 1; B.y[i] = four + (cl(m / w, four - .6, four + .6) - four) * near * near * (3 - 2 * near) + 1; k++; }
    M.corners = k;
  }
  { const was = naturalCornerY; naturalCornerY = function (vx, vz, fb) {
    if (!M.smooth || busy || vx < 4 || vz < 4 || vx >= SX - 4 || vz >= SZ - 4) return was.apply(this, arguments); if (B.gen !== gen || B.of !== SX) beaches(); const i = vx + vz * SX, y = B.y[i]; if (y < 0) return was.apply(this, arguments);
    const T = terrainHeights, H = B.h; return T[i] === H[i] && T[i - 1] === H[i - 1] && T[i - SX] === H[i - SX] && T[i - SX - 1] === H[i - SX - 1] ? y : was.apply(this, arguments); }; }
  /* the four numbers: how high the breakers stand, how far up they run (both in metres of height), the clock in waves, the tide between low and high */
  /* the piece of sea with waves in it: a net that goes with the camera, set down on a fixed raster so that it does not swim. uSrfG: its middle, half its width (nought: there is none), and 1 while it is drawn */
  let net = null, half = 0, G = [0, 0, 0, 0];
  function weave() { const fine = S.phone1202 !== true && (S.quality ?? 1) > 0, c = fine ? .5 : .8, n = fine ? 108 : 64, uv = tileUV(T.water), u = (uv[0] + uv[2]) / 2, v = (uv[1] + uv[3]) / 2, V = [], I = []; half = n * c / 2; M.cell = c;
    for (let z = 0; z <= n; z++) for (let x = 0; x <= n; x++) V.push(x * c - half, SEA + .88, z * c - half, u, v, 1, 0, 1); for (let z = 0; z < n; z++) for (let x = 0; x < n; x++) { const a = x + z * (n + 1), b = a + 1, d = a + n + 1, e = d + 1; I.push(a, d, b, b, d, e); } net = upload(net, V, I); M.fine = fine; }
  /* called by 001 before the flat water is drawn, and after it */
  M.water = (pr, drawM, uw) => { const u = pr.u; if (!u.uSrfG) return; if (!drawM) { G[2] = 0; G[3] = 0; if (M.on && !uw && D && uSrfNear()) { if (!net || M.fine !== (S.phone1202 !== true && (S.quality ?? 1) > 0)) weave(); const q = M.cell * 2; G[0] = Math.round(camEx / q) * q; G[1] = Math.round(camEz / q) * q; G[2] = half; } gl.uniform4f(u.uSrfG, G[0], G[1], G[2], 0); return; }
    if (G[2]) { gl.uniform4f(u.uSrfG, G[0], G[1], G[2], 1); if (u.uSrfT) gl.uniform1f(u.uSrfT, tideOff1125()); gl.depthMask(true); drawM(net); gl.depthMask(false); } gl.uniform4f(u.uSrfG, 0, 0, 0, 0); };
  /* is there a shore within its reach at all? Asked of the map, a few places */
  const uSrfNear = () => { for (let k = 0; k < 9; k++) { const x = camEx + (k % 3 - 1) * half * .66, z = camEz + (Math.floor(k / 3) - 1) * half * .66; const o = M.out(x, z); if (o > -13 && o < 24) return true; /* the map ends 14 m inland and 26 m out */ } return !half; };
  M.net = () => G[2];
  M.frame = u => {
    if (!u.uSrf) return; const now = performance.now() / 1000, dt = M.at ? cl(now - M.at, 0, .25) : 0; M.at = now;
    let s = .4; try { const I = isl119(), x = camEx, z = camEz; s = WEB16.swellAt(cl(x, 2, SX - 3), cl(z, 2, SZ - 3)); } catch (_) {}
    const h = .17 + .40 * cl(s, 0, 1.6), P = 6.2 + 2.6 * cl(s, 0, 1.2); M.h += (h - M.h) * (M.h ? Math.min(1, dt * .2) : 1); M.period += (P - M.period) * Math.min(1, dt * .1); M.up = .12 + M.h * .55; M.clock = M.hold !== null ? M.hold : (M.clock + dt / M.period) % 997;   /* hold: a picture or a test wants the wave to stand still */
    gl.uniform4f(u.uSrf, M.on ? M.h : 0, M.up, M.clock, tideK()); };
  return M;
})();
/* the words both shaders use. SHO: the shore's half of the height map. srD: metres out from this tide's edge. srA: the wave does not reach all of a beach at once. srH: no wave is like the last, and
   its front is made of tongues */
const SHORE16_GLSL = () => `
uniform G9Q vec4 uSrf;
#define SHO16(q) texture2D(uL116Hn,vec2(.5+clamp(((q).x+.5)*uL116HW,.0016,.9984)*.5,((q).y+.5)*uL116HW))
float srD(vec4 s){return 26.-40.*mix(s.g,s.b,uSrf.w);}
float srA(G9Q vec2 p){return g9n(p*.045)*.36+g9n(p*.15+9.)*.12;}
float srH(float k,G9Q vec2 p){float r=g9h(vec2(k,3.7)),g=step(.82,g9h(vec2(floor(k/5.),floor(mod(k,5.)))));return (.42+.38*r+.2*g)*(.72+.56*g9n(p*.33+k*3.17));}
/* the wave at a place d metres out over dw metres of water. e: how much the sea reaches it. wH: how high the water stands there; wS: how steep, away from the shore; wA the foam on its front, wB the foam
   behind it, wC how sheer the rock under it is (there it does not break, it surges), wR the age of the last one */
float wH=0.,wS=0.,wA=0.,wB=0.,wC=0.,wR=0.,wK=0.;
void srWave(G9Q vec2 p,float d,float dw,float e){float ph=uSrf.z+srA(p)+(max(d,0.)+(g9n(p*.9+3.)-.5)*.9+(g9n(p*3.1)-.5)*.30)*.0625,k=floor(ph),fr=ph-k,b=fr*16.,f=16.-b,h=uSrf.x*e*1.5,h0=h*srH(k,p),h1=h*srH(k+1.,p),grow=(1.-smoothstep(6.,20.,d))*smoothstep(-.05,.9,d);
 wC=smoothstep(.9,2.2,dw/max(d,.5));wK=k;wR=fr;
 /* it breaks where the water is about as deep as it is high, and on a steep beach a few steps from the edge */
 float k0=max(1.-smoothstep(.75,1.7,dw/max(h0,.03)),1.-smoothstep(2.+6.*h0,4.+14.*h0,d)),k1=max(1.-smoothstep(.7,1.6,dw/max(h1,.03)),1.-smoothstep(1.5+5.*h1,3.+12.*h1,d));
 /* the back of a wave is long, its face is short: that is what makes it a breaker and not a ripple. Once it has broken it runs on lower, as a step of white water */
 float e0=exp(-b*b*mix(.16,.07,k0)),e1=exp(-f*f*mix(1.3,4.,k1)),a0=h0*(1.-.42*k0),a1=h1*(1.-.42*k1);
 wH=(a0*e0+a1*e1)*grow;wS=(a1*2.*mix(1.3,4.,k1)*f*e1-a0*2.*mix(.16,.07,k0)*b*e0)*grow;
 wA=max(k1*(1.-smoothstep(.12,.46,f)),k0*exp(-b*b*.9))*grow*(1.-wC);wB=max(k0*exp(-b*.19)*.66*(.40+1.2*g9n(p*.8+k*2.3)),exp(-b*.10)*.40*(1.-smoothstep(.3,3.5,d)))*grow*(1.-wC);}
float srStr(G9Q vec2 p){G9Q vec2 i=floor(p);vec2 f=fract(p)-.5;float r=g9h(i),a=r*6.283,o=g9h(i+7.3)-.5;vec2 d=vec2(cos(a),sin(a));float al=dot(f,d),ac=dot(f,vec2(-d.y,d.x))+o*.4+al*al*(r-.5)*2.4;return (1.-smoothstep(.012,.045,abs(ac)))*(1.-smoothstep(.2,.42,abs(al)))*step(.35,g9h(i+2.9));}
float srLace(float t,float cover,float far){return mix(smoothstep(1.02-cover,1.24-cover*.9,t),cover*cover*.6,far);}
`;
/* what the sea does to the ground, from just under its surface to the highest line of the year. In ground() of 038: w the place, c its colour, A and C its maps, sl how steep it is */
const SHORE16_WASH = () => `if(w.y<sea+1.6&&sk<.5&&w.y>sea-.6){
  /* the slope of the whole beach here, out of the height map: each metre square carries one slope of its own, and the wash broke off along their edges in white triangles (fix, 29 Dec) */
  vec2 hs=HN16(w.xz).rg*2.-1.;float hq=dot(hs,hs);sl=min(1.,sqrt(hq/max(1.-hq,.01))*.9);
  vec4 so=SHO16(w.xz);float R=uSrf.y*so.a*(1.-.45*max(0.,C.b*1.992-.996)),soft=smoothstep(.2,.6,max(A.r,A.g)),flat16=1.-smoothstep(.22,.6,sl),below=smoothstep(-.3,.02,w.y-sea);
  /* the wave that is on the sand now, and the one before. fm how high its front stands; it shoots up, hangs, and slides back as a thrown stone would */
  float ph=uSrf.z+srA(w.xz),k=floor(ph),fr=ph-k,u=min(fr*1.39,1.),n1=g9n(w.xz*1.7)-.5,hy=w.y-sea+n1*.05+(g9n(w.xz*7.9+7.)-.5)*.02;
  float r0=R*srH(k,w.xz)+.015,r1=R*srH(k-1.,w.xz)+.015,fm=r0*4.*u*(1.-u),film=smoothstep(-.003,.012,fm-hy);
  float top=max(r1,u<.5?fm:r0),was=1.-smoothstep(top-.012,top+.05,hy),wet=max(film,was);
  /* how long it has lain bare, counted in waves: the shine follows the water down and sinks into the sand */
  float b0=.36+.36*sqrt(max(0.,1.-hy/r0)),b1=.36+.36*sqrt(max(0.,1.-hy/r1)),since=hy<r0&&fr>b0?fr-b0:1.+fr-b1,gls=was*(1.-film)*exp(-since*3.4);
  /* the strip up to the last high water stays damp */
  float damp=(1.-smoothstep(sea+.5,sea+1.05,w.y+n1*.22))*(1.-wet);
  c*=mix(1.,mix(1.,mix(.50,.40,film),wet)*(1.-.34*damp*soft),below);
  c=mix(c,c*.86+vec3(.010,.015,.016)*(.4+.6*uG9Day),film*below);
  gWet=max(film*.8,max(gls*(.35+.65*smoothstep(.3,.62,g9n(w.xz*.55+11.)*.65+sfS(w.xz*.31).a*.45)),.18*damp*smoothstep(.4,.7,g9n(w.xz*.8))))*mix(.45,1.,soft)*smoothstep(-.12,-.02,w.y-sea);
  /* what the last high tides left lying: a broken line of dried weed and seagrass, threads and crumbs of it (brown pools metres wide were here before, 31 Dec) */
  float wl=(w.y+n1*.10+(g9n(w.xz*.33+3.)-.5)*.16-${(SEA + 1.43).toFixed(2)})/(.015+sl*.16),wk=exp(-wl*wl)*soft*step(.04,sl)*smoothstep(.38,.62,g9n(w.xz*.61+5.))*(1.-uG9Gold);
  if(wk>.02){float th=srStr(w.xz*7.)+srStr(w.zx*11.+3.)+srStr(w.xz*17.+8.)*.8,nw=1.-smoothstep(5.,14.,vD);c=mix(c,mix(vec3(.030,.022,.015),vec3(.085,.066,.040),g9h(floor(w.xz*7.))),clamp(mix(.34,th,nw),0.,1.)*min(1.,wk*1.5)*.85);}
  /* foam: thick and white on the front as it runs up, torn to lace behind it, and carried along by the water, not lying still on the sand. When it turns, a thin line of bubbles stays where it stood */
  float e=max(fm-hy,0.),ew=.014+sl*.26,rs=1.-smoothstep(.34,.60,u),fo=0.,cv=film*flat16*max(exp(-e/ew)*mix(.46,1.06,rs),exp(-e/(ew*7.))*mix(.34,.76,rs)*(.55+.9*g9n(w.xz*.9+k*1.7)))*smoothstep(.0,.05,r0);
  cv=max(cv,exp(-abs(hy-r0)/(.003+sl*.026))*step(.5,u)*exp(-(fr-.36)*5.)*.7*flat16*soft);cv*=smoothstep(-.30,.0,w.y-sea);
  if(cv>.02){vec2 dn=hs/max(sqrt(hq),.02);G9Q vec2 fp=w.xz+dn*min(fm/max(sl,.07),3.5);float nw=1.-smoothstep(4.,16.,vD);fo=srLace(sfV(fp*.61).a*mix(.5,.30,nw)+sfV(fp*1.63+.3).a*.32+sfV(fp*4.1).a*.18+(nw>.01?sfV(fp*11.).a*.20*nw:0.),min(cv,1.08),smoothstep(16.,60.,vD));}
  c=mix(c,mix(vec3(.17,.125,.085),vec3(.60,.625,.61),uG9Day)*(.55+.55*smoothstep(.2,.8,sfV(w.xz*3.3).b*.5+min(cv,1.)*.5)),fo*.92);gWet*=1.-fo;}`;
/* what it does to the water: in g9water of 055zzzzz2, before the light is worked out. sl the slope of the water, dw how deep it is, D how far off. Leaves: sf16 the breakers' foam, ed16 nought at the very edge,
   srg16 how much of the surf round rocks is up just now */
const SHORE16_SEA = () => `float sf16=0.,ed16=1.,srg16=.5,sfl16=0.;if(salt>.5){float d=srD(so16),in16=max(abs(p.x-uSrfG.x),abs(p.z-uSrfG.y));bool mine=uSrfG.z>0.&&in16<uSrfG.z&&d<20.5&&so16.a>.01;
  if(uSrfG.w>.5?!mine:mine)discard;   /* the piece with the waves in it, and the flat sea round it: each place is drawn by one of them */
  if(so16.a>.01){ed16=smoothstep(.0,.085,dw+(g9n(p.xz*2.7)-.5)*.03);
  if(d<24.&&D<170.){vec2 nd=vec2(srD(SHO16(p.xz+vec2(.8,0.))),srD(SHO16(p.xz+vec2(0.,.8))))-d;nd/=max(length(nd),.05);
   srWave(p.xz,d,p.y-hb16-(uSrfG.w>.5?vSrf:0.),so16.a*(1.-.45*lee));sl+=nd*wS*(1.-smoothstep(60.,150.,D));
   float cv=max(wA*1.02,wB);srg16=mix(.28,.35+.75*exp(-wR*3.2),wC);cv=max(cv,wC*(exp(-d*(.8+1.6*wR))*(1.05-.65*wR))*so16.a*min(1.,uSrf.x*2.4));
   if(cv>.02){G9Q vec2 fp=p.xz-nd*wR*5.6;float nw=1.-smoothstep(5.,22.,D),web=sfV(fp*.47).a*mix(.50,.36,nw)+sfV(fp*1.31+.3).a*.32+sfV(fp*3.7).a*.18+(nw>.01?sfV(fp*9.3).a*.14*nw:0.);sf16=srLace(web,min(cv,1.12),smoothstep(30.,110.,D));
    /* white water is heaped and full of holes: its thick parts are bright, its thin ones let the sea through */float fb=sfV(fp*2.1+.17).b*.55+sfV(fp*5.9).b*.45;sfl16=mix(.44,.98,smoothstep(.30,.95,web*.75+wA*.12+(fb-.4)*.9))*(1.+clamp(-dot(nd,L116Ld.xz)*wS*.5,-.4,.3));}}
  }}`;
/* the same wave for the corners of the piece of sea that is drawn with waves in it: the vertex shader of 038's program */
const SHORE16_VERT = () => ({ head: `
#define G9Q highp
uniform sampler2D uL116Hn;uniform mediump float uL116HW;uniform highp vec4 uSrfG;uniform float uSrfT;varying float vSrf;
float g9h(G9Q vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float g9n(G9Q vec2 p){G9Q vec2 i=floor(p);vec2 f=fract(p);f=f*f*(3.-2.*f);return mix(mix(g9h(i),g9h(i+vec2(1.,0.)),f.x),mix(g9h(i+vec2(0.,1.)),g9h(i+vec2(1.,1.)),f.x),f.y);}
${SHORE16_GLSL()}
`, body: `vec3 P16=aPos;vSrf=0.;if(uSrfG.w>.5){P16.xz+=uSrfG.xy;vec4 s16=SHO16(P16.xz);float d16=srD(s16),edge=1.-smoothstep(.72,.98,max(abs(aPos.x),abs(aPos.z))/uSrfG.z);if(s16.a>.01&&d16<21.&&d16>-.5){srWave(P16.xz,d16,max(0.,P16.y+uSrfT-(s16.r*5.1+${(SEA - 2.6).toFixed(1)})),s16.a);vSrf=(wH+wA*(g9n(P16.xz*2.6+uSrf.z*9.)-.45)*.10)*edge;}P16.y+=vSrf;}` });
/* ===================== [SHORE 16] END ===================== */
