/* ===================== [THE ISLAND GOAT v1.14.66] BEGIN ===================== */
/* GOAT16 (30 Dec 2026, work sheet 46). Jessie: "Improve the goat animation, would it be easier to build new ones or improve our current ones", "Don't just use any goat, though. Do research on the goats that were there at the
   time ... be accurate", "Add a lot of paint ... make sure that it looks like fur around the body and then around the face. That's where I want you to give it detail", "not necessarily shading. The lighting in the game
   should do that. More like coloring".
   What: the islanders' own goat (the wild ones of the Caldera de Taburiente and the Desertas; docs/animals/GOATS.md), doe, buck and kid on one mesh with 43 bones, painted hair by hair, with loose fur. It is drawn wherever the
   game has a living goat72: wild, in Oren's pen, in the round-up, the hunt, Lisuna's morning, kids that are kept.
   Movement is worked out from how far the animal really went, so no hoof slides: each hoof stands on one place of the ground until its turn comes. Walk (four beats, hind before fore), trot (diagonal pairs) and bound, by speed
   and size; stride from speed and leg [S: Alexander and Jayes 1983, GOATS.md 5]. The shoulder blade slides, the wrist folds forward, stifle and hock close together. Eating it bites and tugs (154 a minute), lying down it chews
   the cud (79); it goes down wrists first and gets up hind end first; the slit of the eye stays level whichever way the head hangs [S: Banks et al. 2015].
   How it is made: tools/animals/goat (README.md there). Costs: 15,500 triangles near, 4,000 from 7 m, 930 from 24 m; loose fur only near. The old goats (011, 012, 054f) are gone: until its files are read (asked for before one is near) a goat is not drawn. */
/* HERD16(SP): what goats and bulls have in common, which is nearly everything. SP says what is their own: files, measures, coats, how they hold neck and tail, how the knife goes. The goat's SP stands below, the bull's in 055zzzzzzzz.
   Both draw with the same programs where their text is the same, so a second kind of animal costs no second build. */
