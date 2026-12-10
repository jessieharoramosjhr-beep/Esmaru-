/* ===================== [STREETS v1.12] =====================
   The 2026 city's streets and sidewalks, after the player's street brief and photographs. In the game's history the
   island is American by 2026 and still itself, the way Puerto Rico is: American roads (double yellow centre lines,
   white lane lines, continental crosswalks, signals on mast arms, wooden utility poles with their wires, fire
   hydrants) with the signs in Spanish (PARE), in a Canary resort city.
   - Real measures. The city's grid is 40 m; every street is 16 m wide: a 2.6 m sidewalk each side, a 2.2 m parking
     lane along each kerb and two 3.2 m traffic lanes. (Before, a whole street was 6 m and two cars passing touched.)
     The sidewalk stands on a 15 cm kerb with a face; the road is one continuous surface laid on the island's ground;
     where a street cannot go on (the shore, a cave mouth, a cliff) it ends with a kerb, and nothing is left hanging.
   - The surfaces are painted per pixel from where they are, so nothing floats: charcoal asphalt with its aggregate,
     patches, cracks, polished wheel paths and oil down the lane centres; a concrete gutter pan with storm drains;
     weathered concrete sidewalk slabs with their joints, cracks, stains, gum and leaves; a lighter kerb stone, painted
     yellow near the corners where parking is not allowed; tree pits; faded, cracked paint for the lines, the
     crosswalks and the stop lines; manhole covers; tactile warning domes where the crosswalks meet the kerb.
   - Traffic is driven, not slid along: each car keeps its lane on the right and its distance from the one ahead,
     speeds up and slows down smoothly (the intelligent driver model), stops at red and amber, queues, and pulls away
     on green, on 54m's springs, so it dips as it brakes and squats as it goes. At a four-way stop (a red octagon:
     PARE) each car stops, waits its turn and goes when the crossing is clear. A street's dead end is a U-turn.
     Cars stop for you if you stand in their lane, and for the black SUV when it stops.
   - Cars are parked along both kerbs, nose to tail, but not near the corners. People walk the sidewalks keeping to
     one side and cross at the crosswalks on the walk signal, or at a four-way stop when no car is crossing.
   - Street furniture: street lights on steel poles, wooden utility poles with crossarms and sagging wires, signals,
     PARE signs, fire hydrants, and the island's own laurels and palms in the tree pits.
   Nothing here is saved. */
const ST112 = { G: 40, RW: 16, SW: 2.6, C: 8, px: null, pz: null, buf: null, n: 0, prog: null, inter: null, err: '' };
const stMod112 = a => a - Math.floor(a / ST112.G) * ST112.G;
/* can a street run here: dry, not too steep, clear of the caves and the edge of the world */
function stOk112(x, z, mouths) { if (x < 4 || z < 4 || x > SX - 4 || z > SZ - 4) return false; if (tcH112(x, z) < SEA + 3.4 || tcSlope112(x, z) > .45) return false;
  for (const m of mouths) if (Math.hypot(x - m.x, z - m.z) < 11) return false; return true; }
/* where each street is: along each grid line, metre by metre, with no gaps shorter than 8 m and no stubs under 20 m */
function stClean112(a) { const n = a.length; let i = 0; while (i < n) { if (a[i]) { i++; continue; } let j = i; while (j < n && !a[j]) j++; if (i > 0 && j < n && j - i < 8) a.fill(1, i, j); i = j; }
  i = 0; while (i < n) { if (!a[i]) { i++; continue; } let j = i; while (j < n && a[j]) j++; if (j - i < 20) a.fill(0, i, j); i = j; } }
function stLayout112() { const { G, C, RW } = ST112, mouths = TC112.caves.filter(c => !c.closed).map(c => { const k = (c.kF || 0) - 1.2; return { x: c.mx + c.dx * k, z: c.mz + c.dz * k }; });
  const px = [], pz = [];
  for (let gx = 0; gx + RW < SX - 4; gx += G) { const a = new Uint8Array(SZ); for (let z = 0; z < SZ; z++) a[z] = stOk112(gx + C, z, mouths) ? 1 : 0; stClean112(a); px.push(a); }
  for (let gz = 0; gz + RW < SZ - 4; gz += G) { const a = new Uint8Array(SX); for (let x = 0; x < SX; x++) a[x] = stOk112(x, gz + C, mouths) ? 1 : 0; stClean112(a); pz.push(a); }
  ST112.px = px; ST112.pz = pz; ST112.inter = new Map(); stGrade112(); }
/* the streets are graded, as real ones are, not laid on the hillside: each street's level runs smoothly along it, cut
   into the slope or built up on it, nearly level across (a slight crown), and every crossing is one flat level that both
   streets meet. Where the island's ground is higher or lower than the street, a retaining wall stands at its edge. */
function stGrade112() { const { G, C, RW } = ST112, prof = (n, at, pin) => { const v = new Float32Array(n), fix = new Uint8Array(n);
    for (let u = 0; u < n; u++) v[u] = at(u); for (const [u0, u1, h] of pin) for (let u = Math.max(0, u0); u < Math.min(n, u1); u++) { v[u] = h; fix[u] = 1; }
    const w = new Float32Array(n); for (let it = 0; it < 70; it++) { w.set(v); for (let u = 1; u < n - 1; u++) if (!fix[u]) v[u] = (w[u - 1] + w[u] + w[u + 1]) / 3; }
    return v; };
  const hI = (i, j) => tcH112(i * G + C, j * G + C), crossX = [], crossZ = [];
  ST112.gx = ST112.px.map((a, i) => { const pin = []; ST112.pz.forEach((b, j) => { if (a[j * G + C] && b[i * G + C]) pin.push([j * G, j * G + RW + 1, hI(i, j)]); }); return prof(SZ, z => tcH112(i * G + C, z), pin); });
  ST112.gz = ST112.pz.map((b, j) => { const pin = []; ST112.px.forEach((a, i) => { if (a[j * G + C] && b[i * G + C]) pin.push([i * G, i * G + RW + 1, hI(i, j)]); }); return prof(SX, x => tcH112(x, j * G + C), pin); }); }
const stProf112 = (v, u) => { const n = v.length - 1, a = Math.max(0, Math.min(n, u)), i = Math.min(n - 1, Math.floor(a)), f = a - i; return v[i] + (v[i + 1] - v[i]) * f; };
/* a crossing of two streets, and how it is run: signals, or a four-way stop (PARE) */
function stInter112(i, j) { const { G, C } = ST112, key = i * 1000 + j; let I = ST112.inter.get(key); if (I !== undefined) return I;
  const ok = ST112.px[i] && ST112.pz[j] && ST112.px[i][j * G + C] && ST112.pz[j][i * G + C]; I = null;
  if (ok) { const h = tcHash112(i * 7 + 3, j * 11 + 5, 41); I = { i, j, x: i * G, z: j * G, sig: h < .62, off: h * 97 % 36, res: null, resT: 0 }; }
  ST112.inter.set(key, I); return I; }
/* the signals' cycle, 36 s: the streets along z have green 0-15, amber to 18, all red to 19; the streets along x green
   19-33, amber to 35.5, all red to 36. ax 0 = a street along z, 1 = along x. g, a(mber) or r(ed) */
