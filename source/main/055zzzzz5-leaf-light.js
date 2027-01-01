/* ===================== [LEAF LIGHT 16] BEGIN · owner claudeA =====================
   Jessie, 23 Dec 2026: "take a look at the plant brief ... and then you go off of that", and "We are going for realism. These plants
   literally need to reflect that. Make them look as realistic as you can."

   What it does: draws the plants of 055zzzzz4 with their own light, wind and seasons.
   - Light. Every leaf leans its own way (the form sheet of 055zzzzz3), so it catches the sun by itself; thin leaves let the sun through
     and glow yellow-green when you look toward it; waxy ones (laurel, palm, dragon tree) flash; the inside of a crown is dark because
     less sky gets in. Sun, sky, cast shadow, cloud shadow, firelight and mist are the ones the ground uses (031, 039), not a second set.
   - Bark. Relief from the bark tile: pine plates, a palm's leaf scars, the twisted grain of a sabina, moss on old laurels on the side
     that faces the trade wind, hollow faces and dark marks at the edges of a cardon, bleached grey wood on the dead.
   - Wind, by each plant's row in plant-life.js (PlantLifeRules.WIND, from the atlas). Gusts travel across the land with the real wind of
     the day (WEB16), so a bank of bracken or a field of barley bends in waves. A palm's fronds sweep and twist while its trunk stands; a
     pine's limbs ride slowly; heath shivers; a cardon does not move. Every branch keeps its own time, and after a gust it swings back late.
   - Seasons, through the 32 days of the Canary year. Spray by spray, not all in one night: tabaiba drops its leaves in the dry months and
     stands bare; heath whitens from late winter; laurel flowers in spring; fig and vine turn, fall and leaf again; bracken goes russet;
     grass follows the ground's own dryness (G119.dry).
   - Shadows. A plant now casts the shape of its leaves, at the age and size you see, and the shadow moves with it.

   Cost: two short passes, wood first and then leaves, one buffer of places a frame, nothing made new per frame. Performance quality uses
   the half-size sheet, one shadow tap and no form sheet.
   Sources: docs/PLANTS.md ("How the shapes were measured", "How they move"). [G] the numbers that turn a gust into centimetres. */
const LW16 = { on: true, ready: false, err: null, miss: [], pool: new Float32Array(12 * 1024), buf: null, nm: [], off: [], cnt: [], n: 0, bark: null, leaf: null, so: null, sl: null, t: 0, wind: .4, wx: -.7071, wz: .7071, y: 0, st: { inst: 0, tris: 0, shade: 0 }, view: [], sview: [], palms: new Map() };
const dull16 = (c, k) => { const m = c[0] * .3 + c[1] * .59 + c[2] * .11; return [m + (c[0] - m) * k, m + (c[1] - m) * k, m + (c[2] - m) * k]; };
const hx16 = (h, k) => { const n = parseInt(h.slice(1), 16), f = v => (v / 255) * (v / 255) * (k || .86); return [f(n >> 16 & 255), f(n >> 8 & 255), f(n & 255)]; };

/* ---------- 1. what each plant is made of, and how it takes the wind and the year ---------- */
/* mv: stem, limbs and sprays, twist of a feathered leaf (m), flutter. ls: light let through, wax, how tight the flash, sheen against the sky.
   eg: 0 where a card is one blade and may be seen edge on (a card that is a whole spray fades out there); ln: how much of its own lean a leaf keeps; sp: how far the shadow is read toward the sun (m), so a spray does not shade itself */
const PLANT16 = {
  palm: { mv: [.05, 1, .1, .22], ls: [.75, .34, 20, .3], ln: .5, sp: .34, dry: '#C5AB75', bk: { s: [0, .16, .2, .64], a: '#5a5146', b: '#968c7b', r: .02 } },
  islpine: { g: 1.95, mv: [.9, 1.7, 0, .14], ls: [.5, .16, 26, .1], ln: .5, sp: .4, dry: '#B5A078', yg: '#A4B978', bk: { s: [1, 0, 0, 0], a: '#41342d', b: '#b09a89', r: .034, f: 1 } },
  dragon: { eg: 0, mv: [.3, 1.5, 0, .3], ls: [.45, .26, 24, .24], ln: .6, sp: .22, dry: '#B79A62', bk: { s: [0, .3, .7, 0], a: '#57514a', b: '#b0a799', r: .02 } },
  laurel: { mv: [.6, 1.6, 0, .28], ls: [.72, .55, 34, .34], ln: .62, sp: .34, dry: '#A58A4E', yg: '#9BAF63', bk: { s: [0, 0, 1, 0], a: '#454036', b: '#8b8272', r: .012, m: .9, k: -1 } },
  heath: { mv: [.8, 1.6, 0, .18], ls: [.42, .05, 14, .06], ln: .5, sp: .26, dry: '#8E7B52', yg: '#A9B77F', bk: { s: [.15, .85, 0, 0], a: '#453a32', b: '#93857a', r: .02, m: .35 } },
  sabina: { mv: [.3, 1.4, 0, .3], ls: [.25, .07, 16, .05], ln: .5, sp: .24, dry: '#7F6B45', bk: { s: [0, 1, 0, 0], a: '#4a423c', b: '#a59c90', r: .025 } },
  cardon: { mv: [1, 0, 0, 0], eg: -1, g: 1.3, ls: [0, .4, 26, .1], ln: .4, sp: .05, dry: '#C3B49C', bk: { s: [0, 0, 1, 0], a: '#6d7a58', b: '#99a37c', r: .003, k: 1 } },
  tabaiba: { g: 1.32, mv: [.3, 1.6, 0, .4], ls: [.34, .07, 14, .1], ln: .55, sp: .1, dry: '#C4AB88', bk: { s: [.08, .32, .6, 0], a: '#48433a', b: '#918876', r: .018 } },
  rush: { mv: [0, 2, 0, .3], ls: [.3, .14, 22, .06], ln: .45, sp: .08, dry: '#C5AF83', bk: { s: [0, 0, 1, 0], a: '#3F5840', b: '#6f8052', r: .002 } },
  bracken: { g: .98, mv: [.15, 1.1, .05, .3], ls: [.42, .05, 12, .1], ln: .55, sp: .07, dry: '#9A7444', yg: '#93A84E', bk: { s: [0, 0, 1, 0], a: '#5a4a30', b: '#8d7449', r: .002 } },
  orchil: { mv: [0, 0, 0, 0], ls: [.1, 0, 10, 0], ln: .5, sp: .05, dry: '#C1C0AA', bk: { s: [.3, .1, .6, 0], a: '#24211f', b: '#6a635b', r: .02 } },
  tajinaste: { mv: [.4, 1.8, 0, .25], ls: [.4, .12, 16, .22], ln: .5, sp: .1, dry: '#9A8A6A', bk: { s: [0, 1, 0, 0], a: '#5d5a44', b: '#97907a', r: .004 } },
  fig: { mv: [.3, 1.2, 0, .22], ls: [.9, .16, 20, .16], ln: .6, sp: .28, dry: '#C9A544', yg: '#9DBB5A', bk: { s: [0, 0, 1, 0], a: '#6d675d', b: '#b1aa9c', r: .008 } },
  olive: { mv: [.5, 2, 0, .3], ls: [.4, .16, 22, .3], ln: .6, sp: .24, dry: '#8f8653', bk: { s: [.22, .78, 0, 0], a: '#4a443b', b: '#a59c8c', r: .03 } },
  vine: { mv: [.2, 2.4, 0, .25], ls: [.95, .1, 18, .14], ln: .6, sp: .1, dry: '#B5692F', yg: '#A5BF5C', bk: { s: [0, 1, 0, 0], a: '#2e2119', b: '#7b6149', r: .012 } },
  almond: { mv: [.5, 1.5, 0, .3], ls: [.7, .14, 22, .16], ln: .6, sp: .24, dry: '#b99a50', bk: { s: [.6, .4, 0, 0], a: '#2a221d', b: '#7a6a5e', r: .03 } },
  cereal: { eg: 0, mv: [0, 1, 0, .3], ls: [.6, .1, 14, .12], ln: .4, sp: .06, dry: '#CFAE66', bk: { s: [0, 0, 1, 0], a: '#6b6a3e', b: '#a9a468', r: .002 } },
  cane: { eg: 0, mv: [.8, 1.5, 0, .3], ls: [.8, .16, 18, .16], ln: .5, sp: .12, dry: '#BFA76C', bk: { s: [0, 0, 1, 0], a: '#6f7440', b: '#a7a45e', r: .002 } },
  mocan: { g: .8, mv: [.3, 1.7, 0, .4], ls: [.55, .4, 30, .26], ln: .6, sp: .12, dry: '#8d7f50', yg: '#9BAF63', bk: { s: [0, .4, .6, 0], a: '#3b342b', b: '#83786a', r: .008 } },
  shrub: { mv: [.3, 1.8, 0, .4], ls: [.5, .22, 24, .16], ln: .55, sp: .12, dry: '#8d7f50', bk: { s: [0, 1, 0, 0], a: '#3b3026', b: '#7b6a58', r: .006 } },
  broom: { mv: [.3, 1.8, 0, .4], ls: [.45, .06, 14, .08], ln: .45, sp: .1, dry: '#9d8d58', bk: { s: [0, 1, 0, 0], a: '#3b3026', b: '#7b6a58', r: .006 } },
  grass: { g: .98, mv: [0, 1.2, 0, .6], ls: [.55, .08, 14, .08], ln: .35, sp: .05, dry: '#7d7252', bk: { s: [0, 0, 1, 0], a: '#5a5a3a', b: '#8a8658', r: .002 } },
  dead: { mv: [1, .4, 0, 0], ls: [0, 0, 10, 0], ln: .5, sp: .06, dry: '#9a8f80', bk: { s: [.25, .75, 0, 0], a: '#4d463e', b: '#b1a898', r: .05 } }
};
PLANT16.flower = Object.assign({}, PLANT16.grass, { g: 1.3, ls: [.8, .04, 12, .1] }); PLANT16.dates = Object.assign({}, PLANT16.palm, { mv: [.05, 1, 0, .1], ls: [.25, .3, 26, .1], dry: '#8a5a2a' }); PLANT16.straw = Object.assign({}, PLANT16.rush, { mv: [0, 0, 0, 0] });
/* the trees that lean toward you on a haunted night (036). The rule went by the old mesh names, so since the trees got ages none did */
const HAUNT16 = new Set(['islpine', 'dragon', 'palm', 'laurel', 'heath', 'sabina', 'dead']);
const WKEY16 = { dates: 'palm', flower: 'grass', straw: 'orchil', dead: 'cardon' };
/* the year, 0 on the first day of spring, .25 summer, .5 autumn, .75 winter: [when, how much, when, how much ...] */
const YEAR16 = {
  /* [S] its leaves go in the drought, mostly summer */
  tabaiba: { swap: [.02, 0, .18, .04, .28, .5, .37, .9, .52, .95, .62, .55, .74, .1, .86, 0], dry: [.1, .02, .26, .35, .4, .6, .7, .1] },
  laurel: { swap: [.0, .1, .07, .36, .19, .3, .28, 0, .93, 0], yg: [.0, .1, .12, .3, .3, .1, .5, .02, .9, .02] },
  /* [S] white bells from late winter into spring */
  heath: { swap: [0, .82, .15, .72, .27, .06, .34, 0, .82, 0, .9, .4], yg: [.2, .05, .32, .3, .5, .05] },
  fig: { swap: [0, .6, .07, .16, .14, 0, .7, 0, .79, .7, .86, 1, .95, 1], dry: [.1, .0, .5, .04, .66, .2, .74, .65, .82, .95, .95, .2], yg: [0, .7, .12, .5, .25, .05, .9, .3] },
  vine: { swap: [0, .75, .08, .2, .15, 0, .66, 0, .76, .6, .83, 1, .96, 1], dry: [.1, 0, .5, .05, .6, .3, .7, .9, .82, 1, .95, .2], yg: [0, .7, .14, .5, .26, .05, .9, .3] },
  bracken: { dry: [.03, .3, .12, .06, .28, .12, .45, .3, .58, .66, .72, .86, .86, .62, .96, .42], yg: [0, .1, .1, .4, .26, .1, .5, 0, .9, 0] },
  islpine: { yg: [0, .06, .12, .26, .3, .12, .5, .02, .9, .02], dry: [0, .03, .5, .07, .9, .04] },
  rush: { dry: [0, .08, .3, .12, .5, .3, .8, .14] },
  palm: {}, dragon: {}, olive: { yg: [0, .05, .15, .2, .35, .02, .9, .02] }, almond: { dry: [0, 0, .5, .05, .66, .4, .78, .9, .94, .3] }
};
const year16 = (y, K) => { const n = K.length; let a = n - 2, b = 0; for (let i = 0; i < n; i += 2) if (K[i] > y) { b = i; a = i ? i - 2 : n - 2; break; } let d = K[b] - K[a], t = y - K[a]; if (d <= 0) d += 1; if (t < 0) t += 1; return K[a + 1] + (K[b + 1] - K[a + 1]) * Math.min(1, t / d); };

