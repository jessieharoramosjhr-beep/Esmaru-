/* ============================================================
   STUDIO: ANIMALS, AND THE OLDER BODIES (30 December 2026). HH.photoBeasts16
   ------------------------------------------------------------
   Jessie: "add it so that you could add wounds wherever to like either like the characters or animals or whatever, so that it's easier to like do whatever scene" · "you should be able to like drag the lighting".
   Two gaps, one cause: animals and the islanders who still have the older kind of body are drawn by shaders of their own, which knew nothing of a wound, or of the studio's lamps and its eraser.
     - fur (FUR111), the cat (CB130), the plain animals (HMESH) and the island goat (GOAT16) learn wounds (lamps and eraser they have through 03-light);
     - the older people (HU.prog) learn the lamps and the eraser.
   A wound on an animal: it.wounds [{ kind, p, n, t, size, wide, turn, bleed, run, age, seed }]. For a goat p is the place on the goat as it stands at rest, so the wound stays on its skin whatever it does;
   for all others it is measured from where the animal stands and which way it looks (dn: 1 when it was made on one that lies). Six at most.
   What blood does on hair: it wets and mats it round the wound, runs down in strands, and dries dark brown; light no longer comes back from the single hairs. The look is by eye [G].
   Only while the studio, or a scene made in it, is open: the programs are the game's own again afterwards (03-light, forget).
   ============================================================ */
