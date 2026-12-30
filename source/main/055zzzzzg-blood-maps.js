/* ===================== [BLOOD 16] BEGIN · owner claudeA · HH.blood16 =====================
   Jessie, 24 Dec 2026: "I want the blood to accurately stain everyone's clothing like blood would, using said physics, and gravity,
   depending on the wound is it spraying out, bleeding out slowly, etc".

   What this does. Everyone who bleeds, or is bled on, carries a map of the blood on them: their body and clothes unrolled into 65,536
   small squares of about 6 mm (trunk and skirt, head, each arm, each leg). Blood is put into the map by what really happened (055zzzzzh:
   a flow at the wound, drops that hit them, a hand that touched them), and then it moves by itself:
     runs      a film of blood on skin slides downhill, faster the thicker it is (speed = density x gravity x thickness squared / 3 x viscosity),
               it is held back while it is thin, and it prefers to follow blood that is already there, so it makes separate runs. "Downhill"
               is worked out for every bone, so the runs turn when the person bends, falls or lies down
     soaks     cloth drinks it until it is full, then passes it to the threads beside it, a little further down than up; hide takes little
     drips     where it reaches the finger tips, the hem or the underside, it hangs until a drop is heavy enough, then falls (055zzzzzh)
     dries     the wet film sets, the shine goes, and the red turns brown, quickly in the first hours and slowly over the days
   The map is drawn on the skin, the clothes cut in the game, the sewn clothes (055zzz7k, since 30 Dec 2026), the loose skirts and capes, and on the bodies of Álvaro, Mateo and Lisuna. It stays until it
   is washed off: a bath, the sea, a little by rain. It is in the save.

   Research and sources: docs/WOUNDS.md. [S] thin film flow; blood drying and browning; cloth drinks along its yarns and a plain weave spreads
   it furthest. [G] the numbers for hide, rush and hair, and how fast it all goes here.
   Frame rules: one texture a person, at most 14 kept (10 on a phone); the flow runs ten times a second and only over the squares that are wet;
   nothing is made per frame; nothing at all for people without blood on them. */
const BLOOD16 = { on: true, err: null, maps: 0, live: 0, cells: 0, ms: 0, uploads: 0, patched: [] };
/* ---------- the look: shared by every shader that draws a person ---------- */
const BM16_GL = `uniform sampler2D uBmT;uniform vec4 uBm;float bmWet=0.;
float bmh(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float bmn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(bmh(i),bmh(i+vec2(1.,0.)),f.x),mix(bmh(i+vec2(0.,1.)),bmh(i+vec2(1.,1.)),f.x),f.y);}
/* light goes through a film of blood twice: thin it stains, thick it is almost black; dry it is brown */
vec3 bmBl(vec3 c,float d,float a){return c*exp(-d*mix(vec3(1.06,3.25,3.55),vec3(1.15,2.35,3.0),a))+mix(vec3(.022,.0010,.0008),vec3(.015,.006,.004),a)*(1.-exp(-d*1.4));}
/* s: the place in the map, in squares; cl: 1 cloth, 0 skin; hr: hair */
vec3 bmLook(vec3 cc,vec2 s,float cl,float hr){
 vec2 fc=floor(s)+.5;vec4 k=texture2D(uBmT,fc/256.);vec2 j=vec2(bmn(s*1.1)-.5,bmn(s*1.1+37.)-.5)*1.3;
 float tw=bmn(s*vec2(7.,1.1)+3.)*.5+bmn(s*vec2(1.1,7.))*.5;if(cl>.5)j+=vec2(bmn(s*vec2(1.2,5.))-.5,bmn(s*vec2(5.,1.2)+5.)-.5)*.9;
 vec4 t=texture2D(uBmT,(s+j)/256.);if(t.r+t.g+k.b<.004)return cc;
 float n=bmn(s*2.6)*.6+bmn(s*7.1)*.4,dy=max((uBm.z-k.a*255.)/40.,0.),ag=.55*(1.-exp(-dy*9.))+.45*(1.-exp(-dy*.55));
 /* on skin a run has a clean edge; in cloth it fades out along the threads */
 /* a touch leaves a broken film: thick in the creases, thin on the high places, bare skin between. A run is whole */
 float q=t.r*mix(1.35,1.,cl)+t.g*1.5,fb=bmn(s*vec2(3.1,1.3)+11.)*.45+bmn(s*vec2(9.,3.7)+5.)*.35+bmn(s*19.)*.20;q*=mix(mix(.10+1.8*fb,1.,smoothstep(.45,1.1,q)),1.,cl);float e=mix(smoothstep(.05,.13,q+(n-.5)*.07),smoothstep(.015,.34,q*(.72+.56*tw)),cl),dri=(1.-smoothstep(.02,.25,t.g))*smoothstep(.002,.02,dy);
 ag=min(1.,ag+.16*dri);float den=e*(t.r*mix(2.6,4.4,cl)+t.g*4.6+.25)*mix(.30+1.6*fb,.80+.4*n,cl);
 den+=mix(.40,.55,cl)*e*(1.-smoothstep(mix(.10,.16,cl),mix(.24,.40,cl),q))*(.35+.65*dri);
 /* soaked cloth is dark red, not black: past a point more blood adds little */
 if(hr>.5)den*=1.25;float lm=mix(mix(2.7,2.15,cl),3.5,ag);den=lm*(1.-exp(-den/lm));cc=bmBl(cc,den,ag);bmWet=e*smoothstep(.04,.42,t.g)*(1.-ag*.9);
 /* drops that hit from the air: small, separate, a little longer the way they ran */
 if(k.b>.012){float r=.13+.40*k.b,rm=max(0.,.5-r);vec2 o=(vec2(bmh(fc),bmh(fc+9.3))-.5)*2.*rm,g=s-fc-o;g.y*=mix(.55,1.,bmh(fc+3.1));float w=1.-smoothstep(r*.72,r,length(g)+(n-.5)*.10);cc=bmBl(cc,w*(.75+1.9*k.b),ag);bmWet=max(bmWet,w*(1.-ag)*.7*step(dy,.03));}
 return cc;}
/* from a place on the body (x right, y up its part, z back; w = the part) to the map */
vec3 bmUV(vec4 q){float p=floor(q.w+.5);if(abs(q.w-p)>.04||p<-.5)return vec3(0.);float a=atan(q.x,-q.z)*.1591549+.5,y=q.y/uBm.y;
 if(p<.5)return vec3(clamp(a*128.,1.2,126.8),clamp((.66-y)/1.35*208.,1.2,206.8),1.);
 if(p<2.5)return vec3(clamp(a*128.,1.2,126.8),208.+clamp((.26-y)/.30*48.,1.2,46.8),1.);
 if(p<5.5)return vec3((p>4.?192.:128.)+clamp(a*64.,1.2,62.8),144.+clamp((.06-y)/.86*112.,1.2,110.8),1.);
 return vec3((p>8.?192.:128.)+clamp(a*64.,1.2,62.8),clamp((.06-y)/.98*144.,1.2,142.8),1.);}
vec3 bmBody(vec3 cc,vec4 q,float cl,float hr){vec3 g=bmUV(q);return g.z>.5?bmLook(cc,g.xy,cl,hr):cc;}
`;
BODYGL16.fHead += BM16_GL;
{ const call = `if(uBm.x>.5&&skin+cloth+leather+hair>.5)cc=bmBody(cc,vWq,max(cloth,leather*.6),hair);`, at = BODYGL16.fSkin.indexOf('if(uWn>.5||'); BODYGL16.fSkin = at < 0 ? BODYGL16.fSkin + call : BODYGL16.fSkin.slice(0, at) + call + BODYGL16.fSkin.slice(at); }
BODYGL16.fSpec += `if(bmWet>.001){spec=mix(spec,pow(sp,64.)*.75+pow(1.-max(dot(n,V),0.),4.)*.10,clamp(bmWet,0.,1.));}`;

