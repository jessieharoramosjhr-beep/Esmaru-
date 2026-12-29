/* =====================================================================================================================
   055zzz6za STRAND16: hair made of locks and single strands, for the leads and for her people.
   What: draws a head of hair groomed offline on that person's own head, body and clothes (tools/hair, game/characters/hair):
   locks cut from a picture drawn strand by strand, single hairs along the hairline and in the air, braids that really pass
   over and under, woven bands. Long hair and braids follow the simulated strands of HAIR16 (055zzz6z).
   Why: Jessie, 24 Dec 2026: "level up the hair of ... Lisuna, of Mateo, to like level up the physics, level up the realism,
   and also level up NPC hair", then, of the first version, "It looks like a bad tv wig", and "the characters in the mission
   should look just as good as the main character". The first version drew each lock at random in the browser, so locks crossed;
   now every lock's way, height and wave is a smooth function of where it grows (tools/hair/drape.py).
   Who wears what follows the briefs: "Long or braided hair marks rank; keepers wear braids", and each person's look in
   game/story/cast.json.
   Light (docs/research/HAIR-LOOK.md): the same light as skin and cloth (LEADSKIN16), on fibres: a tight pale highlight toward
   the root, a wide one in the hair's own colour toward the tip, light through it from behind, and light passed from hair to
   hair (Marschner 2003, Karis 2016). Hair under hair is dark; the sky lies along it. Grey comes strand by strand. A single
   hair is never drawn thinner than a pixel: it fades instead, so nothing crawls.
   Frame rules: files load once, when someone who wears them is near; one matrix and up to 42 offsets a person; five simulated
   at most (three on low quality) besides the lead; a version a sixth the size far away; nothing allocated per frame.
   ===================================================================================================================== */
