/* ===================== [RABBITS AND DUNE HARES v1.14.72] BEGIN ===================== */
/* RABBIT16 (30 Dec 2026, work sheet 95). Jessie: "Make new models for the bunnies, for the deers, and what else do you see in the game? I think the wolves."; on the first pictures: "The eye on your model is like scarily huge."
   What: the wild rabbit the ships brought, small and grey-brown as the island ones are, its young, and the lean dune hare that takes its place before the ships come. The look: docs/animals/RABBITS.md, tools/animals/rabbit.
   Same bones, same fur and same programs as the goat (HERD16, 055zzzzzzzx); only its own files, measures and ways stand here. New in the shared maker for it: an animal that hops, a round pupil, a skin drawn both ways from the back.
   How it moves [S: RABBITS.md 4]: never a walk. Both hind feet push and land together, the fore feet come down one after the other; slowly, it creeps: fore feet forward, then the rump follows. Faster, the back bends and stretches
   and there are moments with no foot on the ground. What it does when nobody disturbs it: crops grass, creeping; sits with its back round and its long hind feet flat; sits up and looks; washes its face with both paws; lies down.
   Somebody near: it stops, ears up. Nearer, it presses itself to the ground, ears flat. Then it thumps with its hind feet (054) and runs, the white of its tail showing.
   The hand-built rabbit of 054 and 054e and the hare of 011 are gone. Costs as the goat, with every distance at .45: the body is 13,700 triangles within 3.4 m, 3,700 to 11 m, 880 beyond, where it is nearly always; the loose fur adds up to 49,000 at arm's length and none beyond 4.5 m (2.7 m on a phone, and there less than half as much). */
{
  /* how it holds itself. All lengths in the measures of the grown rabbit's file (four times life), K: how long this one's legs are against that */
  const SIT = [-.208, .34, 2.4], UP = [-.012, 1.02, .6], WASH = [-.085, .62, 1.2], FLAT = [-.235, .10, 1.5], CREEP = [-.075, .03, .75], K_ = r => r.hip / .56;
  /* turned from the place at rest: shoulder blade, upper arm, forearm, wrist, toes, tips, out to the side */
  const BEG = [0, .10, -.35, -1.2, -1.3, -1.3, .02], RUB = [.10, .62, 1.75, 1.95, 1.9, 1.9, -.10];
  const m3 = (a, b, k) => a + (b - a) * k, st = (a, b, v) => { v = Math.max(0, Math.min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); }, PI2 = Math.PI * 2;
  const hop = {
    /* where the feet stand: sitting, the hind feet are drawn forward under the belly and the fore feet stand close before them */
    home: (G, k, r) => (k > 1 ? -.155 : -.015) * (G.sit || 0) * K_(r) - (k > 1 ? .04 * (G.flat || 0) : 0),
    step(G, dt, v, go, down, ez, rnd, d) {
      if (G.sit == null) { G.sit = G.up = G.wash = G.flat = G.tuck = G.leap = 0; G.do = 'sit'; G.dt = 1 + rnd() * 3; G.thump = 9; G.stroke = 0; G.eats = 0; }
      const e = G.e, A = e.a111, act = e.act111 && A ? A.mode : '', flee = e.state === 'flee' || act === 'rout', fl = e.flag111 || 0; if (fl > 2.35 && !(G.fl > 2.35)) G.thump = 0; G.fl = fl; G.thump += dt;
      const near = !down && d < 13 && !P.dead, tight = near && d < 5.5 && !flee && !e.pet111;
      if ((G.dt -= dt) <= 0) { const q = rnd(); G.do = e.creep16 ? 'eat' : q < .46 ? 'eat' : q < .66 ? 'sit' : q < .82 ? 'wash' : q < .94 ? 'up' : 'lie'; G.dt = G.do === 'eat' ? 5 + rnd() * 9 : G.do === 'up' ? 2 + rnd() * 2.5 : G.do === 'lie' ? 15 + rnd() * 30 : G.do === 'wash' ? 4 + rnd() * 4 : 2.5 + rnd() * 5; if (G.do === 'wash') G.stroke = 0; }
      if (near && G.do !== 'up' && G.do !== 'sit') { G.do = 'sit'; G.dt = 1.5 + rnd() * 3; }   // somebody is there: it stops what it is doing
      const w = e.do16 || G.do, still = !go && !down && !flee; G.eats = (still || e.creep16 && !down && !flee) && w === 'eat' && !act ? 1 : 0; if (w === 'lie' && still && !act) e.lie16 = 1; else if (e.lie16 && !e.do16) e.lie16 = 0;
      const box = act === 'box', u = still && (box || w === 'up' && !tight) ? 1 : 0, wa = still && !box && w === 'wash' ? 1 : 0; G.sit = ez(G.sit, still ? 1 : 0, still ? 7 : 13); G.up = ez(G.up, u, u ? 6 : 8); G.wash = ez(G.wash, wa, 6); G.flat = ez(G.flat, still && tight && !box && w !== 'wash' || e.flat16 ? 1 : 0, 5); G.tuck = Math.max(G.up, G.wash); G.leap = act === 'leap' ? Math.abs(Math.sin(G.t * 5)) : ez(G.leap, 0, 14); G.box = box ? 1 : 0;
      if (wa) G.stroke += dt;
    },
    /* the trunk: how high, nose up, roll, how round the back, how far forward */
    trunk(G, g, ph, w, o, r, si) {
      const K = K_(r), s = (1 - w) * (1 - G.lie) * (1 - si), up = G.up, wa = G.wash * (1 - up), fl = G.flat * (1 - up); let y = 0, p = 0, a = 0, h = 0;
      if (g === 0) { y = CREEP[0] + .020 * Math.cos(ph - .38 * PI2); p = CREEP[1] - .15 * Math.cos(ph - .40 * PI2); a = CREEP[2] + .65 * Math.cos(ph - .60 * PI2); }
      else if (g === 1) { y = -.045 + .050 * Math.cos(ph - .46 * PI2); p = .02 + .19 * Math.cos(ph - .24 * PI2); a = .45 + .80 * Math.cos(ph - .95 * PI2); }
      else { y = -.045 + .062 * Math.cos(ph - .44 * PI2); p = .23 * Math.cos(ph - .22 * PI2); a = .35 + 1.35 * Math.cos(ph - .95 * PI2); }
      o[0] = y * w * K; o[1] = p * w; o[2] = 0; o[3] = a * w;
      if (s > .001) { const q = G.sit; o[0] += s * q * K * m3(m3(m3(SIT[0], FLAT[0], fl), WASH[0], wa), UP[0], up); o[1] += s * q * m3(m3(m3(SIT[1], FLAT[1], fl), WASH[1], wa), UP[1], up); o[3] += s * q * m3(m3(m3(SIT[2], FLAT[2], fl), WASH[2], wa), UP[2], up); if (up > .05) o[1] += s * up * .02 * Math.sin(G.t * 1.7); }
      const th = G.thump; if (th < .5) o[1] -= .16 * Math.sin(Math.min(1, th / .3) * Math.PI) * (1 - si); if (G.leap > .01) o[0] += G.leap * 1.1 * (1 - si); o[4] = h;
    },
    /* the fore legs when it does not stand on them */
    legs(G, k, A, i) {
      const wa = G.wash * (1 - G.up), t = G.stroke, u = Math.sin(t * 13), big = Math.max(0, Math.sin(t * 1.9)), sg = k & 1 ? -1 : 1, j = G.box ? Math.max(0, Math.sin(G.t * 14 + k * 2.6)) : 0;
      for (let n = 0; n < 7; n++) { let v = m3(BEG[n], RUB[n], wa / Math.max(.001, G.tuck)); if (n === 6) v *= sg; if (wa > .1 && n > 0 && n < 4) v += wa * (n === 1 ? .12 * u + .25 * big : .22 * u + .10 * big); if (j && n < 4) v += j * (n === 1 ? 1.1 : n === 2 ? 1.3 : .6); A[i + n] += (v - A[i + n]) * G.tuck; }
    },
    lift(G, k) { let y = G.leap > .01 ? G.leap * 1.1 : 0; const t = G.thump; if (k > 1 && t < .36) y += t < .2 ? .17 * Math.sin(t / .2 * 1.57) : .17 * Math.max(0, 1 - (t - .2) / .06); return y; },   // both hind feet up, and down hard
    /* the neck (q 0) and how the head is held (q 1) */
    neck(G, q, v) { const wa = G.wash * (1 - G.up), u = G.up, f = G.flat; return q ? v + wa * (-.42 + .16 * Math.sin(G.stroke * 1.9)) + f * -.05 + u * .05 : (v * (1 - u) - .02 * u) * (1 - wa) + wa * .02 - f * .42; },
  };
  const C_ = { feet: 0, tail: 0, nick: 0, pull: 0, head: 0, gut: 0, step: null }, both = e => e && (e.type === 'rabbit' || e.type === 'hare72');
  const RABBIT16 = window.RABBIT16 = HERD16({
    id: 'rabbit16', name: 'rabbit', type: 'rabbit', types: ['rabbit', 'hare72'], file: 'rabbit', kinds: ['rabbit', 'hare', 'kit'], far: .45, mud: 9, hop,
    /* two hair colours, the dark marking, pale hair, patches (none); how strong dark, pale and rust stand (tools/animals/rabbit/fur.py has the same numbers). Grey-brown; browner; paler, as in the dry south; black, a few in a hundred [S: RABBITS.md 2]; the hare */
    coats: { grey: [[.215, .160, .110], [.520, .410, .285], [.062, .050, .042], [.80, .765, .69], [0, 0, 0], .80, .92, .78, 0, 1, 0], brown: [[.215, .148, .094], [.510, .382, .245], [.060, .046, .036], [.80, .755, .67], [0, 0, 0], .78, .92, .82, 0, 1, 0],
      pale: [[.280, .220, .155], [.600, .495, .355], [.082, .066, .052], [.82, .785, .71], [0, 0, 0], .68, .92, .74, 0, 1, 0], black: [[.060, .054, .050], [.150, .132, .118], [.035, .032, .030], [.23, .205, .185], [0, 0, 0], .80, .75, .30, 0, 1, 0],
      hare: [[.300, .220, .140], [.630, .500, .335], [.066, .052, .042], [.83, .79, .70], [0, 0, 0], .68, .92, .70, 0, 1, 0] },
    skin: [[.330, .225, .195], [.560, .395, .345]], iris: [[.105, .055, .030], [.215, .125, .068]], pupil: -.50, lev: 0, horn: [.5, .30, .55],
    /* right fore, left fore, right hind, left hind: when each comes down. Creeping; hopping; running */
    beat: [[0, .16, .56, .56], [.50, .62, 0, 0], [.50, .63, 0, .03]], gaits: [1.2, .9, 4.4, 3.7], lam: 3.0, duty: [.64, .06], swing: .26, hi: [.050, .10, .17, .85], cud: 0,
    toe: .034, fall: .24, axes: [.555, .685, .315], ps: [1, .872, 1.77], lay: .150, press: .03, jaw: .05, eat: -.38, reach: -1.5, dip: [.02, .05, .16], drop: .385, tug: 7.5, lip: [0, -.162, -.150], arch: 0,
    neck: { run: [.10, .16], trot: [.22, .08], walk: [.20, .02], see: [.92, .14], lie: [.52, .04], still: [.78, .04], threat: [0, 0] },
    foldF: [.05, .30, 1.15, -.55, -.6, -.6, .06], foldH: [.72, .16, .72, .30, .30, 0, .10],
    limp: { sideF: [.05, .40, .30, .15, -.1, -.1, .08], sideH: [-1.02, .30, -.95, -.85, -.8, 0, .10], hungF: [.25, 1.20, 1.20, 1.25, 1.2, 1.2, .08], hungH: [-2.25, -.78, -2.42, -2.45, -2.4, 0, .05] },
    /* the scut: down against the rump, up when it runs: the white shows to whoever is behind [S: RABBITS.md 2] */
    tail: (G, down, run, see, go) => down ? .35 : run || G.e.flag111 > 0 ? -.30 : go ? .70 : 1.25,
    chew: [2, 2], breath: [.9, 3.2], cry: [[0, 0, 0], [0, 0, 0]],
    nose: (G, t) => G.side ? 0 : (.026 + .016 * Math.sin(t * .7 + G.s)) * Math.sin(t * 24 + G.s) * (Math.sin(t * .9 + G.s * 2) > -.6 ? 1 : .15),
    /* each ear for itself; flat back when it runs or presses itself down, upright when it listens; the long blade follows a little late */
    ears(G, t, set, o, b) {
      const si = G.side ? G.roll : 0, run = G.gait === 2 ? st(1.5, 3, G.v) : 0, wa = G.wash * (1 - G.up), j = G.v > .2 ? Math.sin(G.ph * PI2 + .8) * .10 * Math.min(1, G.v) : 0;
      for (let k = 0; k < 2; k++) { const s = k ? -1 : 1, q = k ? 'L' : 'R', a = G.ear[k], bk = m3(.08 - .62 * a + .55 * run + .85 * G.flat + .35 * G.lie, .55, Math.min(1, si)) + j, tw = s * (.20 * a - .30 * G.flat - .35 * run) + (k ? 1 : -1) * wa * .12 * Math.sin(G.stroke * 1.9); set(o, b['ear' + q], b.head, tw, bk, -s * (.05 + .05 * G.lie + .16 * si)); set(o, b['eartip' + q], b['ear' + q], tw * .3, .06 + .10 * run + j * 1.5 + .12 * si, -s * .04); }
    },
    /* where things lie on a dead one: the middle of the trunk, neck and head, legs, tail */
    where: `float axis(float z){return .535+.02*smoothstep(-.1,.10,z)-.02*smoothstep(.30,.43,z);}
float isNeck(vec3 q){return smoothstep(-.01,.03,(-q.z-.30)*.85+(q.y-.52)*.45);}
float isLeg(vec3 q){return (1.-isNeck(q))*smoothstep(.385,.350,q.y)*smoothstep(.02,.03,abs(q.x));}
float isEar(vec3 q){return step(.735,q.y)*step(.35,-q.z);}
float isHead(vec3 q){return step(0.,(-q.z-.385)*.85+(q.y-.62)*.5);}
float isTail(vec3 q){return step(.432,q.z)*step(.50,q.y);}
`, cut: ['.42', '.10', '.17', '.10', '.165', '.10'], split: true, cased: true,
    young: e => !!(e.young111 || e.type === 'rabbit' && e.sz111 && e.sz111 < .66),
    who(e, h, h2, kid) { const v = e.coat111 | 0; return { coat: e.type === 'hare72' ? 'hare' : v === 3 ? 'black' : v === 1 ? 'pale' : v === 2 ? 'grey' : h2 < .5 ? 'grey' : 'brown', kind: kid ? 2 : e.type === 'hare72' ? 1 : 0 }; },
    size: (G, J) => G.kid ? .285 * (G.e.sz111 || .5) / .5 : G.kind === 1 ? .355 * (G.e.sz111 || 1) : .285 * (G.e.sz111 || .8) / .8,
    held: e => !!(e.drag72 && CARRY72.e === e), hangs16: -.235,
    /* the steps of 054e (Jessie's video): the feet, the tail, a nick across the back, the skin pulled both ways, the head off with the front half, the belly */
    chans(e) { const S_ = e.skin111, L = SKINSTEPS111.rabbit; for (let i = 0; i < L.length; i++) C_[L[i].k] = S_.i > i ? 1 : S_.i === i ? S_.p : 0; C_.step = L[S_.i] || null; return C_; },
    knife(C, S_, G, sk, sm_, rp, es) {
      const n = C.nick >= 1 ? 1 : C.nick > .55 ? (C.nick - .55) / .45 : 0, q = es(Math.min(1, C.pull)); sk[2] = n > 0 ? 0 : 9; sk[0] = .07 - .022 * n - .42 * Math.min(1, q * 1.12); sk[1] = .07 + .022 * n + .42 * Math.min(1, q * 1.25); sk[3] = st(.6, 1, q);
      sm_[0] = C.head > .7 ? .8 : q > .85 ? .3 : 0; sm_[1] = C.feet >= 1 ? 4 : Math.min(4, Math.floor(C.feet * 4 + .05)); sm_[3] = C.tail > .6 ? 1 : 0; sm_[2] = C.gut;
    },
    O: { len: .88, girth: .20, belly: .54, leg: .36, legR: .035, neck: .12, neckR: .08, head: .24, headR: .08 }, real: { len: .25, girth: .057, belly: .15, leg: .10, legR: .010, neck: .035, neckR: .023, head: .07, headR: .024 }, reals: { hare72: { len: .32, girth: .068, belly: .22, leg: .17, legR: .012, neck: .05, neckR: .025, head: .09, headR: .026 } },
    flesh: 'small', meat: ['vec3(.390,.182,.160)', 'vec3(.530,.298,.262)', 'vec3(.650,.548,.540)', 'vec3(.735,.668,.590)', '.74,1.05'],   // pale pink under a thin silvery skin [054e, after Jessie's video]
    prof: [[-.5, .60, .55, 1.05], [-.32, .79, .64, 1.01], [-.14, .80, .68, .98], [0, 1.0, .73, 1.01], [.14, 1.19, .78, 1.02], [.32, 1.06, .75, 1.01], [.45, .70, .60, .98], [.5, .42, .40, .97]],
    live(api) {
      /* it goes a short way and stays long. Now and then it creeps on while it eats [S: RABBITS.md 5] */
      const old = wildWander110; wildWander110 = function (e, sp, dt) {
        if (!both(e) || e.act111) return old.apply(this, arguments); const N = wildNav110(e); if (!(e.creep16 > 0) && N.idle > 0 && !N.r16) { N.r16 = 1; N.idle = 5 + Math.random() * 14; } if (!(N.idle > 0)) { if (N.r16) { N.r16 = 0; e.creep16 = Math.random() < .45 ? 6 + Math.random() * 8 : 0; } } if (e.creep16 > 0) e.creep16 = Math.max(0, e.creep16 - dt);
        return old.call(this, e, e.creep16 > 0 ? .30 : Math.min(sp, 1.25), dt); };
      /* the hare is skinned as the rabbit is, and carried like it */
      { const old = skinPlan111; skinPlan111 = function (e) { return e && e.type === 'hare72' && e.carcass72 ? SKINSTEPS111.rabbit : old.apply(this, arguments); }; }
      { const old = canDrag72; canDrag72 = function (e) { return old.apply(this, arguments) || !!(e && e.type === 'hare72' && !e.dead && (asleep72(e) || e.carcass72 || e.hold72) && !CARRY72.e && !BODY63.carry && !BODY63.phase && Math.hypot(e.x - P.x, e.z - P.z) < 2.6); }; }
      /* carried by the hind legs, head down, at your right side */
      { const old = dragTick72; dragTick72 = function () { const r = old.apply(this, arguments), e = CARRY72.e; if (e && both(e)) { const c = Math.cos(P.yaw), s = Math.sin(P.yaw); e.x = P.x + c * .34 - s * .10; e.z = P.z - s * .34 - c * .10; e.y = P.y + .72; e.yaw = P.yaw + .5; } return r; }; }
    }
  });
}
/* ===================== [RABBITS AND DUNE HARES v1.14.72] END ===================== */
