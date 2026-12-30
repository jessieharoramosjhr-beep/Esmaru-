/* ===================== [THE BLACK BULL v1.14.70] BEGIN ===================== */
/* BULL16 (30 Dec 2026, work sheet 92). Jessie: "start working on the bulls that we have in the game. You should be able to see information about them in the briefs, but also do your own research."
   What: the huge black wild bull of the briefs (aurochs72), after the real aurochs: 1.75 m at the shoulder, high in front and light behind, long straight face, horns of 70 cm out, forward and in, black with a pale line down the
   back and a pale ring round the muzzle [S: docs/animals/BULLS.md 2]. Same bones, same fur and same programs as the goat (HERD16, 055zzzzzzzx); only its own files, measures and ways stand here.
   Its temper: it is not looking for a fight. It eats, looks up, and lets you be. Come nearer than nine metres and it warns, as bulls do: broadside with the back arched, then head down, pawing the ground. Stop and back away
   and it lets you go; come on, or turn and run close to it, and it charges [S: BULLS.md 3]. The last metres of a charge are a straight line: it can't turn, you can. Who is caught is thrown, once: then it goes [G].
   It keeps away from horses and minds nobody who works among them or sits on one, unless it is hurt or somebody walks right up to it (the wild horses are won by standing still for minutes).
   How it is made: tools/animals/bull (README.md there). The hand-built aurochs of 011, 012 and 054f is gone. Costs as the goat: 15,500 triangles near, 4,000 further off, 930 far away. */
