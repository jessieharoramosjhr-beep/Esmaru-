/* ===================== [LIVING SEA 16] BEGIN · owner claudeA · HH.sea16 =====================
   Jessie, 23 Dec 2026: "I'm thinking leveling up ... the sky, and the grass and sand, as well as water, I'm going for realism",
   "remember realism, and smart illusions", "Remember it's black sand".

   What it does: the sea's own picture, from your feet to the horizon. It takes over the drawing of flat water in the ground
   shader (038 puts the words below into it) and gives the sky the colour the sea has where it ends.
     - wavelets of every size, baked once (055zzzzz "wave"), run with the island's real wind (055zzd) and grow with it. Low
       sheltered shelves and fresh pools lie quieter.
     - the mirror picture the engine already takes (031) is read the way wind-roughened water reflects: drawn out downward, and
       tipped up toward the sky far off. It used to be a clean mirror to the horizon, which left the far sea as white as the sky.
     - the sun and the moon lie on it as thousands of glints that draw together into a path.
     - you see the black bed through it close by; farther off the depth decides how dark and how teal it is.
     - white caps when the wind is up, and foam with real holes in it.
     - the sea runs on into the sky's lower edge in one colour. The last few pixels used to be a bright blue strip.

   Research
     [S, excerpt] "The sea in the distance is about the same color as the sky at a height of 20 to 30 degrees, and darker than the
       sky immediately above the horizon", because we see the sides of distant wavelets, and only part of the light is reflected
       (after Minnaert; quoted in US patent 6,512,846).
     [S, excerpt] Cox and Munk 1954: the mean square slope of the sea grows in a straight line with the wind and reaches
       (tan 16 degrees) squared at 14 m/s. That is what uG9S.x carries.
     [G] How the lean of the wavelets we can still see is worked out (ms below: 1.25 times the spread at the horizon, fading to
       nothing underfoot). It gives a sky height of about 20 degrees at the trade wind's usual strength, which agrees with the
       first source. Everything about colour here is judged by eye.

   The cheap illusion: four lookups of one small picture instead of a stack of sine waves, no geometry, nothing per frame but a
   few numbers. Phones on Performance have no mirror picture; the sky's own two colours stand in for it. */
