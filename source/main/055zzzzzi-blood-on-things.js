/* ===================== [BLOOD ON THINGS 16] BARK, BOULDERS, WALLS AND DOORS KEEP BLOOD BEGIN · claudeA =====================
   What: a drop in flight (055zzzzzh) that meets a trunk, a boulder or a wall stays on it: round drops drawn out downwards where they
   struck, runs that go down as far as there is blood to feed them, a thick patch where an artery played on it from close by. It
   darkens over days, wears off, and rain washes it, sooner from stone than from bark.
   Why (Jessie, 24 Dec 2026): "Would the grass absorb the blood, would the blood stain the stones, trees?" and "I want the blood stains to
   stay in the environment as realistically as they would in real life."
   Research (docs/WOUNDS.md, "Blood on the ground and on things"): [S*] wood takes blood up along its grain and holds it longest;
   [S*] smooth stone keeps it on the surface, where it dries dark from the rim, cracks and flakes; rough stone breaks the edge of a
   stain up; [G] how fast bark sheds it, how far runs go on lava rock.
   How: every surface of the world is drawn through the light pass (031), which knows where in the world a point is. So the blood is
   not a sticker laid on the thing: the thing's own shader draws it, round at most eight points near the camera. It fits any shape, and
   with no blood about it is one test of a number.
   Frame rules: at most 48 points, in arrays made once; numbers go to the card only when something changed; trees and boulders are noted
   only while drops are in the air. */
