/* =====================================================================================================================
   055zzz7r BODYHAIR16: the hairs on a man's body, each drawn as itself.
   What: chest and the line down the belly, armpits, forearms, shins and calves, thighs, toes, a few down the back (his
   reference sheet, docs/concepts/mateo/body-sheet.png). Jessie, 26 Dec 2026: "Fix his body model (s) to fit that photo realism".
   Why real hairs and not a picture: a picture of hair on skin has no height, no shine of its own and turns to worms close up.
   How: tools/hair/body.py grows them on the packed body and writes <name>-bodyhair.bin: for every hair the triangle of the
   skin it stands in, which way it lies, how long and thick it is. It is fetched the first time he is seen bare and near.
     - build(): for the clothes he has on at that moment, one part of the body at a time (twelve parts), the bare hairs are
       written into one buffer: root, the skin's normal there, how round the body is under the hair, the four bones that carry
       it. All of it is read off the skin as it is now, so fat, starvation and strength take the hairs with them. Under cloth
       (055zzz7l's `hide`) nothing is written.
     - draw(): called by 055zzz7l after his skin, clothes and hands. The graphics card makes a strip of three or four pieces of each: it
       leaves the skin at a low angle, follows the body's roundness, bends its own way and thins to the tip. A hair thinner than
       a picture point is drawn one point wide and that much fainter, as his lashes are (LEADSKIN16.fine), so it never breaks into dots.
     - farther off fewer are drawn and each counts for more, so the shade they give stays the same: all of them within .85 m, a quarter at
       2.5 m, a tenth from there to 4.5 m (2 m on phones), where they fade out: the roots in his skin's own picture are only a breath.
     - water: hairs that stand within nine millimetres of each other are drawn together into one point, darker and flat on the skin
       [S: surface tension against stiffness, Bico and others 2004, Nature 432, 690], and hang the way the water runs.
   Research, and what is guessed: docs/research/BODY-ANATOMY.md, section D.
   Frame rules: nothing is made per frame; parts out of the picture, out of reach or under cloth are skipped; phones draw half.
   Others than Mateo: write BODYHAIR in their cast file, run tools/hair/body.py <name>; the end of this file draws it. Two people's hairs are kept at once (slots): with a third one near, raise that number first, or two of
   them are set anew in every picture.
   For the creator: BODYHAIR16.look(name, { much, long, thick, tones }) changes one person's hair at once (handoff in the creator notes).
   ===================================================================================================================== */
