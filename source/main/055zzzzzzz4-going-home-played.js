/* ===================== [GOING HOME 16, PLAYED] BEGIN · owner claudeA =====================
   What happens on the way and at the wall (055zzzzzzz3 has the two bodies, the song and the stones; the header there says what it is for and what it is built on).
   From the script (docs/scripts/lisuna/open/the-last-line, F08 to F10): "You carry her, up the slope, in your arms"; "If you are alone, the first person you reach is your mother, outside
   the house, grinding"; "Lisuna stands there with her in her arms the whole time, and her arms start to shake"; "Then one person moves"; "The others look at their feet, and one after the
   other they bend down for a stone"; "If nobody has a reason to: it stays quiet for too long."
   How a scene is shown: beats that go on by themselves, a lens for each that takes the first side with nothing in the way (as 055zzzzzzk). No line tells what happens; the only words are said.
   The carry and the stones are ordinary walking legs of her day (ctx.travel), so the stick, the doors, the saves and the filmed shots (055zzzzzz4) work as they do everywhere else. */
(() => {
  const G = HH.goingHome16; if (!G || !HH.lastLine16) return; const { C, W, HER, ACT, ss, cl, wrap, mix, gy, snd, buzz, g, to, slow, later } = G, R = HH.reach16, VO = () => HH.lastVoice16;
  let X = null, NOW = null, cam = '', camT = 0, acting = false, last = 0, draw = null, Q = null, set = [], dayAt = .5;
  const story = () => X.ctx.story, H16 = () => HH.himal16;

  /* ---------- a scene ---------- */
  const TG = { x: 0, y: 0, z: 0 }, SH = { key: '', a: 0, r: 1, y: 0, ok: false, x: 0, ty: 0, z: 0, c: 0 }, LENS = {};
  const top = a => a.y + (a.hh || 1.74) * .90 - .5 * ss(a.bend) - .42 * ss(a.kneel), cut = c => { cam = c; camT = 0; SH.key = ''; };
  /* nobody in front of the lens: not a body's width from it, and not across the near part of the line */
  /* somebody nearer the lens than who it is for, and in the picture: a back */
  let half = .6; const wide = (x, z, X2, Z2, d) => { const e = Math.hypot(X2 - x, Z2 - z); return e < d * .72 && Math.abs(wrap(Math.atan2(X2 - x, Z2 - z) - Math.atan2(TG.x - x, TG.z - z))) < half + .2 / e; };
  function people(x, y, z) { const f = (X2, Z2, r) => { const dx = TG.x - x, dz = TG.z - z, d2 = dx * dx + dz * dz || 1, u = ((X2 - x) * dx + (Z2 - z) * dz) / d2; if (Math.hypot(X2 - x, Z2 - z) < .62) return true; return u > 0 && u < 1 - .42 / Math.sqrt(d2) && Math.hypot(x + dx * u - X2, z + dz * u - Z2) < r || Math.hypot(X2 - TG.x, Z2 - TG.z) > .4 && wide(x, z, X2, Z2, Math.sqrt(d2)); }; for (const a of ACT) if (!a.off && !a.thin && f(a.x, a.z, .24)) return true; return f(C.x, C.z, .24); }
  /* a lens: what it looks at, from which side, how far, how high above it, how long, how much nearer it creeps */
  function shoot(h, dt) {
    const q = LENS[cam] && LENS[cam](); if (!q) return false; const [a0, offs, rs, up, f, grow] = q; half = Math.atan(1.12 * (f || 1));
    if (SH.key !== cam) { SH.key = cam; SH.ok = false; for (const strict of [1, 0]) { if (SH.ok) break; find: for (const r of rs) for (const o of offs) { const a = a0 + o, x = TG.x + Math.sin(a) * r, z = TG.z + Math.cos(a) * r, y = Math.max(TG.y + up, gy(x, z) + (r < 1.4 ? .3 : .42)); if (y > TG.y + up + 1.1 || !HH.lastLine16.open(x, y, z, TG.x, TG.y, TG.z, .28) || strict && people(x, y, z) || strict && typeof lisunaLensRoom === 'function' && lisunaLensRoom(x, y, z) < .2) continue; SH.a = a; SH.r = r; SH.y = y - TG.y; SH.ok = true; break find; } } SH.x = TG.x; SH.ty = TG.y; SH.z = TG.z; G.lens = cam + (SH.ok ? '' : ' none'); }
    if (!SH.ok) return false; const e = 1 - Math.exp(-(dt || .016) * 3.4); SH.x += (TG.x - SH.x) * e; SH.ty += (TG.y - SH.ty) * e; SH.z += (TG.z - SH.z) * e; const r = SH.r * (1 - (grow || 0) * Math.min(1.8, camT / 6)), w = S.reduce ? 0 : 1, b = Math.sin(G.clock * 1.1) * .006 * w, c = Math.sin(G.clock * .73 + 2) * .006 * w; TG.x = SH.x; TG.y = SH.ty; TG.z = SH.z;
    h.camera(TG.x + Math.sin(SH.a) * r + b, TG.y + SH.y + c, TG.z + Math.cos(SH.a) * r - b, TG); NOW.lens16 = f || 1; return true;
  }
  function show(fn, tod) {
    draw = fn; last = 0; NOW = { tod: tod ?? dayAt, grade: 'none', amb: 1.1, lens16: 1 };
    X.stage(h => { try { const now = performance.now() * .001, dt = last ? cl(now - last, 0, .1) : .016; last = now; G.shown = now; if (!acting) { G.advance(dt); camT += dt; } G.frame(); fn(h, dt); G.people(); if (shoot(h, dt)) return; NOW.lens16 = 1; TG.x = C.x; TG.y = C.y + .8; TG.z = C.z; X.view(h, 'home16', X.at3(X.T, C.x, C.y + .8, C.z), 2.8, .5, C.yaw + Math.PI - .6, .2, 0); } catch (e) { G.bad(e, 'stage'); } }, NOW);
    if (HH.openAir16) HH.openAir16.at = { x: C.x, y: C.y, z: C.z, yaw: C.yaw };
  }
  /* beats: who, what they say, seconds, what starts then, its name, whose recording. o.grip: the button holds her up and does not hurry anybody */
  function run(P16, then, o) {
    const { ctx } = X, { el } = ctx; let i = -1, t = 0, wait = 0, kd = -9; ctx.scene('', '', '', 'grief', []); el('nav').replaceChildren(); el('footer').textContent = ''; acting = true; o = o || {}; const down = (b, on) => { G.down = on; };
    const page = () => { G.flush(); i++; if (i >= P16.length) { acting = false; last = 0; G.setSpeaking(''); G.prompt(''); ctx.direct(null); el('footer').textContent = '↑ ↓ Choose    A / Enter Act'; el('small').textContent = el('p').textContent = ''; return then(); }
      const [who, s, sec, fn, name, id] = P16[i]; t = 0; wait = sec; G.beat = name || ''; if (fn) fn(); const v = id && VO() ? VO().play(id) : 0; if (v) wait = Math.max(sec, v + .75); G.setSpeaking(ACT.find(a => a.who.split(' ')[0] === (who === 'Ralena' ? 'Mira' : who))?.who || ''); el('small').textContent = who; el('p').textContent = s; G.page = s; if (s) G.log.push(s); try { X.ctx.island.scene('Going home', who || 'Lisuna', who ? v || Math.min(sec, 2.6) : 0, 'grief'); } catch (_) {} };
    const step1 = dt => { t += dt; camT += dt; G.advance(dt); if (o.tick) o.tick(dt); if (t >= wait) page(); };
    ctx.direct({ locked: () => true, input(b, prev) { down(b, !!b[0] || performance.now() - kd < 700 || !!G.touch); if (!o.grip && (b[0] && !prev[0] || G.tap) && t > .7) { G.tap = 0; page(); } }, key(e) { if (e.code === 'Enter' || e.code === 'Space') { kd = performance.now(); if (!o.grip && t > .7) page(); } return true; }, tick(dt) { if (!document.hidden && !G.hold) step1(Math.min(dt, .1)); } });
    G.step = (sec, name) => { for (let q = 0; q < sec - 1e-6 && acting && (!name || G.beat !== name); q += .05) step1(.05); return G.beat; }; page();
  }
  const ask = O => X.ctx.scene('', '', '', 'grief', O);
  /* what the day's clock says, kept in daylight: she is a slow walk behind it */
  const hour = dt => { const p = story().prep16; if (p && dt) p.tod = (p.tod + dt) % 1; dayAt = cl(p?.tod ?? .5, .04, .57); return dayAt; };

  /* ---------- the lift: from her knees on the sand, inside the scene of 055zzzzzzk ---------- */
  const T20 = new Float64Array(20), LB = [0, 0, 0, 0], STAND = [0, 0, 0, 0], rd = (A, o) => { const p = A.P0, l = A.legs || LB, t = A.T1, h = A.H1; o[0] = p[0] || 0; o[1] = p[1] || 0; o[2] = p[2] || 0; o[3] = p[3] || 0; for (let i = 0; i < 4; i++) o[4 + i] = l[i]; o[8] = A.la; o[9] = A.lf; o[10] = A.lz; o[11] = A.ra; o[12] = A.rf; o[13] = A.rz; for (let i = 0; i < 3; i++) { o[14 + i] = t[i] || 0; o[17 + i] = h[i] || 0; } };
  const T21 = new Float64Array(20), lerpPose = (from, tw) => (A, D, k, t) => { C117_POSE[from](A, D, k, t); rd(A, T20); A.P0[0] = D.legLen; A.P0[1] = A.P0[2] = A.P0[3] = 0; A.legs = STAND; STAND[0] = STAND[2] = .02; STAND[1] = STAND[3] = -.05; A.T1[0] = A.T1[1] = A.T1[2] = 0; C117_POSE[tw](A, D, 1, t); rd(A, T21); const u = ss(k), m = i => T20[i] + (T21[i] - T20[i]) * u; A.P0[0] = m(0); A.P0[1] = m(1); A.P0[2] = m(2); A.P0[3] = m(3); A.legs = LB; for (let i = 0; i < 4; i++) LB[i] = m(4 + i); A.la = m(8); A.lf = m(9); A.lz = m(10); A.ra = m(11); A.rf = m(12); A.rz = m(13); for (let i = 0; i < 3; i++) { A.T1[i] = m(14 + i); A.H1[i] = m(17 + i); } };
  C117_POSE.home16lift = lerpPose('lastLie16k', 'home16held'); C117_POSE.home16rise = lerpPose('lastMe16k', 'home16me');
  /* u: 0 on the sand, .5 across her lap, 1 on her feet. body: whoever is being drawn as Aulinai in that scene */
  G.raise = (body, K, s, B, u) => { C.x = K.x; C.z = K.z; C.y = gy(K.x, K.z); C.yaw = K.yaw; C.s = s; const a = ss(u / .5), b = ss((u - .42) / .58), q = G.N.sink; q.a = q.b = q.to = 1 - b; G.cradle(0); body.x = mix(B.x, HER.x, a); body.z = mix(B.z, HER.z, a); body.y = mix(B.y, HER.y, a); body.yaw = B.yaw + wrap(HER.yaw - B.yaw) * a; body.pose = 'home16lift'; body.k = a; body.airborne = true; G.limp16 = a; const d = 1 - a; G.BK[0] = mix(G.BK[0], B.x + B.ax * .30, d); G.BK[1] = mix(G.BK[1], B.y + .06, d); G.BK[2] = mix(G.BK[2], B.z + B.az * .30, d); G.KN[0] = mix(G.KN[0], B.x - B.ax * .30, d); G.KN[1] = mix(G.KN[1], B.y + .06, d); G.KN[2] = mix(G.KN[2], B.z - B.az * .30, d); G.setOwn(false); return ss((u - .22) / .34); };

  /* ---------- where it goes ---------- */
  /* the gap in Himal's wall, and which way is out */
  function himal() {
    const M = H16(), H = M && M.state; if (!H || !H.own || !H.at) return null; const c = { x: H.own.cx, z: H.own.cz }, p = M.pos(-4.35 * .74, -5.35 * .74), l = Math.hypot(p[0] - c.x, p[1] - c.z) || 1, ox = (p[0] - c.x) / l, oz = (p[1] - c.z) / l; const q = { c, gx: p[0], gz: p[1], ox, oz, sea: H.own.sea16 || 0, d: l };
    q.at = X.dry(p[0] + ox * 2.7, p[1] + oz * 2.7) || X.dry(p[0] + ox * 1.6, p[1] + oz * 1.6) || { x: p[0], z: p[1], y: gy(p[0], p[1]) }; return q;
  }
  /* Who speaks for her. The first that is true: Dara, if Lisuna told her about her brother with the right endings; Asha, if she was walked safely round the fold; Oren, if Lisuna kept what he
     hides. Told her what she wanted to hear instead, and nobody has a reason */
  function speaks(s) { if (s.fold === 'told') return s.account === 'seen' ? 'Dara Wren' : ''; if (s.fold === 'kept') return s.asha === 'safe' || s.asha === 'lisuna' ? 'Asha Wren' : 'Oren Clay'; return ''; }
  G.speaks = speaks; const alive = n => !!G.person(n), ELDER = () => ['Lina Fen', 'Willa Reed', 'Sela Reed'].find(alive) || 'Lina Fen';

  /* ---------- the carry ---------- */
  if (HH.shots16?.PLANS) { const EYES = 0, BEHIND = 1, BESIDE = 2, AHEAD = 3, HELD = 5, FAR = 7; HH.shots16.PLANS.going16 = { rigs: true, mate: () => K.mum ? C.s : 0, cues: [[0, AHEAD, BEHIND, 1], [.14, BEHIND, 0, 1], [.34, BESIDE, 0, 0], [.52, AHEAD, HELD, 0], [.68, FAR, HELD, 0], [.84, BEHIND, 0, 1]] }; }
  const K = { ph: '', t: 0, said: 0, mum: null, stand: 0, lost: 0, best: 0, prevYaw: 0, sw: 0, heavy: 0, hoist: 9 }; G.K = K;
  /* on: she has been carrying her for a while already, and this is further along the same way */
  const WALK = 30, SKIP = 84, REST = 46, SPEED = .95;
  function carry(where, from, on) {
    const { ctx, L, id } = X, s = story(), h = himal(), mum = s.home16.mum; W.A = null; G.setStory(s); s.home16.at = where; X.save();
    const home = L.start, near = HH.birthday16?.clearing?.(home) || home, dest = where === 'mother' ? X.dry(near.x, near.z) || home : h ? h.at : L.edge || home;
    const village = HH.village16?.start(ctx, s.prep16, L, id); for (const n in G.START) slow(n, G.START[n]); G.sag = on ? .3 : 0; G.grip = on ? .72 : 1; Object.assign(K, { ph: '', t: 0, stand: 0, lost: 0, best: 0, prevYaw: P.yaw, sw: 0, hoist: 9, way: 0, cut: 0, on: !!on, px: NaN }); ACT.length = 0; K.mum = mum ? G.add('Mira Vale', P.x + C.s * Math.cos(P.yaw) * .8, P.z - C.s * Math.sin(P.yaw) * .8, P.yaw, { at: G.HD, handT: 1, hs: C.s > 0 ? 0 : 1 }) : null; G.dead(X.site); G.live = 'carry'; G.bare(true); if (K.mum) { slow('mum', 0); to('mum', 1, 2); }
    if (!G.M.name) G.song('carry', from ? 3 : .8); VO()?.warm?.('home');
    ctx.travel('going16', dest, { from, pace: .55, noJump: true, chapter: '', goal: 'Take her home', hint: '', tod: hour(), reach: where === 'mother' ? 3.3 : 1.9,
      actor(h16, speed) { const o = G.ME; C.x = P.x; C.z = P.z; C.y = P.y; C.yaw = P.yaw; const mine = !HH.shots16?.live; G.setOwn(mine); G.own = mine; G.cradle(G.sag); G.frame(); G.lisuna(1); o.chase16 = true; o.spd = speed; o.anim = P.bob * 1.8; o.mvf = Math.min(1, speed / 1.9); c117Cast('Lisuna', P.x, P.y, P.z, P.yaw, 'home16me', o); },
      cast() { C117.cast.push(G.dead(X.site)); G.limp(); G.people(); if (where === 'mother') village?.draw?.(); },
      tick(dt, P0, leg, route, i, b, held) { try { return walk(Math.min(dt, .1), leg, route, i, b, held, where); } catch (e2) { G.bad(e2, 'walk'); } } },
      r => { village?.stop?.(); if (r === 'further' && K.next) { later(.1, () => {}); const q = K.next; K.next = null; carry(where, q, true); G.black(0, 1.4); return; } G.black(0, .6); G.setOwn(false); G.clear(); C.x = P.x; C.z = P.z; C.y = gy(P.x, P.z); C.yaw = P.yaw; where === 'mother' ? mother() : wall(); });
    P.pitch = -.42;   /* she looks at who she is carrying */
  }
  function walk(dt, leg, route, i, b, held, where) {
    G.shown = performance.now() * .001; G.advance(dt); G.tickLine(dt); const v = Math.hypot(P.vx, P.vz), press = G.press(b, held), p = story().prep16; if (p) { p.tod = (p.tod + dt / (60 * S.dayLen)) % 1; leg.tod = cl(p.tod, .04, .57); try { HH.village16?.tick(dt, p); } catch (_) {} } HH.firstBody16?.step();
    /* turning swings what hangs, late */
    const dy = wrap(P.yaw - K.prevYaw); K.prevYaw = P.yaw; K.sw += (cl(dy / Math.max(.01, dt) * .5, -1, 1) - K.sw) * (1 - Math.exp(-dt * 3)); G.setSwing(K.sw + .22 * Math.sin(P.bob * 1.8) * Math.min(1, v));
    /* her weight. Up a slope it goes faster; standing, slower. The button holds her up again */
    const climb = Math.max(0, P.y - (K.y ?? P.y)) / dt; K.y = P.y; K.hoist += dt; leg.freeze = false; const h0 = K.hoist; G.setBump(h0 < .9 ? .075 * Math.sin(Math.PI * Math.min(1, h0 / .9)) : 0);
    if (K.ph === 'down') { K.t += dt; leg.freeze = true; to('sink', 1, .7); G.sag = mix(G.sag, .25, 1 - Math.exp(-dt * 2)); to('nod', -.34, 1); if (K.t > 2.1) G.prompt('Get up'); if (K.t > 2.1 && press) { K.ph = 'up'; K.t = 0; G.prompt(''); to('sink', 0, 1.1); to('nod', -.10, 1.4); snd('stepSand', .5); buzz(.2, .3, 180); } return; }
    if (K.ph === 'up') { K.t += dt; leg.freeze = true; if (K.t > 1.5) { K.ph = ''; G.grip = 1; } return; }
    G.grip -= dt * (v > .3 ? .030 + .05 * Math.min(1, climb) : .010); G.sag += (cl(1 - G.grip * 1.15, 0, 1) - G.sag) * (1 - Math.exp(-dt * (h0 < 1 ? 7 : 1.6))); leg.pace = .55 - .12 * G.sag; to('shake', G.sag > .6 ? (G.sag - .6) * 1.6 : 0, .8);
    if (G.grip < .42 && K.hoist > 1.2) G.prompt('Hold her up'); else G.prompt(''); if (press && G.grip < .85 && K.hoist > .8) { K.hoist = 0; G.grip = 1; K.heavy++; buzz(.12, .2, 130); try { HH.lisunaVoice.cue('soft', false, true); } catch (_) {} } if (G.grip <= 0) { K.ph = 'down'; K.t = 0; G.prompt(''); }
    /* her mother: at the head, a hand under it, the ground permitting */
    if (K.mum) { const a = K.mum, c = Math.cos(P.yaw), n = Math.sin(P.yaw), tx = P.x - n * .20 + C.s * c * .80, tz = P.z - c * .20 - C.s * n * .80, d = Math.hypot(tx - a.x, tz - a.z), k = 1 - Math.exp(-dt * 5); const ox = a.x, oz = a.z; a.x += (tx - a.x) * k; a.z += (tz - a.z) * k; if (d > 4) { a.x = tx; a.z = tz; } a.yaw += wrap(P.yaw + C.s * .22 - a.yaw) * k; a.mv += (Math.min(2, Math.hypot(a.x - ox, a.z - oz) / dt) - a.mv) * k; a.an = P.bob * 1.8 + .7; a.handT = d < .5 ? 1 : 0; to('mum', a.handT, 1); a.nodT = -.2; a.lookT = C.s * .3; a.y = gy(a.x, a.z); }
    /* whoever she passes stops what they are doing */
    if ((K.stand -= dt) <= 0) K.stand = .1; if (K.stand === .1) for (const e of ents) if (e && e.type === 'villager' && e.v && !e.dead && !e.hidden && Math.abs(e.x - P.x) < 11 && Math.abs(e.z - P.z) < 11 && !(where === 'mother' && e.v.name === 'Mira Vale')) { e.wait16 = performance.now() + 900; e.vx = e.vz = 0; e.yaw += wrap(Math.atan2(e.x - P.x, e.z - P.z) - e.yaw) * .24; }
    /* the way: how much is left of it, for the song; and the compass, only for somebody who has plainly lost it */
    const end = route.length - 1, left = (end - i) * 1.02 + Math.hypot(P.x - route[i].x, P.z - route[i].z); K.left = left; if (i > K.best) { K.best = i; K.lost = 0; } else if (v > .3) K.lost += dt; G.bare(K.lost < 14 || left < 8); if (where === 'himal') { G.steer(left / SPEED + (!K.on && left > SKIP ? 30 : 0)); if (left < 6) G.hushSong(3.4); }
    /* a long way: after the first part of it the picture goes dark, and they are most of the way there. The day has gone on as long as that takes */
    if (K.px === K.px) K.way += Math.min(1, Math.hypot(P.x - K.px, P.z - K.pz)); K.px = P.x; K.pz = P.z;
    if (K.cut) { leg.freeze = true; K.cut += dt; if (K.cut > 2.3) { let n = end, m = 0; while (n > i + 2 && m < REST) { n--; m += Math.hypot(route[n].x - route[n + 1].x, route[n].z - route[n + 1].z); } while (n > i + 2 && !standOK(Math.floor(route[n].x), Math.floor(route[n].y + .1), Math.floor(route[n].z))) n--; K.next = { x: route[n].x, y: route[n].y, z: route[n].z }; if (p) p.tod = Math.min(Math.max(p.tod, .56), p.tod + (left - m) / SPEED / (60 * S.dayLen)); return 'further'; } return; }
    if (!K.on && K.way > WALK && left > SKIP || G.skip) { G.skip = 0; K.cut = .01; G.black(1, 1.1); G.prompt(''); return; }
    /* halfway, once */
    if (!story().home16.said && (K.on ? K.way > 9 : left < SKIP && (i > end * .5 || left < 26))) { story().home16.said = 1; const s1 = VO()?.play('lisuna_last_23') || 0; G.say('“You always ran ahead. I always got the heavy end.”', Math.max(4, s1 + .5)); G.log.push('heavy end'); }
  }

  /* ---------- "Mom." ---------- */
  function mother() {
    const L = X.L, q = HH.birthday16?.clearing?.(L.start) || L.start, s = story(); ACT.length = 0; G.live = 'mother';
    /* her mother kneels at the quern in the clear ground outside the house (055zzzzp); Lisuna comes to a stop in front of her, from the side with level ground and room for a lens */
    const mx = q.x, mz = q.z, my = gy(mx, mz), came = Math.atan2(P.x - mx, P.z - mz); let ux = 0, uz = 1, best = 1e9;
    for (let i = 0; i < 24; i++) { const a = came + (i & 1 ? 1 : -1) * Math.ceil(i / 2) * .2618, x = Math.sin(a), z = Math.cos(a), px = mx + x * 2.5, pz = mz + z * 2.5, y = gy(px, pz); if (!standOK(Math.floor(px), Math.floor(y + .1), Math.floor(pz))) continue; let k = Math.abs(y - my) * 3 + Math.abs(gy(mx + x * 1.3, mz + z * 1.3) - my) * 3 + i * .05; for (const t of [.55, -.55]) if (!HH.lastLine16.open(mx + Math.sin(a + t) * 1.6, my + .85, mz + Math.cos(a + t) * 1.6, mx, my + .75, mz, .28)) k += 1.5; if (!HH.lastLine16.open(px - x * 1.5 + z * .8 * C.s, y + 1.05, pz - z * 1.5 - x * .8 * C.s, px, y + 1, pz, .28)) k += 1.5; if (k < best) { best = k; ux = x; uz = z; } }
    C.x = mx + ux * 2.5; C.z = mz + uz * 2.5; C.y = gy(C.x, C.z); C.yaw = c117Yaw(mx - C.x, mz - C.z); X.ctx.island.place({ x: C.x, y: C.y + .04, z: C.z }, { x: mx, z: mz });
    const kx = mx, kz = mz, m = G.add('Mira Vale', kx, kz, c117Yaw(ux, uz), { off: 1, hs: C.s > 0 ? 0 : 1, at: G.HD }), sx = kx + ux * .5, sz = kz + uz * .5; let turn = 0, spin = 1, up = false; for (const n in G.START) slow(n, G.START[n]); G.sag = .55; to('shake', .35, 1);
    const H0 = Math.atan2(-Math.sin(C.yaw), -Math.cos(C.yaw)), hs = -C.s;   /* H0: from in front of Lisuna. hs: round to the side Aulinai's head is on, never to her feet */
    LENS.quern = () => { TG.x = sx; TG.z = sz; TG.y = gy(sx, sz) + .42; const a = c117Yaw(sx - C.x, sz - C.z); return [Math.atan2(sx - kx, sz - kz), [.8, -.8, 1.15, -1.15, .5, -.5, 1.5, -1.5], [1.5, 1.25, 1.9], .40, .72, .05]; };
    LENS.mom = () => { TG.x = C.x; TG.z = C.z; TG.y = C.y + .98; return [H0, [.45 * hs, .2 * hs, .75 * hs, 1.1 * hs, -.15 * hs], [1.7, 1.45, 2.1, 1.25], .02, .72, .05]; };
    LENS.stops = () => { TG.x = kx; TG.z = kz; TG.y = gy(kx, kz) + .62; return [Math.atan2(sx - kx, sz - kz), [.5, -.5, .85, -.85, .2, -.2, 1.2, -1.2], [1.35, 1.15, 1.7], .10, .66, .05]; };
    LENS.under = () => { TG.x = mix(C.x, G.HD[0], .75); TG.z = mix(C.z, G.HD[2], .75); TG.y = C.y + 1.02; return [H0, [.15 * hs, -.15 * hs, .4 * hs, -.4 * hs, -.7 * hs], [1.7, 1.45, 2.1], .04, .66, .05]; };
    LENS.both = () => { TG.x = (C.x + m.x) / 2; TG.z = (C.z + m.z) / 2; TG.y = C.y + .86; return [H0, [.75 * hs, 1.0 * hs, .5 * hs, 1.3 * hs, 1.7 * hs, 2.2 * hs, 2.7 * hs, .25 * hs], [2.4, 2.1, 2.9], .06, .82, .05]; };
    show((h, dt) => { G.cradle(G.sag); G.lisuna(1); const o = G.ME; o.chase16 = false; o.spd = o.mvf = o.anim = 0; c117Cast('Lisuna', C.x, C.y, C.z, C.yaw, 'home16me', o); C117.cast.push(G.dead(X.site)); G.limp(); turn += dt * 2.4 * spin; const y = gy(sx, sz); c117Put('quern16', c117TRS(sx, y, sz, 0, 0, 0, 1)); c117Put('mill16', c117TRS(sx, y + .101, sz, turn, 0, 0, 1)); if (!up) c117Cast('Mira Vale', kx, gy(kx, kz), kz, c117Yaw(sx - kx, sz - kz), 'mill16', { k: turn, look: 0, tilt: G.g('mum') * .34, face: m.F }); }, hour(.004)); cut('quern');
    const stop = () => { spin = 0; snd('hitStone', .16); };
    run([['', '', 3.6, () => {}, 'grinds'], ['Lisuna', '“Mom.”', 2.8, () => { cut('mom'); to('cry', 1, 1); to('brow', .6, 1); to('down', -.1, .8); }, 'mom', 'lisuna_last_26'],
      ['', '', 3.0, () => { cut('stops'); stop(); later(.5, () => to('mum', 1, .6)); }, 'the stone stops'],
      ['', '', 4.6, () => { up = true; m.off = 0; m.kneel = 1; m.kneelT = 0; slow('mum', 0); cut('both'); const c = Math.cos(C.yaw), n = Math.sin(C.yaw); later(.9, () => { G.go(m, C.x - n * .20 + C.s * c * .80, C.z - c * .20 - C.s * n * .80, a => { a.turn = C.yaw + C.s * 1.05; a.handT = 1; a.nodT = -.22; to('mum', 1, 1.2); }, 1.15); }); to('down', -.4, 1); }, 'she comes'],
      ['', '', 3.4, () => { cut('under'); to('nod', -.24, 1.4); to('shake', .1, 1); to('lid', .5, 1.5); }, 'a hand under her head']], () => { s.home16.mum = 1; slow('mum', 1); carry('himal'); });
  }

  /* ---------- the wall ---------- */
  function wall() {
    const s = story(), h = himal() || { c: { x: C.x - Math.sin(C.yaw) * 8, z: C.z - Math.cos(C.yaw) * 8 }, gx: C.x - Math.sin(C.yaw) * 2.6, gz: C.z - Math.cos(C.yaw) * 2.6, ox: Math.sin(C.yaw), oz: Math.cos(C.yaw), sea: Math.atan2(-X.sea[1], X.sea[0]), at: { x: C.x, y: C.y, z: C.z } }; G.live = 'wall'; s.home16.at = 'wall'; X.save(); G.hushSong(2.4); G.bare(true);
    C.x = h.at.x; C.z = h.at.z; C.y = gy(C.x, C.z); C.yaw = c117Yaw(h.gx - C.x, h.gz - C.z); X.ctx.island.place({ x: C.x, y: C.y + .04, z: C.z }, { x: h.gx, z: h.gz }); for (const n in G.START) slow(n, G.START[n]); G.sag = .4; ACT.length = 0; const tx = h.oz, tz = -h.ox, D = h.d, pt = (o, t) => [h.gx + h.ox * o + tx * t, h.gz + h.oz * o + tz * t];
    /* they stand where the wall is open. Nobody has a weapon and nobody shouts */
    const put = (n, o, t, x) => { if (!alive(n)) return null; let [px, pz] = pt(o, t); for (let k = 0; k < 6 && Math.abs(gy(px, pz) - C.y) > .7; k++) { px += (C.x - px) * .15; pz += (C.z - pz) * .15; } const a = G.add(n, px, pz, c117Yaw(C.x - px, C.z - pz), Object.assign({ nodT: -.04 }, x)); return a; };
    const kind = put('Toma Fen', .62, .42), wife = put('Nessa Clay', .30, 1.22), old = put(ELDER(), .10, -.50), oren = put('Oren Clay', .55, 2.25), dara = put('Dara Wren', .70, -1.62), asha = put('Asha Wren', 1.25, -2.45), c = Math.cos(C.yaw), n = Math.sin(C.yaw), mum = s.home16.mum ? G.add('Mira Vale', C.x - n * .20 + C.s * c * .80, C.z - c * .20 - C.s * n * .80, C.yaw + C.s * .35, { at: G.HD, hand: 1, handT: 1, hs: C.s > 0 ? 0 : 1, nodT: -.16 }) : null; if (mum) slow('mum', 1);
    let sp = speaks(s); if (sp && !G.who(sp)) sp = ['Oren Clay', 'Asha Wren', 'Dara Wren'].find(q => G.who(q)) || ''; if (!sp && !mum) sp = 'Oren Clay'; s.home16.who = sp; const one = G.who(sp);
    const F = C.yaw + Math.PI, front = Math.atan2(-n, -c);   /* front: from her toward them */
    LENS.come = () => { TG.x = mix(C.x, h.gx, .55); TG.z = mix(C.z, h.gz, .55); TG.y = C.y + .9; return [front + Math.PI, [.42, -.42, .7, -.7, 1.0, -1.0, .15], [5.6, 4.8, 4.0, 6.6], 1.15, 1, .03]; };
    LENS.them = () => { TG.x = kind ? kind.x : h.gx; TG.z = kind ? kind.z : h.gz; TG.y = (kind ? top(kind) : C.y + 1.2) - .14; return [front + Math.PI, [.55, -.55, .8, -.8, .35, -.35, 1.1, -1.1], [2.5, 2.15, 3.0], .06, .72, .04]; };
    LENS.her = () => { TG.x = C.x; TG.z = C.z; TG.y = C.y + 1.0; return [front, [-.42 * C.s, -.68 * C.s, -.2 * C.s, -1.0 * C.s, .2 * C.s, .42 * C.s, .68 * C.s], [1.75, 1.5, 2.1], .0, .62, .05]; };
    LENS.old = () => { const a = old || kind; TG.x = a ? a.x : h.gx; TG.z = a ? a.z : h.gz; TG.y = (a ? top(a) : C.y + 1.2) - .10; return [front + Math.PI, [.32, -.32, .6, -.6, .9, -.9], [1.9, 1.6, 2.3], .02, .60, .05]; };
    LENS.arm = () => { TG.x = G.BK[0]; TG.y = G.BK[1] + .02; TG.z = G.BK[2]; return [front, [-.35 * C.s, -.7 * C.s, -1.0 * C.s, .2 * C.s, .5 * C.s], [.95, .85, 1.2], .10, .55, .04]; };
    LENS.all = () => { TG.x = mix(C.x, h.gx, .5); TG.z = mix(C.z, h.gz, .5); TG.y = C.y + .85; return [Math.atan2(tx, tz), [.1, -.2, .35, Math.PI, Math.PI + .3, Math.PI - .3, .7, -.7], [4.4, 3.8, 5.2], .35, .95, .03]; };
    LENS.one = () => { const a = one || mum; TG.x = a.x; TG.z = a.z; TG.y = top(a) - .14; return [a.yaw + Math.PI, [.4, -.4, .7, -.7, 1.0, -1.0, 1.4, -1.4], [1.9, 1.6, 2.4], .04, .66, .05]; };
    LENS.says = () => LENS.one();
    LENS.stoop = () => { const a = [kind, wife, old, oren, dara, asha].filter(q => q && q !== one); let x = 0, y = 0, z = 0; for (const q of a) { x += q.x; y += q.y; z += q.z; } TG.x = x / a.length; TG.z = z / a.length; TG.y = y / a.length + .85; return [front + Math.PI, [.5, -.5, .85, -.85, .2, 1.2, -1.2], [3.4, 2.9, 4.2], .30, .85, .03]; };
    show(() => { G.cradle(G.sag); G.lisuna(1); const o = G.ME; o.chase16 = false; o.spd = o.mvf = o.anim = 0; c117Cast('Lisuna', C.x, C.y, C.z, C.yaw, 'home16me', o); C117.cast.push(G.dead(X.site)); G.limp(); }, hour(.004)); cut('come');
    /* the longer she stands there the heavier it is. Hold the button and she holds her; let go and she sinks, and nobody comes any faster */
    let tired = 0; const tick = dt => { tired += dt; const w = Math.min(1, tired / 26); G.setSwing(.12 * Math.sin(G.clock * 1.1)); if (G.offer) { G.prompt('Hold her'); const held = G.down || G.hold; to('shake', held ? .35 + .65 * w : .2 + .3 * w, .8); G.sag += ((held ? .30 + .30 * w : .95) - G.sag) * (1 - Math.exp(-dt * (held ? 2.4 : .8))); to('sink', held ? 0 : .34 * w, held ? .8 : 1.6); if (held) K.held = (K.held || 0) + dt; } else { G.prompt(''); to('shake', .8 * w, 1); } }; K.held = 0; G.offer = 0;
    const down = (a, t) => { if (a) later(t, () => { a.nodT = -.42; }); }, stoop = (a, t) => { if (a) later(t, () => { const [x, z] = [a.x + (a.x - C.x) * .10, a.z + (a.z - C.z) * .10]; a.nodT = -.5; a.bendT = 1; later(.75, () => { a.stone = a.id % 3; a.bendT = 0; }); }); };
    const beats = [
      ['', '', 4.2, () => { if (kind) { const [x, z] = pt(1.0, .20); kind.x += h.ox * -.2; G.go(kind, x, z, a => G.look(a, C.x, C.z), .8); } }, 'the wall'],
      ['Toma', '“She’s one of the Pale. Don’t bring her to the houses.”', 4.2, () => { cut('them'); }, 'one of the Pale', 'neighbour_last_01'],
      ['Toma', '“Himal is for our own.”', 4.2, () => { if (kind) { kind.nodT = -.44; } down(wife, .8); }, 'our own', 'neighbour_last_02'],
      ['Lisuna', '“Her name is Aulinai.”', 4.2, () => { cut('her'); G.offer = 1; to('down', .06, .5); to('nod', .02, .7); to('cry', .3, 1); to('brow', .15, .8); to('lid', .06, .8); }, 'her name', 'lisuna_last_27'],
      [(old ? old.who : 'Lina').split(' ')[0], '“When the Pale die, they don’t come back.”', 4.6, () => { cut('old'); if (old && kind) old.lookT = .3; }, 'do not come back', 'elder_last_01'],
      ['', '', 3.4, () => { cut('arm'); to('nod', -.16, 1.2); to('down', -.45, 1); to('cry', .8, 1.4); to('brow', .45, 1); if (old) old.lookT = 0; }, 'her arms'],
      ['', '', one ? 4.2 : 7.4, () => { cut('all'); down(old, 1.2); down(dara === one ? null : dara, .6); down(oren === one ? null : oren, 1.6); down(asha === one ? null : asha, 2.1); }, 'nobody moves']];
    const V = { 'Oren Clay': ['Oren', '“I’ll carry the stones.”', 'oren_last_01'], 'Asha Wren': ['Asha', '“I taught her to sing. She was mine too.”', 'asha_last_01'], 'Dara Wren': ['Dara', '“She was ours first.”', 'dara_last_01'] }[sp];
    if (one) beats.push(['', '', 2.4, () => { cut('one'); one.nodT = .02; const [x, z] = pt(1.55, sp === 'Oren Clay' ? 1.35 : -1.25); G.go(one, x, z, a => G.look(a, C.x, C.z), .95); }, 'somebody'], [V[0], V[1], 3.6, () => { cut('says'); G.look(one, C.x, C.z); }, 'speaks', V[2]],
      ['', '', 5.8, () => { cut('stoop'); G.offer = 0; if (sp !== 'Oren Clay') stoop(oren, .1); else stoop(oren, .3); stoop(old, 1.2); stoop(dara, 2.0); stoop(wife, 2.8); stoop(asha === one ? null : asha, 3.3); stoop(kind, 4.0); to('shake', .4, 1); }, 'one after the other']);
    else beats.push(['', '', 5.4, () => { cut('all'); mum.handT = 0; to('mum', 0, 1.2); const [x, z] = place(h, false); W.x = x; W.z = z; later(.7, () => G.go(mum, x + h.ox * .1 + tx * .95, z + h.oz * .1 + tz * .95, a => { a.turn = c117Yaw(x - a.x, z - a.z); a.kneelT = 1; a.nodT = -.2; }, 1.25)); }, 'her mother goes past them'], ['Ralena', '“Here, then. I’ll carry with you.”', 4.4, () => { cut('one'); }, 'speaks', 'ralena_last_01'], ['', '', 3.2, () => { cut('her'); G.offer = 0; to('cry', 1.1, .8); to('shake', .4, 1); to('nod', -.2, 1); }, 'here']);
    run(beats, () => { G.prompt(''); G.offer = 0; s.home16.held = +K.held.toFixed(1); witnesses(sp); const [x, z] = place(h, !!one); grave(x, z, h.sea, 'himal'); }, { grip: true, tick });
  }
  /* a place for her: inside the ring among the others, or a pace outside it. Level, nobody in it, room to walk round */
  function place(h, inside) {
    const M = H16(), H = M?.state, taken = []; try { for (const m of CEM63.markers) taken.push([m.x, m.z, 1.75]); for (const a of H.anc) taken.push([a.x, a.z, a.r + 1.0]); } catch (_) {} let best = null, b = 1e9; const c = Math.cos(h.sea), n = Math.sin(h.sea);
    for (let i = -14; i <= 14; i++) for (let j = -14; j <= 14; j++) { const x = h.gx - h.ox * (inside ? 3.2 : -1.2) + i * .6, z = h.gz - h.oz * (inside ? 3.2 : -1.2) + j * .6; let rel = 2; if (M && H?.own) { const l = M.loc(x, z), q = M.rim(Math.atan2(l[1], l[0])); rel = Math.hypot(l[0], l[1]) / (Math.hypot(q[0], q[1]) || 1); } if (inside ? rel > .74 : rel < 1.30 || rel > 1.9) continue; const y = gy(x, z); let s = 0; for (const [u, v] of [[1.1, 0], [-1.1, 0], [0, .7], [0, -.7], [.8, .6], [-.8, -.6]]) s = Math.max(s, Math.abs(gy(x + u * c + v * n, z - u * n + v * c) - y)); if (s > .55 || !standOK(Math.floor(x), Math.floor(y + .1), Math.floor(z))) continue; let k = s * 9 + Math.hypot(x - h.gx, z - h.gz) * .35; for (const t of taken) { const d = Math.hypot(x - t[0], z - t[1]); if (d < t[2]) k += 60; } for (const t of treeCanopies) if (Math.hypot(t.x - x, t.z - z) < 1.4) k += 60; if (!inside && Math.abs((x - h.gx) * h.oz - (z - h.gz) * h.ox) < 1.3) k += 6;   /* not in the way in */ if (k < b) { b = k; best = [x, z]; } }
    return best || [h.gx + h.ox * 1.2, h.gz + h.oz * 1.2];
  }
  G.place = (a, b) => place(a, b);
  /* it is remembered on both sides */
  function witnesses(sp) { const s = story(); if (s.home16.told) return; s.home16.told = 1; let k = 0; const note = (n, t, v) => { try { const e = G.person(n); if (e) remember68(e, 'home16' + (k++ ? k : ''), t, v); } catch (_) {} }; if (sp) note(sp, 'Lisuna carried Aulinai to Himal in her arms. I was the first to pick up a stone.', 2); else note('Mira Vale', 'We buried Aulinai outside the wall, Lisuna and I. Nobody came with us.', 1); note('Toma Fen', 'I told Lisuna not to bring Aulinai to the houses.' + (sp ? ' Then I carried stones for her.' : ''), sp ? 1 : -1); note(ELDER(), sp ? 'Aulinai lies at Himal. The dead do not come back, and she is ours.' : 'I told them the dead do not come back. I did not pick up a stone.', sp ? 1 : 0); try { event71('auliNaiHome16', { who: sp || 'Mira Vale' }); } catch (_) {} }

  /* ---------- laying her down ---------- */
  function grave(x, z, yaw, on) {
    const s = story(); Object.assign(s.home16, { at: 'stones', on, x: +x.toFixed(2), z: +z.toFixed(2), yaw: +yaw.toFixed(3), set: s.home16.set || [] }); W.x = x; W.z = z; W.yaw = yaw; W.A = null; G.plan(); X.save(); set = s.home16.set; G.live = 'lay';
    /* she kneels beside her, on the side where her own head-side is Aulinai's: C.s stays */
    const c = Math.cos(yaw), n = Math.sin(yaw), sd = C.s, px = x + n * .52 * sd * -1 - c * .18, pz = z + c * .52 * sd * -1 + n * .18; C.x = px; C.z = pz; C.y = gy(px, pz); C.yaw = c117Yaw(x - c * .18 - px, z + n * .18 - pz); { /* head on the right of whoever faces her with C.s = 1 */ const hx = -c, hz = n, r = Math.cos(C.yaw) * hx - Math.sin(C.yaw) * hz; if (r * C.s < 0) { C.x = x - n * .52 * sd * -1 - c * .18; C.z = z - c * .52 * sd * -1 + n * .18; C.y = gy(C.x, C.z); C.yaw = c117Yaw(x - c * .18 - C.x, z + n * .18 - C.z); } }
    X.ctx.island.place({ x: C.x, y: C.y + .04, z: C.z }, { x, z }); for (const q in G.START) slow(q, G.START[q]); G.sag = .5; const keep = ACT.slice(); ACT.length = 0; let k = 0; for (const a of keep) { if (a.who === 'Mira Vale') { G.add(a.who, x - c * 1.25, z + n * 1.25, c117Yaw(c, -n), { kneel: 1, kneelT: 1, nodT: -.25 }); continue; } const w = 2.0 + (k % 2) * .35, an = Math.atan2(-c, n) + (k % 2 ? 1 : -1) * (.55 + Math.floor(k / 2) * .42) + (sd > 0 ? 0 : 0); const ax = x + Math.sin(an) * w, az = z + Math.cos(an) * w; G.add(a.who, ax, az, c117Yaw(x - ax, z - az), { stone: a.stone >= 0 ? a.stone : k % 3, nodT: -.38 }); k++; }
    /* the side of her head, seen from across her */ const hd = Math.sin(Math.atan2(-c, n) - Math.atan2(x - C.x, z - C.z)) > 0 ? 1 : -1;
    LENS.lay = () => { TG.x = mix(C.x, x, .55); TG.z = mix(C.z, z, .55); TG.y = W.y + .42 + .3 * (1 - g('sink')); const a = Math.atan2(x - C.x, z - C.z); return [a, [.75, -.75, 1.05, -1.05, .45, -.45, 1.4, -1.4], [2.4, 2.05, 2.9], .28, .82, .05]; };
    LENS.last = () => { const u = .34; TG.x = mix(x - c * .55, C.x, u); TG.z = mix(z + n * .55, C.z, u); TG.y = W.y + .44; return [Math.atan2(x - C.x, z - C.z), [.5 * hd, .85 * hd, .2 * hd, -.3 * hd, 1.2 * hd, -.7 * hd], [1.55, 1.35, 1.85], .22, .66, .05]; };
    show(() => { const u = g('lay'); G.lower(u); const o = G.ME, free = u > .94 && G.letGo; G.lisuna(free ? 0 : 1); if (free) { const d = c117Dna('Lisuna').dna; R.hand(d, C.s > 0 ? 1 : 0, x - c * .56, W.y + .22, z + n * .56, g('reach'), { roll: .9, out: .1, wrist: -.25 }); } o.chase16 = false; o.spd = o.mvf = o.anim = 0; c117Cast('Lisuna', C.x, C.y, C.z, C.yaw, 'home16me', o); C117.cast.push(G.dead(X.site)); G.limp(); if (on === 'shore') pit(1); G.mound(set); }, hour(.006)); cut('lay'); G.letGo = false;
    run([['', '', 2.6, () => { to('sink', 1, 1.0); to('nod', -.2, 1); }, 'kneels'], [on === 'shore' ? 'Lisuna' : '', on === 'shore' ? '“Here. Hold on.”' : '', 3.8, () => { to('lay', 1, 1.3); }, 'lays her down', on === 'shore' ? 'lisuna_last_25' : ''],
      ['', '', 4.4, () => { cut('last'); G.letGo = true; to('reach', 1, .9); to('nod', -.34, 1.2); to('cry', 1, 1); }, 'her face'], ['', '', 1.6, () => { to('reach', 0, .7); to('sink', 0, 1.2); }, 'gets up']], () => { G.letGo = false; stones(on); });
  }

  /* ---------- the stones ---------- */
  const PILE = [], ARM = []; let A = null, dip = 0;
  function scatter(on) { PILE.length = 0; ARM.length = 0; const y0 = W.y; for (const gap of [.95, .62]) for (let r = 2.5; r < (gap > .8 ? 8 : 11) && PILE.length < 18; r += .55) for (let i = 0; i < 9 && PILE.length < 18; i++) { const a = i * .698 + r * 2.4, x = W.x + Math.sin(a) * r, z = W.z + Math.cos(a) * r, y = gy(x, z); if (Math.abs(y - y0) > 1.1 || y < SEA + .5 || !standOK(Math.floor(x), Math.floor(y + .1), Math.floor(z)) || waterAt(x, y + .1, z)) continue; let ok = 1; for (const p of PILE) if (Math.hypot(p.x - x, p.z - z) < gap) ok = 0; if (H16()?.state.anc) for (const c of H16().state.anc) if (Math.hypot(c.x - x, c.z - z) < c.r + .3) ok = 0; if (ok) PILE.push({ x, z, y: y + .055, k: (i + PILE.length) % 3, v: i % 3, yaw: a * 3, on: 1 }); } }
  const eyeY = () => (P.y + (G.ly || 1.27)), LPT = new Float64Array(3);
  /* where a stone sits in her arms */
  const inArms = (i, n) => { const c = Math.cos(P.yaw), s = Math.sin(P.yaw), u = i === 2 ? 0 : n > 1 ? i ? .115 : -.115 : 0, f = .36; LPT[0] = P.x - s * f + c * u; LPT[1] = eyeY() - .47 + (i === 2 ? .14 : 0); LPT[2] = P.z - c * f - s * u; return LPT; };
  function stones(on) {
    const s = story(), alone = on === 'shore' ? !s.home16.mum : false; G.live = 'stones'; G.bare(true); scatter(on); A = null; dip = 0; G.sag = 0; for (const n in G.START) slow(n, G.START[n]); VO()?.warm?.('home');
    /* who carries with her, and how much of it is theirs. The last one is always hers */
    const help = ACT.filter(a => !(a.who === 'Mira Vale' && s.home16.who)).slice(0, 5); if (on === 'shore') { ACT.length = 0; if (s.home16.mum) help.splice(0, 9, G.add('Mira Vale', W.x + 1.6, W.z + 1, 0, {})); else help.length = 0; } const share = { n: help.length > 2 ? 7 : help.length ? 5 : 0 }; let wait = 0;
    const room = () => set.length + ARM.length + coming < G.FULL, free = () => PILE.findIndex(p => p.on && !p.by); let coming = 0;
    const spot2 = a => { const an = a.id * 1.13 + 1.9; return [W.x + Math.sin(an) * 1.25, W.z + Math.cos(an) * 1.25]; };
    function lays(a) { const [x, z] = spot2(a); G.go(a, x, z, () => { a.turn = c117Yaw(W.x - a.x, W.z - a.z); a.bendT = 1; a.nodT = -.3; setTimeout16(.8, () => { if (a.stone >= 0) { if (set.length < G.FULL - 1) { set.push(a.stone); snd('hitStone', .45); } a.stone = -1; if (a.co) { coming--; a.co = 0; } } a.bendT = 0; a.idle = 1.4 + a.id * .9; }); }, .95); }
    const TM = [], setTimeout16 = (t, f) => TM.push([t, f]);
    for (const a of help) if (a.stone >= 0) { a.co = 1; coming++; a.idle = .8 + a.id * 1.6; } share.n = Math.max(0, share.n - help.filter(a => a.co).length);
    X.ctx.travel('stones16', { x: P.x, y: P.y, z: P.z }, { free: true, noJump: true, noPin: true, hold: () => true, reach: .01, chapter: '', goal: '', hint: '', tod: hour(),
      actor(h, speed) { const o = G.ME; C.x = P.x; C.z = P.z; C.y = P.y; C.yaw = P.yaw; G.frame(); G.setOwn(true); G.own = true; G.lisuna(0); o.chase16 = true; o.spd = speed; o.anim = P.bob * 1.8; o.mvf = Math.min(1, speed / 2.4); c117Cast('Lisuna', P.x, P.y, P.z, P.yaw, 'home16me', o); },
      cast() { if (set.length < 13) { const b = G.dead(X.site); b.x = W.x; b.z = W.z; b.y = W.y + (on === 'shore' ? -.10 : 0); b.yaw = W.yaw - Math.PI / 2; b.pose = 'home16laid'; b.k = 1; C117.cast.push(b); } if (on === 'shore') pit(1); G.mound(set); for (const p of PILE) if (p.on) G.stoneAt(1, p.k, p.v, p.x, p.y, p.z, p.yaw, 1); G.people(); drawArms(); },
      tick(dt, P0, leg, route, i, b, held) { try { dt = Math.min(dt, .1); G.shown = performance.now() * .001; G.advance(dt); G.tickLine(dt); HH.firstBody16?.step(); const p = s.prep16; if (p) { p.tod = (p.tod + dt / (60 * S.dayLen)) % 1; leg.tod = cl(p.tod, .04, .57); }
        for (let q = 0; q < TM.length; q++) if ((TM[q][0] -= dt) <= 0) TM.splice(q--, 1)[0][1]();
        for (const a of help) { if (a.path || a.bendT > 0) continue; if ((a.idle = (a.idle ?? 1) - dt) > 0) continue; if (a.stone >= 0) lays(a); else if (share.n > 0 && room()) { const f = free(); if (f < 0) continue; const p2 = PILE[f]; p2.by = a.who; share.n--; coming++; a.co = 1; a.nodT = -.1; const dx = p2.x - W.x, dz = p2.z - W.z, l = Math.hypot(dx, dz) || 1; G.go(a, p2.x + dx / l * .34, p2.z + dz / l * .34, () => { a.turn = c117Yaw(p2.x - a.x, p2.z - a.z); a.bendT = 1; setTimeout16(.75, () => { p2.on = 0; a.stone = p2.k; a.bendT = 0; a.idle = .5; }); }, 1.0); } else { a.idle = 3; a.nodT = -.32; a.turn = c117Yaw(W.x - a.x, W.z - a.z); } }
        const r = mine(dt, leg, b, held); G.set = set.length; if (r) return r; } catch (e) { G.bad(e, 'stones'); return 'laid'; } } },
      () => { G.setOwn(false); G.clear(); s.home16.set = set; done(on); });
    /* hers: go to one, pick it up, three at the most; take them to her and set them, one at a time */
    function mine(dt, leg, b, held) {
      const press = G.press(b, held); if (A) { A.t += dt; leg.freeze = true; const aim = A.k === 'pick' ? PILE[A.i] : null, ax = aim ? aim.x : W.x, az = aim ? aim.z : W.z, yw = c117Yaw(ax - P.x, az - P.z), e = 1 - Math.exp(-dt * 6); P.yaw += wrap(yw - P.yaw) * e; P.pitch += (-.86 - P.pitch) * e; dip = A.k === 'pick' ? ss(A.t / .45) * (1 - ss((A.t - .72) / .5)) : ss(A.t / .5) * (1 - ss((A.t - (A.n * .85 + .55)) / .5));
        if (A.k === 'pick') { if (!A.hit && A.t > .5) { A.hit = 1; ARM.push([aim.k, aim.v]); aim.on = 0; snd('hitStone', .2); buzz(.05, .12, 60); } if (A.t > 1.2) A = null; }
        else { const n = Math.floor((A.t - .5) / .85 + .15); while (A.done < Math.min(A.n, n)) { A.done++; const q = ARM.pop(); set.push(q[0]); snd('hitStone', .62); buzz(.16, .22, 90); s.home16.set = set; if (set.length >= G.FULL) break; } if (A.t > A.n * .85 + 1.05 || set.length >= G.FULL && A.t > A.done * .85 + 1.3) { A = null; X.save(); } }
        G.prompt(''); return !A && set.length >= G.FULL ? 'laid' : undefined; }
      leg.freeze = false; dip = 0; leg.pace = 1 - .13 * ARM.length; const dg = Math.hypot(P.x - W.x, P.z - W.z); let best = -1, bd = 1.35; if (ARM.length < 3 && set.length + ARM.length + coming < G.FULL) for (let i = 0; i < PILE.length; i++) { const q = PILE[i]; if (!q.on || q.by) continue; const d = Math.hypot(q.x - P.x, q.z - P.z); if (d < bd) { bd = d; best = i; } }
      if (ARM.length && dg < 1.85) { G.prompt(ARM.length > 1 ? 'Lay them on her' : 'Lay it on her'); if (press) A = { k: 'set', t: 0, n: ARM.length, done: 0 }; } else if (best >= 0) { G.prompt('Pick up the stone'); if (press) A = { k: 'pick', t: 0, i: best, hit: 0 }; } else G.prompt('');
    }
  }
  function drawArms() { const n = ARM.length; for (let i = 0; i < n; i++) { const q = inArms(i, n); let x = q[0], y = q[1], z = q[2]; if (A && A.k === 'set' && i === n - 1 && set.length < G.FULL) { const j = set.length * 5, B = G.plan(), u = ss(((A.t - .5) - A.done * .85) / .72); if (u > 0) { x = mix(x, B[j + 1], u); y = mix(y, B[j + 2], u * u) + .10 * Math.sin(Math.PI * u); z = mix(z, B[j + 3], u); } } else if (A && A.k === 'pick' && A.hit && i === n - 1) { const p = PILE[A.i], u = ss((A.t - .5) / .5); x = mix(p.x, x, u); y = mix(p.y, y, u); z = mix(p.z, z, u); } G.stoneAt(1, ARM[i][0], ARM[i][1], x, y, z, P.yaw + i * 1.3, .84); } }

  /* the eyes and the arms, when the picture is hers */
  if (HH.firstBody16?.apply) { const was = HH.firstBody16.apply; HH.firstBody16.apply = function (lens) { const r = was.apply(this, arguments); if (G.live === 'stones' || G.live === 'carry' || G.live === 'dig') { if (dip > 0) lens.y -= .44 * dip; if (G.live === 'carry') lens.y -= .50 * g('sink') + .02 * G.sag; G.lx = lens.x; G.ly = lens.y - P.y; G.lz = lens.z; } return r; }; }
  const O = { hand: 'half', roll: .9, out: .18, back: .04, low: .2, wrist: -.1, clear: false };
  { const was = drawViewModel; drawViewModel = function (vb, sk, amb, fogNear, fogFar, fogCol) {
    const on = HH.islandNight?.active && performance.now() * .001 - (G.shown || -9) < .5 && (G.live === 'carry' && G.own || G.live === 'stones' && (ARM.length || A) || G.live === 'dig'); if (!on || S.viewmodel === false) return was.apply(this, arguments);
    const eye = P.eye; try { P.eye = G.ly || 1.27; const c = Math.cos(P.yaw), s = Math.sin(P.yaw); let l, r;
      if (G.live === 'carry' || G.live === 'dig' && G.inArms) { const b = C.s > 0; l = b ? G.KN : G.BK; r = b ? G.BK : G.KN; O.roll = .95; O.out = .2; O.wrist = -.15; HH.lift16.arms(l[0], l[1], l[2], r[0], r[1], r[2], HH.lift16.lit(sk, amb, fogCol), O); }
      else if (G.live === 'dig') { const d = G.scoop || 0, f = .46 + .12 * d, y = W.y + .06 + .22 * (1 - d); O.roll = 1.2; O.out = .1; O.wrist = -.5; HH.lift16.arms(W.x - c * .15, y, W.z + s * .15, W.x + c * .15, y, W.z - s * .15, HH.lift16.lit(sk, amb, fogCol), O); }
      else { let x = P.x - s * .36, y = eyeY() - .53, z = P.z - c * .36, w = ARM.length > 1 ? .21 : .15; if (A) { const e = A.k === 'pick' ? ss(A.t / .45) * (1 - ss((A.t - .55) / .5)) : 0, u = A.k === 'set' ? ss(((A.t - .5) - A.done * .85) / .7) : 0; if (e > 0) { const p = PILE[A.i]; x = mix(x, p.x, e); y = mix(y, p.y - .02, e); z = mix(z, p.z, e); } if (u > 0 && set.length < G.FULL) { const j = set.length * 5, B = G.plan(); x = mix(x, B[j + 1], u * .8); y = mix(y, B[j + 2] + .02, u * u * .8); z = mix(z, B[j + 3], u * .8); w = .17; } } O.roll = .85; O.out = .22; O.wrist = -.1; HH.lift16.arms(x - c * w, y, z + s * w, x + c * w, y, z - s * w, HH.lift16.lit(sk, amb, fogCol), O); }
    } catch (e) { G.bad(e, 'arms'); } finally { P.eye = eye; } }; }

  /* ---------- the last stone, and after ---------- */
  function done(on) {
    const s = story(), c = Math.cos(W.yaw), n = Math.sin(W.yaw), mum = s.home16.mum, asked = s.talk16?.asks?.aulinai === 'yes' && !s.home16.asha; G.live = 'after'; s.strand = on === 'shore' ? 'shore' : 'home'; s.strandMoved = true; s.strandSide = s.strandSide || 1; s.grave16 = { x: +W.x.toFixed(2), z: +W.z.toFixed(2), yaw: +W.yaw.toFixed(3), set: set.slice(0, G.FULL), on, who: s.home16.who || '', low: on === 'shore' && W.y < SEA + 1.75 ? 1 : 0, day: dayCount }; G.song('light', 1.2); X.save();
    /* she stays on her knees at the head; the others go one after another, and her mother last */
    C.x = W.x - c * 1.55; C.z = W.z + n * 1.55; if (Math.abs(gy(C.x, C.z) - W.y) > .8) { C.x = W.x + n * .95 - c * .5; C.z = W.z + c * .95 + n * .5; } C.y = gy(C.x, C.z); C.yaw = c117Yaw(W.x - C.x, W.z - C.z); X.ctx.island.place({ x: C.x, y: C.y + .04, z: C.z }, { x: W.x, z: W.z }); for (const q in G.START) slow(q, G.START[q]); slow('sink', .6); to('sink', 1, 1); to('nod', -.28, 1.2); G.ME.held = null;
    const L = X.L.start, dx = L.x - W.x, dz = L.z - W.z, l = Math.hypot(dx, dz) || 1; let i = 0; for (const a of ACT) { a.stone = -1; a.bendT = 0; a.path = null; a.nodT = -.36; a.handT = 0; a.turn = c117Yaw(W.x - a.x, W.z - a.z); if (a.who === 'Mira Vale') { a.x = C.x + n * .55; a.z = C.z + c * .55; a.kneel = a.kneelT = 1; a.turn = C.yaw + .25; continue; } const q = i++; later(6 + q * 2.3, () => G.go(a, a.x + dx / l * 9, a.z + dz / l * 9, b => { b.off = 1; }, .95)); }
    LENS.done = () => { TG.x = mix(C.x, W.x, .5); TG.z = mix(C.z, W.z, .5); TG.y = W.y + .45; return [C.yaw, [.55, -.55, .9, -.9, 1.3, -1.3], [2.6, 2.2, 3.2], .35, .85, .06]; };
    LENS.hand = () => { TG.x = W.x - c * .92; TG.z = W.z + n * .92; TG.y = W.y + .36; return [C.yaw, [.8, -.8, 1.2, -1.2, .4, -.4], [1.15, 1.0, 1.4], .28, .58, .06]; };
    LENS.far = () => { TG.x = W.x; TG.z = W.z; TG.y = W.y + .5; return [Math.atan2(-c, n), [.35, -.35, .7, -.7, 0, 1.1, -1.1], [6.8, 5.6, 4.4], 1.3, 1, .02]; };
    show(() => { const o = G.ME; G.lisuna(0); const d = c117Dna('Lisuna').dna; if (g('reach') > .01) R.hand(d, 1, W.x - c * .96, W.y + .30, W.z + n * .96, g('reach'), { roll: 1, out: .1, wrist: -.2 }); o.chase16 = false; o.spd = o.mvf = o.anim = 0; c117Cast('Lisuna', C.x, C.y, C.z, C.yaw, 'home16me', o); if (on === 'shore') pit(1); G.mound(set); }, hour(.02)); cut('hand'); later(.4, () => to('reach', 1, .9));
    run([['', '', 6.0, () => {}, 'the last stone'], ['', '', 7.0, () => { cut('done'); to('cry', 1.1, 2); to('nod', -.4, 2); }, 'they go'], ['', '', 8.4, () => { cut('far'); later(1, () => to('reach', 0, 1.4)); }, 'the sea']], () => asked ? asha(on) : leave());
  }
  function leave() { X.save(); ask([['Get up.', () => { const s = story(); G.hushSong(7); s.home16 = undefined; G.live = ''; ACT.length = 0; R.clear(); VO()?.free(); G.bare(false); X.free(X.id, false); }]]); }

  /* ---------- Asha, who had her promise. She hears the voice and knows ---------- */
  function asha(on) {
    const s = story(); s.home16.asha = 1; dayAt = .575; const c = Math.cos(W.yaw), n = Math.sin(W.yaw), JAR = [{ m: 'jar119', hand: 'l' }]; ACT.length = 0; G.live = 'asha'; let ax = W.x + n * 1.9 - c * .4, az = W.z + c * 1.9 + n * .4; if (Math.abs(gy(ax, az) - W.y) > .9) { ax = W.x - n * 1.9 - c * .4; az = W.z - c * 1.9 + n * .4; }
    const a = G.add('Asha Wren', ax + (ax - W.x) * .9, az + (az - W.z) * .9, 0, {}); G.go(a, ax, az, q => G.look(q, C.x, C.z), .8); let jar = 1, jy = 0; slow('sink', 1); to('cry', .25, 1); to('nod', -.1, 1);
    LENS.asha = () => { TG.x = a.x; TG.z = a.z; TG.y = top(a) - .12; return [Math.atan2(C.x - a.x, C.z - a.z), [.4, -.4, .75, -.75, 1.1, -1.1], [1.9, 1.6, 2.3], .02, .66, .05]; };
    LENS.pair = () => { TG.x = (a.x + C.x) / 2; TG.z = (a.z + C.z) / 2; TG.y = C.y + .7; return [Math.atan2(a.x - C.x, a.z - C.z) + Math.PI / 2, [0, .35, -.35, Math.PI, Math.PI + .35, Math.PI - .35], [3.2, 2.7, 3.9], .22, .85, .04]; };
    LENS.all16 = () => { TG.x = C.x; TG.z = C.z; TG.y = C.y + .72; return [C.yaw + Math.PI + wrap(Math.atan2(a.x - C.x, a.z - C.z) - C.yaw - Math.PI) * .6, [.3, -.3, .6, -.6, 1, -1], [1.5, 1.3, 1.9], .02, .62, .05]; };
    show(() => { const o = G.ME; G.lisuna(0); o.chase16 = false; o.spd = o.mvf = o.anim = 0; c117Cast('Lisuna', C.x, C.y, C.z, C.yaw, 'home16me', o); a.opt.held = null; const f = c117Yaw(C.x - a.x, C.z - a.z), jx = a.x - Math.sin(a.yaw) * .27, jz = a.z - Math.cos(a.yaw) * .27, y = a.y + mix(.70, .015, ss(jy)); c117Put('jar16', c117TRS(jx, y, jz, a.yaw)); a.stone = -1; a.full = 1 - jy; if (on === 'shore') pit(1); G.mound(set); if (jar === 2) jy = Math.min(1, jy + .0); }, .575); cut('pair'); G.jar = v => { jy = v; };
    let dn = 0; const tick = dt => { if (jar === 2 && dn < 1) { dn = Math.min(1, dn + dt / 4.4); jy = dn; a.bendT = dn < .8 ? 1 : 0; } };
    run([['', '', 4.2, () => {}, 'she comes'], ['Asha', '“You sang it to her.”', 3.8, () => { cut('asha'); }, 'you sang it', 'asha_last_02'], ['Lisuna', '“All of it.”', 3.2, () => { cut('all16'); to('nod', .02, .8); to('down', .1, .6); to('turn', .4 * (Math.sin(Math.atan2(a.x - C.x, a.z - C.z) - Math.atan2(W.x - C.x, W.z - C.z)) > 0 ? 1 : -1), .8); }, 'all of it', 'lisuna_last_28'],
      ['', '', 5.6, () => { cut('pair'); jar = 2; }, 'the jar'], ['Asha', '“That’s who it’s for. She isn’t coming home.”', 6.4, () => { cut('asha'); a.nodT = -.12; }, 'who it is for', 'asha_last_03'], ['', '', 5.2, () => { cut('pair'); a.kneelT = 1; to('nod', -.3, 1.4); to('turn', 0, 1.4); }, 'they stay']], leave, { tick });
  }

  /* ---------- bury her here ---------- */
  /* black sand, dug by hand: a dark hollow, and what came out of it along the edge. It runs back in while you rest */
  C117_BUILD.home16pit = d => { const F = (u, v) => { const a = u * 6.2832, r = v; const x = Math.cos(a) * r * 1.22, z = Math.sin(a) * r * .60; const rim = Math.exp(-Math.pow((r - .93) / .10, 2)); return [x, .012 + .115 * rim * (.75 + .25 * Math.sin(a * 7 + 1) * Math.sin(a * 3)) - .0 * r + (r < .8 ? .004 : 0), z]; }; mbGrid(d, 64, 18, F, (u, v) => { const k = v < .82 ? .50 + .25 * v : .92 + .22 * vn82(u * 60, 1.3, v * 40); return [.060 * k, .057 * k, .056 * k]; }); };
  function pit(k) { if (k <= .02) return; c117Put('home16pit', c117TRS(W.x, W.y - .055 * (1 - k), W.z, W.yaw, 0, 0, [.55 + .45 * k, k, .55 + .45 * k])); }
  function shore() {
    const s = story(), B = HH.lastLine16.spot; s.home16.at = 'shore'; s.home16.on = 'shore'; X.save(); ACT.length = 0; if (s.home16.mum) K.mum = G.add('Mira Vale', P.x + 1, P.z + 1, P.yaw, { at: G.HD, handT: 1, hs: C.s > 0 ? 0 : 1 }); else K.mum = null; for (const n in G.START) slow(n, G.START[n]); G.sag = 0; G.grip = 1; K.hoist = 9; K.ph = ''; G.dead(X.site); G.live = 'dig'; G.inArms = true; G.bare(true); let dug = -1, sc = 0, scT = 9, spotOK = false, chk = 0; VO()?.warm?.('home');
    const sea = Math.atan2(-X.sea[1], X.sea[0]), good = () => { const f = .95, x = P.x - Math.sin(P.yaw) * f, z = P.z - Math.cos(P.yaw) * f, y = gy(x, z), c = Math.cos(sea), n = Math.sin(sea); if (y < SEA + 1.05 || Math.abs(y - P.y) > .7 || Math.hypot(x - B.x, z - B.z) > 34) return false; for (const [u, v] of [[1.1, 0], [-1.1, 0], [0, .6], [0, -.6]]) if (Math.abs(gy(x + u * c + v * n, z - u * n + v * c) - y) > .5) return false; const b = get(Math.floor(x), groundY(Math.floor(x), Math.floor(z)), Math.floor(z)); if (b !== SAND && !((g119At(x, z)?.black || 0) > .3)) return false; W.x = x; W.z = z; W.yaw = sea; W.A = null; W.y = y; return true; };
    X.ctx.travel('shore16', { x: P.x, y: P.y, z: P.z }, { free: true, noJump: true, noPin: true, hold: () => true, reach: .01, pace: .40, chapter: '', goal: '', hint: '', tod: hour(),
      actor(h, speed) { const o = G.ME; C.x = P.x; C.z = P.z; C.y = P.y; C.yaw = P.yaw; G.frame(); G.setOwn(true); G.own = true; if (G.inArms) G.cradle(G.sag); G.lisuna(G.inArms ? 1 : 0); o.chase16 = true; o.spd = speed; o.anim = P.bob * 1.8; o.mvf = Math.min(1, speed / 1.9); c117Cast('Lisuna', P.x, P.y, P.z, P.yaw, 'home16me', o); },
      cast() { const b = G.dead(X.site); if (!G.inArms) { b.x = W.x + Math.cos(sea) * -.1 + Math.sin(sea) * 1.35 * K.side; b.z = W.z + Math.sin(sea) * .1 + Math.cos(sea) * 1.35 * K.side; b.y = gy(b.x, b.z); b.yaw = sea - Math.PI / 2; b.pose = 'home16laid'; b.k = 1; } C117.cast.push(b); if (dug >= 0) pit(dug); G.people(); },
      tick(dt, P0, leg, route, i, b, held) { try { dt = Math.min(dt, .1); G.shown = performance.now() * .001; G.advance(dt); G.tickLine(dt); HH.firstBody16?.step(); const press = G.press(b, held); if (K.mum) { const a = K.mum, c = Math.cos(P.yaw), n = Math.sin(P.yaw), q = 1 - Math.exp(-dt * 4), tx = P.x + n * .3 + C.s * c * (dug >= 0 ? 1.5 : .8), tz = P.z + c * .3 - C.s * n * (dug >= 0 ? 1.5 : .8); a.x += (tx - a.x) * q; a.z += (tz - a.z) * q; a.yaw = P.yaw + C.s * .4; a.kneelT = dug >= 0 ? 1 : 0; a.handT = dug >= 0 ? 0 : 1; a.nodT = -.25; a.y = gy(a.x, a.z); }
        if (dug < 0) { if ((chk -= dt) <= 0) { chk = .15; spotOK = good(); } G.prompt(spotOK ? 'Here' : ''); if (press && spotOK) { dug = 0; good(); spotOK = false; G.inArms = false; K.side = (P.x - W.x) * Math.sin(sea) + (P.z - W.z) * Math.cos(sea) > 0 ? -1 : 1; snd('stepSand', .8); } return; }
        /* by hand, in sand that runs back in */
        leg.freeze = true; const e = 1 - Math.exp(-dt * 5); P.yaw += wrap(c117Yaw(W.x - P.x, W.z - P.z) - P.yaw) * e; P.pitch += (-.98 - P.pitch) * e; dip += (1 - dip) * e; scT += dt; G.scoop = scT < .55 ? Math.sin(Math.PI * scT / .55) : 0; if (scT > .8) dug = Math.max(0, dug - dt * .022); G.prompt('Dig'); if (press && scT > .28) { scT = 0; sc++; dug += .058; snd('stepSand', .75); buzz(.08, .14, 70); } G.dug = dug; if (dug >= 1) return 'dug'; } catch (e2) { G.bad(e2, 'dig'); return 'dug'; } } },
      () => { dip = 0; G.clear(); G.setOwn(false); G.scoop = 0; s.home16.dug = sc; G.log.push('dug ' + sc); grave(W.x, W.z, W.yaw, 'shore'); });
  }

  /* ---------- in, and back in ---------- */
  const open = x => { X = x; X.save = () => { try { X.ctx.checkpoint(X.id); } catch (_) {} }; G.setStory(X.ctx.story); return X; };
  G.start = (x, how) => { open(x); const s = story(); s.home16 = { at: how, mum: x.mum ? 1 : 0, s: C.s, set: [] }; if (how === 'shore') return shore(); return carry(x.mum ? 'himal' : 'mother'); };
  G.owns = s => !!(G.on && s && s.home16 && s.home16.at);
  G.resume = x => { open(x); const h = story().home16; C.s = h.s || 1; const S0 = HH.lastLine16.lies(x.site), near = x.dry(S0.x + S0.ax * .2 - S0.az * .8, S0.z + S0.az * .2 + S0.ax * .8) || { x: S0.x, y: S0.y, z: S0.z }; VO()?.warm?.('home');
    if (h.at === 'stones') { set = h.set || []; const q = x.dry(h.x + 1.6, h.z + 1.2) || { x: h.x, y: gy(h.x, h.z), z: h.z }; x.ctx.island.place(q, { x: h.x, z: h.z }); if (h.who !== undefined && h.on !== 'shore') { ACT.length = 0; for (const n of h.who ? ['Oren Clay', 'Toma Fen', 'Nessa Clay', ELDER()] : ['Mira Vale']) if (alive(n)) G.add(n, h.x + Math.sin(ACT.length * 1.4) * 2.3, h.z + Math.cos(ACT.length * 1.4) * 2.3, 0, {}); } W.x = h.x; W.z = h.z; W.yaw = h.yaw; W.A = null; G.plan(); return stones(h.on || 'himal'); }
    if (h.at === 'wall') { const q = himal(); if (q) { x.ctx.island.place(q.at, { x: q.gx, z: q.gz }); return wall(); } } if (h.at === 'shore') { x.ctx.island.place(near, S0); P.x = near.x; P.z = near.z; return shore(); } return carry(h.at === 'himal' ? 'himal' : 'mother', h.at === 'himal' && h.mum && !h.beach ? x.L.start : near); };

  /* ---------- and there she lies. On every day after this one, whoever goes there ---------- */
  function lies(q) { const v = q.story.grave16; if (!v || !Array.isArray(v.set) || Math.hypot(P.x - v.x, P.z - v.z) > 70) return; W.x = v.x; W.z = v.z; if (W.yaw !== v.yaw) W.A = null; W.yaw = v.yaw; G.mound(v.set); if (v.on === 'shore') pit(.6);
    /* outside the wall: on the third day somebody has put a stone on it, and it was not you */ if (v.on === 'himal' && !v.who && q.id === 'later16') { const c = Math.cos(v.yaw), n = Math.sin(v.yaw); G.stoneAt(1, 2, 1, v.x + .30 * c, W.y + .46, v.z - .30 * n, 1.2, .62); } }
  { const L = HH.lastLine16, was = L.cast; L.cast = function (h, q) { G.frame(); const r = was.apply(this, arguments); try { if (G.on && q.story.grave16) lies(q); } catch (e) { G.bad(e, 'lies'); } return r; }; }
  /* too low on the beach: one tide, and the top stones are gone. They can be put back */
  { const L = HH.lastLine16, was = L.tick; let prev = false; L.tick = function (dt, leg, b, held, q) { const r = was.apply(this, arguments); if (r !== undefined) return r; const v = q.story.grave16; if (!v) return r; if (v.low === 1 && q.id !== v.id && v.id !== undefined) { v.low = 2; v.set = v.set.slice(0, 9); } if (v.id === undefined) v.id = q.id; if (v.set.length < G.FULL && Math.hypot(P.x - v.x, P.z - v.z) < 2.1) { const d = !!b[3] || held.has('KeyE'); leg.hint = 'Y / E · Put the stones back'; if (d && !prev) { prev = d; return 'home16:back'; } prev = d; } return r; }; }
  G.back = x => { open(x); const s = story(), v = s.grave16; s.home16 = { at: 'stones', on: v.on, x: v.x, z: v.z, yaw: v.yaw, set: v.set.slice(), mum: 0, asha: 1, who: v.who }; W.x = v.x; W.z = v.z; W.yaw = v.yaw; W.A = null; G.plan(); set = s.home16.set; ACT.length = 0; stones(v.on); };
  Object.defineProperties(G, Object.getOwnPropertyDescriptors({ himal, cut, LENS, get cam() { return cam; }, get set16() { return set; }, get arms() { return ARM; }, PILE, get act() { return A; }, SHOT: SH, get X() { return X; }, get now() { return NOW; } }));
})();
/* ===================== [GOING HOME 16, PLAYED] END ===================== */