function stPhase112(I, ax, t) { const p = ((t + I.off) % 36 + 36) % 36; if (ax === 0) return p < 15 ? 'g' : p < 18 ? 'a' : 'r'; return p >= 19 && p < 33 ? 'g' : p >= 33 && p < 35.5 ? 'a' : 'r'; }
function stWalk112(I, ax, t) { const p = ((t + I.off) % 36 + 36) % 36; return ax === 0 ? p < 11 : p >= 19 && p < 29; }   /* walk: the first 11 s of the parallel green */
/* what is at x, z: k 1 road, 2 sidewalk; L 0 a street along z, 1 along x, 2 a crossing; m across the street, a along
   it within its 40 m (0-16 is the crossing) */
function stInfo112(x, z) { const { G, RW, SW } = ST112; if (!ST112.px || x < 0 || z < 0 || x >= SX || z >= SZ) return null;
  const mx = stMod112(x), mz = stMod112(z), i = Math.floor(x / G), j = Math.floor(z / G), bx = mx < RW, bz = mz < RW; if (!bx && !bz) return null;
  const onX = bx && ST112.px[i] && ST112.px[i][Math.floor(z)], onZ = bz && ST112.pz[j] && ST112.pz[j][Math.floor(x)];
  if (onX && onZ) return { k: (mx < SW || mx > RW - SW) && (mz < SW || mz > RW - SW) ? 2 : 1, L: 2, m: mx, a: mz, i, j };
  if (onX) return { k: mx < SW || mx > RW - SW ? 2 : 1, L: 0, m: mx, a: mz, i, j };
  if (onZ) return { k: mz < SW || mz > RW - SW ? 2 : 1, L: 1, m: mz, a: mx, i, j };
  return null; }
/* the street's breakpoints across and along each 40 m cell: the surface is laid flat between them */
const ST_BR112 = (() => { const { G, RW, SW, C } = ST112, br = [0, .5, 1.3, SW - .15, SW, 3.7, 4.8, 6.4, C, 9.6, 11.2, 12.3, RW - SW, RW - SW + .15, RW - 1.3, RW - .5]; for (let u = RW; u < G; u += 2) br.push(u); return br; })();
const stSpan112 = u => { const B = ST_BR112, m = stMod112(u), base = u - m; let i = B.length - 1; while (i > 0 && B[i] > m) i--; return [base + B[i], base + (i + 1 < B.length ? B[i + 1] : ST112.G)]; };
/* the height of a piece of street f (from stInfo112) at x, z: the street's graded level, the road 10 cm over it with a
   6 cm crown down its middle (none on the crossings, eased in from them), the sidewalk 15 cm over the gutter */
function stHf112(f, x, z) { const { G, RW, SW, C } = ST112, base = f.L === 1 ? stProf112(ST112.gz[f.j], x) : stProf112(ST112.gx[f.i], z);
  if (f.k === 2) return base + .25; if (f.L === 2) return base + .1;
  const m = f.L === 0 ? x - f.i * G : z - f.j * G, a = f.L === 0 ? z - Math.floor(z / G) * G : x - Math.floor(x / G) * G;
  const e = Math.max(0, Math.min(1, (a - RW) / 6, (G - a) / 6)), q = (m - C) / (C - SW); return base + .1 + .06 * Math.max(0, 1 - q * q) * e; }
/* the top of whatever is paved here, or null. It is the drawn surface itself, the same two triangles per piece, so a
   tyre or a shoe stands exactly on what is seen */
function stSurfY112(x, z) { const f = stInfo112(x, z); if (!f) return null; const [x0, x1] = stSpan112(x), [z0, z1] = stSpan112(z);
  const t = (x - x0) / (x1 - x0), s = (z - z0) / (z1 - z0), ha = stHf112(f, x0, z0), hb = stHf112(f, x0, z1), hc = stHf112(f, x1, z1), hd = stHf112(f, x1, z0);
  return s >= t ? ha + t * (hc - hb) + s * (hb - ha) : ha + t * (hd - ha) + s * (hc - hd); }
/* ---------- the surface: one mesh for every street, kerb faces and edges included ---------- */
function stMesh112() { const { G, RW, SW, C } = ST112, V = [], br = ST_BR112;
  /* aK: 1 road, 2 sidewalk, 3 kerb face, 4 edge; aX: the layout L, and whether each end of this stretch is a crossing */
  const push = (p, n, k, x) => V.push(p[0], p[1], p[2], n[0], n[1], n[2], k, x);
  const quad = (a, b, c, d, k, x) => { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2]; let n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]; const l = Math.hypot(...n) || 1; n = n.map(e => e / l); if (k < 3 && n[1] < 0) n = n.map(e => -e);
    push(a, n, k, x); push(b, n, k, x); push(c, n, k, x); push(a, n, k, x); push(c, n, k, x); push(d, n, k, x); };
  const lay = (f) => { if (!f) return 0; if (f.L === 2) return 2; const I0 = f.L === 0 ? stInter112(f.i, f.j) : stInter112(f.i, f.j), I1 = f.L === 0 ? stInter112(f.i, f.j + 1) : stInter112(f.i + 1, f.j); return f.L + (I0 ? 4 : 0) + (I1 ? 8 : 0); };
  for (let gx = 0; gx < SX; gx += G) for (let gz = 0; gz < SZ; gz += G) for (let a = 0; a < br.length; a++) for (let b = 0; b < br.length; b++) {
    const x0 = gx + br[a], x1 = gx + (a + 1 < br.length ? br[a + 1] : G), z0 = gz + br[b], z1 = gz + (b + 1 < br.length ? br[b + 1] : G); if (x1 > SX - 2 || z1 > SZ - 2) continue;
    const f = stInfo112((x0 + x1) / 2, (z0 + z1) / 2); if (!f) continue; const X = lay(f), Y = (x, z) => stHf112(f, x, z);
    quad([x0, Y(x0, z0), z0], [x0, Y(x0, z1), z1], [x1, Y(x1, z1), z1], [x1, Y(x1, z0), z0], f.k, X);
    /* each side: a kerb face down to the road, or an edge down into the ground where the street ends */
    for (const [ex0, ez0, ex1, ez1, nx, nz] of [[x0, z0, x0, z1, -1, 0], [x1, z1, x1, z0, 1, 0], [x1, z0, x0, z0, 0, -1], [x0, z1, x1, z1, 0, 1]]) {
      const g = stInfo112((ex0 + ex1) / 2 + nx * .05, (ez0 + ez1) / 2 + nz * .05), nk = g ? g.k : 0; if (nk === f.k || (f.k === 1 && nk === 2)) continue;
      const t0 = Y(ex0, ez0), t1 = Y(ex1, ez1);
      if (nk === 1) { quad([ex0, t0, ez0], [ex1, t1, ez1], [ex1, stHf112(g, ex1, ez1), ez1], [ex0, stHf112(g, ex0, ez0), ez0], 3, X); continue; }
      /* the street's edge: a retaining wall down into the ground below it, or up to the ground above it */
      const g0 = tcH112(ex0 + nx * .3, ez0 + nz * .3), g1 = tcH112(ex1 + nx * .3, ez1 + nz * .3);
      quad([ex0, t0, ez0], [ex1, t1, ez1], [ex1, Math.min(t1, g1) - .35, ez1], [ex0, Math.min(t0, g0) - .35, ez0], 4, X);
      if (g0 > t0 - .05 || g1 > t1 - .05) quad([ex0, Math.max(t0, g0) + .06, ez0], [ex1, Math.max(t1, g1) + .06, ez1], [ex1, t1, ez1], [ex0, t0, ez0], 4, X); } }
  return new Float32Array(V); }
