/* ===================== [PALE BODY v1.0] claudeA · what the sickness does to how the Pale hold themselves (HH.paleBody16) =====================
   Jessie, Dec 2026: "I want you to really level up ... the pale one animations", "make the movements extremly natural", "The movements should also have realism".
   Jessie's own takes (IMG_2510 to 2512, 055zi) stay what they do. This is laid on top of them, and the walk (055zzzzzz1) gives them feet that hold the ground: wide, uneven steps.
   What it takes from the sources (docs/research/movement/pale-unfinished.md, docs/BODY-PHYSICS.md "The Pale"):
   - a tremor of about 3 beats a second in head and trunk, that comes and goes, and is worst when a hand is nearly where it is going [S: titubation, intention tremor];
   - the trunk sways over each step and catches itself late, while the head stays on whoever it watches [S: larger trunk oscillation; the steady head is how all people walk, Pozzo 1990];
   - now and then a muscle lets go or jumps, a tenth of a second and gone [S: myoclonus and postural lapse];
   - a start at something sudden runs down the body: neck, arms, then legs [S: 60-120, 120-195, 145-395 ms], and wears off if it keeps happening;
   - breath: slow and shallow standing, hard after a rush [G].
   They were people and are ill: nothing here is a trick or a joint going the wrong way. Pose only; nothing kept, nothing saved, no memory per frame. Settings > reduced motion: a third of it. */