const BODYHAIR16 = (() => {
  const api = { on: true, atOnce: false, err: null, draws: 0, hairs: 0, built: 0, ms: 0, sets: new Map() }, ext = typeof IB !== 'undefined' && IB.ext || gl.getExtension('ANGLE_instanced_arrays'), LS = typeof LEADSKIN16 !== 'undefined' ? LEADSKIN16 : null, V = gl.ARRAY_BUFFER;
  const SIZE = 36, PARTS = 12, cl = (v, a, b) => v < a ? a : v > b ? b : v, low = () => typeof MATEO16 !== 'undefined' && MATEO16.low ? MATEO16.low() : HU.res < .7;
  /* ---------- the file ---------- */
  function take(name) {
    let s = api.sets.get(name); if (s) return s; s = { name, state: 0, J: null, T: null, H: null, first: null, much: 1, long: 1, thick: 1, tones: new Float32Array(9) }; api.sets.set(name, s);
    fetch('characters/people/' + name + '-bodyhair.bin').then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }).then(b => {
      const d = new DataView(b); if (d.getUint32(0, true) !== 0x31304842) throw Error('not a hair file'); const n = d.getUint32(4, true), J = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 8, n)));
      s.J = J; s.T = new DataView(b, 8 + n, J.tris * 8); s.H = new Uint8Array(b, 8 + n + J.tris * 8, J.hairs * 6); s.first = J.parts.map(((t, h) => p => { const q = { t, h, n: p.tris, m: p.hairs, bone: p.bone, r: p.r, at: new Float32Array(p.at) }; t += p.tris; h += p.hairs; return q; })(0, 0));
      s.tones.set(J.tones[0], 0); s.tones.set(J.tones[1], 3); s.tones.set(J.tones[2], 6); s.state = 1;
    }).catch(x => { s.state = -1; api.err = name + ': ' + (x && x.message || x); });
    return s;
  }
  /* ---------- one buffer for one state of dress; two are kept, the older one is written over ---------- */
  const slots = []; let work = null, bytes = null, words = null, floats = null;
  function slot(e, s, dr, stamp) {
    let old = null; for (let i = 0; i < slots.length; i++) { const q = slots[i]; if (q.dr === dr && q.stamp === stamp && q.s === s) { q.used = api.draws; return q; } if (!old || q.used < old.used) old = q; }
    let q = old; if (slots.length < 2) { q = { vb: gl.createBuffer(), size: 0, n: new Int32Array(PARTS), at: new Int32Array(PARTS), born: new Float64Array(PARTS), rank: null }; slots.push(q); }
    q.dr = dr; q.stamp = stamp; q.s = s; q.used = api.draws; q.n.fill(-1); const need = s.J.hairs * SIZE; if (q.size < need) { gl.bindBuffer(V, q.vb); gl.bufferData(V, need, gl.DYNAMIC_DRAW); q.size = need; }
    for (let p = 0; p < PARTS; p++) q.at[p] = s.first[p].h * SIZE; return q;
  }
  const J4 = new Int32Array(4), W4 = new Float32Array(4), seen = new Float32Array(64), who = new Int32Array(12); let mix = null;
  /* one part of the body: every hair whose skin is bare. The skin is the one 055zzz7l holds: after this week's meals, not the one in the file */
  function build(q, e, s, hide, p) {
    const t0 = performance.now(), R = s.first[p], T = s.T, H = s.H, f = new Float32Array(e.skin), u = new Uint8Array(e.skin), b = new Int8Array(e.skin); let o = 0, h = R.h * 6;
    if (!work || work.byteLength < R.m * SIZE) { let m = 0; for (const x of s.first) m = Math.max(m, x.m); work = new ArrayBuffer(m * SIZE); bytes = new Int8Array(work); words = new Uint8Array(work); floats = new Float32Array(work); }
    /* they are drawn from the front of the list, fewer the farther he is: so the list has to be in no order. A step through it that shares no factor with its length mixes it */
    let step = Math.max(1, Math.floor(R.m * .6180339887)); const gcd = (a, c) => { while (c) { const r = a % c; a = c; c = r; } return a; }; while (gcd(step, R.m) !== 1 && step < R.m) step++;
    if (!mix || mix.length < R.m) mix = new Uint8Array(R.m); let count = 0;
    for (let t = 0, k = 0; t < R.n; t++) { const a = (R.t + t) * 8, c = T.getUint8(a + 6), v = !hide || !(hide[T.getUint16(a, true)] | hide[T.getUint16(a + 2, true)] | hide[T.getUint16(a + 4, true)]) ? 1 : 0; for (let i = 0; i < c; i++) mix[k++] = v; count += v ? c : 0; }
    for (let i = 0, a = 0, w = 0; i < R.m; i++, a = (a + step) % R.m) if (mix[a]) { where[a] = w++; } else where[a] = -1;
    for (let t = 0, g = 0; t < R.n; t++) {
      const a = (R.t + t) * 8, c = T.getUint8(a + 6); if (where[g] < 0) { g += c; h += c * 6; continue; }
      const A = T.getUint16(a, true), B = T.getUint16(a + 2, true), C = T.getUint16(a + 4, true), x0 = f[A * 12], y0 = f[A * 12 + 1], z0 = f[A * 12 + 2], ex = f[B * 12] - x0, ey = f[B * 12 + 1] - y0, ez = f[B * 12 + 2] - z0, gx = f[C * 12] - x0, gy = f[C * 12 + 1] - y0, gz = f[C * 12 + 2] - z0;
      const na = A * 48 + 12, nb = B * 48 + 12, nc = C * 48 + 12, ee = ex * ex + ey * ey + ez * ez, eg = ex * gx + ey * gy + ez * gz, gg = gx * gx + gy * gy + gz * gz, det = ee * gg - eg * eg || 1e-12;
      for (let i = 0; i < c; i++, g++, h += 6) {
        const v = H[h] / 254, w = H[h + 1] / 254, k = 1 - v - w, x = x0 + ex * v + gx * w, y = y0 + ey * v + gy * w, z = z0 + ez * v + gz * w; let nx = b[na] * k + b[nb] * v + b[nc] * w, ny = b[na + 1] * k + b[nb + 1] * v + b[nc + 1] * w, nz = b[na + 2] * k + b[nb + 2] * v + b[nc + 2] * w, l = 1 / (Math.hypot(nx, ny, nz) || 1); nx *= l; ny *= l; nz *= l;
        l = ex * nx + ey * ny + ez * nz; let ax = ex - nx * l, ay = ey - ny * l, az = ez - nz * l; l = 1 / (Math.hypot(ax, ay, az) || 1); ax *= l; ay *= l; az *= l; const fx = ny * az - nz * ay, fy = nz * ax - nx * az, fz = nx * ay - ny * ax, an = H[h + 2] / 256 * 6.2831853, cs = Math.cos(an), sn = Math.sin(an), tx = ax * cs + fx * sn, ty = ay * cs + fy * sn, tz = az * cs + fz * sn;
        /* how round he is along the hair: how much the normal turns over the triangle in that direction */
        const te = tx * ex + ty * ey + tz * ez, tg = tx * gx + ty * gy + tz * gz, p1 = (te * gg - tg * eg) / det, p2 = (tg * ee - te * eg) / det, bend = ((((b[nb] - b[na]) * p1 + (b[nc] - b[na]) * p2) * tx + ((b[nb + 1] - b[na + 1]) * p1 + (b[nc + 1] - b[na + 1]) * p2) * ty + ((b[nb + 2] - b[na + 2]) * p1 + (b[nc + 2] - b[na + 2]) * p2) * tz)) / 127;
        /* the bones of its three points, by their share; the four heaviest carry it */
        let m = 0; for (let r = 0; r < 3; r++) { const q0 = (r === 0 ? A : r === 1 ? B : C) * 48, sh = r === 0 ? k : r === 1 ? v : w; for (let j = 0; j < 4; j++) { const wt = u[q0 + 24 + j] * sh; if (wt > 0) { const id = u[q0 + 20 + j]; if (!seen[id]) who[m++] = id; seen[id] += wt; } } }
        let sum = 0; for (let j = 0; j < 4; j++) { let best = -1, bw = 0; for (let r = 0; r < m; r++) if (seen[who[r]] > bw) { bw = seen[who[r]]; best = who[r]; } J4[j] = best < 0 ? J4[0] : best; W4[j] = bw; sum += bw; if (best >= 0) seen[best] = 0; } for (let r = 0; r < m; r++) seen[who[r]] = 0;
        o = where[g]; const F = o * 9, O = o * SIZE; floats[F] = x; floats[F + 1] = y; floats[F + 2] = z; bytes[O + 12] = nx * 127; bytes[O + 13] = ny * 127; bytes[O + 14] = nz * 127; bytes[O + 15] = cl(bend / 70, -.25, 1) * 127; bytes[O + 16] = tx * 127; bytes[O + 17] = ty * 127; bytes[O + 18] = tz * 127; bytes[O + 19] = ((H[h + 5] >> 4) / 7.5 - 1) * 127;
        let left = 255; for (let j = 0; j < 4; j++) { words[O + 20 + j] = J4[j]; const wt = j === 0 ? 0 : Math.round(W4[j] / sum * 255); words[O + 24 + j] = wt; left -= wt; } words[O + 24] = left;
        words[O + 28] = H[h + 3]; words[O + 29] = H[h + 4]; const r1 = ((g * 2654435761) >>> 0) / 4294967296; words[O + 30] = r1 * 255; words[O + 31] = count > 1 ? o / (count - 1) * 255 : 0;
        /* where it is drawn to when wet: the middle of the nine millimetres it stands in. The places are bent and set like bricks, or the bundles stand in rows */
        const xw = x + .0045 * Math.sin(y * 310 + z * 170) + .003 * Math.sin(y * 97 + 1), ix = Math.floor(xw / .009), yw = y + .0045 * Math.sin(x * 290 - z * 210) + .003 * Math.sin(x * 83) + (ix & 1) * .0055, iy = Math.floor(yw / .011), zw = z + .003 * Math.sin(y * 170), iz = Math.floor(zw / .011), hs = n => { const q1 = Math.sin(ix * 12.9898 + iy * 78.233 + iz * 37.719 + n) * 43758.5453; return q1 - Math.floor(q1); }; let cx = (ix + .1 + .8 * hs(1)) * .009 - xw, cy = (iy + .1 + .8 * hs(2)) * .011 - yw, cz = (iz + .1 + .8 * hs(3)) * .011 - zw; l = cx * nx + cy * ny + cz * nz; cx -= nx * l; cy -= ny * l; cz -= nz * l;
        bytes[O + 32] = cl(cx / .008, -1, 1) * 127; bytes[O + 33] = cl(cy / .008, -1, 1) * 127; bytes[O + 34] = cl(cz / .008, -1, 1) * 127; bytes[O + 35] = (H[h + 5] & 15) / 15 * 127;
      }
    }
    gl.bindBuffer(V, q.vb); if (count) gl.bufferSubData(V, q.at[p], new Uint8Array(work, 0, count * SIZE)); q.n[p] = count; q.born[p] = performance.now(); api.built += count; api.ms = +(performance.now() - t0).toFixed(1);
  }
  const where = new Int32Array(65536);
  /* the backs of the hands: a few dozen, finer and shorter, thickest toward the little finger, lying that way and down. The hands are the sculpted ones (055va), with their own points, so they are set
     here, once, on the part that moves with the wrist alone; the fingers have none [G]. Always bare, so one buffer does for every dress */
  function backs(e) {
    const h = e.hands; if (!h || !h.back || h.hair16) return h && h.hair16 || null; const K = h.back, f = K.f, b = new Int8Array(f.buffer), u = new Uint8Array(f.buffer), O = e.O, max = 140, buf = new ArrayBuffer(max * 2 * SIZE), F = new Float32Array(buf), B = new Int8Array(buf), U = new Uint8Array(buf), out = { vb: gl.createBuffer(), n: [0, 0], at: [new Float32Array([0, 0, 0]), new Float32Array([0, 0, 0])] }; let seed = 7919; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    for (let s = 0; s < 2; s++) {
      const hand = s ? 21 : 19, sd = s ? 1 : -1, T = []; let sum = 0, n = 0; const P = (i, k) => f[i * 12 + k] + O[u[i * 48 + 24] * 3 + k] - O[hand * 3 + k];
      for (let t = s * K.F.length / 2; t < (s + 1) * K.F.length / 2; t += 3) { const v = [K.F[t], K.F[t + 1], K.F[t + 2]]; if (!v.every(i => K.only[i % K.half]) || v.some(i => b[i * 48 + 12] * sd < 50 || P(i, 1) > .004)) continue;
        const p = v.map(i => [P(i, 0), P(i, 1), P(i, 2)]), a = p[1].map((x, k) => x - p[0][k]), c = p[2].map((x, k) => x - p[0][k]), area = Math.hypot(a[1] * c[2] - a[2] * c[1], a[2] * c[0] - a[0] * c[2], a[0] * c[1] - a[1] * c[0]); sum += area * (.35 + Math.max(0, Math.min(1, (p[0][2] + .012) / .035))); T.push([sum, p, v]); }
      while (n < max && T.length) {
        const q = rnd() * sum, [, p, v] = T.find(x => x[0] >= q); let r1 = rnd(), r2 = rnd(); if (r1 + r2 > 1) { r1 = 1 - r1; r2 = 1 - r2; } const w = [1 - r1 - r2, r1, r2], o = s * max + n++, at = o * SIZE, mix3 = g => w[0] * g(0) + w[1] * g(1) + w[2] * g(2);
        const N = [12, 13, 14].map(k => mix3(i => b[v[i] * 48 + k])), l = Math.hypot(...N); for (let k = 0; k < 3; k++) { N[k] /= l; F[o * 9 + k] = mix3(i => p[i][k]) + O[hand * 3 + k]; }
        const D = [0, -.55 + (rnd() - .5) * .7, .85 + (rnd() - .5) * .5], dn = D[0] * N[0] + D[1] * N[1] + D[2] * N[2], t = D.map((x, k) => x - N[k] * dn), tl = Math.hypot(...t); const fore = mix3(i => u[v[i] * 48 + 24] === hand ? u[v[i] * 48 + 29] : u[v[i] * 48 + 28]);
        for (let k = 0; k < 3; k++) { B[at + 12 + k] = N[k] * 127; B[at + 16 + k] = t[k] / tl * 127; B[at + 32 + k] = 0; } B[at + 15] = 18 / 70 * 127; B[at + 19] = (rnd() * 1.6 - .8) * 127; U[at + 20] = hand; U[at + 21] = U[at + 22] = U[at + 23] = hand - 1; U[at + 24] = 255 - Math.round(fore); U[at + 25] = Math.round(fore); U[at + 28] = (3.5 + rnd() * 5) / .15; U[at + 29] = (13 + rnd() * 7) / .25; U[at + 30] = rnd() * 255; U[at + 31] = n / max * 255; B[at + 35] = (.2 + rnd() * .3) * 127;
      }
      out.n[s] = n; out.at[s].set([O[hand * 3], O[hand * 3 + 1] - .045, O[hand * 3 + 2]]);
    }
    gl.bindBuffer(V, out.vb); gl.bufferData(V, new Uint8Array(buf), gl.STATIC_DRAW); out.step = max * SIZE; return h.hair16 = out;
  }
  /* ---------- the hair itself ---------- */
  let strip = null, cu = false; const progs = [];   // cu: back faces were being left out: a hair is a ribbon and has none (in the world his own arm had no hairs, in the lab it had)
  function program(fp) {
    if (progs[fp ? 1 : 0]) return progs[fp ? 1 : 0]; const prog = progs[fp ? 1 : 0] = mkProg(`precision highp float;
 attribute vec2 aS;attribute vec3 aP;attribute vec4 aN,aT,aJ,aW,aK,aC;uniform mat4 uVP;uniform vec3 uCam,uO[26],uOx[10];uniform vec4 uHow,uWay;   // uHow: how wide a picture point is at a metre, how much each counts for, share drawn, how wavy; uWay: wet, long, thick, how high the dead have swollen
 varying vec3 vN,vP,vT;varying float vD;varying vec4 vK;varying float vS;
 ${fp ? 'uniform float uCuff;uniform mat4 uB[2];mat4 boneAt(float j){return j<.5?uB[0]:uB[1];}vec3 org(float j){return vec3(0.);}' : rig97BoneSrc() + '\n vec3 org(float j){int i=int(j+.5);return i<26?uO[i]:i<36?uOx[i-26]:vec3(0.);}'}
 mat3 m3(mat4 m){return mat3(m[0].xyz,m[1].xyz,m[2].xyz);}
 vec3 N0,T0,S0,D0;float L0;
 // where it runs, from its root, in the body's own rest: along the skin, off it and back, to one side, and with the roundness of what is under it
 vec3 way(float s){float u=L0*s,dry=1.-uWay.x,h=aC.w*u*(.62-.40*s)*mix(.16,1.,dry)-.5*aN.w*70.*u*u+.00016;
  return T0*u+N0*h+S0*L0*(aT.w*.46*s*s*mix(.35,1.,dry)+uHow.w*dry*s*sin(s*4.4+aK.z*47.))+(aC.xyz*.008*min(s*1.5,1.)+(D0*.72-T0*.50)*u)*uWay.x;}
 void main(){float show=clamp((uHow.z*1.12-aK.w)/(uHow.z*.12),0.,1.);${fp ? 'if(aP.y>uCuff)show=0.;' : ''}N0=normalize(aN.xyz);T0=normalize(aT.xyz-N0*dot(aT.xyz,N0));S0=cross(N0,T0);D0=-(vec3(0.,1.,0.)-N0*N0.y);L0=aK.x*.03825*uWay.y;
  mat4 A=boneAt(aJ.x),B=boneAt(aJ.y),C=boneAt(aJ.z),D=boneAt(aJ.w);vec3 p=(A*vec4(aP-org(aJ.x),1.)).xyz*aW.x+(B*vec4(aP-org(aJ.y),1.)).xyz*aW.y+(C*vec4(aP-org(aJ.z),1.)).xyz*aW.z+(D*vec4(aP-org(aJ.w),1.)).xyz*aW.w;
${fp ? '' : `  // the forearm that turns over: the same step out as his skin takes there (055zzz7a), or the hairs would sink in
  vec4 tw=vec4(equal(aJ,vec4(18.)))+vec4(equal(aJ,vec4(20.))),lo=vec4(equal(aJ,vec4(4.)))+vec4(equal(aJ,vec4(6.)));float wt=dot(tw,aW),wl=dot(lo,aW);
  if(wt>.004&&wl>.004){float s=dot(vec4(equal(aJ,vec4(20.))),aW)>0.?1.:0.;mat4 T=boneAt(18.+s*2.);vec3 o=uO[int(18.5+s*2.)],y=normalize(T[1].xyz),q=(T*vec4(aP-o,1.)).xyz-T[3].xyz,
   k=(boneAt(4.+s*2.)*vec4(aP-uO[int(4.5+s*2.)],1.)).xyz-T[3].xyz;q-=y*dot(q,y);k-=y*dot(k,y);vec3 r=mix(k,q,wt/(wt+wl));float L=length(q);p+=r*(L/max(length(r),L*.25)-1.)*(wt+wl);}`}
  mat3 R=m3(A)*aW.x+m3(B)*aW.y+m3(C)*aW.z+m3(D)*aW.w;vN=normalize(R*N0);if(abs(uWay.w)>.001){vec4 tk=(1.-step(1.5,aJ))+step(10.5,aJ)*(1.-step(12.5,aJ));p+=vN*uWay.w*.034*dot(tk,aW);}
  vec3 a=way(aS.x),b=way(aS.x+.12);p+=R*a;vT=normalize(R*(b-a));vec3 E=uCam-p;float d=length(E),s=aS.x,thin=1.-.78*s*s,hw=aK.y*63.75e-6*uWay.z*thin*(1.+.35*uWay.x),w=max(hw,uHow.x*d);
  p+=E/d*(.0002+.0016*smoothstep(1.4,2.2,d)+.002*smoothstep(2.2,4.,d));   // the skin he is seen in from farther off is made of larger pieces
  p+=normalize(cross(vT,E)+vec3(1e-7))*aS.y*w;vS=aS.y;vK=vec4(min(hw*uHow.y/w,1.),show,aK.z,s);vP=p;vD=d;gl_Position=uVP*vec4(p,1.);if(show<=0.)gl_Position=vec4(0.,0.,2.,1.);}`,   // `gl_Position=uVP*` word for word: only then does 031 give a program the world's sun, sky and fires
    fp ? `precision highp float;uniform vec3 uTone[2],uSunV,uSunC,uSky,uGnd,uUpV,uBLc,uBlV;uniform float uAlpha;varying vec3 vN,vP,vT;varying float vD;varying vec4 vK;varying float vS;${FOGF}
 void main(){float a=min(1.,vK.x*2.)*(1.-smoothstep(.55*vK.x,1.,abs(vS)))*vK.y*uAlpha*(1.-.55*smoothstep(.72,1.,vK.w));if(a<.006)discard;vec3 V=normalize(-vP),h=normalize(uSunV+V);float t=dot(vT,uSunV),s=sqrt(max(0.,1.-t*t)),th=dot(vT,h),k=pow(max(0.,1.-th*th),26.),f=clamp(dot(vN,uSunV)*1.4+.12,0.,1.);
  vec3 c=pow(mix(uTone[0],uTone[1],smoothstep(.35,1.,vK.w)*.8)*(.62+.76*vK.z),vec3(.4545));gl_FragColor=vec4(post(c*(mix(uGnd,uSky,dot(vN,uUpV)*.5+.5)+uSunC*(s*f)+uBLc*clamp(dot(vN,uBlV)*.7+.4,0.,1.))+uSunC*(k*f*.035),vD),a);}` :
    `${LS.ext}precision highp float;uniform vec3 uCam,uTone[2];uniform vec4 uMud;uniform float uAlpha;varying vec3 vN,vP,vT;varying float vD;varying vec4 vK;varying float vS;${FOGF}${LS.glsl}
 void main(){float a=min(1.,vK.x*2.)*(1.-smoothstep(.55*vK.x,1.,abs(vS)))*vK.y*uAlpha*(1.-.55*smoothstep(.72,1.,vK.w));if(a<.006)discard;lsLight(0.);vec3 V=normalize(uCam-vP),h=normalize(lsD+V);float t=dot(vT,lsD),s=sqrt(max(0.,1.-t*t)),th=dot(vT,h),k=pow(max(0.,1.-th*th),mix(26.,90.,uMud.x));
  float f=clamp(dot(vN,lsD)*1.4+.12,0.,1.);vec3 c=mix(uTone[0],uTone[1],smoothstep(.35,1.,vK.w)*.8)*(.62+.76*vK.z)*mix(.42,.24,uMud.x);c=mix(c,vec3(.105,.074,.046),uMud.y*.6);c=mix(c,vec3(.05,.004,.003),uMud.z);
  vec3 am=lsHem(vN.y)+lsP,su=(2.*lsHem(vN.y)+lsC)*lsC;if(am.b>am.r)am=mix(am,vec3(dot(am,vec3(.3,.59,.11))),.7);am*=am;vec3 l=c*(am*.8+su*(s*lsS*f)+(2.*lsHem(vN.y)+lsE)*lsE*(lsU*clamp(dot(vN,lsQ)+.35,0.,1.)*1.3))+lsE*lsU*vec3(.016,.0062,.0024)*(.4+.6*vK.w)+su*(k*lsS*f*mix(.006,.030,uMud.x)*(1.-uMud.y));
  vec3 o=post(lsOut(l),vD);const vec3 lu=vec3(.3,.59,.11);   // the picture's colour step lifts what is nearly black toward green or blue: hairs came out olive by day and ink by a fire. They keep how light they are and take the hue of brown in the light that falls on them
  vec3 q=lsHem(vN.y)+lsC*(lsS*.6)+lsE*lsU;q=sqrt(q/(dot(q,lu)+1e-3))*vec3(1.38,.89,.62);gl_FragColor=vec4(mix(o,q*(dot(o,lu)/dot(q,lu)),.8*(1.-max(uMud.y,uMud.z))),a);}`);
    /* one hair: four pieces near by, two farther off; from the root, left and right in turn */
    const a = []; for (const n of [4, 2]) for (let i = 0; i <= n; i++) a.push(i / n, -1, i / n, 1); if (!strip) { strip = gl.createBuffer(); gl.bindBuffer(V, strip); gl.bufferData(V, new Float32Array(a), gl.STATIC_DRAW); } return prog;
  }
  /* how far they are drawn, and how many of them at a distance d */
  api.reach = () => low() ? 2 : 4.5;
  api.share = d => Math.min(1, Math.pow(.85 / Math.max(d, .85), 1.35)) * (low() ? .55 : 1);
  /* is there anything of him bare? One look at the skin for each state of dress */
  const bare = new WeakMap(); function open(e, dr) { let b = bare.get(dr); if (b !== undefined) return b; let n = 0, all = 0; if (!dr.hide) b = true; else { const P = e.part; for (let i = 0; i < e.n; i += 7) if (P[i] !== 4 && P[i] !== 3) { all++; if (!dr.hide[i]) n++; } b = n > all * .02; } bare.set(dr, b); return b; }
  /* e: the person's entry in 055zzz7l; dr: what his clothes leave of his skin; bits: which parts of him this view shows (arms 2, legs 3, else 0); w: how wet */
  api.draw = function (e, dr, mode, L, dist, w, sweat, dirt, blood, swell) {
    if (!api.on || !ext || !LS || !e || !dr || S.hair16b === false) return false; const far = api.reach(); if (dist > far + 1.3 || !open(e, dr)) return false; const s = take(e.name); if (s.state !== 1 || s.J.points !== e.n) return false;
    const B = HU.bones, M = L.vp || mVP, O = e.O, stamp = typeof MATEO16 !== 'undefined' ? MATEO16.grown : 0; const hold = mode === 3 || !e.hands ? null : e.hands.hair16 || backs(e); let q = null, pr = null, u = null, a = null, made = false, bl = false, n = 0, ab = null; const px = 2 / (Math.hypot(M[1], M[5], M[9]) * (gl.drawingBufferHeight || 720)), now = performance.now(), wide = 1 / Math.hypot(M[0], M[4], M[8]);
    for (let p = 0; p < PARTS + 2; p++) {
      const palm = p >= PARTS, K = palm ? hold : null; if (mode === 2 && (p < 4 || p > 7 && !palm) || mode === 3 && (p < 8 || palm) || palm && !K) continue; const R = palm ? null : s.first[p], C = palm ? K.at[p - PARTS] : R.at, RR = palm ? .06 : R.r; if (R && !R.m) continue; const b = palm ? p === PARTS ? 19 : 21 : R.bone, o = b * 16, x = C[0] - O[b * 3], y = C[1] - O[b * 3 + 1], z = C[2] - O[b * 3 + 2], X = B[o] * x + B[o + 4] * y + B[o + 8] * z + B[o + 12], Y = B[o + 1] * x + B[o + 5] * y + B[o + 9] * z + B[o + 13], Z = B[o + 2] * x + B[o + 6] * y + B[o + 10] * z + B[o + 14];
      const near = Math.max(.05, Math.hypot(X - camEx, Y - camEy, Z - camEz) - RR * .7); if (near > far) continue; const cw = M[3] * X + M[7] * Y + M[11] * Z + M[15], r = RR * 1.15; if (cw < -r || Math.abs(M[0] * X + M[4] * Y + M[8] * Z + M[12]) > Math.abs(cw) + r / wide || Math.abs(M[1] * X + M[5] * Y + M[9] * Z + M[13]) > Math.abs(cw) + r * Math.hypot(M[1], M[5], M[9])) continue;
      if (!q) { ab = gl.getParameter(gl.ARRAY_BUFFER_BINDING); q = slot(e, s, dr, stamp); }
      if (!palm && q.n[p] < 0) { if (made && !api.atOnce) continue; build(q, e, s, dr.hide, p); made = true; } const all = palm ? K.n[p - PARTS] : q.n[p]; if (!all) continue;      /* one part a frame: the first look at him must not be a hitch */
      const sh = api.share(near), keep = (p < 4 || low() ? sh : Math.pow(sh, .6)) * Math.min(1, s.much), fade = cl((far - near) / (far * .28), 0, 1) * (api.atOnce ? 1 : cl((now - (palm ? 0 : q.born[p])) / 350, 0, 1)), many = Math.min(all, Math.ceil(all * keep * 1.12)), close = near < 1.1 ? 4 : 2; if (fade <= 0) continue;
      if (!pr) {
        pr = program(); u = pr.u; a = pr.a; const BJ = e.Ox && typeof BODYJOINT16 !== 'undefined' ? BODYJOINT16 : null; LS._pr = pr; gl.useProgram(pr.p); gl.uniform3fv(u['uO[0]'], O); if (e.Ox && u['uOx[0]']) gl.uniform3fv(u['uOx[0]'], e.Ox); gl.uniformMatrix4fv(u.uVP, false, M); if (BJ) BJ.write(e, dr.hide); rig97Upload(pr); if (BJ) BJ.back(); gl.uniform3f(u.uCam, camEx, camEy, camEz); LS.lamp(u, L);
        gl.uniform4f(u.uWay, Math.min(1, Math.max(w || 0, (sweat || 0) * .45)), s.long, s.thick, swell || 0); gl.uniform4f(u.uMud, Math.min(1, w || 0), Math.min(1, (dirt || 0) * .8), Math.min(.8, (blood || 0) * .5), 0);
        bl = gl.isEnabled(gl.BLEND); cu = gl.isEnabled(gl.CULL_FACE); if (!bl) gl.enable(gl.BLEND); if (cu) gl.disable(gl.CULL_FACE); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); enableAttrs(a.aS, a.aP, a.aN, a.aT, a.aJ, a.aW, a.aK, a.aC); for (let i = 1; i < 8; i++) ext.vertexAttribDivisorANGLE(at(a, i), 1);
      }
      /* arms and legs: once a picture point is wider than a millimetre a hair counts for up to half as much again as its own width, for the shadow it throws on the skin it lies on; the chest's hairs lie over each other and need none. And more of them are kept from afar: few and dark, they stood on his forearms like blots of ink at three metres */
      gl.uniform1f(u.uAlpha, (L.a ?? 1) * fade); gl.uniform4f(u.uHow, px, Math.max(1, Math.min(.9 / keep, 1 + 1.25 * near)) * (p < 4 ? 1 : 1 + .5 * cl((px * near - .0011) / .0013, 0, 1)), keep, p < 2 ? .105 : p < 4 ? .13 : .030); gl.uniform3fv(u['uTone[0]'], p < 4 ? trunk(s) : limb(s));
      gl.bindBuffer(V, strip); gl.vertexAttribPointer(a.aS, 2, gl.FLOAT, false, 8, close === 4 ? 0 : 80); gl.bindBuffer(V, palm ? K.vb : q.vb); const t = palm ? (p - PARTS) * K.step : q.at[p];
      lay(a, t);
      ext.drawArraysInstancedANGLE(gl.TRIANGLE_STRIP, 0, close * 2 + 2, many); n += many;
    }
    if (pr) { for (let i = 1; i < 8; i++) ext.vertexAttribDivisorANGLE(at(a, i), 0); gl.depthMask(true); if (!bl) gl.disable(gl.BLEND); if (cu) gl.enable(gl.CULL_FACE); api.draws++; } if (q) gl.bindBuffer(V, ab); api.hairs = n; return n > 0;
  };
  const at = (a, i) => i === 1 ? a.aP : i === 2 ? a.aN : i === 3 ? a.aT : i === 4 ? a.aJ : i === 5 ? a.aW : i === 6 ? a.aK : a.aC;
  const lay = (a, t) => { gl.vertexAttribPointer(a.aP, 3, gl.FLOAT, false, SIZE, t); gl.vertexAttribPointer(a.aN, 4, gl.BYTE, true, SIZE, t + 12); gl.vertexAttribPointer(a.aT, 4, gl.BYTE, true, SIZE, t + 16); gl.vertexAttribPointer(a.aJ, 4, gl.UNSIGNED_BYTE, false, SIZE, t + 20); gl.vertexAttribPointer(a.aW, 4, gl.UNSIGNED_BYTE, true, SIZE, t + 24); gl.vertexAttribPointer(a.aK, 4, gl.UNSIGNED_BYTE, true, SIZE, t + 28); gl.vertexAttribPointer(a.aC, 4, gl.BYTE, true, SIZE, t + 32); };
  const T6 = new Float32Array(6), L6 = new Float32Array(6), trunk = s => { for (let i = 0; i < 3; i++) { T6[i] = s.tones[i]; T6[i + 3] = s.tones[i] * .6 + s.tones[i + 6] * .4; } return T6; }, limb = s => { for (let i = 0; i < 6; i++) L6[i] = s.tones[i + 3]; return L6; };
  /* ---------- his own arm, seen by himself (055t): the forearm there is a tube made anew each frame, with the sculpted hand on it. Its hairs are set once on that tube and on the back of that hand, and go with the two
     frames 055t moves them by. M: the sculpt; armR: how far out the tube's skin is (up the arm, toward the thumb, toward the back); BM: the frames, twelve numbers each; Mm: from the eye's place to the world; Lt: 055t's own light */
  const B2 = new Float32Array(32), VPM = new Float32Array(16), OWN = new Map(), DEF = [.0140, .0070, .0040, .027, .0135, .0072];
  function own(M, armR, th) {
    let o = OWN.get(M); if (o) return o; const fore = 1900, back = 150, all = fore + back, buf = new ArrayBuffer(all * SIZE), F = new Float32Array(buf), B = new Int8Array(buf), U = new Uint8Array(buf); let seed = 4111, n = 0; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, sm = (a, b, x) => { x = cl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
    const put = (p, N, share, r, long, thick, lift) => { const cx = N[2] * -1, cz = N[0], l = Math.hypot(...N), D = [cx * .85 + (rnd() - .5) * .3, -.50 + (rnd() - .5) * .75, cz * .85 + (rnd() - .5) * .3], dn = (D[0] * N[0] + D[1] * N[1] + D[2] * N[2]) / l / l, t = D.map((x, k) => x - N[k] * dn), tl = Math.hypot(...t), at = n * SIZE;
      for (let k = 0; k < 3; k++) { F[n * 9 + k] = p[k]; B[at + 12 + k] = N[k] / l * 127; B[at + 16 + k] = t[k] / tl * 127; } B[at + 15] = Math.min(127, 1 / r / 70 * 127); B[at + 19] = (rnd() * 1.6 - .8) * 127; U[at + 21] = 1; U[at + 22] = U[at + 23] = 0; U[at + 24] = Math.round(share * 255); U[at + 25] = 255 - U[at + 24]; U[at + 28] = long / .15; U[at + 29] = thick / .25; U[at + 30] = rnd() * 255; B[at + 35] = lift * 127; n++; };
    const sum = [], T = []; let area = 0; for (let t = 0; t < M.F.length; t += 3) { const v = [M.F[t], M.F[t + 1], M.F[t + 2]]; if (v.some(i => M.b[i] > 1 || M.b2[i] > 1 || M.N[i * 3] < .4 || M.P[i * 3 + 1] > .002)) continue; const P = v.map(i => [M.P[i * 3], M.P[i * 3 + 1], M.P[i * 3 + 2]]), a = P[1].map((x, k) => x - P[0][k]), c = P[2].map((x, k) => x - P[0][k]); area += Math.hypot(a[1] * c[2] - a[2] * c[1], a[2] * c[0] - a[0] * c[2], a[0] * c[1] - a[1] * c[0]) * (.35 + cl((P[0][2] + .012) / .035, 0, 1)); sum.push(area); T.push([v, P]); }
    /* forearm and hand mixed, so that any first part of the list is an even share of both */
    for (let i = 0; i < all; i++) {
      if (T.length && Math.floor(i * back / all) !== Math.floor((i + 1) * back / all)) { const q = rnd() * area, [v, P] = T[sum.findIndex(x => x >= q)]; let a = rnd(), b = rnd(); if (a + b > 1) { a = 1 - a; b = 1 - b; } const w = [1 - a - b, a, b], m3 = g => w[0] * g(0) + w[1] * g(1) + w[2] * g(2), p = [0, 1, 2].map(k => m3(j => P[j][k])), fl = sm(-.042, -.002, p[1]); p[0] *= 1 - .1351 * fl; p[2] *= 1 + .0308 * fl; /* 055t flattens the back of this wrist by so much */ put(p, [0, 1, 2].map(k => m3(j => M.N[v[j] * 3 + k])), sm(-.012, .020, p[1]), .05, 3.5 + rnd() * 5, 13 + rnd() * 7, .2 + rnd() * .3); continue; }
      let d, ph, c, s, k = 0; do { d = .014 + .140 * rnd(); /* nearer the wrist the tube goes under the hand */ ph = rnd() * 6.2831853; c = Math.cos(ph); s = Math.sin(ph); } while (rnd() > sm(-.65, .30, s) * (.35 + .65 * sm(.014, .06, d)) * (1 - .15 * sm(.3, 1, c)) && ++k < 40);
      const q = x => { const r = armR(d, Math.cos(x), Math.sin(x)); return [r[1] / th, -r[0] / th]; }, a = q(ph), e = q(ph + .05), g = q(ph - .05); put([a[0], d, a[1]], [-(e[1] - g[1]), 0, e[0] - g[0]].map((x, i, A) => x * (A[0] * a[0] + A[2] * a[1] < 0 ? -1 : 1)), sm(-.012, .020, d), Math.hypot(a[0], a[1]), 5.5 + rnd() * 6 + rnd() * 3, 20 + rnd() * 9, .3 + rnd() * .5);
    }
    for (let i = 0; i < n; i++) U[i * SIZE + 31] = i / n * 255; o = { vb: gl.createBuffer(), n }; gl.bindBuffer(V, o.vb); gl.bufferData(V, new Uint8Array(buf), gl.STATIC_DRAW); OWN.set(M, o); return o;
  }
  api.arm = function (e, M, armR, th, BM, Mm, Lt, fog, cuff) {   // cuff: how far up from the wrist his skin is bare; what grows farther up is under the sleeve he wears
    if (!api.on || !ext || !LS || S.hair16b === false) return; const ab = gl.getParameter(gl.ARRAY_BUFFER_BINDING), o = own(M, armR, th), pr = program(true), u = pr.u, a = pr.a, s = api.sets.get(e.name), keep = low() ? .55 : 1, many = Math.ceil(o.n * keep * (s ? Math.min(1, s.much) : 1));
    for (let b = 0; b < 2; b++) for (let c = 0; c < 4; c++) { for (let k = 0; k < 3; k++) B2[b * 16 + c * 4 + k] = BM[b * 12 + c * 3 + k]; B2[b * 16 + c * 4 + 3] = c === 3 ? 1 : 0; } mmul(VPM, mVP, Mm);
    gl.useProgram(pr.p); gl.uniformMatrix4fv(u.uVP, false, VPM); gl.uniformMatrix4fv(u['uB[0]'], false, B2); gl.uniform3f(u.uCam, 0, 0, 0); gl.uniform4f(u.uHow, 2 / (Math.hypot(VPM[1], VPM[5], VPM[9]) * (gl.drawingBufferHeight || 720)), Math.max(1, .9 / keep), keep * (s ? Math.min(1, s.much) : 1), .030); gl.uniform4f(u.uWay, 0, s ? s.long : 1, s ? s.thick : 1, 0);
    gl.uniform3fv(u['uTone[0]'], s && s.state === 1 ? limb(s) : DEF); gl.uniform1f(u.uAlpha, 1); gl.uniform1f(u.uCuff, (cuff ?? 1) + .004); gl.uniform3fv(u.uSunV, Lt.sunV); gl.uniform3fv(u.uSunC, Lt.sunC); gl.uniform3fv(u.uSky, Lt.sky); gl.uniform3fv(u.uGnd, Lt.gnd); gl.uniform3fv(u.uUpV, Lt.up); gl.uniform3fv(u.uBLc, Lt.bl); gl.uniform3fv(u.uBlV, Lt.blV); setFogU(pr, 200, 400, fog || HAZE); if (u.uShd) gl.uniform1f(u.uShd, 0);
    const bl = gl.isEnabled(gl.BLEND); cu = gl.isEnabled(gl.CULL_FACE); if (!bl) gl.enable(gl.BLEND); if (cu) gl.disable(gl.CULL_FACE); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); enableAttrs(a.aS, a.aP, a.aN, a.aT, a.aJ, a.aW, a.aK, a.aC); gl.bindBuffer(V, strip); gl.vertexAttribPointer(a.aS, 2, gl.FLOAT, false, 8, 0); gl.bindBuffer(V, o.vb); lay(a, 0);
    for (let i = 1; i < 8; i++) ext.vertexAttribDivisorANGLE(at(a, i), 1); ext.drawArraysInstancedANGLE(gl.TRIANGLE_STRIP, 0, 10, many); for (let i = 1; i < 8; i++) ext.vertexAttribDivisorANGLE(at(a, i), 0); gl.depthMask(true); if (!bl) gl.disable(gl.BLEND); if (cu) gl.enable(gl.CULL_FACE); gl.bindBuffer(V, ab); api.arms = (api.arms || 0) + 1;
  };
  const HAZE = [.7, .8, .9];
  /* the creator: more or less, longer, thicker, another colour, for one person, at once */
  api.look = function (name, o) { const s = take(name); if (o) for (const k of ['much', 'long', 'thick']) if (o[k] != null) s[k] = cl(+o[k] || 0, 0, k === 'much' ? 1 : 2); if (o && o.tones) for (let i = 0; i < 9; i++) s.tones[i] = o.tones[i]; return s; };
  /* everybody else with a model of their own (055zzz7b) whose file says `bodyhair`: Halen Reed first (Jessie's pictures of him, 29 Dec 2026). Drawn after his skin and his clothes, where the clothes (055zzz7k, `hide`) leave him bare.
     The bytes of his skin, from which the hairs are set, are asked for the first time he is seen near and bare; the browser has them already. Nothing is made after that. */
  if (typeof HH !== 'undefined' && typeof PEOPLE16 !== 'undefined' && typeof WEAR16 !== 'undefined') {
    const men = new Map(), dress = new WeakMap(); let before = 0;
    const man = E => { let m = men.get(E.name); if (m) return m; m = { name: E.name, n: 0, O: E.O, Ox: E.Ox, J: E.J, skin: null, part: null, hands: null }; men.set(E.name, m); const b = E.J.blocks.skin;
      fetch('characters/people/' + E.name + '.bin').then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }).then(a => { m.skin = a.slice(b[0], b[0] + b[1]); m.n = b[1] / 48; m.part = new Uint8Array(m.n); }).catch(x => { api.err = String(x); }); return m; };
    HH.on('drawHumanMesh:after', function () { before = PEOPLE16.draws; }, { id: 'drawHumanMesh@bodyhair16-first', owner: 'claudeB', order: 900004 });
    HH.on('drawHumanMesh:after', function (dn, age, ok, eff, x, y, z, yaw, anim, mvf, t, opts, L) {
      if (PEOPLE16.draws === before || !api.on) return; const E = PEOPLE16.sets.get(PEOPLE16.last), w = WEAR16.now16, k = WEAR16.did16; if (!E || !E.J || !E.J.bodyhair || !w || !w.hide || !k || k.dn !== dn || k.dist > api.reach() + 1.3) return;
      const m = man(E); if (!m.skin) return; m.O = E.O; m.Ox = E.Ox; m.J = E.J; let dr = dress.get(w); if (!dr) dress.set(w, dr = { hide: w.hide }); try { api.draw(m, dr, 0, L || NONE, k.dist, k.wet, k.sweat || 0, k.dirt, k.blood); } catch (q) { api.err = String(q && q.stack || q).slice(0, 400); api.on = false; }
    }, { id: 'drawHumanMesh@bodyhair16', owner: 'claudeB', order: 900022 });
  }
  const NONE = {};
  if (typeof window !== 'undefined') window.BODYHAIR16 = api; return api;
})();
