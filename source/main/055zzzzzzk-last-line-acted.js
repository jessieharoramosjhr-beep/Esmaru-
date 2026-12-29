/* ===================== [THE LAST LINE, ACTED 16] BEGIN · owner claudeA · HH.lastLine16.play =====================
   Jessie, 26 Dec 2026: "The only thing I don't like is that you have to read the caption to understand the story. You should be able to see it from what they're doing, and then the
   caption should only be what they're saying."

   What it does: everything after the run and the crying (055zzzzzze), played out. No line on the screen tells you what happens; the only words are words somebody says or sings.
   Her mother drops behind her and gets both arms round her; she fights it, and stops fighting; a hand comes past her and closes Aulinai's eyes, and stays until they stay. The boot
   prints and the groove of the keel are in the sand. The cord with its two knots is on one wrist; the braid of Lisuna's own hair is wound round the other arm, and Lisuna's hands
   turn it over. Two taps on the stone are two taps. Where the song stops, everybody stops. The shut hand opens, and what was in it goes into her belt. Leaves or her father's cape go
   over the face and a stone on every corner.
   How: hands are given places to be (REACH16) on somebody's cheek, arm, wrist; the things are LAST THINGS 16; nine lenses, each of which takes the first side with nothing in the way.
   Grammar, with the sources in docs/RESEARCH-CINEMA-ANIMATION.md: the two together, then the hand that matters by itself, then a face; no music, no cut while somebody is being held.
   Care: a dead young woman and her friend. No wound is looked for, no lens is there for its own sake, both stay dressed.
   Performance: five numbers for each hand, a dozen for the bodies; nothing is made while it plays. */
