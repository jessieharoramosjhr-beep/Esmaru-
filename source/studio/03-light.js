/* ===================== [PHOTO LIGHT 16] BEGIN · owner claudeA · HH.photoLight16 =====================
   The lamps of the studio, and what the lens can touch.

   Jessie, 30 Dec 2026: "In the dev photo mode, you should be able to like drag the lighting. Kind of like how you would in a photo shoot, and place it wherever in the photo in the shot", and a film of another
   game's photo studio at work: a key light 45 degrees to one side and as high, a weaker fill on the other side, a back light behind; soft boxes that take the hardness off a shadow; beams with an inner and an
   outer angle; lamps that reach only the people, or only the place.

   A lamp of a shot:  { name, kind, p: [x, y, z], aim: [x, y, z] or a person's id, i: brightness (1 = 100 %), r: reach in metres, size: metres across, inner, outer: the beam in degrees (outer 0: every way),
                        roll, hue 0-360 and sat 0-1 (or c: [r, g, b], or k: kelvin), who: 'all' | 'people' | 'world', shadow: false (only then it casts none), off, glow }
   The game's own lamps (L116) only have a place, a colour and a reach: enough for a fire. While the studio is open, and only once a lamp asks for more, the world's shaders are built again with a beam, a real
   shadow for every lamp (what the lamp sees, 1024 across, all eight on one sheet) with an edge as soft as the lamp is wide, and a list of bites the eraser took. On closing the old shaders come back: nothing of
   this is ever in the game that people play.
   Jessie, later that day, about a loaf that looked pasted on: "When you add objects like that, it should have shadows that come along with it. Like the lighting should affect every aspect of what's going on in that photo.
   Whether it's 3D models, whether it's objects, it should have that lighting hitting it, the shadows showing." So: every lamp casts unless somebody says it must not, everything in the shot stops light and is stopped by it, and
   where two things meet it is dark: the picture's own depth lies on the same sheet, and round every point the shaders ask how much of the space there is taken (phO).
   look(x, y, r): what is under that part of the picture: who or what, how far, which way it faces. By drawing it small from the lens with the shaders that make shadows: they write depth, and depth can be read. */