/* ---------- 2. the shaders ---------- */
/* one wind for the leaves you see and the shadows they throw. Every rate is a whole number of turns in the 600 seconds the clock runs, so
   nothing jumps when it starts again. uMo wind x z, strength, height of the mesh. uMv stem, stiffness, limbs, twist. uMw flutter, gusts, late
   swing back, phase. uFr four rates, slow to quick */
const MOVE16 = `uniform float uTime;uniform vec4 uMo,uMv,uMw,uFr,uSp8[8];uniform float uRn16;
float rnd16(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
/* a plant that was brushed against is still swinging (055zzzzz5b): the whole of it leans about its foot, the tips most, and comes down a little as it leans */
vec3 spring16(vec2 foot,float h,float top){vec3 d=vec3(0.);for(int i=0;i<8;i++){vec2 e=foot-uSp8[i].xy;if(dot(e,e)<.0036){float q=clamp(h/max(top,.1),0.,1.2);q=q*sqrt(q);d.xz=uSp8[i].zw*q;d.y=-dot(d.xz,d.xz)*.55/max(top,.3);}}return d;}
/* a raindrop strikes a spray: it dips and comes back up */
float drop16(float ph,float w,float inst){float t=uTime*1.7+ph*17.+inst*5.,a=floor(t),f=t-a;return -uRn16*w*step(.45,rnd16(vec2(a,ph*91.+inst)))*exp(-f*5.)*sin(f*15.)*.045;}
float gust16(vec2 p,float t){float s=dot(p,uMo.xy),c=dot(p,vec2(-uMo.y,uMo.x));return smoothstep(-.6,1.2,sin(s*.16-t*.952949+sin(c*.09+t*.125664)*1.2)*.55+sin(s*.41-t*2.094395+c*.11)*.25+sin(s*.043-t*.20944)*.45);}
/* a flower that was trodden on (055zzzzzzzzl): how flat (15 steps), which way (24) and on what slope (7) are counted in the whole turns of its yaw. Each stalk breaks low down, at its own height, and lies its own way; leaves are pressed */
vec3 lie16(vec3 p,vec3 f,float yaw,float ph){float K=floor(yaw*.15915494+.0005),lv=mod(K,16.)/15.;if(lv<=0.)return p;float r=floor(K/16.),d=mod(r,24.)*.26179939,s=(floor(r/24.)-3.)*.2,a=d+(fract(ph*5.3)-.5)*1.7,hh=max(p.y-f.y,0.),kn=.012+.045*fract(ph*7.3),b=max(hh-kn,0.),t=lv*(1.30+.24*fract(ph*3.7));
 p.xz+=vec2(cos(a),sin(a))*b*sin(t)*.94;p.y=f.y+min(hh,kn)*(1.-.72*lv)+b*cos(t)+lv*(.004+.012*ph);p.y+=dot(p.xz-f.xz,vec2(cos(d),sin(d)))*s*lv;return p;}
vec3 move16(vec3 p,float h,float w,float ph,float ty,float v,float inst,out float gu){
 gu=gust16(p.xz,uTime);float late=gust16(p.xz,uTime-.9),gb=mix(gu,late,uMw.z),k=iB.y,th=inst*6.2832+uMw.w;vec2 wd=uMo.xy,pw=vec2(-wd.y,wd.x);
 float u=clamp(h/max(uMo.w*k,.05),0.,1.3),tr=pow(max(u,.0005),uMv.y)*uMv.x*k,hold=.3+uMw.y*gu;
 vec3 d=vec3(0.);d.xz=wd*tr*(hold*.75+.5*sin(uTime*uFr.x+th)*(.3+gb))+pw*tr*.3*cos(uTime*uFr.x+th)*(.3+gb);
 float bw=w*(.3+.7*w)*uMv.z*k,bp=ph*6.2832+inst*9.1,sw=.25+uMw.y*gb,s1=sin(uTime*uFr.y+bp),s2=sin(uTime*uFr.z+bp*1.7+1.1);
 d.xz+=wd*bw*(hold*.5+(.52*s1+.22*s2)*sw)+pw*bw*(.26*s2-.16*s1)*sw;d.y+=bw*((.34*sin(uTime*uFr.y+bp+1.3)+.14*s2)*sw-.16*hold);
 float rr=clamp((127.-v)/127.,0.,1.);if(uMv.w>0.&&ty>.5){float sd=(ty>2.5?1.:-1.)*rr;d.y+=sd*uMv.w*k*(.25+w)*sw*(.7*sin(uTime*uFr.y+bp*1.3+w*2.6)+.35*sin(uTime*uFr.z+bp+w*4.))+rr*uMw.x*k*sw*sin(uTime*uFr.w+w*21.+bp);}
 float ff=uTime*uFr.w+dot(p,vec3(3.1,2.3,2.7))+bp;d+=vec3(sin(ff),.6*sin(ff*1.+1.7),cos(ff))*uMw.x*k*w*sw*step(.5,ty);
 return d;}
`;
const LEAFVS16 = `precision highp float;attribute vec3 aPos,aNor,aCol;attribute vec4 iA,iB,iC;uniform mat4 uVP;uniform vec3 uCam,uLkF;uniform vec4 uHt,uPk9,uSw,uTip,uLy9;uniform vec2 uPu9[4];
varying vec3 vUv;varying vec4 vK,vTi,vMo;
${MOVE16}void main(){float c=cos(iA.w),s=sin(iA.w);vec3 ci=floor(aCol+.0005),cf=clamp((aCol-ci)/.96,0.,1.);float w=max(length(aNor)-1.,0.),inst=rnd16(iA.xz);
 vec3 q=aPos*iB.xyz;if(uPk9.w>0.)q.y*=1.-smoothstep(uPk9.w*.62,uPk9.w,length(iA.xz-uCam.xz));/* the sward (055zzzzzzw) sinks into the ground picture at its rim */float h=max(q.y,0.);vec3 wp=vec3(c*q.x+s*q.z,q.y,-s*q.x+c*q.z)+iA.xyz;float gu,li=iB.w;vec2 sl=vec2(0.);if(uPk9.w>0.){float ga=floor(iB.w/64.);sl=(vec2(ga,iB.w-ga*64.)-32.)/24.;wp.y+=dot(wp.xz-iA.xz,sl);li=1.;}wp+=move16(wp,h,w,cf.z,ci.z,ci.y,inst,gu);wp+=spring16(iA.xz,h,uMo.w*iB.y);if(uRn16>0.)wp.y+=drop16(cf.z,w*step(.5,ci.z),inst);if(uPk9.w<-.5)wp=lie16(wp,iA.xyz,iA.w,cf.z);
 if(uPk9.x>0.){for(int k9=0;k9<4;k9++){vec2 dp9=wp.xz-uPu9[k9];float dd9=length(dp9);float l9=uLy9[k9],r9=uPk9.y*max(iB.x,.7)*(1.+.5*l9);if(dd9<r9){float f9=(r9-dd9)/r9;f9=f9*f9*(3.-2.*f9);float hh9=clamp(q.y/uPk9.z,0.,1.);wp.xz+=dp9/(dd9+.05)*f9*uPk9.x*hh9;wp.y-=f9*uPk9.x*.3*hh9*hh9+l9*min(1.,f9*2.2)*h*.84;/* a body lies on it: pressed flat, not only parted */}}}
 if(uHt.x>0.){vec2 to=uCam.xz-iA.xz;float dl=length(to)+.001;float seen=dot(normalize(iA.xyz+vec3(0.,2.,0.)-uCam),uLkF);float lean=uHt.x*smoothstep(.86,.3,seen)*smoothstep(46.,8.,dl);float tw=step(.9,fract(sin(floor(uTime*2.3+iA.x*1.7)*12.9898+iA.z*.31)*43758.5453));wp.xz+=to/dl*h*h*.022*lean+vec2(.7,.45)*h*h*.012*tw*uHt.x*sin(uTime*31.+iA.x);}
 vec3 nq=aNor/max(abs(iB.xyz),vec3(.001));vec3 n=normalize(vec3(c*nq.x+s*nq.z,nq.y,-s*nq.x+c*nq.z));n=normalize(n-vec3(sl.x,0.,sl.y)*n.y*.9);/* grass on a slope is lit as the slope is: it was lit as on the flat, and on a hillside in shade it stood there bright, like cut-outs (31 Dec 2026) */
 if(uTip.z!=0.){vec3 r9=wp-iA.xyz;float a9=dot(r9.xz,uTip.xy),b9=r9.y;r9.xz+=uTip.xy*(a9*uTip.w+b9*uTip.z-a9);r9.y=b9*uTip.w-a9*uTip.z;wp=iA.xyz+r9;a9=dot(n.xz,uTip.xy);b9=n.y;n.xz+=uTip.xy*(a9*uTip.w+b9*uTip.z-a9);n.y=b9*uTip.w-a9*uTip.z;}
 float leaf=step(.5,ci.z)*(1.-step(1.5,ci.z))+step(2.5,ci.z),r1=fract(cf.y*7.31+cf.z*3.17+inst);
 vUv=leaf>.5?vec3(ci.xy/vec2(2048.,1024.)+vec2(step(r1,uSw.y)*uSw.x*(1.-step(1535.5,ci.x)*step(639.5,ci.y)),0.),h):vec3(ci.xy/256.,h);
 vK=ci.z<.5?vec4(aCol*iC.rgb,0.):vec4(cf.x,cf.y,cf.z,ci.z);vTi=iC;vMo=vec4(gu,li,inst,length(uCam-wp));gl_Position=uVP*vec4(wp,1.);}`;