function stProg112() { if (ST112.prog) return ST112.prog;
  ST112.prog = mkProg(`attribute vec3 aPos,aNor;attribute float aK,aX;uniform mat4 uVP;uniform vec3 uCam;varying vec3 vW,vN;varying float vK,vX,vD;
void main(){vW=aPos;vN=aNor;vK=aK;vX=aX;vD=length(aPos-uCam);gl_Position=uVP*vec4(aPos,1.);}`,
`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec3 uCam,uSun,uSkyCol;uniform float uSkyLevel,uAmb,uSunW;varying vec3 vW,vN;varying float vK,vX,vD;${FOGF}
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),f.x),f.y);}
float fb(vec2 p){return vn(p)*.5+vn(p*2.03+7.1)*.25+vn(p*4.07+3.3)*.125+vn(p*8.1+1.7)*.0625;}
float crk(vec2 p,float w){float n=vn(p)+.5*vn(p*2.1+4.);return 1.-smoothstep(0.,w,abs(n-.75));}
float band(float x,float a,float b,float e){return smoothstep(a-e,a+e,x)*(1.-smoothstep(b-e,b+e,x));}
void main(){vec3 n=normalize(vN);float k=floor(vK+.5),X=floor(vX+.5),L=mod(X,4.);bool hs=mod(floor(X/4.),2.)>.5,he=floor(X/8.)>.5;
 float G=40.,RW=16.,SW=2.6,C=8.;vec2 q=mod(vW.xz,G),w=vW.xz;float e=.004+vD*.0009;
 float m=L<.5?q.x:q.y,a=L<.5?q.y:q.x;vec3 alb;float sp=0.,spk=0.,ao=1.;
 if(k>2.5){/* the kerb's face, or the street's edge where it ends */
  alb=k<3.5?vec3(.6,.59,.56):vec3(.48,.47,.44);alb*=.88+.2*vn(w*7.);float yb=fract(vW.y*1.)*0.;ao=.8;
  if(k<3.5&&L<1.5&&((hs&&a<RW+6.)||(he&&a>G-6.)))alb=mix(alb,vec3(.74,.58,.13),.85*smoothstep(.3,.6,fb(w*2.)+.3));}
 else if(k<1.5){/* the road */
  float g1=h21(floor(w*95.)),g2=h21(floor(w*41.)+3.);alb=vec3(.112,.112,.118)*(.8+.34*g1)*(.92+.14*g2);
  alb*=.86+.3*fb(w*.33);
  if(L<1.5){float d=abs(m-C),lp=abs(d-1.6);
   alb*=1.+.16*exp(-pow(abs(lp-.78)/.22,2.));/* polished wheel paths */
   alb*=1.-.28*exp(-pow(lp/.32,2.))*smoothstep(.45,.7,fb(w*1.7));/* oil down the lane */
   vec2 pc=floor(vec2(a/3.2,m/2.4)+floor(w/G)*7.);if(h21(pc)>.9){alb*=.78;}/* patched */
   float gt=min(m-SW,RW-SW-m);if(gt<.36){alb=vec3(.4,.39,.37)*(.85+.25*vn(w*9.))*(.8+.2*smoothstep(0.,.36,gt));if(abs(gt-.36)<e*1.5)alb*=.6;ao=.75+.25*smoothstep(0.,.2,gt);}/* gutter pan */
   /* storm drain: a grate in the gutter before each corner */
   float da=L<.5?(m<C?a-(RW+1.2):(G-1.9)-a):(m<C?(G-1.9)-a:a-(RW+1.2));if(gt<.62&&da>0.&&da<.9){float fr=min(min(da,.9-da),min(gt,.62-gt));alb=vec3(.07,.068,.065);if(fr>.06&&fract(da*9.)<.55)alb=vec3(.012);}
   /* a manhole in one lane of each block */
   vec2 mh=vec2(C+(h21(floor(w/G))>.5?1.6:-1.6),RW+5.+h21(floor(w/G)+2.)*14.);float r=length(vec2(m,a)-mh);if(r<.33){alb=vec3(.13,.12,.115)*(.8+.3*step(.5,fract(r*18.)));if(r>.3)alb*=.5;}}
  alb*=1.-.55*crk(w*.7,.03)*smoothstep(.45,.6,fb(w*.23));/* cracks */
  /* paint: faded, worn in the wheel paths, cracked with the asphalt */
  float pt=0.;vec3 pcl=vec3(.86,.85,.8);
  if(L<1.5){float cl=1.-max(step(a,RW+1.2)*(hs?1.:0.),step(G-1.2,a)*(he?1.:0.));
   float d=abs(m-C);float yl=band(d,.06,.16,e)*cl*step(RW+.95,a)*step(a,G-.95);if(yl>0.){pt=yl;pcl=vec3(.8,.62,.13);}
   float wl=band(abs(d-3.2),-.05,.05,e)*step(RW+1.,a)*step(a,G-1.);pt=max(pt,wl);
   /* stop lines before the crosswalks, across the lanes that come in */
   bool inLo=m<C;float sl=0.;if(L<.5){if(he&&!inLo)sl=band(a,G-1.05,G-.6,e);if(hs&&inLo)sl=band(a,RW+.6,RW+1.05,e);}else{if(he&&inLo)sl=band(a,G-1.05,G-.6,e);if(hs&&!inLo)sl=band(a,RW+.6,RW+1.05,e);}
   sl*=step(SW+.3,m)*step(m,RW-SW-.3);if(sl>pt){pt=sl;pcl=vec3(.86,.85,.8);}}
  else{/* the crossing: continental crosswalks along its four edges */
   float c1=band(q.x,.25,2.35,e)*band(q.y,SW+.25,RW-SW-.25,e)*step(fract((q.y-SW)/1.12),.52),c2=band(q.x,RW-2.35,RW-.25,e)*band(q.y,SW+.25,RW-SW-.25,e)*step(fract((q.y-SW)/1.12),.52);
   float c3=band(q.y,.25,2.35,e)*band(q.x,SW+.25,RW-SW-.25,e)*step(fract((q.x-SW)/1.12),.52),c4=band(q.y,RW-2.35,RW-.25,e)*band(q.x,SW+.25,RW-SW-.25,e)*step(fract((q.x-SW)/1.12),.52);
   pt=max(max(c1,c2),max(c3,c4));alb*=1.06;}
  float wr=smoothstep(.2,.75,fb(w*2.6+9.))*(1.-.75*crk(w*3.1,.05));pt*=.35+.65*wr;alb=mix(alb,pcl*(.82+.18*g1),pt);sp=pt>.5?0.:20.;spk=.05;}
 else{/* the sidewalk */
  alb=vec3(.565,.555,.525);vec2 sl=L<1.5?vec2(m,a):q;float jA=mod(sl.y-RW,1.5),jB=abs(L<1.5?(m<C?SW-.15-m:m-(RW-SW+.15)):99.);
  vec2 slab=floor(vec2(sl.y/1.5,sl.x*.7))+floor(w/G)*13.;alb*=.88+.16*h21(slab);
  float jt=1.-min(smoothstep(0.,e*2.+.008,min(jA,1.5-jA)),smoothstep(0.,e*2.+.008,abs(sl.x-1.3)+.0));alb*=1.-.45*jt;
  alb*=1.-.22*smoothstep(.58,.75,fb(w*.55));/* stains */
  if(h21(floor(w*13.))>.993)alb*=.55;/* gum */
  if(h21(slab+5.)>.72)alb*=1.-.6*crk(w*1.6,.02);
  if(L<1.5){float kd=m<C?SW-m:m-(RW-SW);/* the kerb stone */
   if(kd<.15){alb=vec3(.67,.66,.63)*(.92+.12*vn(w*11.));if((hs&&a<RW+6.)||(he&&a>G-6.))alb=mix(alb,vec3(.76,.6,.14),.85*smoothstep(.3,.6,fb(w*2.)+.3));}
   /* tree pits every 8 m, kept off the corners */
   float tp=mod(a-RW-4.,8.);if(a>RW+5.&&a<G-5.&&kd>.25&&kd<1.45&&tp>3.4&&tp<4.6){float ed=min(min(kd-.25,1.45-kd),min(tp-3.4,4.6-tp));alb=ed<.06?vec3(.42,.41,.39):mix(vec3(.25,.19,.13),vec3(.28,.36,.14),smoothstep(.4,.7,fb(w*5.)))*(.75+.4*h21(floor(w*30.)));}
   /* leaves near the trees */
   if(h21(floor(w*16.)+1.)>.975&&abs(tp-4.)<3.)alb=mix(vec3(.42,.3,.12),vec3(.5,.45,.15),h21(floor(w*16.)));}
  else{/* a corner: tactile domes where the crosswalks reach it */
   vec2 cq=vec2(min(q.x,RW-q.x),min(q.y,RW-q.y));if((cq.y>SW-.65&&cq.y<SW-.1&&cq.x>.3&&cq.x<2.3)||(cq.x>SW-.65&&cq.x<SW-.1&&cq.y>.3&&cq.y<2.3)){alb=vec3(.78,.62,.14);if(length(fract(w*5.)-.5)<.22)alb*=1.25;}
   float kd=min(SW-cq.x,SW-cq.y);if(kd<.15&&kd>0.)alb=vec3(.67,.66,.63);}}
 /* the light */
 vec3 sky=max(uSkyCol*uSkyLevel,vec3(.8,.88,1.)*uAmb),sunC=vec3(1.,.95,.86)*uSkyLevel*1.05*uSunW;float ndl=max(dot(n,uSun),0.);
 vec3 col=alb*(sky*(.55+.45*max(n.y,0.))*ao+sunC*ndl*(.4+.6*ao));
 vec3 V=normalize(uCam-vW),R=reflect(-V,n);col+=sunC*pow(max(dot(R,uSun),0.),40.)*spk;
 gl_FragColor=vec4(post(col,vD),1.);}`);
  return ST112.prog; }
