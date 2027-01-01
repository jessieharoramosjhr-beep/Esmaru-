/* ===================== [SHORE BASALT 16] BEGIN · owner claudeA · HH.shoreBasalt16 =====================
   Lisuna's rock, and what lies round it, as the rock of a Canarian shore. Jessie, 31 Dec 2026: "I really want you to level up the realism in that area. Take a look at everything, walk around in that area, and then find what
   you could make look realistic. Find what is holding it back and fix it immediately." Her rock was a smooth loaf with stripes.

   Research: docs/research/SHORE-ROCK.md, from photographs of rock crabs, limpets, winkles and barnacles on the rocks of these islands. [S] dry it is grey, not black, and only the wet foot is black; it is full of gas holes, most of
     them 2 to 20 mm wide, in some places thick as in bread and in others missing; it breaks in flat faces with sharp edges that the sea wears a little; joints run through it as straight dark lines; barnacles lie on it in cream-coloured
     crusts where the tide comes and goes, and over them it is bare. [G] how many of each here.

   surface  one more picture baked once, like those of 055zzzzz: gas holes in four sizes, broken faces, joints. It takes the place of the rock's picture while these shapes are drawn (the same slot, put back after), so that no
            shader needs a slot more. The loose broken stones (055zzzzzzzzd) wear it as well
   her rock its top is the one she sits on, from the same formula to the centimetre (T.top): hand, skirt and heels lie as before, and 055zzzzzzzzm holds a body up there as before. Its sides are broken along three sets of joints
   boulders four shapes; six of them lie at the foot of her rock, sunk into the sand, and stop a body
   the tree a tarajal: the boughs over the picture stay where they are, with the feathers and the bark of the tamarisk (docs/research/SHORE-AND-WOOD-PLANTS.md), and four more trunks lean out of the same foot
   Frame rules: baked and built once; nothing new per frame but two texture binds while a shape of these is drawn. Off: ?shorebasalt=off. Test: tests/shore-basalt.cjs */