const LEAFHEAD16 = `precision mediump float;
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#endif
uniform vec3 uSkyCol;uniform float uSkyLevel,uAmb,uEn16;uniform vec2 uWt16;varying vec3 vUv;varying vec4 vK,vTi,vMo;
/* where trees stop being drawn they thin out, a grain at a time, instead of turning white (true light, 25 Dec) */
float thin16(float D){return step(1.,smoothstep(uEn16*.84,uEn16,D)+fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))*.999);}
float wh16(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
`;
/* both have a plain main of their own, for a machine without the light pass; the full one goes in after the light and the cloud are wired in */
const LEAFFS16 = () => LEAFHEAD16 + `uniform sampler2D uLeaf16,uForm16;uniform vec4 uLs,uDy,uYg,uLm;uniform float uQ16,uTs,uEg;
${FOGF}
void main(){vec4 t=texture2D(uLeaf16,vUv.xy);if(t.a<.5)discard;vec3 al=t.rgb*t.rgb*.86*vTi.rgb;gl_FragColor=vec4(post(al*max(uSkyCol*uSkyLevel*vMo.y,vec3(.8,.88,1.)*uAmb)*(.5+.6*vK.x),vMo.w),1.);}`;
const BARKFS16 = () => LEAFHEAD16 + `uniform sampler2D uBark16;uniform vec4 uBs,uBr;uniform vec3 uBa,uBb;
${FOGF}
void main(){float h=dot(texture2D(uBark16,vUv.xy),uBs);vec3 al=vK.w<.5?vK.rgb:mix(uBa,uBb,h)*vTi.rgb;gl_FragColor=vec4(post(al*max(uSkyCol*uSkyLevel*vMo.y,vec3(.8,.88,1.)*uAmb)*(vK.w<.5?.9:.5+.6*vK.x),vMo.w),1.);}`;
const CLOUD16 = has => has ? 'float cl=f9Sh(vL116W)*uF9A.z;' : 'float cl=0.;';
const LEAFMAIN16 = cloud => `void main(){
 if(thin16(vMo.w)>.5)discard;vec4 t=texture2D(uLeaf16,vUv.xy);vec4 f=uQ16>.5?texture2D(uForm16,vUv.xy):vec4(.5,.5,.62,1.);
 bool on=uL116On>.5;if(uL116Rf>.5&&dot(uL116Cp.xyz,vL116W)+uL116Cp.w<0.)discard;
 vec3 V=uL116Cam-vL116W;float D=vMo.w;vec3 dX=dFdx(vL116W),dY=dFdy(vL116W);vec2 ux=dFdx(vUv.xy),uy=dFdy(vUv.xy);
 V/=max(length(V),.001);vec3 F=cross(dX,dY);F/=max(length(F),1e-9);if(dot(F,V)<0.)F=-F;float ed=on?dot(F,V):1.;
 /* a spray seen from its edge would show as a line, and one against the lens as a wall: both thin away */
 if(t.a<.5+.42*max(uEg,0.)*smoothstep(.3,.07,ed)+.55*step(-.5,uEg)*smoothstep(1.4,.5,D)+.5*step(uEg,-1.5)*step(.25,vUv.x)*step(.125,vUv.y)*step(vUv.y,.375)*smoothstep(.40,.12,ed))discard; /* but a spine (uEg -1) stays however close you put your eye */
 /* colour: the sheet, this tree's own shade of green, this spray's age, the season */
 float dr=vK.y;vec3 al=t.rgb*t.rgb*.86*uLm.w*vTi.rgb;al*=mix(vec3(.9,.97,.92),vec3(1.1,1.03,.95),vMo.z)*mix(1.1,.9,fract(dr*5.7+vK.z*2.3));
 float lu=dot(al,vec3(.3,.59,.11));al=mix(al,uYg.rgb*(.25+lu*4.2/uLm.w),(1.-smoothstep(uYg.w*.4,uYg.w+.02,dr))*.62*step(.001,uYg.w));
 float dk=smoothstep(1.-uDy.w-.12,1.-uDy.w+.02,dr);al=mix(al,uDy.rgb*min(1.25,(.2+lu*4.2/uLm.w))*mix(.62,.95,fract(dr*31.7)),dk*step(.0001,uDy.w+step(.95,dr)));
 float op=vK.x,sv=1.;vec3 L=vec3(.503,.704,.352),SC=vec3(.85),Fs=vec3(.55,.6,.7),Gs=vec3(.45,.42,.36);vec3 Nc=on?normalize(vN116):vec3(0.,1.,0.),N=Nc,Nl=Nc,T16=vec3(0.),U16=vec3(0.);${cloud}
 if(on){L=uL116D;SC=uL116C;Fs=uL116F;Gs=uL116G;
  float det=ux.x*uy.y-ux.y*uy.x;vec3 T=(dX*uy.y-dY*ux.y)*sign(det),B=(dY*ux.x-dX*uy.x)*sign(det);T/=max(length(T),1e-9);vec3 U=-B/max(length(B),1e-9);T16=T;U16=U;
  vec2 m=f.rg*2.-1.;m+=sin(uTs*7.99+(f.r*17.+f.g*23.)*6.2832+vK.z*40.)*vec2(.34,.22)*uLm.z*(.2+vMo.x)*(1.-smoothstep(14.,40.,D));
  Nl=normalize(T*m.x+U*m.y+F*sqrt(max(.05,1.-dot(m,m))));N=normalize(mix(Nc,Nl,uLm.x*(1.-.45*smoothstep(12.,60.,D))));
  sv=l116sh(vL116W+L*uLm.y,Nc)*(1.-cl);}
 float nl=dot(N,L),nc=dot(Nc,L),fr=clamp((nl+.14)/1.14,0.,1.),bk=clamp((.2-nl)/1.2,0.,1.);
 /* the far side of a crown sees the sun through many leaves, even where the cast shadow is too coarse to say so */
 sv*=mix(.38,1.,smoothstep(-.6,.35,nc+(op-.5)*.8));float ao=f.a*mix(.58,1.,op),up=clamp(N.y*.5+.5,0.,1.);
 /* a thick leaf that lets no light through (uLs.x small: the dragon trees) is dark from beneath: its lit side is the other one. They stood pale against the wood behind them from every path below (1 Jan 2027) */
 float un16=clamp(-dot(Nc,V)*1.3,0.,1.)*(1.-smoothstep(.24,.40,uLs.x));ao*=1.-.66*un16;fr*=1.-.80*un16;
 vec3 S0=uSkyCol*uSkyLevel*l116x(vMo.y),sky=mix(Gs,Fs,up)*mix(vec3(1.),vec3(1.28,1.33,1.40),(.35+.65*up)*(1.-sv)*clamp(SC.r,0.,1.)); /* in shade a leaf gets the open sky's light as the ground beside it does (031): it was given less, and small bushes went black (25 Dec) */
 float tw=on?max(dot(-V,L),0.):0.;vec3 E=S0*(sky*ao+SC*fr*sv*mix(.5,1.,f.a)),TR=S0*SC*bk*sv*f.b*uLs.x*(.55+1.25*tw*tw*tw)*(1.-.75*dk);
 vec3 A=mix(vec3(.64,.62,.58),vec3(.82,.9,1.06),up)*(.72+.28*sv)*uAmb*mix(.42,1.,ao),PT=on?l116pts(vL116W,N)*mix(.45,1.,ao):vec3(0.);
 /* what stands in the shade of leaves is not in the shade of a wall: a leaf lets about a tenth of the sun through, green and yellow, and the leaves under it are lit by that */
 vec3 TH=on?S0*SC*(1.-sv)*(1.-cl)*smoothstep(-.35,.5,nc)*op*uLs.x*(1.-.6*dk)*vec3(.105,.135,.03):vec3(0.);
 /* rain, and dew at dawn: a film of water darkens a leaf and shines; close by it stands in beads that each catch the light */
 float wt=clamp(uWt16.x*mix(.45,1.,op)+uWt16.y*smoothstep(1.7,.2,vUv.z)*(.35+.65*up),0.,1.),bead=0.;vec3 Nb=Nl;
 if(wt>.02){al*=1.-.30*wt*(1.-.5*step(uEg,-.5));if(D<4.&&uEg>-.5){vec2 g=vUv.xy*vec2(2048.,1024.)/6.5,c=floor(g),q=fract(g)-.5;float h1=wh16(c),r=.10+.30*wh16(c+7.)*wt;q-=(vec2(wh16(c+3.),wh16(c+5.))-.5)*.4;float l=length(q)/r;if(h1<.5*wt&&l<1.){bead=(1.-smoothstep(.75,1.,l))*smoothstep(4.,2.2,D);Nb=normalize(Nl+(T16*q.x+U16*q.y)/r*1.5);al*=1.-.25*bead;}}}
 /* a petal lets its own colour through, not green (uEg -2: the flowers, 055zzzzzzzzk) */
 float pe16=step(uEg,-1.5)*(1.-smoothstep(.0,.05,t.g-max(t.r,t.b)));{float pk=pe16*smoothstep(.40,.72,max(t.r,t.b))*(1.-dk);al=max(vec3(0.),mix(vec3(dot(al,vec3(.3,.59,.11))),al,1.+.32*pk))*(1.+.30*pk);}/* and it throws back several times the light a blade of grass does */TH=mix(TH,vec3(dot(TH,vec3(.33))),pe16);
 vec3 lit=max(E,A)+PT+TH+vec3(1.,.62,.32)*.3*(on?uL116Fl:1.)*vTi.w;
 vec3 col=al*lit*.97+mix(al*vec3(1.15,1.5,.42)+vec3(.006,.012,0.)*(1.-dk),al*vec3(1.25,1.12,.96),pe16)*TR;
 if(on){vec3 Hv=normalize(L+V),Ng=normalize(mix(N,Nl,.6));float g=uLs.y*pow(max(dot(Ng,Hv),0.),uLs.z)*(1.-.8*dk)/(1.+D*.035),fz=pow(1.-clamp(dot(N,V),0.,1.),4.)*uLs.w;col+=S0*(SC*g*sv*f.a*1.1+Fs*fz*ao*.3)*(1.-.65*pe16);
  if(wt>.02){float w1=pow(max(dot(Ng,Hv),0.),70.),fw=.03+.5*pow(1.-clamp(dot(Ng,V),0.,1.),5.);col+=S0*wt*(SC*w1*sv*.55/(1.+D*.05)+Fs*fw*ao*(.12+.3*uWt16.x))*(1.-bead);if(bead>0.)col+=S0*bead*(SC*pow(max(dot(Nb,Hv),0.),160.)*(.15+.85*sv)*2.6+Fs*(.04+.4*pow(1.-clamp(dot(Nb,V),0.,1.),3.))*.6);}}

#ifdef WXK
 L116N=N;L116O=op;wxS=uSkyCol*uSkyLevel;
#endif
 gl_FragColor=vec4(post(col,D),uL116Rf>.5?min(.996,D/255.):1.);}`; /* in the water's mirror picture the fourth number says how far off it stands: 055zzzzz2 */
