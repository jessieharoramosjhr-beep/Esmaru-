/* ===================== JUMP AND CROUCH v1.12.25 BEGIN (owner claudeA) =====================
   The player's body in the air, landing and crouching, measured from Jessie's videos (IMG_2425 jumps and leaps,
   IMG_2428 deep crouch-walk, IMG_2431 sneaking crouch-walk; MediaPipe pose, side and front views).
   Before this, a jump held one still pose (with the knees bent backwards) and a crouch was one still squat that slid
   along the ground.
   - Jump: legs stretch and the arms swing up as you rise, the knees tuck at the top, the legs reach down and the arms
     open for balance as you fall. Moving fast it is a leap instead: legs split front and back, arms up and out.
     Only a jump the player made, or a drop lasting over 0.2 s, moves the arms (22 Dec: a stumble on rough ground
     used to throw them up and out, Lisuna's "T pose").
   - Landing: the knees give and the hips drop, deepest about a tenth of a second in, back up in about 0.4 s
     (Jessie: knees +20 degrees, hips down about 10 cm for a small hop; a full jump lands deeper). Big falls keep
     the parkour landing and roll.
   - Crouch: standing still is a low squat leaning about 25 degrees; crouch-walking steps, with the thighs swinging
     between about 30 and 75 degrees, the knees bending 60 to 115, the body leaning about 40 degrees forward, the
     head up to see ahead and the arms hanging with bent elbows.
   The pelvis height comes from the leg angles, so the feet stay on the ground. Third-person body only; nothing here
   changes physics, controls or the first-person view. */
const JC124 = { J: { air: false, t0: 0, vyMin: 0, hv: 0, leadL: true, landT: -9, landK: 0 }, lab: null };
/* pooled scratch for jc124Air (no allocation per frame): two leg buffers alternate, since A.legs is read as the
   previous pose on the next call; one sample object for the player's flight */
const AIR16 = { k3: [0, 0, 0], cur: [0, 0, 0, 0], legs: [[0, 0, 0, 0], [0, 0, 0, 0]], flip: 0,
  s: { vy: 0, hv: 0, ta: 0, leadL: true, hop: false } };