const PROG16 = new Map(), cl16 = (v, a, b) => v < a ? a : v > b ? b : v;
const HERD16 = SP => {
  const api = { ready: false, err: '', draws: 0, tris: 0, ms: 0, seen: 0 }, LS = LEADSKIN16, DIR = 'characters/animals/', der = LS.der, NB = 43, TYPE = SP.type, TYPES = SP.types || [SP.type];
  const mk = (v, f) => { const k = v + f; let q = PROG16.get(k); if (!q) PROG16.set(k, q = mkProg(v, f)); return q; };
  const low = () => { try { return (S.quality ?? 1) === 0 || HU.res < .7; } catch (_) { return false; } }, clock = () => api.clock != null ? api.clock : performance.now(), cl = (v, a, b) => v < a ? a : v > b ? b : v, sm = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, TAU = Math.PI * 2;
  const fail = (w, x) => { api.err = w + ': ' + String(x && x.message || x); try { console.warn(SP.id, api.err); } catch (_) {} };
  const COATS = SP.coats; api.coats = COATS;
  /* ================= 1. the files, a piece a picture ================= */
  let J = null, sb = null, kb = [null, null, null], ib = [null, null, null], cb = [null, null, null], corner = null, texA = null, texB = null, asked = 0, again = 0, born = 0; const STR = 24, KIND = SP.kinds;
  const frame = () => new Promise(r => { let done = false; const go = () => { if (!done) { done = true; r(); } }; requestAnimationFrame(go); setTimeout(go, 150); });
  function buf(t, data) { const keep = gl.getParameter(t === gl.ARRAY_BUFFER ? gl.ARRAY_BUFFER_BINDING : gl.ELEMENT_ARRAY_BUFFER_BINDING), b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, data, gl.STATIC_DRAW); gl.bindBuffer(t, keep); return b; }
  function texture(src) {
    const unit = gl.getParameter(gl.ACTIVE_TEXTURE); gl.activeTexture(gl.TEXTURE0); const old = gl.getParameter(gl.TEXTURE_BINDING_2D), t = gl.createTexture(), an = gl.getExtension('EXT_texture_filter_anisotropic'); let im = src;
    if (low() && src.width > 1024 && !src.pressed16) { im = document.createElement('canvas'); im.width = src.width >> 1; im.height = src.height >> 1; const c = im.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(src, 0, 0, im.width, im.height); }
    gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); if (an) gl.texParameteri(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, low() ? 2 : 8);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.bindTexture(gl.TEXTURE_2D, old); gl.activeTexture(unit); return t;
  }
  api.load = async function () {
    if (asked) return; asked = 1;
    try {
      const get = (u, k) => fetch(DIR + u).then(r => { if (!r.ok) throw new Error(u + ' ' + r.status); return r[k](); }); const j = await get(SP.file + '.json', 'json'), v = '?v=' + j.v, b = await get(SP.file + '.bin' + v, 'arrayBuffer'), at = (k, T, s) => new T(b, j.off[k][0], s ? j.off[k][1] * s / T.BYTES_PER_ELEMENT : j.off[k][1]);
      await frame(); sb = buf(gl.ARRAY_BUFFER, at('shared', Uint8Array, STR)); for (let i = 0; i < 3; i++) { await frame(); kb[i] = buf(gl.ARRAY_BUFFER, at(KIND[i], Uint8Array, 12)); ib[i] = buf(gl.ELEMENT_ARRAY_BUFFER, at('i' + i, Uint16Array)); }
      for (let i = 0; i < 3; i++) { await frame(); cb[i] = buf(gl.ARRAY_BUFFER, at('c' + KIND[i], Uint8Array, 28)); }
      corner = buf(gl.ARRAY_BUFFER, new Float32Array([-1, 0, 1, 0, -1, 1, 1, 1, -1, 0, 1, 0, -1, .3, 1, .3, -1, .62, 1, .62, -1, 1, 1, 1]));   // four corners for the short fur, eight for the long
      J = j; for (let i = 0; i < 3; i++) RIG[i] = rig(KIND[i]);
      const [a, c] = await Promise.all([ASTC1500.image(DIR + SP.file + '-paint.jpg' + v), ASTC1500.image(DIR + SP.file + '-coat.jpg' + v)]); await frame(); texA = texture(a); await frame(); texB = texture(c); await frame(); program(); await frame(); fprogram(); await frame(); deadProgs(0); await frame(); deadProgs(1); api.ready = !!(prog && prog.p && fpr && fpr.p);
    } catch (x) { fail('load', x); asked = 0; again = performance.now() + 5000; }   // no net for a moment: asked for again
  };
  /* ================= 2. the look ================= */
  let prog = null, fpr = null, sprog = null, dprog = null, dfpr = null;
  /* what the knife, the birds and the sun have done, worked out from where on the goat a point lies (its place at rest, in metres of a grown goat).
     uSk: how far the left and the right side are peeled, up to where along the body the skin is drawn off (z, tail to head), the legs. uSm: neck and head bare, shanks off, belly opened, how long the cuts are.
     uRo: green, dark, dry, eaten. uRp: swollen, sunk, hair lost, cuts round the feet */
  const DEAD = `uniform vec4 uSk,uSm,uRo,uRp;uniform float uKd;
float dH(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float dN(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 e=vec2(0.,1.);return mix(mix(mix(dH(i),dH(i+e.yxx),f.x),mix(dH(i+e.xyx),dH(i+e.yyx),f.x),f.y),mix(mix(dH(i+e.xxy),dH(i+e.yxy),f.x),mix(dH(i+e.xyy),dH(i+e.yyy),f.x),f.y),f.z);}
${SP.where}float round_(vec3 q){return atan(abs(q.x),q.y-axis(q.z))/3.14159;}   // 0 along the back, 1 along the belly
/* x: hide off by the knife. y: how near its edge. z: opened by birds, or the belly cut. w: nothing there */
vec4 gone(vec3 q){float nk=isNeck(q),lg=isLeg(q),ph=round_(q),w=(dN(q*38.)-.5)*.035,D=q.x>0.?uSk.y:uSk.x,x=0.,ed=0.,o=0.,off=0.;
 float side=${SP.split ? '-1.' : 'D>.001?ph-(1.-D)+w:-1.'},pull=${SP.split ? 'abs(uSk.z)<.5?min(q.z-uSk.x+w,uSk.y-q.z+w):-1.' : 'uSk.z<5.?q.z-uSk.z+w:-1.'},legs=uSk.w>.001?q.y-mix(${SP.cut[0]},q.z<0.?${SP.cut[1]}:${SP.cut[2]},uSk.w)+w*.5:-1.;float tr=(1.-nk)*(1.-lg);
 x=max(step(0.,side)*tr,max(step(0.,pull)*(1.-nk)*(1.-step(q.z,-.05)*lg),max(step(0.,legs)*lg,step(.5,nk)*step(.25,uSm.x)*(1.-isHead(q)))));
 if(uSm.x>.25&&isEar(q)*(1.-isHead(q))>.5)off=1.;
${SP.split ? ` float pc=lg>.5&&q.y<(q.z<0.?${SP.cut[3]}:${SP.cut[4]})+w*.3&&uSm.y>(q.z<0.?2.5:.5)+step(q.x,0.)?1.:0.;pc=max(pc,max(step(.5,uSm.w)*isTail(q),step(.5,uSm.x)*isHead(q)));if(uSk.z<-5.)return vec4(0.,0.,0.,1.-pc);if(pc>.5)off=1.;` : ` if(uSm.y>.5&&lg>.5&&q.y<(q.z<0.?${SP.cut[3]}:${SP.cut[4]})+w*.3)off=1.;`}
 float be=step(.93-.05*uSm.z,ph)*tr*step(-.20,q.z)*step(q.z,.20);if(uSm.z>.05&&be>.5&&abs(q.x)<.012+.045*uSm.z)off=max(off,step(.1,uSm.z)*step(abs(q.x),.006+.042*uSm.z));
 float E=uRo.w;if(E>.02){vec3 k=(q-vec3(.06,.44,.17))/vec3(.16,.15,.30);k.x=(abs(q.x)-.05)/.16;float m=E*1.75-length(k)*.62-.12+(dN(q*13.)-.5)*.42+(dN(q*46.)-.5)*.14;m-=lg*.45*(1.-E)+nk*.25*(1.-E);o=smoothstep(0.,.10,m);
  float rib=step(-.24,q.z)*step(q.z,.19)*step(.10,ph)*step(ph,.86)*tr,s=abs(fract((q.z+.24+(ph-.4)*.10)/.034)-.5)*2.,gap=rib*step(.42,s);
  if(m>.10&&tr>.5){if(rib>.5){if(gap>.5&&m>.16)off=1.;}else if(ph>.55&&q.z>.05&&q.z<.27&&m>.26)off=1.;}}
 return vec4(x,ed,o,off);}
float loss(vec3 q){return uRp.z*(.55+.9*dN(q*9.));}
float swell(vec3 q,float ho){float nk=isNeck(q),lg=isLeg(q),tr=(1.-nk)*(1.-lg),ph=round_(q),m=tr*smoothstep(-.32,-.18,q.z)*smoothstep(.40,.22,q.z);float s=uRp.x*(.050*m*(.45+.55*smoothstep(.15,.7,ph))+.006*(1.-ho));
 if(isEar(q)>.5)return 0.;vec4 g=gone(q);float bone=smoothstep(.35,.9,uRo.w)*(1.-ho)*g.z;s-=uRp.y*(1.-ho)*(m*(.016+.012*sin(q.z*185.)*step(.2,ph)*step(ph,.8))+.006*nk+lg*.0035);s-=bone*(lg*.0045+nk*.012*smoothstep(.80,.74,q.y));return s-g.x*.004;}`;
  const FLESH = `varying vec3 vI;
#define INSIDE ${SP.split ? 'isEar(vQ)<.5' : '(isNeck(vQ)<.5||uRo.w>.5)'}
/* rot on the hide: green over the belly, then dark, then dry; the hair slips and leaves bare hide. Where birds have been: red, then brown, then bone */
vec3 rotten(vec3 c,vec4 ga,vec3 a,vec3 b,float ho,inout float fl){if(ho>.5)return mix(c,c*vec3(.86,.84,.80),clamp(uRo.z,0.,1.)*.6);float n1=gN(vQ*7.),n2=gN(vQ*31.),ph=round_(vQ);
 float g=clamp(uRo.x,0.,1.)*smoothstep(.25,.75,n1*.7+ph*.5);c=mix(c,vec3(.245,.245,.175)*(.6+.8*a.z),g*.46);c=mix(c,vec3(.13,.095,.075)*(.6+.8*a.z),clamp(uRo.y,0.,1.)*(.35+.5*n1));
 float bald=smoothstep(-.06,.10,loss(vQ)-n2*.55-.18);vec3 hide=mix(vec3(.30,.27,.19),mix(vec3(.17,.115,.08),vec3(.37,.27,.18),clamp(uRo.z,0.,1.)),max(uRo.y,uRo.z))*(.75+.5*n2);hide=mix(hide,hide*vec3(.42,.44,.47)+vec3(.018),uSp[3].z);c=mix(c,hide,bald*.9);
 c=mix(c,vec3(dot(c,vec3(.33)))*vec3(1.12,1.,.84),clamp(uRo.z,0.,1.)*.45);
 if(ga.z>.01){float dry=clamp(uRo.z*.9+uRo.y*.35,0.,1.);vec3 raw=mix(vec3(.255,.056,.048),vec3(.17,.095,.065),dry)*(.55+.9*n2),bo=mix(vec3(.52,.36,.29),vec3(.60,.545,.44),dry)*(.62+.6*gN(vQ*90.)*(.5+n2));float sh=gN(vec3(vQ.x*50.,vQ.y*24.,vQ.z*120.)),near=max(max(step(-.24,vQ.z)*step(vQ.z,.19)*step(.10,ph)*step(ph,.86)*(1.-isLeg(vQ))*(1.-isNeck(vQ)),smoothstep(.13,.06,ph)*(1.-isLeg(vQ))),isLeg(vQ)*smoothstep(.36,.30,vQ.y)),deep=near*smoothstep(.55,1.,ga.z)*smoothstep(.45,.75,uRo.w*.75+.35*sh+.25*dry-.12*n1);raw=mix(raw,vec3(.23,.155,.10)*(.5+.75*sh)*(.8+.5*n2),dry*.8);c=mix(c,mix(raw,bo,deep),ga.z);fl=step(.35,ga.z);}
 return c;}
/* under the skin: red muscle in its bundles, the pale fell over it, fat along the back and the rump, ribs through the thin of the side; the cuts themselves */
vec3 flesh(vec3 c,vec3 a,vec3 b,vec3 n,float ho,inout float fl,inout float oc){vec4 g=gone(vQ);float ph=round_(vQ),lg=isLeg(vQ),nk=isNeck(vQ),tr=(1.-lg)*(1.-nk);
 if(g.x>.5&&ho<.5){float st=gN(vec3(vQ.x*60.,vQ.y*16.+vQ.z*30.,vQ.z*90.-vQ.y*70.)),big=gN(vQ*15.),fi=a.z*.5+b.x*.5;vec3 m=mix(${SP.meat[0]},${SP.meat[1]},st*.55+fi*.45),fell=${SP.meat[2]},fat=${SP.meat[3]};
  float rb=tr*step(-.22,vQ.z)*step(vQ.z,.17)*smoothstep(.16,.3,ph)*smoothstep(.85,.7,ph)*smoothstep(.45,.9,abs(fract((vQ.z+.24+(ph-.4)*.10)/.034)-.5)*2.);m=mix(m,vec3(.62,.45,.41),rb*.42);
  float fine=gN(vec3(vQ.x*210.,vQ.y*60.+vQ.z*90.,vQ.z*260.-vQ.y*190.));m*=.82+.36*fine;
  m=mix(m,fell*(.86+.22*fine),smoothstep(.40,.95,big*.62+st*.28+fi*.22)*.80);   // the thin white skin over the muscle, in sheets
  m=mix(m,fat*(.88+.2*fine),tr*smoothstep(${SP.meat[4]},gN(vQ*11.+3.)*.62+.42*smoothstep(.22,.0,ph)+.16*smoothstep(.1,.3,vQ.z)+.12*st)*.8);   // a goat lays little fat under the hide: along the back and at the root of the tail; a bull more
  m=mix(m,vec3(.17,.02,.022),smoothstep(.80,.92,gN(vQ*24.+9.))*.45);float vn=abs(gN(vec3(vQ.x*22.,vQ.y*22.,vQ.z*9.)+5.)-.5);m=mix(m,vec3(.20,.035,.06),smoothstep(.022,.0,vn)*.42*smoothstep(.35,.6,big));fl=1.;oc=max(oc,.5);return m;}
 float cut=0.,inw=normalize(vI).x*sign(vQ.x);${SP.split ? '' : 'if(uSm.w>0.&&abs(vQ.x)<.0045&&ph>.6&&tr>.5)cut=step(vQ.z,-.32+.66*uSm.w);'}if(uRp.w<0.&&lg>.5&&ho<.5&&inw<-.985&&vQ.y>.05&&vQ.y<.06-.4*uRp.w)cut=1.;
 if(uRp.w>0.){float y0=vQ.z<0.?${SP.cut[1]}:${SP.cut[5]};cut=max(cut,lg*step(abs(vQ.y-y0),.0035)*step(vQ.z<0.?.1:.5,uRp.w));cut=max(cut,step(.4,uRp.w)*step(abs((-vQ.z-.255)*.8+(vQ.y-.56)*.6-.06),.003)*step(.5,nk));}
 if(cut>.5){fl=1.;return vec3(.25,.026,.026);}return c;}`;
  const SKIN = `uniform vec4 uJ[129];vec4 r0,r1,r2;void jt(float j,float w){int i=int(j*3.+.5);r0+=uJ[i]*w;r1+=uJ[i+1]*w;r2+=uJ[i+2]*w;}
vec3 mv(vec3 p){return vec3(dot(r0,vec4(p,1.)),dot(r1,vec4(p,1.)),dot(r2,vec4(p,1.)));}vec3 md(vec3 p){return vec3(dot(r0.xyz,p),dot(r1.xyz,p),dot(r2.xyz,p));}`;
  const VS = (sun, dead) => `precision highp float;attribute vec4 aP,aJ,aW;${sun ? 'uniform mat4 uL;' : 'attribute vec4 aN,aF,aMa,aMb;attribute vec2 aU;uniform mat4 uVP;uniform vec3 uCam;varying vec4 vN,vT,vP,vU;varying vec3 vQ;uniform float uPs;'}
${SKIN}${dead ? DEAD + 'varying vec3 vI;' : ''}
void main(){r0=r1=r2=vec4(0.);jt(aJ.x,aW.x);jt(aJ.y,aW.y);jt(aJ.z,aW.z);jt(aJ.w,aW.w);vec3 q=aP.xyz*.00005;${dead ? 'vI=aN.xyz;q+=normalize(aN.xyz)*swell(q*uPs,aMb.x)/uPs;' : ''}vec3 p=mv(q);${sun ? 'gl_Position=uL*vec4(p,1.);}' : `
 vN=vec4(normalize(md(aN.xyz)),aMa.w);vT=vec4(normalize(md(aF.xyz)),aMb.x);vP=vec4(p,length(p-uCam));vU=vec4(aU,aMb.w,aP.w*.00005);vQ=aP.xyz*(.00005*uPs);gl_Position=uVP*vec4(p,1.);}`}`;
  /* the colour of a hair, the same for the painted hide and the loose fur. m: dark, pale, tone, rust. q: where on the goat (for the patches) */
  const TINT = `uniform vec3 uCo[5];uniform vec4 uK,uPa;   // uCo: hair dark, hair light, marking, pale, patch. uK: how strong marking, pale, rust; how much is patched. uPa: size of the patches, whose they are, light skin, wet
float gH(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float gN(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 e=vec2(0.,1.);return mix(mix(mix(gH(i),gH(i+e.yxx),f.x),mix(gH(i+e.xyx),gH(i+e.yyx),f.x),f.y),mix(mix(gH(i+e.xxy),gH(i+e.yxy),f.x),mix(gH(i+e.xyy),gH(i+e.yyy),f.x),f.y),f.z);}
vec3 tint(vec4 m,vec3 q){vec3 c=mix(uCo[0],uCo[1],m.z);c*=1.+(m.w-.5)*uK.z*vec3(.34,-.02,-.36);
 if(uPa.x<0.){vec2 g=q.zy*vec2(19.,20.);g.x+=.5*mod(floor(g.y),2.);vec3 i=vec3(floor(g),q.x>0.?1.:2.)+floor(uPa.y);vec2 f=fract(g)-.5-(vec2(gH(i),gH(i+7.))-.5)*.62;f*=vec2(.8+.5*gH(i+5.),1.);c=mix(c,uCo[4]*(.66+.6*m.z),smoothstep(.07,-.07,length(f)-uK.w*(.5+.9*gH(i+3.))+(m.z-.5)*.24)*smoothstep(-uPa.x,.03-uPa.x,q.y)*smoothstep(-.34,-.27,q.z));}   // a fawn's: round, in rows, on the back and the flanks only
 else if(uK.w>0.){vec3 s=vec3(q.x,q.y,q.z)*uPa.x+uPa.y;float n=gN(s)*.55+gN(s*2.1+3.)*.29+gN(s*4.3+7.)*.16;c=mix(c,uCo[4]*(.72+.55*m.z),smoothstep(-.03,.03,uK.w-n+(m.z-.5)*.16));}
 c=mix(c,uCo[2]*(.55+m.z),m.x*uK.x);return mix(c,uCo[3]*(.76+.42*m.z),m.y*uK.y);}`;
  /* light on hair: it goes along the hair, not off a plane [S: Kajiya and Kay 1989], and a coat is soft at its edge. The paint has no shade in it: all of that comes from here */
  const FUR = `vec3 furLit(vec3 al,vec3 n,vec3 t,vec3 v,float oc,float wet,float sh){vec3 hm=lsHem(n.y),am=hm+lsP;am=lsSide(am*am,n);vec3 su=(2.*hm+lsC)*lsC,fi=(2.*hm+lsE)*lsE;float nl=dot(n,lsD),nv=clamp(dot(n,v),0.,1.),tl=dot(t,lsD),wr=.22,d=clamp((nl+wr)/(1.+wr),0.,1.),q=clamp((dot(n,lsQ)+wr)/(1.+wr),0.,1.);
 d*=mix(1.,.72+.42*sqrt(max(0.,1.-tl*tl)),.75);vec3 l=al*(am*lsAO(oc,al)+su*(d*lsS*mix(.55,1.,oc))+fi*(q*lsU*mix(.55,1.,oc)));
 vec3 h=normalize(lsD+v);float th=dot(t,h),s=max(0.,1.-th*th),g=smoothstep(-.12,.35,nl)*lsS;l+=su*(g*sh*((.018+al*.10)*pow(s,mix(mix(42.,16.,uSp[3].z),90.,wet))*(1.+2.2*wet)+al*.22*pow(s,9.)));
 float r=pow(1.-nv,3.);l+=(al*.9+.012)*(r*(1.-.6*wet))*(am*oc*.7+su*(lsS*(.25*d+.95*smoothstep(-.6,.2,nl)*clamp(dot(-v,lsD)*.5+.5,0.,1.)))+fi*(lsU*q*.5));return l;}`;
  const FS = dead => `${LS.ext}precision highp float;uniform sampler2D uA,uB;uniform vec3 uCam;uniform vec4 uEy,uBl;uniform float uAlpha,uNear;uniform vec2 uFeet;uniform vec3 uSp[4];varying vec4 vN,vT,vP,vU;varying vec3 vQ;${FOGF}${LS.glsl}${TINT}${FUR}${dead ? DEAD + FLESH : ''}
void main(){${dead ? 'vec4 ga=gone(vQ);if(ga.w>.5)discard;' : ''}vec3 v=normalize(uCam-vP.xyz),n=normalize(vN.xyz),t=normalize(vT.xyz-n*dot(n,vT.xyz));lsLight(0.);lsEye();float oc=clamp(vN.w,0.,1.),wet=uPa.w;vec3 l;
 ${dead ? 'if(vU.z>.9&&max(max(uRo.w,uRo.y),uRo.z)>.55){gl_FragColor=vec4(post(lsOut(lsLin(vec3(.05,.03,.025))*(lsHem(n.y)*lsHem(n.y)*.5)),vP.w),uAlpha);return;}' : ''}if(vU.z>.9){   // the eye: amber, darker at the rim, the pupil a level slit. uEy: how far shut, the lie of the slit, its height
  vec2 q=(vU.xy-.5)/.4,z=vec2(q.x*uEy.y+q.y*uEy.z,-q.x*uEy.z+q.y*uEy.y);float r=length(q),a=atan(q.y,q.x),k=gN(vec3(a*7.,r*3.,uPa.y))*.55+gN(vec3(a*23.,r*2.,1.))*.45;vec3 c=mix(uSp[1],uSp[2],k)*mix(1.,.55,smoothstep(.25,.80,r));c=mix(c,vec3(.085,.055,.04),smoothstep(.80,.92,r));
  float pu=uEy.w<0.?1.-smoothstep(-.03,.03,r+uEy.w):1.-smoothstep(-.03,.03,max(abs(z.y)-uEy.w,abs(z.x)-.56)+max(0.,abs(z.x)-.44)*.8);c=mix(c,vec3(.012,.012,.016),pu);float lid=z.y-(1.05-2.2*uEy.x);vec3 al=lsLin(c);vec3 hm=lsHem(n.y)+lsP,su=(2.*lsHem(n.y)+lsC)*lsC;float sh=mix(.45,1.,smoothstep(.95,.1,z.y));
  l=al*(hm*hm*oc*sh+su*(clamp((dot(n,lsD)+.25)/1.25,0.,1.)*lsS*sh)+(2.*lsHem(n.y)+lsE)*lsE*(clamp(dot(n,lsQ)*.8+.2,0.,1.)*lsU))+lsSpec(su,n,v,.09,oc,.04,.2)*${SP.pupil < 0 ? '.75' : '1.3'};if(lid>0.){vec3 s=lsLin(vec3(.13,.09,.08));l=s*(hm*hm*oc+su*(clamp(dot(n,lsD),0.,1.)*lsS))+lsSpec(su,n,v,.5,oc,.03,.1)*.5;}}
 else{vec3 a=texture2D(uA,vU.xy).xyz,b=texture2D(uB,vU.xy).xyz;float ho=clamp(vT.w,0.,1.),sk=b.z*(1.-ho);
  ${der ? 'if(uNear>.01){float h=b.x;vec2 ux=dFdx(vU.xy),uy=dFdy(vU.xy),dh=vec2(texture2D(uB,vU.xy+ux).x-h,texture2D(uB,vU.xy+uy).x-h);vec3 px=dFdx(vP.xyz),py=dFdy(vP.xyz),r1=cross(py,n),r2=cross(n,px);float dt=dot(px,r1);vec3 gd=sign(dt)*(dh.x*r1+dh.y*r2)*(mix(.0016,.0010,ho)*uSp[3].y*uNear)/max(abs(dt),1e-12);gd/=1.+length(gd)*.9;n=normalize(n-gd);}' : ''}
  vec3 c=tint(vec4(a.xy*(1.-ho),a.z,b.y),vQ);vec3 kd=uSp[0]*(.55+.9*a.z)*(1.-.72*a.x);c=mix(c,kd,sk);vec3 hc=vec3(.40,.335,.265)*(.45+1.1*a.z)*(1.-uSp[3].x*a.x)+vec3(.62,.55,.43)*(a.y*.45);c=mix(c,hc,ho);
  if(vU.z>.25)c=mix(c,vec3(.16,.075,.07)*(.7+.6*a.z),smoothstep(.25,.45,vU.z));
  float hh=(vP.y-uFeet.x)*uFeet.y,mud=(1.-smoothstep(.01,.16,hh+(a.z-.5)*.10))*.42;c=mix(c,vec3(.20,.175,.15)*(.6+.7*a.z),mud);
  if(uBl.w>0.){vec3 q=vQ-uBl.xyz;float run=step(q.y,0.)*smoothstep(.022,.0,abs(q.z+sin(q.y*40.)*.006))*smoothstep(-.22*uBl.w,.0,q.y),g=max(smoothstep(.045,.012,length(q)),run)*uBl.w*smoothstep(.25,.55,a.z+.25*b.x+.2);c=mix(c,vec3(.23,.022,.016)*(.6+.6*a.z),g*.92);wet=max(wet,g*.6);}
  ${dead ? 'float fl=0.;c=rotten(c,ga,a,b,ho,fl);if(!gl_FrontFacing&&INSIDE){c=mix(vec3(.21,.055,.045),vec3(.20,.13,.085),clamp(uRo.z+uRo.y*.4,0.,1.))*(.6+.6*a.z);fl=1.;n=-n;oc*=.6;}c=flesh(c,a,b,n,ho,fl,oc);if(fl>.5){vec3 al=lsLin(clamp(c,0.,1.)),hm=lsHem(n.y)+lsP,su=(2.*lsHem(n.y)+lsC)*lsC;float d=clamp((dot(n,lsD)+.15)/1.15,0.,1.),dry=clamp(uRo.z,0.,1.);vec3 fs=lsSpec(su,n,v,mix(.30,.62,dry),oc,.04,.18);fs=mix(fs,vec3(dot(fs,vec3(.30,.59,.11)))*vec3(1.06,1.,.96),.75);vec3 am=hm*hm;am=mix(am,vec3(dot(am,vec3(.30,.59,.11)))*vec3(1.46,.93,.80),.86);l=al*(am*lsAO(oc,al)+su*(d*lsS)+(2.*lsHem(n.y)+lsE)*lsE*(clamp(dot(n,lsQ)*.8+.2,0.,1.)*lsU))+fs*(1.2-dry*.8);gl_FragColor=vec4(post(lsOut(l),vP.w),uAlpha);return;}' : ''}
  vec3 al=lsLin(clamp(c,0.,1.));al*=mix(1.,.52,wet*(1.-.6*ho));float gap=mix(1.,.52+.62*b.x,uNear*(1.-ho)*(1.-sk));oc*=gap;   // between the hairs it is darker, as deep as the hairs stand there and no more
  if(ho>.5){vec3 hm=lsHem(n.y)+lsP,su=(2.*lsHem(n.y)+lsC)*lsC;float d=clamp((dot(n,lsD)+.08)/1.08,0.,1.);l=al*(hm*hm*lsAO(oc,al)+su*(d*lsS)+(2.*lsHem(n.y)+lsE)*lsE*(clamp(dot(n,lsQ),0.,1.)*lsU))+lsSpec(su,n,v,mix(.52,.30,wet),oc,.04,.12)*.75;}
  else{float gl=1.-sk;if(uSp[3].z>0.){t=normalize(t+n*(((a.z-.5)*.7+(b.x-.5)*.5)*uSp[3].z));gl*=.12+.30*b.x;}l=furLit(al,n,t,v,oc,wet,gl);if(sk>.02){vec3 su=(2.*lsHem(n.y)+lsC)*lsC;l+=lsSpec(su,n,v,mix(.46,.28,wet),oc,.035,.15)*sk;}}}
 gl_FragColor=vec4(post(lsOut(l),vP.w),uAlpha);}`;
  /* the loose fur: small blades, each cut into single hairs. The short lie nearly flat and break up the outline, the long are the crest, the beard, the mane, the fringe */
  const VF = dead => `precision highp float;attribute vec2 aC;attribute vec3 aP;attribute vec2 aL;attribute vec4 aN,aD,aJ,aW,aM;uniform mat4 uVP;uniform vec3 uCam;uniform vec4 uWi;uniform float uPs,uFs;varying vec4 vN,vT,vP,vM;varying vec3 vQ,vE;${SKIN}${dead ? DEAD : ''}
void main(){${dead ? 'vec3 qd=aP*.00005*uPs;vec4 ga=gone(qd);if(ga.x+ga.y+ga.z+ga.w>.02||aN.w*.5+.5<loss(qd)){gl_Position=vec4(2.,2.,2.,1.);return;}' : ''}r0=r1=r2=vec4(0.);jt(aJ.x,aW.x);jt(aJ.y,aW.y);jt(aJ.z,aW.z);jt(aJ.w,max(0.,1.-aW.x-aW.y-aW.z));vec3 q=aP*.00005;${dead ? 'q+=normalize(aN.xyz)*swell(qd,0.)/uPs;' : ''}vec3 p=mv(q),n=normalize(md(aN.xyz)),d=normalize(md(aD.xyz));float e=aC.y,L=aL.x*.001*uFs,k=aD.w,id=aN.w,lg=smoothstep(.028,.075,aL.x*.001);if(L*.0+aW.w<0.)k=0.;
 vec3 c=normalize(d+n*(k*1.1+.02)),g=mix(d,vec3(0.,-1.,0.),lg*.75*(1.-k));vec3 dr=normalize(mix(c,g,e*(.35+.55*lg)));p+=dr*(L*e);
 float w=sin(uWi.x*(3.1+id*1.7)+id*40.+q.z*9.)*.5+.5;p+=(uWi.yzw*(.35+.65*w))*(L*e*e*(.25+lg));
 vec3 v=uCam-p;float D=length(v);vec3 s=normalize(cross(dr,v)+1e-6);s=normalize(mix(s,normalize(cross(dr,n)+1e-6)*sign(dot(cross(dr,n),s)+1e-5),.35*(1.-lg)));float b=aL.y*.0001*uFs*(.75+.25*lg)*mix(1.,.55,e*lg);b=max(b,D*.0009);p+=s*(aC.x*b);
 vN=vec4(normalize(n+dr*.25*e),aW.w);vT=vec4(dr,aC.x);vP=vec4(p,D);vM=aM;vQ=q*uPs;vE=vec3(e,id,lg);gl_Position=uVP*vec4(p,1.);}`;
  const FF = dead => `${LS.ext}precision highp float;uniform vec3 uCam;uniform vec3 uSp[4];uniform float uAlpha;varying vec4 vN,vT,vP,vM;varying vec3 vQ,vE;${FOGF}${LS.glsl}${TINT}${FUR}${dead ? 'uniform vec4 uRo;' : ''}
float h1(float x){return fract(sin(x*127.1+11.7)*43758.5453);}
void main(){float e=vE.x,id=vE.y*255.,m=mix(4.5,5.5,vE.z),a=vT.w*.5+.5;a+=(sin(e*4.+id)-sin(id))*.09*e;float s=a*m+id*.37,i=floor(s),f=abs(fract(s)-.5)*2.,r=h1(i+id*7.3),px=${der ? 'fwidth(s)' : 'vP.w*.25'},len=.50+.50*r,w=(1.-e/len)*1.55*mix(1.15,.62,e);if(a<0.||a>1.||w-f<mix(0.,-.35,smoothstep(.5,1.5,px))||e>len||e<vE.z*.30*h1(i*3.1+id))discard;
 vec3 v=normalize(uCam-vP.xyz),n=normalize(vN.xyz),t=normalize(vT.xyz);if(!gl_FrontFacing&&vE.z>.5)n=normalize(n+v*.4);n=normalize(n+cross(t,v)*((r-.5)*mix(.5,1.5,vE.z)));lsLight(0.);lsEye();vec4 k=vM;k.z=clamp(k.z+(r-.5)*.40+(e-.4)*.22,0.,1.);vec3 kc=tint(k,vQ);${dead ? 'kc=mix(kc,vec3(.29,.28,.215)*(.6+.7*k.z),clamp(uRo.x,0.,1.)*.26);kc=mix(kc,vec3(.15,.115,.09),clamp(uRo.y,0.,1.)*.55);kc=mix(kc,vec3(dot(kc,vec3(.33)))*vec3(1.08,1.,.86),clamp(uRo.z,0.,1.)*.45);' : ''}vec3 al=lsLin(clamp(kc,0.,1.))*mix(1.,.52,uPa.w);
 float oc=clamp(vN.w,0.,1.)*mix(mix(.86,.60,vE.z),1.,smoothstep(0.,.55,e));gl_FragColor=vec4(post(lsOut(furLit(al,n,t,v,oc,uPa.w,1.-.68*uSp[3].z)),vP.w),uAlpha);}`;
  function program() { if (!prog) try { prog = mk(VS(false), FS(false)); } catch (x) { prog = { p: null }; fail('program', x); } return prog; }
  function fprogram() { if (!fpr) try { fpr = mk(VF(false), FF(false)); } catch (x) { fpr = { p: null }; fail('fur', x); } return fpr; }
  function deadProgs(k) { const c = k ? dfpr : dprog; if (!c) try { const p = k ? mk(VF(true), FF(true)) : mk(VS(false, true), FS(true)); if (k) dfpr = p; else dprog = p; } catch (x) { if (k) dfpr = { p: null }; else dprog = { p: null }; fail('dead' + k, x); } return k ? dfpr : dprog; }
  /* ================= 3. bones ================= */
  const RIG = [null, null, null], BN = {}; let B = null;   // B: the bones by name
  const R = new Float32Array(NB * 9), P3 = new Float32Array(NB * 3), JM = new Float32Array(NB * 12), ANG = new Float32Array(4 * 7);   // turned how, where, and as the chip gets it; the angles of the legs
  const TK = new Float32Array(5);
  const LEGS = [['scapula', 'humerus', 'radius', 'cannon', 'pastern', 'hoof', 'R'], ['scapula', 'humerus', 'radius', 'cannon', 'pastern', 'hoof', 'L'], ['femur', 'tibia', 'metatarsus', 'hpastern', 'hhoof', '', 'R'], ['femur', 'tibia', 'metatarsus', 'hpastern', 'hhoof', '', 'L']];
  const down = (y, z) => Math.atan2(-z, -y);   // how far a line that hung straight down has swung forward
  function rig(name) {
    const r = J.rest[name], o = new Float32Array(NB * 3); r.forEach((p, i) => { o[i * 3] = p[0]; o[i * 3 + 1] = p[1]; o[i * 3 + 2] = p[2]; }); if (!B) { B = BN; J.bones.forEach((n, i) => B[n] = i); }
    const L = LEGS.map((q, k) => { const id = q.slice(0, 6).map(n => n ? B[n + q[6]] : -1), a = i => [o[id[i] * 3], o[id[i] * 3 + 1], o[id[i] * 3 + 2]], d = (i, j) => { const u = a(i), w = a(j); return [w[0] - u[0], w[1] - u[1], w[2] - u[2]]; }; if (k < 2) { const pe = d(1, 2), ek = d(2, 3), kf = d(3, 4), fh = d(4, 5), sp = d(0, 1);
      return { id, sp, pe, ek, kf, fh, l1: Math.hypot(pe[1], pe[2]), l2: Math.hypot(ek[1], ek[2]), l3: Math.hypot(kf[1], kf[2]), a1: down(pe[1], pe[2]), a2: down(ek[1], ek[2]), a3: down(kf[1], kf[2]), x0: pe[0] + ek[0] + kf[0], home: a(5) }; }
      const ft = d(0, 1), tm = d(1, 2), mf = d(2, 3), fh = d(3, 4), wy = ft[1] + mf[1], wz = ft[2] + mf[2]; return { id, ft, tm, mf, fh, lw: Math.hypot(wy, wz), lt: Math.hypot(tm[1], tm[2]), aw: down(wy, wz), at: down(tm[1], tm[2]), x0: ft[0] + tm[0] + mf[0], home: a(4) }; });
    return { o, L, hoof: L[0].home[1], toe: SP.toe * (name === KIND[2] ? .66 : 1), hip: o[B.femurR * 3 + 1], top: J.withers[name], mid: (o[B.pelvis * 3 + 2] + o[B.chest * 3 + 2]) / 2, len: Math.abs(o[B.femurR * 3 + 2] - o[B.humerusR * 3 + 2]) };
  }
  /* bone b on bone p, turned by y, x, z in turn */
  function set(o, b, p, ry, rx, rz) {
    const cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx), cz = Math.cos(rz), sz = Math.sin(rz);
    const m00 = cy * cz + sy * sx * sz, m01 = -cy * sz + sy * sx * cz, m02 = sy * cx, m10 = cx * sz, m11 = cx * cz, m12 = -sx, m20 = -sy * cz + cy * sx * sz, m21 = sy * sz + cy * sx * cz, m22 = cy * cx, i = b * 9, j = p * 9;
    for (let r = 0; r < 3; r++) { const a = R[j + r * 3], c = R[j + r * 3 + 1], d = R[j + r * 3 + 2]; R[i + r * 3] = a * m00 + c * m10 + d * m20; R[i + r * 3 + 1] = a * m01 + c * m11 + d * m21; R[i + r * 3 + 2] = a * m02 + c * m12 + d * m22; }
    at(o, b, p, p);
  }
  /* where bone b lies: its place at rest seen from bone q, whose turning is that of bone t */
  function at(o, b, q, t) { const x = o[b * 3] - o[q * 3], y = o[b * 3 + 1] - o[q * 3 + 1], z = o[b * 3 + 2] - o[q * 3 + 2], j = t * 9; P3[b * 3] = P3[q * 3] + R[j] * x + R[j + 1] * y + R[j + 2] * z; P3[b * 3 + 1] = P3[q * 3 + 1] + R[j + 3] * x + R[j + 4] * y + R[j + 5] * z; P3[b * 3 + 2] = P3[q * 3 + 2] + R[j + 6] * x + R[j + 7] * y + R[j + 8] * z; }
  const T = new Float32Array(3);   // a place seen from a bone as it was at rest
  function local(o, b, x, y, z) { x -= P3[b * 3]; y -= P3[b * 3 + 1]; z -= P3[b * 3 + 2]; const j = b * 9; T[0] = R[j] * x + R[j + 3] * y + R[j + 6] * z + o[b * 3]; T[1] = R[j + 1] * x + R[j + 4] * y + R[j + 7] * z + o[b * 3 + 1]; T[2] = R[j + 2] * x + R[j + 5] * y + R[j + 8] * z + o[b * 3 + 2]; }
  const ac = v => Math.acos(cl(v, -1, 1));
  /* the angles of a foreleg whose hoof has to be at T (seen from the chest). pt: the pastern, ho: the hoof, fold: how far the wrist closes */
  function fore(r, k, pt, ho, fold) {
    const o = r.o, q = r.L[k], A = k * 7, s = q.id[0] * 3, c = Math.cos(pt), w = Math.sin(pt), fx = T[0] - q.fh[0], fy = T[1] - (q.fh[1] * c - q.fh[2] * w), fz = T[2] - (q.fh[1] * w + q.fh[2] * c);
    const pr = down(fy - o[s + 1], fz - o[s + 2]) - down(q.sp[1] + q.pe[1] + q.ek[1] + q.kf[1], q.sp[2] + q.pe[2] + q.ek[2] + q.kf[2]), ts = cl(pr * .40, -.42, .42), cs = Math.cos(ts), ss = Math.sin(ts), py = o[s + 1] + q.sp[1] * cs - q.sp[2] * ss, pz = o[s + 2] + q.sp[1] * ss + q.sp[2] * cs;
    const dx = fx - o[s] - q.sp[0], y = fy - py, z = fz - pz, Lp = Math.sqrt(Math.max(1e-4, dx * dx + y * y - q.x0 * q.x0)), ph = Math.atan2(dx, -y) - Math.atan2(q.x0, Lp), mx = q.l2 + q.l3 - .0004; let D = Math.hypot(Lp, z); D = Math.min(D, q.l1 + mx - .0006);
    const d1 = cl(Math.max(mx * (1 - fold), D - q.l1 * .985), Math.abs(q.l2 - q.l3) + .01, mx), tf = down(-Lp, z), te = tf - ac((q.l1 * q.l1 + D * D - d1 * d1) / (2 * q.l1 * D)), ex = -Math.cos(te) * q.l1, ez = -Math.sin(te) * q.l1, k_ = D / Math.hypot(Lp, z), ry = -Lp * k_ - ex, rz = z * k_ - ez, tk = down(ry, rz) + ac((q.l2 * q.l2 + d1 * d1 - q.l3 * q.l3) / (2 * q.l2 * d1));
    ANG[A] = ts; ANG[A + 1] = te - q.a1; ANG[A + 2] = tk - q.a2; ANG[A + 3] = down(ry + Math.cos(tk) * q.l2, rz + Math.sin(tk) * q.l2) - q.a3; ANG[A + 4] = pt; ANG[A + 5] = ho; ANG[A + 6] = cl(ph, -.7, .7);
  }
  /* a hind leg: thigh and shank move together over stifle and hock (they are tied by tendons), so two lengths are enough */
  function hind(r, k, pt, ho) {
    const o = r.o, q = r.L[k], A = k * 7, s = q.id[0] * 3, c = Math.cos(pt), w = Math.sin(pt), dx = T[0] - q.fh[0] - o[s], y = T[1] - (q.fh[1] * c - q.fh[2] * w) - o[s + 1], z = T[2] - (q.fh[1] * w + q.fh[2] * c) - o[s + 2];
    const Lp = Math.sqrt(Math.max(1e-4, dx * dx + y * y - q.x0 * q.x0)), ph = Math.atan2(dx, -y) - Math.atan2(q.x0, Lp), D = cl(Math.hypot(Lp, z), Math.abs(q.lw - q.lt) + .02, q.lw + q.lt - .002), td = down(-Lp, z), aw = td + ac((q.lw * q.lw + D * D - q.lt * q.lt) / (2 * q.lw * D)), ta = td - ac((q.lt * q.lt + D * D - q.lw * q.lw) / (2 * q.lt * D));
    ANG[A] = aw - q.aw; ANG[A + 1] = ta - q.at; ANG[A + 2] = aw - q.aw; ANG[A + 3] = pt; ANG[A + 4] = ho; ANG[A + 6] = cl(ph, -.7, .7);
  }
  /* the bones of a leg from its angles, on the chest or the hips */
  const M0 = new Float32Array(9);
  function lay(r, k, base) {
    const o = r.o, id = r.L[k].id, A = k * 7, n = k < 2 ? 6 : 5, ph = ANG[A + 6], j = base * 9; let c = Math.cos(ph), s = Math.sin(ph); for (let q = 0; q < 3; q++) { const a = R[j + q * 3], b = R[j + q * 3 + 1]; M0[q * 3] = a * c + b * s; M0[q * 3 + 1] = -a * s + b * c; M0[q * 3 + 2] = R[j + q * 3 + 2]; }
    for (let i = 0; i < n; i++) { const b = id[i], t = ANG[A + i], w = b * 9; c = Math.cos(t); s = Math.sin(t); const flat = k < 2 && i === 0; for (let q = 0; q < 3; q++) { const x = flat ? R[j + q * 3] : M0[q * 3], y = flat ? R[j + q * 3 + 1] : M0[q * 3 + 1], z = flat ? R[j + q * 3 + 2] : M0[q * 3 + 2]; R[w + q * 3] = x; R[w + q * 3 + 1] = y * c + z * s; R[w + q * 3 + 2] = -y * s + z * c; } const p = i ? id[i - 1] : base; at(o, b, p, p); }
  }
  /* ================= 4. each goat: what it is, and how it moves ================= */
  const all = new WeakMap(); let now = 0, count = 0; const rnd = Math.random, home = [0, 0];
  /* when each hoof comes down in a stride: right fore, left fore, right hind, left hind */
  const BEAT = [[.75, .25, .5, 0], [1, .5, .5, 0], [.52, .42, .10, 0]];
  const BEATS = SP.beat || BEAT, GA = SP.gaits || [1.32, 1.05, 2.95, 2.45], LAM = SP.lam || 2.4, HOP = SP.hop || null, EAT = SP.dip || [.085, .075, .13], HI = SP.hi || [.045, .075, .12, .85];
  const FOLDF = SP.foldF || [.18, .55, 1.62, -1.75, -2.2, -2.4, .10], FOLDH = SP.foldH || [.62, -.62, 1.52, 1.75, 1.75, 0, .30], BACKF = [-.05, -.10, .55, -.85, -.65, -.5, .34], BACKH = [.22, -.30, .30, -.45, -.4, 0, .40], HUNGF = [.10, .75, 1.35, 1.25, 1.1, 1.0, .10], HUNGH = [-1.72, -.80, -1.60, -1.55, -1.5, 0, .16], SIDEF = [-.05, .18, .20, -.35, -.75, -.9, .10], SIDEH = [.10, -.22, .02, -.45, -.6, 0, .12];
  const LIMP = SP.limp || {}, SF_ = LIMP.sideF || SIDEF, SH_ = LIMP.sideH || SIDEH, HF_ = LIMP.hungF || HUNGF, HH_ = LIMP.hungH || HUNGH, axis = G => SP.axes ? SP.axes[G.kind] : SP.axis * (G.kid ? .64 : 1);
  function make(e) {
    const s = e.seed72 || (e.seed72 = rnd() * 10), h = Math.abs(Math.sin(s * 91.7) * 4373.1) % 1, h2 = Math.abs(Math.sin(s * 37.3) * 9187.3) % 1, kid = SP.young(e), { coat, kind } = SP.who(e, h, h2, kid);
    const G = { e, s, kid, kind, coat, C: COATS[coat], x: e.x, y: e.y, z: e.z, yaw: e.yaw || 0, ph: h, v: 0, vx: 0, vz: 0, gait: 0, off: Float32Array.from(BEATS[0]), f: -9, t: h * 50, last: now, legs: [], gF: 0, gH: 0, air: 0,
      N: 0, H: 0, Y: 0, HY: 0, roll: 0, g: 0, ng: SP.reach * .86, lie: 0, lf: 0, lh: 0, side: 0, sideAt: 0, tail: 0, tw: 0, ear: [0, 0, 0, 0], flick: [0, 0], jaw: 0, jx: 0, blink: 0, nb: 1 + h * 4, beard: 0, bv: 0, act: '', at: 0, nx: 3 + h * 6, look: 0, ly: 0, cry: -9, kidcry: false, breath: 0, pant: 0, wet: 0, blood: 0, bx: 0, by: 0, bz: 0, hurt: 0, chew: 0, mood: '', lame: 0, back: 0, hung: false, bloat: 0, th: 0, paw: 0, pawK: 0, shake: -9, arch: 0, dy: 0, px: 0, sway: 0, turn: 0, first: true };
    for (let i = 0; i < 4; i++) G.legs.push({ x: 0, y: 0, z: 0, sx: 0, sy: 0, sz: 0, tx: 0, ty: 0, tz: 0, up: false, s: 0, T: .3, a: 0, lift: 0, on: 0, done: true, hi: .03 }); all.set(e, G); return G;
  }
  api.of = e => all.get(e); api.count = 0;
  const size = G => SP.size(G, J); api.size = e => { const G = all.get(e); return G ? size(G) : 1; };
  const gy = (x, z, y) => { const h = c117Gy(x, z), d = h - y; return d > -1.8 && d < 1.8 ? y + cl(d, -1, 1) : y; };   // a hoof reaches a metre up or down; a roof or a drop is not ground
  function plant(G, r, sc, k, c, s) { const e = G.e, h = r.L[k].home, q = G.legs[k], x = h[0] * sc, z = (h[2] + (HOP ? HOP.home(G, k, r) : 0)) * sc; q.x = e.x + x * c + z * s; q.z = e.z - x * s + z * c; q.y = gy(q.x, q.z, G.y0); q.up = false; q.a = 0; q.lift = 0; q.on = 1; }
  /* one picture further. Everything here is numbers in place: nothing new is made */
  function step(G, r, sc) {
    const e = G.e, wall = (now - G.last) / 1000; let dt = Math.min(.1, Math.max(0, wall)); G.last = now; { const h = c117Gy(e.x, e.z); G.y0 = Math.abs(h - e.y) < 1.2 ? h : e.y; }   /* the ground under its middle, as it is drawn: e.y goes in steps of a block */ const yaw = e.yaw || 0, c = Math.cos(yaw), s = Math.sin(yaw); let dx = e.x - G.x, dz = e.z - G.z, far = Math.hypot(dx, dz); G.t += dt;
    if (G.first || far > 1.3 || Math.abs(e.y - G.y) > 1.6) { if (G.first) far = 1e9; G.first = false; for (let k = 0; k < 4; k++) plant(G, r, sc, k, c, s); const run = far < 7 * wall ? dt / wall : 0;   /* a slow picture, not a jump to another place: it is still running */ if (!run) G.vx = G.vz = G.v = 0; dx *= run; dz *= run; G.gF = (G.legs[0].y + G.legs[1].y) / 2; G.gH = (G.legs[2].y + G.legs[3].y) / 2; }
    let dy = yaw - G.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); G.x = e.x; G.y = e.y; G.z = e.z; G.yaw = yaw; if (dt <= 0) return; const kv = 1 - Math.exp(-dt / .09); G.vx += (dx / dt - G.vx) * kv; G.vz += (dz / dt - G.vz) * kv; const v = G.v = Math.hypot(G.vx, G.vz); G.turn = (G.turn || 0) + (dy / dt - (G.turn || 0)) * (1 - Math.exp(-dt / .15));
    const down_ = !!(e.down72 || e.ko72 || e.carcass72), dead = !!e.carcass72, hip = r.hip * sc, big = Math.sqrt(hip / .51), go = v > .07 && !down_, ez = (a, t, k) => a + (t - a) * (1 - Math.exp(-k * dt));
    /* --- which gait --- */
    if (G.gait < 1 && v > GA[0] * big) G.gait = 1; else if (G.gait === 1 && v < GA[1] * big) G.gait = 0; if (G.gait < 2 && v > GA[2] * big) G.gait = 2; else if (G.gait === 2 && v < GA[3] * big) G.gait = 1; const g = G.gait, lam = cl(LAM * hip * Math.pow(v * v / (9.81 * hip), .34), .42 * hip, 9), dph = go ? Math.min(.24, v * dt / lam) : 0; G.ph += dph; if (G.ph >= 1) G.ph -= 1;
    let duty = g === 0 ? SP.duty[0] - SP.duty[1] * cl(v / 1.3, 0, 1) : g === 1 ? .50 - .10 * sm(1.2, 3, v) : .36 - .10 * sm(3, 7, v); duty = Math.min(duty, .70 * sc / Math.max(.2, lam)); const per = go ? lam / v : .6, trav = duty * lam, dirx = v > .02 ? G.vx / v : 0, dirz = v > .02 ? G.vz / v : 0, nar = g === 0 ? 1 : g === 1 ? .84 : .74;
    for (let k = 0; k < 4; k++) G.off[k] = ez(G.off[k], BEATS[g][k], 5);
    G.air = ez(G.air, !e.onGround && e.y - c117Gy(e.x, e.z) > .22 && !e.lisuna16 ? 1 : 0, 14);
    const d_ = Math.hypot(P.x - e.x, P.z - e.z); if (HOP) HOP.step(G, dt, v, go, down_, ez, rnd, d_);
    /* --- the hooves --- */
    if (e.paw16 > 0 && !go && G.lie < .05) { if (!G.pawK) { G.pawK = 1 + (rnd() * 2 | 0); G.paw = 0; } } else if (G.pawK) { G.legs[G.pawK - 1].up = false; G.pawK = 0; }
    let moving = 0; for (let k = 0; k < 4; k++) if (G.legs[k].up && k !== G.pawK - 1) moving++;
    for (let k = 0; k < 4; k++) {
      if (k === G.pawK - 1) { paw(G, G.legs[k], r, sc, k, c, s, dt, ez); continue; }
      const q = G.legs[k], h = r.L[k].home, hx = h[0] * sc * nar, hz = (h[2] + (HOP ? HOP.home(G, k, r) : 0)) * sc, wx = e.x + hx * c + hz * s, wz = e.z - hx * s + hz * c; let p = G.ph - G.off[k]; p -= Math.floor(p); const er = Math.hypot(q.x - wx, q.z - wz), bad = G.lame && k === G.lame - 1;
      if (!q.up) {
        q.on = Math.min(1, q.on + dt * 6); let up = false; if (go) { if (p < duty) q.done = false; up = p >= duty && p < duty + (1 - duty) * .6 && !q.done || er > trav * .5 + .16 * sc; if (up) { q.T = cl((1 - duty) * per, .09, SP.swing); q.hi = HI[g] * sc * (k > 1 ? HI[3] : 1) * (bad ? .5 : 1); } }
        else if (er > (moving ? .16 : .045) * sc && moving < 2 && !down_ && G.lie < .1) { up = true; q.T = .24 + .06 * h_(G, k); q.hi = .030 * sc; moving++; }
        if (up) { q.up = true; q.s = 0; q.sx = q.x; q.sy = q.y; q.sz = q.z; q.done = true; q.n = 0; }
        /* the heel comes off before the hoof does */
        const late = go ? sm(.74, 1.02, p / duty) : 0; q.a = ez(q.a, -late * (g ? .62 : .48), 30); q.lift = 0;
      }
      if (q.up) {
        q.s += dt / q.T; const rest = Math.max(0, 1 - q.s) * q.T, ahead = go ? trav * .5 : 0; q.tx = wx + G.vx * rest + dirx * ahead; q.tz = wz + G.vz * rest + dirz * ahead; if (!(q.n++ & 3) || q.s >= 1) q.ty = gy(q.tx, q.tz, G.y0);
        if (q.s >= 1) { q.up = false; q.on = 0; q.x = q.tx; q.y = q.ty; q.z = q.tz; q.a = go ? .10 : 0; q.lift = 0; moving--; if (go && SP.lands) SP.lands(G, q, g, v, sc); }
        else { const u = q.s, w = HOP && go && g ? u + .25 * u * (1 - u) : u * u * (3 - 2 * u), l = Math.sin(Math.PI * Math.pow(u, .82)); q.x = q.sx + (q.tx - q.sx) * w; q.z = q.sz + (q.tz - q.sz) * w; q.lift = l; q.y = Math.max(q.sy, q.sy + (q.ty - q.sy) * w) * .5 + (q.sy + (q.ty - q.sy) * w) * .5 + q.hi * l + Math.max(0, q.ty - q.sy) * l * .35; q.y = Math.max(q.y, gy(q.x, q.z, G.y0) + .012 * sc); const back = Math.sin(Math.PI * cl(u * 1.12, 0, 1)); q.a = ez(q.a, -back * (go ? (g ? 1.15 : .85) : .45) * (k > 1 ? .8 : 1) + .12 * sm(.75, 1, u), 26); }
      }
    }
    G.gF = ez(G.gF, (G.legs[0].up ? G.legs[0].ty : G.legs[0].y) * .5 + (G.legs[1].up ? G.legs[1].ty : G.legs[1].y) * .5, 11); G.gH = ez(G.gH, (G.legs[2].up ? G.legs[2].ty : G.legs[2].y) * .5 + (G.legs[3].up ? G.legs[3].ty : G.legs[3].y) * .5, 11);
    /* --- what it is about --- */
    const d = Math.hypot(P.x - e.x, P.z - e.z), run = g === 2 || e.panic16 > 0 || e.mode16 === 'flee' || e.state === 'charge', alert = e.mode16 === 'look' || e.look16, graze = !down_ && !run && (G.eats || e.graze72 > 0 || e.mode16 === 'graze') && v < .8; G.lame = e.lame16 ? 1 : 0; G.th = ez(G.th, down_ || run && e.state !== 'charge' ? 0 : e.state === 'charge' ? .8 : e.threat16 || 0, 2.6);
    if (e.hurt > 0 && !(G.hurt > 0) || e.lame16 && !G.blood) { G.blood = Math.max(G.blood, .35); const dxp = P.x - e.x, dzp = P.z - e.z, lx = dxp * c - dzp * s; G.bx = (lx >= 0 ? 1 : -1) * .10; G.by = .50; G.bz = e.lame16 ? -.12 : .05 + .12 * h_(G, 5); } G.hurt = e.hurt || 0; if (G.blood > 0 && G.blood < 1) G.blood = Math.min(1, G.blood + dt * .05);
    if ((G.nx -= dt) <= 0) {   /* small things an animal does, one at a time */
      const q = rnd(); G.nx = 2 + rnd() * 5; if (q < .30) G.flick[rnd() * 2 | 0] = 1; else if (q < .42) { G.flick[0] = 1; G.flick[1] = .8; } else if (q < .58) G.tw = 1; else if (q < .72 && !graze) { G.look = (rnd() - .5) * 1.7; G.at = 1.5 + rnd() * 3; } else if (q < .79 && !run) G.shake = G.t; else if (graze && q < .92) { G.mood = 'up'; G.at = 2 + rnd() * 3; } else G.look = 0; }
    if (G.at > 0 && (G.at -= dt) <= 0) { G.look = 0; G.mood = ''; }
    const eat = graze && G.mood !== 'up' ? 1 : 0; G.g = ez(G.g, eat, eat ? 3.2 : 4.2);
    /* lying: e.lie16 says so (the brain below, or a scene). Wrists first on the way down, hind end first on the way up */
    const li = e.lie16 && !go && !down_ ? 1 : 0; if (li) { G.lf = Math.min(1, G.lf + dt / 1.0); if (G.lf > .55) G.lh = Math.min(1, G.lh + dt / .9); } else { G.lh = Math.max(0, G.lh - dt / (go ? .35 : .7)); if (G.lh < .35) G.lf = Math.max(0, G.lf - dt / (go ? .35 : .7)); } G.lie = Math.max(G.lf, G.lh);
    if (!down_) G.stood = now; if (down_) { if (!G.side) G.sideAt = now - (now - (G.stood || -1e9) < 1500 ? 0 : 9000); G.side = 1;   /* one that fell while nobody looked is lying already */
      const a = (now - G.sideAt) / 1000; G.roll = a < SP.fall ? (a / SP.fall) * (a / SP.fall) : 1 + .05 * Math.sin((a - SP.fall) * 17 * .38 / SP.fall) * Math.exp(-(a - SP.fall) * 7); } else if (G.side) { G.roll = ez(G.roll, 0, 3.6); if (G.roll < .02) { G.side = 0; G.roll = 0; for (let k = 0; k < 4; k++) plant(G, r, sc, k, c, s); } }
    /* --- head and neck --- */
    const see = !run && d < 16 && (alert || !graze && !go && d < 7 && Math.sin(G.t * .21 + G.s) > -.2) ? 1 : 0; let ty = 0, tN = 0, tH = 0; const cryT = (now - G.cry) / 1000, cr = cry(G, cryT);
    if (see || e.look16) { const q = e.look16 || P, a = Math.atan2(-(q.x - e.x), -(q.z - e.z)) - yaw; ty = cl(Math.atan2(Math.sin(a), Math.cos(a)), -1.75, 1.75); if (Math.abs(ty) > 1.7) ty *= .4; } else if (!run) ty = G.look * (1 - G.g * .75) - cl(G.turn * .22, -.4, .4) * -1;
    const nq = run ? SP.neck.run : go && !(alert || see) ? g ? SP.neck.trot : SP.neck.walk : alert || see ? SP.neck.see : G.lie > .5 ? SP.neck.lie : SP.neck.still; tN = nq[0]; tH = nq[1]; if (G.lie > .5 && !see) { tN = SP.neck.lie[0]; tH = SP.neck.lie[1]; } if (G.th > .01) { tN += (SP.neck.threat[0] - tN) * G.th; tH += (SP.neck.threat[1] - tH) * G.th; } if (SP.neck.howl) { G.hw = ez(G.hw || 0, e.howl16 > 0 && !down_ ? 1 : 0, 2.6); tN += (SP.neck.howl[0] - tN) * G.hw; tH += (SP.neck.howl[1] - tH) * G.hw; if (G.hw > .3) ty = 0; } if (HOP) { tN = HOP.neck(G, 0, tN); tH = HOP.neck(G, 1, tH); } tN += cr * .32; tH += cr * .48; const slow = e.wet16 ? 1 : 0; if (slow) tN -= .1;
    const tz = e.toss16 ? (now - e.toss16) / 1000 : 9; if (tz < .75) { const u = tz < .16 ? tz / .16 : Math.max(0, 1 - (tz - .16) / .59); tN += 1.15 * u; tH += .75 * u; } G.N = ez(G.N, tN, tz < .75 ? 15 : 5); G.H = ez(G.H, tH, tz < .75 ? 17 : 6); G.Y = ez(G.Y, ty * .58, 4.4); G.HY = ez(G.HY, ty * .42, 7);
    /* --- ears, tail, eyes, mouth, breath --- */
    const back = run ? -.75 : cr > .2 ? -.35 : alert || see ? .62 : graze ? -.18 : .12, upE = run ? -.12 : alert || see ? .22 : G.lie > .5 ? -.10 : .02; for (let i = 0; i < 2; i++) { G.flick[i] = Math.max(0, G.flick[i] - dt * 3.2); const f = Math.sin(G.flick[i] * 9.4) * G.flick[i], q = Math.sin(G.t * (.37 + i * .11) + G.s * 3 + i) * .16; G.ear[i] = ez(G.ear[i], back + q + f * 1.1, 13); G.ear[2 + i] = ez(G.ear[2 + i], upE + q * .4 + f * .5, 13); }
    G.tw = Math.max(0, G.tw - dt * .8); G.tail = ez(G.tail, SP.tail(G, down_, run, alert || see, go), 6);
    if ((G.nb -= dt) < 0) G.nb = 2.2 + rnd() * 5; const nb = G.nb < .18 ? Math.sin(G.nb / .18 * Math.PI) : 0; G.blink = dead ? .35 : down_ ? Math.max(.45, nb) : Math.max(nb, G.lie > .9 && !see ? .28 + .2 * Math.sin(G.t * .3) : .06);
    const cud = SP.cud !== 0 && !graze && !run && !alert && !go && !down_ && (G.lie > .8 || Math.sin(G.t * .05 + G.s * 2) > .25) ? 1 : 0, up = graze && G.g < .4; G.chew += dt * TAU * (cud ? SP.chew[0] : SP.chew[1]); const bite = graze ? G.g > .8 ? (Math.sin(G.t * 1.1 + G.s) > -.55 ? 1 : 0) : up ? 1 : 0 : cud * (Math.sin(G.t * .13 + G.s) > -.92 ? 1 : 0), pant = G.pant;
    const ch = Math.sin(G.chew) * .5 + .5; G.jaw = ez(G.jaw, down_ ? (dead ? .13 : .06) : Math.max(cr * .30, bite * (cud ? .010 + .030 * ch : .02 + .055 * ch), pant > .55 ? .05 + .02 * Math.sin(G.breath) : 0, SP.gape ? (G.now = now, SP.gape(G)) : 0), 30); G.jx = ez(G.jx, bite * Math.cos(G.chew) * (cud ? .085 : .045), 26);
    G.pant = ez(G.pant, run ? 1 : 0, run ? .25 : .05); G.breath += dt * TAU * (dead ? 0 : SP.breath[0] + SP.breath[1] * G.pant);
    G.bv += (-G.beard * 60 - G.bv * 6 - (G.HY - (G.ohy || 0)) / Math.max(dt, .008) * 1.6 - G.turn * 1.2 + (go ? Math.sin(G.ph * TAU * 2) * v * 3 : 0)) * dt; G.beard = cl(G.beard + G.bv * dt, -.8, .8); G.ohy = G.HY;
    const rain = typeof WEB16 !== 'undefined' && WEB16.here ? WEB16.here.rain || 0 : 0; G.wet = cl(G.wet + (rain > .05 ? rain * .02 : -.004) * dt, 0, .85); if (typeof waterAt === 'function' && waterAt(e.x, e.y + .3, e.z)) G.wet = Math.min(.9, G.wet + dt * .4);
  }
  /* pawing: the fore hoof is lifted and set far forward, then dragged back hard with the toe in the ground; earth flies back under the belly [S: BULLS.md 3] */
  function paw(G, q, r, sc, k, c, s, dt, ez) {
    const e = G.e, h = r.L[k].home, was = G.paw % 1; G.paw += dt / 1.05; if (G.paw > 2.98 && was > .9) { G.paw = 0; q.up = false; G.pawK = 3 - G.pawK; const o = G.legs[G.pawK - 1]; o.up = false; return; }   // three strokes, then the other foot
    const u = G.paw % 1, up = u < .42, w = up ? sm(0, 1, u / .42) : 1 - Math.pow((u - .42) / .58, .72), f = (-.20 + .42 * w) * sc, x = h[0] * sc, z = h[2] * sc - f, wx = e.x + x * c + z * s, wz = e.z - x * s + z * c; q.up = true; q.n = 0; q.s = 0; q.x = q.sx = q.tx = wx; q.z = q.sz = q.tz = wz; if (up ? u < .05 : u < .48) q.ty = gy(wx, wz, G.y0);
    const l = up ? Math.sin(Math.PI * Math.pow(u / .42, .8)) : 0; q.lift = l * 1.5; q.y = q.sy = (q.ty || G.y0) + (.10 * l - (up ? 0 : .006)) * sc; q.a = ez(q.a, up ? -.9 * l : -.34 - .25 * (u - .42), 22); q.on = up ? 0 : 1;
    if (!up && u > .47 && u < .82 && SP.paws) SP.paws(G, q, s, c, sc, u);
  }
  const h_ = (G, k) => Math.abs(Math.sin(G.s * 17.3 + k * 5.71 + G.t * .0) * 913.7) % 1;
  /* how far the mouth is open while it calls, from the loudness of the recordings, ten a second */
  const CRY = SP.cry;
  function cry(G, t) { const q = CRY[G.kidcry ? 1 : 0], i = t * 10 * (SP.rate || 1); if (i < 0 || i >= q.length - 1) return 0; const a = i | 0; return (q[a] + (q[a + 1] - q[a]) * (i - a)) * (.93 + .07 * Math.sin(t * 95)); }
  /* a goat for a scene or a dream that says every picture where it is (055zzzzn): there while it is asked for, gone three pictures after */
  const shown = new Map(); api.show = (key, o) => { let q = shown.get(key); if (!q || ents.indexOf(q.e) < 0) { const e = spawnMob(TYPE, o.x, o.y, o.z); if (!e) return null; e.seed72 = 3.3; q = { e, f: 0 }; shown.set(key, q); } q.f = count; const e = q.e, d = !!e.down72; Object.assign(e, o, { lisuna16: 1, q72: 1, onGround: true, young111: o.kind16 === 'kid', vx: 0, vy: 0, vz: 0 }); if (o.graze72 > 0) e.graze72 = 3; if (d && !o.down72) all.delete(e); return e; };
  const tidy = () => { for (const [k, q] of shown) if (count - q.f > 3) { shown.delete(k); q.e.dead = true; const i = ents.indexOf(q.e); if (i >= 0) ents.splice(i, 1); } };
  api.cry = (e, kid) => { const G = e && all.get(e); if (G) { G.cry = clock(); G.kidcry = !!kid; } };
  /* the bones from all that */
  function pose(G, r, sc) {
    const e = G.e, o = r.o, b = B, yaw = e.yaw || 0, c = Math.cos(yaw), s = Math.sin(yaw), g = G.gait, w = sm(.07, .5, G.v) * (1 - G.lie), ph = G.ph * TAU, si = G.side ? G.roll : 0, t = G.t, side = e.side72 >= 0 ? 1 : -1, liF = sm(0, 1, G.lf), liH = sm(0, 1, G.lh), gr = G.g;
    /* the trunk: over its feet, with what the gait gives it */
    let y = 0, pitch = 0, roll = 0, arch = 0, bend = cl(-G.turn * .10, -.22, .22), sway = 0; const duty = g === 0 ? .62 : g === 1 ? .44 : .30;
    if (g === 0) { y = .006 * Math.cos(2 * ph + .6); pitch = .012 * Math.sin(2 * ph + 1.2); roll = .022 * Math.sin(ph + .5); sway = .035 * Math.sin(ph + .9); } else if (g === 1) { y = -.019 * Math.cos(2 * (ph - Math.PI * duty)); roll = .016 * Math.sin(ph); sway = .02 * Math.sin(ph); } else { y = -.036 * Math.cos(ph - TAU * .41); pitch = .095 * Math.cos(ph - TAU * .20); arch = (.5 + .5 * Math.cos(ph - TAU * .93) - .22) * (SP.flex || 1); }
    y *= w; pitch *= w; roll *= w; sway *= w; arch *= w; let surge = 0; if (HOP) { HOP.trunk(G, g, ph, w * (1 - si), TK, r, si); y = TK[0]; pitch = TK[1]; roll = TK[2]; arch = TK[3]; sway = 0; surge = TK[4]; } if (G.th > .01) arch += SP.arch * G.th * (1 - w); if (G.lame) { const q = Math.cos(ph - G.off[0] * TAU - 1.2); y += .012 * q * w; pitch += .045 * q * w; }
    const gF = (G.gF - e.y) / sc, gH = (G.gH - e.y) / sc, slope = Math.atan2(gF - gH, r.len) * .9, br = Math.sin(G.breath) * (.010 + .016 * G.pant), idle = (1 - w) * (1 - G.lie); y += br * .10 + Math.sin(t * .7 + G.s) * .003 * idle; roll += Math.sin(t * .43 + G.s * 2) * .010 * idle;
    pitch += slope - gr * EAT[0] * (G.kid ? .5 : 1); const drop = r.top * (SP.drop || .485), yF = gF - liF * drop - gr * (G.kid ? EAT[1] * .4 : EAT[1]), yH = gH - liH * drop, lay_ = Math.atan2(yF - yH, r.len) - slope; pitch += lay_; roll += liH * .16 * side; const cy = (yF + yH) / 2 + y + (G.air ? G.air * .02 : 0);
    /* on somebody's shoulders (e.hold111): across the back of the neck, belly to it, the fore legs over one shoulder and the hind legs over the other, held together in front; head and neck hang */
    const hd = si && e.hold111 === 1 ? 1 : 0; if (hd) { arch = G.kid ? 1.1 : 1.45; bend = 0; sway = 0; pitch = 0; }
    const kn = G.kid ? .64 : 1, hung = si && G.hung && !hd ? 1 : 0, bk = si ? G.back : 0, W = hd ? (G.kid ? .20 : .30) / sc : hung ? (SP.hangs16 || 1.0) / sc : SP.lay * kn + bk * (SP.layb || 0), rl = hd ? .86 : hung ? 0 : roll + si * (1.46 + 1.68 * bk) * side, by = cy * (1 - si) + si * (W - axis(G)), o0 = b.pelvis;
    /* hips and spine */
    const cz = Math.cos(rl), sz = Math.sin(rl), pp = hung ? -Math.PI / 2 : pitch * (1 - si) + arch * .30, cx = Math.cos(pp), sx = Math.sin(pp), yy = sway * .6, cyw = Math.cos(yy), syw = Math.sin(yy), i = o0 * 9;   /* roll about the ground line, then pitch */
    R[i] = cz * cyw - sz * sx * syw * -1 * -1; R[i + 1] = -sz * cx; R[i + 2] = cz * syw + sz * sx * cyw; R[i + 3] = sz * cyw + cz * sx * syw; R[i + 4] = cz * cx; R[i + 5] = sz * syw - cz * sx * cyw; R[i + 6] = -cx * syw; R[i + 7] = sx; R[i + 8] = cx * cyw;
    P3[o0 * 3] = 0; P3[o0 * 3 + 1] = 0; P3[o0 * 3 + 2] = 0; const f = -arch * .19; set(o, b.loin, b.pelvis, bend * .3 - sway * .4, f, 0); set(o, b.back, b.loin, bend * .35 - sway * .4, f, 0); set(o, b.chest, b.back, bend * .35 - sway * .4, f * .8 - gr * EAT[2] + liF * .02, -roll * .5 * (1 - si));
    /* set over the middle of its feet */
    const m = b.chest * 3, mx = P3[m] / 2, my = P3[m + 1] / 2, mz = P3[m + 2] / 2, ry = (o[o0 * 3 + 1] + o[m + 1]) / 2, ox = -mx - (hd ? .155 / sc : 0), oy = ry * (1 - si) + si * ry * 0 + by + si * axis(G) - my, oz = r.mid - mz - surge; G.sway = ox;
    for (const q of SPINE) { const k = b[q] * 3; P3[k] += ox; P3[k + 1] += oy; P3[k + 2] += oz; }
    /* the breath: the ribs go out to the sides */
    /* legs */
    for (let k = 0; k < 4; k++) {
      const q = G.legs[k], base = k < 2 ? b.chest : b.pelvis, wx = q.x - e.x, wz = q.z - e.z, fr = k < 2 ? liF : liH, a = q.a, ca = Math.cos(a), sa = Math.sin(a), hy = r.hoof * ca + -r.toe * sa, hz = r.hoof * sa + r.toe * ca - r.toe; let x = (wx * c - wz * s) / sc, yq = (q.y - e.y) / sc + hy, z = (wx * s + wz * c) / sc + hz; if (hd) { x = .12 * kn + (k & 1 ? -.02 : .02); yq = W - .62 * kn - (k & 1 ? .025 : 0); z = (k < 2 ? -.125 : .125) * kn + (k & 1 ? .014 : -.014); }   /* down over her shoulders into her hands at her chest */ if (HOP) yq += HOP.lift(G, k); if (G.air > .01) { yq += G.air * (k < 2 ? .10 : .07); z += G.air * (k < 2 ? -.05 : .06); }
      const pc = Math.asin(cl(R[base * 9 + 7], -1, 1)), press = q.up ? 0 : q.on * (g ? .20 : .07) * w; local(o, base, x, yq, z); const pt = hd ? -.45 : a * (q.up ? .72 : .55) + press - pc, ho = hd ? -.75 : a - pc; if (k < 2) fore(r, k, pt, ho, q.up ? Math.min(.36, (g === 0 ? .13 : g === 1 ? .25 : .34) * q.lift * (w > .2 ? 1 : .6)) : 0); else hind(r, k, pt, ho);
      const A = k * 7, F = k < 2 ? FOLDF : FOLDH, S_ = hung ? k < 2 ? HF_ : HH_ : k < 2 ? SF_ : SH_, S2 = k < 2 ? BACKF : BACKH, bq = hung ? 0 : bk, sg = k & 1 ? -1 : 1; if (fr > 0) for (let n = 0; n < 7; n++) ANG[A + n] += ((n === 6 ? F[n] * sg * (k > 1 ? (sg === side ? 1.5 : .4) : 1) : F[n] + (k < 2 && k === (side > 0 ? 0 : 1) && n > 1 && n < 4 ? .12 : 0)) - ANG[A + n]) * fr;
      if (HOP && G.tuck > .01 && k < 2) HOP.legs(G, k, ANG, A);
      if (si > 0 && !hd) { const pd = e.carcass72 ? Math.exp(-(now - G.sideAt) / 1000 * .55) : .22 + .5 * Math.exp(-(now - G.sideAt) / 1000 * .4), kk = Math.min(1, si); for (let n = 0; n < 7; n++) { const sv = S_[n] + (S2[n] - S_[n]) * bq; ANG[A + n] += ((n === 6 ? sv * sg * (1 - .5 * G.bloat) + (SP.fallen ? SP.fallen[sg === side ? 0 : 1] : sg === side ? -.05 : .10) * sg * (1 - bq) * (1 - hung) : sv * (1 - .6 * G.bloat) + Math.sin(t * (8 + n) + k * 2.1) * .32 * pd * (n < 4 ? 1 : .5)) - ANG[A + n]) * kk; } } lay(r, k, base);
    }
    /* neck: eating it finds the ground by itself */
    const jolt = hd ? .07 * Math.sin(t * 7.5) * Math.min(1, Math.hypot(P.vx || 0, P.vz || 0) / 2) : 0, N = G.N * (1 - gr) + G.ng * gr, tug = gr * Math.max(0, Math.sin(t * SP.tug + G.s)) * Math.max(0, Math.sin(t * 1.1 + G.s) - .1) * .10, nod = w * (g === 0 ? .035 * Math.sin(2 * ph + 2.4) : g === 1 ? .02 * Math.sin(2 * ph) : -.13 * Math.cos(ph - TAU * .20)), fl = si > 0 ? Math.min(1, si) : 0, nn = (N + tug + nod) * (1 - fl) + fl * (hd ? -.80 + jolt * .5 : hung ? -.86 : -.38 - .55 * bk), Yn = (G.Y + Math.sin(t * .5 + G.s) * .10 * gr) * (1 - fl) + fl * (hd ? .85 + jolt : side * .16), shk = t - G.shake < .75 && G.shake > 0 ? Math.sin((t - G.shake) * 34) * Math.sin((t - G.shake) / .75 * Math.PI) : 0;
    set(o, b.neck1, b.chest, Yn * .36, nn * .40, 0); set(o, b.neck2, b.neck1, Yn * .34, nn * .33, 0); set(o, b.neck3, b.neck2, Yn * .30, nn * .27, shk * .10 + (fl && !hung ? side * bk * -.62 : 0));
    const n3 = b.neck3 * 9, now_ = Math.asin(cl(R[n3 + 7], -1, 1)) , over = R[n3 + 8] < 0 ? Math.PI - now_ : now_, want = (G.H + nod * .4) * (1 - gr) + gr * (SP.eat + (e.eat16 || 0) * 1.1 + tug * .9), hp = fl ? (hung ? .95 : .10 + .42 * bk) * fl + (1 - fl) * (want - wrap(over)) : want - wrap(over), lay3 = hung ? 0 : side * bk * -.62;
    set(o, b.head, b.neck3, (G.HY + shk * .22) * (1 - fl) + fl * side * .05, cl(hp, -1.5, 1.9), shk * .5 + G.look * .04 + lay3); G.lev = Math.asin(cl(R[b.head * 9 + 7], -1, 1)); set(o, b.jaw, b.head, G.jx, SP.jaw + (api.jaw || 0) - G.jaw, G.jx * .4);
    if (SP.ears) { SP.ears(G, t, set, o, b); for (const [q] of EARS) set(o, b['lid' + q], b.head, 0, 0, 0); } else for (const [q, sg, k] of EARS) { set(o, b['ear' + q], b.head, sg * G.ear[k] * .75, 0, sg * G.ear[2 + k]); set(o, b['eartip' + q], b['ear' + q], sg * G.ear[k] * .35, 0, sg * (G.ear[2 + k] * .3 - .06)); set(o, b['lid' + q], b.head, 0, 0, 0); }
    if (SP.hangs) SP.hangs(G, t, set, o, b, w, ph, sway); else { set(o, b.tail, b.pelvis, Math.sin(t * 21) * .42 * G.tw + sway, G.tail, 0); set(o, b.tailtip, b.tail, Math.sin(t * 21 - .8) * .4 * G.tw, G.tail * .35, 0); } const jog = w * (g ? .10 : .04) * Math.sin(2 * ph + 2); set(o, b.belly, b.back, 0, jog * .5, 0); set(o, b.udder, b.pelvis, jog * .5, jog * 1.4, 0); set(o, b.horns, b.head, 0, SP.nose ? SP.nose(G, t) : 0, 0); if (SP.grow) { const q = SP.grow(G), k = b.horns * 9; for (let i = 0; i < 9; i++) R[k + i] *= q; }   /* antlers: how much of them is there */ if (!SP.hangs) set(o, b.beard, b.jaw, G.beard * .5, -G.lev * .75 + G.beard, 0);
    /* eating: the lips to the ground, or to whatever is eaten (e.eat16: metres up) */
    if (gr > .55 && !fl) { const h = b.head * 9, lx = LIP[0], ly = LIP[1] * (G.kid ? .62 : 1), lz = LIP[2] * (G.kid ? .62 : 1), hh = b.head * 3, yl = P3[hh + 1] + R[h + 3] * lx + R[h + 4] * ly + R[h + 5] * lz, zl = P3[hh + 2] + R[h + 6] * lx + R[h + 7] * ly + R[h + 8] * lz, xl = P3[hh] + R[h] * lx + R[h + 1] * ly + R[h + 2] * lz; if (!(count & 7) || G.food == null) { const wx = e.x + (xl * c + zl * s) * sc, wz = e.z + (-xl * s + zl * c) * sc; G.food = (gy(wx, wz, G.y0) - e.y) / sc; } G.ng = cl(G.ng - (yl - G.food - .012 - (e.eat16 || 0) / sc) * .16, SP.reach, -.3); }
    /* as the chip gets it: out in the world, and moved back from its place at rest */
    const rib = 1 + br, tl = si > 0 && !hung ? bed(G, si, sc) : null; if (!tl) G.dy = 0; for (let q = 0; q < NB; q++) {
      const k = q * 9, d = q * 12, j = q * 3, rx = q === b.back || q === b.belly ? rib : 1, px = P3[j], py = P3[j + 1], pz = P3[j + 2]; const m00 = R[k] * rx, m01 = R[k + 1], m02 = R[k + 2], m10 = R[k + 3] * rx, m11 = R[k + 4], m12 = R[k + 5], m20 = R[k + 6] * rx, m21 = R[k + 7], m22 = R[k + 8];
      const tx = px - m00 * o[j] - m01 * o[j + 1] - m02 * o[j + 2], ty = py - m10 * o[j] - m11 * o[j + 1] - m12 * o[j + 2], tz = pz - m20 * o[j] - m21 * o[j + 1] - m22 * o[j + 2]; const cc = c * sc, ss = s * sc;
      JM[d] = m00 * cc + m20 * ss; JM[d + 1] = m01 * cc + m21 * ss; JM[d + 2] = m02 * cc + m22 * ss; JM[d + 3] = tx * cc + tz * ss + e.x; JM[d + 4] = m10 * sc; JM[d + 5] = m11 * sc; JM[d + 6] = m12 * sc; JM[d + 7] = ty * sc + e.y; JM[d + 8] = -m00 * ss + m20 * cc; JM[d + 9] = -m01 * ss + m21 * cc; JM[d + 10] = -m02 * ss + m22 * cc; JM[d + 11] = -tx * ss + tz * cc + e.z;
      if (tl) for (let n = 0; n < 4; n++) { const X = JM[d + n] - (n === 3 ? e.x : 0), Y = JM[d + 4 + n] - (n === 3 ? e.y : 0), Z = JM[d + 8 + n] - (n === 3 ? e.z : 0); JM[d + n] = tl[0] * X + tl[1] * Y + tl[2] * Z + (n === 3 ? e.x : 0); JM[d + 4 + n] = tl[3] * X + tl[4] * Y + tl[5] * Z + (n === 3 ? e.y + G.dy : 0); JM[d + 8 + n] = tl[6] * X + tl[7] * Y + tl[8] * Z + (n === 3 ? e.z : 0); }
    }
  }
  /* one that lies does so on the ground as it is drawn, leaning with the hill. The game's own height goes in steps of a block (e.y) and would leave it in the air or under the turf. Read again only when it has moved */
  const BED = new Float32Array(9);
  function bed(G, si, sc) {
    const e = G.e; if (e.hold111 === 1 || e.drag72 || e.carried63 || e.onHorse72) return null;
    if (G.bdx !== e.x || G.bdz !== e.z) { G.bdx = e.x; G.bdz = e.z; const f = .38 * sc, a = c117Gy(e.x + f, e.z), b = c117Gy(e.x - f, e.z), c = c117Gy(e.x, e.z + f), d = c117Gy(e.x, e.z - f), m = c117Gy(e.x, e.z), n = v => cl(v, m - .8, m + .8); G.bdy = (m * 2 + n(a) + n(b) + n(c) + n(d)) / 6; G.bx_ = -(n(a) - n(b)) / (2 * f); G.bz_ = -(n(c) - n(d)) / (2 * f); }
    if (Math.abs(G.bdy - e.y) > 1.3) return null; G.dy = (G.bdy + SP.press * sc - e.y) * si;   // on the grass it has pressed down
    const x = G.bx_ * si, z = G.bz_ * si, l = 1 / Math.sqrt(1 + x * x + z * z), nx = x * l, ny = l, nz = z * l, k = 1 / (1 + ny);   // the shortest turn from upright to the way the ground faces
    BED[0] = 1 - nx * nx * k; BED[1] = nx; BED[2] = -nx * nz * k; BED[3] = -nx; BED[4] = ny; BED[5] = -nz; BED[6] = -nx * nz * k; BED[7] = nz; BED[8] = 1 - nz * nz * k; return BED;
  }
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), SPINE = ['pelvis', 'loin', 'back', 'chest'], EARS = [['R', 1, 0], ['L', -1, 1]], LIP = SP.lip;
  /* ================= 5. drawing ================= */
  const KEEP = [null, null], L = { sc: null, amb: .4, lvl: 1, sunF: 1, bl: 0, fogNear: 40, fogFar: 200, fogCol: null }, CO = new Float32Array(15), SPU = new Float32Array([0, 0, 0, ...SP.iris[0], ...SP.iris[1], ...SP.horn]), ext = gl.getExtension('ANGLE_instanced_arrays');
  api.SP = SP; api.takes = e => !!(e && (e.type === TYPE || TYPES.length > 1 && TYPES.indexOf(e.type) > 0));
  const U = { on: false, C: null, sk: [0, 0, 9, 0], sm: [0, 0, 0, 0], ro: [0, 0, 0, 0], rp: [0, 0, 0, 0] }, es = x => sm(0, 1, x);
  /* how far the knife, the birds and the days have come with this one (chans111 of 054f, eaten111 of 054b, rot16a of 055zzzzb) */
  function state(e, G) {
    const S_ = e.carcass72 && e.skin111, L_ = e.carcass72 && e.rot16a && e.rot16a.L; let E = e.carcass72 ? e.eaten111 || 0 : 0; const C = S_ ? SP.chans ? SP.chans(e) : chans111(e) : null, sk = U.sk, sm_ = U.sm, ro = U.ro, rp = U.rp; sk[0] = sk[1] = sk[3] = 0; sk[2] = 9; sm_[0] = sm_[1] = sm_[2] = sm_[3] = 0; ro[0] = ro[1] = ro[2] = 0; rp[0] = rp[1] = rp[2] = rp[3] = 0; U.C = C;
    G.back = 0; G.hung = !!(SP.held && SP.held(e)); G.bloat = 0;
    if (C) { const k = G.kid; G.back = SP.split ? 0 : C.roll != null ? es(C.roll) : 1; G.hung = !!(S_.hang && (C.hang || 0) > .12); const side = C.sides || 0, bk = C.back || 0, gut = C.gut || 0; sm_[2] = gut;
      SP.knife(C, S_, G, sk, sm_, rp, es); }
    if (L_) { if (HH.animalRot16) HH.animalRot16.STATS.drawn++; ro[0] = L_[0]; ro[1] = L_[1]; ro[2] = L_[2]; G.bloat = rp[0] = Math.max(0, Math.min(1, L_[3])) * (E > .15 ? .2 : 1); rp[1] = cl(L_[2] * .8 + (L_[2] > 1 ? .4 : 0), 0, 1.2); rp[2] = cl(L_[1] * .45 + L_[2] * .35 - .1, 0, .85); if (L_[2] > 1) E = Math.max(E, .34 + .46 * cl(L_[2] - 1, 0, 1)); }
    ro[3] = Math.min(1, E); return U.on = !!(C || ro[0] + ro[1] + ro[2] + rp[0] > .03 || ro[3] > .02);
  }
  /* what lies and hangs beside the body while it is skinned: the free flaps of the hide, the paunch and the guts, the rope, the knife (the pieces of 054f, on this goat's own measures) */
  const O16 = SP.O, W16 = new Float32Array(16), I16 = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  const ROPE = [.46, .37, .24]; let tip = null; api.O16 = O16; PROFT111.set(O16, SP.id); PROFS111[SP.id] = SP.prof;
  const KEPT = {}, SB = new Float32Array(28 * 24 * 6 * 12); function kept(k, v, f) { const o = KEPT[k]; if (o && o.v === v) return o.m; const m = dyn111(k, f()); KEPT[k] = { v, m }; return m; }
  function sleeve(z0, len, F, flat, dir) { const pf = prof111(O16), NZ = 28, NA = 24, own = !!dir; dir = dir || 1; if (!own) len = Math.min(.74, z0 < -.30 ? .16 + .4 * Math.max(0, len - .78) : Math.min(.36, len * .8)); if (flat && !own) len = .62; let n = 0; const P = (i, j) => { const u = i / NZ, z = z0 - dir * u * len, q = pf(Math.max(-.37, Math.min(.37, z))), a = j / NA * TAU, past = own ? 0 : Math.max(0, -.37 - z), nk = 1 - Math.min(.45, past * 2.2), fo = .93 + .10 * Math.sin(Math.min(1, u * 9) * 1.57) + .035 * Math.sin(a * 5 + z * 31) * Math.min(1, u * 5) + .03 * Math.sin(z * 74 + a * 2), lo = Math.cos(a) < 0 ? 1 + .16 * u : 1; return [Math.sin(a) * q.rx * fo * nk + .012 * Math.sin(z * 23), q.cy + Math.cos(a) * q.ry * fo * nk * lo + Math.min(.10, past * 1.1), z]; };
    for (let i = 0; i < NZ; i++) for (let j = 0; j < NA; j++) for (const [a, b] of [[0, 0], [1, 1], [1, 0], [0, 0], [0, 1], [1, 1]]) { const p = P(i + a, j + b), x = P(i + a + .5, j + b), y = P(i + a, j + b + .5), A1 = x[0] - p[0], A2 = x[1] - p[1], A3 = x[2] - p[2], B1 = y[0] - p[0], B2 = y[1] - p[1], B3 = y[2] - p[2], nx = B2 * A3 - B3 * A2, ny = B3 * A1 - B1 * A3, nz = B1 * A2 - B2 * A1, l = Math.hypot(nx, ny, nz) || 1, s = (nx * p[0] + ny * (p[1] - O16.belly) < 0 ? -1 : 1) / l, k = .80 + .18 * Math.sin(p[2] * 60 + (j + b) * 1.7) * Math.sin((j + b) * .9), v = hash111(p[0] * 300 | 0, p[1] * 300 | 0, p[2] * 300 | 0) > .93 ? .4 : 0;
      SB[n++] = p[0]; SB[n++] = p[1]; SB[n++] = p[2]; SB[n++] = nx * s; SB[n++] = ny * s; SB[n++] = nz * s; SB[n++] = (F.inner[0] * (1 - v) + .45 * v) * k; SB[n++] = (F.inner[1] * (1 - v) + .10 * v) * k; SB[n++] = (F.inner[2] * (1 - v) + .09 * v) * k; SB[n++] = i * .05; SB[n++] = j * .05; SB[n++] = 3; } return SB.subarray(0, n); }
  /* what came off a small animal, laid down beside it: feet, tail, the two halves of the skin inside out, the head. The feet, the tail and the head are the animal itself drawn once more with everything else left out (uSk.z = -9) */
  const PJ = new Float32Array(NB * 12), PK_ = [NaN, 0, 0, 0, 0]; let GRP = null;
  function pieces(e, G, sc) {
    const sm_ = U.sm, n = sm_[1] | 0, tl = sm_[3] > .5, hd = sm_[0] > .5; if (!n && !tl && !hd) return false; const key = e.x * 3 + e.z * 7 + (e.yaw || 0) + (G.dy || 0); if (PK_[0] === key && PK_[1] === G.kind) return true; PK_[0] = key; PK_[1] = G.kind;
    if (!GRP) { GRP = new Uint8Array(NB); J.bones.forEach((q, i) => { GRP[i] = /^(humerus|radius|cannon|pastern|hoof)/.test(q) ? q.endsWith('R') ? 2 : 3 : /^(femur|tibia|metatarsus|hpastern|hhoof)/.test(q) ? q.endsWith('R') ? 0 : 1 : /^(pelvis|tail|loin|udder)/.test(q) ? 4 : 5; }); }
    const o = RIG[G.kind].o, c = q => [o[B[q] * 3], o[B[q] * 3 + 1], o[B[q] * 3 + 2]], side = e.side72 >= 0 ? 1 : -1, W = mM(mT(e.x, e.y + (G.dy || 0), e.z), lean(G), mRy(e.yaw || 0), mS(sc, sc, sc)), M = []; const mk_ = (p, x, y, z, ry, tip) => mM(W, mT(x * side, y, z), mRy(ry), mRz(tip), mT(-p[0], -p[1], -p[2]));
    for (let k = 0; k < 4; k++) { const h = k < 2, s = k & 1 ? 'L' : 'R', q = c((h ? 'hpastern' : 'pastern') + s); if (h) { q[1] += .05; q[2] += .06; } M.push(mk_(q, .84 + (k & 1) * .13, .04, -.24 + k * .17, .5 + k * 1.35, (k & 1 ? -1 : 1) * 1.5)); }
    M.push(mk_(c('tailtip'), .80, .04, .52, 1.1, 1.4)); { const q = c('head'); q[1] -= .05; q[2] -= .08; M.push(mk_(q, 1.16, .095, -.62, .7, 1.45 * side)); }
    for (let b = 0; b < NB; b++) { const m = M[GRP[b]], d = b * 12; for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) PJ[d + r * 4 + k] = m[k * 4 + r]; } return true;
  }
  /* the two halves of the skin of a small animal: each turned inside out over what it still covers, then on the ground; and what was inside it */
  function halves(e, G, C, sc, side, yaw, F, K) {
    const q = U.sk[2] > 5 ? 0 : 1, zf = U.sk[0], zr = U.sk[1], ls = C.pull || 0, hd = U.sm[0] > .5, g_ = O16.girth, by = O16.belly, base = mM(mT(e.x, e.y + (G.dy || 0), e.z), lean(G), mRy(yaw), mS(sc, sc, sc)), rd = v => Math.round(v * 90) / 90;
    if (q && ls > .04) { if (zr < .40) fd111(W16, kept(SP.id + 'r', rd(zr), () => sleeve(zr, Math.min(.40 - zr + .03, .05 + .16 * ls), F, false, -1))); else fd111(mM(base, mT(1.02 * side, .02, .22), mRy(.5), mS(.95, .16, 1.05), mT(0, -by + .10, -.20)), kept(SP.id + 'ro', 1, () => sleeve(.04, .36, F, true, -1)));
      if (!hd) fd111(W16, kept(SP.id + 'f', rd(zf), () => sleeve(zf, Math.min(.16, .05 + .16 * ls), F, false, 1))); else fd111(mM(base, mT(1.14 * side, .02, -.34), mRy(-.4), mS(.90, .17, 1.0), mT(0, -by + .10, .10)), kept(SP.id + 'fo', 1, () => sleeve(.08, .36, F, true, 1))); }
    const gut = C.gut || 0; if (gut > .08) { const k = Math.min(1, gut * 1.5), x = -.56 * side; fd111(mM(base, mT(x, .030 * k, .10), mRy(.6), mS(.085 * k, .045 * k, .070 * k)), K.rumen); for (let i = 0; i < 16; i++) { const a = i * 2.4, q = .035 + .0085 * i; fd111(mM(base, mT(x + Math.cos(a) * q * .8, .016 + .022 * (1 - i / 16), -.03 + Math.sin(a) * q * 1.15), mRy(-a + 1.4), mS(.062 * k, .040 * k, .036 * k)), K.coil); } if (gut > .5) fd111(mM(base, mT(x + .05 * side, .02, -.20), mS(.075, .06, .075)), K.liver); }
    const st = C.step; if (!(st && st.blade && ACT.cur && ACT.cur.skin111 === e)) return; const p = e.skin111.p, t = G.t, o = RIG[G.kind].o; let i;   // the knife, where it cuts just now
    if (st.k === 'feet') { const n = Math.min(3, p * 4 | 0); i = B[(n < 2 ? 'metatarsus' : 'cannon') + (n & 1 ? 'L' : 'R')]; } else if (st.k === 'tail') i = B.tail; else if (st.k === 'head') i = B.neck3; else i = -1; const d = (i < 0 ? B.belly : i) * 12, j = (i < 0 ? B.belly : i) * 3, x = o[j], y = o[j + 1] - (i < 0 ? .10 : 0), z = o[j + 2] + (i < 0 ? Math.sin(t * 2) * .12 : 0);
    const X = JM[d] * x + JM[d + 1] * y + JM[d + 2] * z + JM[d + 3], Y = JM[d + 4] * x + JM[d + 5] * y + JM[d + 6] * z + JM[d + 7], Z = JM[d + 8] * x + JM[d + 9] * y + JM[d + 10] * z + JM[d + 11], T_ = mM(mT(X, Y + .012 + Math.sin(t * 10) * .006, Z), mRy(yaw + .6), mRx(.5), mS(.62, .62, .62)); fd111(T_, K.blade); fd111(T_, K.handle); CARC111.tip = [X, Y, Z];
  }
  /* the flap is laid out anew a centimetre and a half at a time, not in every picture (it is some two thousand points) */
  /* the ground under the spread hide, eleven by seven places of it: how much higher or lower than the flat it was cut on. In the measures of the body, which lies upside down */
  const LAY = new Float32Array(77), LX = .9, LZ = .6; function lies() {
    const s = W16[5]; for (let i = 0; i < 11; i++) for (let k = 0; k < 7; k++) { const x = (i / 5 - 1) * LX, z = (k / 3 - 1) * LZ, y = O16.belly + O16.girth * .98 - .012; let d = 0; if (Math.abs(s) > .3) { const X = W16[0] * x + W16[4] * y + W16[8] * z + W16[12], Y = W16[1] * x + s * y + W16[9] * z + W16[13], Z = W16[2] * x + W16[6] * y + W16[10] * z + W16[14]; d = cl((Math.max(c117Gy(X, Z), c117Gy(X + .08, Z + .08), c117Gy(X - .08, Z - .08)) + .028 - Y) / s, -.22, .22); } LAY[i * 7 + k] = d; }
    if (HH.sward16) HH.sward16.press(W16[12] + W16[4] * O16.belly, W16[14] + W16[6] * O16.belly, W16[8], W16[10], O16.len * .52 * Math.abs(s), O16.girth * Math.abs(s) * (1.2 + 3.2 * (U.sk[0] > U.sk[1] ? U.sk[0] : U.sk[1]))); return layAt; }
  function layAt(x, z) { const u = cl((x / LX + 1) * 5, 0, 9.999), v = cl((z / LZ + 1) * 3, 0, 5.999), i = u | 0, k = v | 0, a = u - i, b = v - k, q = i * 7 + k; return (LAY[q] * (1 - a) + LAY[q + 7] * a) * (1 - b) + (LAY[q + 1] * (1 - a) + LAY[q + 8] * a) * b; }
  function skinProps(e, G, sc) {
    const C = U.C, S_ = e.skin111, F = FLESH111[SP.flesh], K = carcMeshes111(SP.id, O16, F), L_ = O16.len, g = O16.girth, hy = O16.belly, side = e.side72 >= 0 ? 1 : -1, yaw = e.yaw || 0, t = G.t, j = B.back * 12, kk = G.kid ? 1 / 1.6 : 1; CARC111.tip = null;
    for (let c = 0; c < 4; c++) for (let r = 0; r < 3; r++) W16[c * 4 + r] = JM[j + r * 4 + c] * (c < 3 ? kk : 1); W16[3] = W16[7] = W16[11] = 0; W16[15] = 1;
    if (!furBegin111(e)) return; const mid = (c, i) => (c[0][i] + c[1][i]) / 2, co = G.C, coat = [mid(co, 0), mid(co, 1), mid(co, 2)], dk = co[2], zc = U.sk[2] < 5 ? U.sk[2] * .9 : null, mode = G.hung ? 'hang' : 'ground';
    if (!G.kid && !SP.cased && (SP.under || !((C.gut || 0) > 0))) for (const sd of [-1, 1]) { const D = Math.round(Math.min(1, sd < 0 ? U.sk[0] : U.sk[1]) * 120) / 120; if (D > .03) fd111(W16, kept(SP.id + 'h' + sd, D * 7 + (zc == null ? 9 : zc) + (G.hung ? 90 : 0) + G.coat * 200 + Math.round(e.x * 8) * .13 + Math.round(e.z * 8) * .017, () => hideHalf111(O16, sd, D, zc, mode, coat, dk, F, false, SP.under && !G.hung ? lies() : null))); }
    if (SP.split) halves(e, G, C, sc, side, yaw, F, K); else if ((G.kid || SP.cased) && zc != null) { const off = (C.head || 0) >= .9; fd111(off ? mM(mT(e.x, e.y + (G.dy || 0), e.z), lean(G), mRy(yaw), mS(sc, sc, sc), mT(-.33 * side * .62, .014, 0), mRy(.35), mS(.72, .13, .66), mT(0, -O16.belly + .12, 0)) : W16, kept(SP.id + 'k', off ? 77 : Math.round(zc * 400) / 400, () => sleeve(off ? .30 : zc, off ? .74 : .45 - zc, F, off))); }   // the skin, turned inside out over what it still covers
    if (SP.split) return;
    const gut = C.gut || 0, sz = sc, gx = G.hung ? S_.hang.x : e.x, gz = G.hung ? S_.hang.z : e.z, y0 = e.y + (G.dy || 0), ks = G.kid ? sz * .72 : sz, Gm = mM(mT(gx, y0, gz), lean(G), mRy(yaw), mS(ks, ks, ks));
    if (gut > 0) { const k = Math.min(1, gut * 1.6), off = G.hung ? 0 : SP.O.girth * 2.5 * side; fd111(mM(Gm, mT(off, .085 * k, .05), mS(.125 * k, .125 * k, .125 * k)), K.rumen); for (let i = 0; i < 6; i++) fd111(mM(Gm, mT(off + Math.cos(i * 2.1) * .09, .022, -.02 + Math.sin(i * 2.1) * .09), mRy(i * 1.3), mS(.055 * k, .055 * k, .055 * k)), K.coil);
      if (gut > .5) { fd111(mM(Gm, mT(off + .13, .015, -.11), mS(.075, .075, .075)), K.liver); fd111(mM(Gm, mT(off - .09, .018, -.14), mS(.065, .065, .065)), K.lung); } }
    if (G.hung && (C.back || 0) >= 1) { const hx = gx + Math.cos(yaw) * .95 * sz, hz = gz - Math.sin(yaw) * .95 * sz, Wp = mM(mT(hx, surfaceY(hx, hz), hz), mRy(yaw), mS(sz, sz, sz), mT(0, g * 1.37, 0), mRz(Math.PI), mT(0, -hy, 0)); for (const sd of [-1, 1]) fd111(Wp, kept(SP.id + 'p' + sd, G.coat, () => hideHalf111(O16, sd, 1, null, 'ground', coat, dk, F, false))); }
    if (G.hung) for (const n of ['metatarsusR', 'metatarsusL']) { const q = B[n] * 3, d = B[n] * 12, o = RIG[G.kind].o; const x = JM[d] * o[q] + JM[d + 1] * o[q + 1] + JM[d + 2] * o[q + 2] + JM[d + 3], y = JM[d + 4] * o[q] + JM[d + 5] * o[q + 1] + JM[d + 6] * o[q + 2] + JM[d + 7], z = JM[d + 8] * o[q] + JM[d + 9] * o[q + 1] + JM[d + 10] * o[q + 2] + JM[d + 11];
      const dx = gx - x, dy = e.y + 2.75 - y, dz = gz - z, l = Math.hypot(dx, dy, dz); fd111(seg111(I16, [x, y, z], [dx / l, dy / l, dz / l], .007, l), coatUnit111(ROPE, 1)); }
    const step = C.step; if (step && step.blade && ACT.cur && ACT.cur.skin111 === e) { const p = S_.p, pf = prof111(O16); let T_ = null;
      if (step.ch === 'belly' || step.ch === 'gut') { const z = -.32 + .66 * (step.ch === 'gut' ? .5 + Math.sin(t * 2) * .2 : p), q = pf(z); T_ = [0, q.cy - q.ry * 1.05, z]; }
      else if (step.ch === 'legs' || step.ch === 'ring' || step.ch === 'shanks') { const li = Math.min(3, Math.floor(p * 4)), q = B[(li < 2 ? 'cannon' : 'metatarsus') + (li % 2 ? 'R' : 'L')] * 3; local2(q / 3, G); T_ = [LT[0], LT[1], LT[2]]; }
      else if (step.ch === 'sideL' || step.ch === 'sideR' || step.ch === 'sides') { const sd = step.ch === 'sideR' || step.ch === 'sides' && Math.sin(t * .6) > 0 ? 1 : -1, D = sd < 0 ? U.sk[0] : U.sk[1], ph = Math.PI * (1 - D), z = Math.sin(t * 3.1) * .24, q = pf(z); T_ = [sd * Math.sin(ph) * q.rx, q.cy + Math.cos(ph) * q.ry, z]; }
      else { const z = zc != null ? zc : -.2, q = pf(cl(z, -.36, .36)); T_ = [0, q.cy - q.ry, z]; }
      const s = Math.sin(t * 10) * .012, KW = mM(W16, mT(T_[0], T_[1] - .02 + s, T_[2]), mRx(W16[5] < -.3 ? .9 + Math.PI : .9), mRz(.4));   /* on its back up is down: the handle stays outside */ fd111(KW, K.blade); fd111(mM(KW, mT(0, -.003, 0)), K.handle); CARC111.tip = [W16[0] * T_[0] + W16[4] * T_[1] + W16[8] * T_[2] + W16[12], W16[1] * T_[0] + W16[5] * T_[1] + W16[9] * T_[2] + W16[13], W16[2] * T_[0] + W16[6] * T_[1] + W16[10] * T_[2] + W16[14]]; }
  }
  const LEAN = new Float32Array(16); function lean(G) { const h = G.hung || !G.side || G.bx_ == null; for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) LEAN[c * 4 + r] = c < 3 && r < 3 && !h ? BED[r * 3 + c] : c === r ? 1 : 0; return LEAN; }
  /* a joint, seen from the trunk as it lay at rest (the knife is drawn on the trunk) */
  const LT = [0, 0, 0]; function local2(q, G) { const o = RIG[G.kind].o, k = q * 3, b = B.back; local(o, b, P3[k], P3[k + 1], P3[k + 2]); const f = G.kid ? 1.6 : 1; LT[0] = T[0] * f; LT[1] = T[1] * f; LT[2] = T[2] * f; }
  api.draw = function (e, fade) {
    const t0 = clock(), r0 = performance.now(), F = HU.frame; if (!F) return false; if (!count) count = 1; now = t0; let G = all.get(e); if (!G || G.kid !== SP.young(e)) G = make(e); const r = RIG[G.kind], sc = size(G);
    const down_ = e.down72 || e.ko72 || e.carcass72; if (!down_) e.rag111 = null; else { if (!e.side72) e.side72 = rnd() < .5 ? 1 : -1; if (!e.rag111) e.rag111 = { t0: t0, dead: !!e.carcass72 }; if (e.carcass72 && G.f !== count) try { ragPhys111(e, e.rag111, t0); } catch (x) { fail('rag', x); } }
    const dead = state(e, G) && deadProgs(0).p && deadProgs(1).p; if (G.f !== count) { G.f = count; api.count++; step(G, r, sc); } pose(G, r, sc);   /* a second time in the same picture (the water's mirror) it stands exactly as before */
    const dist = Math.hypot(e.x - camEx, e.y + .4 * sc - camEy, e.z - camEz), lw = low(), dn = dist / SP.far, lod = dn < (lw ? 4.5 : 7.5) ? 0 : dn < (lw ? 16 : 24) ? 1 : 2;
    L.sc = F.sk.sc; L.lvl = F.sk.lvl; L.amb = F.amb; L.sunF = sunFrac(Math.floor(e.x), Math.floor(e.y + 1), Math.floor(e.z)); L.bl = blight[IDX(cl(Math.floor(e.x), 0, SX - 1), cl(Math.floor(e.y + .5), 0, SY - 1), cl(Math.floor(e.z), 0, SZ - 1))] / 10; L.fogNear = F.fogNear; L.fogFar = F.fogFar; L.fogCol = F.fogCol; L.lab = api.labLight;
    const C = G.C; for (let i = 0; i < 5; i++) for (let k = 0; k < 3; k++) CO[i * 3 + k] = C[i][k];
    const unit = gl.getParameter(gl.ACTIVE_TEXTURE), eb = gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING), cull = gl.isEnabled(gl.CULL_FACE); for (let i = 0; i < 2; i++) { gl.activeTexture(gl.TEXTURE0 + i); KEEP[i] = gl.getParameter(gl.TEXTURE_BINDING_2D); gl.bindTexture(gl.TEXTURE_2D, i ? texB : texA); }
    model(e, G, sc, dn, lw, lod, dead, fade, C, JM); if (dead && SP.split && U.C && pieces(e, G, sc)) { const z = U.sk[2]; U.sk[2] = -9; model(e, G, sc, dn, lw, lod, dead, fade, C, PJ); U.sk[2] = z; }
    for (let i = 1; i >= 0; i--) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, KEEP[i]); KEEP[i] = null; } gl.activeTexture(unit); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, eb); if (cull) gl.enable(gl.CULL_FACE); if (U.C && !(typeof L116 !== 'undefined' && L116.refl)) try { skinProps(e, G, sc); } catch (x) { fail('skin', x); } cast(G); api.seen = count; api.ms += performance.now() - r0; return true;
  };
  function model(e, G, sc, dn, lw, lod, dead, fade, C, JU) {
    const pr = dead ? dprog : prog, u = pr.u, a = pr.a, ps = SP.ps ? SP.ps[G.kind] : G.kid ? 1.6 : 1, common = (pr, u) => { LS._pr = pr; gl.useProgram(pr.p); gl.uniformMatrix4fv(u.uVP, false, mVP); gl.uniform4fv(u['uJ[0]'] || u.uJ, JU); gl.uniform3f(u.uCam, camEx, camEy, camEz); LS.lamp(u, L); gl.uniform3fv(u['uCo[0]'] || u.uCo, CO); gl.uniform4f(u.uK, C[5], C[6], C[7], C[8]); gl.uniform4f(u.uPa, C[9], G.s * 3.7 + 20, C[10], G.wet); gl.uniform1f(u.uAlpha, fade ?? 1); gl.uniform1f(u.uPs, ps); if (dead) { gl.uniform4fv(u.uSk, U.sk); gl.uniform4fv(u.uSm, U.sm); gl.uniform4fv(u.uRo, U.ro); gl.uniform4fv(u.uRp, U.rp); gl.uniform1f(u.uKd, G.kid ? 1 : 0); } };
    common(pr, u); gl.uniform1i(u.uA, 0); gl.uniform1i(u.uB, 1); const lv = SP.lev + G.lev; gl.uniform4f(u.uEy, cl(G.blink + (SP.squint || 0), 0, 1), Math.cos(lv), Math.sin(lv), SP.pupil); SPU[0] = SP.skin[0][0] + (SP.skin[1][0] - SP.skin[0][0]) * C[10]; SPU[1] = SP.skin[0][1] + (SP.skin[1][1] - SP.skin[0][1]) * C[10]; SPU[2] = SP.skin[0][2] + (SP.skin[1][2] - SP.skin[0][2]) * C[10]; gl.uniform3fv(u['uSp[0]'] || u.uSp, SPU); gl.uniform4f(u.uBl, G.bx, G.by, G.bz, G.blood); gl.uniform1f(u.uNear, 1 - sm(lw ? 3 : 5, lw ? 6 : 10, dn)); gl.uniform2f(u.uFeet, e.y, SP.mud || 1);
    gl.disable(gl.CULL_FACE); enableAttrs(a.aP, a.aN, a.aU, a.aF, a.aJ, a.aW, a.aMa, a.aMb); bind(a, G.kind, true); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib[lod]); const n = J.off['i' + lod][1]; gl.drawElements(gl.TRIANGLES, n, gl.UNSIGNED_SHORT, 0); api.draws++; api.tris += n / 3;
    /* loose fur, thinner with the distance: the list is shuffled, so a shorter one is an even one */
    const fd = lw ? 6 : 10; if (dn < fd && ext && !api.bald && !(typeof L116 !== 'undefined' && L116.refl)) { const q = dead ? dfpr : fpr, w = q.u, z = q.a, k = 'c' + KIND[G.kind], tot = J.off[k][1], sh = J.short[KIND[G.kind]], th = cl(1 - (dn - 1.6) / (fd - 1.6), 0, 1), n0 = Math.round(sh * th * (lw ? .42 : 1)), n1 = Math.round((tot - sh) * Math.min(1, .25 + th * 1.1) * (lw ? .75 : 1)), at0 = J.off[k][0];
      common(q, w); gl.uniform3fv(w['uSp[0]'] || w.uSp, SPU); const wi = typeof WEB16 !== 'undefined' && WEB16.here && WEB16.here.wind || .3, ws = S.reduce ? .1 : .16 + .12 * Math.min(2, +wi || 0), rs = Math.min(.5, G.v * .08); gl.uniform4f(w.uWi, G.t % 628.3185, ws * .8 - G.vx * rs * .4, -.02, ws * .35 - G.vz * rs * .4); gl.uniform1f(w.uFs, sc);
      enableAttrs(z.aC, z.aP, z.aL, z.aN, z.aD, z.aJ, z.aW, z.aM); gl.bindBuffer(gl.ARRAY_BUFFER, corner); const IA = [z.aP, z.aL, z.aN, z.aD, z.aJ, z.aW, z.aM]; for (let i = 0; i < 7; i++) ext.vertexAttribDivisorANGLE(IA[i], 1);
      for (let i = 0; i < 2; i++) { const m = i ? n1 : n0; if (m < 1) continue; const o = i ? sh * 28 : 0; gl.bindBuffer(gl.ARRAY_BUFFER, corner); gl.vertexAttribPointer(z.aC, 2, gl.FLOAT, false, 8, i ? 32 : 0); gl.bindBuffer(gl.ARRAY_BUFFER, cb[G.kind]); gl.vertexAttribPointer(z.aP, 3, gl.SHORT, false, 28, o); gl.vertexAttribPointer(z.aL, 2, gl.UNSIGNED_BYTE, false, 28, o + 6); gl.vertexAttribPointer(z.aN, 4, gl.BYTE, true, 28, o + 8); gl.vertexAttribPointer(z.aD, 4, gl.BYTE, true, 28, o + 12); gl.vertexAttribPointer(z.aJ, 4, gl.UNSIGNED_BYTE, false, 28, o + 16); gl.vertexAttribPointer(z.aW, 4, gl.UNSIGNED_BYTE, true, 28, o + 20); gl.vertexAttribPointer(z.aM, 4, gl.UNSIGNED_BYTE, true, 28, o + 24);
        ext.drawArraysInstancedANGLE(gl.TRIANGLE_STRIP, 0, i ? 8 : 4, m); api.draws++; api.tris += m * (i ? 6 : 2); }
      for (let i = 0; i < 7; i++) ext.vertexAttribDivisorANGLE(IA[i], 0); }
  }
  function bind(a, kind, full) { gl.bindBuffer(gl.ARRAY_BUFFER, kb[kind]); gl.vertexAttribPointer(a.aP, 4, gl.SHORT, false, 12, 0); if (full) gl.vertexAttribPointer(a.aN, 4, gl.BYTE, true, 12, 8); gl.bindBuffer(gl.ARRAY_BUFFER, sb); if (full) { gl.vertexAttribPointer(a.aU, 2, gl.UNSIGNED_SHORT, true, STR, 0); gl.vertexAttribPointer(a.aF, 4, gl.BYTE, true, STR, 4); } gl.vertexAttribPointer(a.aJ, 4, gl.UNSIGNED_BYTE, false, STR, 8); gl.vertexAttribPointer(a.aW, 4, gl.UNSIGNED_BYTE, true, STR, 12); if (full) { gl.vertexAttribPointer(a.aMa, 4, gl.UNSIGNED_BYTE, true, STR, 16); gl.vertexAttribPointer(a.aMb, 4, gl.UNSIGNED_BYTE, true, STR, 20); } }
  /* their shadow in the sun's map: the coarser list, standing as in the last picture; ten of them at most, kept in fixed places */
  const CAST = []; for (let i = 0; i < 10; i++) CAST.push({ k: 0, f: -9, J: new Float32Array(NB * 12) }); let nc = 0;
  function cast(G) { if (nc >= 10) return; const q = CAST[nc++]; q.k = G.kind; q.f = count; q.J.set(JM); }
  HH.on('light116:shadow', function (M, PK) {
    try { if (!api.ready || !PK) return; let first = true; for (const q of CAST) { if (q.f < count - 2) continue; if (!sprog) try { sprog = L116.mk0(VS(true), PK); } catch (x) { sprog = { p: null }; fail('shadow', x); } if (!sprog.p) return; const u = sprog.u, a = sprog.a; if (first) { first = false; gl.useProgram(sprog.p); gl.uniformMatrix4fv(u.uL, false, M); enableAttrs(a.aP, a.aJ, a.aW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib[1]); }
      gl.uniform4fv(u['uJ[0]'] || u.uJ, q.J); bind(a, q.k, false); gl.drawElements(gl.TRIANGLES, J.off.i1[1], gl.UNSIGNED_SHORT, 0); } } catch (x) { fail('shadow', x); }
  }, { id: 'light116-shadow@' + SP.id, owner: 'claudeB' });
  api.frame = function () { count++; nc = 0; if (shown.size) tidy(); api.lastDraws = api.draws; api.lastTris = api.tris; api.lastMs = api.ms; api.draws = api.tris = api.ms = 0; };
  HH.on('render:before', function () { if (typeof L116 !== 'undefined' && L116.refl) return; api.frame(); if (!asked) { const n = performance.now(); if (n > again) { again = n + 400; if (!born) born = n; if (n - born > 15000 || ents.some(goats)) api.load(); } } }, { id: 'render@' + SP.id, owner: 'claudeB', order: 12 });
  const goats = e => api.takes(e) && !e.dead && Math.abs(e.x - camEx) < 130 && Math.abs(e.z - camEz) < 130;
  { const old = faunaDrawHook72; faunaDrawHook72 = function (e, mvf, fade) { if (!api.takes(e)) return old.apply(this, arguments); if (api.ready) { try { api.draw(e, fade); } catch (x) { fail('draw', x); } restoreProgE(); } return true; }; }
  for (const ty of TYPES) if (!MODELS[ty]) MODELS[ty] = [];   // the drawing loop (001) passes over any animal without a list here, even one that is drawn by its own hook
  for (const ty of TYPES) FMESH[ty] = { shape: 'quad', parts: { _o: SP.reals && SP.reals[ty] || SP.real || O16, _x: SP.name } };   // its measures, for those who ask how long a leg or a trunk is (011 wildCad110, 033 rope118Animal, 054f)
  if (SP.live) SP.live(api, all, J_ => J);
  /* for the tests: a goat set down before the lens in a given state */
  api.lab = { all, get B() { return B; }, pose: () => JM, R, P3, rig: () => RIG, parts: () => ({ prog: !!(prog && prog.p), fur: !!(fpr && fpr.p), shadow: !!(sprog && sprog.p) }) };
  api.state = e => { const G = all.get(e); return G && { kind: KIND[G.kind], coat: G.coat, gait: G.gait, v: +G.v.toFixed(2), ph: +G.ph.toFixed(2), graze: +G.g.toFixed(2), lie: +G.lie.toFixed(2), legs: G.legs.map(q => [q.up ? 1 : 0, +q.x.toFixed(4), +q.y.toFixed(4), +q.z.toFixed(4)]), jaw: +G.jaw.toFixed(3) }; };
  return api;
};
/* ================= the goat ================= */
/* the coats (tools/animals/goat/fur.py has the same numbers). Two hair colours, the dark marking, pale hair, patches; then how strong dark, pale and rust stand, how much of the hide the patches take, their size, light skin.
   Names: the islanders' own words where one has come down to us [S: GOATS.md 4] */