/* a dragon tree's skin (uBr.w 2). [S] every leaf that ever grew on a stem leaves its scar: long flat lenses that go round it in a slanting net, each with a lip above.
   e is 0 in the crack between them and .5 in the middle of one; up runs from its lower edge to its upper; id is its own number */
const BARKMAIN16 = cloud => `float scar16(vec2 u,float s,out float id,out float up){vec2 q=vec2(u.x*2.,u.y*12.);q.y+=.20*sin(u.x*12.566+s)+.10*sin(u.x*31.416+u.y*12.566+s*2.)+.05*sin(u.x*56.55-u.y*31.416);
 vec2 d=vec2(q.x+q.y,q.x-q.y),c=floor(d),f=d-c-.5;up=f.x-f.y;id=wh16(vec2(mod(c.x+c.y,4.),mod(c.x-c.y,24.))+floor(s*3.));return .5-max(abs(f.x),abs(f.y));}
float sk16(float e,float up){return smoothstep(0.,.13,e)*(.72+.4*up);}
void main(){
 if(thin16(vMo.w)>.5||uL116Rf>.5&&dot(uL116Cp.xyz,vL116W)+uL116Cp.w<0.)discard;bool on=uL116On>.5;float D=vMo.w,op=.9,sv=1.;vec2 dU=dFdx(vUv.xy),dV=dFdy(vUv.xy);
 vec4 t0=texture2D(uBark16,vUv.xy),t1=texture2D(uBark16,vUv.xy+dU),t2=texture2D(uBark16,vUv.xy+dV),bl=texture2D(uBark16,vUv.xy*.23+vMo.zz*3.);
 vec3 V=uL116Cam-vL116W,N=on?normalize(vN116):vec3(0.,1.,0.),L=vec3(.503,.704,.352),SC=vec3(.85),Fs=vec3(.55,.6,.7),Gs=vec3(.45,.42,.36);V/=max(length(V),.001);if(on&&dot(N,V)<0.)N=-N;
 vec3 Ng=N,al;float cav=1.,shn=.03;
 if(vK.w<.5){al=vK.rgb;shn=.12;}else{
  op=vK.x;float tip=vK.y,h=dot(t0,uBs),bz=bl.b,hy=vUv.z,nd=smoothstep(9.,2.,D);if(abs(uBr.w-1.)>.5){vec4 t3=texture2D(uBark16,vUv.xy*vec2(2.7,3.3)+.37);h=mix(h,h*.72+.28*dot(t3,mix(uBs,vec4(0.,.5,.5,0.),.5)),nd);}vec3 gr=vec3(0.);
  float yg=clamp(tip,0.,1.),sd=vK.z*40.,id=.5,up16=0.,e16=.3,hk=0.,nr=0.;if(uBr.w>1.5){e16=scar16(vUv.xy,sd,id,up16);hk=sk16(e16,up16);nr=smoothstep(.62,.14,(abs(dU.y)+abs(dV.y))*12.+(abs(dU.x)+abs(dV.x))*2.)*mix(.25,1.,smoothstep(.03,.4,yg));}
  if(on){vec3 dX=dFdx(vL116W),dY=dFdy(vL116W),r1=cross(dY,N),r2=cross(N,dX);float dt=dot(dX,r1);gr=sign(dt)*((dot(t1,uBs)-h)*r1+(dot(t2,uBs)-h)*r2);if(uBr.w>1.5){gr*=mix(1.,.3,yg);if(nr>.01){float a,b,e1=scar16(vUv.xy+dU,sd,a,b);vec2 hh=vec2(sk16(e1,b),0.);e1=scar16(vUv.xy+dV,sd,a,b);hh.y=sk16(e1,b);gr+=sign(dt)*((hh.x-hk)*r1+(hh.y-hk)*r2)*nr*mix(.007,.016,yg)/uBr.x;}}N=normalize(max(abs(dt),1e-9)*N-gr*uBr.x/(1.+D*.06));}
  if(uBr.w>.5&&uBr.w<1.5){
   /* cardon (055zzzzz4). e is 0 on an edge and 1 in the middle of a face; tip 0 is dead wood, .14 the old foot, 1 the growing end.
      Hollow faces, a thin hard edge with a dark mark at every pair of spines, faint seams across, grey-green with patches of grey bark where it is old, yellow where it is new */
   float a5=vUv.x*4.,fa=fract(a5)-.5,e=abs(fract(a5+.5)-.5)*2.,nr=smoothstep(20.,4.,D),fr=smoothstep(60.,16.,D),dead=step(tip,.05);
   if(on&&dead<.5){vec3 Tu=(dFdx(vL116W)*dV.y-dFdy(vL116W)*dU.y)*sign(dU.x*dV.y-dU.y*dV.x);N=normalize(N-Tu/max(length(Tu),1e-6)*fa*3.*smoothstep(.02,.2,e)*fr);}
   float yy=fract(vUv.y*34.6+.35*bz)-.5,nw=smoothstep(.70,1.,tip+.34*(bz-.5)),pt=smoothstep(.50,.62,mix(bl.r,bz,.4)+.16*(t0.g-.5)+.10*(.6-tip))*(1.-nw);
   al=mix(mix(uBa,uBb,.1+.9*bz),vec3(.33,.36,.07),nw*.8);al*=mix(.86,1.08,smoothstep(0.,1.,e))*(1.-.13*nr*smoothstep(.13,.03,abs(yy))*smoothstep(1.,.3,e));
   al=mix(al,mix(vec3(.20,.192,.18),vec3(.41,.395,.365),t0.g),pt*.85);
   float rm=smoothstep(.12,.02,e);al=mix(al,mix(vec3(.23,.17,.115),vec3(.36,.30,.13),nw),rm*.6*fr);al=mix(al,vec3(.05,.032,.024),smoothstep(.17,.05,abs(yy)+e*1.1)*nr*.9);
   al=mix(al,mix(vec3(.1,.088,.07),vec3(.27,.245,.21),t0.g),smoothstep(.32,.15,tip+.1*(bz-.5))*.8);
   if(dead>.5){vec4 w=texture2D(uBark16,vUv.xy*vec2(2.,.55)+.31);al=mix(vec3(.040,.029,.020),vec3(.215,.150,.088),smoothstep(.15,.8,w.g*.65+t0.g*.35))*(.7+.55*bz);al=mix(al,vec3(.27,.25,.225),smoothstep(.55,.75,bl.r)*.6);}
   cav=mix(1.-.34*e*e,.55+.45*smoothstep(0.,.5,h),dead);shn=mix(.07,.02,dead)*(1.-pt);
  }else if(uBr.w>1.5){
   /* [S] young limbs are brown and ringed, the skin of the scars grey, peeling pale in places, rust in every crack. An old trunk is silver, split along its length,
      its rings nearly worn away and streaked dark where the rain runs down it */
   vec4 st=texture2D(uBark16,vec2(vUv.x*.61+sd*.13,vUv.y*.09+sd*.07)),wv=texture2D(uBark16,vec2(vUv.x*.31+sd*.3,vUv.y*.47));float lip=smoothstep(.0,.055,e16),rim=smoothstep(.17,.05,e16)*lip,pe=smoothstep(.60,.78,id*.8+.45*(t0.b-.5)+.16);
   vec3 yo=mix(mix(mix(vec3(.225,.190,.155),vec3(.330,.290,.245),bz),mix(vec3(.205,.135,.085),vec3(.285,.215,.155),bz),smoothstep(.55,1.,yg)),vec3(.42,.375,.315),pe*.45*nr)*mix(.80,1.16,wv.b)*mix(1.,mix(.84,1.12,id),nr);
   yo=mix(yo,vec3(dot(yo,vec3(.36,.50,.14)))*vec3(1.17,1.10,.98),.80*step(2.25,uBr.w));yo=mix(yo,vec3(.30,.140,.068),rim*mix(.38,.12,step(2.25,uBr.w))*nr);yo=mix(yo,vec3(.060,.032,.020),(1.-lip)*mix(.12,.78,nr));
   vec3 ol=mix(uBa,uBb,smoothstep(.12,.82,h))*mix(.80,1.14,bz)*mix(.50,1.12,smoothstep(.16,.70,st.g+.22*(t0.g-.5)))*mix(vec3(1.),vec3(1.06,.95,.86),smoothstep(.45,.7,bl.g));ol=mix(ol,vec3(.40,.40,.345),smoothstep(.50,.86,bl.r+.35*(t0.b-.5)+.25*(t0.g-.5))*.30);ol*=1.-.34*(1.-lip)*nr;
   al=mix(ol,yo,smoothstep(.04,.5,yg));cav=mix(.5+.5*smoothstep(0.,.5,h),mix(.9,.35+.65*lip,nr),smoothstep(.04,.5,yg));shn=mix(.03,.085,yg);
   /* with your face to it: the grain, the pores and the hair cracks */
   if(D<3.5){float ck=smoothstep(3.5,1.,D);vec4 f1=texture2D(uBark16,vUv.xy*vec2(7.,5.)+.21),f2=texture2D(uBark16,vUv.xy*vec2(19.,13.)+.63);al*=mix(1.,(.58+.78*smoothstep(.1,.8,f1.g))*(.80+.40*f2.b)*(1.-.45*smoothstep(.30,.16,f2.g)),ck);}
   al*=mix(.62,1.,smoothstep(0.,.45,hy));
  }else{
   cav=.5+.5*smoothstep(0.,.55,h);al=mix(uBa,uBb,smoothstep(.02,.9,h))*mix(.74,1.24,bz);
   /* the island's pine. [S] very thick bark, scaly and fissured, in a pattern of red-brown and buff (Gymnosperm Database; docs/research/WORK-PLACES.md, 31 Dec 2026). Each plate is a stack of thin flakes: weathered
      grey-buff outside, cinnamon where one has just come off. The furrows are brown and dusty and now wide, now closed. With one colour to a plate and black lines of one width it looked like paving */
   if(uBs.x>.9){vec4 f1=texture2D(uBark16,vUv.xy*vec2(2.1,1.27)+.17),f2=texture2D(uBark16,vUv.xy*vec2(5.3,3.7)+.61),f3=texture2D(uBark16,vUv.xy*vec2(.53,.31)+.43);
    float w=h+(f3.b-.5)*.30+(f1.g-.5)*.16,ck=1.-smoothstep(.03,.33,w),fl=smoothstep(.36,.64,f3.b*.46+f1.b*.30+f1.g*.24+(h-.5)*.34),ed=smoothstep(.36,.10,f1.r)*(.30+.35*nd)*smoothstep(.30,.60,f2.b+.2*f3.g);
    vec3 buff=mix(vec3(.225,.183,.150),vec3(.405,.352,.302),clamp(f1.g*.45+f2.g*.45*nd+f1.b*.3,0.,1.)),cin=mix(vec3(.190,.108,.068),vec3(.315,.190,.120),clamp(f2.g*.5+f1.b*.5,0.,1.));
    al=mix(cin,buff,fl)*mix(.78,1.16,bz);al=mix(al,cin*.62,ed);al=mix(al,vec3(.060,.039,.029)*(.7+.8*f2.b),ck*.90);cav=.66+.34*smoothstep(0.,.45,w);}
   /* the laurel (uBr.w -1; 1 Jan 2027, docs/research/SHORE-AND-WOOD-PLANTS.md, "Laurel bark"). Read from photographs of Canary laurels: smooth, thin, ash grey, paler where the sun comes in; faint rings go round it; dark rusty
      pores the size of a lentil stand all over it, a few centimetres apart; pale lichen in patches, here and there a brown scar; moss at the foot and on what is damp. It was moss from foot to crown, and looked like green plastic */
   if(uBr.w<-.5){vec4 f1=texture2D(uBark16,vUv.xy*vec2(1.,5.)+.27),f2=texture2D(uBark16,vUv.xy*vec2(5.,6.)+.41),f3=texture2D(uBark16,vUv.xy*vec2(1.,.43)+.63);float rn=f1.b*.55+f3.b*.45;
    al=mix(vec3(.168,.160,.146),vec3(.368,.352,.322),smoothstep(.22,.80,rn*.6+bz*.4))*(.86+.28*f2.b);al=mix(al,vec3(.265,.190,.128)*(.7+.6*f2.g),smoothstep(.66,.80,f3.g*.6+bl.g*.4)*.6);
    al=mix(al,vec3(.455,.462,.410)*(.82+.34*f2.b),smoothstep(.53,.66,bl.b*.5+f3.b*.3+f1.g*.2)*.62);cav=.86+.14*smoothstep(0.,.5,h);
    float ln=smoothstep(7.,2.,D);if(ln>.01){vec2 q=vUv.xy*vec2(10.,17.);q.y+=.3*sin(q.x*.6283+sd);vec2 c=floor(q),f=q-c;vec2 k=vec2(mod(c.x,10.)+3.,c.y);float a=wh16(k+floor(sd)),b=wh16(k*1.7+5.3+floor(sd));vec2 e=(f-.26-.48*vec2(b,fract(a*7.3)))*vec2(.72+.5*fract(a*3.1),1.5);float R=.045+.105*fract(b*5.1)*fract(b*9.7+.3),l=length(e)/R;
     l+=(f2.g-.5)*.9+(t0.b-.5)*.5;float on2=step(.36+.42*smoothstep(.38,.62,f3.b*.6+bl.b*.4),a)*ln*(.30+.70*fract(a*13.7)*fract(a*13.7));/* in loose groups, no two alike: evenly spread they looked like a printed pattern */al=mix(al,vec3(.142,.101,.074),(1.-smoothstep(.35,1.25,l))*on2*.78);al*=1.+.20*on2*smoothstep(1.9,1.25,l)*smoothstep(1.,1.3,l)*step(e.y,0.);}}
   /* [S] the pine that sprouts again after fire: some stand black at the foot */
   float bn=uBr.z*step(.55,vMo.z)*smoothstep(3.6,.4,hy+2.2*(bz-.5));al=mix(al,vec3(.02,.018,.017)*(.6+h),bn*.86);
   float ms=uBr.y*smoothstep(-.05,.75,dot(Ng,vec3(.5,.45,-.5))+.55*(bz-.45))*smoothstep(9.,.5,hy);if(uBr.w<-.5)ms=uBr.y*clamp(smoothstep(1.5,.05,hy+1.9*(bz-.5)+.5*(t0.b-.5))+.55*smoothstep(.35,.9,Ng.y+.5*(bz-.5)),0.,1.)*smoothstep(-.9,.3,dot(Ng,vec3(.5,.45,-.5))+.5*(bz-.5));al=mix(al,mix(vec3(.060,.078,.022),vec3(.20,.225,.085),bz*bz+.3*h),ms);
   al=mix(al,(uBr.w<-.5?mix(vec3(.100,.066,.048),vec3(.262,.182,.128),h):mix(vec3(.13,.118,.1),vec3(.44,.41,.36),h))*(.75+.5*bz),clamp(tip,0.,1.)*(uBs.w>.5?.0:1.));if(uBs.w>.5)al=mix(al,mix(vec3(.06,.035,.018),vec3(.34,.23,.12),h),clamp(tip*1.5,0.,1.));
   al*=mix(.62,1.,smoothstep(0.,.45,hy));
  }al*=vTi.rgb;}

#ifndef WXK
 /* without the weather's marks (055zzzzzzzzq) bark darkens evenly; with them the side the rain comes from is wet */
 float wt=uWt16.x*smoothstep(-.6,.5,N.y+.35);al*=1.-.38*wt;shn+=.10*wt;
#endif

 ${cloud}if(on){L=uL116D;SC=uL116C;Fs=uL116F;Gs=uL116G;sv=l116sh(vL116W+L*.05,Ng)*(1.-cl);}
 float nl=clamp(dot(N,L),0.,1.)*smoothstep(-.02,.2,dot(Ng,L)),ao=cav*mix(.35,1.,op),up=clamp(N.y*.5+.5,0.,1.);
 vec3 S0=uSkyCol*uSkyLevel*l116x(vMo.y),sky=mix(Gs,Fs,up)*mix(vec3(1.),vec3(1.28,1.33,1.40),(.35+.65*up)*(1.-sv)*clamp(SC.r,0.,1.)),E=S0*(sky*ao+SC*nl*sv*mix(.6,1.,cav)),A=mix(vec3(.64,.62,.58),vec3(.82,.9,1.06),up)*(.72+.28*sv)*uAmb*mix(.45,1.,ao);
 vec3 lit=max(E,A)+(on?l116pts(vL116W,N)*mix(.45,1.,ao):vec3(0.))+vec3(1.,.62,.32)*.3*(on?uL116Fl:1.)*vTi.w;vec3 col=al*lit;
 if(on)col+=S0*SC*sv*shn*pow(max(dot(N,normalize(L+V)),0.),18.)*cav;

#ifdef WXK
 L116N=N;L116O=op;wxS=uSkyCol*uSkyLevel;
#endif
 gl_FragColor=vec4(post(col,D),uL116Rf>.5?min(.996,D/255.):1.);}`; /* in the water's mirror picture the fourth number says how far off it stands: 055zzzzz2 */
