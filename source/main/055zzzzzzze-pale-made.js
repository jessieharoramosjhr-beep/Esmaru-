/* =====================================================================================================================
   055zzzzzzze PALEMADE16: every Pale One is somebody, made by the character customization.
   What: a nameless Pale One gets a face, a body, hair and clothes out of the maker (MADE16 055zzz7f, MADEDRAW16 055zzz7g,
   FEATURES16 055zzz7w), thrown at random from their own number and kept for good. What people they were follows who really
   lives and lived on the island: so many Keilan, so many Castilians, women and men and ages as in the village (`crowd`).
   Whoever the story knows by name stays who they are. Then what death and hunger did is laid on that person's own skin, once,
   when their pictures are baked (`lay`), so in play they cost what everybody costs.
   Why: Jessie, 31 Dec 2026: "make sure that it's connected to the character customization. So I don't want any of the pale ones
   having any of the old models. Their models should have the new realism models that we made." "the pale ones should be randomly
   made um, you know, it should never be like a set character unless, it's written in the story. And also, it should reflect the
   population of people who are living there." And 28 Dec 2026: "just add the coloring on top and the realism".
   Research (docs/research/PALE-SKIN.md, docs/plans/PALE-NEW-BODIES.md):
     [S] skin goes pale because the blood stops in the small vessels; on dark skin that shows as ash, not as white (pallor mortis).
     [S] blood sinks to the side a body lay on, blue to purple, and stays away where it pressed on the ground (lividity).
     [S] the clear front of an eye clouds within hours. [S] starved skin is dry, thin and dull, and veins and tendons stand out.
     [G] every number below; how pale is set between a grey-brown dead and Aulinai, whom Jessie wants pale.
   Rules: S.made16 === false or a missing file: the old body is drawn as before. The player's own creator stays closed (055zzz7j).
   Saves: dna.face16 on the Pale One's own dna, optional.
   Frame rules: nothing runs while drawing but one map lookup. A new one is made in steps between pictures, before anybody comes
   near enough to see them; three times a second who is next is looked up. No more are kept than PEOPLE16 has room for.
   ===================================================================================================================== */
