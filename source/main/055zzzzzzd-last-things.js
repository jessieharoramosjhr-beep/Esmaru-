/* ===================== [LAST THINGS 16] BEGIN · owner claudeA · HH.lastThings16 =====================
   Jessie, 26 Dec 2026: "you have to read the caption to understand the story. You should be able to see it from what they're doing".
   So everything the old captions of The Last Line (055zzzzzze) told is now there to be looked at. This file makes the things; that one puts them there.
     tracks   boot prints all round where Aulinai lies, down to the water and back, and the groove and the two ridges the boat's keel left where it was run up and pushed off
     cord     Lisuna's cord on her wrist, two-ply, with two knots; one has almost worked loose
     braid    Lisuna's own hair, cut off in the woods: plaited in three, wound five times round the other forearm, tied off with a knot, the end a brush
     wool     a strip of red wool torn off a sleeve, frayed where it tore, with the stitches still in it
     leaves   palm leaves over her face, a stone on every corner; cape: the goat hide, lying on her
     stone    the flat stone beside her, for two taps: the island's own (BURY16)
   Size and place: the cord, the braid and the wool are made in a body's own measures, from the wrist (the hand below it, the arm above). [S] a wrist of 14 cm and a forearm of 23 round are
   Lisuna's own (docs/LISUNA-BODY.md); [G] everything else. [S] sixteenth-century shoes had flat, broad soles without a separate raised heel, so the prints are one flat shape
   (docs/CLOTHING.md, the settlers). Performance: built once, when first needed; the tracks once for the place she lies, some 450 triangles that touch only the pixels of the prints. */
