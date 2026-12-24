/* =====================================================================================================================
   055zzzzzd BODY_LIGHT (BLIGHT16): the island's own light on bodies and clothes.
   What: one lighting function for the supplied models (Lisuna 055zzz7, Mateo 055zt) and the sculpted hands (055va):
     - the sun or moon with the shadows that fall on them, the sky from above and the ground's bounce from below, and the
       nearest fires, cut by house walls, all read from the same uniforms the ground and the stones use (031 light116);
     - skin: light goes a little way in, so red carries past the edge of the shade, and wet or oily skin shines in two layers;
     - cloth and hide: no plastic shine, a soft edge of light on the fibres, and relief read from the cloth's own picture
       (a cord or a stitch is brighter than the gap beside it);
     - shade that stays in folds, armpits, under the chin, the belt and the hem: measured once a load on the mesh itself.
   Why: Jessie, 24 Dec 2026: "Also improve the lighting on the NPC bodies and also the main character bodies to have that
     realism as well", and of the clothes, "It still looks off". Both leads were linked with L116.mk0, outside the island's
     light: one flat sky colour and one sun term, no shadow on them, no firelight, no ground under them.
   How: mk(vs, fs) puts the light116 uniforms and bl16() into a shader and registers it, so the camera pass (031) fills them
     every frame. With light116 off (the lab, menus, Town View) bl16() falls back to the caller's own key and sky.
     Nothing is allocated per frame.
   Research: docs/BODIES-AND-CLOTHES.md.
   ===================================================================================================================== */