const STRAND16 = (() => {
  const api = { ready: true, draws: 0, sims: 0, people: 0, err: null, last: null }, ROOT = 'characters/hair/', MAXG = 42, STRIDE = 24;
  const cl = (v, a, b) => v < a ? a : v > b ? b : v, on = () => typeof S === 'undefined' || S.strand16 !== false;
  let tex = null; const progs = [null, null, null], pics = new Map(), sets = new Map();
  const small = () => { try { return iosGpu131 || (navigator.deviceMemory || 8) <= 4 || matchMedia('(pointer:coarse)').matches; } catch (_) { return true; } };

  /* ---------- files ---------- */
  /* strands.jpg for everyone; a file of hair may name a picture of its own ("pic", tools/hair/ringlets.py: whole ringlets for curly heads) */
  function picture(name) {
    const n = name || 'strands'; let x = pics.get(n); if (x) return x; x = { t: null, w: 0, wait: null }; pics.set(n, x); if (!name) tex = x; const im = new Image(); let done; x.wait = new Promise(r => { done = r; });
    im.onload = () => {
      const unit = gl.getParameter(gl.ACTIVE_TEXTURE); gl.activeTexture(gl.TEXTURE0); const prior = gl.getParameter(gl.TEXTURE_BINDING_2D), t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
      const ani = gl.getExtension('EXT_texture_filter_anisotropic'); if (ani) gl.texParameterf(gl.TEXTURE_2D, ani.TEXTURE_MAX_ANISOTROPY_EXT, 4);
      gl.bindTexture(gl.TEXTURE_2D, prior); gl.activeTexture(unit); x.t = t; x.w = im.width; done(x);
    };
    im.onerror = () => { api.err = n + ' picture'; done(x); }; im.src = ROOT + n + (small() ? '-512.jpg' : '.jpg'); return x;
  }
  /* Hair grows (HAIRGROW16, 055zzz7o): one file holds a cut at its longest, and the game shows any day before that. Every lock is taken to f of its own length from the root
     up, as the hair that is there: its curls keep their size, only the end comes sooner. A lock is rows of points from root to tip, a row being the points with the same place
     down the picture (aU.y). The short hair under the locks (least, metres) stays, so no scalp shows. V: the points as they came; changed in place */
  function shorten(V, at, n, e, f, least) {
    const u16 = new Uint16Array(V, at, n * STRIDE / 2), u8 = new Uint8Array(V, at, n * STRIDE), i8 = new Int8Array(V, at, n * STRIDE), W = STRIDE / 2, sx = e.sz[0] / 65535, sy = e.sz[1] / 65535, sz = e.sz[2] / 65535, MR = 256;
    const C = new Float64Array(MR * 3), D = new Float64Array(MR), A = new Float64Array(MR), Q = new Uint8Array(MR * 16 * STRIDE), Q16 = new Uint16Array(Q.buffer), Qi = new Int8Array(Q.buffer); let v = 0, cut = 0;
    while (v < n) {
      const a0 = u16[v * W + 9]; let w = 1; while (v + w < n && u16[(v + w) * W + 9] === a0 && w < 17) w++;
      let rows = 1; for (let last = a0; v + (rows + 1) * w <= n && rows < MR; rows++) { const a = u16[(v + rows * w) * W + 9]; if (a <= last || u16[(v + rows * w + w - 1) * W + 9] !== a) break; last = a; }
      if (w < 2 || w > 16 || rows < 3) { v += w * rows; continue; }                          /* not a lock lying on its rows (a cord, a knot): as it is */
      let L = 0; for (let j = 0; j < rows; j++) { let x = 0, y = 0, z = 0; for (let c = 0; c < w; c++) { const p = (v + j * w + c) * W; x += u16[p]; y += u16[p + 1]; z += u16[p + 2]; } C[j * 3] = x / w; C[j * 3 + 1] = y / w; C[j * 3 + 2] = z / w; if (j) L += Math.hypot((C[j * 3] - C[j * 3 - 3]) * sx, (C[j * 3 + 1] - C[j * 3 - 2]) * sy, (C[j * 3 + 2] - C[j * 3 - 1]) * sz); A[j] = L; }
      const to = Math.max(Math.min(L, least), L * f), s = L > 1e-6 ? to / L : 1; if (s > .995) { v += w * rows; continue; } cut++;
      Q.set(u8.subarray(v * STRIDE, (v + rows * w) * STRIDE));
      for (let j = 0; j < rows; j++) { let d = 0; for (let c = 0; c < w; c++) { const p = (j * w + c) * W; d = Math.max(d, Math.hypot((Q16[p] - C[j * 3]) * sx, (Q16[p + 1] - C[j * 3 + 1]) * sy, (Q16[p + 2] - C[j * 3 + 2]) * sz)); } D[j] = d; }
      let k = 0; for (let j = 1; j < rows; j++) { const at = A[j] * s; while (k < rows - 2 && A[k + 1] < at) k++; const t = A[k + 1] > A[k] ? (at - A[k]) / (A[k + 1] - A[k]) : 0, wide = D[k] + (D[k + 1] - D[k]) * t, g = wide > 1e-7 ? Math.min(1.6, D[j] / wide) : 1; const cx = C[k * 3] + (C[k * 3 + 3] - C[k * 3]) * t, cy = C[k * 3 + 1] + (C[k * 3 + 4] - C[k * 3 + 1]) * t, cz = C[k * 3 + 2] + (C[k * 3 + 5] - C[k * 3 + 2]) * t;
        for (let c = 0; c < w; c++) { const a = (k * w + c) * W, b = a + w * W, o = (v + j * w + c) * W, a1 = a * 2, b1 = b * 2, o1 = o * 2, m = (x, i) => { const q = x + (Q16[a + i] + (Q16[b + i] - Q16[a + i]) * t - x) * g; return q < 0 ? 0 : q > 65535 ? 65535 : q; };
          u16[o] = m(cx, 0); u16[o + 1] = m(cy, 1); u16[o + 2] = m(cz, 2); u8[o1 + 6] = Q[a1 + 6] + (Q[b1 + 6] - Q[a1 + 6]) * t; for (const i of [8, 9, 10, 12, 13, 14]) i8[o1 + i] = Qi[a1 + i] + (Qi[b1 + i] - Qi[a1 + i]) * t; if (Q[a1 + 20] === Q[b1 + 20] && Q[a1 + 21] === Q[b1 + 21]) u8[o1 + 22] = Q[a1 + 22] + (Q[b1 + 22] - Q[a1 + 22]) * t; else { const n1 = t < .5 ? a1 : b1; u8[o1 + 20] = Q[n1 + 20]; u8[o1 + 21] = Q[n1 + 21]; u8[o1 + 22] = Q[n1 + 22]; } } }
      v += w * rows;
    }
    return cut;
  }
  /* a head of hair by name (and, where it has grown less than the file holds, how much of its length is there: f, 0 to 1). state: 0 on its way, 1 ready, -1 not there (the caller keeps what it drew before) */
  function set(name, f) {
    f = f > 0 && f < .985 ? Math.round(f * 50) / 50 : 1; const key = f < 1 ? name + '@' + f : name; let e = sets.get(key); if (e) return e; e = { name, key, f, state: 0, J: null, near: null, far: null, model: null }; sets.set(key, e); picture();
    e.wait = Promise.all([fetch(ROOT + name + '.json').then(r => { if (!r.ok) throw Error(r.status); return r.json(); }), fetch(ROOT + name + '.bin').then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); })]).then(([J, b]) => J.pic ? picture(J.pic.n).wait.then(x => { if (!x.t) throw Error(J.pic.n); e.pic = x; return [J, b]; }) : [J, b]).then(([J, b]) => {
      e.lo = J.box[0]; e.sz = J.box[1].map((v, i) => v - J.box[0][i]); const t0 = performance.now(), ab = gl.getParameter(gl.ARRAY_BUFFER_BINDING), eb = gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING); let at = 0;
      for (const k of ['near', 'far']) if (J[k]) {
        const [n, m] = J[k]; if (f < 1) e.cut = (e.cut || 0) + shorten(b, at, n, e, f, J.least || .05); const G = { n, ni: m, runs: J[k + 'Runs'] || [0, m], vb: gl.createBuffer(), ib: gl.createBuffer() }; gl.bindBuffer(gl.ARRAY_BUFFER, G.vb); gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(b, at, n * STRIDE), gl.STATIC_DRAW); at += n * STRIDE;
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, G.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint8Array(b, at, m * 2), gl.STATIC_DRAW); at += m * 2; e[k] = G;
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, ab); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, eb); e.J = J; const L = J.look || {}; e.ms = +(performance.now() - t0).toFixed(1);
      e.col = { root: L.root || [.0125, .0082, .0062], tip: L.tip || [.0245, .015, .01], grey: L.grey || 0, white: L.white || [.34, .33, .31], sheen: L.sheen || null, a: L.a || [.030, .034, .060], b: L.b || [.30, .22, .13], cord: L.cord || [.20, .15, .09] };
      e.state = 1; e.O = J.origin; e.shade = L.shade || null; return e;
    }).catch(x => { e.state = -1; api.err = name + ': ' + (x && x.message || x); return e; });
    return e;
  }
  /* give a head of hair back (PEOPLE16, when its person makes way for someone nearer) */
  function drop(name, f) { const e = sets.get(f > 0 && f < .985 ? name + '@' + Math.round(f * 50) / 50 : name); if (!e || e.state !== 1) return; for (const k of ['near', 'far']) if (e[k]) { gl.deleteBuffer(e[k].vb); gl.deleteBuffer(e[k].ib); } e.state = 0; e.near = e.far = e.model = null; sets.delete(e.key); }
  function modelOf(e, origins) { if (!e.model && e.J.guides && typeof HAIR16 !== 'undefined') { const g = e.J.guides; e.model = HAIR16.model({ G: g.G, N: g.N, rest: new Float32Array(g.rest), origins, coll: e.J.coll || [], hold: g.hold || 1, nb: g.nb && new Uint8Array(g.nb), floor: false, most: g.most, pace: g.pace, later: !!HAIR16.more && !/[?&]hairsteps=0/.test(location.search) }); } return e.model; }

  /* ---------- light on fibres ---------- */
  /* curl 1: the same light and movement for curly heads (CURL16, tools/hair/ringlets.py). Every curl is a lock on a narrow strip that winds through the air and turns
     to the eye at each of its points; between two rows of points its hairs are bent along the arc, so a ring is round. The small curls under them are painted whole:
     their picture slides along as one walks round, as the thread of a screw does. Which way each hair runs comes from the lower half of the picture.
     lean (in the hair's file, 0 without it): strips that all face the eye squarely cut one another off in a straight line where one dives under the next. With it each is turned a little about its own
     length, every one differently, so that one slips under the other along a slant, as locks do. On the outline of the crown a strip would stand on its edge: there it is drawn narrower and
     sinks to the rest. And one that points straight at the eye thins out instead of standing there as a blunt square */
  /* curl 2: a beard (BEARDLOOK16, 055zzz6zc): its hairs are too short to sway by a finger's breadth, a few of them are a warm brown, and it takes blood */
  function program(curl) {
    if (progs[curl]) return progs[curl]; const more = curl === 2 ? '#define BEARD16\n' : curl ? '#define CURL16\n' : '';
    return progs[curl] = mkProg(more + `precision highp float;
attribute vec3 aP;attribute vec2 aO,aU;attribute vec4 aT,aN,aG;
uniform mat4 uVP,uHd;uniform vec3 uCam,uLo,uSz,uHC,uHD[${MAXG}];uniform vec4 uAir;uniform vec4 uGd;uniform vec4 uFan,uSun,uTrunk;
varying vec3 vN,vT,vP,vH;varying vec2 vUV;varying vec4 vK;varying float vD,vA,vS;
#ifdef CURL16
uniform vec2 uCard;uniform float uLean;varying vec4 vB;varying vec2 vC;
#endif
#ifdef BEARD16
uniform float uSway;
#else
const float uSway=.0018;
#endif
void main(){/* between the guides' points the move is a smooth curve, not a chain of straight pieces: a strand never kinks */
 float al=aN.w*.5+.5,gk=al*(uGd.x-1.),k=min(floor(gk+.5),uGd.x-1.),f=gk-k+.5,gm=aG.z/255.,lo=max(k-1.,0.),hi=min(k+1.,uGd.x-1.),ga=aG.x*uGd.x+.5,gb=aG.y*uGd.x+.5;
 vec3 q=uLo+aP*uSz;vH=q-uHC;vec3 c0=mix(uHD[int(ga+lo)],uHD[int(gb+lo)],gm),c1=mix(uHD[int(ga+k)],uHD[int(gb+k)],gm),c2=mix(uHD[int(ga+hi)],uHD[int(gb+hi)],gm);
 if(k<.5)c0=2.*c1-c2;if(k>uGd.x-1.5)c2=2.*c1-c0;vec3 e0=c1-c0,e1=c2-c1,dg=mix(e0,e1,f);
 vec4 p=uHd*vec4(q,1.);p.xyz+=c1+.5*(f*f*e1-(1.-f)*(1.-f)*e0);float ph=aT.w*41.+q.y*9.;p.xyz+=uAir.xyz*al*al;p.x+=sin(uAir.w*1.9+ph)*uSway*al;p.z+=sin(uAir.w*1.5+ph*1.3)*uSway*al;
 /* in a strong wind the locks part: each goes its own way out of the mass, and waves run down it (uFan: how far apart, and how high the waves; 0 unless the one who moves the hair asks, 055zzzzzzzn) */
 if(uFan.w>0.){float id=aT.w,e=al*sqrt(al),r2=fract(id*7.31+.5)*2.-1.,q2=id*6.;p.xyz+=uFan.xyz*(vec3(r2,id,r2)*e);p.y+=uFan.w*e*(.62*sin(6.2*al-2.7*uAir.w+q2)+.38*sin(11.*al-4.6*uAir.w+q2*1.7));p.xz+=uFan.w*.5*e*sin(5.*al-2.2*uAir.w+q2*1.3);}
 vec3 t=normalize((uHd*vec4(aT.xyz,0.)).xyz);t=normalize(t*uGd.y+dg*step(.004,al));vec3 n=normalize((uHd*vec4(aN.xyz,0.)).xyz);n=normalize(n-t*dot(n,t));
 vD=length(p.xyz-uCam);vA=-1.;float w=aO.y*uGd.w,co0=-1.;
 if(w>0.&&aG.w<212.){vec3 s=normalize(cross(t,uCam-p.xyz)),v=normalize(uCam-p.xyz);float least=vD*uGd.z*.55,h=max(w,least),wi=uFan.w>0.?step(.5,aG.w):0.,sd=mix(aU.x*2.-1.,aG.w*2.-3.,wi);vA=min(1.,w/h);p.xyz+=s*(sd*h);/* a wisp in the wind (WINDHAIR16): vA is 2 and how far across it, and it is round */if(wi>.5){co0=vA;vA=2.5+sd*.5;n=normalize(n+s*(sd*.55));}}
 vUV=vec2(aU.x,aU.y*4.);vK=vec4(aO.x,aT.w*.5+.5,al,co0<0.?aG.w/85.:-co0);
#ifdef CURL16
 float cd=floor(vUV.y*2.+.0005),mi=cd>1.5?-1.:1.;vUV.y-=cd*.5;vB=vec4(cross(t,n)*mi,0.);vC=vec2(mod(cd,2.),0.);vK.w=mi;if(aG.w>100.&&aG.w<200.)vK.w=3.;/* a cord that ties curls */
 if(aG.w>212.){float kb=floor(aG.w+.5),sd=mod(kb,2.)*2.-1.,lv=floor((kb-213.5)*.5),hw=aO.y*uCard.y;vec3 v=normalize(uCam-p.xyz),s=cross(t,v);float l=length(s);s/=max(l,.001);if(uLean>0.){vec3 hu=normalize((uHd*vec4(vH,0.)).xyz);float up=abs(dot(s,hu))*uLean*smoothstep(.015,.065,vH.y);hw*=1.-.40*up;p.xyz-=hu*(up*hw*.90);}p.xyz+=s*(sd*mi*hw)+v*((sd*mi*aT.w+.5*abs(aT.w))*hw*uLean);vB=vec4(s*mi,sd);vA=-2.;
  if(lv>13.5){vec3 f=cross(s,t);vUV.y-=mi*clamp(atan(dot(f,cross(t,n)),dot(f,n)),-1.3,1.3)*.15915*uCard.x*(8.+(lv-14.)*1.5);vA=-1.-smoothstep(.06,.34,l);}
  else{if(uLean>0.)vA=-1.002-.998*smoothstep(.05,.36,l);vC.y=lv*.00006*dot(n,vB.xyz)/max(hw,.0001);n=normalize(n*.45+normalize((uHd*vec4(vH,0.)).xyz));}}
#endif
 /* a low sun behind the wearer: head, neck and back, and the hair that lies on them, stand in its way, and only the outline and what flies free catches it.
    uSun: where the sun is, 1 = look; uTrunk: how far the body's middle line moves across per metre down (x, z), and size */
 vS=1.;if(uSun.w>0.){vec3 o=p.xyz-(uHd*vec4(uHC,1.)).xyz;float dn=max(0.,-o.y)/uTrunk.z,R=mix(mix(.118,.098,smoothstep(.03,.13,dn)),.185,smoothstep(.13,.26,dn))*mix(1.,.80,smoothstep(.34,.52,dn))*uTrunk.z;vec2 q2=o.xz-uTrunk.xy*max(0.,-o.y),h=normalize(uSun.xz);float s2=abs(q2.x*h.y-q2.y*h.x),up=max(0.,o.y);s2=sqrt(s2*s2+up*up);
  vS=mix(1.,smoothstep(R*.80,R*1.10,s2),uSun.w*smoothstep(.03,-.04,dot(q2,h)));}
 vT=t;vN=n;vP=p.xyz;gl_Position=uVP*p;}`,
more + `${LEADSKIN16.ext}precision highp float;
uniform sampler2D uH;uniform vec3 uCam,uRoot,uTip,uWhite,uCA,uCB,uCord;uniform vec4 uHatP;uniform float uPass,uCut,uGrey,uWetH,uAl,uDirt,uMip,uEye,uDry;
varying vec3 vN,vT,vP,vH;varying vec2 vUV;varying vec4 vK;varying float vD,vA,vS;
#ifdef CURL16
varying vec4 vB;varying vec2 vC;uniform vec2 uBend;uniform vec3 uSh;const vec4 DK=vec4(.30,.90,.12,1.04);const float KA=.85;
#else
const vec4 DK=vec4(.45,.75,.45,.65);const float AM=.10,KA=.75;
#endif
#ifdef BEARD16
uniform float uGore;float bH(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float bNo(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(bH(i),bH(i+vec2(1.,0.)),f.x),mix(bH(i+vec2(0.,1.)),bH(i+vec2(1.,1.)),f.x),f.y)*2.-1.;}
const float SQ=.48;/* so near black that the light handed on from hair to hair would turn it grey in the sun */const float WQ=3.2;/* wet, it goes darker, and a few hairs in it shine */
#else
const float SQ=1.,WQ=0.;
#endif
${FOGF}${LEADSKIN16.glsl}
#ifndef CURL16
#ifdef BEARD16
uniform vec3 uSh;
#else
const vec3 uSh=vec3(1.);
#endif
#endif
float hg(float b,float t){return exp(-.5*t*t/(b*b))/(2.5066*b);}
float hf(float c){c=1.-c;float d=c*c;return .0465+.9535*d*d*c;}
vec3 fibre(vec3 al,vec3 T,vec3 V,vec3 L,float r,float back,float nd){
 float sl=clamp(dot(T,L),-1.,1.),sv=clamp(dot(T,V),-1.,1.),vl=dot(V,L),cv=sqrt(max(0.,1.-sv*sv)),cd=max(.12,cos(.5*abs(asin(sv)-asin(sl))));
 vec3 lp=L-sl*T,vp=V-sv*T;float cp=dot(lp,vp)*inversesqrt(dot(lp,lp)*dot(vp,vp)+1e-4),ch=sqrt(clamp(.5+.5*cp,0.,1.)),r2=r*r;
 float sa=-.0699,ca=.9976,sh=2.*sa*(ca*ch*cv+sa*sv);vec3 s=vec3(hg(max(.04,r2*1.414*ch),sl+sv-sh)*.25*ch*hf(sqrt(clamp(.5+.5*vl,0.,1.)))*mix(1.,back,clamp(-vl,0.,1.)))*nd*uSh;
 float np=1.19/cd+.36*cd,a=1./np,h=ch*(1.+a*(.6-.8*cp)),f=hf(cd*sqrt(clamp(1.-h*h,0.,1.)));
 s+=pow(al,vec3(.5*sqrt(max(0.,1.-h*h*a*a))/cd))*(hg(r2*.5,sl+sv-.035)*exp(-3.65*cp-3.98)*(1.-f)*(1.-f)*back);
 f=hf(cd*.5);s+=pow(al,vec3(.8/cd))*(hg(r2*2.,sl+sv-.14)*exp(17.*cp-16.78)*(1.-f)*(1.-f)*f)*nd;return s*3.1416;}
void main(){
if(uHatP.x>-9.&&vH.y>uHatP.x+uHatP.y*vH.z+uHatP.z*vH.x)discard;
#ifdef CURL16
float bx=vC.y*4.*vC.x*(1.-vC.x),xc=vB.w-bx;if(vA<-1.001&&abs(xc)>1.)discard;/* the hair between two rows of points follows the arc */
vec2 uv=vec2(vUV.x-bx*(vUV.x<uBend.y?uBend.x:.03),clamp(vUV.y,.003,.497));vec3 h=texture2D(uH,uv,.5).rgb,di=texture2D(uH,uv+vec2(0.,.5),.5).rgb*2.-1.;float co=vA<0.?min(1.,h.b*(1.+.22*uMip))*(vA<-1.001?-1.-vA:1.):vA;if(vA>=0.)h=vec3(.92,vK.y,1.);if(vK.w>2.5){co=1.;h=vec3(.62+.30*h.r,vK.y,1.);}
#elif defined(BEARD16)
vec3 h=vA<0.?texture2D(uH,vUV,-.6).rgb:vec3(.92,vK.y,1.);float co=vA<0.?min(1.,h.b*(1.+.12*uMip)):vA;
#else
vec3 h=vA<0.?texture2D(uH,vUV).rgb:vec3(.92,vK.y,1.);/* a lock keeps its body from afar; short separate hairs stay separate */float co=vA<0.?min(1.,h.b*(1.+(uCut>.6&&vUV.x>.75&&vUV.x<.875?0.:.22)*uMip)):vA;
#endif
#ifdef BEARD16
/* far away its hairs are finer than a pixel and cover an eighth of a tuft: a tuft is then there or not, each by a measure of its own, so that it stays close where it is close and thin where it is thin */
if(uCut<.3){if(co<uCut*(.30+1.25*vK.y))discard;}else
#endif
/* in a wind the wide locks end softly and early; the single hairs over them go on (WINDHAIR16) */
if(uDry>0.){if(vA<0.)co*=1.-uDry*smoothstep(.34,.72,vK.z+.12*(vK.y-.5));else if(vA>1.5){h=texture2D(uH,vUV).rgb;float e=1.-abs(vA*2.-5.);co=min(1.,smoothstep(0.,.55,e)*(.45+.75*h.b))*-vK.w;}}
if(uPass<.5){if(co<uCut)discard;}else if(co>=uCut||co<.03)discard;
vec3 V=normalize(uCam-vP),T=normalize(vT),n=normalize(vN);
#ifdef CURL16
if(vA<0.){vec3 Bx=normalize(vB.xyz),Fr=cross(Bx,T)*vK.w;if(vA<-1.001)n=normalize(n*.7+(Bx*xc+Fr*sqrt(max(0.,1.-xc*xc)))*.3);T=normalize(Bx*di.x+T*di.y+Fr*di.z+T*.0001);}
#else
if(dot(n,V)<0.)n=-n;
#endif
lsLight(0.);if(uEye>.5)lsEye();lsS*=vS;float id=h.g;
#ifdef CURL16
if(vA>=0.)id*=mix(1.,.5,smoothstep(.5,.9,uGrey));/* on a white head the hairs that stand alone are white */
#endif
float oc=vK.x,see=smoothstep(.02,.50,oc+.22*dot(n,lsD));vec3 am=lsHem(n.y)+lsP;am=lsSide(am*am,n);vec3 su=(2.*lsHem(n.y)+lsC)*lsC*(lsS*see),o;

#ifdef CURL16
if(vK.w>2.5){if(dot(n,V)<0.)n=-n;o=lsCloth(uCord*(.35+.85*h.r),n,V,.60,min(1.,oc*1.3),uWetH);gl_FragColor=vec4(post(lsOut(o),vD),(uPass>.5?co/uCut:1.)*uAl);return;}
#endif
#if !defined(CURL16)&&!defined(BEARD16)
if(vK.w>.5){vec3 b=vK.w>1.5?uCord:mix(uCA,uCB,smoothstep(.4,.8,id));o=lsCloth(b*(.35+.85*h.r),n,V,.72,min(1.,oc*1.3),uWetH);gl_FragColor=vec4(post(lsOut(o),vD),(uPass>.5?co/uCut:1.)*uAl);return;}
#endif
// its own colour: root to tip, strand by strand, and grey as single strands (more at the temples and the parting, where it starts)
float far=clamp(uMip*.22,0.,.5),tone=mix(h.r,.8,far*.8);vec3 c=mix(uRoot,uTip,smoothstep(.0,1.,vK.z)*.8+.2*id)*(DK.x+DK.y*tone)*(.80+.40*vK.y);
float gw=.05+far,gs=uGrey*(1.+.55*smoothstep(.045,.070,abs(vH.x))*smoothstep(.10,.02,abs(vH.y-.01)));
#ifdef CURL16
gs=gs*mix(.93,1.15,smoothstep(.05,.50,oc))+(vK.y-.5)*.16*uGrey;/* the darkest hair is left deepest in, and in some locks more than in others */
#endif
float gr=smoothstep(id-gw,id+gw,mix(-gw,1.+gw,min(gs,1.)))*step(.001,uGrey);c=mix(c,uWhite*(DK.z+DK.w*tone),gr);
float gore=0.;
#ifdef BEARD16
if(vK.w>1.5)c=uCord*(.55+.55*tone)*(.75+.5*vK.y);
/* blood: it comes from the nose and the mouth, runs down along the hairs in thin threads, soaks the chin, and dries nearly black */
if(uGore>.01){float th=bNo(vec2(vH.x*520.+vK.y*3.,vH.y*46.)),sp=bNo(vec2(vH.x*95.+7.,vH.y*70.+vH.z*40.)),nr=exp(-vH.x*vH.x*1400.)*smoothstep(.034,.012,vH.y)+.35*exp(-vH.x*vH.x*420.);gore=smoothstep(1.02-uGore*.62,1.34-uGore*.62,.34+.26*th+.24*sp+.62*nr);c=mix(c,mix(vec3(.0085,.0008,.0007),vec3(.0230,.0012,.0009),clamp(.5+.6*th,0.,1.)),gore*.88);}
#endif
#ifdef CURL16
c*=mix(1.,.86+.24*vK.y,gr);see=mix(see,.30+.70*see,gr);su=(2.*lsHem(n.y)+lsC)*lsC*(lsS*see);/* light goes on from white hair to white hair: what lies under it is grey, never black */
#endif
c=mix(c,c*vec3(1.2,.95,.72)+vec3(.010,.007,.004),uDirt*.5)*(1.-.42*uWetH);
#ifdef CURL16
float hole=mix(mix(.35,.42,gr),1.,smoothstep(.20,.80,h.r)),ao=mix(mix(.20,.24,gr),1.,smoothstep(0.,.60,oc))*hole;
#else
float hole=mix(.35,1.,smoothstep(.25,.85,h.r)),ao=mix(AM,1.,smoothstep(0.,.75,oc))*hole;
#endif
float j=((id-.5)*.16+(vK.y-.5)*.10)*(1.-.65*uWetH*uEye);vec3 T2=normalize(T+n*j);

#ifdef CURL16
float r=mix(.42,.23,uWetH);
#else
float r=mix(mix(.36,.23,uWetH),.58,uDry);hole=mix(hole,.5+.5*hole,uDry);ao=mix(ao,max(ao,.42+.4*oc),uDry*.6);
#endif
vec3 s=fibre(c,T2,V,lsD,r,see*.6,smoothstep(-.25,.35,dot(n,lsD)));
s*=1.-.45*uDry;if(uEye*uWetH>.01)s=mix(s,s/(1.+12.*s),uWetH);   // wet hair hangs together in locks and shines along them in a band: without this single hairs stood there as white specks
// light passed from hair to hair: soft, and in the hair's own colour
float kj=1.-abs(dot(T,lsD)),wr=clamp((dot(normalize(V-T*dot(V,T)),lsD)+1.)*.25,0.,1.);vec3 sc=sqrt(c)*(mix(.085,.13,gr)*SQ*mix(wr,kj,.33));
#ifdef CURL16
float tl=dot(T,lsD);sc+=c*(mix(.75,.56,gr)*clamp(dot(n,lsD)*.72+.36,0.,1.)*(.62+.42*sqrt(max(0.,1.-tl*tl))));o=su*(s*hole*mix(.27,.55,gr)*(1.+(2.-1.4*uEye)*uWetH)+sc)*mix(.55,1.,ao);
#else
sc+=c*.7*clamp(dot(n,lsD)+.3,0.,1.);o=su*(s*hole*mix(.27,.42,max(gr,uWetH))*(1.+WQ*max(uWetH,gore*.7)*(smoothstep(.62,.95,id)*1.6-.22))+sc)*mix(.55,1.,ao);
#endif
// a fire or a lamp: the same two things, more simply
if(lsU>0.){vec3 lq=(2.*lsHem(n.y)+lsE)*lsE*(lsU*clamp(dot(n,lsQ)*.65+.35,0.,1.));float lt=dot(T2,normalize(lsQ+V)),lw=sqrt(max(0.,1.-lt*lt));o+=lq*(c*.55+sqrt(c)*.030+(vec3(.012,.010,.008)+sqrt(c)*.14)*pow(lw,34.)*hole)*ao*smoothstep(.0,.35,oc+.2*dot(n,lsQ));}
// the sky and the ground: soft, and as a sheen along the crests
float sv=dot(T2,V),cv=sqrt(max(0.,1.-sv*sv));vec3 R=normalize(-T2*sv+n*cv*.75+vec3(0.,.12,0.)),e=mix(lsG,lsF,smoothstep(-.30,.55,R.y));
// Dusk and night, under the sky: what is left of its light lies on the crown and the crests. Without it black hair was exactly as dark as a wood at night, and a head seen from behind was gone (Jessie, 28 Dec 2026)
float dim=3.2*(1.-smoothstep(.03,.30,dot(lsF*lsF,vec3(.3,.59,.11))));
o+=am*(sqrt(c)*mix(.050,.075,gr)*SQ+c*KA)*ao+(e*e*vec3(1.05,.97,.90)+lsP*lsP*.5)*((mix(vec3(.0072,.0060,.0050),vec3(.0125,.0115,.0105),max(gr,uWetH))*uSh*(1.+(4.-3.*uEye)*uWetH)*(1.+dim)+c*.34)*pow(max(R.y*.5+.5,0.),2.)*ao*ao*(1.+gr*.5));
// (the game's last colour step cools greys: dark hair would come out blue)
vec3 wa=vec3(1.10,.955,.90);
#ifdef BEARD16
wa=mix(vec3(1.24,.94,.75),vec3(1.06,.97,.93),smoothstep(.02,.30,dot(o,vec3(.3,.59,.11))));
#endif
#ifdef CURL16
float lu=dot(o,vec3(.3,.59,.11));wa=mix(mix(vec3(1.22,.94,.76),vec3(1.28,.96,.72),gr),vec3(1.01,.995,1.03),smoothstep(.015,.24,lu))*(1.+.6*gr*(1.-smoothstep(.015,.09,lu)));/* that step cools dark greys far more than light ones: so white stays white, and the grey under it grey; and by the moon or a lamp white hair is what one sees first */
#endif
if(uEye>.5){float le=dot(o,vec3(.3,.59,.11)),dk=1.-smoothstep(.0,.055,le);wa=mix(wa,mix(vec3(1.06,.97,.90),vec3(1.50,.95,.52),dk),.9);}   // that step also adds blue to everything dark: by a fire and at dusk his brown hair stood there navy over a brown beard
gl_FragColor=vec4(post(lsOut(o*wa),vD),(uPass>.5?co/uCut:1.)*uAl);}`);
    return progs[curl];
  }
  const ONE = [1, 1, 1], ONE0 = [0, 0, 0], none = new Float32Array(MAXG * 3), hd = new Float32Array(16), air = [0, 0, 0];

  /* How far the wind can push hair that nothing simulates: with how long it is. A crop of a finger's breadth was pushed the same half centimetre as a plait, and on the lee side of the head
     that is under the skin: a smooth bald patch that wandered with the wind (seen 28 Dec 2026). The longest guide of a style says how long it is; from 12 cm on nothing changes */
  function reach(e) { if (e.reach16 !== undefined) return e.reach16; const g = e.J && e.J.guides; if (!g || !g.rest || !g.N) return e.reach16 = 1; let m = 0; for (let i = 0, R = g.rest, n = g.N * 3; i + n <= R.length; i += n) { let l = 0; for (let k = i + 3; k < i + n; k += 3) l += Math.hypot(R[k] - R[k - 3], R[k + 1] - R[k - 2], R[k + 2] - R[k - 1]); if (l > m) m = l; } return e.reach16 = Math.min(1, m / .12); }

  /* the wind's own version (WINDHAIR16, 055zzzzzzzl): its points, and its wisps and single hairs, first what is solid of them, then their soft edges */
  function wide(a, o) { const Z = 28; gl.vertexAttribPointer(a.aP, 3, gl.UNSIGNED_SHORT, true, Z, o); gl.vertexAttribPointer(a.aO, 2, gl.UNSIGNED_BYTE, true, Z, o + 6); gl.vertexAttribPointer(a.aT, 4, gl.BYTE, true, Z, o + 8); gl.vertexAttribPointer(a.aN, 4, gl.SHORT, true, Z, o + 12); gl.vertexAttribPointer(a.aU, 2, gl.UNSIGNED_SHORT, true, Z, o + 20); gl.vertexAttribPointer(a.aG, 4, gl.UNSIGNED_BYTE, false, Z, o + 24); }
  function hairs(w, u, a, N, pix) {
    gl.uniform3fv(u.uLo, w.lo); gl.uniform3fv(u.uSz, w.sz); gl.uniform4f(u.uGd, N, .06, pix, w.wire);
    for (const q of w.sets) { gl.bindBuffer(gl.ARRAY_BUFFER, q.vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, q.ib); for (let k = 0; k < q.n; k += q.most) { wide(a, k * q.per * 28); gl.drawElements(gl.TRIANGLES, Math.min(q.most, q.n - k) * q.seg * 6, gl.UNSIGNED_SHORT, 0); api.draws++; } }
  }

  const LATE = { e: null, R: null, O: null, y: 0, L: null, o: null, B: new Float32Array(896) };
  if (typeof drawBPOverlay === 'function') { const was = drawBPOverlay; drawBPOverlay = function () { const l = LATE, e = l.e; if (e) { l.e = null; try { const b = gl.isEnabled(gl.BLEND); draw(e, l.R, l.B, l.O, l.y, l.L, l.o, true); if (b) gl.enable(gl.BLEND); } catch (x) { api.err = 'late ' + (x && x.message); } } return was.apply(this, arguments); }; }

  /* one head of hair. e: set(name), ready. R: this person's own state, { st, wet }. B: the posed bones; O: this body's joint places (bind).
     o: { sim, wet, dirt, face (the speaking face, for a beard), hat: [height, forward lean, side lean] about the head's middle, t, col } */
  function draw(e, R, B, O, y, L, o, late) {
    if (!e || e.state !== 1) return false; const tx = e.pic || tex; if (!tx || !tx.t) return false;
    const dist = Math.hypot(B[44] - camEx, B[45] - camEy, B[46] - camEz), low = typeof S !== 'undefined' && (S.quality ?? 1) === 0, lens = !!e.beard && dist * 2 / (Math.hypot((L.vp || mVP)[1], (L.vp || mVP)[5], (L.vp || mVP)[9]) * Math.max(200, gl.drawingBufferHeight)) < (low ? .0008 : .0016),   /* a long lens (or the eagle's eye): what counts for a beard is how fine the picture is there, not how far he is */
      Z = typeof HH !== 'undefined' && HH.bySize16, px = Z && Z.on ? Z.point(L.vp || mVP, dist) : 0,   /* on a phone: how much of them one picture point covers (055zzzzzzz8) */
      near = !e.far || lens || (px ? px < Z.hair && !(low && dist > 3.5) : dist < (low ? 3.5 : 9)), G = near ? e.near : e.far, now = o.t ?? performance.now() / 1000; let disp = none;
    if (typeof wind117 === 'function') wind117(B[44], B[45], B[46], air); else air[0] = air[1] = air[2] = 0;
    const still = typeof S !== 'undefined' && S.cloth117 === false, M = e.beard ? null : modelOf(e, O), sim = o.sim && M && !(M.todo && !HAIR16.more(M)) && !still && !(typeof S !== 'undefined' && (S.hair117 === false || S.hair16 === false));
    if (M) { if (!R.st || R.st.M !== M) { R.st = HAIR16.state(M); R.st.M = M; } if (late) { if (R.st.live) disp = R.st.disp; } else if (sim) { R.st.wet = o.wet || 0; HAIR16.step(M, R.st, B, now, air[0], air[1], air[2], y); if (R.st.live) disp = R.st.disp; api.sims++; } else if (R.st.live) HAIR16.reset(R.st); }
    const beard = e.beard, curl = beard ? 2 : e.pic ? 1 : 0, pr = program(curl), u = pr.u, a = pr.a, cull = gl.isEnabled(gl.CULL_FACE), blend = gl.isEnabled(gl.BLEND), H = e.O, N = M ? M.N : beard ? 1 : 6; LEADSKIN16._pr = pr; gl.useProgram(pr.p); LEADSKIN16.lamp(u, L);
    hd.set(B.subarray(32, 48)); for (let c = 0; c < 3; c++) hd[12 + c] -= hd[c] * H[0] + hd[4 + c] * H[1] + hd[8 + c] * H[2];
    gl.uniformMatrix4fv(u.uVP, false, L.vp || mVP); gl.uniformMatrix4fv(u.uHd, false, hd); gl.uniform3f(u.uCam, camEx, camEy, camEz); gl.uniform3fv(u.uLo, e.lo); gl.uniform3fv(u.uSz, e.sz); gl.uniform3f(u.uHC, H[0], H[1] + .098, H[2]);
    const jw = e.J.guides && e.J.guides.jaw, jk = jw && o.face ? cl(o.face.jaw, 0, 1) * .62 : 0, k = disp === none && !still ? .005 * reach(e) : 0;
    if (beard) { BEARDLOOK16.move(beard, still ? null : o.face, hd, none); gl.uniform3fv(u['uHD[0]'], none); none.fill(0); BEARDLOOK16.sway(e, B, hd, O, now, still ? ONE0 : air); gl.uniform1f(u.uSway, still ? 0 : beard.tremble); gl.uniform1f(u.uGore, o.blood || 0); }   /* a beard goes with every part of the face it grows on */
    else if (disp.length === none.length && jk < .003) gl.uniform3fv(u['uHD[0]'], disp);
    else {
      if (disp !== none) none.set(disp);
      if (jk >= .003) for (let c = 0; c < 3; c++) { const v = (hd[c] * jw[1] + hd[4 + c] * jw[2] + hd[8 + c] * jw[3]) * jk; for (let i = 0; i < N; i++) none[(jw[0] * N + i) * 3 + c] += v; }   /* a beard goes with the jaw it grows on */
      gl.uniform3fv(u['uHD[0]'], none); none.fill(0);
    }
    const V = L.vp || mVP, pix = 2 / (Math.hypot(V[1], V[5], V[9]) * Math.max(200, gl.drawingBufferHeight));   /* a pixel's size one metre away */
    if (beard) gl.uniform4f(u.uAir, beard.sway[0], beard.sway[1], beard.sway[2], still ? 0 : now % 1000); else gl.uniform4f(u.uAir, cl(air[0], -6, 6) * k, 0, cl(air[2], -6, 6) * k, still ? 0 : now % 1000); gl.uniform4f(u.uGd, N, .06, pix, e.J.wire); { const f = R.st && R.st.fan; if (f && disp !== none) gl.uniform4f(u.uFan, f[0], f[1], f[2], f[3]); else gl.uniform4f(u.uFan, 0, 0, 0, 0); const q = R.st && R.st.sun; if (q) { gl.uniform4f(u.uSun, q[0], q[1], q[2], q[3]); gl.uniform4f(u.uTrunk, q[4], q[5], q[6], 0); } else { gl.uniform4f(u.uSun, 0, 0, 0, 0); gl.uniform4f(u.uTrunk, 0, 0, 1, 0); } } gl.uniform1f(u.uMip, cl(Math.log2(Math.max(1, dist * pix * (tx.w || 1024) * (beard ? beard.dense : curl ? e.J.pic.dense : 5.2))), 0, 6));
    const C = o.col || e.col; gl.uniform3fv(u.uRoot, C.root); gl.uniform3fv(u.uTip, C.tip); gl.uniform3fv(u.uWhite, C.white); gl.uniform1f(u.uGrey, C.grey); if (curl === 1) { const b = e.J.pic.bend; gl.uniform2f(u.uCard, e.J.pic.turn, e.J.pic.half); gl.uniform1f(u.uLean, e.J.pic.lean || 0); gl.uniform2f(u.uBend, b ? b[0] : .03, b ? b[1] : 0); gl.uniform3fv(u.uSh, C.sheen || ONE); if (C.cord) gl.uniform3fv(u.uCord, C.cord); } else { if (beard) gl.uniform3fv(u.uSh, C.sheen || ONE); gl.uniform3fv(u.uCA, C.a); gl.uniform3fv(u.uCB, C.b); gl.uniform3fv(u.uCord, C.cord); }
    gl.uniform1f(u.uWetH, o.wet || 0); gl.uniform1f(u.uEye, o.eye || 0); gl.uniform1f(u.uDirt, o.dirt || 0); gl.uniform1f(u.uAl, L.a ?? 1); if (o.hat) gl.uniform4f(u.uHatP, o.hat[0], o.hat[1], o.hat[2], 0); else gl.uniform4f(u.uHatP, -99, 0, 0, 0);
    const unit = gl.getParameter(gl.ACTIVE_TEXTURE); gl.activeTexture(gl.TEXTURE0); const prev = gl.getParameter(gl.TEXTURE_BINDING_2D), eb = gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING); gl.bindTexture(gl.TEXTURE_2D, tx.t); gl.uniform1i(u.uH, 0);
    enableAttrs(a.aP, a.aO, a.aT, a.aN, a.aU, a.aG); const WD = near && !beard && !curl && R.st && R.st.wind && disp !== none && (!L.vp || L.vp === mVP) && e.wind16 || null; if (u.uDry) gl.uniform1f(u.uDry, WD ? 1 : 0); gl.bindBuffer(gl.ARRAY_BUFFER, WD ? WD.vb : G.vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, G.ib);
    if (WD) wide(a, 0); else {
    gl.vertexAttribPointer(a.aP, 3, gl.UNSIGNED_SHORT, true, STRIDE, 0); gl.vertexAttribPointer(a.aO, 2, gl.UNSIGNED_BYTE, true, STRIDE, 6); gl.vertexAttribPointer(a.aT, 4, gl.BYTE, true, STRIDE, 8); gl.vertexAttribPointer(a.aN, 4, gl.BYTE, true, STRIDE, 12); gl.vertexAttribPointer(a.aU, 2, gl.UNSIGNED_SHORT, true, STRIDE, 16); gl.vertexAttribPointer(a.aG, 4, gl.UNSIGNED_BYTE, false, STRIDE, 20); }
    gl.disable(gl.CULL_FACE); const soft = lens || WD || (px ? near && px < Z.soft && !(low && dist > 2.5) : dist < (low ? 2.5 : 7)), cut = soft ? .62 : beard ? .15 : cl(.5 - (dist - 7) * .012, .3, .5); gl.uniform1f(u.uCut, cut); gl.uniform1f(u.uPass, 0); const q = G.runs; if (!late) for (let i = q.length - 2; i >= 0; i--) gl.drawElements(gl.TRIANGLES, q[i + 1] - q[i], gl.UNSIGNED_SHORT, q[i] * 2);   /* from the outside in: hidden hair costs nothing */
    api.draws++;
    if (WD && !late && !LATE.e) { LATE.e = e; LATE.R = R; LATE.O = O; LATE.y = y; LATE.L = L; LATE.o = o; LATE.B.set(B.subarray(0, LATE.B.length)); }   /* the sea is painted after everybody: what is soft waits for it */
    else if (soft) { const mask = gl.getParameter(gl.DEPTH_WRITEMASK); if (WD) { gl.disable(gl.BLEND); gl.depthMask(true); gl.uniform1f(u.uCut, .6); hairs(WD, u, a, N, pix); gl.uniform1f(u.uCut, cut); gl.uniform3fv(u.uLo, e.lo); gl.uniform3fv(u.uSz, e.sz); gl.uniform4f(u.uGd, N, .06, pix, e.J.wire); gl.bindBuffer(gl.ARRAY_BUFFER, WD.vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, G.ib); wide(a, 0); }
      gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.depthFunc(gl.LESS); gl.uniform1f(u.uPass, 1); const from = px && !lens && px > Z.whole ? q[Math.max(0, q.length - 1 - Z.outer)] : 0; gl.drawElements(gl.TRIANGLES, G.ni - from, gl.UNSIGNED_SHORT, from * 2); api.draws++; if (WD) { gl.uniform1f(u.uCut, .6); hairs(WD, u, a, N, pix); } gl.depthFunc(gl.LEQUAL); gl.depthMask(mask); if (!blend) gl.disable(gl.BLEND); }
    gl.bindTexture(gl.TEXTURE_2D, prev); gl.activeTexture(unit); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, eb); if (cull) gl.enable(gl.CULL_FACE);
    api.last = e.info || (e.info = { name: e.name, verts: e.near.n, tris: e.near.ni / 3, far: e.far ? e.far.n : 0 }); return true;
  }
  Object.assign(api, { set, drop, draw, picture, sets, on, modelOf, pictured: () => !!(tex && tex.t), takes: () => false }); if (typeof window !== 'undefined') window.STRAND16 = api; return api;
})();
