/* ===================== [WOUNDS 16] BEGIN · owner claudeA · HH.wounds16 =====================
   Jessie, 24 Dec 2026: "Wounds should be reflective of how they died, it should show where they got hit and how, like in red dead 2",
   "I want photo realism not just realism", and "work on the corpses, and wound animations at once".

   What was wrong: every hurt gave the same red patches over one whole body part, whatever made them and from whichever side, blood on
   the ground was a flat red square, and an arrow vanished when it struck.

   What this does. Each blow that lands is kept on the person: what made it, how hard, on which part, from which side, at what height.
     a blade    a thin gash with a lip, gaping in the middle, runs of blood below it
     a point    a short slit, deep and dark, that bleeds more inside than out
     an axe     a short wide gash; a club, a stone, a fist: a mottled bruise, and split skin if it was hard
     an arrow   a small round hole with the shaft standing in it, at the angle it came; it snaps if they fall on it
     teeth      two rows of punctures, torn; claws: four lines side by side; a fall: scraped skin and a split scalp
   Cloth over it is cut or torn in the same place and soaks outwards and down. The blood dries dark, a bruise turns, and a living
   person's marks close over the days. The dead go pale, and the blood settles where they lie. All of it stays on the body, in the save.
   Blood on the ground lies under the wound that made it, sinks into black sand and dries.

   Research and sources: docs/WOUNDS.md. Written with care: no spray, no parts lost, no cry of triumph.
   Frame rules: five marks a person at most, four small uniforms arrays, nothing for people without a mark; ground blood is one draw call from
   one kept buffer. */