function jc124S(a, b, x) { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); }
/* how far the pelvis comes down for these leg angles (thigh .49 and shin .51 of the leg): the longer leg reaches the ground */
function jc124Drop(D, L) {
  const h = (a, b) => .49 * Math.cos(a) + .51 * Math.cos(a + b);
  return (D.legLen || .85) * (1 - Math.max(h(L[0], L[1]), h(L[2], L[3])));
}
function jc124Legs(A) { const sw = A.sw || 0; return A.legs ? A.legs.slice() : [sw, A.kl || 0, -sw, A.kr || 0]; }
/* in the air. s: vy (m/s up), hv (ground speed), ta (seconds in the air), leadL (left leg leads a leap) */
function jc124Air(A, D, s, fight) {
  const w = jc124S(0, .09, s.ta);
  const rise = jc124S(1.5, 6, s.vy), fall = jc124S(1.5, 8, -s.vy), apex = Math.max(0, 1 - rise - fall);
  const leap = jc124S(2.4, 4.4, s.hv);
  /* [thighL, shinL, thighR, shinR]: + thigh is forward, - shin bends the knee */
  const SJ = [[.12, -.18, .06, -.24], [.78, -1.3, .68, -1.2], [.28, -.42, .18, -.32]];
  const LP = [[.95, -.38, -.55, -1.15], [1.05, -.55, -.45, -1.3], [.62, -.3, -.22, -.85]]; /* lead leg first */
  const k3 = AIR16.k3, cur = AIR16.cur, legs = AIR16.legs[AIR16.flip ^= 1];
  k3[0] = rise; k3[1] = apex; k3[2] = fall;
  if (A.legs) { for (let i = 0; i < 4; i++) cur[i] = A.legs[i]; } else { const sw = A.sw || 0; cur[0] = sw; cur[1] = A.kl || 0; cur[2] = -sw; cur[3] = A.kr || 0; }
  for (let i = 0; i < 4; i++) {
    let sj = 0, lp = 0;
    for (let p = 0; p < 3; p++) { sj += SJ[p][i] * k3[p]; lp += LP[p][s.leadL ? i : (i + 2) % 4] * k3[p]; }
    const want = sj * (1 - leap) + lp * leap;
    legs[i] = cur[i] + (want - cur[i]) * w;
  }
  A.legs = legs; if (w > .5) A.air124 = true;
  /* the trunk: nearly upright, a little forward at the tuck (Jessie's leap stays upright too, about 10 degrees) */
  const lean = (-.06 * rise - .22 * apex - .1 * fall) * (1 - leap) - .17 * leap;
  A.T1[0] += (lean - A.T1[0]) * w;
  A.H1[0] += (.05 * rise + .12 * apex + .06 * fall + .05 * leap) * w;
  if (fight) return;
  /* arms: up and forward rising, in at the top, out for balance falling; a leap throws them up and out (Jessie's leap).
     Only for a real jump or a real drop (Jessie, 22 Dec: Lisuna's arms "always are stuck in the T pose"). A foot losing
     the ground for a moment on rough terrain (s.hop === false) used to throw both arms up and out: at running speed that
     is the leap pose, arms above the shoulders. Now the running arms carry on unless the drop lasts over 0.2 s, and the
     leap's arms belong to a jump the player made. */
  const unplanned = s.hop === false, aw = w * (unplanned ? jc124S(.2, .45, s.ta) : 1), lp = unplanned ? 0 : leap;
  if (aw <= 0) return;
  const la = (1.0 * rise + .55 * apex + .3 * fall) * (1 - lp) + (1.9 * (rise + apex) + .9 * fall) * lp;
  const lz = (.12 * rise + .45 * apex + .75 * fall) * (1 - lp) + (.7 * (rise + apex) + .8 * fall) * lp;
  const lf = (.35 * rise + .55 * apex + .3 * fall) * (1 - lp) + .3 * lp;
  A.la += (la - A.la) * aw; A.ra += (la - A.ra) * aw;
  A.lz += (-lz - A.lz) * aw; A.rz += (lz - A.rz) * aw;
  A.lf += (lf - A.lf) * aw; A.rf += (lf - A.rf) * aw;
}
/* landing: u 0..1 through the landing, k how hard */
function jc124Land(A, D, u, k, fight) {
  const e = u < .25 ? jc124S(0, .25, u) : 1 - jc124S(.25, 1, u), f = e * k; if (f <= .002) return;
  const cur = jc124Legs(A), deep = [.88, -1.5, .82, -1.42], L = cur.map((c, i) => c + (deep[i] - c) * f);
  A.legs = L; A.P0[0] = (D.legLen || .85) - jc124Drop(D, L);
  A.T1[0] -= .32 * f; A.H1[0] += .22 * f;
  if (fight) return;
  A.la += .45 * f; A.ra += .45 * f; A.lz -= .18 * f; A.rz += .18 * f; A.lf += .25 * f; A.rf += .25 * f;
}
/* crouching: mv 0..1 how much it is walking, ph the walk cycle */
// Full deflection becomes a low run. Keep small stick motions quiet and preserve diagonal direction.
function lowStick16(x,z){
  const strength=Math.min(1,Math.hypot(x,z));
  // updatePlayer applies stick magnitude twice. Compensate to match travel to the stride.
  const pace=.50+.28*jc124S(.62,1,strength);
  return Math.sqrt(pace/Math.max(.12,strength))/Math.max(1,Math.hypot(x,z));
}
// The side-pass hand and knee keys are measured. Faster recovery and arm drive are extrapolated.
function runDrive16(A,speed){
  const k=jc124S(2.65,5.85,speed),ph=A.ph||0;
  if(!k)return;
  const l=walk124Key(WALK124_ARM,ph),r=walk124Key(WALK124_ARM,ph+Math.PI);
  A.T1[0]+=( -.19-A.T1[0])*k;
  A.H1[0]+=(.12-A.H1[0])*k;
  A.T1[1]+=(r-l)*.045*k;
  A.la+=(.07+.64*l-A.la)*k;A.ra+=(.07+.64*r-A.ra)*k;
  A.lf+=(1.12+.18*l-A.lf)*k;A.rf+=(1.12+.18*r-A.rf)*k;
}
function jc124Crouch(A, D, mv, ph, t, speed=0) {
  const s = Math.sin(ph), sl = Math.max(0, Math.sin(ph + 1.4)), sr = Math.max(0, Math.sin(ph + 1.4 + Math.PI));
  const still = [1.12, -1.78, 1.0, -1.66];
  const walk = [1.04 + .32 * s, -1.58 - .50 * sl + .3 * Math.max(0, s), 1.04 - .32 * s, -1.58 - .50 * sr + .3 * Math.max(0, -s)];
  const L = still.map((v, i) => v + (walk[i] - v) * mv);
  const fast=jc124S(1.65,3.38,speed)*mv;
  if(fast>0){
    // Open the supporting knee at push-off. Recover the other heel under the hip.
    for(let i=0;i<4;i+=2){
      const u=ph+(i?Math.PI:0),swing=Math.sin(u);
      const fold=walk124Key(WALK124_KNEE,u);
      L[i]+=(1.02+.46*swing+.16*fold-L[i])*fast;   /* 28 Dec: it stood up again as it ran (10 cm under a walk); a low run stays low */
      L[i+1]+=(-1.36-.72*fold-L[i+1])*fast;
    }
  }
  A.legs = L;
  const breathe = Math.sin((t || 0) * 1.5) * .006 * (1 - mv);
  A.P0[0] = (D.legLen || .85) - jc124Drop(D, L) + breathe;
  A.P0[2] = (A.P0[2] || 0) * .5 - s * .08 * mv;   /* the hips turn with each step */
  A.P0[3] = -Math.sin(ph - .63) * .04 * mv;
  /* 28 Dec 2026, Jessie's recording: folded 39 degrees forward as she crept, from behind her own back hid her head ("lisunas head won't show").
     The height is lost in the hips and knees now; the back stays under 25 degrees and the eyes on the way ahead. */
  A.T1[0] = -.34 - .06 * mv; A.T1[1] = s * .05 * mv; A.T1[2] = 0;
  A.H1[0] = (A.H1[0] || 0) * .3 + .30 + .06 * mv;
  /* arms hang under the shoulders (forward of the leaning chest), elbows bent, a small swing against the legs */
  A.la = .48 - .16 * s * mv; A.ra = .48 + .16 * s * mv;
  A.lf = .78 + .1 * Math.max(0, -s) * mv; A.rf = .78 + .1 * Math.max(0, s) * mv;
  A.lz = -.12; A.rz = .12;
  if(fast>0){
    const left=walk124Key(WALK124_ARM,ph),right=walk124Key(WALK124_ARM,ph+Math.PI);
    A.T1[0]-=.075*fast;A.H1[0]+=.055*fast;
    A.T1[1]+=.085*s*fast;
    A.la+=(.51+.43*left-A.la)*fast;A.ra+=(.51+.43*right-A.ra)*fast;
    A.lf+=(1.06+.18*left-A.lf)*fast;A.rf+=(1.06+.18*right-A.rf)*fast;
  }
}
// Start on input, not on the first rendered frame. A second tap reverses from the current height.
const stance16={from:0,to:0,start:-1};
function stanceWeight16(low,now){
  const s=stance16;
  if(+low!==s.to)return +low;
  const u=jc124S(0,s.to?.24:.30,now-s.start);
  return s.from+(s.to-s.from)*u;
}
function stanceStart16(low,now){
  const s=stance16;
  s.from=stanceWeight16(!low,now);s.to=+low;s.start=now;
}
function stanceBlend16(A,D,hv,w,o){
  const phase=A.ph||0,mv=jc124S(.05,1.1,hv);
  if(w>=1){jc124Crouch(A,D,mv,phase,A.t,hv);return}
  // Derive the standing legs just as rig97Write does. Interpolate joints first, then solve hip height.
  const stride=A.skirtLong??1,sw=(A.sw||0)*stride;
  const legs=A.legs;
  const l=legs?legs[0]:sw*(o.gL??1)+(o.gH||0),r=legs?legs[2]:-sw*(o.gR??1)+(o.gH||0);
  const kl=legs?legs[1]:(A.kl||0)*stride*(o.gK??1)-(o.gKb||0);
  const kr=legs?legs[3]:(A.kr||0)*stride*(o.gK??1)-(o.gKb||0);
  const hip=A.P0[0],yaw=A.P0[2],roll=A.P0[3],lean=A.T1[0],turn=A.T1[1],bank=A.T1[2],head=A.H1[0];
  const la=A.la,ra=A.ra,lf=A.lf,rf=A.rf,lz=A.lz,rz=A.rz;
  jc124Crouch(A,D,mv,phase,A.t,hv);
  const L=A.legs,v=1-w;
  const breath=A.P0[0]-D.legLen+jc124Drop(D,L);
  const standingDrop=!legs&&A.m>.12?D.legLen*(1-Math.cos(Math.min(.6,Math.abs(A.sw||0))))*.8:0;
  L[0]=v*l+w*L[0];L[1]=v*kl+w*L[1];L[2]=v*r+w*L[2];L[3]=v*kr+w*L[3];
  A.P0[0]=v*(hip-standingDrop)+w*(D.legLen-jc124Drop(D,L)+breath);
  A.P0[2]=v*yaw+w*A.P0[2];A.P0[3]=v*roll+w*A.P0[3];
  A.T1[0]=v*lean+w*A.T1[0];A.T1[1]=v*turn+w*A.T1[1];A.T1[2]=v*bank;
  A.H1[0]=v*head+w*A.H1[0];
  A.la=v*la+w*A.la;A.ra=v*ra+w*A.ra;A.lf=v*lf+w*A.lf;A.rf=v*rf+w*A.rf;
  A.lz=v*lz+w*A.lz;A.rz=v*rz+w*A.rz;
  if(!legs)A.stance16=w;
}
/* turning on the spot (everyone; the turn itself is paced in the naturalism wrapper in 023, which passes o.turn124):
   the shoulders come round ahead of the hips, and the feet step, one lifted while the other pivots */
