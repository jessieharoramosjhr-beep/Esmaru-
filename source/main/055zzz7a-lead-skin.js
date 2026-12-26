/* =====================================================================================================================
   055zzz7a LEADSKIN16: one treatment of skin, eyes and fine hairs for the two leads (Reference Art brief: both "share one
   treatment for skin, eyes, hair and cloth"; Jessie, 24 Dec 2026: "I want photorealism, not just realism").
   What: the lighting both leads' own models use, in place of a flat colour times a flat light.
     - skin: light is added up the way it adds up in the world (linear), then handed to the game's own colour step. Red light
       travels farthest under the skin, so the edge of a shadow warms, most where the face bends sharply (nose, lips, ears);
       light comes through the ears and the wings of the nose; hollows shade warm, not grey; the shine has a broad and a
       tight part, the sky is mirrored faintly at the rim, and both come from a painted roughness map.
     - eyes: real eyeballs. The iris sits behind a clear cornea and shifts under it, with fibres, a dark rim and a pupil that
       opens in the dark; the lids shade it, the wet front mirrors sun and sky, and it looks where the person looks.
       26 Dec, after a fresh reader called it "an unlit, doll-like stare" (docs/research/EYES-AND-MOUTHS.md): each eye knows where its lids lie (`lids`), so the upper lid and its lashes shade the top of the white and
       throw their shadow lower the higher the sun is; the cornea shows one small image of sun, moon or flame and, under the lid, the sky; the iris is brightest on the side away from the light; the white is grey and
       pink toward its corners; a line of tears stands on the lower lid. All of it is made of the light that is there: no light, no gleam.
     - the inside of a mouth: how much light a tooth, the tongue or a cheek gets follows from how far the mouth is open and how deep the point lies (vertex shader, `uLipM`), for every model as it is packed.
     - a smile lifts the lower lids too (`eyeAt`, uSq).
     - a body with a picture of its own relief (uBody16, 26 Dec: "Fix his body model (s) to fit that photo realism"): muscle, bone and veins that stand out more or less with how fat or gaunt it is, furrows
       that see less of the sky, and one small grain laid over it again and again that comes in near the eye. Without it (everybody else) a body borrows the face's pores, as before.
     - water and sweat (uWat16): a second, clear layer over the skin with drops, rills and a broken film, in place of a smoother skin (`water`, below). The hands take it too (055va).
     - fine hairs: every eyelash, and the brow hairs that stand off the skin, each drawn as itself. A hair thinner than a
       pixel is drawn a pixel wide and that much fainter, so it stays smooth instead of flickering. Close up only.
   How: api.glsl goes into any program whose fragment has `vec3 post(vec3`; the sun, sky, shadow, torches and fire come from
   the world's light (031), which patches such a program by itself. In the lab and indoors it uses the lamp it is given.
   Research (docs/LEADS-LOOK.md): [S] Jimenez et al. 2015 (separable subsurface scattering), Penner 2011 (pre-integrated
   skin), Jimenez et al. 2016 (coloured occlusion), d'Eon & Luebke 2007 (two lobes), Schlick 1994 (Fresnel). [G] every number.
   Frame rules: no allocation per frame; the fine hairs stop at 2.6 m and are skipped on the low setting past 1.2 m.
   ===================================================================================================================== */