/* the light and the cloud are wired into every lit shader by 031 and 039. Once they have done their part, the mains above go in */
if (typeof l116Patch === 'function') { const old = l116Patch; l116Patch = function (vs, fs) {
  const r = old.apply(this, arguments), leaf = typeof fs === 'string' && fs.indexOf('sampler2D uLeaf16') >= 0, bark = typeof fs === 'string' && fs.indexOf('sampler2D uBark16') >= 0; if (!leaf && !bark) return r;
  if (!r || !r.fs) { LW16.miss.push((leaf ? 'leaf' : 'bark') + ': no light'); return r; } const mm = /void\s+main\s*\(\s*\)\s*\{/.exec(r.fs), cl = r.fs.indexOf('float f9Sh(') >= 0;
  if (!mm || !L116.der || r.fs.indexOf('varying vec3 vN116;') < 0 || r.vs.indexOf('vN116=n;') < 0) { LW16.miss.push((leaf ? 'leaf' : 'bark') + ': words not found'); return r; } if (!cl) LW16.miss.push('no cloud');
  r.fs = r.fs.slice(0, mm.index) + (leaf ? LEAFMAIN16 : BARKMAIN16)(CLOUD16(cl)); if (leaf) r.fs = r.fs.replace(/#define WXK [\d.]+/, '#define WXK 0.');   /* a leaf has its own film and beads above; only snow lies on it */
  return r; }; }
function leaf16Progs() {
  if (LW16.leaf) return true; if (LW16.err) return false;
  try {
    const leaf = mkProg(LEAFVS16, LEAFFS16()), bark = mkProg(LEAFVS16, BARKFS16()), PK = typeof L116 !== 'undefined' && L116.PK || C117_PK;
    const vs = `precision highp float;attribute vec3 aPos,aNor,aCol;attribute vec4 iA;attribute vec3 iB;uniform mat4 uL;uniform vec4 uSw;varying vec2 vUv;\n${MOVE16}void main(){float c=cos(iA.w),s=sin(iA.w);vec3 ci=floor(aCol+.0005),cf=clamp((aCol-ci)/.96,0.,1.),q=aPos*iB;float w=max(length(aNor)-1.,0.),inst=rnd16(iA.xz),gu;vec3 wp=vec3(c*q.x+s*q.z,q.y,-s*q.x+c*q.z)+iA.xyz;wp+=move16(wp,max(q.y,0.),w,cf.z,ci.z,ci.y,inst,gu);wp+=spring16(iA.xz,max(q.y,0.),uMo.w*iB.y);vUv=ci.xy/vec2(2048.,1024.)+vec2(step(fract(cf.y*7.31+cf.z*3.17+inst),uSw.y)*uSw.x*(1.-step(1535.5,ci.x)*step(639.5,ci.y)),0.);gl_Position=uL*vec4(wp,1.);}`;
    const mk = L116.mk0 || mkProg; LW16.so = mk(vs, PK); LW16.sl = mk(vs, PK.replace(/void\s+main\s*\(\s*\)\s*\{/, 'uniform sampler2D uLeaf16;varying vec2 vUv;void main(){if(texture2D(uLeaf16,vUv).a<.5)discard;'));
    LW16.leaf = leaf; LW16.bark = bark; LW16.buf = gl.createBuffer(); return true;
  } catch (e) { LW16.err = String(e && e.message || e).slice(0, 600); try { console.warn('leaf light', LW16.err); } catch (_) {} return false; }
}

/* ---------- 3. each mesh's numbers, worked out once ---------- */
const TURN16 = Math.PI / 300, rate16 = f => Math.max(1, Math.round(f / TURN16)) * TURN16;
function leaf16Rec(name, M) {
  const L = M.leaf16; if (L.rec) return L.rec; const K = PLANT16[L.key] || PLANT16.shrub, W = PLR && PLR.WIND[WKEY16[L.key] || L.key] || { freq: 1, gust: 1, flutter: .03, exp: 2, amp: .05, recoil: .2, phase: 0 }, st = plStageOf(name), T = 2.6 * W.freq;
  return L.rec = { K, W, st, bend: PLR && PLR.BEND && PLR.BEND[st] || 1, stiff: Math.min(5, W.exp * (PLR && PLR.STIFF && PLR.STIFF[st] || 1)), H: M.H || 1, f: [rate16(T), rate16(T * 1.62), rate16(T * 2.63), rate16(Math.min(14, 6 + 6 * W.freq))], dry: dull16(hx16(K.dry), .62), gain: K.g || 1.6, yg: hx16(K.yg || '#A4B978'), ba: hx16(K.bk.a), bb: hx16(K.bk.b), Y: YEAR16[L.key] || null, own: !!L.own, swap: 0, dr: 0, y: 0, frame: -1 };
}
/* the season's share of each: once a frame a mesh */
function leaf16Year(R, L) {
  if (R.frame === LW16.frame) return; R.frame = LW16.frame; const Y = R.Y, y = LW16.y; R.swap = Y && Y.swap && !R.own ? year16(y, Y.swap) : 0; R.y = Y && Y.yg ? year16(y, Y.yg) : 0; R.dr = Y && Y.dry ? year16(y, Y.dry) : 0;
  if (L.key === 'grass' || L.key === 'flower') R.dr = L.key === 'flower' ? .06 : Math.min(.92, .12 + .8 * (typeof G119 !== 'undefined' && G119.dry != null ? G119.dry : .4));
  else if (L.key === 'cereal') R.dr = [0, .02, .16, .97, 1][L.st ?? 3]; else if (L.key === 'dead' || L.key === 'straw') R.dr = 1; else if (L.key === 'orchil') R.dr = .1; else if (L.key === 'flo') R.dr = .35; if (R.own && L.key !== 'almond') { R.dr = L.key === 'fig' && y > .6 && y < .84 ? .7 : 0; }
}
let leaf16Clock = -1;
function leaf16Frame() {
  const t = performance.now(); if (t === leaf16Clock) return; leaf16Clock = t; LW16.frame = (LW16.frame || 0) + 1; LW16.t = t / 1000 % 600; LW16.wind = typeof windNow === 'function' ? windNow() : .4; LW16.still = S.motion84 === false;
  try { const a = WEB16.W.dirFrom; if (Number.isFinite(a)) { LW16.wx = -Math.sin(a); LW16.wz = Math.cos(a); } } catch (_) {}
  const d = typeof dayCount === 'number' ? dayCount : 1; LW16.y = ((Math.max(1, d) - 1 + Math.max(0, Math.min(.999, tod || 0))) % 32) / 32;
}
function leaf16Move(u, R) {
  const W = R.W, q = S.quality ?? 1, w = LW16.still ? 0 : LW16.wind, amp = W.amp * w * R.bend * (q === 0 ? .8 : 1), mv = R.K.mv;
  gl.uniform4f(u.uMo, LW16.wx, LW16.wz, w, R.H); gl.uniform4f(u.uMv, amp * mv[0], R.stiff, amp * mv[1], mv[2] * w * 1.6); gl.uniform4f(u.uMw, LW16.still ? 0 : W.flutter * R.bend * mv[3] * (.3 + w), W.gust, Math.min(1, W.recoil), W.phase);
  if (typeof PLANTFEEL16 !== 'undefined' && u.uSp8) { gl.uniform4fv(u.uSp8, PLANTFEEL16.U); gl.uniform1f(u.uRn16, PLANTFEEL16.rain); }
  const f = R.f; gl.uniform4f(u.uFr, f[0], f[1], f[2], f[3]); gl.uniform4f(u.uSw, .125, R.swap, 0, 0);
}
/* views of the pool, one for every 8 places on phones, 32 elsewhere, so a frame makes none */
function leaf16View(pool, cache, n, k) { const block = S.phone1202 ? 8 : 32, end = Math.ceil(n / block) * block;
  if (cache.pool !== pool) { cache.length = 0; cache.pool = pool; }
  const i = end / 8;
  return cache[i] || (cache[i] = pool.subarray(0, Math.min(pool.length, end * k))); }

/* ---------- 4. drawing ---------- */
function leaf16Gather() {
  LW16.n = 0; let o = 0;
  for (let lv = 0; lv < 3; lv++) for (const k in IB82.q) {
    const q = IB82.q[k]; if (!q.n) continue; const M = IB82.M[k]; if (!M || !M.leaf16 || M.leaf16.lv !== lv) continue; if (!M.buf) ib82Mesh(k); if (!M.leaf16 || !M.n) { continue; }
    const need = (o + q.n) * 12; if (need > LW16.pool.length) { const p = new Float32Array(Math.max(need, LW16.pool.length * 2)); p.set(LW16.pool); LW16.pool = p; }
    const d = q.d, p = LW16.pool, n = q.n * 12, b = o * 12; for (let i = 0; i < n; i++) p[b + i] = d[i];
    const i = LW16.n++; LW16.nm[i] = M; LW16.off[i] = o; LW16.cnt[i] = q.n; M.lname = k; o += q.n; q.n = 0;
  }
  return o;
}
function leaf16Set(u, leaf, M, R) {
  const L = M.leaf16, K = R.K; leaf16Year(R, L); leaf16Move(u, R); const P = M.push; gl.uniform4f(u.uPk9, P ? P[0] : 0, P ? P[1] : 0, P ? P[2] : 1, L.key === 'flo' ? -1 : 0); if (u.uHt) gl.uniform4f(u.uHt, typeof treeHaunt831 === 'function' && HAUNT16.has(L.key) ? treeHaunt831('pine82') : 0, 0, 0, 0);
    if (leaf) { const l = K.ls; gl.uniform4f(u.uLs, l[0], l[1], l[2], l[3]); gl.uniform4f(u.uLm, K.ln, K.sp, LW16.still ? 0 : Math.min(1, R.W.flutter * 7) * LW16.wind, R.gain); gl.uniform4f(u.uDy, R.dry[0], R.dry[1], R.dry[2], R.dr); gl.uniform4f(u.uYg, R.yg[0], R.yg[1], R.yg[2], R.y); gl.uniform1f(u.uEg, K.eg ?? 1); }
    else { const b = K.bk; gl.uniform4f(u.uBs, b.s[0], b.s[1], b.s[2], b.s[3]); gl.uniform4f(u.uBr, b.r, b.m || 0, b.f || 0, b.k || 0); gl.uniform3f(u.uBa, R.ba[0], R.ba[1], R.ba[2]); gl.uniform3f(u.uBb, R.bb[0], R.bb[1], R.bb[2]); }
}
function leaf16Sheet(s, u) { s = s || LEAF16; gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, s.form); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, s.tex); gl.uniform1f(u.uQ16, s.form ? 1 : 0); }
function leaf16Pass(pr, leaf, sk, amb, fogNear, fogFar, fogCol) {
  const u = pr.u, A = pr.a, ext = IB.ext, q = S.quality ?? 1; gl.useProgram(pr.p); enableAttrs(A.aPos, A.aNor, A.aCol, A.iA, A.iB, A.iC);
  gl.uniformMatrix4fv(u.uVP, false, mVP); gl.uniform3f(u.uCam, camEx, camEy, camEz); gl.uniform3fv(u.uSkyCol, sk.sc); gl.uniform1f(u.uSkyLevel, sk.lvl); gl.uniform1f(u.uAmb, amb); setFogU(pr, fogNear, fogFar, fogCol); gl.uniform1f(u.uTime, LW16.t);
  { const F = typeof PLANTFEEL16 !== 'undefined' ? PLANTFEEL16 : null; if (u.uWt16) gl.uniform2f(u.uWt16, F ? F.wet : 0, F ? F.dew : 0); if (u.uEn16) gl.uniform1f(u.uEn16, F ? F.end : 1e5); }
  const pu = u['uPu9[0]'] || u.uPu9; if (pu) gl.uniform2fv(pu, F119.pu); if (u.uLy9) gl.uniform4fv(u.uLy9, VX89.lie); gl.uniform4f(u.uTip, 0, 0, 0, 1);
  if (leaf) { gl.uniform1i(u.uLeaf16, 0); if (u.uForm16) gl.uniform1i(u.uForm16, 2); gl.uniform1f(u.uQ16, LEAF16.form ? 1 : 0); gl.uniform1f(u.uTs, LW16.t); } else gl.uniform1i(u.uBark16, 0);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, leaf ? LEAF16.tex : LEAF16.bark);
  if (leaf) { gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, LEAF16.form); gl.activeTexture(gl.TEXTURE0); }
  for (const a of [A.iA, A.iB, A.iC]) ext.vertexAttribDivisorANGLE(a, 1); let sheet = null;
  for (let i = 0; i < LW16.n; i++) {
    const M = LW16.nm[i], n0 = leaf ? M.n0 : 0, n = leaf ? M.n - M.n0 : M.n0; if (n <= 0) continue;
    /* a mesh with a picture sheet of its own (the flowers, 055zzzzzzzzk) */
    if (leaf && (M.leaf16.sheet || null) !== sheet) leaf16Sheet(sheet = M.leaf16.sheet || null, u); const R = leaf16Rec(M.lname, M); leaf16Set(u, leaf, M, R);
    gl.bindBuffer(gl.ARRAY_BUFFER, M.buf); gl.vertexAttribPointer(A.aPos, 3, gl.FLOAT, false, 36, 0); if (A.aNor !== undefined) gl.vertexAttribPointer(A.aNor, 3, gl.FLOAT, false, 36, 12); gl.vertexAttribPointer(A.aCol, 3, gl.FLOAT, false, 36, 24);
    const o = LW16.off[i] * 48; gl.bindBuffer(gl.ARRAY_BUFFER, LW16.buf); gl.vertexAttribPointer(A.iA, 4, gl.FLOAT, false, 48, o); gl.vertexAttribPointer(A.iB, 4, gl.FLOAT, false, 48, o + 16); gl.vertexAttribPointer(A.iC, 4, gl.FLOAT, false, 48, o + 32);
    ext.drawArraysInstancedANGLE(gl.TRIANGLES, n0, n, LW16.cnt[i]); LW16.st.tris += n / 3 * LW16.cnt[i];
  }
  if (leaf && sheet) leaf16Sheet(null, u); if (TT.fall.length) leaf16Falls(pr, leaf);
  for (const a of [A.iA, A.iB, A.iC]) ext.vertexAttribDivisorANGLE(a, 0);
}
{ const old = ib82Flush; ib82Flush = function (sk, amb, fogNear, fogFar, fogCol) {
  if (LW16.ready && LW16.on && IB.ext && (LEAF16.ok || !LEAF16.tried)) try {
    if (leaf16Progs()) { leaf16Frame(); const o = leaf16Gather(); if (o) {
      try { const a = typeof pushers89 === 'function' ? pushers89() : null; if (a) F119.pu.set(a); else F119.pu.fill(1e5); } catch (_) { F119.pu.fill(1e5); }
      LW16.st.inst = o; LW16.st.tris = 0; gl.bindBuffer(gl.ARRAY_BUFFER, LW16.buf); gl.bufferData(gl.ARRAY_BUFFER, leaf16View(LW16.pool, LW16.view, o, 12), gl.STREAM_DRAW); gl.disable(gl.CULL_FACE);
      leaf16Pass(LW16.bark, false, sk, amb, fogNear, fogFar, fogCol); leaf16Pass(LW16.leaf, true, sk, amb, fogNear, fogFar, fogCol);
      IB82.st.inst += o; IB82.st.verts += LW16.st.tris * 3;
      /* leave things as the pass before did (012) */
      gl.enable(gl.CULL_FACE); if (typeof surf16Bind === 'function') surf16Bind(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, typeof tex !== 'undefined' ? tex : null);
      gl.useProgram(progE.p); enableAttrs(progE.a.aPos, progE.a.aNor); gl.bindBuffer(gl.ARRAY_BUFFER, cubeBuf); gl.vertexAttribPointer(progE.a.aPos, 3, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(progE.a.aNor, 3, gl.FLOAT, false, 24, 12);
    } } } catch (e) { if (!LW16.err) { LW16.err = String(e && e.stack || e).slice(0, 600); logErr?.(LW16.err, 'leaf light'); } }
  return old.apply(this, arguments); }; }

/* ---------- 5. shadows: the leaves' own shapes, at the age you see, moving with them ---------- */
{ const old = l116Mesh; l116Mesh = function (name) { const M = typeof IB82 !== 'undefined' && IB82.M[name]; return M && M.leaf16 && LW16.leaf ? null : old.apply(this, arguments); }; }
/* 036 cast each wild plant full grown whatever its age; the drawn mesh and size are remembered here instead */
const DRESS16 = new WeakMap();
if (typeof plFloraDress === 'function') { const old = plFloraDress; plFloraDress = function (f) { const r = old.apply(this, arguments); if (f && r) DRESS16.set(f, r); return r; }; }
{ const old = l116Casters; l116Casters = function (cx, cz) {
  const plan = F119.plan; if (!LW16.leaf || !plan || IN.on) return old.apply(this, arguments); let n0 = 0; F119.plan = null; try { treesAs16(cx, cz); n0 = old.apply(this, arguments) || 0; } finally { F119.plan = plan; }
  const R = Math.min(L116.R + 6, 40), R2 = R * R, one = f => { const dx = f.x - cx, dz = f.z - cz, d2 = dx * dx + dz * dz; if (d2 > R2 || (d2 > 17 * 17 && SMALL119.has(f.kind))) return; if (f.crop && (f.kind === 'onion' || f.kind === 'cabbage' || f.kind === 'wheat') && gone119(f)) return;
    let D = DRESS16.get(f); if (!D && typeof plFloraDress === 'function') { try { D = plFloraDress(f); } catch (_) {} } if (D && D.hide) return; const m = D && D.mesh || plantMesh119(f), M = IB82.M[m]; if (!M) return;
    const yaw = M.yaw ? hash81(Math.floor(f.x * 4), Math.floor(f.z * 4), 77) * 6.2832 : f.rot; l116Add(m, f.x, f.y - .03, f.z, yaw, D ? D.sx : f.s, D ? D.sy : f.s, D ? D.sz : f.s); n0++; };
  for (const b of bushes16()) if ((b.x - cx) ** 2 + (b.z - cz) ** 2 < 400) { const M = IB82.M[b.m]; l116Add(b.m, b.x, b.y, b.z, M && M.yaw ? hash81(Math.floor(b.x * 4), Math.floor(b.z * 4), 77) * 6.2832 : b.a, b.s, b.s, b.s); n0++; }
  for (const f of plan) one(f); if (F119.crops) for (const f of F119.crops) one(f); if (F119.extra) for (const f of F119.extra) one(f); return n0; }; }
/* 031 asked for a tree's shape by its kind alone and got whichever tree was dressed last: a sapling could throw a grown pine's shadow. Each now hands over its own */
function treesAs16(cx, cz) {
  const R2 = (L116.R + 10) ** 2, season = treeSeason();
  for (const tr of treeCanopies) { const dx = tr.x - cx, dz = tr.z - cz; if (dx * dx + dz * dz > R2 || tr.felled) continue; const P0 = tr._mc && tr._mc.P; if (!P0) continue;
    /* 031 left out the dead ones, standing or lying */
    if ((tr._phase === 'snag' || tr._phase === 'fallen') && P0.length === 1 && !treeTall(tr)) { const q = P0[0], M = IB82.M[q[0]]; l116Add(q[0], tr.x, tr.y + q[2], tr.z, M && M.yaw ? hash81(Math.floor(tr.x * 4), Math.floor(tr.z * 4), 77) * 6.2832 : 0, q[4], q[5], q[6]); continue; }
    const L = tr._l116 || (tr._l116 = { k: '', P: null, o: null });
    if (L.o === P0) continue; L.o = P0; L.P = P0; L.k = season + ':' + tr.h + ':' + tr.sp; }
}
HH.on('light116:shadow', function (Mx) {
  if (!LW16.leaf || !LEAF16.ok) return; const lvl = (S.quality ?? 1) === 0 ? 'L' : 'M', ext = IB.ext; leaf16Frame(); LW16.st.shade = 0;
  for (let pass = 0; pass < 2; pass++) { const pr = pass ? LW16.sl : LW16.so, u = pr.u, A = pr.a; let set = false;
    for (const [name, g] of L116C.g) { if (!g.n) continue; const M0 = IB82.M[name]; if (!M0 || !M0.leaf16) continue; const base = M0.leaf16.base, M = IB82.M[base + lvl] || M0; if (!M.buf) { ib82Mesh(M === M0 ? name : base + lvl); set = false; } if (!M.leaf16) continue;
      const n = pass ? M.n - M.n0 : M.n0; if (n <= 0) continue;
      if (!set) { set = true; gl.useProgram(pr.p); enableAttrs(...[A.aPos, A.aNor, A.aCol, A.iA, A.iB].filter(x => x !== undefined)); ext.vertexAttribDivisorANGLE(A.iA, 1); ext.vertexAttribDivisorANGLE(A.iB, 1); gl.uniformMatrix4fv(u.uL, false, Mx); gl.uniform1f(u.uTime, LW16.t); if (pass) { gl.uniform1i(u.uLeaf16, 0); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, LEAF16.tex); } }
      const R = leaf16Rec(name, M); leaf16Year(R, M.leaf16); leaf16Move(u, R);
      gl.bindBuffer(gl.ARRAY_BUFFER, M.buf); gl.vertexAttribPointer(A.aPos, 3, gl.FLOAT, false, 36, 0); gl.vertexAttribPointer(A.aNor, 3, gl.FLOAT, false, 36, 12); gl.vertexAttribPointer(A.aCol, 3, gl.FLOAT, false, 36, 24);
      gl.bindBuffer(gl.ARRAY_BUFFER, L116.ibuf); gl.bufferData(gl.ARRAY_BUFFER, leaf16View(g.d, g.v16 || (g.v16 = []), g.n, 7), gl.STREAM_DRAW); gl.vertexAttribPointer(A.iA, 4, gl.FLOAT, false, 28, 0); gl.vertexAttribPointer(A.iB, 3, gl.FLOAT, false, 28, 16);
      ext.drawArraysInstancedANGLE(gl.TRIANGLES, pass ? M.n0 : 0, n, g.n); LW16.st.shade += n / 3 * g.n; }
    if (set) { ext.vertexAttribDivisorANGLE(A.iA, 0); ext.vertexAttribDivisorANGLE(A.iB, 0); if (pass) gl.bindTexture(gl.TEXTURE_2D, typeof tex !== 'undefined' ? tex : null); } }
}, { id: 'claudeA-leaf16-shadow', owner: 'claudeA', order: -5 });