HH.photoLight16 = (() => {
  'use strict';
  const S = HH.photo16, { sin, cos, tan, min, max, hypot, atan2, acos, abs, PI, round, floor } = Math, RAD = PI / 180, cl = (v, a, b) => v < a ? a : v > b ? b : v;
  const M = { err: null, on: false, learnt: 0, tiles: 0, soft: 12, still: false, T: 1024, KINDS: null }, N = L116.NL; if (!S || !S.open) return M;
  const bad = (w, e) => { if (!M.err) { M.err = w + ': ' + String(e && e.stack || e).slice(0, 600); try { logErr(M.err, 'photoLight16'); } catch (_) {} } };

  /* ---------- the kinds, with what each is for ---------- */
  M.KINDS = {
    stage: { t: 'Stage light', d: 'A hard beam. Clear shadows, drama.', o: { outer: 50, inner: 20, size: .06, i: 1.2, r: 14, shadow: true } },
    softbox: { t: 'Soft box', d: 'A wide cloth square. Soft shadows, kind to faces.', o: { outer: 110, inner: 60, size: .8, i: 1, r: 12, shadow: true } },
    spot: { t: 'Narrow spot', d: 'A thin beam for one thing: eyes, a hand, a knife.', o: { outer: 16, inner: 8, size: .04, i: 1.6, r: 16, shadow: true } },
    fill: { t: 'Fill', d: 'Weak and very wide: its shadow is hardly there. Opens up the dark side.', o: { outer: 130, inner: 40, size: 1.2, i: .5, r: 12, shadow: true } },
    back: { t: 'Back light', d: 'From behind and above. Draws the edge of hair and shoulders.', o: { outer: 70, inner: 30, size: .15, i: .5, r: 12, shadow: true } },
    bulb: { t: 'Bare bulb', d: 'Shines every way.', o: { outer: 0, inner: 0, size: .06, i: 1, r: 8, shadow: true } },
    candle: { t: 'Candle', d: 'Small, low and warm.', o: { outer: 0, inner: 0, size: .02, i: .5, r: 3.5, shadow: true, k: 1900, glow: .5 } },
    lantern: { t: 'Lantern', d: 'Warm, every way, a glow of its own.', o: { outer: 0, inner: 0, size: .08, i: 1, r: 8, shadow: true, k: 2200, glow: .8 } },
    fire: { t: 'Fire', d: 'Wide, low and orange.', o: { outer: 0, inner: 0, size: .4, i: 1.8, r: 12, shadow: true, k: 1700, glow: 1.4 } },
    moon: { t: 'Moonlight', d: 'High, cool, even.', o: { outer: 60, inner: 45, size: .3, i: .8, r: 30, shadow: true, hue: 214, sat: .42 } }
  };
  const hsl = (h, s) => { h = ((h % 360) + 360) % 360 / 60; const x = 1 - abs(h % 2 - 1), c = h < 1 ? [1, x, 0] : h < 2 ? [x, 1, 0] : h < 3 ? [0, 1, x] : h < 4 ? [0, x, 1] : h < 5 ? [x, 0, 1] : [1, 0, x]; return c.map(v => 1 + (v - 1) * s); };
  /* the colour of a glowing body of so many kelvin, brightest part 1 (after Tanner Helland's fit) [S] */
  const kelvin = k => { const t = cl(k, 1000, 20000) / 100, R = t <= 66 ? 255 : 329.7 * (t - 60) ** -.1332, G = t <= 66 ? 99.47 * Math.log(t) - 161.12 : 288.12 * (t - 60) ** -.0755, B = t >= 66 ? 255 : t <= 19 ? 0 : 138.52 * Math.log(t - 10) - 305.04, c = [R, G, B].map(v => cl(v, 0, 255) / 255), m = max(...c); return c.map(v => (v / m) ** 1.35); };
  const colour = l => l.c || (l.hue != null ? hsl(l.hue, l.sat ?? .6) : kelvin(l.k || 5000)); M.colour = colour; M.hsl = hsl; M.kelvin = kelvin;
  M.make = (kind, o) => Object.assign({ kind, name: (M.KINDS[kind] || M.KINDS.bulb).t, p: [1, 1.6, 1], aim: [0, 1.2, 0] }, JSON.parse(JSON.stringify((M.KINDS[kind] || M.KINDS.bulb).o)), o);
  /* where a lamp looks: a point of the shot, or somebody's chest or face */
  const A0 = [0, 0, 0]; function aim(l) { if (typeof l.aim === 'string') { const a = S.cast[S.who(l.aim)]; if (a && a.W[15]) { const b = l.bone != null ? S.bones[l.bone] : 2; S.toShot(A0, [a.W[b * 16 + 12], a.W[b * 16 + 13], a.W[b * 16 + 14]]); return A0; } return [0, 1.3, 0]; } return l.aim || l.to || [l.p[0], l.p[1] - 1, l.p[2] - .001]; } M.aim = aim;
  /* the classic three round whoever is looked at: from the lens the key 45 degrees to one side and as high, the fill as far to the other side at half, the back light behind and above */
  M.three = (at, o) => { o = o || {}; const c = S.seen(), a0 = atan2(c.p[0] - at[0], c.p[2] - at[2]), d = o.d || 2.2, side = o.left ? -1 : 1, pt = (deg, el, r) => { const a = a0 + deg * RAD * side; return [+(at[0] + sin(a) * cos(el * RAD) * r).toFixed(3), +(at[1] + sin(el * RAD) * r).toFixed(3), +(at[2] + cos(a) * cos(el * RAD) * r).toFixed(3)]; }, aim = o.who || at.map(v => +v.toFixed(3));
    return [M.make('softbox', { name: 'Key', p: pt(45, 40, d), aim, i: 1 }), M.make('fill', { name: 'Fill', p: pt(-45, 20, d * 1.15), aim: at.slice(), i: .5 }), M.make('back', { name: 'Back light', p: pt(165, 45, d), aim, i: .2 * 2 })].map(l => { if (Array.isArray(l.aim)) l.aim = l.aim.slice(); return l; }); };

  /* ---------- the lamps of this picture, as numbers ---------- */
  const PL = new Float32Array(N * 4), PC = new Float32Array(N * 4), QC = [new Float32Array(N * 4), new Float32Array(N * 4)], A = new Float32Array(N * 4), B = new Float32Array(N * 4), C = new Float32Array(N * 4), D = new Float32Array(N * 4), W0 = [0, 0, 0], W1 = [0, 0, 0], MX = Array.from({ length: 8 }, () => new Float32Array(16)), EYE = new Float32Array(16); let count = 0, need = false, split = false, sun = 0;
  const LIVE = []; M.live = LIVE; M.any = () => (S.shot.strokes || []).length > 0 || S.shot.shade !== 0 && !!(S.shot.things.length || S.shot.people.length);
  function gather() {
    count = 0; split = false; let tile = 0, more = false; A.fill(0); B.fill(0); C.fill(0); D.fill(0); LIVE.length = 0; const s = S.shot;
    for (const l of s.lamps) { if (l.off || l.i === 0 || count >= N) continue; if (l.solo && false) continue; const o = count * 4, c = colour(l), i = l.i == null ? 1 : l.i, who = l.who || 'all'; S.toWorld(W0, l.p); S.toWorld(W1, aim(l)); let ax = W1[0] - W0[0], ay = W1[1] - W0[1], az = W1[2] - W0[2], q = hypot(ax, ay, az); if (q < 1e-4) { ax = 0; ay = -1; az = 0; q = 1; } ax /= q; ay /= q; az /= q;
      let rx = -az, rz = ax, h = hypot(rx, rz); if (h < 1e-4) { rx = 1; rz = 0; h = 1; } rx /= h; rz /= h; let ry = 0; if (l.roll) { const cr = cos(l.roll * RAD), sr = sin(l.roll * RAD), ux = -rz * ay, uy = rz * ax - rx * az, uz = rx * ay; rx = rx * cr + ux * sr; ry = uy * sr; rz = rz * cr + uz * sr; }
      PL[o] = W0[0]; PL[o + 1] = W0[1]; PL[o + 2] = W0[2]; PL[o + 3] = l.r || 6; for (let k = 0; k < 3; k++) { PC[o + k] = c[k] * Math.sqrt(i * 1.7); QC[0][o + k] = who === 'people' ? 0 : PC[o + k]; QC[1][o + k] = who === 'world' ? 0 : PC[o + k]; } PC[o + 3] = QC[0][o + 3] = QC[1][o + 3] = l.gloss ?? (l.kind === 'softbox' || l.kind === 'fill' ? .15 : 1);   /* how sharply it shows in wet and polished things: a wide soft light hardly does */ if (who !== 'all') split = true;
      const beam = l.outer > 0 && l.outer < 178; A[o] = ax; A[o + 1] = ay; A[o + 2] = az; A[o + 3] = beam ? cos(l.outer / 2 * RAD) : -2; B[o] = rx; B[o + 1] = ry; B[o + 2] = rz; B[o + 3] = beam ? max(cos(min(l.inner ?? l.outer * .5, l.outer - .5) / 2 * RAD), A[o + 3] + 1e-4) : -1; C[o] = -1; D[o] = l.size || .05; D[o + 1] = l.glow ? 1 : 0; D[o + 2] = beam ? cl(q, .25, 9) : 1; D[o + 3] = min(M.big ? 1024 : 512, L116.N); more = true;
      if (l.shadow !== false && tile < 8) { const f = beam ? min(l.outer + 6, 140) : 128, k = 1 / tan(f / 2 * RAD), nr = .06, fr = max(1, l.r || 6); C[o] = tile; C[o + 1] = k; C[o + 2] = nr; C[o + 3] = fr; proj(MX[tile], W0, ax, ay, az, rx, ry, rz, k, nr, fr); tile++; more = true; }
      LIVE.push(l); count++; }
    for (let i = count; i < N; i++) PL[i * 4 + 3] = 0; M.tiles = tile; need = more || M.bites.length > 0 || M.mine || M.any(); return tile;
  }
  /* what a lamp sees: a square picture k wide, as the game's own matrices are laid out (by columns) */
  function proj(m, p, ax, ay, az, rx, ry, rz, k, n, f) { const ux = ry * az - rz * ay, uy = rz * ax - rx * az, uz = rx * ay - ry * ax, a = (f + n) / (f - n), b = -2 * f * n / (f - n), row = (i, x, y, z, w) => { m[i] = x; m[4 + i] = y; m[8 + i] = z; m[12 + i] = w; }, d = (x, y, z) => -(x * p[0] + y * p[1] + z * p[2]); row(0, rx * k, ry * k, rz * k, d(rx, ry, rz) * k); row(1, ux * k, uy * k, uz * k, d(ux, uy, uz) * k); row(2, ax * a, ay * a, az * a, d(ax, ay, az) * a + b); row(3, ax, ay, az, d(ax, ay, az)); }

  /* light and shade that somebody painted on (17-paint): strokes of so many pieces. Room for as many as the machine lets a shader hold */
  const NH = gl.getParameter(gl.MAX_FRAGMENT_UNIFORM_VECTORS) >= 512 ? 40 : 8; M.hand = { max: NH, n: 0, A: new Float32Array(NH * 4), B: new Float32Array(NH * 4), C: new Float32Array(NH * 4), fill: null };
  /* ---------- the world's shaders learn it, and forget it ---------- */
  const GLX = `
uniform vec4 uPhA[${N}],uPhB[${N}],uPhC[${N}],uPhD[${N}];uniform sampler2D uPhS;uniform vec4 uPhQ;uniform vec4 uEr[64];uniform float uErN;
L116Q float phZ(L116Q vec2 u,L116Q vec2 o){return l116u(texture2D(uPhS,o+clamp(u,.003,.997)*.25));}
uniform L116Q mat4 uPhV;uniform L116Q vec4 uPhO,uPhP;
/* LIGHT AND SHADE PAINTED BY HAND. A: from, how wide; B: to, how many stops up or down; C: its colour, and which stroke it belongs to (a stroke is laid on once, however often it crosses itself) */
uniform L116Q vec4 uPnA[${NH}],uPnB[${NH}];uniform vec4 uPnC[${NH}];uniform float uPnN;
vec3 phLay(vec3 o,float k,float e,vec3 c){if(k<=0.)return o;if(e>50.){/* shine: what is polished or wet throws the light back. White hot along the middle of the brush, and round it the thing's own marks come up */e-=100.;float k3=k*k*k;o+=c*e*(.62*k3*k3+k3*(.05+o*1.1)+k*o*.35);vec3 h=max(o-.78,0.);return min(o,vec3(.78))+h/(1.+h*2.2);}o*=exp2(e*k*.62)*mix(vec3(1.),c,e>0.?k:0.);if(e>0.)o+=c*k*e*.005;vec3 h=max(o-.78,0.);return min(o,vec3(.78))+h/(1.+h*2.6);}
vec3 phPn(vec3 o,L116Q vec3 w){float k=0.,e=0.,id=-1.;vec3 c=vec3(1.);for(int i=0;i<${NH};i++){if(float(i)>=uPnN)break;L116Q vec4 a=uPnA[i],b=uPnB[i];L116Q vec3 ab=b.xyz-a.xyz,p=w-a.xyz;float d=distance(p,ab*clamp(dot(p,ab)/max(dot(ab,ab),1e-7),0.,1.))/a.w;if(uPnC[i].w!=id){o=phLay(o,k,e,c);k=0.;id=uPnC[i].w;e=b.w;c=uPnC[i].rgb;}if(d<1.){d=1.-d*d;k=max(k,d*d);}}return phLay(o,k,e,c);}
/* WHERE THINGS MEET. The picture's own depth, seen from the lens, lies in the lower half of the sheet. Round w points are tried in pairs, one each way: on open ground one of two is always in the ground and that is no shade;
   where both are inside something, light gets in from neither side. No grain on flat ground, no dark rim round what stands far in front (then nothing is known, and nothing is said). uPhO: how strong, how far round (m), how many pairs. uPhP: from depth to metres */
float phIn(L116Q vec3 p,L116Q float far){L116Q vec4 q=uPhV*vec4(p,1.);if(q.w<=.02)return 0.;L116Q vec2 u=q.xy/q.w*.5+.5;if(u.x<.001||u.y<.001||u.x>.999||u.y>.999)return 0.;
 L116Q float d=l116u(texture2D(uPhS,vec2(0.,.5)+u*.5))*2.-1.,z=uPhP.x/(d+uPhP.y),g=q.w-z;return g>.0012+.0011*q.w&&g<far?1.:0.;}
float phO(L116Q vec3 w){if(uPhO.x<=0.)return 1.;L116Q vec4 q=uPhV*vec4(w,1.);if(q.w<=.02||q.w>60.)return 1.;L116Q float R=uPhO.y*max(1.,q.w*.12),far=R*1.6+.05;
 float h=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+uPhQ.w*.618034),h2=fract(h*7.13+uPhQ.w*.7548777),s=0.,n=0.;
 for(int i=0;i<24;i++){if(float(i)>=uPhO.z)break;float f=float(i)+h2,y=1.-f/uPhO.z,r=sqrt(max(0.,1.-y*y)),t=float(i)*2.39996+h*6.2832,k=fract(float(i)*.618034+h);vec3 e=vec3(cos(t)*r,y,sin(t)*r)*R*(.06+.94*k*k);s+=max(0.,phIn(w+e,far)+phIn(w-e,far)-1.);n+=1.;}
 s=clamp(s/max(n,1.)*uPhO.x,0.,1.);return mix(1.-s,1.,smoothstep(40.,60.,q.w));}
/* how much of a lamp gets to w: 1 at what it is aimed at when it is set to 100 %, whatever the distance; from there it falls off with the square of the distance, as light does [S], and ends softly at its reach.
   Then its beam, and what stands in it. P lamp and reach, A where it looks and its outer edge, B its right hand and inner edge, C which quarter of the sheet, how wide, near and far, S how wide it is itself, -, how far off what it is aimed at stands */
float phL(vec4 P,vec4 A,vec4 B,vec4 C,vec4 S,L116Q vec3 w){if(P.w<=0.)return 0.;L116Q vec3 d=w-P.xyz;L116Q float z=dot(d,A.xyz),l=length(d);if(l>=P.w)return 0.;float e2=l/P.w;e2*=e2;e2=1.-e2*e2;float s2=S.x*S.x*.25+.0004,k=min(e2*e2*(S.z*S.z+s2)/(l*l+s2),9.);if(A.w>-1.5){k*=smoothstep(A.w,B.w,z/max(l,1e-4));if(k<=0.)return 0.;}
 if(C.x<-.5||z<C.z||uPhQ.x<.5)return k;L116Q vec3 U=cross(B.xyz,A.xyz);L116Q vec2 q=vec2(dot(d,B.xyz),dot(d,U))*C.y/z;float ed=max(abs(q.x),abs(q.y));if(ed>=.99)return k;q=q*.5+.5;L116Q vec2 o=vec2(mod(C.x+.01,4.)-.01,floor(C.x*.25+.01))*.25;o=floor(o*4.+.5)*.25;
 L116Q float fa=C.w,ne=C.z,tx=2.*z/(C.y*S.w),bz=.0012+tx*2.2,b;
#define PHB(e) (((fa+ne)/(fa-ne)-2.*fa*ne/((fa-ne)*max(z-(e),ne)))*.5+.5)
 b=PHB(bz);
 float a0=6.2832*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+uPhQ.w*.618034),ca=cos(a0),sa=sin(a0);mat2 R=mat2(ca,sa,-sa,ca);
 float pr=clamp(S.x*.03*C.y,.0012,.03);if(uPhQ.y>.5){float sr=clamp(S.x*.5*C.y/z*.5,.0012,.12),nb=0.;b=PHB(bz+min(sr*2.*z/C.y*.35,.03));L116Q float sm=0.;for(int i=0;i<7;i++){float f=float(i),r=sqrt((f+.5)/7.),t=f*2.39996;L116Q float v=phZ(q+R*vec2(cos(t),sin(t))*r*sr,o);if(v<b){sm+=v;nb+=1.;}}
 if(nb<.5)return k;sm/=nb;L116Q float zo=2.*fa*ne/((fa+ne)-(sm*2.-1.)*(fa-ne));pr=clamp(S.x*.5*(z-zo)/max(zo,.05)*C.y/z*.5,.0009,.12);}b=PHB(bz+min(pr*2.*z/C.y*.5,.03));
 float s=0.,c=0.;for(int i=0;i<16;i++){if(float(i)>=uPhQ.z)break;float f=float(i),r=sqrt((f+.5)/uPhQ.z),t=f*2.39996+1.3;s+=step(b,phZ(q+R*vec2(cos(t),sin(t))*r*pr,o));c+=1.;}
 return k*mix(s/max(c,1.),1.,smoothstep(.93,.99,ed));}
`;
  /* A face under three lamps. The game adds all its lamps to one, from where most of the light comes: right for a fire, and what made a key, a fill and a back light look like one flat lamp. Here each is kept
     (lsKQ: from where, lsKE: how bright, and how much of it reaches) and everything that asked for the one is asked again for each. */
  const EACH = 'for(int lk=0;lk<' + N + ';lk++){lsQ=lsKQ[lk];lsE=lsKE[lk].rgb;lsU=lsKE[lk].w;lsL=lsE*lsE;', KEEP = '{vec3 kQ=lsQ,kE=lsE,kL=lsL;float kU=lsU;', BACK = '}lsQ=kQ;lsE=kE;lsL=kL;lsU=kU;}';
  const src = pr => { const o = [null, null]; for (const s of gl.getAttachedShaders(pr.p) || []) o[gl.getShaderParameter(s, gl.SHADER_TYPE) === gl.VERTEX_SHADER ? 0 : 1] = gl.getShaderSource(s); return o; };
  const cut = (s, from, end) => { const a = s.indexOf(from); if (a < 0) return null; const b = s.indexOf(end, a); return b < 0 ? null : [a, b + end.length]; }, match = (s, i, o, c) => { let n = 0; for (; i < s.length; i++) { if (s[i] === o) n++; else if (s[i] === c && !--n) return i; } return -1; };
  const nocom = s => s.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/\/\/[^\n]*/g, '');
  function each(s) {   /* the people's shaders: every place that uses the one lamp */
    s = s.replace('float lsKeep16;', ''); let out = '', i = 0; const H = 'if(lsU>0.)';
    for (;;) { const k = s.indexOf(H, i); if (k < 0) break; const e = k + H.length, end = s[e] === '{' ? match(s, e, '{', '}') : s.indexOf(';', e), body = s.slice(k, end + 1); out += s.slice(i, k); out += /^if\(lsU>0\.\)wh\+=/.test(body) ? body : KEEP + EACH + body + BACK; i = end + 1; } s = out + s.slice(i);
    /* and where it stands in the middle of a sum */
    const R = /\(2\.\*lsHem\(\w+\.y\)\+lsE\)\*lsE\*\(/g; out = ''; i = 0; let m; while ((m = R.exec(s))) { const before = s.lastIndexOf(EACH, m.index); if (before >= 0 && s.indexOf(BACK, before) > m.index) continue; const end = match(s, m.index + m[0].length - 1, '(', ')'); let a = m.index; while (a > 0 && s[a] !== ';' && s[a] !== '{' && s[a] !== '}') a--; a++; out += s.slice(i, a) + 'vec3 lk16=vec3(0.);' + KEEP + EACH + 'lk16+=' + s.slice(m.index, end + 1) + ';' + BACK + s.slice(a, m.index) + 'lk16'; i = R.lastIndex = end + 1; } s = out + s.slice(i);
    return s;
  }
  function taught(fs) {
    if (fs.indexOf('vec3 l116Pz') < 0) return null; const people = /\blsLight\b/.test(fs) && !/uniform vec4 uMp\b/.test(fs), thing = /uniform vec4 uMp\b/.test(fs), L = w => 'phL(uL116PL[i],uPhA[i],uPhB[i],uPhC[i],uPhD[i],' + w + ')'; let out = nocom(fs), ok = 0; const put = (a, b) => { if (out.indexOf(a) < 0) return false; out = out.replace(a, () => b); return true; };
    /* the world: each lamp from its own side, added as light is added */
    if (put('if(r2<R2){float a=1.-r2/R2;float iq=', 'if(uPhD[i].w>.5){float nl=clamp(dot(n,d)*inversesqrt(r2+1e-6)*(1.-l116Up)+l116Up*.6,0.,1.);if(nl>0.){vec3 c6=uL116PC[i].rgb;s2+=c6*c6*(' + L('w') + '*nl);}}else if(r2<R2){float a=1.-r2/R2;float iq=')) ok++;
    { const r = cut(out, 'vec3 l116pts(', 'l116Pz=s;return s;}'); if (!r) return null; out = out.slice(0, r[0]) + out.slice(...r).replace('vec3 s=vec3(0.);', 'vec3 s=vec3(0.),s2=vec3(0.);').replace('l116Pz=s;return s;}', 's=sqrt(s*s+s2);l116Pz=s;return s;}') + out.slice(r[1]); }
    { const r = cut(out, 'vec3 l116air(', 'return c;}'); if (r) out = out.slice(0, r[0]) + out.slice(...r).replace('uL116PC[i].rgb', '(uL116PC[i].rgb*mix(1.,uPhD[i].y,min(uPhD[i].w,1.)))') + out.slice(r[1]); }
    if (people) { const r = cut(out, 'void lsLight(', 'l116Pz=lsE;'); if (!r) return null; let b = out.slice(...r); if (b.indexOf('if(r2<R2){float f=1.-r2/R2;') < 0) return null;
      b = b.replace('{vec4 p=uL116PL[i];', '{lsKQ[i]=vec3(0.,1.,0.);lsKE[i]=vec4(0.);vec4 p=uL116PL[i];').replace('if(r2<R2){float f=1.-r2/R2;', 'if(uPhD[i].w>.5){float k6=' + L('vL116W') + ';if(k6>1e-5){vec3 c=uL116PC[i].rgb*sqrt(k6);lsKQ[i]=d*inversesqrt(r2+1e-6);lsKE[i]=vec4(c,1.);lsE+=c;q+=lsKQ[i]*c.r;s+=c.r;}}else if(r2<R2){float f=1.-r2/R2;').replace(/lsE\+=c;q\+=d\*/, 'lsKQ[i]=d*inversesqrt(r2+1e-4);lsKE[i]=vec4(c,1.);lsE+=c;q+=d*');
      out = out.slice(0, r[0]) + 'vec3 lsKQ[' + N + '];vec4 lsKE[' + N + '];' + b + out.slice(r[1]); put('lsU*=smoothstep(c.w-.30,c.w+.18,dot(b,lsQ));', 'lsU*=smoothstep(c.w-.30,c.w+.18,dot(b,lsQ));for(int i=0;i<' + N + ';i++)lsKE[i].w*=smoothstep(c.w-.30,c.w+.18,dot(b,lsKQ[i]));'); out = each(out); }
    if (thing) { if (!put('if(r2<R2){float a=1.-r2/R2,iq=', 'if(r2<R2){float k6=uPhD[i].w>.5?sqrt(' + L('vL116W') + '):-1.;float a=1.-r2/R2,iq=') || !put('vec3 c=uL116PC[i].rgb*a*o1;', 'vec3 c=uL116PC[i].rgb*(k6<0.?a:k6)*o1;')) return null; }
    put('vec3 s5=uL116PC[i].rgb*', 'vec3 s5=uL116PC[i].rgb*(uPhD[i].w>.5?sqrt(' + L('p') + '):1.)*');
    /* one eye for everything. By night the game takes the colour out of what is dark and turns it blue, skin less than stone, things more than skin: right for walking about, and in a picture it is what made a loaf look laid over the scene. In the
       studio the camera sees colours as they are, by every light, unless the shot asks for the night's eye (shot.nightEye, 0 to 1) */
    out = out.replace(/\buLk\.x\b/g, '(uLk.x*uPhN)').replace(/\buL116E\.z\b/g, '(uL116E.z*uPhN)'); { const pm = /precision\s+\w+\s+float\s*;/.exec(out), at = pm ? pm.index + pm[0].length : -1; if (at < 0) return null; out = out.slice(0, at) + '\nuniform float uPhN;\nvec3 phW(vec3 v){return mix(vec3(dot(v,vec3(.3,.59,.11))),v,uPhN);}vec3 phJ(vec3 a,vec3 k){return mix(sqrt(max(a*a+2.*phW(a)*k+k*k,0.)),a+k,uPhN);}\n' + out.slice(at); }
    /* and one way to add a lamp to the sky. This world's numbers are roots of light, so sky and lamp added as they stand take each other's colour: a white lamp under a blue night came out blue, on skin (which reckons with it fully) more than on stone. The lamp keeps its brightness and its own colour (phJ) */
    if (people) out = out.replace(/2\.\*hm\+/g, '2.*phW(hm)+').replace(/2\.\*(lsHem\([a-zA-Z]+\.y\))\+/g, '2.*phW($1)+'); if (thing) { put('vec3 lit=amb+C*df*sh*mix(1.,ao,.4);', 'vec3 lit=phJ(amb,C*df*sh*mix(1.,ao,.4));'); put('lit=sqrt(lit*lit+lm);', 'lit=phJ(lit,sqrt(lm));'); }
    put('L116K=uSkyCol*(hem116+uL116C*(d116*sh116+tr116*(.35+.65*sh116)));', 'L116K=uSkyCol*phJ(hem116,uL116C*(d116*sh116+tr116*(.35+.65*sh116)));');
    const k = out.search(/vec3 l116Pz\b/); out = out.slice(0, k) + GLX + out.slice(k); const mm = /void\s+main\s*\(\s*\)\s*\{/.exec(out); if (!mm) return null; const e = mm.index + mm[0].length;
    { const z = match(out, e - 1, '{', '}'); if (z > 0) out = out.slice(0, z) + 'if(uPnN>.5)gl_FragColor.rgb=phPn(gl_FragColor.rgb,vL116W);if(uPhO.x>0.){float o6=phO(vL116W);o6=mix(o6,1.,.35*clamp(dot(gl_FragColor.rgb,vec3(.33)),0.,1.));gl_FragColor.rgb*=mix(o6,1.,.12);}if(uPhP.w>.5){/* it is only asked how far away it is */if(gl_FragColor.a<.45)discard;L116Q vec4 e6=fract(gl_FragCoord.z*vec4(1.,255.,65025.,16581375.));gl_FragColor=e6-e6.yzww*vec4(1./255.,1./255.,1./255.,0.);}' + out.slice(z); }
    return out.slice(0, e) + 'if(uErN>.5)for(int i=0;i<64;i++){if(float(i)>=uErN)break;vec4 e16=uEr[i];if(distance(vL116W,e16.xyz)<e16.w)discard;}' + out.slice(e);
  }
  const OLD = new Map(); let UNIT = 0;
  /* built by hand: the game's own builder would teach these sources everything a second time. The corners keep their numbers, so what is bound stays bound */
  function make(vs, fs, old) { const p = gl.createProgram(), o = { p, u: {}, a: {} }; for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); }
    let n = gl.getProgramParameter(old, gl.ACTIVE_ATTRIBUTES); for (let i = 0; i < n; i++) { const a = gl.getActiveAttrib(old, i); gl.bindAttribLocation(p, gl.getAttribLocation(old, a.name), a.name); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'link');
    n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); o.u[a.name] = gl.getUniformLocation(p, a.name); } n = gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES); for (let i = 0; i < n; i++) { const a = gl.getActiveAttrib(p, i); o.a[a.name] = gl.getAttribLocation(p, a.name); } return o; }
  const skinned = t => HH.photoSkin16 && HH.photoSkin16.teachF ? HH.photoSkin16.teachF(t) : t;
  /* what is worn, against the skin it lies on: close to a lens a cord of three millimetres sinks into the arm it is wound round and comes out in tatters. In a picture it is held in front of the skin by shot.lift (metres) */
  const LIFT = vs => vs.indexOf('min(uNear,vD*.02)') < 0 ? vs : 'uniform float uPhL;\n' + vs.replace('min(uNear,vD*.02)', 'max(min(uNear,vD*.02),uPhL)');
  function learn(pr) {
    pr.ph16 = 1; const [vs0, fs] = src(pr), vs = LIFT(vs0), t = fs && taught(fs); if (!t) return; let np; try { np = make(HH.photoMuscles16 && HH.photoMuscles16.teach ? HH.photoMuscles16.teach(vs) : vs, skinned(HH.photoMuscles16 && HH.photoMuscles16.teachF ? HH.photoMuscles16.teachF(t) : t), pr.p); } catch (e) { bad('shader', e); return; } const old = pr.p, n = gl.getProgramParameter(old, gl.ACTIVE_UNIFORMS), keep = []; gl.useProgram(old);
    for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(old, i); if (a.size > 1) continue; const l = gl.getUniformLocation(old, a.name); if (l) keep.push([a, gl.getUniform(old, l)]); } gl.useProgram(np.p);
    for (const [a, v] of keep) { const l = np.u[a.name]; if (!l || v == null) continue; const T = a.type; try { if (T === gl.FLOAT) gl.uniform1f(l, v); else if (T === gl.FLOAT_VEC2) gl.uniform2fv(l, v); else if (T === gl.FLOAT_VEC3) gl.uniform3fv(l, v); else if (T === gl.FLOAT_VEC4) gl.uniform4fv(l, v); else if (T === gl.INT || T === gl.SAMPLER_2D || T === gl.BOOL) gl.uniform1i(l, +v); else if (T === gl.FLOAT_MAT4) gl.uniformMatrix4fv(l, false, v); else if (T === gl.FLOAT_MAT3) gl.uniformMatrix3fv(l, false, v); } catch (_) {} }
    const o = { p: pr.p, u: pr.u, a: pr.a, x: {} }; for (const k of Object.keys(pr)) if (k !== 'p' && k !== 'u' && k !== 'a' && typeof WebGLUniformLocation !== 'undefined' && pr[k] instanceof WebGLUniformLocation) { o.x[k] = pr[k]; pr[k] = gl.getUniformLocation(np.p, k); }
    pr.p = np.p; pr.u = np.u; pr.a = np.a; pr.who16 = /\blsLight\b/.test(fs) && !/uniform vec4 uMp\b/.test(fs) ? 1 : 0; pr.thing16 = /uniform vec4 uMp\b/.test(fs) ? 1 : 0; OLD.set(pr, o); M.learnt++;
    gl.uniform1i(np.u.uPhS, UNIT); gl.uniform1f(np.u.uErN, 0);
  }
  const unit = () => { if (!UNIT) UNIT = min(gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS), gl.getParameter(gl.MAX_COMBINED_TEXTURE_IMAGE_UNITS)) > 16 ? 16 : 12; };
  function learnAll() { unit(); const was = gl.getParameter(gl.CURRENT_PROGRAM); for (const pr of L116.progs) if (!pr.ph16 && pr.p) { const cur = pr.p === was; learn(pr); if (cur) gl.useProgram(pr.p); } }
  /* a face that is posed needs only the programs of skin and lashes to know more: the other fifty stay as they are, and nothing stops while they are made anew */
  function learnFaces() { const L = LEADSKIN16; unit(); for (const pr of [L.skin(), L.fine()]) if (!pr.ph16 && pr.p) { const was = gl.getParameter(gl.CURRENT_PROGRAM), cur = pr.p === was; learn(pr); gl.useProgram(cur ? pr.p : was); } }
  function forget() { for (const [pr, o] of OLD) { const np = pr.p; pr.p = o.p; pr.u = o.u; pr.a = o.a; Object.assign(pr, o.x); gl.deleteProgram(np); } for (const pr of L116.progs) delete pr.ph16; OLD.clear(); M.learnt = 0; }

  /* ---------- the lamps' own shadows ---------- */
  let sheet = null, MINE = null, MN = 0, stamp = 0; const tex = (w, h) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.bindTexture(gl.TEXTURE_2D, null); return t; };
  { const was = l116Matrix; l116Matrix = function () { return MINE || was.apply(this, arguments); }; }
  const passFrom = (was, st, m, n, r) => { const N0 = L116.N, R0 = L116.R; MINE = m; L116.N = n; if (r > R0) L116.R = r; try { was(st); } finally { MINE = null; L116.N = N0; L116.R = R0; } };
  const lay = (x, y, n) => { const fb = gl.getParameter(gl.FRAMEBUFFER_BINDING); gl.bindFramebuffer(gl.FRAMEBUFFER, L116.fbo); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, sheet.t); gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, x, y, 0, 0, n, n); gl.bindTexture(gl.TEXTURE_2D, null); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); };
  /* ---------- everybody throws the shadow of the body that is drawn ---------- */
  /* In play a person's shadow is seventeen rounded limbs (055zzzzzzzr): right for a sun low over the sea, and no fingers, no hair, no folds. Here the people are drawn once more, as they stand, from the lamp's place, with the very shaders that draw them: these
     have learnt to say how far away they are instead of what colour (uPhP.w). What a shader cannot say so leaves no mark. Never outside the studio */
  const KVP = new Float32Array(16), QV = [0, 0, 0, 0], OV = [0, 0, 0, 0]; let deep = false;
  const tell = on => { for (const pr of OLD.keys()) { const u = pr.u; if (!u.uPhP) continue; gl.useProgram(pr.p); if (on) { gl.uniform4f(u.uPhQ, 0, 0, 1, 0); gl.uniform4f(u.uPhO, 0, 0, 0, 0); gl.uniform4f(u.uPhP, 0, 0, 0, 1); } else { gl.uniform4f(u.uPhQ, QV[0], QV[1], QV[2], QV[3]); gl.uniform4f(u.uPhO, OV[0], OV[1], OV[2], OV[3]); gl.uniform4f(u.uPhP, PP[0], PP[1], 0, 0); } } };
  function bodies(m) {
    if (deep) return; deep = true; const ok = new Set(), own = {}, F = ['enable', 'useProgram', 'depthMask', 'colorMask'], q0 = C117.q, h0 = C117.horses; for (const pr of OLD.keys()) if (pr.u.uPhP) ok.add(pr.p); for (const f of F) if (Object.prototype.hasOwnProperty.call(gl, f)) own[f] = gl[f]; const en = gl.enable, up = gl.useProgram, dm = gl.depthMask, cm = gl.colorMask;
    KVP.set(mVP); try { tell(true); mVP.set(m); gl.disable(gl.BLEND); gl.enable = c => { if (c !== gl.BLEND) en.call(gl, c); }; gl.useProgram = p => { up.call(gl, p); const y = ok.has(p); cm.call(gl, y, y, y, y); dm.call(gl, y); }; gl.depthMask = gl.colorMask = () => {}; C117.horses = null; c117DrawActors(null); }
    finally { for (const f of F) if (own[f]) gl[f] = own[f]; else delete gl[f]; gl.colorMask(true, true, true, true); gl.depthMask(true); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); mVP.set(KVP); C117.q = q0; C117.horses = h0; tell(false); deep = false; } }
  { const was = c117ActorShadow; c117ActorShadow = function (m) { if (!S.on || !M.on || !OLD.size || S.fast || S.off3 || M.lazy || deep || !C117.cast.length || !MINE && L116.R > 10 && !C117.depth) return was.apply(this, arguments); try { bodies(m); } catch (e) { bad('bodies', e); return was.apply(this, arguments); } }; }
  let turn = 0, seen0 = false; const PP = [0, 0], shade = () => { const v = S.shot.shade; return (v == null ? 1 : v) > 0 ; };
  { const was = l116ShadowPass; l116ShadowPass = function (st) {
    if (!S.on || S.off3 || MINE) return was.apply(this, arguments);
    try { const n = gather(); if (need) { learnAll(); M.on = true; } else if (HH.photoMuscles16 && HH.photoMuscles16.any && HH.photoMuscles16.any() || HH.photoSkin16 && HH.photoSkin16.want && HH.photoSkin16.want()) learnFaces(); if (need && !S.fast && !(M.still && M.done)) { const T = M.T = min(M.big ? 1024 : 512, L116.N); if (!sheet || sheet.T !== T) { if (sheet) gl.deleteTexture(sheet.t); sheet = { T, t: tex(T * 4, T * 4) }; M.done = false; }
        /* on the desk one lamp's shadow a picture is enough: they take turns; a picture that is kept gets them all */
        for (let i = 0; i < n; i++) { if ((M.lazy || !S.busy) && M.done && i !== turn % n) continue; passFrom(was, st, MX[i], T, 12); lay((i % 4) * T, (i >> 2) * T, T); } turn++;
        /* and what the lens sees, for the shade where things meet. As large as the game's own shadow picture may be; a smaller one is asked for again by its size */
        if (shade()) { EYE.set(mVP); PP[0] = mProj[14]; PP[1] = mProj[10]; const V = min(T * 2, L116.N); if (V === T * 2) { const q9 = C117.q; if (q9.some(q => q.it && q.it.only)) C117.q = q9.filter(q => !(q.it && q.it.only)); /* a card that only throws a shadow is not seen by the lens */ try { passFrom(was, st, EYE, V, 14); } finally { C117.q = q9; } lay(0, T * 2, V); seen0 = true; } else seen0 = false; } M.done = true; } } catch (e) { bad('shadow', e); }
    return was.apply(this, arguments); }; }
  /* the studio's lamps burn as bright as they are set, at any hour, without a flicker */
  { const was = l116Lights; l116Lights = function (st) { const r = was.apply(this, arguments); if (!S.on || S.off3) return r; const own = S.shot.lampsOnly !== false; if (S.fast || own && !count) { for (let i = 0; i < N; i++) L116.pl[i * 4 + 3] = 0; return r; } if (!count) return r;
    let n = count; if (!own) for (let i = 0; i < N && n < N; i++) if (L116.pl[i * 4 + 3] > 0) { for (let k = 0; k < 4; k++) { PL[n * 4 + k] = L116.pl[i * 4 + k]; PC[n * 4 + k] = QC[0][n * 4 + k] = QC[1][n * 4 + k] = L116.pc[i * 4 + k]; } n++; } for (; n < N; n++) PL[n * 4 + 3] = 0; L116.pl.set(PL); L116.pc.set(PC); L116.ph.fill(0); L116.np = n; return r; }; }

  /* ---------- what each shader is told ---------- */
  const ER = new Float32Array(256); let world = 0;
  M.bites = [];   /* what the eraser took out of the island itself: [x, y, z, r] in the world */
  function bite(pr, list, n) { const u = pr.u; if (!u.uErN) return; gl.uniform1f(u.uErN, n); if (n) gl.uniform4fv(u['uEr[0]'] || u.uEr, list); }
  { const was = l116Camera; l116Camera = function () { const r = was.apply(this, arguments); if (!S.on || !M.on || !L116.active) return r; try { if (M.hand.fill) M.hand.fill();
      const seen = sheet && M.tiles ? 1 : 0; gl.activeTexture(gl.TEXTURE0 + UNIT); gl.bindTexture(gl.TEXTURE_2D, sheet ? sheet.t : null); gl.activeTexture(gl.TEXTURE0); world = min(64, M.bites.length); for (let i = 0; i < world; i++) ER.set(M.bites[i], i * 4);
      for (const pr of OLD.keys()) { const u = pr.u; if (!u.uPhQ && !u['uPhA[0]']) continue; gl.useProgram(pr.p); gl.uniform4fv(u['uPhA[0]'] || u.uPhA, A); gl.uniform4fv(u['uPhB[0]'] || u.uPhB, B); gl.uniform4fv(u['uPhC[0]'] || u.uPhC, C); gl.uniform4fv(u['uPhD[0]'] || u.uPhD, D); if (u.uPhQ) { QV[0] = S.fast ? 0 : seen; QV[1] = M.lazy ? 0 : 1; QV[2] = S.fast ? 1 : M.lazy ? 4 : M.soft; QV[3] = stamp % 64; gl.uniform4f(u.uPhQ, QV[0], QV[1], QV[2], QV[3]); } if (u.uPhS) gl.uniform1i(u.uPhS, UNIT); if (u.uPhL) gl.uniform1f(u.uPhL, S.shot.lift ?? (S.shot.oldLight ? 0 : .0045)); if (u.uPhN) gl.uniform1f(u.uPhN, S.shot.nightEye ?? (S.shot.oldLight ? 1 : 0)); if (u.uPnN) { const H = M.hand; gl.uniform1f(u.uPnN, H.n); if (H.n) { gl.uniform4fv(u['uPnA[0]'] || u.uPnA, H.A); gl.uniform4fv(u['uPnB[0]'] || u.uPnB, H.B); gl.uniform4fv(u['uPnC[0]'] || u.uPnC, H.C); } } if (u.uPhO) { OV[0] = S.fast || !seen0 || !sheet || !shade() ? 0 : 1.7 * (S.shot.shade ?? 1); OV[1] = S.shot.shadeR || .3; OV[2] = M.lazy || !S.busy ? 8 : 24; gl.uniform4f(u.uPhO, OV[0], OV[1], OV[2], 0); gl.uniform4f(u.uPhP, PP[0], PP[1], 0, 0); gl.uniformMatrix4fv(u.uPhV, false, EYE); } if (split && (u['uL116PC[0]'] || u.uL116PC)) gl.uniform4fv(u['uL116PC[0]'] || u.uL116PC, QC[pr.who16]); bite(pr, ER, pr.who16 || pr.thing16 ? 0 : world); }
      stamp++; gl.useProgram(progT.p); } catch (e) { bad('camera', e); } return r; }; }

  /* ---------- the eraser: bites out of one body or one thing ---------- */
  /* they are kept where they were bitten: on a bone, or in the thing's own metres, so they stay gone from every side and go along when it moves. { b: bone, p, r } */
  const BT = new Float32Array(256); function onBody(a) { const L = a.p.erase; let n = 0; for (const e of L) { if (n >= 64) break; const m = (e.b || 0) * 16, W = a.W, k = n * 4; if (!W[15]) break; for (let i = 0; i < 3; i++) BT[k + i] = W[m + i] * e.p[0] + W[m + 4 + i] * e.p[1] + W[m + 8 + i] * e.p[2] + W[m + 12 + i]; BT[k + 3] = e.r; n++; } return n; }
  function onThing(it, X) { let n = 0; const s = hypot(X[0], X[1], X[2]); for (const e of it.erase) { if (n >= 64) break; const k = n * 4; for (let i = 0; i < 3; i++) BT[k + i] = X[i] * e.p[0] + X[4 + i] * e.p[1] + X[8 + i] * e.p[2] + X[12 + i]; BT[k + 3] = e.r * s; n++; } return n; }
  const people = (n) => { const was = gl.getParameter(gl.CURRENT_PROGRAM); for (const pr of OLD.keys()) if (pr.who16) { gl.useProgram(pr.p); bite(pr, BT, n); } gl.useProgram(was); };
  let bitten = null; HH.on('drawHumanMesh:before', function (dn, age, ok, eff, x, y, z, yaw, anim, mvf, t, o, L) { if (!M.on || !S.on || !o || o.pose117 !== 'photo16') return; const a = S.cast[o.k117]; if (a && a.p.erase && a.p.erase.length) { bitten = a; people(onBody(a)); } }, { id: 'drawHumanMesh:before@photoLight16', owner: 'claudeA', order: 99990 });
  /* Lisuna and Mateo are drawn, clothes and all, round the outside of that call (055zzz7, 055zzz7l), when its own ends have long been reached: for them the bites hold until everything is drawn */
  let bared = false;   /* bare: true on a person: what was sewn for them stays off for this shot (a close-up of an arm that wears something else) */
  let held = null; { const was = drawHumanMesh; drawHumanMesh = function () { const o = arguments[11], a = S.on && o && o.pose117 === 'photo16' ? S.cast[o.k117] : null; if (a && a.p.bare && !bared) { const d = arguments[0], w0 = d.wearOff16, f = typeof PEOPLEHAIR16 !== 'undefined' && PEOPLEHAIR16.fileOf(d), e = f && PEOPLE16.sets.get(f), q = e && e.dress, G = typeof GARB16 !== 'undefined' ? GARB16 : null, us = G && G.usable; bared = true; d.wearOff16 = 0x3fffffff; if (q) e.dress = null; if (G) G.usable = () => false; try { return drawHumanMesh.apply(this, arguments); } finally { bared = false; d.wearOff16 = w0; if (q) e.dress = q; if (G) G.usable = us; } } if (held || !a || !M.on || !a.p.erase || !a.p.erase.length) return was.apply(this, arguments); held = a; people(onBody(a)); try { return was.apply(this, arguments); } finally { held = null; people(0); } }; try { window.drawHumanMesh = drawHumanMesh; } catch (_) {} }
  HH.on('drawHumanMesh:after', function () { if (!bitten) return; bitten = null; if (!held) people(0); }, { id: 'drawHumanMesh:after@photoLight16', owner: 'claudeA', order: 9e6 }   /* after the clothes, which are drawn when the body is done (900021) */);
  { const was = c117Draw; c117Draw = function (L) { if (!M.on || !S.on || !C117.q.some(q => q.it && q.it.erase && q.it.erase.length)) return was.apply(this, arguments); const all = C117.q, B1 = all.filter(q => q.it && q.it.erase && q.it.erase.length); C117.q = all.filter(q => !B1.includes(q)); try { was.apply(this, arguments); for (const q of B1) { const n = onThing(q.it, q.M); for (const pr of OLD.keys()) if (!pr.who16) { gl.useProgram(pr.p); bite(pr, BT, n); } C117.q = [q]; was.apply(this, arguments); } } finally { C117.q = all; for (const pr of OLD.keys()) if (!pr.who16) { gl.useProgram(pr.p); bite(pr, ER, pr.thing16 ? 0 : world); } try { restoreProgE(); } catch (_) {} } }; }

  /* ---------- what is under a finger ---------- */
  /* the picture's matrix, with only the square round (x, y) in it: x, y in clip space, hx, hy half its size there */
  const CM = new Float32Array(16), INV = new Float32Array(16), RES = 24; let eyeFb = null, buf = null;
  function crop(x, y, hx, hy) { for (let i = 0; i < 4; i++) { const w = mVP[i * 4 + 3]; CM[i * 4] = (mVP[i * 4] - x * w) / hx; CM[i * 4 + 1] = (mVP[i * 4 + 1] - y * w) / hy; CM[i * 4 + 2] = mVP[i * 4 + 2]; CM[i * 4 + 3] = w; } return CM; }
  const unpack = (b, i) => (b[i] + b[i + 1] / 255 + b[i + 2] / 65025 + b[i + 3] / 16581375) / 255;
  function clean(n) { gl.bindFramebuffer(gl.FRAMEBUFFER, L116.fbo); gl.viewport(0, 0, n, n); gl.clearColor(1, 1, 1, 1); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.disable(gl.CULL_FACE); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); }
  /* depths of a square of n by n points: only the world, only one person, only one thing */
  function depths(n, m, what) { const q0 = C117.q, c0 = C117.cast, fb = gl.getParameter(gl.FRAMEBUFFER_BINDING), vp = gl.getParameter(gl.VIEWPORT); C117.depth++; try { C117.q = what.q || []; C117.cast = what.c || []; if (what.world) passFrom(shadow0, L116.st || { D: [0, 1, 0] }, m, n); else { gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, null); gl.activeTexture(gl.TEXTURE0); clean(n); if (C117.q.length) c117Shadow(m, L116.PK); if (C117.cast.length) c117ActorShadow(m); } gl.bindFramebuffer(gl.FRAMEBUFFER, L116.fbo); if (!buf || buf.length !== n * n * 4) buf = new Uint8Array(n * n * 4); gl.readPixels(0, 0, n, n, gl.RGBA, gl.UNSIGNED_BYTE, buf); } finally { C117.q = q0; C117.cast = c0; C117.depth--; gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(vp[0], vp[1], vp[2], vp[3]); gl.enable(gl.CULL_FACE); } const o = new Float32Array(n * n); for (let i = 0; i < o.length; i++) o[i] = unpack(buf, i * 4); return o; }
  const shadow0 = l116ShadowPass;
  M.depths = depths;   /* for whoever wants to know where something ends, seen from anywhere: 16-touch.js */
  function back(o, x, y, d) { const z = d * 2 - 1, w = INV[3] * x + INV[7] * y + INV[11] * z + INV[15]; for (let i = 0; i < 3; i++) o[i] = (INV[i] * x + INV[4 + i] * y + INV[8 + i] * z + INV[12 + i]) / w; return o; }
  /* x, y in shares of the canvas (0 to 1, from the top left), r how far round it. Gives a grid of what is seen there: { n, at(i, j) -> { kind: 'person' | 'thing' | 'world' | null, i, it, w: [x, y, z], d } } and the middle one, with the way it faces */
  const LIMBS = [[0, 11, .2], [11, 1, .2], [1, 13, .19], [13, 2, .13], [3, 4, .1], [4, 19, .09], [5, 6, .1], [6, 21, .09], [7, 8, .15], [8, 22, .12], [9, 10, .15], [10, 24, .12], [22, 23, .08], [24, 25, .08], [7, 9, .2]];
  M.look = function (x, y, r, o) {
    o = o || {}; const n = o.n || RES, cx = x * 2 - 1, cy = 1 - y * 2, asp = cv.width / max(1, cv.height), hx = (r || .012) * 2, hy = hx * asp, m = crop(cx, cy, hx, hy); if (!l116Inv(mVP, INV)) return null; const best = new Float32Array(n * n).fill(1), id = new Int16Array(n * n).fill(-1), T = []; let was = 0;
    const lay = (d, t) => { let k = -1; for (let i = 0; i < d.length; i++) if (d[i] < best[i] - 1e-7) { best[i] = d[i]; if (k < 0) { k = T.length; T.push(t); } id[i] = k; } };
    const dressed = [];   /* what people wear is drawn with the island, not with the bodies: what lies on somebody's bones is theirs */
    const wearer = w => { for (const a of S.cast) { const W = a.W; if (a.p.off || !W[15] || hypot(W[12] - w[0], W[13] - w[1], W[14] - w[2]) > 1.5) continue; for (const [b, c, r] of LIMBS) { const p = b * 16 + 12, q = c * 16 + 12, x = W[q] - W[p], y = W[q + 1] - W[p + 1], z = W[q + 2] - W[p + 2], t = max(0, min(1, ((w[0] - W[p]) * x + (w[1] - W[p + 1]) * y + (w[2] - W[p + 2]) * z) / (x * x + y * y + z * z || 1))); if (hypot(w[0] - W[p] - x * t, w[1] - W[p + 1] - y * t, w[2] - W[p + 2] - z * t) < r) return dressed[a.i] || (dressed[a.i] = { kind: 'person', i: a.i, it: a.p, a, worn: true }); } } return null; };
    /* flat: only how far everything is, not what: three small pictures however many people and things there are */
    if (o.flat) { try { const all = C117.q.filter(q => q.it && !(o.through && q.it.only)), c = C117.cast.slice(); lay(depths(n, m, { world: true }), { kind: 'any' }); if (c.length) lay(depths(n, m, { c }), { kind: 'any' }); if (all.length) lay(depths(n, m, { q: all }), { kind: 'any' }); } catch (e) { bad('look', e); } return { n, at: (i, j) => { const k = j * n + i; return id[k] < 0 ? null : { d: best[k], kind: 'any', w: back([0, 0, 0], cx + ((i + .5) / n * 2 - 1) * hx, cy + ((j + .5) / n * 2 - 1) * hy, best[k]) }; } }; }
    try { if (!o.only || o.only === 'world') lay(depths(n, m, { world: true }), { kind: 'world' }); if (!o.only || o.only === 'person') for (const a of S.cast) { if (a.p.off) continue; const c = C117.cast.filter(q => q === a.opt); lay(depths(n, m, { c: c.length ? c : [a.opt] }), { kind: 'person', i: a.i, it: a.p, a }); } if (!o.only || o.only === 'thing') { const all = C117.q.filter(q => q.it && !(o.through && q.it.only)), any = all.length ? depths(n, m, { q: all }) : null; if (any && any.some((d, i) => d < best[i])) for (const q of all) lay(depths(n, m, { q: [q] }), { kind: 'thing', it: q.it, q }); } } catch (e) { bad('look', e); }
    const at = (i, j) => { const k = j * n + i, t = T[id[k]]; if (!t || id[k] < 0) return null; const w = back([0, 0, 0], cx + ((i + .5) / n * 2 - 1) * hx, cy + ((j + .5) / n * 2 - 1) * hy, best[k]); return Object.assign({ d: best[k], w }, t.kind === 'world' && best[k] < 1 && wearer(w) || t); };
    const h = n >> 1, mid = at(h, h); if (mid) { const f = (i, j) => { const q = at(i, j); return q && hypot(q.w[0] - mid.w[0], q.w[1] - mid.w[1], q.w[2] - mid.w[2]) < .4 ? q.w : null; }, a = f(h + 2, h) || f(h + 1, h), b = f(h - 2, h) || f(h - 1, h) || mid.w, c = f(h, h + 2) || f(h, h + 1), e = f(h, h - 2) || f(h, h - 1) || mid.w; let N1 = [0, 1, 0]; if (a && c) { const u = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], v = [c[0] - e[0], c[1] - e[1], c[2] - e[2]]; N1 = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = hypot(...N1) || 1; N1 = N1.map(q => q / l); if (N1[0] * (camEx - mid.w[0]) + N1[1] * (camEy - mid.w[1]) + N1[2] * (camEz - mid.w[2]) < 0) N1 = N1.map(q => -q); } mid.n = N1; mid.s = S.toShot([0, 0, 0], mid.w); }
    return { n, at, mid, targets: T };
  };
  M.close = () => { if (OLD.size) forget(); M.on = false; M.done = false; M.bites = []; if (sheet) { gl.deleteTexture(sheet.t); sheet = null; } };
  M.gather = gather; M.stamp = v => { if (v != null) stamp = v; return stamp; }; Object.defineProperty(M, 'count', { get: () => count });
  return M;
})();
/* ===================== [PHOTO LIGHT 16] END ===================== */