HH.blood16 = (() => {
  const M = BLOOD16, W16 = HH.wounds16, N = 256, clamp = (v, a, b) => v < a ? a : v > b ? b : v, TAU = Math.PI * 2;
  /* the parts in the map: place, size, the height of the top edge and the height covered (for a person of 1.75 m) */
  const REG = [{ p: 0, x: 0, y: 0, w: 128, h: 208, t: .66, r: 1.35 }, { p: 2, x: 0, y: 208, w: 128, h: 48, t: .26, r: .30 }, { p: 3, x: 128, y: 144, w: 64, h: 112, t: .06, r: .86 }, { p: 5, x: 192, y: 144, w: 64, h: 112, t: .06, r: .86 }, { p: 7, x: 128, y: 0, w: 64, h: 144, t: .06, r: .98 }, { p: 9, x: 192, y: 0, w: 64, h: 144, t: .06, r: .98 }], RI = { 0: 0, 2: 1, 3: 2, 5: 3, 7: 4, 9: 5 };
  const rowOf = (R, y, K) => Math.round((R.t - y / K) / R.r * R.h - .5), yOf = (R, row, K) => (R.t - (row + .5) / R.h * R.r) * K, colOf = (R, th) => { let c = Math.floor((th / TAU + .5) * R.w); c %= R.w; return c < 0 ? c + R.w : c; }, thOf = (R, c) => ((c + .5) / R.w - .5) * TAU;
  /* w.th of a wound is counted from the back, the map from the front */
  const front = th => Math.atan2(Math.sin(th), -Math.cos(th));
  const TRIG = [128, 64].map(w => { const a = new Float32Array(w * 2); for (let i = 0; i < w; i++) { const t = ((i + .5) / w - .5) * TAU; a[i * 2] = Math.cos(t); a[i * 2 + 1] = Math.sin(t); } return a; });
  const NZ = new Float32Array(65536); { let s = 7; for (let i = 0; i < 65536; i++) { s = (s * 16807) % 2147483647; NZ[i] = s / 2147483647; } for (let k = 0; k < 2; k++) for (let i = 0; i < 65536; i++) NZ[i] = NZ[i] * .5 + (NZ[(i + 1) & 65535] + NZ[(i + 256) & 65535]) * .25; for (let i = 0; i < 65536; i++) NZ[i] = clamp((NZ[i] - .5) * 2.2 + .5, 0, 1); }

  /* ---------- where each bone sits along its part, by this person's own skeleton ---------- */
  const OFS = new Map();
  function ofs(D) { const key = D.H.toFixed(3) + (D.lisunaMesh ? 'L' : D.alvaroMesh ? 'A' : '') + D.torso.toFixed(3); let o = OFS.get(key); if (o) return o; const O = rig97Origins(D), d = (b, r) => O[b][1] - O[r][1]; o = { K: D.H / 1.75, c1: d(1, 0), s1: d(11, 0), s2: d(12, 0), n1: d(13, 0), n2: d(14, 0), h: d(2, 0), fa: d(4, 3), tw: d(18, 3), ha: d(19, 3), sh: d(8, 7), ft: d(22, 7), hip: d(7, 0), top: d(3, 0) }; if (OFS.size > 200) OFS.clear(); OFS.set(key, o); return o; }

  /* ---------- what covers each place: read from the person's own mesh when it is built ---------- */
  const MR = 40, MC = 24, MATS = new Map(), mrad = new Float32Array(6 * MR * MC), KINDM = mt => mt === 1 || mt === 15 ? 1 : mt === 3 ? 2 : mt === 2 || mt === 10 || mt === 14 ? 3 : 0; /* 0 skin 1 cloth 2 hide 3 hair 4 rush; 255 nothing there */
  function partOf(b, o) { if (b === 0) return [0, 0]; if (b === 1) return [0, o.c1]; if (b === 11) return [0, o.s1]; if (b === 12) return [0, o.s2]; if (b === 13) return [0, o.n1]; if (b === 14) return [0, o.n2]; if (b === 16 || b === 17) return [0, o.c1 + .2]; if (b === 2 || b === 15) return [1, 0]; if (b === 3) return [2, 0]; if (b === 4) return [2, o.fa]; if (b === 18) return [2, o.tw]; if (b === 19) return [2, o.ha]; if (b === 5) return [3, 0]; if (b === 6) return [3, o.fa]; if (b === 20) return [3, o.tw]; if (b === 21) return [3, o.ha]; if (b === 7) return [4, 0]; if (b === 8) return [4, o.sh]; if (b === 22 || b === 23) return [4, o.ft]; if (b === 9) return [5, 0]; if (b === 10) return [5, o.sh]; if (b === 24 || b === 25) return [5, o.ft]; if (b >= 26 && b <= 40) return [2, o.ha - .07]; if (b >= 41 && b <= 55) return [3, o.ha - .07]; return null; }
  const PO = new Array(56);
  HH.on('buildHuman:filter', function (r, dn) {
    try { if (!r || !r.v || r.stride !== 16 || !r.D || !dn || dn.uid == null) return r; const V = r.v, o = ofs(r.D), A = MATS.get(dn.uid) || new Uint8Array(6 * MR * MC); A.fill(255); mrad.fill(-1); for (let b = 0; b < 56; b++) PO[b] = partOf(b, o); const n = Math.min(r.n, V.length / 16 | 0);
      for (let i = 0; i < n; i++) { const q = i * 16, b = Math.floor(V[q + 9] + .02), po = PO[b]; if (!po) continue; const R = REG[po[0]], x = V[q], z = V[q + 2], y = (V[q + 1] + po[1]) / o.K, row = Math.floor((R.t - y) / R.r * MR); if (row < 0 || row >= MR) continue; const c = Math.min(MC - 1, Math.max(0, Math.floor((Math.atan2(x, -z) / TAU + .5) * MC))), j = (po[0] * MR + row) * MC + c, rad = x * x + z * z; if (rad > mrad[j]) { mrad[j] = rad; const mc = V[q + 12]; A[j] = KINDM(Math.round(mc - Math.floor((mc + .5) / 32) * 32)); } }
      MATS.set(dn.uid, A); if (MATS.size > 400) MATS.delete(MATS.keys().next().value); } catch (e) { M.err = 'mat ' + (e && e.message); } return r;
  }, { id: 'claudeA/blood16:cover', owner: 'claudeA', order: 910000 });
  /* the full-size cover map: the coarse one, holes closed, then the loose skirt and cape over it */
  /* which place of the coarse map each square reads (torn a little at the edges) is the same for everybody: worked out once. Until 28 Dec it was
     worked out again, holes and all, for each of the 65,536 squares at a person's first drop, and that picture took a tenth of a second */
  const CI = new Uint16Array(N * N), CL = new Uint8Array(6 * MR * MC);
  for (let ri = 0; ri < 6; ri++) { const R = REG[ri]; for (let r = 0; r < R.h; r++) for (let c = 0; c < R.w; c++) { const ji = ((r >> 1) * 337 + (c >> 1) * 13 + ri * 5000) & 65535, mr = clamp(Math.floor(r / R.h * MR + (NZ[ji] - .5) * 1.5), 0, MR - 1), mc = ((Math.floor(c / R.w * MC + (NZ[(ji + 9001) & 65535] - .5) * 1.5)) % MC + MC) % MC; CI[(R.y + r) * N + R.x + c] = (ri * MR + mr) * MC + mc; } }
  function cover(mf, u, dn, o) {
    const A = MATS.get(u);
    if (A) {
      for (let ri = 0, j = 0; ri < 6; ri++) for (let mr = 0; mr < MR; mr++) for (let mc = 0; mc < MC; mc++, j++) {
        const at = (ri * MR + mr) * MC; let m = A[j]; for (let k = 1; m === 255 && k < 6; k++) { m = A[at + (mc + k) % MC]; if (m === 255) m = A[at + (mc - k + MC) % MC]; if (m === 255 && k === 1) { if (mr > 0) m = A[at - MC + mc]; if (m === 255 && mr < MR - 1) m = A[at + MC + mc]; } }
        CL[j] = m === 255 && ri > 0 ? 0 : m; }
      for (let i = 0; i < 65536; i++) mf[i] = CL[CI[i]];
    } else for (let ri = 0; ri < 6; ri++) { const R = REG[ri]; for (let r = 0; r < R.h; r++) { const y = R.t - (r + .5) / R.h * R.r; for (let c = 0; c < R.w; c++) { let m = ri === 0 ? (y > .52 ? 0 : y > -.10 ? 1 : 255) : ri === 1 ? (c > 40 && c < 88 && r > 12 ? 0 : 3) : ri < 4 ? (y > -.24 ? 1 : 0) : y > -.80 ? 1 : 2; mf[(R.y + r) * N + R.x + c] = m; } } }
    try { const st = typeof ISW117 !== 'undefined' && ISW117.st.get(Number(u)); if (st) for (const pc of st.pieces) { const g = pieceOf(pc, o); if (!g) continue; pc.bm16 = 1; const code = pc.mat === 'hide' ? 2 : pc.mat === 'fur' ? 3 : pc.mat === 'rush' || pc.mat === 'palm' || pc.mat === 'plait' ? 4 : 1, R = REG[0], r0 = Math.max(0, Math.floor(g.top)), r1 = Math.min(R.h - 1, Math.floor(g.end)); for (let c = 0; c < R.w; c++) { const th = thOf(R, c), t2 = ((Math.PI - th - g.th0) % TAU + TAU) % TAU; if (g.span < TAU - .01 && t2 > g.span) continue; for (let r = r0; r <= r1; r++) mf[r * N + c] = code; } } } catch (e) { M.err = 'cover ' + (e && e.message); }
    if (HH.mark16) HH.mark16.mats(u, mf);   /* Lisuna's own tops and skirts (055zzzzzzi) */
  }

  /* ---------- loose cloth: which part of the map each piece shows ---------- */
  function pieceOf(pc, o) {
    if (pc.g16 !== undefined) return pc.g16; const sp = pc.spec || {}, k = pc.kind; let th0, span; if (k === 'skirt' || k === 'over') { const gap = sp.split ? .55 : 0; th0 = gap ? Math.PI + gap / 2 : 0; span = TAU - gap; } else if (k === 'cape') { const t0 = Math.PI - (sp.open ?? .8) / 2; th0 = -t0; span = 2 * t0; } else if (k === 'shawl') { th0 = Math.PI / 2 + .4; span = TAU - .8; } else return pc.g16 = null;
    const py = pc.restM[1] - pc.pinL[1] - (pc.pinB === 1 ? o.c1 : 0), R = REG[0], rows = pc.by16 = new Float32Array(pc.N); let lo = 1e9, hi = -1e9; for (let i = 0; i < pc.N; i++) { rows[i] = (R.t - (pc.restM[i * 3 + 1] - py) / o.K) / R.r * R.h; lo = Math.min(lo, rows[i]); hi = Math.max(hi, rows[i]); } return pc.g16 = { th0, span, top: lo, end: hi };
  }
  if (typeof isw117Fill === 'function') { const old = isw117Fill; isw117Fill = function (pc) { const r = old.apply(this, arguments); if (pc.bm16 && pc.by16) { const C = pc.C, Cv = pc.Cv, Rr = pc.R, out = pc.vd, b = pc.by16; for (let a = 0; a < Cv; a++) { const ar = pc.closed ? a % C : a; for (let k = 0; k < Rr; k++) out[(a * Rr + k) * 13 + 9] = b[ar * Rr + k]; } } return r; }; }
  if (typeof isw117Uniforms === 'function') { const old = isw117Uniforms; isw117Uniforms = function (pr, pc, look, dn) { const r = old.apply(this, arguments); try { if (pr.u.uBm) { const q = dn && BY.size ? BY.get(dn.uid) : null; if (q && q.tex) { const g = pieceOf(pc, q.o); pc.bm16 = 1; bind(pr, q); gl.uniform4f(pr.u.uBq, g ? g.th0 : 0, g ? g.span : 0, 0, 0); pr._bm = 1; } else if (pr._bm) { gl.uniform4f(pr.u.uBm, 0, 1, 0, 0); pr._bm = 0; } } } catch (e) { M.err = 'cloth ' + (e && e.message); } return r; }; }

  /* ---------- the shaders of other modules take the same map; added as they are compiled, so those files stay as they are ---------- */
  const EX = [], EXT_VS = lp => `{float bn=floor(aJ.x+.5);vec3 bl=${lp};float wr=-9.;float wy=0.;if(bn<.5)wr=0.;else if(bn<1.5){wr=0.;wy=uWo.x;}else if(bn<2.5)wr=2.;else if(bn<3.5)wr=3.;else if(bn<4.5){wr=3.;wy=uWp.y;}else if(bn<5.5)wr=5.;else if(bn<6.5){wr=5.;wy=uWp.y;}else if(bn<7.5)wr=7.;else if(bn<8.5){wr=7.;wy=uWq.x;}else if(bn<9.5)wr=9.;else if(bn<10.5){wr=9.;wy=uWq.x;}else if(bn<11.5){wr=0.;wy=uWo.y;}else if(bn<12.5){wr=0.;wy=uWo.z;}else if(bn<13.5){wr=0.;wy=uWo.w;}else if(bn<14.5){wr=0.;wy=uWp.x;}else if(bn<15.5)wr=2.;else if(bn<17.5){wr=0.;bl.x+=bn<16.5?-uWq.w:uWq.w;wy=uWq.z;}else if(bn<18.5){wr=3.;wy=uWp.z;}else if(bn<19.5){wr=3.;wy=uWp.w;}else if(bn<20.5){wr=5.;wy=uWp.z;}else if(bn<21.5){wr=5.;wy=uWp.w;}else if(bn<23.5){wr=7.;wy=uWq.y;}else if(bn<25.5){wr=9.;wy=uWq.y;}else if(bn<40.5){wr=3.;wy=uWp.w-.07;}else{wr=5.;wy=uWp.w-.07;}vWq=vec4(bl+vec3(0.,wy,0.),wr);}`;
  const VU = 'uniform vec4 uWo,uWp,uWq;varying vec4 vWq;';
  const LEADQ = `uniform vec3 uO[26];varying vec4 vRq;vec4 wQ;
void wqSet(){vec3 a,b;float w=0.;if(vRq.w>.5){if(vRq.x<0.){a=uO[3];b=uO[19];w=3.;}else{a=uO[5];b=uO[21];w=5.;}}else if(vRq.w<-.5){if(vRq.y>uO[13].y){a=b=uO[2];w=2.;}else if(vRq.x<0.){a=uO[7];b=uO[22];w=7.;}else{a=uO[9];b=uO[24];w=9.;}}else{a=uO[0];b=uO[14];}
 float d=a.y-b.y,t=abs(d)<.01?0.:clamp((a.y-vRq.y)/d,0.,1.);wQ=vec4(vRq.x-mix(a.x,b.x,t),vRq.y-a.y,vRq.z-mix(a.z,b.z,t),w);}`, SEWNQ = LEADQ.replace('uO[26]', 'uO[27]');
  function patch(vs, fs) {
    const one = (s, a, b, what) => { const n = s.split(a).length - 1; if (n !== 1) { M.patched.push('miss ' + what + ' x' + n); throw Error(what); } return s.replace(a, () => b); };
    if (/uBmT/.test(fs)) return null;
    const mesh = (vs2, fs2, lp, cl, name) => { vs2 = one(vs2, /void\s+main\s*\(\s*\)\s*\{/.exec(vs2)[0], VU + 'void main(){' + EXT_VS(lp), name + ' vs'); const m = /float stain=(?:clamp\()?uBlood\*[^;]*;c=mix\(c,[^;]*\);/.exec(fs2); if (!m) throw Error(name + ' stain'); fs2 = one(fs2, m[0], m[0] + `if(uBm.x>.5)c=bmBody(c,vWq,${cl},0.);`, name + ' fs'); fs2 = fs2.includes('uWet*.16') ? one(fs2, 'uWet*.16', 'max(uWet,bmWet*2.4)*.16', name + ' wet') : one(fs2, 'ro=mix(ro,.20,uWet*.85);', 'ro=mix(ro,.20,max(uWet*.85,bmWet*.92));', name + ' wet'); const at = fs2.search(/void\s+main\s*\(/); fs2 = fs2.slice(0, at) + 'varying vec4 vWq;' + BM16_GL + fs2.slice(at); M.patched.push(name); return [vs2, fs2, name]; };
    if (vs.includes('attribute vec3 aP0,aP1,aP2,aP3,aNor,aBody')) return mesh(vs, fs, 'aP0', 'step(.5,uHair)*step(uHair,1.5)', 'alvaro');
    if (vs.includes('uO[26]') && vs.includes('attribute vec4 aJ,aW,aM')) return mesh(vs, fs, 'aP-uO[int(aJ.x+.5)]', 'step(vWq.w,.5)', 'lisuna');
    /* the skins of the leads and of everyone with a model of their own (055zzz7a). The place on the body is worked out for each dot on the screen from the point's place in
       the model at rest (arms straight down), not bone by bone at the corners: that broke the marks into a zigzag at the elbow and drew thin lines of the head's blood across
       the shoulder. vRq.w: 0 the trunk, 1 an arm, -1 a leg or the head, so nothing between two of them is ever a third */
    if (vs.includes('uO[26]') && vs.includes('attribute vec4 aJ,aW,aK,aS')) {
      const v = one(vs, /void\s+main\s*\(\s*\)\s*\{/.exec(vs)[0], 'varying vec4 vRq;void main(){{float b=floor(aJ.x+.5);vRq=vec4(aP,b<1.5?0.:b<2.5?-1.:b<6.5?1.:b<10.5?-1.:b<14.5?0.:b<15.5?-1.:b<17.5?0.:b<21.5?1.:b<25.5?-1.:1.);}', 'lead vs');
      let f = one(fs, 'ro=mix(mix(ro,.75,dirt),.3,stain);', 'ro=mix(mix(ro,.75,dirt),.3,stain);if(uBm.x>.5||uWn>.5||uWd.x>0.||uWd.z>0.){wqSet();if(uBm.x>.5)c=bmBody(c,wQ,cl*.48,0.);wounds(c,1.-cl,cl,0.,0.,n);bmWet=max(bmWet,wWet);n=normalize(mix(n,ng,bmWet*.6));}', 'lead fs');
      f = one(f, 'uWet*.85);lsLight(', 'uWet*.85);ro=mix(ro,.17,bmWet*.9);lsLight(', 'lead wet'); const at = f.search(/void\s+main\s*\(/);
      f = f.slice(0, at) + LEADQ +
        /* this skin is lit in real light, where the old body's near-black flesh went quite black: the inside of a cut stays wet and red */
        WOUND16_GL.replace('varying vec4 vWq;', '').split('vWq').join('wQ').replace('vec3(.43,.062,.045),vec3(.055,.006,.006)', 'vec3(.52,.095,.07),vec3(.20,.024,.022)') + BM16_GL + f.slice(at); M.patched.push('lead'); return [v, f, 'lead']; }
    /* the sewn clothes (055zzz7k): doublets, shirts, coats, hose. Until 30 Dec 2026 a wound under them left them clean. The same sum from the point's place at rest as for the skins above, and the same map, so what a man bleeds soaks
       through every layer at the same place, and a blade leaves its slit in them */
    if (vs.includes('attribute vec3 aP;attribute vec4 aN,aU,aJ2,aW2;') && fs.includes('uniform sampler2D uFold,uF0')) {
      const v = one(vs, /void\s+main\s*\(\s*\)\s*\{/.exec(vs)[0], 'varying vec4 vRq;void main(){{float b=floor(aJ.x+.5);vRq=vec4(aP,b<1.5?0.:b<2.5?-1.:b<6.5?1.:b<10.5?-1.:b<14.5?0.:b<15.5?-1.:b<17.5?0.:b<21.5?1.:b<25.5?-1.:b<27.5?1.:b<31.5?-1.:1.);}', 'sewn vs');
      let f = one(fs, '#undef step\n', '#undef step\nif(uBm.x>.5||uWn>.5||uWd.x>0.||uWd.z>0.){float cw=fl>6.5?.55:fl>3.5?.45:1.;wqSet();if(uBm.x>.5){vec3 c0=c;c=bmBody(c,wQ,cw,0.);/* wool full of blood is dark red while it is wet and brown when it has dried, never black (Jessie, 24 Dec) */float q=clamp(1.-dot(c,vec3(1.))/max(dot(c0,vec3(1.)),.01),0.,1.);c=mix(c,mix(vec3(.23,.095,.06),vec3(.36,.035,.03),clamp(bmWet*2.5,0.,1.))*(.75+.45*n1),q*.72);}wounds(c,0.,1.,0.,0.,n);bmWet=max(bmWet,wWet);ro=mix(ro,.30,bmWet*.85);sh*=1.-bmWet;}', 'sewn fs');
      const at = f.search(/void\s+main\s*\(/); f = f.slice(0, at) + SEWNQ + WOUND16_GL.replace('varying vec4 vWq;', '').split('vWq').join('wQ') + BM16_GL + f.slice(at); M.patched.push('sewn'); return [v, f, 'sewn']; }
    if (vs.includes('attribute vec3 aP,aN,aO;') && fs.includes('uSkin')) return mesh(vs, fs, 'aP', '0.', 'hands');
    if (fs.includes('uniform vec4 uPat,uMat,uHem,uX') && fs.includes('/* ---- light ---- */')) { let f = one(fs, '/* ---- light ---- */', 'if(uBm.x>.5&&uBq.y>.01&&isHair<.5){float bA=fract(1.-(uBq.x+vUV.x*uBq.y)*.1591549);c=bmLook(c,vec2(clamp(bA*128.,1.2,126.8),clamp(vK,1.2,206.)),mix(1.,.6,isHide),0.);}', 'cloth c'); f = one(f, 'vec3 col=c*lit*s*hemi*ao*warm', 'spec+=bmWet*(uSunC*pow(max(dot(n,normalize(Ld+V)),0.),56.)*.55*key+lit*.05*fz);vec3 col=c*lit*s*hemi*ao*warm', 'cloth wet'); const at = f.search(/void\s+main\s*\(/); f = f.slice(0, at) + 'uniform vec4 uBq;' + BM16_GL + f.slice(at); M.patched.push('cloth'); return [vs, f, 'cloth']; }
    return null;
  }
  if (typeof L116 !== 'undefined' && L116.mk0) { const old = L116.mk0; L116.mk0 = function (vs, fs) { let p = null; try { p = typeof fs === 'string' && patch(vs, fs); } catch (e) { M.err = 'patch ' + (e && e.message); } if (!p) return old.apply(this, arguments); try { const pr = old.call(this, p[0], p[1]); if (p[2] !== 'cloth') EX.push(pr); pr._bmName = p[2]; return pr; } catch (e) { M.err = 'compile ' + p[2] + ' ' + String(e && e.message || e).slice(0, 300); return old.apply(this, arguments); } }; }

  /* ---------- one map a person ---------- */
  const BY = new Map(), phone = () => (S.quality ?? 1) === 0, POOL = [], MAXB = 6; let used = 0;
  const now16 = () => W16.now(), stampOf = r => clamp(Math.round((now16() - r.base) * 40), 0, 255);
  function rec(u, D, make) {
    let r = BY.get(u); if (r || !make || u == null) return r || null; if (!D) return null;
    const cap = phone() ? 10 : 14; if (BY.size >= cap) { let k = null, a = 1e18; for (const [v, q] of BY) { if (v === me() || q.q) continue; if (q.seen < a) { a = q.seen; k = v; } } if (k == null) return null; drop(k); }
    r = { u, o: ofs(D), K: D.H / 1.75, D, px: new Uint8Array(N * N * 4), tex: null, q: null, base: now16(), seen: performance.now(), d0: 0, d1: N - 1, fresh: 0, acc: new Float32Array(6), at: new Int32Array(6), G: new Float32Array(33), B: null, tot: 0 }; BY.set(u, r); return r;
  }
  const me = () => { try { return playerDNA().uid; } catch (_) { return -1; } };
  function drop(u) { const r = BY.get(u); if (!r) return; settle(r); if (r.tex) gl.deleteTexture(r.tex); BY.delete(u); }
  function tex(r) { if (r.tex) return; r.tex = gl.createTexture(); const act = gl.getParameter(gl.ACTIVE_TEXTURE); gl.activeTexture(gl.TEXTURE0 + unit()); gl.bindTexture(gl.TEXTURE_2D, r.tex); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, N, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, r.px); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.activeTexture(act); r.d0 = N; r.d1 = -1; }
  /* a slot of its own where the graphics card has more than 16; on a phone it borrows the worn paths' slot while a person is drawn and gives it back */
  let uN = -1; const unit = () => uN < 0 ? (uN = (gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS) || 16) > 16 ? 16 : 9) : uN;
  function push(r) { const keep = unit() < 16; if (keep) slot(r.tex); push2(r); if (keep && prev !== undefined) back(); }
  function push2(r) { if (!r.tex) { tex(r); return; } if (r.d1 < r.d0) return; const act = gl.getParameter(gl.ACTIVE_TEXTURE); gl.activeTexture(gl.TEXTURE0 + unit()); gl.bindTexture(gl.TEXTURE_2D, r.tex); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, r.d0, N, r.d1 - r.d0 + 1, gl.RGBA, gl.UNSIGNED_BYTE, r.px.subarray(r.d0 * N * 4, (r.d1 + 1) * N * 4)); gl.activeTexture(act); r.d0 = N; r.d1 = -1; M.uploads++; }

  /* ---------- blood in the map, while it is wet: thickness of the film and what has soaked in, in millimetres ---------- */
  const CAP = [.075, .34, .12, .30, .17], RATE = [2.2, 3.2, .5, 2.2, 1.1], PIN = [.15, .26, .19, .34, .22], DR = .6, WR = 1.0, CELL = 42; /* a square is about 42 mm2, so 42 mm3 make 1 mm */
  function awake(r) {
    if (r.q) return r.q; let q = POOL.pop(); if (!q) { if (used >= MAXB) { let o = null; for (const v of BY.values()) if (v.q && v !== r && (!o || v.fresh < o.fresh)) o = v; if (!o) return null; settle(o); q = POOL.pop(); } else { used++; q = { wet: new Float32Array(N * N), dry: new Float32Array(N * N), mf: new Uint8Array(N * N), box: new Int32Array(24), nb: new Int32Array(24), live: 0 }; } }
    if (!q) return null; const px = r.px; for (let i = 0; i < N * N; i++) { q.dry[i] = px[i * 4] / 255 * DR; q.wet[i] = px[i * 4 + 1] / 255 * WR; } for (let k = 0; k < 6; k++) { q.box[k * 4] = 999; q.box[k * 4 + 1] = -1; q.box[k * 4 + 2] = 999; q.box[k * 4 + 3] = -1; } cover(q.mf, r.u, null, r.o); r.q = q; r.t = 0; M.live++; return q;
  }
  function settle(r) { const q = r.q; if (!q) return; for (let i = 0; i < N * N; i++) { const h = q.wet[i]; if (h > 0) { const c = CAP[q.mf[i] > 4 ? 0 : q.mf[i]]; q.dry[i] = Math.min(DR, q.dry[i] + h * (c > .1 ? 1 : .8)); q.wet[i] = 0; } } for (let ri = 0; ri < 6; ri++) write(r, ri, 0, REG[ri].h - 1, 0, REG[ri].w - 1); r.q = null; POOL.push(q); M.live--; }
  function write(r, ri, r0, r1, c0, c1) { const R = REG[ri], q = r.q, px = r.px, st = stampOf(r); r0 = Math.max(0, r0); r1 = Math.min(R.h - 1, r1); c0 = Math.max(0, c0); c1 = Math.min(R.w - 1, c1); if (r1 < r0 || c1 < c0) return; for (let y = r0; y <= r1; y++) { let i = (R.y + y) * N + R.x + c0; for (let c = c0; c <= c1; c++, i++) { const d = Math.min(255, q.dry[i] / DR * 255 + .5) | 0, w = Math.min(255, q.wet[i] / WR * 255 + .5) | 0, j = i * 4; if (w > 2 || d > px[j] + 2 || px[j] + px[j + 1] + px[j + 2] === 0) px[j + 3] = st; px[j] = d; px[j + 1] = w; } } r.d0 = Math.min(r.d0, R.y + r0); r.d1 = Math.max(r.d1, R.y + r1); }
  const grow = (b, ri, row, col) => { const o = ri * 4; if (row < b[o]) b[o] = row; if (row > b[o + 1]) b[o + 1] = row; if (col < b[o + 2]) b[o + 2] = col; if (col > b[o + 3]) b[o + 3] = col; };
  const RB = [0, 2, 4, 6, 8, 10], rnd = Math.random;
  /* put blood in: at a height and side of a part. rad in squares */
  function pour(r, p, y, th, mm3, rad) { const q = awake(r); if (!q) return false; const ri = RI[p], R = REG[ri], row = rowOf(R, y, r.K), col = colOf(R, th), n = Math.max(1, Math.round((rad || 1) * (rad || 1) * 2)); if (row < 0 || row >= R.h) return false; const mm = mm3 / CELL / n; let left = 0; for (let k = 0; k < n; k++) { const a = NZ[(k * 977 + r.t * 131) & 65535] * TAU * 3, d = (rad || 1) * Math.sqrt((k + .3) / n), rr = clamp(Math.round(row + Math.sin(a) * d), 0, R.h - 1), cc = ((Math.round(col + Math.cos(a) * d)) % R.w + R.w) % R.w, i = (R.y + rr) * N + R.x + cc; const put = Math.min(mm, Math.max(0, 1.5 - q.wet[i])); q.wet[i] += put; left += mm - put; grow(q.box, ri, rr, cc); }
    /* more than the place can hold: a sheet, wider and further down the more there is */
    if (left > .01) { const dn = -r.G[RB[ri] * 3 + 1] >= 0 ? 1 : -1; for (let t = 0; t < 90 && left > .01; t++) { const rr = clamp(row + dn * Math.round(rnd() * t * .16) + Math.round((rnd() - .5) * 2), 0, R.h - 1), cc = ((col + Math.round((rnd() + rnd() - 1) * (2.5 + t * .09))) % R.w + R.w) % R.w, i = (R.y + rr) * N + R.x + cc; if (q.mf[i] === 255) continue; const put = Math.min(left, Math.max(0, .85 - q.wet[i])); if (put > 0) { q.wet[i] += put; left -= put; grow(q.box, ri, rr, cc); } } if (left > .01) { r.acc[ri] += left * CELL * .5; r.at[ri] = clamp(row + 6 * dn, 0, R.h - 1) * 256 + col; } }
    r.fresh = Math.max(r.fresh, 14); r.tot += mm3; return true; }
  /* a drop from the air: big ones run, small ones stay as a spot */
  function speck(r, p, y, th, mm3) { const ri = RI[p], R = REG[ri], row = rowOf(R, y, r.K), col = colOf(R, th); if (row < 0 || row >= R.h) return false; if (mm3 > 9) return pour(r, p, y, th, mm3, mm3 > 30 ? 1.3 : .8); const i = (R.y + row) * N + R.x + col, j = i * 4, d = Math.cbrt(mm3 * 1.91) * 2.3 / 6.5 / 2, v = clamp((d - .13) / .40, .06, 1) * 255; r.px[j + 2] = Math.min(255, Math.max(r.px[j + 2], v) + r.px[j + 2] * .25) | 0; r.px[j + 3] = stampOf(r); r.d0 = Math.min(r.d0, R.y + row); r.d1 = Math.max(r.d1, R.y + row); r.tot += mm3; return true; }
  /* touched by something bloody: thin, streaked the way it moved */
  function smear(r, p, y, th, hy, hth, amt, drag) { const q = awake(r); if (!q) return false; const ri = RI[p], R = REG[ri], r0 = rowOf(R, y + hy, r.K), r1 = rowOf(R, y - hy, r.K), c0 = Math.round((th - hth) / TAU * R.w + R.w / 2), c1 = Math.round((th + hth) / TAU * R.w + R.w / 2), mr = (r0 + r1) / 2, mc = (c0 + c1) / 2, sr = Math.max(1, (r1 - r0) / 2), sc = Math.max(1, (c1 - c0) / 2), sd = (Math.random() * 65535) | 0; for (let y0 = Math.max(0, r0); y0 <= Math.min(R.h - 1, r1); y0++) for (let c = c0; c <= c1; c++) { const e = ((y0 - mr) / sr) ** 2 + ((c - mc) / sc) ** 2; if (e > 1) continue; const cc = (c % R.w + R.w) % R.w, i = (R.y + y0) * N + R.x + cc, s = drag ? NZ[(cc * 257 + (y0 >> 3) * 11 + sd) & 65535] * .7 + NZ[((cc >> 1) * 91 + (y0 >> 2) * 37 + sd) & 65535] * .3 : (NZ[((cc >> 1) * 57 + (y0 >> 1) * 311 + sd) & 65535] + NZ[((cc + 1 >> 1) * 57 + (y0 + 1 >> 1) * 311 + sd) & 65535]) * .5, v = amt * Math.min(1, (1 - e) * 2.2) * clamp((s - .42 + amt * .28) * 3, 0, 1); if (v < .01) continue; const m = q.mf[i] > 4 ? 0 : q.mf[i]; q.dry[i] = Math.min(CAP[m] * 1.2, q.dry[i] + v * CAP[m]); grow(q.box, ri, y0, cc); } write(r, ri, r0, r1, 0, R.w - 1); r.fresh = Math.max(r.fresh, 2); return true; }

  /* ---------- one step of the flow. g: gravity along each bone, from the last time the body was drawn ---------- */
  const DU = [1, 1, 0, -1, -1, -1, 0, 1], DV = [0, 1, 1, 1, 0, -1, -1, -1], DL = [1, .7071, 1, .7071, 1, .7071, 1, .7071];
  function step(r, dt) {
    const q = r.q; if (!q) return; const t0 = performance.now(), wet = q.wet, dry = q.dry, mf = q.mf, box = q.box, nb = q.nb; r.t++; r.fresh = Math.max(0, r.fresh - dt); let live = 0;
    for (let k = 0; k < 6; k++) { nb[k * 4] = 999; nb[k * 4 + 1] = -1; nb[k * 4 + 2] = 999; nb[k * 4 + 3] = -1; }
    for (let ri = 0; ri < 6; ri++) { const o4 = ri * 4, r0 = box[o4], r1 = box[o4 + 1], c0 = box[o4 + 2], c1 = box[o4 + 3]; if (r1 < r0) continue;
      const R = REG[ri], tr = TRIG[R.w === 128 ? 0 : 1], bU = [1, 2, 3, 5, 7, 9][ri], bL = [0, 2, 4, 6, 8, 10][ri], split = ri === 1 ? 999 : rowOf(R, ri === 0 ? r.o.c1 * .5 : ri < 4 ? r.o.fa : r.o.sh, r.K), G = r.G, down = -G[bU * 3 + 1] >= 0, w = R.w;
      for (let a = 0, na = r1 - r0 + 1; a < na; a++) { const row = down ? r1 - a : r0 + a, b3 = (row < split ? bU : bL) * 3, gx = G[b3], gy = G[b3 + 1], gz = G[b3 + 2], gv = -gy, base = (R.y + row) * N + R.x;
        for (let k = 0, nc = c1 - c0 + 1; k < nc; k++) { const col = r.t & 1 ? c0 + k : c1 - k, i = base + col; let h = wet[i]; const mm = mf[i]; if (h < .004) { if (h > 0) { dry[i] += h; wet[i] = 0; } if (r.fresh <= 0 || dry[i] < .10 || mm === 0 || mm > 4) continue; }
          live++; const m = mm > 4 ? 0 : mm, cap = CAP[m]; const ct = tr[col * 2], st = tr[col * 2 + 1], gu = gx * ct + gz * st, gn = gx * st - gz * ct;
          if (h > 0) { /* soaks in, and leaves a film where it passes */ const s = Math.min(h, Math.max(0, cap - dry[i]) * Math.min(1, RATE[m] * dt)); dry[i] += s; h -= s; const set = Math.min(h, dt * (r.fresh > 0 ? .0015 : .012)); h -= set; dry[i] = Math.min(DR, dry[i] + set); }
          /* cloth passes it along the threads */
          if (m && dry[i] > .10 && r.fresh > 0) { const full = dry[i] / cap; for (let e = 0; e < 8; e += 2) { const r2 = row + DV[e]; if (r2 < 0 || r2 >= R.h) continue; const c2 = (col + DU[e] + w) % w, j = (R.y + r2) * N + R.x + c2; if (mf[j] === 0 || mf[j] > 4) continue; const df = dry[i] - dry[j]; if (df < .02) continue; const s = df * .16 * full * (.25 + 1.4 * NZ[j]) * (1 + .75 * (DU[e] * gu + DV[e] * gv)) * (m === 2 ? .35 : 1) * Math.min(1, dt * 12); dry[i] -= s; dry[j] += s; grow(nb, ri, r2, c2); } }
          if (h > .0001) { const pin = PIN[m] * (.5 + NZ[i]) * (dry[i] > cap * .6 ? .62 : 1), e0 = h - pin * .55;
            if (gn > .5 && h > .42) { /* hangs from the underside until it is a drop */ const s = (h - .30) * .5; h -= s; r.acc[ri] += s * CELL; r.at[ri] = row * 256 + col; }
            if (h > pin && e0 > 0) { const gt = Math.hypot(gu, gv); if (gt > .06) { /* thin film flow: metres a second, then squares a step */ const v = 1060 * 9.81 * gt * h * h * 1e-6 / (3 * .0045), f = 1 - Math.exp(-v * dt / .0065); if (f > .01) { let an = Math.round(Math.atan2(gv, gu) / .785398) & 7, bj = -1, bs = -9, br = 0, bc = 0; for (let d = -1; d < 2; d++) { const e = (an + d) & 7, r2 = row + DV[e]; const c2 = (col + DU[e] + w) % w; if (r2 < 0) continue; const j = r2 >= R.h ? -2 : (R.y + r2) * N + R.x + c2, al = (DU[e] * gu + DV[e] * gv) * DL[e] / gt, s = al * 1.15 + (j >= 0 ? (wet[j] > .03 ? .34 : dry[j] > .02 ? .16 : 0) + .5 * NZ[(j * 5 + 77) & 65535] : 0); if (s > bs) { bs = s; bj = j; br = r2; bc = c2; } }
                  if (bj !== -1) { const s = Math.min(e0, h) * f; h -= s; if (bj === -2 || mf[bj] === 255) over(r, ri, row, col, s, nb); else { wet[bj] = Math.min(2.5, wet[bj] + s); grow(nb, ri, br, bc); } } } } } }
          wet[i] = h; if (h >= .004 || dry[i] > .10 && r.fresh > 0) grow(nb, ri, row, col); } }
      write(r, ri, Math.min(r0, nb[o4]) - 1, Math.max(r1, nb[o4 + 1]) + 1, Math.min(c0, nb[o4 + 2]) - 1, Math.max(c1, nb[o4 + 3]) + 1); }
    q.box = nb; q.nb = box; q.live = live; M.cells = live;
    /* a drop of about 45 mm3 lets go */
    for (let ri = 0; ri < 6; ri++) if (r.acc[ri] > 45) { const n = r.acc[ri] > 400 ? 2 : 1, v = Math.min(60, r.acc[ri] / n); r.acc[ri] = r.acc[ri] > 400 ? r.acc[ri] * .4 : r.acc[ri] - v * n; if (api.onDrip && r.B) { const R = REG[ri], row = r.at[ri] >> 8, col = r.at[ri] & 255; if (where(r, R.p, yOf(R, row, r.K), thOf(R, col), DP)) for (let k = 0; k < n; k++) api.onDrip(r, DP, v); } }
    if (!live && r.fresh <= 0) settle(r); M.ms = M.ms * .9 + (performance.now() - t0) * .1;
  }
  const DP = new Float32Array(6);
  /* past the edge of a part: from the hips to a leg, from the chin to the neck, off the hem or the fingers */
  function over(r, ri, row, col, mm, nb) { const q = r.q; if (ri === 0) { const y = yOf(REG[0], row, r.K); if (y < .02 && y > -.2 * r.K && !r.skirt) { const l = col > 64 ? 5 : 4, R = REG[l], r2 = clamp(rowOf(R, y - r.o.hip, r.K) + 1, 0, R.h - 1), c2 = col >> 1, j = (R.y + r2) * N + R.x + c2; q.wet[j] += mm; grow(nb, l, r2, c2); return; } } else if (ri === 1) { const R = REG[0], r2 = clamp(rowOf(R, r.o.h - .035 * r.K, r.K), 0, R.h - 1), j = r2 * N + col; q.wet[j] += mm; grow(nb, 0, r2, col); return; } r.acc[ri] += mm * CELL; r.at[ri] = row * 256 + col; }

  /* ---------- where a place in the map is in the world: o[0..2], and which way it faces o[3..5] ---------- */
  const RADS = { 0: [.135, .098], 2: [.077, .095], 3: [.040, .040], 5: [.040, .040], 7: [.066, .070], 9: [.066, .070] };
  function where(r, p, y, th, o) { const B = r.B, f = r.o; if (!B) return false; let b = p, k = 1; if (p === 0) { if (y > f.c1 * .5) { b = 1; y -= f.c1; } } else if (p === 2) b = 2; else if (p < 6) { if (y < f.fa) { b = p + 1; y -= f.fa; k = .8; } } else if (y < f.sh) { b = p + 1; y -= f.sh; k = .74; } const s = Math.sin(th), c = -Math.cos(th), R = RADS[p], q = k * r.K / Math.sqrt((s / R[0]) ** 2 + (c / R[1]) ** 2), i = b * 16, x = s * q, z = c * q; o[0] = B[i] * x + B[i + 4] * y + B[i + 8] * z + B[i + 12]; o[1] = B[i + 1] * x + B[i + 5] * y + B[i + 9] * z + B[i + 13]; o[2] = B[i + 2] * x + B[i + 6] * y + B[i + 10] * z + B[i + 14]; const nx = B[i] * s + B[i + 8] * c, ny = B[i + 1] * s + B[i + 9] * c, nz = B[i + 2] * s + B[i + 10] * c, l = Math.hypot(nx, ny, nz) || 1; o[3] = nx / l; o[4] = ny / l; o[5] = nz / l; return true; }
  /* the other way: a point in the world against a body's bones. Fills H and says whether it is inside */
  const H = { p: 0, y: 0, th: 0 }, HB = [[2, 2, 0, -.03, .24], [1, 0, 1, -.16, .46], [0, 0, 0, -.62, .10], [4, 3, 2, -.44, .02], [6, 5, 2, -.44, .02], [3, 3, 0, -.26, .04], [5, 5, 0, -.26, .04], [8, 7, 3, -.44, .02], [10, 9, 3, -.44, .02], [7, 7, 0, -.46, .02], [9, 9, 0, -.46, .02]];
  function hit(B, o, x, y, z, skirt) { for (let k = 0; k < 11; k++) { const h = HB[k], i = h[0] * 16, dx = x - B[i + 12], dy = y - B[i + 13], dz = z - B[i + 14], s2 = B[i] * B[i] + B[i + 1] * B[i + 1] + B[i + 2] * B[i + 2] || 1, ly = (dx * B[i + 4] + dy * B[i + 5] + dz * B[i + 6]) / s2; if (ly < (h[0] === 0 && !skirt ? -.08 : h[3]) * o.K || ly > h[4] * o.K) continue; const lx = (dx * B[i] + dy * B[i + 1] + dz * B[i + 2]) / s2, lz = (dx * B[i + 8] + dy * B[i + 9] + dz * B[i + 10]) / s2, R = RADS[h[1]], fl = h[0] === 0 && ly < 0 ? 1 - ly * .9 : h[2] > 1 ? .85 : 1, a = R[0] * o.K * fl + .012, b = R[1] * o.K * fl + .012; if ((lx / a) ** 2 + (lz / b) ** 2 > 1) continue; H.p = h[1]; H.y = ly + (h[2] === 1 ? o.c1 : h[2] === 2 ? o.fa : h[2] === 3 ? o.sh : 0); H.th = Math.atan2(lx, -lz); return true; } return false; }

  /* ---------- drawing ---------- */
  function uni(pr, r) { const o = r.o; if (pr.u.uWo) gl.uniform4f(pr.u.uWo, o.c1, o.s1, o.s2, o.n1); if (pr.u.uWp) gl.uniform4f(pr.u.uWp, o.n2, o.fa, o.tw, o.ha); if (pr.u.uWq) gl.uniform4f(pr.u.uWq, o.sh, o.ft, o.top, r.D.shX * .28); }
  function bind(pr, r) { gl.uniform4f(pr.u.uBm, 1, r.K, (now16() - r.base) * 40, 0); gl.uniform1i(pr.u.uBmT, unit()); }
  let bound = null, prev;
  function slot(t) { const un = unit(), act = gl.getParameter(gl.ACTIVE_TEXTURE); gl.activeTexture(gl.TEXTURE0 + un); if (un < 16 && prev === undefined) prev = gl.getParameter(gl.TEXTURE_BINDING_2D); gl.bindTexture(gl.TEXTURE_2D, t); gl.activeTexture(act); }
  function back() { const act = gl.getParameter(gl.ACTIVE_TEXTURE); gl.activeTexture(gl.TEXTURE0 + unit()); gl.bindTexture(gl.TEXTURE_2D, prev); gl.activeTexture(act); prev = undefined; }
  /* outermost: the supplied bodies draw after the shared hooks */
  { const old = drawHumanMesh; drawHumanMesh = function () { try { return old.apply(this, arguments); } finally { if (prev !== undefined) back(); } }; }
  /* the bones of everyone near, kept while there is blood in the air */
  const BN = new Map(); let need = 0;
  HH.on('drawHumanMesh:before', function (dn, age, ok, eff, x, y, z, yaw, anim, mvf, t, o, L) {
    try {
      if (L && L.vp === mCAS) return; const pr = huProg(), r = M.on && dn && BY.size ? BY.get(dn.uid) : null; if (!pr.u.uBm) return;
      if (!r || !r.tex) { if (bound) { gl.useProgram(pr.p); gl.uniform4f(pr.u.uBm, 0, 1, 0, 0); for (const e of EX) { gl.useProgram(e.p); gl.uniform4f(e.u.uBm, 0, 1, 0, 0); } gl.useProgram(pr.p); bound = null; } return; }
      slot(r.tex); for (const e of EX) { gl.useProgram(e.p); bind(e, r); uni(e, r); } gl.useProgram(pr.p); bind(pr, r); uni(pr, r); if (pr.u.uBlood) gl.uniform1f(pr.u.uBlood, 0); bound = r; r.seen = performance.now();
    } catch (e) { M.err = 'draw ' + (e && e.message); }
  }, { id: 'claudeA/blood16:look', owner: 'claudeA', order: 230001 });
  HH.on('drawHumanMesh:after', function (dn, age, ok, eff, x, y, z, yaw, anim, mvf, t, o, L) {
    if (!dn || L && L.vp === mCAS || o && (o.viewmodel63 || o.armsOnly63)) return; const r = BY.size ? BY.get(dn.uid) : null; if (!r && !need) return; try {
      let b = BN.get(dn.uid); if (!b) { if (!r && !W16.mem.has(dn.uid) && (x - P.x) ** 2 + (z - P.z) ** 2 > 300) return; b = { B: new Float32Array(208), o: null, D: null, t: 0, x: 0, y: 0, z: 0, lie: false, dn, age, sk: 0 }; BN.set(dn.uid, b); if (BN.size > 60) for (const [k, v] of BN) if (performance.now() - v.t > 5000) BN.delete(k); }
      for (let i = 0; i < 11; i++) b.B.set(HM.w[i], i * 16); b.B.set(HM.w[19], 176); b.B.set(HM.w[21], 192); /* the hands too: left, right */ b.t = performance.now(); b.x = x; b.y = y; b.z = z; b.dn = dn; b.age = age; b.lie = !!(o && o.corpse63); if (!b.D || b.D.H !== b.h0) { b.D = bodyDims(dn, age); b.h0 = b.D.H; b.o = ofs(b.D); } if (typeof ISW117 !== 'undefined') { const st = ISW117.st.get(Number(dn.uid)); b.sk = st && st.pieces.some(isSkirt) ? 1 : 0; }
      if (r) { r.B = b.B; r.skirt = b.sk; const B = b.B, G = r.G; for (let i = 0; i < 11; i++) { const j = i * 16, s = Math.hypot(B[j], B[j + 1], B[j + 2]) || 1; G[i * 3] = -B[j + 1] / s; G[i * 3 + 1] = -B[j + 5] / s; G[i * 3 + 2] = -B[j + 9] / s; } r.g = 1; }
    } catch (e) { M.err = 'bones ' + (e && e.message); }
  }, { id: 'claudeA/blood16:bones', owner: 'claudeA', order: 230001 });
  const isSkirt = pc => pc.kind === 'skirt' || pc.kind === 'over' || pc.kind === 'cape';
  /* between frames: the flow, then the changed rows to the graphics card, two people a frame */
  let turn = 0;
  /* a stained thing that hangs on its peg (055zzzzzzi): a map of its own, shown on whatever is drawn next with the skin's shader */
  function fill(t, px) { const act = gl.getParameter(gl.ACTIVE_TEXTURE); gl.activeTexture(gl.TEXTURE0 + unit()); const was = gl.getParameter(gl.TEXTURE_BINDING_2D); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, N, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, px); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.bindTexture(gl.TEXTURE_2D, was); gl.activeTexture(act); }
  function hang(pr, t, D, age) { if (!pr.u.uBm) return; slot(t); gl.uniform4f(pr.u.uBm, 1, D.H / 1.75, age, 0); gl.uniform1i(pr.u.uBmT, unit()); uni(pr, { o: ofs(D), D }); }
  function unhang(pr) { if (pr.u.uBm) gl.uniform4f(pr.u.uBm, 0, 1, 0, 0); if (prev !== undefined) back(); bound = null; }
  HH.on('render:before', function () { try { if (!BY.size) return; let n = 0, i = 0; const N0 = BY.size; turn = (turn + 1) % N0; for (let lap = 0; lap < 2; lap++) { i = 0; for (const r of BY.values()) { if ((lap === 0) === (i++ >= turn) && (!r.tex || r.d1 >= r.d0) && (n < 3 || !r.tex)) { push(r); n++; } } } M.maps = BY.size; } catch (e) { M.err = 'push ' + (e && e.message); } }, { id: 'claudeA/blood16:push', owner: 'claudeA', order: 6 });
  /* each of them ten times a second, but not all in one picture: with five of the Pale feeding and one man lying there that was a stop of up to a tenth of a second, ten times a second (28 Dec 2026,
     docs/PERFORMANCE.md). Whoever has waited longest comes first, and a second one in the same picture only while the first cost little */
  function tick(dt) {
    if (!BY.size) return; const t0 = performance.now(); for (const r of BY.values()) r.due = (r.due || 0) + dt;
    for (let n = 0; n < 6; n++) {
      let r = null; for (const q of BY.values()) if (q.due >= .09 && q.g && (q.q || q.ff > 0 && (POOL.length || used < MAXB)) && (!r || q.due > r.due)) r = q;
      if (!r) return; const d = Math.min(r.due, .16); r.due = 0; if (!r.q && !awake(r)) continue;
      if (r.ff > 0) { for (let k = 0; k < 4 && r.ff > 0; k++) { r.ff--; r.fresh = Math.max(r.fresh, 6); if (r.src) r.src(r, .1); step(r, .1); if (!r.q) break; if (performance.now() - t0 > 6) { r.due = .09; break; } } } else { step(r, d * .5); if (r.q) step(r, d * .5); }
      if (performance.now() - t0 > 2.5) return;
    }
  }

  /* ---------- washing. share 0..1; below: only what is under this height in the world ---------- */
  function rinse(u, share, below) { const r = BY.get(u); if (!r) return; if (share > .96 && below === undefined) { if (r.q) { r.q.wet.fill(0); r.q.dry.fill(0); r.q.box.fill(-1); for (let k = 0; k < 6; k++) { r.q.box[k * 4] = 999; r.q.box[k * 4 + 2] = 999; } r.fresh = 0; settle(r); } if (r.tex) gl.deleteTexture(r.tex); BY.delete(u); return; } settle(r); const px = r.px, k = 1 - clamp(share, 0, 1); for (let ri = 0; ri < 6; ri++) { const R = REG[ri]; for (let y = 0; y < R.h; y++) { if (below !== undefined && (!where(r, R.p, yOf(R, y, r.K), 0, DP) || DP[1] > below)) continue; for (let c = 0; c < R.w; c++) { const j = ((R.y + y) * N + R.x + c) * 4; px[j] = px[j] * k | 0; px[j + 1] = 0; px[j + 2] = px[j + 2] * k | 0; } } } r.d0 = 0; r.d1 = N - 1; let any = false; for (let i = 0; i < px.length && !any; i += 4) if (px[i] > 6 || px[i + 2] > 8) any = true; if (!any) { if (r.tex) gl.deleteTexture(r.tex); BY.delete(u); } }

  /* ---------- the save: half the size each way, sixteen steps, runs of nothing counted ---------- */
  function pack(r) { settle(r); const px = r.px, out = []; let z = 0, any = false; for (let y = 0; y < N; y += 2) for (let x = 0; x < N; x += 2) { let d = 0, b = 0; for (let k = 0; k < 4; k++) { const j = ((y + (k >> 1)) * N + x + (k & 1)) * 4; d += px[j]; b = Math.max(b, px[j + 2]); } const v = Math.min(15, Math.round(d / 4 / 153 * 15)) << 4 | b >> 4; if (!v) { if (++z === 255) { out.push(0, 255); z = 0; } } else { if (z) { out.push(0, z); z = 0; } out.push(v); any = true; } } if (z) out.push(0, z); if (!any) return null; let s = ''; for (let i = 0; i < out.length; i++) s += String.fromCharCode(out[i]); return btoa(s); }
  function unpack(r, s, st) { const b = atob(s), px = r.px; let i = 0; for (let k = 0; k < b.length && i < 16384; k++) { const v = b.charCodeAt(k); if (!v) { i += b.charCodeAt(++k); continue; } const y = (i >> 7) * 2, x = (i & 127) * 2, d = Math.min(255, (v >> 4) / 15 * 153), sp = (v & 15) * 17; for (let q = 0; q < 4; q++) { const j = ((y + (q >> 1)) * N + x + (q & 1)) * 4; px[j] = d; px[j + 3] = st; } if (sp) px[(y * N + x) * 4 + 2] = sp; i++; } r.d0 = 0; r.d1 = N - 1; }
  HH.on('extSave:filter', d => { try { const L = []; const list = [...BY.values()].sort((a, b) => b.seen - a.seen); for (const r of list) { if (L.length >= 10) break; if (W16.mem.has(r.u)) continue; const s = pack(r); if (s) L.push([r.u, +r.base.toFixed(3), +r.K.toFixed(4), stampOf(r), s, r.D.H, r.o]); } if (L.length) d.blood16 = L; } catch (_) {} return d; }, { id: 'claudeA/blood16:save', owner: 'claudeA', order: 180343 });
  function clear() { for (const u of [...BY.keys()]) { const r = BY.get(u); if (r.q) { POOL.push(r.q); r.q = null; M.live--; } if (r.tex) gl.deleteTexture(r.tex); } BY.clear(); BN.clear(); }
  HH.on('extLoad:filter', (q, d) => { try { clear(); for (const [u, base, K, st, s, h, o] of d && d.blood16 || []) { const r = { u, o, K, D: { H: h, shX: .18 * K }, px: new Uint8Array(N * N * 4), tex: null, q: null, base, seen: performance.now(), d0: 0, d1: N - 1, fresh: 0, acc: new Float32Array(6), at: new Int32Array(6), G: new Float32Array(33), B: null, tot: 1 }; unpack(r, s, st); BY.set(u, r); } } catch (_) {} return q; }, { id: 'claudeA/blood16:load', owner: 'claudeA', order: 180343 });
  HH.on('startGame:before', clear, { id: 'claudeA/blood16:reset', owner: 'claudeA', order: 180343 });

  /* ---------- your own hands in first person (055t) take their blood from the same map: how much each forearm and hand carries ---------- */
  const FP = { r: 0, l: 0, old: 0, wet: 0, at: 0, k: '' };
  { const mk = mkProg, A = 'uniform vec4 uCaps[28];uniform float uNC,uDbg;', Z = ' vec3 V=normalize(-vP);float ndl=dot(N,uSunV);';
    mkProg = function (vs, fs) { if (typeof fs === 'string' && fs.includes(A) && fs.includes(Z)) { fs = fs.replace(A, A + 'uniform vec4 uHB;').replace(Z, `{float amt=mix(uHB.y,uHB.x,smoothstep(-.05,.05,vP.x));if(amt>.004){/* on the arm u is 8 to the metre from the wrist, v the angle round it */vec2 bq=hd>.5?vec2(u,v)*9.:vec2(u*3.1,v*.9);
  /* what hands wet with blood look like: a broken film, thick in the hollows and thin where the skin rubs, running out in drags along the forearm */
  float bg=vn(bq+3.),bm=vn(bq*2.7+9.),bf=vn(bq*8.3+1.),dr=vn(hd>.5?bq*vec2(6.,1.6)+5.:vec2(u*1.3,v*5.5)+5.),bn=bg*.46+bm*.26+dr*.18+bf*.10,am=hd>.5?amt:amt*mix(.92,.30,smoothstep(.1,2.1,u)),lv=.86-am*.72,e=smoothstep(lv,lv+.13,bn);
  float d=e*(.42+2.1*smoothstep(lv+.06,lv+.40,bn)*(.55+.9*bm))*(.72+.45*bf);
  /* separate drops: few, round, of very different sizes */
  vec2 dg=(hd>.5?vec2(u,v)*13.:vec2(u*6.2,v*1.75)),di=floor(dg),df=fract(dg)-.5;float dh=fract(sin(dot(di,vec2(41.3,289.1)))*43758.5),dk=fract(dh*57.3);df-=(vec2(fract(dh*13.7),fract(dh*91.1))-.5)*.5;d=max(d,step(1.-min(1.,amt*4.)*.34,dh)*(1.-smoothstep(.75,1.,length(df)/(.05+.20*dk*dk)))*1.7);
  al=al*exp(-d*mix(vec3(1.06,3.25,3.55),vec3(1.15,2.35,3.),uHB.z))+mix(vec3(.022,.001,.0008),vec3(.015,.006,.004),uHB.z)*(1.-exp(-d*1.4));float sh=clamp(d,0.,1.)*uHB.w;spP=mix(spP,90.,sh);spI=mix(spI,.55,sh);}}
` + Z); M.patched.push('hands'); } return mk.apply(this, arguments.length ? [vs, fs] : []); }; }
  function mineOnHands() { const H = typeof HAND1214 !== 'undefined' && HAND1214.prog; if (!H || !H.u || !H.u.uHB) return; const rt = performance.now(); if (rt - FP.at < 250) return; FP.at = rt; const r = BY.get(me()); let R = 0, L = 0, nw = 0, all = 0;
    if (r) for (let ri = 2; ri < 4; ri++) { const G = REG[ri], y0 = Math.max(0, rowOf(G, r.o.fa * .8, r.K)); let s = 0, n = 0; for (let y = y0; y < G.h; y += 2) for (let c = 0; c < G.w; c += 2) { const j = ((G.y + y) * N + G.x + c) * 4, v = Math.max(r.px[j], r.px[j + 1], r.px[j + 2]); s += Math.min(1, v / 110); n++; nw += r.px[j + 1]; all += v; } const q = Math.min(1, Math.sqrt(s / Math.max(1, n)) * 1.15); if (ri === 3) R = q; else L = q; }
    FP.r = R = Math.min(1, R * 1.9); FP.l = L = Math.min(1, L * 1.9); FP.wet = all ? Math.min(1, nw / all * 1.6) : 0; FP.old = r ? clamp((now16() - r.base) * 3, 0, 1) * (1 - FP.wet) : 0; const k = R.toFixed(2) + L.toFixed(2) + FP.old.toFixed(2) + FP.wet.toFixed(2); if (k === FP.k) return; FP.k = k; const was = gl.getParameter(gl.CURRENT_PROGRAM); gl.useProgram(H.p); gl.uniform4f(H.u.uHB, R, L, FP.old, FP.wet); gl.useProgram(was); }
  HH.on('render:before', function () { try { mineOnHands(); } catch (e) { M.err = 'hands ' + (e && e.message); } }, { id: 'claudeA/blood16:hands', owner: 'claudeA', order: 180344 });

  const api = { fp: FP, sum: u => { const r = BY.get(u); if (!r) return 0; let s = 0; for (let i = 0; i < r.px.length; i += 4) s += r.px[i] + r.px[i + 1] + r.px[i + 2]; return s; }, state: M, by: BY, bones: BN, hitOut: H, ofs, rec, pour, speck, smear, step, settle, rinse, where, hit, front, tick, drop, pack, unpack, patch, EX, REG, onDrip: null, need: v => { need = v; }, clear, awake, fill, hang, unhang };
  return api;
})();
window.BLOOD16 = BLOOD16;
/* ===================== [BLOOD 16] END ===================== */