/* ---------- 6. small repairs in what draws the plants ---------- */
/* the dates hung at one height on every palm: they now follow the trunk of the palm they are on, and a young palm has none */
{ const old = ibAdd; ibAdd = function (mesh, x, y, z, yaw, sx, sy, sz, r, g, b, a, emit, sunF, bl) {
  if (typeof mesh === 'string') { const c0 = mesh.charCodeAt(0);
    if (c0 === 112 && mesh.startsWith('palmS')) { const k = Math.round(x * 8) * 65536 + Math.round(z * 8), v = (mesh.charCodeAt(5) - 48) * 1000 + y; if (LW16.palms.get(k) !== v) LW16.palms.set(k, v); }
    else if (mesh === 'drag82pdate') { const v = LW16.palms.get(Math.round(x * 8) * 65536 + Math.round(z * 8)); if (v !== undefined) { const st = Math.floor(v / 1000), y1 = v - st * 1000; if (st < 3) return; return old.call(this, mesh, x, y1 + (st === 4 ? 1.75 * sy : 0), z, yaw, sx, sy, sz, r, g, b, a, emit, sunF, bl); } } }
  return old.apply(this, arguments); }; }
/* the trees came from the block world and stood with their foot down inside the ground block, so every flare, root and fallen trunk was
   about a metre under the grass (055zzzzf and 055zzzzg already took the ground as a tree's foot). The foot now meets the drawn ground */
