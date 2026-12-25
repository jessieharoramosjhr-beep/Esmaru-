import re
D='/tmp/claude-0/s/205418869059/scratchpad/wC2/source/main/'
def edit(f,pairs):
    s=open(D+f).read()
    for a,b in pairs:
        if b in s: continue
        assert s.count(a)==1,(f,a[:60],s.count(a)); s=s.replace(a,b)
    open(D+f,'w').write(s)
# skin stays whole under a garment that GARB16 replaces, and its triangles carry a mark (a quarter on the material's number)
edit('011-phase-2c-v54-the-face-scan.js',[("FV[k][i]=v;if(v>cov[i])cov[i]=v})}","FV[k][i]=v;if(v>cov[i]&&!q.over16)cov[i]=v})}"),
 ("HMB.mats.push([s0,M.v.length/10,q.k==='shoe'?3:15]);","HMB.mats.push([s0,M.v.length/10,(q.k==='shoe'?3:15)+(q.over16?.25:0)]);")])
edit('055zzh-supplied-bodies.js',[("const v = F[i]; if (v > cov[i]) cov[i] = v; if (v > 0 && o < lift[i])","const v = F[i]; if (v > cov[i] && !q.over16) cov[i] = v; if (v > 0 && o < lift[i])")])
p=D+'055zzz7d-dress.js'; s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1,(a[:80],s.count(a)); s=s.replace(a,b)
# the outfits in the game stay (Jessie): cut and lie better, but keep their garment and colour
a=s.index("  /* where the brief (docs/CLOTHING.md"); b=s.index("  function* tops(M, w, mat, add) {")
s=s[:a]+r'''  /* The garments and their colours are 032's own (ISW117.looks): Jessie, 24 Dec 2026, "I do like how the clothing looks now", and everyone
     keeps the outfit and the small things they had. Here only how each one is cut: sg, so: over which shoulder; short: ends under the ribs */
  const BRIEF = {
    'Willa Reed': { short: 1, so: 1 }, 'Toma Fen': { sg: 1 }, 'Nessa Clay': { straps: 1, slash: 1 }, 'Amara Vale': { short: 1, so: 1 }, 'Soren Moss': { so: -1 }, 'Lina Fen': { deep: 1 },
    'Dara Wren': { straps: 1 }, 'Mira Vale': { so: 1 }, 'Tobin Moss': { sg: 1 }, 'Kellan Fen': { so: 1 }, 'Bram Vale': { so: -1 }, 'Aulinai': { wrist: 1 }, 'Ivo Reed': { door: 1 }
  };
  const CUT = { band: 'band', wrap: 'wrap', shift: 'shift', strap: 'strip', bare: 'bare' };
  /* look: what isw117LookOf gives. -> what the cutter needs */
  function wearOf(dn, look) {
    const L = look.L, u = Number(dn.uid) || 7, h = k => { const x = Math.sin(u * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); }, kid = look.age < 18;
    const w = { cut: kid ? 'kid' : CUT[L.top || 'bare'] || 'bare', c0: L.topC || 'tan', c1: L.topEdge || 'dark', belt: L.belt || 'dark', seed: 1 + (u % 97) * .37, age: look.age, beads: L.beads || 'clay', so: h(1) < .5 ? 1 : -1, sg: h(2) < .5 ? 1 : -1, short: look.fem && h(3) < .6 ? 1 : 0, straps: h(4) < .6 ? 1 : 0, sleeves: L.sleeves, cord: L.cord, pin: L.pin, knot: L.knot, collar: L.collar, herbs: L.herbs, scraper: L.scraper, tally: L.tally, smoke: L.smoke, clay: L.cuff, clasp: L.strapClasp };
    if (look.name && BRIEF[look.name]) { w.short = 0; Object.assign(w, BRIEF[look.name]); } if (w.short && w.cut !== 'wrap') w.short = 0; return w;
  }
  /* what all of it is made of: one short list a person, in CLOTH16's own terms */
  function stuffOf(w) {
    const all = [], put = (mat, c0, show, wear, c1) => { const k = CM.kindOf({ mat, c0, c1: c1 || c0, wear: wear ?? .5 }, w.seed + all.length * 2.3); k.look = [k.look[0], show || 0, 0, wear ?? .5]; k.colA = k.colA.slice(); k.colB = c1 ? k.colB.slice() : k.colA.map(v => v * .55); all.push(k); return all.length - 1; };
    const mat = (c0, c1, part) => put('hide', c0, part === 'strip' ? .30 : .24, .5); mat.all = all; mat.edge = c => put('suede', c, .2, .4);
    const sash = w.belt; mat.sash = put('suede', sash, .25, .5); mat.belt = put('leather', sash === 'tan' ? 'dark' : 'tan', .2, .5); mat.cord = put('cord', 'sand', .15, .5); mat.lace = put('leather', 'ink', 0, .3); mat.thread = put('leather', 'sand', .3, .3); mat.cuff = put('cord', 'dark', .2, .3); mat.door = put('cord', [.23, .14, .08], 0, .3); mat.sole = put('leather', 'brown', .3, .8); mat.strap = put('leather', 'dark', .2, .6); mat.gaiter = put('suede', 'dark', .3, .7);
    const b = c => put('bead', c, .15, .3); mat.bead = [b([.80, .76, .66]), b('bone'), b([.92, .89, .82]), b([.55, .24, .13]), b('clay')]; mat.drop = b([.36, .22, .13]); mat.clay = b('clay'); mat.blue = put('cord', [.19, .35, .48], 0, .2); mat.stone = b([.16, .14, .13]); mat.green = b([.30, .38, .20]); mat.pale = b([.38, .42, .24]); mat.wood = b([.50, .38, .24]); mat.ochre = put('cord', 'ochre', 0, .3); mat.string = put('leather', 'sand', 0, .3); return mat;
  }
'''+s[b:]
# 9: in the game
a=s.index("  api._ = { dress, girdle, cap,")
s=s[:a]+r'''  /* ================= 9. drawn ================= */
  let prog = null;
  function program() {
    if (prog) return prog.p ? prog : null;
    try { prog = mkProg(`precision highp float;
 attribute vec4 aQ,aN;attribute vec4 aJ,aW,aM;attribute vec4 aA,aB,aK;uniform mat4 uVP;uniform vec3 uCam,uO[26];uniform float uNear;
 varying vec3 vN,vP;varying float vD;varying vec4 vE,vA,vB,vK;
#define aP (aQ.xyz*1.2+vec3(0.,1.,0.))
 ${rig97BoneSrc()}
 mat3 m3(mat4 m){return mat3(m[0].xyz,m[1].xyz,m[2].xyz);}
 void main(){vec3 p0=aP;mat4 A=boneAt(aJ.x),B=boneAt(aJ.y),C=boneAt(aJ.z),D=boneAt(aJ.w);
 vec4 p=(A*vec4(p0-uO[int(aJ.x+.5)],1.))*aW.x+(B*vec4(p0-uO[int(aJ.y+.5)],1.))*aW.y+(C*vec4(p0-uO[int(aJ.z+.5)],1.))*aW.z+(D*vec4(p0-uO[int(aJ.w+.5)],1.))*aW.w;
 mat3 R=m3(A)*aW.x+m3(B)*aW.y+m3(C)*aW.z+m3(D)*aW.w;vN=normalize(R*aN.xyz);vP=p.xyz;vD=length(vP-uCam);
 vE=vec4(aM.xy*4.,aQ.w*.06,aM.z*.06);vA=vec4(aA.rgb*aA.rgb,aA.a*16.);vB=vec4(aB.rgb*aB.rgb,aB.a);vK=vec4(floor(aK.x*255.+.5),floor(aK.y*255.+.5),aK.z,aN.w);
 vec3 q=vP+(uCam-vP)*(min(uNear,vD*.02)/max(vD,.05));gl_Position=uVP*vec4(vP,1.);vec4 z=uVP*vec4(q,1.);gl_Position.z=z.z/z.w*gl_Position.w;}`,
 `${CM.ext}precision highp float;
 uniform vec3 uCam;uniform float uDirt,uBlood,uWet,uAlpha,uFeet;
 varying vec3 vN,vP;varying float vD;varying vec4 vE,vA,vB,vK;${FOGF}${LS.glsl}${CM.glsl}
 void main(){vec3 v=normalize(uCam-vP),g=normalize(vN);float oc=clamp(vK.w,0.,1.),kind=vK.x,e=vE.z,se=vE.w;
 ${LS.der ? 'vec3 fa=cross(dFdx(vP),dFdy(vP));if(dot(fa,v)<0.)fa=-fa;bool bk=dot(fa,g)<-.15;' : 'bool bk=dot(g,v)<-.2;'}if(bk){g=-g;oc*=.45;if(kind<.5)kind=1.;}
 e=e>.0295?.33+(e-.0295):e>.02?e+(e-.02)*31.6:e;if(abs(se)>.055)se=9.;
 vec3 al;vec2 b;float ro,cav,a;clothMat(kind,vE.xy,e,se,vec4(vA.a,vB.a,vK.y,vK.z),vA.rgb,vB.rgb,al,b,ro,cav,a);a*=uAlpha;if(a<.42)discard;
 vec3 n=g;${LS.der ? 'lsFrame(vP,vE.xy);n=lsBend(g,b);' : ''}
 float h=vP.y-uFeet,gr=.5+.5*sin(vP.x*127.+vP.z*47.)*sin(vP.y*139.),dirt=clamp(uDirt*(.3+.4*gr)*(.2+.8*(1.-smoothstep(.1,.9,h))),0.,.65);al=mix(al,al*vec3(.30,.20,.13)+vec3(.0035,.0024,.0016),dirt);
 vec3 c=pow(max(al,vec3(0.)),vec3(.4545));float stain=uBlood*(.35+.45*gr)*smoothstep(.4,.9,h)*(1.-smoothstep(1.4,1.7,h));c=mix(c,vec3(.12,.004,.003),clamp(stain,0.,.85));al=c*c*(c*.2+.8);
 float wet=clamp(uWet*.16*6.25,0.,1.);al*=mix(1.,.46,wet);ro=mix(ro,.42,wet*.85);oc*=1.-cav;lsLight(0.);vec3 l=lsCloth(al,n,v,ro,oc,wet);gl_FragColor=vec4(post(lsOut(l),vD),uAlpha);}`); }
    catch (e) { api.err = 'program ' + String(e && e.message || e).slice(0, 900); prog = { p: null }; } return prog.p ? prog : null;
  }
  function draw(e, y, L, near, R, dist) {
    const pr = program(); if (!pr || !pr.u.uVP) return false; const u = pr.u, a = pr.a, eb = gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING), bl = gl.isEnabled(gl.BLEND), cull = gl.isEnabled(gl.CULL_FACE);
    LS._pr = pr; gl.useProgram(pr.p); gl.uniform3fv(u['uO[0]'], e.O); gl.uniformMatrix4fv(u.uVP, false, L.vp || mVP); rig97Upload(pr); gl.uniform3f(u.uCam, camEx, camEy, camEz); LS.lamp(u, L);
    gl.uniform1f(u.uAlpha, L.a ?? 1); gl.uniform1f(u.uFeet, y); gl.uniform1f(u.uDirt, R.dirt || 0); gl.uniform1f(u.uBlood, R.blood || 0); gl.uniform1f(u.uWet, Math.max(R.wet || 0, (R.rain || 0) * .9)); gl.uniform1f(u.uNear, near);
    if (!bl) gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); if (cull) gl.disable(gl.CULL_FACE); CM.bind(pr);
    enableAttrs(a.aQ, a.aN, a.aJ, a.aW, a.aM, a.aA, a.aB, a.aK); gl.bindBuffer(gl.ARRAY_BUFFER, e.vb);
    gl.vertexAttribPointer(a.aQ, 4, gl.SHORT, true, STRIDE, 0); gl.vertexAttribPointer(a.aN, 4, gl.BYTE, true, STRIDE, 8); gl.vertexAttribPointer(a.aJ, 4, gl.UNSIGNED_BYTE, false, STRIDE, 12); gl.vertexAttribPointer(a.aW, 4, gl.UNSIGNED_BYTE, true, STRIDE, 16);
    gl.vertexAttribPointer(a.aM, 4, gl.SHORT, true, STRIDE, 20); gl.vertexAttribPointer(a.aA, 4, gl.UNSIGNED_BYTE, true, STRIDE, 28); gl.vertexAttribPointer(a.aB, 4, gl.UNSIGNED_BYTE, true, STRIDE, 32); gl.vertexAttribPointer(a.aK, 4, gl.UNSIGNED_BYTE, true, STRIDE, 36);
    const lo = low(), k = dist > (lo ? 6 : 13) ? 2 : dist > (lo ? 1.8 : 4) ? 1 : 0, q = e.lod[k]; gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, e.ib); gl.drawElements(gl.TRIANGLES, q[1], gl.UNSIGNED_SHORT, q[0] * 2);
    CM.unbind(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, eb); if (cull) gl.enable(gl.CULL_FACE); if (!bl) gl.disable(gl.BLEND); api.draws++; api.tris += q[1] / 3; return true;
  }

  /* ================= 10. made, kept and freed ================= */
  const low = () => { try { return (S.quality ?? 1) === 0 || HU.res < .7; } catch (_) { return false; } }, room = () => low() ? 9 : 24, reach = () => low() ? 10 : 24;
  const caught = new Map(), skins = api.sets; let job = null, frame = 0, clock = 0, mine = null, kids = null, taken = null;
  api.usable = () => api.on && S.garb16 !== false && S.dress16 !== false && S.cloth16 !== false && S.cloth117 !== false && CM.on !== false && !!CM.glsl && !(prog && !prog.p);
  /* whose clothes these are: the Keilan, in the hide and rush of 032. The mixed and mainland dress is not cut here */
  const lookAt = new WeakMap(); function lookOf(dn, age) { const k = (dn._v || 0) * 1000 + (age ?? 30); let c = lookAt.get(dn); if (c && c.k === k && c.f > frame - 200) return c.l; let l = isw117LookOf(dn, age); if (l && (l.main || l.mix || !l.L || l.L.forest || l.L.meis || l.L.main || l.L.mix || dn.cann)) l = null; lookAt.set(dn, { k, f: frame, l }); return l; }
  const keyOf = (dn, age) => dn.uid + ':' + (dn._v || 0) + ':' + ageBucket(age) + ':' + Math.round(dn.fat * 20) + ':' + Math.round(dn.fit * 20);
  /* a body without a model of its own: taken from the build of the old one, as it is drawn. Only pointers to its places and a few bytes a point are kept */
  function take(r, dn, age) {
    const SF = HMB.surf, X = HMB.vx; if (!HMB.built || !SF || !X || !r || r.stride !== 16 || !r.D) return; const n = MB.n, V = r.v, J = new Uint8Array(n * 2), W = new Uint8Array(n), O = rig97Origins(r.D), f = new Float32Array(78), a = HMB.r[0], done = new Uint8Array(n); for (let i = 0; i < 26; i++) f.set(O[i], i * 3);
    for (let i = 0; i < n; i++) J[i * 2] = J[i * 2 + 1] = SF.BN[i];
    for (let k = 0; k < X.length; k++) { const i = X[k], o = (a + k) * 16; if (i == null || i < 0 || i >= n || done[i] || o + 15 >= V.length) continue; const m = V[o + 12] % 32; if (m > .2 && done[i] === 0 && k > X.length * .75 && m !== 15) continue; done[i] = 1; const b = Math.min(55, Math.floor(V[o + 9] + .02)), b2 = Math.min(55, Math.floor(V[o + 10] + .02)); J[i * 2] = b > 25 ? b < 41 ? 19 : 21 : b; J[i * 2 + 1] = b2 > 25 ? b2 < 41 ? 19 : 21 : b2; W[i] = Math.round(Math.max(0, Math.min(1, V[o + 11])) * 255); }
    if (caught.size >= (low() ? 18 : 48)) { let k = null, t = 1e18; for (const [q, c] of caught) if (c.t < t) { t = c.t; k = q; } caught.delete(k); }
    caught.set(keyOf(dn, age), { P: SF.W, N: SF.WN, J, W, O: f, K: r.D.H / 1.75, t: performance.now() });
  }
  function bodyOf(c) {
    const n = c.P.length / 3, P = new Float32Array(n * 3), J = new Uint8Array(n * 4), W = new Uint8Array(n * 4), RG = MB.R.b0, T = Int32Array.from(MB.idx.subarray ? MB.idx.subarray(RG[0], RG[0] + RG[1]) : MB.idx.slice(RG[0], RG[0] + RG[1])), up = .0022 * c.K;
    for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) P[i * 3 + k] = c.P[i * 3 + k] + c.N[i * 3 + k] * up; J[i * 4] = c.J[i * 2]; J[i * 4 + 1] = c.J[i * 2 + 1]; W[i * 4 + 1] = c.W[i]; W[i * 4] = 255 - c.W[i]; } return { P, J, W, T, n, O: c.O, K: c.K };
  }
  function modelBody(J, ab) {   /* the body of someone with a model of their own (PEOPLE16): everything below the neck */
    const [o, l] = J.blocks.skin, n = l / 48, F = new Float32Array(ab, o, l / 4), U = new Uint8Array(ab, o, l), [io, il] = J.blocks.skinI, I = new Uint16Array(ab, io, il / 2), at = new Int32Array(n).fill(-1), T = new Int32Array(J.n - J.head), P = new Float32Array(n * 3), JJ = new Uint8Array(n * 4), W = new Uint8Array(n * 4); let m = 0;
    for (let i = J.head; i < J.n; i++) { const v = I[i]; if (at[v] < 0) { at[v] = m; for (let k = 0; k < 3; k++) P[m * 3 + k] = F[v * 12 + k]; for (let k = 0; k < 4; k++) { JJ[m * 4 + k] = U[v * 48 + 20 + k]; W[m * 4 + k] = U[v * 48 + 24 + k]; } m++; } T[i - J.head] = at[v]; }
    const O = new Float32Array(78); J.origins.forEach((q, i) => { if (i < 26) O.set(q, i * 3); }); return { P: P.subarray(0, m * 3), J: JJ.subarray(0, m * 4), W: W.subarray(0, m * 4), T, n: m, O, K: (O[7] + .22) / 1.75 };
  }
  function* make(e) {
    const t0 = performance.now(), B = e.body; e.body = null; yield; const M = yield* measure(B); yield; const w = wearOf(e.dn, e.look), mat = stuffOf(w), o = packer(), all = []; w.model = e.model;
    yield* dress(M, w, mat, s => { all.push(s); }); yield; for (const s of all) { yield* pack(o, s, mat.all); if (late()) yield; } if (o.n > 65535) throw Error('too many points ' + o.n);
    const K = M.K, mid = yield* fewer(o, .010 * K, .45); yield; const far = yield* fewer(o, .024 * K, .55); yield; const I = new Uint16Array(o.I.length + mid.length + far.length); I.set(o.I); I.set(mid, o.I.length); I.set(far, o.I.length + mid.length); yield;
    const buf = (t, d) => { const q = t === gl.ARRAY_BUFFER ? gl.ARRAY_BUFFER_BINDING : gl.ELEMENT_ARRAY_BUFFER_BINDING, was = gl.getParameter(q), b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, d, gl.STATIC_DRAW); gl.bindBuffer(t, was); return b; };
    e.vb = buf(gl.ARRAY_BUFFER, new Uint8Array(o.b, 0, o.n * STRIDE)); yield; e.ib = buf(gl.ELEMENT_ARRAY_BUFFER, I); e.lod = [[0, o.I.length], [o.I.length, mid.length], [o.I.length + mid.length, far.length]]; e.O = B.O; e.points = o.n;
    e.shape = { O: B.O, K, y0: M.C.y0, dy: M.C.dy, NS: M.C.ns, NA, r: M.C.r, zc: M.C.cz }; e.state = 1; api.made++; api.last = { who: w.cut, name: e.look.name, ms: Math.round(performance.now() - t0), points: o.n, tris: e.lod.map(q => q[1] / 3) };
  }
  function free(e) { if (e.vb) gl.deleteBuffer(e.vb); if (e.ib) gl.deleteBuffer(e.ib); e.vb = e.ib = null; if (job && job.e === e) job = null; skins.delete(e.key); }
  api.free = free; const own = new WeakMap(); api.body = dn => { const e = own.get(dn); return e && e.state === 1 ? e.shape : null; }; api.covers = dn => kids === dn;
  function ask(key, dn, look, model, dist) {
    let e = skins.get(key); if (e) { e.used = clock; e.d = dist; return e; } if (dist > reach()) return null;
    if (skins.size >= room()) { let far = null; for (const q of skins.values()) if (q.state !== 0 && q.state !== 2 && (!far || (q.used < clock - 900 ? 1e6 : q.d) > (far.used < clock - 900 ? 1e6 : far.d))) far = q; if (!far || far.used >= clock - 900 && far.d < dist + 4) return null; free(far); }
    skins.set(key, e = { key, dn, look, model, state: 0, used: clock, d: dist, vb: null, ib: null, lod: null, body: null, O: null }); return e;
  }
  function start(e) {
    if (e.model) { e.state = 3; const J = PEOPLE16.sets.get(e.model)?.J; if (!J) { e.state = 0; return; } fetch('characters/people/' + e.model + '.bin').then(r => { if (!r.ok) throw Error('bin ' + r.status); return r.arrayBuffer(); }).then(ab => { e.body = modelBody(J, ab); e.state = 2; }).catch(x => { e.state = -1; api.err = String(x && x.message || x); }); return; }
    const c = caught.get(e.key); if (!c) { skins.delete(e.key); return; } c.t = clock; e.body = bodyOf(c); e.state = 2;
  }
  function work() {
    if (!job) { let b = null; for (const e of skins.values()) if ((e.state === 0 || e.state === 2) && (!b || e.d < b.d)) b = e; if (!b) return; if (b.state === 0) return start(b); job = { e: b, g: make(b) }; }
    const t = performance.now(), hidden = typeof document !== 'undefined' && !!document.getElementById('arriving16'), ms = hidden || typeof CHARLAB !== 'undefined' && CHARLAB.on ? 14 : low() ? 2 : 3; until = t + ms;
    try { while (performance.now() < until) if (job.g.next().done) { job = null; break; } } catch (x) { api.err = String(x && x.stack || x).slice(0, 500); if (job) { job.e.state = -1; job.e.body = null; } job = null; } api.worst = Math.max(api.worst, performance.now() - t);
  }
  /* until everything asked for is there (tests, the lab) */
  api.finish = () => { let n = 0; while (n++ < 4000 && [...skins.values()].some(e => e.state === 0 || e.state === 2)) work(); return api.last; };
  if (typeof HH !== 'undefined' && typeof huProg === 'function') {
    /* the body's program leaves out what GARB16 replaces: 1 the old fitted clothes (marked triangles), 2 all of the old body */
    const prog0 = huProg; huProg = function () { if (HU.prog) return HU.prog; const mk = mkProg; mkProg = function (v, f) { return mk.call(this, v.replace('uniform float uFeet', 'uniform float uGarb16;uniform float uFeet').replace('gl_Position=uBare16>.5&&', 'gl_Position=(uGarb16>1.5||uGarb16>.5&&fract(mt+.01)>.1)?vec4(2.,2.,2.,1.):uBare16>.5&&'), f); }; try { return prog0.apply(this, arguments); } finally { mkProg = mk; } }; HU.prog = null;
    const FIT = new Set(['isl-top', 'isl-trim', 'isl-sash', 'isl-sandal']);
    HH.on('mbGarments:filter', function (G) { if (api.usable() && Array.isArray(G)) for (const q of G) if (q && FIT.has(q.k)) q.over16 = 1; return G; }, { id: 'mbGarments@garb16', owner: 'claudeB', order: 900000 });
    /* beads and small things were built as part of the body: remember which points they are */
    let bits = null; if (typeof isw117Details === 'function') { const d0 = isw117Details; isw117Details = function (M, D, dn, age, look) { const a = M.v.length / 10, r = d0.apply(this, arguments); if (look && !look.main && !look.mix && look.L && !look.L.forest && !look.L.meis) bits = [dn.uid, a, M.v.length / 10]; return r; }; }
    HH.on('buildHuman:before', function () { bits = null; }, { id: 'buildHuman@garb16-before', owner: 'claudeB', order: -900001 });
    HH.on('buildHuman:filter', function (r, dn, age) { try { if (dn && api.usable() && r && r.stride === 16 && lookOf(dn, age)) { if (bits && bits[0] === dn.uid) for (let i = bits[1]; i < bits[2]; i++) r.v[i * 16 + 12] = Math.floor(r.v[i * 16 + 12]) + .25; const f = PEOPLEHAIR16.fileOf(dn); if (!(f && PEOPLE16.own.has(f))) take(r, dn, age); } } catch (x) { api.err = 'body ' + String(x && x.stack || x).slice(0, 300); } bits = null; return r; }, { id: 'buildHuman@garb16', owner: 'claudeB', order: 900001 });
    /* anyone under eighteen is covered from shoulder to knee, near and far (Jessie) */
    if (typeof isw117Generic === 'function') { const g0 = isw117Generic; isw117Generic = function (dn, role, fem, kid, age) { const L = g0.apply(this, arguments); if (kid || age < 18) { L.top = 'shift'; L.sleeves = 1; if (L.skirt) L.skirt.len = L.skirt.len === 'calf' ? 'calf' : 'knee'; } return L; }; }
    if (typeof isw117Draw === 'function') { const w0 = isw117Draw; isw117Draw = function (dn) { if (kids !== dn || !dn) return w0.apply(this, arguments); const st = ISW117.st.get(Number(dn.uid)), all = st && st.pieces; if (!all) return w0.apply(this, arguments); if (st.g16of !== all) { st.g16of = all; st.g16 = all.filter(p => p.kind !== 'skirt' && p.kind !== 'over' && p.kind !== 'tie'); } st.pieces = st.g16; try { return w0.apply(this, arguments); } finally { st.pieces = all; } }; }
    const take0 = PEOPLE16.take, drop0 = PEOPLE16.drop; PEOPLE16.take = function () { return taken = take0.apply(this, arguments) || null; }; PEOPLE16.drop = function () { taken = null; return drop0.apply(this, arguments); };
    HH.on('drawHumanMesh:before', function () { taken = null; mine = null; kids = null; }, { id: 'drawHumanMesh@garb16-first', owner: 'claudeB', order: 899999 });
    HH.on('drawHumanMesh:before', function (dn, age, ok, eff, x, y, z, yaw, anim, mvf, t, opts, L) {
      const u = HU.prog && HU.prog.u; if (!u || !u.uGarb16) return; let hide = 0;
      try { if (dn && api.usable() && !(opts && (opts.eyes16 || opts.armsOnly63 || opts.legsOnly1411 || opts.pale || opts.corpse63 && HU.prog._rot16))) { const look = lookOf(dn, age), m = taken; if (look) {
        const d = Math.hypot(x - camEx, z - camEz), f = m ? m.name : null, own_ = !m && (() => { const q = PEOPLEHAIR16.fileOf(dn); return !!q && PEOPLE16.own.has(q); })(), e = own_ ? null : ask(m ? 'model:' + f : keyOf(dn, age), dn, look, f, d);
        if (e && e.state === 1 && d < reach() * 1.15) { mine = e; own.set(dn, e); hide = m ? 2 : 1; if (look.age < 18) kids = dn; } } } } catch (q) { mine = null; hide = 0; api.err = 'before ' + String(q && q.stack || q).slice(0, 300); }
      gl.useProgram(HU.prog.p); gl.uniform1f(u.uGarb16, hide);
    }, { id: 'drawHumanMesh@garb16', owner: 'claudeB', order: 900001 });
    const wetOf = new WeakMap(), rd = k => { const hp = HU.prog; return hp.u[k] ? Number(gl.getUniform(hp.p, hp.u[k])) || 0 : 0; };
    HH.on('drawHumanMesh:after', function (dn, age, ok, eff, x, y, z, yaw, anim, mvf, t, opts, L) {
      const e = mine; mine = null; if (!e || !dn) return; L = L || {}; let R = CM.people && CM.people.get(dn); if (!R) { R = wetOf.get(dn); if (!R) wetOf.set(dn, R = { n: 0, wet: 0, dirt: 0, blood: 0 }); if ((R.n++ & 15) === 0) { R.wet = rd('uBathWet'); R.dirt = rd('uDirt'); R.blood = rd('uBlood'); } }
      try { if (!draw(e, y, L, e.model ? .006 : .012, R, Math.hypot(x - camEx, z - camEz))) e.state = -1; } catch (q) { e.state = -1; CM.unbind(); api.err = 'draw ' + String(q && q.stack || q).slice(0, 400); }
      PEOPLEHAIR16.handBack(dn, age, ok, eff);
    }, { id: 'drawHumanMesh@garb16after', owner: 'claudeB', order: 900020 });
    HH.on('render:before', function () { frame++; clock = performance.now(); api.lastDraws = api.draws; api.lastTris = api.tris; api.draws = api.tris = 0; if (!api.usable()) { if (S.garb16 === false && skins.size) for (const e of [...skins.values()]) free(e); return; } work(); if ((frame & 127) === 0) for (const e of [...skins.values()]) if (clock - e.used > 60000 && e.state !== 3) free(e); }, { id: 'render@garb16', owner: 'claudeB', order: 9, stage: 'render#light116' });
  }
'''+s[a:].replace("api._ = { dress, girdle, cap,","api._ = { wearOf, stuffOf, make, caught, dress, girdle, cap,",1)
rep("made: 0, draws: 0,","made: 0, draws: 0, tris: 0,")
s=s.replace("Switches: S.dress16 === false or S.cloth16 === false, or any failure: the old clothes are drawn as before.","Switches: S.garb16 === false (or S.cloth16 === false, or any failure): the old clothes are drawn as before.")
open(p,'w').write(s)
