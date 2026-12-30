/* ===================== [THE HORSE] BEGIN ===================== */
/* HORSE16 (30 Dec 2026, work sheet 91). Jessie: "Make new models for the horses in the game", "that the bodies look realistic, that it looks like it has fur, that the faces are detailed ... The eyes shouldn't look
   dead", "Research horse anatomy and then find pictures of real horses online, and then, yeah, build the models off that", "Do make a saddle for the game, but don't put it on the horse", "I want wild horses in the game.
   That you could tame."
   What: every horse the game draws (drawHorse): the wild ones, the player's, riders', carters', the dead, those in a stable. Two bodies on one mesh with 45 bones, a light riding horse and a broad cob; a coat painted
   hair by hair and lit as hair; short loose hair near; mane, forelock, tail and fetlocks in locks that hang by their weight; ten coats, dapples, a dun's stripe, socks and the white marks of a face, a horse's own by its seed.
   Saddle, blanket, girth, stirrups, bridle, bags and a carter's harness are pieces of their own: a horse is bare unless whoever draws it says what it wears, and the saddle can stand in the world by itself.
   Movement is worked out from how far the horse really went, so no hoof slides: walk (four beats), trot (diagonal pairs), canter (three beats and a moment in the air), gallop; which one goes by speed and size, the stride by
   speed and leg [S: docs/animals/HORSES.md, movement]. The hocks and stifles close together, the wrists fold forward, the fetlocks sink under the weight. Grazing, the lips find the ground by themselves. It looks at who comes,
   turns its ears one by one, blinks, rests a hind leg, swishes at flies, rears, bucks, and lies on its side when it is down.
   How it is made: tools/animals/horse (README.md there). Costs: 21,700 triangles near, 5,000 from 7 m, 1,100 from 24 m; loose hair only near. Until its files are read (asked for before a horse can be near) no horse is drawn.
   The boxes of 010 and 004 and the lofted horse of 011 are gone. */
