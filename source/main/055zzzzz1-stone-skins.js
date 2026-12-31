/* ===================== [STONE SKINS 16] BEGIN · owner claudeA · HH.skins16 =====================
   Jessie, 23 Dec 2026: "I'm thinking leveling up the plants, and homes, also the stones ... I'm going for realism" and "Also the
   cliffs and stones and natural terrains also need a level up, they need realism as well".

   What it does: puts the baked surfaces of 055zzzzz on three things that were one flat colour a corner:
     homes    the dry stone of the round houses gets a basalt crust, holes, cracks and lichen; the earth roofs get real turf
     boulders the vale's rocks and cairns (012 ib82)
     stones   the loose stones lying on sand, earth and rock (000 meshChunk, 007 drawDeco). They were three pale greys and were
              lit as if they were grass, with the ground's slope instead of their own, so on black sand they glowed white
   How: every lit shader passes through l116Patch (031) once, when it is linked. This wraps it last and rewrites those three.
   Nothing is added per frame, and a shader whose text has changed is left as it was and named in SKIN16.miss (the test reads it).

   Research (docs/VILLAGE-REALISM.md): [S] houses of the time were round or oval, of dry unhewn stone, half sunk, with a roof of
   beams under earth. [S] the island's rock is dark basalt, full of gas holes. [G] how much lichen and how dry the turf. */
const SKIN16 = { miss: [], done: {}, loc: null, STONE: /^(rock82|cairn835|spiral834)/, OLD: /^dragold82/, SAND: /^home16(pit|heap)/ };
const SKIN16_WORDS = `
vec3 gSk=vec3(0.);float gSkO=1.;
/* a stone: its colour, how open its cracks are, and the leaning of its broken face */
vec3 skStone(SFQ vec3 w,vec3 N,vec3 C,float s,float amt,float rust){vec3 b;vec4 t=sfR3(w*s,sfW(N),b);float g=dot(C,vec3(.3,.59,.11));gSk=sfRock(t,mix(C,vec3(g)*vec3(1.03,1.,.95),.7),rust);gSkO=mix(.5,1.,t.a);return normalize(N+b*amt);}
`;
/* the old dragon tree. Its scan carries colour but no bark, so it stood there like clay. [S, the art brief] a bundle of aerial roots grown together into
   flutes: grey-brown, ridged along its length, paler where the ridges catch the weather. The leaves keep the scan's own colour */