(() => {
  const L = HH.lastLine16, R = HH.reach16, T16 = HH.lastThings16; if (!L || !R) return; const TAU = 6.28318, K = L.kneel, HER = L.body, cl = (v, a, b) => v < a ? a : v > b ? b : v, ss = t => { t = cl(t, 0, 1); return t * t * (3 - 2 * t); };
  let B = null, NOW = null, clock = 0, last = 0, acting = false, mum = false, near = -1, cam = 'two', camT = 0, tapT = 9, tapN = 0, wool = 0, cover = '', stones = 0, aside = 0, lift = 0, knock = null, fightT = 0; const BRING = { roll: -.6, out: .1, wrist: .1 };
  /* what comes a moment into a beat. If the beat is hurried on, it happens all the same */
  const LATER = [], later = (t, fn) => LATER.push({ t, fn }), flush = () => { while (LATER.length) LATER.shift().fn(); };
  /* ---------- the slow numbers: each goes where it is sent and gets there softly ---------- */
  const G = {}, slow = (n, v) => { G[n] = { a: v, b: v, to: v, s: 1 }; }, to = (n, v, s) => { G[n].to = v; G[n].s = s || 1; }, g = n => G[n].b;
  const START = { lean: -.62, nod: -.18, turn: 0, tip: 0, mdown: 0, mlean: -.30, mnod: -.10, mtip: 0, fight: 0, lids: 0, bring: 0, fist: 1, hush: 0, low: 1, head: 0, face: 1, sway: 0, brow: .48, knit: 1, down: -.62, cry: 1, clench: 0, lid: .16, wide: 0, mlid: .22, mlook: -.5, near: 0, mup: 0, mclose: 0, laid: 0, rise: 0 };
  /* ---------- the hands. Each has a place it is at or on its way to ---------- */
  const mk = (w, s) => ({ w, s, at: '', was: new Float64Array(3), p: new Float64Array(3), u: 1, sec: 1, k: 0, kt: 0, arc: .05, o: { roll: 0, out: 0, wrist: .1 }, fr: 'rest', ft: 'rest', fu: 1 });
  const H = { l: mk('me', 0), r: mk('me', 1), ml: mk('mum', 0), mr: mk('mum', 1) }, V = new Float64Array(3), Q = new Float64Array(3);
  function go(h, at, sec, fing, arc) { if (!at) { h.kt = 0; h.sec = sec || 1; if (fing) shape(h, fing); return; } if (h.k < .02) h.u = 1; else { h.was.set(h.p); h.u = 0; } h.at = at; h.sec = sec || 1; h.kt = 1; h.arc = arc ?? .05; if (fing) shape(h, fing); }
  function shape(h, f) { if (h.ft === f) return; h.fr = h.ft; h.ft = f; h.fu = 0; }
  /* a place on a body: in the bone's own axes, times how big the person is drawn */
  function on(M, b, x, y, z) { const o = b * 16; V[0] = M[o + 12] + M[o] * x + M[o + 4] * y + M[o + 8] * z; V[1] = M[o + 13] + M[o + 1] * x + M[o + 5] * y + M[o + 9] * z; V[2] = M[o + 14] + M[o + 2] * x + M[o + 6] * y + M[o + 10] * z; }
  const dna = { me: null, mum: null }, W = { her: null, me: null, mum: null };
  /* which hand of a kneeling woman is toward Aulinai's head: 1 her right */ const side = () => Math.cos(K.yaw) * B.ax - Math.sin(K.yaw) * B.az > 0 ? 1 : -1;
  const nx = () => Math.sin(K.yaw), nz = () => Math.cos(K.yaw);   /* from Aulinai to Lisuna */
  /* where the lids are from outside: over the brow, on Lisuna's side */
  const LIDS = { x: 0, y: .098, z: -.105 }, SPOT = { stone: { x: 0, z: 0 } };
  function place(h) {
    const o = h.o, a = W.her, m = W.me, b = W.mum, n = nx(), z = nz(); o.roll = 0; o.out = 0; o.wrist = .1;
    switch (h.at) {
      case 'cheek': if (!a) return false; on(a, 2, 0, .055, -.045); V[0] += n * .080; V[1] += .030; V[2] += z * .080; o.roll = .55; o.out = .10; o.wrist = -.25; return true;
      case 'shoulder': if (!a) return false; on(a, near ? 5 : 3, 0, .0, 0); V[1] += .055; V[0] += n * .02; V[2] += z * .02; o.roll = .95; o.out = .15; o.wrist = -.35; return true;
      case 'toward': if (!a) return false; on(a, 2, 0, .06, -.05); V[0] += n * .24; V[1] += .22; V[2] += z * .24; o.roll = .8; return true;
      case 'lids': if (!a) return false; on(a, 2, LIDS.x, LIDS.y, LIDS.z); V[0] += n * .072; V[1] += .045 - .012 * g('lids'); V[2] += z * .072; o.roll = 1.0; o.out = .1; o.wrist = -.30; return true;
      case 'wrist': if (!a) return false; on(a, near ? 21 : 19, 0, .125, 0); V[1] -= .004; o.roll = .2; o.out = .12; o.wrist = -.1; return true;
      case 'fist': if (!a) return false; on(a, near ? 21 : 19, 0, -.075, 0); V[1] += .035; o.roll = .9; o.out = .1; o.wrist = -.2; return true;
      case 'arm': if (!a) return false; on(a, near ? 19 : 21, 0, .13, 0); V[1] += .022; o.roll = .9; o.out = .12; o.wrist = -.2; return true;
      case 'braid': if (!a) return false; on(a, near ? 19 : 21, 0, .055 + .05 * Math.sin(clock * 1.1), 0); V[1] += .040; o.roll = 1.0; o.out = .1; o.wrist = -.25; return true;
      case 'hair': if (!m) return false; on(m, 1, h.s ? .10 : -.10, .185 + .02 * Math.sin(clock * .9), -.125); o.roll = .2; o.out = .5; o.wrist = -.3; return true;   /* the ends of her own, over the shoulder */
      case 'stone': { const f = tapT < 9 ? tapT : 9, d = f < .30 ? .13 * ss(f / .30) : f < .40 ? .13 * (1 - ss((f - .30) / .10)) : f < .72 ? .11 * ss((f - .40) / .32) : f < .82 ? .11 * (1 - ss((f - .72) / .10)) : 0; V[0] = SPOT.stone.x; V[1] = c117Gy(SPOT.stone.x, SPOT.stone.z) + .165 + d; V[2] = SPOT.stone.z; o.roll = 1.0; o.out = .2; o.wrist = 0; return true; }
      case 'light': if (!m) return false; on(m, 2, h.s ? .05 : -.05, -.045, -.30); o.roll = .1; o.out = .25; o.wrist = -.2; return true;
      case 'belt': if (!m) return false; on(m, 0, h.s ? .10 : -.10, .075, -.135); o.roll = .1; o.out = .3; o.wrist = .1; return true;
      case 'lap': if (!m) return false; on(m, h.s ? 9 : 7, 0, -.22, -.075); o.roll = 1.0; o.wrist = -.15; return true;
      case 'mumArm': if (!b) return false; { const e = (H.mr.s ? 6 : 4) * 16, w = (H.mr.s ? 21 : 19) * 16; V[0] = b[e + 12] * .45 + b[w + 12] * .55; V[1] = b[e + 13] * .45 + b[w + 13] * .55 + .015; V[2] = b[e + 14] * .45 + b[w + 14] * .55; V[0] -= n * .035; V[2] -= z * .035; } o.roll = .35; o.out = .25; o.wrist = -.1; return true;
      /* her mother's: across the front of her, each hand to the other side */
      case 'roundR': if (!m) return false; on(m, 1, h.s ? -.03 : .03, .02, -.150); o.roll = .5; o.out = .9; o.wrist = -.1; return true;   /* across the front, the elbow out round her */
      case 'roundL': if (!m) return false; on(m, 1, h.s ? -.05 : .05, -.10, -.150); o.roll = .5; o.out = .9; o.wrist = -.1; return true;   /* the other one under it */
      case 'mlap': if (!b) return false; on(b, h.s ? 9 : 7, 0, -.22 + .13 * cl(1.1 + g('mlean') + g('mup') * 2, 0, 1), -.075); /* the straighter her back, the higher up her thigh it lies */ o.roll = 1.0; o.wrist = -.15; return true;
      case 'head': if (!m) return false; on(m, 2, 0, .12, .10); o.roll = .3; o.out = .4; o.wrist = -.2; return true;
      case 'open': if (!m) return false; on(m, 1, h.s ? .30 : -.30, .05, -.02); o.roll = .2; o.out = .3; return true;
      case 'edgeL': case 'edgeR': { const q = cloth(), s = h.at === 'edgeR' ? 1 : -1, c = Math.cos(K.yaw), i = Math.sin(K.yaw); V[0] = q.x + c * s * .19 + n * .10; V[1] = q.y + .05; V[2] = q.z - i * s * .19 + z * .10; o.roll = .7; o.out = .2; return true; }
      case 'corner': { const c = Math.cos(K.yaw), i = Math.sin(K.yaw); V[0] = FACE.x + c * .20 + n * .25; V[2] = FACE.z - i * .20 + z * .25; V[1] = c117Gy(V[0], V[2]) + .10; o.roll = 1; o.out = .15; o.wrist = -.2; return true; }
    }
    return false;
  }
  const FACE = { x: 0, y: 0, z: 0 }, CL = { x: 0, y: 0, z: 0 }; function cloth() { const u = ss(g('low')); CL.x = FACE.x + nx() * .16 * (1 - u); CL.z = FACE.z + nz() * .16 * (1 - u); CL.y = FACE.y + .34 * (1 - u); return CL; }
  function reach(h, d) {
    if (h.k <= .001 && !h.kt) { if (h.ft !== 'rest' || h.fu < 1) R.fingers(d, h.s, h.fr, h.ft, ss(h.fu)); return; } if (place(h)) { const u = ss(h.u), l = h.arc * Math.sin(Math.PI * u); h.p[0] = h.was[0] + (V[0] - h.was[0]) * u; h.p[1] = h.was[1] + (V[1] - h.was[1]) * u + l; h.p[2] = h.was[2] + (V[2] - h.was[2]) * u; }
    if (h.p[0]) R.hand(d, h.s, h.p[0], h.p[1], h.p[2], ss(h.k), h.o); R.fingers(d, h.s, h.fr, h.ft, ss(h.fu));
  }
  function advance(dt) {
    clock += dt; camT += dt; for (let i = 0; i < LATER.length; i++) if ((LATER[i].t -= dt) <= 0) LATER.splice(i--, 1)[0].fn(); if (tapT < 9) { const t = tapT; tapT += dt; if (t < .40 && tapT >= .40 || t < .82 && tapT >= .82) { tapN++; try { knock({ x: SPOT.stone.x, y: B.y, z: SPOT.stone.z }); } catch (_) {} } }
    for (const n in G) { const q = G[n], f = 1 - Math.exp(-dt * 4.4 / q.s); q.a += (q.to - q.a) * f; q.b += (q.a - q.b) * f; } fightT += dt * g('fight');
    for (const n in H) { const h = H[n]; if (h.u < 1) h.u = Math.min(1, h.u + dt / h.sec); if (h.k !== h.kt) h.k = h.kt ? Math.min(1, h.k + dt / h.sec) : Math.max(0, h.k - dt / h.sec); if (h.fu < 1) h.fu = Math.min(1, h.fu + dt / .55); }
  }

  /* ---------- where her mother kneels, and how far she bends there ---------- */
  const MP = { x: 0, z: 0 }; function mumAt(down, by) { const d = .92 - .70 * down - .38 * by, e = side() * (.10 + .10 * (1 - down) + (.27 - g('mclose')) * by); MP.x = K.x + nx() * d + Math.cos(K.yaw) * e; MP.z = K.z + nz() * d - Math.sin(K.yaw) * e; return MP; }
  /* 28 Dec 2026, "Fix ralenas hand": she always bent by 1.30, which is right on level sand. Where the ground under her knees was 24 cm lower than under Aulinai (island 4242) that put her shoulder level with
     the face she was reaching down to, and no arm goes there: it stood up behind her with the hand open in the air. A shoulder has to stay above what the hand is laid on. So the bend comes from the ground: the
     shoulder ends .37 over the face whatever she kneels on (measured on two islands, seven bends each: .31 to .45 puts the palm within a centimetre and a half; the old .30 on level sand was already 4 cm off); lower down she bends less, and when that is not enough she comes up off her heels. Shoulder over the ground, measured on her: .32 + .046 cos(.62 b) + .331 cos(b). */
  function bend() {
    const q = mumAt(1, 1), want = .51 + cl(B.y - c117Gy(q.x, q.z), -.5, .7); let lo = .30, hi = 1.50; const h = b => .32 + .046 * Math.cos(.62 * b) + .331 * Math.cos(b);
    for (let i = 0; i < 12; i++) { const m = (lo + hi) / 2; if (h(m) > want) lo = m; else hi = m; } const b = (lo + hi) / 2; to('mlean', -b, 1.3); to('mclose', cl(h(hi) - want - .06, 0, .15), 1.2); /* the sand higher under her than under Aulinai: her arm is too short from there, so she kneels nearer */ to('mup', cl((want - h(b) - .01) / .82, 0, .14), 1.2); return b;
  }

  /* ---------- the bodies ---------- */
  const LG = [0, 0, 0, 0], LM = [0, 0, 0, 0];
  /* Bending over somebody on your knees is mostly done at the hips: the pelvis tips with the back, and whatever is tied round it goes along. (Bent in the back alone, the waist of a skirt stands open behind.) */
  const hinge = (A, L4, by, share) => { const p = by * share; A.P0[1] = p; L4[0] -= p; L4[2] -= p; return by - p; };
  C117_POSE.lastMe16k = (A, D) => { A.P0[0] = D.legLen * .29; A.legs = LG; LG[0] = LG[2] = 1.10; LG[1] = LG[3] = -2.66; const f = g('fight'), s = Math.sin(clock * 1.35) * .016 * (1 - g('hush')), w = g('sway') * Math.sin(clock * 1.05); A.T1[0] = hinge(A, LG, g('lean'), .42) + s - .10 * f + .13 * f * Math.sin(fightT * 7.9); A.T1[1] = f * .34 * Math.sin(fightT * 5.3) + w * .04; A.T1[2] = f * .13 * Math.sin(fightT * 6.7 + 1) + w * .06; A.H1[0] = g('nod') + s - f * .25 * Math.sin(fightT * 6.1); A.H1[1] = g('turn') + f * .3 * Math.sin(fightT * 4.4); A.H1[2] = g('tip') + w * .05; A.la = .62; A.lf = .95; A.lz = -.10; A.ra = .62; A.rf = .95; A.rz = .10; };
  C117_POSE.lastMum16k = (A, D) => { const d = g('mdown'), a = ss(d * 1.5), b = ss(d * 1.5 - .5), f = g('fight'), s = Math.sin(clock * 1.2 + 1) * .012; const u = g('mup'), th = u > .001 ? .78 - Math.acos(Math.min(1, .711 + u * 2)) : 0; A.P0[0] = D.legLen * (1 - (.62 - u) * ss(d)); A.legs = LM; LM[0] = (.78 - th) * a + .20 * Math.sin(Math.PI * a); LM[1] = -.05 - (2.32 - th) * a; LM[2] = (.78 - th) * b + .45 * Math.sin(Math.PI * b); LM[3] = -.05 - (2.32 - th) * b - .3 * Math.sin(Math.PI * b); /* mup: up off her heels, the thighs nearer upright and the shins still flat */ A.T1[0] = hinge(A, LM, g('mlean') * ss(d), .62) + s + .05 * f * Math.sin(fightT * 7.9 - .5); A.T1[1] = f * .16 * Math.sin(fightT * 5.3 - .5); A.T1[2] = f * .07 * Math.sin(fightT * 6.7 + .5) + g('sway') * .045 * Math.sin(clock * 1.05 - .3); A.H1[0] = g('mnod') + s; A.H1[2] = g('mtip'); A.la = .35; A.lf = .6; A.lz = -.2; A.ra = .35; A.rf = .6; A.rz = .2; };
  const LIE = C117_POSE.lastLie16; C117_POSE.lastLie16k = (A, D, k, t) => { LIE(A, D, k, t); const u = ss(g('bring')); A.H1[1] += g('head') * .2; if (u > 0 && near >= 0) { if (near) { A.lz += .5 * u; } else A.rz -= .2 * u; } };

  /* ---------- what they carry ---------- */
  const HELD = [{ m: 'lastCord16', bone: 19 }, { m: 'lastBraid16', bone: 21 }, { m: 'lastWool16', bone: 19, off: [.022, -.078, 0], rot: [0, 0, 1.5708] }], MYBELT = [{ m: 'lastWool16', bone: 0, off: [.10, .062, -.118], rot: [1.45, .1, 1.35], s: .8 }], TWO = [HELD[0], HELD[1]], ALL3 = HELD;
  /* their faces, over the small movements the engine gives them: brows drawn up and together, the corners of the mouth down; crying comes and goes with the breath */
  const MINE = { brow: 0, browIn: 0, wide: 0, jaw: 0, smile: 0, lid: 0, lx: 0, ly: 0, pucker: 0, tears: 0 }, HERS = { brow: .1, browIn: .7, wide: 0, jaw: 0, smile: -.42, lid: 0, lx: 0, ly: 0, pucker: 0, tears: .5 }, SAYS = { talk: false, look: 0, face: null, held: null }, SAYM = { talk: false, look: 0, face: null };
  function faces(h) { const c = g('cry'), b = Math.max(0, Math.sin(clock * 2.1)) * c, f = g('fight'), a = h.says('Lisuna'), m = h.says('Ralena'), bl = Math.max(0, 1 - Math.abs((clock * .41 % 1) - .5) * 26); MINE.brow = g('brow') + b * .1; MINE.browIn = g('knit'); MINE.wide = f * .5 + g('wide'); const vj = HH.lastVoice16 ? HH.lastVoice16.jaw() : -1; MINE.jaw = Math.max(vj >= 0 ? vj * .62 : a.face ? a.face.jaw : 0, f * (.42 + .16 * Math.sin(fightT * 5)), .06 + b * .12); MINE.smile = -.46 - f * .1 - b * .10; MINE.pucker = -.12 - f * .25; MINE.lid = Math.max(g('lid') * (1 - f), bl); MINE.ly = g('down') * (1 - f * .5); MINE.tears = 1.3 * c; SAYS.face = MINE; SAYS.talk = a.talk && !a.face && vj < 0; HERS.lid = Math.max(g('mlid'), Math.max(0, 1 - Math.abs((clock * .33 + .3) % 1 - .5) * 26)); HERS.ly = g('mlook'); HERS.jaw = m.face ? m.face.jaw : .02; SAYM.face = HERS; SAYM.talk = m.talk && !m.face; }
  let seen = -9; if (typeof LEADSKIN16 !== 'undefined' && LEADSKIN16.drawEyes) { const old = LEADSKIN16.drawEyes; LEADSKIN16.drawEyes = function (m, f, l, b, a) { return old.call(this, m, f, l, b, performance.now() * .001 - seen < .4 ? Math.max(a || 0, MINE.tears) : a); }; }   /* wet eyes, as in THE MOMENT */
  const FC = { dead: 1, lid: .55, jaw: .2, lx: 0, ly: 0 };

  /* ---------- the lenses ---------- */
  const SH = { c: 0, key: '', x: 0, y: 0, z: 0, tx: 0, ty: 0, tz: 0, r: 1, ok: false, f: 1 }, TG = { x: 0, y: 0, z: 0 };
  /* t: what it looks at. a0: from which side first; the others are tried after it. r metres off, up metres above it, f the length of the lens (small is long), grow how much nearer it creeps */
  const LENS = {
    two: () => { TG.x = (K.x + FACE.x) / 2; TG.z = (K.z + FACE.z) / 2; TG.y = K.y + .46; return [Math.PI, [[.62, .9, .36], [-.62, -.9, -.36], [1.3, -1.3]], [1.9, 1.5, 2.3], .06, 0, .04]; },
    hold: () => { TG.x = K.x + nx() * .06; TG.z = K.z + nz() * .06; TG.y = K.y + .70; return [Math.PI, [[.42, .72, .2], [-.42, -.72], [1.05, -1.05]], [1.55, 1.3, 1.9], -.06, .62, .05]; },
    face: () => { TG.x = FACE.x; TG.z = FACE.z; TG.y = FACE.y + .15; return [Math.PI, [[-.35, -.65, -.1], [-1.0, .3], [.6]], [.95, .82, 1.1], .52, .46, .05]; },
    wide: () => { TG.x = K.x; TG.z = K.z; TG.y = K.y + .5; return [L.seaBack - Math.atan2(nx(), nz()), [[.5, -.5, .9, -.9, 0, 1.4, -1.4, 2, -2]], [6.6, 5.4, 4.2], .75, .92, .02]; },
    ground: () => { TG.x = B.x + L.sx * 1.5; TG.z = B.z + L.sz * 1.5; TG.y = B.y; return [L.seaBack - Math.atan2(nx(), nz()), [[.55, -.55, .95, -.95, .2, 1.4, -1.4]], [3.7, 3.1], 2.15, 1, .03]; },
    wrist: () => { if (W.her) { on(W.her, near ? 21 : 19, 0, 0, 0); TG.x = V[0]; TG.y = V[1] + .02; TG.z = V[2]; } return [Math.PI, [[-.6, -.9, -.3], [.6, .9], [1.4, -1.4]], [.80, .68, .95], .40, .44, .05]; },
    arm: () => { if (W.her) { on(W.her, near ? 19 : 21, 0, .06, 0); TG.x = V[0]; TG.y = V[1] + .03; TG.z = V[2]; } return [Math.PI, [[.35, -.35, .75, -.75, 1.1, -1.1]], [.86, .74, 1.0], .24, .50, .05]; },
    stone: () => { TG.x = SPOT.stone.x; TG.z = SPOT.stone.z; TG.y = B.y + .12; return [Math.PI, [[.5, -.5, .9, -.9, 1.3, -1.3, .1]], [1.05, .9, 1.25], .20, .60, .03]; },
    hands: () => { if (W.me) { on(W.me, 2, 0, 0, -.12); TG.x = V[0]; TG.y = V[1] - .06; TG.z = V[2]; } return [Math.PI, [[.6, -.6, .95, -.95, .25, 1.3, -1.3]], [1.15, 1.0, 1.35], -.10, .60, .04]; }
  };
  LENS.lift = () => { TG.x = (K.x + B.x) / 2; TG.z = (K.z + B.z) / 2; TG.y = K.y + .62; return [Math.PI, [[.8, 1.1, .5], [-.8, -1.1, -.5], [1.5, -1.5, .2]], [3.4, 2.9, 2.5, 4.2], -.12, .86, .03]; };
  LENS.risen = () => { TG.x = K.x; TG.z = K.z; TG.y = K.y + 1.0; return [Math.PI, [[.42, .72, .2], [-.42, -.72], [1.05, -1.05, 1.4, -1.4]], [1.8, 1.55, 2.2], -.04, .66, .05]; };
  function shoot(h, dt) {
    const q = LENS[cam](), a0 = Math.atan2(nx(), nz()) + q[0], hs = Math.cos(a0) * B.ax - Math.sin(a0) * B.az > 0 ? 1 : -1 /* toward her head */, first = SH.key !== cam;
    if (first) { SH.key = cam; SH.c = clock; SH.ok = false; /* first a side with no bush in between: a tabaiba hid the moment she lifts her (28 Dec) */ find: for (let bare = 1; bare >= 0; bare--) for (const G1 of q[1]) for (const r of q[2]) for (const o of G1) { const a = a0 + o * hs, x = TG.x + Math.sin(a) * r, z = TG.z + Math.cos(a) * r, y = Math.max(TG.y + q[3], c117Gy(x, z) + (r < 1.3 ? .20 : .34)); if (y > TG.y + q[3] + 1 || !L.open(x, y, z, TG.x, TG.y, TG.z, r < 1.3 ? .17 : .28) || bare && !lisunaSight16(x, y, z, TG.x, TG.y, TG.z)) continue; SH.a = a; SH.r = r; SH.y = y - TG.y; SH.ok = true; break find; } SH.tx = TG.x; SH.ty = TG.y; SH.tz = TG.z; }
    if (!SH.ok) return false; const e = 1 - Math.exp(-Math.max(dt || .016, clock - SH.c) * 3); SH.c = clock; SH.tx += (TG.x - SH.tx) * e; SH.ty += (TG.y - SH.ty) * e; SH.tz += (TG.z - SH.tz) * e; const r = SH.r * (1 - q[5] * Math.min(1.6, camT / 6)), w = S.reduce ? 0 : 1, b = Math.sin(clock * 1.1) * .006 * w, c = Math.sin(clock * .73 + 2) * .006 * w; TG.x = SH.tx; TG.y = SH.ty; TG.z = SH.tz;
    h.camera(TG.x + Math.sin(SH.a) * r + b, TG.y + SH.y + c, TG.z + Math.cos(SH.a) * r - b, TG); NOW.lens16 = q[4] || Math.min(.95, 1.25 / SH.r); return true;
  }
  const cut = c => { if (cam !== c) { cam = c; camT = 0; } };

  /* the hour: the latest one, up to when she came, at which the sun reaches the place where they are. A cliff or the crowns of the palms may stand in its way */
  function sunny(T1) {
    const C = treeCanopies.filter(t => !t.felled && !t._fell && Math.hypot(t.x - B.x, t.z - B.z) < 40); let best = T1, most = -1;
    for (let T = T1; T > .33; T -= .02) { const p = phaseOf(T) * TAU, l = Math.hypot(Math.cos(p), Math.sin(p), .3), dx = Math.cos(p) / l, dy = Math.sin(p) / l, dz = .3 / l; let lit = 0;
      for (let i = 0; i < 8; i++) { const x0 = B.x + Math.sin(i * 2.4) * (.3 + i * .16), z0 = B.z + Math.cos(i * 2.4) * (.3 + i * .16), y0 = B.y + (i & 1 ? .9 : .25); let v = 1; for (let t = .6; t < 46 && v; t += .6) { const x = x0 + dx * t, y = y0 + dy * t, z = z0 + dz * t; if (y > SY || x < 1 || z < 1 || x >= SX - 1 || z >= SZ - 1) break; if (terrainHeights[(x | 0) + (z | 0) * SX] + 1 > y) { v = 0; break; } for (const c of C) { const h = treeTall(c); if (y > c.y + h * .72 && y < c.y + h + .8 && Math.hypot(c.x - x, c.z - z) < 2.2) { v = 0; break; } } } lit += v; }
      if (lit > most + .5) { most = lit; best = T; } if (lit >= 6) break; }
    L.sun16 = most; return best;
  }

  /* ---------- the scene ---------- */
  L.play = x => {
    L.args = x; try { HH.lastVoice16?.warm('after'); } catch (_) {}
    const { ctx, stage, view, at3, SEEN, T, id, site, sea, free } = x, { story, el, island } = ctx; mum = L.heard === 'ralena'; B = L.lies(site); if (!K.y) L.kneelAt(P.x, P.z); L.clear(); if (x.back) { mum = false; L.kneelAt(P.x, P.z); } else story.strandHeard = L.heard; knock = x.knock;
    { const l = Math.hypot(sea[0], sea[1]) || 1; L.sx = sea[0] / l; L.sz = sea[1] / l; L.seaBack = Math.atan2(-L.sx, -L.sz); } NOW = { tod: id === 'spring' ? .46 : .52, grade: 'none', amb: 1.1, lens16: 1 }; NOW.tod = sunny(NOW.tod); const tod0 = NOW.tod; let passing = 0;
    for (const n in START) slow(n, START[n]); for (const n in H) { const h = H[n]; h.k = h.kt = 0; h.u = h.fu = 1; h.at = ''; h.fr = h.ft = 'rest'; h.p.fill(0); h.was.fill(0); } clock = 0; last = 0; near = -1; { const q = side() > 0 ? 1 : 0; H.r.s = H.mr.s = q; H.l.s = H.ml.s = 1 - q; MYBELT[0].off[0] = q ? -.10 : .10; } cam = mum ? 'hold' : 'two'; camT = 0; tapT = 9; wool = 0; cover = ''; stones = 0; aside = 0; lift = 0; LATER.length = 0; SH.key = ''; SH.c = 0; HER.turn = K.n * .42; FC.lid = .36;
    if (x.back) { cover = 'cape'; stones = 2; slow('lids', 1); FC.lid = 1; if (story.strandCloth) slow('fist', .12); wool = story.strandCloth ? 3 : 0; cam = 'two'; }
    FACE.x = B.x + B.ax * .54; FACE.z = B.z + B.az * .54; FACE.y = c117Gy(FACE.x, FACE.z); SPOT.stone.x = B.x + B.ax * .80 + nx() * .36; SPOT.stone.z = B.z + B.az * .80 + nz() * .36;
    go(H.r, x.back ? 'lap' : 'cheek', .01, 'half'); H.r.k = 1; go(H.l, x.back ? 'lap' : 'shoulder', .01, 'half'); H.l.k = 1; island.place({ x: K.x, y: K.y, z: K.z }, { x: B.x, z: B.z });
    if (HH.openAir16) HH.openAir16.at = K;   /* the island goes on being heard from where she kneels */
    stage(h => {
      const now = performance.now() * .001, dt = last ? cl(now - last, 0, .1) : .016; last = seen = L.acted.on16 = now; if (!acting) advance(dt); if (passing) { NOW.tod = Math.min(tod0 + .20, NOW.tod + dt * .030); }
      dna.me = c117Dna('Lisuna').dna; dna.mum = c117Dna('Mira Vale').dna; const wh = R.watch(HER.dna || c117Dna('Aulinai').dna), wm = R.watch(dna.me); W.her = R.of(HER.dna) || null; W.me = R.of(dna.me) || null; if (mum) { R.watch(dna.mum); W.mum = R.of(dna.mum) || null; }
      if (near < 0 && W.her) { const a = Math.hypot(W.her[19 * 16 + 12] - K.x, W.her[19 * 16 + 14] - K.z), b = Math.hypot(W.her[21 * 16 + 12] - K.x, W.her[21 * 16 + 14] - K.z); near = a < b ? 0 : 1; HELD[0].bone = HELD[2].bone = near ? 21 : 19; HELD[1].bone = near ? 19 : 21; HELD[2].off[0] = near ? -.022 : .022; }
      L.put(site, FC); HER.jolt = 0; HER.turn = K.n * (.42 * g('face') - .22 * (1 - g('face'))); HER.pose = 'lastLie16k'; HER.held = wool < 2 ? ALL3 : TWO;   /* a little red shows between her fingers from the start, for whoever looks */ FC.lid = .36 + .64 * g('lids'); FC.jaw = .2 - .1 * g('lids');
      if (near >= 0) { const f = g('fist'); R.fingers(HER.dna, near, 'limp', 'fist', f); R.fingers(HER.dna, 1 - near, 'limp', 'limp', 1); if (g('bring') > .001 && W.her) { on(W.her, 0, 0, .24, 0); R.hand(HER.dna, 1 - near, V[0] + nx() * (.11 - .11 * ss(g('laid'))), B.y + .37 - .125 * ss(g('laid')) + .04 * Math.sin(Math.PI * ss(g('bring'))), V[2] + nz() * (.11 - .11 * ss(g('laid'))), ss(g('bring')), BRING); } }
      const G16 = lift ? HH.goingHome16 : null, up16 = G16 ? G16.raise(HER, K, side(), B, g('rise')) : 0;
      T16.tracks(B, sea); T16.stone(0, SPOT.stone.x, c117Gy(SPOT.stone.x, SPOT.stone.z) + .035, SPOT.stone.z, .6, 1);
      if (cover) { const q = cloth(), on1 = g('low') > .96 && !aside; c117Put(cover === 'cape' ? 'lastCape16' : 'lastLeaves16', c117TRS(q.x, q.y, q.z, K.yaw)); if (on1) for (let i = 0; i < 4; i++) { if (i === 3 && stones < 2) continue; const u = i & 1 ? .27 : -.27, v = i > 1 ? .25 : -.27, c = Math.cos(K.yaw), s = Math.sin(K.yaw), X = FACE.x + c * u + s * v, Z = FACE.z - s * u + c * v; T16.stone(i % 3, X, c117Gy(X, Z) + .025, Z, i * 1.7, .44); } }
      if (aside) for (let i = 0; i < 4; i++) { const u = i & 1 ? .40 : -.40, v = i > 1 ? .33 : -.36, c = Math.cos(K.yaw), s = Math.sin(K.yaw), X = FACE.x + c * u + s * v, Z = FACE.z - s * u + c * v; T16.stone(i % 3, X, c117Gy(X, Z) + .025, Z, i * 1.7 + .6, .44); }   /* the stones she took off, lying where she put them */
      if (G16) G16.hands(dna.me); else { reach(H.l, dna.me); reach(H.r, dna.me); } SAYS.k = up16; c117Cast('Lisuna', K.x, c117Gy(K.x, K.z), K.z, K.yaw, G16 ? 'home16rise' : 'lastMe16k', (faces(h), SAYS.held = wool === 3 ? MYBELT : null, SAYS)); if (wool === 2 && W.me) { on(W.me, H.l.s ? 21 : 19, H.l.s ? -.028 : .028, -.122, -.012); c117Put('lastStrip16', c117TRS(V[0], V[1], V[2], K.yaw + .25 * Math.sin(clock * 1.7) + .1 * Math.sin(clock * 4.1))); }   /* it hangs from her fingers, whatever her hand does */ if (stones === 1 && W.me) { on(W.me, H.r.s ? 21 : 19, 0, -.10, 0); T16.stone(0, V[0], V[1] - .035, V[2], 5.1, .44); }
      if (mum) { const q = mumAt(ss(g('mdown')), ss(g('near'))), X = q.x, Z = q.z; reach(H.ml, dna.mum); reach(H.mr, dna.mum); c117Cast('Mira Vale', X, c117Gy(X, Z), Z, K.yaw, 'lastMum16k', SAYM); }
      const y = (K.y + B.y) / 2; at3(SEEN[0], K.x, y + 1.0, K.z); at3(SEEN[1], B.x, B.y + .3, B.z); if (shoot(h, dt)) return; NOW.lens16 = 1; view(h, 'strand', at3(T, (K.x + B.x) / 2, y + .58, (K.z + B.z) / 2), 2.9, .74, c117Yaw(sea[0], sea[1]), .42, 2);
    }, NOW);
    /* beats that go on by themselves; A goes on sooner. who, what they say, seconds, what starts then */
    function run(P16, then) { let i = -1, t = 0, wait = 0; ctx.scene('', '', '', 'grief', []); el('nav').replaceChildren(); el('footer').textContent = ''; acting = true;
      const page = () => { flush(); i++; if (i >= P16.length) { acting = false; last = 0; ctx.direct(null); el('footer').textContent = '↑ ↓ Choose    A / Enter Act'; return then(); } const [who, s, sec, fn] = P16[i]; t = 0; wait = sec; if (fn) fn(); /* her recording, when there is one: the beat holds for it, and her mouth goes with it */ const v = HH.lastVoice16 ? HH.lastVoice16.line(who === 'Lisuna' ? s : '') : 0; if (v) wait = Math.max(sec, v + .7); el('small').textContent = who; el('p').textContent = s; try { island.scene('The first strand', who || 'Lisuna', who ? v || Math.min(sec, 2.6) : 0, 'grief'); } catch (_) {} L.page = s; L.beat = P16[i][4] || ''; };
      ctx.direct({ locked: () => true, input(b, prev) { if (b[0] && !prev[0] && t > .7) page(); }, key(e) { if ((e.code === 'Enter' || e.code === 'Space') && t > .7) page(); return true; }, tick(dt) { if (!document.hidden && !L.acted.hold) go1(dt); } }); const go1 = dt => { t += dt; advance(Math.min(dt, .1)); if (t >= wait) page(); }; L.acted.step = (sec, beat) => { for (let q = 0; q < sec - 1e-6 && acting && (!beat || L.beat !== beat); q += .05) go1(.05); return L.beat; }; page(); }
    const ask = O => ctx.scene('', '', '', 'grief', O);

    /* her mother comes down behind her: arms round, the fight, the end of it, and the eyes */
    const held = [
      ['', '', 2.7, () => { cut('hold'); to('mdown', 1, 1.1); to('mlean', -.72, 1.2); go(H.mr, 'open', .5, 'open'); go(H.ml, 'open', .5, 'open'); try { effect112('stepSand', { level: .7, cooldown: 0 }); } catch (_) {} later(.85, () => { go(H.mr, 'roundR', .55, 'half'); go(H.ml, 'roundL', .65, 'half'); }); }, 'arms'],
      ['', '', 3.4, () => { to('fight', 1, .35); to('lean', -.78, .6); to('nod', .05, .5); go(H.l, 'mumArm', .4, 'claw'); go(H.r, 'toward', .4, 'open'); try { HH.lisunaVoice.cue('fearful', true, true); } catch (_) {} }, 'fights'],
      ['', '', 2.8, () => { to('fight', 0, .9); to('lean', -.48, 1.3); /* drawn back against her: bent as far as before, her mother's arms could not reach round */ to('nod', -.30, 1.6); to('tip', .20, 1.7); to('mnod', -.30, 1.4); to('mtip', -.24, 1.5); shape(H.l, 'half'); go(H.r, 'cheek', 1.5, 'half'); }, 'stops'],
      ['Lisuna', '“Mom. She’s cold.”', 4.0, () => { cut('two'); to('nod', -.22, 1); }, 'cold'],
      ['', '', 2.2, () => { cut('face'); to('face', 0, 1.1); to('near', 1, 1.1); bend(); to('mtip', 0, 1); to('mnod', -.1, 1); to('lean', -.40, 1.3); go(H.r, 'lap', 1.0, 'half'); go(H.ml, 'lids', 1.6, 'flat', .10); go(H.mr, 'mlap', 1.2, 'half'); }, 'hand'],
      ['', '', 4.6, () => { to('lids', 1, .75); }, 'lids'],
      ['', '', 2.6, () => { /* straight back to where they were, both arms went up through Lisuna's face: they open first and close round her from the sides, as when she first held her */ go(H.ml, 'open', .8, 'open', .06); go(H.mr, 'open', .8, 'open'); later(.95, () => { go(H.mr, 'roundR', .75, 'half'); go(H.ml, 'roundL', .85, 'half'); }); to('near', 0, 1.6); to('face', .35, 2); to('mlean', -.72, 1.6); to('mup', 0, 1.4); to('mtip', -.24, 1.6); to('mnod', -.30, 1.4); to('lean', -.50, 1.6); go(H.r, 'cheek', 1.7, 'half'); }, 'shut']];
    /* nobody comes: she has to do it herself, and they do not stay shut the first time */
    const alone = [
      ['', '', 4.4, () => { cut('wide'); }, 'nobody'],
      ['Lisuna', '“I got home. You… didn’t.”', 4.8, () => { cut('two'); to('lean', -.70, 1.4); }, 'home'],
      ['', '', 1.8, () => { cut('face'); to('face', 0, 1); go(H.r, 'lids', 1.2, 'flat', .08); to('lean', -.78, 1.2); }, 'hand'],
      ['', '', 1.8, () => { to('lids', 1, .6); }, 'lids'],
      ['', '', 2.0, () => { go(H.r, 'cheek', .9, 'half', .10); to('lids', .22, .55); }, 'open again'],
      ['', '', 1.4, () => { go(H.r, 'lids', .9, 'flat', .06); }, 'hand again'],
      ['', '', 4.8, () => { to('lids', 1, .7); }, 'longer'],
      ['', '', 2.0, () => { go(H.r, 'cheek', 1.3, 'half', .10); to('lean', -.62, 1.4); }, 'shut'],
      ['Lisuna', '“I wasn’t here.”', 4.6, () => { cut('two'); to('nod', -.36, 1.2); }, 'was not here']];
    const looks = [
      ['', '', 4.6, () => { cut('ground'); to('turn', -.5 * K.n, 1.2); to('nod', -.05, 1.2); }, 'prints'],
      ['', '', 3.6, () => { cut('wrist'); to('turn', 0, 1); to('nod', -.24, 1); to('lean', -.86, 1.2); go(H.l, 'wrist', 1.1, 'half'); }, 'cord']];
    if (x.back) back(); else run([...(mum ? held : alone), ...looks], () => ask([['Turn her other hand over.', braid]]));

    /* she came back for her father's cape (055zzzzzzr): the stones, the cloth, the face under it, and what she can say */
    function back() { run([
      ['', '', 2.6, () => { cut('two'); to('nod', -.24, 1); later(.5, () => go(H.r, 'corner', .9, 'cup', .05)); later(1.6, () => { stones = 1; go(H.r, 'lap', 1.0, 'cup', .10); }); }, 'the first stone'],
      ['', '', 3.6, () => { aside = 1; stones = 0; go(H.l, 'edgeL', .8, 'half', .06); go(H.r, 'edgeR', .8, 'half', .06); later(1.1, () => { to('low', 0, 1.7); to('lean', -.50, 1.7); }); }, 'lifts it'],
      ['', '', 3.6, () => { cover = ''; HH.capeBack16.regain(story, 'none'); go(H.l, 'lap', .3, 'half'); go(H.r, 'lap', .3, 'half'); cut('face'); }, 'her face'],
      ['Lisuna', '“I’m so cold.”', 4.0, () => { cut('two'); go(H.l, 'hair', .4, 'fist', 0); go(H.r, 'lap', .4, 'half'); to('lean', -.44, 1.2); to('nod', -.30, 1.2); }, 'so cold'],
      ['Lisuna', '“I’m sorry.”', 4.4, () => { go(H.r, 'cheek', 1.2, 'half', .08); to('lean', -.62, 1.4); }, 'sorry']],
      () => ask([['Cover her with palm leaves.', () => { HH.capeBack16.regain(story, 'leaves'); run([
        ['', '', 3.6, () => { cover = 'leaves'; slow('low', 0); go(H.l, 'edgeL', .5, 'half', 0); go(H.r, 'edgeR', .5, 'half', 0); cut('two'); to('lean', -.52, .6); later(1.1, () => { to('low', 1, 1.6); to('lean', -.72, 1.6); }); }, 'covers'],
        ['', '', 3.2, () => { aside = 0; stones = 1; go(H.r, 'corner', 1.2, 'cup', .10); go(H.l, 'hair', 1.4, 'fist'); later(1.7, () => { stones = 2; go(H.r, 'lap', 1.2, 'half'); }); }, 'stones']], up); }],
        ['Get up.', () => { R.clear(); HH.lastVoice16?.free(); free(id, true); }]])); }
    function braid() { story.strandBraid = true; run([
      ['', '', 2.3, () => { cut('arm'); to('lean', -.98, 1.1); to('nod', .02, 1); go(H.r, 'arm', 1.1, 'half', .08); go(H.l, 'shoulder', 1.2, 'half'); }, 'takes it'],
      ['', '', 4.0, () => { to('bring', 1, 1.3); to('lean', -.80, 1.5); later(1.9, () => go(H.r, 'braid', .8, 'half')); }, 'turns it'],
      ['Lisuna', '“That’s my hair.”', 4.2, () => { cut('hands'); go(H.l, 'hair', 1.1, 'pinch', .02); to('lean', -.62, 1.4); to('nod', -.16, 1.2); }, 'hair'],
      ['Lisuna', '“You kept it.”', 4.6, () => { cut('arm'); go(H.l, 'arm', 1.6, 'half'); to('nod', -.3, 1.2); }, 'kept'],
      ['', '', 2.6, () => { cut('two'); to('laid', 1, 1.5); to('lean', -.84, 1.4); }, 'lays it down']],
      () => story.knocked || story.foldKnock ? ask([['Tap twice on the stone beside her.', tapped], ['Stay with her.', song]]) : song()); }
    function tapped() { story.strandKnock = true; run([
      ['', '', 1.5, () => { cut('stone'); go(H.r, 'stone', .9, 'fist', .06); to('lean', -.92, 1); to('nod', .05, 1); }, 'to the stone'],
      ['', '', 3.6, () => { tapT = 0; }, 'two taps'],
      ['', '', 4.6, () => { cut('two'); shape(H.r, 'half'); to('hush', 1, .5); to('nod', .0, 1.6); }, 'waits'],
      ['', '', 2.4, () => { to('hush', 0, 1); to('nod', -.34, 1.4); go(H.r, 'cheek', 1.4, 'half'); }, 'nothing']], song); }
    function song() { story.strandSong = true; run([
      ['', '', 1.6, () => { cut('two'); to('sway', 1, 1.6); to('lean', -.62, 1.5); to('nod', -.14, 1.5); go(H.r, 'cheek', 1.2, 'half'); go(H.l, mum ? 'mumArm' : 'shoulder', 1.4, 'half'); }, 'breath'],
      ['Lisuna', '“Cut, cut. The sun’s still up.”', 4.8, null, 'song 1'], ['Lisuna', '“Tie, tie. I’m right beside you.”', 6.2, null, 'song 2'], ['Lisuna', '“Carry, carry. The dark’s coming.”', 5.0, () => { cut(mum ? 'hold' : 'face'); }, 'song 3'],
      ['', '', 5.4, () => { to('sway', 0, .9); to('hush', 1, .8); if (mum) { to('mnod', .06, 1.2); to('mtip', -.05, 1.2); } to('nod', .02, 1.8); }, 'everybody stops'],
      ['Lisuna', '“The field’s empty. Go home. I’ll bring the light.”', 7.6, () => { cut('two'); to('hush', 0, 1); to('nod', -.30, 1.6); if (mum) { to('mnod', -.34, 1.6); to('mtip', -.24, 1.6); } }, 'last line'],
      ['', '', 3.4, null, 'after']], hand); }
    function hand() { run([
      ['', '', 2.4, () => { cut('wrist'); go(H.l, 'fist', 1.3, 'half'); to('lean', -.86, 1.2); to('nod', -.20, 1); go(H.r, 'cheek', 1.3, 'half'); }, 'shut hand'],
      ['Lisuna', '“Aulinai. Open your hand.”', 4.2, null, 'asks'],
      ['', '', 3.8, () => { wool = 1; to('fist', .12, 1.9); shape(H.l, 'pinch'); story.strandCloth = true; }, 'opens'],
      ['', '', 3.2, () => { wool = 2; cut('hands'); go(H.l, 'light', 1.2, 'pinch', .05); to('lean', -.40, 1.2); to('nod', -.10, 1.2); }, 'to the light'],
      ['Lisuna', '“Castilian cloth.”', 3.8, null, 'castilian'],
      ['', '', 2.4, () => { cut('two'); go(H.l, 'belt', 1.1, 'pinch', .02); to('lean', -.30, 1.1); later(1.5, () => { wool = 3; shape(H.l, 'half'); }); }, 'belt']], leave); }
    function leave() { go(H.r, 'cheek', 1.4, 'half'); go(H.l, mum ? 'mumArm' : 'shoulder', 1.4, 'half'); to('lean', -.56, 1.4); to('nod', -.24, 1.2); const worn = !!(typeof CLOTHES16 !== 'undefined' && CLOTHES16.st?.cape);
      const home = HH.goingHome16?.on && x.L && !later16() ? [['Take her home.', () => { story.strandSide = K.n; lifts('home'); }]] : [], here = home.length && HH.goingHome16.sands(HH.lastLine16.spot) ? [['Bury her here.', () => { story.strandSide = K.n; lifts('shore'); }]] : [];
      ask([...home, [worn ? 'Cover her face with your cape.' : 'Cover her face with palm leaves.', () => { story.strand = 'cape'; story.strandWith = worn ? 'cape' : 'leaves'; story.strandSide = K.n; if (worn) HH.closet16?.lose?.(); covers(); }], ['Sit with her until the tide turns.', () => { story.strand = 'sat'; story.strandSide = K.n; sits(); }], ...here]); }
    const later16 = () => id === 'later16';
    /* both arms under her. The first heave does not make it off the sand; and then she stands up with her (055zzzzzzz3 holds her from here on) */
    function lifts(how) { const q = HH.goingHome16, k0 = HER.k; q.START && Object.keys(q.START).forEach(n => q.slow(n, q.START[n])); q.setStory(story); q.sag = 0; q.setSwing(0); if (HH.lastVoice16) HH.lastVoice16.warm('home'); story.strandWith = undefined; run([
      ['', '', 2.8, () => { cut('two'); to('sway', 0, 1); to('lean', -.86, 1.4); to('nod', -.18, 1.2); to('face', 0, 1.2); go(H.r, 'cheek', 1.0, 'half'); if (mum) { go(H.ml, 'mlap', 1.2, 'half'); go(H.mr, 'mlap', 1.2, 'half'); to('mlean', -.40, 1.2); } }, 'under her'],
      ['', '', 2.4, () => { lift = 1; slow('rise', .001); to('rise', .30, .8); later(.7, () => { try { HH.lisunaVoice.cue('fearful', false, true); } catch (_) {} }); later(1.0, () => to('rise', .10, .45)); if (mum) to('mdown', 0, 1.6); }, 'too heavy'],
      ['', '', 3.4, () => { cut('lift'); to('rise', 1, 1.7); later(1.2, () => { try { effect112('stepSand', { level: .6, cooldown: 0 }); } catch (_) {} }); }, 'the lift'],
      ['Lisuna', '“You don’t weigh anything.”', 4.4, () => { cut('risen'); }, 'does not weigh']], () => { lift = 0; HER.pose = 'lastLie16'; HER.k = k0; HER.airborne = false; R.clear(); q.start({ ...x, mum }, how); }); }
    const up = () => ask([['Get up.', () => { R.clear(); HH.lastVoice16?.free(); if (HH.goingHome16?.evening?.({ ...x, mum })) return; /* Asha had her promise (055zzzzzzz4) */ free(id, false, true); /* Two Taps, once, when she walks inland */ }]]);
    function covers() { run([
      ['', '', 3.6, () => { cover = story.strandWith; slow('low', 0); go(H.l, 'edgeL', .5, 'half', 0); go(H.r, 'edgeR', .5, 'half', 0); cut('two'); to('lean', -.52, .6); later(1.1, () => { to('low', 1, 1.6); to('lean', -.72, 1.6); }); }, 'covers'],
      ...(story.strandWith === 'cape' ? [['Lisuna', '“You said I look like a goat.”', 4.6, null, 'the goat']] : []),   /* her father's cape: Aulinai always laughed at it */
      ['', '', 3.0, () => { stones = 1; go(H.r, 'corner', 1.2, 'cup', .10); go(H.l, 'lap', 1.4, 'half'); later(1.7, () => { stones = 2; }); }, 'stones'],
      ...(mum ? [['Lisuna', '“I’m not going.”', 4.0, () => { cut('hold'); go(H.r, 'lap', 1.6, 'half'); to('lean', -.44, 1.4); to('nod', -.30, 1.4); }, 'not going'],
        /* her mother has no words for her. She turns her face into Lisuna's hair and waits until she can */ ['', '', 4.2, () => { go(H.l, 'mumArm', 1.2, 'half'); to('mnod', -.40, 1.6); to('mtip', -.34, 1.6); to('mlid', .9, 1.4); to('lid', .5, 1.6); }, 'she waits']]
      : [['Lisuna', '“I can’t carry you.”', 4.2, () => { to('nod', -.34, 1.2); }, 'cannot carry'],
        ['Lisuna', '“I’ll come back.”', 4.0, () => { go(H.r, 'lap', 1.6, 'half'); to('lean', -.36, 1.6); }, 'comes back']])], up); }
    function sits() { run([
      ['', '', 5.4, () => { cut('wide'); passing = 1; go(H.r, 'shoulder', 1.5, 'half'); }, 'the light moves'],
      ['Lisuna', '“There was a boat. I didn’t follow it.”', 5.2, () => { cut('two'); }, 'boat'],
      ['Lisuna', '“I’m here now.”', 4.4, () => { to('nod', -.34, 1.2); }, 'here now']], up); }
    return true;
  };
  /* hold: the beats wait, and step(seconds, beat) moves them on by hand (tests, pictures) */
  L.acted = { hold: false, step: null, G, H, W, SH, LIDS, FACE, SPOT, NOW: () => NOW, get cam() { return cam; }, get near() { return near; }, get taps() { return tapN; }, get wool() { return wool; }, cut, to, go, g, bend, mumAt };
})();
/* ===================== [THE LAST LINE, ACTED 16] END ===================== */