HH.shoreBasalt16 = (() => {
  const T = HH.titleShore16, M = { on: !/[?&]shorebasalt=off\b/.test(location.search), err: null, tex: null, ms: 0 }; if (!M.on || typeof SURF16 === 'undefined' || typeof SURF16_NOISE === 'undefined') return M;
  const { sin, cos, sqrt, pow, floor, abs, max, min, PI, hypot } = Math, cl = (x, a, b) => x < a ? a : x > b ? b : x, sm = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, bad = (w, e) => { M.err = M.err || w + ' ' + String(e && e.stack || e).slice(0, 300); };

  /* ---------- 1. the surface. A tile is a metre and a half wide ---------- */
  const TILE = SURF16_NOISE + `
float crk(vec2 u,float P,float s){vec2 x=u*P,i=floor(x),f=fract(x),m=vec2(0.),r0=vec2(0.);float d0=9.;
 for(int y=-1;y<=1;y++)for(int X=-1;X<=1;X++){vec2 g=vec2(float(X),float(y)),r=g+h2(mod(i+g,P)+s)*.86+.07-f;float d=dot(r,r);if(d<d0){d0=d;m=g;r0=r;}}
 d0=9.;for(int y=-2;y<=2;y++)for(int X=-2;X<=2;X++){vec2 g=m+vec2(float(X),float(y)),r=g+h2(mod(i+g,P)+s)*.86+.07-f,e=r-r0;if(dot(e,e)>1e-4)d0=min(d0,dot(.5*(r+r0),normalize(e)));}return d0/P;}
void main(){vec2 u=vU,q=u+vec2(gn(u,5.,1.),gn(u,5.,9.))*.014+vec2(gn(u,23.,3.),gn(u,23.,4.))*.005;
 float big=gn(u,3.,11.)+.5*gn(u,7.,12.),mid=gn(u,15.,21.)+.6*gn(u,31.,22.)+.36*gn(u,60.,23.),fine=gn(u,110.,31.)+.7*gn(u,210.,32.),grit=gn(u,420.,41.);
 float fa=facet(q,4.,51.,30.),fb=facet(q,10.,61.,28.),fc=facet(q,27.,71.,22.);
 float zone=smoothstep(-.30,.30,gn(u,3.,81.)+.5*gn(u,8.,82.));vec2 p0=pit(q,13.,87.,.24),p1=pit(q,36.,91.,.58),p2=pit(u,82.,95.,.66),p3=pit(u,170.,99.,.6);
 float pits=max(max(p0.x*zone,p1.x*(.15+.85*zone)),max(p2.x*.75*(.30+.70*zone),p3.x*.42*(.5+.5*zone)));
 vec2 qc=u+vec2(gn(u,19.,7.),gn(u,19.,8.))*.005;float c1=crk(qc,3.,101.),c2=crk(qc,8.,111.),cm=smoothstep(-.42,.10,gn(u,3.,103.)+.35*gn(u,17.,104.)),cn=smoothstep(.16,.44,gn(u,5.,113.)+.5*gn(u,19.,114.));
 float cw=.5+.5*gn(u,29.,105.);float crack=max((1.-smoothstep(.0005,.0014+.0052*cm*cw,c1))*cm*(.55+.45*cw),(1.-smoothstep(.0003,.0011+.0010*cn,c2))*cn*.55);
 float h=.16*big+.11*mid+.055*fine+.022*grit+1.05*fa+.70*fb+.30*fc-.46*pits+.05*(p1.y+p0.y)-.55*crack;
 float tone=.50+.07*big+.09*mid+.10*fine+.08*grit+.10*fa+.08*fb+.04*fc-.20*pits+.05*p1.y-.2*crack,open=clamp(1.-.92*pits-.90*crack+.10*mid+.08*fb,.04,1.);
 float H=clamp(h*.25+.5,0.,.99999),a=floor(H*255.);gl_FragColor=vec4(a/255.,fract(H*255.),clamp(tone,0.,1.),open);}`;
  function bake() {
    if (M.tex || M.tried) return !!M.tex; M.tried = 1; if (!surf16Ready()) return false; const t0 = performance.now(), N = SURF16.N, mk = typeof L116 !== 'undefined' && L116.mk0 ? L116.mk0 : mkProg, U = SURF16.unit.rock;
    const VS = 'attribute vec2 aQ;varying vec2 vU;void main(){vU=aQ*.5+.5;gl_Position=vec4(aQ,0.,1.);}', wasF = gl.getParameter(gl.FRAMEBUFFER_BINDING), vp = gl.getParameter(gl.VIEWPORT), on = [gl.BLEND, gl.DEPTH_TEST, gl.CULL_FACE, gl.SCISSOR_TEST].map(k => [k, gl.isEnabled(k)]), wasP = gl.getParameter(gl.CURRENT_PROGRAM), wasA = gl.getParameter(gl.ACTIVE_TEXTURE);
    const tex = mag => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, N, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, mag], [gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.REPEAT]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
    const buf = gl.createBuffer(), fbo = gl.createFramebuffer(), P = []; let tmp = null, out = null;
    try {
      gl.activeTexture(gl.TEXTURE0 + U); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1]), gl.STATIC_DRAW); for (const [k] of on) gl.disable(k); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, N, N);
      const draw = (fs, to, from) => { const pr = mk(VS, fs); P.push(pr); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, to, 0); if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('framebuffer'); gl.useProgram(pr.p); if (from) { gl.bindTexture(gl.TEXTURE_2D, from); gl.uniform1i(pr.u.uH, U); gl.uniform1f(pr.u.uN, N); gl.uniform1f(pr.u.uK, .115); } enableAttrs(pr.a.aQ); gl.vertexAttribPointer(pr.a.aQ, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 6); };
      tmp = tex(gl.NEAREST); gl.bindTexture(gl.TEXTURE_2D, null); draw(TILE, tmp); out = tex(gl.LINEAR); draw(SURF16_SLOPE, out, tmp); gl.bindFramebuffer(gl.FRAMEBUFFER, wasF);
      gl.bindTexture(gl.TEXTURE_2D, out); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 2); M.tex = out;
    } catch (e) { bad('bake', e); if (out) gl.deleteTexture(out); }
    finally { gl.bindFramebuffer(gl.FRAMEBUFFER, wasF); gl.viewport(vp[0], vp[1], vp[2], vp[3]); if (tmp) gl.deleteTexture(tmp); gl.deleteFramebuffer(fbo); gl.deleteBuffer(buf); for (const p of P) try { gl.deleteProgram(p.p); } catch (_) {} for (const [k, v] of on) if (v) gl.enable(k); gl.activeTexture(gl.TEXTURE0 + U); gl.bindTexture(gl.TEXTURE_2D, SURF16.tex.rock); gl.activeTexture(wasA); gl.useProgram(wasP); }
    M.ms = +(performance.now() - t0).toFixed(1); return !!M.tex;
  }
  M.bake = bake; M.again = () => { if (M.tex) gl.deleteTexture(M.tex); M.tex = null; M.tried = 0; M.err = null; for (const n of NAMES) { const m = IB82.M[n]; if (m && m.buf) { gl.deleteBuffer(m.buf); m.buf = null; m.P = null; } } return bake(); };

  /* the picture is changed while one of these shapes is drawn, and put back for the next */
  let mine = false; const swap = w => { if (w === mine) return; mine = w; gl.activeTexture(gl.TEXTURE0 + SURF16.unit.rock); gl.bindTexture(gl.TEXTURE_2D, w ? M.tex : SURF16.tex.rock); gl.activeTexture(gl.TEXTURE0); };
  { const was = ib82Mesh; ib82Mesh = function () { const m = was.apply(this, arguments); if (F119.inFlush && SURF16.ok) { const w = !!m && (m.stone16 === 24 || m.stone16 === 25 || m.stone16 === 4.5) && (M.tex || bake()); swap(!!w && !!M.tex); } return m; }; }
  { const was = ib82Flush; ib82Flush = function () { try { return was.apply(this, arguments); } finally { if (mine) swap(false); } }; }

  const SKIN = `
/* a crust of barnacles: x how high, y which one */
vec2 brn16(SFQ vec2 p){SFQ vec2 i=floor(p);vec2 f=fract(p),b=vec2(0.);for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(float(x),float(y));SFQ vec3 h=fract(sin(vec3(dot(i+g,vec2(12.9898,78.233)),dot(i+g,vec2(39.346,11.135)),dot(i+g,vec2(73.156,52.235))))*vec3(4375.85453,2257.8145,1964.2349));
  float l=length(g+.2+h.xy*.6-f)/(.30+.34*h.z);if(l<1.){float z=l<.30?.25+l*1.5:1.-(l-.30)*1.05;if(z>b.x)b=vec2(z,h.z);}}return b;}
vec3 bsSk16(SFQ vec3 o,SFQ float up,vec3 on,vec3 N,vec3 C){vec3 n0=normalize(on+vec3(0.,1e-5,0.)),a=sfW(n0),b,e;vec4 t=sfR3(o*.66+vec3(.13,.37,.71),a,b),d=sfR3(o*2.7+vec3(.51,.23,.07),a,e);float lo=sfS(o.xz*.17+o.yy*vec2(.11,.19)).b,hi=sfS(o.xz*.9+o.yy*.7).b;
 float s=t.b*.60+d.b*.40,cv=t.a*mix(1.,d.a,.65),y=up+(t.b-.5)*.30+(hi-.5)*.5;/* how high over the sea */
 vec3 c=C*(.18+1.64*s)*mix(.26,1.,cv);
 c=mix(c,c*vec3(1.30,1.26,1.18)+.006,smoothstep(.25,.95,n0.y)*.7);/* what looks up is bleached by sun and salt */
 c=mix(c,c*vec3(1.34,1.02,.76),smoothstep(.49,.56,lo+(hi-.5)*.4)*.55);/* iron */
 c+=vec3(.055,.054,.050)*smoothstep(.50,.62,hi+(d.b-.5)*.3)*smoothstep(.45,.75,y)*(1.-smoothstep(.9,1.35,y));/* dried salt in the splash */
 float w=smoothstep(.46,.20,y);c=mix(c,c*vec3(.36,.38,.36)+vec3(.002,.004,.001),w);/* the wet foot */
 vec3 n1=n0+b*1.15+e*.55;
 float bd=smoothstep(.00,.14,y)*(1.-smoothstep(.26,.60,y));if(bd>.01){SFQ vec2 p=a.y>.5?o.xz:a.x>a.z?o.zy:o.xy;float D=1./gl_FragCoord.w,q1=sfS(p*.62+.3).b,q2=sfS(p*2.3+.7).b,pt=smoothstep(.02,.17,(q1-.5)*1.5+(q2-.5)*1.1+(bd-.62)*.34);vec2 k=brn16(p*92.);
  float on1=step(1.-pt,k.y*.92+.06)*step(.05,k.x),fr=smoothstep(4.5,1.6,D);vec3 bc=mix(vec3(.27,.25,.205),vec3(.46,.435,.375),k.y)*(.34+.72*k.x);c=mix(c,mix(c,vec3(.27,.25,.20)*(.6+.8*d.b),.62*pt),1.-fr);c=mix(c,bc,on1*fr);}
 /* 25, the rock of the orchil: crusted white, grey and here and there yellow-green, in round patches with a sharp edge, wherever no wave comes */
 if(uStone16>24.5){SFQ vec2 p=a.y>.5?o.xz:a.x>a.z?o.zy:o.xy;float q1=sfS(p*.71+.17).b,q2=sfS(p*2.9+.61).b,q3=sfS(p*1.3+.43).b,k=q1*.50+q2*.34+d.b*.16,hg=smoothstep(.55,1.5,up);float lc=smoothstep(.500,.525,k)*hg*(.45+.55*cv);
  vec3 lk=mix(vec3(.285,.285,.262),vec3(.205,.212,.190),smoothstep(.44,.56,q3));lk=mix(lk,vec3(.250,.235,.118),smoothstep(.555,.60,q3)*.8);c=mix(c,lk*(.55+.9*d.b),lc*.80);}
 gSk=c;gSkO=mix(.42,1.,cv);n1=normalize(n1);return normalize(N+(n1-n0)*.95);}
`;
  if (typeof l116Patch === 'function') { const old = l116Patch; l116Patch = function (vs, fs) { const r = old.apply(this, arguments), A = 'if(uStone16>20.5)n116=spSk16('; if (!r || !r.fs || r.fs.indexOf(A) < 0) return r; const m = /void\s+main\s*\(\s*\)\s*\{/.exec(r.fs); let f = r.fs.slice(0, m.index) + SKIN + r.fs.slice(m.index); f = f.replace(A, () => 'if(uStone16>23.5)n116=bsSk16(vMp,vL116W.y-' + (SEA + .88).toFixed(2) + ',vOn,n116,vC);else ' + A).replace('if(abs(uStone16-4.2)>.05)col=mix(', 'if(abs(uStone16-4.2)>.05&&uStone16<23.5)col=mix(').replace('if(abs(uStone16-4.2)>.05)col*=', 'if(abs(uStone16-4.2)>.05&&uStone16<23.5)col*='); M.patched = 'yes'; return Object.assign({}, r, { fs: f }); }; }

  /* ---------- 2. broken rock ----------
     A shape is what is left between planes: three sets of joints, nearly at right angles, and some that broke anyhow. The normal is that of the planes themselves, so that faces are flat and edges sharp, worn round by a finger's width */
  function broken(s, o) {
    const S1 = o.seg, R1 = o.ring, h = (a, b) => hash81(a, b, o.seed), N = [], D = [], yaw = o.yaw || 0, tl = o.tilt || 0, pw = o.edge || 46, E = [[1, .06, .10], [-.12, .98, .10], [.10, -.12, 1]].map(nrm82);
    for (let k = 0; k < o.cuts; k++) { const J = k < o.cuts * .62, e = E[k % 3], g = h(k, 4) < .5 ? -1 : 1, z = J ? .34 : 1.4; let v = J ? [e[0] * g + (h(k, 1) - .5) * z, e[1] * g + (h(k, 2) - .5) * z, e[2] * g + (h(k, 3) - .5) * z] : [h(k, 1) - .5, h(k, 2) - .5, h(k, 3) - .5]; N.push(nrm82(v)); D.push(J ? .66 + .30 * h(k, 5) : .76 + .26 * h(k, 5)); }
    const cy = cos(yaw), sy = sin(yaw), ct = cos(tl), st = sin(tl), turn = (x, y, z) => { const y1 = y * ct - z * st, z1 = y * st + z * ct; return [x * cy + z1 * sy, y1, -x * sy + z1 * cy]; }, G = [];
    for (let r = 0; r <= R1; r++) { const th = r / R1 * PI, row = []; for (let k = 0; k < S1; k++) { const ph = (k + (r % 2) * .5) / S1 * 6.2832, d = [sin(th) * cos(ph), cos(th), sin(th) * sin(ph)]; let q = .25, gx = d[0] * .25, gy = d[1] * .25, gz = d[2] * .25; for (let i = 0; i < N.length; i++) { const t = (d[0] * N[i][0] + d[1] * N[i][1] + d[2] * N[i][2]) / D[i]; if (t > 0) { const a = pow(t, pw), b = a / t / D[i]; q += a; gx += N[i][0] * b; gy += N[i][1] * b; gz += N[i][2] * b; } }
        const m = pow(q, -1 / pw), w = (o.chip ? -.085 * sm(.50, .56, vn82(d[0] * 3.4 + 7, d[1] * 4.6, d[2] * 3.4 + 2)) - .05 * sm(.52, .56, vn82(d[0] * 7.1 + 3, d[1] * 8.3, d[2] * 7.1)) : -.05 * sm(.52, .57, vn82(d[0] * 4.1 + o.seed, d[1] * 4.1, d[2] * 4.1))) + (vn82(d[0] * 2.6 + o.seed, d[1] * 2.6, d[2] * 2.6) - .5) * .10 + (vn82(d[0] * 8, d[1] * 8 + o.seed, d[2] * 8) - .5) * .035, x = d[0] * m * (1 + w) * o.rx, y = d[1] * m * (1 + w) * o.ry, z = d[2] * m * (1 + w) * o.rz, p = turn(x, y, z), n = nrm82(turn(gx / o.rx, gy / o.ry, gz / o.rz)); row.push([p[0] + o.x, p[1] + o.y, p[2] + o.z, n]); } G.push(row); }
    const put = v => { const c = o.col(v, v[3]); s.v(v[0], v[1], v[2], v[3][0], v[3][1], v[3][2], c); };
    for (let r = 0; r < R1; r++) for (let k = 0; k < S1; k++) { const j = (k + 1) % S1, a = G[r][k], b = G[r][j], c = G[r + 1][j], d = G[r + 1][k]; for (const t of r % 2 ? [[a, b, c], [a, c, d]] : [[a, b, d], [b, c, d]]) { if (r === 0 && (t[0] === a && t[1] === b) || r === R1 - 1 && t.includes(c) && t.includes(d)) continue; t.forEach(put); } }
  }
  M.broken = broken; const GREY = (k, sd) => (p, n) => { const v = vn82(p[0] * 1.3 + sd, p[1] * 1.3, p[2] * 1.3), g = k * (.80 + .42 * v); return [g * (1.01 + .03 * v), g, g * (1.01 - .03 * v)]; };
  const NAMES = [];
  /* her rock. Everything over the top she sits on is taken off, as if it had broken away along that bed */
  if (T && T.top && T.SEAT) {
    const SEAT = T.SEAT, top = T.top, E = .05, C = GREY(.150, 41);
    ib82Def('rock82her16', s => {
      const face = { v: (x, y, z, nx, ny, nz, k) => { const q = top(x, z) + SEAT, u = cl((y - q + .004) / .04, 0, 1) * sm(.10, .55, ny); let g = 1; if (u > 0) { const ax = -(top(x + E, z) - top(x - E, z)) / (2 * E), az = -(top(x, z + E) - top(x, z - E)) / (2 * E), l = hypot(ax, 1, az); nx = nx * (1 - u) + ax / l * u; ny = ny * (1 - u) + u / l; nz = nz * (1 - u) + az / l * u; g = 1.10 - .34 * u * cl(.5 + (T.broad(x, z) + SEAT - q) * 9, 0, 1); } if (y > q) y = q + (y - q) * .02; g *= .62 + .38 * sm(-.1, .55, y); s.v(x, y, z, nx, ny, nz, [k[0] * g, k[1] * g, k[2] * g]); } };
      broken(face, { x: .05, y: .22, z: .60, rx: 1.92, ry: 1.95, rz: 1.50, yaw: .12, seed: 64, seg: 144, ring: 96, cuts: 26, edge: 64, chip: 1, col: C });
    }, { yaw: false }); IB82.M.rock82her16.stone16 = 24; NAMES.push('rock82her16');
  }
  /* boulders, a metre across at size 1 */
  const B = [[.56, .44, .48], [.50, .34, .56], [.60, .40, .42], [.48, .50, .44]];
  B.forEach((R, v) => { const n = 'rock82bas' + v, c = GREY([.150, .128, .165, .140][v], v * 7 + 3); ib82Def(n, s => broken(s, { x: 0, y: 0, z: 0, rx: R[0], ry: R[1], rz: R[2], yaw: v, seed: 17 + v * 23, seg: 40, ring: 26, cuts: 17, edge: 40, col: (p, k) => { const g = .60 + .40 * sm(-.35, .15, p[1]), q = c(p, k); return [q[0] * g, q[1] * g, q[2] * g]; } }), { yaw: true }); IB82.M[n].stone16 = 24; NAMES.push(n); });
  /* six of them round her rock: [right of her, behind her, turned, size, which, how deep in the sand]. None on the way home, which goes off behind her, and none under her feet */
  const AT = [[-1.78, -.22, .6, 1.10, 0, .30], [-1.42, -.98, 2.1, .62, 1, .20], [-2.62, .55, 4.0, .44, 3, .18], [1.42, -1.02, 1.2, .82, 2, .30], [2.12, -.98, 5.1, .40, 1, .12], [-.30, -2.05, 3.3, .34, 3, .13]], SOLID = [];
  const STEMS = [[[3.02, -.3, 1.42, .11], [3.95, 1.75, 2.05]], [[3.05, -.3, 1.30, .10], [4.15, 1.35, .70]], [[2.98, -.3, 1.48, .09], [3.05, 1.95, 2.55]], [[3.10, -.3, 1.38, .08], [4.45, .95, 1.62]]];   /* the tarajal's other trunks: foot, thickness, where they fork; heights over the sand they stand in, which lies RISE over the foot of her rock (1.1 m on the first island: until 1 Jan 2027 they were measured from the rock's foot, and three of the four lay under the sand) */ let RISE = 0;
  M.at = AT;
  if (T && T.SET && T.FACE != null) {
    const C1 = cos(T.FACE), S1 = sin(T.FACE); let key = '';
    /* the sand they lie in is another on every island: their height is read there, once */
    const lay = () => { const a = T.at; if (!a) return; const k = a.x + ':' + a.z + ':' + SEED + ':' + (typeof worldVer !== 'undefined' ? worldVer : 0); if (k === key) return; key = k; SOLID.length = 0; let set = T.SET; for (let i = set.length - 1; i >= 0; i--) if (/^b16/.test(set[i][6])) set.splice(i, 1);
      for (const [r, b, w, z, v, deep] of AT) { const x = a.x + C1 * r + S1 * b, q = a.z - S1 * r + C1 * b; let y = null; try { y = terrainPoint111(x, q); } catch (_) {} if (y == null) y = groundY(floor(x), floor(q)) + 1; const up = y - a.w + B[v][1] * z * .5 - deep * z; set.push(['rock82bas' + v, r, up, b, w, z, 'b16']); SOLID.push([r, up, b, w, z, v]); }
      if (IB82.M.tarajal16her) { let y = null; try { y = terrainPoint111(a.x + C1 * 3.05 + S1 * 1.38, a.z - S1 * 3.05 + C1 * 1.38); } catch (_) {} RISE = y == null ? 0 : max(0, min(1.8, y - a.w)); set.push(['tarajal16her', 0, RISE, 0, 0, 1, 'b16t']); } };
    const near = () => T.at && (T.live || hypot(camEx - T.at.x, camEz - T.at.z) < 90);
    { const was = scatterDraw82; scatterDraw82 = function () { if (near()) try { lay(); } catch (e) { bad('lay', e); } return was.apply(this, arguments); }; }
    const X = HH.solid16; if (X && X.more) { X.more.push((L, make) => { const H = HH.herShore16 && HH.herShore16.at; if (!H) return;
        /* this list is asked before the one that finds the rock its place (055zzzzzzzzm), so the place is found here: without it, in a game just opened, one walked through all six (31 Dec 2026) */ if (!T.at || T.at.x !== H.x || T.at.z !== H.z) T.set(); if (!T.at) return; try { key = ''; lay(); } catch (e) { bad('solid', e); } const F = new Float64Array(16); F[0] = C1; F[2] = -S1; F[5] = 1; F[8] = S1; F[10] = C1; F[12] = T.at.x; F[13] = T.at.w; F[14] = T.at.z; F[15] = 1;
        for (const [r, y, b, w, z, v] of SOLID) L.push(make({ k: 'box', s: [B[v][0] * z * 1.62, B[v][1] * z * 1.62, B[v][2] * z * 1.62], p: [r, y, b], r: [(w + v) * 180 / PI, 0, 0] }, F));
        for (const [a, c] of STEMS) { const x = c[0] - a[0], y = c[1] - a[1], q = c[2] - a[2], l = hypot(x, y, q); L.push(make({ k: 'rod', s: [a[3], l + a[3]], p: [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2 + RISE, (a[2] + c[2]) / 2], r: [Math.atan2(x, q) * 180 / PI, Math.acos(y / l) * 180 / PI, 0] }, F)); } }); if (X.gather && X.any) X.gather(); } }

  /* ---------- 3. the tarajal beside her: what leans over the picture is where it was; four more trunks go up beside its foot, out of the sand, away from her: a shape of their own, since the sand lies at another height on every island ---------- */
  const TR = HH.shoreTrees16, SH = HH.shorePlants16;
  if (T && T.tree && TR && TR.on && TR.mine && SH && SH.on && typeof limb16 === 'function') {
    const { BOUGH, curve } = T.tree, m = IB82.M.tree16her, old = m.build; m.leaf16 = { key: 'tama', base: 'tree16her', lv: 0, rec: null, sheet: SH }; m.H = 3.4;
    m.build = s => { if (!SH.ok && !SH.bake()) { m.leaf16 = null; return old(s); } try { TR.mine(() => tarajal(s, false)); } catch (e) { bad('tree', e); } leaf16Sort(m, s); };
    ib82Def('tarajal16her', () => {}, { sway: .02, H: 3.4, yaw: false }); { const t = IB82.M.tarajal16her; t.leaf16 = { key: 'tama', base: 'tarajal16her', lv: 0, rec: null, sheet: SH }; t.build = s => { if (!SH.ok && !SH.bake()) { t.leaf16 = null; return; } try { TR.mine(() => tarajal(s, true)); } catch (e) { bad('trunks', e); } leaf16Sort(t, s); }; }
    function tarajal(s, trunks) {
      const R = rng16(trunks ? 4.7 : 4.4), mid = [2.6, 2.4, .9], open = crown16(mid, 2.6, 2.0, .34), bark = (a, t) => 1 + .15 * sin(a * 2 + t * 8) + .07 * sin(a * 5 - t * 19), look = h => { const l = TR.look('tama16', h); return l === 'f' ? 'taF' : l === 'b' && R() < .4 ? 'taB' : R() < .75 ? 'taT' : 'taT2'; };
      const feather = (p, d, H, w, ph) => { const up = nrm82([d[0] + (R() - .5) * .7, d[1] + (R() - .5) * .5, d[2] + (R() - .5) * .7]), H1 = H * (.75 + .5 * R()), o = open(at16(p, up, H1 * .7)); card16(s, look(R()), at16(p, up, -.04), up, side16(up, R() * 6.28), H1, { n: nrm82([up[0] * .7, .75, up[2] * .7]), nk: .8, s0: .35 + .3 * o, s1: .55 + .45 * o, w0: w, w1: min(1, w + .45), ph, dr: R() * .8, fold: .14, droop: .20, seg: 2 }); };
      const leafy = (Q, from, H, ph) => { const n = Q.length; for (let i = from; i < n; i++) { const t = i / (n - 1), q = Q[i], d = nrm82(sub119(Q[min(n - 1, i + 1)].p, Q[max(0, i - 1)].p)), k = i === n - 1 ? 3 : 2; for (let j = 0; j < k; j++) { const o = side16(d, R() * 6.2832), g = nrm82([d[0] * .9 + o[0], d[1] * .7 + o[1] * .8 + .1, d[2] * .9 + o[2]]); feather(q.p, i === n - 1 && !j ? d : g, H * (1.1 - .35 * t), .30 + .35 * t, ph); } } };
      if (!trunks) { BOUGH.forEach((P, b) => { const ph = R(), Q = curve(P, 5); limb16(s, Q, { seg: b ? 7 : 11, rep: 2, tile: .34, sh: b ? .72 : .62, w0: b ? .02 : 0, w1: b ? .3 : .02, ph, rf: bark }); if (b) leafy(Q, b < 3 ? floor(Q.length * .34) : 5, .52, ph); }); return; }
      for (const [a, c] of STEMS) { const ph = R(), e = [c[0] + (c[0] - a[0]) * .45, c[1] + .75, c[2] + (c[2] - a[2]) * .45], w = () => (R() - .5) * .22, Q = curve([[...a], [a[0] + (c[0] - a[0]) * .30 + w(), a[1] + (c[1] - a[1]) * .32, a[2] + (c[2] - a[2]) * .30 + w(), a[3] * .86], [a[0] + (c[0] - a[0]) * .58 + w(), a[1] + (c[1] - a[1]) * .68, a[2] + (c[2] - a[2]) * .58 + w(), a[3] * .7], [...c, a[3] * .5], [(c[0] + e[0]) / 2 + w(), (c[1] + e[1]) / 2, (c[2] + e[2]) / 2 + w(), a[3] * .26], [...e, .004]], 4); limb16(s, Q, { seg: 8, rep: 2, tile: .34, sh: .66, w0: 0, w1: .3, ph, rf: bark }); leafy(Q, 7, .80, ph);
        for (let g = 0; g < 3; g++) { const q = Q[6 + g * 3].p, az = R() * 6.28, L = .7 + .5 * R(), f = [q[0] + cos(az) * L, q[1] + .25 + .5 * R(), q[2] + sin(az) * L], K = curve([[...q, .026], [(q[0] + f[0]) / 2, (q[1] + f[1]) / 2 + .12, (q[2] + f[2]) / 2, .018], [...f, .003]], 4); limb16(s, K, { seg: 5, rep: 1, tile: .3, sh: .6, w0: .1, w1: .5, ph }); leafy(K, 3, .72, ph); } }
      /* the crown's outside, away from the picture: feathers down to the knee */
      for (let i = 0; i < 120; i++) { const u = (i + .5) / 120, a = -1.35 + 3.3 * ((i * .618) % 1), y = .55 + 2.45 * u, q = 1.55 * sqrt(max(0, 1 - pow((y - .6) / 2.9, 2))) * (.75 + .35 * R()), p = [3.25 + cos(a) * q, y, 1.45 + sin(a) * q], d = nrm82([cos(a) * .9, .75 - .3 * (y < 1.2), sin(a) * .9]); feather(p, d, .92, .5, R()); }
    }
    NAMES.push('tree16her', 'tarajal16her');
  }
  M.names = NAMES; return M;
})();
/* ===================== [SHORE BASALT 16] END ===================== */