HH.lastThings16 = (() => {
  const H = (a, b, c) => c117H(a, b, c), TAU = 6.28318;
  /* a tube along a list of points */
  function tube(d, P, r, seg, col, seed) { for (let i = 0; i < P.length - 1; i++) mbCyl(d, P[i], P[i + 1], typeof r === 'function' ? r(i / (P.length - 1)) : r, typeof r === 'function' ? r((i + 1) / (P.length - 1)) : r, seg, typeof col === 'function' ? col(i) : col, false, (seed || 0) + i); }
  const ROPE = i => { const k = .72 + .3 * H(i, 3, 5) + (i % 2 ? .1 : 0); return [.43 * k, .35 * k, .235 * k]; };
  C117_BUILD.lastCord16 = d => {
    const rx = .0265, rz = .0325; for (let s = 0; s < 2; s++) { const P = []; for (let i = 0; i <= 66; i++) { const a = i / 66 * TAU, t = a * 11 + s * Math.PI, o = .0021; P.push([Math.cos(a) * (rx + Math.cos(t) * o), .014 + Math.sin(a * 2) * .0025 + Math.sin(t) * o, Math.sin(a) * (rz + Math.cos(t) * o)]); } tube(d, P, .0022, 5, ROPE, s * 90); }
    /* the knots stand on the back of the wrist, side by side: one drawn tight, one with its loop slipped open */
    const at = a => [Math.cos(a) * (rx + .003), .014, Math.sin(a) * (rz + .003)];
    for (const [a, open] of [[-2.5, 0], [-1.95, 1]]) { const p = at(a), nx = Math.cos(a), nz = Math.sin(a), R = open ? .0078 : .0052; for (let s = 0; s < 2; s++) { const P = []; for (let i = 0; i <= 22; i++) { const u = i / 22 * TAU * 1.5 + s * 2.1; P.push([p[0] + nx * (.002 + .0032 * Math.sin(u * 1.5)) - nz * Math.cos(u) * R, p[1] + Math.sin(u) * R * .9, p[2] + nz * (.002 + .0032 * Math.sin(u * 1.5)) + nx * Math.cos(u) * R]); } tube(d, P, .0022, 5, ROPE, 200 + s * 40); }
      const P = []; for (let i = 0; i <= 8; i++) { const u = i / 8, l = open ? .040 : .020; P.push([p[0] + nx * (.004 + .006 * Math.sin(u * 2.4)), p[1] - .004 - u * l, p[2] + nz * (.004 + .006 * Math.sin(u * 2.4)) + (open ? .008 : -.004) * u]); } tube(d, P, u => .0021 * (1 - u * .35), 5, ROPE, 300); }
  };
  const HAIR = (i, s) => { const k = .75 + .55 * H(i * 3, s, 7) + .45 * Math.max(0, Math.sin(i * .9 + s * 2)); return [.098 * k, .066 * k, .046 * k]; };
  C117_BUILD.lastBraid16 = d => {
    const turns = 5, y0 = .026, y1 = .118, N = 300, R = u => .031 + .0105 * u, mid = (u, r, dy) => { const a = u * turns * TAU + 1.1; return [Math.cos(a) * (R(u) * .92 + r), y0 + (y1 - y0) * u + dy, Math.sin(a) * (R(u) * 1.08 + r)]; };
    /* three strands over and under one another; each strand is three locks, so that it reads as hair and not as rope */
    for (let s = 0; s < 3; s++) for (let l = 0; l < 3; l++) { const P = []; for (let i = 0; i <= N; i++) { const u = i / N, f = u * 46 * TAU / 2 + s * TAU / 3, w = l * TAU / 3 + f * .4; P.push(mid(u, .0052 + .0028 * Math.sin(f * 2) + .0016 * Math.cos(w), .0056 * Math.sin(f) + .0016 * Math.sin(w))); } tube(d, P, .0021, 4, i => HAIR(i, s * 3 + l), s * 700 + l * 90); }
    /* the knot at the end of it, wound with a thread, and the brush of loose ends below */
    const e = mid(0, .006, 0), P = []; for (let i = 0; i <= 26; i++) { const u = i / 26 * TAU * 4; P.push([e[0] + Math.cos(u) * .0062, e[1] - .004 - i / 26 * .009, e[2] + Math.sin(u) * .0062]); } tube(d, P, .0013, 4, [.36, .29, .19], 50);
    for (let i = 0; i < 30; i++) { const a = H(i, 1, 2) * TAU, r = H(i, 2, 2) * .0048, l = .022 + .018 * H(i, 3, 2), Q = []; for (let j = 0; j <= 4; j++) { const u = j / 4; Q.push([e[0] + Math.cos(a) * r * (1 + u * 1.5), e[1] - .012 - l * u, e[2] + Math.sin(a) * r * (1 + u * 1.5) + .006 * u * u * (H(i, 4, 2) - .5)]); } tube(d, Q, u => .0013 * (1 - u * .7), 3, HAIR(i, 11), i * 7); }
  };
  C117_BUILD.lastWool16 = d => {
    /* 7 cm by 1.7, lying the way it was crushed in a hand; the weave runs both ways, and one long side is a cut edge with stitches in it */
    const f = (u, v) => { const x = (u - .5) * .108, z = (v - .5) * .027 * (1 - .22 * Math.abs(u - .5)) + .002 * Math.sin(u * 21); return [x, .006 * Math.sin(u * 7.5 + 1) + .0022 * Math.sin(u * 23 + v * 5) + .003 * (v - .5) * Math.sin(u * 4), z]; };
    const g = (u, v, i, j) => { const w = ((i + j) % 2 ? .66 : 1.12) * (.80 + .40 * H(i, j, 9)) * (.72 + .5 * Math.max(0, Math.sin(u * 23 + v * 5 + .6))); return [.40 * w, .052 * w, .044 * w]; }; mbGrid(d, 58, 16, f, g); mbGrid(d, 58, 16, (u, v) => { const p = f(u, v); p[1] -= .0011; return p; }, (u, v, i, j) => { const c = g(u, v, i, j); return [c[0] * .62, c[1] * .7, c[2] * .7]; }, true);
    for (let i = 0; i < 34; i++) { const e = i % 2, v = H(i, 1, 4), p = f(e, v), l = .004 + .009 * H(i, 2, 4), s = e ? 1 : -1; mbCyl(d, p, [p[0] + s * l, p[1] + (H(i, 3, 4) - .5) * .007, p[2] + (H(i, 4, 4) - .5) * .006], .0005, .00025, 3, [.5, .06, .05]); }
    for (let i = 0; i < 9; i++) { const u = .08 + i * .105, a = f(u, .84), b = f(u + .035, .93); a[1] += .0010; b[1] += .0012; mbCyl(d, a, b, .0013, .0013, 5, [.70, .62, .47], true); }
  };
  /* the same strip held up by one end: 11 cm of it, hanging, a finger and a half wide, torn along the bottom, the weave and the mending stitches showing */
  C117_BUILD.lastStrip16 = d => {
    const w = v => .030 * (1 - .12 * Math.sin(v * 5 + 1)), f = (u, v) => [(u - .5) * w(v) * (1 - .45 * Math.exp(-v * 9)), .012 - v * .112, .0045 * Math.sin(u * 5.2 + v * 6) * (.4 + v) + .007 * Math.sin(v * 4.2)];
    const c = (u, v, i, j) => { const k = ((i + j) % 2 ? .66 : 1.12) * (.80 + .40 * H(i, j, 9)) * (1 - .16 * v) * (.80 + .34 * Math.max(0, Math.sin(u * 5.2 + v * 6 + .8))); return [.40 * k, .052 * k, .044 * k]; }; mbGrid(d, 20, 72, f, c); mbGrid(d, 20, 72, (u, v) => { const p = f(u, v); p[2] -= .0012; return p; }, c, true);
    for (let i = 0; i < 26; i++) { const u = (i + .5) / 26, p = f(u, 1), l = .004 + .012 * H(i, 2, 4); mbCyl(d, p, [p[0] + (H(i, 4, 4) - .5) * .008, p[1] - l, p[2] + (H(i, 3, 4) - .5) * .008], .0005, .00022, 3, [.55, .06, .05]); }
    for (let i = 0; i < 30; i++) { const e = i % 2, p = f(e, H(i, 1, 6)), l = .002 + .005 * H(i, 2, 6); mbCyl(d, p, [p[0] + (e ? l : -l), p[1] - .002, p[2]], .0004, .0002, 3, [.55, .06, .05]); }
    for (let i = 0; i < 10; i++) { const a = f(.80, .08 + i * .088), b = f(.92, .11 + i * .088); a[2] += .0012; b[2] += .0012; mbCyl(d, a, b, .0014, .0014, 5, [.70, .62, .47], true); }
  };
  const BAS = (k, i) => { const v = k * (.85 + .3 * H(i, 7, 1)); return [.105 * v, .099 * v, .094 * v]; };
  /* one palm leaf, its middle over her: leaflets folded along the stem and pressed flat by their own weight */
  const LEAF = (i, k) => { const v = k * (.8 + .4 * H(i, 5, 3)); return [.115 * v, .17 * v, .05 * v]; };
  function frond(d, yaw, dx, dz, len, over, seed) { const c = Math.cos(yaw), s = Math.sin(yaw), W = (x, y, z) => [dx + x * c + z * s, y, dz - x * s + z * c]; const S = u => { const x = (u - .5) * len; return [x, over(x) + .012, 0]; }; const P = []; for (let i = 0; i <= 18; i++) { const p = S(i / 18); P.push(W(p[0], p[1], p[2])); } tube(d, P, u => .0085 * (1 - .7 * u), 5, [.25, .21, .10], seed);
    for (let i = 0; i < 46; i++) { const u = .05 + i / 46 * .93, p = S(u), L = .21 * Math.sin(Math.PI * Math.min(1, u * 1.05)) + .07, sd = i % 2 ? 1 : -1, a = .62 + .2 * H(i, seed, 1), w = .0085; let q = [p[0], p[1], 0]; for (let j = 1; j <= 3; j++) { const t = j / 3, x = p[0] + Math.cos(a) * L * t, z = sd * Math.sin(a) * L * t, y = Math.max(.012, over(x) * Math.exp(-z * z * 26) + .012 - .004 * j) + .010 * H(i, j, seed), n = [x, y, z], ww = w * (1 - .8 * t), w0 = w * (1 - .8 * (t - 1 / 3)); mbQuad(d, W(q[0], q[1], q[2] - w0), W(n[0], n[1], n[2] - ww), W(n[0], n[1] + .003, n[2] + ww), W(q[0], q[1] + .003, q[2] + w0), LEAF(i + j, .85 + .25 * t)); q = n; } } }
  /* what lies under it: her head and shoulders, along z in the thing's own axes (the head at the middle) */
  const bump = x => .175 * Math.exp(-x * x * 34) + .02;
  C117_BUILD.lastLeaves16 = d => { frond(d, .16, 0, .02, .92, bump, 1); frond(d, -.42, .02, -.05, .86, bump, 2); frond(d, .72, -.03, .06, .80, bump, 3); };
  C117_BUILD.lastCape16 = d => { const w = .82, l = .74, y = (x, z) => Math.max(.010 + .006 * Math.sin(x * 19 + z * 7), .195 * Math.exp(-(x * x * 26 + z * z * 20)) + .115 * Math.exp(-(x * x * 11 + (z + .34) * (z + .34) * 13))) + .006 * Math.sin(x * 23 + z * 11) * Math.sin(z * 17 - x * 5), E = (u, v) => { const x = (u - .5) * w * (1 + .05 * Math.sin(v * 9)), z = (v - .5) * l * (1 + .06 * Math.sin(u * 11)); return [x, y(x, z) + .014, z]; }; const col = (u, v) => { const k = .50 + .60 * vn82(u * 58, 2.7, v * 7) + .34 * vn82(u * 8 + 3, 6.1, v * 6); return [.105 * k, .078 * k, .056 * k]; }; mbGrid(d, 92, 40, E, col);
    /* the hair: locks as long as a finger, lying the way they grow, down the back; each a little up off the skin at its end */
    for (let i = 0; i < 1500; i++) { const u = .02 + .96 * H(i, 3, 31), v = .92 * H(i, 4, 31), L = .032 + .036 * H(i, 5, 31), p = E(u, v), q = E(Math.max(0, Math.min(1, u + (H(i, 6, 31) - .5) * .05 + .012 * Math.sin(v * 22 + u * 9))), Math.min(1, v + L / l)), k = .62 + .95 * H(i, 7, 31), t = H(i, 8, 31) < .10 ? 1.7 : 1; mbCyl(d, [p[0], p[1] + .001, p[2]], [q[0], q[1] + .004 + .005 * H(i, 9, 31), q[2]], .0026, .0005, 3, [.105 * k * t, .078 * k * t, .056 * k * t], false); } for (let i = 0; i < 260; i++) { const t = i / 260 * 4, e = t | 0, f = t - e, p = e === 0 ? E(f, 0) : e === 1 ? E(1, f) : e === 2 ? E(1 - f, 1) : E(0, 1 - f), o = [p[0] / w * .07, -.014, p[2] / l * .07]; mbCyl(d, p, [p[0] + o[0] + (H(i, 1, 8) - .5) * .02, Math.max(.004, p[1] + o[1]), p[2] + o[2] + (H(i, 2, 8) - .5) * .02], .0022, .0004, 3, col(.5, i * .01, i, 3)); } };

  /* ---------- the ground round her. A print is not a thing lying on the sand, it is the sand pressed down: so nothing is drawn over it. Each print and the keel's groove only make the sand
     that is already on the screen darker or lighter, from the shape of the sole, how deep it went and where the sun stands. The grain, the wet and the shadows stay the island's own ---------- */
  const VS = 'attribute vec3 aPos;attribute vec4 aQ;attribute vec2 aK;uniform mat4 uVP;uniform vec3 uO;varying vec4 vQ;varying vec2 vK;varying float vD;void main(){vec4 p=vec4(aPos+uO,1.);gl_Position=uVP*p;vD=gl_Position.w;vQ=aQ;vK=aK;}';
  const FS = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec3 uL;uniform float uSun;varying vec4 vQ;varying vec2 vK;varying float vD;
float h2(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*4375.5);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}
float sole(vec2 p){float a=(length((p-vec2(.005,.050))/vec2(.047,.078))-1.)*.047,b=(length((p-vec2(0.,-.070))/vec2(.034,.054))-1.)*.036,h=clamp(.5+.5*(b-a)/.035,0.,1.);return mix(b,a,h)-.035*h*(1.-h);}
float bare(vec2 p){float a=(length((p-vec2(.004,.034))/vec2(.041,.045))-1.)*.041,b=(length((p-vec2(0.,-.082))/vec2(.028,.036))-1.)*.030,m=(length((p-vec2(.013,-.024))/vec2(.017,.060))-1.)*.017,t=9.;for(int i=0;i<5;i++){float k=float(i);t=min(t,length(p-vec2(-.028+.0145*k,.104-.0030*k*k*.9+.002*k))-(i==0?.0125:.0085));}return min(min(min(a,b),m),t);}
float H(vec2 p){float n=ns(p*46.+vK.y*7.),m=ns(p*150.+vK.y);
 if(vK.y<0.){float x=abs(p.x+.02*sin(p.y*2.1)),e=vK.x;return e*(-.030*exp(-x*x/.0042)+.026*(.7+.6*n)*exp(-(x-.15)*(x-.15)/.0024))+(m-.5)*.004*e;}
 float d=(vK.y>5000.?bare(vec2(p.x*(vK.y>7000.?-1.:1.),p.y)):sole(p))+(n-.5)*(vK.y>5000.?.006:.011);return vK.x*(-.021*smoothstep(.006,-.013,d)+.0105*(.55+.9*n)*exp(-(d-.015)*(d-.015)/.00017))+(m-.5)*.0032*smoothstep(.05,.0,abs(d-.01))*vK.x;}
void main(){vec2 p=vQ.xy;const float e=.0035;float h=H(p),gx=(H(p+vec2(e,0.))-h)/e,gy=(H(p+vec2(0.,e))-h)/e;vec2 g=vec2(gx*vQ.w+gy*vQ.z,-gx*vQ.z+gy*vQ.w);vec3 n=normalize(vec3(-g.x,1.,-g.y));
 float s=dot(n,uL)/max(uL.y,.2);vec2 l=vec2(uL.x*vQ.w-uL.z*vQ.z,uL.x*vQ.z+uL.z*vQ.w)/max(length(uL.xz),.05);float t=uL.y/max(length(uL.xz),.05),o=0.;for(int i=1;i<4;i++){float k=float(i)*.011;o=max(o,H(p+l*k)-h-t*k);}
 float f=mix(1.,clamp(s,0.,1.9),.70*uSun);f*=1.-.55*uSun*smoothstep(0.,.005,o);f*=1.-.30*smoothstep(-.001,-.017,h);f*=1.+.10*smoothstep(.002,.009,h);f=mix(f,1.,smoothstep(16.,30.,vD));
 gl_FragColor=vec4(clamp(vec3(f)*vec3(.505,.5,.495),0.,1.),.5);}`;
  let prog = null, due = null, made = 0; const BUF = new Map(), ON = { n: 0, d: new Float64Array(12 * 6), m: new Array(12).fill('') };
  /* B: where she lies (LAST16). sea: the way the water is */
  function build(B, sea) {
    const sx = sea[0], sz = sea[1], l = Math.hypot(sx, sz) || 1, dx = sx / l, dz = sz / l, d = []; let far = 2, n = 0; while (far < 16 && c117Gy(B.x + dx * far, B.z + dz * far) > SEA + .12) far += .2; api.far = far;
    const V = (x, z, u, v, s, c, k, q) => d.push(x - B.x, c117Gy(x, z) + .012, z - B.z, u, v, s, c, k, q), quad = (x, z, yaw, U, V0, k, q) => { const s = Math.sin(yaw), c = Math.cos(yaw), P = (u, v) => V(x + u * c + v * s, z - u * s + v * c, u, v, s, c, k, q); P(-U, -V0); P(U, -V0); P(U, V0); P(-U, -V0); P(U, V0); P(-U, V0); };
    const p = (x, z, yaw, deep) => { if (c117Gy(x, z) < SEA + .08) return; quad(x, z, yaw, .085, .16, deep, ++n); };
    /* three men: up from the boat, all round her, and back. The ones going down are deeper and farther apart: they were in a hurry */
    const sea0 = Math.atan2(dx, dz), lane = [[-.34, 1], [.16, 1], [.55, 1], [-.12, 0], [.36, 0]]; for (let q = 0; q < lane.length; q++) { const [o, up] = lane[q], st = up ? .54 : .82; let ft = 0; for (let r = far - .4 - H(q, 1, 1) * .5; r > .95; r -= st) { ft ^= 1; const w = o + (ft ? .09 : -.09) + .10 * Math.sin(r * 1.3 + q * 2), a = sea0 + (up ? Math.PI : 0) + (H(n, 1, 3) - .5) * .3; p(B.x + dx * r - dz * w, B.z + dz * r + dx * w, a, up ? .95 : 1.4); } }
    for (let i = 0; i < 30; i++) { const a = i * 2.39996 + H(i, 1, 1) * .5, r = .62 + .55 * H(i, 2, 1) + (i % 5 === 0 ? .4 : 0), x = B.x + Math.sin(a) * r, z = B.z + Math.cos(a) * r, al = (x - B.x) * B.ax + (z - B.z) * B.az, cr = (x - B.x) * -B.az + (z - B.z) * B.ax; if (Math.abs(al) < .85 && Math.abs(cr) < .40) continue; p(x, z, a + Math.PI + (H(i, 3, 1) - .5) * 2.2, .85 + .6 * H(i, 4, 1)); }
    /* the boat: run up on its keel, pushed off again: a groove between two ridges */
    const w = .95, a0 = Math.max(1.6, far - 3), L = Math.min(3.4, far - 1.4), N = Math.max(8, Math.round(L / .16)), s = Math.sin(sea0), c = Math.cos(sea0), at = (i, j) => { const u = i / N, y = L * u, x = (j / 4 - .5) * .72, X = B.x + dx * (a0 + y) - dz * w, Z = B.z + dz * (a0 + y) + dx * w; V(X + x * c, Z - x * s, x, y, s, c, Math.min(1, u * 5) * (.8 + .4 * H(i, 2, 4)), -1); }; for (let i = 0; i < N; i++) for (let j = 0; j < 4; j++) { at(i, j); at(i, j + 1); at(i + 1, j + 1); at(i, j); at(i + 1, j + 1); at(i + 1, j); }
    api.prints = n; made++; const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW); return { b, n: d.length / 9, x: B.x, z: B.z };
  }
  function tracks(B, sea) { let m = BUF.get(B.k); if (!m) BUF.set(B.k, m = build(B, sea)); due = m; }
  /* one line of bare feet going down (SIGNS DOWN 16): only where there is sand or earth to take them; made once */
  const FEET = new Map(); let due2 = null;
  function feet(id, P, n) { const d = []; let k = 0, x0 = 0, z0 = 0; for (let i = n - 1; i >= 0; i--) { const o = i * 5, x = P[o], z = P[o + 2], X = Math.floor(x), Z = Math.floor(z), b = get(X, groundY(X, Z), Z); if (b !== SAND && b !== DIRT && !(b === STONE && P[o + 1] < SEA + 4)) continue; if (P[o + 1] < SEA + .5) continue; if (!k) { x0 = x; z0 = z; } if (Math.hypot(x - x0, z - z0) > 34) break; k++; const yaw = P[o + 3], s = Math.sin(yaw), c = Math.cos(yaw), V = (u, v) => { const px = x + u * c + v * s, pz = z - u * s + v * c; d.push(px - x0, c117Gy(px, pz) + .012, pz - z0, u, v, s, c, .9 - .25 * H(i, 2, 9), (P[o + 4] > 0 ? 7001 : 5001) + i % 900); }; V(-.075, -.15); V(.075, -.15); V(.075, .15); V(-.075, -.15); V(.075, .15); V(-.075, .15); } api.bare = k; if (!k) { FEET.set(id, null); return; } const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW); FEET.set(id, { b, n: d.length / 9, x: x0, z: z0 }); }
  const feetOn = id => { due2 = FEET.get(id) || null; };
  function draw(due) {
    const m = due; if (!m || !frusSphere(m.x, camEy - 2, m.z, 18) && Math.hypot(m.x - camEx, m.z - camEz) > 20) return; if (!prog) prog = L116.mk0(VS, FS); const st = L116.st, D = st && st.D, pr = prog; if (!pr || !D) return;
    gl.useProgram(pr.p); enableAttrs(pr.a.aPos, pr.a.aQ, pr.a.aK); gl.uniformMatrix4fv(pr.u.uVP, false, mVP); gl.uniform3f(pr.u.uO, m.x, 0, m.z); gl.uniform3f(pr.u.uL, D[0], D[1], D[2]); gl.uniform1f(pr.u.uSun, st.wet > .4 ? .35 : 1); gl.bindBuffer(gl.ARRAY_BUFFER, m.b);
    gl.vertexAttribPointer(pr.a.aPos, 3, gl.FLOAT, false, 36, 0); gl.vertexAttribPointer(pr.a.aQ, 4, gl.FLOAT, false, 36, 12); gl.vertexAttribPointer(pr.a.aK, 2, gl.FLOAT, false, 36, 28);
    gl.disable(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendFunc(gl.DST_COLOR, gl.SRC_COLOR); gl.depthMask(false); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-2, -8); gl.drawArrays(gl.TRIANGLES, 0, m.n); gl.disable(gl.POLYGON_OFFSET_FILL); gl.depthMask(true); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); try { restoreProgE(); } catch (_) {}
  }
  { const was = c117Draw; c117Draw = function () { if ((due || due2) && C117.cast.length) { try { if (due) draw(due); if (due2) draw(due2); } catch (e) { api.err = String(e && e.stack || e).slice(0, 300); } due = due2 = null; } return was.apply(this, arguments); }; }
  /* the island's own dressed-by-nobody stones (BURY16), for the one she knocks on and the four on the corners */
  function stone(k, x, y, z, yaw, s) { if (ON.n > 11) return; const i = ON.n++ * 6; ON.m[i / 6] = 'bury16f0' + k; ON.d[i] = x; ON.d[i + 1] = y; ON.d[i + 2] = z; ON.d[i + 3] = yaw; ON.d[i + 4] = s; }
  { const was = scatterDraw82; scatterDraw82 = function () { const r = was.apply(this, arguments); if (ON.n) { const R = HH.rooted16 && HH.rooted16.state; if (R) R.hold++; for (let i = 0; i < ON.n; i++) { const j = i * 6, d = ON.d; ibAdd(ON.m[i], d[j], d[j + 1], d[j + 2], d[j + 3], d[j + 4], d[j + 4], d[j + 4], 1, 1, 1, 1, 0, 1, 0); } if (R) R.hold--; } return r; }; }
  if (typeof l116Casters === 'function') { const was = l116Casters; l116Casters = function () { const r = was.apply(this, arguments); for (let i = 0; i < ON.n; i++) { const j = i * 6, d = ON.d; l116Add(ON.m[i], d[j], d[j + 1], d[j + 2], d[j + 3], d[j + 4], d[j + 4], d[j + 4]); } return r; }; }
  const clear = () => { due = due2 = null; ON.n = 0; };
  const api = { err: null, tracks, feet, feetOn, bare: 0, stone, clear, far: 0, prints: 0, get made() { return made; } }; return api;
})();
/* ===================== [LAST THINGS 16] END ===================== */