function treeFoot16(tr) {
  const v = typeof worldVer !== 'undefined' ? worldVer : 0; if (tr._ftv === v) return tr._ft; tr._ftv = v; let y = null; try { y = surfY(tr.x, tr.z); } catch (_) {}
  return tr._ft = (y == null || !(y === y) ? tr.y + 1 : Math.max(tr.y + .2, Math.min(tr.y + 2.4, y))) - .05;
}
/* what a plant looks like today was worked out for every plant in every frame, a handful of new objects each time. It changes over days:
   each plant now looks again about twice a second, at its own moment, or at once when the hour turns */
let now16 = 0, hour16 = -1; const EDGE16 = { builds: -1 };
/* the grass along the edges (031) grew across the paths too */
function bare16() { EDGE16.builds = HH.worn16 ? HH.worn16.builds : -1; if (typeof EDGE116 === 'undefined') return; for (const c of EDGE116.cells.values()) { let w = 0; const it = c.it; for (let i = 0; i < it.length; i++) if (worn82(it[i][1], it[i][3]) < 88) it[w++] = it[i]; EDGE116.n -= it.length - w; it.length = w; } }
if (typeof l116EdgeBuild === 'function') { const old = l116EdgeBuild; l116EdgeBuild = function () { const r = old.apply(this, arguments); try { bare16(); } catch (_) {} return r; }; }
const beat16 = () => { now16 = performance.now(); if (HH.worn16 && EDGE16.builds !== HH.worn16.builds) bare16(); try { hour16 = Math.floor(plNow() * 24); } catch (_) { hour16 = 0; } };
/* the scattered tufts, flowers and shrubs too. It is asked last, because the yard rule of 048 puts back any plant that stands on grass */
if (typeof gcValid82 === 'function') { const old = gcValid82; gcValid82 = function (it) { old.apply(this, arguments); if (it.ok && it.k !== 'rock' && worn82(it.x, it.z) > (it.k === 'tuft' || it.k === 'flw' ? 70 : 40)) it.ok = false; }; }
/* how long the answer about a plant holds: half a second within 14 metres, four seconds or so farther off (28 Dec 2026: working out how old and
   how tall every tree within 140 metres is, twice a second, took a sixth of the supper's frame, and all of them at once when the hour turned) */
