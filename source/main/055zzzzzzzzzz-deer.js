/* ===================== [THE RED DEER v1.14.72] BEGIN ===================== */
/* DEER16 (30 Dec 2026, work sheet 95). Jessie: "Make new models for the bunnies, for the deers, and what else do you see in the game? I think the wolves."
   What: a small red deer of the Barbary kind: stag 1.10 m at the shoulder, hind .95 m, calf. Dark brown with faint pale spots, a pale rump, antlers with a brow tine, a middle tine and a fork, no second tine [S: docs/animals/DEER.md 2].
   No wild deer ever lived on the Canaries [S: DEER.md 1]: it is Esmaru's own, after the nearest kind across the water.
   Same bones, same fur and same programs as the goat (HERD16, 055zzzzzzzx); only its own files, measures and ways stand here.
   How it lives [DEER.md 3; what has no source is marked there]: a few hinds, a calf in the warm half of the year, now and then a stag. They graze, lie down and chew. One lifts its head and looks at you; come on and it goes, and the others with it,
   at a gallop, tail up. Far enough away they stop, turn and look back. The antlers fall in spring, grow through the summer and are whole from autumn on; in autumn the big stag roars.
   How it is made: tools/animals/deer. The hand-built deer of 001, 011, 012 and 054f is gone. Costs as the goat, with every distance half as long again. */
{
  const st = (a, b, v) => { v = Math.max(0, Math.min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); }, OF = .64;
  /* how much of the antlers stands there on this day of the year: 0 cast, 1 whole [G: DEER.md 4] */
  const crown = () => { const y = typeof dayOfYear === 'function' ? dayOfYear() / 32 : .8; return y < .09 ? 1 : st(.12, .44, y); };
  const DEER16 = window.DEER16 = HERD16({
    id: 'deer16', name: 'deer', type: 'deer', file: 'deer', kinds: ['stag', 'hind', 'calf'], far: 1.5,
    /* two hair colours, the dark marking, pale hair, the spots; how strong dark, pale and rust stand, how large the spots are, how low they reach (with a minus: spots in rows, not patches), light skin (tools/animals/deer/fur.py has the same first numbers) */
    coats: { stag: [[.165, .110, .072], [.375, .262, .170], [.058, .042, .034], [.66, .535, .375], [.42, .315, .215], .80, .90, .85, .085, -.56, 0], hind: [[.182, .124, .080], [.368, .266, .172], [.066, .049, .038], [.66, .55, .41], [.40, .300, .200], .74, .90, .85, .10, -.56, 0],
      calf: [[.192, .124, .077], [.392, .274, .171], [.070, .052, .040], [.68, .57, .43], [.72, .62, .48], .72, .90, .90, .22, -.50, 0] },
    skin: [[.115, .098, .092], [.30, .24, .22]], iris: [[.085, .050, .030], [.170, .100, .056]], pupil: .24, lev: .5468, horn: [.62, 1.1, 0],
    toe: .034, duty: [.66, .06], swing: .55, fall: .50, axis: .600, lay: .108, press: .03, jaw: .045, flex: 1.05, eat: -.50, reach: -2.6, tug: 5.2, lip: [0, -.143, -.177], arch: 0,
    neck: { run: [-.20, .06], trot: [-.02, .02], walk: [-.10, -.02], see: [.16, .04], lie: [-.06, -.06], still: [-.03, 0], threat: [-.80, -.30] },
    tail: (G, down, run, see, go) => down ? .25 : run || G.v > 3 ? -1.35 : see ? -.30 : .12,   // held up in flight [S: DEER.md 3, another kind of deer]
    chew: [1.1, 1.4], breath: [.30, 1.8], cry: [[0, .25, .6, .9, 1, .95, .9, .8, .6, .3, 0], [0, .5, 1, .6, 0]],
    where: `float axis(float z){return .546+.036*smoothstep(.05,.30,z);}
float isNeck(vec3 q){float z=q.z-.135*uKd;return smoothstep(-.01,.03,(-z-.262)*.8+(q.y-.585)*.5);}
float isLeg(vec3 q){return (1.-isNeck(q))*smoothstep(.415,.380,q.y)*smoothstep(.02,.03,abs(q.x));}
float isEar(vec3 q){vec3 p=q-vec3(0.,-.046,.161)*uKd;return step(.054,abs(p.x))*step(.845,p.y)*step(p.y,.965)*step(-.505,p.z)*step(p.z,-.400);}
float isHead(vec3 q){return 0.;}
`, cut: ['.47', '.256', '.296', '.262', '.306', '.300'],
    young: e => !!e.young111,
    who: (e, h, h2, kid) => { const q = e.q72 || 1; return { coat: kid ? 'calf' : q > 1 ? 'stag' : 'hind', kind: kid ? 2 : q > 1 ? 0 : 1 }; },
    size: (G, J) => (G.kid ? 1.36 : G.kind === 1 ? 1.41 : (G.e.q72 || 1) === 2 ? 1.47 : 1.57) * (G.e.sz111 || 1) * (1 + .003 * G.s),
    ps: [1, 1, 1.52],
    /* the antlers hang on a bone of their own: a young stag has small ones, and in spring there are none */
    grow: G => G.kind ? 1 : Math.max(.03, ((G.e.q72 || 1) === 2 ? OF : 1) * (G.e.crown16 != null ? G.e.crown16 : G.cr == null || G.crd !== dayCount ? (G.crd = dayCount, G.cr = crown()) : G.cr)),
    knife(C, S_, G, sk, sm_, rp, es) {
      const side = C.sides || 0, bk = C.back || 0, gut = C.gut || 0; sk[0] = sk[1] = Math.max(side * .72, bk, gut > 0 ? 1 : 0); sk[2] = G.hung && bk > 0 ? .45 - .78 * es(bk) : 9; sk[3] = Math.max(side, bk); rp[3] = side < .3 ? -(C.legs || 0) : 0; sm_[0] = bk > .8 || gut > 0 ? 1 : 0; sm_[1] = (C.shanks || 0) >= 1 ? 1 : 0; sm_[3] = C.belly || 0;
    },
    O: { len: .74, girth: .105, belly: .55, leg: .47, legR: .021, neck: .28, neckR: .055, head: .23, headR: .05, flap16: 1 }, real: { len: 1.10, girth: .16, belly: .84, leg: .72, legR: .033, neck: .43, neckR: .085, head: .35, headR: .075 }, flesh: 'goat', meat: ['vec3(.235,.050,.045)', 'vec3(.385,.120,.100)', 'vec3(.60,.46,.48)', 'vec3(.74,.67,.56)', '.80,1.10'],   // dark, and leaner than a goat [docs/animals/WILD-ARRIVALS-RESEARCH.md]
    prof: [[-.5, .43, .57, 1.02], [-.41, .62, 1.05, 1.0], [-.304, .84, 1.44, .984], [-.236, .905, 1.45, .982], [-.155, .95, 1.40, .98], [-.06, .99, 1.33, .985], [.047, .99, 1.27, .997], [.155, .95, 1.20, 1.018], [.277, .93, 1.12, 1.044], [.39, .86, 1.03, 1.058], [.5, .57, .67, 1.073]],
    live(api, all) {
      /* it runs from whoever runs at it within eighteen metres or walks within eleven (MOBS.deer.flee, 001; it was nine and five). Crouched and unseen you still come close (011) */
      const is = e => e.type === 'deer', free = o => is(o) && !o.dead && !o.carcass72 && !o.ko72 && !o.down72 && !o.hold72 && !o.drag72 && !o.onHorse72;
      const mind = e => e.deer16 || (e.deer16 = { fled: 0, t: 0, look: 0, seen: 0, chk: Math.random(), rest: 0, warn: 0, lead: null, roar: 20 + Math.random() * 40, ang: Math.random() * 6.28 });
      const stand = e => { e.dirx = e.dirz = e.wantSp = 0; e.graze72 = 0; };
      const up = (e, dt) => { const G = all.get(e); if (e.lie16) e.lie16 = 0; return !G || G.lie < .12; };   // it needs a moment to get to its feet
      const oldF = wildFlee110, oldW = wildWander110;
      wildFlee110 = function (e, tx, tz, sp, dt) {
        if (!is(e)) return oldF.apply(this, arguments); const T = mind(e);
        if (!T.fled) { T.fled = 1; T.t = 0; for (let i = 0; i < ents.length; i++) { const o = ents[i]; if (o !== e && free(o) && Math.abs(o.x - e.x) < 24 && Math.abs(o.z - e.z) < 24) { const M = mind(o); if (!M.fled && !M.warn) M.warn = .15 + Math.random() * .6; } } }   // one goes, all go
        T.t += dt; e.look16 = null; if (!up(e, dt)) { stand(e); return; } return oldF.call(this, e, tx, tz, e.def.speed * (T.t < 5 ? 2.2 : 1.7), dt);
      };
      wildWander110 = function (e, sp, dt) {
        if (!is(e)) return oldW.apply(this, arguments); const T = mind(e), G = all.get(e), d = Math.hypot(e.x - P.x, e.z - P.z);
        if (T.warn > 0) { T.warn -= dt; stand(e); if (T.warn <= 0) { T.warn = 0; e.state = 'flee'; e.stT = 3.5; } return; }
        if (T.fled) { T.fled = 0; T.look = 3 + Math.random() * 4; }   // far enough: it stops, turns its head and looks back
        if ((T.chk -= dt) <= 0) {
          T.chk = .5; const hid = CB.crouch && !P.sprint && !sawPlayer72(e); T.seen = Math.max(0, T.seen - .5); if (!P.dead && !IN.on && d < 26 && !hid && T.look <= 0 && T.seen <= 0 && lawLOS(e.x, e.y + 1.1, e.z, P.x, P.y + 1.2, P.z)) { T.look = 2.5 + Math.random() * 4; T.seen = T.look + 5 + Math.random() * 8; }
          if (T.lead && (!free(T.lead) || Math.abs(T.lead.x - e.x) > 60 || mind(T.lead).lead)) T.lead = null; if (!T.lead && (e.q72 || 1) < 3) { let b = 34, w = null; for (let i = 0; i < ents.length; i++) { const o = ents[i]; if (o === e || !free(o) || o.young111 || mind(o).lead) continue; const q = Math.hypot(o.x - e.x, o.z - e.z); if (q < b) { b = q; w = o; } } T.lead = w; }
        }
        if (T.look > 0) { T.look -= dt; e.look16 = d < 70 ? P : null; if (up(e, dt)) stand(e); else e.dirx = e.dirz = e.wantSp = 0; if (T.look <= 0) e.look16 = null; return; }
        /* in autumn the big stag roars [S: DEER.md 3] */
        if ((e.q72 || 1) === 3 && !e.young111 && (T.roar -= dt) <= 0) { T.roar = 25 + Math.random() * 50; if (seasonNow() === 2 && d < 90) { effect112('deer', { level: 1, range: 90, cooldown: 8, key: 'deer16roar' }, e); api.cry(e, false); } }
        /* lying down to chew; not while it has far to go to the others */
        const L = T.lead, away = L ? Math.hypot(L.x - e.x, L.z - e.z) : 0;
        if (e.lie16 > 0) { e.lie16 = away > 16 || d < 9 ? 0 : Math.max(0, e.lie16 - dt); e.dirx = e.dirz = e.wantSp = 0; e.graze72 = 0; if (e.lie16 > 0) return; } if (G && G.lie > .12) { e.dirx = e.dirz = e.wantSp = 0; return; }
        if (G && d > 14 && away < 10 && G.v < .05 && !(e.graze72 > 0) && (T.rest += dt) > 2) { T.rest = 0; const h = gameHour(), noon = h > 11 && h < 16; if (Math.random() < (noon ? .30 : .10)) { e.lie16 = 40 + Math.random() * 90; return; } }
        /* the others keep near the one that leads; a calf nearer still */
        const near = e.young111 ? 3.2 : 9; if (L && away > near) { e.graze72 = 0; const N = wildNav110(e); N.idle = 0; N.tx = null; steer(e, L.x + Math.cos(T.ang) * near * .5, L.z + Math.sin(T.ang) * near * .5, away > near * 2.5 ? 2.9 : 1.35, dt); return; }
        return oldW.call(this, e, 1.25, dt);
      };
      /* the wild ones come a few together: whoever is set down by the island itself brings a hind, and in the warm half of the year a calf */
      { const old = updateSpawns; updateSpawns = function () { const n = ents.length, r = old.apply(this, arguments); for (let i = n, m = ents.length; i < m; i++) { const e = ents[i]; if (!e || !is(e) || e.young111) continue; const s = seasonNow(), k = 1 + (Math.random() < .5 ? 1 : 0); for (let j = 0; j < k; j++) { const a = Math.random() * 6.28, p = wildSpot110('deer', e.x + Math.cos(a) * 3.5, e.z + Math.sin(a) * 3.5), o = p && spawnMob('deer', p.x, p.y, p.z); if (!o) continue; o.q72 = 1; if (j && s < 3) { o.young111 = 1; o.sz111 = s === 0 ? .85 : s === 1 ? 1 : 1.15; } } break; } return r; }; }
    }
  });
}
/* ===================== [THE RED DEER v1.14.72] END ===================== */