function stDraw112(sk, amb, fn, ff, fc) { if (!ST112.buf || !ST112.n) return; const pr = stProg112(), s0 = sunDir(), sl = Math.hypot(s0[0], s0[1], s0[2]) || 1, s = [s0[0] / sl, s0[1] / sl, s0[2] / sl], sw = Math.max(0, Math.min(1, (s[1] - .03) * 4)) * Math.max(0, Math.min(1, skyDay() * 1.4));
  gl.useProgram(pr.p); enableAttrs(pr.a.aPos, pr.a.aNor, pr.a.aK, pr.a.aX); gl.bindBuffer(gl.ARRAY_BUFFER, ST112.buf);
  gl.vertexAttribPointer(pr.a.aPos, 3, gl.FLOAT, false, 32, 0); gl.vertexAttribPointer(pr.a.aNor, 3, gl.FLOAT, false, 32, 12); gl.vertexAttribPointer(pr.a.aK, 1, gl.FLOAT, false, 32, 24); gl.vertexAttribPointer(pr.a.aX, 1, gl.FLOAT, false, 32, 28);
  gl.uniformMatrix4fv(pr.u.uVP, false, mVP); gl.uniform3f(pr.u.uCam, camEx, camEy, camEz); gl.uniform3fv(pr.u.uSkyCol, sk.sc); gl.uniform1f(pr.u.uSkyLevel, sk.lvl); gl.uniform1f(pr.u.uAmb, amb);
  gl.uniform3f(pr.u.uSun, s[0], s[1], s[2]); gl.uniform1f(pr.u.uSunW, sw); tcFogU112(pr, fn, ff, fc); gl.disable(gl.CULL_FACE);
  gl.drawArrays(gl.TRIANGLES, 0, ST112.n); gl.enable(gl.CULL_FACE); }   /* no depth offset: it pulled the street up over the tyres */
/* the streets are drawn right after the island's ground, before the city and its lamp light */
{ const old = tcLand112; tcLand112 = function (v, sk, amb, fn, ff, fc) { const r = old.apply(this, arguments);
    if (v && v.era === 'now' && !(TC112.dbg && TC112.dbg.noCity)) try { stDraw112(sk, Math.max(amb, .28 * (1 - clamp(skyDay(), 0, 1))), fn, ff, fc); } catch (e) { ST112.err = 'draw: ' + (e && e.message || e); } return r; }; }