function jc124Turn(A, o) {
  const T = o.turn124; if (!T || o.fight) return;
  A.T1[1] += T.chest;
  if (T.k < .03 || A.legs || (A.m || 0) > .12) return;
  const k = T.k, c = Math.cos(T.ph), lL = Math.max(0, c) * k, lR = Math.max(0, -c) * k;
  A.legs = [.3 * lL + .02, -.6 * lL - .07, .3 * lR + .02, -.6 * lR - .07];
  A.m = .13; A.ph = T.ph;   /* the foot planting follows the step: the lifted foot is free, the other stays down */
  A.P0[3] += (lR - lL) * .035; A.P0[0] -= .008 * k;
}
function jc124Player(A, D, dn, o) {
  const J = JC124.J, now = performance.now() / 1000;
  let skip = !!(P.flying || P.inWater || P.riding || P.dead);
  try { if (typeof SW119 !== 'undefined' && SW119.swim) skip = true; } catch (_) {}
  try { if (typeof PK119 !== 'undefined' && (PK119.a && !PK119.a.walk16 || PK119.fx)) skip = true; } catch (_) {}
  if (skip) { J.air = false; J.landT = -9; return; }
  const hv = Math.hypot(P.vx || 0, P.vz || 0);
  const free=!o.fight&&!o.carry63;
  const low=free?stanceWeight16(!!CB.crouch,now):0;
  if(free&&low<1&&!o.work&&!o.lasso118&&!o.rope118&&!o.aim&&!CB.aim&&!CB.swing)runDrive16(A,hv);
  if(low>0)stanceBlend16(A,D,hv,low,o);
  if (!P.onGround) {
    if (!J.air) { J.air = true; J.hop=(P.vy||0)>1; J.t0 = now; J.leadL = Math.sin(A.ph || 0) >= 0; J.vyMin = 0; J.hv = hv; }
    J.vyMin = Math.min(J.vyMin, P.vy || 0); J.hv += (hv - J.hv) * .2;
    // A single lost contact on uneven ground is still a stride. Explicit jumps take off immediately.
    const ta=now-J.t0-(J.hop?0:.075);
    if(ta<=0)return;
    if(low>0)A.P0[0]+=(D.legLen-A.P0[0])*jc124S(0,.09,ta);
    const S16 = AIR16.s; S16.vy = P.vy || 0; S16.hv = J.hv; S16.ta = ta; S16.leadL = J.leadL; S16.hop = !!J.hop;
    jc124Air(A, D, S16, !free);
    return;
  }
  if (J.air) {
    J.air = false;
    if (now - J.t0 > .18 && J.vyMin < -2.5) { J.landT = now; J.landK = Math.max(.3, Math.min(1, (-J.vyMin - 2) / 7)) * (1 - .45 * jc124S(1.5, 4, hv)); }
  }
  const u = (now - J.landT) / .42;
  if (u >= 0 && u < 1) jc124Land(A, D, u, J.landK*(1-.75*low), !free);
}
/* the character lab: JC124.lab = { mode: 'jump' | 'leap' | 'crouch', t0 } shows the moves on the lab people (hops in place, 1.5 s loop) */
function jc124Lab(A, D, dn, o) {
  const L = JC124.lab; if (!L || !dn || !CHARLAB.people.some(p => p.dn === dn)) return;
  const now = performance.now() / 1000;
  if (L.mode === 'crouch') { jc124Crouch(A, D, jc124S(.05, .45, A.m || 0), A.ph || 0, A.t); return; }
  const tt = L.tt != null ? L.tt : (now - (L.t0 || 0)) % 1.5, T = 2 * 8.4 / 26;
  if (tt < T) { if (L.lift) A.P0[0] += 8.4 * tt - 13 * tt * tt; jc124Air(A, D, { vy: 8.4 - 26 * tt, hv: L.mode === 'leap' ? 5 : 0, ta: tt, leadL: true }, false); }
  else if (tt < T + .42) jc124Land(A, D, (tt - T) / .42, L.mode === 'leap' ? .55 : (8.4 - 2) / 7, false);
}
HH.on('poseBones:pose', function (A, D, dn, o) {
  try {
    if (!o) return; o.air124 = false;
    if (o.viewmodel63 || o.armsOnly63 || o.ol119 || o._an119) return;
    if (o.player63 || o.chase16) jc124Player(A, D, dn, o);
    else if (JC124.lab && typeof CHARLAB !== 'undefined' && CHARLAB.on) jc124Lab(A, D, dn, o);
    jc124Turn(A, o);
    o.air124 = !!A.air124; A.air124 = false;   /* read by the foot planting in rig97Write */
  } catch (err) { try { logErr(err && err.message, 'jc124'); } catch (_) {} }
}, { id: 'poseBones:pose@jump124', owner: 'claudeA', order: 1195 });
try { if (QA102) window.JC124 = JC124; } catch (_) {}
/* ===================== JUMP AND CROUCH v1.12.25 END ===================== */