const PALEMADE16 = (() => {
  const api = { on: true, err: null, made: 0, laid: 0, ms: {} };
  if (typeof MADE16 === 'undefined' || typeof MADEDRAW16 === 'undefined' || typeof FEATURES16 === 'undefined' || typeof PEOPLE16 === 'undefined') return api;
  const MD = MADEDRAW16, cl = (v, a, b) => v < a ? a : v > b ? b : v, ss = (a, b, v) => { const t = cl((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const lin = c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4, srgb = c => c <= .0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - .055;
  const bad = (x, w) => { api.err = w + ' ' + String(x && x.stack || x).slice(0, 300); try { logErr('pale made: ' + api.err, 'palemade16'); } catch (_) {} };
  const rng = s => { s = s >>> 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const usable = () => api.on && MD.on && S.made16 !== false && S.people16 !== false && typeof STRAND16 !== 'undefined' && STRAND16.on(), small = () => (S.quality ?? 1) === 0 || HU.res < .7;

  /* ---------- 1. who they were: the island's own people, living and dead ---------- */
  /* the dead of the hearths from before the ship: those who were lost in the woods, the sea and the bad winters of a hundred years lie or walk under the island and were all Keilan [G, from docs/PALE-BITE.md and the hollows of 044] */
  const OLD = 9; let count = null, countAt = -1e9;
  const row = g => g ? FEATURES16.row((typeof LOOKS1125 !== 'undefined' && LOOKS1125[g] && LOOKS1125[g].alias) || g) : null;
  /* Jessie, 1 Jan 2027: "at the beginning of the game, there is no settlers. So most of the bodies that you see at the beginning are going to be other pale ones that they started to eat", and "like they won't start to see, like, settlers start to get eaten until settlers actually come." In the story that is the day the first settlers' ship lands (029, landShip112); Mateo and the crew are not yet a people who go missing. A world without the story begins with its settlers */
  api.settled = function () { try { if (typeof campaignOn70 === 'function' && campaignOn70()) { const C = typeof city112 === 'function' && city112(); return !!C && C.ships().some(s => s.status !== 'expected' && s.status !== 'lost'); } return villagers().some(e => e.v && !e.dead && !e.v.native63); } catch (_) { return false; } };
  api.crowd = function () {
    const now = performance.now(); if (count && now - countAt < 20000) return count; countAt = now; const c = { keilan: OLD, castilian: 0, two: 0, f: 0, m: 0, ages: [], other: 0, settled: api.settled() };
    const one = (e, v, dead) => { if (!v) return; const age = v.age ?? 30; if (age < 18) return; let g = null; try { g = HH.looks1125.groupOf(e); } catch (_) {} const k = v.islandBorn115 && !v.native63 ? 'two' : row(g); if (k && k !== 'keilan' && !c.settled) return; if (k) c[k]++; else if (g) c.other++; if (k || !g) { c[(v.dna && v.dna.sex || ((v.dna && v.dna.frame) ?? .5) < .5 ? 'f' : 'm') === 'm' ? 'm' : 'f']++; c.ages.push(age); } };
    try { for (const e of villagers()) one(e, e.v); } catch (_) {}
    try { const q = typeof med71 === 'function' && med71(); if (q) for (const id in q.people) { const p = q.people[id]; if (!p || p.alive || p.role === 'pale' || !p.identity) continue; const i = p.identity; one({ v: i }, i, 1); } } catch (_) {}
    if (!c.ages.length) c.ages = [22, 27, 31, 36, 44, 52, 61]; return count = c;
  };
  const people = rn => { const c = api.crowd(), t = c.keilan + c.castilian + c.two; let u = rn() * t; if ((u -= c.keilan) < 0) return 'keilan'; return (u -= c.castilian) < 0 ? 'castilian' : 'two'; };
  api.people = seed => people(rng(seed));
  const known = d => d.pale17 && d.pale17.people || null;

  /* ---------- 2. the person ---------- */
  /* the recipe: random from the number, and written into their dna, so it is the same one tomorrow and after loading */
  function person(d, o) {
    if (!d || d.face16 || !MADE16.ready || d.castId && !o) return false; o = o || {}; const seed = FEATURES16.seedOf('pale16:' + (typeof SEED !== 'undefined' ? SEED : 0) + ':' + (o.key || d.uid)) || 1, rn = rng(seed ^ 0x51ED270B), C = api.crowd();
    const was = known(d) || o.people || people(rn), sex = o.sex || (o.keep ? d.sex || ((d.frame ?? .5) < .5 ? 'f' : 'm') : rn() * (C.f + C.m + 2) < C.f + 1 ? 'f' : 'm'), age = Math.round(cl(o.age || C.ages[Math.floor(rn() * C.ages.length)] + (rn() - .5) * 8, 18, 78));
    const r = MADE16.random({ people: was, sex, seed, age }); if (!r || !r.parts) return false; const keep = d.pale16 && d.pale16.t ? { fat: d.fat, baseFat: d.baseFat, fit: d.fit, starve1: d.starve1 } : null;
    d.sex = sex; d.frame = sex === 'm' ? Math.max(.62, d.frame > .5 ? d.frame : .8) : Math.min(.38, d.frame < .5 ? d.frame : .2); FEATURES16.body(d, was, sex, seed); if (keep) for (const k in keep) if (keep[k] !== undefined) d[k] = keep[k];
    /* the years show: whoever is drawn as thirty (the old game knows no other age for them) carries their lines and grey hair in the recipe */
    r.skin.ln = Math.round(ss(28, 80, age) * 92); if (age > 40) r.hair.grey = Math.max(r.hair.grey || 0, Math.round(ss(38, 74, age) * 90)); r.skin.tired = 30; r.skin.lip = -20; const long = { 'wound-knot': 'loose-long', 'pinned-braid': 'loose-long', 'low-knot': 'loose-long' }; if (long[r.hair.style] && rn() < .8) r.hair.style = long[r.hair.style];      /* nobody has pinned it up since */
    if (r.beard && r.beard.style === 'stubble') r.beard.style = 'short'; if (!r.beard) d.beard = 'none';
    d.pale17 = { people: was, age, sex }; if (o.wet > 0) d.pale17.wet = cl(+o.wet, 0, 1); if (was !== 'castilian') d.charlabOriginal = true; delete d.hhOriginalRole; d.face16 = r; d._v = (Number(d._v) || 1) + 1; dress(d, was, seed); api.made++; return true;
  }
  api.person = person;
  /* what they died in. A Keilan: the skirt, the wrap or the cape the island makes for them by their number (032, 055zzz7d). A Castilian: shirt and hose of undyed wool and linen */
  function dress(d, was, seed) { const o = d.out && d.out.everyday; if (!o) return; const rn = rng(seed ^ 0x3C6EF372); o.head = 'none'; o.belt = false; o.cloak = false; o.apron = false; o.shoes = 'bare'; if (was === 'castilian') { o.top = d.sex === 'm' ? 'shirt' : 'chemise'; o.sleeves = 'long'; o.bottom = d.sex === 'm' ? 'hose' : 'none'; o.topC = [0, 1, 11][Math.floor(rn() * 3)]; o.botC = [2, 10, 15][Math.floor(rn() * 3)]; } }

  /* ---------- 3. what death and hunger laid on the skin ----------
     One pass over the picture that was just baked: the skin is drawn flat, each point at its own place of the picture, and carries along where it sits on the body. So stains and veins run over every cut of the picture without a seam. */
  const V = 'precision highp float;attribute vec2 aQ;attribute vec3 aP,aN;attribute vec4 aC;varying vec2 v;varying vec3 p,n;varying vec4 m;void main(){v=aQ;p=aP;n=aN;m=aC;gl_Position=vec4(aQ*2.-1.,0.,1.);}';
  const F = `precision highp float;varying vec2 v;varying vec3 p,n;varying vec4 m;uniform sampler2D uA,uB,uH,uM;uniform vec3 uTone,uP;uniform vec4 uK,uK2;uniform float uSeed,uBody;
 vec3 toL(vec3 c){return c*(c*(c*.305306+.682171)+.012523);}vec3 toS(vec3 c){c=max(c,vec3(0.));return mix(1.055*pow(max(c,vec3(1e-6)),vec3(.41667))-.055,c*12.92,step(c,vec3(.0031308)));}
 float h3(vec3 q){q=fract(q*.1031+uSeed*.0137);q+=dot(q,q.zyx+31.32);return fract((q.x+q.y)*q.z);}
 float n3(vec3 q){vec3 i=floor(q),f=q-i;f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1.,0.,0.)),f.x),mix(h3(i+vec3(0.,1.,0.)),h3(i+vec3(1.,1.,0.)),f.x),f.y),mix(mix(h3(i+vec3(0.,0.,1.)),h3(i+vec3(1.,0.,1.)),f.x),mix(h3(i+vec3(0.,1.,1.)),h3(i+vec3(1.)),f.x),f.y),f.z);}
 float f3(vec3 q){return n3(q)*.54+n3(q*2.13+7.1)*.29+n3(q*4.6+3.7)*.17;}
 /* a net of vessels: where two slow fields cross their middle a line runs, thick in the trunk and thin where it branches */
 float vein(vec3 q,float w){vec3 a=q+vec3(n3(q*1.7),n3(q*1.7+9.),n3(q*1.7+21.))*.9;float d=abs(n3(a)-.5),e=abs(n3(a*2.3+4.)-.5);return max(1.-smoothstep(w*.35,w,d),.55*(1.-smoothstep(w*.4,w*1.1,e)));}
 void main(){vec3 s=toL(texture2D(uA,v).rgb);vec4 hold=texture2D(uH,v);float own=uBody>.5?0.:hold.r,linen=uBody>.5?hold.g:0.;vec3 W=vec3(.25,.60,.15);
 float L=dot(s,W),Lt=dot(uTone,W),d=clamp(L/Lt,0.,2.2);vec3 hue=s/max(L,1e-4)/(uTone/Lt);
 /* bloodless: the person's own light and dark stay, most of the red goes, a cold tone comes under it */
 float pat=f3(p*vec3(26.,20.,26.)),fine=n3(p*310.);vec3 c=uP*pow(d,mix(.82,1.1,step(d,1.)))*mix(vec3(1.),hue,.30);c*=.88+.18*pat+.10*fine;c*=mix(vec3(1.),vec3(1.05,1.0,.90),n3(p*9.+3.));
 if(linen>.01)c=mix(c,uP*(.86+.20*pat+.06*fine),linen);
 /* the marbling of a cold body: violet round pale islands */
 float ma=abs(n3(p*52.+n3(p*24.)*1.6)-.5)*2.,mar=(1.-smoothstep(.05,.42,ma))*smoothstep(.42,.66,f3(p*11.+5.));c*=exp(-mar*uK.w*vec3(.25,.40,.27));
 /* where the blood sank when they lay: the back, one side more; not where the bones pressed */
 float back=uBody>.5?smoothstep(-.05,.75,n.z+uK2.x*n.x*.6):smoothstep(.2,.9,n.z+uK2.x*n.x*.8)*.7,press=smoothstep(.36,.62,f3(p*vec3(13.,9.,13.)+31.));c*=exp(-back*press*uK2.y*vec3(.42,.98,.52));
 /* the vessels under a thin skin: temples, throat, chest, the insides of the arms, shins */
 float ve=vein(p*vec3(25.,15.,25.)+uSeed,.026)*m.z*(.45+.75*n3(p*14.+40.));c*=exp(-ve*uK.z*vec3(.47,.35,.25));
 if(uBody<.5){vec4 z=texture2D(uM,v);vec3 b=texture2D(uB,v).rgb;float lip=smoothstep(1.10,1.34,toL(b).b/max(toL(b).r,1e-4))*z.a*(1.-own);
  c=mix(c,uP*vec3(.44,.39,.43)*(.62+.5*d)*(.80+.35*n3(p*vec3(420.,60.,420.))),lip*.86);      /* lips: slate, dry, cracked upright */
  float so=m.x*(.72+.5*pat);c*=exp(-so*vec3(.88,1.16,.96)*uK2.z);c*=exp(-smoothstep(.55,1.,m.x)*vec3(.16,.58,.50)*.42);      /* eyes in a hollow the colour of a bruise, red at the rim */
 }
 /* who lives in the stream under the ground: [S] skin that stays wet turns pale, soft and creased, hands and feet first (docs/research/RIVER-TUBE.md). The rest is washed a shade paler, and the clay and the blood are off it */
 if(uK2.w>.01){c=mix(c,vec3(dot(c,W))*vec3(1.02,1.03,1.0),.30*uK2.w);if(uBody>.5){float mac=uK2.w*smoothstep(.60,.90,m.w),cz=abs(n3(p*vec3(240.,95.,240.)+n3(p*70.)*2.)-.5);c=mix(c,uP*vec3(1.24,1.22,1.17)*(.84+.22*n3(p*120.)),mac*.72);c*=1.-mac*.46*(1.-smoothstep(.015,.085,cz));}}
 /* sores and scratches */
 vec3 g=p*64.;vec3 gi=floor(g),gf=g-gi-.5;float so2=step(.965,h3(gi+3.))*(1.-smoothstep(.12,.42,length(gf+(vec3(h3(gi),h3(gi+1.),h3(gi+2.))-.5)*.4+.25*(fine-.5))));c=mix(c,vec3(.090,.022,.013)*(.6+.8*fine),so2*.75*(1.-own));
 /* the dust and clay of the tubes: in patches, in every crease, thick at the knees, feet and hands */
 float du=f3(p*vec3(13.,8.,13.)+11.)*.55+n3(p*vec3(70.,34.,70.))*.27+n3(p*190.)*.18,di=smoothstep(.62-.42*m.w-.16*uK.y,1.10-.40*m.w-.16*uK.y,du+(1.-min(d,1.))*.30)*(1.-.86*uK2.w);vec3 clay=mix(vec3(.105,.068,.043),vec3(.052,.043,.037),n3(p*7.+2.))*(.75+.5*fine);c=mix(c,clay,di*.80*(1.-own));
 /* blood that dried: round the mouth and down the chin, on the chest and the forearms of one that has fed. Brown-black where it is thick, rust at the edge */
 float dr=f3(p*vec3(120.,26.,120.)+2.)*.6+n3(p*58.+8.)*.4,cr=n3(p*210.)*.6+n3(p*470.)*.4,bl=m.y*uK.x*1.7-dr*1.06-uK2.w*.62,b1=smoothstep(.02,.14,bl),b2=smoothstep(.16,.46,bl+(cr-.5)*.22);c=mix(c,mix(c*vec3(.44,.27,.21),vec3(.050,.0165,.0105),.62)*(.75+.5*cr),b1*.88);c=mix(c,vec3(.0165,.0060,.0044)*(.45+1.1*cr),b2*.95);
 c=mix(c,s*vec3(.62,.56,.54)+vec3(.012,.012,.010),own*(1.-b1*.7));      /* gums and teeth: bloodless and stained */
 gl_FragColor=vec4(toS(c)+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.,1.);}`;
  let pr = null, mask = null, nbuf = null, pbuf = null; api.glsl = [V, F]; api.anew = () => { pr = null; };      /* the two programs, and to read them again: for trying things in the studio */
  /* what every point of the shared skin is: eye socket, where blood runs, where vessels lie close, where dirt gathers. Worked out once, for everybody */
  function masks(o) {
    if (mask) return mask; const n = o.n, D = new Uint8Array(n * 4), E = o.J.eyes0[1], ly = o.J.lipM[1], U = E[1] - ly, ex = Math.abs(E[0]), NH = o.J.farHead ? 13471 : 13471, B = (x, y, a, b) => Math.exp(-x * x / (a * a) - y * y / (b * b)), put = (i, k, v) => { D[i * 4 + k] = cl(v, 0, 1) * 255 + .5; };
    for (let i = 0; i < n; i++) {
      if (i < NH) { const x = o.head0[i * 3], ax = Math.abs(x), y = o.head0[i * 3 + 1] - ly, z = o.head0[i * 3 + 2], f = ss(-.005, -.035, z), low = y < 0;
        put(i, 0, f * Math.max(B(ax - ex * 1.02, y - U * .97, .0205, .0155), .85 * B(ax - ex * .62, y - U * .90, .010, .012), .62 * B(ax - ex * 1.05, y - U * .72, .019, .010)));
        put(i, 1, f * Math.max(B(x, y, .036, low ? .050 : .020), low ? .85 * B(x, y + .035, .030, .060) : 0));
        put(i, 2, Math.max(.95 * ss(.030, .055, ax) * ss(.75 * U, 1.15 * U, y) * ss(.012, -.03, z), .55 * B(ax - ex, y - 1.7 * U, .035, .03), .9 * ss(-.040, -.075, y), .35 * f * B(ax - 1.4 * ex, y - .3 * U, .03, .03)));
        put(i, 3, Math.max(.30 * ss(.035, .06, ax), .45 * ss(-.05, -.09, y), .25 * ss(1.35 * U, 1.9 * U, y))); continue; }
      if (i >= o.mouth0) continue; const F = o.fix, b = i * 32; let arm = 0, fore = 0, shin = 0, foot = 0, thigh = 0, chest = 0, hand = 0; for (let k = 0; k < 4; k++) { const j = F[b + 4 + k], w = F[b + 8 + k] / 255; if (j === 3 || j === 5) arm += w; else if (j === 4 || j === 6) fore += w; else if (j === 19 || j === 21) hand += w; else if (j === 7 || j === 9) thigh += w; else if (j === 8 || j === 10) shin += w; else if (j >= 22 && j <= 25) foot += w; else if (j === 1) chest += w; }
      const nz = o.fix ? 0 : 0; void nz; const y = o.neck0 ? 0 : 0; void y;
      put(i, 0, 0); put(i, 1, fore * .78 + hand + chest * .55 + arm * .22 + thigh * .12); put(i, 2, chest * .62 + arm * .72 + fore + hand + shin * .82 + thigh * .42 + foot * .8); put(i, 3, fore * .55 + hand * .9 + shin * .62 + foot * 1. + thigh * .20 + arm * .15);
    }
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, D, gl.STATIC_DRAW); nbuf = gl.createBuffer(); pbuf = gl.createBuffer(); return mask = b;
  }
  /* how pale: a measure of the person's own dark, cooled. The darkest go to a grey-brown ash, the lightest come near to Aulinai (.468 .392 .342 in light) and nobody is white */
  const LUM = t => t[0] * .25 + t[1] * .60 + t[2] * .15, ASH = [1.165, .985, .785];
  api.pale = (t, out) => { const a = LUM(t) || .1, L = .085 + .92 * Math.pow(a, .86); out = out || [0, 0, 0]; for (let i = 0; i < 3; i++) out[i] = L * ASH[i] * (.80 + .20 * (t[i] / a) / [1.62, .82, .42][i]); return out; };
  const state = r => { const d = r.dn, w = d.pale17 && d.pale17.wet || 0, rn = rng((d.face16.seed || 1) ^ 0x6A09E667), t = d.pale16 && d.pale16.t || 'feral', fed = t === 'feral' ? .22 + .5 * rn() : t === 'speaking' ? .55 + .45 * rn() : .35 + .3 * rn(); return { fed, dirt: t === 'feral' ? .55 + .45 * rn() : t === 'speaking' ? .30 + .3 * rn() : .15 + .2 * rn(), vein: t === 'feral' ? 1.5 : t === 'speaking' ? 1.15 : .8, marble: .5 + .6 * rn(), side: rn() < .5 ? -1 : 1, liv: .35 + .75 * rn(), eye: t === 'feral' ? 1.05 : .72, cloud: (.45 + .4 * rn()) * (1 - w) + .93 * w, wet: w }; };
  api.state = state;
  MD.lay = function (r, out, k) {
    if (!r.dn.cann || k.quick) return; const t0 = performance.now(), o = k.one, A = gl.ARRAY_BUFFER, E = gl.ELEMENT_ARRAY_BUFFER, NH = 13471;
    if (!pr) pr = mkProg(api.glsl[0], api.glsl[1]); const mb = masks(o), q = state(r), P = api.pale(k.tone), u = pr.u; r.paleTone = P; r.toneWas = k.tone.slice ? k.tone.slice() : k.tone; api.laid++;
    gl.bindBuffer(A, pbuf); gl.bufferData(A, r.pos, gl.STREAM_DRAW); gl.bindBuffer(A, nbuf); gl.bufferData(A, r.nor, gl.STREAM_DRAW);
    for (const body of [0, 1]) {
      const size = body ? k.bs : k.size, src = out[body * 2], to = k.blank(size, true); gl.bindTexture(gl.TEXTURE_2D, src); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);      /* its smaller copies are made only at the very end: read through them it is black */ k.onto(to, size); k.pass(copy(), { uA: src }, () => {}); gl.useProgram(pr.p); enableAttrs(pr.a.aQ, pr.a.aP, pr.a.aN, pr.a.aC);
      gl.bindBuffer(A, o.vb); gl.vertexAttribPointer(pr.a.aQ, 2, gl.UNSIGNED_SHORT, true, 48, 16); gl.bindBuffer(A, pbuf); gl.vertexAttribPointer(pr.a.aP, 3, gl.FLOAT, false, 12, 0); gl.bindBuffer(A, nbuf); gl.vertexAttribPointer(pr.a.aN, 3, gl.BYTE, true, 3, 0); gl.bindBuffer(A, mb); gl.vertexAttribPointer(pr.a.aC, 4, gl.UNSIGNED_BYTE, true, 4, 0); gl.bindBuffer(E, o.ib);
      [['uA', src], ['uB', k.F.skin], ['uH', k.F.hold], ['uM', k.Z.m]].forEach(([n, t], i) => { if (u[n]) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u[n], i); } }); gl.activeTexture(gl.TEXTURE0);
      gl.uniform3fv(u.uTone, k.tone); gl.uniform3fv(u.uP, P); gl.uniform4f(u.uK, q.fed, q.dirt, q.vein, q.marble); gl.uniform4f(u.uK2, q.side, q.liv, q.eye, q.wet); gl.uniform1f(u.uSeed, k.seed); gl.uniform1f(u.uBody, body);
      const from = body ? o.J.head : 0, count = body ? o.J.all - o.J.head : o.J.head; for (const [x, y] of [[-2, -2], [2, -2], [-2, 2], [2, 2], [-1, 0], [1, 0], [0, -1], [0, 1], [0, 0]]) { gl.viewport(x, y, size, size); gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, from * 2); }
      gl.deleteTexture(src); out[body * 2] = to;
    }
    api.ms.lay = Math.round((performance.now() - t0) * 10) / 10; void NH;
  };
  let cp = null; const copy = () => cp || (cp = mkProg('precision highp float;attribute vec2 aQ;varying vec2 v;void main(){v=aQ;gl_Position=vec4(aQ*2.-1.,0.,1.);}', 'precision highp float;varying vec2 v;uniform sampler2D uA;void main(){gl_FragColor=vec4(texture2D(uA,v).rgb,1.);}'));
  /* the relief of the painted linen goes: bare skin lies there now */
  let flat = null; MD.smooth = function (r, out, k) {
    if (!r.dn.cann || !out[1]) return; const o = k.one, A = gl.ARRAY_BUFFER; if (!flat) flat = mkProg('precision highp float;attribute vec2 aQ;varying vec2 v;void main(){v=aQ;gl_Position=vec4(aQ*2.-1.,0.,1.);}', 'precision highp float;varying vec2 v;uniform sampler2D uH;void main(){float g=texture2D(uH,v).g;gl_FragColor=vec4(.502,.502,.60,smoothstep(.02,.30,g));}');
    gl.useProgram(flat.p); enableAttrs(flat.a.aQ); gl.bindBuffer(A, o.vb); gl.vertexAttribPointer(flat.a.aQ, 2, gl.UNSIGNED_SHORT, true, 48, 16); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, o.ib); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, k.F.hold); gl.uniform1i(flat.u.uH, 0); gl.viewport(0, 0, k.size, k.size);
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.colorMask(true, true, true, false); gl.drawElements(gl.TRIANGLES, o.J.all - o.J.head, gl.UNSIGNED_SHORT, o.J.head * 2); gl.colorMask(true, true, true, true); gl.disable(gl.BLEND);
  };
  /* hands (055va) take their colour from the wrist */
  MD.word = (r, sk) => r.dn.cann && r.paleTone ? r.paleTone.map(v => srgb(v * .92)) : sk;
  /* a third fewer points of picture than the living: there are many of them, and they keep to the dark */
  MD.sizeOf = r => r.dn.cann ? small() ? 512 : 1024 : 0;
  /* hair that nobody combs: dust in it, the shine gone */
  MD.tint = (r, h) => { if (!r.dn.cann) return; const wet = r.dn.pale17 && r.dn.pale17.wet || 0, dust = [.060, .046, .034].map(v => v * (1 - wet)); for (const k of ['root', 'tip']) h[k] = h[k].map((v, i) => v * .72 + dust[i] * (k === 'tip' ? .34 : .16)); if (h.grey) h.grey = h.grey * .58; if (h.white) h.white = h.white.map((v, i) => v * (.40 + .12 * wet) + dust[i] * .7);      /* and no white head is white any more: an old one's hair shone like a silver cap from ten metres (1 Jan 2027) */ h.a = h.a.map(v => v * (.22 + .5 * wet)); h.b = h.b.map(v => v * (.20 + .5 * wet)); h.beard = h.beard.map((v, i) => v * .8 + dust[i] * .12); };
  /* what they died in has been on them ever since (055zzz7d and 055zzz7c draw it): how torn, how dirty, how bloody, whose */
  const RAG = new WeakMap(); GARB16.rag = dn => { if (!dn.face16) return null; const t = dn.pale16 && dn.pale16.t || 'feral'; let q = RAG.get(dn); if (q && q.t === t) return q.v; const s = state({ dn }), rn = rng((dn.face16.seed || 1) ^ 0x1F83D9AB); q = { t, v: new Float32Array([(t === 'feral' ? .62 : t === 'speaking' ? .36 : .22) + .34 * rn(), .45 + .5 * s.dirt, s.fed * .85, rn()]) }; RAG.set(dn, q); return q.v; };
  /* and the small things are lost: few still have their string of beads, nobody a shawl laid as it should be */
  const LOOKS = new WeakMap(), ragged = (dn, l) => { const rn = rng((dn.face16 && dn.face16.seed || 1) ^ 0x5BE0CD19), L = Object.assign({}, l.L), dull = { pale: 'tan', sand: 'tan', tan: 'brown' }, d = c => rn() < .75 ? dull[c] || c : c; if (rn() < .72) L.beads = 'none'; L.topC = d(L.topC); if (L.skirt) L.skirt = Object.assign({}, L.skirt, { c0: d(L.skirt.c0), c1: d(L.skirt.c1), tatter: .16 }); if (L.shawl && rn() < .6) delete L.shawl; if (L.cape) { if (rn() < .5) delete L.cape; else L.cape = Object.assign({}, L.cape, { tatter: .16 }); } return Object.assign({}, l, { L }); };
  { const l0 = isw117LookOf; isw117LookOf = function (dn, age) { if (!dn || !dn.cann || !dn.face16) return l0.apply(this, arguments); const q = LOOKS.get(dn); if (q && q.v === dn._v) return q.l; const l = l0.apply(this, arguments), o = l && l.L && !l.main && !l.mix ? ragged(dn, l) : l; LOOKS.set(dn, { v: dn._v, l: o }); return o; }; }
  MD.eyed = (r, e) => {
    if (!r.dn.cann) { return; } const q = state(r), veil = [.150, .172, .176]; for (const I of [e.face.iris].concat(e.face.iris2 ? [e.face.iris2] : [])) for (let k = 0; k < 2; k++) for (let i = 0; i < 3; i++) I[k][i] = I[k][i] * (1 - q.cloud) + veil[i] * q.cloud * (k ? 1.25 : .62);
    e.face.white = new Float32Array([.36, .275, .205]); e.J.dry = .75; const h = e.J.hands; h.work = .55 + .4 * q.dirt; };

  /* whoever lives in the water (pale17.wet, 0 to 1: docs/research/RIVER-TUBE.md, for the Pale under Lisuna's village) is wet from it all the time. Skin, hair, hands and clothes all ask the one place where a bath and the sea say so (055zn) */
  if (typeof faceUniforms === 'function') { const old = faceUniforms; faceUniforms = function (pr, dn) { const r = old.apply(this, arguments), w = dn && dn.pale17 && dn.pale17.wet; if (w && pr && pr.u && pr.u.uBathWet) gl.uniform1f(pr.u.uBathWet, w); return r; }; }

  /* ---------- 4. in the world ---------- */
  const isPale = e => !!(e && e.cdna && typeof FOE_TYPES69 !== 'undefined' && FOE_TYPES69.has(e.type)), story = e => e && e.ph1195 && typeof PH_CAST !== 'undefined' ? PH_CAST[e.ph1195.key] : null;
  /* those the story knows: always the same face for the same name, never one thrown anew. Of a people nobody has made yet (Nali's) no face is invented: they stay as they are until there is a row for them */
  function whose(e) { const d = e.cdna, C = story(e); if (C) return row(C.own) ? { key: 'cast:' + e.ph1195.key, people: row(C.own), sex: C.sex, age: C.age } : null; if (d.castId) return null; if (e.turnedName) { const g = d.charlabOriginal || d.islandBorn115 ? 'keilan' : (typeof campaignOn70 === 'function' && campaignOn70() ? 'castilian' : 'keilan'); return { people: g, keep: 1, sex: d.sex }; } return {}; }
  api.whose = whose;
  const give = e => { if (!usable() || !isPale(e) || e.cdna.face16) return !!(e && e.cdna && e.cdna.face16); if (!MADE16.ready) return false; const o = whose(e); if (!o) return false; try { return person(e.cdna, o); } catch (x) { bad(x, 'person'); return false; } };
  api.give = give;
  /* files: asked for as soon as one of them walks the island, or the player comes within sight of a mouth */
  let asked = false; api.fetch = () => { if (asked || !usable()) return; asked = true; MD.load().catch(x => { asked = false; bad(x, 'load'); }); };
  /* who is next: called by PEOPLE16 three times a second, first to say how far everybody is, then with leave to make one */
  let next = null, nextD = 1e9, making = null; const LAIN = { cdna: null, dead: false };
  PEOPLE16.near16 = function (far) {
    next = null; nextD = 1e9; if (!usable() || typeof ents === 'undefined') return; let any = false; const ahead = far + 26, early = window.GARB16 && GARB16.early;   /* made, and their clothes cut in what time the pictures leave over, before one is near enough to see who they are (22 m: 055zzz7b) */
    for (let i = 0; i < ents.length; i++) { const e = ents[i]; if (!isPale(e)) continue; any = true; const d = Math.hypot(e.x - camEx, e.z - camEz); if (d > ahead) continue; if (!give(e)) continue; const dn = e.cdna, q = PEOPLE16.sets.get('made:' + dn.uid); if (q && q.state === 1) { if (d < q.d) q.d = d; q.used = performance.now(); if (early) early(dn, e.bodyAge63 || 30, 'made:' + dn.uid); } else if (!e.dead && d < nextD && making !== dn.uid) { next = e; nextD = d; } }
    /* and those who lie there: nobody is another person dead than they were alive */
    if (typeof props !== 'undefined') for (let i = 0; i < props.length; i++) { const p = props[i], dn = p.tid === 'body' && p.bodyDNA63; if (!dn || !dn.cann || !dn.face16 || (p.add16 || 0) > 165) continue; const d = Math.hypot(p.cx - camEx, p.cz - camEz); if (d > ahead) continue; any = true; const q = PEOPLE16.sets.get('made:' + dn.uid); if (q && q.state === 1) { if (d < q.d) q.d = d; q.used = performance.now(); if (early) early(dn, p.bodyAge63 || 30, 'made:' + dn.uid); } else if (d + 2 < nextD && making !== dn.uid) { LAIN.cdna = dn; next = LAIN; nextD = d + 2; } }
    if (any) api.fetch();
  };
  PEOPLE16.make16 = function (space) {
    if (!next || making !== null || !MADE16.ready) return; const e = next, dn = e.cdna, r = MD.people.get(dn.uid); if (r && r.fail && performance.now() - r.fail < 15000 || !space(nextD)) return; making = dn.uid; const t0 = performance.now(); MD.show(dn, 30).then(() => { api.ms.make = Math.round(performance.now() - t0); }).finally(() => { making = null; });
  };
  api.ready = e => !!(e && e.cdna && MD.ready(e.cdna));
  /* for the studio and the tests: the n-th Pale One nobody has met. o: { tier, people, sex, age }. The same number is the same one every time */
  const SAMPLE = new Map();
  api.sample = function (n, o) {
    o = o || {}; const k = n + JSON.stringify(o); let e = SAMPLE.get(k); if (e) return e; const r0 = Math.random, rn = rng(n * 7919 + 13); Math.random = rn; e = { type: 'cannibal' }; try { cannibalDNA(e); } finally { Math.random = r0; }
    const d = e.cdna, t = o.tier || (rn() < .72 ? 'feral' : rn() < .6 ? 'speaking' : 'whole'); d.uid = 970000 + n; for (const q of ['study16', 'pale16']) delete d[q]; d.pale16 = { t, m: '', ate: -1, seen: {} }; const T = PALE16.TIER[t]; if (T) { d.fat = d.baseFat = T.fat; d.fit = T.fit; if (T.st) d.starve1 = T.st; else delete d.starve1; } e = { dna: d, age: 30, o }; SAMPLE.set(k, e); return e;
  };
  /* One of them whom the others have eaten, for a body on the ground (the mouths: 055zzzzzzzzk8; the tubes: row 100 of the work sheet). Made like the living ones, out of the customization and in what they wore in life.
     The same number is the same person. uid: of the caller's own range. Returns { dna, age, people } or null while the files are still on their way: ask again later */
  api.eaten = function (uid, o) {
    if (!usable()) return null; api.fetch(); if (!MADE16.ready) return null; const r0 = Math.random, rn = rng(uid * 7919 + 29), e = { type: 'cannibal' }; Math.random = rn; try { cannibalDNA(e); } finally { Math.random = r0; }
    const d = e.cdna; d.uid = uid; delete d.castId; delete d.study16; d.pale16 = { t: 'feral', m: '', ate: -1, seen: {} }; const T = PALE16.TIER.feral; if (T) { d.fat = d.baseFat = T.fat; d.fit = T.fit; if (T.st) d.starve1 = T.st; } try { if (!person(d, Object.assign({ key: 'eaten' + uid }, o))) return null; } catch (x) { bad(x, 'eaten'); return null; } return { dna: d, age: d.pale17.age, people: d.pale17.people };
  };
  /* is that one ready to be drawn? If not, it is being made. False only while there is something to wait for */
  api.here = function (d) {
    if (!usable() || !d || !d.cann) return true; api.fetch(); if (MD.files() < 0) return true; if (!MADE16.ready || !MD.files()) return false; if (!d.face16) { const s = [...SAMPLE.values()].find(q => q.dna === d); try { if (!person(d, s ? s.o : {})) return true; } catch (x) { bad(x, 'here'); return true; } }
    if (MD.ready(d)) return true; const r = MD.people.get(d.uid); if (r && r.fail && performance.now() - r.fail < 15000) return true; if (making === null) { making = d.uid; MD.show(d, 30).finally(() => { making = null; }); } return false;
  };
  /* not seen until they are whole: nobody changes from an old body into a new one before the player's eyes. They stand in the dark a moment longer; if it takes too long or cannot be, the old body comes as before */
  const HOLD = 7000;
  { const c0 = cannibalDraw; cannibalDraw = function (e) { if (usable() && isPale(e)) { if (!e.cdna.face16) give(e); const waits = whose(e); if (waits && !api.ready(e) && !(MD.files() < 0)) { const now = performance.now(); if (e.wait17 === undefined) e.wait17 = now; if (now - e.wait17 < HOLD) return true; } } return c0.apply(this, arguments); }; }
  /* and not in an old body while the new clothes are still being cut (until 1 Jan 2027 that was how it went for everybody: `dressed`, 055zzz7d; the dead at the mouths lay there in the old one for minutes). Who was seen from
     afar already stays as they are until the change can be made; who is first met close by is not seen until they are whole. Jessie, 31 Dec 2026: "I don't want any of the pale ones having any of the old models" */
  const MET = new WeakMap(); api.hid = 0;
  /* who is being made and for that while is not drawn, though they stand before her: they must not hunt her either (1 Jan 2027: seen from the torch's side there was only the shadow of one) */
  api.unseen = e => { const q = e && e.cdna && MET.get(e.cdna); return !!q && q.t > 0 && performance.now() - q.t < 20000; };
  { const d0 = drawHumanMesh; drawHumanMesh = function (dn, age, ok, eff, x, y, z, yaw, anim, mvf, t, opts) {
    if (dn && dn.cann && dn.face16 && usable() && !(opts && (opts.armsOnly63 || opts.legsOnly1411 || opts.viewmodel63)) && MD.files() >= 0) try {
      const d = Math.hypot(x - camEx, z - camEz), G = window.GARB16; let q = MET.get(dn); if (!q) MET.set(dn, q = { far: false, t: 0 });
      if (d > PEOPLE16.range() - .5) q.far = true;
      else if (!(opts && opts.corpse63 && PEOPLE16.gone(dn))) { const whole = MD.ready(dn) && (!G || !G.dressed16 || G.dressed16(dn, 'made:' + dn.uid, d, opts)); if (whole) { q.far = false; q.t = 0; } else if (!q.far) { const now = performance.now(); q.t = q.t || now; if (now - q.t < 20000) { api.hid++; return true; } } }
    } catch (x) { bad(x, 'hold'); }
    return d0.apply(this, arguments); }; }
  /* a face that hunts: the jaw hangs a little, the eyes do not leave what they saw */
  { const L = LEADSKIN16, r0 = L.read; L.read = function (f, d, talk, now) { const q = r0.apply(this, arguments); if (d && d.cann && d.face16) { const u = (d.uid % 97) * .7, open = .10 + .07 * Math.max(0, Math.sin(now * .9 + u) * Math.sin(now * .31 + u * 2)); q.jaw = Math.max(q.jaw || 0, open); q.lid = Math.min(q.lid === undefined ? 1 : q.lid, 1); q.smile = Math.min(q.smile || 0, -.10); } return q; }; }
  if (typeof HH !== 'undefined') HH.paleMade16 = api; if (typeof window !== 'undefined') window.PALEMADE16 = api; return api;
})();
