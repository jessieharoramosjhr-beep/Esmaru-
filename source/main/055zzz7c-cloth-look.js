/* =====================================================================================================================
   055zzz7c CLOTH16: what everyone wears, as real material, and everything that hangs (skirts, over-skirts, capes, shawls,
   the ends of a sash, pouches).
   Why: Jessie, 24 Dec 2026: "Make sure when Ralena or anybody else has new models then you make their clothing look like it's
   actually on their body like how it would look in real life", "Photoreal clothing"; and "I do like how the clothing looks now,
   so you don't have to completely change it." So who wears what, its patterns, colours and lengths stay as ISW117.looks (032)
   and docs/CLOTHING.md have them. The old drawing goes: 24 stiff columns in ink and hatching, standing off the waist.
   What:
     1. The material, for this module and GARB16 (055zzz7d, what is fitted to the body): api.glsl has clothMat: hide with its
        hair on, suede, fleece, loose rush, plait, twined rush, bare leather, with seams sewn in thick cord, cut edges, patterns
        painted in soot and wear. Its tiles are one picture (tools/cloth/tiles.py, game/characters/cloth).
     2. The body it hangs on: people with a model of their own (PEOPLE16) get their skirt fitted to that body, not to the old one.
     3. How a garment is cut: on the skin under the sash, over the hips, then few deep folds that start at the sash and run to a
        torn hem. Hide is sewn of several skins. A rush skirt is hundreds of stems on a plaited band.
     4. Drawing: the cloth of 032 is still what moves (its particles, its wind, its bodies). A smooth sheet goes through them on the
        graphics chip, with a thickness and a rolled lip at every edge, and stems, thongs and locks of fleece hang from it.
   Research (docs/CLOTHING.md, docs/research/CLOTH-MATERIALS.md): [J] Jessie's close-up and fifteen-people sheets
   (docs/concepts/keilan): hair-on hide sewn with thick plant cord, torn edges paler than the hide, loose rush on a plaited band.
   [S] worked goat hide is the limpest clothing leather and falls in few round folds; a seam hangs straighter. [G] every number.
   Frame rules: nothing is made per frame; the sheets and stems are the same few buffers for everyone; the particles go up as
   uniforms (4 KB a piece). Past 9 m a coarser sheet and few stems, past 20 m neither stems nor folds. S.cloth16=false, or a
   device with too few uniforms, draws the old cloth.
   ===================================================================================================================== */
