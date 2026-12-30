/* ===================== [PHOTO MATTER 16] BEGIN · owner claudeA · HH.matter16 =====================
   What things are made of when the lens is a hand's breadth away. For the studio (055zzzzzzzx, HH.photo16) and nothing else: it draws nothing and compiles nothing until a shot asks for it.

   Jessie, 30 Dec 2026, about nine reference pictures: "Try to get it as close as possible. Try to get the lighting in the photos as close as possible". The props of the acted scenes (C117) are one flat colour a face:
   right from three metres off, wrong under a close lens. Here a thing of a shot gets a real surface: grain, relief, wet or dry gloss, light and shadow of the shot, and the shade of the bodies that lie on it.

   In a shot: things: [{ m: a prop of the game, or gen: { kind, ... } a shape made on the spot, p, r, s, on: { who, bone } (it hangs on somebody), mat: { k: kind, c, c2, c3 colours, rough, bump, sc scale, wet, ... } }].
     mat kinds   sand shore stone hair weave bark bread clay wood bone metal hide liquid fruit meal leaf cloth
     shapes      sheet (a piece of ground), pebble, tube, coil (a plait wound round a limb), tassel, cord, drape (cloth over a net of points), ribbon, lathe (bowls), trunk
   Light: the same key, sky and lamps as everything else in the picture (light116). Gloss: Cook and Torrance with the GGX spread (Walter and others 2007) and Schlick's 1994 edge term; hair after Kajiya and Kay 1989;
   the ring of light on the sea bed after the usual folded cells [G]. Wet sand is darker because light bounces round in the film of water (Lekner and Dorf 1988) [S]. Test: tests/photo-mode.cjs. */
