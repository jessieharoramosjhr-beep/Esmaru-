/* ===================== [BATS 16] BEGIN · owner claude1 · HH.bats16 =====================
   The bats of the lava tubes under parts 9 and 10 of the map (work sheet 99).

   Jessie, 31 Dec 2026: "So also research the animals that are in there, if there's plants in there, like what it would look like, that type of thing."

   Which bat, and how it lives (sources and gaps: docs/research/CAVE-LIFE.md):
     who          [S] the Canary long-eared bat, Plecotus teneriffae: Tenerife, La Palma, El Hierro and nowhere else. Forearm 40 to 46 mm, about 9 g, ears up to 40 mm. Long grey or brown fur, the belly paler than the back.
     where        [S] almost only under the ground: caves, lava tubes, galleries; alone or a few together. So two or three places in these tubes and one to three at each, never a swarm.
     asleep       [photographs] it hangs by its feet with the wings laid along its sides. The long ears are folded back under the wings and only their inner lobes stand out, like two small horns.
     flight       [S] slow, fluttering and low, close to the bushes, with glides, and it can stand in the air; agile where there is little room.
     people       [G] no source says how it answers to a torch. Here: light or a step close by wakes it; it shivers for a second or two, lets go, and flies. By day deeper into the dark, by night out at the mouth, and if you stand
                  in the way, past your head. Whoever scares them off early warns the Pale who rest at the mouth they come out of.
     a sign       [G] no bats at a mouth means somebody lives there: they hang further in, beyond the last of the Pale (055zzzzzzzzk8).
   Hooks: CAVEROCK16 (the rock as it is seen: field, floorAt, its lamps), HH.deep16.inCave, CAVES16.tubes, chambers and mouths, HH.paleMouths16, drawBPOverlay.
   Performance: two meshes of under 900 corners; nine bats at most, in fixed arrays; thought about ten times a second and only within 26 m; nothing new per picture. Saves: nothing.
   Off: ?bats=off. Test: tests/bats.cjs */