/* ---------- with the city: the layout, the surface, the parked cars and the street furniture ---------- */
function stCity112(M, mark, trees) { const { G, RW, SW, C } = ST112; stLayout112();
  const arr = stMesh112(); if (!ST112.buf) ST112.buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, ST112.buf); gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW); ST112.n = arr.length / 8;
  for (let z = 0; z < SZ; z++) for (let x = 0; x < SX; x++) if (stInfo112(x + .5, z + .5)) mark(x, z, x + 1, z + 1);
  const sy = (x, z) => stSurfY112(x, z) ?? tcH112(x, z), steel = [.42, .43, .45], wood = [.33, .25, .18], cars = M.cars || (M.cars = []);
  const kinds = ['suv', 'suv', 'suv', 'pickup', 'pickup', 'hatch', 'hatch', 'city', 'jeep', 'van'];
  /* stretch by stretch: each block-long piece of each street (L 0 along z on line i, 1 along x on line j) */
  const poles = [];
  for (let L = 0; L < 2; L++) { const lines = L ? ST112.pz : ST112.px;
    lines.forEach((pres, li) => { const base = li * G, lineH = tcHash112(li * 3 + L, 9, 77), palms = lineH < .3;
      for (let cell = 0; cell * G < (L ? SX : SZ); cell++) { const a0 = cell * G, P = (m, a) => L ? [a, base + m] : [base + m, a], has = a => pres[Math.floor(a)] && pres[Math.floor(a + 1)];
        if (!has(a0 + RW + 1) || !has(a0 + G - 1)) continue;
        const I0 = L ? stInter112(cell, li) : stInter112(li, cell), I1 = L ? stInter112(cell + 1, li) : stInter112(li, cell + 1), R = (k) => tcHash112(li * 13 + L * 7 + k, cell * 17 + k, 91);
        /* trees in their pits (both sides), the island's laurels, or palms down some streets */
        for (let a = a0 + RW + 8; a < a0 + G - 5; a += 8) for (const m of [SW - .85, RW - SW + .85]) { const [x, z] = P(m, a); if (!has(a)) continue;
          trees.push({ x, z, y: sy(x, z), sp: palms ? 'palm119' : 'laurel', h: palms ? 9 + R(a) * 4 : 6.5 + R(a + 1) * 3, seed: R(a + 2) }); }
        /* a street light at mid-block, sides alternating; its pool of light on the road */
        { const hi = cell % 2 === 1, m = hi ? RW - SW + .45 : SW - .45, a = a0 + RW + 12, [x, z] = P(m, a), y = sy(x, z), dm = hi ? -1 : 1, [hx, hz] = P(m + dm * 2.3, a);
          M.cyl(x, z, y, y + 8.4, .1, 8, steel, 0, .075); const ax = (hx - x), az = (hz - z); M.box(Math.min(x, hx) - (L ? .05 : 0), y + 8.25, Math.min(z, hz) - (L ? 0 : .05), Math.max(x, hx) + (L ? .05 : 0), y + 8.35, Math.max(z, hz) + (L ? 0 : .05), steel);
          M.box(hx - .3 * Math.abs(az ? 1 : 0) - .14, y + 8.1, hz - .3 * Math.abs(ax ? 1 : 0) - .14, hx + .3 * Math.abs(az ? 1 : 0) + .14, y + 8.3, hz + .3 * Math.abs(ax ? 1 : 0) + .14, [.36, .37, .39]);
          M.box(hx - .2, y + 8.06, hz - .2, hx + .2, y + 8.1, hz + .2, [1, .93, .75], 1); (M.lamps || (M.lamps = [])).push([hx, hz, sy(hx, hz)]); }
        /* a wooden utility pole at the start of each block on the far side, wires to the next */
        { const m = cell % 2 === 1 ? SW - .3 : RW - SW + .3, a = a0 + RW + 3, [x, z] = P(m, a); if (has(a)) poles.push({ L, li, x, z, y: sy(x, z), a, m, P }); }
        /* a fire hydrant near the start corner */
        if (I0) { const [x, z] = P(SW - .4, a0 + RW + 4.5), y = sy(x, z); M.cyl(x, z, y, y + .55, .11, 8, [.86, .68, .12], 0, .1); M.cyl(x, z, y + .55, y + .66, .1, 8, [.75, .58, .1], 0, .03); M.box(x - .17, y + .32, z - .05, x + .17, y + .4, z + .05, [.8, .63, .12]); }
        /* cars parked along both kerbs, nose to tail, off the corners and clear of the hydrant */
        for (const hi of [false, true]) { const m = hi ? RW - SW - 1.15 : SW + 1.1, yaw = L ? (hi ? -Math.PI / 2 : Math.PI / 2) : (hi ? 0 : Math.PI); let a = a0 + RW + 7.5 + R(hi ? 5 : 6) * 2;
          while (true) { const kind = kinds[Math.floor(R(a * 3.1) * kinds.length)], D = CC_KINDS112[kind], len = D.L; if (a + len > a0 + G - 7) break;
            const ac = a + len / 2, [x, z] = P(m, ac); if (R(a * 1.7) > .12 && has(a) && has(a + len)) cars.push({ x, z, g: null, yaw, kind, col: MW_CARCOL112[Math.floor(R(a * 2.3) * MW_CARCOL112.length)], kerb: true });
            a += len + .7 + R(a * 5.9) * 1.8; } } } }); }
  /* the wires between neighbouring poles on the same line: three on the crossarm, a phone cable below, each sagging */
  const wire = (p0, p1, sag, col) => { const N = 10; for (let k = 0; k < N; k++) { const t0 = k / N, t1 = (k + 1) / N, at = t => [p0[0] + (p1[0] - p0[0]) * t, p0[1] + (p1[1] - p0[1]) * t - sag * 4 * t * (1 - t), p0[2] + (p1[2] - p0[2]) * t], A = at(t0), B = at(t1), w = .012;
      M.quad([A[0], A[1] - w, A[2]], [B[0], B[1] - w, B[2]], [B[0], B[1] + w, B[2]], [A[0], A[1] + w, A[2]], col, 0, [0, 0, 1]);
      M.quad([A[0] - w, A[1], A[2] - w], [B[0] - w, B[1], B[2] - w], [B[0] + w, B[1], B[2] + w], [A[0] + w, A[1], A[2] + w], col, 0, [0, 1, 0]); } };
  for (const p of poles) { const { x, z, y } = p, top = y + 9.6; M.cyl(x, z, y, top, .15, 8, wood, 0, .12);
    const cx = p.L ? 0 : 1, cz = p.L ? 1 : 0; M.box(x - cx * .95 - .06 * cz, top - .45, z - cz * .95 - .06 * cx, x + cx * .95 + .06 * cz, top - .33, z + cz * .95 + .06 * cx, wood);
    for (const o of [-.8, 0, .8]) M.box(x + cx * o - .04, top - .33, z + cz * o - .04, x + cx * o + .04, top - .18, z + cz * o + .04, [.55, .58, .52]);
    if (tcHash112(x, z, 5) < .3) M.cyl(x + cz * .35, z + cx * .35, top - 2.4, top - 1.5, .24, 8, [.5, .52, .5], 0, .24);
    const nx = poles.find(q => q.L === p.L && q.li === p.li && q.a > p.a && q.a - p.a < 41 && q.m === p.m) || poles.find(q => q.L === p.L && q.li === p.li && q.a > p.a && q.a - p.a < 41);
    if (nx) { const ntop = nx.y + 9.6; for (const o of [-.8, 0, .8]) wire([x + cx * o, top - .2, z + cz * o], [nx.x + cx * o, ntop - .2, nx.z + cz * o], .55, [.08, .08, .08]); wire([x, top - 2.9, z], [nx.x, ntop - 2.9, nx.z], .4, [.06, .06, .06]); } }
  /* the crossings: signals on mast arms over the lanes that come in, or PARE signs */
  ST112.heads = [];
  for (const I of ST112.inter.values()) { if (!I) continue; const { x: gx, z: gz } = I, y0 = sy(gx + C, gz + C);
    /* the four ways in: [corner x, corner z, the arm's direction, where the head hangs, which way it faces, ax] */
    const ways = [[gx + RW - SW + .45, gz + RW - SW + .45, [-1, 0], [gx + C + 1.6, gz + RW - SW + .45], [0, -1], 0], [gx + SW - .45, gz + SW - .45, [1, 0], [gx + C - 1.6, gz + SW - .45], [0, 1], 0],
      [gx + RW - SW + .45, gz + SW - .45, [0, 1], [gx + RW - SW + .45, gz + C - 1.6], [-1, 0], 1], [gx + SW - .45, gz + RW - SW + .45, [0, -1], [gx + SW - .45, gz + C + 1.6], [1, 0], 1]];
    for (const [px, pz, d, hp, f, ax] of ways) { const y = sy(px, pz);
      if (I.sig) { M.cyl(px, pz, y, y + 6.6, .14, 10, [.33, .35, .36], 0, .11); const ex = hp[0] + d[0] * 1.2, ez = hp[1] + d[1] * 1.2;
        M.box(Math.min(px, ex) - .06, y + 6.3, Math.min(pz, ez) - .06, Math.max(px, ex) + .06, y + 6.42, Math.max(pz, ez) + .06, [.33, .35, .36]);
        const hx = hp[0] + d[0] * (Math.abs(d[0]) ? 0 : 0), hz = hp[1], hy = y + 5.2; M.box(hx - .18 - Math.abs(f[1]) * 0 , hy, hz - .18, hx + .18, hy + 1.05, hz + .18, [.12, .12, .1]);
        M.box(hx - .2 * Math.abs(f[1]) - .23 * Math.abs(f[0]) * 0 - .02, hy + .98, hz - .02, hx + .02, hy + 1.06, hz + .02, [.3, .3, .3]);
        ST112.heads.push({ I, ax, x: hx + f[0] * .19, z: hz + f[1] * .19, y: hy, f });
        /* a small green street-name blade on the pole */
        M.box(px - .02 - Math.abs(d[1]) * .45, y + 3.2, pz - .02 - Math.abs(d[0]) * .45, px + .02 + Math.abs(d[1]) * .45, y + 3.38, pz + .02 + Math.abs(d[0]) * .45, [.06, .36, .17]); }
      else { /* PARE: a red octagon with a white rim and its word, on a post at the right-hand corner of each way in */
        const sx = px + f[0] * 0, sz = pz; M.cyl(sx, sz, y, y + 2.2, .035, 6, [.6, .62, .64], 0, .035); stPare112(M, sx + f[0] * .05, y + 2.15, sz + f[1] * .05, f); } } }
  return cars; }
