/* ===================== [SPINE SCRATCHES 16] WHAT A CARDON LEAVES ON YOUR ARMS BEGIN · claudeA =====================
   What: push into a cardon, or cut one, and your own forearms show it: long thin scratches where the spines dragged, pairs of small holes
   where they went in, blood standing in beads along both, and the plant's milk. The milk is white and wet at first; then the skin under it
   goes red and swells, and stays so for a day. Lisuna and the founder both; their cries, the flinch, the burning and the pad are 055zzzzz6
   and 055zg, which this only follows.
   Why (Jessie, 25 Dec 2026): "Make sure the cacti actually looks like it would hurt, not just some cute aesthetic, I want realism on both
   look and feel". She cried out at the spines and her arm stayed clean.
   Research (docs/PLANTS.md, "A cardon that hurts"): [S] spines in pairs, 5 to 14 mm, dark, straight to horn-shaped. [S, of spurges in
   general] the milk burns; redness and blisters come on over two to eight hours and can look like a scald. [G] two holes a pair, how many
   scratches, and how long they show.
   How: the shader of your own arms (055t) draws them, the way it draws blood (055zzzzzg). Nothing is allocated; numbers go to the card at
   most four times a second, and only when they changed. Not kept in the save: a night's sleep and a day take them off. */
const SPINES16 = { on: true, err: null, hits: 0, patched: 0, r: 0, l: 0, milk: 0, red: 0 };
HH.spines16 = (() => {
  const M = SPINES16, now = () => { try { return HH.wounds16.now(); } catch (_) { return 0; } }, cl = (v, a, b) => v < a ? a : v > b ? b : v;
  let at = -9, milkT = -99, sent = '', next = 0, side = 1;
  /* on the arm u is 8 to the metre from the wrist and v the angle round it, about .32 of u to the radian */
  const A = 'uniform vec4 uCaps[28];uniform float uNC,uDbg;', Z = ' vec3 V=normalize(-vP);float ndl=dot(N,uSunV);', FN = `uniform vec4 uSp16;
float sp16h(float n){return fract(sin(n*91.345)*47453.5453);}
`;
  const BODY = ` if(uSp16.x+uSp16.y>.003&&hd<.5){float am=mix(uSp16.y,uSp16.x,smoothstep(-.05,.05,vP.x)),ar=step(0.,vP.x)*31.;float cut=0.,wel=0.,bead=0.;
  for(int i=0;i<7;i++){float k=float(i)+ar,h1=sp16h(k+1.3),h2=sp16h(k+7.1),h3=sp16h(k+13.7);if(float(i)>am*7.+.2)break;float u0=.08+1.5*h1,ln16=.35+.75*h2,t=(u-u0)/ln16;if(t<-.12||t>1.12)continue;
   float vc=(h3-.5)*5.+(u-u0)*(h2-.5)*1.5+.09*(vn(vec2(u*5.,k))-.5),dv=abs(v-vc);dv=min(dv,abs(6.2832-dv))*.32;/* a pair of spines drags two lines side by side, one deeper than the other */float d2=dv-.034-.012*h1;bool dp=d2>-.018;dv=dp?abs(d2):dv;float wk=dp?.55:1.;float th=(.006+.012*h1)*sqrt(max(0.,t*(1.-t)*4.)),br=smoothstep(.30,.55,vn(vec2(u*(9.+6.*h2),k*3.+(dp?5.:0.))));th*=.75*wk+.1;
   cut=max(cut,(1.-smoothstep(th*.5,th,dv))*br*step(0.,t)*step(t,1.));wel=max(wel,(1.-smoothstep(th,th+.06,dv))*smoothstep(-.1,.1,t)*smoothstep(1.1,.9,t));
   float gb=u*13.+k+1.9*vn(vec2(u*4.1,k)),gi=floor(gb),gh=sp16h(gi+k*3.+(dp?31.:0.)),gr=.004+.017*gh*gh*gh;bead=max(bead,step(.45,gh)*br*(1.-smoothstep(gr*.8,gr+.003,length(vec2((fract(gb)-.35-.3*sp16h(gi+k))/13.,dv))))*step(0.,t)*step(t,1.));
   /* the pair went in at the start of the drag */
   vec2 q=vec2(u-u0,(v-vc)*.32);float ho=min(length(q-vec2(0.,.028)),length(q+vec2(0.,.028)));bead=max(bead,1.-smoothstep(.012,.019,ho));wel=max(wel,1.-smoothstep(.02,.085,ho));}
  float fr=uSp16.w<0.?0.:1.,milk=max(0.,uSp16.z),red=abs(uSp16.w);
  float bl=vn(vec2(u*2.3+ar,v*.8)),bs=vn(vec2(u*9.+ar,v*3.)),wr=smoothstep(.1,.55,u),/* the arm's skin ends at the wrist, where the hand begins: milk and redness thin out before it */pt16=smoothstep(.50,.66,bl*.75+bs*.25)*am*wr;
  al*=mix(vec3(1.),vec3(1.12,.62,.56),clamp(wel*.62*am+pt16*red*.8,0.,.85));
  float bump=smoothstep(.72,.82,vn(vec2(u*21.,v*7.)))*pt16*red;al=mix(al,al*vec3(1.18,1.05,.92),bump*.6);
  al=mix(al,vec3(.10,.008,.006),cut*.86);al=mix(al,vec3(.17,.006,.005),bead*.92);
  float mk=smoothstep(.54,.62,vn(vec2(u*1.7+4.,v*1.1+ar))-.12*(1.-wr))*smoothstep(.35,.6,bs)*milk*am*wr;al=mix(al,vec3(.72,.71,.64),mk*.82);
  float sh=max(bead*fr,mk);spP=mix(spP,80.,sh);spI=mix(spI,.5,sh);spI=mix(spI,.2,bump);}
`;
  const mk0 = mkProg; mkProg = function (vs, fs) { if (typeof fs === 'string' && fs.includes(A) && fs.includes(Z)) { fs = fs.replace(A, A + FN).replace(Z, BODY + Z); M.patched++; } return mk0.apply(this, arguments.length ? [vs, fs] : []); };
  /* Lisuna walks in her own body and no loose arms are drawn for her: on her the scratches go into the blood map of that body (055zzzzzg), down both forearms. It shows when
     she looks at herself, in every scene she is in, and to the people who meet her; it dries, browns and washes off as all blood does */
  function onHer(k) {
    if (!HH.islandNight?.active) return; const c = (C117.cast || []).find(q => q.who === 'Lisuna' && q.dna), B = HH.blood16; if (!c || !B) return; const u = c.dna.uid, b = B.bones.get(u), D = b && b.D || bodyDims(c.dna, c.age || 18), m = B.rec(u, D, true); if (!m) return; if (!m.B && b) m.B = b.B;
    const f = m.o, K = m.K, n = 2 + Math.round(k * 4); for (let i = 0; i < n; i++) { const p = i & 1 ? 5 : 3, y0 = f.fa - (.02 + .06 * Math.random()) * K, ln = (.05 + .10 * Math.random()) * K, th = (Math.random() - .5) * 4.4, tw = (Math.random() - .5) * 1.1;
      for (let j = 0; j < 2; j++) for (let s = 0; s <= 1; s += .055) if (Math.random() < (j ? .55 : .85)) B.speck(m, p, y0 - ln * s, th + tw * s + j * .26, .5 + 3.4 * Math.random() ** 3);
      if (i < 2) B.pour(m, p, y0 - ln * .2, th, 16 + 20 * k, .8); }
    M.her = (M.her || 0) + 1; }
  /* k 0..1 how deep. They mount up: walk into it three times and your arms are in ribbons */
  function mark(k, burn) { const t = now(); age(t); side = Math.random() < .5 ? 1 : 0; M.r = Math.min(1, M.r + k * (side ? 1 : .55)); M.l = Math.min(1, M.l + k * (side ? .55 : 1)); at = t; if (burn) { milkT = performance.now(); M.milk = 1; } M.hits++; next = 0; try { onHer(k); } catch (e) { M.err = 'her ' + e.message; } }
  let last = 0; function age(t) { const d = last ? Math.max(0, t - last) : 0; last = t; if (!d) return; const f = Math.exp(-d / .9); M.r = M.r * f < .05 ? 0 : M.r * f; M.l = M.l * f < .05 ? 0 : M.l * f; }
  function rinse(k) { M.milk *= 1 - k; milkT = Math.min(milkT, performance.now() - 14000 * k); }
  function send() {
    const rt = performance.now(); if (rt < next) return; next = rt + 250; if (!M.r && !M.l && !sent) return; const H = typeof HAND1214 !== 'undefined' && HAND1214.prog;
    age(now()); const s = (rt - milkT) / 1000; M.milk = s < 0 || s > 40 ? 0 : cl(1.25 - s / 24, 0, 1); M.red = cl((s - 3) / 14, 0, 1); const wet = now() - at < .04, r = +M.r.toFixed(2), l = +M.l.toFixed(2), m = +M.milk.toFixed(2), q = +(Math.max(.01, M.red) * (wet ? 1 : -1)).toFixed(2), key = r + '|' + l + '|' + m + '|' + q; if (key === sent || !H || !H.u || !H.u.uSp16) return; sent = r || l ? key : '';
    const was = gl.getParameter(gl.CURRENT_PROGRAM); gl.useProgram(H.p); gl.uniform4f(H.u.uSp16, r, l, m, q); gl.useProgram(was); }
  HH.on('render:before', () => { if (M.on) try { send(); } catch (e) { M.err = e && e.message; } }, { id: 'claudeA/spines16', owner: 'claudeA', order: 180346 });
  HH.on('startGame:before', () => { M.r = M.l = M.milk = M.red = 0; at = -9; milkT = -99; sent = '-'; }, { id: 'claudeA/spines16:reset', owner: 'claudeA', order: 180346 });
  /* every way of being hurt by the plant goes through one rule (source/coast-hazards.js): hers, the founder's, and cutting one for its milk */
  const R = typeof CoastHazards !== 'undefined' ? CoastHazards : null; if (R && R.plantHit) { const p0 = R.plantHit; try { R.plantHit = function (kind, how) { const r = p0.apply(this, arguments); if (kind === 'cardon' && r) try { mark(how === 'bump' ? (r.scratch ? .5 : .12) : .3, r.burn); } catch (e) { M.err = e.message; } else if (kind === 'palm' && r && r.prick) mark(.2, 0); return r; }; } catch (e) { M.err = 'rule ' + e.message; } } else M.err = 'no rules';
  return { mark, rinse, state: M };
})();
window.SPINES16 = SPINES16;
/* ===================== [SPINE SCRATCHES 16] END ===================== */
