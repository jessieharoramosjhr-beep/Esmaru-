/* ===================== [REAL SURFACES 16] BEGIN · owner claudeA · HH.surf16 =====================
   Jessie, 23 Dec 2026: "I'm thinking leveling up the plants, and homes, also the stones, the sky, and the grass and sand,
   as well as water, I'm going for realism" ... "remember realism, and smart illusions" ... "Also the cliffs and stones and
   natural terrains also need a level up, they need realism as well" ... "Remember it's black sand".

   What it does: draws four small surfaces ONCE, on the graphics chip, and lets every rock, wall, beach, path, roof, field
   and wave on the island use them. Nothing is downloaded and nothing is drawn again per frame.
     rock   weathered basalt: broken facets, gas-bubble pits, straight cracks that meet in threes, two sorts of lichen
     soft   sand and earth: trodden lumps, clods and grains
     turf   short grass seen from above: real blades lying over one another, living and dead
     wave   the sea's skin: seventy wavelets of every size running mostly with the wind, and a lace of foam
   Each is one RGBA picture that tiles without a seam:
     red, green   the slope of the surface (which way it leans), so the sun and the fire catch it
     blue         how light or dark it is (rock and soft), how high in the sward (turf), how high the wave stands (wave)
     alpha        how open it is: 1 on the surface, 0 down a crack (rock, soft); which blades are dead (turf); how thick the
                  foam lies (wave)

   Why this way (the cheap illusion): the ground shader used to work out dozens of layers of noise for every pixel of every
   frame and still read as painted. One lookup of a baked picture costs a phone less than one of those layers, and it carries
   true relief. Sources and what is a guess: docs/VILLAGE-REALISM.md.
     [S] Tenerife's beach sand is basalt crumbs, clinopyroxene, olivine and a little magnetite, 0.25 to 0.4 mm.
     [S] Canary basalt is vesicular: full of gas-bubble holes.  [G] The size and number of the pits here.

   Used by: 038 (the ground shader), 055zzzzz1 (the round houses, boulders and loose stones), 055zzzzz2 (the sea).
   Picture slots: 2, 3 and 8, and 4 for the sea while the ground and the water are drawn (the houses and people take 4 after). The character meshes (055zt, 055zv) borrow slots 0 to 2 and put them back; 055zs uses 3 for
   one still, so all three are bound again at the start of every frame. */