/* the PARE sign: an octagon of 75 cm, a white rim, and the word in white strokes, facing f */
function stPare112(M, x, y, z, f) { const r = .375, rx = -f[1], rz = f[0], P = (u, v, o) => [x + rx * u + f[0] * o, y + v, z + rz * u + f[1] * o], oct = (rr, o, col) => { for (let k = 0; k < 8; k++) { const a0 = (k + .5) / 8 * 6.2832, a1 = (k + 1.5) / 8 * 6.2832;
      M.tri(P(0, 0, o), P(Math.cos(a0) * rr, Math.sin(a0) * rr, o), P(Math.cos(a1) * rr, Math.sin(a1) * rr, o), col, 0, [f[0], 0, f[1]]); } };
  oct(r, 0, [.92, .92, .9]); oct(r * .9, .004, [.72, .06, .06]);
  /* P A R E on a 3x5 grid of strokes */
  const S = { P: [[0, 0, 0, 4], [0, 4, 2, 4], [2, 4, 2, 2], [2, 2, 0, 2]], A: [[0, 0, 0, 4], [0, 4, 2, 4], [2, 4, 2, 0], [0, 2, 2, 2]], R: [[0, 0, 0, 4], [0, 4, 2, 4], [2, 4, 2, 2], [2, 2, 0, 2], [1, 2, 2, 0]], E: [[2, 0, 0, 0], [0, 0, 0, 4], [0, 4, 2, 4], [0, 2, 1.6, 2]] };
  const cw = .035, ch = .045, t = .012; let u0 = -.3;
  for (const L of 'PARE') { for (const [a, b, c, d] of S[L]) { const A = [u0 + a * cw, -.09 + b * ch], B = [u0 + c * cw, -.09 + d * ch], dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * t, ny = dx / l * t;
      M.quad(P(A[0] - nx, A[1] - ny, .008), P(B[0] - nx, B[1] - ny, .008), P(B[0] + nx, B[1] + ny, .008), P(A[0] + nx, A[1] + ny, .008), [.95, .95, .93], 0, [f[0], 0, f[1]]); } u0 += cw * 2 + .05; } }
/* the city's own blocks start where the street ends */
{ const old = tcCityStatic112; tcCityStatic112 = function (M) { return old.apply(this, arguments); }; }
/* ---------- traffic ---------- */
/* the lanes: on a street along z, heading +z keeps to the +x side; along x, heading +x keeps to the -z side */
function stLanes112() { const { G, C } = ST112, lanes = [];
  const runs = a => { const out = []; let i = 0; while (i < a.length) { if (!a[i]) { i++; continue; } let j = i; while (j < a.length && a[j]) j++; if (j - i >= 30) out.push([i + 1, j - 1]); i = j; } return out; };
  ST112.px.forEach((a, i) => { const R = runs(a); if (!R.length) return; const A = { ax: 0, li: i, line: i * G + C + 1.6, dir: 1, runs: R, cars: [] }, B = { ax: 0, li: i, line: i * G + C - 1.6, dir: -1, runs: R, cars: [] }; A.opp = B; B.opp = A; lanes.push(A, B); });
  ST112.pz.forEach((a, j) => { const R = runs(a); if (!R.length) return; const A = { ax: 1, li: j, line: j * G + C - 1.6, dir: 1, runs: R, cars: [] }, B = { ax: 1, li: j, line: j * G + C + 1.6, dir: -1, runs: R, cars: [] }; A.opp = B; B.opp = A; lanes.push(A, B); });
  return lanes; }
const stYaw112 = (ax, dir) => ax ? (dir > 0 ? Math.PI / 2 : -Math.PI / 2) : (dir > 0 ? 0 : Math.PI);
function stSetup112(v, R) { const lanes = stLanes112(), kinds = ['suv', 'suv', 'suv', 'pickup', 'pickup', 'hatch', 'hatch', 'city', 'jeep', 'van', 'hatch', 'suv'];
  for (const ln of lanes) for (const run of ln.runs) { const len = run[1] - run[0]; let s = run[0] + 6 + R() * 10;
    while (s < run[1] - 8) { const kind = kinds[Math.floor(R() * kinds.length)]; ln.cars.push({ ln, run, s, v: 6 + R() * 5, v0: 10 + R() * 3.4, kind, L: CC_KINDS112[kind].L, col: MW_CARCOL112[Math.floor(R() * MW_CARCOL112.length)], st: null, wait: 0, held: null }); s += 22 + R() * 30; } }
  v.st = { lanes, t: 0 }; }
/* one step of the traffic: every lane, front to back */
function stStep112(v, dt) { const S = v.st, cam = v.cam, B = v.bc, suv = B && B.car, t = (S.t += dt);
  for (const ln of S.lanes) { const d = ln.dir, prog = c => c.s * d; ln.cars.sort((a, b) => prog(b) - prog(a));
    for (let k = 0; k < ln.cars.length; k++) { const c = ln.cars[k]; if (c.turn) { stTurn112(c, dt); continue; }
      const front = c.s + d * c.L / 2; let gap = 1e9, vl = 0;
      const lead = k > 0 ? ln.cars[k - 1] : null; if (lead && !lead.turn && lead.run === c.run) { gap = (lead.s - c.s) * d - (lead.L + c.L) / 2; vl = lead.v; }
      const ob = (pos, sp) => { const g = (pos - front) * d; if (g > -.5 && g < gap) { gap = Math.max(.01, g); vl = sp; } };
      /* the next crossing ahead */
      const { G, RW } = ST112; let cell = Math.floor(front / G); for (let n = 0; n < 2; n++, cell += d) { const I = ln.ax ? stInter112(cell, ln.li) : stInter112(ln.li, cell); if (!I) continue;
        const sq0 = cell * G, stopAt = d > 0 ? sq0 - 1.2 : sq0 + RW + 1.2; if ((stopAt - front) * d < -.3) continue;
        if (I.sig) { const ph = stPhase112(I, ln.ax, t); if (ph === 'r' || (ph === 'a' && (stopAt - front) * d > c.v * c.v / 7 + 1)) ob(stopAt, 0); }
        else if (c.held !== I) { ob(stopAt, 0); if (c.v < .25 && (stopAt - front) * d < 2) { c.wait += dt; if (c.wait > 1 && (!I.res || t - I.resT > 6)) { I.res = c; I.resT = t; c.held = I; c.wait = 0; } } }
        break; }
      if (c.held && c.held.res === c && (c.s - c.L / 2 * d - (c.held === null ? 0 : 0)) * d > ((d > 0 ? (ln.ax ? c.held.x : c.held.z) + RW : (ln.ax ? c.held.x : c.held.z)) * d) + .5) { c.held.res = null; c.held = null; }
      /* you, standing in the lane; the black SUV */
      { const lat = ln.ax ? cam.z : cam.x, along = ln.ax ? cam.x : cam.z; if (Math.abs(lat - ln.line) < 1.5 && (along - front) * d > -1 && (along - front) * d < 35) ob(along - d * .9, 0); }
      if (suv && suv.r && !!suv.r.alongX === !!ln.ax && suv.r.dir === d && Math.abs(suv.r.lane - ln.line) < .8) { const back = (ln.ax ? suv.x : suv.z) - d * 2.7; ob(back, suv.v || 0); }
      /* the end of the street: turn round */
      const end = d > 0 ? c.run[1] : c.run[0]; if ((end - front) * d < 6) { stUturn112(c, end); continue; } ob(end - d * 5, 0);
      /* the intelligent driver model */
      const a0 = 1.8, b0 = 2.6, s0 = 2.2, T = 1.3, ds = Math.max(0, c.v * T + c.v * (c.v - vl) / (2 * Math.sqrt(a0 * b0))), acc = Math.max(-8, a0 * (1 - Math.pow(c.v / c.v0, 4) - Math.pow((s0 + ds) / Math.max(.05, gap), 2)));
      c.acc = acc; c.v = Math.max(0, c.v + acc * dt); if (gap < .3) c.v = Math.min(c.v, vl); c.s += d * c.v * dt; } } }