HH.photoBeasts16 = (() => {
  'use strict';
  const S = HH.photo16, PL = HH.photoLight16, M = { err: null, n: 0 }; if (!S || !S.open || !PL || !PL.exchange) return M;
  const { sin, cos, min, max, hypot, abs, sign } = Math, NW = 6, bad = (w, e) => { if (!M.err) { M.err = w + ': ' + String(e && e.stack || e).slice(0, 500); try { logErr(M.err, 'photoBeasts16'); } catch (_) {} } };
  M.KINDS = { cut: 'Cut', stab: 'Stab', chop: 'Axe wound', arrow: 'Arrow hole', bite: 'Bite', claw: 'Claw marks', scrape: 'Graze', blunt: 'Matted blood' }; const KN = Object.keys(M.KINDS);

  /* uWp place, half its length · uWn outward, kind · uWt along the cut, half its width · uWq how far it has run (m), age 0 to 1, seed, how hard it bled · uWg which way is down, how many */
  const WOUND = `
uniform highp vec4 uWp[${NW}];uniform vec4 uWn[${NW}],uWt[${NW}],uWq[${NW}],uWg;uniform float uPk16;
float w16h(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float w16n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 e=vec2(0.,1.);return mix(mix(mix(w16h(i),w16h(i+e.yxx),f.x),mix(w16h(i+e.xyx),w16h(i+e.yyx),f.x),f.y),mix(mix(w16h(i+e.xxy),w16h(i+e.yxy),f.x),mix(w16h(i+e.xyy),w16h(i+e.yyy),f.x),f.y),f.z);}
/* the colour of blood and flesh there, and how much of it covers the coat; wst16: how far the hair round it is only stained. hair: how deep the hair stands, 0 to 1 (it soaks lowest first), -1 for bare hide */
float wst16;
vec4 wound16(highp vec3 w,float hair){vec3 c=vec3(0.);float a=0.;wst16=0.;for(int i=0;i<${NW};i++){if(float(i)>=uWg.w)break;highp vec3 d0=w-uWp[i].xyz;vec3 d=d0,N=uWn[i].xyz,T=uWt[i].xyz,B=cross(N,T);float L=uWp[i].w,W=uWt[i].w,K=uWn[i].w,dn=dot(d,N),run=uWq[i].x,age=uWq[i].y,sd=uWq[i].z,bl=uWq[i].w;
 if(dn>.10+L||dn<-.10-L*1.2-run*.6||dot(d,d)>(L+run+.12)*(L+run+.12)*1.6)continue;float x=dot(d,T),y=dot(d,B),n=w16n(d*64.+sd*7.),n2=w16n(d*230.+sd*3.),deep=0.,edge=0.;vec2 q=vec2(x,y);
 if(K<3.5){float wd=max(W,.0015),e=length(vec2(x/L,y/wd))+(n2-.5)*.34;deep=smoothstep(1.05,.55,e);edge=smoothstep(1.9,1.,e);}          /* cut, stab, axe, the hole of an arrow: a slit that gapes in its middle */
 else if(K<4.5){float r=length(q),an=atan(y,x),st=.5236,k=floor(an/st+.5)*st,rr=L*(.86+.12*sin(k*5.+sd));vec2 o=vec2(cos(k),sin(k)*.82)*rr;float t=length(q-o)/(L*.13+.0012);deep=smoothstep(1.1,.5,t+(n2-.5)*.3)*step(.18,w16h(vec3(k*3.+9.,sd,1.)));edge=smoothstep(2.4,.9,t)*.8;float tr=smoothstep(.62,.2,r/L+(n-.5)*.9)*smoothstep(.45,.8,bl);deep=max(deep,tr);}   /* bite: the teeth in two bows, torn out in the middle when it was a hard one */
 else if(K<5.5){float sp=max(W*3.2,L*.26),j=clamp(floor(y/sp+2.),0.,3.),yy=y-(j-1.5)*sp-x*x/L*.12*(j-1.5),xx=x+(j-1.5)*L*.09,ll=L*(.8+.2*w16h(vec3(j,sd,2.))),e=length(vec2(xx/ll,yy/max(W,.0013)))+(n2-.5)*.4;deep=smoothstep(1.05,.5,e);edge=smoothstep(2.1,1.,e);}   /* claws: four lines, a little fanned */
 else if(K<6.5){float e=length(vec2(x/L,y/(L*.55)));deep=smoothstep(1.,.5,e)*smoothstep(.52,.8,w16n(vec3(x*30.,y*260.,sd)))*.8;edge=smoothstep(1.2,.5,e)*.35;}
 /* down over the hide, and across it: blood goes the way the hairs lie wet, so everything it does is drawn out downwards */
 vec3 dw=uWg.xyz-N*dot(uWg.xyz,N);float sl=length(dw);dw=sl>.12?dw/sl:B;vec3 sh=cross(N,dw);float fall=smoothstep(.12,.45,sl),h=dot(d,dw),s=dot(d,sh),ex=max(L*abs(dot(T,sh)),L*.34)+W,ey=L*abs(dot(T,dw))+W;
 float s1=w16n(vec3(s*150.,h*mix(150.,19.,fall),sd)),s2=w16n(vec3(s*430.,h*mix(400.,52.,fall),sd+3.)),sk=s1*.62+s2*.38-.5,dp=hair<0.?0.:(.5-hair)*.45,on=smoothstep(.03,.3,bl);
 /* matted: close round the wound */
 float r=length(vec2(x/(L*1.1+.012*bl+W),y/(W*1.5+L*.26+.018*bl))),m0=.95-r+sk*(.25+.65*smoothstep(-ey*.7-.004,ey*.4+.004,h))+(n-.5)*.6+dp,mat=smoothstep(0.,.28,m0)*on,stn=smoothstep(-.34,.12,m0)*on;
 /* soaked: a ragged apron under it */
 float g=0.;if(run>.004&&fall>0.){float hl=run*(.24+.14*w16h(vec3(sd,4.,4.)))+.006,hd=clamp(h/hl,0.,1.5),u=(s+(w16n(vec3(h*13.,sd,6.))-.5)*ex*.9)/((ex*.92+.005)*(1.-.38*min(hd,1.))),m1=.80-u*u-hd+sk*1.35+(n-.5)*.6+dp-1.6*smoothstep(.2,1.4,-h/(ey+.006));g=smoothstep(.02,.3,m1);stn=max(stn,smoothstep(-.34,.14,m1));
  /* and what runs on from there: few, never two alike, finding their way between the hairs */
  for(int j=0;j<3;j++){float fj=float(j),r1=w16h(vec3(fj+1.,sd,5.)),r2=w16h(vec3(sd,fj+2.,8.)),o=(fj-1.)*.58*ex+(r1-.5)*ex*.6,le=run*(.40+.60*r2),t=h/le,wb=((w16n(vec3(h*11.+r1*40.,fj*7.+sd,2.))-.5)*.034+(w16n(vec3(h*47.,fj+sd,9.))-.5)*.008)*smoothstep(0.,.09,h),wi=(.0026+.0050*bl*r1)*(.62+.8*w16n(vec3(h*34.,fj*3.,sd)))*(1.-.4*clamp(t,0.,1.))*(1.+.7*smoothstep(.8,.97,t)),e=abs(s-o-wb)/wi+sk*1.3-dp,cutoff=step(0.,h)*(1.-smoothstep(le*.96,le,h+sk*.02));g=max(g,smoothstep(1.35,.6,e)*cutoff);stn=max(stn,smoothstep(2.6,1.,e)*cutoff*.8);}g*=fall;}
 float wet=max(max(mat,g),edge*.85),thick=clamp(mat*.6+g*.35+deep-(1.-n)*.35,0.,1.);
 vec3 fresh=mix(vec3(.205,.020,.016),vec3(.105,.009,.009),thick),dry=mix(vec3(.112,.042,.029),vec3(.060,.021,.016),thick),bd=mix(fresh,dry,smoothstep(0.,.6,age)),fl=mix(mix(vec3(.27,.040,.034),vec3(.085,.008,.009),smoothstep(.35,.9,deep+n*.2)),vec3(.075,.022,.019),age*.8);
 wet*=.965;c=mix(c,bd*(.72+.56*n2),wet);a=max(a,wet);c=mix(c,fl*(.65+.7*n2),deep);a=max(a,deep);wst16=max(wst16,stn);}return vec4(c,a);}
vec3 st16(vec3 k){return k*mix(vec3(1.),vec3(.50,.135,.105),wst16*.9);}
vec4 pick16(float z){vec4 e=fract(clamp(z,0.,.99999)*vec4(1.,255.,65025.,16581375.));e-=e.yzww*vec4(1./255.,1./255.,1./255.,0.);return e;}
`;
  const HEAD = `
#define L116Q highp
uniform highp vec4 uL116PL[${PL.N}],uL116PC[${PL.N}];uniform highp vec3 uCm16;
L116Q float l116u(L116Q vec4 c){return dot(c,vec4(1.,1./255.,1./65025.,1./16581375.));}
${PL.GLX}
vec3 lamps16(highp vec3 w,vec3 n){vec3 s=vec3(0.);for(int i=0;i<${PL.N};i++){if(uPhD[i].w<.5||uL116PL[i].w<=0.)continue;highp vec3 d=uL116PL[i].xyz-w;float nl=clamp((dot(n,d)*inversesqrt(dot(d,d)+1e-6)+.18)/1.18,0.,1.);if(nl>0.){vec3 c=uL116PC[i].rgb;s+=c*c*(phL(uL116PL[i],uPhA[i],uPhB[i],uPhC[i],uPhD[i],w)*nl);}}return s;}
`, BITE = 'if(uErN>.5)for(int i=0;i<64;i++){if(float(i)>=uErN)break;vec4 e16=uEr[i];if(distance(w16,e16.xyz)<e16.w)discard;}', PICK = 'if(uPk16>.5){gl_FragColor=pick16(gl_FragCoord.z);return;}';
  const must = (s, a, b) => { if (s.indexOf(a) < 0) throw Error('not found: ' + a.slice(0, 60)); return s.replace(a, () => b); }, high = fs => fs.replace(/precision mediump float;/g, 'precision highp float;'), nocom = s => s.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/\/\/[^\n]*/g, ''), front = (fs, add) => { const m = /precision\s+highp\s+float;/.exec(fs), ext = /#endif/.exec(fs.slice(0, 200)); const at = ext && m && ext.index + 6 > m.index ? ext.index + 6 : m ? m.index + m[0].length : 0; return fs.slice(0, at) + '\n' + add + fs.slice(at); };
  /* light is added as light is: the shaders here work with what the eye sees, and a sum of two lamps is the root of the sum of their squares, as in 03-light */
  const LIT = (c, al) => `{vec3 l6=lamps16(w16,n);${c}=sqrt(max(${c},0.)*max(${c},0.)+${al}*${al}*l6);}`;
  /* fur and the plain animals: 03-light has given them the lamps (they are the game's lit things); here the wounds, measured in the world. The fur's own light left out the lamps nearby: here they count */
  const FURS = fs => { let s = high(fs); s = front(s, WOUND); s = must(s, 'vec3 n=normalize(vN);vec3 V=normalize(vV);float facing', PICK + 'vec3 n=normalize(vN);vec3 V=normalize(vV);float facing'); s = must(s, 'if(uFlesh.a>0.){', 'vec4 wd16=vec4(0.);if(uWg.w>.5&&kind<2.5){wd16=wound16(vL116W,.5+(r-.5)*fur*near);alb=mix(st16(alb),wd16.rgb,wd16.a);}if(uFlesh.a>0.){'); s = s.replace('vec3(.8,.88,1.)*uAmb)', '(L116A*uAmb+L116P))'); return must(s, 'if(kind>3.5)c+=', 'c+=lit*(pow(nh,46.)*wd16.a*.34*max(key,.3));if(kind>3.5)c+='); };
  const PLAIN = fs => { let s = front(high(fs), WOUND); s = must(s, 'vec3 n=normalize(vN);vec3 V=normalize(vV);if(dot(n,V)<0.)n=-n;', PICK + 'vec3 n=normalize(vN);vec3 V=normalize(vV);if(dot(n,V)<0.)n=-n;'); s = must(s, 'vec3 c=uColor.rgb*lit*', 'vec3 al16=uColor.rgb;vec4 wd16=vec4(0.);if(uWg.w>.5){wd16=wound16(vL116W,-1.);al16=mix(st16(al16),wd16.rgb,wd16.a);}vec3 c=al16*lit*'); return must(s, 'gl_FragColor=vec4(post(c,vD),uColor.a);', 'c+=lit*(pow(max(dot(n,H),0.),46.)*wd16.a*.34*max(key,.3));gl_FragColor=vec4(post(c,vD),uColor.a);'); };
  const OLDER = fs => { let s = front(high(nocom(fs)), HEAD); s = must(s, 'void main(){', 'void main(){highp vec3 w16=uCm16-vV;' + BITE); return must(s, 'if(skin>.5||hair>.5){float mx=', LIT('col', 'cc').replace('*l6)', '*l6*ao)') + 'if(skin>.5||hair>.5){float mx='); };
  /* the goat: 03-light has given it the lamps; here the wounds, measured on the goat at rest (vQ). The painted hide and the loose hairs both take the blood */
  const isFur = f => f.indexOf('uFlesh2') >= 0 && f.indexOf('float kind=vF.z') >= 0 && f.indexOf('vL116W') >= 0, isPlain = f => f.indexOf('uSheen') >= 0 && f.indexOf('vec3 c=uColor.rgb*lit*(s+rim)') >= 0 && f.indexOf('vL116W') >= 0, isHair = f => /vec3 furLit\(/.test(f);
  M.teachF = fs => { if (fs.indexOf('uWp[') >= 0) return fs; try { if (isFur(fs)) return FURS(fs); if (isPlain(fs)) return PLAIN(fs); } catch (e) { bad('fur', e); return fs; } if (!isHair(fs)) return fs; let s = fs; try {
    const pk = 'if(uPk16>.5){vec3 k6=vQ*.4+.5;gl_FragColor=pick16(uPk16<1.5?gl_FragCoord.z:uPk16<2.5?k6.x:uPk16<3.5?k6.y:k6.z);return;}', k = s.indexOf('float gH(vec3 p)') >= 0 ? s.indexOf('uniform vec3 uCo[5]') : -1; if (k < 0) return fs; s = s.slice(0, k) + WOUND + s.slice(k);
    if (s.indexOf('vec3 kc=tint(k,vQ);') >= 0) { s = must(s, 'vec3 kc=tint(k,vQ);', pk + 'vec3 kc=tint(k,vQ);vec4 wd16=vec4(0.);if(uWg.w>.5){wd16=wound16(vQ,.35+.65*e);}'); s = must(s, 'vec3 al=lsLin(clamp(kc,0.,1.))', 'if(uWg.w>.5)kc=mix(st16(kc),wd16.rgb,wd16.a);vec3 al=lsLin(clamp(kc,0.,1.))'); s = must(s, 'uPa.w,1.)),vP.w)', 'max(uPa.w,wd16.a*.8),1.)),vP.w)'); }
    else { s = must(s, 'vec3 al=lsLin(clamp(c,0.,1.));al*=', 'vec4 wd16=vec4(0.);if(uWg.w>.5){wd16=wound16(vQ,b.x);c=mix(st16(c),wd16.rgb*(.75+.5*b.x),wd16.a);}vec3 al=lsLin(clamp(c,0.,1.));wet=max(wet*(1.-wd16.a),wd16.a*.35);al*='); const mm = /void\s+main\s*\(\s*\)\s*\{/.exec(s), e = mm.index + mm[0].length; s = s.slice(0, e) + pk + s.slice(e); }
    return s; } catch (e) { bad('goat', e); return fs; } };

  /* ---------- who learns, and when ---------- */
  const mine = new Set(), src = pr => { let v = '', f = ''; for (const s of gl.getAttachedShaders(pr.p) || []) if (gl.getShaderParameter(s, gl.SHADER_TYPE) === gl.VERTEX_SHADER) v = gl.getShaderSource(s); else f = gl.getShaderSource(s); return [v, f]; };
  function adopt(pr, how) { if (!pr || !pr.p || pr.ph16) return; pr.ph16 = 1; const was = gl.getParameter(gl.CURRENT_PROGRAM), cur = pr.p === was; try { const [v, f] = src(pr); if (PL.exchange(pr, v, how(f), f)) { mine.add(pr); pr.own16 = 1; pr.who16 = how === OLDER ? 1 : 0; pr.thing16 = 0; } } catch (e) { bad('shader', e); } gl.useProgram(cur ? pr.p : was); }
  const animals = () => S.shot && (S.shot.animals || []).some(q => !q.off), wounded = () => animals() && S.shot.animals.some(q => !q.off && q.wounds && q.wounds.length);
  M.want = () => S.on && (animals() || S.shot.lamps.some(l => !l.off && l.i !== 0));
  M.learn = () => { if (HU.prog && S.shot.lamps.length) adopt(HU.prog, OLDER); if (animals()) PL.learnSome(pr => { if (pr.no16b) return false; const f = src(pr)[1], y = isHair(f) || isFur(f) || isPlain(f); if (!y) pr.no16b = 1; return y; }); };
  M.forget = () => { for (const pr of mine) { delete pr.ph16; delete pr.own16; } mine.clear(); };
  M.each = f => { for (const pr of mine) f(pr); };

  /* ---------- the wounds of one animal, as numbers ---------- */
  const P4 = new Float32Array(NW * 4), N4 = new Float32Array(NW * 4), T4 = new Float32Array(NW * 4), Q4 = new Float32Array(NW * 4), G4 = [0, -1, 0, 0], isGoat = e => typeof GOAT16 !== 'undefined' && GOAT16.ready && GOAT16.takes(e);
  /* from the animal's own measures to the world's, and back. One that lies was tipped over by the game (011, drawFauna72): the same turn here */
  const FURRY = /^(cat111|shiprat111|rat72|rabbit)$/, own = e => FURRY.test(e.type) || isGoat(e), size = e => FURRY.test(e.type) && typeof size111 === 'function' ? size111(e) : e.sz111 || 1;
  function frame(e, dn) { const c = cos(e.yaw || 0), s = sin(e.yaw || 0), k = size(e), w = (e.def && e.def.w || .3), a = dn ? 1.45 * (e.side72 || 1) : 0, ca = cos(a), sa = sin(a), y1 = dn ? w * .8 : 0, y2 = dn ? -w * .4 : 0; return { k, to(o, v, d, K) { let x = v[0], y = v[1], z = v[2]; if (!d) { x *= K; y = y * K + y2; z *= K; } let X = x * ca - y * sa, Y = x * sa + y * ca; if (!d) Y += y1; o[0] = X * c + z * s + (d ? 0 : e.x); o[1] = Y + (d ? 0 : e.y); o[2] = -X * s + z * c + (d ? 0 : e.z); return o; }, from(o, v, d) { let x = v[0] - (d ? 0 : e.x), y = v[1] - (d ? 0 : e.y), z = v[2] - (d ? 0 : e.z); let X = x * c - z * s, Z = x * s + z * c, Y = d ? y : y - y1; x = X * ca + Y * sa; y = -X * sa + Y * ca; if (!d) { y -= y2; x /= k; y /= k; Z /= k; } o[0] = x; o[1] = y; o[2] = Z; return o; } }; }
  const lies = e => !!(e.down72 || e.ko72 || e.carcass72), V = [0, 0, 0], V2 = [0, 0, 0], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm = a => { const l = hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  function tell(e, L) { const goat = isGoat(e), f = goat ? null : frame(e, lies(e)), K = own(e) ? size(e) : 1; let n = 0;   /* one that is made larger by the lens alone (below) is its own size for its shader */
    G4[0] = 0; G4[1] = -1; G4[2] = 0;
    if (goat) { const J = GOAT16.lab.pose(), b = (GOAT16.lab.B.back || 0) * 12; if (J) { const g = norm([-J[b + 4], -J[b + 5], -J[b + 6]]); if (g.every(isFinite) && hypot(...g) > .5) { G4[0] = g[0]; G4[1] = g[1]; G4[2] = g[2]; } } }
    for (const w of L) { if (n >= NW) break; const o = n * 4, N = norm(w.n), up = abs(N[1]) > .92 ? [0, 0, 1] : [0, 1, 0], a = norm(cross(up, N)), b = cross(N, a), c = cos(w.turn || 0), s = sin(w.turn || 0), T = [a[0] * c + b[0] * s, a[1] * c + b[1] * s, a[2] * c + b[2] * s]; if (f) { f.to(V, w.p, false, K); f.to(V2, N, true); P4.set(V, o); N4.set(V2, o); f.to(V2, T, true); T4.set(V2, o); } else { P4.set(w.p, o); N4.set(N, o); T4.set(T, o); } P4[o + 3] = max(.002, (w.size || .06) / 2); N4[o + 3] = max(0, KN.indexOf(w.kind)); T4[o + 3] = max(.0005, (w.wide || .006) / 2); Q4[o] = (w.run ?? .5) * (w.bleed ?? .6) * .55; Q4[o + 1] = min(1, (w.age || 0) / 2); Q4[o + 2] = w.seed || 1; Q4[o + 3] = w.bleed ?? .6; n++; } G4[3] = n; }
  const goats = f => { for (const pr of L116.progs) if (pr.ph16 && pr.u && pr.u.uWg) f(pr); };
  const send = pr => { const u = pr.u; if (!u.uWg) return; gl.useProgram(pr.p); gl.uniform4fv(u.uWg, G4); if (!G4[3]) return; gl.uniform4fv(u['uWp[0]'], P4); gl.uniform4fv(u['uWn[0]'], N4); gl.uniform4fv(u['uWt[0]'], T4); gl.uniform4fv(u['uWq[0]'], Q4); };
  let last = 0; const all = () => { const was = gl.getParameter(gl.CURRENT_PROGRAM); goats(send); gl.useProgram(was); };
  /* only fur and goats know a size of their own; any other animal is drawn larger or smaller about its feet by the lens */
  const VP1 = new Float32Array(16); { const old = faunaDrawHook72; faunaDrawHook72 = function (e) { const k = S.on && e && e.studio16 && !own(e) ? size(e) : 1; if (k === 1) return old.apply(this, arguments); VP1.set(mVP); const p = [e.x, e.y, e.z]; for (let r = 0; r < 4; r++) { let t = 0; for (let c = 0; c < 3; c++) { t += mVP[c * 4 + r] * p[c]; mVP[c * 4 + r] *= k; } mVP[12 + r] += t * (1 - k); } if (typeof HMS !== 'undefined') HMS.on = false; try { return old.apply(this, arguments); } finally { mVP.set(VP1); if (typeof HMS !== 'undefined') HMS.on = false; } }; }
  { const old = faunaDrawHook72; faunaDrawHook72 = function (e) { const q = S.on && e && e.studio16, L = q && q.wounds; if (!L || !L.length || !L116.active) return old.apply(this, arguments); try { if (isGoat(e) && !GOAT16.lab.all.get(e)) old.apply(this, arguments); tell(e, L); all(); last = 1; } catch (x) { bad('wounds', x); } try { return old.apply(this, arguments); } finally { if (last) { last = 0; G4[3] = 0; try { all(); } catch (_) {} } } }; }
  /* the lens and the lamps, once a picture */
  M.lens = (pl, pc) => { for (const pr of mine) { const u = pr.u; gl.useProgram(pr.p); if (u.uCm16) gl.uniform3f(u.uCm16, camEx, camEy, camEz); if (u['uL116PL[0]']) gl.uniform4fv(u['uL116PL[0]'], pl); if (u['uL116PC[0]']) gl.uniform4fv(u['uL116PC[0]'], pc[pr.who16 ? 1 : 0]); } };

  /* ---------- a finger on an animal ---------- */
  const pickAll = v => { goats(pr => { gl.useProgram(pr.p); gl.uniform1f(pr.u.uPk16, v); }); };
  /* drawn once more, small, with the lens m: how far it is there (v 1), or for a goat where on the goat (v 2, 3, 4: x, y, z) */
  const VP0 = new Float32Array(16); M.paint = (e, m, v) => { VP0.set(mVP); mVP.set(m); pickAll(v || 1); try { faunaDrawHook72(e, 1, 1); } finally { mVP.set(VP0); pickAll(0); } };
  M.live = () => { const o = []; if (S.on) for (const e of ents) if (e.studio16 && !e.dead) o.push(e); return o; };
  /* a wound where somebody tapped: u is what M.look of 03-light gave, with the animal in the middle */
  M.woundAt = (u, kind, o) => { const m = u.mid; if (!m || m.kind !== 'animal') return null; const e = m.e, q = e.studio16; let p, n; if (isGoat(e)) { const r = u.rest(e); if (!r) return null; p = r.p; n = r.n; } else { const f = frame(e, lies(e)); p = f.from([0, 0, 0], m.w); n = norm(f.from([0, 0, 0], m.n, true)); }
    const w = Object.assign({ kind: kind || 'cut', p: p.map(v => +v.toFixed(4)), n: n.map(v => +v.toFixed(3)), size: .08, wide: .008, turn: .5, bleed: .6, run: .5, age: 0, seed: 1 + Math.floor(Math.random() * 90) }, o); (q.wounds || (q.wounds = [])).push(w); if (q.wounds.length > NW) q.wounds.shift(); return w; };
  M.wounded = wounded; S.closing.push(() => M.forget());
  return M;
})();
/* ===================== [PHOTO BEASTS 16] END ===================== */