const WOUND16 = { on: true, err: null, made: 0, last: null, pools: 0, shafts: 0 };
BODYGL16.vHead += 'uniform vec4 uWo,uWp,uWq;varying vec4 vWq;';
/* where on the whole body this bit of skin is: the trunk from the hips up, a limb from its root down (z = the back, w = which part) */
BODYGL16.vEnd += `{float wr=-9.,wy=0.;vec3 wl=vLP;if(bn<.5)wr=0.;else if(bn<1.5){wr=0.;wy=uWo.x;}else if(bn<2.5)wr=2.;else if(bn<3.5)wr=3.;else if(bn<4.5){wr=3.;wy=uWp.y;}else if(bn<5.5)wr=5.;else if(bn<6.5){wr=5.;wy=uWp.y;}
else if(bn<7.5)wr=7.;else if(bn<8.5){wr=7.;wy=uWq.x;}else if(bn<9.5)wr=9.;else if(bn<10.5){wr=9.;wy=uWq.x;}else if(bn<11.5){wr=0.;wy=uWo.y;}else if(bn<12.5){wr=0.;wy=uWo.z;}else if(bn<13.5){wr=0.;wy=uWo.w;}
else if(bn<14.5){wr=0.;wy=uWp.x;}else if(bn<15.5)wr=2.;else if(bn<17.5){wr=0.;wl.x+=bn<16.5?-uWq.w:uWq.w;wy=uWq.z;}else if(bn<18.5){wr=3.;wy=uWp.z;}else if(bn<19.5){wr=3.;wy=uWp.w;}else if(bn<20.5){wr=5.;wy=uWp.z;}else if(bn<21.5){wr=5.;wy=uWp.w;}
else if(bn<23.5){wr=7.;wy=uWq.y;}else if(bn<25.5){wr=9.;wy=uWq.y;}else if(bn<40.5){wr=3.;wy=uWp.w-.07;}else{wr=5.;wy=uWp.w-.07;}vWq=vec4(wl.x,wl.y+wy,wl.z,wr);}`;
const WOUND16_GL = `
uniform vec4 uWa[5],uWb[5],uWc[5];uniform float uWn;uniform vec4 uWd;varying vec4 vWq;float wWet=0.;
float wh(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float wn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(wh(i),wh(i+vec2(1.,0.)),f.x),mix(wh(i+vec2(0.,1.)),wh(i+vec2(1.,1.)),f.x),f.y);}
float wf(vec2 p){return wn(p)*.5+wn(p*2.13+7.)*.27+wn(p*4.6+3.)*.15+wn(p*9.7)*.08;}
/* a gash along p.x: x = how deep inside it (0 outside), y = distance outside its edge */
vec2 wGash(vec2 p,float L,float W,float sd){float t=clamp(1.-p.x*p.x/(L*L),0.,1.),w=W*pow(t,.6)*(.7+.6*wn(vec2(p.x*85.+sd,sd)));p.y+=(wn(vec2(p.x*46.+sd*3.,7.))-.5)*W*.7;float d=abs(p.y)-w;if(abs(p.x)>L)d=max(d,length(vec2(abs(p.x)-L,p.y)));return vec2(clamp(-d/max(W*.6,.0008),0.,1.),max(d,0.));}
void wounds(inout vec3 cc,float skin,float cloth,float leather,float hair,vec3 n){
 float soft=max(skin,hair),wear=max(cloth,leather);
 for(int i=0;i<5;i++){if(float(i)>=uWn)break;vec4 A=uWa[i],B=uWb[i],C=uWc[i];if(abs(vWq.w-A.x)>.2)continue;
  float s=sin(A.z),c=cos(A.z);vec2 d=vec2(vWq.x*c-vWq.z*s-A.w,vWq.y-A.y);float f=vWq.x*s+vWq.z*c;float age=C.y,sd=C.z,R=.06+B.z*1.8;if(dot(d,d)>R*R||f<-.012)continue;
  float K=B.x,L=B.z,W=B.w;float ca=cos(B.y),sa=sin(B.y);vec2 p=vec2(d.x*ca+d.y*sa,-d.x*sa+d.y*ca);
  float n1=wn(d*36.+sd),n2=wn(d*140.+sd*3.),n3=wn(d*560.);
  float open=0.,off=1.,bruise=0.,raw=0.;
  if(K<2.5||abs(K-4.)<.5||abs(K-8.)<.5){vec2 q=wGash(p,L,W,sd);open=q.x;off=q.y;if(K>7.5)bruise=.5*(1.-smoothstep(L*.5,L*1.7,length(d)));}
  else if(abs(K-3.)<.5){float rr=length(p*vec2(1.,1.25))/L+(n1-.5)*.7;bruise=1.-smoothstep(.3,1.3,rr);if(W>0.){vec2 q=wGash(vec2(p.x,p.y+(wn(vec2(p.x*60.,sd))-.5)*.014),L*.55,W,sd);open=q.x;off=q.y;}raw=.5*(1.-smoothstep(.1,.7,rr))*step(.0001,W);}
  else if(abs(K-5.)<.5){float an=atan(p.y,p.x*.8),rr=length(p*vec2(1.,1.2)),id=floor(an/.36),hh=wh(vec2(id,sd));vec2 q=vec2((fract(an/.36)-.5)*.36*rr,rr-L);float sz=W*(.55+.9*hh);float dd=length(q*vec2(1.,.62-.25*hh))-sz;float jaw=step(.32,abs(sin(an)));open=jaw*clamp(-dd/max(sz*.6,.0006),0.,1.);off=mix(1.,max(dd,0.),jaw);bruise=.7*(1.-smoothstep(L*.7,L*1.5,rr+(n1-.5)*.02));
   float tear=smoothstep(.52,.74,n1)*(1.-smoothstep(L*.35,L*.95,rr))*step(.0042,W);raw=tear;}
  else if(abs(K-6.)<.5){float id=clamp(floor(p.y/.019+.5),-2.,1.),hh=wh(vec2(id,sd));vec2 q=wGash(vec2(p.x-(hh-.5)*.03,p.y-id*.019-.0095+(p.x*p.x)*1.6),L*(.65+.45*hh),W,sd+id);open=q.x;off=q.y;}
  else{float rr=length(p/vec2(L,L*.5))+(n1-.5)*.8;float str=wn(vec2(p.x*38.+sd,p.y*430.));raw=(1.-smoothstep(.45,1.1,rr))*smoothstep(.3,.72,str*.75+n2*.35);bruise=.35*(1.-smoothstep(.5,1.35,rr));}
  if(soft>.5){
   /* a bruise: red at first, then dark, uneven, darker where it is deepest */
   if(bruise>.001){vec3 bc=mix(vec3(.80,.40,.40),vec3(.44,.33,.45),clamp(n1*1.1+age*.35-.2,0.,1.));cc=mix(cc,cc*bc,bruise*skin*(.55+.45*n2));}
   /* the skin round a cut: pushed up, red, thin at the lip */
   float lip=exp(-off/.0035),near=exp(-off/.013);if(off<.5){cc=mix(cc,cc*vec3(1.08,.62,.55),near*.55*skin);cc=mix(cc,vec3(.66,.36,.28)*max(cc.r,.35)*1.6,lip*.45*skin*(1.-open));}
   cc=mix(cc,mix(vec3(.40,.075,.055),vec3(.23,.03,.024),n2)*(1.-.35*age),raw*.86);if(raw>.0)wWet=max(wWet,raw*.6*(1.-age));
   /* inside: red muscle at the edge, dark at the bottom, the upper wall in its own shade */
   if(open>0.){vec3 in1=mix(vec3(.43,.062,.045),vec3(.055,.006,.006),pow(open,.55));in1=mix(in1,vec3(.62,.40,.22),(1.-smoothstep(.0,.35,open))*step(.006,W)*.35*n3);in1*=.72+.5*n2;in1*=mix(.55,1.12,smoothstep(-W,W,-p.y*ca));cc=mix(cc,mix(in1,in1*vec3(.45,.4,.36),age),smoothstep(0.,.22,open));wWet=max(wWet,.95*(1.-age*.85));}
  }else if(wear>.5){
   if(K<2.5||K>3.5){float hole=smoothstep(.02,.2,open)+raw*.55*step(6.5,K);float fr=exp(-off/.0022)*step(off,.2)*step(.45,n3);cc=mix(cc,cc*1.35+.02,fr*.35);cc=mix(cc,mix(vec3(.05,.007,.006),vec3(.11,.045,.03),n2*.6),clamp(hole,0.,1.)*.95);}
  }}
 /* the dead: the colour goes, the more so if they bled; then the blood settles on the side they lie on */
 if(uWd.x>0.&&skin>.5){float h=uWd.x,l=dot(cc,vec3(.35,.5,.15)),pale=smoothstep(0.,.5,h)*(.38+.42*uWd.y);cc=mix(cc,vec3(l)*mix(vec3(1.10,1.0,.86),vec3(.92,1.,1.03),uWd.z),pale);float un=smoothstep(.15,-.6,n.y)*smoothstep(.4,6.,h)*(1.-.65*uWd.y);cc=mix(cc,cc*vec3(.80,.52,.62),un*(.7+.3*wn(vWq.xy*30.)));}
 if(uWd.z>0.){cc*=1.-uWd.z*(cloth*.34+leather*.25+hair*.3);wWet=max(wWet,uWd.z*.4);}
}`;
BODYGL16.fHead += WOUND16_GL;   /* the skins of the people with models of their own take the same marks (055zzzzzg, patch) */
/* a long dress covers the leg inside it: a bent knee must not come through the cloth (uWd.w = how far down it hangs) */
BODYGL16.fSkin += `if(uWd.w>0.&&vWq.w>6.5&&skin+leather>.5&&vWq.y>-uWd.w)discard;if(uWn>.5||uWd.x>0.||uWd.z>0.)wounds(cc,skin,cloth,leather,hair,n);`;
BODYGL16.fSpec += `if(wWet>.001){spec=mix(spec,pow(sp,70.)*.8+pow(1.-max(dot(n,V),0.),4.)*.10,clamp(wWet,0.,1.));}`;