/* a U-turn at a dead end: round a half ellipse onto the other lane, at walking speed */
function stUturn112(c, end) { const ln = c.ln, d = ln.dir, o = ln.opp, s0 = end - d * (4.8 + c.L / 2);
  if (o.cars.some(q => Math.abs(q.s - s0) < 9 && !q.turn)) { c.v = 0; c.acc = 0; return; }
  c.turn = { k: 0, s0, from: ln.line, to: o.line }; c.s = s0; c.v = 2.6; }
function stTurn112(c, dt) { const T = c.turn; T.k += dt * c.v / (Math.PI * 3.4); if (T.k >= 1) { const ln = c.ln, o = ln.opp; ln.cars.splice(ln.cars.indexOf(c), 1); o.cars.push(c); c.ln = o; c.turn = null; c.s = T.s0; c.v = 2.6; c.held = null; return; } }
/* where a car is drawn: on its lane, or round its U-turn */
function stPos112(c, k) { const ln = c.ln, T = c.turn; if (!T) { const x = ln.ax ? c.s : ln.line, z = ln.ax ? ln.line : c.s; return [x, z]; }
  const th = (k ?? T.k) * Math.PI, mid = (T.from + T.to) / 2, lat = mid + (T.from - mid) * Math.cos(th), s = T.s0 + ln.dir * 4.2 * Math.sin(th); return ln.ax ? [s, lat] : [lat, s]; }
/* each car's drawing state for 54o: where, which way, its wheels, its springs, its brake lamps */
function stDrawState112(c, dt) { const K = CC112.K[c.kind]; if (!K) return null; const st = c.st || (c.st = { K, col: c.col, spin: 0, phys: { v: 0, sus: null }, x: 0, z: 0, yaw: 0 }); st.K = K;
  const [x, z] = stPos112(c); let yaw;
  if (c.turn) { const [x2, z2] = stPos112(c, Math.min(1, c.turn.k + .02)); yaw = Math.atan2(x2 - x, z2 - z); } else yaw = stYaw112(c.ln.ax, c.ln.dir);
  const yr = dt > 0 ? Math.atan2(Math.sin(yaw - st.yaw), Math.cos(yaw - st.yaw)) / dt : 0; st.x = x; st.z = z; st.yaw = yaw; st.spin -= c.v * dt / K.wr; st.brake = c.acc < -.8 || c.v < .2 ? 1 : 0;
  const ph = st.phys; ph.v = c.v; ph.lean = Math.max(-.05, Math.min(.05, c.v * yr * .009)); bcSusp112(ph, dt); const Sx = ph.sus, dd = c.s * 1.0;
  st.sus = { h: Sx.h + .0013 * Math.sin(dd * 1.9) * Math.min(1, c.v / 4), p: Sx.p + .001 * Math.sin(dd * 1.35 + 1) * Math.min(1, c.v / 4), r: Sx.r + .0008 * Math.sin(dd * 1.75 + 2) * Math.min(1, c.v / 4) };
  return st; }
/* ---------- people on the sidewalks ---------- */
function stPeopleSetup112(v, R) { const { G, RW } = ST112, cam = v.cam, out = [];
  const lines = []; ST112.px.forEach((a, i) => lines.push({ ax: 0, li: i, base: i * G, pres: a })); ST112.pz.forEach((a, j) => lines.push({ ax: 1, li: j, base: j * G, pres: a }));
  const near = lines.filter(l => Math.abs((l.ax ? cam.z : cam.x) - (l.base + 8)) < 90); if (!near.length) return out;
  for (let k = 0; k < 44; k++) { const l = near[Math.floor(R() * near.length)], along = l.ax ? cam.x : cam.z, s = along + (R() - .5) * 150; if (!l.pres[Math.floor(Math.max(0, Math.min(l.pres.length - 1, s)))]) continue;
    const hi = R() < .5, dir = R() < .5 ? 1 : -1; out.push({ l, hi, dir, s, v: 1.15 + R() * .45, dn: tcModernDNA112(R), phone: R() < .25, wait: 0 });
    if (R() < .25) { const p = out[out.length - 1]; out.push({ l, hi, dir, s: s - dir * .2, v: p.v, dn: tcModernDNA112(R), phone: false, pair: p, wait: 0 }); } }
  return out; }
/* walking lines: the building side of the sidewalk, one each way; turning round at the ends; waiting at the kerb */
const stWalkM112 = p => { const { RW, SW } = ST112, inner = (p.dir > 0) !== p.hi; return p.hi ? RW - (inner ? .95 : .45) : (inner ? .95 : .45); };
function stPeopleStep112(v, dt) { const { G, RW, SW } = ST112, t = v.st ? v.st.t : 0;
  for (const p of v.people) { if (!p.l) continue; const l = p.l, n = p.s + p.dir * p.v * dt * (p.pair ? 1 : 1), a = stMod112(n), cell = Math.floor(n / G);
    if (!l.pres[Math.floor(Math.max(0, Math.min(l.pres.length - 1, n + p.dir * 1.5)))]) { p.dir = -p.dir; p.wait = 0; continue; }
    /* a crossing ahead: wait at the kerb unless it is the walk phase, or (a four-way stop) no car is crossing */
    const I = l.ax ? stInter112(cell, l.li) : stInter112(l.li, cell), edge = p.dir > 0 ? SW - .25 : RW - SW + .25;
    if (I && a < RW && (p.dir > 0 ? stMod112(p.s) <= edge && a > edge : stMod112(p.s) >= edge && a < edge) && Math.floor(p.s / G) === cell) {
      const go = I.sig ? stWalk112(I, l.ax, t) : !I.res; if (!go) { p.wait += dt; p.mv = 0; continue; } }
    p.s = n; p.mv = 1; } }
{ const old = tcPeople112; tcPeople112 = function (v, t) { if (!v.st) return old.apply(this, arguments); const out = [];
    for (const p of v.people) { if (!p.l) continue; const m = stWalkM112(p) + (p.pair ? (p.hi ? -.42 : .42) * 0 : 0), x = p.l.ax ? p.s : p.l.base + m, z = p.l.ax ? p.l.base + m : p.s;
      out.push({ dn: p.dn, x, z, y: bcGround112(x, z) + .01, yaw: p.l.ax ? (p.dir > 0 ? -Math.PI / 2 : Math.PI / 2) : (p.dir > 0 ? Math.PI : 0), anim: Math.abs(p.s) * 2.6, mvf: p.mv ?? 1, o: p.phone ? { talk: true } : {} }); }
    for (const p of v.tour) out.push({ dn: p.dn, x: p.x, z: p.z, y: bcGround112(p.x, p.z) + .01, yaw: p.face + Math.sin(t * .8) * .15, anim: 0, mvf: 0, o: { talk: true } });
    return out; }; }