const SEA16 = { on: true, far: new Float32Array(3), st: { sigma: 0, clear: 1 } };
/* how steep the water stands in this wind: the root of the mean square slope (all directions). Trades (.55) are about 7 m/s */
function sea16Sigma() { const w = typeof windNow === 'function' ? Math.max(.05, windNow()) : .4; return Math.sqrt(.003 + .0057 * Math.min(16, w * 15.5)); }
function sea16Wind() { try { const a = WEB16.W.dirFrom; if (Number.isFinite(a)) return [-Math.sin(a), Math.cos(a)]; } catch (_) {} return [-.7071, .7071]; }
const SEA16_GLSL = () => `
uniform vec3 uG9Top,uG9Hor,uG9Far;uniform vec4 uG9S;
/* uG9S: x how steep the wavelets stand, y half a picture height per unit of slope, z the fog distance on a clear day, w the tide */
vec3 g9sky(float y){return mix(uG9Hor,uG9Top,smoothstep(-.02,.55,y));}
#define G9NL ${typeof L116 !== 'undefined' && L116.NL > 4 ? 6 : 2}
const float G9SY=${(SEA + .88).toFixed(2)};
/* land far off, seen from above with the sea behind it: on a clear day it fades into the colour the sea has out there, as the water beside it does. It faded into the pale colour of the sky's edge, and from every height the
   next headland stood in the blue as a white sheet (31 Dec 2026). d: how far, as post() was told */
vec3 far16(vec3 c,float d){float f=clamp((d-uFogNear)/max(uFogFar-uFogNear,.1),0.,1.);f=f*f*(3.-2.*f);if(f<.004||uG9S.z<1.||uG9On<.5)return c;float k=clamp((uFogFar/uG9S.z-.6)/.32,0.,1.)*(1.-smoothstep(-.055,-.015,(vP.y-uCamF.y)/max(d,.1)));return k<.01?c:c+(l116eye(uG9Far)-l116fog(uFogCol))*f*k;}
/* foam: the thick threads of the web last longest. far: once the web is finer than a pixel its share of the water stands in for it */
float g9lace(float t,float cover,float far){return mix(smoothstep(1.02-cover,1.24-cover*.9,t),cover*cover*.5,far);}
void g9water(vec3 lt){
 G9Q vec3 p=vP;float salt=1.-step(.5,abs(p.y-G9SY));p.y+=uG9S.w*salt;vec3 V=uCamF-p;float D=length(V);V/=max(D,.01);
 vec4 so16=SHO16(p.xz);float hb16=HN16(p.xz).b*${SY.toFixed(1)};hb16=so16.r>.02?so16.r*5.1+${(SEA - 2.6).toFixed(1)}:min(hb16,${(SEA - 2.5).toFixed(1)});float dw=max(0.,p.y-hb16);if(salt<.5)dw=min(dw,2.);
 /* the built shelf and the shelter of the hills end at the island's square border and the open sea begins: from a height that was a straight line, teal and smooth on this side, blue and rough on that (1 Jan 2027). Both run out before they get there */
 float out16=0.;if(salt>.5){vec2 bd16=min(p.xz,vec2(${SX}.,${SZ}.)-p.xz);out16=1.-smoothstep(0.,34.,min(bd16.x,bd16.y)-8.+(g9n(p.xz*.06)-.5)*15.);dw=max(dw,16.*smoothstep(2.,5.,dw)*out16);}
 float op16=smoothstep(1.2,5.,dw)*salt,lee=max(0.,texture2D(uG9C,p.xz/float(SXF)).b*1.992-.996)*salt*(1.-out16);
 float s1=uG9S.x*.707*mix(.62,1.,op16)*(1.-.4*lee)*mix(.3,1.,salt);
 vec2 wd=uG9Wd,wp=vec2(-wd.y,wd.x);G9Q vec2 q=vec2(dot(p.xz,wd),dot(p.xz,wp));G9Q float T=uG9T;
 G9Q vec2 q2=vec2(q.x*.891+q.y*.454,q.y*.891-q.x*.454),q3=vec2(q.x*.94-q.y*.342,q.y*.94+q.x*.342);
 vec4 a=sfV(vec2(q.x-T*.82,q.y)/8.3),b=sfV(vec2(q2.x-T*.44,q2.y+T*.05)/3.1+.37),l=sfV(vec2(q3.x-T*2.2,q3.y)/37.);
 vec2 ga=a.rg*2.-1.,gb=b.rg*2.-1.,gl=l.rg*2.-1.;gb=vec2(gb.x*.891-gb.y*.454,gb.x*.454+gb.y*.891);gl=vec2(gl.x*.94+gl.y*.342,gl.y*.94-gl.x*.342);
 vec2 g=(ga*2.5+gb*2.1+gl*1.5*op16)*s1;vec2 sl=wd*g.x+wp*g.y;
 ${SHORE16_SEA()}
 /* what is too small or too far to draw still scatters the light: s2 is how much */
 float un=1.-exp(-D*.045),su=s1*sqrt(mix(.07,1.,un));
 vec2 vh=V.xz/max(length(V.xz),1e-3);float ms=su*su/(max(V.y,0.)+.8*su+1e-4);
 vec3 n=normalize(vec3(-sl.x+vh.x*ms,1.,-sl.y+vh.y*ms));float ce=max(dot(V,n),.05);vec3 R=2.*ce*n-V;R.y=abs(R.y)+.004;R=normalize(R);
 float F=.02+.98*pow(1.-ce,5.);vec3 rc=g9sky(R.y);
 /* a low sun warms the sky it stands in, and so the water under it */
 {float mu=max(dot(R,uL116SD),0.),hz=1.-smoothstep(0.,.5,R.y),tw16=smoothstep(-.09,.015,uL116SD.y)*(1.-smoothstep(.04,.32,uL116SD.y));rc=mix(rc,vec3(1.,.53,.26),.22*tw16*hz*hz*mu*mu*uL116On);}
 rc=l116eye(rc);
 if(uL116RfOn>.5&&salt>.5){vec2 ru=gl_FragCoord.xy*uL116RfPx;ru.y=1.-ru.y;float up=(R.y-max(V.y,0.))*uG9S.y,sp=su*1.3*uG9S.y;ru.x+=dot(R.xz,vec2(vh.y,-vh.x))*uG9S.y*uL116RfPx.x/uL116RfPx.y;ru.y+=up*mix(.45,1.,un);
  float k0=1.-smoothstep(.8,.985,ru.y);if(k0>.01){/* what stands nearer than this water cannot lie mirrored in it: the far sea was full of specks of the tree on the beach in front of it (1 Jan 2027). The mirror picture's fourth number is how far off a thing is, 1 for the sky */
   vec4 m0=texture2D(uL116RfT,clamp(ru,.003,.997)),m1=texture2D(uL116RfT,clamp(ru+vec2(.002,sp),.003,.997)),m2=texture2D(uL116RfT,clamp(ru-vec2(.002,min(sp,max(up,0.)*.9)),.003,.997));vec3 wa=vec3(m0.a,m1.a,m2.a),fa=step(vec3(min(D,250.)*.9/255.),wa);fa*=mix(vec3(1.),step(vec3(.97),wa),.85*smoothstep(28.,65.,D));/* at the edge of a leaf the picture has half a tree in it; and far off a rough sea mirrors hardly more than sky */
   rc=mix(rc,mix(rc,m0.rgb,fa.x)*.44+mix(rc,m1.rgb,fa.y)*.32+mix(rc,m2.rgb,fa.z)*.24,k0);}}
 vec3 deep=mix(vec3(.02,.105,.122),vec3(.012,.072,.135),smoothstep(6.,14.,dw))*(.45+.55*uG9Day);
 vec3 bc=salt>.5?mix(vec3(.105,.102,.096)*exp(-vec3(.42,.075,.06)*dw*1.35),deep,1.-exp(-dw*.2)):vec3(.045,.068,.052)*(.4+.6*uG9Day);bc=post(bc*lt,0.);
 /* you see the bed through a metre or two of water and nothing at all through eight: the floor of the open sea used to show through as a patch of sky */
 float op=salt>.5?max(smoothstep(15.,38.,D),1.-exp(-dw*dw*.06)):.42,al=1.-(1.-F)*(1.-op);vec3 c=(rc*F+bc*(1.-F)*op)/max(al,.02);
 /* foam: the surf's own (the mesh says where), and white caps on open water when the wind is up */
 /* where the surf works at the shore. The mesh only knows which corners touch land, so noise breaks its edge up; it swells and thins in time
    with the wash on the sand (038), and a sheltered cove has little */
 float fm=clamp((vL.z-1.)*.5,0.,1.);if(fm>.01){fm=smoothstep(.2,1.,fm+(g9n(p.xz*.37+uG9T*.05)*.6+g9n(p.xz*1.3-uG9T*.07)*.4-.55)*1.3)*(1.-.6*lee)*srg16;}
 float farf=smoothstep(35.,120.,D),cap=smoothstep(.62,.95,a.b*.45+l.b*.62)*op16*smoothstep(.17,.3,uG9S.x)*(1.-smoothstep(90.,200.,D));
 float fo=max(g9lace(a.a*.6+b.a*.4,fm*.62,farf)*step(.02,fm),g9lace(a.a,cap*.55,farf)*step(.03,cap)*.8);
 fo=max(fo,sf16);if(fo>.01){c=mix(c,post(mix(vec3(.20,.145,.10),vec3(.7,.725,.71),uG9Day)/* by the moon it is a pale grey, it does not glow blue */*mix(1.,sfl16,step(.001,sfl16))*lt,0.),fo);al=mix(al,1.,fo);}
 /* the sun or the moon on the water: how many wavelets lean the right way to throw it at you */
 {vec3 H=normalize(V+L116Ld);vec2 dh=-H.xz/max(H.y,.05)-sl;float v2=2.*(su*su*.55+.0011);float gl16=exp(-dot(dh,dh)/v2)/v2*(.02+.98*pow(1.-max(dot(V,H),0.),5.))/(4.*max(V.y+su*.5,.05)*H.y*H.y*H.y*H.y);
  /* it flashes, it does not shine evenly: far off each flash is smaller than a pixel, so they are read from the web at a size that suits the distance */
  if(gl16*L116S>.004){float z16=log2(max(D,3.)*.26),z0=floor(z16);G9Q vec2 qs=q*exp2(-z0)+vec2(T*.03,0.);float sk16=mix(sfV(qs).b,sfV(qs*.5+.3).b,z16-z0);gl16*=mix(1.,smoothstep(.44,.82,sk16)*4.6,.88);}
  vec3 sp=uL116C*min(gl16*1.05,2.6)*L116S*(1.-fo)*uL116On*step(0.,L116Ld.y);c+=sp;al=max(al,min(1.,dot(sp,vec3(.5))));}
 /* against the sun the thin tops of the waves let its light through, green: the slope that leans toward you, more when it is low (Jessie, 25 Dec) */
 if(uL116On>.5&&L116Ld.y>0.){float ag=max(dot(-vh,normalize(L116Ld.xz+1e-4)),0.),lean=max(-dot(sl,vh),0.);vec3 th=vec3(.03,.30,.235)*uL116C*L116S*ag*ag*ag*smoothstep(.02,.30,lean)*(1.-.75*L116Ld.y)*(1.-V.y)*(.25+.75*op16)*(1.-F)*.9;c+=th;al=max(al,min(1.,dot(th,vec3(1.2))));}
  /* (the net of light over a shallow bed lies on the bed itself, in ground() of 038. A second one was drawn here on the water's surface: blue lightning beside the first; out, 31 Dec) */
 /* fires and lamps on the water: the same leaning wavelets, so a flame draws a broken path toward you */
 if(uL116On>.5)for(int i=0;i<G9NL;i++){vec4 p5=uL116PL[i];if(p5.w>0.){G9Q vec3 d5=p5.xyz-p;float r5=max(length(d5),.2);vec3 H=normalize(V+d5/r5);vec2 dh=-H.xz/max(H.y,.05)-sl;float v5=2.*(su*su*.55+.0016),g5=exp(-dot(dh,dh)/v5)/v5*(.02+.98*pow(1.-max(dot(V,H),0.),5.))/(4.*max(V.y+su*.5,.05)*H.y*H.y*H.y*H.y);
  vec3 s5=uL116PC[i].rgb*min(g5*1.5/(r5+.4),1.5)*(1.-fo);c+=s5;al=max(al,min(1.,dot(s5,vec3(.6))));}}
 float clr=clamp((uFogFar/max(uG9S.z,1.)-.6)/.32,0.,1.);c=mix(c,l116eye(uG9Far),smoothstep(75.,285.,D)*.92);c=mix(c,uFogCol,smoothstep(uFogNear,uFogFar,D)*(1.-clr));
#ifdef F9MIST
 c=f9Mist(c);
#endif
 /* in the last hand's breadth the water is a film on the sand, and the sand draws that itself (055zzzzz2b): no hard edge */
 al*=ed16;gl_FragColor=vec4(c,al);}
`;
/* the same sums for the sky's lower edge: what the shader above comes to when the distance runs out */
function sea16Aces(v) { v = Math.max(0, v * 1.05); const c = (v * (2.51 * v + .03)) / (v * (2.43 * v + .59) + .14); return (c + (c * c * (3 - 2 * c) - c) * .2) * .95; }
function sea16Far(sk) {
  const s1 = sea16Sigma() * .707, ms = 1.25 * s1, ce = ms / Math.hypot(1, ms), F = .02 + .98 * Math.pow(1 - ce, 5), y = Math.sin(2 * Math.atan(ms));
  let k = Math.max(0, Math.min(1, (y + .02) / .57)); k = k * k * (3 - 2 * k); const st = typeof L116 !== 'undefined' && L116.active ? L116.st : null, day = Math.max(.06, sk.day ?? 1);
  const deep = [.012, .072, .135], o = SEA16.far;
  for (let i = 0; i < 3; i++) { const up = st ? st.F[i] + st.C[i] * Math.max(0, st.D[1]) : 1, lt = sk.sc[i] * sk.lvl * up; o[i] = (sk.hor[i] + (sk.top[i] - sk.hor[i]) * k) * F + sea16Aces(deep[i] * (.45 + .55 * day) * lt) * (1 - F); }
  /* sea air: the last miles are a little nearer the sky's own colour, so the line is there but not cut with a knife */
  for (let i = 0; i < 3; i++) o[i] += (sk.hor[i] - o[i]) * .24; return o; }