const SKIN16_OLD = `
/* black sand turned over by hand (055zzzzzzz4): clods and grains, darker where it is still wet from below */
vec3 skSand(SFQ vec3 w,vec3 N,vec3 C){vec3 a=sfW(N);vec4 t=sfS(w.xz*.62)*a.y+sfS(w.zy*.62+.3)*a.x+sfS(w.xy*.62+.6)*a.z,u=sfS(w.xz*2.3+.17)*a.y+sfS(w.zy*2.3)*a.x+sfS(w.xy*2.3)*a.z;vec2 q=t.rg*2.-1.,k=u.rg*2.-1.;
 gSk=C*(.34+1.02*t.b)*(.50+.96*u.b);gSkO=mix(.5,1.,t.a)*mix(.7,1.,u.a);vec3 b=vec3(q.x,0.,q.y)*.85+vec3(k.x,0.,k.y)*.8;return normalize(N+b*a.y+vec3(0.,q.y+k.y*.7,q.x+k.x*.7)*a.x+vec3(q.x+k.x*.7,q.y+k.y*.7,0.)*a.z);}
vec3 skOld(SFQ vec3 w,vec3 N,vec3 C){float grn=smoothstep(-.005,.03,C.g-max(C.r,C.b));if(grn>.98){gSk=C;return N;}vec3 a=sfW(N);
 float tw=sin(w.y*.55+w.x*.4)*.16+sin(w.y*1.3+w.z*.7)*.05;vec4 x=sfR(vec2((w.z+tw)*.62,w.y*.115)),z=sfR(vec2((w.x-tw)*.62+.3,w.y*.115)),y=sfR(w.xz*.4);vec4 t=x*a.x+z*a.z+y*a.y;
 vec4 u=sfS(vec2(w.z*1.5,w.y*.42))*a.x+sfS(vec2(w.x*1.5,w.y*.42))*a.z+sfS(w.xz*.9)*a.y;
 vec3 b=vec3(0.,(x.g*2.-1.)*.25,x.r*2.-1.)*a.x+vec3(z.r*2.-1.,(z.g*2.-1.)*.25,0.)*a.z+vec3(y.r*2.-1.,0.,y.g*2.-1.)*a.y;b.xz+=(u.rg*2.-1.)*.35*(1.-a.y);
 float L=dot(C,vec3(.3,.59,.11)),k=smoothstep(.16,.74,t.b*.62+u.b*.5);vec3 bk=mix(vec3(.095,.078,.06),vec3(.37,.33,.27),k)*mix(.5,1.,t.a)*(.62+.72*L);
 gSk=mix(bk,C,grn);gSkO=mix(mix(.5,1.,t.a),1.,grn);return normalize(N+b*.85*(1.-grn));}
`;
/* the same words the ground uses for its grass (038 g9grass), so a turf roof belongs to the field round it */
const SKIN16_HOME = `
varying vec3 vHN;uniform sampler2D uL116Hn;uniform float uL116HW,uSkDry;
float skN(SFQ vec2 p){SFQ vec2 i=floor(p);vec2 f=fract(p);f=f*f*(3.-2.*f);vec4 q=fract(sin(vec4(dot(i,vec2(12.9,78.2)),dot(i+vec2(1.,0.),vec2(12.9,78.2)),dot(i+vec2(0.,1.),vec2(12.9,78.2)),dot(i+1.,vec2(12.9,78.2))))*437.58);return mix(mix(q.x,q.y,f.x),mix(q.z,q.w,f.x),f.y);}
vec3 skHome(SFQ vec3 w,vec3 N,vec3 C){float mx=max(C.r,max(C.g,C.b)),mn=min(C.r,min(C.g,C.b));
 float grn=max(smoothstep(.004,.035,C.g-max(C.r,C.b)),smoothstep(.03,.11,(C.g-max(C.r,C.b))/max(mx,.02))),/* a dark turf is turf too */wood=smoothstep(.42,.6,(mx-mn)/max(mx,.01))*(1.-grn);
 float lime=smoothstep(.44,.6,dot(C,vec3(.3,.59,.11)))*(1.-grn);
 ${L116.der ? '/* the turf bank\'s upright edge was built with the normal of its flat top, and was lit like a ceiling: black. The face itself knows better (25 Dec) */ if(grn>.5){vec3 g5=cross(dFdx(w),dFdy(w));float l5=length(g5);if(l5>1e-9){g5/=l5;if(dot(g5,uL116Cam-w)<0.)g5=-g5;if(dot(g5,N)<.55)N=g5;}}' : ''}vec3 n=N;/* a stone laid by 055zzzzz7 carries a number of its own: its cracks don't run on into the next one */float own=vE>.01&&vE<.5?vE:0.,mo=0.,oc=0.;/* what has come onto a laid stone (HH.each16, 055zzzzzzzzp): its green is moss and no turf, its red is ochre from a hand */if(own>0.){mo=smoothstep(.0,.40,(C.g-max(C.r,C.b))/max(mx,.02));/* how much ochre lies on it (the corners mix it into the stone's colour: a pink blur), and that taken off again: the stone's own colour. No stone of the walls is red enough to be taken for it */oc=clamp((C.r-1.08*C.g)/.324,0.,.8)*smoothstep(.85,.50,(C.g-C.b)/max(C.r-C.g,.01));grn=0.;wood*=(1.-mo)*(1.-min(1.,oc*4.));if(oc>.01){C=max((C-oc*vec3(.40,.07,.04))/(1.-oc),vec3(.02));}}SFQ vec3 wo=w+vec3(own*71.,own*37.,own*53.);if(grn<.98){n=skStone(wo,N,C,own>0.?.72:.6,.95*(1.-wood)*(1.-lime),0.);gSk=mix(gSk,C*(.72+.6*gSkO*gSkO),wood);gSkO=mix(gSkO,1.,wood);
  if(mo+oc>.01){vec4 b1=sfS(vec2(w.x+w.z*.7,w.y+w.z*.3)*1.6),b2=sfS(vec2(w.x-w.z*.8,w.y)*7.);/* the picture's blue keeps close to the middle: stretched */float e=(b1.b-.5)*2.6+(b2.b-.5)*1.7,k=smoothstep(.36,.80,mo+e*.62)*step(.01,mo);vec3 ms=mix(vec3(.052,.066,.022),mix(vec3(.128,.150,.050),vec3(.165,.150,.062),smoothstep(.44,.6,b1.a)),smoothstep(.30,.72,b2.b+(gSkO-.8)*.3));gSk=mix(gSk,ms,k*.92);n=normalize(mix(n,N+vec3(b2.x-.5,b2.y-.5,b2.x-b2.y)*1.1,k));
   if(oc>.01){/* rubbed on by a hand, year after year: a thin stain in the stone, and over it the strokes of fingers, two centimetres wide, where the grain took the colour */
    vec2 tg=normalize(vec2(N.z,-N.x)+1e-4);float u1=dot(w.xz,tg),s1=skN(vec2(u1*46.+w.y*9.,w.y*5.)),s2=skN(vec2(u1*38.-w.y*14.+7.,w.y*4.+3.)),gr=skN(vec2(u1,w.y)*150.);
    gSk=mix(gSk,gSk*vec3(1.02,.64,.44),smoothstep(.22,.62,oc+(b2.b-.5)*.5+(s2-.5)*.4)*.60);k=smoothstep(.44,.74,oc*.95+(max(s1,s2*.9)-.5)*.75+(b2.b-.5)*.5+(gr-.5)*.22);gSk=mix(gSk,vec3(.262,.102,.052)*(.55+.9*gSkO*b2.b),k*.85);}}
  /* the soil that shows under the edge of a sod: no rock, but earth with roots in it */ float so1=own>0.?0.:wood*smoothstep(.135,.100,dot(C,vec3(.3,.59,.11)));if(so1>.01){vec4 t1=sfT(vec2(w.x+w.z,w.y*2.2)*.9),t2=sfS(vec2(w.x-w.z,w.y)*3.1);gSk=mix(gSk,mix(vec3(.098,.071,.046),vec3(.262,.192,.122),smoothstep(.30,.72,t1.b*.55+t2.b*.45)),so1);gSkO=mix(gSkO,.6+.4*t1.b,so1);n=normalize(mix(n,N+vec3(t2.x-.5,t2.y-.5,t2.x-.5)*1.2,so1));}
  
  /* the settlers' limed walls: trowelled plaster, not rock */
  if(lime>.01){vec4 s=sfS(vec2(w.x+w.z,w.y)*.3);gSk=mix(gSk,C*(.78+.45*s.b),lime);gSkO=mix(gSkO,1.,lime);}}
 if(grn>.02){vec3 a=sfW(N);vec4 t=sfT(w.xz*.56)*a.y+sfT(w.zy*.56+.3)*a.x+sfT(w.xy*.56+.6)*a.z;float pv=skN(w.xz*.7+w.y)*.6+skN(w.xz*1.9-w.y)*.4,dry=clamp(.3+uSkDry*.5+(pv-.5)*.9,.1,.92);
  float dd=mix(dry,smoothstep(dry+.22,dry-.22,t.a),.65);vec3 c=mix(mix(vec3(.094,.112,.046),vec3(.146,.156,.068),pv),mix(vec3(.232,.208,.13),vec3(.19,.171,.106),skN(w.xz*2.7)),dd)*(.64+1.0*t.b)*1.05;
  vec2 q=t.rg*2.-1.;gSk=mix(gSk,c,grn);gSkO=mix(gSkO,.5+.5*smoothstep(.1,.5,t.b),grn);n=normalize(mix(n,N+(vec3(q.x,0.,q.y)*a.y+vec3(0.,q.y,q.x)*a.x+vec3(q.x,q.y,0.)*a.z)*.5,grn));
   /* where the bank was cut upright you see the earth it is made of, not a lawn standing on edge (25 Dec) */
   float cut=grn*smoothstep(.62,.22,abs(N.y)+.3*(t.b-.5));vec3 so=mix(vec3(.205,.15,.098),vec3(.30,.235,.165),pv)*(.6+.8*t.b);gSk=mix(gSk,so,cut*.82);}
 /* the wall stands in the ground: less sky reaches its foot */
 float up=w.y-texture2D(uL116Hn,vec2(min((w.x+.5)*uL116HW,.9984)*.5,(w.z+.5)*uL116HW)).b*${SY.toFixed(1)};gSkO*=mix(.7,1.,smoothstep(-.2,1.1,up)); /* was .42: the open sky (055zzzzzy) and the shadow map already count the slope and the wall itself */return n;}
`;
function skin16(r, vs, fs) {
  let name = '', v = r.vs, f = r.fs;
  const put = (a, b, tag) => { if (f.indexOf(a) < 0) { SKIN16.miss.push(name + ':' + tag); return false; } f = f.replace(a, () => b); return true; };
  const putv = (a, b, tag) => { if (v.indexOf(a) < 0) { SKIN16.miss.push(name + ':' + tag); return false; } v = v.replace(a, () => b); return true; };
  const words = extra => { const m = /void\s+main\s*\(\s*\)\s*\{/.exec(f); f = f.slice(0, m.index) + surf16Lib() + SKIN16_WORDS + extra + f.slice(m.index); };
  const flip = 'if(dot(n116,V116)<0.)n116=-n116;', hem = 'vec3 hem116=mix(uL116G,uL116F,up116);', amb = 'L116P=l116pts(vL116W,n116);';
  if (vs.indexOf('attribute float aE;') >= 0 && fs.indexOf('uniform sampler2D uLit;') >= 0) {
    name = 'homes'; words(SKIN16_HOME);
    putv('void main(){vec3 p=aPos;', 'varying vec3 vHN;void main(){vHN=aNor;vec3 p=aPos;', 'normal out');
    put('vec3 n116=normalize(cross(dFdx(vL116W),dFdy(vL116W)));', 'vec3 n116=normalize(vHN);', 'normal in');
    put(flip, flip + 'n116=skHome(vL116W,n116,vC);', 'surface');
    put(hem, 'vec3 hem116=mix(uL116G,uL116F,up116)*gSkO;', 'open sky'); put(amb, 'L116A*=gSkO;' + amb, 'shade');
    /* the old light leaned on a made-up sun for every wall; the real one is in lit already */
    put('*uAmb+L116P))*vS;', '*uAmb+L116P))*mix(vS,1.,step(.5,uL116On));', 'made-up sun'); put('vec3 c=vC*lit;', 'vec3 c=(uL116On>.5?gSk:vC)*lit;', 'colour');
  } else if (fs.indexOf('uniform vec4 uLifeC,uLifeD;') >= 0 && vs.indexOf('attribute vec4 iC;') >= 0) {
    name = 'boulders'; words('uniform float uStone16;' + SKIN16_OLD);
    put(flip, flip + `if(uStone16>2.5)n116=skSand(vL116W,n116,vC);else if(uStone16>1.5)n116=skOld(vL116W,n116,vC);else if(uStone16>.5)n116=skStone(vL116W,n116,vC*1.15,.9,.9,step(vL116W.y,${(SEA + 5).toFixed(1)}));`, 'surface');
    put(hem, 'vec3 hem116=mix(uL116G,uL116F,up116)*gSkO;', 'open sky'); put(amb, 'L116A*=gSkO;' + amb, 'shade');
    put('*vBl)*vS;', '*vBl)*(uStone16*uL116On>.5?1.:vS);', 'made-up sun'); put('vec3 col=vC*lit;', 'vec3 col=(uStone16*uL116On>.5?gSk:vC)*lit;', 'colour');
  } else if (vs.indexOf('attribute float aW;') >= 0 && vs.indexOf('uWind') >= 0) {
    name = 'stones'; words('varying vec3 vNr;varying float vWk;float gSt=0.;');
    putv('void main(){vec3 p=aPos;', 'varying vec3 vNr;varying float vWk;void main(){vNr=aNor;vWk=aW;vec3 p=aPos;', 'normal out');
    /* weight 0 does not sway: stones, and the fences' wood, which is told by its colour. Near the water they are round; higher up they are broken */
    put('n116=g116;}', `n116=g116;}if(vWk<.01){float mx=max(vC.r,max(vC.g,vC.b)),wd=smoothstep(.25,.45,(mx-min(vC.r,min(vC.g,vC.b)))/max(mx,.01));gSt=1.;n116=normalize(vNr);if(dot(n116,V116)<0.)n116=-n116;${L116.der ? `vec3 fc=normalize(cross(dFdx(vL116W),dFdy(vL116W)));if(dot(fc,V116)<0.)fc=-fc;n116=normalize(mix(n116,fc,.7*smoothstep(${(SEA + 1.6).toFixed(1)},${(SEA + 3).toFixed(1)},vL116W.y)*(1.-wd)));` : ''}n116=skStone(vL116W,n116,vC,1.3,.85*(1.-wd),step(vL116W.y,${(SEA + 5).toFixed(1)}));gSk=mix(gSk,vC*(.7+.6*gSkO),wd);}`, 'surface');
    put('float w116=.6;', 'float w116=gSt>.5?0.:.6;', 'grass light'); put('float tr116=.5*', 'float tr116=(gSt>.5?0.:.5)*', 'leaf light');
    put(hem, 'vec3 hem116=mix(uL116G,uL116F,up116)*gSkO;', 'open sky'); put(amb, 'L116A*=gSkO;' + amb, 'shade');
    put('*uAmb+L116P))*vS;', '*uAmb+L116P))*(gSt>.5?.62+.38*smoothstep(-.6,.5,vNr.y):vS);', 'made-up sun'); put('post(vC*lit,vD)', 'post((gSt>.5?gSk:vC)*lit,vD)', 'colour');
  } else return r;
  SKIN16.done[name] = (SKIN16.done[name] || 0) + 1; return { vs: v, fs: f };
}
if (typeof l116Patch === 'function') { const old = l116Patch; l116Patch = function (vs, fs) { const r = old.apply(this, arguments); if (!r || !r.fs) return r; try { return skin16(r, vs, fs); } catch (e) { SKIN16.miss.push('error ' + String(e && e.message || e).slice(0, 120)); return r; } }; }
if (typeof l116Link === 'function') { const old = l116Link; l116Link = function (vs, fs) { const pr = old.apply(this, arguments); if (pr && pr.u && pr.u.uSfR) { const was = gl.getParameter(gl.CURRENT_PROGRAM); surf16Units(pr); gl.useProgram(was); } return pr; }; }
/* the island's dry-stone walls, terraces and old ruins (054h) go through the homes' shader too, but their stones were pale brick colours, so a
   ruin on the south beach read as a castle. The same basalt as everything else, a few weathered brown */
if (typeof STW_COL111 !== 'undefined') STW_COL111.splice(0, STW_COL111.length, [.29, .265, .235], [.25, .243, .234], [.215, .2, .183], [.33, .3, .255], [.19, .182, .174], [.285, .235, .19]);
/* which of the instanced shapes are stone. Asked once a shape a frame, while its own shader is in use (the same place as 036 and 054) */
{ const old = ib82Mesh; ib82Mesh = function (name) { const m = old.apply(this, arguments);
  if (F119.inFlush && IB82.prog && IB82.prog.p) { const p = IB82.prog.p; if (!SKIN16.loc || SKIN16.loc.p !== p) SKIN16.loc = { p, u: gl.getUniformLocation(p, 'uStone16') };
    if (m.stone16 === undefined) m.stone16 = SKIN16.STONE.test(name) ? 1 : SKIN16.OLD.test(name) ? 2 : SKIN16.SAND.test(name) ? 3 : 0; if (SKIN16.loc.u) gl.uniform1f(SKIN16.loc.u, m.stone16); }
  return m; }; }
/* how dry the season has made the turf on the roofs: the same number the ground's grass gets (038) */
{ const old = drawHouses; drawHouses = function () { const pr = HS.prog, u = pr && pr.u && pr.u.uSkDry; if (u) { gl.useProgram(pr.p); gl.uniform1f(u, G119.dry ?? .4); } return old.apply(this, arguments); }; }
window.SKIN16 = SKIN16;
/* ===================== [STONE SKINS 16] END ===================== */