const LEADSKIN16 = (() => {
  const api = { err: null, draws: 0, eyeDraws: 0, fineDraws: 0 }, der = !!gl.getExtension('OES_standard_derivatives'); api.der = der;
  api.ext = der ? '#extension GL_OES_standard_derivatives : enable\n' : '';
  /* ---------- the light, and what it does to skin and cloth ---------- */
  const LAMPS = typeof L116 !== 'undefined' && L116.NL || 8;
  api.glsl = `
uniform vec3 uSkyCol,uLight,uSky;uniform float uAmbient,uLevel,uKeyStrength,uBounce;
vec3 lsG,lsF,lsC,lsD,lsP;float lsS,lsT,lsBr;float lsBy;   // from below, from the sky, the sun: colour and direction, lamps all round; the sun's shadow, and past an ear
vec3 lsQ,lsE,lsL;float lsU;float lsOil;float lsWt=0.,lsNew=0.;   // lsWt: how much of the skin's own shine lies under water; lsNew: 1 for a person whose caller asks for it (uWat16.w): light in hollows has come off her own skin   // the fires and lamps near her, taken together: which way, how strong and what colour, the same as plain light, and how much of it comes from that side
// The game's fire colour (1,.38,.11), and its low sun, are made for a picture that greys them again. An eye at a fire, or at dusk, has got
// used to that light: there skin goes golden, not red. Same brightness, less colour.
vec3 lsTone(vec3 c,float e){float m=max(c.r,max(c.g,c.b));if(m<1e-4)return vec3(0.);vec3 t=pow(c/m,vec3(e));return t*(dot(c,vec3(.3,.59,.11))/dot(t,vec3(.3,.59,.11)));}
vec3 lsLin(vec3 c){return c*(c*(c*.305306+.682171)+.012523);}
// Moonlight, and the blue lamps that stand for it in a scene: brown skin sends back mostly red, and an eye in the dark hardly sees
// red [S: the Purkinje shift], so by the moon it looks darker than by a fire of the same strength, never grey or pale (Jessie: "none
// of these people look white"). A blue lamp therefore counts half, and keeps its blue (in lsLight). [G] how much: matched to the people beside them.
// Back to the space the game's colour step (post) works in, and then its reverse: that step greys warm colours and squeezes the
// bright ones, so skin of (171,112,82) reached the screen as (156,118,89). Fitted over eleven skin, lip and brow colours at seven
// brightnesses (tools/leads/colour_fit.py): each now lands within a few points of itself. Night, fog and grim looks still act on it.
// By night that step takes a third of the colour out of dark things and turns what is left blue: brown skin came out grey-pink, as if she were pale. So brown skin (lsBr: far more red
// than blue; the Pale have none of it) goes in with more of its own colour by night (only where it is dark: that step leaves what is bright alone, and a lit cheek given the same came out neon orange, "My hair" after dark, 26 Dec), and the scenes' extra light on people counts a quarter less when the world is dark (lsLight). By a fire skin is warm already: hardly any there [G].
float lsSh(float v){return v>.30?.30+.27*(1.-exp((.30-v)/.27)):v;}
// The eye that opens in shade (uL116E.x, 055zzzzzy) multiplied what lsOut had already bent for the screen: red ran into its ceiling, green and blue went on up, and brown skin of (117,76,50) in deep shade
// came out as (169,135,108), yellow and flat (Mateo and Gil by the water, 26 Dec). A lens opens on the light itself: so the light is raised first (to the power that matches what the ground beside does), and the
// step in post() is taken out again. The numbers: tools/leads/colour_fit.py, eye().
vec3 lsOut(vec3 l){float ex=1.;
#ifdef L116Q
 if(uL116On>.5)ex=max(uL116E.x,.3);
#endif
 l=max(l*pow(ex,1.6),vec3(1e-6));float m=max(l.r,max(l.g,l.b));vec3 d=pow(mix(l*(lsSh(m)/m),vec3(lsSh(l.r),lsSh(l.g),lsSh(l.b)),.35),vec3(.4545));
 vec3 c=d*(.563+d*(1.2485+d*(-4.7147+d*5.5541)));float y=dot(c,vec3(.3,.59,.11));float nb=uLk.x*lsBr*(1.-.8*smoothstep(5.5,10.,l.r/l.b))*(1.-.9*smoothstep(.03,.33,y));return max(vec3(y)+(c-y)*(1.3312+1.*nb),vec3(0.))*vec3(.8845,1.,1.1154)*mix(vec3(1.),vec3(1.16,1.,.62),nb)/ex;}
// People close together round a small light (055zzzzzw: the supper on the ground; Jessie, 25 Dec: "it should have shadows, lighting, physics"). uLsO: bodies and hands as balls, uLsK of them; uLsM: how much
// sky the place lets in, which lamps are small ones (their reach is under this), and the middle of the ring. They stand in each other's light, close off the sky low down, and a small flame falls off fast.
// uLsK is 0 everywhere else, and nothing here is worked out.
uniform float uLsK;uniform vec4 uLsM,uLsO[12];
float lsHide(vec3 w,vec3 p){vec3 d=p-w;float r2=max(dot(d,d),1e-4),s=1.;for(int i=0;i<12;i++){if(float(i)>=uLsK)break;vec4 o=uLsO[i];vec3 e=o.xyz-w;float m=dot(e,e)/(o.w*o.w),t=dot(e,d)/r2;if(t>.02&&t<.98&&m>1.2)s*=mix(1.,smoothstep(o.w*.55,o.w*1.25,length(e-d*t)),smoothstep(1.2,2.,m));}return s;}
float lsRoof(vec3 w){float s=1.;for(int i=0;i<12;i++){if(float(i)>=uLsK)break;vec4 o=uLsO[i];vec3 e=o.xyz-w;float q=o.w*o.w/max(dot(e,e),1e-4);
#ifdef LSOWN
 s*=1.-.80*min(q,1.);
#else
 s*=1.-.62*min(q,1.)*(1.-smoothstep(.55,.95,q));
#endif
 }return s;}
#ifdef LSOWN
float lsOwn(vec4 p,inout vec3 d);   // the program has its own way of telling what a lamp reaches
#endif
void lsLight(float thin){lsOil=1.;lsBr=0.;lsT=1.;lsBy=-9.;lsQ=vec3(0.,1.,0.);lsE=lsL=vec3(0.);lsU=0.;
#ifdef L116Q
 if(uL116On>.5){vec3 b=uSky*uLevel*uKeyStrength;float a=uAmbient*(.72+.28*L116S)*mix(.75,1.,smoothstep(.40,.85,uLevel));
  float op=l116open(vL116W);/* under trees and cliffs less sky reaches a face too, as it does the ground beside it */lsG=max(uL116G*b*op,vec3(.64,.62,.58)*a);lsF=max(uL116F*b*op,vec3(.82,.90,1.06)*a);lsC=uL116C*b;lsC=lsTone(lsC,mix(.50,1.,smoothstep(.45,.85,lsC.b/max(lsC.r,1e-4))));lsD=uL116D;lsS=L116S;
  float lsNr=0.;if(uLsK>.5){vec2 m=vL116W.xz-uLsM.zw;lsNr=1.-smoothstep(6.,14.,dot(m,m));if(lsNr>0.){float k=mix(1.,uLsM.x*sqrt(lsRoof(vL116W))/max(op,.3),lsNr);lsF*=k;lsG*=k;
#ifdef LSOWN
  lsS*=mix(1.,.40,lsNr);   // a sun this low only grazes what lies flat
#else
  lsS*=mix(1.,.75,lsNr);
#endif
  }}
  vec3 q=vec3(0.);float s=0.;for(int i=0;i<${LAMPS};i++){vec4 p=uL116PL[i];if(p.w>0.){vec3 d=p.xyz-vL116W;float r2=dot(d,d),R2=p.w*p.w;if(r2<R2){float f=1.-r2/R2;f*=f/(1.+r2*.05);if(lsNr>0.){
#ifdef LSOWN
 f*=lsOwn(p,d);r2=dot(d,d);
#else
 f*=mix(1.,lsHide(vL116W,p.xyz)*(p.w<uLsM.y?2.2/(1.+r2*1.7):1.),lsNr);
#endif
 }vec3 c=uL116PC[i].rgb*f;c*=1.-.5*smoothstep(1.05,1.45,c.b/max(c.r,1e-4));lsE+=c;q+=d*(c.r*inversesqrt(r2+1e-4));s+=c.r;}}}
  if(s>1e-4){float l=length(q);lsQ=q/max(l,1e-4);lsU=l/s;}
  float co=smoothstep(1.,1.4,lsE.b/max(lsE.r,1e-4)),te=mix(.30,1.,co);lsP=lsTone(lsE*.20+L116B*uBounce,te);lsE=lsTone(lsE,te)*mix(.92,.80,co);lsL=lsE*lsE;l116Pz=lsE;
  if(thin>.02)lsT=l116sh(vL116W+uL116D*.06,uL116D);
 }else
#endif
 {float k=max(.6,uLevel);vec3 a=uSky*max(.16,uAmbient)*.55*k;lsG=a*vec3(.84,.77,.68);lsF=a*vec3(1.04,1.07,1.12);lsC=vec3(1.,.94,.84)*max(.1,uKeyStrength)*.95*k;lsD=normalize(uLight);lsS=1.;lsP=vec3(1.,.90,.76)*uBounce;}
}
// The same eye on what he wears and on his hair as on his skin (lsSkin, lsNew): a near flame loses some of its orange, the night some of its blue. After lsLight, for whoever asks [G]
void lsEye(){const vec3 lu=vec3(.3,.59,.11);float fk=dot(lsE,lu),nt=smoothstep(1.,1.2,lsC.b/max(lsC.r,1e-3));fk=.42*smoothstep(.30,.75,fk)+.20*smoothstep(.55,.85,fk);lsE=mix(lsE,dot(lsE,lu)*vec3(1.,1.03,.95),fk*(1.-smoothstep(.85,1.1,lsE.b/max(lsE.r,1e-3))));lsP=mix(lsP,dot(lsP,lu)*vec3(1.,1.03,.95),fk*(1.-smoothstep(.85,1.1,lsP.b/max(lsP.r,1e-3))));lsG=mix(lsG,dot(lsG,lu)*vec3(1.03,.99,.97),.6);lsF=mix(lsF,dot(lsF,lu)*vec3(1.,1.02,1.),max(.35,.8*nt));lsC=mix(lsC,dot(lsC,lu)*vec3(1.,1.02,1.),.8*nt);}
// Does the light fall inside the part of the sky this point sees? Her nose, brows, chin and head shade her so, from any side.
void lsCone(vec4 c){vec3 b=normalize(c.xyz);lsS*=smoothstep(c.w-.30,c.w+.18,dot(b,lsD));lsU*=smoothstep(c.w-.30,c.w+.18,dot(b,lsQ));lsBy=b.y;}
vec3 lsHem(float y){return mix(lsG,lsF,clamp(y*.5+.5,0.,1.));}
vec3 lsAO(float o,vec3 a){return max(vec3(o),((o*(2.0404*a-.3324)+(-4.7951*a+.6417))*o+(2.7552*a+.6903))*o);}
float lsGGX(float nh,float r){float a=r*r;a*=a;float d=nh*nh*(a-1.)+1.;return a/(d*d);}
float lsLobe(vec3 n,vec3 v,vec3 d,float nv,float r,float f0,float tight){float nl=max(dot(n,d),0.);vec3 h=normalize(d+v);float nh=max(dot(n,h),0.),F=f0+(1.-f0)*pow(1.-max(dot(v,h),0.),5.),k=r*r*.5;
 return mix(lsGGX(nh,r),lsGGX(nh,r*.6),tight)*(.25/((nl*(1.-k)+k)*(nv*(1.-k)+k)))*F*nl;}
vec3 lsSpec(vec3 su,vec3 n,vec3 v,float r,float oc,float f0,float tight){
 float nv=max(dot(n,v),.03);vec3 s=su*(lsLobe(n,v,lsD,nv,r,f0,tight)*lsS);if(lsU>0.)s+=lsL*(lsLobe(n,v,lsQ,nv,min(1.,r+.06),f0,tight)*lsU);   // a flame is wider than the sun
 vec3 R=reflect(-v,n),e=mix(lsG,lsF,smoothstep(-.35,.45,R.y));float so=clamp(pow(nv+oc,exp2(-16.*r-1.))-1.+oc,0.,1.);
 return s+e*e*((f0+max(0.,1.-r-f0)*.55*pow(1.-nv,5.))*so);}
/* al: colour (linear). n: with pores and creases, ng: without. ro roughness, oc how open, cv how sharply it bends, th how thin, hs hair's shade */
vec3 lsSkin(vec3 al,vec3 n,vec3 ng,vec3 v,float ro,float oc,float cv,float th,float hs){lsBr=smoothstep(2.,3.4,al.r/max(al.b,1e-3));
 // A lantern or a fire gives brown skin its warmth already, and the night's extra colour on top of it came out orange (24 Dec, the close-ups in 055zzzzzt). So the more of the light on her is a warm lamp, the less of it: judged for the whole face, not point by point [G].
 {const vec3 lu=vec3(.3,.59,.11);float w=dot(lsE,lu)*smoothstep(.95,1.2,lsE.r/max(lsE.b,1e-4)),o=.5*dot(lsF+lsG,lu)+.5*dot(lsC,lu)*lsS;lsBr*=1.-smoothstep(.12,.42,w/(w+o+1e-4))*(lsNew>.5?.25+.75*smoothstep(.30,.75,dot(lsE,lu)):1.);}
 if(lsNew>.5){lsG=mix(lsG,dot(lsG,vec3(.3,.59,.11))*vec3(1.03,.99,.97),.6);lsF=mix(lsF,dot(lsF,vec3(.3,.59,.11))*vec3(.95,1.,1.10),.35);lsC=mix(lsC,dot(lsC,vec3(.3,.59,.11))*vec3(1.10,.98,.84),.5*(1.-smoothstep(.40,.80,lsC.b/max(lsC.r,1e-3))));float fk=dot(lsE,vec3(.3,.59,.11));fk=.42*smoothstep(.30,.75,fk)+.20*smoothstep(.55,.85,fk);lsE=mix(lsE,dot(lsE,vec3(.3,.59,.11))*vec3(1.,1.03,.95),fk*(1.-smoothstep(.85,1.1,lsE.b/max(lsE.r,1e-3))));lsP=mix(lsP,dot(lsP,vec3(.3,.59,.11))*vec3(1.,1.03,.95),fk*(1.-smoothstep(.85,1.1,lsP.b/max(lsP.r,1e-3))));lsL=lsE*lsE;{float nt=smoothstep(1.,1.2,lsC.b/max(lsC.r,1e-3));lsF=mix(lsF,dot(lsF,vec3(.3,.59,.11))*vec3(1.,1.02,1.),.5*nt);lsC=mix(lsC,dot(lsC,vec3(.3,.59,.11))*vec3(1.,1.02,1.),.5*nt);}}   // what comes up from the ground is dimmer and yellower than the day; an eye, or a camera set for the day, sees half of that yellow and no more; and a third less of the sky's blue, which made shaded arms mauve. A low sun half as red, a near flame four to six tenths less, a far one as it is: he was painted orange [G]. By night half the blue of moon and sky goes as well: brown skin turned violet, and an eye sees hardly any colour then [G]
 else{const vec3 lu=vec3(.3,.59,.11);lsG=mix(lsG,dot(lsG,lu)*vec3(1.04,.99,.95),.68);float fk=dot(lsE,lu);fk=(.29*smoothstep(.30,.75,fk)+.14*smoothstep(.55,.85,fk))*(1.-smoothstep(.85,1.1,lsE.b/max(lsE.r,1e-3)));lsE=mix(lsE,dot(lsE,lu)*vec3(1.,1.03,.95),fk);lsL=lsE*lsE;}   // and on everybody some of it: a shaded cheek, a fold and the underside of a chin were mustard; and of a near flame seven tenths of what is taken for him: people by a fire were painted orange [G]
 vec3 am=lsHem(mix(mix(n.y,ng.y,.5),lsBy,lsBy>-2.?.6:0.))+lsP;am*=am*mix(.45,1.,hs);
 // under a chin, in an armpit, low on a hand most of the light has come off skin already, and some has come through it: redder, never ochre [S: Jimenez et al. 2016, coloured occlusion; how much: G]
 {vec3 t=al/max(dot(al,vec3(.3,.59,.11)),1e-3);t.b=mix(t.b,t.g,.5);am*=mix(vec3(1.),t,min(.55,(lsNew>.5?.22*clamp(.5-.6*ng.y,0.,1.):0.)+.42*(1.-oc)));}
 vec3 hm=lsHem(ng.y),su=(2.*hm+lsC)*lsC;
 // light that comes back up out of brown skin has crossed its pigment twice: less of it, and nearly none past a wrinkle. As much as in light skin drew every fold in orange thread (Lina, 25 Dec) [G]
 float mk=smoothstep(.15,.38,al.r),kr=mix(.38,.62,mk),kg=mix(.20,.36,mk),er=mix(.88,.78,mk),eg=mix(.96,.93,mk),fo=smoothstep(.30,.80,oc);   // fo: 0 deep in a fold. There the light that bleeds round an edge has no edge to come round, and what is left was a line of orange; it comes through an ear or a nostril (th) as before
 vec3 w=(vec3(.38,.18,.10)*cv+vec3(.05,.026,.014))*mix(vec3(.26,.34,.40),vec3(1.),mk)*mix(.35,1.,fo),nl=vec3(dot(normalize(mix(n,ng,kr)),lsD),dot(normalize(mix(n,ng,kg)),lsD),dot(n,lsD)),d=clamp((nl+w)/(1.+w),0.,1.);
 float s=lsS*hs;vec3 sh=vec3(pow(s,er),pow(s,eg),s),l=al*(am*lsAO(oc,mix(vec3(dot(al,vec3(.3,.59,.11))),al,.45+.35*fo))+su*d*sh);
 if(lsU>0.){vec3 f=vec3(dot(normalize(mix(n,ng,kr)),lsQ),dot(normalize(mix(n,ng,kg)),lsQ),dot(n,lsQ));float u=lsU*hs;l+=al*(2.*hm+lsE)*lsE*clamp((f+w+.05)/(1.05+w),0.,1.)*vec3(pow(u,er+.06),pow(u,eg),u);}
 if(th>.02){float b=clamp((.35-dot(ng,lsD))/1.35,0.,1.),f=clamp(dot(v,-lsD),0.,1.);l+=su*vec3(.62,.115,.035)*(th*b*(.22+.78*f*f)*lsT*hs);}
 float nv=1.-max(dot(ng,v),0.),dn=smoothstep(-.65,.05,ng.y);l+=al*(am*.5+su*(lsS*hs*.30*clamp(dot(ng,lsD)+.45,0.,1.)))*(nv*nv*nv*.55*oc*dn);   // the down on her skin catches light at the rim, but not under the jaw, where a pale strip ran round it like a strap (Mateo, 25 Dec)
 // Brown skin stays brown in strong light (Jessie: "none of these people look white"). An eye, or a camera, closes down for a sunlit face; so past the light a lit cheek has on Jessie's own sheet, more light adds much less. First for the whole face alike, so its shape keeps its shade, then for the brightest places.
 vec3 wh=am+su*lsS;if(lsU>0.)wh+=(2.*hm+lsE)*lsE*lsU;float E=dot(wh,vec3(.3,.59,.11));l*=E>1.15?(1.15+(E-1.15)*.22)/E:1.;float Y=dot(l,vec3(.3,.59,.11));l*=Y>.135?(.135+(Y-.135)*.42)/Y:1.;
 // An eye gets used to the colour of the night: under blue moonlight brown skin still looks brown beside everything else. Only where the light on it is bluer than the skin itself, never by a fire [G].
 float ny=lsBr*uLk.x;if(ny>0.){vec3 h=al*(dot(l,vec3(.3,.59,.11))/max(dot(al,vec3(.3,.59,.11)),1e-3));l=mix(l,h,ny*.75*smoothstep(0.,.6,1.-l.r*al.b/max(l.b*al.r,1e-6)));}
 float hr=smoothstep(.008,.045,dot(al,vec3(.34)));   // roots painted on the scalp, brows and stubble: hair, not wet-looking skin
 vec3 o=l+lsSpec(su*hs,n,v,min(1.,ro*mix(1.42,1.22,lsOil)),oc*mix(.4,1.,hs)*mix(.45,1.,dn),.028,.18*lsOil)*(mix(.18,1.,hr)*mix(.72,.92,lsOil)*(1.-lsWt));
 // painted roots are dark, and the game's last colour step turns what is dark to slate: they keep the brown of the hair that grows out of them (055zzz6za does the same for the strands)
 float br=(1.-hr)*smoothstep(1.05,1.6,al.r/max(al.b,1e-4));if(br>0.){const vec3 Y=vec3(.3,.59,.11);o=mix(o,al*(dot(o,Y)/max(dot(al,Y),1e-4)),br*.6)*mix(vec3(1.),vec3(1.20,.93,.70),br);lsBr=max(lsBr,.6*br);}
 return o;}
vec3 lsCloth(vec3 al,vec3 n,vec3 v,float ro,float oc,float wet){
 vec3 am=lsHem(n.y)+lsP;am*=am;vec3 su=(2.*lsHem(n.y)+lsC)*lsC;float d=clamp((dot(n,lsD)+.18)/1.18,0.,1.),nv=1.-max(dot(n,v),0.);
 vec3 l=al*(am*lsAO(oc,al)+su*(d*lsS)+(2.*lsHem(n.y)+lsE)*lsE*(clamp((dot(n,lsQ)+.18)/1.18,0.,1.)*lsU));l+=(al*.6+.02)*(am*.7+su*(d*lsS*.6))*(nv*nv*nv*.5*oc*(1.-wet));
 return l+lsSpec(su,n,v,ro,oc,mix(.03,.04,wet),.1)*mix(.35,1.,wet);}
${der ? `vec3 lsT_,lsB_;
void lsFrame(vec3 p,vec2 t){vec3 pX=dFdx(p),pY=dFdy(p);vec2 tX=dFdx(t),tY=dFdy(t);float k=tX.x*tY.y-tX.y*tY.x<0.?-1.:1.;lsT_=(pX*tY.y-pY*tX.y)*k;lsB_=(pY*tX.x-pX*tY.x)*k;lsT_*=inversesqrt(dot(lsT_,lsT_)+1e-20);lsB_*=inversesqrt(dot(lsB_,lsB_)+1e-20);}
vec3 lsBend(vec3 n,vec2 b){return normalize(n+lsT_*b.x-lsB_*b.y);}` : ''}
`;
  /* ---------- water and sweat on skin ----------
     Water is not a smoother skin: it is a second, clear surface that lies over it [S: Jensen, Legakis, Dorsey 1999]. So the skin keeps its pores and its own dull shine wherever it is bare, and over it lie
     a thin film in patches (it hides the shine of the skin under it, and the light it keeps in makes the colour a little deeper), drops that stand on it as flat lenses, and rills that run down.
     On the trunk and the arms water draws together into drops, on an oily forehead it spreads as a film [S: Mavon et al. 1997, read as a search result]. High and open places dry first, hollows last [G].
     Every drop is worked out from the place on the body as it was made (standing, arms down), so it stays where it is while he moves, has no seams and needs no picture.
     uWat16: x how wet (0: nothing here is worked out), y seconds, z sweat, w 0 as everyone was, 1 a phone (one size of drops, no rills), 2 a computer. */
  api.water = der ? `
uniform vec4 uWat16;vec3 lwG,lwN,lwF;float lwC,lwL,lwP,lwR;   // the drops here: their slope, the skin's bend under them, the film's; how much they cover, how much the film does; the size of a dot on the screen (m)
vec3 lwH(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
// one size of drops: a net of cells of c metres, at most one drop in each, set anywhere in it; it stands where the skin cuts through it, so there are large and small ones. need: how much water there is
void lwBead(vec3 r,float c,float need){vec3 q=r/c+.11*sin(r.yzx*(5.3/c)+2.*sin(r.zxy*(1.9/c))),i=floor(q),h=lwH(i);q-=i+.5+(h-.5)*vec3(.40);q.y*=.88;float z=h.z*h.z,R=(.07+.12*h.y*h.y+.32*z*z*z)*smoothstep(h.x*1.25,h.x*1.25+.14,need),e=1.-dot(q,q)/(R*R+1e-6);
 if(e>0.){float k=1.-smoothstep(.22,.8,lwP/(c*R));lwG-=q*(1.15/R)*k;lwC=max(lwC,smoothstep(0.,.22,e));lwR=max(lwR,k);}}
// rills: lanes round the trunk, the arm and the leg, each with a thread of water that wavers, and a heavy drop at its head that goes down by fits and starts. run: 1 where that part hangs down, -1 where it is held up
void lwRill(vec3 r,float need,float run){float ax=abs(r.x),sd=r.x<0.?-1.:1.,la=22.,w=.038,z=.005,x0=0.,hd=step(1.47,r.y);
 if(r.y<.86){la=12.;w=.040;z=-.028;x0=sd*mix(.152,.100,smoothstep(.12,.86,r.y));}else if(ax>.146&&r.y<1.36){la=8.;w=.036;z=-.05;x0=sd*(.19+(1.26-r.y)*.12);}else w=mix(.038,.024,hd);
 vec2 q=vec2(r.x-x0,r.z-z);float a=atan(q.x,-q.y)*.1591549*la+.5,l=mod(floor(a),la),mid=la>20.?1.-step(.5,min(l,abs(l-11.))):0.;vec3 h=lwH(vec3(l+.5,la*sd*.5+hd*7.,3.7));
 float on=smoothstep(h.x*1.5,h.x*1.5+.2,need+.5*mid);if(on<.01)return;float s=r.y*(run<0.?-1.:1.),L=.40+.22*h.y,t=uWat16.y+.8*sin(uWat16.y*.83+h.x*20.),p=fract((s+t*(.035+.09*h.z)*on)/L+h.z*7.),
  x=(fract(a)-.5-(h.y-.5)*.36-.17*sin(r.y*23.+h.z*40.)-.07*sin(r.y*61.+h.x*30.)-.025*sin(r.y*173.+h.y*30.))*w,u=(p*L-.0045)/.0052,v=x/.0026,e=1.-u*u-v*v;vec3 T=normalize(vec3(-q.y,0.,q.x));
 if(e>0.){float k=1.-smoothstep(.0006,.0022,lwP);lwG=(T*v+vec3(0.,run<0.?-1.:1.,0.)*u)*-1.25*k*on;lwC=max(lwC,smoothstep(0.,.2,e)*on);lwR=max(lwR,k);}
 else{float b=.00125*sqrt(max(0.,1.-p*1.25))*on*smoothstep(-.75,.35,sin(r.y*230.+h.x*9.+2.*sin(r.y*97.))),f=1.-x*x/(b*b+1e-9);if(f>0.&&u>0.){float k=1.-smoothstep(.0003,.0012,lwP);lwG=mix(lwG,T*(-1.1*x/max(b,1e-5)),.8)*k;lwC=max(lwC,smoothstep(0.,.3,f)*.9);lwR=max(lwR,k);}}}
/* r: the place on the body at rest, p: in the world, n, ng: the skin with and without its relief, oc: how open the place is, face: 1 on the head */
void lwSet(vec3 r,vec3 p,vec3 n,vec3 ng,float oc,float face){lwG=vec3(0.);lwC=lwR=0.;lwP=length(fwidth(p))*.6;lwN=lwF=n;
 float up=smoothstep(.15,1.65,r.y),f=.5+.27*sin(r.x*57.+1.9*sin(r.y*41.+r.z*23.))+.23*sin(r.z*61.+r.y*67.+1.4*sin(r.x*49.)),need=clamp(uWat16.x*1.42-.42*up+(1.-oc)*.30*step(.01,uWat16.x),0.,1.)*smoothstep(0.,.12,uWat16.x);
 // sweat stands on the forehead, the breastbone and between the shoulder blades first [S: more and busier glands there; docs/research/BODY-ANATOMY.md]
 float ax=abs(r.x),sw=uWat16.z>0.?uWat16.z*max(face*smoothstep(1.60,1.635,r.y)*smoothstep(.02,-.04,r.z)+face*.45*smoothstep(1.50,1.60,r.y),(1.-face)*(.22+.78*(1.-smoothstep(.06,.17,ax))*smoothstep(1.05,1.24,r.y)*step(r.y,1.52))):0.;
 float oily=face*smoothstep(1.595,1.63,r.y)*smoothstep(.0,-.05,r.z);
 lwL=max(smoothstep(.10,.55,need-.42*f*(1.-.7*oily)),.62*smoothstep(.12,.8,sw-.30*f));
 vec3 pX=dFdx(p),pY=dFdy(p),rX=dFdx(r),rY=dFdy(r),A=cross(pY,ng),B=cross(ng,pX);float d=dot(pX,A);d=(d<0.?-1.:1.)*max(abs(d),1e-12);
 if(lwP<.0038){float bd=need*(1.-.75*oily)*(.12+.88*smoothstep(-.3,1.,sin(r.x*83.+2.1*sin(r.y*59.+r.z*37.))+.8*sin(r.y*71.-r.z*47.+1.7*sin(r.x*31.))));if(bd>.02)lwBead(r+vec3(.31,.17,.23),.0086,bd);
  if(uWat16.w>1.5){if(bd>.02&&lwP<.0016)lwBead(vec3(r.x*.8-r.z*.6,r.y+.37,r.x*.6+r.z*.8),.0039,min(1.,bd*1.3));if(sw>.02&&lwP<.0014)lwBead(vec3(r.x*.6+r.z*.8,r.y+.11,r.z*.6-r.x*.8),.0026,sw*.9);

#ifndef LWHAND
   float run=((A*rX.y+B*rY.y)/d).y,st=smoothstep(.62,.93,abs(run));if(need>.05&&st>.01&&lwP<.0025)lwRill(r,need*st,run);
#endif
  }
  else if(sw>.02)lwBead(vec3(r.x*.6+r.z*.8,r.y+.11,r.z*.6-r.x*.8),.0036,sw*.9);}
 lwF=normalize(n+(n-ng)*1.2);lwN=lwC>0.?normalize(ng-(A*dot(lwG,rX)+B*dot(lwG,rY))/d):ng;}
/* what the light does with it: on top of the skin already lit. hs: the hair's shade */
vec3 lwLit(vec3 l,vec3 ng,vec3 v,float oc,float hs){vec3 su=(2.*lsHem(ng.y)+lsC)*lsC*hs,b=lwN-ng;float s=lsS*hs;
 // a drop is a lens: it gathers the light it takes in on the side away from the sun, and is darker toward it
 l*=1.+lwC*clamp(-dot(b,lsD)*.75*s-b.y*.22,-.42,.60);
 float rd=mix(.46,.13,lwR);vec3 w=lsSpec(su,lwF,v,mix(.40,.31,lwL),oc,.021,0.)*(lwL*(1.-.6*lwC)*.52)+lsSpec(su*mix(1.,.5,lwR),lwN,v,rd,oc,.021,0.)*lwC;return l+mix(w,vec3(dot(w,vec3(.3,.59,.11))),.6*uLk.x)*mix(1.,.5,uLk.x);}   // by night an eye sees that shine dimmer and with little of its blue: a wet man in the moon is dark, not grey [G]   // a drop sees the dark ground and his own skin in its lower half: half the sky
` : 'uniform vec4 uWat16;';
  api.lamp = function (u, L) {   /* the light uniforms every program here shares */
    gl.uniform3fv(u.uLight, (L.lab && L.lab.key) || skyState().sd || KEY); gl.uniform3fv(u.uSky, L.sc || ONE); gl.uniform1f(u.uAmbient, L.amb ?? .4); gl.uniform1f(u.uLevel, L.lvl ?? 1);
    gl.uniform1f(u.uKeyStrength, L.sunF ?? 1); gl.uniform1f(u.uBounce, L.bl || 0); setFogU(api._pr, L.fogNear ?? 40, L.fogFar ?? 200, L.fogCol || FOG); if (u.uSkyCol) gl.uniform3fv(u.uSkyCol, ONE);
    if (u.uLsK) { const q = api.near; gl.uniform1f(u.uLsK, q ? q.n : 0); if (q) { gl.uniform4fv(u.uLsM, q.m); gl.uniform4fv(u['uLsO[0]'] || u.uLsO, q.a); } }
  };
  api.near = null;   /* { n, a: Float32Array(48), m: Float32Array(4) }: who sits round a small light, for a scene that wants it (055zzzzzw) */
  const LIDS = new Float32Array([1.4, 0, -2.6, 0, -6, 0, 2.6, 0, 1.4, 0, -2.6, 0, -6, 0, 2.6, 0]);   /* everybody's, for a model whose own were not asked for (api.lids) */
  const WHITE = [.475, .425, .365], KEY = [.4, .8, -.45], ONE = [1, 1, 1], FOG = [.6, .7, .8];
  const use = pr => { api._pr = pr; gl.useProgram(pr.p); return pr; };
  /* ---------- skin and the cloth she wears on it (points in rest space, 26 bones, six expressions) ---------- */
  let sp = null, ep = null, fp = null;
  const MORPH = `attribute vec4 aA,aB,aC;uniform vec3 uM0,uM1;uniform float uSq;   // blink, jaw, smile; brow up, brow in, pucker (weight times scale, metres)
 vec3 morph(vec3 p){p.yz+=aA.xy*(aA.x>0.?max(uM0.x,uSq):uM0.x)+aA.zw*uM0.y;   // uSq: who smiles with the eyes. The lower lid, which a blink lifts a little, comes up with the cheek [S: the ring muscle round the eye, docs/research/EYES-AND-MOUTHS.md]
p+=aB.xyz*uM0.z;p.y+=aB.w*uM1.x;p.xy+=aC.xy*uM1.y;p.xz+=aC.zw*uM1.z;return p;}`;
  api.skin = function () {
    if (sp) return sp;
    return sp = mkProg(`precision highp float;
 attribute vec3 aP;attribute vec4 aN;attribute vec2 aUV;attribute vec4 aJ,aW,aK,aS;uniform mat4 uVP;uniform vec3 uCam,uO[26],uOx[10];uniform vec4 uEyeM,uLipM,uEyeC;uniform float uOpen,uLift,uFade;uniform vec4 uRot;${MORPH}
 attribute vec4 aSa,aSb,aSc;uniform vec4 uMend[2];   // four shapes of a shoulder, three bytes each, and how much of each there is on his left and his right (055zzz7q, mend). Nought for everybody else
 varying float vOl;varying vec3 vInjury;varying vec2 vUV,vR16;varying vec3 vN,vP;varying float vD;varying vec4 vK,vC;
 ${rig97BoneSrc()}
 vec3 org(float j){int i=int(j+.5);return i<26?uO[i]:i<36?uOx[i-26]:vec3(0.);}   // 26 to 35: joints that only a skin has, half way round a bend; from 36 on more of them, whose places are measured from the ground (055zzz7q)
 mat3 m3(mat4 m){return mat3(m[0].xyz,m[1].xyz,m[2].xyz);}
 void main(){bool own=uFade>0.&&dot(step(25.5,aJ)-step(29.5,aJ)+step(35.5,aJ),vec4(1.))>.5;   // a point of a shoulder with joints of its own: its twelve bytes are not the face's
 vec3 p0=aP;if(own){vec4 k=aP.x<0.?uMend[0]:uMend[1];p0+=aSa.xyz*k.x+vec3(aSa.w,aSb.xy)*k.y+vec3(aSb.zw,aSc.x)*k.z+aSc.yzw*k.w;}else p0=morph(aP);mat4 A=boneAt(aJ.x),B=boneAt(aJ.y),C=boneAt(aJ.z),D=boneAt(aJ.w);
 vec4 pA=A*vec4(p0-org(aJ.x),1.),pB=B*vec4(p0-org(aJ.y),1.),pC=C*vec4(p0-org(aJ.z),1.),pD=D*vec4(p0-org(aJ.w),1.),p=pA*aW.x+pB*aW.y+pC*aW.z+pD*aW.w,ps=p;
 // A forearm that turns over keeps its thickness. Mixing two bones cuts straight across the turn, so at half way and 120 degrees the arm was half as thick, like a wrung cloth
 // (Jessie, 24 Dec 2026, of the climb: "the arms looks disgusting"). Where the lower arm (4, 6) hands over to the turning bone (18, 20) each point goes back out to its own distance from the middle.
 vec4 tw=vec4(equal(aJ,vec4(18.)))+vec4(equal(aJ,vec4(20.))),lo=vec4(equal(aJ,vec4(4.)))+vec4(equal(aJ,vec4(6.)));float wt=dot(tw,aW),wl=dot(lo,aW);
 if(wt>.004&&wl>.004){float s=dot(vec4(equal(aJ,vec4(20.))),aW)>0.?1.:0.;mat4 T=boneAt(18.+s*2.);vec3 o=uO[int(18.5+s*2.)],y=normalize(T[1].xyz),q=(T*vec4(p0-o,1.)).xyz-T[3].xyz,
  k=(boneAt(4.+s*2.)*vec4(p0-uO[int(4.5+s*2.)],1.)).xyz-T[3].xyz;q-=y*dot(q,y);k-=y*dot(k,y);vec3 r=mix(k,q,wt/(wt+wl));float L=length(q);p.xyz+=r*(L/max(length(r),L*.25)-1.)*(wt+wl);}
 mat3 R=m3(A)*aW.x+m3(B)*aW.y+m3(C)*aW.z+m3(D)*aW.w;vN=normalize(R*aN.xyz);vC=vec4(R*aS.xyz,aS.w);
 // Where a point's four shares change quickly from one place to the next, as in the armpit, the skin tilts, and the turn of the joints says nothing of it: with the arm up a quarter of the shoulder was lit
 // from 20 degrees off and more, which looked like dirt. An arrow for each joint says how its share changes along the skin (tools/people/shoulder/face.py); with it two lines on the skin are carried along, and the skin faces across both.
 if(own){vec3 n=aN.xyz,a=normalize(abs(n.y)<.7?vec3(n.z,0.,-n.x):vec3(0.,-n.z,n.y)),b=cross(normalize(n),a),g1=aA.xyz,g2=vec3(aA.w,aB.xy),g3=vec3(aB.zw,aC.x),g4=aC.yzw;
  mat4 P=mat4(pA-ps,pB-ps,pC-ps,pD-ps);vec3 u=R*a+uFade*(P*vec4(dot(g1,a),dot(g2,a),dot(g3,a),dot(g4,a))).xyz,w=R*b+uFade*(P*vec4(dot(g1,b),dot(g2,b),dot(g3,b),dot(g4,b))).xyz,c=cross(u,w);if(dot(c,c)>1e-6)vN=normalize(c);}
 // Which part of the sky a point sees was worked out with his arms hanging, when the trunk shades the inner side of the arm and the arm the ribs. Carried up with the arm it stayed on it as a dark patch with a hard edge under the elbow.
 // The higher the arm, measured between the breast bone and the upper arm, the more of that shade is let go, and what faces the light is lit.
 if(uFade>0.&&aS.w>-.9){float k=smoothstep(.12,1.15,1.-dot(normalize(boneAt(1.)[1].xyz),normalize(boneAt(aP.x<0.?3.:5.)[1].xyz)))*smoothstep(.09,.15,abs(aP.x))*smoothstep(1.0,1.12,aP.y);vC=vec4(mix(vC.xyz,vN,k),mix(vC.w,-1.2,k));}
 if(abs(uRot.w)>.001){vec4 tk=(1.-step(1.5,aJ))+step(10.5,aJ)*(1.-step(12.5,aJ));p.xyz+=vN*uRot.w*.034*dot(tk,aW);}   // the dead swell, then fall in, and the cloth on them with them
 vInjury=vec3(1.-smoothstep(.24,1.,length((aP-uEyeM.xyz)/uEyeM.w)),1.-smoothstep(.25,1.,length((aP-uLipM.xyz)/uLipM.w)),aP.y);
 vK=vec4(aN.w,aK.xyz);vP=p.xyz;vUV=aUV;vR16=aP.xz;vD=length(p.xyz-uCam);gl_Position=uVP*p;
 /* a face is oilier than a neck. It goes over under the chin, and behind the jaw below the ear, not at the seam between the two skins, where it lay as a wet streak */
 float oy=uLipM.y-.085+.07*smoothstep(uLipM.z+.035,uLipM.z+.07,aP.z);vOl=smoothstep(oy,oy+.05,aP.y);
 // Inside the mouth and at the lids. Each point says what it belongs to (aK.w times 12.75: 2 the lining of the socket, 3 the inside of the lips and cheeks, 5 teeth, 6 tongue).
 // The light in a mouth comes in between the lips: what lies z behind an opening 2h high sees h/sqrt(h*h+z*z) of it. So the front teeth stand in the light, the side teeth and the tongue go back into the dark, and a cheek, which faces sideways, has least. A sun or a fire shines in there only from ahead, through that same opening (vC).
 if(!own){float k=aK.w*12.75;
  if(k>2.5){float h=uM0.y*.42+max(uM0.z,0.)*.10+.0008,z=max(0.,aP.z-uLipM.z-.0025),m=h/sqrt(h*h+z*z);bool te=k>4.5&&k<5.5,to=k>5.5;vK.x=min(1.,m*(te?1.15:to?1.6:mix(.50,.9,smoothstep(.010,.001,z))))*mix(.25,1.,uOpen);vK.w=min(1.,m*2.2);vC=vec4(-R[2],z*m/h);vOl=te?3.:to?2.:1.3;}
  else if(k>1.5){vK.x=aN.w*.42;vK.w=aK.z*.35;vOl=-.6;}   // the back of the socket: a raw red patch beyond the iris at three quarters
  else if(uEyeC.w>0.&&aP.z<uEyeC.z)vOl=mix(-1.,vOl,smoothstep(.0004,.0012,length(vec3(abs(aP.x),aP.yz)-uEyeC.xyz)-uEyeC.w));}   // the edge of a lid: skin that lies on the eye itself
 // Cloth keeps in front of the skin it lies on. A dress sewn to stand in is three millimetres off the skin; bent over somebody's arms, her chest came through it. uLift, in metres, moves only its depth toward the eye.
 if(uLift>0.){vec4 q=uVP*vec4(mix(p.xyz,uCam,min(.5,uLift/vD)),1.);gl_Position.z=q.z/q.w*gl_Position.w;}}`,
 `${api.ext}precision highp float;
 uniform sampler2D uMap,uNrm;uniform vec3 uCam;uniform float uPale16,uEyes16,uInjury,uDirt,uBlood,uWet,uAlpha,uFeet,uKind,uRough;uniform vec4 uGrain;
 uniform float uSkin,uFade;uniform vec4 uRot;varying float vOl;varying vec3 vInjury;varying vec2 vUV,vR16;varying vec3 vN,vP;varying float vD;varying vec4 vK,vC;${FOGF}${api.glsl}
 uniform vec4 uBody16;   // a body with a picture of its own relief: x it has one (-1: the head that sits on it), y how strongly muscle, bone and veins stand out (0 fat, 1 as made, 1.6 gaunt), z the finest grain, w 1 a computer. The grain comes in the slot of the beard's roots (uBrdT): those are read on a head and the grain on a body, never both, and a skin may read eight pictures, no more: some phones have no ninth
 ${api.water}
 uniform sampler2D uBrdT;uniform vec4 uBrdA,uBrdB;uniform vec3 uBrdC,uBrdS,uBrdR;   // a beard's roots (BEARDLOOK16, 055zzz6zc): which kind; shade, how dark the roots are, how long, how close; and for moustache, chin and cheeks apart how much of the shade and of the roots. All zero: none
 float lsNh(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
 float lsNo(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(lsNh(i),lsNh(i+vec2(1.,0.)),f.x),mix(lsNh(i+vec2(0.,1.)),lsNh(i+vec2(1.,1.)),f.x),f.y);}   // patches of dirt and blood of every size
 float lsN3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float s=i.z*17.13;vec2 a=i.xy+s,b=a+17.13;return mix(mix(mix(lsNh(a),lsNh(a+vec2(1.,0.)),f.x),mix(lsNh(a+vec2(0.,1.)),lsNh(a+1.),f.x),f.y),mix(mix(lsNh(b),lsNh(b+vec2(1.,0.)),f.x),mix(lsNh(b+vec2(0.,1.)),lsNh(b+1.),f.x),f.y),f.z);}   // the same by the place on the body, for one whose picture is cut into many pieces: by the picture, blood broke off in splinters at their edges
 vec3 lsTurn(vec3 r){return r*mat3(.36,.48,-.8,-.8,.6,0.,.48,.64,.6);}   // turned, so its squares do not lie along his arms
 // the hairs of a beard where they come out of the skin: one in every square of a fine net, set anywhere in it, lying down and to one side. g: place in the net, w: a picture point in it, d: how close they stand
 float lsRoot(vec2 g,float w,float d,float l,float s){vec2 i=floor(g),f=fract(g);float a=lsNh(i+s),b=lsNh(i.yx+s*1.7),c=lsNh(i*1.3+s*2.3);if(c>d)return 0.;
  vec2 u=normalize(vec2((b-.5)*1.5,1.)),r=vec2(.12+.76*a,.06+(.88-l*.8)*b),q=f-r;l*=.55+.45*a;float t=clamp(dot(q,u)/l,0.,1.),h=.036*(1.25-.75*t),e=length(q-u*(t*l));return (1.-smoothstep(max(0.,h-w*.5),h+w*.7,e))*min(1.,h/(w*.45));}
 void main(){if(uEyes16>.5&&(vInjury.z>1.335||vD<.135))discard;
 vec3 v=normalize(uCam-vP),ng=normalize(vN);if(uKind>1.5&&dot(ng,v)<0.)ng=-ng;vec3 n=ng,c=texture2D(uMap,vUV).rgb;float ro=uRough,oc=clamp(vK.x,0.,1.),cl=uKind>1.5?1.:0.;
 ${der ? `lsFrame(vP,vUV);float lsW=length(vec2(dFdx(vUV.x),dFdy(vUV.y))+vec2(dFdy(vUV.x),dFdx(vUV.y)))*390.;
 if(uKind<.5){vec3 m=texture2D(uNrm,vUV).xyz;ro=m.z;n=lsBend(ng,m.xy*2.-1.004);}
 else if(uKind<1.5&&uBody16.x>.5){cl=smoothstep(.62,.74,c.b/max(c.r,.02))*(1.-uPale16);vec3 m=texture2D(uNrm,vUV).xyz;vec2 b=m.xy*2.-1.004;ro=m.z;
  if(abs(uBody16.y-1.)>.01)b+=(texture2D(uNrm,vUV,3.).xy*2.-1.004)*(uBody16.y-1.);   // the form is what is left when the picture is blurred: fat hides that, and leaves the pores
  float k=(1.-smoothstep(.7,2.4,vD))*smoothstep(0.,.035,1.4624-.99*vInjury.z+.1408*vR16.y);/* it grows in below the join with the head, whose picture has pores of its own */k*=smoothstep(.31,.37,m.z);/* a nail is the smoothest thing there is: no net on it */if(uBody16.z*k>0.){vec3 g=texture2D(uBrdT,vUV*45.).xyz;b+=(g.xy*2.-1.004)*(k*uBody16.z);ro+=(g.z-.5)*k*uBody16.z;c*=1.-.5*(g.z-.5)*k*uBody16.z;if(uBody16.w>.5&&vD<1.3)b+=(texture2D(uBrdT,vUV.yx*17.).yx*2.-1.004)*(k*.20*uBody16.z);}
  k=uBody16.w*(1.-smoothstep(9.,14.,vD));if(k>0.){vec2 e=vec2(.0034*clamp(vD*.6,1.,2.6),0.);float h=texture2D(uNrm,vUV-e.xy,2.).x-texture2D(uNrm,vUV+e.xy,2.).x+texture2D(uNrm,vUV+e.yx,2.).y-texture2D(uNrm,vUV-e.yx,2.).y;oc*=1.-k*clamp(h*smoothstep(.008,.055,abs(h))*uBody16.y*2.4,-.10,.55);}   // a furrow or a crease sees less of the sky, a ridge a little more: form shows in soft light too. The fine unevenness of the picture is left out: it lay on shoulders and chest in the shade like bruises
  b*=1.-cl;n=lsBend(ng,b);ro=mix(ro,uRough,cl);}
 else if(uKind<1.5){cl=smoothstep(.62,.74,c.b/max(c.r,.02))*(1.-uPale16);float k=(1.-smoothstep(mix(.7,1.2,uSkin*.4),mix(2.4,3.6,uSkin*.4),vD))*(1.-cl);   // the face's own pores, small, over the rest of her skin
  if(k>0.){vec3 m=texture2D(uNrm,uGrain.xy+abs(fract(vUV*uGrain.w)*2.-1.)*uGrain.z).xyz;n=lsBend(ng,(m.xy*2.-1.004)*k*.95);ro=mix(ro+.08,m.z+.08,k);}
  k=(1.-smoothstep(1.8,5.5,vD))*(1.-cl)*uSkin;if(k>0.){vec2 e=vec2(1./2048.,0.);vec3 w=vec3(.45,.45,.1);float g=dot(c,w);n=lsBend(n,vec2(g-dot(texture2D(uMap,vUV+e.xy).rgb,w),dot(texture2D(uMap,vUV+e.yx).rgb,w)-g)*k);}}   // creases, folds and hairs: what is painted darker lies deeper (tools/leads/body_paint.py)
 else{float k=1.-smoothstep(2.,9.,vD);if(k>0.){vec2 e=vec2(1./2048.,0.);float g=dot(c,vec3(.4,.5,.1)),gx=dot(texture2D(uMap,vUV+e.xy).rgb,vec3(.4,.5,.1))-g,gy=dot(texture2D(uMap,vUV+e.yx).rgb,vec3(.4,.5,.1))-g;n=lsBend(ng,vec2(-gx,gy)*k*2.2);}}` : `if(uKind<.5)ro=texture2D(uNrm,vUV).z;else if(uKind<1.5)cl=smoothstep(.62,.74,c.b/max(c.r,.02))*(1.-uPale16);`}
 if(uKind<.5&&(vOl>1.5||vOl<-.05)){
  if(vOl>1.5){bool te=vOl>2.5;float f=max(dot(ng,v),0.);n=normalize(mix(n,ng,.6));c=te?mix(c,vec3(.80,.735,.635)*smoothstep(.30,.52,c.g),.55):c*vec3(1.30,1.22,1.22);ro=te?.24:.30;oc*=te?.6+.4*f:.35+.65*f*f;}   // enamel is smooth and wet; a tongue turns away into the dark at its sides
  else{float k=clamp(-vOl,0.,1.);c=mix(c,vec3(dot(c,vec3(.3,.59,.11)))*vec3(1.24,.94,.82),k*.5)*(1.-.18*k);oc*=1.-.35*k;ro=mix(ro,.27,k);}}   // the edge of the lid stands under lashes and upper lid, and is wet
 if(uBrdB.y>0.&&uKind<.5){vec2 q=(vUV-vec2(0.,.26))*vec2(1.25,2.08333);float d=dot(texture2D(uBrdT,vec2(q.x,clamp(q.y,0.,1.)*.5+uBrdA.w)).rgb,uBrdA.rgb)*step(0.,q.y)*step(q.y,1.);
  if(d>.01){vec3 a=vec3(texture2D(uBrdT,vec2(q.x,clamp(q.y,.004,.996)*.5+.5)).gb,0.);a.z=max(0.,1.-a.x-a.y);float sh=dot(a,uBrdS),rt=dot(a,uBrdR),w=${der ? 'lsW' : 'vD*.55'},n=.5+.5*lsNo(vUV*130.),k=(1.-(1.-lsRoot(vUV*390.,w,d,(uBrdB.z*rt),3.))*(1.-.9*lsRoot(vUV*390.+vec2(.47,.53),w,d*.85,(uBrdB.z*rt),11.)));k=mix(k,d*(uBrdB.z*rt)*.22,smoothstep(.35,.9,w));
   c=mix(c,c*mix(vec3(1.),vec3(.36,.29,.25),min(1.,uBrdB.x*sh)),smoothstep(.0,.9,d)*(.80+.20*n));c=mix(c,uBrdC,k*uBrdB.y*rt*.86);ro=min(1.,ro+.12*d*uBrdB.x*sh);}}
 c=mix(c,vec3(.135,.044,.064),vInjury.x*uInjury*.65);c=mix(c,vec3(.21,.009,.006),vInjury.y*smoothstep(.45,.9,uInjury));
 // The dead who have a model of their own keep it while they decay (it used to change to the stock body the second they died): the same stages as ROT16 has on the stock one, in patches of every size.
 if(uRot.x+uRot.y+uRot.z>.001){vec2 q=vUV*(uKind<.5?7.:22.);vec3 r=lsTurn(vec3(vR16.x,vInjury.z,vR16.y)*11.);float gm=uBody16.x>.5?lsN3(r)*.55+lsN3(r*3.3+5.)*.30+lsN3(r*9.1+2.)*.15:lsNo(q)*.55+lsNo(q*3.3+5.)*.30+lsNo(q*9.1+2.)*.15,sk=(1.-cl)*step(uKind,1.5),dz=clamp(uRot.z,0.,1.);vec3 s=mix(c,c*vec3(.74,.84,.66)*(.80+.40*gm),uRot.x);
  s=mix(s,vec3(.2,.17,.12)*(.70+.60*gm),uRot.y*.85*smoothstep(.15,.6,gm+uRot.y*.5));s=mix(s,vec3(.4,.28,.17)*(.75+.45*gm),dz*.9);c=mix(c*(1.-(uRot.x*.10+uRot.y*.35+dz*.25)*(.7+.6*gm)),s,sk);ro=mix(ro,.62,dz*sk);}
 float h=vP.y-uFeet,grain=0.,stain=0.,bl=0.;if(uDirt+uBlood>.002){vec2 q=vUV*(uKind<.5?46.:150.);float a,b,d;if(uBody16.x>.5){vec3 r=lsTurn(vec3(vR16.x,vInjury.z*.66,vR16.y)*75.);d=lsN3(r*3.7+9.);float e=lsN3(r.zxy*2.3+4.);b=lsN3(r+vec3(d-.5,e-.5,d-e)*1.1);a=lsN3(r*.23+3.+vec3(b,d,e)*.5);}else{a=lsNo(q*.23+3.);b=lsNo(q);d=lsNo(q*3.7+9.);}grain=clamp(a*.9+b*.7+d*.4-.5,0.,1.);
  float s=a*.62+b*.26+d*.12,k=1.-.62*clamp(uBlood,0.,1.);stain=uBlood*smoothstep(k-.03,k+.05,s+.10*step(.80,b)*d)*(.72+.28*d)*smoothstep(.4,.9,h)*(1.-smoothstep(1.4,1.7,h));
  /* on him blood is a layer one looks into, not a paint: thin where it was wiped or has run off, dark where it stood, with a fine dark line where a patch dried from its edge inward; more blood covers more of him and is no redder [G] */
  if(uWat16.w>.5){float t=s+.07*d*smoothstep(.70,.88,b)-k;bl=smoothstep(0.,.30,uBlood)*smoothstep(.4,.9,h)*(1.-smoothstep(1.4,1.7,h))*smoothstep(-.05,.012,t)*(.16+.20*d+.95*smoothstep(-.01,.15,t)*(.75+.5*b)+.30*exp(-t*t*6000.));stain=0.;}}
 float dirt=clamp(uDirt*(.3+.4*grain)*(.2+.8*(1.-smoothstep(.1,.9,h))),0.,.65);stain=clamp(stain,0.,.92);
/* on a body of his own dirt lies as dirt does: most on feet, shins, hands and forearms, in smears with an edge, a thin grey film over the rest, and in the grain of the skin; earth is lighter than wet skin and duller, so it is not only a darker brown. A face is wiped and has less (his head says -1 in uBody16.x, 055zzz7l) */
 vec3 dc=c*vec3(.43,.34,.25);if(abs(uBody16.x)>.5&&uDirt>.02){vec3 r=lsTurn(vec3(vR16.x,vInjury.z*.66,vR16.y)*75.);float a=lsN3(r*.16+17.)*.62+lsN3(r*.55+5.)*.38,b=lsN3(r*2.1+3.),lo=1.-smoothstep(.25,.85,h),ar=smoothstep(.17,.23,abs(vR16.x));float fc=smoothstep(1.45,1.56,vInjury.z),m=.32+.20*lo+.13*ar+.22*(1.-smoothstep(.02,.16,h))-.05*fc;dirt=clamp(uDirt*(1.15-.45*fc)*(.10+.26*b+.70*smoothstep(1.-m-.16,1.-m+.26,a+.30*(b-.5)))*(.72+.28*max(lo,ar)),0.,.78);dc=mix(c*vec3(.44,.36,.28),vec3(.31,.200,.092)*(.7+.6*b),.50);}
 c=mix(c,dc,dirt);c=mix(c,vec3(.09,.003,.002),stain);if(bl>0.){c=c*exp(-bl*vec3(.90,2.30,3.10))+vec3(.085,.012,.004)*(1.-exp(-bl*1.4));stain=min(.9,bl*.8)*.4;oc*=1.-.4*min(1.,bl);}ro=mix(mix(ro,.75,dirt),.3,stain);
 vec3 al=lsLin(c)*mix(1.,cl>.5?.5:uWat16.x>0.?1.:.80,uWet);ro=mix(ro,cl>.5?.45:uWat16.x>0.?ro:.20,uWet*.85);lsLight(vK.z);${der ? `lsNew=step(.5,uWat16.w);
 float wk=(uWat16.x+uWat16.z>.004&&uKind<1.5)?(1.-cl)*clamp(vK.x*3.-.2,0.,1.):0.;if(wk>0.){lwSet(vec3(vR16.x,vInjury.z,vR16.y),vP,n,ng,oc,1.-step(.5,uKind));lwL*=wk;lwC*=wk;al=mix(al,pow(max(al,vec3(1e-4)),vec3(1.11)),lwL*(1.-.5*lwC));lsWt=max(lwL,lwC)*.85;}` : ''}lsOil=uKind>.5?.15:mix(.15,lsOil,clamp(abs(vOl),0.,1.));vec2 ms=vec2(lsS,lsU);if(vC.w>-.9)lsCone(vC);
 vec3 l=cl<.01?lsSkin(al,n,ng,v,ro,oc,vK.y,vK.z,vK.w):cl>.99?lsCloth(al,n,v,ro,oc,uWet):mix(lsSkin(al,n,ng,v,ro,oc,vK.y,vK.z,vK.w),lsCloth(al,n,v,ro,oc,uWet),cl);
 if(vOl>1.05){float k=clamp((vOl-1.)*3.3,0.,1.);vec3 b=normalize(vC.xyz);l+=al*(lsC*lsC*(ms.x*.14*max(dot(b,lsD),0.))+lsL*(ms.y*.45*max(dot(b,lsQ),0.)))*(vK.w*k);l=mix(l,dot(l,vec3(.3,.59,.11))*vec3(2.35,.52,.45),k*(vOl>2.5?.22:.92));}   // what comes in between the lips lights every wall a little, whichever way it faces, and has gone from red wall to red wall: no blue of the sky or the night in there
 if(uFade>0.&&uKind>.5&&uKind<1.5){float q=gl_FrontFacing?smoothstep(.06,.40,-dot(ng,v)):1.;if(q>0.)l=mix(l,al*vec3(1.,.74,.64)*clamp(dot(l,vec3(.30,.59,.11))*1.1,.42,.62),q);}   // where a lifted shoulder is folded one looks between two lips of skin, whose smoothed faces look away from the eye: the dark of a crease, not a grey shine
 ${der ? 'if(wk>0.&&lwL+lwC>.004)l=lwLit(l,ng,v,oc,mix(.35,1.,vK.w));' : ''}
 gl_FragColor=vec4(post(lsOut(l),vD),uAlpha);}`);
  };
  /* ---------- eyes ---------- */
  api.eyes = function () {
    if (ep) return ep;
    return ep = mkProg(`precision highp float;
 attribute vec3 aP;attribute vec2 aE;uniform mat4 uVP;uniform vec3 uCam,uH;uniform vec4 uE0,uE1;varying vec3 vQ,vN,vP;varying float vD;varying vec2 vE;
 ${rig97BoneSrc()}
 void main(){mat4 A=boneAt(2.);vec4 e=aE.y>.5/255.?uE1:uE0;vQ=(aP-e.xyz)/e.w;vN=(A*vec4(vQ,0.)).xyz;vE=vec2(aE.x,aE.y*255.);vec4 p=A*vec4(aP-uH,1.);vP=p.xyz;vD=length(p.xyz-uCam);gl_Position=uVP*p;}`,
 `${api.ext}precision highp float;uniform vec3 uCam,uIrisA,uIrisB;uniform mat3 uR;uniform vec4 uGz;uniform float uPup,uAlpha,uRad,uWell;uniform vec2 uLd;uniform vec4 uLid[4];uniform vec3 uWhite;varying vec3 vQ,vN,vP;varying float vD;varying vec2 vE;${FOGF}${api.glsl}
 float h1(float n){return fract(sin(n*12.9898)*43758.5453);}
 float rn(float x,float p,float s){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(mod(i,p)+s),h1(mod(i+1.,p)+s),f);}
 float n2(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);float a=i.x+i.y*57.;return mix(mix(h1(a),h1(a+1.),f.x),mix(h1(a+57.),h1(a+58.),f.x),f.y);}
 void main(){vec3 q=normalize(vQ);vec2 z=vE.y<.5?uGz.xy:uGz.zw;vec3 g=normalize(vec3(z.x,z.y,-1.)),gx=normalize(cross(g,vec3(0.,1.,0.))),gy=cross(gx,g);
 vec2 e=vec2(dot(q,gx),dot(q,gy))/uRad;float r=length(e),co=(1.-smoothstep(.93,1.12,r))*step(0.,dot(q,g));   // r is 1 at the edge of the iris
 vec3 nc=normalize(gx*e.x*.78+gy*e.y*.78+g*sqrt(max(.1,1.-.608*min(r*r,1.4)))),nl=normalize(mix(q,nc,co)),v=normalize(uCam-vP)*uR;   // the cornea bulges: its own, tighter curve
 // the iris lies behind the clear cornea, so it shifts as she turns
 vec3 t=refract(-v,nc,.75);vec2 i=e+vec2(dot(t,gx),dot(t,gy))/max(.35,abs(dot(t,g)))*(1.-min(r*r,1.))*.30;
 float ro=length(i),a=atan(i.y,i.x)/6.28318+.5,f=rn(a*52.+sin(ro*6.+vE.y)*.5,52.,3.)*.45+rn(a*118.+sin(ro*11.)*.9,118.,9.)*.35+rn(a*236.,236.,17.)*.20,col=smoothstep(uPup,1.,ro);
 vec3 ir=mix(uIrisB,uIrisA,smoothstep(.10,.62,col+(f-.5)*.35));ir*=.52+.95*f;ir*=1.+.5*exp(-pow((ro-uPup-.16-(f-.5)*.10)/.075,2.));   // the ring round the pupil
 ir*=mix(1.,.16,smoothstep(.76,1.02,ro));ir=mix(vec3(.0025),ir,smoothstep(uPup-.035,uPup+.035,ro+(f-.5)*.02))*vec3(1.10,.955,.90);   // (the last colour step greens dark browns)

 // the white is not white: greyer and pinker toward the corners, where it turns away, with fine vessels
 float Y=q.y*6.2/uRad,X=clamp(q.x*.5167/uRad,-1.05,1.05),la=abs(q.x)*2.2,ve=pow(1.-abs(n2(vec2(q.x*30.+n2(q.xy*24.)*2.,q.y*46.))-.5)*2.,8.);vec3 sc=mix(uWhite*.86,uWhite*vec3(.70,.53,.46),smoothstep(.70,1.50,la));sc*=1.-vec3(.05,.19,.18)*ve*smoothstep(.5,1.2,la);sc*=mix(vec3(.62,.60,.60),vec3(1.),smoothstep(.98,1.22,r));
 lsLight(0.);vec3 nw=normalize(uR*nl),ns=normalize(uR*q),V=normalize(uCam-vP),ld=lsD*uR,lq=lsQ*uR;
 // how far this point lies from the upper and from the lower lid, in millimetres (api.lids), wherever they are now
 vec4 cu=vE.y<.5?uLid[0]:uLid[2],cl=vE.y<.5?uLid[1]:uLid[3];float du=cu.x+X*(cu.y+X*(cu.z+X*cu.w))-Y+.3-uLd.x,dl=Y-cl.x-X*(cl.y+X*(cl.z+X*cl.w))+.35-uLd.y,op=smoothstep(-.7,.15,du)*smoothstep(-.7,.1,dl);du=max(du,0.);dl=max(dl,0.);
 // the upper lid stands two millimetres off the eye, with its lashes further: what lies close under it sees little sky, and a high light throws its shade further down. A fire, which is low, throws none
 float A=du/sqrt(du*du+4.),h1_=ld.y/max(.2,-ld.z),h2_=lq.y/max(.2,-lq.z),s1=op*lsS*smoothstep(1.9*h1_-1.2,1.9*h1_+1.6,du)*(1.-.65*smoothstep(1.0,2.2,h1_)),s2=op*lsU*smoothstep(1.9*h2_-1.2,1.9*h2_+1.6,du);
 vec3 am=lsHem(ns.y)+lsP,su=(2.*lsHem(ns.y)+lsC)*lsC,sq=lsU>0.?(2.*lsHem(ns.y)+lsE)*lsE:vec3(0.);am*=am;
 vec3 aw=mix(vec3(.23,.170,.148),vec3(1.),A)*(.55+.45*smoothstep(.0,1.2,dl))*(1.-.25*smoothstep(.40,.75,abs(q.x)));   // in the shade of a lid the light has come off skin: warmer
 vec3 l=sc*(am*aw+su*(clamp((dot(ns,lsD)+.35)/1.35,0.,1.)*s1)+sq*(clamp((dot(ns,lsQ)+.35)/1.35,0.,1.)*s2));
 // light bent by the cornea falls on the far side of the iris: the lower side under a sky, the side away from a fire or a low sun
 if(co>0.){vec2 a1=vec2(dot(ld,gx),dot(ld,gy)),a2=vec2(dot(lq,gx),dot(lq,gy));l=mix(l,ir*(am*((.30+.70*A)*(1.-.45*clamp(i.y,-1.,1.)))+su*(clamp(dot(ns,lsD)*.8+.2,0.,1.)*s1*(.70+1.5*clamp(-dot(i,a1),-.3,1.)))+sq*(clamp(dot(ns,lsQ)*.8+.2,0.,1.)*s2*(.70+1.5*clamp(-dot(i,a2),-.3,1.)))),co);}
 // what the wet eye mirrors: the sky, down to where the lid and its lashes cut it off, a darker ground under it, and the glow round the light itself
 float nv=max(dot(nw,V),.03),F=.025+.975*pow(1.-nv,5.);vec3 R=reflect(-V,nw),Rh=R*uR,sk=lsF*lsF;sk=mix(sk,vec3(dot(sk,vec3(.3,.59,.11))),.35);float vis=smoothstep(-.50,.45,du*.42-Rh.y/max(.12,-Rh.z));
 vec3 en=mix(lsG*lsG*.28,sk*1.15,smoothstep(-.12,.26,R.y))+su*(lsS*1.6*pow(max(dot(R,lsD),0.),7.));if(lsU>0.)en+=sq*(lsU*1.6*pow(max(dot(R,lsQ),0.),7.));l+=en*F*mix(.06,1.,vis)*mix(.45,1.5,co)*op;
 // and one small image of the light on the cornea: a point for sun and moon, a small upright spot for a flame. Where the lid would hide it, it is cut to what comes in just under the lid. On a small face it is spread over one picture point and gets as much fainter
 float px=max(${der ? 'length(vec2(dFdx(e.x),dFdy(e.y))+vec2(dFdy(e.x),dFdx(e.y)))*.62' : 'vD*.115'},.050),lim=e.y+(du-.85)*.161;
 vec3 hh=normalize(lsD+V)*uR;vec2 eg=vec2(dot(hh,gx),dot(hh,gy))*1.282;float gy1=min(eg.y,lim),on=step(0.,dot(hh,g))*(1.-smoothstep(.80,1.1,length(vec2(eg.x,gy1))))*exp(-2.2*max(0.,eg.y-gy1));
 l+=su*(lsS*3.2*on*op*pow(.050/px,1.5)*(1.-smoothstep(.3,1.4,length(e-vec2(eg.x,gy1))/px)));
 if(lsU>0.){hh=normalize(lsQ+V)*uR;eg=vec2(dot(hh,gx),dot(hh,gy))*1.282;gy1=min(eg.y,lim);px=max(px,.065);on=step(0.,dot(hh,g))*(1.-smoothstep(.80,1.1,length(vec2(eg.x,gy1))))*exp(-2.2*max(0.,eg.y-gy1));l+=sq*(lsU*3.2*on*op*pow(.065/px,1.5)*(1.-smoothstep(.3,1.4,length((e-vec2(eg.x,gy1))*vec2(1.,.62))/px)));}
 // tears stand along the lower lid, a third of a millimetre high, and catch what light comes from above; more of them when somebody weeps
 float tl=op*(1.-smoothstep(.10,.42+uWell*.8,dl))*(1.-smoothstep(.70,.95,abs(X)));l+=(sk*.30+su*(lsS*.35*clamp(ld.y+.3,0.,1.))+sq*(lsU*.30))*(tl*(.15+.85*n2(vec2(q.x*34.,3.)))*(.13+1.2*uWell));
 gl_FragColor=vec4(post(lsOut(l),vD),uAlpha);}`);
  };
  /* ---------- lashes, brow hairs ---------- */
  api.fine = function () {
    if (fp) return fp;
    return fp = mkProg(`precision highp float;
 attribute vec3 aP;attribute vec4 aT,aK;uniform mat4 uVP;uniform vec3 uCam,uH;uniform float uPx;${MORPH}varying vec3 vN,vP,vT;varying float vD;varying vec4 vK;varying float vS;
 ${rig97BoneSrc()}
 uniform float uWhich;
 void main(){mat4 A=boneAt(2.);vec3 p0=morph(aP);if(uWhich<.5){float a=aK.y*aK.y,q=aA.x>0.?.45:1.;p0+=vec3(0.,aA.x>0.?-.0002:.0016,.0011*q)*a-aT.xyz*(.0016*q*aK.y);}   // a lash ends sooner and curls up: seen from the side they stood out past the face like a brush
 vec3 p=(A*vec4(p0-uH,1.)).xyz,T=normalize((A*vec4(aT.xyz,0.)).xyz),V=uCam-p;float d=length(V),hw=aK.x*5.1e-5,w=max(hw,uPx*d);   // never thinner than two picture points with soft sides, or a lash breaks up into dots (Mateo's close-ups, 25 Dec)

 p+=normalize(cross(T,V)+vec3(1e-6))*(aT.w>0.?w:-w);vS=aT.w>0.?1.:-1.;vK=vec4(hw/w,aK.yzw);vT=T;vN=normalize((A*vec4(aP-uH-vec3(0.,.09,.02),0.)).xyz);vP=p;vD=d;gl_Position=uVP*vec4(p,1.);}`,
 `${api.ext}precision highp float;uniform vec3 uCam,uTone[2];uniform float uAlpha,uFade,uWhich;varying vec3 vN,vP,vT;varying float vD;varying vec4 vK;varying float vS;${FOGF}${api.glsl}
 void main(){float a=min(1.,vK.x*2.)*(1.-smoothstep(.55*vK.x,1.,abs(vS)))*uFade*uAlpha*(uWhich<.5?1.-.72*vK.y*vK.y:1.);if(a<.012)discard;lsLight(0.);vec3 V=normalize(uCam-vP),h=normalize(lsD+V);float t=dot(vT,lsD),s=sqrt(max(0.,1.-t*t)),th=dot(vT,h),k=pow(max(0.,1.-th*th),40.);
 vec3 c=(uWhich<.5?uTone[0]:uTone[1])*(vK.z*2.),am=lsHem(vN.y)+lsP,su=(2.*lsHem(vN.y)+lsC)*lsC;am*=am;vec3 l=c*(am*vK.w+su*(s*lsS*clamp(dot(vN,lsD)+.6,0.,1.)*.8)+(2.*lsHem(vN.y)+lsE)*lsE*(lsU*clamp(dot(vN,lsQ)+.5,0.,1.)*.7))+su*(k*lsS*(uWhich<.5?.018:.006))*clamp(dot(vN,lsD)+.4,0.,1.);
 gl_FragColor=vec4(post(lsOut(l),vD),a);}`);
  };
  /* ---------- drawing: m is what the lead's own module loaded; f its face this frame ---------- */
  api.face = function () { return { lid: 0, jaw: 0, smile: 0, brow: 0, browIn: 0, pucker: 0, gx: 0, gy: 0, wide: 0 }; };
  /* the same face everyone else has (023: mood, talk, blinks, where the eyes go), read for a lead */
  api.read = function (f, d, talk, now) {
    let c = null, s = null; try { c = nat95State(d.uid).c; s = FST.get(d.uid); } catch (_) {}
    f.lid = s && s.lidO != null ? s.lidO : 0; f.jaw = s && s.jawO != null ? s.jawO : 0; f.gx = s && s.lx || 0; f.gy = s && s.ly || 0; f.smile = c ? c.smile : 0; f.brow = c ? c.brow : 0; f.browIn = c ? c.browIn : 0; f.wide = c ? c.wide : 0;
    f.pucker = talk ? Math.max(0, Math.sin(now * 7.1) * Math.sin(now * 2.3 + 1)) * .45 * (1 - Math.min(1, f.jaw * 2)) : 0;   /* lips round between open sounds */
    return f;
  };
  const cl = (v, a, b) => v < a ? a : v > b ? b : v;
  /* Where the lids lie on each eye, for the shade they throw on it: worked out once, when a model loads, from how open each point of the eye is (tools/leads/export.py, eye_block).
     Two eyes, upper and lower lid, each a curve y = a + bt + ctt + dttt in millimetres from the eye's middle, t sideways in twelve millimetres: 16 numbers. Nothing is worked out again while playing. */
  api.lids = function (bin, J) {
    const E = J.blocks.eye, n = E[1] / 16, F = new Float32Array(bin, E[0], n * 4), U = new Uint8Array(bin, E[0], n * 16), I = new Uint16Array(bin, J.blocks.eyeI[0], J.eyeIndices), out = new Float32Array(16), cut = 160, on = new Uint8Array(n), M = [0, 1, 2, 3].map(() => new Float64Array(20));
    const eye = i => J.eyes[U[i * 16 + 13] ? 1 : 0], X = i => (F[i * 4] - eye(i)[0]) / .012, Y = i => (F[i * 4 + 1] - eye(i)[1]) * 1000;
    for (let i = 0; i < n; i++) if (U[i * 16 + 12] > 225 && Math.abs(X(i)) < .4 && Y(i) < 1 && Y(i) > -5 && F[i * 4 + 2] < eye(i)[2]) on[i] = 1;   /* the middle of the opening, then all that is open and joined to it: behind the lids there are other open places */
    for (let more = 1, k = 0; more && k < 60; k++) { more = 0; for (let i = 0; i < I.length; i += 3) if (on[I[i]] | on[I[i + 1]] | on[I[i + 2]]) for (let q = 0; q < 3; q++) { const v = I[i + q]; if (!on[v] && U[v * 16 + 12] > cut && Math.abs(X(v)) < 1) on[v] = more = 1; } }
    for (let i = 0; i < I.length; i++) {
      let a = I[i], b = I[i % 3 === 2 ? i - 2 : i + 1]; if (on[a] === on[b]) continue; if (!on[a]) { const t = a; a = b; b = t; }
      const oa = U[a * 16 + 12], ob = U[b * 16 + 12], k = (oa - cut) / Math.max(1, oa - ob), x = X(a) + (X(b) - X(a)) * k, y = Y(a) + (Y(b) - Y(a)) * k, dy = Y(b) - Y(a); if (Math.abs(dy) < 5 * Math.abs(X(b) - X(a))) continue;
      const m = M[(U[a * 16 + 13] ? 2 : 0) + (dy > 0 ? 0 : 1)], p = [1, x, x * x, x * x * x]; for (let r = 0; r < 4; r++) { for (let q = 0; q < 4; q++) m[r * 5 + q] += p[r] * p[q]; m[r * 5 + 4] += p[r] * y; }   /* sums of a least squares fit */
    }
    for (let e = 0; e < 4; e++) { const m = M[e]; if (m[0] < 8) return LIDS; for (let r = 1; r < 4; r++) m[r * 6] += .004 * m[0];
      for (let r = 0; r < 4; r++) for (let q = 0; q < 4; q++) if (q !== r) { const f = m[q * 5 + r] / m[r * 6]; for (let t = r; t < 5; t++) m[q * 5 + t] -= f * m[r * 5 + t]; }
      for (let r = 0; r < 4; r++) out[e * 4 + r] = m[r * 5 + 4] / m[r * 6]; }
    return out;
  };
  /* for the program of his skin and that of his lashes: where the eyes are (their edges are wet), and how far a smile lifts the lower lids. s: the scale of the blink there */
  const squeeze = l => Math.min(1, (l[0] - l[4]) * .12);   /* narrow eyes narrow less: about a seventh of the opening for everybody [G] */
  api.eyeAt = function (u, m, f, s) { const e = m.eyes[1]; if (u.uEyeC) gl.uniform4f(u.uEyeC, e[0], e[1], e[2], e[3]); if (u.uSq) gl.uniform1f(u.uSq, cl(f.smile, 0, 1) * squeeze(m.lids || LIDS) * s); };
  api.morph = function (u, f, s) {   /* blink: past the point where the lids meet; brow: up or down on the same field */
    if (u.uOpen) gl.uniform1f(u.uOpen, cl(f.jaw * 4, 0, 1));
    /* the upper lid rides on the eye: it goes down with a look down and up with a look up. Left where it was, every glance at something low showed white or the whole iris, and calm people looked startled */
    const g = cl(f.gy || 0, -1.15, 1.15), lid = cl(f.lid, 0, 1), ride = g < 0 ? -g * .46 : -g * .20;
    gl.uniform3f(u.uM0, (lid * 1.02 + ride * (1 - lid) - cl(f.wide, 0, 1) * .16) * s[0], cl(f.jaw, 0, 1) * .62 * s[1], cl(f.smile, -.5, 1) * .75 * s[2]);
    gl.uniform3f(u.uM1, cl(f.brow, -.6, 1) * .8 * s[3], cl(f.browIn, -.2, 1) * .85 * s[4], cl(f.pucker, 0, 1) * s[5]);
  };
  const R9 = new Float32Array(9), G4 = new Float32Array(4);
  api.drawEyes = function (m, f, L, B, a) {
    const pr = use(api.eyes()), u = pr.u, at = pr.a; gl.uniformMatrix4fv(u.uVP, false, L.vp || mVP); rig97Upload(pr); gl.uniform3f(u.uCam, camEx, camEy, camEz); api.lamp(u, L); gl.uniform1f(u.uAlpha, L.a ?? 1);
    for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) R9[i * 3 + k] = B[32 + i * 4 + k]; gl.uniformMatrix3fv(u.uR, false, R9);
    const x = cl(f.gx, -1.15, 1.15) * .40, y = cl(f.gy, -1.15, 1.15) * .28; G4[0] = x + .012; G4[2] = x - .012; G4[1] = G4[3] = y - .01; gl.uniform4fv(u.uGz, G4);
    gl.uniform3fv(u.uH, m.head); gl.uniform4fv(u.uE0, m.eyes[0]); gl.uniform4fv(u.uE1, m.eyes[1]); gl.uniform1f(u.uRad, .0062 / m.eyes[0][3]); gl.uniform3fv(u.uIrisA, m.iris[0]); gl.uniform3fv(u.uIrisB, m.iris[1]);
    const dark = 1 - cl(((L.amb ?? .4) + (L.sunF ?? 1) * (L.lvl ?? 1)) / 1.5, 0, 1); gl.uniform1f(u.uPup, .30 + .24 * dark); gl.uniform1f(u.uWell, a || 0); gl.uniform3fv(u.uWhite, m.white || WHITE);
    const lids = m.lids || LIDS, lid = cl(f.lid, 0, 1), up = y < 0 ? -y / .28 * .46 : -y / .28 * .20; gl.uniform4fv(u['uLid[0]'], lids); gl.uniform2f(u.uLd, (lids[0] - lids[4]) * (lid * 1.02 + up * (1 - lid) - cl(f.wide, 0, 1) * .16), cl(f.smile, 0, 1) * squeeze(lids) * 1.35);   /* how far the upper lid has come down and the lower one up, mm: as morph moves them */
    enableAttrs(at.aP, at.aE); gl.bindBuffer(gl.ARRAY_BUFFER, m.eyeV); gl.vertexAttribPointer(at.aP, 3, gl.FLOAT, false, 16, 0); gl.vertexAttribPointer(at.aE, 2, gl.UNSIGNED_BYTE, true, 16, 12);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.eyeI); gl.drawElements(gl.TRIANGLES, m.eyeN, gl.UNSIGNED_SHORT, 0); api.eyeDraws++;
  };
  api.reach = () => ((typeof S !== 'undefined' && (S.quality ?? 1) === 0) || HU.res < .7 ? 1.2 : 2.6);
  api.drawFine = function (m, f, L, dist) {
    const far = api.reach(); if (dist > far) return;
    const pr = use(api.fine()), u = pr.u, at = pr.a, vp = L.vp || mVP; gl.uniformMatrix4fv(u.uVP, false, vp); rig97Upload(pr); gl.uniform3f(u.uCam, camEx, camEy, camEz); api.lamp(u, L); gl.uniform1f(u.uAlpha, L.a ?? 1);
    gl.uniform3fv(u.uH, m.head); gl.uniform1f(u.uPx, 2 / (Math.hypot(vp[1], vp[5], vp[9]) * (gl.drawingBufferHeight || 720))); gl.uniform1f(u.uFade, cl((far - dist) / (far * .3), 0, 1)); api.morph(u, f, m.fineMorph); api.eyeAt(u, m, f, m.fineMorph[0]); gl.uniform3fv(u['uTone[0]'], m.tones);
    enableAttrs(at.aP, at.aT, at.aA, at.aB, at.aC, at.aK); gl.bindBuffer(gl.ARRAY_BUFFER, m.fineV); gl.vertexAttribPointer(at.aP, 3, gl.FLOAT, false, 32, 0); gl.vertexAttribPointer(at.aT, 4, gl.BYTE, true, 32, 12);
    gl.vertexAttribPointer(at.aA, 4, gl.BYTE, true, 32, 16); gl.vertexAttribPointer(at.aB, 4, gl.BYTE, true, 32, 20); gl.vertexAttribPointer(at.aC, 4, gl.BYTE, true, 32, 24); gl.vertexAttribPointer(at.aK, 4, gl.UNSIGNED_BYTE, true, 32, 28);
    const bl = gl.isEnabled(gl.BLEND); if (!bl) gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.fineI);
    gl.uniform1f(u.uWhich, 1); gl.drawElements(gl.TRIANGLES, m.fineN - m.lashN, gl.UNSIGNED_SHORT, m.lashN * 2); gl.uniform1f(u.uWhich, 0); gl.drawElements(gl.TRIANGLES, m.lashN, gl.UNSIGNED_SHORT, 0);
    gl.depthMask(true); if (!bl) gl.disable(gl.BLEND); api.fineDraws++;
  };
  if (typeof window !== 'undefined') window.LEADSKIN16 = api;
  return api;
})();