/* called by 001 render() just before the flat water is drawn. Returns true when this drawing is on. */
function sea16Water(sk, clearFar) {
  const pr = progT, u = pr.u; if (!SEA16.on || !u.uG9S) return false; const w = sea16Wind();
  SEA16.st.sigma = sea16Sigma();
  gl.uniform3fv(u.uG9Top, sk.top); gl.uniform3fv(u.uG9Hor, sk.hor); gl.uniform3fv(u.uG9Far, sea16Far(sk)); gl.uniform2f(u.uG9Wd, w[0], w[1]);
  gl.uniform4f(u.uG9S, SEA16.st.sigma, .5 * Math.abs(mProj[5]), clearFar, typeof tideOff1125 === 'function' ? tideOff1125() : 0);
  if (SURF16.ok) { gl.activeTexture(gl.TEXTURE0 + SURF16.unit.wave); gl.bindTexture(gl.TEXTURE_2D, SURF16.tex.wave); gl.activeTexture(gl.TEXTURE0); }
  return true; }
/* the sky below the horizon line (031 L116_SKYFS): w is how clear the day is, 0 in thick fog. k: today's fog distance over a clear day's */
function sea16Sky(sk, k) { const l = progS.u.uSea; if (!l) return; if (!SEA16.on) { gl.uniform4f(l, 0, 0, 0, -1); return; } const f = sea16Far(sk); SEA16.st.clear = Math.max(0, Math.min(1, (k - .6) / .32)); gl.uniform4f(l, f[0], f[1], f[2], SEA16.st.clear); }
window.SEA16 = SEA16;
/* ===================== [LIVING SEA 16] END ===================== */