HH.paleBody16 = (() => {
  'use strict';
  const { sin, cos, min, exp, abs, PI } = Math, cl = (x, a, b) => x < a ? a : x > b ? b : x, ss = (a, b, x) => { x = cl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const K = { on: true, err: null, n: 0, starts: 0 }, WHO = new WeakMap();
  /* t last seen, start began, how used to starts, next jump, jump began, which limb, breath phase, effort, yaw, yaw speed */
  const T = 0, S0 = 1, USED = 2, NEXT = 3, J0 = 4, LIMB = 5, BR = 6, EF = 7, YAW = 8, YS = 9, SW = 10;
  const h1 = (u, i) => { const x = sin(u * 12.9898 + i * 78.233) * 43758.5453; return x - Math.floor(x); };
  const bump = (t, a, b, c) => t <= a || t >= c ? 0 : t < b ? ss(a, b, t) : 1 - ss(b, c, t);
  let lastSwing = null, bang = -9, bx = 0, bz = 0;
  /* something sudden: a blow swung or landed near them, or whatever else calls this (a shot, a slammed door) */
  K.sudden = (x, z) => { bang = performance.now() / 1000; bx = x; bz = z; };
  HH.on('combatTick:before', () => { const s = CB.swing; if (s && s !== lastSwing) K.sudden(P.x, P.z); lastSwing = s; }, { id: 'paleBody16/sudden', owner: 'claudeA', order: 99470 });
  function body(A, D, dn, o) {
    const p = o && o.pale; if (!K.on || !p || !dn || o.viewmodel63 || o.armsOnly63 || o.corpse63 || o.ol119 || o.face && (o.face.dead || o.face.lid >= 1)) return;
    const act = p.act || null, ph = act ? act.phase : 'idle'; if (ph === 'reaction') return;
    const now = performance.now() / 1000, u = (+dn.uid || 0) % 1000; let Q = WHO.get(dn); if (!Q) { WHO.set(dn, Q = new Float64Array(12)); Q[T] = now; Q[S0] = Q[J0] = -9; Q[NEXT] = now + 2 + 9 * h1(u, 1); Q[BR] = 6 * h1(u, 2); Q[SW] = bang; }
    const dt = cl(now - Q[T], 0, .1); Q[T] = now; const red = S.reduce ? .33 : 1, m = cl(A.m || 0, 0, 1), rush = ph === 'rush' || ph === 'strike' || ph === 'wind';
    Q[EF] += ((rush ? 1 : 0) - Q[EF]) * (1 - exp(-dt / (rush ? 2.5 : 9))); const ef = Q[EF]; Q[BR] += dt * 2 * PI * (.24 + .42 * ef); Q[USED] *= exp(-dt / 25);
    /* the tremor: two close beats, so that it swells and dies; each person at a beat of their own */
    const f = 2.7 + .7 * h1(u, 3), sw = .5 + .5 * sin(now * .37 + u) * sin(now * .23 + u * 1.7), am = red * (.004 + .013 * sw * sw) * (1 + .5 * m), a = now * 2 * PI * f, tr = sin(a) * .7 + sin(a * 1.17 + u) * .3, tq = cos(a * .93 + 1.1) * .7 + sin(a * 1.31) * .3;
    /* walking: the trunk goes over the foot it stands on and is caught a little late; some steps a lot, some hardly */
    const g = A.ph || 0, odd = .55 + .45 * sin(g * .31 + u) + .3 * sin(g * .173 + u * 2.1), lurch = red * m * (rush ? .035 : .070) * odd * sin(g - .55), nod = red * m * .022 * odd * sin(2 * g + .6), br = sin(Q[BR]) * (.010 + .024 * ef) * red;
    A.T1[2] += lurch + tr * am * .5; A.T1[0] += nod - br + tq * am * .4; A.T1[1] += .5 * lurch;
    A.H1[2] -= .85 * lurch - tr * am; A.H1[0] -= .8 * nod - .5 * br - tq * am * .8; A.H1[1] -= .45 * lurch;
    A.la += tq * am * 1.1; A.ra += tr * am * 1.3; A.lf += abs(tr) * am; A.rf += abs(tq) * am * 1.2;
    /* reaching for somebody: the hand shakes more the nearer it gets */
    if (ph === 'wind' || ph === 'strike') { const k = (ph === 'wind' ? .5 * ss(.3, 1, act.k || 0) : 1 - ss(.3, .8, act.k || 0)) * red * .05, q = sin(now * 2 * PI * 4.3 + u); if (act.attack !== 'rakeRight') { A.la += q * k; A.lz = (A.lz || 0) + cos(now * 2 * PI * 3.9) * k * .7; } if (act.attack !== 'rakeLeft') { A.ra += q * k; A.rz = (A.rz || 0) + cos(now * 2 * PI * 4.1) * k * .7; } }
    /* a muscle that lets go or jumps */
    if (now > Q[NEXT]) { Q[J0] = now; Q[LIMB] = Math.floor(5 * h1(u, now | 0)); Q[NEXT] = now + 3.5 + 11 * h1(u + 3, now | 0); }
    { const j = now - Q[J0]; if (j < .5) { const b = bump(j, 0, .07, .42) * red, L = Q[LIMB]; if (L === 0) { A.la += .20 * b; A.lf += .22 * b; } else if (L === 1) { A.ra += .22 * b; A.rf += .18 * b; } else if (L === 2) { A.H1[2] += .11 * b; A.H1[1] -= .09 * b; } else if (L === 3) { A.la *= 1 - .4 * b; A.ra *= 1 - .3 * b; A.H1[0] -= .10 * b; } else { A.T1[1] += .07 * b; A.T1[2] -= .05 * b; } } }
    /* a start */
    if (bang > Q[SW]) { Q[SW] = bang; const e = o.walkActor11410, d = e && e.x != null ? Math.hypot(e.x - bx, e.z - bz) : 99; if (!rush && d < 7) { Q[S0] = bang; Q[USED] = min(3, Q[USED] + 1); K.starts++; } }
    { const j = now - Q[S0]; if (j >= 0 && j < 1.1) { const k = red / (.6 + .6 * Q[USED]) , n = bump(j, .06, .13, .55) * k, r = bump(j, .12, .22, .8) * k, l = bump(j, .16, .30, 1.0) * k; A.H1[0] -= .16 * n; A.T1[0] -= .11 * r; A.la += .16 * r; A.ra += .16 * r; A.lf += .42 * r; A.rf += .42 * r; if (!A.legs || m < .12) A.P0[0] -= .035 * l; } }
    K.n++;
  }
  HH.on('poseBones:pose', (A, D, dn, o) => { try { if (o && o.pale) body(A, D, dn, o); } catch (e) { K.on = false; K.err = String(e && e.stack || e); } }, { id: 'paleBody16/pose', owner: 'claudeA', order: 1330 });
  return K;
})();