const BULL16 = window.BULL16 = HERD16({
  id: 'bull16', name: 'aurochs', type: 'aurochs72', file: 'bull', kinds: ['bull', 'cow', 'calf'], far: 1.8,
  /* two hair colours, the dark marking, pale hair, patches (none); how strong dark, pale and rust stand (tools/animals/bull/fur.py has the same numbers). Bulls black, cows and calves chestnut [S: BULLS.md 2] */
  coats: { black: [[.078, .066, .061], [.155, .114, .088], [.050, .045, .044], [.63, .565, .46], [0, 0, 0], .85, .90, 1, 0, 1, 0], chestnut: [[.165, .080, .045], [.36, .19, .105], [.060, .036, .028], [.70, .60, .46], [0, 0, 0], .80, .90, .8, 0, 1, 0] },
  skin: [[.215, .198, .195], [.215, .198, .195]], iris: [[.10, .058, .036], [.22, .125, .070]], pupil: .27, lev: .8353, horn: [.92, 1.6, 1],
  toe: .040, duty: [.68, .04], swing: .70, fall: .62, axis: .5875, lay: .134, layb: .035, press: .025, jaw: .115, flex: .50, fallen: [-.25, -.11], eat: -.40, reach: -2.7, tug: 4.4, lip: [0, -.190, -.152], arch: .26,   // a fore foot is down 67 % of the walk [S: BULLS.md 4]
  neck: { run: [-.34, .14], trot: [-.16, .02], walk: [-.13, -.04], see: [.16, .10], lie: [-.06, -.06], still: [-.05, 0], threat: [-.78, -.34] },
  tail: (G, down, run, see, go) => down ? 0 : run ? -.95 : G.th > .3 ? -.22 : go ? -.06 : 0,
  /* the tail hangs, swings with the walk and lashes at flies; the dewlap hangs straight whatever the neck does */
  hangs(G, t, set, o, b, w, ph, sway) {
    const u = 1 - G.tw, a = G.tw > 0 ? Math.min(1, u * 5) * Math.min(1, G.tw * 3) : 0, sw = Math.sin(u * 6.283) * a * .9, lag = Math.sin(u * 6.283 - 1.0) * a * .8, side = sw + Math.sin(t * .6 + G.s) * .05 + w * Math.sin(ph) * .10, up = G.tail - Math.abs(sw) * .25 - G.back * 1.35;
    set(o, b.tail, b.pelvis, 0, up, side + G.lie * .35 - sway); set(o, b.tailtip, b.tail, 0, up * .30 - G.lie * .3, lag + w * Math.sin(ph - .9) * .12);
    const n = G.N * (1 - G.g) + G.ng * G.g; set(o, b.beard, b.neck1, G.beard * .22, cl16(-n * .20, -.35, .5), w * Math.sin(ph * 2 + 1) * .05 + G.beard * .15);
  },
  chew: [1.08, 1.05], breath: [.42, 1.4], rate: .78,   // the cud at about 65 a minute, grass at about 60 [S: BULLS.md 4]
  /* the loudness of audio/fauna/cattle-low.mp3, ten a second; it is played at .78 */
  cry: [[0, 0, .01, .01, .01, .01, .03, .05, .06, .08, .09, .11, .11, .39, .44, .59, .61, .76, .91, 1, .97, .83, .43, .01, 0], [0, 0, .39, .59, .76, 1, .97, .43, 0]],
  where: `float axis(float z){return .532+.045*smoothstep(-.05,-.22,z)+.008*smoothstep(.1,.3,z);}
float isNeck(vec3 q){return smoothstep(-.01,.03,-q.z-.435+.25*q.y);}
float isLeg(vec3 q){return (1.-isNeck(q))*smoothstep(.40,.365,q.y)*smoothstep(.02,.03,abs(q.x));}
float isEar(vec3 q){return step(.068,abs(q.x))*step(.650,q.y)*step(q.y,.722)*step(-.535,q.z)*step(q.z,-.476);}
float isHead(vec3 q){return step(-.045,(q.y-.728)*.30+(-q.z-.50)*.95);}
`, cut: ['.46', '.222', '.262', '.226', '.270', '.266'],
  young: e => !!e.young111,
  who: (e, h, h2, kid) => ({ coat: kid || e.cow16 ? 'chestnut' : 'black', kind: kid ? 2 : e.cow16 ? 1 : 0 }),
  size: (G, J) => (G.kid ? 1.02 / J.withers.calf : G.kind === 1 ? 2.17 : 2.40 + .018 * G.s) * (G.e.sz111 || 1),
  /* on its back, the lower legs off, cut down the legs and the belly, one side peeled and then the other; the head stays as it is until the neck is bare */
  knife(C, S_, G, sk, sm_, rp, es) {
    const l = C.sideL || 0, r = C.sideR || 0, gut = C.gut || 0; sk[0] = l; sk[1] = r; sk[2] = 9; sk[3] = (l + r) / 2; rp[3] = l + r < .3 ? -(C.legs || 0) : 0; sm_[0] = (C.spread || 0) > .4 || gut > 0 ? 1 : 0; sm_[1] = (C.ring || 0) >= 1 ? 1 : 0; sm_[3] = C.belly || 0;
  },
  under: true, O: { len: .76, girth: .13, belly: .54, leg: .44, legR: .032, neck: .20, neckR: .085, head: .25, headR: .065, flap16: 1, fine16: 1 }, real: { len: 1.79, girth: .31, belly: 1.27, leg: 1.03, legR: .075, neck: .47, neckR: .20, head: .59, headR: .15 }, flesh: 'bull', meat: ['vec3(.150,.032,.030)', 'vec3(.270,.066,.058)', 'vec3(.54,.47,.46)', 'vec3(.74,.655,.49)', '.45,.72'],   // cream fat over dark red, silver between [Reference Art brief]
  prof: [[-.5, .45, .60, 1.03], [-.41, .88, 1.30, 1.06], [-.30, 1.20, 1.46, 1.067], [-.15, 1.03, 1.42, 1.036], [0, 1.07, 1.24, .99], [.12, 1.08, 1.20, .98], [.20, 1.18, 1.18, .985], [.28, 1.30, 1.17, 1.0], [.36, 1.22, 1.15, 1.0], [.43, 1.05, 1.0, 1.0], [.5, .6, .72, 1.02]],
  /* a hoof of eight hundred kilos coming down: heard, and felt when it is near */
  lands(G, q, g, v, sc) {
    if (g < 1) return; const d = Math.hypot(P.x - q.x, P.z - q.z); if (d > 34) return; const k = g === 2 ? 1 : .5; effect112('stepHoof', { level: .85 * k, rate: .62, cooldown: .05, key: 'bull16hoof' }, G.e);
    if (g === 2 && d < 11 && !S.reduce) BR119.shake = Math.max(BR119.shake, .20 * (1 - d / 11)); if (d < 22) burstCol(q.x, q.y + .05, q.z, EARTH16(q), g === 2 ? 3 : 1, 1.5);
  },
  paws(G, q, s, c, sc, u) {
    if (G.t - G.px < .045 && G.t >= G.px) return; const first = u < .52, d = Math.hypot(P.x - q.x, P.z - q.z); G.px = G.t; if (d > 40) return; const C = EARTH16(q); if (first) effect112(C === SAND16 ? 'stepSand' : 'stepGravel', { level: 1, rate: .62, cooldown: .3, key: 'bull16paw' }, G.e);
    for (let i = 0; i < 2; i++) parts.push({ x: q.x, y: q.y + .05, z: q.z, vx: s * (2 + Math.random() * 2) + (Math.random() - .5), vy: 1.6 + Math.random() * 1.8, vz: c * (2 + Math.random() * 2) + (Math.random() - .5), life: .5 + Math.random() * .35, c: C, s: .05 + Math.random() * .07 });
  },
  live(api, all) {
    { const old = voice111; voice111 = function (e, n) { const r = old.apply(this, arguments); if (r && e && e.type === 'aurochs72' && n === 'cattle-low') api.cry(e, false); return r; }; }
    const NEAR = 9, FAR = 13.5, TOO = 4.6, blow = (e, l) => effect112('horseBreath', { level: l, rate: .62, cooldown: .5, key: 'bull16blow' }, e), stop = e => { e.dirx = e.dirz = e.wantSp = 0; e.graze72 = 0; e.lie16 = 0; };
    const go = (e, T, s) => { T.s = s; T.t = 0; e.state = s === 'charge' ? 'charge' : 'wander'; if (s !== 'charge') T.line = 0; };
    /* somebody who knows says what to do. One of the islanders says it in Keilan, in words they already have */
    const say = (e, k) => { const T = e.bull16; if (T.said & k) return; T.said |= k; let who = null, b = 18; for (const v of villagers()) { if (v.dead || v.hidden || v.ko72 || v.v && v.v.sleeping) continue; const d = Math.hypot(v.x - P.x, v.z - P.z); if (d < b) { b = d; who = v; } } if (!who) return;
      const kei = (tongueOf72(who)?.keilan || 0) >= 60; npcSay(who, k === 1 ? kei ? keilanLine72(WARN16) : 'That’s a bull. Don’t run. Go back from him, slowly.' : k === 2 ? 'Get something between you and him! He’s turning round!' : 'He’s letting you go. Keep walking.', 3600); };
    /* somebody with horses round them is no stranger to him: he keeps away from a herd, and minds nobody in it who does not come right up to him (work sheet 91: a horse is won standing still, for minutes) */
    const herd = () => { if (P.riding) return true; const W = HH.wild16; if (W && W.LEAD && W.LEAD.h) return true; const L = typeof WILD !== 'undefined' && WILD.list; if (L) for (let i = 0; i < L.length; i++) { const h = L[i]; if (!h.dead && Math.abs(h.x - P.x) < 16 && Math.abs(h.z - P.z) < 16) return true; } return false; };
    const old = brain72; brain72 = function (e, dt) {
      if (!e || e.type !== 'aurochs72' || e.carcass72 || e.bull16 === 0) return old.apply(this, arguments);
      const T = e.bull16 || (e.bull16 = { s: '', t: 0, line: 0, n: 0, d: 99, away: 0, see: 0, sees: false, quiet: 0, said: 0, side: 1, lx: 0, lz: 0, rest: 0, hurt: 0, turf: 0, bare: false, herd: false, mad: 0 }), f = FAUNA72.aurochs72, dx = P.x - e.x, dz = P.z - e.z, d = Math.hypot(dx, dz) || .01, G = all.get(e);
      /* a blow that throws a rabbit does not lift eight hundred kilos */
      if (e.hurt > T.hurt) { if (e.vy > 0) e.vy = 0; e.vx *= .12; e.vz *= .12; } T.hurt = e.hurt || 0;
      /* does it know somebody is there: a crouching one only close by or seen, nobody through a wall */
      if ((T.see -= dt) <= 0) { T.see = .25; const hid = CB.crouch && !P.sprint && !sawPlayer72(e); T.sees = !P.dead && !IN.on && Math.abs(P.y - e.y) < 5 && d < (hid ? 3.2 : FAR) && lawLOS(e.x, e.y + 1.4, e.z, P.x, P.y + 1.2, P.z); T.away = (d - T.d) / .25; T.d = d; T.herd = d < 60 && herd(); }
      T.quiet = Math.max(0, T.quiet - dt); T.mad = Math.max(0, T.mad - dt); if (T.s !== '') { e.t = (e.t || 0) + dt; if (e.hurt > 0) e.hurt -= dt; e.atkCd = Math.max(0, (e.atkCd || 0) - dt); if (d > 90) { e.dead = true; return; } }
      if (e.hurt > 0 && T.s !== 'charge' && T.s !== 'over' && !P.dead && d < 40) { go(e, T, 'charge'); T.n = 0; T.mad = 14; }
      const ran = Math.hypot(P.vx || 0, P.vz || 0) > 5.5; T.t += dt; e.look16 = T.s && T.s !== 'charge' && T.s !== 'over' ? P : null; e.threat16 = T.s === 'side' ? .55 : T.s === 'paw' ? 1 : 0; e.paw16 = T.s === 'paw' && T.t > .5 ? 1 : 0;
      if (T.s === '') {
        if (T.herd && d < 26 && d > TOO && !e.calm72 && !(e.bait72 || e.herd81)) { e.lie16 = 0; e.graze72 = 0; steer(e, e.x - dx, e.z - dz, f.speed * .3, dt); return; }
        if (T.sees && !e.calm72 && (d < NEAR || T.quiet <= 0) && (!T.herd || d < TOO)) { go(e, T, 'look'); stop(e); return; }
        /* undisturbed: it grazes and wanders as before, and lies down to chew */
        if (G && !(e.bait72 || e.herd81)) { if (e.lie16 > 0) { e.lie16 = d < 6 && !e.calm72 ? 0 : Math.max(0, e.lie16 - dt); e.dirx = e.dirz = e.wantSp = 0; e.graze72 = 0; if (e.lie16 > 0) { if (d > 90) e.dead = true; return; } }
          if (G.lie > .12) { e.dirx = e.dirz = e.wantSp = 0; return; }
          if (G.v < .05 && !(e.graze72 > 0) && (T.rest += dt) > 2) { T.rest = 0; const h = gameHour(), night = h < 6 || h > 20.5; if (Math.random() < (night ? .5 : .10)) e.lie16 = 60 + Math.random() * 140; } }
        const c = e.calm72; e.calm72 = 1; const r = old.apply(this, arguments); e.calm72 = c;
        if ((T.turf -= dt) <= 0) { T.turf = 1.5; T.bare = /Sand|Water|Stone|Gravel|Wood/.test(materialSound112(e.x, e.y, e.z, false)); } if (T.bare && !e.bait72) e.graze72 = 0; return r;   // nothing to eat on sand and rock   // the old temper charged whoever came within six metres
      }
      if (T.s === 'look') {   /* the head goes up and it stands; nothing more, unless you come on */
        stop(e); if (d < NEAR && T.sees && T.t > .6 || d < TOO) { go(e, T, 'side'); T.side = dx * Math.cos(e.yaw) - dz * Math.sin(e.yaw) > 0 ? 1 : -1; voice111(e, 'cattle-low', { range: 70, vol: .85, rate: .74 }); say(e, 1); return; }
        if (T.t > 7 || !T.sees && T.t > 3) { go(e, T, ''); T.quiet = 14; } return;
      }
      if (T.s === 'side') {   /* broadside, the back arched: look how big I am */
        stop(e); faceTo(e, dz * T.side, -dx * T.side, 2.2, dt); if (d > NEAR + 2.5) return go(e, T, 'let'); if (d < TOO && T.t > (ran || T.away < -.3 ? .7 : 2.4) || ran && d < 7 && T.t > .5) return go(e, T, 'charge');   /* who only stands there gets time to think */ if (T.t > 2.8) { go(e, T, 'paw'); blow(e, .9); } return;
      }
      if (T.s === 'paw') {   /* head down, the ground flies. As long as you go back, it goes on waiting */
        stop(e); faceTo(e, dx, dz, 2.6, dt); if (T.away > .25) T.t = Math.min(T.t, 2.2); if (d > NEAR + 1) { say(e, 4); return go(e, T, 'let'); } if (d < TOO || ran && d < 8 || T.t > 4.4) { go(e, T, 'charge'); T.n = 0; blow(e, 1); } return;
      }
      /* you are down, and that was all he wanted. He turns his back and goes: nobody is gored twice who does not come after him [G] */
      if (T.s === 'off') { e.graze72 = 0; e.lie16 = 0; steer(e, e.x - dx, e.z - dz, f.speed * (T.t < 3 ? .75 : .4), dt); if (T.t > 1.5) say(e, 4); if (d > 24 || T.t > 14) { go(e, T, ''); T.quiet = 45; } return; }
      if (T.s === 'let') { stop(e); if (d < NEAR - 1.5 && T.t > 1) return go(e, T, 'side'); if (T.t > 4.5) { go(e, T, ''); T.quiet = 20; } return; }
      if (T.s === 'charge') {
        if (P.dead || d > 26 || T.t > 7 || IN.on || P.riding && T.mad <= 0) { go(e, T, 'let'); return; }
        e.graze72 = 0; e.lie16 = 0; if (T.t < .28) { e.dirx = e.dirz = e.wantSp = 0; faceTo(e, dx, dz, 7, dt); return; }   // it drops onto its hocks and goes
        if (!T.line && d < 4.4 && T.t > .5) { T.line = 1; const l = 1 / d; T.lx = dx * l; T.lz = dz * l; } const sp = f.speed * 1.45 * Math.min(1, .35 + (T.t - .28) * .9);
        if (T.line) { e.dirx = T.lx; e.dirz = T.lz; e.wantSp = sp; } else steer(e, P.x, P.z, sp, dt);
        const s = Math.sin(e.yaw), c = Math.cos(e.yaw), hx = e.x - s * 1.35 - P.x, hz = e.z - c * 1.35 - P.z;   // the horns are well in front of its middle
        if ((Math.hypot(hx, hz) < 1.05 || d < 1.25) && Math.abs(P.y - e.y) < 1.7 && e.atkCd <= 0 && Math.hypot(e.vx, e.vz) > 1.2 && lawLOS(e.x, e.y + .9, e.z, P.x, P.y + .8, P.z)) {
          e.atkCd = 1.3; e.toss16 = api.clock != null ? api.clock : performance.now(); damagePlayer(HORN16, 'Black aurochs', e.x, e.z); if (!P.riding) { P.vy = 8 * launchScale1145; P.vx -= s * 5; P.vz -= c * 5; } T.n = 9; say(e, 2); T.lx = -s; T.lz = -c; go(e, T, 'over'); if (!S.reduce) BR119.shake = Math.max(BR119.shake, .9); return; }
        if (T.line && (dx * T.lx + dz * T.lz < -1.2)) { T.n++; if (T.n === 1) say(e, 2); go(e, T, 'over'); } return;
      }
      if (T.s === 'over') {   /* past you: it needs its length and more to stop, then wheels round. Three times at most, then it has made its point */
        if (T.t < 1.0) { e.dirx = T.lx; e.dirz = T.lz; e.wantSp = f.speed * 1.3 * (1 - T.t * .75); return; } stop(e); faceTo(e, dx, dz, 2.4, dt);
        if (T.t > 2.4) { if (T.n > 8) { go(e, T, 'off'); return; } if (T.n < 3 && d < 14 && T.sees && !P.dead && T.away < .8) { go(e, T, 'charge'); blow(e, .9); } else go(e, T, 'let'); } return;
      }
      go(e, T, '');
    };
  }
});
const HORN16 = 45;   // he has warned three times by then: eight hundred kilos behind two horns is no bite [BULLS.md 3]
const SAND16 = [.12, .115, .11], SOIL16 = [.25, .19, .135], WARN16 = { id: 'bull16', k: 'Urasken. Tesa tavu.', en: 'The black bull. Wait here.' };
/* what flies up from under a hoof: black sand, or earth */
function EARTH16(q) { return materialSound112(q.x, q.y, q.z, false) === 'stepSand' ? SAND16 : SOIL16; }
/* ===================== [THE BLACK BULL v1.14.70] END ===================== */