const THINGS16 = { on: true, err: null, n: 0, hits: 0, progs: 0, solids: 0 };
HH.bloodThings16 = (() => {
  const M = THINGS16, B = HH.bleed16, clamp = (v, a, b) => v < a ? a : v > b ? b : v, now16 = HH.wounds16.now, NU = 8, MAX = 48;
  const GL16 = `uniform float uBlN;uniform vec4 uBlA[${NU}],uBlB[${NU}],uBlC[${NU}];
float blh(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}float bln(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(blh(i),blh(i+vec2(1.,0.)),f.x),mix(blh(i+vec2(0.,1.)),blh(i+vec2(1.,1.)),f.x),f.y);}
vec3 b16on(vec3 c,vec3 w){float D=0.,G=0.;for(int i=0;i<${NU};i++){if(float(i)>=uBlN)break;vec4 a=uBlA[i],b=uBlB[i],k=uBlC[i];vec3 q=w-a.xyz;float r=a.w,dp=dot(q,b.xyz);if(dp<-b.w||dp>b.w+.55||dot(q,q)>4.5)continue;
 float flt=step(.9,abs(b.y));vec3 u=normalize(flt>.5?vec3(1.,-b.x/b.y,0.):vec3(b.z,0.,-b.x)),v=cross(b.xyz,u);if(v.y<0.)v=-v;vec2 p=vec2(dot(q,u),-dot(q,v));if(abs(p.x)>r*1.5||p.y<-r*1.4||p.y>r*1.4+1.5)continue;
 float dn=k.x,fb=bln(vec2(p.x*74.,p.y*9.)+k.w),fn=bln(p*160.+k.w),bg=bln(p*11.+k.w)*.62+bln(p*31.+k.w)*.38,l=length(p)/r,m=0.;
 /* what flew: round where it struck, a tail below it as it ran; many small, few large */
 float cl=36.+16.*blh(vec2(k.w,3.));vec2 g=p*cl+k.w*7.3,id=floor(g);float ch=clamp(.05+dn*.75,0.,.8)*(1.-smoothstep(.2,1.35,l+(bg-.5)*.7));
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 e=id+vec2(float(x),float(y));if(blh(e+k.w)>ch)continue;float s=blh(e+5.1);vec2 d=g-e-.5-(vec2(blh(e+3.1),blh(e+7.7))-.5)*.75;float rr=.08+.44*s*s*s*s;if(d.y>0.)d.y/=1.+2.6*blh(e+9.)*step(.55,s)*(1.-flt);m=max(m,1.-smoothstep(rr*.7,rr,length(d)+(fn-.5)*.10));}
 /* what ran: thin, wandering, as far as there was blood to feed it; it goes down the furrows and ends in a bead */
 float wx=p.x*31.+(bln(vec2(p.y*4.,k.w+floor(p.x*6.)))-.5)*1.5+(fb-.5)*.7,ci=floor(wx),cf=fract(wx)-.5,h1=blh(vec2(ci,k.w)),h2=blh(vec2(ci,k.w+9.)),top=(h1-.7)*r,len=dn*dn*(.06+1.3*h2*h2*h2)*(1.-flt);
 float en=top+len,wd=(.15+.17*h1)*(.75+.7*bln(vec2(ci,p.y*17.)))*(1.+.6*smoothstep(en-.03,en,p.y)),ru=step(1.-dn*.95,blh(vec2(ci,k.w+4.)))*step(abs(p.x),r*(.5+.35*h2))*(1.-smoothstep(wd*.7,wd,abs(cf)))*smoothstep(top-.01,top+.01,p.y)*(1.-smoothstep(en-.010,en+.003,p.y));
 /* what kept playing on one place: a solid patch with a torn edge, drawn out along the grain */
 float co=smoothstep(.42,.9,dn)*(1.-smoothstep(.40,.47,length(p*vec2(1.,p.y>0.?.62:1.))/r+(bg-.5)*.62+(fb-.5)*.30+(fn-.5)*.10));
 float gr=fb*.5+fn*.5;m=max(m,max(ru*(.70+.3*fn),co*(.72+.35*gr)));m*=1.-smoothstep(b.w+.25,b.w+.55,dp);
 m*=1.-smoothstep(.3,1.,k.z+(gr-.5)*.55);m*=.70+.42*gr;if(m>D){D=m;G=k.y;}}
 if(D<.012)return c;vec3 K=mix(vec3(.66,2.4,2.6),vec3(1.05,1.72,2.0),G)*1.25;float L=dot(c,vec3(.3,.59,.11));return c*exp(-D*K)+D*(1.-G*.7)*(L+.05)*vec3(.10,.004,.003);}
`;
  /* ---------- the world's shaders learn it ---------- */
  const wants = fs => typeof fs === 'string' && fs.indexOf('vL116W') >= 0 && fs.indexOf('uBlN') < 0 && !/uLeaf16|uWn|uWd|uCloth|uCoat|uHand16/.test(fs) && /gl_FragColor/.test(fs) && /void\s+main\s*\(/.test(fs);
  function teach(fs) { const mm = /void\s+main\s*\(\s*\)\s*\{/.exec(fs), e = fs.lastIndexOf('}'); if (!mm || e < mm.index) return null; return fs.slice(0, mm.index) + GL16 + fs.slice(mm.index, e) + 'if(uBlN>.5)gl_FragColor.rgb=b16on(gl_FragColor.rgb,vL116W);' + fs.slice(e); }
  const raw = L116.mk0;
  L116.mk0 = function (vs, fs) { if (M.on && wants(fs)) { const t = teach(fs); if (t) try { const pr = raw(vs, t); M.progs++; return pr; } catch (e) { M.err = 'shader ' + String(e && e.message || e).slice(0, 300); } } return raw(vs, fs); };
  /* those already built are built again in place, with the numbers they held (as 031 does it) */
  function relearn(pr) {
    if (!pr || !pr.p || pr.u.uBlN) return; const sh = gl.getAttachedShaders(pr.p); if (!sh || sh.length < 2) return; let vs, fs; for (const s of sh) { const src = gl.getShaderSource(s); if (gl.getShaderParameter(s, gl.SHADER_TYPE) === gl.VERTEX_SHADER) vs = src; else fs = src; } if (!wants(fs)) return;
    const np = L116.mk0(vs, fs); if (!np.u.uBlN) return; const old = pr.p, n = gl.getProgramParameter(old, gl.ACTIVE_UNIFORMS), keep = []; gl.useProgram(old);
    for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(old, i); if (a.size > 1) continue; const loc = gl.getUniformLocation(old, a.name); if (loc) keep.push([a, gl.getUniform(old, loc)]); }
    gl.useProgram(np.p); for (const [a, val] of keep) { const loc = np.u[a.name]; if (!loc || val == null) continue; const T = a.type; try { if (T === gl.FLOAT) gl.uniform1f(loc, val); else if (T === gl.FLOAT_VEC2) gl.uniform2fv(loc, val); else if (T === gl.FLOAT_VEC3) gl.uniform3fv(loc, val); else if (T === gl.FLOAT_VEC4) gl.uniform4fv(loc, val); else if (T === gl.INT || T === gl.SAMPLER_2D || T === gl.BOOL) gl.uniform1i(loc, +val); else if (T === gl.FLOAT_MAT4) gl.uniformMatrix4fv(loc, false, val); else if (T === gl.FLOAT_MAT3) gl.uniformMatrix3fv(loc, false, val); } catch (_) {} }
    for (const k of Object.keys(pr)) if (k !== 'p' && k !== 'u' && k !== 'a' && typeof WebGLUniformLocation !== 'undefined' && pr[k] instanceof WebGLUniformLocation) pr[k] = gl.getUniformLocation(np.p, k);
    pr.p = np.p; pr.u = np.u; pr.a = np.a; gl.deleteProgram(old);
  }
  try { const was = gl.getParameter(gl.CURRENT_PROGRAM), L = L116.progs.slice(); for (const pr of L) { const cur = pr.p === was; relearn(pr); if (cur) gl.useProgram(pr.p); } } catch (e) { M.err = 'relearn ' + String(e && e.message || e).slice(0, 300); }

  /* ---------- the points ---------- */
  const LIST = [], LIFE = { 0: 7, 1: 5, 2: 2.5, 3: 18, 4: 22 }; let ver = 1;
  /* n: which way the surface faces · k: 3 stone, 4 wood · dep: how far along n the surface may lie from the point */
  function add(x, y, z, nx, ny, nz, k, V, dep, o) {
    let s = null, bd = .34; for (const q of LIST) { if (q.k !== k || q.nx * nx + q.ny * ny + q.nz * nz < .6 || now16() - q.t > .04) continue; const d = Math.hypot(q.x - x, q.y - y, q.z - z); if (d < bd) { bd = d; s = q; } }
    if (s) { s.V += V; s.r = clamp(Math.max(s.r, bd + .07), .12, .42); if (y < s.y - .25) s.y -= .002; ver++; return s; }
    if (LIST.length >= MAX) { let b = 0, bv = 1e18; for (let i = 0; i < LIST.length; i++) { const v = LIST[i].V * (1.1 - Math.min(1, (now16() - LIST[i].t) / LIFE[k])); if (v < bv) { bv = v; b = i; } } LIST.splice(b, 1); }
    s = { x, y, z, nx, ny, nz, k, V, dep, r: .13, t: now16(), w: 0, sd: Math.floor(Math.random() * 90) + 1, in: 0 }; if (o) Object.assign(s, o); LIST.push(s); M.n = LIST.length; ver++; return s;
  }

  /* ---------- trunks and boulders near the player, noted from what is drawn, while drops fly ---------- */
  const NS = 40, SX_ = new Float32Array(NS * 8); let ns = 0; const BAND = new Map();
  /* kind of a drawn thing: 0 nothing, 1 boulder, else the trunk's radius and lean at breast height, from the mesh itself */
  function kindOf(name) {
    let b = BAND.get(name); if (b !== undefined) return b; b = 0; const m = IB82.M[name]; if (/^rock82/.test(name)) b = { rock: 1 };
    else if (m && m.leaf16 && m.H > 2.4 && m.P) { const V = m.P, q = m.k, y0 = .8 / q, y1 = 1.7 / q, w = .9 / q; let n = 0, x = 0, z = 0; for (let i = 0; i < V.length; i += 3) if (V[i + 1] > y0 && V[i + 1] < y1 && Math.hypot(V[i], V[i + 2]) < w) { x += V[i]; z += V[i + 2]; n++; } if (n > 5) { x /= n; z /= n; let r = 0; for (let i = 0; i < V.length; i += 3) if (V[i + 1] > y0 && V[i + 1] < y1 && Math.hypot(V[i], V[i + 2]) < w) r += Math.hypot(V[i] - x, V[i + 2] - z); b = { x: x * q, z: z * q, r: r / n * q }; } } else if (m && !m.P) return 0;
    BAND.set(name, b); return b;
  }
  { const old = ib82Add; ib82Add = function (name, x, y, z, yaw, sx, sy, sz, r, g, b, sun, bl) {
    if (M.watch && ns < NS) { const dx = x - P.x, dz = z - P.z; if (dx * dx + dz * dz < 90) { const k = kindOf(name); if (k) { const o = ns++ * 8, c = Math.cos(yaw), s = Math.sin(yaw); if (k.rock) { SX_[o] = x; SX_[o + 1] = y; SX_[o + 2] = z; SX_[o + 3] = yaw; SX_[o + 4] = .6 * sx; SX_[o + 5] = .4 * sy; SX_[o + 6] = .53 * sz; SX_[o + 7] = 1; } else { SX_[o] = x + (c * k.x + s * k.z) * sx; SX_[o + 1] = y; SX_[o + 2] = z + (-s * k.x + c * k.z) * sx; SX_[o + 4] = k.r * sx; SX_[o + 5] = 4; SX_[o + 7] = 2; } } } }
    return old(name, x, y, z, yaw, sx, sy, sz, r, g, b, sun, bl); }; }
  HH.on('render:before', function () { M.watch = M.on && BLEED16.drops > 0; if (M.watch) { M.solids = ns; } ns = 0; }, { id: 'claudeA/things16:watch', owner: 'claudeA', order: 6 });

  /* a drop at x,y,z that came from px,py,pz: does something stand there? */
  /* round trunks and their roots: the point lies a little in front of the bark, and reaches back to the middle of the trunk but not through it */
  function trunk(x, z, R, y, nx, nz, V) { M.hits++; add(x + nx * (R + .2), y, z + nz * (R + .2), nx, 0, nz, 4, V, R + .15); }
  B.stop = function (x, y, z, px, py, pz, V) {
    if (!M.on) return false; const n = Math.max(ns, M.solids);
    for (let i = 0; i < n; i++) { const o = i * 8, dx = x - SX_[o], dz = z - SX_[o + 2];
      if (SX_[o + 7] > 1.5) { const R = SX_[o + 4], d2 = dx * dx + dz * dz; if (d2 < R * R && y > SX_[o + 1] - .3 && y < SX_[o + 1] + SX_[o + 5]) { const qx = px - SX_[o], qz = pz - SX_[o + 2], l = Math.hypot(qx, qz) || 1; trunk(SX_[o], SX_[o + 2], R, y, qx / l, qz / l, V); return true; } }
      else { const c = Math.cos(SX_[o + 3]), s = Math.sin(SX_[o + 3]), lx = (c * dx - s * dz) / SX_[o + 4], lz = (s * dx + c * dz) / SX_[o + 6], ly = (y - SX_[o + 1]) / SX_[o + 5]; if (lx * lx + ly * ly + lz * lz < 1) { let ax = lx / SX_[o + 4], ay = ly / SX_[o + 5], az = lz / SX_[o + 6]; const wx = c * ax + s * az, wz = -s * ax + c * az, l = Math.hypot(wx, ay, wz) || 1; M.hits++; add(x, y, z, wx / l, ay / l, wz / l, 3, V, .22); return true; } } }
    const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); try { if (!solidAt(X, Y, Z) || B.over(x, y, z, px, pz)) return false; } catch (_) { return false; }
    for (const c of treeCanopies) if (Math.abs(c.x - X - .5) < .9 && Math.abs(c.z - Z - .5) < .9) { const qx = px - c.x, qz = pz - c.z, l = Math.hypot(qx, qz) || 1; trunk(c.x, c.z, .42, y, qx / l, qz / l, V); return true; }
    const ax = Math.floor(px) !== X, az = Math.floor(pz) !== Z; if (!ax && !az) return false; let nx = 0, nz = 0; if (ax && (!az || Math.abs(x - px) >= Math.abs(z - pz))) nx = x > px ? -1 : 1; else nz = z > pz ? -1 : 1;
    let k = 3; try { if (STEP.wood.has(get(X, Y, Z))) k = 4; } catch (_) {} M.hits++; add(nx ? (nx < 0 ? X : X + 1) : x, y, nz ? (nz < 0 ? Z : Z + 1) : z, nx, 0, nz, k, V, .5); return true;
  };

  /* a bank or a cliff too steep for a stain to lie flat on: it sticks there and runs down. q: the way down, q[2] how steep */
  B.bank = function (x, y, z, q, k, V) { if (!M.on || !q || q[2] < .8) return false; const l = Math.hypot(q[0], q[1], 1) || 1; M.hits++; add(x, y, z, q[0] / l, 1 / l, q[1] / l, k, V, .22); return true; };

  /* a memory ends: what bled in it goes with it, from the stones and the trees too */
  { const old = B.forget; B.forget = function () { old.apply(this, arguments); for (let i = LIST.length - 1; i >= 0; i--) if (LIST[i].m16) { LIST.splice(i, 1); ver++; } M.n = LIST.length; }; }

  /* ---------- to the card: the nearest eight, when something changed ---------- */
  const A = new Float32Array(NU * 4), BB = new Float32Array(NU * 4), C = new Float32Array(NU * 4), pick = new Int16Array(NU), pd = new Float32Array(NU); let nu = 0, stamp = 1, sent = -1, at = 0, lastR = 0, lx = 0, lz = 0;
  function choose() {
    nu = 0; for (let i = 0; i < LIST.length; i++) { const s = LIST[i], d = (s.x - camEx) ** 2 + (s.z - camEz) ** 2 - Math.min(60, s.V * .004); if (d > 900) continue; if (nu === NU && d >= pd[NU - 1]) continue; let j = nu < NU ? nu++ : NU - 1; while (j > 0 && pd[j - 1] > d) { pd[j] = pd[j - 1]; pick[j] = pick[j - 1]; j--; } pd[j] = d; pick[j] = i; }
    const t = now16(); for (let i = 0; i < nu; i++) { const s = LIST[pick[i]], o = i * 4, day = Math.max(0, t - s.t); A[o] = s.x; A[o + 1] = s.y; A[o + 2] = s.z; A[o + 3] = s.r; BB[o] = s.nx; BB[o + 1] = s.ny; BB[o + 2] = s.nz; BB[o + 3] = s.dep; C[o] = clamp(.12 + Math.pow(s.V / 9000, .6), .12, 1); C[o + 1] = .55 * (1 - Math.exp(-day * 9)) + .45 * (1 - Math.exp(-day * .55)); C[o + 2] = Math.min(1.5, day / LIFE[s.k] + s.w); C[o + 3] = s.sd; } stamp++;
  }
  function send() {
    if (!M.on || L116.refl) return; try {
      const on = L116.active && !IN.on, t = performance.now(); if (on && LIST.length && (sent !== ver || t - at > 1500 || Math.abs(camEx - lx) + Math.abs(camEz - lz) > 1.5)) { if (t - at > 120) { choose(); sent = ver; at = t; lx = camEx; lz = camEz; } } if (!LIST.length && nu) { nu = 0; stamp++; }
      const n = on ? nu : 0; if (n === lastR && M.st === stamp && !L116.progs.some(needs)) return; lastR = n; M.st = stamp; const was = gl.getParameter(gl.CURRENT_PROGRAM);
      for (const pr of L116.progs) { const u = pr.u; if (!u.uBlN) continue; pr.bl16 = stamp; gl.useProgram(pr.p); gl.uniform1f(u.uBlN, n); if (!n) continue; gl.uniform4fv(u['uBlA[0]'] || u.uBlA, A); gl.uniform4fv(u['uBlB[0]'] || u.uBlB, BB); gl.uniform4fv(u['uBlC[0]'] || u.uBlC, C); } gl.useProgram(was);
    } catch (e) { M.err = 'send ' + (e && e.message); }
  }
  { const old = shBind; shBind = function () { const r = old.apply(this, arguments); send(); return r; }; }   /* after the light pass has given the camera to the same shaders */
  const needs = pr => nu > 0 && !!pr.u.uBlN && pr.bl16 !== stamp;

  /* ---------- days and rain ---------- */
  let slow = 0, lastRain = 0;
  HH.on('render:before', function () { const t = performance.now(); if (t - slow < 1100 || !LIST.length) return; slow = t; const r = B.rain, d = Math.max(0, r - lastRain); lastRain = r; const nw = now16(); for (let i = LIST.length - 1; i >= 0; i--) { const s = LIST[i]; if (d) { s.w += d / (s.k === 3 ? 9 : s.k === 4 ? 14 : 3); ver++; } if (nw - s.t > LIFE[s.k] || nw - s.t < -.5 || s.w > 1.2) { LIST.splice(i, 1); ver++; } } M.n = LIST.length; }, { id: 'claudeA/things16:days', owner: 'claudeA', order: 7 });
  const reset = () => { LIST.length = 0; M.n = 0; nu = 0; ver++; stamp++; lastRain = 0; };
  HH.on('extSave:filter', d => { try { if (LIST.length) d.thing16 = LIST.filter(s => !s.m16).map(s => [+s.x.toFixed(2), +s.y.toFixed(2), +s.z.toFixed(2), +s.nx.toFixed(2), +s.ny.toFixed(2), +s.nz.toFixed(2), s.k, Math.round(s.V), +s.dep.toFixed(2), +s.r.toFixed(2), +s.t.toFixed(3), +s.w.toFixed(2), s.sd]); } catch (_) {} return d; }, { id: 'claudeA/things16:save', owner: 'claudeA', order: 180345 });
  HH.on('extLoad:filter', (q, d) => { try { reset(); for (const a of d && d.thing16 || []) if (LIST.length < MAX) LIST.push({ x: a[0], y: a[1], z: a[2], nx: a[3], ny: a[4], nz: a[5], k: a[6], V: a[7], dep: a[8], r: a[9], t: a[10], w: a[11], sd: a[12], in: 0 , m16: HH.wounds16.mem.size ? 1 : 0}); M.n = LIST.length; ver++; } catch (_) {} return q; }, { id: 'claudeA/things16:load', owner: 'claudeA', order: 180345 });
  HH.on('startGame:before', reset, { id: 'claudeA/things16:reset', owner: 'claudeA', order: 180345 });
  return { state: M, list: LIST, add, teach, touch: () => { ver++; at = 0; }, solids: () => Array.from(SX_.subarray(0, Math.max(ns, M.solids) * 8)) };
})();
window.THINGS16 = THINGS16;
/* ===================== [BLOOD ON THINGS 16] END ===================== */