/* A stand-in that a scene makes for one of its own people (asis16) keeps the look it came with. dnaOf gives a villager theirs when it first meets them (012, 055k), and
   asked about the man in Ralena's memory it made a Castilian of him, skin, hair and build, in the very moment he was cut, and his body was built again (28 Dec 2026). */
{ const old = dnaOf; dnaOf = function (e) { return e && e.asis16 && e.v && e.v.dna ? e.v.dna : old.apply(this, arguments); }; }
HH.wounds16 = (() => {
  const M = WOUND16, clamp = (v, a, b) => v < a ? a : v > b ? b : v, TAU = Math.PI * 2;
  /* people by the number their body is drawn with: the marks, when they died, how much they lost, water */
  const BY = new Map(), MAX = 5, KIND = { cut: 1, stab: 2, blunt: 3, arrow: 4, bite: 5, claw: 6, scrape: 7, chop: 8 };
  const uidOf = e => { if (!e) return null; if (e === P) { try { return playerDNA().uid; } catch (_) { return null; } } return st116Uid(e); };
  const now16 = () => (typeof dayCount !== 'undefined' ? dayCount : 0) + (typeof tod !== 'undefined' ? tod : 0);
  const of = u => { let r = BY.get(u); if (!r) { r = { w: [], dead: 0, loss: 0, wet: 0, g: null }; BY.set(u, r); if (BY.size > 160) { for (const [k, q] of BY) if (k !== u && !q.dead) { BY.delete(k); break; } } } return r; };

  /* ---------- what kind of mark a blow leaves ---------- */
  function kindOf(x, e) {
    const s = [x.item, x.weapon, x.move, x.kind].filter(Boolean).join(' ').toLowerCase();
    if (/arrow|bolt|xbow|crossbow/.test(s)) return 'arrow'; if (/bite|teeth|jaw/.test(s)) return 'bite'; if (/claw|scratch/.test(s)) return 'claw';
    if (/mace|hammer|club|stone|rock|stick|staff|pole|torch|fist|kick|throw|tackle|ground|blunt|pot|bottle|knee|elbow|head/.test(s)) return 'blunt'; if (/\bpick\b|spear|lance|knife|dagger|stab|thrust|pike/.test(s)) return e && e.hitKind === 'slash' && !/spear|lance|pick/.test(s) ? 'cut' : 'stab';
    if (/axe|hatchet|hoe|spade|adze|heavy/.test(s)) return 'chop'; if (/sword|blade|scythe|sickle/.test(s)) return e && e.hitKind === 'stab' ? 'stab' : 'cut'; return e && e.hitKind === 'stab' ? 'stab' : e && e.hitKind === 'slash' ? 'cut' : 'blunt';
  }
  /* half length and half width in metres, and how much it bleeds, by kind and by how hard it was (s 0..1) */
  const SIZE = { cut: s => [.028 + .055 * s, .0016 + .0042 * s, .16 + .6 * s], stab: s => [.011 + .009 * s, .0026 + .0022 * s, .2 + .55 * s], chop: s => [.03 + .032 * s, .005 + .007 * s, .3 + .65 * s], arrow: () => [.0062, .0052, .3],
    blunt: s => [.026 + .036 * s, s > .55 ? .002 + .0035 * s : 0, s > .55 ? .1 + .4 * s : 0], bite: s => [.022 + .013 * s, .0026 + .0024 * s, .16 + .4 * s], claw: s => [.04 + .045 * s, .0012 + .0016 * s, .12 + .3 * s], scrape: s => [.03 + .045 * s, 0, .04 + .1 * s] };

  /* zone: head neck chest gut back arm leg · F: where the blow was going, in the world · o: { y 0..1 up the body, left/right, angle, from } */
  function add(e, zone, F, kind, sev, o) {
    if (!M.on) return null; const u = uidOf(e); if (u == null || !SIZE[kind]) return null; o = o || {}; const r = of(u), yaw = e.yaw || 0; sev = clamp(sev, .05, 1);
    /* the side it came from, in the body's own frame: x to their right, z to their back */
    const fx = -(F && F[0] || 0), fz = -(F && F[1] || 0); let dx = fx * Math.cos(yaw) - fz * Math.sin(yaw), dz = fx * Math.sin(yaw) + fz * Math.cos(yaw); if (Math.hypot(dx, dz) < .1) { dx = 0; dz = -1; }
    let D = null; try { D = bodyDims(e === P ? playerDNA() : (e.type === 'villager' || e.type === 'reeve') ? dnaOf(e) : cannibalDNA(e), e.v && e.v.age); } catch (_) {} if (!D) return null;
    const K = D.H / 1.75, wa = .075 * K, T = D.torso, rnd = Math.random, j = a => (rnd() - .5) * a; let part = 0, y = 0, side = 0, th = Math.atan2(dx, dz);
    if (zone === 'body') zone = rnd() < .6 ? 'chest' : 'gut'; if (zone === 'guard' || zone === 'stab') zone = 'arm';
    const right = o.right !== undefined ? o.right : Math.abs(dx) > .35 ? dx > 0 : (e.impactSide || 1) > 0;
    if (zone === 'head') { part = 2; const H = D.headH || .235; y = H * (o.h !== undefined ? o.h : kind === 'cut' || kind === 'chop' ? .70 + rnd() * .16 : [.66, .5, .34][(rnd() * 3) | 0]); side = j(.05); th += j(.5); }
    else if (zone === 'neck') { part = 0; y = wa + T + (D.neck || .08) * .45; side = j(.02); th += j(.6); }
    else if (zone === 'arm') { part = right ? 5 : 3; const len = D.ua + D.fa; y = -len * (o.h !== undefined ? o.h : .3 + rnd() * .5); th += j(.5); }
    else if (zone === 'leg') { part = right ? 9 : 7; const len = D.thigh + (D.shin || D.thigh); y = -len * (o.h !== undefined ? o.h : .16 + rnd() * .42); th += j(.4); }
    else if (zone === 'gut') { part = 0; y = wa + T * (o.h !== undefined ? o.h : .02 + rnd() * .2); side = j(.12); }
    else { part = 0; y = wa + T * (o.h !== undefined ? o.h : .42 + rnd() * .3); side = o.side !== undefined ? o.side : j(.15); }
    /* not in the crook of an elbow or a knee: the skin there folds and stretches with every step, and the mark with it */
    if (zone === 'arm' || zone === 'leg') { const J = -(zone === 'arm' ? D.ua : D.thigh), g = .062 * K; if (Math.abs(y - J) < g) y = J + (y < J ? -g : g); }
    const z = SIZE[kind](sev); if (zone === 'head' && kind !== 'arrow') { z[0] = Math.min(z[0] * .62, .036); z[1] *= .62; }   /* a head is round and small: an edge meets it over a hand's breadth at most [G] */
    const w = { p: part, y, th, s: side, k: kind, a: o.a !== undefined ? o.a : kind === 'stab' ? j(1.2) : kind === 'cut' || kind === 'claw' ? (rnd() < .5 ? -1 : 1) * (.25 + rnd() * .6) : j(1.6), L: z[0] * K, W: z[1] * K, b: o.b !== undefined ? o.b : z[2], t: now16(), r: performance.now(), n: Math.floor(rnd() * 90) + 1, v: +sev.toFixed(2), z: zone, by: o.by || '', bk: dz > .45 && zone !== 'head' ? 1 : dz > .45 ? 1 : 0, f: o.fatal ? 1 : 0, g: 0, gl: 1, sh: kind === 'arrow' ? 1 : 0, ti: o.ti || 0 };
    r.w.push(w); if (r.w.length > MAX) { let k = 0; for (let i = 1; i < r.w.length - 1; i++) if (r.w[i].v < r.w[k].v) k = i; r.w.splice(k, 1); } r.loss = clamp(r.loss + w.b * .45, 0, 1); M.made++; M.last = w; return w;
  }
  const fresh = (r, days) => r && r.w.some(w => now16() - w.t < (days || .12));

  /* ---------- a blow that lands ---------- */
  function onHit(att, def, x) {
    if (!def || x.blocked || x.parried || x.dodged || x.zone === 'guard' || !(x.damage > 0) && !x.lethal) return; if (def.type && !/^(villager|reeve|husk|wanderer)$/.test(def.type)) return;
    const recent = def.lastF && def !== P; let F = recent ? def.lastF : null; if (!F) { const dx = def.x - (att && att.x != null ? att.x : def.x + 1), dz = def.z - (att && att.z != null ? att.z : def.z), l = Math.hypot(dx, dz) || 1; F = [dx / l, dz / l]; }
    const kind = kindOf(x, def), hard = clamp((x.damage || 6) / 16 + (x.heavy ? .25 : 0) + (x.lethal ? .3 : 0), .12, 1);
    const w = add(def, x.zone === 'body' && def.lastZone ? def.lastZone : x.zone || def.lastZone || 'chest', F, kind, hard, { by: x.item || x.weapon || '', fatal: x.lethal });
    if (w && HH.bleed16) HH.bleed16.back(def, w, att); /* what comes back at the one who struck */
    /* arms go up in front of a blade: a cut across the forearm that met it */
    if (w && (kind === 'cut' || kind === 'chop') && !w.bk && def !== P && def.type === 'villager' && Math.random() < .28) add(def, 'arm', F, 'cut', hard * .45, { h: .62 + Math.random() * .22, by: x.item || '' });
  }
  { const old = fireCombatHit102; fireCombatHit102 = function (a, v, x) { const r = old.apply(this, arguments); try { onHit(a, v, x || {}); } catch (e) { M.err = 'hit ' + (e && e.message); } return r; }; }
  /* arrows know the exact height and line */
  { const old = cbArrowHit; cbArrowHit = function (e, a) { const live = e && !e.dead, h = e && e.def && e.def.h || 1.8, rel = live ? (a.y - e.y) / h : 0, sp = Math.hypot(a.vx, a.vz) || 1, F = [a.vx / sp, a.vz / sp], ti = Math.atan2(-(a.vy || 0), sp); const r = old.apply(this, arguments);
    try { if (live && M.on) { const z = rel > .84 ? 'head' : rel > .62 ? 'chest' : rel > .48 ? 'gut' : 'leg', k = z === 'head' ? clamp((rel - .86) / .14, .1, .85) : z === 'chest' ? clamp((rel - .62) / .22, 0, 1) * .8 + .1 : z === 'gut' ? clamp((rel - .48) / .14, 0, 1) * .25 : clamp((.5 - rel) / .5, .05, .9); add(e, z, F, 'arrow', .7, { h: k, ti, by: 'arrow', fatal: (e.hp || 0) <= 0 }); } } catch (er) { M.err = 'arrow ' + er.message; } return r; }; }
  /* the old red patch over a whole part is not drawn any more */
  if (typeof addStain === 'function') addStain = function () {};

  /* ---------- a death with no blow on record: the marks its cause would leave ---------- */
  const DIED = [
    [/wolf|dog|boar|shark|animal|beast|eaten|torn|hound/, (e, F) => { add(e, 'arm', F, 'bite', .7, { h: .7 }); add(e, 'arm', F, 'bite', .5, { h: .85, right: false }); add(e, 'leg', F, 'bite', .8, { h: .62 }); add(e, 'leg', F, 'claw', .5, { h: .3 }); add(e, 'chest', F, 'bite', .9, { h: .9, side: .09, fatal: 1 }); }],
    [/consumed|pale/, (e, F) => { add(e, 'arm', F, 'bite', .8, { h: .55 }); add(e, 'arm', F, 'bite', .7, { h: .3, right: false }); add(e, 'chest', F, 'bite', .9, { h: .92, side: -.1, fatal: 1 }); }],
    [/fall|fell|cliff|rock|slip|crush/, (e, F) => { add(e, 'head', F, 'blunt', .95, { h: .72, fatal: 1 }); add(e, 'arm', F, 'scrape', .9, { h: .72 }); add(e, 'leg', F, 'scrape', .8, { h: .42 }); add(e, 'chest', F, 'blunt', .5, { h: .3 }); add(e, 'arm', F, 'scrape', .6, { h: .45, right: false }); }],
    [/drown|sea|flood|wave|swept/, (e, F, r) => { r.wet = 1; if (Math.random() < .6) add(e, 'arm', F, 'scrape', .4, { h: .75 }); }],
    [/murder|killed|violence|struck|stab|attack|raid/, (e, F) => { const k = e.hitKind === 'stab' ? 'stab' : e.hitKind === 'slash' ? 'cut' : e.hitKind === 'heavy' || e.hitKind === 'head' || e.hitKind === 'body' ? 'blunt' : 'cut'; add(e, e.lastZone || 'chest', F, k, .95, { fatal: 1 }); }]];
  function onDeath(e, how) {
    if (!e || e === P || e._wDead16) return; const u = uidOf(e); if (u == null) return; const v = e.v || {}, cause = String(v.deathCause69 || how || '').toLowerCase(); e._wDead16 = 1; const r = of(u); r.dead = now16();
    if (fresh(r, .2) && r.w.some(w => w.v >= .3)) { let b = r.w[r.w.length - 1]; for (const w of r.w) if (now16() - w.t < .1 && w.v > b.v) b = w; b.f = 1; b.b = Math.min(1, b.b + .25); r.loss = clamp(r.loss + .25, 0, 1); return; }
    const a = Math.random() * TAU, F = e.lastF || [-Math.sin((e.yaw || 0) + a), -Math.cos((e.yaw || 0) + a)]; for (const [re, fn] of DIED) if (re.test(cause)) { fn(e, F, r); break; }
  }
  { const old = villagerDies; villagerDies = function (e) { const was = e && e.dead; try { if (e && !was) onDeath(e, e._murdered16 ? 'murder' : ''); } catch (er) { M.err = 'death ' + er.message; } return old.apply(this, arguments); }; }
  { const old = murder; murder = function (e) { try { if (e && !e.dead && e._dyT === undefined) onDeath(e, 'murder'); } catch (er) { M.err = 'murder ' + er.message; } return old.apply(this, arguments); }; }
  { const old = killEnt; killEnt = function (e) { try { if (e && !e.dead && e._dyT === undefined && /^(villager|reeve|husk|wanderer)$/.test(e.type)) onDeath(e, 'killed'); } catch (er) { M.err = 'kill ' + er.message; } return old.apply(this, arguments); }; }

  /* ---------- the look, handed to the body shader ---------- */
  const A = new Float32Array(20), B = new Float32Array(20), C = new Float32Array(20), D4 = new Float32Array(4); let cur = null, curD = null, curC = false;
  const ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const LONG = new Set(['dress', 'gown', 'robe', 'chemise', 'kirtle']), hangs = (dn, age, ok, D) => { const w = dn && dn.out && (dn.out[ok] || dn.out.everyday); if (!w || !LONG.has(w.top) || typeof isw117LookOf === 'function' && isw117LookOf(dn, age)) return 0; const q = D || bodyDims(dn, age); return (q.thigh + q.shin) * .78; };
  HH.on('drawHumanMesh:before', function (dn, age, ok, eff, x, y, z, yaw, anim, mvf, t, o, L) {
    try {
      cur = null; const pr = huProg(); if (!pr.u.uWn) return; let r = M.on && dn && dn.uid != null && BY.size && !(L && L.vp === mCAS) ? BY.get(dn.uid) : null; if (r && !r.w.length && !r.dead && !r.wet) r = null;
      if (!r) { for (let i = -1, E = HH.blood16.EX; i < E.length; i++) { const q = i < 0 ? pr : E[i]; if (q._w16) { gl.useProgram(q.p); gl.uniform1f(q.u.uWn, 0); D4.fill(0); gl.uniform4fv(q.u.uWd, D4); q._w16 = 0; } } gl.useProgram(pr.p); return; }
      gl.useProgram(pr.p); const n = now16(), corpse = !!(o && (o.corpse63 || o.fight && o.fight.st === 'die')), D = bodyDims(dn, age), K = D.H / 1.75, rt = performance.now(); curD = D; curC = !!(o && o.corpse63);
      for (let i = 0; i < r.w.length; i++) { const w = r.w[i], q = i * 4, d = n - w.t, run = ease((rt - w.r) / (w.f || corpse ? 9000 : 16000)), heal = r.dead ? 1 : clamp(1 - (d - 1.5) / 5, 0, 1);
        A[q] = w.p; A[q + 1] = w.y; A[q + 2] = w.th; A[q + 3] = w.s; B[q] = KIND[w.k]; B[q + 1] = w.a; B[q + 2] = w.L * (r.dead ? 1 : .55 + .45 * heal); B[q + 3] = w.W * (r.dead ? 1 : clamp(1 - d * 1.4, .12, 1) * heal); C[q] = w.b * (.12 + .88 * run) * (r.dead ? 1 : clamp(1.15 - d * .9, 0, 1)); C[q + 1] = clamp(d * (r.dead ? 2.6 : 3.4), 0, 1); C[q + 2] = w.n; C[q + 3] = w.g; }
      D4[0] = r.dead ? Math.max(.01, (n - r.dead) * 24) : 0; D4[1] = r.loss; D4[2] = r.wet * (r.dead ? clamp(1.2 - (n - r.dead) * .8, 0, 1) : 1); D4[3] = corpse || o && o.fight && o.fight.st === 'die' || r.w.length && r.loss > .3 && !(HH.legcloth16 && HH.legcloth16.on && HH.legcloth16.patched) ? hangs(dn, age, ok, D) : 0;   /* a living person's hem follows their legs (055zzzzzz2): letting it hang here as well opened a gap in the skirt */
      const of16 = HH.blood16.ofs(D); for (let i = -1, E = HH.blood16.EX; i < E.length; i++) { const q = i < 0 ? pr : E[i], u = q.u; if (!u.uWn) continue; gl.useProgram(q.p); gl.uniform4fv(u['uWa[0]'] || u.uWa, A); gl.uniform4fv(u['uWb[0]'] || u.uWb, B); gl.uniform4fv(u['uWc[0]'] || u.uWc, C); gl.uniform1f(u.uWn, r.w.length);
        gl.uniform4f(u.uWo, of16.c1, of16.s1, of16.s2, of16.n1); gl.uniform4f(u.uWp, of16.n2, of16.fa, of16.tw, of16.ha); gl.uniform4f(u.uWq, of16.sh, of16.ft, of16.top, D.shX * .28); gl.uniform4fv(u.uWd, D4); q._w16 = 1; }
      gl.useProgram(pr.p); cur = r;
    } catch (e) { M.err = 'look ' + (e && e.message); }
  }, { id: 'claudeA/wounds16:look', owner: 'claudeA', order: 99441 });

  /* ---------- after the body is drawn its joints stand in HM.w: where each wound is in the world ---------- */
  const PT = new Float32Array(6), RAD = { 0: [.135, .098], 2: [.077, .095], 3: [.042, .042], 5: [.042, .042], 7: [.068, .072], 9: [.068, .072] };
  /* o[0..2] the place, o[3..5] the way out of the body */
  function place(w, D, o) {
    let b = w.p, y = w.y; const K = D.H / 1.75, f = HH.blood16.ofs(D); if (b === 0 && y > f.c1 * .5) { b = 1; y -= f.c1; } else if ((b === 3 || b === 5) && y < f.fa) { b++; y -= f.fa; } else if ((b === 7 || b === 9) && y < f.sh) { b++; y -= f.sh; }
    const m = HM.w[b], s = Math.sin(w.th), c = Math.cos(w.th), R = RAD[w.p], k = (b === 4 || b === 6 ? .8 : b === 8 || b === 10 ? .74 : 1) * K / Math.sqrt((s / R[0]) ** 2 + (c / R[1]) ** 2), lx = s * k + c * w.s, lz = c * k - s * w.s;
    o[0] = m[0] * lx + m[4] * y + m[8] * lz + m[12]; o[1] = m[1] * lx + m[5] * y + m[9] * lz + m[13]; o[2] = m[2] * lx + m[6] * y + m[10] * lz + m[14]; let nx = m[0] * s + m[8] * c, ny = m[1] * s + m[9] * c, nz = m[2] * s + m[10] * c; const l = Math.hypot(nx, ny, nz) || 1; o[3] = nx / l; o[4] = ny / l; o[5] = nz / l; return m;
  }
  const gy = (x, z, y0) => { try { const y = surfY(x, z); if (y != null && Math.abs(y - y0) < 1.4) return y; } catch (_) {} return y0; };
  HH.on('drawHumanMesh:after', function (dn, age, ok, eff, x, y, z, yaw, anim, mvf, t, o, L) {
    const r = cur, D = curD; cur = null; if (!r || !D || !r.w.length || L && L.vp === mCAS) return;
    try {
      const rt = performance.now();
      for (let i = 0; i < r.w.length; i++) { const w = r.w[i], still = curC && r.dead;
        if (!still && !w.sh && rt - w.r > 60000) continue; const m = place(w, D, PT);
        /* which way the blood runs on this body as it lies */
        if (still && !w.st) { const s = Math.sin(w.th), c = Math.cos(w.th), k = Math.hypot(m[4], m[5], m[6]) || 1, gx = -(m[1] * c - m[9] * s) / k, gv = -m[5] / k; w.gl = Math.hypot(gx, gv); if (w.gl > .15) w.g = Math.atan2(gx, -gv); w.st = 1; const at = gy(PT[0], PT[2], PT[1]);
          if (w.b > .2 && PT[1] - at < .6 && !(rt - w.r < 420000)) { /* from a wound on the ground side it wells straight out; from the upper side it runs round the flank first */
            const bg = w.p === 0 || w.p === 2, lx = -Math.sin(w.g), rx = bg ? (w.gl > .15 ? lx : (w.n % 2 ? 1 : -1)) : 0, off = PT[4] > .3 ? (bg ? .15 : .05) : .04, k = Math.hypot(m[0], m[2]) || 1; HH.bleed16.pooled(w, D, PT[0] + m[0] / k * rx * off + (PT[4] > .3 ? 0 : PT[3] * .06), PT[2] + m[2] / k * rx * off + (PT[4] > .3 ? 0 : PT[5] * .06), at); } }
        w.wx = PT[0]; w.wy = PT[1]; w.wz = PT[2];
        if (w.sh) shaft(w, m, L, still); }
    } catch (e) { M.err = 'after ' + (e && e.message); }
  }, { id: 'claudeA/wounds16:after', owner: 'claudeA', order: 99441 });

  /* the shaft standing in the wound: grey goose feathers, a plain ash shaft; broken short if the ground is in its way */
  const X4 = new Float32Array(16), PARTS = [[.27, .0042, .0042, .54, .52, .40, .25], [.475, .0012, .021, .115, .60, .57, .50], [.475, .021, .0012, .115, .55, .51, .44], [.541, .0052, .0052, .012, .30, .22, .14]];
  function shaft(w, m, L, still) {
    M.shafts++; let nx = PT[3], ny = PT[4] + Math.sin(w.ti || 0) * .6, nz = PT[5]; let l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    if (still && w.sh === 1) { const tip = PT[1] + ny * .5; w.sh = tip < gy(PT[0] + nx * .5, PT[2] + nz * .5, PT[1]) + .02 ? 2 : 3; } const cut = w.sh === 2;
    let ax = nz, az = -nx; l = Math.hypot(ax, az); if (l < .05) { ax = 1; az = 0; } else { ax /= l; az /= l; } const bx = ny * az, by = nz * ax - nx * az, bz = -ny * ax;
    gl.useProgram(progE.p); enableAttrs(progE.a.aPos, progE.a.aNor); gl.bindBuffer(gl.ARRAY_BUFFER, cubeBuf); gl.vertexAttribPointer(progE.a.aPos, 3, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(progE.a.aNor, 3, gl.FLOAT, false, 24, 12);
    gl.uniformMatrix4fv(progE.u.uVP, false, L.vp); gl.uniform3f(progE.u.uCam, camEx, camEy, camEz); gl.uniform3fv(progE.u.uSkyCol, L.sc); gl.uniform1f(progE.u.uSkyLevel, L.lvl); gl.uniform1f(progE.u.uAmb, L.amb); gl.uniform1f(progE.u.uSunF, L.sunF ?? 1); gl.uniform1f(progE.u.uBL, L.bl || 0); gl.uniform1f(progE.u.uEmit, 0); setFogU(progE, L.fogNear, L.fogFar, L.fogCol);
    for (let i = 0; i < PARTS.length; i++) { if (cut && i) break; const q = PARTS[i], sz = cut ? .11 : q[3], at = cut ? .045 : q[0] - .03, sx = q[1] * (i === 0 ? 2 : 1), sy = q[2] * (i === 0 ? 2 : 1);
      X4[0] = ax * sx; X4[1] = 0; X4[2] = az * sx; X4[4] = bx * sy; X4[5] = by * sy; X4[6] = bz * sy; X4[8] = nx * sz; X4[9] = ny * sz; X4[10] = nz * sz; X4[12] = PT[0] + nx * at; X4[13] = PT[1] + ny * at; X4[14] = PT[2] + nz * at; X4[15] = 1; gl.uniformMatrix4fv(progE.u.uModel, false, X4); gl.uniform4f(progE.u.uColor, q[4], q[5], q[6], L.a ?? 1); gl.drawArrays(gl.TRIANGLES, 0, cubeV.length / 6); }
  }

  /* ---------- blood on the ground is 055zzzzzh's work; a pool is asked for by its size ---------- */
  function pool(x, z, R, g, y0) { api.asking = true; try { bloodPool(x, z, R, g, y0); } finally { api.asking = false; } }

  /* ---------- in words: what a look at the body tells you ---------- */
  const WHAT = { cut: ['A cut', 'A deep cut', 'A blade opened'], stab: ['A stab wound'], chop: ['An axe wound'], arrow: ['An arrow'], blunt: ['A bruise', 'A crushing blow'], bite: ['Bites'], claw: ['Claw marks'], scrape: ['Skin scraped raw'] }, WHERE = { head: 'the head', neck: 'the neck', chest: 'the chest', gut: 'the belly', back: 'the back', arm: 'the arm', leg: 'the leg' };
  function words(u) {
    const r = BY.get(u); if (!r) return ''; const w = r.w.slice().sort((a, b) => (b.f - a.f) || b.v - a.v)[0]; if (!w) return r.wet ? 'Their clothes are heavy with sea water. There is no wound.' : 'There is no wound on them.';
    const bites = r.w.filter(q => q.k === 'bite' || q.k === 'claw').length, falls = r.w.filter(q => q.k === 'scrape').length; if (bites > 1) return 'Bites on the arms and legs. Animals, and they tried to keep them off.'; if (falls > 1) return 'Scraped raw down one side, and the head is broken. They fell.';
    const at = w.bk && (w.z === 'chest' || w.z === 'gut') ? 'the back' : WHERE[w.z] || 'the body', big = w.v > .6, name = w.k === 'cut' ? (big ? 'A deep cut across ' : 'A cut across ') : w.k === 'stab' ? 'A stab wound in ' : w.k === 'chop' ? 'An axe wound in ' : w.k === 'arrow' ? 'An arrow in ' : w.k === 'blunt' ? (big ? 'A crushing blow to ' : 'Bruises on ') : w.k === 'bite' ? 'A bite on ' : 'Marks on ';
    const met = r.w.some(q => q.z === 'arm' && q !== w && (q.k === 'cut')) && w.k !== 'arrow' ? ' The forearms are cut. They fought it.' : w.bk ? ' It came from behind.' : w.k === 'arrow' || w.z === 'arm' ? '' : ' They were facing whoever did it.'; return name + at + '.' + met;
  }
  { const old = ROT16.describe; ROT16.describe = function (p) { return old.apply(this, arguments); }; }
  HH.on('actionsFor:filter', function (a) { try { const k = a && a.find(q => q.n === 'Look at the body'); if (k && !k.w16) { const f = k.fn; k.w16 = 1; k.fn = () => { f(); let best = null, bd = 9; for (const p of props) { if (p.tid !== 'body' || p.living63) continue; const d = (p.cx - P.x) ** 2 + (p.cz - P.z) ** 2; if (d < bd) { bd = d; best = p; } } const st = best && ROT16.stageOf(best), s = best && best.bodyDNA63 && st !== 'remains' && st !== 'advanced' ? words(best.bodyDNA63.uid) : ''; if (s) setTimeout(() => { try { caption(s); } catch (_) {} }, 900); }; } } catch (_) {} return a; }, { id: 'claudeA/wounds16:look-closer', owner: 'claudeA', order: 99446 });

  /* ---------- once a second: the living heal, water washes, the forgotten go ---------- */
  let acc = 0; HH.on('tick:filter', function (r, dt) { acc += dt || 0; if (acc < 1 || !running) return r; acc = 0; try { const t = now16(); for (const [u, q] of BY) { if (q.dead) { if (t - q.dead > 40) BY.delete(u); continue; } q.loss = Math.max(0, q.loss - .002); for (let i = q.w.length - 1; i >= 0; i--) if (t - q.w[i].t > 6.5) q.w.splice(i, 1); if (!q.w.length) BY.delete(u); } } catch (e) { M.err = 'tick ' + e.message; } return r; }, { id: 'claudeA/wounds16:tick', owner: 'claudeA', order: 99443 });
  /* a new body takes its own marks with it, whatever number it is drawn with */
  HH.on('extSave:filter', d => { try { const L = []; for (const [u, r] of BY) if ((r.w.length || r.dead) && !api.mem.has(u)) L.push([u, +r.dead.toFixed(3), +r.loss.toFixed(2), r.wet, r.w.map(w => [w.p, +w.y.toFixed(3), +w.th.toFixed(2), +w.s.toFixed(3), w.k, +w.a.toFixed(2), +w.L.toFixed(4), +w.W.toFixed(4), +w.b.toFixed(2), +w.t.toFixed(3), w.n, w.v, w.z, w.by, w.bk, w.f, +w.g.toFixed(2), w.sh, +(w.ti || 0).toFixed(2), w.st ? 1 : 0])]); if (L.length) d.wound16 = L; } catch (_) {} return d; }, { id: 'claudeA/wounds16:save', owner: 'claudeA', order: 180342 });
  HH.on('extLoad:filter', (q, d) => { try { BY.clear(); for (const [u, dead, loss, wet, W] of d && d.wound16 || []) BY.set(u, { dead, loss, wet, w: W.slice(0, MAX).map(w => ({ p: w[0], y: w[1], th: w[2], s: w[3], k: w[4], a: w[5], L: w[6], W: w[7], b: w[8], t: w[9], r: -1e6, n: w[10], v: w[11], z: w[12], by: w[13], bk: w[14], f: w[15], g: w[16], gl: 1, sh: w[17], ti: w[18], st: w[19] })) }); } catch (_) {} return q; }, { id: 'claudeA/wounds16:load', owner: 'claudeA', order: 180342 });
  HH.on('startGame:before', () => BY.clear(), { id: 'claudeA/wounds16:reset', owner: 'claudeA', order: 180342 });
  /* mem: people who are only in a memory being played (055zzzzzj). Nothing about them is kept */
  const api = { mem: new Set(), state: M, by: BY, add, of, uidOf, words, kindOf, place, onDeath, pool, now: now16, KIND, asking: false }; return api;
})();
window.WOUND16 = WOUND16;
/* ===================== [WOUNDS 16] END ===================== */