const HORSE16 = (() => {
  const api = { ready: false, err: '', draws: 0, tris: 0, ms: 0, seen: 0 }, LS = LEADSKIN16, DIR = 'characters/animals/', der = LS.der, NB = 45, SC = 1 / 14000, KIND = ['riding', 'cob'];
  const low = () => { try { return (S.quality ?? 1) === 0 || HU.res < .7; } catch (_) { return false; } }, clock = () => api.clock != null ? api.clock : performance.now(), cl = (v, a, b) => v < a ? a : v > b ? b : v, sm = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, TAU = Math.PI * 2;
  const fail = (w, x) => { api.err = w + ': ' + String(x && x.message || x); try { console.warn('HORSE16', api.err); } catch (_) {} };
  /* ================= 1. coats ================= */
  /* two hair colours, the dark points, the pale places, the long hair (its two colours); then how strong points, pale places and soot stand; dapples, a stripe down the back, white hairs through the coat (roan).
     "at": the game's own coat number this one answers to. Which colours Castile had [S: HORSES.md, coats]; the numbers themselves are taken from photographs [G] */
  const COATS = {
    bay: { at: [.45, .28, .14], c: [[.165, .088, .050], [.37, .212, .125], [.035, .026, .024], [.58, .40, .24], [.022, .017, .016], [.085, .060, .048]], k: [1, .45, 1], d: [0, 0, 0] },
    chestnut: { at: [.62, .36, .18], c: [[.235, .122, .066], [.46, .262, .148], [.24, .115, .060], [.62, .42, .26], [.22, .105, .050], [.52, .31, .165]], k: [.4, .3, .8], d: [0, 0, 0] },
    dark: { at: [.2, .15, .12], c: [[.045, .032, .028], [.125, .086, .066], [.022, .018, .018], [.33, .21, .12], [.018, .015, .015], [.066, .054, .049]], k: [1, .40, .7], d: [0, 0, 0] },
    dapple: { at: [.72, .7, .66], c: [[.33, .33, .34], [.665, .655, .64], [.13, .13, .14], [.73, .72, .70], [.18, .18, .19], [.57, .56, .55]], k: [.75, .45, .9], d: [.85, 0, 0] },
    dun: { at: [.55, .42, .3], c: [[.40, .275, .155], [.655, .50, .335], [.070, .050, .044], [.76, .66, .50], [.040, .030, .028], [.26, .19, .13]], k: [1, .55, .6], d: [0, 1, 0] },
    grulla: { at: [.5, .45, .36], c: [[.235, .212, .190], [.46, .42, .37], [.050, .044, .043], [.62, .57, .49], [.035, .030, .030], [.20, .18, .165]], k: [1, .45, .7], d: [0, 1, 0] },
    steel: { at: [.33, .3, .28], c: [[.125, .120, .125], [.355, .345, .345], [.050, .048, .052], [.50, .48, .46], [.045, .043, .046], [.22, .215, .215]], k: [.9, .35, .8], d: [.55, 0, .35] },
    pale: { at: [.8, .76, .68], c: [[.43, .41, .385], [.665, .645, .61], [.30, .285, .27], [.72, .70, .67], [.38, .365, .345], [.65, .63, .595]], k: [.42, .3, .5], d: [.12, 0, 0] },
    seal: { at: [.32, .2, .12], c: [[.115, .062, .036], [.265, .150, .082], [.030, .023, .022], [.47, .29, .155], [.020, .016, .015], [.075, .055, .046]], k: [1, .6, .9], d: [0, 0, 0] },
    sorrel: { at: [.42, .3, .2], c: [[.28, .155, .085], [.52, .315, .185], [.27, .135, .070], [.70, .52, .35], [.36, .215, .115], [.70, .52, .34]], k: [.3, .5, .7], d: [0, 0, .12] } };
  const NAMES = Object.keys(COATS); api.coats = COATS;
  function coatOf(h) { if (COATS[h.coat16]) return h.coat16; const c = h.coat || COATS.bay.at; let n = 'bay', b = 9; for (const k of NAMES) { const a = COATS[k].at, d = (a[0] - c[0]) * (a[0] - c[0]) + (a[1] - c[1]) * (a[1] - c[1]) + (a[2] - c[2]) * (a[2] - c[2]); if (d < b) { b = d; n = k; } } return n; }
  /* which body, and how big: a height at the withers of 1.43 (cob) to 1.53 m; most horses of the time stood under 1.48 [S: HORSES.md, size]. h: how shaggy */
  const BREEDS = { cob: [1, 1, .55], palfrey: [0, .98, 0], courser: [0, 1.02, 0], destrier: [1, 1.07, .1], moor: [1, .93, 1], wildcourser: [0, .97, .35], cart: [1, 1.03, .7], rider: [0, 1, .1] };
  api.breeds = BREEDS;
  /* ================= 2. the files, a piece a picture ================= */
  let J = null, sb = null, corner = null, stb = null, tib = null, texA = null, texB = null, asked = 0, again = 0; const kb = [null, null], ib = [null, null, null], cb = [null, null], lb = [null, null], li = [[null, null], [null, null]], tb = [null, null], STR = 24;
  const frame = () => new Promise(r => { let done = false; const go = () => { if (!done) { done = true; r(); } }; requestAnimationFrame(go); setTimeout(go, 150); });
  function buf(t, data) { const keep = gl.getParameter(t === gl.ARRAY_BUFFER ? gl.ARRAY_BUFFER_BINDING : gl.ELEMENT_ARRAY_BUFFER_BINDING), b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, data, gl.STATIC_DRAW); gl.bindBuffer(t, keep); return b; }
  function texture(src) {
    const unit = gl.getParameter(gl.ACTIVE_TEXTURE); gl.activeTexture(gl.TEXTURE0); const old = gl.getParameter(gl.TEXTURE_BINDING_2D), t = gl.createTexture(), an = gl.getExtension('EXT_texture_filter_anisotropic'); let im = src;
    if (low() && src.width > 1024 && !src.pressed16) { im = document.createElement('canvas'); im.width = src.width >> 1; im.height = src.height >> 1; const c = im.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(src, 0, 0, im.width, im.height); }
    gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); if (an) gl.texParameteri(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, low() ? 2 : 8);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.bindTexture(gl.TEXTURE_2D, old); gl.activeTexture(unit); return t;
  }
  const TL = ['t_blanket', 't_saddle', 't_girth', 't_stirrup', 't_bags', 't_bridle', 't_harness', 't_stand'], TO = {};   // the pieces of tack in one list: where each begins, how long it is
  api.load = async function () {
    if (asked) return; asked = 1;
    try {
      const get = (u, k) => fetch(DIR + u).then(r => { if (!r.ok) throw new Error(u + ' ' + r.status); return r[k](); }), j = await get('horse.json', 'json'), v = '?v=' + j.v, b = await get('horse.bin' + v, 'arrayBuffer');
      const size = { shared: STR, riding: 12, cob: 12, short: 28, shortcob: 28, lriding: 36, lcob: 36, triding: 24, tcob: 24 }, at = k => size[k] ? new Uint8Array(b, j.off[k][0], j.off[k][1] * size[k]) : new Uint16Array(b, j.off[k][0], j.off[k][1]), A = gl.ARRAY_BUFFER, E = gl.ELEMENT_ARRAY_BUFFER;
      await frame(); sb = buf(A, at('shared')); for (let i = 0; i < 3; i++) { await frame(); ib[i] = buf(E, at('i' + i)); }
      for (let i = 0; i < 2; i++) { const k = KIND[i]; await frame(); kb[i] = buf(A, at(k)); await frame(); cb[i] = buf(A, at(i ? 'shortcob' : 'short')); await frame(); lb[i] = buf(A, at('l' + k)); await frame(); li[i][0] = buf(E, at('l0' + k)); li[i][1] = buf(E, at('l1' + k)); tb[i] = buf(A, at('t' + k)); }
      let n = 0; for (const k of TL) { TO[k] = [n, j.off[k][1]]; n += j.off[k][1]; } const all_ = new Uint16Array(n); for (const k of TL) all_.set(at(k), TO[k][0]); await frame(); tib = buf(E, all_); corner = buf(A, new Float32Array([-1, 0, 1, 0, -1, 1, 1, 1]));
      J = j; for (let i = 0; i < 2; i++) RIG[i] = rig(KIND[i]);
      const [a, c] = await Promise.all([ASTC1500.image(DIR + 'horse-paint.jpg' + v), ASTC1500.image(DIR + 'horse-coat.jpg' + v)]); await frame(); texA = texture(a); await frame(); texB = texture(c); for (let i = 0; i < 4; i++) { await frame(); program(i); } api.ready = PR.every(p => p && p.p);
    } catch (x) { fail('load', x); asked = 0; again = performance.now() + 5000; }   // no net for a moment: asked for again
  };
  /* ================= 3. the look ================= */
  const PR = [null, null, null, null]; let sprog = null; const S1 = SC.toFixed(10);
  const SKIN = `uniform vec4 uJ[${NB * 3}];vec4 r0,r1,r2;void jt(float j,float w){int i=int(j*3.+.5);r0+=uJ[i]*w;r1+=uJ[i+1]*w;r2+=uJ[i+2]*w;}
vec3 mv(vec3 p){return vec3(dot(r0,vec4(p,1.)),dot(r1,vec4(p,1.)),dot(r2,vec4(p,1.)));}vec3 md(vec3 p){return vec3(dot(r0.xyz,p),dot(r1.xyz,p),dot(r2.xyz,p));}
void four(vec4 j,vec4 w){r0=r1=r2=vec4(0.);jt(j.x,w.x);jt(j.y,w.y);jt(j.z,w.z);jt(j.w,w.w);}
float ub(float v){return v<0.?v*.498039+1.003922:v*.498039;}`;   // a byte 0 to 255 that was read as one of -127 to 127
  const VS = sun => `precision highp float;attribute vec4 aP,aJ,aW;${sun ? 'uniform mat4 uL;' : 'attribute vec4 aN,aF,aMa,aMb;attribute vec2 aU;uniform mat4 uVP;uniform vec3 uCam;varying vec4 vN,vT,vP,vU;varying vec3 vQ;'}
${SKIN}
void main(){four(aJ,aW);vec3 q=aP.xyz*${S1},p=mv(q);${sun ? 'gl_Position=uL*vec4(p,1.);}' : `
 vN=vec4(normalize(md(aN.xyz)),aMa.w);vT=vec4(normalize(md(aF.xyz)),aMb.x);vP=vec4(p,length(p-uCam));vU=vec4(aU,aMb.w,aMb.z);vQ=q;gl_Position=uVP*vec4(p,1.);}`}`;
  const NOISE = `float gH(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float gN(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 e=vec2(0.,1.);return mix(mix(mix(gH(i),gH(i+e.yxx),f.x),mix(gH(i+e.xyx),gH(i+e.yyx),f.x),f.y),mix(mix(gH(i+e.xxy),gH(i+e.yxy),f.x),mix(gH(i+e.xyy),gH(i+e.yyy),f.x),f.y),f.z);}`;
  /* the colour of a hair, the same for the painted hide, the loose hair and the locks. m: dark point, pale place, tone, soot. q: where on the horse, at rest */
  const TINT = `uniform vec3 uCo[6],uHd;uniform vec4 uK,uX,uMk,uSo;uniform float uWet;${NOISE}   // uCo: hair dark, hair light, points, pale, long hair dark, long hair light. uHd: the skull's joint. uK: how strong points, pale, soot, dapples. uX: stripe on the back, roan, whose it is, light skin. uMk: star, stripe, snip, how far to the side. uSo: how high the white of each leg goes
float gW=0.;
float white(vec3 q){float w=0.;
 if(uMk.x+uMk.y+uMk.z>0.&&q.z<uHd.z+.02&&q.y>.95){vec3 h=q-uHd;float s=dot(h,vec3(0.,-.7431,-.6691)),b=dot(h,vec3(0.,.6691,-.7431));if(b>-.045){float r=(gN(q*46.+uX.z)-.5)*.010+(gN(vec3(h.x*520.,s*70.,b*70.))-.5)*.0085,x=h.x+uMk.w*(.4+s)+(gN(vec3(s*9.,uX.z,1.))-.5)*.022*step(.001,uMk.y),D=-1.;
  if(uMk.x>0.)D=uMk.x-length(vec2(x,(s-.175)*.72));if(uMk.y>0.)D=max(D,min(uMk.y*(.62+.6*gN(vec3(s*14.,3.,uX.z)))-abs(x),min(s-.15,.55-s)));if(uMk.z>0.)D=max(D,uMk.z-length(vec2(h.x-.010+uMk.w*.3,(s-.515)*.8)));w=smoothstep(-.0042,.0042,D+r);}}
 if(q.y<.62&&dot(uSo,vec4(1.))>0.){float g=q.z<0.?(q.x>0.?uSo.x:uSo.y):(q.x>0.?uSo.z:uSo.w);if(g>0.)w=max(w,smoothstep(-.006,.006,g-q.y+(gN(q*24.+uX.z)-.5)*.075*step(.13,g)+(gN(q*190.)-.5)*.018));}return w;}
/* dapples: soft rounds of paler hair, each its own size, in a darker net that has no hard edge anywhere */
float dapple(vec3 q){vec3 p=q*23.+(gN(q*11.)-.5)*1.1,i=floor(p-.5);float a=0.;for(int k=0;k<8;k++){float f=float(k);vec3 c=i+vec3(mod(f,2.),mod(floor(f*.5),2.),floor(f*.25)),d=c+.5+.7*(vec3(gH(c+.3),gH(c+7.1),gH(c+13.7))-.5)-p;a=max(a,1.-dot(d,d)/(.22+.42*gH(c+21.3)));}return smoothstep(.0,.95,a+(gN(q*60.)-.5)*.35);}
vec3 tint(vec4 m,vec3 q){vec3 c=mix(uCo[0],uCo[1],m.z);c*=1.12-.45*m.w*uK.z;
 if(uK.w>0.){float a=smoothstep(.42,.80,q.y)*(1.-.75*smoothstep(1.32,1.6,q.y)),d=dapple(q);c=mix(c,mix(uCo[0]*(.74+.7*m.z),uCo[1]*(.80+.36*m.z),d),a*uK.w*.60);}
 if(uX.y>0.)c=mix(c,vec3(.80,.785,.76)*(.8+.3*m.z),uX.y*smoothstep(.52,.72,gN(q*vec3(420.,160.,260.))*.6+m.z*.45)*smoothstep(.45,.75,q.y)*(1.-.6*smoothstep(1.4,1.6,q.y)));
 c=mix(c,uCo[3]*(.76+.42*m.z),m.y*uK.y);
 if(uX.x>0.){float b=uX.x*smoothstep(.030,.016,abs(q.x)+(gN(q*60.)-.5)*.010)*smoothstep(1.05,1.2,q.y)*step(-.42,q.z);c=mix(c,uCo[2]*(.6+.9*m.z),b*.88);}
 c=mix(c,uCo[2]*(.55+m.z),m.x*uK.x);gW=white(q);return mix(c,vec3(.89,.87,.83)*(.78+.30*m.z),gW);}`;
  /* light on hair: it goes along the hair, not off a plane [S: Kajiya and Kay 1989]. A horse's summer coat is short, flat and glossy. gl: how glossy */
  const FUR = `vec3 furLit(vec3 al,vec3 n,vec3 t,vec3 v,float oc,float wet,float gs){vec3 hm=lsHem(n.y),am=hm+lsP;am=lsSide(am*am,n);vec3 su=(2.*hm+lsC)*lsC,fi=(2.*hm+lsE)*lsE;float nl=dot(n,lsD),nv=clamp(dot(n,v),0.,1.),tl=dot(t,lsD),wr=.12,d=clamp((nl+wr)/(1.+wr),0.,1.),q=clamp((dot(n,lsQ)+wr)/(1.+wr),0.,1.);
 d*=mix(1.,.70+.44*sqrt(max(0.,1.-tl*tl)),.6);vec3 l=al*(am*lsAO(oc,al)+su*(d*lsS*mix(.55,1.,oc))+fi*(q*lsU*mix(.55,1.,oc)));
 vec3 h=normalize(lsD+v);float th=dot(t,h),s=max(0.,1.-th*th),g=smoothstep(-.10,.35,nl)*lsS,nh=max(dot(n,h),0.);l+=su*(g*gs*((.010+al*.10)*pow(s,mix(16.,60.,wet))*pow(nh,mix(9.,22.,wet))*(1.5+3.4*wet)+al*.26*pow(s,6.)*nh*nh));
 vec3 R=reflect(-v,n),e=mix(lsG,lsF,smoothstep(-.2,.6,R.y));float r=pow(1.-nv,4.);l+=e*e*((.012+.10*r)*gs*oc*(1.+wet));l+=al*(r*(1.-.6*wet))*(am*oc*.5+su*(lsS*.55*smoothstep(-.6,.2,nl)*clamp(dot(-v,lsD)*.5+.5,0.,1.))+fi*(lsU*q*.4));return l;}`;
  const FS = () => `${LS.ext}precision highp float;uniform sampler2D uA,uB;uniform vec3 uCam;uniform vec4 uEy;uniform float uAlpha,uNear,uFeet,uMud;varying vec4 vN,vT,vP,vU;varying vec3 vQ;${FOGF}${LS.glsl}${TINT}${FUR}
void main(){vec3 v=normalize(uCam-vP.xyz),n=normalize(vN.xyz),t=normalize(vT.xyz-n*dot(n,vT.xyz));lsLight(0.);lsEye();float oc=clamp(vN.w,0.,1.),wet=uWet;vec3 l;
 if(vU.z>.9){   // the eye: nearly all of what shows is iris, a brown so dark it looks black in shade and glows like tea in the sun; the pupil a level oval with its dark grapes along the upper edge [S: HORSES.md, eye]; over it the wet cornea, in which sky, land and sun stand. That mirror is what makes it alive
  vec2 q=(vU.xy-.5)/.4,z=vec2(q.x*uEy.x-q.y*uEy.y,q.x*uEy.y+q.y*uEy.x);float r=length(q),a=atan(q.y,q.x),k=gN(vec3(a*9.,r*2.6,uX.z))*.55+gN(vec3(a*31.,r*2.,1.))*.45;
  vec3 c=mix(vec3(.105,.056,.032),vec3(.235,.130,.066),k*k*1.25);c=mix(c,vec3(.075,.040,.025),smoothstep(.30,.54,r));c=mix(c,vec3(.042,.030,.027),smoothstep(.56,.68,r));c=mix(c,vec3(.30,.215,.185),smoothstep(.80,.98,r)*.55);
  float gr=.030*gN(vec3(z.x*26.,2.,uX.z))*smoothstep(.0,.05,z.y),e=pow(abs(z.x)/.275,2.6)+pow(abs(z.y+gr*.5)/uEy.z,2.6),pu=smoothstep(1.16,.86,e);c=mix(c,vec3(.010,.013,.022),pu);c=mix(c,vec3(.020,.013,.010),smoothstep(.02,.0,abs(z.y-uEy.z*.90)-.022*gN(vec3(z.x*34.,9.,uX.z)))*step(abs(z.x),.17)*.9);
  vec3 al=lsLin(c),hm=lsHem(n.y)+lsP,su=(2.*lsHem(n.y)+lsC)*lsC;float up=smoothstep(.62,.10,q.y),in_=clamp(dot(normalize(n*.55-v*.45),-lsD)*.5+.5,0.,1.);
  l=al*(hm*hm*mix(.30,1.,up)+su*((clamp(dot(n,lsD)*.8+.2,0.,1.)*.8+pow(in_,3.)*.9)*lsS*mix(.35,1.,up))+(2.*lsHem(n.y)+lsE)*lsE*(clamp(dot(n,lsQ)*.8+.2,0.,1.)*lsU));
  vec3 R=reflect(-v,n);float nv=max(dot(n,v),0.),f=.030+.80*pow(1.-nv,5.),sk=smoothstep(-.04,.10,R.y+.03*(gN(vec3(R.xz*7.,1.))-.5)),li=mix(1.,.12,smoothstep(.30,.75,R.y-.15+q.y*.9));vec3 en=mix(lsG*lsG*.55,lsF*lsF*(1.05+.5*smoothstep(.5,.0,R.y)),sk)*li;
  l+=en*f*mix(.9,2.2,smoothstep(.05,.45,R.y))+lsSpec(su,n,v,.105,1.,.05,.35)*2.6;l=mix(l,l*.35,smoothstep(.52,.70,q.y)*.8);}
 else{vec3 a=texture2D(uA,vU.xy).xyz,b=texture2D(uB,vU.xy).xyz;float ho=clamp(vT.w,0.,1.),sk=b.z*(1.-ho);
  ${der ? 'if(uNear>.01){float h=b.x;vec2 ux=dFdx(vU.xy),uy=dFdy(vU.xy),dh=vec2(texture2D(uB,vU.xy+ux).x-h,texture2D(uB,vU.xy+uy).x-h);vec3 px=dFdx(vP.xyz),py=dFdy(vP.xyz),r1=cross(py,n),r2=cross(n,px);float dt=dot(px,r1);vec3 gd=sign(dt)*(dh.x*r1+dh.y*r2)*(mix(.0011,.0010,ho)*uNear)/max(abs(dt),1e-12);gd/=1.+length(gd)*1.1;n=normalize(n-gd);}' : ''}
  vec3 c=tint(vec4(a.xy*(1.-ho),a.z,b.y),vQ);vec3 kd=mix(mix(vec3(.115,.092,.088),vec3(.26,.20,.18),uX.w),vec3(.66,.47,.43),gW)*(.62+.76*a.z);c=mix(c,kd,sk);
  float sq=vQ.y<.14?max(0.,dot(vec4(vQ.z<0.?vec2(step(0.,vQ.x),step(vQ.x,0.)):vec2(0.),vQ.z<0.?vec2(0.):vec2(step(0.,vQ.x),step(vQ.x,0.))),uSo)):0.;vec3 hc=mix(vec3(.19,.158,.130),vec3(.47,.39,.29),smoothstep(.05,.10,sq))*(.45+1.1*a.z);c=mix(c,hc,ho);
  if(vU.z>.12)c=mix(c,vec3(.045,.030,.028)*(.7+.6*a.z),smoothstep(.12,.45,vU.z));
  float hh=vP.y-uFeet,mud=(1.-smoothstep(.0,.05+.32*uMud,hh+(a.z-.5)*.12))*(.30+.4*uMud);c=mix(c,vec3(.23,.20,.165)*(.6+.7*a.z),mud);c=mix(c,vec3(.40,.35,.28)*(.55+.6*a.z),uMud*.34*smoothstep(.35,.7,gN(vQ*5.+uX.z)*.7+gN(vQ*17.)*.3)*(1.-sk));
  vec3 al=lsLin(clamp(c,0.,1.));al*=mix(1.,.50,wet*(1.-.6*ho));float gap=mix(1.,.66+.44*b.x,uNear*(1.-ho)*(1.-sk));oc*=gap;   // between the hairs it is darker, as deep as the hairs stand there and no more
  if(ho>.5){vec3 hm=lsHem(n.y)+lsP,su=(2.*lsHem(n.y)+lsC)*lsC;float d=clamp((dot(n,lsD)+.08)/1.08,0.,1.);l=al*(hm*hm*lsAO(oc,al)+su*(d*lsS)+(2.*lsHem(n.y)+lsE)*lsE*(clamp(dot(n,lsQ),0.,1.)*lsU))+lsSpec(su,n,v,mix(.50,.28,wet),oc,.04,.12)*.8;}
  else{l=furLit(al,n,t,v,oc,wet,(1.-sk)*(1.-.7*mud));if(sk>.02){vec3 su=(2.*lsHem(n.y)+lsC)*lsC;float rim=vU.w*smoothstep(.36,.5,vU.z)*0.+smoothstep(.02,.4,vU.z);l+=lsSpec(su,n,v,mix(mix(.50,.24,rim),.24,wet),oc,.038,.18)*sk;}}}
 gl_FragColor=vec4(post(lsOut(l),vP.w),uAlpha);}`;
  /* the short loose hair: small blades that lie nearly flat, each cut into single hairs. They break up the outline and the shine */
  const VF = () => `precision highp float;attribute vec2 aC;attribute vec3 aP;attribute vec2 aL;attribute vec4 aN,aD,aJ,aW,aM;uniform mat4 uVP;uniform vec3 uCam;uniform vec4 uWi;uniform vec2 uFs;varying vec4 vN,vT,vP,vM;varying vec3 vQ,vE;${SKIN}
void main(){r0=r1=r2=vec4(0.);jt(aJ.x,aW.x);jt(aJ.y,aW.y);jt(aJ.z,aW.z);jt(aJ.w,max(0.,1.-aW.x-aW.y-aW.z));vec3 q=aP*${S1},p=mv(q),n=normalize(md(aN.xyz)),d=normalize(md(aD.xyz));float e=aC.y,L=aL.x*.00025*uFs.x*uFs.y,k=ub(aD.w),id=ub(aN.w);
 vec3 dr=normalize(d+n*(k*1.25*uFs.y+.02+.10*e*(id-.4)));p+=dr*(L*e)+uWi.yzw*(sin(uWi.x*(3.1+id*1.7)+id*40.+q.z*9.)*.5+.5)*(L*e*e*.4);
 vec3 v=uCam-p;float D=length(v);vec3 s=normalize(cross(dr,v)+1e-6);s=normalize(mix(s,normalize(cross(dr,n)+1e-6)*sign(dot(cross(dr,n),s)+1e-5),.45));float b=max(aL.y*.00005*uFs.x*mix(1.,.6,e),D*.0008);p+=s*(aC.x*b);
 vN=vec4(normalize(n+dr*.15*e),aW.w);vT=vec4(dr,aC.x);vP=vec4(p,D);vM=aM;vQ=q;vE=vec3(e,id,0.);gl_Position=uVP*vec4(p,1.);}`;
  const FF = () => `${LS.ext}precision highp float;uniform vec3 uCam;uniform float uAlpha;varying vec4 vN,vT,vP,vM;varying vec3 vQ,vE;${FOGF}${LS.glsl}${TINT}${FUR}
void main(){float e=vE.x,id=vE.y*255.,a=vT.w*.5+.5;a+=(sin(e*4.+id)-sin(id))*.07*e;float s=a*5.+id*.37,i=floor(s),f=abs(fract(s)-.5)*2.,r=fract(sin((i+id*7.3)*127.1+11.7)*43758.5453),px=${der ? 'fwidth(s)' : 'vP.w*.25'},len=.50+.50*r,w=(1.-e/len)*1.5;if(a<0.||a>1.||w-f<mix(0.,-.35,smoothstep(.5,1.5,px))||e>len)discard;
 vec3 v=normalize(uCam-vP.xyz),t=normalize(vT.xyz),n=normalize(vN.xyz+cross(t,v)*((r-.5)*.4));lsLight(0.);lsEye();vec4 k=vM;k.z=clamp(k.z+(r-.5)*.36+(e-.4)*.16,0.,1.);
 vec3 al=lsLin(clamp(tint(k,vQ),0.,1.))*mix(1.,.50,uWet);gl_FragColor=vec4(post(lsOut(furLit(al,n,t,v,clamp(vN.w,0.,1.)*mix(.80,1.,smoothstep(0.,.55,e)),uWet,.9)),vP.w),uAlpha);}`;
  /* the long hair: mane, forelock, tail, fetlocks, lashes, feelers. A lock keeps its root on the hide and hangs from it by its weight, whichever way the neck goes */
  const VL = () => `precision highp float;attribute vec3 aP;attribute vec2 aE;attribute vec4 aN,aD,aJ,aW,aM,aR;uniform mat4 uVP;uniform vec3 uCam;uniform vec4 uWi,uSw,uYw;uniform vec2 uFs;varying vec4 vN,vT,vP,vM;varying vec3 vQ,vE;${SKIN}
void main(){four(aJ,aW);vec3 q=aP*${S1},o=aR.xyz*${S1},p=mv(q),n=normalize(md(aN.xyz)),d=normalize(md(aD.xyz));float kd=floor(aM.z*255.+.5),e=ub(aE.y),id=ub(aN.w),fx=ub(aD.w),hg=aR.w*(1./30000.)*uSw.w;
 vec3 r=q-o,dn=aD.xyz;if(hg>0.){vec3 y=vec3(r.x*uYw.x+r.z*uYw.y,r.y,-r.x*uYw.y+r.z*uYw.x)*uFs.x,dy=normalize(vec3(dn.x*uYw.x+dn.z*uYw.y,dn.y,-dn.x*uYw.y+dn.z*uYw.x));vec3 b=mv(o);p=b+mix(p-b,y,hg);d=normalize(mix(d,dy,hg));}
 float w=sin(uWi.x*(1.7+id*1.3)+id*40.+q.y*3.)*.5+.5,w2=sin(uWi.x*(4.3+id*2.1)+id*17.+e*5.);p+=(uSw.xyz*(.6+.8*id)+uWi.yzw*(w+.25*w2))*fx;if(kd<1.5)p+=d*(e*e*(uFs.y-1.)*.10*uFs.x);
 vec3 v=uCam-p;float D=length(v);vec3 fl=normalize(cross(d,n)+1e-6),s=normalize(cross(d,v)+1e-6);s=normalize(mix(s,fl*sign(dot(fl,s)+1e-5),kd>3.5?0.:.55));float b=aM.w*.051*uFs.x*(kd>2.5?1.:uYw.z);b*=kd>3.5?1.-.8*e:mix(1.,.45,e*e);if(kd>4.5){b=max(b*.7,D*.00016)*step(D,3.4)*step(.35,id);if(b<=0.){gl_Position=vec4(2.,2.,2.,1.);return;}}else b=max(b,D*(kd>3.5?.00016:.0007));p+=s*(sign(aE.x)*b);
 vN=vec4(normalize(n+s*sign(aE.x)*.35),aM.y);vT=vec4(d,sign(aE.x));vP=vec4(p,D);vM=vec4(kd,aM.x,b,0.);vQ=kd<2.5?q:o;vE=vec3(e,id,fx);gl_Position=uVP*vec4(p,1.);}`;
  const FL = () => `${LS.ext}precision highp float;uniform vec3 uCam;uniform float uAlpha;varying vec4 vN,vT,vP,vM;varying vec3 vQ,vE;${FOGF}${LS.glsl}${TINT}${FUR}
float h1(float x){return fract(sin(x*127.1+11.7)*43758.5453);}
void main(){float e=vE.x,id=vE.y*255.,a=vT.w*.5+.5,kd=vM.x,r=.5,cv=0.;
 if(kd<3.5){float m=clamp(floor(vM.z*900.),4.,14.);a+=((sin(e*5.+id)-sin(id))*.10+(sin(e*13.+id*3.)-sin(id*3.))*.03)*e;float s=a*m+id*.37,i=floor(s),f=abs(fract(s)-.5)*2.;r=h1(i+id*7.3);float px=${der ? 'fwidth(s)' : 'vP.w*.3'},len=.70+.30*r,w=(1.-smoothstep(.55,1.,e/len)*.9)*1.35;w=mix(w,1.6*(1.-e*.35),smoothstep(.30,.95,px));if(a<0.||a>1.||w<f||e>len)discard;cv=1.-f;}
 vec3 v=normalize(uCam-vP.xyz),t=normalize(vT.xyz),n=normalize(vN.xyz);if(dot(n,v)<0.)n=normalize(n-v*dot(n,v)*1.6);n=normalize(n+cross(t,v)*((r-.5)*1.3));lsLight(0.);lsEye();
 float tn=clamp(vM.y*.55+.45*r+(e-.4)*.14,0.,1.);vec3 c=mix(uCo[4],uCo[5],tn*tn);if(kd>2.5&&kd<3.5){vec3 u=tint(vec4(uK.x*.9,.0,tn,.5),vQ);c=u;}else if(kd>3.5)c=kd>4.5?mix(vec3(.05),vec3(.55,.52,.48),step(.5,uX.w)):vec3(.022,.017,.016);else if(kd<1.5){float w=white(vec3(vQ.x*.3,vQ.y,vQ.z));c=mix(c,vec3(.86,.84,.80)*(.75+.35*tn),w*.0);}
 vec3 al=lsLin(clamp(c,0.,1.))*mix(1.,.55,uWet);float oc=clamp(vN.w,0.,1.)*mix(.72,1.,cv);gl_FragColor=vec4(post(lsOut(furLit(al,n,t,v,oc,uWet,.95)),vP.w),uAlpha);}`;
  /* saddle and harness: leather, cloth, iron, wood, rope, each worked out from where a point lies along its own piece */
  const VT = () => `precision highp float;attribute vec3 aP;attribute vec2 aO,aS;attribute vec4 aN,aJ,aW;attribute vec2 aU;uniform mat4 uVP;uniform vec3 uCam;uniform vec4 uSee;varying vec4 vN,vP,vU;varying vec3 vQ,vT;${SKIN}
void main(){four(aJ,aW);vec3 q=aP*${S1},p=mv(q);float m=aO.x;vN=vec4(normalize(md(aN.xyz)),aO.y*.00392157);vP=vec4(p,length(p-uCam));vU=vec4(aU,m,aS.y*.001);vQ=q;vT=md(vec3(1.,0.,0.));gl_Position=uVP*vec4(p,1.);if((m<.5?uSee.x:m<1.5?uSee.y:m<2.5?uSee.z:uSee.w)<.5)gl_Position=vec4(2.,2.,2.,1.);}`;
  const FT = () => `${LS.ext}precision highp float;uniform vec3 uCam,uTc[5];uniform float uAlpha,uAge,uWet;varying vec4 vN,vP,vU;varying vec3 vQ,vT;${FOGF}${LS.glsl}${NOISE}
void main(){vec3 v=normalize(uCam-vP.xyz),n=normalize(vN.xyz);if(dot(n,v)<0.&&!gl_FrontFacing)n=-n;lsLight(0.);lsEye();float m=vU.z,oc=clamp(vN.w,0.,1.),L=max(vU.w,.02),x=vU.x*L,y=vU.y,ro=.6,f0=.04,tg=.12,g1=gN(vQ*38.),g2=gN(vQ*150.),g3=gN(vQ*520.),ny=smoothstep(4.,1.2,vP.w);vec3 c,b=vec3(0.);
 if(m<.5){float wn=smoothstep(.55,.85,g1*.6+g2*.4),ed=smoothstep(.10,.0,min(y,1.-y));c=uTc[0]*(.72+.38*g1+.22*(g2-.5))*(1.-.22*ny*(g3-.5));c=mix(c,uTc[0]*1.7+.03,wn*.28*uAge+ed*.22*uAge);c=mix(c,uTc[0]*.42,smoothstep(.42,.25,oc)*.6);float st=step(abs(y-.075),.012)+step(abs(y-.925),.012);st*=step(.35,fract(x*190.))*ny*step(.03,L);c=mix(c,vec3(.52,.44,.31)*(.8+.3*g3),st*.75);ro=mix(.52,.36,wn*uAge);ro=mix(ro,.24,uWet);b=vec3(g2-.5,g3-.5,g1-.5)*.16;}
 else if(m<1.5){float s1=sin(vQ.z*1150.+vQ.x*170.),s2=sin((vQ.x+vQ.y)*980.),k=mix(.5,.5+.25*s1*s2+.25*s1,ny);c=uTc[1]*(.70+.42*k)*(.82+.36*g1);float bd=step(.055,min(vU.x,1.-vU.x))*step(min(vU.x,1.-vU.x),.085)+step(.105,min(vU.x,1.-vU.x))*step(min(vU.x,1.-vU.x),.118);c=mix(c,mix(vec3(.62,.56,.45),uTc[1]*.35,.35)*(.75+.4*k),clamp(bd,0.,1.)*.75);ro=.92;f0=.02;b=vec3(s1,s2,s1*s2)*.10*ny+(g1-.5)*.25;}
 else if(m<2.5){c=uTc[2]*(.55+.65*g2)*(.8+.3*g1);float ru=smoothstep(.55,.8,g1*.5+g2*.5);c=mix(c,vec3(.24,.115,.055)*(.7+.6*g3),ru*.45*uAge);ro=mix(.34,.70,ru*uAge);f0=.42*(1.-.7*ru*uAge);tg=.3;b=vec3(g2-.5,g3-.5,g1-.5)*.14;}
 else if(m<3.5){float gn=gN(vec3(vQ.x*30.,vQ.y*34.,vQ.z*260.)*(L>.3?vec3(1.):vec3(3.)))*.6+gN(vec3(vQ.x*90.,vQ.y*90.,vQ.z*24.))*.4;c=uTc[3]*(.62+.7*gn)*(.88+.24*g1);c=mix(c,uTc[3]*.35,smoothstep(.70,.80,gn)*.5*ny);ro=.66;b=vec3(gn-.5,0.,gn-.5)*.22;}
 else{float tw=fract(x*46.+y*2.),fb=gN(vec3(x*900.,y*40.,3.));c=uTc[4]*(.55+.55*smoothstep(.0,.35,tw)*smoothstep(1.,.65,tw))*(.8+.4*fb);ro=.95;f0=.02;b=vec3(cos(tw*6.283),0.,sin(tw*6.283))*.35*ny;}
 n=normalize(n+b*mix(.35,1.,ny));vec3 al=lsLin(clamp(c,0.,1.))*mix(1.,.55,uWet*step(f0,.1)),hm=lsHem(n.y)+lsP,su=(2.*lsHem(n.y)+lsC)*lsC;float d=clamp((dot(n,lsD)+.06)/1.06,0.,1.);
 vec3 am=lsSide(hm*hm,n),l=al*(am*lsAO(oc,al)+su*(d*lsS*mix(.5,1.,oc))+(2.*lsHem(n.y)+lsE)*lsE*(clamp(dot(n,lsQ),0.,1.)*lsU))*(m>1.5&&m<2.5?.55:1.)+lsSpec(su,n,v,ro,oc,f0,tg);gl_FragColor=vec4(post(lsOut(l),vP.w),uAlpha);}`;
  const SRC = [() => [VS(false), FS()], () => [VF(), FF()], () => [VL(), FL()], () => [VT(), FT()]], WHO = ['body', 'short hair', 'long hair', 'tack'];
  function program(i) { if (!PR[i]) try { const s = SRC[i](); PR[i] = mkProg(s[0], s[1]); } catch (x) { PR[i] = { p: null }; fail(WHO[i], x); } return PR[i]; }
  /* ================= 4. bones ================= */
  const RIG = [null, null], B = {};   // B: the bones by name
  const R = new Float32Array(NB * 9), P3 = new Float32Array(NB * 3), JM = new Float32Array(NB * 12), ANG = new Float32Array(4 * 7);   // turned how, where, and as the chip gets it; the angles of the legs
  const LEGS = [['scapula', 'humerus', 'radius', 'cannon', 'pastern', 'hoof', 'R'], ['scapula', 'humerus', 'radius', 'cannon', 'pastern', 'hoof', 'L'], ['femur', 'tibia', 'metatarsus', 'hpastern', 'hhoof', '', 'R'], ['femur', 'tibia', 'metatarsus', 'hpastern', 'hhoof', '', 'L']];
  const down = (y, z) => Math.atan2(-z, -y);   // how far a line that hung straight down has swung forward
  function rig(name) {
    const r = J.rest[name], o = new Float32Array(NB * 3); r.forEach((p, i) => { o[i * 3] = p[0]; o[i * 3 + 1] = p[1]; o[i * 3 + 2] = p[2]; }); J.bones.forEach((n, i) => B[n] = i);
    const L = LEGS.map((q, k) => { const id = q.slice(0, 6).map(n => n ? B[n + q[6]] : -1), a = i => [o[id[i] * 3], o[id[i] * 3 + 1], o[id[i] * 3 + 2]], d = (i, j) => { const u = a(i), w = a(j); return [w[0] - u[0], w[1] - u[1], w[2] - u[2]]; }; if (k < 2) { const pe = d(1, 2), ek = d(2, 3), kf = d(3, 4), fh = d(4, 5), sp = d(0, 1), home = a(5);
      return { id, sp, pe, ek, kf, fh, l1: Math.hypot(pe[1], pe[2]), l2: Math.hypot(ek[1], ek[2]), l3: Math.hypot(kf[1], kf[2]), a1: down(pe[1], pe[2]), a2: down(ek[1], ek[2]), a3: down(kf[1], kf[2]), x0: pe[0] + ek[0] + kf[0], home, hy: home[1] }; }
      const ft = d(0, 1), tm = d(1, 2), mf = d(2, 3), fh = d(3, 4), wy = ft[1] + mf[1], wz = ft[2] + mf[2], home = a(4); return { id, ft, tm, mf, fh, lw: Math.hypot(wy, wz), lt: Math.hypot(tm[1], tm[2]), aw: down(wy, wz), at: down(tm[1], tm[2]), x0: ft[0] + tm[0] + mf[0], home, hy: home[1] }; });
    return { o, L, toe: name === 'cob' ? .072 : .064, hip: o[B.femurR * 3 + 1], mid: (o[B.pelvis * 3 + 2] + o[B.chest * 3 + 2]) / 2, len: Math.abs(o[B.femurR * 3 + 2] - o[B.humerusR * 3 + 2]), wide: name === 'cob' ? .315 : .275, hd: [o[B.head * 3], o[B.head * 3 + 1], o[B.head * 3 + 2]], seat: J.seat[name] };
  }
  /* bone b on bone p, turned by y, x, z in turn */
  function set(o, b, p, ry, rx, rz) {
    const cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx), cz = Math.cos(rz), sz = Math.sin(rz);
    mul(b, p, cy * cz + sy * sx * sz, -cy * sz + sy * sx * cz, sy * cx, cx * sz, cx * cz, -sx, -sy * cz + cy * sx * sz, sy * sz + cy * sx * cz, cy * cx); at(o, b, p, p);
  }
  /* the same, about a line of its own (the lids, which close over the ball of the eye) */
  function about(o, b, p, x, y, z, a) { const c = Math.cos(a), s = Math.sin(a), t = 1 - c; mul(b, p, t * x * x + c, t * x * y - s * z, t * x * z + s * y, t * x * y + s * z, t * y * y + c, t * y * z - s * x, t * x * z - s * y, t * y * z + s * x, t * z * z + c); at(o, b, p, p); }
  function mul(b, p, m00, m01, m02, m10, m11, m12, m20, m21, m22) { const i = b * 9, j = p * 9; for (let r = 0; r < 3; r++) { const a = R[j + r * 3], c = R[j + r * 3 + 1], d = R[j + r * 3 + 2]; R[i + r * 3] = a * m00 + c * m10 + d * m20; R[i + r * 3 + 1] = a * m01 + c * m11 + d * m21; R[i + r * 3 + 2] = a * m02 + c * m12 + d * m22; } }
  /* where bone b lies: its place at rest seen from bone q, whose turning is that of bone t */
  function at(o, b, q, t) { const x = o[b * 3] - o[q * 3], y = o[b * 3 + 1] - o[q * 3 + 1], z = o[b * 3 + 2] - o[q * 3 + 2], j = t * 9; P3[b * 3] = P3[q * 3] + R[j] * x + R[j + 1] * y + R[j + 2] * z; P3[b * 3 + 1] = P3[q * 3 + 1] + R[j + 3] * x + R[j + 4] * y + R[j + 5] * z; P3[b * 3 + 2] = P3[q * 3 + 2] + R[j + 6] * x + R[j + 7] * y + R[j + 8] * z; }
  const T = new Float32Array(3);   // a place seen from a bone as it was at rest
  function local(o, b, x, y, z) { x -= P3[b * 3]; y -= P3[b * 3 + 1]; z -= P3[b * 3 + 2]; const j = b * 9; T[0] = R[j] * x + R[j + 3] * y + R[j + 6] * z + o[b * 3]; T[1] = R[j + 1] * x + R[j + 4] * y + R[j + 7] * z + o[b * 3 + 1]; T[2] = R[j + 2] * x + R[j + 5] * y + R[j + 8] * z + o[b * 3 + 2]; }
  const ac = v => Math.acos(cl(v, -1, 1)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  /* the angles of a foreleg whose hoof has to be at T (seen from the chest). pt: the pastern, ho: the hoof, fold: how far the wrist closes. The shoulder blade slides on the ribs: no collarbone holds it */
  function fore(r, k, pt, ho, fold) {
    const o = r.o, q = r.L[k], A = k * 7, s = q.id[0] * 3, c = Math.cos(pt), w = Math.sin(pt), fx = T[0] - q.fh[0], fy = T[1] - (q.fh[1] * c - q.fh[2] * w), fz = T[2] - (q.fh[1] * w + q.fh[2] * c);
    const pr = down(fy - o[s + 1], fz - o[s + 2]) - down(q.sp[1] + q.pe[1] + q.ek[1] + q.kf[1], q.sp[2] + q.pe[2] + q.ek[2] + q.kf[2]), ts = cl(pr * .36, -.36, .36), cs = Math.cos(ts), ss = Math.sin(ts), py = o[s + 1] + q.sp[1] * cs - q.sp[2] * ss, pz = o[s + 2] + q.sp[1] * ss + q.sp[2] * cs;
    const dx = fx - o[s] - q.sp[0], y = fy - py, z = fz - pz, Lp = Math.sqrt(Math.max(1e-4, dx * dx + y * y - q.x0 * q.x0)), ph = Math.atan2(dx, -y) - Math.atan2(q.x0, Lp), mx = q.l2 + q.l3 - .0006; let D = Math.hypot(Lp, z); D = Math.min(D, q.l1 + mx - .0012);
    const d1 = cl(Math.max(mx * (1 - fold), D - q.l1 * .985), Math.abs(q.l2 - q.l3) + .02, mx), tf = down(-Lp, z), te = tf - ac((q.l1 * q.l1 + D * D - d1 * d1) / (2 * q.l1 * D)), ex = -Math.cos(te) * q.l1, ez = -Math.sin(te) * q.l1, k_ = D / Math.hypot(Lp, z), ry = -Lp * k_ - ex, rz = z * k_ - ez, tk = down(ry, rz) + ac((q.l2 * q.l2 + d1 * d1 - q.l3 * q.l3) / (2 * q.l2 * d1));
    ANG[A] = ts; ANG[A + 1] = te - q.a1; ANG[A + 2] = tk - q.a2; ANG[A + 3] = down(ry + Math.cos(tk) * q.l2, rz + Math.sin(tk) * q.l2) - q.a3; ANG[A + 4] = pt; ANG[A + 5] = ho; ANG[A + 6] = cl(ph, -.6, .6);
  }
  /* a hind leg: thigh and shank move together over stifle and hock (they are tied by tendons), so two lengths are enough */
  function hind(r, k, pt, ho) {
    const o = r.o, q = r.L[k], A = k * 7, s = q.id[0] * 3, c = Math.cos(pt), w = Math.sin(pt), dx = T[0] - q.fh[0] - o[s], y = T[1] - (q.fh[1] * c - q.fh[2] * w) - o[s + 1], z = T[2] - (q.fh[1] * w + q.fh[2] * c) - o[s + 2];
    const Lp = Math.sqrt(Math.max(1e-4, dx * dx + y * y - q.x0 * q.x0)), ph = Math.atan2(dx, -y) - Math.atan2(q.x0, Lp), D = cl(Math.hypot(Lp, z), Math.abs(q.lw - q.lt) + .04, q.lw + q.lt - .004), td = down(-Lp, z), aw = td + ac((q.lw * q.lw + D * D - q.lt * q.lt) / (2 * q.lw * D)), ta = td - ac((q.lt * q.lt + D * D - q.lw * q.lw) / (2 * q.lt * D));
    ANG[A] = aw - q.aw; ANG[A + 1] = ta - q.at; ANG[A + 2] = aw - q.aw; ANG[A + 3] = pt; ANG[A + 4] = ho; ANG[A + 5] = 0; ANG[A + 6] = cl(ph, -.6, .6);
  }
  /* the bones of a leg from its angles, on the chest or the hips */
  const M0 = new Float32Array(9);
  function lay(r, k, base) {
    const o = r.o, id = r.L[k].id, A = k * 7, n = k < 2 ? 6 : 5, ph = ANG[A + 6], j = base * 9; let c = Math.cos(ph), s = Math.sin(ph); for (let q = 0; q < 3; q++) { const a = R[j + q * 3], b = R[j + q * 3 + 1]; M0[q * 3] = a * c + b * s; M0[q * 3 + 1] = -a * s + b * c; M0[q * 3 + 2] = R[j + q * 3 + 2]; }
    for (let i = 0; i < n; i++) { const b = id[i], t = ANG[A + i], w = b * 9; c = Math.cos(t); s = Math.sin(t); const flat = k < 2 && i === 0; for (let q = 0; q < 3; q++) { const x = flat ? R[j + q * 3] : M0[q * 3], y = flat ? R[j + q * 3 + 1] : M0[q * 3 + 1], z = flat ? R[j + q * 3 + 2] : M0[q * 3 + 2]; R[w + q * 3] = x; R[w + q * 3 + 1] = y * c + z * s; R[w + q * 3 + 2] = -y * s + z * c; } const p = i ? id[i - 1] : base; at(o, b, p, p); }
  }
  /* ================= 5. each horse: what it is, and how it moves ================= */
  const all = new WeakMap(), loose = []; let now = 0, count = 1; const rnd = Math.random, hs = (s, k) => Math.abs(Math.sin(s * (17.3 + k * 9.71) + k * 5.71) * 9137.7) % 1;
  /* when each hoof comes down in a stride: right fore, left fore, right hind, left hind [S: HORSES.md, movement] */
  const BEAT = [[.75, .25, .5, 0], [1, .5, .5, 0], [.30, .60, 0, .27], [.46, .62, 0, .14]];
  const SIDEF = [-.05, .16, .14, -.30, -.55, -.7, .06], SIDEH = [.06, -.16, .02, -.35, -.5, 0, .07];
  function make(h, key) {
    const s = (h.seed ?? rnd()) * 7.31 + .37, br = BREEDS[h.breed16 || h.breed] || (h.harness ? BREEDS.cart : h.wild ? BREEDS.wildcourser : BREEDS.rider), a = hs(s, 1), coat = coatOf(h), C = COATS[coat], v = .92 + .16 * hs(s, 2), CO = new Float32Array(18); for (let i = 0; i < 6; i++) for (let k = 0; k < 3; k++) CO[i * 3 + k] = C.c[i][k] * (i < 2 || i === 3 ? v : 1);
    /* white marks: about half have one on the face, a third white legs, hind ones oftener [G] */
    const f = hs(s, 3), W = h.plain16 ? 0 : 1, star = f > .48 ? .016 + .020 * hs(s, 4) : 0, stripe = f > .70 ? .007 + (f > .90 ? .022 : .010) * hs(s, 5) : 0, snip = f > .62 && hs(s, 6) > .5 ? .010 + .010 * hs(s, 7) : 0, so = [0, 1, 2, 3].map(k => W && !C.d[1] && hs(s, 8 + k) > (k > 1 ? .66 : .82) ? [.115, .17, .27, .40][hs(s, 12 + k) * 4 | 0] : 0); if (h.sock && !so.some(q => q)) so[2] = so[3] = .24;
    const G = { h, key, seed: h.seed || 0, s, kind: br[0], sc: br[1] * (h.scale || 1) * (.985 + .03 * hs(s, 20)), shag: br[2], coat, C, CO, mk: [star * W, stripe * W, snip * W, (hs(s, 21) - .5) * .02], so, skin: coat === 'pale' ? .6 : coat === 'sorrel' ? .4 : .12, sock: Math.max(...so),
      x: h.x, y: h.y, z: h.z, yaw: h.yaw || 0, ph: a, v: 0, vx: 0, vz: 0, ox: 0, oz: 0, gait: 0, off: Float32Array.from(BEAT[0]), f: -9, t: a * 50, last: now, legs: [], gF: 0, gH: 0, air: 0, turn: 0, N: 0, H: 0, Y: 0, HY: 0, roll: 0, g: 0, ng: -1.75, food: null, side: 0, sideAt: 0, rr: 0, bk: 0,
      tT: new Float32Array(5), tL: new Float32Array(5), tw: 0, swish: 0, ear: [.1, .1], tilt: [0, 0], flick: [0, 0], jaw: 0, blink: 0, nb: 1 + a * 4, at: 0, nx: 3 + a * 6, look: 0, breath: a * 6, pant: 0, wet: 0, sweat: 0, chew: 0, mood: '', rest: 0, restA: 0, shake: -9, lev: 0, mx: 0, mz: 0, mvx: 0, mvz: 0, my: 0, fear: 0, see: 0, seat: new Float32Array(5), first: true, stood: 0 };
    for (let i = 0; i < 4; i++) G.legs.push({ x: 0, y: 0, z: 0, sx: 0, sy: 0, sz: 0, tx: 0, ty: 0, tz: 0, up: false, s: 0, T: .3, a: 0, lift: 0, on: 1, done: true, hi: .03, n: 0, pr: 0 }); return G;
  }
  /* whose state it is. h.who: the lasting thing the picture's object stands for. Without one (a carter's horse, a scene's, a stable's: made anew each picture) the nearest with the same seed is it */
  function find(h) {
    const k = h.who || h; let G = all.get(k); if (G) return G; if (h.who) { G = make(h, k); all.set(k, G); return G; }
    let b = null, bd = 9; for (const q of loose) { if (q.seed !== (h.seed || 0) || q.f === count && (q.x !== h.x || q.z !== h.z)) continue; const d = (q.x - h.x) * (q.x - h.x) + (q.z - h.z) * (q.z - h.z) + (count - q.f > 2 ? 2 : 0); if (d < bd) { bd = d; b = q; } }
    if (!b) { if (loose.length > 40) { let o = 0; for (let i = 1; i < loose.length; i++) if (loose[i].f < loose[o].f) o = i; loose.splice(o, 1); } b = make(h, k); loose.push(b); } return b;
  }
  const gy = (x, z, y) => { const h = c117Gy(x, z); return h > y - .9 && h < y + .9 ? h : y; };
  function plant(G, r, k, c, s) { const h = r.L[k].home, q = G.legs[k], x = h[0] * G.sc, z = h[2] * G.sc; q.x = G.x + x * c + z * s; q.z = G.z - x * s + z * c; q.y = gy(q.x, q.z, G.y); q.up = false; q.a = 0; q.lift = 0; q.on = 1; q.pr = 0; }
  const ez = (a, t, k, dt) => a + (t - a) * (1 - Math.exp(-k * dt));
  /* one picture further. Everything here is numbers in place: nothing new is made */
  function step(G, h, r) {
    const sc = G.sc; let dt = Math.min(.1, Math.max(0, (now - G.last) / 1000)); G.last = now; const yaw = h.yaw || 0, c = Math.cos(yaw), s = Math.sin(yaw), L = G.legs; let dx = h.x - G.x, dz = h.z - G.z, far = Math.hypot(dx, dz), jump = far > 1.9 || Math.abs(h.y - G.y) > 1.6; G.t += dt; let dy = yaw - G.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); G.x = h.x; G.y = h.y; G.z = h.z; G.yaw = yaw;
    if (G.first || jump) { G.first = false; for (let k = 0; k < 4; k++) plant(G, r, k, c, s); G.vx = G.vz = G.v = 0; dx = dz = far = dy = 0; G.gF = (L[0].y + L[1].y) / 2; G.gH = (L[2].y + L[3].y) / 2; }
    if (dt <= 0) return; const kv = 1 - Math.exp(-dt / .09); G.vx += (dx / dt - G.vx) * kv; G.vz += (dz / dt - G.vz) * kv; const v = G.v = Math.hypot(G.vx, G.vz); G.turn += (dy / dt - G.turn) * (1 - Math.exp(-dt / .15)); const fallen = h.down > 0, hip = r.hip * sc, big = Math.sqrt(hip / 1.12), go = v > .10 && !fallen, rr = G.rr = ez(G.rr, h.rear || 0, 16, dt), bk = G.bk = ez(G.bk, h.buck || 0, 22, dt), W = h.who || h, wild = !!(W.wild && !h.ridden), mine = !!h.ridden;
    /* --- which gait --- */
    let g = G.gait; if (g < 1 && v > 2.0 * big) g = 1; else if (g === 1 && v < 1.7 * big) g = 0; if (g < 2 && v > 4.6 * big) g = 2; else if (g === 2 && v < 4.0 * big) g = 1; if (g < 3 && v > 8.0 * big) g = 3; else if (g === 3 && v < 7.2 * big) g = 2; G.gait = g;
    const lam = cl(2.4 * hip * Math.pow(v * v / (9.81 * hip), .34), .45 * hip, 8), dph = go ? Math.min(.24, v * dt / lam) : 0; G.ph += dph; if (G.ph >= 1) G.ph -= 1;
    let duty = g === 0 ? .66 - .08 * cl(v / 1.8, 0, 1) : g === 1 ? .46 - .10 * sm(2, 4.6, v) : g === 2 ? .37 - .05 * sm(4.6, 8, v) : .27 - .07 * sm(8, 13, v); duty = Math.min(duty, .86 * hip / Math.max(.2, lam)); const per = go ? lam / v : .9, trav = duty * lam, dirx = v > .02 ? G.vx / v : 0, dirz = v > .02 ? G.vz / v : 0, nar = g === 0 ? .96 : g === 1 ? .82 : .72;
    for (let k = 0; k < 4; k++) G.off[k] = ez(G.off[k], BEAT[g][k], 5, dt); G.duty = duty; G.stood = go || G.turn > .3 ? 0 : G.stood + dt; const gr = G.g; G.air = ez(G.air, h.air ? 1 : 0, 12, dt);
    /* --- the hooves --- */
    let moving = 0; for (let k = 0; k < 4; k++) if (L[k].up) moving++; const lead = hs(G.s, 30) > .5 ? 0 : 1;
    for (let k = 0; k < 4; k++) {
      const q = L[k], home = r.L[k].home, hx = home[0] * sc * nar, hz = (home[2] + (k < 2 && gr > .4 ? (k === lead ? -.27 : .13) : 0)) * sc, wx = h.x + hx * c + hz * s, wz = h.z - hx * s + hz * c; let p = G.ph - G.off[k]; p -= Math.floor(p); const er = Math.hypot(q.x - wx, q.z - wz);
      if (!q.up) {
        q.on = Math.min(1, q.on + dt * 6); let up = false; if (er > .75 * sc && !go) { q.x = wx; q.z = wz; q.y = gy(wx, wz, h.y); }
        if (go) { if (p < duty) q.done = false; up = p >= duty && p < duty + (1 - duty) * .6 && !q.done || er > trav * .5 + .30 * sc; if (up) { q.T = cl((1 - duty) * per, .13, .75); q.hi = (g === 0 ? .055 : g === 1 ? .12 : g === 2 ? .15 : .19) * sc * (k > 1 ? .80 : 1); } }
        else if (er > (moving ? .30 : .075) * sc && moving < 2 && !fallen && rr < .1 && bk < .1) { up = true; q.T = .34 + .08 * hs(G.s, 40 + k); q.hi = .05 * sc; moving++; }
        if (up) { q.up = true; q.s = 0; q.sx = q.x; q.sy = q.y; q.sz = q.z; q.done = true; q.n = 0; }
        const late = go ? sm(.72, 1.02, p / duty) : 0, load = go ? Math.sin(Math.PI * cl(p / duty, 0, 1)) : .25; q.pr = ez(q.pr, load, 30, dt);   /* the fetlock sinks as the weight comes over it; the heel comes off before the hoof does */
        const tip = !go && k > 1 && G.rest === k - 1 ? G.restA : 0; q.a = ez(q.a, -late * (g ? .70 : .52) - tip * .62, 28, dt); q.lift = 0;
      }
      if (q.up) {
        if (go) { const lp = p < duty ? (q.s > .55 ? .045 : Math.min(.45, (1 - p) * per)) : Math.max(.05, (1 - p) * per); q.T = Math.max(.05, lp / Math.max(.02, 1 - q.s)); }   /* it comes down on its own beat, however it came to leave the ground */
        q.s += dt / q.T; const rest = Math.max(0, 1 - q.s) * q.T, ahead = go ? trav * .5 : 0; q.tx = wx + G.vx * rest + dirx * ahead; q.tz = wz + G.vz * rest + dirz * ahead; if (!(q.n++ & 3) || q.s >= 1) q.ty = gy(q.tx, q.tz, h.y); q.pr = ez(q.pr, 0, 20, dt);
        if (q.s >= 1) { q.up = false; q.on = 0; q.x = q.tx; q.y = q.ty; q.z = q.tz; q.a = go ? .10 : 0; q.lift = 0; moving--; }
        else { const u = q.s, w = u * u * (3 - 2 * u), l = Math.sin(Math.PI * Math.pow(u, .80)); q.x = q.sx + (q.tx - q.sx) * w; q.z = q.sz + (q.tz - q.sz) * w; q.lift = l; q.y = Math.max(q.sy, q.sy + (q.ty - q.sy) * w) * .5 + (q.sy + (q.ty - q.sy) * w) * .5 + q.hi * l + Math.max(0, q.ty - q.sy) * l * .35; const back = Math.sin(Math.PI * cl(u * 1.12, 0, 1)); q.a = ez(q.a, -back * (go ? (g ? 1.25 : .90) : .5) * (k > 1 ? .8 : 1) + .12 * sm(.75, 1, u), 26, dt); }
      }
    }
    G.gF = ez(G.gF, (L[0].up ? L[0].ty : L[0].y) * .5 + (L[1].up ? L[1].ty : L[1].y) * .5, 9, dt); G.gH = ez(G.gH, (L[2].up ? L[2].ty : L[2].y) * .5 + (L[3].up ? L[3].ty : L[3].y) * .5, 9, dt);
    /* --- what it is about: who comes near, what it hears --- */
    const pd = mine ? 99 : Math.hypot(P.x - h.x, P.z - h.z), run = g > 1, fear = G.fear = ez(G.fear, (h.fear || 0) + (wild && run ? .8 : 0) + rr * .8 + bk * .6 + (h.flee > 0 ? .7 : 0), 5, dt), graze = !fallen && !go && (h.graze || 0) > .2 && rr + bk < .05 && fear < .5, alert = !fallen && !run && (wild ? pd < 24 && !(W.calm > .6) : false);
    if ((G.nx -= dt) <= 0) {   /* small things a horse does, one at a time */
      const q = rnd(); G.nx = 1.6 + rnd() * 4.5; if (q < .26) G.flick[rnd() * 2 | 0] = 1; else if (q < .34) { G.flick[0] = 1; G.flick[1] = .7; } else if (q < .58) G.swish = 1; else if (q < .72 && !graze) { G.look = (rnd() - .5) * 1.5; G.at = 1.5 + rnd() * 3.5; } else if (q < .77 && !run) G.shake = G.t; else if (graze && q < .90) { G.mood = 'up'; G.at = 2 + rnd() * 3; } else G.look = 0;
      if (G.stood > 5 && !graze && !alert && rnd() < .5) G.rest = rnd() < .5 ? 1 : 2; else if (rnd() < .4 || graze || alert) G.rest = 0; }
    if (go || rr + bk > .05 || mine) G.rest = 0; G.restA = ez(G.restA, G.rest ? 1 : 0, 3, dt); if (G.at > 0 && (G.at -= dt) <= 0) { G.look = 0; G.mood = ''; }
    const eat = graze && G.mood !== 'up' && !alert ? 1 : 0; G.g = ez(G.g, eat, eat ? 2.2 : 3.2, dt);
    if (fallen) { if (!G.side) G.sideAt = h.lain16 ? now - 9e5 : now; G.side = 1; const a = (now - G.sideAt) / 1000; G.roll = a < .62 ? (a / .62) * (a / .62) : 1 + .035 * Math.sin((a - .62) * 13) * Math.exp(-(a - .62) * 5); } else if (G.side) { G.roll = ez(G.roll, 0, 2.6, dt); if (G.roll < .02) { G.side = 0; G.roll = 0; for (let k = 0; k < 4; k++) plant(G, r, k, c, s); } }
    /* --- head and neck --- */
    const see = G.see = !run && !mine && !fallen && pd < 24 && (alert || !graze && pd < 9 && Math.sin(G.t * .21 + G.s) > -.3 && !h.harness) ? 1 : 0; let ty = 0, tN = -.10, tH = 0;
    if (see) { const a = Math.atan2(-(P.x - h.x), -(P.z - h.z)) - yaw; ty = cl(Math.atan2(Math.sin(a), Math.cos(a)), -1.6, 1.6); if (Math.abs(a) > 1.9) ty *= .5; } else if (!run && !mine) ty = G.look * (1 - G.g * .75); ty += cl(G.turn * .22, -.45, .45);
    if (go) { tN = g === 0 ? -.14 : g === 1 ? -.02 : g === 2 ? -.12 : -.34; tH = g === 0 ? -.02 : g === 1 ? -.08 : g === 2 ? -.02 : .22; } if (mine || h.bridle && h.saddle) { tH -= .07; tN += .03; } if (alert) { tN = .10; tH = .02; } else if (see) { tN = -.02; tH = .02; } if (G.restA > .3 && !see) { tN -= .20 * G.restA; tH -= .05; } if (fear > .3) { tN = Math.max(tN, .10 * fear); tH = Math.max(tH, .22 * fear); } tN += rr * -.12 - bk * .75; tH += rr * .06 - bk * .35;
    G.N = ez(G.N, tN, bk > .1 ? 14 : 4, dt); G.H = ez(G.H, tH, bk > .1 ? 14 : 5, dt); G.Y = ez(G.Y, ty * .62, 3.6, dt); G.HY = ez(G.HY, ty * .38, 6, dt);
    /* --- ears, tail, eyes, mouth, breath --- */
    const bad = Math.max(bk, h.angry || 0), ey = bad > .2 ? 1.9 : fear > .4 ? .9 : alert || see ? -.10 : graze ? .75 : run ? 1.2 : mine ? .55 : G.restA > .4 ? 1.0 : .30, et = bad > .2 ? 1.05 : fear > .4 ? .25 : alert || see ? -.16 : run ? .55 : graze ? .10 : G.restA > .4 ? .35 : 0;
    for (let i = 0; i < 2; i++) { G.flick[i] = Math.max(0, G.flick[i] - dt * 3.2); const f = Math.sin(G.flick[i] * 9.4) * G.flick[i], q = Math.sin(G.t * (.37 + i * .13) + G.s * 3 + i * 2) * (mine || !alert ? .34 : .10); G.ear[i] = ez(G.ear[i], ey + q + f * .9, 11, dt); G.tilt[i] = ez(G.tilt[i], et + Math.abs(f) * .3 + q * .12, 11, dt); }
    G.swish = Math.max(0, G.swish - dt * .65); const up = fallen ? .1 : rr > .2 ? .7 : bk > .1 ? .15 : wild && run ? .95 : alert ? .42 : g === 3 ? .55 : g === 2 ? .48 : g === 1 ? .34 : go ? .20 : .06, drag = cl(v * v * .011, 0, 1.12), bounce = go ? Math.sin(G.ph * TAU * (g ? 1 : 2) - .8) : 0; for (let i = 0; i < 5; i++) { const e = i / 4, t = (up * (1 - e * .8) + drag * (.15 + .85 * e)) + bounce * (.02 + .03 * g) * (1 + i * .4) + G.swish * .22 * e, l = Math.sin(G.t * 7.2 - i * .75) * G.swish * (.10 + .30 * e) * (G.t % 9 < 4.5 ? 1 : -1) + (go ? Math.sin(G.ph * TAU + .8 - i * .55) * (g ? .05 : .075) : Math.sin(G.t * .8 + G.s - i * .5) * .02) - cl(G.turn * .10, -.25, .25) * e; G.tT[i] = ez(G.tT[i], t, 11 - i * 1.7, dt); G.tL[i] = ez(G.tL[i], l, 17 - i * 2.2, dt); }
    if ((G.nb -= dt) < 0) G.nb = 2.4 + rnd() * 5.5; const nb = G.nb < .20 ? Math.sin(G.nb / .20 * Math.PI) : 0; G.blink = h.dead ? .42 : fallen ? Math.max(.4, nb) : Math.max(nb, G.restA > .5 && !see ? .30 * G.restA + .12 * Math.sin(G.t * .3) : fear > .4 ? -.10 : .06);
    const ea = G.g > .8 ? (Math.sin(G.t * .9 + G.s) > -.65 ? 1 : 0) : graze || Math.sin(G.t * .05 + G.s * 2) > .8 && !go ? .8 : 0; G.chew += dt * TAU * 1.25; const ch = Math.sin(G.chew) * .5 + .5; G.jaw = ez(G.jaw, h.dead ? .10 : fallen ? .04 : ea * (.012 + .05 * ch) + bk * .10 + rr * .08 + (G.pant > .6 ? .012 : 0), 22, dt); G.eat = ea;
    G.pant = ez(G.pant, run || fear > .6 ? 1 : 0, run ? .22 : .045, dt); G.breath += dt * TAU * (h.dead ? 0 : g > 1 && go ? v / lam : .20 + 1.3 * G.pant);   /* at a canter and a gallop one breath to a stride [S: HORSES.md, movement] */
    G.sweat = cl(G.sweat + (g > 1 && go ? .008 * (g - 1) : -.004) * dt, 0, .6); const rain = typeof WEB16 !== 'undefined' && WEB16.here ? WEB16.here.rain || 0 : 0; G.wet = cl(G.wet + (rain > .05 ? rain * .02 : -.004) * dt, 0, .85); if (typeof waterAt === 'function' && waterAt(h.x, h.y + .5, h.z)) G.wet = Math.min(.9, G.wet + dt * .4);
    /* the mane swings after the neck: a weight on a soft spring */
    { const ax = (G.vx - G.ox) / dt, az = (G.vz - G.oz) / dt; G.ox = G.vx; G.oz = G.vz; const wx = -G.vx * .016 - cl(ax, -9, 9) * .004 + c * G.turn * .03, wz = -G.vz * .016 - cl(az, -9, 9) * .004 - s * G.turn * .03; G.mvx += ((wx - G.mx) * 90 - G.mvx * 7) * dt; G.mvz += ((wz - G.mz) * 90 - G.mvz * 7) * dt; G.mx = cl(G.mx + G.mvx * dt, -.20, .20); G.mz = cl(G.mz + G.mvz * dt, -.20, .20); G.my = ez(G.my, go && g ? (.5 - .5 * Math.cos(G.ph * TAU * (g === 1 ? 2 : 1) + 1.4)) * (g === 1 ? .045 : .075) : 0, 20, dt); }
  }
  /* the bones from all that */
  const reach = (b, a, k) => { b *= 3; a *= 3; k *= .08; for (let i = 0; i < 3; i++) P3[b + i] += (P3[b + i] - P3[a + i]) * k; };   // the neck of a grazing horse is stretched, its joints a little apart
  const LIP = [0, -.430, -.345], SPINE = ['pelvis', 'loin', 'back', 'chest'], SIDES = [['R', 1, 0], ['L', -1, 1]];
  function pose(G, h, r) {
    const o = r.o, b = B, sc = G.sc, yaw = h.yaw || 0, c = Math.cos(yaw), s = Math.sin(yaw), g = G.gait, w = sm(.10, .8, G.v), ph = G.ph * TAU, si = G.side ? G.roll : 0, t = G.t, side = (h.side || 1) >= 0 ? 1 : -1, gr = G.g, rr = G.rr, bk = G.bk, L = G.legs;
    /* the trunk: over its feet, with what the gait gives it. A horse's back hardly bends: what a goat does with its spine a horse does with hips and shoulders */
    let y = 0, pitch = 0, roll = 0, arch = 0, bend = cl(-G.turn * .07, -.14, .14), sway = 0; const duty = G.duty || .5;
    if (g === 0) { y = .012 * Math.cos(2 * ph + .6); pitch = .010 * Math.sin(2 * ph + 1.2); roll = .024 * Math.sin(ph + .5); sway = .030 * Math.sin(ph + .9); } else if (g === 1) { y = -.034 * Math.cos(2 * (ph - Math.PI * duty)); roll = .014 * Math.sin(ph); sway = .016 * Math.sin(ph); } else if (g === 2) { y = -.055 * Math.cos(ph - TAU * .42); pitch = .070 * Math.cos(ph - TAU * .18); arch = .5 + .5 * Math.cos(ph - TAU * .93) - .25; } else { y = -.042 * Math.cos(ph - TAU * .42); pitch = .048 * Math.cos(ph - TAU * .20); arch = .5 + .5 * Math.cos(ph - TAU * .93) - .25; }
    y *= w; pitch *= w; roll *= w; sway *= w; arch *= w * .5; const gF = (G.gF - h.y) / sc, gH = (G.gH - h.y) / sc, slope = Math.atan2(gF - gH, r.len) * .9, br = Math.sin(G.breath) * (.008 + .014 * G.pant), idle = (1 - w) * (1 - Math.min(1, si)); y += Math.sin(t * .7 + G.s) * .003 * idle; roll += Math.sin(t * .43 + G.s * 2) * .007 * idle + G.restA * (G.rest === 1 || !G.rest && L[2].a < L[3].a ? -.028 : .028) * idle;
    pitch += slope - gr * .05 + rr * .88 - bk * .50; arch += bk * .8; const yF = gF - gr * .055, yH = gH - G.restA * .010, cy = (yF + yH) / 2 + y + G.air * .03, rl = roll * (1 - si) + si * 1.47 * side, pp = pitch * (1 - si) + arch * .16, o0 = b.pelvis;
    /* hips and spine: rolled about the ground line, then pitched */
    { const cz = Math.cos(rl), sz = Math.sin(rl), cx = Math.cos(pp), sx = Math.sin(pp), yy = sway * .6, cw = Math.cos(yy), sw = Math.sin(yy), i = o0 * 9; R[i] = cz * cw; R[i + 1] = cz * sw * sx - sz * cx; R[i + 2] = cz * sw * cx + sz * sx; R[i + 3] = sz * cw; R[i + 4] = sz * sw * sx + cz * cx; R[i + 5] = sz * sw * cx - cz * sx; R[i + 6] = -sw; R[i + 7] = cw * sx; R[i + 8] = cw * cx; }
    P3[o0 * 3] = P3[o0 * 3 + 1] = P3[o0 * 3 + 2] = 0; const f = -arch * .12; set(o, b.loin, b.pelvis, bend * .3 - sway * .4, f, 0); set(o, b.back, b.loin, bend * .35 - sway * .4, f, 0); set(o, b.chest, b.back, bend * .35 - sway * .4, f * .8 - gr * .05, -roll * .5 * (1 - si));
    /* set over the middle of its feet; rearing it turns about its hips, bucking about its shoulders */
    { const m = b.chest * 3, cxp = P3[m], cyp = P3[m + 1], czp = P3[m + 2], up = 1 - Math.min(1, si), ry = (o[o0 * 3 + 1] + o[m + 1]) / 2, ox = -cxp / 2; let oy = ry * up + cy * up + Math.min(1.05, si) * r.wide * .92 - cyp / 2, oz = r.mid - czp / 2; if (rr > .01) { oy += (o[o0 * 3 + 1] + cy - .10 * rr - oy) * rr; oz += (o[o0 * 3 + 2] + .16 * rr - oz) * rr; } if (bk > .01) { oy += (o[m + 1] + cy - .03 * bk - cyp - oy) * bk; oz += (o[m + 2] - czp - oz) * bk; } for (const q of SPINE) { const k = b[q] * 3; P3[k] += ox; P3[k + 1] += oy; P3[k + 2] += oz; } }
    /* legs */
    for (let k = 0; k < 4; k++) {
      const q = L[k], lg = r.L[k], base = k < 2 ? b.chest : b.pelvis, wx = q.x - h.x, wz = q.z - h.z, kick = k > 1 ? bk : 0, rise = k < 2 ? rr : 0, a = q.a * (1 - rise) * (1 - kick) - kick * 1.0, ca = Math.cos(a), sa = Math.sin(a), hy = lg.hy * ca - r.toe * sa, hz = lg.hy * sa + r.toe * ca - r.toe; let x = (wx * c - wz * s) / sc, yq = (q.y - h.y) / sc + hy, z = (wx * s + wz * c) / sc + hz; if (G.air > .01) { yq += G.air * (k < 2 ? .30 : .16); z += G.air * (k < 2 ? .10 : .10); } if (kick > 0) { yq += kick * (.62 + .10 * (k & 1)); z += kick * .72; }
      const pc = Math.asin(cl(R[base * 9 + 7], -1, 1)), press = q.up ? 0 : q.pr * (g === 0 ? .16 : g === 1 ? .34 : .50) * w; local(o, base, x, yq, z); let pt = a * (q.up ? .72 : .55) + press - pc, ho = a - pc, fo = q.up ? Math.min(.40, (g === 0 ? .13 : g === 1 ? .27 : g === 2 ? .31 : .38) * q.lift * (w > .2 ? 1 : .7)) : 0;
      if (rise > 0) { const pw = Math.sin(t * 5.2 + k * 2.6) * rise; T[0] += (lg.home[0] * .92 - T[0]) * rise; T[1] += (.56 + .10 * pw - T[1]) * rise; T[2] += (-.60 - .14 * pw - T[2]) * rise; pt += (-.95 - .2 * pw - pt) * rise; ho += (-1.15 - ho) * rise; fo = Math.max(fo, .32 * rise); } if (kick > 0) { pt += (-.75 - pt) * kick * .6; }
      if (k < 2) fore(r, k, pt, ho, fo); else hind(r, k, pt, ho);
      if (si > 0) { const S_ = k < 2 ? SIDEF : SIDEH, sg = k & 1 ? -1 : 1, A = k * 7, kk = Math.min(1, si), kc = h.dead ? Math.exp(-(now - G.sideAt) / 1000 * .5) : .25 + .5 * Math.exp(-(now - G.sideAt) / 1000 * .4), n5 = k > 1 ? 5 : 6; for (let n = 0; n < 7; n++) { if (n === n5 && k > 1) continue; const sv = S_[n]; ANG[A + n] += ((n === 6 ? sv * sg + (sg === side ? -.10 : .02) * sg : sv + Math.sin(t * (6 + n) + k * 2.1) * .28 * kc * (n < 4 ? 1 : .5)) - ANG[A + n]) * kk; } } lay(r, k, base);
    }
    /* neck: eating it finds the ground by itself */
    const N = G.N * (1 - gr) + G.ng * gr, tug = gr * Math.max(0, Math.sin(t * 5.6 + G.s)) * Math.max(0, Math.sin(t * .9 + G.s) + .2) * .05, nod = w * (g === 0 ? .055 * Math.sin(2 * ph + 2.4) : g === 1 ? .012 * Math.sin(2 * ph) : g === 2 ? -.085 * Math.cos(ph - TAU * .20) : -.12 * Math.cos(ph - TAU * .22)), fl = si > 0 ? Math.min(1, si) : 0, nn = (N + tug + nod - pitch * (rr > .05 ? .42 : .25)) * (1 - fl) + fl * -.42, Yn = (G.Y + Math.sin(t * .5 + G.s) * .08 * gr) * (1 - fl) + fl * side * .10, sh = t - G.shake, shk = sh < .85 && G.shake > 0 ? Math.sin(sh * 31) * Math.sin(sh / .85 * Math.PI) : 0;
    const low_ = gr * (1 - fl), n1 = .38 + .26 * low_, n2 = .33 - .07 * low_; set(o, b.neck1, b.chest, Yn * .34, nn * n1, 0); P3[b.neck1 * 3 + 1] -= .055 * low_; P3[b.neck1 * 3 + 2] -= .035 * low_; set(o, b.neck2, b.neck1, Yn * .33, nn * n2, 0); reach(b.neck2, b.neck1, low_); set(o, b.neck3, b.neck2, Yn * .33, nn * (1 - n1 - n2), shk * .10); reach(b.neck3, b.neck2, low_);
    { const n3 = b.neck3 * 9, a = Math.asin(cl(R[n3 + 7], -1, 1)), over = R[n3 + 8] < 0 ? Math.PI - a : a, want = (G.H + nod * -.35 + pitch * .35) * (1 - gr) + gr * (-.42 + tug * .8), hp = (1 - fl) * (want - wrap(over)) + fl * .14; set(o, b.head, b.neck3, (G.HY + shk * .20) * (1 - fl) + fl * side * .04, cl(hp, -1.0, 1.5), shk * .42 + G.look * .03); G.lev = Math.asin(cl(R[b.head * 9 + 7], -1, 1)); }
    set(o, b.jaw, b.head, G.eat * Math.cos(G.chew) * .035, -G.jaw, G.eat * Math.cos(G.chew) * .02); const sn = G.pant * (.5 + .5 * Math.sin(G.breath)), nib = gr * Math.sin(t * 13 + G.s) * .10 * Math.max(0, Math.sin(t * .9 + G.s) + .3); set(o, b.nose, b.head, nib * .4, .02 * sn + nib * .6, 0); set(o, b.lip, b.jaw, -nib * .4, -nib * .8 - G.restA * .05, 0);
    for (const [q, sg, k] of SIDES) { const E = G.ear[k], ti = G.tilt[k]; set(o, b['ear' + q], b.head, -sg * E, ti, -sg * (.05 + .10 * Math.max(0, E))); set(o, b['eartip' + q], b['ear' + q], 0, ti * .12, sg * .04); const e = J.eye.fw; about(o, b['lid' + q], b.head, sg * e[0], e[1], e[2], sg * G.blink * 1.30); }
    /* the tail: each joint has its own angle from the plumb line, and gives it on late */
    { let pt = 0, pl = 0; const hp = Math.asin(cl(R[o0 * 9 + 7], -1, 1)) * (1 - fl); for (let i = 0; i < 5; i++) { const k = b.tail1 + i, a = G.tT[i] * (1 - fl) + (i ? hp * (i / 4) : 0), l = G.tL[i]; set(o, k, i ? k - 1 : o0, 0, -(a - pt), l - pl); pt = a; pl = l; } }
    const jog = w * (g === 1 ? .05 : .022) * Math.sin(2 * ph + 2); set(o, b.belly, b.back, 0, jog * .25, jog * .15);
    /* eating: the lips to the ground */
    if (gr > .55 && !fl) { const k = b.head * 9, m = b.head * 3, yl = P3[m + 1] + R[k + 4] * LIP[1] + R[k + 5] * LIP[2], zl = P3[m + 2] + R[k + 7] * LIP[1] + R[k + 8] * LIP[2], xl = P3[m] + R[k + 1] * LIP[1] + R[k + 2] * LIP[2]; if (!(count & 7) || G.food == null) { const wx = h.x + (xl * c + zl * s) * sc, wz = h.z + (-xl * s + zl * c) * sc; G.food = (gy(wx, wz, h.y) - h.y) / sc; } G.ng = cl(G.ng - (yl - G.food - .015 - (h.eat16 || 0) / sc) * .16, -2.35, -.3); }
    /* as the chip gets it: out in the world, and moved back from its place at rest. The ribs open with the breath, the nostrils with it when it blows */
    const rib = 1 + br, cc = c * sc, ss = s * sc; for (let q = 0; q < NB; q++) {
      const k = q * 9, d = q * 12, j = q * 3, rx = q === b.back || q === b.belly ? rib : q === b.nose ? 1 + .10 * sn : 1, m00 = R[k] * rx, m01 = R[k + 1], m02 = R[k + 2], m10 = R[k + 3] * rx, m11 = R[k + 4], m12 = R[k + 5], m20 = R[k + 6] * rx, m21 = R[k + 7], m22 = R[k + 8];
      const tx = P3[j] - m00 * o[j] - m01 * o[j + 1] - m02 * o[j + 2], ty = P3[j + 1] - m10 * o[j] - m11 * o[j + 1] - m12 * o[j + 2], tz = P3[j + 2] - m20 * o[j] - m21 * o[j + 1] - m22 * o[j + 2];
      JM[d] = m00 * cc + m20 * ss; JM[d + 1] = m01 * cc + m21 * ss; JM[d + 2] = m02 * cc + m22 * ss; JM[d + 3] = tx * cc + tz * ss + h.x; JM[d + 4] = m10 * sc; JM[d + 5] = m11 * sc; JM[d + 6] = m12 * sc; JM[d + 7] = ty * sc + h.y; JM[d + 8] = -m00 * ss + m20 * cc; JM[d + 9] = -m01 * ss + m21 * cc; JM[d + 10] = -m02 * ss + m22 * cc; JM[d + 11] = -tx * ss + tz * cc + h.z; }
    /* where whoever sits on it sits now: the place, how far the back is tipped, and to which side */
    { const d = b.back * 12, y_ = r.seat, z_ = .03, S_ = G.seat; S_[0] = JM[d + 1] * y_ + JM[d + 2] * z_ + JM[d + 3]; S_[1] = JM[d + 5] * y_ + JM[d + 6] * z_ + JM[d + 7]; S_[2] = JM[d + 9] * y_ + JM[d + 10] * z_ + JM[d + 11]; const k = b.back * 9; S_[3] = Math.asin(cl(R[k + 7], -1, 1)); S_[4] = Math.asin(cl(R[k + 3], -1, 1)); }
  }
  /* ================= 6. drawing ================= */
  const KEEP = [null, null], L = { sc: null, amb: .4, lvl: 1, sunF: 1, bl: 0, fogNear: 40, fogFar: 200, fogCol: null }, ext = gl.getExtension('ANGLE_instanced_arrays'), TC = new Float32Array([.30, .17, .09, .42, .12, .10, .34, .34, .36, .40, .28, .17, .52, .44, .31]), LEATHER = [.30, .17, .09], CLOTH = [.42, .12, .10];
  const mirror = () => typeof L116 !== 'undefined' && !!L116.refl, haze = () => typeof FOG119 !== 'undefined' && FOG119.on && FOG119.treeD ? FOG119.treeD + 6 : 1e9;
  function light(x, y, z) { const F = HU.frame; L.sc = F.sk.sc; L.lvl = F.sk.lvl; L.amb = F.amb; L.sunF = sunFrac(Math.floor(x), Math.floor(y + 1), Math.floor(z)); L.bl = blight[IDX(cl(Math.floor(x), 0, SX - 1), cl(Math.floor(y + .5), 0, SY - 1), cl(Math.floor(z), 0, SZ - 1))] / 10; L.fogNear = F.fogNear; L.fogFar = F.fogFar; L.fogCol = F.fogCol; L.lab = api.labLight; }
  function use(pr, fade) { const u = pr.u; LS._pr = pr; gl.useProgram(pr.p); gl.uniformMatrix4fv(u.uVP, false, mVP); gl.uniform4fv(u['uJ[0]'] || u.uJ, JM); gl.uniform3f(u.uCam, camEx, camEy, camEz); LS.lamp(u, L); gl.uniform1f(u.uAlpha, fade ?? 1); }
  function coatU(u, G, r) { const C = G.C, k = C.k, d = C.d, m = G.mk, w = G.so; gl.uniform3fv(u['uCo[0]'] || u.uCo, G.CO); gl.uniform3f(u.uHd, r.hd[0], r.hd[1], r.hd[2]); gl.uniform4f(u.uK, k[0], k[1], k[2], d[0]); gl.uniform4f(u.uX, d[1], d[2], G.s, G.skin); gl.uniform4f(u.uMk, m[0], m[1], m[2], m[3]); gl.uniform4f(u.uSo, w[0], w[1], w[2], w[3]); gl.uniform1f(u.uWet, Math.max(G.wet, G.sweat * .5)); }
  const st = { unit: 0, eb: null, cull: false };
  function begin() { st.unit = gl.getParameter(gl.ACTIVE_TEXTURE); st.eb = gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING); st.cull = gl.isEnabled(gl.CULL_FACE); gl.disable(gl.CULL_FACE); }
  function end() { gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, st.eb); if (st.cull) gl.enable(gl.CULL_FACE); }
  function body(a, kind, full) { gl.bindBuffer(gl.ARRAY_BUFFER, kb[kind]); gl.vertexAttribPointer(a.aP, 4, gl.SHORT, false, 12, 0); if (full) gl.vertexAttribPointer(a.aN, 4, gl.BYTE, true, 12, 8); gl.bindBuffer(gl.ARRAY_BUFFER, sb); if (full) { gl.vertexAttribPointer(a.aU, 2, gl.UNSIGNED_SHORT, true, STR, 0); gl.vertexAttribPointer(a.aF, 4, gl.BYTE, true, STR, 4); } gl.vertexAttribPointer(a.aJ, 4, gl.UNSIGNED_BYTE, false, STR, 8); gl.vertexAttribPointer(a.aW, 4, gl.UNSIGNED_BYTE, true, STR, 12); if (full) { gl.vertexAttribPointer(a.aMa, 4, gl.UNSIGNED_BYTE, true, STR, 16); gl.vertexAttribPointer(a.aMb, 4, gl.UNSIGNED_BYTE, true, STR, 20); } }
  function locks(a, kind, full) { gl.bindBuffer(gl.ARRAY_BUFFER, lb[kind]); gl.vertexAttribPointer(a.aP, 3, gl.SHORT, false, 36, 0); gl.vertexAttribPointer(a.aE, 2, gl.BYTE, true, 36, 6); gl.vertexAttribPointer(a.aN, 4, gl.BYTE, true, 36, 8); gl.vertexAttribPointer(a.aD, 4, gl.BYTE, true, 36, 12); gl.vertexAttribPointer(a.aJ, 4, gl.UNSIGNED_BYTE, false, 36, 16); gl.vertexAttribPointer(a.aW, 4, gl.UNSIGNED_BYTE, true, 36, 20); if (full) gl.vertexAttribPointer(a.aM, 4, gl.UNSIGNED_BYTE, true, 36, 24); if (a.aR != null) gl.vertexAttribPointer(a.aR, 4, gl.SHORT, false, 36, 28); }
  /* leather, cloth and iron. n: which pieces, from and how many; see: which stuff of them is there (a saddle half made) */
  function tack(G_kind, from, num, o, fade, see) {
    const pr = PR[3], u = pr.u, a = pr.a, c = o.saddleC || LEATHER, b = o.blanket || CLOTH; use(pr, fade); for (let i = 0; i < 3; i++) { TC[i] = c[i]; TC[3 + i] = b[i]; } gl.uniform3fv(u['uTc[0]'] || u.uTc, TC); gl.uniform1f(u.uAge, o.age ?? .6); gl.uniform1f(u.uWet, o.wet || 0); gl.uniform4f(u.uSee, see ? see[0] : 1, see ? see[1] : 1, see ? see[2] : 1, see ? see[3] : 1);
    enableAttrs(a.aP, a.aO, a.aN, a.aJ, a.aW, a.aU, a.aS); gl.bindBuffer(gl.ARRAY_BUFFER, tb[G_kind]); gl.vertexAttribPointer(a.aP, 3, gl.SHORT, false, 24, 0); gl.vertexAttribPointer(a.aO, 2, gl.UNSIGNED_BYTE, false, 24, 6); gl.vertexAttribPointer(a.aN, 4, gl.BYTE, true, 24, 8); gl.vertexAttribPointer(a.aJ, 4, gl.UNSIGNED_BYTE, false, 24, 12); gl.vertexAttribPointer(a.aW, 4, gl.UNSIGNED_BYTE, true, 24, 16); gl.vertexAttribPointer(a.aU, 2, gl.UNSIGNED_BYTE, true, 24, 20); gl.vertexAttribPointer(a.aS, 2, gl.UNSIGNED_SHORT, false, 24, 20); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, tib);
    gl.drawElements(gl.TRIANGLES, num, gl.UNSIGNED_SHORT, from * 2); api.draws++; api.tris += num / 3;
  }
  api.draw = function (h, fade) {
    const F = HU.frame; if (!F || !api.ready) return false; const r0 = performance.now(); now = clock(); const mir = mirror(), G = find(h), r = RIG[G.kind], sc = G.sc, dist = Math.hypot(h.x - camEx, h.y + 1.2 * sc - camEy, h.z - camEz), view = mir || api.labLight || h.ridden || h.inside16 || frusSphere(h.x, h.y + 1.1 * sc, h.z, 1.9 * sc); if (!view && (dist > 22 || mir) || dist > haze()) return false;
    G.h = h; if (G.f !== count) { G.f = count; api.count = (api.count || 0) + 1; step(G, h, r); } pose(G, h, r); G.seen = count; api.sat = G; cast(G); if (!view) { api.ms += performance.now() - r0; return true; }   /* a second time in the same picture (the water's mirror) it stands exactly as before */
    const lw = low(), lod = dist < (lw ? 4.5 : 7.5) ? 0 : dist < (lw ? 16 : 24) ? 1 : 2, day = cl((F.sk.lvl - .35) * 2, 0, 1); light(h.x, h.y, h.z); if (h.inside16) { L.sunF = .25; L.bl = .5; } begin();
    for (let i = 0; i < 2; i++) { gl.activeTexture(gl.TEXTURE0 + i); KEEP[i] = gl.getParameter(gl.TEXTURE_BINDING_2D); gl.bindTexture(gl.TEXTURE_2D, i ? texB : texA); }
    { const pr = PR[0], u = pr.u, a = pr.a, lv = -.3157 + cl(G.lev, -1.1, .7), W = h.who || h; use(pr, fade); coatU(u, G, r); gl.uniform1i(u.uA, 0); gl.uniform1i(u.uB, 1); gl.uniform4f(u.uEy, Math.cos(lv), Math.sin(lv), .150 + .13 * (1 - day), 0); gl.uniform1f(u.uNear, 1 - sm(lw ? 3 : 5, lw ? 6 : 10, dist)); gl.uniform1f(u.uFeet, h.y); gl.uniform1f(u.uMud, cl(h.dirt ?? W.dirt ?? .12, 0, 1));
      enableAttrs(a.aP, a.aN, a.aU, a.aF, a.aJ, a.aW, a.aMa, a.aMb); body(a, G.kind, true); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib[lod]); const n = J.off['i' + lod][1]; gl.drawElements(gl.TRIANGLES, n, gl.UNSIGNED_SHORT, 0); api.draws++; api.tris += n / 3; }
    for (let i = 1; i >= 0; i--) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, KEEP[i]); KEEP[i] = null; } gl.activeTexture(st.unit);
    const wi = typeof WEB16 !== 'undefined' && WEB16.here && WEB16.here.wind || .3, ws = S.reduce ? .1 : .16 + .12 * Math.min(2, +wi || 0), rs = Math.min(.5, G.v * .05), wx = ws * .8 - G.vx * rs * .2, wz = ws * .35 - G.vz * rs * .2;
    /* short hair, thinner with the distance: the list is shuffled, so a shorter one is an even one */
    const fd = lw ? 5 : 9; if (dist < fd && ext && !api.bald && !mir) { const pr = PR[1], w = pr.u, z = pr.a, th = cl(1 - (dist - 1.4) / (fd - 1.4), 0, 1), m = Math.round(J.off.short[1] * Math.min(1, th * 1.4) * (lw ? .4 : 1)); if (m > 8) {
      use(pr, fade); coatU(w, G, r); gl.uniform4f(w.uWi, G.t % 628.3185, wx * .5, -.02, wz * .5); gl.uniform2f(w.uFs, sc, 1 + G.shag * .9); enableAttrs(z.aC, z.aP, z.aL, z.aN, z.aD, z.aJ, z.aW, z.aM); const IA = z.list16 || (z.list16 = [z.aP, z.aL, z.aN, z.aD, z.aJ, z.aW, z.aM]); for (let i = 0; i < 7; i++) ext.vertexAttribDivisorANGLE(IA[i], 1);
      gl.bindBuffer(gl.ARRAY_BUFFER, corner); gl.vertexAttribPointer(z.aC, 2, gl.FLOAT, false, 8, 0); gl.bindBuffer(gl.ARRAY_BUFFER, cb[G.kind]); gl.vertexAttribPointer(z.aP, 3, gl.SHORT, false, 28, 0); gl.vertexAttribPointer(z.aL, 2, gl.UNSIGNED_BYTE, false, 28, 6); gl.vertexAttribPointer(z.aN, 4, gl.BYTE, true, 28, 8); gl.vertexAttribPointer(z.aD, 4, gl.BYTE, true, 28, 12); gl.vertexAttribPointer(z.aJ, 4, gl.UNSIGNED_BYTE, false, 28, 16); gl.vertexAttribPointer(z.aW, 4, gl.UNSIGNED_BYTE, true, 28, 20); gl.vertexAttribPointer(z.aM, 4, gl.UNSIGNED_BYTE, true, 28, 24);
      ext.drawArraysInstancedANGLE(gl.TRIANGLE_STRIP, 0, 4, m); api.draws++; api.tris += m * 2; for (let i = 0; i < 7; i++) ext.vertexAttribDivisorANGLE(IA[i], 0); } }
    /* mane, tail, forelock, fetlocks, lashes; far away fewer and broader ones */
    { const pr = PR[2], w = pr.u, z = pr.a, k = KIND[G.kind], ne = dist < (lw ? 5 : 11) && !mir, q = li[G.kind][ne ? 0 : 1], tot = J.off['l' + (ne ? 0 : 1) + k][1], las = ne && dist > 4.5 ? J.lash : 0, part = ne ? (lw ? .55 : dist < 6 ? 1 : .6) : dist < 24 ? 1 : dist < 55 ? .5 : .28, n = Math.round((tot - las) * part / 3) * 3, down_ = Math.min(1, G.side ? G.roll : 0);
      use(pr, fade); coatU(w, G, r); gl.uniform4f(w.uWi, G.t % 628.3185, wx * .13, 0, wz * .13); gl.uniform4f(w.uSw, G.mx, G.my, G.mz, 1 - down_); gl.uniform4f(w.uYw, Math.cos(h.yaw || 0), Math.sin(h.yaw || 0), ne ? (part < .9 ? 1.25 : 1) : part > .9 ? 1.15 : part > .4 ? 1.6 : 2.1, 0); gl.uniform2f(w.uFs, sc, 1 + G.shag); enableAttrs(z.aP, z.aE, z.aN, z.aD, z.aJ, z.aW, z.aM, z.aR); locks(z, G.kind, true); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, q); gl.drawElements(gl.TRIANGLES, n, gl.UNSIGNED_SHORT, las * 2); api.draws++; api.tris += n / 3; }
    if (h.saddle) tack(G.kind, h.blanket === false ? TO.t_saddle[0] : TO.t_blanket[0], TO.t_bags[0] - (h.blanket === false ? TO.t_saddle[0] : TO.t_blanket[0]), h, fade); if (h.bags) tack(G.kind, TO.t_bags[0], TO.t_bags[1], h, fade); if (h.bridle && dist < 45) { tack(G.kind, TO.t_bridle[0], TO.t_bridle[1], h, fade); if (h.reins16 && dist < 14) reins(G, h, r, fade); } if (h.harness) tack(G.kind, TO.t_harness[0], TO.t_harness[1], h, fade);
    end(); api.seen = count; api.ms += performance.now() - r0; return true;
  };
  /* the reins: from the bit to the hands (or to the bow of the saddle), hanging in a curve. Three joints a side: where they begin, where they end, and the point that pulls the middle down */
  let rb = null, ri = null; const RJ = new Float32Array(NB * 12), RN = 13;
  function reins(G, h, r, fade) {
    if (!rb) { const D = new DataView(new ArrayBuffer(RN * 2 * 4 * 24)), I = []; let p = 0; const w8 = v => D.setUint8(p++, v), s16 = v => { D.setInt16(p, v, true); p += 2; }, s8 = v => D.setInt8(p++, v); for (let e = 0; e < 2; e++) for (let i = 0; i < RN; i++) for (let c = 0; c < 4; c++) { const t = i / (RN - 1), x = [-1, 1, 1, -1][c], y = [-1, -1, 1, 1][c], a = Math.round((1 - t) * (1 - t) * 255), b = Math.round(t * t * 255); s16(x * .0016 / SC); s16(y * .0075 / SC); s16(0); w8(0); w8(235); s8(x * 90); s8(y * 60); s8(0); s8(0); w8(e * 3); w8(e * 3 + 1); w8(e * 3 + 2); w8(0); w8(a); w8(255 - a - b); w8(b); w8(0); w8(t * 255); w8(c < 1 || c > 2 ? 60 : 190); D.setUint16(p, 900, true); p += 2; if (i) { const o = (e * RN + i) * 4 + c, n = (e * RN + i) * 4 + (c + 1) % 4; I.push(o - 4, n - 4, o, n - 4, n, o); } } rb = buf(gl.ARRAY_BUFFER, new Uint8Array(D.buffer)); ri = buf(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(I)); }
    const a = J.rein[KIND[G.kind]], d = B.jaw * 12, S_ = G.seat, c = Math.cos(h.yaw || 0), s = Math.sin(h.yaw || 0), H = h.reins16, held = H !== 1; for (let e = 0; e < 2; e++) {
      const sg = e ? -1 : 1, x = JM[d] * a[0] * sg + JM[d + 1] * a[1] + JM[d + 2] * a[2] + JM[d + 3], y = JM[d + 4] * a[0] * sg + JM[d + 5] * a[1] + JM[d + 6] * a[2] + JM[d + 7], z = JM[d + 8] * a[0] * sg + JM[d + 9] * a[1] + JM[d + 10] * a[2] + JM[d + 11]; let hx, hy, hz; if (held) { hx = H[0] + (H[3] || .05) * c * sg; hy = H[1]; hz = H[2] - (H[3] || .05) * s * sg; } else { hx = S_[0] - s * .27 * G.sc + c * .05 * sg; hy = S_[1] + .10 * G.sc; hz = S_[2] - c * .27 * G.sc - s * .05 * sg; }
      const l = Math.hypot(hx - x, hy - y, hz - z), sag = Math.max(.02, (held ? 1.02 : 1.16) * G.sc - l) * (held ? .5 : .75) + .03, m = [x, y, z, (x + hx) / 2 + c * .13 * sg * G.sc, (y + hy) / 2 - sag, (z + hz) / 2 - s * .13 * sg * G.sc, hx, hy, hz]; for (let i = 0; i < 3; i++) { const o = (e * 3 + i) * 12; RJ[o] = c; RJ[o + 2] = s; RJ[o + 5] = 1; RJ[o + 8] = -s; RJ[o + 10] = c; RJ[o + 3] = m[i * 3]; RJ[o + 7] = m[i * 3 + 1]; RJ[o + 11] = m[i * 3 + 2]; } }
    const pr = PR[3], u = pr.u, q = pr.a; gl.uniform4fv(u['uJ[0]'] || u.uJ, RJ); gl.bindBuffer(gl.ARRAY_BUFFER, rb); gl.vertexAttribPointer(q.aP, 3, gl.SHORT, false, 24, 0); gl.vertexAttribPointer(q.aO, 2, gl.UNSIGNED_BYTE, false, 24, 6); gl.vertexAttribPointer(q.aN, 4, gl.BYTE, true, 24, 8); gl.vertexAttribPointer(q.aJ, 4, gl.UNSIGNED_BYTE, false, 24, 12); gl.vertexAttribPointer(q.aW, 4, gl.UNSIGNED_BYTE, true, 24, 16); gl.vertexAttribPointer(q.aU, 2, gl.UNSIGNED_BYTE, true, 24, 20); gl.vertexAttribPointer(q.aS, 2, gl.UNSIGNED_SHORT, false, 24, 20); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ri); gl.drawElements(gl.TRIANGLES, (RN - 1) * 48, gl.UNSIGNED_SHORT, 0); api.draws++; api.tris += (RN - 1) * 16;
  }
  /* the saddle by itself, where somebody set it down. o: x, y, z, yaw; on: 'stand' (its wooden trestle) or the ground; see: [leather, cloth, iron, wood] that is there already; only: a list of pieces instead of the whole */
  api.saddle = function (o, fade) {
    const F = HU.frame; if (!F || !api.ready) return false; const dist = Math.hypot(o.x - camEx, o.y + .7 - camEy, o.z - camEz); if (dist > 45 || !(mirror() || api.labLight || frusSphere(o.x, o.y + .8, o.z, 1.2))) return false; now = clock(); const c = Math.cos(o.yaw || 0), s = Math.sin(o.yaw || 0), low_ = o.on === 'stand' ? 0 : J.tacklow - .012, k = o.sc || 1;
    for (let q = 0; q < NB; q++) { const d = q * 12; JM[d] = c * k; JM[d + 1] = 0; JM[d + 2] = s * k; JM[d + 3] = o.x; JM[d + 4] = 0; JM[d + 5] = k; JM[d + 6] = 0; JM[d + 7] = o.y - low_ * k; JM[d + 8] = -s * k; JM[d + 9] = 0; JM[d + 10] = c * k; JM[d + 11] = o.z; }
    light(o.x, o.y + .5, o.z); begin(); if (o.on === 'stand') tack(0, TO.t_stand[0], TO.t_stand[1], o, fade); if (o.only) { for (const n of o.only) if (TO['t_' + n]) tack(0, TO['t_' + n][0], TO['t_' + n][1], o, fade, o.see); } else if (o.see !== 0) { const a = o.cloth ? TO.t_blanket[0] : TO.t_saddle[0]; tack(0, a, TO.t_girth[0] - a, o, fade, o.see); } end(); cast(null, o.on === 'stand' ? 3 : 2); return true;
  };
  /* their shadow in the sun's map: the coarser list, standing as in the last picture; twelve of them at most, kept in fixed places */
  const CAST = []; for (let i = 0; i < 12; i++) CAST.push({ k: 0, f: -9, w: 0, h: 1, yw: 0, G: null, J: new Float32Array(NB * 12) }); let nc = 0, sl = null;
  function cast(G, what) { if (nc >= 12 || mirror()) return; const q = CAST[nc++]; q.w = what || 1; q.f = count; q.J.set(JM); if (G) { q.k = G.kind; q.h = 1 - Math.min(1, G.side ? G.roll : 0); q.yw = G.yaw; q.sc = G.sc; } }
  const VSL = `precision highp float;attribute vec3 aP;attribute vec2 aE;attribute vec4 aN,aD,aJ,aW,aR;uniform mat4 uL;uniform vec4 uYw;${SKIN}
void main(){four(aJ,aW);vec3 q=aP*${S1},o=aR.xyz*${S1},p=mv(q);float hg=aR.w*(1./30000.)*uYw.w;vec3 r=q-o;if(hg>0.){vec3 b=mv(o);p=b+mix(p-b,vec3(r.x*uYw.x+r.z*uYw.y,r.y,-r.x*uYw.y+r.z*uYw.x)*uYw.z,hg);}p+=normalize(cross(md(aD.xyz),md(aN.xyz))+vec3(1e-5))*(sign(aE.x)*.022);gl_Position=uL*vec4(p,1.);}`;
  HH.on('light116:shadow', function (M, PK) {
    try { if (!api.ready || !PK) return; let mode = 0, u = null, a = null; if (!sprog) try { sprog = L116.mk0(VS(true), PK); sl = L116.mk0(VSL, PK); } catch (x) { sprog = { p: null }; fail('shadow', x); } if (!sprog.p) return;
      for (const q of CAST) { if (q.f < count - 2) continue; if (mode !== 1) { mode = 1; u = sprog.u; a = sprog.a; gl.useProgram(sprog.p); gl.uniformMatrix4fv(u.uL, false, M); enableAttrs(a.aP, a.aJ, a.aW); }
        gl.uniform4fv(u['uJ[0]'] || u.uJ, q.J); if (q.w > 1) { gl.bindBuffer(gl.ARRAY_BUFFER, tb[0]); gl.vertexAttribPointer(a.aP, 3, gl.SHORT, false, 24, 0); gl.vertexAttribPointer(a.aJ, 4, gl.UNSIGNED_BYTE, false, 24, 12); gl.vertexAttribPointer(a.aW, 4, gl.UNSIGNED_BYTE, true, 24, 16); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, tib); gl.drawElements(gl.TRIANGLES, TO.t_saddle[1], gl.UNSIGNED_SHORT, TO.t_saddle[0] * 2); if (q.w > 2) gl.drawElements(gl.TRIANGLES, TO.t_stand[1], gl.UNSIGNED_SHORT, TO.t_stand[0] * 2); continue; }
        body(a, q.k, false); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib[1]); gl.drawElements(gl.TRIANGLES, J.off.i1[1], gl.UNSIGNED_SHORT, 0); }
      if (sl && sl.p) for (const q of CAST) { if (q.f < count - 2 || q.w > 1) continue; if (mode !== 2) { mode = 2; u = sl.u; a = sl.a; gl.useProgram(sl.p); gl.uniformMatrix4fv(u.uL, false, M); enableAttrs(a.aP, a.aE, a.aN, a.aD, a.aJ, a.aW, a.aR); } gl.uniform4fv(u['uJ[0]'] || u.uJ, q.J); gl.uniform4f(u.uYw, Math.cos(q.yw), Math.sin(q.yw), q.sc, q.h); locks(a, q.k, false); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, li[q.k][1]); gl.drawElements(gl.TRIANGLES, Math.floor(J.off['l1' + KIND[q.k]][1] * .45 / 3) * 3, gl.UNSIGNED_SHORT, 0); } } catch (x) { fail('shadow', x); }
  }, { id: 'light116-shadow@horse16', owner: 'claudeB' });
  api.frame = function () { count++; nc = 0; api.lastDraws = api.draws; api.lastTris = api.tris; api.lastMs = api.ms; api.draws = api.tris = api.ms = api.count = 0; };
  /* there is no horse on the island in the Keilan's own days [S: ISLAND-PEOPLE-1495.md], so their files are not asked for then */
  const time = () => { try { return typeof sea119Era === 'function' ? sea119Era() : 1; } catch (_) { return 1; } };
  HH.on('render:before', function () { if (mirror()) return; api.frame(); if (!asked && !(count & 31) && count > 200 && performance.now() > again && time() > 0) api.load(); }, { id: 'render@horse16', owner: 'claudeB', order: 12 });
  api.show = function (h) { if (!h) return; if (!api.ready) { if (performance.now() > again) api.load(); return; } try { api.draw(h); } catch (x) { fail('draw', x); } restoreProgE(); };
  /* for whoever sits on the horse that was drawn last, if it stands here: the seat's place, how far the back is tipped, to which side */
  api.under = (x, z) => { const G = api.sat; return G && G.f === count && Math.abs(G.x - x) < .6 && Math.abs(G.z - z) < .6 ? G.seat : null; };
  /* the same for one horse, as it stood in the last picture. eye: how high the eyes of a grown rider are over the ground, sitting on it */
  api.seatOf = who => { const G = all.get(who); return G && count - G.f < 3 ? G.seat : null; };
  api.eye = h => { const b = BREEDS[h && h.breed] || BREEDS.rider; return (J && J.seat ? J.seat[KIND[b[0]]] : b[0] ? 1.40 : 1.47) * b[1] + .78 * HSC; };
  api.of = h => all.get(h) || null; api.rigs = RIG; api.pieces = TO;
  api.lab = { all, B, R, P3, find, pose: () => JM, parts: () => PR.map(p => !!(p && p.p)), shadow: () => !!(sprog && sprog.p && sl && sl.p) };
  api.state = h => { const G = find(h); return { kind: KIND[G.kind], coat: G.coat, gait: G.gait, v: +G.v.toFixed(2), ph: +G.ph.toFixed(3), graze: +G.g.toFixed(2), rear: +G.rr.toFixed(2), buck: +G.bk.toFixed(2), side: +G.roll.toFixed(2), ear: G.ear.map(v => +v.toFixed(2)), blink: +G.blink.toFixed(2), seat: [...G.seat].map(v => +v.toFixed(3)), legs: G.legs.map(q => [q.up ? 1 : 0, +q.x.toFixed(4), +q.y.toFixed(4), +q.z.toFixed(4)]) }; };
  if (typeof window !== 'undefined') window.HORSE16 = api;
  return api;
})();
/* ===================== [THE HORSE] END ===================== */