HH.matter16 = (() => {
  'use strict'; if (HH.matter16) HH.matter16.dead = true;   /* the tool can load a changed copy of this file into an open studio (shoot.cjs --hot) */
  const { sin, cos, min, max, hypot, sqrt, PI, floor, abs } = Math, Q = { err: null, prog: null, made: new Map(), kinds: {}, shapes: {} }, S = HH.photo16; if (!S || !S.toWorld) return Q;
  const KIND = Q.kinds = { plain: 0, sand: 1, shore: 2, stone: 3, hair: 4, weave: 5, bark: 6, bread: 7, clay: 8, wood: 9, bone: 10, metal: 11, hide: 12, liquid: 13, fruit: 14, meal: 15, leaf: 16, cloth: 17 };
  /* rough, bump, wet, and the three colours each kind starts from */
  const FIRST = { plain: [.7, 0, 0], sand: [.62, 1, .5, [.055, .053, .058], [.115, .088, .066], [.30, .27, .24]], shore: [.55, 1, .8, [.055, .053, .058], [.115, .088, .066], [.30, .27, .24]], stone: [.5, 1, .9, [.05, .052, .058], [.10, .10, .105], [.2, .19, .17]], hair: [.35, 1, .2, [.035, .024, .018], [.085, .055, .036], [.14, .09, .06]],
    weave: [.7, 1, 0, [.42, .30, .11], [.13, .10, .07], [.36, .05, .035]], bark: [.85, 1, .1, [.105, .082, .062], [.035, .027, .021], [.10, .115, .045]], bread: [.6, 1, 0, [.42, .235, .095], [.72, .52, .29], [.12, .05, .018]], clay: [.75, .6, 0, [.24, .125, .07], [.12, .065, .04], [.36, .22, .14]], wood: [.6, .8, 0, [.19, .115, .06], [.09, .05, .026], [.3, .2, .11]],
    bone: [.45, .7, 0, [.60, .53, .40], [.33, .25, .16], [.13, .085, .05]], metal: [.28, .3, 0, [.62, .60, .57], [.30, .24, .17], [.8, .78, .74]], hide: [.8, 1, 0, [.36, .25, .15], [.62, .54, .42], [.09, .06, .04]], liquid: [.06, .2, 1, [.78, .74, .64], [.7, .65, .55], [1, 1, 1]], fruit: [.42, .5, 0, [.075, .03, .055], [.13, .10, .06], [.24, .20, .22]], meal: [.92, 1, 0, [.50, .345, .18], [.64, .47, .27], [.32, .20, .095]], leaf: [.45, .7, .1, [.085, .16, .045], [.05, .10, .03], [.22, .26, .10]], cloth: [.85, 1, 0, [.3, .2, .1], [.2, .13, .07], [.4, .3, .2]] };

  /* ---------- the surface ---------- */
  const VS = `attribute vec3 aPos,aNor,aCol;uniform mat4 uVP;uniform highp mat4 uM;uniform vec3 uCam;varying highp vec3 vL116W,vO;varying vec3 vN,vC;varying float vD;
void main(){vec4 w=uM*vec4(aPos,1.);gl_Position=uVP*w;vL116W=w.xyz;vO=aPos;vN=aNor;vC=aCol;vD=length(uCam-w.xyz);}`;
  const FS = () => `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
#define nolight116 1
uniform vec3 uSkyCol,uTint,uTop,uHor,uC1,uC2,uC3,uCam;uniform float uSkyLevel,uAmb,uSunF,uEm,uA,uK,uSeed,uPx,uT,uNC;uniform vec4 uMp,uSh,uSi,uWv,uCa[12],uCb[12];uniform highp mat4 uM;varying highp vec3 vO;varying vec3 vN,vC;varying float vD;
${FOGF}
${l116Header()}
float h1(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1.,0.,0.)),f.x),mix(h1(i+vec3(0.,1.,0.)),h1(i+vec3(1.,1.,0.)),f.x),f.y),mix(mix(h1(i+vec3(0.,0.,1.)),h1(i+vec3(1.,0.,1.)),f.x),mix(h1(i+vec3(0.,1.,1.)),h1(i+vec3(1.)),f.x),f.y),f.z);}
float n2(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.)),f.x),f.y);}
float fb3(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n3(p);p=p*2.03+17.1;a*=.5;}return s;}
float fb2(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p+9.7;a*=.5;}return s;}
/* cells: x the nearest seed, y the second, z what cell it is */
vec3 vo2(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.,c=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y)),o=h22(i+g),d=g+o-f;float r=dot(d,d);if(r<a){b=a;a=r;c=h2(i+g+7.3);}else if(r<b)b=r;}return vec3(sqrt(a),sqrt(b),c);}
vec3 vo3(vec3 p){vec3 i=floor(p),f=fract(p);float a=9.,b=9.,c=0.;for(int z=-1;z<=1;z++)for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec3 g=vec3(float(x),float(y),float(z)),o=vec3(h1(i+g),h1(i+g+19.1),h1(i+g+41.7)),d=g+o-f;float r=dot(d,d);if(r<a){b=a;a=r;c=h1(i+g+7.3);}else if(r<b)b=r;}return vec3(sqrt(a),sqrt(b),c);}
float px;/* how much of the thing one point of the picture covers, in metres: finer grain than that is left out */
float fine(float sz){return 1.-smoothstep(.25,1.1,px/sz);}
/* sand: grains of a millimetre and a half on a slightly uneven bed */
float sandH(vec2 p){float g=0.;float f=fine(.0016*uMp.z);if(f>0.){vec3 c=vo2(p/(.0016*uMp.z));g=(.5-c.x*c.x)*.0008*uMp.z*(.4+c.z)*f;}float f2=fine(.006);return g+n2(p*70.)*.0009+n2(p*24.+4.)*.0034+n2(p*260.+4.)*.00042*f2;}
vec3 sandC(vec2 p,out float spark){vec3 c=vo2(p/(.0016*uMp.z));float k=c.z,f=fine(.0016*uMp.z);vec3 b=uC1*(.55+.9*fract(k*7.13));b=mix(b,uC2,step(.86,k)*(.4+.6*fract(k*31.)));spark=step(.982,k)*(1.-smoothstep(.15,.5,c.x))*f*fract(k*917.);b=mix(b,uC3,spark*.8);b=mix(uC1*1.05,b,f);return b*(.78+.5*n2(p*18.));}
vec2 shp(vec2 p){float t=dot(p-uSh.xy,vec2(-uSh.w,uSh.z)),s=dot(p-uSh.xy,uSh.zw);s+=(fb2(vec2(t*7.+uSeed,3.1))-.5)*.085*uSi.w+(n2(vec2(t*43.+uSeed,9.))-.5)*.013*uSi.w;return vec2(s,t);}
float wave(vec2 p,float d){float a=0.;a+=(n2(p*15.+uT*.4)-.5)*.0065;a+=(n2(p*38.+vec2(3.,uT*.7))-.5)*.0026;a+=(n2(p*95.+7.)-.5)*.0008;return a*min(1.,d*12.);}
float weaveH(vec2 uv,out float up,out vec2 id,out vec2 q){/* over two, under two, set slanting: how palm leaf is plaited */vec2 g=uv*uWv.xy;if(uWv.z>.5)g=vec2(g.x+g.y,g.x-g.y)*.7071;id=floor(g);q=fract(g)-.5;float m=mod(id.x+id.y,4.);up=uWv.z>.5?step(m,1.5):mod(id.x+id.y,2.);float a=up>.5?q.y:q.x,b=up>.5?q.x:q.y;float over=uWv.z>.5?cos(b*2.2):cos(b*3.);return sqrt(max(0.,1.-a*a*3.6))*(.55+.45*over);}
float hgt(vec3 p){
 if(uK<.5)return 0.;
 if(uK<2.5)return sandH(p.xz);
 vec3 s=p*uMp.z;
 if(uK<3.5)return fb3(s*38.+uSeed)*.004+n3(s*420.)*.00035*fine(.0024)+n3(s*11.+uSeed)*.004;
 if(uK<4.5){vec3 t=normalize(vC*2.-1.);vec3 q=p-t*dot(p,t)*.985;return (n3(q*3600.*uMp.z)*.00022*fine(.0004)+n3(q*1300.*uMp.z)*.0005)*1.;}
 if(uK<5.5){float up;vec2 id,q;float h=weaveH(vC.xy,up,id,q);vec2 g=up>.5?vec2(q.y,q.x):q;return h*uWv.w+n2(vec2(g.x*22.+id.x*7.,g.y*2.+id.y*3.))*uWv.w*.16;}
 if(uK<6.5){vec3 q=vec3(s.x,s.y*.24,s.z)*17.+uSeed;q.xz+=(n3(s*9.)-.5)*1.1;vec3 c=vo3(q);float r=smoothstep(.02,.42,c.y-c.x);return r*.016+fb3(vec3(s.x*60.,s.y*22.,s.z*60.))*.008*r+n3(s*330.)*.0009*fine(.003);}
 if(uK<7.5){float in1=vC.z;float a=fb3(s*46.+uSeed)*.0036+n3(s*210.)*.0009;vec3 c=vo3(s*95.+uSeed);vec3 c2=vo3(s*230.);float pore=-(1.-smoothstep(.15,.5,c.x))*.0042-(1.-smoothstep(.12,.42,c2.x))*.0012*fine(.004);return mix(a,pore,in1);}
 if(uK<8.5)return fb3(s*vec3(60.,190.,60.)+uSeed)*.0016+n3(s*600.)*.0003*fine(.0018);
 if(uK<9.5){float r=length(s.xz+(n3(s*vec3(5.,1.5,5.))-.5)*.03);return sin(r*620.+fb3(s*vec3(9.,1.5,9.))*7.)*.00035+n3(s*vec3(700.,22.,700.))*.0006;}
 if(uK<10.5)return fb3(s*vec3(90.,40.,90.)+uSeed)*.0013-smoothstep(.62,.7,n3(s*vec3(260.,40.,260.)))*.0009;
 if(uK<11.5)return n3(s*vec3(30.,900.,900.))*.00006+fb3(s*70.)*.0004;
 if(uK<12.5){vec3 q=s;q.xz+=(n3(s*22.)-.5)*.035;return n3(q*vec3(520.,520.,90.))*.0022+n3(q*vec3(1400.,1400.,190.))*.0009*fine(.0012);}
 if(uK<13.5)return (n2(s.xz*16.+uT)-.5)*.0011;
 if(uK<14.5)return fb3(s*vec3(120.,34.,120.)+uSeed)*.0014;
 if(uK<15.5)return fb3(s*85.+uSeed)*.0055+n3(s*620.)*.0011*fine(.0018);
 if(uK<16.5){float v=abs(vC.y-.5);float rib=1.-smoothstep(.0,.03,v);float side=abs(fract((vC.x+v*.55)*11.)-.5);return rib*.0010-(1.-smoothstep(.0,.12,side))*.0006+n3(s*300.)*.0003;}
 {vec2 q=vC.xy*uWv.xy;float a=sin(q.x*6.2832)*sin(q.y*6.2832);return a*.00025*fine(.0012)+fb2(vC.xy*vec2(6.,9.)+uSeed)*.006;}
}
vec3 env(vec3 r){float y=r.y;vec3 c=mix(uHor,uTop,smoothstep(-.02,.6,y))*uSkyLevel;return mix(uSkyCol*uL116G*uSkyLevel*.35,c,smoothstep(-.12,.06,y));}
float ggx(float nh,float a){float a2=a*a,d=nh*nh*(a2-1.)+1.;return a2/(3.1416*d*d+1e-6);}
void main(){
 vec3 V=normalize(uCam-vL116W),No=normalize(vN);mat3 R3=mat3(normalize(uM[0].xyz),normalize(uM[1].xyz),normalize(uM[2].xyz));float us=length(uM[1].xyz);px=vD*uPx/us;
 vec3 Ng=normalize(R3*No);if(dot(Ng,V)<0.){Ng=-Ng;No=-No;}
 vec3 P0=vO,alb=vC*uTint,F0=vec3(.04);float rough=uMp.x,bump=uMp.y,wet=uMp.w,h=0.,sp=1.,ao=1.,thru=0.,foam=0.;vec3 add=vec3(0.);vec3 T=vec3(0.);
 /* the lean of the relief, by looking a hair to each side */
 vec3 no=No;if(uK>.5&&bump>0.){float e=max(.00025,px*.8);vec3 t1=normalize(abs(No.y)<.9?cross(No,vec3(0.,1.,0.)):cross(No,vec3(1.,0.,0.))),t2=cross(No,t1);h=hgt(P0);float a=hgt(P0+t1*e),b=hgt(P0+t2*e);no=normalize(No-(t1*(a-h)+t2*(b-h))/e*bump);}
 vec3 n=normalize(R3*no);
 if(uK<.5){}
 else if(uK<1.5){float s;alb=sandC(P0.xz,s)*uTint;float w=wet*(.6+.4*n2(P0.xz*5.+uSeed));alb*=1.-.45*w;rough=mix(.8,.46,w);sp=.35+.5*w+s*2.;}
 else if(uK<2.5){vec2 q=shp(P0.xz);float s;vec2 at=P0.xz;float d=q.x*uSi.x;
  if(d>0.){/* under water: the bed seen through moving glass */float e=.002;float w0=wave(at,d),wx=wave(at+vec2(e,0.),d),wz=wave(at+vec2(0.,e),d);vec3 wn=normalize(vec3(-(wx-w0)/e,1.,-(wz-w0)/e));vec3 rv=refract(-V,wn,.75);vec2 b=at+rv.xz/max(.3,-rv.y)*d;
   vec3 bed=sandC(b,s);/* rounded stones on the bed */vec3 c=vo2(b*24.+n2(b*50.)*.25);float st=smoothstep(.02,.18,c.y-c.x)*step(.45,c.z);bed=mix(bed*1.5,vec3(.10,.095,.075)*(.5+c.z*1.3)*(.7+.6*n2(b*120.)),st*.8);
   vec2 cp=b*24.;cp+=vec2(n2(b*15.+uT*.3),n2(b*15.+5.-uT*.3))*1.7;vec3 k1=vo2(cp);vec3 k2=vo2(cp*1.73+4.);float ca=pow(1.-smoothstep(0.,.42,k1.y-k1.x),2.)*1.3+pow(1.-smoothstep(0.,.36,k2.y-k2.x),2.)*.7;ca*=smoothstep(0.,.05,d);
   vec3 lit=bed*(1.1+ca*uSi.y*2.2);vec3 through=exp(-d*vec3(9.,2.0,1.7)*uSi.z);alb=lit*through+uC3*0.+vec3(.0015,.021,.025)*(1.-exp(-d*7.*uSi.z))*(1.+ca*.5);n=normalize(R3*wn);rough=.05;sp=2.2;wet=1.;F0=vec3(.021);}
  else{alb=sandC(at,s);float w=wet*(1.-smoothstep(.0,.55,-q.x)*.45);alb*=1.-.45*w;float film=1.-smoothstep(.0,.10,-q.x);rough=mix(mix(.8,.46,w),.15,film);n=normalize(mix(n,Ng,film*.7));sp=.35+.5*w+s*2.+film*.9;}
  /* foam: a broken bright line where the water ends, and lace trailing behind it */
  {float line=q.x+(n2(at*95.)-.5)*.011;float edge=smoothstep(-.005,.0,line)*(1.-smoothstep(.007,.024,line));vec2 lp=at*vec2(74.);lp+=vec2(n2(at*52.),n2(at*52.+8.))*1.5;vec3 c=vo2(lp),c1=vo2(lp*2.3+3.),c2=vo2(at*620.);float hole=min(c.y-c.x,(c1.y-c1.x)*1.5);float lace=1.-smoothstep(.05,.20,hole);float far=smoothstep(-.004,.006,q.x)*(1.-smoothstep(.016,.034+.07*n2(at*12.+uSeed),q.x));float patchy=smoothstep(.36,.62,n2(at*17.+2.+uSeed)+.22*(1.-smoothstep(0.,.04,q.x)));
   float second=smoothstep(.066,.074,q.x+(n2(at*21.)-.5)*.04)*(1.-smoothstep(.08,.10,q.x))*patchy*.5;
   foam=clamp(max(edge*(.55+.45*lace)*smoothstep(.16,.5,n2(at*34.+uSeed)+.3),lace*max(far*patchy,second)*.95),0.,1.);float bub=(.62+.5*smoothstep(.0,.5,c2.x));foam*=smoothstep(.0,.35,foam);
   alb=mix(alb,vec3(.74,.78,.80)*bub,foam);rough=mix(rough,.55,foam);sp=mix(sp,.6,foam);n=normalize(mix(n,normalize(Ng+vec3((c2.x-.4)*.8,0.,(c.x-.4)*.5)),foam*.7));}}
 else if(uK<3.5){float a=fb3(P0*uMp.z*30.+uSeed),b=n3(P0*uMp.z*300.);alb=mix(uC1,uC2,smoothstep(.35,.7,a))*(.7+.6*b)*uTint;alb=mix(alb,uC3,smoothstep(.72,.78,n3(P0*uMp.z*vec3(24.,70.,24.)+uSeed*3.))*.35);alb*=1.-.4*wet;rough=mix(rough,.13,wet);sp=mix(1.,1.5,wet);if(wet>.5)n=normalize(mix(n,Ng,.62));}
 else if(uK<4.5){T=normalize(R3*(vC*2.-1.));vec3 t=normalize(vC*2.-1.),q=P0-t*dot(P0,t)*.985;float a=n3(q*2600.*uMp.z),b=n3(q*700.*uMp.z);alb=mix(uC1,uC2,a*.75)*(.55+.9*b)*uTint;alb=mix(alb,uC3,step(.93,a)*.3);}
 else if(uK<5.5){float up;vec2 id,q;float w=weaveH(vC.xy,up,id,q);float r=h2(id+uSeed);alb=uC1*(.62+.7*r);float v=vC.y;/* a band with a figure in it, if one is asked for: uSh = from, to, how many, which figure */
  if(uSh.y>uSh.x&&v>uSh.x&&v<uSh.y){float k=(v-uSh.x)/(uSh.y-uSh.x);alb=uC2*(.7+.5*r);float x=abs(fract(vC.x*uSh.z)-.5)*2.,y=abs(k-.5)*2.;float dia=x+y*1.15;if(uSh.w>.5?(dia<.9&&dia>.42||dia<.18):dia<.8)alb=uC3*(.75+.5*r);}
  vec2 g=up>.5?vec2(q.y,q.x):q;alb*=.72+.5*n2(vec2(g.x*18.+id.x*5.,g.y*1.5+id.y*3.));ao=smoothstep(.0,.75,w)*.75+.25;alb*=uTint;}
 else if(uK<6.5){float k=smoothstep(.001,.017,h);alb=mix(uC2,uC1*(.6+.9*fb3(P0*uMp.z*vec3(50.,18.,50.))),k);float m=smoothstep(.52,.72,fb3(P0*uMp.z*7.+uSeed))*k;alb=mix(alb,uC3*(.6+.8*n3(P0*uMp.z*240.)),m*uSi.x);alb=mix(alb,vec3(.30,.32,.27)*(.7+.5*n3(P0*uMp.z*150.)),smoothstep(.66,.72,fb3(P0*uMp.z*13.+40.+uSeed))*k*uSi.y);ao=.35+.65*k;alb*=uTint;}
 else if(uK<7.5){float a=fb3(P0*uMp.z*26.+uSeed),top=smoothstep(.25,.7,a);vec3 crust=mix(uC1,uC1*vec3(.55,.42,.32),top);crust=mix(crust,uC3,smoothstep(.62,.76,fb3(P0*uMp.z*15.+9.))*.8);crust=mix(crust,vec3(.74,.66,.54),smoothstep(.55,.72,fb3(P0*uMp.z*60.+3.))*uSi.x);vec3 in1=uC2*(.75+.4*n3(P0*uMp.z*70.))*(1.+h*95.);alb=mix(crust,in1,vC.z)*uTint;rough=mix(rough,.95,vC.z);thru=vC.z*.35;}
 else if(uK<8.5){float a=fb3(P0*uMp.z*vec3(22.,70.,22.)+uSeed);alb=mix(uC1,uC2,smoothstep(.4,.7,a))*(.8+.4*n3(P0*uMp.z*260.));alb=mix(alb,uC2*.4,smoothstep(.55,.75,fb3(P0*uMp.z*9.+6.))*uSi.x);alb=mix(alb,uC3,step(.86,n3(P0*uMp.z*420.))*.5);alb*=uTint;}
 else if(uK<9.5){float r=length(P0.xz*uMp.z+(n3(P0*uMp.z*vec3(5.,1.5,5.))-.5)*.03);float g=.5+.5*sin(r*620.+fb3(P0*uMp.z*vec3(9.,1.5,9.))*7.);alb=mix(uC2,uC1,g)*(.7+.6*n3(P0*uMp.z*vec3(500.,14.,500.)));alb=mix(alb,uC3,step(.9,n3(P0*uMp.z*vec3(300.,10.,300.)))*.3)*uTint;}
 else if(uK<10.5){float a=fb3(P0*uMp.z*vec3(40.,18.,40.)+uSeed);alb=mix(uC1,uC2,smoothstep(.42,.75,a)*.8);alb=mix(alb,uC3,smoothstep(.62,.7,n3(P0*uMp.z*vec3(260.,40.,260.)))*.55);alb*=vC*uTint;thru=.12;}
 else if(uK<11.5){float a=fb3(P0*uMp.z*38.+uSeed);F0=mix(uC1,uC2,smoothstep(.5,.75,a)*uSi.x)*vC*uTint;alb=F0*.06;rough=mix(rough,.6,smoothstep(.5,.75,a)*uSi.x);}
 else if(uK<12.5){float a=n3(P0*uMp.z*vec3(9.,9.,4.)+uSeed),b=n3(P0*uMp.z*vec3(620.,620.,80.));alb=mix(uC1,uC2,smoothstep(.45,.6,a));alb=mix(alb,uC3,smoothstep(.68,.76,n3(P0*uMp.z*6.+uSeed*2.)));alb*=(.55+.8*b)*uTint;ao=.5+.5*b;}
 else if(uK<13.5){alb=uC1*uTint;sp=1.6;F0=vec3(.02);thru=.2;}
 else if(uK<14.5){float a=n3(P0*uMp.z*vec3(150.,26.,150.)+uSeed);alb=mix(uC1,uC2,smoothstep(.45,.9,a));float bloom=smoothstep(.35,.7,fb3(P0*uMp.z*34.+2.));alb=mix(alb,uC3,bloom*.32)*uTint;rough=mix(rough,.75,bloom);thru=.1;}
 else if(uK<15.5){float a=fb3(P0*uMp.z*70.+uSeed),b=n3(P0*uMp.z*700.);alb=mix(uC1,uC2,smoothstep(.3,.7,a))*(.72+.5*b);alb=mix(alb,uC3,step(.86,b)*.5)*uTint;ao=.6+.8*(h-.0015)/.005;ao=clamp(ao,.35,1.);}
 else if(uK<16.5){float v=abs(vC.y-.5),rib=1.-smoothstep(.0,.035,v);float a=fb3(P0*uMp.z*30.+uSeed);alb=mix(uC1,uC2,a);alb=mix(alb,uC3,rib*.6);float side=abs(fract((vC.x+v*.55)*11.)-.5);alb=mix(alb,uC3,(1.-smoothstep(0.,.1,side))*.3);alb*=uTint;thru=.45;}
 else{float a=fb2(vC.xy*vec2(14.,20.)+uSeed),b=n2(vC.xy*uWv.xy*vec2(1.,.5));alb=mix(uC1,uC2,a)*(.7+.6*b)*uTint;}
 vec3 L=uL116D,C=uSkyCol*uL116C*uSkyLevel*uSunF;float up=clamp(n.y*.5+.5,0.,1.);float sh=uL116On>.5?l116sh(vL116W+L*.004,Ng):1.;
 /* the shade of the bodies on it: how much of the sky each limb hides */
 float oc=1.;vec3 cdir=vec3(0.);for(int i=0;i<12;i++){if(float(i)>=uNC)break;vec3 a=uCa[i].xyz,b=uCb[i].xyz,ab=b-a;float t=clamp(dot(vL116W-a,ab)/max(dot(ab,ab),1e-6),0.,1.);vec3 d=a+ab*t-vL116W;float dd=length(d),r=uCa[i].w;float k=max(0.,dot(n,d/max(dd,1e-4))*.75+.25)*min(1.,r*r/(dd*dd));oc*=1.-uCb[i].w*k;}
 vec3 amb=max(uSkyCol*mix(uL116G,uL116F,up)*uSkyLevel*uSunF,mix(vec3(.64,.62,.58),vec3(.82,.9,1.06),up)*uAmb)*ao*oc;
 float a2=max(.045,rough*rough),nl=dot(n,L),nv=max(dot(n,V),.02);vec3 H=normalize(L+V);float df=thru>0.?clamp((nl+thru)/(1.+thru),0.,1.)/(1.+thru):max(nl,0.);
 vec3 lit=amb+C*df*sh*mix(1.,ao,.4);vec3 gl=vec3(0.);
 if(uK>3.5&&uK<4.5){/* a strand: it shines across its length */float th=dot(T,H),tl=dot(T,L);float s1=pow(max(0.,1.-th*th),90.),s2=pow(max(0.,1.-pow(dot(T,normalize(H+n*.12)),2.)),24.);lit=amb+C*(.25+.75*sqrt(max(0.,1.-tl*tl)))*max(0.,nl*.7+.3)*sh;gl+=C*(s1*.10+s2*.09*(alb/max(max(alb.r,alb.g),.01)))*sh*max(0.,nl*.6+.4)*(1.+wet*2.);vec3 r=reflect(-V,n);gl+=env(r)*.025*(1.+wet*2.)*oc;}
 else{float d=min(ggx(max(dot(n,H),0.),a2),60.);vec3 f=F0+(1.-F0)*pow(1.-max(dot(V,H),0.),5.);float k=(rough+1.)*(rough+1.)*.125,g=1./((max(nl,0.)*(1.-k)+k)*(nv*(1.-k)+k)*4.);gl+=C*f*d*g*max(nl,0.)*sh*sp*2.2;vec3 r=reflect(-V,n);vec3 fe=F0+(max(vec3(1.-rough),F0)-F0)*pow(1.-nv,5.);/* a wide soft light, as wide as the shot says, seen in what is wet */float box=smoothstep(uSi.w>-1.?.80:.80,.985,dot(r,L))*(1.-rough);gl+=(env(r)*oc*ao+C*box*.9*sh)*fe*sp*(1.-rough*.6);}
 /* the lamps */
 for(int i=0;i<${L116.NL};i++){vec4 p=uL116PL[i];if(p.w>0.){vec3 d=p.xyz-vL116W;float r2=dot(d,d),R2=p.w*p.w;if(r2<R2){float a=1.-r2/R2,iq=inversesqrt(r2+.0001);a*=a*3.4*iq/(1.75*iq+1.);vec3 l=d*iq;float q=dot(n,l);float dn=clamp((q+thru+.03)/(1.03+thru),0.,1.);float o1=1.;for(int j=0;j<12;j++){if(float(j)>=uNC)break;vec3 ca=uCa[j].xyz,cb=uCb[j].xyz;/* a limb between lamp and thing */vec3 u=d,v=cb-ca,w=vL116W-ca;float A=dot(u,u),B=dot(u,v),Cc=dot(v,v),D=dot(u,w),E=dot(v,w),den=A*Cc-B*B;float s1=den<1e-7?0.:clamp((B*E-Cc*D)/den,0.,1.),t1=clamp((B*s1+E)/max(Cc,1e-6),0.,1.);s1=clamp((B*t1-D)/A,0.,1.);float m=length(w+u*s1-v*t1),r=uCa[j].w;if(s1>.02&&s1<.97)o1*=smoothstep(r*.62,r*1.12+s1*.06,m);}
  vec3 c=uL116PC[i].rgb*a*o1;lit+=c*(uK>3.5&&uK<4.5?(.3+.7*sqrt(max(0.,1.-pow(dot(T,l),2.))))*max(0.,q*.7+.3):dn)*mix(1.,ao,.5);vec3 Hh=normalize(l+V);if(uK>3.5&&uK<4.5)gl+=c*pow(max(0.,1.-pow(dot(T,Hh),2.)),60.)*.10*max(0.,q*.6+.4);else{vec3 f=F0+(1.-F0)*pow(1.-max(dot(V,Hh),0.),5.);gl+=c*f*min(ggx(max(dot(n,Hh),0.),max(a2,.01)),40.)*max(q,0.)*.5*sp;}}}}
 vec3 c=mix(alb*lit,alb*1.25,uEm)+gl;gl_FragColor=vec4(post(c,vD),uA);}`;
  function prog() { if (Q.prog) return Q.prog; try { const p = L116.mk0(VS, FS()); p.l116 = true; L116.progs.push(p); Q.prog = p; Q.fresh = 2; } catch (e) { Q.err = String(e && e.message || e).slice(0, 700); Q.prog = { bad: 1 }; } return Q.prog; }

  /* ---------- shapes ---------- */
  const lerp = (a, b, t) => a + (b - a) * t, sm = (a, b, x) => { x = max(0, min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, rnd = n => { const s = sin(n * 127.1 + 11.7) * 43758.5453; return s - floor(s); }, C3 = v => v == null ? [1, 1, 1] : v;
  const vn = (x, y, z) => { const i = floor(x), j = floor(y), k = floor(z), f = x - i, g = y - j, h = z - k, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), w = h * h * (3 - 2 * h), H = (a, b, c) => rnd(a * 1.13 + b * 57.31 + c * 113.7); return lerp(lerp(lerp(H(i, j, k), H(i + 1, j, k), u), lerp(H(i, j + 1, k), H(i + 1, j + 1, k), u), v), lerp(lerp(H(i, j, k + 1), H(i + 1, j, k + 1), u), lerp(H(i, j + 1, k + 1), H(i + 1, j + 1, k + 1), u), v), w); };
  const fb = (x, y, z, n) => { let a = .5, s = 0; for (let i = 0; i < (n || 4); i++) { s += a * vn(x, y, z); x = x * 2.03 + 5.1; y = y * 2.03 + 1.7; z = z * 2.03 + 9.2; a *= .5; } return s; };
  /* a surface from f(u, v) -> [x, y, z], with smooth normals; col(u, v, p) -> what goes into the colour of a corner */
  function surf(d, nu, nv, f, col, flip) {
    const W = nu + 1, P = new Array(W * (nv + 1)), N = [], C = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv, p = P[j * W + i] = f(u, v); C[j * W + i] = col ? col(u, v, p) : [1, 1, 1]; }
    const e = 1e-3; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv, a = f(u - e, v), b = f(u + e, v), c = f(u, v - e), g = f(u, v + e), x1 = b[0] - a[0], y1 = b[1] - a[1], z1 = b[2] - a[2], x2 = g[0] - c[0], y2 = g[1] - c[1], z2 = g[2] - c[2]; let x = y1 * z2 - z1 * y2, y = z1 * x2 - x1 * z2, z = x1 * y2 - y1 * x2, l = hypot(x, y, z); if (l < 1e-14) { const q = P[j * W + i]; x = q[0]; y = q[1]; z = q[2]; l = hypot(x, y, z) || 1; } if (flip) l = -l; N[j * W + i] = [x / l, y / l, z / l]; }
    const V = i => { const p = P[i], n = N[i], c = C[i]; d.push(p[0], p[1], p[2], n[0], n[1], n[2], c[0], c[1], c[2]); }; for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * W + i, b = a + 1, c = a + W, g = c + 1; V(a); V(c); V(b); V(b); V(c); V(g); } return d; }
  const cat = (p, t) => { const n = p.length - 1, x = max(0, min(n - 1e-6, t * n)), i = floor(x), f = x - i, a = p[max(0, i - 1)], b = p[i], c = p[min(n, i + 1)], e = p[min(n, i + 2)], o = []; for (let k = 0; k < b.length; k++) o.push(.5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - e[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + e[k]) * f * f * f)); return o; };
  /* a round thread along at(t): r(t) its half width; the way it runs goes into the colour, for hair */
  function thread(d, at, r, n, seg, uv, flat) {
    let U = null; const R = [], e = 1e-4; for (let i = 0; i <= n; i++) { const t = i / n, p = at(t), a = at(max(0, t - e)), b = at(min(1, t + e)); let T = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = hypot(...T) || 1; T = T.map(v => v / l); if (!U) U = abs(T[1]) < .9 ? [0, 1, 0] : [1, 0, 0]; let q = U[0] * T[0] + U[1] * T[1] + U[2] * T[2]; U = U.map((v, k) => v - T[k] * q); l = hypot(...U) || 1; U = U.map(v => v / l); const V = [T[1] * U[2] - T[2] * U[1], T[2] * U[0] - T[0] * U[2], T[0] * U[1] - T[1] * U[0]]; R.push([p, T, U, V, typeof r === 'function' ? r(t) : r]); }
    const pt = (i, j) => { const [p, T, U, V, w] = R[i], a = j / seg * 2 * PI, c = cos(a), s = sin(a) * (flat || 1); return [p[0] + (U[0] * c + V[0] * s) * w, p[1] + (U[1] * c + V[1] * s) * w, p[2] + (U[2] * c + V[2] * s) * w, U[0] * c + V[0] * s / (flat || 1), U[1] * c + V[1] * s / (flat || 1), U[2] * c + V[2] * s / (flat || 1), ...(uv ? [i / n, j / seg, 0] : [T[0] * .5 + .5, T[1] * .5 + .5, T[2] * .5 + .5])]; };
    for (let i = 0; i < n; i++) for (let j = 0; j < seg; j++) { const a = pt(i, j), b = pt(i + 1, j), c = pt(i, j + 1), g = pt(i + 1, j + 1); d.push(...a, ...b, ...c, ...c, ...b, ...g); } return d; }
  /* three strands, each going over and under: a plait along at(t), w wide; side(t) and out(t) say which way it lies flat */
  function plait(d, at, side, out, w, turns, n, k) { const s0 = k || 3; for (let s = 0; s < s0; s++) { const A = s / s0 * 2 * PI, f = t => { const a = t * turns * 2 * PI + A, x = sin(a) * w * .345, y = sin(2 * a) * w * .115, p = at(t), u = side(t), v = out(t); return [p[0] + u[0] * x + v[0] * y, p[1] + u[1] * x + v[1] * y, p[2] + u[2] * x + v[2] * y]; }; thread(d, f, w * .205, n, 9); } return d; }
  const G = Q.shapes = {
    /* a piece of ground. w wide, d deep, n cells along; amp how uneven; dents [{ p: [x, z], r, h }]; prints [{ p, yaw, l: left, h: how deep, s }] of bare feet; tilt: how much it falls a metre toward each side */
    sheet(q) { const w = q.w || 1.4, D = q.d || 1.1, n = q.n || 90, m = Math.round(n * D / w), amp = q.amp ?? .012, sd = q.seed || 1, ti = q.tilt || [0, 0], dents = q.dents || [], pr = (q.prints || []).map(foot); const y = (x, z) => { let h = (fb(x * 3.1 + sd, 0, z * 3.1, 3) - .45) * amp + x * ti[0] + z * ti[1]; for (const e of dents) { const a = hypot(x - e.p[0], z - e.p[1]) / e.r; if (a < 2.4) h += e.h * Math.exp(-a * a * 1.6); } for (const f of pr) h += f(x, z); return h; };
      return surf([], n, m, (u, v) => { const x = (u - .5) * w, z = (v - .5) * D; return [x, y(x, z), z]; }, null, false); },
    pebble(q) { const r = q.r || [.03, .018, .024], sd = q.seed || 1, a = q.amp ?? .12, e = q.sq || 1; return surf([], q.n || 40, (q.n || 40) >> 1, (u, v) => { const t = u * 2 * PI, p = v * PI, sp = sin(p), x = sp * cos(t), y = cos(p), z = sp * sin(t), k = 1 + (fb(x * 1.3 + sd, y * 1.3 + 3, z * 1.3, 3) - .45) * a * 2, s = f => Math.sign(f) * abs(f) ** e; return [s(x) * r[0] * k, s(y) * r[1] * k, s(z) * r[2] * k]; }, null, true); },
    tube(q) { const p = q.pts, r = q.r || .01; return thread([], t => cat(p, t), Array.isArray(r) ? t => cat(r.map(v => [v]), t)[0] : r, q.n || p.length * 10, q.seg || 12, q.uv); },
    ribbon(q) { const p = q.pts, w = q.w || .02, sd = q.seed || 1; return surf([], q.n || 60, 6, (u, v) => { const a = cat(p, u), b = cat(p, min(1, u + .01)), c = cat(p, max(0, u - .01)); let x = b[2] - c[2], z = -(b[0] - c[0]); const l = hypot(x, z) || 1, k = (v - .5) * w * (.35 + .65 * sin(min(1, u * 1.02) * PI) ** .5); return [a[0] + x / l * k, a[1] + (fb(u * 9 + sd, v * 2, 0, 2) - .3) * w * .5 * (q.wave ?? 1), a[2] + z / l * k]; }, (u, v) => [u, v, 0]); },
    drape(q) { const g = q.net, m = g.length, uv = q.uv || [1, 1]; return surf([], q.nu || 60, q.nv || 40, (u, v) => cat(g.map(r => cat(r, max(0, min(1, u)))), max(0, min(1, v))), (u, v) => [u * uv[0], v * uv[1], 0], q.flip); },
    lathe(q) { const p = q.prof, sd = q.seed || 1, a = q.amp ?? .01; return surf([], q.n || 64, q.m || p.length * 8, (u, v) => { const t = u * 2 * PI, c = cat(p, v), k = 1 + (vn(cos(t) * 1.4 + sd, v * 3, sin(t) * 1.4) - .5) * a * 2; return [cos(t) * c[0] * k, c[1] + (vn(cos(t) * 2 + sd, 4, sin(t) * 2) - .5) * a * c[0], sin(t) * c[0] * k]; }, q.uv ? (u, v) => [u * q.uv[0], v * q.uv[1], 0] : null, q.flip !== false); },
    /* loose ends of thread round an edge: n of them, len long, at height y of a ring rx by rz (or along pts) */
    fringe(q) { const o = [], n = q.n || 160, L = q.len || .02, w = q.w || .0009, rx = q.rx || .04, rz = q.rz || rx, dn = q.d || [0, -1, 0], sd = q.seed || 1; for (let i = 0; i < n; i++) { const t = (i + rnd(i + sd) * .8) / n, a = t * 2 * PI, l = L * (.55 + .7 * rnd(i * 3.3 + sd)), b = q.pts ? cat(q.pts, t) : [cos(a) * rx, q.y || 0, sin(a) * rz], k = [(rnd(i * 5.1 + sd) - .5) * .7, (rnd(i * 6.7 + sd) - .5) * .5, (rnd(i * 8.9 + sd) - .5) * .7], c = (rnd(i * 2.9) - .5) * .8; thread(o, s => [b[0] + (dn[0] + k[0]) * l * s + c * l * s * s * .4, b[1] + (dn[1] + k[1]) * l * s, b[2] + (dn[2] + k[2]) * l * s - c * l * s * s * .3], s => w * (1.1 - s * .6), 4, 4); } return o; },
    trunk(q) { const h = q.h || 4, a = q.r0 || .3, b = q.r1 || .22, sd = q.seed || 1, lean = q.lean || [0, 0]; return surf([], q.n || 90, q.m || 120, (u, v) => { const t = u * 2 * PI, y = v * h, r = lerp(a, b, v) * (1 + (q.root ?? .5) * Math.exp(-y * 3.2) * (.6 + .5 * cos(t * 5 + sd))) * (1 + (fb(cos(t) * 1.6 + sd, y * .9, sin(t) * 1.6, 3) - .45) * (q.amp ?? .22)); return [cos(t) * r + lean[0] * v * v, y, sin(t) * r + lean[1] * v * v]; }, null, true); },
    /* a plait wound round a limb that hangs along -y: y0 to y1 up from the joint, turns, rx and rz the limb there (one number, or a list along the way), c its middle, w the plait's width */
    coil(q) { const n = q.turns || 5, y0 = q.y0 ?? .03, y1 = q.y1 ?? .13, A = v => Array.isArray(v) ? t => cat(v.map(x => [x]), t)[0] : () => v, rx = A(q.rx || .028), rz = A(q.rz || .022), cx = q.c || [0, 0], w = q.w || .011, from = (q.from || 0) * PI / 180, ti = q.tilt || [0, 0], a = t => from + t * n * 2 * PI, at = t => { const k = a(t), c = cos(k), s = sin(k), X = (rx(t) + w * .24) * c, Z = (rz(t) + w * .24) * s; return [cx[0] + X, lerp(y0, y1, t) + X * ti[0] + Z * ti[1] + (vn(t * n * 2.1, 3, 1) - .5) * .004, cx[1] + Z]; };
      const nor = t => { const k = a(t), x = cos(k) / rx(t), z = sin(k) / rz(t), l = hypot(x, z); return [x / l, 0, z / l]; }, sd = t => { const k = n * 2 * PI, l = 1; return [ti[0] * 0, l, 0]; }; const L = n * 2 * PI * (rx(.5) + rz(.5)) / 2, d = plait([], at, sd, nor, w, L / (w * 1.75), Math.round(L / w * 16)); return d; },
    plait(q) { const p = q.pts, w = q.w || .012, up = q.up || [0, 1, 0]; const at = t => cat(p, t), T = t => { const a = at(max(0, t - .01)), b = at(min(1, t + .01)), v = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = hypot(...v) || 1; return v.map(x => x / l); }, side = t => { const v = T(t), s = [v[1] * up[2] - v[2] * up[1], v[2] * up[0] - v[0] * up[2], v[0] * up[1] - v[1] * up[0]], l = hypot(...s) || 1; return s.map(x => x / l); }; let L = 0; for (let i = 0; i < 40; i++) { const a = at(i / 40), b = at((i + 1) / 40); L += hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); } return plait([], at, side, () => up, w, L / (w * 1.75), Math.round(L / w * 16)); },
    /* the loose end of it: hairs from one point along d, spreading */
    tassel(q) { const o = [], n = q.n || 110, L = q.len || .05, dir = q.d || [0, -1, 0], sp = q.spread ?? .35, dr = q.drop ?? .2, r0 = q.r0 ?? .003, sd = q.seed || 1; for (let i = 0; i < n; i++) { const a = rnd(i + sd) * 2 * PI, k = sqrt(rnd(i * 3.1 + sd)), l = L * (.62 + .5 * rnd(i * 7.7 + sd)), e = [dir[0] + cos(a) * k * sp, dir[1] + (rnd(i * 5.3) - .5) * sp * (q.flat ?? 1), dir[2] + sin(a) * k * sp], b = [cos(a) * k * r0, (rnd(i * 9.1) - .5) * r0, sin(a) * k * r0], w = (rnd(i * 2.3) - .5) * .5 + (q.curl || 0); thread(o, t => [b[0] + e[0] * l * t + w * l * t * t * .4, b[1] + e[1] * l * t - dr * l * t * t, b[2] + e[2] * l * t - w * l * t * t * .3], t => (q.w || .00055) * (1.05 - t * .8), 7, 4); } return o; },
    /* a cord round a limb: loops of two threads laid together, and the knot */
    cord(q) { const o = [], w = q.w || .004, rx = q.rx || .028, rz = q.rz || .022, L = q.loops || 2, K = (q.at || 0) * PI / 180; for (let l = 0; l < L; l++) for (let s = 0; s < 2; s++) thread(o, t => { const a = K + t * 2 * PI, tw = t * 46 + s * PI, k = w * .42, sp = sin(t * PI) ** .5 * (l - (L - 1) / 2) * w * (q.gap ?? 2.6); return [cos(a) * (rx + w * .5 + cos(tw) * k), (q.y || 0) + sp + sin(tw) * k + sin(a + 1) * .002, sin(a) * (rz + w * .5 + cos(tw) * k)]; }, w * .5, 260, 8);
      const kx = cos(K) * (rx + w), kz = sin(K) * (rz + w), tx = -sin(K), tz = cos(K), nx = cos(K), nz = sin(K), kn = (f, m) => thread(o, t => { const [a, b, c] = f(t); return [kx + tx * a + nx * c, (q.y || 0) + b, kz + tz * a + nz * c]; }, w * .48, m, 8), z = w * 2.1; for (let i = 0; i < 2; i++) kn(t => { const a = t * 2 * PI + i * PI; return [sin(a) * z * 1.15, sin(2 * a) * z * .75, cos(3 * a) * w * .55 + w * .3]; }, 90); kn(t => { const a = t * 2 * PI; return [cos(a) * z * .72, sin(a) * z * .85, sin(2 * a) * w * .5 + w * .35]; }, 70); return o; },
    ball(q) { return G.pebble(Object.assign({ r: [.03, .03, .03], amp: .05 }, q)); }
  };
  /* one print of a bare foot: the heel, the outer edge, the ball and five toes, pressed in, with a low rim round it */
  function foot(f) { const y = (f.yaw || 0) * PI / 180, c = cos(y), s = sin(y), L = f.l ? -1 : 1, k = f.s || 1, h = f.h ?? .018, B = [[0, .095, .031, 1], [.012, .055, .028, .8], [.018, .01, .027, .75], [.012, -.045, .036, .9], [-.018, -.06, .036, 1], [-.026, -.112, .017, 1], [-.006, -.121, .0115, .9], [.0105, -.117, .0105, .85], [.025, -.107, .010, .8], [.037, -.093, .009, .75]]; return (x, z) => { const X = (x - f.p[0]) / k, Z = (z - f.p[1]) / k, a = (c * X - s * Z) * L, b = s * X + c * Z; if (abs(a) > .12 || abs(b) > .2) return 0; let m = 0, r = 0; for (const e of B) { const d = hypot(a - e[0], b - e[1]) / e[2]; m = max(m, e[3] * (1 - sm(.72, 1.12, d))); r = max(r, 1 - sm(1.05, 1.55, d)); } return -h * m + h * .28 * r * (1 - min(1, m * 3)); }; }
  let used = 0; function made(g) { const key = '~' + JSON.stringify(g); let e = Q.made.get(key); if (!e) { const f = G[g.kind]; if (!f) return null; const d = f(g); e = { n: key, t: 0 }; c117Upload(key, d); Q.made.set(key, e); if (Q.made.size > 80) for (const [k, v] of Q.made) if (used - v.t > 400) { const m = C117.M[k]; if (m) gl.deleteBuffer(m.b); delete C117.M[k]; Q.made.delete(k); } } e.t = ++used; return key; }

  /* ---------- in the picture ---------- */
  const T3 = [0, 0, 0], MB = new Float32Array(16); Q.put = function (t) {
    const m = t.gen ? made(t.gen) : t.m; if (!m || !(C117.M[m] || C117_BUILD[m])) return; const r = t.r || [0, 0, 0], R = PI / 180, o = { tint: t.tint, em: t.em, a: t.a, cast: t.cast, matter: t.mat || (t.gen ? { k: 'plain' } : null), it: t }; let M;
    if (t.on) { const a = S.cast[S.who(t.on.who)], b = S.bones[t.on.bone] ?? 1; if (!a || !a.W[b * 16 + 15]) return; MB.set(a.W.subarray(b * 16, b * 16 + 16)); const p = t.p || T3; M = mM(MB, c117TRS(p[0], p[1], p[2], (r[1] || 0) * R, (r[0] || 0) * R, (r[2] || 0) * R, t.s || 1)); }
    else { const w = [0, 0, 0]; S.toWorld(w, t.p || T3); if (t.ground) w[1] = c117Gy(w[0], w[2]) + (t.p[1] || 0); M = c117TRS(w[0], w[1], w[2], S.o.yaw + (r[1] || 0) * R, (r[0] || 0) * R, (r[2] || 0) * R, t.s || 1); }
    c117Put(m, M, o); };
  /* limbs that shade what they lie on */
  const LIMBS = [[3, 4, .048], [4, 18, .042], [18, 19, .032], [5, 6, .048], [6, 20, .042], [20, 21, .032], [19, 29, .034], [19, 38, .030], [21, 44, .034], [21, 53, .030], [29, 31, .011], [32, 34, .011], [35, 37, .011], [38, 40, .010], [26, 28, .012], [44, 46, .011], [47, 49, .011], [50, 52, .011], [53, 55, .010], [41, 43, .012], [7, 8, .085], [8, 22, .06], [9, 10, .085], [10, 24, .06], [0, 1, .14], [22, 23, .04], [24, 25, .04], [13, 2, .08]];
  const CA = new Float32Array(48), CB = new Float32Array(48), PICK = []; function shades() { PICK.length = 0; const c = [0, 0, 0]; S.toWorld(c, S.shot.cam.at || (S.shot.key && S.shot.key.look) || T3); for (const a of S.cast) { if (a.p.off || a.p.noShade || !a.W[15]) continue; const W = a.W; for (const l of LIMBS) { const i = l[0] * 16 + 12, j = l[1] * 16 + 12, d = hypot((W[i] + W[j]) / 2 - c[0], (W[i + 1] + W[j + 1]) / 2 - c[1], (W[i + 2] + W[j + 2]) / 2 - c[2]) - l[2] * 3; PICK.push([d, W, i, j, l[2]]); } } PICK.sort((a, b) => a[0] - b[0]); const n = min(12, PICK.length); for (let k = 0; k < n; k++) { const [, W, i, j, r] = PICK[k]; for (let q = 0; q < 3; q++) { CA[k * 4 + q] = W[i + q]; CB[k * 4 + q] = W[j + q]; } CA[k * 4 + 3] = r; CB[k * 4 + 3] = .85; } return n; }
  Q.shades = shades;
  const ci = (g, u, v) => gl.uniform3f(u, v[0], v[1], v[2]);
  function draw(L, list) {
    const pr = prog(); if (!pr || pr.bad) return; const F = HU.frame || L || {}, u = pr.u, sk = (L && L.sk) || F.sk || skyState(); gl.useProgram(pr.p); enableAttrs(pr.a.aPos, pr.a.aNor, pr.a.aCol); gl.disable(gl.CULL_FACE); if (Q.fresh) { Q.fresh--; try { l116Camera(); gl.useProgram(pr.p); } catch (_) {} }
    gl.uniformMatrix4fv(u.uVP, false, mVP); gl.uniform3f(u.uCam, camEx, camEy, camEz); gl.uniform3fv(u.uSkyCol, sk.sc); gl.uniform1f(u.uSkyLevel, sk.lvl); gl.uniform3fv(u.uTop, sk.top); gl.uniform3fv(u.uHor, sk.hor); const st = C117.stage; setFogU(pr, (L && L.fogNear) || F.fogNear || 60, (L && L.fogFar) || F.fogFar || 160, (L && L.fogCol) || F.fogCol || sk.hor);
    const amb0 = (L && L.amb) != null ? L.amb : F.amb != null ? F.amb : .4; gl.uniform1f(u.uAmb, st && st.amb != null ? st.amb : amb0); gl.uniform1f(u.uSunF, st && st.sunF != null ? st.sunF : 1); gl.uniform1f(u.uPx, 2 / (mProj[5] * max(1, cv.height))); gl.uniform1f(u.uT, (performance.now() / 1000) % 600);
    const n = shades(); gl.uniform1f(u.uNC, n); gl.uniform4fv(u['uCa[0]'] || u.uCa, CA); gl.uniform4fv(u['uCb[0]'] || u.uCb, CB);
    for (const q of list) { const me = C117.M[q.m] || (c117Build(q.m) ? C117.M[q.m] : null); if (!me) continue; const m = q.matter, f = FIRST[m.k] || FIRST.plain, t = C3(q.tint), sh = m.shore, w = m.weave || [40, 40, 1, .0016], b = m.band; gl.uniform1f(u.uK, KIND[m.k] || 0); ci(gl, u.uTint, t); ci(gl, u.uC1, m.c || f[3] || [1, 1, 1]); ci(gl, u.uC2, m.c2 || f[4] || [1, 1, 1]); ci(gl, u.uC3, m.c3 || f[5] || [1, 1, 1]); gl.uniform4f(u.uMp, m.rough ?? f[0], m.bump ?? f[1], m.sc || 1, m.wet ?? f[2]); gl.uniform1f(u.uSeed, m.seed || 0); gl.uniform1f(u.uEm, q.em || 0); gl.uniform1f(u.uA, q.a == null ? 1 : q.a);
      if (sh) { const a = (sh.dir || 0) * PI / 180; gl.uniform4f(u.uSh, sh.p[0], sh.p[1], sin(a), -cos(a)); gl.uniform4f(u.uSi, sh.slope ?? .35, sh.ring ?? 1, sh.deep ?? 1, sh.rag ?? 1); } else { gl.uniform4f(u.uSh, b ? b[0] : 1, b ? b[1] : 0, b ? b[2] : 1, b ? b[3] || 0 : 0); const e = m.extra || [.6, .4, 0, 0]; gl.uniform4f(u.uSi, e[0], e[1] || 0, e[2] || 0, e[3] || 0); } gl.uniform4f(u.uWv, w[0], w[1], w[2], w[3]);
      gl.uniformMatrix4fv(u.uM, false, q.M); gl.bindBuffer(gl.ARRAY_BUFFER, me.b); gl.vertexAttribPointer(pr.a.aPos, 3, gl.FLOAT, false, 36, 0); gl.vertexAttribPointer(pr.a.aNor, 3, gl.FLOAT, false, 36, 12); gl.vertexAttribPointer(pr.a.aCol, 3, gl.FLOAT, false, 36, 24); gl.drawArrays(gl.TRIANGLES, 0, me.n); }
    try { restoreProgE(); } catch (_) {} }
  { const was = c117Draw; c117Draw = function (L) { if (Q.dead || !S.on || !C117.q.length || !C117.q.some(q => q.matter)) return was.apply(this, arguments); const all = C117.q, mine = all.filter(q => q.matter); C117.q = all.filter(q => !q.matter); try { was.apply(this, arguments); } finally { C117.q = all; } try { draw(L, mine); } catch (e) { if (!Q.err) Q.err = String(e && e.stack || e).slice(0, 500); } }; }
  return Q;
})();
/* ===================== [PHOTO MATTER 16] END ===================== */