const CLOTH16 = (() => {
  const LS = typeof LEADSKIN16 !== 'undefined' ? LEADSKIN16 : null, api = { on: true, err: null, draws: 0, verts: 0, ms: 0, last: null };
  const lod_ = !!gl.getExtension('EXT_shader_texture_lod'), der = !!(LS && LS.der), ROOT = 'characters/cloth/';
  /* ---------- 1. the material ---------- */
  let tex = null, grey = null, held = null;
  const small = () => { try { return iosGpu131 || (navigator.deviceMemory || 8) <= 4 || matchMedia('(pointer:coarse)').matches; } catch (_) { return true; } };
  function texture(src, mip) {
    const unit = gl.getParameter(gl.ACTIVE_TEXTURE); gl.activeTexture(gl.TEXTURE0); const old = gl.getParameter(gl.TEXTURE_BINDING_2D), t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    if (mip) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D); const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4); }
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, src);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, mip ? gl.LINEAR : gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindTexture(gl.TEXTURE_2D, old); gl.activeTexture(unit); return t;
  }
  function load() { if (tex) return; tex = { t: null }; const im = new Image(); im.onload = () => { tex.t = texture(im, true); }; im.onerror = () => { api.err = 'cloth picture'; }; im.src = ROOT + (small() ? 'cloth-s.jpg' : 'cloth.jpg'); }
  api.load = load; api.ready = () => { load(); return !!tex.t; };
  /* the tiles on texture place 0; unbind puts back what was there. Until the picture has come everything is drawn smooth, never missing */
  api.bind = pr => {
    load(); if (!tex.t && !grey) grey = texture(new Uint8Array([128, 128, 128, 255]), false);
    if (!held) held = { u: 0, t: null, on: false }; if (!held.on) { held.on = true; held.u = gl.getParameter(gl.ACTIVE_TEXTURE); gl.activeTexture(gl.TEXTURE0); held.t = gl.getParameter(gl.TEXTURE_BINDING_2D); } else gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex.t || grey); if (pr.u.uCl) gl.uniform1i(pr.u.uCl, 0); if (pr.u.uClK) gl.uniform1f(pr.u.uClK, tex.t ? 1 : 0); return !!tex.t;
  };
  api.unbind = () => { if (!held || !held.on) return; held.on = false; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, held.t); held.t = null; gl.activeTexture(held.u); };
  /* first lines of a fragment that uses api.glsl, in place of LS.ext */
  api.ext = (LS ? LS.ext : '') + (lod_ && der ? '#extension GL_EXT_shader_texture_lod : enable\n#define CL_GRAD\n' : '');
  api.glsl = `
uniform sampler2D uCl;uniform float uClK;
vec3 clPig=vec3(.0103,.0070,.0056),clCord=vec3(.235,.150,.078);   // what the patterns are painted with; the cord seams are sewn with
float clH(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float clN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(clH(i),clH(i+vec2(1.,0.)),f.x),mix(clH(i+vec2(0.,1.)),clH(i+vec2(1.,1.)),f.x),f.y);}
// a tile of the picture. p: 1 is once across it. k: how much of it can be seen from here; past that it has run together
vec3 clT(float c,vec2 p,out float k){vec2 o=vec2(mod(c,4.),floor(c*.25+.01)),g=vec2(1.);k=1.;
#ifdef CL_GRAD
 vec2 x=dFdx(p),y=dFdy(p);float l=sqrt(max(dot(x,x),dot(y,y))),s=min(1.,.0625/max(l,1e-6));k=1.-smoothstep(.040,.125,l);
 vec3 t=texture2DGradEXT(uCl,(o+(32.+fract(p)*448.)/512.)*vec2(.25,.5),x*s*vec2(.21875,.4375),y*s*vec2(.21875,.4375)).xyz;
#else
 vec2 q=fract(p*.5)*2.-1.;g=sign(q);vec3 t=texture2D(uCl,(o+(32.+abs(q)*448.)/512.)*vec2(.25,.5)).xyz;   // there and back again, so no line shows where it repeats
#endif
 return mix(vec3(.5),vec3(.5+(t.xy-.5)*g,t.z),uClK);}
float clTri(float x){return abs(fract(x)-.5)*2.;}
float clLn(float d,float w,float px){return 1.-smoothstep(w-px*.5-w*.18,w+px*.5+w*.18,abs(d));}
// the Keilan's own patterns, painted by hand with a chewed stick: 1 zigzag bands, 2 diamonds, 3 a border above the hem, 4 upright zigzags
float clPat(float id,vec2 m,float edge,float px,out float b){b=0.;vec2 w=m+vec2(clN(m*vec2(22.,17.))-.5,clN(m*vec2(17.,22.)+7.)-.5)*.007;float p=0.;
 if(id<1.5){float y=w.y/.11,i=floor(y),f=fract(y),q=px/.11;if(mod(i,2.)>.5){float z=.5+.26*(clTri(w.x/.05)*2.-1.);p=clLn(f-z,.105,q);p=max(p,1.-smoothstep(.06-q,.09+q,length(vec2(fract(w.x/.05)-.5,(f-.13)*1.8))));p=max(p,1.-smoothstep(.06-q,.09+q,length(vec2(fract(w.x/.05+.5)-.5,(f-.87)*1.8))));}
  else p=max(clLn(f-.05,.030,q),clLn(f-.95,.030,q))*.85;}
 else if(id<2.5){vec2 q=vec2(w.x/.065,w.y/.08),f=fract(q)-.5;float d=abs(f.x)+abs(f.y),e=px/.07;p=max(clLn(d-.38,.045,e),1.-smoothstep(.05-e,.09+e,d));b=(1.-smoothstep(.19-e,.22+e,d))*step(.5,mod(floor(q.x)+floor(q.y),2.));}
 else if(id<3.5){if(edge<8.){float f=(edge-.105)/.095,q=px/.095,z=.5+.27*(clTri(w.x/.06)*2.-1.);if(f>-.2&&f<1.2)p=max(clLn(f-z,.13,q)*step(0.,f)*step(f,1.),max(clLn(f+.02,.05,q),clLn(f-1.02,.05,q)));}}
 else{float x=w.x/.11,i=floor(x),f=fract(x),q=px/.11;if(mod(i,2.)>.5)p=clLn(f-.5-.24*(clTri(w.y/.06)*2.-1.),.115,q);else p=max(clLn(f-.05,.03,q),clLn(f-.95,.03,q))*.85;}
 return p;}
/* one place on a garment.
   kind: 0 hide with its hair on, 1 suede, 2 fleece, 3 loose rush, 4 plait or cord, 5 twined rush, 6 bare leather, 7 bead or bone (no tile), 8 plain weave
   m: metres along and down the garment; hair lies down, stems and strips run down
   edge: metres to the nearest cut edge (9. when there is none). It is torn, by 3 mm at most, only past 0
   seam: metres across to the nearest sewn seam, either side (9. when there is none)
   look: x seed, y how much of colB shows, z which pattern is painted on it, w wear and dirt
   al: colour (linear). bend: for lsBend. ro: roughness. cav: how closed a hollow it is. a: 0 where there is nothing */
void clothMat(float kind,vec2 m,float edge,float seam,vec4 look,vec3 colA,vec3 colB,out vec3 al,out vec2 bend,out float ro,out float cav,out float a){
 float c=floor(kind+.5),px=.0007;vec2 sd=vec2(look.x*1.713,look.x*.917),q=m+sd,gs=vec2(1.,0.);
${der ? ` vec2 mx=dFdx(m),my=dFdy(m);px=clamp(sqrt(max(dot(mx,mx),dot(my,my))),.0002,.05);
 {float D=mx.x*my.y-mx.y*my.x,sx=dFdx(seam),sy=dFdy(seam);vec2 g=vec2(my.y*sx-mx.y*sy,mx.x*sy-my.x*sx)*(D<0.?-1.:1.);float l=dot(g,g);if(l>1e-18)gs=g*inversesqrt(l);}` : ''}
 vec2 sz=vec2(.16);float cell=c,lean=1.2,k;ro=.74;
 if(c==1.){lean=1.;ro=.92;}else if(c==2.){sz=vec2(.30);lean=1.35;ro=.68;}else if(c==3.){sz=vec2(.16,.32);lean=1.25;ro=.56;}else if(c==4.){sz=vec2(.1018);lean=1.25;ro=.52;}else if(c==5.){sz=vec2(.12);lean=1.2;ro=.58;}else if(c==6.){lean=1.1;ro=.50;}else if(c==7.){lean=0.;ro=.34;}else if(c==8.){cell=7.;sz=vec2(.064);ro=.84;}
 vec3 t=clT(cell,q/sz,k);if(c==7.){t=vec3(.5);k=1.;}float g=t.z*2.;bend=(t.xy*2.-1.004)*lean;cav=clamp((.86-g)*.95,0.,.75);
 float n1=clN(q*vec2(4.7,3.4)),n2=clN(q*vec2(13.,9.)+5.),y=look.y,p=0.;
 if(c<.5||c==2.){   // the coat: patches as a goat has them, their edges broken hair by hair
  if(y>.001){float w=n1*.70+n2*.30+(t.z-.5)*.30+(clN(q*vec2(230.,52.))-.5)*.10*k,z=mix(.80,.20,y);p=y>.999?1.:smoothstep(z-.045,z+.045,w);float r=1.-abs(smoothstep(z-.13,z+.13,w)*2.-1.);al=mix(colA,colB,p);al*=mix(vec3(1.),vec3(1.16,.97,.76),r*.55*step(y,.999));}else al=colA;
  al=mix(al,vec3(dot(al,vec3(.35,.5,.15)))*vec3(1.12,1.,.84),smoothstep(1.15,1.8,g)*.18);}
 else if(c==3.||c==5.){float w=clN(vec2(q.x*(c==3.?230.:260.),q.y*(c==3.?1.6:.9)))*.62+n2*.38;p=y>.001?smoothstep(-.10,.10,w-mix(.92,.08,y)):0.;al=mix(colA,colB,p);al*=mix(vec3(1.),vec3(.90,1.02,.84),smoothstep(.62,.9,clN(vec2(q.x*170.+9.,q.y*1.1)))*.5);}
 else if(c==4.){vec2 v=vec2(q.x+q.y,q.x-q.y)/.01697;float w=clH(floor(vec2(mod(v.x,1.)>.5?v.x:v.y,3.)))*.5+n2*.5;p=y>.001?smoothstep(-.12,.12,w-mix(.95,.05,y)):0.;al=mix(colA,colB,p);}
 else{p=y>.001?smoothstep(-.16,.16,n1*.6+n2*.4-mix(.86,.14,y)):0.;al=mix(colA,colB,p);}
 al*=g*(.84+.32*n1)*(.93+.14*n2);
 if(look.z>.5){float b,s=clPat(look.z,m,edge,px,b),w=clN(q*vec2(37.,29.)+3.)*.6+clN(q*vec2(11.,8.)+8.)*.4;   // paint sits on what stands up and has rubbed off where it is touched
  w=(.60+.40*smoothstep(.55,1.05,g))*mix(1.,smoothstep(.22,.52,w+.12*(1.-look.w)),.55);al=mix(al,colB*g*.95,b*w*.85);al=mix(al,clPig*(.7+.6*g),clamp(s,0.,1.)*w*.92);ro=mix(ro,.88,s*w*.6);}
 // worn, greased by hands and dirty, in the hollows first and toward the edges
 {float d=look.w*(.30+.90*clN(q*vec2(6.,5.)+3.))*(edge<8.?1.-.70*smoothstep(.015,.26,edge):.30)*(1.35-.45*min(g,1.7));al=mix(al,al*vec3(.60,.51,.43)+vec3(.0050,.0038,.0026),clamp(d,0.,.85));}
 if(abs(seam)<.024&&c!=7.){   // sewn: the awl's hole, the cord over the join on a slant and down the next hole. The join stands up, pulled in at each stitch
  float s=seam,l=abs(gs.x)>abs(gs.y)?m.y:m.x,P=.0165,i=floor(l/P),far=1.-smoothstep(.0020,.0060,px),h1=clH(vec2(i,look.x)),r=.00185*(.88+.24*h1);vec2 u=vec2(s,l-(i+.5+(h1-.5)*.22)*P),d=vec2(.0072,.0036+.0016*(h1-.5));
  float e=clamp(dot(u,d)/dot(d,d),-1.,1.);vec2 v=u-d*e;float q1=length(v),in1=(1.-smoothstep(r-px*.6,r+px*.6+.0002,q1))*far,pull=1.-smoothstep(.0015,.0075,abs(u.y)),A=mix(.0030,.0017,pull),w2=.0085,gd=2.*s/(w2*w2)*A*exp(-s*s/(w2*w2));
  vec2 ac=gd*gs*vec2(1.,-1.);float gr=(1.-smoothstep(.0004,.0018+px*.4,abs(s)))*far;bend=bend*(1.-.35*exp(-s*s/.00006))+ac*1.5;cav=max(cav,gr*.80);al*=1.-.62*gr;al*=mix(1.,.86+.10*sin(l*900.),.5*far*exp(-s*s/.00005));
  float ho=min(length((u-d*1.18)*vec2(1.,.85)),length((u+d*1.18)*vec2(1.,.85)));ho=(1.-smoothstep(.0013,.0024+px*.5,ho))*far;al*=1.-.86*ho;cav=max(cav,ho*.9);float sh=(1.-smoothstep(r,r*2.5,q1))*far*(1.-in1);al*=1.-.48*sh;cav=max(cav,sh*.55);
  vec2 nd=normalize(d),wa=v/r;float tw=sin((dot(u,nd)+dot(v,vec2(-nd.y,nd.x))*1.1)*2600.);vec3 cc=clCord*(.80+.42*h1)*(1.+.30*tw)*(1.-.35*smoothstep(.55,1.,q1/r));al=mix(al,cc,in1);
  bend=mix(bend,(wa.x*gs+wa.y*vec2(-gs.y,gs.x))*vec2(1.,-1.)*.85+nd*tw*.16,in1);ro=mix(ro,.66,in1);cav=mix(cav,.06,in1);al*=mix(1.,.84,(1.-far)*(1.-smoothstep(.004,.010,abs(s))));}
 a=1.;if(edge<8.&&c!=7.){   // cut with a stone blade and torn since: the bare skin shows at the edge, paler, a little curled
  float hy=c<.5||c==2.?1.:0.,e=edge+.0030*clamp(clN(m*vec2(410.,330.))*.6+t.z*.55-.08,0.,1.);${der ? `float fw=max(fwidth(e),1e-6);a=clamp(e/fw+.5,0.,1.);` : `a=step(0.,e);`}
  float rm=(1.-smoothstep(.0006,.0036+px*.5,e))*(1.-smoothstep(.004,.012,px));
  if(c<2.5||c==6.){vec3 rw=c==6.?al*1.45:mix(vec3(.225,.142,.074),al*1.5,.35);al=mix(al,rw*(.72+.5*t.z),rm*.72);bend*=1.-.5*rm;al*=1.-.20*hy*smoothstep(.0030,.0055,e)*(1.-smoothstep(.0055,.014,e));}
  else{al*=mix(1.,1.18,rm*.6);cav*=1.-.4*rm;}}
 bend*=mix(.25,1.,k);cav*=mix(.35,1.,k);}
`;
  /* ---------- colours: the names of 032, as light (linear) ---------- */
  const lin3 = c => c.map(v => v * (v * (v * .305306 + .682171) + .012523)), LIN = new Map();
  api.col = (k, fb) => { if (Array.isArray(k)) return lin3(k); const key = k + '|' + fb; let c = LIN.get(key); if (!c) LIN.set(key, c = lin3(isw117Col(k, fb))); return c; };
  const KIND = { hide: 0, suede: 1, fur: 2, shag: 2, rush: 3, palm: 3, cord: 4, plait: 5, twine: 5, leather: 6, bead: 7, bone: 7, wool: 8 }, PATS = { zig: 1, diamond: 2, border: 3, zigv: 4 };
  /* a garment's entry in ISW117.looks (or { mat, c0, c1 } made for a top or a sash), as clothMat wants it. seed: one number a garment */
  api.kindOf = (sp, seed) => {
    sp = sp || {}; const mat = sp.mat || (sp.kind === 'shag' ? 'fur' : sp.kind === 'plait' ? 'plait' : 'hide'), kind = KIND[mat] ?? 0, hairy = kind === 0 || kind === 2;
    const s = seed ?? 1, y = sp.show ?? (sp.c1 && sp.c1 !== sp.c0 ? hairy ? .34 : kind === 3 || kind === 5 ? .22 : .18 : 0);
    return { kind, inside: hairy ? 1 : kind, colA: api.col(sp.c0, 'tan'), colB: api.col(sp.c1 || sp.c0, 'brown'), look: [s, y, sp.border ? 3 : PATS[sp.pat] || 0, sp.wear ?? .45] };
  };
  /* ---------- 2. sheets and stems, the same few buffers for everyone ---------- */
  const cl = (v, a, b) => v < a ? a : v > b ? b : v, low = () => (S.quality ?? 1) === 0 || HU.res < .7;
  let maxV = 0; try { maxV = gl.getParameter(gl.MAX_VERTEX_UNIFORM_VECTORS) || 128; } catch (_) {}
  const QN = Math.min(264, maxV - 36), usable = () => QN >= 120 && !!LS;
  /* a sheet of nu x nv cells. Past each edge the surface goes on round a lip and a little way back up the inside, so an edge has a thickness.
     aA: across and down (0..1), how far outward past the side edge and past the hem (sine of the angle round the lip); aB: how far to the
     outer face (cosine: 1 outside, -1 inside), metres back in from the side and from the hem, 1 where the face looks inward */
  function rim(n, lips, far) {
    const a = []; if (lips) { if (lips > 1) { a.push([0, 0, .75, .045, 1]); } a.push([0, 0, -1, .014, 1]); if (lips > 1) a.push([0, -.5, -.866, 0, 0]); a.push([0, -1, 0, 0, 0]); if (lips > 1) a.push([0, -.7, .7, 0, 0]); }
    for (let i = 0; i <= n; i++) a.push([far ? Math.pow(i / n, far) : i / n, 0, 1, 0, 0]);
    if (lips) { if (lips > 1) a.push([1, .7, .7, 0, 0]); a.push([1, 1, 0, 0, 0]); if (lips > 1) a.push([1, .5, -.866, 0, 0]); a.push([1, 0, -1, .014, 1]); if (lips > 1) a.push([1, 0, .75, .045, 1]); }
    return a;
  }
  function gpu(f, i) { const ab = gl.getParameter(gl.ARRAY_BUFFER_BINDING), eb = gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING), G = { vb: gl.createBuffer(), ib: gl.createBuffer(), n: i.length, nv: f.length / 8 };
    gl.bindBuffer(gl.ARRAY_BUFFER, G.vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(f), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, G.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(i), gl.STATIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, ab); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, eb); return G; }
  function sheet(nu, nv, lips) {
    const X = rim(nu, lips), Y = rim(nv, lips, 1.0), f = [], ix = [], m = Y.length;
    for (const x of X) for (const y of Y) { const back = x[4] || y[4] ? 1 : 0, off = Math.min(x[2], y[2]); f.push(x[0], y[0], x[1], y[1], off, x[3], y[3], back); }
    for (let a = 0; a < X.length - 1; a++) for (let b = 0; b < m - 1; b++) { const i = a * m + b; ix.push(i, i + 1, i + m, i + m, i + 1, i + m + 1); }
    return gpu(f, ix);
  }
  /* stems, thongs, locks: ribbons with their root on the sheet. Any number of them from the first on are spread evenly round.
     aA: where round (0..1), how far along (0..1), side (-1, 1), which (0..1); aB: four chances */
  function stems(n, seg) {
    const f = [], ix = []; let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < n; i++) { const u = (i * .61803398875 + .37) % 1, h = [rnd(), rnd(), rnd(), rnd()], id = rnd(), b = f.length / 8;
      for (let k = 0; k <= seg; k++) for (const s of [-1, 1]) f.push(u, k / seg, s, id, h[0], h[1], h[2], h[3]);
      for (let k = 0; k < seg; k++) { const j = b + k * 2; ix.push(j, j + 1, j + 2, j + 2, j + 1, j + 3); } }
    const G = gpu(f, ix); G.per = seg * 6; G.count = n; G.pv = (seg + 1) * 2; return G;
  }
  let SH = null;
  const shapes = () => SH || (SH = { near: sheet(132, 34, 2), mid: sheet(66, 17, 1), far: sheet(26, 8, 0), bit: sheet(10, 12, 2), bitFar: sheet(4, 6, 0), stem: stems(640, 7), stemLean: stems(640, 4), stemMid: stems(260, 3) });

  /* ---------- 3. the program: a smooth surface through the particles, with folds, lips and stems ---------- */
  const VS = shadow => `precision highp float;
attribute vec4 aA,aB;
uniform vec4 uQ[${QN}];uniform vec4 uJg,uJs,uJu,uJf,uJe,uJt,uJw,uJx,uJk;
/* uJg: columns, rows, goes all round, stems (1) or a sheet (0). uJs: width at the top, at the hem, length (metres, as drawn), a number of its own
   uJu: how much a wrap laps over (part of the way round), where the lap lies, metres off the skin, which way the grid winds
   uJf: gathers under the sash (m), folds (m), folds round, thickness (m). uJe: skins sewn side by side, how far their hems slant (m), tears (m), the top edge shows (1)
   uJt: stems: from (m down), spread of it, length, spread of it. uJw: their width, how far they stand off, how far they drift sideways (m), tip (0 blunt, 1 pointed)
   uJx: bulge of a bag (m), a cut on a slant: how much (m) and where, metres a pixel covers at one metre */
${shadow ? 'uniform mat4 uL;' : `uniform mat4 uVP;uniform vec3 uCam;uniform float uNr;varying vec3 vN,vP;varying float vD;varying vec4 vA,vB;`}
const mat4 KB=mat4(.0555556,.8888889,.0555556,0.,-.5,0.,.5,0.,.8333333,-2.,1.5,-.3333333,-.3888889,1.1666667,-1.1666667,.3888889);
vec4 P4,PU,PV;
float h1(float n){return fract(sin(n*12.9898+uJs.w*1.37)*43758.5453);}
float n1(float x,float p){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(mod(i,p)),h1(mod(i+1.,p)),f);}
/* the cloth at a place: u part of the way round, v part of the way down. Straight on past the last row */
void surf(float u,float v){float C=uJg.x,R=uJg.y;bool cz=uJg.z>.5;float a=cz?(u+uJu.y)*C:clamp(u,0.,1.)*(C-1.),r=clamp(v,0.,1.)*(R-1.),r0=min(floor(r),R-2.),a0=floor(a);if(!cz)a0=clamp(a0,0.,C-2.);
 float x=a-a0,y=r-r0;vec4 wu=KB*vec4(1.,x,x*x,x*x*x),du=KB*vec4(0.,1.,2.*x,3.*x*x),wv=KB*vec4(1.,y,y*y,y*y*y),dv=KB*vec4(0.,1.,2.*y,3.*y*y);
 if(r0>R-2.5){wv=vec4(wv.x,wv.y-wv.w,wv.z+2.*wv.w,0.);dv=vec4(dv.x,dv.y-dv.w,dv.z+2.*dv.w,0.);}
 if(r0<.5){wv=vec4(0.,wv.y+2.*wv.x,wv.z-wv.x,wv.w);dv=vec4(0.,dv.y+2.*dv.x,dv.z-dv.x,dv.w);}
 if(!cz){if(a0>C-2.5){wu=vec4(wu.x,wu.y-wu.w,wu.z+2.*wu.w,0.);du=vec4(du.x,du.y-du.w,du.z+2.*du.w,0.);}if(a0<.5){wu=vec4(0.,wu.y+2.*wu.x,wu.z-wu.x,wu.w);du=vec4(0.,du.y+2.*du.x,du.z-du.x,du.w);}}
 vec4 ri=clamp(vec4(r0-1.,r0,r0+1.,r0+2.),0.,R-1.)+.5,ai=vec4(a0-1.,a0,a0+1.,a0+2.);ai=(cz?mod(ai+C,C):clamp(ai,0.,C-1.))*R;P4=PU=PV=vec4(0.);
 for(int i=0;i<4;i++){float b=ai[i];vec4 q0=uQ[int(b+ri.x)],q1=uQ[int(b+ri.y)],q2=uQ[int(b+ri.z)],q3=uQ[int(b+ri.w)],s=q0*wv.x+q1*wv.y+q2*wv.z+q3*wv.w;P4+=s*wu[i];PU+=s*du[i];PV+=(q0*dv.x+q1*dv.y+q2*dv.z+q3*dv.w)*wu[i];}
 PU*=cz?C:C-1.;PV*=R-1.;}
/* what the particles are too few to show, metres outward: gathers under the sash, and round folds between them that run to the hem */
float fold(float u,float v){float t=v*uJs.z,n=uJf.z,p=uJs.w,w=sin(6.28318*(u*n+.30*sin(6.28318*u*2.+p)+.17*sin(6.28318*u*3.+p*2.3))+sin(t*4.+p)*.35),g=sin(6.28318*(u*n*3.+.45*sin(6.28318*u*5.+p)));
 return uJf.x*exp(-t/.050)*(.5+.5*g)*(1.-exp(-t/.006))+uJf.y*smoothstep(.02,.24,t)*(w*.8+.32*w*w+.48);}
/* the hem: every skin was cut on its own slant, and it has torn. Metres longer (+) or shorter */
float hem(float u){float n=max(uJe.x,1.),w=mix(uJs.x,uJs.y,1.),f=u*n+.02*sin(u*40.),i=floor(f),x=f-i-.5,s=uJe.y*((h1(i+3.)-.5)*.9+(h1(i+9.)-.5)*2.6*x);float c=1.-smoothstep(.42,.5,abs(x));
 float m=u*w,k=n1(m/.021,977.),j=n1(m/.055+7.,977.);s=s*c+uJe.z*((j-.5)*1.1-1.5*smoothstep(.55,.95,k)*smoothstep(.35,.8,j)-.35*(k-.5));return s-uJx.y*(.5-.5*cos(6.28318*(u-uJx.z)));}
void main(){
 float W0=uJs.x,H=uJs.z,lap=uJu.x,fw=uJu.w;
 if(uJg.w<.5){
  float round_=uJg.z>.5?1.+lap:1.,x=aA.x,y=aA.y,sx=x<.5?1.:-1.,sy=y<.5?1.:-1.,u=x*round_+sx*aB.y/mix(W0,uJs.y,y),he=hem(u),Hu=H+he,v=y*Hu/H+sy*aB.z/H;surf(u,v);
  float lu=max(length(PU.xyz),1e-4),lv=max(length(PV.xyz),1e-4);vec3 T=PU.xyz/lu,B=PV.xyz/lv,N=normalize(cross(PV.xyz,PU.xyz))*fw;float d=fold(u,v),du=(fold(u+.002,v)-d)/.002,dv=(fold(u,v+.01)-d)/.01;
  float k=clamp(mix(W0,uJs.y,v)/lu,.65,1.7);d*=k;vec3 n=normalize(N-T*(du*k/lu)-B*(dv*k/lv));
  float fl=uJg.z>.5?smoothstep(.985,1.012,u):0.,bg=uJx.x*sqrt(max(0.,(1.-pow(abs(x*2.-1.),2.6))*(1.-pow(abs(y*1.8-.9),3.))));
  if(uJx.x>0.){float e=.05,bx=uJx.x*sqrt(max(0.,(1.-pow(abs(min(1.,x+e)*2.-1.),2.6))*(1.-pow(abs(y*1.8-.9),3.)))),by=uJx.x*sqrt(max(0.,(1.-pow(abs(x*2.-1.),2.6))*(1.-pow(abs(min(1.,y+e)*1.8-.9),3.))));n=normalize(N-T*((bx-bg)/(e*lu))-B*((by-bg)/(e*lv)));}
  vec3 E=T*aA.z+B*aA.w;float el=length(E);if(el>1.)E/=el;
  vec3 p=P4.xyz+N*(d+uJu.z*mix(.2,1.,smoothstep(0.,.10,v*H))+fl*uJf.w*1.6+bg)+(n*aB.x+E)*uJf.w*.5,nn=aB.w>.5?-n:normalize(n*aB.x+E+n*.001);
  float eh=(1.-y)*Hu+aB.z*step(.5,y),es=uJg.z>.5?(lap>0.?(1.-x)*uJs.y*round_+(x<.5?9.:aB.y):9.):min(x,1.-x)*mix(W0,uJs.y,y)+aB.y,et=uJe.w>.5?y*Hu+aB.z*step(y,.5):9.;
  ${shadow ? 'gl_Position=uL*vec4(p,1.);}' : `float val=clamp(1.-.62*(d-uJf.x*.3)/max(uJf.y,.001),0.,1.)*step(.001,uJf.y);vA=vec4(u,v,min(eh,min(es,et)),P4.w*(1.-.34*val*smoothstep(.0,.08,v*H))*mix(.66,1.,smoothstep(0.,.030,v*H+aB.z)));vB=vec4(aB.w>.5?-1.:aB.x,0.,0.,fl);vN=nn;vP=p;}`}
 else{
  float s=aA.y,L=uJt.z*(1.-uJt.w*aB.x),t=uJt.x+uJt.y*aB.y+s*L,u=aA.x*(uJg.z>.5?1.:.985)+.0075*step(uJg.z,.5),dr=(aB.z-.5)*2.*uJw.z*s+(uJk.x>1.5&&uJk.x<2.5?sin(s*7.+aA.w*50.)*.0042*s:0.);u+=dr/mix(W0,uJs.y,.7);if(uJg.z<.5)u=clamp(u,0.,1.);
  float He=H+hem(u)*step(.5,uJe.x),v=t/H,ov=max(0.,t-He);surf(u,min(t,He)/H);float lu=max(length(PU.xyz),1e-4),lv=max(length(PV.xyz),1e-4);vec3 T=PU.xyz/lu,B=PV.xyz/lv,N=normalize(cross(PV.xyz,PU.xyz))*fw;float d=fold(u,min(v,1.));
  vec3 D=normalize(mix(B,vec3(0.,-1.,0.),clamp(ov*7.,0.,.85))+T*((aB.z-.5)*2.*uJw.z/max(L,.05)));float up=uJw.y*(.15+.85*aB.w)*(1.-exp(-s*L/.035))+uJw.y*.5*sin(s*7.+aA.w*40.)*s*aB.x;
  vec3 p=P4.xyz+N*(d+uJu.z*mix(.2,1.,smoothstep(0.,.10,t))+uJf.w*.5+up)+D*ov${shadow ? ';float hw=uJw.x*.5*(1.-s*.5);p+=T*aA.z*hw;gl_Position=uL*vec4(p,1.);}' : `,V=uCam-p;float ds=length(V);vec3 Sd=normalize(cross(D,V)+vec3(1e-5));if(dot(Sd,T)<0.)Sd=-Sd;
  float w=uJw.x*.5*(.62+.76*aB.y)*mix(1.,1.-s*s*.92,uJw.w)*(uJk.x>1.5&&uJk.x<2.5?mix(.18,1.,smoothstep(0.,.28,s)):1.),hw=max(w,uJx.w*ds*.6);p+=Sd*aA.z*hw;vec3 F=V/ds;vN=normalize(mix(N,F,.30)+Sd*aA.z*.55);vP=p;
  vA=vec4(u,t,(1.-s)*L,P4.w*(.52+.48*aB.w)*mix(.62,1.,smoothstep(0.,.06,s*L)));vB=vec4(2.,aA.z*hw,aA.w,w/hw);}`}
 ${shadow ? '' : 'vD=length(vP-uCam);vec3 q=vP+(uCam-vP)*(min(uNr,vD*.02)/max(vD,.05));gl_Position=uVP*vec4(vP,1.);vec4 z=uVP*vec4(q,1.);gl_Position.z=z.z/z.w*gl_Position.w;'}}`;
  const FS = blood => `${api.ext}precision highp float;
uniform vec3 uCam,uK0,uK1,uK2,uKi;uniform vec4 uJs,uJe,uJk,uKl,uKb,uRag16;uniform float uKa;${blood ? 'uniform vec4 uBq;uniform vec3 uJb;' : ''}
/* uJk: what it is made of, what its inside is, which way round (1 stems), a band at the top (m). uKl: clothMat's look. uKb: wet, dirt, blood, where the feet are */
varying vec3 vN,vP;varying float vD;varying vec4 vA,vB;${FOGF}${LS ? LS.glsl : ''}${api.glsl}${blood || ''}
void main(){vec3 v=normalize(uCam-vP),g=normalize(vN),ca=uK0,cb=uK1;vec4 lk=uKl;float kind=uJk.x,oc=clamp(vA.w,0.,1.),seam=9.,edge=vA.z,in_=0.,stem=step(1.5,vB.x);vec2 m,mm;clPig=uK2;
 if(stem<.5){
  ${der ? 'vec3 fa=cross(dFdx(vP),dFdy(vP));if(dot(fa,v)<0.)fa=-fa;bool bk=dot(fa,g)<0.;' : 'bool bk=dot(g,v)<0.;'}if(bk)g=-g;in_=bk||vB.x<-.45?1.:0.;
  float W=mix(uJs.x,uJs.y,clamp(vA.y,0.,1.)),y=vA.y*uJs.z;mm=vec2(vA.x*W,y);m=vec2(vA.x*uJs.y,y);
  if(uJe.x>.5){   /* skins sewn side by side: each its own hide, its own colour, hung a little askew */
   float f=vA.x*uJe.x+.05*sin(vA.y*5.+uJs.w)+.03*sin(vA.y*13.+uJs.w*2.),i=floor(f),x=f-i,w=W/uJe.x,h=clH(vec2(i,uJs.w));seam=x<.5?x*w:(x-1.)*w;float an=(h-.5)*.34;vec2 q=vec2((x-.5)*w,y);m=vec2(q.x*cos(an)+q.y*sin(an),q.y*cos(an)-q.x*sin(an))+vec2(i*.37,i*.61);
   lk.x+=i*3.7;lk.y=clamp(lk.y*(.45+1.3*clH(vec2(i,uJs.w+4.))),0.,1.);float to=.80+.42*clH(vec2(i,uJs.w+8.));ca*=to;cb*=mix(1.,to,.5);if(vB.w>.5&&abs(seam)<.03&&edge<.03)seam=9.;}
  if(in_>.5){kind=uJk.y;ca=uKi;cb=uKi*.7;lk.z=0.;lk.y=.25;oc*=.30+.38*smoothstep(.35,1.,vA.y);}
  else if(y<uJk.w){kind=4.;lk.z=0.;edge=min(edge,9.);}
 }else{mm=m=vec2(vB.z*17.3+vB.y,vA.y+vB.z*5.1);
  if(kind>1.5&&kind<2.5){vec2 w=vec2(vA.x*uJs.y,vA.y)+uJs.w*vec2(1.713,.917);float z=mix(.80,.20,lk.y),c=clN(w*vec2(4.7,3.4))*.72+clN(w*vec2(13.,9.)+5.)*.28+(vB.z-.5)*.10;
   if(lk.z>.5){float q,s1=clPat(lk.z,vec2(vA.x*uJs.y,vA.y),9.,.004,q);ca=mix(ca,clPig*1.6,clamp(s1,0.,1.)*.75);cb=mix(cb,clPig*1.6,clamp(s1,0.,1.)*.75);}
   ca=mix(ca,cb,lk.y>.001?smoothstep(z-.06,z+.06,c):0.);cb=ca;lk.y=0.;}
  lk.x+=vB.z*31.;lk.z=0.;}
 vec3 al;vec2 b;float ro,cav,a;clothMat(kind,m,edge,seam,lk,ca,cb,al,b,ro,cav,a);
 if(uJk.z>1.5&&stem<.5&&in_<.5){float yq=vA.y*uJs.z-.021-.0012*sin(vA.x*31.),q=yq/.0044,w=abs(q);if(w<1.){float tw=sin((mm.x+yq*.9)*900.);al=clCord*(.72+.34*tw)*(1.-.45*smoothstep(.6,1.,w));b=vec2(tw*.22,-q*.95);ro=.62;cav=.25*smoothstep(.5,1.,w);}else al*=1.-.55*(1.-smoothstep(1.,2.2,w))*(yq>0.?1.:.6);}
 if(stem>.5){   /* a few stems to a ribbon, each with an end of its own; a lock of fleece runs out in hairs */
  float n=floor(vB.y/.0042+vB.z*9.),e=vA.z-clH(vec2(n,vB.z*91.))*.045*step(2.5,kind);a*=smoothstep(-.002,.004,e);if(kind>1.5&&kind<2.5){float q=clN(vec2(vB.y*1500.,vA.y*24.+vB.z*70.));al*=.90+.20*vB.z;a*=smoothstep(.0,.30,vA.z/.036-q*1.5+.10);}else al*=.80+.42*clH(vec2(n,vB.z*57.+3.));if(kind<1.5){float q=clN(vec2(vB.y*900.,vA.y*60.+vB.z*70.));a*=smoothstep(.0,.35,vA.z/.05-q*.9+.12);}a*=clamp(vB.w*1.4,.25,1.);}
 /* the Pale (055zzzzzzze; x how torn, y how dirty, z how much blood, w whose): the lower half hangs in strips of every length, stems have fallen out; what covers the hips holds */
 if(uRag16.x>.001){float uu=vA.x*uJs.y,yy=stem>.5?vA.y:vA.y*uJs.z,c0=clN(vec2(uu*9.+uRag16.w*31.,2.3)),c1=clN(vec2(uu*41.+uRag16.w*17.,7.1)),en=uJs.z*(1.12-uRag16.x*(.26+.62*c0*c0+.30*c1*c0)),fr=clN(vec2(uu*420.,yy*16.));
  a*=smoothstep(-.012,.010,en-yy+(fr-.5)*.05);if(stem>.5)a*=step(uRag16.x*.34*smoothstep(.0,.3,yy/uJs.z),fract(vB.z*7.31+c1*.25));else{float lo=smoothstep(.30,.62,yy/uJs.z),sl=clN(vec2(uu*26.+uRag16.w*5.,yy*2.4))*.62+clN(vec2(uu*90.,yy*9.+4.))*.38;a*=smoothstep(-.02,.03,sl-uRag16.x*lo*.44);}}
 a*=uKa;if(a<.42)discard;
 vec3 n=g;${der ? 'lsFrame(vP,mm);n=lsBend(g,b);' : ''}
 float h=vP.y-uKb.w,gr=.5+.5*sin(vP.x*127.+vP.z*47.)*sin(vP.y*139.),di=clamp(uKb.y*(.3+.4*gr)*(.2+.8*(1.-smoothstep(.1,.9,h))),0.,.65),st=clamp(uKb.z*(.35+.45*gr)*smoothstep(.4,.9,h)*(1.-smoothstep(1.4,1.7,h)),0.,.85),wet=uKb.x;
 al=mix(al,al*vec3(.30,.20,.13)+vec3(.0035,.0024,.0016),di);al=mix(al,vec3(.0085,.0003,.0002),st);
 if(uRag16.y>.001){vec2 dq=vec2(vA.x*uJs.y,stem>.5?vA.y:vA.y*uJs.z);float d0=clN(dq*8.+uRag16.w*13.)*.5+clN(dq*25.+5.)*.3+clN(dq*95.)*.2,k=clamp(uRag16.y*(.46+.5*(1.-smoothstep(.1,1.1,h)))+(d0-.5)*1.0,0.,1.);al=mix(al,vec3(dot(al,vec3(.3,.55,.15)))*vec3(1.12,.98,.80),.5);al=mix(al,al*vec3(.25,.215,.19)+vec3(.0075,.0055,.0040),k*.92);
  float bd=uRag16.z*(.62*smoothstep(.50,.78,clN(dq*4.3+11.))+.35*smoothstep(.62,1.2,h))-d0*.42;al=mix(al,mix(al*vec3(.42,.20,.14),vec3(.014,.0048,.0034),smoothstep(.10,.32,bd)),smoothstep(.01,.14,bd)*.9);}
 ${blood ? 'if(uBm.x>.5&&uBq.y>.01){float bA=fract(1.-(uBq.x+fract(vA.x+uJb.z)*uBq.y)*.1591549),bR=uJb.x+uJb.y*(stem>.5?vA.y/uJs.z:vA.y);vec3 c=pow(max(al,vec3(0.)),vec3(.4545));c=bmLook(c,vec2(clamp(bA*128.,1.2,126.8),clamp(bR,1.2,206.)),kind<2.5?.48:.42,0.);al=c*c*(c*.2+.8);wet=max(wet,bmWet);}' : ''}
 al*=mix(1.,.46,wet);ro=mix(ro,.42,wet*.85);oc*=1.-cav;lsLight(0.);vec3 l=lsCloth(al,n,v,ro,oc,wet);gl_FragColor=vec4(post(lsOut(l),vD),uKa);}`;
  let prog = null, dprog = null, plain = null;
  function program() {
    if (prog) return prog.p ? prog : null; if (!usable()) return null;
    const bm = typeof BM16_GL !== 'undefined' ? BM16_GL : ''; try { prog = mkProg(VS(false), FS(bm)); } catch (e) { api.err = 'cloth program ' + String(e && e.message || e).slice(0, 600); try { if (bm) prog = mkProg(VS(false), FS('')); } catch (x) { api.err += ' | ' + String(x && x.message || x).slice(0, 300); } if (!prog) prog = { p: null }; } return prog.p ? prog : null;
  }
  /* ---------- 4. what each piece is, worked out once ---------- */
  const MINE = new Set(['skirt', 'over', 'cape', 'shawl', 'tie', 'pouch']), KEILAN = new Set(['hide', 'fur', 'rush', 'palm', 'plait']);
  const takes = pc => MINE.has(pc.kind) && KEILAN.has(pc.mat) && pc.N > 0; api.takes = takes;
  const f4 = (u, a) => { if (u) gl.uniform4f(u, a[0], a[1], a[2], a[3]); };
  function describe(pc, look, sx, sy, uid) {
    const sp = pc.spec, C = pc.C, R = pc.R, rm = pc.restM, sk = pc.kind === 'skirt' || pc.kind === 'over', seed = (uid % 97) * .173 + pc.layer * 2.31 + 1;
    let W0 = 0, W1 = 0, H = 0; for (let a = 0; a < C - (pc.closed ? 0 : 1); a++) { const i = a * R, j = ((a + 1) % C) * R, e = R - 1; W0 += Math.hypot(rm[i * 3] - rm[j * 3], rm[i * 3 + 1] - rm[j * 3 + 1], rm[i * 3 + 2] - rm[j * 3 + 2]); W1 += Math.hypot(rm[(i + e) * 3] - rm[(j + e) * 3], rm[(i + e) * 3 + 1] - rm[(j + e) * 3 + 1], rm[(i + e) * 3 + 2] - rm[(j + e) * 3 + 2]); }
    for (let a = 0; a < C; a++) for (let r = 1; r < R; r++) { const i = (a * R + r) * 3, j = i - 3; H += Math.hypot(rm[i] - rm[j], rm[i + 1] - rm[j + 1], rm[i + 2] - rm[j + 2]); } W0 *= sx; W1 *= sx; H *= sx / C;
    const mat = pc.mat === 'palm' ? 'rush' : pc.mat, k = api.kindOf(Object.assign({}, sp, { mat }), seed), hide = mat === 'hide', fur = mat === 'fur', rush = mat === 'rush', plait = mat === 'plait', ca = k.colA, cb = k.colB, rag = look.rag ? 1 : 0;
    const d = { kind: k.kind, inn: hide || fur ? 1 : k.kind, c0: ca, c1: cb, c2: api.col(sp.c2, 'soot'), ci: hide || fur ? [ca[0] * .5 + .115, ca[1] * .5 + .072, ca[2] * .5 + .040] : ca.map(v => v * (rush ? .95 : .6)), /* loose rush is the same stems inside as out; how little light comes in there is worked out apart (vA.w). Darkened twice, the inside of a dark skirt was a black scrap between the stems of its hem (29 Dec 2026) */ look: k.look, sets: [], small: false,
      s: [W0, W1, H, seed], u: [0, 0, .001, 1], f: [0, 0, 0, .004], e: [0, 0, 0, 0], x: [0, 0, 0, 0], band: 0, t0: 1 };
    const fr = (sp.fringe || 0) * H, und = pc.und16;
    if (sk) {
      if (hide) { d.f = [.0044, .0070, 9, .0036]; d.e = [pc.kind === 'over' ? 4 : 5, .075, .020, 0]; d.u = [pc.closed ? .09 : 0, pc.kind === 'over' ? .36 : .57, pc.kind === 'over' ? .012 : .002, 1]; if (fr > .06) d.sets.push({ kind: 1, n: .30, t: [H - .012, .006, fr, .5], w: [.0085, .004, .02, .55] }); }
      else if (rush) { const t = pc.kind === 'skirt' ? sp.tier || 0 : 0; d.f = [.0015, .0040, 11, .006]; d.e = [0, .03, .02, 0]; d.u[2] = pc.kind === 'over' ? .012 : .001; d.band = pc.kind === 'skirt' ? .045 : .03;
        if (t > 0) { d.sets.push({ kind: 3, n: .5, t: [H * t * .72, .05, H * (1 - t * .72) + .035, .16], w: [.0105, .008, .035, .35] }); d.sets.push({ kind: 3, n: .5, from: .5, t: [.030, .012, H * t * 1.02, .20], w: [.0105, .013, .035, .35], dark: 1.1 }); }
        else d.sets.push({ kind: 3, n: .85, t: [.030, .014, H + .03, .13], w: [.0105, .011, .04, .35] }); }
      else { d.f = [.002, .0065, 9, .0045]; d.e = [0, .03, .006, 0]; d.u = [pc.closed ? .07 : 0, .40, pc.kind === 'over' ? .012 : .004, 1]; }
      if (und) { d.f[1] *= .45; for (const q of d.sets) { q.w = q.w.slice(); q.w[1] = Math.min(q.w[1], .0035); } }
    } else if (pc.kind === 'cape') { d.e = [hide ? sp.seams || 5 : fur ? 4 : 0, .06, hide || fur ? .016 : .006, 1]; d.f = [0, hide ? .006 : fur ? .005 : .005, 5, fur ? .012 : .005]; d.u[2] = .004;
      if (fur) d.sets.push({ kind: 2, n: 1, t: [-.004, H, .082, .45], w: [.021, .010, .02, 1] }, { kind: 2, n: .16, t: [H - .045, .035, .095, .45], w: [.021, .006, .02, 1] }); }
    else if (pc.kind === 'shawl') { d.e = [0, .03, .005, 1]; d.f = [0, .004, 5, .0045]; d.u[2] = .003; }
    if (plait && fr > .02) d.sets.push({ kind: 4, n: .42, t: [H - .008, .004, Math.max(.05, fr), .35], w: [.0055, .003, .014, .2] });
    if (pc.kind === 'cape' && hide && fr > .03) d.sets.push({ kind: 1, n: .26, t: [H - .012, .006, Math.max(.05, fr), .5], w: [.0085, .004, .02, .6] });
    if (pc.kind === 'tie') { const first = pc.no16 === 0; d.small = true; d.kind = 1; d.inn = 1; d.e = [0, .02, .004, 0]; d.f = [0, .0012, .5, first ? .0045 : .0035]; d.u[2] = 0; d.look = [seed + pc.no16, .15, 0, .55];
      if (!first) { d.kind = 6; d.c0 = api.col(sp.c0 === 'tan' ? 'brown' : 'tan', 'tan'); d.c1 = d.c0; d.ci = d.c0.map(v => v * .7); } d.wid = first ? [.030, .036, .041, .044, .046, .048] : [.013, .013, .013, .014, .014, .015]; d.len = first ? .235 : .185; d.lean = first ? .006 : -.012; d.cutx = first ? 1 : .6; }
    if (pc.kind === 'pouch') { d.small = true; d.kind = 1; d.inn = 1; d.e = [0, 0, .002, 1]; d.f = [.0045, .0015, 3, .004]; d.x[0] = .030; d.u[2] = 0; d.look = [seed, .3, 0, .6]; d.wid = [.060, .046, .088, .058]; d.len = .105; d.lean = 0; d.cutx = 0; }
    if (d.small) { const K = pc.K16 * sx; let m = 0; for (const w of d.wid) m = Math.max(m, w); d.s = [m * K, m * K, d.len * K, seed]; }
    if (rag) { const fade = c => { const g = (c[0] + c[1] + c[2]) / 3; return [(c[0] * .5 + g * .5) * .55 + .012, (c[1] * .5 + g * .5) * .55 + .012, (c[2] * .5 + g * .5) * .55 + .011]; }; d.c0 = fade(d.c0); d.c1 = fade(d.c1); d.ci = fade(d.ci); d.look = [d.look[0], d.look[1], d.look[2], 1]; d.e = [d.e[0], d.e[1] * 1.8, d.e[2] * 2.2 + .012, d.e[3]]; }
    const rw = pc.rw16 = new Float32Array(pc.N); pc.sh16 = new Float32Array(pc.N).fill(.9);
    for (let a = 0; a < C; a++) for (let r = 0; r < R; r++) { const A = (pc.closed ? (a + 1) % C : Math.min(C - 1, a + 1)) * R + r, D = (pc.closed ? (a + C - 1) % C : Math.max(0, a - 1)) * R + r; rw[a * R + r] = 1 / Math.max(.004, Math.hypot(rm[A * 3] - rm[D * 3], rm[A * 3 + 2] - rm[D * 3 + 2]) * sx); }
    pc.r16 = pc.N > QN ? Math.max(4, Math.floor(QN / C)) : R; pc.t16 = rag; return pc.c16 = d;
  }

  /* ---------- 3a. the body, cut into level slices to the millimetre. 032's own slices are 2 cm thick and as wide as the widest thing in them, so
     on a slope (waist to hip, neck to shoulder) cloth fitted to them floats 2 to 4 cm off the skin. Here every triangle is cut where the slice lies.
     Someone with a model of their own (PEOPLE16) is measured on that model, with what the old one wears; once GARB16 dresses them, without it ---------- */
  const NAMES = new Map(), OWNB = new Map(), CLOTH = new Set([1, 3, 4, 15]), SA = 64;
  const slices = P => { const K = P.K, y0 = P.O[22][1] + .02 * K, dy = .011 * K, n = Math.ceil((P.O[2][1] + .06 * K - y0) / dy); return { y0, dy, n, zc: P.core.cmz, core: new Float32Array(n * SA), full: new Float32Array(n * SA) }; };
  /* into one to four outlines at once (they share one grid): the cut itself is the dear part, and a skirt's went through it four times */
  function cutTri(M, F, F2, F3, F4, ax, ay, az, bx, by, bz, cx, cy, cz) {
    const lo = Math.max(0, Math.ceil((Math.min(ay, by, cy) - M.y0) / M.dy)), hi = Math.min(M.n - 1, Math.floor((Math.max(ay, by, cy) - M.y0) / M.dy));
    for (let s = lo; s <= hi; s++) { const y = M.y0 + s * M.dy; let k = 0, x0 = 0, z0 = 0, x1 = 0, z1 = 0; for (let e = 0; e < 3; e++) { const px = e ? e < 2 ? bx : cx : ax, py = e ? e < 2 ? by : cy : ay, pz = e ? e < 2 ? bz : cz : az, qx = e ? e < 2 ? cx : ax : bx, qy = e ? e < 2 ? cy : ay : by, qz = e ? e < 2 ? cz : az : bz; if ((py <= y) === (qy <= y)) continue; const f = (y - py) / (qy - py), x = px + (qx - px) * f, z = pz + (qz - pz) * f - M.zc; if (!k++) { x0 = x; z0 = z; } else { x1 = x; z1 = z; } } if (k < 2) continue;
      const m = 1 + Math.min(12, Math.ceil(Math.hypot(x1 - x0, z1 - z0) / .006)); for (let i = 0; i <= m; i++) { const x = x0 + (x1 - x0) * i / m, z = z0 + (z1 - z0) * i / m, d = Math.sqrt(x * x + z * z); let u = Math.atan2(x, z) / 6.2831853; if (u < 0) u++; const o = s * SA + (Math.round(u * SA) % SA); if (d > F[o]) F[o] = d; if (F2 && d > F2[o]) F2[o] = d; if (F3) { if (d > F3[o]) F3[o] = d; if (F4 && d > F4[o]) F4[o] = d; } } }
  }
  const at = (M, F, y, th) => { let q = cl((y - M.y0) / M.dy, 0, M.n - 1.001), u = th / 6.2831853; u = (u - Math.floor(u)) * SA; const s = q | 0, f = q - s, k = u | 0, g = u - k, a = s * SA + k % SA, b = s * SA + (k + 1) % SA; return (F[a] * (1 - g) + F[b] * g) * (1 - f) + (F[a + SA] * (1 - g) + F[b + SA] * g) * f; };
  function close(M, F) { for (let s = 0; s < M.n; s++) { const o = s * SA; let any = 0; for (let k = 0; k < SA; k++) any += F[o + k] > 0; if (!any) { if (s) F.copyWithin(o, o - SA, o); continue; } if (any < SA) for (let k = 0; k < SA; k++) if (!(F[o + k] > 0)) { let a = 1, b = 1; while (!(F[o + (k + SA - a) % SA] > 0)) a++; while (!(F[o + (k + b) % SA] > 0)) b++; F[o + k] = -(Math.abs(F[o + (k + SA - a) % SA]) * b + F[o + (k + b) % SA] * a) / (a + b); } for (let k = 0; k < SA; k++) F[o + k] = Math.abs(F[o + k]); } }
  const skirtR = (P, y, th) => P.m16 ? at(P.m16, P.m16.core, y, th) : isw117RadDir(P.core, y, th), wideR = (P, y, th) => P.m16 ? at(P.m16, P.m16.full, y, th) : isw117RadDir(P.full, y, th);
  if (typeof PEOPLE16 !== 'undefined' && PEOPLE16.take) { const t0 = PEOPLE16.take; PEOPLE16.take = function (dn, name) { const e = t0.apply(this, arguments); if (e && dn) NAMES.set(Number(dn.uid), name); return e; }; }
  /* What cloth is kept off, limb by limb (032 isw117Bodies). Until 29 Dec 2026 that was the OLD body's arms and legs also for people with a model of their own, so elbows, upper arms and knees came
     through capes, shawls and skirts (Jessie: "they either have to like fit, be baggy, or be tight, but never going through"). And cloth is a net of small flat pieces: over a round arm the middle of a
     piece lies up to 9 mm deeper than its corners, so arms and knees count as that much thicker than they are */
  const THICK = new Map([[3, .009], [4, .009], [5, .009], [6, .009], [18, .010], [20, .010], [7, .004], [8, .005], [9, .004], [10, .005]]);
  function roomy(list, K) { for (const e of list) { const g = (THICK.get(e.b) || 0) * K, B = e.P; if (!g || B.roomy16) continue; B.roomy16 = true; for (let i = 0; i < B.r.length; i++) if (B.r[i] > 0) B.r[i] += g; B.rmax += g; } return list; }
  function limbs(F, U, n, J, K) {   /* the model's own points, sorted by the bone they ride on; where two bones share a point both have it, so a bent elbow has no gap */
    const per = new Map(); for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const w = U[i * 48 + 24 + j], q = U[i * 48 + 20 + j], o = J.origins[q]; if (w < 96 || !o) continue; let L = per.get(q); if (!L) per.set(q, L = []); L.push(F[i * 12] - o[0], F[i * 12 + 1] - o[1], F[i * 12 + 2] - o[2]); }
    /* The trunk is one thing round which cloth lies, but at the ends of its bones the belly rides on one and the back on the next: half a ring, and 032 rounds the missing half out to a full one. In front of
       Avela stood 8 cm of nothing that pushed the band of his skirt out like a shelf (29 Dec 2026). So each of its bones has all of the trunk that lies as high as its own part does */
    const T = [], own = q => q < 2 || q === 11 || q === 12; for (let i = 0; i < n; i++) { let w = 0; for (let j = 0; j < 4; j++) if (own(U[i * 48 + 20 + j])) w += U[i * 48 + 24 + j]; if (w > 127) T.push(F[i * 12], F[i * 12 + 1], F[i * 12 + 2]); }
    for (const b of [0, 11, 12, 1]) { const L = per.get(b), o = J.origins[b]; if (!L || L.length < 90) continue; const y = new Float32Array(L.length / 3); for (let i = 0; i < y.length; i++) y[i] = L[i * 3 + 1]; y.sort(); const lo = y[Math.floor(y.length * .03)] + o[1], hi = y[Math.floor(y.length * .97)] + o[1], R = [];
      for (let i = 0; i < T.length; i += 3) if (T[i + 1] >= lo && T[i + 1] <= hi) R.push(T[i] - o[0], T[i + 1] - o[1], T[i + 2] - o[2]); per.set(b, R); }
    const bones = new Map(); for (const b of ISW117_BONES) { const L = per.get(b); if (!L || L.length < 90) continue; const B = isw117Slices(L, b === 0 || b === 1 || b === 11 || b === 12 || b === 2 ? 20 : 12, .028 * K, 3, 16); if (B) bones.set(b, B); }
    const list = roomy([...bones].map(([b, B]) => ({ b, P: B })), K); return list.some(e => e.b === 0) && list.some(e => e.b === 3) ? { bones, list, k0: Math.max(0, list.findIndex(e => e.b === 0)) } : null;
  }
  /* A skirt goes all the way round, so where each part of it belongs is known: its front in front of the legs, its back behind them, its sides outside, whatever the legs do. 032 pushes cloth off a leg
     to the nearest side; a thigh that came up fast was half through by the next step, and the front of the skirt was then pushed out behind it: at a run the leg stood outside a rush skirt (29 Dec 2026).
     Here a point of a skirt that a leg has reached goes out the way its own strip hangs, in the leg's own space (up over a raised thigh, on top of a calf that is kicked back). What is only beside the
     leg is left to 032, and a point far behind it too, or the fold between two knees would jump. No memory kept, nothing allocated a step. */
  const LEGS16 = new Set([7, 8, 9, 10]), SKIRT = new Set(['skirt', 'over']), HIT16 = new Float32Array(3);
  /* The same for a cape and the upper arms under it: an elbow swung back went through the hide instead of lifting it. Only the strips that hang on the arm's own side, and only from close by (6 cm): an
     arm that has come out in front of the cape stays out, and the cape hangs behind it. Forearms are left to 032: they come and go under the edge */
  const ARMS16 = new Set([3, 5]);
  /* A step asks three times for every point and once for every cell, and most of a skirt hangs nowhere near a leg: the first time round, who is within 2.5 cm of being touched is written down (`near16`, one bit a limb), and after that only those are asked */
  const NEAR = .025; let near = 0;
  function ways(pc) {   /* the way out for each strip, square to the hang of the cloth beside it */
    const C = pc.C, R = pc.R, M = pc.restM, W = new Float32Array(C * 2), r = R >> 1; for (let a = 0; a < C; a++) { const i = ((pc.closed ? (a + C - 1) % C : Math.max(0, a - 1)) * R + r) * 3, j = ((pc.closed ? (a + 1) % C : Math.min(C - 1, a + 1)) * R + r) * 3, o = (a * R + r) * 3; let x = -(M[j + 2] - M[i + 2]), z = M[j] - M[i]; const d = Math.hypot(x, z) || 1, k = x * M[o] + z * M[o + 2] < 0 ? -1 / d : 1 / d; W[a * 2] = x * k; W[a * 2 + 1] = z * k; }
    return pc.ways16 = W;
  }
  function wide(P) { const n = P.r.length / P.NS, w = new Float32Array(P.NS); for (let s = 0; s < P.NS; s++) for (let a = 0; a < n; a++) w[s] = Math.max(w[s], P.r[s * n + a]); return P.wide16 = w; }   /* how wide a limb is at each height, once */
  function outward(P, bo, B, inv, io, p, o, ux, uz, m, sc, far) {   /* 1: moved, and HIT16 holds by how much */
    const x = p[o], y0 = p[o + 1], z = p[o + 2], ly = inv[io + 1] * x + inv[io + 5] * y0 + inv[io + 9] * z + inv[io + 13]; near = 0; if (ly < P.y0 - P.dy * .3 || ly > P.y1 + P.dy * .3) { near = ly > P.y0 - P.dy * .3 - NEAR && ly < P.y1 + P.dy * .3 + NEAR ? 1 : 0; return 0; }
    let yy = (ly - P.y0) / P.dy, s = 0; yy = yy < 0 ? 0 : yy > P.NS - 1 ? P.NS - 1 : yy; if (P.NS > 1) { s = yy | 0; if (s > P.NS - 2) s = P.NS - 2; } const f = P.NS > 1 ? yy - s : 0, s1 = P.NS > 1 ? s + 1 : s, cx = P.cx[s] + (P.cx[s1] - P.cx[s]) * f, cz = P.cz[s] + (P.cz[s1] - P.cz[s]) * f;
    const dx = inv[io] * x + inv[io + 4] * y0 + inv[io + 8] * z + inv[io + 12] - cx, dz = inv[io + 2] * x + inv[io + 6] * y0 + inv[io + 10] * z + inv[io + 14] - cz, mm = m / sc, side = dx * -uz + dz * ux, along = dx * ux + dz * uz, wd = P.wide16 || wide(P), big = wd[s] + (wd[s1] - wd[s]) * f + mm;
    if (along >= big || side > big || side < -big || along < -big - far) { near = along < big + NEAR && side < big + NEAR && side > -big - NEAR && along > -big - far - NEAR ? 1 : 0; return 0; } near = 1;
    let up = Math.sqrt(Math.max(0, big * big - side * side)), R = big; for (let k = 0; k < 2; k++) { R = isw117Rad(P, ly, Math.atan2(up * uz + side * ux, up * ux - side * uz)) + mm; up = Math.sqrt(Math.max(0, R * R - side * side)); }
    if (along >= up || Math.abs(side) > R * .86) return 0;
    const g = up - along, gx = ux * g, gz = uz * g, wx = B[bo] * gx + B[bo + 8] * gz, wy = B[bo + 1] * gx + B[bo + 9] * gz, wz = B[bo + 2] * gx + B[bo + 10] * gz; p[o] += wx; p[o + 1] += wy; p[o + 2] += wz; HIT16[0] = wx; HIT16[1] = wy; HIT16[2] = wz; return 1;
  }
  function legsIn(st, pc, B, sc, cells) {
    const cape = pc.kind === 'cape', LIMB = cape ? ARMS16 : LEGS16, far = cape ? .06 : .25, L = st.P.list, S = st.sphA, inv = st.invA, W = pc.ways16 || ways(pc), p = pc.p, q = pc.q, R = pc.R, C = pc.C, m = pc.margin * sc * (cells ? .8 : 1), amax = cells && !pc.closed ? C - 1 : C, c3 = ISW117_CELL, F = pc.near16 || (pc.near16 = new Uint8Array(pc.N)), first = !cells && pc.first16 !== false; let bit = 1; if (first) { F.fill(0); pc.first16 = false; }
    for (let c = 0; c < pc.nc; c++) { const k = pc.cand[c], b = L[k].b; if (!LIMB.has(b)) continue; const I = bit, side = Math.sign(st.P.O[b][0]), off = cape ? -.4 : -.7 /* the other half of a skirt hangs on the other leg */, P = L[k].P, sx = S[k * 4], sy = S[k * 4 + 1], sz = S[k * 4 + 2], sr = S[k * 4 + 3] + m + far * sc, sr2 = sr * sr;
      for (let a = 0; a < amax; a++) { const ux = W[a * 2], uz = W[a * 2 + 1]; if (side * ux < off) continue; const a1 = a + 1 === C ? 0 : a + 1; for (let r = 1; r < (cells ? R - 1 : R); r++) { const i = a * R + r, o = i * 3;
        if (!cells) { if (!first && !(F[i] & I) || !pc.inv[i]) continue; const dx = p[o] - sx, dy = p[o + 1] - sy, dz = p[o + 2] - sz; if (dx * dx + dy * dy + dz * dz > sr2) continue; const out = outward(P, b * 16, B, inv, k * 16, p, o, ux, uz, m, sc, far); if (near) F[i] |= I; if (!out) continue; if (cape) pc.sideT[i] = 0;
          /* the push of a leg moves the cloth on; a point brought back from the wrong side is not thrown */ const d = Math.hypot(HIT16[0], HIT16[1], HIT16[2]), g = d > .02 * sc ? 1 - .02 * sc / d : 0; q[o] += HIT16[0] * g; q[o + 1] += HIT16[1] * g; q[o + 2] += HIT16[2] * g; pc.hit[i] = 1; continue; }
        /* the middle of a cell, of its upper edge and of its side: a thigh finds its way through the widest gap */
        const i1 = a1 * R + r, o1 = i1 * 3; if (!((F[i] | F[i + 1] | F[i1] | F[i1 + 1]) & I)) continue; for (let g3 = 0; g3 < 3; g3++) { const A = o, D = g3 === 0 ? o1 + 3 : g3 === 1 ? o1 : o + 3; for (let e = 0; e < 3; e++) c3[e] = g3 ? (p[A + e] + p[D + e]) * .5 : (p[o + e] + p[o + 3 + e] + p[o1 + e] + p[o1 + 3 + e]) * .25;
          const dx = c3[0] - sx, dy = c3[1] - sy, dz = c3[2] - sz; if (dx * dx + dy * dy + dz * dz > sr2) continue;
          const vx = g3 === 2 ? ux : ux + W[a1 * 2], vz = g3 === 2 ? uz : uz + W[a1 * 2 + 1], v = Math.hypot(vx, vz) || 1; if (!outward(P, b * 16, B, inv, k * 16, c3, 0, vx / v, vz / v, m, sc, far)) continue; const d = Math.hypot(HIT16[0], HIT16[1], HIT16[2]), g = d > .05 * sc ? .05 * sc / d : 1;
          for (let e = 0; e < 3; e++) { const w = HIT16[e] * g; p[A + e] += w; p[D + e] += w; if (!g3) { p[o + 3 + e] += w; p[o1 + e] += w; } } } } }
      bit <<= 1; }
  }
  /* follow() draws a skirt back towards where hips, thighs and shins together would carry it, and with a bent knee that place is inside the leg: it goes out by the same rule. 1: it was, and HIT16 is the way */
  const NOLEGS = typeof location !== 'undefined' && /[?&]legs=0/.test(location.search), AIM16 = new Float32Array(3);
  function clear(st, pc, B, sc, i) {
    const L = st.P.list, S = st.sphA, W = pc.ways16 || ways(pc), a = (i / pc.R | 0) * 2; let hx = 0, hy = 0, hz = 0, n = 0;
    for (let c = 0; c < pc.nc; c++) { const k = pc.cand[c], b = L[k].b; if (!LEGS16.has(b)) continue; const dx = AIM16[0] - S[k * 4], dy = AIM16[1] - S[k * 4 + 1], dz = AIM16[2] - S[k * 4 + 2], r = S[k * 4 + 3] + .25 * sc; if (dx * dx + dy * dy + dz * dz > r * r || !outward(L[k].P, b * 16, B, st.invA, k * 16, AIM16, 0, W[a], W[a + 1], 0, sc, .25)) continue; hx += HIT16[0]; hy += HIT16[1]; hz += HIT16[2]; n = 1; }
    if (n) { const d = Math.hypot(hx, hy, hz); if (d < 1e-5) return 0; HIT16[0] = hx / d; HIT16[1] = hy / d; HIT16[2] = hz / d; } return n;
  }
  if (typeof isw117Bodies === 'function' && !NOLEGS) { const b0 = isw117Bodies, c0 = isw117Cells, d0 = isw117Cand;
    isw117Cand = function (st, pc, sc) { pc.first16 = true; return d0.apply(this, arguments); };
    isw117Bodies = function (st, pc, B, sc) { if ((SKIRT.has(pc.kind) || pc.kind === 'cape') && pc.restM) legsIn(st, pc, B, sc, false); return b0.apply(this, arguments); };
    isw117Cells = function (st, pc, B, sc) { if ((SKIRT.has(pc.kind) || pc.kind === 'cape') && pc.restM) legsIn(st, pc, B, sc, true); return c0.apply(this, arguments); }; }
  function ownBody(name, id, P) {   /* measured once a person; only the slices are kept */
    const key = id + name; let b = OWNB.get(key); if (b) return b.core ? b : null; const e = PEOPLE16.sets.get(name); if (!e || !e.J) return null; OWNB.set(key, b = {}); if (OWNB.size > 40) OWNB.delete(OWNB.keys().next().value); const J = e.J, O = P.O;
    fetch('characters/people/' + name + '.bin').then(q => q.arrayBuffer()).then(bin => { const t = J.blocks.skin[0], n = J.blocks.skin[1] / 48 | 0, F = new Float32Array(bin, t, n * 12), U = new Uint8Array(bin, t, n * 48), V = new Float32Array(n * 3), I = new Uint8Array(n), T = new Uint16Array(bin, J.blocks.skinI[0], J.blocks.skinI[1] / 2);
      for (let i = 0; i < n; i++) { let m = 0, w = 0; for (let j = 0; j < 4; j++) { const g = U[i * 48 + 24 + j], q = U[i * 48 + 20 + j], o = J.origins[q], h = O[q]; if (g > U[i * 48 + 24 + m]) m = j; if (!g || !o || !h) continue; w += g; for (let c = 0; c < 3; c++) V[i * 3 + c] += g * (F[i * 12 + c] - o[c] + h[c]); } for (let c = 0; c < 3; c++) V[i * 3 + c] /= w || 1; I[i] = U[i * 48 + 20 + m]; }
      const M = slices(P); for (let q = 0; q < T.length; q += 3) { const a = T[q] * 3, c = T[q + 1] * 3, d = T[q + 2] * 3, j = I[T[q]], K1 = ISW117_CORE.has(j); if (!K1 && (!ISW117_ARMS.has(j) || j === 19 || j === 21)) continue; cutTri(M, M.full, K1 ? M.core : null, null, null, V[a], V[a + 1], V[a + 2], V[c], V[c + 1], V[c + 2], V[d], V[d + 1], V[d + 2]); }
      b.limb16 = limbs(F, U, n, J, P.K); Object.assign(b, M); }).catch(x => { b.bad = true; api.err = 'body ' + String(x && x.message || x); });
    return null;
  }
  /* is the outline there that a skirt or a cape of theirs is cut to? Asked before their new body is drawn (055zzz7d, dressed). Cut before that, it was cut round the old body in its old clothes, and the
     waistband stood a hand's breadth off the new one like a shelf (Avela and his brother in law, 29 Dec 2026). Asking is what fetches it; a file that doesn't come is not waited for */
  api.known = (dn, name) => { const P = on16() && name ? ISW117.prof.get(Number(dn.uid)) || HH.unseen16 && HH.unseen16.outline && HH.unseen16.outline(dn.uid) : null; if (!P || !P.m16 || P.kept16 !== 'old') return true; const b = OWNB.get(Number(dn.uid) + name); return !!(b ? b.core || b.bad : ownBody(name, Number(dn.uid), P)); };
  const measure = api.measure = function (r, dn) { try { const P = on16() && dn && ISW117.prof.get(Number(dn.uid)); if (P && r && r.v && r.stride === 16) { const V = r.v, O = P.O, M = slices(P), W = slices(P), q = new Float32Array(9);   /* M: all of it but the hair; W: its clothes alone */
    for (let t = 0; t + 2 < r.n; t += 3) { const tag = Math.round(V[t * 16 + 12]) % 32; if (tag === 2) continue; let j = 0; for (let e = 0; e < 3; e++) { const o = (t + e) * 16, b0 = Math.floor(V[o + 9] + .02), b2 = Math.round(V[o + 10]), s = V[o + 11] > .5 && b2 !== b0 && b2 >= 0 && b2 < 56, b = s ? b2 : b0, h = O[b] || O[0]; if (!e) j = b; for (let c = 0; c < 3; c++) q[e * 3 + c] = V[o + c] + (s ? V[o + 13 + c] : 0) + h[c]; }
      const K1 = ISW117_CORE.has(j); if (!K1 && (!ISW117_ARMS.has(j) || j === 19 || j === 21)) continue; const w = CLOTH.has(tag); cutTri(M, M.full, K1 ? M.core : null, w ? W.full : null, w && K1 ? W.core : null, q[0], q[1], q[2], q[3], q[4], q[5], q[6], q[7], q[8]); }
    close(M, M.core); close(M, M.full); P.m16 = M; P.wear16 = W; P.kept16 = 'old'; } if (P) roomy(P.list, P.K); } catch (x) { api.err = 'slices ' + String(x && x.message || x); } return r; };   /* also for a lead, whose body is a file of its own (055zzzzzzg) */
  HH.on('buildHuman:filter', measure, { id: 'buildHuman@cloth16', owner: 'claudeB', order: 900010 });
  /* slices measured on a body whose proportions have changed since: one row more or less, or a little higher. Read off at the same part of the body and
     brought to its size. Until 27 Dec they were copied as they were; a row too many threw, and her skirt was not drawn again (Ralena, one run in three) */
  function onto(M, src, k) { const F = M[k], G = src[k]; if (src.n === M.n && Math.abs(src.y0 - M.y0) < 1e-4 && Math.abs(src.dy - M.dy) < 1e-6) { F.set(G); return F; }
    if (k === 'core') api.fitted = (api.fitted | 0) + 1; const up = (src.n - 1.001) / Math.max(1, M.n - 1), big = M.dy / src.dy; for (let s = 0; s < M.n; s++) { const q = s * up, a = q | 0, f = q - a; for (let i = 0; i < SA; i++) F[s * SA + i] = (G[a * SA + i] * (1 - f) + G[(a + 1) * SA + i] * f) * big; } return F; }
  api.fit = dn => { try { return fitNow(dn); } catch (x) { api.err = 'fit ' + String(x && x.message || x); return ISW117.prof.get(Number(dn.uid)); } };   /* whatever goes wrong here, the clothes stay on */
  const fitNow = dn => {   /* the outline for this person as it is now */
    const id = Number(dn.uid), P = ISW117.prof.get(id), name = NAMES.get(id); if (!P || !P.m16 || P.kept16 === 'garb') return P; const g = typeof GARB16 !== 'undefined' && GARB16.body ? GARB16.body(dn) : null, b = name ? ownBody(name, id, P) : null; if (!g && (!b || P.kept16 === 'own')) return P; if (name && !b) return P;
    const M = slices(P), W = P.wear16, src = b || P.m16, wear = !g && W ? slices(P) : null; for (const k of ['core', 'full']) { onto(M, src, k); if (wear) { onto(wear, W, k); for (let i = 0; i < M[k].length; i++) if (wear[k][i] > M[k][i]) M[k][i] = wear[k][i]; } close(M, M[k]); }
    if (g) for (let s = 0; s < M.n; s++) { const y = M.y0 + s * M.dy - P.O[0][1] + g.O[1], q = (y - g.y0) / g.dy; if (q < 0 || q > g.NS - 1.01 || y < g.O[1] - .10 * P.K || y > g.O[1] + .25 * P.K) continue; const a = q | 0, f = q - a; for (let k = 0; k < SA; k++) { const u = k / SA * g.NA, c = u | 0, h = u - c, v = z => (g.r[z * g.NA + c % g.NA] * (1 - h) + g.r[z * g.NA + (c + 1) % g.NA] * h); M.core[s * SA + k] = v(a) * (1 - f) + v(a + 1) * f; } }
    const Q = Object.assign({}, P, { m16: M, kept16: g ? 'garb' : 'own' }, b && b.limb16); if (g) Q.wear16 = null; ISW117.prof.set(id, Q); return Q;
  };
  /* ---------- 3b. how a garment is cut: the shape its cloth has at rest. 032 made it, stiff and off the body; here it gets its own ---------- */
  const TAU = Math.PI * 2, wave = (th, s) => Math.sin(th * 5 + s) * .55 + Math.sin(th * 7 + s * 2.1) * .30 + Math.sin(th * 3 + s * 1.3) * .25;
  function recut(pc, P, opt) {
    const K = P.K, C = pc.C, R = pc.R, rm = pc.restM, zc = P.core.cmz, O = P.O, sp = pc.spec, over = pc.kind === 'over', id = (a, r) => (a * R + r) * 3;
    if (pc.kind === 'skirt' || over) {
      const seed = (P.sig % 97) * .13 + (over ? 5 : 0), rad = new Float32Array(C), sm = new Float32Array(C), low = new Float32Array(C), th = a => Math.atan2(rm[id(a, 0)], rm[id(a, 0) + 2] - zc), yT = O[0][1] + .078 * K, stiff = pc.mat === 'rush' || pc.mat === 'palm' ? .55 : pc.mat === 'plait' ? .6 : 1;
      /* limp hide lies on the belly, the hip bones, the buttocks, and falls straight from where they are widest: a taut string down each side of the body */
      const prof = new Float32Array(C * R), yy = (a, f) => yT + (rm[id(a, R - 1) + 1] - yT) * f;
      for (let a = 0; a < C; a++) { const n = string((y, h) => skirtR(P, y, h), th(a), yT, yy(a, 1), 0, 9); let q = 1; for (let r = 0; r < R; r++) { const y = yy(a, r / (R - 1)); while (q < n - 1 && PY[q] > y) q++; const f = cl((PY[q - 1] - y) / Math.max(1e-5, PY[q - 1] - PY[q]), 0, 1); prof[a * R + r] = PR[q - 1] + (PR[q] - PR[q - 1]) * f; } }
      for (let r = 0; r < R; r++) { const f = r / (R - 1); for (let a = 0; a < C; a++) rad[a] = low[a] = prof[a * R + r];
        /* cloth goes straight across a hollow, so it is evened out round the body but never let into it */
        for (let q = 0; q < (r ? 2 : 1); q++) { for (let a = 0; a < C; a++) { const A = pc.closed ? (a + C - 1) % C : Math.max(0, a - 1), D = pc.closed ? (a + 1) % C : Math.min(C - 1, a + 1); sm[a] = Math.max(low[a], rad[a] * .5 + (rad[A] + rad[D]) * .25); } rad.set(sm); }
        for (let a = 0; a < C; a++) { const h = th(a), o = id(a, r), y = yy(a, f), loose = cl((f - .22) / .5, 0, 1), x = rad[a] + (over ? .0085 : .0030) * K + ((sp.flare || .04) * .40 * f * f + .016 * stiff * loose * (1 + wave(h, seed))) * K;
          rm[o] = Math.sin(h) * x; rm[o + 1] = y; rm[o + 2] = zc + Math.cos(h) * x; } }
      pc.margin = -.012 * K;   /* the slices 032 pushes cloth out of are too wide: follow() keeps it outside the body instead */
    }
    if (pc.kind === 'cape' || pc.kind === 'shawl') mantle(pc, P);
    refit(pc, P); if (pc.kind === 'skirt' || over) legs(pc, P);
    /* hide has weight: it swings late, once, and rests; a stem gives at once */
    const heavy = pc.mat === 'hide' || pc.mat === 'fur'; pc.drag = heavy ? .34 : pc.mat === 'plait' ? .6 : .72; pc.damp = pc.dp16 = heavy ? .955 : .962;
  }
  /* what hangs from the shoulders: from its upper edge the cloth goes over the body as a taut string would, bridging every hollow, and
     straight down from where the body is widest. What lies on top of the shoulders is carried by them (chest and upper arm); below that it is loose */
  const HR = new Float32Array(64), HY = new Float32Array(64), PR = new Float32Array(64), PY = new Float32Array(64);
  function string(rad, th, yS, yE, off, nk) {   /* the string, into PR, PY. Returns how many corners it has */
    const n = 48; for (let i = 0; i < n; i++) { const y = yS + (yE - yS) * Math.pow(i / (n - 1), 1.25); HY[i] = y; HR[i] = Math.min(rad(y, th), nk + (yS - y) * 2.6) + off; }
    let k = 0, i = 0; PR[0] = HR[0]; PY[0] = HY[0]; for (;;) { let b = -1, m = 0; for (let j = i + 1; j < n; j++) { const q = (HR[j] - HR[i]) / (HY[i] - HY[j]); if (q > m + 1e-4) { m = q; b = j; } } if (b < 0) break; k++; PR[k] = HR[b]; PY[k] = HY[b]; i = b; } k++; PR[k] = PR[k - 1]; PY[k] = Math.min(yE, PY[k - 1] - .001); return k + 1;
  }
  function neck(P) { const K = P.K, w = P.D.neckR * 1.6; let y = O13(P) + .11 * K; for (; y > O13(P) + .035 * K; y -= .006 * K) if (Math.min(wideR(P, y, Math.PI / 2), wideR(P, y, -Math.PI / 2)) > w) break; return y; }
  const O13 = P => P.O[13][1];
  function mantle(pc, P) {
    const K = P.K, C = pc.C, R = pc.R, rm = pc.restM, zc = P.core.cmz, O = P.O, sp = pc.spec, cape = pc.kind === 'cape', fur = pc.mat === 'fur', seed = (P.sig % 89) * .17, id = (a, r) => (a * R + r) * 3, top = neck(P), T = P.D.torso, base = O[1][1], shX = P.D.shX, yE0 = cape ? isw117LenY(sp.len, P) : 0;
    const open = sp.open ?? .8, th0 = Math.PI - open * .42, gap = .5, rr = new Float32Array(C * R), yy = new Float32Array(C * R), off = (fur ? .0100 : cape ? .0085 : .0055) * K;
    /* a shawl's upper edge is a slanting ring: from the neck over the left shoulder, down under the right arm */
    const s1 = .26 * K, yc = top - .062 * K * 0 - (T * .62) * .36, sl = (T * .62) / s1;
    for (let a = 0; a < C; a++) {
      const th = cape ? -th0 + 2 * th0 * a / (C - 1) : Math.PI / 2 + gap / 2 + (TAU - gap) * a / (C - 1), h = Math.sin(th); let yS = top, len = 0;
      if (cape) { yS = top - .020 * K * (.5 - .5 * Math.cos(th)); len = -1; }
      else { yS = base + T * .22; for (let y = top; y > base + T * .22; y -= .006 * K) { const x = h * skirtR(P, y, th); if (y <= top - sl * (x + .062 * K)) { yS = y; break; } } len = (sp.len || .34) * K * (.62 + .48 * (.5 - .5 * h)); }
      const hemY = cape ? yE0 - (.03 * Math.cos(th) * (fur ? 1.4 : 1) + .03 * (isw117H(a * 3.1 + 2) - .5)) * K : yS - len, n = string((y, h) => wideR(P, y, h), th, yS, Math.min(hemY, yS - .05 * K), off, cape ? P.D.neckR * 1.55 + .012 * K : 9); let L = 0; for (let i = 1; i < n; i++) L += Math.hypot(PR[i] - PR[i - 1], PY[i] - PY[i - 1]);
      if (!cape) L = Math.min(L, len * 1.06); let seg = 1, q = 0;
      for (let r = 0; r < R; r++) { const want = L * r / (R - 1); while (seg < n - 1 && q + Math.hypot(PR[seg] - PR[seg - 1], PY[seg] - PY[seg - 1]) < want) { q += Math.hypot(PR[seg] - PR[seg - 1], PY[seg] - PY[seg - 1]); seg++; } const l = Math.hypot(PR[seg] - PR[seg - 1], PY[seg] - PY[seg - 1]) || 1, f = cl((want - q) / l, 0, 1.2); rr[a * R + r] = PR[seg - 1] + (PR[seg] - PR[seg - 1]) * f; yy[a * R + r] = PY[seg - 1] + (PY[seg] - PY[seg - 1]) * f; }
    }
    /* evened out between neighbours, never let into the body; then its folds, deeper toward the hem */
    for (let q = 0; q < 2; q++) { const o = rr.slice(), y = yy.slice(); for (let a = 0; a < C; a++) for (let r = 0; r < R; r++) { const A = Math.max(0, a - 1) * R + r, D = Math.min(C - 1, a + 1) * R + r, i = a * R + r; rr[i] = Math.max(o[i], o[i] * .5 + (o[A] + o[D]) * .25); yy[i] = y[i] * .5 + (y[A] + y[D]) * .25; } }
    pc.w16 = new Float32Array(C * R).fill(-1); pc.arm16 = new Uint8Array(C * R); pc.at3 = new Float32Array(C * R * 6);
    for (let a = 0; a < C; a++) { const th = cape ? -th0 + 2 * th0 * a / (C - 1) : Math.PI / 2 + gap / 2 + (TAU - gap) * a / (C - 1); let on = true;
      for (let r = 0; r < R; r++) { const i = a * R + r, f = r / (R - 1), o = i * 3, x = rr[i] + ((cape ? .012 : .008) * f + (cape ? .014 : .007) * f * wave(th, seed)) * K; rm[o] = Math.sin(th) * x; rm[o + 1] = yy[i]; rm[o + 2] = zc + Math.cos(th) * x;
        /* carried: while it still lies on the shoulder */
        const lies = yy[i] > O[3][1] - .045 * K; if (!lies) on = false; if (r && on) { const ax = Math.abs(rm[o]); pc.w16[i] = .95 * cl((ax - shX * .58) / (shX * .42), 0, 1); pc.arm16[i] = rm[o] < 0 === O[3][0] < 0 ? 3 : 5; pc.inv[i] = 0; const b = pc.arm16[i]; for (let k = 0; k < 3; k++) { pc.at3[i * 6 + k] = rm[o + k] - O[1][k]; pc.at3[i * 6 + 3 + k] = rm[o + k] - O[b][k]; } } } }
    pc.margin = (fur ? .008 : .002) * K;
  }
  /* a skirt goes where the legs go. Every place on it knows where hips, thighs and shins would carry it; the cloth is free to hang, swing and
     fold round that, but never ends up on the wrong side of a leg: knees that come up, a seat, a change of scene all take it along */
  function legs(pc, P) {
    const K = P.K, O = P.O, N = pc.N, rm = pc.restM, zc = P.core.cmz, G = pc.leg16 = new Float32Array(N * 24), B5 = [0, 7, 9, 8, 10], y0 = O[0][1] + .078 * K, H = y0 - rm[(pc.R - 1) * 3 + 1];
    for (let i = 0; i < N; i++) { const x = rm[i * 3], y = rm[i * 3 + 1], z = rm[i * 3 + 2], o = i * 24, t = cl((x * (O[7][0] < 0 ? -1 : 1)) / (Math.abs(O[7][0]) * .9), -1, 1), L = .5 + .5 * (t * (1.5 - .5 * t * t)), fr = cl(.5 - (z - zc) / (.10 * K), 0, 1), a = cl((O[7][1] + .03 * K - y) / (.17 * K), 0, 1) * (.38 + .62 * fr), k = cl((O[8][1] + .05 * K - y) / (.12 * K), 0, 1) * (.45 + .5 * fr), W = [1 - a, a * (1 - k) * L, a * (1 - k) * (1 - L), a * k * L, a * k * (1 - L)];
      /* a sliver under a thousandth is not worth a bone, but its share goes to the others: the bones are measured from the island's corner, and with a thousandth missing the point landed 16 cm nearer to it, 160 m away. Single points of a skirt stood out like shelves (27 Dec) */
      { let sum = 0; for (let b = 0; b < 5; b++) { if (W[b] < .0011) W[b] = 0; sum += W[b]; } for (let b = 0; b < 5; b++) W[b] /= sum; }
      for (let b = 0; b < 5; b++) { G[o + b * 4] = W[b]; for (let c = 0; c < 3; c++) G[o + b * 4 + 1 + c] = [x, y, z][c] - O[B5[b]][c]; } const l = Math.hypot(x, z - zc) || 1, v = cl((y0 - y) / H, 0, 1); G[o + 20] = x / l; G[o + 21] = (z - zc) / l; G[o + 22] = (.006 + .22 * Math.pow(v, 1.3) * (1.3 - .5 * fr)) * K; G[o + 23] = (.004 + .042 * v) * K; }
  }
  const LEG = [0, 7, 9, 8, 10];
  /* floor: where the ground is under somebody who sits on it (055zzzzzw). Then a skirt is let go further, so its own weight takes it down between the thighs and over the shins, and what reaches the ground lies on it */
  function follow(pc, B, sc, hard, floor, st) {
    const G = pc.leg16; if (!G) return; const p = pc.p, q = pc.q, low = floor !== undefined, slack = low ? 1.9 : 1;
    for (let i = 0; i < pc.N; i++) { const o = i * 24, i3 = i * 3; let x = 0, y = 0, z = 0, nx = 0, ny = 0, nz = 0; const ax = G[o + 20], az = G[o + 21];
      for (let b = 0; b < 5; b++) { const w = G[o + b * 4]; if (w < .001) continue; const m = LEG[b] * 16, u = G[o + b * 4 + 1], v = G[o + b * 4 + 2], t = G[o + b * 4 + 3]; x += w * (B[m] * u + B[m + 4] * v + B[m + 8] * t + B[m + 12]); y += w * (B[m + 1] * u + B[m + 5] * v + B[m + 9] * t + B[m + 13]); z += w * (B[m + 2] * u + B[m + 6] * v + B[m + 10] * t + B[m + 14]); nx += w * (B[m] * ax + B[m + 8] * az); ny += w * (B[m + 1] * ax + B[m + 9] * az); nz += w * (B[m + 2] * ax + B[m + 10] * az); }
      if (!pc.inv[i]) continue; let out = 0; if (st && !NOLEGS && st.invA && pc.cand) { AIM16[0] = x; AIM16[1] = y; AIM16[2] = z; if (clear(st, pc, B, sc, i)) { out = 1; x = AIM16[0]; y = AIM16[1]; z = AIM16[2]; nx = HIT16[0]; ny = HIT16[1]; nz = HIT16[2]; } } if (low && y < floor) y = floor; if (hard) { p[i3] = q[i3] = x; p[i3 + 1] = q[i3 + 1] = y; p[i3 + 2] = q[i3 + 2] = z; continue; }
      let dx = p[i3] - x, dy = p[i3 + 1] - y, dz = p[i3 + 2] - z; const l = Math.hypot(nx, ny, nz) || 1, lim = G[o + 22] * sc * slack, back = out ? Math.min(G[o + 23], .010) * sc : G[o + 23] * sc, d = Math.hypot(dx, dy, dz), was0 = dx, was1 = dy, was2 = dz;
      if (d > lim * 1.8 + .05) { p[i3] = q[i3] = x; p[i3 + 1] = q[i3 + 1] = y; p[i3 + 2] = q[i3 + 2] = z; continue; } if (d > lim) { const k = lim / d; dx *= k; dy *= k; dz *= k; }
      const s = (dx * nx + dy * ny + dz * nz) / l; if (s < -back) { const k = (-back - s) / l; dx += nx * k; dy += ny * k; dz += nz * k; }
      const ex = dx - was0, ey = dy - was1, ez = dz - was2; if (ex || ey || ez) { p[i3] += ex; p[i3 + 1] += ey; p[i3 + 2] += ez; q[i3] += ex * .9; q[i3 + 1] += ey * .9; q[i3 + 2] += ez * .9; }
      if (low && p[i3 + 1] < floor) { p[i3 + 1] = q[i3 + 1] = floor; q[i3] += (p[i3] - q[i3]) * .7; q[i3 + 2] += (p[i3 + 2] - q[i3 + 2]) * .7; } }
  }
  /* what is carried goes with the bones under it */
  function carry(pc, B) {
    const w = pc.w16, p = pc.p, q = pc.q, L = pc.at3; if (!w) return;
    for (let i = 0; i < pc.N; i++) { const s = w[i]; if (s < 0) continue; const o = i * 6, b = 16, c = pc.arm16[i] * 16, i3 = i * 3; for (let k = 0; k < 3; k++) { const x = B[b + k] * L[o] + B[b + 4 + k] * L[o + 1] + B[b + 8 + k] * L[o + 2] + B[b + 12 + k], y = s > 0 ? B[c + k] * L[o + 3] + B[c + 4 + k] * L[o + 4] + B[c + 8 + k] * L[o + 5] + B[c + 12 + k] : x; p[i3 + k] = q[i3 + k] = x + (y - x) * s; } }
  }
  api.parts = { carry, LEG };   /* for the clothes of people who sit on the ground: 055zzzzzzzh */
  function refit(pc, P) {
    /* skins with their hair on, and plaited mats, are stiff: they bend in wide curves and never crumple */
    if (pc.kind === 'cape' || pc.kind === 'shawl') { const g = pc.mat === 'plait' ? .55 : .7; for (let c = 0; c < pc.cR.length; c++) { const i = pc.cI[c * 2], j = pc.cI[c * 2 + 1], a = Math.floor(i / pc.R), b = Math.floor(j / pc.R); if (a === b && j - i === 2) pc.cK[c] = g; else if (b === a + 2) pc.cK[c] = g * .8; } }
    const rm = pc.restM, R = pc.R, Ob = P.O[pc.pinB], d3 = (i, j) => Math.hypot(rm[i * 3] - rm[j * 3], rm[i * 3 + 1] - rm[j * 3 + 1], rm[i * 3 + 2] - rm[j * 3 + 2]);
    for (let c = 0; c < pc.cR.length; c++) pc.cR[c] = d3(pc.cI[c * 2], pc.cI[c * 2 + 1]);
    for (let a = 0; a < pc.C; a++) { let l = 0; const i = a * R; for (let k = 0; k < 3; k++) pc.pinL[a * 3 + k] = rm[i * 3 + k] - Ob[k]; for (let r = 1; r < R; r++) { l += d3(i + r - 1, i + r); pc.teth[i + r] = l * 1.02; } }
  }
  const make0 = isw117MakePiece; isw117MakePiece = function (kind, spec, P, opt) { const c16 = kind === 'cape' && on16(), pc = make0.call(this, kind, spec, P, c16 ? Object.assign({}, opt, { R: Math.min(15, (opt && opt.R || 11) + 2) }) : opt); if (pc && on16() && takes(pc)) { try { recut(pc, P, opt || {}); pc.cut16 = true; } catch (e) { api.err = 'cut ' + String(e && e.message || e); } } return pc; };
  /* a hand beside a skirt never lifts it from inside: arms are not among the things that push a skirt out */
  const cand0 = isw117Cand; isw117Cand = function (st, pc, sc) { cand0.call(this, st, pc, sc); if (!pc.leg16) return; const L = st.P.list, c = pc.cand; let n = 0; for (let i = 0; i < pc.nc; i++) if (!ISW117_LIMBS.has(L[c[i]].b)) c[n++] = c[i]; pc.nc = n; };
  /* what lies over a skirt keeps clear of its folds, more the further down */
  const hull0 = isw117Hull; isw117Hull = function (pc, st) { const H = hull0.apply(this, arguments); if (H && pc.leg16) { const K = st.P.K; let m = 0; for (let s = 0; s < H.NS; s++) { const e = .013 * K * cl((H.y1 - H.y0 - s * H.dy) / (.20 * K), 0, 1); for (let k = 0; k < H.NA; k++) { const o = s * H.NA + k; H.r[o] += e; if (H.r[o] > m) m = H.r[o]; } } H.rmax = m; } return H; };
  /* the cord Aulinai and Tobin tie round the waist: 032 made it a hoop in the air; here it is on the skirt itself */
  const details0 = isw117Details; isw117Details = function (M, D, dn, age, look) { const L = look && look.L, had = L && on16() && L.cord; if (had) L.cord = 0; try { return details0.apply(this, arguments); } finally { if (had) L.cord = had; } };
  const on16 = () => api.on && S.cloth16 !== false && usable();
  /* what hangs from the sash (its own ends, a pouch) lies on whatever hangs outermost there and goes where that goes: no cloth of its own to be
     thrown about by a hand. It only swings a little after the hips. Everything here writes into the piece's own particles */
  const HP = new Float32Array(6);
  function onSkirt(host, th, t, o) {   /* a place on it: angle round, metres down as drawn. o: place, way out */
    const C = host.C, R = host.R, H = host.c16.s[2]; let u; if (host.closed) u = th / TAU * C; else { const g = host.spec.split ? .55 : 0; let w = th - (Math.PI + g / 2); w -= Math.floor(w / TAU) * TAU; u = w / (TAU - g) * (C - 1); if (u > C - 1) u = u - (C - 1) < g / 2 / TAU * C ? C - 1 : 0; }
    const y = cl(t / H, 0, 1) * (R - 1), a0 = Math.floor(u), r0 = Math.min(R - 2, Math.floor(y)), f = u - a0, g = y - r0, A = (((a0 % C) + C) % C) * R + r0, D = (host.closed ? (((a0 + 1) % C) + C) % C : Math.min(C - 1, a0 + 1)) * R + r0, p = host.p, n = host.nrm;
    for (let k = 0; k < 3; k++) { o[k] = (p[A * 3 + k] * (1 - g) + p[A * 3 + 3 + k] * g) * (1 - f) + (p[D * 3 + k] * (1 - g) + p[D * 3 + 3 + k] * g) * f; o[3 + k] = (n[A * 3 + k] * (1 - g) + n[A * 3 + 3 + k] * g) * (1 - f) + (n[D * 3 + k] * (1 - g) + n[D * 3 + 3 + k] * g) * f; }
    const l = Math.hypot(o[3], o[4], o[5]) || 1; o[3] /= l; o[4] /= l; o[5] /= l;
  }
  function drape(st, pc, sc, dt) {
    let host = null; for (const h of st.pieces) if ((h.kind === 'skirt' || h.kind === 'over') && h.c16) host = h; const d = pc.c16, p = pc.p, C = pc.C, R = pc.R; if (!host) { p.fill(0); return; }
    const K = st.P.K * sc, th = pc.th16, b = pc.b16 || (pc.b16 = new Float32Array(9)), W = d.wid, L = d.len * K, t0 = .028 * K, off = (pc.kind === 'pouch' ? .010 : .012) + host.c16.u[2] + (host.c16.sets.length && host.c16.kind === 3 ? .012 : .002);
    onSkirt(host, th, t0 + L, HP); const mx = HP[0], my = HP[1], mz = HP[2]; if (pc.fr16 !== undefined && ISW117.frame - pc.fr16 < 20 && dt < .3) { const k = Math.exp(-dt * 7), j = Math.exp(-dt * 60); let s = Math.hypot(mx - b[0], my - b[1], mz - b[2]); s = s > .3 ? 0 : 1; b[6] = b[6] * k - (mx - b[0]) * s * .35 * (1 - j); b[7] = b[7] * k; b[8] = b[8] * k - (mz - b[2]) * s * .35 * (1 - j); const l = Math.hypot(b[6], b[8]), c = .035 * sc; if (l > c) { b[6] *= c / l; b[8] *= c / l; } } else b[6] = b[7] = b[8] = 0;
    pc.fr16 = ISW117.frame; b[0] = mx; b[1] = my; b[2] = mz; const w0 = HP, wob = d.s[3];
    for (let r = 0; r < R; r++) { const f = r / (R - 1), sway = f * Math.sqrt(f);
      for (let a = 0; a < C; a++) { const x = a / (C - 1) - .5, wd = W[Math.min(W.length - 1, r)] * K, sl = d.lean * f * K; onSkirt(host, th + (x * wd + sl) / (.19 * K), t0 + L * f * (1 - .10 * x * d.cutx * f), w0);
        const nx = w0[3], nz = w0[5], out = off * sc + .004 * sc * Math.sin(f * 5 + wob) * f, s0 = b[6] * sway, s1 = b[8] * sway, dn = Math.min(0, s0 * nx + s1 * nz), o = (a * R + r) * 3;
        p[o] = w0[0] + w0[3] * out + s0 - nx * dn; p[o + 1] = w0[1] + w0[4] * out; p[o + 2] = w0[2] + w0[5] * out + s1 - nz * dn; } }
  }
  /* ---------- 5. drawing ---------- */
  const Q4 = new Float32Array(QN * 4), LG = {};
  /* the particles, as they go up: place and shade. The normals are for the wind (032) */
  function fill(pc) {
    const C = pc.C, R = pc.R, p = pc.p, N = pc.nrm, cz = pc.closed, fl = pc.flip, rw = pc.rw16, sh = pc.sh16, hit = pc.hit, same = pc.r16 === R;
    for (let a = 0; a < C; a++) { const A0 = (a + 1 < C ? a + 1 : cz ? 0 : a) * R, B0 = (a ? a - 1 : cz ? C - 1 : 0) * R, I0 = a * R;
      for (let r = 0; r < R; r++) { const i = I0 + r, i3 = i * 3, A = (A0 + r) * 3, B = (B0 + r) * 3, U = (r + 1 < R ? i + 1 : i) * 3, D = (r ? i - 1 : i) * 3;
        const ux = p[A] - p[B], uy = p[A + 1] - p[B + 1], uz = p[A + 2] - p[B + 2], vx = p[U] - p[D], vy = p[U + 1] - p[D + 1], vz = p[U + 2] - p[D + 2]; let nx = vy * uz - vz * uy, ny = vz * ux - vx * uz, nz = vx * uy - vy * ux; const l = fl / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1); N[i3] = nx * l; N[i3 + 1] = ny * l; N[i3 + 2] = nz * l;
        const w = Math.sqrt(ux * ux + uy * uy + uz * uz) * rw[i], t = (.62 + .38 * cl((w - .45) * 2, 0, 1)) * (1 - .22 * hit[i]); sh[i] += (t - sh[i]) * .12;
        if (same) { const o = i * 4; Q4[o] = p[i3]; Q4[o + 1] = p[i3 + 1]; Q4[o + 2] = p[i3 + 2]; Q4[o + 3] = sh[i]; } } }
    if (!same) { const R2 = pc.r16; for (let a = 0; a < C; a++) for (let r = 0; r < R2; r++) { const f = r / (R2 - 1) * (R - 1), r0 = Math.min(R - 2, Math.floor(f)), k = f - r0, i = a * R + r0, o = (a * R2 + r) * 4; for (let c = 0; c < 3; c++) Q4[o + c] = p[i * 3 + c] + (p[i * 3 + 3 + c] - p[i * 3 + c]) * k; Q4[o + 3] = sh[i] + (sh[i + 1] - sh[i]) * k; } }
  }
  const people = new WeakMap(), read = (hp, k) => hp && hp.u[k] ? Number(gl.getUniform(hp.p, hp.u[k])) || 0 : 0;
  function put(G, a) { gl.bindBuffer(gl.ARRAY_BUFFER, G.vb); gl.vertexAttribPointer(a.aA, 4, gl.FLOAT, false, 32, 0); gl.vertexAttribPointer(a.aB, 4, gl.FLOAT, false, 32, 16); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, G.ib); }
  const count = (n, v) => { ISW117.stat.draws++; api.draws++; api.verts += v; api.tris += n / 3; };
  function pieces(st, look, dn, age, x, y, z, L, B, dist, cine, opts) {
    const pr = program(); if (!pr) return false; const u = pr.u, a = pr.a, S3 = shapes(), sx = Math.hypot(B[0], B[1], B[2]) || 1, sy = Math.hypot(B[4], B[5], B[6]) || sx, vp = L.vp || mVP;
    let M = people.get(dn); if (!M) { M = { n: 0, wet: 0, dirt: 0, blood: 0, rain: 0 }; people.set(dn, M); }
    if ((M.n++ & 15) === 0) { M.wet = read(HU.prog, 'uBathWet'); M.dirt = read(HU.prog, 'uDirt'); M.blood = read(HU.prog, 'uBlood'); }
    M.rain = cl(M.rain + (typeof WX !== 'undefined' && WX && WX.r > .25 && !(L && L.vp === mIn) ? .004 : -.0009), 0, 1); const wet = Math.max(M.wet, M.rain * .9);
    const Z = HH.bySize16, pz = Z && Z.on ? Z.point(vp, dist) : 0, lo = low(), plain = pz > 0 && pz > Z.cloth,
      lod = cine ? plain ? pz > Z.sheet ? 2 : 1 : 0 : dist > (lo ? 9 : 17) ? 2 : plain || dist > (lo ? 1.6 : 5.2) || (st.tier || 0) > 0 && dist > 2.4 ? 1 : 0; st.lod16 = lod;   /* in a scene by size alone; outside one never more than there was before */
    const lean = cine && lod === 1 && pz > 0 && pz < Z.stems;   /* on a phone, in a scene, in between: as many stems as close by, each bent in fewer places */
    LS._pr = pr; gl.useProgram(pr.p); gl.uniformMatrix4fv(u.uVP, false, vp); gl.uniform3f(u.uCam, camEx, camEy, camEz); LS.lamp(u, L); gl.uniform4f(u.uKb, wet, M.dirt, M.blood, y); if (u.uRag16) { const q = dn.cann && typeof GARB16 !== 'undefined' && GARB16.rag ? GARB16.rag(dn) : null; if (q) gl.uniform4fv(u.uRag16, q); else gl.uniform4f(u.uRag16, 0, 0, 0, 0); } gl.uniform1f(u.uKa, L.a ?? 1);
    const px = 2 / (Math.hypot(vp[1], vp[5], vp[9]) * (gl.drawingBufferHeight || 720)), bl = gl.isEnabled(gl.BLEND), cull = gl.isEnabled(gl.CULL_FACE), eb = gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING); if (!bl) gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); if (cull) gl.disable(gl.CULL_FACE);
    api.bind(pr); enableAttrs(a.aA, a.aB);
    const shift = age < 13 && typeof GARB16 !== 'undefined' && !!GARB16.covers && GARB16.covers(dn);   /* a small child's shift reaches the knee: no skirt over it */
    for (const pc of st.pieces) {
      if (shift && pc.pinB === 0) continue; if (!takes(pc) || look.rag && (pc.kind === 'pouch' || pc.kind === 'tie')) continue; const d = pc.c16 && pc.t16 === (look.rag ? 1 : 0) ? pc.c16 : describe(pc, look, sx, sy, Number(dn.uid) || 7);
      if (d.small) { if (lod === 2 && dist > 26) continue; if (pc.at16 !== st.f) { drape(st, pc, sx, pc.at16 === undefined ? 1 : st.dt16 || .016); pc.at16 = st.f; } } fill(pc); gl.uniform4fv(u['uQ[0]'], Q4.length === pc.C * pc.r16 * 4 ? Q4 : Q4.subarray(0, pc.C * pc.r16 * 4));
      try { isw117Uniforms(pr, pc, look, dn, age); if (u.uJb && pc.g16) gl.uniform3f(u.uJb, pc.g16.top, pc.g16.end - pc.g16.top, d.u[1]); } catch (_) {}
      gl.uniform4f(u.uJg, pc.C, pc.r16, pc.closed ? 1 : 0, 0); f4(u.uJs, d.s); gl.uniform4f(u.uJu, d.u[0], d.u[1], d.u[2], pc.flip); f4(u.uJf, d.f); f4(u.uJe, d.e); gl.uniform1f(u.uNr, pc.kind === 'cape' || pc.kind === 'shawl' ? .024 : .012);/* how far in front of what it touches it counts, when it is asked which of the two is seen: over shoulders and arms more, beside hands less */ gl.uniform4f(u.uJx, d.x[0], d.x[1], d.x[2], px); gl.uniform4f(u.uJk, d.kind, d.inn, pc.kind === 'skirt' && look.L && look.L.cord ? 2 : 0, d.band); f4(u.uKl, d.look); gl.uniform3fv(u.uK0, d.c0); gl.uniform3fv(u.uK1, d.c1); gl.uniform3fv(u.uK2, d.c2); gl.uniform3fv(u.uKi, d.ci);
      const G = d.small ? lod ? S3.bitFar : S3.bit : lod === 0 ? S3.near : lod === 1 ? S3.mid : S3.far; put(G, a); gl.drawElements(gl.TRIANGLES, G.n, gl.UNSIGNED_SHORT, 0); count(G.n, G.nv);
      if (lod < 2) for (const q of d.sets) { const T = lean ? S3.stemLean : lod ? S3.stemMid : S3.stem, n = Math.floor(T.count * q.n), from = Math.floor(T.count * (q.from || 0)); put(T, a); gl.uniform4f(u.uJg, pc.C, pc.r16, pc.closed ? 1 : 0, 1); gl.uniform4f(u.uJk, q.kind, q.kind, 1, 0); f4(u.uJt, q.t); gl.uniform4f(u.uJw, q.w[0] * (lod && !lean ? 1.7 : 1), q.w[1], q.w[2], q.w[3]);
        gl.drawElements(gl.TRIANGLES, n * T.per, gl.UNSIGNED_SHORT, from * T.per * 2); count(n * T.per, n * T.pv); }
    }
    api.unbind(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, eb); if (cull) gl.enable(gl.CULL_FACE); if (!bl) gl.disable(gl.BLEND); return true;
  }
  /* a person's hanging clothes: 032's own order of things, with what is ours drawn here and the rest (hair, brocade, wool) by 032 */
  const draw0 = isw117Draw, NO = {};
  function ready16(st) { let n = 0, sk = null; for (const pc of st.pieces) { pc.K16 = st.P.K; if (pc.kind === 'tie') { pc.no16 = n++; pc.th16 = pc.no16 ? -2.62 : -2.45; } if (pc.kind === 'pouch') pc.th16 = 2.2; if (pc.kind === 'skirt') sk = pc; if (pc.kind === 'over' && sk) sk.und16 = true; } st.sim16 = st.pieces.filter(pc => !(takes(pc) && (pc.kind === 'tie' || pc.kind === 'pouch'))); }
  isw117Draw = function (dn, age, ok, eff, x, y, z, yaw, anim, mvf, t, opts, L) {
    { const w = on16(), id = Number(dn.uid), k = opts && opts.pose117 ? id + ':act' : id, o = ISW117.st.get(k); if (o && o.on16 !== undefined && o.on16 !== w) o.dirty = true; if (!w) { const q = draw0.apply(this, arguments), n = ISW117.st.get(k); if (n) n.on16 = w; return q; } }
    if (S.cloth117 === false || !L || !L.vp) return; opts = opts || NO; let look = isw117LookOf(dn, age); if (!look) return; if (opts.pale) look = Object.assign({}, look, { rag: 1 });
    const P = api.fit(dn); if (!P) return; const st = isw117State(dn, look, P, !!opts.pose117); if (!st.pieces.length) return; if (!st.sim16) { ready16(st); st.on16 = true; }
    const t0 = performance.now(), B = HU.bones; if (!B || B.length < 896) return;
    const dist = Math.hypot(x - camEx, z - camEz), q0 = (S.quality ?? 1) === 0 || !!window.EsmaruPerf131?.enabled(); st.dist = dist;
    const cine = !!(opts.cine69 || opts.viewmodel63); let lod = dist > (q0 ? 18 : 34) ? 2 : (st.tier || 0) >= 1 || dist > (q0 ? 10 : 16) ? 1 : 0; if (cine) lod = 0;
    const Z = HH.bySize16, pz = Z && Z.on && !opts.viewmodel63 ? Z.point(L.vp, dist) : 0;
    if (pz && pz > Z.sim) lod = pz > Z.lies ? 2 : Math.max(1, lod);
    const lap = typeof SUPPERMAT16 !== 'undefined' ? SUPPERMAT16.lap(dn, B) : null; st.sat16 = !!lap;   /* sitting on the ground (055zzzzzw): a skirt goes by thighs that are swung but not twisted, and what is long goes into the ground instead of standing up on it */
    const half = ((!cine && (st.tier || 0) >= 2) || (pz && pz > Z.turns)) && (ISW117.frame & 1) === (st.uid & 1); st.ground = lap ? y - .9 : y; st.seen = t0;
    const due = (st.f !== ISW117.frame && !half) || t0 - (st.tStep || 0) > 55;
    if ((pz && half) || st.offsetX16 || st.offsetY16 || st.offsetZ16) carryBetweenSteps(st, B, due);
    if (due) {
      const dt = st.tStep ? Math.min(.6, (t0 - st.tStep) / 1000) : 1 / 60; st.tStep = t0; st.f = ISW117.frame; const ts = performance.now(), Q = typeof STILLCLOTH16 !== 'undefined' && STILLCLOTH16.step ? STILLCLOTH16 : null; try { if (Q && !lap && st.calm16) Q.leave(st);
      if (Q && lap && Q.step(st, B, lap, lod, y, age < 13 && typeof GARB16 !== 'undefined' && !!GARB16.covers && GARB16.covers(dn))) st.dt16 = dt;   /* somebody who sits on the ground: 055zzzzzzzh */
      else { isw118Gather(st, Number(dn.uid), x, z); const all = st.pieces; st.pieces = st.sim16; { const M = people.get(dn), w = M ? Math.max(M.wet, M.rain * .9) : 0; for (const pc of all) { carry(pc, B); if (pc.dp16) pc.damp = pc.dp16 * (1 - .035 * w); } } try { isw117Step(st, B, dt, lod, null); } finally { st.pieces = all; const sc = Math.hypot(B[0], B[1], B[2]) || 1; for (const pc of all) { carry(pc, B); follow(pc, lap || B, sc, lod >= 2 || !st.init && !lap, lap ? y + .022 : undefined, lod < 2 && !lap ? st : null); } } st.dt16 = dt; } } catch (err) { ISW117.stat.err = String(err && err.message || err); return; }
      ISW117.stat.simMs = (ISW117.stat.simMs || 0) + performance.now() - ts; ISW117.stat.steps = (ISW117.stat.steps || 0) + 1; if (!st.init) { for (const pc of st.pieces) isw117Orient(pc, B); st.init = true; }
    }
    let ours = 0, theirs = 0; for (const pc of st.pieces) if (takes(pc)) ours++; else theirs++;
    if (theirs) old(st, look, dn, age, x, z, L, B, dist, q0, lod);
    if (ours) try { if (!pieces(st, look, dn, age, x, y, z, L, B, dist, cine, opts)) { api.on = false; } } catch (e) { api.err = String(e && e.stack || e).slice(0, 500); api.on = false; api.unbind(); }
    ISW117.shadowQ.push(st);
    try { const hp = huProg(), m = meshFor(dn, age, ok, eff); gl.useProgram(hp.p); enableAttrs(hp.a.aPos, hp.a.aNor, hp.a.aCol, hp.a.aB, hp.a.aJ, hp.a.aO); gl.bindBuffer(gl.ARRAY_BUFFER, m.buf);
      gl.vertexAttribPointer(hp.a.aPos, 3, gl.FLOAT, false, 64, 0); gl.vertexAttribPointer(hp.a.aNor, 3, gl.FLOAT, false, 64, 12); gl.vertexAttribPointer(hp.a.aCol, 3, gl.FLOAT, false, 64, 24); gl.vertexAttribPointer(hp.a.aB, 1, gl.FLOAT, false, 64, 36); gl.vertexAttribPointer(hp.a.aJ, 3, gl.FLOAT, false, 64, 40); gl.vertexAttribPointer(hp.a.aO, 3, gl.FLOAT, false, 64, 52); } catch (_) {}
    const ms = performance.now() - t0; ISW117.stat.ms += ms; api.ms += ms; api.last = dn.castId || dn.uid;
  };
  // On a skipped step the cloth follows the hips. Apply only the difference from the
  // previous draw and undo it before simulation, so the offset never becomes velocity.
  function carryBetweenSteps(st, B, due) {
    let x = 0, y = 0, z = 0;
    if (!due && st.f !== ISW117.frame && st.init && st.last && !st.sat16) {
      x = B[12] - st.last[0]; y = B[13] - st.last[1]; z = B[14] - st.last[2];
      if (x*x + y*y + z*z > .16) x = y = z = 0;
    }
    const dx = x - (st.offsetX16 || 0), dy = y - (st.offsetY16 || 0), dz = z - (st.offsetZ16 || 0);
    if (!dx && !dy && !dz) return;
    st.offsetX16 = x; st.offsetY16 = y; st.offsetZ16 = z;
    for (const pc of st.sim16) {
      const p = pc.p;
      for (let i = 0; i < pc.N * 3; i += 3) { p[i] += dx; p[i+1] += dy; p[i+2] += dz; }
    }
  }
  /* what is not ours, as 032 draws it */
  function old(st, look, dn, age, x, z, L, B, dist, q0, lod) {
    const pr = isw117Prog(); if (!pr) return; const u = pr.u, a = pr.a, sc = Math.hypot(B[0], B[1], B[2]) || 1; gl.useProgram(pr.p); gl.uniformMatrix4fv(u.uVP, false, L.vp); gl.uniform3f(u.uCam, camEx, camEy, camEz);
    gl.uniform3fv(u.uSkyCol, L.sc); gl.uniform1f(u.uSkyLevel, L.lvl); gl.uniform1f(u.uAmb, L.amb); gl.uniform1f(u.uSunF, L.sunF); gl.uniform1f(u.uBL, L.bl); gl.uniform1f(u.uA, L.a ?? 1); try { bodyLightU(pr, x, z, L); } catch (_) {} setFogU(pr, L.fogNear, L.fogFar, L.fogCol);
    const cull = gl.isEnabled(gl.CULL_FACE); if (cull) gl.disable(gl.CULL_FACE); enableAttrs(a.aPos, a.aNor, a.aUV, a.aK, a.aT); const shells = !q0 && lod === 0 && dist < 12;
    for (const pc of st.pieces) { if (takes(pc)) continue; isw117Size(pc, sc); isw117Fill(pc, sc); isw117Buffers(pc);
      gl.vertexAttribPointer(a.aPos, 3, gl.FLOAT, false, 52, 0); gl.vertexAttribPointer(a.aNor, 3, gl.FLOAT, false, 52, 12); gl.vertexAttribPointer(a.aUV, 2, gl.FLOAT, false, 52, 24); gl.vertexAttribPointer(a.aK, 2, gl.FLOAT, false, 52, 32); if (a.aT !== undefined && a.aT >= 0) gl.vertexAttribPointer(a.aT, 3, gl.FLOAT, false, 52, 40);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, pc.ib); isw117Uniforms(pr, pc, look, dn, age); if (u.uShell) gl.uniform1f(u.uShell, 0); if (u.uSh) gl.uniform1f(u.uSh, 0); gl.drawElements(gl.TRIANGLES, pc.ni, gl.UNSIGNED_SHORT, 0); ISW117.stat.draws++;
      if (shells && pc.mat === 'hair') { gl.uniform1f(u.uShell, .005 * sc); gl.uniform1f(u.uSh, 1); gl.drawElements(gl.TRIANGLES, pc.ni, gl.UNSIGNED_SHORT, 0); ISW117.stat.draws++; } }
    if (cull) gl.enable(gl.CULL_FACE);
  }
  /* their shadows: the same sheet, coarser, straight into the sun's map */
  const shadow0 = isw117Shadow, seen = new Set();
  isw117Shadow = function (M) {
    if (!api.on || S.cloth16 === false || !usable() || typeof L116 === 'undefined' || !L116.PK) return shadow0.apply(this, arguments); const Q = ISW117.shadowPrev || ISW117.shadowQ; if (!Q || !Q.length) return;
    if (!dprog) { try { dprog = L116.mk0(VS(true), L116.PK); } catch (e) { dprog = { p: null }; api.err = 'cloth shadow ' + String(e && e.message || e).slice(0, 300); } } const dp = L116.dprog; seen.clear(); let mode = 0;
    for (const st of Q) { if (seen.has(st)) continue; seen.add(st);
      for (const pc of st.pieces) {
        if (pc.c16 && takes(pc)) { if (!dprog.p || pc.kind === 'tie') continue; const u = dprog.u, a = dprog.a, d = pc.c16; if (mode !== 1) { mode = 1; gl.useProgram(dprog.p); enableAttrs(a.aA, a.aB); gl.uniformMatrix4fv(u.uL, false, M); }
          fill(pc); gl.uniform4fv(u['uQ[0]'], Q4.subarray(0, pc.C * pc.r16 * 4)); gl.uniform4f(u.uJg, pc.C, pc.r16, pc.closed ? 1 : 0, 0); f4(u.uJs, d.s); gl.uniform4f(u.uJu, d.u[0], d.u[1], d.u[2], pc.flip); f4(u.uJf, d.f); f4(u.uJe, d.e); if (u.uJx) f4(u.uJx, d.x);
          const G = d.small ? SH.bitFar : (st.lod16 || 0) < 2 ? SH.mid : SH.far; put(G, a); gl.drawElements(gl.TRIANGLES, G.n, gl.UNSIGNED_SHORT, 0); }
        else { if (!pc.vb || !pc.ib || !gl.isBuffer(pc.vb) || !gl.isBuffer(pc.ib) || pc.kind === 'tie') continue; if (mode !== 2) { mode = 2; gl.useProgram(dp.p); enableAttrs(dp.a.aPos); gl.uniformMatrix4fv(dp.u.uL, false, M); }
          gl.bindBuffer(gl.ARRAY_BUFFER, pc.vb); gl.vertexAttribPointer(dp.a.aPos, 3, gl.FLOAT, false, 52, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, pc.ib); gl.drawElements(gl.TRIANGLES, pc.ni, gl.UNSIGNED_SHORT, 0); } } }
  };
  HH.on('render:before', function () { api.lastMs = api.ms; api.lastDraws = api.draws; api.lastVerts = api.verts; api.lastTris = api.tris; api.ms = api.draws = api.verts = api.tris = 0; }, { id: 'render@cloth16', owner: 'claudeB', order: 8, stage: 'render#light116' });
  api.tris = 0; api.usable = usable; api.people = people; load();
  if (typeof window !== 'undefined') window.CLOTH16 = api; return api;
})();