const GCOATS16 = {
    dun: [[.36, .27, .185], [.66, .535, .385], [.085, .062, .050], [.80, .725, .60], [0, 0, 0], .96, .85, 1, 0, 1, 0], brown: [[.20, .125, .080], [.43, .285, .18], [.055, .040, .036], [.60, .47, .34], [0, 0, 0], .9, .55, .8, 0, 1, 0],
    baya: [[.46, .275, .15], [.74, .50, .30], [.075, .05, .042], [.86, .72, .53], [0, 0, 0], .95, .6, .45, 0, 1, 0], puipana: [[.66, .615, .535], [.89, .86, .79], [.33, .19, .11], [.92, .90, .84], [.52, .32, .185], .30, .5, .22, .42, 7, 1],
    firanca: [[.175, .170, .170], [.42, .41, .40], [.060, .056, .056], [.66, .64, .60], [0, 0, 0], .85, .75, .30, 0, 1, 0], ambracasaca: [[.26, .165, .105], [.50, .345, .22], [.075, .05, .042], [.86, .81, .72], [.83, .79, .71], .85, .5, .6, .38, 5.5, 1],
    jorana: [[.055, .044, .040], [.165, .130, .112], [.035, .028, .027], [.52, .30, .17], [0, 0, 0], .9, .95, .7, 0, 1, 0], omana: [[.60, .545, .455], [.86, .815, .72], [.30, .22, .16], [.90, .87, .80], [0, 0, 0], .30, .6, .25, 0, 1, 1] };