const hold16 = (x, z, r) => { const dx = x - camEx, dz = z - camEz; return dx * dx + dz * dz < 196 ? 420 + r * 300 : 3200 + r * 2200; }, sameHour16 = h => h === hour16 || h < hour16 && h > hour16 - 3;
const BARE16 = { hide: true }, LOW16 = new Set(['bracken', 'tabaiba', 'rushb']);
if (typeof plFloraDress === 'function') { const old = plFloraDress; plFloraDress = function (f) {
  if (f && f._t16 > now16 && sameHour16(f._h16)) return f._d16; const r = f && LOW16.has(f.kind) && !f.crop && worn82(f.x, f.z) > 70 ? BARE16 : old.apply(this, arguments);
  if (f && typeof f === 'object' && now16) { f._d16 = r; f._h16 = hour16; f._t16 = now16 + hold16(f.x, f.z, Math.abs(f.x * 7.919) % 1); } return r; }; }
if (typeof plDressTree === 'function') { const old = plDressTree; plDressTree = function (tr, sp) {
  const v = typeof worldVer !== 'undefined' ? worldVer : 0, still = typeof TC112 !== 'undefined' && TC112.vis;
  /* the dead, the fallen and the kinds without a life of their own are held as well: hundreds of them were asked about again in every picture */
  if (tr && !still && tr._t16 > now16 && sameHour16(tr._h16) && tr._v16 === v) { PL.dress = tr._d16; return tr._r16; }
  let r = old.apply(this, arguments); const d = PL.dress;
  if (!tr || !d || !r || r === 'gone' || sp === 'dragonold' || !IB82.M[d.mesh]) { if (tr && now16) { tr._d16 = r && r !== 'gone' ? d : null; tr._r16 = r; tr._v16 = v; tr._h16 = hour16; tr._t16 = now16 + hold16(tr.x, tr.z, Math.abs(tr.x * 7.919 + tr.z * 3.77) % 1); } return r; }
  d.y0 = treeFoot16(tr) - tr.y; r = tr._lk = r + ':' + d.y0.toFixed(2); if (now16) { tr._d16 = d; tr._r16 = r; tr._v16 = v; tr._h16 = hour16; tr._t16 = now16 + hold16(tr.x, tr.z, Math.abs(tr.x * 7.919 + tr.z * 3.77) % 1); } return tr._lk; }; }
{ const old = treeModel; treeModel = function (sp) { const r = old.apply(this, arguments), d = PL.dress; if (d && d.y0 && d.sp === sp && r.length === 1 && r[0][0] === d.mesh) r[0][2] = d.y0; return r; }; }
{ const old = drawTreesI; drawTreesI = function () { beat16(); return old.apply(this, arguments); }; }
/* a felled tree goes over as the tree it was. 008 drew it from the old building pieces, and a palm or a pine turned into a brown lump as it fell */
{ const old = treeFallStart; treeFallStart = function (tr) {
  let d = null; try { plDressTree(tr, spOf(tr)); const q = PL.dress; if (LW16.ready && q && q.mesh && IB82.M[q.mesh] && IB82.M[q.mesh].leaf16) d = { mesh: q.mesh, sx: q.sx, sy: q.sy, sz: q.sz, t: q.tint, y: treeFoot16(tr) }; } catch (_) {}
  const n = TT.fall.length, r = old.apply(this, arguments), f = TT.fall[n]; if (d && f) { f.own16 = d; f.P = []; } return r; }; }
const FALL16 = new Float32Array(12);
function leaf16Falls(pr, leaf) {
  const u = pr.u, A = pr.a, ext = IB.ext; let any = false;
  for (const f of TT.fall) { const d = f.own16; if (!d) continue; const lv = (f.x - camEx) ** 2 + (f.z - camEz) ** 2 > 30 * 30 ? 'M' : '', name = IB82.M[d.mesh + lv] ? d.mesh + lv : d.mesh, M = ib82Mesh(name); if (!M || !M.leaf16) continue; const n0 = leaf ? M.n0 : 0, n = leaf ? M.n - M.n0 : M.n0; if (n <= 0) continue;
    const R = leaf16Rec(name, M), gone = 1 - f.fade, F = FALL16; leaf16Set(u, leaf, M, R); any = true; gl.uniform4f(u.uTip, Math.sin(f.dir), Math.cos(f.dir), Math.sin(f.th), Math.cos(f.th));
    F[0] = f.x; F[1] = d.y - gone * 1.4; F[2] = f.z; F[3] = M.yaw ? hash81(Math.floor(f.x * 4), Math.floor(f.z * 4), 77) * 6.2832 : 0; F[4] = d.sx * (leaf ? 1 - gone * .6 : 1); F[5] = d.sy * (leaf ? 1 - gone * .3 : 1); F[6] = d.sz * (leaf ? 1 - gone * .6 : 1); F[7] = 1; F[8] = F[9] = F[10] = d.t; F[11] = 0;
    gl.bindBuffer(gl.ARRAY_BUFFER, M.buf); gl.vertexAttribPointer(A.aPos, 3, gl.FLOAT, false, 36, 0); if (A.aNor !== undefined) gl.vertexAttribPointer(A.aNor, 3, gl.FLOAT, false, 36, 12); gl.vertexAttribPointer(A.aCol, 3, gl.FLOAT, false, 36, 24);
    gl.bindBuffer(gl.ARRAY_BUFFER, LW16.fbuf || (LW16.fbuf = gl.createBuffer())); gl.bufferData(gl.ARRAY_BUFFER, F, gl.STREAM_DRAW); gl.vertexAttribPointer(A.iA, 4, gl.FLOAT, false, 48, 0); gl.vertexAttribPointer(A.iB, 4, gl.FLOAT, false, 48, 16); gl.vertexAttribPointer(A.iC, 4, gl.FLOAT, false, 48, 32);
    ext.drawArraysInstancedANGLE(gl.TRIANGLES, n0, n, 1); }
  if (any) gl.uniform4f(u.uTip, 0, 0, 0, 1);
}
/* ---------- 7. the berry bushes, and ground that feet keep bare ---------- */
const BUSH16 = { by: new Map(), list: [], stale: false, clear: [], next: 0 };
/* each chunk of ground hands over its berry bushes when it is made, instead of baking three lumps into its mesh (009) */
if (typeof bushLumps === 'function') { const old = bushLumps; bushLumps = function (c) {
  if (!LW16.ready || (LEAF16.tried && !LEAF16.ok)) return old.apply(this, arguments); const k = c.cx + c.cz * 4096, L = [], x0 = c.cx * CH, z0 = c.cz * CH;
  for (let z = z0; z < z0 + CH; z++) for (let x = x0; x < x0 + CH; x++) { const h = terrainHeights[x + z * SX]; if (!(h >= 0 && h < SY - 2)) continue; const i = IDX(x, h + 1, z); if (world[i] !== BID.bush || saplingCellSet.has(i) || (typeof rfBand === 'function' && rfBand(x, z))) continue;
    const y = surfY(x + .5, z + .5); L.push({ x: x + .5, y: (y == null ? h + 1 : y) - .02, z: z + .5, s: .85 + hash3(x, z, 331, SEED) * .45, a: hash3(x, z, 333, SEED) * 6.28, m: 'mocan16' + (hash3(x, z, 335, SEED) < .5 ? 0 : 1) }); }
  if (L.length || BUSH16.by.has(k)) { BUSH16.by.set(k, L); BUSH16.stale = true; } }; }
function bushes16() { if (BUSH16.stale) { BUSH16.stale = false; BUSH16.list.length = 0; for (const L of BUSH16.by.values()) for (const b of L) BUSH16.list.push(b); } return BUSH16.list; }
function bushAdd16() { if (LW16.ready && !IN.on) { const R = bmOn ? 90 : 62, fx = bmOn ? bm.fx : camEx, fz = bmOn ? bm.fz : camEz, eyes = ownEyes82();
  for (const b of bushes16()) { const dx = b.x - fx, dz = b.z - fz, d2 = dx * dx + dz * dz; if (d2 > R * R || (!eyes && !bmOn && d2 < .8) || !frusSphere(b.x, b.y + .5, b.z, 1.1)) continue; ibAdd(b.m, b.x, b.y, b.z, b.a, b.s, b.s, b.s, 1, 1, 1, 1, 0, 1, 0); } } }
{ const old = scatterDraw82; scatterDraw82 = function () { const r = old.apply(this, arguments); bushAdd16(); return r; }; }
/* the meadow sets its own tuft builders each time the edges are remade (055zc): ours go back in */
if (typeof meadDefs113 === 'function') { const old = meadDefs113; meadDefs113 = function () { const r = old.apply(this, arguments); if (LW16.ready) plants16Again(); return r; }; }
/* wood first in each mesh and leaves after, so each pass draws one piece. Called by the builders of 055zzzzz4 */
// Homeward (75). Keep the ordering and float rounding of the old two-copy
// partition, but write straight into the array that ib82Mesh uploads.
const oldMesh75 = /[?&]mesh75=old(?:&|$)/.test(location.search);
let SHELF75 = new Float32Array(0), SHELF75T = 0;
function leaf16Sort(M, s) {
  if (oldMesh75) return leaf16SortOld(M, s);
  const V = s.V;
  let wood = 0;
  for (let i = 8; i < V.length; i += 27) {
    const type = Math.floor(Math.fround(V[i]) + .0005);
    if (type !== 1 && type !== 3) wood += 27;
  }
  M.n0 = wood / 9;
  /* one shelf for all of them: ib82Mesh sends the list to the chip at once and keeps nothing of it. A list of its own for each was 36 MB thrown away in the first minute (31 Dec 2026) */
  if (SHELF75.length < V.length) SHELF75 = new Float32Array(Math.ceil(V.length * 1.25));
  clearTimeout(SHELF75T); SHELF75T = setTimeout(() => { SHELF75 = new Float32Array(0); }, 20000);   /* 5 MB: put away when no plant has been made for a while */
  const sorted = SHELF75.subarray(0, V.length);
  let trunk = 0, leaves = wood;
  for (let i = 0; i < V.length; i += 27) {
    const type = Math.floor(Math.fround(V[i+8]) + .0005);
    const leaf = type === 1 || type === 3, to = leaf ? leaves : trunk;
    for (let j = 0; j < 27; j++) sorted[to+j] = V[i+j];
    if (leaf) leaves += 27;
    else trunk += 27;
  }
  s.V = sorted;
}
function leaf16SortOld(M, s) { const V = s.V, n = V.length / 27, T = new Float32Array(V); let o = 0, n0 = 0; for (let p = 0; p < 2; p++) { for (let i = 0; i < n; i++) { const ty = Math.floor(T[i * 27 + 8] + .0005), leaf = ty === 1 || ty === 3; if (leaf !== !!p) continue; for (let j = 0; j < 27; j++) V[o++] = T[i * 27 + j]; } if (!p) n0 = o / 9; } M.n0 = n0; }
if (leaf16Progs()) { plants16(); LW16.ready = true; }
window.LW16 = LW16;
/* ===================== [LEAF LIGHT 16] END ===================== */
