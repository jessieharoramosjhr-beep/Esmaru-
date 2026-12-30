/* ===================== [THE ASH WOLF v1.14.73] BEGIN ===================== */
/* WOLF16 (30 Dec 2026, work sheet 95). Jessie: "Make new models for the bunnies, for the deers, and what else do you see in the game? I think the wolves."; "then you can start the wolf."
   What: the ash wolf of the briefs, "grey, long legged, pack of three": 66 cm at the shoulder, between the African golden wolf and the grey wolf. Banded grey with a dark saddle, pale cheeks, throat, belly and inner legs, tawny legs and nose,
   a white tip to the tail as the Falklands wolf had, amber eyes [S/G: docs/animals/WOLVES.md; an island race of its own is the game's]. Same bones, same fur and same programs as the goat (HERD16, 055zzzzzzzx); only its own files, measures and ways stand here.
   How it moves [WOLVES.md]: a walk, a long trot that eats up the ground, a gallop. Head level with the back; ears up when it listens, flat when it threatens or flees; the tail hangs, stands when it is sure of itself, goes between the legs when it is not.
   How it lives: by day the pack lies hidden, and if somebody comes it gets up, looks and is gone: wolves flee from people [S]. By night it travels in a line, howls, one after the other, chases what runs and eats together.
   And people at night: it does not rush in as it did. It looks. If it dares, it goes round you, one always behind your back, and tests you: who runs is hunted, who shows them their back is bitten from behind, who stands, turns to them and
   keeps looking at them is left alone before long, sooner with fire or company, at once when one of them is hurt badly [S for the order watch, approach, single out, and for prey that stands its ground; the numbers are the game's, G].
   How it is made: tools/animals/wolf. The hand-built wolf of 011, 012 and 054f is gone. Costs as the goat. */
{
  const mx = Math.max, mn = Math.min, st = (a, b, v) => { v = mx(0, mn(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
  const HOWL16 = [.64,.72,.93,.81,.93,.79,.89,.78,.84,.83,.85,.92,1.00,.88,.84,.83,.76,.80,.74,.65,.61,.44,.46,.42,.39,.34,.44,.40,.37,.38,.37,.39,.40,.45,.53,.67,.70,.68,.68,.69,.67,.69,.70,.70,.67,.65,.80,.68,.62,.59,.58,.61,.61,.61,.59,.73,.69,.67,.65,.65,.60,.59,.55,.55,.60,.68,.66,.59,.67,.53,.66,.61,.69,.72,.41,.39,.44,.49,.45,.46];
  const WOLF16 = window.WOLF16 = HERD16({
    id: 'wolf16', name: 'wolf', type: 'wolf72', file: 'wolf', kinds: ['dog', 'she', 'cub'], far: 1.15,
    /* two hair colours, the dark marking, pale hair, patches (none); how strong dark, pale and rust stand (tools/animals/wolf/fur.py has the same numbers). Ash; tawnier; darker */
    coats: { ash: [[.250, .212, .166], [.510, .452, .368], [.066, .053, .043], [.740, .690, .595], [0, 0, 0], .82, .90, .90, 0, 1, 0], tawny: [[.270, .222, .166], [.530, .460, .358], [.072, .056, .044], [.750, .695, .590], [0, 0, 0], .75, .90, 1.0, 0, 1, 0],
      dusk: [[.188, .160, .128], [.410, .362, .295], [.052, .043, .037], [.665, .615, .525], [0, 0, 0], .88, .86, .80, 0, 1, 0], cub: [[.200, .168, .135], [.400, .335, .262], [.060, .050, .044], [.62, .57, .49], [0, 0, 0], .70, .75, .80, 0, 1, 0] },
    skin: [[.100, .090, .088], [.100, .090, .088]], iris: [[.36, .215, .065], [.70, .49, .19]], pupil: -.34, lev: 0, horn: [.5, .30, .55],
    toe: .028, duty: [.65, .07], swing: .46, gaits: [1.35, 1.08, 4.7, 3.9], lam: 2.55, hi: [.045, .075, .11, .85], cud: 0, mud: 1.2,
    fall: .42, axis: .560, lay: .098, press: .02, jaw: .150, squint: .24, flex: 1.15, drop: .515, eat: -.42, reach: -2.3, dip: [.10, .09, .16], tug: 5.8, lip: [0, -.126, -.215], arch: .10,
    neck: { run: [-.34, .16], trot: [-.32, .12], walk: [-.26, .08], see: [-.04, .04], lie: [-.10, -.02], still: [-.24, .06], threat: [-.62, .20], howl: [.55, 1.02] },
    foldF: [.02, .05, 1.48, 1.42, .35, .20, .02], foldH: [.55, -.38, 1.27, .95, .35, 0, .10],
    /* hanging; level in a run; up when it is sure of itself; between the legs when it is not */
    tail: (G, down, run, see, go) => down ? .10 : G.e.meek16 ? .42 : G.e.state === 'charge' ? -1.15 : run || G.v > 4 ? -1.0 : G.th > .3 ? -1.25 : see ? -.45 : go ? -.18 : 0,
    hangs(G, t, set, o, b, w, ph, sway) {
      const wag = G.e.pet111 && G.v < .3 ? Math.sin(t * 9) * .35 : Math.sin(t * .9 + G.s) * .05 * (1 - w) + w * Math.sin(ph) * .10, up = G.tail; set(o, b.tail, b.pelvis, wag + sway, up, G.lie * .5); set(o, b.tailtip, b.tail, wag * 1.2, up * (up < 0 ? .10 : .55) - G.lie * .25, w * Math.sin(ph - .9) * .10 + G.lie * .4); set(o, b.beard, b.neck1, 0, 0, 0); },
    chew: [1.6, 1.9], breath: [.32, 2.9], cry: [HOWL16, HOWL16],
    /* teeth: it snarls when it threatens, snaps when it bites */
    gape: G => { const z = G.e.snap16 ? (G.now - G.e.snap16) / 1000 : 9; return mx(G.th > .2 ? .17 * G.th + .02 * Math.sin(G.t * 17) * G.th : 0, z < .34 ? .55 * Math.sin(z / .34 * Math.PI) : 0); },
    ears(G, t, set, o, b) {
      const fl = mx(G.th * .95, G.e.meek16 ? .9 : 0, G.side ? .3 * G.roll : 0), run = G.gait === 2 ? .45 : 0;
      for (let k = 0; k < 2; k++) { const s = k ? -1 : 1, q = k ? 'L' : 'R', a = G.ear[k], bk = -.10 * a + run + fl * .85, j = G.v > .4 ? Math.sin(G.ph * 12.566 + k) * .03 : 0; set(o, b['ear' + q], b.head, s * (.28 * a - .55 * fl - .25 * run), bk + j, -s * (.05 + .45 * fl + .10 * run)); set(o, b['eartip' + q], b['ear' + q], 0, .04 + .10 * fl + j * 1.3, -s * .08 * fl); }
    },
    where: `float axis(float z){return .538+.030*smoothstep(0.,.25,z);}
float isNeck(vec3 q){return smoothstep(-.01,.03,(-q.z-.278)*.8+(q.y-.600)*.5);}
float isLeg(vec3 q){return (1.-isNeck(q))*smoothstep(.400,.365,q.y)*smoothstep(.02,.03,abs(q.x));}
float isEar(vec3 q){vec3 p=q-vec3(0.,-.02,.03)*uKd;return step(.022,abs(p.x))*step(.852,p.y)*step(.385,-p.z)*step(-p.z,.505);}
float isHead(vec3 q){return 0.;}
`, cut: ['.40', '.165', '.215', '.170', '.225', '.205'], cased: true,
    young: e => !!e.young111,
    who: (e, h, h2, kid) => ({ coat: kid ? 'cub' : h2 < .45 ? 'ash' : h2 < .75 ? 'tawny' : 'dusk', kind: kid ? 2 : (e.she16 != null ? e.she16 : h < .5) ? 1 : 0 }),
    size: G => (G.kid ? .94 * (G.e.sz111 || 1) : .94 + .010 * G.s) * (G.kid ? 1 : G.e.sz111 || 1), ps: [1, 1 / .96, 1 / .453],
    /* case skinning, as trappers do it (054f): round the hind feet and from heel to heel, then the hide is drawn off toward the head like a sleeve */
    knife(C, S_, G, sk, sm_, rp, es) { const z = es((C.case || 0) * .8 + (C.fore || 0) * .2); sk[2] = z > 0 ? .45 - .82 * z : 9; sk[3] = C.fore || 0; sm_[0] = C.head || 0; rp[3] = C.ring || 0; },
    O: { len: .74, girth: .100, belly: .54, leg: .39, legR: .018, neck: .26, neckR: .070, head: .25, headR: .060, flap16: 1 }, real: { len: .70, girth: .094, belly: .51, leg: .37, legR: .017, neck: .24, neckR: .066, head: .235, headR: .056 },
    flesh: 'goat', meat: ['vec3(.250,.052,.046)', 'vec3(.400,.130,.108)', 'vec3(.60,.47,.48)', 'vec3(.74,.67,.56)', '.80,1.10'],
    prof: [[-.5, .30, .45, 1.0], [-.40, .67, 1.30, .998], [-.32, .80, 1.55, .995], [-.155, .95, 1.60, .989], [-.054, .965, 1.49, .999], [.06, .945, 1.38, 1.018], [.176, .90, 1.27, 1.040], [.297, .86, 1.20, 1.060], [.405, .80, 1.07, 1.070], [.48, .62, .81, 1.076], [.5, .34, .46, 1.09]],
    live(api, all) {
      const f = FAUNA72.wolf72, is = e => !!e && e.type === 'wolf72', able = o => is(o) && !o.dead && !o.carcass72 && !o.ko72 && !o.down72 && !o.hold72 && !o.drag72 && !o.onHorse72, dark = () => { const h = gameHour(); return h >= 19 || h < 5.5; };
      const torch = () => { const h = held(); return !!h && /torch|lantern/.test(h.id || '') && !(typeof TORCH16 !== 'undefined' && TORCH16.dark()); };   // a burning one in the hand
      const stand = e => { e.dirx = e.dirz = e.wantSp = 0; e.graze72 = 0; }, hyp = Math.hypot, rnd = Math.random;
      /* whoever flees from a wolf flees from the wolf, not from you */
      { const old = wildFlee110; wildFlee110 = function (e, tx, tz, sp, dt) { const h = e && e.hunted16; if (h) { if (e.t16h > api.now16 && !h.dead) return old.call(this, e, h.x, h.z, sp, dt); e.hunted16 = null; } return old.apply(this, arguments); }; } api.now16 = 0; HH.on('tick:filter', (r, dt) => { api.now16 += dt; return r; }, { id: 'tick@wolf16', owner: 'claudeB' });
      /* ---- the pack: up to six that keep together. m: '' its own life, look, ring (round you), off (gone). nerve: how sure of itself it is */
      const make = () => ({ L: [], m: '', t: 0, nerve: 0, quiet: 0, seen: 0, a: rnd() * 6.28, turn: rnd() < .5 ? 1 : -1, go: null, gt: 0, next: 3, howl: 25 + rnd() * 60, sing: 0, prey: null, pt: 0, tired: 0, look: 0, food: null, rest: 0, wait: 0, d: 99, said: 0, mates: 0 });
      const join = e => { let K = null, b = 38; for (let i = 0; i < ents.length; i++) { const o = ents[i]; if (o === e || !able(o) || !o.wolf16) continue; const d = hyp(o.x - e.x, o.z - e.z); if (d < b && o.wolf16.K.L.length < 6) { b = d; K = o.wolf16.K; } } if (!K) K = make(); K.L.push(e); return e.wolf16 = { K, d: 99, chk: rnd() * .25, sees: false, hit: 0, back: 0, sing: -1, side: rnd() < .5 ? -1 : 1 }; };
      const to = (K, m) => { K.m = m; K.t = 0; K.go = null; K.next = 2.2 + rnd() * 1.5; K.sing = 0; for (let i = 0; i < K.L.length; i++) K.L[i].wolf16.sing = -1; }, say = (K, k, s, kei) => { if (K.said & k) return; K.said |= k; let who = null, b = 16; for (const v of villagers()) { if (v.dead || v.hidden || v.ko72 || v.v && v.v.sleeping) continue; const d = hyp(v.x - P.x, v.z - P.z); if (d < b) { b = d; who = v; } } if (who) npcSay(who, s, 3600); };
      const howl = (e, lead) => { e.howl16 = 7.6; api.cry(e, false); if (lead) effect112('wolf', { level: 1, range: 130, cooldown: 6, key: 'wolf16howl' }, e); };
      const growl = e => voice111(e, 'cat-growl', { range: 34, vol: .9, rate: .52 });   // a real growl, an octave lower: there is no recording of a wolf's yet
      /* what the pack thinks, once a step, by the one that leads */
      function think(K, dt) {
        const L = K.L, a = L[0], night = dark(), n = L.length; K.t += dt; K.quiet = mx(0, K.quiet - dt); K.seen = mx(0, K.seen - dt); let d = 99; for (let i = 0; i < n; i++) d = mn(d, L[i].wolf16.d); K.d = d;
        const fire = !!(lit72(a) || litAt(P.x, P.y, P.z) || torch()), v = hyp(P.vx || 0, P.vz || 0), run = v > 4.6; K.fire = fire;
        if (K.m === '') {
          if (K.seen > 0 && d < (night ? 24 : 26) && (K.quiet <= 0 || d < 9) && !P.dead) { to(K, 'look'); K.nerve = night ? 34 + 13 * mn(4, n) + (P.hp < 45 ? 18 : 0) + (K.food ? 12 : 0) + rnd() * 14 - (K.quiet > 0 ? 45 : 0) : 0; K.prey = null; return; }
          if ((K.look -= dt) <= 0) { K.look = 1; const c = night && !lit72(a) ? nearestCarrion72(a, 32) : null; K.food = c && hyp(c.x - P.x, c.z - P.z) > 5 ? c : null; }
          if (night) {
            K.tired = mx(0, K.tired - dt); if (!K.food && !K.prey && !K.sing && K.tired <= 0 && K.look > .9) { const q = nearestPrey72(a, 26); if (q && q.def && (q.def.h || 0) > .3) { K.prey = q; K.pt = 0; q.lie16 = 0; } }
            if (K.prey) { K.pt += dt; const q = K.prey; if (q.dead || q.carcass72 || K.pt > 11 || hyp(q.x - a.x, q.z - a.z) > 44) { K.prey = null; K.tired = 25 + rnd() * 30; } else { q.hunted16 = a; q.t16h = api.now16 + 1; if (q.state !== 'charge') { q.state = 'flee'; q.stT = 2; } } }
            /* one begins, the others fall in; before a hunt, after a meal, or to find each other [S: WOLVES.md] */
            if (K.sing > 0) { K.sing -= dt; if (K.sing <= 0) K.sing = 0; } else if (!K.prey && (K.howl -= dt) <= 0) { K.howl = 90 + rnd() * 120; K.sing = 9.5; howl(a, true); for (let i = 1; i < n; i++) L[i].wolf16.sing = .7 + i * .8 + rnd() * .8; }
          } else { K.prey = null; K.sing = 0; }
          return;
        }
        const alone = K.mates < 2;
        if (K.m === 'look') { if (d < 6.5 || K.t > (night ? 2.6 : 1.7)) { if (!night || fire || P.riding || K.nerve < 45 || P.dead) to(K, 'off'); else { to(K, 'ring'); say(K, 1, 'Wolves. Stand still. Don’t run, and don’t show them your back.'); growl(a); } } return; }
        if (K.m === 'ring') {
          K.a += K.turn * dt * .30; if (rnd() < dt * .08) K.turn = -K.turn; let eye = 0; const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw); for (let i = 0; i < n; i++) { const o = L[i], W = o.wolf16; W.f = ((o.x - P.x) * fx + (o.z - P.z) * fz) / mx(.2, W.d); if (W.f > .55 && W.d < 12) eye = 1; }
          K.nerve += dt * (run ? 4 : eye ? -2.3 : .6) - dt * (fire ? 14 : 0) - dt * (alone ? 0 : 5) - dt * (K.t > 30 ? 2 : 0) - dt * (n < 2 ? 3 : 0);
          if (K.nerve < 32 || P.dead || P.riding || IN.on || K.seen <= 0 && K.t > 6 || !night) { say(K, 2, 'They’re going. Walk now. Don’t run yet.'); return to(K, 'off'); }
          if (d > 34) return to(K, '');
          /* one goes in: the one you have at your back, sooner when you run */
          if (K.go) { K.gt += dt; if (K.gt > 3.2 || !able(K.go) || K.go.wolf16.back > 0) { K.go = null; K.next = (run ? .7 : 2) + rnd() * 2; } }
          else if ((K.next -= dt * (run ? 2.2 : 1)) <= 0 && K.t > 1.5) { let b = run ? 2 : .15, w = null; for (let i = 0; i < n; i++) { const o = L[i], W = o.wolf16; if (o.young111 || W.back > 0 || W.d > 13) continue; if (W.f < b) { b = W.f; w = o; } } if (w) { K.go = w; K.gt = 0; growl(w); } else K.next = .6; }
          return;
        }
        if (K.m === 'off' && (d > 34 || K.t > 16)) { to(K, ''); K.quiet = 45 + rnd() * 40; }
      }
      const old = brain72; brain72 = function (e, dt) {
        if (!is(e) || e.pet111 || e.carcass72 || e.wolf16 === 0 || e.bait72 || e.act111 || e.herd81) return old.apply(this, arguments);
        const W = e.wolf16 || join(e), K = W.K, L = K.L, dx = P.x - e.x, dz = P.z - e.z, d = hyp(dx, dz) || .01;
        for (let i = L.length - 1; i >= 0; i--) { const o = L[i]; if (o === e || able(o)) continue; if (o.carcass72 || o.ko72 || o.hp <= 0) { K.nerve -= 60; if (K.m === '') to(K, 'off'); } if (K.go === o) K.go = null; L.splice(i, 1); }   // any of them, not only the one that leads
        if (L.indexOf(e) < 0) L.push(e); const rank = L.indexOf(e), night = dark();
        stand(e); e.t = (e.t || 0) + dt; if (e.hurt > 0) e.hurt -= dt; e.atkCd = mx(0, (e.atkCd || 0) - dt); e.meek16 = 0; e.threat16 = 0; e.look16 = null; if (e.howl16 > 0) e.howl16 = mx(0, e.howl16 - dt); if (d > 90) { e.dead = true; const i = L.indexOf(e); if (i >= 0) L.splice(i, 1); return; }
        W.d = d; W.back = mx(0, W.back - dt); if ((W.chk -= dt) <= 0) { W.chk = .3; const hid = CB.crouch && !P.sprint && !sawPlayer72(e); W.sees = !P.dead && !IN.on && Math.abs(P.y - e.y) < 6 && d < (hid ? 6 : 26) && lawLOS(e.x, e.y + .7, e.z, P.x, P.y + 1.2, P.z); if (rank === 0 && K.m !== '') { let c = 0; for (const v of villagers()) if (!v.dead && !v.hidden && !v.ko72 && hyp(v.x - P.x, v.z - P.z) < 9) c++; K.mates = c; } } if (W.sees) K.seen = 5;
        if (e.hurt > 0 && !(W.hit > 0)) { K.nerve -= 24; W.back = 1.6; if (K.m === '' || K.m === 'look') { K.nerve += night ? 80 : 0; to(K, night && K.nerve > 45 ? 'ring' : 'off'); } } W.hit = e.hurt || 0;
        if (rank === 0) think(K, dt); const G = all.get(e), up = !G || G.lie < .12, fast = f.speed;
        if (K.m !== '' || K.prey || K.food) { e.lie16 = 0; if (!up) return; }
        if (e.state !== 'flee' || K.m !== 'off') e.state = 'wander';
        if (K.m === 'look') { e.look16 = P; if (d < 14) faceTo(e, dx, dz, 2.5, dt); e.threat16 = night && K.t > 1 ? .35 : 0; return; }
        if (K.m === 'off') { if (d > 30) { e.look16 = P; return; } e.state = 'flee'; e.meek16 = K.nerve < 20 ? 1 : 0; wildFlee110(e, P.x, P.z, fast * (d < 14 ? 1.65 : 1.15), dt); return; }
        if (K.m === 'ring') {
          if (e.young111) { if (d < 16) wildFlee110(e, P.x, P.z, fast, dt); else e.look16 = P; return; }
          e.look16 = P;
          if (K.go === e && W.back <= 0) {   /* in, a bite, out again. Look at it and it thinks better of it */
            if (W.f > .62 && d < 5 && hyp(P.vx || 0, P.vz || 0) < 4.6) { W.back = 1.3; K.nerve -= 4; return; } e.state = 'charge'; steer(e, P.x, P.z, fast * 1.75, dt); if (d < 1.9 && !e.snap16t) { e.snap16 = api.clock != null ? api.clock : performance.now(); e.snap16t = 1; }
            if (d < 1.45 && Math.abs(P.y - e.y) < 1.5 && e.atkCd <= 0 && !P.dead && lawLOS(e.x, e.y + .6, e.z, P.x, P.y + .8, P.z)) { e.atkCd = 1.6; e.snap16t = 0; W.back = 1.9; K.nerve += 8; damagePlayer(f.bite, f.label, e.x, e.z); } return; }
          e.snap16t = 0; if (W.back > 0) { e.state = 'flee'; wildFlee110(e, P.x, P.z, fast * 1.25, dt); e.look16 = P; return; }
          const r = (K.fire ? 11 : W.f > .5 ? 7.6 : 5.8) + rank * .4, a = K.a + rank * 6.283 / mx(2, L.length), x = P.x + Math.cos(a) * r, z = P.z + Math.sin(a) * r, q = hyp(x - e.x, z - e.z); if (d < 4.4) { wildFlee110(e, P.x, P.z, fast * .9, dt); return; } if (q > 1.1) steer(e, x, z, q > 5 ? fast * 1.1 : 2.1, dt); else faceTo(e, dx, dz, 3.5, dt); e.threat16 = d < 9 ? .75 : .4; return;
        }
        /* ---- its own life */
        if (W.sing > 0 && (W.sing -= dt) <= 0) howl(e, false); if (e.howl16 > 0 || K.sing > 0) return;
        if (K.quiet > 0 && d < 17 && !K.food) { steer(e, e.x - dx, e.z - dz, 2.3, dt); return; }
        if (K.prey) { const q = K.prey, l = hyp(q.x - e.x, q.z - e.z), a = rank * 2.1; steer(e, q.x + (l > 5 ? Math.cos(a) * rank * 1.6 : 0), q.z + (l > 5 ? Math.sin(a) * rank * 1.6 : 0), 7.4 - mx(0, K.pt - 6) * .55, dt); if (l < 1.5) { e.snap16 = api.clock != null ? api.clock : performance.now(); q.hp = 0; makeCarcass72(q, null); if (q.carcass72) q.carcass72.q = 1; q.eatenBy72 = e; K.prey = null; K.food = null; K.look = 0; K.tired = 60; } return; }
        if (K.food) { const c = K.food; if (c.e && (c.e.dead || !c.e.carcass72 && !asleep72(c.e))) { K.food = null; return; } const a = rank * 6.283 / mx(3, L.length) + .6, x = c.x + Math.cos(a) * .95, z = c.z + Math.sin(a) * .95, l = hyp(x - e.x, z - e.z), near = hyp(c.x - e.x, c.z - e.z); if (l > .45 && near > .8) steer(e, x, z, l > 6 ? 3.2 : 1.3, dt); else { feed72(e, c, dt); faceTo(e, c.x - e.x, c.z - e.z, 5, dt); e.graze72 = .5; } return; }
        const A = L[0]; if (!night) {   /* by day they lie together, out of sight */
          if (rank && hyp(A.x - e.x, A.z - e.z) > 5) { e.lie16 = 0; if (up) steer(e, A.x + Math.cos(rank * 2.4) * 2.4, A.z + Math.sin(rank * 2.4) * 2.4, 1.4, dt); return; } if (d > 12) e.lie16 = 5; return; }
        e.lie16 = 0; if (!up) return; if (rank === 0) { if (K.rest > 0) { K.rest -= dt; return; }
          let b = null; for (let i = 1; i < L.length; i++) if (hyp(L[i].x - e.x, L[i].z - e.z) > 8) b = L[i]; if (!b) K.wait = 0; else if ((K.wait += dt) < 9) { e.look16 = b; return; }   // one is behind: it stops and looks back, for a while
          if (rnd() < dt * .012) K.rest = 4 + rnd() * 8; wildWander110(e, 2.3, dt); return; }
        /* in a line, each in the tracks of the one before [S: WOLVES.md] */
        const q = L[rank - 1], x = q.x + Math.sin(q.yaw || 0) * 1.9, z = q.z + Math.cos(q.yaw || 0) * 1.9, l = hyp(x - e.x, z - e.z); if (l > 1) steer(e, x, z, l > 9 ? 4.6 : l > 3 ? 2.9 : 2.0, dt); else if (A.wantSp > .5) steer(e, x, z, 1.2, dt);
      };
      /* they come as a pack; in summer now and then with a cub */
      { const old = faunaSpawn72; faunaSpawn72 = function () { const n = ents.length, r = old.apply(this, arguments); let a = null, c = 0; for (let i = n; i < ents.length; i++) if (is(ents[i])) { a = a || ents[i]; ents[i].she16 = c++ === 1; } if (a) { for (; c < 3; c++) { const g = rnd() * 6.28, p = wildSpot110('wolf72', a.x + Math.cos(g) * 2.2, a.z + Math.sin(g) * 2.2), o = p && p.y > SEA && spawnMob('wolf72', p.x, p.y, p.z); if (o) o.she16 = c === 1; } if (seasonNow() === 1 && rnd() < .35) { const p = wildSpot110('wolf72', a.x + 1.2, a.z + 1.2), o = p && p.y > SEA && spawnMob('wolf72', p.x, p.y, p.z); if (o) { o.young111 = 1; o.hp = 5; } } } return r; }; }
      /* the howl is theirs now: it comes when one lifts its head */
      { const old = animalSound112; animalSound112 = function (e) { return is(e) ? null : old.apply(this, arguments); }; }
    }
  });
}
/* ===================== [THE ASH WOLF v1.14.73] END ===================== */