const BLIGHT16 = { on: true, progs: 0, err: null, bakes: {} };
{
  const GLSL = `
uniform float uBl16;uniform vec3 uTone16;varying vec4 vX16;
/* a photograph's shoulder: bright skin and pale hide keep their colour instead of washing out to white */
vec3 tone16(vec3 o){float m=max(o.r,max(o.g,o.b)),k=uTone16.z;return m>k?o*((k+(m-k)/(1.+(m-k)*2.4))/m):o;}
float lum16(vec3 c){return dot(c,vec3(.3,.59,.11));}
float ggx16(float nh,float a){float a2=a*a,d=(nh*a2-nh)*nh+1.;return a2/(3.14159*d*d+.0001);}
/* c colour, n normal with relief, g plain normal, skin 0..1, r roughness, fz how fibrous, wet 0..1, ao shade kept in folds */
vec3 bl16(vec3 c,vec3 n,vec3 g,float skin,float r,float fz,float wet,float ao){
 vec3 V=normalize(uCam-vP);if(dot(g,V)<0.){g=-g;n=-n;}
 vec3 L,sun,F,G,amb,loc=vec3(0.);float sh=1.,sky=1.;
 if(uL116On>.5){L=uL116D;sh=l116sh(vP+uL116D*.04,g);float lv=uLevel*uKeyStrength;
  sun=uSky*uL116C*lv;F=uSky*uL116F*lv*(1.+.36*(1.-sh)*clamp(uL116C.r,0.,1.));G=uSky*uL116G*lv;
  amb=vec3(.8,.86,.98)*uAmbient*(.72+.28*sh);loc=l116pts(vP,n)+vec3(1.,.62,.32)*.3*uL116Fl*uBl16;}
 else{L=normalize(uLight);float lv=max(.6,uLevel);sun=vec3(1.,.94,.84)*max(.1,uKeyStrength)*.95*lv;F=uSky*max(.16,uAmbient)*.62*lv*vec3(1.02,1.05,1.12);G=uSky*max(.16,uAmbient)*.45*lv*vec3(1.,.93,.84);amb=vec3(0.);loc=vec3(1.,.74,.44)*uBl16;}
 float nl=dot(n,L),gl=dot(g,L),nv=clamp(dot(n,V),.001,1.),up=clamp(n.y*.5+.5,0.,1.);
 /* skin: the red in the light scatters furthest, so it sees a smoother face and reaches past the edge of the shade */
 vec3 sw=vec3(.40,.17,.10),sd=clamp((mix(vec3(nl),vec3(gl),vec3(.7,.35,.2))+sw)/((1.+sw)*(1.+.55*sw)),0.,1.);
 float cd=clamp((nl+.09)/1.09,0.,1.);
 vec3 df=mix(vec3(cd),sd,skin);
 vec3 sh3=mix(vec3(sh),vec3(min(1.,sh*1.25+.02*step(.01,sh)),sh,sh),skin*.7);
 vec3 oc=mix(vec3(ao),vec3(pow(ao,.62),pow(ao,.86),ao),skin);
 vec3 hem=max(mix(G,F,up),amb)*oc;
 vec3 lit=hem+sun*df*sh3*mix(1.,.55+.45*ao,.7)+loc*(.35+.65*oc);
 /* the pictures are stored for a screen: a little of that curve is undone so the light multiplies truer colours */
 if(uL116On>.5){c=pow(max(c,vec3(0.)),vec3(uTone16.y));lit*=uTone16.x;}
 c*=mix(1.,mix(.62,.9,skin),wet);
 float rr=clamp(mix(r,.22,wet*.8),.16,1.);
 vec3 H=normalize(L+V);float nh=max(dot(n,H),0.),vh=max(dot(V,H),0.),f0=mix(.04,.03,skin);
 float fr=f0+(1.-f0)*pow(1.-vh,5.);
 float a=rr*rr,sp=ggx16(nh,a);if(skin>.5)sp=mix(sp,ggx16(nh,a*.42),.22);
 float vis=.25/(mix(nv,1.,a*.5)*mix(max(nl,0.),1.,a*.5)+.06);
 vec3 spec=sun*sh*(sp*vis*fr*max(nl,0.));
 /* the sky and the ground in the sheen, less where the fold is shaded */
 vec3 R=reflect(-V,n);float ef=(f0+(max(1.-rr,f0)-f0)*pow(1.-nv,5.))*(1.-rr*.65)*mix(.8,.34,skin);
 spec+=mix(G,F*1.25,clamp(R.y*.5+.5,0.,1.))*ef*ao*ao*1.4+loc*ef*.8;
 float rim=pow(1.-nv,3.)*fz;vec3 fib=(hem*.9+sun*sh*clamp(gl*.5+.5,0.,1.)*.35+loc*.3)*rim*(.35*sqrt(max(c,vec3(0.)))+.04);
 return tone16(c*lit+spec+fib*(1.-wet));
}
/* a lock of hair shines in a band across the strands, and a dimmer, warmer one below it */
vec3 hair16(vec3 c,vec3 n,vec3 g,float r,float wet,float ao){vec3 V=normalize(uCam-vP);vec3 b=bl16(c,n,g,0.,.62,.25,wet,ao);
 vec3 L=uL116On>.5?uL116D:normalize(uLight);vec3 T=normalize(vec3(0.,1.,0.)-n*n.y+vec3(.0001,0.,0.));vec3 H=normalize(L+V);
 float sh=uL116On>.5?l116sh(vP+uL116D*.04,g):1.;vec3 sun=uL116On>.5?uSky*uL116C*uLevel*uKeyStrength:vec3(1.,.94,.84)*max(.1,uKeyStrength);
 float t1=dot(normalize(T+n*.10),H),t2=dot(normalize(T-n*.16),H),w=clamp(dot(n,L)*.5+.6,0.,1.)*sh*ao;
 return b+sun*w*(pow(max(0.,1.-t1*t1),90.)*.16+pow(max(0.,1.-t2*t2),26.)*.5*(c+vec3(.02,.012,.006)))*mix(1.,1.7,wet);}
`;
  const BUMP = `
/* relief from the picture itself: the bright top of a cord, a stitch or a hide's grain stands above the dark beside it */
vec3 relief16(sampler2D m,vec2 uv,vec3 n,float k){vec2 dx=dFdx(uv),dy=dFdy(uv);float h=lum16(texture2D(m,uv).rgb),hx=lum16(texture2D(m,uv+dx).rgb)-h,hy=lum16(texture2D(m,uv+dy).rgb)-h;
 vec3 sx=dFdx(vP),sy=dFdy(vP),r1=cross(sy,n),r2=cross(n,sx);float d=dot(sx,r1);return normalize(abs(d)*n-sign(d)*k*(hx*r1+hy*r2));}
`;
  BLIGHT16.mk = function (vs, fs) {
    const plain = () => (typeof L116 !== 'undefined' && L116.mk0 ? L116.mk0 : mkProg)(vs.replace(/\/\*SK16>\*\/[\s\S]*?\/\*<SK16\*\//g, ''), fs); /* the skirt guides read the shade bytes, which this program has not */
    if (!BLIGHT16.on || typeof L116 === 'undefined' || !L116.mk0) return plain();
    try {
      const der = /GL_OES_standard_derivatives/.test(fs), pm = /precision\s+\w+\s+float\s*;/.exec(fs), mm = /void\s+main\s*\(\s*\)\s*\{/.exec(fs), e = vs.lastIndexOf('}'), vm = /void\s+main\s*\(\s*\)\s*\{/.exec(vs);
      const head = l116Header().replace('varying L116Q vec3 vL116W;', '');
      let f = fs.slice(0, pm.index + pm[0].length) + '\n#define BL16 1\n#define vL116W vP\nvec3 l116fog(vec3 fc);' + fs.slice(pm.index + pm[0].length, mm.index) + head + GLSL + (der ? BUMP : 'vec3 relief16(sampler2D m,vec2 uv,vec3 n,float k){return n;}\n') + mm[0]
        + 'if(uL116Rf>.5&&dot(uL116Cp.xyz,vP)+uL116Cp.w<0.)discard;' + fs.slice(mm.index + mm[0].length);
      f = f.replace('return mix(c,fc,f*f*(3.-2.*f));', 'fc=l116fog(fc);return mix(c,fc,f*f*(3.-2.*f));');
      const v = vs.slice(0, vm.index) + 'attribute vec4 aX16;varying vec4 vX16;' + vs.slice(vm.index, e) + 'vX16=aX16;' + vs.slice(e);
      const pr = L116.mk0(v, f); pr.l116 = true; pr.bl16 = true; L116.progs.push(pr); BLIGHT16.progs++;
      return pr;
    } catch (err) { BLIGHT16.err = String(err && err.message || err).slice(0, 900); try { console.warn('body light: ' + BLIGHT16.err); } catch (_) {} return plain(); }
  };
  /* a program linked in the middle of a frame has not had the camera pass yet: it is lit plainly for that one frame */
  BLIGHT16.tone = [.8, 1.18, .62];   // exposure, how much of the screen curve is undone, where highlights start to bend
  BLIGHT16.set = function (pr, L) { if (!pr.bl16) return; if (pr.u.uBl16) gl.uniform1f(pr.u.uBl16, L && L.bl || 0); const T = BLIGHT16.tone; if (pr.u.uTone16) gl.uniform3f(pr.u.uTone16, T[0], T[1], T[2]); };
  /* ---- the villagers, settlers and everyone on the sculpted body (010 huProg): the same light, from the same numbers ---- */
  BLIGHT16.folk = `
#ifdef L116Q
#define FOLK16 1
uniform vec4 uHr16,uSn16,uBr16,uBrL16,uBrR16;
float fh16(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float fn16(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(fh16(i),fh16(i+vec2(1.,0.)),f.x),mix(fh16(i+vec2(0.,1.)),fh16(i+vec2(1.,1.)),f.x),f.y);}
float lum16(vec3 c){return dot(c,vec3(.3,.59,.11));}
float ggx16(float nh,float a){float a2=a*a,d=(nh*a2-nh)*nh+1.;return a2/(3.14159*d*d+.0001);}
vec3 tone16(vec3 o){float m=max(o.r,max(o.g,o.b)),k=.62;return m>k?o*((k+(m-k)/(1.+(m-k)*2.4))/m):o;}
/* skin has a grain: pores and fine lines that catch light up close and are gone by five metres */
vec3 pore16(vec3 n,vec3 p,float d){float k=1.-smoothstep(1.2,5.,d);if(k<=0.)return n;vec2 q=vec2(p.x+p.z*.7,p.y);float a=fn16(q*900.),b=fn16(q*900.+vec2(1.3,0.)),c=fn16(q*900.+vec2(0.,1.3)),e=fn16(q*vec2(70.,46.)),f=fn16(q*vec2(70.,46.)+vec2(.9,0.));return normalize(n+vec3((a-b)*.07+(e-f)*.12,(a-c)*.07,(b-c)*.05)*k);}
/* brows and the edges of a beard, hair by hair. Returns below 0 where a beard's shell ends between two hairs */
float face16(inout vec3 c,vec3 p,float shell,float far){vec3 dv=uSn16.rgb-uHr16.rgb;float w=clamp(dot(uSn16.rgb-c,dv)/max(dot(dv,dv),.004),0.,1.);
 float st=fn16(vec2(p.x*1050.+p.z*620.+sin(p.y*210.)*1.2,p.y*150.)),cl=fn16(vec2(p.x*160.+p.z*120.,p.y*60.));
 if(shell>.5){if(w<.15+mix(st,.5,far)*.45)return -1.;c*=mix(1.,.62+.62*st*(.7+.6*cl),1.-far*.8);return 1.;}
 if(uSn16.w>.5){float g=smoothstep(.1,.24,w),k=mix(smoothstep(st*.62+.1,st*.62+.34,w*1.12),w,far);vec3 bare=c+dv*w;float pale=step(lum16(uSn16.rgb),lum16(uHr16.rgb));c=mix(c,mix(bare,uHr16.rgb*mix(.55+.6*st,.82+.22*st,max(pale,far*.6)),k),g);}
 float u=(abs(p.x)-uBr16.x)/max(uBr16.y-uBr16.x,.001);
 if(uBr16.z>0.&&p.z<.01&&u>-.12&&u<1.12){vec4 Y=p.x<0.?uBrL16:uBrR16;float t=clamp(u,0.,1.)*3.;float y=t<1.?mix(Y.x,Y.y,t):t<2.?mix(Y.y,Y.z,t-1.):mix(Y.z,Y.w,t-2.);
  float th=uBr16.z*(1.-.62*smoothstep(.35,1.05,u))*smoothstep(-.12,.1,u),v=(p.y-y)/max(th,.0004);
  if(abs(v)<1.5){float lean=mix(1.5,.12,smoothstep(0.,.55,u)),len=.0065;float hx=(abs(p.x)-(p.y-y)*lean*sign(.5-v*.2))*1250.;float h1=fn16(vec2(hx,p.y*260.+3.)),h2=fn16(vec2(hx*.52+9.,p.y*210.));
   float dens=(1.-smoothstep(.35,1.25,abs(v)))*(1.-smoothstep(.9,1.12,u))*smoothstep(-.12,.06,u);float k=smoothstep(.62,.38,mix(h1,h2,.4)+.42-.62*dens)*step(.02,dens);
   c=mix(c,uHr16.rgb*.62,clamp(k*.85+dens*.28,0.,.94)*uHr16.w);}}
 return 1.;}
vec3 folk16(vec3 c,vec3 n,vec3 g,vec3 V,float skin,float hair,float fz,float r,float wet,float ao,float sh){
 if(dot(g,V)<0.){g=-g;n=-n;}vec3 L=uL116D;float lv=uSkyLevel*uSunF,nl=dot(n,L),gl=dot(g,L),nv=clamp(dot(n,V),.001,1.),up=clamp(n.y*.5+.5,0.,1.);
 vec3 sun=uSkyCol*uL116C*lv,F=uSkyCol*uL116F*lv*(1.+.36*(1.-sh)*clamp(uL116C.r,0.,1.)),G=uSkyCol*uL116G*lv,amb=vec3(.8,.86,.98)*uAmb*(.72+.28*sh),loc=l116pts(vL116W,n)+vec3(1.,.62,.32)*.3*uL116Fl*uBL;
 vec3 sw=vec3(.40,.17,.10),sd=clamp((mix(vec3(nl),vec3(gl),vec3(.7,.35,.2))+sw)/((1.+sw)*(1.+.55*sw)),0.,1.);
 vec3 df=mix(vec3(clamp((nl+.09)/1.09,0.,1.)),sd,skin),s3=mix(vec3(sh),vec3(min(1.,sh*1.25+.02*step(.01,sh)),sh,sh),skin*.7),oc=mix(vec3(ao),vec3(pow(ao,.62),pow(ao,.86),ao),skin);
 vec3 hem=max(mix(G,F,up),amb)*oc,lit=hem+sun*df*s3*(.45+.55*ao)+loc*(.35+.65*oc);
 c=pow(max(c,vec3(0.)),vec3(1.18));lit*=.86;if(skin>.5){c=mix(vec3(lum16(c)),c,.9);c.g=mix(c.g,min(c.g,c.r*.7),.7);}/* blood under every skin: never green or orange */c*=mix(1.,mix(.62,.9,skin),wet);
 float rr=clamp(mix(r,.22,wet*.8),.16,1.);vec3 H=normalize(L+V);float nh=max(dot(n,H),0.),vh=max(dot(V,H),0.),f0=mix(.04,.03,skin),fr=f0+(1.-f0)*pow(1.-vh,5.),a=rr*rr,sp=ggx16(nh,a);if(skin>.5)sp=mix(sp,ggx16(nh,a*.42),.22);
 float vis=.25/(mix(nv,1.,a*.5)*mix(max(nl,0.),1.,a*.5)+.06);vec3 spec=sun*sh*(sp*vis*fr*max(nl,0.));
 vec3 R=reflect(-V,n);float ef=(f0+(max(1.-rr,f0)-f0)*pow(1.-nv,5.))*(1.-rr*.65)*mix(.8,.34,skin);spec+=mix(G,F*1.25,clamp(R.y*.5+.5,0.,1.))*ef*ao*ao*1.4+loc*ef*.8;
 if(hair>.5){vec3 T=normalize(vec3(0.,1.,0.)-n*n.y+vec3(.0001,0.,0.));float t1=dot(normalize(T+n*.1),H),t2=dot(normalize(T-n*.16),H),w=clamp(nl*.5+.6,0.,1.)*sh*ao;spec=spec*.4+sun*w*(pow(max(0.,1.-t1*t1),90.)*.13+pow(max(0.,1.-t2*t2),26.)*.5*(c+vec3(.02,.012,.006)))*mix(1.,1.7,wet);}
 float rim=pow(1.-nv,3.)*fz;vec3 fib=(hem*.9+sun*sh*clamp(gl*.5+.5,0.,1.)*.35+loc*.3)*rim*(.35*sqrt(max(c,vec3(0.)))+.04);
 return tone16(c*lit+spec+fib*(1.-wet));}
#endif
`;
  /* the face of one person, measured once when their head is built: where the brow runs on the finished face, its hair, its skin */
  const FACE = new Map(), none = new Float32Array(4);
  BLIGHT16.face = function (dn, kid, P, F, W, skin, hair, beard) {
    try {
      if (!BLIGHT16.on || dn.cann) { FACE.delete(dn.uid); return false; }
      let any = 0; for (let i = 0; i < W.length; i += 3) if (W[i] > .3) { any = 1; break; } if (!any) for (let i = 0; i < W.length; i++) if (W[i] > .3) { any = 1; break; }
      const f = { L: new Float32Array(4), R: new Float32Array(4), x0: 0, x1: 0, th: 0, hair: hair.slice(), skin: skin.slice(), beard: beard === 'short' || beard === 'full' || beard === 'mustache' ? 1 : 0, k: kid ? .55 : 1, top: 0 };
      if (any && !dn.brow119) { const B = MH.pos, sh = dn.browShape ?? .5, bw = dn.browW ?? .5, tk = dn.browThick ?? .5; let a = 0, b = 0, h = 0;
        for (let q = 0; q < 2; q++) { const e = MH.eB[q], s = Math.sign(e[0]), er = e[3], ex = Math.abs(e[0]), out = [];
          for (let j = 0; j < 4; j++) { const u = j / 3, x = s * (ex - er * 1.15 + u * er * (2.9 + .5 * (bw - .5))), y = e[1] + er * 1.42 + er * (.12 + .4 * sh) * (u < .66 ? Math.sin(u / .66 * Math.PI / 2) : 1 - Math.pow((u - .66) / .34, 2) * .85) - er * .2 * Math.max(0, u - .75) / .25;
            let m = -1, d0 = 1e9; for (let i = 0; i < MH.n; i++) { if (!MH.isSkin[i] || B[i * 3 + 2] < e[2] - er * 2) continue; const d = (B[i * 3] - x) * (B[i * 3] - x) + (B[i * 3 + 1] - y) * (B[i * 3 + 1] - y); if (d < d0) { d0 = d; m = i; } }
            out.push(mhTo(F, x + P[m * 3] - B[m * 3], y + P[m * 3 + 1] - B[m * 3 + 1], P[m * 3 + 2]).slice()); }
          const T = out[0][0] < 0 ? f.L : f.R; for (let j = 0; j < 4; j++) T[j] = out[j][1]; a += Math.abs(out[0][0]) / 2; b += Math.abs(out[3][0]) / 2; const g = mhTo(F, 0, e[1], 0)[1], g2 = mhTo(F, 0, e[1] + er, 0)[1]; h += Math.abs(g2 - g) / 2; f.top += g / 2; }
        f.x0 = a; f.x1 = b; f.th = h * (.3 + .3 * tk) * (kid ? .8 : 1); }
      FACE.set(dn.uid, f); if (FACE.size > 500) FACE.delete(FACE.keys().next().value); return f.th > 0;
    } catch (err) { BLIGHT16.err = 'face ' + String(err && err.message || err).slice(0, 200); return false; }
  };
  HH.on('drawHumanMesh:before', function (dn) { const pr = huProg(), u = pr.u; if (!u.uHr16) return; gl.useProgram(pr.p); const f = FACE.get(dn.uid);
    if (!f) { gl.uniform4fv(u.uHr16, none); gl.uniform4fv(u.uBr16, none); return; }
    gl.uniform4f(u.uHr16, f.hair[0], f.hair[1], f.hair[2], f.k); gl.uniform4f(u.uSn16, f.skin[0], f.skin[1], f.skin[2], f.beard); gl.uniform4f(u.uBr16, f.x0, f.x1, f.th, f.top || 9); gl.uniform4fv(u.uBrL16, f.L); gl.uniform4fv(u.uBrR16, f.R); }, { id: 'drawHumanMesh@bodylight16', owner: 'claude1', stage: 'drawHumanMesh#22', direct: null });
  /* the shade and cloth bytes of a mesh; a mesh without them is fully open */
  let open = null, openN = 0;
  BLIGHT16.bind = function (pr, buf, n) {
    const a = pr.a.aX16; if (a === undefined) return;
    if (!buf) { if (openN < n) { if (open) gl.deleteBuffer(open); openN = Math.ceil(n / 4096) * 4096; const b = new Uint8Array(openN * 4); for (let i = 0; i < b.length; i += 4) b[i] = b[i + 3] = 255; open = BLIGHT16.buffer(b); } buf = open; }
    gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.vertexAttribPointer(a, 4, gl.UNSIGNED_BYTE, true, 4, 0);
  };
  /* how open each vertex is: a grid of 11 mm boxes holds the whole figure at rest; from each vertex short rays go out round
     its normal, and near hits count most. Once a load, about 5 million grid reads. sets: [{ n, p(i, out), q(i, out) }] */
  BLIGHT16.shade = function (sets, name) {
    const t0 = performance.now(), V = .011, lo = [9, 9, 9], hi = [-9, -9, -9], p = [0, 0, 0], q = [0, 0, 0];
    for (const s of sets) for (let i = 0; i < s.n; i++) { s.p(i, p); for (let k = 0; k < 3; k++) { if (p[k] < lo[k]) lo[k] = p[k]; if (p[k] > hi[k]) hi[k] = p[k]; } }
    const N = [0, 1, 2].map(k => Math.ceil((hi[k] - lo[k]) / V) + 26), o = lo.map(v => v - 12 * V), grid = new Uint8Array(N[0] * N[1] * N[2]), at = (x, y, z) => ((x - o[0]) / V | 0) + N[0] * (((y - o[1]) / V | 0) + N[1] * ((z - o[2]) / V | 0));
    for (const s of sets) if (!s.ghost) for (let i = 0; i < s.n; i++) { s.p(i, p); grid[at(p[0], p[1], p[2])] = 1; }
    for (const s of sets) if (s.tri && !s.ghost) { const a = [0, 0, 0], b = [0, 0, 0], c = [0, 0, 0], T = s.tri(); for (let i = 0; i < T.length; i += 3) { s.p(T[i], a); s.p(T[i + 1], b); s.p(T[i + 2], c);
      const l = Math.max(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), Math.hypot(a[0] - c[0], a[1] - c[1], a[2] - c[2])), m = Math.min(8, Math.ceil(l / V)); for (let u = 0; u <= m; u++) for (let w = 0; w <= m - u; w++) { const r = u / m, t = w / m; grid[at(a[0] + (b[0] - a[0]) * r + (c[0] - a[0]) * t, a[1] + (b[1] - a[1]) * r + (c[1] - a[1]) * t, a[2] + (b[2] - a[2]) * r + (c[2] - a[2]) * t)] = 1; } } }
    const D = []; for (let i = 0; i < 24; i++) { const y = 1 - (i + .5) / 24 * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996; D.push([Math.cos(a) * r, y, Math.sin(a) * r]); }
    const res = sets.map(s => { const out = new Uint8Array(s.n * 4); for (let i = 0; i < s.n; i++) { s.p(i, p); s.q(i, q); const l = Math.hypot(q[0], q[1], q[2]) || 1; let hit = 0, all = 0;
      for (let k = 0; k < 24; k++) { const d = D[k], c = (d[0] * q[0] + d[1] * q[1] + d[2] * q[2]) / l; if (c < .12) continue; all += c; for (let t = 2.3; t < 11; t += 1.15) { const x = p[0] + q[0] / l * V * 1.2 + d[0] * t * V, y = p[1] + q[1] / l * V * 1.2 + d[1] * t * V, z = p[2] + q[2] / l * V * 1.2 + d[2] * t * V; if (grid[at(x, y, z)]) { hit += c * (1 - (t - 2.3) / 9.5); break; } } }
      out[i * 4] = Math.round(255 * Math.max(.18, 1 - .92 * hit / (all || 1))); out[i * 4 + 3] = 255; } return out; });
    BLIGHT16.bakes[name || 'mesh'] = Math.round(performance.now() - t0); return res;
  };
  BLIGHT16.buffer = function (bytes) { const was = gl.getParameter(gl.ARRAY_BUFFER_BINDING), b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, bytes, gl.STATIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, was); return b; };
}
if (typeof window !== 'undefined') window.BLIGHT16 = BLIGHT16;
/* ===================== [BODY LIGHT 16] END ===================== */