const SURF16 = { N: 0, ok: false, err: null, tex: {}, unit: { rock: 8, soft: 2, turf: 3, wave: 4 }, ms: 0 };
const SURF16_NOISE = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 vU;
float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
vec2 h2(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
/* every lattice wraps at P cells, so the picture tiles */
float gn(vec2 u,float P,float s){vec2 x=u*P,i=floor(x),f=fract(x),w=f*f*f*(f*(f*6.-15.)+10.);vec2 a=mod(i,P),b=mod(i+1.,P);
 vec2 g0=h2(a+s)*2.-1.,g1=h2(vec2(b.x,a.y)+s)*2.-1.,g2=h2(vec2(a.x,b.y)+s)*2.-1.,g3=h2(b+s)*2.-1.;
 return mix(mix(dot(g0,f),dot(g1,f-vec2(1.,0.)),w.x),mix(dot(g2,f-vec2(0.,1.)),dot(g3,f-1.),w.x),w.y)*1.7;}
/* broken faces: each cell is a flat piece leaning its own way, edges worn a little round */
float facet(vec2 u,float P,float s,float k){vec2 x=u*P,i=floor(x),f=fract(x);float a=0.,b=0.;
 for(int y=-1;y<=1;y++)for(int X=-1;X<=1;X++){vec2 g=vec2(float(X),float(y)),c=mod(i+g,P);vec2 o=h2(c+s),d=f-g-o;vec2 t=h2(c+s+31.)*2.-1.;float w=exp(-k*dot(d,d));a+=w*(dot(t,d)*.75+(h1(c+s+57.)-.5)*.8);b+=w;}return a/b;}
/* gas-bubble holes: x how deep, y how near the rim */
vec2 pit(vec2 u,float P,float s,float on){vec2 x=u*P,i=floor(x),f=fract(x);float best=0.,rim=0.;
 for(int y=-1;y<=1;y++)for(int X=-1;X<=1;X++){vec2 g=vec2(float(X),float(y)),c=mod(i+g,P);float r=h1(c+s+11.);if(r>on)continue;vec2 o=h2(c+s)*.7+.15,d=f-g-o;d*=mat2(.9,.44,-.44,.9);d.x*=1.+.5*h1(c+s+5.);
  float R=.12+.3*r/on*h1(c+s+3.);float l=length(d);best=max(best,1.-smoothstep(R*.45,R,l));rim=max(rim,(1.-smoothstep(R,R*1.4,l))*smoothstep(R*.8,R,l));}return vec2(best,rim);}
`;
/* pass one: height in 16 bits (red, green), tone (blue), openness (alpha) */
const SURF16_ROCK = SURF16_NOISE + `
/* cracks: the straight edges between cells, meeting three at a time, the way cooling rock breaks. How far this point is from the nearest, in tile
   widths. They were the zero lines of a smooth noise first, and close up those read as black worms */
float crk(vec2 u,float P,float s){vec2 x=u*P,i=floor(x),f=fract(x),m=vec2(0.),r0=vec2(0.);float d0=9.;
 for(int y=-1;y<=1;y++)for(int X=-1;X<=1;X++){vec2 g=vec2(float(X),float(y)),r=g+h2(mod(i+g,P)+s)*.86+.07-f;float d=dot(r,r);if(d<d0){d0=d;m=g;r0=r;}}
 d0=9.;for(int y=-2;y<=2;y++)for(int X=-2;X<=2;X++){vec2 g=m+vec2(float(X),float(y)),r=g+h2(mod(i+g,P)+s)*.86+.07-f,e=r-r0;if(dot(e,e)>1e-4)d0=min(d0,dot(.5*(r+r0),normalize(e)));}return d0/P;}
void main(){vec2 u=vU;vec2 q=u+vec2(gn(u,5.,1.),gn(u,5.,9.))*.022+vec2(gn(u,19.,3.),gn(u,19.,4.))*.006;
 float big=gn(u,3.,11.)+.5*gn(u,6.,12.)+.25*gn(u,12.,13.);float mid=gn(u,14.,21.)+.6*gn(u,28.,22.)+.36*gn(u,56.,23.);float fine=gn(u,96.,31.)+.7*gn(u,192.,32.);float grit=gn(u,384.,41.);
 float fa=facet(q,5.,51.,20.),fb=facet(q,12.,61.,20.),fc=facet(q,29.,71.,18.);
 float zone=smoothstep(-.25,.45,gn(u,4.,81.)+.4*gn(u,9.,82.));vec2 p1=pit(q,34.,91.,.5),p2=pit(u,78.,95.,.55);float pits=max(p1.x*(.35+.65*zone),p2.x*.7*(.3+.7*zone));
 vec2 qc=u+vec2(gn(u,17.,7.),gn(u,17.,8.))*.006+vec2(gn(u,71.,9.),gn(u,71.,10.))*.0016;float c1=crk(qc,5.,101.),c2=crk(qc,12.,111.);float cm=smoothstep(.0,.3,gn(u,3.,103.)+.55*gn(u,14.,104.)),cn=smoothstep(.06,.34,gn(u,5.,113.)+.5*gn(u,21.,114.));
 float crack=max((1.-smoothstep(.0004,.0012+.0022*cm,c1))*cm,(1.-smoothstep(.0003,.0009+.0012*cn,c2))*cn*.75);
 float h=.26*big+.11*mid+.045*fine+.016*grit+.95*fa+.46*fb+.17*fc-.30*pits+.05*p1.y-.40*crack;
 float tone=.44+.05*big+.07*mid+.075*fine+.05*grit+.09*fa+.05*fb-.17*pits-.2*crack;
 /* lichen: crusts with a lobed edge, thick in some places and missing in others */
 float lz=smoothstep(-.22,.42,gn(u,3.,121.)+.35*gn(u,8.,122.));vec2 lq=u+vec2(gn(u,36.,123.),gn(u,36.,124.))*.016+vec2(gn(u,90.,125.),gn(u,90.,126.))*.005;float l1=pit(lq,9.,131.,.5).x,l2=pit(lq,24.,135.,.42).x;
 float li=smoothstep(.3,.5,max(l1,l2)*lz+.16*fine*step(.05,l1+l2));li*=(1.-.8*crack)*(1.-.7*pits);h+=.025*li;
 tone=mix(clamp(tone,0.,.68),.84+.05*fine+.05*grit,li);
 float open=clamp(1.-.85*pits-.85*crack+.10*mid+.08*fa,.06,1.);
 float H=clamp(h*.25+.5,0.,.99999);float a=floor(H*255.);gl_FragColor=vec4(a/255.,fract(H*255.),clamp(tone,0.,1.),open);}`;
const SURF16_SOFT = SURF16_NOISE + `
/* small stones and clods lying in it: x height, y which one */
vec2 clod(vec2 u,float P,float s,float on){vec2 x=u*P,i=floor(x),f=fract(x);vec2 o2=vec2(0.);
 for(int y=-1;y<=1;y++)for(int X=-1;X<=1;X++){vec2 g=vec2(float(X),float(y)),c=mod(i+g,P);float r=h1(c+s+11.);if(r>on)continue;vec2 o=h2(c+s)*.7+.15,d=f-g-o;float a=h1(c+s+7.)*6.283;d=vec2(d.x*cos(a)+d.y*sin(a),(d.y*cos(a)-d.x*sin(a))*1.35);
  float R=.13+.25*h1(c+s+3.);float l=dot(d,d)/(R*R);float z=sqrt(max(0.,1.-l));if(z>o2.x)o2=vec2(z,h1(c+s+17.));}return o2;}
void main(){vec2 u=vU;
 float lump=gn(u,5.,1.)+.6*gn(u,10.,2.)+.36*gn(u,20.,3.)+.2*gn(u,40.,4.)+.12*gn(u,80.,5.);float fine=gn(u,128.,6.)+.7*gn(u,256.,7.);float grit=h1(floor(u*1024.)+3.)-.5;
 vec2 k1=clod(u+vec2(gn(u,60.,8.),gn(u,60.,9.))*.004,24.,21.,.16),k2=clod(u,62.,25.,.3);
 float h=.34*lump+.035*fine+.012*grit+.10*k1.x+.05*k2.x;
 float tone=.47+.07*lump+.10*fine+.13*grit;tone=mix(tone,.3+.42*k1.y,.7*smoothstep(0.,.4,k1.x));tone=mix(tone,.3+.45*k2.y,.6*smoothstep(0.,.5,k2.x));
 float open=clamp(.86+.3*lump+.12*fine-.5*(1.-smoothstep(0.,.25,k1.x))*smoothstep(-.0,.0001,k1.x),.1,1.);
 float H=clamp(h*.25+.5,0.,.99999);float a=floor(H*255.);gl_FragColor=vec4(a/255.,fract(H*255.),clamp(tone,0.,1.),open);}`;
/* pass two: the slopes, from the height either side */
const SURF16_SLOPE = SURF16_NOISE + `
uniform sampler2D uH;uniform float uN,uK;float H(vec2 u){vec4 t=texture2D(uH,u);return t.r+t.g/255.;}
void main(){float e=1./uN;vec4 t=texture2D(uH,vU);vec2 d=vec2(H(vU-vec2(e,0.))-H(vU+vec2(e,0.)),H(vU-vec2(0.,e))-H(vU+vec2(0.,e)))*uN*uK;d/=sqrt(1.+dot(d,d));gl_FragColor=vec4(d*.5+.5,t.b,t.a);}`;
/* grass from above: two blades to a cell, each a tapering curved strip, the highest one wins */
const SURF16_TURF = SURF16_NOISE + `
void main(){const float P=44.;vec2 x=vU*P,i=floor(x),f=fract(x);float z=-1.;vec2 sl=vec2(0.);float hue=.5;
 for(int y=-2;y<=2;y++)for(int X=-2;X<=2;X++)for(int k=0;k<2;k++){vec2 g=vec2(float(X),float(y)),c=mod(i+g,P);float s=float(k)*37.;vec2 o=h2(c+s),r=h2(c+s+13.);float r3=h1(c+s+23.);
  float an=6.283*(gn(c/P,6.,71.)*.9+.5)+(r.x-.5)*4.4;vec2 d=vec2(cos(an),sin(an)),p=f-g-o;float L=1.1+1.25*r.y,t=dot(p,d)/L;if(t<0.||t>1.)continue;
  float w=(.085+.075*r3)*(1.-t*t*.9),q=dot(p,vec2(-d.y,d.x))-(r3-.5)*.9*t*t;float m=abs(q)/w;if(m>1.)continue;
  float zz=.16+.62*t*(.55+.45*r.x)+.2*h1(c+s+43.)-.1*m;if(zz>z){z=zz;sl=vec2(-d.y,d.x)*(q/w)*.62-d*.16;hue=h1(c+s+53.);}}
 if(z<0.){float n=gn(vU,96.,5.);gl_FragColor=vec4(.5+.12*gn(vU,60.,7.),.5+.12*gn(vU,60.,8.),.10+.07*n,.9);}
 else gl_FragColor=vec4(sl*.5+.5,clamp(z,0.,1.),hue);}`;
/* the sea's skin. Each wavelet leans the next ones over a little, so the crests are sharp and never repeat in rows; every size
   carries about the same steepness, as on real water. Foam: round holes of three sizes in a web, thick where alpha is high */
const SURF16_WAVE = SURF16_NOISE + `
float hole(vec2 u,float P,float s){vec2 x=u*P,i=floor(x),f=fract(x);float d=9.;for(int y=-1;y<=1;y++)for(int X=-1;X<=1;X++){vec2 g=vec2(float(X),float(y)),o=h2(mod(i+g,P)+s)*.8+.1;d=min(d,length(g+o-f));}return d;}
void main(){vec2 w=vU,G=vec2(0.);float H=0.,A=0.;
 for(int i=0;i<70;i++){float f=float(i),o=f/70.,r1=h1(vec2(f*1.7+.3,3.1)),r2=h1(vec2(f*2.3+.7,7.7)),r3=h1(vec2(f*3.1+.1,11.3));float an=(r1+r2-1.)*(1.+.75*o);
  vec2 k=floor(2.2*pow(2.,o*5.3)*vec2(cos(an),sin(an))+.5);if(k.x<.5&&abs(k.y)<.5)k=vec2(1.,0.);float l=length(k),p=6.28318*(dot(k,w)+r3),s=sin(p),c=cos(p),e=exp(1.5*(s-1.)),a=(1.2-.55*o)/l;
  H+=a*e;A+=a;G+=k*(a*c*e*1.5);w-=k/l*(a*c*e)*.055;}
 G*=.115;vec2 q=vU+vec2(gn(vU,5.,1.),gn(vU,5.,2.))*.035+vec2(gn(vU,17.,3.),gn(vU,17.,4.))*.012;
 float t=min(min(hole(q,7.,5.)*1.15,hole(q,17.,9.)*1.25+.12),hole(vU,43.,13.)*1.2+.26)+.16*gn(vU,4.,21.)+.06*gn(vU,90.,23.);
 gl_FragColor=vec4(clamp(G,-1.,1.)*.5+.5,clamp(H/A*2.1-.28,0.,1.),clamp(t,0.,1.));}`;
function surf16Bake() {
  const t0 = performance.now(), S16 = SURF16; S16.tried = true;
  const q = window.EsmaruPerf131?.enabled() ? 0 : S.quality ?? 1, N = S16.N = q >= 2 && !iosGpu131 ? 1024 : 512;
  const mk = typeof L116 !== 'undefined' && L116.mk0 ? L116.mk0 : mkProg;
  const VS = 'attribute vec2 aQ;varying vec2 vU;void main(){vU=aQ*.5+.5;gl_Position=vec4(aQ,0.,1.);}';
  const wasF = gl.getParameter(gl.FRAMEBUFFER_BINDING), vp = gl.getParameter(gl.VIEWPORT), wasB = gl.isEnabled(gl.BLEND), wasD = gl.isEnabled(gl.DEPTH_TEST), wasC = gl.isEnabled(gl.CULL_FACE), wasP = gl.getParameter(gl.CURRENT_PROGRAM);
  const progs = [], tex = mip => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, N, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, mip ? gl.LINEAR : gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.REPEAT]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
  const buf = gl.createBuffer(), fbo = gl.createFramebuffer(); let tmp = null;
  try {
    gl.activeTexture(gl.TEXTURE0 + S16.unit.rock); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1]), gl.STATIC_DRAW);
    gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, N, N);
    const draw = (fs, to, from, k) => { const pr = mk(VS, fs); progs.push(pr); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, to, 0);
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('framebuffer'); gl.useProgram(pr.p);
      if (from) { gl.bindTexture(gl.TEXTURE_2D, from); gl.uniform1i(pr.u.uH, S16.unit.rock); gl.uniform1f(pr.u.uN, N); gl.uniform1f(pr.u.uK, k); }
      enableAttrs(pr.a.aQ); gl.vertexAttribPointer(pr.a.aQ, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 6); };
    tmp = tex(false);
    const out = {};
    /* the last number is how strong the relief is: tile heights are 4 units tall, the slope is per tile width */
    for (const [name, fs, k] of [['rock', SURF16_ROCK, .115], ['soft', SURF16_SOFT, .1]]) { gl.bindTexture(gl.TEXTURE_2D, null); draw(fs, tmp); const t = tex(true); draw(SURF16_SLOPE, t, tmp, k); out[name] = t; }
    for (const [name, fs] of [['turf', SURF16_TURF], ['wave', SURF16_WAVE]]) { const t = tex(true); gl.bindTexture(gl.TEXTURE_2D, null); draw(fs, t); out[name] = t; }
    gl.bindFramebuffer(gl.FRAMEBUFFER, wasF);
    const an = gl.getExtension('EXT_texture_filter_anisotropic') || gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic');
    for (const k in out) { gl.bindTexture(gl.TEXTURE_2D, out[k]); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      /* ground seen at a slant would smear: a little sideways filtering keeps it sharp */
      if (an && q > 0) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(q >= 2 ? 4 : 2, gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT) || 1)); }
    S16.tex = out; S16.ok = true;
  } catch (e) { S16.err = String(e && e.message || e).slice(0, 400); S16.ok = false; try { console.warn('surf16', S16.err); } catch (_) {} }
  finally {
    gl.bindFramebuffer(gl.FRAMEBUFFER, wasF); gl.viewport(vp[0], vp[1], vp[2], vp[3]); if (tmp) gl.deleteTexture(tmp); gl.deleteFramebuffer(fbo); gl.deleteBuffer(buf);
    for (const p of progs) try { gl.deleteProgram(p.p); } catch (_) {}
    if (wasB) gl.enable(gl.BLEND); if (wasD) gl.enable(gl.DEPTH_TEST); if (wasC) gl.enable(gl.CULL_FACE); gl.useProgram(wasP); gl.activeTexture(gl.TEXTURE0);
  }
  S16.ms = +(performance.now() - t0).toFixed(1); return S16.ok;
}
function surf16Ready() { return SURF16.ok || (!SURF16.tried && surf16Bake()); }
function surf16Bind() { if (!SURF16.ok) return; for (const k in SURF16.unit) { gl.activeTexture(gl.TEXTURE0 + SURF16.unit[k]); gl.bindTexture(gl.TEXTURE_2D, SURF16.tex[k]); } gl.activeTexture(gl.TEXTURE0); }
/* point a program's surface slots at the baked pictures. Once is enough: a program keeps the numbers. */
function surf16Units(pr) { const u = pr && pr.u; if (!u || !(u.uSfR || u.uSfS || u.uSfT || u.uSfW)) return false; gl.useProgram(pr.p); if (u.uSfR) gl.uniform1i(u.uSfR, SURF16.unit.rock); if (u.uSfS) gl.uniform1i(u.uSfS, SURF16.unit.soft); if (u.uSfT) gl.uniform1i(u.uSfT, SURF16.unit.turf); if (u.uSfW) gl.uniform1i(u.uSfW, SURF16.unit.wave); return true; }
/* ---------- the shader words every user shares ----------
   sfR, sfS, sfT read a surface; sfR3 wraps the rock round a shape from three sides and gives its relief; sfRock turns that into
   the colour of weathered basalt. If the bake failed the same words give a plain, even surface, so nothing stops working. */
const SURF16_HEAD = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
#define SFQ highp
#else
#define SFQ mediump
#endif
`;
const SURF16_READ = `uniform sampler2D uSfR,uSfS,uSfT,uSfW;
vec4 sfR(SFQ vec2 p){return texture2D(uSfR,p);}
vec4 sfS(SFQ vec2 p){return texture2D(uSfS,p);}
vec4 sfT(SFQ vec2 p){return texture2D(uSfT,p);}
vec4 sfV(SFQ vec2 p){return texture2D(uSfW,p);}
`, SURF16_PLAIN = `vec4 sfR(SFQ vec2 p){return vec4(.5,.5,.45,1.);}
vec4 sfS(SFQ vec2 p){return vec4(.5,.5,.47,1.);}
vec4 sfT(SFQ vec2 p){return vec4(.5,.5,.36,.55);}
vec4 sfV(SFQ vec2 p){return vec4(.5,.5,.4,.3);}
`;
const SURF16_WORDS = `
vec3 sfW(vec3 N){vec3 a=abs(N);a*=a;a*=a;return a/(a.x+a.y+a.z);}
vec4 sfR3(SFQ vec3 q,vec3 an,out vec3 b){vec4 x=sfR(q.zy),y=sfR(q.xz),z=sfR(q.xy);
 b=vec3(0.,x.g*2.-1.,x.r*2.-1.)*an.x+vec3(y.r*2.-1.,0.,y.g*2.-1.)*an.y+vec3(z.r*2.-1.,z.g*2.-1.,0.)*an.z;return x*an.x+y*an.y+z*an.z;}
/* a grey crust, dark holes and cracks, and pale lichen, or rust-orange lichen near the salt */
vec3 sfRock(vec4 t,vec3 base,float rust){vec3 c=base*(.2+1.8*min(t.b,.7))*mix(.42,1.,t.a);return mix(c,mix(vec3(.38,.39,.33),vec3(.47,.31,.13),rust)*t.b,smoothstep(.71,.8,t.b)*.75);}
`;
function surf16Lib() { return SURF16_HEAD + (surf16Ready() ? SURF16_READ : SURF16_PLAIN) + SURF16_WORDS; }
window.SURF16 = SURF16;
/* ===================== [REAL SURFACES 16] END ===================== */