/* the game's five coat numbers (coat82): wild, white, black, white with a dark back, tan */
const GBYOLD16 = [['dun', 'dun', 'brown'], ['puipana', 'puipana', 'omana'], ['jorana', 'jorana', 'firanca'], ['ambracasaca'], ['baya']];
const GOAT16 = window.GOAT16 = HERD16({
  id: 'goat16', name: 'goat', type: 'goat72', file: 'goat', kinds: ['doe', 'buck', 'kid'], coats: GCOATS16, far: 1,
  skin: [[.265, .190, .170], [.50, .37, .32]], iris: [[.50, .345, .16], [.80, .62, .34]], pupil: .17, lev: .6435, horn: [.50, 1, 0],
  toe: .035, duty: [.68, .07], swing: .52, fall: .38, axis: .59, lay: .110, press: .045, jaw: .060, eat: -.62, reach: -2.5, tug: 6.9, lip: [0, -.112, -.150], arch: 0,
  neck: { run: [-.42, .10], trot: [-.16, .02], walk: [-.10, -.04], see: [.10, .06], lie: [-.10, -.08], still: [0, 0], threat: [0, 0] },
  tail: (G, down, run, see, go) => down ? .5 : run ? -1.05 : see ? -.75 : go ? -.35 : G.lie > .5 ? .55 : .25,
  chew: [1.32, 2.57], breath: [.33, 1.7],   // 79 and 154 a minute [S: GOATS.md 5]
  /* the loudness of audio/fauna/goat-bleat.mp3 and goat-kid.mp3 */
  cry: [[.03, .05, .41, .65, .89, 1, .99, .34, .16, .04, .01, 0], [.09, .47, .69, 1, .93, .59, .17, 0]],
  /* where things lie on a dead one: the middle of the trunk, neck and head, legs, ears; how high the knife goes round the legs */
  where: `float axis(float z){return .53+.02*smoothstep(.1,.35,z)-.03*smoothstep(-.2,-.34,z);}
float isNeck(vec3 q){return smoothstep(-.01,.03,(-q.z-.255)*.8+(q.y-.56)*.6);}
float isLeg(vec3 q){return (1.-isNeck(q))*smoothstep(.40,.365,q.y)*smoothstep(.02,.03,abs(q.x));}
float isEar(vec3 q){float k=uKd*.13;return step(.047,abs(q.x))*step(.79,q.y)*step(q.y,.875)*step(-.455+k,q.z)*step(q.z,-.405+k);}
float isHead(vec3 q){return 0.;}
`, cut: ['.46', '.205', '.245', '.215', '.262', '.250'],
  young: e => isKid111(e),
  who(e, h, h2, kid) { const herd = !!(e.penHome82 || e.herd81 || e.coat82); if (e.coat82 == null) e.coat82 = herd ? 1 + (h * 4 | 0) : 0; const names = GBYOLD16[e.coat82] || GBYOLD16[0], coat = GCOATS16[e.coat16] ? e.coat16 : names[h2 * names.length | 0], buck = !kid && (e.buck16 != null ? !!e.buck16 : h < (herd ? .14 : .30)); return { coat, kind: kid ? 2 : buck ? 1 : 0 }; },
  size: (G, J) => (G.kid ? cl16(G.e.sz111 || .6, .34, .8) * (.69 * .93) / J.withers.kid : (G.kind === 1 ? 1.03 : .93) * (G.e.sz111 || 1)),
  knife(C, S_, G, sk, sm_, rp, es) {
    const k = G.kid, side = C.sides || 0, bk = C.back || 0, gut = C.gut || 0;
      if (k) { const z = es((C.case || 0) * .8 + (C.fore || 0) * .2); sk[2] = z > 0 ? .45 - .82 * z : 9; sk[3] = C.fore || 0; sm_[0] = C.head || 0; rp[3] = C.ring || 0; rp[0] = Math.min(1, C.blow || 0) * (1 - Math.min(1, (C.case || 0) * 1.5)) * .45; }
      else { sk[0] = sk[1] = Math.max(side * .72, bk, gut > 0 ? 1 : 0); sk[2] = G.hung && bk > 0 ? .45 - .78 * es(bk) : 9; sk[3] = Math.max(side, bk); rp[3] = side < .3 ? -(C.legs || 0) : 0; sm_[0] = bk > .8 || gut > 0 ? 1 : 0; sm_[1] = (C.shanks || 0) >= 1 ? 1 : 0; sm_[3] = C.belly || 0; }
  },
  O: { len: .74, girth: .12, belly: .52, leg: .44, legR: .022, neck: .26, neckR: .05, head: .22, headR: .05, flap16: 1 }, flesh: 'goat', meat: ['vec3(.27,.062,.055)', 'vec3(.44,.155,.13)', 'vec3(.62,.475,.49)', 'vec3(.74,.66,.54)', '.70,1.02'],
  prof: [[-.5, .42, .42, .96], [-.41, .62, .83, .915], [-.35, .71, 1.36, 1.02], [-.24, .89, 1.46, 1.02], [-.08, .98, 1.37, 1.0], [.08, 1.03, 1.37, .99], [.19, .97, 1.33, 1.01], [.30, .89, 1.27, 1.04], [.40, .75, 1.08, 1.08], [.5, .5, .67, 1.11]],
  live(api, all) {
    /* whoever calls opens the mouth; a kid has a kid's voice and nobody else has it */
    { const old = voice111; voice111 = function (e, n, o) { const g = e && e.type === 'goat72' && /^goat-/.test(n); if (g) n = isKid111(e) ? 'goat-kid' : 'goat-bleat'; const r = old.call(this, e, n, o); if (r && g) api.cry(e, n === 'goat-kid'); return r; }; }
    /* an undisturbed goat lies down and chews: by night most of the time, by day now and then [S: GOATS.md 5]. It gets up for whoever comes close, for a run, for a blow, and needs a moment to be on its feet */
    { const old = brain72; brain72 = function (e, dt) {
      if (!e || e.type !== 'goat72' || !api.ready || e.pet111 && e.pet111.follow || e.carcass72) return old.apply(this, arguments); const G = all.get(e); if (!G) return old.apply(this, arguments); const d = Math.hypot(e.x - P.x, e.z - P.z), fast = Math.hypot(P.vx || 0, P.vz || 0) > 3, wake = e.hurt > 0 || d < (e.penHome82 || e.herd81 ? 1.6 : 6) + (fast ? 5 : 0) || e.herd81 && !e.pen82;
      if (e.lie16 > 0) { e.lie16 = wake ? 0 : Math.max(0, e.lie16 - dt); e.dirx = e.dirz = e.wantSp = 0; e.graze72 = 0; if (!wake) return; }
      if (G.lie > .12) { e.dirx = e.dirz = e.wantSp = 0; return; }   /* not yet up */
      if (!wake && G.v < .05 && !(e.graze72 > 0) && d < 90 && (G.rest = (G.rest || 0) + dt) > 2) { G.rest = 0; const h = typeof gameHour === 'function' ? gameHour() : 12, night = h < 6 || h > 20.5; if (Math.random() < (night ? .55 : .10)) e.lie16 = 40 + Math.random() * 120; }
      return old.apply(this, arguments); }; }
  }
});
/* ===================== [THE ISLAND GOAT v1.14.66] END ===================== */