/* the 2026 setup: the city's own traffic and people instead of the old sliding ones */
{ const old = tcNowSetup112; tcNowSetup112 = function (v, R) { old.apply(this, arguments); if (!ST112.px) return; try { for (const p of (TC112.city && TC112.city.parked) || []) p.hide = false; stKerbClear112(v, v.cam.x, v.cam.z); stSetup112(v, R); v.cars = []; v.people = stPeopleSetup112(v, R); } catch (e) { ST112.err = 'setup: ' + (e && e.message || e); } }; }
/* each frame: step the traffic and the people, hand the cars to 54o, light the signals */
{ const old = tcNowDyn112; tcNowDyn112 = function (M, v, t) { const r = old.apply(this, arguments); if (!v.st) return r;
    try { const now = performance.now(), dt = v.st.frozen ? 0 : Math.min(.1, Math.max(0, (now - (v.st.last || now)) / 1000)); v.st.last = now;   /* frozen: held still for a photograph */ const n = Math.max(1, Math.ceil(dt / .05));
      for (let i = 0; i < n; i++) { stStep112(v, dt / n); stPeopleStep112(v, dt / n); }
      const cam = v.cam, B = v.bc; v.ccDyn = [];
      for (const ln of v.st.lanes) for (const c of ln.cars) { const [x, z] = stPos112(c); if (Math.hypot(x - cam.x, z - cam.z) > 170) { if (c.st) c.st.far = true; continue; }
        const st = stDrawState112(c, c.st && !c.st.far ? dt : 0); if (!st) continue; st.far = false; v.ccDyn.push({ st, x, z }); }
      /* the signal lamps: red, amber, green, lit for their phase */
      for (const h of ST112.heads || []) { if (Math.hypot(h.x - cam.x, h.z - cam.z) > 150) continue; const ph = stPhase112(h.I, h.ax, v.st.t), rx = -h.f[1], rz = h.f[0];
        [['r', .82, [1, .12, .06], [.22, .03, .02]], ['a', .52, [1, .62, .08], [.22, .14, .02]], ['g', .22, [.15, 1, .55], [.02, .18, .08]]].forEach(([k, dy, on, off]) => { const lit = ph === k, c = lit ? on : off, y = h.y + dy, s = .1;
          M.quad([h.x - rx * s, y - s, h.z - rz * s], [h.x + rx * s, y - s, h.z + rz * s], [h.x + rx * s, y + s, h.z + rz * s], [h.x - rx * s, y + s, h.z - rz * s], c, lit ? 1 : 0, [h.f[0], 0, h.f[1]]); }); } }
    catch (e) { ST112.err = 'step: ' + (e && e.message || e); } return r; }; }
/* the kerb is left clear round you and where the black SUV will stop, so its men can get out and across to you (a
   parked car that was there is simply not there this visit); you and they do not walk through the others */
function stKerbClear112(v, x, z) { const C = TC112.city; if (!C || !C.parked) return; const r = bcRoad112(x, z), s = r.sP - r.dir * Math.max(.45, r.stopD), sx = r.alongX ? s : r.lane, sz = r.alongX ? r.lane : s;
  for (const p of C.parked) if (p.g === null && (Math.hypot(p.x - x, p.z - z) < 24 || Math.hypot(p.x - sx, p.z - sz) < 15)) p.hide = true; }
{ const old = bcSolid112; bcSolid112 = function (x, z, r) { if (old.apply(this, arguments)) return true; const C = TC112.city; if (!C || !C.parked) return false;
    for (const p of C.parked) { if (p.hide || Math.abs(p.x - x) > 4 || Math.abs(p.z - z) > 4) continue; const D = CC_KINDS112[p.kind], s = Math.sin(p.yaw), co = Math.cos(p.yaw), dx = x - p.x, dz = z - p.z;
      if (Math.abs(co * dx - s * dz) < D.W / 2 + r && Math.abs(s * dx + co * dz) < D.L / 2 + r) return true; }
    return false; }; }
/* ---------- the black SUV's road: the lane on your side of the nearest street, stopping where it is road under all four
   wheels and not on a crossing or a crosswalk ---------- */
bcRoad112 = function (px, pz) { const { G, RW, SW, C } = ST112, out = [];
  for (const alongX of [true, false]) { const c = alongX ? pz : px, base = Math.floor(c / G) * G;
    for (const g0 of [base - G, base, base + G]) { const li = Math.round(g0 / G), pres = alongX ? ST112.pz && ST112.pz[li] : ST112.px && ST112.px[li]; if (!pres) continue;
      const centre = g0 + C, side = Math.sign(c - centre) || 1, lane = centre + side * 1.6, dir = alongX ? (side < 0 ? 1 : -1) : (side > 0 ? 1 : -1), sP = alongX ? px : pz;
      const paved = s => { const x = alongX ? s : lane, z = alongX ? lane : s, f = stInfo112(x, z); if (!f || f.k !== 1 || f.L === 2) return false; const a = stMod112(s); return a > RW + 2 && a < G - 2; };
      let back = 0; for (let d = 2; d <= 84; d += 2) { if (!(alongX ? ST112.pz[li] : ST112.px[li])[Math.floor(sP - dir * d)]) break; back = d; }
      let stopD = -1; for (let d = .45; d <= 40; d += .5) { const s = sP - dir * d; if (paved(s) && paved(s + 2.4) && paved(s - 2.4) && paved(s + 1.2) && paved(s - 1.2)) { stopD = d; break; } }
      const dist = Math.abs(c - lane);
      if (stopD >= 0) { back = 0; for (let d = 2; d <= 84; d += 2) { if (!pres[Math.floor(sP - dir * (stopD + d))]) break; back = d; } }
      out.push({ alongX, lane, dir, sP, back, dist, stopD, score: (stopD < 0 ? -200 : 40 - stopD * 1.6) + Math.min(back, 70) * .8 - dist * 2.2 }); } }
  out.sort((a, b) => b.score - a.score); return out[0] || { alongX: true, lane: pz, dir: 1, sP: px, back: 0, dist: 0, stopD: -1, score: -999 }; };
/* when it comes, the cars already in its lane near where it will stop are gone, and the ones behind queue behind it */
{ const old = bcTick112; bcTick112 = function (v) { const B = v.bc, had = !!(B && B.car); const r = old.apply(this, arguments);
    if (!had && B && B.car && v.st) { const C = B.car, rl = C.r; stKerbClear112(v, v.cam.x, v.cam.z); for (const ln of v.st.lanes) { if (ln.ax !== (rl.alongX ? 1 : 0) || Math.abs(ln.line - rl.lane) > .8) continue; ln.cars = ln.cars.filter(c => Math.abs(c.s - C.sStop) > 75); } }
    return r; }; }
/* [STREETS v1.12] END */