HH.bats16 = (() => {
  const M = { on: !/[?&]bats=off\b/.test(location.search) && typeof CAVES16 !== 'undefined' && typeof CAVEROCK16 !== 'undefined' && !!HH.deep16, err: null, spots: [], gen: -1, drawn: 0, woke: 0, past: 0, dusk: 0 }; if (!M.on) return M;
  const bad = (w, e) => { if (!M.err) M.err = w + ' ' + String(e && e.stack || e).slice(0, 400); }, { sin, cos, min, max, hypot, abs, sqrt, floor, random: rnd } = Math, TW = 6.28318, h = (a, b, c) => hash81(a, b, c), C = () => CAVEROCK16, cl = (v, a, b) => v < a ? a : v > b ? b : v;

  /* ============================ shapes, in millimetres ============================ */
  /* corners: place 3, normal 3, part, tone. Parts: 0 fur, 1 bare skin, 2 ear, 3 wing (moved by the beat) */
  function tube(o, I, pts, seg, part, tone, flat = 1) { const b0 = o.length / 8; for (let i = 0; i < pts.length; i++) { const p = pts[i], a = pts[max(0, i - 1)], c = pts[min(pts.length - 1, i + 1)], tx = c[0] - a[0], ty = c[1] - a[1], tz = c[2] - a[2], tl = hypot(tx, ty, tz) || 1; let ux = tz / tl, uz = -tx / tl, ul = hypot(ux, uz); if (ul < .1) { ux = 1; uz = 0; ul = 1; } ux /= ul; uz /= ul; const vx = ty / tl * uz, vy = tz / tl * ux - tx / tl * uz, vz = -ty / tl * ux;
      for (let k = 0; k <= seg; k++) { const t = k / seg * TW, ca = cos(t), sa = sin(t), r = p[3], r2 = (p[4] ?? p[3]) * flat; o.push(p[0] + ux * ca * r + vx * sa * r2, p[1] + vy * sa * r2, p[2] + uz * ca * r + vz * sa * r2); const nx = ux * ca / r + vx * sa / r2, ny = vy * sa / r2, nz = uz * ca / r + vz * sa / r2, nl = hypot(nx, ny, nz) || 1; o.push(nx / nl, ny / nl, nz / nl, part, typeof tone === 'function' ? tone(i / (pts.length - 1), k / seg) : tone); } }
    for (let i = 0; i + 1 < pts.length; i++) for (let k = 0; k < seg; k++) { const a = b0 + i * (seg + 1) + k; I.push(a, a + 1, a + seg + 2, a, a + seg + 2, a + seg + 1); } }
  /* a thin sheet over a grid of points */
  function sheet(o, I, G, part, tone) { const b0 = o.length / 8, R = G.length, K = G[0].length; for (let i = 0; i < R; i++) for (let k = 0; k < K; k++) { const p = G[i][k], a = G[min(R - 1, i + 1)][k], b = G[max(0, i - 1)][k], c = G[i][min(K - 1, k + 1)], d = G[i][max(0, k - 1)], ux = a[0] - b[0], uy = a[1] - b[1], uz = a[2] - b[2], vx = c[0] - d[0], vy = c[1] - d[1], vz = c[2] - d[2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = hypot(nx, ny, nz) || 1; o.push(p[0], p[1], p[2], nx / l, ny / l, nz / l, part, tone(i / (R - 1), k / (K - 1))); }
    for (let i = 0; i + 1 < R; i++) for (let k = 0; k + 1 < K; k++) { const a = b0 + i * K + k; I.push(a, a + 1, a + K + 1, a, a + K + 1, a + K); } }
  /* asleep: the feet at 0, the head down at -66, the belly toward +z. The wings lie along the sides, wrist beside the head, elbow beside the hip */
  function asleep() { const o = [], I = [];
    tube(o, I, [[0, -5, 0, 1.5], [0, -9, 0, 5.5, 4.5], [0, -17, .6, 8.8, 7.6], [0, -27, 1, 10.2, 9], [0, -38, .8, 10, 8.8], [0, -45, .4, 7.6, 7], [0, -50, .8, 7.4, 7], [0, -55, 2, 7.1, 6.6], [0, -60, 4.4, 4.9, 4.4], [0, -64, 6.6, 3.1, 2.8], [0, -66, 7.6, 1.2, 1.1]], 14, 0, (t, k) => .78 + .5 * max(0, sin(k * TW)) * (t < .45 ? 1 : t < .65 ? .35 : .12));
    /* the face, tipped up over the belly: a bare dark muzzle with a swelling on each side of it, the nostrils on top, the eyes small and black in front of the ears */
    tube(o, I, [[0, -60.5, 5.2, 3.0, 2.9], [0, -64.2, 7.4, 2.5, 2.2], [0, -66.6, 8.6, 1.7, 1.5], [0, -67.4, 9.0, .5, .5]], 9, 1, 1.05);
    for (let s = -1; s <= 1; s += 2) { tube(o, I, [[s * 1.7, -61.4, 7.6, .4], [s * 2.0, -63, 8.4, 1.25], [s * 1.7, -65, 9.0, 1.1], [s * 1.3, -66.6, 9.2, .3]], 6, 1, 1.35); tube(o, I, [[s * .8, -66.8, 9.7, .15], [s * .8, -67.0, 10.0, .42], [s * .8, -67.2, 10.2, .1]], 5, 1, .12); tube(o, I, [[s * 3.9, -58.2, 7.2, .2], [s * 4.1, -58.8, 7.7, 1.0], [s * 4.1, -59.5, 7.9, 1.0], [s * 3.9, -60.2, 7.7, .2]], 6, 1, .12); }
    for (let s = -1; s <= 1; s += 2) {
      tube(o, I, [[s * 3.5, 0, -1, .5], [s * 3.9, -4, -.6, .9], [s * 4.6, -9, 0, 1.6]], 6, 1, .8); for (let t = 0; t < 4; t++) tube(o, I, [[s * 3.5 + (t - 1.5) * .7, .9, -2.3 + .3 * t, .22], [s * 3.5 + (t - 1.5) * .8, -.3, 1.0, .42]], 4, 1, .7);
      /* the folded wing: the forearm in front, the fingers behind it in a bundle, the skin in pleats between */
      tube(o, I, [[s * 8.5, -11, 1.2, 1.5], [s * 10.6, -20, 2.4, 1.9], [s * 11.2, -33, 2.8, 1.7], [s * 10.2, -46, 3, 1.6], [s * 9.2, -53, 3.2, 1.9], [s * 8.8, -55.5, 3.4, .8]], 7, 1, 1.15);
      for (let f = 0; f < 4; f++) tube(o, I, [[s * 9.2, -53, 2.4 - f, .8], [s * (11.4 + .25 * f), -38, .6 - 1.9 * f, .95], [s * (10.4 - .5 * f), -21, -.6 - 2.1 * f, .8], [s * (6.4 - 1.1 * f), -4 - 1.5 * f, -1.6 - 1.2 * f, .3]], 5, 1, .72 + .16 * (f % 2));
      /* the ear folded back along the side under the wing, rolled like a ram's horn; the inner lobe stands out below the head */
      tube(o, I, [[s * 4.2, -57.5, -1.2, 2.3, 1.4], [s * 7.0, -60, -3.6, 2.7, 1.5], [s * 9.6, -57, -5.4, 2.5, 1.4], [s * 10.6, -50, -5.6, 2.1, 1.2], [s * 10.4, -41, -4.8, 1.6, .9], [s * 9.8, -34, -4.2, .6, .4]], 8, 2, (t, k) => 1.1 - .35 * abs(((t * 12) % 1) - .5) * 2);
      tube(o, I, [[s * 3.6, -58, .4, 1.5, .7], [s * 4.8, -64, .2, 1.4, .6], [s * 5.6, -70, -.6, .9, .45], [s * 6.1, -74, -1.3, .25, .2]], 6, 2, 1.25); }
    return [o, I]; }
  /* in the air: looks along +z. Ears up and forward; the wings in two parts that bend at the wrist, the tail's skin between the legs */
  function awing() { const o = [], I = [];
    tube(o, I, [[0, 0, -24, 1.2], [0, .2, -20, 4.6], [0, .6, -11, 8.2, 7.4], [0, 1, 0, 9.6, 8.6], [0, 1.2, 11, 9, 8.2], [0, 1.6, 17, 7.2, 6.8], [0, 2.2, 22, 7, 6.6], [0, 1.6, 27, 5.2, 4.6], [0, .6, 31, 3, 2.7], [0, .2, 33, 1, 1]], 14, 0, (t, k) => .78 + .5 * max(0, -sin(k * TW)) * (t < .8 ? 1 : .2));
    for (let s = -1; s <= 1; s += 2) {
      /* an ear as long as the body: a spoon of thin skin with folds across it */ { const G = []; for (let i = 0; i <= 8; i++) { const t = i / 8, w = 7.4 * sqrt(max(0, sin(Math.PI * (.10 + .84 * t)))), R = []; for (let k = 0; k <= 4; k++) { const q = k / 2 - 1; R.push([s * (4.2 + 7 * t) + q * w, 6 + 32 * t, 21 + 7 * t - 3.2 * (1 - q * q) * (1 - .4 * t)]); } G.push(R); } sheet(o, I, G, 2, (t, k) => 1.05 - .30 * (((t * 11) % 1) > .7 ? 1 : 0) + .2 * t); }
      tube(o, I, [[s * 4.6, 5, 23, 1.3, .6], [s * 5.4, 11, 25, 1.3, .5], [s * 6, 18, 27, .3, .2]], 5, 2, 1.2);
      /* wing: along the span (0 the flank, 40 the wrist, 128 the tip) the front edge and the hind edge */
      { const SP = [0, 10, 22, 34, 44, 58, 74, 92, 110, 122, 128], FR = [14, 18, 22, 25, 26, 22, 15, 5, -7, -17, -24], HI = [-20, -24, -25, -24, -28, -33, -34, -35, -34, -30, -26], G = []; for (let i = 0; i < SP.length; i++) { const R = []; for (let k = 0; k <= 5; k++) { const t = k / 5; R.push([s * (6 + SP[i]), 2 + 4.5 * sin(Math.PI * t) * (1 - SP[i] / 180), FR[i] + (HI[i] - FR[i]) * t]); } G.push(R); } sheet(o, I, G, 3, (t, k) => 1 - .18 * k); }
      tube(o, I, [[s * 5, 2, 10, 2], [s * 20, 3, 15, 1.7], [s * 34, 3, 24, 1.5], [s * 48, 3, 26, 1.5]], 6, 3, 1.5); for (let f = 0; f < 4; f++) { const e = [[128, -24], [104, -35], [74, -34], [46, -29]][f]; tube(o, I, [[s * 48, 3.2, 25, 1.0], [s * (48 + (e[0] - 42) * .5), 4.6, 25 + (e[1] - 25) * .42, .7], [s * (6 + e[0]), 2.2, e[1], .25]], 4, 3, 1.35); } }
    { const G = []; for (let i = 0; i <= 4; i++) { const t = i / 4, R = []; for (let k = 0; k <= 4; k++) { const q = k / 2 - 1; R.push([q * (13 - 9 * t), .2 - 3 * t, -18 - 34 * t + 5 * q * q * (1 - t)]); } G.push(R); } sheet(o, I, G, 1, () => 1); }
    return [o, I]; }
  const buf = ([o, I]) => { const vb = gl.createBuffer(), ib = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(o), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(I), gl.STATIC_DRAW); return { vb, ib, n: I.length, c: o.length / 8 }; };

  /* the lamps as on the rock (055zzs); uSky: what the evening sky gives outside */
  let pr = null, BA = null, BF = null;
  const prog = () => pr || (pr = mkProg(`attribute vec3 aPos;attribute vec3 aNor;attribute vec2 aK;uniform mat4 uVP;uniform vec4 uAt;uniform vec3 uX,uY,uZ;uniform vec4 uMv;varying highp vec3 vP;varying vec3 vN;varying vec3 vL;varying vec2 vK;
void main(){vec3 q=aPos,n=aNor;/* the beat: the arm goes first, the hand follows a little later and is drawn in on the way up */
if(aK.x>2.5){float s=sign(q.x),a=abs(q.x)-6.,r=clamp(a,0.,40.),e=max(a-40.,0.)*(1.-uMv.z),c0=cos(uMv.x),s0=sin(uMv.x),c1=cos(uMv.y),s1=sin(uMv.y);float b=step(40.,a);q.x=s*(6.+r*c0+e*c1);q.y+=r*s0+e*s1;float cc=mix(c0,c1,b),ss=mix(s0,s1,b);n=vec3(n.x*cc-s*n.y*ss,n.y*cc+s*n.x*ss,n.z);}
else if(uMv.w>0.){/* asleep: breath in the flanks, and the shiver before it lets go */float w=clamp(-q.y*.03,0.,1.);q.x+=sin(uMv.w*31.)*uMv.z*w*1.4;q.xz*=1.+.018*sin(uMv.w*1.7)*w;}
q*=uAt.w;vL=aPos;vP=uAt.xyz+uX*q.x+uY*q.y+uZ*q.z;vN=uX*n.x+uY*n.y+uZ*n.z;vK=aK;gl_Position=uVP*vec4(vP,1.);}`,
`precision highp float;/* nolight116 */varying highp vec3 vP;varying vec3 vN;varying vec3 vL;varying vec2 vK;uniform vec3 uSky;uniform vec4 uPL[8],uPC[8];uniform float uNL;uniform vec3 uCam;
vec3 film(vec3 c,float d){c=c/(c+vec3(.80))*1.55;c*=c*.35+.72;return pow(max(c,0.),vec3(.4545));}
vec3 lamps(vec3 p,vec3 n,vec3 V,float thin,float gl,out vec3 sp){vec3 L=vec3(.006)+uSky*(.55+.45*n.y);sp=vec3(0.);for(int i=0;i<8;i++){if(float(i)>=uNL)break;vec3 d=uPL[i].xyz-p;float r=length(d),k=clamp(1.-r/(uPL[i].w*2.6),0.,1.);if(k<=0.)continue;vec3 l=d/r,c=uPC[i].rgb*k*2.5/(1.+.15*r*r);float g=dot(n,l);/* thin skin lets the torch through from behind */L+=c*(max(g,0.)*(1.-thin*.5)+thin*max(.30-.55*g,0.)+.11);sp+=c*pow(max(dot(n,normalize(l+V)),0.),26.)*gl;}return L;}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 a=vec4(0.,1.,57.,58.)+dot(i.xy,vec2(1.,57.))+i.z*113.;vec4 s0=fract(sin(a)*437.58),s1=fract(sin(a+113.)*437.58);vec4 m=mix(s0,s1,f.z);vec2 k=mix(m.xz,m.yw,f.x);return mix(k.x,k.y,f.y);}
void main(){vec3 V=uCam-vP;float D=length(V);V/=D;vec3 n=normalize(vN);if(vK.x>.5&&dot(n,V)<0.)n=-n;vec3 s,c;float thin,gl=0.;
if(vK.x<.5){/* fur: fine strokes along the body, dark at the root and pale at the tip; brown-grey above, paler below */float st=n3(vec3(vL.x*2.6,vL.y*.55,vL.z*.55)*1.3),b=clamp((vK.y-.78)*2.,0.,1.);c=mix(vec3(.070,.052,.039),vec3(.200,.165,.130),b)*(.55+.80*st);n=normalize(n+(st-.5)*.7*vec3(1.,.2,.4));thin=.25+.3*pow(1.-max(dot(n,V),0.),3.);}
else if(vK.x<1.5){c=vec3(.072,.053,.046)*vK.y*(.8+.4*n3(vL*.9));thin=vK.y<.2?0.:.3;gl=vK.y<.2?1.4:.10;}
else if(vK.x<2.5){c=vec3(.175,.118,.092)*vK.y*(.85+.3*n3(vL*.7));thin=.85;gl=.06;}
else{float v=n3(vL*vec3(.35,1.,.5));c=vec3(.085,.060,.052)*vK.y*(.75+.5*v);thin=.9;gl=.08;}
vec3 L=lamps(vP,n,V,thin,gl,s);gl_FragColor=vec4(film(c*L+s*.6,D),1.);}`));

  /* ============================ where they hang ============================ */
  const NB = 9, ST = new Int8Array(NB), SPOT = new Int8Array(NB).fill(-1), X = new Float32Array(NB), Y = new Float32Array(NB), Z = new Float32Array(NB), VX = new Float32Array(NB), VY = new Float32Array(NB), VZ = new Float32Array(NB), HX = new Float32Array(NB), HY = new Float32Array(NB), HZ = new Float32Array(NB), YAW = new Float32Array(NB), SC = new Float32Array(NB), PH = new Float32Array(NB), T = new Float32Array(NB), GL = new Float32Array(NB), GOAL = new Int16Array(NB), WAY = new Int8Array(NB), NEARP = new Uint8Array(NB);
  const HANG = 0, STIR = 1, FLY = 2, GONE = 3, DUSK = 4; let count = 0, trails = [], doors = [];
  const inside = (x, y, z) => HH.deep16.inCave(x, y, z) >= 0;
  /* the rock right over a place, or NaN */
  function roof(x, f, z) { let y = f + 1.3; if (!inside(x, y, z)) return NaN; while (y < f + 9) { if (C().field(x, y, z) > .5) { let a = y - .1, b = y; for (let q = 0; q < 5; q++) { const m = (a + b) / 2; if (C().field(x, m, z) > .5) b = m; else a = m; } return b; } y += .1; } return NaN; }
  function lay() {
    M.spots.length = 0; count = 0; trails = []; doors = []; const t = CAVES16.tubes || [], R = CAVES16.chambers || [], far = (x, z) => { let d = 1e9; for (const m of CAVES16.mouths || []) d = min(d, hypot(m.x + .5 - x, m.z + .5 - z)); return d; };
    for (const q of t) if (q.pts && q.pts.length > 3) trails.push(q.pts.map(p => [p[0] + .5, p[2], p[1] + .5])); if (!trails.length) return;
    for (const m of CAVES16.mouths || []) doors.push([m.x + .5, m.f, m.z + .5]);
    /* beyond the last of the Pale, where the roof comes down toward the wall: out of reach, and low enough to be seen by a torch */
    const want = []; trails.forEach((p, i) => { for (let k = 1; k < p.length - 1; k++) { const [x, f, z] = p[k], d = far(x, z); if (d > 13) want.push([x, f, z, i, h(floor(x), floor(z), 61) + (d < 30 ? .25 : 0)]); } }); for (const c of R) if (far(c.x, c.z) > 13) for (let k = 0; k < 3; k++) { const a = h(c.x, k, 62) * TW; want.push([c.x + .5 + cos(a) * c.rx * .5, c.f, c.z + .5 + sin(a) * c.rz * .5, -1, .35 + h(c.z, k, 63)]); } want.sort((a, b) => b[4] - a[4]);
    for (const w of want) { if (M.spots.length >= 4 || count >= NB) break; if (M.spots.some(s => hypot(s.x - w[0], s.z - w[2]) < 15)) continue; let best = null; for (let k = 0; k < 60; k++) { const a = k * 2.4, r = 3.4 * sqrt(k / 60), x = w[0] + cos(a) * r, z = w[2] + sin(a) * r, y = roof(x, w[1], z); if (y !== y || y - w[1] < 2.5 || y - w[1] > 5.5) continue; const g = C().floorAt(x, w[1] + 1.1, z); if (g == null || y - g < 2.4) continue; /* hanging free: nothing at its sides */ if (C().field(x + .1, y - .12, z) > .5 || C().field(x - .1, y - .12, z) > .5 || C().field(x, y - .12, z + .1) > .5 || C().field(x, y - .12, z - .1) > .5) continue; if (!best || y < best[1]) best = [x, y, z]; } if (!best) continue;
      const n = 1 + floor(h(floor(w[0]), floor(w[2]), 64) * 2.99), s = { x: best[0], y: best[1], z: best[2], f: w[1], n: 0, first: count, back: 0 }; const a0 = h(floor(w[0]), 3, 65) * TW; for (let i = 0; i < n && count < NB; i++) { const a = a0 + i * 2.2, r = i ? .055 + .03 * h(i, floor(w[0]), 66) : 0, x = s.x + cos(a) * r, z = s.z + sin(a) * r, y = roof(x, w[1], z); if (y !== y || abs(y - s.y) > .2) continue; const b = count++; SPOT[b] = M.spots.length; HX[b] = x; HY[b] = y + .004; HZ[b] = z; YAW[b] = a0 + (h(i, 5, 67) - .5) * 1.4; SC[b] = .94 + .12 * h(i, floor(w[2]), 68); ST[b] = HANG; X[b] = x; Y[b] = HY[b]; Z[b] = z; T[b] = h(i, 9, 69) * 40; s.n++; } if (s.n) M.spots.push(s); }
  }

  /* ============================ what they do ============================ */
  const g3 = new Float32Array(3), night = () => { try { return phNight(); } catch (_) { return isNight(); } }, duskNow = () => { const t = tod; return t > .755 && t < .815; };
  function away(x, y, z) { const e = .16, f = C().field; g3[0] = f(x - e, y, z) - f(x + e, y, z); g3[1] = f(x, y - e, z) - f(x, y + e, z); g3[2] = f(x, y, z - e) - f(x, y, z + e); const l = hypot(g3[0], g3[1], g3[2]); if (l > 1e-5) { g3[0] /= l; g3[1] /= l; g3[2] /= l; } }
  const lampOn = (x, y, z) => { const A = C().PL, B = C().PC, n = C().lights; let s = 0; for (let i = 0; i < n; i++) { const o = i * 4, r = hypot(A[o] - x, A[o + 1] - y, A[o + 2] - z), k = max(0, 1 - r / (A[o + 3] * 2.6)); s += (B[o] + B[o + 1] + B[o + 2]) * k / (1 + .15 * r * r); } return s; };
  /* the passage it is in, which way along it, and how far it has come */
  function start(i) { let bt = 0, bk = 0, bd = 1e9; for (let t = 0; t < trails.length; t++) for (let k = 0; k < trails[t].length; k++) { const p = trails[t][k], d = hypot(p[0] - X[i], p[2] - Z[i]) + abs(p[1] - Y[i]) * .3; if (d < bd) { bd = d; bt = t; bk = k; } } const p = trails[bt], e = [0, p.length - 1].map(k => { let d = 1e9; for (const q of doors) d = min(d, hypot(q[0] - p[k][0], q[2] - p[k][2])); return d; }), out = e[1] <= e[0] ? 1 : -1; WAY[i] = night() ? out : -out; GOAL[i] = bk; T[i] = 0; i % 2 || (GOAL[i] = cl(bk - WAY[i], 0, p.length - 1)); TR[i] = bt; }
  const TR = new Int8Array(NB);
  function wake(i, why) { if (ST[i] !== HANG) return; ST[i] = STIR; T[i] = .7 + rnd() * 1.5; M.woke++; M.why = why; const s = SPOT[i]; for (let j = 0; j < count; j++) if (j !== i && SPOT[j] === s && ST[j] === HANG) { ST[j] = STIR; T[j] = 1 + rnd() * 2; } }
  function think(dt) {
    const dusk = duskNow(), nt = night();
    for (let i = 0; i < count; i++) { const dx = HX[i] - P.x, dz = HZ[i] - P.z, dh = hypot(dx, dz, HY[i] - P.y - 1);
      if (ST[i] === HANG) { if (dusk || nt) { /* gone out to hunt, when nobody looks */ if (dh > 12) { ST[i] = GONE; T[i] = 0; } } else if (dh < 9 && inside(P.x, P.y + 1, P.z)) { const l = lampOn(HX[i], HY[i] - .05, HZ[i]), loud = P.sprint || hypot(P.vx || 0, P.vz || 0) > 2.6 && !CB.crouch; if (rnd() < dt * (l > 1.1 ? .55 : l > .45 ? .12 : 0) || dh < 2.1 && rnd() < dt * .5 || loud && dh < 4.5 && rnd() < dt * .6) wake(i, l > .45 ? 'light' : 'step'); } }
      else if (ST[i] === GONE) { T[i] += dt; const back = !dusk && !nt && T[i] > 90 && dh > 20; if (back) { ST[i] = HANG; X[i] = HX[i]; Y[i] = HY[i]; Z[i] = HZ[i]; } } }
    /* the evening: for a while they hunt moths low over the bushes before the mouth they live behind */
    if (dusk && doors.length) { let d = null, bd = 42; for (const q of doors) { const e = hypot(q[0] - P.x, q[2] - P.z); if (e < bd) { bd = e; d = q; } } if (d && !inside(P.x, P.y + 1, P.z)) for (let i = 0; i < min(3, count); i++) if (ST[i] === GONE && rnd() < dt * .35) { const a = rnd() * TW, r = 4 + rnd() * 8, x = d[0] + cos(a) * r, z = d[2] + sin(a) * r, g = HH.rooted16 ? HH.rooted16.at(x, z) : NaN; if (g !== g || frusSphere(x, g + 2.5, z, .6) && hypot(x - camEx, z - camEz) < 14 || inside(x, g + 1, z)) continue; ST[i] = DUSK; X[i] = x; Y[i] = g + 2 + rnd() * 2; Z[i] = z; VX[i] = cos(a) * 2; VZ[i] = sin(a) * 2; VY[i] = 0; GOAL[i] = doors.indexOf(d); T[i] = 20 + rnd() * 30; M.dusk++; } }
  }
  function fly(i, dt) {
    /* where to: the next point of the passage, a good way up in it */
    T[i] += dt; const p = trails[TR[i]]; let gx, gy, gz; { let q = p[GOAL[i]]; if (hypot(q[0] - X[i], q[2] - Z[i]) < 1.5) { const n = GOAL[i] + WAY[i]; if (n < 0 || n >= p.length) { if (hypot(X[i] - P.x, Z[i] - P.z) > 9 || T[i] > 25) { ST[i] = GONE; T[i] = 0; return; } /* the end, and somebody still there: round and back a little */ GOAL[i] = cl(GOAL[i] - WAY[i] * 3, 0, p.length - 1); } else GOAL[i] = n; q = p[GOAL[i]]; } gx = q[0]; gy = q[1] + 1.75 + .5 * sin(T[i] * 1.3 + i * 2); gz = q[2]; }
    if (T[i] > 45 && hypot(X[i] - P.x, Z[i] - P.z) > 12) { ST[i] = GONE; T[i] = 0; return; }
    const dx = gx - X[i], dy = gy - Y[i], dz = gz - Z[i], l = hypot(dx, dy, dz) || 1, v = 3.1 + .7 * sin(T[i] * .9 + i); let ax = dx / l * v - VX[i], ay = dy / l * v - VY[i], az = dz / l * v - VZ[i]; /* never straight: it flutters to and fro */ const w = 1.7; ax += sin(T[i] * 3.1 + i * 4) * w; az += cos(T[i] * 2.7 + i * 3) * w; ay += sin(T[i] * 4.3 + i) * .8; VX[i] += ax * dt * 3.2; VY[i] += ay * dt * 3.2; VZ[i] += az * dt * 3.2;
    /* rock ahead, a head in the way */
    const sp = hypot(VX[i], VY[i], VZ[i]) || 1, look = .45, f = C().field(X[i] + VX[i] / sp * look, Y[i] + VY[i] / sp * look, Z[i] + VZ[i] / sp * look); if (f > .22) { away(X[i] + VX[i] / sp * look, Y[i] + VY[i] / sp * look, Z[i] + VZ[i] / sp * look); const k = (f - .22) * 26 * dt * 3; VX[i] += g3[0] * k; VY[i] += g3[1] * k; VZ[i] += g3[2] * k; }
    const hx = X[i] - P.x, hy = Y[i] - P.y - 1.55, hz = Z[i] - P.z, hd = hypot(hx, hy, hz); if (hd < .8) { const k = (.8 - hd) * 46 * dt; VX[i] += hx / (hd || 1) * k; VY[i] += (hy / (hd || 1) + .6) * k; VZ[i] += hz / (hd || 1) * k; } if (hd < 1.6 && !NEARP[i]) { NEARP[i] = 1; M.past++; }
    const nx = X[i] + VX[i] * dt, ny = Y[i] + VY[i] * dt, nz = Z[i] + VZ[i] * dt; if (C().field(nx, ny, nz) > .46) { away(nx, ny, nz); VX[i] = g3[0] * 1.6; VY[i] = g3[1] * 1.6; VZ[i] = g3[2] * 1.6; } else { X[i] = nx; Y[i] = ny; Z[i] = nz; }
    /* out over those who rest at the mouth: they know what it means */
    if (!night() && WAY[i] !== 0) { const q = HH.paleMouths16; if (q && q.rouseAt && hypot(X[i] - P.x, Z[i] - P.z) > 4) q.rouseAt(X[i], Y[i], Z[i], 2.4, 'bats'); }
  }
  function hunt(i, dt) {
    const d = doors[GOAL[i]]; T[i] -= dt; if (!d || T[i] < 0 && (!frusSphere(X[i], Y[i], Z[i], .3) || hypot(X[i] - camEx, Z[i] - camEz) > 26) || !duskNow()) { if (!frusSphere(X[i], Y[i], Z[i], .3) || T[i] < -25) { ST[i] = GONE; T[i] = 0; return; } }
    const t = clock + i * 9, R = 5 + 5 * (.5 + .5 * sin(t * .23 + i)), a = t * (.34 + .06 * i) * (i % 2 ? 1 : -1), gx = d[0] + cos(a) * R, gz = d[2] + sin(a * 1.3) * R, g = HH.rooted16.at(X[i], Z[i]), gy = (g === g ? g : d[1]) + 1.5 + 1.3 * (.5 + .5 * sin(t * .8 + i * 2)), dx = gx - X[i], dy = gy - Y[i], dz = gz - Z[i], l = hypot(dx, dz) || 1, v = 2.6 + 1.4 * sin(t * .7); VX[i] += ((dx / l * v - VX[i]) + sin(t * 2.9) * 2.2) * dt * 2.2; VZ[i] += ((dz / l * v - VZ[i]) + cos(t * 3.3) * 2.2) * dt * 2.2; VY[i] += (cl(dy, -1.6, 1.6) * 1.5 - VY[i]) * dt * 3;
    const sp = hypot(VX[i], VZ[i]) || 1, ax = X[i] + VX[i] / sp * .9, az = Z[i] + VZ[i] / sp * .9; if (isSolidAt(ax, Y[i], az)) { const c = VX[i]; VX[i] = -VZ[i] * .9; VZ[i] = c * .9; VY[i] += 3 * dt * 8; } const nx = X[i] + VX[i] * dt, ny = Y[i] + VY[i] * dt, nz = Z[i] + VZ[i] * dt; if (isSolidAt(nx, ny, nz)) { VY[i] = 1.5; Y[i] += .8 * dt; } else { X[i] = nx; Y[i] = ny; Z[i] = nz; }
  }
  const isSolidAt = (x, y, z) => solidAt(floor(x), floor(y), floor(z));
  let flap = 0;
  function sound(i, d) { /* soft leather, one stroke after another */ const now = performance.now(); if (d > 7 || now < flap) return; flap = now + 84; try { noiseHit(.045, .05 / (1 + d * d * .22), 700 + 260 * rnd(), 'bandpass'); } catch (_) {} }

  /* ============================ every picture ============================ */
  let t0 = 0, acc = 0, clock = 0;
  function pose(p, i, now) {
    const fl = ST[i] >= FLY && ST[i] !== GONE, s = .001 * SC[i]; gl.uniform4f(p.u.uAt, X[i], Y[i], Z[i], s);
    if (!fl) { const c = cos(YAW[i]), q = sin(YAW[i]); gl.uniform3f(p.u.uX, c, 0, -q); gl.uniform3f(p.u.uY, 0, 1, 0); gl.uniform3f(p.u.uZ, q, 0, c); gl.uniform4f(p.u.uMv, 0, 0, ST[i] === STIR ? 1 : 0, now / 1000 % 600 + i * 3 + 1); return; }
    const sp = hypot(VX[i], VZ[i]) || 1, zx = VX[i] / sp, zz = VZ[i] / sp, up = cl(VY[i] * .16 + .22, -.5, .7), cu = cos(up), su = sin(up), roll = cl(GL[i], -.7, .7), cr = cos(roll), sr = sin(roll), fx = zx * cu, fy = su, fz = zz * cu; let rx = zz, ry = 0, rz = -zx, ux = fy * rz - fz * ry, uy = fz * rx - fx * rz, uz = fx * ry - fy * rx; if (uy < 0) { ux = -ux; uy = -uy; uz = -uz; rx = -rx; rz = -rz; } const ax = rx * cr + ux * sr, ay = ry * cr + uy * sr, az = rz * cr + uz * sr, bx = ux * cr - rx * sr, by = uy * cr - ry * sr, bz = uz * cr - rz * sr;
    gl.uniform3f(p.u.uX, ax, ay, az); gl.uniform3f(p.u.uY, bx, by, bz); gl.uniform3f(p.u.uZ, fx, fy, fz); const w = sin(PH[i]), v = cos(PH[i]); gl.uniform4f(p.u.uMv, .10 + .95 * w, .06 + 1.05 * sin(PH[i] - .75), .42 * max(0, v), 0);
  }
  /* where they are a moment later */
  function step(dt) {
    clock += dt; acc += dt; if (acc > .1) { think(acc); acc = 0; shade(); }
    for (let i = 0; i < count; i++) { const s = ST[i]; if (s === GONE) continue; if (s === STIR) { T[i] -= dt; if (T[i] <= 0) { ST[i] = FLY; NEARP[i] = 0; Y[i] -= .08; VX[i] = VZ[i] = 0; VY[i] = -1.6; PH[i] = rnd() * 6; start(i); } } else if (s === FLY || s === DUSK) { const a0 = Math.atan2(VX[i], VZ[i]); s === FLY ? fly(i, dt) : hunt(i, dt); if (ST[i] === GONE) continue; let da = Math.atan2(VX[i], VZ[i]) - a0; if (da > 3.1416) da -= TW; if (da < -3.1416) da += TW; GL[i] += (cl(-da / max(dt, .004) * .16, -.7, .7) - GL[i]) * min(1, dt * 7); PH[i] = (PH[i] + dt * TW * (11.5 - 2.5 * cl(-VY[i], 0, 1))) % TW; sound(i, hypot(X[i] - camEx, Y[i] - camEy, Z[i] - camEz)); } }
  }
  /* what hangs there shades the rock behind it: the cave's own list of still things (055zzzzzzzzu: foot of a pillar, its height in 64ths of a metre, its half width) */
  const SH = []; for (let i = 0; i < 9; i++) SH.push([1e5, 0, 1e5, 3.013]);
  function shade() { const L = HH.deep16.still; if (!L) return; for (let i = 0; i < 9; i++) { const q = SH[i], on = i < count && ST[i] <= STIR; if (on) { q[0] = X[i]; q[1] = Y[i] - .062 * SC[i]; q[2] = Z[i]; } else q[0] = 1e5; const had = L.indexOf(q); if (on && had < 0) L.push(q); } }
  function paint() {
    M.drawn = 0; if (!C().on || bmOn || IN.on) return; if (M.gen !== CAVES16.gen) { if (!CAVES16.on || C().busy && C().busy()) return; M.gen = CAVES16.gen; ST.fill(0); SPOT.fill(-1); lay(); } if (!count) return; const now = performance.now(), dt = min(.05, (now - t0) / 1000); t0 = now; step(dt);
    const day = cl((.815 - tod) / .07, 0, 1); let p = null, was = null;   /* six in the evening to half past seven */
    for (let i = 0; i < count; i++) { if (ST[i] === GONE) continue;
      const d = hypot(X[i] - camEx, Y[i] - camEy, Z[i] - camEz); if (d > (ST[i] === DUSK ? 44 : 26) || !frusSphere(X[i], Y[i], Z[i], .16)) continue;
      if (!p) { p = prog(); gl.useProgram(p.p); enableAttrs(p.a.aPos, p.a.aNor, p.a.aK); gl.uniform4fv(p.u['uPL[0]'], C().PL); gl.uniform4fv(p.u['uPC[0]'], C().PC); gl.uniform1f(p.u.uNL, C().lights); gl.uniform3f(p.u.uCam, camEx, camEy, camEz); gl.uniformMatrix4fv(p.u.uVP, false, mVP); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); }
      const B = ST[i] >= FLY ? BF || (BF = buf(awing())) : BA || (BA = buf(asleep())); if (was !== B) { was = B; gl.bindBuffer(gl.ARRAY_BUFFER, B.vb); gl.vertexAttribPointer(p.a.aPos, 3, gl.FLOAT, false, 32, 0); gl.vertexAttribPointer(p.a.aNor, 3, gl.FLOAT, false, 32, 12); gl.vertexAttribPointer(p.a.aK, 2, gl.FLOAT, false, 32, 24); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, B.ib); }
      const o = ST[i] === DUSK ? .05 + .75 * day : 0; gl.uniform3f(p.u.uSky, o * .92, o * .96, o * 1.1); pose(p, i, now); gl.drawElements(gl.TRIANGLES, B.n, gl.UNSIGNED_SHORT, 0); M.drawn++; }
    if (p) { gl.enable(gl.CULL_FACE); gl.enable(gl.BLEND); }
  }
  { const was = drawBPOverlay; drawBPOverlay = function () { try { if (!(typeof L116 !== 'undefined' && L116.refl)) paint(); } catch (e) { bad('draw', e); } return was.apply(this, arguments); }; }
  Object.assign(M, { step, HANG, STIR, FLY, GONE, DUSK, a: { ST, X, Y, Z, HX, HY, HZ, VX, VY, VZ, SPOT, T }, count: () => count, wake, lay, lampOn, meshes: { asleep, awing }, trails: () => trails, doors: () => doors });
  return M;
})();
/* ===================== [BATS 16] END ===================== */
